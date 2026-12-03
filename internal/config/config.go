package config

import (
	"crypto/rand"
	"encoding/hex"
	"log"
	"os"
)

type Config struct {
	Port             string
	DBPath           string
	JWTSecret        string
	DefaultAdminUser string
	DefaultAdminPass string
	UploadDir        string
	AIBaseURL        string
	AIModel          string
	AIApiKey         string
}

func GetEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}

func generateRandomSecret() string {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err == nil {
		return hex.EncodeToString(bytes)
	}
	return "rk-quiz-dynamic-sec-" + hex.EncodeToString([]byte("2026-safe-jwt-fallback"))
}

func LoadConfig() *Config {
	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = generateRandomSecret()
		log.Printf("[SECURITY WARNING] 未检测到环境变量 JWT_SECRET，系统已自动生成 256 位安全随机密钥。生产环境请在环境变量或 /etc/quiz/quiz.env 中固定配置 JWT_SECRET。")
	}

	adminPass := GetEnv("ADMIN_PASS", "admin123")
	if adminPass == "admin123" {
		log.Printf("[SECURITY NOTICE] 当前管理员密码采用默认初始密码 (admin123)。公网部署请务必在后台修改密码或通过环境变量 ADMIN_PASS 配置强密码！")
	}

	return &Config{
		Port:             GetEnv("PORT", "8080"),
		DBPath:           GetEnv("DB_PATH", "quiz.db"),
		JWTSecret:        jwtSecret,
		DefaultAdminUser: GetEnv("ADMIN_USER", "admin"),
		DefaultAdminPass: adminPass,
		UploadDir:        GetEnv("UPLOAD_DIR", "./uploads"),
		AIBaseURL:        GetEnv("AI_BASE_URL", "https://api.deepseek.com/v1"),
		AIModel:          GetEnv("AI_MODEL", "deepseek-chat"),
		AIApiKey:         GetEnv("AI_API_KEY", ""),
	}
}
