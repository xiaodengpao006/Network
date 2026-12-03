package repository

import "testing"

// TestExtraKnowledgeArticlesWellFormed 校验增补知识库文章：元数据齐全、ID 唯一、正文足够长。
func TestExtraKnowledgeArticlesWellFormed(t *testing.T) {
	list := loadExtraKnowledgeArticles()
	seen := map[string]bool{}
	for _, a := range list {
		if a.Category == "" || a.Difficulty == "" || a.Description == "" || a.KeyFormula == "" || a.RelatedDomain == "" {
			t.Errorf("%s: 元数据不完整", a.ID)
		}
		if seen[a.ID] {
			t.Errorf("%s: 文章 ID 重复", a.ID)
		}
		seen[a.ID] = true
		if len([]rune(a.Content)) < 1500 {
			t.Errorf("%s: 正文过短（%d 字），请补充", a.ID, len([]rune(a.Content)))
		}
	}
}