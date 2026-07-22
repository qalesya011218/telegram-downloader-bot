const { describe, it, beforeEach } = require('mocha');
const assert = require('assert');

// Minimal rate limiter test — override config
const config = require('../src/config');
config.rateLimit.max = 3;
config.rateLimit.windowMs = 60000;

const { isRateLimited, getRateLimitStatus, resetRateLimit } = require('../src/utils/rateLimiter');

describe('Rate Limiter', () => {
  const userId = 12345;

  beforeEach(() => {
    resetRateLimit(userId);
  });

  it('should allow requests within limit', () => {
    assert.strictEqual(isRateLimited(userId), false);
    assert.strictEqual(isRateLimited(userId), false);
    assert.strictEqual(isRateLimited(userId), false);
  });

  it('should block requests exceeding limit', () => {
    isRateLimited(userId);
    isRateLimited(userId);
    isRateLimited(userId);
    assert.strictEqual(isRateLimited(userId), true);
  });

  it('should report remaining count', () => {
    isRateLimited(userId);
    const status = getRateLimitStatus(userId);
    assert.strictEqual(status.limited, false);
    assert.strictEqual(status.remaining, 2);
  });

  it('should handle multiple users independently', () => {
    const userA = 111;
    const userB = 222;

    assert.strictEqual(isRateLimited(userA), false);
    assert.strictEqual(isRateLimited(userA), false);
    assert.strictEqual(isRateLimited(userB), false);

    assert.strictEqual(isRateLimited(userA), false);
    assert.strictEqual(isRateLimited(userA), true);
    assert.strictEqual(isRateLimited(userB), false);
  });
});
