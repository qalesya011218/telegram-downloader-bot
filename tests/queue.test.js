const { describe, it, beforeEach } = require('mocha');
const assert = require('assert');

// Override config for testing
const config = require('../src/config');
config.download.maxConcurrent = 2;

const queue = require('../src/queue');

describe('Queue', () => {
  beforeEach(() => {
    // Reset queue internals
    queue.queue = [];
    queue.processing = new Set();
    queue.handlers = new Map();
  });

  it('should add jobs to queue', () => {
    queue.register('test', async () => {});
    const id = queue.add({ type: 'test', data: 'hello' });
    assert.ok(id);
  });

  it('should report queue status', () => {
    queue.register('test', async () => {});
    queue.add({ type: 'test' });

    const status = queue.getStatus();
    assert.strictEqual(typeof status.queued, 'number');
    assert.strictEqual(typeof status.processing, 'number');
    assert.strictEqual(status.maxConcurrent, 2);
  });

  it('should process jobs sequentially when at max capacity', (done) => {
    let processedCount = 0;
    const longHandler = async () => {
      processedCount++;
      await new Promise(r => setTimeout(r, 100));
    };

    queue.register('long', longHandler);
    queue.add({ type: 'long' });
    queue.add({ type: 'long' });
    queue.add({ type: 'long' });

    setTimeout(() => {
      assert.strictEqual(processedCount, 3);
      done();
    }, 500);
  });
});
