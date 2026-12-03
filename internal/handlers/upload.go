package handlers

import (
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"rk-quiz/internal/config"
)

type UploadHandler struct {
	Cfg *config.Config
}

func NewUploadHandler(cfg *config.Config) *UploadHandler {
	_ = os.MkdirAll(cfg.UploadDir, 0755)
	return &UploadHandler{Cfg: cfg}
}

// UploadImage handles file upload and base64 clipboard paste
// 【初学者架构认知 · 文件上传的两大工业级安全防线】
// 1. 存储型 XSS 防御 (Stored XSS Defense)：
//    绝不能允许上传 .svg！SVG 本质是 XML 结构，支持嵌入 `<script>` 标签和 `onload` 事件。
//    若白名单包含 .svg，攻击者上传带有窃取 Cookie/JWT 脚本的 SVG 图片后，任何人在浏览器查看该图片都会触发 XSS 攻击。
//    因此严格限定为安全位图格式：.jpg, .jpeg, .png, .webp, .gif。
// 2. 拒绝服务与资源耗尽防御 (DoS Defense via MaxBytesReader)：
//    虽然外层常有 Nginx 反代配置 client_max_body_size，但在公网或局域网内，攻击者可以直接打后端 8080 端口！
//    若 Go 端不作限制，一次性发送 2GB 垃圾文件会瞬间耗尽服务器内存与磁盘。
//    必须在 Go 传输层挂载 http.MaxBytesReader，从底层流式截断超大文件上传。
func detectAllowedImageExt(data []byte) (string, bool) {
	if len(data) == 0 {
		return "", false
	}
	contentType := http.DetectContentType(data)
	switch contentType {
	case "image/png":
		return ".png", true
	case "image/jpeg":
		return ".jpg", true
	case "image/webp":
		return ".webp", true
	case "image/gif":
		return ".gif", true
	default:
		return "", false
	}
}

func (h *UploadHandler) UploadImage(c *gin.Context) {
	const maxUploadBytes = 5 * 1024 * 1024 // 5MB 安全硬上限

	// 核心安全加固：限制单次上传请求体大小为 5MB
	// Base64 编码会使体积膨胀约 4/3，因此请求体上限放宽到 7MB，解码后的真实图片仍严格限制为 5MB
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxUploadBytes*4/3+64*1024)

	// 1. 尝试以 JSON base64 接收（剪贴板粘贴图片）
	// 【初学者架构认知 · Content-Type 与 Request Body 消耗陷阱】
	// HTTP 请求体 (Body) 是单向只读流 (io.ReadCloser)。若无论请求头盲目调用 c.ShouldBindJSON，
	// 流数据会被读取耗尽 (Drained)，导致后续处理 Multipart 表单时读到空流而解析失败。
	// 架构解决方案：先根据 Content-Type 分流处理，并严格透传 MaxBytesError。
	if strings.Contains(c.ContentType(), "application/json") {
		var base64Req struct {
			ImageBase64 string `json:"image_base64"`
		}
		if err := c.ShouldBindJSON(&base64Req); err != nil {
			var maxBytesErr *http.MaxBytesError
			if errors.As(err, &maxBytesErr) {
				c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "Base64图片体积过大：单张图片限制在 5MB 以内"})
				return
			}
			c.JSON(http.StatusBadRequest, gin.H{"error": "JSON 请求体解析失败: " + err.Error()})
			return
		}
		if strings.TrimSpace(base64Req.ImageBase64) == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "请提供有效的 Base64 图片数据"})
			return
		}

		dataStr := base64Req.ImageBase64
		if idx := strings.Index(dataStr, ";base64,"); idx != -1 {
			dataStr = dataStr[idx+8:]
		}

		dataStr = strings.NewReplacer("\r", "", "\n", "", " ", "").Replace(dataStr)
		rawBytes, err := base64.StdEncoding.DecodeString(dataStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Base64图片数据解码失败"})
			return
		}

		if len(rawBytes) > maxUploadBytes {
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "Base64图片体积过大：单张图片限制在 5MB 以内"})
			return
		}

		ext, ok := detectAllowedImageExt(rawBytes)
		if !ok {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "安全拦截：文件内容不是受支持的真实图片格式（仅允许 PNG/JPEG/WebP/GIF）",
			})
			return
		}

		hash := sha256.Sum256(rawBytes)
		filename := fmt.Sprintf("img_%x_%d%s", hash[:8], time.Now().Unix(), ext)
		savePath := filepath.Join(h.Cfg.UploadDir, filename)

		if err := os.WriteFile(savePath, rawBytes, 0644); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "保存图片文件失败: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"url":      "/uploads/" + filename,
			"filename": filename,
		})
		return
	}

	// 2. 尝试以 Multipart 表单接收
	file, header, err := c.Request.FormFile("file")
	if err != nil {
		var maxBytesErr *http.MaxBytesError
		if errors.As(err, &maxBytesErr) {
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "上传文件过大：单张图片限制在 5MB 以内"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"error": "请提供图片文件或剪贴板Base64图片"})
		return
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	// 核心安全加固：严格移除 .svg，仅允许非可执行脚本的安全位图格式
	if ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".webp" && ext != ".gif" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "安全拦截：不支持或存在风险的文件格式！仅支持 .png/.jpg/.jpeg/.webp/.gif，严禁上传 .svg 等 XML 可内嵌脚本格式",
		})
		return
	}

	content, err := io.ReadAll(file)
	if err != nil {
		var maxBytesErr *http.MaxBytesError
		if errors.As(err, &maxBytesErr) {
			c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "上传文件过大：单张图片限制在 5MB 以内"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "读取图片内容失败: " + err.Error()})
		return
	}

	if len(content) > maxUploadBytes {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "上传文件过大：单张图片限制在 5MB 以内"})
		return
	}

	detectedExt, ok := detectAllowedImageExt(content)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "安全拦截：文件内容魔数校验未通过，仅允许真实 PNG/JPEG/WebP/GIF 图片",
		})
		return
	}
	// 以实际魔数检测类型为准（保留 .jpeg 习惯后缀）
	if !(ext == ".jpeg" && detectedExt == ".jpg") {
		ext = detectedExt
	}

	hash := sha256.Sum256(content)
	filename := fmt.Sprintf("img_%x_%d%s", hash[:8], time.Now().Unix(), ext)
	savePath := filepath.Join(h.Cfg.UploadDir, filename)

	if err := os.WriteFile(savePath, content, 0644); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存图片失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"url":      "/uploads/" + filename,
		"filename": filename,
	})
}
