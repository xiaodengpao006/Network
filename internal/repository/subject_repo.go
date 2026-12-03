package repository

import (
	"context"
	"database/sql"
	"fmt"
	"strings"
	"time"

	"rk-quiz/internal/models"
)

type SQLiteSubjectRepository struct {
	db *sql.DB
}

func NewSQLiteSubjectRepository(db *sql.DB) *SQLiteSubjectRepository {
	return &SQLiteSubjectRepository{db: db}
}

func (r *SQLiteSubjectRepository) GetSubjects(ctx context.Context) ([]models.SubjectConfig, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT name, display_name, description, is_active, exam_date, sort_order
		FROM subjects
		ORDER BY sort_order ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	now := time.Now()
	var list []models.SubjectConfig

	for rows.Next() {
		var s models.SubjectConfig
		var isActiveInt int
		if err := rows.Scan(&s.Name, &s.DisplayName, &s.Description, &isActiveInt, &s.ExamDate, &s.SortOrder); err != nil {
			return nil, err
		} else {
			s.IsActive = (isActiveInt == 1)

			if s.ExamDate != "" {
				layouts := []string{"2006-01-02 15:04:05", "2006-01-02"}
				var targetTime time.Time
				var parseErr error
				for _, layout := range layouts {
					targetTime, parseErr = time.ParseInLocation(layout, s.ExamDate, time.Local)
					if parseErr == nil {
						break
					}
				}

				if parseErr == nil {
					diff := targetTime.Sub(now)
					if diff > 0 {
						s.RemainingDays = int(diff.Hours() / 24)
						s.RemainingSecs = int64(diff.Seconds())
					} else {
						s.RemainingDays = 0
						s.RemainingSecs = 0
					}
				}
			}

			list = append(list, s)
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}
	if list == nil {
		list = []models.SubjectConfig{}
	}
	return list, nil
}

func (r *SQLiteSubjectRepository) ToggleSubject(ctx context.Context, name string, isActive bool) error {
	isActiveVal := 0
	if isActive {
		isActiveVal = 1
	}
	res, err := r.db.ExecContext(ctx, "UPDATE subjects SET is_active = ? WHERE name = ?", isActiveVal, name)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return fmt.Errorf("科目不存在: %s", name)
	}
	return nil
}

func (r *SQLiteSubjectRepository) UpdateExamDate(ctx context.Context, name string, examDate string) error {
	examDate = strings.TrimSpace(examDate)
	if examDate != "" {
		if _, perr := time.Parse("2006-01-02", examDate); perr != nil {
			if _, perr2 := time.Parse("2006-01-02 15:04:05", examDate); perr2 != nil {
				return fmt.Errorf("考试日期格式无效（应为 YYYY-MM-DD）: %s", examDate)
			}
		}
	}
	res, err := r.db.ExecContext(ctx, "UPDATE subjects SET exam_date = ? WHERE name = ?", examDate, name)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return fmt.Errorf("科目不存在: %s", name)
	}
	return nil
}
