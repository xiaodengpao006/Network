// package handlers 属于表现层 / 传输层（Transport Layer）
// 职责：专门负责处理 HTTP 请求的接收、参数解析校验，以及将结果以 JSON 格式返回给前端。
// 严格遵循单一职责原则（SRP）：不直接操作 SQL，不承载复杂的底层计算。
package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/repository"
)

// LabHandler 负责下午案例实操题的 HTTP 接口
type LabHandler struct {
	labRepo        repository.LabRepository
	scenariosCache *middleware.CachedCatalogJSON
}

// NewLabHandler 构造函数：注入 LabRepository 接口依赖（DIP 依赖倒置原则）
func NewLabHandler(labRepo repository.LabRepository) *LabHandler {
	return &LabHandler{
		labRepo:        labRepo,
		scenariosCache: middleware.NewCachedCatalogJSON(),
	}
}

// GetScenarios 获取全部实操实验场景列表
// 接口：GET /api/labs
func (h *LabHandler) GetScenarios(c *gin.Context) {
	err := h.scenariosCache.Serve(c, 1, func() (interface{}, error) {
		scenarios, err := h.labRepo.ListScenarios(c.Request.Context())
		if err != nil {
			return nil, err
		}
		return gin.H{"scenarios": scenarios}, nil
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取实验场景失败"})
	}
}

// GetScenarioDetail 获取单个实验详情与评分规则
// 接口：GET /api/labs/:id
func (h *LabHandler) GetScenarioDetail(c *gin.Context) {
	// c.Param("id") 用于获取 URL 路径参数，如 /api/labs/lab-vlan-trunk 中的 "lab-vlan-trunk"
	id := c.Param("id")
	scenario, err := h.labRepo.GetScenarioByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, scenario)
}
