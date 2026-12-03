package networktool

import (
	"testing" // testing 是 Go 语言官方提供的测试框架包
)

// TestConvertByteToBases 测试十进制、二进制、十六进制转换算法
// 函数名必须以 Test 开头，参数必须是 (t *testing.T)
func TestConvertByteToBases(t *testing.T) {
	// 测试 192 (网络中最常见的子网掩码第一段和私网前缀)
	res192, err := ConvertByteToBases(192)
	if err != nil {
		t.Fatalf("转换 192 发生非预期错误: %v", err)
	}
	if res192.Binary8Bit != "11000000" {
		t.Errorf("192 二进制预期 11000000，实际得到: %s", res192.Binary8Bit)
	}
	if res192.Hex2Char != "0xC0" {
		t.Errorf("192 十六进制预期 0xC0，实际得到: %s", res192.Hex2Char)
	}

	// 测试 255 (全1广播)
	res255, _ := ConvertByteToBases(255)
	if res255.Binary8Bit != "11111111" || res255.Hex2Char != "0xFF" {
		t.Errorf("255 转换不符合预期")
	}

	// 测试边界越界防护
	_, errOver := ConvertByteToBases(256)
	if errOver == nil {
		t.Errorf("256 超出字节范围，应该报错返回 error")
	}
}

// TestCalculateSubnet 测试软考高频真题 192.168.10.138/27
func TestCalculateSubnet(t *testing.T) {
	res, err := CalculateSubnet("192.168.10.138", 27)
	if err != nil {
		t.Fatalf("计算子网失败: %v", err)
	}

	// 验证掩码: /27 应当是 255.255.255.224
	if res.Mask != "255.255.255.224" {
		t.Errorf("掩码预期 255.255.255.224，实际: %s", res.Mask)
	}

	// 验证步长: 256 - 224 = 32
	if res.BlockSize != 32 {
		t.Errorf("步长预期 32，实际: %d", res.BlockSize)
	}

	// 验证网络号: 138 落在 128~160 之间，下界是 128
	if res.NetworkAddr != "192.168.10.128" {
		t.Errorf("网络号预期 192.168.10.128，实际: %s", res.NetworkAddr)
	}

	// 验证广播地址: 160 - 1 = 159
	if res.BroadcastAddr != "192.168.10.159" {
		t.Errorf("广播地址预期 192.168.10.159，实际: %s", res.BroadcastAddr)
	}

	// 验证可用主机数: 32 - 2 = 30
	if res.UsableHosts != 30 {
		t.Errorf("可用主机数预期 30，实际: %d", res.UsableHosts)
	}

	// 验证第一个和最后一个可用 IP
	if res.FirstUsableIP != "192.168.10.129" || res.LastUsableIP != "192.168.10.158" {
		t.Errorf("可用主机范围不符合预期: %s ~ %s", res.FirstUsableIP, res.LastUsableIP)
	}
}
