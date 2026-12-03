package utils

import "sync"

const userLockShards = 256

var userLockTable [userLockShards]sync.Mutex

// LockUser 使用固定 256 分片互斥锁按用户串行化学习状态的读-改-写操作。
// 相比全局 sync.Map 只增不删，固定分片锁内存恒定为零泄漏，且可同时保护刷题、模考与下午案例错题同步。
func LockUser(userID int64) func() {
	if userID <= 0 {
		return func() {}
	}
	idx := uint64(userID) % userLockShards
	mu := &userLockTable[idx]
	mu.Lock()
	return mu.Unlock
}
