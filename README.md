# Telegram Downloader Bot

Telegram bot untuk mendownload media dari YouTube, TikTok, Facebook, dan Threads.

## Fitur

- ✅ Download video MP4 dengan berbagai kualitas (144p - 1080p)
- ✅ Download audio MP3 dengan berbagai bitrate (128 - 320 kbps)
- ✅ Antrian download (concurrent limited)
- ✅ Cache URL untuk metadata
- ✅ Rate limiting
- ✅ Statistik download
- ✅ Admin dashboard
- ✅ Logging lengkap

## Prerequisites

- Node.js 22+
- yt-dlp (`pip install yt-dlp`)
- FFmpeg
- Telegram Bot Token (dari [@BotFather](https://t.me/BotFather))

## Quick Start

```bash
# Clone & install
git clone <repo>
cd telegram-downloader-bot
npm install

# Setup environment
cp .env.example .env
# Edit .env — isi BOT_TOKEN dan ADMIN_IDS

# Start
npm start
```

## Docker

```bash
docker compose up -d
```

## PM2

```bash
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BOT_TOKEN` | — | Telegram Bot Token |
| `ADMIN_IDS` | — | Admin Telegram IDs (comma separated) |
| `MAX_FILE_SIZE_MB` | 50 | Max upload file size |
| `MAX_CONCURRENT_DOWNLOADS` | 2 | Concurrent downloads |
| `DOWNLOAD_TIMEOUT_MS` | 300000 | Download timeout |
| `CACHE_TTL_HOURS` | 24 | Cache expiration |
| `RATE_LIMIT_MAX` | 5 | Max requests per window |
| `RATE_LIMIT_WINDOW_MS` | 60000 | Rate limit window |

## Project Structure

```
src/
├── app.js              # Entry point
├── bot/
│   ├── index.js         # Bot setup
│   ├── commands/        # /start, /help, /stats, /admin
│   ├── handlers/        # Message & callback handlers
│   └── services/        # Metadata & download services
├── downloader/
│   ├── index.js          # yt-dlp wrapper
│   └── ffmpeg.js         # FFmpeg processing
├── queue/               # Download queue
├── cache/               # URL cache
├── database/            # SQLite connection & migrations
├── repositories/        # Data access layer
├── utils/               # URL validator, rate limiter, formatter
├── config/              # Configuration
└── logger/              # Winston logger
```

## Supported Platforms

| Platform | URL Format |
|----------|------------|
| YouTube | `youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...` |
| TikTok | `tiktok.com/@user/video/...`, `vm.tiktok.com/...` |
| Facebook | `facebook.com/watch?v=...`, `fb.watch/...`, `facebook.com/reel/...` |
| Threads | `threads.net/@user/post/...` |

## License

MIT
