package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/repository"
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
