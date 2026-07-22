const config = require('../config');
const logger = require('../logger');

class Queue {
  constructor() {
    this.queue = [];
    this.processing = new Set();
    this.maxConcurrent = config.download.maxConcurrent;
    this.handlers = new Map();
  }

  register(type, handler) {
    this.handlers.set(type, handler);
  }

  add(job) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const entry = { id, ...job, status: 'queued', createdAt: Date.now() };
    this.queue.push(entry);
    logger.info(`Job queued: ${id} (${job.type})`);
    this.processNext();
    return id;
  }

  async processNext() {
    if (this.processing.size >= this.maxConcurrent) return;
    const job = this.queue.find(j => j.status === 'queued');
    if (!job) return;

    job.status = 'processing';
    this.processing.add(job.id);
    this.queue = this.queue.filter(j => j.id !== job.id);
    logger.info(`Job processing: ${job.id}`);

    try {
      const handler = this.handlers.get(job.type);
      if (!handler) throw new Error(`No handler for job type: ${job.type}`);
      await handler(job);
      logger.info(`Job completed: ${job.id}`);
    } catch (err) {
      logger.error(`Job failed: ${job.id} - ${err.message}`);
      if (job.onError) job.onError(err);
    } finally {
      this.processing.delete(job.id);
      this.processNext();
    }
  }

  getStatus() {
    return {
      queued: this.queue.filter(j => j.status === 'queued').length,
      processing: this.processing.size,
      maxConcurrent: this.maxConcurrent,
    };
  }

  getLength() {
    return this.queue.filter(j => j.status === 'queued').length;
  }
}

module.exports = new Queue();
