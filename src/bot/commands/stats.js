const userRepository = require('../../repositories/userRepository');
const downloadRepository = require('../../repositories/downloadRepository');
const { formatBytes } = require('../../utils/formatHelper');

async function statsCommand(ctx) {
  const user = userRepository.findByTelegramId(ctx.from.id);
  if (!user) {
    await ctx.reply('No stats available. Start by sending a URL!');
    return;
  }

  const totalDownloads = downloadRepository.getTotalCount();
  const todayDownloads = downloadRepository.getTodayCount();
  const totalUsers = userRepository.getTotalCount();
  const userDownloads = downloadRepository.findByUser(user.id, 100);
  const completedCount = userDownloads.filter(d => d.status === 'completed').length;
  const failedCount = userDownloads.filter(d => d.status === 'failed').length;

  const msg = `*📊 Download Statistics*

*Global:*
• Total users: ${totalUsers}
• Total downloads: ${totalDownloads}
• Today: ${todayDownloads}

*Your Stats:*
• Total: ${userDownloads.length}
• Completed: ${completedCount}
• Failed: ${failedCount}

_Keep sending URLs to download!_`;
  await ctx.reply(msg, { parse_mode: 'Markdown' });
}

module.exports = statsCommand;
