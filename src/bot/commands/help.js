const { escapeMarkdown } = require('../../utils/formatHelper');

function helpCommand(ctx) {
  const msg = `*How to Use This Bot* 🤖

1️⃣ Send any supported URL:
   • \`https://youtube.com/watch?v=...\`
   • \`https://tiktok.com/@user/video/...\`
   • \`https://facebook.com/watch/?v=...\`
   • \`https://threads.net/@user/post/...\`

2️⃣ Bot will show the media info

3️⃣ Choose format:
   • 🎥 MP4 — Select video quality
   • 🎵 MP3 — Select audio bitrate

4️⃣ Wait for download & upload

*Tips:*
• Max file size: 50 MB
• Processing time depends on file size
• Use /stats to check your download history
• Report issues to admin`;
  ctx.reply(msg, { parse_mode: 'Markdown' });
}

module.exports = helpCommand;
