package handlers

import (
	"bytes"
	"compress/gzip"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
)

func decodeGzipJSON(t *testing.T, body []byte, dst interface{}) {
	t.Helper()
	gr, err := gzip.NewReader(bytes.NewReader(body))
	if err != nil {
		t.Fatalf("gzip reader failed: %v", err)
	}
	defer gr.Close()
	plain, err := io.ReadAll(gr)
	if err != nil {
		t.Fatalf("read gunzipped body failed: %v", err)
	}
	if err := json.Unmarshal(plain, dst); err != nil {
		t.Fatalf("json unmarshal failed: %v", err)
	}
}

func TestCatalogHandlers_ETag304AndInvalidation(t *testing.T) {
	gin.SetMode(gin.TestMode)
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("init db failed: %v", err)
	}
	defer db.Close()

	kbRepo := repository.NewInMemoryKnowledgeRepository()
	kbH := NewKnowledgeHandler(kbRepo)
	labH := NewLabHandler(repository.NewInMemLabRepository())
	caseRepo := repository.NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	caseH := NewCaseHandler(caseRepo)

	r := gin.New()
	r.Use(middleware.Gzip())
	r.GET("/api/knowledge-base", kbH.GetArticles)
	r.GET("/api/knowledge-base/terms", kbH.GetEnglishTerms)
	r.GET("/api/labs", labH.GetScenarios)
	r.GET("/api/cases", caseH.ListCases)
	r.GET("/api/cases/papers", caseH.ListCasePapers)

	// 1. Knowledge articles return gzipped JSON + strong ETag + 304 on repeat
	req1 := httptest.NewRequest(http.MethodGet, "/api/knowledge-base", nil)
	req1.Header.Set("Accept-Encoding", "gzip")
	w1 := httptest.NewRecorder()
	r.ServeHTTP(w1, req1)
	if w1.Code != http.StatusOK || w1.Header().Get("Content-Encoding") != "gzip" {
		t.Fatalf("expected 200 gzipped articles, got code=%d ce=%q", w1.Code, w1.Header().Get("Content-Encoding"))
	}
	kbETag := w1.Header().Get("ETag")
	if kbETag == "" {
		t.Fatalf("expected non-empty ETag on /api/knowledge-base")
	}
	var articles []models.KnowledgeArticle
	decodeGzipJSON(t, w1.Body.Bytes(), &articles)
	if len(articles) == 0 {
		t.Fatalf("expected non-empty knowledge articles")
	}

	req1Repeat := httptest.NewRequest(http.MethodGet, "/api/knowledge-base", nil)
	req1Repeat.Header.Set("Accept-Encoding", "gzip")
	req1Repeat.Header.Set("If-None-Match", kbETag)
	w1Repeat := httptest.NewRecorder()
	r.ServeHTTP(w1Repeat, req1Repeat)
	if w1Repeat.Code != http.StatusNotModified || w1Repeat.Body.Len() != 0 {
		t.Fatalf("expected 304 on matching ETag, got code=%d len=%d", w1Repeat.Code, w1Repeat.Body.Len())
	}

	// 2. Labs envelope preserves {"scenarios": [...]}
	reqLab := httptest.NewRequest(http.MethodGet, "/api/labs", nil)
	reqLab.Header.Set("Accept-Encoding", "gzip")
	wLab := httptest.NewRecorder()
	r.ServeHTTP(wLab, reqLab)
	if wLab.Code != http.StatusOK || wLab.Header().Get("ETag") == "" {
		t.Fatalf("expected 200 with ETag on /api/labs, got %d", wLab.Code)
	}
	var labResp struct {
		Scenarios []models.LabScenario `json:"scenarios"`
	}
	decodeGzipJSON(t, wLab.Body.Bytes(), &labResp)
	if len(labResp.Scenarios) == 0 {
		t.Fatalf("expected non-empty scenarios")
	}

	// 3. Cases ETag automatically invalidates when repository imports a new case
	reqCase1 := httptest.NewRequest(http.MethodGet, "/api/cases", nil)
	reqCase1.Header.Set("Accept-Encoding", "gzip")
	wCase1 := httptest.NewRecorder()
	r.ServeHTTP(wCase1, reqCase1)
	caseETag1 := wCase1.Header().Get("ETag")
	if wCase1.Code != http.StatusOK || caseETag1 == "" {
		t.Fatalf("expected 200 and ETag on /api/cases, got code=%d etag=%q", wCase1.Code, caseETag1)
	}

	if _, err := caseRepo.BatchImportCases(reqCase1.Context(), []models.AfternoonCase{
		{
			ID:       "case-etag-invalidation",
			Year:     "2029年上半年",
			Category: "路由技术",
			Title:    "ETag 自动失效验证",
			Questions: []models.AfternoonSubQuestion{
				{SubIndex: 1, Title: "Q1", Type: "fill", Blanks: []models.CaseBlank{{Index: 1, Answers: []string{"ping"}, Score: 2}}},
			},
		},
	}); err != nil {
		t.Fatalf("BatchImportCases failed: %v", err)
	}

	reqCase2 := httptest.NewRequest(http.MethodGet, "/api/cases", nil)
	reqCase2.Header.Set("Accept-Encoding", "gzip")
	reqCase2.Header.Set("If-None-Match", caseETag1)
	wCase2 := httptest.NewRecorder()
	r.ServeHTTP(wCase2, reqCase2)
	if wCase2.Code != http.StatusOK || wCase2.Header().Get("ETag") == caseETag1 {
		t.Fatalf("expected stale ETag to invalidate on BatchImportCases, got code=%d etag=%q", wCase2.Code, wCase2.Header().Get("ETag"))
	}
}

func TestBootstrapHandler_ConcurrentAggregation(t *testing.T) {
	gin.SetMode(gin.TestMode)
	cfg := &config.Config{
		DBPath:           ":memory:",
		DefaultAdminUser: "admin",
		DefaultAdminPass: "admin123",
	}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init db failed: %v", err)
	}
	defer db.Close()

	userRepo := repository.NewSQLiteUserRepository(db)
	qRepo := repository.NewSQLiteQuestionRepository(db)
	quizRepo := repository.NewSQLiteQuizRepository(db)
	examRepo := repository.NewSQLiteExamRepository(db)
	subjRepo := repository.NewSQLiteSubjectRepository(db)
	statsRepo := repository.NewSQLiteStatsRepository(db)
	caseRepo := repository.NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	memRepo := repository.NewSQLiteMemoryRepository(db)

	evalReg := evaluator.NewRegistry()
	statsSvc := service.NewDefaultStatsService(statsRepo, userRepo)
	examSvc := service.NewDefaultExamService(examRepo, qRepo, quizRepo, evalReg)
	bootH := NewBootstrapHandler(cfg, userRepo, subjRepo, statsSvc, examSvc, caseRepo, memRepo)

	adminUser, err := userRepo.FindByUsername(t.Context(), "admin")
	if err != nil || adminUser == nil {
		t.Fatalf("find default admin failed: %v", err)
	}

	r := gin.New()
	r.GET("/api/bootstrap", func(c *gin.Context) {
		c.Set("user_id", adminUser.ID)
		c.Set("username", adminUser.Username)
		bootH.GetBootstrap(c)
	})

	req := httptest.NewRequest(http.MethodGet, "/api/bootstrap?subject=%E8%BD%AF%E8%80%83%E7%BD%91%E7%BB%9C%E5%B7%A5%E7%A8%8B%E5%B8%88", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 on /api/bootstrap, got %d: %s", w.Code, w.Body.String())
	}

	var payload struct {
		Profile struct {
			ID                int64  `json:"id"`
			Username          string `json:"username"`
			IsAdmin           bool   `json:"is_admin"`
			IsDefaultPassword bool   `json:"is_default_password"`
		} `json:"profile"`
		Subjects           []models.SubjectConfig       `json:"subjects"`
		Dashboard          *models.DashboardStatsResp   `json:"dashboard"`
		ExamHistory        []models.ExamRecord          `json:"exam_history"`
		AfternoonReadiness *models.AfternoonReadinessResp `json:"afternoon_readiness"`
		DailyCheckin       *models.DailyCheckinResp     `json:"daily_checkin"`
		KVStates           map[string]string            `json:"kv_states"`
		ActiveExamSession  struct {
			Active bool `json:"active"`
		} `json:"active_exam_session"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &payload); err != nil {
		t.Fatalf("unmarshal bootstrap payload failed: %v", err)
	}
	if payload.Profile.Username != "admin" || !payload.Profile.IsAdmin || !payload.Profile.IsDefaultPassword {
		t.Fatalf("unexpected profile payload: %+v", payload.Profile)
	}
	if len(payload.Subjects) == 0 || payload.Dashboard == nil || payload.Dashboard.TotalInBank == 0 {
		t.Fatalf("expected populated subjects and dashboard stats, got subjects=%d dashboard=%+v", len(payload.Subjects), payload.Dashboard)
	}
	if payload.AfternoonReadiness == nil || payload.DailyCheckin == nil || payload.ActiveExamSession.Active {
		t.Fatalf("expected readiness + checkin and active=false session, got %+v", payload)
	}
}
