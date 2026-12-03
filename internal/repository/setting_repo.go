package repository

import (
	"context"
	"database/sql"
)

type SQLiteSettingRepository struct {
	db *sql.DB
}

func NewSQLiteSettingRepository(db *sql.DB) *SQLiteSettingRepository {
	return &SQLiteSettingRepository{db: db}
}

func (r *SQLiteSettingRepository) GetSetting(ctx context.Context, key, fallback string) string {
	var val string
	err := r.db.QueryRowContext(ctx, "SELECT value FROM system_settings WHERE key = ?", key).Scan(&val)
	if err != nil {
		return fallback
	}
	return val
}

func (r *SQLiteSettingRepository) SetSetting(ctx context.Context, key, value string) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO system_settings (key, value) VALUES (?, ?)
		ON CONFLICT(key) DO UPDATE SET value = excluded.value
	`, key, value)
	return err
}
