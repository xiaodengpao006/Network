package handlers

import (
	"bufio"
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math"
	"mime"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/web"
)

// AIHandler 负责 AI 辅助解题精析、多模态拓扑看图破题、全真错题诊断、变式训练与三层记忆调度。
// 遵循依赖倒置原则 (DIP) 与单一职责原则 (SRP)。
type AIHandler struct {
	settingRepo   repository.SettingRepository
	qRepo         repository.QuestionRepository
	quizRepo      repository.QuizRepository
	statsRepo     repository.StatsRepository
	caseRepo      repository.CaseRepository
	knowledgeRepo repository.KnowledgeRepository
	labRepo       repository.LabRepository
	memRepo       repository.MemoryRepository
	cfg           *config.Config

	memWorkerOnce sync.Once
	memWorkers    chan struct{}
	memWG         sync.WaitGroup
}

// WaitMemoryWorkers 在服务优雅停机阶段等待在途 AI 长期记忆后台协程退出（带超时上限）
func (h *AIHandler) WaitMemoryWorkers(timeout time.Duration) {
	done := make(chan struct{})
	go func() {
		h.memWG.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(timeout):
		log.Printf("[SHUTDOWN] 等待 AI 记忆提炼后台协程退出超时 (%s)", timeout)
	}
}

func NewAIHandler(
	settingRepo repository.SettingRepository,
	qRepo repository.QuestionRepository,
	quizRepo repository.QuizRepository,
	statsRepo repository.StatsRepository,
	caseRepo repository.CaseRepository,
	knowledgeRepo repository.KnowledgeRepository,
	labRepo repository.LabRepository,
	cfg *config.Config,
) *AIHandler {
	return &AIHandler{
		settingRepo:   settingRepo,
		qRepo:         qRepo,
		quizRepo:      quizRepo,
		statsRepo:     statsRepo,
		caseRepo:      caseRepo,
		knowledgeRepo: knowledgeRepo,
		labRepo:       labRepo,
		cfg:           cfg,
		memWorkers:    make(chan struct{}, 4),
	}
}

// SetMemoryRepository 挂载三层记忆仓储（可选注入，保持构造函数向后兼容）。
func (h *AIHandler) SetMemoryRepository(memRepo repository.MemoryRepository) {
	h.memRepo = memRepo
}

func (h *AIHandler) acquireMemWorker() bool {
	h.memWorkerOnce.Do(func() {
		if h.memWorkers == nil {
			h.memWorkers = make(chan struct{}, 4)
		}
	})
	select {
	case h.memWorkers <- struct{}{}:
		return true
	default:
		return false
	}
}

func (h *AIHandler) releaseMemWorker() {
	if h.memWorkers != nil {
		<-h.memWorkers
	}
}

// GetAISettings 返回当前系统的 AI 接入配置信息
func (h *AIHandler) GetAISettings(c *gin.Context) {
	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)
	defaultProvider := "deepseek"
	if strings.Contains(strings.ToLower(baseURL), "generativelanguage.googleapis.com") || strings.Contains(strings.ToLower(model), "gemini") {
		defaultProvider = "gemini"
	}
	provider := h.settingRepo.GetSetting(c.Request.Context(), "ai_provider", defaultProvider)

	maskedKey := ""
	if len(apiKey) > 8 {
		maskedKey = apiKey[:4] + "******" + apiKey[len(apiKey)-4:]
	} else if len(apiKey) > 0 {
		maskedKey = "******"
	}

	c.JSON(http.StatusOK, gin.H{
		"base_url":   baseURL,
		"model":      model,
		"provider":   provider,
		"has_key":    len(apiKey) > 0,
		"masked_key": maskedKey,
	})
}

// UpdateAISettings 保存或更新系统的 AI 接入配置
func (h *AIHandler) UpdateAISettings(c *gin.Context) {
	var req struct {
		BaseURL     string `json:"base_url"`
		Model       string `json:"model"`
		ApiKey      string `json:"api_key"`
		Provider    string `json:"provider"`
		ClearApiKey bool   `json:"clear_api_key"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	type kv struct{ key, val string }
	var updates []kv
	if strings.TrimSpace(req.BaseURL) != "" {
		cleanBase := strings.TrimRight(strings.TrimSpace(req.BaseURL), "/")
		if err := validateAIBaseURL(cleanBase); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		updates = append(updates, kv{"ai_base_url", cleanBase})
	}
	if req.Model != "" {
		updates = append(updates, kv{"ai_model", strings.TrimSpace(req.Model)})
	}
	if req.ClearApiKey {
		updates = append(updates, kv{"ai_api_key", ""})
	} else if req.ApiKey != "" {
		updates = append(updates, kv{"ai_api_key", strings.TrimSpace(req.ApiKey)})
	}
	if req.Provider != "" {
		updates = append(updates, kv{"ai_provider", strings.TrimSpace(req.Provider)})
	}
	for _, u := range updates {
		if err := h.settingRepo.SetSetting(c.Request.Context(), u.key, u.val); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "保存 AI 配置失败"})
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"message": "AI 配置已更新"})
}

func validateAIBaseURL(raw string) error {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || strings.TrimSpace(u.Host) == "" {
		return fmt.Errorf("AI Base URL 无效，必须为合法的 http/https 地址")
	}
	host := strings.ToLower(strings.TrimSpace(u.Hostname()))
	if host == "metadata.google.internal" || strings.HasSuffix(host, ".internal") {
		return fmt.Errorf("禁止访问内网云元数据地址")
	}
	if ip := net.ParseIP(host); ip != nil {
		if ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() || ip.IsMulticast() || ip.IsUnspecified() {
			return fmt.Errorf("禁止访问链路本地/云元数据地址 (%s)", ip.String())
		}
	}
	return nil
}

func isGeminiEndpoint(baseURL string) bool {
	return strings.Contains(strings.ToLower(baseURL), "generativelanguage.googleapis.com")
}

func setAIAuthHeaders(httpReq *http.Request, baseURL, apiKey string) {
	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("Authorization", "Bearer "+apiKey)
	if isGeminiEndpoint(baseURL) {
		httpReq.Header.Set("x-goog-api-key", apiKey)
	}
}

func normalizeChatCompletionsURL(baseURL string) string {
	baseURL = strings.TrimSpace(baseURL)
	baseURL = strings.TrimRight(baseURL, "/")
	baseURL = strings.TrimSuffix(baseURL, "/chat/completions")
	return fmt.Sprintf("%s/chat/completions", baseURL)
}

func doChatCompletion(ctx context.Context, baseURL, apiKey string, reqBody map[string]interface{}, timeout time.Duration) (int, []byte, error) {
	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		return 0, nil, err
	}
	reqURL := normalizeChatCompletionsURL(baseURL)
	if err := validateAIBaseURL(reqURL); err != nil {
		return 0, nil, err
	}
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, reqURL, bytes.NewBuffer(bodyBytes))
	if err != nil {
		return 0, nil, err
	}
	setAIAuthHeaders(httpReq, baseURL, apiKey)

	reqCtx := ctx
	var cancel context.CancelFunc
	if timeout > 0 {
		reqCtx, cancel = context.WithTimeout(ctx, timeout)
		defer cancel()
		httpReq = httpReq.WithContext(reqCtx)
	}
	client := &http.Client{Transport: aiStreamTransport}
	resp, err := client.Do(httpReq)
	if err != nil {
		return 0, nil, err
	}
	defer resp.Body.Close()

	respBytes, readErr := io.ReadAll(io.LimitReader(resp.Body, maxBufferedNonSSEBytes*4))
	return resp.StatusCode, respBytes, readErr
}

// TestAIConnection 测试当前配置的 BaseURL、Model 与 API Key 的连通性与响应时延
func (h *AIHandler) TestAIConnection(c *gin.Context) {
	var req struct {
		BaseURL string `json:"base_url"`
		Model   string `json:"model"`
		ApiKey  string `json:"api_key"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	storedBaseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	baseURL := strings.TrimSpace(req.BaseURL)
	if baseURL == "" {
		baseURL = storedBaseURL
	}
	if err := validateAIBaseURL(baseURL); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	model := req.Model
	if model == "" {
		model = h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	}
	apiKey := req.ApiKey
	if apiKey == "" {
		// 安全：不把已保存的密钥发给与已保存配置不同的新地址
		if normalizeChatCompletionsURL(baseURL) != normalizeChatCompletionsURL(storedBaseURL) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "更换 Base URL 测试时，请同时填入对应的 API Key"})
			return
		}
		apiKey = h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)
	}

	if strings.TrimSpace(apiKey) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请先填入 API Key 密钥"})
		return
	}

	reqBody := map[string]interface{}{
		"model": model,
		"messages": []map[string]string{
			{"role": "user", "content": "Ping"},
		},
		"max_tokens": 10,
	}

	startTime := time.Now()
	statusCode, respBytes, err := doChatCompletion(c.Request.Context(), baseURL, apiKey, reqBody, 15*time.Second)
	duration := time.Since(startTime).Milliseconds()

	if err != nil {
		c.JSON(http.StatusOK, gin.H{
			"success":    false,
			"latency_ms": duration,
			"error":      fmt.Sprintf("连接失败或超时: %v (请检查网络或代理)", err),
		})
		return
	}

	if statusCode != http.StatusOK {
		c.JSON(http.StatusOK, gin.H{
			"success":    false,
			"latency_ms": duration,
			"error":      summarizeUpstreamError(statusCode, respBytes),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success":    true,
		"latency_ms": duration,
		"model":      model,
		"message":    fmt.Sprintf("连通成功！往返时延 %d ms", duration),
	})
}

// ExplainQuestion 调用大模型，支持多模态拓扑图片识别，无网时降级至离线内置引擎（同步接口）
func (h *AIHandler) ExplainQuestion(c *gin.Context) {
	var req models.AIExplainReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	if req.PromptType == "wrong_reason" && strings.TrimSpace(req.CustomPrompt) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请先指明误选的选项"})
		return
	}

	q, err := h.qRepo.GetByID(c.Request.Context(), req.QuestionID)
	if err != nil || q == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "题目未找到"})
		return
	}

	userID := middleware.GetCurrentUserID(c)
	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	if strings.TrimSpace(apiKey) == "" {
		offlineContent := generateOfflineExplanation(q, req.PromptType, req.CustomPrompt)
		h.saveInteractionMemory(c.Request.Context(), userID, "question", strconv.FormatInt(q.ID, 10), q.Title, q.Domain, req.PromptType, req.CustomPrompt, offlineContent, baseURL, model, apiKey)
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线深度引擎 (Offline Expert v2.0)",
			"content": offlineContent,
		})
		return
	}

	systemPrompt, userPrompt, imageURLs := buildQuestionPrompt(q, req.PromptType, req.CustomPrompt)
	systemPrompt = h.injectLearnerMemory(c.Request.Context(), userID, q.Domain, systemPrompt)
	history := h.resolveHistory(c.Request.Context(), userID, "question", strconv.FormatInt(q.ID, 10), req.PromptType, req.History)
	uploadDir := ""
	if h.cfg != nil {
		uploadDir = h.cfg.UploadDir
	}
	reqBody := buildChatCompletionPayloadWithUploadDir(model, systemPrompt, userPrompt, imageURLs, history, false, uploadDir)

	statusCode, respBytes, err := doChatCompletion(c.Request.Context(), baseURL, apiKey, reqBody, 90*time.Second)
	if err != nil || statusCode != http.StatusOK {
		offlineContent := generateOfflineExplanation(q, req.PromptType, req.CustomPrompt)
		h.saveInteractionMemory(c.Request.Context(), userID, "question", strconv.FormatInt(q.ID, 10), q.Title, q.Domain, req.PromptType, req.CustomPrompt, offlineContent, baseURL, model, "")
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线引擎 (服务响应异常，已自动兜底)",
			"content": offlineContent,
		})
		return
	}

	var aiResp struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}

	if err := json.Unmarshal(respBytes, &aiResp); err != nil || len(aiResp.Choices) == 0 {
		offlineContent := generateOfflineExplanation(q, req.PromptType, req.CustomPrompt)
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线引擎 (解析兜底)",
			"content": offlineContent,
		})
		return
	}

	answerText := aiResp.Choices[0].Message.Content
	h.saveInteractionMemory(c.Request.Context(), userID, "question", strconv.FormatInt(q.ID, 10), q.Title, q.Domain, req.PromptType, req.CustomPrompt, answerText, baseURL, model, apiKey)
	c.JSON(http.StatusOK, gin.H{
		"model":   model,
		"content": answerText,
	})
}

// ExplainQuestionStream 通过 SSE (Server-Sent Events) 流式推送 AI 解题分析（毫秒级打字机体验）
func (h *AIHandler) ExplainQuestionStream(c *gin.Context) {
	var req models.AIExplainReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}

	if req.PromptType == "wrong_reason" && strings.TrimSpace(req.CustomPrompt) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请先指明误选的选项"})
		return
	}

	q, err := h.qRepo.GetByID(c.Request.Context(), req.QuestionID)
	if err != nil || q == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "题目未找到"})
		return
	}

	userID := middleware.GetCurrentUserID(c)
	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	systemPrompt, userPrompt, imageURLs := buildQuestionPrompt(q, req.PromptType, req.CustomPrompt)
	systemPrompt = h.injectLearnerMemory(c.Request.Context(), userID, q.Domain, systemPrompt)
	history := h.resolveHistory(c.Request.Context(), userID, "question", strconv.FormatInt(q.ID, 10), req.PromptType, req.History)
	offlineFallback := generateOfflineExplanation(q, req.PromptType, req.CustomPrompt)

	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, userPrompt, imageURLs, history, offlineFallback, func(fullText string) {
		h.saveInteractionMemory(context.Background(), userID, "question", strconv.FormatInt(q.ID, 10), q.Title, q.Domain, req.PromptType, req.CustomPrompt, fullText, baseURL, model, apiKey)
	})
}

// ExplainCaseStream 流式针对软考下午案例大题进行 AI 拓扑深度剖析与华为命令填空答疑
func (h *AIHandler) ExplainCaseStream(c *gin.Context) {
	var req models.AICaseExplainReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	cs, err := h.caseRepo.GetCaseByID(c.Request.Context(), req.CaseID)
	if err != nil || cs == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "未找到对应的下午案例大题"})
		return
	}

	userID := middleware.GetCurrentUserID(c)
	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	systemPrompt, userPrompt, imageURLs := buildCasePrompt(cs, req.PromptType, req.CustomPrompt)
	systemPrompt = h.injectLearnerMemory(c.Request.Context(), userID, cs.Category, systemPrompt)
	history := h.resolveHistory(c.Request.Context(), userID, "case", cs.ID, req.PromptType, req.History)
	offlineFallback := generateOfflineCaseExplanation(cs, req.PromptType, req.CustomPrompt)

	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, userPrompt, imageURLs, history, offlineFallback, func(fullText string) {
		h.saveInteractionMemory(context.Background(), userID, "case", cs.ID, cs.Title, cs.Category, req.PromptType, req.CustomPrompt, fullText, baseURL, model, apiKey)
	})
}

// ExplainKnowledgeStream 流式针对软考考纲知识点进行 AI 提炼速记口诀与高仿真测验题生成
func (h *AIHandler) ExplainKnowledgeStream(c *gin.Context) {
	var req models.AIKnowledgeExplainReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	art, err := h.getKnowledgeArticle(c.Request.Context(), req.ArticleID)
	if err != nil || art == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "未找到对应的知识精讲文章"})
		return
	}

	userID := middleware.GetCurrentUserID(c)
	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	systemPrompt, userPrompt := buildKnowledgePrompt(art, req.PromptType, req.CustomPrompt)
	systemPrompt = h.injectLearnerMemory(c.Request.Context(), userID, art.RelatedDomain, systemPrompt)
	history := h.resolveHistory(c.Request.Context(), userID, "knowledge", art.ID, req.PromptType, req.History)
	offlineFallback := generateOfflineKnowledgeExplanation(art, req.PromptType, req.CustomPrompt)

	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, userPrompt, nil, history, offlineFallback, func(fullText string) {
		h.saveInteractionMemory(context.Background(), userID, "knowledge", art.ID, art.Title, art.RelatedDomain, req.PromptType, req.CustomPrompt, fullText, baseURL, model, apiKey)
	})
}

// ExplainLabStream 流式针对华为 VRP 命令行实操实验进行 AI 实时配置排错与指导
func (h *AIHandler) ExplainLabStream(c *gin.Context) {
	var req models.AILabDiagnoseReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	lab, err := h.labRepo.GetScenarioByID(c.Request.Context(), req.LabID)
	if err != nil || lab == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "未找到对应的 VRP 实操场景"})
		return
	}

	userID := middleware.GetCurrentUserID(c)
	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	systemPrompt, userPrompt := buildLabPrompt(lab, req)
	systemPrompt = h.injectLearnerMemory(c.Request.Context(), userID, models.DomainRoutingSwitch, systemPrompt)
	history := h.resolveHistory(c.Request.Context(), userID, "lab", lab.ID, req.PromptType, req.History)
	offlineFallback := generateOfflineLabDiagnosis(lab, req)

	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, userPrompt, nil, history, offlineFallback, func(fullText string) {
		h.saveInteractionMemory(context.Background(), userID, "lab", lab.ID, lab.Title, models.DomainRoutingSwitch, req.PromptType, req.CustomPrompt, fullText, baseURL, model, apiKey)
		if len(req.FailedChecks) > 0 && h.memRepo != nil && userID > 0 {
			_, _ = h.memRepo.UpsertUserMemory(context.Background(), &models.UserMemory{
				UserID:    userID,
				Category:  "weakness",
				Domain:    models.DomainRoutingSwitch,
				Summary:   fmt.Sprintf("VRP 实操【%s】仍有未通检查点：%s", lab.Title, clipRunes(req.FailedChecks[0], 60)),
				SourceRef: "lab:" + lab.ID,
				Weight:    1.2,
			})
		}
	})
}

func (h *AIHandler) getKnowledgeArticle(ctx context.Context, id string) (*models.KnowledgeArticle, error) {
	articles, err := h.knowledgeRepo.GetArticles(ctx)
	if err != nil {
		return nil, err
	}
	for i := range articles {
		if articles[i].ID == id {
			return &articles[i], nil
		}
	}
	return nil, fmt.Errorf("article not found")
}

const (
	aiStreamOverallTimeout = 10 * time.Minute // 单次流式请求总时长上限
	aiStreamIdleTimeout    = 60 * time.Second // 上游连续无数据的最长等待
	maxBufferedNonSSEBytes = 1 << 20          // 非 SSE 响应缓存上限
)

// aiStreamTransport 为流式请求共享的 Transport，复用连接而不是每次请求 Clone。
var aiStreamTransport = func() *http.Transport {
	t := http.DefaultTransport.(*http.Transport).Clone()
	t.ResponseHeaderTimeout = 30 * time.Second
	return t
}()

// streamAIChatRequest 统一的大模型流式传输与离线高可用兜底调度器
func (h *AIHandler) streamAIChatRequest(
	c *gin.Context,
	baseURL, model, apiKey string,
	systemPrompt, userPrompt string,
	imageURLs []string,
	history []models.AIChatMessage,
	fallbackText string,
) {
	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, userPrompt, imageURLs, history, fallbackText, nil)
}

func (h *AIHandler) streamAIChatRequestWithHook(
	c *gin.Context,
	baseURL, model, apiKey string,
	systemPrompt, userPrompt string,
	imageURLs []string,
	history []models.AIChatMessage,
	fallbackText string,
	onComplete func(fullText string),
) {
	setSSEHeaders(c)

	finishOffline := func(txt string) {
		if streamOfflineText(c, txt) && onComplete != nil {
			onComplete(txt)
		}
	}

	if strings.TrimSpace(apiKey) == "" {
		finishOffline(fallbackText)
		return
	}

	uploadDir := ""
	if h.cfg != nil {
		uploadDir = h.cfg.UploadDir
	}
	reqBody := buildChatCompletionPayloadWithUploadDir(model, systemPrompt, userPrompt, imageURLs, history, true, uploadDir)
	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		streamSSEError(c, "构建流式请求失败: "+err.Error())
		return
	}

	reqURL := normalizeChatCompletionsURL(baseURL)
	if err := validateAIBaseURL(reqURL); err != nil {
		finishOffline(fmt.Sprintf("> ⚠️ **AI 接口配置无效**: %s\n\n%s", err.Error(), fallbackText))
		return
	}
	ctx, cancel := context.WithTimeout(c.Request.Context(), aiStreamOverallTimeout)
	defer cancel()
	httpReq, err := http.NewRequestWithContext(ctx, "POST", reqURL, bytes.NewBuffer(bodyBytes))
	if err != nil {
		streamSSEError(c, "创建 HTTP 请求失败")
		return
	}

	setAIAuthHeaders(httpReq, baseURL, apiKey)
	httpReq.Header.Set("Accept", "text/event-stream")

	client := &http.Client{Transport: aiStreamTransport}
	resp, err := client.Do(httpReq)
	if err != nil {
		// 网络连接失败：自动降级为离线引擎流式推送
		finishOffline(fallbackText)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		respBytes, _ := io.ReadAll(io.LimitReader(resp.Body, 64<<10))
		offlineContent := fmt.Sprintf("> ⚠️ **在线模型连接提示**: %s\n\n%s", summarizeUpstreamError(resp.StatusCode, respBytes), fallbackText)
		finishOffline(offlineContent)
		return
	}

	// 空闲超时：上游发完响应头后长时间无数据则取消请求，避免连接与 goroutine 一直挂起
	idleTimer := time.AfterFunc(aiStreamIdleTimeout, cancel)
	defer idleTimer.Stop()

	reader := bufio.NewReader(resp.Body)
	hasOutput := false
	sentDone := false
	streamAborted := false
	var rawBuf bytes.Buffer // 上游忽略 stream:true 返回整段 JSON 时，缓存非 data: 行
	var fullOut strings.Builder
	appendOut := func(s string) {
		if fullOut.Len() < 64<<10 {
			fullOut.WriteString(s)
		}
	}
	for {
		line, err := reader.ReadString('\n')
		idleTimer.Reset(aiStreamIdleTimeout)
		// 先处理本次读到的内容，防止上游最后一行无换行符时与 io.EOF 一同返回而被丢弃
		trimmed := strings.TrimSpace(line)
		if trimmed != "" && !strings.HasPrefix(trimmed, ":") && !strings.HasPrefix(trimmed, "data:") && rawBuf.Len() < maxBufferedNonSSEBytes {
			rawBuf.WriteString(trimmed)
			rawBuf.WriteByte('\n')
		}
		if trimmed != "" && !strings.HasPrefix(trimmed, ":") && strings.HasPrefix(trimmed, "data:") {
			dataPayload := strings.TrimSpace(strings.TrimPrefix(trimmed, "data:"))
			if dataPayload == "[DONE]" {
				if !hasOutput {
					break
				}
				_, _ = c.Writer.Write([]byte("data: [DONE]\n\n"))
				c.Writer.Flush()
				sentDone = true
				break
			}

			var chunk struct {
				Choices []struct {
					Delta struct {
						Content string `json:"content"`
					} `json:"delta"`
				} `json:"choices"`
			}

			if uErr := json.Unmarshal([]byte(dataPayload), &chunk); uErr == nil && len(chunk.Choices) > 0 {
				deltaText := chunk.Choices[0].Delta.Content
				if deltaText != "" {
					hasOutput = true
					appendOut(deltaText)
					sendSSEChunk(c, deltaText)
				}
			}
		}

		if err != nil {
			if err != io.EOF {
				streamAborted = true
				streamSSEError(c, "读取流中断")
				sentDone = true
			}
			break
		}
	}
	if sentDone {
		if hasOutput && !streamAborted && c.Request.Context().Err() == nil && onComplete != nil {
			onComplete(fullOut.String())
		}
		return
	}
	if !hasOutput {
		if content := parseNonSSEContent(rawBuf.Bytes()); content != "" {
			sendSSEChunk(c, content)
			appendOut(content)
			hasOutput = true
		}
	}
	if !hasOutput {
		finishOffline("> ⚠️ **在线模型未返回有效内容，已自动切换离线引擎**：\n\n" + fallbackText)
		return
	}
	_, _ = c.Writer.Write([]byte("data: [DONE]\n\n"))
	c.Writer.Flush()
	if onComplete != nil {
		onComplete(fullOut.String())
	}
}

// parseNonSSEContent 从非 SSE 的完整 JSON 响应中提取 choices[0].message.content。
func parseNonSSEContent(raw []byte) string {
	raw = bytes.TrimSpace(raw)
	if len(raw) == 0 {
		return ""
	}
	var full struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}
	if json.Unmarshal(raw, &full) != nil || len(full.Choices) == 0 {
		return ""
	}
	return full.Choices[0].Message.Content
}

// summarizeUpstreamError 只保留状态码与 error.message，并截断到约 300 字符，避免把 HTML 错误页或密钥片段原样展示。
func summarizeUpstreamError(status int, body []byte) string {
	msg := ""
	var e struct {
		Error struct {
			Message string `json:"message"`
		} `json:"error"`
	}
	if json.Unmarshal(body, &e) == nil {
		msg = strings.TrimSpace(e.Error.Message)
	}
	if r := []rune(msg); len(r) > 300 {
		msg = string(r[:300]) + "…"
	}
	if msg == "" {
		return fmt.Sprintf("HTTP %d", status)
	}
	return fmt.Sprintf("HTTP %d: %s", status, msg)
}

// DiagnoseStudyReport 调用大模型对用户当前备考大数据（错题分布、知识域胜率）进行全局 AI 深度诊断
func (h *AIHandler) DiagnoseStudyReport(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.AIDiagnoseReq
	if c.Request.Body != nil {
		_ = c.ShouldBindJSON(&req)
	}
	subject := strings.TrimSpace(req.Subject)

	diagnosisPrompt, weakSummary, err := h.buildDiagnosticPrompt(c.Request.Context(), userID, subject)
	if err != nil {
		offline := h.generateOfflineDiagnosticReport(c.Request.Context(), userID, subject)
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线专家评估 (统计数据暂不可用，已自动兜底)",
			"content": offline,
		})
		return
	}

	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	if strings.TrimSpace(apiKey) == "" {
		offline := h.generateOfflineDiagnosticReport(c.Request.Context(), userID, subject)
		h.saveReportAndWeakMemory(c.Request.Context(), userID, "diagnosis", subject, "离线专家引擎", offline, weakSummary)
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线专家评估",
			"content": offline,
		})
		return
	}

	systemPrompt := h.injectLearnerMemory(c.Request.Context(), userID, "", `你是一名拥有20年软考网络工程师命题研究经验的首席教研架构师与督导教练。
请根据学员的真实做题记录、各大知识域掌握胜率与高频丢分考点，输出一份结构严谨、直击要害、富有针对性的《软考个人核心盲区归因报告与考前抢分急救方案》。`)

	reqBody := map[string]interface{}{
		"model": model,
		"messages": []map[string]string{
			{"role": "system", "content": systemPrompt},
			{"role": "user", "content": diagnosisPrompt},
		},
		"temperature": 0.3,
	}

	statusCode, respBytes, err := doChatCompletion(c.Request.Context(), baseURL, apiKey, reqBody, 90*time.Second)
	if err != nil || statusCode != http.StatusOK {
		offline := h.generateOfflineDiagnosticReport(c.Request.Context(), userID, subject)
		h.saveReportAndWeakMemory(c.Request.Context(), userID, "diagnosis", subject, "离线专家引擎", offline, weakSummary)
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线专家评估 (网络不可用已自动兜底)",
			"content": offline,
		})
		return
	}

	var aiResp struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}

	if err := json.Unmarshal(respBytes, &aiResp); err != nil || len(aiResp.Choices) == 0 {
		offline := h.generateOfflineDiagnosticReport(c.Request.Context(), userID, subject)
		c.JSON(http.StatusOK, gin.H{
			"model":   "内置架构师离线专家评估",
			"content": offline,
		})
		return
	}

	content := aiResp.Choices[0].Message.Content
	h.saveReportAndWeakMemory(c.Request.Context(), userID, "diagnosis", subject, model, content, weakSummary)
	c.JSON(http.StatusOK, gin.H{
		"model":   model,
		"content": content,
	})
}

// DiagnoseStudyReportStream 流式输出 AI 备考诊断报告
func (h *AIHandler) DiagnoseStudyReportStream(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.AIDiagnoseReq
	if c.Request.Body != nil {
		_ = c.ShouldBindJSON(&req)
	}
	subject := strings.TrimSpace(req.Subject)

	diagnosisPrompt, weakSummary, err := h.buildDiagnosticPrompt(c.Request.Context(), userID, subject)
	if err != nil {
		setSSEHeaders(c)
		streamOfflineText(c, "> ⚠️ **学习统计数据暂时无法读取，以下为通用离线报告**：\n\n"+h.generateOfflineDiagnosticReport(c.Request.Context(), userID, subject))
		return
	}

	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	systemPrompt := h.injectLearnerMemory(c.Request.Context(), userID, "", `你是一名拥有20年软考网络工程师命题研究经验的首席教研架构师与督导教练。
请根据学员的真实做题记录、各大知识域掌握胜率与高频丢分考点，输出一份结构严谨、直击要害、富有针对性的《软考个人核心盲区归因报告与考前抢分急救方案》。`)
	offlineReport := h.generateOfflineDiagnosticReport(c.Request.Context(), userID, subject)
	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, diagnosisPrompt, nil, nil, offlineReport, func(fullText string) {
		usedModel := model
		if strings.TrimSpace(apiKey) == "" {
			usedModel = "离线专家引擎"
		}
		h.saveReportAndWeakMemory(context.Background(), userID, "diagnosis", subject, usedModel, fullText, weakSummary)
	})
}

const minDomainAttempts = 3 // 作答题数不足时正确率不具代表性

// pickWeakDomains 在作答题数足够且正确率 < 70% 的知识域中，按正确率升序取最薄弱的 n 个。
func pickWeakDomains(stats []models.DomainStat, n int) []string {
	cand := make([]models.DomainStat, 0, len(stats))
	for _, ds := range stats {
		if ds.Total >= minDomainAttempts && ds.Accuracy < 70 {
			cand = append(cand, ds)
		}
	}
	sort.SliceStable(cand, func(i, j int) bool { return cand[i].Accuracy < cand[j].Accuracy })
	var out []string
	for _, ds := range cand {
		if len(out) >= n {
			break
		}
		out = append(out, fmt.Sprintf("%s（正确率 %.0f%%）", ds.Domain, ds.Accuracy))
	}
	return out
}

// WeaknessQuizStream 基于用户最薄弱的 2 个知识域，流式生成 3 道今日扫雷微测题
func (h *AIHandler) WeaknessQuizStream(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.AIDiagnoseReq
	if c.Request.Body != nil {
		_ = c.ShouldBindJSON(&req)
	}
	subject := strings.TrimSpace(req.Subject)

	domainStats, _ := h.statsRepo.GetDomainAccuracyStats(c.Request.Context(), userID, subject)
	wrongQuestions, _ := h.quizRepo.GetWrongBookQuestions(c.Request.Context(), userID, subject)

	weakDomains := pickWeakDomains(domainStats, 2)
	if len(weakDomains) == 0 {
		if subject == "信息安全工程师" {
			weakDomains = []string{"密码学基础与应用", "系统与主机安全"}
		} else {
			weakDomains = []string{"路由与交换技术", "计算机网络基础"}
		}
	}

	var wrongTopics strings.Builder
	for i, wq := range wrongQuestions {
		if i >= 3 {
			break
		}
		wrongTopics.WriteString(fmt.Sprintf("- [%s] %s\n", wq.Domain, wq.Title))
	}

	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	systemPrompt := h.injectLearnerMemory(c.Request.Context(), userID, "", `你是一名软考冲刺督导名师。请根据学员最薄弱的知识域与近期错题，现场命制 3 道短小精悍、直击考场高频陷阱的【5分钟弱项扫雷微测单选题】。
要求：每题给出题干与 A/B/C/D 选项，并将答案与解析包裹在 <details><summary>👉 点击核对第 N 题答案与解析</summary>...</details> 折叠块中防止提前剧透。`)

	userPrompt := fmt.Sprintf("【学员当前最薄弱知识域】：%s\n【近期代表错题】：\n%s\n请立即命制 3 道针对性微测题！", strings.Join(weakDomains, "、"), wrongTopics.String())

	offlineQuiz := fmt.Sprintf(`### 🎯 【今日 5 分钟弱项扫雷微测（离线精选）】
**重点扫雷知识域**：%s

---

**第 1 题**：某企业内网使用 `+"`192.168.10.0/26`"+` 网段，该子网中最多可分配给主机的有效 IP 地址数量与广播地址分别是（ ）。
- A. 62 个，192.168.10.63
- B. 64 个，192.168.10.63
- C. 62 个，192.168.10.64
- D. 30 个，192.168.10.31

<details>
<summary>👉 点击核对第 1 题答案与解析</summary>

- **正确答案**：**A**
- **解析**：`+"`/26`"+` 主机位为 6 位，块大小（步长）为 64。网络地址 `+"`192.168.10.0`"+`，下一网段起始为 64，故广播地址为 `+"`192.168.10.63`"+`，有效主机数为 $2^6 - 2 = 62$。

</details>

---

**第 2 题**：在 OSPF 协议中，当两台非 DR/BDR 路由器（DROther）在广播型多路访问网络上交互时，它们的邻居状态最终将稳定停留在（ ）。
- A. Init
- B. 2-Way
- C. ExStart
- D. Full

<details>
<summary>👉 点击核对第 2 题答案与解析</summary>

- **正确答案**：**B**
- **解析**：在广播/NBMA 网络中，DROther 之间只互发 Hello 维持 **2-Way** 双向通信状态，仅与 DR 和 BDR 建立 **Full** 完全邻接关系，以降低 LSA 泛洪开销。

</details>

---

**第 3 题**：在华为 VRP 交换机上，希望接口 `+"`GE0/0/1`"+` 作为 Trunk 链路允许 VLAN 10 和 VLAN 20 通过，下列命令序列中必不可少的是（ ）。
- A. `+"`port link-type access`"+`
- B. `+"`port trunk pvid vlan 10`"+`
- C. `+"`port trunk allow-pass vlan 10 20`"+`
- D. `+"`stp edged-port enable`"+`

<details>
<summary>👉 点击核对第 3 题答案与解析</summary>

- **正确答案**：**C**
- **解析**：Trunk 端口配置必须包含 `+"`port link-type trunk`"+` 与 `+"`port trunk allow-pass vlan ...`"+`，仅修改 PVID 并不能放行对应 VLAN 流量。

</details>`, strings.Join(weakDomains, "、"))

	h.streamAIChatRequestWithHook(c, baseURL, model, apiKey, systemPrompt, userPrompt, nil, nil, offlineQuiz, func(fullText string) {
		usedModel := model
		if strings.TrimSpace(apiKey) == "" {
			usedModel = "离线扫雷引擎"
		}
		if h.memRepo != nil && userID > 0 {
			_, _ = h.memRepo.SaveAIReport(context.Background(), &models.AIReportSnapshot{
				UserID:     userID,
				ReportType: "weakness_quiz",
				Subject:    subject,
				Model:      usedModel,
				Content:    fullText,
			})
		}
	})
}

// ======================= 内部辅助与多模态解析逻辑 =======================

func setSSEHeaders(c *gin.Context) {
	c.Header("Content-Type", "text/event-stream; charset=utf-8")
	c.Header("Cache-Control", "no-cache")
	c.Header("X-Accel-Buffering", "no")
	c.Writer.Flush()
}

func sendSSEChunk(c *gin.Context, text string) {
	msgBytes, _ := json.Marshal(gin.H{"chunk": text})
	fmt.Fprintf(c.Writer, "data: %s\n\n", msgBytes)
	c.Writer.Flush()
}

func streamSSEError(c *gin.Context, errMsg string) {
	msgBytes, _ := json.Marshal(gin.H{"error": errMsg})
	fmt.Fprintf(c.Writer, "data: %s\n\n", msgBytes)
	c.Writer.Write([]byte("data: [DONE]\n\n"))
	c.Writer.Flush()
}

func streamOfflineText(c *gin.Context, content string) bool {
	ctx := c.Request.Context()
	lines := strings.Split(content, "\n")
	for _, l := range lines {
		select {
		case <-ctx.Done():
			return false
		default:
		}
		sendSSEChunk(c, l+"\n")
		select {
		case <-ctx.Done():
			return false
		case <-time.After(15 * time.Millisecond): // 平滑微打字机动效，支持客户端随时中断
		}
	}
	c.Writer.Write([]byte("data: [DONE]\n\n"))
	c.Writer.Flush()
	return true
}

func buildQuestionPrompt(q *models.Question, promptType, customPrompt string) (systemPrompt, userPrompt string, imageURLs []string) {
	systemPrompt = `你是一名拥有20年网络规划经验的全球顶尖级网络架构师，同时也是软考网络工程师和技术英语教学专家。
你的回答应该：
1. 深入浅出、大白话结合底层网络协议原理（如以太网帧、IP头部、TCP状态机、BGP选路口诀、OSPF LSA类型或华为VRP配置）进行剖析；
2. 逻辑严谨、步骤清晰，使用 Markdown 格式排版；
3. 若题目中含有网络拓扑图、协议报文格式图或命令输出截图，请务必结合拓扑图中的设备接口（如 GE0/0/1）、IP 地址规划、VLAN 标记与拓扑链路流向进行逐一推导。
4. 重点突出考点容易混淆的坑点。`

	optionsText := strings.Join(q.Options, "\n")
	imageURLs = extractImageURLs(q.Title, q.Explanation)

	switch promptType {
	case "variant":
		userPrompt = fmt.Sprintf(`基于以下这道【%s · %s】题目及其考点，请帮我生成 1 道高质量的变式强化题：

【原题题干】：%s
【原题选项】：
%s
【原题答案】：%s

要求：
1. 请提供全新的背景情境或不同计算参数（如果是子网计算或路由汇总，请换一套IP）；
2. 给出 4 个选项（A/B/C/D）；
3. 给出正确答案；
4. 给出详细严谨的解题演算与解析过程。`, q.Subject, q.Domain, q.Title, optionsText, q.Answer)

	case "grammar":
		userPrompt = fmt.Sprintf(`请帮我从技术英语语法与长难句视角深度剖析这道软考题：

【题目原文】：%s
【官方参考解析】：%s

要求：
1. 提取题干中出现的核心计算机专业英语词汇（附音标、词性与考频意项）；
2. 拆解题目中的长难句语法结构（主谓宾、定语从句、分词短语等）；
3. 给出地道的学术技术翻译；
4. 传授软考英语题“不查词典秒抓关键词”的应试解题技巧。`, q.Title, q.Explanation)

	case "custom":
		userPrompt = fmt.Sprintf(`关于以下这道题目，我有特定疑问：
【题干】：%s
【选项】：
%s
【正确答案】：%s
【官方解析】：%s

【我的追问】：
%s

请架构师老师针对我的疑问进行深入解答。`, q.Title, optionsText, q.Answer, q.Explanation, customPrompt)

	case "wrong_reason":
		userPrompt = fmt.Sprintf(`我在做这道【%s · %s】真题时，误选了选项【%s】（本题标准答案是【%s】）。

【题目题干】：%s
【全量选项】：
%s
【官方参考解析】：%s

请作为国家软考网络工程师命题研究组与评卷组专家，为我进行【错选智能归因与混淆陷阱深度诊断】：
1. 【错因精准归因】：我为什么会误选【%s】？该选项设置了怎样的认知盲区、思维定势或相似概念混淆陷阱？
2. 【核心差异对比】：选项【%s】与标准答案【%s】在底层网络协议机制、配置参数或应用场景上的本质区别是什么？请给出直观的对比表格或推导。
3. 【考场避坑心法】：传授一句一针见血的避坑记忆口诀或辨析方法，确保下次遇到类似考点绝不再错！`, q.Subject, q.Domain, customPrompt, q.Answer, q.Title, optionsText, q.Explanation, customPrompt, customPrompt, q.Answer)

	default: // "explain"
		userPrompt = fmt.Sprintf(`请作为软考首席导师，为我深度解析这道软考网络工程师真题：

【科目】：%s
【知识域】：%s
【题干】：%s
【选项】：
%s
【标准答案】：%s
【官方简析】：%s

请按以下结构回答：
### 🎯 核心考点定位
### 🔍 选项逐一剖析 (为什么选 %s，其他选项为什么错)
### 💡 架构师底层原理 (协议报文/拓扑流转/计算推导)
### ⚡ 考场避坑黄金口诀`, q.Subject, q.Domain, q.Title, optionsText, q.Answer, q.Explanation, q.Answer)
	}

	return systemPrompt, userPrompt, imageURLs
}

func buildCasePrompt(cs *models.AfternoonCase, promptType, customPrompt string) (systemPrompt, userPrompt string, imageURLs []string) {
	systemPrompt = `你是一名精通软考网络工程师（科目二：下午案例分析）与华为 HCIE 路由交换/数通架构师认证的首席专家。
你的任务是协助考生攻坚下午案例大题（包括企业网络规划、VLAN/Trunk、STP/MSTP、OSPF多区域配置、VRRP双机热备、NAT/ACL策略路由、IPSec VPN、Linux/Windows网络服务与网络安全加固）。
回答要求：
1. 结合案例背景拓扑、网段规划表与华为/通用网络设备的交互机制，给出逻辑缜密、层次清晰的技术剖析；
2. 涉及华为 VRP 配置命令时，命令必须完全符合真题评分标准（如系统视图 sys、接口视图配置、精确到具体掩码位数或通配符反掩码）；
3. Markdown 格式排版美观，公式与表格清晰，重点标注容易被扣分的“命题陷阱”。`

	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("【案例标题】：%s (%s · %s)\n", cs.Title, cs.Year, cs.Category))
	sb.WriteString(fmt.Sprintf("【案例背景与网络拓扑说明】：\n%s\n", cs.Background))
	if cs.TopologyText != "" {
		sb.WriteString(fmt.Sprintf("【拓扑图文字补充/结构】：\n%s\n", cs.TopologyText))
	}
	sb.WriteString("\n【问题与小题填空列表】：\n")
	for _, q := range cs.Questions {
		sb.WriteString(fmt.Sprintf("### 问题 %d：%s\n%s\n", q.SubIndex, q.Title, q.Question))
		for _, b := range q.Blanks {
			ansStr := strings.Join(b.Answers, " 或 ")
			sb.WriteString(fmt.Sprintf("- 空格 (%d) [分值:%d分]: 标准答案参考: %s；解析: %s\n", b.Index, b.Score, ansStr, b.Explanation))
		}
		if q.Explanation != "" {
			sb.WriteString(fmt.Sprintf("小题官方总体解析: %s\n", q.Explanation))
		}
		sb.WriteString("\n")
	}

	caseContext := sb.String()
	imageURLs = extractImageURLs(cs.Background, cs.TopologyText)
	for _, q := range cs.Questions {
		imageURLs = append(imageURLs, extractImageURLs(q.Question, q.Explanation)...)
	}

	switch promptType {
	case "topo", "topo_analysis":
		userPrompt = fmt.Sprintf(`请针对以下软考网络工程师下午案例大题，进行【网络拓扑与背景需求深度解构】：

%s

请按以下模块深度剖析：
1. 【整体网络架构与拓扑角色剖析】：核心层、汇聚层、接入层以及边界出口设备的分工与互联规划。
2. 【关键技术与数据流向梳理】：分析 VLAN 规划、路由协议（如 OSPF/BGP/静态路由）配置逻辑及高可用容灾设计（VRRP/MSTP/双上行）。
3. 【案例题核心命题意图与破局关键】：命题老师出这道题想考查什么？快速看懂拓扑图和地址分配表的绝招。
4. 【考场高频丢分警示】：考生在面对此类拓扑时最容易犯的错误。`, caseContext)

	case "cli", "cli_guide":
		userPrompt = fmt.Sprintf(`请针对以下软考网络工程师下午案例大题各小题的填空与命令行配置，进行【华为 VRP 命令行逐空答疑与考点精讲】：

%s

请按以下要求剖析：
1. 【逐空答疑与命令精讲】：针对案例中的每个空格 (1), (2), (3)...，详细讲解为什么填该命令，解释命令的每一个关键字与参数含义（如 network 后的通配符掩码、ospf 进程号与区域号、trunk allow-pass 与 pvid 区别）。
2. 【等效命令与容错范围】：在软考判分标准中，哪些等效写法可给分？哪些细微错误（如多敲空格、缩写错误、掩码位数写错）会导致零分？
3. 【现场配置避坑口诀】：总结针对本题配置命令的速记记忆口诀。`, caseContext)

	case "custom":
		userPrompt = fmt.Sprintf(`针对以下软考网络工程师下午案例大题，学员提出了个性化疑问：

%s

【学员的追问疑问】：
%s

请作为资深网络架构师与软考导师，结合案例背景与拓扑，用清晰易懂的语言为学员进行针对性推导与答疑！`, caseContext, customPrompt)

	default: // 综合剖析
		userPrompt = fmt.Sprintf(`请为我全面精解以下软考网络工程师下午案例大题：

%s

请从：1. 案例技术背景与拓扑流向；2. 各小题填空核心逻辑与命令推导；3. 阅卷老师采分点与答题规范；三个维度进行全面解析。`, caseContext)
	}

	return systemPrompt, userPrompt, imageURLs
}

func buildKnowledgePrompt(art *models.KnowledgeArticle, promptType, customPrompt string) (systemPrompt, userPrompt string) {
	systemPrompt = `你是一名精通软考网络工程师全科考纲（从计算机底层基础、数通路由交换、网络安全到云计算）的首席名师。
你的回答通俗生动、直击考点本质，善于使用形象的比喻、工整的速记顺口溜与高仿真考题来帮助学员强化记忆。使用规范的 Markdown 格式输出。`

	switch promptType {
	case "mnemonics", "mnemonic":
		userPrompt = fmt.Sprintf(`请针对软考网络工程师以下核心考点，提炼【AI 考场黄金速记口诀与速算心法】：

【考点主题】：%s
【所属分类】：%s · 难度: %s
【核心速记公式/法则】：%s
【官方详细精讲】：
%s

请按以下模块提炼：
1. 💡 【一句话秒记口诀 / 顺口溜】：押韵易记，考场上读一遍题立刻能在脑海中反射出来；
2. ⚡ 【极速解题心法 / 对比记忆表】：将最容易混淆的参数、数字或协议特性整理为极简对比表或心算法；
3. 🎯 【软考命题潜规则与出题套路提示】：告诉学员考卷上通常会怎么考、怎么挖坑。`, art.Title, art.Category, art.Difficulty, art.KeyFormula, art.Content)

	case "quiz", "quiz_generate":
		userPrompt = fmt.Sprintf(`请基于软考网络工程师以下核心考点，为我生成 2 道高质量的【高仿真上午单项选择题】：

【考点主题】：%s
【所属分类】：%s
【核心速记公式/法则】：%s
【知识点参考正文】：
%s

出题要求：
1. 严格契合全国软考网络工程师上午科目一的真实命题语言风格与难度梯度；
2. 每道题包含：
   - 题干（创设真实的工程或技术情境）；
   - 4 个选项（A、B、C、D），其中干扰项必须具备高度迷惑性；
3. **防剧透排版（必须严格遵守）**：每道题的「正确答案」与「详尽选项辨析」请务必包裹在 HTML 折叠标签中，格式如下：
<details>
<summary>👉 点击核对第 N 题答案与深度解析</summary>

- **正确答案**：X
- **深度解析**：...

</details>`, art.Title, art.Category, art.KeyFormula, art.Content)

	case "custom":
		userPrompt = fmt.Sprintf(`学员在研读软考网络工程师知识点【%s】（分类: %s）时，提出了以下深度疑问：

【知识点正文参考】：
%s

【学员的追问】：
%s

请架构师老师用最通俗透彻且技术过硬的语言，结合实际网络工程现场场景，为学员深度答疑。`, art.Title, art.Category, art.Content, customPrompt)

	default:
		userPrompt = fmt.Sprintf(`请对以下软考网络工程师核心考点进行深度精讲与考情串联：

【考点主题】：%s (%s)
【公式/核心】：%s
【正文】：
%s

请从考纲定位、底层技术原理、典型考试真题考法三个方面进行升华精讲。`, art.Title, art.Category, art.KeyFormula, art.Content)
	}

	return systemPrompt, userPrompt
}

func buildLabPrompt(lab *models.LabScenario, req models.AILabDiagnoseReq) (systemPrompt, userPrompt string) {
	systemPrompt = `你是一名拥有20年华为数通 HCIE 实战与软考网络工程师阅卷经验的 VRP 命令行实操导师。
你的任务是根据学员当前的虚拟设备内存配置快照、最近敲过的命令以及尚未通过的评分检查点，帮学员快速定位配置漏项、视图错误或参数错误（如反掩码、VLAN放行、PVID、OSPF区域、NAT出接口等）。
回答要求：
1. 先一针见血指出当前卡住的核心原因；
2. 给出精确可执行的华为 VRP 命令行修复步骤（明确标出需要进入哪一层视图，如 [Switch-A]、[Switch-A-GigabitEthernet0/0/1]）；
3. 不直接剧透整套参考答案，而是聚焦于尚未通过的检查点进行启发式排错。`

	recentCmds := "（暂无历史命令）"
	if len(req.RecentCommands) > 0 {
		recentCmds = strings.Join(req.RecentCommands, "\n")
	}
	failedList := "（所有检查点均已通过，或未提供）"
	if len(req.FailedChecks) > 0 {
		failedList = "- " + strings.Join(req.FailedChecks, "\n- ")
	}
	devCfg := req.DeviceConfig
	if strings.TrimSpace(devCfg) == "" {
		devCfg = "（设备处于初始空配置状态）"
	}

	labCtx := fmt.Sprintf(`【实验名称】：%s（%s）
【设备名称】：%s
【实验要求】：
%s
【拓扑结构】：
%s
【当前设备内存配置快照】：
%s
【学员最近执行的终端命令】：
%s
【尚未通过的考场评分检查点】：
%s`, lab.Title, lab.Category, lab.DeviceName, lab.Description, lab.TopologyText, devCfg, recentCmds, failedList)

	if req.PromptType == "custom" && strings.TrimSpace(req.CustomPrompt) != "" {
		userPrompt = fmt.Sprintf("%s\n\n【学员的实操追问】：\n%s\n\n请结合当前设备配置快照与未通过的检查点，给出针对性解答与命令指导。", labCtx, req.CustomPrompt)
	} else {
		userPrompt = fmt.Sprintf("%s\n\n请帮我诊断当前配置卡在哪里，逐项指出未通过检查点缺失或写错的华为 VRP 命令，并给出修复命令序列。", labCtx)
	}
	return systemPrompt, userPrompt
}

func supportsVisionModel(model string) bool {
	m := strings.ToLower(strings.TrimSpace(model))
	if m == "" {
		return false
	}
	visionKeywords := []string{
		"gemini",
		"gpt-4o", "gpt-4.1", "gpt-4.5", "gpt-5", "gpt-4-vision", "gpt-4-turbo",
		"claude-3", "claude-4", "claude-sonnet", "claude-opus", "claude-haiku",
		"-vl", "_vl", "/vl", "glm-4v", "vision", "pixtral", "llava", "minicpm-v",
	}
	for _, kw := range visionKeywords {
		if strings.Contains(m, kw) {
			return true
		}
	}
	// o1/o3/o4 系列只做前缀匹配，避免名字里碰巧含这些子串的纯文本模型被误判
	return reOSeriesModel.MatchString(m)
}

var reOSeriesModel = regexp.MustCompile(`(^|/)o[134](-|$)`)

const (
	maxVisionImages      = 5       // 单次请求最多发送的图片数，超出的跳过
	maxVisionImageBytes  = 4 << 20 // 单张图片原始字节上限 4MB，超出的跳过
	maxHistoryMessages   = 8
	maxHistoryMsgRunes   = 3000
	maxHistoryTotalRunes = 12000
	maxCustomPromptRunes = 3000
)

func clipRunes(s string, max int) string {
	if max <= 0 || utf8.RuneCountInString(s) <= max {
		return s
	}
	return string([]rune(s)[:max]) + "…"
}

func buildChatCompletionPayload(model, systemPrompt, userPrompt string, imageURLs []string, history []models.AIChatMessage, stream bool) map[string]interface{} {
	return buildChatCompletionPayloadWithUploadDir(model, systemPrompt, userPrompt, imageURLs, history, stream, "")
}

func buildChatCompletionPayloadWithUploadDir(model, systemPrompt, userPrompt string, imageURLs []string, history []models.AIChatMessage, stream bool, uploadDir string) map[string]interface{} {
	userPrompt = clipRunes(userPrompt, 12000)
	var userMessageContent interface{} = userPrompt

	// 仅对支持多模态视觉的模型发送 image_url，避免纯文本模型报 400 Invalid schema
	isVisionModel := supportsVisionModel(model)

	if isVisionModel && len(imageURLs) > 0 {
		var validImages []string
		for _, rawURL := range imageURLs {
			if len(validImages) >= maxVisionImages {
				break
			}
			dataURI := resolveImageToDataURIWithUploadDir(rawURL, uploadDir)
			if dataURI != "" {
				validImages = append(validImages, dataURI)
			}
		}

		if len(validImages) > 0 {
			var contentParts []map[string]interface{}
			contentParts = append(contentParts, map[string]interface{}{
				"type": "text",
				"text": userPrompt,
			})
			for _, dataURI := range validImages {
				contentParts = append(contentParts, map[string]interface{}{
					"type": "image_url",
					"image_url": map[string]string{
						"url": dataURI,
					},
				})
			}
			userMessageContent = contentParts
		}
	}

	messages := []map[string]interface{}{
		{"role": "system", "content": systemPrompt},
	}
	// 注入最近最多 8 条多轮对话记忆，并严格限制单条与总字符预算，防止 Token/内存膨胀
	if len(history) > 0 {
		startIdx := 0
		if len(history) > maxHistoryMessages {
			startIdx = len(history) - maxHistoryMessages
		}
		usedRunes := 0
		var trimmedHistory []map[string]interface{}
		slice := history[startIdx:]
		for i := len(slice) - 1; i >= 0; i-- {
			msg := slice[i]
			role := strings.TrimSpace(msg.Role)
			if (role != "user" && role != "assistant") || strings.TrimSpace(msg.Content) == "" {
				continue
			}
			cText := clipRunes(strings.TrimSpace(msg.Content), maxHistoryMsgRunes)
			rLen := utf8.RuneCountInString(cText)
			if usedRunes+rLen > maxHistoryTotalRunes && len(trimmedHistory) > 0 {
				break
			}
			usedRunes += rLen
			trimmedHistory = append(trimmedHistory, map[string]interface{}{
				"role":    role,
				"content": cText,
			})
		}
		for i := len(trimmedHistory) - 1; i >= 0; i-- {
			messages = append(messages, trimmedHistory[i])
		}
	}
	messages = append(messages, map[string]interface{}{
		"role":    "user",
		"content": userMessageContent,
	})

	payload := map[string]interface{}{
		"model":       model,
		"messages":    messages,
		"temperature": 0.4,
		"stream":      stream,
	}

	return payload
}

func (h *AIHandler) buildDiagnosticPrompt(ctx context.Context, userID int64, subject string) (string, string, error) {
	domainStats, err := h.statsRepo.GetDomainAccuracyStats(ctx, userID, subject)
	if err != nil {
		return "", "", fmt.Errorf("查询知识域统计失败: %w", err)
	}
	totalAns, correctAns, err := h.statsRepo.GetTotalAnsweredStats(ctx, userID, subject)
	if err != nil {
		return "", "", fmt.Errorf("查询做题统计失败: %w", err)
	}
	wrongQuestions, err := h.quizRepo.GetWrongBookQuestions(ctx, userID, subject)
	if err != nil {
		return "", "", fmt.Errorf("查询错题本失败: %w", err)
	}

	accuracy := 0.0
	if totalAns > 0 {
		accuracy = float64(correctAns) / float64(totalAns) * 100
	}

	var statsBuilder strings.Builder
	for _, ds := range domainStats {
		statsBuilder.WriteString(fmt.Sprintf("- 【%s】: 已答 %d 题，正确率 %.1f%%\n", ds.Domain, ds.Total, ds.Accuracy))
	}

	var wrongSampleBuilder strings.Builder
	maxSamples := 10
	if len(wrongQuestions) < maxSamples {
		maxSamples = len(wrongQuestions)
	}
	for i := 0; i < maxSamples; i++ {
		wq := wrongQuestions[i]
		wrongSampleBuilder.WriteString(fmt.Sprintf("%d. [%s] %s (正确答案: %s)\n", i+1, wq.Domain, wq.Title, wq.Answer))
	}

	weakSummary := ""
	if weak := pickWeakDomains(domainStats, 2); len(weak) > 0 {
		weakSummary = strings.Join(weak, "、")
	}

	scopeLabel := subject
	if scopeLabel == "" {
		scopeLabel = "全科目综合"
	}

	prompt := fmt.Sprintf(`请根据该学员（%s）的大数据档案进行名医级全景会诊：

【基本刷题数据】：
- 总做题数：%d 题
- 综合正确率：%.1f%%
- 当前顽固错题本存留：%d 题

【知识域掌握度统计】：
%s

【典型做错题目样本】：
%s

请按以下 4 个维度输出深度诊断报告：
### 🩺 一、全真考力体检诊断 (评估当前段位与离45分及格线差距)
### 🔍 二、三大核心盲区归因 (指出他在协议报文、掩码计算或设备命令上混淆的根源)
### ⚡ 三、7天考前抢分急救处方 (建议立刻突击攻克的核心协议与独家背诵口诀)
### 💡 四、专属弱项变式挑战题 (针对其正确率最低的领域现场出1道启发思维题)`,
		scopeLabel, totalAns, accuracy, len(wrongQuestions),
		statsBuilder.String(),
		wrongSampleBuilder.String(),
	)

	return prompt, weakSummary, nil
}

func (h *AIHandler) generateOfflineDiagnosticReport(ctx context.Context, userID int64, subject string) string {
	totalAns, correctAns, _ := h.statsRepo.GetTotalAnsweredStats(ctx, userID, subject)
	wrongQuestions, _ := h.quizRepo.GetWrongBookQuestions(ctx, userID, subject)

	accuracy := 0.0
	if totalAns > 0 {
		accuracy = float64(correctAns) / float64(totalAns) * 100
	}

	return fmt.Sprintf(`### 🩺 一、全真考力体检诊断 (离线专家引擎)
- **累计做题量**：%d 题
- **综合正确率**：%.1f%%
- **当前错题存留**：%d 题
- **初步结论**：%s

---

### 🔍 二、常见核心高频丢分归因
根据软考历年历次真题考点分布，学员丢分率最高的 3 大“深坑”通常集中在：
1. **子网掩码与主机数计算**：容易把“可用主机数 ($2^h - 2$)”与“子网块大小”混淆，广播地址多算了 1 位；
2. **OSPF 多区域与 LSA 类型**：1类/2类/3类/4类/5类 LSA 由谁产生、传递范围常出现记忆漂移；
3. **华为 VRP 下午案例命令**：Trunk 端口的 "port trunk pvid vlan" 与 "port trunk allow-pass vlan" 概念不清。

---

### ⚡ 三、考前7天抢分急救处方
1. **口诀记忆**：牢记“有 0 不做网，有 1 不做主”，步长法算网络号永不出错！
2. **专项突击**：立刻移步本系统的【下午案例大题】板块，重点攻克近 4 套真题中的 OSPF 与 NAT 题。
3. **艾宾浩斯攻坚**：每天早晨打开本系统【顽固错题本 (SRS)】，连续 2 次做对彻底移出错题！

*(提示：配置 Google Gemini 或 DeepSeek API Key 后，可激活基于您真实个人做题数据的动态生成诊断！)*`,
		totalAns, accuracy, len(wrongQuestions),
		evaluateRank(accuracy),
	)
}

func evaluateRank(acc float64) string {
	if acc >= 80 {
		return "🎉 备考状态极佳！已进入高分冲刺区，重点巩固下午案例即可十拿九稳！"
	} else if acc >= 60 {
		return "📈 处于及格线边缘搏杀区，需重点排查错题本，消除特定协议概念模糊！"
	}
	return "⚠️ 基础知识体系存在断层，建议先通读【大纲知识精讲库】，再按章节逐个刷题攻坚！"
}

// 图像提取与本地资源 Base64 转换
var (
	imgTagRegex = regexp.MustCompile(`(?i)<img[^>]+src=["']([^"']+)["']`)
	mdImgRegex  = regexp.MustCompile(`!\[.*?\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)`)
)

func extractImageURLs(texts ...string) []string {
	var urls []string
	seen := make(map[string]bool)
	for _, text := range texts {
		for _, m := range imgTagRegex.FindAllStringSubmatch(text, -1) {
			if len(m) > 1 && !seen[m[1]] {
				urls = append(urls, m[1])
				seen[m[1]] = true
			}
		}
		for _, m := range mdImgRegex.FindAllStringSubmatch(text, -1) {
			if len(m) > 1 && !seen[m[1]] {
				urls = append(urls, m[1])
				seen[m[1]] = true
			}
		}
	}
	return urls
}

func resolveImageToDataURI(imgSrc string) string {
	return resolveImageToDataURIWithUploadDir(imgSrc, "")
}

func resolveImageToDataURIWithUploadDir(imgSrc, uploadDir string) string {
	imgSrc = strings.TrimSpace(imgSrc)
	if imgSrc == "" {
		return ""
	}
	if strings.HasPrefix(imgSrc, "data:image/") {
		if strings.HasPrefix(imgSrc, "data:image/svg") || len(imgSrc) > maxVisionImageBytes*4/3+64 {
			return ""
		}
		return imgSrc
	}
	if strings.HasPrefix(imgSrc, "http://") || strings.HasPrefix(imgSrc, "https://") {
		if u, err := url.Parse(imgSrc); err == nil {
			host := strings.ToLower(u.Hostname())
			if (host == "localhost" || host == "127.0.0.1" || host == "::1") && u.Path != "" && u.Path != "/" {
				// u.Path 已解码（%20 等），并丢弃 ?query
				return resolveLocalImagePath(u.Path, uploadDir)
			}
		}
		return imgSrc
	}
	return resolveLocalImagePath(imgSrc, uploadDir)
}

func isPathWithinAllowedDirs(targetPath string, allowedDirs []string) bool {
	absTarget, err := filepath.Abs(targetPath)
	if err != nil {
		return false
	}
	for _, dir := range allowedDirs {
		absDir, err := filepath.Abs(dir)
		if err != nil {
			continue
		}
		rel, err := filepath.Rel(absDir, absTarget)
		if err != nil {
			continue
		}
		if rel != "." && rel != ".." && !strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
			return true
		}
	}
	return false
}

func resolveLocalImagePath(localPath string, extraUploadDirs ...string) string {
	normalized := strings.ReplaceAll(strings.TrimSpace(localPath), "\\", "/")
	cleanPath := strings.TrimPrefix(normalized, "/")
	cleanPath = strings.TrimPrefix(cleanPath, "web/")
	if cleanPath == "" || strings.HasPrefix(cleanPath, "/") {
		return ""
	}
	for _, seg := range strings.Split(cleanPath, "/") {
		if seg == ".." {
			return ""
		}
	}

	allowedDirs := []string{
		"uploads",
		"case-images-hd-v2",
		filepath.Join("web", "static"),
	}
	baseName := filepath.Base(cleanPath)
	candidates := []string{
		filepath.Clean(cleanPath),
		filepath.Join("web", filepath.Clean(cleanPath)),
		filepath.Join("uploads", baseName),
		filepath.Join("case-images-hd-v2", baseName),
		filepath.Join("web", "static", baseName),
	}
	subUploadRel := strings.TrimPrefix(cleanPath, "uploads/")
	for _, dir := range extraUploadDirs {
		dir = strings.TrimSpace(dir)
		if dir == "" {
			continue
		}
		allowedDirs = append(allowedDirs, dir)
		if subUploadRel != cleanPath && subUploadRel != "" {
			candidates = append(candidates, filepath.Join(dir, filepath.FromSlash(subUploadRel)))
		}
		candidates = append(candidates, filepath.Join(dir, baseName))
	}

	var data []byte
	var err error
	for _, cand := range candidates {
		if !isPathWithinAllowedDirs(cand, allowedDirs) {
			continue
		}
		data, err = os.ReadFile(cand)
		if err == nil {
			break
		}
	}

	if len(data) == 0 {
		embedCandidates := []string{
			cleanPath,
			strings.TrimPrefix(cleanPath, "static/"),
		}
		for _, ec := range embedCandidates {
			data, err = web.StaticFS.ReadFile(ec)
			if err == nil {
				break
			}
			data, err = web.StaticFS.ReadFile("static/" + ec)
			if err == nil {
				break
			}
		}
	}

	if len(data) == 0 || len(data) > maxVisionImageBytes {
		return ""
	}

	ext := strings.ToLower(filepath.Ext(cleanPath))
	mimeType := mime.TypeByExtension(ext)
	if mimeType == "" {
		switch ext {
		case ".png":
			mimeType = "image/png"
		case ".jpg", ".jpeg":
			mimeType = "image/jpeg"
		case ".gif":
			mimeType = "image/gif"
		case ".webp":
			mimeType = "image/webp"
		default:
			mimeType = "image/png"
		}
	}

	if strings.HasPrefix(mimeType, "image/svg") {
		return "" // 多数视觉接口不接受 SVG，跳过
	}

	return fmt.Sprintf("data:%s;base64,%s", mimeType, base64.StdEncoding.EncodeToString(data))
}

// generateOfflineExplanation 提供 100% 纯离线环境下的高质量结构化考点精讲与推导
func generateOfflineExplanation(q *models.Question, promptType, customPrompt string) string {
	switch promptType {
	case "variant":
		return fmt.Sprintf(`### 🚀 【离线变式题自主模拟演练】

**【变式思考题】**
已知类似考点的实际工程场景：
> 某骨干园区网中，同样涉及【%s · %s】的核心机制。若当前拓扑参数变更为双链路热备，且主备链路带宽分别为 1000M 与 100M。

**【考场追问】**：
1. 此时系统协议将如何保证主链路故障时 50ms 内平滑无感知切换？
2. 在该题考查的机制下，数据报文首部哪些字段将被重写或替换？

**【架构师精解提示】**：
对照原题核心答案 **%s**，重点注意协议交互的收敛时延与报文生存周期（TTL/Hop Count），加深对状态机演进的理解！`, q.Domain, q.Title, q.Answer)

	case "grammar":
		return fmt.Sprintf(`### 🔤 【专业英语长难句与核心技术词汇深度拆解】

#### 1. 核心计算机专业英语词汇提取：
- **Protocol** /ˈprəʊtəkɒl/ *n.* 规程，网络协议
- **Encapsulation** /ɪnˌkæpsjʊˈleɪʃn/ *n.* 封装（数据自上而下添加首部过程）
- **Bandwidth** /ˈbændwɪdθ/ *n.* 带宽，信道频带宽度
- **Throughput** /ˈθruːpʊt/ *n.* 吞吐量（单位时间内实际传输的数据量）
- **Latency** /ˈleɪtənsi/ *n.* 延迟，时延

#### 2. 长难句结构切分：
- **句子主干**：主语 + 谓语动词 + 宾语短语；
- **从句修饰**：注意由 that/which/where 引导的定语从句，以及现在分词 (doing) 充当的后置伴随状语。

#### 3. 软考英语题秒杀技巧：
软考上午 71~75 题的 5 分英语题通常摘选自国际 RFC 标准文档或经典英文网络教材。**无需逐词翻译**，抓住主谓宾核心骨架与高频术语缩写（如 MTU, BGP, OSPF, VLAN, AES, RSA），即可 10 秒直接锁定正确选项！`)

	case "custom":
		return fmt.Sprintf(`### 💡 【架构师离线深度解答】

针对您的疑问：“**%s**”

**【核心技术原理解析】**：
在【%s · %s】考点中：
1. **答案为什么是 %s**：
   %s
2. **底层本质逻辑**：
   计算机网络协议的设计初衷永远是“在不可靠的物理传输介质上，构建可靠/高效率的端到端数据交付”。做题时不要孤立地背诵结论，要在脑海中还原数据包在网线/光纤中的流动路径。`, customPrompt, q.Subject, q.Domain, q.Answer, q.Explanation)

	case "wrong_reason":
		return fmt.Sprintf(`### ⚠️ 【AI 错选智能归因与混淆陷阱剖析 (离线专家引擎)】
- **您的作答**：选项 **%s**
- **标准答案**：选项 **%s**
- **所属考点**：【%s · %s】

---

#### 1. 为什么会误选【%s】？（命题陷阱诊断）
在软考命题中，选项【%s】通常属于“高仿诱导型干扰项”：
- **概念相近**：命题人故意利用考生对协议报文头字段、端口号或配置命令细微差别的模糊记忆；
- **定势思维**：容易先入为主地套用常见默认值（例如将可用主机数直接当成 $2^h$，或混淆网络地址与广播地址）；
- **审题盲区**：可能漏看了题干中的否定词（如“不正确的是”、“不支持的是”）或特定前置条件。

---

#### 2. 选项【%s】与正确选项【%s】的核心区别
- **正确项【%s】**：%s
- **混淆项【%s】**：在当前题设背景下不适用或属于张冠李戴（注意两者的作用层级、生效范围与协议状态机区别）。

---

#### 3. 🎯 架构师防踩坑黄金法则
做题时，务必养成“**画出数据流向 / 默写命令模板**”的本能反应，先排除明显不合理的绝对化表述，10秒内锁定唯一正解！`, customPrompt, q.Answer, q.Subject, q.Domain, customPrompt, customPrompt, customPrompt, q.Answer, q.Answer, q.Explanation, customPrompt)

	default: // "explain"
		return fmt.Sprintf(`### 🎯 软考核心考点深度定位
- **所属科目**：软考网络工程师（中级）
- **核心模块**：**%s**
- **试卷题型**：单项选择题 / 案例核心基础题
- **正确答案**：**%s**

---

### 🔍 官方解析与标准答案逐一剖析
%s

---

### 💡 架构师底层网络协议与拓扑深度推演
1. **协议层级与报文封装视角**：
   - 本题考查的核心是针对网络工程现场的典型技术决策。数据包在流经网关与交换设备时，严格遵循 **从高层到底层的逐层封装、解封装与查表转发**。
2. **考场干扰项常见陷阱**：
   - 命题组常用的干扰手法包括：将**单模光纤与多模光纤**特征参数混淆、将**对称加密与非对称加密**应用场景对调、将**物理端口与逻辑 VLANIF**配置混淆。
   - 做题时第一眼先审清题干的“否定条件”（如“不正确的是”、“不支持的是”），避免非技术性丢分。

---

### ⚡ 架构师考场避坑黄金口诀
- **遇到子网掩码计算**：牢记**步长法（256 - 掩码变动值）**，可用主机数永远 $2^h - 2$！
- **遇到路由选路**：BGP 首看 Preferred-Value，其次看 Local-Preference 与 AS-Path！
- **遇到华为配置**：Trunk 链路必带 `+"`port trunk allow-pass vlan`"+`，静态路由主备容灾必配 `+"`preference`"+`！

*(提示：当前为系统内置架构师离线专家引擎响应，100%% 离线高可用，无网环境下学习畅通无阻！)*`, q.Domain, q.Answer, q.Explanation)
	}
}

// generateOfflineCaseExplanation 提供下午案例大题的 100% 离线高可用智能分析
func generateOfflineCaseExplanation(cs *models.AfternoonCase, promptType, customPrompt string) string {
	switch promptType {
	case "topo", "topo_analysis":
		return fmt.Sprintf(`### 🗺️ 【案例网络拓扑与背景需求深度解构 (离线专家引擎)】
- **案例考季**：%s · %s
- **试题名称**：**%s**

---

#### 1. 拓扑架构与业务需求剖析
%s

#### 2. 解题关键破局点
- **设备角色识别**：仔细查看拓扑中是二层交换机接入还是三层核心网关（Vlanif），注意默认路由（0.0.0.0/0）的下一跳配置；
- **接口与链路类型**：Access 承载单一业务，Trunk 承载跨交换机多 VLAN 并注意 PVID，路由口直连配置 /30 或 /24 掩码；
- **动态路由协议交互**：若涉及 OSPF，优先找骨干区域 Area 0，辨识 ABR（区域边界路由器）与 ASBR（自治系统边界路由器）。

*(提示：配置 Google Gemini 或 DeepSeek API Key 后可享受多模态拓扑智能看图与动态生成答疑！)*`, cs.Year, cs.Category, cs.Title, cs.Background)

	case "cli", "cli_guide":
		var sb strings.Builder
		sb.WriteString(fmt.Sprintf(`### ⚡ 【华为 VRP 命令行填空速查与答疑 (离线专家引擎)】
**案例**：%s

---
`, cs.Title))
		for _, q := range cs.Questions {
			sb.WriteString(fmt.Sprintf("#### 问题 %d 填空参考与要点：\n", q.SubIndex))
			for _, b := range q.Blanks {
				sb.WriteString(fmt.Sprintf("- **空 (%d)**：标准答案 `%s`\n  - **考点说明**：%s\n", b.Index, strings.Join(b.Answers, " / "), b.Explanation))
			}
			sb.WriteString("\n")
		}
		sb.WriteString("*(提示：考场作答请严格注意命令大小写不敏感但关键字必须拼写准确，通配符反掩码与子网掩码切勿颠倒！)*")
		return sb.String()

	default: // custom or general
		return fmt.Sprintf("### 💡 【下午案例大题架构师离线解答】\n- **解答主题**：%s\n- **您的疑问**：%s\n\n**【核心指导建议】**：\n1. 下午案例大题每题 15~20 分，填空题占比高达 70%%。评分标准以“**采分点关键词匹配**”为准；\n2. 遇到华为配置命令填空，牢记先定位**当前所在的视图**（如系统视图 `[Huawei]`、接口视图 `[Huawei-GigabitEthernet0/0/1]` 还是协议视图 `[Huawei-ospf-1-area-0.0.0.0]`）；\n3. 涉及地址计算时，利用 8421 步长法严格演算，切勿眼高手低导致算错最后一位。", cs.Title, customPrompt)
	}
}

// generateOfflineKnowledgeExplanation 提供知识精讲文章的 100% 离线高可用智能提炼与测验
func generateOfflineKnowledgeExplanation(art *models.KnowledgeArticle, promptType, customPrompt string) string {
	switch promptType {
	case "mnemonics", "mnemonic":
		return fmt.Sprintf(`### 🧠 【考场黄金速记口诀与速算心法 (离线名师提炼)】
- **考点主题**：%s
- **核心法则**：%s

---

#### 1. 考场 10 秒速记口诀
- **核心心法**：**%s**
- **记忆联想**：理解底层报文在数据链路层和网络层的解封装关系，先看源后看目，高位定网段，低位定主机！

#### 2. 考场极速破题技巧
- 遇到子网与掩码：牢记“**256 减去掩码变动字节 = 块大小（步长）**”，网络号必为步长的整数倍！
- 遇到 OSI 七层与 TCP/IP：牢记“**物数网传会表应**”，路由器在第3层，交换机在第2层，集线器在第1层！

*(提示：配置 Google Gemini 或 DeepSeek API Key 可激活 AI 个性化口诀创作与定制记忆方案！)*`, art.Title, art.KeyFormula, art.KeyFormula)

	case "quiz", "quiz_generate":
		return fmt.Sprintf(`### 🎯 【AI 考点仿真考题 (离线仿真库)】
基于考点【%s】为您推荐的考场真题自测：

**【自测题 1】**：
在计算机网络与通信中，关于【%s】的描述，下列说法中**不正确**的是（ ）。
- A. 网络设备根据报文头部特征进行查表转发
- B. 二进制向十六进制转换时，每 4 位二进制对应 1 位十六进制
- C. 广播地址的主机号全为 0，网络地址的主机号全为 1
- D. 掩码为 255.255.255.240 的子网中，每个子网最大可用主机数为 14

<details>
<summary>👉 点击核对第 1 题答案与深度解析</summary>

- **正确答案**：**C**
- **深度解析**：
  C 选项说法颠倒！在 IPv4 编址规则中，**主机位全为 0 表示网络地址（代表整个网络），主机位全为 1 表示直接广播地址**。D 选项中 256 - 240 = 16，主机位为 4 位，可用主机数为 $2^4 - 2 = 14$，说法正确。

</details>`, art.Title, art.Category)

	default: // custom
		return fmt.Sprintf(`### 💡 【考点深度答疑 (离线名师引擎)】
- **考点主题**：%s
- **您的疑问**：“%s”

**【名师解析】**：
%s

在备考软考网络工程师时，该考点与【%s】紧密关联。请重点把握公式应用和边界条件，建议结合配套的刷题巩固练习！`, art.Title, customPrompt, art.Content, art.RelatedDomain)
	}
}

// generateOfflineLabDiagnosis 提供华为 VRP 命令行实操的 100% 离线高可用排错指导
func generateOfflineLabDiagnosis(lab *models.LabScenario, req models.AILabDiagnoseReq) string {
	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("### 🛠️ 【华为 VRP 实操离线排错诊断】\n- **当前实验**：%s\n", lab.Title))
	if req.PromptType == "custom" && strings.TrimSpace(req.CustomPrompt) != "" {
		sb.WriteString(fmt.Sprintf("- **您的追问**：%s\n", req.CustomPrompt))
	}
	sb.WriteString("\n---\n\n#### 1. 待完成检查点排查建议\n")
	if len(req.FailedChecks) == 0 {
		sb.WriteString("🎉 恭喜！当前所有考场评分检查点均已达标，您可以点击「查看参考配置与解析」复盘完整脚本。\n")
	} else {
		for i, fc := range req.FailedChecks {
			sb.WriteString(fmt.Sprintf("%d. **未通过项**：%s\n", i+1, fc))
		}
		sb.WriteString("\n#### 2. 常见 VRP 实操卡壳原因\n")
		sb.WriteString("- **视图层级错误**：创建 VLAN / OSPF / ACL 需先在系统视图 (`sys`)；配置端口模式 (`port link-type`) 需先进入接口视图 (`int g0/0/1`)。\n")
		sb.WriteString("- **Trunk 放行遗漏**：仅配置 `port link-type trunk` 不会放行业务 VLAN，必须补全 `port trunk allow-pass vlan ...`。\n")
		sb.WriteString("- **OSPF 反掩码错误**：`network 192.168.10.0 0.0.0.255` 使用的是**通配符反掩码**，切勿写成 `255.255.255.0`。\n")
	}
	if lab.ExamAnalysis != "" {
		sb.WriteString(fmt.Sprintf("\n#### 3. 考场答题秘籍\n%s\n", lab.ExamAnalysis))
	}
	return sb.String()
}

// GradeCaseEssay 对软考下午案例中文主观简答题按“采分点”智能阅卷（支持部分得分；无 Key 或断网时自动降级离线采分点引擎）
func (h *AIHandler) GradeCaseEssay(c *gin.Context) {
	var req models.AICaseGradeEssayReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	cs, err := h.caseRepo.GetCaseByID(c.Request.Context(), req.CaseID)
	if err != nil || cs == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "未找到对应案例试题"})
		return
	}

	var targetSubQ *models.AfternoonSubQuestion
	var targetBlank *models.CaseBlank
	for i := range cs.Questions {
		if cs.Questions[i].SubIndex == req.SubIndex {
			targetSubQ = &cs.Questions[i]
			for j := range cs.Questions[i].Blanks {
				if cs.Questions[i].Blanks[j].Index == req.BlankIndex {
					targetBlank = &cs.Questions[i].Blanks[j]
					break
				}
			}
			break
		}
	}
	if targetSubQ == nil || targetBlank == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "未找到对应小题或空位"})
		return
	}

	userAns := strings.TrimSpace(req.UserAnswer)
	if userAns == "" {
		c.JSON(http.StatusOK, models.AICaseGradeEssayResp{
			Score:         0,
			MaxScore:      targetBlank.Score,
			IsPass:        false,
			Engine:        "软考采分点阅卷引擎",
			MatchedPoints: []string{},
			MissedPoints:  splitRubricPoints(targetBlank.Answers),
			Feedback:      "您尚未填写答案，请先结合题干关键词作答后再点击采分点阅卷！",
		})
		return
	}

	baseURL := h.settingRepo.GetSetting(c.Request.Context(), "ai_base_url", h.cfg.AIBaseURL)
	model := h.settingRepo.GetSetting(c.Request.Context(), "ai_model", h.cfg.AIModel)
	apiKey := h.settingRepo.GetSetting(c.Request.Context(), "ai_api_key", h.cfg.AIApiKey)

	if strings.TrimSpace(apiKey) != "" {
		if aiRes, ok := h.callLLMGradeEssay(c.Request.Context(), baseURL, model, apiKey, cs, targetSubQ, targetBlank, userAns); ok {
			c.JSON(http.StatusOK, aiRes)
			return
		}
	}

	// 离线/兜底采分点部分给分引擎
	c.JSON(http.StatusOK, gradeEssayOfflineRubric(userAns, targetBlank))
}

func (h *AIHandler) callLLMGradeEssay(
	ctx context.Context,
	baseURL, model, apiKey string,
	cs *models.AfternoonCase,
	subQ *models.AfternoonSubQuestion,
	blank *models.CaseBlank,
	userAns string,
) (*models.AICaseGradeEssayResp, bool) {
	systemPrompt := `你是全国计算机技术与软件专业技术资格（水平）考试【网络工程师科目二】官方阅卷组专家。
你的职责是对考生的主观简答题/排错分析题按“采分点”给分（支持部分得分，语义等价即给分，概念颠倒或答非所问不给分）。
必须严格只输出纯 JSON，不要包含 Markdown 代码块之外的多余文字，JSON 格式如下：
{"score": 整数(0到max_score), "matched_points": ["命中的采分点1"], "missed_points": ["遗漏的采分点1"], "feedback": "1~2句直击提分要害的点评"}`

	userPrompt := fmt.Sprintf(`【案例背景】：%s
【小题题干】：%s
【本题提示】：%s
【满分分值】：%d 分
【官方参考答案】：%s
【官方解析】：%s
【考生实际作答】：%s

请严格按软考评卷采分点给分并输出 JSON。`,
		cs.Title, subQ.Question, blank.Prompt, blank.Score, strings.Join(blank.Answers, " | "), blank.Explanation, userAns)

	reqBody := map[string]interface{}{
		"model": model,
		"messages": []map[string]string{
			{"role": "system", "content": systemPrompt},
			{"role": "user", "content": userPrompt},
		},
		"temperature": 0.1,
	}
	statusCode, respBytes, err := doChatCompletion(ctx, baseURL, apiKey, reqBody, 35*time.Second)
	if err != nil || statusCode != http.StatusOK {
		return nil, false
	}
	var aiResp struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}
	if json.Unmarshal(respBytes, &aiResp) != nil || len(aiResp.Choices) == 0 {
		return nil, false
	}
	raw := strings.TrimSpace(aiResp.Choices[0].Message.Content)
	// 提取第一个合法 JSON 对象
	startIdx := strings.Index(raw, "{")
	endIdx := strings.LastIndex(raw, "}")
	if startIdx < 0 || endIdx <= startIdx {
		return nil, false
	}
	var parsed struct {
		Score         json.Number `json:"score"`
		MatchedPoints []string    `json:"matched_points"`
		MissedPoints  []string    `json:"missed_points"`
		Feedback      string      `json:"feedback"`
	}
	if json.Unmarshal([]byte(raw[startIdx:endIdx+1]), &parsed) != nil {
		return nil, false
	}
	scoreVal, ok := parseEssayScore(parsed.Score, blank.Score)
	if !ok {
		return nil, false
	}
	if parsed.MatchedPoints == nil {
		parsed.MatchedPoints = []string{}
	}
	if parsed.MissedPoints == nil {
		parsed.MissedPoints = []string{}
	}
	return &models.AICaseGradeEssayResp{
		Score:         scoreVal,
		MaxScore:      blank.Score,
		IsPass:        scoreVal*100 >= blank.Score*60,
		Engine:        fmt.Sprintf("AI 阅卷专家 (%s)", model),
		MatchedPoints: parsed.MatchedPoints,
		MissedPoints:  parsed.MissedPoints,
		Feedback:      parsed.Feedback,
	}, true
}

// parseEssayScore 将 LLM 返回的分数（整数、小数或数字字符串）四舍五入并限制在 0..max。
func parseEssayScore(n json.Number, max int) (int, bool) {
	f, err := strconv.ParseFloat(strings.TrimSpace(n.String()), 64)
	if err != nil || math.IsNaN(f) || math.IsInf(f, 0) {
		return 0, false
	}
	s := int(math.Round(f))
	if s < 0 {
		s = 0
	}
	if s > max {
		s = max
	}
	return s, true
}

var reRubricSplit = regexp.MustCompile(`[、；;，,。/|\n]+`)
var reRubricClean = regexp.MustCompile(`[\s，。、；：（）()【】\[\]"'“”‘’！？!?,.;:/\\—\-]+`)

func splitRubricPoints(answers []string) []string {
	if len(answers) == 0 {
		return []string{}
	}
	return splitSingleRubric(answers[0])
}

// splitSingleRubric 将一个参考答案拆成采分点，并过滤清洗后为空的片段（如 "()"、"--"）。
func splitSingleRubric(answer string) []string {
	rawParts := reRubricSplit.Split(answer, -1)
	seen := make(map[string]bool)
	var pts []string
	for _, p := range rawParts {
		p = strings.TrimSpace(p)
		if len([]rune(p)) >= 2 && !seen[p] && reRubricClean.ReplaceAllString(p, "") != "" {
			seen[p] = true
			pts = append(pts, p)
		}
	}
	if len(pts) == 0 {
		if whole := strings.TrimSpace(answer); reRubricClean.ReplaceAllString(whole, "") != "" {
			pts = append(pts, whole)
		}
	}
	return pts
}

// rubricPointHit 判断考生答案是否命中某采分点：整体包含，或较长采分点的 bigram 覆盖率 >= 0.7。
// shortcut: 少于 5 个字的采分点必须整体包含，不做模糊匹配；需要语义匹配时请配置 AI Key。
func rubricPointHit(normUser, normPt string) bool {
	if normPt == "" {
		return false
	}
	if strings.Contains(normUser, normPt) {
		return true
	}
	ptRunes := []rune(normPt)
	uRunes := []rune(normUser)
	if len(ptRunes) < 5 || len(uRunes) < 2 {
		return false
	}
	uBigrams := make(map[string]bool, len(uRunes))
	for i := 0; i < len(uRunes)-1; i++ {
		uBigrams[string(uRunes[i:i+2])] = true
	}
	totalBg := len(ptRunes) - 1
	bgHits := 0
	for i := 0; i < totalBg; i++ {
		if uBigrams[string(ptRunes[i:i+2])] {
			bgHits++
		}
	}
	return float64(bgHits)/float64(totalBg) >= 0.7
}

func gradeEssayOfflineRubric(userAns string, blank *models.CaseBlank) models.AICaseGradeEssayResp {
	normUser := strings.ToLower(reRubricClean.ReplaceAllString(userAns, ""))

	// 每个备选答案分别拆点打分，取命中比例最高者
	var points, matched, missed []string
	bestRatio := -1.0
	candidates := blank.Answers
	if len(candidates) == 0 {
		candidates = []string{""}
	}
	for _, ans := range candidates {
		pts := splitSingleRubric(ans)
		var m, ms []string
		for _, pt := range pts {
			normPt := strings.ToLower(reRubricClean.ReplaceAllString(pt, ""))
			if rubricPointHit(normUser, normPt) {
				m = append(m, pt)
			} else {
				ms = append(ms, pt)
			}
		}
		ratio := 0.0
		if len(pts) > 0 {
			ratio = float64(len(m)) / float64(len(pts))
		}
		if ratio > bestRatio {
			bestRatio, points, matched, missed = ratio, pts, m, ms
		}
	}
	score := 0
	if len(points) > 0 && len(matched) > 0 {
		score = int(float64(blank.Score)*float64(len(matched))/float64(len(points)) + 0.5)
		if score == 0 {
			score = 1
		}
		if score > blank.Score {
			score = blank.Score
		}
	}
	if matched == nil {
		matched = []string{}
	}
	if missed == nil {
		missed = []string{}
	}

	feedback := ""
	if score == blank.Score {
		feedback = "全部核心采分点已精准命中！表述契合软考阅卷关键词要求。"
	} else if score > 0 {
		feedback = fmt.Sprintf("已命中 %d/%d 个核心采分点（按比例给部分分 %d/%d 分）。考场阅卷按点给分，建议补全遗漏关键词！", len(matched), len(points), score, blank.Score)
	} else {
		feedback = "暂未命中官方核心采分关键词。请对照遗漏采分点记熟专业术语（配置 AI Key 可开启大模型语义深度评卷）。"
	}

	return models.AICaseGradeEssayResp{
		Score:         score,
		MaxScore:      blank.Score,
		IsPass:        score*100 >= blank.Score*60,
		Engine:        "离线采分点部分给分引擎（配置 AI Key 可升格语义阅卷）",
		MatchedPoints: matched,
		MissedPoints:  missed,
		Feedback:      feedback,
	}
}

// ======================= AI 分层记忆辅助逻辑 (L1 会话 / L2 长期画像 / L3 报告) =======================

func (h *AIHandler) resolveHistory(ctx context.Context, userID int64, scope, targetID, promptType string, clientHistory []models.AIChatMessage) []models.AIChatMessage {
	if promptType != "custom" {
		return nil
	}
	if len(clientHistory) > 0 {
		return clientHistory
	}
	if h.memRepo == nil || userID <= 0 || targetID == "" {
		return nil
	}
	stored, err := h.memRepo.GetConversationMessages(ctx, userID, scope, targetID, maxHistoryMessages)
	if err != nil || len(stored) == 0 {
		return nil
	}
	out := make([]models.AIChatMessage, 0, len(stored))
	for _, m := range stored {
		out = append(out, models.AIChatMessage{Role: m.Role, Content: m.Content})
	}
	return out
}

func (h *AIHandler) injectLearnerMemory(ctx context.Context, userID int64, domain, systemPrompt string) string {
	if h.memRepo == nil || userID <= 0 {
		return systemPrompt
	}
	mems, err := h.memRepo.GetRelevantMemories(ctx, userID, domain, 5)
	if err != nil || len(mems) == 0 {
		return systemPrompt
	}
	var sb strings.Builder
	sb.WriteString("\n\n【学员长期记忆档案（请在不泄题前提下结合以下历史背景与薄弱点针对性点拨）】：")
	totalRunes := 0
	for _, m := range mems {
		line := fmt.Sprintf("\n- [%s] %s", memoryCategoryLabel(m.Category), clipRunes(m.Summary, 100))
		rLen := utf8.RuneCountInString(line)
		if totalRunes+rLen > 450 {
			break
		}
		totalRunes += rLen
		sb.WriteString(line)
	}
	return systemPrompt + sb.String()
}

func memoryCategoryLabel(cat string) string {
	switch cat {
	case "weakness":
		return "高频薄弱点"
	case "misconception":
		return "易混误区"
	case "preference":
		return "学习偏好"
	case "goal":
		return "备考目标"
	case "mnemonic":
		return "个人口诀"
	default:
		return "历史记录"
	}
}

func (h *AIHandler) saveReportAndWeakMemory(ctx context.Context, userID int64, reportType, subject, model, content, weakSummary string) {
	if h.memRepo == nil || userID <= 0 {
		return
	}
	if strings.TrimSpace(content) != "" {
		_, _ = h.memRepo.SaveAIReport(ctx, &models.AIReportSnapshot{
			UserID:     userID,
			ReportType: reportType,
			Subject:    subject,
			Model:      model,
			Content:    content,
		})
	}
	if strings.TrimSpace(weakSummary) != "" {
		_, _ = h.memRepo.UpsertUserMemory(ctx, &models.UserMemory{
			UserID:    userID,
			Category:  "weakness",
			Domain:    "",
			Summary:   "最近学情诊断核心薄弱知识域：" + weakSummary,
			SourceRef: "diagnosis",
			Weight:    1.6,
		})
	}
}

func (h *AIHandler) saveInteractionMemory(
	ctx context.Context,
	userID int64,
	scope, targetID, title, domain, promptType, customPrompt, assistantText string,
	baseURL, model, apiKey string,
) {
	if h.memRepo == nil || userID <= 0 || strings.TrimSpace(assistantText) == "" {
		return
	}
	userTurn := strings.TrimSpace(customPrompt)
	if promptType != "custom" {
		userTurn = fmt.Sprintf("[%s]%s", promptType, func() string {
			if userTurn != "" {
				return " " + clipRunes(userTurn, 120)
			}
			return ""
		}())
	}
	_ = h.memRepo.AppendConversationTurn(ctx, userID, scope, targetID, title, promptType, userTurn, assistantText)

	// 按规则/异步提炼长期学习者记忆（不阻塞主响应）
	shouldExtract := promptType == "wrong_reason" ||
		(promptType == "custom" && utf8.RuneCountInString(strings.TrimSpace(customPrompt)) >= 10)
	if !shouldExtract {
		return
	}

	if !h.acquireMemWorker() {
		return
	}
	h.memWG.Add(1)
	go func() {
		defer h.memWG.Done()
		defer h.releaseMemWorker()
		defer func() {
			if rec := recover(); rec != nil {
				log.Printf("[AI MEMORY PANIC] %v", rec)
			}
		}()
		bgCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
		defer cancel()
		h.extractAndSaveMemory(bgCtx, userID, scope, targetID, title, domain, promptType, customPrompt, assistantText, baseURL, model, apiKey)
	}()
}

func (h *AIHandler) extractAndSaveMemory(
	ctx context.Context,
	userID int64,
	scope, targetID, title, domain, promptType, customPrompt, assistantText string,
	baseURL, model, apiKey string,
) {
	sourceRef := scope + ":" + targetID
	if strings.TrimSpace(apiKey) != "" && strings.TrimSpace(model) != "" {
		sys := `你是学习记忆提炼器。请判断本次师生问答是否暴露出值得长期记住的【学员知识盲区、常见混淆误区、个人背景或讲解偏好】。
仅输出一行 JSON：{"should_save": true/false, "category": "weakness|misconception|preference|goal|mnemonic", "summary": "不超过55字的一句话客观画像"}。
无长期价值（如简单寒暄或常规问句）则设 should_save=false。`
		usr := fmt.Sprintf("【模块】：%s\n【主题/题干】：%s\n【提问类型】：%s\n【学员表达】：%s\n【AI回答摘要】：%s",
			domain, clipRunes(title, 120), promptType, clipRunes(customPrompt, 200), clipRunes(assistantText, 300))
		payload := map[string]interface{}{
			"model": model,
			"messages": []map[string]string{
				{"role": "system", "content": sys},
				{"role": "user", "content": usr},
			},
			"temperature": 0.1,
			"max_tokens":  180,
		}
		if code, respBytes, err := doChatCompletion(ctx, baseURL, apiKey, payload, 15*time.Second); err == nil && code == http.StatusOK {
			var aiResp struct {
				Choices []struct {
					Message struct {
						Content string `json:"content"`
					} `json:"message"`
				} `json:"choices"`
			}
			if json.Unmarshal(respBytes, &aiResp) == nil && len(aiResp.Choices) > 0 {
				raw := strings.TrimSpace(aiResp.Choices[0].Message.Content)
				if s, e := strings.Index(raw, "{"), strings.LastIndex(raw, "}"); s >= 0 && e > s {
					var parsed struct {
						ShouldSave bool   `json:"should_save"`
						Category   string `json:"category"`
						Summary    string `json:"summary"`
					}
					if json.Unmarshal([]byte(raw[s:e+1]), &parsed) == nil {
						if !parsed.ShouldSave || strings.TrimSpace(parsed.Summary) == "" {
							return
						}
						_, _ = h.memRepo.UpsertUserMemory(ctx, &models.UserMemory{
							UserID:    userID,
							Category:  parsed.Category,
							Domain:    domain,
							Summary:   parsed.Summary,
							SourceRef: sourceRef,
							Weight:    1.4,
						})
						return
					}
				}
			}
		}
	}

	// 纯离线/LLM 兜底规则提炼
	if promptType == "wrong_reason" {
		_, _ = h.memRepo.UpsertUserMemory(ctx, &models.UserMemory{
			UserID:    userID,
			Category:  "misconception",
			Domain:    domain,
			Summary:   fmt.Sprintf("在【%s】练习中曾误选选项 %s（考点：%s）", domain, clipRunes(customPrompt, 12), clipRunes(title, 40)),
			SourceRef: sourceRef,
			Weight:    1.3,
		})
		return
	}
	for _, kw := range []string{"我是", "转行", "桌面运维", "记不住", "分不清", "混淆", "总是", "口诀"} {
		if strings.Contains(customPrompt, kw) {
			_, _ = h.memRepo.UpsertUserMemory(ctx, &models.UserMemory{
				UserID:    userID,
				Category:  "preference",
				Domain:    domain,
				Summary:   clipRunes(strings.TrimSpace(customPrompt), 80),
				SourceRef: sourceRef,
				Weight:    1.3,
			})
			return
		}
	}
}
