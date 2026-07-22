Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Telegram Downloader Bot - Setup" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
try {
    $nodeVer = node -v
    Write-Host "[OK] Node.js: $nodeVer" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js tidak terinstall. Install dari https://nodejs.org/" -ForegroundColor Red
    Read-Host "Tekan Enter untuk keluar"
    exit 1
}

# Check npm
try {
    $npmVer = npm -v
    Write-Host "[OK] npm: $npmVer" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] npm tidak terinstall." -ForegroundColor Red
    Read-Host "Tekan Enter untuk keluar"
    exit 1
}

Write-Host ""

# Step 1 - Create package.json
Write-Host "[1/4] Membuat package.json..." -ForegroundColor Yellow
@"
{
  "name": "telegram-downloader-bot",
  "version": "1.0.0",
  "description": "Telegram bot for downloading media from YouTube, TikTok, Facebook, Threads",
  "main": "src/app.js",
  "scripts": {
    "start": "node src/app.js",
    "dev": "node --watch src/app.js",
    "test": "mocha tests/**/*.test.js --timeout 60000"
  },
  "license": "MIT",
  "dependencies": {
    "better-sqlite3": "^11.7.0",
    "dotenv": "^16.4.7",
    "fluent-ffmpeg": "^2.1.3",
    "grammy": "^1.34.1",
    "mime-types": "^2.1.35",
    "winston": "^3.17.0"
  },
  "devDependencies": {
    "chai": "^5.2.0",
    "eslint": "^9.22.0",
    "mocha": "^11.1.0"
  }
}
"@ | Out-File -FilePath "package.json" -Encoding utf8
Write-Host "[OK] package.json dibuat" -ForegroundColor Green

# Step 2 - Install dependencies
Write-Host "[2/4] Install dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] npm install gagal!" -ForegroundColor Red
    Read-Host "Tekan Enter untuk keluar"
    exit 1
}
Write-Host "[OK] Dependencies terinstall" -ForegroundColor Green

# Step 3 - Setup .env
Write-Host "[3/4] Setup .env..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "[OK] .env dibuat dari .env.example" -ForegroundColor Green
    Write-Host "[!] EDIT .env dan isi BOT_TOKEN dengan token dari @BotFather" -ForegroundColor Yellow
} else {
    Write-Host "[OK] .env sudah ada" -ForegroundColor Green
}

# Step 4 - Check yt-dlp & ffmpeg
Write-Host "[4/4] Cek prerequisites..." -ForegroundColor Yellow
try {
    $ytVer = yt-dlp --version 2>$null
    Write-Host "[OK] yt-dlp: $ytVer" -ForegroundColor Green
} catch {
    Write-Host "[WARN] yt-dlp belum terinstall. Jalankan: pip install yt-dlp" -ForegroundColor Magenta
}

try {
    $ffVer = ffmpeg -version 2>$null
    if ($ffVer) {
        Write-Host "[OK] FFmpeg terinstall" -ForegroundColor Green
    }
} catch {
    Write-Host "[WARN] FFmpeg belum terinstall. Jalankan: winget install Gyan.FFmpeg" -ForegroundColor Magenta
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  SETUP SELESAI!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Jalankan bot:" -ForegroundColor White
Write-Host "  npm start" -ForegroundColor Yellow
Write-Host "  atau" -ForegroundColor White
Write-Host "  node src/app.js" -ForegroundColor Yellow
Write-Host ""
Read-Host "Tekan Enter untuk keluar"
