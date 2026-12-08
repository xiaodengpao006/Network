package web

import (
	"embed"
	"io/fs"
)

//go:embed all:dist
var StaticFS embed.FS

// DistFS 返回 Vite 生产构建产物（web/dist）的根文件系统，供 Go 单文件二进制内嵌托管。
func DistFS() fs.FS {
	sub, err := fs.Sub(StaticFS, "dist")
	if err != nil {
		return StaticFS
	}
	return sub
}
