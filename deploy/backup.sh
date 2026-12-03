#!/bin/bash
# ==============================================================
# RK-Quiz SQLite 数据库每日热备份脚本
# 保留最近 7 天历史备份，万无一失
# ==============================================================

BACKUP_DIR="/opt/rk-quiz/backups"
DB_FILE="/opt/rk-quiz/quiz.db"
DATE_STR=$(date +%Y%m%d_%H%M%S)
TARGET_FILE="${BACKUP_DIR}/quiz_backup_${DATE_STR}.db"

mkdir -p ${BACKUP_DIR}

if [ -f "${DB_FILE}" ]; then
    # 利用 sqlite3 原生 .backup 命令进行 WAL 安全在线热备
    if command -v sqlite3 &> /dev/null; then
        sqlite3 "${DB_FILE}" ".backup '${TARGET_FILE}'"
    else
        # 降级方案：安全拷贝主库及 WAL 文件
        cp "${DB_FILE}" "${TARGET_FILE}"
        [ -f "${DB_FILE}-wal" ] && cp "${DB_FILE}-wal" "${TARGET_FILE}-wal"
    fi
    echo "[$(date)] Backup completed: ${TARGET_FILE}"
    
    # 清理 7 天前的历史备份
    find ${BACKUP_DIR} -type f -name "quiz_backup_*.db*" -mtime +7 -exec rm -f {} \;
    echo "[$(date)] Old backups purged (retention: 7 days)."
else
    echo "[ERROR] Database file not found at ${DB_FILE}"
fi

# ==============================================================
# 添加到系统 crontab 示例 (每天凌晨 3:00 自动执行):
# crontab -e
# 0 3 * * * /bin/bash /opt/rk-quiz/deploy/backup.sh >> /var/log/quiz_backup.log 2>&1
# ==============================================================
