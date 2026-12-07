package service

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/utils"
)

type QuizService interface {
	SubmitAnswer(ctx context.Context, userID int64, req models.SubmitAnswerReq) (*models.SubmitAnswerResp, error)
	UpdateNote(ctx context.Context, userID int64, req models.UpdateNoteReq) error
	GetWrongBook(ctx context.Context, userID int64, subject string) ([]models.Question, error)
	RemoveWrong(ctx context.Context, userID, questionID int64) error
	GetDueSRS(ctx context.Context, userID int64, subject string) ([]models.Question, error)
}

type DefaultQuizService struct {
	qRepo           repository.QuestionRepository
	quizRepo        repository.QuizRepository
	evaluator       *evaluator.Registry
	onStubbornWrong func(userID int64, q *models.Question, wrongCount int)
	onScoreChanged  func()
}

func NewDefaultQuizService(
	qRepo repository.QuestionRepository,
	quizRepo repository.QuizRepository,
	eval *evaluator.Registry,
) *DefaultQuizService {
	return &DefaultQuizService{
		qRepo:     qRepo,
		quizRepo:  quizRepo,
		evaluator: eval,
	}
}

// SetStubbornWrongHook 注册顽固错题记忆钩子（当同一题累计答错达 3 次时同步沉淀为长期记忆）。
func (s *DefaultQuizService) SetStubbornWrongHook(fn func(userID int64, q *models.Question, wrongCount int)) {
	s.onStubbornWrong = fn
}

// SetLeaderboardInvalidator 注册答题成绩变更回调（用于失效排行榜短期缓存）。
func (s *DefaultQuizService) SetLeaderboardInvalidator(fn func()) {
	s.onScoreChanged = fn
}

func (s *DefaultQuizService) SubmitAnswer(ctx context.Context, userID int64, req models.SubmitAnswerReq) (*models.SubmitAnswerResp, error) {
	unlock := utils.LockUser(userID)
	unlocked := false
	defer func() {
		if !unlocked {
			unlock()
		}
	}()

	q, err := s.qRepo.GetByID(ctx, req.QuestionID)
	if err != nil {
		return nil, fmt.Errorf("题目未找到: %w", err)
	}

	// 0. 先读取用户做题状态 (SRS & 错题本)。仅“查无记录”视为新题；其他数据库错误必须上抛，
	// 否则会用全新状态覆盖真实记录，丢失错题次数。
	now := time.Now()
	state, err := s.quizRepo.GetUserQuestionState(ctx, userID, q.ID)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("读取学习状态失败: %w", err)
	}

	// 1. 评分策略判定（OCP 原则 + 特殊复习模式防坑解耦）
	// 前端在到期复习页面点击“熟悉/秒杀”时，提交的 UserAnswer 为占位字符串 "SRS_REVIEW"，正确性由自评 rating > 0 判定。
	// 防刷：只有该题当前确实“到期待复习”才接受该快捷判定，否则按普通答题走评测引擎，避免不答题刷正确率与排行榜。
	var isCorrect bool
	var evalRes evaluator.EvaluationResult
	srsDue := state != nil && state.NextReviewAt != nil && !state.NextReviewAt.After(now)
	if req.Mode == "srs" && req.UserAnswer == "SRS_REVIEW" && srsDue {
		isCorrect = req.Rating > 0
		evalRes = evaluator.EvaluationResult{
			IsCorrect: isCorrect,
		}
	} else {
		evalRes = s.evaluator.Evaluate(q.Type, req.UserAnswer, q.Answer)
		isCorrect = evalRes.IsCorrect
	}

	// 2. 记录流水日志
	if err := s.quizRepo.LogAnswer(ctx, &models.AnswerLog{
		UserID:     userID,
		QuestionID: q.ID,
		UserAnswer: req.UserAnswer,
		IsCorrect:  isCorrect,
		Mode:       req.Mode,
	}); err != nil {
		return nil, fmt.Errorf("记录答题流水失败: %w", err)
	}

	if state == nil {
		state = &models.UserQuestionState{
			UserID:             userID,
			QuestionID:         q.ID,
			EaseFactor:         2.5,
			IntervalDays:       0,
			WrongCount:         0,
			ConsecutiveCorrect: 0,
			IsInWrongBook:      false,
			MasteryLevel:       0,
		}
	}
	rating := req.Rating
	if rating <= 0 {
		if isCorrect {
			rating = 2
		} else {
			rating = 0
		}
	}

	// 4. 艾宾浩斯记忆遗忘曲线调度 (SRS)
	srsRes := utils.CalculateSRS(
		isCorrect,
		rating,
		state.EaseFactor,
		state.IntervalDays,
		state.ConsecutiveCorrect,
		state.IsInWrongBook,
	)

	state.LastAnsweredAt = &now
	state.LastResult = 0
	if isCorrect {
		state.LastResult = 1
	}
	if req.UserAnswer != "SRS_REVIEW" {
		state.LastAnswer = req.UserAnswer
	}
	if !isCorrect {
		state.WrongCount++
	}
	state.ConsecutiveCorrect = srsRes.ConsecutiveCorrect
	state.IsInWrongBook = srsRes.IsInWrongBook
	state.EaseFactor = srsRes.EaseFactor
	state.IntervalDays = srsRes.IntervalDays
	state.NextReviewAt = &srsRes.NextReviewAt
	state.MasteryLevel = srsRes.MasteryLevel

	if err := s.quizRepo.SaveUserQuestionState(ctx, state); err != nil {
		return nil, fmt.Errorf("保存学习状态失败: %w", err)
	}
	// 先释放用户互斥锁再触发外部回调（onStubbornWrong -> UpsertUserMemory 会再次获取同一 userID 锁，避免同 goroutine 重入死锁）
	unlock()
	unlocked = true
	if !isCorrect && state.WrongCount >= 3 && s.onStubbornWrong != nil {
		s.onStubbornWrong(userID, q, state.WrongCount)
	}
	if s.onScoreChanged != nil {
		s.onScoreChanged()
	}

	return &models.SubmitAnswerResp{
		IsCorrect:          isCorrect,
		CorrectAnswer:      q.Answer,
		Explanation:        q.Explanation,
		ConsecutiveCorrect: state.ConsecutiveCorrect,
		IsInWrongBook:      state.IsInWrongBook,
		WrongCount:         state.WrongCount,
		NextReviewAt:       state.NextReviewAt,
		LastAnsweredAt:     state.LastAnsweredAt,
		LastAnswer:         state.LastAnswer,
		BlankResults:       evalRes.BlankResults,
		TargetBlanks:       evalRes.TargetBlanks,
	}, nil
}

func (s *DefaultQuizService) UpdateNote(ctx context.Context, userID int64, req models.UpdateNoteReq) error {
	return s.quizRepo.UpdateQuestionNote(ctx, userID, req.QuestionID, req.Note)
}

func (s *DefaultQuizService) GetWrongBook(ctx context.Context, userID int64, subject string) ([]models.Question, error) {
	return s.quizRepo.GetWrongBookQuestions(ctx, userID, subject)
}

func (s *DefaultQuizService) RemoveWrong(ctx context.Context, userID, questionID int64) error {
	return s.quizRepo.RemoveFromWrongBook(ctx, userID, questionID)
}

func (s *DefaultQuizService) GetDueSRS(ctx context.Context, userID int64, subject string) ([]models.Question, error) {
	return s.quizRepo.GetDueSRSQuestions(ctx, userID, subject, time.Now())
}
