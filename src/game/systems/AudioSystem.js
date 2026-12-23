import { SaveSystem } from './SaveSystem.js';

const WORLD_SCALES = {
  farmland: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
  island: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33],
  autumn: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88],
  mountain: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
  desert: [261.63, 277.18, 329.63, 349.23, 392.0, 440.0],
  enchanted: [293.66, 349.23, 440.0, 523.25, 587.33, 659.25],
  menu: [261.63, 329.63, 392.0, 440.0, 523.25]
};

class AudioSystemClass {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.currentMusicKey = null;
    this.stepIndex = 0;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isSoundOn() {
    return SaveSystem.state.settings.soundEnabled !== false;
  }

  isMusicOn() {
    return SaveSystem.state.settings.musicEnabled !== false;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', volume = 0.12, delay = 0 }) {
    if (!this.isSoundOn()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone({ freq: 520, endFreq: 680, duration: 0.07, type: 'triangle', volume: 0.09 });
  }

  playStep() {
    this.playTone({ freq: 140 + Math.random() * 35, endFreq: 90, duration: 0.05, type: 'triangle', volume: 0.045 });
  }

  playJump() {
    this.playTone({ freq: 280, endFreq: 490, duration: 0.14, type: 'sine', volume: 0.1 });
  }

  playCollect() {
    this.playTone({ freq: 587, duration: 0.09, type: 'sine', volume: 0.11, delay: 0 });
    this.playTone({ freq: 880, duration: 0.14, type: 'sine', volume: 0.11, delay: 0.07 });
  }

  playCoin() {
    this.playTone({ freq: 987.77, duration: 0.08, type: 'triangle', volume: 0.12, delay: 0 });
    this.playTone({ freq: 1318.51, duration: 0.18, type: 'triangle', volume: 0.12, delay: 0.07 });
  }

  playDig() {
    this.playTone({ freq: 190, endFreq: 95, duration: 0.16, type: 'sawtooth', volume: 0.07 });
  }

  playWater() {
    this.playTone({ freq: 520, endFreq: 340, duration: 0.12, type: 'sine', volume: 0.08, delay: 0 });
    this.playTone({ freq: 620, endFreq: 420, duration: 0.12, type: 'sine', volume: 0.08, delay: 0.08 });
  }

  playPlant() {
    this.playTone({ freq: 392, duration: 0.1, type: 'triangle', volume: 0.1, delay: 0 });
    this.playTone({ freq: 523.25, duration: 0.16, type: 'sine', volume: 0.11, delay: 0.09 });
  }

  playTalk() {
    this.playTone({ freq: 440 + Math.random() * 80, duration: 0.06, type: 'sine', volume: 0.06 });
  }

  playTreeGrow() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.22, type: 'triangle', volume: 0.12, delay: idx * 0.09 });
    });
  }

  playWorldComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.32, type: 'triangle', volume: 0.13, delay: idx * 0.11 });
    });
  }

  playError() {
    this.playTone({ freq: 240, endFreq: 170, duration: 0.16, type: 'square', volume: 0.06 });
  }

  startMusic(key = 'menu') {
    this.currentMusicKey = key;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (!this.isMusicOn()) return;

    const scale = WORLD_SCALES[key] || WORLD_SCALES.menu;
    this.musicTimer = setInterval(() => {
      if (!this.isMusicOn()) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const pattern = [0, 2, 4, 2, 1, 3, 2, 0];
      const note = scale[pattern[this.stepIndex % pattern.length] % scale.length];
      this.stepIndex += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    }, 680);
  }

  syncMusic() {
    if (this.isMusicOn()) {
      this.startMusic(this.currentMusicKey || 'menu');
    } else if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const AudioSystem = new AudioSystemClass();
