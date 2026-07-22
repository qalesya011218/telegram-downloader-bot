# Download standalone yt-dlp.exe langsung ke folder proyek
$url = "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe"
$output = Join-Path $PSScriptRoot "yt-dlp.exe"

Write-Host "Downloading yt-dlp.exe..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri $url -OutFile $output -UseBasicParsing
    Write-Host "[OK] yt-dlp.exe downloaded to: $output" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Download failed: $_" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Verify it works
try {
    $ver = & $output --version
    Write-Host "[OK] Version: $ver" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Failed to run yt-dlp.exe" -ForegroundColor Red
}

Read-Host "Press Enter to exit"
