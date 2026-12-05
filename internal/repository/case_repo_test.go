package repository

import (
	"context"
	"fmt"
	"testing"

	"rk-quiz/internal/config"
	"rk-quiz/internal/database"
	"rk-quiz/internal/evaluator"
	"rk-quiz/internal/models"
)

// TestAfternoonCasesCompleteCoverage 严密测试下午案例大题库的 8 大高频场景与智能评测功能
func TestAfternoonCasesCompleteCoverage(t *testing.T) {
	// 1. 初始化纯内存测试数据库
	cfg := &config.Config{
		DBPath: ":memory:",
	}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	eval := evaluator.NewCaseFillEvaluator()
	repo := NewInMemCaseRepository(db, eval)

	ctx := context.Background()
	cases, err := repo.ListCases(ctx)
	if err != nil {
		t.Fatalf("获取案例列表失败: %v", err)
	}

	// 必须至少包含 8 套高频核心下午案例大题
	if len(cases) < 8 {
		t.Fatalf("下午案例题库数量不足，预期至少 8 套，实际为: %d", len(cases))
	}

	expectedCategories := map[string]bool{
		"路由技术 (下午试题三必考)":    false,
		"无线技术 (近年高频必考)":      false,
		"园区网二三层交换 (试题一/二必考)":  false,
		"服务器配置与服务 (试题二/三必考)":  false,
		"动态路由综合 (试题三核心)":      false,
		"网络安全与防火墙 (试题四必考)":    false,
		"IPv6与无线网络 (新大纲必考)":   false,
		"故障排查与抓包分析 (机考高频)":    false,
	}

	totalBlanksCount := 0

	for _, c := range cases {
		if c.ID == "" || c.Title == "" || c.Year == "" || len(c.Questions) == 0 {
			t.Errorf("案例结构不完整: ID=%s, Title=%s", c.ID, c.Title)
		}
		if _, ok := expectedCategories[c.Category]; ok {
			expectedCategories[c.Category] = true
		}

		// 验证子题目与空
		calcTotalScore := 0
		for _, q := range c.Questions {
			if len(q.Blanks) == 0 {
				t.Errorf("案例 [%s] 子题目 [%s] 未定义填空项", c.ID, q.Title)
			}
			for _, b := range q.Blanks {
				totalBlanksCount++
				calcTotalScore += b.Score
				if len(b.Answers) == 0 {
					t.Errorf("案例 [%s] 第 (%d) 空未定义标准答案", c.ID, b.Index)
				}
				if b.Explanation == "" {
					t.Errorf("案例 [%s] 第 (%d) 空缺少中文解析说明", c.ID, b.Index)
				}
			}
		}

		if calcTotalScore != c.TotalScore {
			t.Errorf("案例 [%s] 分值不一致: 定义总分=%d, 各空累计分=%d", c.ID, c.TotalScore, calcTotalScore)
		}

		// 模拟用户提交答案评测（测试第一空填写正确答案）
		firstSubQ := c.Questions[0]
		firstBlank := firstSubQ.Blanks[0]
		blankKey := fmt.Sprintf("q%d_b%d", firstSubQ.SubIndex, firstBlank.Index)

		req := models.CaseSubmitReq{
			CaseID: c.ID,
			Answers: map[string]string{
				blankKey: firstBlank.Answers[0],
			},
		}

		result, evalErr := repo.EvaluateCase(ctx, 1, req)
		if evalErr != nil {
			t.Errorf("案例 [%s] 评测执行失败: %v", c.ID, evalErr)
			continue
		}
		if result.TotalScore != c.TotalScore {
			t.Errorf("案例 [%s] 评测返回总分不符", c.ID)
		}
		if result.EarnedScore < firstBlank.Score {
			t.Errorf("案例 [%s] 第一空正确，但得分 (%d) 小于预期 (%d)", c.ID, result.EarnedScore, firstBlank.Score)
		}
	}

	for cat, found := range expectedCategories {
		if !found {
			t.Errorf("缺少必考分类案例场景: %s", cat)
		}
	}

	t.Logf("成功校验全部 %d 套下午案例大题，累计包含 %d 个考点填空，8 大必考场景 100%% 覆盖！", len(cases), totalBlanksCount)
}

// TestSyncWrongBlanksToMistakeBook 严密验证案例错题精准投影到错题本与选项提示
func TestSyncWrongBlanksToMistakeBook(t *testing.T) {
	cfg := &config.Config{
		DBPath: ":memory:",
	}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	eval := evaluator.NewCaseFillEvaluator()
	repo := NewInMemCaseRepository(db, eval)
	ctx := context.Background()

	// 提交全部答错的答案
	req := models.CaseSubmitReq{
		CaseID: "case-campus-vlan-vrrp-mstp",
		Answers: map[string]string{
			"q1_b1": "完全错误的答案_WrongAnswer",
		},
	}

	result, err := repo.EvaluateCase(ctx, 999, req)
	if err != nil {
		t.Fatalf("评测提交失败: %v", err)
	}

	if result.EarnedScore != 0 {
		t.Errorf("预期得分为 0，实际为: %d", result.EarnedScore)
	}

	// 检查错题是否已投影进入 questions 表和 mistake_book 表
	var qCount int
	err = db.QueryRow("SELECT COUNT(*) FROM questions WHERE type = 'case_fill'").Scan(&qCount)
	if err != nil {
		t.Fatalf("查询投影错题失败: %v", err)
	}
	if qCount == 0 {
		t.Fatalf("错题未能成功投影写入 questions 题库表")
	}

	var mCount int
	err = db.QueryRow("SELECT COUNT(*) FROM user_question_states WHERE user_id = 999 AND is_in_wrong_book = 1").Scan(&mCount)
	if err != nil {
		t.Fatalf("查询错题本失败: %v", err)
	}
	if mCount == 0 {
		t.Fatalf("错题未能进入学员错题本")
	}

	// 验证 options 字段包含中文输入提示，避免前端渲染不出输入框
	var optionsJSON string
	err = db.QueryRow("SELECT options FROM questions WHERE type = 'case_fill' LIMIT 1").Scan(&optionsJSON)
	if err != nil {
		t.Fatalf("读取 options 字段失败: %v", err)
	}
	if optionsJSON == "[]" || optionsJSON == "" {
		t.Fatalf("options 为空数组，会导致前端渲染不出输入框，当前值为: %s", optionsJSON)
	}

	t.Logf("错题投影到错题本验证通过！options 提示正确保留: %s", optionsJSON)
}

// TestBatchImportCases 验证下午案例大题 JSON 批量导入与动态更新能力
func TestBatchImportCases(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	eval := evaluator.NewCaseFillEvaluator()
	repo := NewInMemCaseRepository(db, eval)
	ctx := context.Background()

	// 初始加载案例数量（预置 8 套）
	initialCases, err := repo.ListCases(ctx)
	if err != nil {
		t.Fatalf("初始获取案例列表失败: %v", err)
	}
	initialCount := len(initialCases)

	// 构造待导入的新案例
	newCases := []models.AfternoonCase{
		{
			ID:          "case-2024-usg-firewall",
			Year:        "2024年下半年",
			PaperNumber: 4,
			Category:    "网络安全与防火墙",
			Title:       "试题四：华为 USG 防火墙安全区域、NAT 与安全策略配置",
			TotalScore:  20,
			Background:  "某企业出口部署华为 USG 防火墙，Trust 区域连接内网...",
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex: 1,
					Title:    "问题 1：安全区域与接口绑定",
					Type:     "fill",
					Question: "[USG] firewall zone (1)\n[USG-zone-trust] add interface (2)",
					Blanks: []models.CaseBlank{
						{
							Index:       1,
							Prompt:      "进入信任区域",
							Answers:     []string{"trust"},
							Explanation: "内网办公区应划入 Trust 安全区域。",
							Score:       10,
						},
						{
							Index:       2,
							Prompt:      "将内网接口加入区域",
							Answers:     []string{"g1/0/1"},
							Explanation: "华为防火墙接口加入安全区域。",
							Score:       10,
						},
					},
				},
			},
		},
	}

	imported, err := repo.BatchImportCases(ctx, newCases)
	if err != nil {
		t.Fatalf("批量导入案例失败: %v", err)
	}
	if imported != 1 {
		t.Errorf("预期导入 1 套案例，实际导入: %d", imported)
	}

	// 重新读取案例列表，数量应为 initialCount + 1
	updatedCases, err := repo.ListCases(ctx)
	if err != nil {
		t.Fatalf("获取更新后案例列表失败: %v", err)
	}
	if len(updatedCases) != initialCount+1 {
		t.Errorf("预期案例数量为 %d，实际为: %d", initialCount+1, len(updatedCases))
	}

	// 单独查询刚刚导入的案例
	c, err := repo.GetCaseByID(ctx, "case-2024-usg-firewall")
	if err != nil {
		t.Fatalf("查询新导入案例失败: %v", err)
	}
	if c.Title != "试题四：华为 USG 防火墙安全区域、NAT 与安全策略配置" {
		t.Errorf("案例标题不匹配: %s", c.Title)
	}

	// 再次导入同名案例进行更新（覆盖）
	newCases[0].Title = "试题四：华为 USG 防火墙（已动态覆盖修正版）"
	_, err = repo.BatchImportCases(ctx, newCases)
	if err != nil {
		t.Fatalf("覆盖导入案例失败: %v", err)
	}

	cUpdated, err := repo.GetCaseByID(ctx, "case-2024-usg-firewall")
	if err != nil {
		t.Fatalf("再次查询覆盖后案例失败: %v", err)
	}
	if cUpdated.Title != "试题四：华为 USG 防火墙（已动态覆盖修正版）" {
		t.Errorf("案例覆盖更新失败，当前标题: %s", cUpdated.Title)
	}

	t.Logf("下午案例大题 JSON 批量导入与动态更新验证 100%% 通过！")
}

// TestCheckCaseSubQuestion_MatchesBackendAndDoesNotPersist 验证单小题核对与正式交卷同源判分且不写库
func TestCheckCaseSubQuestion_MatchesBackendAndDoesNotPersist(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	eval := evaluator.NewCaseFillEvaluator()
	repo := NewInMemCaseRepository(db, eval)
	ctx := context.Background()

	// case-2023-routing 问题1: (1) area 0.0.0.0 等价 0, (2) 0.0.0.255, (3) 错答
	resp, err := repo.CheckCaseSubQuestion(ctx, models.CaseCheckSubQReq{
		CaseID:   "case-2023-routing",
		SubIndex: 1,
		Answers: map[string]string{
			"q1_b1": "0.0.0.0",
			"q1_b2": "0.0.0.255",
			"q1_b3": "255.255.255.252", // 错误（写了正掩码而非反掩码）
		},
	})
	if err != nil {
		t.Fatalf("CheckCaseSubQuestion 失败: %v", err)
	}
	if len(resp.BlankDetails) != 3 {
		t.Fatalf("预期返回 3 个空，实际 %d", len(resp.BlankDetails))
	}
	if !resp.BlankDetails[0].IsCorrect || !resp.BlankDetails[1].IsCorrect || resp.BlankDetails[2].IsCorrect {
		t.Fatalf("判分结果不符合预期: %+v", resp.BlankDetails)
	}
	if resp.EarnedScore != 5 || resp.TotalScore != 8 {
		t.Fatalf("预期得分 5/8，实际 %d/%d", resp.EarnedScore, resp.TotalScore)
	}

	// 验证单小题核对不会写入 case_records
	var recCnt int
	_ = db.QueryRow("SELECT COUNT(*) FROM case_records").Scan(&recCnt)
	if recCnt != 0 {
		t.Fatalf("单小题核对不应写入 case_records，实际写入 %d 条", recCnt)
	}
}

// TestListCasePapers_AndEvaluateCasePaper_AndReadiness 验证 8 套完整 4 题 75 分下午卷组装、双科连考评卷与下午通关评估
func TestListCasePapers_AndEvaluateCasePaper_AndReadiness(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()

	papers, err := repo.ListCasePapers(ctx)
	if err != nil {
		t.Fatalf("ListCasePapers 失败: %v", err)
	}
	if len(papers) < 8 {
		t.Fatalf("预期至少 8 套完整下午 75 分试卷，实际仅 %d 套", len(papers))
	}

	targetPaper := papers[0]
	if len(targetPaper.Cases) != 4 || targetPaper.TotalScore != 75 {
		t.Fatalf("考期 [%s] 试卷结构异常: cases=%d totalScore=%d", targetPaper.Year, len(targetPaper.Cases), targetPaper.TotalScore)
	}

	// 构造全部填标准答案的作答包，测试满分通关 & 双科连考 BothPassed
	allAnswers := make(map[string]map[string]string)
	var caseIDs []string
	for _, c := range targetPaper.Cases {
		caseIDs = append(caseIDs, c.ID)
		cMap := make(map[string]string)
		for _, sq := range c.Questions {
			for _, b := range sq.Blanks {
				key := fmt.Sprintf("q%d_b%d", sq.SubIndex, b.Index)
				if len(b.Answers) > 0 {
					cMap[key] = b.Answers[0]
				}
			}
		}
		allAnswers[c.ID] = cMap
	}

	morning52 := 52
	resp, err := repo.EvaluateCasePaper(ctx, 7, models.CasePaperSubmitReq{
		Year:             targetPaper.Year,
		CaseIDs:          caseIDs,
		Answers:          allAnswers,
		DurationSeconds:  4800,
		CarryoverSeconds: 900,
		MorningScore:     &morning52,
	})
	if err != nil {
		t.Fatalf("EvaluateCasePaper 失败: %v", err)
	}
	if !resp.IsPass || !resp.BothPassed || resp.EarnedScore != 75 || resp.TotalScore != 75 {
		t.Fatalf("预期满分双科通关，实际 earned=%d/%d isPass=%v bothPassed=%v", resp.EarnedScore, resp.TotalScore, resp.IsPass, resp.BothPassed)
	}

	readiness, err := repo.GetAfternoonReadiness(ctx, 7)
	if err != nil {
		t.Fatalf("GetAfternoonReadiness 失败: %v", err)
	}
	if readiness.PaperCount != 1 || readiness.EstimatedScore < 45 || !readiness.IsPassReady || len(readiness.CategoryStats) != 4 {
		t.Fatalf("下午通关评估结果异常: %+v", readiness)
	}
}

// TestSyncWrongBlanks_UniqueKeysAndNoCorrectPollution 验证：
// 1. 首次即答对的空位不会向公共 questions 表插入 case_fill 题目；
// 2. 即使两个小题的 Title 完全相同且都使用 BlankIndex=1，投影的错题标题也不会发生唯一索引碰撞覆盖。
func TestSyncWrongBlanks_UniqueKeysAndNoCorrectPollution(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()

	_, err = repo.BatchImportCases(ctx, []models.AfternoonCase{
		{
			ID:          "case-dup-sub-title",
			Year:        "2026年上半年",
			PaperNumber: 1,
			Category:    "路由技术",
			Title:       "测试同标题小题案例",
			TotalScore:  6,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex: 1,
					Title:    "阅读说明，回答问题",
					Type:     "fill",
					Question: "第一小题命令：(1) ____",
					Blanks: []models.CaseBlank{
						{Index: 1, Prompt: "第一小题第1空", Answers: []string{"system-view"}, Score: 3},
					},
				},
				{
					SubIndex: 2,
					Title:    "阅读说明，回答问题",
					Type:     "fill",
					Question: "第二小题命令：(1) ____",
					Blanks: []models.CaseBlank{
						{Index: 1, Prompt: "第二小题第1空", Answers: []string{"ospf 1"}, Score: 3},
					},
				},
			},
		},
	})
	if err != nil {
		t.Fatalf("BatchImportCases 失败: %v", err)
	}

	var baseCaseFillCnt int
	_ = db.QueryRow("SELECT COUNT(*) FROM questions WHERE type = 'case_fill'").Scan(&baseCaseFillCnt)

	// 场景 A：全部答对 -> 不应往 questions 表插入任何新的 case_fill 题目
	_, err = repo.EvaluateCase(ctx, 101, models.CaseSubmitReq{
		CaseID: "case-dup-sub-title",
		Answers: map[string]string{
			"q1_b1": "sys",
			"q2_b1": "ospf 1",
		},
	})
	if err != nil {
		t.Fatalf("EvaluateCase 全对提交失败: %v", err)
	}
	var cntAfterRight int
	_ = db.QueryRow("SELECT COUNT(*) FROM questions WHERE type = 'case_fill'").Scan(&cntAfterRight)
	if cntAfterRight != baseCaseFillCnt {
		t.Fatalf("首次答对的空位不应投影进 questions 表，预期 %d 条，实际 %d 条", baseCaseFillCnt, cntAfterRight)
	}

	// 场景 B：两个同名小题的第 1 空都答错 -> 必须生成 2 条独立的错题记录，互不覆盖
	_, err = repo.EvaluateCase(ctx, 101, models.CaseSubmitReq{
		CaseID: "case-dup-sub-title",
		Answers: map[string]string{
			"q1_b1": "wrong1",
			"q2_b1": "wrong2",
		},
	})
	if err != nil {
		t.Fatalf("EvaluateCase 全错提交失败: %v", err)
	}
	var cntAfterWrong int
	_ = db.QueryRow("SELECT COUNT(*) FROM questions WHERE type = 'case_fill'").Scan(&cntAfterWrong)
	if cntAfterWrong != baseCaseFillCnt+2 {
		t.Fatalf("预期新增 2 条互不碰撞的 case_fill 错题（总计 %d 条），实际 %d 条", baseCaseFillCnt+2, cntAfterWrong)
	}

	var wrongBookCnt int
	_ = db.QueryRow("SELECT COUNT(*) FROM user_question_states WHERE user_id = 101 AND is_in_wrong_book = 1").Scan(&wrongBookCnt)
	if wrongBookCnt != 2 {
		t.Fatalf("预期错题本中存在 2 条记录，实际 %d 条", wrongBookCnt)
	}
}

func TestBatchImportDefaultBlankScore_AndOmittedMorningScore(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()

	// 1. 导入未填写 blank.Score (默认 0) 的案例，应自动回写为 2 分且判分时实际可获得 2 分
	_, err = repo.BatchImportCases(ctx, []models.AfternoonCase{
		{
			ID:          "case-default-score",
			Year:        "2026年下半年",
			PaperNumber: 1,
			Category:    "交换技术",
			Title:       "默认分值测试案例",
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex: 1,
					Title:    "问题 1",
					Type:     "fill",
					Blanks: []models.CaseBlank{
						{Index: 1, Answers: []string{"vlan 10"}, Score: 0},
					},
				},
			},
		},
	})
	if err != nil {
		t.Fatalf("BatchImportCases 失败: %v", err)
	}

	res, err := repo.EvaluateCase(ctx, 202, models.CaseSubmitReq{
		CaseID:  "case-default-score",
		Answers: map[string]string{"q1_b1": "vlan 10"},
	})
	if err != nil {
		t.Fatalf("EvaluateCase 失败: %v", err)
	}
	if res.TotalScore != 2 || res.EarnedScore != 2 {
		t.Fatalf("预期默认空位分值回写为 2 分且答对得 2/2 分，实际 %d/%d", res.EarnedScore, res.TotalScore)
	}

	// 2. 整套下午卷提交未传 MorningScore (nil) 时，应视为 -1（单考下午），不得误判为上午 0 分连考
	paperResp, err := repo.EvaluateCasePaper(ctx, 202, models.CasePaperSubmitReq{
		Year:            "2026年下半年",
		CaseIDs:         []string{"case-default-score"},
		Answers:         map[string]map[string]string{"case-default-score": {"q1_b1": "vlan 10"}},
		DurationSeconds: -50,
		MorningScore:    nil,
	})
	if err != nil {
		t.Fatalf("EvaluateCasePaper 失败: %v", err)
	}
	if paperResp.MorningScore != -1 {
		t.Fatalf("未传 MorningScore 时预期返回 -1，实际 %d", paperResp.MorningScore)
	}
	if paperResp.DurationSeconds != 0 {
		t.Fatalf("负数耗时应被规范为 0，实际 %d", paperResp.DurationSeconds)
	}
}

func TestInMemCaseRepository_CacheAndInvalidation(t *testing.T) {
	cfg := &config.Config{DBPath: ":memory:"}
	db, err := database.InitDB(cfg)
	if err != nil {
		t.Fatalf("init db failed: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()
	v1 := repo.CatalogVersion()
	if v1 == 0 {
		t.Fatalf("expected initial CatalogVersion > 0")
	}

	initialCases, err := repo.ListCases(ctx)
	if err != nil || len(initialCases) == 0 {
		t.Fatalf("ListCases failed: err=%v len=%d", err, len(initialCases))
	}

	got, err := repo.GetCaseByID(ctx, initialCases[0].ID)
	if err != nil || got.ID != initialCases[0].ID {
		t.Fatalf("GetCaseByID mismatch: err=%v got=%+v", err, got)
	}

	// Mutating returned slice must not corrupt internal cache
	initialCases[0].Title = "mutated-outside"
	freshCases, _ := repo.ListCases(ctx)
	if freshCases[0].Title == "mutated-outside" {
		t.Fatalf("ListCases cache must be isolated from caller slice mutation")
	}

	// BatchImportCases updates cache, increments CatalogVersion, and persists across restart
	imported, err := repo.BatchImportCases(ctx, []models.AfternoonCase{
		{
			ID:         "case-cache-custom-test",
			Year:       "2028年上半年",
			Category:   "路由技术",
			Title:      "缓存失效同步测试案例",
			TotalScore: 2,
			Questions: []models.AfternoonSubQuestion{
				{
					SubIndex: 1,
					Title:    "问题 1",
					Type:     "fill",
					Blanks:   []models.CaseBlank{{Index: 1, Answers: []string{"ospf 1"}, Score: 2, Explanation: "启用 OSPF"}},
				},
			},
		},
	})
	if err != nil || imported != 1 {
		t.Fatalf("BatchImportCases failed: err=%v imported=%d", err, imported)
	}
	if repo.CatalogVersion() <= v1 {
		t.Fatalf("expected CatalogVersion to increment on BatchImportCases (was %d, now %d)", v1, repo.CatalogVersion())
	}
	customItem, err := repo.GetCaseByID(ctx, "case-cache-custom-test")
	if err != nil || customItem.Title != "缓存失效同步测试案例" {
		t.Fatalf("expected newly imported case in O(1) cache, got err=%v item=%+v", err, customItem)
	}

	// Simulate process restart against same SQLite DB: custom imported case must load into cache
	repo2 := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	reloaded, err := repo2.GetCaseByID(ctx, "case-cache-custom-test")
	if err != nil || reloaded.Title != "缓存失效同步测试案例" {
		t.Fatalf("expected persisted custom case loaded into fresh repo cache, got err=%v item=%+v", err, reloaded)
	}
}

func TestSyncWrongBlanksToMistakeBook_RollsBackAndPropagatesError(t *testing.T) {
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()
	cases, err := repo.ListCases(ctx)
	if err != nil || len(cases) == 0 {
		t.Fatalf("ListCases failed: %v", err)
	}
	targetCase := cases[0]

	// 故意删除 answer_logs 表以触发 syncWrongBlanksToMistakeBook 事务中段失败
	if _, err := db.ExecContext(ctx, "DROP TABLE answer_logs"); err != nil {
		t.Fatalf("DROP TABLE answer_logs failed: %v", err)
	}

	_, evalErr := repo.EvaluateCase(ctx, 1, models.CaseSubmitReq{
		CaseID:  targetCase.ID,
		Answers: map[string]string{},
	})
	if evalErr == nil {
		t.Fatalf("expected EvaluateCase to return error when mistake sync SQL fails")
	}

	var projectedCount, stateCount, recordCount int
	_ = db.QueryRowContext(ctx, "SELECT COUNT(*) FROM questions WHERE is_projected = 1").Scan(&projectedCount)
	_ = db.QueryRowContext(ctx, "SELECT COUNT(*) FROM user_question_states WHERE user_id = 1").Scan(&stateCount)
	_ = db.QueryRowContext(ctx, "SELECT COUNT(*) FROM case_records WHERE user_id = 1").Scan(&recordCount)
	if projectedCount != 0 || stateCount != 0 || recordCount != 0 {
		t.Fatalf("expected full rollback on error, got projected=%d state=%d case_records=%d", projectedCount, stateCount, recordCount)
	}
}

func TestGetAfternoonReadiness_RequiresAllFourGroupsAndPapers(t *testing.T) {
	db, err := database.InitDB(&config.Config{DBPath: ":memory:"})
	if err != nil {
		t.Fatalf("InitDB failed: %v", err)
	}
	defer db.Close()

	repo := NewInMemCaseRepository(db, evaluator.NewCaseFillEvaluator())
	ctx := context.Background()

	// 1. 仅刷 1 个板块（即使每次 100% 满分，连续刷 8 次），也不得得出 60+ 稳过线误判
	for i := 0; i < 8; i++ {
		if _, err := db.ExecContext(ctx, `
			INSERT INTO case_records (user_id, case_id, earned_score, total_score, pass_rate, details_json, created_at)
			VALUES (1, 'case-2024-q1', 20, 20, 100, '[]', datetime('now', 'localtime'))
		`); err != nil {
			t.Fatalf("insert case_record failed: %v", err)
		}
	}

	r1, err := repo.GetAfternoonReadiness(ctx, 1)
	if err != nil {
		t.Fatalf("GetAfternoonReadiness failed: %v", err)
	}
	if r1.IsPassReady || r1.EstimatedScore > 20 {
		t.Fatalf("single-group repetition must not pass readiness: got score=%d isPassReady=%v", r1.EstimatedScore, r1.IsPassReady)
	}

	// 2. 完成一套整套 4 题下午卷且达到及格线（56/75）后，预估分与 IsPassReady 才应达标
	if _, err := db.ExecContext(ctx, `
		INSERT INTO case_paper_records (
			user_id, year, earned_score, total_score, is_pass, duration_seconds, carryover_seconds, morning_score, details_json, created_at
		) VALUES (1, '2024年', 56, 75, 1, 3600, 0, 50, '[]', datetime('now', 'localtime'))
	`); err != nil {
		t.Fatalf("insert case_paper_record failed: %v", err)
	}

	r2, err := repo.GetAfternoonReadiness(ctx, 1)
	if err != nil {
		t.Fatalf("GetAfternoonReadiness after paper failed: %v", err)
	}
	if !r2.IsPassReady || r2.EstimatedScore < 45 {
		t.Fatalf("expected IsPassReady=true and score>=45 after passing full paper, got score=%d isPassReady=%v", r2.EstimatedScore, r2.IsPassReady)
	}
}


