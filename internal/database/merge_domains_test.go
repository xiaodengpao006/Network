package database

import (
	"database/sql"
	"testing"

	_ "modernc.org/sqlite"
)

// 旧库里使用旧栏目名的题目，启动后必须被并入标准栏目；重复执行结果不变。
func TestMergeDuplicateDomains(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(`CREATE TABLE questions (id INTEGER PRIMARY KEY, subject TEXT, domain TEXT);
		CREATE TABLE study_progress (id INTEGER PRIMARY KEY, subject TEXT, domain TEXT);
		INSERT INTO questions (subject, domain) VALUES
		 ('软考网络工程师','网络安全'),('软考网络工程师','路由与交换（OSPF/BGP/VLAN）'),('软考网络工程师','下午案例大题实战'),
		 ('软考网络工程师','网络安全与防范'),('信息安全工程师','网络安全');`); err != nil {
		t.Fatal(err)
	}
	n, err := mergeDuplicateDomains(db)
	if err != nil || n != 3 {
		t.Fatalf("第一次应调整 3 题，实际 %d, err=%v", n, err)
	}
	n, err = mergeDuplicateDomains(db)
	if err != nil || n != 0 {
		t.Fatalf("重复执行应为 0，实际 %d, err=%v", n, err)
	}
	var other string
	if err := db.QueryRow(`SELECT domain FROM questions WHERE subject='信息安全工程师'`).Scan(&other); err != nil || other != "网络安全" {
		t.Fatalf("其他科目不得被改动，实际 %q err=%v", other, err)
	}
}
