package repository

import (
	"context"
	"fmt"
	"testing"
	"time"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
)

func TestMemoryRepository_ConversationsMemoriesReportsKV(t *testing.T) {
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	repo := NewSQLiteMemoryRepository(db)
	ctx := context.Background()

	// 1. L1 会话历史与容量上限
	for i := 1; i <= 25; i++ {
		err := repo.AppendConversationTurn(ctx, 1, "question", "101", "OSPF 题目", "custom",
			fmt.Sprintf("追问 %d", i), fmt.Sprintf("回复 %d", i))
		if err != nil {
			t.Fatalf("AppendConversationTurn %d failed: %v", i, err)
		}
	}
	msgs, err := repo.GetConversationMessages(ctx, 1, "question", "101", 40)
	if err != nil {
		t.Fatalf("GetConversationMessages failed: %v", err)
	}
	if len(msgs) != maxStoredConvMessages {
		t.Fatalf("expected %d capped messages, got %d", maxStoredConvMessages, len(msgs))
	}
	if msgs[len(msgs)-1].Content != "回复 25" {
		t.Fatalf("unexpected latest message: %+v", msgs[len(msgs)-1])
	}
	if err := repo.ClearConversation(ctx, 1, "question", "101"); err != nil {
		t.Fatalf("ClearConversation failed: %v", err)
	}
	msgsAfterClear, _ := repo.GetConversationMessages(ctx, 1, "question", "101", 20)
	if len(msgsAfterClear) != 0 {
		t.Fatalf("expected 0 messages after clear, got %d", len(msgsAfterClear))
	}

	// 2. L2 长期记忆去重强化与领域检索优先级
	m1, err := repo.UpsertUserMemory(ctx, &models.UserMemory{
		UserID: 1, Category: "misconception", Domain: "路由与交换技术",
		Summary: "容易混淆 OSPF 反掩码与子网掩码", SourceRef: "question:10", Weight: 1.0,
	})
	if err != nil {
		t.Fatalf("UpsertUserMemory 1 failed: %v", err)
	}
	m1Dup, err := repo.UpsertUserMemory(ctx, &models.UserMemory{
		UserID: 1, Category: "misconception", Domain: "路由与交换技术",
		Summary: "容易混淆 OSPF 反掩码与子网掩码！", SourceRef: "question:11", Weight: 1.0,
	})
	if err != nil || m1Dup.ID != m1.ID || m1Dup.HitCount != 2 || m1Dup.Weight <= 1.0 {
		t.Fatalf("expected duplicate memory reinforced, got m1=%+v m1Dup=%+v err=%v", m1, m1Dup, err)
	}

	_, err = repo.UpsertUserMemory(ctx, &models.UserMemory{
		UserID: 1, Category: "preference", Domain: "",
		Summary: "桌面运维转网工，偏爱生活化比喻", SourceRef: "manual", Weight: 2.5, IsPinned: true,
	})
	if err != nil {
		t.Fatalf("UpsertUserMemory pinned failed: %v", err)
	}
	// 插入 35 条非置顶记忆测试上限淘汰且置顶记忆保留
	for i := 1; i <= 35; i++ {
		_, _ = repo.UpsertUserMemory(ctx, &models.UserMemory{
			UserID: 1, Category: "weakness", Domain: "计算机网络基础",
			Summary: fmt.Sprintf("测试记忆条目编号-%02d-互不相同的长描述", i), Weight: 1.0,
		})
	}
	allMem, err := repo.ListUserMemories(ctx, 1, 100)
	if err != nil {
		t.Fatalf("ListUserMemories failed: %v", err)
	}
	// 1 pinned + maxStoredUserMemories(30) unpinned = 31
	if len(allMem) != maxStoredUserMemories+1 {
		t.Fatalf("expected %d memories after eviction, got %d", maxStoredUserMemories+1, len(allMem))
	}

	rel, err := repo.GetRelevantMemories(ctx, 1, "路由与交换技术", 5)
	if err != nil || len(rel) == 0 {
		t.Fatalf("GetRelevantMemories failed: %v", err)
	}
	if rel[0].Domain != "路由与交换技术" {
		t.Fatalf("expected domain-matched memory prioritized first, got %+v", rel[0])
	}

	// 3. L3 报告与 KV 同步
	rid, err := repo.SaveAIReport(ctx, &models.AIReportSnapshot{
		UserID: 1, ReportType: "diagnosis", Subject: "软考网络工程师", Model: "test", Content: "诊断内容",
	})
	if err != nil || rid <= 0 {
		t.Fatalf("SaveAIReport failed: %v", err)
	}
	reports, err := repo.ListAIReports(ctx, 1, "diagnosis", 10)
	if err != nil || len(reports) != 1 {
		t.Fatalf("ListAIReports failed: %v len=%d", err, len(reports))
	}

	if err := repo.SetUserKVState(ctx, 1, "mastered_articles", `["a1","a2"]`); err != nil {
		t.Fatalf("SetUserKVState failed: %v", err)
	}
	kv, err := repo.GetAllUserKVStates(ctx, 1)
	if err != nil || kv["mastered_articles"] != `["a1","a2"]` {
		t.Fatalf("GetAllUserKVStates mismatch: %+v err=%v", kv, err)
	}
}

func TestExamSessionPersistence_AndSubjectHistory(t *testing.T) {
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	repo := NewSQLiteExamRepository(db)
	ctx := context.Background()

	sess := &models.ExamSession{
		ID:               "paper-abc",
		UserID:           7,
		Subject:          "信息安全工程师",
		QuestionIDs:      []int64{10, 20, 30},
		DraftAnswers:     map[int64]string{10: "A"},
		FlaggedMap:       map[int64]bool{20: true},
		RemainingSeconds: 6500,
		IsLinkedMode:     false,
		ExpiresAt:        time.Now().Add(2 * time.Hour),
	}
	if err := repo.SaveExamSession(ctx, sess); err != nil {
		t.Fatalf("SaveExamSession failed: %v", err)
	}
	if err := repo.UpdateExamSessionDraft(ctx, 7, "paper-abc", models.ExamSessionDraftReq{
		DraftAnswers:     map[int64]string{10: "A", 20: "C"},
		FlaggedMap:       map[int64]bool{20: true},
		CurrentIndex:     2,
		RemainingSeconds: 6100,
		ElapsedSeconds:   1100,
		IsLinkedMode:     false,
	}); err != nil {
		t.Fatalf("UpdateExamSessionDraft failed: %v", err)
	}
	active, err := repo.GetActiveExamSession(ctx, 7)
	if err != nil || active == nil || active.DraftAnswers[20] != "C" || active.CurrentIndex != 2 {
		t.Fatalf("GetActiveExamSession mismatch: %+v err=%v", active, err)
	}

	taken, err := repo.TakeExamSession(ctx, 7, "paper-abc")
	if err != nil || taken == nil || taken.Subject != "信息安全工程师" {
		t.Fatalf("TakeExamSession failed: %+v err=%v", taken, err)
	}
	// 第二次取出必须失败，防止并发重复交卷
	if _, err := repo.TakeExamSession(ctx, 7, "paper-abc"); err == nil {
		t.Fatalf("expected second TakeExamSession to fail")
	}
	if err := repo.RestoreExamSession(ctx, 7, "paper-abc"); err != nil {
		t.Fatalf("RestoreExamSession failed: %v", err)
	}
	if _, err := repo.TakeExamSession(ctx, 7, "paper-abc"); err != nil {
		t.Fatalf("expected TakeExamSession after restore to succeed: %v", err)
	}

	// 验证 ExamRecord 保存并读回 Subject
	if _, err := repo.SaveExamRecord(ctx, &models.ExamRecord{
		UserID: 7, Subject: "信息安全工程师", Score: 52, TotalQuestions: 75, CorrectCount: 52, WrongCount: 23, IsPass: true,
	}); err != nil {
		t.Fatalf("SaveExamRecord failed: %v", err)
	}
	hist, err := repo.GetExamHistory(ctx, 7)
	if err != nil || len(hist) != 1 || hist[0].Subject != "信息安全工程师" {
		t.Fatalf("expected subject preserved in history, got %+v err=%v", hist, err)
	}
}

func TestCaseSyncWrongBlanks_UsesSRSAndProtectsCustomSeed(t *testing.T) {
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()

	// 导入自定义案例（source='custom'），重新初始化仓库时不能被默认种子覆盖
	_, err = repo.BatchImportCases(ctx, []models.AfternoonCase{
		{
			ID:          "case-2023-routing",
			Year:        "2023年下半年",
			PaperNumber: 3,
			Category:    "路由技术",
			Title:       "管理员自定义修订标题",
			TotalScore:  2,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex: 1, Title: "Q1", Type: "fill", Question: "(1) ___",
					Blanks: []models.CaseBlank{{Index: 1, Prompt: "cmd", Answers: []string{"ospf 1"}, Explanation: "exp", Score: 2}},
				},
			},
		},
	})
	if err != nil {
		t.Fatalf("BatchImportCases failed: %v", err)
	}
	_, _ = db.Exec("DELETE FROM system_settings WHERE key = 'case_seed_hash'")
	repo2 := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	cs, err := repo2.GetCaseByID(ctx, "case-2023-routing")
	if err != nil || cs.Title != "管理员自定义修订标题" {
		t.Fatalf("expected custom case preserved across re-seed, got %+v err=%v", cs, err)
	}

	// 测试答错入错题本 -> 连续答对 2 次后应经由 CalculateSRS 推进 next_review_at 到未来并移出错题本
	if _, err := repo2.EvaluateCase(ctx, 88, models.CaseSubmitReq{
		CaseID:  "case-2023-routing",
		Answers: map[string]string{"q1_b1": "wrong"},
	}); err != nil {
		t.Fatalf("EvaluateCase wrong failed: %v", err)
	}
	var inWrong int
	var interval float64
	if err := db.QueryRow(`SELECT is_in_wrong_book, interval_days FROM user_question_states WHERE user_id = 88 LIMIT 1`).Scan(&inWrong, &interval); err != nil || inWrong != 1 {
		t.Fatalf("expected wrong book = 1, got %d interval=%v err=%v", inWrong, interval, err)
	}

	for i := 0; i < 2; i++ {
		if _, err := repo2.EvaluateCase(ctx, 88, models.CaseSubmitReq{
			CaseID:  "case-2023-routing",
			Answers: map[string]string{"q1_b1": "ospf 1"},
		}); err != nil {
			t.Fatalf("EvaluateCase right #%d failed: %v", i+1, err)
		}
	}
	var dueCnt int
	_ = db.QueryRow(`SELECT COUNT(*) FROM user_question_states WHERE user_id = 88 AND next_review_at <= datetime('now', 'localtime')`).Scan(&dueCnt)
	_ = db.QueryRow(`SELECT is_in_wrong_book, interval_days FROM user_question_states WHERE user_id = 88 LIMIT 1`).Scan(&inWrong, &interval)
	if inWrong != 0 || interval < 3.0 || dueCnt != 0 {
		t.Fatalf("expected graduated from wrong book and SRS pushed forward (>=3 days, not due), got inWrong=%d interval=%v dueCnt=%d", inWrong, interval, dueCnt)
	}
}
