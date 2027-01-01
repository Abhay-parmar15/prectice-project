/* ==========================================================================
   Persistent State Store (localStorage + JSON Export/Import + Image Helper)
   ========================================================================== */

import { DEFAULT_STATE } from './data.js';

const STORAGE_KEY = 'neha_birthday_world_v1';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      site: { ...DEFAULT_STATE.site, ...(parsed.site || {}) },
      memories: Array.isArray(parsed.memories) ? parsed.memories : clone(DEFAULT_STATE.memories),
      story: Array.isArray(parsed.story) ? parsed.story : clone(DEFAULT_STATE.story),
      letter: { ...DEFAULT_STATE.letter, ...(parsed.letter || {}) }
    };
  } catch {
    return clone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('Could not save state (storage may be full):', err);
    return false;
  }
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return clone(DEFAULT_STATE);
}

/**
 * Resize and compress an uploaded image File into a crisp JPEG DataURL
 * so it can persist cleanly in localStorage.
 */
export function fileToCompressedDataUrl(file, maxDim = 1280, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function exportStateJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'neha-birthday-memories-backup.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
