package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"path/filepath"

	_ "modernc.org/sqlite"
	"rk-quiz/internal/models"
)

type QuestionItem struct {
	Subject       string   `json:"subject"`
	Domain        string   `json:"domain"`
	Type          string   `json:"type"`
	Title         string   `json:"title"`
	Options       []string `json:"options"`
	Answer        string   `json:"answer"`
	Explanation   string   `json:"explanation"`
	Difficulty    int      `json:"difficulty"`
	WordPhonetic  string   `json:"word_phonetic"`
	WordAudioText string   `json:"word_audio_text"`
}

func main() {
	dbPath := "quiz.db"
	if len(os.Args) > 1 {
		dbPath = os.Args[1]
	}

	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatalf("Failed to open sqlite %s: %v", dbPath, err)
	}
	defer db.Close()

	// 打印当前题目统计
	printStats(db, "当前导入前数据库统计")

	// 遍历唯一数据源 internal/database/papers 目录下的真题与增补 json 文件
	var files []string
	if _, err := os.Stat("internal/database/papers/real_exam.json"); err == nil {
		files = append(files, "internal/database/papers/real_exam.json")
	}
	extraFiles, err := filepath.Glob("internal/database/papers/extra_*.json")
	if err != nil {
		log.Fatalf("Glob error: %v", err)
	}
	files = append(files, extraFiles...)

	totalImported := 0
	for _, file := range files {
		data, err := os.ReadFile(file)
		if err != nil {
			log.Printf("Read file error %s: %v", file, err)
			continue
		}

		var items []QuestionItem
		if err := json.Unmarshal(data, &items); err != nil {
			log.Printf("Unmarshal error in %s: %v", file, err)
			continue
		}

		insertedOrUpdated := 0
		for _, q := range items {
			optsBytes, _ := json.Marshal(q.Options)
			if q.Type == "" {
				q.Type = "single"
			}
			if q.Difficulty == 0 {
				q.Difficulty = 2
			}
			// 自动执行知识域归一化清洗
			q.Domain = models.NormalizeDomain(q.Domain)

			// 核心改造：使用 ON CONFLICT(title) DO UPDATE 替换陈旧的 INSERT OR IGNORE
			// 【初学者架构认知 · 幂等性 (Idempotency) 与 Upsert 策略】
			// 1. 为什么 INSERT OR IGNORE 是个大坑？
			//    当教研老师修复了某道题的错别字、纠正了错误答案、补充了华为防坑解析、或归一化了知识域时，
			//    INSERT OR IGNORE 发现数据库已有该 title 就会直接静默跳过（Silent Ignore）！
			//    导致你无论执行多少次导入命令，数据库里的陈旧数据永远得不到修正。
			// 2. ON CONFLICT(title) DO UPDATE (即标准 Upsert)：
			//    若题目不存在则正常插入；若题目已存在则自动将 options、answer、explanation、domain
			//    等最新修订内容覆盖更新，保证真题数据永远处于最新修正状态，且脚本无论运行多少次都具备确定性的幂等性。
			res, err := db.Exec(`
				INSERT INTO questions (
					subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
				ON CONFLICT(title) DO UPDATE SET
					subject = excluded.subject,
					domain = excluded.domain,
					type = excluded.type,
					options = excluded.options,
					answer = excluded.answer,
					explanation = excluded.explanation,
					difficulty = excluded.difficulty,
					word_phonetic = excluded.word_phonetic,
					word_audio_text = excluded.word_audio_text,
					updated_at = CURRENT_TIMESTAMP
			`, q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText)
			if err != nil {
				log.Printf("Upsert error for '%s': %v", q.Title, err)
				continue
			}
			rows, _ := res.RowsAffected()
			if rows > 0 {
				insertedOrUpdated++
			}
		}
		log.Printf("文件 [%s]: 包含 %d 题，成功写入/更新 %d 题", file, len(items), insertedOrUpdated)
		totalImported += insertedOrUpdated
	}

	log.Printf("=== 历年真题导入完成，累计有效变更: %d 题 ===", totalImported)
	printStats(db, "导入后最新题库统计")
}

func printStats(db *sql.DB, label string) {
	fmt.Printf("\n--- %s ---\n", label)
	rows, err := db.Query(`
		SELECT subject, domain, count(*) 
		FROM questions 
		GROUP BY subject, domain 
		ORDER BY subject, count(*) DESC
	`)
	if err != nil {
		log.Printf("Query stats error: %v", err)
		return
	}
	defer rows.Close()

	total := 0
	for rows.Next() {
		var subject, domain string
		var count int
		if err := rows.Scan(&subject, &domain, &count); err == nil {
			fmt.Printf("  [%s] - %-26s : %3d 题\n", subject, domain, count)
			total += count
		}
	}
	fmt.Printf("  >> 全题库总计: %d 题 <<\n\n", total)
}
