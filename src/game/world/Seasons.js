import { DEPTH } from '../config.js';
import { LITE } from '../device.js';
import { PLUM, WARM, createNoise2, dab, fill, form, inside, leaf, line, organic, plank, smooth, stone } from '../art/brush.js';
import { createCanvas, createRng } from '../art/landscape.js';
import { getProp } from '../art/objectTextures.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const SEASON_TIME = 100; // seconds
const TURN_TIME = 6; // in which one season gives way to the next
const COVER_CELL = LITE ? 20 : 12; // world units per pixel of the seasonal ground covers
const POOL = LITE ? 75 : 170;

// How strongly each land takes on a season's colours
const COVER = {
  spring: { default: 0.6, autumn_forest: 1.9, mountain_valley: 0.5, desert_oasis: 0.45, island: 0.35, enchanted_forest: 0.4 },
  autumn: { default: 0.95, autumn_forest: 0.25, mountain_valley: 0.35, desert_oasis: 0.15, island: 0.35, enchanted_forest: 0.45 },
  winter: { default: 0.95, mountain_valley: 1, desert_oasis: 0.2, island: 0.3, enchanted_forest: 0.65 }
};

// What the sky may do in spring, summer, autumn and winter. The same roll means something else in every land
const FAIR = [['petals', 'rain', 'petals', 'clear'], ['clear', 'glow', 'storm', 'clear'], ['leaves', 'rain', 'leaves', 'fog'], ['snow', 'blizzard', 'snow', 'clear']];
const FORECAST = {
  grand_realm: FAIR,
  farmland: FAIR,
  island: [['clear', 'rain', 'petals', 'clear'], ['clear', 'storm', 'clear', 'rain'], ['rain', 'storm', 'fog', 'clear'], ['rain', 'clear', 'fog', 'clear']],
  autumn_forest: [['petals', 'rain', 'leaves', 'clear'], ['clear', 'leaves', 'storm', 'glow'], ['leaves', 'fog', 'leaves', 'rain'], ['snow', 'fog', 'blizzard', 'snow']],
  mountain_valley: [['snow', 'fog', 'clear', 'petals'], ['clear', 'rain', 'clear', 'fog'], ['snow', 'fog', 'leaves', 'rain'], ['blizzard', 'snow', 'blizzard', 'snow']],
  desert_oasis: [['clear', 'sand', 'petals', 'clear'], ['sand', 'clear', 'sand', 'clear'], ['sand', 'rain', 'sand', 'clear'], ['clear', 'fog', 'sand', 'clear']],
  enchanted_forest: [['glow', 'fog', 'petals', 'glow'], ['glow', 'rain', 'glow', 'storm'], ['glow', 'fog', 'leaves', 'glow'], ['snow', 'glow', 'snow', 'fog']],
  peak: [['snow', 'fog', 'snow', 'clear'], ['clear', 'fog', 'clear', 'snow'], ['snow', 'fog', 'blizzard', 'snow'], ['blizzard', 'snow', 'blizzard', 'blizzard']],
  ember: [['ash'], ['ash'], ['ash'], ['ash']]
};

// Particles and light of each kind of weather. Speeds are world units per second
const WEATHER = {
  clear: { label: 'Clear', veil: [0xffffff, 0] },
  petals: { label: 'Blossom breeze', textures: ['wx_petal'], n: 0.4, vx: -110, vy: 75, sway: 46, spin: 1.6, scale: [0.6, 1.1], veil: [0xffd9e6, 0.05], wind: 0.2 },
  leaves: { label: 'Falling leaves', textures: ['wx_leaf_0', 'wx_leaf_1', 'wx_leaf_2'], n: 0.45, vx: -170, vy: 105, sway: 58, spin: 2.2, scale: [0.6, 1.2], veil: [0xffb060, 0.07], wind: 0.4 },
  glow: { label: 'Fireflies', textures: ['wx_glow'], n: 0.35, vx: 8, vy: -16, sway: 60, twinkle: true, scale: [0.5, 1.2], veil: [0x3a2a7a, 0.2] },
  rain: { label: 'Rain', textures: ['wx_drop'], n: 0.85, vx: -190, vy: 1350, lean: true, scale: [0.8, 1.3], veil: [0x4a5a8a, 0.18], rain: 0.6, wet: true },
  storm: { label: 'Thunderstorm', textures: ['wx_drop'], n: 1, vx: -520, vy: 1500, lean: true, scale: [1, 1.6], veil: [0x2c2c56, 0.38], rain: 1, wind: 0.6, wet: true, thunder: true },
  snow: { label: 'Snow', textures: ['wx_flake'], n: 0.7, vx: -30, vy: 120, sway: 42, scale: [0.5, 1.2], veil: [0xdfeaff, 0.1], wind: 0.1 },
  blizzard: { label: 'Blizzard', textures: ['wx_flake'], n: 1, vx: -760, vy: 330, sway: 24, scale: [0.6, 1.7], veil: [0xe6f0ff, 0.32], wind: 1 },
  sand: { label: 'Sandstorm', textures: ['wx_sand'], n: 0.9, vx: -1150, vy: 70, lean: true, scale: [0.7, 1.6], veil: [0xe8a850, 0.32], wind: 0.9 },
  fog: { label: 'Fog', veil: [0xeeeef8, 0.4] },
  ash: { label: 'Drifting ash', textures: ['wx_ash', 'wx_ember'], n: 0.45, vx: 30, vy: -55, sway: 40, scale: [0.5, 1.2], veil: [0xd05030, 0.13], wind: 0.15 }
};

// Trees in seasonal dress, by variant: [spring, summer, autumn, winter], null for as planted
const DRESS = {
  obj_tree_round: (v) => [v % 2 ? 'obj_tree_round:5' : null, null, `obj_autumn_tree:${[0, 2, 4, 1, 1, 6, 6, 3][v]}`, v % 3 ? 'obj_pine_tree_snow:5' : 'obj_autumn_tree:5'],
  obj_autumn_tree: (v) => [v % 2 ? 'obj_tree_round:5' : 'obj_tree_round:0', `obj_tree_round:${[0, 2, 7, 1, 2, 6, 6, 3][v]}`, null, v % 3 ? 'obj_pine_tree_snow:5' : 'obj_autumn_tree:5'],
  obj_pine_tree: (v) => [null, null, null, `obj_pine_tree_snow:${v === 4 ? 5 : v}`],
  obj_pine_tree_snow: (v) => [null, v % 2 && v < 5 ? `obj_pine_tree:${v % 4}` : null, null, null]
};

const wrap = (value, size) => ((value % size) + size) % size;

/** The year in the Grand Realm: ground, trees and sky change with the season, and every land has weather of its own. */
export class Seasons {
  constructor(scene, map) {
    this.scene = scene;
    this.map = map;
    this.time = 0;
    this.season = 0;
    this.clock = 0;
    this.turn = 1; // how far the change to this season has come
    this.roll = 0;
    this.rollClock = 35;
    this.kind = 'clear';
    this.amount = 0;
    this.place = this.placeAt(scene.player.x, scene.player.y);
    this.placeFor = 0;
    this.wetClock = 0;
    this.thunderIn = 3;
    createTextures(scene.textures);

    this.covers = { spring: this.addCover('spring'), autumn: this.addCover('autumn'), winter: this.addCover('winter') };
    this.coverNow = { spring: 0, autumn: 0, winter: 0 };
    this.trees = map.seasonal.map((tree) => ({ ...tree, phase: Math.random(), worn: null }));
    this.dressTrees(1);
    this.coverNow.spring = 1;

    const camera = scene.cameras.main;
    const sheet = (color, depth) => scene.add.rectangle(camera.width / 2, camera.height / 2, 10, 10, color, 1).setScrollFactor(0).setAlpha(0).setDepth(depth);
    this.veil = sheet(0xffffff, DEPTH.EFFECTS - 1.5);
    this.flash = sheet(0xf4f2ff, DEPTH.EFFECTS - 1.1);
    this.rainbow = scene.add.image(camera.width / 2, camera.height / 2, 'rainbow').setScrollFactor(0).setAlpha(0).setDepth(DEPTH.EFFECTS - 1.6);
    this.particles = Array.from({ length: POOL }, (_, i) => ({
      image: scene.add.image(0, 0, 'wx_flake').setDepth(DEPTH.EFFECTS - 1.2).setVisible(false),
      share: i / POOL, x: Math.random() * 4000, y: Math.random() * 4000, size: Math.random(), phase: Math.random() * 7, pace: 0.75 + Math.random() * 0.5
    }));
    scene.events.once('shutdown', () => AudioSystem.setAmbience({}));
    this.applyCovers();
  }

  get label() {
    return `${SEASONS[this.season]} · ${WEATHER[this.kind].label}`;
  }

  get raining() {
    return Boolean(WEATHER[this.kind].wet) && this.amount > 0.5;
  }

  /** Moves on to the next season at once, as the Season Bell does. */
  next() {
    this.season = (this.season + 1) % 4;
    this.clock = 0;
    this.turn = 0;
    this.roll = Math.floor(Math.random() * 4);
    this.scene.events.emit('season', SEASONS[this.season]);
  }

  /** Whose weather a spot has: that of its land, of the high peaks or of the volcano. */
  placeAt(x, y) {
    const height = this.map.elevationAt(x, y);
    const { lands } = this.map.world;
    const on = height > 300 && lands.find((l) => l.on && x > l.x && y > l.y && x < l.x + l.width && y < l.y + l.height);
    if (on) return on.name === 'Ember Peak' ? 'ember' : height > 900 ? 'peak' : 'mountain_valley';
    return this.map.landIdAt(x, y);
  }

  update(dt) {
    const { player } = this.scene;
    this.time += dt;
    if ((this.clock += dt) > SEASON_TIME) this.next();
    if (this.turn < 1) {
      this.turn = Math.min(1, this.turn + dt / TURN_TIME);
      this.dressTrees(this.turn);
      this.applyCovers();
    }
    if ((this.rollClock -= dt) < 0) {
      this.rollClock = 26 + Math.random() * 20;
      this.roll = (this.roll + 1 + Math.floor(Math.random() * 3)) % 4;
    }
    // Weather follows only once Sprouty has really arrived somewhere
    const place = this.placeAt(player.x, player.y);
    this.placeFor = place === this.place ? 0 : this.placeFor + dt;
    if (this.placeFor > 1.2) {
      this.place = place;
      this.placeFor = 0;
    }

    const options = FORECAST[this.place][this.season];
    const wanted = options[this.roll % options.length];
    if (wanted !== this.kind) {
      this.amount -= dt * 0.8;
      if (this.amount <= 0) {
        if (WEATHER[this.kind].wet && !WEATHER[wanted].wet) this.rainbowFor = 14;
        this.kind = wanted;
        this.amount = 0;
      }
    } else this.amount = Math.min(1, this.amount + dt * 0.45);

    this.updateSky(dt);
    this.updateParticles();
    const { rain = 0, wind = 0 } = WEATHER[this.kind];
    const soaring = this.scene.glider?.active ? 0.55 : 0;
    AudioSystem.setAmbience({ rain: rain * this.amount, wind: Math.max(wind * this.amount, soaring) });
  }

  updateSky(dt) {
    const camera = this.scene.cameras.main;
    const spec = WEATHER[this.kind];
    if (this.zoom !== camera.zoom) {
      this.zoom = camera.zoom;
      const [w, h] = [camera.width / camera.zoom + 8, camera.height / camera.zoom + 8];
      for (const sheet of [this.veil, this.flash]) sheet.setDisplaySize(w, h);
      this.rainbow.setDisplaySize(w * 0.8, w * 0.4).setPosition(camera.width / 2, camera.height / 2 - h * 0.18);
    }
    const [color, strength] = spec.veil;
    this.veil.setFillStyle(color, 1).setAlpha(strength * this.amount);

    this.rainbowFor = Math.max(0, (this.rainbowFor ?? 0) - dt);
    const arc = this.raining ? 0 : Math.min(1, this.rainbowFor / 3) * 0.42;
    this.rainbow.setAlpha(this.rainbow.alpha + (arc - this.rainbow.alpha) * Math.min(1, dt * 1.2));

    this.flash.setAlpha(Math.max(0, this.flash.alpha - dt * 0.9));
    if (spec.thunder && this.amount > 0.7 && (this.thunderIn -= dt) < 0) {
      this.thunderIn = 6 + Math.random() * 7;
      this.flash.setAlpha(0.34); // one soft flash at a time: flickering light is unpleasant, and harmful to some
      AudioSystem.playThunder(0.3 + Math.random() * 0.9);
    }
  }

  updateParticles() {
    const spec = WEATHER[this.kind];
    const { worldView: view } = this.scene.cameras.main;
    const [w, h] = [view.width + 160, view.height + 160];
    const { vx = 0, vy = 0, sway = 0, spin = 0, scale: [small, large] = [1, 1] } = spec;
    const lean = spec.lean ? Math.atan2(vy, vx) : 0;
    for (const p of this.particles) {
      const shown = Boolean(spec.textures) && p.share < spec.n * this.amount;
      p.image.visible = shown;
      if (!shown) continue;
      if (p.kind !== this.kind) {
        p.kind = this.kind;
        p.image.setTexture(spec.textures[Math.floor(p.size * spec.textures.length * 0.999)]).setAlpha(1).setRotation(lean).setScale(small + (large - small) * p.size);
      }
      const t = this.time;
      const near = 0.85 + p.size * 0.5; // larger ones are closer, so they pass by faster
      const drift = sway * Math.sin(t * 1.3 * p.pace + p.phase);
      p.image.x = view.x - 80 + wrap(p.x + vx * t * p.pace + drift - view.x * near, w);
      p.image.y = view.y - 80 + wrap(p.y + vy * t * p.pace + drift * 0.3 - view.y * near, h);
      if (spin) p.image.rotation = p.phase + t * spin * (p.phase > 3.5 ? 1 : -1);
      if (spec.twinkle) p.image.alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 * p.pace + p.phase));
    }
  }

  // --- Ground and trees ----------------------------------------------------------

  applyCovers() {
    const current = SEASONS[this.season].toLowerCase();
    for (const [name, image] of Object.entries(this.covers)) {
      const goal = name === current ? 1 : 0;
      if (this.turn === 0) this.coverFrom = { ...this.coverNow };
      const from = this.coverFrom?.[name] ?? this.coverNow[name];
      this.coverNow[name] = this.turn >= 1 ? goal : from + (goal - from) * this.turn;
      image.setAlpha(this.coverNow[name]).setVisible(this.coverNow[name] > 0.01);
    }
  }

  /** Trees change one by one as the season turns. */
  dressTrees(progress) {
    for (const tree of this.trees) {
      if (tree.phase > progress || tree.worn === this.season) continue;
      tree.worn = this.season;
      const name = DRESS[tree.key]?.(tree.variant)[this.season] ?? `${tree.key}:${tree.variant}`;
      const [key, variant] = name.split(':');
      const { texture, frame, originX, originY } = getProp(this.scene.textures, key, Number(variant));
      tree.image.setTexture(texture, frame).setOrigin(originX, originY);
    }
  }

  /** Snow, fallen leaves or fresh growth over all land, leaving rock faces, ponds and much of the paths bare. */
  addCover(season) {
    const { map, scene } = this;
    const [cols, rows] = [Math.ceil(map.width / COVER_CELL), Math.ceil(map.height / COVER_CELL)];
    const canvas = createCanvas(cols, rows);
    const ctx = canvas.getContext('2d');
    const picture = ctx.createImageData(cols, rows);
    const { data } = picture;
    const patch = createNoise2(createRng(`cover_${season}`));
    const strengths = COVER[season];
    for (let r = 0, i = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i += 4) {
        const [x, y] = [c * COVER_CELL, r * COVER_CELL];
        if (!map.landAt(x, y)) continue;
        const k = strengths[map.landIdAt(x, y)] ?? strengths.default;
        const n = patch(x / 150, y / 115) * 0.65 + patch(x / 47 + 90, y / 38) * 0.35;
        let [red, green, blue, a] = [247, 251, 255, k * (1.12 - n * 0.75)];
        if (season === 'autumn') [red, green, blue, a] = [228 - n * 40, 150 - n * 60, 62, k * (0.22 + n * 0.5)];
        else if (season === 'spring') {
          const bloom = n > 0.6 ? Math.min(1, (n - 0.6) * 9) : 0;
          [red, green, blue, a] = [140 + bloom * 100, 206 - bloom * 8, 98 + bloom * 92, Math.min(0.82, k * (0.36 + bloom * 0.08))];
        }
        data[i] = red;
        data[i + 1] = green;
        data[i + 2] = blue;
        data[i + 3] = Math.max(0, Math.min(0.94, a)) * 255;
      }
    }
    ctx.putImageData(picture, 0, 0);
    ctx.scale(1 / COVER_CELL, 1 / COVER_CELL);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    for (const { points, width } of map.paths) {
      ctx.lineWidth = width * 0.8;
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#000';
    for (const { shore } of map.ponds) fill(ctx, '#000', shore);
    // Rock faces, as far as no higher ledge hides them
    for (const l of map.landforms) {
      if (l.look?.barren) fill(ctx, '#000', l.points);
      for (const [a, b] of map.wallsOf(l)) {
        if (l.up && map.elevationAt((a[0] + b[0]) / 2, a[1] + 20) > l.elevation) continue;
        const drop = map.dropAt(l, a);
        fill(ctx, '#000', [[a[0] + 2, a[1] + 6], [b[0] - 2, b[1] + 6], [b[0] - 2, b[1] + drop], [a[0] + 2, a[1] + drop]]);
      }
      if (l.crater) dab(ctx, l.crater.x, l.crater.y, l.crater.rx * 1.2, l.crater.ry * 1.25, '#000');
    }
    const key = `cover_${season}`;
    const { textures } = scene;
    if (textures.exists(key)) textures.remove(key);
    textures.addCanvas(key, canvas);
    return scene.add.image(0, 0, key).setOrigin(0, 0).setScale(COVER_CELL).setDepth(DEPTH.GROUND + 0.5).setAlpha(0).setVisible(false);
  }
}

/** A bronze bell between two posts. */
export function addSeasonBell(scene, x, y) {
  createTextures(scene.textures);
  return scene.add.image(x, y, 'season_bell').setOrigin(0.5, 0.93).setDepth(DEPTH.ENTITY + y);
}

function createTextures(textures) {
  const add = (key, width, height, paint) => {
    if (textures.exists(key)) return;
    const canvas = createCanvas(width, height);
    paint(canvas.getContext('2d'), createRng(key));
    textures.addCanvas(key, canvas);
  };
  const glow = (c, x, r, color) => {
    const g = c.createRadialGradient(x, x, 0, x, x, r);
    g.addColorStop(0, `rgba(${color},1)`);
    g.addColorStop(0.35, `rgba(${color},0.6)`);
    g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, x * 2, x * 2);
  };
  add('wx_drop', 44, 6, (c) => { const g = c.createLinearGradient(0, 0, 44, 0); g.addColorStop(0, 'rgba(215,238,255,0)'); g.addColorStop(1, 'rgba(225,243,255,0.9)'); line(c, g, 2.6, [[2, 3], [42, 3]], false); });
  add('wx_flake', 16, 16, (c) => glow(c, 8, 8, '255,255,255'));
  add('wx_ash', 12, 12, (c) => glow(c, 6, 6, '90,74,90'));
  add('wx_ember', 14, 14, (c) => glow(c, 7, 7, '255,170,80'));
  add('wx_glow', 36, 36, (c) => { glow(c, 18, 18, '214,255,150'); dab(c, 18, 18, 3, 3, '#ffffe4'); });
  add('wx_sand', 70, 5, (c) => { const g = c.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, 'rgba(255,226,160,0)'); g.addColorStop(0.6, 'rgba(255,226,160,0.75)'); g.addColorStop(1, 'rgba(255,226,160,0)'); line(c, g, 3, [[2, 2.5], [68, 2.5]], false); });
  add('wx_petal', 24, 18, (c) => { form(c, smooth([[2, 9], [9, 2], [19, 3], [21, 9], [19, 15], [9, 16]], 2), '#ffe3ec', '#ff9dbb'); });
  ['#f0813c', '#d8463c', '#f6c04a'].forEach((color, i) => add(`wx_leaf_${i}`, 34, 22, (c) => leaf(c, 3, 11, 28, 0, 9, color)));
  add('rainbow', 800, 400, (c) => {
    ['#ff7d7d', '#ffb066', '#ffe67a', '#9be08a', '#7ec4f5', '#a79af0'].forEach((color, i) => {
      c.strokeStyle = color;
      c.lineWidth = 15;
      c.beginPath();
      c.arc(400, 410, 372 - i * 14, Math.PI, Math.PI * 2);
      c.stroke();
    });
    // Both feet fade into the haze
    c.globalCompositeOperation = 'destination-in';
    const g = c.createLinearGradient(0, 0, 0, 400);
    g.addColorStop(0.35, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 800, 400);
  });
  add('season_bell', 200, 220, (c, r) => {
    c.translate(100, 204);
    fill(c, 'rgba(61,47,82,0.2)', organic(r, 6, 2, 84, 14, { wobble: 0.1 }));
    for (const side of [-1, 1]) {
      plank(c, [side * 64, 4], [side * 54, -150], 17, '#b57a52', r);
      plank(c, [side * 60, -100], [side * 26, -148], 9, '#96604c', r);
      stone(c, side * 70, 8, 20, 18, '#cfc3c8', r, { moss: ['#a9cc5e', '#4c7a48'] });
    }
    plank(c, [-80, -152], [80, -156], 18, '#c98a5c', r);
    line(c, '#8f6a58', 6, [[0, -148], [0, -128]], false);
    const bell = smooth([[0, -134], [20, -126], [28, -96], [33, -70], [46, -54], [0, -47], [-46, -54], [-33, -70], [-28, -96], [-20, -126]], 3);
    dab(c, 0, -44, 9, 9, '#8a5a3c');
    form(c, bell, '#ffdf7e', '#b06f35');
    inside(c, bell, () => {
      // One band in the colour of each season
      ['#ff9dbb', '#8cc152', '#f0813c', '#bfe0f8'].forEach((color, i) => line(c, color, 5, [[-50, -64 - i * 9], [0, -58 - i * 9], [50, -64 - i * 9]]));
      dab(c, -13, -96, 5, 26, WARM, 0.15);
      dab(c, 22, -90, 6, 34, 'rgba(61,47,82,0.18)', -0.15);
    });
    line(c, PLUM, 1.2, [[-46, -54], [0, -47], [46, -54]]);
  });
}
