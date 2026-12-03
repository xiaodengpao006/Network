# 软考网络工程师 & 技术英语专项 智能刷题与全真模考系统 (RK-Quiz)

> **全球顶尖 Go 架构师与软考网络工程师定制研发**  
> 专为极低内存（15MB~30MB）、单文件一键交叉编译、零 CGO 依赖、免配置 Node.js 流水线设计。

---

## 🛠️ 技术栈与架构亮点

| 层次 | 选型 | 架构优势 |
| :--- | :--- | :--- |
| **后端框架** | **Go 1.22+ & Gin** | 编译为单一静态可执行文件，无额外运行时依赖，高并发轻量（仅占 20MB 左右内存） |
| **持久化存储** | **纯 Go 驱动 SQLite (`modernc.org/sqlite`)** | 彻底摆脱 CGO 跨平台编译梦魇，启用 **WAL 高性能日志模式**，单 `quiz.db` 便携备份迁移 |
| **静态资源打包** | **Go 1.16+ `//go:embed`** | 前端 HTML、CSS、JS 及所有交互资源直接编译内嵌到二进制中，上传单个文件就能跑 |
| **前端交互** | **Vue 3 + Tailwind CSS + Chart.js (CDN)** | 零 Node.js / Webpack / Vite 本地构建折腾，自适应手机端与桌面端，改完直接生效 |
| **网络网关** | **Nginx + Certbot (Let's Encrypt)** | 反向代理 127.0.0.1:8080，支持 SSE 流式推导、WebSocket 与全自动免费 SSL 续期 |
| **守护进程** | **Linux 原生 Systemd** | 进程崩溃毫秒级拉起、开机自启、零额外开销 |

---

## 🚀 核心功能矩阵清单

1. **题库与内容管理**：
   - **树形双层分类体系**：
     - **软考网络工程师**：计算机网络基础、局域网与城域网、路由与交换（OSPF/BGP/VLAN）、网络安全、华为VRP配置命令、历年真题精选。
     - **英语专项**：核心高频词汇、固定搭配与介词、长难句语法、历年真题英文专项。
   - **多格式批量导入与查重**：支持直接粘贴 DeepSeek / AI 整理的 JSON 题库，自动按题干唯一性去重；支持手工录入。
   - **富文本与截图粘贴上传（Ctrl+V）**：软考网工网络拓扑图、子网划分表截图，直接在题干框按 `Ctrl+V` 即可自动上传保存并在 Markdown 中预览。

2. **多模式智能刷题**：
   - **背题模式（速刷看题）**：一键切换，直接亮出正确答案和解析，考前快速过考点与华为配置命令。
   - **顺序刷题 + 断点智能记忆**：自动记录每个知识域的刷题断点，下次进入无缝接续。
   - **答题卡侧边/抽屉跳转**：底部/弹窗答题卡，已答、做对、错题一目了然，快速跳题。
   - **英语专项特色**：
     - **原生 TTS 语音发音**：调用浏览器原生 `speechSynthesis` API，零接口费用听发音。
     - **键盘拼写默写模式**：隐藏选项，强制拼写单词，攻克“眼熟写不出”。

3. **智能复习与错题闭环（提分王炸）**：
   - **艾宾浩斯间隔重复算法（SRS SM-2 优化版）**：
     - 做错：15分钟后 / 隔天再次出现；
     - 犹豫：3天后复习；
     - 熟练：7天 → 15天后复习；
     - 秒杀：30天 → 60天后复习。
   - **错题分级与“连续做对2次自动移出”**：累计做错 3 次以上标红为“顽固错题”；错题本重做时，连续做对 2 次自动毕业移出。
   - **挂载个人速算口诀笔记**：每道题下方挂载个人专属笔记输入框，自动实时持久化。

4. **全真模拟考试模式（软考标准上午场）**：
   - **75 道题 · 150 分钟倒计时 · 45 分及格线**。
   - 交卷前严格密封答案与解析；交卷后全自动统分、**撒花庆祝合格**、**生成薄弱知识域雷达图**，并将全部错题一键入库。

5. **AI 架构师深度赋能**：
   - 内置 **「🤖 AI 深度解析 / 追问」**、**「🎲 AI 立即出变式题」**、**「长难句主谓宾拆解」**。
   - 支持 OpenAI / DeepSeek 标准接口，右上角设置随时配置 API Key 与模型。

6. **学习看板、考期倒计时与安全体系**：
   - **双考期冲刺动态倒计时牌**：
     - **明年上半年（2027年5月）软考网络工程师**：精确到天、时、分、秒的动态倒计时牌，激发备考紧迫感。
     - **明年下半年（2027年11月）信息安全工程师**：考点与真题已全量入库，默认处于休眠保护状态；点击即可**一键手动启动**进入备考。
     - 支持在前端随时自定义调整考试目标日期。
   - 连续打卡天数（🔥）、今日刷题数、累计正确率、各域薄弱柱状图。
   - **JWT 身份认证保护**：公网部署防止他人偷蹭刷题进度或 AI 额度。

---

## 💻 本地电脑极速运行测试 (Windows)

在 Windows 本地已成功完成编译，你可以直接在本地双击运行测试：

1. **直接启动程序**：
   ```cmd
   cd "d:\GO+Vue 3"
   .\quiz.exe
   ```
2. **浏览器访问**：
   打开浏览器访问：`http://localhost:8080`
   - **默认管理员账号**：`admin`
   - **默认登录密码**：`admin123`
   （登录后可在系统管理中修改密码）

---

## 🚢 上传并部署到 RackNerd 服务器

### 第一步：在 Windows 一键交叉编译 Linux 二进制
项目中已提供预编译好的 Linux 运行文件 `quiz-linux-amd64`。若后续修改了前端或后端代码，在 Windows 终端中运行：
```cmd
cd "d:\GO+Vue 3"
.\deploy\build_linux.bat
```
即可在根目录下生成 Linux 专用的单一可执行文件 `quiz-linux-amd64`。

---

### 第二步：上传文件到 RackNerd 服务器
在本地使用 SCP、WinSCP 或 FinalShell 将文件上传到服务器的 `/opt/rk-quiz` 目录：
```bash
# 在本地命令行运行（将 YOUR_SERVER_IP 替换为你的 RackNerd VPS IP）
scp "d:\GO+Vue 3\quiz-linux-amd64" root@YOUR_SERVER_IP:/opt/rk-quiz/
```

在服务器上创建工作目录并赋予执行权限：
```bash
# 登录服务器后执行：
mkdir -p /opt/rk-quiz/uploads
mkdir -p /opt/rk-quiz/backups
chmod +x /opt/rk-quiz/quiz-linux-amd64
```

---

### 第三步：配置 Systemd 开机自启守护进程
将项目中的 `deploy/quiz.service` 上传或复制到服务器：
```bash
sudo cp deploy/quiz.service /etc/systemd/system/quiz.service

# 重载 systemd 并启动服务
sudo systemctl daemon-reload
sudo systemctl enable quiz
sudo systemctl start quiz

# 查看运行状态 (可以看到占用的内存仅 ~20MB)
sudo systemctl status quiz
```

---

### 第四步：配置 Nginx 反向代理与 SSL 证书
1. **复制 Nginx 配置文件**：
   ```bash
   sudo cp deploy/nginx_quiz.conf /etc/nginx/sites-available/quiz.conf
   # 修改里面的 server_name 为你的域名
   sudo nano /etc/nginx/sites-available/quiz.conf

   # 建立软链接并测试重启
   sudo ln -s /etc/nginx/sites-available/quiz.conf /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

2. **一行命令签发并配置 Let's Encrypt 免费 HTTPS 证书**：
   ```bash
   sudo apt update && sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```
   Certbot 会自动续期 SSL 证书，无需人工干预。

---

### 第五步：设置 SQLite 每日自动备份
编辑服务器的 crontab：
```bash
crontab -e
```
添加一行（每天凌晨 3:00 自动进行热备，保留 7 天历史）：
```cron
0 3 * * * /bin/bash /opt/rk-quiz/deploy/backup.sh >> /var/log/quiz_backup.log 2>&1
```

🎉 至此，你的全球顶级软考网络工程师与英语刷题系统已在 RackNerd 服务器上安全、高可用运行！
