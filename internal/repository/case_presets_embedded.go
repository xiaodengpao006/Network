package repository

import (
	_ "embed"
	"encoding/json"
	"log"

	"rk-quiz/internal/models"
)

//go:embed papers/afternoon_cases.json
var embeddedAfternoonCasesJSON []byte

// getRealExamAfternoonCases 获取官方历年真题 8 套下午全真案例大题（涵盖 2023~2026 年共 32 套大题、373 个填空考点）
func getRealExamAfternoonCases() []models.AfternoonCase {
	if len(embeddedAfternoonCasesJSON) == 0 {
		return nil
	}
	var cases []models.AfternoonCase
	if err := json.Unmarshal(embeddedAfternoonCasesJSON, &cases); err != nil {
		log.Printf("[CASE EMBED ERROR] 无法反序列化内嵌下午真题案例库: %v", err)
		return nil
	}
	return cases
}
