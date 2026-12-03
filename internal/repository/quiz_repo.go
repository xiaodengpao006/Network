package repository

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"rk-quiz/internal/models"
)

type SQLiteQuizRepository struct {
	db     *sql.DB
	readDB *sql.DB
}

func NewSQLiteQuizRepository(db *sql.DB) *SQLiteQuizRepository {
	return &SQLiteQuizRepository{db: db, readDB: db}
}

func (r *SQLiteQuizRepository) SetReadDB(readDB *sql.DB) {
	if readDB != nil {
		r.readDB = readDB
	}
}

func (r *SQLiteQuizRepository) reader() *sql.DB {
	if r.readDB != nil {
		return r.readDB
	}
	return r.db
}

// LogAnswer 记录单次答题流水
// 【初学者架构认知 · 时区统一原则】
// 严禁裸用 datetime('now')（UTC 零时区）存日志，必须统一使用 datetime('now', 'localtime')
// 确保即使在凌晨 0:00~8:00 刷题，生成的记录日期也严格对齐本地东八区自然日，避免连续打卡 (Streak) 误判断签。
func (r *SQLiteQuizRepository) LogAnswer(ctx context.Context, log *models.AnswerLog) error {
	isCorrectInt := 0
	if log.IsCorrect {
		isCorrectInt = 1
	}
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO answer_logs (user_id, question_id, user_answer, is_correct, mode, created_at)
		VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))
	`, log.UserID, log.QuestionID, log.UserAnswer, isCorrectInt, log.Mode)
	return err
}

func (r *SQLiteQuizRepository) GetUserQuestionState(ctx context.Context, userID, questionID int64) (*models.UserQuestionState, error) {
	var s models.UserQuestionState
	var isInWrongInt, lastResultInt int
	var nextRev, lastAns sql.NullTime
	var lastAnswer, note sql.NullString

	err := r.reader().QueryRowContext(ctx, `
		SELECT id, user_id, question_id, wrong_count, consecutive_correct, is_in_wrong_book,
		       mastery_level, ease_factor, interval_days, next_review_at, last_answered_at,
		       last_result, last_answer, note
		FROM user_question_states
		WHERE user_id = ? AND question_id = ?
	`, userID, questionID).Scan(
		&s.ID, &s.UserID, &s.QuestionID, &s.WrongCount, &s.ConsecutiveCorrect, &isInWrongInt,
		&s.MasteryLevel, &s.EaseFactor, &s.IntervalDays, &nextRev, &lastAns,
		&lastResultInt, &lastAnswer, &note,
	)
	if err != nil {
		return nil, err
	}

	s.IsInWrongBook = (isInWrongInt == 1)
	s.LastResult = lastResultInt
	s.LastAnswer = lastAnswer.String
	s.Note = note.String
	if nextRev.Valid {
		s.NextReviewAt = &nextRev.Time
	}
	if lastAns.Valid {
		s.LastAnsweredAt = &lastAns.Time
	}
	return &s, nil
}

// SaveUserQuestionState 保存或更新用户的题目作答与 SRS 复习状态
// 【初学者架构认知 · 时间字符串标准化与防坑】
// 1. 为什么不能直接将 Go time.Time 传给 SQLite？
//    Go 的 sql 驱动会默认将 time.Time 格式化为带有时区和 'T' 分隔符的 RFC3339 字符串 (如 2026-11-21T23:00:00+08:00)。
//    而 SQLite 的 datetime('now') 生成的是不带时区的空格分隔格式 (2026-11-21 15:00:00)。
//    字符串比较时，ASCII 码中 'T' (0x54) 大于 ' ' (0x20)，导致 next_review_at <= datetime(...) 的比较彻底错乱！
// 2. 解决方案：写入前统一格式化为本地标准格式 "2006-01-02 15:04:05"，与 SQLite datetime 对齐。
// 3. 幂等性：增加 ON CONFLICT(user_id, question_id) 保护，防止多路并发插入主键冲突崩溃。
func (r *SQLiteQuizRepository) SaveUserQuestionState(ctx context.Context, s *models.UserQuestionState) error {
	isInWrongInt := 0
	if s.IsInWrongBook {
		isInWrongInt = 1
	}

	var nextRevStr, lastAnsStr *string
	if s.NextReviewAt != nil {
		str := s.NextReviewAt.In(time.Local).Format("2006-01-02 15:04:05")
		nextRevStr = &str
	}
	if s.LastAnsweredAt != nil {
		str := s.LastAnsweredAt.In(time.Local).Format("2006-01-02 15:04:05")
		lastAnsStr = &str
	}

	if s.ID == 0 {
		// Insert or Upsert（RETURNING id 保证即使触发 ON CONFLICT 更新也能拿回真实的 row id）
		err := r.db.QueryRowContext(ctx, `
			INSERT INTO user_question_states (
				user_id, question_id, wrong_count, consecutive_correct, is_in_wrong_book,
				mastery_level, ease_factor, interval_days, next_review_at, last_answered_at,
				last_result, last_answer, note
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT(user_id, question_id) DO UPDATE SET
				wrong_count = excluded.wrong_count,
				consecutive_correct = excluded.consecutive_correct,
				is_in_wrong_book = excluded.is_in_wrong_book,
				mastery_level = excluded.mastery_level,
				ease_factor = excluded.ease_factor,
				interval_days = excluded.interval_days,
				next_review_at = excluded.next_review_at,
				last_answered_at = excluded.last_answered_at,
				last_result = excluded.last_result,
				last_answer = CASE WHEN excluded.last_answer != '' THEN excluded.last_answer ELSE user_question_states.last_answer END
			RETURNING id
		`, s.UserID, s.QuestionID, s.WrongCount, s.ConsecutiveCorrect, isInWrongInt,
			s.MasteryLevel, s.EaseFactor, s.IntervalDays, nextRevStr, lastAnsStr,
			s.LastResult, s.LastAnswer, s.Note).Scan(&s.ID)
		return err
	}

	// Update（不覆盖 note 字段，且当本次未携带具体答案时保留既有 last_answer）
	_, err := r.db.ExecContext(ctx, `
		UPDATE user_question_states SET
			wrong_count = ?, consecutive_correct = ?, is_in_wrong_book = ?,
			mastery_level = ?, ease_factor = ?, interval_days = ?,
			next_review_at = ?, last_answered_at = ?, last_result = ?,
			last_answer = CASE WHEN ? != '' THEN ? ELSE last_answer END
		WHERE id = ?
	`, s.WrongCount, s.ConsecutiveCorrect, isInWrongInt,
		s.MasteryLevel, s.EaseFactor, s.IntervalDays,
		nextRevStr, lastAnsStr, s.LastResult, s.LastAnswer, s.LastAnswer, s.ID)
	return err
}

// GetUserQuestionStatesByIDs 批量读取指定用户在多道题目上的当前 SRS 状态
func (r *SQLiteQuizRepository) GetUserQuestionStatesByIDs(ctx context.Context, userID int64, questionIDs []int64) (map[int64]*models.UserQuestionState, error) {
	result := make(map[int64]*models.UserQuestionState, len(questionIDs))
	if userID <= 0 || len(questionIDs) == 0 {
		return result, nil
	}

	placeholders := make([]string, len(questionIDs))
	args := make([]interface{}, 0, len(questionIDs)+1)
	args = append(args, userID)
	for i, qID := range questionIDs {
		placeholders[i] = "?"
		args = append(args, qID)
	}

	query := fmt.Sprintf(`
		SELECT id, user_id, question_id, wrong_count, consecutive_correct, is_in_wrong_book,
		       mastery_level, ease_factor, interval_days, next_review_at, last_answered_at,
		       last_result, last_answer, note
		FROM user_question_states
		WHERE user_id = ? AND question_id IN (%s)
	`, strings.Join(placeholders, ","))

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var s models.UserQuestionState
		var isInWrongInt, lastResultInt int
		var nextRev, lastAns sql.NullTime
		var lastAnswer, note sql.NullString
		if err := rows.Scan(
			&s.ID, &s.UserID, &s.QuestionID, &s.WrongCount, &s.ConsecutiveCorrect, &isInWrongInt,
			&s.MasteryLevel, &s.EaseFactor, &s.IntervalDays, &nextRev, &lastAns,
			&lastResultInt, &lastAnswer, &note,
		); err != nil {
			return nil, err
		}
		s.IsInWrongBook = (isInWrongInt == 1)
		s.LastResult = lastResultInt
		s.LastAnswer = lastAnswer.String
		s.Note = note.String
		if nextRev.Valid {
			s.NextReviewAt = &nextRev.Time
		}
		if lastAns.Valid {
			s.LastAnsweredAt = &lastAns.Time
		}
		sCopy := s
		result[s.QuestionID] = &sCopy
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return result, nil
}

func writeExamLogsAndStatesTx(ctx context.Context, tx *sql.Tx, logs []*models.AnswerLog, states []*models.UserQuestionState) error {
	if len(logs) > 0 {
		logStmt, err := tx.PrepareContext(ctx, `
			INSERT INTO answer_logs (user_id, question_id, user_answer, is_correct, mode, created_at)
			VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))
		`)
		if err != nil {
			return err
		}
		defer logStmt.Close()

		for _, l := range logs {
			isCorrectInt := 0
			if l.IsCorrect {
				isCorrectInt = 1
			}
			if _, err := logStmt.ExecContext(ctx, l.UserID, l.QuestionID, l.UserAnswer, isCorrectInt, l.Mode); err != nil {
				return err
			}
		}
	}

	if len(states) > 0 {
		upsertStmt, err := tx.PrepareContext(ctx, `
			INSERT INTO user_question_states (
				user_id, question_id, wrong_count, consecutive_correct, is_in_wrong_book,
				mastery_level, ease_factor, interval_days, next_review_at, last_answered_at,
				last_result, last_answer, note
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT(user_id, question_id) DO UPDATE SET
				wrong_count = excluded.wrong_count,
				consecutive_correct = excluded.consecutive_correct,
				is_in_wrong_book = excluded.is_in_wrong_book,
				mastery_level = excluded.mastery_level,
				ease_factor = excluded.ease_factor,
				interval_days = excluded.interval_days,
				next_review_at = excluded.next_review_at,
				last_answered_at = excluded.last_answered_at,
				last_result = excluded.last_result,
				last_answer = CASE WHEN excluded.last_answer != '' THEN excluded.last_answer ELSE user_question_states.last_answer END
		`)
		if err != nil {
			return err
		}
		defer upsertStmt.Close()

		for _, s := range states {
			isInWrongInt := 0
			if s.IsInWrongBook {
				isInWrongInt = 1
			}
			var nextRevStr, lastAnsStr *string
			if s.NextReviewAt != nil {
				str := s.NextReviewAt.In(time.Local).Format("2006-01-02 15:04:05")
				nextRevStr = &str
			}
			if s.LastAnsweredAt != nil {
				str := s.LastAnsweredAt.In(time.Local).Format("2006-01-02 15:04:05")
				lastAnsStr = &str
			}
			if _, err := upsertStmt.ExecContext(ctx,
				s.UserID, s.QuestionID, s.WrongCount, s.ConsecutiveCorrect, isInWrongInt,
				s.MasteryLevel, s.EaseFactor, s.IntervalDays, nextRevStr, lastAnsStr,
				s.LastResult, s.LastAnswer, s.Note,
			); err != nil {
				return err
			}
		}
	}
	return nil
}

// SaveExamBatchTx 在单个 SQLite 事务内原子写入模考答题流水与 SRS 复习状态
func (r *SQLiteQuizRepository) SaveExamBatchTx(ctx context.Context, logs []*models.AnswerLog, states []*models.UserQuestionState) error {
	if len(logs) == 0 && len(states) == 0 {
		return nil
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err := writeExamLogsAndStatesTx(ctx, tx, logs, states); err != nil {
		return err
	}
	return tx.Commit()
}

// SaveExamSubmissionTx 在单个 SQLite 事务内原子写入答卷流水、题目状态与最终成绩档案
func (r *SQLiteQuizRepository) SaveExamSubmissionTx(ctx context.Context, logs []*models.AnswerLog, states []*models.UserQuestionState, record *models.ExamRecord) (int64, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	if err := writeExamLogsAndStatesTx(ctx, tx, logs, states); err != nil {
		return 0, err
	}

	var recID int64
	if record != nil {
		isPassInt := 0
		if record.IsPass {
			isPassInt = 1
		}
		subject := strings.TrimSpace(record.Subject)
		if subject == "" {
			subject = "软考网络工程师"
		}
		res, err := tx.ExecContext(ctx, `
			INSERT INTO exam_records (user_id, subject, score, total_questions, correct_count, wrong_count, duration_seconds, is_pass, details_json, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
		`, record.UserID, subject, record.Score, record.TotalQuestions, record.CorrectCount, record.WrongCount, record.DurationSeconds, isPassInt, record.DetailsJSON)
		if err != nil {
			return 0, err
		}
		recID, _ = res.LastInsertId()
	}

	if err := tx.Commit(); err != nil {
		return 0, err
	}
	return recID, nil
}

func (r *SQLiteQuizRepository) UpdateQuestionNote(ctx context.Context, userID, questionID int64, note string) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO user_question_states (user_id, question_id, note)
		VALUES (?, ?, ?)
		ON CONFLICT(user_id, question_id) DO UPDATE SET note = excluded.note
	`, userID, questionID, note)
	return err
}

func (r *SQLiteQuizRepository) scanQuestionWithStateRows(rows *sql.Rows) ([]models.Question, error) {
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

func (r *SQLiteQuizRepository) GetWrongBookQuestions(ctx context.Context, userID int64, subject string) ([]models.Question, error) {
	query := `
		SELECT q.id, q.subject, q.domain, q.type, q.title, q.options, q.answer, q.explanation, q.difficulty,
		       q.word_phonetic, q.word_audio_text, q.created_at, q.updated_at,
		       uqs.id, uqs.user_id, uqs.wrong_count, uqs.consecutive_correct, uqs.is_in_wrong_book,
		       uqs.mastery_level, uqs.ease_factor, uqs.interval_days, uqs.next_review_at, uqs.last_answered_at,
		       uqs.last_result, uqs.last_answer, uqs.note
		FROM questions q
		JOIN user_question_states uqs ON q.id = uqs.question_id AND uqs.user_id = ?
		WHERE uqs.is_in_wrong_book = 1
	`
	args := []interface{}{userID}
	if subject != "" {
		query += " AND q.subject = ?"
		args = append(args, subject)
	}
	query += " ORDER BY uqs.wrong_count DESC, uqs.last_answered_at DESC"

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	return r.scanQuestionWithStateRows(rows)
}

func (r *SQLiteQuizRepository) RemoveFromWrongBook(ctx context.Context, userID, questionID int64) error {
	_, err := r.db.ExecContext(ctx, `
		UPDATE user_question_states
		SET is_in_wrong_book = 0, consecutive_correct = 2
		WHERE user_id = ? AND question_id = ?
	`, userID, questionID)
	return err
}

func (r *SQLiteQuizRepository) GetDueSRSQuestions(ctx context.Context, userID int64, subject string, before time.Time) ([]models.Question, error) {
	beforeStr := before.In(time.Local).Format("2006-01-02 15:04:05")
	query := `
		SELECT q.id, q.subject, q.domain, q.type, q.title, q.options, q.answer, q.explanation, q.difficulty,
		       q.word_phonetic, q.word_audio_text, q.created_at, q.updated_at,
		       uqs.id, uqs.user_id, uqs.wrong_count, uqs.consecutive_correct, uqs.is_in_wrong_book,
		       uqs.mastery_level, uqs.ease_factor, uqs.interval_days, uqs.next_review_at, uqs.last_answered_at,
		       uqs.last_result, uqs.last_answer, uqs.note
		FROM questions q
		JOIN user_question_states uqs ON q.id = uqs.question_id AND uqs.user_id = ?
		WHERE uqs.next_review_at IS NOT NULL AND uqs.next_review_at <= ?
	`
	args := []interface{}{userID, beforeStr}
	if subject != "" {
		query += " AND q.subject = ?"
		args = append(args, subject)
	}
	query += " ORDER BY uqs.next_review_at ASC"

	rows, err := r.reader().QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	return r.scanQuestionWithStateRows(rows)
}
