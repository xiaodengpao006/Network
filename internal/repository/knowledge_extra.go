package repository

import (
	"embed"
	"log"
	"sort"
	"strings"

	"rk-quiz/internal/models"
)

// 知识库增补文章：kbextra/*.md。头部为 key: value 元数据，遇到单独一行 --- 后是 Markdown 正文。
// 必填元数据：id、title、category、difficulty、description、key_formula、related_domain。
//
//go:embed kbextra/*.md
var kbExtraFS embed.FS

func parseKBExtraArticle(raw string) (models.KnowledgeArticle, bool) {
	raw = strings.ReplaceAll(raw, "\r\n", "\n")
	idx := strings.Index(raw, "\n---\n")
	if idx < 0 {
		return models.KnowledgeArticle{}, false
	}
	head, body := raw[:idx], strings.TrimSpace(raw[idx+len("\n---\n"):])
	meta := map[string]string{}
	for _, line := range strings.Split(head, "\n") {
		k, v, ok := strings.Cut(line, ":")
		if !ok {
			continue
		}
		meta[strings.TrimSpace(strings.ToLower(k))] = strings.TrimSpace(v)
	}
	a := models.KnowledgeArticle{
		ID:            meta["id"],
		Title:         meta["title"],
		Category:      meta["category"],
		Difficulty:    meta["difficulty"],
		Description:   meta["description"],
		KeyFormula:    meta["key_formula"],
		RelatedDomain: meta["related_domain"],
		RelatedLabID:  meta["related_lab_id"],
		Content:       body,
	}
	if a.ID == "" || a.Title == "" || a.Content == "" {
		return models.KnowledgeArticle{}, false
	}
	return a, true
}

// loadExtraKnowledgeArticles 加载全部增补文章，按文件名排序，保证展示顺序稳定。
func loadExtraKnowledgeArticles() []models.KnowledgeArticle {
	entries, err := kbExtraFS.ReadDir("kbextra")
	if err != nil {
		return nil
	}
	names := make([]string, 0, len(entries))
	for _, e := range entries {
		if !e.IsDir() && !strings.HasPrefix(e.Name(), "_") && strings.HasSuffix(e.Name(), ".md") {
			names = append(names, e.Name())
		}
	}
	sort.Strings(names)
	var list []models.KnowledgeArticle
	for _, n := range names {
		data, err := kbExtraFS.ReadFile("kbextra/" + n)
		if err != nil {
			continue
		}
		if a, ok := parseKBExtraArticle(string(data)); ok {
			list = append(list, a)
		} else {
			log.Printf("[KB WARNING] 增补文章 %s 格式不正确，已忽略", n)
		}
	}
	return list
}

// kbCategoryMerge 把原来 25 个零散的知识库栏目收敛为 9 个（网工 6 个、信安 3 个）。
// 只在返回文章时映射栏目名，文章 ID、内容、关联栏目都不变；未列出的栏目原样保留。
// 前端用“是否以 信息安全 开头”区分网工/信安，所以信安的新栏目名必须保留该前缀。
var kbCategoryMerge = map[string]string{
	// 网络工程师
	"进制转换必会": "基础与计算题", "IP与子网秒杀": "基础与计算题", "物理层与通信": "基础与计算题",
	"硬件与系统基础": "基础与计算题", "法规与软件基础": "基础与计算题", "考前保命必背": "基础与计算题",
	"计算机网络基础": "协议与网络服务", "TCP/IP 核心协议": "协议与网络服务", "网络应用与服务": "协议与网络服务", "服务与隧道配置": "协议与网络服务",
	"路由与交换技术": "路由与交换", "局域网与城域网": "路由与交换",
	"网络安全与防范": "网络安全", "网络安全核心": "网络安全",
	"案例实战排障": "下午案例与工程实战", "工程布线实战": "下午案例与工程实战",
	"现代考纲前沿": "第6版新考纲前沿",
	// 信息安全工程师
	"信息安全·密码学": "信息安全·密码与协议", "信息安全·网络协议": "信息安全·密码与协议", "信息安全·访问控制": "信息安全·密码与协议",
	"信息安全·系统安全": "信息安全·系统与应用安全", "信息安全·应用安全": "信息安全·系统与应用安全", "信息安全·边界与无线": "信息安全·系统与应用安全",
	"信息安全·法规与等保": "信息安全·管理与实战", "信息安全·应急与风评": "信息安全·管理与实战", "信息安全·案例实战": "信息安全·管理与实战",
}

func mergeKnowledgeCategories(list []models.KnowledgeArticle) []models.KnowledgeArticle {
	for i := range list {
		if to, ok := kbCategoryMerge[list[i].Category]; ok {
			list[i].Category = to
		}
	}
	return list
}
