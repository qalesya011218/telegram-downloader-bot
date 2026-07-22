const { getDatabase } = require('../database');

const statisticsRepository = {
  incrementDownloads(bytes = 0) {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const existing = db.prepare('SELECT * FROM statistics WHERE date = ?').get(today);
    if (existing) {
      db.prepare(
        'UPDATE statistics SET total_downloads = total_downloads + 1, total_bytes = total_bytes + ?, updated_at = CURRENT_TIMESTAMP WHERE date = ?',
      ).run(bytes, today);
    } else {
      db.prepare(
        'INSERT INTO statistics (date, total_downloads, total_bytes) VALUES (?, 1, ?)',
      ).run(today, bytes);
    }
  },

  incrementUsers() {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const existing = db.prepare('SELECT * FROM statistics WHERE date = ?').get(today);
    if (existing) {
      db.prepare(
        'UPDATE statistics SET total_users = total_users + 1, updated_at = CURRENT_TIMESTAMP WHERE date = ?',
      ).run(today);
    } else {
      db.prepare(
        'INSERT INTO statistics (date, total_users) VALUES (?, 1)',
      ).run(today);
    }
  },

  getToday() {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    return db.prepare('SELECT * FROM statistics WHERE date = ?').get(today) || { total_downloads: 0, total_users: 0, total_bytes: 0 };
  },

  getRange(days = 7) {
    const db = getDatabase();
    const since = new Date(Date.now() - days * 86400000).toISOString().split('T')[0];
    return db.prepare(
      'SELECT date, total_downloads, total_users FROM statistics WHERE date >= ? ORDER BY date ASC',
    ).all(since);
  },
};

module.exports = statisticsRepository;
