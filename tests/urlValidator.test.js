const { describe, it } = require('mocha');
const assert = require('assert');
const { validateUrl, detectPlatform } = require('../src/utils/urlValidator');

describe('URL Validator', () => {

  describe('YouTube', () => {
    it('should detect youtube.com/watch', () => {
      const result = validateUrl('https://youtube.com/watch?v=dQw4w9WgXcQ');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'youtube');
    });

    it('should detect youtu.be', () => {
      const result = validateUrl('https://youtu.be/dQw4w9WgXcQ');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'youtube');
    });

    it('should detect youtube shorts', () => {
      const result = validateUrl('https://youtube.com/shorts/dQw4w9WgXcQ');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'youtube');
    });
  });

  describe('TikTok', () => {
    it('should detect tiktok.com video', () => {
      const result = validateUrl('https://tiktok.com/@user/video/123456789');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'tiktok');
    });

    it('should detect vm.tiktok.com', () => {
      const result = validateUrl('https://vm.tiktok.com/abcdef');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'tiktok');
    });
  });

  describe('Facebook', () => {
    it('should detect facebook.com/watch', () => {
      const result = validateUrl('https://facebook.com/watch/?v=123456789');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'facebook');
    });

    it('should detect fb.watch', () => {
      const result = validateUrl('https://fb.watch/abcdef');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'facebook');
    });
  });

  describe('Threads', () => {
    it('should detect threads.net post', () => {
      const result = validateUrl('https://threads.net/@user/post/abcdef123');
      assert.strictEqual(result.valid, true);
      assert.strictEqual(result.platform, 'threads');
    });
  });

  describe('Invalid URLs', () => {
    it('should reject empty input', () => {
      const result = validateUrl('');
      assert.strictEqual(result.valid, false);
    });

    it('should reject unsupported platform', () => {
      const result = validateUrl('https://instagram.com/p/abc123');
      assert.strictEqual(result.valid, false);
    });

    it('should reject null', () => {
      const result = validateUrl(null);
      assert.strictEqual(result.valid, false);
    });
  });
});
