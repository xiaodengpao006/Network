package repository

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log"
	"math"
	"regexp"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
	"rk-quiz/internal/utils"
)

// InMemCaseRepository 负责下午案例大题的题库维护、智能语法评分与全流程持久化
// 【初学者架构认知 · 仓储层的职责演进与依赖注入 (Dependency Injection)】
//  1. 为什么纯内存 Repository 是个隐患？
//     之前版本交卷后仅在内存算分返回 JSON，服务器一旦重启或用户刷新页面，成绩全部丢失，且错题无法沉淀。
//  2. 依赖注入 (DI)：我们将 *sql.DB（持久化存储）与 *evaluator.CaseFillEvaluator（命令语法分析器）
//     显式注入进 Repository，让它既保留了高效的内存题库读取，又具备了落库到 case_records 与联动错题本的能力。
type InMemCaseRepository struct {
	mu             sync.RWMutex
	db             *sql.DB
	readDB         *sql.DB
	eval           *evaluator.CaseFillEvaluator
	cases          []models.AfternoonCase
	caseMap        map[string]models.AfternoonCase
	papersCache    []models.CasePaperSet
	version        atomic.Uint64
	onScoreChanged func()
}

func NewInMemCaseRepository(db *sql.DB, eval *evaluator.CaseFillEvaluator) *InMemCaseRepository {
	if eval == nil {
		eval = evaluator.NewCaseFillEvaluator()
	}
	repo := &InMemCaseRepository{
		db:     db,
		readDB: db,
		eval:   eval,
		cases:  initAfternoonCases(),
	}
	// 若数据库连接有效，确保在初始化时将预置案例作为种子数据写入 afternoon_cases 表，
	// 并一次性载入全量（含自定义导入）案例至内存缓存与索引，消除后续请求的重复 SQLite 读取与 JSON 反序列化。
	if db != nil {
		repo.seedCasesToDB()
		repo.loadCacheFromDB()
	}
	repo.rebuildIndexesLocked()
	repo.version.Store(1)
	return repo
}

// SetReadDB 配置独立 WAL 只读并发连接池（未设置时默认回退主连接）
func (r *InMemCaseRepository) SetReadDB(readDB *sql.DB) {
	if readDB != nil {
		r.readDB = readDB
	}
}

// SetLeaderboardInvalidator 注册错题投影联动后失效排行榜缓存的回调
func (r *InMemCaseRepository) SetLeaderboardInvalidator(fn func()) {
	r.onScoreChanged = fn
}

func (r *InMemCaseRepository) reader() *sql.DB {
	if r.readDB != nil {
		return r.readDB
	}
	return r.db
}

// CatalogVersion 返回当前案例库内存缓存版本号（用于 HTTP ETag 与预序列化 JSON 缓存失效控制）
func (r *InMemCaseRepository) CatalogVersion() uint64 {
	return r.version.Load()
}

func (r *InMemCaseRepository) loadCacheFromDB() {
	if r.db == nil {
		return
	}
	rows, err := r.db.QueryContext(context.Background(), `SELECT content_json FROM afternoon_cases ORDER BY rowid ASC`)
	if err != nil {
		return
	}
	defer rows.Close()

	var dbCases []models.AfternoonCase
	for rows.Next() {
		var contentJSON string
		if err := rows.Scan(&contentJSON); err != nil {
			return
		}
		var item models.AfternoonCase
		if err := json.Unmarshal([]byte(contentJSON), &item); err != nil {
			log.Printf("[CASE] 案例 JSON 解析失败，已跳过: %v", err)
			continue
		}
		dbCases = append(dbCases, item)
	}
	if err := rows.Err(); err != nil {
		return
	}
	if len(dbCases) > 0 {
		r.cases = dbCases
	}
}

func (r *InMemCaseRepository) rebuildIndexesLocked() {
	m := make(map[string]models.AfternoonCase, len(r.cases))
	for _, c := range r.cases {
		m[c.ID] = c
	}
	r.caseMap = m
	r.papersCache = buildCasePaperSets(r.cases)
}

// seedCasesToDB 确保 afternoon_cases 表拥有最新内置案例题库，同时保护管理员通过 BatchImportCases 覆盖的自定义题库
func (r *InMemCaseRepository) seedCasesToDB() {
	ctx := context.Background()
	rawAll, _ := json.Marshal(r.cases)
	sum := sha256.Sum256(rawAll)
	seedHash := hex.EncodeToString(sum[:])

	var cnt int
	_ = r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM afternoon_cases").Scan(&cnt)
	var savedHash string
	_ = r.db.QueryRowContext(ctx, "SELECT value FROM system_settings WHERE key = 'case_seed_hash'").Scan(&savedHash)
	if cnt > 0 && savedHash == seedHash {
		return
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return
	}
	defer tx.Rollback()

	stmt, err := tx.PrepareContext(ctx, `
		INSERT INTO afternoon_cases (id, content_json, source, created_at)
		VALUES (?, ?, 'seed', datetime('now', 'localtime'))
		ON CONFLICT(id) DO UPDATE SET
			content_json = excluded.content_json
		WHERE COALESCE(afternoon_cases.source, 'seed') != 'custom'
	`)
	if err != nil {
		return
	}
	defer stmt.Close()

	for _, c := range r.cases {
		b, err := json.Marshal(c)
		if err != nil {
			continue
		}
		_, _ = stmt.ExecContext(ctx, c.ID, string(b))
	}

	if err := tx.Commit(); err == nil {
		_, _ = r.db.ExecContext(ctx, `
			INSERT INTO system_settings (key, value) VALUES ('case_seed_hash', ?)
			ON CONFLICT(key) DO UPDATE SET value = excluded.value
		`, seedHash)
	}
}

// ListCases 获取下午案例试题列表（直接读取常驻内存缓存，BatchImportCases 自动热更新并递增版本号）
func (r *InMemCaseRepository) ListCases(ctx context.Context) ([]models.AfternoonCase, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	// 返回切片副本，避免调用方并发读取时与导入写入发生竞争
	return append([]models.AfternoonCase(nil), r.cases...), nil
}

// GetCaseByID 根据唯一编号 O(1) 查询案例详情
func (r *InMemCaseRepository) GetCaseByID(ctx context.Context, id string) (*models.AfternoonCase, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	if c, ok := r.caseMap[id]; ok {
		cp := c
		return &cp, nil
	}
	return nil, fmt.Errorf("案例试题 '%s' 未找到", id)
}

// BatchImportCases 批量导入下午案例大题（支持 ON CONFLICT 动态覆盖修正）
func (r *InMemCaseRepository) BatchImportCases(ctx context.Context, cases []models.AfternoonCase) (int, error) {
	if len(cases) == 0 {
		return 0, fmt.Errorf("待导入案例试题列表不能为空")
	}

	type preparedCase struct {
		item        models.AfternoonCase
		contentJSON string
	}
	prepared := make([]preparedCase, 0, len(cases))
	batchTS := time.Now().UnixNano()
	for ci, c := range cases {
		c.ID = strings.TrimSpace(c.ID)
		if c.ID == "" {
			// 按纳秒时间戳 + 批次序号生成，保证高并发导入互不冲突
			c.ID = fmt.Sprintf("case-import-%d-%d", batchTS, ci+1)
		}

		// 智能校验并回写缺失的空位默认分值（2分），确保后续判分与总分严格一致
		calcScore := 0
		for qi := range c.Questions {
			for bi := range c.Questions[qi].Blanks {
				if c.Questions[qi].Blanks[bi].Score <= 0 {
					c.Questions[qi].Blanks[bi].Score = 2
				}
				calcScore += c.Questions[qi].Blanks[bi].Score
			}
		}
		// 总分必须等于各空分值之和，否则及格线、得分率与逐题检查会互相矛盾
		if calcScore > 0 {
			c.TotalScore = calcScore
		}

		contentBytes, err := json.Marshal(c)
		if err != nil {
			continue
		}
		prepared = append(prepared, preparedCase{item: c, contentJSON: string(contentBytes)})
	}

	if len(prepared) == 0 {
		return 0, fmt.Errorf("没有可序列化的有效案例")
	}

	imported := 0
	committed := make([]models.AfternoonCase, 0, len(prepared))
	if r.db != nil {
		tx, err := r.db.BeginTx(ctx, nil)
		if err != nil {
			return 0, fmt.Errorf("开启案例批量导入事务失败: %w", err)
		}
		defer tx.Rollback()

		stmt, err := tx.PrepareContext(ctx, `
			INSERT INTO afternoon_cases (id, content_json, source, created_at)
			VALUES (?, ?, 'custom', datetime('now', 'localtime'))
			ON CONFLICT(id) DO UPDATE SET
				content_json = excluded.content_json,
				source = 'custom',
				created_at = datetime('now', 'localtime')
		`)
		if err != nil {
			return 0, fmt.Errorf("预编译案例导入语句失败: %w", err)
		}
		defer stmt.Close()

		for _, pc := range prepared {
			res, err := stmt.ExecContext(ctx, pc.item.ID, pc.contentJSON)
			if err != nil {
				log.Printf("[CASE BATCH IMPORT ERROR] 案例 %s 写入失败: %v", pc.item.ID, err)
				continue
			}
			if rows, _ := res.RowsAffected(); rows > 0 {
				imported++
			}
			committed = append(committed, pc.item)
		}
		if err := tx.Commit(); err != nil {
			return 0, fmt.Errorf("提交案例批量导入事务失败: %w", err)
		}
	} else {
		for _, pc := range prepared {
			committed = append(committed, pc.item)
		}
	}

	// 在数据库提交成功后，单次加锁统一更新内存题库与索引，避免半成品暴露与频繁加锁
	if len(committed) > 0 {
		r.mu.Lock()
		for _, c := range committed {
			found := false
			for i, existCase := range r.cases {
				if existCase.ID == c.ID {
					r.cases[i] = c
					found = true
					break
				}
			}
			if !found {
				r.cases = append(r.cases, c)
				if r.db == nil {
					imported++
				}
			}
		}
		r.rebuildIndexesLocked()
		r.mu.Unlock()
		r.version.Add(1)
	}

	return imported, nil
}

// EvaluateCase 提交下午案例题作答并使用 CaseFillEvaluator 智能评分，同时将成绩落库并沉淀错题
func (r *InMemCaseRepository) EvaluateCase(ctx context.Context, userID int64, req models.CaseSubmitReq) (*models.CaseSubmitResp, error) {
	c, err := r.GetCaseByID(ctx, req.CaseID)
	if err != nil {
		return nil, err
	}

	earnedScore := 0
	totalScore := effectiveCaseTotal(c)
	var blankDetails []models.BlankScoreDetail

	for _, subQ := range c.Questions {
		for _, b := range subQ.Blanks {
			key := fmt.Sprintf("q%d_b%d", subQ.SubIndex, b.Index)
			userAns := strings.TrimSpace(req.Answers[key])

			// 核心修复：调用注入的 evaluator.CaseFillEvaluator 判分器，完美享受华为缩写容错
			isCorrect := r.matchCaseAnswer(userAns, b.Answers)
			blankMax := effectiveBlankScore(b.Score)
			sc := 0
			if isCorrect {
				sc = blankMax
				earnedScore += sc
			}

			blankDetails = append(blankDetails, models.BlankScoreDetail{
				BlankKey:    key,
				BlankIndex:  b.Index,
				UserAnswer:  userAns,
				StandardAns: b.Answers,
				IsCorrect:   isCorrect,
				Score:       sc,
				MaxScore:    blankMax,
				Explanation: b.Explanation,
			})
		}
	}

	rate := 0.0
	if totalScore > 0 {
		rate = float64(earnedScore) / float64(totalScore) * 100
	}

	analysis := fmt.Sprintf("本次案例得分: %d/%d 分（得分率: %.1f%%）。", earnedScore, totalScore, rate)
	if rate >= 60 {
		analysis += " 恭喜达到下午场及格标准！命令语法规范，关键参数无误。"
	} else {
		analysis += " 案例分析题是软考通关死穴！请重点对照标准命令与考场防坑解析，尤其是反掩码、接口类型与放行VLAN语法。"
	}

	resp := &models.CaseSubmitResp{
		CaseID:          c.ID,
		TotalScore:      totalScore,
		EarnedScore:     earnedScore,
		PassRate:        rate,
		BlankDetails:    blankDetails,
		OverallAnalysis: analysis,
	}

	// 核心修复：持久化至 case_records 表，记录下午案例得分趋势，并同步错题本
	if r.db != nil && userID > 0 {
		// 先同步错题本（内部使用独立事务，失败时自动回滚，避免留下残缺状态）
		if err := r.syncWrongBlanksToMistakeBook(ctx, userID, c, blankDetails); err != nil {
			return nil, err
		}

		detailsBytes, _ := json.Marshal(blankDetails)
		_, err := r.db.ExecContext(ctx, `
			INSERT INTO case_records (user_id, case_id, earned_score, total_score, pass_rate, details_json, created_at)
			VALUES (?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
		`, userID, c.ID, earnedScore, totalScore, rate, string(detailsBytes))
		if err != nil {
			log.Printf("[CASE DB WARNING] Failed to persist case_record: %v", err)
		}
	}

	return resp, nil
}

// CheckCaseSubQuestion 对单个小题进行即时核对（与正式交卷 100% 同源的 CaseFillEvaluator + 中文语义判分，但不写入考试流水与错题本）
func (r *InMemCaseRepository) CheckCaseSubQuestion(ctx context.Context, req models.CaseCheckSubQReq) (*models.CaseCheckSubQResp, error) {
	c, err := r.GetCaseByID(ctx, req.CaseID)
	if err != nil {
		return nil, err
	}

	var targetSubQ *models.AfternoonSubQuestion
	for i := range c.Questions {
		if c.Questions[i].SubIndex == req.SubIndex {
			targetSubQ = &c.Questions[i]
			break
		}
	}
	if targetSubQ == nil {
		return nil, fmt.Errorf("未找到案例 '%s' 的第 %d 小题", req.CaseID, req.SubIndex)
	}

	earnedScore := 0
	totalScore := 0
	blankDetails := make([]models.BlankScoreDetail, 0, len(targetSubQ.Blanks))
	for _, b := range targetSubQ.Blanks {
		key := fmt.Sprintf("q%d_b%d", targetSubQ.SubIndex, b.Index)
		userAns := strings.TrimSpace(req.Answers[key])
		isCorrect := r.matchCaseAnswer(userAns, b.Answers)
		blankMax := effectiveBlankScore(b.Score)
		sc := 0
		if isCorrect {
			sc = blankMax
			earnedScore += sc
		}
		totalScore += blankMax
		blankDetails = append(blankDetails, models.BlankScoreDetail{
			BlankKey:    key,
			BlankIndex:  b.Index,
			UserAnswer:  userAns,
			StandardAns: b.Answers,
			IsCorrect:   isCorrect,
			Score:       sc,
			MaxScore:    blankMax,
			Explanation: b.Explanation,
		})
	}

	return &models.CaseCheckSubQResp{
		CaseID:       c.ID,
		SubIndex:     targetSubQ.SubIndex,
		EarnedScore:  earnedScore,
		TotalScore:   totalScore,
		BlankDetails: blankDetails,
	}, nil
}

// matchCaseAnswer 两级判分：CLI 命令走严格归一化，中文简答题走关键词与语义容错匹配
func (r *InMemCaseRepository) matchCaseAnswer(user string, standards []string) bool {
	user = strings.TrimSpace(user)
	if user == "" {
		return false
	}

	for _, std := range standards {
		// 1. 优先走统一 CLI / 精确判分器（覆盖所有华为/Linux命令、IP、掩码、端口、单字母、中文简答语义）
		if r.eval != nil {
			if res := r.eval.Evaluate(user, std); res.IsCorrect {
				return true
			}
		} else if cleanCommandStr(user) == cleanCommandStr(std) {
			return true
		}

		// 2. r.eval == nil 降级路径仍保留中文简答题容错匹配
		if evaluator.HasChineseChar(std) && evaluator.MatchChineseEssay(user, std) {
			return true
		}
	}
	return false
}

// syncWrongBlanksToMistakeBook 将案例答错的填空同步映射为题目并写入错题本 (user_question_states)
// 【初学者架构认知 · 复杂复合题向原子错题的投影转换 (Projection Mapping)】
// 案例题是一个包含多个小问的大文本，直接收录整个大题会导致错题本无法单项复习。
// 我们在用户答错某个空时，将该空的具体考点动态投影为一个标准的 case_fill 题目存入 questions 表，
// 并将其关联至 user_question_states (is_in_wrong_book = 1)，让学员在“错题本”和“艾宾浩斯复习”中能针对性重练该空！
func (r *InMemCaseRepository) syncWrongBlanksToMistakeBook(ctx context.Context, userID int64, c *models.AfternoonCase, details []models.BlankScoreDetail) error {
	defer utils.LockUser(userID)()

	// 整个提交放进同一事务：避免中途失败造成错题本只更新一半（单连接模式下事务内必须全部使用 tx）
	tx, txErr := r.db.BeginTx(ctx, nil)
	if txErr != nil {
		log.Printf("[CASE] 开启错题同步事务失败: %v", txErr)
		return fmt.Errorf("begin mistake sync tx: %w", txErr)
	}
	defer tx.Rollback()

	// 建立 subIndex -> subQuestion 与 (subIndex, blankIndex) -> prompt 映射
	subQMap := make(map[int]models.AfternoonSubQuestion, len(c.Questions))
	blankPromptMap := make(map[string]string)
	for _, sq := range c.Questions {
		subQMap[sq.SubIndex] = sq
		for _, b := range sq.Blanks {
			blankPromptMap[fmt.Sprintf("q%d_b%d", sq.SubIndex, b.Index)] = strings.TrimSpace(b.Prompt)
		}
	}

	for _, d := range details {
		// 解析 BlankKey，如 "q1_b2"
		var subIdx, blankIdx int
		_, _ = fmt.Sscanf(d.BlankKey, "q%d_b%d", &subIdx, &blankIdx)
		subQ := subQMap[subIdx]

		// 使用案例 ID + 小题序号 + 空位序号构造全局唯一标识，彻底避免不同小题标题相同或同空号导致的 title 唯一索引碰撞
		marker := fmt.Sprintf("[%s#q%d_b%d]", c.ID, subIdx, d.BlankIndex)
		qTitle := fmt.Sprintf("【下午案例·%s】问题%d·%s (第%d空) %s", c.Title, subIdx, subQ.Title, d.BlankIndex, marker)
		if qBody := strings.TrimSpace(subQ.Question); qBody != "" {
			qTitle += "\n\n" + qBody
		}

		// 构建 options 提示文本，确保前端刷题页对 case_fill 题型能正确渲染输入框与具体空位提示
		promptText := blankPromptMap[d.BlankKey]
		if promptText == "" {
			promptText = "请填写标准命令或核心考点关键词"
		}
		promptHint := fmt.Sprintf("(%d) %s", d.BlankIndex, promptText)
		optsJSON, _ := json.Marshal([]string{promptHint})
		stdAnsStr := strings.Join(d.StandardAns, " | ")

		// 先按精确标题或唯一标记查找已投影题目
		var questionID int64
		err := tx.QueryRowContext(ctx,
			"SELECT id FROM questions WHERE title = ? OR (type = 'case_fill' AND title LIKE ? ESCAPE '\\') LIMIT 1",
			qTitle, likeEscape(marker),
		).Scan(&questionID)

		if err != nil || questionID == 0 {
			// 仅当答错时才将空位投影录入公共 questions 题库；首次即答对的空位不再污染题库与日志
			if d.IsCorrect {
				continue
			}
			res, insertErr := tx.ExecContext(ctx, `
				INSERT INTO questions (
					subject, domain, type, title, options, answer, explanation, difficulty, is_projected, created_at, updated_at
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now', 'localtime'), datetime('now', 'localtime'))
			`, "软考网络工程师", "下午案例实战与命令填空", "case_fill", qTitle, string(optsJSON), stdAnsStr, d.Explanation, 3)
			if insertErr != nil {
				return fmt.Errorf("insert projected case question: %w", insertErr)
			}
			questionID, _ = res.LastInsertId()
		} else {
			// 同步刷新空位提示/答案/解析，确保历史空 options 也能被修复且保留投影标记
			if _, updQErr := tx.ExecContext(ctx, `
				UPDATE questions SET title = ?, options = ?, answer = ?, explanation = ?, is_projected = 1, updated_at = datetime('now', 'localtime')
				WHERE id = ?
			`, qTitle, string(optsJSON), stdAnsStr, d.Explanation, questionID); updQErr != nil {
				return fmt.Errorf("update projected case question: %w", updQErr)
			}
		}

		if questionID == 0 {
			continue
		}

		var stateID int64
		var wrongCount, consecCorrect, isInWrongInt int
		var easeFactor, intervalDays float64
		stateErr := tx.QueryRowContext(ctx, `
			SELECT id, wrong_count, consecutive_correct, is_in_wrong_book, ease_factor, interval_days
			FROM user_question_states
			WHERE user_id = ? AND question_id = ?
		`, userID, questionID).Scan(&stateID, &wrongCount, &consecCorrect, &isInWrongInt, &easeFactor, &intervalDays)
		hasState := stateErr == nil && stateID > 0

		if !d.IsCorrect {
			if !hasState {
				easeFactor = 2.5
			}
			srsRes := utils.CalculateSRS(false, 0, easeFactor, intervalDays, consecCorrect, isInWrongInt == 1)
			wrongCount++
			inWrongVal := 0
			if srsRes.IsInWrongBook {
				inWrongVal = 1
			}
			nextRevStr := srsRes.NextReviewAt.In(time.Local).Format("2006-01-02 15:04:05")
			nowStr := time.Now().In(time.Local).Format("2006-01-02 15:04:05")

			if _, upsertErr := tx.ExecContext(ctx, `
				INSERT INTO user_question_states (
					user_id, question_id, wrong_count, consecutive_correct, is_in_wrong_book,
					mastery_level, ease_factor, interval_days, next_review_at, last_answered_at, last_result, last_answer
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
				ON CONFLICT(user_id, question_id) DO UPDATE SET
					wrong_count = excluded.wrong_count,
					consecutive_correct = excluded.consecutive_correct,
					is_in_wrong_book = excluded.is_in_wrong_book,
					mastery_level = excluded.mastery_level,
					ease_factor = excluded.ease_factor,
					interval_days = excluded.interval_days,
					next_review_at = excluded.next_review_at,
					last_answered_at = excluded.last_answered_at,
					last_result = 0,
					last_answer = CASE WHEN excluded.last_answer != '' THEN excluded.last_answer ELSE user_question_states.last_answer END
			`, userID, questionID, wrongCount, srsRes.ConsecutiveCorrect, inWrongVal,
				srsRes.MasteryLevel, srsRes.EaseFactor, srsRes.IntervalDays, nextRevStr, nowStr, d.UserAnswer); upsertErr != nil {
				return fmt.Errorf("upsert user_question_states: %w", upsertErr)
			}

			if _, logErr := tx.ExecContext(ctx, `
				INSERT INTO answer_logs (user_id, question_id, user_answer, is_correct, mode, created_at)
				VALUES (?, ?, ?, 0, 'case', datetime('now', 'localtime'))
			`, userID, questionID, d.UserAnswer); logErr != nil {
				return fmt.Errorf("insert wrong answer_log: %w", logErr)
			}
		} else if hasState {
			// 答对且该空已有错题投影：严格经由 CalculateSRS 推进复习间隔与移出状态，避免一直停留在到期列表
			srsRes := utils.CalculateSRS(true, 2, easeFactor, intervalDays, consecCorrect, isInWrongInt == 1)
			inWrongVal := 0
			if srsRes.IsInWrongBook {
				inWrongVal = 1
			}
			nextRevStr := srsRes.NextReviewAt.In(time.Local).Format("2006-01-02 15:04:05")
			nowStr := time.Now().In(time.Local).Format("2006-01-02 15:04:05")

			if _, updErr := tx.ExecContext(ctx, `
				UPDATE user_question_states SET
					consecutive_correct = ?,
					is_in_wrong_book = ?,
					mastery_level = ?,
					ease_factor = ?,
					interval_days = ?,
					next_review_at = ?,
					last_result = 1,
					last_answered_at = ?,
					last_answer = CASE WHEN ? != '' THEN ? ELSE last_answer END
				WHERE id = ?
			`, srsRes.ConsecutiveCorrect, inWrongVal, srsRes.MasteryLevel,
				srsRes.EaseFactor, srsRes.IntervalDays, nextRevStr, nowStr, d.UserAnswer, d.UserAnswer, stateID); updErr != nil {
				return fmt.Errorf("update user_question_states: %w", updErr)
			}
			if _, logErr := tx.ExecContext(ctx, `
				INSERT INTO answer_logs (user_id, question_id, user_answer, is_correct, mode, created_at)
				VALUES (?, ?, ?, 1, 'case', datetime('now', 'localtime'))
			`, userID, questionID, d.UserAnswer); logErr != nil {
				return fmt.Errorf("insert right answer_log: %w", logErr)
			}
		}
	}

	if err := tx.Commit(); err != nil {
		log.Printf("[CASE] 提交错题同步事务失败: %v", err)
		return fmt.Errorf("commit mistake sync tx: %w", err)
	}
	if r.onScoreChanged != nil {
		r.onScoreChanged()
	}
	return nil
}

// likeEscape 转义 LIKE 通配符（% _ \），并包上前后 %，配合 ESCAPE '\' 做字面量包含匹配。
func likeEscape(s string) string {
	r := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)
	return "%" + r.Replace(s) + "%"
}

// GetCaseHistory 查询指定用户的历史案例测试记录与得分走势
func (r *InMemCaseRepository) GetCaseHistory(ctx context.Context, userID int64) ([]models.CaseRecord, error) {
	if r.db == nil {
		return []models.CaseRecord{}, nil
	}
	rows, err := r.reader().QueryContext(ctx, `
		SELECT id, user_id, case_id, earned_score, total_score, pass_rate, details_json, created_at
		FROM case_records
		WHERE user_id = ?
		ORDER BY created_at DESC, id DESC
		LIMIT 20
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var records []models.CaseRecord
	for rows.Next() {
		var rec models.CaseRecord
		if err := rows.Scan(&rec.ID, &rec.UserID, &rec.CaseID, &rec.EarnedScore, &rec.TotalScore, &rec.PassRate, &rec.DetailsJSON, &rec.CreatedAt); err != nil {
			return nil, err
		}
		records = append(records, rec)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if records == nil {
		records = []models.CaseRecord{}
	}
	return records, nil
}

// isCanonicalRealCaseID 判断是否为 2023~2026 真题套卷规范编号（如 case-2024s-1 / case-2025x-4）
var reCanonicalCaseID = regexp.MustCompile(`^case-\d{4}[sx]-[1-4]$`)

// classifyCaseGroup 将各类下午案例标签归拢为软考科目二 4 大核心题型能力维度
func classifyCaseGroup(category, title string) string {
	s := category + " " + title
	switch {
	case strings.Contains(s, "安全") || strings.Contains(s, "防火墙") || strings.Contains(s, "VPN") || strings.Contains(s, "存储") || strings.Contains(s, "RAID") || strings.Contains(s, "DNS") || strings.Contains(s, "Linux") || strings.Contains(s, "运维") || strings.Contains(s, "勒索") || strings.Contains(s, "AAA"):
		return "网络安全与运维服务"
	case strings.Contains(s, "路由") || strings.Contains(s, "OSPF") || strings.Contains(s, "BGP") || strings.Contains(s, "MPLS") || strings.Contains(s, "RIP") || strings.Contains(s, "BFD") || strings.Contains(s, "策略路由"):
		return "路由协议与排错"
	case strings.Contains(s, "布线") || strings.Contains(s, "规划") || strings.Contains(s, "无线") || strings.Contains(s, "WLAN") || strings.Contains(s, "VLSM") || strings.Contains(s, "数据中心"):
		return "园区规划与综合布线"
	default:
		return "局域网与交换配置"
	}
}

// ListCasePapers 按考期年份返回缓存的完整 4 题 75 分制下午案例套卷（如 2023上 ~ 2026下）
func (r *InMemCaseRepository) ListCasePapers(ctx context.Context) ([]models.CasePaperSet, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return append([]models.CasePaperSet(nil), r.papersCache...), nil
}

func buildCasePaperSets(allCases []models.AfternoonCase) []models.CasePaperSet {
	// 按年份归组，且同一考期的同一题号（1~4）优先取真题套卷规范编号，避免与专题预置案例重复混装
	type yearBucket struct {
		byNum map[int]models.AfternoonCase
	}
	buckets := make(map[string]*yearBucket)
	for _, c := range allCases {
		yr := strings.TrimSpace(c.Year)
		if yr == "" || c.PaperNumber < 1 || c.PaperNumber > 4 {
			continue
		}
		b, ok := buckets[yr]
		if !ok {
			b = &yearBucket{byNum: make(map[int]models.AfternoonCase)}
			buckets[yr] = b
		}
		exist, has := b.byNum[c.PaperNumber]
		if !has || (reCanonicalCaseID.MatchString(c.ID) && !reCanonicalCaseID.MatchString(exist.ID)) {
			b.byNum[c.PaperNumber] = c
		}
	}

	var papers []models.CasePaperSet
	for yr, b := range buckets {
		if len(b.byNum) < 4 {
			continue
		}
		var ordered []models.AfternoonCase
		totalScore := 0
		for num := 1; num <= 4; num++ {
			if item, ok := b.byNum[num]; ok {
				ordered = append(ordered, item)
				totalScore += item.TotalScore
			}
		}
		if len(ordered) == 4 {
			papers = append(papers, models.CasePaperSet{
				Year:       yr,
				Title:      fmt.Sprintf("%s · 软考网络工程师下午应用技术全真卷（4题 %d分）", yr, totalScore),
				TotalScore: totalScore,
				CaseCount:  len(ordered),
				Cases:      ordered,
			})
		}
	}

	// 按年份倒序排列（最新考期在前，同一年下半年在前）
	sort.Slice(papers, func(i, j int) bool {
		return papers[i].Year > papers[j].Year
	})
	if papers == nil {
		papers = []models.CasePaperSet{}
	}
	return papers
}

func effectiveBlankScore(score int) int {
	if score <= 0 {
		return 2
	}
	return score
}

// EvaluateCasePaper 评测整套下午 4 题 75 分仿真卷，记录连考成绩并沉淀全部错空至错题本
func (r *InMemCaseRepository) EvaluateCasePaper(ctx context.Context, userID int64, req models.CasePaperSubmitReq) (*models.CasePaperSubmitResp, error) {
	if req.CarryoverSeconds < 0 {
		req.CarryoverSeconds = 0
	} else if req.CarryoverSeconds > 1800 {
		req.CarryoverSeconds = 1800
	}
	if req.MorningScore != nil && *req.MorningScore > 75 {
		v := 75
		req.MorningScore = &v
	}

	var targetCases []models.AfternoonCase
	// 优先以服务端考期完整整卷为准，防止客户端仅传部分 case_ids 绕过整套 4 题 75 分及格线
	if strings.TrimSpace(req.Year) != "" {
		papers, err := r.ListCasePapers(ctx)
		if err != nil {
			return nil, err
		}
		for _, p := range papers {
			if p.Year == req.Year {
				targetCases = p.Cases
				break
			}
		}
	}
	if len(targetCases) == 0 && len(req.CaseIDs) > 0 {
		seenIDs := make(map[string]bool, len(req.CaseIDs))
		for _, id := range req.CaseIDs {
			id = strings.TrimSpace(id)
			if id == "" || seenIDs[id] {
				continue // 重复题号只计一次，避免同一题被重复计分
			}
			seenIDs[id] = true
			c, err := r.GetCaseByID(ctx, id)
			if err != nil || c == nil {
				return nil, fmt.Errorf("整套试卷包含不存在的案例题: %s", id)
			}
			targetCases = append(targetCases, *c)
		}
	}
	if len(targetCases) == 0 {
		return nil, fmt.Errorf("未找到考期 '%s' 对应的整套下午试卷", req.Year)
	}

	totalScore := 0
	earnedScore := 0
	var caseResults []models.CasePaperItemResult

	for _, c := range targetCases {
		cAnsMap := req.Answers[c.ID]
		cEarned := 0
		cTotal := effectiveCaseTotal(&c)
		var blankDetails []models.BlankScoreDetail

		for _, subQ := range c.Questions {
			for _, b := range subQ.Blanks {
				key := fmt.Sprintf("q%d_b%d", subQ.SubIndex, b.Index)
				userAns := ""
				if cAnsMap != nil {
					userAns = strings.TrimSpace(cAnsMap[key])
				}
				isCorrect := r.matchCaseAnswer(userAns, b.Answers)
				blankMax := effectiveBlankScore(b.Score)
				sc := 0
				if isCorrect {
					sc = blankMax
					cEarned += sc
				}
				blankDetails = append(blankDetails, models.BlankScoreDetail{
					BlankKey:    key,
					BlankIndex:  b.Index,
					UserAnswer:  userAns,
					StandardAns: b.Answers,
					IsCorrect:   isCorrect,
					Score:       sc,
					MaxScore:    blankMax,
					Explanation: b.Explanation,
				})
			}
		}

		cRate := 0.0
		if cTotal > 0 {
			cRate = float64(cEarned) / float64(cTotal) * 100
		}
		totalScore += cTotal
		earnedScore += cEarned

		caseResults = append(caseResults, models.CasePaperItemResult{
			CaseID:       c.ID,
			PaperNumber:  c.PaperNumber,
			Title:        c.Title,
			Category:     c.Category,
			EarnedScore:  cEarned,
			TotalScore:   cTotal,
			PassRate:     cRate,
			BlankDetails: blankDetails,
		})

		if r.db != nil && userID > 0 {
			cCopy := c
			if err := r.syncWrongBlanksToMistakeBook(ctx, userID, &cCopy, blankDetails); err != nil {
				return nil, err
			}
		}
	}

	passRate := 0.0
	if totalScore > 0 {
		passRate = float64(earnedScore) / float64(totalScore) * 100
	}
	isPass := false
	if totalScore == 75 {
		isPass = earnedScore >= 45
	} else if totalScore > 0 {
		isPass = earnedScore*100 >= totalScore*60
	}
	morningScore := -1
	if req.MorningScore != nil {
		morningScore = *req.MorningScore
	}
	durationSec := req.DurationSeconds
	if durationSec < 0 {
		durationSec = 0
	}
	carryoverSec := req.CarryoverSeconds
	if carryoverSec < 0 {
		carryoverSec = 0
	}

	bothPassed := isPass && morningScore >= 45

	var analysis string
	if morningScore >= 0 {
		if bothPassed {
			analysis = fmt.Sprintf("🏆 恭喜双科连考一次过线！科目一 %d/75 分 + 科目二 %d/%d 分（均 ≥ 45 分），已具备稳拿软考网络工程师证书的实力！", morningScore, earnedScore, totalScore)
		} else if morningScore >= 45 && !isPass {
			analysis = fmt.Sprintf("⚠️ 典型“上午过线、下午挂科”预警！科目一 %d 分已过，但科目二仅 %d/%d 分（差 %d 分达 45 分线）。软考单科不保留，务必把下面做错的案例空位逐题吃透！", morningScore, earnedScore, totalScore, maxInt(0, 45-earnedScore))
		} else if morningScore < 45 && isPass {
			analysis = fmt.Sprintf("💪 科目二实操功底很扎实（%d/%d 分已过线），但科目一综合知识仅 %d 分尚未达 45 分线，需重点回补上午计算题与基础概念！", earnedScore, totalScore, morningScore)
		} else {
			analysis = fmt.Sprintf("📌 双科均未过 45 分线（科目一 %d 分 · 科目二 %d/%d 分），别灰心！所有错空已入错题本，请对照逐空解析集中攻坚薄弱题型。", morningScore, earnedScore, totalScore)
		}
	} else {
		if isPass {
			analysis = fmt.Sprintf("🎉 恭喜达到科目二及格线！本套下午卷得分 %d/%d 分（得分率 %.1f%%），请复盘失分空位争取冲上 55+ 安全区。", earnedScore, totalScore, passRate)
		} else {
			analysis = fmt.Sprintf("⚠️ 本套下午卷得分 %d/%d 分（距离 45 分及格线还差 %d 分）。下午卷是网工挂科重灾区，所有错空已同步进错题本，建议重点复盘华为 CLI 语法与拓扑排错。", earnedScore, totalScore, maxInt(0, 45-earnedScore))
		}
	}

	var recID int64
	if r.db != nil && userID > 0 {
		isPassInt := 0
		if isPass {
			isPassInt = 1
		}
		detailsBytes, _ := json.Marshal(caseResults)
		res, err := r.db.ExecContext(ctx, `
			INSERT INTO case_paper_records (
				user_id, year, earned_score, total_score, is_pass, duration_seconds, carryover_seconds, morning_score, details_json, created_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
		`, userID, req.Year, earnedScore, totalScore, isPassInt, durationSec, carryoverSec, morningScore, string(detailsBytes))
		if err == nil {
			recID, _ = res.LastInsertId()
		} else {
			log.Printf("[CASE PAPER DB WARNING] Failed to persist case_paper_record: %v", err)
		}
	}

	return &models.CasePaperSubmitResp{
		RecordID:         recID,
		Year:             req.Year,
		EarnedScore:      earnedScore,
		TotalScore:       totalScore,
		PassRate:         passRate,
		IsPass:           isPass,
		DurationSeconds:  durationSec,
		CarryoverSeconds: carryoverSec,
		MorningScore:     morningScore,
		BothPassed:       bothPassed,
		CaseResults:      caseResults,
		OverallAnalysis:  analysis,
	}, nil
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

// GetCasePaperHistory 查询指定用户的整套下午 4 题模考历史记录
func (r *InMemCaseRepository) GetCasePaperHistory(ctx context.Context, userID int64) ([]models.CasePaperRecord, error) {
	if r.db == nil {
		return []models.CasePaperRecord{}, nil
	}
	rows, err := r.reader().QueryContext(ctx, `
		SELECT id, user_id, year, earned_score, total_score, is_pass, duration_seconds, carryover_seconds, morning_score, created_at
		FROM case_paper_records
		WHERE user_id = ?
		ORDER BY created_at DESC, id DESC
		LIMIT 20
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []models.CasePaperRecord
	for rows.Next() {
		var rec models.CasePaperRecord
		var isPassInt int
		if err := rows.Scan(&rec.ID, &rec.UserID, &rec.Year, &rec.EarnedScore, &rec.TotalScore, &isPassInt, &rec.DurationSeconds, &rec.CarryoverSeconds, &rec.MorningScore, &rec.CreatedAt); err != nil {
			return nil, err
		}
		rec.IsPass = (isPassInt == 1)
		list = append(list, rec)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if list == nil {
		list = []models.CasePaperRecord{}
	}
	return list, nil
}

// GetAfternoonReadiness 聚合单题案例练习与整套下午卷模考记录，生成科目二 75 分制通关评估与四大题型能力画像
func (r *InMemCaseRepository) GetAfternoonReadiness(ctx context.Context, userID int64) (*models.AfternoonReadinessResp, error) {
	groupOrder := []string{"园区规划与综合布线", "局域网与交换配置", "路由协议与排错", "网络安全与运维服务"}
	groupMap := make(map[string]*models.CaseCategoryStat, 4)
	for _, g := range groupOrder {
		groupMap[g] = &models.CaseCategoryStat{Group: g}
	}

	type metaPair struct{ category, title string }
	r.mu.RLock()
	caseMeta := make(map[string]metaPair, len(r.caseMap))
	for id, c := range r.caseMap {
		caseMeta[id] = metaPair{category: c.Category, title: c.Title}
	}
	r.mu.RUnlock()

	totalAttempts := 0
	singleEarnedSum := 0
	singleTotalSum := 0

	// 1. 聚合单题案例历史记录 (case_records)
	if r.db != nil && userID > 0 {
		rows, err := r.reader().QueryContext(ctx, `
			SELECT case_id, earned_score, total_score
			FROM case_records
			WHERE user_id = ?
			ORDER BY created_at DESC, id DESC
			LIMIT 100
		`, userID)
		if err != nil {
			return nil, fmt.Errorf("查询单题案例记录失败: %w", err)
		}
		defer rows.Close()
		for rows.Next() {
			var cID string
			var earned, total int
			if err := rows.Scan(&cID, &earned, &total); err != nil {
				return nil, fmt.Errorf("解析单题案例记录失败: %w", err)
			}
			if total > 0 {
				totalAttempts++
				singleEarnedSum += earned
				singleTotalSum += total
				meta := caseMeta[cID]
				grp := classifyCaseGroup(meta.category, meta.title)
				st := groupMap[grp]
				st.Attempts++
				st.EarnedScore += earned
				st.TotalScore += total
			}
		}
		if err := rows.Err(); err != nil {
			return nil, fmt.Errorf("读取单题案例记录游标失败: %w", err)
		}
	}

	// 2. 单次查询聚合整套下午 4 题模考记录与历史摘要 (case_paper_records)，避免重复全表扫描
	recentPapers := []models.CasePaperRecord{}
	bestPaperScore := 0
	latestPaperScore := 0
	paperNormSum := 0.0
	paperUsed := 0

	if r.db != nil && userID > 0 {
		rows, err := r.reader().QueryContext(ctx, `
			SELECT id, user_id, year, earned_score, total_score, is_pass, duration_seconds, carryover_seconds, morning_score, created_at, details_json
			FROM case_paper_records
			WHERE user_id = ?
			ORDER BY created_at DESC, id DESC
			LIMIT 20
		`, userID)
		if err != nil {
			return nil, fmt.Errorf("查询整套下午卷记录失败: %w", err)
		}
		defer rows.Close()
		idx := 0
		for rows.Next() {
			var rec models.CasePaperRecord
			var isPassInt int
			var detailsJSON string
			if err := rows.Scan(
				&rec.ID, &rec.UserID, &rec.Year, &rec.EarnedScore, &rec.TotalScore,
				&isPassInt, &rec.DurationSeconds, &rec.CarryoverSeconds, &rec.MorningScore, &rec.CreatedAt, &detailsJSON,
			); err != nil {
				return nil, fmt.Errorf("解析整套下午卷记录失败: %w", err)
			}
			rec.IsPass = (isPassInt == 1)
			recentPapers = append(recentPapers, rec)

			if rec.TotalScore > 0 {
				norm75 := float64(rec.EarnedScore) / float64(rec.TotalScore) * 75.0
				paperNormSum += norm75
				paperUsed++
				if idx == 0 {
					latestPaperScore = int(math.Round(norm75))
				}
				if int(math.Round(norm75)) > bestPaperScore {
					bestPaperScore = int(math.Round(norm75))
				}
				idx++
				totalAttempts++

				var items []models.CasePaperItemResult
				if json.Unmarshal([]byte(detailsJSON), &items) == nil {
					for _, it := range items {
						grp := classifyCaseGroup(it.Category, it.Title)
						st := groupMap[grp]
						st.Attempts++
						st.EarnedScore += it.EarnedScore
						st.TotalScore += it.TotalScore
					}
				}
			}
		}
		if err := rows.Err(); err != nil {
			return nil, fmt.Errorf("读取整套下午卷记录游标失败: %w", err)
		}
	}
	paperCount := len(recentPapers)

	catStats := make([]models.CaseCategoryStat, 0, len(groupOrder))
	for _, g := range groupOrder {
		st := groupMap[g]
		if st.TotalScore > 0 {
			st.AvgRate = float64(st.EarnedScore) / float64(st.TotalScore) * 100.0
		}
		catStats = append(catStats, *st)
	}

	// 3. 计算 75 分制预估分（按 4 大必考板块各 18.75 分 + 贝叶斯平滑防止单题反复刷虚高；有整套卷时以最近 5 套时间衰减加权为主）
	estimatedScore := 0
	singleScore75 := 0.0
	hasSingleData := false
	for _, st := range catStats {
		if st.TotalScore > 0 {
			hasSingleData = true
			// 向 0.30 先验平滑收缩，避免仅做少量简单空位就按 100% 拿满该板块 18.75 分
			smoothedRate := (float64(st.EarnedScore) + 3.0) / (float64(st.TotalScore) + 10.0)
			if smoothedRate > 1.0 {
				smoothedRate = 1.0
			}
			singleScore75 += smoothedRate * 18.75
		}
	}
	if paperUsed > 0 {
		decayWeights := []float64{0.50, 0.25, 0.13, 0.07, 0.05}
		wSum := 0.0
		scoreSum := 0.0
		usedIdx := 0
		for _, rec := range recentPapers {
			if rec.TotalScore <= 0 || usedIdx >= len(decayWeights) {
				continue
			}
			norm75 := float64(rec.EarnedScore) / float64(rec.TotalScore) * 75.0
			w := decayWeights[usedIdx]
			scoreSum += norm75 * w
			wSum += w
			usedIdx++
		}
		paperPart := float64(latestPaperScore)
		if wSum > 0 {
			paperPart = scoreSum / wSum
		}
		if hasSingleData {
			estimatedScore = int(math.Round(paperPart*0.80 + singleScore75*0.20))
		} else {
			estimatedScore = int(math.Round(paperPart))
		}
	} else if hasSingleData {
		estimatedScore = int(math.Round(singleScore75))
	}
	if estimatedScore > 75 {
		estimatedScore = 75
	}
	if estimatedScore < 0 {
		estimatedScore = 0
	}

	return &models.AfternoonReadinessResp{
		EstimatedScore:   estimatedScore,
		IsPassReady:      paperUsed > 0 && estimatedScore >= 45,
		TotalAttempts:    totalAttempts,
		PaperCount:       paperCount,
		BestPaperScore:   bestPaperScore,
		LatestPaperScore: latestPaperScore,
		CategoryStats:    catStats,
		RecentPapers:     recentPapers,
	}, nil
}

func cleanCommandStr(s string) string {
	fields := strings.Fields(strings.ToLower(strings.TrimSpace(s)))
	return strings.Join(fields, " ")
}

func initAfternoonCases() []models.AfternoonCase {
	cases := []models.AfternoonCase{
		{
			ID:          "case-2023-routing",
			Year:        "2023年下半年",
			PaperNumber: 3,
			Category:    "路由技术 (下午试题三必考)",
			Title:       "试题三：企业跨区域多出口 OSPF 路由、NAT 转换与默认浮动路由配置",
			TotalScore:  20,
			Background: `某中型企业拥有总部与分部两个厂区。总部部署华为 AR2220 路由器作为网关出口（Router-A），分部路由器为 Router-B。
总部内网办公网段为 192.168.10.0/24，服务器网段为 192.168.20.0/24；
分部内网网段为 192.168.30.0/24；
总部与分部之间通过运营商专线互联，互联 IP 为 10.1.1.0/30（Router-A 的 G0/0/1 为 10.1.1.1/30，Router-B 的 G0/0/1 为 10.1.1.2/30）。
总部同时向电信和联通租用了两条千兆光纤互联网出口：主出口接入电信 G0/0/2（公网IP: 202.100.1.2/30，网关: 202.100.1.1）；备用出口接入联通 G0/0/3（公网IP: 211.90.1.2/30，网关: 211.90.1.1）。`,
			TopologyText: `
       [ 联通备份出口 ] (211.90.1.1)
              │
         G0/0/3 (211.90.1.2)
       ┌──────────────┐
       │   Router-A   │ G0/0/1(10.1.1.1) ────────专线──────── G0/0/1(10.1.1.2) [ Router-B ]
       └──────┬───────┘                                                         │
         G0/0/2 (202.100.1.2)                                            192.168.30.0/24
              │
       [ 电信主出口 ] (202.100.1.1)
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：OSPF 动态路由配置与反掩码计算",
					Type:        "fill",
					Explanation: "【破题思路】看到 OSPF 多网段宣告填空，先锁定区域号（单区域或骨干区域固定填 0），再用“255.255.255.255 减正掩码”逐个心算反掩码：/24→0.0.0.255，/30→0.0.0.3。【避坑提醒】OSPF network 后面严禁写正掩码 255.255.255.0，且点对点专线 /30 的反掩码 0.0.0.3 是历年丢分重灾区。",
					Question: `为了实现总部办公网段、服务器网段与分部内网的全网互通，管理员在 Router-A 上启用了 OSPF 路由协议，进程号为 1，骨干区域为 0。
请补全以下配置命令：
[Router-A] ospf 1 router-id 1.1.1.1
[Router-A-ospf-1] area (1)
[Router-A-ospf-1-area-0.0.0.0] network 192.168.10.0 (2)
[Router-A-ospf-1-area-0.0.0.0] network 192.168.20.0 0.0.0.255
[Router-A-ospf-1-area-0.0.0.0] network 10.1.1.0 (3)`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "进入 OSPF 骨干区域",
							Answers:     []string{"0", "0.0.0.0", "area 0"},
							Explanation: "OSPF 骨干区域（Backbone Area）区域号固定为 0（或点分格式 0.0.0.0）；所有非骨干区域必须直接相连或通过虚链路连接 Area 0，才能保证区域间路由无环互通。",
							Score:       2,
						},
						{
							Index:       2,
							Prompt:      "宣告 192.168.10.0/24 的反掩码",
							Answers:     []string{"0.0.0.255"},
							Explanation: "OSPF network 命令必须使用通配符反掩码（0 严格匹配、1 忽略）。/24 正掩码为 255.255.255.0，反掩码 = 255.255.255.255 - 255.255.255.0 = 0.0.0.255。",
							Score:       3,
						},
						{
							Index:       3,
							Prompt:      "宣告专线互联段 10.1.1.0/30 的反掩码",
							Answers:     []string{"0.0.0.3"},
							Explanation: "路由器点对点专线常用 /30 掩码（255.255.255.252），反掩码 = 255.255.255.255 - 255.255.255.252 = 0.0.0.3。注意别顺手抄成 0.0.0.255！",
							Score:       3,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：静态浮动路由（双出口主备热备）配置",
					Type:        "fill",
					Explanation: "【破题思路】双 ISP 出口实现“主用优先、断线自动切备”的标准套路就是静态浮动路由：主缺省路由保留华为默认优先级 60，备用缺省路由用 preference 把数值调大（如 100 > 60，数值越大越不优先）。【避坑提醒】切记华为路由优先级是“数值越小越优先”，不要误把备用路由设成小于 60 的数。",
					Question: `要求默认情况下所有内网访问互联网的流量优先走电信主出口（下一跳 202.100.1.1）；当电信光纤故障中断时，自动切换至联通备用出口（下一跳 211.90.1.1）。
华为静态路由的缺省优先级（Preference）数值为 (4)。
管理员在 Router-A 上配置静态路由如下：
[Router-A] ip route-static 0.0.0.0 0.0.0.0 202.100.1.1
[Router-A] ip route-static 0.0.0.0 0.0.0.0 211.90.1.1 (5) 100`,
					Blanks: []models.CaseBlank{
						{
							Index:       4,
							Prompt:      "华为静态路由缺省优先级",
							Answers:     []string{"60"},
							Explanation: "华为 VRP 默认路由优先级由优到劣为：直连(0) > OSPF内部(10) > IS-IS(15) > 静态路由(60) > RIP(100) > OSPF外部(150) > BGP(255)。",
							Score:       2,
						},
						{
							Index:       5,
							Prompt:      "修改备用路由优先级的关键字",
							Answers:     []string{"preference", "pref"},
							Explanation: "华为配置静态浮动路由的关键字为 preference。通过将优先级设为 100（大于默认的 60，值越大优先级越低），实现平时主路由在路由表中生效，故障时备用路由自动浮出生效。",
							Score:       3,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：Easy-IP NAPT 出口地址转换配置",
					Type:        "fill",
					Explanation: "【破题思路】“内网多台主机共享公网出接口 IP 上网”就是华为 Easy-IP（NAPT 端口复用）：第一步建基本 ACL（2000~2999）用 permit 匹配允许上网的内网源网段；第二步进公网出接口直接敲 nat outbound <ACL号> 即可（不跟地址池名）。【避坑提醒】Easy-IP 不需要配置 nat address-group，且 ACL 掩码同样写反掩码 0.0.0.255。",
					Question: `为了让总部内网 192.168.10.0/24 能够共享电信出口 G0/0/2 的公网 IP 上网，管理员配置 Easy-IP。
[Router-A] acl (6)
[Router-A-acl-basic-2000] rule 5 permit source 192.168.10.0 0.0.0.255
[Router-A] interface GigabitEthernet0/0/2
[Router-A-GigabitEthernet0/0/2] nat outbound (7)`,
					Blanks: []models.CaseBlank{
						{
							Index:       6,
							Prompt:      "基本 ACL 编号范围 (2000-2999)",
							Answers:     []string{"2000", "number 2000", "basic 2000"},
							Explanation: "华为基本 ACL（仅匹配源 IP）编号范围为 2000~2999，高级 ACL（匹配源目 IP/协议/端口）为 3000~3999；由下一行提示符 acl-basic-2000 可直接锁定编号为 2000。",
							Score:       3,
						},
						{
							Index:       7,
							Prompt:      "在出口应用该 ACL 编号",
							Answers:     []string{"2000"},
							Explanation: "在公网出接口下配置 nat outbound 2000（不带地址池参数）即启用 Easy-IP：命中 ACL 2000 的内网流量直接复用该出接口公网 IP 与不同端口号完成 NAPT 转换。",
							Score:       4,
						},
					},
				},
			},
		},
		{
			ID:          "case-2024-wlan",
			Year:        "2024年上半年",
			PaperNumber: 2,
			Category:    "无线技术 (近年高频必考)",
			Title:       "试题二：大型企业无线局域网 (WLAN) AC + Fit AP 集中组网架构与配置",
			TotalScore:  15,
			Background: `某科技园区部署华为 WLAN 无线覆盖方案，采用“无线控制器（AC）+ 瘦接入点（Fit AP）”集中管理架构。
核心交换机 Switch-Core 作为 DHCP 服务器，为无线用户及 Fit AP 自动分配 IP。
管理 VLAN 为 VLAN 100（网段 10.100.1.0/24），业务数据 VLAN 为 VLAN 200（网段 192.168.200.0/24）。
AC 的源接口 IP 设置为 Loopback0（10.100.1.254）。`,
			TopologyText: `
      [ 核心交换机 Switch-Core ] (DHCP Server)
                  │ Trunk (放行 VLAN 100, 200)
      [ 接入交换机 Switch-Acc ]
         ├── POE 端口供电 ─── [ Fit AP-1 ] (VLAN 100 管理)
         └── POE 端口供电 ─── [ Fit AP-2 ] (VLAN 100 管理)
                  │
      [ 科技园无线终端 PC/手机 ] (SSID: TechPark-WiFi, 业务 VLAN 200)
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：CAPWAP 隧道与 DHCP Option 43 选项",
					Type:        "fill",
					Explanation: "【破题思路】瘦 AP 上线固定考两步：跨三层网段发现 AC 靠 DHCP Option 43 下发 AC IP；发现后 AP 与 AC 之间建立 CAPWAP 隧道（控制 UDP 5246 走 DTLS 加密、数据 UDP 5247）。【避坑提醒】别把 DHCP Option 43（告知 AC 地址）和 Option 82（中继代理位置信息）混淆。",
					Question: `在集中式组网中，Fit AP 上电后首先通过 DHCP 广播获取 IP 地址，但 AP 与 AC 处于不同网段（三层组网）。
为了使 AP 能够发现远端 AC，必须在 DHCP 地址池中通过 Option (1) 携带 AC 的 IP 地址。
Fit AP 与 AC 之间建立的安全控制与数据隧道协议名称为 (2)。`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "DHCP 指定 AC 地址的 Option 选项",
							Answers:     []string{"43", "option 43"},
							Explanation: "三层组网中 AP 发出的二层广播无法穿越路由器到达 AC，因此必须在 DHCP 地址池中配置 Option 43 携带 AC 的 IP 地址列表指引 AP 单播发现 AC；Option 82 则是中继代理位置选项。",
							Score:       3,
						},
						{
							Index:       2,
							Prompt:      "无线隧道协议名称",
							Answers:     []string{"CAPWAP", "capwap"},
							Explanation: "CAPWAP（Control And Provisioning of Wireless Access Points）协议用于在 AC 与瘦 AP 之间封装控制报文（UDP 5246，DTLS 加密）与数据报文（UDP 5247）。",
							Score:       3,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：华为 AC 无线控制器核心配置",
					Type:        "fill",
					Explanation: "【破题思路】华为 AC 配置紧盯三大模板与一个源接口：capwap source interface 指定建隧道源口（题干明确给了 Loopback0）；安全模板配 security wpa2 psk pass-phrase ... aes；SSID 模板配无线名称（题干给了 TechPark-WiFi）。【避坑提醒】题目给的接口名和 SSID 大小写/连字符务必一字不差照抄。",
					Question: `在 AC 上配置 CAPWAP 隧道的源接口及放行流量：
[AC] wlan
[AC-wlan-view] ap-group name default
[AC] capwap source interface (3) 0
[AC] wlan
[AC-wlan-view] security-profile name sec-guest
[AC-wlan-sec-prof-sec-guest] security wpa2 (4) pass-phrase Huawei@123 aes
[AC-wlan-view] ssid-profile name ssid-guest
[AC-wlan-ssid-prof-ssid-guest] ssid (5)`,
					Blanks: []models.CaseBlank{
						{
							Index:       3,
							Prompt:      "指定源接口类型",
							Answers:     []string{"loopback", "LoopBack"},
							Explanation: "题干明确 AC 源接口为 Loopback0；使用逻辑环回接口（永远 Up 不受单个物理口震荡影响）作为 CAPWAP 源接口，可大幅提升 AP 上线与漫游稳定性。",
							Score:       3,
						},
						{
							Index:       4,
							Prompt:      "WPA2 个人预共享密钥模式",
							Answers:     []string{"psk", "psk-key"},
							Explanation: "后文紧跟 pass-phrase Huawei@123 静态口令，表明采用 WPA2 预共享密钥认证（PSK，Pre-Shared Key）；企业级 802.1X+RADIUS 认证才会使用 dot1x。",
							Score:       3,
						},
						{
							Index:       5,
							Prompt:      "SSID 名称",
							Answers:     []string{"TechPark-WiFi", "\"TechPark-WiFi\""},
							Explanation: "根据背景拓扑图所示，科技园无线终端接入的广播名称（SSID）为 TechPark-WiFi，配置时须严格区分大小写与连字符。",
							Score:       3,
						},
					},
				},
			},
		},
	}
	// 补齐历年软考 6 大高频下午案例大题（涵盖园区网交换、Linux/Windows网络服务、动态路由、防火墙安全与VPN、IPv6与WLAN、网络抓包排障）
	cases = append(cases, getAdditionalAfternoonCases()...)
	// 补齐 2023~2026 年八套全真历年案例大题（涵盖 2023上/下 ~ 2026上/下 共 32 套案例大题、373 个填空考点）
	cases = append(cases, getRealExamAfternoonCases()...)
	return cases
}

// effectiveCaseTotal 以各空分值之和为准计算案例总分；没有空位分值时才退回声明的 TotalScore。
func effectiveCaseTotal(c *models.AfternoonCase) int {
	sum := 0
	for _, q := range c.Questions {
		for _, b := range q.Blanks {
			if b.Score > 0 {
				sum += b.Score
			} else {
				sum += 2
			}
		}
	}
	if sum > 0 {
		return sum
	}
	return c.TotalScore
}
