package handlers

import (
	"bytes"
	"context"
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
)

type mockAuthUserRepo struct {
	repository.UserRepository
	users map[string]*models.User
}

func (m *mockAuthUserRepo) FindByUsername(ctx context.Context, username string) (*models.User, error) {
	if u, ok := m.users[username]; ok {
		return u, nil
	}
	return nil, sql.ErrNoRows
}

func (m *mockAuthUserRepo) CreateUser(ctx context.Context, username, passwordHash string) (int64, error) {
	id := int64(len(m.users) + 1)
	m.users[username] = &models.User{ID: id, Username: username, PasswordHash: passwordHash}
	return id, nil
}

func TestRegister_UnicodeUsernameAndBcryptMaxBytes(t *testing.T) {
	gin.SetMode(gin.TestMode)

	repo := &mockAuthUserRepo{users: make(map[string]*models.User)}
	h := NewAuthHandler(repo, &config.Config{JWTSecret: "secret"})
	r := gin.New()
	r.POST("/register", h.Register)

	t.Run("accepts 8 Chinese runes (24 UTF-8 bytes) username", func(t *testing.T) {
		body, _ := json.Marshal(map[string]string{
			"username": "网络工程师学员峰",
			"password": "Password123",
		})
		req := httptest.NewRequest(http.MethodPost, "/register", bytes.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200 for 8-rune Chinese username, got %d (%s)", w.Code, w.Body.String())
		}
	})

	t.Run("rejects password longer than 72 bytes cleanly", func(t *testing.T) {
		body, _ := json.Marshal(map[string]string{
			"username": "alice_user",
			"password": strings.Repeat("a", 73),
		})
		req := httptest.NewRequest(http.MethodPost, "/register", bytes.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for >72 byte password, got %d (%s)", w.Code, w.Body.String())
		}
	})
}
