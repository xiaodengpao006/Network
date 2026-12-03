package service

import (
	"strings"
	"sync"
	"testing"
)

func TestDynamicQuizService_AllTwelveTypes(t *testing.T) {
	svc := NewDynamicQuizService()
	types := []string{
		"subnet", "cidr_summary", "ip_frag", "pipeline", "mem_addr", "channel",
		"eth_util", "tcp_ospf", "checksum", "cache", "raid", "pert_rel",
	}

	for _, tp := range types {
		for i := 0; i < 40; i++ {
			q, err := svc.GenerateVariant(tp)
			if err != nil {
				t.Fatalf("GenerateVariant(%s) failed: %v", tp, err)
			}
			if len(q.Options) != 4 {
				t.Fatalf("[%s] Expected 4 options, got %d", tp, len(q.Options))
			}

			// 验证选项前缀严格按照 A./B./C./D. 递增且纯文本互不重复
			expectedPrefixes := []string{"A. ", "B. ", "C. ", "D. "}
			seenText := make(map[string]bool)

			for idx, opt := range q.Options {
				if !strings.HasPrefix(opt, expectedPrefixes[idx]) {
					t.Fatalf("[%s] Option[%d] corrupt prefix: %s (expected %s)", tp, idx, opt, expectedPrefixes[idx])
				}
				rawText := strings.TrimSpace(opt[3:])
				if seenText[rawText] {
					t.Fatalf("[%s] Duplicate option text detected: '%s' in question: %+v", tp, rawText, q.Options)
				}
				seenText[rawText] = true
			}

			if q.Answer != "A" && q.Answer != "B" && q.Answer != "C" && q.Answer != "D" {
				t.Fatalf("[%s] Invalid answer letter: %s", tp, q.Answer)
			}
			if q.Title == "" || q.Explanation == "" || q.FormulaUsed == "" {
				t.Fatalf("[%s] Empty title, explanation, or formula", tp)
			}
		}
	}
}

func TestDynamicQuizService_ConcurrencySafety(t *testing.T) {
	svc := NewDynamicQuizService()
	var wg sync.WaitGroup
	types := []string{
		"subnet", "cidr_summary", "ip_frag", "pipeline", "mem_addr", "channel",
		"eth_util", "tcp_ospf", "checksum", "cache", "raid", "pert_rel", "",
	}

	// 52 个高并发 Goroutine 同时生成题目，验证无 Data Race 或 Panic
	for i := 0; i < 52; i++ {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			tp := types[id%len(types)]
			for j := 0; j < 10; j++ {
				q, err := svc.GenerateVariant(tp)
				if err != nil || len(q.Options) != 4 {
					t.Errorf("Concurrent generation failed for %s", tp)
				}
			}
		}(i)
	}

	wg.Wait()
}
