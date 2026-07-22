const cacheRepository = require('../repositories/cacheRepository');
const config = require('../config');
const logger = require('../logger');

const cache = {
  get(url) {
    const entry = cacheRepository.get(url);
    if (entry) {
      logger.info(`Cache hit: ${url}`);
      return entry;
    }
    logger.info(`Cache miss: ${url}`);
    return null;
  },

  set(data) {
    cacheRepository.set({ ...data, ttlHours: config.cache.ttlHours });
    logger.info(`Cache set: ${data.url}`);
  },

  clear() {
    cacheRepository.clear();
    logger.info('Cache cleared');
  },

  cleanExpired() {
    const deleted = cacheRepository.deleteExpired();
    if (deleted > 0) logger.info(`Cleaned ${deleted} expired cache entries`);
    return deleted;
  },
};

module.exports = cache;
