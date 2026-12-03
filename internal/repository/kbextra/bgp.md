id: kb-extra-bgp
title: BGP-4：IBGP/EBGP、路径属性与选路、路由反射器、联盟与状态机
category: 路由与交换技术
difficulty: 核心必考
description: BGP-4 协议全景：IBGP 与 EBGP 的区别、路径属性与选路顺序、路由反射器与联盟、状态机、报文与定时器、network/import-route/aggregate 以及华为 VRP 配置速查。
key_formula: IBGP 全互联会话数 = n(n-1)/2；选路口诀：先 PrefVal，后本地优先级（LP 大），再 AS_Path 短、Origin 小、MED 小、EBGP 优于 IBGP、IGP 开销小，最后比 Router ID。
related_domain: 路由与交换技术
---

# BGP-4：自治系统之间的“外交官”

## 一、先扫盲：陌生单词与黑话词典

| 词 | 白话解释 |
|---|---|
| AS（自治系统） | 归同一个管理机构、使用统一选路策略的一大片网络，用 AS 号标识。 |
| EBGP | 不同 AS 之间的 BGP 邻居关系。 |
| IBGP | 同一个 AS 内部的 BGP 邻居关系。 |
| 路径矢量协议 | BGP 的类型：路由里带着“经过了哪些 AS”的路径，用来防环和选路。 |
| NLRI | 网络层可达信息，即 Update 报文里携带的目的前缀。 |
| Next_Hop | 下一跳属性，去往该前缀应该把包交给谁。 |
| Local_Pref | 本地优先级，只在同一个 AS 内部传递，用来决定“出 AS 走哪个出口”。 |
| MED | 多出口区分，用来建议邻居 AS“从哪个入口进来更好”。 |
| Community | 团体属性，给路由打标签，让对端按标签做策略。 |
| RR（路由反射器） | 允许把 IBGP 学到的路由再通告给其他 IBGP 邻居的特殊路由器，用来避免全互联。 |
| 客户机 / 非客户机 | 相对于 RR 而言的邻居角色：RR 的客户机、普通 IBGP 邻居。 |
| Cluster | 一个 RR 与它的客户机组成的集群。 |
| Confederation（联盟） | 把一个大 AS 拆成多个子 AS 的方案，对外仍表现为一个 AS。 |
| 水平分割 | 从 IBGP 邻居学到的路由，不再通告给其他 IBGP 邻居。 |
| 黑洞 | 路由通告出去了，但中间路由器没有路由，数据包被丢弃。 |

## 二、大白话与顺口口诀

BGP 不像 OSPF 那样关心“最短路径”，它关心的是“策略”：我愿意把哪些路由告诉谁，我喜欢走哪条路出去。所以 BGP 属性多、选路规则细。

1. **邻居**：手工配置，不自动发现；运行在 TCP 179 上，靠 TCP 保证可靠，所以 BGP 不用重传。
2. **水平分割**：IBGP 学到的不转给 IBGP，所以要么全互联，要么用 RR 或联盟。
3. **下一跳**：给 EBGP 邻居，默认改成自己；给 IBGP 邻居，默认不改。
4. **TTL**：EBGP 默认只能直连（TTL 为 1），非直连必须 ebgp-max-hop。
5. **选路口诀**：“首选值、本地高；本地发起、路径短；起源小、MED 小；EBGP 胜 IBGP；IGP 开销小；最后看 ID”。
6. **三类 Origin**：i（IGP，network）> e（EGP）> ?（Incomplete，import-route）。
7. **RR 反射口诀**：“客户发所有，非客只给客，EBGP 发所有”。
8. **定时器**：Keepalive 60 秒，Holdtime 180 秒，Keepalive 是 Hold 的三分之一。
9. **六态**：“空闲连接活，开送开确认，建立才交换”。即 Idle、Connect、Active、OpenSent、OpenConfirm、Established。

## 三、明细原理解析

### 1. IBGP 与 EBGP 的区别

| 对比项 | EBGP | IBGP |
|---|---|---|
| 邻居所在位置 | 不同 AS | 同一个 AS |
| 报文默认 TTL | 1，只能直连；非直连要配 peer ebgp-max-hop | 较大值，可经 IGP 多跳到达，通常用 LoopBack 建邻居 |
| 通告时下一跳 | 默认改为本端地址 | 默认不变，必要时配 peer next-hop-local |
| AS_Path | 通告时在前面加上本 AS 号 | 不变 |
| 水平分割 | 不涉及 | 从 IBGP 学到的路由不再发给其他 IBGP 邻居 |
| Local_Pref | 不会传给 EBGP 邻居 | 在 AS 内传递 |
| 防环依据 | 收到的 AS_Path 中含有本 AS 号就丢弃 | 靠水平分割和全互联；RR 用 Originator_ID、Cluster_List |

要点：EBGP 邻居通常用直连接口建立；IBGP 邻居通常用 LoopBack 接口建立，并配 peer connect-interface，这样某条链路故障时，会话仍可经其他路径保持。

### 2. 路径属性分类

| 类别 | 含义 | 典型属性 |
|---|---|---|
| 公认必遵 | 所有 BGP 路由器必须识别，且 Update 必须携带 | Origin、AS_Path、Next_Hop |
| 公认任意 | 必须识别，但不一定携带 | Local_Pref、Atomic_Aggregate |
| 可选过渡 | 不识别也会传下去 | Community、Aggregator |
| 可选非过渡 | 不识别就丢弃，不传 | MED、Originator_ID、Cluster_List |

- **Origin**：路由的来源。network 发布的是 IGP（显示 i），import-route 引入的是 Incomplete（显示 ?）。
- **AS_Path**：路由经过的 AS 序列，越短越优，同时用于防环。聚合时若带 as-set，会出现无序的 AS_SET，且无论 AS_SET 中包含多少个 AS，长度只算 1。
- **Next_Hop**：必须可达，否则这条路由不能被优选。
- **Local_Pref**：缺省 100，越大越优，只在 AS 内传递。
- **MED**：越小越优，缺省值 0，默认只比较来自同一邻居 AS 的路由；MED 进入本 AS 后不会再传给第三个 AS。
- **Community**：常见公认团体有 No_Export（不出本 AS，有联盟时不出联盟）、No_Advertise（不通告给任何邻居）、No_Export_Subconfed（不出本子 AS）。团体属性默认不发送，需要配置 peer advertise-community。

### 3. 选路规则顺序（华为 VRP 常见表述）

| 顺序 | 比较项 | 谁优先 |
|---|---|---|
| 1 | 首选值 PrefVal（华为私有，本地有效） | 大者优 |
| 2 | Local_Pref | 大者优 |
| 3 | 本地手工聚合 > 自动聚合 > network > import-route > 其他邻居学来的 | 本地发起者优先 |
| 4 | AS_Path 长度 | 短者优 |
| 5 | Origin | IGP > EGP > Incomplete |
| 6 | MED | 小者优 |
| 7 | EBGP 与 IBGP | EBGP 优于 IBGP |
| 8 | 到下一跳的 IGP 开销 | 小者优 |
| 9 | Cluster_List 长度 | 短者优 |
| 10 | Router ID（或 Originator_ID） | 小者优 |
| 11 | 邻居 IP 地址 | 小者优 |

记忆口诀里的重点是：Local_Pref 在 AS_Path 之前；MED 比 Origin 还靠后；Router ID 是几乎最后的决胜条件。

### 4. 路由反射器 RR

IBGP 全互联会话数是 n(n-1)/2，规模大时无法接受。RR 是解决办法：

- **角色**：RR、客户机（Client）、非客户机（Non-Client）。RR 与其客户机组成集群。
- **反射规则**：

| 路由学自 | RR 把它发给 |
|---|---|
| EBGP 邻居 | 所有客户机和所有非客户机 |
| 客户机 | 其他所有客户机和所有非客户机 |
| 非客户机 | 只发给客户机 |

- **非客户机之间**仍然需要全互联；客户机之间默认可以不建立邻居（RR 会在客户机之间反射）。
- **防环**：
  - Originator_ID：RR 反射路由时添加，值为路由在本 AS 内的发起者 Router ID；收到 Originator_ID 是自己 Router ID 的路由，丢弃。
  - Cluster_List：每经过一个集群的 RR，就把 Cluster_ID 加入列表；收到的路由 Cluster_List 里含本集群的 Cluster_ID，丢弃。
  - 两者都是可选非过渡属性，不会传出本 AS。
- **Cluster_ID**：默认是 RR 的 Router ID；同一集群有多台 RR 时，应配成相同值。

### 5. 联盟 Confederation

- 把 AS 拆成多个子 AS，子 AS 内部走 IBGP（需全互联或再配 RR），子 AS 之间走联盟 EBGP。
- 对外用 confederation id 表示整个联盟的 AS 号，外部看不到子 AS 号。
- 联盟内部 AS_Path 中使用 AS_CONFED_SEQUENCE 记录子 AS 号，防止子 AS 间环路；子 AS 间传递路由时保持 Next_Hop、MED、Local_Pref 不变。
- 对比：RR 是在一个 AS 内“减邻居”，联盟是“拆 AS”；RR 配置简单，联盟迁移复杂但更灵活。

### 6. BGP 状态机、报文与定时器

| 状态 | 含义 |
|---|---|
| Idle | 初始状态，等待启动，尝试发起 TCP 连接前的状态。 |
| Connect | 正在等待 TCP 连接完成。 |
| Active | TCP 连接未能成功，正在重试。 |
| OpenSent | TCP 连接已成功，已发送 Open，等待对方 Open。 |
| OpenConfirm | 已收到对方 Open 并协商成功，等待 Keepalive。 |
| Established | 邻居关系建立，可以交换 Update。 |

| 报文 | 作用 |
|---|---|
| Open | 建立邻居：协商版本、AS 号、Holdtime、Router ID。 |
| Update | 通告可达路由、撤销不可达路由，携带路径属性。 |
| Keepalive | 只有报文头，周期发送，保持邻居关系。 |
| Notification | 报告错误，发送后关闭连接。 |

- 协商后的 Holdtime 取双方较小值，Keepalive 通常是 Holdtime 的三分之一。在 Holdtime 内没有收到对方的 Keepalive 或 Update，就认为邻居失效。
- 默认 Keepalive 60 秒、Holdtime 180 秒。

### 7. 路由发布：network、import-route、aggregate

- **network**：把本地 IP 路由表中**前缀与掩码都完全一致**的路由发布到 BGP，Origin 为 IGP。
- **import-route**：把其他协议的路由（direct、static、ospf、isis、rip 等）引入 BGP，Origin 为 Incomplete。
- **aggregate**：手工聚合，BGP 表中需有落在范围内的明细路由。
  - 不带参数：汇总和明细都发。
  - detail-suppressed：只发汇总，抑制明细。
  - as-set：汇总路由携带明细路由的 AS 集合，保留路径信息，帮助防环。

### 8. BGP 与 IGP 的同步和重分布

- **同步（Synchronization）的意图**：IBGP 学到一条路由，只有 IGP 里也有这条路由，才能优选和通告，目的是避免 AS 内部中转路由器不知道该路由而形成黑洞。现网通常用全互联 IBGP 或 RR，让所有路由器都运行 BGP，从而无需同步。
- **BGP 引入 IGP**：IGP 里 import-route bgp，把 BGP 路由引入 IGP。不建议把整张互联网路由表引入 IGP；一般只在 IGP 里引入默认路由或少量路由。
- **IGP 引入 BGP**：用 network 精确发布，或 import-route 引入；引入范围大时，建议配合路由策略过滤。
- BGP 路由优先级：华为设备上 EBGP 与 IBGP 路由的协议优先级默认都是 255，IGP 的 OSPF 为 10，RIP 为 100，静态为 60，直连为 0。因此同一前缀 IGP 和 BGP 路由并存时，通常用的是 IGP 路由。

## 四、华为 VRP 配置与 display 速查

### 1. 基本配置：EBGP 与 IBGP

```
[R1] bgp 100
[R1-bgp] router-id 1.1.1.1
[R1-bgp] peer 10.1.1.2 as-number 200            // EBGP 邻居，直连接口
[R1-bgp] peer 2.2.2.2 as-number 100             // IBGP 邻居
[R1-bgp] peer 2.2.2.2 connect-interface LoopBack0
[R1-bgp] network 10.1.1.0 24                    // 精确匹配路由表中的路由
[R1-bgp] import-route direct
```

### 2. 非直连 EBGP 与下一跳

```
[R1-bgp] peer 3.3.3.3 as-number 200
[R1-bgp] peer 3.3.3.3 connect-interface LoopBack0
[R1-bgp] peer 3.3.3.3 ebgp-max-hop 2            // 放宽 TTL
[R1-bgp] peer 2.2.2.2 next-hop-local            // 给 IBGP 邻居通告时把下一跳改成自己
```

### 3. 路由反射器与联盟

```
[RR-bgp] peer 2.2.2.2 reflect-client            // 指定客户机
[RR-bgp] reflector cluster-id 1                 // 手工指定 Cluster_ID

[R1] bgp 65001                                  // 子 AS 号
[R1-bgp] confederation id 100                   // 联盟对外的 AS 号
[R1-bgp] confederation peer-as 65002            // 联盟内其他子 AS
```

### 4. 团体、聚合与定时器

```
[R1-bgp] peer 10.1.1.2 advertise-community
[R1-bgp] aggregate 10.1.0.0 16 detail-suppressed
[R1-bgp] aggregate 10.1.0.0 16 as-set
[R1-bgp] peer 10.1.1.2 timer keepalive 30 hold 90
```

### 5. 查看与排错

```
<R1> display bgp peer                           // 邻居、状态、收到前缀数
<R1> display bgp routing-table                  // BGP 路由表
<R1> display bgp routing-table 10.1.1.0 24      // 某条路由的详细属性
<R1> display ip routing-table protocol bgp
<R1> reset bgp all                              // 复位邻居（会引起会话重建）
```

- display bgp peer 中，State 为 Established 才算邻居正常；Active 一般说明 TCP 连接没建成，要检查路由可达、TTL、AS 号、地址和 connect-interface。
- 路由表中 Origin 的显示：i 表示 IGP，e 表示 EGP，? 表示 Incomplete。

## 五、考场高频坑点与真题错法对照

| 常见错法 | 正确说法 |
|---|---|
| BGP 基于 UDP 或直接承载在 IP 上 | BGP 基于 TCP 179 |
| Keepalive 180 秒、Holdtime 60 秒 | Keepalive 60 秒、Holdtime 180 秒 |
| IBGP 学到的路由会转给其他 IBGP 邻居 | 水平分割，不会；解决靠全互联、RR、联盟 |
| 通告给 IBGP 时下一跳默认改成自己 | 默认不改，要配 next-hop-local |
| EBGP 默认可以跨多跳 | 默认 TTL 为 1，非直连要 ebgp-max-hop |
| MED 越大越优 | MED 越小越优 |
| Local_Pref 会传给其他 AS | 只在 AS 内传递 |
| Local_Pref 比 AS_Path 靠后 | Local_Pref 在 AS_Path 之前 |
| Origin 优先级 Incomplete > IGP | IGP > EGP > Incomplete |
| RR 把非客户机路由也反射给其他非客户机 | 非客户机的路由只发给客户机 |
| Cluster_List 能传出 AS | Originator_ID、Cluster_List 都是可选非过渡属性，只在本 AS 内有效 |
| 联盟对外暴露子 AS 号 | 外部只看到联盟 ID 对应的 AS 号 |
| network 能发布更大范围路由里的子网 | network 必须与路由表中的前缀、掩码精确匹配 |
| import-route 的 Origin 是 IGP | import-route 是 Incomplete，network 才是 IGP |
| 邻居处于 Active 说明已收到对方 Open | Active 表示 TCP 连接还没建成 |
| 联盟内子 AS 之间不能建 EBGP | 子 AS 间就是联盟 EBGP |
| 配置 aggregate 后明细自动消失 | 需要 detail-suppressed 才会抑制明细 |

做题技巧：见到“下列说法错误的是”，先逐项判断是否把 IBGP/EBGP 的下一跳、TTL、水平分割、Local_Pref 范围这些细节搞反。

## 六、考点速记清单

1. BGP-4 是路径矢量协议，运行在 TCP 179，邻居手工配置。
2. 四种报文：Open、Update、Keepalive、Notification。
3. 六种状态：Idle、Connect、Active、OpenSent、OpenConfirm、Established，只有 Established 能交换路由。
4. 默认 Keepalive 60 秒，Holdtime 180 秒；协商 Hold 取较小值。
5. EBGP 的 TTL 默认为 1；IBGP 通常用 LoopBack 建邻居。
6. 通告给 EBGP 邻居下一跳改为自己，给 IBGP 邻居默认不变。
7. IBGP 水平分割；n 台全互联需要 n(n-1)/2 条会话。
8. 路径属性四类：公认必遵、公认任意、可选过渡、可选非过渡。
9. 选路：PrefVal → Local_Pref → 本地发起 → AS_Path 短 → Origin 小 → MED 小 → EBGP > IBGP → IGP 开销 → Cluster_List → Router ID。
10. Origin：network 是 i，import-route 是 ?。
11. RR：客户机路由发给所有，非客户机路由只发客户机，EBGP 路由发给所有。
12. RR 防环：Originator_ID 与 Cluster_List；Cluster_ID 默认取 RR 的 Router ID。
13. 联盟：confederation id、confederation peer-as；AS_Path 使用 AS_CONFED_SEQUENCE。
14. 团体：No_Export、No_Advertise、No_Export_Subconfed；需 advertise-community。
15. 聚合：aggregate 配 detail-suppressed 与 as-set，需要有明细路由。
16. 同步的作用是避免黑洞，现网通过全互联或 RR 让中转设备都有 BGP 路由。

### 补充：四个典型场景推演（帮助把规则串起来）

**场景一：为什么 R3 学不到路由？** AS 100 内 R1-R2、R2-R3 两条 IBGP，R1 从 EBGP 学到外部路由。R2 从 IBGP 邻居 R1 学到这条路由，按水平分割不能再发给 IBGP 邻居 R3，所以 R3 的 BGP 表里没有它。处理办法有三种：让 R1、R3 也建立 IBGP 形成全互联；把 R2 配成路由反射器、R1 和 R3 配成客户机；或者把 AS 拆成联盟。考试里常问“最可能的原因”，答案就是水平分割，而不是下一跳不可达，因为下一跳不可达的路由在本机 BGP 表中存在但不能被优选，既不下发到 IP 路由表，也不会再通告给邻居；而本场景 R2 已有可达下一跳并优选了路由，所以根因是水平分割。

**场景二：路由在表里但不能用。** R2 从 R1 收到外部路由，下一跳仍是外部邻居的地址 10.1.1.2，而 R2 的 IGP 里没有到 10.1.1.2 的路由。此时这条路由在 BGP 表中存在，但没有被优选，也不会下发到 IP 路由表。常见修法是在 R1 上对 IBGP 邻居配 peer next-hop-local，把下一跳改成 R1 自己的 LoopBack 地址，而该地址是 IGP 可达的；另一种修法是把 R1 与外部邻居之间的互联网段也引入 IGP。

**场景三：入口与出口的控制。** 想控制本 AS 内部流量“从哪个出口出去”，用 Local_Pref：在入方向给某个出口学来的路由设置更大的 Local_Pref，AS 内所有 IBGP 路由器都会倾向这个出口。想影响邻居 AS 的流量“从哪个入口进来”，用 MED：在出方向给较好的入口设置较小的 MED。想更粗略地影响，则用 AS_Path 预追加，也就是故意让某条路径看起来更长，使它不被优选。记忆方法：Local_Pref 管出站，在 AS 内部生效，越大越好；MED 管入站，向邻居建议，越小越好。

**场景四：同一集群里两台 RR。** 为了可靠性，一个集群配两台 RR，客户机与两台 RR 都建立 IBGP。如果两台 RR 的 Cluster_ID 相同，一台 RR 反射出来的路由到了另一台时，Cluster_List 里已有自己的 Cluster_ID，会被丢弃，既防环也不会重复；两台 RR 仍各自直接从客户机收到路由，任何一台故障时另一台依然能继续反射。因此同一集群多 RR 应使用相同的 Cluster_ID，而 Cluster_ID 默认取各自的 Router ID，需要手工用 reflector cluster-id 统一。

**小结：选路的三个层次。** 第一层是“能不能用”：下一跳必须可达，路由不能被过滤，AS_Path 里不能含有本 AS 号。第二层是“策略偏好”：PrefVal、Local_Pref、AS_Path、MED 这些管理员可以人为调整的属性。第三层是“自然决胜”：EBGP 优于 IBGP、IGP 开销、Cluster_List、Router ID、邻居地址。做选路题时按这三层顺序判断，基本不会错。

**补充记忆：邻居建立失败的排查顺序。** 邻居长期停在 Active 或 Connect，先检查三层可达：两端的更新源地址能否互相 ping 通；EBGP 是否直连，非直连是否配置了 ebgp-max-hop；本端 peer 命令里的对端 AS 号与对端实际 AS 号是否一致。其次检查 connect-interface：一端用 LoopBack 作为更新源，另一端 peer 配置的目的地址必须正好是这个 LoopBack 地址，否则对端不会接受该 TCP 连接，会话会停在 Active/Connect。最后检查中间是否有访问控制列表或防火墙挡住了 TCP 179。若状态在 OpenSent 与 Idle 之间反复变化，多半是 Open 报文参数不匹配（如 AS 号错误、Router ID 冲突）而收到了 Notification。Router ID 冲突是 IBGP 和 EBGP 都会遇到的常见故障，因此建议手工配置 router-id，不要依赖自动选举。
