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

const SOFT_GROUND = new Set(['grass', 'leaves', 'moss', 'snow', 'sand', 'dune']);

// How high each character talks
const VOICE_PITCH = {
  npc_farmer: 230, npc_gardener: 470, npc_merchant: 300, npc_explorer: 390, npc_fisherman: 200,
  npc_forest_keeper: 250, npc_fairy: 820, npc_mysterious_guide: 280, npc_the_shadow: 150
};

/** Random factor around 1, so that repeated sounds never quite match. */
const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount;

const ANIMAL_CALLS = {
  animal_bird(a) {
    for (const [delay, freq] of [[0, 2300], [0.11, 2700], [0.2, 2500], [0.27, 3000]]) {
      a.playTone({ freq: freq * vary(0.05), endFreq: freq * 1.3, duration: 0.07, volume: 0.06, delay });
    }
  },
  animal_squirrel(a) {
    for (let i = 0; i < 6; i++) a.playTone({ freq: 1500 * vary(0.08), endFreq: 950, duration: 0.035, type: 'triangle', volume: 0.075, delay: i * 0.06 });
  },
  animal_rabbit(a) {
    for (let i = 0; i < 3; i++) a.playNoise({ freq: 1900, q: 2, duration: 0.05, volume: 0.09, delay: i * 0.09 });
    a.playTone({ freq: 1150, endFreq: 1500, duration: 0.08, volume: 0.05, delay: 0.3 });
  },
  animal_fox(a) {
    for (const delay of [0, 0.17]) {
      a.playTone({ freq: 520 * vary(0.05), endFreq: 780, duration: 0.05, type: 'triangle', volume: 0.09, delay });
      a.playTone({ freq: 760, endFreq: 380, duration: 0.09, type: 'sawtooth', volume: 0.04, delay: delay + 0.04 });
    }
  },
  animal_owl(a) {
    for (const [delay, duration] of [[0, 0.16], [0.24, 0.42]]) a.playTone({ freq: 370, endFreq: 320, duration, volume: 0.13, delay });
  },
  animal_turtle(a) {
    a.playTone({ freq: 170, endFreq: 240, duration: 0.22, type: 'triangle', volume: 0.12 });
    a.playTone({ freq: 220, endFreq: 150, duration: 0.3, type: 'triangle', volume: 0.1, delay: 0.22 });
  }
};

// Different ways a foot can land on each surface: thud(freq, volume, duration, delay, type),
// hiss(freq, endFreq, volume, duration, options) and grit(count, freq, volume, span, options)
const SANDY = [
  ({ thud, hiss }) => { thud(95, 0.07); hiss(1500, 700, 0.11, 0.17, { attack: 0.03, q: 0.5 }); },
  ({ hiss }) => { hiss(900, 1700, 0.09, 0.12, { attack: 0.05, q: 0.5 }); hiss(1600, 600, 0.08, 0.16, { delay: 0.08, q: 0.5 }); },
  ({ thud, hiss, grit }) => { thud(80, 0.12, 0.1); hiss(800, 400, 0.12, 0.1); grit(5, 2600, 0.04, 0.16, { delay: 0.05 }); },
  ({ thud, hiss }) => { thud(110, 0.05); hiss(2300, 1100, 0.08, 0.24, { attack: 0.02, q: 0.4 }); }
];
const STEP_TAKES = {
  grass: [
    // Brushing past twice, a firm pat, one long swish, a crisp rustle, and barely anything
    ({ thud, hiss }) => { thud(105, 0.08); hiss(3400, 2200, 0.12, 0.09); hiss(4600, 3000, 0.075, 0.1, { attack: 0.025, delay: 0.045 }); },
    ({ thud, hiss }) => { thud(88, 0.17, 0.09); hiss(1500, 800, 0.08, 0.06); },
    ({ thud, hiss }) => { thud(115, 0.05); hiss(2300, 4600, 0.11, 0.2, { attack: 0.07 }); },
    ({ thud, hiss, grit }) => { thud(100, 0.09); hiss(2800, 1800, 0.06, 0.07); grit(6, 4300, 0.1, 0.12); },
    ({ thud, hiss }) => { thud(130, 0.07, 0.05); hiss(5200, 3800, 0.09, 0.06); }
  ],
  path: [
    ({ thud, hiss, grit }) => { thud(125, 0.15); hiss(520, 260, 0.13, 0.07); grit(3, 1900, 0.06, 0.05, { delay: 0.015 }); },
    ({ thud, hiss }) => { thud(98, 0.2, 0.1); hiss(380, 210, 0.1, 0.09); },
    ({ thud, hiss, grit }) => { thud(140, 0.09, 0.05); hiss(1100, 600, 0.12, 0.13, { attack: 0.03 }); grit(5, 2500, 0.07, 0.11, { delay: 0.03 }); },
    ({ thud, hiss }) => { thud(150, 0.12, 0.05); thud(112, 0.09, 0.06, 0.05); hiss(700, 420, 0.07, 0.05, { delay: 0.05 }); }
  ],
  wood: [
    ({ thud, hiss }) => { thud(210, 0.13, 0.11); thud(430, 0.05, 0.05, 0, 'triangle'); hiss(900, 800, 0.09, 0.03, { attack: 0.004, q: 2 }); },
    ({ thud, hiss }) => { thud(165, 0.18, 0.15); hiss(600, 400, 0.08, 0.04, { attack: 0.004, q: 2 }); },
    ({ thud, hiss }) => { thud(260, 0.1, 0.07); thud(560, 0.06, 0.04, 0, 'triangle'); hiss(1500, 1200, 0.1, 0.025, { attack: 0.003, q: 2 }); },
    // A loose plank answers
    ({ thud, hiss }) => { thud(190, 0.13, 0.1); thud(310, 0.07, 0.07, 0.07, 'triangle'); hiss(1100, 900, 0.06, 0.03, { q: 3, delay: 0.07 }); }
  ],
  stone: [
    ({ thud, hiss }) => { thud(150, 0.07, 0.05); hiss(2300, 2100, 0.24, 0.035, { attack: 0.001, q: 3 }); thud(880, 0.025, 0.03, 0, 'triangle'); },
    ({ thud, hiss }) => { thud(120, 0.12, 0.06); hiss(1500, 1200, 0.2, 0.04, { attack: 0.001, q: 3 }); },
    ({ thud, hiss }) => { hiss(3000, 2700, 0.2, 0.025, { attack: 0.001, q: 4 }); hiss(2100, 1900, 0.14, 0.03, { attack: 0.001, q: 3, delay: 0.045 }); thud(160, 0.06, 0.05); },
    ({ thud, hiss, grit }) => { thud(140, 0.09, 0.05); hiss(1900, 1100, 0.13, 0.09, { attack: 0.004, q: 1 }); grit(3, 3200, 0.08, 0.07, { delay: 0.03 }); }
  ],
  sand: SANDY,
  dune: SANDY,
  snow: [
    ({ thud, hiss, grit }) => { thud(110, 0.06); hiss(900, 1500, 0.14, 0.13, { attack: 0.02, q: 1.6 }); grit(7, 2400, 0.15, 0.12, { q: 2 }); },
    // Squeaky, powdery, then crusty
    ({ thud, hiss }) => { thud(100, 0.08); hiss(1300, 2100, 0.15, 0.15, { attack: 0.05, q: 5 }); hiss(700, 1000, 0.08, 0.12, { attack: 0.03 }); },
    ({ thud, hiss }) => { thud(85, 0.13, 0.1); hiss(650, 380, 0.15, 0.13, { attack: 0.025 }); },
    ({ thud, grit }) => { thud(120, 0.08); grit(5, 3000, 0.2, 0.06, { q: 3 }); grit(6, 1900, 0.13, 0.13, { q: 2, delay: 0.06 }); }
  ],
  leaves: [
    ({ thud, hiss, grit }) => { thud(110, 0.07); hiss(3000, 2000, 0.05, 0.12); grit(8, 3800, 0.12, 0.15); },
    ({ thud, grit }) => { thud(95, 0.1); grit(5, 2500, 0.19, 0.07, { q: 2.5 }); },
    ({ thud, hiss, grit }) => { thud(120, 0.04); hiss(2200, 4200, 0.09, 0.22, { attack: 0.08 }); grit(5, 4800, 0.08, 0.2, { delay: 0.04 }); },
    ({ thud, hiss, grit }) => { thud(85, 0.15, 0.1); hiss(1400, 900, 0.07, 0.08); grit(3, 3300, 0.1, 0.12, { delay: 0.07 }); }
  ],
  moss: [
    ({ thud, hiss }) => { thud(100, 0.12, 0.1); hiss(700, 420, 0.1, 0.11, { attack: 0.02 }); hiss(2200, 2000, 0.03, 0.08, { attack: 0.02 }); },
    ({ thud, hiss }) => { thud(80, 0.17, 0.13); hiss(420, 300, 0.08, 0.1, { attack: 0.02 }); },
    // A little squelch
    ({ thud, hiss }) => { thud(115, 0.08); hiss(450, 1300, 0.13, 0.11, { attack: 0.03, q: 3 }); },
    ({ thud, hiss, grit }) => { thud(105, 0.09, 0.07); hiss(2600, 1700, 0.06, 0.12, { attack: 0.03 }); grit(3, 1500, 0.07, 0.1, { delay: 0.05 }); }
  ]
};

class AudioSystemClass {
  constructor() {
    this.ctx = null;
    this.out = null; // everything passes through one gentle limiter
    this.noise = null;
    this.musicTimer = null;
    this.currentMusicKey = null;
    this.stepIndex = 0;
    this.lastTake = -1;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        // Fall silent when the player switches to another app
        document.addEventListener('visibilitychange', () => {
          (document.hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
        });
        this.out = this.ctx.createDynamicsCompressor();
        this.out.threshold.value = -12;
        this.out.connect(this.ctx.destination);
        this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
        const samples = this.noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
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
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Filtered hiss: the raw material for rustles, crunches, splashes and scrapes. */
  playNoise({ freq = 1200, endFreq = null, q = 0.8, filter = 'bandpass', duration = 0.1, attack = 0.006, volume = 0.1, delay = 0 }) {
    if (!this.isSoundOn()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const shape = ctx.createBiquadFilter();
    shape.type = filter;
    shape.Q.value = q;
    shape.frequency.setValueAtTime(freq, now);
    if (endFreq) shape.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(shape);
    shape.connect(gain);
    gain.connect(this.out);
    source.start(now, Math.random());
    source.stop(now + duration + 0.02);
  }

  /** A handful of tiny noises scattered over `span` seconds: crunching snow, dry leaves, falling drops. */
  playGrains(count, span, { freq, spread = 0.4, volume, delay = 0, ...rest }) {
    for (let i = 0; i < count; i++) {
      this.playNoise({
        duration: 0.03,
        attack: 0.002,
        ...rest,
        freq: freq * vary(spread),
        volume: volume * vary(0.4),
        delay: delay + ((i + Math.random() * 0.8) / count) * span
      });
    }
  }

  playClick() {
    this.playTone({ freq: 520, endFreq: 680, duration: 0.07, type: 'triangle', volume: 0.09 });
  }

  // --- Skipping ----------------------------------------------------------------

  /** Pushing off: barely there, so that the landing carries the rhythm. */
  playHop(surface = 'grass', lift = 1, spin = false) {
    this.playTone({ freq: 190 * vary(0.08), endFreq: 230 + lift * 100, duration: 0.07 + lift * 0.03, type: 'sine', volume: 0.012 + lift * 0.008 });
    if (spin) this.playNoise({ freq: 700, endFreq: 1900, duration: 0.3, attack: 0.14, volume: 0.05 });
    if (SOFT_GROUND.has(surface)) this.playNoise({ freq: 2600, endFreq: 4200, duration: 0.07, attack: 0.02, volume: 0.022 });
  }

  /**
   * A foot coming down on whatever is there, as named by TopDownMap.surfaceAt(). No two sound alike: each picks
   * another take from STEP_TAKES, then shifts its pitch, brightness, length and loudness.
   */
  playStep(surface = 'grass', weight = 1, foot = 1) {
    const takes = STEP_TAKES[surface] || STEP_TAKES.grass;
    let take = Math.floor(Math.random() * takes.length);
    if (take === this.lastTake) take = (take + 1 + Math.floor(Math.random() * (takes.length - 1))) % takes.length;
    this.lastTake = take;

    const loud = weight * vary(0.25);
    const pitch = (vary(0.14) * (foot < 0 ? 0.92 : 1.08)) / weight ** 0.35; // heavy landings sound deeper
    const bright = vary(0.3);
    const length = vary(0.3) * weight ** 0.3;
    takes[take]({
      thud: (freq, volume, duration = 0.08, delay = 0, type = 'sine') =>
        this.playTone({ freq: freq * pitch, endFreq: freq * pitch * 0.55, duration: duration * length, type, volume: volume * loud, delay }),
      hiss: (freq, endFreq, volume, duration, { attack = 0.012, q = 0.7, delay = 0 } = {}) =>
        this.playNoise({ freq: freq * bright, endFreq: endFreq * bright, q, duration: duration * length, attack: attack * length, volume: volume * loud, delay }),
      grit: (count, freq, volume, span, { delay = 0, duration = 0.025, q = 1.5 } = {}) =>
        this.playGrains(Math.max(1, Math.round(count * vary(0.5))), span * length, { freq: freq * bright, spread: 0.5, q, duration, volume: volume * loud, delay })
    });
    if (surface === 'path' || surface === 'leaves' || surface === 'moss' || surface === 'grass') {
      // Now and then a twig gives way
      if (Math.random() < 0.05) this.playGrains(2, 0.04, { freq: 2700, q: 5, duration: 0.018, volume: 0.24 * loud, delay: 0.02 });
    }
  }

  // --- Finding things -----------------------------------------------------------

  /** Each kind of pickup sounds like what it is, under one shared chime. */
  playPickup(type) {
    if (type === 'coin') {
      this.playCoin();
      return;
    }
    if (type === 'water') this.playDrops(3);
    else if (type === 'wood') [0, 0.08].forEach((delay, i) => this.playKnock(i ? 330 : 260, delay));
    else if (type === 'stone') [0, 0.07].forEach((delay) => this.playClack(delay));
    else if (type === 'fertilizer') this.playGrains(6, 0.14, { freq: 1300, volume: 0.1 });
    else if (type === 'power_up') {
      this.playPowerUp();
      return;
    }
    this.playCollect(0.08);
  }

  playCollect(delay = 0) {
    this.playTone({ freq: 587, duration: 0.09, type: 'sine', volume: 0.11, delay });
    this.playTone({ freq: 880, duration: 0.14, type: 'sine', volume: 0.11, delay: delay + 0.07 });
  }

  playCoin() {
    this.playTone({ freq: 987.77, duration: 0.08, type: 'triangle', volume: 0.12, delay: 0 });
    this.playTone({ freq: 1318.51, duration: 0.18, type: 'triangle', volume: 0.12, delay: 0.07 });
  }

  playPowerUp() {
    this.playTone({ freq: 260, endFreq: 1040, duration: 0.38, type: 'triangle', volume: 0.1 });
    this.playNoise({ freq: 900, endFreq: 5200, duration: 0.4, attack: 0.2, volume: 0.05 });
    [1046.5, 1318.51, 1567.98].forEach((freq, i) => this.playTone({ freq, duration: 0.2, volume: 0.07, delay: 0.3 + i * 0.06 }));
  }

  /** Brushing the leaves aside, then a rising sparkle. */
  playSeedFound() {
    this.playNoise({ freq: 2400, endFreq: 3800, duration: 0.18, attack: 0.05, volume: 0.08 });
    this.playGrains(4, 0.16, { freq: 3400, volume: 0.07 });
    [659.25, 880, 1108.73, 1318.51, 1760].forEach((freq, i) =>
      this.playTone({ freq, duration: 0.28, type: 'sine', volume: 0.085, delay: 0.14 + i * 0.075 })
    );
  }

  // --- Sky and weather ------------------------------------------------------------

  playGliderOpen() {
    this.playNoise({ freq: 500, endFreq: 2600, duration: 0.5, attack: 0.12, volume: 0.13 });
    this.playGrains(5, 0.25, { freq: 3300, volume: 0.07 });
    [392, 523.25, 783.99].forEach((freq, i) => this.playTone({ freq, duration: 0.3, volume: 0.07, delay: 0.12 + i * 0.09 }));
  }

  playGliderLand() {
    this.playNoise({ freq: 1800, endFreq: 500, duration: 0.3, attack: 0.04, volume: 0.1 });
    this.playTone({ freq: 523.25, endFreq: 392, duration: 0.18, volume: 0.06 });
  }

  playUpdraft() {
    this.playNoise({ freq: 400, endFreq: 1500, duration: 1.1, attack: 0.5, volume: 0.09 });
    this.playTone({ freq: 330, endFreq: 660, duration: 0.8, volume: 0.03 });
  }

  /** Each ring in a flight rings a step higher than the last. */
  playRing(streak) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const freq = scale[Math.min(scale.length - 1, streak - 1)];
    this.playTone({ freq, duration: 0.3, type: 'triangle', volume: 0.11 });
    this.playTone({ freq: freq * 2, duration: 0.4, volume: 0.05, delay: 0.06 });
  }

  playBell() {
    [[392, 0.13, 2.4], [784, 0.07, 1.9], [1081, 0.05, 1.3], [1568, 0.03, 0.9]].forEach(([freq, volume, duration]) => this.playTone({ freq, duration, volume }));
    this.playNoise({ freq: 2400, q: 4, duration: 0.04, volume: 0.12 });
  }

  playThunder(delay = 0) {
    this.playNoise({ freq: 150, endFreq: 55, q: 0.4, filter: 'lowpass', duration: 2.3, attack: 0.12, volume: 0.5, delay });
    this.playNoise({ freq: 420, endFreq: 90, q: 0.5, duration: 0.9, attack: 0.02, volume: 0.12, delay });
  }

  /** Steady rain and wind, each from 0 to 1. Call as often as you like; changes are smooth. */
  setAmbience({ rain = 0, wind = 0 }) {
    const levels = this.isSoundOn() ? { rain: rain * 0.075, wind: wind * 0.11 } : { rain: 0, wind: 0 };
    if (!this.ambience) {
      if (!levels.rain && !levels.wind) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      const loop = (type, freq, q) => {
        const source = this.ctx.createBufferSource();
        source.buffer = this.noise;
        source.loop = true;
        const shape = this.ctx.createBiquadFilter();
        shape.type = type;
        shape.frequency.value = freq;
        shape.Q.value = q;
        const gain = this.ctx.createGain();
        gain.gain.value = 0;
        source.connect(shape);
        shape.connect(gain);
        gain.connect(this.out);
        source.start();
        return { gain, shape };
      };
      this.ambience = { rain: loop('highpass', 1900, 0.3), wind: loop('bandpass', 420, 1.1) };
    }
    const now = this.ctx.currentTime;
    for (const name of ['rain', 'wind']) this.ambience[name].gain.gain.setTargetAtTime(levels[name], now, 0.5);
    this.ambience.wind.shape.frequency.setTargetAtTime(400 + Math.sin(now * 0.7) * 130 + Math.sin(now * 1.9) * 60, now, 0.3);
  }

  // --- Farming ------------------------------------------------------------------

  playKnock(freq = 260, delay = 0) {
    this.playTone({ freq, endFreq: freq * 0.7, duration: 0.09, type: 'triangle', volume: 0.15, delay });
    this.playNoise({ freq: 1100, q: 2, duration: 0.03, volume: 0.12, delay });
  }

  playClack(delay = 0) {
    this.playNoise({ freq: 2100 * vary(0.12), q: 4, duration: 0.05, attack: 0.001, volume: 0.26, delay });
    this.playTone({ freq: 740 * vary(0.1), endFreq: 520, duration: 0.05, type: 'triangle', volume: 0.06, delay });
  }

  playDrops(count, delay = 0) {
    for (let i = 0; i < count; i++) {
      const freq = 620 + Math.random() * 520;
      this.playTone({ freq, endFreq: freq * 1.7, duration: 0.06, type: 'sine', volume: 0.06, delay: delay + i * 0.06 + Math.random() * 0.03 });
    }
  }

  /** Filling the can: a plunge into the pond, then bubbles. */
  playWater() {
    this.playNoise({ freq: 1700, endFreq: 480, q: 0.6, duration: 0.24, attack: 0.015, volume: 0.13 });
    this.playTone({ freq: 230, endFreq: 420, duration: 0.18, type: 'sine', volume: 0.07, delay: 0.05 });
    this.playDrops(5, 0.14);
  }

  /** One sound for each step of tending a plot. */
  playFarmStep(step) {
    switch (step) {
      case 'clear': // two swishes through tall grass
        [0, 0.17].forEach((delay) => this.playNoise({ freq: 5200, endFreq: 1500, duration: 0.15, attack: 0.05, volume: 0.13, delay }));
        this.playGrains(6, 0.25, { freq: 4000, volume: 0.05, delay: 0.1 });
        break;
      case 'till': // furrows
        [0, 0.13, 0.26].forEach((delay) => {
          this.playNoise({ freq: 620, endFreq: 300, duration: 0.13, attack: 0.025, volume: 0.18, delay });
          this.playTone({ freq: 95, endFreq: 60, duration: 0.1, type: 'triangle', volume: 0.1, delay });
        });
        break;
      case 'dig': // blade in, earth out
        this.playNoise({ freq: 2600, endFreq: 1100, q: 1.5, duration: 0.1, attack: 0.02, volume: 0.13 });
        this.playTone({ freq: 130, endFreq: 65, duration: 0.14, type: 'sine', volume: 0.2, delay: 0.05 });
        this.playNoise({ freq: 700, endFreq: 350, duration: 0.14, volume: 0.15, delay: 0.2 });
        this.playGrains(5, 0.14, { freq: 1500, volume: 0.07, delay: 0.22 });
        break;
      case 'plant': // pressed into soft soil
        this.playNoise({ freq: 520, endFreq: 260, duration: 0.12, attack: 0.02, volume: 0.14 });
        this.playTone({ freq: 392, duration: 0.1, type: 'triangle', volume: 0.09, delay: 0.12 });
        this.playTone({ freq: 523.25, duration: 0.18, type: 'sine', volume: 0.1, delay: 0.21 });
        break;
      case 'water': // a sprinkle, not a plunge
        this.playNoise({ freq: 3600, endFreq: 2800, q: 0.5, duration: 0.42, attack: 0.08, volume: 0.06 });
        this.playDrops(6, 0.05);
        break;
      case 'fertilize':
        this.playGrains(14, 0.3, { freq: 1500, volume: 0.11 });
        this.playTone({ freq: 440, endFreq: 660, duration: 0.18, type: 'sine', volume: 0.06, delay: 0.26 });
        break;
      case 'stake':
        [0, 0.15, 0.3].forEach((delay, i) => this.playKnock(230 + i * 35, delay));
        break;
      case 'stone_ring':
        [0, 0.12, 0.27].forEach((delay) => this.playClack(delay));
        break;
      default:
        this.playCollect();
    }
  }

  playTreeGrow() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.22, type: 'triangle', volume: 0.12, delay: idx * 0.09 });
    });
  }

  /** A grown tree answers with its leaves. */
  playTreeRustle() {
    this.playNoise({ freq: 2600, endFreq: 3800, q: 0.6, duration: 0.45, attack: 0.18, volume: 0.07 });
    this.playGrains(7, 0.4, { freq: 4200, volume: 0.045 });
    this.playTone({ freq: 783.99, duration: 0.3, volume: 0.05, delay: 0.12 });
  }

  playWorldComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.32, type: 'triangle', volume: 0.13, delay: idx * 0.11 });
    });
  }

  // --- Meeting people and animals -------------------------------------------------

  /** Animals make their own calls; people babble a few syllables at their own pitch. */
  playVoice(spriteKey) {
    const call = ANIMAL_CALLS[spriteKey];
    if (call) {
      call(this);
      return;
    }
    const pitch = VOICE_PITCH[spriteKey] || 440;
    const syllables = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < syllables; i++) {
      const freq = pitch * vary(0.2);
      this.playTone({ freq, endFreq: freq * vary(0.15), duration: 0.075, type: 'triangle', volume: 0.075, delay: i * 0.085 });
    }
  }

  /** Tapping a wooden board, then a page-like rustle. */
  playSign() {
    this.playKnock(300);
    this.playNoise({ freq: 2400, endFreq: 3600, duration: 0.14, attack: 0.05, volume: 0.06, delay: 0.09 });
  }

  // --- Interface --------------------------------------------------------------------

  playOpen(name) {
    if (name === 'shop') {
      // Shop doorbell
      this.playTone({ freq: 1567.98, duration: 0.3, volume: 0.07 });
      this.playTone({ freq: 1244.51, duration: 0.45, volume: 0.07, delay: 0.14 });
    } else if (name === 'journal' || name === 'map') {
      this.playNoise({ freq: 1800, endFreq: 4200, duration: 0.2, attack: 0.09, volume: 0.08 });
      this.playNoise({ freq: 3000, endFreq: 2000, duration: 0.08, volume: 0.05, delay: 0.17 });
    } else if (name === 'inventory') {
      // Buckle, then cloth
      this.playNoise({ freq: 2800, q: 4, duration: 0.03, volume: 0.12 });
      this.playNoise({ freq: 800, endFreq: 1500, duration: 0.17, attack: 0.06, volume: 0.09, delay: 0.04 });
    } else this.playTone({ freq: 392, endFreq: 587, duration: 0.12, type: 'sine', volume: 0.06 });
  }

  playClose() {
    this.playTone({ freq: 523, endFreq: 349, duration: 0.1, type: 'sine', volume: 0.05 });
  }

  playSelectTool() {
    this.playNoise({ freq: 1500, q: 2, duration: 0.03, volume: 0.1 });
    this.playTone({ freq: 440, endFreq: 660, duration: 0.08, type: 'triangle', volume: 0.08, delay: 0.02 });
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
      gain.connect(this.out);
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
