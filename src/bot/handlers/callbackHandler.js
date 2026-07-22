const { getMetadata, getVideoFormats, getAudioFormats } = require('../services/metadataService');
const { enqueueDownload } = require('../services/downloadService');
const userRepository = require('../../repositories/userRepository');
const logger = require('../../logger');

async function callbackHandler(ctx) {
  const data = ctx.callbackQuery.data;
  const telegramId = ctx.from.id;
  const chatId = ctx.chat.id;
  const messageId = ctx.callbackQuery.message?.message_id;

  if (!data) return;

  try {
    if (data.startsWith('menu:')) {
      await handleMenu(ctx, data, chatId, messageId, telegramId);
    } else if (data.startsWith('dl:')) {
      await handleDownload(ctx, data, chatId, messageId, telegramId);
    }
  } catch (err) {
    logger.error(`Callback error: ${err.message}`);
    await ctx.answerCallbackQuery({ text: `Error: ${err.message}`, show_alert: true });
  }
}

async function handleMenu(ctx, data, chatId, messageId, telegramId) {
  const parts = data.split(':');
  const type = parts[1];
  const url = parts.slice(2).join(':');

  await ctx.answerCallbackQuery({ text: `Loading ${type.toUpperCase()} options...` });

  const meta = await getMetadata(url, '');
  let formats;
  let title = '';

  if (type === 'mp4') {
    formats = getVideoFormats(meta.formats || []);
    title = '🎥 Select MP4 Quality';
  } else {
    formats = getAudioFormats(meta.formats || []);
    title = '🎵 Select MP3 Bitrate';
  }

  const keyboard = {
    inline_keyboard: [],
  };
  for (const f of formats) {
    const callbackData = `dl:${type}:${f.formatId}:${url}`;
    if (callbackData.length > 64) {
      logger.warn(`Callback data too long (${callbackData.length}), skipping: ${f.label}`);
      continue;
    }
    keyboard.inline_keyboard.push([
      { text: `${type === 'mp4' ? '🎥' : '🎵'} ${f.label}`, callback_data: callbackData },
    ]);
  }
  keyboard.inline_keyboard.push([{ text: '🔙 Back', callback_data: `back:${url}` }]);

  try {
    await ctx.api.editMessageText(chatId, messageId, `${title}\n\n📹 ${meta.title}`, {
      parse_mode: 'Markdown',
      reply_markup: keyboard,
    });
  } catch (err) {
    if (!err.message.includes('message is not modified')) throw err;
  }
}

async function handleDownload(ctx, data, chatId, messageId, telegramId) {
  const parts = data.split(':');
  const type = parts[1];
  const formatId = parts[2];
  const url = parts.slice(3).join(':');

  await ctx.answerCallbackQuery({ text: `Queuing ${type.toUpperCase()} download...` });

  const user = userRepository.findByTelegramId(telegramId);
  if (!user) {
    await ctx.reply('Please start the bot first with /start');
    return;
  }

  const statusMsg = await ctx.reply(`⏳ Queuing ${type.toUpperCase()} download...`);

  try {
    const meta = await getMetadata(url, '');
    const { download, jobId } = await enqueueDownload(
      user.id, url, meta.platform || 'unknown', type === 'mp4' ? 'mp4' : 'mp3',
      formatId, meta.title, chatId, statusMsg.message_id,
    );

    await ctx.api.editMessageText(chatId, statusMsg.message_id,
      `✅ *Queued!*\n📹 ${meta.title}\n📦 ${type.toUpperCase()} | ${formatId}\n\n⏳ Processing...`,
      { parse_mode: 'Markdown' });

    logger.info(`Download queued: #${download.id} (${type}) for user ${telegramId}`);
  } catch (err) {
    await ctx.api.editMessageText(chatId, statusMsg.message_id,
      `❌ Failed: ${err.message}`);
  }
}

module.exports = callbackHandler;
