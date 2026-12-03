package handlers

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestStreamAIChatRequest_HandlesTrailingChunkWithoutNewlineAndNoTransferEncodingHeader(t *testing.T) {
	gin.SetMode(gin.TestMode)

	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/event-stream")
		w.WriteHeader(http.StatusOK)
		_, _ = fmt.Fprint(w, "data: {\"choices\":[{\"delta\":{\"content\":\"first-\"}}]}\n\n")
		// 刻意不加末尾换行符，直接结束响应触发 io.EOF
		_, _ = fmt.Fprint(w, "data: {\"choices\":[{\"delta\":{\"content\":\"last\"}}]}")
	}))
	defer upstream.Close()

	h := &AIHandler{}
	r := gin.New()
	r.POST("/stream", func(c *gin.Context) {
		h.streamAIChatRequest(c, upstream.URL, "deepseek-chat", "sk-test", "sys", "usr", nil, nil, "offline")
	})

	req := httptest.NewRequest(http.MethodPost, "/stream", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	if te := w.Header().Get("Transfer-Encoding"); te != "" {
		t.Fatalf("Transfer-Encoding header must not be manually set for HTTP/2 compatibility, got %q", te)
	}
	body := w.Body.String()
	if !strings.Contains(body, `"chunk":"first-"`) || !strings.Contains(body, `"chunk":"last"`) {
		t.Fatalf("expected both chunks including EOF trailing line without newline, got: %s", body)
	}
	if !strings.Contains(body, "data: [DONE]") {
		t.Fatalf("expected [DONE] marker, got: %s", body)
	}
}

func TestSupportsVisionModel(t *testing.T) {
	cases := []struct {
		model string
		want  bool
	}{
		{"deepseek-chat", false},
		{"deepseek-reasoner", false},
		{"gpt-3.5-turbo", false},
		{"qwen-plus", false},
		{"deepseek-vl2", true},
		{"gemini-2.5-flash", true},
		{"gpt-4o", true},
		{"claude-3-5-sonnet", true},
		{"qwen2.5-vl-72b", true},
	}
	for _, tc := range cases {
		if got := supportsVisionModel(tc.model); got != tc.want {
			t.Errorf("supportsVisionModel(%q) = %v, want %v", tc.model, got, tc.want)
		}
	}
}

func TestResolveLocalImagePath_BlocksTraversalAndNonAssetFiles(t *testing.T) {
	blocked := []string{
		"../../go.mod",
		"../main.go",
		"go.mod",
		"quiz.db",
		"/etc/passwd",
		`..\..\go.mod`,
	}
	for _, p := range blocked {
		if got := resolveLocalImagePath(p); got != "" {
			t.Errorf("expected resolveLocalImagePath(%q) to be blocked, got %q", p, got)
		}
	}
}
