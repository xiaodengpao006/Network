package database

import (
	"crypto/sha256"
	"database/sql"
	"embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log"

	"rk-quiz/internal/models"
)

//go:embed papers/real_exam.json
var embeddedRealExamJSON []byte

//go:embed papers/afternoon_cases.json
var EmbeddedAfternoonCasesJSON []byte

// 题库增补：papers/extra_*.json，每个文件是一个 SeedItem 数组，按文件名顺序加载
//
//go:embed papers/extra_*.json
var extraPapersFS embed.FS

// loadExtraSeeds 读取全部增补题库文件；单个文件解析失败只记录日志，不影响其余文件与启动。
func loadExtraSeeds() ([]SeedItem, error) {
	entries, err := extraPapersFS.ReadDir("papers")
	if err != nil {
		return nil, err
	}
	var all []SeedItem
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		data, err := extraPapersFS.ReadFile("papers/" + e.Name())
		if err != nil {
			log.Printf("[SEED WARNING] 读取增补题库 %s 失败: %v", e.Name(), err)
			continue
		}
		var items []SeedItem
		if err := json.Unmarshal(data, &items); err != nil {
			log.Printf("[SEED WARNING] 增补题库 %s 解析失败: %v", e.Name(), err)
			continue
		}
		all = append(all, items...)
	}
	return all, nil
}

type SeedItem struct {
	Subject       string
	Domain        string
	Type          string
	Title         string
	Options       []string
	Answer        string
	Explanation   string
	Difficulty    int
	WordPhonetic  string
	WordAudioText string
}

func SeedQuestionsIfEmpty(db *sql.DB) error {
	seeds := []SeedItem{
		// === 软考网络工程师：计算机网络基础 ===
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在 TCP/IP 体系结构中，TCP 协议在建立连接时需要经过“三次握手”，第二次握手由服务端发送给客户端的报文中，SYN 和 ACK 标志位的取值分别为（ ）。",
			Options: []string{"A. SYN=1, ACK=0", "B. SYN=1, ACK=1", "C. SYN=0, ACK=1", "D. SYN=0, ACK=0"},
			Answer:  "B",
			Explanation: "【考点：TCP 三次握手过程】\n" +
				"1. 第一次握手：客户端向服务端发送连接请求报文段，首部中同步位 SYN=1，序号 seq=x，ACK=0；\n" +
				"2. 第二次握手：服务端收到请求后，若同意连接，向客户端发送确认报文段，此时 SYN=1，ACK=1，确认号 ack=x+1，服务端初始序号 seq=y；\n" +
				"3. 第三次握手：客户端收到服务端的确认后，向服务端给出确认，SYN=0，ACK=1，ack=y+1，seq=x+1。\n" +
				"故第二次握手报文中 SYN=1, ACK=1，正确答案选 B。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "某主机的 IP 地址为 192.168.10.130，子网掩码为 255.255.255.192，则该主机所在子网的网络地址和该子网内可分配的最大可用主机地址分别为（ ）。",
			Options: []string{
				"A. 192.168.10.128 和 192.168.10.190",
				"B. 192.168.10.128 和 192.168.10.191",
				"C. 192.168.10.0 和 192.168.10.62",
				"D. 192.168.10.64 和 192.168.10.126",
			},
			Answer: "A",
			Explanation: "【考点：IPv4 子网划分与有效地址计算】\n" +
				"1. 子网掩码 255.255.255.192 即 /26 掩码（192 = 11000000_2），块大小（Block Size）为 256 - 192 = 64；\n" +
				"2. 第四个字节的子网划分段为：0~63、64~127、128~191、192~255；\n" +
				"3. 目标主机 IP 192.168.10.130 落在 128~191 区间，因此网络地址为 192.168.10.128，广播地址为 192.168.10.191；\n" +
				"4. 有效主机地址范围是 192.168.10.129 ~ 192.168.10.190，最大可用主机地址为 192.168.10.190。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在标准以太网数据链路层传输中，数据帧的最小长度和最大传输单元（MTU）通常为（ ）。",
			Options: []string{
				"A. 46 字节，1500 字节",
				"B. 64 字节，1500 字节",
				"C. 64 字节，1518 字节",
				"D. 54 字节，1480 字节",
			},
			Answer: "B",
			Explanation: "【考点：以太网帧结构与 CSMA/CD 碰撞检测】\n" +
				"1. 以太网标准为了确保在发生冲突时碰撞信号能够及时被发送方检测到（争用期），规定了以太网帧最小长度为 64 字节（包含 6 字节目的MAC + 6 字节源MAC + 2 字节类型 + 46 字节数据载荷 + 4 字节FCS）；\n" +
				"2. MTU（Maximum Transmission Unit）指网络层在数据链路层能传输的最大数据包大小，标准以太网默认 MTU = 1500 字节。\n" +
				"故正确答案选 B。",
			Difficulty: 2,
		},

		// === 软考网络工程师：路由与交换（OSPF/BGP/VLAN） ===
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在 OSPF 协议广播型多路访问网络（Broadcast）中，DR 和 BDR 的选举规则是首先比较（ ），若相同再比较（ ）。",
			Options: []string{
				"A. 路由优先级（Priority），Router ID（越大越优先）",
				"B. Router ID（越小越优先），路由优先级（Priority）",
				"C. 接口 MAC 地址，接口 IP 地址",
				"D. 区域号（Area ID），Hello 间隔时间",
			},
			Answer: "A",
			Explanation: "【考点：OSPF 协议 DR/BDR 选举机制】\n" +
				"1. 在广播和 NBMA 网络中，OSPF 会选举一个指定路由器（DR）和一个备份指定路由器（BDR）以减少邻接关系数量（从 n*(n-1)/2 降至 2n-3）；\n" +
				"2. 选举优先级机制：\n" +
				"   - 首先比较接口配置的 Priority 优先级（范围 0~255，默认为 1），值越大越优先；优先级为 0 表示放弃选举；\n" +
				"   - 若 Priority 相同，则比较各路由器的 Router ID，Router ID 越大者优先；\n" +
				"3. DR 具有非抢占性，一旦选出即使有更高优先级的路由器加入也不会立即重新选举。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "BGP 路由协议在进行最佳路由选择时，若前面的 Preferred-Value 和 Local_Preference 属性均相同，接下来的比较顺序第一步是（ ）。",
			Options: []string{
				"A. 比较 AS_Path 长度，越短越优",
				"B. 比较 MED 属性，越小越优",
				"C. 比较 Origin 属性（IGP > EGP > Incomplete）",
				"D. 比较下一跳路由器的 Router ID",
			},
			Answer: "A",
			Explanation: "【考点：BGP 选路十三条黄金准则（软考必考）】\n" +
				"BGP 选路核心口诀：\n" +
				"1. 优选 Preferred-Value 最大的路由（华为特有私有属性，本地有效）；\n" +
				"2. 优选 Local_Preference 最大的路由（AS 内部传递）；\n" +
				"3. 优选手动聚合 > 自动聚合 > network > import > 从对等体学到的路由；\n" +
				"4. 优选 AS_Path 属性最短的路由；\n" +
				"5. 优选 Origin 属性最优的（IGP > EGP > Incomplete）；\n" +
				"6. 优选 MED（Multi-Exit Discriminator）最小的路由；\n" +
				"7. 优选 EBGP 路由大于 IBGP 路由。\n" +
				"题干指出 Preferred-Value 和 Local_Preference 相同，且排除聚合路由后，首先比较的是 AS_Path 长度，越短越优。故正确答案选 A。",
			Difficulty: 4,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "根据 IEEE 802.1Q 标准，VLAN Tag（标签）由 TPID 和 TCI 两部分组成，其总长度为（ ）字节，其中用于标识 VLAN ID 的字段长度为（ ）位。",
			Options: []string{
				"A. 4 字节，12 位",
				"B. 2 字节，16 位",
				"C. 4 字节，16 位",
				"D. 8 字节，12 位",
			},
			Answer: "A",
			Explanation: "【考点：IEEE 802.1Q 帧格式】\n" +
				"1. 802.1Q 标签直接插入在以太网源 MAC 地址与类型/长度字段之间，总长固定为 4 个字节（32 位）；\n" +
				"2. 前 2 字节为 TPID（Tag Protocol Identifier，固定为 0x8100）；\n" +
				"3. 后 2 字节（16 位）为 TCI，包括：\n" +
				"   - Priority（3 位，用于 QoS 802.1p 优先级，0~7）；\n" +
				"   - CFI/DEI（1 位，规范格式指示符）；\n" +
				"   - VID（12 位，VLAN Identifier，取值范围 0~4095，其中 0 和 4095 保留，有效为 1~4094）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},

		// === 软考网络工程师：华为VRP配置命令 ===
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "在华为交换机 VRP 命令行中，若希望将接口 GigabitEthernet 0/0/1 配置为连接交换机之间的汇聚链路，并放行 VLAN 10 和 VLAN 20，正确的配置命令组合是（ ）。",
			Options: []string{
				"A.\n[Huawei-GigabitEthernet0/0/1] port link-type trunk\n[Huawei-GigabitEthernet0/0/1] port trunk allow-pass vlan 10 20",
				"B.\n[Huawei-GigabitEthernet0/0/1] port link-type access\n[Huawei-GigabitEthernet0/0/1] port default vlan 10 20",
				"C.\n[Huawei-GigabitEthernet0/0/1] port link-type hybrid\n[Huawei-GigabitEthernet0/0/1] port trunk permit vlan 10 20",
				"D.\n[Huawei-GigabitEthernet0/0/1] encapsulation dot1q 10 20",
			},
			Answer: "A",
			Explanation: "【考点：华为交换机 Trunk 接口典型配置】\n" +
				"在华为 VRP 操作系统中：\n" +
				"1. 进入接口视图后，使用 `port link-type trunk` 设置端口类型为 Trunk；\n" +
				"2. 使用 `port trunk allow-pass vlan 10 20` 放行指定的 VLAN 列表；\n" +
				"3. 选项 B 的 access 只能属于单一 VLAN（`port default vlan 10`）；选项 D 是 Cisco 路由子接口命令。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "在华为路由器上配置一条到达网段 10.1.0.0/16 的浮动静态路由，下一跳为 192.168.1.1，要求其仅在主路由失效时生效（主静态路由默认优先级为 60），则配置命令应为（ ）。",
			Options: []string{
				"A. ip route-static 10.1.0.0 255.255.0.0 192.168.1.1 preference 100",
				"B. ip route-static 10.1.0.0 255.255.0.0 192.168.1.1 preference 30",
				"C. ip route-static 10.1.0.0 255.255.0.0 192.168.1.1 metric 100",
				"D. route add 10.1.0.0 mask 255.255.0.0 192.168.1.1",
			},
			Answer: "A",
			Explanation: "【考点：华为路由优先级与浮动静态路由】\n" +
				"1. 华为 VRP 中静态路由默认协议优先级（Preference）为 60（数值越小，优先级越高）；\n" +
				"2. 浮动静态路由（备份路由）的原理是：将其优先级配置为一个大于主路由的值（例如 100）；\n" +
				"3. 平时主路由（60）优于浮动路由，浮动路由不会进入路由表；当主链路中断时，浮动路由自动进入路由表起效；\n" +
				"4. 若配置为 preference 30 则其优先级高于主路由，将变成主路由。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},

		// === 软考网络工程师：网络安全 ===
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "在 IPsec VPN 体系中，ESP（Encapsulating Security Payload）协议与 AH（Authentication Header）协议相比，最主要的区别在于 ESP 提供了（ ）。",
			Options: []string{
				"A. 数据加密机密性保护",
				"B. 数据完整性校验",
				"C. 防重放攻击保护",
				"D. 身份来源认证",
			},
			Answer: "A",
			Explanation: "【考点：IPsec 协议栈 AH 与 ESP 对比】\n" +
				"1. AH（IP协议号 51）：提供数据源认证、数据完整性校验和防重放保护，但**不提供任何数据加密（不具备机密性）**；\n" +
				"2. ESP（IP协议号 50）：不仅提供数据源认证、完整性校验、防重放保护，最核心的特性是提供了**数据载荷的加密保密（Confidentiality）**；\n" +
				"3. 另外在穿透 NAT 时，AH 检验整个 IP 头导致与 NAT 冲突，而 ESP 结合 NAT-T（UDP 4500）可顺利穿越。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},

		// === 英语专项：核心高频词汇 ===
		{
			Subject:       "英语专项",
			Domain:        "核心高频词汇",
			Type:          "single",
			Title:         "In computer networking, the actual amount of data successfully transmitted over a communication channel in a given time period is referred to as ( ).",
			Options:       []string{"A. Latency", "B. Bandwidth", "C. Throughput", "D. Jitter"},
			Answer:        "C",
			Explanation:   "【考点解析】\n" +
				"- Throughput [ˈθruːpʊt]：吞吐量。指在单位时间内网络或通信信道实际成功传输的数据量。\n" +
				"- Bandwidth [ˈbændwɪdθ]：带宽，表示信道理论上的最大传输能力；\n" +
				"- Latency [ˈleɪtnsi]：延迟，指数据从一端到另一端所需的时间；\n" +
				"- Jitter [ˈdʒɪtər]：抖动，指延迟的波动范围。\n" +
				"故本题正确答案为 C。",
			Difficulty:    2,
			WordPhonetic:  "/ˈθruːpʊt/",
			WordAudioText: "Throughput is the actual amount of data successfully transmitted over a network.",
		},
		{
			Subject:       "英语专项",
			Domain:        "核心高频词汇",
			Type:          "spell",
			Title:         "Please spell the word according to phonetic: [/rɪˈdʌndənsi/] (n. 冗余、冗余备份)",
			Options:       []string{},
			Answer:        "redundancy",
			Explanation:   "【单词拼写解析】\n" +
				"redundancy (名词)：冗余，冗余机制。\n" +
				"例句：Network redundancy ensures high availability in case of hardware failures. (网络冗余确保在硬件故障时的高可用性。)",
			Difficulty:    3,
			WordPhonetic:  "/rɪˈdʌndənsi/",
			WordAudioText: "redundancy",
		},
		{
			Subject:       "英语专项",
			Domain:        "核心高频词汇",
			Type:          "spell",
			Title:         "Please spell the word according to phonetic: [/kənˈvɜːdʒəns/] (n. 收敛，网络路由收敛)",
			Options:       []string{},
			Answer:        "convergence",
			Explanation:   "【单词拼写解析】\n" +
				"convergence (名词)：收敛。\n" +
				"在路由协议中，Network Convergence 指拓扑变更后所有路由器的路由表达到一致稳定状态所需的过程或时间。",
			Difficulty:    3,
			WordPhonetic:  "/kənˈvɜːdʒəns/",
			WordAudioText: "convergence",
		},
		{
			Subject:       "英语专项",
			Domain:        "长难句语法",
			Type:          "single",
			Title:         "Read the sentence and choose the closest meaning:\n\n\"The Border Gateway Protocol (BGP), which constitutes the fundamental routing mechanism of the Internet, relies on path vectors to prevent routing loops that might otherwise degrade overall network resilience.\"",
			Options: []string{
				"A. BGP uses link states to speed up packet forwarding across autonomous systems.",
				"B. BGP uses path-vector information to avoid loops and safeguard network stability.",
				"C. BGP relies on hop counts, making it prone to routing loops during link failures.",
				"D. BGP degrades network resilience because its path vectors consume too much bandwidth.",
			},
			Answer: "B",
			Explanation: "【长难句结构拆解与主干分析】\n" +
				"1. 主句主干：The Border Gateway Protocol (BGP) relies on path vectors to prevent routing loops...\n" +
				"2. 非限制性定语从句：, which constitutes the fundamental routing mechanism of the Internet, (修饰 BGP 是互联网的基础路由机制)；\n" +
				"3. 定语从句：that might otherwise degrade overall network resilience (修饰 routing loops，若有环路会破坏整个网络的弹性与稳定性)。\n" +
				"整句译为：“构成互联网核心路由机制的边界网关协议（BGP）依赖路径向量来防止路由环路，否则这些环路可能会降低整个网络的韧性。”\n" +
				"故最佳对应选项是 B。",
			Difficulty:    4,
			WordPhonetic:  "/rɪˈzɪliəns/",
			WordAudioText: "The Border Gateway Protocol relies on path vectors to prevent routing loops.",
		},
		{
			Subject:       "英语专项",
			Domain:        "固定搭配与介词",
			Type:          "single",
			Title:         "To ensure seamless transmission, the newly deployed edge gateway must be strictly compliant ( ) IEEE 802.11ax standards.",
			Options:       []string{"A. with", "B. to", "C. on", "D. for"},
			Answer:        "A",
			Explanation:   "【考点：固定搭配】\n" +
				"be compliant with ... 是技术英语和官方规范中的最高频固定搭配，意为“符合……标准 / 遵从……”。\n" +
				"相关同义搭配：in accordance with, in compliance with。\n" +
				"故正确介词选 A (with)。",
			Difficulty:    2,
			WordPhonetic:  "/kəmˈplaɪənt/",
			WordAudioText: "compliant with",
		},

		// === 信息安全工程师（明年下半年目标）：密码学基础与应用 ===
		{
			Subject: "信息安全工程师",
			Domain:  "密码学基础与应用",
			Type:    "single",
			Title:   "我国国家密码管理局发布的商用密码算法标准中，SM2 算法、SM3 算法和 SM4 算法分别属于（ ）。",
			Options: []string{
				"A. 非对称加密算法、密码杂凑（哈希）算法、分组对称加密算法",
				"B. 分组对称加密算法、非对称加密算法、序列密码算法",
				"C. 序列密码算法、数字签名算法、公钥加密算法",
				"D. 散列算法、分组对称加密算法、非对称加密算法",
			},
			Answer: "A",
			Explanation: "【考点：国密算法体系（信息安全工程师核心必考）】\n" +
				"1. SM2：基于椭圆曲线密码学（ECC）的公钥非对称加密算法，用于数字签名、密钥协商和公钥加密，密钥长度 256 位，安全性等同或优于 RSA 2048；\n" +
				"2. SM3：密码杂凑（Hash）算法，输出长度固定为 256 位（32 字节），设计安全性高于 MD5 和 SHA-1，等同于 SHA-256；\n" +
				"3. SM4：无线局域网标准的分组对称密码算法，分组长度和密钥长度均为 128 位，用于数据加密保护；\n" +
				"4. SM9：基于标识密码学（IBC）的非对称算法。\n" +
				"故正确对应顺序为非对称、杂凑、对称，正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "信息安全工程师",
			Domain:  "密码学基础与应用",
			Type:    "single",
			Title:   "在基于公钥密码体制（PKI）的数字签名应用中，发送方 A 使用（ ）对消息摘要进行签名，接收方 B 使用（ ）来验证签名。",
			Options: []string{
				"A. 发送方 A 的私钥，发送方 A 的公钥",
				"B. 发送方 A 的公钥，发送方 A 的私钥",
				"C. 接收方 B 的公钥，接收方 B 的私钥",
				"D. 接收方 B 的私钥，发送方 A 的公钥",
			},
			Answer: "A",
			Explanation: "【考点：公钥密码体制加解密与数字签名原则（必考口诀）】\n" +
				"1. 公钥体系两大原则：\n" +
				"   - 【加密通信保密性】：公钥加密，私钥解密（任何人用接收方的公钥加密，唯有接收方的私钥才能解密）；\n" +
				"   - 【数字签名防抵赖】：私钥签名，公钥验签（发送方用自己的私钥对数据指纹进行加密生成签名，所有人都可以用发送方的公钥验证其真实性并防伪造抵赖）。\n" +
				"故签名必须用发送方自己的私钥，验签必须用发送方公开的公钥。正确答案选 A。",
			Difficulty: 2,
		},

		// === 信息安全工程师：系统与主机安全 ===
		{
			Subject: "信息安全工程师",
			Domain:  "系统与主机安全",
			Type:    "single",
			Title:   "在访问控制安全模型中，Bell-LaPadula（BLP）模型主要用于保障系统的机密性，其核心强制访问控制规则是（ ）。",
			Options: []string{
				"A. 向上读（Read Up），向下写（Write Down）",
				"B. 向下读（Read Down），向上写（Write Up）",
				"C. 向上读（Read Up），向上写（Write Up）",
				"D. 向下读（Read Down），向下写（Write Down）",
			},
			Answer: "B",
			Explanation: "【考点：BLP 机密性模型 vs Biba 完整性模型】\n" +
				"1. BLP 模型（保护机密性，防止涉密信息泄露）：\n" +
				"   - 简单安全特性（ss-property）：主体的密级必须大于等于客体密级才能读，即“无向上读”（No Read Up，只能向下读）；\n" +
				"   - 星号安全特性（*-property）：主体的密级必须小于等于客体密级才能写，即“无向下写”（No Write Down，只能向上写，防止高密级信息被写入低密级文件造成泄密）；\n" +
				"2. 对比 Biba 模型（保护完整性，防止低完整度污染高完整度）：规则正好相反，为“无向下读，无向上写”。\n" +
				"故 BLP 模型规则为“向下读，向上写”，选 B。",
			Difficulty: 4,
		},

		// === 信息安全工程师：应用与数据安全 ===
		{
			Subject: "信息安全工程师",
			Domain:  "应用与数据安全",
			Type:    "single",
			Title:   "针对 Web 应用程序中最常见的 SQL 注入攻击（SQL Injection），从研发架构根源上彻底防御的最有效手段是（ ）。",
			Options: []string{
				"A. 在前端 JavaScript 中对特殊字符进行转义",
				"B. 采用参数化查询（预编译语句 PreparedStatement）",
				"C. 在 Web 应用防火墙（WAF）中增加黑名单关键词过滤",
				"D. 将数据库存储引擎切换为 NoSQL 数据库",
			},
			Answer: "B",
			Explanation: "【考点：Web 漏洞攻防之 SQL 注入防御】\n" +
				"1. SQL 注入的本质是将不可信的用户输入拼接入 SQL 指令，导致数据库解释器把用户数据当做 SQL 语法执行；\n" +
				"2. 参数化预编译查询（Prepared Statement / Parameterized Queries）：在 SQL 编译阶段已经固定了语义语法树，用户输入的任何参数即使含有 `' OR 1=1 --` 也仅仅作为不可执行的纯文本参数绑定，无法改变 SQL 逻辑结构，是从代码根源彻底杜绝注入的根本方案；\n" +
				"3. 前端过滤极易被黑客绕过，WAF 黑名单存在未被覆盖的变异绕过可能。\n" +
				"故正确答案选 B。",
			Difficulty: 2,
		},

		// === 信息安全工程师：安全工程与等级保护 ===
		{
			Subject: "信息安全工程师",
			Domain:  "安全工程与等级保护",
			Type:    "single",
			Title:   "根据《网络安全法》及网络安全等级保护 2.0（GB/T 22239-2019）标准，国家对网络安全划分为五个等级。其中第三级（S3A3G3）的定级原则为（ ）。",
			Options: []string{
				"A. 一旦遭到破坏，对公民合法权益造成损害，但不危害国家安全",
				"B. 一旦遭到破坏，对公民合法权益造成严重损害，或对社会秩序和公共利益造成损害，但不危害国家安全",
				"C. 一旦遭到破坏，对社会秩序和公共利益造成严重损害，或者对国家安全造成损害",
				"D. 一旦遭到破坏，对国家安全造成特别严重损害",
			},
			Answer: "C",
			Explanation: "【考点：网络安全等级保护 2.0 定级标准（软考大题必考）】\n" +
				"等保定级五级矩阵（客体与损害程度）：\n" +
				"- 第一级（自主保护级）：损害公民、法人合法权益，不损害公共利益和国家安全；\n" +
				"- 第二级（指导保护级）：严重损害公民、法人合法权益，或损害公共利益，不危害国家安全；\n" +
				"- 第三级（监督保护级）：严重损害社会秩序和公共利益，或危害国家安全；\n" +
				"- 第四级（强制保护级）：特别严重损害社会秩序和公共利益，或严重危害国家安全；\n" +
				"- 第五级（专控保护级）：特别严重危害国家安全。\n" +
				"软考重要考点：三级系统是地市级及以上重要政企、核心业务系统的分水岭，实行“定级、备案、建设整改、等级测评、监督检查”全生命周期监督。故选 C。",
			Difficulty: 3,
		},

		// ==========================================
		// 新增：软考网络工程师 核心重难点真题题库
		// ==========================================
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "某企业分配到的 IP 地址段为 172.16.16.0/24 至 172.16.31.0/24，网络管理员若将其聚合为一个单一的最优超网（CIDR 无分类域间路由汇总），则汇总后的网络地址和子网掩码长度分别为（ ）。",
			Options: []string{
				"A. 172.16.16.0/20",
				"B. 172.16.16.0/19",
				"C. 172.16.0.0/20",
				"D. 172.16.16.0/21",
			},
			Answer: "A",
			Explanation: "【考点：CIDR 超网汇聚计算（软考必考送分题）】\n" +
				"1. 提取发生变化的第三个字节：从 16 到 31，共 16 个 /24 子网（31 - 16 + 1 = 16 = 2^4 个连续子网）；\n" +
				"2. 将十进制转为二进制观察共同前缀：\n" +
				"   - 16 = 0001 0000_2\n" +
				"   - 31 = 0001 1111_2\n" +
				"3. 可以看出前 4 位（0001）完全相同，后 4 位从 0000 到 1111 覆盖了所有组合；\n" +
				"4. 因此汇聚后的网络前缀长度为：前两字节（16位） + 第三字节相同的4位 = 20 位；\n" +
				"5. 汇聚网络基地址为 172.16.16.0/20。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在 IPv6 地址结构中，前缀为 `FE80::/10` 和 `FF00::/8` 的地址块分别属于（ ）。",
			Options: []string{
				"A. 链路本地单播地址（Link-Local），组播地址（Multicast）",
				"B. 全球单播地址（Global Unicast），任意播地址（Anycast）",
				"C. 唯一本地单播地址（ULA），广播地址（Broadcast）",
				"D. 环回测试地址（Loopback），链路本地单播地址",
			},
			Answer: "A",
			Explanation: "【考点：IPv6 地址前缀速记口诀】\n" +
				"1. `FE80::/10`：链路本地地址（Link-Local Address），仅在同一个二层链路/广播域内有效，用于自动配置、邻居发现等，路由器绝不转发；\n" +
				"2. `FF00::/8`：组播地址（Multicast Address），IPv6 彻底取消了广播（Broadcast），所有原本由广播承担的功能均由组播替代；\n" +
				"3. `FC00::/7`（或FD00）：唯一本地地址（ULA），相当于 IPv4 的私网地址（RFC 1918）；\n" +
				"4. `2000::/3`：全球单播地址（GUA），公网可路由地址；\n" +
				"5. `::1/128`：本地环回地址（相当于 IPv4 的 127.0.0.1）；\n" +
				"6. `::/128`：未指定地址（相当于 IPv4 的 0.0.0.0）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "TCP 拥塞控制算法主要由四个核心机制组成，当发送方连续收到 3 个重复的 ACK 确认时，TCP 将触发（ ）机制，直接将慢启动阈值 ssthresh 减半并进入（ ）阶段。",
			Options: []string{
				"A. 快重传，快恢复",
				"B. 慢启动，拥塞避免",
				"C. 超时重传，慢启动",
				"D. 流量控制，窗口收缩",
			},
			Answer: "A",
			Explanation: "【考点：TCP 拥塞控制四部曲（慢启动、拥塞避免、快重传、快恢复）】\n" +
				"1. 慢启动（Slow Start）：拥塞窗口 cwnd 从 1 开始指数级倍增（1->2->4->8），直到达到慢启动阈值 ssthresh；\n" +
				"2. 拥塞避免（Congestion Avoidance）：到达 ssthresh 后，cwnd 线性加 1 增长（加法增大）；\n" +
				"3. 快重传（Fast Retransmit）：当接收方收到乱序分段时立即发送冗余 ACK，发送方一旦连续收到 3 个相同的重复 ACK，便断定报文丢失，在重传计时器到期前立即重传该报文；\n" +
				"4. 快恢复（Fast Recovery）：配合快重传，此时并不回到 cwnd=1 的慢启动起点，而是将 ssthresh 减半，并设置 cwnd = ssthresh，随后进入拥塞避免的线性增长阶段（乘法减小）。\n" +
				"故选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在 OSPF 协议状态机中，直连的两台路由器从初始建立连接到形成邻接关系（Full）的过程中，开始通过 DBD 报文协商 Master/Slave 主从关系以及初始序列号的阶段处于（ ）状态。",
			Options: []string{
				"A. ExStart（预启动）",
				"B. Init（初始化）",
				"C. Exchange（交换）",
				"D. Loading（加载）",
			},
			Answer: "A",
			Explanation: "【考点：OSPF 七大邻居状态机流转顺序（高频必考）】\n" +
				"1. Down：未收到任何 OSPF 报文；\n" +
				"2. Init：收到了对端的 Hello 报文，但在 Hello 的邻居列表中还没看到自己的 Router ID；\n" +
				"3. 2-Way：收到的 Hello 报文中看到了自己的 Router ID，形成邻居关系（DR/BDR 在此阶段选举完成）；\n" +
				"4. ExStart（预启动）：开始发送空的 DBD 报文，协商 Master/Slave 主从地位（Router ID 大者为 Master）以及初始 DD 序列号；\n" +
				"5. Exchange（交换）：相互发送包含真实 LSA 头部摘要的 DBD 报文；\n" +
				"6. Loading（加载）：向对端发送 LSR 请求缺失的完整 LSA，对端通过 LSU 回复，本地回复 LSAck；\n" +
				"7. Full：双方链路状态数据库（LSDB）完全同步，形成全邻接关系。\n" +
				"故协商主从发生在 ExStart 状态，选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在 OSPF 多区域架构中，Totally Stub（完全末梢区域）为了最大限度减少内部路由器的 LSDB 规模和路由表项，其区域内禁止泛洪的 LSA 类型包括（ ）。",
			Options: []string{
				"A. 3 类（网络汇总LSA）、4 类（ASBR汇总LSA）和 5 类（外部LSA）",
				"B. 仅 4 类和 5 类 LSA",
				"C. 仅 5 类 LSA",
				"D. 1 类、2 类和 3 类 LSA",
			},
			Answer: "A",
			Explanation: "【考点：OSPF 特殊区域 LSA 泛洪限制大汇总】\n" +
				"1. Stub 区域（末梢区域）：阻挡 4 类（ASBR Summary）和 5 类（AS External）LSA，允许 3 类（Network Summary）区域间路由，ABR 会自动下发一条 3 类默认路由；\n" +
				"2. Totally Stub 区域（完全末梢区域）：不仅阻挡 4 类和 5 类，连 3 类区域间路由也一律禁止进入，只由 ABR 自动注入一条 3 类的默认路由（0.0.0.0/0）指向骨干区域；\n" +
				"3. NSSA 区域：阻挡 4/5 类，但允许本区域引入外部路由，表现为 7 类 LSA，在 ABR 处转化为 5 类；\n" +
				"4. Totally NSSA 区域：在 NSSA 基础上阻挡 3 类路由。\n" +
				"故 Totally Stub 区域同时禁止 3、4、5 类 LSA，正确答案选 A。",
			Difficulty: 4,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在生成树协议标准演进中，IEEE 802.1w（RSTP）相比传统 802.1D（STP）实现了快速收敛。RSTP 将端口状态由原来的 5 种精简为了 3 种，分别为（ ）。",
			Options: []string{
				"A. Discarding（丢弃）、Learning（学习）、Forwarding（转发）",
				"B. Blocking（阻塞）、Listening（侦听）、Forwarding（转发）",
				"C. Disabled（禁用）、Listening（侦听）、Learning（学习）",
				"D. Backup（备份）、Alternate（替换）、Root（根端口）",
			},
			Answer: "A",
			Explanation: "【考点：STP 与 RSTP 端口状态映射对比】\n" +
				"1. 802.1D STP 的 5 种端口状态：Disabled（禁用）、Blocking（阻塞）、Listening（侦听）、Learning（学习）、Forwarding（转发）；\n" +
				"2. 802.1w RSTP 精炼合并为 3 种状态：\n" +
				"   - Discarding（丢弃）：合并了原来的 Disabled、Blocking 和 Listening，既不转发用户流量也不学习 MAC 地址；\n" +
				"   - Learning（学习）：不转发用户流量，但开始接收数据帧并学习 MAC 地址表；\n" +
				"   - Forwarding（转发）：正常转发用户流量并学习 MAC 地址；\n" +
				"选项 D 是 RSTP 的端口角色（Port Roles），而非端口状态（Port States）。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "在华为交换机配置 VRRP（虚拟路由冗余协议）网关备份组时，主交换机配置了虚拟 IP 192.168.1.254。为了让 Master 交换机在检测到上行出口接口 GigabitEthernet 0/0/1 发生物理断开时，自动降低自身优先级 30 以让 Backup 交换机迅速抢占为 Master，正确的配置命令是（ ）。",
			Options: []string{
				"A. vrrp vrid 1 track interface GigabitEthernet 0/0/1 reduced 30",
				"B. track vrrp vrid 1 interface GigabitEthernet 0/0/1 priority 30",
				"C. vrrp vrid 1 interface GigabitEthernet 0/0/1 down priority 30",
				"D. vrrp vrid 1 monitor GigabitEthernet 0/0/1 fallback 30",
			},
			Answer: "A",
			Explanation: "【考点：华为 VRRP 接口状态联动 Track 配置】\n" +
				"在华为 VRP 系统的下行接口（如 VLANIF 接口视图）下配置：\n" +
				"`vrrp vrid 1 track interface <接口名称> reduced <降低的优先级数值>`\n" +
				"例如主设备默认优先级为 120，备设备优先级为 100；当主设备上行口故障时，执行 reduced 30 后主设备优先级变为 90（小于 100），备设备检测到优先级低于自己后立即抢占为 Master，实现毫秒级网关主备倒换。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "在华为设备中配置 ACL 访问控制列表时，若要定义一条过滤规则，仅允许 10.1.1.0/24 网段的主机访问内网 Web 服务器 192.168.10.80 的 TCP 80 端口，应选择的 ACL 编号类型及对应的规则语法为（ ）。",
			Options: []string{
				"A. 高级 ACL（编号 3000~3999）：\nrule permit tcp source 10.1.1.0 0.0.0.255 destination 192.168.10.80 0 destination-port eq 80",
				"B. 基本 ACL（编号 2000~2999）：\nrule permit ip source 10.1.1.0 0.0.0.255 destination 192.168.10.80 0",
				"C. 高级 ACL（编号 3000~3999）：\nrule permit tcp source 10.1.1.0 255.255.255.0 destination 192.168.10.80 eq 80",
				"D. 二层 ACL（编号 4000~4999）：\nrule permit tcp source-mac any destination 192.168.10.80 80",
			},
			Answer: "A",
			Explanation: "【考点：华为 ACL 编号分类与通配符掩码（Wildcard Mask）配置】\n" +
				"1. ACL 编号规范：\n" +
				"   - 2000 ~ 2999：基本 ACL（仅能匹配源 IP 地址）；\n" +
				"   - 3000 ~ 3999：高级 ACL（可同时匹配源 IP、目的 IP、协议类型及源/目的四层端口号）；\n" +
				"   - 4000 ~ 4999：二层 ACL（匹配源/目的 MAC 地址、VLAN、以太帧类型）；\n" +
				"2. 通配符掩码规则：0 表示精确匹配，1 表示忽略。因此 10.1.1.0/24 对应的反掩码为 0.0.0.255；单个 IP 192.168.10.80 对应的反掩码为 0（或 0.0.0.0）；\n" +
				"3. 题目要求限制目的端口 TCP 80，必须使用高级 ACL（3000~3999）。\n" +
				"故正确配置选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "局域网与城域网",
			Type:    "single",
			Title:   "在企业局域网中部署 DHCP Snooping（DHCP 监听）功能，其主要目的是防御内网私设非法 DHCP 服务器造成的欺骗攻击。DHCP Snooping 的核心机制是将交换机连接合法 DHCP 服务器的端口配置为（ ），其他所有连接终端主机的端口配置为（ ）。",
			Options: []string{
				"A. 信任端口（Trust），非信任端口（Untrust）",
				"B. 镜像端口（Mirror），监控端口（Monitor）",
				"C. 汇聚端口（Trunk），访问端口（Access）",
				"D. 阻塞端口（Blocking），转发端口（Forwarding）",
			},
			Answer: "A",
			Explanation: "【考点：DHCP Snooping 防假冒 DHCP 服务器与绑定表】\n" +
				"1. 攻击原理：黑客在内网运行伪造的 DHCP 服务程序，比合法 DHCP 服务器更快响应客户端的 DHCP Discover 广播，向主机分配错误的网关和 DNS，实施中间人劫持；\n" +
				"2. 防御机制：\n" +
				"   - Trust（信任）端口：允许正常接收和转发 DHCP 服务器发出的 DHCP Offer、DHCP Ack 等应答报文；\n" +
				"   - Untrust（非信任）端口：只允许转发客户端发出的 DHCP 请求（Discover/Request），一旦从 Untrust 端口收到 DHCP Offer/Ack 应答报文，交换机立即将其丢弃，彻底封杀内网私设 DHCP 服务；\n" +
				"   - 此外，DHCP Snooping 会建立包含 MAC+IP+租期+VLAN+接口的绑定表，为后续防 ARP 欺骗（DAI）提供基准。\n" +
				"故正确选 A。",
			Difficulty: 2,
		},

		// ==========================================
		// 新增：信息安全工程师 核心重难点真题题库
		// ==========================================
		{
			Subject: "信息安全工程师",
			Domain:  "密码学基础与应用",
			Type:    "single",
			Title:   "在分组密码（Block Cipher，如 AES、SM4）的工作模式中，将明文直接分成固定长度的组分别独立用同一密钥加密，相同的明文块总是产生完全相同的密文块，因此不能隐藏明文数据模式特征的工作模式是（ ）。",
			Options: []string{
				"A. ECB（电子密码本模式）",
				"B. CBC（密文分组链接模式）",
				"C. CTR（计数器模式）",
				"D. OFB（输出反馈模式）",
			},
			Answer: "A",
			Explanation: "【考点：分组密码常见五种工作模式优缺点（高频考点）】\n" +
				"1. ECB（Electronic Codebook，电子密码本）：最简单的模式，各块独立加密。缺点是相同的明文块产生完全相同的密文块，无法抵御重放攻击且泄露数据统计规律（经典的 Linux 企鹅位图加密后依然能看出轮廓），安全级别最低，严禁用于长报文加密；\n" +
				"2. CBC（Cipher Block Chaining）：每一明文块在加密前先与前一块密文进行异或，引入了初始化向量 IV，具有良好的雪崩效应；\n" +
				"3. CTR（Counter，计数器模式）：将计数器递增后的值进行加密，再与明文异或，支持高效并行加解密，无填充开销，是现代 TLS/IPSec 的推荐模式。\n" +
				"故题目描述的是 ECB 模式，选 A。",
			Difficulty: 2,
		},
		{
			Subject: "信息安全工程师",
			Domain:  "密码学基础与应用",
			Type:    "single",
			Title:   "关于基于哈希的消息认证码（HMAC）与基于公钥的数字签名（Digital Signature）在安全特性上的对比，下列说法正确的是（ ）。",
			Options: []string{
				"A. HMAC 使用对称共享密钥，具备真实性和完整性保护，但无法提供不可抵赖性（抗抵赖性）",
				"B. HMAC 使用非对称密钥对，可以防止发送方事后抵赖",
				"C. 数字签名由于计算复杂度较低，通常直接用于对超大文件进行直接对称加密",
				"D. HMAC 与数字签名在防伪造和抗抵赖能力上完全等价",
			},
			Answer: "A",
			Explanation: "【考点：HMAC 认证码 vs 数字签名本源区别】\n" +
				"1. HMAC（Hash-based Message Authentication Code）：依赖发送方和接收方预先共享的同一把对称密钥进行哈希计算。由于通信双方都持有相同的密钥，接收方验证成功只能证明“拥有该密钥的人制作了此消息”，但无法向第三方仲裁机构证明究竟是发送方制作的还是接收方自己伪造的，因此**不具备不可抵赖性（Non-repudiation）**；\n" +
				"2. 数字签名（Digital Signature）：发送方使用仅有自己知晓的非对称私钥签名，任何拥有公钥的人只能验签而无法伪造签名，因此兼具完整性、真实性和**强抗抵赖性**。\n" +
				"故正确选项为 A。",
			Difficulty: 3,
		},
		{
			Subject: "信息安全工程师",
			Domain:  "系统与主机安全",
			Type:    "single",
			Title:   "在操作系统及二进制逆向安全中，现代操作系统广泛启用了 DEP（数据执行保护 / NX位）和 ASLR（地址空间布局随机化）机制。关于这两者的防御原理，下列阐述正确的是（ ）。",
			Options: []string{
				"A. DEP 将栈和堆等数据存储区标记为不可执行以阻止 Shellcode 运行；ASLR 将程序加载的栈、堆和共享库基地址随机化以增加攻击者预测地址的难度",
				"B. DEP 负责随机化函数调用指针，ASLR 负责对内存中的敏感数据进行高强度加密",
				"C. DEP 和 ASLR 均是在编译期插入金丝雀（Canary）检测函数返回地址是否被篡改",
				"D. 只要开启了 DEP，攻击者就无法通过 ROP（面向返回的编程）技术实施攻击",
			},
			Answer: "A",
			Explanation: "【考点：缓冲区溢出 Exploit 防御三大基石（Canary, DEP, ASLR）】\n" +
				"1. DEP（Data Execution Prevention / W^X / NX位）：将可写的内存段（如栈 Stack、堆 Heap）标记为不可执行（Non-Executable），如果 EIP/RIP 试图跳转到数据段执行 Shellcode 机器码，CPU 硬件直接抛出访问违规异常拦截；\n" +
				"2. ASLR（Address Space Layout Randomization）：每次程序启动运行时，动态随机分配栈、堆、动态链接库（libc 等）的加载基址，使得黑客无法预先硬编码固定函数地址；\n" +
				"3. 补充考点：ROP（Return-Oriented Programming）是攻击者利用现有代码段中的 gadget（以 ret 结尾的合法指令片段）拼接执行，正是用来绕过 DEP 的经典手段。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "信息安全工程师",
			Domain:  "系统与主机安全",
			Type:    "single",
			Title:   "在信息系统数据完整性保护模型中，Biba 模型与保护机密性的 BLP 模型相对偶。为了防止不可信的低完整度主体破坏或篡改高完整度客体的数据，Biba 模型严格遵循的强制访问控制规则是（ ）。",
			Options: []string{
				"A. 向上读（Read Up），向下写（Write Down）",
				"B. 向下读（Read Down），向上写（Write Up）",
				"C. 向上读（Read Up），向上写（Write Up）",
				"D. 只能平级读写",
			},
			Answer: "A",
			Explanation: "【考点：Biba 完整性模型 vs BLP 机密性模型记忆法（软考高频易混）】\n" +
				"1. BLP 模型保护【机密性】（防止泄密）：核心是“无向上读，无向下写（No Read Up, No Write Down）”，只能向下读、向上写；\n" +
				"2. Biba 模型保护【完整性】（防止污染）：\n" +
				"   - 简单完整性特性：主体不能向下读（No Read Down），只能向上读（高完整度主体不能读低完整度客体，防止低完整度垃圾数据污染高层）；\n" +
				"   - 星号完整性特性：主体不能向上写（No Write Up），只能向下写（低完整度主体不能修改高完整度客体，防止恶意篡改高层系统）；\n" +
				"综合表现为：向上读（Read Up），向下写（Write Down）。故选 A。",
			Difficulty: 4,
		},
		{
			Subject: "信息安全工程师",
			Domain:  "应用与数据安全",
			Type:    "single",
			Title:   "跨站请求伪造（CSRF）攻击能够成功的根本原因在于浏览器在向跨站目标发送 HTTP 请求时会自动携带目标站点的 Cookie 凭据。针对 CSRF 攻击，现代 Web 架构推荐的最有效防御措施是（ ）。",
			Options: []string{
				"A. 验证 HTTP Referer 请求来源、采用随机抗预测的 CSRF Token 校验，并将敏感 Cookie 属性设置为 SameSite=Lax/Strict",
				"B. 在客户端输入框禁止输入 `<script>` 标签",
				"C. 使用 HTTPS 加密传输替代 HTTP",
				"D. 使用 MD5 对数据库中的密码进行哈希加盐存储",
			},
			Answer: "A",
			Explanation: "【考点：CSRF 攻击原理与现代化纵深防御】\n" +
				"1. 攻击原理：用户在已登录目标银行 A 站的情况下，受诱导访问了黑客钓鱼 B 站，B 站脚本向 A 站转账接口发起跨域 POST 请求，浏览器自动附加了 A 站的会话 Cookie，导致恶意请求被 A 站当做用户本人的合法操作执行；\n" +
				"2. 防御核心体系：\n" +
				"   - CSRF Token：服务端下发一个与当前用户会话关联的高熵随机 Token，提交请求时必须放在自定义 Header 或表单隐藏域中提交，第三方网站无法跨域读取该 Token；\n" +
				"   - SameSite 属性：为 Cookie 设置 `SameSite=Strict` 或 `SameSite=Lax`，禁止浏览器在跨站点请求中自动携带 Cookie；\n" +
				"   - Referer / Origin 头核对来源；\n" +
				"选项 B 针对的是 XSS，选项 C HTTPS 不能防御 CSRF。\n" +
				"故正确选 A。",
			Difficulty: 2,
		},
		{
			Subject: "信息安全工程师",
			Domain:  "安全工程与等级保护",
			Type:    "single",
			Title:   "在业务连续性管理与灾难恢复（Disaster Recovery）规划中，衡量灾难发生时“系统允许承受的最大数据丢失量时间跨度”以及“系统从宕机中断到恢复运行对外提供服务所允许的最长时间”的两个指标分别称为（ ）。",
			Options: []string{
				"A. RPO（Recovery Point Objective，恢复点目标），RTO（Recovery Time Objective，恢复时间目标）",
				"B. RTO（恢复时间目标），RPO（恢复点目标）",
				"C. MTBF（平均故障间隔时间），MTTR（平均修复时间）",
				"D. SLA（服务等级协议），KPI（关键绩效指标）",
			},
			Answer: "A",
			Explanation: "【考点：容灾备份两大黄金指标（软考常考易颠倒题）】\n" +
				"1. RPO（Recovery Point Objective，恢复点目标）：指灾难发生后，系统能容忍的数据丢失量（以时间为单位衡量）。例如每天凌晨全备一次，若下午宕机，RPO = 最长丢失过去 24 小时的数据。RPO 越接近 0（如实时同步镜像），数据丢失越少；\n" +
				"2. RTO（Recovery Time Objective，恢复时间目标）：指业务停顿之后，系统必须被抢修恢复对外恢复服务的最长容忍时间。RTO 越短，业务中断时间越短，对高可用架构要求越高；\n" +
				"3. MTBF 是平均无故障时间，MTTR 是平均修复时间。\n" +
				"故题目顺序对应 RPO 和 RTO，选 A。",
			Difficulty: 2,
		},

		// ==========================================
		// 新增：英语专项 软考上午场 71~75 题真题填空风格
		// ==========================================
		{
			Subject:       "英语专项",
			Domain:        "历年真题英文专项",
			Type:          "single",
			Title:         "( ) is an interior gateway routing protocol (IGP) based on link-state technology, which calculates the shortest path tree to all known destinations using Dijkstra's SPF algorithm.",
			Options:       []string{"A. OSPF", "B. RIP", "C. BGP", "D. NAT"},
			Answer:        "A",
			Explanation:   "【官方历年真题精解】\n" +
				"题干译文：“（ ）是一种基于链路状态技术的内部网关路由协议（IGP），它使用 Dijkstra 最短路径优先（SPF）算法计算到所有已知目的地的最短路径树。”\n" +
				"- OSPF (Open Shortest Path First)：开放式最短路径优先，基于链路状态和 SPF 算法；\n" +
				"- RIP：基于距离矢量（Distance-Vector）算法（Bellman-Ford）；\n" +
				"- BGP：基于路径矢量（Path-Vector）的外部网关协议（EGP）；\n" +
				"- NAT：网络地址转换。\n" +
				"故正确答案选 A (OSPF)。",
			Difficulty:    2,
			WordPhonetic:  "/ˌoʊ es piː ˈef/",
			WordAudioText: "OSPF is an interior gateway routing protocol based on link state technology.",
		},
		{
			Subject:       "英语专项",
			Domain:        "历年真题英文专项",
			Type:          "single",
			Title:         "In network security, a ( ) is a dedicated hardware or software system deployed at network boundaries to monitor and filter incoming and outgoing packets according to predetermined security rules.",
			Options:       []string{"A. Firewall", "B. Repeater", "C. Hub", "D. Modem"},
			Answer:        "A",
			Explanation:   "【官方历年真题精解】\n" +
				"题干译文：“在网络安全中，（ ）是部署在网络边界的一种专用硬件或软件系统，根据预定的安全规则监控并过滤进出的数据包。”\n" +
				"- Firewall：防火墙，网络边界访问控制核心设备；\n" +
				"- Repeater：中继器，物理层信号放大器；\n" +
				"- Hub：集线器，物理层多端口中继；\n" +
				"- Modem：调制解调器，实现数字信号与模拟信号转换。\n" +
				"故正确答案选 A (Firewall)。",
			Difficulty:    1,
			WordPhonetic:  "/ˈfaɪərwɔːl/",
			WordAudioText: "A firewall is a dedicated system deployed at network boundaries.",
		},
		{
			Subject:       "英语专项",
			Domain:        "历年真题英文专项",
			Type:          "single",
			Title:         "In communication networks, ( ) represents the total time elapsed for a data packet to travel from its originating source node to its destination node across the intermediate links.",
			Options:       []string{"A. Latency", "B. Bandwidth", "C. Redundancy", "D. Parity"},
			Answer:        "A",
			Explanation:   "【官方历年真题精解】\n" +
				"题干译文：“在通信网络中，（ ）表示数据包跨越中间链路从源始发节点到达目的地节点所经历的总耗时。”\n" +
				"- Latency [ˈleɪtnsi]：时延/延迟，包含处理时延、排队时延、传输时延和传播时延；\n" +
				"- Bandwidth：带宽；\n" +
				"- Redundancy：冗余；\n" +
				"- Parity：奇偶校验。\n" +
				"故正确答案选 A (Latency)。",
			Difficulty:    2,
			WordPhonetic:  "/ˈleɪtnsi/",
			WordAudioText: "Latency represents the total time elapsed for a packet to travel.",
		},
		{
			Subject:       "英语专项",
			Domain:        "核心高频词汇",
			Type:          "spell",
			Title:         "Please spell the technical word according to phonetic: [/ˌeɪsɪˈmetrɪk/] (adj. 非对称的，如非对称加密系统)",
			Options:       []string{},
			Answer:        "asymmetric",
			Explanation:   "【单词拼写解析】\n" +
				"asymmetric (形容词)：非对称的。\n" +
				"在信息安全中，Asymmetric Cryptography（非对称密码学，公钥密码体制）使用一对密钥：公钥加密、私钥解密。",
			Difficulty:    2,
			WordPhonetic:  "/ˌeɪsɪˈmetrɪk/",
			WordAudioText: "asymmetric cryptography",
		},

		// ==========================================
		// 专项强化：软考网络工程师 物理层/数据链路/路由交换/VRP案例核心真题
		// ==========================================
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "某高斯白噪声信道带宽为 4kHz，根据香农定理（Shannon Theorem），若该信道的信噪比为 30dB，则该信道的极限信息传输速率最大约为（ ）。",
			Options: []string{
				"A. 40 kbps",
				"B. 32 kbps",
				"C. 20 kbps",
				"D. 56 kbps",
			},
			Answer: "A",
			Explanation: "【考点：香农定理信道容量计算（网络基础必考公式）】\n" +
				"1. 香农公式：`C = W * log2(1 + S/N)`，其中 C 为信道极限速率（bps），W 为信道带宽（Hz，按《网络工程师教程》第6版标准记作 W，部分其他资料记作 B），S/N 为信噪比（无量纲比值）；\n" +
				"2. 分贝（dB）与实际比值换算关系：`信噪比(dB) = 10 * log10(S/N)`；\n" +
				"   - 由 30dB = 10 * log10(S/N) 得到 log10(S/N) = 3，解得 S/N = 10^3 = 1000；\n" +
				"3. 代入香农公式：\n" +
				"   - `C = 4000 * log2(1 + 1000) = 4000 * log2(1001)`；\n" +
				"   - 因为 2^10 = 1024，所以 log2(1001) ≈ 10；\n" +
				"   - `C ≈ 4000 * 10 = 40000 bps = 40 kbps`。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在以太网物理层基带传输中，曼彻斯特编码（Manchester Encoding）和差分曼彻斯特编码相比普通不归零码（NRZ）的显著优势在于（ ），曼彻斯特编码的编码效率为（ ）。",
			Options: []string{
				"A. 信号波形在位周期中心发生跳变，具备内置自同步时钟信号能力；编码效率为 50%",
				"B. 频带利用率极高，编码效率达到 100%",
				"C. 能够纠正一位传输错码；编码效率为 75%",
				"D. 完全消除了高频分量，适用于远距离电话线传输；编码效率为 80%",
			},
			Answer: "A",
			Explanation: "【考点：基带传输码型特性对比】\n" +
				"1. 曼彻斯特编码规则：每一位二进制周期的正中间必定有一次电平跳变（从高到低表示0或从低到高表示1，具体看协议标准定义）。正因为正中间有固定跳变，接收端可以从跳变沿中直接提取精准的时钟同步信号，彻底解决长连0或长连1导致的时钟漂移失步；\n" +
				"2. 编码效率代价：每传输 1 比特的用户数据需要 2 个周期的脉冲电平，因此波特率（码元速率）是比特率（数据速率）的 2 倍，编码效率为 1 / 2 = 50%；\n" +
				"3. 差分曼彻斯特编码：中心跳变仅作为时钟同步，以位周期起始处有无跳变表示 0 和 1（抗干扰能力比曼彻斯特更强）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在综合布线工程中，根据 ANSI/TIA/EIA 568B 标准，超五类/六类双绞线 RJ-45 水晶头的 8 芯线序排列从 1 到 8 脚依次为（ ）。",
			Options: []string{
				"A. 1-白橙、2-橙、3-白绿、4-蓝、5-白蓝、6-绿、7-白棕、8-棕",
				"B. 1-白绿、2-绿、3-白橙、4-蓝、5-白蓝、6-橙、7-白棕、8-棕",
				"C. 1-白橙、2-橙、3-白蓝、4-绿、5-白绿、6-蓝、7-白棕、8-棕",
				"D. 1-白绿、2-绿、3-白蓝、4-橙、5-白橙、6-蓝、7-白棕、8-棕",
			},
			Answer: "A",
			Explanation: "【考点：综合布线 568A 与 568B 线序速记口诀】\n" +
				"1. 568B 黄金线序口诀：\n" +
				"   - “橙蓝绿棕，白线在前；4、6 对调”；\n" +
				"   - 即 1-白橙、2-橙、3-白绿、4-蓝、5-白蓝、6-绿、7-白棕、8-棕；\n" +
				"2. 568A 线序：\n" +
				"   - 1-白绿、2-绿、3-白橙、4-蓝、5-白蓝、6-橙、7-白棕、8-棕（相当于将 568B 的 1/3 和 2/6 相互交换）；\n" +
				"3. 直通线两端均为 568B（或均为 568A）；交叉线一端为 568A，另一端为 568B。\n" +
				"故 568B 选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "关于单模光纤（Single-Mode Fiber, SMF）与多模光纤（Multi-Mode Fiber, MMF）的物理特性与传输性能对比，下列说法正确的是（ ）。",
			Options: []string{
				"A. 单模光纤纤芯较细（约 8~10μm），光线沿直线无反射传播，无模间色散，传输距离远，通常采用黄色外皮",
				"B. 多模光纤纤芯极细，仅允许单一光波模式通过，衰减小，通常用于跨海光缆",
				"C. 单模光纤通常使用发光二极管（LED）作为光源，其成本比多模光纤低很多",
				"D. 多模光纤工作波长主要为 1310nm 和 1550nm，传输距离达数十公里",
			},
			Answer: "A",
			Explanation: "【考点：单模光纤 vs 多模光纤性能全景对比】\n" +
				"1. 单模光纤（SMF）：\n" +
				"   - 纤芯很细（8~10 μm，包层 125 μm），光线沿光轴直线传播，不存在模间色散（只有材料色散和波导色散）；\n" +
				"   - 光源：半导体激光器（LD，谱线窄、功率大）；\n" +
				"   - 工作波长：1310nm、1550nm；\n" +
				"   - 距离：可达数十公里（甚至跨城骨干），外护套标准颜色为黄色；\n" +
				"2. 多模光纤（MMF）：\n" +
				"   - 纤芯较粗（50 或 62.5 μm），光线在纤芯内发生多次全反射，存在严重的模间色散；\n" +
				"   - 光源：发光二极管（LED）或垂直腔面发射激光器（VCSEL）；\n" +
				"   - 工作波长：850nm、1310nm；\n" +
				"   - 距离：通常在 500 米至 2 公里以内，外护套标准颜色为橙色或水蓝色（OM3/OM4）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在 TCP 协议释放连接的四次挥手过程中，主动关闭方在发送完最后一个 ACK 报文后进入 TIME_WAIT 状态，必须在该状态下等待 2MSL（两倍最长报文段寿命）时间后才会彻底进入 CLOSED 状态。该设计的最核心目的在于（ ）。",
			Options: []string{
				"A. 确保被动关闭方能够收到最后一个 ACK 报文，并使本连接产生的所有报文段从网络中完全消失",
				"B. 允许发送端在 2MSL 内继续发送未传输完的应用层数据",
				"C. 等待接收端清空接收缓冲区并释放套接字句柄",
				"D. 重新与服务端同步并协商新的初始序列号（ISN）",
			},
			Answer: "A",
			Explanation: "【考点：TCP 四次挥手状态机与 TIME_WAIT 2MSL 作用（高频大题）】\n" +
				"设置 TIME_WAIT 停留 2MSL 时间的两大不可替代的理由：\n" +
				"1. 【防止最后的 ACK 丢失】：若主动关闭方发送的第四次挥手 ACK 报文丢失，被动关闭方在超时后会重新发送第三次挥手的 FIN 报文。处于 TIME_WAIT 的主动方在 2MSL 时间内再次收到 FIN 后，能够重新发送 ACK，从而让被动关闭方正常关闭进入 CLOSED，避免对端一直卡在 LAST_ACK 状态挂起；\n" +
				"2. 【防止“已失效的旧连接报文段”出现在新连接中】：经过 2MSL 时间，本连接持续时间内在网络中滞留的所有数据包都必然从网络中消失（因 TTL 超时被路由器丢弃），确保之后创建相同 IP+端口的新连接时，不会收到旧连接遗留的混淆脏报文。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "某主机在网卡接口初始化配置 IPv4 地址时，会自动向局域网广播发送一个特殊的“免费 ARP”（Gratuitous ARP）报文，该报文的源 IP 地址和目的 IP 地址均为该主机自身配置的 IP。免费 ARP 最主要的应用功能是（ ）。",
			Options: []string{
				"A. 检测本局域网内是否存在与其配置相同的重复 IP 地址（IP 地址冲突检测），并刷新局域网其他设备的 ARP 缓存表",
				"B. 向局域网内的 DHCP 服务器请求延展 IP 租用周期",
				"C. 快速获取默认网关路由器的 MAC 地址",
				"D. 将本机的私网 IP 映射到出口防火墙的公网地址池",
			},
			Answer: "A",
			Explanation: "【考点：免费 ARP（Gratuitous ARP / 无故 ARP）机制】\n" +
				"1. IP 地址冲突检测：主机配置完 IP 后广播发送免费 ARP 请求。如果局域网内有其他主机已经占用了该 IP，对端主机收到后会应答告知冲突，本机操作系统立即弹出“IP 地址冲突”警告并停用该地址；\n" +
				"2. 刷新邻居 ARP 缓存与交换机 MAC 表：在双机热备（如 VRRP/HSRP 切换）、服务器更换网卡等场景下，主备切换成功的 Master 设备会立刻发送免费 ARP，广播通知局域网所有主机和交换机将该 IP 对应的 MAC 映射更新为当前设备，无需等待旧缓存老化。\n" +
				"故正确选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "在 IP 网络通信中，ICMP 协议用于在主机和路由器之间报告网络传输差错。当路由器转发 IP 数据报时检测到其 TTL 字段递减为 0，路由器将丢弃该数据报并向源主机发送（ ）报文。同时，根据协议标准，当（ ）时，路由器绝不发送 ICMP 差错报告报文。",
			Options: []string{
				"A. 时间超时（Time Exceeded）；出错的数据报本身已经是 ICMP 差错报告报文",
				"B. 终点不可达（Destination Unreachable）；源数据报属于 TCP 协议",
				"C. 源站抑制（Source Quench）；数据报包含 IP 选项头",
				"D. 参数问题（Parameter Problem）；数据报包含分片数据",
			},
			Answer: "A",
			Explanation: "【考点：ICMP 差错报文类型与五大“不发送”铁律】\n" +
				"1. TTL 减为 0 时发送 ICMP 差错报告：时间超时（Time Exceeded，Type 11），Tracert（Traceroute）诊断命令正是利用递增 TTL 并监听该超时报文来逐跳探知路径拓扑的；\n" +
				"2. ICMP 差错报告报文“五不发”原则（防死循环风暴）：\n" +
				"   - 【对 ICMP 差错报文不再发送 ICMP 差错】：防止差错报告本身出错时产生差错循环风暴；\n" +
				"   - 【对第一个分片之后的所有后续分片报文都不发】：仅对第 1 个分片报错；\n" +
				"   - 【对具有多播/组播地址的数据报不发】；\n" +
				"   - 【对具有特殊广播地址（如 255.255.255.255）的数据报不发】。\n" +
				"故选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "局域网与城域网",
			Type:    "single",
			Title:   "华为交换机某个端口配置如下：\n```text\ninterface GigabitEthernet 0/0/1\n port hybrid pvid vlan 10\n port hybrid untagged vlan 10 20\n port hybrid tagged vlan 30\n```\n当该端口从对端接收到一个带有 802.1Q 标签且 VLAN ID 为 30 的数据帧，以及准备从该端口向外转发一个 VLAN ID 为 20 的数据帧时，交换机的处理行为分别是（ ）。",
			Options: []string{
				"A. 允许接收该带标签的 VLAN 30 数据帧；在发送 VLAN 20 数据帧前剥离其 802.1Q 标签作为无标签帧发出",
				"B. 丢弃该 VLAN 30 数据帧；在发送 VLAN 20 数据帧时强行修改标签为 VLAN 10 发出",
				"C. 允许接收该 VLAN 30 数据帧；在发送 VLAN 20 数据帧时保留标签原样发出",
				"D. 强行将 VLAN 30 标签改为 VLAN 10 接收；丢弃未带标签的 VLAN 20 数据帧",
			},
			Answer: "A",
			Explanation: "【考点：华为交换机 Hybrid 接口标签处理黄金法则（案例分析常考）】\n" +
				"Hybrid 接口是华为交换机最灵活的端口模式：\n" +
				"1. 【接收数据帧规则】：\n" +
				"   - 若收到无标签（Untagged）帧：打上接口的 PVID（此处为 VLAN 10）；\n" +
				"   - 若收到带标签（Tagged）帧：检查 tagged 列表或 untagged 列表中是否包含该 VLAN ID。此处 tagged 列表中有 vlan 30，因此**直接原样接收**，保留 VLAN 30 标签进入交换矩阵；\n" +
				"2. 【发送数据帧规则】：\n" +
				"   - 若属于 `port hybrid tagged vlan` 列表（如 30）：保留 802.1Q Tag 发出（用于交换机互联 Trunk 汇聚）；\n" +
				"   - 若属于 `port hybrid untagged vlan` 列表（如 10、20）：**剥除 802.1Q 标签**，转化为标准以太网无标签帧发出（用于连接只能识别 Untagged 帧的 PC 或服务器，实现不同 VLAN 间无网关直接互访）；\n" +
				"   - 若不在任何列表中，直接丢弃。\n" +
				"故正确选 A。",
			Difficulty: 4,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "局域网与城域网",
			Type:    "single",
			Title:   "在以太网交换网络中配置 STP/RSTP 协议时，管理员常将连接终端 PC 的接入端口配置为边缘端口（Edge Port）以实现即时转发。为了防止恶意用户在边缘端口私接外部交换机并发送高优先级的 BPDU 报文导致根桥拓扑震荡，交换机上必须配置的安全保护机制是（ ）。",
			Options: []string{
				"A. BPDU 保护（BPDU Protection）",
				"B. 根保护（Root Protection）",
				"C. 环路保护（Loop Protection）",
				"D. TC-BPDU 泛洪防范",
			},
			Answer: "A",
			Explanation: "【考点：生成树四大安全防护机制辨析】\n" +
				"1. BPDU 保护（BPDU Protection）：配置在边缘端口（Edge Port）上。正常情况下边缘端口只连主机，不应收到任何 BPDU。若有人私接交换机发送 BPDU，交换机立即将该边缘端口置为 Error-Down 状态并产生告警，彻底避免拓扑震荡；\n" +
				"2. 根保护（Root Protection）：配置在指定端口（DP）上。一旦收到优先级更高的 BPDU，将端口转入 Discarding 状态，防止外接交换机抢占根桥；\n" +
				"3. 环路保护（Loop Protection）：配置在根端口（RP）或替换端口（AP）上，防止因单向光纤链路故障导致 BPDU 丢失而错误转变为指定端口造成环路；\n" +
				"4. TC 保护：防范黑客伪造大量拓扑变更 TC 报文导致交换机频繁清空 MAC 地址表造成的泛洪。\n" +
				"故针对边缘端口的选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在 OSPF 自治系统中，负责在广播网络中泛洪 2 类 LSA（Network LSA）的路由器是（ ），该 2 类 LSA 的 Link State ID 字段填写的具体内容为（ ）。",
			Options: []string{
				"A. 指定路由器（DR），DR 路由器在该网段的接口 IP 地址",
				"B. 备份指定路由器（BDR），BDR 路由器的 Router ID",
				"C. 区域边界路由器（ABR），广播网络的子网网络地址",
				"D. 自治系统边界路由器（ASBR），外部路由的下一跳地址",
			},
			Answer: "A",
			Explanation: "【考点：OSPF 5类常见 LSA 核心要素速记】\n" +
				"- 1类 LSA（Router）：由每台路由器产生，在本区域内泛洪，Link State ID 为产生者的 Router ID；\n" +
				"- 2类 LSA（Network）：由广播网络中选举出的 **DR 产生**，在本区域内泛洪，用于描述连接到该广播网段的所有邻接路由器，Link State ID 为 **DR 的接口 IP 地址**；\n" +
				"- 3类 LSA（Network Summary）：由 ABR 产生，区域间泛洪，Link State ID 为目标网段的 IP 地址；\n" +
				"- 4类 LSA（ASBR Summary）：由 ABR 产生，用于告诉其他区域 ASBR 怎么走，Link State ID 为 ASBR 的 Router ID；\n" +
				"- 5类 LSA（AS External）：由 ASBR 产生，在整个 AS（除特殊区域）泛洪，Link State ID 为外部目标网段 IP。\n" +
				"故选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在大型 BGP 自治系统内部，为了避免 IBGP 全互联（Full-Mesh）带来的连接数爆炸（n*(n-1)/2），通常部署 BGP 路由反射器（Route Reflector, RR）。RR 打破了 IBGP 水平分割规则，为了防止路由在反射器之间形成环路，BGP 专门定义了哪两个核心防环属性（ ）。",
			Options: []string{
				"A. Originator_ID（起源者ID）与 Cluster_List（簇列表）",
				"B. AS_Path（AS路径）与 Next_Hop（下一跳）",
				"C. Local_Preference（本地优先级）与 MED（多出口区分符）",
				"D. Community（团体属性）与 Atomic_Aggregate（原子聚合）",
			},
			Answer: "A",
			Explanation: "【考点：BGP 路由反射器两大专属防环属性（软考核心考点）】\n" +
				"1. `Originator_ID`（起源者 ID）：\n" +
				"   - 由第一个反射该路由的 RR 产生，携带最初在 AS 内部始发该路由的 BGP 路由器的 Router ID；\n" +
				"   - 如果某台路由器收到包含自身 Router ID 的 Originator_ID，说明路由环路回到了起点，立即丢弃该路由；\n" +
				"2. `Cluster_List`（簇列表）：\n" +
				"   - 当路由反射器在不同反射簇（Cluster）之间转发路由时，每个 RR 都会将自己的 Cluster ID 追加到 Cluster_List 的最前端；\n" +
				"   - 当 RR 收到一条路由更新时，检查 Cluster_List 中是否包含自己的 Cluster ID，若包含则断定簇间环路，直接丢弃。\n" +
				"故正确选 A。",
			Difficulty: 4,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "在网络工程流量控制中，关于“策略路由”（Policy-Based Routing, PBR）与“路由策略”（Route-Policy）两者的本质差异，下列阐述完全正确的是（ ）。",
			Options: []string{
				"A. 策略路由直接作用于数据平面的数据包转发（可根据源IP、数据包大小等强制转发下一跳），且转发优先级高于普通路由表；路由策略作用于控制平面的路由信息发布与接收（用于过滤和修改路由属性并影响路由表生成）",
				"B. 策略路由只能根据目的 IP 地址查表转发，路由策略只能根据源 IP 地址进行路由修改",
				"C. 策略路由必须修改全局 FIB 转发数据库，而路由策略不会更改任何路由表项",
				"D. 策略路由只在二层交换网络中生效，路由策略只在三层广域网接口中生效",
			},
			Answer: "A",
			Explanation: "【考点：策略路由 PBR vs 路由策略 Route-Policy 本源区别】\n" +
				"1. 路由策略（Route-Policy）：\n" +
				"   - 作用于【控制平面（Control Plane）】；\n" +
				"   - 面向对象是“路由信息（Route）”；\n" +
				"   - 通过 ACL 或 IP-Prefix 抓取路由，修改路由属性（如调整 Local_Pref、MED、Tag 或过滤黑洞路由），最终输出的结果是**改变路由器生成的路由表**；\n" +
				"2. 策略路由（PBR）：\n" +
				"   - 作用于【数据转发平面（Data Plane）】；\n" +
				"   - 面向对象是实际流经接口的“用户数据包（Packet）”；\n" +
				"   - 在常规根据目的 IP 查路由表之前生效，可以灵活根据“报文源 IP、协议类型、端口号、包长”等进行策略拦截，**直接指定下一跳出口**，打破了传统的基于目的地址寻径规则，转发优先级高于常规路由表。\n" +
				"故选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "在配置企业级网关到网关（Site-to-Site）IPSec VPN 隧道时，为了同时保护内网所有主机的真实私有 IP 拓扑，必须采用的工作模式是（ ），此时 IPSec 在封装数据时的结构特点为（ ）。",
			Options: []string{
				"A. 隧道模式（Tunnel Mode）；将完整的原始 IP 报文（原IP首部+载荷）进行加密，并在外层封装全新的公共 IP 首部",
				"B. 传输模式（Transport Mode）；仅加密 TCP/UDP 载荷，直接保留原有的内部私网 IP 首部",
				"C. 传输模式（Transport Mode）；将原 IP 首部替换为网关公网 IP，不新增任何 IP 首部",
				"D. 广播模式（Broadcast Mode）；在二层数据链路层封装新的 MAC 地址头部",
			},
			Answer: "A",
			Explanation: "【考点：IPSec VPN 传输模式 vs 隧道模式封装机制】\n" +
				"1. 隧道模式（Tunnel Mode）：\n" +
				"   - 典型场景：网关到网关（Site-to-Site）企业互联；\n" +
				"   - 封装结构：[新公网 IP 头] + [AH/ESP 头] + [原私网 IP 头(加密)] + [TCP/UDP 载荷(加密)] + [ESP 尾部]；\n" +
				"   - 优势：原始私网 IP 完全被隐藏加密，公网路由器只能看到两端出口网关的新公网 IP，安全性最高；\n" +
				"2. 传输模式（Transport Mode）：\n" +
				"   - 典型场景：端到端主机直接通信（Host-to-Host）；\n" +
				"   - 封装结构：[原 IP 头(未加密)] + [AH/ESP 头] + [TCP/UDP 载荷(加密)]；\n" +
				"   - 原 IP 首部暴露在外，无法隐藏通信双方真实端点。\n" +
				"故网关间且隐藏内网私网拓扑必须选 A 隧道模式。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "在域名系统（DNS）的查询解析过程中，客户端 PC 首先向本地 DNS 服务器发起域名查询请求。如果本地 DNS 服务器无该记录缓存，本地 DNS 服务器将依次向根域名服务器、顶级域名服务器和权威域名服务器查询。在此过程中，客户端向本地 DNS 发起的查询方式以及本地 DNS 向外网各级服务器发起的查询方式通常分别为（ ）。",
			Options: []string{
				"A. 递归查询（Recursive Query），迭代查询（Iterative Query）",
				"B. 迭代查询（Iterative Query），递归查询（Recursive Query）",
				"C. 递归查询，广播查询",
				"D. 迭代查询，组播查询",
			},
			Answer: "A",
			Explanation: "【考点：DNS 递归查询与迭代查询机制】\n" +
				"1. 递归查询（Recursive Query）：\n" +
				"   - “必须帮我把最终结果找回来”；\n" +
				"   - 客户端 PC 向本地 DNS 发送查询，本地 DNS 服务器承诺包办到底，最终直接把解析出的 IP（或报错不可达）返回给 PC；\n" +
				"2. 迭代查询（Iterative Query）：\n" +
				"   - “我不知道答案，但我告诉你下一个该去问谁”；\n" +
				"   - 本地 DNS 问根域名服务器，根服务器回复“请找 .com 顶级域名服务器”的 IP；本地 DNS 再向 .com 发起请求，.com 回复“请找该域名的权威 DNS”；本地 DNS 最终向权威 DNS 拿到最终 IP 记录；\n" +
				"故客户端对本地 DNS 为递归，本地 DNS 向外为迭代，选 A。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "某公司内网部署了一台 OA 办公服务器，其内网私有 IP 为 192.168.1.100，提供 TCP 80 端口服务。公司出口路由器外网物理接口 GigabitEthernet 0/0/0 连接互联网运营商，分配的公网 IP 为 202.100.1.1。为了让出差员工通过公网 `http://202.100.1.1:80` 访问内部 OA，在出口路由器的 GigabitEthernet 0/0/0 接口视图下应配置的华为 NAT Server 映射命令是（ ）。",
			Options: []string{
				"A. nat server protocol tcp global current-interface 80 inside 192.168.1.100 80",
				"B. nat outbound 2000 interface GigabitEthernet 0/0/0",
				"C. nat server inside 192.168.1.100 80 outside 202.100.1.1 80",
				"D. ip nat inside source static tcp 192.168.1.100 80 202.100.1.1 80",
			},
			Answer: "A",
			Explanation: "【考点：华为 NAT Server（端口映射）配置命令（案例分析必背题）】\n" +
				"在华为 VRP 系统中，发布内网服务器至外网的命令语法为：\n" +
				"`[Huawei-GigabitEthernet0/0/0] nat server protocol tcp global <公网IP|current-interface> <公网端口> inside <私网IP> <私网端口>`\n" +
				"- `current-interface` 表示直接借用接口当前的公网 IP 地址；\n" +
				"- 选项 B 是 Easy-IP 出网配置（内网访问外网时的动态 NAPT 源地址转换）；\n" +
				"- 选项 D 是 Cisco 思科设备的 IOS 命令语法。\n" +
				"故华为正确配置选 A。",
			Difficulty: 3,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "华为VRP配置命令",
			Type:    "single",
			Title:   "在华为路由器上配置基于全局地址池的 DHCP 动态分配服务，已完成全局地址池的定义：\n```text\n[Huawei] dhcp enable\n[Huawei] ip pool POOL_STAFF\n[Huawei-ip-pool-POOL_STAFF] network 192.168.20.0 mask 255.255.255.0\n[Huawei-ip-pool-POOL_STAFF] gateway-list 192.168.20.1\n[Huawei-ip-pool-POOL_STAFF] dns-list 114.114.114.114\n```\n若要让连接员工网段的物理接口 GigabitEthernet 0/0/1 能够采用该全局地址池为接入的 PC 终端分配 IP，必须在接口 GigabitEthernet 0/0/1 视图下配置的核心命令是（ ）。",
			Options: []string{
				"A. dhcp select global",
				"B. dhcp select interface",
				"C. dhcp select relay",
				"D. ip address dhcp-alloc",
			},
			Answer: "A",
			Explanation: "【考点：华为 DHCP 三大工作模式选择配置】\n" +
				"华为设备接口下的 DHCP 选择模式：\n" +
				"1. `dhcp select global`：启用全局地址池模式。路由器根据该接口已配置的 IP 地址和子网掩码，自动在所有已创建的全局地址池（`ip pool`）中搜索相同网段的地址池进行分配；\n" +
				"2. `dhcp select interface`：启用接口地址池模式，直接以接口自身 IP 为网关并在接口视图下配置排除地址和 DNS；\n" +
				"3. `dhcp select relay`：启用 DHCP 中继代理模式，需配合 `dhcp relay server-ip` 指向远端第三方 DHCP 服务器。\n" +
				"题干明确已创建了全局地址池 `ip pool POOL_STAFF`，故接口下必须配置 `dhcp select global`，选 A。",
			Difficulty: 2,
		},
		// === 第6版新考纲与上午必考计算专项补全 ===
		{
			Subject: "软考网络工程师",
			Domain:  "计算机硬件基础",
			Type:    "single",
			Title:   "某信息系统由两个可靠度均为 0.9 的部件先并联、再与一个可靠度为 0.8 的部件串联组成，则该系统的总可靠度约为（ ）。",
			Options: []string{"A. 0.720", "B. 0.792", "C. 0.810", "D. 0.990"},
			Answer:  "B",
			Explanation: "【考点：系统可靠性串并联公式】\n1. 两个 0.9 并联可靠度：R_并 = 1 - (1 - 0.9)×(1 - 0.9) = 1 - 0.01 = 0.99；\n2. 再与 0.8 串联：R_总 = 0.99 × 0.8 = 0.792，选 B。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机硬件基础",
			Type:    "single",
			Title:   "对 16 位二进制数据进行标准海明码校验以实现“自动检测并纠正 1 位错”，至少需要增加（ ）位校验位。",
			Options: []string{"A. 4", "B. 5", "C. 6", "D. 7"},
			Answer:  "B",
			Explanation: "【考点：海明码校验位公式 2^r ≥ k + r + 1】\n当 k=16 时：\n- r=4：2^4=16 < 16+4+1=21（不满足）；\n- r=5：2^5=32 ≥ 16+5+1=22（满足！），故选 B。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机硬件基础",
			Type:    "single",
			Title:   "某软件公司指派程序员利用公司设备开发了一款网络监控软件，该软件的著作权归（ ）享有；若某自然人独立开发软件，其著作权保护期为（ ）。",
			Options: []string{"A. 程序员；50年", "B. 软件公司；作者终生及死亡后50年", "C. 双方共有；20年", "D. 软件公司；20年"},
			Answer:  "B",
			Explanation: "【考点：知识产权与软件著作权】\n职务作品（利用单位物质技术条件或执行本职工作）著作权归单位；自然人软件著作权保护期为作者终生及死亡后 50 年。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机硬件基础",
			Type:    "single",
			Title:   "在软件工程 PERT 三点估算中，某任务的乐观工期为 4 天、最可能工期为 7 天、悲观工期为 16 天，则该任务的期望工期为（ ）天。",
			Options: []string{"A. 7", "B. 8", "C. 9", "D. 10"},
			Answer:  "B",
			Explanation: "【考点：PERT 三点估算公式】\n期望工期 T_E = (乐观 + 4×最可能 + 悲观) / 6 = (4 + 4×7 + 16) / 6 = 48 / 6 = 8 天。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "【第6版新考纲】我国广电和三大运营商主流使用的 GPON 光纤接入网中，其下行与上行标称传输速率分别为（ ）。",
			Options: []string{"A. 对称 1.25Gbps / 1.25Gbps", "B. 下行 2.5Gbps / 上行 1.25Gbps", "C. 下行 10Gbps / 上行 2.5Gbps", "D. 下行 100Mbps / 上行 50Mbps"},
			Answer:  "B",
			Explanation: "【考点：第6版新增 EPON 与 GPON 对比】\nEPON 上下行对称 1.25Gbps；GPON 采用 GEM 封装，下行 2.5Gbps、上行 1.25Gbps。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "【第6版新考纲】IPv6 网络中取消了传统的 ARP 协议，改由（ ）协议中的 NS/NA 报文实现链路层地址解析与重复地址检测（DAD）。",
			Options: []string{"A. DHCPv6", "B. ICMPv6", "C. OSPFv3", "D. IGMPv3"},
			Answer:  "B",
			Explanation: "【考点：第6版强化 ICMPv6 与 NDP】\nIPv6 由 ICMPv6 承载的邻居发现协议（NDP）替代 ARP，其中 NS/NA 用于地址解析和 DAD 重复地址检测，RS/RA 用于 SLAAC 无状态地址自动配置。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "计算机网络基础",
			Type:    "single",
			Title:   "标准 E1 载波包含 32 个时隙（其中 TS0 用于同步、TS16 用于信令），其总传输速率为（ ）。",
			Options: []string{"A. 64 kbps", "B. 1.544 Mbps", "C. 2.048 Mbps", "D. 10 Mbps"},
			Answer:  "C",
			Explanation: "【考点：PCM 与 E1 载波计算】\n单路语音 = 8000Hz × 8bit = 64kbps；E1 = 32 × 64kbps = 2.048Mbps（T1 为 24 时隙 1.544Mbps）。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "路由与交换技术",
			Type:    "single",
			Title:   "【第6版新考纲】MPLS（多协议标签交换）工作在 OSI 参考模型的第（ ）层之间，标签总长度为（ ）比特。",
			Options: []string{"A. 1 与 2 层；16 比特", "B. 2 与 3 层；32 比特", "C. 3 与 4 层；32 比特", "D. 4 与 5 层；64 比特"},
			Answer:  "B",
			Explanation: "【考点：第6版新增 MPLS 协议】\nMPLS 位于数据链路层（2层）与网络层（3层）之间（2.5层），标签长度固定为 32bit（含 20 位 Label、3 位 EXP、1 位 S、8 位 TTL）。",
			Difficulty: 2,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "局域网与城域网",
			Type:    "single",
			Title:   "【第6版新考纲】在 5G 移动通信三大应用场景中，面向自动驾驶、工业互联网等需要 1ms 超低时延和高可靠性的场景属于（ ）。",
			Options: []string{"A. eMBB", "B. uRLLC", "C. mMTC", "D. CSMA/CA"},
			Answer:  "B",
			Explanation: "【考点：第6版新增 5G 三大场景】\neMBB=增强移动宽带；uRLLC=超高可靠低时延通信(车联网/工业控制)；mMTC=海量机器类通信(物联网)。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "【第6版新考纲】下列现代网络安全设备中，专门用于实现运维人员身份认证、权限管控、操作录屏与命令行审计（4A 管控）的是（ ）。",
			Options: []string{"A. WAF（Web应用防火墙）", "B. 堡垒机（运维审计系统）", "C. IDS（入侵检测系统）", "D. 网闸（安全隔离设备）"},
			Answer:  "B",
			Explanation: "【考点：第6版新增现代安全设备】\n堡垒机负责 4A 统一运维安全审计；WAF 专防 7 层 Web 攻击；IDS 旁路镜像告警。",
			Difficulty: 1,
		},
		{
			Subject: "软考网络工程师",
			Domain:  "网络安全与防范",
			Type:    "single",
			Title:   "【第6版新考纲】工作在 HTTP 应用层、串联或反向代理部署在 Web 服务器前端以防御 SQL 注入、XSS 和 CC 攻击的设备是（ ）。",
			Options: []string{"A. 状态检测防火墙", "B. WAF", "C. 路由器 ACL", "D. 交换机端口安全"},
			Answer:  "B",
			Explanation: "【考点：第6版新增 WAF 定位】\nWAF（Web Application Firewall）工作在第 7 层应用层，专门解析 HTTP/HTTPS 流量防御 Web 漏洞攻击。",
			Difficulty: 1,
		},
	}

	if len(embeddedRealExamJSON) > 0 {
		var paperQuestions []SeedItem
		if err := json.Unmarshal(embeddedRealExamJSON, &paperQuestions); err == nil {
			seeds = append(seeds, paperQuestions...)
		} else {
			log.Printf("[SEED WARNING] Failed to unmarshal embedded papers: %v", err)
		}
	}

	if extra, err := loadExtraSeeds(); err == nil {
		seeds = append(seeds, extra...)
	}

	// 无损规范旧库中曾含空格的英文完形题干 "( 71 )" -> "(71)"，避免与新版去重索引冲突产生重复题
	_, _ = db.Exec(`
		UPDATE questions
		SET title = REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(title, '( 71 )', '(71)'), '( 72 )', '(72)'), '( 73 )', '(73)'), '( 74 )', '(74)'), '( 75 )', '(75)')
		WHERE title LIKE '%( 7%'
		  AND NOT EXISTS (
			SELECT 1 FROM questions q2
			WHERE q2.title = REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(questions.title, '( 71 )', '(71)'), '( 72 )', '(72)'), '( 73 )', '(73)'), '( 74 )', '(74)'), '( 75 )', '(75)')
		  )
	`)

	for i := range seeds {
		seeds[i].Domain = models.NormalizeDomainForSubject(seeds[i].Subject, seeds[i].Domain)
	}

	seedHash := computeQuestionSeedHash(seeds)
	var existingCount int
	_ = db.QueryRow("SELECT COUNT(*) FROM questions").Scan(&existingCount)
	if existingCount > 0 && GetSetting(db, "question_seed_hash", "") == seedHash {
		return nil
	}

	tx, err := db.Begin()
	if err != nil {
		return fmt.Errorf("begin seed tx: %w", err)
	}
	defer tx.Rollback()

	stmt, err := tx.Prepare(`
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
	`)
	if err != nil {
		return fmt.Errorf("prepare seed stmt: %w", err)
	}
	defer stmt.Close()

	for _, q := range seeds {
		optsBytes, _ := json.Marshal(q.Options)
		if _, err := stmt.Exec(q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText); err != nil {
			log.Printf("[SEED ERROR] upsert seed (%s): %v", q.Title, err)
		}
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit seed tx: %w", err)
	}
	_ = SetSetting(db, "question_seed_hash", seedHash)

	log.Printf("[SEED] Pre-seeded %d high quality questions into database.", len(seeds))
	return nil
}

func computeQuestionSeedHash(seeds []SeedItem) string {
	h := sha256.New()
	raw, _ := json.Marshal(seeds)
	h.Write(raw)
	return hex.EncodeToString(h.Sum(nil))
}
