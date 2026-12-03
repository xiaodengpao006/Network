package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"math"
	"strings"
	"unicode/utf8"

	"rk-quiz/internal/models"
	"rk-quiz/internal/utils"
)

// SQLiteMemoryRepository 基于单文件 SQLite 实现三层记忆与跨端 KV 状态同步：
// L1 会话历史持久化、L2 长期学习者语义记忆、L3 AI 诊断/微测快照、User KV 同步。
type SQLiteMemoryRepository struct {
	db *sql.DB
}

func NewSQLiteMemoryRepository(db *sql.DB) *SQLiteMemoryRepository {
	return &SQLiteMemoryRepository{db: db}
}

const (
	maxStoredConvMessages = 40
	maxStoredUserMemories = 30
	maxStoredAIReports    = 20
)

func (r *SQLiteMemoryRepository) GetConversationMessages(ctx context.Context, userID int64, scope, targetID string, limit int) ([]models.AIConversationMessage, error) {
	if userID <= 0 {
		return []models.AIConversationMessage{}, nil
	}
	if limit <= 0 || limit > 40 {
		limit = 20
	}
	var convID int64
	err := r.db.QueryRowContext(ctx, `
		SELECT id FROM ai_conversations WHERE user_id = ? AND scope = ? AND target_id = ?
	`, userID, scope, targetID).Scan(&convID)
	if errors.Is(err, sql.ErrNoRows) {
		return []models.AIConversationMessage{}, nil
	}
	if err != nil {
		return nil, err
	}

	rows, err := r.db.QueryContext(ctx, `
		SELECT id, role, prompt_type, content, created_at
		FROM (
			SELECT id, role, prompt_type, content, created_at
			FROM ai_messages
			WHERE conversation_id = ?
			ORDER BY id DESC
			LIMIT ?
		) sub
		ORDER BY id ASC
	`, convID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var msgs []models.AIConversationMessage
	for rows.Next() {
		var m models.AIConversationMessage
		if err := rows.Scan(&m.ID, &m.Role, &m.PromptType, &m.Content, &m.CreatedAt); err != nil {
			return nil, err
		}
		msgs = append(msgs, m)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if msgs == nil {
		msgs = []models.AIConversationMessage{}
	}
	return msgs, nil
}

func (r *SQLiteMemoryRepository) AppendConversationTurn(ctx context.Context, userID int64, scope, targetID, title, promptType, userText, assistantText string) error {
	if userID <= 0 || strings.TrimSpace(assistantText) == "" {
		return nil
	}
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	_, err = tx.ExecContext(ctx, `
		INSERT INTO ai_conversations (user_id, scope, target_id, title, updated_at)
		VALUES (?, ?, ?, ?, datetime('now', 'localtime'))
		ON CONFLICT(user_id, scope, target_id) DO UPDATE SET
			title = CASE WHEN excluded.title != '' THEN excluded.title ELSE ai_conversations.title END,
			updated_at = datetime('now', 'localtime')
	`, userID, scope, targetID, truncateRunes(strings.TrimSpace(title), 120))
	if err != nil {
		return err
	}

	var convID int64
	if err := tx.QueryRowContext(ctx, `
		SELECT id FROM ai_conversations WHERE user_id = ? AND scope = ? AND target_id = ?
	`, userID, scope, targetID).Scan(&convID); err != nil {
		return err
	}

	if strings.TrimSpace(userText) != "" {
		if _, err := tx.ExecContext(ctx, `
			INSERT INTO ai_messages (conversation_id, role, prompt_type, content, created_at)
			VALUES (?, 'user', ?, ?, datetime('now', 'localtime'))
		`, convID, promptType, truncateRunes(strings.TrimSpace(userText), 4000)); err != nil {
			return err
		}
	}
	if _, err := tx.ExecContext(ctx, `
		INSERT INTO ai_messages (conversation_id, role, prompt_type, content, created_at)
		VALUES (?, 'assistant', ?, ?, datetime('now', 'localtime'))
	`, convID, promptType, truncateRunes(strings.TrimSpace(assistantText), 16000)); err != nil {
		return err
	}

	_, _ = tx.ExecContext(ctx, `
		DELETE FROM ai_messages
		WHERE conversation_id = ? AND id NOT IN (
			SELECT id FROM ai_messages WHERE conversation_id = ? ORDER BY id DESC LIMIT ?
		)
	`, convID, convID, maxStoredConvMessages)

	return tx.Commit()
}

func (r *SQLiteMemoryRepository) ClearConversation(ctx context.Context, userID int64, scope, targetID string) error {
	if userID <= 0 {
		return nil
	}
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var convID int64
	err = tx.QueryRowContext(ctx, `
		SELECT id FROM ai_conversations WHERE user_id = ? AND scope = ? AND target_id = ?
	`, userID, scope, targetID).Scan(&convID)
	if errors.Is(err, sql.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM ai_messages WHERE conversation_id = ?`, convID); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM ai_conversations WHERE id = ?`, convID); err != nil {
		return err
	}
	return tx.Commit()
}

func (r *SQLiteMemoryRepository) ListUserMemories(ctx context.Context, userID int64, limit int) ([]models.UserMemory, error) {
	if userID <= 0 {
		return []models.UserMemory{}, nil
	}
	if limit <= 0 || limit > 100 {
		limit = 50
	}
	rows, err := r.db.QueryContext(ctx, `
		SELECT id, user_id, category, domain, summary, source_ref, weight, hit_count, is_pinned, created_at, updated_at, last_used_at
		FROM user_memories
		WHERE user_id = ?
		ORDER BY is_pinned DESC, weight DESC, updated_at DESC, id DESC
		LIMIT ?
	`, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanUserMemories(rows)
}

func (r *SQLiteMemoryRepository) GetRelevantMemories(ctx context.Context, userID int64, domain string, limit int) ([]models.UserMemory, error) {
	if userID <= 0 {
		return []models.UserMemory{}, nil
	}
	if limit <= 0 || limit > 10 {
		limit = 5
	}
	cleanDom := models.NormalizeDomain(strings.TrimSpace(domain))
	rows, err := r.db.QueryContext(ctx, `
		SELECT id, user_id, category, domain, summary, source_ref, weight, hit_count, is_pinned, created_at, updated_at, last_used_at
		FROM user_memories
		WHERE user_id = ?
		  AND (is_pinned = 1 OR domain = '' OR domain = ? OR (? != '' AND domain LIKE ? ESCAPE '\'))
		ORDER BY
			CASE WHEN domain = ? AND ? != '' THEN 3
			     WHEN is_pinned = 1 THEN 2
			     WHEN domain = '' THEN 1
			     ELSE 0 END DESC,
			weight DESC,
			updated_at DESC
		LIMIT ?
	`, userID, cleanDom, cleanDom, likeEscape(cleanDom), cleanDom, cleanDom, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanUserMemories(rows)
}

func scanUserMemories(rows *sql.Rows) ([]models.UserMemory, error) {
	var list []models.UserMemory
	for rows.Next() {
		var m models.UserMemory
		var pinnedInt int
		if err := rows.Scan(
			&m.ID, &m.UserID, &m.Category, &m.Domain, &m.Summary, &m.SourceRef,
			&m.Weight, &m.HitCount, &pinnedInt, &m.CreatedAt, &m.UpdatedAt, &m.LastUsedAt,
		); err != nil {
			return nil, err
		}
		m.IsPinned = (pinnedInt == 1)
		list = append(list, m)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if list == nil {
		list = []models.UserMemory{}
	}
	return list, nil
}

func normalizeMemoryKey(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	repl := strings.NewReplacer(" ", "", "，", "", "。", "", "：", "", "、", "", ",", "", ".", "", ":", "", ";", "", "；", "")
	return repl.Replace(s)
}

func memorySimilar(a, b string) bool {
	na := normalizeMemoryKey(a)
	nb := normalizeMemoryKey(b)
	if na == "" || nb == "" {
		return false
	}
	if na == nb {
		return true
	}
	ra, rb := []rune(na), []rune(nb)
	if len(ra) >= 8 && len(rb) >= 8 {
		if strings.Contains(na, nb) || strings.Contains(nb, na) {
			return true
		}
	}
	return false
}

func (r *SQLiteMemoryRepository) UpsertUserMemory(ctx context.Context, mem *models.UserMemory) (*models.UserMemory, error) {
	if mem == nil || mem.UserID <= 0 {
		return nil, fmt.Errorf("invalid memory user")
	}
	summary := truncateRunes(strings.TrimSpace(mem.Summary), 220)
	if summary == "" {
		return nil, fmt.Errorf("memory summary cannot be empty")
	}
	cat := normalizeMemoryCategory(mem.Category)
	dom := models.NormalizeDomain(strings.TrimSpace(mem.Domain))
	if mem.Weight <= 0 {
		mem.Weight = 1.0
	}
	pinnedInt := 0
	if mem.IsPinned {
		pinnedInt = 1
	}

	defer utils.LockUser(mem.UserID)()

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	rows, err := tx.QueryContext(ctx, `
		SELECT id, user_id, category, domain, summary, source_ref, weight, hit_count, is_pinned, created_at, updated_at, last_used_at
		FROM user_memories
		WHERE user_id = ?
		ORDER BY is_pinned DESC, weight DESC, updated_at DESC, id DESC
		LIMIT 60
	`, mem.UserID)
	if err != nil {
		return nil, err
	}
	existing, err := scanUserMemories(rows)
	rows.Close()
	if err != nil {
		return nil, err
	}

	for _, cur := range existing {
		if cur.Domain == dom && (cur.Category == cat || memorySimilar(cur.Summary, summary)) && memorySimilar(cur.Summary, summary) {
			newWeight := math.Min(10.0, cur.Weight+0.5)
			newPinned := pinnedInt
			if cur.IsPinned {
				newPinned = 1
			}
			_, err := tx.ExecContext(ctx, `
				UPDATE user_memories
				SET summary = ?, source_ref = CASE WHEN ? != '' THEN ? ELSE source_ref END,
				    weight = ?, hit_count = hit_count + 1, is_pinned = ?,
				    updated_at = datetime('now', 'localtime'), last_used_at = datetime('now', 'localtime')
				WHERE id = ? AND user_id = ?
			`, summary, mem.SourceRef, mem.SourceRef, newWeight, newPinned, cur.ID, mem.UserID)
			if err != nil {
				return nil, err
			}
			if err := tx.Commit(); err != nil {
				return nil, err
			}
			cur.Summary = summary
			cur.Weight = newWeight
			cur.HitCount++
			cur.IsPinned = (newPinned == 1)
			return &cur, nil
		}
	}

	res, err := tx.ExecContext(ctx, `
		INSERT INTO user_memories (user_id, category, domain, summary, source_ref, weight, hit_count, is_pinned, created_at, updated_at, last_used_at)
		VALUES (?, ?, ?, ?, ?, ?, 1, ?, datetime('now', 'localtime'), datetime('now', 'localtime'), datetime('now', 'localtime'))
	`, mem.UserID, cat, dom, summary, truncateRunes(mem.SourceRef, 80), mem.Weight, pinnedInt)
	if err != nil {
		return nil, err
	}
	id, _ := res.LastInsertId()

	// 上限保护：保留全部置顶记忆 + 最近高权重非置顶记忆，总数控制在 maxStoredUserMemories 内
	_, _ = tx.ExecContext(ctx, `
		DELETE FROM user_memories
		WHERE user_id = ? AND is_pinned = 0 AND id NOT IN (
			SELECT id FROM user_memories
			WHERE user_id = ? AND is_pinned = 0
			ORDER BY weight DESC, updated_at DESC, id DESC
			LIMIT ?
		)
	`, mem.UserID, mem.UserID, maxStoredUserMemories)

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	out := *mem
	out.ID = id
	out.Category = cat
	out.Domain = dom
	out.Summary = summary
	out.HitCount = 1
	return &out, nil
}

func (r *SQLiteMemoryRepository) DeleteUserMemory(ctx context.Context, userID, memoryID int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM user_memories WHERE id = ? AND user_id = ?`, memoryID, userID)
	return err
}

func (r *SQLiteMemoryRepository) ClearUserMemories(ctx context.Context, userID int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM user_memories WHERE user_id = ?`, userID)
	return err
}

func (r *SQLiteMemoryRepository) SaveAIReport(ctx context.Context, report *models.AIReportSnapshot) (int64, error) {
	if report == nil || report.UserID <= 0 || strings.TrimSpace(report.Content) == "" {
		return 0, nil
	}
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	res, err := tx.ExecContext(ctx, `
		INSERT INTO ai_reports (user_id, report_type, subject, model, content, created_at)
		VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))
	`, report.UserID, report.ReportType, report.Subject, report.Model, report.Content)
	if err != nil {
		return 0, err
	}
	id, _ := res.LastInsertId()

	_, _ = tx.ExecContext(ctx, `
		DELETE FROM ai_reports
		WHERE user_id = ? AND report_type = ? AND id NOT IN (
			SELECT id FROM ai_reports WHERE user_id = ? AND report_type = ? ORDER BY id DESC LIMIT ?
		)
	`, report.UserID, report.ReportType, report.UserID, report.ReportType, maxStoredAIReports)

	if err := tx.Commit(); err != nil {
		return 0, err
	}
	return id, nil
}

func (r *SQLiteMemoryRepository) ListAIReports(ctx context.Context, userID int64, reportType string, limit int) ([]models.AIReportSnapshot, error) {
	if userID <= 0 {
		return []models.AIReportSnapshot{}, nil
	}
	if limit <= 0 || limit > 30 {
		limit = 10
	}
	query := `
		SELECT id, user_id, report_type, subject, model, content, created_at
		FROM ai_reports
		WHERE user_id = ?
	`
	args := []any{userID}
	if strings.TrimSpace(reportType) != "" {
		query += " AND report_type = ?"
		args = append(args, strings.TrimSpace(reportType))
	}
	query += " ORDER BY id DESC LIMIT ?"
	args = append(args, limit)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []models.AIReportSnapshot
	for rows.Next() {
		var item models.AIReportSnapshot
		if err := rows.Scan(&item.ID, &item.UserID, &item.ReportType, &item.Subject, &item.Model, &item.Content, &item.CreatedAt); err != nil {
			return nil, err
		}
		list = append(list, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if list == nil {
		list = []models.AIReportSnapshot{}
	}
	return list, nil
}

func (r *SQLiteMemoryRepository) DeleteAIReport(ctx context.Context, userID, reportID int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM ai_reports WHERE id = ? AND user_id = ?`, reportID, userID)
	return err
}

func (r *SQLiteMemoryRepository) GetAllUserKVStates(ctx context.Context, userID int64) (map[string]string, error) {
	res := make(map[string]string)
	if userID <= 0 {
		return res, nil
	}
	rows, err := r.db.QueryContext(ctx, `
		SELECT state_key, value_json FROM user_kv_states WHERE user_id = ?
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var k, v string
		if err := rows.Scan(&k, &v); err != nil {
			return nil, err
		}
		res[k] = v
	}
	return res, rows.Err()
}

func (r *SQLiteMemoryRepository) SetUserKVState(ctx context.Context, userID int64, key, valueJSON string) error {
	if userID <= 0 {
		return fmt.Errorf("unauthorized")
	}
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO user_kv_states (user_id, state_key, value_json, updated_at)
		VALUES (?, ?, ?, datetime('now', 'localtime'))
		ON CONFLICT(user_id, state_key) DO UPDATE SET
			value_json = excluded.value_json,
			updated_at = datetime('now', 'localtime')
	`, userID, key, valueJSON)
	return err
}

func (r *SQLiteMemoryRepository) DeleteUserKVState(ctx context.Context, userID int64, key string) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM user_kv_states WHERE user_id = ? AND state_key = ?`, userID, key)
	return err
}

func normalizeMemoryCategory(cat string) string {
	switch strings.ToLower(strings.TrimSpace(cat)) {
	case "weakness", "misconception", "preference", "goal", "mnemonic":
		return strings.ToLower(strings.TrimSpace(cat))
	default:
		return "misconception"
	}
}

func truncateRunes(s string, max int) string {
	if max <= 0 || utf8.RuneCountInString(s) <= max {
		return s
	}
	r := []rune(s)
	return string(r[:max])
}
