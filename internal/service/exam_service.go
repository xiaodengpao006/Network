package service

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"sort"
	"strings"
	"time"

	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/utils"
)

type ExamService interface {
	GenerateExam(ctx context.Context, subject string) (map[string]interface{}, error)
	SubmitExam(ctx context.Context, userID int64, req models.ExamSubmitReq) (*models.ExamResultResp, error)
	GetExamHistory(ctx context.Context, userID int64) ([]models.ExamRecord, error)
}

// ExamSessionService 为考试会话持久化提供可选扩展接口（服务端存卷 + 跨端草稿恢复）。
type ExamSessionService interface {
	HasSessionStore() bool
	SaveExamSession(ctx context.Context, session *models.ExamSession) error
	GetActiveExamSession(ctx context.Context, userID int64) (*models.ExamSession, []models.Question, error)
	TakeExamSession(ctx context.Context, userID int64, paperID string) (*models.ExamSession, error)
	RestoreExamSession(ctx context.Context, userID int64, paperID string) error
	UpdateExamSessionDraft(ctx context.Context, userID int64, paperID string, draft models.ExamSessionDraftReq) error
	DiscardActiveExamSessions(ctx context.Context, userID int64) error
}

type DefaultExamService struct {
	examRepo       repository.ExamRepository
	qRepo          repository.QuestionRepository
	quizRepo       repository.QuizRepository
	evaluator      *evaluator.Registry
	onScoreChanged func()
}

// SetLeaderboardInvalidator 注册模考交卷成绩变更回调（用于失效排行榜短期缓存）。
func (s *DefaultExamService) SetLeaderboardInvalidator(fn func()) {
	s.onScoreChanged = fn
}

func NewDefaultExamService(
	examRepo repository.ExamRepository,
	qRepo repository.QuestionRepository,
	quizRepo repository.QuizRepository,
	eval *evaluator.Registry,
) *DefaultExamService {
	return &DefaultExamService{
		examRepo:  examRepo,
		qRepo:     qRepo,
		quizRepo:  quizRepo,
		evaluator: eval,
	}
}

func (s *DefaultExamService) GenerateExam(ctx context.Context, subject string) (map[string]interface{}, error) {
	questions, err := s.examRepo.GetStratifiedQuestionsBySubject(ctx, subject)
	if err != nil || len(questions) == 0 {
		questions, err = s.examRepo.GetRandomQuestionsBySubject(ctx, subject, 75)
		if err != nil {
			return nil, fmt.Errorf("生成试卷失败: %w", err)
		}
	}

	// 考前严格隐藏正确答案与解析！
	safeQuestions := make([]models.Question, len(questions))
	for i, q := range questions {
		safeQ := q
		safeQ.Answer = ""
		safeQ.Explanation = ""
		safeQuestions[i] = safeQ
	}

	passLine := 45
	if len(safeQuestions) > 0 && len(safeQuestions) < 75 {
		passLine = int(math.Ceil(float64(len(safeQuestions)) * 0.6))
	}

	return map[string]interface{}{
		"subject":              subject,
		"exam_title":           fmt.Sprintf("%s · %d 全国软考官方机考连考全景仿真卷", subject, time.Now().Year()),
		"total_questions":      len(safeQuestions),
		"standard_total":       75,
		"pass_line":            passLine,
		"duration_minutes":     120, // 上午综合知识机考 120 分钟倒计时上限
		"total_linked_minutes": 240, // 机考连考总时长 240 分钟
		"min_advance_minutes":  90,  // 官方机考锁定：开考满 90 分钟方允许交卷进入下午案例
		"questions":            safeQuestions,
		"is_stratified":        true,
		"disable_calculator":   true, // 模考严禁辅助计算器，真实模拟考场环境
	}, nil
}

func (s *DefaultExamService) SubmitExam(ctx context.Context, userID int64, req models.ExamSubmitReq) (*models.ExamResultResp, error) {
	if userID > 0 {
		defer utils.LockUser(userID)()
	}

	// 优先按前端下发的完整试卷题号列表 question_ids 逐题判分（确保未作答题一律判错且纳入错题本，杜绝“只答1题也能及格”漏洞）
	var qIDs []int64
	seen := make(map[int64]bool)
	hasFullPaperIDs := len(req.QuestionIDs) > 0
	if hasFullPaperIDs {
		for _, id := range req.QuestionIDs {
			if id > 0 && !seen[id] {
				seen[id] = true
				qIDs = append(qIDs, id)
			}
		}
	} else {
		for id := range req.Answers {
			if id > 0 && !seen[id] {
				seen[id] = true
				qIDs = append(qIDs, id)
			}
		}
		sort.Slice(qIDs, func(i, j int) bool { return qIDs[i] < qIDs[j] })
	}

	if len(qIDs) == 0 {
		return nil, fmt.Errorf("试卷内容为空，请先开始考试后再交卷")
	}

	durationSeconds := req.DurationSeconds
	if durationSeconds < 0 {
		durationSeconds = 0
	}

	// 批量点查题目，消除 75 次 N+1 查询
	var questionsMap map[int64]*models.Question
	if batchReader, ok := s.qRepo.(repository.BatchQuestionReader); ok {
		loaded, err := batchReader.GetByIDs(ctx, qIDs)
		if err != nil {
			return nil, fmt.Errorf("读取试卷题目失败: %w", err)
		}
		questionsMap = loaded
	}

	// 批量预加载用户既有 SRS 状态
	var existingStates map[int64]*models.UserQuestionState
	atomicWriter, supportsAtomicWrite := s.quizRepo.(repository.AtomicExamSubmissionWriter)
	batchWriter, supportsBatchWrite := s.quizRepo.(repository.BatchQuizSubmissionWriter)
	if supportsBatchWrite && userID > 0 {
		loadedStates, err := batchWriter.GetUserQuestionStatesByIDs(ctx, userID, qIDs)
		if err != nil {
			return nil, fmt.Errorf("读取答题状态失败: %w", err)
		}
		existingStates = loadedStates
	}

	score := 0
	correctCount := 0
	wrongCount := 0
	unansweredCount := 0
	domainStatsMap := make(map[string]*models.DomainStat)
	var wrongQuestions []models.Question
	var reviewItems []models.ExamReviewItem
	type detailItem struct {
		QuestionID int64  `json:"question_id"`
		UserAnswer string `json:"user_answer"`
		IsCorrect  bool   `json:"is_correct"`
		IsAnswered bool   `json:"is_answered"`
	}
	var details []detailItem
	var pendingLogs []*models.AnswerLog
	var pendingStates []*models.UserQuestionState

	for _, qID := range qIDs {
		var q *models.Question
		if questionsMap != nil {
			q = questionsMap[qID]
		} else {
			loadedQ, err := s.qRepo.GetByID(ctx, qID)
			if err == nil {
				q = loadedQ
			}
		}
		if q == nil {
			continue
		}

		userAns := strings.TrimSpace(req.Answers[qID])
		isAnswered := userAns != ""
		isCorrect := false
		if isAnswered {
			evalRes := s.evaluator.Evaluate(q.Type, userAns, q.Answer)
			isCorrect = evalRes.IsCorrect
		} else {
			unansweredCount++
		}

		if _, exists := domainStatsMap[q.Domain]; !exists {
			domainStatsMap[q.Domain] = &models.DomainStat{Domain: q.Domain}
		}
		domainStatsMap[q.Domain].Total++

		if isCorrect {
			score++
			correctCount++
			domainStatsMap[q.Domain].Correct++
		} else {
			wrongCount++
			wrongQuestions = append(wrongQuestions, *q)
		}

		reviewItems = append(reviewItems, models.ExamReviewItem{
			Index:      len(reviewItems) + 1,
			Question:   *q,
			UserAnswer: userAns,
			IsCorrect:  isCorrect,
			IsAnswered: isAnswered,
		})

		answerLog := &models.AnswerLog{
			UserID:     userID,
			QuestionID: q.ID,
			UserAnswer: userAns,
			IsCorrect:  isCorrect,
			Mode:       "exam",
		}
		// 未作答的题仍计入错题本与 SRS，但不写答题流水，避免交白卷拉低正确率并刷出“今日已学习”假打卡
		if isAnswered {
			if supportsBatchWrite || supportsAtomicWrite {
				pendingLogs = append(pendingLogs, answerLog)
			} else if err := s.quizRepo.LogAnswer(ctx, answerLog); err != nil {
				return nil, fmt.Errorf("记录模考答题流水失败: %w", err)
			}
		}

		// 【核心架构修复 · 模考错题闭环与艾宾浩斯复习调度】
		// 模考交卷不仅记录考试流水，必须同步将做错及未答的题收入错题本并排入 SRS 遗忘曲线复习队列
		if userID > 0 {
			now := time.Now()
			var state *models.UserQuestionState
			if existingStates != nil {
				state = existingStates[q.ID]
			} else {
				loadedState, err := s.quizRepo.GetUserQuestionState(ctx, userID, q.ID)
				if err == nil {
					state = loadedState
				}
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

			rating := 0
			if isCorrect {
				rating = 2
			}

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
			} else {
				state.WrongCount++
			}
			if isAnswered {
				state.LastAnswer = userAns
			}
			state.ConsecutiveCorrect = srsRes.ConsecutiveCorrect
			state.IsInWrongBook = srsRes.IsInWrongBook
			state.EaseFactor = srsRes.EaseFactor
			state.IntervalDays = srsRes.IntervalDays
			state.NextReviewAt = &srsRes.NextReviewAt
			state.MasteryLevel = srsRes.MasteryLevel

			if supportsBatchWrite || supportsAtomicWrite {
				pendingStates = append(pendingStates, state)
			} else if err := s.quizRepo.SaveUserQuestionState(ctx, state); err != nil {
				return nil, fmt.Errorf("保存模考复习状态失败: %w", err)
			}
		}

		details = append(details, detailItem{
			QuestionID: q.ID,
			UserAnswer: userAns,
			IsCorrect:  isCorrect,
			IsAnswered: isAnswered,
		})
	}

	totalQuestions := len(reviewItems)
	if totalQuestions == 0 {
		return nil, fmt.Errorf("未找到有效模考试题，请重新生成试卷")
	}

	var domainStatsList []models.DomainStat
	for _, st := range domainStatsMap {
		if st.Total > 0 {
			st.Accuracy = float64(st.Correct) / float64(st.Total) * 100
		}
		domainStatsList = append(domainStatsList, *st)
	}
	sort.Slice(domainStatsList, func(i, j int) bool {
		return domainStatsList[i].Domain < domainStatsList[j].Domain
	})

	// 【严密及格线判定】
	// 1. 携带完整试卷 question_ids 时：标准 75 题卷满 45 分及格；若某小科目总题量不足 75 题，按整卷 60% 及格。
	// 2. 兼容旧版未传 question_ids 的请求：按标准 75 题满 45 分硬线判定，防止只做几题就误判及格！
	effectiveTotal := totalQuestions
	isPass := false
	if hasFullPaperIDs {
		if totalQuestions >= 75 {
			isPass = (score >= 45)
		} else {
			isPass = (score*100 >= totalQuestions*60)
		}
	} else {
		if effectiveTotal < 75 {
			effectiveTotal = 75
		}
		isPass = (score >= 45)
	}
	detailsBytes, _ := json.Marshal(details)

	examSubject := strings.TrimSpace(req.Subject)
	if examSubject == "" && len(reviewItems) > 0 {
		examSubject = strings.TrimSpace(reviewItems[0].Question.Subject)
	}
	if examSubject == "" {
		examSubject = "软考网络工程师"
	}

	examRecord := &models.ExamRecord{
		UserID:          userID,
		Subject:         examSubject,
		Score:           score,
		TotalQuestions:  effectiveTotal,
		CorrectCount:    correctCount,
		WrongCount:      wrongCount,
		DurationSeconds: durationSeconds,
		IsPass:          isPass,
		DetailsJSON:     string(detailsBytes),
	}

	var recID int64
	if supportsAtomicWrite {
		var err error
		recID, err = atomicWriter.SaveExamSubmissionTx(ctx, pendingLogs, pendingStates, examRecord)
		if err != nil {
			return nil, fmt.Errorf("原子保存模考记录事务失败: %w", err)
		}
	} else {
		if supportsBatchWrite {
			if err := batchWriter.SaveExamBatchTx(ctx, pendingLogs, pendingStates); err != nil {
				return nil, fmt.Errorf("批量保存模考记录事务失败: %w", err)
			}
		}
		var err error
		recID, err = s.examRepo.SaveExamRecord(ctx, examRecord)
		if err != nil {
			return nil, fmt.Errorf("保存交卷记录失败: %w", err)
		}
	}
	if s.onScoreChanged != nil {
		s.onScoreChanged()
	}

	if wrongQuestions == nil {
		wrongQuestions = []models.Question{}
	}
	if reviewItems == nil {
		reviewItems = []models.ExamReviewItem{}
	}

	return &models.ExamResultResp{
		RecordID:        recID,
		Score:           score,
		Total:           effectiveTotal,
		IsPass:          isPass,
		CorrectCount:    correctCount,
		WrongCount:      wrongCount,
		UnansweredCount: unansweredCount,
		DurationSeconds: durationSeconds,
		DomainStats:     domainStatsList,
		WrongQuestions:  wrongQuestions,
		ReviewItems:     reviewItems,
	}, nil
}

func (s *DefaultExamService) GetExamHistory(ctx context.Context, userID int64) ([]models.ExamRecord, error) {
	return s.examRepo.GetExamHistory(ctx, userID)
}

func (s *DefaultExamService) HasSessionStore() bool {
	_, ok := s.examRepo.(repository.ExamSessionStore)
	return ok
}

func (s *DefaultExamService) SaveExamSession(ctx context.Context, session *models.ExamSession) error {
	store, ok := s.examRepo.(repository.ExamSessionStore)
	if !ok {
		return fmt.Errorf("exam session store unsupported")
	}
	return store.SaveExamSession(ctx, session)
}

func (s *DefaultExamService) GetActiveExamSession(ctx context.Context, userID int64) (*models.ExamSession, []models.Question, error) {
	store, ok := s.examRepo.(repository.ExamSessionStore)
	if !ok {
		return nil, nil, fmt.Errorf("exam session store unsupported")
	}
	sess, err := store.GetActiveExamSession(ctx, userID)
	if err != nil || sess == nil {
		return nil, nil, err
	}
	var qMap map[int64]*models.Question
	if batchReader, ok := s.qRepo.(repository.BatchQuestionReader); ok {
		qMap, _ = batchReader.GetByIDs(ctx, sess.QuestionIDs)
	}
	safeQuestions := make([]models.Question, 0, len(sess.QuestionIDs))
	for _, id := range sess.QuestionIDs {
		var q *models.Question
		if qMap != nil {
			q = qMap[id]
		} else {
			q, _ = s.qRepo.GetByID(ctx, id)
		}
		if q != nil {
			safeQ := *q
			safeQ.Answer = ""
			safeQ.Explanation = ""
			safeQuestions = append(safeQuestions, safeQ)
		}
	}
	return sess, safeQuestions, nil
}

func (s *DefaultExamService) TakeExamSession(ctx context.Context, userID int64, paperID string) (*models.ExamSession, error) {
	store, ok := s.examRepo.(repository.ExamSessionStore)
	if !ok {
		return nil, fmt.Errorf("exam session store unsupported")
	}
	return store.TakeExamSession(ctx, userID, paperID)
}

func (s *DefaultExamService) RestoreExamSession(ctx context.Context, userID int64, paperID string) error {
	store, ok := s.examRepo.(repository.ExamSessionStore)
	if !ok {
		return fmt.Errorf("exam session store unsupported")
	}
	return store.RestoreExamSession(ctx, userID, paperID)
}

func (s *DefaultExamService) UpdateExamSessionDraft(ctx context.Context, userID int64, paperID string, draft models.ExamSessionDraftReq) error {
	store, ok := s.examRepo.(repository.ExamSessionStore)
	if !ok {
		return fmt.Errorf("exam session store unsupported")
	}
	return store.UpdateExamSessionDraft(ctx, userID, paperID, draft)
}

func (s *DefaultExamService) DiscardActiveExamSessions(ctx context.Context, userID int64) error {
	store, ok := s.examRepo.(repository.ExamSessionStore)
	if !ok {
		return fmt.Errorf("exam session store unsupported")
	}
	return store.DiscardActiveExamSessions(ctx, userID)
}
