package repository

import (
	"context"
	"database/sql"
	"time"

	"rk-quiz/internal/models"
)

type SQLiteUserRepository struct {
	db     *sql.DB
	readDB *sql.DB
}

func NewSQLiteUserRepository(db *sql.DB) *SQLiteUserRepository {
	return &SQLiteUserRepository{db: db, readDB: db}
}

func (r *SQLiteUserRepository) SetReadDB(readDB *sql.DB) {
	if readDB != nil {
		r.readDB = readDB
	}
}

func (r *SQLiteUserRepository) reader() *sql.DB {
	if r.readDB != nil {
		return r.readDB
	}
	return r.db
}

func (r *SQLiteUserRepository) FindByUsername(ctx context.Context, username string) (*models.User, error) {
	var u models.User
	err := r.reader().QueryRowContext(ctx, `
		SELECT id, username, password_hash, created_at
		FROM users WHERE username = ?
	`, username).Scan(&u.ID, &u.Username, &u.PasswordHash, &u.CreatedAt)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *SQLiteUserRepository) FindByID(ctx context.Context, id int64) (*models.User, error) {
	var u models.User
	err := r.reader().QueryRowContext(ctx, `
		SELECT id, username, password_hash, created_at
		FROM users WHERE id = ?
	`, id).Scan(&u.ID, &u.Username, &u.PasswordHash, &u.CreatedAt)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *SQLiteUserRepository) CreateUser(ctx context.Context, username, passwordHash string) (int64, error) {
	res, err := r.db.ExecContext(ctx, `
		INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, datetime('now', 'localtime'))
	`, username, passwordHash)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func (r *SQLiteUserRepository) UpdatePassword(ctx context.Context, userID int64, newPasswordHash string) error {
	_, err := r.db.ExecContext(ctx, `
		UPDATE users SET password_hash = ? WHERE id = ?
	`, newPasswordHash, userID)
	return err
}

func (r *SQLiteUserRepository) GetLeaderboardUsers(ctx context.Context) ([]models.LeaderboardUser, error) {
	rdb := r.reader()
	usersRows, err := rdb.QueryContext(ctx, "SELECT id, username FROM users")
	if err != nil {
		return nil, err
	}
	defer usersRows.Close()

	type rawUser struct {
		id   int64
		name string
	}
	var rawUsers []rawUser
	for usersRows.Next() {
		var ru rawUser
		if err := usersRows.Scan(&ru.id, &ru.name); err != nil {
			return nil, err
		}
		rawUsers = append(rawUsers, ru)
	}
	if err := usersRows.Err(); err != nil {
		return nil, err
	}
	// 在 MaxOpenConns(1) 下显式立即释放连接，避免后续查询被游标占死
	_ = usersRows.Close()

	// 批量聚合，避免每个用户 3 次查询 (N+1)
	type agg struct{ total, correct, distinctCorrect int }
	aggs := make(map[int64]agg, len(rawUsers))
	aggRows, err := rdb.QueryContext(ctx, `
		SELECT user_id, COUNT(*),
		       COUNT(CASE WHEN is_correct = 1 THEN 1 END),
		       COUNT(DISTINCT CASE WHEN is_correct = 1 THEN question_id END)
		FROM answer_logs GROUP BY user_id
	`)
	if err != nil {
		return nil, err
	}
	for aggRows.Next() {
		var uid int64
		var a agg
		if err := aggRows.Scan(&uid, &a.total, &a.correct, &a.distinctCorrect); err != nil {
			aggRows.Close()
			return nil, err
		}
		aggs[uid] = a
	}
	if err := aggRows.Err(); err != nil {
		aggRows.Close()
		return nil, err
	}
	aggRows.Close()

	bestScores := make(map[int64]int, len(rawUsers))
	bestRows, err := rdb.QueryContext(ctx, `SELECT user_id, COALESCE(MAX(score), 0) FROM exam_records GROUP BY user_id`)
	if err != nil {
		return nil, err
	}
	for bestRows.Next() {
		var uid int64
		var s int
		if err := bestRows.Scan(&uid, &s); err != nil {
			bestRows.Close()
			return nil, err
		}
		bestScores[uid] = s
	}
	if err := bestRows.Err(); err != nil {
		bestRows.Close()
		return nil, err
	}
	bestRows.Close()

	// 近 400 天内有答题的自然日（直接使用 created_at >= ... 命中 idx_answer_logs_user_date 范围索引）
	daysByUser := make(map[int64][]string, len(rawUsers))
	dayRows, err := rdb.QueryContext(ctx, `
		SELECT DISTINCT user_id, date(created_at) AS day
		FROM answer_logs
		WHERE created_at >= date('now', 'localtime', '-400 days')
		ORDER BY user_id, day DESC
	`)
	if err != nil {
		return nil, err
	}
	for dayRows.Next() {
		var uid int64
		var d string
		if err := dayRows.Scan(&uid, &d); err != nil {
			dayRows.Close()
			return nil, err
		}
		daysByUser[uid] = append(daysByUser[uid], d)
	}
	if err := dayRows.Err(); err != nil {
		dayRows.Close()
		return nil, err
	}
	dayRows.Close()

	var rankings []models.LeaderboardUser
	now := time.Now()
	todayStr := now.Format("2006-01-02")
	yesterdayStr := now.AddDate(0, 0, -1).Format("2006-01-02")

	for _, u := range rawUsers {
		a := aggs[u.id]
		accuracy := 0.0
		if a.total > 0 {
			accuracy = float64(a.correct) / float64(a.total) * 100
		}
		bestScore := bestScores[u.id]

		streak := 0
		days := daysByUser[u.id]
		if len(days) > 0 {
			var expected time.Time
			if days[0] == todayStr {
				streak = 1
				expected = now.AddDate(0, 0, -1)
			} else if days[0] == yesterdayStr {
				streak = 1
				expected = now.AddDate(0, 0, -2)
			}
			for i := 1; i < len(days) && streak > 0; i++ {
				if days[i] == expected.Format("2006-01-02") {
					streak++
					expected = expected.AddDate(0, 0, -1)
				} else {
					break
				}
			}
		}

		// 综合战力分 = 去重答对题数 + 模考最高分*10 + 连续打卡*20（按不同题目去重，防止反复刷同一题刷榜）
		power := a.distinctCorrect + bestScore*10 + streak*20

		rankings = append(rankings, models.LeaderboardUser{
			UserID:        u.id,
			Username:      u.name,
			TotalAnswered: a.total,
			CorrectCount:  a.correct,
			Accuracy:      accuracy,
			BestExamScore: bestScore,
			StreakDays:    streak,
			PowerScore:    power,
		})
	}

	return rankings, nil
}