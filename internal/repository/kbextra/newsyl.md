id: kb-extra-newsyl
title: 第6版新增考点：交换机堆叠、QinQ/VLAN Mapping、Super-VLAN/MUX VLAN 与 IPv6 地址路由
category: 路由与交换技术
difficulty: 核心必考
description: 汇总第6版教程新增内容：iStack/CSS 堆叠与 MAD、QinQ 与 VLAN Mapping、Super-VLAN 与 MUX VLAN、IPv6 地址配置（EUI-64、SLAAC、ND）与 IPv6 路由（OSPFv3、RIPng、静态）。
key_formula: 堆叠选主：运行状态 > 优先级大 > MAC 小；EUI-64：MAC 中间插 FFFE 并翻转第 7 位（0x02）；链路本地 FE80::/10
related_domain: 路由与交换技术
---

## 一、先扫盲：陌生单词与黑话词典

| 词 | 白话解释 |
|---|---|
| 堆叠（iStack） | 把多台交换机用线连起来，虚拟成「一台」，一套配置、一个管理 IP。 |
| CSS（集群） | 对框式交换机做的类似功能，把两台框式设备虚拟成一台。 |
| 主 / 备 / 从交换机 | 堆叠里的三种角色。主管事，备是主的替补，从只干活转发。 |
| 堆叠分裂 | 堆叠线断了，一台设备分成两个「小堆叠」，各自以为自己是老大。 |
| MAD | 多主检测。分裂后发现有两个「主」，让其中一方进入恢复状态以免地址冲突。 |
| QinQ | 在原来 VLAN 标签外面再套一层标签，也叫 802.1ad 的应用，双层 VLAN tag。 |
| 外层 / 内层标签 | 外层是运营商的，内层是用户自己的。 |
| VLAN Mapping | VLAN 号「换牌」：把进来的 VLAN ID 换成另一个 VLAN ID。 |
| Super-VLAN | 超级 VLAN：只负责三层网关，不含物理口；包含若干 Sub-VLAN。 |
| Sub-VLAN | 子 VLAN：含物理口，不配 IP，彼此二层隔离。 |
| 代理 ARP | 网关替别人回答 ARP 请求，让不同子 VLAN 的主机能找到对方。 |
| MUX VLAN | 主 VLAN + 从 VLAN，从 VLAN 又分隔离型和互通型。 |
| ND | 邻居发现，IPv6 里取代 ARP 的协议，基于 ICMPv6。 |
| SLAAC | 无状态地址自动配置：主机根据路由器通告的前缀自己生成地址。 |
| EUI-64 | 由 48 位 MAC 生成 64 位接口标识的规则。 |
| 链路本地地址 | FE80::/10，只在一条链路内有效，路由器不转发。 |

## 二、大白话与顺口口诀

- 堆叠：「多台合一台，一套配置管全家；主管备顶从干活；线断分裂靠 MAD。」
- 堆叠选主：「先看谁已跑，再看优先级大，最后 MAC 小者当老大。」
- 堆叠 vs VRRP：「堆叠是『合并』，VRRP 是『互备』。」
- QinQ：「里面是用户的，外面是运营商的；进门加外层，出门剥外层。」
- VLAN Mapping：「只换牌，不加层。」
- Super-VLAN：「Super 管网关，Sub 管端口；子之间隔离，靠代理 ARP 通信。」
- MUX VLAN：「主通所有；互通型自己人通；隔离型谁也不通，只找主。」
- EUI-64：「中间插 FFFE，第七位翻一翻（0x02）。」
- IPv6 地址：「FE80 本地链，FF 开头是组播，2000 开头是全球。」

## 三、明细原理解析

### 3.1 交换机堆叠

**角色**

| 角色 | 职责 |
|---|---|
| 主交换机（Master） | 管理整个堆叠，对外是一台设备 |
| 备交换机（Standby） | 主的备份，主故障时升为主 |
| 从交换机（Slave） | 负责业务转发，参与选举 |

**主交换机选举**：先比较运行状态（已经运行的优先），再比较堆叠优先级（数值大者优先），再比较 MAC 地址（小者优先）。不同版本在最后可能还有其他比较项，考试以以上三项为主。

**堆叠分裂与 MAD**：堆叠链路故障会使堆叠分裂成多个配置相同的系统，两套设备使用相同的 IP 和 MAC，网络会冲突。MAD（多主检测）负责检测这种情况，让其中一个系统继续工作，其余进入恢复状态（关闭业务口）。常见的检测方式有直连检测、代理检测等，考试重点是「为什么需要 MAD」。

**堆叠 vs VRRP**

| 对比项 | 堆叠 | VRRP |
|---|---|---|
| 本质 | 设备虚拟化，多合一 | 网关备份 |
| 配置管理 | 一套配置、一个管理入口 | 各设备独立配置、独立管理 |
| 协议 | 堆叠自己的选举机制 | VRRP 报文，虚拟 IP、优先级默认 100 |
| 链路聚合 | 可跨设备做链路聚合，减少对 STP 的依赖 | 不能 |
| 风险 | 堆叠分裂需 MAD | 脑裂（双主）问题 |

### 3.2 QinQ 与 VLAN Mapping

- QinQ 采用 IEEE 802.1ad 的双层标签思想：外层标签（S-VLAN）由运营商分配，内层标签（C-VLAN）是用户自己的。帧长：无标签 1518，单层 1522，双层 1526 字节。
- **基本 QinQ**：基于接口，进入该接口的所有帧都打同一个外层标签。
- **灵活 QinQ（选择性 QinQ）**：可以按内层 VLAN ID 等条件，对不同业务打不同外层标签。
- 转发：骨干网只根据外层标签转发；出口剥掉外层，用户看到原帧。
- **VLAN Mapping**：替换 VLAN ID，不增加标签层数。适用于两端 VLAN 规划不一致或需要把用户 VLAN 映射到运营商 VLAN。

| 对比 | QinQ | VLAN Mapping |
|---|---|---|
| 标签层数 | 增加一层 | 不变 |
| 原 VLAN ID | 保留为内层 | 被替换 |
| 典型用途 | 业务透传、节省 VLAN | VLAN 规划不一致时互通 |

### 3.3 Super-VLAN 与 MUX VLAN

**Super-VLAN**

- Super-VLAN：不含物理接口，只创建 VLANIF 并配置 IP，作为子 VLAN 的网关。
- Sub-VLAN：含物理接口，不配置 VLANIF IP，彼此二层隔离，共用 Super-VLAN 的网段。
- 作用：节省 IP 地址（不必每个 VLAN 浪费网络地址、广播地址和网关）。
- 子 VLAN 间互通：需要在 Super-VLAN 的 VLANIF 上启用 Sub-VLAN 间的 ARP 代理。
- 计算：Super-VLAN 为 192.168.10.1/24 时，终端最多 254 − 1 = 253 个。

**MUX VLAN**

| VLAN 类型 | 可以访问 | 不能访问 |
|---|---|---|
| 主 VLAN | 所有从 VLAN | 无 |
| 互通型从 VLAN | 主 VLAN、同一互通型从 VLAN 内部 | 其他从 VLAN |
| 隔离型从 VLAN | 仅主 VLAN | 其他一切，包括同 VLAN 内其他主机 |

典型应用：服务器放主 VLAN，员工 PC 放隔离型从 VLAN；同一部门内要互通的放互通型从 VLAN。

### 3.4 IPv6 地址与邻居发现

| 地址类型 | 前缀 / 例子 |
|---|---|
| 全球单播 | 2000::/3 |
| 唯一本地（ULA） | FC00::/7 |
| 链路本地 | FE80::/10 |
| 组播 | FF00::/8 |
| 所有节点组播（链路） | FF02::1 |
| 所有路由器组播（链路） | FF02::2 |
| 被请求节点组播 | FF02::1:FF00:0/104 + 单播低 24 位 |

**ND 使用 ICMPv6 报文**：RS（路由器请求，类型 133）、RA（路由器通告，134）、NS（邻居请求，135）、NA（邻居通告，136）、重定向（137）。ND 取代了 IPv4 的 ARP。

**SLAAC**：主机先生成链路本地地址，发 RS，路由器回 RA，RA 携带前缀（需 64 位前缀长度），主机用 前缀 + 接口标识 生成全球地址，并做重复地址检测（DAD）。

**EUI-64 计算示例**：MAC 5489-98AB-CDEF → 拆成 54 89 98 | AB CD EF → 插入 FFFE → 5489:98FF:FEAB:CDEF → 第一字节第 7 位取反（0x54 → 0x56）→ 接口标识 5689:98FF:FEAB:CDEF。

### 3.5 IPv6 路由

| 协议 | 要点 |
|---|---|
| IPv6 静态路由 | 默认优先级 60 |
| RIPng | 基于 UDP 521 端口，组播 FF02::9，默认优先级 100 |
| OSPFv3 | 基于链路运行；组播 FF02::5（所有 OSPF 路由器）、FF02::6（DR/BDR）；Router ID 仍为 32 位，通常手工配置；使用链路本地地址做源地址；默认优先级 10 |
| 直连 | 0 |

## 四、华为 VRP 配置与 display 速查

```
# 堆叠（示意，具体命令随型号和版本不同）
display stack
display stack peer

# 基本 QinQ
interface GigabitEthernet0/0/1
 port link-type dot1q-tunnel
 port default vlan 100

# Super-VLAN
vlan 2
vlan 3
vlan 4
 aggregate-vlan
 access-vlan 2 to 3
interface vlanif4
 ip address 10.1.1.1 255.255.255.0

# MUX VLAN
vlan 10
 mux-vlan
 subordinate separate 20
 subordinate group 30
interface GigabitEthernet0/0/1
 port mux-vlan enable

# IPv6 基础配置
ipv6
interface GigabitEthernet0/0/1
 ipv6 enable
 ipv6 address 2001:DB8:1::1/64
 undo ipv6 nd ra halt
display ipv6 interface brief
display ipv6 neighbors
display ipv6 routing-table

# IPv6 静态路由
ipv6 route-static 2001:DB8:2:: 64 2001:DB8:1::2

# OSPFv3
ospfv3 1
 router-id 1.1.1.1
interface GigabitEthernet0/0/1
 ospfv3 1 area 0

# RIPng
ripng 1
interface GigabitEthernet0/0/1
 ripng 1 enable
```

## 五、考场高频坑点与真题错法对照

| 错误说法 | 正确说法 |
|---|---|
| 堆叠后每台设备要单独配管理 IP | 堆叠后是一台逻辑设备，一套配置 |
| 堆叠依赖 VRRP 选主 | 堆叠有自己的选举规则 |
| 选主先比 MAC 地址 | 先比运行状态，再比优先级，最后比 MAC |
| QinQ 会替换原 VLAN ID | QinQ 增加外层标签，VLAN Mapping 才是替换 |
| QinQ 帧最大 1518 字节 | 双层标签最大 1526 字节 |
| Sub-VLAN 要配 IP 做网关 | Sub-VLAN 不配 IP，网关在 Super-VLAN |
| 不同子 VLAN 默认可以互访 | 二层隔离，需代理 ARP |
| 不同互通型从 VLAN 之间能通信 | 不同互通型从 VLAN 之间隔离 |
| 隔离型从 VLAN 内主机可互访 | 隔离型内部也隔离 |
| OSPFv3 的 Router ID 是 128 位 | 仍是 32 位 |
| IPv6 仍用 ARP | IPv6 用 ND（ICMPv6） |
| EUI-64 只需中间插 FFFE | 还要翻转第 7 位 |

## 六、考点速记清单

1. 堆叠三种角色：主、备、从。选主：运行状态 > 优先级大 > MAC 小。
2. 堆叠分裂靠 MAD 检测，避免地址冲突。
3. 堆叠是设备虚拟化、一套配置；VRRP 是网关备份、各设备独立。
4. QinQ 双层标签：外层运营商，内层用户；帧长 1526。
5. 基本 QinQ 基于接口，灵活 QinQ 基于内层 VLAN 等条件；VLAN Mapping 只替换。
6. Super-VLAN 不含物理口，Sub-VLAN 不配 IP；子 VLAN 互通要 ARP 代理。
7. MUX VLAN：主通所有，互通型组内互通，隔离型只通主。
8. 链路本地 FE80::/10；组播 FF00::/8；全球单播 2000::/3；ULA FC00::/7。
9. ND 用 ICMPv6：RS133、RA134、NS135、NA136。
10. EUI-64：中间插 FFFE，翻转第 7 位。
11. 路由优先级：直连 0 < OSPFv3 10 < 静态 60 < RIPng 100。
12. OSPFv3：基于链路、FF02::5/6、Router ID 32 位；RIPng：UDP 521、FF02::9。

## 七、典型题型拆解（补充）

### 7.1 堆叠题怎么答

1. 看到「对外表现为一台设备」「统一管理」，选堆叠；看到「虚拟 IP」「优先级默认 100」，选 VRRP。
2. 看到「分裂」「两套相同的 IP/MAC」，答案落在 MAD（多主检测）。
3. 看到「选举主交换机」，按「运行状态、堆叠优先级大、MAC 小」的顺序逐项排除。
4. 比较题要抓住本质区别：堆叠是把多台变成一台，VRRP 是多台各自独立、共用一个虚拟网关地址。堆叠还能跨设备做链路聚合，一定程度上减少对生成树的依赖。

### 7.2 QinQ 与 VLAN Mapping 题怎么答

1. 先数标签层数：加一层的是 QinQ，层数不变只改 ID 的是 VLAN Mapping。
2. 判断外层 / 内层：外层归运营商，内层归用户。骨干网设备只看外层，用户 VLAN 在骨干网里被「透明传输」。
3. 区分基本与灵活：对整个接口统一打外层是基本 QinQ；按内层 VLAN 区分不同外层是灵活 QinQ。
4. 帧长要记：1518（无标签）、1522（单层）、1526（双层）。
5. 配置题看接口类型：`port link-type dot1q-tunnel` 配合 `port default vlan X`，就是基本 QinQ，X 是外层 VLAN。

### 7.3 Super-VLAN 与 MUX VLAN 题怎么答

1. Super-VLAN 题的关键词：不含物理接口、Sub-VLAN 不配 IP、共用网段、节省地址、代理 ARP。
2. 地址计算：先算网段可用地址数，再扣掉网关。例如 /24 网段共 254 个可用地址，扣除 1 个网关地址后为 253。
3. MUX VLAN 题先画三类 VLAN：主 VLAN 通所有；互通型只和主 VLAN、同组通；隔离型只和主 VLAN 通。
4. 判断两台主机能否通信时，先看是否有一端是主 VLAN；没有的话，只有同一个互通型从 VLAN 内部可以通信。
5. 现实场景：服务器、网关放主 VLAN；需要彼此隔离的用户放隔离型从 VLAN；同部门要共享资料的放互通型从 VLAN。

### 7.4 IPv6 题怎么答

1. 地址类型靠前缀：FE80::/10 链路本地，FF 开头组播，FC00::/7 唯一本地，2000::/3 全球单播。
2. 链路本地地址不会被路由器转发，邻居发现、OSPFv3 等协议大量使用它作为源地址。
3. EUI-64 三步：拆开 MAC，中间插 FFFE，翻转第一字节的第 7 位（对应数值 0x02，即把 00 变 02、54 变 56）。
4. 被请求节点组播地址：固定前缀 FF02::1:FF00:0/104，再拼上单播地址的低 24 位。邻居请求 NS 就发往这个地址。
5. SLAAC 的流程：生成链路本地地址、做重复地址检测、发送 RS、收到 RA、取其中前缀与接口标识拼接生成全球地址。
6. 路由协议比较：OSPFv3 为 32 位 Router ID、基于链路；RIPng 使用 UDP 521；静态路由用 `ipv6 route-static`。默认优先级按数值越小越优：直连 0、OSPFv3 10、静态 60、RIPng 100。

### 7.5 一道综合推理示例

某园区使用两台交换机堆叠作为核心，汇聚层交换机通过链路聚合分别接到两台成员交换机上。某天堆叠线缆故障，堆叠分裂，若没有 MAD，则两台设备都以主身份运行，网络中出现两个相同的网关地址和 MAC，业务时断时续。启用 MAD 后，其中一个系统保持工作，另一个系统关闭业务口进入恢复状态，业务由保持工作的系统继续承载；线缆修复后，恢复状态的设备重启并重新加入堆叠。

这个例子说明：堆叠的好处是管理简单、跨设备聚合，风险是堆叠链路是单点（需要多条冗余），所以必须规划 MAD。而 VRRP 方案中两台设备各自独立，没有这种堆叠分裂的问题，但需要分别配置并依赖协议收敛。考试中遇到「哪种方案配置更简单」「哪种方案会有分裂风险」之类的比较，都可以按这个逻辑回答。

## 八、易混概念对照与自测

### 8.1 五组最容易混的概念

| 易混组 | 区别要点 |
|---|---|
| QinQ 与 VLAN Mapping | QinQ 是「再加一层」，原 VLAN ID 作为内层保留；VLAN Mapping 是「换一个号」，标签层数不变。 |
| Super-VLAN 与 QinQ | 两者都和 VLAN 数量、地址有关，但 Super-VLAN 解决的是三层地址浪费，QinQ 解决的是二层 VLAN 资源和业务透传。 |
| Super-VLAN 与 MUX VLAN | Super-VLAN 把多个 VLAN 共用一个网段，靠代理 ARP 通信；MUX VLAN 在同一网段里按主、从 VLAN 控制谁能访问谁。 |
| 链路本地与全球单播 | 链路本地只在本链路有效，路由器不转发，前缀 FE80::/10；全球单播可以在互联网上路由，前缀 2000::/3。 |
| ARP 与 ND | IPv4 靠 ARP 广播解析 MAC；IPv6 靠 NS/NA 报文，NS 发往被请求节点组播地址，不再使用广播。 |

### 8.2 自测问答

1. 问：堆叠选主，运行状态、堆叠优先级、MAC 地址三项的先后顺序？
   答：运行状态、堆叠优先级（大者优先）、MAC 地址（小者优先）。
2. 问：为什么要部署 MAD？
   答：堆叠分裂后会出现两套相同配置、相同 IP 和 MAC 的系统，MAD 用来检测并让其中一方进入恢复状态。
3. 问：用户帧进入运营商网络的 dot1q-tunnel 接口后有几层标签？
   答：两层。外层是运营商 VLAN，内层是用户原 VLAN。
4. 问：Sub-VLAN 之间为什么默认不能通信？
   答：它们在二层相互隔离，且 ARP 广播不能跨 Sub-VLAN，需要网关代理 ARP。
5. 问：隔离型从 VLAN 内部两台主机能互访吗？
   答：不能，隔离型从 VLAN 只能与主 VLAN 通信。
6. 问：MAC 为 00E0-FC12-3456 的接口，EUI-64 接口标识是什么？
   答：先插入 FFFE 得 00E0:FCFF:FE12:3456，再翻转第一字节第 7 位，得 02E0:FCFF:FE12:3456。
7. 问：OSPFv3 使用哪些组播地址？
   答：FF02::5（所有 OSPF 路由器）和 FF02::6（所有 DR/BDR）。
8. 问：华为设备默认优先级，OSPFv3、静态、RIPng 谁最优？
   答：OSPFv3（10）优于静态（60），静态优于 RIPng（100）。

### 8.3 复习建议

先背三张表：堆叠角色与选举规则、MUX VLAN 访问关系、IPv6 地址前缀；再做两类计算：Super-VLAN 地址数与 EUI-64 地址；最后用「错法对照表」检查自己最容易写错的概念。考场上遇到不确定的命令，优先根据概念判断，不要凭印象猜具体参数。

### 8.4 命令与现象对应记忆

- 看到 `port link-type dot1q-tunnel`，立刻想到基本 QinQ，接口上的 `port default vlan` 就是外层 VLAN。
- 看到 `aggregate-vlan` 与 `access-vlan`，立刻想到 Super-VLAN 与 Sub-VLAN；VLANIF 地址只配在 Super-VLAN 上。
- 看到 `mux-vlan`、`subordinate separate`、`subordinate group`，立刻想到主 VLAN、隔离型从 VLAN、互通型从 VLAN；接口上还需要使能 MUX VLAN 功能。
- 看到 `ospfv3 1 area 0` 配在接口上，说明 OSPFv3 是在接口视图下使能的，与 OSPFv2 在 network 命令中宣告网段不同。
- 看到 `ipv6 route-static`，说明是 IPv6 静态路由，默认优先级 60。
- 看到 `display ipv6 neighbors`，查看的是 ND 学到的邻居表，作用类似 IPv4 的 ARP 表。
