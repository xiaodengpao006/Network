package handlers

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/models"
)

func TestGradeEssayOffline_UsesBestAlternativeAnswer(t *testing.T) {
	blank := &models.CaseBlank{
		Score:   4,
		Answers: []string{"隔离广播域；抑制广播风暴", "增强网络安全性；便于网络分段管理"},
	}
	resp := gradeEssayOfflineRubric("增强网络安全性，便于网络分段管理", blank)
	if resp.Score != 4 || len(resp.MissedPoints) != 0 {
		t.Fatalf("expected full credit via second alternative, got %+v", resp)
	}
}

func TestGradeEssayOffline_EmptyRubricPointsDoNotCountInDenominator(t *testing.T) {
	pts := splitRubricPoints([]string{"隔离广播域；()；--；抑制广播风暴"})
	if len(pts) != 2 {
		t.Fatalf("expected junk points filtered, got %v", pts)
	}
	blank := &models.CaseBlank{Score: 4, Answers: []string{"隔离广播域；()；--；抑制广播风暴"}}
	resp := gradeEssayOfflineRubric("隔离广播域，抑制广播风暴", blank)
	if resp.Score != 4 {
		t.Fatalf("expected full score, got %+v", resp)
	}
}

func TestRubricPointHit_StrictForShortPoints(t *testing.T) {
	// 3 字采分点只命中 1 个 bigram 不应得分
	if rubricPointHit("广播风", "广播域") {
		t.Fatal("short point must require full containment")
	}
	if !rubricPointHit("xx广播域xx", "广播域") {
		t.Fatal("full containment should hit")
	}
	if rubricPointHit("抑制广播", "抑制广播风暴") {
		t.Fatal("partial overlap below 0.7 should not hit")
	}
}

func TestParseEssayScore(t *testing.T) {
	cases := []struct {
		in   string
		want int
		ok   bool
	}{
		{"3", 3, true}, {"2.5", 3, true}, {"3.0", 3, true}, {"-1", 0, true}, {"99", 4, true}, {"abc", 0, false},
	}
	for _, tc := range cases {
		got, ok := parseEssayScore(json.Number(tc.in), 4)
		if got != tc.want || ok != tc.ok {
			t.Errorf("parseEssayScore(%q) = %d,%v want %d,%v", tc.in, got, ok, tc.want, tc.ok)
		}
	}
	// 数字字符串可通过 json.Number 解码
	var v struct {
		Score json.Number `json:"score"`
	}
	if err := json.Unmarshal([]byte(`{"score":"3"}`), &v); err != nil {
		t.Fatalf("quoted numeric string should decode: %v", err)
	}
}

func TestPickWeakDomainsSortedByAccuracy(t *testing.T) {
	stats := []models.DomainStat{
		{Domain: "A", Total: 50, Accuracy: 65},
		{Domain: "B", Total: 20, Accuracy: 30},
		{Domain: "C", Total: 10, Accuracy: 50},
		{Domain: "D", Total: 1, Accuracy: 0},
	}
	got := pickWeakDomains(stats, 2)
	if len(got) != 2 || !strings.HasPrefix(got[0], "B") || !strings.HasPrefix(got[1], "C") {
		t.Fatalf("unexpected weak domains: %v", got)
	}
}

func TestSupportsVisionModel_OSeriesPrefixOnly(t *testing.T) {
	for m, want := range map[string]bool{"o1-mini": true, "o3": true, "openai/o4-mini": true, "foo-o1-text": false, "deepseek-coder3": false} {
		if got := supportsVisionModel(m); got != want {
			t.Errorf("supportsVisionModel(%q)=%v want %v", m, got, want)
		}
	}
}

func TestResolveImageToDataURI_LocalhostByHostAndSVGSkipped(t *testing.T) {
	if got := resolveImageToDataURI("data:image/svg+xml;base64,AAAA"); got != "" {
		t.Errorf("svg data uri should be skipped, got %q", got)
	}
	// 远程 URL 路径里含 localhost 不应被当作本地文件
	remote := "https://example.com/a/localhost/x.png"
	if got := resolveImageToDataURI(remote); got != remote {
		t.Errorf("remote url should pass through, got %q", got)
	}
}

func TestSummarizeUpstreamError_TruncatesAndHidesBody(t *testing.T) {
	long := strings.Repeat("x", 1000)
	body, _ := json.Marshal(map[string]any{"error": map[string]string{"message": long}})
	got := summarizeUpstreamError(401, body)
	if !strings.HasPrefix(got, "HTTP 401: ") || len([]rune(got)) > 330 {
		t.Fatalf("unexpected summary length=%d", len([]rune(got)))
	}
	if got := summarizeUpstreamError(502, []byte("<html>bad gateway</html>")); got != "HTTP 502" {
		t.Fatalf("html body must not leak, got %q", got)
	}
}

func TestStreamAIChatRequest_NonSSEJSONFallbackUsesMessageContent(t *testing.T) {
	gin.SetMode(gin.TestMode)
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("{\n\"choices\":[{\"message\":{\"content\":\"whole-answer\"}}]\n}"))
	}))
	defer upstream.Close()

	h := &AIHandler{}
	r := gin.New()
	r.POST("/stream", func(c *gin.Context) {
		h.streamAIChatRequest(c, upstream.URL, "deepseek-chat", "sk-test", "sys", "usr", nil, nil, "offline")
	})
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/stream", nil))
	body := w.Body.String()
	if !strings.Contains(body, "whole-answer") || !strings.Contains(body, "[DONE]") {
		t.Fatalf("expected buffered JSON content, got: %s", body)
	}
}
