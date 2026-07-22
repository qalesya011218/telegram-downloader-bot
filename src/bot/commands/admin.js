const adminRepository = require('../../repositories/adminRepository');
const userRepository = require('../../repositories/userRepository');
const downloadRepository = require('../../repositories/downloadRepository');
const statisticsRepository = require('../../repositories/statisticsRepository');
const queue = require('../../queue');
const cache = require('../../cache');
const { formatBytes } = require('../../utils/formatHelper');

function adminCommand(ctx) {
  const isAdmin = adminRepository.isAdmin(ctx.from.id);
  if (!isAdmin) {
    return ctx.reply('⛔ Unauthorized. You are not an admin.');
  }

  const args = ctx.message.text.split(' ');
  const sub = (args[1] || '').toLowerCase();

  switch (sub) {
    case 'stats':
      return adminStats(ctx);
    case 'users':
      return adminUsers(ctx);
    case 'queue':
      return adminQueue(ctx);
    case 'cache':
      return adminCache(ctx);
    default:
      return adminMenu(ctx);
  }
}

async function adminStats(ctx) {
  const totalUsers = userRepository.getTotalCount();
  const totalDownloads = downloadRepository.getTotalCount();
  const today = statisticsRepository.getToday();
  const queueStatus = queue.getStatus();
  const weekStats = statisticsRepository.getRange(7);

  const weeklyTotal = weekStats.reduce((s, d) => s + d.total_downloads, 0);

  const msg = `*🛠️ Admin Dashboard*

*System:*
• Total users: ${totalUsers}
• Total downloads: ${totalDownloads}
• Today downloads: ${today.total_downloads || 0}
• Today users: ${today.total_users || 0}
• Weekly downloads: ${weeklyTotal}

*Queue:*
• Queued: ${queueStatus.queued}
• Processing: ${queueStatus.processing}
• Max concurrent: ${queueStatus.maxConcurrent}`;

  await ctx.reply(msg, { parse_mode: 'Markdown' });
}

async function adminUsers(ctx) {
  const users = userRepository.getAllActive();
  const chunks = [];
  let chunk = '*Users:*\n';
  users.slice(0, 50).forEach((u, i) => {
    const line = `• ${u.first_name || 'Unknown'} (@${u.username || 'N/A'}) — ID: ${u.telegram_id}\n`;
    if ((chunk + line).length > 4000) {
      chunks.push(chunk);
      chunk = line;
    } else {
      chunk += line;
    }
  });
  chunks.push(chunk);
  for (const c of chunks) {
    await ctx.reply(c, { parse_mode: 'Markdown' });
  }
}

async function adminQueue(ctx) {
  const status = queue.getStatus();
  const msg = `*📥 Queue Status*
Queued: ${status.queued}
Processing: ${status.processing}
Max Concurrent: ${status.maxConcurrent}`;
  await ctx.reply(msg, { parse_mode: 'Markdown' });
}

async function adminCache(ctx) {
  cache.clear();
  await ctx.reply('🗑️ Cache cleared!');
}

async function adminMenu(ctx) {
  const msg = `*🛠️ Admin Commands*

/admin stats — System statistics
/admin users — List users
/admin queue — Queue status
/admin cache — Clear cache`;
  await ctx.reply(msg, { parse_mode: 'Markdown' });
}

module.exports = adminCommand;
