/* 峰的练习系统 - 静态题库/公式/口诀/闪卡预设数据模块 */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  const secLabScenarios = [
    {
      id: 'usg-policy',
      tag: '华为 USG 防火墙',
      articleId: 'infosec-case-1',
      title: '配置 Trust 到 Untrust 区域放行策略',
      prompt: '请在华为 USG 防火墙视图下，编写一条名为 allow_web 的安全策略，允许 trust 区域访问 untrust 区域。',
      placeholder: '输入 security-policy ... 规则命令',
      keywords: ['security-policy', 'rule name', 'source-zone trust', 'destination-zone untrust', 'action permit'],
      solution: 'security-policy\n rule name allow_web\n  source-zone trust\n  destination-zone untrust\n  action permit',
      explanation: '【逐行原理】：① security-policy 进入安全策略视图；② rule name 创建命名规则；③ source-zone / destination-zone 指定源目安全域（USG 默认 Local 100 > Trust 85 > DMZ 50 > Untrust 5）；④ action permit 放行。\n【考场易错坑】：USG 域间默认存在隐含缺省策略 default（action deny），即使高优先级 Trust 访问低优先级 Untrust，也必须显式配置 security-policy 放行！'
    },
    {
      id: 'iptables-ssh',
      tag: 'Linux 防火墙加固',
      articleId: 'infosec-case-1',
      title: 'iptables 放行 22 端口并设置默认丢弃',
      prompt: '编写 iptables 命令：在 filter 表 INPUT 链放行 TCP 22 端口入站流量（建议先放行再改默认策略），并将 INPUT 链默认策略设为 DROP。',
      placeholder: 'iptables -A INPUT ...',
      keywords: ['iptables', 'input', '22', 'accept', 'drop'],
      solution: 'iptables -A INPUT -p tcp --dport 22 -j ACCEPT\niptables -P INPUT DROP',
      explanation: '【逐行原理】：① -A INPUT 向入站链追加规则，-p tcp --dport 22 匹配 SSH 目的端口，-j ACCEPT 放行；② -P INPUT DROP 将默认策略改为白名单丢弃。\n【考场易错坑】：生产/远程 SSH 运维时切忌先执行 -P INPUT DROP 再写放行规则，否则会瞬间把自己踢下线！另注意 -p 必须写在 --dport 之前。'
    },
    {
      id: 'snort-rule',
      tag: 'Snort 入侵检测',
      articleId: 'infosec-case-1',
      title: '编写拦截 /etc/passwd 读取的 Snort 规则',
      prompt: '编写一条 Snort alert 规则：监测任意源到 $HOME_NET 80 端口的 TCP 流量，若载荷包含 "/etc/passwd" 则告警（注意带 msg 与 sid）。',
      placeholder: 'alert tcp any any -> $HOME_NET 80 (...)',
      keywords: ['alert', 'tcp', '$home_net', '80', 'content', '/etc/passwd'],
      solution: 'alert tcp any any -> $HOME_NET 80 (msg:"LFI Attempt"; content:"/etc/passwd"; sid:1000001;)',
      explanation: '【逐行原理】：Snort 规则分两部分——规则头（动作 alert / 协议 tcp / 源IP any / 源口 any / 方向 -> / 目IP $HOME_NET / 目口 80）+ 规则选项括号内（msg 告警名；content 载荷特征串；sid 规则唯一编号，自定义规则一般 ≥ 1000000）。\n【考场易错坑】：方向符 -> 只有单向，双向用 <>；每个选项末尾都必须以分号 ; 结尾！'
    },
    {
      id: 'sqli-fix',
      tag: 'Web 漏洞修复',
      articleId: 'infosec-app-1',
      title: 'SQL 注入与 XSS 根本防御要点',
      prompt: '写出防范 SQL 注入的根本代码手段（预编译/参数化查询），以及防范 XSS 窃取会话 Cookie 的核心 Cookie 属性。',
      placeholder: '输入关键词：PreparedStatement / 参数化查询 / HttpOnly',
      keywords: [['preparedstatement', '参数化', '预编译'], 'httponly'],
      solution: '1. SQL注入：使用 PreparedStatement 参数化预编译查询（使 SQL 结构与用户输入数据严格分离）\n2. XSS窃取Cookie：设置 Cookie 的 HttpOnly 属性（禁止 JS 访问 document.cookie），并配合 HTML 实体编码与 CSP',
      explanation: '【治本原理】：① PreparedStatement 先把带 ? 占位符的 SQL 语法树编译固定，用户输入的 \' OR 1=1-- 只会作为普通字符串值绑定，绝不会被当成 SQL 指令解析；② HttpOnly 阻止恶意脚本读取 document.cookie，但注意它防的是“偷 Cookie”，防 XSS 执行本身仍需上下文输出编码与 CSP！\n【考场易错坑】：单靠 WAF 或黑名单过滤关键字只是缓解措施，不是“根本代码修复手段”！'
    },
    {
      id: 'risk-ale',
      tag: '风险评估计算',
      articleId: 'infosec-ir-1',
      title: '定量风险评估 SLE 与 ALE 计算',
      prompt: '某服务器资产价值 AV=20 万元，单次事故暴露因子 EF=40%，年发生率 ARO=0.5，请写出 SLE 和 ALE 的计算结果（单位：万元）。',
      placeholder: '例如：SLE = 8万元，ALE = 4万元',
      keywords: ['8', '4'],
      solution: 'SLE = AV × EF = 20 × 40% = 8 万元\nALE = SLE × ARO = 8 × 0.5 = 4 万元',
      explanation: '【公式拆解】：① SLE（单一损失期望）= 资产价值 AV × 暴露因子 EF = 20 × 0.4 = 8 万元；② ALE（年度损失期望）= SLE × 年发生率 ARO = 8 × 0.5 = 4 万元。\n【考场易错坑】：若题目给“每 2 年发生 1 次”，则 ARO = 1/2 = 0.5；若继续问是否值得买某安全设备，须算净收益 = 实施前 ALE - 实施后 ALE - 设备年均成本，> 0 才值得投入！'
    },
    {
      id: 'openssl-cert',
      tag: 'PKI 证书签发',
      articleId: 'infosec-pki-1',
      title: 'OpenSSL 三步生成密钥、CSR 并由 CA 签发证书',
      prompt: '写出 OpenSSL 为 Web 服务器生成 2048 位 RSA 私钥 (genrsa)、生成证书签名请求 CSR (req -new)、并用 CA 根证书签发 X.509 证书 (x509 -req) 的核心命令。',
      placeholder: 'openssl genrsa ...\nopenssl req -new ...\nopenssl x509 -req ...',
      keywords: ['openssl', 'genrsa', 'req', 'x509', '-ca'],
      solution: 'openssl genrsa -out server.key 2048\nopenssl req -new -key server.key -out server.csr\nopenssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 365',
      explanation: '【三步全链路原理】：① genrsa 生成服务器自己的非对称私钥 server.key（绝不外传！）；② req -new 提取公钥与组织身份信息打包成 CSR 请求文件交给 CA；③ CA 用自己的根证书 ca.crt 和 CA 私钥 ca.key 对 server.csr 签名生成权威数字证书 server.crt。\n【考场易错坑】：数字证书里只包含【服务器公钥 + 身份信息 + CA 私钥的数字签名】，绝对不包含服务器私钥！'
    },
    {
      id: 'linux-ssh-pam',
      tag: 'Linux 主机加固',
      articleId: 'infosec-os-1',
      title: 'SSH 禁用 root 密码登录与 PAM 防爆破锁定',
      prompt: '写出 /etc/ssh/sshd_config 中禁止 root 远程登录、禁用口令认证（仅允许公钥登录）的两个核心配置项，以及 Linux PAM 登录失败锁定常用模块名（pam_faillock 或 pam_tally2）。',
      placeholder: 'PermitRootLogin no\nPasswordAuthentication no\npam_faillock',
      keywords: ['permitrootlogin no', 'passwordauthentication no', ['pam_faillock', 'pam_tally2']],
      solution: '1. /etc/ssh/sshd_config 加固：\nPermitRootLogin no\nPasswordAuthentication no\n2. /etc/pam.d/system-auth 防爆破锁定模块：pam_faillock.so (或旧版 pam_tally2.so，设置 deny=5 unlock_time=300)',
      explanation: '【逐项原理】：① PermitRootLogin no 阻断直接对最高权限 root 的暴力破解；② PasswordAuthentication no 强制改用非对称 SSH 公私钥免密登录，彻底免疫弱口令撞库；③ PAM 模块 pam_faillock（RHEL8+/CentOS8+）或 pam_tally2（旧版）满足等保 2.0“登录失败处理功能”（如连续错 5 次锁定 5 分钟）。\n【考场易错坑】：修改 sshd_config 后务必执行 systemctl restart sshd（或 reload）重启服务，且在关闭密码登录前务必先验证公钥能正常登录！'
    },
    {
      id: 'linux-umask-suid',
      tag: 'Linux 权限审计',
      articleId: 'infosec-os-1',
      title: 'umask 027 权限推算与排查高危 SUID 文件',
      prompt: '① 当 Linux 默认掩码 umask=027 时，新建目录与新建普通文件的默认八进制权限分别是多少？② 写出用 find 命令全盘排查带 SUID 特殊权限位（4000）文件的审计命令。',
      placeholder: '目录 750，文件 640；find / -perm -4000 ...',
      keywords: ['750', '640', 'find', '4000'],
      solution: '1. umask=027 推导：\n新建目录默认权限 = 777 - 027 = 750 (rwxr-x---)\n新建文件默认权限 = 666 - 027 → 640 (rw-r-----)\n2. 排查 SUID 提权隐患：\nfind / -perm -4000 -type f 2>/dev/null',
      explanation: '【位运算原理】：umask 的本质是“按位取反再相与（base & ~umask）”，不是粗暴十进制减法！普通文件默认基数是 666（二进制 110 110 110，天然无 x 执行位），掩码 027（000 010 111）取反为 111 101 000，按位相与得 110 100 000 = 640（而不是 666-027=639！）。\n【考场易错坑】：遇到奇数位 umask（如 027、023）算文件权限时，万万不可直接 666 减 umask！务必记“按位去掉对应权限位”或“奇数位减完再加 1 补偶数”！'
    },
    {
      id: 'iptables-nat',
      tag: 'Linux NAT 转发',
      articleId: 'infosec-case-1',
      title: 'iptables 配置内网 SNAT 上网与 DNAT 端口发布',
      prompt: '写出 Linux 网关使用 iptables 的 nat 表完成两项任务：① POSTROUTING 链通过 eth0 将内网 192.168.10.0/24 动态伪装上网（MASQUERADE）；② PREROUTING 链将公网访问 80 端口的 TCP 流量映射至内网 192.168.10.100:80（DNAT）。',
      placeholder: 'iptables -t nat -A POSTROUTING ...\niptables -t nat -A PREROUTING ...',
      keywords: ['-t nat', 'postrouting', 'masquerade', 'prerouting', 'dnat', '192.168.10.100'],
      solution: 'iptables -t nat -A POSTROUTING -s 192.168.10.0/24 -o eth0 -j MASQUERADE\niptables -t nat -A PREROUTING -i eth0 -p tcp --dport 80 -j DNAT --to-destination 192.168.10.100:80',
      explanation: '【四表五链核心原理】：① 源地址转换 SNAT / MASQUERADE（动态公网 IP 伪装）必须做在路由选路之后的 POSTROUTING 链（匹配出接口 -o）；② 目的地址转换 DNAT（端口映射发布内网服务）必须做在路由选路之前的 PREROUTING 链（匹配入接口 -i），这样内核查路由表才知道该转发给内网 192.168.10.100！\n【考场易错坑】：必须同时开启 Linux 内核路由转发（net.ipv4.ip_forward = 1），且别忘了加 -t nat（默认操作的是 filter 表）！'
    },
    {
      id: 'ir-pdcerf-log',
      tag: '应急响应与取证',
      articleId: 'infosec-ir-1',
      title: '勒索/爆破应急响应抑制红线与 Windows 日志排查',
      prompt: '某 Windows 服务器疑似遭遇 RDP 暴力破解并植入勒索病毒：① 按 PDCERF 模型，抑制阶段最核心的处置动作与最大禁忌是什么？（先隔离断网还是直接关机？）② 排查 RDP 暴力破解失败记录与成功登录记录分别查看哪个 Windows 安全事件 EventID？',
      placeholder: '先断网隔离，切忌直接关机；EventID 4625(失败) 与 4624(成功)',
      keywords: [['隔离', '断网'], ['不关机', '不要关机', '切忌关机', '不能直接关机', '保留内存', '禁止关机', '勿关机'], '4625', '4624'],
      solution: '1. PDCERF 抑制阶段核心动作：第一时间断开网络连接（拔网线/隔离 VLAN）阻止横向扩散，切忌直接断电关机！必须先保留内存(RAM)、网络连接与恶意进程现场做易失性取证。\n2. Windows 安全日志排查：大量 EventID 4625 代表登录失败（暴力破解铁证）；随后出现的 EventID 4624 代表登录成功（确认失陷时间点与源 IP）。',
      explanation: '【取证易失性顺序】：寄存器/缓存 → 内存 RAM → 活跃网络连接与进程 → 磁盘文件 → 离线备份。直接断电关机会瞬间销毁内存中的无文件木马、C2 连接和勒索加密密钥！\n【高频 EventID 速背】：4624=登录成功、4625=登录失败、4672=特权账号登录、4720=新建账号（排查黑客留下的隐藏后门账号必查！）。'
    }
  ];

  const englishClozePassages = [
    {
      id: 'cloze-ospf',
      label: '真题模拟 A · OSPF & 路由协议',
      passage: 'OSPF is a link-state routing protocol that uses the (71) algorithm to calculate the shortest path tree. Routers in the same area maintain an identical link-state (72) (LSDB). To reduce routing overhead on multi-access networks such as Ethernet, OSPF elects a (73) Router (DR) and a Backup DR. Unlike distance-vector protocols, OSPF supports (74) Subnet Masking (VLSM) and triggers updates immediately when topology (75) occur.',
      blanks: [
        { num: 71, ans: 'B', options: [{ k: 'A', t: 'Bellman-Ford' }, { k: 'B', t: 'Dijkstra' }, { k: 'C', t: 'RSA' }, { k: 'D', t: 'Diffie-Hellman' }], exp: 'OSPF 链路状态协议采用 Dijkstra (SPF 最短路径优先) 算法；RIP 才用 Bellman-Ford。' },
        { num: 72, ans: 'C', options: [{ k: 'A', t: 'protocol' }, { k: 'B', t: 'frame' }, { k: 'C', t: 'database' }, { k: 'D', t: 'gateway' }], exp: 'LSDB = Link-State Database（链路状态数据库），同一区域路由器 LSDB 完全同步。' },
        { num: 73, ans: 'A', options: [{ k: 'A', t: 'Designated' }, { k: 'B', t: 'Default' }, { k: 'C', t: 'Dynamic' }, { k: 'D', t: 'Distributed' }], exp: 'DR = Designated Router（指定路由器），用于减少广播多路访问网络上的邻接数量。' },
        { num: 74, ans: 'D', options: [{ k: 'A', t: 'Virtual' }, { k: 'B', t: 'Vertical' }, { k: 'C', t: 'Verified' }, { k: 'D', t: 'Variable-Length' }], exp: 'VLSM = Variable-Length Subnet Masking（可变长子网掩码）。' },
        { num: 75, ans: 'B', options: [{ k: 'A', t: 'delays' }, { k: 'B', t: 'changes' }, { k: 'C', t: 'collisions' }, { k: 'D', t: 'encryptions' }], exp: '当网络拓扑发生变化（topology changes）时，OSPF 立即触发增量更新。' }
      ]
    },
    {
      id: 'cloze-tcp',
      label: '真题模拟 B · TCP 传输与拥塞控制',
      passage: 'TCP is a (71) transport-layer protocol that guarantees reliable, in-order delivery of a byte stream. Before transmitting application data, TCP establishes a session using a three-way (72). Flow control is achieved through a sliding (73) mechanism so a fast sender does not overwhelm a slow receiver. When packet loss indicates network (74), TCP reduces its transmission rate by shrinking the congestion window and entering fast (75) after three duplicate ACKs.',
      blanks: [
        { num: 71, ans: 'A', options: [{ k: 'A', t: 'connection-oriented' }, { k: 'B', t: 'connectionless' }, { k: 'C', t: 'stateless' }, { k: 'D', t: 'best-effort' }], exp: 'TCP 是面向连接的（connection-oriented）可靠传输协议；UDP 才是无连接的。' },
        { num: 72, ans: 'C', options: [{ k: 'A', t: 'routing' }, { k: 'B', t: 'broadcast' }, { k: 'C', t: 'handshake' }, { k: 'D', t: 'encapsulation' }], exp: 'three-way handshake = 三次握手。' },
        { num: 73, ans: 'B', options: [{ k: 'A', t: 'buffer' }, { k: 'B', t: 'window' }, { k: 'C', t: 'queue' }, { k: 'D', t: 'frame' }], exp: 'sliding window = 滑动窗口机制，用于实现端到端流量控制。' },
        { num: 74, ans: 'D', options: [{ k: 'A', t: 'redundancy' }, { k: 'B', t: 'latency' }, { k: 'C', t: 'throughput' }, { k: 'D', t: 'congestion' }], exp: 'network congestion = 网络拥塞；丢包是拥塞的典型信号。' },
        { num: 75, ans: 'C', options: [{ k: 'A', t: 'start' }, { k: 'B', t: 'discarding' }, { k: 'C', t: 'recovery' }, { k: 'D', t: 'switching' }], exp: '收到 3 个重复 ACK 后触发快重传与快恢复（fast recovery）。' }
      ]
    },
    {
      id: 'cloze-sec',
      label: '真题模拟 C · 网络安全与 HTTPS',
      passage: 'HTTPS secures web communications by layering HTTP over (71), which provides both encryption and server authentication. During the handshake, the server presents a digital (72) signed by a trusted Certificate Authority (CA). Asymmetric cryptography is used to safely exchange a symmetric session key, because symmetric ciphers have much lower computational (73). Meanwhile, a cryptographic hash function ensures data (74) by detecting any unauthorized (75) in transit.',
      blanks: [
        { num: 71, ans: 'B', options: [{ k: 'A', t: 'SNMP' }, { k: 'B', t: 'TLS' }, { k: 'C', t: 'ICMP' }, { k: 'D', t: 'ARP' }], exp: 'HTTPS = HTTP over TLS/SSL（默认端口 TCP 443）。' },
        { num: 72, ans: 'A', options: [{ k: 'A', t: 'certificate' }, { k: 'B', t: 'password' }, { k: 'C', t: 'cookie' }, { k: 'D', t: 'ACL' }], exp: 'digital certificate = 由 CA 签发的数字证书，用于绑定公钥与服务器身份。' },
        { num: 73, ans: 'D', options: [{ k: 'A', t: 'bandwidth' }, { k: 'B', t: 'collision' }, { k: 'C', t: 'attenuation' }, { k: 'D', t: 'overhead' }], exp: '对称加密计算开销（computational overhead）远低于非对称加密，因此用来加密海量业务数据。' },
        { num: 74, ans: 'C', options: [{ k: 'A', t: 'availability' }, { k: 'B', t: 'confidentiality' }, { k: 'C', t: 'integrity' }, { k: 'D', t: 'scalability' }], exp: '哈希摘要函数保障数据完整性（integrity）。' },
        { num: 75, ans: 'B', options: [{ k: 'A', t: 'forwarding' }, { k: 'B', t: 'tampering' }, { k: 'C', t: 'clustering' }, { k: 'D', t: 'aggregation' }], exp: 'tampering = 未授权篡改；哈希值校验可防篡改。' }
      ]
    }
  ];

  const formulaList = [
    {
      id: 'f1', tag: '硬件计算', name: '海明码校验位数', formula: '2^r ≥ k + r + 1',
      prereq: '1 位二进制有 2 种状态（0/1），r 位二进制共有 2^r 种组合。',
      whyNeed: '网线传一串数据时，万一其中某 1 位被干扰从 0 变成了 1，接收方不仅要知道“出错了”，还要能精准指认“第几位错了”并自动改对。这就需要额外附带 r 位“纠错工牌”。',
      plain: 'r位能表示2^r种状态，要覆盖k个数据位错 + r个校验位错 + 1个全对状态。',
      vars: 'r = 校验位个数（位，要求找最小整数）；k = 有效数据位个数（位，如 8 位、16 位）。',
      logic: 'r 位校验码最多能发出 2^r 种不同暗号。数据位 k 个可能错、校验位自己 r 个也可能错，外加 1 种“全部正确、没有出错”的状态，所以暗号总数 2^r 必须 ≥ k + r + 1！',
      example: '例：8 位数据(k=8)配几位校验位？试 r=3：2³=8 < 8+3+1=12(不够)；试 r=4：2⁴=16 ≥ 8+4+1=13(够了！) → 答案 4 位。',
      trap: '注意：常见错法：忘了右边“+ 1”，把 8+3+1 算成 11；或者把 16 位数据算成 4 位（实际 2⁴=16 < 16+4+1=21，必须选 5 位！）。',
      examTypes: '上午单选常考：“对 8 位/16 位数据进行海明校验，至少需要多少位校验位？”或“标准海明码(d=3)可纠 1 位或检 2 位（同时纠1检2需扩展加 1 位全局校验位）”。',
      clozePrompt: '2^r ≥ k + r + ( ? )', clozeAns: '1', clozeOpts: ['1', '2', 'k', '0']
    },
    {
      id: 'f2', tag: '硬件计算', name: 'CPU 流水线总时间', formula: 'T = 首条耗时 + (n - 1) × Δt',
      prereq: 'CPU 执行一条指令分“取指 → 分析 → 执行”等步骤，流水线周期 Δt 就是最慢那一步的时间（木桶效应）。',
      whyNeed: '如果洗车房有 3 个工位，等第 1 辆彻底洗完擦干才放第 2 辆进来太慢了；流水线就是第 1 辆进入第 2 工位时，第 2 辆立刻进第 1 工位，大大提高总产量。',
      plain: '第1条指令完整走完k段，剩下(n-1)条每过一个最长段(Δt)出1条结果；等长分段时 T=(k+n-1)Δt。',
      vars: 'k = 指令分段数；n = 指令总条数；Δt = 流水线周期（取各段中耗时最长的一段，单位 ns）。',
      logic: '第 1 条指令前面没人，必须老老实实走完所有工位总和（首条耗时）；从第 2 条开始，后面 n-1 条在流水线上排队，每隔“最慢工位 Δt”就出一条成品，所以加 (n-1)×Δt。',
      example: '例：3 段耗时 2ns、2ns、1ns，执行 100 条指令：Δt = max(2,2,1) = 2ns；第 1 条 = 2+2+1 = 5ns；总时间 T = 5 + (100-1)×2 = 203ns。',
      trap: '注意：常见错法：各段不等长时直接套 (k+n-1)×Δt = (3+100-1)×2 = 204ns（多算 1ns！）。只有各段耗时完全相等才能用 (k+n-1)×Δt。',
      examTypes: '上午第1~5题高频！给出各段耗时和 n 条指令，求总执行时间与最大吞吐率(1/Δt)。',
      clozePrompt: '等长分段时：T = (k + n - ? ) × Δt', clozeAns: '1', clozeOpts: ['1', '2', 'k', 'n']
    },
    {
      id: 'f3', tag: '存储计算', name: 'Cache 平均访存时间', formula: 't = h×t_c + (1 - h)×t_m',
      prereq: 'Cache 是放在 CPU 旁边的极速小书架，主存（内存条）是远处的大仓库；命中率 h 是小书架直接找到的概率。',
      whyNeed: 'CPU 每次找数据，有时走运在 Cache 里 2ns 拿到，有时倒霉没找着得去主存花 50ns 拿，我们需要算出“平均下来每次耗时多少”。',
      plain: '命中率×Cache时间 + 未命中率×主存时间（加权平均）。',
      vars: 'h = Cache 命中率（如 95% = 0.95）；1-h = 未命中率；t_c = Cache 访问时间(ns)；t_m = 主存访问时间(ns)。',
      logic: '100 次访存里，有 h 比例花了 t_c 时间，剩下 (1-h) 比例花了 t_m 时间，按概率做加权平均。',
      example: '例：h=90% (0.9)，t_c=5ns，t_m=50ns（同时访问）：t = 0.9×5 + 0.1×50 = 4.5 + 5 = 9.5ns。',
      trap: '注意：常见错法：看清题干是“同时访问”（未命中耗时 t_m）还是“先查 Cache 未命中再查主存”（未命中耗时 t_c + t_m）！',
      examTypes: '上午单选：给出命中率、Cache周期和主存周期，求系统平均存储周期或访问效率(e = t_c / t)。',
      clozePrompt: 't = h×t_c + ( ? )×t_m', clozeAns: '1 - h', clozeOpts: ['1 - h', '1 + h', 'h', 't_c']
    },
    {
      id: 'f4', tag: '存储阵列', name: 'RAID 5 / RAID 6 利用率', formula: 'RAID5=(N-1)/N · RAID6=(N-2)/N',
      prereq: '奇偶校验就是用多块盘的数据算出“互救密码”，坏掉一块盘时能靠其余盘反推还原。',
      whyNeed: '服务器怕硬盘突然坏掉丢数据，但每块盘都做 1:1 镜像（RAID 1）太费钱（容量直接减半），于是发明了只牺牲 1 块或 2 块盘空间来保安全的 RAID 5 / 6。',
      plain: 'RAID5拿1块盘存奇偶校验(坏1盘不丢)；RAID6拿2块盘存双重校验(坏2盘不丢)。',
      vars: 'N = 物理硬盘总块数（RAID 5 至少 3 块；RAID 6 至少 4 块）。',
      logic: 'RAID 5 的校验信息分散在所有盘上，总占用空间等效于 1 块盘，所以 N 块里只有 N-1 块能装用户数据；RAID 6 存两套校验，等效占用 2 块盘，剩 N-2 块装数据。',
      example: '例：6 块 4TB 硬盘做 RAID 5 → 可用容量 = (6-1)×4TB = 20TB，最多坏 1 块；做 RAID 6 → 可用 (6-2)×4TB = 16TB，最多坏 2 块。',
      trap: '注意：常见错法：把 RAID 5 的利用率记成 50%（50% 是 RAID 1 和 RAID 10！）。',
      examTypes: '上午单选或下午存储案例：给出 N 块容量为 C 的硬盘，求可用容量及最多允许坏几块盘。',
      clozePrompt: 'RAID 6 磁盘利用率 = ( ? ) / N', clozeAns: 'N - 2', clozeOpts: ['N - 2', 'N - 1', 'N / 2', 'N - 3']
    },
    {
      id: 'f5', tag: '物理层', name: '奈奎斯特定理（无噪）', formula: 'R = B·log₂N = 2W·log₂N',
      prereq: '带宽 W 是模拟信号通道宽度（Hz），码元是一个信号波形，log₂(N) 表示 1 个波形能携带几位二进制。',
      whyNeed: '一条没有杂音的理想电话线，就算再完美，也不能无限快地往里塞信号，否则波形会糊在一起认不出来——奈奎斯特算的就是无噪情况下的极限速度天花板。',
      plain: '教程第6版/5版通用符号：W为带宽(Hz)，极限波特率B=2W，N为码元电平/相位种类数。',
      vars: 'W = 信道带宽(Hz)；B = 极限波特率(Baud，每秒波形数)；N = 电平/相位种类数；R = 极限数据速率(bps)。',
      logic: '每秒最多变化 2W 次波形（B=2W），每次波形有 N 种不同高度/相位就能代表 log₂(N) 个比特，两者相乘就是每秒最大比特数。',
      example: '例：W=3000Hz，16 相位调制(N=16)：先算 log₂(16)=4 bit；再算 R = 2 × 3000 × 4 = 24000 bps = 24 kbps。',
      trap: '注意：常见错法：① 忘记乘前面的系数 2；② 直接用 W × 16 而没对 16 取 log₂；③ 题干只问“波特率”时答案是 2W，别再乘 log₂(N)！',
      examTypes: '上午通信基础必考：“信道带宽为 3000Hz，采用 16 相位调制，无噪极限速率是多少 kbps？”',
      clozePrompt: 'R = ( ? ) · log₂(N)', clozeAns: '2W', clozeOpts: ['2W', 'W', '4W', 'W/2']
    },
    {
      id: 'f6', tag: '物理层', name: '香农定理（有噪）', formula: 'C = W·log₂(1 + S/N)',
      prereq: '先分清两个词：S/N 是“信号比噪声强多少倍”的纯比值，而题干给的 dB（分贝）是拿对数压缩过的刻度，必须先还原！',
      whyNeed: '现实里的网线和无线空气中都有杂音干扰，噪声越大，信号电平就越不敢分太密（奈氏失效），香农算出了有杂音时的绝对物理极限。',
      plain: 'W为带宽(Hz)，S/N是信噪比比值（dB=10·log₁₀(S/N)，30dB→1000，20dB→100）。',
      vars: 'W = 信道带宽(Hz，第6版官方教材标准符号，部分其他资料记作 B)；S/N = 信噪比纯倍数（无单位，S/N = 10^(dB/10)）；C = 极限信道容量(bps)。',
      logic: '括号里为什么是“1 + S/N”？当彻底没有信号（S=0）时，括号里剩 1，log₂(1)=0，算出来的容量正好是 0！',
      example: '例：W=3kHz(=3000Hz)，信噪比 30dB：先还原 30dB → S/N = 10^(30/10) = 1000；再算 log₂(1+1000) ≈ 9.97 ≈ 10；最后 C ≈ 3000 × 10 = 30000 bps = 30 kbps（精确值 ≈ 29.9 kbps）。',
      trap: '注意：常见错法：① 把 30dB 直接当成 S/N=30 代进去算；② W 忘了从 kHz 换成 Hz（差 1000 倍）！',
      examTypes: '上午超级陷阱题：题干故意给“信噪比 30dB”，必须先换算成 S/N=1000 再代入！',
      clozePrompt: '30dB 对应的信噪比 S/N = ( ? )', clozeAns: '1000', clozeOpts: ['1000', '30', '100', '300']
    },
    {
      id: 'f7', tag: '链路层', name: '以太网最小帧长', formula: 'L_min = 2 × (S / v) × R',
      prereq: '时间 = 距离 ÷ 速度（τ = S/v）；发送数据量 = 时间 × 速率。',
      whyNeed: '两台电脑在网线两端同时发数据撞车时，为了保证发送方“在把这帧发完挂电话之前”一定能听到最远端传回来的撞车回音，帧长绝不能太短！',
      plain: '必须在最远往返时间内(2τ)还在发数据，才能检测到碰撞（10M网固定64B）。',
      vars: 'S = 最大距离(m，注意 km 转 m)；v = 信号传播速度(常取 2×10⁸ m/s)；R = 链路速率(bps，Mbps 转 bps×10⁶)。',
      logic: '信号跑过去(S/v)撞车，回音再跑回来(S/v)，一共耗时 2×(S/v)；这段时间嘴巴不能停，吐出的比特数就是 2×(S/v)×R。',
      example: '例：100Mbps 网相距 2000m，v=2×10⁸m/s：往返时延 2τ = 2×2000/(2×10⁸) = 2×10⁻⁵s；最小帧长 = 2×10⁻⁵ × 100×10⁶ = 2000 bit ÷ 8 = 250 字节。',
      trap: '注意：常见错法：算出来的 2000 单位是 bit（比特），如果选项单位是字节(B)，千万别忘了除以 8！',
      examTypes: '上午单选：“100Mbps 以太网两站点相距 2000m，信号速度 2×10⁸m/s，求最小帧长多少字节？”',
      clozePrompt: 'L_min = ( ? ) × (S / v) × R', clozeAns: '2', clozeOpts: ['2', '1', '4', '8']
    },
    {
      id: 'f8', tag: '传输层', name: 'TCP 最大报文段 MSS', formula: 'MSS = MTU - 20(IP) - 20(TCP)',
      prereq: 'MTU 是网络层 IP 包（含 IP 头+载荷）在以太网上一次能运的最大尺寸（默认 1500 字节）。',
      whyNeed: '货车车厢最大装 1500B（MTU），但里面还得塞进 IP 快递单（20B）和 TCP 快递单（20B），想知道真正能装多少应用层货物（MSS），就得把两张单子扣掉。',
      plain: '标准以太网 MTU=1500 字节，扣掉 20B IP头和 20B TCP头，净载荷=1460B。',
      vars: 'MTU = 最大传输单元(以太网默认 1500 字节)；MSS = TCP 最大报文段净载荷长度。',
      logic: '为什么不扣以太网帧头 14B 和帧尾 4B？因为 MTU=1500 本身就已经把 14B+4B 刨除在外了，1500 只包含 IP 头+TCP 头+应用数据。',
      example: '例：标准以太网 MTU=1500B → MSS = 1500 - 20 - 20 = 1460 字节。',
      trap: '注意：常见错法：多减了 14B 以太网帧头和 4B FCS 算出 1442B，或者只减了 20B 算出 1480B。',
      examTypes: '上午或下午排错：问“TCP连接建立时通告的MSS一般为多少？”或“IP分片偏移量”。',
      clozePrompt: 'MTU=1500 时，标准 MSS = ( ? ) 字节', clozeAns: '1460', clozeOpts: ['1460', '1480', '1500', '1440']
    },
    {
      id: 'f9', tag: 'IP子网', name: '子网可用主机数', formula: '可用主机 = 2^h - 2',
      prereq: 'IPv4 共 32 位，掩码前缀 /n 表示前 n 位是网络位，剩下 h = 32 - n 位是主机位。',
      whyNeed: '帮一个 50 人的部门划分子网时，必须算出几个主机位才够分给每个人一台电脑。',
      plain: 'h为主机位数，减2是因为全0是网络号、全1是广播地址不能分配给主机。',
      vars: 'h = 主机位数（32 - 掩码前缀长度）；2^h = 该子网总 IP 数量。',
      logic: 'h 位二进制一共能拼出 2^h 个门牌号，但规定第一号（全 0）叫小区名（网络地址），最后一号（全 1）用来喊大喇叭（广播地址），这俩不能给电脑用，必须减 2。',
      example: '例：某部门要 50 台电脑，掩码选 /26（h=32-26=6）：总 IP = 2⁶ = 64，可用主机 = 64 - 2 = 62 台 ≥ 50（若选 /27 只有 30 台不够）。',
      trap: '注意：常见错法：题目问“可用主机数”忘了减 2；或问“总地址数”却多减了 2！',
      examTypes: '上午+下午试题一必考：给某部门 60 台主机求掩码(/26)，或求所属网段与可用范围。',
      clozePrompt: '/26 掩码可用主机数 = 2^6 - 2 = ( ? )', clozeAns: '62', clozeOpts: ['62', '64', '30', '126']
    },
    {
      id: 'f10', tag: '信安风评', name: '定量风险评估 ALE', formula: 'SLE = AV × EF · ALE = SLE × ARO',
      prereq: '定性靠高中低打分，定量就是全折算成“人民币损失多少钱”，用来算买安全设备划不划算。',
      whyNeed: '老板问你“花 5 万块买个防火墙值不值？”，你不能只说“很有必要”，得算出如果不买的话每年平均会亏多少钱（ALE）。',
      plain: '单次损失(SLE)=资产价值×暴露比例；年度损失(ALE)=单次损失×年发生次数。',
      vars: 'AV = 资产价值(元)；EF = 暴露因子(损失百分比)；SLE = 单次预期损失；ARO = 年度发生率；ALE = 年度预期损失。',
      logic: '先算“出一次事要赔多少”（总价值 × 坏掉的百分比），再乘以“一年平均出几次事”，就得到每年预期亏损额。',
      example: '例：服务器值 20 万(AV)，中勒索坏 40%(EF)，每 2 年发生 1 次(ARO=1/2=0.5)：SLE = 20×40% = 8 万；ALE = 8×0.5 = 4 万/年。',
      trap: '注意：常见错法：“每 4 年发生 1 次”时，ARO 是 1/4 = 0.25，千万别乘以 4！',
      examTypes: '信息安全必考计算：给出 AV、EF、发生周期，求 SLE / ALE 并判断安全方案净收益是否 > 0。',
      clozePrompt: 'ALE = SLE × ( ? )', clozeAns: 'ARO', clozeOpts: ['ARO', 'EF', 'AV', 'SLA']
    },
    {
      id: 'f11', tag: '硬件基础', name: '系统可靠性（串联与并联）', formula: 'R_串=R₁×R₂ · R_并=1-(1-R₁)(1-R₂)',
      prereq: '可靠度 R 是“不出故障正常工作的概率”，那么“出故障的概率”就是 1 - R。',
      whyNeed: '机房里把两台路由器一前一后连（串联）还是并排双机热备（并联），到底能让系统稳多少？靠这两个公式一算便知。',
      plain: '串联只要坏1个就全挂(全乘)；并联只有全坏才挂(1减去同时故障概率)。',
      vars: 'R₁, R₂ = 各部件自身可靠度（0~1 之间小数，如 0.9）；1-R = 单个部件故障概率。',
      logic: '串联必须“你正常 且 我也正常”，概率直接相乘（越串越不稳）；并联只要有 1 个活着就行，反过来先算“全部同时坏掉的概率 (1-R₁)(1-R₂)”，再用 1 减掉它就是系统活着概率！',
      example: '例：两个 0.9 部件并联：单个故障率 = 1-0.9 = 0.1；同时故障率 = 0.1×0.1 = 0.01；总可靠度 = 1 - 0.01 = 0.99。',
      trap: '注意：常见错法：把并联错算成 0.9 + 0.9 = 1.8（概率不可能大于 1！）。',
      examTypes: '上午第1~10题超高频送分题：给串并联混合框图求系统总可靠度。',
      clozePrompt: '两个 0.9 并联后的总可靠度 = ( ? )', clozeAns: '0.99', clozeOpts: ['0.99', '0.81', '0.90', '1.80']
    },
    {
      id: 'f12', tag: '通信基础', name: 'PCM 语音与 E1 载波速率', formula: '单路=8000Hz×8bit=64kbps · E1=32×64k=2.048Mbps',
      prereq: '奈奎斯特采样定理要求：采样频率必须 ≥ 信号最高频率的 2 倍（人声最高 4kHz → 采样 8000Hz）。',
      whyNeed: '电话线要把连续的人声变成 0/1 数字流，还得把 30 路电话捆在一根主干线上传输，这就是国际标准 E1 速率的由来。',
      plain: '话音采样固定8kHz，每样本8bit量化编码得64kbps；我国E1把32个64k时隙复用成2.048M。',
      vars: '8000Hz = 每秒采样次数；8bit = 每次量化位数；32 = E1 总时隙数（TS0 同步 + TS16 信令 + 30 路话音）。',
      logic: '1 路语音每秒采 8000 次 × 每次 8 bit = 64000 bps = 64 kbps；E1 一帧切 32 个小格子（时隙），32 × 64 kbps = 2048 kbps = 2.048 Mbps。',
      example: '例：问 E1 总速率 = 32×64k = 2.048 Mbps；问“有效话音可用速率”（扣掉 TS0/TS16）= 30×64k = 1.92 Mbps。',
      trap: '注意：常见错法：把中国/欧洲 E1（2.048Mbps）和北美 T1（1.544Mbps）选混！',
      examTypes: '上午单选：“E1 载波的数据速率是多少 Mbps？”或“30路话音复用速率是多少？”',
      clozePrompt: 'E1 载波总传输速率 = ( ? ) Mbps', clozeAns: '2.048', clozeOpts: ['2.048', '1.544', '64', '1.920']
    },
    {
      id: 'f13', tag: '网络时延', name: '发送时延与传播时延', formula: 't_发送 = L / R · t_传播 = S / v',
      prereq: '分清两个过程：“把货装上车”叫发送时延，“车在高速上跑”叫传播时延。',
      whyNeed: '发一个大文件到底慢在“网卡口太细”（带宽低），还是慢在“跨洋海底光缆太远”（物理距离长）？必须把这两个时间分开算。',
      plain: '发送时延看“数据有多长÷网卡发多快”；传播时延看“路有多远÷光速”。',
      vars: 'L = 数据长度(bit，字节要 ×8)；R = 链路带宽(bps)；S = 距离(m)；v = 光/电信号速度(2×10⁸ m/s)。',
      logic: '发送时延 = 货物体积 ÷ 装货速度 (L/R)；传播时延 = 路程 ÷ 车速 (S/v)；总单向时延 = 发送时延 + 传播时延。',
      example: '例：1000 字节帧，100Mbps 速率，距 20km：t_发送 = (1000×8)/(100×10⁶) = 0.08ms；t_传播 = 20000/(2×10⁸) = 0.1ms；总 = 0.18ms。',
      trap: '注意：常见错法：L 给了 1000 字节(Byte)，直接除以 100Mbps 忘了先乘 8 转成 bit！',
      examTypes: '上午计算：给帧长(字节)、链路速率和距离，求发送时延/传播时延/总时延。',
      clozePrompt: 't_发送 = 数据长度 L(bit) ÷ ( ? )', clozeAns: '链路速率 R', clozeOpts: ['链路速率 R', '信号速度 v', '距离 S', '2τ']
    },
    {
      id: 'f14', tag: '软件工程', name: 'PERT 三点估算工期', formula: 'T_E = (O + 4M + P) / 6',
      prereq: '项目经理估算工期不能拍脑袋，要综合“最好情况 O、最正常情况 M、最倒霉情况 P”三个数。',
      whyNeed: '写代码有时一天搞定，有时踩坑一周，怎样把三个估计值折算成一个最靠谱的期望工期？',
      plain: '最可能时间权重最高(×4)，加上乐观和悲观后除以6求加权平均工期。',
      vars: 'O = 最乐观时间；M = 最可能时间；P = 最悲观时间；T_E = 期望工期；标准差 σ = (P - O) / 6。',
      logic: '正常情况 M 最常发生所以给 4 份权重，O 和 P 各给 1 份权重，总共有 1 + 4 + 1 = 6 份，加起来除以 6 就是期望工期。',
      example: '例：O=4 天，M=7 天，P=16 天：T_E = (4 + 4×7 + 16)/6 = 48/6 = 8 天；标准差 σ = (16-4)/6 = 2 天。',
      trap: '注意：常见错法：标准差 σ = (P-O)/6，求“在 T_E + 1σ 内完成概率”是 50% + 68.26%/2 = 84.13%，不是 68.26%！',
      examTypes: '上午项目管理单选：给出 O/M/P 三个天数，算期望工期或完成概率区间。',
      clozePrompt: 'T_E = (O + ?×M + P) / 6', clozeAns: '4', clozeOpts: ['4', '2', '3', '6']
    },
    {
      id: 'f15', tag: '存储系统', name: '磁盘读取总时间', formula: 'T_总 = 平均寻道 + T_rot/2 + 数据传输',
      prereq: '机械硬盘像老式黑胶唱片机：磁头臂要左右挪到对应磁道（寻道），再等盘片转到对应扇区（旋转）。',
      whyNeed: '算机械硬盘读一个文件要多久，不能只看传输速率，磁头找路和等盘片转动的时间往往占大头。',
      plain: '磁头先找磁道(寻道)，再等盘片转半圈(平均旋转延迟)，最后读出扇区。',
      vars: 'T_rot = 磁盘转一圈时间（如 6000 转/分 = 100 转/秒 → 一圈 10ms）；平均旋转延迟 = T_rot / 2。',
      logic: '扇区可能在磁头正前方（等 0 圈）也可能刚转过去（等 1 圈），平均下来正好等半圈，所以取旋转周期的一半 T_rot / 2。',
      example: '例：转速 6000 转/分（1 圈=10ms），平均寻道 5ms：平均等待 = 5 + 10/2 = 10ms，再加上读扇区时间。',
      trap: '注意：常见错法：题目给“转一圈 10ms”，直接把 10ms 当平均旋转延迟，忘了除以 2！',
      examTypes: '上午硬件基础：给出转速、平均寻道时间和扇区读取顺序，算读取多个块的最短时间。',
      clozePrompt: '平均旋转等待延迟 = 旋转一圈时间 ÷ ( ? )', clozeAns: '2', clozeOpts: ['2', '4', '8', '1']
    },
    {
      id: 'f16', tag: '密码计算', name: 'RSA 欧拉函数与密钥关系', formula: 'n=p×q · φ(n)=(p-1)(q-1) · e·d≡1 mod φ(n)',
      articleId: 'infosec-crypto-1',
      prereq: 'mod（取模）就是小学除法求余数（如 21 mod 20 = 1）；互质就是两个数没有大于 1 的公约数。',
      whyNeed: '非对称加密要造出一对“公钥 e 锁门、私钥 d 开门”的魔法钥匙，它们之间必须满足特殊的数论余数关系才能保证“用 e 锁的刚好能用 d 解开”。',
      plain: '两个大素数相乘得模数n，减1相乘得欧拉数φ(n)，公私钥e和d互为模φ(n)乘法逆元。',
      vars: 'p, q = 两个不等素数；n = 模数；e = 公钥指数；d = 私钥指数；φ(n) = 欧拉函数值。',
      logic: '先选两个素数 p、q 乘出公开模数 n；因为只有 (p-1)(q-1) 个数和 n 互质，所以算 φ(n)=(p-1)(q-1)；最后挑 e 和 d 让它们乘起来除以 φ(n) 恰好余 1！',
      example: '例：p=3, q=11, e=7：n = 3×11 = 33；φ(n) = (3-1)×(11-1) = 20；找 d 让 7×d 除以 20 余 1 → 7×3=21≡1(mod 20) → 私钥 d = 3。',
      trap: '注意：常见错法：算 φ(n) 时忘了减 1，或者求私钥 d 时拿去 mod n(33) 而不是 mod φ(n)(20)！',
      examTypes: '信息安全上午必考计算：已知 p、q、e，求私钥 d 或用 c = m^e mod n 加密。',
      clozePrompt: 'φ(n) = (p - 1) × ( ? )', clozeAns: 'q - 1', clozeOpts: ['q - 1', 'q + 1', 'q', 'e - 1']
    },
    {
      id: 'f17', tag: '网络层', name: 'IPv4 分片载荷与片偏移', formula: '单片载荷 = ⌊(MTU-20)/8⌋×8 · 片偏移 = 起始字节 ÷ 8',
      articleId: 'ipv4-frag-arp-icmp-1',
      prereq: '以太网链路有最大传输单元 MTU（常为 1500B 或 1420B），IP 包比它大时必须把数据载荷拆成多片，且每片都要各自带 20B 首部。',
      whyNeed: '为了省 IP 首部空间，片偏移字段以“8 字节”为单位记数，所以除最后一片外，前面每片的数据载荷都必须是 8 的整数倍！',
      plain: '先扣 20B 首部算原始载荷，再算单片最大 8 字节倍数载荷，片偏移永远等于起始载荷字节除以 8。',
      vars: 'MTU = 链路最大传输单元(字节)；20 = IPv4 固定首部字节数；片偏移 = 载荷首字节位置 ÷ 8；末片 MF=0，其余 MF=1。',
      logic: '每片最大载荷不能超过 MTU - 20，且必须能被 8 整除，所以向下取 8 的最大倍数；切分后，各片载荷起点除以 8 就是 IP 首部里的片偏移值。',
      example: '例：总长 3820B 的 IP 包过 MTU=1420B 链路：原始载荷=3800B；单片最大载荷=1420-20=1400B(8的倍数)；分 3 片：1400B(偏移0,MF=1)、1400B(偏移175,MF=1)、1000B(偏移350,MF=0)。',
      trap: '注意：常见错法：① 忘记用起始字节除以 8；② 问“某片总长度”时忘了把 20B 首部加回去；③ MTU-20 不是 8 的倍数时未向下取整！',
      examTypes: '上午必考计算：给出总长度和 MTU，求分片数量、第 k 片的片偏移量、MF 位与总长度。',
      clozePrompt: 'IPv4 首部中，片偏移字段的计量单位是 ( ? ) 字节', clozeAns: '8', clozeOpts: ['8', '4', '1', '16']
    },
    {
      id: 'f18', tag: '传输层', name: 'TCP 窗口最大吞吐量', formula: '吞吐量 = 接收窗口 W / RTT',
      articleId: 'net-tcp-1',
      prereq: 'TCP 采用滑动窗口控制发送：发送方最多连续发满 1 个窗口 W 的数据后，必须等对端确认（耗时 1 个往返时延 RTT）才能继续推进。',
      whyNeed: '哪怕你买了千兆宽带，如果跨国链路 RTT 很高且 TCP 接收窗口很小，实际下载速度照样卡死——这个公式用来算受窗口限制的速度上限。',
      plain: '一个往返时间 RTT 内最多能送出一个窗口 W 的数据量，两者相除就是理论最大吞吐量。',
      vars: 'W = TCP 窗口大小（常给 KB，换算 bit 需 ×1024×8 或 ×1000×8，看题干进制）；RTT = 往返时延（ms 转 s 需 ÷1000）。',
      logic: '每过 1 个 RTT 时间周期，最多有 W 字节数据完成发送并得到确认，因此每秒最大有效流量 = W ÷ RTT。',
      example: '例：窗口 W = 64 KB（按 1000 估算约 64000 B），RTT = 100 ms (= 0.1 s)：最大吞吐量 = 64 KB / 0.1 s = 640 KB/s = 5.12 Mbps。',
      trap: '注意：常见错法：算出来的单位是 KB/s（字节/秒），选项给的是 Mbps（比特/秒），忘了乘以 8！',
      examTypes: '上午单选：“TCP 接收窗口为 20KB，往返时延 100ms，则最大吞吐量是多少 kbps / KB/s？”',
      clozePrompt: 'TCP 受窗口限制的最大吞吐量 = W ÷ ( ? )', clozeAns: 'RTT', clozeOpts: ['RTT', 'MSS', 'MTU', '2MSL']
    },
    {
      id: 'f19', tag: '路由计算', name: 'OSPF 接口开销 Cost', formula: 'Cost = ⌊参考带宽(默认100Mbps) / 接口带宽⌋（最小为 1）',
      articleId: 'routing-ospf-deepdive-1',
      prereq: 'OSPF 靠累加沿途出接口的开销（Cost）挑最短路径，开销越小路越优；默认参考带宽为 100 Mbps。',
      whyNeed: '百兆口和千兆口速度差 10 倍，必须把带宽换算成“越小越好”的开销值，才能用 Dijkstra 算法算最短路径。',
      plain: '华为/思科默认用 100Mbps 除以接口带宽并向下取整，结果小于 1 时一律按 1 算。',
      vars: '参考带宽 = 默认 100 Mbps（华为可用 bandwidth-reference 调大至 10000M）；接口带宽 = 链路速率（Mbps）。',
      logic: '百兆口 Cost = 100/100 = 1；十兆口 Cost = 100/10 = 10；但千兆口(1000M)和万兆口(10000M)算出来小于 1 都会被强行取整为 1，导致 OSPF 分不清千兆和万兆！',
      example: '例：默认参考带宽 100M 时，100M 口 Cost=1，1000M 口 Cost=1；把参考带宽改为 10000M 后，1000M 口 Cost=10，10000M 口 Cost=1！',
      trap: '注意：常见错法：以为千兆口默认 Cost 是 0.1（Cost 必须 ≥ 1 的整数！）；现代千兆/万兆骨干网必须调大参考带宽！',
      examTypes: '上午/下午路由排错：“默认配置下 100M 与 1000M 接口 OSPF 开销相同的原因及解决办法？”',
      clozePrompt: '默认参考带宽 100Mbps 下，1000Mbps 接口的 OSPF Cost = ( ? )', clozeAns: '1', clozeOpts: ['1', '0.1', '10', '100']
    },
    {
      id: 'f20', tag: '物理层', name: 'CDMA 码片正交解码', formula: '(S·T) / m ∈ { +1(发1), -1(发0), 0(未发) }',
      articleId: 'phy-cdma-mod-mux-1',
      prereq: 'CDMA 给每个站分配互不干扰的正交码片序列（把 0 写成 -1、1 写成 +1），任意两不同站码片内积都为 0。',
      whyNeed: '多个基站同一时间在同一频段一起发射无线电波，信号在空气中直接相加成混合向量 S，接收端靠内积把目标站的数据干净抠出来。',
      plain: '把收到的混合信号 S 和目标站码片 T 逐位相乘再全部相加，除以码片长度 m，看结果是 +1、-1 还是 0。',
      vars: 'S = 接收到的混合码片向量；T = 目标站码片序列（+1/-1）；m = 码片长度（如 4 位或 8 位）。',
      logic: '因为其他干扰站的码片和 T 正交（内积全消成 0），只剩下目标站自己和自己做内积：发 1 得 +m/m = +1，发 0 得 -m/m = -1，没发得 0！',
      example: '例：T=(-1,-1,-1,+1,+1,-1,+1,+1)，收到 S=(-1,+1,-3,+1,-1,-3,+1,+1)：逐位相乘求和 = 1-1+3+1-1+3+1+1 = +8 → 8/8 = +1 → 该站发了 1！',
      trap: '注意：常见错法：题干给的码片是 0/1 形式，忘了先把 0 替换成 -1 再做乘法！',
      examTypes: '上午通信基础必考：“已知 A/B/C/D 四站码片与接收信号 S，判断哪几个站发送了数据及发送的是 0 还是 1？”',
      clozePrompt: 'CDMA 规格化内积结果为 -1，代表该站点发送了比特 ( ? )', clozeAns: '0', clozeOpts: ['0', '1', '未发送', '冲突']
    },
    {
      id: 'f21', tag: '链路层', name: '滑动窗口最大尺寸与利用率', formula: 'GBN: W≤2^n-1 · SR: W≤2^(n-1) · U = W·t_f / (t_f + 2τ)',
      articleId: 'wan-hdlc-ppp-window-1',
      prereq: '帧序号用 n 位二进制编号（共 2^n 个号循环使用）；t_f = L/R 是发一帧的时间，2τ 是往返传播时延。',
      whyNeed: '一口气连发多帧能把链路塞满提速，但窗口开太大就会让新旧帧序号撞车认错，必须算出最大合法窗口和实际利用率。',
      plain: 'GBN 发送窗口最大 2^n-1，选择重传 SR 收发窗口各最大 2^(n-1)；利用率 = 窗口连发时间 ÷ 一个往返周期（最大不超过 100%）。',
      vars: 'n = 帧序号比特数；W = 发送窗口大小；t_f = 单帧发送时延(L/R)；2τ = 往返传播时延(2S/v)。',
      logic: '每个往返周期 (t_f + 2τ) 里，发送端忙着发数据的时间共 W×t_f，比值就是链路利用率；若分子大于分母则链路已满载，利用率封顶 100%。',
      example: '例：1Mbps 链路，帧长 1000bit(t_f=1ms)，2τ=9ms，3位序号 GBN(W=2³-1=7)：利用率 U = (7×1)/(1+9) = 70%。',
      trap: '注意：常见错法：① 把 3 位序号 SR 最大窗口算成 7（SR 是 2^(3-1)=4！）；② 算出的利用率 > 100% 忘了截断为 100%！',
      examTypes: '上午高频计算：“采用 4 位序号的选择重传协议，最大发送窗口是多少？”或给帧长/速率/时延求信道利用率。',
      clozePrompt: 'n 位序号下，选择重传 (SR) 协议最大发送窗口 = ( ? )', clozeAns: '2^(n-1)', clozeOpts: ['2^(n-1)', '2^n - 1', '2^n', 'n - 1']
    }
  ];

  const netCheatTips = [
    // 路由与交换 (1~8)
    { id: 1, category: '路由交换', title: 'BGP 选路 13 条黄金法则顺口溜', content: 'Preferred-Value (越大越优) > Local_Pref (默认100, 越大越优) > 路由生成(本地network>引入) > AS_Path (越短越优) > Origin (IGP>EGP>Incomplete) > MED (越小越优) > EBGP优于IBGP。' },
    { id: 2, category: '路由交换', title: 'OSPF 核心 LSA（1~5 类与 7 类）分工与作用域', content: '1类Router(本区域直连链路), 2类Network(DR发布本网段), 3类Summary(ABR跨区域通告), 4类ASBR-Summary(通告ASBR位置), 5类ASE(ASBR引入外部), 7类NSSA(NSSA区域外部转5类)；注：6类为MOSPF组播LSA，华为设备不支持且软考不考。' },
    { id: 3, category: '路由交换', title: 'OSPF 邻居状态机（广播网 7 状态 / 含 NBMA 共 8 状态）', content: 'Down -> [Attempt(仅NBMA)] -> Init (收到Hello) -> 2-Way (双向互通/选DR/BDR) -> ExStart (协商主从DBD序号) -> Exchange (交换DBD) -> Loading (LSR/LSU同步) -> Full (完全同步收敛)。' },
    { id: 4, category: '路由交换', title: '802.1Q 帧封装与 VLAN ID 规格', content: '在源MAC与Type间插入4字节Tag(TPID 0x8100占2字节, PRI占3位, CFI占1位, VID占12位，支持4096个VLAN，可用1~4094)。' },
    { id: 5, category: '路由交换', title: 'STP 生成树端口收敛状态与计时', content: '根桥比优先级(默认32768, 越小越优)+MAC；端口经历 Blocking (20s老化) -> Listening (15s转发延时) -> Learning (15s学MAC) -> Forwarding (正常转发)，收敛需30~50s。' },
    { id: 6, category: '路由交换', title: 'RSTP 快速生成树端口角色与边缘端口', content: '端口角色：根端口、指定端口、Alternate(根备份)、Backup(指定备份)；端口状态精简为 Discarding、Learning、Forwarding；Edge Port(边缘端口直连主机无需延时直通转发)。' },
    { id: 7, category: '路由交换', title: '常见动态路由协议默认优先级与管理距离', content: '华为标准优先级：直连(0) > OSPF内部(10) > IS-IS(15) > 静态路由(60) > RIP(100) > OSPF外部(150) > BGP/IBGP/EBGP(255)。Cisco AD：直连0, 静态1, EIGRP 90, OSPF 110, RIP 120, EBGP 20。' },
    { id: 8, category: '路由交换', title: 'VRRP 虚拟路由冗余协议工作机制', content: '主备网关冗余；虚拟路由ID(VRID 1~255)；虚拟MAC地址格式 00-00-5E-00-01-{VRID}；默认优先级 100(越大越优先)；心跳定时器 Advert Timer 默认 1 秒。' },

    // IP 与子网计算 (9~14)
    { id: 9, category: 'IP子网', title: 'CIDR 块大小秒杀口诀与掩码速算', content: '牢记块大小：/24=256, /25=128, /26=64, /27=32, /28=16, /29=8, /30=4。掩码末字节为 256 - 块大小，有效可用主机数为 块大小 - 2。网络地址为 IP 末字节向下取块大小整数倍。' },
    { id: 10, category: 'IP子网', title: '三大私有 IPv4 地址范围与保留网段', content: 'A类私网: 10.0.0.0/8 (10.0.0.0 ~ 10.255.255.255)；B类私网: 172.16.0.0/12 (172.16.0.0 ~ 172.31.255.255)；C类私网: 192.168.0.0/16 (192.168.0.0 ~ 192.168.255.255)。' },
    { id: 11, category: 'IP子网', title: '特殊保留 IP 地址全景必考辨析', content: '0.0.0.0(默认缺省路由/本主机)；255.255.255.255(受限本地广播)；127.0.0.1(本地环回测试)；169.254.0.0/16(DHCP分配失败后 Windows APIPA 自动私有IP)。' },
    { id: 12, category: 'IP子网', title: 'NAT / NAPT / Easy IP / NAT Server 区别', content: '静态NAT(公私网一对一)；动态NAT(多对多地址池)；NAPT(多对一，基于TCP/UDP端口复用)；Easy IP(直接使用公网出接口IP进行NAPT)；NAT Server(外网主动访问内网指定服务器端口映射)。' },
    { id: 13, category: 'IP子网', title: 'IPv6 单播地址格式与特殊前缀速记', content: '128位；::1(环回地址)；::(未指定地址)；FE80::/10(链路本地 Link-Local，局域网直连免配置)；FC00::/7(唯一本地 Unique-Local，相当于私网)；2000::/3(全球单播地址)。' },
    { id: 14, category: 'IP子网', title: 'IPv4 向 IPv6 三大过渡演进技术', content: '双栈技术(节点同时启用v4与v6协议栈，最彻底)；隧道技术(将v6报文封装在v4中穿透v4骨干网：6to4/ISATAP/GRE)；NAT-PT / NAT64(在网关处实现v4与v6报文头及地址转换)。' },

    // 物理通信与介质 (15~20)
    { id: 15, category: '物理通信', title: '香农公式 (有噪声信道极限容量换算)', content: 'C = W × log₂(1 + S/N)（W 为信道带宽 Hz）。当给出信噪比 dB 时需换算：dB = 10 lg(S/N)，常见 30dB -> S/N=1000, 20dB -> S/N=100。例：4kHz 带宽, 30dB 则 C ≈ 4k × 9.97 ≈ 40 kbps。' },
    { id: 16, category: '物理通信', title: '奈奎斯特准则 (无噪声信道极限速率)', content: 'R = 2W × log₂(N) = B × log₂(N) (bps)。W 为理想低通带宽(Hz)，极限波特率 B = 2W，N 为码元电平/相位种类数。例：3kHz 无噪信道，16电平 QAM，极限速率 = 2 × 3000 × log₂(16) = 24 kbps。' },
    { id: 17, category: '物理通信', title: '以太网争用期与最小帧长 64 字节推导', content: '争用期 2τ = 2 × (S / v)。最小帧长 L_min = 2τ × R。在 10Mbps 以太网中，51.2μs × 10Mbps = 512 bit = 64 Byte。小于 64 字节判定为冲突残帧(Collision Fragment)并丢弃。' },
    { id: 18, category: '物理通信', title: '单模光纤 vs 多模光纤性能全景对比', content: '单模(黄色外皮, 芯径 8~10μm, 使用半导体激光器 LD 为光源, 模间色散极小, 传输距离远至数十公里)；多模(橙色外皮, 芯径 50/62.5μm, 使用发光二极管 LED 为光源, 模间色散大, 距离短通常<2km)。' },
    { id: 19, category: '物理通信', title: '双绞线 568A 与 568B 线序与跳线标准', content: 'T568A: 白绿-绿-白橙-蓝-白蓝-橙-白棕-棕；T568B: 白橙-橙-白绿-蓝-白蓝-绿-白棕-棕(1与3互换，2与6互换)。直通线两端均为568B(异种设备)；交叉线一端568A一端568B(同种设备，现网已普遍支持 Auto-MDIX)。' },
    { id: 20, category: '物理通信', title: 'E1 与 T1 数字载波多路复用参数', content: 'E1标准(欧洲/中国)：32时隙(TS0帧同步, TS16传信令)，每个时隙8位采样8000次/s=64kbps，总速率 2.048 Mbps；T1标准(北美/日本)：24时隙，总速率 1.544 Mbps。' },

    // 网络安全与协议 (21~26)
    { id: 21, category: '网络安全', title: '对称加密 vs 非对称加密体系特征', content: '对称加密(加解密同一密钥，计算极速，适合大量数据传输：DES 分组64位/有效密钥56位, 3DES 112/168位, AES 128/192/256位, 国密SM4 128位)；非对称加密(公私钥配对，运算慢适合密钥分发：RSA, ECC, DSA, 国密SM2)。' },
    { id: 22, category: '网络安全', title: '数字签名与防抵赖机制解密', content: '数字签名实现身份认证与防抵赖(发送方用【自己的私钥】签名，接收方用【发送方的公钥】验证)；数据加密实现机密性(用【接收方的公钥】加密，【接收方的私钥】解密)。' },
    { id: 23, category: '网络安全', title: 'IPsec 核心协议 AH vs ESP 报文封装', content: 'AH (协议号51, 提供数据源认证和完整性校验, 【不提供数据加密】)；ESP (协议号50, 提供完整性、认证以及【数据加密】)；IKE (UDP 500, 协商密钥与建立SA)；传输模式保护载荷，隧道模式保护整包。' },
    { id: 24, category: '网络安全', title: '华为 ACL 访问控制列表编号与匹配规则', content: '基本 ACL (2000~2999, 仅匹配源 IP)；高级 ACL (3000~3999, 匹配源/目的 IP、协议号及 TCP/UDP 端口号)；二层 ACL (4000~4999, 匹配源/目的 MAC)。匹配顺序默认为 config(配置顺序)。' },
    { id: 25, category: '网络安全', title: '常见网络应用协议默认端口号速记', content: 'DNS(53 UDP/TCP), DHCP(67服务器/68客户端), HTTP(80), HTTPS(443), FTP(20数据/21控制), SSH(22), Telnet(23), SMTP(25), POP3(110), IMAP(143), SNMP(161代理/162Trap), NTP(123)。' },
    { id: 26, category: '网络安全', title: '国家网络安全等级保护 2.0 五级分类', content: '一级自主保护；二级指导保护(县级/一般系统)；三级监督保护(地市级核心/重要政企门户)；四级强制保护(省级重要基础设施/国家核心节点)；五级专控保护(国家命脉与最高国防秘密)。' },

    // 华为实操与 CLI (27~32)
    { id: 27, category: '华为实操', title: '华为 Trunk 与 PVID 关键命令', content: 'port link-type trunk; port trunk allow-pass vlan 10 20; port link-type access; port default vlan 10; port trunk pvid vlan 10 (修改Trunk原生默认VLAN，进入打Tag出剥离Tag)。' },
    { id: 28, category: '华为实操', title: '华为静态浮动路由与链路冗余配置', content: 'ip route-static 0.0.0.0 0.0.0.0 192.168.1.1 (主路由，默认优先级60)；ip route-static 0.0.0.0 0.0.0.0 192.168.2.1 preference 70 (浮动备用路由，数值越大优先级越低，主链路失效自动切换)。' },
    { id: 29, category: '华为实操', title: '华为 OSPF 区域宣告与反掩码规范', content: 'ospf 1 router-id 1.1.1.1; area 0; network 192.168.1.0 0.0.0.255 (注意 OSPF 区域宣告中必须使用反掩码 / Wildcard Mask，0表示严格匹配，255表示任意匹配)。' },
    { id: 30, category: '华为实操', title: '华为 NAT Server 端口映射命令实操', content: 'interface GigabitEthernet 0/0/1; nat server protocol tcp global 202.100.1.1 80 inside 192.168.1.100 80 (外网公网用户访问 202.100.1.1:80 自动重定向至内网 Web 服务器)。' },
    { id: 31, category: '华为实操', title: '华为单臂路由与 Dot1q 子接口配置', content: 'interface GigabitEthernet 0/0/1.10; dot1q termination vid 10; ip address 192.168.10.1 255.255.255.0; arp broadcast enable (单臂路由子接口必须显式开启 ARP 广播转发)。' },
    { id: 32, category: '华为实操', title: '华为 DHCP 地址池与排他保留配置', content: 'ip pool POOL1; network 192.168.1.0 mask 255.255.255.0; gateway-list 192.168.1.1; dns-list 114.114.114.114; excluded-ip-address 192.168.1.2 192.168.1.10 (排除保留地址池)。' },

    // 系统与存储 (33~36)
    { id: 33, category: '系统存储', title: 'RAID 磁盘阵列容错、利用率与坏盘极限', content: 'RAID 0(无容错100%)；RAID 1(镜像50%)；RAID 5(分布式奇偶校验，利用率(N-1)/N，允许坏1块盘)；RAID 6(双重校验，利用率(N-2)/N，允许坏2块盘)；RAID 10(先镜像后条带50%，每组镜像坏1块)。' },
    { id: 34, category: '系统存储', title: '指令流水线周期、执行时间与吞吐率', content: '流水线周期 Δt 为各子过程最大耗时。k段流水线执行n条指令理论耗时：T = (t1 + t2 + ... + tk) + (n-1) × Δt；流水线吞吐率 TP = n / T；最大吞吐率 TP_max = 1 / Δt。' },
    { id: 35, category: '系统存储', title: '海明码校验位公式与检纠错能力', content: '2^r ≥ k + r + 1 (k为数据位长度，r为校验位位数)。海明码码距 d ≥ 2 可检错1位；码距 d ≥ 3 可纠错1位或检错2位。校验位放在 2^(i-1) 的位置(1, 2, 4, 8...)。' },
    { id: 36, category: '系统存储', title: '综合布线七大子系统划分标准（GB 50311-2016 新国标）', content: '工作区子系统(终端到信息插座)；配线/水平子系统(楼层配线架到工作区)；干线/垂直子系统(设备间到各楼层管理间)；设备间子系统(放置核心交换机主机)；进线间子系统(外部光缆入楼入口，第6版新国标新增)；管理子系统(配线架跳线)；建筑群子系统(楼栋间光缆)。' },

    // 无线与前沿 (37~39)
    { id: 37, category: '无线前沿', title: 'WLAN 企业无线架构与 CAPWAP 协议', content: 'AC + Fit AP 瘦AP架构；CAPWAP 隧道：控制隧道端口 UDP 5246，数据隧道端口 UDP 5247；组网方式：直连式组网 vs 旁挂式组网；转发模式：直接转发(本地转发) vs 隧道转发(集中转发到AC)。' },
    { id: 38, category: '无线前沿', title: 'SDN 软件定义网络三层架构与接口', content: '应用层(业务软件)、控制层(SDN控制器)、基础设施层(转发设备数据面)。控制与转发严格解耦；南向接口(控制器下发流表到交换机：OpenFlow, NETCONF)；北向接口(向上层业务提供 RESTful API)。' },
    { id: 39, category: '无线前沿', title: '数据中心 VxLAN 报文封装与 VNI 规范', content: '大二层虚拟化；采用 MAC-in-UDP 封装；外层 UDP 目标端口为 4789；VNI (VxLAN Network Identifier) 长度为 24 位，支持多达 1600 万个隔离虚拟网络租户(解决802.1Q 4096限制)。' },

    // 英语专项 (40)
    { id: 40, category: '英语专项', title: '71~75 专业英语完形填空核心必背高频词', content: 'Bandwidth (带宽), Throughput (吞吐量), Latency (延迟), Jitter (抖动), Redundancy (冗余), Vulnerability (漏洞/脆弱性), Handshake (握手), Encapsulation (封装), Firewall (防火墙), Authentication (认证)。' }
  ];

  const secCheatTips = [
    { id: 1, category: '密码与国密', title: '国密算法 SM2 / SM3 / SM4 核心定位', content: 'SM2 = 非对称加密/签名(基于ECC 256位)；SM3 = 密码杂凑算法(输出256位/32字节)；SM4 = 对称分组密码(分组128位/密钥128位)。' },
    { id: 2, category: '密码与国密', title: 'RSA 算法公私钥推导与欧拉函数', content: 'n = p×q，φ(n) = (p-1)(q-1)，选 e 与 φ(n) 互素，私钥 d 满足 e×d ≡ 1 mod φ(n)；加密 c = m^e mod n，解密 m = c^d mod n。' },
    { id: 3, category: '密码与国密', title: '数字签名与数字信封流程', content: '数字签名用发送方【私钥】签名、接收方【公钥】验签（抗抵赖+完整性）；数字信封用对称密钥加密正文，再用接收方公钥加密对称密钥。' },
    { id: 4, category: '系统加固', title: 'Linux 权限掩码 umask 与 SUID 特殊位', content: '目录默认 777-umask，文件默认 666-umask；SUID(4) 临时以所有者权限执行；Sticky Bit(1) 如 /tmp(1777) 仅本人/root可删。' },
    { id: 5, category: '系统加固', title: 'Kerberos 认证三阶段与票据', content: '客户端向 AS 申请 TGT(票据授予票据) -> 凭 TGT 向 TGS 申请 ST(服务票据) -> 凭 ST 访问目标服务器（默认端口 UDP/TCP 88）。' },
    { id: 6, category: '系统加固', title: '缓冲区溢出三大核心防护机制', content: 'DEP/NX（数据执行保护，栈内存不可执行）、ASLR（地址空间布局随机化）、Stack Canary（函数返回前校验栈金丝雀值）。' },
    { id: 7, category: '网络安全', title: 'TLS 1.3 相比 TLS 1.2 核心改进', content: '握手缩减为 1-RTT（支持 0-RTT）；废除静态 RSA 密钥交换，强制使用 ECDHE/DHE 实现前向安全性(PFS)；淘汰 RC4/MD5/SHA1/CBC。' },
    { id: 8, category: '网络安全', title: 'IDS / IPS / WAF / 堡垒机部署定位', content: 'IDS 旁路镜像只告警不阻断；IPS 串联在线实时阻断；WAF 专防 7 层 Web 攻击；堡垒机负责 4A 统一运维审计。' },
    { id: 9, category: '网络安全', title: 'IPSec AH vs ESP 与隧道模式', content: 'AH(协议号51) 仅认证不加密；ESP(协议号50) 加密+认证且支持 NAT 穿越；网关到网关 VPN 用隧道模式（封装新公网 IP 头）。' },
    { id: 10, category: '应用攻防', title: 'SQL 注入 / XSS / CSRF / SSRF 治本防线', content: 'SQLi 用 PreparedStatement 预编译；XSS 用 HTML 编码 + HttpOnly + CSP；CSRF 用 Anti-CSRF Token + SameSite；SSRF 禁内网IP/元数据。' },
    { id: 11, category: '应用攻防', title: '访问控制 BLP 模型 vs Biba 模型', content: 'BLP 保护【机密性】口诀：不上读、不下写(No Read Up, No Write Down)；Biba 保护【完整性】口诀：不下读、不上写。' },
    { id: 12, category: '法规与风评', title: '等保 2.0 测评周期与日志留存红线', content: '日志留存不少于 6 个月；等保三级定级后 10 个工作日内备案，每年至少测评 1 次；等保四级每半年至少测评 1 次。' },
    { id: 13, category: '法规与风评', title: '应急响应 PDCERF 六阶段模型', content: '准备(P) -> 检测(D) -> 抑制(C，先隔离断网不直接关机) -> 根除(E) -> 恢复(R) -> 总结(F)。' },
    { id: 14, category: '法规与风评', title: '定量风险评估 SLE 与 ALE 公式', content: 'SLE(单次预期损失) = 资产价值(AV) × 暴露因子(EF)；ALE(年度预期损失) = SLE × 年度发生率(ARO)。' }
  ];


  const netFlashcards = [
    { cat: '路由定时器', q: 'OSPF 广播网络 Hello / Dead 默认间隔？', a: '10s / 40s', tip: 'NBMA 网络为 30s / 120s；Dead 时间通常为 Hello 的 4 倍。' },
    { cat: '路由定时器', q: 'RIP 路由更新 / 无效 / 垃圾回收定时器？', a: '30s / 180s / 120s', tip: 'RIPv2 组播地址 224.0.0.9，最大跳数 15（16 不可达）。' },
    { cat: 'OSPF 核心', q: 'OSPF 五大报文与七大状态机顺序？', a: 'Hello/DD/LSR/LSU/LSAck · Down→Init→2-Way→ExStart→Exchange→Loading→Full', tip: '邻接关系停在 2-Way 正常（DRother 之间）；停在 ExStart 多为 MTU 不一致。' },
    { cat: 'OSPF LSA', q: '1~5 类及 7 类 LSA 的产生者与传播范围？', a: '1/2类区域内 · 3类ABR区域间 · 4/5类ASBR全AS · 7类NSSA转5类', tip: 'Stub 区域过滤 4/5 类 LSA 并下发默认路由；Totally Stub 连 3 类也过滤。' },
    { cat: 'BGP 路由', q: 'BGP 选路前 4 条核心规则顺序？', a: '1.PrefVal(华为私有) → 2.Local_Pref → 3.本地始发 → 4.AS_Path最短', tip: '记忆口诀：优先私有(PrefVal)看本地(Local_Pref)，自己生成AS短，Origin/MED比完IBGP/EBGP。' },
    { cat: '数据链路层', q: '以太网最小帧长与最大 MTU？', a: '64 字节 / 1500 字节', tip: '10Mbps 以太网争用期 51.2μs（100Mbps 为 5.12μs）决定最小帧长 64B；TCP MSS = 1500 - 40 = 1460B。' },
    { cat: 'STP / RSTP', q: 'STP Hello / Forward Delay / Max Age？', a: '2s / 15s / 20s', tip: '传统 802.1D 收敛需 30~50s；802.1w RSTP 通过 P/A 机制秒级收敛。' },
    { cat: 'RSTP 端口', q: 'RSTP 四种端口角色与三种端口状态？', a: '根端口/指定端口/Alternate(根备份)/Backup(指定备份) · Discarding/Learning/Forwarding', tip: '边缘端口 Edge Port 直连主机无需 30s 延时直接进入 Forwarding。' },
    { cat: '协议号与端口', q: 'OSPF / ICMP / GRE / ESP / AH 的 IP 协议号？', a: '89 / 1 / 47 / 50 / 51', tip: 'TCP=6, UDP=17, VRRP=112，协议号与端口号不要混淆！' },
    { cat: '协议号与端口', q: 'BGP / SSH / Telnet / HTTPS / SNMP 端口号？', a: '179 / 22 / 23 / 443 / 161·162', tip: 'BGP 基于 TCP 179；SNMP 查询用 UDP 161，Trap 告警用 UDP 162。' },
    { cat: '应用层端口', q: 'FTP 控制与数据端口 / DNS / DHCP / SMTP·POP3？', a: 'FTP 21·20 / DNS 53 / DHCP 67·68 / SMTP 25·POP3 110', tip: 'DHCP 服务端监听 UDP 67，客户端监听 UDP 68。' },
    { cat: '组播地址', q: 'OSPF 所有路由器 / DR·BDR / VRRP 组播地址？', a: '224.0.0.5 / 224.0.0.6 / 224.0.0.18', tip: 'RIPv2=224.0.0.9；全主机=224.0.0.1；全路由器=224.0.0.2。' },
    { cat: 'IPv4 子网', q: '掩码 /25 ~ /30 对应的块大小与可用主机数？', a: '/25(128/126) · /26(64/62) · /27(32/30) · /28(16/14) · /29(8/6) · /30(4/2)', tip: '点对点路由器互联最省 IP 的掩码是 /30（255.255.255.252）。' },
    { cat: 'IPv4 私网', q: 'A / B / C 类私有 IP 地址范围？', a: '10.0.0.0/8 · 172.16.0.0~172.31.255.255 · 192.168.0.0/16', tip: 'APIPA 自动私有地址是 169.254.0.0/16（DHCP 失败时分配）。' },
    { cat: 'IPv6 地址', q: 'IPv6 链路本地 / 唯一本地 / 全球单播前缀？', a: 'FE80::/10 · FC00::/7(FD00::/8) · 2000::/3', tip: '环回地址 ::1/128；未指定地址 ::/128；所有节点组播 FF02::1。' },
    { cat: 'TCP 拥塞控制', q: '慢开始、拥塞避免、超时与 3 次重复 ACK 处理？', a: '慢开始×2 · 拥塞避免+1 · 超时ssthresh减半cwnd=1 · 3重复ACK直接cwnd=新ssthresh', tip: 'TIME_WAIT 状态等待 2MSL（确保最后 ACK 到达及旧报文消逝）。' },
    { cat: '无线网络', q: '802.11a / b / g / n / ac / ax 工作频段？', a: 'a/ac:5GHz · b/g:2.4GHz · n/ax:双频', tip: '2.4GHz 互不重叠信道只有 1、6、11（共3个）；CAPWAP 控制 UDP 5246/数据 5247。' },
    { cat: '光纤传输', q: '单模光纤 (SMF) 与多模光纤 (MMF) 核心区别？', a: '单模激光/细芯(9μm)/远(数十km) · 多模LED/粗芯(50·62.5μm)/近(≤2km)', tip: '1000BASE-LX 单模可达 5km+，1000BASE-SX 多模约 550m。' },
    { cat: '物理层公式', q: '奈氏准则（无噪）与香农定理（有噪）公式？', a: '奈氏 R = 2W·log₂N · 香农 C = W·log₂(1+S/N)', tip: 'W 为信道带宽(Hz)，极限波特率 B=2W；信噪比换算：30dB → S/N=1000；20dB → S/N=100；10dB → S/N=10。' },
    { cat: '综合布线', q: '双绞线最大传输距离与 T568B 线序？', a: '100 米（水平90m+跳线10m）· 白橙 橙 白绿 蓝 白蓝 绿 白棕 棕', tip: 'T568A 与 T568B 互换 1↔3、2↔6（绿橙对调）。' },
    { cat: '华为优先级', q: '华为 VRP 直连 / OSPF内部 / 静态 / OSPF外部 / IBGP 路由优先级？', a: '0 / 10 / 60 / 150 / 255', tip: '数值越小越优先！浮动静态路由通常把 preference 设成 >60（如 100）。' },
    { cat: '华为 VRP', q: '华为配置 Trunk 放行 VLAN 10~20 命令？', a: 'port link-type trunk · port trunk allow-pass vlan 10 to 20', tip: 'Hybrid 接口指定不带标签：port hybrid untagged vlan X。' },
    { cat: 'VRRP', q: 'VRRP 默认优先级与虚拟 MAC 格式？', a: '默认 100 · 00-00-5E-00-01-{VRID}', tip: '优先级 0 表示 Master 主动退位；255 仅 IP 地址拥有者可用。' },
    { cat: 'DHCP 中继', q: '跨网段获取 IP 时 DHCP Relay 核心命令？', a: 'dhcp enable · dhcp select relay · dhcp relay server-ip x.x.x.x', tip: 'DHCP 四步曲 DORA：Discover(广播) → Offer → Request(广播) → ACK。' },
    { cat: 'ACL 编号', q: '华为基本 ACL / 高级 ACL / 二层 ACL 编号范围？', a: '2000~2999 · 3000~3999 · 4000~4999', tip: '基本 ACL 仅匹配源 IP；高级 ACL 可匹配源目 IP、协议与端口；默认匹配顺序 config。' },
    { cat: 'NAT 转换', q: '静态 NAT / NAPT / Easy IP / NAT Server 区别？', a: '1对1 / 多对1端口复用 / 复用出接口公网IP / 外网主动访问内网映射', tip: 'NAT Server 命令：nat server protocol tcp global 公网IP 端口 inside 私网IP 端口。' },
    { cat: '硬件与系统', q: '流水线执行 n 条指令总时间与海明码校验位公式？', a: 'T = 首条耗时 + (n-1)×Δt（等长分段为 (k+n-1)×Δt） · 2^r ≥ k+r+1', tip: '各段不等长时必须用首条总耗时 + (n-1)×最大段！8 位数据需 4 位海明校验位，16 位需 5 位；海明码可纠1检2。' },
    { cat: 'RAID 阵列', q: 'RAID 5 与 RAID 6 磁盘利用率与容错盘数？', a: 'RAID5:(N-1)/N 坏1盘 · RAID6:(N-2)/N 坏2盘', tip: 'RAID 10 利用率 50%，兼顾高性能与高可靠。' },
    { cat: 'SDN 与 VxLAN', q: 'VxLAN 封装方式、UDP 端口与 VNI 位数？', a: 'MAC-in-UDP · UDP 4789 · 24位 VNI(支持1600万租户)', tip: 'SDN 南向接口常见 OpenFlow / NETCONF，北向接口 RESTful API。' },
    { cat: 'Linux 服务', q: 'Linux BIND DNS 主配置与 DHCP 主配置路径？', a: '/etc/named.conf · /etc/dhcp/dhcpd.conf', tip: 'DNS 反向区域域名需倒写 IP（如 1.168.192.in-addr.arpa）配 PTR 记录。' },
    { cat: '等保 2.0', q: '等保二级/三级/四级测评周期与网络日志留存？', a: '二级2年 · 三级每年(10工作日内备案) · 四级每半年 · 日志≥6个月', tip: '安全措施需遵循“三同步”：同步规划、同步建设、同步使用。' },
    { cat: '存储与备份', q: 'NAS 与 SAN 核心协议区别？', a: 'NAS 文件级(NFS/CIFS) · SAN 块级(FC/iSCSI)', tip: '增量备份恢复慢但省空间；差异备份占空间多但只需全量+最后一次差异即可恢复。' },
    { cat: '计算机组成', q: '8位二进制补码的表示范围是多少？', a: '-128 ~ +127', tip: 'n位补码范围 -2^(n-1) ~ +2^(n-1)-1；-128 的8位补码为 10000000（无对应原码）。' },
    { cat: '计算机组成', q: '程序查询、中断与 DMA 传输方式的核心区别？', a: 'DMA 不经 CPU 干预，直接在内存与外设间成块传送', tip: 'DMA 仅在传送开始和结束时请求 CPU 处理，大幅降低 CPU 占用率。' },
    { cat: '操作系统', q: '页面置换算法中会产生 Belady 异常的是哪个？', a: 'FIFO（先进先出）算法', tip: 'LRU（最近最久未使用）和 OPT（最佳置换）不会出现分配物理块越多缺页越多的 Belady 异常。' },
    { cat: '存储计算', q: 'Cache 平均访存时间计算公式？', a: 't = h × t_c + (1 - h) × t_m', tip: 'h 为 Cache 命中率，t_c 为 Cache 访问周期，t_m 为主存访问周期。' },
    { cat: '存储系统', q: '磁盘读取数据的总时间由哪三部分组成？', a: '平均寻道时间 + 平均旋转延迟(T_rot/2) + 数据传输时间', tip: '7200 转/分的磁盘旋转一圈约 8.33ms，平均旋转延迟取一半约 4.17ms。' },
    { cat: '操作系统', q: 'PV 操作中 P(S) 与 V(S) 分别做什么？', a: 'P(S)：S=S-1（S<0阻塞等待） · V(S)：S=S+1（S≤0唤醒）', tip: '信号量 S 初始值为可用资源数；互斥信号量初值一般设为 1。' },
    { cat: '知识产权', q: '软件著作权（自然人 vs 法人作品）保护期？', a: '自然人：终生+死后50年 · 法人/组织：首次发表后50年', tip: '软件著作权自开发完成之日起自动产生，无需登记即受保护；署名权保护期不受限制。' },
    { cat: '知识产权', q: '发明、实用新型、外观设计专利的保护期限？', a: '发明 20 年 · 实用新型 10 年 · 外观设计 15 年', tip: '专利权保护期均自“申请日”起计算（不是授权日！），到期不续展。' },
    { cat: '知识产权', q: '职务作品（利用单位物质条件完成）的著作权归谁？', a: '著作权归单位，作者仅享有署名权', tip: '若两个以上单位/个人合作开发，无约定时共同享有著作权。' },
    { cat: '软件工程', q: '软件模块设计的黄金原则与最佳组合？', a: '高内聚、低耦合（功能内聚最好，非直接/数据耦合最好）', tip: '最差耦合是“内容耦合”，最差内聚是“偶然内聚”。' },
    { cat: '软件工程', q: '黑盒测试与白盒测试的典型代表方法？', a: '黑盒：等价类/边界值/因果图 · 白盒：语句/判定/条件/路径覆盖', tip: '白盒覆盖强度从弱到强：语句 < 判定(分支) < 条件 < 判定/条件 < 路径覆盖。' },
    { cat: '项目管理', q: 'PERT 三点估算期望工期公式？', a: 'T_E = (O + 4M + P) / 6', tip: 'O=乐观工期，M=最可能工期，P=悲观工期；标准差 σ = (P - O) / 6。' },
    { cat: '编码效率', q: '曼彻斯特、4B/5B、8B/10B、64B/66B 编码效率？', a: '曼彻斯特 50% · 4B/5B 80% · 8B/10B 80% · 64B/66B ≈97%', tip: '100BASE-TX 先做 4B/5B（125MBaud）再做 MLT-3；千兆网常用 8B/10B；万兆网用 64B/66B。' },
    { cat: '通信基础', q: 'PCM 语音采样定理与单路话音速率？', a: 'f_s ≥ 2f_max · 8000Hz × 8bit = 64 kbps', tip: '中国 E1 载波含 32 个 64k 时隙（30话路+同步+信令）= 2.048 Mbps；北美 T1 = 1.544 Mbps。' },
    { cat: '复用技术', q: 'FDM、TDM、WDM、CDMA 各自复用维度？', a: 'FDM频分 · TDM时分 · WDM波分(光纤) · CDMA码分(正交码片)', tip: 'CDMA 允许所有用户在同一时间使用同一频段，靠正交码片序列内积为 0 分离信号。' },
    { cat: '网络层协议', q: 'ICMP 常用报文类型号（Echo请求/应答/不可达/超时）？', a: 'Request=8 · Reply=0 · 目的不可达=3 · 超时=11', tip: 'Ping 使用 Type 8 和 Type 0；Tracert 依赖沿途路由器回送 Type 11 超时报文。' },
    { cat: 'IPv4 报头', q: 'IPv4 首部长度范围、IHL 单位与分片偏移单位？', a: '20~60B · IHL 单位 4 字节 · 片偏移单位 8 字节', tip: '除最后一个分片外，前面每个 IP 分片的数据部分长度必须是 8 的整数倍！' },
    { cat: '链路层协议', q: 'HDLC 帧定界符与 PPP 协议两种认证方式？', a: 'HDLC定界符 01111110(0x7E) · PPP认证 PAP(明文2次) / CHAP(MD5挑战3次)', tip: 'HDLC 连续 5 个 1 后插 0（零比特填充）；CHAP 使用三次握手加密认证更安全。' },
    { cat: 'VLAN 间路由', q: '单臂路由与三层交换机实现 VLAN 间通信核心命令？', a: '单臂：dot1q termination vid X · 三层交换：interface Vlanif X', tip: '华为单臂路由子接口下别忘了配 arp broadcast enable 开启 ARP 广播功能！' },
    { cat: '链路聚合', q: '华为 Eth-Trunk 两种工作模式与优势？', a: '手工负载分担(mode manual) · LACP 静态模式(mode lacp-static)', tip: 'Eth-Trunk 可增加带宽、提高可靠性、实现负载分担；LACP 支持 M:N 备份。' },
    { cat: '网管协议', q: 'SNMP v1 / v2c / v3 核心安全差异？', a: 'v1/v2c 仅用明文团体字(Community) · v3 支持认证与加密', tip: 'SNMP 管理端默认接收 Trap 的端口是 UDP 162，查询代理端口是 UDP 161。' },
    { cat: 'OSPF 区域', q: 'Stub、Totally Stub、NSSA、Totally NSSA 过滤哪些 LSA？', a: 'Stub滤4/5 · Totally Stub滤3/4/5 · NSSA滤4/5容7 · Totally NSSA滤3/4/5容7', tip: 'Area 0 为骨干区域，所有非骨干区域必须与骨干区域相连（否则需配 Virtual-link）。' },
    { cat: 'DNS 记录', q: 'DNS A、AAAA、CNAME、MX、NS、PTR 记录作用？', a: 'A(IPv4) · AAAA(IPv6) · CNAME(别名) · MX(邮件) · NS(域名服务器) · PTR(反向解析)', tip: 'DNS 递归查询用于客户端→本地DNS，迭代查询用于本地DNS→根/顶级/权威DNS。' },
    { cat: 'ARP 变种', q: '免费 ARP（Gratuitous ARP）与代理 ARP 作用？', a: '免费ARP：检测IP冲突/更新MAC缓存 · 代理ARP：路由器代答跨网段ARP', tip: '免费 ARP 请求报文中的源 IP 与目的 IP 填写的都是主机自己的 IP。' },
    { cat: '运维排错', q: 'Windows / Linux 查看 ARP 缓存与路由表命令？', a: 'ARP：arp -a · 路由表：route print (Win) / ip route (Linux)', tip: '排查局域网 ARP 欺骗时可用 arp -a 检查网关 IP 对应的 MAC 是否异常或重复。' },
    { cat: '运维排错', q: 'netstat 查看端口监听与连接状态常用参数？', a: 'netstat -ano (Win) / netstat -tulnp 或 ss -tulnp (Linux)', tip: '-a 所有连接，-n 数字显示IP/端口，-o/-p 显示占用进程 PID/名称。' },
    { cat: '运维排错', q: 'tracert / traceroute 探测路径跳数的底层原理？', a: '依次发送 TTL=1, 2, 3... 的数据包，收集沿途 ICMP 超时回复', tip: 'Windows tracert 默认发 ICMP Echo，Linux traceroute 默认发高端口 UDP 包。' },
    { cat: '抓包分析', q: 'Linux tcpdump 抓取 eth0 网卡 80 端口与指定主机流量命令？', a: 'tcpdump -i eth0 host 192.168.1.10 and port 80', tip: '加 -nn 可禁止域名与端口名解析，-w dump.pcap 可保存供 Wireshark 分析。' }
  ];

  const secFlashcards = [
    { cat: '国密算法', q: '国密 SM2 / SM3 / SM4 算法类型与长度？', a: 'SM2非对称(ECC 256位) · SM3哈希(256位/32B) · SM4对称(128位分组/密钥)', tip: 'SM9 为标识密码算法（IBC），无需传统数字证书即可实现身份认证。' },
    { cat: '对称加密', q: 'DES / 3DES / AES 密钥与分组长度？', a: 'DES(64位分组/56位有效密钥) · AES(128位分组/128·192·256位密钥)', tip: '分组模式中 ECB 相同明文块密文相同不安全；CBC/CTR/GCM 更安全（GCM 兼顾认证）。' },
    { cat: 'RSA 推导', q: 'RSA 算法模数 n、欧拉函数 φ(n) 与私钥 d 公式？', a: 'n=p×q · φ(n)=(p-1)(q-1) · e×d ≡ 1 mod φ(n)', tip: '加密 c = m^e mod n，解密 m = c^d mod n；安全性基于大整数质因数分解难题。' },
    { cat: 'PKI 与签名', q: '数字签名与数字信封分别用谁的什么密钥？', a: '签名：发方私钥签/公验证 · 信封：对称加密正文 + 收方公钥加密对称密钥', tip: '数字签名保障完整性与抗抵赖；CA 用自己私钥签发数字证书。' },
    { cat: '访问控制', q: 'BLP 模型与 Biba 模型的核心读写口诀？', a: 'BLP(机密性)：不上读/不下写 · Biba(完整性)：不下读/不上写', tip: 'DAC 自主访问控制、MAC 强制访问控制（BLP/Biba）、RBAC 基于角色访问控制。' },
    { cat: 'Linux 安全', q: 'umask=022 时新建目录与文件默认权限？', a: '目录 755 (rwxr-xr-x) · 文件 644 (rw-r--r--)', tip: 'SUID(4) 临时获取所有者权限，排查命令 find / -perm -4000。' },
    { cat: 'SSH 加固', q: 'Linux /etc/ssh/sshd_config 禁用 root 与密码登录参数？', a: 'PermitRootLogin no · PasswordAuthentication no', tip: '修改后需重启 sshd 服务生效，建议同时改非默认端口或限制 AllowUsers。' },
    { cat: 'Kerberos', q: 'Kerberos 认证三大组件与核心票据流程？', a: 'AS(发TGT) → TGS(发ST) → 应用服务器(校验ST)', tip: '默认端口 88；依赖严格的时间同步（通常容忍 ≤5 分钟时钟偏差）防重放。' },
    { cat: '内存防护', q: '缓冲区溢出漏洞的三大系统级防御机制？', a: 'DEP/NX(栈不可执行) · ASLR(地址随机化) · Stack Canary(栈金丝雀)', tip: '编译期开启 /GS 或 -fstack-protector 可检测栈溢出篡改返回地址。' },
    { cat: 'TLS 1.3', q: 'TLS 1.3 相比 TLS 1.2 的核心安全升级？', a: '1-RTT握手 · 废除静态RSA强制ECDHE(PFS前向保密) · 淘汰RC4/MD5/SHA1', tip: 'ServerHello 之后的全部握手消息均已加密，隐私性大幅提升。' },
    { cat: 'IPSec VPN', q: 'IPSec 中 AH 与 ESP 协议号及功能差异？', a: 'AH(51)仅认证不加密 · ESP(50)加密+认证且支持NAT穿越', tip: 'Site-to-Site 网关 VPN 必须使用隧道模式（封装新公网 IP 头）。' },
    { cat: '802.1X', q: '802.1X 准入控制三大角色与底层协议？', a: 'Supplicant(申请者) · Authenticator(交换机) · RADIUS(认证服务器)', tip: '客户端与交换机间跑 EAPoL，交换机与后台服务器间跑 RADIUS(UDP 1812/1813)。' },
    { cat: '边界设备', q: 'IDS / IPS / WAF / 堡垒机部署方式与定位？', a: 'IDS旁路告警 · IPS串联阻断 · WAF专防7层Web · 堡垒机4A审计', tip: 'IDS 接交换机镜像口（SPAN），即使故障也不影响业务连通性。' },
    { cat: '无线安全', q: 'WEP / WPA2 / WPA3 加密机制与安全升级？', a: 'WEP(RC4已破) · WPA2(AES-CCMP 4次握手) · WPA3(SAE抗离线字典+前向保密)', tip: '企业无线常配合 802.1X + RADIUS 实现一人一密动态认证。' },
    { cat: 'Web 漏洞', q: 'SQL 注入与 XSS 跨站脚本的根本防御手段？', a: 'SQLi：PreparedStatement 预编译 · XSS：HTML实体编码 + HttpOnly + CSP', tip: '盲注常用时间延迟（SLEEP/WAITFOR）或布尔真假回显判断。' },
    { cat: 'CSRF/SSRF', q: 'CSRF 与 SSRF 的核心区别与防线？', a: 'CSRF借用户Cookie(防:Anti-CSRF Token+SameSite) · SSRF借服务器打内网(防:禁内网IP/协议白名单)', tip: '云环境下 SSRF 常攻击元数据接口 169.254.169.254 窃取临时凭证。' },
    { cat: 'USG 防火墙', q: '华为 USG 默认四大安全区域与优先级？', a: 'Local(100) > Trust(85) > DMZ(50) > Untrust(5)', tip: '域间默认拒绝所有流量，必须配置 security-policy 明确放行；同域内默认放行。' },
    { cat: 'iptables', q: 'iptables 四表五链与默认优先级顺序？', a: '四表：raw → mangle → nat → filter · 五链：PREROUTING/INPUT/FORWARD/OUTPUT/POSTROUTING', tip: 'SNAT 在 POSTROUTING，DNAT 在 PREROUTING。' },
    { cat: 'Snort 规则', q: 'Snort 入侵检测规则基本结构？', a: 'alert tcp any any -> $HOME_NET 80 (msg:"..."; content:"..."; sid:1000001;)', tip: '规则头（动作/协议/源目IP端口/方向）+ 规则选项（msg/content/pcre/sid）。' },
    { cat: '应急响应', q: 'PDCERF 应急响应六阶段与抑制阶段核心禁忌？', a: '准备→检测→抑制→根除→恢复→总结 · 抑制阶段先隔离断网切忌直接断电关机', tip: '直接关机会丢失内存中的木马进程、网络连接与加密密钥取证现场。' },
    { cat: '风险评估', q: '定量风险评估 SLE 与 ALE 计算公式？', a: 'SLE = 资产价值(AV) × 暴露因子(EF) · ALE = SLE × 年度发生率(ARO)', tip: '安全控制净收益 = 实施前 ALE - 实施后 ALE - 年安全成本。' },
    { cat: '法律与等保', q: '《网安法》日志留存期与等保三级测评周期？', a: '网络日志留存 ≥6个月 · 等保三级10工作日备案/每年测评1次 · 四级每半年1次', tip: '“三同步”原则：同步规划、同步建设、同步使用。' },
    { cat: '密钥交换', q: 'Diffie-Hellman (DH) 密钥交换的核心用途与固有缺陷？', a: '在不安全信道协商共享对称密钥 · 本身无身份认证易遭中间人(MITM)攻击', tip: '实际常结合数字签名或证书（如 DHE-RSA / ECDHE）防范中间人攻击。' },
    { cat: '分组模式', q: 'ECB、CBC、CTR、GCM 四种对称加密模式核心对比？', a: 'ECB不安全 · CBC需IV串联解密可并行 · CTR流式全并行 · GCM兼顾加密与认证(AEAD)', tip: 'TLS 1.3 全面采用 AEAD 模式（如 AES-GCM、ChaCha20-Poly1305）。' },
    { cat: '密码安全', q: '口令存储为何必须“加盐 (Salt) + 慢哈希 (PBKDF2/Argon2)”？', a: '加盐防彩虹表预计算碰撞 · 慢哈希大幅提高暴力穷举成本', tip: '每个用户应使用独立随机盐值，绝不能全库共用同一个固定盐。' },
    { cat: '消息认证', q: 'MAC（消息认证码）与数字签名的核心区别？', a: 'MAC 用共享对称密钥（无法抗抵赖） · 数字签名用发方私钥（可抗抵赖）', tip: 'HMAC = 基于哈希的 MAC，如 HMAC-SHA256。' },
    { cat: '椭圆曲线', q: 'ECC 椭圆曲线密码相比 RSA 的最大优势？', a: '同等安全强度下密钥短得多（256位 ECC ≈ 3072位 RSA）、计算快', tip: '移动设备、TLS 1.3 和国密 SM2 均广泛使用椭圆曲线密码。' },
    { cat: 'Windows日志', q: 'Windows 安全日志 EventID 4624 / 4625 / 4720 含义？', a: '4624 登录成功 · 4625 登录失败 · 4720 创建用户账号', tip: '4672 代表特权账号登录，4726 代表删除用户，排查爆破必看大量 4625。' },
    { cat: 'Web 漏洞', q: 'XXE（XML 外部实体注入）危害与根本防御？', a: '可读取服务器任意文件/SSRF · 禁用外部实体解析（disallow-doctype-decl）', tip: 'Java/PHP 解析 XML 时务必显式关闭 DTD 和外部实体。' },
    { cat: 'Web 漏洞', q: '反序列化漏洞原理与安全替代方案？', a: '反序列化自动触发魔术方法/gadget链执行任意代码 · 改用纯数据 JSON 并校验白名单', tip: 'Java 常见 readObject()，PHP 常见 unserialize()，Python pickle 同样危险。' },
    { cat: '文件上传', q: '文件上传漏洞绕过手法与四重纵深防御？', a: '后缀白名单 + 校验文件头魔数(Magic) + 重命名 + 上传目录禁用脚本执行权限', tip: '仅做前端 JS 校验或仅查 Content-Type 极易被 BurpSuite 抓包绕过。' },
    { cat: '中间件安全', q: 'Redis 未授权访问常见利用与加固措施？', a: '写 SSH 公钥/计划任务/Webshell · 加固：设 requirepass 强密码 + 绑定 127.0.0.1 + 禁高危命令', tip: '默认端口 TCP 6379，绝不能以 root 权限对外网开放无密码 Redis。' },
    { cat: '数据库安全', q: 'MySQL 安全加固核心三原则？', a: '最小权限原则 · 禁用/限制 secure_file_priv 防读写文件 · 禁用 root 远程登录', tip: 'secure_file_priv="" 或指定安全目录可阻断 SELECT ... INTO OUTFILE 写马。' },
    { cat: '统一认证', q: 'OAuth 2.0、OIDC 与 SAML 各自定位？', a: 'OAuth 2.0 做授权 · OIDC(基于OAuth2+JWT)做认证 · SAML(XML)多用于企业SSO', tip: 'JWT 由 Header.Payload.Signature 三段组成，仅 Base64Url 编码（未加密）！' },
    { cat: '域名安全', q: 'DNSSEC 如何防止 DNS 缓存投毒与劫持？', a: '对 DNS 解析记录做数字签名（RRSIG），用公钥(DNSKEY)逐级验证完整性', tip: 'DNSSEC 保障真实性与完整性，但不加密 DNS 查询内容（加密用 DoH/DoT）。' },
    { cat: '零信任', q: '零信任网络（Zero Trust）核心思想与三大组件？', a: '“从不信任，始终验证” · 控制平面(策略引擎) + 数据平面(SDP网关) + 身份(IAM)', tip: '打破“内网即安全”的传统边界思维，按最小权限动态持续评估每次访问。' },
    { cat: '数据安全法', q: '《数据安全法》规定的数据分类分级与核心数据保护？', a: '一般数据 / 重要数据 / 国家核心数据（实行更严格管理制度）', tip: '重要数据处理者应定期开展风险评估并向有关主管部门报送风险评估报告。' },
    { cat: '个保法', q: '《个人信息保护法》敏感个人信息处理规则？', a: '需具有特定目的和充分必要性 + 取得个人“单独同意” + 事前影响评估', tip: '生物识别、宗教信仰、医疗健康、金融账户、行踪轨迹及不满14周岁未成年人信息均属敏感信息。' },
    { cat: '风评要素', q: '信息安全风险评估核心三要素（或四要素）关系？', a: '资产价值 + 威胁发生可能性 + 脆弱性严重程度 → 决定安全风险大小', tip: '威胁利用脆弱性造成资产损失；安全措施用于降低脆弱性或减少威胁影响。' },
    { cat: '等保 2.0', q: '等保 2.0“一个中心、三重防护”架构指的是什么？', a: '安全管理中心 + 安全通信网络 / 安全区域边界 / 安全计算环境', tip: '等保 2.0 还扩展覆盖云计算、移动互联、物联网与工业控制系统。' },
    { cat: '工控安全', q: '工业控制系统（ICS/SCADA）与传统 IT 安全优先级差异？', a: '工控首选 可用性(Availability) 停机代价极高 · IT 通常首选 机密性(Confidentiality)', tip: '工控网络边界需部署工业网闸/单向光闸实现生产网与办公网隔离。' },
    { cat: '云安全', q: 'IaaS / PaaS / SaaS 下云服务商与租户的安全责任共担边界？', a: 'IaaS租户管OS及应用 · PaaS租户管应用与数据 · SaaS租户主要管账号权限与数据', tip: '物理基础设施与底层虚拟化安全始终由云服务商负责。' },
    { cat: '社会工程', q: '常见社会工程学攻击类型与防御重点？', a: '鱼叉式钓鱼 / 水坑攻击 / 伪装客服(Pretexting) · 靠安全意识培训与多因素认证(MFA)', tip: '鱼叉钓鱼针对特定目标定制诱饵；水坑攻击在目标常去的网站植入恶意代码。' },
    { cat: '恶意代码', q: '勒索软件、木马、蠕虫的核心区别？', a: '蠕虫可自主网络传播 · 木马伪装正常程序留后门 · 勒索软件加密文件索要赎金', tip: '防勒索最有效底线：离线备份（3-2-1 备份原则：3份副本、2种介质、1份异地/离线）。' },
    { cat: 'APT 防御', q: 'APT（高级持续性威胁）攻击杀伤链关键阶段？', a: '侦察→武器化→投递→漏洞利用→安装→C2控制→目标行动', tip: '阻断 C2（命令与控制）外连通道与端点检测响应(EDR)是发现潜伏 APT 的关键。' },
    { cat: '渗透测试', q: '白盒、黑盒与灰盒渗透测试区别？', a: '黑盒无内部信息(模拟外部黑客) · 白盒知晓源码/架构 · 灰盒掌握部分账号与拓扑', tip: '正式授权测试前必须签署《渗透测试授权书》并明确测试范围与禁区。' },
    { cat: '漏洞评分', q: 'CVSS 通用漏洞评分系统严重等级划分？', a: '0无 · 0.1~3.9低危 · 4.0~6.9中危 · 7.0~8.9高危 · 9.0~10.0超危(Critical)', tip: 'CVE 负责统一漏洞编号，CNNVD/CNVD 为国家/国家级漏洞库。' },
    { cat: '取证原则', q: '电子数据取证的“易失性顺序”（先取最易消失的）？', a: '寄存器/缓存 → 内存(RAM) → 网络连接/进程 → 磁盘文件 → 备份介质', tip: '先做内存镜像（如 Volatility 分析），再做磁盘只读扇区镜像（写保护器+哈希校验）。' },
    { cat: '安全审计', q: '堡垒机 4A 统一安全管理平台指的是哪 4A？', a: '认证(Authentication) · 授权(Authorization) · 账号(Account) · 审计(Audit)', tip: '运维人员先登录堡垒机再跳往目标服务器，实现操作命令拦截与全过程录屏审计。' },
    { cat: '密码应用', q: '《密码法》密评（商用密码应用安全性评估）关键要求？', a: '关键信息基础设施/等保三级以上系统应每年至少开展 1 次密评', tip: '重点核查物理环境、网络通信、设备计算、应用数据四层面的密码算法合规性（优先国密）。' },
    { cat: '安全协议', q: 'SFTP 与 FTPS 的本质区别？', a: 'SFTP 基于 SSH (TCP 22)单端口加密 · FTPS 基于 FTP + SSL/TLS (990/21)', tip: 'SFTP 只需放行 TCP 22 端口，穿越防火墙比传统 FTP/FTPS 简单得多。' },
    { cat: '业务连续', q: '灾难恢复核心指标 RPO 与 RTO 含义？', a: 'RPO(数据恢复点目标：最多能丢多久数据) · RTO(恢复时间目标：最多停机多久)', tip: '双活数据中心可实现 RPO≈0、RTO≈0；冷备恢复慢但成本最低。' }
  ];


  global.RKQuiz.data = {
    secLabScenarios,
    englishClozePassages,
    formulaList,
    netCheatTips,
    secCheatTips,
    netFlashcards,
    secFlashcards
  };
})(window);
