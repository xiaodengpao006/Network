package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/utils"
)

// TokenValidator 在签名校验通过后做二次校验（用户是否仍存在、令牌是否早于最近一次改密）。
type TokenValidator func(c *gin.Context, claims *utils.JWTClaims) bool

var tokenValidator TokenValidator

// SetTokenValidator 在启动时注册二次校验函数；未注册时仅校验签名与过期时间。
func SetTokenValidator(v TokenValidator) { tokenValidator = v }

func AuthMiddleware(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			// 仅在 GET 类型的 AI 流式/导出接口允许通过 Query ?token= 兜底鉴权，避免普通 API 将 JWT 泄露到访问日志
			if c.Request.Method == http.MethodGet && (strings.HasPrefix(c.Request.URL.Path, "/api/ai/") || strings.HasPrefix(c.Request.URL.Path, "/api/export")) {
				authHeader = c.Query("token")
			}
		} else {
			authHeader = strings.TrimPrefix(authHeader, "Bearer ")
		}

		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "需要登录后访问"})
			return
		}

		claims, err := utils.ParseToken(authHeader, cfg.JWTSecret)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "登录凭证已失效，请重新登录"})
			return
		}

		if tokenValidator != nil && !tokenValidator(c, claims) {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "登录凭证已失效，请重新登录"})
			return
		}

		c.Set("user_id", claims.UserID)
		c.Set("username", claims.Username)
		adminUser := "admin"
		if cfg != nil && strings.TrimSpace(cfg.DefaultAdminUser) != "" {
			adminUser = strings.TrimSpace(cfg.DefaultAdminUser)
		}
		c.Set("is_admin", claims.Username == adminUser)
		c.Next()
	}
}

// GetCurrentUserID 从 Gin 上下文中提取当前认证用户的 ID
// 【初学者架构认知 · 安全防御性编程与零信任原则 (Zero Trust)】
// 绝不能在取不到或类型断言失败时兜底返回管理员 ID (1)！
// 否则未来一旦有新研发人员疏忽漏挂 AuthMiddleware，接口就会出现“未登录者全部直接变成管理员”的灾难级垂直越权事故。
// 必须严格兜底返回 0（代表未授权非法身份）。
func GetCurrentUserID(c *gin.Context) int64 {
	val, exists := c.Get("user_id")
	if !exists {
		return 0 // 安全防御：未登录坚决返回 0，禁止提权为管理员
	}
	if id, ok := val.(int64); ok {
		return id
	}
	return 0
}

// GetCurrentUsername 从 Gin 上下文中提取当前认证用户的用户名
func GetCurrentUsername(c *gin.Context) string {
	val, exists := c.Get("username")
	if !exists {
		return ""
	}
	if name, ok := val.(string); ok {
		return name
	}
	return ""
}

// IsCurrentUserAdmin 判断当前请求上下文中的用户是否为系统管理员
func IsCurrentUserAdmin(c *gin.Context) bool {
	if val, exists := c.Get("is_admin"); exists {
		if isAdmin, ok := val.(bool); ok {
			return isAdmin
		}
	}
	return GetCurrentUsername(c) == "admin"
}

// AdminOnlyMiddleware 拦截非管理员用户的越权操作
// 【初学者架构认知 · 垂直越权防御 (Defense against Vertical Privilege Escalation)】
// 开放用户注册后，普通学员可自由练习，但题库的批量导入、新建、更新、删除属于全站公共资产。
// 必须通过中间件在请求到达业务 Handler 之前执行 RBAC（基于角色的访问控制）权限裁决，
// 只有系统配置的超级管理员（默认为 admin，可通过 ADMIN_USER 环境变量自定义）才允许放行。
func AdminOnlyMiddleware(adminUser ...string) gin.HandlerFunc {
	expectedAdmin := ""
	if len(adminUser) > 0 {
		expectedAdmin = strings.TrimSpace(adminUser[0])
	}
	return func(c *gin.Context) {
		isAdmin := false
		if expectedAdmin != "" {
			isAdmin = (GetCurrentUsername(c) == expectedAdmin)
		} else {
			isAdmin = IsCurrentUserAdmin(c)
		}
		if !isAdmin {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"error": "权限拦截：公共题库与系统配置维护仅限系统超级管理员执行，普通用户无权操作",
			})
			return
		}
		c.Next()
	}
}
