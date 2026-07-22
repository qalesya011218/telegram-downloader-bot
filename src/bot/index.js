const { Bot, session } = require('grammy');
const config = require('../config');
const logger = require('../logger');
const queue = require('../queue');
const { processDownload } = require('./services/downloadService');
const startCommand = require('./commands/start');
const helpCommand = require('./commands/help');
const statsCommand = require('./commands/stats');
const adminCommand = require('./commands/admin');
const messageHandler = require('./handlers/messageHandler');
const callbackHandler = require('./handlers/callbackHandler');
const adminRepository = require('../repositories/adminRepository');

function createBot() {
  if (!config.bot.token) {
    logger.error('BOT_TOKEN is required. Set it in .env file');
    process.exit(1);
  }

  const bot = new Bot(config.bot.token);

  bot.use(session({ initial: () => ({}) }));

  bot.command('start', startCommand);
  bot.command('help', helpCommand);
  bot.command('stats', async (ctx) => statsCommand(ctx));
  bot.command('admin', async (ctx) => adminCommand(ctx));

  bot.on('message:text', async (ctx) => {
    try {
      await messageHandler(ctx);
    } catch (err) {
      logger.error(`Message handler error: ${err.message}`);
      await ctx.reply('❌ An error occurred. Please try again later.').catch(() => {});
    }
  });

  bot.on('callback_query:data', async (ctx) => {
    try {
      await callbackHandler(ctx);
    } catch (err) {
      logger.error(`Callback handler error: ${err.message}`);
      await ctx.answerCallbackQuery({ text: 'Error processing request', show_alert: true });
    }
  });

  queue.register('download', async (job) => {
    await processDownload(job, bot);
  });

  bot.catch((err) => {
    logger.error(`Bot error: ${err.message}`);
  });

  return bot;
}

async function startBot() {
  const bot = createBot();

  if (config.bot.webhookUrl) {
    await bot.api.setWebhook(config.bot.webhookUrl);
    logger.info(`Webhook set to: ${config.bot.webhookUrl}`);
    bot.start({ webhook: { port: config.bot.port } });
    logger.info(`Bot running on webhook port ${config.bot.port}`);
  } else {
    await bot.api.deleteWebhook();
    bot.start({ polling: true });
    logger.info('Bot started with polling');
  }

  for (const adminId of config.admin.ids) {
    try {
      await bot.api.sendMessage(adminId, '🤖 Bot started successfully!');
      adminRepository.add(adminId, 'superadmin');
    } catch (_) {}
  }

  return bot;
}

module.exports = { createBot, startBot };
