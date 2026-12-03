package repository

import (
	"context"
	"fmt"
	"strings"
	"testing"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/models"
)

// TestGetStratifiedQuestions_AtomicEnglishCloze 验证上午第 71~75 题优先按同篇完形短文原子抽取 5 连空
func TestGetStratifiedQuestions_AtomicEnglishCloze(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化内存数据库失败: %v", err)
	}
	defer db.Close()

	// 清空英文专项并写入一套精准 5 连空完形 + 若干独立英文单题，验证不会混抽散题
	_, _ = db.Exec(`DELETE FROM questions WHERE domain = ? OR subject = '英语专项'`, models.DomainEnglishSpecial)

	passagePrefix := "Software-Defined Networking (SDN) decouples the control plane from the forwarding plane to enable programmable networks."
	for i := 1; i <= 5; i++ {
		title := fmt.Sprintf("%s Blank (%d) should be filled with ( ).", passagePrefix, i+70)
		_, err := db.Exec(`
			INSERT INTO questions (subject, domain, type, title, options, answer, explanation, difficulty)
			VALUES (?, ?, 'single', ?, '["A. opt1","B. opt2","C. opt3","D. opt4"]', 'A', 'exp', 2)
		`, "软考网络工程师", models.DomainEnglishSpecial, title)
		if err != nil {
			t.Fatalf("插入完形第 %d 空失败: %v", i, err)
		}
	}
	// 再插入 6 道散装英语题，验证不会被拆散混入
	for i := 1; i <= 6; i++ {
		title := fmt.Sprintf("Unrelated standalone English networking vocabulary question number %d with distinct prefix.", i)
		_, _ = db.Exec(`
			INSERT INTO questions (subject, domain, type, title, options, answer, explanation, difficulty)
			VALUES ('英语专项', '核心高频词汇', 'single', ?, '["A. a","B. b","C. c","D. d"]', 'B', 'exp', 1)
		`, title)
	}

	examRepo := NewSQLiteExamRepository(db)
	qs, err := examRepo.GetStratifiedQuestionsBySubject(context.Background(), "软考网络工程师")
	if err != nil {
		t.Fatalf("GetStratifiedQuestionsBySubject 失败: %v", err)
	}
	if len(qs) < 5 {
		t.Fatalf("生成题目过少: %d", len(qs))
	}

	lastFive := qs[len(qs)-5:]
	for idx, q := range lastFive {
		if !strings.HasPrefix(q.Title, passagePrefix) {
			t.Fatalf("末尾第 %d 题未命中整篇完形短文，实际题干: %s", idx+1, q.Title)
		}
		expectedBlankTag := fmt.Sprintf("Blank (%d)", 71+idx)
		if !strings.Contains(q.Title, expectedBlankTag) {
			t.Fatalf("完形空位顺序错乱，预期包含 %s，实际: %s", expectedBlankTag, q.Title)
		}
	}
}

// TestExamGeneration_ExcludesCaseFillQuestions 验证上午全真模考与随机抽题绝不会混入下午案例投影的 case_fill 题
func TestExamGeneration_ExcludesCaseFillQuestions(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化内存数据库失败: %v", err)
	}
	defer db.Close()

	// 插入一条与上午相同 subject 的 case_fill 投影题
	_, err = db.Exec(`
		INSERT INTO questions (subject, domain, type, title, options, answer, explanation, difficulty)
		VALUES ('软考网络工程师', '下午案例实战与命令填空', 'case_fill', '【下午案例·测试】第1空 [test#q1_b1]', '["(1) 命令"]', 'sys', 'exp', 3)
	`)
	if err != nil {
		t.Fatalf("插入 case_fill 测试题失败: %v", err)
	}

	examRepo := NewSQLiteExamRepository(db)
	ctx := context.Background()

	stratified, err := examRepo.GetStratifiedQuestionsBySubject(ctx, "软考网络工程师")
	if err != nil {
		t.Fatalf("GetStratifiedQuestionsBySubject 失败: %v", err)
	}
	for _, q := range stratified {
		if q.Type == "case_fill" {
			t.Fatalf("分层模考抽题不应包含 case_fill 题型，命中题目 id=%d title=%s", q.ID, q.Title)
		}
	}

	randomQs, err := examRepo.GetRandomQuestionsBySubject(ctx, "软考网络工程师", 1000)
	if err != nil {
		t.Fatalf("GetRandomQuestionsBySubject 失败: %v", err)
	}
	for _, q := range randomQs {
		if q.Type == "case_fill" {
			t.Fatalf("随机模考抽题不应包含 case_fill 题型，命中题目 id=%d title=%s", q.ID, q.Title)
		}
	}
}
