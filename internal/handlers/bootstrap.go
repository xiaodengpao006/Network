package handlers

import (
	"log"
	"net/http"
	"strings"
	"sync"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
)

// BootstrapHandler 提供首屏一键聚合接口 GET /api/bootstrap，
// 在 WAL 只读并发池上一次往返并发返回 profile、subjects、dashboard、exam_history、
// afternoon_readiness、daily_checkin、kv_states 与 active_exam_session，将冷启动 RTT 压缩为 1 轮。
type BootstrapHandler struct {
	cfg         *config.Config
	userRepo    repository.UserRepository
	subjectRepo repository.SubjectRepository
	statsSvc    service.StatsService
	examSvc     service.ExamService
	caseRepo    repository.CaseRepository
	memRepo     repository.MemoryRepository
}

func NewBootstrapHandler(
	cfg *config.Config,
	userRepo repository.UserRepository,
	subjectRepo repository.SubjectRepository,
	statsSvc service.StatsService,
	examSvc service.ExamService,
	caseRepo repository.CaseRepository,
	memRepo repository.MemoryRepository,
) *BootstrapHandler {
	return &BootstrapHandler{
		cfg:         cfg,
		userRepo:    userRepo,
		subjectRepo: subjectRepo,
		statsSvc:    statsSvc,
		examSvc:     examSvc,
		caseRepo:    caseRepo,
		memRepo:     memRepo,
	}
}

func (h *BootstrapHandler) GetBootstrap(c *gin.Context) {
	ctx := c.Request.Context()
	userID := middleware.GetCurrentUserID(c)
	subject := strings.TrimSpace(c.Query("subject"))
	if subject == "" {
		subject = "软考网络工程师"
	}

	u, err := h.userRepo.FindByID(ctx, userID)
	if err != nil || u == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	adminUser := "admin"
	if h.cfg != nil && strings.TrimSpace(h.cfg.DefaultAdminUser) != "" {
		adminUser = strings.TrimSpace(h.cfg.DefaultAdminUser)
	}
	profile := gin.H{
		"id":                  u.ID,
		"username":            u.Username,
		"created_at":          u.CreatedAt,
		"is_admin":            u.Username == adminUser,
		"is_default_password": IsDefaultAdminPassword(u.Username, adminUser, u.PasswordHash),
	}

	var (
		subjects   []models.SubjectConfig
		dashboard  *models.DashboardStatsResp
		history    []models.ExamRecord
		readiness  *models.AfternoonReadinessResp
		checkin    *models.DailyCheckinResp
		kvStates   map[string]string
		examSess   map[string]interface{}
		wg         sync.WaitGroup
	)

	runSafe := func(fn func()) {
		wg.Add(1)
		go func() {
			defer wg.Done()
			defer func() {
				if rec := recover(); rec != nil {
					log.Printf("[BOOTSTRAP PANIC] %v", rec)
				}
			}()
			fn()
		}()
	}

	runSafe(func() {
		if list, err := h.subjectRepo.GetSubjects(ctx); err == nil {
			subjects = list
		}
	})

	runSafe(func() {
		if res, err := h.statsSvc.GetDashboardStats(ctx, userID, subject); err == nil {
			dashboard = res
		}
	})

	runSafe(func() {
		if res, err := h.examSvc.GetExamHistory(ctx, userID); err == nil {
			history = res
		}
	})

	if subject != "信息安全工程师" && h.caseRepo != nil {
		runSafe(func() {
			if res, err := h.caseRepo.GetAfternoonReadiness(ctx, userID); err == nil {
				readiness = res
			}
		})
	}

	runSafe(func() {
		if res, err := h.statsSvc.GetTodayCheckin(ctx, userID); err == nil {
			checkin = res
		}
	})

	if h.memRepo != nil {
		runSafe(func() {
			if res, err := h.memRepo.GetAllUserKVStates(ctx, userID); err == nil {
				kvStates = res
			}
		})
	}

	runSafe(func() {
		examSess = gin.H{"active": false}
		if ss, ok := h.examSvc.(service.ExamSessionService); ok && ss.HasSessionStore() {
			if sess, qs, err := ss.GetActiveExamSession(ctx, userID); err == nil && sess != nil && len(qs) > 0 {
				examSess = gin.H{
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
				}
			}
		}
	})

	wg.Wait()

	if subjects == nil {
		subjects = []models.SubjectConfig{}
	}
	if history == nil {
		history = []models.ExamRecord{}
	}
	if kvStates == nil {
		kvStates = map[string]string{}
	}

	c.JSON(http.StatusOK, gin.H{
		"profile":             profile,
		"subjects":            subjects,
		"dashboard":           dashboard,
		"exam_history":        history,
		"afternoon_readiness": readiness,
		"daily_checkin":       checkin,
		"kv_states":           kvStates,
		"active_exam_session": examSess,
	})
}
