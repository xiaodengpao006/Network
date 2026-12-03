package evaluator

import (
	"sort"
	"strings"
	"unicode"
)

// ChoiceEvaluator 评测单选题与多选题作答结果。
// 对于多选题，自动进行选项字母排序归一化（例如将 "BA" 归一化为 "AB"），确保选择顺序不影响判分正确性。
type ChoiceEvaluator struct{}

func NewChoiceEvaluator() *ChoiceEvaluator {
	return &ChoiceEvaluator{}
}

func (e *ChoiceEvaluator) Supports(questionType string) bool {
	return questionType == "single" || questionType == "multiple" || questionType == "choice" || questionType == ""
}

func (e *ChoiceEvaluator) Evaluate(userAnswer, targetAnswer string) EvaluationResult {
	normUser := normalizeChoice(userAnswer)
	normTarget := normalizeChoice(targetAnswer)

	return EvaluationResult{
		IsCorrect: normUser != "" && normUser == normTarget,
	}
}

// isChoiceLike 判断答案是否只由选项字母与常见分隔符组成（如 "AB"、"A,B"、"A、B"、"A B"）。
func isChoiceLike(s string) bool {
	has := false
	for _, r := range s {
		switch {
		case r >= 'A' && r <= 'Z':
			has = true
		case r == ' ' || r == ',' || r == ';' || r == '、' || r == '，' || r == '；' || r == '/':
		default:
			return false
		}
	}
	return has
}

// normalizeChoice 把答案规整为可比较的形式：
//   - 全角折叠为半角、忽略大小写与首尾空白；
//   - 若是纯选项字母（可带分隔符），去掉分隔符、去重并排序，使 "BA"、"A,B"、"ＡＢ" 与 "AB" 等价；
//   - 否则（如判断题 "正确"、其他非字母答案）按规整后的原文比较，不再做字符排序。
func normalizeChoice(s string) string {
	s = strings.TrimSpace(strings.ToUpper(foldFullWidth(s)))
	if !isChoiceLike(s) {
		return s
	}
	seen := map[rune]bool{}
	var letters []string
	for _, r := range s {
		if unicode.IsLetter(r) && !seen[r] {
			seen[r] = true
			letters = append(letters, string(r))
		}
	}
	sort.Strings(letters)
	return strings.Join(letters, "")
}
