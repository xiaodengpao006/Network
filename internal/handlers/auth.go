package handlers

import (
	"database/sql"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"

	"rk-quiz/internal/config"
	"rk-quiz/internal/middleware"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/utils"
)

// AuthHandler 负责用户注册、登录鉴权、个人资料查询与密码修改。
// 遵循依赖倒置原则 (DIP)：依赖 UserRepository 抽象接口。
// 遵循单一职责原则 (SRP)：专注于用户认证相关的 HTTP 业务逻辑。
type AuthHandler struct {
	userRepo repository.UserRepository
	cfg      *config.Config
}

func NewAuthHandler(userRepo repository.UserRepository, cfg *config.Config) *AuthHandler {
	return &AuthHandler{
		userRepo: userRepo,
		cfg:      cfg,
	}
}

// Register 允许学员创建完全独立的个人备考学习账号
func (h *AuthHandler) Register(c *gin.Context) {
	var req models.LoginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误，请输入用户名和密码"})
		return
	}

	req.Username = strings.TrimSpace(req.Username)
	req.Password = strings.TrimSpace(req.Password)

	usernameRunes := utf8.RuneCountInString(req.Username)
	if usernameRunes < 2 || usernameRunes > 20 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "用户名长度需在 2 到 20 个字符之间"})
		return
	}
	if utf8.RuneCountInString(req.Password) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "为了保障公网部署安全，密码长度至少需要 6 位"})
		return
	}
	if len(req.Password) > 72 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "密码长度过长（不能超过 72 字节）"})
		return
	}

	existing, err := h.userRepo.FindByUsername(c.Request.Context(), req.Username)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "查询用户信息失败，请稍后重试"})
		return
	}
	if existing != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "该用户名已被注册，请换一个用户名"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "密码加密存储失败"})
		return
	}

	newID, err := h.userRepo.CreateUser(c.Request.Context(), req.Username, string(hash))
	if err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "unique constraint") {
			c.JSON(http.StatusConflict, gin.H{"error": "该用户名已被注册，请换一个用户名"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "注册失败: " + err.Error()})
		return
	}

	token, err := utils.GenerateTokenWithPV(newID, req.Username, h.cfg.JWTSecret, utils.PasswordVersion(string(hash)))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "生成登录令牌失败"})
		return
	}

	c.JSON(http.StatusOK, models.LoginResp{
		Token:             token,
		Username:          req.Username,
		IsDefaultPassword: false,
	})
}

// Login 校验用户凭据并生成 JWT 认证令牌，集成 IP 级防暴力破解安全防御
func (h *AuthHandler) Login(c *gin.Context) {
	var req models.LoginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请输入用户名和密码"})
		return
	}

	req.Username = strings.TrimSpace(req.Username)
	req.Password = strings.TrimSpace(req.Password)

	ip := c.ClientIP()

	u, err := h.userRepo.FindByUsername(c.Request.Context(), req.Username)
	if err != nil || u == nil {
		time.Sleep(500 * time.Millisecond) // 引入微延迟，显著挫败自动化暴力破解脚本
		locked, remaining := middleware.RecordLoginFailure(ip)
		if locked {
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "⚠️ 连续密码错误达到 5 次，当前 IP 已被锁定 15 分钟！"})
			return
		}
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": fmt.Sprintf("用户名或密码错误 (防爆破保护：连续错误5次将锁定IP，剩余尝试次数: %d)", remaining),
		})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(u.PasswordHash), []byte(req.Password)); err != nil {
		time.Sleep(500 * time.Millisecond) // 引入微延迟
		locked, remaining := middleware.RecordLoginFailure(ip)
		if locked {
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "⚠️ 连续密码错误达到 5 次，当前 IP 已被锁定 15 分钟！"})
			return
		}
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": fmt.Sprintf("用户名或密码错误 (防爆破保护：连续错误5次将锁定IP，剩余尝试次数: %d)", remaining),
		})
		return
	}

	// 密码比对正确，清除该 IP 的失败记录
	middleware.RecordLoginSuccess(ip)

	token, err := utils.GenerateTokenWithPV(u.ID, u.Username, h.cfg.JWTSecret, utils.PasswordVersion(u.PasswordHash))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "生成登录令牌失败"})
		return
	}

	// 检查当前管理员账号是否仍在使用默认弱密码 admin123
	adminUser := "admin"
	if h.cfg != nil && strings.TrimSpace(h.cfg.DefaultAdminUser) != "" {
		adminUser = strings.TrimSpace(h.cfg.DefaultAdminUser)
	}
	isDefault := false
	if u.Username == adminUser && req.Password == "admin123" {
		isDefault = true
	}

	c.JSON(http.StatusOK, models.LoginResp{
		Token:             token,
		Username:          u.Username,
		IsDefaultPassword: isDefault,
	})
}

var defaultAdminHashCache sync.Map // passwordHash -> bool

// IsDefaultAdminPassword 判断指定管理员账号是否仍使用默认弱口令 "admin123"，并对结果按密码哈希缓存以消除重复 bcrypt CPU 开销
func IsDefaultAdminPassword(username, adminUser, passwordHash string) bool {
	if username == "" || username != adminUser || passwordHash == "" {
		return false
	}
	if cached, ok := defaultAdminHashCache.Load(passwordHash); ok {
		return cached.(bool)
	}
	isDef := bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte("admin123")) == nil
	defaultAdminHashCache.Store(passwordHash, isDef)
	return isDef
}

// GetProfile 获取当前登录用户的个人基本信息
func (h *AuthHandler) GetProfile(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	u, err := h.userRepo.FindByID(c.Request.Context(), userID)
	if err != nil || u == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	adminUser := "admin"
	if h.cfg != nil && strings.TrimSpace(h.cfg.DefaultAdminUser) != "" {
		adminUser = strings.TrimSpace(h.cfg.DefaultAdminUser)
	}
	isAdmin := (u.Username == adminUser)
	isDefault := IsDefaultAdminPassword(u.Username, adminUser, u.PasswordHash)

	c.JSON(http.StatusOK, gin.H{
		"id":                  u.ID,
		"username":            u.Username,
		"created_at":          u.CreatedAt,
		"is_admin":            isAdmin,
		"is_default_password": isDefault,
	})
}

// ChangePassword 允许用户修改当前账号的登录密码
func (h *AuthHandler) ChangePassword(c *gin.Context) {
	userID := middleware.GetCurrentUserID(c)
	var req models.ChangePasswordReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误，请提供旧密码与新密码"})
		return
	}

	req.OldPassword = strings.TrimSpace(req.OldPassword)
	req.NewPassword = strings.TrimSpace(req.NewPassword)

	if utf8.RuneCountInString(req.NewPassword) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "为了保障公网系统安全，新密码长度至少需要 6 位"})
		return
	}
	if len(req.NewPassword) > 72 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "新密码长度过长（不能超过 72 字节）"})
		return
	}

	u, err := h.userRepo.FindByID(c.Request.Context(), userID)
	if err != nil || u == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "用户不存在"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(u.PasswordHash), []byte(req.OldPassword)); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "旧密码验证失败，请确认输入正确"})
		return
	}

	newHash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "加密新密码失败"})
		return
	}

	if err := h.userRepo.UpdatePassword(c.Request.Context(), userID, string(newHash)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新密码失败"})
		return
	}

	// 旧令牌因密码版本变化而失效，这里同步签发新令牌，让当前设备无需重新登录
	newToken, err := utils.GenerateTokenWithPV(u.ID, u.Username, h.cfg.JWTSecret, utils.PasswordVersion(string(newHash)))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "签发新登录令牌失败，请使用新密码重新登录"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "密码修改成功，公网弱口令隐患已解除！请牢记新密码", "token": newToken})
}
