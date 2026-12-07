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
	"sync/atomic"
	"testing"
	"testing/fstest"

	"github.com/gin-gonic/gin"
)

func gunzipBytes(t *testing.T, data []byte) []byte {
	t.Helper()
	gr, err := gzip.NewReader(bytes.NewReader(data))
	if err != nil {
		t.Fatalf("gzip reader failed: %v", err)
	}
	defer gr.Close()
	out, err := io.ReadAll(gr)
	if err != nil {
		t.Fatalf("gunzip read failed: %v", err)
	}
	return out
}

func TestStaticAssetCache_ETag304PreGzipAndHotReload(t *testing.T) {
	gin.SetMode(gin.TestMode)

	largeJS := bytes.Repeat([]byte("console.log('rk-quiz-perf-cache');\n"), 40)
	embedFS := fstest.MapFS{
		"index.html":          &fstest.MapFile{Data: append([]byte("<!DOCTYPE html><html>"), bytes.Repeat([]byte("<div>ok</div>"), 40)...)},
		"static/app/app.js":   &fstest.MapFile{Data: largeJS},
		"static/vendor/v.js":  &fstest.MapFile{Data: largeJS},
		"static/icons/a.png":  &fstest.MapFile{Data: []byte{0x89, 'P', 'N', 'G', 0x0d, 0x0a, 0x1a, 0x0a}},
		"manifest.json":       &fstest.MapFile{Data: []byte(`{"name":"rk-quiz"}`)},
		"sw.js":               &fstest.MapFile{Data: []byte("self.addEventListener('fetch',()=>{});")},
	}

	t.Run("embedded mode serves pre-gzipped bytes, ETag, and 304 without double gzip", func(t *testing.T) {
		cache := NewStaticAssetCache("nonexistent-dir", embedFS, true)
		r := gin.New()
		r.Use(Gzip())
		r.GET("/static/*filepath", cache.ServeStaticTree())
		r.HEAD("/static/*filepath", cache.ServeStaticTree())
		r.NoRoute(func(c *gin.Context) {
			cache.ServeNoRouteSPA(c)
		})

		req1 := httptest.NewRequest(http.MethodGet, "/static/app/app.js?v=1.8.0", nil)
		req1.Header.Set("Accept-Encoding", "gzip, deflate")
		w1 := httptest.NewRecorder()
		r.ServeHTTP(w1, req1)

		if w1.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w1.Code)
		}
		etag := w1.Header().Get("ETag")
		if etag == "" {
			t.Fatalf("expected non-empty ETag for embedded asset")
		}
		if cc := w1.Header().Get("Cache-Control"); cc != "no-cache, must-revalidate" {
			t.Fatalf("expected app Cache-Control, got %q", cc)
		}
		if ce := w1.Header().Get("Content-Encoding"); ce != "gzip" {
			t.Fatalf("expected gzip Content-Encoding, got %q", ce)
		}
		if cl := w1.Header().Get("Content-Length"); cl != strconv.Itoa(w1.Body.Len()) {
			t.Fatalf("expected exact pre-gzipped Content-Length %d, got %q", w1.Body.Len(), cl)
		}
		plain := gunzipBytes(t, w1.Body.Bytes())
		if !bytes.Equal(plain, largeJS) {
			t.Fatalf("gunzipped body mismatch: len=%d want=%d", len(plain), len(largeJS))
		}

		// Repeat request with If-None-Match returns 304 Not Modified with empty body
		req304 := httptest.NewRequest(http.MethodGet, "/static/app/app.js?v=1.8.0", nil)
		req304.Header.Set("Accept-Encoding", "gzip")
		req304.Header.Set("If-None-Match", etag)
		w304 := httptest.NewRecorder()
		r.ServeHTTP(w304, req304)
		if w304.Code != http.StatusNotModified {
			t.Fatalf("expected 304 on ETag match, got %d", w304.Code)
		}
		if w304.Body.Len() != 0 {
			t.Fatalf("expected empty body on 304, got %d bytes", w304.Body.Len())
		}

		// Vendor asset gets immutable Cache-Control
		reqVendor := httptest.NewRequest(http.MethodGet, "/static/vendor/v.js", nil)
		wVendor := httptest.NewRecorder()
		r.ServeHTTP(wVendor, reqVendor)
		if wVendor.Code != http.StatusOK {
			t.Fatalf("expected 200 on vendor asset, got %d", wVendor.Code)
		}
		if cc := wVendor.Header().Get("Cache-Control"); cc != "public, max-age=31536000, immutable" {
			t.Fatalf("expected immutable Cache-Control for vendor asset, got %q", cc)
		}

		// Path traversal attempt must return 404
		reqTrav := httptest.NewRequest(http.MethodGet, "/static/../../go.mod", nil)
		wTrav := httptest.NewRecorder()
		r.ServeHTTP(wTrav, reqTrav)
		if wTrav.Code != http.StatusNotFound {
			t.Fatalf("expected 404 on traversal, got %d", wTrav.Code)
		}

		// SPA fallback serves index.html with ETag and no-cache, must-revalidate
		reqHome := httptest.NewRequest(http.MethodGet, "/", nil)
		reqHome.Header.Set("Accept-Encoding", "gzip")
		wHome := httptest.NewRecorder()
		r.ServeHTTP(wHome, reqHome)
		if wHome.Code != http.StatusOK || wHome.Header().Get("ETag") == "" {
			t.Fatalf("expected 200 and ETag on index.html, got code=%d etag=%q", wHome.Code, wHome.Header().Get("ETag"))
		}
		if cc := wHome.Header().Get("Cache-Control"); cc != "no-cache, must-revalidate" {
			t.Fatalf("expected index Cache-Control no-cache, must-revalidate, got %q", cc)
		}
	})

	t.Run("disk hot-reload updates ETag and content immediately", func(t *testing.T) {
		tmpWeb := t.TempDir()
		appDir := filepath.Join(tmpWeb, "static", "app")
		if err := os.MkdirAll(appDir, 0755); err != nil {
			t.Fatalf("mkdir failed: %v", err)
		}
		target := filepath.Join(appDir, "hot.js")
		v1 := bytes.Repeat([]byte("var version = 1;\n"), 30)
		v2 := bytes.Repeat([]byte("var version = 2000;\n"), 30)
		if err := os.WriteFile(target, v1, 0644); err != nil {
			t.Fatalf("write v1 failed: %v", err)
		}

		cache := NewStaticAssetCache(tmpWeb, embedFS, false)
		r := gin.New()
		r.GET("/static/*filepath", cache.ServeStaticTree())

		req1 := httptest.NewRequest(http.MethodGet, "/static/app/hot.js", nil)
		w1 := httptest.NewRecorder()
		r.ServeHTTP(w1, req1)
		etag1 := w1.Header().Get("ETag")
		if etag1 == "" || !bytes.Equal(w1.Body.Bytes(), v1) {
			t.Fatalf("unexpected v1 response: code=%d etag=%q", w1.Code, etag1)
		}

		if err := os.WriteFile(target, v2, 0644); err != nil {
			t.Fatalf("write v2 failed: %v", err)
		}

		req2 := httptest.NewRequest(http.MethodGet, "/static/app/hot.js", nil)
		req2.Header.Set("If-None-Match", etag1)
		w2 := httptest.NewRecorder()
		r.ServeHTTP(w2, req2)
		if w2.Code != http.StatusOK {
			t.Fatalf("expected 200 after disk file update, got %d", w2.Code)
		}
		if w2.Header().Get("ETag") == etag1 || !bytes.Equal(w2.Body.Bytes(), v2) {
			t.Fatalf("expected updated ETag and body after hot reload")
		}
	})
}

func TestCachedCatalogJSON_VersioningAnd304(t *testing.T) {
	gin.SetMode(gin.TestMode)
	catalog := NewCachedCatalogJSON()
	var version uint64 = 1
	var loadCalls atomic.Int32

	r := gin.New()
	r.Use(Gzip())
	r.GET("/api/catalog", func(c *gin.Context) {
		v := atomic.LoadUint64(&version)
		err := catalog.Serve(c, v, func() (interface{}, error) {
			n := loadCalls.Add(1)
			return map[string]interface{}{
				"version": v,
				"loads":   n,
				"pad":     string(bytes.Repeat([]byte("x"), 300)),
			}, nil
		})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		}
	})

	req1 := httptest.NewRequest(http.MethodGet, "/api/catalog", nil)
	req1.Header.Set("Accept-Encoding", "gzip")
	w1 := httptest.NewRecorder()
	r.ServeHTTP(w1, req1)
	if w1.Code != http.StatusOK || w1.Header().Get("Content-Encoding") != "gzip" {
		t.Fatalf("expected 200 gzipped JSON, got %d ce=%q", w1.Code, w1.Header().Get("Content-Encoding"))
	}
	etag1 := w1.Header().Get("ETag")
	if etag1 == "" || loadCalls.Load() != 1 {
		t.Fatalf("expected ETag and 1 loader call, got etag=%q loads=%d", etag1, loadCalls.Load())
	}

	// Second request without ETag serves from RAM cache without invoking loader again
	req2 := httptest.NewRequest(http.MethodGet, "/api/catalog", nil)
	req2.Header.Set("Accept-Encoding", "gzip")
	w2 := httptest.NewRecorder()
	r.ServeHTTP(w2, req2)
	if w2.Code != http.StatusOK || loadCalls.Load() != 1 {
		t.Fatalf("expected RAM cache hit (loads=1), got loads=%d", loadCalls.Load())
	}

	// Request with matching ETag returns 304 Not Modified without calling loader
	req3 := httptest.NewRequest(http.MethodGet, "/api/catalog", nil)
	req3.Header.Set("Accept-Encoding", "gzip")
	req3.Header.Set("If-None-Match", etag1)
	w3 := httptest.NewRecorder()
	r.ServeHTTP(w3, req3)
	if w3.Code != http.StatusNotModified || w3.Body.Len() != 0 {
		t.Fatalf("expected 304 with empty body, got code=%d len=%d", w3.Code, w3.Body.Len())
	}

	// Bumping version triggers fresh serialization and new ETag
	atomic.StoreUint64(&version, 2)
	req4 := httptest.NewRequest(http.MethodGet, "/api/catalog", nil)
	req4.Header.Set("Accept-Encoding", "gzip")
	req4.Header.Set("If-None-Match", etag1)
	w4 := httptest.NewRecorder()
	r.ServeHTTP(w4, req4)
	if w4.Code != http.StatusOK || loadCalls.Load() != 2 || w4.Header().Get("ETag") == etag1 {
		t.Fatalf("expected reload on version bump, got code=%d loads=%d", w4.Code, loadCalls.Load())
	}

	// Regression: calling Invalidate() without incrementing repo version must NOT serve empty 200 body
	catalog.Invalidate()
	req5 := httptest.NewRequest(http.MethodGet, "/api/catalog", nil)
	w5 := httptest.NewRecorder()
	r.ServeHTTP(w5, req5)
	if w5.Code != http.StatusOK || w5.Body.Len() == 0 {
		t.Fatalf("expected non-empty 200 after Invalidate() with unchanged repo version, got code=%d len=%d", w5.Code, w5.Body.Len())
	}
}
