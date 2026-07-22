const { getDatabase } = require('../database');

const adminRepository = {
  isAdmin(telegramId) {
    const db = getDatabase();
    const admin = db.prepare('SELECT * FROM admins WHERE telegram_id = ?').get(telegramId);
    return !!admin;
  },

  add(telegramId, role = 'admin', addedBy = null) {
    const db = getDatabase();
    const existing = db.prepare('SELECT * FROM admins WHERE telegram_id = ?').get(telegramId);
    if (existing) return existing;
    const info = db.prepare(
      'INSERT INTO admins (telegram_id, role, added_by) VALUES (?, ?, ?)',
    ).run(telegramId, role, addedBy);
    return db.prepare('SELECT * FROM admins WHERE user_id = ?').get(info.lastInsertRowid);
  },

  remove(telegramId) {
    const db = getDatabase();
    db.prepare('DELETE FROM admins WHERE telegram_id = ?').run(telegramId);
  },

  getAll() {
    const db = getDatabase();
    return db.prepare('SELECT * FROM admins').all();
  },
};

module.exports = adminRepository;
