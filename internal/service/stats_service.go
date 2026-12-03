package service

import (
	"context"
	"sort"
	"sync"
	"time"

	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
)

type StatsService interface {
	GetDashboardStats(ctx context.Context, userID int64, subject string) (*models.DashboardStatsResp, error)
	GetLeaderboard(ctx context.Context, currentUserID int64) (*models.LeaderboardResp, error)
	GetTodayCheckin(ctx context.Context, userID int64) (*models.DailyCheckinResp, error)
	UpdateTodayCheckin(ctx context.Context, userID int64, req models.DailyCheckinReq) (*models.DailyCheckinResp, error)
}

type DefaultStatsService struct {
	statsRepo repository.StatsRepository
	userRepo  repository.UserRepository

	lbMu       sync.RWMutex
	lbCache    []models.LeaderboardUser
	lbCachedAt time.Time
	lbVersion  uint64
}

func NewDefaultStatsService(statsRepo repository.StatsRepository, userRepo repository.UserRepository) *DefaultStatsService {
	return &DefaultStatsService{
		statsRepo: statsRepo,
		userRepo:  userRepo,
	}
}

func (s *DefaultStatsService) GetDashboardStats(ctx context.Context, userID int64, subject string) (*models.DashboardStatsResp, error) {
	now := time.Now()
	var todayCount, totalAnswered, correctCount, wrongBookCount, totalInBank, dueReviewsCount int

	if batchReader, ok := s.statsRepo.(repository.DashboardStatsBatchReader); ok {
		agg, err := batchReader.GetDashboardAggregate(ctx, userID, now, subject)
		if err != nil {
			return nil, err
		}
		todayCount = agg.TodayAnswered
		totalAnswered = agg.TotalAnswered
		correctCount = agg.CorrectCount
		wrongBookCount = agg.WrongBookCount
		totalInBank = agg.TotalInBank
		dueReviewsCount = agg.DueReviewsCount
	} else {
		var err error
		todayCount, err = s.statsRepo.GetTodayAnsweredCount(ctx, userID, subject)
		if err != nil {
			return nil, err
		}
		totalAnswered, correctCount, err = s.statsRepo.GetTotalAnsweredStats(ctx, userID, subject)
		if err != nil {
			return nil, err
		}
		wrongBookCount, err = s.statsRepo.GetWrongBookCount(ctx, userID, subject)
		if err != nil {
			return nil, err
		}
		totalInBank, err = s.statsRepo.GetTotalQuestionsInBank(ctx, subject)
		if err != nil {
			return nil, err
		}
		dueReviewsCount, err = s.statsRepo.GetDueReviewsCount(ctx, userID, now, subject)
		if err != nil {
			return nil, err
		}
	}

	overallAccuracy := 0.0
	if totalAnswered > 0 {
		overallAccuracy = float64(correctCount) / float64(totalAnswered) * 100
	}

	// 连续打卡计算 (SRP: 业务规则由 Service 负责计算)
	days, err := s.statsRepo.GetDistinctAnswerDays(ctx, userID, 400)
	if err != nil {
		return nil, err
	}
	streakDays := calculateStreakFromDays(days)

	domainStats, err := s.statsRepo.GetDomainAccuracyStats(ctx, userID, subject)
	if err != nil {
		return nil, err
	}

	return &models.DashboardStatsResp{
		StreakDays:      streakDays,
		TodayAnswered:   todayCount,
		TotalAnswered:   totalAnswered,
		OverallAccuracy: overallAccuracy,
		WrongBookCount:  wrongBookCount,
		TotalInBank:     totalInBank,
		DueReviewsCount: dueReviewsCount,
		DomainAccuracy:  domainStats,
	}, nil
}

func calculateStreakFromDays(days []string) int {
	if len(days) == 0 {
		return 0
	}

	now := time.Now()
	todayStr := now.Format("2006-01-02")
	yesterdayStr := now.AddDate(0, 0, -1).Format("2006-01-02")

	streak := 0
	var expected time.Time

	if days[0] == todayStr {
		streak = 1
		expected = now.AddDate(0, 0, -1)
	} else if days[0] == yesterdayStr {
		streak = 1
		expected = now.AddDate(0, 0, -2)
	} else {
		return 0
	}

	for i := 1; i < len(days); i++ {
		expStr := expected.Format("2006-01-02")
		if days[i] == expStr {
			streak++
			expected = expected.AddDate(0, 0, -1)
		} else {
			break
		}
	}
	return streak
}

const leaderboardCacheTTL = 15 * time.Second

// InvalidateLeaderboardCache 在新交卷或答题落库后主动清空排行榜短期缓存，并递增版本号防止并发在途旧查询回写覆盖
func (s *DefaultStatsService) InvalidateLeaderboardCache() {
	s.lbMu.Lock()
	s.lbVersion++
	s.lbCache = nil
	s.lbCachedAt = time.Time{}
	s.lbMu.Unlock()
}

func (s *DefaultStatsService) GetLeaderboard(ctx context.Context, currentUserID int64) (*models.LeaderboardResp, error) {
	s.lbMu.RLock()
	var base []models.LeaderboardUser
	reqVer := s.lbVersion
	if s.lbCache != nil && time.Since(s.lbCachedAt) < leaderboardCacheTTL {
		base = append([]models.LeaderboardUser(nil), s.lbCache...)
	}
	s.lbMu.RUnlock()

	if base == nil {
		raw, err := s.userRepo.GetLeaderboardUsers(ctx)
		if err != nil {
			return nil, err
		}
		sort.Slice(raw, func(i, j int) bool {
			if raw[i].PowerScore != raw[j].PowerScore {
				return raw[i].PowerScore > raw[j].PowerScore
			}
			if raw[i].BestExamScore != raw[j].BestExamScore {
				return raw[i].BestExamScore > raw[j].BestExamScore
			}
			return raw[i].Accuracy > raw[j].Accuracy
		})
		for i := range raw {
			raw[i].Rank = i + 1
			raw[i].IsCurrentUser = false
		}
		s.lbMu.Lock()
		if s.lbVersion == reqVer {
			s.lbCache = append([]models.LeaderboardUser(nil), raw...)
			s.lbCachedAt = time.Now()
		}
		s.lbMu.Unlock()
		base = raw
	}

	myRank := 0
	for i := range base {
		if base[i].UserID == currentUserID {
			base[i].IsCurrentUser = true
			myRank = base[i].Rank
		}
	}

	return &models.LeaderboardResp{
		TotalUsers: len(base),
		MyRank:     myRank,
		Rankings:   base,
	}, nil
}

func (s *DefaultStatsService) GetTodayCheckin(ctx context.Context, userID int64) (*models.DailyCheckinResp, error) {
	today := time.Now().Format("2006-01-02")
	return s.statsRepo.GetTodayDailyCheckin(ctx, userID, today)
}

func (s *DefaultStatsService) UpdateTodayCheckin(ctx context.Context, userID int64, req models.DailyCheckinReq) (*models.DailyCheckinResp, error) {
	today := time.Now().Format("2006-01-02")
	return s.statsRepo.UpsertTodayDailyCheckin(ctx, userID, today, req.FlashcardCount, req.LabDone)
}
