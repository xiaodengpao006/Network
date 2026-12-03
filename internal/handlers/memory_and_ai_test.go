package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
)

func TestMemoryHandler_CRUDAndValidation(t *testing.T) {
	gin.SetMode(gin.TestMode)
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	memRepo := repository.NewSQLiteMemoryRepository(db)
	h := NewMemoryHandler(memRepo)

	r := gin.New()
	r.Use(func(c *gin.Context) {
		c.Set("user_id", int64(5))
		c.Next()
	})
	r.GET("/ai/memories", h.ListMemories)
	r.POST("/ai/memories", h.CreateMemory)
	r.DELETE("/ai/memories/:id", h.DeleteMemory)
	r.GET("/user/states", h.GetUserKVStates)
	r.PUT("/user/states/:key", h.PutUserKVState)
	r.GET("/ai/history", h.GetConversationHistory)

	// 创建置顶记忆
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/ai/memories", strings.NewReader(`{"category":"preference","domain":"路由与交换技术","summary":"重点对比 Cisco 与华为命令","is_pinned":true}`))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d: %s", w.Code, w.Body.String())
	}

	// 读取列表
	w = httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/ai/memories", nil))
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), "重点对比 Cisco 与华为命令") {
		t.Fatalf("unexpected list response %d: %s", w.Code, w.Body.String())
	}

	// KV 非法 key 应拦截
	w = httptest.NewRecorder()
	badReq := httptest.NewRequest(http.MethodPut, "/user/states/bad$key", strings.NewReader(`{"value":"x"}`))
	badReq.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, badReq)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid KV key, got %d", w.Code)
	}

	// KV 合法保存并读取
	w = httptest.NewRecorder()
	okReq := httptest.NewRequest(http.MethodPut, "/user/states/mastered_articles", strings.NewReader(`{"value":"[\"a1\"]"}`))
	okReq.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, okReq)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	w = httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/user/states", nil))
	if !strings.Contains(w.Body.String(), "mastered_articles") {
		t.Fatalf("expected KV state returned, got %s", w.Body.String())
	}

	// 非法 scope 查询应拦截
	w = httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/ai/history?scope=unknown&target_id=1", nil))
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid scope, got %d", w.Code)
	}
}

func TestAIHandler_MemoryInjectionHistoryClipAndBaseURLValidation(t *testing.T) {
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	memRepo := repository.NewSQLiteMemoryRepository(db)
	_, err = memRepo.UpsertUserMemory(context.Background(), &models.UserMemory{
		UserID:   1,
		Category: "misconception",
		Domain:   models.DomainRoutingSwitch,
		Summary:  "老是把 OSPF 反掩码写成正掩码",
		IsPinned: true,
	})
	if err != nil {
		t.Fatalf("UpsertUserMemory failed: %v", err)
	}

	h := &AIHandler{}
	h.SetMemoryRepository(memRepo)

	injected := h.injectLearnerMemory(context.Background(), 1, models.DomainRoutingSwitch, "基础系统提示词")
	if !strings.Contains(injected, "学员长期记忆档案") || !strings.Contains(injected, "OSPF 反掩码") {
		t.Fatalf("expected learner memory injected, got: %s", injected)
	}

	// History 字符超长裁剪保护
	longText := strings.Repeat("网", 5000)
	payload := buildChatCompletionPayload("deepseek-chat", "sys", "usr", nil, []models.AIChatMessage{
		{Role: "user", Content: longText},
		{Role: "assistant", Content: longText},
	}, false)
	msgs := payload["messages"].([]map[string]interface{})
	for _, m := range msgs {
		if s, ok := m["content"].(string); ok && len([]rune(s)) > 3100 {
			t.Fatalf("message content exceeded rune cap: %d", len([]rune(s)))
		}
	}

	// BaseURL 合法性校验
	if err := validateAIBaseURL("ftp://127.0.0.1/v1"); err == nil {
		t.Fatalf("expected ftp scheme rejected")
	}
	if err := validateAIBaseURL("https://api.deepseek.com/v1"); err != nil {
		t.Fatalf("expected valid https url accepted, got %v", err)
	}

	// 测试 UpdateAISettings 拦截非法 URL
	gin.SetMode(gin.TestMode)
	settingRepo := repository.NewSQLiteSettingRepository(db)
	aiH := NewAIHandler(settingRepo, nil, nil, nil, nil, nil, nil, &config.Config{})
	r := gin.New()
	r.POST("/ai/settings", aiH.UpdateAISettings)
	body, _ := json.Marshal(map[string]string{"base_url": "javascript:alert(1)"})
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/ai/settings", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid base_url, got %d", w.Code)
	}
}

func TestExamHandler_PersistsSessionAcrossHandlerRestart(t *testing.T) {
	gin.SetMode(gin.TestMode)
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	examRepo := repository.NewSQLiteExamRepository(db)
	qRepo := repository.NewSQLiteQuestionRepository(db)
	quizRepo := repository.NewSQLiteQuizRepository(db)
	svc := service.NewDefaultExamService(examRepo, qRepo, quizRepo, evaluator.NewRegistry())

	newRouter := func(h *ExamHandler) *gin.Engine {
		r := gin.New()
		r.Use(func(c *gin.Context) {
			c.Set("user_id", int64(9))
			c.Next()
		})
		r.GET("/exam/generate", h.GenerateExam)
		r.GET("/exam/session/active", h.GetActiveSession)
		r.PUT("/exam/session/:id/draft", h.SaveSessionDraft)
		r.POST("/exam/submit", h.SubmitExam)
		r.GET("/exam/history", h.GetExamHistory)
		return r
	}

	// 实例 1：下发试卷并保存草稿
	r1 := newRouter(NewExamHandler(svc))
	w := httptest.NewRecorder()
	r1.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/exam/generate?subject=软考网络工程师", nil))
	if w.Code != http.StatusOK {
		t.Fatalf("generate failed %d: %s", w.Code, w.Body.String())
	}
	var genResp struct {
		PaperID   string            `json:"paper_id"`
		Questions []models.Question `json:"questions"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &genResp); err != nil || genResp.PaperID == "" || len(genResp.Questions) == 0 {
		t.Fatalf("unexpected generate payload: %s", w.Body.String())
	}

	draftBody, _ := json.Marshal(models.ExamSessionDraftReq{
		DraftAnswers:     map[int64]string{genResp.Questions[0].ID: "A"},
		CurrentIndex:     3,
		RemainingSeconds: 6000,
		ElapsedSeconds:   1200,
	})
	wDraft := httptest.NewRecorder()
	reqDraft := httptest.NewRequest(http.MethodPut, "/exam/session/"+genResp.PaperID+"/draft", bytes.NewReader(draftBody))
	reqDraft.Header.Set("Content-Type", "application/json")
	r1.ServeHTTP(wDraft, reqDraft)
	if wDraft.Code != http.StatusOK {
		t.Fatalf("save draft failed: %d", wDraft.Code)
	}

	// 实例 2：模拟后端进程重启（全新 ExamHandler，内存 issued 为空）
	r2 := newRouter(NewExamHandler(svc))
	wActive := httptest.NewRecorder()
	r2.ServeHTTP(wActive, httptest.NewRequest(http.MethodGet, "/exam/session/active", nil))
	if wActive.Code != http.StatusOK || !strings.Contains(wActive.Body.String(), `"active":true`) {
		t.Fatalf("expected active session restored after restart, got: %s", wActive.Body.String())
	}

	subBody, _ := json.Marshal(models.ExamSubmitReq{
		PaperID:         genResp.PaperID,
		Answers:         map[int64]string{genResp.Questions[0].ID: "A"},
		DurationSeconds: 1200,
	})
	wSub := httptest.NewRecorder()
	reqSub := httptest.NewRequest(http.MethodPost, "/exam/submit", bytes.NewReader(subBody))
	reqSub.Header.Set("Content-Type", "application/json")
	r2.ServeHTTP(wSub, reqSub)
	if wSub.Code != http.StatusOK {
		t.Fatalf("submit after restart failed %d: %s", wSub.Code, wSub.Body.String())
	}

	wHist := httptest.NewRecorder()
	r2.ServeHTTP(wHist, httptest.NewRequest(http.MethodGet, "/exam/history", nil))
	if !strings.Contains(wHist.Body.String(), `"subject":"软考网络工程师"`) {
		t.Fatalf("expected subject in exam history, got: %s", wHist.Body.String())
	}
}

func TestAIHandler_PersistsStreamConversationAndDiagnosisReport(t *testing.T) {
	gin.SetMode(gin.TestMode)
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	settingRepo := repository.NewSQLiteSettingRepository(db)
	qRepo := repository.NewSQLiteQuestionRepository(db)
	quizRepo := repository.NewSQLiteQuizRepository(db)
	statsRepo := repository.NewSQLiteStatsRepository(db)
	memRepo := repository.NewSQLiteMemoryRepository(db)

	qs, err := qRepo.ListQuestions(context.Background(), 1, repository.QuestionFilter{Limit: 1})
	if err != nil || len(qs) == 0 {
		t.Fatalf("expected seeded question, err=%v", err)
	}

	aiH := NewAIHandler(settingRepo, qRepo, quizRepo, statsRepo, nil, nil, nil, &config.Config{})
	aiH.SetMemoryRepository(memRepo)
	memH := NewMemoryHandler(memRepo)

	r := gin.New()
	r.Use(func(c *gin.Context) {
		c.Set("user_id", int64(3))
		c.Next()
	})
	r.POST("/ai/explain/stream", aiH.ExplainQuestionStream)
	r.POST("/ai/diagnose/stream", aiH.DiagnoseStudyReportStream)
	r.GET("/ai/history", memH.GetConversationHistory)
	r.GET("/ai/reports", memH.ListReports)

	// 1. 离线流式讲解应写入 L1 会话历史
	expBody, _ := json.Marshal(models.AIExplainReq{
		QuestionID:   qs[0].ID,
		PromptType:   "custom",
		CustomPrompt: "这题为什么选这个答案",
	})
	wExp := httptest.NewRecorder()
	reqExp := httptest.NewRequest(http.MethodPost, "/ai/explain/stream", bytes.NewReader(expBody))
	reqExp.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(wExp, reqExp)
	if wExp.Code != http.StatusOK || !strings.Contains(wExp.Body.String(), "[DONE]") {
		t.Fatalf("explain stream failed: %d", wExp.Code)
	}

	targetID := repositoryIntStr(qs[0].ID)
	wHist := httptest.NewRecorder()
	r.ServeHTTP(wHist, httptest.NewRequest(http.MethodGet, "/ai/history?scope=question&target_id="+targetID, nil))
	if wHist.Code != http.StatusOK || !strings.Contains(wHist.Body.String(), "这题为什么选这个答案") {
		t.Fatalf("expected persisted history via HTTP, got %d: %s", wHist.Code, wHist.Body.String())
	}
	msgs, err := memRepo.GetConversationMessages(context.Background(), 3, "question", targetID, 10)
	if err != nil || len(msgs) != 2 {
		t.Fatalf("expected 2 stored conversation messages (user+assistant), got %d err=%v", len(msgs), err)
	}

	// 2. 离线流式诊断应写入 L3 诊断快照
	wDiag := httptest.NewRecorder()
	reqDiag := httptest.NewRequest(http.MethodPost, "/ai/diagnose/stream", strings.NewReader(`{"subject":"软考网络工程师"}`))
	reqDiag.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(wDiag, reqDiag)
	if wDiag.Code != http.StatusOK || !strings.Contains(wDiag.Body.String(), "[DONE]") {
		t.Fatalf("diagnose stream failed: %d", wDiag.Code)
	}

	wRep := httptest.NewRecorder()
	r.ServeHTTP(wRep, httptest.NewRequest(http.MethodGet, "/ai/reports?type=diagnosis", nil))
	if wRep.Code != http.StatusOK || !strings.Contains(wRep.Body.String(), `"report_type":"diagnosis"`) {
		t.Fatalf("expected diagnosis report snapshot persisted, got: %s", wRep.Body.String())
	}
}

func repositoryIntStr(id int64) string {
	b, _ := json.Marshal(id)
	return string(b)
}
