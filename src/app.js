require('dotenv').config();
const logger = require('./logger');
const { startBot } = require('./bot');
const { closeDatabase } = require('./database');
const cache = require('./cache');

process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled rejection: ${err.message}`, { stack: err.stack });
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught exception: ${err.message}`, { stack: err.stack });
  setTimeout(() => process.exit(1), 1000);
});

process.on('SIGINT', async () => {
  logger.info('Shutting down...');
  cache.cleanExpired();
  closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down...');
  closeDatabase();
  process.exit(0);
});

async function main() {
  logger.info('Starting Telegram Downloader Bot...');
  logger.info(`Node version: ${process.version}`);
  logger.info(`Platform: ${process.platform}`);

  cache.cleanExpired();

  try {
    const bot = await startBot();
    logger.info('Bot is ready!');
  } catch (err) {
    logger.error(`Failed to start bot: ${err.message}`);
    process.exit(1);
  }
}

main();
