package handlers

import (
	"net/http"
	"regexp"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
)

// MemoryHandler 负责 AI 三层记忆管理（会话历史、长期学习者记忆档案、诊断快照）与跨端 KV 状态同步。
type MemoryHandler struct {
	memRepo repository.MemoryRepository
}

func NewMemoryHandler(memRepo repository.MemoryRepository) *MemoryHandler {
	return &MemoryHandler{memRepo: memRepo}
}

var (
	reValidKVKey = regexp.MustCompile(`^[a-zA-Z0-9_:\-]{1,80}$`)
	validScopes  = map[string]bool{"question": true, "case": true, "knowledge": true, "lab": true}
)

const maxUserKVBytes = 256 * 1024

func (h *MemoryHandler) GetConversationHistory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	scope := strings.TrimSpace(c.Query("scope"))
	targetID := strings.TrimSpace(c.Query("target_id"))
	if !validScopes[scope] || targetID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话范围或目标 ID"})
		return
	}
	msgs, err := h.memRepo.GetConversationMessages(c.Request.Context(), userID, scope, targetID, 24)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "读取 AI 会话记忆失败"})
		return
	}
	c.JSON(http.StatusOK, models.AIConversationHistoryResp{
		Scope:    scope,
		TargetID: targetID,
		Messages: msgs,
	})
}

func (h *MemoryHandler) ClearConversationHistory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	scope := strings.TrimSpace(c.Query("scope"))
	targetID := strings.TrimSpace(c.Query("target_id"))
	if !validScopes[scope] || targetID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的会话范围或目标 ID"})
		return
	}
	if err := h.memRepo.ClearConversation(c.Request.Context(), userID, scope, targetID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "清理 AI 会话记忆失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"cleared": true})
}

func (h *MemoryHandler) ListMemories(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	list, err := h.memRepo.ListUserMemories(c.Request.Context(), userID, 50)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "读取学习记忆档案失败"})
		return
	}
	c.JSON(http.StatusOK, list)
}

func (h *MemoryHandler) CreateMemory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.CreateUserMemoryReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请填写记忆内容"})
		return
	}
	saved, err := h.memRepo.UpsertUserMemory(c.Request.Context(), &models.UserMemory{
		UserID:    userID,
		Category:  req.Category,
		Domain:    req.Domain,
		Summary:   req.Summary,
		SourceRef: "manual",
		Weight:    2.5,
		IsPinned:  req.IsPinned,
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, saved)
}

func (h *MemoryHandler) DeleteMemory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的记忆 ID"})
		return
	}
	if err := h.memRepo.DeleteUserMemory(c.Request.Context(), userID, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除记忆失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"deleted": true})
}

func (h *MemoryHandler) ClearMemories(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	if err := h.memRepo.ClearUserMemories(c.Request.Context(), userID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "清空记忆档案失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"cleared": true})
}

func (h *MemoryHandler) ListReports(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	reportType := strings.TrimSpace(c.Query("type"))
	list, err := h.memRepo.ListAIReports(c.Request.Context(), userID, reportType, 12)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取 AI 诊断档案失败"})
		return
	}
	c.JSON(http.StatusOK, list)
}

func (h *MemoryHandler) DeleteReport(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的报告 ID"})
		return
	}
	if err := h.memRepo.DeleteAIReport(c.Request.Context(), userID, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除诊断快照失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"deleted": true})
}

func (h *MemoryHandler) GetUserKVStates(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	states, err := h.memRepo.GetAllUserKVStates(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "读取同步状态失败"})
		return
	}
	c.JSON(http.StatusOK, states)
}

func (h *MemoryHandler) PutUserKVState(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	key := strings.TrimSpace(c.Param("key"))
	if !reValidKVKey.MatchString(key) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "非法的状态键名"})
		return
	}
	var req models.UserKVStateReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}
	if len(req.Value) > maxUserKVBytes {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "状态数据过大"})
		return
	}
	if err := h.memRepo.SetUserKVState(c.Request.Context(), userID, key, req.Value); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "同步学习状态失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"saved": true})
}

func (h *MemoryHandler) DeleteUserKVState(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	key := strings.TrimSpace(c.Param("key"))
	if !reValidKVKey.MatchString(key) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "非法的状态键名"})
		return
	}
	if err := h.memRepo.DeleteUserKVState(c.Request.Context(), userID, key); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除同步状态失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"deleted": true})
}
