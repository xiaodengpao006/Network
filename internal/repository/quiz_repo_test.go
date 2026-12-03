package repository

import (
	"context"
	"testing"
	"time"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/models"
)

func TestQuizRepo_NoteNotClobberedAndExamBatchTx(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init db failed: %v", err)
	}
	defer db.Close()

	quizRepo := NewSQLiteQuizRepository(db)
	qRepo := NewSQLiteQuestionRepository(db)
	ctx := context.Background()

	// 1. 先保存笔记，再通过 ID==0 (ON CONFLICT) 与 ID>0 (UPDATE) 保存答题状态，笔记不得丢失
	if err := quizRepo.UpdateQuestionNote(ctx, 1, 1, "核心记忆口诀：256减掩码"); err != nil {
		t.Fatalf("UpdateQuestionNote failed: %v", err)
	}

	now := time.Now()
	nextRev := now.Add(24 * time.Hour)
	err = quizRepo.SaveUserQuestionState(ctx, &models.UserQuestionState{
		UserID:             1,
		QuestionID:         1,
		WrongCount:         1,
		IsInWrongBook:      true,
		EaseFactor:         2.5,
		NextReviewAt:       &nextRev,
		LastAnsweredAt:     &now,
		Note:               "", // 模拟并发提交时携带空笔记
	})
	if err != nil {
		t.Fatalf("SaveUserQuestionState (conflict path) failed: %v", err)
	}

	got, err := quizRepo.GetUserQuestionState(ctx, 1, 1)
	if err != nil {
		t.Fatalf("GetUserQuestionState failed: %v", err)
	}
	if got.Note != "核心记忆口诀：256减掩码" {
		t.Fatalf("conflict path clobbered note, got %q", got.Note)
	}

	// ID > 0 更新分支也不得覆盖已有笔记
	got.Note = "旧快照笔记"
	got.WrongCount = 2
	if err := quizRepo.UpdateQuestionNote(ctx, 1, 1, "并发更新后的最新笔记"); err != nil {
		t.Fatalf("second UpdateQuestionNote failed: %v", err)
	}
	if err := quizRepo.SaveUserQuestionState(ctx, got); err != nil {
		t.Fatalf("SaveUserQuestionState (update path) failed: %v", err)
	}
	gotAfter, err := quizRepo.GetUserQuestionState(ctx, 1, 1)
	if err != nil {
		t.Fatalf("GetUserQuestionState after update failed: %v", err)
	}
	if gotAfter.Note != "并发更新后的最新笔记" || gotAfter.WrongCount != 2 {
		t.Fatalf("update path clobbered note or wrong count: %+v", gotAfter)
	}

	// 2. 验证 GetByIDs + GetUserQuestionStatesByIDs + SaveExamBatchTx 原子落库
	qsMap, err := qRepo.GetByIDs(ctx, []int64{1, 2, 3})
	if err != nil || len(qsMap) != 3 {
		t.Fatalf("GetByIDs expected 3 questions, got len=%d err=%v", len(qsMap), err)
	}
	logs := []*models.AnswerLog{
		{UserID: 1, QuestionID: 2, UserAnswer: "A", IsCorrect: true, Mode: "exam"},
		{UserID: 1, QuestionID: 3, UserAnswer: "C", IsCorrect: false, Mode: "exam"},
	}
	states := []*models.UserQuestionState{
		{UserID: 1, QuestionID: 2, ConsecutiveCorrect: 1, EaseFactor: 2.5, IntervalDays: 3, NextReviewAt: &nextRev, LastAnsweredAt: &now, LastResult: 1},
		{UserID: 1, QuestionID: 3, WrongCount: 1, IsInWrongBook: true, EaseFactor: 2.3, IntervalDays: 0.01, NextReviewAt: &nextRev, LastAnsweredAt: &now, LastResult: 0},
	}
	if err := quizRepo.SaveExamBatchTx(ctx, logs, states); err != nil {
		t.Fatalf("SaveExamBatchTx failed: %v", err)
	}

	statesMap, err := quizRepo.GetUserQuestionStatesByIDs(ctx, 1, []int64{1, 2, 3})
	if err != nil || len(statesMap) != 3 {
		t.Fatalf("GetUserQuestionStatesByIDs expected 3 states, got len=%d err=%v", len(statesMap), err)
	}
	if statesMap[1].Note != "并发更新后的最新笔记" {
		t.Fatalf("SaveExamBatchTx should preserve note, got %q", statesMap[1].Note)
	}
}

func TestQuestionRepo_BatchImportResetsProjected(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init db failed: %v", err)
	}
	defer db.Close()

	qRepo := NewSQLiteQuestionRepository(db)
	ctx := context.Background()

	// 插入一条被标记为 is_projected = 1 的案例投影题
	title := "TEST_PROJECTED_CONFLICT_TITLE_001"
	_, err = db.ExecContext(ctx, `
		INSERT INTO questions (subject, domain, type, title, options, answer, explanation, difficulty, is_projected, created_at, updated_at)
		VALUES ('软考网络工程师', '综合知识', 'single', ?, '[]', 'A', 'old', 1, 1, datetime('now','localtime'), datetime('now','localtime'))
	`, title)
	if err != nil {
		t.Fatalf("insert projected question failed: %v", err)
	}

	// 同标题通过 BatchImport 导入为普通题后，is_projected 必须重置为 0
	inserted, updated, skipped, err := qRepo.BatchImport(ctx, []models.Question{
		{
			Subject:     "软考网络工程师",
			Domain:      "路由与交换技术",
			Type:        "single",
			Title:       title,
			Options:     []string{"A. 1", "B. 2", "C. 3", "D. 4"},
			Answer:      "B",
			Explanation: "updated",
			Difficulty:  2,
		},
	})
	if err != nil {
		t.Fatalf("BatchImport failed: %v", err)
	}
	if inserted != 0 || updated != 1 || skipped != 0 {
		t.Fatalf("expected inserted=0 updated=1 skipped=0, got %d/%d/%d", inserted, updated, skipped)
	}

	var isProjected int
	if err := db.QueryRowContext(ctx, `SELECT is_projected FROM questions WHERE title = ?`, title).Scan(&isProjected); err != nil {
		t.Fatalf("query is_projected failed: %v", err)
	}
	if isProjected != 0 {
		t.Fatalf("expected BatchImport conflict update to reset is_projected=0, got %d", isProjected)
	}
}

func TestQuizRepo_LastAnswerPersistenceAndSaveExamSubmissionTx(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init db failed: %v", err)
	}
	defer db.Close()

	quizRepo := NewSQLiteQuizRepository(db)
	examRepo := NewSQLiteExamRepository(db)
	ctx := context.Background()
	now := time.Now()
	nextRev := now.Add(24 * time.Hour)

	// 1. SaveUserQuestionState 应写入 last_answer，并在 ON CONFLICT 后回填真实 s.ID；空 last_answer 不得抹掉旧作答
	st := &models.UserQuestionState{
		UserID:         1,
		QuestionID:     1,
		WrongCount:     1,
		IsInWrongBook:  true,
		EaseFactor:     2.3,
		NextReviewAt:   &nextRev,
		LastAnsweredAt: &now,
		LastResult:     0,
		LastAnswer:     "B",
	}
	if err := quizRepo.SaveUserQuestionState(ctx, st); err != nil {
		t.Fatalf("initial SaveUserQuestionState failed: %v", err)
	}
	if st.ID == 0 {
		t.Fatalf("expected SaveUserQuestionState to populate row ID")
	}

	// 同题走 ID==0 的 ON CONFLICT upsert 且 LastAnswer 为空（模拟 SRS_REVIEW），应保留 'B' 且拿到相同 row ID
	conflictUpdate := &models.UserQuestionState{
		UserID:             1,
		QuestionID:         1,
		ConsecutiveCorrect: 1,
		IsInWrongBook:      false,
		EaseFactor:         2.5,
		NextReviewAt:       &nextRev,
		LastAnsweredAt:     &now,
		LastResult:         1,
		LastAnswer:         "",
	}
	if err := quizRepo.SaveUserQuestionState(ctx, conflictUpdate); err != nil {
		t.Fatalf("conflict SaveUserQuestionState failed: %v", err)
	}
	if conflictUpdate.ID != st.ID {
		t.Fatalf("expected ON CONFLICT RETURNING id=%d, got %d", st.ID, conflictUpdate.ID)
	}
	loaded, err := quizRepo.GetUserQuestionState(ctx, 1, 1)
	if err != nil {
		t.Fatalf("GetUserQuestionState failed: %v", err)
	}
	if loaded.LastAnswer != "B" {
		t.Fatalf("expected preserved LastAnswer='B', got %q", loaded.LastAnswer)
	}

	// 2. SaveExamSubmissionTx 应在同一事务中原子落库答卷流水、状态 last_answer 与模考记录
	logs := []*models.AnswerLog{
		{UserID: 1, QuestionID: 2, UserAnswer: "D", IsCorrect: true, Mode: "exam"},
	}
	states := []*models.UserQuestionState{
		{
			UserID: 1, QuestionID: 2, ConsecutiveCorrect: 1, EaseFactor: 2.5,
			IntervalDays: 1, NextReviewAt: &nextRev, LastAnsweredAt: &now, LastResult: 1, LastAnswer: "D",
		},
	}
	rec := &models.ExamRecord{
		UserID:         1,
		Subject:        "软考网络工程师",
		Score:          60,
		TotalQuestions: 75,
		CorrectCount:   60,
		WrongCount:     15,
		IsPass:         true,
		DetailsJSON:    "[]",
	}
	recID, err := quizRepo.SaveExamSubmissionTx(ctx, logs, states, rec)
	if err != nil || recID <= 0 {
		t.Fatalf("SaveExamSubmissionTx failed: id=%d err=%v", recID, err)
	}
	q2State, err := quizRepo.GetUserQuestionState(ctx, 1, 2)
	if err != nil || q2State.LastAnswer != "D" {
		t.Fatalf("expected persisted exam state LastAnswer='D', got state=%+v err=%v", q2State, err)
	}
	history, err := examRepo.GetExamHistory(ctx, 1)
	if err != nil || len(history) != 1 || history[0].ID != recID {
		t.Fatalf("expected 1 exam record with ID=%d, got %+v err=%v", recID, history, err)
	}
}
