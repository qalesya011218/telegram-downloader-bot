const { validateUrl } = require('../../utils/urlValidator');
const { isRateLimited, getRateLimitStatus } = require('../../utils/rateLimiter');
const { getMetadata, getVideoFormats, getAudioFormats } = require('../services/metadataService');
const { enqueueDownload } = require('../services/downloadService');
const userRepository = require('../../repositories/userRepository');
const statisticsRepository = require('../../repositories/statisticsRepository');
const logger = require('../../logger');

function createFormatKeyboard(formats, type, url) {
  const buttons = [];
  for (const f of formats) {
    const data = `dl:${type}:${f.formatId}:${url}`;
    if (data.length > 64) continue;
    buttons.push([{ text: `${type === 'mp4' ? '🎥' : '🎵'} ${f.label}`, callback_data: data }]);
  }
  return buttons;
}

async function messageHandler(ctx) {
  const text = ctx.message.text || '';
  const telegramId = ctx.from.id;
  const username = ctx.from.username || '';
  const firstName = ctx.from.first_name || '';
  const lastName = ctx.from.last_name || '';

  if (text.startsWith('/')) return;

  const validation = validateUrl(text);
  if (!validation.valid) {
    await ctx.reply(`❌ ${validation.reason}`);
    return;
  }

  if (isRateLimited(telegramId)) {
    const status = getRateLimitStatus(telegramId);
    const secs = Math.ceil(status.resetIn / 1000);
    await ctx.reply(`⏳ Rate limited. Please wait ${secs}s before sending another URL.`);
    return;
  }

  const user = userRepository.findOrCreate(telegramId, username, firstName, lastName);

  const statusMsg = await ctx.reply(`🔍 Processing: ${validation.url}`);

  try {
    const meta = await getMetadata(validation.url, validation.platform);

    let infoMsg = `📹 *${meta.title}*\n`;
    if (meta.duration) {
      const min = Math.floor(meta.duration / 60);
      const sec = Math.floor(meta.duration % 60);
      infoMsg += `⏱ Duration: ${min}m ${sec}s\n`;
    }
    infoMsg += `📱 Platform: ${meta.platform}\n`;
    infoMsg += `\nChoose format:`;

    const mp4Buttons = createFormatKeyboard(
      getVideoFormats(meta.formats || []), 'mp4', validation.url,
    );
    const mp3Buttons = createFormatKeyboard(
      getAudioFormats(meta.formats || []), 'mp3', validation.url,
    );

    const keyboard = {
      inline_keyboard: [
        [{ text: '🎥 MP4', callback_data: `menu:mp4:${validation.url}` },
         { text: '🎵 MP3', callback_data: `menu:mp3:${validation.url}` }],
      ],
    };

    await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id);
    await ctx.reply(infoMsg, {
      parse_mode: 'Markdown',
      reply_markup: keyboard,
    });

    const recentCount = await getRecentUserCount(telegramId);
    if (recentCount <= 1) {
      statisticsRepository.incrementUsers();
    }

    logger.info(`URL processed: ${validation.url} (${validation.platform}) by ${telegramId}`);
  } catch (err) {
    logger.error(`Metadata fetch failed: ${err.message}`);
    await ctx.api.editMessageText(ctx.chat.id, statusMsg.message_id,
      `❌ Failed to process: ${err.message}`);
  }
}

const userActivity = new Map();
function getRecentUserCount(telegramId) {
  const now = Date.now();
  const userTime = userActivity.get(telegramId) || 0;
  userActivity.set(telegramId, now);
  const recent = Array.from(userActivity.values()).filter(t => now - t < 86400000);
  return recent.length;
}

module.exports = messageHandler;
