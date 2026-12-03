package utils

import (
	"testing"
	"time"
)

func TestCalculateSRS_OverflowCap(t *testing.T) {
	ease := 2.5
	interval := 1.0
	consec := 0
	var lastNext time.Time

	// 1. 连点 rating=3（秒杀）反复提升 ease，验证 ease 封顶 4.0，间隔封顶 60 天
	for i := 0; i < 20; i++ {
		res := CalculateSRS(true, 3, ease, interval, consec, false)
		if res.EaseFactor > 4.0 {
			t.Fatalf("rating=3 step %d: EaseFactor exceeded 4.0 cap: %v", i, res.EaseFactor)
		}
		ease = res.EaseFactor
		interval = res.IntervalDays
		consec = res.ConsecutiveCorrect
	}
	if ease != 4.0 {
		t.Fatalf("expected EaseFactor to saturate at 4.0, got %v", ease)
	}

	// 2. 连点 rating=2（熟练）乘以 ease，验证 interval 封顶 3650.0 天且 time.Duration 不溢出到过去
	for i := 0; i < 40; i++ {
		res := CalculateSRS(true, 2, ease, interval, consec, false)
		if res.IntervalDays > 3650.0 {
			t.Fatalf("rating=2 step %d: IntervalDays exceeded 3650.0 cap: %v", i, res.IntervalDays)
		}
		if res.NextReviewAt.Before(time.Now().Add(-time.Minute)) {
			t.Fatalf("rating=2 step %d: NextReviewAt overflowed into past: %v", i, res.NextReviewAt)
		}
		interval = res.IntervalDays
		consec = res.ConsecutiveCorrect
		lastNext = res.NextReviewAt
	}

	if interval != 3650.0 {
		t.Fatalf("expected interval to saturate at 3650.0 days, got %v", interval)
	}
	if time.Until(lastNext) > 3651*24*time.Hour {
		t.Fatalf("NextReviewAt exceeded bounded max horizon: %v", lastNext)
	}
}
