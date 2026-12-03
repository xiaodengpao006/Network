package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/service"
)

// StatsHandler 负责学习看板数据分析、连续打卡天数统计与学员英雄榜排行。
// 遵循依赖倒置原则 (DIP)：依赖 StatsService 抽象接口。
// 遵循单一职责原则 (SRP)：专注于统计数据呈现相关的 HTTP 请求处理。
type StatsHandler struct {
	statsService service.StatsService
}

func NewStatsHandler(statsService service.StatsService) *StatsHandler {
	return &StatsHandler{statsService: statsService}
}

// GetDashboardStats 汇聚学员今日刷题、错题率、掌握进度与连续打卡等看板指标
func (h *StatsHandler) GetDashboardStats(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)

	stats, err := h.statsService.GetDashboardStats(c.Request.Context(), userID, c.Query("subject"))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取统计数据失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, stats)
}

// GetLeaderboard 查询全部备考学员的连续打卡天数与刷题刷榜排名
func (h *StatsHandler) GetLeaderboard(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)

	leaderboard, err := h.statsService.GetLeaderboard(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取排行榜失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, leaderboard)
}

// GetTodayCheckin 获取跨端同步的今日备考习惯打卡进度
func (h *StatsHandler) GetTodayCheckin(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	res, err := h.statsService.GetTodayCheckin(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取今日打卡进度失败: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}

// UpdateTodayCheckin 上报并同步今日闪卡/案例实操打卡进度至 SQLite
func (h *StatsHandler) UpdateTodayCheckin(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.DailyCheckinReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}
	res, err := h.statsService.UpdateTodayCheckin(c.Request.Context(), userID, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "同步打卡进度失败: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, res)
}
