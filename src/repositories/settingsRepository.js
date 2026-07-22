const { getDatabase } = require('../database');

const settingsRepository = {
  get(userId) {
    const db = getDatabase();
    let settings = db.prepare('SELECT * FROM settings WHERE user_id = ?').get(userId);
    if (!settings) {
      db.prepare('INSERT INTO settings (user_id) VALUES (?)').run(userId);
      settings = db.prepare('SELECT * FROM settings WHERE user_id = ?').get(userId);
    }
    return settings;
  },

  update(userId, data) {
    const db = getDatabase();
    const sets = [];
    const params = [];
    if (data.language) { sets.push('language = ?'); params.push(data.language); }
    if (data.defaultFormat) { sets.push('default_format = ?'); params.push(data.defaultFormat); }
    if (data.defaultQuality) { sets.push('default_quality = ?'); params.push(data.defaultQuality); }
    if (sets.length === 0) return;
    params.push(userId);
    db.prepare(`UPDATE settings SET ${sets.join(', ')} WHERE user_id = ?`).run(...params);
  },
};

module.exports = settingsRepository;
