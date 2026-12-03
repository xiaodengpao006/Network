package repository

import (
	"context"
	"time"

	"rk-quiz/internal/models"
)

// UserRepository 定义用户认证、注册管理与排行榜查询的仓储接口契约。
// 遵循接口隔离原则 (ISP) 与依赖倒置原则 (DIP)。
type UserRepository interface {
	FindByUsername(ctx context.Context, username string) (*models.User, error)
	FindByID(ctx context.Context, id int64) (*models.User, error)
	CreateUser(ctx context.Context, username, passwordHash string) (int64, error)
	UpdatePassword(ctx context.Context, userID int64, newPasswordHash string) error
	GetLeaderboardUsers(ctx context.Context) ([]models.LeaderboardUser, error)
}

// DomainCountInfo 用于聚合分类统计各个知识域的题目总数、错题数与已完成数。
type DomainCountInfo struct {
	Name       string `json:"name"`
	Total      int    `json:"total"`
	WrongCount int    `json:"wrong_count"`
	DoneCount  int    `json:"done_count"`
}

// SubjectCategoryInfo 组织科目的知识域分类树状结构数据。
type SubjectCategoryInfo struct {
	Subject string            `json:"subject"`
	Domains []DomainCountInfo `json:"domains"`
}

// QuestionFilter 封装题库列表筛选条件。
type QuestionFilter struct {
	Subject    string
	Domain     string
	Difficulty int
	Order      string // 排序方式："default"（默认）、"diff_asc"（难度升序）、"diff_desc"（难度降序）
	Mode       string // 学习模式："all"（全部）、"wrong"（仅错题）、"srs_due"（艾宾浩斯到期）、"unlearned"（未学）
	Keyword    string
	IncludeAll bool
	Limit      int // 分页安全限制条数（防止几万道题一次性拉爆内存与带宽）
	Offset     int // 分页偏移量
}

// QuestionRepository 定义题库增删改查、知识域分类与断点续练进度的仓储接口契约。
type QuestionRepository interface {
	GetByID(ctx context.Context, id int64) (*models.Question, error)
	ListQuestions(ctx context.Context, userID int64, filter QuestionFilter) ([]models.Question, error)
	GetCategories(ctx context.Context, userID int64, includeAll bool) ([]SubjectCategoryInfo, error)
	CreateQuestion(ctx context.Context, q *models.Question) (int64, error)
	UpdateQuestion(ctx context.Context, q *models.Question) error
	DeleteQuestion(ctx context.Context, id int64) error
	BatchImport(ctx context.Context, questions []models.Question) (inserted int, updated int, skipped int, err error)
	SaveStudyProgress(ctx context.Context, progress *models.StudyProgress) error
	GetStudyProgress(ctx context.Context, userID int64, subject, domain string) (*models.StudyProgress, error)
}

// QuizRepository 定义答题流水日志、题目复习状态、错题本与艾宾浩斯记忆排期的仓储接口契约。
type QuizRepository interface {
	LogAnswer(ctx context.Context, log *models.AnswerLog) error
	GetUserQuestionState(ctx context.Context, userID, questionID int64) (*models.UserQuestionState, error)
	SaveUserQuestionState(ctx context.Context, state *models.UserQuestionState) error
	UpdateQuestionNote(ctx context.Context, userID, questionID int64, note string) error
	GetWrongBookQuestions(ctx context.Context, userID int64, subject string) ([]models.Question, error)
	RemoveFromWrongBook(ctx context.Context, userID, questionID int64) error
	GetDueSRSQuestions(ctx context.Context, userID int64, subject string, before time.Time) ([]models.Question, error)
}

// BatchQuestionReader 为模考交卷等高频批量点查场景提供可选扩展接口，避免 N+1 查询
type BatchQuestionReader interface {
	GetByIDs(ctx context.Context, ids []int64) (map[int64]*models.Question, error)
}

// BatchQuizSubmissionWriter 为模考交卷提供可选的单事务批量落库扩展接口，保障 75 题原子写入与高性能
type BatchQuizSubmissionWriter interface {
	GetUserQuestionStatesByIDs(ctx context.Context, userID int64, questionIDs []int64) (map[int64]*models.UserQuestionState, error)
	SaveExamBatchTx(ctx context.Context, logs []*models.AnswerLog, states []*models.UserQuestionState) error
}

// AtomicExamSubmissionWriter 将答卷流水、状态更新与成绩归档合并在同一个 SQLite 事务中，杜绝半提交和重试双倍记分
type AtomicExamSubmissionWriter interface {
	SaveExamSubmissionTx(ctx context.Context, logs []*models.AnswerLog, states []*models.UserQuestionState, record *models.ExamRecord) (int64, error)
}

// ExamRepository 定义全真模拟考场组卷、成绩归档与模考历史记录的仓储接口契约。
type ExamRepository interface {
	GetRandomQuestionsBySubject(ctx context.Context, subject string, limit int) ([]models.Question, error)
	GetStratifiedQuestionsBySubject(ctx context.Context, subject string) ([]models.Question, error)
	SaveExamRecord(ctx context.Context, record *models.ExamRecord) (int64, error)
	GetExamHistory(ctx context.Context, userID int64) ([]models.ExamRecord, error)
}

// ExamSessionStore 为进行中的模拟考场提供服务端持久化契约，防止服务重启导致交卷失败并支持跨端续考。
type ExamSessionStore interface {
	SaveExamSession(ctx context.Context, session *models.ExamSession) error
	GetActiveExamSession(ctx context.Context, userID int64) (*models.ExamSession, error)
	TakeExamSession(ctx context.Context, userID int64, paperID string) (*models.ExamSession, error)
	RestoreExamSession(ctx context.Context, userID int64, paperID string) error
	UpdateExamSessionDraft(ctx context.Context, userID int64, paperID string, draft models.ExamSessionDraftReq) error
	DiscardActiveExamSessions(ctx context.Context, userID int64) error
}

// SubjectRepository 定义备考科目配置与动态倒计时设置的仓储接口契约。
type SubjectRepository interface {
	GetSubjects(ctx context.Context) ([]models.SubjectConfig, error)
	ToggleSubject(ctx context.Context, name string, isActive bool) error
	UpdateExamDate(ctx context.Context, name string, examDate string) error
}

// StatsRepository 定义学习看板多维数据分析、连续打卡天数与图表计算的仓储接口契约。
type StatsRepository interface {
	GetTodayAnsweredCount(ctx context.Context, userID int64, subject string) (int, error)
	GetTotalAnsweredStats(ctx context.Context, userID int64, subject string) (total int, correct int, err error)
	GetWrongBookCount(ctx context.Context, userID int64, subject string) (int, error)
	GetTotalQuestionsInBank(ctx context.Context, subject string) (int, error)
	GetDueReviewsCount(ctx context.Context, userID int64, before time.Time, subject string) (int, error)
	GetDistinctAnswerDays(ctx context.Context, userID int64, limit int) ([]string, error)
	GetDomainAccuracyStats(ctx context.Context, userID int64, subject string) ([]models.DomainStat, error)
	GetTodayDailyCheckin(ctx context.Context, userID int64, dateStr string) (*models.DailyCheckinResp, error)
	UpsertTodayDailyCheckin(ctx context.Context, userID int64, dateStr string, flashcardCount *int, labDone *bool) (*models.DailyCheckinResp, error)
}

// DashboardAggregate 聚合看板核心统计指标，减少 MaxOpenConns(1) 下的往返 SQL 查询次数。
type DashboardAggregate struct {
	TodayAnswered   int
	TotalAnswered   int
	CorrectCount    int
	WrongBookCount  int
	DueReviewsCount int
	TotalInBank     int
}

// DashboardStatsBatchReader 为学习看板提供可选的批量聚合查询扩展接口。
type DashboardStatsBatchReader interface {
	GetDashboardAggregate(ctx context.Context, userID int64, before time.Time, subject string) (*DashboardAggregate, error)
}

// KnowledgeRepository 定义网络工程师核心知识导图与要点精讲的仓储接口契约。
type KnowledgeRepository interface {
	GetArticles(ctx context.Context) ([]models.KnowledgeArticle, error)
	GetEnglishTerms(ctx context.Context) ([]models.EnglishTerm, error)
}

// CaseRepository 提供软考网络工程师下午案例分析综合题库与判分引擎接口契约。
type CaseRepository interface {
	ListCases(ctx context.Context) ([]models.AfternoonCase, error)
	GetCaseByID(ctx context.Context, id string) (*models.AfternoonCase, error)
	EvaluateCase(ctx context.Context, userID int64, req models.CaseSubmitReq) (*models.CaseSubmitResp, error)
	CheckCaseSubQuestion(ctx context.Context, req models.CaseCheckSubQReq) (*models.CaseCheckSubQResp, error)
	GetCaseHistory(ctx context.Context, userID int64) ([]models.CaseRecord, error)
	BatchImportCases(ctx context.Context, cases []models.AfternoonCase) (int, error)
	ListCasePapers(ctx context.Context) ([]models.CasePaperSet, error)
	EvaluateCasePaper(ctx context.Context, userID int64, req models.CasePaperSubmitReq) (*models.CasePaperSubmitResp, error)
	GetCasePaperHistory(ctx context.Context, userID int64) ([]models.CasePaperRecord, error)
	GetAfternoonReadiness(ctx context.Context, userID int64) (*models.AfternoonReadinessResp, error)
}

// SettingRepository 定义系统键值对持久化设置的仓储接口契约。
type SettingRepository interface {
	GetSetting(ctx context.Context, key, fallback string) string
	SetSetting(ctx context.Context, key, value string) error
}

// LabRepository 提供软考网络工程师下午案例实操题场景数据的仓储接口契约。
type LabRepository interface {
	ListScenarios(ctx context.Context) ([]models.LabScenario, error)
	GetScenarioByID(ctx context.Context, id string) (*models.LabScenario, error)
}

// MemoryRepository 定义 AI 分层记忆（会话持久化、长期学习者记忆、诊断报告快照）与跨端 KV 状态同步契约。
type MemoryRepository interface {
	GetConversationMessages(ctx context.Context, userID int64, scope, targetID string, limit int) ([]models.AIConversationMessage, error)
	AppendConversationTurn(ctx context.Context, userID int64, scope, targetID, title, promptType, userText, assistantText string) error
	ClearConversation(ctx context.Context, userID int64, scope, targetID string) error

	ListUserMemories(ctx context.Context, userID int64, limit int) ([]models.UserMemory, error)
	GetRelevantMemories(ctx context.Context, userID int64, domain string, limit int) ([]models.UserMemory, error)
	UpsertUserMemory(ctx context.Context, mem *models.UserMemory) (*models.UserMemory, error)
	DeleteUserMemory(ctx context.Context, userID, memoryID int64) error
	ClearUserMemories(ctx context.Context, userID int64) error

	SaveAIReport(ctx context.Context, report *models.AIReportSnapshot) (int64, error)
	ListAIReports(ctx context.Context, userID int64, reportType string, limit int) ([]models.AIReportSnapshot, error)
	DeleteAIReport(ctx context.Context, userID, reportID int64) error

	GetAllUserKVStates(ctx context.Context, userID int64) (map[string]string, error)
	SetUserKVState(ctx context.Context, userID int64, key, valueJSON string) error
	DeleteUserKVState(ctx context.Context, userID int64, key string) error
}
