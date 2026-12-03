package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/repository"
)

// KnowledgeHandler 负责网络工程知识导图、考点要点精讲与专业英语词汇查询。
// 遵循依赖倒置原则 (DIP)：依赖 KnowledgeRepository 抽象接口。
// 遵循接口隔离原则 (ISP)：仅依赖知识库模块所需的专用契约。
type KnowledgeHandler struct {
	knowledgeRepo repository.KnowledgeRepository
	articlesCache *middleware.CachedCatalogJSON
	termsCache    *middleware.CachedCatalogJSON
}

func NewKnowledgeHandler(knowledgeRepo repository.KnowledgeRepository) *KnowledgeHandler {
	return &KnowledgeHandler{
		knowledgeRepo: knowledgeRepo,
		articlesCache: middleware.NewCachedCatalogJSON(),
		termsCache:    middleware.NewCachedCatalogJSON(),
	}
}

func (h *KnowledgeHandler) GetArticles(c *gin.Context) {
	err := h.articlesCache.Serve(c, 1, func() (interface{}, error) {
		return h.knowledgeRepo.GetArticles(c.Request.Context())
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取知识导图失败: " + err.Error()})
	}
}

func (h *KnowledgeHandler) GetEnglishTerms(c *gin.Context) {
	err := h.termsCache.Serve(c, 1, func() (interface{}, error) {
		return h.knowledgeRepo.GetEnglishTerms(c.Request.Context())
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取核心术语词典失败: " + err.Error()})
	}
}
