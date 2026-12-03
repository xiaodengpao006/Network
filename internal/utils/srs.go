package utils

import (
	"math"
	"time"
)

// SRSResult 封装艾宾浩斯抗遗忘记忆曲线更新后的状态指标数据
type SRSResult struct {
	EaseFactor         float64
	IntervalDays       float64
	NextReviewAt       time.Time
	MasteryLevel       int
	ConsecutiveCorrect int
	IsInWrongBook      bool
}

// CalculateSRS 运行针对软考高强度备考定制优化的 SuperMemo-2 / 艾宾浩斯间隔记忆算法
func CalculateSRS(
	isCorrect bool,
	rating int, // 评分反馈：0: 忘记/做错, 1: 犹豫/困难, 2: 熟练掌握, 3: 秒杀/彻底掌握
	prevEase float64,
	prevInterval float64,
	prevConsecutive int,
	wasInWrongBook bool,
) SRSResult {
	if prevEase < 1.3 {
		prevEase = 2.5
	}

	ease := prevEase
	var interval float64
	var nextReview time.Time
	now := time.Now()
	consecutive := prevConsecutive
	inWrongBook := wasInWrongBook
	mastery := 1

	if !isCorrect || rating == 0 {
		// 做错：重置连续正确，保留/加入错题本，10分钟后或明天复习
		consecutive = 0
		inWrongBook = true
		ease = math.Max(1.3, ease-0.2)
		interval = 0.01 // 约 14.4 分钟，即立刻/稍后复习
		nextReview = now.Add(15 * time.Minute)
		mastery = 0
	} else {
		// 做对
		consecutive++
		if inWrongBook && consecutive >= 2 {
			// 连续做对 2 次，自动移出错题本！
			inWrongBook = false
		}

		switch rating {
		case 1: // 做对（犹豫）
			ease = math.Max(1.3, ease-0.15)
			// 至少 3 天；已有较长间隔时按 1.2 倍缓慢增长，避免永远停在 3 天
			interval = 3.0
			if grown := prevInterval * 1.2; grown > interval {
				// 增长上限为 30 天（若原间隔已大于 30 天则维持且封顶 3650 天防溢出）
				interval = math.Min(3650.0, math.Min(grown, math.Max(30.0, prevInterval)))
			}
			nextReview = now.Add(time.Duration(interval * 24 * float64(time.Hour)))
			mastery = 1
		case 2: // 熟练做对
			if prevInterval <= 0.05 {
				interval = 3.0
			} else if prevInterval < 7.0 {
				interval = 7.0
			} else if prevInterval < 15.0 {
				interval = 15.0
			} else {
				interval = math.Min(3650.0, prevInterval*ease)
			}
			nextReview = now.Add(time.Duration(interval * 24 * float64(time.Hour)))
			mastery = 2
		case 3: // 秒杀（完全掌握）
			ease = math.Min(4.0, ease+0.15)
			if prevInterval < 7.0 {
				interval = 7.0
			} else if prevInterval < 15.0 {
				interval = 15.0
			} else if prevInterval < 30.0 {
				interval = 30.0
			} else {
				interval = 60.0
			}
			nextReview = now.Add(time.Duration(interval * 24 * float64(time.Hour)))
			mastery = 3
		default:
			interval = 1.0
			nextReview = now.AddDate(0, 0, 1)
		}
	}

	return SRSResult{
		EaseFactor:         ease,
		IntervalDays:       interval,
		NextReviewAt:       nextReview,
		MasteryLevel:       mastery,
		ConsecutiveCorrect: consecutive,
		IsInWrongBook:      inWrongBook,
	}
}
