package service

import (
	"fmt"
	"math"
	"math/rand"

	"rk-quiz/internal/models"
)

// DynamicQuizService 12 大软考核心计算题无限动态题库引擎 (并发安全，基于 Go 1.20+ 顶层 rand)
type DynamicQuizService struct{}

func NewDynamicQuizService() *DynamicQuizService {
	return &DynamicQuizService{}
}

// GenerateVariant 根据请求类型生成 12 大核心计算题动态题
func (s *DynamicQuizService) GenerateVariant(variantType string) (*models.DynamicVariantQuestion, error) {
	switch variantType {
	case "subnet":
		return s.generateSubnetQuestion(), nil
	case "cidr_summary":
		return s.generateCidrSummaryQuestion(), nil
	case "ip_frag":
		return s.generateIPFragmentQuestion(), nil
	case "pipeline":
		return s.generatePipelineQuestion(), nil
	case "mem_addr":
		return s.generateMemAddrQuestion(), nil
	case "channel":
		return s.generateChannelQuestion(), nil
	case "eth_util":
		return s.generateEthUtilQuestion(), nil
	case "tcp_ospf":
		return s.generateTcpOspfQuestion(), nil
	case "checksum":
		return s.generateChecksumQuestion(), nil
	case "cache":
		return s.generateCacheQuestion(), nil
	case "raid":
		return s.generateRaidQuestion(), nil
	case "pert_rel":
		return s.generatePertRelQuestion(), nil
	default:
		// 默认 12 大题型均匀随机轮巡
		types := []string{
			"subnet", "cidr_summary", "ip_frag", "pipeline", "mem_addr", "channel",
			"eth_util", "tcp_ospf", "checksum", "cache", "raid", "pert_rel",
		}
		choice := types[rand.Intn(len(types))]
		return s.GenerateVariant(choice)
	}
}

// formatAndShuffleOptions 统一纯选项洗牌与前缀拼接辅助函数
// 彻底解决字母前缀错乱与干扰项碰撞问题：先确保 4 个选项纯内容严格互异，洗牌纯内容后，再依次拼上 A./B./C./D.
func formatAndShuffleOptions(correct string, rawDistractors []string, fallbackGenerators ...func() string) ([]string, string) {
	letters := []string{"A", "B", "C", "D"}
	seen := map[string]bool{correct: true}
	var distinctDistractors []string

	for _, d := range rawDistractors {
		if d != "" && !seen[d] {
			seen[d] = true
			distinctDistractors = append(distinctDistractors, d)
			if len(distinctDistractors) == 3 {
				break
			}
		}
	}

	// 若备选不足 3 项，按顺序调用 fallback 补足至 3 个互不相同的干扰项
	for _, gen := range fallbackGenerators {
		if len(distinctDistractors) >= 3 {
			break
		}
		d := gen()
		if d != "" && !seen[d] {
			seen[d] = true
			distinctDistractors = append(distinctDistractors, d)
		}
	}

	allRaw := append([]string{correct}, distinctDistractors...)
	// 洗牌纯内容，不带任何 A./B./C./D. 前缀
	rand.Shuffle(len(allRaw), func(i, j int) { allRaw[i], allRaw[j] = allRaw[j], allRaw[i] })

	var options []string
	answer := "A"
	for i, item := range allRaw {
		options = append(options, fmt.Sprintf("%s. %s", letters[i], item))
		if item == correct {
			answer = letters[i]
		}
	}

	return options, answer
}

// buildDistractorReasons 将“错误选项纯文本 -> 踩坑原因”映射为打乱后的选项字母（A/B/C/D）-> 踩坑原因
func buildDistractorReasons(options []string, answer string, reasonMap map[string]string) map[string]string {
	reasons := make(map[string]string)
	for _, opt := range options {
		if len(opt) < 4 {
			continue
		}
		letter := opt[:1]
		if letter == answer {
			continue
		}
		text := opt[3:] // 去掉 "A. "
		if r, ok := reasonMap[text]; ok && r != "" {
			reasons[letter] = r
		}
	}
	return reasons
}

// 1. IPv4 子网划分 / VLSM 动态题（覆盖 C 类 /25~/29 与 B 类跨第 3 字节 /19~/23 高频考坑）
func (s *DynamicQuizService) generateSubnetQuestion() *models.DynamicVariantQuestion {
	// 50% 概率考查软考最爱挖坑的 B 类跨第 3 字节划分 (/19~/23)
	if rand.Intn(2) == 0 {
		prefix := 19 + rand.Intn(5) // /19, /20, /21, /22, /23
		blockSize3 := 1 << (24 - prefix)
		mask3 := 256 - blockSize3
		numBlocks := 256 / blockSize3
		subIdx := rand.Intn(numBlocks)
		secondOctet := 16 + rand.Intn(16) // 172.16~31

		net3 := subIdx * blockSize3
		bcast3 := net3 + blockSize3 - 1
		host3 := net3 + rand.Intn(blockSize3)
		host4 := rand.Intn(240) + 10

		ip := fmt.Sprintf("172.%d.%d.%d", secondOctet, host3, host4)
		maskStr := fmt.Sprintf("255.255.%d.0", mask3)
		netStr := fmt.Sprintf("172.%d.%d.0", secondOctet, net3)
		bcastStr := fmt.Sprintf("172.%d.%d.255", secondOctet, bcast3)
		maxHostStr := fmt.Sprintf("172.%d.%d.254", secondOctet, bcast3)

		correct := fmt.Sprintf("%s 和 %s", netStr, maxHostStr)
		dist1 := fmt.Sprintf("%s 和 %s", netStr, bcastStr) // 误将广播地址当作最大可用主机
		nextIdx := (subIdx + 1) % numBlocks
		dist2 := fmt.Sprintf("172.%d.%d.0 和 172.%d.%d.254", secondOctet, nextIdx*blockSize3, secondOctet, nextIdx*blockSize3+blockSize3-1)
		dist3 := fmt.Sprintf("172.%d.%d.0 和 172.%d.%d.254", secondOctet, host3, secondOctet, host3) // 误按 /24 切分第 4 字节

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string {
				altIdx := (subIdx + 2) % numBlocks
				return fmt.Sprintf("172.%d.%d.0 和 172.%d.%d.254", secondOctet, altIdx*blockSize3, secondOctet, altIdx*blockSize3+blockSize3-1)
			},
			func() string { return fmt.Sprintf("%s 和 172.%d.%d.254", netStr, secondOctet, net3) },
		)

		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 已知主机 IP = %s，子网掩码 = %s（即 /%d）。
- 关键定位：/%d 落在 17~24 之间，说明【掩码变动发生在第 3 字节】，第 4 字节全部是主机位！

【② 单位换算与隐含陷阱预警】：
- ⚠️ 软考高频杀手坑 1：不能直接把第 3 字节照抄成 /24 处理！
- ⚠️ 软考高频杀手坑 2：广播地址是 %s，最大可用主机地址必须把最后一位减 1，变成 %s（第 3 字节仍是 %d，不是 %d）！

【③ 为什么用这个公式（人话原理）】：
- 第 3 字节掩码为 %d，步长（块大小）= 256 - %d = %d，每个子网连续霸占 %d 个 C 类段（第 4 字节从 .0 一直扫到 .255）。

【④ 手把手分步代入演算】：
1. 求第 3 字节步长：256 - %d = %d；
2. 找第 3 字节区间：从 0 开始按 %d 递增，%d 落在 [%d ~ %d] 区间内；
3. 拼出最终地址：
   - 网络地址（区间首部 + .0）：%s
   - 广播地址（区间尾部 + .255）：%s
   - 最大可用主机地址（广播地址 - 1）：%s

【正确结论】：正确答案为 %s。`, ip, maskStr, prefix, prefix, bcastStr, maxHostStr, bcast3, net3, mask3, mask3, blockSize3, blockSize3, mask3, blockSize3, blockSize3, host3, net3, bcast3, netStr, bcastStr, maxHostStr, answer)

		return &models.DynamicVariantQuestion{
			Type:        "subnet",
			Title:       fmt.Sprintf("【动态考点变式·B类跨字节】某企业内网主机的 IP 地址为 %s/%d（掩码 %s），则该主机所在子网的网络地址和该子网内最大可用主机地址分别为（ ）。", ip, prefix, maskStr),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  3,
			FormulaUsed: "第3字节步长 = 256 - 掩码第3字节；广播地址 = 区间尾.255；最大主机 = 区间尾.254",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: fmt.Sprintf("你把广播地址（%s）直接当成了最大可用主机地址，忘了末位必须减 1 变成 .254！", bcastStr),
				dist2: "第 3 字节区间找偏了，请从 0 开始按步长递增定位当前第 3 字节落在哪一段。",
				dist3: fmt.Sprintf("这是 /%d 掩码（在第 3 字节切分），不能按默认 /24 只切第 4 字节！", prefix),
			}),
		}
	}

	prefix := 25 + rand.Intn(5) // /25, /26, /27, /28, /29
	maskLastByte := 256 - int(math.Pow(2, float64(32-prefix)))
	blockSize := int(math.Pow(2, float64(32-prefix)))
	numSubnets := 256 / blockSize

	subIndex := rand.Intn(numSubnets)
	netThird := rand.Intn(50) + 1
	netFourth := subIndex * blockSize
	bcastFourth := netFourth + blockSize - 1
	hostFourth := netFourth + 1 + rand.Intn(blockSize-2)

	ip := fmt.Sprintf("192.168.%d.%d", netThird, hostFourth)
	maskStr := fmt.Sprintf("255.255.255.%d", maskLastByte)
	netStr := fmt.Sprintf("192.168.%d.%d", netThird, netFourth)
	maxHostStr := fmt.Sprintf("192.168.%d.%d", netThird, bcastFourth-1)

	// 正确答案：该子网的网络地址和最大可用主机地址
	correct := fmt.Sprintf("%s 和 %s", netStr, maxHostStr)

	// 干扰项 1：经典误区，将广播地址误当作最大可用主机地址（忘记 -1）
	dist1 := fmt.Sprintf("%s 和 192.168.%d.%d", netStr, netThird, bcastFourth)

	// 干扰项 2：相邻子网（避免 subIndex == 0 时碰撞）
	nextSubIndex := (subIndex + 1) % numSubnets
	nextNetFourth := nextSubIndex * blockSize
	nextMaxFourth := nextNetFourth + blockSize - 2
	dist2 := fmt.Sprintf("192.168.%d.%d 和 192.168.%d.%d", netThird, nextNetFourth, netThird, nextMaxFourth)

	// 干扰项 3：不同子网或错算块大小（+2 步长，确保完全互异）
	otherSubIndex := (subIndex + 2) % numSubnets
	otherNetFourth := otherSubIndex * blockSize
	otherMaxFourth := otherNetFourth + blockSize - 2
	dist3 := fmt.Sprintf("192.168.%d.%d 和 192.168.%d.%d", netThird, otherNetFourth, netThird, otherMaxFourth)

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("192.168.%d.0 和 192.168.%d.254", netThird, netThird) },
		func() string { return fmt.Sprintf("192.168.%d.%d 和 192.168.%d.%d", netThird, netFourth, netThird, bcastFourth+1) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 已知主机 IP = %s，子网掩码 = %s（即 /%d）。
- 前置概念：1 个字节上限是 256，子网就是把 256 个门牌按步长均分成几段。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 题目问的是“最大可用主机地址”，千万别把“广播地址”直接当成最大可用地址（广播地址必须再减 1）！

【③ 为什么用这个公式（人话原理）】：
- 掩码末字节是 %d，还剩 256 - %d = %d 个位置没被锁死，这就是每一段的块大小（步长）。每一段第一个号码做网络地址，最后一个做广播地址。

【④ 手把手分步代入演算】：
1. 求步长：256 - %d = %d；
2. 找区间：从 0 开始按 %d 递增分段，%d 落在 [%d ~ %d] 区间内；
3. 报答案：
   - 网络地址（区间首地址）：%s
   - 广播地址（区间末地址）：192.168.%d.%d
   - 最大可用主机地址（广播地址 - 1）：%s

【正确结论】：正确答案为 %s。`, ip, maskStr, prefix, maskLastByte, maskLastByte, blockSize, maskLastByte, blockSize, blockSize, hostFourth, netFourth, bcastFourth, netStr, netThird, bcastFourth, maxHostStr, answer)

	return &models.DynamicVariantQuestion{
		Type:        "subnet",
		Title:       fmt.Sprintf("【动态考点变式】某局域网主机的 IP 地址为 %s，子网掩码为 %s，则该主机所在子网的网络地址和该子网内最大可用主机地址分别为（ ）。", ip, maskStr),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "块大小 = 256 - 掩码末字节；最大可用主机 = 广播地址 - 1",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: fmt.Sprintf("你把广播地址（192.168.%d.%d）直接当成了最大可用主机地址，忘了广播地址必须再减 1！", netThird, bcastFourth),
			dist2: "你找错子网区间了！IP 落在了前一个子网区间，注意从 0 开始按步长递增分段。",
			dist3: "你把块大小（步长）算偏了，请核对：块大小 = 256 - 掩码末字节。",
		}),
	}
}

// 2. 流水线周期、总耗时与吞吐率动态题
func (s *DynamicQuizService) generatePipelineQuestion() *models.DynamicVariantQuestion {
	steps := []int{
		rand.Intn(3) + 1, // 1~3 ns
		rand.Intn(2) + 1, // 1~2 ns
		rand.Intn(4) + 3, // 3~6 ns (瓶颈段)
		rand.Intn(2) + 1, // 1~2 ns
		rand.Intn(3) + 2, // 2~4 ns
	}

	maxStep := 0
	sumSteps := 0
	for _, v := range steps {
		if v > maxStep {
			maxStep = v
		}
		sumSteps += v
	}

	n := []int{100, 200, 500, 1000}[rand.Intn(4)]
	totalTime := sumSteps + (n-1)*maxStep

	correct := fmt.Sprintf("%dns，%dns", maxStep, totalTime)
	dist1 := fmt.Sprintf("%dns，%dns", maxStep, n*maxStep)                                      // 忽略第一条指令建立耗时
	dist2 := fmt.Sprintf("%dns，%dns", sumSteps, n*sumSteps)                                    // 误当作无流水线串行执行
	dist3 := fmt.Sprintf("%dns，%dns", sumSteps/len(steps), (sumSteps/len(steps))*n)           // 误用平均耗时

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%dns，%dns", maxStep+1, totalTime+n) },
		func() string { return fmt.Sprintf("%dns，%dns", maxStep, totalTime-maxStep) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 各部件耗时分别为：%dns、%dns、%dns、%dns、%dns（共 5 段，各段不等长）；指令总数 n = %d 条。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 重大陷阱：各段耗时不相等！绝对不能直接套等长简化公式 (k + n - 1) × Δt，否则会算错！必须用“第1条完整耗时 + (n - 1) × 最长段”。

【③ 为什么用这个公式（人话原理）】：
- 就像洗车房 5 个工位：第 1 辆车必须老老实实走完所有工位；从第 2 辆车开始，每隔“最慢那个工位的时间 Δt”就会开出一辆车。

【④ 手把手分步代入演算】：
1. 找流水线周期 Δt（木桶效应取最大）：max(%d, %d, %d, %d, %d) = %dns；
2. 算第 1 条指令完整耗时：%d + %d + %d + %d + %d = %dns；
3. 算剩下 n - 1 = %d 条流水推进时间：%d × %dns = %dns；
4. 总耗时 T = %d + %d = %dns。

【正确结论】：正确答案为 %s。`, steps[0], steps[1], steps[2], steps[3], steps[4], n, steps[0], steps[1], steps[2], steps[3], steps[4], maxStep, steps[0], steps[1], steps[2], steps[3], steps[4], sumSteps, n-1, n-1, maxStep, (n-1)*maxStep, sumSteps, (n-1)*maxStep, totalTime, answer)

	return &models.DynamicVariantQuestion{
		Type:        "pipeline",
		Title:       fmt.Sprintf("【动态考点变式】某计算机指令流水线由取指、译码、执行、访存和写回 5 个部件构成，各部件单步执行时间分别为 %dns、%dns、%dns、%dns、%dns。若连续执行 %d 条指令，则该流水线的操作周期和总耗时分别为（ ）。", steps[0], steps[1], steps[2], steps[3], steps[4], n),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "Δt = max(各段耗时)；T = 1条完整耗时 + (n - 1) * Δt",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "你直接用 n × Δt 算总耗时，漏掉了第 1 条指令完整走完 5 个工位的时间！",
			dist2: "你把流水线当成了无流水的“串行排队”，全部指令都乘以了单条总耗时。",
			dist3: "流水线周期 Δt 看的是“最慢那个工位（最大值）”，而不是平均值！",
		}),
	}
}

// 3. 香农定理 & 奈奎斯特准则 (含 dB 换算) 动态题
func (s *DynamicQuizService) generateChannelQuestion() *models.DynamicVariantQuestion {
	isShannon := rand.Intn(2) == 0

	if isShannon {
		// 香农定理 C = W * log2(1 + S/N)
		wKHz := (rand.Intn(4) + 1) * 3 // 3kHz, 6kHz, 9kHz, 12kHz
		wHz := wKHz * 1000
		dbVals := []int{10, 20, 30}
		db := dbVals[rand.Intn(len(dbVals))]
		snRatio := int(math.Pow(10, float64(db)/10))
		log2Val := math.Log2(float64(1 + snRatio))
		cKbps := math.Round(float64(wKHz)*log2Val*10) / 10
		cBps := math.Round(float64(wHz) * log2Val)

		correct := fmt.Sprintf("%.1f kbps", cKbps)
		dist1 := fmt.Sprintf("%.1f kbps", math.Round(cKbps*2*10)/10)
		dist2 := fmt.Sprintf("%.1f kbps", math.Round(cKbps*0.75*10)/10)
		dist3 := fmt.Sprintf("%.1f kbps", math.Round(float64(wKHz)*(log2Val+3)*10)/10)

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string { return fmt.Sprintf("%.1f kbps", math.Round(cKbps*0.5*10)/10) },
			func() string { return fmt.Sprintf("%.1f kbps", float64(wKHz*db)) },
		)

		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 信道带宽 W = %d kHz，信噪比 = %d dB（分贝）。
- 题干关键词“高斯白噪声信道” ⇒ 必须用有噪极限公式【香农定理】。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：公式里的 W 单位是 Hz，不是 kHz！必须先换算：W = %d kHz = %d Hz。
- ⚠️ 陷阱 2：不能把 %d dB 直接当成 S/N 代进公式！dB 是“分贝刻度”，必须先还原成纯倍数：dB = 10 × lg(S/N)。

【③ 为什么用这个公式（人话原理）】：
- 带宽 W 决定了路有多宽，1 + S/N 决定了信号比杂音强多少倍（S=0 时 log2(1)=0，容量正好归 0），log2 把倍数折算成每次能传的比特数。

【④ 手把手分步代入演算】：
1. 分贝还原：lg(S/N) = %d / 10 = %d ⇒ S/N = 10^%d = %d；
2. 求对数项：log2(1 + %d) ≈ %.2f；
3. 代入香农公式 C = W × log2(1 + S/N) = %d × %.2f ≈ %.0f bps ≈ %.1f kbps。

【正确结论】：正确答案为 %s。`, wKHz, db, wKHz, wHz, db, db, db/10, db/10, snRatio, snRatio, log2Val, wHz, log2Val, cBps, cKbps, answer)

		return &models.DynamicVariantQuestion{
			Type:        "channel",
			Title:       fmt.Sprintf("【动态考点变式】某高斯白噪声信道的信道带宽为 %d kHz，信噪比为 %d dB。根据香农定理，该信道的极限理论信息传输速率约为（ ）。", wKHz, db),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  3,
			FormulaUsed: "香农公式: C = W * log2(1 + S/N)，其中 S/N = 10^(dB/10)",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: "你多乘了一次系数 2！有噪声的【香农公式】前面没有 2（只有无噪奈奎斯特才有 2W）。",
				dist2: "对数项 log2(1 + S/N) 算偏了，请先将分贝 dB 还原成 10^(dB/10) 再求 log2。",
				dist3: "log2(1 + S/N) 取值偏大，记住 10dB→log2(11)≈3.46、20dB→log2(101)≈6.66、30dB→log2(1001)≈9.97。",
			}),
		}
	}

	// 奈奎斯特准则
	wKHz := (rand.Intn(4) + 1) * 4 // 4, 8, 12, 16 kHz
	wHz := wKHz * 1000
	modLevels := []int{4, 8, 16, 64}[rand.Intn(4)]
	vBits := int(math.Log2(float64(modLevels)))
	maxRateKbps := (2 * wHz * vBits) / 1000

	correct := fmt.Sprintf("%d kbps", maxRateKbps)
	dist1 := fmt.Sprintf("%d kbps", (wHz*vBits)/1000)          // 经典失误：漏乘系数 2
	dist2 := fmt.Sprintf("%d kbps", (2*wHz*modLevels)/1000)    // 经典失误：误将离散状态数 M 当作 bit 数
	dist3 := fmt.Sprintf("%d kbps", maxRateKbps*2)             // 误算成双倍带宽

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%d kbps", (wHz*modLevels)/1000) },
		func() string { return fmt.Sprintf("%d kbps", maxRateKbps+30) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 信道带宽 W = %d kHz，调制离散电平/状态数 N = %d。
- 题干关键词“无噪声理想信道” ⇒ 用【奈奎斯特定理】。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：W 必须先从 kHz 换成 Hz：W = %d kHz = %d Hz。
- ⚠️ 陷阱 2：千万别直接乘以 %d！%d 是电平种类数 N，必须先算 log2(%d) 求出每个码元携带的比特数（%d bit）；也别忘了前面乘以系数 2！

【③ 为什么用这个公式（人话原理）】：
- 无噪信道每秒最多发 B = 2W 个信号波形（波特率），每个波形有 %d 种变化就能代表 %d 位二进制数，两者相乘就是最大比特率。

【④ 手把手分步代入演算】：
1. 极限波特率 B = 2 × W = 2 × %d = %d Baud；
2. 单码元比特数 = log2(%d) = %d bit（因为 2^%d = %d）；
3. 最大数据传输速率 C = %d × %d = %d bps = %d kbps。

【正确结论】：正确答案为 %s。`, wKHz, modLevels, wKHz, wHz, modLevels, modLevels, modLevels, vBits, modLevels, vBits, wHz, 2*wHz, modLevels, vBits, vBits, modLevels, 2*wHz, vBits, 2*wHz*vBits, maxRateKbps, answer)

	return &models.DynamicVariantQuestion{
		Type:        "channel",
		Title:       fmt.Sprintf("【动态考点变式】某无噪声理想低通信道的带宽为 %d kHz，若采用 %d 进制调制（每个信号电平代表不同的离散状态），则该信道的最大理论数据传输速率为（ ）。", wKHz, modLevels),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "奈奎斯特公式: C = 2 * W * log2(N) (bps)",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "你漏乘了奈奎斯特公式前面的系数 2（极限波特率 B = 2W）！",
			dist2: fmt.Sprintf("你直接把状态数 N=%d 当成比特数去乘了，必须先求 log2(%d)=%d bit！", modLevels, modLevels, vBits),
			dist3: "带宽 W 不需要再翻倍一次，2W 已经包含 2 倍系数。",
		}),
	}
}

// 4. CRC 校验码 & 海明码校验位动态题
func (s *DynamicQuizService) generateChecksumQuestion() *models.DynamicVariantQuestion {
	isHamming := rand.Intn(2) == 0

	if isHamming {
		// 海明码 2^r >= k + r + 1（第6版教程统一符号：k=数据位，r=校验位）
		kBits := []int{8, 16, 24, 32, 64}[rand.Intn(5)]
		r := 1
		for math.Pow(2, float64(r)) < float64(kBits+r+1) {
			r++
		}

		correct := fmt.Sprintf("%d 位", r)
		dist1 := fmt.Sprintf("%d 位", r-1)
		dist2 := fmt.Sprintf("%d 位", r+1)
		dist3 := fmt.Sprintf("%d 位", r+2)

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string { return fmt.Sprintf("%d 位", r+3) },
		)

		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 有效数据位长度 k = %d 位，要求自动检测并纠正 1 位错，求校验位长度 r。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 常见错法：很多人忘了不等式右边除了 k 和 r 还要“+ 1”，少加这 1 个状态就可能选小 1 位！

【③ 为什么用这个公式（人话原理）】：
- r 位校验码最多表示 2^r 种状态。数据位（%d 个）和校验位（r 个）任何 1 位都可能出错，外加 1 种“全部正确、没有出错”的状态，所以至少需要 k + r + 1 种状态来一一指认。

【④ 手把手分步代入演算（从小到大试数）】：
1. 试算 r = %d：2^%d = %d，右边 = %d + %d + 1 = %d（%d < %d，不够，淘汰）；
2. 试算 r = %d：2^%d = %d，右边 = %d + %d + 1 = %d（%d ≥ %d，刚好满足！）。
故至少需要 %d 位校验位。

【正确结论】：正确答案为 %s。`, kBits, kBits, r-1, r-1, int(math.Pow(2, float64(r-1))), kBits, r-1, kBits+r, int(math.Pow(2, float64(r-1))), kBits+r, r, r, int(math.Pow(2, float64(r))), kBits, r, kBits+r+1, int(math.Pow(2, float64(r))), kBits+r+1, r, answer)

		return &models.DynamicVariantQuestion{
			Type:        "checksum",
			Title:       fmt.Sprintf("【动态考点变式】若某通信系统需要使用海明校验码传输 %d 位有效数据，为实现 1 位错码的自动检测与纠错，则至少需要添加（ ）位海明校验位。", kBits),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  3,
			FormulaUsed: "海明校验位不等式（第6版标准符号）: 2^r >= k + r + 1（k 为数据位，r 为校验位）",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: fmt.Sprintf("你少算了 1 位！r=%d 时 2^%d = %d，小于 %d + %d + 1 = %d（可能漏掉了“+1”全对状态）。", r-1, r-1, int(math.Pow(2, float64(r-1))), kBits, r-1, kBits+r),
				dist2: fmt.Sprintf("r=%d 虽然能满足不等式，但题目问的是“至少需要”多少位，%d 位就够了！", r+1, r),
				dist3: fmt.Sprintf("校验位过多！只需要满足 2^r ≥ k + r + 1 的最小整数 r=%d 即可。", r),
			}),
		}
	}

	// CRC 生成多项式与校验位位数
	polyNames := []string{"X^4 + X + 1", "X^5 + X^2 + 1", "X^3 + X + 1", "X^4 + X^3 + 1"}
	polyDegrees := []int{4, 5, 3, 4}
	polyBin := []string{"10011", "100101", "1011", "11001"}
	idx := rand.Intn(len(polyNames))
	pName := polyNames[idx]
	deg := polyDegrees[idx]
	binCode := polyBin[idx]

	correct := fmt.Sprintf("%d 位，%s", deg, binCode)
	dist1 := fmt.Sprintf("%d 位，%s", deg+1, binCode)
	dist2 := fmt.Sprintf("%d 位，%s", deg, binCode[1:])
	dist3 := fmt.Sprintf("%d 位，%s", deg-1, binCode+"0")

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%d 位，%s", deg+2, binCode) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 约定生成多项式 G(X) = %s。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱：多项式从最高次幂 X^%d 一路写到常数项 X^0（就是 1），中间缺了哪次幂，对应二进制那一位必须补 0，千万别漏写！

【③ 为什么用这个公式（人话原理）】：
- 生成多项式的最高次幂 R，决定了余数最多有 R 位，所以数据末尾要补 R 个 0 去做模 2 除法；除数就是把“有这项写 1、缺这项写 0”排成一排。

【④ 手把手分步代入演算】：
1. 看最高次幂：%s 中最高是 X^%d ⇒ 校验位长度 = %d 位；
2. 从 X^%d 到 X^0 逐项写出系数（有写 1，无写 0）⇒ 二进制除数序列为 %s。

【正确结论】：正确答案为 %s。`, pName, deg, pName, deg, deg, deg, binCode, answer)

	return &models.DynamicVariantQuestion{
		Type:        "checksum",
		Title:       fmt.Sprintf("【动态考点变式】在采用循环冗余校验码（CRC）进行数据差错校验时，若约定的生成多项式为 G(X) = %s，则编码时需要在原始数据帧后附加（ ）位校验码，其对应的二进制除数序列为（ ）。", pName),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  2,
		FormulaUsed: "CRC校验位长度 = 生成多项式最高幂阶 R；除数序列为多项式系数",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: fmt.Sprintf("你把“除数位数（%d位）”当成了“校验码位数”！校验码位数等于最高次幂 %d（比除数少 1 位）。", deg+1, deg),
			dist2: "你把二进制除数的最高位 1 漏掉了，必须从最高次幂一直写到常数项 1。",
			dist3: "CRC 校验位位数等于多项式最高幂次 R，而不是 R-1，且常数项 1 对应末尾也是 1。",
		}),
	}
}

// 5. Cache-主存等效平均访问时间动态题
func (s *DynamicQuizService) generateCacheQuestion() *models.DynamicVariantQuestion {
	tcNs := []int{2, 5, 10}[rand.Intn(3)]           // Cache 访问时间 2~10ns
	tmNs := tcNs * (rand.Intn(6) + 5)               // 主存访问时间为 Cache 的 5~10 倍
	hitRatePercent := []int{90, 95, 98}[rand.Intn(3)] // 命中率 90%~98%
	h := float64(hitRatePercent) / 100.0

	// 等效时间 ta = h * tc + (1 - h) * tm
	ta := h*float64(tcNs) + (1.0-h)*float64(tmNs)
	eff := (float64(tcNs) / ta) * 100.0

	correct := fmt.Sprintf("%.2fns，%.1f%%", ta, eff)
	dist1 := fmt.Sprintf("%.2fns，%.1f%%", ta+2.5, math.Max(10.0, eff-12.0))
	dist2 := fmt.Sprintf("%.2fns，%.1f%%", (float64(tcNs)+float64(tmNs))/2.0, 50.0) // 误用简单算术平均
	dist3 := fmt.Sprintf("%.2fns，%.1f%%", (1.0-h)*float64(tmNs), math.Min(98.0, eff+8.0))

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%.2fns，%.1f%%", float64(tcNs)*2.0, 60.0) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- Cache 访问周期 tc = %dns，主存访问周期 tm = %dns，Cache 命中率 h = %d%%（即 %.2f），未命中率 1 - h = %.2f。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱：系统效率 e 问的是“实际平均速度比理想 Cache 速度慢了多少”，公式是 e = tc / ta（tc 在分子、ta 在分母），千万别除反了！

【③ 为什么用这个公式（人话原理）】：
- 采用“同时（并行）访问 Cache 与主存”方式：100 次访存里，有 %d 次在 Cache 命中耗时 tc；剩下 %d 次未命中直接在主存完成耗时 tm，按比例加权平均就是等效耗时 ta（注：若题目强调“串行先查 Cache 未命中再查主存”，则未命中耗时为 tc + tm，公式变为 ta = tc + (1-h)×tm）。

【④ 手把手分步代入演算】：
1. 等效平均访问时间 ta = h × tc + (1 - h) × tm
   = %.2f × %d + (1 - %.2f) × %d = %.2f + %.2f = %.2fns；
2. 存储系统访问效率 e = tc / ta = %d / %.2f ≈ %.1f%%。

【正确结论】：正确答案为 %s。`, tcNs, tmNs, hitRatePercent, h, 1.0-h, hitRatePercent, 100-hitRatePercent, h, tcNs, h, tmNs, h*float64(tcNs), (1.0-h)*float64(tmNs), ta, tcNs, ta, eff, answer)

	return &models.DynamicVariantQuestion{
		Type:        "cache",
		Title:       fmt.Sprintf("【动态考点变式】某计算机系统的存储器层次结构中，CPU 并行（同时）访问 Cache 与主存，Cache 的读写周期为 %dns，主存储器的读写周期为 %dns。若 Cache 的平均命中率为 %d%%，则该 Cache-主存系统的等效平均访问时间和系统访问效率分别为（ ）。", tcNs, tmNs, hitRatePercent),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "ta = h * tc + (1 - h) * tm；效率 e = tc / ta",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist2: "你用了简单算术平均 (tc+tm)/2！必须按命中率 h 和未命中率 (1-h) 做加权平均。",
			dist3: "你漏掉了命中部分 h × tc 的耗时，只算了未命中部分 (1-h) × tm！",
			dist1: "加权平均或效率 e = tc / ta 计算有偏差，请核对：ta = h×tc + (1-h)×tm。",
		}),
	}
}

// 6. RAID 5 / RAID 6 / RAID 10 容量与容错动态题
func (s *DynamicQuizService) generateRaidQuestion() *models.DynamicVariantQuestion {
	raidType := []string{"RAID 5", "RAID 6", "RAID 10"}[rand.Intn(3)]
	diskCap := []int{2, 4, 8, 16}[rand.Intn(4)]

	var nDisks int
	var usableCap int
	var faultTol int
	var formula string
	var desc string

	switch raidType {
	case "RAID 5":
		nDisks = rand.Intn(4) + 4 // 4~7 块盘
		usableCap = (nDisks - 1) * diskCap
		faultTol = 1
		formula = "RAID 5 可用容量 = (N - 1) * 单盘容量；容错上限 = 1 块盘"
		desc = "采用分布式奇偶校验，校验信息等效占用 1 块硬盘容量，最多允许 1 块磁盘损坏。"
	case "RAID 6":
		nDisks = rand.Intn(4) + 5 // 5~8 块盘
		usableCap = (nDisks - 2) * diskCap
		faultTol = 2
		formula = "RAID 6 可用容量 = (N - 2) * 单盘容量；容错上限 = 2 块盘"
		desc = "采用双重分布式奇偶校验（P+Q校验），校验信息等效占用 2 块硬盘容量，最多允许 2 块磁盘同时损坏。"
	default: // RAID 10
		nDisks = (rand.Intn(3) + 2) * 2 // 4, 6, 8 偶数块盘
		usableCap = (nDisks / 2) * diskCap
		faultTol = nDisks / 2 // 每对镜像最多允许坏 1 块，最多可同时坏 N/2 块（同组不能全坏）
		formula = "RAID 10 可用容量 = (N / 2) * 单盘容量 (50%利用率)；最多允许同时损坏 N / 2 块盘（前提：不同镜像对各坏 1 块，最坏同组坏 2 块即失效）"
		desc = "采用先镜像再条带化（RAID 1+0），磁盘空间利用率为 50%，共有 N/2 组镜像对，每组允许坏 1 块，因此最多允许同时损坏 N/2 块盘（但同一镜像对内不能同时坏 2 块）。"
	}

	correct := fmt.Sprintf("%dTB，%d 块", usableCap, faultTol)
	dist1 := fmt.Sprintf("%dTB，%d 块", nDisks*diskCap, 0) // 误算成 RAID 0（无容错，100%容量）
	dist2 := fmt.Sprintf("%dTB，%d 块", (nDisks/2)*diskCap, 1) // 误算成 50% 镜像利用率
	dist3 := fmt.Sprintf("%dTB，%d 块", usableCap, faultTol+2) // 容错块数多算

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%dTB，%d 块", (nDisks-1)*diskCap, faultTol+1) },
		func() string { return fmt.Sprintf("%dTB，%d 块", (nDisks-2)*diskCap, 1) },
		func() string { return fmt.Sprintf("%dTB，%d 块", usableCap+diskCap, faultTol) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 阵列类型 = %s，物理硬盘总数 N = %d 块，单盘容量 = %dTB。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱：千万别把 %s 当成 RAID 0（全部 %dTB 可用但容错为 0）或盲目按 50%% 算！记住：RAID 5 扣 1 块盘做校验，RAID 6 扣 2 块盘做双重校验，RAID 10 永远折半（50%%）。

【③ 为什么用这个公式（人话原理）】：
- %s

【④ 手把手分步代入演算】：
1. 套用公式：%s
2. 有效容量计算 = %dTB；
3. 容错上限 = 最多允许同时损坏 %d 块物理硬盘而不丢数据。

【正确结论】：正确答案为 %s。`, raidType, nDisks, diskCap, raidType, nDisks*diskCap, desc, formula, usableCap, faultTol, answer)

	return &models.DynamicVariantQuestion{
		Type:        "raid",
		Title:       fmt.Sprintf("【动态考点变式】某企业服务器采用 %s 技术构建企业存储阵列，共包含 %d 块单盘容量均为 %dTB 的物理硬盘。则该磁盘阵列的实际有效用户数据容量和最多允许同时损坏的硬盘数量分别为（ ）。", raidType, nDisks, diskCap),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  2,
		FormulaUsed: formula,
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "你把奇偶校验占用的硬盘也算进可用空间了（这是无容错的 RAID 0！）。",
			dist2: "只有 RAID 1 / RAID 10 才按 50% 折半算容量，RAID 5 只扣 1 块盘，RAID 6 只扣 2 块盘。",
			dist3: "容错盘数记错了！RAID 5 最多坏 1 块，RAID 6 最多坏 2 块。",
		}),
	}
}

// 7. CIDR 路由汇总 / 超网聚合动态题
func (s *DynamicQuizService) generateCidrSummaryQuestion() *models.DynamicVariantQuestion {
	bits := []int{2, 3}[rand.Intn(2)] // 聚合 4 个(/22) 或 8 个(/21) C类网段
	block := 1 << bits
	maxSlot := 256/block - 2
	baseThird := (rand.Intn(maxSlot) + 1) * block
	secondOctet := 16 + rand.Intn(16)
	summaryPrefix := 24 - bits

	var listed []int
	if bits == 2 {
		listed = []int{baseThird, baseThird + 1, baseThird + 2, baseThird + 3}
	} else {
		listed = []int{baseThird, baseThird + 2, baseThird + 5, baseThird + 7}
	}

	correct := fmt.Sprintf("172.%d.%d.0/%d", secondOctet, baseThird, summaryPrefix)
	dist1 := fmt.Sprintf("172.%d.%d.0/%d", secondOctet, baseThird, summaryPrefix+1) // 前缀过长，无法覆盖全部网段
	coarseBase := baseThird - (baseThird % (block * 2))
	dist2 := fmt.Sprintf("172.%d.%d.0/%d", secondOctet, coarseBase, summaryPrefix-1) // 过度汇总，引入多余网段
	dist3 := fmt.Sprintf("172.%d.%d.0/24", secondOctet, baseThird)                   // 未做汇总

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("172.%d.%d.0/%d", secondOctet, baseThird+block, summaryPrefix) },
	)

	minThird := listed[0]
	maxThird := listed[len(listed)-1]
	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 待汇总网段为 172.%d.%d.0/24、172.%d.%d.0/24、172.%d.%d.0/24、172.%d.%d.0/24。
- 前两字节 172.%d 完全相同（已锁定 16 位），只需把第 3 字节写成 8 位二进制找最长公共前缀！

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱：路由汇总必须求“最精确（掩码最长）的最小超网”，不能随便给个 /%d 把无关网段也吞进来，也不能给 /%d 漏掉后面的网段！

【③ 为什么用这个公式（人话原理）】：
- 只要比较“最小网段”和“最大网段”的第 3 字节二进制：从左往右数，前面一模一样的位留作网络号，后面开始分叉的位全归零做主机位。

【④ 手把手分步代入演算】：
1. 写二进制（第 3 字节）：
   - 最小 %3d = %08b
   - 最大 %3d = %08b
2. 数公共前缀：前 %d 位完全一致（后 %d 位有变化）；
3. 算聚合掩码：16 + %d = /%d；
4. 保留前 %d 位、后 %d 位清零得第 3 字节 = %d，故最小超网为 %s。

【正确结论】：正确答案为 %s。`,
		secondOctet, listed[0], secondOctet, listed[1], secondOctet, listed[2], secondOctet, listed[3],
		secondOctet, summaryPrefix-1, summaryPrefix+1,
		minThird, minThird, maxThird, maxThird,
		8-bits, bits, 8-bits, summaryPrefix, 8-bits, bits, baseThird, correct, answer)

	return &models.DynamicVariantQuestion{
		Type:        "cidr_summary",
		Title:       fmt.Sprintf("【动态考点变式】某路由器需要将以下 4 条路由表项汇聚为一条最精确的 CIDR 超网路由：172.%d.%d.0/24、172.%d.%d.0/24、172.%d.%d.0/24、172.%d.%d.0/24。则汇聚后的路由地址应为（ ）。", secondOctet, listed[0], secondOctet, listed[1], secondOctet, listed[2], secondOctet, listed[3]),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "汇总前缀 = 16 + 第3字节最高公共二进制位数（找最小与最大网段异或首分叉位）",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: fmt.Sprintf("/%d 只能覆盖 %d 个 C 类段，装不下最大的 172.%d.%d.0/24！", summaryPrefix+1, block/2, secondOctet, maxThird),
			dist2: fmt.Sprintf("/%d 汇总过度了，吞入了不属于题干的冗余网段，软考要求选最精确的最小超网 /%d。", summaryPrefix-1, summaryPrefix),
			dist3: "/24 根本没有向高位借位汇总，只代表单条路由。",
		}),
	}
}

// 8. IPv4 数据报分片计算动态题（总长度、MF 标志、8 字节对齐片偏移）
func (s *DynamicQuizService) generateIPFragmentQuestion() *models.DynamicVariantQuestion {
	mtuList := []int{1500, 1400, 1000, 576}
	mtu := mtuList[rand.Intn(len(mtuList))]
	rawMaxData := mtu - 20
	maxData := (rawMaxData / 8) * 8 // 强制向下取 8 的整数倍！

	numFrags := 3 + rand.Intn(2)              // 3 片或 4 片
	lastData := (rand.Intn(35) + 12) * 8      // 96 ~ 368 字节，小于最小 maxData(552)
	totalData := (numFrags-1)*maxData + lastData
	totalLen := totalData + 20

	askLast := rand.Intn(2) == 0
	if askLast {
		lastTotalLen := lastData + 20
		lastOffset := ((numFrags - 1) * maxData) / 8
		correct := fmt.Sprintf("%d 片，总长 %dB，MF=0，片偏移 %d", numFrags, lastTotalLen, lastOffset)
		dist1 := fmt.Sprintf("%d 片，总长 %dB，MF=0，片偏移 %d", numFrags, lastTotalLen, (numFrags-1)*maxData) // 忘除以 8
		dist2 := fmt.Sprintf("%d 片，总长 %dB，MF=0，片偏移 %d", numFrags, lastData, lastOffset)              // 忘加 20B 首部
		dist3 := fmt.Sprintf("%d 片，总长 %dB，MF=1，片偏移 %d", numFrags, lastTotalLen, lastOffset)          // 尾片 MF 误写 1

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string { return fmt.Sprintf("%d 片，总长 %dB，MF=0，片偏移 %d", numFrags-1, lastTotalLen, lastOffset) },
		)

		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 原 IP 数据报总长 = %dB（含固定 20B IP 首部，故纯数据载荷 = %d - 20 = %dB），链路 MTU = %dB。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1（8字节对齐）：单片最大可用空间 MTU - 20 = %dB，但除最后一片外，每片数据载荷必须是 8 的整数倍 ⇒ 向下取整为 %dB！
- ⚠️ 陷阱 2（片偏移单位）：片偏移字段以【8 字节】为单位，必须把起始字节下标除以 8！
- ⚠️ 陷阱 3（首部重算）：每个分片都要各自带 20B IP 首部，最后一片总长 = 剩余载荷 + 20B，且最后一片 MF = 0。

【③ 为什么用这个公式（人话原理）】：
- 货车限重 MTU=%dB，车头固定占 20B，且货箱按 8B 一箱打包，前 %d 车每车拉 %dB，最后一车拉剩下的 %dB 并再配一个 20B 车头。

【④ 手把手分步代入演算】：
1. 原纯数据载荷 = %d - 20 = %dB；
2. 单片最大数据载荷 = floor((%d - 20) / 8) × 8 = %dB；
3. 分片拆分：前 %d 片各装 %dB（共 %dB），最后第 %d 片装 %dB ⇒ 共 %d 片；
4. 最后一片指标：
   - 总长度 = %d + 20 = %dB；
   - MF 标志位 = 0（表示后面没有更多分片）；
   - 片偏移 = %d ÷ 8 = %d。

【正确结论】：正确答案为 %s。`, totalLen, totalLen, totalData, mtu, rawMaxData, maxData, mtu, numFrags-1, maxData, lastData, totalLen, totalData, mtu, maxData, numFrags-1, maxData, (numFrags-1)*maxData, numFrags, lastData, numFrags, lastData, lastTotalLen, (numFrags-1)*maxData, lastOffset, answer)

		return &models.DynamicVariantQuestion{
			Type:        "ip_frag",
			Title:       fmt.Sprintf("【动态考点变式】一个总长度为 %d 字节的 IPv4 数据报（固定首部 20 字节，无选项）需要经过 MTU 为 %d 字节的链路传输。则该数据报需要被分为几片？最后一个分片的总长度、MF 标志位和片偏移字段值分别为（ ）。", totalLen, mtu),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  3,
			FormulaUsed: "单片最大数据 = ⌊(MTU-20)/8⌋×8；片偏移 = 起始数据字节 ÷ 8；尾片 MF=0",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: "你忘了 IP 报头中“片偏移”是以 8 字节为单位的！必须用起始字节数除以 8。",
				dist2: "你把纯数据载荷当成了分片总长度！每一个分片都必须重新加上 20 字节的 IP 首部。",
				dist3: "MF (More Fragments) 为 1 表示后面还有分片，最后一片必须为 MF=0！",
			}),
		}
	}

	// 考第 2 片指标
	frag2TotalLen := maxData + 20
	frag2Offset := maxData / 8
	correct := fmt.Sprintf("%d 片，总长 %dB，MF=1，片偏移 %d", numFrags, frag2TotalLen, frag2Offset)
	dist1 := fmt.Sprintf("%d 片，总长 %dB，MF=1，片偏移 %d", numFrags, frag2TotalLen, maxData) // 忘除 8
	dist2 := fmt.Sprintf("%d 片，总长 %dB，MF=0，片偏移 %d", numFrags, frag2TotalLen, frag2Offset)
	dist3 := fmt.Sprintf("%d 片，总长 %dB，MF=1，片偏移 %d", numFrags, maxData, frag2Offset) // 忘加 20B 首部

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%d 片，总长 %dB，MF=1，片偏移 %d", numFrags, mtu, frag2Offset+1) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 原 IP 数据报总长 = %dB（纯数据载荷 = %dB），链路 MTU = %dB。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：单片最大数据载荷必须是 8 的整数倍：floor((%d - 20) / 8) × 8 = %dB（注意 MTU=1400 时 1380 不能被 8 整除，只能装 1376B！）。
- ⚠️ 陷阱 2：第 2 片不是最后一片，因此 MF = 1，片偏移 = 第 1 片数据长度 ÷ 8。

【③ 为什么用这个公式（人话原理）】：
- 第 1 片占据 [0 ~ %d] 字节，第 2 片紧接着从第 %d 字节开始装，片偏移用 8 字节为刻度记账。

【④ 手把手分步代入演算】：
1. 单片最大数据载荷 = %dB，共需分片数 = ceil(%d / %d) = %d 片；
2. 第 2 片总长度 = %d + 20 = %dB；
3. 第 2 片后面还有分片 ⇒ MF = 1；
4. 第 2 片起始字节为 %d ⇒ 片偏移 = %d ÷ 8 = %d。

【正确结论】：正确答案为 %s。`, totalLen, totalData, mtu, mtu, maxData, maxData-1, maxData, maxData, totalData, maxData, numFrags, maxData, frag2TotalLen, maxData, maxData, frag2Offset, answer)

	return &models.DynamicVariantQuestion{
		Type:        "ip_frag",
		Title:       fmt.Sprintf("【动态考点变式】一个总长度为 %d 字节的 IPv4 数据报（首部 20 字节）需通过 MTU 为 %d 字节的以太网链路转发。则该数据报共分为几片？第 2 个分片的总长度、MF 标志位和片偏移值分别为（ ）。", totalLen, mtu),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "单片最大数据 = ⌊(MTU-20)/8⌋×8；第2片片偏移 = 单片最大数据 ÷ 8；中间片 MF=1",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "忘了将起始字节数除以 8！IP 首部片偏移字段的单位是 8 字节。",
			dist2: "第 2 片后面还有后续分片，More Fragments (MF) 标志位应为 1 而非 0。",
			dist3: "每个分片的总长度必须包含 20B 的 IP 头部，不能只写数据载荷长度！",
		}),
	}
}

// 9. 十六进制内存编址与存储芯片片数计算动态题
func (s *DynamicQuizService) generateMemAddrQuestion() *models.DynamicVariantQuestion {
	startAddrs := []int{0x80000, 0xA0000, 0xB0000, 0xC0000}
	totalKBs := []int{128, 256, 512}
	startAddr := startAddrs[rand.Intn(len(startAddrs))]
	totalKB := totalKBs[rand.Intn(len(totalKBs))]
	endAddr := startAddr + totalKB*1024 - 1

	type chipSpec struct {
		k    int
		bits int
	}
	specs := []chipSpec{{32, 8}, {64, 8}, {32, 4}, {64, 4}, {128, 8}}
	sp := specs[rand.Intn(len(specs))]

	// 按字节编址：总位容量 = totalKB * 8 Kbit；单片位容量 = sp.k * sp.bits Kbit
	chips := (totalKB * 8) / (sp.k * sp.bits)
	correct := fmt.Sprintf("%d KB，%d 片", totalKB, chips)

	// 干扰项
	var dist1 string
	if sp.bits == 4 {
		dist1 = fmt.Sprintf("%d KB，%d 片", totalKB, totalKB/sp.k) // 经典坑：忘做位扩展（4bit→8bit需翻倍）
	} else {
		dist1 = fmt.Sprintf("%d KB，%d 片", totalKB, chips*2)
	}
	dist2 := fmt.Sprintf("%d KB，%d 片", totalKB*2, chips*2) // 十六进制换算多乘2
	altChips := chips / 2
	if altChips < 1 {
		altChips = chips + 2
	}
	dist3 := fmt.Sprintf("%d KB，%d 片", totalKB, altChips)

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%d KB，%d 片", totalKB/2, chips) },
		func() string { return fmt.Sprintf("%d KB，%d 片", totalKB, chips+4) },
	)

	startHex := fmt.Sprintf("%05XH", startAddr)
	endHex := fmt.Sprintf("%05XH", endAddr)
	diffHex := fmt.Sprintf("%XH", endAddr-startAddr+1)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 地址范围：%s ~ %s，按【字节（8 bit）】编址；选用芯片规格：%dK × %dbit。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：地址总数必须【末地址 - 首地址 + 1】，千万别漏掉 +1！
- ⚠️ 陷阱 2（位扩展必考坑）：按字节编址每单元是 8 bit！如果芯片位宽只有 4 bit，必须先 2 片并联做位扩展凑满 8 bit，总片数 = (总容量 × 8) ÷ (单片容量 × 单片位宽)！

【③ 为什么用这个公式（人话原理）】：
- 1 位十六进制 = 4 位二进制；末尾 3 个 0（0x1000）就是 2^12 = 4 KB。算总片数直接“总比特数 ÷ 单片比特数”，绝对不会漏掉位扩展！

【④ 手把手分步代入演算】：
1. 求总地址单元数（字节数）：%s - %s + 1 = %s = %d × 1024 B = %d KB；
2. 算所需芯片片数（统一按位算）：
   - 总需容量 = %dK × 8 bit
   - 单片容量 = %dK × %d bit
   - 所需片数 = (%d × 8) ÷ (%d × %d) = %d 片。

【正确结论】：正确答案为 %s。`, startHex, endHex, sp.k, sp.bits, endHex, startHex, diffHex, totalKB, totalKB, totalKB, sp.k, sp.bits, totalKB, sp.k, sp.bits, chips, answer)

	return &models.DynamicVariantQuestion{
		Type:        "mem_addr",
		Title:       fmt.Sprintf("【动态考点变式】某计算机主存地址空间从 %s 到 %s，采用按字节编址方式。若使用 %dK × %dbit 的存储芯片构成该内存区域，则该区域的总存储容量和至少需要的芯片数量分别为（ ）。", startHex, endHex, sp.k, sp.bits),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "总容量 = 末地址 - 首地址 + 1；芯片数 = (总容量 × 编址位宽) ÷ (单片字数 × 单片位宽)",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "你漏掉了位扩展（4bit 芯片拼 8bit 字节必须翻倍），或把芯片片数多乘了一次 2！",
			dist2: "十六进制地址差值换算 KB 出错！记住 0x10000 = 64KB，0x40000 = 256KB。",
			dist3: "芯片片数算错，务必用统一公式：(总字节KB × 8) ÷ (芯片K数 × 位宽bit)。",
		}),
	}
}

// 10. CSMA/CD 最小帧长 & 滑动窗口信道利用率动态题
func (s *DynamicQuizService) generateEthUtilQuestion() *models.DynamicVariantQuestion {
	if rand.Intn(2) == 0 {
		// 子题型 A：CSMA/CD 最小帧长 Lmin = 2 * (S / v) * R
		type pair struct {
			rateMbps int
			distM    int
		}
		pairs := []pair{
			{10, 2000},
			{10, 5120},
			{100, 400},
			{100, 512},
			{100, 800},
			{100, 1000},
			{100, 2000},
			{1000, 200},
		}
		p := pairs[rand.Intn(len(pairs))]
		// v = 2 * 10^8 m/s = 200 m/us
		// 2*tau (us) = 2 * distM / 200 = distM / 100
		// Lmin (bit) = (distM / 100) * rateMbps
		lBits := (p.distM * p.rateMbps) / 100
		lBytes := lBits / 8

		correct := fmt.Sprintf("%d 字节", lBytes)
		dist1 := fmt.Sprintf("%d 字节", lBytes/2) // 漏乘往返系数 2
		dist2 := fmt.Sprintf("%d 字节", lBits)    // 忘了 bit 转 Byte 除以 8
		dist3 := fmt.Sprintf("%d 字节", lBytes*2) // 多乘了一次 2

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string { return fmt.Sprintf("%d 字节", lBytes+64) },
		)

		rttUs := float64(p.distM) / 100.0
		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 链路带宽 R = %d Mbps，最大传输距离 S = %d 米，电磁波传播速度 v = 2 × 10^8 m/s（即 200 米/微秒）。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：冲突检测看的是【往返时间 2τ】，不是单程 τ！必须乘以 2！
- ⚠️ 陷阱 2：算出来的速率×时间是【比特 bit】，题目问的是【字节 Byte】，最后一定要除以 8！

【③ 为什么用这个公式（人话原理）】：
- 必须在帧还没发完之前，让最远端撞车产生的冲突信号原路跑回来被发方听到，所以发送耗时 ≥ 往返传播时延 2τ。

【④ 手把手分步代入演算】：
1. 单程传播时延 τ = S ÷ v = %d ÷ 200 = %.2f μs；
2. 争用期（往返时延）2τ = %.2f μs；
3. 最小帧长（bit）= 2τ × R = %.2f × 10^-6 × %d × 10^6 = %d bit；
4. 换算为字节 = %d ÷ 8 = %d 字节。

【正确结论】：正确答案为 %s。`, p.rateMbps, p.distM, p.distM, rttUs/2, rttUs, rttUs, p.rateMbps, lBits, lBits, lBytes, answer)

		return &models.DynamicVariantQuestion{
			Type:        "eth_util",
			Title:       fmt.Sprintf("【动态考点变式】在采用 CSMA/CD 协议的共享总线以太网中，若数据传输速率为 %d Mbps，信号在电缆中的传播速度为 2×10^8 m/s，总线最大长度为 %d 米，则为确保能可靠检测到冲突，该网络的最小帧长应为（ ）。", p.rateMbps, p.distM),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  3,
			FormulaUsed: "Lmin = 2 × (S / v) × R (bit)，再 ÷ 8 换算为字节",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: "你只算了单程时延 τ！CSMA/CD 争用期必须是往返时间 2τ（信号去一趟+冲突回一趟）。",
				dist2: "你把算出的比特数 (bit) 直接当成了字节数 (Byte)，忘了除以 8！",
				dist3: "多乘了一次系数 2，请核对 Lmin = 2 × (S/v) × R ÷ 8。",
			}),
		}
	}

	// 子题型 B：滑动窗口信道利用率 U = (W * Tf) / (Tf + 2*tau)
	type utilCase struct {
		rateMbps   int
		frameBytes int
		tfMs       int
		tauMs      int
		wOptions   []int
	}
	cases := []utilCase{
		{1, 500, 4, 8, []int{1, 2, 3, 4}},    // denom=20ms -> 20%,40%,60%,80%
		{1, 1250, 10, 20, []int{1, 2, 3, 4}}, // denom=50ms -> 20%,40%,60%,80%
		{10, 2500, 2, 9, []int{1, 2, 4, 5}},  // denom=20ms -> 10%,20%,40%,50%
		{10, 1250, 1, 2, []int{1, 2, 3, 4}},  // denom=5ms -> 20%,40%,60%,80%
	}
	uc := cases[rand.Intn(len(cases))]
	w := uc.wOptions[rand.Intn(len(uc.wOptions))]
	denom := uc.tfMs + 2*uc.tauMs
	utilPct := (w * uc.tfMs * 100) / denom

	correct := fmt.Sprintf("%d%%", utilPct)
	wrongSingleTau := (w * uc.tfMs * 100) / (uc.tfMs + uc.tauMs) // 漏乘 2*tau
	if wrongSingleTau > 100 {
		wrongSingleTau = 100
	}
	dist1 := fmt.Sprintf("%d%%", wrongSingleTau)
	dist2 := fmt.Sprintf("%d%%", (uc.tfMs*100)/denom) // 忘乘窗口 W
	dist3 := fmt.Sprintf("%d%%", (w*uc.tfMs*100)/(2*uc.tauMs))

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%d%%", utilPct/2) },
		func() string { return fmt.Sprintf("%d%%", utilPct+15) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 链路速率 R = %d Mbps，帧长 L = %d 字节（= %d bit），单程传播时延 τ = %d ms，发送窗口 W = %d（忽略确认帧发送与处理时间）。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：帧长 %d 字节必须先乘以 8 变成 %d bit，再除以速率求发送时延 Tf！
- ⚠️ 陷阱 2：分母是一个完整周期【Tf + 2τ】，千万别漏掉 2τ 的系数 2，也别忘了分子要乘以窗口大小 W！

【③ 为什么用这个公式（人话原理）】：
- 从发出第 1 帧到收到第 1 帧的 ACK 耗时一个完整周期 Tf + 2τ；在这段周期内，发送方一口气可以连续发出 W 帧（有效发数时间 W × Tf），两者之比就是信道利用率。

【④ 手把手分步代入演算】：
1. 单帧发送时延 Tf = (%d × 8) ÷ (%d × 10^6) = %d ms；
2. 完整往返周期 = Tf + 2τ = %d + 2 × %d = %d ms；
3. 信道利用率 U = (W × Tf) ÷ (Tf + 2τ) = (%d × %d) ÷ %d = %d%%。

【正确结论】：正确答案为 %s。`, uc.rateMbps, uc.frameBytes, uc.frameBytes*8, uc.tauMs, w, uc.frameBytes, uc.frameBytes*8, uc.frameBytes, uc.rateMbps, uc.tfMs, uc.tfMs, uc.tauMs, denom, w, uc.tfMs, denom, utilPct, answer)

	return &models.DynamicVariantQuestion{
		Type:        "eth_util",
		Title:       fmt.Sprintf("【动态考点变式】两台主机通过速率为 %d Mbps、单程传播时延为 %d ms 的链路通信，采用连续 ARQ 滑动窗口协议（发送窗口大小 W = %d），每帧固定长度 %d 字节（忽略确认帧发送及处理时间）。则该链路的最大信道利用率约为（ ）。", uc.rateMbps, uc.tauMs, w, uc.frameBytes),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  3,
		FormulaUsed: "Tf = L(bit)/R；信道利用率 U = (W × Tf) / (Tf + 2τ)",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "分母忘了把单程时延 τ 乘以 2！确认帧跑回来需要再花一个 τ，总周期是 Tf + 2τ。",
			dist2: fmt.Sprintf("你按停等协议（W=1）算了，忘了分子要乘以发送窗口大小 W=%d！", w),
			dist3: "分母漏加了单帧发送时延 Tf，完整周期必须是 Tf + 2τ。",
		}),
	}
}

// 11. TCP 序号 seq/ack 递推 & OSPF 链路 Cost 计算动态题
func (s *DynamicQuizService) generateTcpOspfQuestion() *models.DynamicVariantQuestion {
	if rand.Intn(2) == 0 {
		// 子题型 A：TCP 连续两段报文 seq / ack 递推
		seq1 := (rand.Intn(8)+1)*1000 + 1
		len1 := []int{400, 500, 600, 800, 1000}[rand.Intn(5)]
		len2 := []int{300, 500, 700, 900}[rand.Intn(4)]
		seq2 := seq1 + len1
		ack := seq2 + len2

		correct := fmt.Sprintf("%d 和 %d", seq2, ack)
		dist1 := fmt.Sprintf("%d 和 %d", seq2+1, ack+1) // 经典坑：误以为普通数据包也要像 SYN/FIN 那样额外 +1
		dist2 := fmt.Sprintf("%d 和 %d", seq2-1, ack-1) // 经典坑：误把末字节序号当成下一期望序号
		dist3 := fmt.Sprintf("%d 和 %d", seq2, seq2)    // 漏算第二段长度

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string { return fmt.Sprintf("%d 和 %d", seq1+len2, ack) },
		)

		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 第 1 段起始序号 seq1 = %d，携带应用载荷 %d 字节；第 2 段携带应用载荷 %d 字节。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱 1：普通数据传输报文段不需要额外 +1（只有 SYN=1 或 FIN=1 握手/挥手才消耗 1 个序号）！
- ⚠️ 陷阱 2：TCP 确认号 Ack 代表【期望收到对方下一个字节的序号】，不是最后一个字节的序号！

【③ 为什么用这个公式（人话原理）】：
- 把每个字节当成书页页码：第 1 段占了 %d 页（从 %d 到 %d），第 2 段自然从 %d 页开始占 %d 页（到 %d 页），收方全收到后就回复“请接着发第 %d 页”！

【④ 手把手分步代入演算】：
1. 第 2 段序号 seq2 = seq1 + len1 = %d + %d = %d；
2. 全部正确接收后的累积确认号 Ack = seq2 + len2 = %d + %d = %d。

【正确结论】：正确答案为 %s。`, seq1, len1, len2, len1, seq1, seq2-1, seq2, len2, ack-1, ack, seq1, len1, seq2, seq2, len2, ack, answer)

		return &models.DynamicVariantQuestion{
			Type:        "tcp_ospf",
			Title:       fmt.Sprintf("【动态考点变式】主机 A 与主机 B 建立 TCP 连接后，主机 A 连续发送两个报文段：第 1 个报文段序号 seq = %d、载荷长度为 %d 字节，第 2 个报文段载荷长度为 %d 字节。则第 2 个报文段的序号及主机 B 全部正确接收后回复的确认号 Ack 分别为（ ）。", seq1, len1, len2),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  2,
			FormulaUsed: "下一段 seq = 上段 seq + 上段载荷字节数；累积 Ack = 末尾已收字节号 + 1",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: "多加了 1！只有 SYN/FIN 标志位才会消耗 1 个序号，普通数据段直接按载荷字节数累加即可。",
				dist2: "你算成了“最后一个字节的编号”，而 TCP 的序号和确认号永远指向【下一个期望字节】！",
				dist3: "确认号 Ack 是累积确认，主机 B 两个段都收到了，必须把第 2 段的载荷也加上！",
			}),
		}
	}

	// 子题型 B：OSPF 接口 Cost 计算（含默认 100Mbps 参考带宽下千兆/万兆口 Cost 均为 1 的经典考坑！）
	type ospfCase struct {
		refMbps int
		ifDesc  string
		ifMbps  int
		cost    int
		note    string
	}
	cases := []ospfCase{
		{100, "1000 Mbps（千兆以太网口）", 1000, 1, "100 / 1000 = 0.1 < 1，OSPF 规定开销值最小为 1，故百兆与千兆口在默认参考带宽下均为 1（无法区分优劣，工程中需调大 bandwidth-reference）！"},
		{100, "10 Mbps（十兆以太网口）", 10, 10, "100 / 10 = 10。"},
		{1000, "100 Mbps（百兆以太网口）", 100, 10, "1000 / 100 = 10。"},
		{10000, "1000 Mbps（千兆以太网口）", 1000, 10, "10000 / 1000 = 10。"},
		{10000, "100 Mbps（百兆以太网口）", 100, 100, "10000 / 100 = 100。"},
		{10000, "2500 Mbps（2.5G 以太网口）", 2500, 4, "10000 / 2500 = 4。"},
	}
	oc := cases[rand.Intn(len(cases))]
	correct := fmt.Sprintf("%d", oc.cost)
	dist1 := fmt.Sprintf("%d", oc.cost*10)
	dist2 := "0.1"
	if oc.refMbps >= oc.ifMbps {
		dist2 = fmt.Sprintf("%d", oc.ifMbps/10)
	}
	dist3 := fmt.Sprintf("%d", oc.cost+1)

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return "0" },
		func() string { return "64" },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- OSPF 参考带宽（bandwidth-reference）= %d Mbps，接口实际带宽 = %s。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 考场高频坑：OSPF 开销值 Cost 必须是【≥ 1 的正整数】！计算结果小于 1 时直接取 1（绝不是 0 或 0.1）；小数部分向下取整。

【③ 为什么用这个公式（人话原理）】：
- 带宽越大的高速路，通行阻力（Cost）越小，所以是“参考带宽 ÷ 实际带宽”。华为/思科默认参考带宽都是 100 Mbps。

【④ 手把手分步代入演算】：
- Cost = %d Mbps ÷ %d Mbps ⇒ %s

【正确结论】：正确答案为 %s。`, oc.refMbps, oc.ifDesc, oc.refMbps, oc.ifMbps, oc.note, answer)

	return &models.DynamicVariantQuestion{
		Type:        "tcp_ospf",
		Title:       fmt.Sprintf("【动态考点变式】在华为路由器 OSPF 进程中，若参考带宽（bandwidth-reference）配置为 %d Mbps，则该路由器上一个带宽为 %s 的接口自动计算出的 OSPF 链路开销值（Cost）为（ ）。", oc.refMbps, oc.ifDesc),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  2,
		FormulaUsed: "OSPF Cost = max(1, ⌊参考带宽 / 接口带宽⌋)，默认参考带宽 100 Mbps",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "数量级算偏了 10 倍，请核对参考带宽与接口带宽的单位是否统一为 Mbps。",
			dist2: "OSPF 接口 Cost 不允许为小数或 0，小于 1 时一律取最小正整数 1！",
			dist3: "Cost 等于参考带宽除以接口带宽（取整，最小为 1），无需额外加 1。",
		}),
	}
}

// 12. 软工 PERT 关键路径 & 系统串并联可靠度动态题
func (s *DynamicQuizService) generatePertRelQuestion() *models.DynamicVariantQuestion {
	if rand.Intn(2) == 0 {
		// 子题型 A：串并联混合系统可靠度 [R1 // R2] -- R3
		vals := []float64{0.8, 0.9}
		r1 := vals[rand.Intn(len(vals))]
		r2 := vals[rand.Intn(len(vals))]
		r3 := vals[rand.Intn(len(vals))]

		rPar := 1.0 - (1.0-r1)*(1.0-r2)
		rTotal := rPar * r3

		correct := fmt.Sprintf("%.3f", rTotal)
		dist1 := fmt.Sprintf("%.3f", r1*r2*r3)         // 全部误算串联
		dist2 := fmt.Sprintf("%.3f", rPar)             // 漏算串联的 R3
		dist3 := fmt.Sprintf("%.3f", ((r1+r2)/2.0)*r3) // 并联误用算术平均

		options, answer := formatAndShuffleOptions(
			correct,
			[]string{dist1, dist2, dist3},
			func() string { return fmt.Sprintf("%.3f", 1.0-(1.0-r1)*(1.0-r2)*(1.0-r3)) },
		)

		explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 模块 A(%.1f) 与模块 B(%.1f) 构成【并联冗余子系统】，然后再与核心模块 C(%.1f) 【串联】。

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱：并联绝对不是相加或取平均！并联只有“所有备份同时故障”系统才瘫痪，所以可靠度 = 1 - 全部同时失效的概率！

【③ 为什么用这个公式（人话原理）】：
- 串联像串糖葫芦，缺一个都不行（全好才好：相乘）；并联像双保险电源，只要不全坏就行（1 减去全坏概率）。

【④ 手把手分步代入演算】：
1. 先算并联部分 R_AB = 1 - (1 - %.1f) × (1 - %.1f) = 1 - %.2f × %.2f = %.2f；
2. 再与串联模块 C 相乘：R总 = R_AB × R_C = %.2f × %.1f = %.3f。

【正确结论】：正确答案为 %s。`, r1, r2, r3, r1, r2, 1-r1, 1-r2, rPar, rPar, r3, rTotal, answer)

		return &models.DynamicVariantQuestion{
			Type:        "pert_rel",
			Title:       fmt.Sprintf("【动态考点变式】某企业高可用网络系统由三个独立模块组成：两台汇聚交换机 A（可靠度 %.1f）和 B（可靠度 %.1f）先采用并联冗余部署，再与单台出口路由器 C（可靠度 %.1f）串联。则该系统的整体可靠度为（ ）。", r1, r2, r3),
			Options:     options,
			Answer:      answer,
			Explanation: explanation,
			Difficulty:  2,
			FormulaUsed: "串联 R = R1×R2；并联 R = 1 - (1-R1)(1-R2)",
			DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
				dist1: "你把并联冗余的两台汇聚交换机也当成串联直接相乘了！并联可靠度高于单个部件。",
				dist2: "你只算出了并联部分的可靠度，忘了后面还串联了一台单点出口路由器 C！",
				dist3: "并联可靠度不能取平均值，必须用 1 - (1-R1)(1-R2) 计算！",
			}),
		}
	}

	// 子题型 B：PERT 关键路径工期与非关键活动松弛时间
	a := rand.Intn(3) + 2
	b := rand.Intn(4) + 5
	c := rand.Intn(3) + 4
	d := rand.Intn(3) + 2
	e := rand.Intn(3) + 2
	if b+c <= d+e {
		b = d + e - c + 3
	}
	f := rand.Intn(3) + 2

	branch1 := b + c
	branch2 := d + e
	totalDays := a + branch1 + f
	slackD := branch1 - branch2

	correct := fmt.Sprintf("%d 天，%d 天", totalDays, slackD)
	dist1 := fmt.Sprintf("%d 天，%d 天", a+branch2+f, slackD)         // 误选最短路径
	dist2 := fmt.Sprintf("%d 天，%d 天", a+b+c+d+e+f, 0)              // 误把并行分支全相加
	dist3 := fmt.Sprintf("%d 天，%d 天", totalDays, 0)                // 误判非关键活动松弛为 0

	options, answer := formatAndShuffleOptions(
		correct,
		[]string{dist1, dist2, dist3},
		func() string { return fmt.Sprintf("%d 天，%d 天", totalDays, slackD+2) },
	)

	explanation := fmt.Sprintf(`【① 题干抓已知数与前置提醒】：
- 项目共有两条并行路径：
  - 路径 1：A(%d天) → B(%d天) → C(%d天) → F(%d天)
  - 路径 2：A(%d天) → D(%d天) → E(%d天) → F(%d天)

【② 单位换算与隐含陷阱预警】：
- ⚠️ 陷阱：软考中“关键路径”指的是【耗时最长】的那条路径（它决定了整个项目的最短完工工期！），千万别选最短路径！

【③ 为什么用这个公式（人话原理）】：
- 两条路同时干活，老板必须等最慢的那一队干完才能收尾（所以关键路径取最大值）；快的那一队干完可以歇着等慢队，多出来的富余天数就是松弛时间（总时差）。

【④ 手把手分步代入演算】：
1. 路径 1 总长 = %d + %d + %d + %d = %d 天（最长 ⇒ 关键路径）；
2. 路径 2 总长 = %d + %d + %d + %d = %d 天；
3. 项目最短完工工期 = %d 天；
4. 活动 D 在路径 2 上，松弛时间 = 关键路径长 - 所在最长路径长 = %d - %d = %d 天。

【正确结论】：正确答案为 %s。`, a, b, c, f, a, d, e, f, a, b, c, f, totalDays, a, d, e, f, a+branch2+f, totalDays, totalDays, a+branch2+f, slackD, answer)

	return &models.DynamicVariantQuestion{
		Type:        "pert_rel",
		Title:       fmt.Sprintf("【动态考点变式】某网络割接项目包含 6 项活动：活动 A（%d天）完成后，可同时并行开展两条支线——支线一依次执行 B（%d天）→ C（%d天），支线二依次执行 D（%d天）→ E（%d天）；两条支线全部完成后执行收尾活动 F（%d天）。则该项目的最短完工工期（关键路径）及活动 D 的松弛时间分别为（ ）。", a, b, c, d, e, f),
		Options:     options,
		Answer:      answer,
		Explanation: explanation,
		Difficulty:  2,
		FormulaUsed: "关键路径 = 所有路径中的最长路径；非关键活动松弛时间 = 关键路径长度 - 经过该活动的最长路径长度",
		DistractorReasons: buildDistractorReasons(options, answer, map[string]string{
			dist1: "你选了耗时最短的路径！决定项目总工期的关键路径永远是【最长路径】。",
			dist2: "你把两条并行支线串起来全加在一起了，忽略了并行施工可以同时进行！",
			dist3: "只有关键路径上的活动松弛时间为 0，活动 D 在非关键支线上，拥有富余等待天数。",
		}),
	}
}
