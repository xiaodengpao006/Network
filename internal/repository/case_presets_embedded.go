package repository

import (
	"encoding/json"
	"log"

	"rk-quiz/internal/database"
	"rk-quiz/internal/models"
)

// getRealExamAfternoonCases 从唯一数据源 (SSOT: internal/database/papers/afternoon_cases.json) 获取官方历年真题 8 套下午全真案例大题（32 题）
func getRealExamAfternoonCases() []models.AfternoonCase {
	if len(database.EmbeddedAfternoonCasesJSON) == 0 {
		return nil
	}
	var cases []models.AfternoonCase
	if err := json.Unmarshal(database.EmbeddedAfternoonCasesJSON, &cases); err != nil {
		log.Printf("[CASE EMBED ERROR] 无法反序列化内嵌下午真题案例库: %v", err)
		return nil
	}
	return cases
}
