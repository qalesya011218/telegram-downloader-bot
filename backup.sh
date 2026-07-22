#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${1:-./backups}"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
BACKUP_PATH="${BACKUP_DIR}/backup_${TIMESTAMP}"

echo "=== Backup Telegram Downloader Bot ==="

mkdir -p "${BACKUP_PATH}"

# Backup database
if [ -f ./data.db ]; then
  cp ./data.db "${BACKUP_PATH}/data.db"
  echo "✓ Database backed up"
fi

# Backup .env
if [ -f .env ]; then
  cp .env "${BACKUP_PATH}/.env"
  echo "✓ .env backed up"
fi

# Backup logs
if [ -d ./logs ]; then
  cp -r ./logs "${BACKUP_PATH}/logs"
  echo "✓ Logs backed up"
fi

# Create archive
cd "${BACKUP_DIR}"
tar czf "backup_${TIMESTAMP}.tar.gz" "backup_${TIMESTAMP}"
rm -rf "backup_${TIMESTAMP}"

echo "✓ Backup created: ${BACKUP_DIR}/backup_${TIMESTAMP}.tar.gz"
echo "=== Backup Complete ==="
