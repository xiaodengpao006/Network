package middleware

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io/fs"
	"mime"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

func init() {
	// 确保跨平台 MIME 类型一致性（Windows 注册表缺失或返回 text/plain 导致浏览器拒绝执行 ES/JS/WASM/JSON）
	_ = mime.AddExtensionType(".js", "application/javascript; charset=utf-8")
	_ = mime.AddExtensionType(".css", "text/css; charset=utf-8")
	_ = mime.AddExtensionType(".html", "text/html; charset=utf-8")
	_ = mime.AddExtensionType(".json", "application/json; charset=utf-8")
	_ = mime.AddExtensionType(".svg", "image/svg+xml")
	_ = mime.AddExtensionType(".woff2", "font/woff2")
	_ = mime.AddExtensionType(".woff", "font/woff")
	_ = mime.AddExtensionType(".png", "image/png")
	_ = mime.AddExtensionType(".ico", "image/x-icon")
}

type cachedStaticAsset struct {
	raw         []byte
	gzipped     []byte
	etag        string
	contentType string
	fromDisk    bool
	diskPath    string
	modTime     time.Time
	size        int64
}

// StaticAssetCache 为磁盘热更新资源与内嵌资源提供强 ETag 304 协商缓存及内存预压缩 Gzip，
// 消除 go:embed 资源缺乏 ETag/Last-Modified 导致的重复下载，同时避免重复请求实时压缩 CPU 开销。
type StaticAssetCache struct {
	diskRoot   string
	embedFS    fs.FS
	forceEmbed bool

	mu      sync.RWMutex
	entries map[string]*cachedStaticAsset
}

func NewStaticAssetCache(diskRoot string, embedFS fs.FS, forceEmbed bool) *StaticAssetCache {
	return &StaticAssetCache{
		diskRoot:   diskRoot,
		embedFS:    embedFS,
		forceEmbed: forceEmbed,
		entries:    make(map[string]*cachedStaticAsset),
	}
}

func (c *StaticAssetCache) HasDiskDir(sub string) bool {
	if c.forceEmbed || c.diskRoot == "" {
		return false
	}
	target := filepath.Join(c.diskRoot, filepath.FromSlash(sub))
	info, err := os.Stat(target)
	return err == nil && info.IsDir()
}

func computeETag(data []byte) string {
	sum := sha256.Sum256(data)
	return `"` + hex.EncodeToString(sum[:12]) + `"`
}

func precompressBestGzip(data []byte, contentType string) []byte {
	if len(data) < 256 {
		return nil
	}
	ct := strings.ToLower(contentType)
	compressible := strings.HasPrefix(ct, "text/") ||
		strings.Contains(ct, "javascript") ||
		strings.Contains(ct, "json") ||
		strings.Contains(ct, "svg") ||
		strings.Contains(ct, "xml")
	if !compressible {
		return nil
	}
	var buf bytes.Buffer
	gw, err := gzip.NewWriterLevel(&buf, gzip.BestCompression)
	if err != nil {
		return nil
	}
	if _, err := gw.Write(data); err != nil {
		_ = gw.Close()
		return nil
	}
	if err := gw.Close(); err != nil {
		return nil
	}
	if buf.Len() >= len(data) {
		return nil
	}
	return buf.Bytes()
}

func detectContentType(relPath string, data []byte) string {
	ext := strings.ToLower(path.Ext(relPath))
	switch ext {
	case ".js", ".mjs":
		return "application/javascript; charset=utf-8"
	case ".css":
		return "text/css; charset=utf-8"
	case ".html", ".htm":
		return "text/html; charset=utf-8"
	case ".json", ".webmanifest":
		return "application/json; charset=utf-8"
	case ".svg":
		return "image/svg+xml"
	case ".png":
		return "image/png"
	case ".ico":
		return "image/x-icon"
	case ".woff2":
		return "font/woff2"
	case ".woff":
		return "font/woff"
	}
	if mt := mime.TypeByExtension(ext); mt != "" {
		return mt
	}
	return http.DetectContentType(data)
}

func sanitizeRelPath(rel string) (string, bool) {
	if rel == "" || strings.Contains(rel, "\\") || strings.ContainsRune(rel, 0) {
		return "", false
	}
	for _, seg := range strings.Split(rel, "/") {
		if seg == ".." {
			return "", false
		}
	}
	clean := strings.TrimPrefix(path.Clean("/"+rel), "/")
	if clean == "" || clean == "." || strings.Contains(clean, "..") {
		return "", false
	}
	return clean, true
}

func (c *StaticAssetCache) getOrLoad(relPath string) (*cachedStaticAsset, bool) {
	cleanPath, ok := sanitizeRelPath(relPath)
	if !ok {
		return nil, false
	}

	c.mu.RLock()
	cached := c.entries[cleanPath]
	c.mu.RUnlock()

	if cached != nil {
		if !cached.fromDisk {
			return cached, true
		}
		if info, err := os.Stat(cached.diskPath); err == nil && !info.IsDir() {
			if info.ModTime().Equal(cached.modTime) && info.Size() == cached.size {
				return cached, true
			}
		}
	}

	var data []byte
	var err error
	var fromDisk bool
	var diskPath string
	var modTime time.Time
	var size int64

	if !c.forceEmbed && c.diskRoot != "" {
		diskPath = filepath.Join(c.diskRoot, filepath.FromSlash(cleanPath))
		if info, statErr := os.Stat(diskPath); statErr == nil && !info.IsDir() {
			data, err = os.ReadFile(diskPath)
			if err == nil {
				fromDisk = true
				modTime = info.ModTime()
				size = info.Size()
			}
		}
	}

	if !fromDisk {
		if c.embedFS == nil {
			return nil, false
		}
		data, err = fs.ReadFile(c.embedFS, cleanPath)
		if err != nil {
			return nil, false
		}
	}

	ct := detectContentType(cleanPath, data)
	entry := &cachedStaticAsset{
		raw:         data,
		gzipped:     precompressBestGzip(data, ct),
		etag:        computeETag(data),
		contentType: ct,
		fromDisk:    fromDisk,
		diskPath:    diskPath,
		modTime:     modTime,
		size:        size,
	}

	c.mu.Lock()
	c.entries[cleanPath] = entry
	c.mu.Unlock()
	return entry, true
}

// MatchesETag 按 RFC 9110 弱比较规则判断 If-None-Match 是否命中当前 ETag
func MatchesETag(ifNoneMatch, currentETag string) bool {
	if ifNoneMatch == "" || currentETag == "" {
		return false
	}
	target := strings.TrimPrefix(strings.TrimSpace(currentETag), "W/")
	for _, part := range strings.Split(ifNoneMatch, ",") {
		p := strings.TrimSpace(part)
		if p == "*" {
			return true
		}
		p = strings.TrimPrefix(p, "W/")
		if p == target {
			return true
		}
	}
	return false
}

func writeAssetResponse(c *gin.Context, data, gzipped []byte, etag, contentType, cacheControl string) {
	if cacheControl != "" {
		c.Header("Cache-Control", cacheControl)
	}
	if etag != "" {
		c.Header("ETag", etag)
	}
	if len(gzipped) > 0 {
		hasAcceptEnc := false
		for _, v := range c.Writer.Header().Values("Vary") {
			for _, tok := range strings.Split(v, ",") {
				if strings.EqualFold(strings.TrimSpace(tok), "accept-encoding") {
					hasAcceptEnc = true
					break
				}
			}
			if hasAcceptEnc {
				break
			}
		}
		if !hasAcceptEnc {
			c.Writer.Header().Add("Vary", "Accept-Encoding")
		}
	}

	if MatchesETag(c.GetHeader("If-None-Match"), etag) {
		c.Status(http.StatusNotModified)
		return
	}

	payload := data
	isGzip := len(gzipped) > 0 && acceptsGzip(c.GetHeader("Accept-Encoding"))
	if isGzip {
		payload = gzipped
		c.Header("Content-Encoding", "gzip")
	}
	c.Header("Content-Type", contentType)
	c.Header("Content-Length", strconv.Itoa(len(payload)))
	if c.Request.Method == http.MethodHead {
		c.Status(http.StatusOK)
		return
	}
	c.Data(http.StatusOK, contentType, payload)
}

// ServeSingle 提供单个静态入口文件（index.html / sw.js / manifest.json）的高速缓存与 304 服务
func (c *StaticAssetCache) ServeSingle(embedRelPath, overrideContentType, cacheControl string, extraHeaders map[string]string) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		asset, ok := c.getOrLoad(embedRelPath)
		if !ok {
			ctx.JSON(http.StatusNotFound, gin.H{"error": path.Base(embedRelPath) + " not found"})
			return
		}
		for k, v := range extraHeaders {
			ctx.Header(k, v)
		}
		ct := asset.contentType
		if overrideContentType != "" {
			ct = overrideContentType
		}
		writeAssetResponse(ctx, asset.raw, asset.gzipped, asset.etag, ct, cacheControl)
	}
}

// ServeStaticTree 处理 /static/*filepath 请求，统一提供内容指纹 ETag + 304 + 预压缩 Gzip
func (c *StaticAssetCache) ServeStaticTree() gin.HandlerFunc {
	return func(ctx *gin.Context) {
		fp := ctx.Param("filepath")
		relPath := strings.TrimPrefix(fp, "/")
		if relPath == "" {
			ctx.String(http.StatusNotFound, "404 not found")
			return
		}
		asset, ok := c.getOrLoad("static/" + relPath)
		if !ok {
			ctx.String(http.StatusNotFound, "404 not found")
			return
		}
		cacheControl := "public, max-age=31536000, immutable"
		if strings.HasPrefix(relPath, "app/") {
			cacheControl = "no-cache, must-revalidate"
		}
		writeAssetResponse(ctx, asset.raw, asset.gzipped, asset.etag, asset.contentType, cacheControl)
	}
}

// ServePrefixedTree 处理指定前缀目录（如 /assets/*filepath、/icons/*filepath）的静态资源服务
func (c *StaticAssetCache) ServePrefixedTree(prefix, cacheControl string) gin.HandlerFunc {
	cleanPrefix := strings.Trim(prefix, "/")
	return func(ctx *gin.Context) {
		fp := ctx.Param("filepath")
		relPath := strings.TrimPrefix(fp, "/")
		if relPath == "" {
			ctx.String(http.StatusNotFound, "404 not found")
			return
		}
		fullRel := relPath
		if cleanPrefix != "" {
			fullRel = cleanPrefix + "/" + relPath
		}
		asset, ok := c.getOrLoad(fullRel)
		if !ok {
			ctx.String(http.StatusNotFound, "404 not found")
			return
		}
		writeAssetResponse(ctx, asset.raw, asset.gzipped, asset.etag, asset.contentType, cacheControl)
	}
}

// ServeExactFile 若请求路径在 dist 根目录存在对应文件（如 /workbox-*.js、/registerSW.js），直接返回该文件
func (c *StaticAssetCache) ServeExactFile(ctx *gin.Context, relPath string) bool {
	clean := strings.TrimPrefix(relPath, "/")
	if clean == "" || strings.Contains(clean, "/") {
		return false
	}
	asset, ok := c.getOrLoad(clean)
	if !ok {
		return false
	}
	cacheControl := "public, max-age=3600"
	if strings.HasPrefix(clean, "workbox-") {
		cacheControl = "public, max-age=31536000, immutable"
	} else if clean == "sw.js" || clean == "registerSW.js" {
		cacheControl = "no-cache, must-revalidate"
	}
	writeAssetResponse(ctx, asset.raw, asset.gzipped, asset.etag, asset.contentType, cacheControl)
	return true
}

// ServeNoRouteSPA 直接从缓存提供 index.html 给 NoRoute 回退逻辑调用
func (c *StaticAssetCache) ServeNoRouteSPA(ctx *gin.Context) bool {
	asset, ok := c.getOrLoad("index.html")
	if !ok {
		return false
	}
	writeAssetResponse(ctx, asset.raw, asset.gzipped, asset.etag, "text/html; charset=utf-8", "no-cache, must-revalidate")
	return true
}

// CachedCatalogJSON 为大体积但全站共享或低频变更的只读 JSON 目录接口提供预序列化、预压缩 Gzip 与 ETag/304 支持。
type CachedCatalogJSON struct {
	mu      sync.RWMutex
	version uint64
	raw     []byte
	gzipped []byte
	etag    string
}

func NewCachedCatalogJSON() *CachedCatalogJSON {
	return &CachedCatalogJSON{}
}

func (j *CachedCatalogJSON) Invalidate() {
	j.mu.Lock()
	j.version++
	j.raw = nil
	j.gzipped = nil
	j.etag = ""
	j.mu.Unlock()
}

// Serve 通过 version + loader 按需缓存序列化后的 JSON 及其 Gzip 副本，命中 If-None-Match 时直接返回 304 Not Modified。
func (j *CachedCatalogJSON) Serve(c *gin.Context, currentVersion uint64, loader func() (interface{}, error)) error {
	j.mu.RLock()
	if j.raw != nil && j.version == currentVersion {
		raw, gz, etag := j.raw, j.gzipped, j.etag
		j.mu.RUnlock()
		writeAssetResponse(c, raw, gz, etag, "application/json; charset=utf-8", "private, no-cache")
		return nil
	}
	j.mu.RUnlock()

	payloadObj, err := loader()
	if err != nil {
		return err
	}
	raw, err := json.Marshal(payloadObj)
	if err != nil {
		return err
	}
	etag := computeETag(raw)
	gz := precompressBestGzip(raw, "application/json")

	j.mu.Lock()
	if j.raw == nil || currentVersion > j.version {
		j.version = currentVersion
		j.raw = raw
		j.gzipped = gz
		j.etag = etag
	} else if j.raw != nil {
		raw, gz, etag = j.raw, j.gzipped, j.etag
	}
	j.mu.Unlock()

	writeAssetResponse(c, raw, gz, etag, "application/json; charset=utf-8", "private, no-cache")
	return nil
}
