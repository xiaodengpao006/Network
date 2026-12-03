package database

import (
	"regexp"
	"strings"
	"testing"
)

var reOptionLabel = regexp.MustCompile(`^[A-D]\.\s*\S`)

// TestExtraSeedsWellFormed 校验增补题库：4 个选项带 A-D 标号、单字母答案、解析非空、标题唯一、难度 1~5。
func TestExtraSeedsWellFormed(t *testing.T) {
	items, err := loadExtraSeeds()
	if err != nil {
		t.Fatal(err)
	}
	seen := map[string]bool{}
	for i, q := range items {
		tag := q.Title
		if len([]rune(tag)) > 30 {
			tag = string([]rune(tag)[:30])
		}
		if q.Subject != "软考网络工程师" || q.Domain == "" || q.Type != "single" {
			t.Errorf("#%d %s: subject/domain/type 不合法", i, tag)
		}
		if len(q.Options) != 4 {
			t.Errorf("#%d %s: 必须有 4 个选项，实际 %d", i, tag, len(q.Options))
		}
		for j, o := range q.Options {
			if !reOptionLabel.MatchString(o) || !strings.HasPrefix(o, string(rune('A'+j))) {
				t.Errorf("#%d %s: 选项 %d 标号不正确: %q", i, tag, j, o)
			}
		}
		if len(q.Answer) != 1 || q.Answer[0] < 'A' || q.Answer[0] > 'D' {
			t.Errorf("#%d %s: 答案必须是 A-D 单字母: %q", i, tag, q.Answer)
		}
		if strings.TrimSpace(q.Explanation) == "" || strings.TrimSpace(q.Title) == "" {
			t.Errorf("#%d %s: 题干/解析不能为空", i, tag)
		}
		if q.Difficulty < 1 || q.Difficulty > 5 {
			t.Errorf("#%d %s: 难度必须 1~5", i, tag)
		}
		if seen[q.Title] {
			t.Errorf("#%d %s: 题干重复", i, tag)
		}
		seen[q.Title] = true
		opts := map[string]bool{}
		for _, o := range q.Options {
			body := strings.TrimSpace(o[2:])
			if opts[body] {
				t.Errorf("#%d %s: 选项内容重复 %q", i, tag, body)
			}
			opts[body] = true
		}
	}
}
