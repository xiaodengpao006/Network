package handlers

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
)

// SubjectHandler 负责考试科目切换、备考目标倒计时与科目状态配置。
// 遵循依赖倒置原则 (DIP)：依赖 SubjectRepository 接口抽象。
// 遵循单一职责原则 (SRP)：负责科目管理相关的 HTTP 参数解析与响应。
type SubjectHandler struct {
	subjectRepo repository.SubjectRepository
}

func NewSubjectHandler(subjectRepo repository.SubjectRepository) *SubjectHandler {
	return &SubjectHandler{subjectRepo: subjectRepo}
}

// GetSubjects 查询所有配置的备考科目及考期动态倒计时计算数据
func (h *SubjectHandler) GetSubjects(c *gin.Context) {
	list, err := h.subjectRepo.GetSubjects(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取科目列表失败: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, list)
}

// ToggleSubject 开启或暂停指定的备考科目
func (h *SubjectHandler) ToggleSubject(c *gin.Context) {
	var req models.ToggleSubjectReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	if err := h.subjectRepo.ToggleSubject(c.Request.Context(), req.Name, req.IsActive); err != nil {
		if strings.Contains(err.Error(), "不存在") {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新科目状态失败: " + err.Error()})
		return
	}

	actionMsg := "已成功启动备考科目: " + req.Name
	if !req.IsActive {
		actionMsg = "已暂停科目: " + req.Name
	}

	c.JSON(http.StatusOK, gin.H{"message": actionMsg})
}

// UpdateExamDate modifies target exam date
func (h *SubjectHandler) UpdateExamDate(c *gin.Context) {
	var req models.UpdateExamDateReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	if err := h.subjectRepo.UpdateExamDate(c.Request.Context(), req.Name, req.ExamDate); err != nil {
		switch {
		case strings.Contains(err.Error(), "日期格式"):
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		case strings.Contains(err.Error(), "不存在"):
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": "更新考期时间失败: " + err.Error()})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "考期时间已成功更新"})
}
