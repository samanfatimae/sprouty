import { DEPTH } from '../config.js';
import { alpha } from '../art/palette.js';
import { WARM, dab, fill, form, inside, line, organic, stone } from '../art/brush.js';
import { createCanvas, createRng } from '../art/landscape.js';

const WATER = { deep: '#3f97cf', light: '#9adcf2', foam: '#ffffff', streaks: 'fall_water' };
const LAVA = { deep: '#c93a2c', light: '#ffa63f', foam: '#ffe38a', streaks: 'fall_lava' };
const STREAK = { w: 64, h: 256 };

/** Where a fall leaves its rim and where it lands. */
function locate(map, { x, up }) {
  const l = map.landforms.find((form) => form.up === up && Math.abs(form.x - x) < form.w);
  let rim = l.points[0];
  for (const [a] of map.wallsOf(l)) if (Math.abs(a[0] - x) < Math.abs(rim[0] - x) || (Math.abs(a[0] - x) < 12 && a[1] > rim[1])) rim = a;
  return { top: rim[1], drop: map.dropAt(l, rim) };
}

/** A stream over the ledge, the wet rock behind the fall, and the pool it has dug. */
export function paintFall(ctx, map, fall) {
  const { art } = map;
  const { top, drop } = locate(map, fall);
  const { x, width: w, lava } = fall;
  const { deep, light, foam } = lava ? LAVA : WATER;
  const stream = [];
  const length = lava ? 250 : 170;
  for (let i = 0; i <= 8; i++) stream.push([x + Math.sin(i * 0.9 + x) * i * 5, top - (i / 8) * length, w * (0.5 - i * 0.045)]);
  const band = (k) => [...stream.map(([a, b, r]) => [a - r * k, b]), ...[...stream].reverse().map(([a, b, r]) => [a + r * k, b])];
  fill(ctx, alpha(lava ? '#4a2c3c' : '#5f6f8f', 0.55), band(1.35));
  fill(ctx, deep, band(1));
  fill(ctx, light, band(0.62));
  for (const [a, b, r] of stream) for (const side of [-1, 1]) if (art.next() < 0.7) stone(ctx, a + side * r * 1.4, b + 5, art.range(7, 15), art.range(8, 16), lava ? '#7a5663' : '#c3bfd6', art);
  const foot = top + drop;
  const pool = organic(art, x, foot + 14, w * 1.5, w * 0.62, { wobble: 0.14, count: 11 });
  fill(ctx, alpha(lava ? '#4a2c3c' : '#8a86a8', 0.8), organic(art, x, foot + 15, w * 1.72, w * 0.76, { wobble: 0.12, count: 11 }));
  form(ctx, pool, light, deep);
  inside(ctx, pool, () => {
    for (let i = 0; i < 16; i++) dab(ctx, x + art.range(-1.4, 1.4) * w, foot + art.range(-20, 50), art.range(7, 22), art.range(2, 5), alpha(foam, 0.5));
  });
  const face = [[x - w * 0.5, top - 6], [x + w * 0.5, top - 6], [x + w * 0.58, foot + 8], [x - w * 0.58, foot + 8]];
  form(ctx, face, light, deep);
  inside(ctx, face, () => {
    for (let i = 0; i < w * 0.5; i++) {
      const [px, py, s] = [x + art.range(-0.55, 0.55) * w, top + art.next() * drop, art.range(30, 130)];
      line(ctx, alpha(i % 3 ? foam : deep, 0.5), art.range(1.5, 4), [[px, py], [px + art.range(-3, 3), py + s]], false);
    }
  });
  for (let i = 0; i < 9; i++) stone(ctx, x + art.pick([-1, 1]) * w * art.range(1.1, 1.75), foot + art.range(0, 40), art.range(8, 18), art.range(9, 20), lava ? '#7a5663' : '#c3bfd6', art);
}

/** Moving streaks down each fall, with spray or a glow where it lands. */
export function addFalls(map) {
  const { scene, culler } = map;
  for (const fall of map.world.falls ?? []) {
    const { top, drop } = locate(map, fall);
    const { x, width, lava } = fall;
    const { foam, streaks } = lava ? LAVA : WATER;
    paintStreaks(scene.textures, streaks, foam);
    const water = scene.add.tileSprite(x, top - 4, width, drop + 10, streaks).setOrigin(0.5, 0).setAlpha(0.8).setDepth(DEPTH.WATER);
    const flow = scene.tweens.add({ targets: water, tilePositionY: { from: 0, to: -STREAK.h }, duration: lava ? 5200 : 780, repeat: -1 });
    culler.add(water, { tween: flow });
    for (let i = 0; i < 5; i++) {
      const puff = scene.add.ellipse(x + (i - 2) * width * 0.28, top + drop + 8, width * 0.5, width * 0.32, lava ? 0xffc15a : 0xffffff, 0.5).setDepth(DEPTH.WATER + 0.2);
      const tween = scene.tweens.add({ targets: puff, y: top + drop - 16, scale: { from: 0.5, to: 1.5 }, alpha: { from: 0.55, to: 0 }, duration: (lava ? 1900 : 1000) + i * 130, delay: i * 190, repeat: -1 });
      culler.add(puff, { tween, sway: 50 });
    }
  }
}

function paintStreaks(textures, key, foam) {
  if (textures.exists(key)) return;
  const canvas = createCanvas(STREAK.w, STREAK.h);
  const ctx = canvas.getContext('2d');
  const art = createRng(key);
  for (let i = 0; i < 26; i++) {
    const [x, y, s, width] = [art.range(3, STREAK.w - 3), art.next() * STREAK.h, art.range(30, 100), art.range(1.5, 4)];
    for (const wrap of [0, -STREAK.h]) line(ctx, alpha(i % 4 ? foam : WARM, 0.55), width, [[x, y + wrap], [x + 1, y + s + wrap]], false);
  }
  textures.addCanvas(key, canvas);
}
