package models

import "strings"

// ==============================================================================
// 软考网络工程师官方考纲 75 题标准知识域常量定义 (Domain Constants)
// ------------------------------------------------------------------------------
// 【初学者架构认知 · 为什么必须定义枚举常量？】
// 很多初学开发者习惯在代码各处散落手写 "网络安全"、"网络安全与防范" 等硬编码字符串 (Magic Strings)。
// 一旦题目录入人员在 JSON 中少写一个字或改用同义词，SQL 查询 `WHERE domain = '...'`
// 就会因口径不一致静默匹配失败，退化为全局随机抽题，使考纲分层组卷算法名存实亡。
// 架构规范：通过声明不可变常量与统一清洗映射函数，从根本上杜绝“口径漂移”。
// ==============================================================================

const (
	// DomainHardware 计算机硬件基础与系统结构（上午场第 1~6 题，考查 CPU、流水线、Cache、校验码、RAID 等）
	DomainHardware = "计算机硬件基础"

	// DomainIPR 知识产权与法规（上午场第 7~9 题，考查著作权法、商标法、专利法、商业秘密与国家标准化）
	DomainIPR = "知识产权与法规"

	// DomainNetworkBasics 计算机网络基础与协议架构（上午场第 10~45 题，考查 OSI/TCP/IP、子网掩码计算、局域网技术）
	DomainNetworkBasics = "计算机网络基础"

	// DomainRoutingSwitch 路由与交换技术核心（上午场第 46~60 题，考查 OSPF/BGP/RIP、VLAN/Trunk、STP 及华为 VRP CLI）
	DomainRoutingSwitch = "路由与交换技术"

	// DomainNetworkSec 网络安全与防范（上午场第 61~70 题，考查等保 2.0、对称/非对称加密、数字签名、防火墙/VPN/IDS）
	DomainNetworkSec = "网络安全与防范"

	// DomainEnglishSpecial 历年真题英文专项（上午场第 71~75 题，考查专业英语完形填空，题源可能跨科目存储在英语专项中）
	DomainEnglishSpecial = "历年真题英文专项"
)

// NormalizeDomain 知识域名称归一化清洗函数
// 将历史题目中出现的形形色色异名同义词，收敛映射为官方考纲标准常量
func NormalizeDomain(domain string) string {
	clean := strings.TrimSpace(domain)
	switch clean {
	case "知识产权与标准化（上午必考）", "标准化与知识产权", "知识产权与标准化", "知识产权与法规":
		return DomainIPR
	case "网络安全", "网络安全与防范":
		return DomainNetworkSec
	case "路由与交换（OSPF/BGP/VLAN）", "路由技术", "路由与交换技术":
		return DomainRoutingSwitch
	case "下午案例大题实战", "下午案例实战与命令填空":
		return "下午案例实战与命令填空"
	default:
		return clean
	}
}

// NormalizeDomainForSubject 按科目执行知识域归一化，避免把“信息安全工程师”中的“网络安全”误改为网工专用栏目。
func NormalizeDomainForSubject(subject, domain string) string {
	cleanSubj := strings.TrimSpace(subject)
	cleanDom := strings.TrimSpace(domain)
	if cleanSubj == "" || cleanSubj == "软考网络工程师" {
		return NormalizeDomain(cleanDom)
	}
	return cleanDom
}
