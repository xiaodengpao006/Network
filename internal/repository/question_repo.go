package repository

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"sync"

	"rk-quiz/internal/models"
)

var (
	ErrQuestionNotFound       = errors.New("question not found")
	ErrDuplicateQuestionTitle = errors.New("question title already exists")
)

func isUniqueConstraintErr(err error) bool {
	if err == nil {
		return false
	}
	msg := strings.ToLower(err.Error())
	return strings.Contains(msg, "unique constraint") || strings.Contains(msg, "constraint failed: questions.title")
}

type SQLiteQuestionRepository struct {
	db         *sql.DB
	readDB     *sql.DB
	ftsOnce    sync.Once
	ftsEnabled bool
}

func NewSQLiteQuestionRepository(db *sql.DB) *SQLiteQuestionRepository {
	return &SQLiteQuestionRepository{db: db, readDB: db}
}

// SetReadDB 配置独立 WAL 只读并发连接池（未设置时默认回退主连接）
func (r *SQLiteQuestionRepository) SetReadDB(readDB *sql.DB) {
	if readDB != nil {
		r.readDB = readDB
	}
}

func (r *SQLiteQuestionRepository) reader() *sql.DB {
	if r.readDB != nil {
		return r.readDB
	}
	return r.db
}

func (r *SQLiteQuestionRepository) hasFTS5() bool {
	r.ftsOnce.Do(func() {
		var cnt int
		if err := r.reader().QueryRow(`SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='questions_fts'`).Scan(&cnt); err == nil && cnt > 0 {
			r.ftsEnabled = true
		}
	})
	return r.ftsEnabled
}

func (r *SQLiteQuestionRepository) GetByID(ctx context.Context, id int64) (*models.Question, error) {
	var q models.Question
	var optsStr string
	err := r.reader().QueryRowContext(ctx, `
		SELECT id, subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text, created_at, updated_at
		FROM questions WHERE id = ?
	`, id).Scan(&q.ID, &q.Subject, &q.Domain, &q.Type, &q.Title, &optsStr, &q.Answer, &q.Explanation, &q.Difficulty, &q.WordPhonetic, &q.WordAudioText, &q.CreatedAt, &q.UpdatedAt)
	if err != nil {
		return nil, err
	}
	_ = json.Unmarshal([]byte(optsStr), &q.Options)
	return &q, nil
}

// GetByIDs 按 ID 列表批量查询题目，用于模考交卷消除 N+1 查询
func (r *SQLiteQuestionRepository) GetByIDs(ctx context.Context, ids []int64) (map[int64]*models.Question, error) {
	result := make(map[int64]*models.Question, len(ids))
	if len(ids) == 0 {
		return result, nil
	}

	placeholders := make([]string, len(ids))
	args := make([]interface{}, len(ids))
	for i, id := range ids {
		placeholders[i] = "?"
		args[i] = id
	}

	query := fmt.Sprintf(`
		SELECT id, subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text, created_at, updated_at
		FROM questions WHERE id IN (%s)
	`, strings.Join(placeholders, ","))

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var q models.Question
		var optsStr string
		if err := rows.Scan(&q.ID, &q.Subject, &q.Domain, &q.Type, &q.Title, &optsStr, &q.Answer, &q.Explanation, &q.Difficulty, &q.WordPhonetic, &q.WordAudioText, &q.CreatedAt, &q.UpdatedAt); err != nil {
			return nil, err
		}
		_ = json.Unmarshal([]byte(optsStr), &q.Options)
		qCopy := q
		result[q.ID] = &qCopy
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return result, nil
}

func (r *SQLiteQuestionRepository) ListQuestions(ctx context.Context, userID int64, filter QuestionFilter) ([]models.Question, error) {
	includeAllInt := 0
	if filter.IncludeAll {
		includeAllInt = 1
	}

	query := `
		SELECT q.id, q.subject, q.domain, q.type, q.title, q.options, q.answer, q.explanation, q.difficulty,
		       q.word_phonetic, q.word_audio_text, q.created_at, q.updated_at,
		       uqs.id, uqs.user_id, uqs.wrong_count, uqs.consecutive_correct, uqs.is_in_wrong_book,
		       uqs.mastery_level, uqs.ease_factor, uqs.interval_days, uqs.next_review_at, uqs.last_answered_at,
		       uqs.last_result, uqs.last_answer, uqs.note
		FROM questions q
		LEFT JOIN subjects s ON q.subject = s.name
		LEFT JOIN user_question_states uqs ON q.id = uqs.question_id AND uqs.user_id = ?
		WHERE (s.is_active = 1 OR s.name IS NULL OR ? = 1)
	`
	args := []interface{}{userID, includeAllInt}

	if filter.Subject != "" {
		query += " AND q.subject = ?"
		args = append(args, filter.Subject)
	}
	if filter.Domain != "" {
		query += " AND q.domain = ?"
		args = append(args, filter.Domain)
	}
	if filter.Difficulty > 0 {
		query += " AND q.difficulty = ?"
		args = append(args, filter.Difficulty)
	}
	if kw := strings.TrimSpace(filter.Keyword); kw != "" {
		cleanFTS := strings.ReplaceAll(kw, `"`, "")
		if len([]rune(cleanFTS)) >= 3 && !strings.ContainsRune(cleanFTS, 0) && r.hasFTS5() {
			query += ` AND q.id IN (SELECT rowid FROM questions_fts WHERE questions_fts MATCH ?)`
			args = append(args, `"`+cleanFTS+`"`)
		} else {
			query += " AND (q.title LIKE ? OR q.explanation LIKE ?)"
			likeKW := "%" + kw + "%"
			args = append(args, likeKW, likeKW)
		}
	}

	switch filter.Mode {
	case "wrong":
		query += " AND uqs.is_in_wrong_book = 1"
	case "srs_due":
		// 【时区与格式对齐】必须采用 datetime('now', 'localtime')，与本地时区时间戳格式 "YYYY-MM-DD HH:MM:SS" 严格字符串对齐
		query += " AND uqs.next_review_at IS NOT NULL AND uqs.next_review_at <= datetime('now', 'localtime')"
	case "unlearned":
		query += " AND (uqs.last_answered_at IS NULL)"
	}

	// 非错题本 / 非 SRS 复习模式下，通过索引列 is_projected = 0 极速排除由下午案例错题投影的单空记录
	if filter.Mode != "wrong" && filter.Mode != "srs_due" {
		query += " AND q.is_projected = 0"
	}

	switch filter.Order {
	case "diff_asc":
		query += " ORDER BY q.difficulty ASC, q.id ASC"
	case "diff_desc":
		query += " ORDER BY q.difficulty DESC, q.id ASC"
	default:
		query += " ORDER BY q.id ASC"
	}

	if filter.Limit > 0 {
		query += " LIMIT ? OFFSET ?"
		args = append(args, filter.Limit, filter.Offset)
	}

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var questions []models.Question
	for rows.Next() {
		var q models.Question
		var optsStr string
		var uqsID, uqsUID sql.NullInt64
		var wrongCount, consecCorrect, isInWrong, mastery, lastResult sql.NullInt64
		var ease, intervalDays sql.NullFloat64
		var nextRev, lastAns sql.NullTime
		var lastAnswer, note sql.NullString

		err := rows.Scan(
			&q.ID, &q.Subject, &q.Domain, &q.Type, &q.Title, &optsStr, &q.Answer, &q.Explanation, &q.Difficulty,
			&q.WordPhonetic, &q.WordAudioText, &q.CreatedAt, &q.UpdatedAt,
			&uqsID, &uqsUID, &wrongCount, &consecCorrect, &isInWrong,
			&mastery, &ease, &intervalDays, &nextRev, &lastAns, &lastResult, &lastAnswer, &note,
		)
		if err != nil {
			return nil, err
		}
		_ = json.Unmarshal([]byte(optsStr), &q.Options)

		if uqsID.Valid {
			state := &models.UserQuestionState{
				ID:                 uqsID.Int64,
				UserID:             uqsUID.Int64,
				QuestionID:         q.ID,
				WrongCount:         int(wrongCount.Int64),
				ConsecutiveCorrect: int(consecCorrect.Int64),
				IsInWrongBook:      isInWrong.Int64 == 1,
				MasteryLevel:       int(mastery.Int64),
				EaseFactor:         ease.Float64,
				IntervalDays:       intervalDays.Float64,
				LastResult:         int(lastResult.Int64),
				LastAnswer:         lastAnswer.String,
				Note:               note.String,
			}
			if nextRev.Valid {
				state.NextReviewAt = &nextRev.Time
			}
			if lastAns.Valid {
				state.LastAnsweredAt = &lastAns.Time
			}
			q.UserState = state
		}

		questions = append(questions, q)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	if questions == nil {
		questions = []models.Question{}
	}
	return questions, nil
}

func (r *SQLiteQuestionRepository) GetCategories(ctx context.Context, userID int64, includeAll bool) ([]SubjectCategoryInfo, error) {
	includeAllInt := 0
	if includeAll {
		includeAllInt = 1
	}

	rows, err := r.reader().QueryContext(ctx, `
		SELECT q.subject, q.domain, COUNT(q.id) as total,
		       COUNT(CASE WHEN uqs.last_answered_at IS NOT NULL THEN 1 END) as done_count,
		       COUNT(CASE WHEN uqs.is_in_wrong_book = 1 THEN 1 END) as wrong_count
		FROM questions q
		LEFT JOIN subjects s ON q.subject = s.name
		LEFT JOIN user_question_states uqs ON q.id = uqs.question_id AND uqs.user_id = ?
		WHERE (s.is_active = 1 OR s.name IS NULL OR ? = 1)
		  AND q.is_projected = 0
		GROUP BY q.subject, q.domain
		ORDER BY s.sort_order ASC, q.subject, q.domain
	`, userID, includeAllInt)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	subjectMap := make(map[string][]DomainCountInfo)
	var subjectOrder []string

	for rows.Next() {
		var sub, dom string
		var tot, done, wrong int
		if err := rows.Scan(&sub, &dom, &tot, &done, &wrong); err != nil {
			return nil, err
		}
		if _, exists := subjectMap[sub]; !exists {
			subjectOrder = append(subjectOrder, sub)
		}
		subjectMap[sub] = append(subjectMap[sub], DomainCountInfo{
			Name:       dom,
			Total:      tot,
			DoneCount:  done,
			WrongCount: wrong,
		})
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	res := make([]SubjectCategoryInfo, 0, len(subjectOrder))
	for _, sub := range subjectOrder {
		res = append(res, SubjectCategoryInfo{
			Subject: sub,
			Domains: subjectMap[sub],
		})
	}

	return res, nil
}

func (r *SQLiteQuestionRepository) CreateQuestion(ctx context.Context, q *models.Question) (int64, error) {
	if q.Difficulty <= 0 {
		q.Difficulty = 1
	}
	q.Domain = models.NormalizeDomainForSubject(q.Subject, q.Domain)
	optsBytes, _ := json.Marshal(q.Options)
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO questions (subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'), datetime('now', 'localtime'))
	`, q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText)
	if err != nil {
		if isUniqueConstraintErr(err) {
			return 0, ErrDuplicateQuestionTitle
		}
		return 0, err
	}
	return res.LastInsertId()
}

func (r *SQLiteQuestionRepository) UpdateQuestion(ctx context.Context, q *models.Question) error {
	if q.Difficulty <= 0 {
		q.Difficulty = 1
	}
	q.Domain = models.NormalizeDomainForSubject(q.Subject, q.Domain)
	optsBytes, _ := json.Marshal(q.Options)
	res, err := r.db.ExecContext(ctx, `
		UPDATE questions
		SET subject = ?, domain = ?, type = ?, title = ?, options = ?, answer = ?,
		    explanation = ?, difficulty = ?, word_phonetic = ?, word_audio_text = ?, updated_at = datetime('now', 'localtime')
		WHERE id = ?
	`, q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText, q.ID)
	if err != nil {
		if isUniqueConstraintErr(err) {
			return ErrDuplicateQuestionTitle
		}
		return err
	}
	if rows, _ := res.RowsAffected(); rows == 0 {
		return ErrQuestionNotFound
	}
	return nil
}

func (r *SQLiteQuestionRepository) DeleteQuestion(ctx context.Context, id int64) error {
	// 同一事务内清理该题关联的学习状态与答题流水，避免遗留孤儿数据污染统计与排行榜
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, stmt := range []string{
		"DELETE FROM user_question_states WHERE question_id = ?",
		"DELETE FROM answer_logs WHERE question_id = ?",
		"DELETE FROM questions WHERE id = ?",
	} {
		if _, err := tx.ExecContext(ctx, stmt, id); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// BatchImport 批量导入真题数据（采用 Upsert 确定性幂等更新策略）
// 【初学者架构认知 · 幂等性与错题数据热更新】
// 过去使用 INSERT OR IGNORE 会静默忽略已存在的题目，导致题库文字勘误、解析升级或答案修正无法被导入更新。
// 此处改造为 ON CONFLICT(title) DO UPDATE，既保证新题正常入库，又确保旧题的字段能够及时热更新，具备完整的生产级幂等性。
func (r *SQLiteQuestionRepository) BatchImport(ctx context.Context, questions []models.Question) (int, int, int, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return 0, 0, 0, err
	}
	defer tx.Rollback()

	stmt, err := tx.PrepareContext(ctx, `
		INSERT INTO questions (
			subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text, is_projected, created_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now', 'localtime'), datetime('now', 'localtime'))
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
			is_projected = 0,
			updated_at = datetime('now', 'localtime')
	`)
	if err != nil {
		return 0, 0, 0, err
	}
	defer stmt.Close()

	inserted, updated, skipped := 0, 0, 0

	for _, q := range questions {
		if strings.TrimSpace(q.Title) == "" || strings.TrimSpace(q.Answer) == "" {
			skipped++
			continue
		}
		if q.Difficulty <= 0 {
			q.Difficulty = 1
		}
		q.Domain = models.NormalizeDomainForSubject(q.Subject, q.Domain)

		// 先判断题干是否已存在，以区分“新增”与“更新”
		var existed int
		if err := tx.QueryRowContext(ctx, "SELECT COUNT(1) FROM questions WHERE title = ?", q.Title).Scan(&existed); err != nil {
			skipped++
			continue
		}

		optsBytes, _ := json.Marshal(q.Options)
		if _, err := stmt.ExecContext(ctx, q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText); err != nil {
			skipped++
			continue
		}
		if existed > 0 {
			updated++
		} else {
			inserted++
		}
	}

	if err := tx.Commit(); err != nil {
		return 0, 0, 0, err
	}
	return inserted, updated, skipped, nil
}
func (r *SQLiteQuestionRepository) SaveStudyProgress(ctx context.Context, p *models.StudyProgress) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO study_progress (user_id, subject, domain, last_question_id, last_index, total_count, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
		ON CONFLICT(user_id, subject, domain) DO UPDATE SET
			last_question_id = excluded.last_question_id,
			last_index = excluded.last_index,
			total_count = excluded.total_count,
			updated_at = datetime('now', 'localtime')
	`, p.UserID, p.Subject, p.Domain, p.LastQuestionID, p.LastIndex, p.TotalCount)
	return err
}

func (r *SQLiteQuestionRepository) GetStudyProgress(ctx context.Context, userID int64, subject, domain string) (*models.StudyProgress, error) {
	var p models.StudyProgress
	err := r.reader().QueryRowContext(ctx, `
		SELECT id, user_id, subject, domain, last_question_id, last_index, total_count, updated_at
		FROM study_progress
		WHERE user_id = ? AND subject = ? AND domain = ?
	`, userID, subject, domain).Scan(&p.ID, &p.UserID, &p.Subject, &p.Domain, &p.LastQuestionID, &p.LastIndex, &p.TotalCount, &p.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &p, nil
}
