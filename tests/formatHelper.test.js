const { describe, it } = require('mocha');
const assert = require('assert');
const { formatBytes, formatDuration, escapeMarkdown } = require('../src/utils/formatHelper');

describe('Format Helper', () => {
  describe('formatBytes', () => {
    it('should format 0 bytes', () => {
      assert.strictEqual(formatBytes(0), '0 B');
    });

    it('should format KB', () => {
      assert.strictEqual(formatBytes(1024), '1.0 KB');
    });

    it('should format MB', () => {
      assert.strictEqual(formatBytes(1048576), '1.0 MB');
    });

    it('should format GB', () => {
      const result = formatBytes(1073741824);
      assert.ok(result.includes('GB'));
    });
  });

  describe('formatDuration', () => {
    it('should format seconds only', () => {
      assert.strictEqual(formatDuration(65), '1:05');
    });

    it('should format hours', () => {
      assert.strictEqual(formatDuration(3661), '1:01:01');
    });

    it('should return Unknown for null', () => {
      assert.strictEqual(formatDuration(null), 'Unknown');
    });
  });

  describe('escapeMarkdown', () => {
    it('should escape underscores', () => {
      assert.strictEqual(escapeMarkdown('hello_world'), 'hello\\_world');
    });

    it('should escape asterisks', () => {
      assert.strictEqual(escapeMarkdown('hello *world*'), 'hello \\*world\\*');
    });

    it('should return empty string for null', () => {
      assert.strictEqual(escapeMarkdown(null), '');
    });
  });
});
