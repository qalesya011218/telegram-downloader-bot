const PLATFORM_PATTERNS = [
  {
    name: 'youtube',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=[\w-]{11}/,
      /(?:https?:\/\/)?(?:www\.)?youtu\.be\/[\w-]{11}/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/[\w-]{11}/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/[\w-]{11}/,
    ],
  },
  {
    name: 'tiktok',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/,
      /(?:https?:\/\/)?vm\.tiktok\.com\/[\w]+/,
      /(?:https?:\/\/)?vt\.tiktok\.com\/[\w]+/,
    ],
  },
  {
    name: 'facebook',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?facebook\.com\/[\w.-]+\/videos\/[\w.-]+/,
      /(?:https?:\/\/)?(?:www\.)?fb\.watch\/[\w]+/,
      /(?:https?:\/\/)?(?:www\.)?facebook\.com\/watch\/?\?v=\d+/,
      /(?:https?:\/\/)?(?:www\.)?facebook\.com\/reel\/[\w.-]+/,
    ],
  },
  {
    name: 'threads',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?threads\.net\/@[\w.-]+\/post\/[\w-]+/,
    ],
  },
];

function detectPlatform(url) {
  for (const platform of PLATFORM_PATTERNS) {
    for (const pattern of platform.patterns) {
      if (pattern.test(url)) {
        return platform.name;
      }
    }
  }
  return null;
}

function validateUrl(url) {
  if (!url || typeof url !== 'string') return { valid: false, reason: 'URL tidak valid' };
  const trimmed = url.trim();
  const platform = detectPlatform(trimmed);
  if (!platform) return { valid: false, reason: 'URL tidak didukung. Gunakan YouTube, TikTok, Facebook, atau Threads.' };
  return { valid: true, platform, url: trimmed };
}

module.exports = { validateUrl, detectPlatform, PLATFORM_PATTERNS };
