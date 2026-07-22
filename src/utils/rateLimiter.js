const config = require('../config');

const userTimestamps = new Map();

function isRateLimited(userId) {
  const now = Date.now();
  const userData = userTimestamps.get(userId) || { count: 0, windowStart: now };

  if (now - userData.windowStart > config.rateLimit.windowMs) {
    userData.count = 0;
    userData.windowStart = now;
  }

  userData.count++;
  userTimestamps.set(userId, userData);

  return userData.count > config.rateLimit.max;
}

function getRateLimitStatus(userId) {
  const now = Date.now();
  const userData = userTimestamps.get(userId) || { count: 0, windowStart: now };
  if (now - userData.windowStart > config.rateLimit.windowMs) {
    return { limited: false, remaining: config.rateLimit.max, resetIn: 0 };
  }
  const remaining = Math.max(0, config.rateLimit.max - userData.count);
  const resetIn = config.rateLimit.windowMs - (now - userData.windowStart);
  return { limited: userData.count > config.rateLimit.max, remaining, resetIn };
}

function resetRateLimit(userId) {
  userTimestamps.delete(userId);
}

module.exports = { isRateLimited, getRateLimitStatus, resetRateLimit };
