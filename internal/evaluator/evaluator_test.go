package evaluator

import (
	"testing"
)

func TestChoiceEvaluator(t *testing.T) {
	reg := NewRegistry()

	// 1. 单选题基础判定测试
	res := reg.Evaluate("single", "A", "A")
	if !res.IsCorrect {
		t.Errorf("预期选项 A 应精准匹配标准答案 A")
	}

	res = reg.Evaluate("single", "B", "A")
	if res.IsCorrect {
		t.Errorf("预期选项 B 不应匹配标准答案 A")
	}

	// 2. 多选题乱序匹配容错测试（如 BA 与 AB 等价）
	res = reg.Evaluate("multiple", "BA", "AB")
	if !res.IsCorrect {
		t.Errorf("预期选项组合 BA 应归一化匹配标准答案 AB")
	}

	res = reg.Evaluate("multiple", "A", "AB")
	if res.IsCorrect {
		t.Errorf("预期少选选项 A 不应判定为完全正确")
	}
}

func TestCaseFillEvaluator(t *testing.T) {
	reg := NewRegistry()

	// 1. 华为 VRP 命令行多余空格压平与大小写容错测试
	userAns := `["port  link-type   trunk", "port trunk allow-pass vlan 10 20"]`
	targetAns := `["port link-type trunk", "port trunk allow-pass vlan 10 20"]`

	res := reg.Evaluate("case_fill", userAns, targetAns)
	if !res.IsCorrect {
		t.Errorf("预期经过归一化处理后的 CLI 命令行应判定匹配成功")
	}
	if len(res.BlankResults) != 2 || !res.BlankResults[0] || !res.BlankResults[1] {
		t.Errorf("预期两个填空判定结果均应为 true")
	}

	// 2. 常用命令缩写容错测试：int g0/0/1 对齐 interface GigabitEthernet 0/0/1
	abbrevAns := `["int g0/0/1", "ip add 192.168.1.1 255.255.255.0"]`
	targetFull := `["interface GigabitEthernet 0/0/1", "ip address 192.168.1.1 /24"]`
	resAbbrev := reg.Evaluate("case_fill", abbrevAns, targetFull)
	if !resAbbrev.IsCorrect {
		t.Errorf("预期命令缩写 (int g0/0/1 与 ip add) 应与完整命令匹配")
	}

	// 3. 视图切换与查看命令缩写容错测试：sys 与 dis cur
	sysAns := `["sys", "dis cur"]`
	sysTarget := `["system-view", "display current-configuration"]`
	resSys := reg.Evaluate("case_fill", sysAns, sysTarget)
	if !resSys.IsCorrect {
		t.Errorf("预期 sys/dis cur 应匹配 system-view/display current-configuration")
	}

	// 4. 以 '|' 分隔的多重标准选项智能判定测试
	multiUser := `["int g0/0/2"]`
	multiTarget := `["interface GigabitEthernet 0/0/2 | int gi0/0/2"]`
	resMulti := reg.Evaluate("case_fill", multiUser, multiTarget)
	if !resMulti.IsCorrect {
		t.Errorf("预期以 '|' 分隔的多重合法答案应正确命中匹配")
	}

	// 5. 华为无斜杠掩码 24 与 255.255.255.0 互通，且不误伤 vlan 24
	huaweiMaskUser := `["ip address 192.168.10.1 24", "vlan 24"]`
	huaweiMaskTarget := `["ip address 192.168.10.1 255.255.255.0", "vlan 24"]`
	resMask := reg.Evaluate("case_fill", huaweiMaskUser, huaweiMaskTarget)
	if !resMask.IsCorrect {
		t.Errorf("预期 ip address 192.168.10.1 24 应匹配 255.255.255.0，且 vlan 24 保持不受影响")
	}

	// 6. OSPF area 0 与 area 0.0.0.0 互通
	ospfUser := `["area 0"]`
	ospfTarget := `["area 0.0.0.0"]`
	resOspf := reg.Evaluate("case_fill", ospfUser, ospfTarget)
	if !resOspf.IsCorrect {
		t.Errorf("预期 area 0 应匹配 area 0.0.0.0")
	}

	// 7. 缺省静态路由 0.0.0.0 0 与 0.0.0.0 0.0.0.0 互通
	routeUser := `["ip route-static 0.0.0.0 0 192.168.1.1"]`
	routeTarget := `["ip route-static 0.0.0.0 0.0.0.0 192.168.1.1"]`
	resRoute := reg.Evaluate("case_fill", routeUser, routeTarget)
	if !resRoute.IsCorrect {
		t.Errorf("预期默认路由 0.0.0.0 0 应匹配 0.0.0.0 0.0.0.0")
	}

	// 8. eth-trunk 1 与 eth-trunk1 消除空格互通
	ethUser := `["interface eth-trunk 1"]`
	ethTarget := `["interface eth-trunk1"]`
	resEth := reg.Evaluate("case_fill", ethUser, ethTarget)
	if !resEth.IsCorrect {
		t.Errorf("预期 eth-trunk 1 应匹配消除空格后的 eth-trunk1")
	}

	// 9. int vlan 10 与 interface vlanif10 归一化互通
	vlanifUser1 := `["int vlan 10"]`
	vlanifUser2 := `["int vlanif 10"]`
	vlanifTarget := `["interface Vlanif10"]`
	if !reg.Evaluate("case_fill", vlanifUser1, vlanifTarget).IsCorrect {
		t.Errorf("预期 int vlan 10 应正确匹配 interface Vlanif10")
	}
	if !reg.Evaluate("case_fill", vlanifUser2, vlanifTarget).IsCorrect {
		t.Errorf("预期 int vlanif 10 应正确匹配 interface Vlanif10")
	}

	// 10. 错误命令判定拦截测试
	badAns := `["port link-type access", "port trunk allow-pass vlan 10 20"]`
	resBad := reg.Evaluate("case_fill", badAns, targetAns)
	if resBad.IsCorrect {
		t.Errorf("预期错误命令应被精准判定拦截")
	}
	if resBad.BlankResults[0] != false || resBad.BlankResults[1] != true {
		t.Errorf("预期第一空判定失败，第二空判定通过")
	}
}

func TestSpellingEvaluator(t *testing.T) {
	reg := NewRegistry()

	res := reg.Evaluate("spell", "Router ", "router")
	if !res.IsCorrect {
		t.Errorf("预期支持大小写不敏感并自动修剪首尾空格")
	}

	res = reg.Evaluate("spell", "route", "router")
	if res.IsCorrect {
		t.Errorf("预期 route 不应匹配 router")
	}
}

func TestCaseFillEvaluator_MaskBoundariesAndFullCIDR(t *testing.T) {
	reg := NewRegistry()

	// 1. 独立纯数字填空（如端口号 25、VLAN 24、优先级 0）绝不能被误转换成子网掩码
	if reg.Evaluate("case_fill", `["255.255.255.128"]`, `["25"]`).IsCorrect {
		t.Errorf("端口号 25 不应匹配子网掩码 255.255.255.128")
	}
	if reg.Evaluate("case_fill", `["255.255.255.0"]`, `["24"]`).IsCorrect {
		t.Errorf("独立数字 24 不应匹配子网掩码 255.255.255.0")
	}
	if reg.Evaluate("case_fill", `["0.0.0.0"]`, `["0"]`).IsCorrect {
		t.Errorf("独立数字 0 不应匹配 0.0.0.0")
	}

	// 2. 显式斜杠 /20 /22 /32 与紧凑写法 192.168.1.1/24 互通
	if !reg.Evaluate("case_fill", `["/22"]`, `["255.255.252.0"]`).IsCorrect {
		t.Errorf("预期 /22 应匹配 255.255.252.0")
	}
	if !reg.Evaluate("case_fill", `["/32"]`, `["255.255.255.255"]`).IsCorrect {
		t.Errorf("预期 /32 应匹配 255.255.255.255")
	}
	if !reg.Evaluate("case_fill", `["ip address 192.168.1.1/24"]`, `["ip address 192.168.1.1 255.255.255.0"]`).IsCorrect {
		t.Errorf("预期紧凑写法 192.168.1.1/24 应匹配空格写法 192.168.1.1 255.255.255.0")
	}
}

func TestCaseFillEvaluator_ChineseEssaySemanticMatch(t *testing.T) {
	reg := NewRegistry()

	if !reg.Evaluate("case_fill", `["在防火墙上开启源进源出功能"]`, `["往返路径不一致 | 源进源出"]`).IsCorrect {
		t.Errorf("预期投影后的中文案例填空应命中核心短语语义匹配")
	}
	if !reg.Evaluate("case_fill", `["防火墙阻断异常流量"]`, `["在防火墙上阻断异常流量"]`).IsCorrect {
		t.Errorf("预期中文长句 Bigram 应通过 CaseFillEvaluator 匹配")
	}
	if reg.Evaluate("case_fill", `["需要"]`, `["不需要"]`).IsCorrect {
		t.Errorf("预期防反选保护应拦截否定词冲突")
	}
	if reg.Evaluate("case_fill", `["不开启源进源出"]`, `["源进源出"]`).IsCorrect {
		t.Errorf("预期否定前缀句不应匹配肯定答案")
	}
}
