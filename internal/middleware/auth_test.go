package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/utils"
)

func TestAdminOnlyMiddleware_CustomAdminUser(t *testing.T) {
	gin.SetMode(gin.TestMode)

	cfg := &config.Config{
		JWTSecret:        "test-secret-key",
		DefaultAdminUser: "superadmin",
	}

	r := gin.New()
	protected := r.Group("/api")
	protected.Use(AuthMiddleware(cfg))
	adminGroup := protected.Group("")
	adminGroup.Use(AdminOnlyMiddleware(cfg.DefaultAdminUser))
	adminGroup.GET("/admin/check", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"is_admin": IsCurrentUserAdmin(c)})
	})

	callWithUser := func(uid int64, username string) *httptest.ResponseRecorder {
		tok, err := utils.GenerateToken(uid, username, cfg.JWTSecret)
		if err != nil {
			t.Fatalf("generate token: %v", err)
		}
		req := httptest.NewRequest(http.MethodGet, "/api/admin/check", nil)
		req.Header.Set("Authorization", "Bearer "+tok)
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}

	if w := callWithUser(1, "superadmin"); w.Code != http.StatusOK {
		t.Fatalf("expected custom admin 'superadmin' to pass with 200, got %d (%s)", w.Code, w.Body.String())
	}
	if w := callWithUser(2, "admin"); w.Code != http.StatusForbidden {
		t.Fatalf("expected non-configured 'admin' user to be rejected with 403 when ADMIN_USER=superadmin, got %d", w.Code)
	}
	if w := callWithUser(3, "alice"); w.Code != http.StatusForbidden {
		t.Fatalf("expected normal user 'alice' to be rejected with 403, got %d", w.Code)
	}
}
