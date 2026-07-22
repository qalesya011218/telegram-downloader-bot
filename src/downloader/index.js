const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const logger = require('../logger');
const config = require('../config');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function findYtdlp() {
  const local = path.resolve(__dirname, '..', '..', 'yt-dlp.exe');
  if (fs.existsSync(local)) return local;
  return 'yt-dlp';
}

const YTDLP = findYtdlp();

function getOutputTemplate(platform, format) {
  const ext = format === 'mp3' ? 'mp3' : 'mp4';
  return path.resolve(config.download.tempDir, `%(id)s_%(title)s.${ext}`);
}

function extractMetadata(url) {
  return new Promise((resolve, reject) => {
    const args = [
      '--dump-json',
      '--no-download',
      '--skip-download',
      '--extractor-retries', '3',
      '--impersonate', 'chrome',
      url,
    ];

    logger.info(`yt-dlp metadata: ${url}`);
    const proc = spawn(YTDLP, args, { timeout: 60000 });
    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => { stdout += data.toString(); });
    proc.stderr.on('data', (data) => { stderr += data.toString(); });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`yt-dlp metadata failed (${code}): ${stderr.slice(0, 500)}`));
        return;
      }
      try {
        const lines = stdout.trim().split('\n');
        const raw = JSON.parse(lines[lines.length - 1]);
        resolve({
          title: raw.title || 'Unknown',
          duration: raw.duration || 0,
          thumbnail: raw.thumbnail || '',
          url: raw.webpage_url || url,
          platform: raw.extractor || 'unknown',
          formats: (raw.formats || []).map(f => ({
            formatId: f.format_id,
            ext: f.ext,
            width: f.width,
            height: f.height,
            filesize: f.filesize || f.filesize_approx || 0,
            vcodec: f.vcodec,
            acodec: f.acodec,
            abr: f.abr || 0,
            tbr: f.tbr || 0,
          })),
        });
      } catch (e) {
        reject(new Error(`Failed to parse yt-dlp output: ${e.message}`));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`yt-dlp not found: ${err.message}. Install with: pip install yt-dlp`));
    });
  });
}

function findDownloadedFile(basePath, tempDir) {
  const base = path.basename(basePath, path.extname(basePath));
  const dir = tempDir || path.dirname(basePath);
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir)
    .filter(f => f.startsWith(base))
    .sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs);
  return files.length > 0 ? path.join(dir, files[0]) : null;
}

function downloadMedia(url, formatId, outputPath, onProgress) {
  return new Promise((resolve, reject) => {
    ensureDir(config.download.tempDir);
    const safePath = outputPath.replace(/%(?:\([^)]+\))?[sd]?/g, '').replace(/[<>:"/\\|?*]/g, '_');
    const tempDir = path.dirname(safePath);

    const args = [
      '--no-warnings',
      '--no-playlist',
      '-o', safePath,
      '-f', `${formatId}+bestaudio[ext=m4a]/best`,
      '--merge-output-format', 'mp4',
      '--no-part',
      '--limit-rate', '50M',
      '--extractor-retries', '3',
      '--impersonate', 'chrome',
      url,
    ];

    logger.info(`yt-dlp download: ${url} (format: ${formatId})`);
    const proc = spawn(YTDLP, args, {
      timeout: config.download.timeoutMs,
    });
    let stderr = '';

    proc.stderr.on('data', (data) => {
      const chunk = data.toString();
      stderr += chunk;
      if (onProgress) {
        const pctMatch = chunk.match(/(\d+(?:\.\d+)?)%/);
        if (pctMatch) onProgress(parseFloat(pctMatch[1]));
      }
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`yt-dlp download failed (${code}): ${stderr.slice(0, 500)}`));
        return;
      }
      const foundPath = findDownloadedFile(safePath, tempDir);
      if (foundPath && fs.existsSync(foundPath)) {
        const stats = fs.statSync(foundPath);
        resolve({ filePath: foundPath, fileSize: stats.size });
      } else {
        reject(new Error('Download completed but file not found'));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`yt-dlp not found: ${err.message}. Install: pip install yt-dlp`));
    });
  });
}

function downloadAudio(url, outputPath, onProgress) {
  return new Promise((resolve, reject) => {
    ensureDir(config.download.tempDir);
    const safePath = outputPath.replace(/%(?:\([^)]+\))?[sd]?/g, '').replace(/[<>:"/\\|?*]/g, '_');
    const tempDir = path.dirname(safePath);

    const args = [
      '--no-warnings',
      '--no-playlist',
      '-o', safePath,
      '-f', 'bestaudio[ext=m4a]/bestaudio/best',
      '--extract-audio',
      '--audio-format', 'mp3',
      '--audio-quality', '0',
      '--no-part',
      '--limit-rate', '50M',
      '--extractor-retries', '3',
      '--impersonate', 'chrome',
      url,
    ];

    logger.info(`yt-dlp audio download: ${url}`);
    const proc = spawn(YTDLP, args, {
      timeout: config.download.timeoutMs,
    });
    let stderr = '';

    proc.stderr.on('data', (data) => {
      const chunk = data.toString();
      stderr += chunk;
      if (onProgress) {
        const pctMatch = chunk.match(/(\d+(?:\.\d+)?)%/);
        if (pctMatch) onProgress(parseFloat(pctMatch[1]));
      }
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`yt-dlp audio failed (${code}): ${stderr.slice(0, 500)}`));
        return;
      }
      const foundPath = findDownloadedFile(safePath, tempDir);
      if (foundPath && fs.existsSync(foundPath)) {
        const stats = fs.statSync(foundPath);
        resolve({ filePath: foundPath, fileSize: stats.size });
      } else {
        reject(new Error('Audio download completed but file not found'));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`yt-dlp not found: ${err.message}`));
    });
  });
}

function cleanup(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      logger.info(`Cleaned up: ${filePath}`);
    }
  } catch (err) {
    logger.warn(`Cleanup failed for ${filePath}: ${err.message}`);
  }
}

module.exports = { extractMetadata, downloadMedia, downloadAudio, cleanup };
