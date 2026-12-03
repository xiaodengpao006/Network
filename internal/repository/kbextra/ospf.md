id: kb-extra-ospf
title: OSPF 全套：特殊区域、LSA 类型、DR/BDR、邻居状态机、汇总与认证
category: 路由与交换技术
difficulty: 核心必考
description: 系统梳理 OSPF 的特殊区域（Stub/Totally Stub/NSSA/Totally NSSA）、LSA 1-7 类洪泛范围、虚链路、开销计算、DR/BDR 选举、邻居状态机、路由汇总、认证及华为 VRP 配置。
key_formula: cost = 参考带宽 / 接口带宽（默认参考带宽 100Mbps，不足 1 取 1）；邻居口诀：Down-Init-2Way-ExStart-Exchange-Loading-Full
related_domain: 路由与交换技术
---

# OSPF 全套精讲

## 一、先扫盲：陌生单词与黑话词典

| 词 | 意思 |
| --- | --- |
| Area（区域） | 把大网络切成小块，每块内部共享详细拓扑。Area 0 叫骨干区域，所有其他区域都要和它相连 |
| ABR | 区域边界路由器，一条腿在 Area 0，另一条腿在别的区域 |
| ASBR | 自治系统边界路由器，把外部路由（静态、RIP、BGP 等）引入 OSPF 的路由器 |
| Router ID | 路由器的身份证，32 位，写成点分十进制，网络内必须唯一 |
| LSA | 链路状态通告，OSPF 交换的就是它，分 1~7 等类型 |
| LSDB | 链路状态数据库，所有 LSA 的集合，同区域内所有路由器的 LSDB 相同 |
| DR / BDR | 指定路由器 / 备份指定路由器，广播网段上的「班长」和「副班长」 |
| DRother | 既不是 DR 也不是 BDR 的普通路由器 |
| Stub | 末梢区域，不接收外部路由（5 类 LSA） |
| NSSA | 非纯末梢区域，不接收 5 类，但允许自己引入外部路由（用 7 类） |
| 虚链路 | 穿过一个普通区域，在逻辑上把一个 ABR 接到骨干区域 |
| 汇总 | 把多条明细路由合并成一条，减少路由表和 LSA 数量 |

## 二、大白话与顺口口诀

OSPF 就像每个人手里都有同一张地图（LSDB），各自用最短路径算法（SPF）算出到每个地方的最近路线。区域就是把地图分成几块，块内看明细，块外只看一个概要。

**LSA 口诀**：一二限本区，三四跨区域，五类走全网，七类只在 NSSA 里转。

- 1 类 Router LSA：每台路由器产生，描述自己的链路，只在本区域洪泛。
- 2 类 Network LSA：由 DR 产生，描述广播网段上有哪些路由器，只在本区域洪泛。
- 3 类 Network-Summary LSA：由 ABR 产生，描述区域间路由。
- 4 类 ASBR-Summary LSA：由 ABR 产生，告诉别的区域怎么到达 ASBR。
- 5 类 AS-External LSA：由 ASBR 产生，描述外部路由，全 AS 洪泛（Stub 和 NSSA 除外）。
- 7 类 NSSA-External LSA：由 NSSA 内的 ASBR 产生，只在 NSSA 内洪泛，ABR 转换为 5 类后出去。

**特殊区域口诀**：Stub 拒 4 和 5，Totally Stub 再拒 3（只留默认），NSSA 拒 4 和 5 但开 7，Totally NSSA 再拒 3。

**选举口诀**：DR 看优先级，再看 Router ID，数大者胜；优先级 0 不参选；不抢占。

**状态机口诀**：Down、Init、2-Way、ExStart、Exchange、Loading、Full。

## 三、明细原理解析

### 3.1 OSPF 基础事实

- OSPF 直接封装在 IP 之上，协议号 89。
- 五种报文：Hello(1)、DD(2)、LSR(3)、LSU(4)、LSAck(5)。
- 组播地址：224.0.0.5 代表所有 OSPF 路由器，224.0.0.6 代表 DR 和 BDR。
- 默认优先级：华为设备上 OSPF 内部路由为 10，外部路由（ASE、NSSA）为 150。
- 网络类型：以太网为广播（需要选 DR/BDR），PPP/HDLC 为点到点（不选 DR），帧中继为 NBMA。

### 3.2 默认定时器

| 网络类型 | Hello | Dead |
| --- | --- | --- |
| 广播、点到点 | 10 秒 | 40 秒 |
| NBMA | 30 秒 | 120 秒 |

建立邻居时必须一致的内容：区域号、Hello/Dead 间隔、认证方式和口令、区域类型（Stub/NSSA 标志）；广播网段上还要子网掩码一致。Router ID 必须不同，DR 优先级不要求一致。

### 3.3 LSA 类型与洪泛范围

| 类型 | 名称 | 产生者 | 洪泛范围 |
| --- | --- | --- | --- |
| 1 | Router LSA | 所有路由器 | 本区域 |
| 2 | Network LSA | DR | 本区域 |
| 3 | Network-Summary LSA | ABR | 除 Stub 类的特殊限制外，向其他区域 |
| 4 | ASBR-Summary LSA | ABR | 除 Stub/NSSA 外的相关区域 |
| 5 | AS-External LSA | ASBR | 整个 AS，不进入 Stub、NSSA |
| 7 | NSSA-External LSA | NSSA 内 ASBR | 仅 NSSA 区域内 |

### 3.4 特殊区域对比

| 区域类型 | 允许的 LSA | ABR 默认路由 | 区域内能否有 ASBR | ABR 配置 |
| --- | --- | --- | --- | --- |
| 普通区域 | 1、2、3、4、5 | 无 | 可以 | 无 |
| Stub | 1、2、3，无 4、5 | 3 类缺省路由 | 不可以 | `stub` |
| Totally Stub | 1、2、仅缺省的 3 | 3 类缺省路由 | 不可以 | `stub no-summary` |
| NSSA | 1、2、3、7，无 4、5 | 可配置下发 7 类缺省路由 | 可以 | `nssa` |
| Totally NSSA | 1、2、7、仅缺省的 3 | 3 类缺省路由 | 可以 | `nssa no-summary` |

要点：

1. 区域内所有路由器都必须配置同样的区域类型（stub 或 nssa），否则邻居建立不起来。只有 ABR 才需要加 `no-summary`。
2. Area 0 不能是 Stub。
3. 虚链路不能穿越 Stub 区域。
4. 7 类 LSA 在 ABR 转换为 5 类 LSA，转换者由系统选出。

### 3.5 虚链路

场景：某区域没有物理直连骨干，或骨干被切成两段。在两个 ABR 之间，穿过一个非骨干的普通区域（传输区域）建立虚链路。两端都要在传输区域视图下配置指向对方 Router ID 的 `vlink-peer`。虚链路只是应急手段，设计上应尽量避免。

### 3.6 开销与参考带宽

cost = 参考带宽 / 接口带宽，默认参考带宽 100Mbps，结果不足 1 时按 1 处理，一条路径的总开销是沿途各出接口开销之和（含最后接入网段的接口开销）。

| 接口带宽 | 参考带宽 100M | 参考带宽 1000M |
| --- | --- | --- |
| 10M | 10 | 100 |
| 100M | 1 | 10 |
| 1000M | 1（不足取 1） | 1 |

修改参考带宽后，全网设备要统一配置，否则各设备算出的开销不可比。

### 3.7 DR/BDR 选举

- 只在广播和 NBMA 网络选举，点到点不选。
- 先比接口 DR 优先级，大者胜；相同则比 Router ID，大者胜。优先级为 0 不参选。
- 华为接口 DR 优先级默认值为 1。
- 不抢占：DR 已选出后，新加入的高优先级路由器不会取代它，除非 DR 失效。
- DRother 只与 DR、BDR 形成 Full 邻接，DRother 之间停在 2-Way。
- n 台路由器：无 DR 机制全互联为 n(n-1)/2 对邻接。有 DR/BDR 时为 (n-2)×2+1。5 台时为 7 对。

### 3.8 邻居状态机

| 状态 | 含义 |
| --- | --- |
| Down | 尚未收到对方 Hello |
| Init | 收到对方 Hello，但其中没有自己的 Router ID |
| 2-Way | 收到的 Hello 中有自己的 Router ID，双向通信建立；广播网段上在此选 DR/BDR |
| ExStart | 协商主从关系（Router ID 大者为 Master）和起始 DD 序号 |
| Exchange | 交换 DD 报文，描述各自 LSDB 的摘要 |
| Loading | 用 LSR 请求缺失 LSA，用 LSU 发送，用 LSAck 确认 |
| Full | LSDB 同步完成，邻接关系建立 |

故障定位：长期 Down/Init 通常是 Hello 参数、区域、认证不一致或链路不通；长期 ExStart/Exchange 常见原因是 MTU 不一致（华为设备需接口下启用 ospf mtu-enable 才校验）或 Router ID 冲突。

### 3.9 路由汇总

- 区域间汇总 `abr-summary`：在 ABR 的区域视图下配置，汇总该区域通往其他区域的路由。
- 外部路由汇总 `asbr-summary`：在 ASBR 的 OSPF 进程视图下配置，汇总引入的外部路由。
- 汇总地址计算：找出明细路由网络位的最长公共前缀。例如 172.16.17.0/24 到 172.16.20.0/24，第三字节 17=00010001，20=00010100，前 5 位相同，汇总为 172.16.16.0/21。

### 3.10 外部路由类型

Type1 外部路由的开销 = 外部开销 + 到 ASBR 的内部开销。Type2 外部路由的开销只有 ASBR 通告的外部开销，不叠加内部开销。华为引入外部路由默认按 Type2 处理。

### 3.11 认证

| 认证类型 | 特点 |
| --- | --- |
| 空认证 | 不验证 |
| 简单口令认证 | 口令在报文中明文传输，抓包可见 |
| MD5 等加密认证 | 报文携带 Key ID，口令不明文传输，两端 Key ID 与口令都要一致 |

认证可以在接口下配置，也可以在区域视图下对整个区域配置。认证不一致，邻居建不起来。

## 四、华为 VRP 配置与 display 速查

基础配置：

```
[R1] ospf 1 router-id 1.1.1.1
[R1-ospf-1] area 0
[R1-ospf-1-area-0.0.0.0] network 10.1.1.0 0.0.0.255
[R1-ospf-1-area-0.0.0.0] quit
[R1-ospf-1] bandwidth-reference 1000
```

接口参数：

```
[R1-GigabitEthernet0/0/0] ospf dr-priority 100
[R1-GigabitEthernet0/0/0] ospf cost 10
[R1-GigabitEthernet0/0/0] ospf timer hello 5
[R1-GigabitEthernet0/0/0] ospf network-type p2p
```

特殊区域：

```
# 区域内所有路由器
[R2-ospf-1-area-0.0.0.1] stub
[R2-ospf-1-area-0.0.0.2] nssa
# 仅 ABR 上追加 no-summary
[ABR-ospf-1-area-0.0.0.1] stub no-summary
[ABR-ospf-1-area-0.0.0.2] nssa no-summary
```

虚链路：

```
[ABR1-ospf-1-area-0.0.0.1] vlink-peer 2.2.2.2
[ABR2-ospf-1-area-0.0.0.1] vlink-peer 1.1.1.1
```

汇总：

```
[ABR-ospf-1-area-0.0.0.1] abr-summary 172.16.16.0 255.255.248.0
[ASBR-ospf-1] asbr-summary 192.168.0.0 255.255.0.0
```

认证：

```
[R1-GigabitEthernet0/0/0] ospf authentication-mode md5 1 cipher Huawei@123
```

常用查看命令：

```
<R1> display ospf peer
<R1> display ospf peer brief
<R1> display ospf lsdb
<R1> display ospf routing
<R1> display ospf interface
```

## 五、考场高频坑点与真题错法对照

| 常见错误说法 | 正确理解 |
| --- | --- |
| 5 类 LSA 只在骨干区域洪泛 | 全 AS 洪泛，Stub 和 NSSA 除外 |
| Stub 区域可以有 ASBR | 不可以，要引入外部路由用 NSSA |
| Totally Stub 在 ABR 和内部路由器都要加 no-summary | 只有 ABR 加 |
| `stub no-summary` 得到 Totally NSSA | 得到 Totally Stub，Totally NSSA 用 `nssa no-summary` |
| 虚链路可以穿过 Stub 区域 | 传输区域不能是 Stub |
| DR 优先级高的新路由器会立刻抢占 DR | 不抢占 |
| DRother 之间也是 Full | DRother 之间停在 2-Way |
| 优先级 0 的路由器也能当 BDR | 优先级 0 不参选 |
| 千兆口在默认参考带宽下开销为 0.1 | 不足 1 取 1 |
| Type2 外部路由开销会叠加内部开销 | 不叠加，叠加的是 Type1 |
| Hello 间隔不同也能建邻居 | 必须一致，否则停在 Down 或 Init |
| 邻居卡在 ExStart 是认证问题 | 认证问题通常表现为邻居建不起来，ExStart 更常见是 MTU 或 Router ID 问题 |
| 不同协议路由比较开销大小 | 先比优先级，数值小者优先 |

## 六、考点速记清单

1. OSPF 报文五种：Hello、DD、LSR、LSU、LSAck；协议号 89；组播 224.0.0.5 和 224.0.0.6。
2. 默认定时器：广播和 P2P 为 10/40，NBMA 为 30/120。
3. LSA：1、2 本区域；3、4 由 ABR 产生跨区域；5 全 AS；7 仅 NSSA。
4. Stub 不要 4、5；Totally Stub 再不要 3；NSSA 不要 4、5 但允许 7；Totally NSSA 再不要 3。
5. Area 0 不能是 Stub；虚链路不能穿越 Stub；Stub 内没有 ASBR。
6. 开销 = 参考带宽 / 带宽，默认 100Mbps，不足 1 取 1，整条路径累加。
7. DR 选举：优先级大者胜，同则 Router ID 大者胜，0 不参选，不抢占，仅广播和 NBMA。
8. 5 台路由器同网段有 DR/BDR 时，Full 邻接共 7 对。
9. 状态机：Down、Init、2-Way、ExStart、Exchange、Loading、Full。
10. Router ID 选取：手工配置优先；其次最大 LoopBack 地址；再次最大物理接口地址。
11. 汇总：`abr-summary` 在区域视图，`asbr-summary` 在进程视图；汇总取最长公共前缀。
12. 优先级：直连 0、静态 60、RIP 100、OSPF 内部 10、OSPF 外部 150，数值小者优先。
13. 认证：简单口令明文，MD5 带 Key ID，两端必须一致。
