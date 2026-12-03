package evaluator

import (
	"strings"
	"sync"
)

// EvaluationResult 表示题目作答评测判分结果
type EvaluationResult struct {
	IsCorrect    bool     `json:"is_correct"`
	BlankResults []bool   `json:"blank_results,omitempty"`
	TargetBlanks []string `json:"target_blanks,omitempty"`
}

// AnswerEvaluator 定义所有题型智能评测评分器的标准统一契约接口
// 【架构设计认知 · 遵循开闭原则 (Open-Closed Principle, OCP)】
// 新题型（例如子网动态演练、数据包抓包推导、多选题漏选半得分等）可通过直接扩展新实现类注入，无须改动任何既有核心评测逻辑。
type AnswerEvaluator interface {
	Supports(questionType string) bool
	Evaluate(userAnswer, targetAnswer string) EvaluationResult
}

// Registry 评测器注册管理中心，负责根据不同题型智能路由分发至专属评分器
type Registry struct {
	mu         sync.RWMutex
	evaluators []AnswerEvaluator
}

// NewRegistry 创建并初始化包含所有系统预置评测器的路由注册中心
func NewRegistry() *Registry {
	r := &Registry{}
	r.Register(NewChoiceEvaluator())
	r.Register(NewCaseFillEvaluator())
	r.Register(NewSpellingEvaluator())
	return r
}

// Register 向注册中心动态挂载新评分器（支持系统功能无限水平扩展）
func (r *Registry) Register(e AnswerEvaluator) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.evaluators = append(r.evaluators, e)
}

// Evaluate 检索匹配当前题型的专属评测评分器并执行智能化判分
func (r *Registry) Evaluate(qType, userAnswer, targetAnswer string) EvaluationResult {
	r.mu.RLock()
	defer r.mu.RUnlock()

	for _, e := range r.evaluators {
		if e.Supports(qType) {
			return e.Evaluate(userAnswer, targetAnswer)
		}
	}

	// 兜底：未知题型。标准答案是纯选项字母时按选择题比较；否则（填空、判断等）按规整后的文本精确比较，
	// 避免把 "21" 与 "12" 这类填空答案当作字符排序后相等。
	if isChoiceLike(strings.TrimSpace(strings.ToUpper(foldFullWidth(targetAnswer)))) {
		return NewChoiceEvaluator().Evaluate(userAnswer, targetAnswer)
	}
	normUser := strings.ToLower(strings.TrimSpace(foldFullWidth(userAnswer)))
	normTarget := strings.ToLower(strings.TrimSpace(foldFullWidth(targetAnswer)))
	return EvaluationResult{IsCorrect: normUser != "" && normUser == normTarget}
}
