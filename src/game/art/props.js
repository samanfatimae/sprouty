import { alpha, mix } from './palette.js';
import {
  PLUM, WARM, blades, bough, dab, fill, flower, form, inside, leaf, line, organic, plank, shape, smooth, stone, tone
} from './brush.js';
import { fern, glowOrb } from './flora.js';

const TAU = Math.PI * 2;
const GREEN = ['#93c85a', '#3f7d4c'];
const WOOD = '#c98d5c';
const GREY = '#c9bcc4';

const nail = (c, x, y) => { dab(c, x, y, 1.7, 1.7, '#5b4a5c'); dab(c, x - 0.5, y - 0.5, 0.7, 0.7, '#e9dfe6'); };

function wheel(c, x, y, r, rng) {
  c.strokeStyle = '#6b4a50';
  c.lineWidth = r * 0.3;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  c.strokeStyle = '#c0a094';
  c.lineWidth = r * 0.12;
  c.beginPath();
  c.arc(x, y, r * 0.93, Math.PI * 0.9, Math.PI * 1.7);
  c.stroke();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.2; plank(c, [x, y], [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], r * 0.17, WOOD, rng); }
  dab(c, x, y, r * 0.24, r * 0.24, '#7a5a64');
  dab(c, x - 1, y - 1, r * 0.1, r * 0.1, '#e9dfe6');
}

function lamp(c, x, y, rng) {
  glowOrb(c, x, y, 17, '#ffd467');
  shape(c, '#554660', [[x - 13, y - 15], [x, y - 27], [x + 13, y - 15], [x, y - 12]], 2);
  fill(c, '#ffe7a0', [[x - 9, y - 14], [x + 9, y - 14], [x + 8, y + 11], [x - 8, y + 11]]);
  leaf(c, x, y + 9, 18, -1.57, 5, '#ff9a42', false);
  leaf(c, x, y + 9, 11, -1.5, 3, '#fff6c9', false);
  for (const k of [-9, 0, 9]) line(c, '#554660', k ? 2.6 : 1.3, [[x + k, y - 14], [x + k * 0.9, y + 11]], false);
  plank(c, [x - 13, y + 13], [x + 13, y + 13], 6, '#75647f', rng);
  c.strokeStyle = '#554660'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 29, 4, 0, TAU); c.stroke();
}

/** Cottage in three-quarter view with textured walls, shingles or turf, windows and climbing plants. */
export function paintCottage(ctx, x, y, size, theme, rng, { door = true, barn = false, timber = false } = {}) {
  const u = [0.62, -0.34];
  const v = [-0.9, -0.42];
  const p = (a, b, h) => [x + (u[0] * a + v[0] * b) * size, y + (u[1] * a + v[1] * b - h) * size];
  const quad = (color, ...pts) => { fill(ctx, color, pts); return pts; };
  const fine = size > 60;
  const wall = 0.42;
  const ridge = rng.range(0.82, 0.92);
  const roof = theme.roof;
  const [front, sidewall] = barn ? ['#d8654f', '#a8485a'] : timber ? ['#d9a676', '#a06c62'] : ['#fbf1e2', '#dccdd2'];

  const shade = [p(-0.12, -0.1, 0), p(-0.12, 1.1, 0), p(1.05, 1.1, 0), p(1.12, -0.05, 0)].map(([a, b]) => [a + size * 0.08, b + size * 0.04]);
  shape(ctx, alpha(PLUM, 0.18), shade);
  quad(mix(roof, PLUM, 0.42), p(1.06, -0.07, wall - 0.04), p(1.06, 1.06, wall), p(0.5, 1.06, ridge), p(0.5, -0.07, ridge));

  const left = quad(sidewall, p(0, 0, 0), p(0, 1, 0), p(0, 1, wall), p(0, 0, wall));
  const gable = quad(front, p(0, 0, 0), p(0, 0, wall), p(0.5, 0, ridge), p(1, 0, wall), p(1, 0, 0));
  inside(ctx, gable, () => {
    if (barn || timber) for (let i = 0; i <= 12; i++) line(ctx, alpha(PLUM, 0.24), size * 0.007, [p(i / 12, 0, 0), p(i / 12, 0, 1)], false);
    for (let i = 0; i < (fine ? 45 : 12); i++) { const [a, b] = p(rng.next(), 0, rng.range(0, 0.8)); dab(ctx, a, b, size * rng.range(0.01, 0.035), size * 0.007, alpha(i % 2 ? PLUM : '#ffffff', 0.1), -0.5); }
    line(ctx, alpha(PLUM, 0.24), size * 0.05, [p(0, 0, wall - 0.04), p(0.5, 0, ridge - 0.05), p(1, 0, wall - 0.04)], false); // shadow of the eaves
  });
  inside(ctx, left, () => {
    if (barn || timber) for (let i = 0; i <= 14; i++) line(ctx, alpha(PLUM, 0.26), size * 0.007, [p(0, i / 14, 0), p(0, i / 14, 1)], false);
    line(ctx, alpha(PLUM, 0.25), size * 0.09, [p(0, 0, wall - 0.04), p(0, 1, wall - 0.04)], false);
  });
  // Rubble footing and corner timbers
  for (let i = 0; i < 9; i++) { const [a, b] = p((i + 0.5) / 9, 0, 0.02); dab(ctx, a, b, size * 0.043, size * 0.034, i % 2 ? '#c2b1bb' : '#a596a6', -0.4); }
  for (let i = 0; i < 12; i++) { const [a, b] = p(0, (i + 0.5) / 12, 0.02); dab(ctx, a, b, size * 0.043, size * 0.032, i % 2 ? '#a596a6' : '#8b7c92', 0.4); }
  if (fine) {
    const beam = barn ? '#fff0da' : '#9a6a58';
    for (const [a, b] of [[p(0, 0, 0.03), p(0, 0, wall)], [p(1, 0, 0.03), p(1, 0, wall)], [p(0, 0, wall), p(1, 0, wall)], [p(0.5, 0, wall), p(0.5, 0, ridge - 0.06)]]) plank(ctx, a, b, size * 0.034, beam, rng);
    if (barn) for (const [a, b] of [[p(0.3, 0, 0.03), p(0.7, 0, 0.36)], [p(0.7, 0, 0.03), p(0.3, 0, 0.36)]]) plank(ctx, a, b, size * 0.022, beam, rng);
  }

  // Roof in overlapping courses
  const slope = (t, b) => p(-0.1 + 0.6 * t, b, wall - 0.07 + (ridge - wall + 0.07) * t);
  const face = quad(mix(roof, PLUM, 0.1), slope(0, -0.07), slope(0, 1.07), slope(1, 1.07), slope(1, -0.07));
  inside(ctx, face, () => {
    const rows = fine ? 8 : 5;
    const cols = fine ? 15 : 8;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k <= cols; k++) {
        const t = r / rows;
        const b = -0.07 + ((k + (r % 2) / 2) / cols) * 1.16;
        const w = 1.16 / cols;
        const drop = rng.range(0, 0.025);
        fill(ctx, tone(mix(roof, WARM, 0.32), mix(roof, PLUM, 0.32), rng.range(0.15, 0.75)), [slope(t - drop, b), slope(t - drop - 0.012, b + w / 2), slope(t - drop, b + w * 0.95), slope(t + 1.12 / rows, b + w * 0.95), slope(t + 1.12 / rows, b)]);
      }
      line(ctx, alpha(PLUM, 0.24), size * 0.008, [slope(r / rows, -0.07), slope(r / rows, 1.07)], false);
    }
    // Moss, or snow in the mountains
    const patch = theme.ground === 'snow' ? ['#ffffff', '#c4d8ee'] : [theme.topLight, theme.scrub];
    for (let i = 0; i < (fine ? 130 : 30); i++) { const [a, b] = slope(1 - Math.abs(rng.range(-1, 1)) * rng.range(0, 0.6), rng.range(0.25, 1)); dab(ctx, a, b, size * rng.range(0.01, 0.026), size * 0.013, tone(...patch, rng.next()), 0.4); }
  });
  plank(ctx, slope(1, -0.08), slope(1, 1.08), size * 0.045, mix(roof, WARM, 0.25), rng);
  plank(ctx, p(-0.1, -0.07, wall - 0.08), p(0.5, -0.07, ridge), size * 0.036, mix(roof, WARM, 0.45), rng);
  plank(ctx, p(0.5, -0.07, ridge), p(1.07, -0.07, wall - 0.05), size * 0.036, mix(roof, WARM, 0.3), rng);

  if (!barn) {
    const [cx, cy] = p(0.34, 0.82, ridge + 0.02);
    const w = size * 0.065;
    fill(ctx, '#bda7ae', [[cx - w, cy + size * 0.12], [cx + w, cy + size * 0.12], [cx + w, cy - size * 0.17], [cx - w, cy - size * 0.17]]);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) dab(ctx, cx - w * 0.5 + k * w + (r % 2 ? 2 : -1), cy + size * (0.09 - r * 0.046), w * 0.46, size * 0.017, tone('#efdcd6', '#96788c', rng.next()));
    plank(ctx, [cx - w * 1.35, cy - size * 0.18], [cx + w * 1.35, cy - size * 0.18], size * 0.035, GREY, rng);
    for (let i = 0; i < 4; i++) dab(ctx, cx + i * size * 0.05 + Math.sin(i * 2) * 3, cy - size * (0.24 + i * 0.075), size * (0.03 + i * 0.014), size * (0.024 + i * 0.01), `rgba(255,255,255,${0.42 - i * 0.09})`);
  }

  const pane = (corners, lit) => {
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    fill(ctx, lit ? '#ffd986' : '#7f95b8', corners);
    fill(ctx, alpha('#ffffff', 0.35), [corners[0], corners[1], mid(corners[1], corners[2])]);
    const [a, b, c, d] = corners;
    for (const [m, n] of [[a, b], [b, c], [c, d], [d, a], [mid(a, b), mid(d, c)], [mid(b, c), mid(a, d)]]) line(ctx, '#8a6058', size * 0.013, [m, n], false);
  };
  for (const b of [0.2, 0.62]) {
    pane([p(0, b, 0.14), p(0, b, 0.29), p(0, b + 0.17, 0.29), p(0, b + 0.17, 0.14)], b < 0.5);
    if (fine) for (let i = 0; i < 9; i++) { const [a, c] = p(-0.02, b + (i / 8) * 0.17, 0.125); dab(ctx, a, c + 1, size * 0.018, size * 0.016, tone(...GREEN, rng.next())); if (i % 2) dab(ctx, a, c - size * 0.014, size * 0.015, size * 0.014, rng.pick(theme.flowers)); }
  }
  pane([p(0.42, 0, 0.55), p(0.42, 0, 0.68), p(0.58, 0, 0.68), p(0.58, 0, 0.55)], true);
  if (door && !barn) {
    quad('#7a4c50', p(0.36, 0, 0), p(0.36, 0, 0.3), p(0.5, 0, 0.345), p(0.64, 0, 0.3), p(0.64, 0, 0));
    for (const a of [0.405, 0.465, 0.53, 0.59]) plank(ctx, p(a, 0, 0.012), p(a, 0, 0.29), size * 0.038, '#c07a50', rng);
    dab(ctx, ...p(0.58, 0, 0.14), size * 0.013, size * 0.013, '#ffd86b');
    for (let i = 0; i < 3; i++) { const [a, b] = p(0.5 + i * 0.03, -0.09 - i * 0.12, 0); dab(ctx, a, b, size * 0.075, size * 0.032, i % 2 ? '#c9bac2' : '#ddd0d2', -0.2); }
  }
  if (fine) {
    // Creeper up the near corner and flowers along the wall
    for (let i = 0; i < 70; i++) { const h = rng.next() ** 1.5 * 0.42; const [a, b] = p(rng.range(-0.01, 0.13 - h * 0.2), 0, h); leaf(ctx, a, b, size * 0.045, rng.range(0, TAU), size * 0.012, tone(...theme.foliage, rng.next()), false); }
    for (let i = 0; i < 12; i++) { const [a, b] = i % 2 ? p(rng.range(0.7, 1), -0.03, 0) : p(-0.03, rng.range(0, 1), 0); blades(ctx, a, b + 2, size * 0.085, 4, [theme.topLight, theme.scrub], rng, 0.8); if (rng.next() < 0.6) flower(ctx, a, b - size * 0.05, size * 0.026, rng.pick(theme.flowers), rng); }
  }
}

const crate = (c, x, y, w, h, rng) => {
  const top = h * 0.24;
  fill(c, '#7a5058', [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x - w / 2, y - h]]);
  for (let i = 0; i < 4; i++) { const py = y - h * (0.12 + i * 0.25); plank(c, [x - w / 2 + 2, py], [x + w / 2 - 2, py], h * 0.23, WOOD, rng); }
  for (let i = 0; i < 3; i++) { const t = (i + 0.5) / 3; plank(c, [x - w / 2 + w * 0.06 * (1 - t), y - h - top * t], [x + w / 2 + w * 0.06 * t, y - h - top * t], top * 0.38, '#e0ab76', rng); }
  plank(c, [x - w * 0.42, y - h * 0.08], [x + w * 0.42, y - h * 0.92], h * 0.14, '#b57a52', rng);
  for (const k of [-1, 1]) { plank(c, [x + k * w * 0.44, y], [x + k * w * 0.44, y - h], w * 0.13, '#b57a52', rng); for (const t of [0.12, 0.5, 0.88]) nail(c, x + k * w * 0.44, y - h * t); }
};

const barrel = (c, x, y, w, h, rng) => {
  const body = smooth([[x - w * 0.42, y - h], [x - w * 0.55, y - h * 0.5], [x - w * 0.42, y - 2], [x, y + 3], [x + w * 0.42, y - 2], [x + w * 0.55, y - h * 0.5], [x + w * 0.42, y - h]], 2);
  form(c, body, '#d29a66', '#7d4f58');
  inside(c, body, () => { for (let k = -3; k <= 3; k++) line(c, alpha(PLUM, 0.4), 1.4, [[x + k * w * 0.13, y - h], [x + k * w * 0.175, y - h / 2], [x + k * w * 0.13, y + 3]]); for (const t of [0.2, 0.8]) { line(c, '#6b5c74', h * 0.075, [[x - w * 0.6, y - h * t - 2], [x, y - h * t + 4], [x + w * 0.6, y - h * t - 2]]); line(c, alpha('#ffffff', 0.4), 1.2, [[x - w * 0.6, y - h * t - 4], [x, y - h * t + 2], [x, y - h * t + 2]]); } });
  form(c, organic(rng, x, y - h, w * 0.42, h * 0.11, { wobble: 0.02, step: 2 }), '#e8bb84', '#a8745c');
};

const column = (c, x, y, w, h, rng, color, broken) => {
  const blocks = Math.round(h / 30);
  for (let i = 0; i < blocks; i++) {
    const bh = h / blocks;
    const k = rng.range(-2.5, 2.5);
    const by = y - i * bh;
    const slant = broken && i === blocks - 1 ? bh * 0.55 : 0;
    const pts = [[x - w / 2 + k, by - 1], [x + w / 2 + k, by], [x + w / 2 + k - 1, by - bh + slant], [x + k, by - bh + slant * 0.3 - 1], [x - w / 2 + k + 1, by - bh]];
    form(c, pts, mix(color, WARM, rng.range(0, 0.25)), mix(color, PLUM, 0.4));
    inside(c, pts, () => {
      for (let n = 0; n < 12; n++) dab(c, x + rng.range(-0.5, 0.5) * w, by - rng.next() * bh, rng.range(0.8, 2.6), rng.range(0.6, 1.5), alpha(n % 2 ? PLUM : WARM, 0.25));
      line(c, alpha(PLUM, 0.35), 1.2, [[x + rng.range(-0.3, 0.3) * w, by - bh], [x + rng.range(-0.3, 0.3) * w, by - bh * 0.6], [x + rng.range(-0.4, 0.4) * w, by - bh * 0.3]]);
    });
    line(c, alpha(WARM, 0.5), 1.4, [pts[4], pts[3]], false);
  }
};

const vines = (c, x, y, drop, foliage, rng) => {
  const path = smooth([[x, y], [x + rng.range(-7, 7), y + drop / 2], [x + rng.range(-5, 5), y + drop]], 5, false);
  line(c, tone(...foliage, 0.9), 1.6, path, false);
  path.forEach(([a, b], i) => leaf(c, a, b, rng.range(7, 12), i % 2 ? 0.5 : 2.6, 3.2, tone(...foliage, rng.next())));
};

const rocks = (color, rx, h, options = {}) => (c, r) => {
  const opts = { ...options };
  if (r.next() < 0.6) stone(c, -rx * r.range(0.75, 1), 1, rx * 0.36, h * 0.42, color, r, opts);
  stone(c, 0, 0, rx, h * r.range(0.85, 1.1), color, r, opts);
  if (r.next() < 0.7) stone(c, rx * r.range(0.7, 0.95), 3, rx * 0.3, h * 0.34, color, r, opts);
  if (options.grass) for (const k of [-0.7, 0.2, 0.8]) blades(c, k * rx, 4, h * 0.34, 7, options.grass, r, 0.8);
};

const rope = (c, a, b, sag, w = 4) => {
  const path = smooth([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], 4, false);
  line(c, '#8f6a58', w, path, false);
  path.forEach(([x, y]) => line(c, '#ecd2a4', w * 0.35, [[x - 1.4, y + 1.2], [x + 1.4, y - 1.2]], false));
};

/** Buildings, furniture and rocks; same format as floraProps. */
export const builtProps = (T) => ({
  obj_barn: { w: 310, h: 260, n: 1, foot: 14, paint: (c, r) => paintCottage(c, 30, -2, 156, { ...T.farmland, roof: '#a7bd62' }, r, { barn: true }) },
  obj_cabin: { w: 280, h: 235, n: 3, foot: 14, paint: (c, r, i) => paintCottage(c, 26, -2, 138, [T.autumn_forest, T.mountain_valley, T.farmland][i], r, { timber: true }) },
  obj_windmill: {
    w: 280, h: 310, n: 1,
    paint: (c, r) => {
      const body = [[-46, 0], [-27, -160], [27, -160], [46, 0]];
      stone(c, -42, 3, 17, 15, GREY, r); stone(c, 42, 4, 19, 16, GREY, r);
      form(c, body, '#fff1da', '#c69a98');
      inside(c, body, () => {
        for (let y = -156; y < 0; y += 13) for (let x = -52 + ((y / 13) % 2) * 9; x < 52; x += 19) if (r.next() < 0.6) dab(c, x + r.range(-2, 2), y + 6, 8, 4.4, alpha(r.next() < 0.5 ? '#b58a90' : '#ffffff', 0.26));
        for (const k of [-0.6, 0.6]) line(c, '#a56f5c', 4, [[k * 60, 0], [k * 30, -160]], false);
        fill(c, alpha(PLUM, 0.16), [[14, 0], [60, 0], [40, -170], [10, -170]]);
      });
      for (let i = 0; i < 5; i++) { const w = 38 - i * 7; for (let k = -w; k < w; k += 9) shape(c, tone('#ee7a62', '#93384e', r.range(0.1, 0.8)), [[k, -157 - i * 8], [k + 10, -157 - i * 8], [k + 9, -170 - i * 8], [k + 1, -170 - i * 8]], 3); }
      dab(c, 0, -204, 3, 7, '#93384e');
      fill(c, '#74484f', smooth([[-15, 1], [-15, -32], [0, -44], [15, -32], [15, 1]], 3));
      for (const x of [-9, 0, 9]) plank(c, [x, 0], [x, -36 + Math.abs(x) * 0.6], 8.5, '#bb7650', r);
      dab(c, 9, -17, 1.8, 1.8, '#ffd86b');
      for (const [x, y] of [[-8, -80], [9, -112]]) { fill(c, '#ffd986', [[x - 7, y - 9], [x + 7, y - 9], [x + 7, y + 9], [x - 7, y + 9]]); line(c, '#8a6058', 2, [[x, y - 9], [x, y + 9]], false); line(c, '#8a6058', 2, [[x - 7, y], [x + 7, y]], false); plank(c, [x - 10, y + 11], [x + 10, y + 11], 4, WOOD, r); }
      // Lattice sails with patched canvas
      for (let i = 0; i < 4; i++) {
        c.save(); c.translate(0, -150); c.rotate(0.3 + (i * Math.PI) / 2);
        const cloth = smooth([[5, -20], [27, -22], [30, -60], [26, -106], [5, -104]], 5);
        form(c, cloth, '#fff4dc', '#dcb29a');
        inside(c, cloth, () => { for (let y = -32; y > -106; y -= 13) line(c, alpha('#a56f5c', 0.7), 2, [[4, y], [31, y - 1]], false); line(c, alpha('#a56f5c', 0.6), 1.8, [[17, -18], [17, -108]], false); if (i % 2) fill(c, '#e8927c', [[10, -48], [22, -50], [23, -65], [11, -62]]); });
        plank(c, [0, 4], [0, -112], 7, '#a9704f', r);
        c.restore();
      }
      dab(c, 0, -150, 9, 9, '#75505c'); dab(c, -2, -152, 3.5, 3.5, '#f0d9cd');
      for (const x of [-38, -24, 28, 44]) { blades(c, x, 5, 19, 7, GREEN, r, 0.8); flower(c, x + 3, -7, 5, r.pick(T.farmland.flowers), r); }
    }
  },
  obj_shop_stall: {
    w: 330, h: 200, n: 6,
    paint: (c, r, i) => {
      const theme = Object.values(T)[i];
      const cloth = [['#e8574c', '#fff3e0'], ['#2fb3b8', '#fff3e0'], ['#d8693c', '#ffe0a0'], ['#4f7fd8', '#f4faff'], ['#d8487a', '#ffe2a8'], ['#7a4fd0', '#a8f5e2']][i];
      fill(c, alpha(PLUM, 0.5), [[-92, -4], [92, -4], [88, -112], [-88, -112]]);
      for (let y = -76; y > -112; y -= 13) plank(c, [-90, y], [90, y], 13, '#a06a56', r);
      // Shelf goods
      for (let k = -76; k < 78; k += 17) { const kind = r.next(); if (kind < 0.35) { barrel(c, k, -64, 13, 17, r); } else if (kind < 0.7) { form(c, organic(r, k, -71, 6, 8, { step: 2, wobble: 0.05 }), r.pick(['#7fd0e0', '#f2a4b8', '#c0dc78']), '#6b5a94'); dab(c, k, -80, 2.5, 3, '#b07c56'); } else { dab(c, k, -67, 7, 5, '#a8604a'); blades(c, k, -69, 16, 6, GREEN, r, 0.6); } }
      for (const x of [-94, 94]) plank(c, [x, 2], [x, -126], 10, '#b57a52', r);
      // Counter with crates of produce
      for (let k = 0; k < 9; k++) plank(c, [-90 + k * 22, 0], [-90 + k * 22, -44], 21, k % 2 ? '#c98d5c' : '#bd8056', r);
      plank(c, [-103, -48], [103, -48], 11, '#e3b07c', r);
      const heap = [['#ee5548', '#ffb84a'], ['#ff9f45', '#e8703a'], ['#8cc152', '#5f9a3a']];
      heap.forEach((colors, k) => { const x = -58 + k * 56; plank(c, [x - 23, -57], [x + 23, -57], 11, '#a9704f', r); for (let n = 0; n < 12; n++) { const [px, py] = [x + r.range(-18, 18), -65 - r.range(0, 7)]; dab(c, px, py, 5, 5, mix(r.pick(colors), PLUM, 0.12)); dab(c, px - 1.4, py - 1.6, 1.5, 1.3, '#fff6df'); } });
      // Scalloped awning
      const n = 9;
      for (let k = 0; k < n; k++) {
        const [a, b] = [-112 + (k * 224) / n, -112 + ((k + 1) * 224) / n];
        const strip = [[a * 0.82, -164], [b * 0.82, -164], [b, -118], [b - 3, -106], [(a + b) / 2, -99 + r.range(-2, 2)], [a + 3, -106], [a, -118]];
        form(c, strip, cloth[k % 2], mix(cloth[k % 2], PLUM, 0.28));
        line(c, alpha('#ffffff', 0.3), 2, [[a * 0.82 + 4, -160], [a + 5, -118]], false);
        line(c, alpha(PLUM, 0.22), 1.6, [[a, -118], [b, -118]], false);
      }
      plank(c, [-94, -165], [94, -165], 8, '#e3b07c', r);
      for (const x of [-112, 112]) { line(c, '#7a5a64', 1.8, [[x * 0.93, -108], [x * 0.93, -96]], false); lamp(c, x * 0.93, -76, r); }
      // Painted board and sacks out front
      plank(c, [-31, -178], [31, -178], 23, '#e8b981', r); flower(c, 0, -178, 9, cloth[0], r); leaf(c, 8, -178, 14, 0.2, 4, '#7fb04c'); leaf(c, -8, -178, 14, 2.95, 4, '#7fb04c');
      barrel(c, 116, 5, 30, 38, r);
      for (const x of [-116, -98]) { form(c, smooth([[x - 14, 5], [x - 15, -16], [x - 6, -28], [x + 7, -28], [x + 15, -14], [x + 13, 5]], 3), '#f0d9b0', '#b08a7c'); line(c, '#a8604a', 2, [[x - 6, -25], [x + 7, -25]], false); }
      for (const x of [-70, 12, 78]) blades(c, x, 4, 15, 6, [theme.topLight, theme.scrub], r, 0.9);
    }
  },
  obj_beach_umbrella: {
    w: 220, h: 175, n: 3,
    paint: (c, r, i) => {
      const cloth = [['#ff7a64', '#fff3e0'], ['#2fb3b8', '#fff3e0'], ['#ffc34f', '#ff8f7a']][i];
      form(c, organic(r, 26, -1, 58, 9, { step: 3 }), '#fff0dc', '#e39c8c');
      for (let k = -4; k < 5; k++) line(c, k % 2 ? '#ef7f78' : '#7fc8cc', 4, [[26 + k * 11, -8], [30 + k * 11, 6]], false);
      plank(c, [-12, 3], [8, -140], 6, '#e3b07c', r);
      const ribs = 7;
      const rim = (k) => [-82 + (k / ribs) * 158, -96 - Math.sin((k / ribs) * Math.PI) * 5 + (k / ribs) * 14];
      for (let k = 0; k < ribs; k++) {
        const [a, b] = [rim(k), rim(k + 1)];
        const panel = smooth([[10, -154], [(a[0] * 0.65 + 4), a[1] - 38], a, [(a[0] + b[0]) / 2, a[1] - 7], b, [(b[0] * 0.65 + 4), b[1] - 38]], 4);
        form(c, panel, cloth[k % 2], mix(cloth[k % 2], PLUM, 0.24));
        line(c, alpha('#ffffff', 0.45), 1.6, [[10, -153], [a[0] * 0.65 + 6, a[1] - 38], a]);
      }
      dab(c, 10, -157, 4, 5, '#e3b07c');
      form(c, organic(r, 60, -10, 12, 11, { step: 3, wobble: 0.03 }), '#ffffff', '#c3a8c4');
      for (const a of [0, 2.1, 4.2]) leaf(c, 60, -10, 11, a, 5, r.pick(['#ff7a64', '#ffc34f', '#4fb8d0']), false);
    }
  },
  obj_campfire: {
    w: 140, h: 125, n: 2,
    paint: (c, r) => {
      glowOrb(c, 0, -30, 20, '#ffb347');
      dab(c, 0, -4, 40, 12, '#5d4a5c');
      for (let a = Math.PI + 0.2; a < TAU; a += 0.42) stone(c, Math.cos(a) * 45, Math.sin(a) * 13 - 1, 10, 13, GREY, r);
      for (const [x1, x2, y] of [[-34, 26, -6], [36, -24, -6], [-22, 30, -13]]) bough(c, [[x1, y + 4], [0, y - 9], [x2, y - 15]], 11, 9, '#b37a54', '#59384a', r);
      for (const [color, s, n] of [['#f0503c', 1, 7], ['#ff9a3c', 0.76, 6], ['#ffd75c', 0.52, 5], ['#fff6cf', 0.28, 3]]) for (let k = 0; k < n; k++) { const x = r.range(-20, 20) * s; const h = (76 - Math.abs(x) * 1.7) * s * r.range(0.8, 1.1); const w = 12 * s; shape(c, color, [[x, -8 - h], [x + w * 0.45, -8 - h * 0.55], [x + w, -14], [x, -7], [x - w, -14], [x - w * 0.6, -8 - h * 0.45]], 3); }
      for (let k = 0; k < 12; k++) dab(c, r.range(-34, 34), -r.range(55, 105), 1.5, 1.8, r.pick(['#ffd75c', '#ff9a3c']));
      for (let a = 0.15; a < Math.PI; a += 0.42) stone(c, Math.cos(a) * 45, Math.sin(a) * 12 + 3, 10.5, 14, GREY, r);
    }
  },
  obj_hay_bale: {
    w: 160, h: 105, n: 3,
    paint: (c, r, i) => {
      const straw = (pts, n) => inside(c, pts, () => { const b = 90; for (let k = 0; k < n; k++) { const [x, y] = [r.range(-b, b), r.range(-95, 4)]; line(c, tone('#fff0a8', '#b9803e', r.next()), 1.4, [[x, y], [x + r.range(-9, 9), y + r.range(-4, 4)]], false); } });
      if (i === 1) {
        for (const [x, y] of [[-32, 0], [34, 0], [2, -38]]) { const box = smooth([[x - 33, y], [x - 34, y - 34], [x - 30, y - 38], [x + 31, y - 39], [x + 34, y - 34], [x + 33, y + 1]], 4); form(c, box, '#f5cf66', '#b87c40'); straw(box, 330); for (const k of [-13, 13]) line(c, '#a8564a', 2.4, [[x + k, y - 38], [x + k + 1, y]], false); }
      } else {
        const side = smooth([[-46, -2], [-50, -38], [-32, -72], [12, -76], [44, -68], [52, -36], [40, -1]], 4);
        form(c, side, '#f5cf66', '#b87c40'); straw(side, 620);
        const [fx, fy] = [24, -37];
        const face = organic(r, fx, fy, 31, 37, { wobble: 0.04, step: 3 });
        form(c, face, '#fbdc80', '#cf9548');
        inside(c, face, () => { for (let t = 0; t < 30; t += 0.16) { const d = t * 1.25; const a = t * 1.3; dab(c, fx + Math.cos(a) * d * 0.83, fy + Math.sin(a) * d, 3.4, 0.9, tone('#fff0a8', '#a87038', r.next()), a + Math.PI / 2); } });
        for (const x of [-34, -14]) line(c, '#a8564a', 2.2, [[x + 6, -74], [x - 3, -38], [x + 4, -2]]);
      }
      for (let k = 0; k < 46; k++) { const [x, y] = [r.range(-66, 66), r.range(-4, 7)]; line(c, tone('#fff0a8', '#b9803e', r.next()), 1.5, [[x, y], [x + r.range(-10, 10), y + r.range(-5, 3)]], false); }
    }
  },
  obj_lantern: {
    w: 170, h: 160, n: 3,
    paint: (c, r) => {
      stone(c, -9, 3, 12, 13, GREY, r); stone(c, 10, 4, 10, 10, GREY, r);
      const bend = r.range(-7, 7);
      bough(c, [[0, 0], [bend, -52], [-2, -104], [6, -138]], 11, 7, '#b98a66', '#614457', r);
      bough(c, [[2, -126], [18, -136], [31, -128]], 6, 4, '#b98a66', '#614457', r);
      line(c, '#554660', 1.8, [[30, -127], [30, -116]], false);
      lamp(c, 30, -86, r);
      vines(c, -4, -96, 54, GREEN, r);
      blades(c, -14, 5, 20, 8, GREEN, r, 0.8); blades(c, 17, 5, 16, 7, GREEN, r, 0.8);
    }
  },
  obj_signpost: {
    w: 180, h: 160, n: 2,
    paint: (c, r) => {
      stone(c, -10, 4, 13, 13, GREY, r); stone(c, 12, 4, 10, 10, GREY, r);
      plank(c, [1, 3], [-1, -138], 13, '#a9704f', r);
      const board = (y, dir, tilt, color) => {
        const [a, b] = [-dir * 34, dir * 48];
        plank(c, [a, y], [b, y + tilt], 25, color, r);
        fill(c, mix(color, PLUM, 0.08), [[b - dir, y + tilt - 12], [b + dir * 17, y + tilt], [b - dir, y + tilt + 12]]);
        for (let k = 0; k < 4; k++) line(c, alpha(PLUM, 0.6), 2.6, [[a * 0.6 + dir * k * 17, y - 4 + (k % 2) * 3], [a * 0.6 + dir * k * 17 + dir * 5, y + 3], [a * 0.6 + dir * k * 17 + dir * 10, y - 3 + tilt * 0.4]]);
        nail(c, 0, y - 5); nail(c, 0, y + 6);
      };
      board(-116, 1, -5, '#e3b07c'); board(-84, -1, 4, '#d1956a');
      vines(c, 5, -68, 44, GREEN, r);
      dab(c, -1, -140, 8, 4, '#7fb04c');
      blades(c, -16, 5, 23, 9, GREEN, r, 0.8); blades(c, 16, 6, 18, 8, GREEN, r, 0.8); flower(c, 23, -8, 5, '#ffcf4d', r); flower(c, -23, -10, 5, '#fff3e0', r);
    }
  },
  // Readable boards: the text is laid over the pale panel by the Signboard entity
  obj_clue_board: { w: 230, h: 160, n: 2, paint: (c, r) => signboard(c, r, 166, 64) },
  obj_guide_board: { w: 264, h: 160, n: 2, paint: (c, r) => signboard(c, r, 200, 64) },
  obj_starfish: {
    w: 130, h: 90, foot: 40, n: 4,
    paint: (c, r, i) => {
      const color = ['#ff8a5c', '#f2688a', '#ffb347', '#c37ae0'][i];
      const star = (x, y, s, col) => {
        const t = r.range(0, 1.2);
        const pts = smooth(Array.from({ length: 10 }, (_, k) => { const a = t + (k / 10) * TAU; const d = s * (k % 2 ? 0.42 : r.range(0.92, 1.08)); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.74]; }), 2);
        fill(c, alpha(PLUM, 0.2), pts.map(([a, b]) => [a + 3, b + 5]));
        form(c, pts, mix(col, WARM, 0.2), mix(col, PLUM, 0.25));
        for (let k = 0; k < 5; k++) { const a = t + (k / 5) * TAU; for (let d = 0.12; d < 0.85; d += 0.13) dab(c, x + Math.cos(a) * d * s, y + Math.sin(a) * d * s * 0.74, s * 0.05 * (1.1 - d * 0.6), s * 0.042, '#fff0d8'); }
      };
      star(-6, -4, 34, color); star(38, 13, 14, mix(color, '#ffd76a', 0.4));
      shell(c, 34, -20, 13, r); dab(c, -44, 14, 4, 3, '#fff3e0'); dab(c, -36, 20, 3, 2, '#e8b6a4');
    }
  },
  obj_shells: { w: 90, h: 50, n: 4, paint: (c, r) => { shell(c, -20, -6, 13, r); shell(c, 14, -5, r.range(9, 15), r); for (let k = 0; k < 8; k++) dab(c, r.range(-36, 36), r.range(-7, 5), r.range(1.5, 3.4), 1.8, r.pick(['#fff3e0', '#e8b6a4', '#c7a9b8'])); } },
  obj_wheelbarrow: {
    w: 220, h: 115, n: 1,
    paint: (c, r) => {
      for (const [x, y] of [[-40, 0], [-16, 1]]) plank(c, [x + 6, -34], [x, y], 7, '#96604c', r);
      plank(c, [-96, -66], [50, -22], 7, '#96604c', r);
      for (let k = 0; k < 80; k++) dab(c, r.range(-50, 44), -56 - r.range(0, 15) * (1 - Math.abs(k - 40) / 70), r.range(3, 6), r.range(2, 4), tone('#a8705a', '#59384a', r.next()));
      for (const [x, s] of [[-32, 24], [-8, 30], [18, 26]]) { blades(c, x, -62, s, 7, GREEN, r, 0.6); flower(c, x + r.range(-4, 4), -62 - s * 0.9, 7, r.pick(['#ff8fa8', '#ffcf4d', '#fff3e0']), r); }
      const tub = [[-60, -58], [56, -56], [36, -18], [-36, -18]];
      fill(c, '#7a5058', tub);
      inside(c, tub, () => { for (let k = 0; k < 3; k++) plank(c, [-64, -52 + k * 13], [62, -50 + k * 13], 13, '#cf7d5a', r); });
      plank(c, [-64, -59], [60, -57], 7, '#e3a27a', r);
      plank(c, [-104, -58], [58, -14], 7.5, '#b57a52', r);
      wheel(c, 62, -16, 16, r);
      blades(c, -60, 4, 18, 7, GREEN, r, 0.8); blades(c, 24, 4, 14, 6, GREEN, r, 0.8);
    }
  },
  obj_wooden_crate: { w: 150, h: 125, n: 3, paint: (c, r, i) => { if (i) crate(c, 40, 0, 40, 34, r); crate(c, i ? -18 : 0, 1, 68, 60, r); if (i === 2) { barrel(c, 46, 5, 30, 40, r); } if (i === 1) for (let k = 0; k < 9; k++) { const [x, y] = [40 + r.range(-15, 15), -40 - r.range(0, 6)]; dab(c, x, y, 5, 5, r.pick(['#ee5548', '#ff9f45'])); dab(c, x - 1.5, y - 1.5, 1.5, 1.3, '#fff6df'); } } },
  obj_barrel: { w: 100, h: 80, n: 2, paint: (c, r, i) => { barrel(c, -10, 0, 40, 54, r); if (i) barrel(c, 25, 3, 30, 38, r); } },
  obj_wooden_fence: {
    w: 270, h: 110, n: 4,
    paint: (c, r, i) => {
      const posts = [-70, -24, 24, 70].map((x) => [x + r.range(-5, 5), r.range(56, 74), r.range(-4, 4)]);
      for (const h of [20, 44]) for (let k = 0; k < 3; k++) {
        const [a, b] = [posts[k], posts[k + 1]];
        if (i === 3 && k === 1 && h === 44) { plank(c, [a[0], -h], [b[0] - 6, -7], 9.5, '#cf8a62', r); continue; }
        plank(c, [a[0] - 9, -h + r.range(-4, 4)], [b[0] + 9, -h + r.range(-4, 4)], 10, r.pick(['#cf8a62', '#d99a6c', '#c27e5c']), r);
      }
      for (const [x, h, t] of posts) { plank(c, [x, 3], [x + t, -h], 14, '#b5745a', r); dab(c, x + t, -h, 7, 3.5, '#eabf92'); nail(c, x + t * 0.3, -20); nail(c, x + t * 0.6, -44); }
      if (i % 2 === 0) vines(c, posts[i ? 1 : 2][0], -58, 48, GREEN, r);
      for (const [x] of posts) blades(c, x + r.range(-8, 8), 5, r.range(16, 27), 8, GREEN, r, 0.8);
      flower(c, r.range(-60, 60), -9, 6, '#fff3e0', r); flower(c, r.range(-60, 60), -7, 5, '#ffcf4d', r);
    }
  },
  obj_rope_fence: {
    w: 280, h: 110, n: 3,
    paint: (c, r) => {
      const posts = [-86, -30, 30, 86].map((x) => [x + r.range(-6, 6), r.range(58, 76), r.range(-5, 5)]);
      for (const h of [28, 52]) for (let k = 0; k < 3; k++) rope(c, [posts[k][0], -h], [posts[k + 1][0], -h], r.range(9, 17));
      for (const [x, h, t] of posts) { bough(c, [[x, 3], [x + t / 2, -h / 2], [x + t, -h]], 14, 12, '#d9ab7c', '#8a5a5c', r); dab(c, x + t, -h, 6, 3, '#f5d8ac'); for (const y of [28, 52]) for (const d of [-2, 2]) line(c, '#ecd2a4', 3, [[x - 7, -y + d], [x + 8, -y + d + 1]], false); form(c, organic(r, x + 3, 3, 16, 5, { step: 3 }), '#fbe3ac', '#dcae74'); }
      shell(c, 5, 0, 9, r);
    }
  },
  obj_cave_entrance: {
    w: 320, h: 215, n: 1,
    paint: (c, r) => {
      const gray = '#c3c0dc';
      for (const [x, y, rx, h] of [[-78, -36, 62, 88], [74, -40, 64, 96], [0, -66, 84, 118]]) stone(c, x, y, rx, h, gray, r, { snow: true });
      for (const [x, y, rx, h] of [[-96, 0, 48, 84], [98, 0, 46, 78], [-62, 1, 36, 104], [66, 1, 36, 98]]) stone(c, x, y, rx, h, gray, r, { snow: true });
      const mouth = smooth([[-50, 2], [-54, -44], [-34, -84], [0, -98], [36, -82], [54, -40], [48, 2]], 4);
      fill(c, '#77709f', mouth.map(([x, y]) => [x * 1.13, y * 1.08]));
      const g = c.createRadialGradient(0, -10, 8, 0, -30, 80); g.addColorStop(0, '#2c2240'); g.addColorStop(1, '#4c4274');
      fill(c, g, mouth);
      inside(c, mouth, () => { for (let k = -44; k < 48; k += 11) { const l = r.range(12, 36) * (1 - Math.abs(k) / 90); const y = -98 + Math.abs(k) * 0.95; form(c, [[k - 5, y - 9], [k + 6, y - 9], [k, y + l]], '#c9ecff', '#7f94d8'); } for (const [x, s] of [[-26, 24], [-14, 16], [30, 21]]) { glowOrb(c, x, -s * 0.5, 8, '#7fdcff'); form(c, [[x - 5, 0], [x - 4, -s * 0.7], [x, -s], [x + 5, -s * 0.6], [x + 5, 0]], '#d8fbff', '#5a9ee0'); } });
      for (const [x, rx, h] of [[-58, 19, 20], [60, 22, 22], [-120, 17, 15], [128, 15, 14]]) stone(c, x, 5, rx, h, gray, r, { snow: true });
    }
  },
  obj_stone_arch_ruin: {
    w: 250, h: 270, n: 2,
    paint: (c, r) => {
      const color = '#e2ccc0';
      for (const x of [-74, 74]) column(c, x, 0, 40, 146, r, color);
      const n = 9;
      for (let k = 0; k < n; k++) {
        const [a0, a1] = [Math.PI + (k / n) * Math.PI, Math.PI + ((k + 0.97) / n) * Math.PI];
        const j = r.range(-3, 5);
        const at = (a, d) => [Math.cos(a) * d, -146 + Math.sin(a) * d * 0.86];
        const block = [at(a0, 53), at((a0 + a1) / 2, 53), at(a1, 53), at(a1, 95 + j), at((a0 + a1) / 2, 98 + j), at(a0, 95 + j)];
        form(c, block, mix(color, WARM, r.range(0, 0.3)), mix(color, PLUM, 0.42));
        inside(c, block, () => { for (let q = 0; q < 16; q++) { const [x, y] = at(r.range(a0, a1), r.range(54, 98)); dab(c, x, y, r.range(0.8, 2.6), 1.3, alpha(q % 2 ? PLUM : WARM, 0.28)); } });
        if (k === 4) { const [x, y] = at((a0 + a1) / 2, 74); glowOrb(c, x, y, 5, '#7ff0e0'); }
      }
      for (const x of [-74, 74]) { plank(c, [x - 27, -148], [x + 27, -148], 13, color, r); stone(c, x - 23, 4, 14, 14, color, r); stone(c, x + 21, 5, 17, 15, color, r); }
      for (const [x, y, d] of [[-62, -192, 62], [-88, -142, 76], [66, -186, 44], [22, -198, 34]]) vines(c, x, y, d, GREEN, r);
      for (const x of [-92, -52, 60, 96]) blades(c, x, 6, 22, 8, GREEN, r, 0.8);
    }
  },
  obj_stone_pillar: {
    w: 140, h: 210, n: 3,
    paint: (c, r, i) => {
      const color = i === 1 ? '#c9c8e0' : '#e2ccc0';
      const h = [168, 150, 120][i];
      column(c, 0, -10, 46, h, r, color, true);
      plank(c, [-34, -8], [34, -7], 17, color, r);
      const [gx, gy] = [0, -h * 0.55]; // carved spiral
      const spiral = Array.from({ length: 26 }, (_, k) => [gx + Math.cos(k * 0.5) * (2 + k * 0.42), gy + Math.sin(k * 0.5) * (2 + k * 0.42)]);
      line(c, alpha(PLUM, 0.45), 3, spiral, false); line(c, alpha(WARM, 0.5), 1.3, spiral.map(([x, y]) => [x + 1.6, y + 1.6]), false);
      vines(c, -20, -h + 8, 72, GREEN, r); vines(c, 16, -h + 24, 36, GREEN, r);
      stone(c, 41, 4, 17, 17, color, r); stone(c, -40, 5, 12, 11, color, r);
      blades(c, -26, 6, 22, 9, GREEN, r, 0.8); blades(c, 24, 7, 17, 7, GREEN, r, 0.8);
    }
  },
  obj_rock_large: { w: 250, h: 145, n: 6, paint: (c, r, i) => rocks(['#e3cdd2', '#d9c0c4', '#cfc6d8'][i % 3], 82, 92, { grass: GREEN })(c, r) },
  obj_rock_mossy: { w: 220, h: 125, n: 4, paint: (c, r) => { rocks('#cfc3c8', 70, 78, { moss: ['#a9cc5e', '#4c7a48'], grass: GREEN })(c, r); fern(c, -58, 5, 26, GREEN, r); } },
  obj_rock_small: { w: 160, h: 90, n: 5, paint: (c, r) => rocks('#ddc9d0', 44, 48, { grass: GREEN })(c, r) },
  obj_rock_snow: { w: 220, h: 125, n: 4, paint: (c, r) => rocks('#b9bcdc', r.range(42, 70), r.range(48, 82), { snow: true })(c, r) },
  obj_rock_sand: { w: 220, h: 125, n: 5, paint: (c, r) => rocks(r.pick(['#f0b48a', '#e8a07f', '#f5c79a']), r.range(40, 72), r.range(40, 84))(c, r) },
  obj_pebbles: { w: 90, h: 40, n: 4, paint: (c, r) => { for (let k = 0; k < 7; k++) stone(c, r.range(-32, 32), r.range(-6, 4), r.range(4, 10), r.range(4, 9), GREY, r); } },
  obj_crystals: {
    w: 130, h: 105, n: 4,
    paint: (c, r, i) => {
      const color = ['#8fe6ff', '#c59bff', '#8dffe2', '#ffa6e6'][i];
      glowOrb(c, 0, -32, 15, color);
      for (const [x, h, a, w] of [[-20, 40, -0.5, 9], [22, 46, 0.42, 10], [-8, 66, -0.14, 13], [9, 54, 0.16, 11], [0, 30, 0, 10]]) { c.save(); c.translate(x * 0.7, 0); c.rotate(a); fill(c, mix(color, PLUM, 0.35), [[0, 0], [w, -2], [w * 0.9, -h * 0.75], [0, -h]]); fill(c, mix(color, '#ffffff', 0.35), [[0, 0], [-w, -2], [-w * 0.9, -h * 0.72], [0, -h]]); fill(c, mix(color, '#ffffff', 0.05), [[-w * 0.35, 0], [w * 0.4, 0], [w * 0.35, -h * 0.68], [0, -h], [-w * 0.3, -h * 0.68]]); line(c, alpha('#ffffff', 0.7), 1.2, [[-w * 0.35, -3], [-w * 0.3, -h * 0.68], [0, -h]], false); c.restore(); }
      stone(c, -26, 4, 13, 10, '#8f86b8', r); stone(c, 25, 5, 12, 9, '#8f86b8', r);
    }
  },
  obj_bones: { w: 110, h: 60, n: 2, paint: (c, r) => { for (const [x, h] of [[-26, 24], [-10, 31], [6, 29], [21, 21]]) line(c, '#f3e2cc', 4.5, [[x, 2], [x - 9, -h * 0.6], [x + 4, -h]]); line(c, '#cfae9f', 5, [[-38, -1], [32, -1]], false); form(c, organic(r, 40, -9, 14, 11, { step: 2, wobble: 0.06 }), '#fff3e0', '#c9a49a'); dab(c, 37, -10, 3, 3.6, '#59384a'); dab(c, 47, -9, 2.6, 3.2, '#59384a'); } },
  obj_beehive: { w: 100, h: 100, n: 1, paint: (c, r) => { for (const x of [-22, 22]) plank(c, [x, 2], [x * 0.85, -26], 6, '#96604c', r); plank(c, [-32, -27], [32, -27], 7, WOOD, r); for (let k = 0; k < 6; k++) { const w = 27 * Math.sin(Math.PI * (0.42 + k * 0.095)); form(c, organic(r, 0, -35 - k * 8.5, w, 6.5, { step: 2, wobble: 0.03 }), '#ffd98a', '#bb7a44'); } dab(c, 0, -40, 5, 4.4, '#59384a'); for (const [x, y] of [[-32, -62], [30, -50], [25, -80]]) { dab(c, x, y - 2.6, 3.2, 2, 'rgba(255,255,255,0.8)', 0.5); dab(c, x, y, 3.4, 2.4, '#ffc23c'); dab(c, x + 0.8, y, 0.8, 2.3, '#4a3340'); } } }
});

/** Two posts, a framed pale panel `w` by `h` and a shingled cap. The panel's lower edge sits 30 above the feet. */
function signboard(c, r, w, h) {
  const [top, bottom] = [-30 - h, -30];
  for (const x of [-w * 0.38, w * 0.38]) {
    stone(c, x - 9, 4, 12, 12, GREY, r); stone(c, x + 11, 5, 10, 9, GREY, r);
    plank(c, [x, 3], [x + r.range(-2, 2), top - 10], 12, '#a9704f', r);
  }
  const rows = Math.round(h / 25);
  for (let i = 0; i < rows; i++) plank(c, [-w / 2, top + (i + 0.5) * (h / rows)], [w / 2, top + (i + 0.5) * (h / rows)], h / rows + 1, '#f3dcae', r);
  for (const y of [top, bottom]) plank(c, [-w / 2 - 7, y], [w / 2 + 7, y + r.range(-2, 2)], 8, '#b5744f', r);
  for (const x of [-w / 2, w / 2]) { plank(c, [x, top - 5], [x, bottom + 5], 8, '#b5744f', r); nail(c, x, top); nail(c, x, bottom); }
  for (let x = -w / 2 - 14; x < w / 2 + 12; x += 17) shape(c, tone('#ee7a62', '#93384e', r.range(0.1, 0.8)), [[x, top - 18], [x + 18, top - 18], [x + 17, top - 2 + r.range(-2, 2)], [x + 2, top - 2 + r.range(-2, 2)]], 3);
  plank(c, [-w / 2 - 14, top - 19], [w / 2 + 14, top - 19], 9, '#e3a27a', r);
  vines(c, w / 2 - 4, bottom - 14, 24, GREEN, r);
  for (const x of [-w * 0.44, -w * 0.3, w * 0.32, w * 0.45]) { blades(c, x, 6, 16, 7, GREEN, r, 0.8); flower(c, x + 6, -5, 4, r.pick(['#ffcf4d', '#fff3e0', '#ff8fa8']), r); }
}

function shell(c, x, y, s, r) {
  const color = r.pick(['#ffd9c4', '#f7b8b0', '#ead0f0', '#fff0d0']);
  const fan = smooth([[x, y + s * 0.6], [x - s, y - s * 0.1], [x - s * 0.62, y - s * 0.72], [x, y - s], [x + s * 0.62, y - s * 0.72], [x + s, y - s * 0.1]], 2);
  fill(c, alpha(PLUM, 0.18), fan.map(([a, b]) => [a + 2, b + 3]));
  form(c, fan, color, mix(color, '#b0607c', 0.5));
  for (const k of [-0.75, -0.4, 0, 0.4, 0.75]) line(c, alpha('#ffffff', 0.55), s * 0.09, [[x, y + s * 0.5], [x + k * s * 0.9, y - s * (0.85 - Math.abs(k) * 0.4)]], false);
}

// --- Pickups --------------------------------------------------------------------

/** Collectible icons on a 128 canvas, centred. */
export const PICKUPS = {
  sign_arrow: (c) => {
    // Points right; signs turn it towards their target
    const arrow = [[-50, -15], [6, -15], [6, -42], [54, 0], [6, 42], [6, 15], [-50, 15]];
    fill(c, '#7d2f3c', arrow.map(([x, y]) => [x + 3, y + 5]));
    form(c, arrow, '#f0705c', '#c4443f');
    line(c, alpha('#ffffff', 0.6), 4, [[-44, -9], [2, -9]], false);
  },
  icon_coin: (c, r) => {
    form(c, organic(r, 3, 4, 45, 47, { wobble: 0.01, count: 16, step: 3 }), '#d98a34', '#93502f');
    form(c, organic(r, 0, 0, 45, 47, { wobble: 0.01, count: 16, step: 3 }), '#ffe07a', '#f0a535');
    for (const [d, w, k] of [[37, 3, '#c97a30'], [35, 1.6, '#fff3b8']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(0, 0, d, 0, TAU); c.stroke(); }
    for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; line(c, alpha('#a8602c', 0.6), 2, [[Math.cos(a) * 40, Math.sin(a) * 42], [Math.cos(a) * 44, Math.sin(a) * 46]], false); }
    line(c, '#b56a2c', 5, [[0, 24], [-2, 6], [1, -8]]); leaf(c, 0, -4, 27, -0.6, 9, '#b56a2c'); leaf(c, 0, 0, 25, -2.5, 9, '#c97a30');
    dab(c, -20, -23, 5, 12, alpha('#ffffff', 0.65), 0.75);
  },
  icon_water: (c, r) => {
    const drop = smooth([[0, -52], [16, -22], [34, 8], [28, 36], [0, 49], [-28, 36], [-34, 8], [-16, -22]], 3);
    form(c, drop, '#9cecff', '#2c7fd0');
    inside(c, drop, () => { line(c, alpha('#ffffff', 0.4), 4, [[-34, 24], [-12, 17], [10, 25], [36, 16]]); line(c, alpha('#1d5fae', 0.35), 5, [[-30, 38], [-6, 33], [14, 40], [36, 32]]); dab(c, 14, 14, 4, 4, alpha('#ffffff', 0.5)); dab(c, 5, 28, 2.6, 2.6, alpha('#ffffff', 0.6)); });
    dab(c, -14, 2, 6, 15, alpha('#ffffff', 0.85), 0.3); dab(c, -9, 25, 3, 4, alpha('#ffffff', 0.7));
  },
  icon_fertilizer_bag: (c, r) => {
    const sack = smooth([[-36, 46], [-41, 6], [-28, -22], [-18, -28], [20, -28], [30, -20], [42, 8], [37, 47], [0, 51]], 3);
    form(c, smooth([[-24, -26], [-31, -47], [-10, -41], [2, -50], [14, -41], [32, -46], [24, -25]], 3), '#f7dfb2', '#b08268');
    form(c, sack, '#f7dfb2', '#a87a68');
    inside(c, sack, () => { for (let k = -44; k < 48; k += 5) { line(c, alpha('#a87a58', 0.2), 1, [[k, -30], [k, 52]], false); line(c, alpha('#a87a58', 0.2), 1, [[-46, k + 8], [46, k + 8]], false); } line(c, alpha(PLUM, 0.2), 4, [[-24, -20], [-16, 6], [-22, 40]]); });
    dab(c, 0, 14, 21, 20, '#7fb04c'); leaf(c, 0, 23, 22, -0.8, 7, '#f4ffcf'); leaf(c, 0, 23, 20, -2.4, 7, '#e2f5a8');
    rope(c, [-26, -26], [26, -26], 4, 6);
  },
  icon_wood: (c, r) => { for (const [x, y] of [[-20, 24], [20, 26], [0, -10]]) { bough(c, [[x - 33, y + 3], [x, y], [x + 24, y - 3]], 30, 29, '#b98a66', '#614457', r); form(c, organic(r, x + 25, y - 3, 11, 16, { step: 2, wobble: 0.04 }), '#f5d8a4', '#c48f66'); for (const k of [3, 6, 9]) { c.strokeStyle = alpha('#93594c', 0.7); c.lineWidth = 1.3; c.beginPath(); c.ellipse(x + 25, y - 3, k * 0.9, k * 1.45, 0, 0, TAU); c.stroke(); } } leaf(c, -8, -26, 18, -2.4, 6, '#8cc152'); },
  icon_stone: (c, r) => { stone(c, -22, 40, 25, 38, '#cfc3d4', r); stone(c, 24, 42, 24, 34, '#d9cbd0', r); stone(c, 0, 30, 36, 66, '#e3d5da', r, { moss: ['#a9cc5e', '#4c7a48'] }); },
  icon_power_up: (c, r) => {
    glowOrb(c, 0, 0, 19, '#fff08a');
    const bolt = [[12, -54], [-30, 8], [-6, 8], [-15, 54], [31, -14], [6, -13], [20, -52]];
    fill(c, '#b0563a', bolt.map(([x, y]) => [x + 4, y + 4])); form(c, bolt, '#fff3a0', '#ff9a35');
    line(c, alpha('#ffffff', 0.85), 4, [[8, -44], [-19, 2]], false);
    for (const [x, y, s] of [[-38, -28, 13], [38, 18, 14], [-32, 40, 9]]) for (const a of [0, 1.57, 3.14, 4.71]) leaf(c, x, y, s, a, s * 0.17, '#fffbe0', false);
  }
};
