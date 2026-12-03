package service_test

import (
	"context"
	"fmt"
	"testing"

	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
)

type mockExamRepo struct {
	repository.ExamRepository
	savedRecord         *models.ExamRecord
	stratifiedQuestions []models.Question
}

func (m *mockExamRepo) GetStratifiedQuestionsBySubject(ctx context.Context, subject string) ([]models.Question, error) {
	return m.stratifiedQuestions, nil
}

func (m *mockExamRepo) SaveExamRecord(ctx context.Context, record *models.ExamRecord) (int64, error) {
	m.savedRecord = record
	return 1, nil
}

type mockBatchQuestionRepo struct {
	repository.QuestionRepository
	questions map[int64]*models.Question
}

func (m *mockBatchQuestionRepo) GetByID(ctx context.Context, id int64) (*models.Question, error) {
	if q, ok := m.questions[id]; ok {
		return q, nil
	}
	return nil, fmt.Errorf("not found")
}

type mockMultiQuizRepo struct {
	repository.QuizRepository
	states map[int64]*models.UserQuestionState
	logs   []*models.AnswerLog
}

func (m *mockMultiQuizRepo) LogAnswer(ctx context.Context, log *models.AnswerLog) error {
	m.logs = append(m.logs, log)
	return nil
}

func (m *mockMultiQuizRepo) GetUserQuestionState(ctx context.Context, userID, questionID int64) (*models.UserQuestionState, error) {
	return m.states[questionID], nil
}

func (m *mockMultiQuizRepo) SaveUserQuestionState(ctx context.Context, state *models.UserQuestionState) error {
	m.states[state.QuestionID] = state
	return nil
}

func build75Questions() (map[int64]*models.Question, []int64) {
	qs := make(map[int64]*models.Question, 75)
	ids := make([]int64, 0, 75)
	for i := int64(1); i <= 75; i++ {
		qs[i] = &models.Question{
			ID:          i,
			Subject:     "软考网络工程师",
			Domain:      "计算机网络基础",
			Type:        "single",
			Title:       fmt.Sprintf("模拟题 %d", i),
			Options:     []string{"A. 选项1", "B. 选项2", "C. 选项3", "D. 选项4"},
			Answer:      "B",
			Explanation: "标准解析",
		}
		ids = append(ids, i)
	}
	return qs, ids
}

func TestSubmitExam_UnansweredMustCountAsWrongAndFail(t *testing.T) {
	qs, ids := build75Questions()
	examRepo := &mockExamRepo{}
	qRepo := &mockBatchQuestionRepo{questions: qs}
	quizRepo := &mockMultiQuizRepo{states: make(map[int64]*models.UserQuestionState)}
	svc := service.NewDefaultExamService(examRepo, qRepo, quizRepo, evaluator.NewRegistry())

	// 75 题只答了前 10 题且全对，其余 65 题未作答
	answers := make(map[int64]string)
	for i := int64(1); i <= 10; i++ {
		answers[i] = "B"
	}

	resp, err := svc.SubmitExam(context.Background(), 1, models.ExamSubmitReq{
		Answers:         answers,
		QuestionIDs:     ids,
		DurationSeconds: 600,
	})
	if err != nil {
		t.Fatalf("SubmitExam returned error: %v", err)
	}
	if resp.Total != 75 {
		t.Fatalf("expected total 75, got %d", resp.Total)
	}
	if resp.Score != 10 || resp.CorrectCount != 10 {
		t.Fatalf("expected score=10 correct=10, got score=%d correct=%d", resp.Score, resp.CorrectCount)
	}
	if resp.UnansweredCount != 65 || resp.WrongCount != 65 {
		t.Fatalf("expected unanswered=65 wrong=65, got unanswered=%d wrong=%d", resp.UnansweredCount, resp.WrongCount)
	}
	if resp.IsPass {
		t.Fatalf("expected IsPass=false for 10/75, got true")
	}
	if len(resp.ReviewItems) != 75 {
		t.Fatalf("expected 75 review items, got %d", len(resp.ReviewItems))
	}
	if resp.ReviewItems[0].Index != 1 || !resp.ReviewItems[0].IsCorrect || !resp.ReviewItems[0].IsAnswered {
		t.Errorf("unexpected item 1 review state: %+v", resp.ReviewItems[0])
	}
	if resp.ReviewItems[10].Index != 11 || resp.ReviewItems[10].IsCorrect || resp.ReviewItems[10].IsAnswered {
		t.Errorf("unexpected item 11 review state (unanswered): %+v", resp.ReviewItems[10])
	}
	// 未答的第 11 题必须进入错题本
	st11 := quizRepo.states[11]
	if st11 == nil || !st11.IsInWrongBook {
		t.Errorf("expected unanswered question 11 to be added to wrong book, state=%+v", st11)
	}
}

func TestSubmitExam_PassAt45AndLegacyCannotCheat(t *testing.T) {
	qs, ids := build75Questions()

	t.Run("75题答对45题达标及格", func(t *testing.T) {
		examRepo := &mockExamRepo{}
		qRepo := &mockBatchQuestionRepo{questions: qs}
		quizRepo := &mockMultiQuizRepo{states: make(map[int64]*models.UserQuestionState)}
		svc := service.NewDefaultExamService(examRepo, qRepo, quizRepo, evaluator.NewRegistry())

		answers := make(map[int64]string)
		for i := int64(1); i <= 45; i++ {
			answers[i] = "B"
		}
		for i := int64(46); i <= 75; i++ {
			answers[i] = "A"
		}

		resp, err := svc.SubmitExam(context.Background(), 1, models.ExamSubmitReq{
			Answers:         answers,
			QuestionIDs:     ids,
			DurationSeconds: 5400,
		})
		if err != nil {
			t.Fatalf("SubmitExam error: %v", err)
		}
		if !resp.IsPass || resp.Score != 45 || resp.UnansweredCount != 0 {
			t.Fatalf("expected pass with 45/75, got pass=%v score=%d unanswered=%d", resp.IsPass, resp.Score, resp.UnansweredCount)
		}
	})

	t.Run("兼容旧客户端不传question_ids时只答10题全对不得误判及格", func(t *testing.T) {
		examRepo := &mockExamRepo{}
		qRepo := &mockBatchQuestionRepo{questions: qs}
		quizRepo := &mockMultiQuizRepo{states: make(map[int64]*models.UserQuestionState)}
		svc := service.NewDefaultExamService(examRepo, qRepo, quizRepo, evaluator.NewRegistry())

		answers := make(map[int64]string)
		for i := int64(1); i <= 10; i++ {
			answers[i] = "B"
		}
		resp, err := svc.SubmitExam(context.Background(), 1, models.ExamSubmitReq{
			Answers:         answers,
			DurationSeconds: -120,
		})
		if err != nil {
			t.Fatalf("SubmitExam error: %v", err)
		}
		if resp.IsPass || resp.Total != 75 {
			t.Fatalf("expected legacy 10-answer submit to fail out of 75, got pass=%v total=%d", resp.IsPass, resp.Total)
		}
		if resp.DurationSeconds != 0 {
			t.Fatalf("expected negative DurationSeconds clamped to 0, got %d", resp.DurationSeconds)
		}
	})
}

func TestGenerateExam_DynamicPassLineForSmallerBanks(t *testing.T) {
	makeQs := func(n int) []models.Question {
		out := make([]models.Question, 0, n)
		for i := 1; i <= n; i++ {
			out = append(out, models.Question{
				ID:      int64(i),
				Subject: "信息安全工程师",
				Domain:  "密码学基础与应用",
				Type:    "single",
				Title:   fmt.Sprintf("题 %d", i),
				Options: []string{"A", "B", "C", "D"},
				Answer:  "A",
			})
		}
		return out
	}

	t.Run("题库不足75题时按60%向上取整计算pass_line", func(t *testing.T) {
		examRepo := &mockExamRepo{stratifiedQuestions: makeQs(16)}
		svc := service.NewDefaultExamService(examRepo, nil, nil, evaluator.NewRegistry())
		res, err := svc.GenerateExam(context.Background(), "信息安全工程师")
		if err != nil {
			t.Fatalf("GenerateExam error: %v", err)
		}
		if got := res["pass_line"]; got != 10 {
			t.Fatalf("expected pass_line 10 for 16 questions (ceil(9.6)), got %v", got)
		}
		if got := res["total_questions"]; got != 16 {
			t.Fatalf("expected total_questions 16, got %v", got)
		}
	})

	t.Run("标准75题卷pass_line为45", func(t *testing.T) {
		examRepo := &mockExamRepo{stratifiedQuestions: makeQs(75)}
		svc := service.NewDefaultExamService(examRepo, nil, nil, evaluator.NewRegistry())
		res, err := svc.GenerateExam(context.Background(), "软考网络工程师")
		if err != nil {
			t.Fatalf("GenerateExam error: %v", err)
		}
		if got := res["pass_line"]; got != 45 {
			t.Fatalf("expected pass_line 45 for 75 questions, got %v", got)
		}
	})
}
