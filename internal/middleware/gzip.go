package middleware

import (
	"compress/gzip"
	"io"
	"net/http"
	"strconv"
	"strings"
	"sync"

	"github.com/gin-gonic/gin"
)

var gzipPool = sync.Pool{
	New: func() any {
		w, _ := gzip.NewWriterLevel(io.Discard, gzip.BestSpeed)
		return w
	},
}

type gzipResponseWriter struct {
	gin.ResponseWriter
	req             *http.Request
	gz              *gzip.Writer
	headerCommitted bool
	useGzip         bool
}

func (g *gzipResponseWriter) WriteHeader(code int) {
	if g.headerCommitted {
		return
	}
	// Gin 的 Static/NoRoute 会先预写 404 再由 FileServer 改写为 200/304；
	// 此处仅透传给 Gin 暂存最终状态码，待 Write/WriteHeaderNow 真正提交响应头时再决定是否 gzip。
	g.ResponseWriter.WriteHeader(code)
}

func (g *gzipResponseWriter) commitHeader() {
	if g.headerCommitted {
		return
	}
	g.headerCommitted = true
	code := g.Status()

	// 204/304/1xx 与 HEAD 请求禁止携带响应体，处理器已自设 Content-Encoding 或为 SSE 流时不进行二次压缩
	if code == http.StatusNoContent ||
		code == http.StatusNotModified ||
		(code >= 100 && code < 200) ||
		(g.req != nil && g.req.Method == http.MethodHead) ||
		g.Header().Get("Content-Encoding") != "" ||
		code == http.StatusPartialContent ||
		strings.HasPrefix(g.Header().Get("Content-Type"), "image/") ||
		strings.HasPrefix(g.Header().Get("Content-Type"), "font/") ||
		strings.Contains(g.Header().Get("Content-Type"), "zip") ||
		strings.HasPrefix(g.Header().Get("Content-Type"), "audio/") ||
		strings.HasPrefix(g.Header().Get("Content-Type"), "video/") ||
		strings.Contains(g.Header().Get("Content-Type"), "text/event-stream") {
		g.useGzip = false
		g.ResponseWriter.WriteHeaderNow()
		return
	}

	g.useGzip = true
	// 移除未压缩前的 Content-Length（例如 http.ServeFile / FileAttachment 设置的字节数），避免响应体长度不匹配
	g.Header().Del("Content-Length")
	g.Header().Set("Content-Encoding", "gzip")
	if !strings.Contains(strings.ToLower(g.Header().Get("Vary")), "accept-encoding") {
		g.Header().Add("Vary", "Accept-Encoding")
	}
	g.ResponseWriter.WriteHeaderNow()
}

func (g *gzipResponseWriter) WriteHeaderNow() {
	g.commitHeader()
}

func (g *gzipResponseWriter) Write(data []byte) (int, error) {
	if !g.headerCommitted {
		g.commitHeader()
	}
	if !g.useGzip {
		return g.ResponseWriter.Write(data)
	}
	if g.gz == nil {
		gz := gzipPool.Get().(*gzip.Writer)
		gz.Reset(g.ResponseWriter)
		g.gz = gz
	}
	return g.gz.Write(data)
}

func (g *gzipResponseWriter) WriteString(s string) (int, error) {
	return g.Write([]byte(s))
}

func (g *gzipResponseWriter) Flush() {
	if !g.headerCommitted {
		g.commitHeader()
	}
	if g.gz != nil {
		_ = g.gz.Flush()
	}
	g.ResponseWriter.Flush()
}

func (g *gzipResponseWriter) finish() {
	if g.gz != nil {
		_ = g.gz.Close()
		gzipPool.Put(g.gz)
		g.gz = nil
		return
	}
	if g.headerCommitted && g.useGzip {
		gz := gzipPool.Get().(*gzip.Writer)
		gz.Reset(g.ResponseWriter)
		_ = gz.Close()
		gzipPool.Put(gz)
	}
}

func acceptsGzip(header string) bool {
	if header == "" {
		return false
	}
	for _, part := range strings.Split(header, ",") {
		name, params, hasSemi := strings.Cut(strings.TrimSpace(part), ";")
		if !strings.EqualFold(strings.TrimSpace(name), "gzip") {
			continue
		}
		if !hasSemi {
			return true
		}
		qZero := false
		for _, param := range strings.Split(params, ";") {
			k, v, ok := strings.Cut(strings.TrimSpace(param), "=")
			if ok && strings.EqualFold(strings.TrimSpace(k), "q") {
				if q, err := strconv.ParseFloat(strings.TrimSpace(v), 64); err == nil && q <= 0 {
					qZero = true
					break
				}
			}
		}
		if !qZero {
			return true
		}
	}
	return false
}

// Gzip 返回基于标准库 compress/gzip 与 sync.Pool 的压缩中间件
func Gzip() gin.HandlerFunc {
	return func(c *gin.Context) {
		// 客户端不支持 gzip，或是 WebSocket / SSE 流式传输 / 二进制数据库备份下载则跳过
		if !acceptsGzip(c.Request.Header.Get("Accept-Encoding")) ||
			strings.Contains(strings.ToLower(c.Request.Header.Get("Connection")), "upgrade") ||
			strings.Contains(c.Request.Header.Get("Accept"), "text/event-stream") ||
			strings.Contains(c.Request.URL.Path, "/stream") ||
			c.Request.Header.Get("Range") != "" ||
			c.Request.URL.Path == "/api/admin/backup/db" {
			c.Next()
			return
		}

		origWriter := c.Writer
		gzw := &gzipResponseWriter{
			ResponseWriter: origWriter,
			req:            c.Request,
		}
		c.Writer = gzw
		defer func() {
			gzw.finish()
			c.Writer = origWriter
		}()

		c.Next()
	}
}
