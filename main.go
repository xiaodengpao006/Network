package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/handlers"
	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/networktool"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
	"rk-quiz/internal/utils"
	"rk-quiz/internal/version"
	"rk-quiz/web"
)

func main() {
	// 【初学者架构认知 · 命令行解析与快速退出】
	// 将 flag.Parse() 移到最前，避免用户仅仅执行 `-v` 或 `-version` 时触发耗时的数据库初始化
	versionFlag := flag.Bool("v", false, "显示系统版本号")
	versionLongFlag := flag.Bool("version", false, "显示系统版本号")
	resetUser := flag.String("reset-user", "", "重置指定用户的密码 (命令行运维模式，例如: -reset-user admin)")
	newPass := flag.String("new-pass", "", "设置的新密码 (例如: -new-pass MyStrongPassword123)")
	flag.Parse()

	if *versionFlag || *versionLongFlag {
		fmt.Println(version.Info())
		return
	}

	cfg := config.LoadConfig()

	log.Println("==================================================")
	log.Printf("  %s · 网络工程师备考平台\n", version.Info())
	log.Println("  基于 Go 嵌入式 SQLite · 单文件绿色部署")
	log.Println("==================================================")

	// 1. 初始化 SQLite 数据库与预置真题（WAL 模式 + 读写分离只读并发连接池）
	db, err := database.InitDB(cfg)
	if err != nil {
		log.Fatalf("Fatal: Database initialization failed: %v", err)
	}
	defer db.Close()

	readDB, closeReadDB, readErr := database.OpenReadDB(cfg, db)
	if readErr != nil {
		log.Printf("[DB WARNING] 只读并发连接池初始化失败，回退单连接模式: %v", readErr)
	} else if closeReadDB {
		defer readDB.Close()
	}

	if *resetUser != "" {
		if len(*newPass) < 6 {
			log.Fatalf("错误: 新密码长度不能少于 6 位")
		}
		hash, err := bcrypt.GenerateFromPassword([]byte(*newPass), bcrypt.DefaultCost)
		if err != nil {
			log.Fatalf("生成密码哈希失败: %v", err)
		}
		res, err := db.Exec("UPDATE users SET password_hash = ? WHERE username = ?", string(hash), *resetUser)
		if err != nil {
			log.Fatalf("数据库更新密码失败: %v", err)
		}
		rows, _ := res.RowsAffected()
		if rows == 0 {
			log.Fatalf("用户 '%s' 不存在，请核对用户名", *resetUser)
		}
		log.Printf("==================================================")
		log.Printf("  [CLI 运维成功] 用户 '%s' 的密码已成功修改为新密码！", *resetUser)
		log.Printf("  公网安全隐患已解除，您可以放心使用新密码登录系统。")
		log.Printf("==================================================")
		return
	}

	// 确保上传目录存在
	if err := os.MkdirAll(cfg.UploadDir, 0755); err != nil {
		log.Printf("Warning: Failed to create upload dir: %v", err)
	}

	// 生产环境下设置 Gin Release 模式
	if os.Getenv("GIN_MODE") == "release" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.Default()
	_ = r.SetTrustedProxies([]string{"127.0.0.1", "::1"})

	// 解决跨域与安全响应头：
	// 本系统采用 Authorization Bearer Token 鉴权（不依赖 Cookie），默认严禁任意 Origin + Allow-Credentials=true 组合。
	// 若配置了环境变量 CORS_ALLOWED_ORIGINS（逗号分隔），仅对白名单 Origin 放行；否则返回通配符 * 且不开启 Allow-Credentials。
	allowedOrigins := make(map[string]bool)
	if rawOrigins := strings.TrimSpace(os.Getenv("CORS_ALLOWED_ORIGINS")); rawOrigins != "" {
		for _, o := range strings.Split(rawOrigins, ",") {
			if trimmed := strings.TrimSpace(o); trimmed != "" {
				allowedOrigins[trimmed] = true
			}
		}
	}
	r.Use(func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if len(allowedOrigins) > 0 {
			if origin != "" && allowedOrigins[origin] {
				c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
				c.Writer.Header().Set("Vary", "Origin")
				c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
			}
		} else {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		}
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")
		c.Writer.Header().Set("X-Frame-Options", "SAMEORIGIN")
		c.Writer.Header().Set("X-Content-Type-Options", "nosniff")
		c.Writer.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	})

	// 挂载动态上传图片目录（附加 X-Content-Type-Options: nosniff 防范 MIME 嗅探 XSS）
	uploadsGroup := r.Group("/uploads")
	uploadsGroup.Use(func(c *gin.Context) {
		c.Header("X-Content-Type-Options", "nosniff")
		c.Next()
	})
	uploadsGroup.Static("", cfg.UploadDir)

	// 启用全局 Gzip 压缩 (针对跨国高延时网络，传输体积减少 80%+)
	r.Use(middleware.Gzip())

	// 2. 多态评分策略引擎初始化 (遵循 OCP 开闭原则)
	evalRegistry := evaluator.NewRegistry()
	caseFillEvaluator := evaluator.NewCaseFillEvaluator()

	// 3. 仓储层初始化 (遵循 DIP 依赖倒置原则 & ISP 接口隔离原则 & LSP 里氏替换原则)
	userRepo := repository.NewSQLiteUserRepository(db)
	userRepo.SetReadDB(readDB)
	qRepo := repository.NewSQLiteQuestionRepository(db)
	qRepo.SetReadDB(readDB)
	quizRepo := repository.NewSQLiteQuizRepository(db)
	quizRepo.SetReadDB(readDB)
	examRepo := repository.NewSQLiteExamRepository(db)
	examRepo.SetReadDB(readDB)
	subjectRepo := repository.NewSQLiteSubjectRepository(db)
	statsRepo := repository.NewSQLiteStatsRepository(db)
	statsRepo.SetReadDB(readDB)
	knowledgeRepo := repository.NewInMemoryKnowledgeRepository()
	settingRepo := repository.NewSQLiteSettingRepository(db)
	memRepo := repository.NewSQLiteMemoryRepository(db)

	// 若未通过环境变量显式指定 JWT_SECRET，则持久化自动生成的密钥，防止每次重启导致已登录用户凭证失效
	if os.Getenv("JWT_SECRET") == "" {
		if savedSecret := settingRepo.GetSetting(context.Background(), "jwt_secret", ""); savedSecret != "" {
			cfg.JWTSecret = savedSecret
		} else {
			_ = settingRepo.SetSetting(context.Background(), "jwt_secret", cfg.JWTSecret)
		}
	}
	// 令牌二次校验：用户被删除或改密后，旧令牌立即失效
	middleware.SetTokenValidator(func(c *gin.Context, claims *utils.JWTClaims) bool {
		u, err := userRepo.FindByID(c.Request.Context(), claims.UserID)
		if err != nil || u == nil {
			return false
		}
		return claims.PV != "" && claims.PV == utils.PasswordVersion(u.PasswordHash)
	})
	labRepo := repository.NewInMemLabRepository()
	caseRepo := repository.NewInMemCaseRepository(db, caseFillEvaluator)
	caseRepo.SetReadDB(readDB)

	// 4. 领域业务服务层初始化 (遵循 SRP 单一职责原则 & LoD 迪米特法则 & CARP 合成复用原则)
	quizService := service.NewDefaultQuizService(qRepo, quizRepo, evalRegistry)
	quizService.SetStubbornWrongHook(func(userID int64, q *models.Question, wrongCount int) {
		titleRunes := []rune(strings.TrimSpace(q.Title))
		shortTitle := string(titleRunes)
		if len(titleRunes) > 40 {
			shortTitle = string(titleRunes[:40]) + "…"
		}
		_, _ = memRepo.UpsertUserMemory(context.Background(), &models.UserMemory{
			UserID:    userID,
			Category:  "weakness",
			Domain:    q.Domain,
			Summary:   fmt.Sprintf("顽固错题提醒（已错 %d 次）：【%s】%s", wrongCount, q.Domain, shortTitle),
			SourceRef: fmt.Sprintf("question:%d", q.ID),
			Weight:    1.5,
		})
	})
	examService := service.NewDefaultExamService(examRepo, qRepo, quizRepo, evalRegistry)
	statsService := service.NewDefaultStatsService(statsRepo, userRepo)
	quizService.SetLeaderboardInvalidator(statsService.InvalidateLeaderboardCache)
	examService.SetLeaderboardInvalidator(statsService.InvalidateLeaderboardCache)
	caseRepo.SetLeaderboardInvalidator(statsService.InvalidateLeaderboardCache)
	dynamicQuizService := service.NewDynamicQuizService()

	// 5. 控制传输层 Handler 初始化 (通过依赖注入，Handler 完全解耦底层的具体数据库)
	authH := handlers.NewAuthHandler(userRepo, cfg)
	questionH := handlers.NewQuestionHandler(qRepo)
	questionH.SetLeaderboardInvalidator(statsService.InvalidateLeaderboardCache)
	quizH := handlers.NewQuizHandler(quizService, dynamicQuizService)
	examH := handlers.NewExamHandler(examService)
	statsH := handlers.NewStatsHandler(statsService)
	uploadH := handlers.NewUploadHandler(cfg)
	aiH := handlers.NewAIHandler(settingRepo, qRepo, quizRepo, statsRepo, caseRepo, knowledgeRepo, labRepo, cfg)
	aiH.SetMemoryRepository(memRepo)
	memH := handlers.NewMemoryHandler(memRepo)
	subjectH := handlers.NewSubjectHandler(subjectRepo)
	knowledgeH := handlers.NewKnowledgeHandler(knowledgeRepo)
	labH := handlers.NewLabHandler(labRepo)
	caseH := handlers.NewCaseHandler(caseRepo)
	bootstrapH := handlers.NewBootstrapHandler(cfg, userRepo, subjectRepo, statsService, examService, caseRepo, memRepo)

	// 6. API 路由组注册
	api := r.Group("/api")
	{
		// 系统元数据与版本探测（对外公开接口，便于探活与版本自检）
		api.GET("/version", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"app":        "峰的练习系统",
				"version":    version.Version,
				"build_time": version.BuildTime,
				"git_commit": version.GitCommit,
				"subject":    "软考网络工程师",
				"status":     "ready",
			})
		})

		// 公开认证接口（登录防爆破锁定 + 注册独立 IP 滑动窗口限流）
		api.POST("/auth/login", middleware.CheckLoginRateLimit(), authH.Login)
		api.POST("/auth/register", middleware.RegisterRateLimitMiddleware(10, time.Hour), authH.Register)

		// 受保护接口（需携带 JWT Token）
		protected := api.Group("")
		protected.Use(middleware.AuthMiddleware(cfg))
		{
			// 首屏聚合加载接口（单次 RTT 并发返回个人资料、科目、看板、模考记录与同步状态）
			protected.GET("/bootstrap", bootstrapH.GetBootstrap)

			// 用户信息与密码
			protected.GET("/profile", authH.GetProfile)
			protected.POST("/change-password", authH.ChangePassword)

			// 学习排行榜（所有注册用户相互隔离但可见综合战力榜）
			protected.GET("/leaderboard", statsH.GetLeaderboard)

			// 桌面运维转型网工专区知识库与高频英语专有名词
			protected.GET("/knowledge-base", knowledgeH.GetArticles)
			protected.GET("/knowledge-base/terms", knowledgeH.GetEnglishTerms)

			// 软考网络工程师 下午案例实操题（华为 VRP CLI 实验台）
			protected.GET("/labs", labH.GetScenarios)
			protected.GET("/labs/:id", labH.GetScenarioDetail)

			// 软考网络工程师 下午案例大题真题机考系统（具体静态子路径必须注册在 /cases/:id 之前）
			protected.GET("/cases", caseH.ListCases)
			protected.GET("/cases/history", caseH.GetCaseHistory)
			protected.GET("/cases/papers", caseH.ListCasePapers)
			protected.GET("/cases/paper/history", caseH.GetCasePaperHistory)
			protected.POST("/cases/paper/submit", caseH.SubmitCasePaper)
			protected.GET("/cases/readiness", caseH.GetAfternoonReadiness)
			protected.GET("/cases/:id", caseH.GetCaseDetail)
			protected.POST("/cases/submit", caseH.SubmitCase)
			protected.POST("/cases/check-subq", caseH.CheckSubQuestion)

			// 科目与考期倒计时管理（普通用户仅读，管控接口由下方 adminGroup 拦截）
			protected.GET("/subjects", subjectH.GetSubjects)

			// 题库与分类浏览（全员可读）
			protected.GET("/categories", questionH.GetCategories)
			protected.GET("/questions", questionH.ListQuestions)
			protected.GET("/questions/:id", questionH.GetQuestionDetail)

			// 管理员专属管理接口（严格挂载 AdminOnlyMiddleware，彻底防范普通用户垂直越权删改公共题库与系统配置）
			adminGroup := protected.Group("")
			adminGroup.Use(middleware.AdminOnlyMiddleware(cfg.DefaultAdminUser))
			{
				// 1. 题库运维管理 (增删改导)
				adminGroup.POST("/questions", questionH.CreateQuestion)
				adminGroup.PUT("/questions/:id", questionH.UpdateQuestion)
				adminGroup.DELETE("/questions/:id", questionH.DeleteQuestion)
				adminGroup.POST("/questions/batch-import", questionH.BatchImport)
				adminGroup.POST("/cases/batch-import", caseH.BatchImport)

				// 2. 全局备考科目开关与考期倒计时设置
				adminGroup.POST("/subjects/toggle", subjectH.ToggleSubject)
				adminGroup.POST("/subjects/exam-date", subjectH.UpdateExamDate)

				// 3. AI 服务全局配置管理 (严格防范 API Key 泄露与非授权覆盖)
				adminGroup.GET("/admin/ai/settings", aiH.GetAISettings)
				adminGroup.POST("/admin/ai/settings", aiH.UpdateAISettings)
				adminGroup.POST("/admin/ai/test", aiH.TestAIConnection)
				// 兼容旧前端路径别名（同样受 AdminOnly 权限保护）
				adminGroup.GET("/ai/settings", aiH.GetAISettings)
				adminGroup.POST("/ai/settings", aiH.UpdateAISettings)
				adminGroup.POST("/ai/test", aiH.TestAIConnection)

				// 4. 数据库在线热备份下载 (先执行 WAL Checkpoint 确保全量写入主库文件)
				adminGroup.GET("/admin/backup/db", func(c *gin.Context) {
					// 使用 VACUUM INTO 生成一致性快照，避免直接复制正在读写的数据库文件得到损坏备份
					tmpDir, err := os.MkdirTemp("", "rk-quiz-backup-")
					if err != nil {
						c.JSON(http.StatusInternalServerError, gin.H{"error": "创建备份临时目录失败: " + err.Error()})
						return
					}
					defer os.RemoveAll(tmpDir)
					snapshot := filepath.Join(tmpDir, "snapshot.db")
					if _, err := db.Exec("VACUUM INTO ?", snapshot); err != nil {
						c.JSON(http.StatusInternalServerError, gin.H{"error": "生成数据库备份失败: " + err.Error()})
						return
					}
					filename := fmt.Sprintf("rk-quiz-backup-%s.db", time.Now().Format("20060102-150405"))
					c.FileAttachment(snapshot, filename)
				})
			}

			// 断点记忆进度
			protected.POST("/study-progress", questionH.SaveStudyProgress)
			protected.GET("/study-progress", questionH.GetStudyProgress)

			// 刷题交互与艾宾浩斯SRS
			protected.POST("/quiz/submit", quizH.SubmitAnswer)
			protected.POST("/quiz/note", quizH.UpdateNote)
			protected.GET("/quiz/wrong-book", quizH.GetWrongBook)
			protected.POST("/quiz/remove-wrong", quizH.RemoveFromWrongBook)
			protected.GET("/quiz/variant", quizH.GenerateVariant)

			// 全真模拟考试 (75题 150分钟，服务端会话防重启丢卷 + 跨端草稿恢复)
			protected.GET("/exam/generate", examH.GenerateExam)
			protected.GET("/exam/session/active", examH.GetActiveSession)
			protected.PUT("/exam/session/:id/draft", examH.SaveSessionDraft)
			protected.DELETE("/exam/session/active", examH.DiscardActiveSession)
			protected.POST("/exam/submit", examH.SubmitExam)
			protected.GET("/exam/history", examH.GetExamHistory)

			// 跨端学习状态记忆同步与 AI 三层记忆档案管理
			protected.GET("/user/states", memH.GetUserKVStates)
			protected.PUT("/user/states/:key", memH.PutUserKVState)
			protected.DELETE("/user/states/:key", memH.DeleteUserKVState)
			protected.GET("/ai/history", memH.GetConversationHistory)
			protected.DELETE("/ai/history", memH.ClearConversationHistory)
			protected.GET("/ai/memories", memH.ListMemories)
			protected.POST("/ai/memories", memH.CreateMemory)
			protected.DELETE("/ai/memories/:id", memH.DeleteMemory)
			protected.DELETE("/ai/memories", memH.ClearMemories)
			protected.GET("/ai/reports", memH.ListReports)
			protected.DELETE("/ai/reports/:id", memH.DeleteReport)

			// 离线实战工具：子网掩码计算与进制转换
			protected.POST("/tools/subnet-calc", func(c *gin.Context) {
				var req struct {
					IP     string `json:"ip"`
					Prefix int    `json:"prefix"`
				}
				if err := c.ShouldBindJSON(&req); err != nil {
					c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
					return
				}
				res, err := networktool.CalculateSubnet(req.IP, req.Prefix)
				if err != nil {
					c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
					return
				}
				c.JSON(http.StatusOK, res)
			})
			protected.POST("/tools/radix-calc", func(c *gin.Context) {
				var req struct {
					Decimal int `json:"decimal"`
				}
				if err := c.ShouldBindJSON(&req); err != nil {
					c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
					return
				}
				res, err := networktool.ConvertByteToBases(req.Decimal)
				if err != nil {
					c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
					return
				}
				c.JSON(http.StatusOK, res)
			})

			// 统计仪表盘与跨端每日打卡同步
			protected.GET("/stats/dashboard", statsH.GetDashboardStats)
			protected.GET("/stats/daily-checkin", statsH.GetTodayCheckin)
			protected.POST("/stats/daily-checkin", statsH.UpdateTodayCheckin)

			// 截图/富文本图片粘贴上传
			protected.POST("/upload", uploadH.UploadImage)

			// AI 深度解析试题（普通登录用户可用，挂载单用户防刷限流：每分钟最多 20 次）
			aiRateLimited := protected.Group("/ai")
			aiRateLimited.Use(middleware.AIRateLimitMiddleware(20, time.Minute))
			{
				aiRateLimited.POST("/explain", aiH.ExplainQuestion)
				aiRateLimited.POST("/explain/stream", aiH.ExplainQuestionStream)
				aiRateLimited.POST("/case/stream", aiH.ExplainCaseStream)
				aiRateLimited.POST("/case/grade-essay", aiH.GradeCaseEssay)
				aiRateLimited.POST("/knowledge/stream", aiH.ExplainKnowledgeStream)
				aiRateLimited.POST("/lab/stream", aiH.ExplainLabStream)
				aiRateLimited.POST("/diagnose", aiH.DiagnoseStudyReport)
				aiRateLimited.POST("/diagnose/stream", aiH.DiagnoseStudyReportStream)
				aiRateLimited.POST("/weakness-quiz/stream", aiH.WeaknessQuizStream)
			}
		}
	}

	// 7. 嵌入式 Vite + Vue 3 SPA 静态资源与 History 模式单页回退 (单文件绿色部署)
	// PWA 原生应用支持: manifest.webmanifest / sw.js / workbox-*.js（统一启用内容指纹 ETag + 304 + 预压缩 Gzip）
	forceEmbed := os.Getenv("FORCE_EMBED") == "1"
	assetCache := middleware.NewStaticAssetCache(filepath.Join("web", "dist"), web.DistFS(), forceEmbed)

	manifestHandler := assetCache.ServeSingle("manifest.webmanifest", "application/manifest+json; charset=utf-8", "public, max-age=3600", nil)
	r.GET("/manifest.webmanifest", manifestHandler)
	r.HEAD("/manifest.webmanifest", manifestHandler)
	r.GET("/manifest.json", manifestHandler)
	r.HEAD("/manifest.json", manifestHandler)

	swHandler := assetCache.ServeSingle("sw.js", "application/javascript; charset=utf-8", "no-cache, must-revalidate", map[string]string{
		"Service-Worker-Allowed": "/",
	})
	r.GET("/sw.js", swHandler)
	r.HEAD("/sw.js", swHandler)

	if assetCache.HasDiskDir("assets") {
		log.Println("[STATIC] 检测到本地 web/dist/assets 目录，优先采用磁盘热加载静态资源 (设置 FORCE_EMBED=1 可强制使用内嵌资源)")
	}
	assetsHandler := assetCache.ServePrefixedTree("assets", "public, max-age=31536000, immutable")
	r.GET("/assets/*filepath", assetsHandler)
	r.HEAD("/assets/*filepath", assetsHandler)

	iconsHandler := assetCache.ServePrefixedTree("icons", "public, max-age=86400")
	r.GET("/icons/*filepath", iconsHandler)
	r.HEAD("/icons/*filepath", iconsHandler)

	// History 模式 SPA 回退 (优先匹配 dist 根目录文件如 workbox-*.js，其余回退至 index.html)
	r.NoRoute(func(c *gin.Context) {
		if c.Request.URL.Path == "/api" || strings.HasPrefix(c.Request.URL.Path, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "API route not found"})
			return
		}
		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodHead {
			c.String(http.StatusNotFound, "404 not found")
			return
		}
		if strings.HasPrefix(c.Request.URL.Path, "/uploads/") ||
			strings.HasPrefix(c.Request.URL.Path, "/assets/") ||
			strings.HasPrefix(c.Request.URL.Path, "/icons/") ||
			strings.HasPrefix(c.Request.URL.Path, "/static/") {
			c.String(http.StatusNotFound, "404 not found")
			return
		}
		if assetCache.ServeExactFile(c, c.Request.URL.Path) {
			return
		}
		if !assetCache.ServeNoRouteSPA(c) {
			c.String(http.StatusInternalServerError, "Embedded index.html not found")
			return
		}
	})

	addr := fmt.Sprintf(":%s", cfg.Port)
	srv := &http.Server{
		Addr:              addr,
		Handler:           r,
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	log.Println("==================================================")
	log.Printf("  服务已成功就绪! 请在浏览器中打开: http://localhost%s\n", addr)
	// 【安全防范 · 杜绝日志明文打印凭据】生产环境下严禁在 stdout/日志中打印明文密码，防范 journalctl 泄密
	log.Printf("  默认管理员账号: %s (初始默认密码请查阅部署文档并在后台及时修改)\n", cfg.DefaultAdminUser)
	log.Println("==================================================")

	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("Server failed to run: %v", err)
		}
	}()

	// 优雅停机：捕获 SIGINT / SIGTERM，平滑排空在途请求并执行 SQLite WAL Checkpoint 后退出
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	sig := <-quit
	log.Printf("[SHUTDOWN] 收到退出信号 (%v)，正在优雅停机并排空请求...", sig)

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("[SHUTDOWN] HTTP 服务平滑关闭超时: %v", err)
	}
	aiH.WaitMemoryWorkers(5 * time.Second)
	if _, err := db.Exec("PRAGMA wal_checkpoint(TRUNCATE);"); err != nil {
		log.Printf("[SHUTDOWN] SQLite WAL Checkpoint 警告: %v", err)
	} else {
		log.Println("[SHUTDOWN] SQLite WAL 日志已安全刷盘，服务已优雅退出。")
	}
}
