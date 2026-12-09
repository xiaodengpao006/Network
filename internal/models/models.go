package models

import "time"

// User represents the system user (single-user or multi-user capable)
type User struct {
	ID           int64     `json:"id"`
	Username     string    `json:"username"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"created_at"`
}

// Question represents a quiz or flashcard item
type Question struct {
	ID             int64     `json:"id"`
	Subject        string    `json:"subject"`          // 软考网络工程师 / 英语专项
	Domain         string    `json:"domain"`           // 计算机网络基础 / 路由与交换 / 核心词汇等
	Type           string    `json:"type"`             // single / multiple / spell
	Title          string    `json:"title"`            // 题干 (支持 Markdown 与图片)
	Options        []string  `json:"options"`          // 选项列表
	Answer         string    `json:"answer"`           // 正确答案 (如 "A", "AB", "router")
	Explanation    string    `json:"explanation"`       // 官方详细解析 (包含华为CLI、解题技巧、长难句拆解)
	Difficulty     int       `json:"difficulty"`       // 1 - 5
	WordPhonetic   string    `json:"word_phonetic"`    // 英语音标 (如 "/ˈraʊtər/")
	WordAudioText  string    `json:"word_audio_text"`  // 英语原生发音单词/例句
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`

	// 动态关联的用户专属做题状态 (可选)
	UserState *UserQuestionState `json:"user_state,omitempty"`
}

// UserQuestionState tracks learning and SRS (Spaced Repetition System) state
type UserQuestionState struct {
	ID                 int64      `json:"id"`
	UserID             int64      `json:"user_id"`
	QuestionID         int64      `json:"question_id"`
	WrongCount         int        `json:"wrong_count"`          // 累计做错次数 (>=3 标红为顽固错题)
	ConsecutiveCorrect int        `json:"consecutive_correct"`  // 错题本中连续做对次数 (>=2 自动移出错题本)
	IsInWrongBook      bool       `json:"is_in_wrong_book"`     // 是否还在错题本中
	MasteryLevel       int        `json:"mastery_level"`        // 0:未掌握 1:模糊 2:掌握 3:熟练
	EaseFactor         float64    `json:"ease_factor"`          // SRS 简易度因子 (默认 2.5)
	IntervalDays       float64    `json:"interval_days"`        // 当前复习间隔 (天)
	NextReviewAt       *time.Time `json:"next_review_at"`       // 艾宾浩斯下次复习时间
	LastAnsweredAt     *time.Time `json:"last_answered_at"`
	LastResult         int        `json:"last_result"`          // 1: 正确, 0: 错误
	LastAnswer         string     `json:"last_answer,omitempty"` // 最近一次非占位作答内容
	Note               string     `json:"note"`                 // 个人解题笔记/记忆口诀
}

// StudyProgress keeps track of breakpoint resume per domain
type StudyProgress struct {
	ID             int64     `json:"id"`
	UserID         int64     `json:"user_id"`
	Subject        string    `json:"subject"`
	Domain         string    `json:"domain"`
	LastQuestionID int64     `json:"last_question_id"`
	LastIndex      int       `json:"last_index"`
	TotalCount     int       `json:"total_count"`
	UpdatedAt      time.Time `json:"updated_at"`
}

// AnswerLog stores answer history for analytics
type AnswerLog struct {
	ID         int64     `json:"id"`
	UserID     int64     `json:"user_id"`
	QuestionID int64     `json:"question_id"`
	UserAnswer string    `json:"user_answer"`
	IsCorrect  bool      `json:"is_correct"`
	Mode       string    `json:"mode"` // practice, exam, srs, recite
	CreatedAt  time.Time `json:"created_at"`
}

// ExamRecord stores full mock exam submissions
type ExamRecord struct {
	ID              int64     `json:"id"`
	UserID          int64     `json:"user_id"`
	Subject         string    `json:"subject"`          // 所属备考科目（如 软考网络工程师 / 信息安全工程师）
	Score           int       `json:"score"`            // 满分 75，及格 45
	TotalQuestions  int       `json:"total_questions"`  // 75
	CorrectCount    int       `json:"correct_count"`
	WrongCount      int       `json:"wrong_count"`
	DurationSeconds int       `json:"duration_seconds"` // 耗时秒数
	IsPass          bool      `json:"is_pass"`          // score >= 45
	DetailsJSON     string    `json:"details_json"`     // 答题明细
	CreatedAt       time.Time `json:"created_at"`
}

// --- DTO Request/Response structs ---

type LoginReq struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type LoginResp struct {
	Token             string `json:"token"`
	Username          string `json:"username"`
	IsDefaultPassword bool   `json:"is_default_password"`
}

type ChangePasswordReq struct {
	OldPassword string `json:"old_password" binding:"required"`
	NewPassword string `json:"new_password" binding:"required"`
}

type SubmitAnswerReq struct {
	QuestionID int64  `json:"question_id" binding:"required"`
	UserAnswer string `json:"user_answer" binding:"required"`
	Mode       string `json:"mode"`   // practice, exam, srs, recite, spell
	Rating     int    `json:"rating"` // 0: 做错/重来, 1: 犹豫, 2: 熟练, 3: 秒杀 (用于SRS)
}

type SubmitAnswerResp struct {
	IsCorrect          bool       `json:"is_correct"`
	CorrectAnswer      string     `json:"correct_answer"`
	Explanation        string     `json:"explanation"`
	ConsecutiveCorrect int        `json:"consecutive_correct"`
	IsInWrongBook      bool       `json:"is_in_wrong_book"`
	WrongCount         int        `json:"wrong_count"`
	NextReviewAt       *time.Time `json:"next_review_at,omitempty"`
	LastAnsweredAt     *time.Time `json:"last_answered_at,omitempty"`
	LastAnswer         string     `json:"last_answer,omitempty"`
	BlankResults       []bool     `json:"blank_results,omitempty"`
	TargetBlanks       []string   `json:"target_blanks,omitempty"`
}

type UpdateNoteReq struct {
	QuestionID int64  `json:"question_id" binding:"required"`
	Note       string `json:"note"`
}

type SaveProgressReq struct {
	Subject        string `json:"subject" binding:"required"`
	Domain         string `json:"domain" binding:"required"`
	LastQuestionID int64  `json:"last_question_id"`
	LastIndex      int    `json:"last_index"`
}

type ExamSubmitReq struct {
	Subject         string           `json:"subject,omitempty"`
	Answers         map[int64]string `json:"answers"`
	QuestionIDs     []int64          `json:"question_ids,omitempty"`
	PaperID         string           `json:"paper_id,omitempty"`
	DurationSeconds int              `json:"duration_seconds"`
}

type ExamSession struct {
	ID               string           `json:"paper_id"`
	UserID           int64            `json:"user_id"`
	Subject          string           `json:"subject"`
	QuestionIDs      []int64          `json:"question_ids"`
	DraftAnswers     map[int64]string `json:"answers"`
	FlaggedMap       map[int64]bool   `json:"flagged_map"`
	CurrentIndex     int              `json:"current_index"`
	RemainingSeconds int              `json:"remaining_seconds"`
	ElapsedSeconds   int              `json:"elapsed_seconds"`
	IsLinkedMode     bool             `json:"is_linked_mode"`
	Status           string           `json:"status"`
	UpdatedAt        time.Time        `json:"updated_at"`
	ExpiresAt        time.Time        `json:"expires_at"`
}

type ExamSessionDraftReq struct {
	DraftAnswers     map[int64]string `json:"answers"`
	FlaggedMap       map[int64]bool   `json:"flagged_map"`
	CurrentIndex     int              `json:"current_index"`
	RemainingSeconds int              `json:"remaining_seconds"`
	ElapsedSeconds   int              `json:"elapsed_seconds"`
	IsLinkedMode     bool             `json:"is_linked_mode"`
}

type DomainStat struct {
	Domain    string  `json:"domain"`
	BankTotal int     `json:"bank_total"`
	Total     int     `json:"total"`
	Correct   int     `json:"correct"`
	Accuracy  float64 `json:"accuracy"` // 百分比
}

type ExamReviewItem struct {
	Index      int      `json:"index"`
	Question   Question `json:"question"`
	UserAnswer string   `json:"user_answer"`
	IsCorrect  bool     `json:"is_correct"`
	IsAnswered bool     `json:"is_answered"`
}

type ExamResultResp struct {
	RecordID        int64            `json:"record_id"`
	Score           int              `json:"score"`
	Total           int              `json:"total"`
	IsPass          bool             `json:"is_pass"`
	CorrectCount    int              `json:"correct_count"`
	WrongCount      int              `json:"wrong_count"`
	UnansweredCount int              `json:"unanswered_count"`
	DurationSeconds int              `json:"duration_seconds"`
	DomainStats     []DomainStat     `json:"domain_stats"`
	WrongQuestions  []Question       `json:"wrong_questions"`
	ReviewItems     []ExamReviewItem `json:"review_items"`
}

type DashboardStatsResp struct {
	StreakDays     int          `json:"streak_days"`
	TodayAnswered  int          `json:"today_answered"`
	TotalAnswered  int          `json:"total_answered"`
	OverallAccuracy float64     `json:"overall_accuracy"`
	WrongBookCount int          `json:"wrong_book_count"`
	TotalInBank    int          `json:"total_in_bank"`
	DueReviewsCount int         `json:"due_reviews_count"`
	DomainAccuracy []DomainStat `json:"domain_accuracy"`
}

// ==============================================================================
// 软考网络工程师 下午案例实操题（华为 VRP CLI 实验台模型）
// ==============================================================================

// LabCheckpoint 表示实验中的一个得分检查点
type LabCheckpoint struct {
	ID          string `json:"id"`           // 检查点唯一标识（如 "cp1"）
	Title       string `json:"title"`        // 目标描述（如 "在交换机上创建 VLAN 10 和 VLAN 20"）
	CommandHint string `json:"command_hint"` // 推荐命令提示（如 "vlan batch 10 20"）
	TargetKey   string `json:"target_key"`   // 检查的配置项键
}

// LabScenario 表示一个完整的软考下午案例实操题实验
type LabScenario struct {
	ID                string          `json:"id"`                 // 实验编号（如 "vlan-trunk"）
	Title             string          `json:"title"`              // 实验标题（如 "VLAN 划分与 802.1Q Trunk 干道配置"）
	Category          string          `json:"category"`           // 技术分类（交换技术、路由技术、安全网关、应用服务）
	Difficulty        int             `json:"difficulty"`         // 难度等级 (1 基础, 2 进阶, 3 压轴)
	ExamPoints        string          `json:"exam_points"`        // 对应历年下午真题考点分布
	Description       string          `json:"description"`        // 实验背景与任务要求
	TopologyText      string          `json:"topology_text"`      // 拓扑结构图
	DeviceName        string          `json:"device_name"`        // 初始设备名（如 "Switch-A"）
	Checkpoints       []LabCheckpoint `json:"checkpoints"`        // 自动评分检查清单
	ReferenceSolution []string        `json:"reference_solution"` // 考场标准配置命令集
	ExamAnalysis      string          `json:"exam_analysis"`      // 架构师考场答题秘籍与易错避坑
}

type AIChatMessage struct {
	Role    string `json:"role"`    // "user" | "assistant"
	Content string `json:"content"` // 消息内容
}

type AIExplainReq struct {
	QuestionID     int64           `json:"question_id" binding:"required"`
	PromptType     string          `json:"prompt_type"` // "explain", "variant", "grammar", "custom", "wrong_reason"
	CustomPrompt   string          `json:"custom_prompt"`
	History        []AIChatMessage `json:"history,omitempty"`
	DisplayAnswer  string          `json:"display_answer,omitempty"`  // 前端乱序后的展示答案字母（如 "D"）
	DisplayOptions []string        `json:"display_options,omitempty"` // 前端乱序后的展示选项列表
}

type AICaseExplainReq struct {
	CaseID       string          `json:"case_id" binding:"required"`
	PromptType   string          `json:"prompt_type"` // "topo", "cli", "custom"
	CustomPrompt string          `json:"custom_prompt"`
	History      []AIChatMessage `json:"history,omitempty"`
}

// AICaseGradeEssayReq 下午案例中文主观简答题 AI 采分点阅卷请求（支持部分得分）
type AICaseGradeEssayReq struct {
	CaseID     string `json:"case_id" binding:"required"`
	SubIndex   int    `json:"sub_index" binding:"required"`
	BlankIndex int    `json:"blank_index" binding:"required"`
	UserAnswer string `json:"user_answer"`
}

type AICaseGradeEssayResp struct {
	Score         int      `json:"score"`
	MaxScore      int      `json:"max_score"`
	IsPass        bool     `json:"is_pass"`
	Engine        string   `json:"engine"`
	MatchedPoints []string `json:"matched_points"`
	MissedPoints  []string `json:"missed_points"`
	Feedback      string   `json:"feedback"`
}

// DailyCheckinReq / DailyCheckinResp 跨端云端同步每日备考习惯打卡（闪卡/实操）
type DailyCheckinReq struct {
	FlashcardCount *int  `json:"flashcard_count,omitempty"`
	LabDone        *bool `json:"lab_done,omitempty"`
}

type DailyCheckinResp struct {
	Date           string `json:"date"`
	FlashcardCount int    `json:"flashcard_count"`
	LabDone        bool   `json:"lab_done"`
}

type AIKnowledgeExplainReq struct {
	ArticleID    string          `json:"article_id" binding:"required"`
	PromptType   string          `json:"prompt_type"` // "mnemonic", "quiz", "custom"
	CustomPrompt string          `json:"custom_prompt"`
	History      []AIChatMessage `json:"history,omitempty"`
}

type AILabDiagnoseReq struct {
	LabID          string          `json:"lab_id" binding:"required"`
	PromptType     string          `json:"prompt_type"` // "diagnose", "custom"
	CustomPrompt   string          `json:"custom_prompt"`
	DeviceConfig   string          `json:"device_config"`
	RecentCommands []string        `json:"recent_commands"`
	FailedChecks   []string        `json:"failed_checks"`
	History        []AIChatMessage `json:"history,omitempty"`
}

type AISettingsReq struct {
	BaseURL string `json:"base_url"`
	Model   string `json:"model"`
	ApiKey  string `json:"api_key"`
}

// SubjectConfig represents an examination subject with countdown and status
type SubjectConfig struct {
	Name          string `json:"name"`
	DisplayName   string `json:"display_name"`
	Description   string `json:"description"`
	IsActive      bool   `json:"is_active"`      // 是否已启动（false 时需要手动启动）
	ExamDate      string `json:"exam_date"`      // 目标考试时间，如 "2027-05-22 09:00:00"
	RemainingDays int    `json:"remaining_days"` // 剩余天数
	RemainingSecs int64  `json:"remaining_secs"` // 剩余秒数
	SortOrder     int    `json:"sort_order"`
}

type ToggleSubjectReq struct {
	Name     string `json:"name" binding:"required"`
	IsActive bool   `json:"is_active"`
}

type UpdateExamDateReq struct {
	Name     string `json:"name" binding:"required"`
	ExamDate string `json:"exam_date" binding:"required"`
}

// LeaderboardUser represents an entry in the leaderboard
type LeaderboardUser struct {
	Rank          int     `json:"rank"`
	UserID        int64   `json:"user_id"`
	Username      string  `json:"username"`
	TotalAnswered int     `json:"total_answered"`
	CorrectCount  int     `json:"correct_count"`
	Accuracy      float64 `json:"accuracy"`
	BestExamScore int     `json:"best_exam_score"`
	StreakDays    int     `json:"streak_days"`
	PowerScore    int     `json:"power_score"`
	IsCurrentUser bool    `json:"is_current_user"`
}

type LeaderboardResp struct {
	TotalUsers int               `json:"total_users"`
	MyRank     int               `json:"my_rank"`
	Rankings   []LeaderboardUser `json:"rankings"`
}

// KnowledgeArticle represents structured cheat sheets for Desktop Ops -> Network Engineer
type KnowledgeArticle struct {
	ID            string `json:"id"`
	Title         string `json:"title"`
	Category      string `json:"category"`
	Difficulty    string `json:"difficulty"`
	Description   string `json:"description"`
	KeyFormula    string `json:"key_formula"`
	Content       string `json:"content"`
	RelatedDomain string `json:"related_domain"`
	RelatedLabID  string `json:"related_lab_id,omitempty"`
	VariantType   string `json:"variant_type,omitempty"`
}

// ==============================================================================
// 软考网络工程师 下午案例大题模型 (Afternoon Case Studies)
// ==============================================================================

type CaseBlank struct {
	Index       int      `json:"index"`       // 空格编号，如 1 对应 (1)
	Prompt      string   `json:"prompt"`      // 题目中的空位上下文提示
	Answers     []string `json:"answers"`     // 允许的标准答案或等效命令 (支持多个等效表述)
	Explanation string   `json:"explanation"` // 本空格的考点详解
	Score       int      `json:"score"`       // 本空分值 (通常 2~3 分)
}

type AfternoonSubQuestion struct {
	SubIndex    int         `json:"sub_index"`   // 问题一、问题二
	Title       string      `json:"title"`       // 问题描述 (如 "阅读下列说明，回答问题 1 至问题 4。")
	Type        string      `json:"type"`        // "fill" (填空) 或 "choice" (单选/多选) 或 "essay" (简答)
	Question    string      `json:"question"`    // 问题正文
	Blanks      []CaseBlank `json:"blanks"`      // 包含的填空项
	Explanation string      `json:"explanation"` // 详细解析
}

type AfternoonCase struct {
	ID           string                 `json:"id"`            // 案例编号，如 "case-2023-routing"
	Year         string                 `json:"year"`          // 年份考季，如 "2023年下半年"
	PaperNumber  int                    `json:"paper_number"`  // 试题二 / 试题三 / 试题四
	Category     string                 `json:"category"`      // 交换技术 / 路由技术 / 安全与Linux / 网络规划
	Title        string                 `json:"title"`         // 案例标题
	Background   string                 `json:"background"`    // 背景拓扑与企业需求描述
	TopologyText string                 `json:"topology_text"` // 拓扑 ASCII 或图文说明
	Questions    []AfternoonSubQuestion `json:"questions"`     // 包含的小问题列表
	TotalScore   int                    `json:"total_score"`   // 满分 20 分或 15 分
}

type CaseSubmitReq struct {
	CaseID  string            `json:"case_id" binding:"required"`
	Answers map[string]string `json:"answers"` // key: "q1_b1" (subIndex_blankIndex), value: 用户作答
}

type BlankScoreDetail struct {
	BlankKey    string   `json:"blank_key"`
	BlankIndex  int      `json:"blank_index"`
	UserAnswer  string   `json:"user_answer"`
	StandardAns []string `json:"standard_ans"`
	IsCorrect   bool     `json:"is_correct"`
	Score       int      `json:"score"`
	MaxScore    int      `json:"max_score"`
	Explanation string   `json:"explanation"`
}

type CaseSubmitResp struct {
	CaseID          string             `json:"case_id"`
	TotalScore      int                `json:"total_score"`
	EarnedScore     int                `json:"earned_score"`
	PassRate        float64            `json:"pass_rate"`
	BlankDetails    []BlankScoreDetail `json:"blank_details"`
	OverallAnalysis string             `json:"overall_analysis"`
}

type CaseCheckSubQReq struct {
	CaseID   string            `json:"case_id" binding:"required"`
	SubIndex int               `json:"sub_index" binding:"required"`
	Answers  map[string]string `json:"answers"`
}

type CaseCheckSubQResp struct {
	CaseID       string             `json:"case_id"`
	SubIndex     int                `json:"sub_index"`
	EarnedScore  int                `json:"earned_score"`
	TotalScore   int                `json:"total_score"`
	BlankDetails []BlankScoreDetail `json:"blank_details"`
}

// CasePaperSet 代表同一考期完整 4 道大题（满分 75 分）的下午套卷
type CasePaperSet struct {
	Year       string          `json:"year"`
	Title      string          `json:"title"`
	TotalScore int             `json:"total_score"`
	CaseCount  int             `json:"case_count"`
	Cases      []AfternoonCase `json:"cases"`
}

// CasePaperSubmitReq 提交完整下午 4 题 75 分仿真卷（支持 240 分钟连考时间结转）
type CasePaperSubmitReq struct {
	Year             string                       `json:"year" binding:"required"`
	CaseIDs          []string                     `json:"case_ids"`
	Answers          map[string]map[string]string `json:"answers"` // caseID -> ("q1_b1" -> 用户答案)
	DurationSeconds  int                          `json:"duration_seconds"`
	CarryoverSeconds int                          `json:"carryover_seconds"`
	MorningScore     *int                         `json:"morning_score"` // nil 或 -1 表示单独考下午；>=0 表示上下午连考科目一得分
}

type CasePaperItemResult struct {
	CaseID       string             `json:"case_id"`
	PaperNumber  int                `json:"paper_number"`
	Title        string             `json:"title"`
	Category     string             `json:"category"`
	EarnedScore  int                `json:"earned_score"`
	TotalScore   int                `json:"total_score"`
	PassRate     float64            `json:"pass_rate"`
	BlankDetails []BlankScoreDetail `json:"blank_details"`
}

type CasePaperSubmitResp struct {
	RecordID         int64                 `json:"record_id"`
	Year             string                `json:"year"`
	EarnedScore      int                   `json:"earned_score"`
	TotalScore       int                   `json:"total_score"`
	PassRate         float64               `json:"pass_rate"`
	IsPass           bool                  `json:"is_pass"`
	DurationSeconds  int                   `json:"duration_seconds"`
	CarryoverSeconds int                   `json:"carryover_seconds"`
	MorningScore     int                   `json:"morning_score"`
	BothPassed       bool                  `json:"both_passed"`
	CaseResults      []CasePaperItemResult `json:"case_results"`
	OverallAnalysis  string                `json:"overall_analysis"`
}

type CasePaperRecord struct {
	ID               int64     `json:"id"`
	UserID           int64     `json:"user_id"`
	Year             string    `json:"year"`
	EarnedScore      int       `json:"earned_score"`
	TotalScore       int       `json:"total_score"`
	IsPass           bool      `json:"is_pass"`
	DurationSeconds  int       `json:"duration_seconds"`
	CarryoverSeconds int       `json:"carryover_seconds"`
	MorningScore     int       `json:"morning_score"`
	CreatedAt        time.Time `json:"created_at"`
}

type CaseCategoryStat struct {
	Group       string  `json:"group"`
	Attempts    int     `json:"attempts"`
	EarnedScore int     `json:"earned_score"`
	TotalScore  int     `json:"total_score"`
	AvgRate     float64 `json:"avg_rate"`
}

type AfternoonReadinessResp struct {
	EstimatedScore   int                `json:"estimated_score"`
	IsPassReady      bool               `json:"is_pass_ready"`
	TotalAttempts    int                `json:"total_attempts"`
	PaperCount       int                `json:"paper_count"`
	BestPaperScore   int                `json:"best_paper_score"`
	LatestPaperScore int                `json:"latest_paper_score"`
	CategoryStats    []CaseCategoryStat `json:"category_stats"`
	RecentPapers     []CasePaperRecord  `json:"recent_papers"`
}

// CaseRecord 记录用户下午案例真题机考的历史提交与得分趋势
type CaseRecord struct {
	ID          int64     `json:"id"`
	UserID      int64     `json:"user_id"`
	CaseID      string    `json:"case_id"`
	EarnedScore int       `json:"earned_score"`
	TotalScore  int       `json:"total_score"`
	PassRate    float64   `json:"pass_rate"`
	DetailsJSON string    `json:"details_json"`
	CreatedAt   time.Time `json:"created_at"`
}

// ==============================================================================
// 动态参数化变式题模型 (Parameterized Dynamic Quiz)
// ==============================================================================

type DynamicVariantQuestion struct {
	Type              string            `json:"type"`                         // "subnet" | "pipeline" | "raid" | "channel"
	Title             string            `json:"title"`                        // 动态生成的题干
	Options           []string          `json:"options"`                      // 动态打乱的 A, B, C, D 选项
	Answer            string            `json:"answer"`                       // 正确选项 "A" | "B" | "C" | "D"
	Explanation       string            `json:"explanation"`                  // 动态代入具体数值的保姆级推导过程
	Difficulty        int               `json:"difficulty"`
	FormulaUsed       string            `json:"formula_used"`
	DistractorReasons map[string]string `json:"distractor_reasons,omitempty"` // 每个错误选项对应的精准踩坑原因
}

// 核心英语专有名词速查卡
type EnglishTerm struct {
	Term         string `json:"term"`
	Phonetic     string `json:"phonetic"`
	Translation  string `json:"translation"`
	Category     string `json:"category"`
	ExampleUsage string `json:"example_usage"`
}

// ==============================================================================
// 分层轻量记忆系统模型 (AI 会话记忆 + 长期学习者记忆档案 + 诊断快照 + 跨端 KV)
// ==============================================================================

type AIConversationMessage struct {
	ID         int64     `json:"id"`
	Role       string    `json:"role"`        // "user" | "assistant"
	PromptType string    `json:"prompt_type"` // "explain" | "variant" | "custom" | ...
	Content    string    `json:"content"`
	CreatedAt  time.Time `json:"created_at"`
}

type AIConversationHistoryResp struct {
	Scope    string                  `json:"scope"`
	TargetID string                  `json:"target_id"`
	Messages []AIConversationMessage `json:"messages"`
}

type UserMemory struct {
	ID         int64     `json:"id"`
	UserID     int64     `json:"user_id"`
	Category   string    `json:"category"`   // "weakness" | "misconception" | "preference" | "goal" | "mnemonic"
	Domain     string    `json:"domain"`     // 知识域，空字符串表示全局记忆
	Summary    string    `json:"summary"`    // 简洁记忆摘要
	SourceRef  string    `json:"source_ref"` // 来源标记，如 "question:123" / "manual"
	Weight     float64   `json:"weight"`
	HitCount   int       `json:"hit_count"`
	IsPinned   bool      `json:"is_pinned"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
	LastUsedAt time.Time `json:"last_used_at"`
}

type CreateUserMemoryReq struct {
	Category string `json:"category"`
	Domain   string `json:"domain"`
	Summary  string `json:"summary" binding:"required"`
	IsPinned bool   `json:"is_pinned"`
}

type AIReportSnapshot struct {
	ID         int64     `json:"id"`
	UserID     int64     `json:"user_id"`
	ReportType string    `json:"report_type"` // "diagnosis" | "weakness_quiz"
	Subject    string    `json:"subject"`
	Model      string    `json:"model"`
	Content    string    `json:"content"`
	CreatedAt  time.Time `json:"created_at"`
}

type AIDiagnoseReq struct {
	Subject string `json:"subject,omitempty"`
}

type UserKVStateReq struct {
	Value string `json:"value"`
}

