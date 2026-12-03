package repository

import "rk-quiz/internal/models"

// getAdditionalAfternoonCases 补齐历年软考 6 大高频下午案例大题（纯中文详细解析与智能评分支持）
func getAdditionalAfternoonCases() []models.AfternoonCase {
	return []models.AfternoonCase{
		// ==============================================================================
		// 案例 3：园区网规划与二三层交换（试题一/二必考）
		// 【考点涵盖】：双核心冗余架构、LACP 静态链路聚合、MSTP 生成树多实例、VRRP 虚拟网关、DHCP 中继
		// ==============================================================================
		{
			ID:          "case-campus-vlan-vrrp-mstp",
			Year:        "2024年上半年",
			PaperNumber: 1,
			Category:    "园区网二三层交换 (试题一/二必考)",
			Title:       "试题一：大型企业园区双核心二三层交换、LACP 聚合、MSTP 生成树与 VRRP 冗余网关配置",
			TotalScore:  20,
			Background: `某企业集团新建核心园区网络，包含两台核心交换机 Core-SW1 与 Core-SW2，汇聚交换机 Agg-SW，以及接入交换机 Access-SW。
Core-SW1 与 Core-SW2 之间通过双万兆光纤绑定为 Eth-Trunk 1（运行静态 LACP 模式），提高链路带宽与容灾可靠性。
内网规划两个业务部门：研发部（VLAN 10，网段 192.168.10.0/24）与市场部（VLAN 20，网段 192.168.20.0/24）。
为了消除二层环路并实现流量负载分担，网络中启用 MSTP 协议（域名为 RG-MSTP，修订级别 1）。
MSTP 实例映射关系如下：
- Instance 1 关联 VLAN 10，由 Core-SW1 担任主根桥（Primary Root），Core-SW2 担任备份根桥（Secondary Root）；
- Instance 2 关联 VLAN 20，由 Core-SW2 担任主根桥（Primary Root），Core-SW1 担任备份根桥（Secondary Root）。
在三层网关配置 VRRP 虚拟路由冗余协议：
- VLAN 10 的虚拟网关 IP 为 192.168.10.254，由 Core-SW1 担任 Master（优先级设为 120）；
- VLAN 20 的虚拟网关 IP 为 192.168.20.254，由 Core-SW2 担任 Master（优先级设为 120）。
企业独立部署了集中式 DHCP 服务器（IP 为 172.16.1.100），在核心交换机 VLANIF 接口上启用 DHCP 中继功能。`,
			TopologyText: `
                       [ 数据中心 DHCP 服务器 ] (172.16.1.100)
                                    │
               ┌────────────────────┴────────────────────┐
               │                                         │
       [ Core-SW1 ] ══════ Eth-Trunk 1 (LACP) ══════ [ Core-SW2 ]
       (Inst 1 主根 / VRRP Master)               (Inst 2 主根 / VRRP Master)
               │   ＼                               ／   │
               │     ＼                           ／     │
               │       ＼                       ／       │
               │         [ Agg-SW 汇聚交换机 ]           │
               └────────────────────┬────────────────────┘
                                    │ Trunk
                             [ Access-SW ]
                           ┌────────┴────────┐
                        VLAN 10           VLAN 20
                       (研发部)           (市场部)
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：Eth-Trunk 静态 LACP 链路聚合与 Trunk 干道配置",
					Type:        "fill",
					Explanation: "【破题思路】核心交换机双光纤互联固定三步：① 建 Eth-Trunk 并按题干切为 mode lacp-static（注意不是默认手工模式）；② 把聚合口设为 trunk 并放行全部业务 VLAN（10、20）；③ 将物理万兆口绑定进 eth-trunk 1。【避坑提醒】必须先在聚合口下改模式再绑物理口，且两端模式、速率与放行 VLAN 列表要完全一致。",
					Question: `网络工程师在 Core-SW1 上创建 Eth-Trunk 1 并绑定物理端口 10GE 1/0/1 与 10GE 1/0/2，配置命令如下，请补充完整：
[Core-SW1] interface Eth-Trunk 1
[Core-SW1-Eth-Trunk1] mode (1)
[Core-SW1-Eth-Trunk1] port link-type (2)
[Core-SW1-Eth-Trunk1] port trunk allow-pass vlan (3)
[Core-SW1-Eth-Trunk1] quit
[Core-SW1] interface 10GE 1/0/1
[Core-SW1-10GE1/0/1] eth-trunk 1
[Core-SW1] interface 10GE 1/0/2
[Core-SW1-10GE1/0/2] eth-trunk 1`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "配置链路聚合工作模式为静态 LACP",
							Answers:     []string{"lacp-static", "lacp", "lacp static"},
							Explanation: "华为交换机 Eth-Trunk 默认模式为手工负载分担（manual load-balance），无法自动检测光纤单通；按题干要求启用静态 LACP 协商并支持冗余切换，必须配置 mode lacp-static。",
							Score:       2,
						},
						{
							Index:       2,
							Prompt:      "配置链路接口类型为干道接口",
							Answers:     []string{"trunk", "Trunk"},
							Explanation: "两台核心交换机之间需要同时承载研发部（VLAN 10）与市场部（VLAN 20）的多 VLAN 带标签流量，因此链路类型必须设为 trunk（Access 口只能承载单一 VLAN）。",
							Score:       2,
						},
						{
							Index:       3,
							Prompt:      "允许 VLAN 10 和 VLAN 20 通过 Trunk",
							Answers:     []string{"10 20", "10 to 20", "10,20"},
							Explanation: "华为 Trunk 口默认只放行 VLAN 1；必须显式执行 port trunk allow-pass vlan 10 20 放行业务 VLAN，否则跨交换机同 VLAN 终端与 VRRP 心跳都会中断。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：MSTP 多生成树域与主备根桥配置",
					Type:        "fill",
					Explanation: "【破题思路】MSTP 多实例实现 VLAN 级流量负载分担的黄金四步：① stp mode mstp；② stp region-configuration 配域名、修订号与 instance-vlan 映射；③ 必须执行 active region-configuration 激活生效；④ 退回系统视图按题干分别指定实例 1/2 的 root primary 与 root secondary。【避坑提醒】漏掉 active region-configuration 是 MSTP 填空最常见失分点！",
					Question: `为了让 Core-SW1 和 Core-SW2 实现跨 VLAN 的生成树环路防护与流量分流，管理员在交换机上配置 MSTP 域参数：
[Core-SW1] stp mode mstp
[Core-SW1] stp (4)
[Core-SW1-mst-region] region-name RG-MSTP
[Core-SW1-mst-region] revision-level 1
[Core-SW1-mst-region] instance 1 vlan (5)
[Core-SW1-mst-region] instance 2 vlan 20
[Core-SW1-mst-region] (6)
[Core-SW1-mst-region] quit
[Core-SW1] stp instance 1 root (7)
[Core-SW1] stp instance 2 root secondary`,
					Blanks: []models.CaseBlank{
						{
							Index:       4,
							Prompt:      "进入 MSTP 区域视图命令",
							Answers:     []string{"region-configuration", "region"},
							Explanation: "由下一行提示符 [Core-SW1-mst-region] 可直接锁定：在系统视图执行 stp region-configuration 进入 MST 域配置视图；全网参与同一 MST 域的交换机域名、修订号与映射关系必须完全一致。",
							Score:       2,
						},
						{
							Index:       5,
							Prompt:      "实例 1 映射的 VLAN ID",
							Answers:     []string{"10"},
							Explanation: "对照背景规划：Instance 1 关联研发部 VLAN 10，Instance 2 关联市场部 VLAN 20，从而把两个部门的二层树根分别落在 Core-SW1 与 Core-SW2 上实现负载分担。",
							Score:       2,
						},
						{
							Index:       6,
							Prompt:      "激活 MSTP 域配置命令",
							Answers:     []string{"active region-configuration", "active region"},
							Explanation: "配置完 MST 域名、修订级别与 VLAN 映射后，配置处于未生效草稿状态，必须执行 active region-configuration 激活域配置生效，这是软考 MSTP 必考采分点！",
							Score:       2,
						},
						{
							Index:       7,
							Prompt:      "将 Core-SW1 指定为实例 1 的主根桥关键字",
							Answers:     []string{"primary", "Primary"},
							Explanation: "华为中 stp instance 1 root primary 会自动把桥优先级设为最小值 0 抢占主根桥；root secondary 则将优先级设为 4096 作为备份根桥。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：VRRP 冗余网关与 DHCP 中继代理配置",
					Type:        "fill",
					Explanation: "【破题思路】三层核心网关高可用遵循“MSTP 主根与 VRRP Master 同落一台核心，避免流量绕行”原则：VLAN 10 在 Core-SW1 上配虚拟 IP 192.168.10.254 与较高优先级 120（高于默认 100 成为 Master）；因 DHCP 服务器位于独立网段 172.16.1.100，必须在网关 VLANIF 接口启用 dhcp select relay 将二层广播转单播转发。【避坑提醒】切记 VRRP 优先级越大越优（与 STP/OSPF 路由优先级方向相反）。",
					Question: `在 Core-SW1 的三层 VLAN 接口上部署 VRRP 网关并配置 DHCP 中继：
[Core-SW1] interface Vlanif 10
[Core-SW1-Vlanif10] ip address 192.168.10.251 255.255.255.0
[Core-SW1-Vlanif10] vrrp vrid 10 virtual-ip (8)
[Core-SW1-Vlanif10] vrrp vrid 10 priority (9)
[Core-SW1-Vlanif10] dhcp select (10)
[Core-SW1-Vlanif10] dhcp relay server-ip 172.16.1.100`,
					Blanks: []models.CaseBlank{
						{
							Index:       8,
							Prompt:      "VLAN 10 的虚拟网关 IP 地址",
							Answers:     []string{"192.168.10.254"},
							Explanation: "对照背景规划，研发部 VLAN 10 的 VRRP 虚拟网关 IP 为 192.168.10.254（需与接口真实 IP .251 处于同一子网，但不能冲突），终端 PC 默认网关全部指向此虚拟 IP。",
							Score:       2,
						},
						{
							Index:       9,
							Prompt:      "Core-SW1 作为 Master 的 VRRP 优先级数值",
							Answers:     []string{"120"},
							Explanation: "VRRP 默认优先级为 100，且数值越大越优先。背景明确 Core-SW1 为 VLAN 10 的 Master（优先级 120），Core-SW2 保持默认 100 作 Backup；生产环境常再配 track 追踪上行口扣减 30。",
							Score:       2,
						},
						{
							Index:       10,
							Prompt:      "启用中继模式的关键字",
							Answers:     []string{"relay", "Relay"},
							Explanation: "终端 DHCP Discover 为广播包无法穿越路由器到达 172.16.1.100，必须在三层网关 VLANIF 上配 dhcp select relay（由下一行 dhcp relay server-ip 也可直接印证），区别于本地全局池 global 与接口池 interface。",
							Score:       2,
						},
					},
				},
			},
		},

		// ==============================================================================
		// 案例 4：Linux / Windows 网络服务配置（试题二/三必考）
		// 【考点涵盖】：BIND DNS named.conf、正反向区域文件 (SOA/NS/A/PTR)、ISC-DHCP 动态主机分配
		// ==============================================================================
		{
			ID:          "case-linux-bind-dns-dhcp",
			Year:        "2023年上半年",
			PaperNumber: 2,
			Category:    "服务器配置与服务 (试题二/三必考)",
			Title:       "试题二：基于 Linux 的 BIND DNS 正反向区域解析与 ISC-DHCP 服务实战",
			TotalScore:  20,
			Background: `某软件研发园区部署了一台 Linux 服务器（运行 RHEL/CentOS），主机名为 ns1.techpark.cn，IP 为 192.168.10.10/24。
该主机承担内网核心 DNS 域名解析（主域名为 techpark.cn）与 DHCP 动态 IP 分配服务。
网络规划如下：
1. DNS 服务采用 BIND 9 软件，配置文件位于 /etc/named.conf，区域数据文件位于 /var/named/ 目录下。
   - 域名服务器自身 FQDN 为 ns1.techpark.cn（192.168.10.10）；
   - Web 门户网站 www.techpark.cn 映射到 192.168.10.80；
   - 邮件服务器 mail.techpark.cn 映射到 192.168.10.25，优先级为 10；
   - 提供 192.168.10.0/24 的反向地址指针解析（PTR）。
2. DHCP 服务采用 dhcpd 守护进程，为内网客户端分配 192.168.10.100 ~ 192.168.10.200 的 IP 地址，网关为 192.168.10.254。`,
			TopologyText: `
              ┌──────────────────────────────────────────────┐
              │  Linux 综合网络服务器 (ns1.techpark.cn)        │
              │  IP: 192.168.10.10/24                         │
              │  - BIND 9 DNS 服务 (techpark.cn)              │
              │  - ISC DHCP 服务 (192.168.10.100~200)         │
              └──────────────────────┬───────────────────────┘
                                     │
           ──────────────────────────┼────────────────────────── 内网 192.168.10.0/24
                                     │
                        ┌────────────┴────────────┐
                        │                         │
                  [ Web 服务器 ]            [ 办公客户端 PC ]
                (192.168.10.80)            (DHCP 动态获取)
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：BIND 主配置文件 named.conf 区域声明",
					Type:        "fill",
					Explanation: "【破题思路】Linux BIND 主配置 /etc/named.conf 填空抓三大常考项：options 里监听端口 53 的网卡范围（any 或具体 IP）、zone 的角色类型（主用 master / 从用 slave）、以及 IPv4 反向解析域把网络号倒过来写加 .in-addr.arpa。【避坑提醒】192.168.10.0/24 的反向网段是 10.168.192（不要顺写成 192.168.10，也不要多写 .in-addr.arpa 因为题面后面已经给出）。",
					Question: `管理员编辑 /etc/named.conf 文件，声明正向区域与反向解析区域，请补全空缺：
options {
    listen-on port 53 { (1); };
    directory "/var/named";
    allow-query { any; };
};

zone "techpark.cn" IN {
    type (2);
    file "techpark.cn.zone";
};

zone "(3).in-addr.arpa" IN {
    type master;
    file "192.168.10.arpa";
};`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "监听所有网络接口的关键字或IP",
							Answers:     []string{"any", "127.0.0.1; 192.168.10.10", "any;"},
							Explanation: "BIND 默认 listen-on port 53 仅监听 127.0.0.1（外机无法查询），生产对外提供服务需改为 any（或指定本机业务网卡 IP 192.168.10.10），并配合 allow-query { any; }; 放行查询。",
							Score:       2,
						},
						{
							Index:       2,
							Prompt:      "主域名服务器的类型关键字",
							Answers:     []string{"master", "Master"},
							Explanation: "BIND 区域类型分为：master（主域名服务器，维护本地原始区域文件）、slave（从服务器，通过 TCP 53 向主同步）、hint（根提示区域）与 forward（转发区域）。",
							Score:       2,
						},
						{
							Index:       3,
							Prompt:      "192.168.10.0/24 对应的反向区域名称",
							Answers:     []string{"10.168.192", "10.168.192.in-addr.arpa"},
							Explanation: "因域名树从右向左层级变大而 IP 从左向右层级变大，IPv4 反向解析必须把网络号倒写再拼 .in-addr.arpa：192.168.10.0/24 倒写为 10.168.192。",
							Score:       3,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：正向解析区域文件 (techpark.cn.zone) 记录定义",
					Type:        "fill",
					Explanation: "【破题思路】读懂 zone 区域文件紧盯“记录值长什么样”就能秒填记录类型：带 Serial/Refresh/Retry 括号五元组的是 SOA；带“数字优先级 + 邮件域名”的是 MX；右边是 IPv4 地址的是 A；右边是另一个主机名别名的是 CNAME。【避坑提醒】记住 zone 文件里完整域名末尾必须带小数点（如 mail.techpark.cn.），否则 BIND 会重复拼接本域名。",
					Question: `查看正向区域数据文件 /var/named/techpark.cn.zone，填写资源记录标识：
$TTL 86400
@   IN  (4)   ns1.techpark.cn. admin.techpark.cn. (
                2023050101 ; Serial
                3600       ; Refresh
                1800       ; Retry
                604800     ; Expire
                86400 )    ; Minimum
@       IN  NS    ns1.techpark.cn.
@       IN  (5)   10 mail.techpark.cn.
ns1     IN  (6)   192.168.10.10
www     IN  A     192.168.10.80
web     IN  (7)   www`,
					Blanks: []models.CaseBlank{
						{
							Index:       4,
							Prompt:      "起始授权机构记录类型",
							Answers:     []string{"SOA", "soa"},
							Explanation: "每个区域文件第一条记录必须是 SOA（Start of Authority，起始授权机构），定义主 DNS、管理员邮箱及主从同步的 5 个时间参数（序列号/刷新/重试/过期/最小 TTL）。",
							Score:       3,
						},
						{
							Index:       5,
							Prompt:      "邮件交换记录类型",
							Answers:     []string{"MX", "mx"},
							Explanation: "看到“数字优先级 10 + 邮件主机 mail.techpark.cn.”必填 MX（Mail Exchange，邮件交换记录）；注意 MX 优先级数值越小越优先投递。",
							Score:       2,
						},
						{
							Index:       6,
							Prompt:      "IPv4 主机地址记录类型",
							Answers:     []string{"A", "a"},
							Explanation: "右侧为 32 位 IPv4 地址 192.168.10.10，域名到 IPv4 的正向映射使用 A 记录；若右侧为 128 位 IPv6 地址则填 AAAA，反向解析 IP 到域名则填 PTR。",
							Score:       2,
						},
						{
							Index:       7,
							Prompt:      "别名记录类型",
							Answers:     []string{"CNAME", "cname"},
							Explanation: "将别名主机 web 指向已有的规范主机名 www（即 web.techpark.cn 与 www.techpark.cn 共用同一 IP），使用规范名称记录 CNAME（Canonical Name）。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：ISC DHCP 服务作用域配置 (/etc/dhcp/dhcpd.conf)",
					Type:        "fill",
					Explanation: "【破题思路】Linux dhcpd.conf 作用域固定盯四个参数：range 指定起止地址池、option routers 下发默认网关、option domain-name-servers 下发 DNS IP、default-lease-time 设默认租期（秒）。【避坑提醒】切记每条语句末尾须带分号，且 DNS 地址直接回题干背景找（192.168.10.10），不要凭空编公网 DNS。",
					Question: `配置 DHCP 服务器作用域，补全配置文件中的指令：
subnet 192.168.10.0 netmask 255.255.255.0 {
    (8) 192.168.10.100 192.168.10.200;
    option routers 192.168.10.254;
    option domain-name-servers (9);
    default-lease-time 86400;
}`,
					Blanks: []models.CaseBlank{
						{
							Index:       8,
							Prompt:      "指定地址池分配范围的关键字",
							Answers:     []string{"range", "Range"},
							Explanation: "ISC-DHCP 使用 range <起始IP> <结束IP>; 定义可供动态租用的地址池区间，注意起始与结束 IP 之间用空格分隔（不加连字符 -）。",
							Score:       2,
						},
						{
							Index:       9,
							Prompt:      "推送给客户端的 DNS 服务器 IP",
							Answers:     []string{"192.168.10.10"},
							Explanation: "回看背景说明：本园区内网主 DNS 服务器 ns1.techpark.cn 的 IP 为 192.168.10.10，通过 option domain-name-servers 自动下发给所有 DHCP 客户端。",
							Score:       2,
						},
					},
				},
			},
		},

		// ==============================================================================
		// 案例 5：华为动态路由综合配置（OSPF 多区域 + BGP + 路由引入）（试题三核心）
		// 【考点涵盖】：OSPF 路由聚合 (abr-summary)、NSSA 特殊区域、外部路由引入 (import-route)、BGP 对等体建邻
		// ==============================================================================
		{
			ID:          "case-ospf-bgp-advanced",
			Year:        "2024年下半年",
			PaperNumber: 3,
			Category:    "动态路由综合 (试题三核心)",
			Title:       "试题三：企业多区域 OSPF 路由聚合、NSSA 特殊区域、BGP 跨域对等体与路由引入",
			TotalScore:  20,
			Background: `某跨国集团网络分为总公司核心自治系统 AS 65001 和合作伙伴网络 AS 65002。
在 AS 65001 内部运行 OSPF 路由协议：
- Core-R1 位于骨干区域 Area 0，与区域 Area 1 的汇聚路由器 Router-1 互联；
- Area 1 中拥有四个连续研发子网：172.16.0.0/24、172.16.1.0/24、172.16.2.0/24、172.16.3.0/24。为了减小骨干区域路由表规模，Core-R1 作为 ABR 执行路由聚合汇总；
- 分支机构区域 Area 2 属于算力较弱区域，配置为 NSSA（Not-So-Stubby Area）区域。Area 2 内的路由器 Branch-R1 引入了一条外部静态路由（10.200.1.0/24）；
- AS 65001 的出口路由器 Core-R1 与合作伙伴 AS 65002 的边界路由器 Peer-R1 建立 EBGP 对等体关系（直连接口互联 IP 198.51.100.0/30）；
- Core-R1 与内部路由器 Core-R2 建立 IBGP 对等体关系（通过 LoopBack0 环回口 1.1.1.1 与 2.2.2.2 建邻）。`,
			TopologyText: `
                  [ AS 65001 (OSPF 域) ]                               [ AS 65002 (BGP) ]
 ┌────────────────────────────────────────────────────────┐
 │   Area 1 (172.16.0~3.0/24)                             │
 │            │                                           │
 │       [ Router-1 ]                                     │
 │            │                                           │
 │       [ Core-R1 ] ════════ IBGP ════════ [ Core-R2 ]   │ ──── EBGP ──── [ Peer-R1 ]
 │       (ABR/ASBR)                         (1.1.1.1)     │  (198.51.100.0/30) (AS 65002)
 │       (Area 0)                                         │
 │            │                                           │
 │   Area 2 (NSSA 区域)                                   │
 │       [ Branch-R1 ] ── 引入静态路由 (10.200.1.0/24)    │
 └────────────────────────────────────────────────────────┘
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：OSPF ABR 路由汇总计算与配置",
					Type:        "fill",
					Explanation: "【破题思路】4 个连续 /24 网段（0~3）聚合：4 = 2² → 前缀减少 2 位变成 /22（255.255.252.0）；华为 OSPF 区分两种汇总：区域间（ABR 上汇总 3 类 LSA）在产生明细的区域视图下敲 abr-summary，而 ASBR 上汇总外部 5/7 类路由才在 OSPF 进程视图敲 asbr-summary。【避坑提醒】abr-summary 后写的是正掩码 255.255.252.0（不是反掩码！），且要配在 Area 1 视图下而非 Area 0。",
					Question: `为了将 172.16.0.0/24、172.16.1.0/24、172.16.2.0/24、172.16.3.0/24 聚合成一条最优超网路由，
汇聚后的网络号为 172.16.0.0，子网掩码为 (1)。
网络管理员在 Core-R1 上执行 ABR 路由汇总配置：
[Core-R1] ospf 1
[Core-R1-ospf-1] area 1
[Core-R1-ospf-1-area-0.0.0.1] (2) 172.16.0.0 (3)`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "聚合后的子网掩码点分十进制",
							Answers:     []string{"255.255.252.0", "/22"},
							Explanation: "4 个连续 /24 网段（第三字节 0~3 二进制为 00000000~00000011）有前 22 位完全相同，且起始号 0 能被块大小 4 整除，聚合前缀 /22 对应正掩码 255.255.252.0（256-4=252）。",
							Score:       2,
						},
						{
							Index:       2,
							Prompt:      "ABR 路由汇总配置命令关键字",
							Answers:     []string{"abr-summary", "abr summary"},
							Explanation: "在产生路由的源区域（Area 1）视图下对区域间 3 类 LSA 做聚合使用 abr-summary；若是 ASBR 对外部 5/7 类路由聚合才在 OSPF 进程视图下用 asbr-summary。",
							Score:       2,
						},
						{
							Index:       3,
							Prompt:      "汇总路由的子网掩码",
							Answers:     []string{"255.255.252.0"},
							Explanation: "注意区别：OSPF 的 network 命令用反掩码，而 abr-summary 命令后面必须写标准正掩码 255.255.252.0（或掩码长度 22），聚合后只向 Area 0 注入 1 条 3 类 LSA。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：OSPF NSSA 区域与 Type-7/Type-5 LSA 转换",
					Type:        "fill",
					Explanation: "【破题思路】看到“分支机构既要阻挡外部 4/5 类 LSA 省内存，本地又要引入静态路由”，直接锁定 NSSA（非完全末梢区域）：区域内所有路由器都要在 area 视图下配 nssa；ASBR 进程下用 import-route 引入外部路由，在 NSSA 内以 7 类 LSA 泛洪，到达 ABR 后由 ABR 执行“7 转 5”转换成 5 类 LSA 扩散至全 OSPF 域。【避坑提醒】NSSA 区域内所有路由器必须一致配置 nssa 标志，否则 Hello 选项位不匹配建不了邻居。",
					Question: `在 Branch-R1 上配置 OSPF NSSA 区域并引入静态路由：
[Branch-R1] ospf 1
[Branch-R1-ospf-1] area 2
[Branch-R1-ospf-1-area-0.0.0.2] (4)
[Branch-R1-ospf-1-area-0.0.0.2] quit
[Branch-R1-ospf-1] (5) static
NSSA 区域内部引入的外部路由以 (6) 类 LSA 形式泛洪，在经过 ABR（Core-R1）时会被转换为 (7) 类 LSA 注入骨干区域。`,
					Blanks: []models.CaseBlank{
						{
							Index:       4,
							Prompt:      "配置当前区域为 NSSA 区域关键字",
							Answers:     []string{"nssa", "NSSA"},
							Explanation: "在区域视图（area 2）下直接执行 nssa 命令即可将该区域设为非完全末梢区域（屏蔽 4/5 类 LSA，允许本地引入 7 类外部路由）；若加 no-summary 则升级为 Totally NSSA。",
							Score:       2,
						},
						{
							Index:       5,
							Prompt:      "引入外部路由命令关键字",
							Answers:     []string{"import-route", "import route"},
							Explanation: "华为 VRP 中 OSPF 进程视图下引入外部静态、直连或 RIP/BGP 路由统一使用 import-route <协议名> 命令，配置后该路由器即成为 ASBR。",
							Score:       2,
						},
						{
							Index:       6,
							Prompt:      "NSSA 引入外部路由生成的 LSA 类型",
							Answers:     []string{"7", "Type-7", "Type 7", "七"},
							Explanation: "因为 NSSA 区域禁止 5 类 LSA 泛洪，NSSA 内的 ASBR 引入外部静态路由时只能封装为 7 类 LSA（NSSA External LSA），且仅在 NSSA 区域内部传播。",
							Score:       2,
						},
						{
							Index:       7,
							Prompt:      "ABR 转换后注入骨干区域的 LSA 类型",
							Answers:     []string{"5", "Type-5", "Type 5", "五"},
							Explanation: "7 类 LSA 无法越出 NSSA 区域，必须由连接 Area 0 的 ABR（若有多个 ABR 则由 Router-ID 较大者）执行“7 转 5”，转成标准 5 类 LSA（AS-External LSA）泛洪到其他区域。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：BGP 对等体建邻与 IBGP 下一跳自修正",
					Type:        "fill",
					Explanation: "【破题思路】BGP 建邻三大铁律直接对应本题三空：① 查拓扑区分 EBGP（填对方 AS 号 65002）与 IBGP（填本 AS 号 65001）；② IBGP 强烈推荐用 LoopBack0 环回口建邻，因此必配 peer ... connect-interface LoopBack0 保证更新源一致；③ 边界路由器把 EBGP 路由传给 IBGP 邻居时默认不改下一跳，必须加 peer ... next-hop-local 否则内网路由表下一跳不可达不生效！",
					Question: `Core-R1 分别建立 EBGP 与 IBGP 邻居：
[Core-R1] bgp 65001
[Core-R1-bgp] router-id 1.1.1.1
[Core-R1-bgp] peer 198.51.100.2 as-number (8)
[Core-R1-bgp] peer 2.2.2.2 as-number 65001
[Core-R1-bgp] peer 2.2.2.2 connect-interface (9)
[Core-R1-bgp] peer 2.2.2.2 (10)`,
					Blanks: []models.CaseBlank{
						{
							Index:       8,
							Prompt:      "EBGP 邻居的自治系统号",
							Answers:     []string{"65002"},
							Explanation: "对照背景拓扑：Core-R1 属 AS 65001，互联公网段 198.51.100.2 是合作伙伴 AS 65002 的边界路由器 Peer-R1，两者建立 EBGP 邻居，故 as-number 填 65002。",
							Score:       2,
						},
						{
							Index:       9,
							Prompt:      "指定 IBGP 建邻更新源接口",
							Answers:     []string{"LoopBack0", "Loopback 0", "loopback 0", "LoopBack 0"},
							Explanation: "IBGP 邻居 2.2.2.2 使用环回口建邻时，若不配置 connect-interface LoopBack0，本端默认用物理出接口 IP 发起 TCP 179 连接，会导致对端源 IP 校验失败永远卡在 Active！",
							Score:       2,
						},
						{
							Index:       10,
							Prompt:      "强制修改通告给 IBGP 邻居的下一跳为自身",
							Answers:     []string{"next-hop-local", "next hop local"},
							Explanation: "BGP 协议默认将从 EBGP 学到的路由转发给 IBGP 时保留原 EBGP 公网下一跳（198.51.100.2），内网 IGP 往往无该公网路由导致下一跳不可达；配 peer 2.2.2.2 next-hop-local 将下一跳改为自身环回口即可生效。",
							Score:       2,
						},
					},
				},
			},
		},

		// ==============================================================================
		// 案例 6：网络安全与防火墙实战（华为 USG 防火墙）（试题四核心）
		// 【考点涵盖】：USG 安全区域、安全策略 (security-policy)、源 NAT (Easy-IP)、服务器映射 (NAT Server)
		// ==============================================================================
		{
			ID:          "case-usg-firewall-vpn",
			Year:        "2024年下半年",
			PaperNumber: 4,
			Category:    "网络安全与防火墙 (试题四必考)",
			Title:       "试题四：华为 USG6000E 防火墙安全区域划分、安全策略与公网 NAT Server 映射",
			TotalScore:  20,
			Background: `某金融集团核心机房部署一台华为 USG6000E 下一代防火墙，连接三个主要区域：
1. 办公局域网接入 G1/0/1，规划为 Trust 区域（安全级别 85，网段 192.168.10.0/24）；
2. 互联网出口接入 G1/0/2，规划为 Untrust 区域（安全级别 5，运营商分配公网 IP: 202.100.1.2/30，公网网关: 202.100.1.1）；
3. 业务服务器群接入 G1/0/3，规划为 DMZ 区域（安全级别 50，内网 Web 服务器 IP 为 192.168.50.80）。
安全访问控制需求：
- 需求一：允许 Trust 区域的所有内网主机访问互联网（Untrust 区域），并在出接口 G1/0/2 上做 Easy-IP 源地址转换；
- 需求二：允许外网（Untrust）用户通过公网 IP 202.100.1.2 的 80 端口访问内网 DMZ 中的 Web 服务器（192.168.50.80:80）；
- 需求三：默认拒绝所有未经策略允许的流量（包括禁止 DMZ 主动访问 Trust 内网）。`,
			TopologyText: `
                               [ 互联网 (Untrust) ]
                                       │
                              G1/0/2 (202.100.1.2/30)
                           ┌───────────────────────────┐
                           │   华为 USG6000E 防火墙     │
                           └─────────────┬─────────────┘
                                         │ G1/0/3 (192.168.50.1/24)
                         G1/0/1          │
                 ┌───────────────────────┴───────────────────────┐
                 │                                               │
       [ Trust 区域 (办公区) ]                         [ DMZ 区域 (服务器) ]
          192.168.10.0/24                             Web: 192.168.50.80:80
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：防火墙安全区域配置与安全级别识别",
					Type:        "fill",
					Explanation: "【破题思路】华为 USG 防火墙答题必背“四大预设区域优先级铁律”：Local(100) > Trust(85) > DMZ(50) > Untrust(5)，任何接口在放行流量前必须先通过 firewall zone <区名> + add interface <接口> 划入对应区域，否则全部流量默认丢弃！",
					Question: `华为 USG 防火墙预定义了四个安全区域，它们的默认安全优先级（Priority）各不相同：
Local 区域安全优先级为 (1)；
Trust 区域安全优先级为 85；
DMZ 区域安全优先级为 (2)；
Untrust 区域安全优先级为 5。
管理员将物理接口 G1/0/1 加入 Trust 区域的命令如下：
[USG] firewall zone (3)
[USG-zone-trust] (4) GigabitEthernet 1/0/1`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "Local 本地安全区域默认优先级",
							Answers:     []string{"100"},
							Explanation: "Local 区域代表防火墙设备自身（如管理口 SSH/HTTPS 及与防火墙直接建邻的 OSPF/BGP 流量），拥有最高安全优先级 100 且不可修改。",
							Score:       2,
						},
						{
							Index:       2,
							Prompt:      "DMZ 隔离区默认优先级",
							Answers:     []string{"50"},
							Explanation: "DMZ（非军事化隔离区）专用于放置对外提供 Web/邮件服务的服务器，默认安全级别为 50（介于内网 Trust 85 与外网 Untrust 5 之间，防止公网被攻破后直接渗透内网）。",
							Score:       2,
						},
						{
							Index:       3,
							Prompt:      "进入 Trust 安全区域视图",
							Answers:     []string{"trust", "Trust"},
							Explanation: "对照下一行命令提示符 [USG-zone-trust] 及背景需求（G1/0/1 接入办公内网），应执行 firewall zone trust 进入信任区域视图。",
							Score:       2,
						},
						{
							Index:       4,
							Prompt:      "将接口加入区域的关键字",
							Answers:     []string{"add interface", "add int"},
							Explanation: "在安全区域视图下使用 add interface <接口名> 将物理口或子接口加入该区域；漏配此句是防火墙流量全通不了的头号工程失误。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：安全策略 (security-policy) 放行内网访问外网",
					Type:        "fill",
					Explanation: "【破题思路】USG6000E 下一代防火墙已弃用老旧的 packet-filter，统一在 security-policy 下写规则五要素：rule name → source-zone → destination-zone → source-address / destination-address / service → action permit/deny。【避坑提醒】安全策略自上而下匹配，末尾默认有一条隐含的 default action deny，没放行就一律拒绝。",
					Question: `配置安全策略 rule_trust_untrust，允许内网办公主机访问互联网：
[USG] (5)
[USG-policy-security] rule name rule_trust_untrust
[USG-policy-security-rule-rule_trust_untrust] source-zone trust
[USG-policy-security-rule-rule_trust_untrust] destination-zone (6)
[USG-policy-security-rule-rule_trust_untrust] source-address 192.168.10.0 mask 24
[USG-policy-security-rule-rule_trust_untrust] action (7)`,
					Blanks: []models.CaseBlank{
						{
							Index:       5,
							Prompt:      "进入安全策略视图命令",
							Answers:     []string{"security-policy", "security policy"},
							Explanation: "由下一行提示符 [USG-policy-security] 可直接判断：华为 USG6000E 通过 security-policy 进入全局域间安全策略视图。",
							Score:       2,
						},
						{
							Index:       6,
							Prompt:      "目标安全区域",
							Answers:     []string{"untrust", "Untrust"},
							Explanation: "办公区（Trust）主动访问互联网（Untrust）属于高优先级到低优先级的 Outbound 方向，源区域为 trust，目标区域填 untrust。",
							Score:       2,
						},
						{
							Index:       7,
							Prompt:      "放行报文动作关键字",
							Answers:     []string{"permit", "Permit"},
							Explanation: "规则动作使用 action permit 放行匹配流量（并自动创建会话状态表，回程响应包无需另配反向策略）；拒绝则写 action deny。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：静态端口映射 (NAT Server) 发布内部 Web 服务",
					Type:        "fill",
					Explanation: "【破题思路】“外网主动访问内网服务器”固定考 NAT Server（目的地址转换 DNAT）：命令结构记住“protocol + 协议 + global 外网IP 端口 + inside 内网IP 端口”，数据进入公网口时防火墙把报文目的 IP 改写为内网服务器私网 IP。【避坑提醒】生产环境中 NAT Server 生效后，还必须配套放行 Untrust → DMZ 的安全策略，且目的地址应写转换后的私网 IP 192.168.50.80！",
					Question: `将内网 DMZ 中的 Web 服务器（192.168.50.80:80）映射发布至公网出口 G1/0/2，允许公网访问：
[USG] nat-policy
[USG-policy-nat] quit
[USG] interface GigabitEthernet 1/0/2
[USG-GigabitEthernet1/0/2] nat server protocol tcp (8) 202.100.1.2 80 (9) 192.168.50.80 80
华为防火墙在执行 NAT Server 映射时，外部请求到达公网接口，防火墙会将数据包的 (10) 地址转换为私网 IP 192.168.50.80。`,
					Blanks: []models.CaseBlank{
						{
							Index:       8,
							Prompt:      "公网 IP/端口关键字",
							Answers:     []string{"global", "Global"},
							Explanation: "nat server 语法为 nat server protocol <协议> global <公网IP 端口> inside <私网IP 端口>，global 后紧跟对外公布的公网 IP 202.100.1.2 与端口 80。",
							Score:       2,
						},
						{
							Index:       9,
							Prompt:      "内部私网 IP/端口关键字",
							Answers:     []string{"inside", "Inside"},
							Explanation: "inside 关键字与 global 成对出现，后面填写位于 DMZ 区域的真实内网服务器私网 IP（192.168.50.80）及实际监听端口（80）。",
							Score:       2,
						},
						{
							Index:       10,
							Prompt:      "NAT Server 替换的数据包报头字段",
							Answers:     []string{"目的IP", "目的", "目的地址", "Destination IP", "dst-ip"},
							Explanation: "NAT Server 属于目的 NAT（DNAT）：外网用户发起请求时的目的 IP 为公网 202.100.1.2，防火墙将其目的 IP 替换为私网 192.168.50.80 再转发进 DMZ，源 IP 保持不变。",
							Score:       2,
						},
					},
				},
			},
		},

		// ==============================================================================
		// 案例 7：IPv6 地址规划与无线 WLAN 旁挂组网（新大纲高频）
		// 【考点涵盖】：IPv6 SLAAC/DHCPv6、OSPFv3 动态路由、旁挂式 AC 组网、CAPWAP 隧道端口与转发模式
		// ==============================================================================
		{
			ID:          "case-ipv6-wlan-capwap",
			Year:        "2023年下半年",
			PaperNumber: 2,
			Category:    "IPv6与无线网络 (新大纲必考)",
			Title:       "试题二：双栈园区 IPv6 SLAAC 地址规划、OSPFv3 动态路由与旁挂式 AC 直接转发",
			TotalScore:  20,
			Background: `某智慧产业园区全面落地 IPv6 双栈升级改造与全无线覆盖。
1. IPv6 网络部署：
   - 核心路由器启用 IPv6 双栈能力；
   - 办公网段分配全局单播前缀 2001:DB8:10::/64，终端主机支持 IPv6 无状态自动地址配置（SLAAC）；
   - 路由器通过发送路由器通告（RA，Router Advertisement）报文向客户端分发 IPv6 前缀；
   - 骨干互联启用 OSPFv3 协议打通全网 IPv6 路由。
2. 无线 WLAN 部署：
   - 采用旁挂式无线控制器（AC）组网；
   - 管理 VLAN 为 VLAN 100（负责传输 AP 与 AC 之间的 CAPWAP 控制隧道数据）；
   - 业务 VLAN 为 VLAN 101（员工无线 SSID 为 Corp-WiFi）；
   - 数据报文转发方式选用“直接转发（本地转发）”，AP 接收到用户无线帧后直接解封装成 802.3 帧在本地交换机转发，减轻 AC 性能压力。`,
			TopologyText: `
                             [ IPv6 核心路由器 ]
                                     │
                             [ 核心交换机 Core-SW ]
                                  │       │
             ┌────────────────────┘       └────────────────────┐
             │                                                 │
      [ 旁挂无线 AC ]                                    [ POE 接入交换机 ]
      (管理 VLAN 100)                                          │
                                                             [ AP ]
                                                               │ (SSID: Corp-WiFi)
                                                       [ 员工终端 IPv6/IPv4 ]
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：IPv6 接口启用与 SLAAC 无状态地址自动配置",
					Type:        "fill",
					Explanation: "【破题思路】华为设备开启 IPv6 并支持 SLAAC 无状态自动配置有固定四步：① 全局视图先开 ipv6；② 接口视图再开 ipv6 enable；③ 配网关全局单播地址（前缀 + ::1/64）；④ 务必敲 undo ipv6 nd ra halt 解除默认的 RA 发送抑制，终端才能收到路由器通告自动拼出 IPv6 地址！",
					Question: `在核心路由器的 G0/0/1 接口上启用 IPv6 并配置 RA 路由通告：
[Router] (1)
[Router] interface GigabitEthernet 0/0/1
[Router-GigabitEthernet0/0/1] (2)
[Router-GigabitEthernet0/0/1] ipv6 address (3)/64
[Router-GigabitEthernet0/0/1] undo ipv6 nd ra (4)`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "全局开启 IPv6 报文转发能力",
							Answers:     []string{"ipv6", "ipv6 enable"},
							Explanation: "华为路由器/三层交换机默认未激活 IPv6 转发引擎，必须先在系统视图执行 ipv6 开启全局 IPv6 能力，后续才能在接口下配置 IPv6 地址。",
							Score:       2,
						},
						{
							Index:       2,
							Prompt:      "在接口上使能 IPv6 功能",
							Answers:     []string{"ipv6 enable", "ipv6"},
							Explanation: "仅开全局 ipv6 还不够，还须进入具体三层接口执行 ipv6 enable 激活该接口的 IPv6 协议栈（同时自动生成 FE80:: 开头的链路本地地址）。",
							Score:       2,
						},
						{
							Index:       3,
							Prompt:      "接口配置的 IPv6 全局单播地址",
							Answers:     []string{"2001:DB8:10::1", "2001:db8:10::1"},
							Explanation: "结合背景规划，办公网段全局单播前缀为 2001:DB8:10::/64，三层网关按惯例取该前缀第 1 个主机位地址 2001:DB8:10::1。",
							Score:       2,
						},
						{
							Index:       4,
							Prompt:      "允许接口发布 RA 报文的指令参数",
							Answers:     []string{"halt", "Halt"},
							Explanation: "华为接口默认抑制发送 ICMPv6 RA（路由器通告）报文，必须执行 undo ipv6 nd ra halt 取消抑制，局域网终端才能通过 SLAAC 自动获得前缀与默认网关！",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：OSPFv3 动态路由配置与 32 位 Router-ID",
					Type:        "fill",
					Explanation: "【破题思路】考 OSPFv3 与 OSPFv2 的两大核心区别：① OSPFv3 进程下**必须手工配 32 位点分十进制 Router-ID**（如 1.1.1.1，绝不能写 IPv6 地址！）；② OSPFv3 不再在进程下写 network + 反掩码，而是**直接进物理接口视图执行 ospfv3 <进程号> area <区域号>** 使能。",
					Question: `配置 OSPFv3 协议并在 G0/0/1 接口使能：
[Router] ospfv3 1
[Router-ospfv3-1] router-id (5)
[Router-ospfv3-1] quit
[Router] interface GigabitEthernet 0/0/1
[Router-GigabitEthernet0/0/1] (6) 1 area 0`,
					Blanks: []models.CaseBlank{
						{
							Index:       5,
							Prompt:      "OSPFv3 的 Router-ID 格式特征",
							Answers:     []string{"1.1.1.1", "点分十进制", "32位点分十进制", "1.1.1.1格式"},
							Explanation: "尽管 OSPFv3 用于路由 128 位 IPv6 地址，但其 Router-ID 仍沿用 32 位点分十进制格式（如 1.1.1.1）；在纯 IPv6 设备上无 IPv4 地址可自动选举，因此必须手工指定！",
							Score:       2,
						},
						{
							Index:       6,
							Prompt:      "在接口视图下将接口划入 OSPFv3 区域的命令",
							Answers:     []string{"ospfv3", "ospfv3 1 area 0"},
							Explanation: "OSPFv3 改为“基于链路”运行，摒弃了 OSPFv2 的 network 反掩码宣告，直接在接口视图执行 ospfv3 1 area 0 即可激活该接口参与 Area 0 邻接计算。",
							Score:       2,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：旁挂式 AC 直接转发模式与 CAPWAP 报文端口",
					Type:        "fill",
					Explanation: "【破题思路】旁挂式 AC 组网常考“双转发模式对比 + CAPWAP 双端口”：业务流量在本地交换机直出不绕 AC 叫直接转发（本地转发，适合大园区防 AC 瓶颈）；业务流量全进隧道回 AC 集中审计叫隧道转发（集中转发）；CAPWAP 端口牢记控制 UDP 5246（DTLS 加密）、数据 UDP 5247。",
					Question: `在 WLAN 业务报文转发中：
如果要求业务报文由 AP 本地直接封装成 802.3 帧送往上行交换机，应配置为 (7) 转发模式；
如果要求业务报文先封装在 CAPWAP 隧道中送往 AC，再由 AC 集中解封装转发，应配置为 (8) 转发模式。
AP 与 AC 之间建立 CAPWAP 隧道时基于 UDP 传输，其中控制报文监听端口为 (9)，数据报文监听端口为 (10)。`,
					Blanks: []models.CaseBlank{
						{
							Index:       7,
							Prompt:      "本地/直接转发模式名称",
							Answers:     []string{"直接转发", "本地转发", "direct-forward", "direct"},
							Explanation: "直接转发（direct-forward / 本地转发）模式下，AP 仅用 CAPWAP 传控制信令，用户业务数据本地解封直接送入接入交换机，不经过旁挂 AC，吞吐性能最优。",
							Score:       2,
						},
						{
							Index:       8,
							Prompt:      "集中/隧道转发模式名称",
							Answers:     []string{"隧道转发", "集中转发", "tunnel", "tunnel-forward"},
							Explanation: "隧道转发（tunnel / 集中转发）把所有业务数据装进 CAPWAP 数据隧道送回 AC 统一转发，便于集中安全管控与漫游策略，但高并发时 AC 易成转发瓶颈。",
							Score:       2,
						},
						{
							Index:       9,
							Prompt:      "CAPWAP 控制端口号",
							Answers:     []string{"5246"},
							Explanation: "CAPWAP 控制隧道使用 UDP 5246 端口（且默认采用 DTLS 加密），负责 AP 发现 AC、状态心跳保活、下发固件镜像与业务配置。",
							Score:       2,
						},
						{
							Index:       10,
							Prompt:      "CAPWAP 数据端口号",
							Answers:     []string{"5247"},
							Explanation: "CAPWAP 数据隧道使用 UDP 5247 端口（比控制端口 5246 大 1），在隧道转发模式下用于封装并传输无线终端的业务数据帧。",
							Score:       2,
						},
					},
				},
			},
		},

		// ==============================================================================
		// 案例 8：网络故障排查与抓包回显分析（机考新大纲最爱考）
		// 【考点涵盖】：路由查表最长前缀匹配、OSPF 邻居状态卡滞排查、Wireshark TCP 三次握手与抓包分析
		// ==============================================================================
		{
			ID:          "case-tshoot-wireshark",
			Year:        "2024年上半年",
			PaperNumber: 4,
			Category:    "故障排查与抓包分析 (机考高频)",
			Title:       "试题四：企业网络连通性故障排除、OSPF 邻居状态停滞排查与 Wireshark 抓包报文分析",
			TotalScore:  20,
			Background: `某电商企业网络运维团队在日常监控中发现以下几起网络故障：
故障一：内网主机 PC1（192.168.1.100）向目的 IP 10.1.2.50 发起访问时发生丢包，路由器 R1 路由表中同时匹配到了多条网段：
  10.0.0.0/8、10.1.0.0/16、10.1.2.0/24；
故障二：新扩建的分支路由器与核心路由器配置了 OSPF 协议，但执行 display ospf peer 时，邻居状态长期卡在“2-Way”或“ExStart”状态，无法进入正常的 Full 状态；
故障三：客户端通过浏览器访问 Web 服务器 192.168.50.80 频繁出现“连接重置”，工程师使用 Wireshark 在服务器端抓包并分析 TCP 协议交互过程。`,
			TopologyText: `
      [ PC1 ] ──── [ 路由器 R1 ] ──── (多条匹配路由) ──── 目标主机 (10.1.2.50)
    (192.168.1.100)        │
                           │ OSPF 邻居卡顿
                           ▼
                  [ 新建分支路由器 ]
`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：路由表查表转发核心原则",
					Type:        "fill",
					Explanation: "【破题思路】路由器查表转发永远先看“最长前缀匹配”（不管协议优先级和 Cost，掩码越长越精确优先命中）；只有掩码长度完全相同时，才按路由优先级 Pre（越小越优）与开销 Cost 裁决；静态路由配了却不进表，90% 是下一跳不可达或出接口未 Up。",
					Question: `当路由器 R1 的路由表中同时存在 10.0.0.0/8、10.1.0.0/16、10.1.2.0/24 时，
根据 IP 路由转发的 (1) 原则，数据包最终将由下一跳指向 (2) 的路由条目进行转发；
如果一条静态路由在系统视图下已配置成功，但在执行 display ip routing-table 时没有出现，最可能的原因是该静态路由指定的下一跳地址在当前网络中 (3)。`,
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "IP 查表转发的核心判决准则",
							Answers:     []string{"最长前缀匹配", "最长掩码匹配", "最长匹配原则", "最长匹配"},
							Explanation: "IP 路由查表严格遵循最长前缀匹配原则（Longest Prefix Match），在多条都能命中目的 IP 的路由中，无条件优先选择子网掩码位数最长的那一条。",
							Score:       3,
						},
						{
							Index:       2,
							Prompt:      "优先匹配选中的目标网段",
							Answers:     []string{"10.1.2.0/24", "10.1.2.0"},
							Explanation: "目的 IP 10.1.2.50 同时落入 /8、/16、/24 三个网段，其中 10.1.2.0/24 掩码前缀最长（24 位），匹配最精确，因此路由器优先按此条转发。",
							Score:       2,
						},
						{
							Index:       3,
							Prompt:      "下一跳状态导致路由不激活的原因",
							Answers:     []string{"不可达", "不可达未生效", "不可达未激活"},
							Explanation: "静态路由要写入路由表激活生效，其下一跳 IP 必须在二层直连或经过递归查表可达（且对应出接口物理/协议双 Up）；若下一跳不可达，该路由处于 Inactive 状态不进入路由表。",
							Score:       3,
						},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：OSPF 邻居建立卡顿故障定位与分析",
					Type:        "fill",
					Explanation: "【破题思路】看到 display ospf peer 状态排错直接套口诀：“无输出/Down 查宣告与静默口；Init 查单通；广播网 DRother 间停 2-Way 属正常（非故障！）；卡 ExStart 90% 查两端接口 MTU 不一致或 Router-ID 冲突”。",
					Question: `在排查 OSPF 邻居故障时：
1. 若两个路由器连接在以太网交换机上（广播网络类型），执行 display ospf peer 发现邻居状态一直停留在“2-Way”，但网络通信正常，这表明这两台路由器在当前网段中均扮演 (4) 角色；
2. 若两台路由器互联接口的 MTU 数值不一致，且配置了 ospf mtu-enable，则 OSPF 邻居在协商 DD 报文最大传输单元时会发生冲突，导致邻居状态长期卡在 (5) 状态无法完成协商。`,
					Blanks: []models.CaseBlank{
						{
							Index:       4,
							Prompt:      "广播网络中 2-Way 状态的角色名称",
							Answers:     []string{"DROther", "dr other", "非DR非BDR"},
							Explanation: "在广播多路访问网络中，普通成员 DROther 只与 DR/BDR 建立 Full 全毗邻同步 LSDB，两台 DROther 之间只需停在 2-Way 维持 Hello 感知即可，属完全正常现象！",
							Score:       3,
						},
						{
							Index:       5,
							Prompt:      "MTU 不匹配卡住的 OSPF 状态名称",
							Answers:     []string{"ExStart", "exstart", "准启动"},
							Explanation: "在 ExStart（准启动）状态双方互发空 DD 报文选举主从并核对接口 MTU；一旦开启 ospf mtu-enable 且两端 MTU 不等，DD 报文会被丢弃导致邻居永久卡死在 ExStart！",
							Score:       3,
						},
					},
				},
				{
					SubIndex:    3,
					Title:       "问题 3：Wireshark TCP 握手抓包与异常终止标志位推导",
					Type:        "fill",
					Explanation: "【破题思路】分析 Wireshark TCP 抓包盯紧 4 个核心控制标志位：建连接发起为 SYN=1/ACK=0 → 服务端回应 SYN=1/ACK=1 → 客户端确认 ACK=1；正常优雅分手用 FIN，端口未监听或防火墙强行拦截踢断连接则发 RST（Reset）！",
					Question: `分析 Wireshark 抓包文件中的 TCP 协议头部控制标志位（Flags）：
1. 客户端发起 TCP 三次握手的第一阶段，发送的报文段中标志位 (6) 必须置为 1，且 ACK 必须置为 0；
2. 服务端在收到该报文段后回复第二阶段握手，标志位 (7) 与 ACK 均须置为 1；
3. 抓包中若观察到大量客户端发往某封闭端口的数据包被服务器立即返回一个带有 (8) 标志位置 1 的报文，表明该连接已被异常重置断开。`,
					Blanks: []models.CaseBlank{
						{
							Index:       6,
							Prompt:      "第一次握手同步标志位名称",
							Answers:     []string{"SYN", "syn"},
							Explanation: "TCP 三次握手第 1 步客户端发送同步报文（SYN=1, ACK=0）并携带初始序列号 seq=x，请求建立连接；注意 SYN 虽不带应用数据但消耗 1 个序号。",
							Score:       2,
						},
						{
							Index:       7,
							Prompt:      "第二次握手服务端回送的标志位",
							Answers:     []string{"SYN", "syn"},
							Explanation: "第 2 步服务端同意建连，同时回送确认（ACK=1, ack=x+1）并向客户端同步自己的初始序号（SYN=1, seq=y），故 SYN 与 ACK 同时置 1。",
							Score:       2,
						},
						{
							Index:       8,
							Prompt:      "复位重置连接的标志位名称",
							Answers:     []string{"RST", "rst"},
							Explanation: "RST（Reset）用于异常强制断开连接（区别于正常四次挥手的 FIN）；当目标端口未开放、服务崩溃或 IPS/防火墙阻断会话时，抓包中就会出现大量 RST 报文。",
							Score:       2,
						},
					},
				},
			},
		},
		{
			ID:          "case-vlsm-cabling-1",
			Title:       "试题一：园区网 VLSM 子网规划填表与综合布线选型实战",
			Category:    "网络规划与布线 (试题一必考)",
			Year:        "2025年下半年",
			PaperNumber: 1,
			TotalScore:  20,
			Background: `某企业新建办公园区，申请到一段连续 IPv4 地址块 **172.16.32.0/22**。现需按部门主机数量进行 VLSM 变长子网划分（按需求从大到小依次连续分配）：
- **研发部（VLAN 10）**：需容纳 **400 台** 终端主机；
- **行政部（VLAN 20）**：需容纳 **200 台** 终端主机；
- **财务部（VLAN 30）**：需容纳 **60 台** 终端主机；
- **核心互联链路（P2P）**：分配最后一段最小点对点子网。

同时需完成综合布线子系统规划与网线端接。`,
			TopologyText: `172.16.32.0/22 总地址块
 ├── 研发部 VLAN 10 (需400主机) -> /23 (块大小 512)
 ├── 行政部 VLAN 20 (需200主机) -> /24 (块大小 256)
 ├── 财务部 VLAN 30 (需60主机)  -> /26 (块大小 64)
 └── 核心互联 P2P (需2主机)     -> /30 (块大小 4)`,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex:    1,
					Title:       "问题 1：完成 VLSM 变长子网规划分配表（从大到小连续分配）",
					Type:        "fill",
					Explanation: "【破题思路】VLSM 填表四步零失误法：① 先按主机数从大到小排（400→200→60→2）；② 逐个找满足 2^h - 2 ≥ 需求的最小主机位 h（400→h=9→/23 占 2 个 C；200→h=8→/24 占 1 个 C；60→h=6→/26 步长 64）；③ 首尾紧挨顺次写出：32.0/23(32~33) → 34.0/24 → 35.0/26(.0~.63)；④ 核对无重叠且网络号能被块大小整除。",
					Question: `请根据 172.16.32.0/22 地址块依次填写各部门子网参数：
1. 研发部（需400主机）：网络地址为 (1)，子网掩码为 (2)（点分十进制）；
2. 行政部（需200主机）：紧接研发部之后分配，其网络地址为 (3)，广播地址为 (4)；
3. 财务部（需60主机）：紧接行政部之后分配，其子网掩码前缀为 /(5)，最后一个可用主机 IP 为 (6)。`,
					Blanks: []models.CaseBlank{
						{Index: 1, Prompt: "研发部网络地址", Answers: []string{"172.16.32.0"}, Explanation: "400 台主机需满足 2^h - 2 ≥ 400，取 h=9（2^9=512 个地址，/23 掩码）；研发部需求最大，直接从总地址块 172.16.32.0/22 起始处分配，网络地址为 172.16.32.0。", Score: 3},
						{Index: 2, Prompt: "研发部子网掩码(点分十进制)", Answers: []string{"255.255.254.0"}, Explanation: "/23 掩码占前 23 位为 1，第 3 字节为 11111110（256 - 2 = 254），第 4 字节全 0，故点分十进制子网掩码为 255.255.254.0。", Score: 3},
						{Index: 3, Prompt: "行政部网络地址", Answers: []string{"172.16.34.0"}, Explanation: "研发部 /23 跨越 2 个 /24 网段（占用 172.16.32.0 ~ 172.16.33.255），因此紧接其后连续分配的行政部起始网络地址为 172.16.34.0。", Score: 3},
						{Index: 4, Prompt: "行政部广播地址", Answers: []string{"172.16.34.255"}, Explanation: "200 台主机需 h=8（2^8-2=254 ≥ 200，即 /24 掩码），行政部完整范围为 172.16.34.0 ~ 172.16.34.255，主机位全 1 即广播地址 172.16.34.255。", Score: 3},
						{Index: 5, Prompt: "财务部子网掩码前缀数字", Answers: []string{"26", "/26"}, Explanation: "60 台主机需满足 2^h - 2 ≥ 60：h=5 仅 30 个不够，取 h=6（2^6-2=62 ≥ 60），网络位 = 32 - 6 = 26，故前缀为 /26（255.255.255.192）。", Score: 2},
						{Index: 6, Prompt: "财务部最后一个可用主机 IP", Answers: []string{"172.16.35.62"}, Explanation: "紧接行政部 34.255 之后，财务部网段为 172.16.35.0/26（步长 64，范围 .0 ~ .63）；扣除广播地址 .63 后，最后一个可用主机 IP 为 172.16.35.62。", Score: 2},
					},
				},
				{
					SubIndex:    2,
					Title:       "问题 2：综合布线距离规范与线序标准",
					Type:        "fill",
					Explanation: "【破题思路】综合布线送分题死盯两个铁数字：双绞线“水平永久链路 ≤ 90m + 两端跳线 ≤ 10m = 总信道 ≤ 100m”；T568B 线序记口诀“白橙橙、白绿蓝、白蓝绿、白棕棕”（百兆用 1/2/3/6，交叉线 1↔3、2↔6 互换）。",
					Question: `1. 水平布线子系统中，从楼层配线架到工作区信息插座的六类非屏蔽双绞线（Cat6 UTP）最大物理布线长度不应超过 (7) 米（含跳线总信道不超过 100 米）；
2. 制作直通双绞线时，两端均采用国际标准 T568B 线序，其中第 1、2 脚对应的线色分别为白橙、(8)。`,
					Blanks: []models.CaseBlank{
						{Index: 7, Prompt: "水平永久链路最大米数", Answers: []string{"90"}, Explanation: "综合布线标准（GB 50311 / TIA-568）规定：水平配线子系统永久链路双绞线最大 90 米，工作区与配线间跳线合计 ≤ 10 米，总信道不超过 100 米以防电信号衰减。", Score: 2},
						{Index: 8, Prompt: "T568B 第2脚线色", Answers: []string{"橙", "橙色"}, Explanation: "工程默认主流 T568B 线序为：1白橙、2橙、3白绿、4蓝、5白蓝、6绿、7白棕、8棕；与之相对的 T568A 则是把绿对与橙对（1↔3、2↔6）互换。", Score: 2},
					},
				},
			},
		},
	}
}
