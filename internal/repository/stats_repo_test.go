package repository

import (
	"context"
	"testing"
	"time"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
)

func TestSQLiteStatsRepository_DailyCheckinUpsertMonotonic(t *testing.T) {
	cfg := &config.Config{
		DBPath: ":memory:",
	}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init in-memory sqlite failed: %v", err)
	}
	defer db.Close()

	repo := NewSQLiteStatsRepository(db)
	ctx := context.Background()
	const uid int64 = 42
	const today = "2026-11-28"

	// Initial read returns zeros
	initRes, err := repo.GetTodayDailyCheckin(ctx, uid, today)
	if err != nil {
		t.Fatalf("initial get failed: %v", err)
	}
	if initRes.FlashcardCount != 0 || initRes.LabDone {
		t.Fatalf("expected zero initial checkin, got %+v", initRes)
	}

	// First upsert: flashcard=3, lab=false
	fc3 := 3
	labFalse := false
	res1, err := repo.UpsertTodayDailyCheckin(ctx, uid, today, &fc3, &labFalse)
	if err != nil {
		t.Fatalf("upsert 1 failed: %v", err)
	}
	if res1.FlashcardCount != 3 || res1.LabDone {
		t.Fatalf("unexpected res1: %+v", res1)
	}

	// Second upsert from another device with lower flashcard=1 and lab=true must keep max(3,1)=3 and set lab=true
	fc1 := 1
	labTrue := true
	res2, err := repo.UpsertTodayDailyCheckin(ctx, uid, today, &fc1, &labTrue)
	if err != nil {
		t.Fatalf("upsert 2 failed: %v", err)
	}
	if res2.FlashcardCount != 3 || !res2.LabDone {
		t.Fatalf("expected monotonic merge (fc=3, lab=true), got %+v", res2)
	}

	// Third upsert with lab=false must NOT reset lab_done back to false
	fc6 := 6
	res3, err := repo.UpsertTodayDailyCheckin(ctx, uid, today, &fc6, &labFalse)
	if err != nil {
		t.Fatalf("upsert 3 failed: %v", err)
	}
	if res3.FlashcardCount != 6 || !res3.LabDone {
		t.Fatalf("expected fc=6 and lab=true preserved, got %+v", res3)
	}
}

func TestSQLiteStatsRepository_DashboardAggregate(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init in-memory sqlite failed: %v", err)
	}
	defer db.Close()

	repo := NewSQLiteStatsRepository(db)
	ctx := context.Background()
	now := time.Now()
	const uid int64 = 77
	const subj = "软考网络工程师"

	// 1. Empty user state: scalar subquery must still return total_in_bank cleanly
	aggEmpty, err := repo.GetDashboardAggregate(ctx, uid, now, subj)
	if err != nil {
		t.Fatalf("empty aggregate failed: %v", err)
	}
	wantTotalInBank, err := repo.GetTotalQuestionsInBank(ctx, subj)
	if err != nil {
		t.Fatalf("GetTotalQuestionsInBank failed: %v", err)
	}
	if aggEmpty.TodayAnswered != 0 || aggEmpty.TotalAnswered != 0 || aggEmpty.CorrectCount != 0 ||
		aggEmpty.WrongBookCount != 0 || aggEmpty.DueReviewsCount != 0 || aggEmpty.TotalInBank != wantTotalInBank {
		t.Fatalf("empty aggregate mismatch: got=%+v wantTotalInBank=%d", aggEmpty, wantTotalInBank)
	}

	// 2. Populate logs & user_question_states and verify aggregate matches all 5 legacy queries
	var qID1, qID2 int64
	if err := db.QueryRowContext(ctx, "SELECT id FROM questions WHERE subject = ? LIMIT 1", subj).Scan(&qID1); err != nil {
		t.Fatalf("query first question failed: %v", err)
	}
	if err := db.QueryRowContext(ctx, "SELECT id FROM questions WHERE subject = ? AND id != ? LIMIT 1", subj, qID1).Scan(&qID2); err != nil {
		t.Fatalf("query second question failed: %v", err)
	}

	_, err = db.ExecContext(ctx, `
		INSERT INTO answer_logs (user_id, question_id, user_answer, is_correct, mode, created_at)
		VALUES
			(?, ?, 'A', 1, 'practice', datetime('now', 'localtime')),
			(?, ?, 'B', 0, 'practice', datetime('now', 'localtime', '-2 days'))
	`, uid, qID1, uid, qID2)
	if err != nil {
		t.Fatalf("insert answer_logs failed: %v", err)
	}

	pastStr := now.Add(-time.Hour).In(time.Local).Format("2006-01-02 15:04:05")
	futureStr := now.Add(24 * time.Hour).In(time.Local).Format("2006-01-02 15:04:05")
	_, err = db.ExecContext(ctx, `
		INSERT INTO user_question_states (user_id, question_id, is_in_wrong_book, next_review_at)
		VALUES
			(?, ?, 1, ?),
			(?, ?, 0, ?)
	`, uid, qID1, pastStr, uid, qID2, futureStr)
	if err != nil {
		t.Fatalf("insert uqs failed: %v", err)
	}

	agg, err := repo.GetDashboardAggregate(ctx, uid, now, subj)
	if err != nil {
		t.Fatalf("populated aggregate failed: %v", err)
	}
	todayWant, _ := repo.GetTodayAnsweredCount(ctx, uid, subj)
	totalWant, correctWant, _ := repo.GetTotalAnsweredStats(ctx, uid, subj)
	wrongWant, _ := repo.GetWrongBookCount(ctx, uid, subj)
	dueWant, _ := repo.GetDueReviewsCount(ctx, uid, now, subj)

	if agg.TodayAnswered != todayWant || agg.TotalAnswered != totalWant || agg.CorrectCount != correctWant ||
		agg.WrongBookCount != wrongWant || agg.DueReviewsCount != dueWant || agg.TotalInBank != wantTotalInBank {
		t.Fatalf("aggregate mismatch: got=%+v want=(today=%d total=%d correct=%d wrong=%d due=%d bank=%d)",
			agg, todayWant, totalWant, correctWant, wrongWant, dueWant, wantTotalInBank)
	}
}
