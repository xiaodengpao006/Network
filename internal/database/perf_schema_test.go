package database

import (
	"path/filepath"
	"sync"
	"testing"

	"rk-quiz/internal/config"
)

func TestOpenReadDB_WALConcurrentReadsAndSchemaUpgrades(t *testing.T) {
	dbPath := filepath.Join(t.TempDir(), "wal_read_test.db")
	cfg := &config.Config{
		DBPath:           dbPath,
		DefaultAdminUser: "admin",
		DefaultAdminPass: "admin123",
	}
	writeDB, err := InitDB(cfg)
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer writeDB.Close()

	readDB, shouldClose, err := OpenReadDB(cfg, writeDB)
	if err != nil {
		t.Fatalf("OpenReadDB failed: %v", err)
	}
	if !shouldClose || readDB == writeDB {
		t.Fatalf("expected dedicated read pool for file-backed SQLite")
	}
	defer readDB.Close()

	// Verify query_only=1 enforces read-only isolation on the read pool
	if _, err := readDB.Exec(`CREATE TABLE should_fail_ro (id INT)`); err == nil {
		t.Fatalf("expected write on read-only pool to fail")
	}

	// Verify concurrent reads succeed cleanly on read pool
	var wg sync.WaitGroup
	errs := make(chan error, 8)
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			var cnt int
			if err := readDB.QueryRow(`SELECT COUNT(*) FROM questions WHERE is_projected = 0`).Scan(&cnt); err != nil {
				errs <- err
			}
		}()
	}
	wg.Wait()
	close(errs)
	for e := range errs {
		t.Fatalf("concurrent WAL read failed: %v", e)
	}

	// Verify FTS5 trigram sync triggers index new inserts & updates automatically
	res, err := writeDB.Exec(`
		INSERT INTO questions (subject, domain, type, title, options, answer, explanation, difficulty, is_projected)
		VALUES ('软考网络工程师', '路由与交换技术', 'single', '测试生成树STP快速收敛特性', '["A. RSTP"]', 'A', '使用802.1w边缘端口加速收敛', 2, 0)
	`)
	if err != nil {
		t.Fatalf("insert test question failed: %v", err)
	}
	newID, _ := res.LastInsertId()

	var hit int
	if err := readDB.QueryRow(`SELECT COUNT(*) FROM questions_fts WHERE rowid = ? AND questions_fts MATCH '"生成树"'`, newID).Scan(&hit); err != nil || hit != 1 {
		t.Fatalf("expected FTS5 trigram match on inserted row, hit=%d err=%v", hit, err)
	}

	// Memory DB falls back to writeDB safely with shouldClose=false
	memCfg := &config.Config{DBPath: ":memory:"}
	memWriteDB, err := InitDB(memCfg)
	if err != nil {
		t.Fatalf("InitDB :memory: failed: %v", err)
	}
	defer memWriteDB.Close()
	memReadDB, memClose, err := OpenReadDB(memCfg, memWriteDB)
	if err != nil || memClose || memReadDB != memWriteDB {
		t.Fatalf("expected :memory: OpenReadDB to reuse writeDB (close=%v err=%v)", memClose, err)
	}
}
