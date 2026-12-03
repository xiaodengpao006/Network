id: kb-extra-ch7-servers
title: 网络操作系统与应用服务器（Linux 运维、DNS/DHCP/Apache、Windows Server、FTP）
category: 协议与网络服务
difficulty: 核心必考
description: 覆盖第 7 章高频考点：Linux 权限与 chmod/umask 计算、网络查询命令、systemctl、iptables 与 firewalld，BIND/DHCP/Apache 配置，Windows Server 的 AD、GPO 与 DNS/DHCP/IIS 角色，FTP 主动被动模式与 SFTP/FTPS，以及国产操作系统的管理思路。
key_formula: 文件默认权限 = 666（文件）或 777（目录）去掉 umask 中的位；r=4、w=2、x=1；FTP 控制连接 21，主动模式数据连接源端口 20，被动模式数据连接用服务器随机高端口
related_domain: 计算机网络基础
---

# 网络操作系统与应用服务器

## 一、先扫盲：陌生单词与黑话词典

| 词 | 白话解释 |
|---|---|
| 属主 / 属组 / 其他人 | 文件权限分三类人：文件所有者（user）、所属组（group）、其余所有人（other） |
| rwx | r 读、w 写、x 执行；对目录来说，x 是「能不能进入这个目录」 |
| umask | 权限掩码，决定新建文件和目录默认「少给哪些权限」 |
| 链（chain） | iptables 里一串规则的队列，常见 INPUT、OUTPUT、FORWARD、PREROUTING、POSTROUTING |
| 表（table） | 规则按用途分的大类，常考 filter（过滤）和 nat（地址转换） |
| 策略（policy） | 一条链里所有规则都没命中时的默认动作 |
| 区域（zone） | firewalld 对网络信任级别的分档，如 public、trusted、drop、block |
| 单元（unit） | systemd 管理的对象，服务单元以 `.service` 结尾 |
| 区域文件（zone file） | BIND 里保存某个域名全部记录的文本文件 |
| 资源记录（RR） | DNS 里的一行数据，如 A、AAAA、PTR、CNAME、MX、NS、SOA |
| 权威服务器 | 对某个域有最终说了算的 DNS 服务器 |
| 虚拟主机 | 一台 Apache 同时对外提供多个网站 |
| AD | 活动目录，Windows 域环境保存用户、计算机、组等对象的目录服务 |
| 域控制器（DC） | 保存 AD 数据库并负责验证登录的服务器 |
| GPO | 组策略对象，把一批设置统一下发给域内的用户或计算机 |
| IIS | Windows 自带的 Web 服务器角色 |
| `PASV` | FTP 客户端请求被动模式的命令 |
| SFTP / FTPS | SFTP 跑在 SSH 上；FTPS 是 FTP 加上 SSL/TLS |
| UOS / 麒麟 | 国产操作系统，基于 Linux 内核 |

## 二、大白话与顺口口诀

大白话：Linux 就像一栋有门禁的大楼。每个文件是一间房，门上写着「房主、同组的人、路人」各自能不能读、写、进。umask 是装修队长，新房交付时先把某些权限「抠掉」。防火墙像门口保安，iptables 是一本从上往下翻的规则册，翻到第一条符合的就照办，翻完都不符合就按册首写的「默认策略」办。

DNS 是电话簿：正向查「名字找号码」，反向查「号码找名字」。DHCP 是前台发房卡：自动给来访者发 IP、网关和 DNS。Apache 是一个接待员，同一栋楼里可以按「来访者喊的店名」把人领到不同店铺。

Windows 域像公司统一门禁：域控制器管所有账号，组策略像公司统一制度，一次下发到所有人。FTP 就像两条通道：一条聊天（控制），一条搬货（数据）；主动模式是仓库反过来来找你送，被动模式是你自己去仓库指定的窗口取。

口诀：

- 权限数字：读四写二执行一，三类人各加一次。
- 文件默认六六六，目录默认七七七，减去 umask 各位的位。
- iptables：从上往下匹配，命中即走；都没命中，看链上默认策略。
- 地址转换看表：出去改源在 POSTROUTING，进来改目的在 PREROUTING。
- enable 管开机，start 管现在，要两全就加 `--now`。
- 正向 A 找 IP，反向 PTR 找名字，别名 CNAME，邮件 MX，权威 NS，起点 SOA。
- MX 的数字，越小越先。
- 域名倒着写，加上 `in-addr.arpa`，就是反向区域名。
- FTP 控制二十一；主动模式数据从二十出；被动模式端口随机，客户端两条都主动。
- SFTP 走 SSH 二十二；FTPS 是 FTP 套上 TLS。
- 组策略顺序 L-S-D-OU，后来者居上。
- 国产系统看内核：Linux 内核，思路同 Linux。

## 三、明细原理解析

### 1. Linux 文件权限

`ls -l` 输出的第一列共 10 个字符，如 `-rwxr-xr--`：

| 位置 | 含义 |
|---|---|
| 第 1 位 | 文件类型：`-` 普通文件，`d` 目录，`l` 符号链接 |
| 第 2 到 4 位 | 属主权限 |
| 第 5 到 7 位 | 属组权限 |
| 第 8 到 10 位 | 其他用户权限 |

数字权限换算：r=4、w=2、x=1，每类人把自己拥有的相加。

| 数字 | 字母 | 计算 |
|---|---|---|
| 7 | rwx | 4+2+1 |
| 6 | rw- | 4+2 |
| 5 | r-x | 4+1 |
| 4 | r-- | 4 |
| 0 | --- | 无权限 |

例子：`chmod 754 run.sh` 得到 `-rwxr-xr--`。`chmod 640 a.txt` 得到 `-rw-r-----`。

目录权限的含义容易搞错：目录的 r 表示能列出目录里有什么，w 表示能在目录里创建、删除文件，x 表示能进入该目录。只有 r 没有 x 的目录，用起来非常别扭，一般不这样配。

符号写法：`u` 属主、`g` 属组、`o` 其他、`a` 全部；`+` 增加、`-` 去掉、`=` 设成。例如 `chmod u+x,g-w file`。

特殊权限位（了解）：setuid 数字为 4，显示在属主的 x 位上变成 `s`，例如 `chmod 4755 tool` 得到 `-rwsr-xr-x`。

`chown` 用来修改属主和属组，格式 `chown 用户:组 文件`；只改组可以用 `chgrp 组 文件`。

### 2. umask 计算

新建普通文件的起点是 666（文件默认不给执行权限），新建目录的起点是 777，再把 umask 中为 1 的位去掉。

| umask | 新建文件 | 新建目录 |
|---|---|---|
| 022 | 644（rw-r--r--） | 755（rwxr-xr-x） |
| 027 | 640（rw-r-----） | 750（rwxr-x---） |
| 002 | 664（rw-rw-r--） | 775（rwxrwxr-x） |
| 077 | 600（rw-------） | 700（rwx------） |

按位计算，不要简单做减法：比如 umask 为 027 时，属组的 2 是去掉 w，对文件起点的 6（rw-）去掉 w 得到 4（r--），对目录起点的 7 去掉 w 得到 5（r-x）。逐位去掉，更不容易错。

### 3. 网络查询命令

| 作用 | 现代命令 | 传统命令 |
|---|---|---|
| 查看接口与 IP | `ip addr` | `ifconfig` |
| 查看路由表 | `ip route` | `route -n`，`netstat -rn` |
| 查看连接和监听 | `ss -tlnp` | `netstat -tlnp` |

`ss` 与 `netstat` 常用参数：`-t` TCP、`-u` UDP、`-l` 只看监听、`-n` 数字显示不解析名称、`-p` 显示进程。

读 `ss` 的监听信息，看本地地址：

- `0.0.0.0:22` 表示监听本机所有 IPv4 地址，外部可以连接。
- `127.0.0.1:3306` 表示只监听回环地址，只有本机进程可以访问。

读 `ip route` 的输出：

```text
default via 192.168.1.1 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20
```

第一行是默认路由，下一跳为 192.168.1.1；第二行是直连网段。

### 4. systemctl 与服务单元

| 命令 | 作用 |
|---|---|
| `systemctl start 服务` | 现在启动 |
| `systemctl stop 服务` | 现在停止 |
| `systemctl restart 服务` | 先停止再启动 |
| `systemctl enable 服务` | 设置开机自启，不会立即启动 |
| `systemctl disable 服务` | 取消开机自启 |
| `systemctl status 服务` | 查看状态 |
| `systemctl enable --now 服务` | 开机自启并立即启动 |

常见服务单元：`sshd`（SSH 服务）、`named`（BIND）、`dhcpd`（ISC DHCP）、`httpd`（Apache，RHEL 系）、`firewalld`。服务名在不同发行版可能不同，例如 Debian 系的 Apache 单元名为 `apache2`（version dependent，以实际系统为准）。

自定义单元文件常放在 `/etc/systemd/system/`，修改后需要 `systemctl daemon-reload` 让 systemd 重新读取。

### 5. iptables

iptables 按「表、链、规则」组织。

| 表 | 常见链 | 用途 |
|---|---|---|
| filter | INPUT、OUTPUT、FORWARD | 包过滤，默认的表 |
| nat | PREROUTING、POSTROUTING、OUTPUT | 地址转换 |

三条 filter 链的方向：

| 链 | 处理的报文 |
|---|---|
| INPUT | 发往本机的报文 |
| OUTPUT | 本机发出的报文 |
| FORWARD | 经过本机转发的报文 |

匹配规则：从上到下依次匹配，命中一条就执行其动作（ACCEPT 放行、DROP 静默丢弃、REJECT 拒绝并回应），不再继续往下；全部没命中，则执行该链的默认策略。DROP 和 REJECT 的区别是：DROP 对方得不到回应，REJECT 会给对方返回拒绝消息。

NAT：

- 源地址转换（SNAT、MASQUERADE）：放在 nat 表的 POSTROUTING 链，用于内网用户共享出口地址上网。
- 目的地址转换（DNAT）：放在 nat 表的 PREROUTING 链，用于把公网端口映射给内网服务器。

### 6. firewalld

firewalld 用「区域」管理信任级别，接口或源地址属于某个区域，就按该区域的规则处理。

| 区域 | 特点 |
|---|---|
| public | 常见的默认区域，只放行明确允许的服务 |
| trusted | 允许所有流量 |
| drop | 丢弃所有入站包，不给回应 |
| block | 拒绝入站，并回送 icmp-host-prohibited 类消息 |

永久放行服务的标准做法：先写入永久配置，再重新加载使其生效。

### 7. DNS：BIND 与资源记录

BIND 的主配置文件常见为 `/etc/named.conf`（RHEL 系；具体路径随发行版而异，version dependent），区域数据放在区域文件中。

| 记录 | 作用 |
|---|---|
| A | 域名到 IPv4 地址 |
| AAAA | 域名到 IPv6 地址 |
| PTR | IP 地址到域名，用于反向解析 |
| CNAME | 别名，指向另一个规范域名 |
| MX | 邮件交换，带优先级，数值越小越优先 |
| NS | 指出区域的权威名称服务器 |
| SOA | 区域起始授权，每个区域一条，含主服务器、管理员邮箱、序列号、刷新、重试、过期、最小 TTL |

反向区域名：把网络号倒着写，再加 `.in-addr.arpa`。例如 192.168.10.0/24 对应 `10.168.192.in-addr.arpa`；区域里的 PTR 记录名 `25`，表示 192.168.10.25。

主辅服务器：主服务器区域类型为 master，辅助服务器类型为 slave，并写明 masters 地址，数据通过区域传送从主服务器同步，区域传送使用 TCP 53。新版本 BIND 也使用 primary 和 secondary 的写法（version dependent）。DNS 查询一般用 UDP 53。

注意：区域文件中，写了完整域名的记录要以点结尾（绝对域名），否则会被自动补上区域名。

### 8. ISC DHCP

ISC DHCP 服务器的配置文件是 `dhcpd.conf`（常见路径为 `/etc/dhcp/dhcpd.conf`，version dependent）。

| 关键字 | 作用 |
|---|---|
| `subnet ... netmask ...` | 声明一个子网 |
| `range 起 止` | 动态地址池，两端都包含 |
| `option routers` | 默认网关 |
| `option domain-name-servers` | DNS 服务器 |
| `default-lease-time` | 默认租期，单位秒 |
| `max-lease-time` | 最长租期，单位秒 |
| `host` + `hardware ethernet` + `fixed-address` | 按 MAC 地址固定分配 IP |

DHCP 四步过程：Discover、Offer、Request、Ack。服务器使用 UDP 67，客户端使用 UDP 68。

地址池个数：从 192.168.10.100 到 192.168.10.150，共 150-100+1=51 个。

### 9. Apache 虚拟主机

Apache 的三种虚拟主机：

| 类型 | 区分依据 |
|---|---|
| 基于域名 | HTTP 请求头中的 Host 字段（ServerName 不同） |
| 基于 IP | 访问的目的 IP 不同 |
| 基于端口 | 访问的目的端口不同（需要 Listen） |

HTTP 默认端口 80，HTTPS 默认端口 443。RHEL 系主配置文件常见为 `/etc/httpd/conf/httpd.conf`，Debian 系为 `apache2.conf`（version dependent）。

### 10. Windows Server

| 概念 | 要点 |
|---|---|
| 活动目录（AD DS） | 保存域内用户、计算机、组等对象 |
| 域控制器 | 安装 AD DS 并提升为域控制器后，负责验证登录 |
| 成员服务器 | 已加入域，但不保存域账户库 |
| 组策略（GPO） | 统一下发安全和桌面等设置 |
| DNS 角色 | AD 依赖 DNS 定位域控制器，域控制器通常同时承担 DNS |
| DHCP 角色 | 域环境中 DHCP 服务器需要在 AD 中授权才能提供服务 |
| IIS 角色 | Web 服务器，默认网站端口 80 |

GPO 的应用顺序：本地、站点、域、OU（简称 LSDOU）。后应用的覆盖先应用的冲突设置，所以默认情况下离对象最近的 OU 设置最终生效。如果上层设置了强制，或者下层阻止了继承，结果会不同。

### 11. FTP

| 项目 | 主动模式 | 被动模式 |
|---|---|---|
| 控制连接 | 客户端连服务器 TCP 21 | 客户端连服务器 TCP 21 |
| 数据连接发起方 | 服务器 | 客户端 |
| 服务器数据端口 | 源端口 20 | 服务器返回的随机高端口 |
| 客户端数据端口 | 客户端用 `PORT` 命令告知 | 客户端随机端口 |
| 防火墙 | 客户端侧防火墙常挡住入站连接 | 更容易穿越客户端防火墙，但服务器要开放高端口范围 |

SFTP 与 FTPS：

| 项目 | SFTP | FTPS |
|---|---|---|
| 基础 | SSH 文件传输 | FTP 加 SSL/TLS |
| 端口 | 通常 TCP 22，一个端口 | 保留 FTP 控制与数据两类连接，显式模式常用 21，隐式模式常见 990（version dependent） |
| 加密 | 全程加密 | 加密 |

TFTP 是另一个协议，使用 UDP 69，无认证，不要和 SFTP 混淆。

### 12. 国产操作系统

统信 UOS、麒麟等国产操作系统基于 Linux 内核。考试里只需要掌握：它们的文件权限、服务管理、网络配置等运维思路与 Linux 相同，命令行依然是基本的运维手段。具体版本号、软件包管理器等细节本文不展开。

### 13. 综合解题思路与易混辨析

权限计算题的稳妥步骤：先写出三组数字，再把每个数字拆成 4、2、1 的和，最后拼成 rwx 字符串。例如要求「属主可读写执行，属组可读执行，其他人无权限」，写成 7、5、0，即 `chmod 750`。反过来看 `rw-r-----`，三组分别是 6、4、0，即 640。umask 题则先确定起点（文件 666、目录 777），再逐位去掉 umask 的位，每一位单独算，不要把三位数直接相减。

命令判断题的思路：先看命令属于哪一类。`ip`、`ifconfig`、`ss`、`netstat`、`route` 都是网络查询类，其中只有 `ip route`、`route -n`、`netstat -rn` 是看路由表，`ifconfig` 看的是接口。`systemctl` 是服务管理类，start 和 enable 一个管现在、一个管开机。`iptables` 与 `firewall-cmd` 都是防火墙类，前者直接操作规则链，后者按区域和服务管理，后端仍是内核的包过滤机制。

服务配置题的思路：先分清是哪个服务的配置文件。出现 `zone`、`type master`、`type slave`、`masters`，是 BIND；出现 `subnet`、`range`、`option routers`，是 ISC DHCP；出现 `VirtualHost`、`ServerName`、`DocumentRoot`，是 Apache。再抓关键字的含义：`range` 是动态池，`fixed-address` 是固定分配，`ServerName` 是域名，`DocumentRoot` 是网站根目录。

Windows 域相关的题目，先区分角色：域控制器负责账户和验证，成员服务器是加入域的普通服务器，独立服务器不入域。DNS 在域里非常重要，客户端和成员服务器靠 DNS 找到域控制器，所以域成员的 DNS 一般应指向域内 DNS 服务器，而不是随便指向外网地址。

FTP 的题目抓住「谁发起数据连接」这个问题：主动模式是服务器发起，被动模式是客户端发起。凡是说到被动模式要服务器开放一段高端口，或者主动模式容易被客户端防火墙挡住，都是这个原因。凡是说到 SSH、22 端口的，是 SFTP；凡是说到 SSL/TLS 套在 FTP 外面的，是 FTPS。

最后提醒：本章题目常把「看上去都对」的选项放在一起，判断时只抓一个关键词，例如「默认策略」「单位是秒」「倒写」「谁发起数据连接」，其余细节不必纠结。对记不准的版本相关细节，例如具体配置文件路径和单元名，考试一般不会作为唯一依据，优先掌握概念与方向。

## 四、配置/命令/工具速查

Linux 权限与用户：

```text
ls -l                          # 查看权限
chmod 754 run.sh               # 数字方式
chmod u+x,g-w run.sh           # 符号方式
chown alice:staff a.txt        # 改属主和属组
umask                          # 查看当前 umask
```

网络查询：

```text
ip addr                        # 查看地址
ip route                       # 查看路由
ss -tlnp                       # 查看 TCP 监听和进程
netstat -rn                    # 查看路由表
route -n                       # 数字方式查看路由表
```

systemctl：

```text
systemctl status sshd
systemctl restart sshd
systemctl enable --now sshd
systemctl daemon-reload
```

iptables：

```text
iptables -L INPUT -n --line-numbers
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -I INPUT 1 -p tcp --dport 80 -j ACCEPT
iptables -P INPUT DROP
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
```

`-A` 追加到链尾，`-I` 插入到指定位置（不写序号则插到最前），`-P` 设置默认策略。

firewalld：

```text
firewall-cmd --get-default-zone
firewall-cmd --permanent --add-service=http
firewall-cmd --reload
firewall-cmd --list-all
```

BIND 的辅助区域配置：

```text
zone "example.com" IN {
    type slave;
    masters { 192.0.2.1; };
    file "slaves/example.com.zone";
};
```

ISC DHCP：

```text
subnet 192.168.10.0 netmask 255.255.255.0 {
    range 192.168.10.100 192.168.10.150;
    option routers 192.168.10.1;
    option domain-name-servers 192.168.10.2;
    default-lease-time 600;
    max-lease-time 7200;
}
host pc1 {
    hardware ethernet 00:0c:29:aa:bb:cc;
    fixed-address 192.168.10.20;
}
```

Apache 基于域名的虚拟主机：

```text
Listen 80
<VirtualHost *:80>
    ServerName www.a.com
    DocumentRoot /var/www/a
</VirtualHost>
<VirtualHost *:80>
    ServerName www.b.com
    DocumentRoot /var/www/b
</VirtualHost>
```

Windows 常用命令：

```text
gpupdate /force
gpresult /r
ipconfig /all
ipconfig /release
ipconfig /renew
ipconfig /flushdns
nslookup www.example.com
```

## 五、考场高频坑点与真题错法对照

| 错误说法 | 正确理解 |
|---|---|
| chmod 754 的其他用户权限是 rwx | 754 的最后一位 4 是 r-- |
| umask 027 新建目录是 755 | 目录 777 去掉 027 的位，结果 750 |
| umask 022 新建文件是 755 | 文件起点是 666，结果 644 |
| `systemctl enable` 会立即启动服务 | enable 只管开机自启，启动要 start 或 `--now` |
| `0.0.0.0:3306` 与 `127.0.0.1:3306` 一样 | 前者所有地址可达，后者只能本机访问 |
| iptables 规则全部匹配后再执行 | 命中第一条就执行，都没命中才用默认策略 |
| 源地址转换放 PREROUTING | 源地址转换放 POSTROUTING，PREROUTING 做目的转换 |
| drop 区域会回送拒绝消息 | drop 静默丢弃，block 才回送拒绝消息 |
| CNAME 指向 IP 地址 | CNAME 指向另一个域名，IP 用 A 或 AAAA |
| MX 数值大的优先 | MX 数值越小越优先 |
| 192.168.10.0/24 的反向区域是 192.168.10.in-addr.arpa | 网络号要倒写：10.168.192.in-addr.arpa |
| `option routers` 指定 DNS | `option routers` 是网关，DNS 用 `option domain-name-servers` |
| `default-lease-time 600` 是 600 分钟 | 单位是秒 |
| 虚拟主机的两段都是 `*:80`，所以是基于端口的 | 地址端口相同、ServerName 不同，是基于域名的 |
| 成员服务器保存域账户库 | 保存账户库的是域控制器 |
| 域内 GPO 冲突时域级一定胜出 | 默认后应用的覆盖先应用的，OU 靠后所以最终生效 |
| 域环境 DHCP 创建作用域就能用 | 需要先在 AD 中授权 |
| `gpresult /r` 用来重新获取 IP | 它显示策略结果；获取 IP 用 `ipconfig /renew` |
| FTP 主动模式数据连接由客户端发起 | 主动模式由服务器从 20 端口发起 |
| FTP 被动模式数据端口是 20 | 被动模式是服务器随机高端口 |
| 主动模式控制连接 20，数据连接 21 | 控制连接是 21 |
| SFTP 就是 FTP 加 SSL | SFTP 基于 SSH；FTP 加 SSL/TLS 是 FTPS |
| 国产系统只能用图形界面 | 它们基于 Linux 内核，命令行是基本运维手段 |

## 六、考点速记清单

1. 数字权限：r=4、w=2、x=1，三类人分别相加，754 是 rwxr-xr--。
2. 新建文件起点 666，新建目录起点 777，去掉 umask 中的位：022 得 644 和 755，027 得 640 和 750。
3. `ls -l` 第一位：`-` 文件，`d` 目录，`l` 链接。
4. `chown 用户:组 文件` 改属主属组，`chgrp` 只改组。
5. `ip addr` 对应 `ifconfig`，`ip route` 对应 `route -n`，`ss` 对应 `netstat`。
6. `ss -tlnp`：TCP、监听、数字、进程；`127.0.0.1` 监听只供本机访问。
7. `systemctl enable` 只管开机自启，`--now` 才同时启动。
8. iptables 从上到下，命中即走，都没命中看默认策略；DROP 静默，REJECT 有回应。
9. SNAT 与 MASQUERADE 在 nat 表 POSTROUTING，DNAT 在 PREROUTING。
10. firewalld：trusted 全放行，drop 静默丢弃，block 拒绝并回应；改永久配置后要 reload。
11. DNS 记录：A、AAAA、PTR、CNAME、MX、NS、SOA；MX 小者优先；CNAME 指向域名而不是 IP。
12. 反向区域名：网络号倒写加 `.in-addr.arpa`；区域传送用 TCP 53。
13. dhcpd.conf：`range` 动态池，`option routers` 网关，`option domain-name-servers` DNS，租期单位秒，`host` 按 MAC 固定地址。
14. DHCP：Discover、Offer、Request、Ack；服务器 UDP 67，客户端 UDP 68。
15. Apache 虚拟主机三类：域名、IP、端口；基于域名靠请求头的 Host 字段。
16. Windows 域：域控制器保存账户库；GPO 顺序 LSDOU，后者覆盖前者；域内 DHCP 需要授权。
17. `gpupdate /force` 刷新策略，`gpresult /r` 看策略结果，`ipconfig /flushdns` 清缓存。
18. FTP：控制连接 21；主动模式服务器从 20 端口连客户端；被动模式服务器随机高端口，两条连接都由客户端发起。
19. SFTP 基于 SSH，通常 TCP 22；FTPS 是 FTP 加 SSL/TLS；TFTP 是 UDP 69。
20. 统信 UOS、麒麟等国产系统基于 Linux 内核，运维思路与 Linux 相同。
