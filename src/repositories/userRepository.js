const { getDatabase } = require('../database');

const userRepository = {
  findOrCreate(telegramId, username, firstName, lastName) {
    const db = getDatabase();
    let user = db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(telegramId);
    if (!user) {
      const info = db.prepare(
        'INSERT INTO users (telegram_id, username, first_name, last_name) VALUES (?, ?, ?, ?)',
      ).run(telegramId, username, firstName, lastName);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    } else {
      db.prepare(
        'UPDATE users SET username = ?, first_name = ?, last_name = ?, updated_at = CURRENT_TIMESTAMP WHERE telegram_id = ?',
      ).run(username, firstName, lastName, telegramId);
    }
    return user;
  },

  findById(id) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  findByTelegramId(telegramId) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(telegramId);
  },

  getAllActive() {
    const db = getDatabase();
    return db.prepare('SELECT * FROM users WHERE is_active = 1').all();
  },

  getTotalCount() {
    const db = getDatabase();
    const row = db.prepare('SELECT COUNT(*) as count FROM users').get();
    return row.count;
  },
};

module.exports = userRepository;
