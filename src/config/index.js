require('dotenv').config();

const config = {
  bot: {
    token: process.env.BOT_TOKEN,
    webhookUrl: process.env.BOT_WEBHOOK_URL || '',
    port: parseInt(process.env.BOT_PORT, 10) || 3000,
  },
  download: {
    maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 50,
    maxConcurrent: parseInt(process.env.MAX_CONCURRENT_DOWNLOADS, 10) || 2,
    timeoutMs: parseInt(process.env.DOWNLOAD_TIMEOUT_MS, 10) || 300000,
    tempDir: process.env.TEMP_DIR || './temp',
    downloadDir: process.env.DOWNLOAD_DIR || './downloads',
  },
  cache: {
    ttlHours: parseInt(process.env.CACHE_TTL_HOURS, 10) || 24,
  },
  rateLimit: {
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 5,
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000,
  },
  admin: {
    ids: (process.env.ADMIN_IDS || '').split(',').map(Number).filter(Boolean),
  },
};

module.exports = config;
