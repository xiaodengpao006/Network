package utils

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type JWTClaims struct {
	UserID   int64  `json:"user_id"`
	Username string `json:"username"`
	// PV 为密码版本指纹（由密码哈希派生）。修改密码后旧令牌的 PV 与库中不一致，即被拒绝；空值表示旧版令牌，保持兼容。
	PV string `json:"pv,omitempty"`
	jwt.RegisteredClaims
}

// PasswordVersion 由密码哈希派生出一个短指纹，用于使改密前签发的令牌失效。
func PasswordVersion(passwordHash string) string {
	sum := sha256.Sum256([]byte(passwordHash))
	return hex.EncodeToString(sum[:6])
}

func GenerateToken(userID int64, username, secret string) (string, error) {
	return GenerateTokenWithPV(userID, username, secret, "")
}

func GenerateTokenWithPV(userID int64, username, secret, pv string) (string, error) {
	claims := JWTClaims{
		UserID:   userID,
		Username: username,
		PV:       pv,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(30 * 24 * time.Hour)), // 30天免登录
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "rk-quiz-server",
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(secret))
}

func ParseToken(tokenStr, secret string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &JWTClaims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return []byte(secret), nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*JWTClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("invalid token")
}
