/* ==========================================================================
   NEHA — A LITTLE WORLD OF US ❤️
   Main Interactive Application Controller
   ========================================================================== */

import { CATEGORIES } from './data.js';
import { loadState, saveState, resetState, fileToCompressedDataUrl, exportStateJson } from './store.js';
import { MusicController } from './music.js';
import { spawnRosePetals, ConfettiBurst } from './petals.js';
import {
  initScrollRibbon,
  initSparkles,
  observeReveals,
  initHeroTilt,
  initCursorSparkles,
  burstHeartsAt
} from './motion.js';

const SCREENS = ['envelope', 'home', 'memories', 'story', 'letter', 'surprise'];

let state = loadState();
let currentRoute = 'envelope';
let activeCategory = 'All';
let activeLightboxId = null;
let editingStoryId = null;
let pendingStoryImage = null;
let letterLang = 'both';
let letterIsOpen = false;
let candlesOut = new Set();
let toastTimer = null;

// Elements
const header = document.getElementById('siteHeader');
const footer = document.getElementById('siteFooter');
const musicPill = document.getElementById('musicPill');
const mobileNav = document.getElementById('mobileNav');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const toastEl = document.getElementById('toast');

// AmbientFX
spawnRosePetals(document.getElementById('petalsLayer'), 20);
initSparkles(document.getElementById('sparklesLayer'), 20);
initScrollRibbon();
initHeroTilt();
initCursorSparkles();
const confetti = new ConfettiBurst(document.getElementById('confettiCanvas'));

// Music Controller
const music = new MusicController(({ isPlaying, track, progress }) => {
  const playGlyph = isPlaying ? '❚❚' : '▶';
  const heroPlayBtn = document.getElementById('heroPlayBtn');
  const pillPlayBtn = document.getElementById('pillPlayBtn');
  const heroDisc = document.getElementById('heroDisc');
  const heroEq = document.getElementById('heroEq');
  const heroTrackName = document.getElementById('heroTrackName');
  const pillTrackName = document.getElementById('pillTrackName');
  const heroProgressBar = document.getElementById('heroProgressBar');

  if (heroPlayBtn) heroPlayBtn.textContent = playGlyph;
  if (pillPlayBtn) pillPlayBtn.textContent = playGlyph;
  if (heroDisc) heroDisc.classList.toggle('is-spinning', isPlaying);
  if (heroEq) heroEq.classList.toggle('is-playing', isPlaying);
  if (heroTrackName) heroTrackName.textContent = `${track.title} · ${track.artist}`;
  if (pillTrackName) pillTrackName.textContent = track.title;
  if (heroProgressBar) heroProgressBar.style.width = `${progress}%`;
});

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ==========================================================================
   Navigation & Screen Router
   ========================================================================== */
function goTo(route, updateHash = true) {
  if (!SCREENS.includes(route)) route = 'envelope';
  currentRoute = route;

  SCREENS.forEach((name) => {
    const el = document.getElementById(`screen-${name}`);
    if (el) el.classList.toggle('is-active', name === route);
  });

  const isEnvelope = route === 'envelope';
  const hideMiniPill = isEnvelope || route === 'home';
  header.classList.toggle('is-hidden', isEnvelope);
  footer.classList.toggle('is-hidden', isEnvelope);
  musicPill.classList.toggle('is-hidden', hideMiniPill);

  document.querySelectorAll('.nav-link[data-route]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.route === route);
  });

  mobileNav.classList.remove('is-open');
  mobileMenuBtn.setAttribute('aria-expanded', 'false');

  if (updateHash && window.location.hash !== `#${route}`) {
    history.pushState(null, '', `#${route}`);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
  requestAnimationFrame(() => observeReveals());
}

document.addEventListener('click', (e) => {
  const routeTarget = e.target.closest('[data-route]');
  if (routeTarget) {
    e.preventDefault();
    goTo(routeTarget.dataset.route);
  }
});

window.addEventListener('hashchange', () => {
  const h = window.location.hash.replace('#', '');
  if (SCREENS.includes(h)) goTo(h, false);
});

mobileMenuBtn.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('is-open');
  mobileMenuBtn.setAttribute('aria-expanded', String(open));
});

/* ==========================================================================
   Screen 1 — Secret 3D Envelope
   ========================================================================== */
const envelopeWrap = document.getElementById('envelopeWrap');
let envelopeOpening = false;

function openEnvelopeAndEnter() {
  if (envelopeOpening) return;
  envelopeOpening = true;
  envelopeWrap.classList.add('is-opening');

  // Start Vhalam Aavo Ne immediately when the card/envelope opens!
  music.playTrackById('vhalam-aavo-ne');

  setTimeout(() => {
    const rect = envelopeWrap.getBoundingClientRect();
    confetti.fire(rect.left + rect.width / 2, rect.top + rect.height / 2, 75);
  }, 380);

  setTimeout(() => {
    goTo('home');
    envelopeOpening = false;
    setTimeout(() => envelopeWrap.classList.remove('is-opening'), 500);
  }, 1180);
}

envelopeWrap.addEventListener('click', openEnvelopeAndEnter);
envelopeWrap.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnvelopeAndEnter();
  }
});
document.getElementById('openSurpriseBtn').addEventListener('click', openEnvelopeAndEnter);
document.getElementById('waxSealBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  openEnvelopeAndEnter();
});

/* ==========================================================================
   Site Branding & Hero Binding
   ========================================================================== */
function renderSiteCopy() {
  const s = state.site;
  document.getElementById('navBrandText').textContent = `${s.recipientName} · ${s.brandSubtitle}`;
  document.getElementById('footerTitle').textContent = `${s.recipientName} — ${s.brandSubtitle} ❤️`;
  document.getElementById('envelopeHeading').textContent = s.envelopeHeading;
  document.getElementById('envelopeSubtitle').textContent = s.envelopeSubtitle;
  document.getElementById('envelopeCardName').textContent = `For ${s.recipientName}`;
  document.getElementById('heroEyebrow').textContent = s.heroEyebrow;
  document.getElementById('heroTitle').innerHTML = s.heroTitle;
  document.getElementById('heroSubtitle').textContent = s.heroSubtitle;
  document.getElementById('heroNote').textContent = s.heroNote;
  document.getElementById('heroPhotoImg').src = s.heroPhoto;
  document.getElementById('heroTag').textContent = s.heroTag;
  document.getElementById('letterCoverTitle').textContent = `For My Dearest ${s.recipientName}`;
  document.getElementById('surpriseHeading').textContent = s.surpriseHeading;
  document.getElementById('surpriseWish').textContent = s.surpriseWish;
  document.getElementById('surpriseRevealTitle').textContent = s.surpriseRevealTitle;
  document.getElementById('surpriseRevealBody').textContent = s.surpriseRevealBody;
  document.getElementById('surpriseRevealSign').textContent = s.surpriseRevealSign;
}

// Hero music buttons
document.getElementById('heroPlayBtn').addEventListener('click', () => music.toggle());
document.getElementById('heroNextBtn').addEventListener('click', () => {
  music.next(true);
  showToast(`Playing: ${music.currentTrack.title}`);
});
document.getElementById('pillPlayBtn').addEventListener('click', () => music.toggle());
document.getElementById('pillNextBtn').addEventListener('click', () => {
  music.next(true);
  showToast(`Playing: ${music.currentTrack.title}`);
});
document.getElementById('heroProgressWrap').addEventListener('click', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const pct = ((e.clientX - rect.left) / rect.width) * 100;
  music.seek(pct);
});

// Swap Hero Photo
const heroPhotoInput = document.getElementById('heroPhotoInput');
document.getElementById('swapHeroPhotoBtn').addEventListener('click', () => heroPhotoInput.click());
document.getElementById('adminHeroPhotoBtn').addEventListener('click', () => heroPhotoInput.click());
heroPhotoInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const dataUrl = await fileToCompressedDataUrl(file, 1400, 0.86);
    state.site.heroPhoto = dataUrl;
    saveState(state);
    renderSiteCopy();
    showToast('Hero photo updated ♡');
  } catch {
    showToast('Could not load that image.');
  }
  e.target.value = '';
});

/* ==========================================================================
   Screen 3 — Our Memories (Filterable Masonry Polaroid Gallery)
   ========================================================================== */
function renderMemoryFilters() {
  const container = document.getElementById('memoryFilters');
  container.innerHTML = CATEGORIES.map((cat) => {
    const count = cat === 'All'
      ? state.memories.length
      : state.memories.filter((m) => m.category === cat).length;
    return `
      <button type="button" class="filter-pill ${activeCategory === cat ? 'is-active' : ''}"
              data-category="${escapeHtml(cat)}">
        ${escapeHtml(cat)} <span style="opacity:0.65;font-size:0.78em;">${count}</span>
      </button>
    `;
  }).join('');

  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderMemoryFilters();
      renderMasonryGallery();
    });
  });
}

function getFilteredMemories() {
  if (activeCategory === 'All') return state.memories;
  return state.memories.filter((m) => m.category === activeCategory);
}

function renderMasonryGallery() {
  const grid = document.getElementById('masonryGrid');
  const items = getFilteredMemories();

  if (items.length === 0) {
    grid.innerHTML = `
      <p style="text-align:center;color:var(--ink-soft);column-span:all;padding:36px 0;">
        No photos in "${escapeHtml(activeCategory)}" yet — click "+ Add Photo" to add one!
      </p>`;
    return;
  }

  grid.innerHTML = items.map((m, idx) => {
    const tilt = typeof m.tilt === 'number' ? m.tilt : (idx % 2 === 0 ? -1.1 : 1.1);
    const tapeRot = idx % 2 === 0 ? -2.5 : 2.2;
    return `
      <article class="polaroid-card" data-id="${escapeHtml(m.id)}"
               style="--tilt:${tilt}deg; --tape-rot:${tapeRot}deg;">
        <span class="polaroid-tape" aria-hidden="true"></span>
        <div class="polaroid-img-wrap">
          <img src="${escapeHtml(m.src)}" alt="${escapeHtml(m.caption)}" loading="lazy" />
          <button type="button" class="polaroid-fav ${m.loved ? 'is-loved' : ''}"
                  data-fav="${escapeHtml(m.id)}" aria-label="Favorite memory">
            ${m.loved ? '♥' : '♡'}
          </button>
        </div>
        <div class="polaroid-meta">
          <p class="polaroid-caption">${escapeHtml(m.caption)}</p>
          <div class="polaroid-foot">
            <span>${escapeHtml(m.category)}</span>
            <span class="polaroid-dot"></span>
            <span>${escapeHtml(m.dateLabel || 'Add a date')}</span>
            <span class="polaroid-dot"></span>
            <button type="button" class="polaroid-edit-btn" data-edit-mem="${escapeHtml(m.id)}">Edit</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.polaroid-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        e.stopPropagation();
        const rect = favBtn.getBoundingClientRect();
        const mem = state.memories.find((m) => m.id === favBtn.dataset.fav);
        if (mem && !mem.loved) burstHeartsAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
        toggleFavorite(favBtn.dataset.fav);
        return;
      }
      openLightbox(card.dataset.id);
    });
  });
  requestAnimationFrame(() => observeReveals('.polaroid-card'));
}

function toggleFavorite(id) {
  const mem = state.memories.find((m) => m.id === id);
  if (!mem) return;
  mem.loved = !mem.loved;
  saveState(state);
  renderMasonryGallery();
}

// Upload New Photos (Button & Drag-and-Drop)
const galleryUploadInput = document.getElementById('galleryUploadInput');
const uploadDropzone = document.getElementById('uploadDropzone');

document.getElementById('addPhotoBtn').addEventListener('click', () => galleryUploadInput.click());
document.getElementById('uploadBrowseBtn').addEventListener('click', () => galleryUploadInput.click());

async function handleUploadedFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
  if (!files.length) return;

  let added = 0;
  for (const file of files) {
    try {
      const dataUrl = await fileToCompressedDataUrl(file, 1280, 0.84);
      state.memories.unshift({
        id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        src: dataUrl,
        caption: 'A new favorite memory together.',
        category: activeCategory === 'All' ? 'Together' : activeCategory,
        dateLabel: 'Add a date',
        loved: true,
        tilt: (Math.random() - 0.5) * 2.6
      });
      added += 1;
    } catch {
      // skip invalid file
    }
  }
  if (added > 0) {
    saveState(state);
    renderMemoryFilters();
    renderMasonryGallery();
    showToast(`Added ${added} new ${added === 1 ? 'memory' : 'memories'} to the scrapbook ♡`);
  }
}

galleryUploadInput.addEventListener('change', (e) => {
  handleUploadedFiles(e.target.files);
  e.target.value = '';
});

['dragenter', 'dragover'].forEach((evt) => {
  uploadDropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    uploadDropzone.classList.add('is-dragover');
  });
});
['dragleave', 'drop'].forEach((evt) => {
  uploadDropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    uploadDropzone.classList.remove('is-dragover');
  });
});
uploadDropzone.addEventListener('drop', (e) => {
  handleUploadedFiles(e.dataTransfer?.files);
});

/* ==========================================================================
   Full-Screen Lightbox Viewer
   ========================================================================== */
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightboxImg');
const lbCaptionInput = document.getElementById('lbCaptionInput');
const lbCategorySelect = document.getElementById('lbCategorySelect');
const lbDateInput = document.getElementById('lbDateInput');
const lbReplaceInput = document.getElementById('lbReplaceInput');

lbCategorySelect.innerHTML = CATEGORIES.filter((c) => c !== 'All')
  .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

function openLightbox(id) {
  const mem = state.memories.find((m) => m.id === id);
  if (!mem) return;
  activeLightboxId = id;
  lbImg.src = mem.src;
  lbImg.alt = mem.caption;
  lbCaptionInput.value = mem.caption;
  lbCategorySelect.value = mem.category;
  lbDateInput.value = mem.dateLabel || '';
  lightbox.classList.add('is-open');
}

function closeLightbox() {
  lightbox.classList.remove('is-open');
  activeLightboxId = null;
}

function stepLightbox(dir) {
  const list = getFilteredMemories();
  const idx = list.findIndex((m) => m.id === activeLightboxId);
  if (idx === -1 || list.length === 0) return;
  const next = list[(idx + dir + list.length) % list.length];
  openLightbox(next.id);
}

document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
document.getElementById('lightboxPrev').addEventListener('click', () => stepLightbox(-1));
document.getElementById('lightboxNext').addEventListener('click', () => stepLightbox(1));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});

document.getElementById('lbSaveBtn').addEventListener('click', () => {
  const mem = state.memories.find((m) => m.id === activeLightboxId);
  if (!mem) return;
  mem.caption = lbCaptionInput.value.trim() || 'A special moment together.';
  mem.category = lbCategorySelect.value;
  mem.dateLabel = lbDateInput.value.trim() || 'Add a date';
  saveState(state);
  renderMemoryFilters();
  renderMasonryGallery();
  showToast('Polaroid updated ♡');
});

document.getElementById('lbReplaceBtn').addEventListener('click', () => lbReplaceInput.click());
lbReplaceInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  const mem = state.memories.find((m) => m.id === activeLightboxId);
  if (!file || !mem) return;
  try {
    mem.src = await fileToCompressedDataUrl(file, 1280, 0.85);
    lbImg.src = mem.src;
    saveState(state);
    renderMasonryGallery();
    showToast('Photo replaced ♡');
  } catch {
    showToast('Could not replace photo.');
  }
  e.target.value = '';
});

document.getElementById('lbDeleteBtn').addEventListener('click', () => {
  if (!activeLightboxId) return;
  state.memories = state.memories.filter((m) => m.id !== activeLightboxId);
  saveState(state);
  closeLightbox();
  renderMemoryFilters();
  renderMasonryGallery();
  showToast('Memory removed from gallery.');
});

/* ==========================================================================
   Screen 4 — Our Love Story Timeline
   ========================================================================== */
function renderTimeline() {
  const container = document.getElementById('timelineContainer');
  container.innerHTML = state.story.map((item, idx) => `
    <article class="timeline-item ${idx % 2 === 1 ? 'is-flipped' : ''}">
      <span class="timeline-marker" aria-hidden="true"></span>
      <div class="timeline-media">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
      </div>
      <div class="timeline-card">
        <span class="timeline-date">♡ ${escapeHtml(item.date || 'Add your date')}</span>
        <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
        <p class="timeline-text">${escapeHtml(item.text)}</p>
        <div class="timeline-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-edit-story="${escapeHtml(item.id)}">
            Edit Chapter
          </button>
        </div>
      </div>
    </article>
  `).join('');

  container.querySelectorAll('[data-edit-story]').forEach((btn) => {
    btn.addEventListener('click', () => openStoryModal(btn.dataset.editStory));
  });
  requestAnimationFrame(() => observeReveals('.timeline-item'));
}

const storyModal = document.getElementById('storyModal');
const storyDateInput = document.getElementById('storyDateInput');
const storyExactDate = document.getElementById('storyExactDate');
const storyMonthDate = document.getElementById('storyMonthDate');
const storyDateFormat = document.getElementById('storyDateFormat');
const storyExactWrap = document.getElementById('storyExactWrap');
const storyMonthWrap = document.getElementById('storyMonthWrap');
const storyCustomWrap = document.getElementById('storyCustomWrap');
const storyDatePreview = document.getElementById('storyDatePreview');
const storyTitleInput = document.getElementById('storyTitleInput');
const storyTextInput = document.getElementById('storyTextInput');
const storyPhotoSelect = document.getElementById('storyPhotoSelect');
const storyPhotoUpload = document.getElementById('storyPhotoUpload');
const storyPhotoPreview = document.getElementById('storyPhotoPreview');
const storyDeleteBtn = document.getElementById('storyDeleteBtn');
const dateModeBtns = Array.from(document.querySelectorAll('[data-date-mode]'));

let storyDateMode = 'exact';

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

function formatStoryDate(mode, exactVal, monthVal, customVal, fmt = 'long') {
  if (mode === 'exact' && exactVal) {
    const parts = exactVal.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const [y, m, d] = parts;
      const dd = String(d).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      if (fmt === 'short') return `${d} ${MONTH_NAMES_SHORT[m - 1]} ${y}`;
      if (fmt === 'us') return `${MONTH_NAMES_SHORT[m - 1]} ${d}, ${y}`;
      if (fmt === 'numeric') return `${dd}/${mm}/${y}`;
      if (fmt === 'dayMonth') return `${d} ${MONTH_NAMES_SHORT[m - 1]}`;
      return `${d} ${MONTH_NAMES_FULL[m - 1]} ${y}`;
    }
  }
  if (mode === 'month' && monthVal) {
    const parts = monthVal.split('-').map(Number);
    if (parts.length === 2 && !parts.some(Number.isNaN)) {
      const [y, m] = parts;
      return `${MONTH_NAMES_FULL[m - 1]} ${y}`;
    }
  }
  if (mode === 'custom' && customVal && customVal.trim()) {
    return customVal.trim();
  }
  return 'Add your date';
}

function setStoryDateMode(mode) {
  storyDateMode = mode;
  dateModeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.dateMode === mode));
  storyExactWrap.hidden = mode !== 'exact';
  storyMonthWrap.hidden = mode !== 'month';
  storyCustomWrap.hidden = mode !== 'custom';
  updateStoryDatePreview();
}

function updateStoryDatePreview() {
  const formatted = formatStoryDate(
    storyDateMode,
    storyExactDate.value,
    storyMonthDate.value,
    storyDateInput.value,
    storyDateFormat.value
  );
  storyDatePreview.textContent = `♡ ${formatted}`;
}

dateModeBtns.forEach((btn) => {
  btn.addEventListener('click', () => setStoryDateMode(btn.dataset.dateMode));
});
[storyExactDate, storyMonthDate, storyDateInput, storyDateFormat].forEach((el) => {
  el.addEventListener('input', updateStoryDatePreview);
  el.addEventListener('change', updateStoryDatePreview);
});

document.getElementById('storyClearDateBtn').addEventListener('click', () => {
  storyExactDate.value = '';
  storyMonthDate.value = '';
  storyDateInput.value = '';
  updateStoryDatePreview();
});

document.getElementById('storyUploadTriggerBtn').addEventListener('click', () => {
  storyPhotoUpload.click();
});

storyPhotoSelect.addEventListener('change', () => {
  pendingStoryImage = null;
  storyPhotoPreview.src = storyPhotoSelect.value;
});

function openStoryModal(id = null) {
  editingStoryId = id;
  pendingStoryImage = null;
  storyPhotoUpload.value = '';

  const options = state.memories.map((m, i) =>
    `<option value="${escapeHtml(m.src)}">Photo ${i + 1}: ${escapeHtml(m.caption.slice(0, 38))}</option>`
  ).join('');
  storyPhotoSelect.innerHTML = options;

  if (id) {
    const ch = state.story.find((s) => s.id === id);
    if (!ch) return;
    document.getElementById('storyModalHeading').textContent = 'Edit Memory Chapter';
    storyExactDate.value = ch.dateMode === 'exact' ? (ch.dateValue || '') : '';
    storyMonthDate.value = ch.dateMode === 'month' ? (ch.dateValue || '') : '';
    storyDateFormat.value = ch.dateFormat || 'long';
    storyDateInput.value = ch.dateMode === 'custom'
      ? (ch.dateValue || ch.date || '')
      : (ch.date && ch.date !== 'Add your date' ? ch.date : '');

    if (ch.dateMode === 'exact' || ch.dateMode === 'month' || ch.dateMode === 'custom') {
      setStoryDateMode(ch.dateMode);
    } else if (ch.date && ch.date !== 'Add your date') {
      setStoryDateMode('custom');
    } else {
      setStoryDateMode('exact');
    }

    storyTitleInput.value = ch.title;
    storyTextInput.value = ch.text;

    const match = Array.from(storyPhotoSelect.options).some((opt) => opt.value === ch.image);
    if (!match && ch.image) {
      const customOpt = document.createElement('option');
      customOpt.value = ch.image;
      customOpt.textContent = 'Current Chapter Photo';
      storyPhotoSelect.prepend(customOpt);
    }
    storyPhotoSelect.value = ch.image;
    storyPhotoPreview.src = ch.image;
    storyDeleteBtn.style.display = 'inline-flex';
  } else {
    document.getElementById('storyModalHeading').textContent = 'Add Memory Chapter';
    storyExactDate.value = '';
    storyMonthDate.value = '';
    storyDateFormat.value = 'long';
    storyDateInput.value = '';
    setStoryDateMode('exact');
    storyTitleInput.value = '';
    storyTextInput.value = '';
    storyPhotoPreview.src = storyPhotoSelect.value || state.site.heroPhoto;
    storyDeleteBtn.style.display = 'none';
  }
  updateStoryDatePreview();
  storyModal.classList.add('is-open');
}

function closeStoryModal() {
  storyModal.classList.remove('is-open');
  editingStoryId = null;
  pendingStoryImage = null;
}

document.getElementById('addStoryBtn').addEventListener('click', () => openStoryModal(null));
document.getElementById('storyModalClose').addEventListener('click', closeStoryModal);
document.getElementById('storyCancelBtn').addEventListener('click', closeStoryModal);
storyModal.addEventListener('click', (e) => {
  if (e.target === storyModal) closeStoryModal();
});

storyPhotoUpload.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    pendingStoryImage = await fileToCompressedDataUrl(file, 1200, 0.84);
    storyPhotoPreview.src = pendingStoryImage;
    showToast('Custom chapter photo ready!');
  } catch {
    showToast('Could not read uploaded image.');
  }
});

document.getElementById('storySaveBtn').addEventListener('click', () => {
  const dateValue =
    storyDateMode === 'exact'
      ? storyExactDate.value
      : storyDateMode === 'month'
        ? storyMonthDate.value
        : storyDateInput.value.trim();
  const dateFormat = storyDateFormat.value;
  const date = formatStoryDate(
    storyDateMode,
    storyExactDate.value,
    storyMonthDate.value,
    storyDateInput.value,
    dateFormat
  );
  const title = storyTitleInput.value.trim() || 'A Special Chapter';
  const text = storyTextInput.value.trim() || 'Write the story behind this memory.';
  const image = pendingStoryImage || storyPhotoSelect.value || state.site.heroPhoto;

  if (editingStoryId) {
    const ch = state.story.find((s) => s.id === editingStoryId);
    if (ch) {
      ch.date = date;
      ch.dateMode = storyDateMode;
      ch.dateValue = dateValue;
      ch.dateFormat = dateFormat;
      ch.title = title;
      ch.text = text;
      ch.image = image;
    }
    showToast('Chapter updated ♡');
  } else {
    state.story.push({
      id: `story-${Date.now()}`,
      date,
      dateMode: storyDateMode,
      dateValue,
      dateFormat,
      title,
      text,
      image
    });
    showToast('New chapter added to Our Story ♡');
  }
  saveState(state);
  renderTimeline();
  closeStoryModal();
});

storyDeleteBtn.addEventListener('click', () => {
  if (!editingStoryId) return;
  state.story = state.story.filter((s) => s.id !== editingStoryId);
  saveState(state);
  renderTimeline();
  closeStoryModal();
  showToast('Chapter removed.');
});

/* ==========================================================================
   Screen 5 — Love Letter (English + Gujarati Bilingual Parchment)
   ========================================================================== */
const letterCover = document.getElementById('letterCover');
const letterPaper = document.getElementById('letterPaper');
const foldLetterBtn = document.getElementById('foldLetterBtn');

function renderLetter() {
  const l = state.letter;
  document.getElementById('letterSalutation').textContent = l.salutation;
  const enEl = document.getElementById('letterBodyEn');
  const guEl = document.getElementById('letterBodyGu');
  const divEl = document.getElementById('letterDivider');

  enEl.textContent = l.bodyEn;
  guEl.textContent = l.bodyGu;

  enEl.style.display = letterLang === 'gu' ? 'none' : 'block';
  guEl.style.display = letterLang === 'en' ? 'none' : 'block';
  divEl.style.display = letterLang === 'both' ? 'block' : 'none';

  document.getElementById('letterClosingLabel').textContent = l.closingLabel;
  document.getElementById('letterSignature').textContent = l.signature;
}

function setLetterOpen(open) {
  letterIsOpen = open;
  letterCover.style.display = open ? 'none' : 'flex';
  letterPaper.classList.toggle('is-open', open);
  foldLetterBtn.hidden = !open;
}

letterCover.addEventListener('click', () => setLetterOpen(true));
letterCover.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    setLetterOpen(true);
  }
});
foldLetterBtn.addEventListener('click', () => setLetterOpen(false));

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    letterLang = btn.dataset.lang;
    document.querySelectorAll('.lang-btn').forEach((b) =>
      b.classList.toggle('is-active', b === btn)
    );
    renderLetter();
    if (!letterIsOpen) setLetterOpen(true);
  });
});

// Letter Edit Modal
const letterModal = document.getElementById('letterModal');
function openLetterModal() {
  const l = state.letter;
  document.getElementById('editSalutation').value = l.salutation;
  document.getElementById('editBodyEn').value = l.bodyEn;
  document.getElementById('editBodyGu').value = l.bodyGu;
  document.getElementById('editClosingLabel').value = l.closingLabel;
  document.getElementById('editSignature').value = l.signature;
  letterModal.classList.add('is-open');
}
function closeLetterModal() {
  letterModal.classList.remove('is-open');
}

document.getElementById('editLetterBtn').addEventListener('click', openLetterModal);
document.getElementById('letterModalClose').addEventListener('click', closeLetterModal);
document.getElementById('letterCancelBtn').addEventListener('click', closeLetterModal);
letterModal.addEventListener('click', (e) => {
  if (e.target === letterModal) closeLetterModal();
});
document.getElementById('letterSaveBtn').addEventListener('click', () => {
  state.letter.salutation = document.getElementById('editSalutation').value.trim() || 'My Dearest Neha,';
  state.letter.bodyEn = document.getElementById('editBodyEn').value;
  state.letter.bodyGu = document.getElementById('editBodyGu').value;
  state.letter.closingLabel = document.getElementById('editClosingLabel').value.trim() || 'With all my love,';
  state.letter.signature = document.getElementById('editSignature').value.trim() || 'Always Yours ❤️';
  saveState(state);
  renderLetter();
  setLetterOpen(true);
  closeLetterModal();
  showToast('Love letter saved ♡');
});

/* ==========================================================================
   Screen 6 — Final Birthday Surprise (Interactive Cake & Candles)
   ========================================================================== */
const flameGroups = Array.from(document.querySelectorAll('.candle-flame-group'));
const smokeCircles = Array.from(document.querySelectorAll('.candle-smoke'));
const cakeShowcase = document.getElementById('cakeShowcase');
const candleHalo = document.getElementById('candleHalo');
const surpriseReveal = document.getElementById('surpriseReveal');
const surpriseHint = document.getElementById('surpriseHint');
const blowCandlesBtn = document.getElementById('blowCandlesBtn');
const relightCandlesBtn = document.getElementById('relightCandlesBtn');

function extinguishCandle(idx) {
  if (candlesOut.has(idx)) return;
  candlesOut.add(idx);
  flameGroups[idx]?.classList.add('is-out');
  const smoke = smokeCircles[idx];
  if (smoke) {
    smoke.classList.remove('is-puffing');
    void smoke.offsetWidth;
    smoke.classList.add('is-puffing');
  }
  if (candlesOut.size === flameGroups.length) {
    onAllCandlesOut();
  }
}

function onAllCandlesOut() {
  cakeShowcase.classList.remove('is-glowing');
  if (candleHalo) candleHalo.style.opacity = '0.2';
  surpriseReveal.classList.add('is-revealed');
  surpriseHint.textContent = '✨ Wish made! May every dream come true this year.';
  blowCandlesBtn.hidden = true;
  relightCandlesBtn.hidden = false;

  const rect = cakeShowcase.getBoundingClientRect();
  confetti.fire(rect.left + rect.width / 2, rect.top + rect.height * 0.35, 140);
  setTimeout(() => {
    confetti.fire(window.innerWidth * 0.25, window.innerHeight * 0.35, 65);
    confetti.fire(window.innerWidth * 0.75, window.innerHeight * 0.35, 65);
  }, 380);

  setTimeout(() => {
    surpriseReveal.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 550);
}

function blowAllCandles() {
  flameGroups.forEach((_, idx) => {
    setTimeout(() => extinguishCandle(idx), idx * 140);
  });
}

function relightCandles() {
  candlesOut.clear();
  flameGroups.forEach((g) => g.classList.remove('is-out'));
  smokeCircles.forEach((s) => s.classList.remove('is-puffing'));
  cakeShowcase.classList.add('is-glowing');
  if (candleHalo) candleHalo.style.opacity = '1';
  surpriseReveal.classList.remove('is-revealed');
  surpriseHint.textContent = 'Close your eyes, make a wish, and tap each flame — or press the button below.';
  blowCandlesBtn.hidden = false;
  relightCandlesBtn.hidden = true;
}

flameGroups.forEach((g) => {
  const idx = Number(g.dataset.candle);
  g.addEventListener('click', () => extinguishCandle(idx));
  g.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      extinguishCandle(idx);
    }
  });
});

blowCandlesBtn.addEventListener('click', blowAllCandles);
relightCandlesBtn.addEventListener('click', relightCandles);
document.getElementById('celebrateAgainBtn').addEventListener('click', () => {
  confetti.fire(window.innerWidth / 2, window.innerHeight * 0.35, 130);
});
document.getElementById('replayStoryBtn').addEventListener('click', () => {
  relightCandles();
  setLetterOpen(false);
  goTo('envelope');
});

/* ==========================================================================
   Personalization / Admin Slide-Over Drawer
   ========================================================================== */
const adminDrawer = document.getElementById('adminDrawer');
const adminBackdrop = document.getElementById('adminBackdrop');

function openAdminDrawer() {
  const s = state.site;
  document.getElementById('adminName').value = s.recipientName;
  document.getElementById('adminEnvelopeHeading').value = s.envelopeHeading;
  document.getElementById('adminHeroSubtitle').value = s.heroSubtitle;
  document.getElementById('adminHeroNote').value = s.heroNote;
  document.getElementById('adminSurpriseWish').value = s.surpriseWish;
  document.getElementById('adminRevealBody').value = s.surpriseRevealBody;
  document.getElementById('adminRevealSign').value = s.surpriseRevealSign;
  adminDrawer.classList.add('is-open');
  adminBackdrop.classList.add('is-open');
}

function closeAdminDrawer() {
  adminDrawer.classList.remove('is-open');
  adminBackdrop.classList.remove('is-open');
}

document.getElementById('openAdminBtn').addEventListener('click', openAdminDrawer);
document.getElementById('footerAdminBtn').addEventListener('click', openAdminDrawer);
document.getElementById('closeAdminBtn').addEventListener('click', closeAdminDrawer);
adminBackdrop.addEventListener('click', closeAdminDrawer);

document.getElementById('adminSaveBtn').addEventListener('click', () => {
  const name = document.getElementById('adminName').value.trim() || 'Neha';
  state.site.recipientName = name;
  state.site.heroTitle = `Happy Birthday, <em>${escapeHtml(name)}!</em>`;
  state.site.envelopeHeading = document.getElementById('adminEnvelopeHeading').value.trim() || `Hey ${name}...`;
  state.site.heroSubtitle = document.getElementById('adminHeroSubtitle').value.trim() || state.site.heroSubtitle;
  state.site.heroNote = document.getElementById('adminHeroNote').value.trim() || state.site.heroNote;
  state.site.surpriseWish = document.getElementById('adminSurpriseWish').value.trim() || state.site.surpriseWish;
  state.site.surpriseRevealBody = document.getElementById('adminRevealBody').value.trim() || state.site.surpriseRevealBody;
  state.site.surpriseRevealSign = document.getElementById('adminRevealSign').value.trim() || state.site.surpriseRevealSign;
  saveState(state);
  renderSiteCopy();
  showToast('Personalization saved ♡');
  closeAdminDrawer();
});

document.getElementById('exportBackupBtn').addEventListener('click', () => {
  exportStateJson(state);
  showToast('Backup JSON downloaded!');
});

const importBackupInput = document.getElementById('importBackupInput');
document.getElementById('importBackupBtn').addEventListener('click', () => importBackupInput.click());
importBackupInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (parsed.site && Array.isArray(parsed.memories)) {
        state = parsed;
        saveState(state);
        renderAll();
        showToast('Backup restored ♡');
      } else {
        showToast('Invalid backup file.');
      }
    } catch {
      showToast('Could not parse JSON backup.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

document.getElementById('resetDefaultsBtn').addEventListener('click', () => {
  if (!confirm('Reset all edits, custom captions, and uploaded photos back to defaults?')) return;
  state = resetState();
  activeCategory = 'All';
  renderAll();
  showToast('Reset to defaults.');
  closeAdminDrawer();
});

/* ==========================================================================
   Initial Render & Route Boot
   ========================================================================== */
function renderAll() {
  renderSiteCopy();
  renderMemoryFilters();
  renderMasonryGallery();
  renderTimeline();
  renderLetter();
  requestAnimationFrame(() => observeReveals());
}

renderAll();

const initialHash = window.location.hash.replace('#', '');
if (SCREENS.includes(initialHash)) {
  goTo(initialHash, false);
} else {
  goTo('envelope', false);
}
