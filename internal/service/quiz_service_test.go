package service_test

import (
	"context"
	"testing"
	"time"

	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
	"rk-quiz/internal/utils"
)

// mockQuestionRepo 模拟题库仓储
type mockQuestionRepo struct {
	repository.QuestionRepository
	question *models.Question
}

func (m *mockQuestionRepo) GetByID(ctx context.Context, id int64) (*models.Question, error) {
	return m.question, nil
}

// mockQuizRepo 模拟答题状态仓储
type mockQuizRepo struct {
	repository.QuizRepository
	state *models.UserQuestionState
}

func (m *mockQuizRepo) LogAnswer(ctx context.Context, log *models.AnswerLog) error {
	return nil
}

func (m *mockQuizRepo) GetUserQuestionState(ctx context.Context, userID, questionID int64) (*models.UserQuestionState, error) {
	return m.state, nil
}

func (m *mockQuizRepo) SaveUserQuestionState(ctx context.Context, state *models.UserQuestionState) error {
	m.state = state
	return nil
}

// TestSubmitAnswer_SRSReviewFeedback 针对【Bug 1：艾宾浩斯复习反馈】的核心单元测试
// 初学者架构导读：
// 艾宾浩斯（SRS）复习时，前端提交的是用户对记忆清晰度的自我评分（rating 0=忘记，1=犹豫，2=熟悉，3=秒杀），
// 此时 user_answer 传的是占位符 "SRS_REVIEW"。
// 我们必须断言：
// 1. rating >= 1（比如点秒杀 rating=3）时，isCorrect 必须为 true，且不能被塞进错题本；
// 2. rating == 0（忘记）时，isCorrect 必须为 false，且自动归入错题本等待下一次 15 分钟后强化复习。
func TestSubmitAnswer_SRSReviewFeedback(t *testing.T) {
	q := &models.Question{
		ID:     101,
		Type:   "single_choice",
		Answer: "B",
		Title:  "OSPF 属于哪种协议？",
	}

	eval := evaluator.NewRegistry()

	t.Run("用户点击'秒杀(30天)'，应判定正确且不进错题本", func(t *testing.T) {
		qRepo := &mockQuestionRepo{question: q}
		quizRepo := &mockQuizRepo{state: dueState(1, 101)}
		svc := service.NewDefaultQuizService(qRepo, quizRepo, eval)

		resp, err := svc.SubmitAnswer(context.Background(), 1, models.SubmitAnswerReq{
			QuestionID: 101,
			UserAnswer: "SRS_REVIEW",
			Mode:       "srs",
			Rating:     3, // 秒杀
		})

		if err != nil {
			t.Fatalf("SubmitAnswer 报错: %v", err)
		}
		if !resp.IsCorrect {
			t.Errorf("预期 isCorrect 为 true，实际为 false")
		}
		if resp.IsInWrongBook {
			t.Errorf("秒杀题目不应进入错题本！IsInWrongBook 应为 false")
		}
		if quizRepo.state == nil || quizRepo.state.IntervalDays <= 0 {
			t.Errorf("秒杀复习后复习间隔应大幅增加，实际为 %v", quizRepo.state.IntervalDays)
		}
	})

	t.Run("用户点击'忘记(重置)'，应判定错误并进入错题本", func(t *testing.T) {
		qRepo := &mockQuestionRepo{question: q}
		quizRepo := &mockQuizRepo{state: dueState(1, 101)}
		svc := service.NewDefaultQuizService(qRepo, quizRepo, eval)

		resp, err := svc.SubmitAnswer(context.Background(), 1, models.SubmitAnswerReq{
			QuestionID: 101,
			UserAnswer: "SRS_REVIEW",
			Mode:       "srs",
			Rating:     0, // 忘记
		})

		if err != nil {
			t.Fatalf("SubmitAnswer 报错: %v", err)
		}
		if resp.IsCorrect {
			t.Errorf("忘记模式预期 isCorrect 为 false，实际为 true")
		}
		if !resp.IsInWrongBook {
			t.Errorf("遗忘题目必须进入错题本强化！IsInWrongBook 应为 true")
		}
	})
}

// dueState 构造一条“已到期待复习”的学习状态；SRS 快捷判定只对到期题生效。
func dueState(userID, questionID int64) *models.UserQuestionState {
	past := time.Now().Add(-time.Hour)
	return &models.UserQuestionState{
		UserID:       userID,
		QuestionID:   questionID,
		EaseFactor:   2.5,
		IntervalDays: 3,
		NextReviewAt: &past,
	}
}

// 未到期（或无记录）的题不得使用 SRS_REVIEW 快捷判定刷正确率，必须按真实答案评测。
func TestSubmitAnswer_SRSShortcutRejectedWhenNotDue(t *testing.T) {
	q := &models.Question{ID: 101, Type: "single_choice", Answer: "B", Title: "OSPF 属于哪种协议？"}
	eval := evaluator.NewRegistry()
	future := time.Now().Add(48 * time.Hour)

	for name, st := range map[string]*models.UserQuestionState{
		"无记录": nil,
		"未到期": {UserID: 1, QuestionID: 101, EaseFactor: 2.5, NextReviewAt: &future},
	} {
		quizRepo := &mockQuizRepo{state: st}
		svc := service.NewDefaultQuizService(&mockQuestionRepo{question: q}, quizRepo, eval)
		resp, err := svc.SubmitAnswer(context.Background(), 1, models.SubmitAnswerReq{
			QuestionID: 101, UserAnswer: "SRS_REVIEW", Mode: "srs", Rating: 3,
		})
		if err != nil {
			t.Fatalf("%s: %v", name, err)
		}
		if resp.IsCorrect {
			t.Errorf("%s: 不应通过 SRS_REVIEW 快捷判定为正确", name)
		}
	}
}

func TestSubmitAnswer_PersistsLastAnswerAndSkipsSRSSentinel(t *testing.T) {
	q := &models.Question{ID: 202, Type: "single_choice", Answer: "C", Title: "VLAN 帧标记协议是？"}
	eval := evaluator.NewRegistry()
	quizRepo := &mockQuizRepo{}
	svc := service.NewDefaultQuizService(&mockQuestionRepo{question: q}, quizRepo, eval)

	resp, err := svc.SubmitAnswer(context.Background(), 1, models.SubmitAnswerReq{
		QuestionID: 202, UserAnswer: "A", Mode: "practice", Rating: 2,
	})
	if err != nil {
		t.Fatalf("SubmitAnswer practice failed: %v", err)
	}
	if resp.LastAnswer != "A" || resp.LastAnsweredAt == nil {
		t.Fatalf("expected LastAnswer='A' and LastAnsweredAt set, got %+v", resp)
	}

	past := time.Now().Add(-time.Hour)
	quizRepo.state.NextReviewAt = &past
	respSRS, err := svc.SubmitAnswer(context.Background(), 1, models.SubmitAnswerReq{
		QuestionID: 202, UserAnswer: "SRS_REVIEW", Mode: "srs", Rating: 3,
	})
	if err != nil {
		t.Fatalf("SubmitAnswer srs failed: %v", err)
	}
	if respSRS.LastAnswer != "A" {
		t.Fatalf("expected SRS_REVIEW to preserve previous LastAnswer='A', got %q", respSRS.LastAnswer)
	}
}

// Regression test for P0 deadlock: 3rd wrong answer invokes stubbornWrongHook which
// re-acquires utils.LockUser(userID) inside memory_repo.UpsertUserMemory.
func TestSubmitAnswer_StubbornWrongHookReLockNoDeadlock(t *testing.T) {
	q := &models.Question{ID: 303, Type: "single_choice", Answer: "B", Title: "OSPF Area 0 是？"}
	eval := evaluator.NewRegistry()
	quizRepo := &mockQuizRepo{
		state: &models.UserQuestionState{
			UserID:     42,
			QuestionID: 303,
			EaseFactor: 2.5,
			WrongCount: 2,
		},
	}
	svc := service.NewDefaultQuizService(&mockQuestionRepo{question: q}, quizRepo, eval)

	hookCalled := false
	svc.SetStubbornWrongHook(func(userID int64, question *models.Question, wrongCount int) {
		unlock := utils.LockUser(userID)
		defer unlock()
		hookCalled = true
	})

	done := make(chan error, 1)
	go func() {
		_, err := svc.SubmitAnswer(context.Background(), 42, models.SubmitAnswerReq{
			QuestionID: 303, UserAnswer: "A", Mode: "practice", Rating: 0,
		})
		done <- err
	}()

	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("SubmitAnswer failed: %v", err)
		}
		if !hookCalled {
			t.Fatalf("expected stubbornWrongHook to be called on 3rd wrong answer")
		}
	case <-time.After(2 * time.Second):
		t.Fatalf("DEADLOCK: SubmitAnswer hung when stubbornWrongHook re-acquired utils.LockUser(userID)")
	}
}
