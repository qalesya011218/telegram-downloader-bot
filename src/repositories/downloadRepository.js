const { getDatabase } = require('../database');

const downloadRepository = {
  create(data) {
    const db = getDatabase();
    const info = db.prepare(`
      INSERT INTO downloads (user_id, url, platform, format_type, quality, title, message_id, chat_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(data.userId, data.url, data.platform, data.formatType, data.quality, data.title, data.messageId, data.chatId);
    return db.prepare('SELECT * FROM downloads WHERE id = ?').get(info.lastInsertRowid);
  },

  findById(id) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM downloads WHERE id = ?').get(id);
  },

  findByUser(userId, limit = 10) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM downloads WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').all(userId, limit);
  },

  updateStatus(id, status, extra = {}) {
    const db = getDatabase();
    const sets = ['status = ?'];
    const params = [status];
    if (extra.filePath) { sets.push('file_path = ?'); params.push(extra.filePath); }
    if (extra.fileSize) { sets.push('file_size = ?'); params.push(extra.fileSize); }
    if (extra.error) { sets.push('error = ?'); params.push(extra.error); }
    if (status === 'completed' || status === 'failed') {
      sets.push('completed_at = CURRENT_TIMESTAMP');
    }
    params.push(id);
    db.prepare(`UPDATE downloads SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  },

  getQueued() {
    const db = getDatabase();
    return db.prepare("SELECT * FROM downloads WHERE status = 'queued' ORDER BY created_at ASC").all();
  },

  getProcessing() {
    const db = getDatabase();
    return db.prepare("SELECT * FROM downloads WHERE status = 'processing'").all();
  },

  getTodayCount() {
    const db = getDatabase();
    const row = db.prepare(
      "SELECT COUNT(*) as count FROM downloads WHERE date(created_at) = date('now')",
    ).get();
    return row.count;
  },

  getTotalCount() {
    const db = getDatabase();
    const row = db.prepare('SELECT COUNT(*) as count FROM downloads').get();
    return row.count;
  },
};

module.exports = downloadRepository;
