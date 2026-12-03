package handlers

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
)

func TestUploadImage_MagicBytesAndValidation(t *testing.T) {
	gin.SetMode(gin.TestMode)

	cfg := &config.Config{UploadDir: t.TempDir()}
	h := NewUploadHandler(cfg)
	r := gin.New()
	r.POST("/upload", h.UploadImage)

	t.Run("rejects HTML payload disguised with .png extension", func(t *testing.T) {
		var buf bytes.Buffer
		mw := multipart.NewWriter(&buf)
		fw, err := mw.CreateFormFile("file", "evil.png")
		if err != nil {
			t.Fatalf("create form file: %v", err)
		}
		_, _ = fw.Write([]byte("<html><script>alert(1)</script></html>"))
		_ = mw.Close()

		req := httptest.NewRequest(http.MethodPost, "/upload", &buf)
		req.Header.Set("Content-Type", mw.FormDataContentType())
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for disguised HTML upload, got %d (%s)", w.Code, w.Body.String())
		}
	})

	t.Run("rejects SVG payload disguised as base64 image/png", func(t *testing.T) {
		svgB64 := base64.StdEncoding.EncodeToString([]byte(`<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>`))
		payload, _ := json.Marshal(map[string]string{
			"image_base64": "data:image/png;base64," + svgB64,
		})
		req := httptest.NewRequest(http.MethodPost, "/upload", bytes.NewReader(payload))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for disguised SVG base64, got %d (%s)", w.Code, w.Body.String())
		}
	})

	t.Run("rejects empty base64 JSON with specific error instead of falling through", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/upload", strings.NewReader(`{"image_base64":""}`))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusBadRequest || !strings.Contains(w.Body.String(), "Base64") {
			t.Fatalf("expected Base64 validation error, got %d (%s)", w.Code, w.Body.String())
		}
	})

	t.Run("accepts real PNG magic bytes", func(t *testing.T) {
		// Minimal valid 1x1 PNG bytes
		pngBytes := []byte{
			0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
			0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
			0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
			0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
			0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41,
			0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
			0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00,
			0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE,
			0x42, 0x60, 0x82,
		}
		var buf bytes.Buffer
		mw := multipart.NewWriter(&buf)
		fw, err := mw.CreateFormFile("file", "valid.png")
		if err != nil {
			t.Fatalf("create form file: %v", err)
		}
		_, _ = fw.Write(pngBytes)
		_ = mw.Close()

		req := httptest.NewRequest(http.MethodPost, "/upload", &buf)
		req.Header.Set("Content-Type", mw.FormDataContentType())
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), ".png") {
			t.Fatalf("expected 200 for valid PNG, got %d (%s)", w.Code, w.Body.String())
		}
	})
}
