@echo off
chcp 65001 >nul
title Telegram Downloader Bot — Setup
echo ============================================
echo   Telegram Downloader Bot - Setup
echo ============================================
echo.

REM Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js tidak terinstall. Install dulu dari https://nodejs.org/
    pause
    exit /b 1
)
echo [✓] Node.js: 
node -v

REM Check npm
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm tidak terinstall.
    pause
    exit /b 1
)
echo [✓] npm: 
npm -v

echo.
echo [1/4] Membuat package.json...
echo {"name":"telegram-downloader-bot","version":"1.0.0","description":"Telegram bot for downloading media","main":"src/app.js","scripts":{"start":"node src/app.js","dev":"node --watch src/app.js","test":"mocha tests/**/*.test.js --timeout 60000"},"license":"MIT"} > package.json

echo [2/4] Install dependencies...
call npm install better-sqlite3 dotenv fluent-ffmpeg grammy mime-types winston
call npm install --save-dev chai eslint mocha

echo.
echo [3/4] Setup .env...
if not exist .env (
    copy .env.example .env >nul
    echo [✓] .env dibuat dari .env.example
    echo [!] EDIT .env dan isi BOT_TOKEN dengan token dari @BotFather
) else (
    echo [✓] .env sudah ada
)

echo.
echo [4/4] Selesai!
echo.
echo ============================================
echo   Cara menjalankan:
echo     npm start
echo     atau
echo     node src/app.js
echo ============================================
echo.
pause
