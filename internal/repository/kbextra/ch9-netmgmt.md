id: kb-extra-ch9-netmgmt
title: 网络管理与排错工具：FCAPS、SNMP、Syslog/NetFlow/RMON、常用命令与 Wireshark
category: 下午案例与工程实战
difficulty: 核心必考
description: 讲清网络管理 FCAPS 五大功能，SNMP 的管理站、代理、MIB 与各类操作，v1/v2c/v3 的安全差异，Syslog 端口与 0 到 7 级严重级别，NetFlow 与 RMON 的用途，并教你判读 ping、tracert、nslookup、netstat、arp、ipconfig、route print 的输出，以及用 Wireshark 过滤器看握手、重传、RST、ARP 与 DHCP。
key_formula: SNMP 请求走 UDP 161，Trap 走 UDP 162，Syslog 走 UDP 514；Syslog 级别 0 到 7 依次为 Emergency、Alert、Critical、Error、Warning、Notice、Informational、Debug；ping 经过的路由器数 = 初始 TTL - 收到的 TTL。
related_domain: 计算机网络基础
---

# 网络管理与排错工具：先分清“管什么、怎么管、怎么查”

这一章在上午题里多是概念辨析（端口、版本、级别），在下午案例里常给一段命令输出或抓包截图，让你读出故障原因。学习时抓三条线：第一条是 FCAPS，说明网管要管哪五类事；第二条是 SNMP、Syslog、NetFlow、RMON 这些“数据从哪来”的协议；第三条是命令行与 Wireshark，“拿到输出怎么读”。

## 一、先扫盲：陌生单词与黑话词典

| 词 | 白话解释 |
|---|---|
| FCAPS | 网管五大功能的英文首字母：故障、配置、计费、性能、安全 |
| NMS | 网络管理站，发请求、收告警、画拓扑的那台服务器或软件 |
| Agent（代理） | 跑在路由器、交换机上的小程序，替设备回答管理站的问题 |
| MIB | 管理信息库，设备上所有可被管理的“对象”的清单，呈树状 |
| OID | 对象标识符，MIB 树上某个对象的编号，形如一串用点分隔的数字 |
| SMI | 管理信息结构，规定怎么定义和命名被管对象 |
| 团体名（Community） | v1、v2c 里的“口令”，明文传输，read 用于读，write 用于写 |
| USM | v3 的基于用户的安全模型，负责用户认证与加密 |
| Trap | 代理主动发给管理站的告警通知，不需要确认 |
| Inform | 需要确认的告警通知，v2c 起支持 |
| GetBulk | 一次取回大量对象的请求，v2c 起支持 |
| Syslog | 把设备日志发往日志服务器的协议 |
| NetFlow | 按“流”统计流量的技术，常用来做流量分析与溯源 |
| RMON | 远程监视，让探针在本地统计网段流量，必要时主动上报 |
| 探针（Probe） | 放在网段中专门采集统计数据的设备或软件 |
| TTL | 生存时间，每过一台路由器减 1，减到 0 被丢弃 |
| APIPA | Windows 拿不到 DHCP 地址时自己配的 169.254 开头的地址 |
| BPF | 捕获过滤器所用的语法，写法如 `host`、`port`、`net` |
| 显示过滤器 | Wireshark 抓完后用来筛选显示的语法，写法如 `ip.addr == x` |
| DORA | DHCP 四步：Discover、Offer、Request、ACK |

## 二、大白话与顺口口诀

- 网管五件事：“故障配置计费，性能再加安全”，缩写 FCAPS。
- SNMP 端口：“请求 161，告警 162”。请求发给代理，Trap 发给管理站。
- SNMP 版本：“一二用团体，三才有加密”。团体名是明文口令，抓包就能看见。
- 操作别混：Get 读一个，GetNext 读下一个，GetBulk 一口气读一堆，Set 写，Trap 报警不要回执，Inform 报警要回执。
- Syslog：“514 走 UDP，数字越小越要命”。0 最严重，7 只是调试。
- 级别背法：“紧急警报严重错，警告注意通知调”，对应 Emergency、Alert、Critical、Error、Warning、Notice、Informational、Debug。
- ping 看 TTL：“初始值减收到值，就是路由器个数”。
- tracert 出现星号：“星号不等于挂了”，先想 ICMP 是否被过滤。
- Wireshark：“先抓后筛用显示，先筛后抓用 BPF”，两套语法不能混用。

## 三、明细原理解析

### 3.1 FCAPS 五大管理功能

| 功能 | 英文 | 典型工作 |
|---|---|---|
| 故障管理 | Fault | 收集告警、定位故障、隔离与恢复、记录故障历史 |
| 配置管理 | Configuration | 设备配置下发、备份、版本管理与恢复、拓扑发现 |
| 计费管理 | Accounting | 记录各用户或部门的资源使用量，统计费用、做成本分摊 |
| 性能管理 | Performance | 采集利用率、时延、丢包率、吞吐量，做趋势分析与容量规划 |
| 安全管理 | Security | 访问控制、认证授权、操作与日志审计、密钥管理 |

做题技巧：看到“告警、定位”想故障；“备份、版本”想配置；“统计费用”想计费；“趋势、容量”想性能；“审计、权限”想安全。

### 3.2 SNMP 的组成与操作

SNMP 由三部分组成：管理站（NMS）、代理（Agent）、管理信息库（MIB）。管理站向代理发请求，代理读取本机 MIB 中的对象后回复，也可以主动发 Trap。SNMP 承载在 UDP 上。

| 操作 | 方向 | 作用 | 版本 |
|---|---|---|---|
| GetRequest | 管理站到代理 | 读取指定对象的值 | v1 起 |
| GetNextRequest | 管理站到代理 | 读取指定对象的下一个对象，常用于遍历表 | v1 起 |
| SetRequest | 管理站到代理 | 修改对象的值 | v1 起 |
| Response | 代理到管理站 | 对请求的应答（v1 中称 GetResponse） | v1 起 |
| Trap | 代理到管理站 | 主动告警，不需要确认 | v1 起 |
| GetBulkRequest | 管理站到代理 | 一次读取大量对象，减少交互 | v2c 起 |
| InformRequest | 代理到管理站（也可在管理站之间） | 需要确认的通知，未确认可重发 | v2c 起 |

端口：代理在 UDP 161 接收请求，管理站在 UDP 162 接收 Trap。

### 3.3 SNMP 三个版本的安全差异

| 版本 | 认证方式 | 是否加密 | 要点 |
|---|---|---|---|
| v1 | 团体名 | 否，明文 | 最早，功能最少，没有 GetBulk 与 Inform |
| v2c | 团体名 | 否，明文 | 增加 GetBulk、Inform，安全机制没变 |
| v3 | 基于用户的 USM | 支持认证与加密 | 还有基于视图的访问控制，安全性最高 |

考场结论：只要题目问“哪个版本提供认证和加密”，答 v3；“团体名明文”指 v1 与 v2c；v2c 的“c”就是 community（团体名）。

### 3.4 MIB 与 OID

MIB 是一棵树，每个被管对象在树上都有唯一的 OID。常见的 MIB-II 位于 `1.3.6.1.2.1` 之下，里面有 system（系统信息）、interfaces（接口）、ip、icmp、tcp、udp、snmp 等分组。管理站读取接口流量，本质就是对接口表里的计数器对象发 Get 或 GetNext。

### 3.5 Syslog 与严重级别

Syslog 使用 UDP 514，设备作为客户端把日志发送到日志服务器。日志按严重程度分 8 级，数值越小越严重。

| 数值 | 级别 | 含义 |
|---|---|---|
| 0 | Emergency | 系统不可用 |
| 1 | Alert | 必须立即处理 |
| 2 | Critical | 严重状态 |
| 3 | Error | 错误 |
| 4 | Warning | 警告 |
| 5 | Notice | 正常但值得注意 |
| 6 | Informational | 一般信息 |
| 7 | Debug | 调试信息 |

设备通常有一个“信息输出级别”的设置：只输出不低于（数值不大于）所设级别的日志，具体行为请以设备手册为准（version dependent）。

### 3.6 NetFlow 与 RMON

NetFlow 的思想是“按流统计”：把关键字段相同的报文看作同一条流。NetFlow v5 的关键字段是源 IP、目的 IP、源端口、目的端口、协议类型、ToS、入接口，即常说的“七元组”思想。设备把每条流的报文数、字节数、起止时间等记录下来，导出到采集器分析，用于流量分析、异常发现与溯源。

RMON（远程监视）解决的问题：只靠 SNMP 轮询时，管理站要不停地向设备取数，管理流量大、实时性差。RMON 让探针在被管网段本地持续统计，保存历史数据，超过阈值时主动上报，于是管理站只需要在必要时取结果。RMON1 主要工作在数据链路层及以下的统计，RMON2 扩展到网络层以上（具体分组数量与名称请以教材为准，version dependent）。

三者对比：

| 技术 | 回答的问题 | 数据形态 |
|---|---|---|
| SNMP | 设备当前状态是什么，能不能改 | 对象值，请求应答 |
| Syslog | 设备发生了什么事 | 文本日志，UDP 514 |
| NetFlow | 谁和谁在通信，用了多少流量 | 按流的统计记录 |
| RMON | 这个网段整体怎么样 | 探针本地统计，阈值上报 |

### 3.7 排错命令输出怎么读

**ping**：看是否通、时延与丢包。回复里的 TTL 能估算跳数：路由器数 = 初始 TTL - 收到的 TTL。常见初始值：Windows 为 128，Linux 为 64，网络设备常见 255（因系统与版本而异，version dependent）。示例：收到 TTL=124，对端初始为 128，则中间 4 台路由器。

**tracert**：逐跳增加 TTL，每跳显示三次探测的时延。某一跳显示星号和“请求超时”，只说明没有收到这一跳的应答，可能是设备不回应 ICMP、被防火墙过滤、回程路由缺失或链路中断，不能直接断定那台设备宕机。如果中间有星号但后面又正常，说明那台设备只是不回应。

**nslookup**：查 DNS 记录。常用 `nslookup -type=A` 查 IPv4 地址，`nslookup -type=MX` 查邮件服务器，`nslookup -type=NS` 查域名服务器。如果 ping 域名不通而 ping IP 通，先用 nslookup 看解析是否成功。

**netstat -an**：列出连接及状态。

| 状态 | 含义 |
|---|---|
| LISTENING | 本机端口在等待连接 |
| ESTABLISHED | 连接已建立，可以收发数据 |
| SYN_SENT | 已发出 SYN，等待对方应答 |
| TIME_WAIT | 连接已关闭，主动关闭方等待 2MSL 后释放 |
| CLOSE_WAIT | 收到对方的 FIN，本机应用还没有关闭连接 |

**arp -a**：显示 ARP 缓存，即 IP 与 MAC 的对应表，类型有 dynamic（动态学到）与 static（静态）。同一 IP 对应的 MAC 突然变化，或网关 MAC 与实际不符，要怀疑 ARP 欺骗。

**ipconfig /all**：显示地址、掩码、网关、DNS、MAC、DHCP 是否启用。看到 169.254 开头的地址和空的默认网关，说明 DHCP 失败后自动配置了 APIPA。

**route print**：显示路由表。`0.0.0.0` 目的、`0.0.0.0` 掩码的一行是默认路由，其“网关”就是默认网关；没有这一行，访问不了非直连网段。

### 3.8 Wireshark 过滤器

两种过滤器语法不同，不能混用。

| 项目 | 捕获过滤器 | 显示过滤器 |
|---|---|---|
| 作用时机 | 抓包开始前 | 抓包之后 |
| 效果 | 不匹配的报文根本不保存 | 只隐藏，不删除 |
| 语法 | BPF，如 `host`、`port`、`net`，逻辑用 `and`、`or` | Wireshark 字段，如 `ip.addr == x`，逻辑用 `&&`、`||` |
| 示例 | `host 10.1.1.1 and port 80` | `ip.addr == 10.1.1.1 && tcp.port == 80` |

**从报文看协议行为**

- 三次握手：SYN、SYN+ACK、ACK。纯 SYN 的过滤器是 `tcp.flags.syn == 1 && tcp.flags.ack == 0`。
- 重传：Wireshark 会在 Info 里标注 `[TCP Retransmission]`，说明同样的数据又发了一遍，常见原因是丢包或没有收到确认。
- RST：带 RST 位的报文表示异常终止或拒绝连接。向未监听的端口发 SYN，通常会收到 RST。要看源地址是谁发的 RST。
- ARP：请求是广播，目的 MAC 为 `ff:ff:ff:ff:ff:ff`，内容大意是“谁有某 IP，请告诉我”；应答是单播，告诉请求者自己的 MAC。
- DHCP DORA：Discover（客户端广播，源 IP 为 0.0.0.0，目的 IP 为 255.255.255.255，UDP 源端口 68、目的端口 67），Offer（服务器提供地址），Request（客户端选定并请求），ACK（服务器确认租约）。

### 3.9 综合排错思路：从近到远、从下到上

遇到“某台主机上不了网”的案例题，按下面的顺序用命令逐步缩小范围，每一步都对应一个典型输出。

| 步骤 | 命令 | 看什么 | 结论 |
|---|---|---|---|
| 1 | `ipconfig /all` | 有没有地址、掩码、网关、DNS | 地址是 169.254 开头，先查 DHCP；网关为空，先补网关 |
| 2 | `ping 127.0.0.1` | 本机协议栈是否正常 | 不通说明本机 TCP/IP 有问题 |
| 3 | `ping` 本机地址与网关 | 网卡与到网关的二层、三层是否通 | 网关不通，查链路、VLAN、网关设备 |
| 4 | `arp -a` | 网关 IP 是否对应正确的 MAC | MAC 不对，怀疑 ARP 欺骗或地址冲突 |
| 5 | `ping` 外网 IP | 出口与路由是否通 | 通则说明路由正常，问题多在 DNS |
| 6 | `nslookup` 域名 | DNS 解析是否成功 | 解析失败，换 DNS 或检查 DNS 服务器 |
| 7 | `tracert` 目的地址 | 在哪一跳之后不通 | 定位到大致的路径位置，再去该设备排查 |
| 8 | `netstat -an` | 服务端口是否在 LISTENING | 没有监听说明服务没启动，不是网络问题 |

这套思路的关键是：能通 IP 但打不开域名，就是 DNS 的事；能通网关但通不了外网，就是路由或出口的事；服务器 ping 得通但网页打不开，要看端口有没有监听、防火墙有没有放行。

### 3.10 网管数据怎么选：一道场景的取舍

假设某企业有 200 台交换机，管理员有四个诉求。

1. 想知道每台设备接口的实时利用率：用 SNMP 周期性读取接口计数器，管理站做差值计算。如果要一次读完整张接口表，用 GetBulk（v2c 起）。
2. 想在接口 Down 时立即收到通知：设备配置 Trap 或 Inform。需要保证通知送达，用 Inform；能容忍偶尔丢失，用 Trap。
3. 想事后查谁在什么时候改了配置：看 Syslog 日志，日志服务器上按时间和级别检索。
4. 想知道哪个主机占用了出口带宽最多：用 NetFlow 按流统计，在采集器上按源 IP 或端口排序。

如果还担心管理流量自身占用带宽，可以在重要网段部署 RMON 探针，由探针本地统计，超阈值再上报。安全方面，网管网络必须启用 SNMPv3，至少要避免使用默认团体名，并限制管理站 IP；这和 FCAPS 里的安全管理对应。

### 3.11 抓包判读的三个小套路

第一，看方向。同一对地址、端口之间的报文，源地址是谁很重要，谁发的 RST、谁发的 FIN 决定了是客户端还是服务器终止了连接。

第二，看序列号。重传的报文序列号与之前相同，Wireshark 会标出 `[TCP Retransmission]`；如果大量重传，说明链路有丢包或对端处理不过来。

第三，看广播。ARP 请求与 DHCP Discover 都是广播，不会越过路由器。在某个网段抓不到另一个网段的 Discover 是正常现象，不是故障；配置了 DHCP 中继时，中继会把请求改为单播转发给服务器，应到中继或服务器一侧抓包。

### 3.12 容易混淆的四组对比

**Trap 与 Syslog**：两者都是设备主动“告诉别人出事了”。Trap 是 SNMP 的一种报文，发给管理站，使用 UDP 162，内容是结构化的对象与值；Syslog 是独立的日志协议，发给日志服务器，使用 UDP 514，内容是带级别的文本。题目问端口时，别把 162 与 514 对调。

**NetFlow 与 SNMP 接口计数器**：SNMP 读接口计数器只能知道“这个接口一共过了多少字节”，回答不了“是谁在用”；NetFlow 按流记录，能回答“哪两个地址、哪个端口、什么协议占了多少流量”。

**显示过滤器的 `==` 与捕获过滤器的空格写法**：显示过滤器要写成字段加比较符，如 `tcp.port == 80`；捕获过滤器是关键字加值，如 `port 80`。做选择题时，看到点号分隔的字段名基本就是显示过滤器，看到 `host`、`net` 基本就是捕获过滤器。

**ping 不通不等于线路断**：目的主机或防火墙可能禁止回应 ICMP，所以排错时除了 ping，还要结合 tracert、端口连接测试与 netstat 的状态来综合判断，不能只凭一条命令下结论。

## 四、配置/命令/工具速查

```text
# Windows 命令
ping 10.1.1.1
ping -t 10.1.1.1
tracert 10.9.9.9
nslookup -type=MX example.com
nslookup -type=NS example.com
netstat -an
arp -a
ipconfig /all
route print
```

```text
# 常用 Wireshark 显示过滤器
ip.addr == 10.1.1.1
tcp.port == 80
http
dns
icmp
arp
tcp.flags.syn == 1
tcp.flags.syn == 1 && tcp.flags.ack == 0
tcp.flags.reset == 1
```

```text
# 常用捕获过滤器（BPF）
host 10.1.1.1
port 80
net 192.168.1.0/24
host 10.1.1.1 and port 80
```

```text
# 华为设备上的 SNMP 与日志相关命令（示意，版本不同命令可能有差异，version dependent）
<Huawei> system-view
[Huawei] snmp-agent sys-info version v3
[Huawei] info-center enable
[Huawei] info-center loghost 192.168.1.100
```

## 五、考场高频坑点与真题错法对照

| 常见错误说法 | 正确说法 |
|---|---|
| SNMP 请求用 UDP 162 | 请求用 UDP 161，Trap 用 UDP 162 |
| Syslog 用 UDP 161 | Syslog 用 UDP 514 |
| SNMPv2c 增加了加密 | v2c 只增加 GetBulk、Inform 等，仍是明文团体名，v3 才有认证与加密 |
| Trap 需要管理站确认 | Trap 不需要确认，需要确认的是 Inform |
| SNMPv1 支持 Inform、GetBulk | 这两个操作从 v2c 开始 |
| Syslog 级别 0 最轻 | 0 是 Emergency，最严重；7 是 Debug |
| Syslog 级别 3 是 Warning | 3 是 Error，Warning 是 4 |
| NetFlow 用 MAC 地址划分流 | NetFlow v5 用源/目的 IP、源/目的端口、协议、ToS、入接口 |
| RMON 提供加密认证 | RMON 的作用是探针本地统计与阈值上报，加密认证是 SNMPv3 的事 |
| tracert 出现星号就是那台设备坏了 | 只说明没收到应答，要继续排查 |
| TTL 就是路由器个数 | 路由器个数是初始 TTL 减去收到的 TTL |
| TIME_WAIT 是连接没有响应 | TIME_WAIT 是连接已关闭、正在等待 2MSL |
| 显示过滤器可以填进捕获过滤器框 | 两套语法不同，BPF 用 `host`、`port`、`net` |
| `tcp.flags.syn == 1` 只显示第一次握手 | 它也会显示 SYN+ACK，要加上 `tcp.flags.ack == 0` |
| DHCP 的 ACK 由客户端发出 | ACK 由服务器发出 |

## 六、考点速记清单

1. FCAPS：故障、配置、计费、性能、安全，各自的典型工作要能对号入座。
2. SNMP 三角色：管理站、代理、MIB；请求走 UDP 161，Trap 走 UDP 162。
3. 七种操作：GetRequest、GetNextRequest、SetRequest、Response、Trap，加上 v2c 起的 GetBulkRequest、InformRequest。
4. Trap 不确认，Inform 要确认。
5. v1、v2c 用团体名明文认证；v3 用 USM，有认证和加密。
6. Syslog：UDP 514；级别 0 到 7 依次为 Emergency、Alert、Critical、Error、Warning、Notice、Informational、Debug。
7. NetFlow 按流统计，v5 关键字段为源/目的 IP、源/目的端口、协议、ToS、入接口。
8. RMON：探针本地统计，阈值上报，减少轮询。
9. ping 的 TTL：初始值减收到值等于经过的路由器数。
10. tracert 星号不等于设备宕机；nslookup 用 `-type=MX`、`-type=NS` 查邮件与域名服务器。
11. netstat 状态：LISTENING、ESTABLISHED、TIME_WAIT；TIME_WAIT 等待 2MSL。
12. ipconfig /all 看到 169.254 开头，说明 DHCP 失败；`route print` 里 0.0.0.0 对 0.0.0.0 是默认路由。
13. Wireshark：显示过滤器用 `ip.addr == x`、`tcp.port == 80`，捕获过滤器用 BPF 的 `host`、`port`、`net`。
14. 判读握手、重传、RST、ARP 广播与 DHCP DORA，要抓住标志位与源地址。
