export const THEMES = {
  rosegold: {
    id: 'rosegold',
    name: 'Rose Gold Midnight',
    accent: '#f4a8b8',
    accentStrong: '#ff7b9c',
    gold: '#f5d08a',
    bgHex: 0x090612,
    fogHex: 0x0b0716,
    heartColor: 0xff5c8a,
    heartEmissive: 0x6b1033,
    ringColor: 0xf4c983,
    particleA: 0xff8fab,
    particleB: 0xf7d794,
    particleC: 0xc8a2ff,
    cssClass: 'theme-rosegold'
  },
  sapphire: {
    id: 'sapphire',
    name: 'Starlight Sapphire',
    accent: '#8ecae6',
    accentStrong: '#56cfe1',
    gold: '#e0e7ff',
    bgHex: 0x040917,
    fogHex: 0x060d20,
    heartColor: 0x4ea8de,
    heartEmissive: 0x10316b,
    ringColor: 0xd8e2ff,
    particleA: 0x72efdd,
    particleB: 0x90e0ef,
    particleC: 0xbdb2ff,
    cssClass: 'theme-sapphire'
  },
  ember: {
    id: 'ember',
    name: 'Golden Hour Ember',
    accent: '#ffb770',
    accentStrong: '#ff8c42',
    gold: '#ffe194',
    bgHex: 0x120806,
    fogHex: 0x170b08,
    heartColor: 0xff7b54,
    heartEmissive: 0x6e1f0d,
    ringColor: 0xffd166,
    particleA: 0xffb26b,
    particleB: 0xffe699,
    particleC: 0xff7b54,
    cssClass: 'theme-ember'
  },
  kyoto: {
    id: 'kyoto',
    name: 'Kyoto Lantern River',
    accent: '#ffadc6',
    accentStrong: '#ff6b9d',
    gold: '#ffd699',
    bgHex: 0x100714,
    fogHex: 0x160a1b,
    heartColor: 0xff7aa2,
    heartEmissive: 0x6e1338,
    ringColor: 0xffcf87,
    particleA: 0xffb7c5,
    particleB: 0xffe0a8,
    particleC: 0xff8fab,
    cssClass: 'theme-kyoto',
    worldEffect: 'kyoto'
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora Sanctuary',
    accent: '#72efdd',
    accentStrong: '#48bfe3',
    gold: '#c8f7ff',
    bgHex: 0x030c14,
    fogHex: 0x05121d,
    heartColor: 0x56cfe1,
    heartEmissive: 0x0e4459,
    ringColor: 0xb8f2e6,
    particleA: 0x64dfdf,
    particleB: 0x80ffdb,
    particleC: 0x7400b8,
    cssClass: 'theme-aurora',
    worldEffect: 'aurora'
  },
  daylight: {
    id: 'daylight',
    name: 'Morning Sky',
    isLight: true,
    accent: '#e05780',
    accentStrong: '#d94873',
    gold: '#c2812e',
    bgHex: 0x9cd8ff,
    fogHex: 0xdff1ff,
    heartColor: 0xf45b84,
    heartEmissive: 0x7a1838,
    ringColor: 0xe6b566,
    particleA: 0xfff5d6,
    particleB: 0xffd1dc,
    particleC: 0xffffff,
    cssClass: 'theme-daylight',
    worldEffect: 'daylight'
  }
};

export const CENTERPIECES = {
  heart: { id: 'heart', name: 'Crystal Heart', pro: false },
  rose: { id: 'rose', name: 'Enchanted Rose Dome', pro: true },
  rings: { id: 'rings', name: 'Infinity Rings', pro: true },
  ringbox: { id: 'ringbox', name: 'Velvet Ring Box', pro: true },
  locket: { id: 'locket', name: 'Diamond Locket', pro: true },
  planets: { id: 'planets', name: 'Twin Planets', pro: true }
};

export const FREE_CHAPTER_LIMIT = 2;

export const DEFAULT_CONFIG = {
  isPro: false,
  lang: 'en',
  coupleNames: 'Elena & Julian',
  anniversaryTitle: 'Happy Anniversary',
  startDate: '2022-06-14',
  theme: 'rosegold',
  centerpiece: 'heart',
  musicMood: 'musicbox',
  passcodePrompt: 'Where did we meet for our first coffee?',
  passcodeAnswer: '',
  voiceNoteData: null,
  voiceNoteDuration: 0,
  capsuleUnlockDate: '2027-06-14',
  capsuleMessage:
    'If you are reading this, we just completed another unforgettable orbit around the sun together. Thank you for still being my favorite place in the universe.',
  wishes: [
    { text: 'Watch the northern lights together one winter night', date: 'Today' },
    { text: 'Build a cozy home filled with morning coffee & laughter', date: 'Today' }
  ],
  couponTitle: '1 Romantic Candlelight Dinner & Unlimited Hugs',
  couponNote: 'Redeemable anytime — no expiration date, forever valid.',
  quiz: [
    {
      q: 'What makes our ordinary days feel extraordinary?',
      options: ['Late-night talks & laughter', 'Spontaneous coffee dates', 'Just being side by side'],
      answerIndex: 2
    },
    {
      q: 'Where should our next dream adventure take us?',
      options: ['Stargazing in the mountains', 'Kyoto during cherry blossoms', 'A coastal sunset road trip'],
      answerIndex: 1
    },
    {
      q: 'How long do I want to keep making memories with you?',
      options: ['For a hundred seasons', 'Every orbit around the sun', 'Forever & beyond'],
      answerIndex: 2
    }
  ],
  letterGreeting: 'My Dearest,',
  letterBody:
    'Every orbit around the sun with you feels like discovering a brand new constellation. Thank you for the quiet Sunday mornings, the spontaneous detours, the laughter that makes time stand still, and the warmth you bring into every room.\n\nHere is to every memory we have already woven together—and to all the galaxies still waiting ahead of us.',
  letterSignoff: 'Forever yours,\nAlways & Beyond',
  memories: [
    {
      id: 'm1',
      title: 'The First Spark',
      date: 'June 14, 2022',
      note: 'Coffee turned into sunset, sunset turned into midnight, and neither of us wanted the evening to end.',
      palette: ['#2b133d', '#8c2d5e', '#f4a8b8'],
      motif: 'spark',
      imageData: null
    },
    {
      id: 'm2',
      title: 'Midnight Stargazing',
      date: 'November 3, 2022',
      note: 'Two blankets on the hillside, counting shooting stars and making quiet promises under a crystal sky.',
      palette: ['#0a1636', '#214578', '#a8d8ff'],
      motif: 'stars',
      imageData: null
    },
    {
      id: 'm3',
      title: 'Coastal Road Trip',
      date: 'April 19, 2023',
      note: 'Windows down, salt air, our favorite playlist on repeat, and golden light stretching across the ocean.',
      palette: ['#2c1630', '#b84a55', '#ffd285'],
      motif: 'horizon',
      imageData: null
    },
    {
      id: 'm4',
      title: 'Autumn in the City',
      date: 'October 28, 2023',
      note: 'Amber leaves falling like confetti as we wandered hand-in-hand through tiny bookshops and warm cafes.',
      palette: ['#2b140d', '#9e4226', '#f7be72'],
      motif: 'lanterns',
      imageData: null
    },
    {
      id: 'm5',
      title: 'Our Little Sanctuary',
      date: 'August 9, 2024',
      note: 'Unpacking boxes, dancing in the kitchen with fairy lights strung across the ceiling—home became wherever you are.',
      palette: ['#1a1033', '#5c2d73', '#f5c2e7'],
      motif: 'rings',
      imageData: null
    },
    {
      id: 'm6',
      title: 'Forever Ahead',
      date: 'Today & Always',
      note: 'Every chapter with you is my favorite one yet. Here is to our next thousand adventures together.',
      palette: ['#1d0c24', '#7a1f4b', '#ffe0a3'],
      motif: 'infinity',
      imageData: null
    }
  ]
};

const STORAGE_KEY = 'celestial_keepsake_anniversary_v1';

export function loadConfig() {
  // 1. Check URL hash for shared config (#gift= full or #g= compact QR payload)
  try {
    if (window.location.hash && window.location.hash.startsWith('#gift=')) {
      const encoded = window.location.hash.slice(6);
      const json = decodeURIComponent(escape(atob(encoded)));
      return mergeWithDefault(JSON.parse(json));
    }
    if (window.location.hash && window.location.hash.startsWith('#g=')) {
      const encoded = window.location.hash.slice(3);
      const json = decodeURIComponent(escape(atob(encoded)));
      const c = JSON.parse(json);
      return mergeWithDefault({
        lang: c.l || 'en',
        coupleNames: c.n,
        anniversaryTitle: c.t,
        startDate: c.d,
        theme: c.th,
        centerpiece: c.cp || 'heart',
        passcodePrompt: c.pp || '',
        passcodeAnswer: c.pa || '',
        capsuleUnlockDate: c.cd || DEFAULT_CONFIG.capsuleUnlockDate,
        capsuleMessage: c.cm || DEFAULT_CONFIG.capsuleMessage,
        letterGreeting: c.lg,
        letterBody: c.lb,
        letterSignoff: c.ls
      });
    }
  } catch {
    // Fallback gracefully if hash is malformed
  }

  // 2. Check localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return mergeWithDefault(JSON.parse(saved));
    }
  } catch {
    // Ignore storage errors
  }

  return structuredClone(DEFAULT_CONFIG);
}

export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Storage quota exceeded (e.g., very large photos) — keep running in memory
  }
}

export function resetConfig() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (window.location.hash.startsWith('#gift=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  } catch {
    // Ignore
  }
  return structuredClone(DEFAULT_CONFIG);
}

export function buildShareUrl(config) {
  // Strip large base64 photos/audio from URL to keep link compact and scannable in QR codes
  const shareable = {
    lang: config.lang || 'en',
    coupleNames: config.coupleNames,
    anniversaryTitle: config.anniversaryTitle,
    startDate: config.startDate,
    theme: config.theme,
    centerpiece: config.centerpiece || 'heart',
    passcodePrompt: config.passcodePrompt || '',
    passcodeAnswer: config.passcodeAnswer || '',
    capsuleUnlockDate: config.capsuleUnlockDate || '',
    capsuleMessage: config.capsuleMessage || '',
    letterGreeting: config.letterGreeting,
    letterBody: config.letterBody,
    letterSignoff: config.letterSignoff,
    memories: config.memories.map((m) => ({
      id: m.id,
      title: m.title,
      date: m.date,
      note: m.note,
      palette: m.palette,
      motif: m.motif,
      imageData: null
    }))
  };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(shareable))));
  const base = window.location.origin + window.location.pathname;
  return `${base}#gift=${encoded}`;
}

/**
 * Compact URL specifically sized for fast, reliable phone-camera QR scanning.
 */
export function buildCompactQrUrl(config) {
  const compact = {
    l: config.lang || 'en',
    n: config.coupleNames,
    t: config.anniversaryTitle,
    d: config.startDate,
    th: config.theme,
    cp: config.centerpiece || 'heart'
  };
  if (config.passcodeAnswer && config.passcodeAnswer.trim()) {
    compact.pp = config.passcodePrompt || '';
    compact.pa = config.passcodeAnswer.trim();
  }
  if (config.letterGreeting !== DEFAULT_CONFIG.letterGreeting) compact.lg = config.letterGreeting;
  if (config.letterBody !== DEFAULT_CONFIG.letterBody) {
    compact.lb = config.letterBody.slice(0, 320);
  }
  if (config.letterSignoff !== DEFAULT_CONFIG.letterSignoff) compact.ls = config.letterSignoff;

  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
  const base =
    window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost'
      ? 'https://haothien9x98.github.io/ATG-Gift/'
      : window.location.origin + window.location.pathname;
  return `${base}#g=${encoded}`;
}

function mergeWithDefault(partial) {
  const base = structuredClone(DEFAULT_CONFIG);
  if (!partial || typeof partial !== 'object') return base;
  return {
    ...base,
    ...partial,
    theme: THEMES[partial.theme] ? partial.theme : base.theme,
    centerpiece: CENTERPIECES[partial.centerpiece] ? partial.centerpiece : base.centerpiece,
    memories:
      Array.isArray(partial.memories) && partial.memories.length > 0
        ? partial.memories.map((m, i) => ({
            ...base.memories[i % base.memories.length],
            ...m
          }))
        : base.memories
  };
}
