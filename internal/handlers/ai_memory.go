package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"rk-quiz/internal/models"
)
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
