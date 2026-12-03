package service_test

import (
	"context"
	"sync"
	"testing"

	"rk-quiz/internal/models"
	"rk-quiz/internal/repository"
	"rk-quiz/internal/service"
)

type blockingLeaderboardUserRepo struct {
	repository.UserRepository
	inFetch     chan struct{}
	release     chan struct{}
	fetchCount  int
	mu          sync.Mutex
	onSecondVal string
}

func (m *blockingLeaderboardUserRepo) GetLeaderboardUsers(ctx context.Context) ([]models.LeaderboardUser, error) {
	m.mu.Lock()
	m.fetchCount++
	callNum := m.fetchCount
	m.mu.Unlock()

	if callNum == 1 {
		close(m.inFetch)
		<-m.release
		return []models.LeaderboardUser{{UserID: 1, Username: "stale-user", PowerScore: 10}}, nil
	}
	return []models.LeaderboardUser{{UserID: 1, Username: m.onSecondVal, PowerScore: 99}}, nil
}

func TestGetLeaderboard_InvalidationPreventsStaleCacheWrite(t *testing.T) {
	userRepo := &blockingLeaderboardUserRepo{
		inFetch:     make(chan struct{}),
		release:     make(chan struct{}),
		onSecondVal: "fresh-user",
	}
	svc := service.NewDefaultStatsService(nil, userRepo)

	var firstResp *models.LeaderboardResp
	var firstErr error
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		firstResp, firstErr = svc.GetLeaderboard(context.Background(), 1)
	}()

	<-userRepo.inFetch
	svc.InvalidateLeaderboardCache()
	close(userRepo.release)
	wg.Wait()

	if firstErr != nil || firstResp == nil || len(firstResp.Rankings) != 1 || firstResp.Rankings[0].Username != "stale-user" {
		t.Fatalf("expected first response to return stale snapshot directly, got %+v err=%v", firstResp, firstErr)
	}

	secondResp, err := svc.GetLeaderboard(context.Background(), 1)
	if err != nil {
		t.Fatalf("second GetLeaderboard failed: %v", err)
	}
	if len(secondResp.Rankings) != 1 || secondResp.Rankings[0].Username != "fresh-user" || secondResp.Rankings[0].PowerScore != 99 {
		t.Fatalf("expected invalidated cache to recompute fresh-user(99), got %+v", secondResp.Rankings)
	}
}
