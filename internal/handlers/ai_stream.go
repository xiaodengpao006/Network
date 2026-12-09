package handlers

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
)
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
	// 若前端开启了选项乱序，同步前端当前展示的答案字母与选项顺序，避免 AI 解析与屏幕选项字母不一致
	if da := strings.TrimSpace(req.DisplayAnswer); da != "" {
		qCopy := *q
		origAns := strings.TrimSpace(qCopy.Answer)
		qCopy.Answer = da
		if len(req.DisplayOptions) > 0 {
			qCopy.Options = req.DisplayOptions
		}
		if origAns != "" && origAns != da && qCopy.Explanation != "" {
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案选 "+origAns, "正确答案选 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案选"+origAns, "正确答案选 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案为 "+origAns, "正确答案为 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案为"+origAns, "正确答案为 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "故选 "+origAns, "故选 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "故选"+origAns, "故选 "+da)
		}
		q = &qCopy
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
	// 若前端开启了选项乱序，同步前端当前展示的答案字母与选项顺序，避免 AI 解析与屏幕选项字母不一致
	if da := strings.TrimSpace(req.DisplayAnswer); da != "" {
		qCopy := *q
		origAns := strings.TrimSpace(qCopy.Answer)
		qCopy.Answer = da
		if len(req.DisplayOptions) > 0 {
			qCopy.Options = req.DisplayOptions
		}
		if origAns != "" && origAns != da && qCopy.Explanation != "" {
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案选 "+origAns, "正确答案选 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案选"+origAns, "正确答案选 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案为 "+origAns, "正确答案为 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "正确答案为"+origAns, "正确答案为 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "故选 "+origAns, "故选 "+da)
			qCopy.Explanation = strings.ReplaceAll(qCopy.Explanation, "故选"+origAns, "故选 "+da)
		}
		q = &qCopy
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

