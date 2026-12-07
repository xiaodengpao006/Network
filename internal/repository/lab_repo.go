// package repository 属于仓储层（Repository Pattern）
// 作用：负责所有数据获取与持久化，将底层数据存储细节与上层业务彻底隔离，
// 遵循依赖倒置原则（DIP）与迪米特法则（LoD）。
package repository

import (
	"context"
	"fmt"
	"rk-quiz/internal/models"
)

// InMemLabRepository 是 LabRepository 接口的一个具体实现
// 使用内存预置数据，保证即使离线无外部数据库也能 100% 毫秒级响应
type InMemLabRepository struct {
	scenarios []models.LabScenario
}

// NewInMemLabRepository 构造函数（Constructor Pattern）
// Go 语言没有专门的 constructor 语法，通常以 NewXxx 命名函数来创建并初始化结构体指针
func NewInMemLabRepository() *InMemLabRepository {
	return &InMemLabRepository{
		scenarios: initLabScenarios(),
	}
}

// ListScenarios 实现 LabRepository 接口的 ListScenarios 方法
// 语法：(r *InMemLabRepository) 叫方法接收者（Receiver），表明该方法绑定到了 InMemLabRepository 结构体上
func (r *InMemLabRepository) ListScenarios(ctx context.Context) ([]models.LabScenario, error) {
	return r.scenarios, nil
}

// GetScenarioByID 根据实验 ID 查询单个实验详情
func (r *InMemLabRepository) GetScenarioByID(ctx context.Context, id string) (*models.LabScenario, error) {
	for _, s := range r.scenarios {
		if s.ID == id {
			return &s, nil
		}
	}
	return nil, fmt.Errorf("实验场景 '%s' 不存在", id)
}

// initLabScenarios 初始化软考网络工程师下午场 6 大必考案例实操场景
func initLabScenarios() []models.LabScenario {
	return []models.LabScenario{
		{
			ID:         "lab-vlan-trunk",
			Title:      "实验一：VLAN 划分与跨交换机 802.1Q Trunk 干道实战",
			Category:   "交换技术 (下午题二核心)",
			Difficulty: 1,
			ExamPoints: "历年软考下午试题二 (1)~(4) 空必考 · 出现频率 95%",
			Description: `【试题背景与考题需求】：
某企业部署了两台华为 S5700 交换机（Switch-A 与 Switch-B）。
行政部属于 VLAN 10，研发部属于 VLAN 20。
要求：
1. 在 Switch-A 上批量创建 VLAN 10 与 VLAN 20；
2. 将接入端口 Ethernet0/0/1 配置为 Access 模式，并划分到 VLAN 10；
3. 将接入端口 Ethernet0/0/2 配置为 Access 模式，并划分到 VLAN 20；
4. 将两台交换机互联的 GigabitEthernet0/0/1 端口配置为 802.1Q Trunk 模式，并允许 VLAN 10 和 VLAN 20 通过。`,
			TopologyText: `
  [ 行政部 PC-1 ] (VLAN 10)
        | (E0/0/1)
   +----------+                              +----------+
   | Switch-A | G0/0/1 ===================== | Switch-B |
   +----------+            Trunk 干道        +----------+
        | (E0/0/2)          (放行 10, 20)          |
  [ 研发部 PC-2 ] (VLAN 20)                   [ 对应部门 PC ]
`,
			DeviceName: "Switch-A",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-vlan",
					Title:       "批量创建 VLAN 10 与 VLAN 20",
					CommandHint: "vlan batch 10 20",
					TargetKey:   "vlan:10,20",
				},
				{
					ID:          "cp-acc-e01",
					Title:       "端口 E0/0/1 设为 Access 并加入 VLAN 10",
					CommandHint: "interface Ethernet0/0/1 -> port link-type access -> port default vlan 10",
					TargetKey:   "port:e0/0/1:access:10",
				},
				{
					ID:          "cp-acc-e02",
					Title:       "端口 E0/0/2 设为 Access 并加入 VLAN 20",
					CommandHint: "interface Ethernet0/0/2 -> port link-type access -> port default vlan 20",
					TargetKey:   "port:e0/0/2:access:20",
				},
				{
					ID:          "cp-trunk-g01",
					Title:       "端口 G0/0/1 设为 Trunk 并放行 VLAN 10 和 20",
					CommandHint: "interface GigabitEthernet0/0/1 -> port link-type trunk -> port trunk allow-pass vlan 10 20",
					TargetKey:   "port:g0/0/1:trunk:10,20",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"sysname Switch-A",
				"vlan batch 10 20",
				"interface Ethernet 0/0/1",
				" port link-type access",
				" port default vlan 10",
				"quit",
				"interface Ethernet 0/0/2",
				" port link-type access",
				" port default vlan 20",
				"quit",
				"interface GigabitEthernet 0/0/1",
				" port link-type trunk",
				" port trunk allow-pass vlan 10 20",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 历年真题中最常见的填空：
   - 考空 link-type 填：trunk
   - 考空 allow-pass 填：allow-pass 或 vlan 10 20
2. 致命易错点：
   - 华为 VRP 放行命令必须带 allow-pass！很多考生记混思科写成 "port trunk permit vlan"，直接丢分！
   - 批量建 VLAN 关键字是 batch（vlan batch 10 20），不可拆成多条浪费时间。`,
		},
		{
			ID:         "lab-svi-routing",
			Title:      "实验二：三层交换机 SVI (Vlanif) 跨 VLAN 路由互联",
			Category:   "交换技术 (下午题二核心)",
			Difficulty: 2,
			ExamPoints: "历年软考下午试题二 (Vlanif 网关配置) · 出现频率 90%",
			Description: `【试题背景与考题需求】：
某核心交换机 Core-Switch 下联多个二层接入交换机。
各业务部门划分在不同 VLAN 中，需要通过三层交换机实现跨网段二层隔离、三层互通。
参数规划：
- VLAN 10 网关地址：192.168.10.1/24
- VLAN 20 网关地址：192.168.20.1/24
要求：
1. 创建 VLAN 10 与 VLAN 20；
2. 分别创建虚拟三层接口 interface Vlanif 10 与 interface Vlanif 20；
3. 为各 Vlanif 接口正确配置 IP 地址与子网掩码。`,
			TopologyText: `
                   +-------------------+
                   | Core-Switch (SVI) |
                   +-------------------+
                       /           \
           Vlanif 10  /             \  Vlanif 20
      192.168.10.1/24/               \ 192.168.20.1/24
                    /                 \
         [ VLAN 10 终端网段 ]     [ VLAN 20 终端网段 ]
`,
			DeviceName: "Core-Switch",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-vlan",
					Title:       "创建业务 VLAN 10 和 20",
					CommandHint: "vlan batch 10 20",
					TargetKey:   "vlan:10,20",
				},
				{
					ID:          "cp-vlanif10",
					Title:       "配置 Vlanif 10 网关 IP 192.168.10.1 255.255.255.0",
					CommandHint: "interface Vlanif 10 -> ip address 192.168.10.1 255.255.255.0",
					TargetKey:   "vlanif:10:192.168.10.1",
				},
				{
					ID:          "cp-vlanif20",
					Title:       "配置 Vlanif 20 网关 IP 192.168.20.1 255.255.255.0",
					CommandHint: "interface Vlanif 20 -> ip address 192.168.20.1 24",
					TargetKey:   "vlanif:20:192.168.20.1",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"vlan batch 10 20",
				"interface Vlanif 10",
				" ip address 192.168.10.1 255.255.255.0",
				"quit",
				"interface Vlanif 20",
				" ip address 192.168.20.1 255.255.255.0",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 很多运维转型的初学者习惯了路由器，在交换机上试图给物理以太接口（如 G0/0/1）配 IP，这是二层口，系统会报错！
2. 三层交换机的三层接口全称是 "VLAN Interface"，在华为中简写为 "Vlanif"（例如 interface Vlanif 10）。
3. 软考下午卷经常挖空：
   - "interface (1) 10" -> 填 Vlanif！
   - 子网掩码写 255.255.255.0 或 24 在真题阅卷中通常均认可。`,
		},
		{
			ID:         "lab-ospf-area",
			Title:      "实验三：OSPF 动态路由单区域/多区域配置与反掩码宣告",
			Category:   "路由技术 (下午题三核心)",
			Difficulty: 2,
			ExamPoints: "历年软考下午试题三 (OSPF 进程、Area、反掩码) · 出现频率 90%",
			Description: `【试题背景与考题需求】：
某园区骨干路由器 Router-A 与多台汇聚路由器运行 OSPF 路由协议。
Router-A 规划如下：
- OSPF 进程号：1，Router-ID 指定为：1.1.1.1
- 骨干区域：Area 0
- 直连业务网段：192.168.1.0/24 需要宣告进 Area 0
- 直连互联链路：10.0.0.0/30 需要宣告进 Area 0
要求：
1. 启动 OSPF 进程 1 并手动指定 Router-ID 1.1.1.1；
2. 进入骨干区域 0；
3. 正确使用【通配符反掩码 (Wildcard Mask)】宣告网段。`,
			TopologyText: `
           [ 业务网段 192.168.1.0/24 ]
                      |
                (G0/0/1 .1)
              +------------+
              |  Router-A  | (OSPF Process 1, Router-ID 1.1.1.1)
              +------------+
                (G0/0/2 .1)
                      |  10.0.0.0/30 (互联链路, Area 0)
                (G0/0/2 .2)
              +------------+
              |  Router-B  | (OSPF Process 1, Router-ID 2.2.2.2)
              +------------+
`,
			DeviceName: "Router-A",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-ospf-init",
					Title:       "启动 OSPF 进程 1 并配置 router-id 1.1.1.1",
					CommandHint: "ospf 1 router-id 1.1.1.1",
					TargetKey:   "ospf:1:1.1.1.1",
				},
				{
					ID:          "cp-ospf-area0",
					Title:       "进入骨干区域 area 0",
					CommandHint: "area 0 (或 area 0.0.0.0)",
					TargetKey:   "ospf:area:0",
				},
				{
					ID:          "cp-ospf-net1",
					Title:       "正确宣告 192.168.1.0 反掩码 0.0.0.255",
					CommandHint: "network 192.168.1.0 0.0.0.255",
					TargetKey:   "ospf:net:192.168.1.0:0.0.0.255",
				},
				{
					ID:          "cp-ospf-net2",
					Title:       "正确宣告 10.0.0.0 反掩码 0.0.0.3 (/30掩码252，反掩码3)",
					CommandHint: "network 10.0.0.0 0.0.0.3",
					TargetKey:   "ospf:net:10.0.0.0:0.0.0.3",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"ospf 1 router-id 1.1.1.1",
				" area 0",
				"  network 192.168.1.0 0.0.0.255",
				"  network 10.0.0.0 0.0.0.3",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 致命考点【通配符反掩码】：
   - /24 掩码 255.255.255.0 -> 反掩码是 255.255.255.255 - 掩码 = 0.0.0.255！
   - /30 掩码 255.255.255.252 -> 反掩码是 255 - 252 = 0.0.0.3！
   - 考场绝对禁止写普通掩码，只要出现 255.255.255.0 直接判 0 分！
2. 骨干区域编号是 0 或 0.0.0.0，二者等价。`,
		},
		{
			ID:         "lab-acl-nat",
			Title:      "实验四：基本 ACL 与 Easy-IP NAT 互联网出口配置",
			Category:   "安全网关 (下午题三压轴)",
			Difficulty: 3,
			ExamPoints: "历年软考下午试题三 (NAT Outbound 与 ACL) · 出现频率 85%",
			Description: `【试题背景与考题需求】：
某企业路由器 Router-GW 担任出口网关。
内部办公局域网为 192.168.1.0/24，出口公网接口为 GigabitEthernet0/0/2（已配置公网固定 IP 202.100.1.1）。
现需要让内部局域网用户通过公网接口 IP 上网（Easy-IP 模式）。
要求：
1. 配置基本访问控制列表 ACL 2000；
2. 编写编号为 5 的规则，允许 192.168.1.0/24 网段的数据包通过；
3. 进入公网出口 GigabitEthernet0/0/2，应用 Easy-IP NAT 转换。`,
			TopologyText: `
  [ 内部内网局域网 ] 192.168.1.0/24
           |
       (G0/0/1 .1)
     +------------+
     | Router-GW  | (ACL 2000 抓取内网流量)
     +------------+
       (G0/0/2 出口 202.100.1.1) ---> [ Internet 互联网 ]
           |
     Easy-IP NAT (nat outbound 2000)
`,
			DeviceName: "Router-GW",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-acl-create",
					Title:       "创建基本访问控制列表 acl 2000",
					CommandHint: "acl 2000",
					TargetKey:   "acl:2000",
				},
				{
					ID:          "cp-acl-rule",
					Title:       "配置 rule 5 允许内网 192.168.1.0 0.0.0.255",
					CommandHint: "rule 5 permit source 192.168.1.0 0.0.0.255",
					TargetKey:   "acl:rule:192.168.1.0",
				},
				{
					ID:          "cp-nat-outbound",
					Title:       "在出口 G0/0/2 应用 nat outbound 2000",
					CommandHint: "interface GigabitEthernet 0/0/2 -> nat outbound 2000",
					TargetKey:   "nat:outbound:2000",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"acl 2000",
				" rule 5 permit source 192.168.1.0 0.0.0.255",
				"quit",
				"interface GigabitEthernet 0/0/2",
				" nat outbound 2000",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. ACL 编号分类必须倒背如流：
   - 2000 ~ 2999：基本 ACL（只检查源 IP）
   - 3000 ~ 3999：高级 ACL（检查源 IP、目的 IP、协议、端口号）
2. 试题挖空高频：
   - "nat (1) 2000" -> 填 outbound！
   - Easy-IP 是小型企业最常用的 NAT，不需要配置 address-group 地址池，直接复用出口接口 IP！`,
		},
		{
			ID:         "lab-vrrp-gateway",
			Title:      "实验五：VRRP 双机热备与主备网关冗余配置",
			Category:   "高可用网关 (下午题二/三拔高)",
			Difficulty: 3,
			ExamPoints: "历年软考下午网关冗余与可靠性高频题 · 出现频率 80%",
			Description: `【试题背景与考题需求】：
企业网络汇聚层部署了两台三层交换机（Switch-Master 与 Switch-Backup），通过 VRRP 实现网关冗余。
- 业务 VLAN 10，虚拟网关虚拟 IP（VIP）：192.168.10.254
- Switch-Master 实 IP：192.168.10.251，作为主网关，优先级设置为 120
- Switch-Backup 实 IP：192.168.10.252，作为备网关，保持默认优先级 100
要求：
在 Switch-Master 的 Vlanif 10 接口上配置 VRRP 备份组 1，设定虚拟 IP 为 192.168.10.254，并将优先级调整为 120。`,
			TopologyText: `
                   [ 虚拟网关 VIP: 192.168.10.254 ]
                       /                    \
     +-----------------------+        +----------------------+
     | Switch-Master (主网关)|        | Switch-Backup(备网关)|
     | Vlanif 10: .251       |        | Vlanif 10: .252      |
     | VRID 1, Priority 120  |        | VRID 1, Priority 100 |
     +-----------------------+        +----------------------+
                       \                    /
                  [ 下联终端 PC 网关指向 .254 ]
`,
			DeviceName: "Switch-Master",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-vrrp-vip",
					Title:       "创建备份组 1 并指定虚拟 IP 192.168.10.254",
					CommandHint: "interface Vlanif 10 -> vrrp vrid 1 virtual-ip 192.168.10.254",
					TargetKey:   "vrrp:vrid1:vip:192.168.10.254",
				},
				{
					ID:          "cp-vrrp-pri",
					Title:       "修改主网关优先级为 120 (抢占 Master)",
					CommandHint: "vrrp vrid 1 priority 120",
					TargetKey:   "vrrp:vrid1:pri:120",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"interface Vlanif 10",
				" vrrp vrid 1 virtual-ip 192.168.10.254",
				" vrrp vrid 1 priority 120",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. VRRP 默认优先级是 100，数值越大越优先。若希望 Master 设备优先抢占，一般将优先级设置为 120。
2. 试题挖空高频：
   - "vrrp vrid 1 (1) 192.168.10.254" -> 填 virtual-ip
   - "vrrp vrid 1 (2) 120" -> 填 priority`,
		},
		{
			ID:         "lab-dhcp-pool",
			Title:      "实验六：DHCP 全局地址池与排除静态 IP 地址实战",
			Category:   "应用服务 (下午题二/四核心)",
			Difficulty: 2,
			ExamPoints: "历年软考下午 DHCP 配置题 · 出现频率 85%",
			Description: `【试题背景与考题需求】：
在核心交换机 Core-SW 上配置基于全局地址池的 DHCP 服务，为办公网终端动态分配 IP 地址。
规划参数：
- 地址池名称：office_pool
- 分配网段：192.168.10.0/24
- 网关地址：192.168.10.1
- DNS 服务器：114.114.114.114
- 保留 IP（用于固定打印机与服务器，不自动下发）：192.168.10.200 到 192.168.10.254
要求：
1. 全局开启 DHCP 功能；
2. 创建全局地址池并配置网段、网关与 DNS；
3. 排除静态保留 IP 地址范围。`,
			TopologyText: `
                 +-----------------------+
                 |   Core-SW (DHCP Server)
                 +-----------------------+
                             |
                   [ office_pool: 192.168.10.0/24 ]
                   - 网关: 192.168.10.1
                   - 排除: 192.168.10.200 ~ .254
                             |
                   [ 办公 PC 自动获取 IP ]
`,
			DeviceName: "Core-SW",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-dhcp-enable",
					Title:       "全局开启 DHCP 功能 (dhcp enable)",
					CommandHint: "dhcp enable",
					TargetKey:   "dhcp:enable",
				},
				{
					ID:          "cp-dhcp-pool",
					Title:       "创建地址池并配置 network 与 gateway-list",
					CommandHint: "ip pool office_pool -> network 192.168.10.0 mask 24 -> gateway-list 192.168.10.1",
					TargetKey:   "dhcp:pool:office_pool",
				},
				{
					ID:          "cp-dhcp-exclude",
					Title:       "排除保留地址 (excluded-ip-address 192.168.10.200 192.168.10.254)",
					CommandHint: "excluded-ip-address 192.168.10.200 192.168.10.254",
					TargetKey:   "dhcp:excluded",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"dhcp enable",
				"ip pool office_pool",
				" network 192.168.10.0 mask 255.255.255.0",
				" gateway-list 192.168.10.1",
				" dns-list 114.114.114.114",
				" excluded-ip-address 192.168.10.200 192.168.10.254",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 华为配置 DHCP 第一步必须写 "dhcp enable"，很多考生直接建 pool 导致 DHCP 根本不工作！
2. 排除 IP 的关键字是 "excluded-ip-address"，格式为 "起始IP 结束IP"。
3. 网关配置命令是 "gateway-list"，DNS 配置命令是 "dns-list"。`,
		},
		{
			ID:         "lab-eth-trunk",
			Title:      "实验七：Eth-Trunk 静态 LACP 链路聚合与高带宽冗余配置",
			Category:   "交换进阶 (近3年下午必考)",
			Difficulty: 2,
			ExamPoints: "2023~2026 下午试题一/二 Eth-Trunk + LACP 扩容必考 · 出现频率 90%",
			Description: `【试题背景与考题需求】：
某企业核心交换机 Core-SW1 与汇聚交换机 Agg-SW2 之间采用双千兆光纤互联，需要通过链路聚合实现带宽叠加与链路热备。
要求：
1. 创建逻辑聚合接口 Eth-Trunk 1，并配置为静态 LACP 协商模式（mode lacp-static）；
2. 将 Eth-Trunk 1 设为 Trunk 模式，并放行 VLAN 10 和 VLAN 20；
3. 将物理成员端口 GigabitEthernet0/0/1 和 GigabitEthernet0/0/2 加入聚合组 Eth-Trunk 1。`,
			TopologyText: `
   +------------+  G0/0/1 ================== G0/0/1  +------------+
   |  Core-SW1  |        Eth-Trunk 1 (LACP)          |  Agg-SW2   |
   |  (LACP主)  |  G0/0/2 ================== G0/0/2  |  (汇聚层)  |
   +------------+        Trunk 放行 VLAN 10,20       +------------+
`,
			DeviceName: "Core-SW1",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-et-lacp",
					Title:       "创建 Eth-Trunk 1 并设为 mode lacp-static",
					CommandHint: "interface Eth-Trunk 1 -> mode lacp-static",
					TargetKey:   "ethtrunk:1:lacp-static",
				},
				{
					ID:          "cp-et-trunk",
					Title:       "Eth-Trunk 1 设为 Trunk 并放行 VLAN 10 20",
					CommandHint: "port link-type trunk -> port trunk allow-pass vlan 10 20",
					TargetKey:   "ethtrunk:1:trunk:10,20",
				},
				{
					ID:          "cp-et-mem1",
					Title:       "将 G0/0/1 加入 Eth-Trunk 1",
					CommandHint: "interface GigabitEthernet 0/0/1 -> eth-trunk 1",
					TargetKey:   "ethtrunk:member:g0/0/1:1",
				},
				{
					ID:          "cp-et-mem2",
					Title:       "将 G0/0/2 加入 Eth-Trunk 1",
					CommandHint: "interface GigabitEthernet 0/0/2 -> eth-trunk 1",
					TargetKey:   "ethtrunk:member:g0/0/2:1",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"vlan batch 10 20",
				"interface Eth-Trunk 1",
				" mode lacp-static",
				" port link-type trunk",
				" port trunk allow-pass vlan 10 20",
				"quit",
				"interface GigabitEthernet 0/0/1",
				" eth-trunk 1",
				"quit",
				"interface GigabitEthernet 0/0/2",
				" eth-trunk 1",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 华为链路聚合两种模式必背：手工负载分担 (mode manual load-balance) 与 静态 LACP 模式 (mode lacp-static)。
2. 铁律：物理成员口加入 Eth-Trunk 前，不能存在其他杂项配置；后续 VLAN / Trunk 策略全部打在逻辑口 Eth-Trunk 1 上！
3. 排错验证命令：display eth-trunk 1（看 Status 是否为 Up，Selected 成员口数量是否正确）。`,
		},
		{
			ID:         "lab-mstp-edge",
			Title:      "实验八：MSTP 多生成树主备根桥与边缘端口防环保护",
			Category:   "交换进阶 (防环高可用)",
			Difficulty: 2,
			ExamPoints: "下午案例 STP/MSTP 根桥选举、边缘端口与 BPDU 保护 · 出现频率 85%",
			Description: `【试题背景与考题需求】：
企业园区网部署双核心交换机防止二层广播风暴，同时保障接入终端即插即用不等待 30 秒转发延迟。
要求：
1. 全局配置生成树模式为 MSTP（stp mode mstp）；
2. 将当前核心交换机 Core-SW1 指定为实例 1（VLAN 10）的主根桥（stp instance 1 root primary）；
3. 进入连接终端 PC 的接口 Ethernet0/0/1，将其配置为边缘端口（stp edged-port enable）；
4. 全局开启 BPDU 保护功能（stp bpdu-protection），防止边缘端口被私接小交换机攻击。`,
			TopologyText: `
        [ Core-SW1 (Instance 1 主根桥) ] ==== [ Core-SW2 (备根桥) ]
                       |
            (E0/0/1: 边缘端口 + BPDU保护)
                       |
                  [ 终端 PC-1 ]
`,
			DeviceName: "Core-SW1",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-stp-mode",
					Title:       "配置生成树工作模式为 MSTP",
					CommandHint: "stp mode mstp",
					TargetKey:   "stp:mode:mstp",
				},
				{
					ID:          "cp-stp-root",
					Title:       "指定实例 1 主根桥 (stp instance 1 root primary)",
					CommandHint: "stp instance 1 root primary",
					TargetKey:   "stp:root:1:primary",
				},
				{
					ID:          "cp-stp-edge",
					Title:       "接口 E0/0/1 开启边缘端口 (stp edged-port enable)",
					CommandHint: "interface Ethernet 0/0/1 -> stp edged-port enable",
					TargetKey:   "stp:edged:e0/0/1",
				},
				{
					ID:          "cp-stp-bpdu",
					Title:       "全局开启 BPDU 保护 (stp bpdu-protection)",
					CommandHint: "stp bpdu-protection",
					TargetKey:   "stp:bpdu-protection",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"stp mode mstp",
				"stp instance 1 root primary",
				"stp bpdu-protection",
				"interface Ethernet 0/0/1",
				" stp edged-port enable",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. stp root primary 会自动把桥优先级设为 0；stp root secondary 设为 4096（华为默认 32768，步长 4096）。
2. 边缘端口（edged-port）直接进入 Forwarding 转发状态不经历 30s 延迟；一旦配合 stp bpdu-protection，若边缘口收到伪造 BPDU 帧会自动将端口 Error-Down 阻断！`,
		},
		{
			ID:         "lab-router-on-stick",
			Title:      "实验九：单臂路由 Dot1Q 子接口与 ARP 广播必考坑实战",
			Category:   "路由交换综合 (经典真题)",
			Difficulty: 2,
			ExamPoints: "2023下试题四单臂路由原题考点 · arp broadcast enable 丢分率 70%",
			Description: `【试题背景与考题需求】：
某小型分支机构只有二层交换机和一台出口路由器 AR-Branch，需在路由器物理口 G0/0/1 上通过单臂路由实现 VLAN 10（192.168.10.1/24）和 VLAN 20（192.168.20.1/24）互通。
要求：
1. 创建逻辑子接口 GigabitEthernet0/0/1.10，终结 VLAN 10 的 802.1Q 标签，配置 IP 192.168.10.1/24，并开启 ARP 广播功能；
2. 创建逻辑子接口 GigabitEthernet0/0/1.20，终结 VLAN 20 的 802.1Q 标签，配置 IP 192.168.20.1/24，并开启 ARP 广播功能。`,
			TopologyText: `
        +--------------------+
        |     AR-Branch      |
        | G0/0/1.10 (.10.1)  |
        | G0/0/1.20 (.20.1)  |
        +---------+----------+
                  | 802.1Q Trunk
        +---------+----------+
        |    二层接入 SW     |
        +----+----------+----+
       (VLAN 10)      (VLAN 20)
`,
			DeviceName: "AR-Branch",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-sub10-dot1q",
					Title:       "子接口 G0/0/1.10 配置 dot1q termination vid 10 与 IP 192.168.10.1",
					CommandHint: "interface G0/0/1.10 -> dot1q termination vid 10 -> ip address 192.168.10.1 24",
					TargetKey:   "subif:g0/0/1.10:vid10:192.168.10.1",
				},
				{
					ID:          "cp-sub10-arp",
					Title:       "子接口 G0/0/1.10 开启 ARP 广播 (arp broadcast enable)",
					CommandHint: "arp broadcast enable",
					TargetKey:   "subif:g0/0/1.10:arp",
				},
				{
					ID:          "cp-sub20-dot1q",
					Title:       "子接口 G0/0/1.20 配置 dot1q termination vid 20 与 IP 192.168.20.1",
					CommandHint: "interface G0/0/1.20 -> dot1q termination vid 20 -> ip address 192.168.20.1 24",
					TargetKey:   "subif:g0/0/1.20:vid20:192.168.20.1",
				},
				{
					ID:          "cp-sub20-arp",
					Title:       "子接口 G0/0/1.20 开启 ARP 广播 (arp broadcast enable)",
					CommandHint: "arp broadcast enable",
					TargetKey:   "subif:g0/0/1.20:arp",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"interface GigabitEthernet 0/0/1.10",
				" dot1q termination vid 10",
				" ip address 192.168.10.1 24",
				" arp broadcast enable",
				"quit",
				"interface GigabitEthernet 0/0/1.20",
				" dot1q termination vid 20",
				" ip address 192.168.20.1 24",
				" arp broadcast enable",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 华为路由器 Dot1Q 终结子接口默认【丢弃广播报文】！如果不敲 "arp broadcast enable"，PC 发出的 ARP 请求路由器根本不回，全网 Ping 不通网关！
2. 这一空在 2023 下真题及多套模拟卷中反复作为 3 分核心填空出现，必须肌肉记忆！`,
		},
		{
			ID:         "lab-float-bfd",
			Title:      "实验十：双 ISP 浮动静态路由与 BFD 毫秒级联动切换",
			Category:   "路由进阶 (2023~2025高频)",
			Difficulty: 3,
			ExamPoints: "2023下试题一 / 2025下试题三 静态路由 + BFD 联动必考",
			Description: `【试题背景与考题需求】：
企业出口网关 GW-Router 双上行接入电信主链路（下一跳 202.100.1.1）与联通备用链路（下一跳 211.90.1.1）。
要求：
1. 全局开启 BFD 功能（bfd）；
2. 配置电信主出口默认路由（保持默认优先级 60）：ip route-static 0.0.0.0 0.0.0.0 202.100.1.1；
3. 配置联通备用浮动默认路由，将优先级调低至 100（preference 100），实现主链路断线时秒级切换至联通出口。`,
			TopologyText: `
                    +--> G0/0/1 (主: 电信 202.100.1.1, pref 60 + BFD)
   [ 内网 ] --- [ GW-Router ]
                    +--> G0/0/2 (备: 联通 211.90.1.1, pref 100)
`,
			DeviceName: "GW-Router",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-bfd-enable",
					Title:       "全局开启 BFD 双向转发检测 (bfd)",
					CommandHint: "bfd",
					TargetKey:   "bfd:enable",
				},
				{
					ID:          "cp-route-main",
					Title:       "配置电信主默认路由 (下一跳 202.100.1.1)",
					CommandHint: "ip route-static 0.0.0.0 0.0.0.0 202.100.1.1",
					TargetKey:   "route:default:202.100.1.1",
				},
				{
					ID:          "cp-route-backup",
					Title:       "配置联通浮动备用路由 (下一跳 211.90.1.1 preference 100)",
					CommandHint: "ip route-static 0.0.0.0 0.0.0.0 211.90.1.1 preference 100",
					TargetKey:   "route:default:211.90.1.1:pref100",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"bfd",
				"quit",
				"ip route-static 0.0.0.0 0.0.0.0 202.100.1.1",
				"ip route-static 0.0.0.0 0.0.0.0 211.90.1.1 preference 100",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 为什么要用 BFD？因为两台路由器中间若有光电转换器/传输网设备，远端断纤时本端物理口依然是 Up，静态路由不会自动撤销！联动 BFD (track bfd-session) 可在 30~50ms 内检测链路中断并触发浮动路由接管。
2. 华为静态路由默认 preference = 60，数值越大优先级越低，备路由通常设 80 或 100。`,
		},
		{
			ID:         "lab-bgp-import",
			Title:      "实验十一：BGP 建邻、LoopBack 更新源与下一跳自修正",
			Category:   "路由压轴 (2024~2026真题)",
			Difficulty: 3,
			ExamPoints: "2024上试题四 / 2025上试题一 / 2026上试题四 BGP 核心配置",
			Description: `【试题背景与考题需求】：
骨干边界路由器 R1 位于 AS 65001，需要与同 AS 内部反射器 R2（LoopBack0: 2.2.2.2）建立高可靠 IBGP 邻居关系，并将本地 OSPF 进程 1 路由引入 BGP。
要求：
1. 进入 BGP 65001 视图，手动指定 router-id 1.1.1.1；
2. 指定 IBGP 对等体 2.2.2.2（as-number 65001）；
3. 指定使用 LoopBack 0 接口作为建立 TCP 连接的更新源（connect-interface LoopBack 0）；
4. 配置对 IBGP 对等体修改下一跳为本地（next-hop-local）；
5. 将 OSPF 进程 1 的路由引入 BGP（import-route ospf 1）。`,
			TopologyText: `
   [ OSPF Area 0 ] --- (R1: AS 65001, Lo0=1.1.1.1) === IBGP === (R2: AS 65001, Lo0=2.2.2.2)
`,
			DeviceName: "R1",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-bgp-as",
					Title:       "启动 bgp 65001 并配置 router-id 1.1.1.1",
					CommandHint: "bgp 65001 -> router-id 1.1.1.1",
					TargetKey:   "bgp:65001:rid:1.1.1.1",
				},
				{
					ID:          "cp-bgp-peer",
					Title:       "建立对等体 peer 2.2.2.2 as-number 65001",
					CommandHint: "peer 2.2.2.2 as-number 65001",
					TargetKey:   "bgp:peer:2.2.2.2:65001",
				},
				{
					ID:          "cp-bgp-src",
					Title:       "指定 LoopBack 0 更新源 (connect-interface LoopBack 0)",
					CommandHint: "peer 2.2.2.2 connect-interface LoopBack 0",
					TargetKey:   "bgp:peer:2.2.2.2:loopback0",
				},
				{
					ID:          "cp-bgp-nhl",
					Title:       "配置下一跳自修正 (peer 2.2.2.2 next-hop-local)",
					CommandHint: "peer 2.2.2.2 next-hop-local",
					TargetKey:   "bgp:peer:2.2.2.2:next-hop-local",
				},
				{
					ID:          "cp-bgp-imp",
					Title:       "将 OSPF 1 路由引入 BGP (import-route ospf 1)",
					CommandHint: "import-route ospf 1",
					TargetKey:   "bgp:import:ospf1",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"bgp 65001",
				" router-id 1.1.1.1",
				" peer 2.2.2.2 as-number 65001",
				" peer 2.2.2.2 connect-interface LoopBack 0",
				" peer 2.2.2.2 next-hop-local",
				" import-route ospf 1",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 为什么 IBGP 一定要配 next-hop-local？因为路由器把从 EBGP 学来的路由转给 IBGP 邻居时，默认【不修改 Next_Hop】，导致内部路由器找不到公网互联段下一跳而路由不可达！
2. 用环回口建邻必配 connect-interface LoopBack 0（若是 EBGP 多跳还需补 peer ... ebgp-max-hop 2）！`,
		},
		{
			ID:         "lab-usg-firewall",
			Title:      "实验十二：华为 USG 防火墙安全域、安全策略与 NAT Server",
			Category:   "网络安全压轴 (高频必考)",
			Difficulty: 3,
			ExamPoints: "2023上/2024上/2025下 试题一 USG 安全域 + security-policy + NAT Server",
			Description: `【试题背景与考题需求】：
企业边界部署华为 USG6000E 防火墙：G1/0/1 接内网 Trust 区，G1/0/2 接公网 Untrust 区。
需放行内网到外网的访问策略，同时将内网 Web 服务器（192.168.10.100:80）映射为公网地址 202.100.1.10:80 对外发布。
要求：
1. 将 G1/0/1 加入 trust 安全区域，将 G1/0/2 加入 untrust 安全区域；
2. 进入 security-policy 视图，创建名为 permit_out 的规则，配置 source-zone trust、destination-zone untrust、action permit；
3. 配置静态端口映射：nat server protocol tcp global 202.100.1.10 80 inside 192.168.10.100 80。`,
			TopologyText: `
   [ 内网 Trust ] --(G1/0/1)-- [ USG6000E 防火墙 ] --(G1/0/2)-- [ Internet Untrust ]
   Web: 192.168.10.100:80      (security-policy + NAT Server)    公网: 202.100.1.10:80
`,
			DeviceName: "USG-FW",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-fw-trust",
					Title:       "将 G1/0/1 加入 Trust 安全区域",
					CommandHint: "firewall zone trust -> add interface GigabitEthernet 1/0/1",
					TargetKey:   "fw:zone:trust:g1/0/1",
				},
				{
					ID:          "cp-fw-untrust",
					Title:       "将 G1/0/2 加入 Untrust 安全区域",
					CommandHint: "firewall zone untrust -> add interface GigabitEthernet 1/0/2",
					TargetKey:   "fw:zone:untrust:g1/0/2",
				},
				{
					ID:          "cp-fw-policy",
					Title:       "配置安全策略允许 Trust 访问 Untrust",
					CommandHint: "security-policy -> rule name permit_out -> source-zone trust -> destination-zone untrust -> action permit",
					TargetKey:   "fw:policy:trust:untrust:permit",
				},
				{
					ID:          "cp-fw-natserver",
					Title:       "配置 NAT Server 映射 Web 80 端口",
					CommandHint: "nat server protocol tcp global 202.100.1.10 80 inside 192.168.10.100 80",
					TargetKey:   "fw:natserver:202.100.1.10:192.168.10.100",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"firewall zone trust",
				" add interface GigabitEthernet 1/0/1",
				"quit",
				"firewall zone untrust",
				" add interface GigabitEthernet 1/0/2",
				"quit",
				"security-policy",
				" rule name permit_out",
				"  source-zone trust",
				"  destination-zone untrust",
				"  action permit",
				"quit",
				"quit",
				"nat server protocol tcp global 202.100.1.10 80 inside 192.168.10.100 80",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. USG 默认四大安全区优先级必背：Local(100) > Trust(85) > DMZ(50) > Untrust(5)，域间默认拒绝所有流量！
2. NAT Server 顺序口诀：“先外(global 公网IP) 后内(inside 私网IP)”，千万别写反！`,
		},
		{
			ID:         "lab-tshoot-ospf-vlan",
			Title:      "实验十三：🔥 现场排错实战（OSPF反掩码 + Trunk漏放行 + 单臂ARP故障）",
			Category:   "故障排错 (近2年拉分大题)",
			Difficulty: 3,
			ExamPoints: "2023下/2025下/2026上 现场读 display 配置找错并修复",
			Description: `【故障工单背景】：
值班同事刚刚割接完核心路由器/网关，结果出现 3 个严重故障：
- 故障 1：VLAN 20 终端跨交换机完全不通（怀疑 G0/0/1 Trunk 干道漏放行）；
- 故障 2：OSPF Area 0 无法宣告 192.168.10.0/24 网段（怀疑误写了正掩码 255.255.255.0！）；
- 故障 3：单臂路由子接口 G0/0/1.10 无法响应终端 ARP 请求。
【排错任务】：
1. 先执行 display current-configuration 或 display ospf peer 查看当前预置的错误配置；
2. 补齐 G0/0/1 Trunk 口放行 VLAN 20；
3. 进入 OSPF 1 Area 0，用 undo network 192.168.10.0 255.255.255.0 删除错误宣告，并重新用正确反掩码 0.0.0.255 宣告；
4. 进入子接口 G0/0/1.10 补全 arp broadcast enable！`,
			TopologyText: `
   [ 故障设备 Core-Fault ] --- 请先敲 display current-configuration 定位 3 处错误配置！
     ├── G0/0/1 (Trunk 仅放行 VLAN 10, 漏了 20!)
     ├── G0/0/1.10 (漏配 arp broadcast enable!)
     └── OSPF 1 Area 0 (误填正掩码 255.255.255.0!)
`,
			DeviceName: "Core-Fault",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-ts-disp",
					Title:       "使用 display current-configuration / display ospf peer 排查现状",
					CommandHint: "display current-configuration",
					TargetKey:   "tshoot:displayed",
				},
				{
					ID:          "cp-ts-trunk",
					Title:       "修复 G0/0/1 Trunk 放行 VLAN 20",
					CommandHint: "interface G0/0/1 -> port trunk allow-pass vlan 20",
					TargetKey:   "port:g0/0/1:trunk:10,20",
				},
				{
					ID:          "cp-ts-ospf",
					Title:       "删除 OSPF 错误正掩码并改用反掩码 0.0.0.255 宣告",
					CommandHint: "ospf 1 -> area 0 -> undo network 192.168.10.0 255.255.255.0 -> network 192.168.10.0 0.0.0.255",
					TargetKey:   "tshoot:ospf:fixed",
				},
				{
					ID:          "cp-ts-arp",
					Title:       "修复子接口 G0/0/1.10 开启 arp broadcast enable",
					CommandHint: "interface G0/0/1.10 -> arp broadcast enable",
					TargetKey:   "subif:g0/0/1.10:arp",
				},
			},
			ReferenceSolution: []string{
				"display current-configuration",
				"system-view",
				"interface GigabitEthernet 0/0/1",
				" port trunk allow-pass vlan 20",
				"quit",
				"ospf 1",
				" area 0",
				"  undo network 192.168.10.0 255.255.255.0",
				"  network 192.168.10.0 0.0.0.255",
				"quit",
				"quit",
				"interface GigabitEthernet 0/0/1.10",
				" arp broadcast enable",
				"return",
			},
			ExamAnalysis: `【架构师考场排错三板斧】：
1. 遇到故障题先看 display current-configuration / display ospf peer / display ip routing-table，按二层(VLAN/Trunk) → 三层(IP/ARP) → 路由(OSPF/反掩码) 逐层排障！
2. 华为设备删除错误配置统一在原命令前加 undo，这也是下午排错改错题的常考写法。`,
		},
		{
			ID:         "lab-ipv6-ospfv3",
			Title:      "实验十四：IPv6 无状态自动配置 (SLAAC) 与 OSPFv3 路由部署",
			Category:   "IPv6 前沿 (6版高频)",
			Difficulty: 3,
			ExamPoints: "2024下/2025下/6版教材 IPv6 全局开启 + RA 通告 + OSPFv3 接口宣告",
			Description: `【试题背景与考题需求】：
园区网启动 IPv6 双栈演进，需在出口网关路由器 R-IPv6 上为下联接入网段 G0/0/1 配置全球单播地址并启用无状态地址自动配置 (SLAAC)，同时运行 OSPFv3 进程 1 与核心骨干交换 IPv6 路由。
要求：
1. 全局开启 IPv6 转发功能 (ipv6)；
2. 进入 GigabitEthernet 0/0/1 接口，开启接口 IPv6 (ipv6 enable)，配置全球单播地址 2001:db8:10::1/64；
3. 解除华为设备默认抑制 RA 的限制，启用路由器通告以支持 SLAAC (undo ipv6 nd ra halt)；
4. 启动 OSPFv3 进程 1 并手工指定 32 位 Router-ID 为 1.1.1.1（纯 IPv6 设备无 IPv4 地址时必配！）；
5. 返回 G0/0/1 接口，在接口视图下宣告加入 OSPFv3 1 Area 0 (ospfv3 1 area 0)。`,
			TopologyText: `
   [ IPv6 主机 (SLAAC 自动获前缀) ] <--- RA 通告 ---(G0/0/1: 2001:db8:10::1/64)
                                                         |
                                                  [ R-IPv6 网关 ] -- OSPFv3 Area 0 --> [ 骨干网 ]
`,
			DeviceName: "R-IPv6",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-v6-global",
					Title:       "全局开启 IPv6 转发功能 (ipv6)",
					CommandHint: "ipv6",
					TargetKey:   "ipv6:enable",
				},
				{
					ID:          "cp-v6-if-addr",
					Title:       "G0/0/1 开启 IPv6 并配置 2001:db8:10::1/64",
					CommandHint: "interface G0/0/1 -> ipv6 enable -> ipv6 address 2001:db8:10::1/64",
					TargetKey:   "if:g0/0/1:ipv6:2001:db8:10::1",
				},
				{
					ID:          "cp-v6-ra",
					Title:       "G0/0/1 开启 RA 路由器通告支持 SLAAC (undo ipv6 nd ra halt)",
					CommandHint: "undo ipv6 nd ra halt",
					TargetKey:   "if:g0/0/1:ra:enabled",
				},
				{
					ID:          "cp-ospfv3-rid",
					Title:       "启动 OSPFv3 1 并手工配置 Router-ID 1.1.1.1",
					CommandHint: "ospfv3 1 -> router-id 1.1.1.1",
					TargetKey:   "ospfv3:1:rid:1.1.1.1",
				},
				{
					ID:          "cp-ospfv3-if",
					Title:       "在 G0/0/1 接口下绑定 OSPFv3 1 Area 0",
					CommandHint: "interface G0/0/1 -> ospfv3 1 area 0",
					TargetKey:   "if:g0/0/1:ospfv3:1:area0",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"ipv6",
				"ospfv3 1",
				" router-id 1.1.1.1",
				"quit",
				"interface GigabitEthernet 0/0/1",
				" ipv6 enable",
				" ipv6 address 2001:db8:10::1/64",
				" undo ipv6 nd ra halt",
				" ospfv3 1 area 0",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 华为路由器接口默认【禁止发送 IPv6 RA 报文】（即默认 ipv6 nd ra halt），终端无法通过 SLAAC 自动拿到前缀和网关！下午题考 SLAAC 时，undo ipv6 nd ra halt 是头号得分点！
2. OSPFv3 与 OSPFv2 两大必考区别：① OSPFv3 不再在进程下敲 network，而是直接在【接口视图】敲 ospfv3 进程号 area 区域号；② Router-ID 依然是 32 位 IPv4 点分十进制格式，必须手工配置！`,
		},
		{
			ID:         "lab-l2-security",
			Title:      "实验十五：园区二层安全加固（DHCP Snooping + 端口隔离 + DAI）",
			Category:   "园区安全 (高频简答/CLI)",
			Difficulty: 2,
			ExamPoints: "防私接小路由(DHCP Snooping) + 防 ARP 欺骗(DAI) + 端口隔离",
			Description: `【试题背景与考题需求】：
办公楼接入层交换机 Acc-Sec 下挂员工 PC（E0/0/1），上行经 G0/0/1 连接核心交换机与合法 DHCP 服务器。近期频发员工私接家用小路由导致内网拿错 IP 以及局域网 ARP 欺骗断网事件。
要求：
1. 全局开启 DHCP 服务 (dhcp enable) 并开启 DHCP Snooping 功能 (dhcp snooping enable)；
2. 将连接合法 DHCP 服务器的上行口 GigabitEthernet 0/0/1 设为信任口 (dhcp snooping trusted)，其余终端口保持默认非信任状态以丢弃私接路由器的 Offer/ACK；
3. 在终端接入口 Ethernet 0/0/1 开启端口隔离 (port-isolate enable)，阻断同 VLAN 终端间二层互访与横向渗透；
4. 在 Ethernet 0/0/1 开启基于 DHCP Snooping 绑定表的动态 ARP 检测 DAI (arp anti-attack check user-bind enable)。`,
			TopologyText: `
   [ 合法 DHCP Server ] --(核心)-- [ G0/0/1 (Trusted 信任口) ]
                                            |
                                     [ Acc-Sec 接入交换机 ]
                                            |
                     [ E0/0/1 (Untrusted + Port-Isolate + DAI) ] -- [ 办公 PC ]
`,
			DeviceName: "Acc-Sec",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-l2-dhcp",
					Title:       "全局开启 DHCP 功能 (dhcp enable)",
					CommandHint: "dhcp enable",
					TargetKey:   "dhcp:enable",
				},
				{
					ID:          "cp-l2-snoop",
					Title:       "全局开启 DHCP Snooping (dhcp snooping enable)",
					CommandHint: "dhcp snooping enable",
					TargetKey:   "l2sec:dhcp-snooping",
				},
				{
					ID:          "cp-l2-trust",
					Title:       "将上行口 G0/0/1 配置为 DHCP Snooping 信任口",
					CommandHint: "interface G0/0/1 -> dhcp snooping trusted",
					TargetKey:   "if:g0/0/1:dhcp-snooping:trusted",
				},
				{
					ID:          "cp-l2-iso",
					Title:       "在终端口 E0/0/1 开启二层端口隔离 (port-isolate enable)",
					CommandHint: "interface E0/0/1 -> port-isolate enable",
					TargetKey:   "if:e0/0/1:port-isolate",
				},
				{
					ID:          "cp-l2-dai",
					Title:       "在终端口 E0/0/1 开启 DAI 动态 ARP 检测",
					CommandHint: "arp anti-attack check user-bind enable",
					TargetKey:   "if:e0/0/1:dai",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"dhcp enable",
				"dhcp snooping enable",
				"interface GigabitEthernet 0/0/1",
				" dhcp snooping trusted",
				"quit",
				"interface Ethernet 0/0/1",
				" port-isolate enable",
				" arp anti-attack check user-bind enable",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. DHCP Snooping 黄金法则：开启后【所有接口默认都是 Untrusted】，必须把连向合法 DHCP 服务器的上联口配为 trusted，否则全网 PC 都拿不到 IP！
2. DAI（动态 ARP 检测）与 IPSG（IP 源防护）都依赖 DHCP Snooping 生成的【IP+MAC+VLAN+接口】四元绑定表！配置完成后可敲 display dhcp snooping 验证状态。`,
		},
		{
			ID:         "lab-ospf-nssa-summary",
			Title:      "实验十六：OSPF 多区域路由汇总、NSSA 与外部路由引入",
			Category:   "动态路由进阶 (高频压轴)",
			Difficulty: 3,
			ExamPoints: "OSPF ABR 区域间汇总 + NSSA 特殊区域 + import-route 外部引入",
			Description: `【试题背景与考题需求】：
企业分支路由器 R-ABR 作为 OSPF Area 1 与骨干 Area 0 的区域边界路由器 (ABR)。Area 1 下挂 4 个连续子网（172.16.0.0/24 ~ 172.16.3.0/24），且分支还需引入本地静态路由并阻挡骨干网泛洪大量 4/5 类外部 LSA。
要求：
1. 启动 OSPF 进程 1，配置 Router-ID 为 1.1.1.1；
2. 将非骨干区域 Area 1 配置为 NSSA 特殊区域 (nssa)，既屏蔽 4/5 类 LSA 又允许本区域通过 7 类 LSA 引入外部路由；
3. 在 Area 1 视图下配置 ABR 路由汇总：将 172.16.0.0/24 ~ 172.16.3.0/24 聚合成一条 172.16.0.0 255.255.252.0 (abr-summary)；
4. 在 OSPF 1 进程视图下将静态路由引入 OSPF (import-route static)。`,
			TopologyText: `
   [ Area 0 骨干区 ] <--- ABR 汇总 172.16.0.0/22 --- [ R-ABR (OSPF 1) ] --- [ Area 1 (NSSA) ]
                                                           |
                                              import-route static (静态外部路由)
`,
			DeviceName: "R-ABR",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-nssa-ospf",
					Title:       "启动 OSPF 1 并指定 Router-ID 1.1.1.1",
					CommandHint: "ospf 1 router-id 1.1.1.1",
					TargetKey:   "ospf:1:1.1.1.1",
				},
				{
					ID:          "cp-nssa-area1",
					Title:       "将 Area 1 配置为 NSSA 区域 (nssa)",
					CommandHint: "area 1 -> nssa",
					TargetKey:   "ospf:area:1:nssa",
				},
				{
					ID:          "cp-nssa-sum",
					Title:       "在 Area 1 配置 ABR 汇总 172.16.0.0 255.255.252.0",
					CommandHint: "abr-summary 172.16.0.0 255.255.252.0",
					TargetKey:   "ospf:area:1:summary:172.16.0.0:255.255.252.0",
				},
				{
					ID:          "cp-nssa-imp",
					Title:       "在 OSPF 进程视图下引入静态路由 (import-route static)",
					CommandHint: "import-route static",
					TargetKey:   "ospf:import:static",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"ospf 1 router-id 1.1.1.1",
				" area 1",
				"  nssa",
				"  abr-summary 172.16.0.0 255.255.252.0",
				" quit",
				" import-route static",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. OSPF 四大特殊区域口诀：Stub 滤 4/5；Totally Stub 滤 3/4/5；NSSA 滤 4/5 容 7（适合既想瘦身又要引入外部路由的分支）；Totally NSSA 滤 3/4/5 容 7！
2. 汇总命令易混点：区域间路由汇总在【ABR 的源区域视图】用 abr-summary（注意用的是正掩码 255.255.252.0！）；外部路由汇总才在 ASBR 进程视图用 asbr-summary！`,
		},
		{
			ID:         "lab-dhcp-relay-vrrp-track",
			Title:      "实验十七：跨网段 DHCP 中继与 VRRP 上行链路联动 (Track)",
			Category:   "高可用与运维 (综合压轴)",
			Difficulty: 3,
			ExamPoints: "跨网段 DHCP Relay + VRRP 主备抢占 + Track 上行口故障自动降权",
			Description: `【试题背景与考题需求】：
核心三层交换机 Core-HA 的 Vlanif 10 作为研发部（192.168.10.0/24）主用冗余网关，需解决两大企业级难题：
① 集中 DHCP 服务器位于服务器区（10.0.100.10），广播无法跨网段到达，须在 Vlanif 10 开启 DHCP 中继；
② 若上行出口链路 G0/0/2 意外中断但 Vlanif 10 仍为 Up，主设备不会自动让位导致业务黑洞，须通过 VRRP Track 监控上行口并在故障时自动降权 30 让备网关接管！
要求：
1. 全局开启 DHCP 服务 (dhcp enable)；
2. 进入 Vlanif 10，配置接口 IP 为 192.168.10.1 24，并配置 DHCP 中继模式 (dhcp select relay) 指向服务器 10.0.100.10 (dhcp relay server-ip 10.0.100.10)；
3. 在 Vlanif 10 配置 VRRP 备份组 10：虚拟网关 IP 192.168.10.254，优先级 120；
4. 配置 VRRP 监控上行接口 G0/0/2，故障时优先级降低 30 (vrrp vrid 10 track interface GigabitEthernet 0/0/2 reduced 30)。`,
			TopologyText: `
   [ 外网/核心上行 ] <---(G0/0/2 被 VRRP Track 监控)--- [ Core-HA (Master, Pri 120) ]
   [ DHCP Server: 10.0.100.10 ]                              | Vlanif 10: 192.168.10.1/24
                                                             | VIP: 192.168.10.254 (VRID 10)
                                                             | dhcp select relay -> 10.0.100.10
                                                      [ VLAN 10 研发终端 ]
`,
			DeviceName: "Core-HA",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-ha-dhcp",
					Title:       "全局开启 DHCP 服务 (dhcp enable)",
					CommandHint: "dhcp enable",
					TargetKey:   "dhcp:enable",
				},
				{
					ID:          "cp-ha-ip",
					Title:       "配置 Vlanif 10 实际网关 IP 192.168.10.1/24",
					CommandHint: "interface Vlanif 10 -> ip address 192.168.10.1 24",
					TargetKey:   "vlanif:10:192.168.10.1",
				},
				{
					ID:          "cp-ha-relay",
					Title:       "Vlanif 10 开启 DHCP 中继并指向 10.0.100.10",
					CommandHint: "dhcp select relay -> dhcp relay server-ip 10.0.100.10",
					TargetKey:   "vlanif:10:dhcp-relay:10.0.100.10",
				},
				{
					ID:          "cp-ha-vrrp",
					Title:       "配置 VRRP VRID 10 虚拟网关 192.168.10.254 且优先级 120",
					CommandHint: "vrrp vrid 10 virtual-ip 192.168.10.254 -> vrrp vrid 10 priority 120",
					TargetKey:   "vrrp:vrid10:vip:192.168.10.254:pri:120",
				},
				{
					ID:          "cp-ha-track",
					Title:       "配置 VRRP 追踪上行口 G0/0/2 故障降权 30",
					CommandHint: "vrrp vrid 10 track interface GigabitEthernet 0/0/2 reduced 30",
					TargetKey:   "vrrp:vrid10:track:g0/0/2:30",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"dhcp enable",
				"interface Vlanif 10",
				" ip address 192.168.10.1 24",
				" dhcp select relay",
				" dhcp relay server-ip 10.0.100.10",
				" vrrp vrid 10 virtual-ip 192.168.10.254",
				" vrrp vrid 10 priority 120",
				" vrrp vrid 10 track interface GigabitEthernet 0/0/2 reduced 30",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 为什么降权值必须选 30（而不是默认的 10）？主网关优先级 120、备网关默认 100；若只降 10 变成 110 仍然大于 100 无法切主！降 30 后变为 90 < 100，备网关才能立刻抢占成为新 Master！
2. 配置完毕强烈建议执行 display vrrp 和 display ip pool / display dhcp 查看中继地址与 VRRP Track 联动状态。`,
		},
		{
			ID:          "lab-wlan-capwap",
			Title:       "实验十八：WLAN 旁挂式 AC + Fit AP（CAPWAP 隧道与业务模板下发）",
			Category:    "无线局域网与 CAPWAP 实战",
			Difficulty:  4,
			Description: `【试题背景与考题需求】：某企业园区采用华为旁挂式无线控制器 AC6605 集中管理 Fit AP，管理 VLAN 为 VLAN 100（AC 管理接口 Vlanif 100），办公无线业务 VLAN 为 VLAN 20，采用直接转发模式。
要求：
1. 指定 CAPWAP 隧道源接口为 Vlanif 100 (capwap source interface vlanif 100)；
2. 进入 wlan 视图，创建安全模板 sec-office，配置 WPA2-PSK AES 加密 (security wpa2 psk pass-phrase Admin@123 aes)；
3. 创建 SSID 模板 ssid-office，配置无线名称为 Office-WiFi (ssid Office-WiFi)；
4. 创建 VAP 模板 vap-office，配置直接转发 (forward-mode direct-forward) 并绑定业务 VLAN 20 (service-vlan vlan-id 20)。`,
			TopologyText: `
   [ 无线终端 STA ] ~~~(SSID: Office-WiFi / VLAN 20)~~~ [ Fit AP ]
                                                           | Trunk (PVID 100, 放行 VLAN 100 & 20)
                                                  [ 核心交换机 Core-SW ] ----(CAPWAP UDP 5246/5247)---- [ AC6605 (Vlanif100) ]
`,
			DeviceName: "AC6605",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-wlan-capwap",
					Title:       "指定 CAPWAP 源接口 Vlanif 100",
					CommandHint: "capwap source interface vlanif 100",
					TargetKey:   "wlan:capwap:vlanif100",
				},
				{
					ID:          "cp-wlan-sec",
					Title:       "配置安全模板 WPA2-PSK AES 加密",
					CommandHint: "wlan -> security-profile name sec-office -> security wpa2 psk pass-phrase Admin@123 aes",
					TargetKey:   "wlan:security:wpa2",
				},
				{
					ID:          "cp-wlan-ssid",
					Title:       "配置 SSID 模板名称 Office-WiFi",
					CommandHint: "ssid-profile name ssid-office -> ssid Office-WiFi",
					TargetKey:   "wlan:ssid:office",
				},
				{
					ID:          "cp-wlan-vap",
					Title:       "VAP 模板设为直接转发并绑定业务 VLAN 20",
					CommandHint: "vap-profile name vap-office -> forward-mode direct-forward -> service-vlan vlan-id 20",
					TargetKey:   "wlan:vap:direct:vlan20",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"capwap source interface vlanif 100",
				"wlan",
				" security-profile name sec-office",
				"  security wpa2 psk pass-phrase Admin@123 aes",
				"  quit",
				" ssid-profile name ssid-office",
				"  ssid Office-WiFi",
				"  quit",
				" vap-profile name vap-office",
				"  forward-mode direct-forward",
				"  service-vlan vlan-id 20",
				"  security-profile sec-office",
				"  ssid-profile ssid-office",
				"  quit",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 软考下午试题二 WLAN 配置铁律：先配 capwap source interface（建立控制隧道 UDP 5246），再进 wlan 视图配三大模板（安全模板 + SSID 模板 + VAP 模板），最后在 AP 组中引用 VAP 模板！
2. 直接转发（direct-forward）下业务流量不经过 AC，因此交换机连接 AP 的接口必须放行管理 VLAN 与业务 VLAN。`,
		},
		{
			ID:          "lab-ssh-aaa",
			Title:       "实验十九：SSH (STelnet) 安全远程管理与 AAA 本地认证加固",
			Category:    "网络设备安全加固",
			Difficulty:  3,
			Description: `【试题背景与考题需求】：等保 2.0 测评要求关闭明文 Telnet，全面启用加密 SSH（华为称为 STelnet）远程登录，并通过 AAA 本地账户进行身份鉴别。
要求：
1. 全局开启 STelnet 服务 (stelnet server enable)；
2. 进入 aaa 视图，创建本地管理员账号 admin，配置密文密码并授权服务类型为 ssh (local-user admin password cipher Huawei@123 / local-user admin service-type ssh)；
3. 进入虚拟终端视图 user-interface vty 0 4，设置认证模式为 AAA (authentication-mode aaa)；
4. 限制 VTY 仅允许 SSH 协议接入，彻底禁用 Telnet (protocol inbound ssh)。`,
			TopologyText: `
   [ 运维终端 PC ] ====(TCP 22 · SSHv2 加密通道)====> [ Core-SW (VTY 0~4 · AAA认证) ]
                                                        (禁止明文 TCP 23 Telnet)
`,
			DeviceName: "Core-SW",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-ssh-enable",
					Title:       "全局开启 STelnet 服务 (stelnet server enable)",
					CommandHint: "stelnet server enable",
					TargetKey:   "ssh:stelnet:enable",
				},
				{
					ID:          "cp-ssh-aaa-user",
					Title:       "AAA 下创建 admin 账号并开启 ssh 服务类型",
					CommandHint: "aaa -> local-user admin password cipher Huawei@123 -> local-user admin service-type ssh",
					TargetKey:   "ssh:aaa:user:admin",
				},
				{
					ID:          "cp-ssh-vty-aaa",
					Title:       "VTY 0 4 启用 AAA 认证模式",
					CommandHint: "user-interface vty 0 4 -> authentication-mode aaa",
					TargetKey:   "ssh:vty:aaa",
				},
				{
					ID:          "cp-ssh-inbound",
					Title:       "VTY 0 4 仅放行 SSH 协议 (protocol inbound ssh)",
					CommandHint: "protocol inbound ssh",
					TargetKey:   "ssh:vty:inbound:ssh",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"stelnet server enable",
				"aaa",
				" local-user admin password cipher Huawei@123",
				" local-user admin privilege level 15",
				" local-user admin service-type ssh",
				" quit",
				"user-interface vty 0 4",
				" authentication-mode aaa",
				" protocol inbound ssh",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. 华为设备开启 SSH 登录的 4 大必考步骤：stelnet server enable → aaa 创建 local-user（配密码/权限/service-type ssh）→ VTY 下 authentication-mode aaa → protocol inbound ssh！
2. 真机上还常配合 rsa local-key-pair create 生成密钥对以及 ssh user admin authentication-type password。`,
		},
		{
			ID:          "lab-ipsec-vpn",
			Title:       "实验二十：IPsec VPN 站点到站点安全隧道（ACL + 提议 + IKE + 策略应用）",
			Category:    "防火墙与 VPN 隧道实战",
			Difficulty:  5,
			Description: `【试题背景与考题需求】：总部（内网 192.168.10.0/24）与分部（内网 192.168.20.0/24，公网网关 202.100.2.2）之间需通过公网出口 G0/0/1 建立 IPsec VPN 加密隧道（ESP + AES-128）。
要求：
1. 创建高级 ACL 3000，定义需要加密的感兴趣流：允许 192.168.10.0/24 访问 192.168.20.0/24；
2. 创建 IPsec 安全提议 p1，配置 ESP 加密算法为 aes-128 (esp encryption-algorithm aes-128)；
3. 创建 IKE 对等体 peer1，指定对端公网网关地址 202.100.2.2 (remote-address 202.100.2.2)；
4. 创建 IPsec 安全策略 map1 10 isakmp 并在公网出口 G0/0/1 上应用 (ipsec policy map1)。`,
			TopologyText: `
   [ 总部内网 192.168.10.0/24 ] --- [ HQ-GW (G0/0/1) ] ====(IPsec ESP 隧道)==== [ Branch-GW (202.100.2.2) ] --- [ 分部 192.168.20.0/24 ]
`,
			DeviceName: "HQ-GW",
			Checkpoints: []models.LabCheckpoint{
				{
					ID:          "cp-ipsec-acl",
					Title:       "ACL 3000 定义总部→分部感兴趣流",
					CommandHint: "acl 3000 -> rule permit ip source 192.168.10.0 0.0.0.255 destination 192.168.20.0 0.0.0.255",
					TargetKey:   "ipsec:acl:3000",
				},
				{
					ID:          "cp-ipsec-prop",
					Title:       "创建 IPsec 提议 p1 并启用 ESP AES-128",
					CommandHint: "ipsec proposal p1 -> esp encryption-algorithm aes-128",
					TargetKey:   "ipsec:proposal:p1",
				},
				{
					ID:          "cp-ipsec-ike",
					Title:       "创建 IKE 对等体 peer1 指向 202.100.2.2",
					CommandHint: "ike peer peer1 -> remote-address 202.100.2.2",
					TargetKey:   "ipsec:ike:peer1",
				},
				{
					ID:          "cp-ipsec-apply",
					Title:       "公网出口 G0/0/1 应用 ipsec policy map1",
					CommandHint: "ipsec policy map1 10 isakmp -> interface G0/0/1 -> ipsec policy map1",
					TargetKey:   "ipsec:policy:applied:g0/0/1",
				},
			},
			ReferenceSolution: []string{
				"system-view",
				"acl 3000",
				" rule 5 permit ip source 192.168.10.0 0.0.0.255 destination 192.168.20.0 0.0.0.255",
				" quit",
				"ipsec proposal p1",
				" esp encryption-algorithm aes-128",
				" quit",
				"ike peer peer1",
				" remote-address 202.100.2.2",
				" quit",
				"ipsec policy map1 10 isakmp",
				" security acl 3000",
				" ike-peer peer1",
				" proposal p1",
				" quit",
				"interface GigabitEthernet 0/0/1",
				" ipsec policy map1",
				"return",
			},
			ExamAnalysis: `【架构师考场答题秘籍】：
1. IPsec VPN 配置“四步串联口诀”：① ACL 圈感兴趣流 → ② IPsec 提议选加密认证算法 → ③ IKE 对等体指对端公网 IP → ④ IPsec Policy 把前三者粘在一起并挂到公网出接口！
2. 考试易错点：总部与分部的 ACL 感兴趣流源/目的网段必须互为镜像，且 NAT 策略中要先 deny 掉 VPN 感兴趣流避免被误做公网 NAT！`,
		},
	}
}
