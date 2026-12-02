import './style.css';
import {
  THEMES,
  CENTERPIECES,
  FREE_CHAPTER_LIMIT,
  loadConfig,
  saveConfig,
  resetConfig,
  buildShareUrl,
  buildCompactQrUrl
} from './data/defaultData.js';
import { TRANSLATIONS } from './i18n/translations.js';
import { renderRealQrToCanvas, downloadQrGiftCardPng } from './utils/qrGiftCard.js';
import { Soundscape } from './audio/soundscape.js';
import { AnniversaryScene } from './scene/AnniversaryScene.js';

let config = loadConfig();
let activeMemoryIndex = -1;
let isTourRunning = false;
let tourTimer = null;
let previewTimer = null;
let previewedTheme = null;
let previewedCenterpiece = null;
let isCinemaMode = false;
let cinemaInterval = null;
let capsulePeeked = false;

// Voice recorder state
let mediaRecorder = null;
let voiceChunks = [];
let voiceRecInterval = null;
let voiceRecSeconds = 0;

const soundscape = new Soundscape();

function t(key) {
  const dict = TRANSLATIONS[config.lang] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

// DOM elements
const canvas = document.getElementById('scene-canvas');
const introOverlay = document.getElementById('intro-overlay');
const openKeepsakeBtn = document.getElementById('open-keepsake-btn');
const openKeepsakeLabel = document.getElementById('open-keepsake-label');
const topHud = document.getElementById('top-hud');
const bottomDock = document.getElementById('bottom-dock');

const langToggleIntro = document.getElementById('lang-toggle-intro');
const langToggleHud = document.getElementById('lang-toggle-hud');

const passcodeGate = document.getElementById('passcode-gate');
const passcodePromptDisplay = document.getElementById('passcode-prompt-display');
const passcodeGuessInput = document.getElementById('passcode-guess-input');
const passcodeError = document.getElementById('passcode-error');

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
const letterVoiceBox = document.getElementById('letter-voice-box');
const letterVoicePlayBtn = document.getElementById('letter-voice-play-btn');
const letterVoiceDuration = document.getElementById('letter-voice-duration');
const letterVoiceAudio = document.getElementById('letter-voice-audio');
const letterPaneNow = document.getElementById('letter-pane-now');
const letterPaneCapsule = document.getElementById('letter-pane-capsule');
const capsuleSealedView = document.getElementById('capsule-sealed-view');
const capsuleOpenView = document.getElementById('capsule-open-view');
const capsuleTargetDate = document.getElementById('capsule-target-date');
const capsuleCountdownValue = document.getElementById('capsule-countdown-value');
const capsuleBodyDisplay = document.getElementById('capsule-body-display');

const cinemaOverlay = document.getElementById('cinema-overlay');
const cinemaTitle = document.getElementById('cinema-title');
const cinemaNames = document.getElementById('cinema-names');

const wishModal = document.getElementById('wish-modal');
const wishForm = document.getElementById('wish-form');
const wishInput = document.getElementById('wish-input');
const wishJarList = document.getElementById('wish-jar-list');

const quizModal = document.getElementById('quiz-modal');
const quizPlayView = document.getElementById('quiz-play-view');
const quizRewardView = document.getElementById('quiz-reward-view');
const quizProgress = document.getElementById('quiz-progress');
const quizQuestion = document.getElementById('quiz-question');
const quizOptions = document.getElementById('quiz-options');
const couponTitleDisplay = document.getElementById('coupon-title-display');
const couponNoteDisplay = document.getElementById('coupon-note-display');
const couponNamesDisplay = document.getElementById('coupon-names-display');
const inputCouponTitle = document.getElementById('input-coupon-title');
const inputCouponNote = document.getElementById('input-coupon-note');

let quizStep = 0;

const studioBackdrop = document.getElementById('studio-backdrop');
const inputNames = document.getElementById('input-names');
const inputTitle = document.getElementById('input-title');
const inputDate = document.getElementById('input-date');
const inputPasscodePrompt = document.getElementById('input-passcode-prompt');
const inputPasscodeAnswer = document.getElementById('input-passcode-answer');
const passcodeProLock = document.getElementById('passcode-pro-lock');
const passcodeEditorFields = document.getElementById('passcode-editor-fields');

const inputLetterGreeting = document.getElementById('input-letter-greeting');
const inputLetterBody = document.getElementById('input-letter-body');
const inputLetterSignoff = document.getElementById('input-letter-signoff');
const inputCapsuleDate = document.getElementById('input-capsule-date');
const inputCapsuleMessage = document.getElementById('input-capsule-message');
const btnVoiceRecord = document.getElementById('btn-voice-record');
const voiceRecTimer = document.getElementById('voice-rec-timer');
const btnVoiceClear = document.getElementById('btn-voice-clear');
const studioVoicePreview = document.getElementById('studio-voice-preview');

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

function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

// Initialize 3D Scene
const scene = new AnniversaryScene(canvas, config, {
  onSelectMemory: (index) => {
    stopStoryTour();
    openMemoryPanel(index);
    soundscape.playMemoryChime();
  },
  onGiftBoxClick: () => {
    if (!introOverlay.classList.contains('hidden')) {
      attemptOpenKeepsake();
    }
  }
});

function isChapterLocked(index) {
  return !config.isPro && index >= FREE_CHAPTER_LIMIT;
}

function applyThemeClass(themeId) {
  Object.values(THEMES).forEach((tObj) => document.body.classList.remove(tObj.cssClass));
  const theme = THEMES[themeId] || THEMES.rosegold;
  document.body.classList.add(theme.cssClass);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', `#${theme.bgHex.toString(16).padStart(6, '0')}`);
  }
}

function applyLanguageToDOM() {
  document.documentElement.lang = config.lang || 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  passcodeGuessInput.placeholder = t('passcodePlaceholder');
  wishInput.placeholder = t('wishInputPlaceholder');

  const pillText = config.lang === 'vi' ? 'VI · en' : 'EN · vi';
  langToggleIntro.textContent = pillText;
  langToggleHud.textContent = pillText;

  // Dynamic button labels
  musicLabel.textContent = soundscape.isPlaying ? t('dockMusic') : t('dockMuted');
  tourLabel.textContent = isTourRunning ? t('dockStop') : t('dockTour');

  // Passcode CTA label
  const hasPasscode = Boolean(config.passcodeAnswer && config.passcodeAnswer.trim());
  openKeepsakeLabel.textContent = hasPasscode ? t('passcodeUnlock') : t('openKeepsake');
}

function syncVoiceUI() {
  const hasVoice = Boolean(config.voiceNoteData);

  // Studio Voice Recorder state
  if (!config.isPro) {
    btnVoiceRecord.textContent = t('voiceProBtn');
    btnVoiceClear.classList.add('hidden');
    studioVoicePreview.classList.add('hidden');
  } else if (mediaRecorder && mediaRecorder.state === 'recording') {
    btnVoiceRecord.textContent = t('voiceStop');
    btnVoiceRecord.classList.add('recording');
    voiceRecTimer.classList.remove('hidden');
  } else {
    btnVoiceRecord.textContent = t('voiceRecord');
    btnVoiceRecord.classList.remove('recording');
    voiceRecTimer.classList.add('hidden');
    if (hasVoice) {
      studioVoicePreview.src = config.voiceNoteData;
      studioVoicePreview.classList.remove('hidden');
      btnVoiceClear.classList.remove('hidden');
    } else {
      studioVoicePreview.removeAttribute('src');
      studioVoicePreview.classList.add('hidden');
      btnVoiceClear.classList.add('hidden');
    }
  }

  // Love Letter Voice Player state
  if (hasVoice) {
    letterVoiceBox.classList.remove('hidden');
    if (letterVoiceAudio.src !== config.voiceNoteData) {
      letterVoiceAudio.src = config.voiceNoteData;
    }
    letterVoiceDuration.textContent = formatDuration(config.voiceNoteDuration);
    letterVoicePlayBtn.textContent = letterVoiceAudio.paused ? t('voicePlay') : t('voicePause');
  } else {
    letterVoiceBox.classList.add('hidden');
    letterVoiceAudio.pause();
    letterVoiceAudio.removeAttribute('src');
  }
}

function applyConfigToUI() {
  applyThemeClass(config.theme);
  applyLanguageToDOM();

  // Plan badge
  if (config.isPro) {
    planBadgeBtn.textContent = t('proBadge');
    planBadgeBtn.classList.add('is-pro');
  } else {
    planBadgeBtn.textContent = t('freeBadge');
    planBadgeBtn.classList.remove('is-pro');
  }

  // Pro tags
  document.querySelectorAll('[data-pro-tag]').forEach((tag) => {
    tag.textContent = config.isPro ? '✓' : '✦ Pro';
  });

  // Passcode gate on intro
  const hasPasscode = Boolean(config.passcodeAnswer && config.passcodeAnswer.trim());
  if (hasPasscode) {
    passcodeGate.classList.remove('hidden');
    passcodePromptDisplay.textContent =
      config.passcodePrompt || 'Enter our secret passcode to open';
  } else {
    passcodeGate.classList.add('hidden');
  }

  // Passcode editor in Studio
  if (config.isPro) {
    passcodeProLock.classList.add('hidden');
    passcodeEditorFields.classList.remove('hidden');
  } else {
    passcodeProLock.classList.remove('hidden');
    passcodeEditorFields.classList.add('hidden');
  }

  // Titles & names
  introTitle.textContent = config.anniversaryTitle;
  introNames.textContent = config.coupleNames;
  hudTitle.textContent = config.anniversaryTitle;
  hudNames.textContent = config.coupleNames;
  cinemaTitle.textContent = config.anniversaryTitle;
  cinemaNames.textContent = config.coupleNames;

  // Letter & Time Capsule content
  letterDateBadge.textContent = `${config.anniversaryTitle.toUpperCase()} · ${config.coupleNames.toUpperCase()}`;
  letterGreetingDisplay.textContent = config.letterGreeting;
  letterBodyDisplay.textContent = config.letterBody;
  letterSignoffDisplay.textContent = config.letterSignoff;
  capsuleBodyDisplay.textContent = config.capsuleMessage || '';

  // Sync studio inputs
  inputNames.value = config.coupleNames;
  inputTitle.value = config.anniversaryTitle;
  inputDate.value = config.startDate;
  inputPasscodePrompt.value = config.passcodePrompt || '';
  inputPasscodeAnswer.value = config.passcodeAnswer || '';
  inputLetterGreeting.value = config.letterGreeting;
  inputLetterBody.value = config.letterBody;
  inputLetterSignoff.value = config.letterSignoff;
  inputCapsuleDate.value = config.capsuleUnlockDate || '';
  inputCapsuleMessage.value = config.capsuleMessage || '';
  inputCouponTitle.value = config.couponTitle || '';
  inputCouponNote.value = config.couponNote || '';
  couponTitleDisplay.textContent = config.couponTitle || '';
  couponNoteDisplay.textContent = config.couponNote || '';
  couponNamesDisplay.textContent = config.coupleNames;

  soundscape.setMood(config.musicMood || 'musicbox');
  updateTimeCapsuleView();

  document.querySelectorAll('.theme-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.theme === config.theme);
  });
  document.querySelectorAll('.model-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.centerpiece === (config.centerpiece || 'heart'));
  });
  document.querySelectorAll('.mood-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.mood === (config.musicMood || 'musicbox'));
  });

  renderWishJar();

  syncVoiceUI();

  if (activeMemoryIndex >= 0 && config.memories[activeMemoryIndex]) {
    renderMemoryPanel(activeMemoryIndex);
  }
}

function toggleLanguage() {
  config.lang = config.lang === 'vi' ? 'en' : 'vi';
  saveConfig(config);
  applyConfigToUI();
  renderMemoriesEditor();
  showToast(config.lang === 'vi' ? 'Đã chuyển sang Tiếng Việt' : 'Switched to English');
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

  updateTimeCapsuleView();
}

function updateTimeCapsuleView() {
  const targetStr = config.capsuleUnlockDate || '2027-06-14';
  const target = new Date(`${targetStr}T00:00:00`);
  const now = new Date();
  const diffMs = target - now;

  const formattedDate = Number.isNaN(target.getTime())
    ? targetStr
    : target.toLocaleDateString(config.lang === 'vi' ? 'vi-VN' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
  capsuleTargetDate.textContent = formattedDate;

  if (diffMs <= 0 || capsulePeeked) {
    capsuleSealedView.classList.add('hidden');
    capsuleOpenView.classList.remove('hidden');
  } else {
    capsuleOpenView.classList.add('hidden');
    capsuleSealedView.classList.remove('hidden');
    const totalSec = Math.floor(diffMs / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    capsuleCountdownValue.textContent = `${d}d · ${String(h).padStart(2, '0')}h · ${String(m).padStart(2, '0')}m · ${String(s).padStart(2, '0')}s`;
  }
}

function enterCinemaMode() {
  stopStoryTour();
  closeMemoryPanel();
  letterModal.classList.add('hidden');
  studioBackdrop.classList.add('hidden');
  upgradeModal.classList.add('hidden');
  qrModal.classList.add('hidden');

  isCinemaMode = true;
  topHud.classList.add('hidden');
  bottomDock.classList.add('hidden');
  cinemaOverlay.classList.remove('hidden');

  scene.resetCamera();
  scene.launchWish();
  cinemaInterval = setInterval(() => {
    if (isCinemaMode) scene.launchWish();
  }, 3200);
}

function exitCinemaMode() {
  if (!isCinemaMode) return;
  isCinemaMode = false;
  clearInterval(cinemaInterval);
  cinemaOverlay.classList.add('hidden');
  topHud.classList.remove('hidden');
  bottomDock.classList.remove('hidden');
}

function renderWishJar() {
  const wishes = Array.isArray(config.wishes) ? config.wishes : [];
  wishJarList.innerHTML = '';
  wishes.forEach((w) => {
    const li = document.createElement('li');
    li.className = 'wish-jar-item';
    li.innerHTML = `<span class="wish-jar-icon">✧</span><span>${escapeHtml(w.text)}</span>`;
    wishJarList.appendChild(li);
  });
}

function renderQuizStep() {
  const list = Array.isArray(config.quiz) && config.quiz.length > 0 ? config.quiz : [];
  if (quizStep >= list.length) {
    quizPlayView.classList.add('hidden');
    quizRewardView.classList.remove('hidden');
    scene.launchWish();
    setTimeout(() => scene.launchWish(), 320);
    soundscape.playRevealChord();
    return;
  }

  quizRewardView.classList.add('hidden');
  quizPlayView.classList.remove('hidden');
  const item = list[quizStep];
  quizProgress.textContent = `${quizStep + 1} / ${list.length}`;
  quizQuestion.textContent = item.q;
  quizOptions.innerHTML = '';

  item.options.forEach((optText) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt-btn';
    btn.textContent = optText;
    btn.addEventListener('click', () => {
      soundscape.playMemoryChime();
      scene.launchWish();
      quizStep += 1;
      renderQuizStep();
    });
    quizOptions.appendChild(btn);
  });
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
  upgradeContext.textContent = contextMessage || t('upgradeContextDefault');
  upgradeModal.classList.remove('hidden');
}

function unlockEternalEdition() {
  config.isPro = true;
  if (previewedTheme) {
    config.theme = previewedTheme;
    previewedTheme = null;
  }
  if (previewedCenterpiece) {
    config.centerpiece = previewedCenterpiece;
    previewedCenterpiece = null;
  }
  clearTimeout(previewTimer);
  previewBanner.classList.add('hidden');
  saveConfig(config);
  applyConfigToUI();
  scene.applyTheme(config.theme);
  scene.setCenterpiece(config.centerpiece);
  upgradeModal.classList.add('hidden');
  renderMemoriesEditor();

  soundscape.playRevealChord();
  scene.launchWish();
  setTimeout(() => scene.launchWish(), 350);
  showToast(
    config.lang === 'vi'
      ? '✦ Đã mở khóa Bản Vĩnh Cửu! Trọn bộ ảnh, giọng nói, mật mã & thiệp QR đã sẵn sàng.'
      : '✦ Eternal Keepsake Unlocked! Photos, Voice Notes, Passcode & QR Card active.'
  );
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

function startCenterpiecePreview(cpId) {
  const cp = CENTERPIECES[cpId];
  if (!cp) return;
  clearTimeout(previewTimer);
  previewedCenterpiece = cpId;

  scene.setCenterpiece(cpId);
  studioBackdrop.classList.add('hidden');

  let remaining = 5;
  previewBannerText.textContent = `Previewing ${cp.name} (${remaining}s)`;
  previewBanner.classList.remove('hidden');

  const tick = () => {
    remaining -= 1;
    if (remaining <= 0) {
      previewBanner.classList.add('hidden');
      if (!config.isPro) {
        scene.setCenterpiece(config.centerpiece || 'heart');
        previewedCenterpiece = null;
        showToast('Returned to Crystal Heart · Unlock Eternal Keepsake to keep all 3D models');
      }
      return;
    }
    previewBannerText.textContent = `Previewing ${cp.name} (${remaining}s)`;
    previewTimer = setTimeout(tick, 1000);
  };
  previewTimer = setTimeout(tick, 1000);
}

// Cinematic 3D Story Tour (Pro Feature)
function startStoryTour() {
  if (!config.isPro) {
    openUpgradeModal(
      config.lang === 'vi'
        ? 'Trình Chiếu 3D Tự Động đưa người thương bay qua từng khung ảnh kỷ niệm cùng âm nhạc và pháo hoa.'
        : 'Cinematic 3D Story Tour flies your partner automatically through every chapter with synchronized music and finale fireworks.'
    );
    return;
  }
  isTourRunning = true;
  btnTour.classList.add('active');
  tourIcon.textContent = '■';
  tourLabel.textContent = t('dockStop');
  if (!soundscape.isPlaying) {
    soundscape.startAmbient();
    btnMusic.classList.add('active');
    musicLabel.textContent = t('dockMusic');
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
      showToast(config.lang === 'vi' ? '✦ Kết thúc trình chiếu' : '✦ Story Tour complete');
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
  tourLabel.textContent = t('dockTour');
}

// Real Scannable QR Gift Card Modal
async function openQrGiftCardModal() {
  const url = buildCompactQrUrl(config);
  const displayHost =
    window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost'
      ? 'haothien9x98.github.io/ATG-Gift'
      : window.location.host + window.location.pathname.replace(/\/$/, '');

  qrCardTitle.textContent = config.coupleNames;
  qrCardSub.textContent = config.anniversaryTitle;
  qrUrlLabel.textContent = displayHost;
  qrModal.classList.remove('hidden');

  try {
    await renderRealQrToCanvas(qrCanvas, url);
  } catch (err) {
    console.error('QR render error:', err);
    showToast('Could not render QR code');
  }
}

// Voice-Note Recorder (Browser MediaRecorder API)
async function toggleVoiceRecording() {
  if (!config.isPro) {
    openUpgradeModal(
      config.lang === 'vi'
        ? 'Ghi âm lời nhắn giọng nói thật của bạn ngay trong phong thư tình 3D.'
        : 'Record a personal 60-second voice message that plays when your partner opens the wax-sealed love letter.'
    );
    return;
  }

  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast(
      config.lang === 'vi'
        ? 'Trình duyệt này chưa hỗ trợ ghi âm micro.'
        : 'Voice recording is not supported in this browser.'
    );
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    voiceChunks = [];
    voiceRecSeconds = 0;
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) voiceChunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      clearInterval(voiceRecInterval);
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(voiceChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
      const reader = new FileReader();
      reader.onloadend = () => {
        config.voiceNoteData = reader.result;
        config.voiceNoteDuration = Math.max(1, voiceRecSeconds);
        saveConfig(config);
        syncVoiceUI();
        showToast(
          config.lang === 'vi'
            ? 'Đã lưu lời nhắn giọng nói vào phong thư!'
            : 'Voice note saved inside your Love Letter!'
        );
      };
      reader.readAsDataURL(blob);
    };

    // Pause ambient music while recording
    if (soundscape.isPlaying) {
      soundscape.stopAmbient();
      btnMusic.classList.remove('active');
      musicLabel.textContent = t('dockMuted');
    }

    mediaRecorder.start();
    voiceRecTimer.textContent = '0:00';
    syncVoiceUI();

    voiceRecInterval = setInterval(() => {
      voiceRecSeconds += 1;
      voiceRecTimer.textContent = formatDuration(voiceRecSeconds);
      if (voiceRecSeconds >= 60 && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      }
    }, 1000);
  } catch {
    showToast(
      config.lang === 'vi'
        ? 'Vui lòng cấp quyền Micro để ghi âm lời nhắn.'
        : 'Microphone permission is needed to record a voice note.'
    );
  }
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
          <button type="button" class="ghost-btn unlock-row-btn">${config.lang === 'vi' ? 'Mở khóa' : 'Unlock'}</button>
        </div>
        <p class="studio-note">
          <strong>${escapeHtml(mem.title)}</strong> — ${
            config.lang === 'vi'
              ? 'Mở khóa Bản Vĩnh Cửu để tùy chỉnh Chương 03–06 và tải ảnh thật.'
              : 'Unlock Eternal Keepsake to customize Chapters 03–06 and upload personal photos.'
          }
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

function attemptOpenKeepsake() {
  const expected = (config.passcodeAnswer || '').trim().toLowerCase();
  if (expected) {
    const guess = (passcodeGuessInput.value || '').trim().toLowerCase();
    if (guess !== expected) {
      passcodeError.classList.remove('hidden');
      passcodeGate.classList.remove('shake');
      void passcodeGate.offsetWidth;
      passcodeGate.classList.add('shake');
      return;
    }
    passcodeError.classList.add('hidden');
  }

  introOverlay.classList.add('hidden');
  topHud.classList.remove('hidden');
  bottomDock.classList.remove('hidden');
  scene.playIntroSweep();
  soundscape.playRevealChord();
  soundscape.startAmbient();
  btnMusic.classList.add('active');
  musicLabel.textContent = t('dockMusic');
}

openKeepsakeBtn.addEventListener('click', attemptOpenKeepsake);
passcodeGuessInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') attemptOpenKeepsake();
});

langToggleIntro.addEventListener('click', toggleLanguage);
langToggleHud.addEventListener('click', toggleLanguage);

document.getElementById('btn-cinema-mode').addEventListener('click', enterCinemaMode);
cinemaOverlay.addEventListener('click', exitCinemaMode);

// Love Letter vs Time Capsule tabs
document.querySelectorAll('.letter-mode-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.letter-mode-tab').forEach((tEl) => tEl.classList.remove('active'));
    tab.classList.add('active');
    const isCapsule = tab.dataset.letterTab === 'capsule';
    letterPaneNow.classList.toggle('hidden', isCapsule);
    letterPaneCapsule.classList.toggle('hidden', !isCapsule);
    if (isCapsule) updateTimeCapsuleView();
  });
});

document.getElementById('btn-capsule-peek').addEventListener('click', () => {
  capsulePeeked = true;
  updateTimeCapsuleView();
  soundscape.playMemoryChime();
});

planBadgeBtn.addEventListener('click', () => {
  if (config.isPro) {
    config.isPro = false;
    config.theme = 'rosegold';
    stopStoryTour();
    saveConfig(config);
    applyConfigToUI();
    scene.applyTheme('rosegold');
    showToast(
      config.lang === 'vi' ? 'Đã quay lại Bản Thử miễn phí' : 'Switched back to Free Preview mode'
    );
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
  renderWishJar();
  wishModal.classList.remove('hidden');
});

wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = wishInput.value.trim();
  if (!text) return;
  if (!Array.isArray(config.wishes)) config.wishes = [];
  config.wishes.unshift({ text, date: new Date().toLocaleDateString() });
  saveConfig(config);
  wishInput.value = '';
  renderWishJar();
  wishModal.classList.add('hidden');
  scene.launchWish();
  setTimeout(() => scene.launchWish(), 320);
  soundscape.playWishSparkle();
  showToast(
    config.lang === 'vi'
      ? `✧ Đã thả đèn trời: "${text}"`
      : `✧ Lantern released: "${text}"`
  );
});

document.getElementById('wish-close-btn').addEventListener('click', () => {
  wishModal.classList.add('hidden');
});
wishModal.addEventListener('click', (e) => {
  if (e.target === wishModal) wishModal.classList.add('hidden');
});

document.getElementById('btn-open-quiz').addEventListener('click', () => {
  stopStoryTour();
  quizStep = 0;
  renderQuizStep();
  quizModal.classList.remove('hidden');
});
document.getElementById('quiz-close-btn').addEventListener('click', () => {
  quizModal.classList.add('hidden');
});
quizModal.addEventListener('click', (e) => {
  if (e.target === quizModal) quizModal.classList.add('hidden');
});
document.getElementById('btn-quiz-replay').addEventListener('click', () => {
  quizStep = 0;
  renderQuizStep();
});

document.getElementById('btn-letter').addEventListener('click', () => {
  stopStoryTour();
  if (activeMemoryIndex >= 0) {
    memoryPanel.classList.add('hidden');
  }
  syncVoiceUI();
  letterModal.classList.remove('hidden');
  soundscape.playMemoryChime();
});

btnMusic.addEventListener('click', () => {
  const playing = soundscape.toggleAmbient();
  btnMusic.classList.toggle('active', playing);
  musicLabel.textContent = playing ? t('dockMusic') : t('dockMuted');
});

document.getElementById('btn-personalize').addEventListener('click', () => {
  stopStoryTour();
  renderMemoriesEditor();
  syncVoiceUI();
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

// Voice player inside Love Letter modal
let wasAmbientPlaying = false;
letterVoicePlayBtn.addEventListener('click', () => {
  if (!config.voiceNoteData) return;
  if (letterVoiceAudio.paused) {
    wasAmbientPlaying = soundscape.isPlaying;
    if (wasAmbientPlaying) {
      soundscape.stopAmbient();
      btnMusic.classList.remove('active');
      musicLabel.textContent = t('dockMuted');
    }
    letterVoiceAudio.play();
    letterVoicePlayBtn.textContent = t('voicePause');
  } else {
    letterVoiceAudio.pause();
    letterVoicePlayBtn.textContent = t('voicePlay');
  }
});
letterVoiceAudio.addEventListener('ended', () => {
  letterVoicePlayBtn.textContent = t('voicePlay');
  if (wasAmbientPlaying) {
    soundscape.startAmbient();
    btnMusic.classList.add('active');
    musicLabel.textContent = t('dockMusic');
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
  letterVoiceAudio.pause();
  letterModal.classList.add('hidden');
});
letterModal.addEventListener('click', (e) => {
  if (e.target === letterModal) {
    letterVoiceAudio.pause();
    letterModal.classList.add('hidden');
  }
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
document.getElementById('btn-download-qr-png').addEventListener('click', async () => {
  const url = buildCompactQrUrl(config);
  await downloadQrGiftCardPng({
    coupleNames: config.coupleNames,
    anniversaryTitle: config.anniversaryTitle,
    eyebrow: t('qrEyebrow'),
    url
  });
  showToast(config.lang === 'vi' ? 'Đã tải thiệp QR PNG!' : 'Printable QR Gift Card downloaded!');
});
document.getElementById('btn-copy-pro-link').addEventListener('click', async () => {
  const url = buildShareUrl(config);
  try {
    await navigator.clipboard.writeText(url);
    showToast(config.lang === 'vi' ? 'Đã sao chép đường dẫn kỷ niệm!' : 'Keepsake link copied!');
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
    document.querySelectorAll('.studio-tab').forEach((tEl) => tEl.classList.remove('active'));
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
inputPasscodePrompt.addEventListener('input', (e) => {
  config.passcodePrompt = e.target.value;
  saveConfig(config);
});
inputPasscodeAnswer.addEventListener('input', (e) => {
  config.passcodeAnswer = e.target.value;
  saveConfig(config);
});
document.getElementById('btn-passcode-pro').addEventListener('click', () => {
  openUpgradeModal(
    config.lang === 'vi'
      ? 'Khóa hộp kỷ niệm bằng một câu hỏi bí mật lãng mạn chỉ hai bạn biết.'
      : 'Lock your keepsake behind a romantic question only the two of you know the answer to.'
  );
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
inputCapsuleDate.addEventListener('input', (e) => {
  config.capsuleUnlockDate = e.target.value;
  capsulePeeked = false;
  updateTimeCapsuleView();
  saveConfig(config);
});
inputCapsuleMessage.addEventListener('input', (e) => {
  config.capsuleMessage = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});
inputCouponTitle.addEventListener('input', (e) => {
  config.couponTitle = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});
inputCouponNote.addEventListener('input', (e) => {
  config.couponNote = e.target.value;
  applyConfigToUI();
  saveConfig(config);
});

document.querySelectorAll('.mood-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    config.musicMood = chip.dataset.mood;
    soundscape.setMood(config.musicMood);
    if (!soundscape.isPlaying) {
      soundscape.startAmbient();
      btnMusic.classList.add('active');
      musicLabel.textContent = t('dockMusic');
    }
    applyConfigToUI();
    saveConfig(config);
  });
});

btnVoiceRecord.addEventListener('click', toggleVoiceRecording);
btnVoiceClear.addEventListener('click', () => {
  config.voiceNoteData = null;
  config.voiceNoteDuration = 0;
  saveConfig(config);
  syncVoiceUI();
  showToast(config.lang === 'vi' ? 'Đã xóa lời nhắn giọng nói' : 'Voice note removed');
});

document.querySelectorAll('.theme-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const chosen = chip.dataset.theme;
    const isFreeTheme = chosen === 'rosegold' || chosen === 'daylight';
    if (!config.isPro && !isFreeTheme) {
      startThemePreview(chosen);
      return;
    }
    config.theme = chosen;
    applyConfigToUI();
    scene.applyTheme(config.theme);
    saveConfig(config);
  });
});

document.querySelectorAll('.model-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const chosen = chip.dataset.centerpiece;
    if (!config.isPro && chosen !== 'heart') {
      startCenterpiecePreview(chosen);
      return;
    }
    config.centerpiece = chosen;
    applyConfigToUI();
    scene.setCenterpiece(chosen);
    saveConfig(config);
  });
});

document.getElementById('btn-qr-card').addEventListener('click', () => {
  if (!config.isPro) {
    openUpgradeModal(
      config.lang === 'vi'
        ? 'Tạo thiệp QR quét được sang trọng (tải PNG hoặc in) để kẹp vào bó hoa hay hộp quà.'
        : 'Generate a real scannable QR Gift Card (downloadable PNG or printable) to slip into flowers or an anniversary card.'
    );
    return;
  }
  studioBackdrop.classList.add('hidden');
  openQrGiftCardModal();
});

document.getElementById('btn-reset-defaults').addEventListener('click', () => {
  stopStoryTour();
  config = resetConfig();
  applyConfigToUI();
  scene.applyTheme(config.theme);
  scene.setCenterpiece(config.centerpiece);
  scene.updateMemories(config.memories);
  renderMemoriesEditor();
  updateCounter();
  showToast(config.lang === 'vi' ? 'Đã đặt lại mặc định' : 'Restored default keepsake');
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
    if (isCinemaMode) {
      exitCinemaMode();
      return;
    }
    letterVoiceAudio.pause();
    letterModal.classList.add('hidden');
    studioBackdrop.classList.add('hidden');
    upgradeModal.classList.add('hidden');
    qrModal.classList.add('hidden');
    wishModal.classList.add('hidden');
    quizModal.classList.add('hidden');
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
