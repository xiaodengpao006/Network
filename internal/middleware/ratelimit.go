// package middleware 提供 Gin Web 框架的通用中间件功能
// 中间件（Middleware）是指在 HTTP 请求到达核心业务 Handler 之前或之后执行的处理程序，
// 例如：身份验证（JWT）、跨域处理（CORS）、请求限流防爆破（Rate Limiting）。
package middleware

import (
	"fmt"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

// failRecord 保存单个客户端 IP 的登录失败统计信息
type failRecord struct {
	Count       int       // 连续失败次数
	LastFail    time.Time // 最后一次失败时间
	LockedUntil time.Time // 锁定截止时间（未锁定时为零值）
}

// LoginAttemptTracker 采用线程安全的内存字典，跟踪每个 IP 的登录尝试，防止公网字典爆破
// 概念解释：Go 语言的原生 map 不是并发安全的。当多个 HTTP 请求同时访问和修改同一个 map 时会触发数据竞态（panic: concurrent map writes）。
// 因此我们必须配合 sync.RWMutex（读写互斥锁）来保证并发安全。
type LoginAttemptTracker struct {
	mu          sync.RWMutex           // 读写锁：允许多个协程同时读（RLock），但只能有一个协程写（Lock）
	failures    map[string]*failRecord // key 为客户端 IP 地址，value 为失败记录指针
	lastCleanup time.Time
}

// 全局单例跟踪器
var globalTracker = &LoginAttemptTracker{
	failures: make(map[string]*failRecord),
}

// cleanupExpiredFailures 清理已过期的失败记录，防止公网扫描场景下内存无限增长（调用方需持有写锁）
func (t *LoginAttemptTracker) cleanupExpiredFailures(now time.Time) {
	if now.Sub(t.lastCleanup) < 30*time.Second || (now.Sub(t.lastCleanup) < 5*time.Minute && len(t.failures) <= 1024) {
		return
	}
	for ip, rec := range t.failures {
		if now.After(rec.LockedUntil) && now.Sub(rec.LastFail) > 15*time.Minute {
			delete(t.failures, ip)
		}
	}
	t.lastCleanup = now
}

// CheckLoginRateLimit 登录前检查中间件：拦截已被锁定的恶意爆破 IP
func CheckLoginRateLimit() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()

		globalTracker.mu.RLock()
		rec, exists := globalTracker.failures[ip]
		if exists && time.Now().Before(rec.LockedUntil) {
			globalTracker.mu.RUnlock()
			waitMins := int(time.Until(rec.LockedUntil).Minutes()) + 1
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error": fmt.Sprintf("⚠️ 密码错误次数过多，防公网暴力破解机制已触发！当前 IP 已临时锁定，请在 %d 分钟后再试。", waitMins),
			})
			return
		}
		globalTracker.mu.RUnlock()

		c.Next()
	}
}

// RecordLoginFailure 记录一次登录失败并返回剩余次数与锁定状态
// 规则：15 分钟内连续输错 5 次，立即锁定该 IP 15 分钟！
func RecordLoginFailure(ip string) (isLocked bool, remaining int) {
	globalTracker.mu.Lock()
	defer globalTracker.mu.Unlock()

	now := time.Now()
	globalTracker.cleanupExpiredFailures(now)
	rec, exists := globalTracker.failures[ip]

	// 如果之前没有失败记录，或者距离上次失败已超过 15 分钟，重置计数器
	if !exists || now.Sub(rec.LastFail) > 15*time.Minute {
		globalTracker.failures[ip] = &failRecord{
			Count:    1,
			LastFail: now,
		}
		return false, 4
	}

	rec.Count++
	rec.LastFail = now

	// 达到 5 次失败，触发锁定 15 分钟
	if rec.Count >= 5 {
		rec.LockedUntil = now.Add(15 * time.Minute)
		return true, 0
	}

	return false, 5 - rec.Count
}

// RecordLoginSuccess 登录成功时，重置并清除该 IP 的所有失败记录
func RecordLoginSuccess(ip string) {
	globalTracker.mu.Lock()
	defer globalTracker.mu.Unlock()
	delete(globalTracker.failures, ip)
}

func newSlidingWindowRateLimiter(maxRequests int, window time.Duration, useUserID bool, buildMsg func(waitSec int) string) gin.HandlerFunc {
	var mu sync.Mutex
	records := make(map[string][]time.Time)
	lastCleanup := time.Now()

	prune := func(hits []time.Time, cutoff time.Time) []time.Time {
		idx := 0
		for idx < len(hits) && !hits[idx].After(cutoff) {
			idx++
		}
		if idx == 0 {
			return hits
		}
		return append([]time.Time(nil), hits[idx:]...)
	}

	return func(c *gin.Context) {
		key := fmt.Sprintf("ip:%s", c.ClientIP())
		if useUserID {
			if uid := GetCurrentUserID(c); uid > 0 {
				key = fmt.Sprintf("uid:%d", uid)
			}
		}

		now := time.Now()
		cutoff := now.Add(-window)

		mu.Lock()
		if now.Sub(lastCleanup) >= window || (len(records) > 1024 && now.Sub(lastCleanup) >= 30*time.Second) {
			for k, hits := range records {
				kept := prune(hits, cutoff)
				if len(kept) == 0 {
					delete(records, k)
				} else {
					records[k] = kept
				}
			}
			lastCleanup = now
		}

		hits := prune(records[key], cutoff)
		if len(hits) >= maxRequests {
			waitSec := int(hits[0].Add(window).Sub(now).Seconds()) + 1
			if waitSec < 1 {
				waitSec = 1
			}
			records[key] = hits
			mu.Unlock()
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"error": buildMsg(waitSec),
			})
			return
		}

		records[key] = append(hits, now)
		mu.Unlock()
		c.Next()
	}
}

// AIRateLimitMiddleware 为 AI 接口提供基于用户 ID（兜底 IP）的真滑动窗口限流并自动淘汰过期记录，防止公网内存泄漏
func AIRateLimitMiddleware(maxRequests int, window time.Duration) gin.HandlerFunc {
	return newSlidingWindowRateLimiter(maxRequests, window, true, func(waitSec int) string {
		return fmt.Sprintf("⚠️ AI 请求过于频繁（每 %d 秒限 %d 次），请 %d 秒后再试。", int(window.Seconds()), maxRequests, waitSec)
	})
}

// RegisterRateLimitMiddleware 为公开注册接口提供基于 IP 的滑动窗口限流，防止恶意刷号与 bcrypt CPU 耗尽
func RegisterRateLimitMiddleware(maxRequests int, window time.Duration) gin.HandlerFunc {
	return newSlidingWindowRateLimiter(maxRequests, window, false, func(waitSec int) string {
		return fmt.Sprintf("注册请求过于频繁，请 %d 秒后再试。", waitSec)
	})
}
