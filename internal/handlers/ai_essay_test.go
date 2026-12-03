package handlers

import (
	"testing"

	"rk-quiz/internal/models"
)

func TestSplitRubricPoints(t *testing.T) {
	pts := splitRubricPoints([]string{"防止广播风暴；缩小广播域、隔离故障并提高安全性"})
	if len(pts) != 3 {
		t.Fatalf("expected 3 rubric points, got %d: %v", len(pts), pts)
	}
}

func TestGradeEssayOfflineRubric_PartialAndFullCredit(t *testing.T) {
	blank := &models.CaseBlank{
		Index:       1,
		Prompt:      "简述 VLAN 划分的主要作用",
		Answers:     []string{"隔离广播域；抑制广播风暴；增强网络安全性；便于网络分段管理"},
		Explanation: "答出任意采分点按比例给分。",
		Score:       4,
	}

	// 1. Full hit (4/4)
	fullResp := gradeEssayOfflineRubric("划分VLAN可以隔离广播域，有效抑制广播风暴，同时增强网络安全性并便于网络分段管理。", blank)
	if fullResp.Score != 4 || !fullResp.IsPass || len(fullResp.MissedPoints) != 0 {
		t.Fatalf("expected 4/4 full credit, got %+v", fullResp)
	}

	// 2. Partial credit (2/4 points -> 2/4 score)
	partResp := gradeEssayOfflineRubric("主要作用是隔离广播域，并且能够增强网络安全性。", blank)
	if partResp.Score != 2 {
		t.Fatalf("expected partial score 2/4, got %d (%+v)", partResp.Score, partResp)
	}
	if len(partResp.MatchedPoints) != 2 || len(partResp.MissedPoints) != 2 {
		t.Fatalf("expected 2 matched and 2 missed points, got matched=%v missed=%v", partResp.MatchedPoints, partResp.MissedPoints)
	}

	// 3. Zero hit (0/4)
	zeroResp := gradeEssayOfflineRubric("提升光模块传输速率并降低光纤损耗", blank)
	if zeroResp.Score != 0 || zeroResp.IsPass {
		t.Fatalf("expected 0/4 score for irrelevant answer, got %+v", zeroResp)
	}
}
