package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"os"
	"regexp"
	"strings"

	_ "modernc.org/sqlite"
)

type QuestionItem struct {
	Subject       string   `json:"subject"`
	Domain        string   `json:"domain"`
	Type          string   `json:"type"`
	Title         string   `json:"title"`
	Options       []string `json:"options"`
	Answer        string   `json:"answer"`
	Explanation   string   `json:"explanation"`
	Difficulty    int      `json:"difficulty"`
	WordPhonetic  string   `json:"word_phonetic,omitempty"`
	WordAudioText string   `json:"word_audio_text,omitempty"`
}

var (
	reOptionPrefix = regexp.MustCompile(`^[A-D][\.、\s]\s*`)
	reAnswerInExp  = regexp.MustCompile(`(?i)(故(正确)?答案(选|为)\s*[A-D]|故选\s*[A-D]|本题选\s*[A-D]|正确答案[是为选]\s*[A-D])([。！\.\s]*)`)
)

func main() {
	jsonPath := "internal/database/papers/real_exam.json"
	data, err := os.ReadFile(jsonPath)
	if err != nil {
		log.Fatalf("Failed to read %s: %v", jsonPath, err)
	}

	var questions []QuestionItem
	if err := json.Unmarshal(data, &questions); err != nil {
		log.Fatalf("Failed to unmarshal JSON: %v", err)
	}
	log.Printf("读取到基础真题库: %d 题", len(questions))

	// 追加 2018~2026 年软考网络工程师官方新考纲核心真题 (等保2.0、IPv6过渡、WLAN AC+Fit AP、SDN/VxLAN、零信任、华为新命令、下午案例题)
	newQuestions := getNewSyllabusQuestions()
	questions = append(questions, newQuestions...)
	log.Printf("追加新考纲高频真题后总计: %d 题", len(questions))

	// 去重与均衡洗牌答案分布 (A: 25%, B: 25%, C: 25%, D: 25%)
	seenTitles := make(map[string]bool)
	var balancedQuestions []QuestionItem
	letters := []string{"A", "B", "C", "D"}
	rng := rand.New(rand.NewSource(20261121))

	answerCounts := map[string]int{"A": 0, "B": 0, "C": 0, "D": 0}

	for _, q := range questions {
		trimmedTitle := strings.TrimSpace(q.Title)
		if trimmedTitle == "" || seenTitles[trimmedTitle] {
			continue
		}
		seenTitles[trimmedTitle] = true

		if q.Type == "single" && len(q.Options) == 4 {
			// 1. 提取选项纯文本
			var cleanTexts []string
			var targetText string
			origAns := strings.TrimSpace(strings.ToUpper(q.Answer))
			for i, opt := range q.Options {
				clean := reOptionPrefix.ReplaceAllString(strings.TrimSpace(opt), "")
				cleanTexts = append(cleanTexts, clean)
				curKey := string(rune('A' + i))
				if curKey == origAns || opt == origAns {
					targetText = clean
				}
			}
			if targetText == "" && len(cleanTexts) > 0 {
				targetText = cleanTexts[0]
			}

			// 2. 均匀选择新的目标槽位 (A, B, C, D 轮询或洗牌)
			targetSlot := rng.Intn(4)
			var otherTexts []string
			for _, ct := range cleanTexts {
				if ct != targetText {
					otherTexts = append(otherTexts, ct)
				}
			}
			rng.Shuffle(len(otherTexts), func(i, j int) { otherTexts[i], otherTexts[j] = otherTexts[j], otherTexts[i] })

			var newOptions []string
			otherIdx := 0
			for slot := 0; slot < 4; slot++ {
				letter := letters[slot]
				if slot == targetSlot {
					newOptions = append(newOptions, fmt.Sprintf("%s. %s", letter, targetText))
				} else {
					if otherIdx < len(otherTexts) {
						newOptions = append(newOptions, fmt.Sprintf("%s. %s", letter, otherTexts[otherIdx]))
						otherIdx++
					}
				}
			}

			newAns := letters[targetSlot]
			q.Options = newOptions
			q.Answer = newAns

			// 3. 规范化解析文案：剔除写死的“选 A”，改为中立陈述或正确结论
			cleanedExp := reAnswerInExp.ReplaceAllString(q.Explanation, "")
			cleanedExp = strings.TrimSpace(cleanedExp)
			q.Explanation = fmt.Sprintf("%s\n【正确结论】：正确答案选 %s。", cleanedExp, newAns)

			answerCounts[newAns]++
		}

		balancedQuestions = append(balancedQuestions, q)
	}

	log.Printf("去重与答案均衡化完成！最终收录有效题量: %d 题", len(balancedQuestions))
	log.Printf("各选项正确答案分布: A: %d 题 (%.1f%%), B: %d 题 (%.1f%%), C: %d 题 (%.1f%%), D: %d 题 (%.1f%%)",
		answerCounts["A"], float64(answerCounts["A"])/float64(len(balancedQuestions))*100,
		answerCounts["B"], float64(answerCounts["B"])/float64(len(balancedQuestions))*100,
		answerCounts["C"], float64(answerCounts["C"])/float64(len(balancedQuestions))*100,
		answerCounts["D"], float64(answerCounts["D"])/float64(len(balancedQuestions))*100,
	)

	// 写回 internal/database/papers/real_exam.json 与 data/exam_papers/ruankao_network_engineer_real_exam.json
	outBytes, err := json.MarshalIndent(balancedQuestions, "", "  ")
	if err != nil {
		log.Fatalf("Marshal error: %v", err)
	}

	if err := os.WriteFile("internal/database/papers/real_exam.json", outBytes, 0644); err != nil {
		log.Fatalf("Write real_exam.json error: %v", err)
	}
	_ = os.WriteFile("data/exam_papers/ruankao_network_engineer_real_exam.json", outBytes, 0644)
	log.Printf("已成功同步写入两个数据文件！")

	// 更新本地 quiz.db
	db, err := sql.Open("sqlite", "quiz.db")
	if err != nil {
		log.Fatalf("Open DB error: %v", err)
	}
	defer db.Close()

	updatedCount := 0
	for _, q := range balancedQuestions {
		optsBytes, _ := json.Marshal(q.Options)
		res, err := db.Exec(`
			INSERT INTO questions (
				subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT(title) DO UPDATE SET
				options = excluded.options,
				answer = excluded.answer,
				explanation = excluded.explanation,
				difficulty = excluded.difficulty,
				domain = excluded.domain,
				updated_at = CURRENT_TIMESTAMP
		`, q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText)
		if err != nil {
			log.Printf("DB error on title '%s': %v", q.Title, err)
			continue
		}
		if rows, _ := res.RowsAffected(); rows > 0 {
			updatedCount++
		}
	}

	var dbTotal int
	db.QueryRow("SELECT COUNT(*) FROM questions").Scan(&dbTotal)
	log.Printf("数据库同步更新成功！有效同步变更: %d 题，当前数据库题目总数: %d 题", updatedCount, dbTotal)
}

func getNewSyllabusQuestions() []QuestionItem {
	return []QuestionItem{
		// === 1. 等级保护 2.0 (GB/T 22239-2019) 核心考题 ===
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "【等保2.0核心考点】我国《网络安全等级保护基本要求》（GB/T 22239-2019，即等保 2.0）将技术要求架构重构为“一个中心，三重防御”。其中“一个中心”和“三重防御”分别指（ ）。",
			Options: []string{
				"A. 安全管理中心；安全物理环境、安全通信网络、安全区域边界",
				"B. 安全管理中心；安全通信网络、安全区域边界、安全计算环境",
				"C. 态势感知中心；安全接入网关、安全传输通道、安全数据存储",
				"D. 应急响应中心；防火墙防御、IPS防御、WAF防御",
			},
			Answer: "B",
			Explanation: "【考点精析：等保 2.0 技术架构】\n" +
				"等保 2.0 标准将技术层面的安全控制要求提炼为“一个中心，三重防御”：\n" +
				"1. **一个中心**：安全管理中心（集中管控系统管理、安全管理和审计管理）；\n" +
				"2. **三重防御**：安全通信网络（通信传输安全与架构）、安全区域边界（边界防护与隔离）、安全计算环境（主机、操作系统与应用数据安全）。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "【等保2.0扩展要求】在等保 2.0 标准体系中，针对云计算、移动互联、物联网、工业控制系统和大数据等新技术场景设立了“安全扩展要求”。在云计算安全扩展要求中，针对租户隔离的核心技术指标是（ ）。",
			Options: []string{
				"A. 云服务客户必须拥有云平台物理机房的出入审批权限",
				"B. 云服务商必须保证不同云服务客户虚拟网络之间的隔离与访问控制，避免虚拟机逃逸跨租户渗透",
				"C. 云计算环境内所有虚机流量必须明文镜像上报至公共互联网",
				"D. 租户虚机操作系统密码必须统一由云厂商运维中心统一托管",
			},
			Answer: "B",
			Explanation: "【考点精析：云计算安全扩展要求】\n" +
				"在云计算环境中，多租户共享底层物理资源。等保 2.0 云计算扩展要求重点关注多租户隔离机制、虚机镜像保密性与完整性、虚拟机逃逸防护以及不同安全等级虚机间的逻辑隔离控制。",
			Difficulty: 2,
		},

		// === 2. IPv6 过渡技术 (双栈 / 隧道 / 转换) ===
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "【IPv6过渡技术】在 IPv4 向 IPv6 平滑演进的过渡技术中，NAT64 与 DNS64 联合部署方案主要用于解决（ ）场景下的互通问题。",
			Options: []string{
				"A. 仅支持 IPv6 的客户端终端主动访问纯 IPv4 的互联网服务器",
				"B. 仅支持 IPv4 的客户端终端跨越 IPv6 骨干网互访",
				"C. 两个孤立的 IPv6 局域网通过 IPv4 隧道实现二层透传",
				"D. IPv6 路由器之间自动协商 OSPFv3 邻居关系",
			},
			Answer: "A",
			Explanation: "【考点精析：NAT64 / DNS64 协同机制】\n" +
				"1. **DNS64**：当纯 IPv6 终端发起 AAAA 记录查询时，若权威 DNS 仅有 IPv4 A 记录，DNS64 合成一个带有特定前缀（如 64:ff9b::/96）的假 AAAA 记录返回给客户端；\n" +
				"2. **NAT64**：IPv6 客户端向该合成 IPv6 地址发包，经过 NAT64 网关时转换为对应 IPv4 地址，实现纯 IPv6 终端访问纯 IPv4 服务器。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "【IPv6过渡技术】关于 ISATAP（Intra-Site Automatic Tunnel Addressing Protocol）站内自动隧道技术的叙述中，正确的是（ ）。",
			Options: []string{
				"A. ISATAP 主要用于跨越全球 IPv4 互联网连接分布在不同城市的 IPv6 站点",
				"B. ISATAP 属于站内（Intra-Site）自动隧道技术，其 IPv6 接口标识符中直接嵌入了节点的 32 位 IPv4 地址（格式为 0:5efe:x.x.x.x）",
				"C. ISATAP 隧道通信必须由网络管理员在两端静态配置对端公网 IP",
				"D. ISATAP 仅支持 Linux 节点，不支持 Windows 客户端接入",
			},
			Answer: "B",
			Explanation: "【考点精析：ISATAP 隧道原理】\n" +
				"ISATAP 是典型的主机到路由器、主机到主机的站内自动隧道技术。其接口 ID 的前 32 位为 `0000:5efe`，后 32 位为节点自身的 IPv4 地址，无需人工配置隧道两端对端映射即可根据目的地址自动解封装。",
			Difficulty: 3,
		},

		// === 3. 无线局域网 WLAN 集中式架构 (AC + Fit AP) ===
		{
			Subject: "软考网络工程师",
			Domain:  "局域网与城域网",
			Type:    "single",
			Title:   "【WLAN 集中式控制】在企业无线局域网“AC + Fit AP（无线控制器 + 瘦 AP）”集中管理架构中，AC 与 AP 之间用于传输控制信令与用户数据报文的标准隧道协议是（ ）。",
			Options: []string{
				"A. CAPWAP 协议（基于 UDP 封装）",
				"B. GRE 协议（基于 IP 协议号 47 封装）",
				"C. IPsec 协议（基于 ESP/AH 封装）",
				"D. PPTP 协议（基于 TCP 1723 封装）",
			},
			Answer: "A",
			Explanation: "【考点精析：CAPWAP 协议】\n" +
				"CAPWAP（Control and Provisioning of Wireless Access Points）协议是企业 WLAN 集中管控的工业标准：\n" +
				"1. **控制通道（Control Channel）**：采用 UDP 5246 端口，使用 DTLS 加密传输 AP 配置下发与状态监控；\n" +
				"2. **数据通道（Data Channel）**：采用 UDP 5247 端口，负责在集中转发模式下封装传输无线终端的用户数据帧。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "局域网与城域网",
			Type:    "single",
			Title:   "【WLAN 转发模式辨析】在企业 WLAN 网络规划中，当 AP 采用“直接转发（本地转发）”模式而非“隧道转发（集中转发）”模式时，其主要优势是（ ）。",
			Options: []string{
				"A. 所有终端用户的数据流量不再经过 CAPWAP 隧道绕行 AC，有效分流流量并减轻 AC 的吞吐负载",
				"B. AC 发生故障停机后终端无线信号会立即彻底中断",
				"C. 汇聚交换机不需要为不同 SSID 配置 Trunk 和 VLAN",
				"D. 数据帧必须进行两层 DTLS 额外加密，安全性最高",
			},
			Answer: "A",
			Explanation: "【考点精析：WLAN 本地转发 vs 集中转发】\n" +
				"1. **集中转发（隧道转发）**：AP 将所有终端流量封装在 CAPWAP 数据隧道中统一发送给 AC 解封装，AC 成为流量集中汇聚点，容易产生带宽瓶颈；\n" +
				"2. **本地转发（直接转发）**：业务数据报文直接在 AP 本地交换到接入交换机，AC 仅负责下发控制信令，大幅减轻 AC 的性能负担。",
			Difficulty: 2,
		},

		// === 4. SDN & VxLAN 大二层技术 ===
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "【VxLAN 大二层网络】在基于 VxLAN（Virtual eXtensible Local Area Network）的数据中心网络中，负责将传统以太网二层帧封装进外层 UDP 报文并在 IP 骨干网传输的网络功能实体被称为（ ）。",
			Options: []string{
				"A. VTEP（VxLAN Tunnel End Point，隧道端点）",
				"B. NAT 网关",
				"C. DHCP 中继代理",
				"D. BGP 路由反射器（RR）",
			},
			Answer: "A",
			Explanation: "【考点精析：VxLAN 核心组件 VTEP】\n" +
				"VTEP（VxLAN 隧道端点）负责对虚拟机发送的原始二层帧进行封装与解封装：进入 Underlay 网络时打上 VxLAN 报头、UDP 外层头和 IP 头；出 Underlay 网络时剥除外层报头，将原始以太网帧送达目的终端。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "【VxLAN 规格参数】VxLAN 协议设计的 24 位网络标识符 VNI（VxLAN Network Identifier），相较于传统 802.1Q 12 位 VLAN ID，最大的扩展优势在于（ ）。",
			Options: []string{
				"A. 支持最大 16,777,216（约 1600 万）个隔离逻辑网络，彻底打破传统 VLAN 最多 4096 个的上限瓶颈",
				"B. 将以太网帧的最大传输单元 MTU 永久锁定在 512 字节",
				"C. 强制关闭整个数据中心物理交换机的 IP 路由功能",
				"D. 只能在单台物理服务器内部生效，禁止跨交换机通信",
			},
			Answer: "A",
			Explanation: "【考点精析：VNI 与传统 VLAN 对比】\n" +
				"传统 VLAN ID 只有 12 位（4096 个），在海量租户的多租户公有云数据中心中远远不够。VxLAN 采用 24 位 VNI，支持多达 $2^{24} = 16777216$ 个逻辑子网隔离，满足超大规模多租户需求。",
			Difficulty: 2,
		},

		// === 5. 零信任网络架构 (Zero Trust Architecture) ===
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "【零信任架构（ZTA）】NIST SP 800-207 规范定义的“零信任网络架构”（Zero Trust Architecture）打破了传统“内网安全、外网危险”的静态边界模型。关于零信任核心原则的叙述中，错误的是（ ）。",
			Options: []string{
				"A. 默认情况下，网络内部和外部的所有主体（用户与设备）均不可信",
				"B. 只要客户端成功通过一次初始密码认证，后续在内网访问所有核心数据库均享有无限制免密特权",
				"C. 访问权限授予严格遵循最小特权原则，基于动态上下文（设备健康状态、时间、位置等）持续度量",
				"D. 对所有的通信连接均必须进行加密保护，不论通信是否发生在公司内部局域网",
			},
			Answer: "B",
			Explanation: "【考点精析：零信任核心理念】\n" +
				"零信任的核心信条是“持续验证，永不信任”（Never Trust, Always Verify）。一次认证终生免密的做法正是传统边界防御的最大漏洞，零信任要求在每次会话中持续动态评估主体与设备信任等级。",
			Difficulty: 2,
		},

		// === 6. 华为 VRP 路由器交换机实操考题 ===
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "【华为 VRP 实操】某企业网络中两台核心交换机 SwitchA 和 SwitchB 部署了 VRRP 虚拟路由冗余协议，共同虚拟出网关 IP 192.168.10.1。要求 SwitchA 作为主网关（Master），SwitchB 作为备份网关（Backup）。在 SwitchA 的 Vlanif10 接口下配置的命令中，正确的是（ ）。",
			Options: []string{
				"A. vrrp vrid 1 virtual-ip 192.168.10.1 和 vrrp vrid 1 priority 120",
				"B. vrrp vrid 1 virtual-ip 192.168.10.1 和 vrrp vrid 1 priority 80",
				"C. standby 1 ip 192.168.10.1 和 standby 1 priority 120",
				"D. hsrp vrid 1 ip 192.168.10.1 和 hsrp vrid 1 priority 120",
			},
			Answer: "A",
			Explanation: "【考点精析：华为 VRP VRRP 配置】\n" +
				"1. 华为 VRP 中 VRRP 默认优先级为 100；\n" +
				"2. 要求 SwitchA 成为 Master，其优先级应高于 100（配置 `vrrp vrid 1 priority 120`）；SwitchB 保持默认 100 即可；\n" +
				"3. 选项 C 是 Cisco HSRP 命令语法，选项 D 是伪命令。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "【华为 VRP 路由选路】在华为路由器上配置静态路由时，若配置了两条到达同一目的网段 10.1.1.0/24 的静态路由：\n`ip route-static 10.1.1.0 24 192.168.1.1`\n`ip route-static 10.1.1.0 24 192.168.2.1 preference 100`\n关于这两条路由在路由表中生效状态的描述中，正确的是（ ）。",
			Options: []string{
				"A. 仅下一跳为 192.168.1.1 的路由会被优选写入活动路由表，下一跳为 192.168.2.1 的路由作为浮动备份",
				"B. 两条路由会形成等价负载分担（ECMP），流量均匀发往两个下一跳",
				"C. 仅下一跳为 192.168.2.1 的路由生效，因为其 preference 值 100 大于默认值",
				"D. 系统报错，禁止对同一目的网段配置不同的优先级",
			},
			Answer: "A",
			Explanation: "【考点精析：华为静态路由优先级与浮动路由】\n" +
				"1. 华为 VRP 静态路由的默认优先级（Preference）为 60；\n" +
				"2. 路由选路规则中，**优先级数值越小越优**；第一条路由优先级为默认值 60，第二条显式指定为 100；\n" +
				"3. 故系统优选优先级 60 的路由写入活动路由表；优先级 100 的路由作为浮动静态路由（Floating Static Route）备份待命。",
			Difficulty: 3,
		},

		// === 7. 下午案例大题 (case_fill 实操) ===
		{
			Subject: "软考网络工程师",
			Domain:  "下午案例大题实战",
			Type:    "case_fill",
			Title:   "【下午案例分析试题·华为交换机聚合与链路配置】\n" +
				"某公司网络拓扑如图所示，核心交换机 SwitchA 与汇聚交换机 SwitchB 之间通过两根物理光纤互联。为提升链路带宽并实现链路冗余备份，网络工程师决定将两个 GigabitEthernet 物理端口（GE 0/0/1 和 GE 0/0/2）捆绑为一个逻辑聚合链路 Eth-Trunk 1，并配置为 Trunk 链路，放行 VLAN 10 与 VLAN 20。\n\n" +
				"请补全 SwitchA 上的配置脚本空缺处命令：\n" +
				"```text\n" +
				"<SwitchA> system-view\n" +
				"[SwitchA] ( 1 )\n" +
				"[SwitchA-Eth-Trunk1] mode lacp\n" +
				"[SwitchA-Eth-Trunk1] ( 2 )\n" +
				"[SwitchA-Eth-Trunk1] ( 3 )\n" +
				"[SwitchA-Eth-Trunk1] quit\n" +
				"[SwitchA] interface GigabitEthernet 0/0/1\n" +
				"[SwitchA-GigabitEthernet0/0/1] ( 4 )\n" +
				"[SwitchA-GigabitEthernet0/0/1] quit\n" +
				"```",
			Options: []string{
				"空(1) 创建并进入Eth-Trunk 1接口视图命令",
				"空(2) 设置聚合链路类型为 Trunk 命令",
				"空(3) 允许 VLAN 10 和 VLAN 20 通过 Trunk 命令",
				"空(4) 将物理接口加入 Eth-Trunk 1 命令",
			},
			Answer: "[\"interface Eth-Trunk 1 | int eth-trunk 1\", \"port link-type trunk | port link-t trunk\", \"port trunk allow-pass vlan 10 20 | port trunk allow vlan 10 20\", \"eth-trunk 1\"]",
			Explanation: "【下午案例考点剖析】：\n" +
				"1. 空(1)：创建并进入链路聚合组逻辑视图命令为 `interface Eth-Trunk 1`（缩写 `int eth-trunk 1`）；\n" +
				"2. 空(2)：配置逻辑聚合链路类型为 Trunk：`port link-type trunk`；\n" +
				"3. 空(3)：放行指定 VLAN：`port trunk allow-pass vlan 10 20`；\n" +
				"4. 空(4)：在物理成员接口视图下，将其捆绑加入逻辑聚合组：`eth-trunk 1`。",
			Difficulty: 3,
		},
	}
}
