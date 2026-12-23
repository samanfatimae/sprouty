import { THEMES, alpha, mix } from './palette.js';
import { PLUM, dab, fill, form, inside, line, organic, stone, tone, WARM, blades } from './brush.js';
import { floraProps, paintGrowth, paintSeed } from './flora.js';
import { PICKUPS, builtProps } from './props.js';
import { atlas } from './atlas.js';
import { createRng, createCanvas, paintBoat, paintSeaRock, paintDiorama } from './landscape.js';
import { TREE_MISSIONS } from '../data/trees.js';

const PROPS = { ...floraProps(THEMES), ...builtProps(THEMES) };

function add(textures, key, width, height, paint) {
  if (textures.exists(key)) return key;
  const canvas = createCanvas(width, height);
  paint(canvas.getContext('2d'), createRng(key), canvas);
  textures.addCanvas(key, canvas);
  return key;
}

/** Like add(), but on a shared sheet: for scenery that is drawn by the hundred. */
function addPacked(textures, name, width, height, paint) {
  const known = atlas.get(name);
  if (known) return known;
  const canvas = createCanvas(width, height);
  paint(canvas.getContext('2d'), createRng(name), canvas);
  return atlas.add(textures, name, canvas);
}

/** How many different versions of a prop exist. */
export const variantCount = (key) => PROPS[key].n;

/** Paints version `variant` of a prop the first time it is needed. Its feet sit at (originX, originY), and `art` is its place on the sheet. */
export function getProp(textures, key, variant = 0) {
  const { w, h, n, foot = 14, paint } = PROPS[key];
  const v = variant % n;
  const art = addPacked(textures, `${key}_${v}`, w, h, (ctx, rng) => {
    ctx.translate(w / 2, h - foot);
    paint(ctx, rng, v);
  });
  return { texture: art.texture, frame: art.frame, art, originX: 0.5, originY: (h - foot) / h };
}

/** Uneven shadow shape, to be stretched and faded. */
export const getShadow = (textures, variant) =>
  addPacked(textures, `shadow_${variant}`, 160, 64, (c, rng) => fill(c, PLUM, organic(rng, 80, 32, 68, 26, { wobble: 0.13, count: 11, step: 4 })));

/** Soft bank of fog that fades out before its edges. The 'shade' kind is the shadow of a passing cloud. */
export const getFog = (textures, worldId, variant, kind = 'fog') =>
  addPacked(textures, `${worldId}_${kind}_${variant}`, 256, 128, (c, rng) => {
    c.scale(0.5, 0.5); // too blurry to need more, whatever the size it is shown at
    const color = kind === 'shade' ? PLUM : mix(THEMES[worldId].seaMist, '#ffffff', 0.55);
    for (let i = 0; i < 95; i++) {
      const angle = rng.range(0, Math.PI * 2);
      const reach = Math.sqrt(rng.next());
      const r = rng.range(36, 84) * (1.15 - reach * 0.55);
      // Squashed to half height, so billows lie flat
      const x = 256 + Math.cos(angle) * reach * (250 - r * 1.5);
      const y = 128 + Math.sin(angle) * reach * (124 - r * 0.8);
      c.save();
      c.translate(x, y);
      c.scale(1.5, 0.8);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, alpha(color, 0.3));
      g.addColorStop(0.5, alpha(color, 0.13));
      g.addColorStop(1, alpha(color, 0));
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
  });

/** Hand-dug bed: crooked furrows, clods, edging stones and weeds. */
export function getBed(textures, worldId, variant) {
  const theme = THEMES[worldId];
  return add(textures, `bed_${worldId}_${variant}`, 236, 150, (c, rng) => {
    c.translate(118, 75);
    form(c, organic(rng, 0, 2, 103, 57, { wobble: 0.1, count: 13, step: 4 }), mix(theme.soil, theme.top, 0.5), mix(theme.soil, theme.scrub, 0.45));
    const soil = organic(rng, 0, 1, 91, 47, { wobble: 0.09, count: 12, step: 4 });
    form(c, soil, mix(theme.soil, WARM, 0.1), mix(theme.soil, PLUM, 0.24));
    inside(c, soil, () => {
      const tilt = rng.range(-0.1, 0.1);
      for (let y = -46; y < 52; y += rng.range(13, 18)) {
        const furrow = Array.from({ length: 8 }, (_, i) => [-98 + i * 28, y + (i - 3.5) * 28 * tilt + rng.range(-3, 3)]);
        line(c, mix(theme.soil, PLUM, 0.5), 5.5, furrow);
        line(c, mix(theme.soil, WARM, 0.27), 3, furrow.map(([a, b]) => [a, b + 5]));
      }
      for (let i = 0; i < 150; i++) {
        const [x, y, r] = [rng.range(-92, 92), rng.range(-48, 50), rng.range(1, 4.4)];
        dab(c, x + 1, y + 1.2, r, r * 0.7, mix(theme.soil, PLUM, 0.55));
        dab(c, x, y, r, r * 0.65, tone(mix(theme.soil, WARM, 0.35), mix(theme.soil, PLUM, 0.3), rng.next()));
      }
      for (let i = 0; i < 9; i++) { const [x, y] = [rng.range(-80, 80), rng.range(-38, 40)]; line(c, '#e8c98c', 1.4, [[x, y], [x + rng.range(-9, 9), y + rng.range(-4, 4)]], false); }
    });
    // Edging: stones here, weeds there, gaps elsewhere
    const rim = organic(rng, 0, 4, 98, 52, { wobble: 0.06, count: 12, step: 13 });
    rim.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of rim) {
      const k = rng.next();
      if (k < 0.42) stone(c, x, y + 4, rng.range(5, 10), rng.range(6, 11), mix(theme.cliffLight, WARM, 0.2), rng, { snow: theme.ground === 'snow' });
      else if (k < 0.75) blades(c, x, y + 4, rng.range(10, 19), 6, [theme.topLight, theme.scrub], rng, 0.8);
    }
  });
}

/** An island illustration for menus, painted the first time it is shown. */
export const getBackdrop = (textures, worldId) =>
  add(textures, `${worldId}_full`, 1280, 720, (c, r, canvas) => paintDiorama(canvas, worldId));

const getSeed = (textures, sp) => add(textures, `seed_${sp}`, 256, 256, (c, r) => paintSeed(c, sp, 128, 130, 106, r));
const getGrowth = (textures, sp, stage) =>
  add(textures, `tree_${sp}_${stage}`, 256, 256, (c, r) => { c.translate(128, 226); paintGrowth(c, sp, stage, r); });

/** Pickups, and the pictures of seeds and trees that menus ask for. */
export function createObjectTextures(textures) {
  for (const [key, paint] of Object.entries(PICKUPS)) {
    add(textures, key, 128, 128, (c, r) => { c.translate(64, 64); paint(c, r); });
  }
  add(textures, 'dug_soil', 110, 52, (c, r) => {
    form(c, organic(r, 55, 27, 48, 20, { wobble: 0.1, step: 3 }), '#a8705a', '#5f3a48');
    form(c, organic(r, 56, 24, 27, 9, { wobble: 0.12, step: 3 }), '#4a2f42', '#74465a');
    for (let i = 0; i < 70; i++) {
      const a = r.range(0, 6.28);
      const d = r.range(0.6, 0.98);
      dab(c, 55 + Math.cos(a) * d * 46, 27 + Math.sin(a) * d * 19, r.range(1.5, 4.5), r.range(1.2, 3), tone('#c98d70', '#6b4050', r.next()));
    }
  });
  // Menus and the journal show the same trees as the world, each turned into a picture when first looked at
  const urls = new Map();
  const urlOf = (key) => {
    if (!urls.has(key)) urls.set(key, textures.get(key).getSourceImage().toDataURL());
    return urls.get(key);
  };
  for (const mission of TREE_MISSIONS) {
    const sp = mission.species.toLowerCase();
    const stageArts = [];
    [1, 2, 3, 4, 5].forEach((stage, i) => Object.defineProperty(stageArts, i, { get: () => urlOf(getGrowth(textures, sp, stage)) }));
    Object.defineProperty(mission, 'seedArt', { get: () => urlOf(getSeed(textures, sp)) });
    mission.stageArts = stageArts;
  }
}

/** Everything else a world needs before it is built: its trees, boats, sea rocks and haze. */
export function createWorldTextures(textures, id) {
  const theme = THEMES[id];
  for (const sp of new Set(TREE_MISSIONS.filter((m) => m.worldId === id).map((m) => m.species.toLowerCase()))) {
    getSeed(textures, sp);
    for (let stage = 1; stage <= 5; stage++) getGrowth(textures, sp, stage);
  }

  for (const v of [0, 1]) add(textures, `${id}_boat_${v}`, 620, 200, (c, r) => paintBoat(c, 495, 150, 130, theme, r, v === 1));
  for (let v = 0; v < 6; v++) add(textures, `${id}_sea_rock_${v}`, 200, 200, (c, r) => paintSeaRock(c, 100, 150, 46, theme, r, v > 3));
  add(textures, `${id}_mist`, 480, 270, (c) => {
    // Fog closing in around the edges of the view
    c.scale(480, 270);
    const g = c.createRadialGradient(0.5, 0.5, 0.4, 0.5, 0.5, 0.8);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, mix(theme.seaMist, '#ffffff', 0.12));
    c.fillStyle = g;
    c.fillRect(0, 0, 1, 1);
    // The top of the view is furthest away, so it is haziest
    const far = c.createLinearGradient(0, 0, 0, 0.42);
    far.addColorStop(0, alpha(theme.seaMist, 0.6));
    far.addColorStop(1, alpha(theme.seaMist, 0));
    c.fillStyle = far;
    c.fillRect(0, 0, 1, 1);
  });
}
