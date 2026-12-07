package handlers

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/service"
)

// ExamHandler 负责全真全景模考考场、分层组卷生成与考卷评测判分。
// 遵循依赖倒置原则 (DIP)：依赖 ExamService 核心服务接口。
// 遵循单一职责原则 (SRP)：负责模考相关的 HTTP 请求路由与响应转发。
type ExamHandler struct {
	examService service.ExamService

	mu     sync.Mutex
	issued map[int64][]issuedPaper // 纯 Mock 场景兜底缓存；SQLite 模式下自动持久化至 exam_sessions 表
}

// issuedPaper 记录服务端实际下发的试卷题号，交卷时以此为准，防止客户端只提交少量题目蒙混及格。
type issuedPaper struct {
	id       string
	subject  string
	ids      []int64
	issuedAt time.Time
}

const (
	issuedPaperTTL     = 8 * time.Hour
	maxPapersPerUser   = 5
	paperIDRandomBytes = 12
)

func NewExamHandler(examService service.ExamService) *ExamHandler {
	return &ExamHandler{examService: examService, issued: make(map[int64][]issuedPaper)}
}

func newPaperID() string {
	b := make([]byte, paperIDRandomBytes)
	if _, err := rand.Read(b); err != nil {
		return fmt.Sprintf("p%d", time.Now().UnixNano())
	}
	return hex.EncodeToString(b)
}

func (h *ExamHandler) sessionSvc() (service.ExamSessionService, bool) {
	ss, ok := h.examService.(service.ExamSessionService)
	if !ok || !ss.HasSessionStore() {
		return nil, false
	}
	return ss, true
}

// rememberPaper 登记一份新试卷并返回其 paper_id；SQLite 模式下持久化至 exam_sessions 防止重启丢卷。
func (h *ExamHandler) rememberPaper(ctx context.Context, userID int64, subject string, res map[string]interface{}) string {
	qs, ok := res["questions"].([]models.Question)
	if !ok || userID <= 0 {
		return ""
	}
	ids := make([]int64, 0, len(qs))
	for _, q := range qs {
		ids = append(ids, q.ID)
	}
	id := newPaperID()
	now := time.Now()

	if ss, ok := h.sessionSvc(); ok {
		err := ss.SaveExamSession(ctx, &models.ExamSession{
			ID:               id,
			UserID:           userID,
			Subject:          subject,
			QuestionIDs:      ids,
			DraftAnswers:     map[int64]string{},
			FlaggedMap:       map[int64]bool{},
			RemainingSeconds: 7200,
			IsLinkedMode:     true,
			Status:           "active",
			ExpiresAt:        now.Add(issuedPaperTTL),
		})
		if err == nil {
			return id
		}
	}

	h.mu.Lock()
	defer h.mu.Unlock()
	for uid, list := range h.issued {
		kept := list[:0]
		for _, p := range list {
			if now.Sub(p.issuedAt) <= issuedPaperTTL {
				kept = append(kept, p)
			}
		}
		if len(kept) == 0 {
			delete(h.issued, uid)
		} else {
			h.issued[uid] = kept
		}
	}
	list := append(h.issued[userID], issuedPaper{id: id, subject: subject, ids: ids, issuedAt: now})
	if len(list) > maxPapersPerUser {
		list = list[len(list)-maxPapersPerUser:]
	}
	h.issued[userID] = list
	return id
}

// takePaper 原子取出并标记/移除一份试卷（paperID 为空时取该用户最近一份），防止并发重复交卷。
func (h *ExamHandler) takePaper(ctx context.Context, userID int64, paperID string) (issuedPaper, bool, bool) {
	if ss, ok := h.sessionSvc(); ok {
		sess, err := ss.TakeExamSession(ctx, userID, paperID)
		if err == nil && sess != nil {
			return issuedPaper{
				id:       sess.ID,
				subject:  sess.Subject,
				ids:      sess.QuestionIDs,
				issuedAt: sess.UpdatedAt,
			}, true, true
		}
		// 若数据库保存时曾降级到内存 h.issued，仍继续检查内存兜底池，避免合法交卷被拒
	}

	h.mu.Lock()
	defer h.mu.Unlock()
	list := h.issued[userID]
	for i := len(list) - 1; i >= 0; i-- {
		p := list[i]
		if time.Since(p.issuedAt) > issuedPaperTTL {
			continue
		}
		if paperID == "" || p.id == paperID {
			h.issued[userID] = append(append([]issuedPaper{}, list[:i]...), list[i+1:]...)
			return p, true, false
		}
	}
	return issuedPaper{}, false, false
}

// restorePaper 交卷失败时把试卷放回原存储层，允许用户重试。
// 使用独立超时上下文，避免因客户端断连导致 c.Request.Context() 已取消而恢复失败丢卷。
func (h *ExamHandler) restorePaper(_ context.Context, userID int64, p issuedPaper, fromSession bool) {
	if fromSession {
		if ss, ok := h.sessionSvc(); ok {
			restoreCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			_ = ss.RestoreExamSession(restoreCtx, userID, p.id)
			return
		}
	}
	h.mu.Lock()
	defer h.mu.Unlock()
	h.issued[userID] = append(h.issued[userID], p)
}

// GenerateExam 按照国家标准考纲自动执行 75 题分层抽样智能组卷
func (h *ExamHandler) GenerateExam(c *gin.Context) {
	subject := c.DefaultQuery("subject", "软考网络工程师")

	res, err := h.examService.GenerateExam(c.Request.Context(), subject)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	res["paper_id"] = h.rememberPaper(c.Request.Context(), middleware.GetCurrentUserID(c), subject, res)
	c.JSON(http.StatusOK, res)
}

// GetActiveSession 返回当前用户进行中的持久化模考试卷与最新作答草稿，用于跨端续考与抗重启恢复
func (h *ExamHandler) GetActiveSession(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	ss, ok := h.sessionSvc()
	if !ok {
		c.JSON(http.StatusOK, gin.H{"active": false})
		return
	}
	sess, qs, err := ss.GetActiveExamSession(c.Request.Context(), userID)
	if err != nil || sess == nil || len(qs) == 0 {
		c.JSON(http.StatusOK, gin.H{"active": false})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"active":            true,
		"paper_id":          sess.ID,
		"subject":           sess.Subject,
		"questions":         qs,
		"answers":           sess.DraftAnswers,
		"flagged_map":       sess.FlaggedMap,
		"current_index":     sess.CurrentIndex,
		"remaining_seconds": sess.RemainingSeconds,
		"elapsed_seconds":   sess.ElapsedSeconds,
		"is_linked_mode":    sess.IsLinkedMode,
		"updated_at":        sess.UpdatedAt,
	})
}

// SaveSessionDraft 定时同步模考进行中的答案、标旗与计时状态至 SQLite
func (h *ExamHandler) SaveSessionDraft(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	paperID := strings.TrimSpace(c.Param("id"))
	if paperID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "缺少试卷标识"})
		return
	}
	var req models.ExamSessionDraftReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}
	ss, ok := h.sessionSvc()
	if !ok {
		c.JSON(http.StatusOK, gin.H{"saved": false})
		return
	}
	if err := ss.UpdateExamSessionDraft(c.Request.Context(), userID, paperID, req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存考试草稿失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"saved": true})
}

// DiscardActiveSession 主动放弃未完成的云端模考断点
func (h *ExamHandler) DiscardActiveSession(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	if ss, ok := h.sessionSvc(); ok {
		_ = ss.DiscardActiveExamSessions(c.Request.Context(), userID)
	}
	h.mu.Lock()
	delete(h.issued, userID)
	h.mu.Unlock()
	c.JSON(http.StatusOK, gin.H{"discarded": true})
}

// SubmitExam 评测全真模考试卷、持久化历史记录并生成 6 大知识域雷达图诊断报告
func (h *ExamHandler) SubmitExam(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.ExamSubmitReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误: " + err.Error()})
		return
	}

	// 以服务端下发的试卷为准：题号全集由服务端决定，未提交的题一律按未答处理
	paper, ok, fromSession := h.takePaper(c.Request.Context(), userID, req.PaperID)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{"error": "未找到待交卷的试卷（可能已交卷或已过期），请重新开始考试"})
		return
	}
	allowed := make(map[int64]bool, len(paper.ids))
	for _, id := range paper.ids {
		allowed[id] = true
	}
	safeAnswers := make(map[int64]string, len(req.Answers))
	for id, ans := range req.Answers {
		if allowed[id] {
			safeAnswers[id] = ans
		}
	}
	req.Answers = safeAnswers
	req.QuestionIDs = paper.ids
	if paper.subject != "" {
		req.Subject = paper.subject
	}

	resp, err := h.examService.SubmitExam(c.Request.Context(), userID, req)
	if err != nil {
		h.restorePaper(c.Request.Context(), userID, paper, fromSession)
		statusCode := http.StatusInternalServerError
		if strings.Contains(err.Error(), "试卷内容为空") || strings.Contains(err.Error(), "未找到") {
			statusCode = http.StatusBadRequest
		}
		c.JSON(statusCode, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, resp)
}

// GetExamHistory 查询当前学员的历史全真模考成绩与趋势
func (h *ExamHandler) GetExamHistory(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)

	history, err := h.examService.GetExamHistory(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取模考历史失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, history)
}
