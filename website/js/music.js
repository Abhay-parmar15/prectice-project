/* ==========================================================================
   Background Music Controller (Dual-Track MP3 + Smooth Fade-In)
   ========================================================================== */

import { TRACKS } from './data.js';

export class MusicController {
  constructor(onChange) {
    this.tracks = TRACKS;
    this.index = 0;
    this.audio = new Audio();
    this.audio.loop = false;
    this.audio.preload = 'metadata';
    this.audio.volume = 0;
    this.targetVolume = 0.45;
    this.isPlaying = false;
    this.fadeTimer = null;
    this.onChange = onChange || (() => {});

    this.loadTrack(0, false);

    this.audio.addEventListener('ended', () => {
      this.next(true);
    });

    this.audio.addEventListener('timeupdate', () => {
      this.emit();
    });

    this.audio.addEventListener('error', () => {
      this.isPlaying = false;
      this.emit();
    });
  }

  get currentTrack() {
    return this.tracks[this.index];
  }

  get progress() {
    if (!this.audio.duration || Number.isNaN(this.audio.duration)) return 0;
    return Math.min(100, (this.audio.currentTime / this.audio.duration) * 100);
  }

  loadTrack(i, autoPlay = false) {
    this.index = (i + this.tracks.length) % this.tracks.length;
    this.audio.src = this.currentTrack.src;
    this.audio.load();
    this.emit();
    if (autoPlay) this.play();
  }

  fadeTo(target, durationMs = 900) {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    const start = this.audio.volume;
    const steps = 18;
    const stepMs = durationMs / steps;
    let step = 0;
    this.fadeTimer = setInterval(() => {
      step += 1;
      const t = step / steps;
      this.audio.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (step >= steps) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, stepMs);
  }

  async play() {
    try {
      await this.audio.play();
      this.isPlaying = true;
      this.fadeTo(this.targetVolume, 1000);
      this.emit();
      return true;
    } catch {
      this.isPlaying = false;
      this.emit();
      return false;
    }
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.emit();
  }

  toggle() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  next(autoPlay = this.isPlaying) {
    this.loadTrack(this.index + 1, autoPlay);
  }

  playTrackById(id) {
    const idx = this.tracks.findIndex((t) => t.id === id);
    if (idx === -1) return;
    this.loadTrack(idx, true);
  }

  seek(percent) {
    if (!this.audio.duration || Number.isNaN(this.audio.duration)) return;
    this.audio.currentTime = (Math.max(0, Math.min(100, percent)) / 100) * this.audio.duration;
    this.emit();
  }

  emit() {
    this.onChange({
      isPlaying: this.isPlaying,
      track: this.currentTrack,
      progress: this.progress
    });
  }
}
