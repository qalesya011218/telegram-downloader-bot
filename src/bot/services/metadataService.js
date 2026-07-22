const downloader = require('../../downloader');
const cache = require('../../cache');
const logger = require('../../logger');

async function getMetadata(url, platform) {
  const cached = cache.get(url);
  if (cached) {
    return {
      title: cached.title,
      duration: cached.duration,
      thumbnail: cached.thumbnail_url,
      url: cached.url,
      platform: cached.platform,
      fromCache: true,
    };
  }

  logger.info(`Fetching metadata for ${url}`);
  const meta = await downloader.extractMetadata(url);

  const result = {
    title: meta.title,
    duration: meta.duration,
    thumbnail: meta.thumbnail,
    url: meta.url,
    platform: platform,
    formats: meta.formats,
    fromCache: false,
  };

  cache.set({
    url: meta.url,
    platform,
    title: meta.title,
    duration: String(meta.duration),
    thumbnailUrl: meta.thumbnail,
  });

  return result;
}

function getVideoFormats(formats) {
  const seen = new Set();
  const qualityMap = {
    144: { label: '144p', height: 144 },
    240: { label: '240p', height: 240 },
    360: { label: '360p', height: 360 },
    480: { label: '480p', height: 480 },
    720: { label: '720p', height: 720 },
    1080: { label: '1080p', height: 1080 },
  };

  const result = [];
  for (const f of formats) {
    if (f.vcodec && f.vcodec !== 'none' && f.height) {
      let height = f.height;
      if (height > 1080) height = 1080;
      for (const [h, q] of Object.entries(qualityMap)) {
        if (height >= parseInt(h) && !seen.has(q.label)) {
          const existing = result.find(r => r.label === q.label);
          const size = f.filesize || 0;
          if (!existing || size > (existing.fileSize || 0)) {
            if (!existing) {
              result.push({ formatId: f.formatId, label: q.label, height: q.height, fileSize: size });
              seen.add(q.label);
            } else {
              existing.formatId = f.formatId;
              existing.fileSize = size;
            }
          }
        }
      }
    }
  }

  result.sort((a, b) => a.height - b.height);
  result.push({ formatId: 'bestvideo+bestaudio', label: 'Best', height: 9999, fileSize: 0 });
  return result;
}

function getAudioFormats(formats) {
  const seen = new Set();
  const result = [];

  for (const f of formats) {
    if ((!f.vcodec || f.vcodec === 'none') && f.acodec && f.acodec !== 'none' && f.abr) {
      const abr = Math.round(f.abr);
      if (abr >= 32 && !seen.has(abr)) {
        seen.add(abr);
        result.push({ formatId: f.formatId, label: `${abr} kbps`, abr, fileSize: f.filesize || 0 });
      }
    }
  }

  result.sort((a, b) => a.abr - b.abr);
  result.unshift({ formatId: 'bestaudio/best', label: 'Best Audio', abr: 999, fileSize: 0 });

  const bitrateMap = [
    { label: '128 kbps', min: 96, max: 160 },
    { label: '192 kbps', min: 161, max: 224 },
    { label: '320 kbps', min: 256, max: 999 },
  ];

  for (const br of bitrateMap) {
    const match = result.find(r => r.abr >= br.min && r.abr <= br.max);
    if (!match && !seen.has(br.min)) {
      result.push({ formatId: 'bestaudio/best', label: br.label, abr: br.min, fileSize: 0 });
    }
  }

  return result;
}

module.exports = { getMetadata, getVideoFormats, getAudioFormats };
