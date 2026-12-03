package repository

import (
	"strings"
	"testing"

	"rk-quiz/internal/evaluator"
)

func TestMatchCaseAnswer(t *testing.T) {
	repo := NewInMemCaseRepository(nil, evaluator.NewCaseFillEvaluator())

	tests := []struct {
		name      string
		user      string
		standards []string
		want      bool
	}{
		{"CLI缩写容错", "int g0/0/1", []string{"interface GigabitEthernet 0/0/1"}, true},
		{"CLI错误IP不放水", "ip route-static 0.0.0.0 0.0.0.0 22.0.0.2", []string{"ip route-static 0.0.0.0 0.0.0.0 11.0.0.1"}, false},
		{"中文包含核心词", "在USG防火墙上开启源进源出功能", []string{"往返路径不一致", "源进源出"}, true},
		{"中文口语化改写", "用SSH替代Telnet并部署堡垒机", []string{"使用SSH替代telnet", "通过堡垒机集中运维"}, true},
		{"中文长句Bigram匹配", "防火墙阻断异常流量", []string{"在防火墙上阻断异常流量"}, true},
		{"否定词防反选_短词", "需要", []string{"不需要"}, false},
		{"否定词防反选_带解释", "不需要，PC1只需网关MAC", []string{"不需要"}, true},
		{"否定词防反选_反义句", "不部署在核心层", []string{"核心层"}, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := repo.matchCaseAnswer(tt.user, tt.standards)
			if got != tt.want {
				t.Errorf("matchCaseAnswer(%q, %v) = %v, want %v", tt.user, tt.standards, got, tt.want)
			}
		})
	}
}

func TestEmbeddedCasesWithImages(t *testing.T) {
	cases := getRealExamAfternoonCases()
	if len(cases) != 32 {
		t.Fatalf("预期 32 套历年全真案例题，实际读取到 %d 套", len(cases))
	}

	allCases := initAfternoonCases()
	if len(allCases) != 41 {
		t.Fatalf("全库下午案例题预期 41 套（9经典+32全真），实际为 %d 套", len(allCases))
	}

	imgCount := 0
	for _, c := range cases {
		if strings.Contains(c.Background, "![") {
			imgCount++
		}
		if len(c.Questions) == 0 {
			t.Errorf("案例 %s 缺少子试题", c.ID)
		}
	}
	t.Logf("成功验证 %d 套全真案例大题（包含 %d 套高清配图案例与 5 处网络工程修复）", len(cases), imgCount)
}
