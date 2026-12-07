package handlers

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"sync/atomic"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
)

type versionedCaseCatalog interface {
	CatalogVersion() uint64
}

type CaseHandler struct {
	caseRepo    repository.CaseRepository
	casesCache  *middleware.CachedCatalogJSON
	papersCache *middleware.CachedCatalogJSON
	fallbackVer atomic.Uint64
}

func NewCaseHandler(caseRepo repository.CaseRepository) *CaseHandler {
	h := &CaseHandler{
		caseRepo:    caseRepo,
		casesCache:  middleware.NewCachedCatalogJSON(),
		papersCache: middleware.NewCachedCatalogJSON(),
	}
	h.fallbackVer.Store(1)
	return h
}

func (h *CaseHandler) catalogVersion() uint64 {
	if vc, ok := h.caseRepo.(versionedCaseCatalog); ok {
		if v := vc.CatalogVersion(); v > 0 {
			return v
		}
	}
	return h.fallbackVer.Load()
}

// ListCases 获取下午案例分析试题列表
func (h *CaseHandler) ListCases(c *gin.Context) {
	err := h.casesCache.Serve(c, h.catalogVersion(), func() (interface{}, error) {
		return h.caseRepo.ListCases(c.Request.Context())
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取案例题列表失败: " + err.Error()})
	}
}

// GetCaseDetail 获取单个案例题详情
func (h *CaseHandler) GetCaseDetail(c *gin.Context) {
	id := c.Param("id")
	item, err := h.caseRepo.GetCaseByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, item)
}

// SubmitCase 提交下午案例题作答并使用 CaseFillEvaluator 自动评分、落库记录与自动收录错题
// 【初学者架构认知 · 多租户上下文感知 (Tenant-Aware Context)】
// 接口调用 middleware.GetCurrentUserID(c) 从 JWT Token 中解析出真实用户 ID。
// 评分完成后自动将成绩写入 case_records 表，并将用户答错的命令空位投递至其个人专属错题本。
func (h *CaseHandler) SubmitCase(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.CaseSubmitReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误，请提供案例编号与作答结果"})
		return
	}

	resp, err := h.caseRepo.EvaluateCase(c.Request.Context(), userID, req)
	if err != nil {
		if strings.Contains(err.Error(), "未找到") || strings.Contains(err.Error(), "不存在") {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "评分失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// CheckSubQuestion 单小题即时核对（与总交卷共享同一套 CaseFillEvaluator + 中文语义判分引擎，但不记入历史成绩）
func (h *CaseHandler) CheckSubQuestion(c *gin.Context) {
	var req models.CaseCheckSubQReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误，请提供案例编号与小题序号"})
		return
	}

	resp, err := h.caseRepo.CheckCaseSubQuestion(c.Request.Context(), req)
	if err != nil {
		statusCode := http.StatusBadRequest
		if strings.Contains(err.Error(), "未找到") || strings.Contains(err.Error(), "不存在") {
			statusCode = http.StatusNotFound
		}
		c.JSON(statusCode, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// GetCaseHistory 获取当前登录用户的下午案例历史得分趋势
func (h *CaseHandler) GetCaseHistory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	records, err := h.caseRepo.GetCaseHistory(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取案例历史记录失败: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, records)
}

// ListCasePapers 获取按年份组装的完整 4 题 75 分制下午案例套卷列表
func (h *CaseHandler) ListCasePapers(c *gin.Context) {
	err := h.papersCache.Serve(c, h.catalogVersion(), func() (interface{}, error) {
		return h.caseRepo.ListCasePapers(c.Request.Context())
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取下午整套试卷失败: " + err.Error()})
	}
}

// SubmitCasePaper 提交整套下午 4 题 75 分仿真卷（支持 240 分钟连考成绩汇总）
func (h *CaseHandler) SubmitCasePaper(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.CasePaperSubmitReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误，请提供考期年份与答题内容"})
		return
	}
	resp, err := h.caseRepo.EvaluateCasePaper(c.Request.Context(), userID, req)
	if err != nil {
		statusCode := http.StatusBadRequest
		if strings.Contains(err.Error(), "未找到") || strings.Contains(err.Error(), "不存在") {
			statusCode = http.StatusNotFound
		}
		c.JSON(statusCode, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, resp)
}

// GetCasePaperHistory 查询当前学员整套下午卷模考历史成绩
func (h *CaseHandler) GetCasePaperHistory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	records, err := h.caseRepo.GetCasePaperHistory(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取下午整卷模考历史失败: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, records)
}

// GetAfternoonReadiness 获取科目二（下午案例）通关评估与四大题型能力画像
func (h *CaseHandler) GetAfternoonReadiness(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	resp, err := h.caseRepo.GetAfternoonReadiness(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取下午通关评估失败: " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, resp)
}

// BatchImport 批量导入下午案例大题（管理员专属权限，支持直接 JSON 数组或包装对象导入）
func (h *CaseHandler) BatchImport(c *gin.Context) {
	if !middleware.IsCurrentUserAdmin(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "权限不足：仅管理员允许执行案例批量导入"})
		return
	}

	const maxBatchImportBytes = 20 << 20 // 20 MB 请求体上限保护，防止 OOM
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxBatchImportBytes)

	var rawBody []byte
	var err error
	if c.Request.Body != nil {
		rawBody, err = io.ReadAll(c.Request.Body)
	}
	if err != nil {
		var maxErr *http.MaxBytesError
		if errors.As(err, &maxErr) {
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "导入内容过大，单次导入上限为 20MB"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"error": "读取请求体失败: " + err.Error()})
		return
	}
	if len(rawBody) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求体内容不能为空"})
		return
	}

	var cases []models.AfternoonCase
	// 尝试一：直接解析 JSON 案例数组
	if err := json.Unmarshal(rawBody, &cases); err != nil {
		// 尝试二：解析 { "json_content": "..." } 包装格式
		var wrapper struct {
			JSONContent string `json:"json_content"`
		}
		if wrapErr := json.Unmarshal(rawBody, &wrapper); wrapErr == nil && wrapper.JSONContent != "" {
			if innerErr := json.Unmarshal([]byte(wrapper.JSONContent), &cases); innerErr != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "包装内部案例 JSON 解析失败: " + innerErr.Error()})
				return
			}
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"error": "案例 JSON 语法解析失败，请检查格式是否对齐 AfternoonCase: " + err.Error()})
			return
		}
	}

	if len(cases) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "待导入的案例列表为空"})
		return
	}

	count, err := h.caseRepo.BatchImportCases(c.Request.Context(), cases)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "批量导入案例失败: " + err.Error()})
		return
	}
	if count > 0 {
		h.fallbackVer.Add(1)
		h.casesCache.Invalidate()
		h.papersCache.Invalidate()
	}

	c.JSON(http.StatusOK, gin.H{
		"message": fmt.Sprintf("成功导入/更新 %d 套下午案例大题", count),
		"count":   count,
	})
}

