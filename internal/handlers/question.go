package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
)

// QuestionHandler handles question management, browsing, and progress.
// Adheres to Dependency Inversion Principle (DIP): depends on repository.QuestionRepository interface.
// Adheres to Single Responsibility Principle (SRP): purely responsible for HTTP binding & responses.
type QuestionHandler struct {
	qRepo          repository.QuestionRepository
	onScoreChanged func()
}

func NewQuestionHandler(qRepo repository.QuestionRepository) *QuestionHandler {
	return &QuestionHandler{qRepo: qRepo}
}

// SetLeaderboardInvalidator 注入删除题目后失效全服排行榜缓存的回调
func (h *QuestionHandler) SetLeaderboardInvalidator(fn func()) {
	h.onScoreChanged = fn
}

// GetCategories returns grouped tree of subjects and domains
func (h *QuestionHandler) GetCategories(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	includeAll := (c.Query("all") == "true")

	res, err := h.qRepo.GetCategories(c.Request.Context(), userID, includeAll)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取分类失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, res)
}

// ListQuestions queries questions with rich filters
func (h *QuestionHandler) ListQuestions(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	subject := c.Query("subject")
	domain := c.Query("domain")
	mode := c.DefaultQuery("mode", "all")
	keyword := c.Query("keyword")
	includeAll := (c.Query("all") == "true")
	diff, _ := strconv.Atoi(c.Query("difficulty"))
	order := c.DefaultQuery("order", "default")

	// 针对几万道题的海量题库：采用分页流式拉取，防止一次性 SELECT * 全量 dump 拖垮网络与前端
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "2000"))
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	if limit <= 0 {
		limit = 2000
	} else if limit > 5000 {
		limit = 5000 // 安全硬上限保护
	}
	if page < 1 {
		page = 1
	}
	offset := (page - 1) * limit

	filter := repository.QuestionFilter{
		Subject:    subject,
		Domain:     domain,
		Difficulty: diff,
		Order:      order,
		Mode:       mode,
		Keyword:    keyword,
		IncludeAll: includeAll,
		Limit:      limit,
		Offset:     offset,
	}

	questions, err := h.qRepo.ListQuestions(c.Request.Context(), userID, filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取题目失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, questions)
}

// GetQuestionDetail returns single question
func (h *QuestionHandler) GetQuestionDetail(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的题目 ID"})
		return
	}

	q, err := h.qRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "题目未找到"})
		return
	}

	c.JSON(http.StatusOK, q)
}

// CreateQuestion adds a new question
// 【初学者架构认知 · 纵深防御 (Defense in Depth)】
// 虽然路由层已挂载 AdminOnlyMiddleware，但在业务 Handler 内部再次校验操作者身份属于工业级双重防护，
// 避免因未来路由重构或漏配中间件造成鉴权防线失守。
func validateQuestionPayload(q *models.Question) string {
	q.Subject = strings.TrimSpace(q.Subject)
	q.Type = strings.TrimSpace(q.Type)
	q.Title = strings.TrimSpace(q.Title)
	q.Answer = strings.TrimSpace(q.Answer)
	if q.Subject == "" || q.Type == "" || q.Title == "" || q.Answer == "" {
		return "科目、题型、题干和标准答案均不能为空"
	}
	if q.Difficulty <= 0 {
		q.Difficulty = 1
	}
	return ""
}

func (h *QuestionHandler) CreateQuestion(c *gin.Context) {
	if !middleware.IsCurrentUserAdmin(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "权限不足：仅管理员允许添加新题目"})
		return
	}

	var q models.Question
	if err := c.ShouldBindJSON(&q); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	if msg := validateQuestionPayload(&q); msg != "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": msg})
		return
	}

	newID, err := h.qRepo.CreateQuestion(c.Request.Context(), &q)
	if err != nil {
		if errors.Is(err, repository.ErrDuplicateQuestionTitle) {
			c.JSON(http.StatusConflict, gin.H{"error": "题干已存在，请勿重复添加"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建题目失败: " + err.Error()})
		return
	}

	q.ID = newID
	c.JSON(http.StatusCreated, q)
}

// UpdateQuestion modifies an existing question
func (h *QuestionHandler) UpdateQuestion(c *gin.Context) {
	if !middleware.IsCurrentUserAdmin(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "权限不足：仅管理员允许修改题目"})
		return
	}

	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的题目 ID"})
		return
	}

	var q models.Question
	if err := c.ShouldBindJSON(&q); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}
	q.ID = id

	if msg := validateQuestionPayload(&q); msg != "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": msg})
		return
	}

	if err := h.qRepo.UpdateQuestion(c.Request.Context(), &q); err != nil {
		if errors.Is(err, repository.ErrQuestionNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "题目未找到"})
			return
		}
		if errors.Is(err, repository.ErrDuplicateQuestionTitle) {
			c.JSON(http.StatusConflict, gin.H{"error": "题干与其他题目重复，请修改后重试"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新题目失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, q)
}

// DeleteQuestion removes a question
func (h *QuestionHandler) DeleteQuestion(c *gin.Context) {
	if !middleware.IsCurrentUserAdmin(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "权限不足：仅管理员允许删除题目"})
		return
	}

	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的题目 ID"})
		return
	}

	if err := h.qRepo.DeleteQuestion(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败: " + err.Error()})
		return
	}
	if h.onScoreChanged != nil {
		h.onScoreChanged()
	}

	c.JSON(http.StatusOK, gin.H{"message": "题目已删除"})
}

// BatchImport imports an array of questions in JSON format
func (h *QuestionHandler) BatchImport(c *gin.Context) {
	if !middleware.IsCurrentUserAdmin(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "权限不足：仅管理员允许执行题库批量导入"})
		return
	}

	const maxBatchImportBytes = 20 << 20 // 20 MB 请求体上限保护，防止 OOM
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxBatchImportBytes)

	var req struct {
		JSONContent string `json:"json_content" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		var maxErr *http.MaxBytesError
		if errors.As(err, &maxErr) {
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "导入内容过大，单次导入上限为 20MB"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"error": "请提供 JSON 内容"})
		return
	}

	var questions []models.Question
	if err := json.Unmarshal([]byte(req.JSONContent), &questions); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "JSON 格式解析失败: " + err.Error()})
		return
	}

	inserted, updated, skipped, err := h.qRepo.BatchImport(c.Request.Context(), questions)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "批量导入事务执行失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "批量导入完成",
		"inserted": inserted,
		"updated":  updated,
		"skipped":  skipped,
		"total":    len(questions),
	})
}

// SaveStudyProgress saves current breakpoint index for domain
func (h *QuestionHandler) SaveStudyProgress(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.SaveProgressReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	p := &models.StudyProgress{
		UserID:         userID,
		Subject:        strings.TrimSpace(req.Subject),
		Domain:         strings.TrimSpace(req.Domain),
		LastQuestionID: req.LastQuestionID,
		LastIndex:      req.LastIndex,
	}

	if err := h.qRepo.SaveStudyProgress(c.Request.Context(), p); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存学习进度失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "进度已保存"})
}

// GetStudyProgress retrieves current breakpoint index for domain
func (h *QuestionHandler) GetStudyProgress(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	subject := c.Query("subject")
	domain := c.Query("domain")

	p, err := h.qRepo.GetStudyProgress(c.Request.Context(), userID, subject, domain)
	if err != nil || p == nil {
		c.JSON(http.StatusOK, gin.H{
			"last_index":       0,
			"last_question_id": 0,
		})
		return
	}

	c.JSON(http.StatusOK, p)
}
