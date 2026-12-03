id: kb-extra-ch8-acl-nat
title: 华为 VRP 命令填空与读配置：ACL、NAT、Eth-Trunk 与综合填空
category: 下午案例与工程实战
difficulty: 核心必考
description: 面向下午案例题，梳理华为 VRP 中基本 ACL 与高级 ACL、通配符掩码、规则匹配顺序、traffic-filter 与 VTY 访问控制，静态 NAT、动态 NAT、Easy IP、NAT Server 与回程路由，Eth-Trunk 手工模式与 LACP 模式、成员口一致性与常见故障，以及 VLANIF 网关、静态路由、DHCP 全局地址池的综合填空。
key_formula: 通配符掩码 = 255.255.255.255 - 子网掩码；地址块大小 = 2^h（h 为主机位数）；地址池个数 = 末地址 - 首地址 + 1。口诀：基本 2000 高级 3000，规则从小往大走；出口配 NAT，回程要有路；聚合两端同模式，成员口参数要一致。
related_domain: 华为VRP配置命令
---

# 华为 VRP 命令填空与读配置：ACL、NAT、Eth-Trunk 与综合填空

下午案例题常给一张拓扑和一段配置，中间挖几个空，让你把缺失的命令补全，或者问“这段配置实现了什么功能”“为什么 PC 上不了网”。这类题不需要背成百上千条命令，只要把本文的四块内容吃透：ACL、NAT、Eth-Trunk，以及 VLANIF、静态路由、DHCP 组成的综合场景。本文只写华为文档中广泛出现的通用写法，不同设备型号和软件版本的细节可能不同，凡是不确定的地方都标注“按设备版本为准”。

## 一、先扫盲：陌生单词与黑话词典

| 词 | 白话解释 |
|---|---|
| VRP | 华为设备的网络操作系统，命令行就是在它上面敲 |
| 用户视图 | 提示符形如 `<Huawei>`，只能查看和做简单操作 |
| 系统视图 | 在用户视图输入 `system-view` 进入，提示符形如 `[Huawei]`，可以改配置 |
| 接口视图 | 在系统视图输入 `interface GigabitEthernet0/0/1` 进入，提示符形如 `[Huawei-GigabitEthernet0/0/1]` |
| ACL | 访问控制列表，一张“匹配条件清单”，本身不做事，被别的功能调用才有用 |
| rule | ACL 里的一条规则，形如 `rule 5 permit source 10.1.1.0 0.0.0.255` |
| 步长（step） | 相邻规则编号的间隔，默认 5，方便以后在中间插入新规则 |
| 通配符掩码 | 和子网掩码“反着来”：0 表示这一位必须匹配，1 表示这一位不关心 |
| traffic-filter | 在接口上调用 ACL 对流量做过滤的命令 |
| inbound / outbound | 报文进入接口的方向 / 离开接口的方向 |
| VTY | 虚拟终端，Telnet、SSH 远程登录设备用的“虚拟线路” |
| NAT | 网络地址转换，把私网地址改成公网地址，让内网主机能上互联网 |
| 地址池 | 一段连续的公网地址，动态 NAT 从里面挑地址用 |
| PAT / 端口复用 | 多个内网主机共用一个公网地址，靠端口号区分 |
| no-pat | 只转换地址不转换端口，一个私网地址占用一个公网地址 |
| Easy IP | 直接使用出接口的 IP 地址做转换，适合出口只有一个公网地址的场景 |
| NAT Server | 把公网地址的某个端口映射到内网服务器，让外网访问内网服务器 |
| 回程路由 | 回包走的路由，去的路和回的路都要通 |
| Eth-Trunk | 华为的链路聚合接口，把多条物理链路捆成一条逻辑链路 |
| LACP | 链路聚合控制协议（IEEE 802.3ad），通过 LACPDU 报文协商聚合 |
| 成员口 | 被加入 Eth-Trunk 的物理接口 |
| VLANIF | VLAN 的三层虚接口，常作为该 VLAN 终端的网关 |
| DHCP 全局地址池 | 用 `ip pool` 定义的地址池，多个 VLANIF 可以调用 |

## 二、大白话与顺口口诀

**ACL 像小区门卫的名单。**
名单上一条一条写着“放行谁”“拦住谁”，门卫从上往下查，查到第一条符合的就按它办，后面不再看。所以“具体的写在前面，宽泛的写在后面”。

**NAT 像前台代收快递。**
公司里每个人都用内部分机号（私网地址），对外只有一个总机号（公网地址）。内部员工打外线，前台把分机号换成总机号，再把外面回来的电话转给对应的人。出口配置 NAT，路由也要配，不然电话根本打不出去。

**Eth-Trunk 像把几条小路并成一条大路。**
几条路并在一起，两头的“收费站”要说好用同一套规则（同一种模式），路的宽度和车道规则（速率、双工）也要一样，否则并不起来。

**四句口诀：**
- 基本 2000，高级 3000，二层 4000。
- 规则从小往大查，命中就停，别忘了步长 5。
- NAT 配在出接口，ACL 选内网，回程路由要打通。
- 聚合两端同模式，成员参数要一致，VLAN 配在聚合口上。

## 三、明细原理解析

### 3.1 ACL 的分类与编号

| 类型 | 编号范围 | 主要匹配条件 |
|---|---|---|
| 基本 ACL | 2000～2999 | 源 IP 地址，另可匹配分片标记、时间段等 |
| 高级 ACL | 3000～3999 | 源/目的 IP、协议类型、TCP/UDP 源/目的端口、ICMP 类型等 |
| 二层 ACL | 4000～4999 | 源/目的 MAC 地址、以太网帧类型等 |

考试中最常考的是基本 ACL 和高级 ACL 的区别：要按端口或协议过滤，就用高级 ACL；只看“谁发出来的”，用基本 ACL 就够了。

### 3.2 规则编号、步长与匹配顺序

- 创建规则时如果不写编号，系统自动分配，从 5 开始，之后按步长（默认 5）递增：5、10、15……
- 默认按配置顺序（config）匹配，即按 rule 编号从小到大依次匹配，命中一条就停止。
- 想在 rule 5 与 rule 10 之间插入规则，可以手工指定编号，如 `rule 7 deny ...`，这就是步长留空隙的意义。
- ACL 中没有任何规则命中时的处理方式取决于所调用的业务，不同业务、不同版本的缺省行为可能不同，按设备版本为准。工程上稳妥的做法是在末尾显式写出想要的默认动作。
- 华为 ACL 另有自动排序（auto）模式，按“精确度”排序，考试以配置顺序为主。

### 3.3 通配符掩码的计算

通配符掩码 = 255.255.255.255 - 子网掩码，逐字节相减即可。

| 网段 | 子网掩码 | 通配符掩码 | 匹配的地址个数 |
|---|---|---|---|
| 主机 192.168.1.1 | 255.255.255.255 | 0.0.0.0（或写 `0`） | 1 |
| 192.168.10.0/27 | 255.255.255.224 | 0.0.0.31 | 32 |
| 192.168.10.64/26 | 255.255.255.192 | 0.0.0.63 | 64 |
| 192.168.10.0/24 | 255.255.255.0 | 0.0.0.255 | 256 |
| 172.16.32.0/20（32.0～47.255） | 255.255.240.0 | 0.0.15.255 | 4096 |
| 10.0.0.0/22 | 255.255.252.0 | 0.0.3.255 | 1024 |

**范围型的算法**：先把要匹配的范围拆成“起点是块大小整数倍的连续块”。例如第三字节 32～47 共 16 个值，16 = 2^4，起点 32 是 16 的倍数，所以第三字节通配符是 15。如果范围不是 2 的整数次幂，或者起点不对齐，就需要拆成多条规则。

### 3.4 ACL 的应用位置

| 用途 | 调用方式 | 说明 |
|---|---|---|
| 接口过滤 | 接口视图 `traffic-filter inbound acl 3000` 或 `outbound` | 对进入或离开该接口的流量过滤，常用高级 ACL |
| 远程管理限制 | `user-interface vty 0 4` 下 `acl 2001 inbound` | 只对登录本设备的 VTY 连接生效，不影响转发流量 |
| NAT | 接口视图 `nat outbound 2000` | ACL 用来指定哪些内网地址允许被转换 |

放置位置的经验：基本 ACL 只看源地址，应靠近目的端，避免误拦其他流向；高级 ACL 精确，应靠近源端，尽早丢弃无用流量。这是常见经验法则，题目另有要求时按题目。

### 3.5 NAT 的四种形式

| 形式 | 作用 | 典型配置位置 |
|---|---|---|
| 静态 NAT | 一个私网地址固定对应一个公网地址，一对一 | 出接口视图 `nat static global 公网地址 inside 私网地址` |
| 动态 NAT（地址池） | 从地址池中动态挑地址，可带端口复用，也可 `no-pat` | 系统视图定义地址池，出接口视图 `nat outbound 2000 address-group 1` |
| Easy IP | 使用出接口地址并转换端口 | 出接口视图 `nat outbound 2000` |
| NAT Server | 让外网访问内网服务器 | 出接口视图 `nat server protocol tcp global 公网地址 端口 inside 私网地址 端口` |

要点：

1. NAT 一律配置在**连接外网的出接口**上，不是内网接口。
2. `nat outbound` 后面的 ACL 编号，作用是指定“哪些源地址要转换”，ACL 里写 permit 的内网网段才会被转换。
3. 地址池大小 = 末地址 - 首地址 + 1。例如 202.1.1.10～202.1.1.20 共 11 个地址。`no-pat` 时同时只能有 11 台主机访问外网。
4. 带端口复用的动态 NAT，多个私网地址可以共享一个公网地址。
5. NAT Server 里 `global` 后是外网看到的公网地址和端口，`inside` 后是内网服务器真实地址和端口，两者端口可以不同。

### 3.6 NAT 与路由的配合

NAT 只改地址，不决定报文往哪走。因此：

- 出口路由器上需要一条通往运营商的默认路由，如 `ip route-static 0.0.0.0 0.0.0.0 202.1.1.2`。
- 内网各三层设备上要有去往出口路由器的路由，通常也是默认路由。
- 如果使用的地址池地址与出接口不在同一网段，运营商一侧需要有指向这些公网地址的回程路由，否则回包回不来。
- 使用 NAT Server 时，内网服务器的默认网关要能把回包送回出口路由器。

### 3.7 Eth-Trunk 两种模式

| 项目 | 手工负载分担模式 | LACP 静态模式 |
|---|---|---|
| 命令 | `mode manual load-balance`（缺省） | `mode lacp`（部分版本为 `mode lacp-static`） |
| 协议报文 | 不使用 | 使用 LACPDU |
| 链路故障检测 | 主要靠物理层 Up/Down | 能协商并检测对端配置，更可靠 |
| 对端要求 | 两端都必须是手工模式 | 两端都必须是 LACP 模式 |
| 优先级 | 无 | 系统优先级缺省 32768，数值小者优先 |

LACP 模式下，系统优先级数值越小越优先，优先级高的一端为主动端，由它选定活动链路。两端优先级相同时再比较系统 MAC 地址。模式命令在不同版本和设备系列上写法不同（`mode lacp` 或 `mode lacp-static`），按设备版本为准，按设备版本为准。

### 3.8 成员口一致性与常见故障

成员口加入聚合前后，下面这些参数需要保持一致或符合要求：

- 速率相同、双工模式相同。
- 同一个 Eth-Trunk 内不能同时混用不同类型的接口，具体限制按设备版本为准。
- 两端聚合模式一致。
- 两端参与聚合的物理链路要一一对应。
- 聚合后的二层属性（如 `port link-type trunk`、`port trunk allow-pass vlan`）配置在 Eth-Trunk 接口上，而不是每个成员口上。

| 故障现象 | 常见原因 |
|---|---|
| 某成员口一直是 Down 或未被选中 | 速率或双工与其他成员口不一致；对端对应接口未加入聚合 |
| 聚合口起不来或不稳定 | 两端模式不一致（一端手工，一端 LACP） |
| 聚合口 Up 但 VLAN 不通 | 聚合口上未放行对应 VLAN，或两端 link-type 不同 |
| 带宽没有翻倍 | 负载分担按哈希算法分配，单条数据流只会走一条成员链路 |

### 3.9 综合填空场景

**场景一：三层交换机做 VLAN 网关并提供 DHCP。**
思路是：创建 VLAN → 接口加入 VLAN → 配置 VLANIF 地址作为网关 → 启用 DHCP → 定义全局地址池 → 在 VLANIF 下选择全局地址池。

**场景二：两台路由器直连，各接一个局域网。**
思路是：先配好直连接口地址，然后在每台路由器上写去往对端局域网的静态路由，下一跳填对端直连接口地址。缺了任何一端的回程路由，就只能单向通。

### 3.10 读配置的固定套路

拿到一段配置，不要从头逐行硬读，按下面四步走：

1. **先看提示符和视图。** `[Huawei-GigabitEthernet0/0/1]` 说明命令敲在接口视图，`[Huawei-acl-adv-3000]` 说明在高级 ACL 视图，视图决定命令的作用对象。
2. **再找“调用点”。** ACL 只是清单，要找谁调用了它：接口上的 `traffic-filter`、`nat outbound`，还是 VTY 下的 `acl ... inbound`。找不到调用点，这个 ACL 就是摆设。
3. **然后模拟一个具体报文。** 例如 10.1.1.8 访问 10.2.2.8，从 rule 编号最小的一条开始比，看命中哪条，命中就停。
4. **最后检查“配套项”。** NAT 要看出口路由和回程路由，Eth-Trunk 要看两端模式和成员口参数，DHCP 要看 VLANIF 下有没有 `dhcp select global`，静态路由要看两端是否都配了。

**例题思路一：** 内网主机能 ping 通出口路由器的内网口，却无法访问互联网。先看出口路由器上 `nat outbound` 配在哪个接口，再看 ACL 是否包含内网网段，接着看默认路由，最后看运营商是否有回程路由。四项里任何一项缺失都会导致不通。

**例题思路二：** 两台交换机做了 Eth-Trunk，但 VLAN 20 的终端不通。先用 `display eth-trunk 1` 看成员口是否都是 Up，再看聚合口上是否放行了 VLAN 20，最后看对端聚合口的放行 VLAN 是否一致。

**例题思路三：** 某终端获取不到 DHCP 地址。依次检查：全局是否有 `dhcp enable`，地址池里的 `network` 与 `gateway-list` 是否与 VLANIF 地址同网段，VLANIF 下是否写了 `dhcp select global`，终端所在接口是否划入了正确的 VLAN。

## 四、配置/命令/工具速查

### 4.1 ACL

```
<Huawei> system-view
[Huawei] acl number 2000
[Huawei-acl-basic-2000] rule 5 permit source 192.168.10.0 0.0.0.255
[Huawei-acl-basic-2000] quit
[Huawei] acl number 3000
[Huawei-acl-adv-3000] rule 5 deny ip source 10.1.1.0 0.0.0.255 destination 10.2.2.0 0.0.0.255
[Huawei-acl-adv-3000] rule 10 permit tcp destination-port eq 80
[Huawei-acl-adv-3000] rule 15 permit ip
[Huawei-acl-adv-3000] quit
[Huawei] interface GigabitEthernet0/0/1
[Huawei-GigabitEthernet0/0/1] traffic-filter inbound acl 3000
```

也可以用 `acl 3000` 的简写形式创建。查看用 `display acl 3000`，查看接口上的过滤用 `display traffic-filter applied-record`（命令名按设备版本为准）。

### 4.2 限制远程登录

```
[Huawei] acl number 2001
[Huawei-acl-basic-2001] rule 5 permit source 10.0.0.0 0.0.0.255
[Huawei-acl-basic-2001] quit
[Huawei] user-interface vty 0 4
[Huawei-ui-vty0-4] acl 2001 inbound
[Huawei-ui-vty0-4] authentication-mode aaa
```

### 4.3 NAT

```
[Huawei] acl number 2000
[Huawei-acl-basic-2000] rule 5 permit source 192.168.1.0 0.0.0.255
[Huawei-acl-basic-2000] quit

# Easy IP
[Huawei] interface GigabitEthernet0/0/1
[Huawei-GigabitEthernet0/0/1] ip address 202.1.1.1 255.255.255.252
[Huawei-GigabitEthernet0/0/1] nat outbound 2000

# 动态 NAT（地址池）
[Huawei] nat address-group 1 202.1.1.10 202.1.1.20
[Huawei-GigabitEthernet0/0/1] nat outbound 2000 address-group 1
[Huawei-GigabitEthernet0/0/1] nat outbound 2000 address-group 1 no-pat

# 静态 NAT
[Huawei-GigabitEthernet0/0/1] nat static global 202.1.1.5 inside 192.168.1.5

# NAT Server
[Huawei-GigabitEthernet0/0/1] nat server protocol tcp global 202.1.1.1 80 inside 192.168.1.10 8080

# 默认路由
[Huawei] ip route-static 0.0.0.0 0.0.0.0 202.1.1.2
```

上面三种 `nat outbound` 写法用于对比，实际同一接口同一 ACL 通常只保留一种。查看用 `display nat outbound`、`display nat server`、`display nat session all`（具体命令名按设备版本为准）。

### 4.4 Eth-Trunk

```
[SW1] interface Eth-Trunk 1
[SW1-Eth-Trunk1] mode lacp
[SW1-Eth-Trunk1] port link-type trunk
[SW1-Eth-Trunk1] port trunk allow-pass vlan 10 20
[SW1-Eth-Trunk1] quit
[SW1] interface GigabitEthernet0/0/1
[SW1-GigabitEthernet0/0/1] eth-trunk 1
[SW1-GigabitEthernet0/0/1] quit
[SW1] interface GigabitEthernet0/0/2
[SW1-GigabitEthernet0/0/2] eth-trunk 1
[SW1-GigabitEthernet0/0/2] quit
[SW1] lacp priority 100
<SW1> display eth-trunk 1
```

手工负载分担模式就是不写 `mode lacp`（缺省即手工模式），也可显式写 `mode manual load-balance`。另一种做法是在 Eth-Trunk 视图下用 `trunkport` 命令批量加入成员口，命令细节按设备版本为准。

### 4.5 VLANIF、静态路由与 DHCP

```
[SW1] vlan batch 10 20
[SW1] interface GigabitEthernet0/0/3
[SW1-GigabitEthernet0/0/3] port link-type access
[SW1-GigabitEthernet0/0/3] port default vlan 10
[SW1-GigabitEthernet0/0/3] quit
[SW1] interface Vlanif 10
[SW1-Vlanif10] ip address 192.168.10.254 255.255.255.0
[SW1-Vlanif10] dhcp select global
[SW1-Vlanif10] quit
[SW1] dhcp enable
[SW1] ip pool vlan10
[SW1-ip-pool-vlan10] gateway-list 192.168.10.254
[SW1-ip-pool-vlan10] network 192.168.10.0 mask 255.255.255.0
[SW1-ip-pool-vlan10] excluded-ip-address 192.168.10.1 192.168.10.10
[SW1-ip-pool-vlan10] dns-list 8.8.8.8
[SW1-ip-pool-vlan10] lease day 1
[SW1-ip-pool-vlan10] quit

[R1] ip route-static 192.168.20.0 255.255.255.0 10.1.1.2
[R2] ip route-static 192.168.10.0 255.255.255.0 10.1.1.1
```

静态路由的格式是 `ip route-static 目的网段 掩码 下一跳`，掩码既可写点分十进制，也可写前缀长度，二者等价。

## 五、考场高频坑点与真题错法对照

| 常见错误 | 正确理解 |
|---|---|
| 以为 ACL 创建后自动生效 | ACL 只是匹配条件，必须被 `traffic-filter`、`nat outbound`、VTY 的 `acl inbound` 等调用才有作用 |
| 把通配符掩码写成子网掩码 | 通配符掩码是反过来的，/26 应写 0.0.0.63，不是 255.255.255.192 |
| 范围 32～47 写成 0.0.7.255 | 16 个值对应通配符 15，要写 0.0.15.255 |
| 规则顺序随意写，宽泛规则放最前 | 命中即停，具体规则要排在宽泛规则前面 |
| 用基本 ACL 去匹配端口 | 基本 ACL 不能匹配端口，要用高级 ACL |
| `nat outbound` 配在内网口 | 必须配在连接外网的出接口 |
| 配了 NAT 就不管路由 | 出口仍需默认路由，地址池地址还需要运营商回程路由 |
| `nat server` 的 global 与 inside 写反 | global 是公网侧（外网访问的地址端口），inside 是内网服务器的真实地址端口 |
| 地址池个数用末地址减首地址 | 要再加 1，10～20 共 11 个 |
| 聚合两端一端手工一端 LACP | 两端模式必须一致 |
| 成员口速率、双工不一致仍想聚合 | 成员口速率、双工要一致 |
| 在每个成员口上配 `port link-type trunk` | VLAN 相关配置应在 Eth-Trunk 接口上配置 |
| 使用全局地址池却在 VLANIF 下写 `dhcp select interface` | 全局地址池要写 `dhcp select global` |
| 静态路由只配一端 | 去和回都要有路由，两端各配一条 |
| 静态路由下一跳写成自己的接口地址 | 下一跳是直连对端的地址 |

## 六、考点速记清单

- 基本 ACL 2000～2999，高级 ACL 3000～3999，二层 ACL 4000～4999。
- 规则编号缺省步长 5，按编号从小到大匹配，命中即停。
- 通配符掩码 = 255.255.255.255 - 子网掩码；/26 为 0.0.0.63，/20 为 0.0.15.255。
- 地址块大小 2^h，h 为主机位数；范围匹配要块对齐。
- `traffic-filter inbound acl 3000` 在接口视图下调用；VTY 限制用 `user-interface vty 0 4` 下的 `acl 2001 inbound`。
- 没有规则命中时的缺省处理按设备版本和业务而定，要明确意图就在末尾显式写规则。
- Easy IP：`nat outbound 2000`；动态 NAT：`nat address-group 1 起 止` 加 `nat outbound 2000 address-group 1`。
- 静态 NAT：`nat static global 公网 inside 私网`；NAT Server：`nat server protocol tcp global 公网 端口 inside 私网 端口`。
- NAT 配在出接口，出口要有默认路由，地址池地址要有回程路由。
- Eth-Trunk：`interface Eth-Trunk 1`，`mode lacp`（部分版本为 `mode lacp-static`），成员口 `eth-trunk 1`，查看 `display eth-trunk 1`。
- 手工模式缺省，不使用协议报文；LACP 缺省系统优先级 32768，数值小者优先。
- 成员口速率、双工要一致，两端模式要一致，VLAN 配置写在聚合口上。
- 综合填空：VLANIF 网关地址、`dhcp enable`、`ip pool`、`dhcp select global`、静态路由双向配置。
- 凡是命令细节拿不准的地方，答题时以题目给出的上下文和设备版本为准。
- 填空题答题顺序：先判断命令所在视图，再判断是哪一类功能，最后核对地址、掩码、编号这些数字是否与拓扑一致。
- 计算题（通配符掩码、地址池个数）一定要动笔算一遍，常见失误是把子网掩码当通配符、地址个数少加 1、范围起点没有按块大小对齐。
- 配置类题目的答案通常只有一个最符合上下文的写法，不要被相似命令迷惑，例如 `nat static`、`nat server`、`nat outbound` 三者的用途完全不同，分别对应一对一映射、对外发布服务、内网上网。
- 遇到不熟悉的命令选项，先回到功能本身去推理：它是在做过滤、转换还是聚合，再选最贴合的那一条。
