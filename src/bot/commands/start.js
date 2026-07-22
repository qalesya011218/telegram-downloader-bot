const { escapeMarkdown } = require('../../utils/formatHelper');

function startCommand(ctx) {
  const name = ctx.from.first_name || 'User';
  const msg = `*Welcome, ${escapeMarkdown(name)}!* 🎉

I can download media from:
• YouTube
• TikTok
• Facebook
• Threads

Just send me a link and I'll show you the options!

_Commands:_
/start — Show this message
/help — How to use
/stats — Your download stats`;
  ctx.reply(msg, { parse_mode: 'Markdown' });
}

module.exports = startCommand;
