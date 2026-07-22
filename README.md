# Telegram Downloader Bot — @DownlodtenBot

Bot Telegram downloader YouTube, TikTok, Facebook, Threads. Jalan 24/7 di VPS Tencent Cloud.

---

## 📁 STRUKTUR FILE & FUNGSINYA

```
AUTO DOWNLOAD/
├── .env                        # Konfigurasi rahasia (token, admin IDs)
├── .env.example                # Template .env
├── .gitignore
├── package.json                # Dependencies
├── ecosystem.config.js         # PM2 config (buat VPS)
├── Dockerfile                  # Buat deploy pake Docker
├── docker-compose.yml
├── README.md                   # Ini
│
├── src/
│   ├── app.js                  # ENTRY POINT — start bot dari sini
│   │
│   ├── config/index.js         # Baca .env, export config
│   │
│   ├── logger/index.js         # Winston logger (console + file)
│   │
│   ├── database/index.js       # SQLite koneksi + migrations (bikin tabel)
│   │
│   ├── bot/
│   │   ├── index.js            # Grammy bot setup, register command/handler
│   │   ├── commands/
│   │   │   ├── start.js        # /start
│   │   │   ├── help.js         # /help
│   │   │   ├── stats.js        # /stats
│   │   │   └── admin.js        # /admin stats|users|queue|cache
│   │   ├── handlers/
│   │   │   ├── messageHandler.js   # Nerima URL → validasi → ambil metadata
│   │   │   └── callbackHandler.js  # Tombol MP4/MP3 → kualitas → queue download
│   │   └── services/
│   │       ├── metadataService.js  # Ambil metadata via yt-dlp, caching
│   │       └── downloadService.js  # Queue → download → upload ke Telegram
│   │
│   ├── downloader/
│   │   ├── index.js            # yt-dlp wrapper (metadata, download video/audio)
│   │   └── ffmpeg.js           # FFmpeg (convert MP3, re-encode)
│   │
│   ├── queue/index.js          # Download queue (concurrent terbatas)
│   ├── cache/index.js          # URL cache wrapper
│   │
│   ├── utils/
│   │   ├── urlValidator.js     # Validasi URL + detect platform
│   │   ├── rateLimiter.js      # Batasi spam user
│   │   └── formatHelper.js     # Format bytes, duration, markdown
│   │
│   └── repositories/           # SQL queries per tabel
│       ├── userRepository.js
│       ├── downloadRepository.js
│       ├── cacheRepository.js
│       ├── settingsRepository.js
│       ├── adminRepository.js
│       └── statisticsRepository.js
│
├── tests/                      # Unit test (mocha)
│   ├── urlValidator.test.js
│   ├── rateLimiter.test.js
│   ├── formatHelper.test.js
│   └── queue.test.js
│
├── Telegram_Downloader_Project_Specs/   # Dokumen spesifikasi awal
├── downloads/                  # Folder download (kosong)
├── temp/                       # Folder temporary
├── logs/                       # Winston log files
├── data.db                     # SQLite database (auto-generated)
└── *.sh / *.ps1 / *.bat        # Setup scripts
```

---

## 🔄 BOT FLOW

```
User kirim URL
  → messageHandler.js
    → urlValidator.js (validasi + detect platform)
    → rateLimiter.js (cek spam)
    → userRepository.js (simpan user baru)
    → metadataService.js (yt-dlp extract metadata / ambil dari cache)
    → Bot reply: title + durasi + tombol 🎥MP4 🎵MP3

User klik 🎥MP4
  → callbackHandler.js
    → metadataService.js (ambil formats video)
    → Tampilin kualitas: 144p 240p 360p 480p 720p 1080p Best

User klik 🎵MP3
  → callbackHandler.js
    → metadataService.js (ambil formats audio)
    → Tampilin bitrate: 128kbps 192kbps 320kbps

User pilih kualitas
  → callbackHandler.js
    → downloadService.js (enqueueDownload)
    → queue/index.js (antrian)
    → downloadService.js (processDownload)
      → downloader/index.js (yt-dlp download)
      → Bot upload file ke Telegram
      → cleanup temp file
      → update statistics
```

---

## 🗄️ DATABASE (SQLite — `data.db`)

| Tabel | Isi |
|-------|-----|
| `users` | id, telegram_id, username, first_name, last_name, is_active |
| `downloads` | url, platform, format_type, quality, status, file_size, error |
| `cache` | url_hash, title, duration, thumbnail, file_path, expires_at |
| `settings` | user_id, language, default_format, default_quality |
| `admins` | user_id, telegram_id, role |
| `statistics` | date, total_downloads, total_users, total_bytes |

---

## 🛠️ CARA EDIT

### 1. Edit file di Windows
Buka folder `F:\BOT FOLDER WITH KIRO AI\BOT TELE\AUTO DOWNLOAD\`, edit file yang lo mau.

### 2. Push ke GitHub
```powershell
cd "F:\BOT FOLDER WITH KIRO AI\BOT TELE\AUTO DOWNLOAD"
git add .
git commit -m "pesan update"
git push
```

### 3. Deploy ke VPS
```bash
ssh root@43.134.66.41
cd /root/telegram-downloader-bot
git pull
pm2 restart telegram-downloader
```

### Atau langsung edit di VPS pake nano
```bash
nano src/bot/handlers/messageHandler.js   # contoh
pm2 restart telegram-downloader
```

### Logging
```bash
pm2 logs telegram-downloader     # liat log real-time
cat logs/error.log               # error log file
cat logs/combined.log            # semua log
```

---

## 📝 FILE YANG SERING DIEDIT

| Mau ngapain? | Edit file |
|-------------|-----------|
| Ganti pesan bot | `src/bot/commands/*.js`, `src/bot/handlers/*.js` |
| Tambah platform baru | `src/utils/urlValidator.js` |
| Ubah batas ukuran file | `.env` → `MAX_FILE_SIZE_MB` |
| Ubah kualitas MP4/MP3 | `src/bot/services/metadataService.js` |
| Ubah rate limit | `.env` → `RATE_LIMIT_MAX` |
| Tambah admin | `.env` → `ADMIN_IDS` |
| Hapus cache | `pm2 restart telegram-downloader` (cache expired otomatis) |

---

## 🚀 PERINTAH CEPAT VPS

```bash
# SSH
ssh root@43.134.66.41

# Start / Restart / Stop
pm2 start telegram-downloader
pm2 restart telegram-downloader
pm2 stop telegram-downloader

# Log
pm2 logs telegram-downloader

# Update code
cd /root/telegram-downloader-bot
git pull
pm2 restart telegram-downloader
```

---

## ✅ STATUS

- **Bot:** @DownlodtenBot
- **Status:** ✅ Running 24/7
- **Server:** Tencent Cloud VPS (43.134.66.41)
- **PM2:** ✅ Auto-restart on reboot
- **yt-dlp:** ✅ Installed via pip
