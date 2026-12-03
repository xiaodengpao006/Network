package repository

import (
	"context"
	"strings"
	"testing"
)

// 合并后：网工栏目 ≤ 6 个、信安栏目 ≤ 3 个，且每个栏目至少 2 篇；信安栏目必须保留“信息安全”前缀（前端靠它分科目）。
func TestKnowledgeCategoriesMerged(t *testing.T) {
	arts, err := NewInMemoryKnowledgeRepository().GetArticles(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	net, sec := map[string]int{}, map[string]int{}
	for _, a := range arts {
		if strings.HasPrefix(a.Category, "信息安全") {
			sec[a.Category]++
		} else {
			net[a.Category]++
		}
	}
	if len(net) > 6 || len(sec) > 3 {
		t.Fatalf("栏目数过多: 网工 %d 个 %v，信安 %d 个 %v", len(net), net, len(sec), sec)
	}
	for _, m := range []map[string]int{net, sec} {
		for c, n := range m {
			if n < 2 {
				t.Errorf("栏目 %q 只有 %d 篇", c, n)
			}
		}
	}
	// 信安文章的原栏目都带“信息安全·”前缀，合并后不能丢
	for _, to := range kbCategoryMerge {
		_ = to
	}
	for from, to := range kbCategoryMerge {
		if strings.HasPrefix(from, "信息安全") != strings.HasPrefix(to, "信息安全") {
			t.Errorf("%q -> %q 改变了科目归属", from, to)
		}
	}
}
