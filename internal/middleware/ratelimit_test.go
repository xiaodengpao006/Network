package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestRateLimitAntiBruteForce(t *testing.T) {
	testIP := "198.51.100.25"

	// 初始状态无失败
	RecordLoginSuccess(testIP)

	// 模拟连续输错 4 次，应该不锁定
	for i := 1; i <= 4; i++ {
		isLocked, remaining := RecordLoginFailure(testIP)
		if isLocked {
			t.Fatalf("第 %d 次失败不应该被锁定", i)
		}
		if remaining != (5 - i) {
			t.Errorf("第 %d 次失败剩余次数预期 %d，实际得到: %d", i, 5-i, remaining)
		}
	}

	// 第 5 次失败，应该立刻触发锁定！
	isLocked, remaining := RecordLoginFailure(testIP)
	if !isLocked {
		t.Fatalf("第 5 次输错密码必须触发锁定！")
	}
	if remaining != 0 {
		t.Errorf("锁定状态下剩余次数应为 0，实际为: %d", remaining)
	}

	// 模拟密码正确重置计数
	RecordLoginSuccess(testIP)
	isLockedAfter, remainingAfter := RecordLoginFailure(testIP)
	if isLockedAfter || remainingAfter != 4 {
		t.Errorf("成功重置后再次失败，剩余次数应恢复为 4，实际为: %d", remainingAfter)
	}
}

func TestLoginTrackerCleanupAndAISlidingWindow(t *testing.T) {
	now := time.Now()
	tracker := &LoginAttemptTracker{
		failures: map[string]*failRecord{
			"expired.ip": {Count: 2, LastFail: now.Add(-20 * time.Minute)},
			"active.ip":  {Count: 5, LastFail: now.Add(-1 * time.Minute), LockedUntil: now.Add(14 * time.Minute)},
		},
		lastCleanup: now.Add(-10 * time.Minute),
	}
	tracker.cleanupExpiredFailures(now)
	if _, ok := tracker.failures["expired.ip"]; ok {
		t.Fatalf("expected expired failure entry to be cleaned up")
	}
	if _, ok := tracker.failures["active.ip"]; !ok {
		t.Fatalf("expected active locked entry to remain")
	}

	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(AIRateLimitMiddleware(2, 120*time.Millisecond))
	r.GET("/ai", func(c *gin.Context) {
		c.Status(http.StatusOK)
	})

	callAI := func() int {
		req := httptest.NewRequest(http.MethodGet, "/ai", nil)
		req.RemoteAddr = "192.0.2.10:1234"
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w.Code
	}

	if code := callAI(); code != http.StatusOK {
		t.Fatalf("1st request expected 200, got %d", code)
	}
	if code := callAI(); code != http.StatusOK {
		t.Fatalf("2nd request expected 200, got %d", code)
	}
	if code := callAI(); code != http.StatusTooManyRequests {
		t.Fatalf("3rd request within window expected 429, got %d", code)
	}

	time.Sleep(150 * time.Millisecond)
	if code := callAI(); code != http.StatusOK {
		t.Fatalf("request after window expiry expected 200, got %d", code)
	}
}
