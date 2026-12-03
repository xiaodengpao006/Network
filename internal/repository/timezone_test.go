package repository

import (
	"context"
	"path/filepath"
	"testing"
	"time"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/models"
)

func TestSQLiteTimezoneLocalRoundTrip(t *testing.T) {
	dbPath := filepath.Join(t.TempDir(), "tz_test.db")
	cfg := &config.Config{
		DBPath:           dbPath,
		DefaultAdminUser: "admin",
		DefaultAdminPass: "admin123",
	}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init sqlite db failed: %v", err)
	}
	defer db.Close()

	ctx := context.Background()
	quizRepo := NewSQLiteQuizRepository(db)
	examRepo := NewSQLiteExamRepository(db)

	now := time.Now().Truncate(time.Second)
	nextReview := now.Add(15 * time.Minute)
	state := &models.UserQuestionState{
		UserID:             1,
		QuestionID:         1,
		EaseFactor:         2.5,
		IntervalDays:       0.01,
		NextReviewAt:       &nextReview,
		LastAnsweredAt:     &now,
		ConsecutiveCorrect: 0,
		IsInWrongBook:      true,
	}
	if err := quizRepo.SaveUserQuestionState(ctx, state); err != nil {
		t.Fatalf("SaveUserQuestionState failed: %v", err)
	}

	got, err := quizRepo.GetUserQuestionState(ctx, 1, 1)
	if err != nil {
		t.Fatalf("GetUserQuestionState failed: %v", err)
	}
	if got.NextReviewAt == nil || got.LastAnsweredAt == nil {
		t.Fatalf("expected non-nil timestamps, got %+v", got)
	}
	if diff := got.NextReviewAt.Sub(nextReview); diff < -2*time.Second || diff > 2*time.Second {
		t.Fatalf("NextReviewAt timezone drift detected: want=%v got=%v (diff=%v)", nextReview, *got.NextReviewAt, diff)
	}
	if diff := got.LastAnsweredAt.Sub(now); diff < -2*time.Second || diff > 2*time.Second {
		t.Fatalf("LastAnsweredAt timezone drift detected: want=%v got=%v (diff=%v)", now, *got.LastAnsweredAt, diff)
	}

	// Verify datetime('now', 'localtime') columns (exam_records.created_at) also scan into Local time without +8h shift
	if _, err := examRepo.SaveExamRecord(ctx, &models.ExamRecord{
		UserID:          1,
		Score:           50,
		TotalQuestions:  75,
		CorrectCount:    50,
		WrongCount:      25,
		DurationSeconds: 1800,
		IsPass:          true,
	}); err != nil {
		t.Fatalf("SaveExamRecord failed: %v", err)
	}
	history, err := examRepo.GetExamHistory(ctx, 1)
	if err != nil || len(history) != 1 {
		t.Fatalf("GetExamHistory failed: err=%v len=%d", err, len(history))
	}
	if diff := time.Since(history[0].CreatedAt); diff < -5*time.Second || diff > 10*time.Second {
		t.Fatalf("ExamRecord.CreatedAt timezone drift detected: now=%v created_at=%v (diff=%v)", time.Now(), history[0].CreatedAt, diff)
	}
}
