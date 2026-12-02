import './style.css';
import {
  THEMES,
  FREE_CHAPTER_LIMIT,
  loadConfig,
  saveConfig,
  resetConfig,
  buildShareUrl
} from './data/defaultData.js';
import { Soundscape } from './audio/soundscape.js';
import { AnniversaryScene } from './scene/AnniversaryScene.js';

let config = loadConfig();
let activeMemoryIndex = -1;
let isTourRunning = false;
let tourTimer = null;
let previewTimer = null;
let previewedTheme = null;
const soundscape = new Soundscape();

// DOM elements
const canvas = document.getElementById('scene-canvas');
const introOverlay = document.getElementById('intro-overlay');
const openKeepsakeBtn = document.getElementById('open-keepsake-btn');
const topHud = document.getElementById('top-hud');
const bottomDock = document.getElementById('bottom-dock');

const introTitle = document.getElementById('intro-title');
const introNames = document.getElementById('intro-names');
const hudTitle = document.getElementById('hud-title');
const hudNames = document.getElementById('hud-names');
const planBadgeBtn = document.getElementById('plan-badge-btn');

const cntYears = document.getElementById('cnt-years');
const cntDays = document.getElementById('cnt-days');
const cntHours = document.getElementById('cnt-hours');
const cntMins = document.getElementById('cnt-mins');
const cntSecs = document.getElementById('cnt-secs');

const memoryPanel = document.getElementById('memory-panel');
const memChapter = document.getElementById('mem-chapter');
const memUnlockedContent = document.getElementById('mem-unlocked-content');
const memLockedContent = document.getElementById('mem-locked-content');
const memLockedTitle = document.getElementById('mem-locked-title');
const memTitle = document.getElementById('mem-title');
const memDate = document.getElementById('mem-date');
const memNote = document.getElementById('mem-note');
const memIndexLabel = document.getElementById('mem-index-label');

const letterModal = document.getElementById('letter-modal');
const letterDateBadge = document.getElementById('letter-date-badge');
const letterGreetingDisplay = document.getElementById('letter-greeting-display');
const letterBodyDisplay = document.getElementById('letter-body-display');
const letterSignoffDisplay = document.getElementById('letter-signoff-display');

const studioBackdrop = document.getElementById('studio-backdrop');
const inputNames = document.getElementById('input-names');
const inputTitle = document.getElementById('input-title');
const inputDate = document.getElementById('input-date');
const inputLetterGreeting = document.getElementById('input-letter-greeting');
const inputLetterBody = document.getElementById('input-letter-body');
const inputLetterSignoff = document.getElementById('input-letter-signoff');
const memoriesEditorList = document.getElementById('memories-editor-list');

const upgradeModal = document.getElementById('upgrade-modal');
const upgradeContext = document.getElementById('upgrade-context');
const previewBanner = document.getElementById('preview-banner');
const previewBannerText = document.getElementById('preview-banner-text');

const qrModal = document.getElementById('qr-modal');
const qrCardTitle = document.getElementById('qr-card-title');
const qrCardSub = document.getElementById('qr-card-sub');
const qrUrlLabel = document.getElementById('qr-url-label');
const qrCanvas = document.getElementById('qr-canvas');

const btnMusic = document.getElementById('btn-music');
const musicLabel = document.getElementById('music-label');
const btnTour = document.getElementById('btn-reset-view');
const tourIcon = document.getElementById('tour-icon');
const tourLabel = document.getElementById('tour-label');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2800);
}

// Initialize 3D Scene
const scene = new AnniversaryScene(canvas, config, {
  onSelectMemory: (index) => {
    stopStoryTour();
    openMemoryPanel(index);
    soundscape.playMemoryChime();
  }
});

function isChapterLocked(index) {
  return !config.isPro && index >= FREE_CHAPTER_LIMIT;
}

function applyThemeClass(themeId) {
  Object.values(THEMES).forEach((t) => document.body.classList.remove(t.cssClass));
  const theme = THEMES[themeId] || THEMES.rosegold;
  document.body.classList.add(theme.cssClass);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', `#${theme.bgHex.toString(16).padStart(6, '0')}`);
  }
}

function applyConfigToUI() {
  applyThemeClass(config.theme);

  // Plan badge
  if (config.isPro) {
    planBadgeBtn.textContent = 'Eternal ✦';
    planBadgeBtn.classList.add('is-pro');
    planBadgeBtn.title = 'Eternal Keepsake active — click to switch back to Free Preview';
  } else {
    planBadgeBtn.textContent = 'Free Preview · Upgrade ✦';
    planBadgeBtn.classList.remove('is-pro');
    planBadgeBtn.title = 'Unlock Eternal Keepsake';
  }

  // Update Pro tags in theme chips
  document.querySelectorAll('[data-pro-tag]').forEach((tag) => {
    tag.textContent = config.isPro ? 'Unlocked' : '✦ Pro';
  });

  // Titles & names
  introTitle.textContent = config.anniversaryTitle;
  introNames.textContent = config.coupleNames;
  hudTitle.textContent = config.anniversaryTitle;
  hudNames.textContent = config.coupleNames;

  // Letter content
  letterDateBadge.textContent = `${config.anniversaryTitle.toUpperCase()} · ${config.coupleNames.toUpperCase()}`;
  letterGreetingDisplay.textContent = config.letterGreeting;
  letterBodyDisplay.textContent = config.letterBody;
  letterSignoffDisplay.textContent = config.letterSignoff;

  // Sync studio inputs
  inputNames.value = config.coupleNames;
  inputTitle.value = config.anniversaryTitle;
  inputDate.value = config.startDate;
  inputLetterGreeting.value = config.letterGreeting;
  inputLetterBody.value = config.letterBody;
  inputLetterSignoff.value = config.letterSignoff;

  document.querySelectorAll('.theme-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.theme === config.theme);
  });

  if (activeMemoryIndex >= 0 && config.memories[activeMemoryIndex]) {
    renderMemoryPanel(activeMemoryIndex);
  }
}

function updateCounter() {
  const start = new Date(`${config.startDate}T00:00:00`);
  const now = new Date();
  const diffMs = Math.max(0, now - start);

  const totalSec = Math.floor(diffMs / 1000);
  const secs = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mins = totalMin % 60;
  const totalHours = Math.floor(totalMin / 60);
  const hours = totalHours % 24;
  const totalDays = Math.floor(totalHours / 24);
  const years = Math.floor(totalDays / 365);
  const days = totalDays % 365;

  cntYears.textContent = String(years);
  cntDays.textContent = String(days);
  cntHours.textContent = String(hours).padStart(2, '0');
  cntMins.textContent = String(mins).padStart(2, '0');
  cntSecs.textContent = String(secs).padStart(2, '0');
}

function renderMemoryPanel(index) {
  const mem = config.memories[index];
  if (!mem) return;
  memChapter.textContent = `CHAPTER 0${index + 1}`;
  memIndexLabel.textContent = `${index + 1} / ${config.memories.length}`;

  if (isChapterLocked(index)) {
    memUnlockedContent.classList.add('hidden');
    memLockedContent.classList.remove('hidden');
    memLockedTitle.textContent = mem.title;
  } else {
    memLockedContent.classList.add('hidden');
    memUnlockedContent.classList.remove('hidden');
    memTitle.textContent = mem.title;
    memDate.textContent = mem.date;
    memNote.textContent = mem.note;
  }
}

function openMemoryPanel(index) {
  activeMemoryIndex = index;
  renderMemoryPanel(index);
  memoryPanel.classList.remove('hidden');
}

function closeMemoryPanel() {
  activeMemoryIndex = -1;
  memoryPanel.classList.add('hidden');
  scene.resetCamera();
}

function openUpgradeModal(contextMessage) {
  if (contextMessage) {
    upgradeContext.textContent = contextMessage;
  } else {
    upgradeContext.textContent =
      'You’ve felt the spark—unlock the full private universe crafted just for the two of you.';
  }
  upgradeModal.classList.remove('hidden');
}

function unlockEternalEdition() {
  config.isPro = true;
  if (previewedTheme) {
    config.theme = previewedTheme;
    clearTimeout(previewTimer);
    previewBanner.classList.add('hidden');
    previewedTheme = null;
  }
  saveConfig(config);
  applyConfigToUI();
  scene.applyTheme(config.theme);
  upgradeModal.classList.add('hidden');
  renderMemoriesEditor();

  // Celebratory unlock feedback
  soundscape.playRevealChord();
  scene.launchWish();
  setTimeout(() => scene.launchWish(), 350);
  showToast('✦ Eternal Keepsake Unlocked! All chapters, photos, themes & QR Card active.');
}

function startThemePreview(themeId) {
  const theme = THEMES[themeId];
  if (!theme) return;
  clearTimeout(previewTimer);
  previewedTheme = themeId;

  applyThemeClass(themeId);
  scene.applyTheme(themeId);
  studioBackdrop.classList.add('hidden');

  let remaining = 5;
  previewBannerText.textContent = `Previewing ${theme.name} (${remaining}s)`;
  previewBanner.classList.remove('hidden');

  const tick = () => {
    remaining -= 1;
    if (remaining <= 0) {
      previewBanner.classList.add('hidden');
      if (!config.isPro) {
        applyThemeClass(config.theme);
        scene.applyTheme(config.theme);
        previewedTheme = null;
        showToast('Returned to Rose Gold · Unlock Eternal Keepsake to keep all worlds');
      }
      return;
    }
    previewBannerText.textContent = `Previewing ${theme.name} (${remaining}s)`;
    previewTimer = setTimeout(tick, 1000);
  };
  previewTimer = setTimeout(tick, 1000);
}

// Cinematic 3D Story Tour (Pro Feature)
function startStoryTour() {
  if (!config.isPro) {
    openUpgradeModal(
      'Cinematic 3D Story Tour flies your partner automatically through every chapter with synchronized music and finale fireworks.'
    );
    return;
  }
  isTourRunning = true;
  btnTour.classList.add('active');
  tourIcon.textContent = '■';
  tourLabel.textContent = 'Stop';
  if (!soundscape.isPlaying) {
    soundscape.startAmbient();
    btnMusic.classList.add('active');
    musicLabel.textContent = 'Music';
  }

  let step = 0;
  const advance = () => {
    if (!isTourRunning) return;
    if (step >= config.memories.length) {
      stopStoryTour();
      closeMemoryPanel();
      scene.launchWish();
      setTimeout(() => scene.launchWish(), 380);
      soundscape.playRevealChord();
      showToast('✦ Story Tour complete');
      return;
    }
    scene.focusOnMemory(step);
    openMemoryPanel(step);
    soundscape.playMemoryChime();
    step += 1;
    tourTimer = setTimeout(advance, 3600);
  };
  advance();
}

function stopStoryTour() {
  isTourRunning = false;
  clearTimeout(tourTimer);
  btnTour.classList.remove('active');
  tourIcon.textContent = '▶';
  tourLabel.textContent = 'Tour';
}

// Deterministic stylized QR code renderer for the Gift Card preview
function renderQrGiftCard() {
  const url = buildShareUrl(config);
  const slug = (config.coupleNames || 'our-keepsake')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  qrCardTitle.textContent = config.coupleNames;
  qrCardSub.textContent = config.anniversaryTitle;
  qrUrlLabel.textContent = `keepsake.love/${slug || 'forever'}`;

  const ctx = qrCanvas.getContext('2d');
  const size = qrCanvas.width;
  const cells = 21;
  const cell = Math.floor(size / cells);
  ctx.fillStyle = '#fdf9f4';
  ctx.fillRect(0, 0, size, size);

  // Simple deterministic hash from URL
  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) {
    hash ^= url.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (gx, gy) => {
    ctx.fillStyle = '#1b102c';
    ctx.fillRect(gx * cell, gy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = '#fdf9f4';
    ctx.fillRect((gx + 1) * cell, (gy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#1b102c';
    ctx.fillRect((gx + 2) * cell, (gy + 2) * cell, 3 * cell, 3 * cell);
  };

  drawFinder(0, 0);
  drawFinder(cells - 7, 0);
  drawFinder(0, cells - 7);

  ctx.fillStyle = '#1b102c';
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const inTopLeft = x < 8 && y < 8;
      const inTopRight = x >= cells - 8 && y < 8;
      const inBottomLeft = x < 8 && y >= cells - 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash = (hash * 1664525 + 1013904223) >>> 0;
      if ((hash >>> 28) % 2 === 0) {
        ctx.fillRect(x * cell, y * cell, cell - 0.5, cell - 0.5);
      }
    }
  }

  qrModal.classList.remove('hidden');
}

function renderMemoriesEditor() {
  memoriesEditorList.innerHTML = '';
  config.memories.forEach((mem, idx) => {
    const locked = isChapterLocked(idx);
    const card = document.createElement('div');
    card.className = `mem-editor-card${locked ? ' is-locked' : ''}`;

    if (locked) {
      card.innerHTML = `
        <div class="mem-editor-top">
          <span>CHAPTER 0${idx + 1} · ✦ ETERNAL</span>
          <button type="button" class="ghost-btn unlock-row-btn">Unlock</button>
        </div>
        <p class="studio-note">
          <strong>${escapeHtml(mem.title)}</strong> — Unlock Eternal Keepsake to customize Chapters 03–06 and upload personal photos.
        </p>
      `;
      card.querySelector('.unlock-row-btn').addEventListener('click', () => {
        openUpgradeModal(
          `Unlock Chapter 0${idx + 1} (“${mem.title}”) and all 6 floating 3D Polaroids with your own photos.`
        );
      });
      memoriesEditorList.appendChild(card);
      return;
    }

    card.innerHTML = `
      <div class="mem-editor-top">
        <span>CHAPTER 0${idx + 1}</span>
        ${mem.imageData ? '<button type="button" class="ghost-btn clear-photo-btn">Remove Photo</button>' : ''}
      </div>
      <label class="field">
        <span>Title</span>
        <input type="text" class="mem-in-title" value="${escapeAttr(mem.title)}" />
      </label>
      <label class="field">
        <span>Date</span>
        <input type="text" class="mem-in-date" value="${escapeAttr(mem.date)}" />
      </label>
      <label class="field">
        <span>Memory Note</span>
        <textarea rows="2" class="mem-in-note">${escapeHtml(mem.note)}</textarea>
      </label>
      <div class="photo-upload-row">
        ${
          config.isPro
            ? `<label class="photo-upload-label">
                <span>${mem.imageData ? 'Change Photo' : '+ Upload Photo'}</span>
                <input type="file" accept="image/*" class="mem-in-photo" />
              </label>`
            : `<button type="button" class="photo-upload-label pro-photo-btn">
                <span>✦ + Upload Real Photo (Pro)</span>
              </button>`
        }
      </div>
    `;

    let rebuildTimeout = null;
    const scheduleRebuild = () => {
      saveConfig(config);
      if (activeMemoryIndex === idx) renderMemoryPanel(idx);
      clearTimeout(rebuildTimeout);
      rebuildTimeout = setTimeout(() => {
        scene.updateMemories(config.memories);
      }, 260);
    };

    card.querySelector('.mem-in-title').addEventListener('input', (e) => {
      config.memories[idx].title = e.target.value;
      scheduleRebuild();
    });
    card.querySelector('.mem-in-date').addEventListener('input', (e) => {
      config.memories[idx].date = e.target.value;
      scheduleRebuild();
    });
    card.querySelector('.mem-in-note').addEventListener('input', (e) => {
      config.memories[idx].note = e.target.value;
      saveConfig(config);
      if (activeMemoryIndex === idx) renderMemoryPanel(idx);
    });

    const proPhotoBtn = card.querySelector('.pro-photo-btn');
    if (proPhotoBtn) {
      proPhotoBtn.addEventListener('click', () => {
        openUpgradeModal(
          'Replace the celestial artwork with your own favorite couple photos rendered directly on the floating 3D Polaroids.'
        );
      });
    }

    const fileInput = card.querySelector('.mem-in-photo');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          config.memories[idx].imageData = reader.result;
          saveConfig(config);
          scene.updateMemories(config.memories);
          renderMemoriesEditor();
          showToast(`Photo added to Chapter 0${idx + 1}`);
        };
        reader.readAsDataURL(file);
      });
    }

    const clearBtn = card.querySelector('.clear-photo-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        config.memories[idx].imageData = null;
        saveConfig(config);
        scene.updateMemories(config.memories);
        renderMemoriesEditor();
        showToast('Restored celestial artwork');
      });
    }

    memoriesEditorList.appendChild(card);
  });
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// --- Event Listeners ---

openKeepsakeBtn.addEventListener('click', () => {
  introOverlay.classList.add('hidden');
  topHud.classList.remove('hidden');
  bottomDock.classList.remove('hidden');
  scene.playIntroSweep();
  soundscape.playRevealChord();
  soundscape.startAmbient();
  btnMusic.classList.add('active');
  musicLabel.textContent = 'Music';
});

planBadgeBtn.addEventListener('click', () => {
  if (config.isPro) {
    // Allow demo reviewer to toggle back to Free Preview
    config.isPro = false;
    config.theme = 'rosegold';
    stopStoryTour();
    saveConfig(config);
    applyConfigToUI();
    scene.applyTheme('rosegold');
    showToast('Switched back to Free Preview mode');
  } else {
    openUpgradeModal();
  }
});

// Dock buttons
document.getElementById('btn-memories').addEventListener('click', () => {
  stopStoryTour();
  const next = activeMemoryIndex < 0 ? 0 : (activeMemoryIndex + 1) % config.memories.length;
  scene.focusOnMemory(next);
  openMemoryPanel(next);
  soundscape.playMemoryChime();
});

document.getElementById('btn-wish').addEventListener('click', () => {
  scene.launchWish();
  soundscape.playWishSparkle();
});

document.getElementById('btn-letter').addEventListener('click', () => {
  stopStoryTour();
  if (activeMemoryIndex >= 0) {
    memoryPanel.classList.add('hidden');
  }
  letterModal.classList.remove('hidden');
  soundscape.playMemoryChime();
});

btnMusic.addEventListener('click', () => {
  const playing = soundscape.toggleAmbient();
  btnMusic.classList.toggle('active', playing);
  musicLabel.textContent = playing ? 'Music' : 'Muted';
});

document.getElementById('btn-personalize').addEventListener('click', () => {
  stopStoryTour();
  renderMemoriesEditor();
  studioBackdrop.classList.remove('hidden');
});

btnTour.addEventListener('click', () => {
  if (isTourRunning) {
    stopStoryTour();
    closeMemoryPanel();
  } else {
    startStoryTour();
  }
});

// Memory panel navigation & unlock CTA
document.getElementById('mem-close-btn').addEventListener('click', () => {
  stopStoryTour();
  closeMemoryPanel();
});
document.getElementById('mem-unlock-cta').addEventListener('click', () => {
  const mem = config.memories[activeMemoryIndex];
  openUpgradeModal(
    `Unlock “${mem?.title || 'this chapter'}” and all 6 floating 3D Polaroids with your own couple photos.`
  );
});
document.getElementById('mem-prev-btn').addEventListener('click', () => {
  stopStoryTour();
  const len = config.memories.length;
  const prev = (activeMemoryIndex - 1 + len) % len;
  scene.focusOnMemory(prev);
  openMemoryPanel(prev);
  soundscape.playMemoryChime();
});
document.getElementById('mem-next-btn').addEventListener('click', () => {
  stopStoryTour();
  const next = (activeMemoryIndex + 1) % config.memories.length;
  scene.focusOnMemory(next);
  openMemoryPanel(next);
  soundscape.playMemoryChime();
});

// Touch swipe left/right on Memory Detail bottom sheet
let touchStartX = 0;
memoryPanel.addEventListener(
  'touchstart',
  (e) => {
    touchStartX = e.changedTouches[0].clientX;
  },
  { passive: true }
);
memoryPanel.addEventListener(
  'touchend',
  (e) => {
    if (activeMemoryIndex < 0) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) < 48) return;
    stopStoryTour();
    const len = config.memories.length;
    const targetIdx = dx < 0 ? (activeMemoryIndex + 1) % len : (activeMemoryIndex - 1 + len) % len;
    scene.focusOnMemory(targetIdx);
    openMemoryPanel(targetIdx);
    soundscape.playMemoryChime();
  },
  { passive: true }
);

// Modals close
document.getElementById('letter-close-btn').addEventListener('click', () => {
  letterModal.classList.add('hidden');
});
letterModal.addEventListener('click', (e) => {
  if (e.target === letterModal) letterModal.classList.add('hidden');
});

document.getElementById('upgrade-close-btn').addEventListener('click', () => {
  upgradeModal.classList.add('hidden');
});
upgradeModal.addEventListener('click', (e) => {
  if (e.target === upgradeModal) upgradeModal.classList.add('hidden');
});
document.getElementById('btn-unlock-pro').addEventListener('click', unlockEternalEdition);

document.getElementById('preview-unlock-btn').addEventListener('click', () => {
  const themeName = THEMES[previewedTheme]?.name || 'this celestial world';
  openUpgradeModal(`Keep ${themeName} and all 3D atmospheres permanently in your keepsake.`);
});

document.getElementById('qr-close-btn').addEventListener('click', () => {
  qrModal.classList.add('hidden');
});
qrModal.addEventListener('click', (e) => {
  if (e.target === qrModal) qrModal.classList.add('hidden');
});
document.getElementById('btn-copy-pro-link').addEventListener('click', async () => {
  const url = buildShareUrl(config);
  try {
    await navigator.clipboard.writeText(url);
    showToast('Permanent keepsake link copied!');
  } catch {
    window.location.hash = url.split('#')[1] || '';
    showToast('Keepsake link updated in address bar!');
  }
});
document.getElementById('btn-print-qr').addEventListener('click', () => {
  window.print();
});

// Studio drawer close & tabs
document.getElementById('studio-close-btn').addEventListener('click', () => {
  studioBackdrop.classList.add('hidden');
});
studioBackdrop.addEventListener('click', (e) => {
  if (e.target === studioBackdrop) studioBackdrop.classList.add('hidden');
});

document.querySelectorAll('.studio-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.studio-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
  });
});

// Studio live inputs
inputNames.addEventListener('input', (e) => {
  config.coupleNames = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});
inputTitle.addEventListener('input', (e) => {
  config.anniversaryTitle = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});
inputDate.addEventListener('input', (e) => {
  config.startDate = e.target.value;
  updateCounter();
  saveConfig(config);
});
inputLetterGreeting.addEventListener('input', (e) => {
  config.letterGreeting = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});
inputLetterBody.addEventListener('input', (e) => {
  config.letterBody = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});
inputLetterSignoff.addEventListener('input', (e) => {
  config.letterSignoff = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});

document.querySelectorAll('.theme-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const chosen = chip.dataset.theme;
    if (!config.isPro && chosen !== 'rosegold') {
      startThemePreview(chosen);
      return;
    }
    config.theme = chosen;
    applyConfigToUI();
    scene.applyTheme(config.theme);
    saveConfig(config);
  });
});

document.getElementById('btn-qr-card').addEventListener('click', () => {
  if (!config.isPro) {
    openUpgradeModal(
      'Generate a private permanent keepsake link and a printable luxury QR Gift Card to tuck inside flowers or an anniversary card.'
    );
    return;
  }
  studioBackdrop.classList.add('hidden');
  renderQrGiftCard();
});

document.getElementById('btn-reset-defaults').addEventListener('click', () => {
  stopStoryTour();
  config = resetConfig();
  applyConfigToUI();
  scene.applyTheme(config.theme);
  scene.updateMemories(config.memories);
  renderMemoriesEditor();
  updateCounter();
  showToast('Restored default keepsake');
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.code === 'Space' && introOverlay.classList.contains('hidden')) {
    e.preventDefault();
    scene.launchWish();
    soundscape.playWishSparkle();
  } else if (e.code === 'Escape') {
    letterModal.classList.add('hidden');
    studioBackdrop.classList.add('hidden');
    upgradeModal.classList.add('hidden');
    qrModal.classList.add('hidden');
    stopStoryTour();
    if (activeMemoryIndex >= 0) closeMemoryPanel();
  } else if (e.code === 'ArrowRight' && activeMemoryIndex >= 0) {
    stopStoryTour();
    const next = (activeMemoryIndex + 1) % config.memories.length;
    scene.focusOnMemory(next);
    openMemoryPanel(next);
    soundscape.playMemoryChime();
  } else if (e.code === 'ArrowLeft' && activeMemoryIndex >= 0) {
    stopStoryTour();
    const len = config.memories.length;
    const prev = (activeMemoryIndex - 1 + len) % len;
    scene.focusOnMemory(prev);
    openMemoryPanel(prev);
    soundscape.playMemoryChime();
  }
});

// Initial render
applyConfigToUI();
updateCounter();
setInterval(updateCounter, 1000);
