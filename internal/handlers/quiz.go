package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/service"
)

// QuizHandler 负责学员刷题作答提交、个人笔记记录、错题本维护与艾宾浩斯抗遗忘复习。
// 遵循依赖倒置原则 (DIP)：依赖 QuizService 与 DynamicQuizService 服务接口。
// 遵循单一职责原则 (SRP)：负责 HTTP 参数解析验证与业务处理结果组装返回。
type QuizHandler struct {
	quizService    service.QuizService
	dynamicService *service.DynamicQuizService
}

func NewQuizHandler(quizService service.QuizService, dynamicService *service.DynamicQuizService) *QuizHandler {
	return &QuizHandler{
		quizService:    quizService,
		dynamicService: dynamicService,
	}
}

// GenerateVariant 动态生成软考高频计算题参数化变式题目
func (h *QuizHandler) GenerateVariant(c *gin.Context) {
	variantType := c.Query("type")
	v, err := h.dynamicService.GenerateVariant(variantType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, v)
}

// SubmitAnswer 评测用户题目作答、动态计算艾宾浩斯复习曲线并联动错题本状态
func (h *QuizHandler) SubmitAnswer(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.SubmitAnswerReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	resp, err := h.quizService.SubmitAnswer(c.Request.Context(), userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// UpdateNote 保存或更新当前学员针对该题目的个人备考笔记心得
func (h *QuizHandler) UpdateNote(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.UpdateNoteReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	if err := h.quizService.UpdateNote(c.Request.Context(), userID, req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存笔记失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "笔记已保存"})
}

// GetWrongBook 查询当前学员个人错题本中的错题列表
func (h *QuizHandler) GetWrongBook(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	subject := c.Query("subject")

	questions, err := h.quizService.GetWrongBook(c.Request.Context(), userID, subject)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取错题本失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, questions)
}

// RemoveFromWrongBook 允许学员手动将已彻底掌握的题目从错题本中标记移出
func (h *QuizHandler) RemoveFromWrongBook(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req struct {
		QuestionID int64 `json:"question_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	if err := h.quizService.RemoveWrong(c.Request.Context(), userID, req.QuestionID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "移出错题本失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "已从错题本移出"})
}
