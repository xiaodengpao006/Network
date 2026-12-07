package version

import "fmt"

// 【初学者架构认知 · 版本管理与编译期注入 (ldflags)】
// 在现代大型 Go 语言架构（如 Kubernetes、Docker、Prometheus）中，
// 版本号不仅作为全局常量硬编码在代码里，通常还会预留全局变量，
// 允许 CI/CD 自动化构建流水线通过 `go build -ldflags "-X rk-quiz/internal/version.GitCommit=abc1234"`
// 动态注入编译时间与 Git Commit 哈希，无需修改源码即可追溯每次二进制构建。

var (
	// Version 当前软件发布版本号（语义化版本 Semantic Versioning）
	Version = "1.9.17"

	// BuildTime 编译构建时间戳（支持编译期 -ldflags 动态注入）
	BuildTime = "2026-12-07"

	// GitCommit 代码提交哈希标识（支持编译期 -ldflags 动态注入）
	GitCommit = "release"
)

// Info 返回格式化的版本详细字符串
func Info() string {
	if GitCommit != "" && GitCommit != "release" {
		return fmt.Sprintf("峰的练习系统 v%s (%s, build: %s)", Version, GitCommit, BuildTime)
	}
	return fmt.Sprintf("峰的练习系统 v%s (build: %s)", Version, BuildTime)
}
