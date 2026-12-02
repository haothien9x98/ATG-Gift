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
  }
};

export const FREE_CHAPTER_LIMIT = 2;

export const DEFAULT_CONFIG = {
  isPro: false,
  coupleNames: 'Elena & Julian',
  anniversaryTitle: 'Happy Anniversary',
  startDate: '2022-06-14',
  theme: 'rosegold',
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
  // 1. Check URL hash for shared config
  try {
    if (window.location.hash && window.location.hash.startsWith('#gift=')) {
      const encoded = window.location.hash.slice(6);
      const json = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(json);
      return mergeWithDefault(parsed);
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
  // Strip base64 photos from URL to keep link compact and shareable
  const shareable = {
    coupleNames: config.coupleNames,
    anniversaryTitle: config.anniversaryTitle,
    startDate: config.startDate,
    theme: config.theme,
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

function mergeWithDefault(partial) {
  const base = structuredClone(DEFAULT_CONFIG);
  if (!partial || typeof partial !== 'object') return base;
  return {
    ...base,
    ...partial,
    theme: THEMES[partial.theme] ? partial.theme : base.theme,
    memories:
      Array.isArray(partial.memories) && partial.memories.length > 0
        ? partial.memories.map((m, i) => ({
            ...base.memories[i % base.memories.length],
            ...m
          }))
        : base.memories
  };
}
