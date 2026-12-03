package evaluator

import (
	"strings"
)

// SpellingEvaluator 评测专业英语词汇拼写题目（支持忽略大小写与首尾空白修剪）。
type SpellingEvaluator struct{}

func NewSpellingEvaluator() *SpellingEvaluator {
	return &SpellingEvaluator{}
}

func (e *SpellingEvaluator) Supports(questionType string) bool {
	return questionType == "spell"
}

func (e *SpellingEvaluator) Evaluate(userAnswer, targetAnswer string) EvaluationResult {
	normUser := strings.ToLower(strings.TrimSpace(userAnswer))
	normTarget := strings.ToLower(strings.TrimSpace(targetAnswer))

	return EvaluationResult{
		IsCorrect: normUser != "" && normUser == normTarget,
	}
}
