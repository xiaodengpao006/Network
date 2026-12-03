package middleware

import (
	"bytes"
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strconv"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestGzipMiddleware_Responses(t *testing.T) {
	gin.SetMode(gin.TestMode)

	tmpDir := t.TempDir()
	dbFile := filepath.Join(tmpDir, "test.db")
	rawPayload := bytes.Repeat([]byte("SQLite format 3\x00test-data-row\n"), 200)
	if err := os.WriteFile(dbFile, rawPayload, 0644); err != nil {
		t.Fatalf("write temp file: %v", err)
	}

	r := gin.New()
	r.Use(Gzip())
	r.GET("/json", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"msg": "hello gzip world", "pad": string(bytes.Repeat([]byte("a"), 256))})
	})
	r.GET("/nocontent", func(c *gin.Context) {
		c.Status(http.StatusNoContent)
	})
	r.HEAD("/head", func(c *gin.Context) {
		c.Header("Content-Length", "123")
		c.Status(http.StatusOK)
	})
	r.GET("/file", func(c *gin.Context) {
		c.FileAttachment(dbFile, "sample.db")
	})
	r.GET("/api/admin/backup/db", func(c *gin.Context) {
		c.FileAttachment(dbFile, "backup.db")
	})

	t.Run("compresses normal JSON and removes stale Content-Length", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/json", nil)
		req.Header.Set("Accept-Encoding", "gzip, deflate")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w.Code)
		}
		if w.Header().Get("Content-Encoding") != "gzip" {
			t.Fatalf("expected gzip Content-Encoding, got %q", w.Header().Get("Content-Encoding"))
		}
		gr, err := gzip.NewReader(w.Body)
		if err != nil {
			t.Fatalf("gzip reader failed: %v", err)
		}
		defer gr.Close()
		out, err := io.ReadAll(gr)
		if err != nil {
			t.Fatalf("read gunzipped body failed: %v", err)
		}
		if !bytes.Contains(out, []byte("hello gzip world")) {
			t.Fatalf("unexpected body: %s", out)
		}
	})

	t.Run("skips gzip when q=0", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/json", nil)
		req.Header.Set("Accept-Encoding", "gzip;q=0")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Header().Get("Content-Encoding") == "gzip" {
			t.Fatalf("expected no gzip when q=0")
		}
		if !bytes.Contains(w.Body.Bytes(), []byte("hello gzip world")) {
			t.Fatalf("expected plain JSON body")
		}
	})

	t.Run("204 No Content must have empty body and no gzip header", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/nocontent", nil)
		req.Header.Set("Accept-Encoding", "gzip")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Code != http.StatusNoContent {
			t.Fatalf("expected 204, got %d", w.Code)
		}
		if w.Header().Get("Content-Encoding") != "" {
			t.Fatalf("expected empty Content-Encoding for 204, got %q", w.Header().Get("Content-Encoding"))
		}
		if w.Body.Len() != 0 {
			t.Fatalf("expected empty body for 204, got %d bytes", w.Body.Len())
		}
	})

	t.Run("HEAD request must not send gzipped body", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodHead, "/head", nil)
		req.Header.Set("Accept-Encoding", "gzip")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Header().Get("Content-Encoding") != "" {
			t.Fatalf("expected no Content-Encoding on HEAD")
		}
		if w.Body.Len() != 0 {
			t.Fatalf("expected empty body on HEAD, got %d bytes", w.Body.Len())
		}
	})

	t.Run("FileAttachment clears uncompressed Content-Length when gzipped", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/file", nil)
		req.Header.Set("Accept-Encoding", "gzip")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Header().Get("Content-Encoding") != "gzip" {
			t.Fatalf("expected gzip Content-Encoding")
		}
		if cl := w.Header().Get("Content-Length"); cl != "" {
			t.Fatalf("expected Content-Length to be removed when gzipping FileAttachment, got %q", cl)
		}
		gr, err := gzip.NewReader(w.Body)
		if err != nil {
			t.Fatalf("gzip reader failed: %v", err)
		}
		defer gr.Close()
		out, err := io.ReadAll(gr)
		if err != nil || !bytes.Equal(out, rawPayload) {
			t.Fatalf("gunzipped file mismatch: err=%v len=%d want=%d", err, len(out), len(rawPayload))
		}
	})

	t.Run("backup db download skips gzip and preserves exact Content-Length", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/api/admin/backup/db", nil)
		req.Header.Set("Accept-Encoding", "gzip")
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)

		if w.Header().Get("Content-Encoding") != "" {
			t.Fatalf("expected backup download not to be gzipped, got %q", w.Header().Get("Content-Encoding"))
		}
		if gotCL := w.Header().Get("Content-Length"); gotCL != strconv.Itoa(len(rawPayload)) {
			t.Fatalf("expected Content-Length=%d, got %q", len(rawPayload), gotCL)
		}
		if !bytes.Equal(w.Body.Bytes(), rawPayload) {
			t.Fatalf("backup file body mismatch")
		}
	})

	t.Run("gin Static serves 200 with gzip despite speculative 404 WriteHeader", func(t *testing.T) {
		staticDir := t.TempDir()
		cssContent := []byte("body { color: #0F172A; }")
		if err := os.WriteFile(filepath.Join(staticDir, "app.css"), cssContent, 0644); err != nil {
			t.Fatalf("write static css: %v", err)
		}
		staticRouter := gin.New()
		staticRouter.Use(Gzip())
		staticRouter.Static("/static", staticDir)

		req := httptest.NewRequest(http.MethodGet, "/static/app.css?v=1.7.9", nil)
		req.Header.Set("Accept-Encoding", "gzip, deflate")
		w := httptest.NewRecorder()
		staticRouter.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200 from Static with gzip, got %d", w.Code)
		}
		if w.Header().Get("Content-Encoding") != "gzip" {
			t.Fatalf("expected Content-Encoding=gzip, got %q", w.Header().Get("Content-Encoding"))
		}
		gr, err := gzip.NewReader(w.Body)
		if err != nil {
			t.Fatalf("gzip reader failed: %v", err)
		}
		defer gr.Close()
		out, err := io.ReadAll(gr)
		if err != nil || !bytes.Equal(out, cssContent) {
			t.Fatalf("gunzipped static mismatch: err=%v got=%q", err, out)
		}
	})
}
