package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"os"

	_ "modernc.org/sqlite"
)

type Question struct {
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

func main() {
	var questions []Question

	// ==========================================
	// 1. 原有精选 12 题（2021-2023 核心真题）
	// ==========================================
	questions = append(questions,
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】在计算机体系结构中，若某指令流水线由取指、译码、执行、访存和写回 5 个部件组成，各部件的单步执行时间分别为 2ns、1ns、3ns、1ns、2ns。则该流水线的操作周期为（ ），连续执行 100 条指令所需的时间为（ ）。",
			Options: []string{
				"A. 3ns，306ns",
				"B. 3ns，300ns",
				"C. 2ns，209ns",
				"D. 9ns，900ns",
			},
			Answer: "A",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"1. 流水线操作周期（Δt）：由耗时最长的那个流水段决定，即 Δt = max(2, 1, 3, 1, 2) = 3ns；\n" +
				"2. 连续执行 n=100 条指令的总耗时公式：T = 初始第1条指令完整执行时间 + (n - 1) * Δt\n" +
				"   - 第1条指令总耗时 = 2 + 1 + 3 + 1 + 2 = 9ns；\n" +
				"   - 剩余 99 条指令流水推进时间 = (100 - 1) * 3ns = 297ns；\n" +
				"   - 总时间 T = 9ns + 297ns = 306ns。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】某磁盘阵列采用 RAID 5 技术组织存储，若该阵列共由 5 块容量均为 1TB 的物理磁盘组成，则该阵列实际可用的用户数据存储容量为（ ），且该阵列最多允许（ ）块硬盘同时发生物理损坏而不会丢失数据。",
			Options: []string{
				"A. 4TB，1块",
				"B. 5TB，0块",
				"C. 2.5TB，2块",
				"D. 3TB，2块",
			},
			Answer: "A",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"1. RAID 5 采用分布式奇偶校验（Distributed Parity）技术：校验数据均匀分布在各个成员磁盘上，其等效校验开销固定为 1 块磁盘的容量；\n" +
				"2. 实际可用数据容量 = (N - 1) * 单盘容量 = (5 - 1) * 1TB = 4TB；\n" +
				"3. 容错能力：RAID 5 仅允许任意 1 块硬盘损坏（通过剩余 4 块磁盘的异或运算可以实时重建丢失数据）；若同时坏 2 块硬盘数据将彻底损毁（允许坏 2 块盘的是双重校验的 RAID 6）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023上半年真题】在 IEEE 802.11 无线局域网（WLAN）中，为了解决多节点因相距较远互不知晓而同时向同一接入点（AP）发送数据造成的“隐藏节点”（Hidden Terminal）碰撞问题，MAC 层协议在发送长数据帧前可启用的控制握手机制是（ ）。",
			Options: []string{
				"A. RTS/CTS 握手机制（请求发送 / 清除发送）",
				"B. CSMA/CD 碰撞检测机制",
				"C. 令牌传递机制（Token Passing）",
				"D. 轮询访问控制机制（Polling）",
			},
			Answer: "A",
			Explanation: "【2023上半年真题深度剖析】\n" +
				"1. 隐藏节点问题：节点 A 和节点 C 均在 AP 的覆盖范围内，但 A 和 C 相互超出对方信号感知范围（互不知晓对方存在）。若两者同时向 AP 发送数据帧，将在 AP 处发生严重信号叠加冲突；\n" +
				"2. RTS/CTS 解决机制：发送方 A 在发长数据前先向 AP 发送短小的 RTS（Request to Send）帧；AP 收到后广播回复 CTS（Clear to Send）帧。CTS 帧会被覆盖范围内的所有站点（包括隐藏节点 C）收到，C 获知 AP 即将忙碌，自动设置 NAV（网络分配向量）退避等待，彻底消除了碰撞；\n" +
				"3. CSMA/CD 是有线以太网的碰撞检测机制，无线无法边发边听因此使用的是 CSMA/CA。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023上半年真题】在构建现代大型园区网核心层时，网络工程师通常采用华为 CSS（集群交换系统）或 iStack（智能堆叠）技术将多台物理核心交换机虚拟化为单一逻辑设备。堆叠虚拟化在二层网络架构设计上带来的最革命性优势是（ ）。",
			Options: []string{
				"A. 支持跨物理设备的链路聚合（Eth-Trunk），将多条物理链路捆绑为逻辑无环链路，彻底摆脱了传统 STP 阻塞端口造成的带宽浪费",
				"B. 可以成倍提升单条千兆以太网物理链路的光信号传播速度",
				"C. 彻底取代了三层 OSPF 动态路由协议，无需再配置任何 IP 寻址",
				"D. 能够自动为局域网内的所有终端 PC 拦截所有外部病毒流量",
			},
			Answer: "A",
			Explanation: "【2023上半年真题深度剖析】\n" +
				"传统二层组网为了防止广播风暴必须启用 STP（生成树），但 STP 会强制将冗余链路阻塞（变为备份，平时不转发），导致核心骨干带宽利用率仅有 50%。\n" +
				"采用 iStack/CSS 堆叠虚拟化后：\n" +
				"1. 两台或多台核心交换机逻辑合并为一台“超级交换机”；\n" +
				"2. 汇聚交换机连接双核心的双上行链路可直接配置为跨设备的链路聚合（Cross-device Eth-Trunk）；\n" +
				"3. 在二层拓扑上天然无环路，无需阻塞任何端口，所有物理光纤 100% 全线速双活转发，故障时毫秒级硬件级切换。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022下半年真题】标准 IPv4 数据报首部中，若首部长度字段（IHL, Internet Header Length）的值为 5，总长度字段（Total Length）的值为 1500，则该 IP 数据报携带的上层传输层（TCP/UDP）有效载荷（Payload）长度为（ ）字节。",
			Options: []string{
				"A. 1480 字节",
				"B. 1500 字节",
				"C. 1472 字节",
				"D. 1460 字节",
			},
			Answer: "A",
			Explanation: "【2022下半年真题深度剖析】\n" +
				"1. IPv4 首部长度字段（IHL）：占 4 位，其数值以 4 字节（32 位）为一个单位。因此实际 IP 首部长度 = IHL值 * 4 字节 = 5 * 4 = 20 字节（即标准固定无选项的 IPv4 首部）；\n" +
				"2. 总长度字段（Total Length）：占 16 位，表示整个 IP 数据报（包含 IP 首部 + 数据载荷）的总字节数，此处为 1500 字节；\n" +
				"3. 数据有效载荷长度 = 总长度 - IP 首部长度 = 1500 - 20 = 1480 字节。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022下半年真题】某主机的 IPv4 地址配置为 10.11.23.45，子网掩码为 255.255.240.0。则该主机所在子网的直接广播地址为（ ）。",
			Options: []string{
				"A. 10.11.31.255",
				"B. 10.11.23.255",
				"C. 10.11.15.255",
				"D. 10.11.255.255",
			},
			Answer: "A",
			Explanation: "【2022下半年真题深度剖析】\n" +
				"1. 子网掩码 255.255.240.0 为 /20 掩码，变动的在第三个字节（240）；\n" +
				"2. 计算子网块大小（Block Size）：256 - 240 = 16；\n" +
				"3. 第三个字节的子网划分阶梯：\n" +
				"   - 第 1 个子网：0 ~ 15\n" +
				"   - 第 2 个子网：16 ~ 31\n" +
				"   - 第 3 个子网：32 ~ 47\n" +
				"4. 目标主机 IP 的第三字节为 23，落在 16 ~ 31 区间内：\n" +
				"   - 网络地址为 10.11.16.0/20\n" +
				"   - 广播地址即该区间的末尾最大地址：10.11.31.255。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022上半年真题】在 BGP 边界网关路由协议中，AS_Path（自治系统路径）属性属于公认必遵属性。AS_Path 除了在选路准则中用于优选路径较短的路由之外，其在互联网路由稳定性上最核心的技术功能是（ ）。",
			Options: []string{
				"A. 在自治系统（AS）之间提供无环路保证（AS 级防环机制）",
				"B. 动态计算网络链路的实际延迟与抖动",
				"C. 自动将内网私有地址转换为公网合法路由",
				"D. 控制 AS 内部路由器建立 IBGP 全互联",
			},
			Answer: "A",
			Explanation: "【2022上半年真题深度剖析】\n" +
				"1. AS_Path 防环原理：当 BGP 路由器将一条路由通告给 EBGP 对等体时，会将自身的 AS 号添加到 AS_Path 列表的最左端；\n" +
				"2. 校验机制：当任何一台 BGP 路由器从外部 EBGP 邻居收到一条路由更新时，首先检查 AS_Path 列表中是否包含了自身所属的 AS 号。若发现已存在自身的 AS 号，说明该路由绕了一圈又回到了源 AS（产生了 AS 间环路），BGP 立即丢弃该路由条目；\n" +
				"3. 这一机制从根本上杜绝了跨运营商广域网环路。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022上半年真题】在华为交换机上执行 `display ospf peer` 命令查看 OSPF 邻居状态时，显示某接口邻居状态稳定在 `2-Way`。若该网段为以太网广播多路访问（Broadcast）类型，且本端与对端路由器的优先级均配置为 0（放弃选举），则该状态（ ）。",
			Options: []string{
				"A. 属于完全正常的稳定状态，因为非 DR/BDR 的 DROther 路由器之间仅维持 2-Way 邻居关系，不建立 Full 邻接关系",
				"B. 属于链路故障异常状态，说明 MTU 不匹配卡在 2-Way",
				"C. 说明 OSPF 区域认证密码错误",
				"D. 说明两端 Router ID 冲突导致协商终止",
			},
			Answer: "A",
			Explanation: "【2022上半年真题深度剖析】\n" +
				"在 OSPF 广播型网络中：\n" +
				"1. 选举机制：所有路由器选举出一个 DR 和一个 BDR，其他所有普通路由器称为 DROther；\n" +
				"2. 邻接建立规则：\n" +
				"   - 所有 DROther 必须与 DR 和 BDR 建立 Full 全邻接关系；\n" +
				"   - 但是，DROther 与 DROther 之间**绝不建立 Full 邻接关系**，它们相互之间仅建立并永久停留在 **2-Way** 状态（表示知道对方存在，但不相互同步 LSDB）；\n" +
				"3. 好处：将网络中的全互联关系数从 n*(n-1)/2 极大精简为 2n-3，防止泛洪风暴。\n" +
				"故选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021下半年真题】在三层以太网交换机配置 VLAN 互通时，VLANIF（VLAN 虚拟接口）在交换架构体系中属于（ ）接口，其在园区网中的主要功用是（ ）。",
			Options: []string{
				"A. 逻辑三层接口；作为对应 VLAN 下所有二层主机通信的默认网关，实现跨 VLAN 的三层路由转发",
				"B. 物理二层接口；用于连接外部防火墙的千兆光口",
				"C. 物理三层接口；用于直接连接广域网运营商光纤",
				"D. 专用的带外管理接口；仅用于 SSH 远程登录管理设备",
			},
			Answer: "A",
			Explanation: "【2021下半年真题深度剖析】\n" +
				"1. VLANIF 接口本质：三层交换机内部为每个 VLAN 虚拟出的逻辑三层路由接口（相当于三层交换机内置路由器的子接口）；\n" +
				"2. 功能作用：每个 VLANIF 接口配置一个 IP 地址（如 `interface Vlanif 10` -> `ip address 192.168.10.1 24`），该 IP 即为该 VLAN 内所有终端 PC 的默认网关。当主机需要访问其他网段时，将数据发给网关 VLANIF，交换机内部通过三层路由引擎完成线速转发。\n" +
				"故选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021下半年真题】用户使用 Web 浏览器通过 HTTPS 访问安全网站时，客户端浏览器判断服务器 SSL/TLS 数字证书合法有效的首要核心依据是（ ）。",
			Options: []string{
				"A. 使用操作系统或浏览器内置的受信任根证书颁发机构（Root CA）的公钥，对证书上的 CA 数字签名进行解密和摘要校验",
				"B. 检查服务器证书的私钥是否与本机的私钥相吻合",
				"C. 向 DNS 服务器查询证书中记载的 MAC 地址是否一致",
				"D. 只要证书处于有效起止日期内即可判定为绝对合法",
			},
			Answer: "A",
			Explanation: "【2021下半年真题深度剖析】\n" +
				"数字证书防伪与 PKI 信任链机制：\n" +
				"1. 权威 CA 在签发证书时，用 **CA 自身的私钥** 对申请者的公钥、域名、有效期等元数据计算哈希并加密生成“数字签名”；\n" +
				"2. 客户端浏览器或操作系统在出厂时预装了全球权威根 CA 的公钥证书；\n" +
				"3. 浏览器访问网站收到证书后，调用内置受信任 CA 的**公钥**对该签名进行解密验签，只要签名校验成功且域名匹配、证书未过期，即可确凿证实该证书确实由正规权威机构签发且未被中间人篡改。\n" +
				"故选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021上半年真题】在 TCP/IP 体系中，用户数据报协议（UDP）的首部固定长度仅为（ ）字节。与 TCP 相比，UDP 校验和字段计算所覆盖的数据范围是（ ）。",
			Options: []string{
				"A. 8 字节；UDP 伪首部、UDP 首部和 UDP 数据有效载荷",
				"B. 20 字节；仅包含 UDP 首部本身",
				"C. 8 字节；仅包含 UDP 数据载荷",
				"D. 12 字节；IP 首部和 UDP 首部",
			},
			Answer: "A",
			Explanation: "【2021上半年真题深度剖析】\n" +
				"1. UDP 首部格式极简，仅包含 4 个字段各占 2 字节，总长固定为 8 字节：\n" +
				"   - 源端口（2B）、目的端口（2B）、长度（2B）、校验和（2B）；\n" +
				"2. 校验和计算范围：在计算校验和时，临时在 UDP 报文前添加一个 12 字节的“伪首部”（包含源IP、目的IP、全0、协议号17、UDP长度），校验和覆盖计算范围包括：**伪首部 + UDP首部 + 实际数据部分**，从而保证端到端的正确传输。\n" +
				"故选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021上半年真题】在 Linux 操作系统中配置 `iptables` 主机防火墙时，若要定义一条过滤规则，严格拒绝所有来自外部子网 192.168.10.0/24 针对本机 SSH 服务（TCP 端口 22）的访问连接请求，应执行的命令为（ ）。",
			Options: []string{
				"A. iptables -A INPUT -s 192.168.10.0/24 -p tcp --dport 22 -j DROP",
				"B. iptables -A OUTPUT -d 192.168.10.0/24 -p tcp --sport 22 -j ACCEPT",
				"C. iptables -I FORWARD -s 192.168.10.0/24 -p udp --dport 22 -j DROP",
				"D. route add -net 192.168.10.0/24 gw 0.0.0.0 reject",
			},
			Answer: "A",
			Explanation: "【2021上半年真题深度剖析】\n" +
				"Linux iptables 经典四表五链语法：\n" +
				"- `-A INPUT`：追加规则到入站链（访问本机服务的流量）；\n" +
				"- `-s 192.168.10.0/24`：指定源 IP 地址段；\n" +
				"- `-p tcp`：匹配 TCP 传输层协议；\n" +
				"- `--dport 22`：指定目的端口为 SSH 默认的 22 端口；\n" +
				"- `-j DROP`：执行目标动作为直接丢弃（或 `-j REJECT` 明确拒绝）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
	)

	// ==========================================
	// 2. 深度扩充：2020-2024 权威考点真题 (30+ 题)
	// ==========================================
	questions = append(questions,
		// 2024真题
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2024上半年真题】Wi-Fi 6（IEEE 802.11ax）标准相比于上一代 Wi-Fi 5（802.11ac），在多用户并发接入性能和信道频谱利用率上实现了巨大飞跃。Wi-Fi 6 引入的最核心的物理层频分多址技术是（ ）。",
			Options: []string{
				"A. OFDMA（正交频分多址）",
				"B. CDMA（码分多址）",
				"C. TDMA（时分多址）",
				"D. CSMA/CD（载波侦听多路访问/碰撞检测）",
			},
			Answer: "A",
			Explanation: "【2024上半年真题深度剖析】\n" +
				"1. Wi-Fi 5 采用的是 OFDM（正交频分复用），在传输数据时，即使数据很小也必须占用整个子载波信道，多设备只能排队轮流发送；\n" +
				"2. Wi-Fi 6 借鉴了 4G/5G 蜂窝网络的 OFDMA（正交频分多址）技术，将信道划分为若干更小的资源单元（RU, Resource Unit）。一个子信道可以同时分配给多个不同终端并行收发数据，多用户并发时延降低高达 75%，是 Wi-Fi 6 最革命性的升级点；\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2024上半年真题】在 IPv4 向 IPv6 平滑演进过渡的混合组网方案中，若要实现“纯 IPv6 客户端”透明访问原有的“纯 IPv4 Web 服务器”，网络边界设备应采用的过渡技术是（ ）。",
			Options: []string{
				"A. NAT64 / DNS64 技术",
				"B. 6to4 自动隧道技术",
				"C. ISATAP 站内自动隧道寻址技术",
				"D. GRE 通用路由封装隧道",
			},
			Answer: "A",
			Explanation: "【2024上半年真题深度剖析】\n" +
				"三大 IPv6 过渡机制适用场景辨析：\n" +
				"1. 隧道技术（6to4、ISATAP、GRE）：用于“IPv6 孤岛跨越 IPv4 海洋”，两端必须都是 IPv6 节点，中间打隧道穿越；\n" +
				"2. 双栈技术（Dual Stack）：节点同时运行 IPv4 和 IPv6 两个协议栈，用于自身同时兼容两类网络；\n" +
				"3. 协议转换（NAT64/DNS64）：当通信双方协议不兼容（一方是纯 IPv6，另一方是纯 IPv4）时，DNS64 将 IPv4 地址合成 IPv6 前缀响应，NAT64 网关执行协议报头转换与地址映射，实现异构协议互访。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2024上半年真题】在两台华为核心交换机部署 VRRP（虚拟路由器冗余协议）实现网关双机热备时，配置了 VRRP 备份组 1，虚拟 IP 为 192.168.1.254。该备份组对外呈现的标准虚拟 MAC 地址格式为（ ）。",
			Options: []string{
				"A. 00-00-5E-00-01-01",
				"B. 00-E0-FC-00-01-01",
				"C. FF-FF-FF-FF-FF-FF",
				"D. 01-00-5E-00-01-01",
			},
			Answer: "A",
			Explanation: "【2024上半年真题深度剖析】\n" +
				"1. VRRP 虚拟 MAC 地址标准规范（RFC 3768）：固定前缀为 `00-00-5E-00-01-XX`，其中最后的 `XX` 表示 VRRP 的虚拟路由器标识符（VRID，以 16 进制表示）；\n" +
				"2. 题目中 VRID 为 1，转换为 16 进制仍为 `01`，因此对应的虚拟 MAC 地址为 `00-00-5E-00-01-01`；\n" +
				"3. 当 Master 路由器发生故障切换时，Backup 路由器接管，虚拟 MAC 保持不变，主机无需刷新 ARP 缓存即可无感漂移。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2024上半年真题】在零信任安全体系（Zero Trust Architecture）中，打破了传统“基于内外网络物理边界进行信任划分”的假设。零信任架构所遵循的最根本的安全基石原则是（ ）。",
			Options: []string{
				"A. 从不信任，始终验证（Never Trust, Always Verify）",
				"B. 只要接入公司内网内线就默认为绝对可信",
				"C. 仅对进入公网的流量进行加密，内网传输无需身份认证",
				"D. 使用复杂的静态口令即可永久免除二次验证",
			},
			Answer: "A",
			Explanation: "【2024上半年真题深度剖析】\n" +
				"零信任核心哲学：\n" +
				"1. 核心理念：“持续验证，永不信任”（Never Trust, Always Verify）。无论流量来自企业内网内部还是外部互联网，默认对任何访问者、设备或应用均不赋予初始信任；\n" +
				"2. 三大核心技术支撑：软件定义边界（SDP）、微隔离（Micro-segmentation）和基于上下文的自适应访问控制（IAM）；\n" +
				"3. 每次访问均需根据当前时间、地理位置、终端合规状态等多维动态属性进行强身份验证和权限最小化赋权。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},

		// 2023真题
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】曼彻斯特编码（Manchester Encoding）和差分曼彻斯特编码常用于以太网和令牌环物理层基带传输。在差分曼彻斯特编码中，每个比特周期中间（ ），而通过（ ）来表示二进制数据的“0”或“1”。",
			Options: []string{
				"A. 始终存在电平跳变用于提取时钟信号；每个比特周期的起始边界处是否有跳变",
				"B. 无任何电平跳变；比特中间的高低电平幅值",
				"C. 只有在传输 0 时才跳变；传输 1 时电平保持静止",
				"D. 发生随机跳变；时钟频率的高低变化",
			},
			Answer: "A",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"经典基带编码考点辨析：\n" +
				"1. 曼彻斯特编码：每个比特中心都有电平跳变，既作为时钟同步信号，又用于表示数据（如高->低表示0，低->高表示1，或反之）；\n" +
				"2. 差分曼彻斯特编码：\n" +
				"   - 比特周期的【正中心】：必定存在电平跳变，该跳变**仅作为接收端的时钟同步信号**；\n" +
				"   - 比特周期的【起始边界】：由边界处是否有跳变决定数据（**有跳变表示 0，无跳变表示 1**，记忆口诀：零变一不变）；\n" +
				"3. 优势：抗干扰能力强，自同步性能好，且在极性反接时依然能正确解码。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】在运行生成树协议（STP IEEE 802.1D）的交换网络中，全网交换机通过交换配置 BPDU 来选举唯一的“根桥”（Root Bridge）。当全网交换机均采用默认的网桥优先级（32768）时，根桥的最终裁决依据是（ ）。",
			Options: []string{
				"A. 具有全网最小物理 MAC 地址的交换机当选为根桥",
				"B. 具有全网最大物理 MAC 地址的交换机当选为根桥",
				"C. 开机运行时间最长的交换机当选为根桥",
				"D. 拥有千兆接口数量最多的交换机当选为根桥",
			},
			Answer: "A",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"1. 网桥ID（Bridge ID, BID）由两部分组成：`BID = 2字节网桥优先级 + 6字节交换机MAC地址`；\n" +
				"2. 根桥选举准则：全网比较所有交换机的 BID，**BID 最小者胜出成为根桥**；\n" +
				"3. 当优先级相同（默认均为 32768）时，系统依次逐字节比对 MAC 地址，**MAC 地址数值最小者**当选根桥。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】在 OSPF 链路状态动态路由协议中，关于多区域架构的描述，错误的是（ ）。",
			Options: []string{
				"A. 所有非骨干区域必须直接物理或逻辑（虚链路 Virtual Link）连接到骨干区域 Area 0，非骨干区域之间禁止直接绕过骨干区交换区域间路由",
				"B. 区域边界路由器（ABR）负责生成 Type 3 汇总 LSA 向其他区域通告",
				"C. 自治系统边界路由器（ASBR）引入外部路由时负责生成 Type 5 外部 LSA 并泛洪到整个 OSPF 域（除末梢区外）",
				"D. 在 OSPF 中，所有路由器都拥有全网所有区域完全相同的完整 LSDB 链路状态数据库",
			},
			Answer: "D",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"考查 OSPF 区域化设计的核心本质：\n" +
				"- 只有在【同一个区域内部】，所有路由器才拥有完全一致的拓扑 LSDB（由 Type 1 和 Type 2 LSA 组成）；\n" +
				"- 跨区域时，ABR 将本区域拓扑计算为路由前缀后，仅以 Type 3 Summary LSA 的形式向外部区域通告，其他区域的路由器根本不知道原区域的内部详细拓扑！\n" +
				"- 因此全网不同区域路由器的 LSDB 是**不相同的**，区域化正是为了降低大规模网络中单个路由器的 SPF 拓扑计算负担。\n" +
				"故 D 选项叙述错误，符合题意。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】SNMP 简单网络管理协议在从 SNMPv1、v2c 演进到 SNMPv3 时，在网络安全管理体系中实现了质的飞跃。SNMPv3 相比前两代最关键的本质增强是（ ）。",
			Options: []string{
				"A. 引入了基于用户的安全模型（USM）和基于视图的访问控制模型（VACM），支持强身份认证与传输数据报文加密",
				"B. 放弃了 UDP 协议，强制改用 TCP 进行三次握手可靠传输",
				"C. 删除了 Trap 异步告警机制，改为管理站轮询",
				"D. 将管理站与代理之间的通信端口固定为 HTTP 80 端口",
			},
			Answer: "A",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"1. SNMPv1 和 SNMPv2c 仅依赖简单的明文共同体名称（Community String，如 public/private）进行认证，报文在网络上明文裸奔，极易被监听篡改；\n" +
				"2. SNMPv3 架构彻底重构了安全子系统：\n" +
				"   - USM（User-based Security Model）：支持对报文完整性校验（HMAC-MD5/SHA）和数据加密（DES/AES）；\n" +
				"   - VACM（View-based Access Control Model）：精确控制特定用户只能查看或修改 MIB 树的指定子分支（细粒度权限控制）；\n" +
				"   - 安全级别支持：noAuthNoPriv（不认证不加密）、authNoPriv（认证不加密）、authPriv（认证且加密）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023下半年真题】在 IPsec 协议族中，封装安全载荷协议（ESP）与认证头协议（AH）相比，最核心的区别是 ESP 能够提供（ ），且在“隧道模式（Tunnel Mode）”下，ESP 加密保护的数据范围是（ ）。",
			Options: []string{
				"A. 数据机密性加密（Encryption）；整个原始 IP 数据报（包含原始 IP 首部和有效载荷）",
				"B. 仅提供数据摘要校验；仅保护传输层 TCP/UDP 首部",
				"C. 能够穿越所有 NAT 设备；仅保护应用层数据",
				"D. 支持无连接模拟；仅保护新建的外部 IP 头部",
			},
			Answer: "A",
			Explanation: "【2023下半年真题深度剖析】\n" +
				"AH 与 ESP 的核心对比：\n" +
				"1. AH（协议号 51）：仅提供数据源认证、完整性校验和防重放，**绝不提供数据加密功能**（有效载荷完全是明文的！）；\n" +
				"2. ESP（协议号 50）：不仅提供认证和完整性校验，还**提供高强度的对称加密保护（机密性）**；\n" +
				"3. 隧道模式下的封装结构：在两个网关之间通信时，隧道模式会在原始数据报外部加上一个全新的公网 IP 头，ESP 会将**整个原始 IP 数据报（原始IP头+TCP/UDP头+数据）完全加密**，并在尾部加上 ESP Trailer 和 ESP Auth。外部黑客在公网上抓包只能看到公网新 IP 头，对内网拓扑一无所知。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023上半年真题】某网络工程师需要将四个连续的 C 类子网：`192.168.16.0/24`、`192.168.17.0/24`、`192.168.18.0/24`、`192.168.19.0/24` 通过 CIDR 路由汇聚技术合并为一条超网聚合路由，该聚合后的网络地址及掩码应为（ ）。",
			Options: []string{
				"A. 192.168.16.0/22",
				"B. 192.168.16.0/21",
				"C. 192.168.0.0/20",
				"D. 192.168.18.0/22",
			},
			Answer: "A",
			Explanation: "【2023上半年真题深度剖析】\n" +
				"CIDR 路由汇聚二进制拆解：\n" +
				"前两个字节 192.168 均相同（占 16 位），展开第三个字节：\n" +
				"- 16 = 0001 0000\n" +
				"- 17 = 0001 0001\n" +
				"- 18 = 0001 0010\n" +
				"- 19 = 0001 0011\n" +
				"观察前缀：四个数字的前 6 位完全相同（均为 `000100`），后 2 位发生变化（00 到 11，共覆盖 4 个连续子网）。\n" +
				"因此共同前缀位数为：前两字节 16 位 + 第三字节前 6 位 = 22 位（/22 掩码）。\n" +
				"汇聚后的网络地址即共同前缀补 0：`192.168.16.0/22`（掩码为 255.255.252.0）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023上半年真题】在 DHCP 协议运行机制中，当客户端获得的 IP 地址租用期（Lease Time）达到（ ）时，客户端会自动向为其分配 IP 的 DHCP 服务器发送单播 DHCP Request 报文申请租约更新。",
			Options: []string{
				"A. 50%（T1 定时器）",
				"B. 87.5%（T2 定时器）",
				"C. 100%（租约完全到期）",
				"D. 25%",
			},
			Answer: "A",
			Explanation: "【2023上半年真题深度剖析】\n" +
				"DHCP 租约更新机制两大关键时间节点（考频极高）：\n" +
				"1. **T1 续约点（达到 50% 时）**：客户端以**单播（Unicast）**方式直接向最初分配地址的 DHCP 服务器发送 `DHCP Request` 报文，请求刷新租期。若服务器应答 ACK，则租期重置为 100%；\n" +
				"2. **T2 续约点（达到 87.5% 时）**：若服务器无响应，租期消耗到 87.5% 时，客户端认为原服务器可能故障，开始向全网发送**广播（Broadcast）** `DHCP Request` 报文，请求网络中任何一台 DHCP 服务器代为续约；\n" +
				"3. 若到 100% 仍未得到任何响应，客户端必须立即停用该 IP，重新进入 Discover 阶段。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023上半年真题】华为交换机特有的 Hybrid 端口模式具有极高的灵活性。若在 GigabitEthernet 0/0/1 接口下执行了如下配置：\n```text\nport link-type hybrid\nport hybrid pvid vlan 10\nport hybrid untagged vlan 10 20\n```\n当该端口从外部 PC 收到一个不带任何 802.1Q 标签的普通数据帧，并在向外转发时发往属于 VLAN 20 的终端，交换机对该帧的处理流程为（ ）。",
			Options: []string{
				"A. 接收时打上 VLAN 10 的标签进入交换矩阵；在发送出该端口时剥离 VLAN 10/20 的标签以标准无标签二层帧发出",
				"B. 接收时不打任何标签直接广播；发送时强制打上 VLAN 20 标签",
				"C. 直接丢弃该数据帧，因为 PC 不能发送 VLAN 10 数据",
				"D. 将该帧自动封装为 GRE 报文转发到路由器",
			},
			Answer: "A",
			Explanation: "【2023上半年真题深度剖析】\n" +
				"华为 Hybrid 端口收发规则经典考点：\n" +
				"1. **接收未经标记（Untagged）的帧**：交换机强制为该数据帧打上该接口的 **PVID** 标签（此处配置 `pvid vlan 10`，故打上 VLAN 10 标签进入内部总线）；\n" +
				"2. **发送数据帧出端口**：\n" +
				"   - 若数据帧携带的 VLAN ID 在 `untagged` 列表中（配置了 `untagged vlan 10 20`），交换机在向外发送前**将该 VLAN Tag 强行剥除（Strip Tag）**，以普通原始无 Tag 帧发送给 PC；\n" +
				"   - 若在 `tagged` 列表中则保留 Tag 发送；若都不在则直接丢弃；\n" +
				"3. 因此发给 PC 时剥离标签，PC 能够正常解析。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2023上半年真题】在 Linux 操作系统中部署基于 BIND 的 DNS 域名解析服务，某正向解析区域数据文件中包含如下配置条目：\n```text\n$TTL 86400\n@   IN   SOA   ns1.test.com.  admin.test.com. (\n               2023051001 ; Serial\n               3600       ; Refresh\n               1800       ; Retry\n               604800     ; Expire\n               86400 )    ; Minimum\n```\n其中配置项 `Refresh 3600` 代表的准确技术含义是（ ）。",
			Options: []string{
				"A. 辅域名服务器（Slave DNS）每隔 3600 秒主动向主域名服务器（Master DNS）查询 SOA 记录以检查区域数据是否有更新",
				"B. 主域名服务器每隔 3600 秒重启一次进程",
				"C. 客户端缓存 DNS 解析记录的最大时间为 3600 秒",
				"D. 解析失败后客户端重试等待的时间为 3600 秒",
			},
			Answer: "A",
			Explanation: "【2023上半年真题深度剖析】\n" +
				"BIND SOA（Start of Authority）记录参数详解：\n" +
				"1. `Serial`：区域文件的版本序列号。主服务器修改数据后递增该序号；\n" +
				"2. `Refresh`（刷新间隔）：**辅助（从）DNS 服务器**依据此时间间隔（3600 秒 = 1 小时）定期联系主服务器，检查 Serial 是否增大，若增大则触发区域传送同步最新记录；\n" +
				"3. `Retry`（重试间隔）：从服务器联系主服务器失败后，等待重试的时间（1800 秒）；\n" +
				"4. `Expire`（过期失效时间）：若从服务器连续无法联系上主服务器超过该时间（604800 秒 = 7 天），从服务器认为主数据已作废，停止对外应答；\n" +
				"5. `Minimum/Negative Caching TTL`：否定缓存保留时长。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},

		// 2022真题
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022下半年真题】关于光纤传输介质在现代通信网络中的物理特性，下列叙述中正确的是（ ）。",
			Options: []string{
				"A. 单模光纤（SMF）纤芯较细（通常为 9μm 左右），采用半导体激光器（LD）作为光源，模间色散极小，适合数十公里以上的长途骨干网传输",
				"B. 多模光纤（MMF）由于模间色散低，传输距离远优于单模光纤",
				"C. 单模光纤常采用发光二极管（LED）作为光源，工作波长为 850nm",
				"D. 光纤传输全双工通信时，必须且只能依靠单根光纤内部的不同颜色进行区分",
			},
			Answer: "A",
			Explanation: "【2022下半年真题深度剖析】\n" +
				"单模光纤 vs 多模光纤考点对照表：\n" +
				"1. **单模光纤（SMF）**：\n" +
				"   - 芯径极细（8~10μm，标称 9μm）；\n" +
				"   - 光源：半导体激光器（LD）；\n" +
				"   - 传输波长：1310nm、1550nm；\n" +
				"   - 特点：光线沿直线无反射传播，**无模间色散**，衰耗极低，传输数十到上百公里，用于广域骨干网与城域网；\n" +
				"2. **多模光纤（MMF）**：\n" +
				"   - 芯径较粗（50μm 或 62.5μm）；\n" +
				"   - 光源：发光二极管（LED）或垂直腔面发射激光器（VCSEL）；\n" +
				"   - 传输波长：850nm、1300nm；\n" +
				"   - 特点：存在多条不同入射角的光线全反射传播，**模间色散严重**，距离受限在数百米内，主要用于数据中心及楼宇综合布线。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022下半年真题】TCP 协议采用基于滑动窗口的拥塞控制机制。在连接建立初期，拥塞窗口 cwnd 从 1 个 MSS 开始，采用“慢启动（Slow Start）”算法。在慢启动阶段，每当收到一个对新报文段的 ACK 确认时，拥塞窗口 cwnd 的增长规律是（ ）。",
			Options: []string{
				"A. 线性增长，每个往返时间 RTT 增加 1 个 MSS",
				"B. 指数增长，每经过一个往返时间 RTT，拥塞窗口翻倍（乘 2）",
				"C. 保持固定大小不变，直到网络超时",
				"D. 随机增加 1 到 10 个 MSS",
			},
			Answer: "B",
			Explanation: "【2022下半年真题深度剖析】\n" +
				"TCP 拥塞控制经典算法全过程：\n" +
				"1. **慢启动阶段（Slow Start）**：初始 cwnd=1。每收到 1 个确认，cwnd+=1。因此在一个 RTT 周期内，每发出去的一批报文全部被确认后，**cwnd 大小整整翻倍（按 1, 2, 4, 8, 16 指数级暴增）**；\n" +
				"2. **拥塞避免阶段（Congestion Avoidance）**：当 cwnd 达到慢启动门限 `ssthresh` 时，算法自动切换为拥塞避免，此时每个 RTT 只增加 1 个 MSS（由指数增长切换为**加法线性增长**，防止网络瞬间被挤爆）；\n" +
				"故正确答案选 B。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022下半年真题】某企业出口路由器通过单根光纤 PPPoE 拨号接入互联网，仅获得一个动态公网 IP 地址。网络工程师在华为路由器出口接口上配置 NAT 功能以实现内网主机共享上网，所采用的最简洁合理的配置命令是（ ）。",
			Options: []string{
				"A. `nat outbound 2000`（Easy-IP 模式）",
				"B. `nat outbound 2000 address-group 1 no-pat`",
				"C. `nat server protocol tcp global current-interface 80 inside 192.168.1.1 80`",
				"D. `ip nat inside source static 192.168.1.1 202.100.1.1`",
			},
			Answer: "A",
			Explanation: "【2022下半年真题深度剖析】\n" +
				"华为 NAT 工作模式考点分析：\n" +
				"1. **Easy-IP 模式**：通过在出接口直接执行 `nat outbound <acl号>`，直接借用该接口当前获得的公网 IP 地址进行 NAPT 端口转换，**完全无需创建地址池（address-group）**，特别适合拨号获取动态公网 IP 或单公网 IP 的出口组网；\n" +
				"2. `address-group no-pat`：静态一对一转换，不复用端口，一个公网 IP 只能给一台内网主机用，不符合共享上网需求；\n" +
				"3. `nat server`：用于向外网发布内网服务器的端口映射。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022上半年真题】若信道带宽为 4000Hz，采用无噪声理想信道模型。若采用调制技术使每个码元携带 16 种不同的离散电平状态，根据奈奎斯特准则（Nyquist Theorem），该信道的最高理论数据传输速率为（ ）。",
			Options: []string{
				"A. 32000 bps（32 kbps）",
				"B. 16000 bps（16 kbps）",
				"C. 64000 bps（64 kbps）",
				"D. 8000 bps（8 kbps）",
			},
			Answer: "A",
			Explanation: "【2022上半年真题深度剖析】\n" +
				"奈奎斯特准则无噪信道极限计算公式：\n" +
				"$$C = 2 \\times B \\times \\log_2(N)$$\n" +
				"其中：\n" +
				"- 带宽 $B = 4000\\text{ Hz}$；\n" +
				"- 状态数 $N = 16$ 种，每个码元携带的比特数 $= \\log_2(16) = 4\\text{ bit}$；\n" +
				"- 极限速率 $C = 2 \\times 4000 \\times 4 = 32000\\text{ bps} = 32\\text{ kbps}$。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022上半年真题】标准 IEEE 802.1Q 帧封装格式中，在传统以太网帧的源 MAC 地址与类型/长度字段之间插入了 4 个字节的 VLAN Tag。其中用于标明该数据帧所属具体 VLAN 的 VLAN ID（VID）字段占用的比特位数是（ ）。",
			Options: []string{
				"A. 12 位（取值范围 1 ~ 4094）",
				"B. 8 位（取值范围 1 ~ 254）",
				"C. 16 位（取值范围 1 ~ 65535）",
				"D. 3 位（取值范围 0 ~ 7）",
			},
			Answer: "A",
			Explanation: "【2022上半年真题深度剖析】\n" +
				"IEEE 802.1Q Tag 4 字节（32 位）内部结构剖析：\n" +
				"1. **TPID（标签协议标识符）**：占 16 位，固定值为 `0x8100`，交换机据此判断该帧携带 802.1Q 标签；\n" +
				"2. **TCI（控制信息）**：占 16 位，进一步细分为：\n" +
				"   - **PRI（优先级，802.1p）**：占 3 位，用于 QoS 区分 8 种服务优先级（0~7）；\n" +
				"   - **CFI / DEI（规范格式指示符）**：占 1 位；\n" +
				"   - **VLAN ID（VID）**：**占 12 位**。$2^{12} = 4096$，其中 0 和 4095 保留，实际合法可用 VLAN ID 范围为 **1 ~ 4094**。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022上半年真题】在 BGP 路由属性中，Local_Preference（本地优先级）和 MED（多出口区分度）是控制出入站流量的重要属性。下列关于两者作用范围和特性的叙述中，正确的是（ ）。",
			Options: []string{
				"A. Local_Preference 用于控制本 AS 流量流出外部的优选出口，仅在 IBGP 对等体间传递；MED 用于影响相邻外部 AS 流入本 AS 的路径选择",
				"B. Local_Preference 数值越小越优先，MED 数值越大越优先",
				"C. Local_Preference 会跨越多个连续的 EBGP 自治系统全局泛洪",
				"D. MED 属性是公认必遵属性，每个 BGP 更新报文必须携带",
			},
			Answer: "A",
			Explanation: "【2022上半年真题深度剖析】\n" +
				"BGP 两大核心流量工程属性对比：\n" +
				"1. **Local_Preference（本地优先级）**：\n" +
				"   - 作用：控制【本 AS 内的主机出网】时从哪台路由器出去；\n" +
				"   - 传播范围：**仅在同一个 AS 内部的 IBGP 对等体之间传递**，绝对不会通告给 EBGP；\n" +
				"   - 选路规则：**数值越大越优先**（默认 100）；\n" +
				"2. **MED（Multi-Exit Discriminator）**：\n" +
				"   - 作用：向相邻 AS 的邻居建议【对方进我方 AS】时走哪个入口；\n" +
				"   - 传播范围：在相邻两个 AS 之间传递，收到该 MED 的 AS 默认不会将其跨 AS 传递给第三个 AS；\n" +
				"   - 选路规则：**数值越小越优先**（类似于开销 Cost）。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2022上半年真题】某华为网络设备配置了两条静态路由：\n```text\nip route-static 10.0.0.0 255.0.0.0 192.168.1.1\nip route-static 10.0.0.0 255.0.0.0 192.168.2.1 preference 100\n```\n下列关于这两条路由在设备路由表中状态的叙述中，正确的是（ ）。",
			Options: []string{
				"A. 正常情况下下一跳 192.168.1.1 写入活跃路由表负责转发；当其链路故障 Down 时，下一跳 192.168.2.1 的浮动静态路由自动激活接管流量",
				"B. 两条路由会形成等价负载分担（ECMP），流量按 1:1 双活轮询转发",
				"C. 优先级 100 的路由优先写入路由表，优先级 60 的路由被忽略",
				"D. 属于配置冲突非法命令，系统会自动拒绝第二条命令的输入",
			},
			Answer: "A",
			Explanation: "【2022上半年真题深度剖析】\n" +
				"华为 VRP 浮动静态路由（Floating Static Route）原理：\n" +
				"1. 华为静态路由默认优先级（Preference）为 **60**；\n" +
				"2. 第一条路由未显式指定 preference，默认优先级为 60；第二条路由显式指定 preference 为 100；\n" +
				"3. 路由表中遵循**优先级数值越小越优**的原则。因此平时只有优先级为 60 的主路由装入 FIB 转发平面，第二条优先级为 100 的路由作为备份“隐藏”在后台（浮动）；\n" +
				"4. 一旦主接口链路故障协议 Down，系统毫秒级将备份路由浮现（Floating）写入活跃表，实现故障热备冗余。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},

		// 2021真题
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021下半年真题】数据通信中采用 CRC（循环冗余校验码）进行差错检错。若待发送的原始二进制信息位为 `101001`，约定的生成多项式为 $G(X) = X^3 + X^2 + 1$，则经过模 2 除法计算得出的 FCS（帧校验序列）为（ ）。",
			Options: []string{
				"A. 001",
				"B. 101",
				"C. 011",
				"D. 110",
			},
			Answer: "A",
			Explanation: "【2021下半年真题深度剖析】\n" +
				"CRC 模 2 运算严谨推导：\n" +
				"1. 生成多项式 $G(X) = X^3 + X^2 + 1 = 1 \\cdot X^3 + 1 \\cdot X^2 + 0 \\cdot X^1 + 1 \\cdot X^0$，对应二进制除数为 `1101`（共 4 位，最高阶为 3）；\n" +
				"2. 在原始信息 `101001` 末尾补阶数个（3 个）0，得到被除数：`101001000`；\n" +
				"3. 进行模 2 除法（不借位的按位异或运算 XOR）：\n" +
				"   - 101001000 XOR 1101 = 011101000\n" +
				"   - 11101000 XOR 1101 = 00111000\n" +
				"   - 111000 XOR 1101 = 001100\n" +
				"   - 1100 XOR 1101 = 0001\n" +
				"4. 最终余数为 3 位：`001`，即校验序列 FCS。\n" +
				"故正确答案选 A。",
			Difficulty: 3,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021下半年真题】在 OSPF 网络规划中，若某分支机构区域内部的路由器配置性能较低，网络管理员希望该区域既不接收来自其他区域的外部自治系统路由（Type 5 LSA），又无需获知其他区域的具体网段路由（Type 3 汇总 LSA），仅保留一条默认路由访问外界，应将该区域规划配置为（ ）。",
			Options: []string{
				"A. Totally Stubby Area（完全末梢区域）",
				"B. Stub Area（普通末梢区域）",
				"C. NSSA（非纯末梢区域）",
				"D. Backbone Area（骨干区域）",
			},
			Answer: "A",
			Explanation: "【2021下半年真题深度剖析】\n" +
				"OSPF 四大特殊区域特性严谨对比：\n" +
				"1. **Stub 区域（末梢区）**：过滤 Type 4 和 Type 5 外部路由，ABR 会向内通告 Type 3 区域间路由以及一条 Type 3 默认路由；\n" +
				"2. **Totally Stub 区域（完全末梢区）**：**最极致的精简！不仅过滤 Type 4/5 外部路由，连 Type 3 汇总路由也全部阻断**，只允许一条由 ABR 自动生成的 Type 3 默认路由（0.0.0.0/0）进入该区域，区域内路由表极度纯净，大幅释放低端路由器内存；\n" +
				"3. **NSSA 区域**：允许引入少量外部路由（以 Type 7 通告并在 ABR 转换为 Type 5）；\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021下半年真题】在双绞线综合布线工程中，两端均采用 T568B 标准压接的水晶头跳线称为“直通线”，一端采用 T568A 另一端采用 T568B 压接的称为“交叉线”。在百兆以太网（100BASE-TX）标准中，双绞线实际用于收发数据的核心线对引脚编号是（ ）。",
			Options: []string{
				"A. 1、2、3、6 引脚",
				"B. 1、2、7、8 引脚",
				"C. 4、5、7、8 引脚",
				"D. 全部 8 根引脚必须同时参与",
			},
			Answer: "A",
			Explanation: "【2021下半年真题深度剖析】\n" +
				"百兆与千兆以太网物理引脚标准：\n" +
				"1. **10BASE-T / 100BASE-TX（百兆及以下）**：双绞线 8 芯中**实际只使用了 4 芯（即 1、2、3、6 号引脚）**：\n" +
				"   - 1 号和 2 号引脚用于发送数据（Tx+、Tx-）；\n" +
				"   - 3 号和 6 号引脚用于接收数据（Rx+、Rx-）；\n" +
				"   - 其余 4、5、7、8 引脚保留或用于 PoE 供电；\n" +
				"2. **1000BASE-T（千兆以太网）**：8 根引脚全部同时参与全双工双向数据传输（每对线同时发收，4对*250Mbps = 1000Mbps）；\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2021上半年真题】FTP（文件传输协议）在工作时使用两个独立的 TCP 端口。在主动模式（PORT 模式）下，客户端连接服务器的 21 端口建立控制连接，当进行文件列表或数据传输时，服务器主动向客户端发起数据连接所使用的固定源端口号为（ ）。",
			Options: []string{
				"A. 20 端口",
				"B. 21 端口",
				"C. 80 端口",
				"D. 大于 1024 的随机高位端口",
			},
			Answer: "A",
			Explanation: "【2021上半年真题深度剖析】\n" +
				"FTP 双端口与双模式机制考点：\n" +
				"1. 控制连接：始终由客户端向服务器的 TCP **21** 端口发起，用于发送登录命令和控制信令；\n" +
				"2. 数据连接模式差异：\n" +
				"   - **主动模式（PORT）**：客户端通过控制通道向服务器告知自己的开放端口 N，**服务器固定使用本地 TCP 20 端口**作为源端口，主动向客户端的端口 N 发起数据连接；\n" +
				"   - **被动模式（PASV）**：服务器开放一个随机高位端口（>1024）并通知客户端，客户端主动发起连接，避开客户端防火墙阻拦。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},

		// 2020真题
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2020下半年真题】点对点协议（PPP）在广域网串行链路上广泛应用。PPP 协议提供了 PAP 和 CHAP 两种身份验证方式。关于这两种认证机制的安全性对比，正确的是（ ）。",
			Options: []string{
				"A. PAP 采用明文二次握手认证，密码在信道上明文传输；CHAP 采用基于 MD5 挑战-响应的三次握手，密码不直接在网络上传输，安全性更高",
				"B. PAP 采用公钥加密，比 CHAP 更加安全",
				"C. CHAP 采用纯明文传输，只适用于单向认证",
				"D. PAP 无法在华为设备上配置启用",
			},
			Answer: "A",
			Explanation: "【2020下半年真题深度剖析】\n" +
				"PPP 认证机制考点对照：\n" +
				"1. **PAP（密码认证协议）**：二次握手（被认证方主动发用户名和明文密码 -> 认证方回复 ACK/NAK），密码在链路上**未经任何加密裸奔传输**，极易被窃听抓包；\n" +
				"2. **CHAP（质询握手认证协议）**：三次握手机制：\n" +
				"   - 认证方发送一段随机生成的 Challenge（质询码）；\n" +
				"   - 被认证方将该质询码与自身私有密码合并后，计算 **MD5 哈希单向摘要值** 作为 Response 回传；\n" +
				"   - 认证方在本地使用保存的密码执行同样计算并对比；\n" +
				"   - **在整个过程中真实的密码绝不在信道上发送半个字节**，且每次质询码随机变化可天然抵御重放攻击。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2020下半年真题】RIP 是一种经典的基于距离矢量的内部网关协议，采用跳数（Hop Count）作为度量值。为了防止路由环路（Routing Loop），RIP 协议规定路由的最大有效跳数为（ ），当度量值达到（ ）时即判定为不可达。",
			Options: []string{
				"A. 15 跳；16 跳",
				"B. 16 跳；17 跳",
				"C. 7 跳；8 跳",
				"D. 255 跳；256 跳",
			},
			Answer: "A",
			Explanation: "【2020下半年真题深度剖析】\n" +
				"RIP 防环机制与度量值定义：\n" +
				"1. 最大有效跳数：**15 跳**（限制网络规模半径，适用于小型局域网络）；\n" +
				"2. 当一条路由的跳数增加到 **16 跳** 时，RIP 判定该路由为“无限大（Infinity）/不可达”，立即启动垃圾收集定时器准备将其彻底清除，防止在出现环路时跳数无限计数（Count to Infinity）；\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "历年真题套卷（2021-2024）",
			Type:    "single",
			Title:   "【2020下半年真题】在华为交换机接入层端口配置“端口安全（Port Security）”特性时，网络管理员执行了 `port-security mac-address sticky` 命令。该命令的核心功能是（ ）。",
			Options: []string{
				"A. 将接口动态学习到的 MAC 地址自动转换为安全 Sticky MAC 并持久保存到配置文件中，设备重启后无需重新学习",
				"B. 强制清除该端口绑定的所有静态 MAC 地址",
				"C. 将交换机全局所有端口都锁定为只允许单一主机通信",
				"D. 自动为该端口接入的终端分配静态 IP 地址",
			},
			Answer: "A",
			Explanation: "【2020下半年真题深度剖析】\n" +
				"华为交换机 Sticky MAC（粘性 MAC）实战考点：\n" +
				"1. 普通安全动态 MAC 地址：交换机学到后保存在内存中，老化时间到期或交换机重启后会全部丢失，必须重新学习；\n" +
				"2. `sticky` 粘性 MAC 特性：当端口使能该功能后，交换机自动将接口动态截获到的合法终端 MAC 地址直接写入到**当前运行配置（Current Configuration）**中；\n" +
				"3. 保存配置（`save`）后，这些 MAC 条目写入 Flash，交换机重启后条目依然牢固生效，杜绝了冒名顶替接入的安全隐患。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
		},

		// 历年真题专业英语专项 (71-75 题必考真题)
		Question{
			Subject: "英语专项",
			Domain:  "历年真题英文专项",
			Type:    "single",
			Title:   "【历年真题 71-75 选萃】Software-Defined Networking (SDN) is an architecture that aims to make networks agile and flexible. The core principle of SDN is the separation of the network ( ) plane from the data ( ) plane.",
			Options: []string{
				"A. control; forwarding",
				"B. physical; logical",
				"C. hardware; software",
				"D. application; transport",
			},
			Answer: "A",
			Explanation: "【软考专业英语真题深度解析】\n" +
				"【题干释义】：软件定义网络（SDN）是一种旨在使网络更加敏捷和灵活的架构。SDN 的核心原则是将网络的（控制）平面与数据（转发）平面进行物理与逻辑上的彻底分离。\n" +
				"【技术词汇】：\n" +
				"- `control plane`：控制平面（负责路由计算与策略下发，如 OpenFlow 控制器）；\n" +
				"- `forwarding / data plane`：转发平面 / 数据平面（负责基于流表线速转发报文的交换机硬件）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
			WordPhonetic: "/kənˈtroʊl pleɪn/",
			WordAudioText: "control plane and forwarding plane",
		},
		Question{
			Subject: "英语专项",
			Domain:  "历年真题英文专项",
			Type:    "single",
			Title:   "【历年真题 71-75 选萃】A ( ) is a dedicated network security device that monitors incoming and outgoing network traffic and decides whether to allow or block specific traffic based on a defined set of security rules.",
			Options: []string{
				"A. firewall",
				"B. repeater",
				"C. hub",
				"D. bridge",
			},
			Answer: "A",
			Explanation: "【软考专业英语真题深度解析】\n" +
				"【题干释义】：（防火墙）是一种专用的网络安全设备，它监控进出网络的流量，并根据预定义的一组安全策略规则决定是否允许或阻止特定流量。\n" +
				"【技术词汇】：\n" +
				"- `firewall`：防火墙；\n" +
				"- `repeater`：中继器；\n" +
				"- `hub`：集线器；\n" +
				"- `bridge`：网桥。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
			WordPhonetic: "/ˈfaɪərwɔːl/",
			WordAudioText: "firewall is a network security device",
		},
		Question{
			Subject: "英语专项",
			Domain:  "历年真题英文专项",
			Type:    "single",
			Title:   "【历年真题 71-75 选萃】Border Gateway Protocol (BGP) is classified as a ( ) routing protocol, which maintains path information that gets dynamically updated between Autonomous Systems (AS).",
			Options: []string{
				"A. path-vector",
				"B. link-state",
				"C. distance-vector",
				"D. hybrid-state",
			},
			Answer: "A",
			Explanation: "【软考专业英语真题深度解析】\n" +
				"【题干释义】：边界网关协议（BGP）被归类为一种（路径矢量）路由协议，它维护在各个自治系统（AS）之间动态更新的完整路径信息。\n" +
				"【技术词汇】：\n" +
				"- `path-vector`：路径矢量路由协议（BGP 专属特征，携带 AS_Path 路径列表防止环路）；\n" +
				"- `link-state`：链路状态（如 OSPF, IS-IS）；\n" +
				"- `distance-vector`：距离矢量（如 RIP）。\n" +
				"故正确答案选 A。",
			Difficulty: 2,
			WordPhonetic: "/pæθ ˈvɛktər/",
			WordAudioText: "path-vector routing protocol",
		},
		Question{
			Subject: "英语专项",
			Domain:  "历年真题英文专项",
			Type:    "single",
			Title:   "【历年真题 71-75 选萃】In cryptography, ( ) encryption uses the same secret key for both encrypting plaintext and decrypting ciphertext, providing high performance for bulk data transmission.",
			Options: []string{
				"A. symmetric",
				"B. asymmetric",
				"C. public-key",
				"D. hash-based",
			},
			Answer: "A",
			Explanation: "【软考专业英语真题深度解析】\n" +
				"【题干释义】：在密码学中，（对称）加密在加密明文和解密密文时使用相同的密钥，为大批量数据传输提供高性能。\n" +
				"【技术词汇】：\n" +
				"- `symmetric encryption`：对称加密（如 AES, DES, 3DES）；\n" +
				"- `asymmetric encryption`：非对称加密（如 RSA, ECC）；\n" +
				"- `plaintext / ciphertext`：明文 / 密文。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
			WordPhonetic: "/sɪˈmɛtrɪk/",
			WordAudioText: "symmetric encryption uses the same secret key",
		},

		// ==========================================
		// 3. 桌面运维转型专项：基础入门与过渡真题 (Lv.1 简单)
		// ==========================================
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】在 Windows 客户端排查网络故障时，执行 `ipconfig` 发现本机网卡获取到的 IP 地址为 `169.254.34.12`，子网掩码为 `255.255.0.0`。出现该现象的最根本原因是（ ）。",
			Options: []string{
				"A. 本机向局域网广播发起 DHCP 请求，但在租约超时前未能收到任何 DHCP 服务器的响应，由 Windows 系统自动启用了 APIPA（自动专用 IP 寻址）机制",
				"B. 路由器主动将内网用户的 IP 自动修改为 169.254 网段以实施安全隔离",
				"C. 本地网卡硬件芯片已经发生不可逆的物理短路损坏",
				"D. 该 IP 属于公网合法地址，说明 PC 已经成功直连互联网",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"1. **现象本质**：169.254.0.0/16 是 IANA 专门保留的 **APIPA（Automatic Private IP Addressing，自动专用 IP 寻址）** 专用地址段；\n" +
				"2. **触发机制**：当 Windows 客户端网卡配置为“自动获取 IP 地址”时，在开机或网卡重启后会广播发送 DHCP Discover 报文。如果在限定等待周期内没有收到任何 DHCP Offer 响应（例如：DHCP 服务器挂了、接入交换机接口 VLAN 配错、网线脱落或地址池已分配耗尽），Windows 就会自动从 169.254.0.1 到 169.254.255.254 中随机选取一个未被占用的 IP 作为临时兜底，掩码固定为 255.255.0.0；\n" +
				"3. **网工排错推导**：看到 169.254，第一反应是**链路二层不通**或**DHCP 服务异常**，切忌盲目怀疑网卡硬件坏了！\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】在电脑命令提示符中执行 `ping 127.0.0.1` 命令若能够收到持续正常的回复，在网络协议分层排查体系中，确凿证明了（ ）。",
			Options: []string{
				"A. 本地操作系统的 TCP/IP 协议栈驱动和网络软件组件工作正常，该数据包完全在内核环回总线处理，并未真正通过物理网卡向外部网线发送",
				"B. 本机到外部互联网出口路由器的物理光纤绝对畅通",
				"C. 局域网内的 DNS 服务器正在正常提供递归域名解析",
				"D. 本机的物理网卡水晶头接触良好且外部交换机已正常供电",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"1. `127.0.0.1` 属于标准 A 类回送地址（Loopback Address），任何发往 `127.0.0.0/8` 网段的流量，操作系统内核在网络层（IP 层）就会直接将其内部截获并环回给本机上层协议（TCP/UDP）；\n" +
				"2. 能够 Ping 通 127.0.0.1 仅能证明：**本机的 TCP/IP 协议栈内核驱动程序安装正常且配置未损坏**；\n" +
				"3. 数据完全没有经过物理网卡 PHY 芯片，更没有发射到网线外部。因此即使把网线拔掉、交换机断电，`ping 127.0.0.1` 依然是 100% 能通的！\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】公司某内部业务系统域名更换了新的服务器公网 IP，但部分员工电脑浏览器打开该网站依旧跳转到旧服务器并报错。桌面运维人员在员工 Windows 电脑上执行的最快最有效的刷新缓存命令是（ ）。",
			Options: []string{
				"A. `ipconfig /flushdns`",
				"B. `ipconfig /release`",
				"C. `arp -d *`",
				"D. `netsh winsock reset`",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"1. Windows 客户端为了加快网页访问速度，会在本地 DNS 解析器缓存（DNS Resolver Cache）中暂存最近查询过的域名与其对应的 IP 地址；\n" +
				"2. 当服务器端解析记录更改但本地缓存的 TTL 寿命还未到期时，客户端依然会继续请求旧 IP；\n" +
				"3. 执行 `ipconfig /flushdns` 可以瞬间清空本地操作系统的 DNS 解析器缓存，迫使下一次访问重新向 DNS 服务器发起递归查询获取最新 IP；\n" +
				"4. `ipconfig /release` 是释放 DHCP 地址，`arp -d` 是清空二层 MAC 映射，`netsh winsock reset` 是重置套接字目录。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】网络工程师使用 `tracert`（Windows）或 `traceroute`（Linux）命令排查到达远端服务器的逐跳网络延迟时，该工具在 IP 报文首部中利用的核心字段是（ ），并通过接收沿途路由器回复的（ ）报文来获取节点 IP。",
			Options: []string{
				"A. TTL（生存时间）字段；ICMP 超时（Time Exceeded）报文",
				"B. 校验和字段；ARP 响应报文",
				"C. 首部长度字段；TCP ACK 确认报文",
				"D. 服务类型 TOS 字段；IGMP 组播成员通告",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"Tracert 经典底层工作机制：\n" +
				"1. 发送第 1 组探测包：将 IP 首部的 **TTL 设置为 1**。第 1 跳路由器收到后将 TTL 减 1 变为 0，路由器判定报文超时并丢弃，同时主动向源主机回复一个 **ICMP Time Exceeded（类型 11 代码 0，生存时间超时）** 报文。源主机从而获知第 1 跳路由器的 IP 和往返延迟；\n" +
				"2. 发送第 2 组探测包：将 **TTL 设置为 2**，穿过第 1 跳并在第 2 跳路由器处减为 0 触发超时应答……\n" +
				"3. 依此类推逐跳探测，直至到达目标主机（回复 ICMP 端口不可达或 Echo Reply），从而绘制出端到端完整的路由跳转路径。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】在综合布线工程中，制作标准五类/超五类/六类双绞线网线时，广泛采用的 EIA/TIA 568B 标准水晶头压接线序排列，从 1 脚到 8 脚的准确顺序是（ ）。",
			Options: []string{
				"A. 白橙、橙、白绿、蓝、白蓝、绿、白棕、棕",
				"B. 白绿、绿、白橙、蓝、白蓝、橙、白棕、棕",
				"C. 白橙、绿、白绿、蓝、白蓝、橙、白棕、棕",
				"D. 橙、白橙、绿、白绿、蓝、白蓝、棕、白棕",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"网工与运维必背双绞线线序标准口诀：\n" +
				"1. **T568B 线序（最常用通用标准）**：\n" +
				"   - **1.白橙、2.橙、3.白绿、4.蓝、5.白蓝、6.绿、7.白棕、8.棕**（口诀：橙蓝绿棕，白在前全在后，四六对调）；\n" +
				"2. **T568A 线序**：\n" +
				"   - 1.白绿、2.绿、3.白橙、4.蓝、5.白蓝、6.橙、7.白棕、8.棕（A 与 B 相比就是 1-3、2-6 绿色和橙色对调）；\n" +
				"3. 直通线两端均为 568B；交叉线一端 568A 另一端 568B。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】主机 A 的 IP 为 `192.168.1.100/24`，默认网关为 `192.168.1.1`。当主机 A 试图向公网 Web 服务器 `202.108.22.5` 发送 HTTP 请求时，主机 A 在封装二层以太网数据帧时，目的 MAC 地址填写的是（ ）。",
			Options: []string{
				"A. 默认网关 192.168.1.1 对应的物理 MAC 地址（通过本地 ARP 解析获取）",
				"B. 目标网站服务器 202.108.22.5 的真实物理 MAC 地址",
				"C. 全 F 的二层广播地址（FF-FF-FF-FF-FF-FF）",
				"D. 主机 A 自身的物理 MAC 地址",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"跨网段二层转发与默认网关核心铁律：\n" +
				"1. **子网与下一跳判定**：主机 A 用自身的掩码 `/24` 计算，发现目标 IP `202.108.22.5` 与本机不在同一子网（非同网段）；\n" +
				"2. **交给网关**：非同网段通信，主机无法直接通过 ARP 跨越互联网去获取远端服务器的 MAC 地址。主机 A 的唯一选择就是把数据包送交给**默认网关（Default Gateway）**！\n" +
				"3. **二三层封装分离**：在三层 IP 头中，源 IP 是主机 A，目的 IP 依然是最终服务器 `202.108.22.5`；但在二层以太网帧头中，目的 MAC 地址必须填写**默认网关 192.168.1.1 的 MAC 地址**！\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】传统早期网络使用的“集线器（Hub）”与现代局域网核心设备“二层交换机（Switch）”在网络冲突域（Collision Domain）与广播域（Broadcast Domain）的物理隔离特性上，本质区别是（ ）。",
			Options: []string{
				"A. 集线器所有端口共享同一个冲突域和广播域；二层交换机每个端口都是一个独立的冲突域，但所有端口默认处于同一个广播域",
				"B. 集线器能够彻底隔离广播风暴，交换机不能",
				"C. 集线器支持全双工线速转发，交换机只能半双工轮流发送",
				"D. 二层交换机每个端口都会自动成为一个独立的广播域",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"集线器 vs 交换机核心对比矩阵：\n" +
				"1. **集线器（Hub）**：工作在物理层（L1），本质就是一个多端口中继器。任何一个端口发出的电信号会被无脑放大并广播给所有其他端口，所有端口**共享同一个冲突域（容易产生 CSMA/CD 碰撞），共享同一个广播域**；\n" +
				"2. **二层交换机（Switch）**：工作在数据链路层（L2），基于 MAC 地址表进行硬件 ASIC 芯片级定向转发：\n" +
				"   - **每个端口都是一个独立的冲突域**（端口间互不干扰，支持全双工线速通信）；\n" +
				"   - 但在没有划分 VLAN 的情况下，广播帧（目标全 F）依然会被泛洪到所有端口，因此**所有端口处于同一个广播域**；\n" +
				"3. 真正隔离广播域需要依靠三层路由器或交换机划分 VLAN。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】在 TCP/IP 体系中，熟知端口号（Well-Known Ports）的分配范围为 0 ~ 1023。下列常见网络服务与其默认使用的传输层协议及端口号的对应中，完全正确的是（ ）。",
			Options: []string{
				"A. SSH: TCP 22；DNS: UDP/TCP 53；DHCP 服务端: UDP 67；HTTPS: TCP 443",
				"B. Telnet: UDP 23；HTTP: TCP 8080；RDP 远程桌面: UDP 22",
				"C. FTP 数据连接: TCP 21；FTP 控制连接: TCP 20；SNMP: TCP 161",
				"D. 简易邮件传输协议 SMTP: UDP 25；POP3 邮件接收: UDP 110",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"网工与运维高频标准端口速记表：\n" +
				"- **SSH（安全外壳）**：TCP 22（取代明文 Telnet TCP 23）；\n" +
				"- **DNS（域名系统）**：UDP 53（普通客户端查询），TCP 53（区域传送）；\n" +
				"- **DHCP（动态主机配置）**：服务端 UDP 67，客户端 UDP 68；\n" +
				"- **HTTP / HTTPS**：HTTP 为 TCP 80，HTTPS 为 TCP 443；\n" +
				"- **FTP（文件传输）**：控制通道 TCP 21，主动数据通道 TCP 20；\n" +
				"- **Windows RDP 远程桌面**：TCP 3389；\n" +
				"故 A 选项完全正确。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】某公司局域网为研发部门分配了一个 C 类子网 `192.168.10.0/26`。根据该子网的前缀长度计算，该子网理论上最多能够容纳的可分配给员工 PC 电脑的有效合法主机 IP 数量为（ ）。",
			Options: []string{
				"A. 62 个",
				"B. 64 个",
				"C. 30 个",
				"D. 126 个",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"子网有效主机容量计算核心公式：\n" +
				"$$\\text{可用主机数} = 2^{32 - \\text{前缀位数}} - 2$$\n" +
				"1. 前缀位数为 26 位，则主机位数为 $32 - 26 = 6$ 位；\n" +
				"2. 总 IP 数量 $= 2^6 = 64$ 个；\n" +
				"3. 减去 2 个不可分配给主机的特殊地址：\n" +
				"   - **网络地址（主机位全 0）**：`192.168.10.0`；\n" +
				"   - **广播地址（主机位全 1）**：`192.168.10.63`；\n" +
				"4. 实际可分配给员工电脑的合法 IP 范围为 `192.168.10.1` ~ `192.168.10.62`，共计 **62 个**。\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
		Question{
			Subject: "软考网络工程师",
			Domain:  "桌面运维转型专项（基础入门）",
			Type:    "single",
			Title:   "【桌面转型必会】根据 RFC 1918 国际标准规范，为了缓解 IPv4 地址枯竭并在企业内网中自由分配，专门保留了三段私有（Private）IP 地址。下列 IP 地址中，不属于该私有地址范围的是（ ）。",
			Options: []string{
				"A. `172.32.1.1`",
				"B. `10.254.1.1`",
				"C. `172.16.50.1`",
				"D. `192.168.100.1`",
			},
			Answer: "A",
			Explanation: "【桌面运维转型深度剖析】\n" +
				"三大 RFC 1918 私有 IP 地址范围必背考点：\n" +
				"1. **A 类私有地址**：`10.0.0.0` ~ `10.255.255.255`（掩码 /8）；\n" +
				"2. **B 类私有地址**：`172.16.0.0` ~ `172.31.255.255`（掩码 /12，注意**上限到 31 为止**！）；\n" +
				"3. **C 类私有地址**：`192.168.0.0` ~ `192.168.255.255`（掩码 /16）；\n" +
				"- 选项 A 中的 `172.32.1.1` 第二个字节超过了 31，属于**合法的互联网公网 IP 地址**，在企业内网中严禁随意私自分配，否则会导致内网主机无法正常访问真实的公网网站！\n" +
				"故正确答案选 A。",
			Difficulty: 1,
		},
	)

	// 追加下午案例实战大题与上午知识产权杂项送分题
	questions = append(questions, getAfternoonAndMiscQuestions()...)

	// 1. 写入到 data/exam_papers/ruankao_network_engineer_real_exam.json
	outBytes, err := json.MarshalIndent(questions, "", "  ")
	if err != nil {
		log.Fatalf("Marshal error: %v", err)
	}

	jsonPath := "data/exam_papers/ruankao_network_engineer_real_exam.json"
	if err := os.WriteFile(jsonPath, outBytes, 0644); err != nil {
		log.Fatalf("Write file error: %v", err)
	}
	log.Printf("成功将 %d 题写入 %s", len(questions), jsonPath)

	// 2. 插入到 quiz.db
	db, err := sql.Open("sqlite", "quiz.db")
	if err != nil {
		log.Fatalf("Open DB error: %v", err)
	}
	defer db.Close()

	inserted := 0
	for _, q := range questions {
		optsBytes, _ := json.Marshal(q.Options)
		res, err := db.Exec(`
			INSERT OR IGNORE INTO questions (
				subject, domain, type, title, options, answer, explanation, difficulty, word_phonetic, word_audio_text
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`, q.Subject, q.Domain, q.Type, q.Title, string(optsBytes), q.Answer, q.Explanation, q.Difficulty, q.WordPhonetic, q.WordAudioText)
		if err != nil {
			log.Printf("Insert error: %v", err)
			continue
		}
		rows, _ := res.RowsAffected()
		if rows > 0 {
			inserted++
		}
	}
	log.Printf("成功向本地数据库 quiz.db 新增入库 %d 题（总真题集: %d 题）", inserted, len(questions))

	// 3. 输出汇总统计
	var total int
	db.QueryRow("SELECT COUNT(*) FROM questions").Scan(&total)
	log.Printf(">>> 当前全系统题库总题量已跃升至: %d 题 <<<", total)
}
