const path = require('path');
const fs = require('fs');
const { InputFile } = require('grammy');
const downloader = require('../../downloader');
const downloadRepository = require('../../repositories/downloadRepository');
const statisticsRepository = require('../../repositories/statisticsRepository');
const queue = require('../../queue');
const logger = require('../../logger');
const config = require('../../config');

async function enqueueDownload(userId, url, platform, formatType, quality, title, chatId, messageId) {
  const download = downloadRepository.create({
    userId, url, platform, formatType, quality, title, messageId, chatId,
  });

  const jobId = queue.add({
    type: 'download',
    downloadId: download.id,
    userId,
    url,
    platform,
    formatType,
    quality,
    title,
    chatId,
    messageId,
    onError: async (err) => {
      downloadRepository.updateStatus(download.id, 'failed', { error: err.message });
    },
  });

  return { download, jobId };
}

async function processDownload(job, bot) {
  const { downloadId, url, formatType, quality, chatId, messageId, title } = job;

  try {
    downloadRepository.updateStatus(downloadId, 'processing');
    await bot.api.editMessageText(chatId, messageId, `⏳ *Downloading: ${title}*`, { parse_mode: 'Markdown' });

    const outputExt = formatType === 'mp3' ? 'mp3' : 'mp4';
    const outputTemplate = path.resolve(
      config.download.tempDir,
      `dl_${downloadId}_${Date.now()}.${outputExt}`,
    );

    let result;
    if (formatType === 'mp3') {
      result = await downloader.downloadAudio(url, outputTemplate, (pct) => {
        if (pct > 0) {
          bot.api.editMessageText(chatId, messageId, `⏳ Downloading MP3... ${pct}%`, { parse_mode: 'Markdown' }).catch(() => {});
        }
      });
    } else {
      const formatId = quality === 'Best' || quality === 'best' ? 'bestvideo+bestaudio' : quality;
      result = await downloader.downloadMedia(url, formatId, outputTemplate, (pct) => {
        if (pct > 0) {
          bot.api.editMessageText(chatId, messageId, `⏳ Downloading MP4... ${pct}%`, { parse_mode: 'Markdown' }).catch(() => {});
        }
      });
    }

    const maxBytes = config.download.maxFileSizeMB * 1024 * 1024;
    if (result.fileSize > maxBytes) {
      downloader.cleanup(result.filePath);
      throw new Error(`File too large (${(result.fileSize / 1024 / 1024).toFixed(1)} MB). Max: ${config.download.maxFileSizeMB} MB`);
    }

    await bot.api.editMessageText(chatId, messageId, `📤 *Uploading...*`, { parse_mode: 'Markdown' });

    const inputFile = new InputFile(result.filePath);
    const ext = path.extname(result.filePath).toLowerCase();

    if (formatType === 'mp3') {
      await bot.api.sendAudio(chatId, inputFile, {
        title: title || 'Audio',
        performer: platform,
        caption: `🎵 ${title}`,
      });
    } else {
      await bot.api.sendVideo(chatId, inputFile, {
        caption: `🎥 ${title}`,
      });
    }

    downloadRepository.updateStatus(downloadId, 'completed', {
      filePath: result.filePath,
      fileSize: result.fileSize,
    });
    statisticsRepository.incrementDownloads(result.fileSize);

    try {
      await bot.api.deleteMessage(chatId, messageId);
    } catch (_) {}

    downloader.cleanup(result.filePath);
    logger.info(`Download ${downloadId} completed successfully`);
  } catch (err) {
    logger.error(`Download ${downloadId} failed: ${err.message}`);
    downloadRepository.updateStatus(downloadId, 'failed', { error: err.message });
    try {
      await bot.api.editMessageText(chatId, messageId, `❌ *Failed:* ${err.message}`, { parse_mode: 'Markdown' });
    } catch (_) {}
  }
}

module.exports = { enqueueDownload, processDownload };
