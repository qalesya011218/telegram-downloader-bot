#!/usr/bin/env bash
set -euo pipefail

echo "=== Updating Telegram Downloader Bot ==="

# Pull latest code
if git rev-parse --git-dir &>/dev/null; then
  git pull origin main
  echo "✓ Code updated"
else
  echo "Not a git repository. Update manually."
fi

# Update dependencies
npm install
echo "✓ Dependencies updated"

# Restart
if command -v pm2 &>/dev/null; then
  pm2 restart telegram-downloader
  echo "✓ Bot restarted via PM2"
else
  echo "Restart the bot manually."
fi

echo "=== Update Complete ==="
