package utils

import (
	"sync"
	"testing"
)

func TestLockUser_SerializesSameUser(t *testing.T) {
	const workers = 12
	const iters = 200
	count := 0
	var wg sync.WaitGroup
	wg.Add(workers)
	for w := 0; w < workers; w++ {
		go func() {
			defer wg.Done()
			for i := 0; i < iters; i++ {
				unlock := LockUser(42)
				count++
				unlock()
			}
		}()
	}
	wg.Wait()
	if count != workers*iters {
		t.Fatalf("expected %d, got %d", workers*iters, count)
	}
	// 0 或负数应安全返回空解锁函数
	LockUser(0)()
	LockUser(-1)()
}
