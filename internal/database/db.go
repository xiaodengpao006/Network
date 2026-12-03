package database

import (
	"database/sql"
	"fmt"
	"log"
	"runtime"
	"strings"

	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"

	"rk-quiz/internal/config"
)

// buildSQLiteDSN 为 SQLite 连接字符串追加本地时区与标准时间格式参数。
// 这样 modernc.org/sqlite 在 Scan 无时区后缀的 DATETIME 字符串（如 "2006-01-02 15:04:05"）时，
// 会按 time.Local 解析而非默认按 time.UTC 解析，彻底消除 +8 小时显示偏移。
func buildSQLiteDSN(dbPath string) string {
	if strings.Contains(dbPath, "_timezone=") {
		return dbPath
	}
	sep := "?"
	if strings.Contains(dbPath, "?") {
		sep = "&"
	}
	return dbPath + sep + "_timezone=Local&_time_format=datetime&_pragma=busy_timeout(5000)&_pragma=foreign_keys(1)&_pragma=synchronous(NORMAL)&_pragma=temp_store(MEMORY)"
}

func buildSQLiteReadDSN(dbPath string) string {
	dsn := buildSQLiteDSN(dbPath)
	sep := "?"
	if strings.Contains(dsn, "?") {
		sep = "&"
	}
	return dsn + sep + "_pragma=query_only(1)&_pragma=busy_timeout(5000)&_pragma=cache_size(-32000)&_pragma=temp_store(MEMORY)&_pragma=mmap_size(268435456)&_pragma=foreign_keys(1)"
}

// OpenReadDB 为文件型 WAL SQLite 库打开独立的只读并发连接池（一写多读互不阻塞）；
// 纯内存库（:memory:）则返回原 writeDB 并标记无需重复关闭。
func OpenReadDB(cfg *config.Config, writeDB *sql.DB) (*sql.DB, bool, error) {
	if cfg == nil || cfg.DBPath == "" || cfg.DBPath == ":memory:" || strings.Contains(cfg.DBPath, "mode=memory") {
		return writeDB, false, nil
	}
	readDB, err := sql.Open("sqlite", buildSQLiteReadDSN(cfg.DBPath))
	if err != nil {
		return writeDB, false, err
	}
	conns := runtime.NumCPU() * 2
	if conns < 4 {
		conns = 4
	}
	if conns > 8 {
		conns = 8
	}
	readDB.SetMaxOpenConns(conns)
	readDB.SetMaxIdleConns(conns)
	readDB.SetConnMaxLifetime(0)
	readDB.SetConnMaxIdleTime(0)
	if err := readDB.Ping(); err != nil {
		_ = readDB.Close()
		return writeDB, false, err
	}
	log.Printf("[DB OPTIMIZE] SQLite WAL 只读并发连接池已就绪 (max_open=%d)", conns)
	return readDB, true, nil
}

func InitDB(cfg *config.Config) (*sql.DB, error) {
	db, err := sql.Open("sqlite", buildSQLiteDSN(cfg.DBPath))
	if err != nil {
		return nil, fmt.Errorf("failed to open sqlite db: %w", err)
	}

	// SQLite 在 modernc 驱动下只允许单写者，设为 1 彻底避免高并发写锁争抢导致的 SQLITE_BUSY。
	// 必须在执行 PRAGMA 之前设置，且连接永不过期：PRAGMA（foreign_keys/busy_timeout 等）是“每连接”生效的，
	// 若连接被回收重建，新连接将丢失这些设置。
	db.SetMaxOpenConns(1)
	db.SetMaxIdleConns(1)
	db.SetConnMaxLifetime(0)
	db.SetConnMaxIdleTime(0)

	// 针对高并发与嵌入式场景深度优化 SQLite PRAGMA
	pragmas := []string{
		"PRAGMA journal_mode = WAL;",       // 1. 开启 WAL 预写日志模式：读写互不阻塞，高并发读
		"PRAGMA busy_timeout = 5000;",      // 等待锁超时 5 秒，彻底解决 database is locked 报错
		"PRAGMA synchronous = NORMAL;",     // WAL 模式下 NORMAL 兼顾性能与极端断电安全性
		"PRAGMA foreign_keys = ON;",
		"PRAGMA cache_size = -64000;",      // 64MB 内存页面缓存，热点数据全在内存中命读
		"PRAGMA temp_store = MEMORY;",      // 临时表与中间排序全部使用内存，零磁盘临时文件
		"PRAGMA mmap_size = 268435456;",    // 256MB 内存映射 I/O，操作系统内核零拷贝直接读取页面
		"PRAGMA wal_autocheckpoint = 1000;",// 默认 1000 页自动 Checkpoint，防止 wal 文件膨胀
	}
	for _, pragma := range pragmas {
		if _, err := db.Exec(pragma); err != nil {
			log.Printf("[DB WARNING] Pragma exec error (%s): %v", pragma, err)
		}
	}

	var confirmedWAL string
	if err := db.QueryRow("PRAGMA journal_mode;").Scan(&confirmedWAL); err == nil {
		log.Printf("[DB OPTIMIZE] SQLite Journal Mode confirmed: %s (WAL 并发读写增强就绪)", confirmedWAL)
	}


	if err := migrateSchema(db); err != nil {
		return nil, fmt.Errorf("migration failed: %w", err)
	}

	if err := initAdminUser(db, cfg); err != nil {
		log.Printf("[DB ERROR] init admin error: %v", err)
	}

	if err := initSubjects(db); err != nil {
		log.Printf("[DB ERROR] init subjects error: %v", err)
	}

	if err := SeedQuestionsIfEmpty(db); err != nil {
		log.Printf("[DB ERROR] seed questions error: %v", err)
	}

	if n, err := mergeDuplicateDomains(db); err != nil {
		log.Printf("[DB WARNING] 合并重复栏目失败: %v", err)
	} else if n > 0 {
		log.Printf("[DB] 已合并重复栏目，共调整 %d 道题的栏目归属", n)
	}

	log.Printf("[DB] SQLite database initialized successfully at %s (WAL mode)", cfg.DBPath)
	return db, nil
}

func migrateSchema(db *sql.DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		username TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS questions (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		subject TEXT NOT NULL,
		domain TEXT NOT NULL,
		type TEXT NOT NULL,
		title TEXT NOT NULL,
		options TEXT NOT NULL,
		answer TEXT NOT NULL,
		explanation TEXT,
		difficulty INTEGER DEFAULT 1,
		word_phonetic TEXT DEFAULT '',
		word_audio_text TEXT DEFAULT '',
		is_projected INTEGER NOT NULL DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_questions_subject_domain ON questions(subject, domain);
	CREATE INDEX IF NOT EXISTS idx_questions_subject_diff ON questions(subject, difficulty);
	CREATE INDEX IF NOT EXISTS idx_questions_subj_dom_diff ON questions(subject, domain, difficulty);
	CREATE INDEX IF NOT EXISTS idx_questions_subject_type ON questions(subject, type);

	CREATE TABLE IF NOT EXISTS user_question_states (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		question_id INTEGER NOT NULL,
		wrong_count INTEGER DEFAULT 0,
		consecutive_correct INTEGER DEFAULT 0,
		is_in_wrong_book INTEGER DEFAULT 0,
		mastery_level INTEGER DEFAULT 0,
		ease_factor REAL DEFAULT 2.5,
		interval_days REAL DEFAULT 0,
		next_review_at DATETIME,
		last_answered_at DATETIME,
		last_result INTEGER DEFAULT 0,
		last_answer TEXT DEFAULT '',
		note TEXT DEFAULT '',
		UNIQUE(user_id, question_id)
	);

	CREATE INDEX IF NOT EXISTS idx_uqs_user_review ON user_question_states(user_id, next_review_at);
	CREATE INDEX IF NOT EXISTS idx_uqs_user_wrong ON user_question_states(user_id, is_in_wrong_book);
	CREATE INDEX IF NOT EXISTS idx_uqs_user_last_answered ON user_question_states(user_id, last_answered_at);
	CREATE INDEX IF NOT EXISTS idx_uqs_qid ON user_question_states(question_id);

	CREATE TABLE IF NOT EXISTS study_progress (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		subject TEXT NOT NULL,
		domain TEXT NOT NULL,
		last_question_id INTEGER DEFAULT 0,
		last_index INTEGER DEFAULT 0,
		total_count INTEGER DEFAULT 0,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		UNIQUE(user_id, subject, domain)
	);

	CREATE TABLE IF NOT EXISTS answer_logs (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		question_id INTEGER NOT NULL,
		user_answer TEXT NOT NULL,
		is_correct INTEGER NOT NULL,
		mode TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_answer_logs_user_date ON answer_logs(user_id, created_at);
	CREATE INDEX IF NOT EXISTS idx_answer_logs_user_correct_date ON answer_logs(user_id, is_correct, created_at);
	CREATE INDEX IF NOT EXISTS idx_answer_logs_qid ON answer_logs(question_id);

	CREATE TABLE IF NOT EXISTS exam_records (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		subject TEXT DEFAULT '软考网络工程师',
		score INTEGER NOT NULL,
		total_questions INTEGER DEFAULT 75,
		correct_count INTEGER DEFAULT 0,
		wrong_count INTEGER DEFAULT 0,
		duration_seconds INTEGER DEFAULT 0,
		is_pass INTEGER DEFAULT 0,
		details_json TEXT DEFAULT '',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_exam_records_user_created ON exam_records(user_id, created_at DESC);
	CREATE INDEX IF NOT EXISTS idx_exam_records_score_duration ON exam_records(score DESC, duration_seconds ASC);

	-- 服务端持久化进行中的全真模考试卷与断点草稿，避免服务重启导致正在作答的考卷失效
	CREATE TABLE IF NOT EXISTS exam_sessions (
		id TEXT PRIMARY KEY,
		user_id INTEGER NOT NULL,
		subject TEXT NOT NULL DEFAULT '软考网络工程师',
		question_ids_json TEXT NOT NULL,
		draft_answers_json TEXT DEFAULT '{}',
		flagged_json TEXT DEFAULT '{}',
		current_index INTEGER DEFAULT 0,
		remaining_seconds INTEGER DEFAULT 7200,
		elapsed_seconds INTEGER DEFAULT 0,
		is_linked_mode INTEGER DEFAULT 1,
		status TEXT NOT NULL DEFAULT 'active',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		expires_at DATETIME NOT NULL
	);

	CREATE INDEX IF NOT EXISTS idx_exam_sessions_user_status ON exam_sessions(user_id, status, updated_at DESC);

	-- 下午案例大题真题机考答卷记录表 (记录下午案例得分趋势)
	CREATE TABLE IF NOT EXISTS case_records (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		case_id TEXT NOT NULL,
		earned_score INTEGER NOT NULL,
		total_score INTEGER NOT NULL,
		pass_rate REAL NOT NULL,
		details_json TEXT DEFAULT '',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_case_records_user_created ON case_records(user_id, created_at DESC);

	-- 下午整套四题 75 分制模考与 240 分钟连考成绩归档表
	CREATE TABLE IF NOT EXISTS case_paper_records (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		year TEXT NOT NULL,
		earned_score INTEGER NOT NULL,
		total_score INTEGER NOT NULL,
		is_pass INTEGER DEFAULT 0,
		duration_seconds INTEGER DEFAULT 0,
		carryover_seconds INTEGER DEFAULT 0,
		morning_score INTEGER DEFAULT -1,
		details_json TEXT DEFAULT '',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_case_paper_records_user_created ON case_paper_records(user_id, created_at DESC);

	-- 下午案例大题真题题库表 (支持 JSON 一键导入与动态持久化)
	CREATE TABLE IF NOT EXISTS afternoon_cases (
		id TEXT PRIMARY KEY,
		content_json TEXT NOT NULL,
		source TEXT DEFAULT 'seed',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS system_settings (
		key TEXT PRIMARY KEY,
		value TEXT NOT NULL
	);

	-- AI 分层记忆系统：L1 会话持久化、L2 长期学习者记忆档案、L3 诊断与微测快照
	CREATE TABLE IF NOT EXISTS ai_conversations (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		scope TEXT NOT NULL,
		target_id TEXT NOT NULL,
		title TEXT DEFAULT '',
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		UNIQUE(user_id, scope, target_id)
	);

	CREATE TABLE IF NOT EXISTS ai_messages (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		conversation_id INTEGER NOT NULL,
		role TEXT NOT NULL,
		prompt_type TEXT DEFAULT '',
		content TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON ai_messages(conversation_id, id DESC);

	CREATE TABLE IF NOT EXISTS user_memories (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		category TEXT NOT NULL,
		domain TEXT DEFAULT '',
		summary TEXT NOT NULL,
		source_ref TEXT DEFAULT '',
		weight REAL DEFAULT 1.0,
		hit_count INTEGER DEFAULT 1,
		is_pinned INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		last_used_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_user_memories_user_domain ON user_memories(user_id, domain, weight DESC, updated_at DESC);

	CREATE TABLE IF NOT EXISTS ai_reports (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		report_type TEXT NOT NULL,
		subject TEXT DEFAULT '',
		model TEXT DEFAULT '',
		content TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_ai_reports_user_type ON ai_reports(user_id, report_type, created_at DESC);

	-- 跨端用户学习状态轻量同步表（知识图谱掌握态、实操通关徽章、电子草稿等）
	CREATE TABLE IF NOT EXISTS user_kv_states (
		user_id INTEGER NOT NULL,
		state_key TEXT NOT NULL,
		value_json TEXT NOT NULL,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (user_id, state_key)
	);

	-- 跨端同步每日备考习惯打卡表（闪卡记忆次数、案例/VRP 实操打卡）
	CREATE TABLE IF NOT EXISTS daily_checkins (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER NOT NULL,
		checkin_date TEXT NOT NULL,
		flashcard_count INTEGER DEFAULT 0,
		lab_done INTEGER DEFAULT 0,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		UNIQUE(user_id, checkin_date)
	);

	CREATE TABLE IF NOT EXISTS subjects (
		name TEXT PRIMARY KEY,
		display_name TEXT NOT NULL,
		description TEXT DEFAULT '',
		is_active INTEGER DEFAULT 1,
		exam_date TEXT DEFAULT '',
		sort_order INTEGER DEFAULT 0
	);
	`
	_, err := db.Exec(schema)
	if err == nil {
		// 唯一索引单独创建：旧库若存在重复题干会失败，只记录告警，不能让整个启动流程中断
		if _, idxErr := db.Exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_title ON questions(title)"); idxErr != nil {
			log.Printf("[DB WARNING] 创建题干唯一索引失败（库中可能存在重复题干，请清理后重启）: %v", idxErr)
		}
		if colErr := ensureColumnExists(db, "exam_records", "subject", "TEXT DEFAULT '软考网络工程师'"); colErr != nil {
			log.Printf("[DB WARNING] 迁移 exam_records.subject 失败: %v", colErr)
		}
		if colErr := ensureColumnExists(db, "afternoon_cases", "source", "TEXT DEFAULT 'seed'"); colErr != nil {
			log.Printf("[DB WARNING] 迁移 afternoon_cases.source 失败: %v", colErr)
		}
		if colErr := ensureColumnExists(db, "questions", "is_projected", "INTEGER NOT NULL DEFAULT 0"); colErr != nil {
			log.Printf("[DB WARNING] 迁移 questions.is_projected 失败: %v", colErr)
		} else {
			if _, updErr := db.Exec(`UPDATE questions SET is_projected = 1 WHERE is_projected = 0 AND type = 'case_fill' AND title LIKE '%#q%_b%]%'`); updErr != nil {
				log.Printf("[DB WARNING] 回填 questions.is_projected 失败: %v", updErr)
			}
			for _, idxSQL := range []string{
				`CREATE INDEX IF NOT EXISTS idx_questions_subj_proj_dom ON questions(subject, is_projected, domain)`,
				`CREATE INDEX IF NOT EXISTS idx_questions_proj_id ON questions(is_projected, id)`,
				`CREATE INDEX IF NOT EXISTS idx_questions_subj_proj_diff ON questions(subject, is_projected, difficulty)`,
			} {
				if _, idxErr := db.Exec(idxSQL); idxErr != nil {
					log.Printf("[DB WARNING] 创建投影覆盖索引失败: %v", idxErr)
				}
			}
		}
		if colErr := ensureColumnExists(db, "user_question_states", "last_answer", "TEXT DEFAULT ''"); colErr != nil {
			log.Printf("[DB WARNING] 迁移 user_question_states.last_answer 失败: %v", colErr)
		} else {
			if _, bfErr := db.Exec(`
				UPDATE user_question_states
				SET last_answer = COALESCE((
					SELECT al.user_answer FROM answer_logs al
					WHERE al.user_id = user_question_states.user_id
					  AND al.question_id = user_question_states.question_id
					  AND al.user_answer != 'SRS_REVIEW'
					  AND al.user_answer != ''
					ORDER BY al.id DESC LIMIT 1
				), '')
				WHERE last_answered_at IS NOT NULL AND (last_answer IS NULL OR last_answer = '')
			`); bfErr != nil {
				log.Printf("[DB WARNING] 回填 user_question_states.last_answer 失败: %v", bfErr)
			}
		}
		ensureQuestionsFTS5(db)
	}
	return err
}

// ensureQuestionsFTS5 为题库建立 FTS5 Trigram 全文倒排索引与自动同步触发器，加速中英文关键字模糊搜题
func ensureQuestionsFTS5(db *sql.DB) {
	var existed int
	_ = db.QueryRow(`SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='questions_fts'`).Scan(&existed)

	stmts := []string{
		`CREATE VIRTUAL TABLE IF NOT EXISTS questions_fts USING fts5(title, explanation, content='questions', content_rowid='id', tokenize='trigram');`,
		`CREATE TRIGGER IF NOT EXISTS questions_fts_ai AFTER INSERT ON questions BEGIN
			INSERT INTO questions_fts(rowid, title, explanation) VALUES (new.id, new.title, COALESCE(new.explanation, ''));
		END;`,
		`CREATE TRIGGER IF NOT EXISTS questions_fts_ad AFTER DELETE ON questions BEGIN
			INSERT INTO questions_fts(questions_fts, rowid, title, explanation) VALUES ('delete', old.id, old.title, COALESCE(old.explanation, ''));
		END;`,
		`CREATE TRIGGER IF NOT EXISTS questions_fts_au AFTER UPDATE OF title, explanation ON questions BEGIN
			INSERT INTO questions_fts(questions_fts, rowid, title, explanation) VALUES ('delete', old.id, old.title, COALESCE(old.explanation, ''));
			INSERT INTO questions_fts(rowid, title, explanation) VALUES (new.id, new.title, COALESCE(new.explanation, ''));
		END;`,
	}
	for _, s := range stmts {
		if _, err := db.Exec(s); err != nil {
			log.Printf("[DB WARNING] 初始化 FTS5 全文检索跳过: %v", err)
			return
		}
	}
	if existed == 0 {
		if _, err := db.Exec(`INSERT INTO questions_fts(questions_fts) VALUES('rebuild')`); err != nil {
			log.Printf("[DB WARNING] 重建 FTS5 索引失败: %v", err)
		}
	}
}

func ensureColumnExists(db *sql.DB, table, column, columnDef string) error {
	rows, err := db.Query(fmt.Sprintf("PRAGMA table_info(%s)", table))
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var cid int
		var name, colType string
		var notNull, pk int
		var dflt sql.NullString
		if err := rows.Scan(&cid, &name, &colType, &notNull, &dflt, &pk); err == nil {
			if strings.EqualFold(name, column) {
				return nil
			}
		}
	}
	if err := rows.Err(); err != nil {
		return err
	}
	_, err = db.Exec(fmt.Sprintf("ALTER TABLE %s ADD COLUMN %s %s", table, column, columnDef))
	return err
}

func initSubjects(db *sql.DB) error {
	defaultSubjects := []struct {
		name        string
		displayName string
		description string
		isActive    int
		examDate    string
		sortOrder   int
	}{
		{
			name:        "软考网络工程师",
			displayName: "软考网络工程师（中级）",
			description: "明年上半年（2027年5月）通关冲刺",
			isActive:    1,
			examDate:    "2027-05-22 09:00:00",
			sortOrder:   1,
		},
		{
			name:        "信息安全工程师",
			displayName: "信息安全工程师（中级）",
			description: "明年下半年（2027年11月）通关目标（需手动启动）",
			isActive:    0, // 默认先不启动！等待用户手动开启！
			examDate:    "2027-11-06 09:00:00",
			sortOrder:   2,
		},
		{
			name:        "英语专项",
			displayName: "专业技术英语专项",
			description: "词汇积累、长难句拆解与日常听力发音",
			isActive:    1,
			examDate:    "",
			sortOrder:   3,
		},
	}

	for _, s := range defaultSubjects {
		_, err := db.Exec(`
			INSERT OR IGNORE INTO subjects (name, display_name, description, is_active, exam_date, sort_order)
			VALUES (?, ?, ?, ?, ?, ?)
		`, s.name, s.displayName, s.description, s.isActive, s.examDate, s.sortOrder)
		if err != nil {
			log.Printf("[DB WARNING] Failed to seed subject %s: %v", s.name, err)
		}
	}
	return nil
}

func initAdminUser(db *sql.DB, cfg *config.Config) error {
	var count int
	err := db.QueryRow("SELECT COUNT(*) FROM users WHERE username = ?", cfg.DefaultAdminUser).Scan(&count)
	if err != nil {
		return err
	}
	if count == 0 {
		hash, err := bcrypt.GenerateFromPassword([]byte(cfg.DefaultAdminPass), bcrypt.DefaultCost)
		if err != nil {
			return err
		}
		_, err = db.Exec("INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, datetime('now', 'localtime'))", cfg.DefaultAdminUser, string(hash))
		if err != nil {
			return err
		}
		log.Printf("[DB] Initialized default user '%s'", cfg.DefaultAdminUser)
	} else if cfg.DefaultAdminPass != "" && cfg.DefaultAdminPass != "admin123" {
		// 运维人员通过环境变量 ADMIN_PASS 指定强密码时，仅在管理员仍在使用默认密码 admin123 时才同步，
		// 避免覆盖管理员已在后台自行修改的密码（需强制重置请使用 -reset-user 命令行）。
		var currentHash string
		if err := db.QueryRow("SELECT password_hash FROM users WHERE username = ?", cfg.DefaultAdminUser).Scan(&currentHash); err == nil &&
			bcrypt.CompareHashAndPassword([]byte(currentHash), []byte("admin123")) == nil {
			hash, err := bcrypt.GenerateFromPassword([]byte(cfg.DefaultAdminPass), bcrypt.DefaultCost)
			if err == nil {
				if _, err = db.Exec("UPDATE users SET password_hash = ? WHERE username = ?", string(hash), cfg.DefaultAdminUser); err == nil {
					log.Printf("[DB] 安全同步: 管理员 '%s' 仍为默认密码，已按环境变量 ADMIN_PASS 更新", cfg.DefaultAdminUser)
				}
			}
		}
	}
	return nil
}

// GetSetting 获取指定的系统持久化配置项（若不存在则返回预设的默认备用值）
func GetSetting(db *sql.DB, key, fallback string) string {
	var val string
	err := db.QueryRow("SELECT value FROM system_settings WHERE key = ?", key).Scan(&val)
	if err != nil {
		return fallback
	}
	return val
}

// SetSetting 保存或更新系统配置项（采用确定性幂等更新策略）
func SetSetting(db *sql.DB, key, value string) error {
	_, err := db.Exec(`INSERT INTO system_settings (key, value) VALUES (?, ?) 
		ON CONFLICT(key) DO UPDATE SET value=excluded.value`, key, value)
	return err
}

// domainMerges 把历史上名称不同但含义相同的栏目收敛为官方标准栏目（只改栏目名，不动题目内容与答题记录）。
// 题干唯一索引不受影响；该操作幂等，每次启动执行都安全。
var domainMerges = []struct{ subject, from, to string }{
	{"软考网络工程师", "网络安全", "网络安全与防范"},
	{"软考网络工程师", "路由与交换（OSPF/BGP/VLAN）", "路由与交换技术"},
	{"软考网络工程师", "下午案例大题实战", "下午案例实战与命令填空"},
}

func mergeDuplicateDomains(db *sql.DB) (int64, error) {
	var total int64
	for _, m := range domainMerges {
		res, err := db.Exec("UPDATE questions SET domain = ? WHERE subject = ? AND domain = ?", m.to, m.subject, m.from)
		if err != nil {
			return total, err
		}
		n, _ := res.RowsAffected()
		total += n
		// 学习断点按“科目+栏目”保存，旧栏目的断点并入新栏目（新栏目已有断点则保留新栏目的）
		_, _ = db.Exec(`UPDATE OR IGNORE study_progress SET domain = ? WHERE subject = ? AND domain = ?`, m.to, m.subject, m.from)
	}
	return total, nil
}