const PLATFORM_PATTERNS = [
  {
    name: 'youtube',
    patterns: [
      /(?:https?:\/\/)?(?:www\.|m\.|music\.)?youtube\.com\//,
      /(?:https?:\/\/)?youtu\.be\//,
    ],
  },
  {
    name: 'tiktok',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?tiktok\.com\//,
      /(?:https?:\/\/)?vm\.tiktok\.com\//,
      /(?:https?:\/\/)?vt\.tiktok\.com\//,
    ],
  },
  {
    name: 'facebook',
    patterns: [
      /(?:https?:\/\/)?(?:www\.|m\.|web\.)?facebook\.com\//,
      /(?:https?:\/\/)?(?:www\.)?fb\.watch\//,
      /(?:https?:\/\/)?(?:www\.)?fb\.com\//,
    ],
  },
  {
    name: 'threads',
    patterns: [
      /(?:https?:\/\/)?(?:www\.)?threads\.net\//,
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
