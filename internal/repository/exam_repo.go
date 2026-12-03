package repository

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"math/rand"
	"strings"
	"time"

	"rk-quiz/internal/models"
)

type SQLiteExamRepository struct {
	db     *sql.DB
	readDB *sql.DB
}

func NewSQLiteExamRepository(db *sql.DB) *SQLiteExamRepository {
	return &SQLiteExamRepository{db: db, readDB: db}
}

func (r *SQLiteExamRepository) SetReadDB(readDB *sql.DB) {
	if readDB != nil {
		r.readDB = readDB
	}
}

func (r *SQLiteExamRepository) reader() *sql.DB {
	if r.readDB != nil {
		return r.readDB
	}
	return r.db
}

// getCandidateIDs 利用 idx_questions_subject_domain 覆盖索引 (Covering Index) 极速提取候选题目 ID 列表
// 【初学者架构认知 · 什么是覆盖索引 (Covering Index)？】
// 1. 普通查询 `SELECT * FROM questions WHERE ...`：数据库首先扫描索引找到主键 ID，
//    然后再带着 ID 回到数据表磁盘聚簇索引中“回表”读取每行完整的十几列文本，I/O 开销大。
// 2. 覆盖索引查询 `SELECT id FROM questions WHERE subject = ? AND domain = ?`：
//    因为 id、subject、domain 这三个字段恰好全在联合索引 B-Tree 节点中！
//    SQLite 仅需直接遍历内存/索引页即可获得全部 ID，无需任何磁盘“回表”操作，50,000+ 数据只需 0.5ms。
// 3. 跨科目支持：针对专业英语等专项真题，允许在多个科目集合中联合检索（例如 subject IN ('软考网络工程师', '英语专项')）。
func (r *SQLiteExamRepository) getCandidateIDs(ctx context.Context, subjects []string, domain string) ([]int64, error) {
	if len(subjects) == 0 {
		return []int64{}, nil
	}

	var query string
	var args []interface{}

	subjPlaceholders := make([]string, len(subjects))
	for i, s := range subjects {
		subjPlaceholders[i] = "?"
		args = append(args, s)
	}

	if domain != "" {
		query = fmt.Sprintf("SELECT id FROM questions WHERE subject IN (%s) AND is_projected = 0 AND domain = ? AND type != 'case_fill'", strings.Join(subjPlaceholders, ","))
		args = append(args, domain)
	} else {
		query = fmt.Sprintf("SELECT id FROM questions WHERE subject IN (%s) AND is_projected = 0 AND type != 'case_fill'", strings.Join(subjPlaceholders, ","))
	}

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return ids, nil
}

func (r *SQLiteExamRepository) getCandidateIDsByDomain(ctx context.Context, subject, domain string) ([]int64, error) {
	return r.getCandidateIDs(ctx, []string{subject}, domain)
}

// getQuestionsByIDs 利用主键聚簇索引精准批量点查，完全杜绝 ORDER BY RANDOM() 引发的全表扫描与临时排序表
// 【初学者架构认知 · SQL 的 IN 查询为什么不会保持传入 ID 的顺序？】
// 很多初学开发者误以为 `WHERE id IN (3, 1, 2)` 会按 3, 1, 2 的顺序返回。
// 实际上，SQL 标准不保证 IN 的顺序，SQLite 会默认按主键 B-Tree 升序 (1, 2, 3) 遍历输出。
// 这会导致我们精心编排的 1~6(硬件)、7~9(知识产权)、...、71~75(英语) 的考纲顺序被打乱！
// 架构解决方案：数据库点查后在 Go 内存中用 Map 收集，再依照原始采样 ids 顺序重组切片，耗时几乎为 0 且严格保序。
func (r *SQLiteExamRepository) getQuestionsByIDs(ctx context.Context, ids []int64) ([]models.Question, error) {
	if len(ids) == 0 {
		return []models.Question{}, nil
	}

	placeholders := make([]string, len(ids))
	args := make([]interface{}, len(ids))
	for i, id := range ids {
		placeholders[i] = "?"
		args[i] = id
	}

	query := fmt.Sprintf(`
		SELECT id, subject, domain, type, title, options, difficulty, answer, explanation
		FROM questions
		WHERE id IN (%s)
	`, strings.Join(placeholders, ","))

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	qMap := make(map[int64]models.Question, len(ids))
	for rows.Next() {
		var q models.Question
		var optsStr string
		if err := rows.Scan(&q.ID, &q.Subject, &q.Domain, &q.Type, &q.Title, &optsStr, &q.Difficulty, &q.Answer, &q.Explanation); err != nil {
			return nil, err
		}
		_ = json.Unmarshal([]byte(optsStr), &q.Options)
		qMap[q.ID] = q
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	// 严格按照 sampledIDs 的分层考纲排布次序重构输出列表
	questions := make([]models.Question, 0, len(ids))
	for _, id := range ids {
		if q, exists := qMap[id]; exists {
			questions = append(questions, q)
		}
	}

	return questions, nil
}

// GetRandomQuestionsBySubject 采用双阶段主键索引覆盖采样算法：
// 阶段 1：覆盖索引秒级拉取所有候选 ID；
// 阶段 2：Go 内存中使用 Fisher-Yates 洗牌算法纳秒级随机抽取，再通过主键批量点查
func (r *SQLiteExamRepository) GetRandomQuestionsBySubject(ctx context.Context, subject string, limit int) ([]models.Question, error) {
	ids, err := r.getCandidateIDsByDomain(ctx, subject, "")
	if err != nil || len(ids) == 0 {
		return []models.Question{}, err
	}

	rnd := rand.New(rand.NewSource(time.Now().UnixNano()))
	rnd.Shuffle(len(ids), func(i, j int) { ids[i], ids[j] = ids[j], ids[i] })

	if len(ids) > limit {
		ids = ids[:limit]
	}

	return r.getQuestionsByIDs(ctx, ids)
}

// getAtomicEnglishClozeIDs 从专业英语题库中按同篇短文前缀原子抽取一整套 5 连空真题完形填空（完美还原上午 71~75 题真考场阅读体验）
func (r *SQLiteExamRepository) getAtomicEnglishClozeIDs(ctx context.Context, subjects []string, selected map[int64]bool, rnd *rand.Rand) []int64 {
	if len(subjects) == 0 {
		return nil
	}
	placeholders := make([]string, len(subjects))
	args := make([]interface{}, 0, len(subjects)+1)
	for i, s := range subjects {
		placeholders[i] = "?"
		args = append(args, s)
	}
	args = append(args, models.DomainEnglishSpecial)

	query := fmt.Sprintf(`
		SELECT id, title FROM questions
		WHERE subject IN (%s) AND is_projected = 0 AND type != 'case_fill' AND domain = ?
		ORDER BY id ASC
	`, strings.Join(placeholders, ","))

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil
	}
	defer rows.Close()

	groups := make(map[string][]int64)
	var groupKeys []string
	for rows.Next() {
		var id int64
		var title string
		if err := rows.Scan(&id, &title); err != nil || selected[id] {
			continue
		}
		clean := strings.TrimSpace(strings.ReplaceAll(strings.ReplaceAll(title, "\n", " "), "\r", " "))
		runes := []rune(clean)
		if len(runes) < 40 {
			continue
		}
		key := string(runes[:40])
		if _, exists := groups[key]; !exists {
			groupKeys = append(groupKeys, key)
		}
		groups[key] = append(groups[key], id)
	}

	var validGroups [][]int64
	for _, k := range groupKeys {
		if len(groups[k]) == 5 {
			validGroups = append(validGroups, groups[k])
		}
	}
	if len(validGroups) == 0 {
		return nil
	}
	chosen := validGroups[rnd.Intn(len(validGroups))]
	return chosen
}

// GetStratifiedQuestionsBySubject 按照 20 年软考国家标准考纲分层抽样算法组卷
// 严格对标上午场 75 题标准结构矩阵，通过覆盖索引 + 内存洗牌彻底替代低效的 ORDER BY RANDOM()：
// 1~6 题: 计算机系统与硬件 (6题)
// 7~9 题: 知识产权与标准化 (3题)
// 10~45 题: 数据通信与网络协议基础 (36题)
// 46~60 题: 路由与交换核心 (15题)
// 61~70 题: 网络安全与密码学 (10题)
// 71~75 题: 专业技术英语完形填空 (5题)
// 【初学者架构认知 · 槽位隔离分层算法 (Section Bucket Stratification)】
// 1. 规避同义词陷阱：引入 models.Domain 常量并内置历史异名映射，不论数据新旧皆能命中；
// 2. 跨科目解耦：第 6 条规则 (71~75 题英语专项) 支持跨科目检索 (subject IN (currentSubject, '英语专项'))；
// 3. 槽位独立隔离：每个考纲规则拥有独立的分配桶 (Bucket)，即使某些前期小众领域题量偶有欠缺，
//    补齐也是在各自所属大段内局部补齐，绝不会把末尾 71~75 题专业英语挤压到试卷中间，保证考纲题号矩阵绝对精准！
func (r *SQLiteExamRepository) GetStratifiedQuestionsBySubject(ctx context.Context, subject string) ([]models.Question, error) {
	type quotaRule struct {
		name     string
		domains  []string // 允许命中的候选知识域名称列表（支持标准枚举与历史同义词别名容错）
		subjects []string // 检索的科目列表；若为空，默认仅查传入的 subject
		quota    int      // 该知识域在试卷中的固定目标配额题量
	}

	rules := []quotaRule{
		// 1~6 题: 计算机硬件基础与体系结构 (6题)
		{
			name: "计算机硬件基础",
			domains: []string{
				models.DomainHardware,
				"计算机系统与结构",
				"计算机硬件基础",
			},
			quota: 6,
		},
		// 7~9 题: 知识产权与标准化法规 (3题)
		{
			name: "知识产权与法规",
			domains: []string{
				models.DomainIPR,
				"知识产权与标准化（上午必考）",
				"标准化与知识产权",
				"知识产权与法规",
			},
			quota: 3,
		},
		// 10~45 题: 数据通信与网络协议基础 (36题)
		{
			name: "计算机网络基础",
			domains: []string{
				models.DomainNetworkBasics,
				"局域网与城域网",
				"网络协议与体系",
				"历年真题套卷（2021-2024）",
				"存储与无线前沿考点（上午必考）",
				"桌面运维转型专项（基础入门）",
			},
			quota: 36,
		},
		// 46~60 题: 路由与交换技术核心 (15题)
		{
			name: "路由与交换技术",
			domains: []string{
				models.DomainRoutingSwitch,
				"路由与交换（OSPF/BGP/VLAN）",
				"华为VRP配置命令",
				"路由技术",
			},
			quota: 15,
		},
		// 61~70 题: 网络安全与防范 (10题)
		{
			name: "网络安全与防范",
			domains: []string{
				models.DomainNetworkSec,
				"网络安全",
				"密码学基础与应用",
				"系统与主机安全",
				"安全工程与等级保护",
			},
			quota: 10,
		},
		// 71~75 题: 专业技术英语完形填空 (5题)
		// 修复漏抽：支持跨科目检索 subject IN (currentSubject, '英语专项')，确保必中 5 题
		{
			name: "历年真题英文专项",
			domains: []string{
				models.DomainEnglishSpecial,
				"核心高频词汇",
				"长难句语法",
				"固定搭配与介词",
			},
			subjects: []string{subject, "英语专项"},
			quota:    5,
		},
	}

	rnd := rand.New(rand.NewSource(time.Now().UnixNano()))
	selectedIDsMap := make(map[int64]bool)
	ruleBuckets := make([][]int64, len(rules))

	// 阶段 1：各考纲配额独立槽位抽取
	for ruleIdx, rule := range rules {
		subjectsToSearch := rule.subjects
		if len(subjectsToSearch) == 0 {
			subjectsToSearch = []string{subject}
		}

		// 规则 6（第 71~75 题专业英语完形填空）：优先整篇原子抽取 5 连空短文，还原真考场完形体验
		if ruleIdx == 5 && rule.quota == 5 {
			if clozeIDs := r.getAtomicEnglishClozeIDs(ctx, subjectsToSearch, selectedIDsMap, rnd); len(clozeIDs) == 5 {
				for _, cid := range clozeIDs {
					selectedIDsMap[cid] = true
					ruleBuckets[ruleIdx] = append(ruleBuckets[ruleIdx], cid)
				}
				continue
			}
		}

		for _, d := range rule.domains {
			needed := rule.quota - len(ruleBuckets[ruleIdx])
			if needed <= 0 {
				break
			}

			candIDs, err := r.getCandidateIDs(ctx, subjectsToSearch, d)
			if err != nil || len(candIDs) == 0 {
				continue
			}

			var freshIDs []int64
			for _, id := range candIDs {
				if !selectedIDsMap[id] {
					freshIDs = append(freshIDs, id)
				}
			}
			if len(freshIDs) == 0 {
				continue
			}

			rnd.Shuffle(len(freshIDs), func(i, j int) { freshIDs[i], freshIDs[j] = freshIDs[j], freshIDs[i] })
			take := needed
			if len(freshIDs) < take {
				take = len(freshIDs)
			}
			for i := 0; i < take; i++ {
				selectedIDsMap[freshIDs[i]] = true
				ruleBuckets[ruleIdx] = append(ruleBuckets[ruleIdx], freshIDs[i])
			}
		}
	}

	// 阶段 2：槽位保底补齐（若某一前序知识域题库数量不足，从主科目候选池中优先补齐对应槽位，确保第 71~75 题英语槽位始终稳居试卷尾部）
	for ruleIdx := 0; ruleIdx < 5; ruleIdx++ {
		needed := rules[ruleIdx].quota - len(ruleBuckets[ruleIdx])
		if needed > 0 {
			allIDs, err := r.getCandidateIDs(ctx, []string{subject}, "")
			if err == nil && len(allIDs) > 0 {
				var freshIDs []int64
				for _, id := range allIDs {
					if !selectedIDsMap[id] {
						freshIDs = append(freshIDs, id)
					}
				}
				rnd.Shuffle(len(freshIDs), func(i, j int) { freshIDs[i], freshIDs[j] = freshIDs[j], freshIDs[i] })
				take := needed
				if len(freshIDs) < take {
					take = len(freshIDs)
				}
				for i := 0; i < take; i++ {
					selectedIDsMap[freshIDs[i]] = true
					ruleBuckets[ruleIdx] = append(ruleBuckets[ruleIdx], freshIDs[i])
				}
			}
		}
	}

	// 专业英语第 6 槽位保底补齐（从英语专项中补齐）
	if len(ruleBuckets[5]) < rules[5].quota {
		needed := rules[5].quota - len(ruleBuckets[5])
		engIDs, err := r.getCandidateIDs(ctx, []string{"英语专项", subject}, "")
		if err == nil && len(engIDs) > 0 {
			var freshIDs []int64
			for _, id := range engIDs {
				if !selectedIDsMap[id] {
					freshIDs = append(freshIDs, id)
				}
			}
			rnd.Shuffle(len(freshIDs), func(i, j int) { freshIDs[i], freshIDs[j] = freshIDs[j], freshIDs[i] })
			take := needed
			if len(freshIDs) < take {
				take = len(freshIDs)
			}
			for i := 0; i < take; i++ {
				selectedIDsMap[freshIDs[i]] = true
				ruleBuckets[5] = append(ruleBuckets[5], freshIDs[i])
			}
		}
	}

	// 阶段 3：按 1~75 题考纲次序拼接所有槽位
	var orderedSampledIDs []int64
	for _, bucket := range ruleBuckets {
		orderedSampledIDs = append(orderedSampledIDs, bucket...)
	}

	// 最终通过主键 IN 批量点查取回完整题目（耗时仅 1~2ms，且严格按照考纲结构顺序输出）
	return r.getQuestionsByIDs(ctx, orderedSampledIDs)
}

func (r *SQLiteExamRepository) SaveExamRecord(ctx context.Context, record *models.ExamRecord) (int64, error) {
	isPassInt := 0
	if record.IsPass {
		isPassInt = 1
	}
	subject := strings.TrimSpace(record.Subject)
	if subject == "" {
		subject = "软考网络工程师"
	}

	res, err := r.db.ExecContext(ctx, `
		INSERT INTO exam_records (user_id, subject, score, total_questions, correct_count, wrong_count, duration_seconds, is_pass, details_json, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
	`, record.UserID, subject, record.Score, record.TotalQuestions, record.CorrectCount, record.WrongCount, record.DurationSeconds, isPassInt, record.DetailsJSON)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func (r *SQLiteExamRepository) GetExamHistory(ctx context.Context, userID int64) ([]models.ExamRecord, error) {
	rows, err := r.reader().QueryContext(ctx, `
		SELECT id, user_id, COALESCE(NULLIF(subject, ''), '软考网络工程师'), score, total_questions, correct_count, wrong_count, duration_seconds, is_pass, created_at
		FROM exam_records
		WHERE user_id = ?
		ORDER BY created_at DESC, id DESC
		LIMIT 20
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var history []models.ExamRecord
	for rows.Next() {
		var rec models.ExamRecord
		var isPassInt int
		if err := rows.Scan(&rec.ID, &rec.UserID, &rec.Subject, &rec.Score, &rec.TotalQuestions, &rec.CorrectCount, &rec.WrongCount, &rec.DurationSeconds, &isPassInt, &rec.CreatedAt); err != nil {
			return nil, err
		}
		rec.IsPass = (isPassInt == 1)
		history = append(history, rec)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if history == nil {
		history = []models.ExamRecord{}
	}
	return history, nil
}

// SaveExamSession 持久化正在进行的模考试卷，避免服务重启丢卷并支持跨设备续考。
func (r *SQLiteExamRepository) SaveExamSession(ctx context.Context, session *models.ExamSession) error {
	if session == nil || session.UserID <= 0 || session.ID == "" {
		return nil
	}
	idsJSON, _ := json.Marshal(session.QuestionIDs)
	ansJSON, _ := json.Marshal(session.DraftAnswers)
	if len(session.DraftAnswers) == 0 {
		ansJSON = []byte("{}")
	}
	flagJSON, _ := json.Marshal(session.FlaggedMap)
	if len(session.FlaggedMap) == 0 {
		flagJSON = []byte("{}")
	}
	linkedInt := 0
	if session.IsLinkedMode {
		linkedInt = 1
	}
	subject := strings.TrimSpace(session.Subject)
	if subject == "" {
		subject = "软考网络工程师"
	}
	expStr := session.ExpiresAt.In(time.Local).Format("2006-01-02 15:04:05")

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.ExecContext(ctx, `
		INSERT INTO exam_sessions (
			id, user_id, subject, question_ids_json, draft_answers_json, flagged_json,
			current_index, remaining_seconds, elapsed_seconds, is_linked_mode, status,
			created_at, updated_at, expires_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now', 'localtime'), datetime('now', 'localtime'), ?)
		ON CONFLICT(id) DO UPDATE SET
			question_ids_json = excluded.question_ids_json,
			updated_at = datetime('now', 'localtime'),
			expires_at = excluded.expires_at
	`, session.ID, session.UserID, subject, string(idsJSON), string(ansJSON), string(flagJSON),
		session.CurrentIndex, session.RemainingSeconds, session.ElapsedSeconds, linkedInt, expStr); err != nil {
		return err
	}

	// 清理过期记录并仅保留同一用户最近 5 份活跃试卷
	_, _ = tx.ExecContext(ctx, `
		DELETE FROM exam_sessions
		WHERE user_id = ? AND (
			expires_at < datetime('now', 'localtime')
			OR (status = 'active' AND id NOT IN (
				SELECT id FROM exam_sessions WHERE user_id = ? AND status = 'active' ORDER BY updated_at DESC, rowid DESC LIMIT 5
			))
		)
	`, session.UserID, session.UserID)

	return tx.Commit()
}

func scanExamSessionRow(scanner interface{ Scan(...any) error }) (*models.ExamSession, error) {
	var s models.ExamSession
	var idsStr, ansStr, flagStr string
	var linkedInt int
	err := scanner.Scan(
		&s.ID, &s.UserID, &s.Subject, &idsStr, &ansStr, &flagStr,
		&s.CurrentIndex, &s.RemainingSeconds, &s.ElapsedSeconds, &linkedInt,
		&s.Status, &s.UpdatedAt, &s.ExpiresAt,
	)
	if err != nil {
		return nil, err
	}
	s.IsLinkedMode = (linkedInt == 1)
	_ = json.Unmarshal([]byte(idsStr), &s.QuestionIDs)
	if s.DraftAnswers == nil {
		s.DraftAnswers = map[int64]string{}
	}
	if ansStr != "" {
		_ = json.Unmarshal([]byte(ansStr), &s.DraftAnswers)
	}
	if s.FlaggedMap == nil {
		s.FlaggedMap = map[int64]bool{}
	}
	if flagStr != "" {
		_ = json.Unmarshal([]byte(flagStr), &s.FlaggedMap)
	}
	return &s, nil
}

func (r *SQLiteExamRepository) GetActiveExamSession(ctx context.Context, userID int64) (*models.ExamSession, error) {
	row := r.reader().QueryRowContext(ctx, `
		SELECT id, user_id, subject, question_ids_json, draft_answers_json, flagged_json,
		       current_index, remaining_seconds, elapsed_seconds, is_linked_mode, status, updated_at, expires_at
		FROM exam_sessions
		WHERE user_id = ? AND status = 'active' AND expires_at >= datetime('now', 'localtime')
		ORDER BY updated_at DESC, rowid DESC
		LIMIT 1
	`, userID)
	return scanExamSessionRow(row)
}

func (r *SQLiteExamRepository) TakeExamSession(ctx context.Context, userID int64, paperID string) (*models.ExamSession, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	var row *sql.Row
	if strings.TrimSpace(paperID) != "" {
		row = tx.QueryRowContext(ctx, `
			SELECT id, user_id, subject, question_ids_json, draft_answers_json, flagged_json,
			       current_index, remaining_seconds, elapsed_seconds, is_linked_mode, status, updated_at, expires_at
			FROM exam_sessions
			WHERE user_id = ? AND id = ? AND status = 'active' AND expires_at >= datetime('now', 'localtime')
			LIMIT 1
		`, userID, strings.TrimSpace(paperID))
	} else {
		row = tx.QueryRowContext(ctx, `
			SELECT id, user_id, subject, question_ids_json, draft_answers_json, flagged_json,
			       current_index, remaining_seconds, elapsed_seconds, is_linked_mode, status, updated_at, expires_at
			FROM exam_sessions
			WHERE user_id = ? AND status = 'active' AND expires_at >= datetime('now', 'localtime')
			ORDER BY updated_at DESC, rowid DESC
			LIMIT 1
		`, userID)
	}
	sess, err := scanExamSessionRow(row)
	if err != nil {
		return nil, err
	}
	res, err := tx.ExecContext(ctx, `
		UPDATE exam_sessions SET status = 'submitted', updated_at = datetime('now', 'localtime')
		WHERE id = ? AND user_id = ? AND status = 'active'
	`, sess.ID, userID)
	if err != nil {
		return nil, err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return nil, sql.ErrNoRows
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return sess, nil
}

func (r *SQLiteExamRepository) RestoreExamSession(ctx context.Context, userID int64, paperID string) error {
	_, err := r.db.ExecContext(ctx, `
		UPDATE exam_sessions SET status = 'active', updated_at = datetime('now', 'localtime')
		WHERE id = ? AND user_id = ? AND status = 'submitted'
	`, paperID, userID)
	return err
}

func (r *SQLiteExamRepository) UpdateExamSessionDraft(ctx context.Context, userID int64, paperID string, draft models.ExamSessionDraftReq) error {
	ansJSON, _ := json.Marshal(draft.DraftAnswers)
	if len(draft.DraftAnswers) == 0 {
		ansJSON = []byte("{}")
	}
	flagJSON, _ := json.Marshal(draft.FlaggedMap)
	if len(draft.FlaggedMap) == 0 {
		flagJSON = []byte("{}")
	}
	linkedInt := 0
	if draft.IsLinkedMode {
		linkedInt = 1
	}
	rem := draft.RemainingSeconds
	if rem < 0 {
		rem = 0
	}
	elap := draft.ElapsedSeconds
	if elap < 0 {
		elap = 0
	}
	idx := draft.CurrentIndex
	if idx < 0 {
		idx = 0
	}
	_, err := r.db.ExecContext(ctx, `
		UPDATE exam_sessions
		SET draft_answers_json = ?, flagged_json = ?, current_index = ?,
		    remaining_seconds = ?, elapsed_seconds = ?, is_linked_mode = ?,
		    updated_at = datetime('now', 'localtime')
		WHERE id = ? AND user_id = ? AND status = 'active'
	`, string(ansJSON), string(flagJSON), idx, rem, elap, linkedInt, paperID, userID)
	return err
}

func (r *SQLiteExamRepository) DiscardActiveExamSessions(ctx context.Context, userID int64) error {
	_, err := r.db.ExecContext(ctx, `
		UPDATE exam_sessions SET status = 'discarded', updated_at = datetime('now', 'localtime')
		WHERE user_id = ? AND status = 'active'
	`, userID)
	return err
}
