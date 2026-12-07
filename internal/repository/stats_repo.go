package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"rk-quiz/internal/models"
)

type SQLiteStatsRepository struct {
	db     *sql.DB
	readDB *sql.DB
}

func NewSQLiteStatsRepository(db *sql.DB) *SQLiteStatsRepository {
	return &SQLiteStatsRepository{db: db, readDB: db}
}

func (r *SQLiteStatsRepository) SetReadDB(readDB *sql.DB) {
	if readDB != nil {
		r.readDB = readDB
	}
}

func (r *SQLiteStatsRepository) reader() *sql.DB {
	if r.readDB != nil {
		return r.readDB
	}
	return r.db
}

func (r *SQLiteStatsRepository) GetTodayAnsweredCount(ctx context.Context, userID int64, subject string) (int, error) {
	var count int
	// created_at 统一采用本地时间入库，date(created_at) 即为本地自然日，与 date('now', 'localtime') 精确匹配
	err := r.reader().QueryRowContext(ctx, `
		SELECT COUNT(*) FROM answer_logs l
		JOIN questions q ON l.question_id = q.id
		WHERE l.user_id = ? AND date(l.created_at) = date('now', 'localtime')
		  AND (? = '' OR q.subject = ?)
	`, userID, subject, subject).Scan(&count)
	return count, err
}

func (r *SQLiteStatsRepository) GetTotalAnsweredStats(ctx context.Context, userID int64, subject string) (int, int, error) {
	var total, correct int
	err := r.reader().QueryRowContext(ctx, `
		SELECT COUNT(*), COUNT(CASE WHEN l.is_correct = 1 THEN 1 END)
		FROM answer_logs l
		JOIN questions q ON l.question_id = q.id
		WHERE l.user_id = ? AND (? = '' OR q.subject = ?)
	`, userID, subject, subject).Scan(&total, &correct)
	return total, correct, err
}

func (r *SQLiteStatsRepository) GetWrongBookCount(ctx context.Context, userID int64, subject string) (int, error) {
	var count int
	err := r.reader().QueryRowContext(ctx, `
		SELECT COUNT(*) FROM user_question_states s
		JOIN questions q ON s.question_id = q.id
		WHERE s.user_id = ? AND s.is_in_wrong_book = 1
		  AND (? = '' OR q.subject = ?)
	`, userID, subject, subject).Scan(&count)
	return count, err
}

func (r *SQLiteStatsRepository) GetTotalQuestionsInBank(ctx context.Context, subject string) (int, error) {
	var count int
	err := r.reader().QueryRowContext(ctx, `
		SELECT COUNT(*) FROM questions
		WHERE (? = '' OR subject = ?)
		  AND is_projected = 0
	`, subject, subject).Scan(&count)
	return count, err
}

func (r *SQLiteStatsRepository) GetDueReviewsCount(ctx context.Context, userID int64, before time.Time, subject string) (int, error) {
	var count int
	beforeStr := before.In(time.Local).Format("2006-01-02 15:04:05")
	err := r.reader().QueryRowContext(ctx, `
		SELECT COUNT(*) FROM user_question_states s
		JOIN questions q ON s.question_id = q.id
		WHERE s.user_id = ? AND s.next_review_at IS NOT NULL AND s.next_review_at <= ?
		  AND (? = '' OR q.subject = ?)
	`, userID, beforeStr, subject, subject).Scan(&count)
	return count, err
}

func (r *SQLiteStatsRepository) GetDistinctAnswerDays(ctx context.Context, userID int64, limit int) ([]string, error) {
	rows, err := r.reader().QueryContext(ctx, `
		SELECT DISTINCT date(created_at) as day
		FROM answer_logs
		WHERE user_id = ?
		ORDER BY day DESC
		LIMIT ?
	`, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var days []string
	for rows.Next() {
		var day string
		if err := rows.Scan(&day); err != nil {
			return nil, err
		}
		days = append(days, day)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return days, nil
}

func (r *SQLiteStatsRepository) GetDomainAccuracyStats(ctx context.Context, userID int64, subject string) ([]models.DomainStat, error) {
	// 按去重独立题 (user_question_states) 统计真实掌握度，避免重复刷同一道题刷出虚假高分，同时返回各域题库总题数。
	rows, err := r.reader().QueryContext(ctx, `
		SELECT q.domain,
		       COUNT(q.id) AS bank_total,
		       COUNT(uqs.question_id) AS total,
		       COUNT(CASE WHEN uqs.question_id IS NOT NULL AND uqs.last_result = 1 AND uqs.is_in_wrong_book = 0 THEN 1 END) AS correct
		FROM questions q
		LEFT JOIN user_question_states uqs
		       ON uqs.question_id = q.id AND uqs.user_id = ?
		WHERE (? = '' OR q.subject = ?)
		GROUP BY q.domain
		ORDER BY total DESC, bank_total DESC
	`, userID, subject, subject)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var domainStats []models.DomainStat
	for rows.Next() {
		var st models.DomainStat
		if err := rows.Scan(&st.Domain, &st.BankTotal, &st.Total, &st.Correct); err != nil {
			return nil, err
		}
		if st.Total > 0 {
			st.Accuracy = float64(st.Correct) / float64(st.Total) * 100
		}
		domainStats = append(domainStats, st)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if domainStats == nil {
		domainStats = []models.DomainStat{}
	}
	return domainStats, nil
}

func (r *SQLiteStatsRepository) GetTodayDailyCheckin(ctx context.Context, userID int64, dateStr string) (*models.DailyCheckinResp, error) {
	res := &models.DailyCheckinResp{Date: dateStr}
	var labDoneInt int
	err := r.reader().QueryRowContext(ctx, `
		SELECT flashcard_count, lab_done FROM daily_checkins
		WHERE user_id = ? AND checkin_date = ?
	`, userID, dateStr).Scan(&res.FlashcardCount, &labDoneInt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return res, nil
		}
		return res, err
	}
	res.LabDone = (labDoneInt == 1)
	return res, nil
}

func (r *SQLiteStatsRepository) UpsertTodayDailyCheckin(ctx context.Context, userID int64, dateStr string, flashcardCount *int, labDone *bool) (*models.DailyCheckinResp, error) {
	reqFC := 0
	if flashcardCount != nil && *flashcardCount > 0 {
		reqFC = *flashcardCount
	}
	reqLabInt := 0
	if labDone != nil && *labDone {
		reqLabInt = 1
	}
	var outFC, outLabInt int
	err := r.db.QueryRowContext(ctx, `
		INSERT INTO daily_checkins (user_id, checkin_date, flashcard_count, lab_done, updated_at)
		VALUES (?, ?, ?, ?, datetime('now', 'localtime'))
		ON CONFLICT(user_id, checkin_date) DO UPDATE SET
			flashcard_count = MAX(daily_checkins.flashcard_count, excluded.flashcard_count),
			lab_done = MAX(daily_checkins.lab_done, excluded.lab_done),
			updated_at = datetime('now', 'localtime')
		RETURNING flashcard_count, lab_done
	`, userID, dateStr, reqFC, reqLabInt).Scan(&outFC, &outLabInt)
	if err != nil {
		return nil, err
	}
	return &models.DailyCheckinResp{
		Date:           dateStr,
		FlashcardCount: outFC,
		LabDone:        outLabInt == 1,
	}, nil
}

// GetDashboardAggregate 合并多条 answer_logs 与 user_question_states 统计扫描，将看板查询从 5 次压缩为 2 次。
func (r *SQLiteStatsRepository) GetDashboardAggregate(ctx context.Context, userID int64, before time.Time, subject string) (*DashboardAggregate, error) {
	agg := &DashboardAggregate{}
	if err := r.reader().QueryRowContext(ctx, `
		SELECT
			COALESCE(SUM(CASE WHEN date(l.created_at) = date('now', 'localtime') THEN 1 ELSE 0 END), 0),
			COUNT(*),
			COALESCE(SUM(CASE WHEN l.is_correct = 1 THEN 1 ELSE 0 END), 0)
		FROM answer_logs l
		JOIN questions q ON l.question_id = q.id
		WHERE l.user_id = ? AND (? = '' OR q.subject = ?)
	`, userID, subject, subject).Scan(&agg.TodayAnswered, &agg.TotalAnswered, &agg.CorrectCount); err != nil {
		return nil, err
	}

	beforeStr := before.In(time.Local).Format("2006-01-02 15:04:05")
	if err := r.reader().QueryRowContext(ctx, `
		SELECT
			COALESCE(SUM(CASE WHEN s.is_in_wrong_book = 1 THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN s.next_review_at IS NOT NULL AND s.next_review_at <= ? THEN 1 ELSE 0 END), 0),
			(SELECT COUNT(*) FROM questions WHERE (? = '' OR subject = ?) AND is_projected = 0)
		FROM user_question_states s
		JOIN questions q ON s.question_id = q.id
		WHERE s.user_id = ? AND (? = '' OR q.subject = ?)
	`, beforeStr, subject, subject, userID, subject, subject).Scan(&agg.WrongBookCount, &agg.DueReviewsCount, &agg.TotalInBank); err != nil {
		return nil, err
	}

	return agg, nil
}
