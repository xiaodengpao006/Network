// package networktool 声明当前文件所属的包名（Package）
// 在 Go 语言中，每个 Go 源码文件的第一行都必须是 package 声明。
// 同一个目录下的所有 .go 文件必须属于同一个 package。
package networktool

// import 用于导入其他包的功能，类似于 Python 的 import 或 C 的 #include。
// Go 语言标准库非常强大，提供了格式化输出、数学运算、字符串处理等丰富能力。
import (
	"fmt"     // 格式化输入输出包（如 Printf、Sprintf）
	"strconv" // 字符串与基本数据类型（如整数、浮点数）转换包
	"strings" // 字符串操作包（如切割 Split、拼接 Join、修剪 Trim）
)

// ==============================================================================
// 模块一：进制转换核心算法教学（二进制、十进制、十六进制）
// ==============================================================================

// BitWeightItem 表示一个 8421 二进制权位信息
type BitWeightItem struct {
	BitValue int  `json:"bit_value"` // 权值 (128, 64, 32, 16, 8, 4, 2, 1)
	IsSet    bool `json:"is_set"`    // 是否为 1
}

// NumberBaseResult 是一个结构体（Struct）。
// 概念解释：Go 语言没有 class（类），而是使用 struct（结构体）来定义自定义数据模型。
// 字段名首字母大写（如 Decimal）表示公有（Public，外部包可以访问）；
// 字段名首字母小写（如 decimal）表示私有（Private，仅当前包内可访问）。
// `json:"..."` 是结构体标签（Struct Tag），用于指定转成 JSON 时的字段名称。
type NumberBaseResult struct {
	Decimal        int             `json:"decimal"`        // 十进制表示（如 192）
	Binary8Bit     string          `json:"binary"`         // 8位补齐二进制表示（如 "11000000"）
	Hex2Char       string          `json:"hex"`            // 2位补齐十六进制表示（如 "0xC0"）
	Explanation    string          `json:"explanation"`    // 详细通俗计算推导过程
	Breakdown8421  []BitWeightItem `json:"breakdown_8421"` // 8421 权重位分解切片
}

// ConvertByteToBases 把一个 0~255 的单字节十进制数，转换为二进制与十六进制，并附带心算推导备注。
// 概念解释：func 关键字用来定义函数。
// 语法结构：func 函数名(参数名 参数类型) 返回值类型 { ... }
func ConvertByteToBases(n int) (NumberBaseResult, error) {
	// if 条件判断：Go 语言中的 if 条件不需要写小括号 ()，且大括号 {} 必须紧随其后。
	// 这里检查输入是否在网络单字节的 0 到 255 范围内。
	if n < 0 || n > 255 {
		// fmt.Errorf 用于格式化生成一个新的错误对象（error）。
		// %d 代表格式化输出一个十进制整数。
		return NumberBaseResult{}, fmt.Errorf("数值 %d 超出网络单字节范围 (0~255)", n)
	}

	// 1. 十进制转二进制（利用 Go 标准库 strconv.FormatInt，第二个参数 2 代表二进制进制基数）
	// int64(n) 是类型转换：Go 语言是强类型语言，不同位数的整型不能直接混用，需要显式转换。
	rawBin := strconv.FormatInt(int64(n), 2)

	// 如果生成的二进制不足 8 位，高位补 0。
	// strings.Repeat("0", 8 - len(rawBin)) 意思是重复生成指定个数的 "0"。
	bin8 := strings.Repeat("0", 8-len(rawBin)) + rawBin

	// 2. 十进制转十六进制（FormatInt 第二个参数 16 代表十六进制）
	rawHex := strings.ToUpper(strconv.FormatInt(int64(n), 16))
	if len(rawHex) == 1 {
		rawHex = "0" + rawHex // 补齐为两位，例如 "A" -> "0A"
	}
	hexStr := "0x" + rawHex

	// 3. 构建给小白看的推导演算文字（利用 8421 权重分解）
	// weights 数组列出了 8 位二进制每一位的固定十进制权值：
	// 2^7=128, 2^6=64, 2^5=32, 2^4=16, 2^3=8, 2^2=4, 2^1=2, 2^0=1
	weights := []int{128, 64, 32, 16, 8, 4, 2, 1}
	var usedWeights []string // 记录被选中的权值
	var breakdownItems []BitWeightItem // 记录 8421 分解详情
	temp := n

	// for 循环：Go 语言中只有 for 这一种循环关键字，没有 while。
	// range weights 会依次取出数组的下标 i 和元素值 w。
	for _, w := range weights {
		if temp >= w {
			// strconv.Itoa 是 "Integer to ASCII" 的缩写，把整数转成字符串。
			usedWeights = append(usedWeights, strconv.Itoa(w))
			breakdownItems = append(breakdownItems, BitWeightItem{BitValue: w, IsSet: true})
			temp -= w // 减去对应的权值
		} else {
			breakdownItems = append(breakdownItems, BitWeightItem{BitValue: w, IsSet: false})
		}
	}

	// strings.Join 用加号 "+" 将切片里的字符串拼接起来
	breakdown := strings.Join(usedWeights, " + ")
	if breakdown == "" {
		breakdown = "0"
	}

	explain := fmt.Sprintf("十进制 %d 拆解为8421权值和: %s = %d；对应二进制高位依次填1，得: %s；按4位一组切分得十六进制: %s",
		n, breakdown, n, bin8, hexStr)

	// 返回构建好的结构体对象和 nil（nil 代表没有错误，类似其他语言的 null / None）
	return NumberBaseResult{
		Decimal:       n,
		Binary8Bit:    bin8,
		Hex2Char:      hexStr,
		Explanation:   explain,
		Breakdown8421: breakdownItems,
	}, nil
}

// ==============================================================================
// 模块二：子网掩码与 CIDR 计算核心算法教学
// ==============================================================================

// SubnetCalcResult 保存子网掩码计算的全部关键指标
type SubnetCalcResult struct {
	IP             string   `json:"ip"`                // 用户输入的原始 IP（如 "192.168.10.138"）
	Prefix         int      `json:"prefix"`            // CIDR 前缀长度（如 27）
	Mask           string   `json:"mask"`              // 点分十进制子网掩码（如 "255.255.255.224"）
	BlockSize      int      `json:"block_size"`        // 步长块大小（Block Size，如 32）
	NetworkAddr    string   `json:"network_address"`   // 网络地址 / 网络号（如 "192.168.10.128"）
	BroadcastAddr  string   `json:"broadcast_address"` // 广播地址（如 "192.168.10.159"）
	FirstUsableIP  string   `json:"first_usable_host"` // 第一个可用主机 IP（如 "192.168.10.129"）
	LastUsableIP   string   `json:"last_usable_host"`  // 最后一个可用主机 IP（如 "192.168.10.158"）
	TotalIPs       int64    `json:"total_hosts"`       // 该子网包含的全部 IP 总数（如 32）
	UsableHosts    int64    `json:"usable_hosts"`      // 该子网可分配给电脑的最大可用主机数（总数-2，如 30）
	StepByStepTips []string `json:"step_by_step_tips"` // 架构师手把手心算口诀步骤
}

// CalculateSubnet 是子网计算的核心函数。
// 输入：ipStr（如 "192.168.10.138"），prefix（如 27）
// 输出：完整的计算结果 SubnetCalcResult，或错误信息 error
func CalculateSubnet(ipStr string, prefix int) (*SubnetCalcResult, error) {
	// 校验 CIDR 前缀合法性（常见 IPv4 单网段前缀在 1 到 30 之间）
	if prefix < 1 || prefix > 32 {
		return nil, fmt.Errorf("CIDR 前缀长度 %d 不合法 (必须在 1 到 32 之间)", prefix)
	}

	// 1. 分割 IP 地址的四个十进制字节（通过点号 "." 切割）
	parts := strings.Split(strings.TrimSpace(ipStr), ".")
	if len(parts) != 4 {
		return nil, fmt.Errorf("IP 地址格式错误，必须包含 4 个点分十进制段 (如 192.168.1.1)")
	}

	// ipOctets 用于存放 4 个转换后的整数（0~255）
	// make([]int, 4) 用于在内存中动态分配一个长度为 4 的整数切片（Slice）
	ipOctets := make([]int, 4)
	for i := 0; i < 4; i++ {
		// 仅接受 1~3 位纯数字：strconv.Atoi 会放过 "+5" 这类带符号写法，这里提前拦截
		onlyDigits := len(parts[i]) >= 1 && len(parts[i]) <= 3
		for _, ch := range parts[i] {
			if ch < '0' || ch > '9' {
				onlyDigits = false
				break
			}
		}
		val, err := strconv.Atoi(parts[i]) // Atoi 是 "ASCII to Integer"
		if !onlyDigits || err != nil || val < 0 || val > 255 {
			return nil, fmt.Errorf("IP 第 %d 段 '%s' 非法，必须是 0 到 255 的整数", i+1, parts[i])
		}
		ipOctets[i] = val
	}

	// 2. 根据 prefix 前缀计算 32 位子网掩码的 4 个字节
	// 掩码本质：前面 prefix 个位全部是 1，后面 32-prefix 个位全部是 0
	maskOctets := make([]int, 4)
	remainingOnes := prefix
	for i := 0; i < 4; i++ {
		if remainingOnes >= 8 {
			maskOctets[i] = 255 // 8 个 1 就是 255
			remainingOnes -= 8
		} else if remainingOnes > 0 {
			// 比如还剩 3 个 1，对应二进制 11100000 = 128 + 64 + 32 = 224
			maskOctets[i] = 256 - (1 << (8 - remainingOnes))
			remainingOnes = 0
		} else {
			maskOctets[i] = 0 // 剩余全是 0
		}
	}
	maskStr := fmt.Sprintf("%d.%d.%d.%d", maskOctets[0], maskOctets[1], maskOctets[2], maskOctets[3])

	// 3. 计算关键指标：主机位数、总 IP 数、可用主机数、步长
	hostBits := 32 - prefix
	totalIPs := int64(1) << hostBits // 1 左移 hostBits 位，等价于 2 的 hostBits 次方（使用 int64 防止 32 位系统溢出）
	usableHosts := totalIPs - 2
	if usableHosts < 0 {
		usableHosts = 0
	}

	// 4. 定位“掩码变动字节”（在第几个八位组变动）：
	// /24 到 /30 的变动全发生在第 4 字节（下标 3）
	changeIndex := (prefix - 1) / 8
	if changeIndex > 3 {
		changeIndex = 3
	}

	// 步长块大小 BlockSize 公式：
	// 针对变动的那个字节，步长 = 256 - 该字节掩码值
	blockSize := 256 - maskOctets[changeIndex]
	if blockSize <= 0 {
		blockSize = 1
	}

	// 5. 核心算法：求网络地址（Network Address）与广播地址（Broadcast Address）
	netOctets := make([]int, 4)
	bcastOctets := make([]int, 4)

	for i := 0; i < 4; i++ {
		if i < changeIndex {
			// 变动字节之前的段完全保持一致
			netOctets[i] = ipOctets[i]
			bcastOctets[i] = ipOctets[i]
		} else if i == changeIndex {
			// 变动字节所在段：网络号是 blockSize 的整倍数（向下取整）
			// 利用整数除法特性：(val / blockSize) * blockSize 即可瞬间找出区间起点！
			netOctets[i] = (ipOctets[i] / blockSize) * blockSize
			// 广播地址是下一个区间的起点减 1
			bcastOctets[i] = netOctets[i] + blockSize - 1
		} else {
			// 变动字节之后的段：网络地址全为 0，广播地址全为 255
			netOctets[i] = 0
			bcastOctets[i] = 255
		}
	}

	netStr := fmt.Sprintf("%d.%d.%d.%d", netOctets[0], netOctets[1], netOctets[2], netOctets[3])
	bcastStr := fmt.Sprintf("%d.%d.%d.%d", bcastOctets[0], bcastOctets[1], bcastOctets[2], bcastOctets[3])

	// 6. 可用主机范围（第一个可用 IP = 网络号 + 1；最后一个可用 IP = 广播地址 - 1）
	firstUsable := ""
	lastUsable := ""
	if usableHosts > 0 {
		firstOctets := append([]int{}, netOctets...)
		firstOctets[3] += 1
		firstUsable = fmt.Sprintf("%d.%d.%d.%d", firstOctets[0], firstOctets[1], firstOctets[2], firstOctets[3])

		lastOctets := append([]int{}, bcastOctets...)
		lastOctets[3] -= 1
		lastUsable = fmt.Sprintf("%d.%d.%d.%d", lastOctets[0], lastOctets[1], lastOctets[2], lastOctets[3])
	} else {
		firstUsable = "无 (互联或单主机点)"
		lastUsable = "无 (互联或单主机点)"
	}

	// 7. 架构师思维推导演练步骤
	tips := []string{
		fmt.Sprintf("【步骤 1 算步长】：前缀 /%d 对应掩码第 %d 字节为 %d，步长 BlockSize = 256 - %d = %d",
			prefix, changeIndex+1, maskOctets[changeIndex], maskOctets[changeIndex], blockSize),
		fmt.Sprintf("【步骤 2 找区间】：第 %d 段 IP 为 %d，落在 %d 的倍数区间 [%d, %d) 之间",
			changeIndex+1, ipOctets[changeIndex], blockSize, netOctets[changeIndex], netOctets[changeIndex]+blockSize),
		fmt.Sprintf("【步骤 3 定网络与广播】：区间起点即网络地址 %s；区间终点减1即广播地址 %s",
			netStr, bcastStr),
		fmt.Sprintf("【步骤 4 算主机】：主机位 %d 位，总 IP %d 个，扣除网络与广播 2 个后，最大可用主机数为 %d 台 (%s ~ %s)",
			hostBits, totalIPs, usableHosts, firstUsable, lastUsable),
	}

	// &SubnetCalcResult 返回结构体在内存中的地址指针（Pointer）
	return &SubnetCalcResult{
		IP:             ipStr,
		Prefix:         prefix,
		Mask:           maskStr,
		BlockSize:      blockSize,
		NetworkAddr:    netStr,
		BroadcastAddr:  bcastStr,
		FirstUsableIP:  firstUsable,
		LastUsableIP:   lastUsable,
		TotalIPs:       totalIPs,
		UsableHosts:    usableHosts,
		StepByStepTips: tips,
	}, nil
}
