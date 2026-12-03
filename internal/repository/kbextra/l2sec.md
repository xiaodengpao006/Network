id: kb-extra-l2sec
title: 二层安全：DHCP Snooping、DAI、IPSG、端口安全、风暴抑制与 STP 防护
category: 路由与交换技术
difficulty: 核心必考
description: 梳理交换机二层安全的全套手段：DHCP Snooping、DAI、IPSG、端口隔离、端口安全、MAC 漂移、风暴抑制、802.1X 与 STP 四大防护，以及 ARP/DHCP 攻击原理。
key_formula: 口诀“Snooping 建表，DAI 管 ARP，IPSG 管 IP”；端口安全默认动作 restrict、默认最大 MAC 数 1；风暴抑制百分比阈值 = 接口带宽 × 百分比。
related_domain: 路由与交换技术
---

# 二层安全：把攻击挡在接入交换机上

园区网里，大量攻击都发生在二层：伪造 DHCP 服务器、ARP 欺骗、仿冒 IP、私接交换机、广播风暴。这些攻击发生时，三层设备根本看不到，只能靠接入交换机自己防。软考中，这个主题常以“概念选择”“配置读图”“哪个说法错误”三种形式出现。

## 一、先扫盲：陌生单词与黑话词典

| 词 | 白话解释 |
|---|---|
| Snooping（窥探） | 交换机偷看经过的 DHCP 报文，记下“谁在哪个口拿了哪个 IP” |
| 信任接口 / 非信任接口 | 信任口允许收服务器的应答；非信任口收到服务器应答会丢弃 |
| 绑定表（Binding Table） | 记录客户端 MAC、IP、VLAN、接口、租约的表，DAI 和 IPSG 都拿它当标准答案 |
| Option 82 | 中继代理信息选项，由接入设备插入，告诉服务器客户端在哪个位置，常含 Circuit ID 和 Remote ID |
| DAI | Dynamic ARP Inspection，动态 ARP 检测，查 ARP 报文是不是和绑定表一致 |
| IPSG | IP Source Guard，源地址防护，查 IP 报文的源 IP/MAC/接口是不是和绑定表一致 |
| 端口隔离 | 同一隔离组内的接口二层互不相通 |
| 端口安全 | 限制接口能学多少个 MAC、哪些 MAC，违规就按动作处理 |
| 粘性 MAC（sticky） | 学到后写进配置、不老化、保存后重启还在的安全 MAC |
| MAC 漂移（flapping） | 同一个 MAC 在不同接口之间来回出现，多半是环路或仿冒 |
| 风暴抑制 | 限制广播、组播、未知单播的速率，防止泛洪占满带宽 |
| 802.1X | 基于端口的接入认证，用户先认证，端口才放行业务流量 |
| BPDU | STP 的协议报文，桥之间靠它选根、维护拓扑 |
| 边缘端口 | 只接终端的接口，不参与拓扑变化，可以直接进入转发 |
| 饿死攻击 | 伪造大量客户端 MAC 去申请地址，把地址池耗光 |

## 二、大白话与顺口口诀

**DHCP Snooping：** 口接服务器要信任，口接用户不信任；信任口里 Offer 过，非信任口 Offer 丢；Snooping 一边偷看一边建表，后面的 DAI、IPSG 都靠这张表。

**三兄弟分工：**

- DHCP Snooping 管“谁是合法的服务器、谁拿了哪个地址”。
- DAI 管“ARP 报文说的和表里一致吗”。
- IPSG 管“IP 报文的源地址和表里一致吗”。

**端口安全三个动作：** protect 丢包不吭声，restrict 丢包还告警（默认），shutdown 直接关口。

**STP 四防护：** 边缘口怕 BPDU，用 BPDU 保护；指定口怕被抢根，用根保护；根口和 Alternate 口怕 BPDU 丢失，用环路保护；终端口配边缘端口，省掉等待时间。

**风暴抑制：** 广播、组播、未知单播，超过阈值就丢。百分比阈值就是带宽乘百分比：千兆口 5% 是 50 Mbit/s。

## 三、明细原理解析

### 1. 攻击原理

**DHCP 仿冒服务器攻击：** 攻击者在网内私接路由器或运行 DHCP 服务软件，抢先给客户端回 Offer。客户端先收到谁的 Offer 就用谁的，于是拿到错误的网关、DNS，流量被劫持或断网。

**DHCP 饿死攻击：** 攻击者伪造大量不同的客户端 MAC，不断发 Discover，把地址池耗光，合法用户拿不到地址。

**ARP 欺骗：** ARP 没有认证。攻击者向受害主机发伪造的 ARP 应答，例如宣称“网关 IP 对应我的 MAC”，受害主机会直接更新缓存，随后发给网关的流量先到攻击者。攻击者转发则形成中间人，不转发则造成断网。

**MAC 泛洪：** 攻击者伪造大量源 MAC，塞满交换机 MAC 表，之后未知单播都被泛洪，攻击者就能嗅探。端口安全限制接口学习的 MAC 数量，可以缓解。

### 2. DHCP Snooping

| 项目 | 说明 |
|---|---|
| 作用 | 防仿冒服务器；建立绑定表；限制 DHCP 报文速率；可插入 Option 82 |
| 信任接口 | 接合法服务器或上行方向的接口，允许转发服务器应答（Offer/ACK/NAK） |
| 非信任接口 | 接用户的接口，收到服务器类应答报文丢弃 |
| 绑定表字段 | 客户端 MAC、IP、VLAN、接入接口、租约 |
| 表项老化 | 租约到期或客户端释放后删除 |
| 防饿死 | 检查 DHCP 报文中 CHADDR 与帧源 MAC 是否一致；限制接口最大用户数；限制 DHCP 报文速率 |

要点：Snooping 本身不分配地址，它只是个“过滤和记账”的角色。只开启 Snooping 而没有把服务器所在接口配置为信任，就会出现“用户一直拿不到地址”的现象，这是考试常见的配置读图题。

### 3. Option 82

- 由中继代理或开启插入功能的 Snooping 交换机在转发客户端请求时插入，不是客户端自己填写。
- 常见子选项：Circuit ID（接入的电路或端口标识）、Remote ID（远端设备标识）。
- 服务器可据此按位置分配地址、限制每个位置的地址数量，便于审计。

### 4. DAI 与 IPSG

| 对比 | DAI | IPSG |
|---|---|---|
| 检查对象 | ARP 报文 | IP 报文 |
| 防御 | ARP 欺骗、仿冒网关 | 源 IP 欺骗、手工改 IP 蹭网 |
| 依据 | 绑定表（动态或静态） | 绑定表（动态或静态） |
| 不匹配时 | 丢弃 ARP 报文 | 丢弃 IP 报文 |
| 静态用户 | 需要配静态绑定 | 需要配静态绑定 |

要点：手工设置 IP 的服务器、打印机等设备没有 DHCP 过程，绑定表中没有它们，启用 DAI 或 IPSG 后必须手工添加静态绑定，否则会被误杀。

### 5. 端口隔离

- 同一隔离组内的接口之间二层不通，即使在同一个 VLAN 里。
- 不同隔离组的接口之间、未加入隔离组的接口与隔离组接口之间，不受隔离限制。
- 典型场景：宿舍、酒店、办公室同 VLAN 下，终端之间不需要互访，只访问上行网关。

### 6. 端口安全

| 项目 | 说明 |
|---|---|
| 最大安全 MAC 数 | 开启后默认值为 1 |
| 安全动态 MAC | 学到的合法 MAC，重启后丢失 |
| 粘性 MAC | 会以配置形式保存，不老化，保存配置后重启仍在 |
| 静态安全 MAC | 手工配置 |
| 违规 | 出现了超出数量的新 MAC，或不在允许范围内的 MAC |

违规动作：

| 动作 | 报文 | 告警 | 接口 |
|---|---|---|---|
| protect | 丢弃 | 不告警 | 保持 up |
| restrict（默认） | 丢弃 | 告警 | 保持 up |
| shutdown | 丢弃 | 告警 | 置为 error-down，需恢复 |

### 7. MAC 地址漂移与防止

- 现象：日志提示同一个 MAC 在两个接口间来回学习。
- 常见原因：二层环路、同一 MAC 同时出现在两处（仿冒、网卡绑定配置不当、冗余链路接错）。
- 处理思路：先排查环路，再按需要采取漂移检测、接口 MAC 学习优先级等手段；具体命令以设备版本为准。

### 8. 风暴抑制

- 对象：广播、组播、未知单播。
- 方式：按带宽百分比、按每秒包数或按比特速率设置阈值，超过阈值就丢弃或按配置动作处理。
- 计算：阈值百分比 × 接口带宽。千兆口 5% 就是 50 Mbit/s，百兆口 10% 就是 10 Mbit/s。
- 局限：风暴抑制只是止血，根源通常是环路，需要用 STP 等手段解决。

### 9. 802.1X 简述

- 三个角色：客户端（申请者）、接入设备（认证者）、认证服务器（通常是 RADIUS）。
- 基于端口：认证通过前受控端口关闭，只放行 EAPOL 报文，通过后才放行业务流量。
- 客户端与接入设备之间使用 EAPOL，接入设备与服务器之间通常转封装为 RADIUS。
- 工作在二层，不依赖 IP。

### 10. STP 防护

| 功能 | 配置在哪里 | 防什么 | 触发后 |
|---|---|---|---|
| 边缘端口 | 接终端的接口 | 减少终端上线等待，避免终端接口引起拓扑变化 | 直接转发 |
| BPDU 保护 | 全局开启，作用于边缘端口 | 有人私接交换机或发送伪造 BPDU | 边缘端口收到 BPDU 就被关闭（error-down） |
| 根保护 | 指定端口 | 下游设备发更优 BPDU 抢占根桥 | 端口进入 Discarding，一段时间不再收到更优 BPDU 后恢复 |
| 环路保护 | 根端口、Alternate 端口 | 链路拥塞或单向故障导致 BPDU 收不到，阻塞端口错误转发 | 端口保持阻塞，不进入转发 |

## 四、华为 VRP 配置与 display 速查

下面的命令以常见 S 系列交换机为例，不同型号、版本的参数略有差异，实际以设备手册为准。

```text
# DHCP Snooping
[SW] dhcp enable
[SW] dhcp snooping enable
[SW] vlan 10
[SW-vlan10] dhcp snooping enable
[SW] interface GigabitEthernet0/0/1
[SW-GigabitEthernet0/0/1] dhcp snooping trusted          # 接合法服务器的口
[SW] display dhcp snooping user-bind all                  # 查看绑定表
```

```text
# DAI 和 IPSG
[SW] interface GigabitEthernet0/0/2
[SW-GigabitEthernet0/0/2] arp anti-attack check user-bind enable     # DAI
[SW-GigabitEthernet0/0/2] ip source check user-bind enable           # IPSG
[SW] user-bind static ip-address 10.1.1.10 mac-address 0001-0001-0001   # 静态绑定
```

```text
# 端口隔离
[SW] interface GigabitEthernet0/0/3
[SW-GigabitEthernet0/0/3] port-isolate enable group 1
[SW] display port-isolate group all
```

```text
# 端口安全
[SW] interface GigabitEthernet0/0/4
[SW-GigabitEthernet0/0/4] port-security enable
[SW-GigabitEthernet0/0/4] port-security max-mac-num 2
[SW-GigabitEthernet0/0/4] port-security mac-address sticky
[SW-GigabitEthernet0/0/4] port-security protect-action protect       # 默认是 restrict
[SW] display mac-address sticky
```

```text
# STP 防护
[SW] stp bpdu-protection                                 # 全局开启 BPDU 保护
[SW] interface GigabitEthernet0/0/5
[SW-GigabitEthernet0/0/5] stp edged-port enable          # 边缘端口
[SW] interface GigabitEthernet0/0/6
[SW-GigabitEthernet0/0/6] stp root-protection            # 指定端口
[SW] interface GigabitEthernet0/0/7
[SW-GigabitEthernet0/0/7] stp loop-protection            # 根端口或 Alternate 端口
```

## 五、考场高频坑点与真题错法对照

| 常见错法 | 正确认识 |
|---|---|
| 用 IPSG 防仿冒 DHCP 服务器 | 应使用 DHCP Snooping 的信任接口，IPSG 管源 IP 欺骗 |
| 把用户口配置成信任接口 | 信任接口只给服务器或上行方向，用户口必须非信任 |
| 只开启 Snooping 不配置信任口 | 用户收不到 Offer，一直获取不到地址 |
| 认为 DAI 检查 IP 报文 | DAI 检查 ARP，IPSG 检查 IP |
| 认为绑定表包含服务器 MAC | 绑定表记录客户端信息 |
| 认为 Option 82 由客户端填写 | 由接入设备插入 |
| 认为 restrict 会关闭接口 | restrict 丢包并告警，接口仍是 up，关口的是 shutdown |
| 认为 protect 会告警 | protect 不告警 |
| 以为粘性 MAC 重启后丢失 | 保存配置后仍在，安全动态 MAC 才会丢失 |
| 以为不同隔离组之间也不通 | 隔离只发生在同组内部 |
| 以为风暴抑制能解决环路 | 它只限速，环路要靠 STP 等处理 |
| 混淆根保护与环路保护的位置 | 根保护在指定端口，环路保护在根端口或 Alternate 端口 |
| 以为 BPDU 保护作用于所有接口 | 它针对边缘端口，收到 BPDU 就关闭 |
| 手工 IP 设备启用 IPSG 后断网 | 需要添加静态绑定 |

## 六、考点速记清单

1. 仿冒 DHCP 服务器靠 DHCP Snooping 信任接口防御；非信任接口上的 Offer/ACK 被丢弃。
2. 绑定表字段：MAC、IP、VLAN、接口、租约。
3. DAI 防 ARP 欺骗，IPSG 防源地址欺骗，二者都依赖绑定表。
4. Option 82 由接入设备插入，含 Circuit ID 和 Remote ID。
5. 饿死攻击：检查 CHADDR、限制用户数、限速。
6. 手工 IP 设备需要静态绑定。
7. 端口隔离：同组不通，不同组、未入组可通。
8. 端口安全：默认最大 MAC 数 1，默认动作 restrict。
9. protect 不告警，restrict 告警，shutdown 关口。
10. 粘性 MAC 不老化，保存后重启仍在。
11. MAC 漂移多为环路或仿冒，先查环路。
12. 风暴抑制对象：广播、组播、未知单播；阈值 = 带宽 × 百分比。
13. 802.1X：基于端口，EAPOL，RADIUS，认证前只放行 EAPOL。
14. 边缘端口接终端；BPDU 保护使边缘端口收到 BPDU 后被关闭。
15. 根保护在指定端口，环路保护在根端口或 Alternate 端口。

## 附：三个典型场景串讲

**场景一：新员工带了一台家用路由器接入办公网。** 路由器的 LAN 口开启了 DHCP 服务，抢先给周围电脑回复 Offer，电脑拿到错误的网关。接入交换机上若已经开启 DHCP Snooping，并且只有上行口配置为信任，这台路由器所在的接口是非信任口，它发出的 Offer 到达交换机就被丢弃，办公网不会受影响。如果路由器还会发出 BPDU，而该接口是边缘端口并开启了 BPDU 保护，接口会被关闭，同时产生告警，管理员可以顺着告警找到违规设备。

**场景二：同学在宿舍里运行 ARP 欺骗工具。** 他向同网段主机宣称“网关的 MAC 是我的”。若接入交换机在接口上启用了 DAI，交换机会把这条 ARP 报文的源 IP、源 MAC 与绑定表对照，发现这个 IP 在绑定表里对应的是另一个 MAC、另一个接口，于是丢弃该报文。若他进一步把自己的 IP 手工改成别人的 IP 发送数据，启用 IPSG 的接口会因为匹配不到绑定表项而丢弃这些 IP 报文。

**场景三：机房里有人误接网线形成环路。** 环路出现后，广播在两台交换机之间不停转发，带宽迅速耗尽，日志里出现 MAC 地址漂移告警。风暴抑制可以把广播、组播和未知单播限制在阈值以内，为故障定位争取时间，但治本要靠 STP 阻塞冗余链路。接终端的接口配置为边缘端口并开启 BPDU 保护，能阻止私接交换机引入环路；在指定端口开启根保护，能避免下游设备抢占根桥；在根端口和 Alternate 端口开启环路保护，能避免因为 BPDU 丢失而错误转发。

**做题时的思路：** 先判断题目描述的是“谁在冒充谁”。冒充服务器，选 DHCP Snooping 信任接口；冒充网关的 ARP，选 DAI；冒充 IP 的数据报文，选 IPSG；接口上出现太多 MAC，选端口安全；广播太多，选风暴抑制；私接交换机，选边缘端口加 BPDU 保护。再看配置读图题里缺了哪一步，常见缺漏包括：没有配置信任接口、没有全局开启功能、没有添加静态绑定、没有给边缘端口开启保护。

**再补一个对比记忆：** 端口隔离与 VLAN 都能把终端分开，但手段不同。VLAN 是把广播域切开，不同 VLAN 之间要经过三层设备才能通信；端口隔离是在同一个 VLAN 内部再加一道二层限制，不需要多划地址段，也不消耗 VLAN 资源。端口安全限制的是“接口上允许出现哪些 MAC、最多几个”，端口隔离限制的是“接口之间能不能互访”，两者一个管来源，一个管去向，不要混淆。

**关于告警与恢复：** shutdown 动作把接口置为 error-down 之后，需要管理员手工执行 shutdown 再 undo shutdown，或者预先配置自动恢复时间，接口才会重新启用。BPDU 保护触发后的处理方式相同。排查时先看日志里的告警信息，确认是哪个接口、因为什么原因被关闭，再去现场查找私接设备或异常终端，不要一上来就盲目恢复接口。
