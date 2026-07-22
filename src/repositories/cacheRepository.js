const { getDatabase } = require('../database');
const crypto = require('crypto');

const cacheRepository = {
  hashUrl(url) {
    return crypto.createHash('md5').update(url).digest('hex');
  },

  get(url) {
    const db = getDatabase();
    const hash = this.hashUrl(url);
    const entry = db.prepare(
      "SELECT * FROM cache WHERE url_hash = ? AND expires_at > datetime('now')",
    ).get(hash);
    return entry || null;
  },

  set(data) {
    const db = getDatabase();
    const hash = this.hashUrl(data.url);
    const expiresAt = new Date(Date.now() + (data.ttlHours || 24) * 60 * 60 * 1000)
      .toISOString().replace('T', ' ').split('.')[0];
    db.prepare(`
      INSERT OR REPLACE INTO cache (url_hash, url, platform, title, duration, thumbnail_url, file_path, file_size, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(hash, data.url, data.platform, data.title, data.duration, data.thumbnailUrl,
      data.filePath, data.fileSize, expiresAt);
  },

  deleteExpired() {
    const db = getDatabase();
    const info = db.prepare("DELETE FROM cache WHERE expires_at <= datetime('now')").run();
    return info.changes;
  },

  clear() {
    const db = getDatabase();
    db.prepare('DELETE FROM cache').run();
  },
};

module.exports = cacheRepository;
