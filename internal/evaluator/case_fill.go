package evaluator

import (
	"encoding/json"
	"fmt"
	"net"
	"regexp"
	"strconv"
	"strings"
	"unicode"
)

// CaseFillEvaluator 专门用于软考下午案例大题中的华为 VRP 与 Linux CLI 命令行智能评测。
// 支持命令大小写归一化、常用命令别名自动展开（如 int -> interface、ip add -> ip address 等）、
// 物理接口与逻辑端口空格容错（如 eth-trunk 1 与 eth-trunk1 视作等价）、上下文 CIDR 前缀与点分十进制掩码等价换算、
// OSPF 区域 area 0 与 0.0.0.0 等价映射，以及以 '|' 分隔的多重标准答案智能判定。
type CaseFillEvaluator struct{}

func NewCaseFillEvaluator() *CaseFillEvaluator {
	return &CaseFillEvaluator{}
}

func (e *CaseFillEvaluator) Supports(questionType string) bool {
	return questionType == "case_fill"
}

func (e *CaseFillEvaluator) Evaluate(userAnswer, targetAnswer string) EvaluationResult {
	var targets []string
	trimmedTarget := strings.TrimSpace(targetAnswer)
	if strings.HasPrefix(trimmedTarget, "[") {
		// JSON 解析失败（例如答案本身以 "[Huawei]" 视图提示符开头）时，按单个答案处理
		if err := json.Unmarshal([]byte(trimmedTarget), &targets); err != nil {
			targets = []string{targetAnswer}
		}
	} else {
		targets = []string{targetAnswer}
	}

	var userInputs []string
	trimmedUser := strings.TrimSpace(userAnswer)
	if strings.HasPrefix(trimmedUser, "[") {
		if err := json.Unmarshal([]byte(trimmedUser), &userInputs); err != nil {
			userInputs = []string{userAnswer}
		}
	} else {
		userInputs = []string{userAnswer}
	}

	var blankResults []bool
	allMatch := true

	for i, t := range targets {
		u := ""
		if i < len(userInputs) {
			u = userInputs[i]
		}
		match := matchSingleCommand(u, t)
		blankResults = append(blankResults, match)
		if !match {
			allMatch = false
		}
	}

	return EvaluationResult{
		IsCorrect:    allMatch && len(targets) > 0,
		BlankResults: blankResults,
		TargetBlanks: targets,
	}
}

// matchSingleCommand 智能判断用户提交的单条命令行或主观简答是否匹配标准答案或任何由 '|' 分隔的等价答案列表
func matchSingleCommand(userCmd, targetCmd string) bool {
	normUser := normalizeCommand(userCmd)
	if normUser == "" {
		return false
	}

	// 先与完整答案比较：答案本身可能含管道符（如 display current-configuration | include ospf），不能被拆开
	if normUser == normalizeCommand(targetCmd) {
		return true
	}
	if HasChineseChar(targetCmd) && MatchChineseEssay(userCmd, targetCmd) {
		return true
	}

	// 支持 target 中以 '|' 分隔的多种等价答案
	alts := strings.Split(targetCmd, "|")
	for _, alt := range alts {
		normAlt := normalizeCommand(alt)
		if normUser == normAlt {
			return true
		}
		if HasChineseChar(alt) && MatchChineseEssay(userCmd, alt) {
			return true
		}
	}

	return false
}

var (
	reStripChinesePunct = regexp.MustCompile(`[\s，。、；：（）()【】\[\]""''“”‘’！？!?,.;:/\\—\-]+`)
	negationWords       = []string{"不", "非", "无", "未", "禁", "否", "没"}
)

// HasChineseChar 判断字符串是否包含中文汉字
func HasChineseChar(s string) bool {
	for _, r := range s {
		if unicode.Is(unicode.Han, r) {
			return true
		}
	}
	return false
}

func normalizeEssayText(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	return reStripChinesePunct.ReplaceAllString(s, "")
}

func hasNegationWord(s string) bool {
	for _, w := range negationWords {
		if strings.Contains(s, w) {
			return true
		}
	}
	return false
}

func extractEssayBigrams(runes []rune) map[string]struct{} {
	res := make(map[string]struct{}, len(runes))
	for i := 0; i < len(runes)-1; i++ {
		res[string(runes[i:i+2])] = struct{}{}
	}
	return res
}

// MatchChineseEssay 对含中文的下午案例简答/填空空位进行反选保护与语义容错匹配
func MatchChineseEssay(user, std string) bool {
	u := normalizeEssayText(user)
	t := normalizeEssayText(std)
	if u == "" || t == "" {
		return false
	}
	if u == t {
		return true
	}

	// 防反选保护：避免 "需要" 匹配 "不需要"，或 "不部署核心层" 匹配 "核心层"
	for _, neg := range negationWords {
		if strings.Contains(u, neg+t) {
			return false
		}
	}
	tRunes := []rune(t)
	uRunes := []rune(u)
	// 否定词不一致即判错，防止“不是源进源出”被当成“源进源出”
	if hasNegationWord(t) != hasNegationWord(u) {
		return false
	}

	// 策略 A：用户回答完整包含标准核心短语
	if len(tRunes) >= 2 && strings.Contains(u, t) {
		return true
	}

	// 策略 B：标准答案较长，用户精准答出其中 >= 4 字的连续核心子句（覆盖率 >= 60%）
	if len(uRunes) >= 4 && strings.Contains(t, u) && float64(len(uRunes)) >= 0.6*float64(len(tRunes)) {
		return true
	}

	// 策略 C：双字切片（Bigram）召回率匹配（命中率 >= 60% 判对，限制长度防止堆砌词藻）
	if len(tRunes) >= 4 && len(uRunes) >= 3 {
		tBigrams := extractEssayBigrams(tRunes)
		uBigrams := extractEssayBigrams(uRunes)
		hit := 0
		for bg := range tBigrams {
			if _, ok := uBigrams[bg]; ok {
				hit++
			}
		}
		if len(tBigrams) > 0 && float64(hit)/float64(len(tBigrams)) >= 0.60 && len(uRunes) <= 2*len(tRunes)+4 {
			return true
		}
	}

	return false
}

var (
	reMultipleSpaces = regexp.MustCompile(`\s+`)
	// 包含主流接口类型，消除与端口号之间的空格：例如 eth-trunk 1 -> eth-trunk1, gigabitethernet 0/0/1 -> gigabitethernet0/0/1
	reInterfaceSpaced = regexp.MustCompile(`(?i)\b(gigabitethernet|ethernet|xgigabitethernet|fastethernet|loopback|vlanif|serial|null|tunnel|eth-trunk)\s+(\d+)`)
	rePrefixG         = regexp.MustCompile(`(?i)\b(g|ge|gi)(\d+)`)
	rePrefixXG        = regexp.MustCompile(`(?i)\b(xg|xge|te)(\d+)`)
	rePrefixEth       = regexp.MustCompile(`(?i)\b(eth|e)(\d+)`)
	reIPv4Pattern     = regexp.MustCompile(`^(\d{1,3}\.){3}\d{1,3}$`)
	reIPv4CIDRPattern = regexp.MustCompile(`^((\d{1,3}\.){3}\d{1,3})/(\d{1,2})$`)
)

// prefixLengthToMask 将网络前缀长度 (0~32) 转换为标准点分十进制掩码
func prefixLengthToMask(p string) (string, bool) {
	p = strings.TrimPrefix(strings.TrimSpace(p), "/")
	if p == "" {
		return "", false
	}
	bits, err := strconv.Atoi(p)
	if err != nil || bits < 0 || bits > 32 {
		return "", false
	}
	mask := net.CIDRMask(bits, 32)
	return fmt.Sprintf("%d.%d.%d.%d", mask[0], mask[1], mask[2], mask[3]), true
}

// foldFullWidth 把全角字符折叠为半角（U+FF01–FF5E），并把全角/不间断空格统一成普通空格，
// 解决中文输入法下输入 ０、，、（ 或 U+3000 导致判错的问题。
func foldFullWidth(s string) string {
	var b strings.Builder
	b.Grow(len(s))
	for _, r := range s {
		switch {
		case r >= 0xFF01 && r <= 0xFF5E:
			b.WriteRune(r - 0xFEE0)
		case r == 0x3000 || r == 0x00A0:
			b.WriteRune(' ')
		default:
			b.WriteRune(r)
		}
	}
	return b.String()
}

func normalizeCommand(s string) string {
	s = strings.TrimSpace(strings.ToLower(foldFullWidth(s)))
	// 剔除前后反引号、单双引号及行末分号
	s = strings.Trim(s, "`'\"")
	s = strings.TrimSuffix(s, ";")

	// 多空格压平
	s = reMultipleSpaces.ReplaceAllString(s, " ")
	rawTokens := strings.Split(s, " ")
	// 先把紧凑的 IPv4/CIDR (如 192.168.1.1/24) 拆分为独立 IP 与掩码 token，便于与空格写法互通
	tokens := make([]string, 0, len(rawTokens))
	for _, rt := range rawTokens {
		if m := reIPv4CIDRPattern.FindStringSubmatch(rt); len(m) == 4 {
			if mask, ok := prefixLengthToMask(m[3]); ok {
				tokens = append(tokens, m[1], mask)
				continue
			}
		}
		tokens = append(tokens, rt)
	}
	var normTokens []string

	for i := 0; i < len(tokens); i++ {
		tok := tokens[i]

		// 检查前一个 token 是否存在
		var prevToken string
		if len(normTokens) > 0 {
			prevToken = normTokens[len(normTokens)-1]
		}

		// 1. 掩码前缀智能归一化：
		//    - 仅当紧随 IPv4 地址之后（如 ip address 192.168.1.1 24 或 0.0.0.0 0）
		//    - 或显式带有 '/' 前缀（如 /24、/20、/32）时才转换，绝不误伤独立的纯数字填空（如端口号 25、VLAN 24、优先级 0）
		if (reIPv4Pattern.MatchString(prevToken) || strings.HasPrefix(tok, "/")) && !strings.HasPrefix(tok, "area") {
			if mask, ok := prefixLengthToMask(tok); ok {
				normTokens = append(normTokens, mask)
				continue
			}
		}

		// 2. OSPF 骨干区域等价归一化：area 0 与 area 0.0.0.0 统一收敛为 area 0
		if prevToken == "area" && (tok == "0.0.0.0" || tok == "0") {
			normTokens = append(normTokens, "0")
			continue
		}

		// 3. 关键字与接口缩写智能补全
		switch tok {
		case "int", "interface":
			// 智能识别 int vlan 10 / int vlanif 10 -> interface vlanif10
			if i+1 < len(tokens) && (tokens[i+1] == "vlan" || tokens[i+1] == "vlanif" || tokens[i+1] == "vlan-if") {
				normTokens = append(normTokens, "interface", "vlanif")
				i++
			} else {
				normTokens = append(normTokens, "interface")
			}
		case "ip":
			if i+1 < len(tokens) && (tokens[i+1] == "add" || tokens[i+1] == "addr") {
				normTokens = append(normTokens, "ip", "address")
				i++
			} else if i+1 < len(tokens) && (tokens[i+1] == "route-s" || tokens[i+1] == "route") {
				normTokens = append(normTokens, "ip", "route-static")
				i++
			} else {
				normTokens = append(normTokens, "ip")
			}
		case "dis", "disp":
			normTokens = append(normTokens, "display")
		case "sys":
			normTokens = append(normTokens, "system-view")
		case "q":
			normTokens = append(normTokens, "quit")
		case "shut":
			normTokens = append(normTokens, "shutdown")
		case "desc":
			normTokens = append(normTokens, "description")
		case "dhcp":
			if i+1 < len(tokens) && (tokens[i+1] == "sel" || tokens[i+1] == "sele") {
				normTokens = append(normTokens, "dhcp", "select")
				i++
			} else {
				normTokens = append(normTokens, "dhcp")
			}
		case "link-type", "link-t":
			normTokens = append(normTokens, "link-type")
		case "allow-pass", "allow":
			normTokens = append(normTokens, "allow-pass")
		case "default", "def":
			normTokens = append(normTokens, "default")
		case "vlan":
			normTokens = append(normTokens, "vlan")
		case "auth", "auth-mode":
			normTokens = append(normTokens, "authentication-mode")
		case "user-int":
			normTokens = append(normTokens, "user-interface")
		case "pref", "preference":
			normTokens = append(normTokens, "preference")
		case "cur", "current-configuration":
			normTokens = append(normTokens, "current-configuration")
		default:
			// 接口名缩写智能补全，例如 g0/0/1 -> gigabitethernet0/0/1
			if rePrefixG.MatchString(tok) {
				tok = rePrefixG.ReplaceAllString(tok, "gigabitethernet$2")
			} else if rePrefixXG.MatchString(tok) {
				tok = rePrefixXG.ReplaceAllString(tok, "xgigabitethernet$2")
			} else if rePrefixEth.MatchString(tok) {
				tok = rePrefixEth.ReplaceAllString(tok, "ethernet$2")
			}
			normTokens = append(normTokens, tok)
		}
	}

	joined := strings.Join(normTokens, " ")
	// 消除接口类型与端口号之间的空格差异：
	// gigabitethernet 0/0/1 -> gigabitethernet0/0/1, eth-trunk 1 -> eth-trunk1, vlanif 10 -> vlanif10
	joined = reInterfaceSpaced.ReplaceAllString(joined, "$1$2")
	return joined
}
