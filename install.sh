#!/usr/bin/env bash
set -euo pipefail

echo "=== Telegram Downloader Bot Installer ==="

# Check Node.js
if ! command -v node &>/dev/null; then
  echo "ERROR: Node.js is required. Install Node.js 22+ first."
  exit 1
fi
echo "✓ Node.js $(node -v)"

# Check yt-dlp
if ! command -v yt-dlp &>/dev/null; then
  echo "Installing yt-dlp..."
  pip3 install yt-dlp
fi
echo "✓ yt-dlp $(yt-dlp --version 2>/dev/null || echo 'installed')"

# Check FFmpeg
if ! command -v ffmpeg &>/dev/null; then
  echo "ERROR: FFmpeg is required."
  echo "Install: sudo apt install ffmpeg"
  exit 1
fi
echo "✓ FFmpeg"

# Install npm deps
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✓ .env created from .env.example — EDIT THIS FILE with your BOT_TOKEN"
fi

npm install
echo "✓ npm dependencies installed"

echo ""
echo "=== Installation Complete ==="
echo "Next steps:"
echo "  1. Edit .env with your BOT_TOKEN and ADMIN_IDS"
echo "  2. Run: npm start"
echo "  3. Or with PM2: pm2 start ecosystem.config.js"
