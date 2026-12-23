import { alpha, mix } from './palette.js';
import {
  PLUM, WARM, blades, bough, dab, fill, flower, foliageMass, form, groundShadow, inside, leaf, line, organic, ribbon,
  shape, smooth, stone, tone
} from './brush.js';

const TAU = Math.PI * 2;
const BARK = ['#a67c5b', '#65455a'];

// --- Trees: every painter stands on (x, y) and is about `s` tall ----------------

function roots(ctx, x, y, w, [light, dark], rng) {
  for (const side of [-1, -0.4, 0.5, 1]) {
    bough(ctx, [[x + side * w * 0.2, y - w * 0.7], [x + side * w * 0.6, y - w * 0.15], [x + side * w * rng.range(1, 1.5), y + w * rng.range(0.02, 0.16)]], w * 0.42, w * 0.08, light, dark, rng);
  }
}

/** Broad crown on forking boughs. Crown lobes are scattered, so each tree has its own outline. */
function broadleaf(ctx, x, y, s, foliage, rng, { bark = BARK, spread = 1, tall = 1, trunk = 0.085, accents, long, birch = false, sparse = 1, leafSize = 0.17 } = {}) {
  const lean = rng.range(-0.07, 0.07) * s;
  const w = s * trunk * rng.range(0.9, 1.15);
  const fork = [x + lean * 0.6, y - s * 0.34];
  roots(ctx, x, y, w, bark, rng);
  bough(ctx, [[x, y + 1], [x - lean * 0.4, y - s * 0.18], fork], w * 1.25, w * 0.8, ...bark, rng);
  for (const k of [-1, 0.15, 1]) {
    bough(ctx, [[fork[0], fork[1] + s * 0.06], [fork[0] + k * s * 0.08, fork[1] - s * 0.05], [fork[0] + k * s * 0.2 * spread, fork[1] - s * rng.range(0.13, 0.2)]], w * 0.66, w * 0.25, ...bark, rng);
  }
  if (birch) {
    for (let i = 0; i < 9; i++) {
      const t = rng.range(0.03, 0.32);
      dab(ctx, x + rng.range(-0.35, 0.35) * w, y - t * s, w * rng.range(0.15, 0.35), s * 0.005, alpha(PLUM, 0.65), rng.range(-0.2, 0.2));
    }
  }
  const cx = x + lean;
  const lobes = [];
  const outer = rng.pick([6, 7, 8]);
  const turn = rng.range(0, 1);
  for (let i = 0; i < outer; i++) {
    const a = ((i + turn + rng.range(-0.2, 0.2)) / outer) * TAU;
    const r = s * rng.range(0.125, 0.185);
    lobes.push([cx + Math.cos(a) * s * 0.25 * spread, y - s * 0.62 * (0.55 + tall * 0.45) + Math.sin(a) * s * 0.2 * tall, r]);
  }
  lobes.push([cx + rng.range(-0.05, 0.05) * s, y - s * 0.62, s * 0.2], [cx + rng.range(-0.1, 0.1) * s, y - s * (0.6 + 0.2 * tall), s * 0.15]);
  lobes.sort((a, b) => a[1] - b[1]);
  foliageMass(ctx, lobes, foliage, rng, { leaf: leafSize, density: (s > 150 ? 1.5 : s > 80 ? 1 : 0.55) * sparse, accents, long });
}

function poplar(ctx, x, y, s, foliage, rng) {
  const w = s * 0.055;
  roots(ctx, x, y, w, BARK, rng);
  bough(ctx, [[x, y], [x + rng.range(-3, 3), y - s * 0.2], [x, y - s * 0.5]], w * 1.3, w * 0.6, ...BARK, rng);
  const lobes = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const r = s * (0.05 + Math.sin(Math.PI * (0.16 + t * 0.76)) * 0.085);
    lobes.push([x + rng.range(-0.055, 0.055) * s, y - s * (0.93 - t * 0.72), r]);
  }
  foliageMass(ctx, lobes, foliage, rng, { density: s > 150 ? 1.2 : 0.7, leaf: 0.21 });
}

function willow(ctx, x, y, s, foliage, rng) {
  broadleaf(ctx, x, y, s, foliage, rng, { spread: 1.05, tall: 0.7, trunk: 0.1 });
  for (let i = 0; i < 34; i++) {
    const k = rng.range(-1, 1);
    const px = x + k * s * 0.4;
    const from = y - s * (0.68 - Math.abs(k) * 0.12);
    const length = s * rng.range(0.22, 0.42);
    const strand = smooth([[px, from], [px + k * s * 0.05, from + length * 0.5], [px + k * s * 0.04 + rng.range(-4, 4), from + length]], 5, false);
    line(ctx, tone(...foliage, 0.8), 1.2, strand, false);
    strand.forEach(([a, b], n) => leaf(ctx, a, b, s * 0.045, Math.PI / 2 + (n % 2 ? 0.7 : -0.7), s * 0.009, tone(...foliage, rng.range(0, 0.8)), false));
  }
}

function palm(ctx, x, y, s, foliage, rng) {
  const lean = rng.pick([-1, 1]) * rng.range(0.08, 0.26) * s;
  const path = smooth([[x, y], [x + lean * 0.2, y - s * 0.24], [x + lean * 0.65, y - s * 0.5], [x + lean, y - s * 0.7]], 3, false);
  const w = s * 0.075;
  const trunk = ribbon(path, w * 1.35, w * 0.62);
  form(ctx, trunk, '#d2a06d', '#7d5468');
  inside(ctx, trunk, () => {
    for (let i = 2; i < path.length; i += Math.max(2, Math.round(s / 90))) {
      const [a, b] = path[i];
      line(ctx, alpha(PLUM, 0.42), s * 0.007, [[a - w, b - 2], [a, b + w * 0.2], [a + w, b - 2]]);
      line(ctx, alpha(WARM, 0.4), s * 0.005, [[a - w, b], [a, b + w * 0.2 + 2], [a + w * 0.2, b + 1]]);
    }
  });
  const [cx, cy] = path[path.length - 1];
  const count = rng.pick([9, 10, 11]);
  const fronds = Array.from({ length: count }, (_, i) => Math.PI * (0.94 + ((i + rng.range(-0.25, 0.25)) / (count - 1)) * 1.12)).sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const a of fronds) {
    const reach = s * rng.range(0.34, 0.43);
    const c = Math.cos(a);
    const droop = s * (0.05 + Math.abs(c) * 0.2) * rng.range(0.8, 1.2);
    const rib = smooth([[cx, cy], [cx + c * reach * 0.45, cy + Math.sin(a) * reach * 0.55 - s * 0.035], [cx + c * reach * 0.85, cy + Math.sin(a) * reach * 0.62 + droop * 0.5], [cx + c * reach * 1.04, cy + Math.sin(a) * reach * 0.5 + droop]], s / 62, false);
    const base = rng.range(0.1, 0.65) + (Math.sin(a) + 1) * 0.12;
    rib.forEach(([px, py], i) => {
      const [qx, qy] = rib[Math.min(rib.length - 1, i + 1)];
      const [ox, oy] = rib[Math.max(0, i - 1)];
      const dir = Math.atan2(qy - oy, qx - ox);
      const t = i / rib.length;
      const len = s * 0.135 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.82)) + s * 0.012;
      for (const side of [-1, 1]) leaf(ctx, px, py, len, dir + side * (1.05 - t * 0.5), s * 0.012, tone(...foliage, base + (side * c > 0 ? 0.25 : 0) + rng.range(-0.1, 0.1)), false);
    });
    line(ctx, tone(...foliage, 0), s * 0.008, rib, false);
  }
  for (const [dx, dy] of [[-0.03, 0.02], [0.028, 0.028], [0, 0.045]]) {
    dab(ctx, cx + dx * s, cy + dy * s, s * 0.026, s * 0.028, '#7a4a3e');
    dab(ctx, cx + dx * s - s * 0.008, cy + dy * s - s * 0.01, s * 0.009, s * 0.008, '#d9a273');
  }
}

function pine(ctx, x, y, s, foliage, rng, { snow = false } = {}) {
  const [light, dark] = foliage;
  bough(ctx, [[x, y], [x + 1, y - s * 0.1], [x, y - s * 0.24]], s * 0.065, s * 0.05, ...BARK, rng);
  roots(ctx, x, y, s * 0.045, BARK, rng);
  const tiers = rng.pick([6, 7, 7, 8]);
  const girth = rng.range(0.23, 0.31);
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const w = s * (girth * (1 - t) ** 0.85 + 0.03) * rng.range(0.92, 1.08);
    const base = y - s * (0.13 + t * 0.72);
    const tip = base - s * (0.24 - t * 0.08);
    const n = 9;
    const hem = Array.from({ length: n + 1 }, (_, k) => {
      const u = (k / n) * 2 - 1;
      return [x + u * w, base + (1 - u * u) * s * 0.035 + (k % 2 ? s * 0.022 : -s * 0.008) * rng.range(0.6, 1.3) - Math.abs(u) * s * 0.012];
    });
    const body = [[x + rng.range(-2, 2), tip], ...hem.reverse()];
    const g = ctx.createLinearGradient(x - w, tip, x + w, base);
    g.addColorStop(0, light);
    g.addColorStop(0.5, mix(light, dark, 0.55));
    g.addColorStop(1, mix(dark, PLUM, 0.2));
    fill(ctx, alpha(PLUM, 0.28), body.map(([a, b]) => [a, b + s * 0.018]));
    fill(ctx, g, body);
    // Needles sweep down and outwards
    const needles = Math.round(w * (s > 120 ? 2.4 : 1.2));
    for (let k = 0; k < needles; k++) {
      const u = rng.range(-1, 1);
      const v = rng.range(0.25, 1);
      const px = x + u * w * v;
      const py = tip + (base - tip) * v + (1 - u * u) * s * 0.02;
      line(ctx, tone(light, dark, 0.35 + u * 0.35 + rng.range(-0.3, 0.3)), Math.max(0.8, s * 0.006), [[px, py - s * 0.022], [px + u * s * 0.02, py + s * 0.008]], false);
    }
    if (snow) {
      for (let k = 0; k < 4 + (1 - t) * 5; k++) {
        const u = rng.range(-0.85, 0.75);
        const v = rng.range(0.45, 0.95);
        const [px, py, r] = [x + u * w * v, tip + (base - tip) * v, s * rng.range(0.018, 0.04)];
        dab(ctx, px + 1, py + r * 0.3, r * 1.3, r * 0.6, '#b9cfe8', u * 0.5);
        dab(ctx, px, py, r * 1.3, r * 0.55, '#fafdff', u * 0.5);
      }
    }
  }
  if (snow) shape(ctx, '#ffffff', [[x, y - s * 1.0], [x + s * 0.03, y - s * 0.9], [x + s * 0.012, y - s * 0.89], [x - s * 0.01, y - s * 0.875], [x - s * 0.032, y - s * 0.9]]);
  else for (let i = 0; i < 6; i++) dab(ctx, x + rng.range(-0.14, 0.14) * s, y - s * rng.range(0.18, 0.5), s * 0.011, s * 0.019, '#9b6a4c');
}

function bareTree(ctx, x, y, s, foliage, rng, { snow = false } = {}) {
  const bark = ['#a08d92', '#5b4a64'];
  const grow = (px, py, angle, length, w, depth) => {
    const ex = px + Math.cos(angle) * length;
    const ey = py + Math.sin(angle) * length;
    bough(ctx, [[px, py], [(px + ex) / 2 + rng.range(-0.1, 0.1) * length, (py + ey) / 2], [ex, ey]], w, w * 0.6, ...bark, rng);
    if (snow && w > 2 && Math.abs(Math.cos(angle)) > 0.3) line(ctx, '#f6fbff', w * 0.4, [[px, py - w * 0.4], [ex, ey - w * 0.3]], false);
    if (depth === 0) {
      if (!snow && rng.next() < 0.6) leaf(ctx, ex, ey, s * 0.04, rng.range(0, TAU), s * 0.014, tone(...foliage, rng.next()));
      return;
    }
    const n = depth > 2 ? 2 : rng.pick([2, 3]);
    for (let i = 0; i < n; i++) grow(ex, ey, angle + (i - (n - 1) / 2) * rng.range(0.6, 0.95) + rng.range(-0.15, 0.15), length * rng.range(0.6, 0.8), w * 0.6, depth - 1);
  };
  roots(ctx, x, y, s * 0.06, bark, rng);
  grow(x, y, -Math.PI / 2 + rng.range(-0.12, 0.12), s * 0.34, s * 0.08, 4);
}

function saguaro(ctx, x, y, s, foliage, rng) {
  const column = (pts, w) => {
    const path = smooth(pts, 3, false);
    const body = ribbon(path, (t) => w * (t > 0.9 ? Math.sqrt(Math.max(0.05, 1 - ((t - 0.9) / 0.1) ** 2)) : 0.88 + Math.sin(t * 5) * 0.08));
    form(ctx, body, ...foliage);
    inside(ctx, body, () => {
      for (let k = -2; k <= 2; k++) {
        const rib = path.map(([a, b], i) => {
          const [ox, oy] = path[Math.max(0, i - 1)];
          const [qx, qy] = path[Math.min(path.length - 1, i + 1)];
          const l = Math.hypot(qx - ox, qy - oy) || 1;
          return [a + (-(qy - oy) / l) * k * w * 0.2, b + ((qx - ox) / l) * k * w * 0.2];
        });
        line(ctx, alpha(mix(foliage[1], PLUM, 0.3), 0.6), w * 0.055, rib, false);
        rib.forEach(([a, b], i) => {
          if (i % 4 !== (k + 2) % 4) return;
          line(ctx, '#fff4cf', 0.9, [[a - 2.4, b - 2], [a, b], [a + 2.4, b - 2]], false);
        });
      }
    });
    return path[path.length - 1];
  };
  const tips = [];
  const w = s * 0.17;
  const lean = rng.range(-0.03, 0.03) * s;
  for (const side of rng.next() < 0.3 ? [rng.pick([-1, 1])] : [-1, 1]) {
    const h = rng.range(0.3, 0.52) * s;
    const out = rng.range(0.19, 0.26) * s * side;
    tips.push(column([[x, y - h], [x + out * 0.75, y - h - s * 0.01], [x + out, y - h - s * 0.09], [x + out * 1.03, y - h - rng.range(0.2, 0.34) * s]], w * 0.62));
  }
  tips.push(column([[x, y + 2], [x + lean, y - s * 0.4], [x + lean, y - s * 0.93]], w));
  for (const [tx, ty] of tips) {
    if (rng.next() < 0.75) for (const dx of [-0.35, 0.35, 0]) flower(ctx, tx + dx * w * 0.7, ty + Math.abs(dx) * 7, s * 0.032, rng.pick(['#ff8f9c', '#ffd05c', '#ff9d6b']), rng);
  }
}

function pricklyPear(ctx, x, y, s, foliage, rng) {
  const pad = (px, py, r, angle, depth) => {
    const cx = px + Math.cos(angle) * r;
    const cy = py + Math.sin(angle) * r;
    if (depth > 0) for (const d of rng.pick([[-0.6, 0.55], [-0.45, 0.7], [0.1, 0.9]])) pad(cx + Math.cos(angle + d) * r * 0.75, cy + Math.sin(angle + d) * r * 0.75, r * rng.range(0.68, 0.82), angle + d, depth - 1);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + Math.PI / 2);
    const body = organic(rng, 0, 0, r * 0.74, r * 1.02, { wobble: 0.05, step: 3 });
    form(ctx, body, ...foliage);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      const d = Math.sqrt(i / 13) * 0.85;
      const [sx, sy] = [Math.cos(a) * r * 0.66 * d, Math.sin(a) * r * 0.9 * d];
      dab(ctx, sx, sy, r * 0.05, r * 0.04, alpha(PLUM, 0.4));
      line(ctx, '#fff4cf', 0.9, [[sx - 2.5, sy - 3], [sx, sy], [sx + 2.5, sy - 3]], false);
    }
    if (depth === 0) for (const dx of [-0.35, 0.1, 0.45]) if (rng.next() < 0.7) dab(ctx, dx * r, -r * (1.05 - Math.abs(dx) * 0.4), r * 0.13, r * 0.2, rng.pick(['#f0567c', '#ff8a5c', '#d8437a']), dx);
    ctx.restore();
  };
  pad(x - s * 0.1, y, s * 0.2, -Math.PI / 2 - 0.2, 2);
  pad(x + s * 0.13, y + 2, s * 0.15, -Math.PI / 2 + 0.35, 1);
}

function glowOrb(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, alpha(color, 0.75));
  g.addColorStop(1, alpha(color, 0));
  dab(ctx, x, y, r * 3, r * 3, g);
  dab(ctx, x, y, r, r, mix(color, '#ffffff', 0.45));
}

const orbs = (count, r) => ({ count, paint: (c, x, y, rng) => glowOrb(c, x, y, r * rng.range(0.7, 1.2), rng.pick(['#8dffe2', '#ffe98a', '#ffb3f2'])) });

function magicTree(ctx, x, y, s, foliage, rng) {
  const bark = ['#8f7fbf', '#3f2f73'];
  for (const k of [-1, 1]) bough(ctx, [[x + k * s * 0.13, y + 1], [x + k * s * 0.03, y - s * 0.1], [x - k * s * 0.05, y - s * 0.24], [x + k * s * 0.11, y - s * 0.44]], s * 0.075, s * 0.04, ...bark, rng);
  broadleaf(ctx, x, y, s, foliage, rng, { bark, spread: 1.1, trunk: 0.07, accents: [orbs(s > 120 ? 2 : 1, s * 0.012)] });
  for (let i = 0; i < 6; i++) {
    const px = x + rng.range(-0.32, 0.32) * s;
    const py = y - s * rng.range(0.42, 0.5);
    const len = s * rng.range(0.08, 0.2);
    line(ctx, '#6fd8c4', s * 0.006, [[px, py], [px + rng.range(-3, 3), py + len / 2], [px, py + len]]);
    glowOrb(ctx, px, py + len, s * 0.013, '#8dffe2');
  }
}

/** Parasol toadstool, from ankle-high to tree-sized. */
export function toadstool(ctx, x, y, s, color, rng, { glow = false, spots = '#fff3df' } = {}) {
  const lean = rng.range(-0.12, 0.12) * s;
  const stem = ribbon(smooth([[x, y], [x - lean * 0.3, y - s * 0.3], [x + lean, y - s * 0.66]], 2, false), s * 0.23, s * 0.14);
  form(ctx, stem, glow ? '#e6f5ff' : '#fff1dc', glow ? '#8d9adb' : '#c39a94');
  inside(ctx, stem, () => {
    for (let i = 0; i < 6; i++) line(ctx, alpha(PLUM, 0.2), s * 0.012, [[x + rng.range(-0.1, 0.1) * s, y], [x + lean + rng.range(-0.06, 0.06) * s, y - s * 0.6]], false);
  });
  const cx = x + lean;
  const cy = y - s * 0.62;
  const w = s * rng.range(0.42, 0.52);
  shape(ctx, glow ? '#b7f2ff' : '#f3d3bd', [[cx - w, cy], [cx, cy - s * 0.06], [cx + w, cy], [cx + w * 0.5, cy + s * 0.1], [cx, cy + s * 0.12], [cx - w * 0.5, cy + s * 0.1]], 3);
  for (let i = -6; i <= 6; i++) line(ctx, alpha(glow ? '#5d74cf' : '#a5656a', 0.45), s * 0.01, [[cx + i * w * 0.05, cy - s * 0.02], [cx + i * w * 0.125, cy + s * (0.09 - Math.abs(i) * 0.008)]], false);
  const cap = smooth([[cx - w * 1.02, cy + s * 0.02], [cx - w * 0.85, cy - s * 0.2], [cx - w * 0.3, cy - s * 0.37], [cx + w * 0.35, cy - s * 0.36], [cx + w * 0.88, cy - s * 0.18], [cx + w * 1.02, cy + s * 0.02], [cx + w * 0.4, cy + s * 0.055], [cx - w * 0.4, cy + s * 0.055]], 3);
  if (glow) glowOrb(ctx, cx, cy - s * 0.12, s * (s > 130 ? 0.15 : 0.2), color);
  form(ctx, cap, mix(color, WARM, 0.2), mix(color, PLUM, 0.4));
  inside(ctx, cap, () => {
    for (let i = 0; i < 9; i++) {
      const px = cx + rng.range(-0.85, 0.85) * w;
      const py = cy - s * rng.range(0, 0.33);
      const r = s * rng.range(0.018, 0.05);
      dab(ctx, px + r * 0.15, py + r * 0.2, r * 1.2, r * 0.85, alpha(PLUM, 0.25));
      dab(ctx, px, py, r * 1.2, r * 0.85, spots);
    }
    dab(ctx, cx - w * 0.35, cy - s * 0.27, w * 0.3, s * 0.03, alpha('#ffffff', 0.4), -0.35);
  });
}

const speck = (colors, r, count) => ({
  count,
  paint: (c, x, y, rng) => {
    const color = rng.pick(colors);
    dab(c, x + 0.8, y + 1, r, r, alpha(PLUM, 0.35));
    dab(c, x, y, r, r, color);
    dab(c, x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3, '#ffffff');
  }
});

export const TREE_KINDS = {
  oak: broadleaf,
  apple: (c, x, y, s, f, r) => broadleaf(c, x, y, s, f, r, { tall: 0.85, accents: [speck(['#ee5548', '#f2684f', '#ffb84a'], s * 0.021, 2)] }),
  blossom: (c, x, y, s, f, r) => broadleaf(c, x, y, s, ['#ffd3dc', '#d5739a'], r, { tall: 0.85, accents: [{ count: 3, paint: (k, a, b, g) => flower(k, a, b, s * 0.02, '#fff0f2', g, 5) }] }),
  birch: (c, x, y, s, f, r) => broadleaf(c, x, y, s, [mix(f[0], '#ffe27a', 0.35), mix(f[1], '#a6a24a', 0.2)], r, { bark: ['#f6eee6', '#b3a0ae'], spread: 0.72, tall: 1.12, trunk: 0.06, birch: true, sparse: 0.85 }),
  maple: (c, x, y, s, f, r) => broadleaf(c, x, y, s, f, r, {
    spread: 1.08, leafSize: 0.15,
    accents: [{ count: s > 120 ? 6 : 2, paint: (k, a, b, g) => { const t = g.range(0, TAU); const col = tone('#ffd062', f[1], g.next()); for (const d of [-0.9, 0, 0.9]) leaf(k, a, b, s * 0.032, t + d, s * 0.011, col, false); } }]
  }),
  golden: (c, x, y, s, f, r) => TREE_KINDS.maple(c, x, y, s, ['#ffd35c', '#cf7a34'], r),
  russet: (c, x, y, s, f, r) => TREE_KINDS.maple(c, x, y, s, ['#e2604a', '#7f2c4c'], r),
  poplar, willow, palm, pine,
  snowpine: (c, x, y, s, f, r) => pine(c, x, y, s, f, r, { snow: true }),
  bare: bareTree,
  frosted: (c, x, y, s, f, r) => bareTree(c, x, y, s, f, r, { snow: true }),
  cactus: saguaro,
  pear: pricklyPear,
  magic: magicTree,
  moonwillow: (c, x, y, s, f, r) => willow(c, x, y, s, ['#8be0da', '#4a4fb4'], r),
  parasol: (c, x, y, s, f, r) => toadstool(c, x, y, s, r.pick(['#a56be0', '#e06bb8', '#5b83e6']), r, { glow: true, spots: '#d8fff5' })
};

/** One tree of the theme's mix (or of `kind`), standing on (x, y). */
export function paintTree(ctx, x, y, size, theme, rng, kind = rng.pick(theme.kinds)) {
  TREE_KINDS[kind](ctx, x, y, size * (kind === 'pear' ? 0.75 : kind === 'cactus' ? 0.8 : 1), theme.foliage, rng);
}

// --- Undergrowth ------------------------------------------------------------

export function paintBush(ctx, x, y, s, foliage, rng, accents) {
  const lobes = [];
  const n = rng.pick([4, 5, 6]);
  for (let i = 0; i < n; i++) {
    const k = (i / (n - 1)) * 2 - 1;
    const r = s * (0.29 - Math.abs(k) * 0.09) * rng.range(0.85, 1.15);
    lobes.push([x + k * s * 0.52, y - r * 0.85 - (1 - k * k) * s * 0.13, r]);
  }
  lobes.sort((a, b) => a[1] - b[1]);
  foliageMass(ctx, lobes, foliage, rng, { accents, leaf: 0.2 });
  blades(ctx, x - s * 0.4, y + 2, s * 0.2, 6, foliage, rng, 0.7);
  blades(ctx, x + s * 0.35, y + 2, s * 0.17, 5, foliage, rng, 0.7);
}

export function fern(ctx, x, y, s, foliage, rng) {
  for (const a of [-2.75, -0.4, -2.35, -0.8, -1.95, -1.2, -1.57]) {
    const reach = s * rng.range(0.75, 1);
    const c = Math.cos(a);
    const rib = smooth([[x, y], [x + c * reach * 0.45, y + Math.sin(a) * reach * 0.75], [x + c * reach * 0.95, y + Math.sin(a) * reach * 0.62 + Math.abs(c) * s * 0.16]], s / 14, false);
    const base = rng.range(0.1, 0.7);
    rib.forEach(([px, py], i) => {
      if (!i) return;
      const dir = Math.atan2(py - rib[i - 1][1], px - rib[i - 1][0]);
      const len = s * 0.2 * (1 - i / rib.length) + s * 0.035;
      for (const side of [-1, 1]) leaf(ctx, px, py, len, dir + side * 1.05, s * 0.036, tone(...foliage, base + side * 0.12), false);
    });
    line(ctx, tone(...foliage, 0), s * 0.016, rib, false);
  }
}

export function broadPlant(ctx, x, y, s, foliage, rng, bloom) {
  for (const a of [-2.9, -0.25, -2.5, -0.65, -2.1, -1.0, -1.75, -1.35]) {
    const len = s * rng.range(0.72, 1);
    const color = tone(...foliage, rng.range(0.1, 0.8));
    leaf(ctx, x, y, len, a, s * 0.16, color);
    for (let i = 2; i < 6; i++) {
      const [px, py] = [x + Math.cos(a) * len * i * 0.14, y + Math.sin(a) * len * i * 0.14];
      for (const d of [-0.8, 0.8]) line(ctx, alpha(WARM, 0.28), 1, [[px, py], [px + Math.cos(a + d) * s * 0.07, py + Math.sin(a + d) * s * 0.07]], false);
    }
  }
  if (bloom) for (const [dx, h] of [[-0.12, 0.75], [0.2, 0.62]]) {
    line(ctx, tone(...foliage, 0.6), 2.4, [[x, y], [x + dx * s * 0.6, y - h * s * 0.6], [x + dx * s, y - h * s]]);
    for (const a of [-2.6, -2, -1.5, -1, -0.5]) leaf(ctx, x + dx * s, y - h * s, s * 0.17, a, s * 0.035, a < -1.5 ? bloom : mix(bloom, '#ffd05c', 0.45));
  }
}

function flowerPatch(ctx, rng, colors, leafy = ['#93c85a', '#3f7d4c'], n = 11) {
  const stems = Array.from({ length: n }, () => [rng.range(-42, 42), rng.range(-7, 5)]).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of stems) {
    blades(ctx, x, y, 21, 5, leafy, rng, 0.7);
    const h = rng.range(22, 44);
    const top = [x + rng.range(-6, 6), y - h];
    line(ctx, tone(...leafy, 0.7), 2, [[x, y], [x + rng.range(-3, 3), y - h / 2], top]);
    leaf(ctx, x, y - h * 0.4, 11, rng.pick([-0.5, -2.6]), 3, tone(...leafy, 0.3));
    const color = rng.pick(colors);
    const type = rng.next();
    if (type < 0.6) flower(ctx, ...top, rng.range(7, 10), color, rng);
    else if (type < 0.8) {
      for (const a of [-2.2, -1.57, -0.9]) leaf(ctx, top[0], top[1] + 7, 14, a, 5, a === -1.57 ? mix(color, WARM, 0.3) : color, false); // tulip
    } else for (let i = 0; i < 9; i++) dab(ctx, top[0] + rng.range(-3, 3), top[1] - 8 + i * 2.6, 3, 2.4, i % 2 ? color : mix(color, WARM, 0.4)); // spike
  }
}

export function reeds(ctx, x, y, s, rng) {
  blades(ctx, x, y, s * 0.9, 16, ['#a9c763', '#48794f'], rng, 0.3);
  for (let i = 0; i < 6; i++) {
    const k = rng.range(-0.3, 0.3);
    const h = s * rng.range(0.7, 1.05);
    const [tx, ty] = [x + k * s * 1.2, y - h];
    line(ctx, '#7d9a4e', 2, [[x + k * s * 0.6, y], [x + k * s * 0.8, y - h / 2], [tx, ty]]);
    line(ctx, '#7f4c40', s * 0.07, [[tx, ty], [tx - k * 2, ty + s * 0.17]], false);
    line(ctx, '#b67a58', s * 0.018, [[tx - s * 0.018, ty], [tx - s * 0.018, ty + s * 0.15]], false);
    line(ctx, '#d9c07c', 1.4, [[tx, ty - s * 0.09], [tx, ty - 3]], false);
  }
}

function glowPlant(ctx, rng) {
  fern(ctx, 0, 0, 46, ['#5fd0b8', '#3a4a9c'], rng);
  for (const k of [-1, -0.45, 0.1, 0.6, 1]) {
    const h = rng.range(68, 122) * (1 - Math.abs(k) * 0.35);
    const x = k * 36;
    line(ctx, '#4b8fae', 3, [[k * 8, 0], [x * 0.5, -h * 0.6], [x, -h], [x + Math.sign(k || 1) * 9, -h + 8]]);
    const [bx, by] = [x + Math.sign(k || 1) * 9, -h + 10];
    glowOrb(ctx, bx, by + 8, 9, '#7ff5d8');
    form(ctx, smooth([[bx - 5, by - 4], [bx + 5, by - 4], [bx + 11, by + 13], [bx + 5, by + 10], [bx, by + 15], [bx - 5, by + 10], [bx - 11, by + 13]], 2), '#d9fff6', '#3fb7c9');
    dab(ctx, bx, by + 15, 2.2, 3, '#fff59a');
  }
}

export function driftLeaves(ctx, rng, w, h, n, colors) {
  for (let i = 0; i < n; i++) {
    const a = rng.range(0, TAU);
    const d = Math.sqrt(rng.next());
    const [x, y, t] = [Math.cos(a) * d * w, Math.sin(a) * d * h, rng.range(0, TAU)];
    const color = rng.pick(colors);
    const s = rng.range(9, 15);
    dab(ctx, x + 2, y + 3, s * 0.7, s * 0.3, alpha(PLUM, 0.16), t);
    if (i % 3) for (const k of [-1.9, -0.95, 0, 0.95, 1.9]) leaf(ctx, x, y, s * (1 - Math.abs(k) * 0.2) * 0.75, t + k, s * 0.16, k > 0 ? mix(color, PLUM, 0.12) : color, k === 0);
    else leaf(ctx, x - s / 2, y, s * 1.25, t, s * 0.36, color);
    line(ctx, mix(color, PLUM, 0.35), 1, [[x, y], [x - Math.cos(t) * s * 0.7, y - Math.sin(t) * s * 0.7]], false);
  }
}

const GREEN = ['#93c85a', '#3f7d4c'];
const MOSS = ['#a5c65a', '#517a48'];
const autumnLeaves = ['#f0813c', '#d8463c', '#ffc34f', '#c85a34', '#a83c40'];
const treeProp = (kinds, theme, n = 6, size = 238) => ({ w: 290, h: 262, n, paint: (c, r, i) => TREE_KINDS[kinds[i % kinds.length]](c, 0, 0, size * r.range(0.86, 1), theme.foliage, r) });

/** Plants, keyed like the supplied sprites: size of the canvas, number of variants, painter with feet at (0, 0). */
export const floraProps = (T) => ({
  obj_tree_round: treeProp(['oak', 'apple', 'birch', 'oak', 'poplar', 'blossom', 'willow', 'oak'], T.farmland, 8),
  obj_autumn_tree: treeProp(['maple', 'golden', 'russet', 'maple', 'birch', 'bare', 'golden', 'maple'], T.autumn_forest, 8),
  obj_magic_tree: treeProp(['magic', 'moonwillow', 'magic', 'parasol', 'magic', 'parasol', 'moonwillow'], T.enchanted_forest, 7),
  obj_palm_tree: { w: 340, h: 300, n: 6, paint: (c, r) => palm(c, 0, 0, 262 * r.range(0.88, 1.03), T.island.foliage, r) },
  obj_pine_tree: { w: 240, h: 290, n: 5, paint: (c, r, i) => (i === 4 ? bareTree : pine)(c, 0, 0, 272 * r.range(0.8, 1), T.mountain_valley.foliage, r) },
  obj_pine_tree_snow: { w: 240, h: 290, n: 6, paint: (c, r, i) => (i === 5 ? bareTree : pine)(c, 0, 0, 272 * r.range(0.8, 1), T.mountain_valley.foliage, r, { snow: true }) },
  obj_cactus: { w: 190, h: 215, n: 6, paint: (c, r, i) => (i % 3 === 2 ? pricklyPear(c, 0, 0, 190, T.desert_oasis.foliage, r) : saguaro(c, 0, 0, 185 * r.range(0.85, 1), T.desert_oasis.foliage, r)) },
  obj_bush: {
    w: 200, h: 110, n: 5,
    paint: (c, r, i) => paintBush(c, 0, 0, 118, GREEN, r, [[speck(['#e8485a', '#ff7a6b'], 3.2, 6)], [speck(['#5a6fd0', '#8b7fe0'], 3.2, 6)], [{ count: 4, paint: (k, a, b, g) => flower(k, a, b, 5.5, '#fff3f0', g) }], [], [{ count: 5, paint: (k, a, b, g) => flower(k, a, b, 5, '#ffd34f', g) }]][i])
  },
  obj_grass_tuft: { w: 120, h: 80, n: 5, paint: (c, r) => { blades(c, -20, -2, 42, 12, GREEN, r, 0.6); blades(c, 20, -1, 46, 12, GREEN, r, 0.6); blades(c, 0, 2, 58, 18, GREEN, r, 0.6); } },
  obj_dry_grass: { w: 100, h: 70, n: 4, paint: (c, r) => { blades(c, -10, 0, 40, 16, ['#f2dc94', '#a87d4c'], r, 0.8); blades(c, 12, 1, 32, 12, ['#f2dc94', '#a87d4c'], r, 0.8); } },
  obj_frost_grass: { w: 100, h: 60, n: 4, paint: (c, r) => { blades(c, -6, 0, 34, 14, ['#eefaff', '#6f9fb8'], r, 0.8); blades(c, 14, 1, 24, 9, ['#eefaff', '#6f9fb8'], r, 0.8); } },
  obj_flower_patch: { w: 130, h: 90, n: 5, paint: (c, r, i) => flowerPatch(c, r, [['#ff8fa8', '#fff3e0', '#ffc94f'], ['#ffc94f', '#ff9d5c', '#fff3e0'], ['#a98be8', '#ff9ec4', '#fff3e0'], ['#f2604f', '#ffd76a'], ['#7fb0f2', '#ffffff', '#c5a4f0']][i]) },
  obj_fern: { w: 130, h: 80, n: 4, paint: (c, r) => fern(c, 0, 0, 60, ['#86bb4a', '#2c6244'], r) },
  obj_autumn_fern: { w: 130, h: 80, n: 4, paint: (c, r) => fern(c, 0, 0, 56, ['#f2b04a', '#a34a38'], r) },
  obj_moon_fern: { w: 130, h: 80, n: 4, paint: (c, r) => fern(c, 0, 0, 58, ['#74e0c8', '#3c4c9e'], r) },
  obj_heather: { w: 130, h: 80, n: 4, paint: (c, r) => flowerPatch(c, r, ['#a99bf0', '#dfe6ff', '#7f9cec'], ['#9ccabb', '#3f7f80'], 9) },
  obj_glow_plant: { w: 130, h: 150, n: 3, paint: (c, r) => glowPlant(c, r) },
  obj_tropical_plant: { w: 190, h: 150, n: 4, paint: (c, r, i) => broadPlant(c, 0, 0, 105, T.island.foliage, r, ['#ff6f61', null, '#ff8fb8', '#ffb03a'][i]) },
  obj_reeds: { w: 110, h: 125, n: 3, paint: (c, r) => reeds(c, 0, 0, 98, r) },
  obj_fallen_leaves: { w: 190, h: 96, foot: 48, n: 4, paint: (c, r) => driftLeaves(c, r, 76, 32, 44, autumnLeaves) },
  obj_mushroom_red: { w: 130, h: 110, n: 4, paint: (c, r) => { toadstool(c, -30, -3, 50, '#e8503f', r); toadstool(c, 33, -2, 38, '#e8503f', r); toadstool(c, 4, 0, 80, '#e2453c', r); blades(c, -8, 3, 20, 8, GREEN, r, 0.9); blades(c, 26, 3, 16, 6, GREEN, r, 0.9); } },
  obj_mushroom_brown: { w: 110, h: 70, n: 3, paint: (c, r) => { toadstool(c, -20, -2, 34, '#c98a56', r, { spots: '#e8c79a' }); toadstool(c, 20, -1, 26, '#c98a56', r, { spots: '#e8c79a' }); toadstool(c, 2, 0, 46, '#b8754c', r, { spots: '#e8c79a' }); } },
  obj_mushroom_glow: { w: 180, h: 130, n: 3, paint: (c, r) => { for (const [x, s, k] of [[-46, 60, '#5b83e6'], [46, 52, '#e06bb8'], [0, 96, '#8a5fe0'], [-18, 36, '#4fc8d8'], [70, 28, '#8a5fe0']]) toadstool(c, x, -2, s, k, r, { glow: true, spots: '#c9fff2' }); fern(c, 22, 2, 24, ['#5fd0b8', '#3a4a9c'], r); } },
  obj_pumpkin: {
    w: 140, h: 100, n: 3,
    paint: (c, r) => {
      line(c, '#5f8f43', 3, [[-52, -2], [-30, -12], [0, -40], [34, -10], [58, -4]]);
      for (const [x, s] of [[-38, 0.55], [2, 1], [44, 0.45]]) {
        for (const k of [-0.8, 0.8, -0.42, 0.42, 0]) form(c, organic(r, x + k * 28 * s, -26 * s, 17 * s, 25 * s, { wobble: 0.04, step: 3 }), mix('#ff9f45', WARM, (1 - Math.abs(k)) * 0.22), '#c4503a');
        for (const k of [-0.6, -0.2, 0.2, 0.6]) line(c, alpha('#8f3440', 0.4), 1.6, [[x + k * 14 * s, -49 * s], [x + k * 36 * s, -26 * s], [x + k * 17 * s, -3 * s]]);
        dab(c, x - 14 * s, -36 * s, 4 * s, 8 * s, alpha('#fff0c4', 0.55), 0.3);
        bough(c, [[x, -46 * s], [x + 2, -56 * s], [x + 10 * s, -62 * s]], 9 * s, 5 * s, '#9bb45c', '#4c6e42', r);
      }
      for (const [x, y, a] of [[-60, -6, -2.4], [22, -4, -0.6], [62, -4, -0.9]]) leaf(c, x, y, 24, a, 10, '#7fb04c');
      line(c, '#7fae52', 1.8, [[22, -42], [32, -52], [38, -42], [30, -40], [34, -34]]);
    }
  },
  obj_tree_stump: {
    w: 150, h: 95, n: 3,
    paint: (c, r, i) => {
      roots(c, 0, 0, 40, BARK, r);
      const top = organic(r, 0, -48, 37, 14, { wobble: 0.07, step: 3 });
      form(c, smooth([[-37, -48], [-39, -22], [-50, 1], [-16, 5], [18, 5], [52, 1], [40, -24], [37, -48]], 3), ...BARK);
      for (let k = -32; k < 34; k += 6) line(c, alpha(k % 4 ? PLUM : WARM, 0.32), 2, [[k, -40 + Math.abs(k) * 0.1], [k * 1.05 + r.range(-3, 3), -20], [k * 1.2, 1]]);
      form(c, top, '#eccb94', '#b98a66');
      inside(c, top, () => { for (let k = 1; k < 6; k++) { c.strokeStyle = alpha('#8d5a4c', 0.55); c.lineWidth = 1.3; c.beginPath(); organic(r, 3, -48, k * 6.2, k * 2.4, { wobble: 0.08, step: 3 }).forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.stroke(); } line(c, alpha('#6b4048', 0.6), 1.6, [[3, -48], [18, -44], [38, -43]], false); });
      for (let k = 0; k < 90; k++) dab(c, -34 + r.range(-10, 22), -40 + r.range(-6, 36), 2.6, 1.9, tone(...MOSS, r.next()));
      if (i !== 1) { toadstool(c, 38, 1, 24, '#e2653f', r); toadstool(c, 52, 3, 16, '#e2653f', r); } else bough(c, [[20, -46], [25, -60], [22, -72]], 3, 1.5, ...GREEN, r), leaf(c, 22, -70, 15, -0.5, 5, '#a8d168'), leaf(c, 22, -70, 14, -2.6, 5, '#8cc152');
      blades(c, -46, 5, 24, 8, GREEN, r, 0.7);
    }
  },
  obj_log_platform: {
    w: 270, h: 95, n: 2,
    paint: (c, r) => {
      const body = ribbon(smooth([[-108, -24], [-30, -28], [50, -22], [106, -26]], 4, false), (t) => 44 + Math.sin(t * 9) * 3);
      form(c, body, ...BARK);
      inside(c, body, () => { for (let k = 0; k < 46; k++) { const [x, y] = [r.range(-110, 90), r.range(-48, -2)]; line(c, alpha(k % 3 ? PLUM : WARM, 0.35), 1.7, [[x, y], [x + r.range(12, 40), y + r.range(-2, 2)]], false); } for (let k = 0; k < 230; k++) dab(c, -40 + r.range(-55, 85), -45 + Math.abs(r.range(-1, 1) * r.range(0, 24)), 3, 2, tone(...MOSS, r.next())); });
      const cut = organic(r, 106, -26, 13, 22, { wobble: 0.05, step: 3 });
      form(c, cut, '#eccb94', '#b98a66');
      for (let k = 1; k < 4; k++) { c.strokeStyle = alpha('#8d5a4c', 0.55); c.lineWidth = 1.3; c.beginPath(); c.ellipse(106, -26, k * 3.1, k * 5.4, 0, 0, TAU); c.stroke(); }
      bough(c, [[-42, -40], [-52, -58], [-46, -70]], 11, 6, ...BARK, r);
      for (const [x, s] of [[-14, 21], [4, 27], [22, 18]]) toadstool(c, x, -43, s, '#e8935a', r, { spots: '#ffe3b8' });
      fern(c, -96, 1, 34, GREEN, r);
      blades(c, 66, 0, 22, 9, GREEN, r, 0.8);
    }
  },
  obj_dead_branch: { w: 150, h: 60, n: 3, paint: (c, r) => { bough(c, [[-58, -4], [-10, -13], [52, -5]], 11, 4, '#b89a86', '#6b5064', r); bough(c, [[-16, -11], [2, -30], [20, -36]], 6, 2, '#b89a86', '#6b5064', r); bough(c, [[16, -9], [34, -20], [44, -18]], 4, 1.5, '#b89a86', '#6b5064', r); } }
});

// --- Mission trees: five growth stages on a 256 canvas, feet at (128, 214) --------

const SPECIES = {
  oak: { kind: 'oak', soil: '#8f5a48', foliage: ['#93c85a', '#3f7d4c'], seed: ['#d99a58', '#8a4f3c'] },
  palm: { kind: 'palm', soil: '#d6a868', foliage: ['#8ecb58', '#2f8a63'], seed: ['#a9714e', '#59364a'] },
  maple: { kind: 'maple', soil: '#8a5044', foliage: ['#f58a42', '#a83c40'], seed: ['#eeb065', '#a8583c'] },
  pine: { kind: 'pine', soil: '#7d6470', foliage: ['#6fc09c', '#276676'], seed: ['#bb8258', '#6c4048'] },
  cactus: { kind: 'cactus', soil: '#dba05e', foliage: ['#93c255', '#3f8658'], seed: ['#f0567c', '#9a2f62'] },
  magic: { kind: 'magic', soil: '#5a4a78', foliage: ['#cf88ee', '#5b3da8'], seed: ['#a8f5e2', '#5a55c8'] }
};
export const SPECIES_KEYS = Object.keys(SPECIES);

export function paintSeed(ctx, species, x, y, r, rng) {
  const [light, dark] = SPECIES[species].seed;
  const nut = (pts) => { const p = smooth(pts.map(([a, b]) => [x + a * r, y + b * r]), 2); form(ctx, p, light, dark); return p; };
  if (species === 'oak') {
    const p = nut([[-0.55, -0.2], [0, -0.35], [0.55, -0.2], [0.48, 0.45], [0, 0.98], [-0.48, 0.45]]);
    inside(ctx, p, () => { for (let k = -3; k <= 3; k++) line(ctx, alpha(dark, 0.5), r * 0.035, [[x + k * r * 0.12, y - r * 0.2], [x + k * r * 0.17, y + r * 0.35], [x, y + r]]); dab(ctx, x - r * 0.24, y + r * 0.15, r * 0.09, r * 0.3, alpha(WARM, 0.6), 0.15); });
    const cap = smooth([[-0.68, -0.12], [-0.6, -0.5], [0, -0.75], [0.6, -0.5], [0.68, -0.12], [0, -0.02]].map(([a, b]) => [x + a * r, y + b * r]), 2);
    form(ctx, cap, '#b98a58', '#6b4350');
    inside(ctx, cap, () => { for (let row = 0; row < 5; row++) for (let k = -5; k <= 5; k++) dab(ctx, x + (k + (row % 2) / 2) * r * 0.15, y - r * (0.66 - row * 0.14), r * 0.075, r * 0.06, row % 2 ? '#d4a670' : '#96684e'); });
    bough(ctx, [[x, y - r * 0.68], [x + r * 0.06, y - r * 0.86], [x + r * 0.2, y - r * 0.98]], r * 0.14, r * 0.1, '#b98a58', '#6b4350', rng);
  } else if (species === 'palm') {
    const p = nut([[-0.8, 0.05], [-0.5, -0.62], [0.05, -0.8], [0.62, -0.55], [0.82, 0.1], [0.5, 0.68], [-0.1, 0.78], [-0.62, 0.6]]);
    inside(ctx, p, () => { for (let k = 0; k < 90; k++) { const a = rng.range(0, TAU); const d = Math.sqrt(rng.next()) * r * 0.85; const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d]; line(ctx, tone('#d8a878', dark, rng.next()), r * 0.025, [[px, py], [px + r * 0.1, py + r * 0.16]], false); } });
    for (const [a, b] of [[0.12, -0.42], [0.38, -0.3], [0.2, -0.18]]) dab(ctx, x + a * r, y + b * r, r * 0.08, r * 0.1, '#3d2436');
  } else if (species === 'maple') {
    for (const side of [-1, 1]) {
      const wing = smooth([[0, -0.1], [0.45, -0.5], [0.98, -0.35], [1, 0.12], [0.66, 0.42], [0.2, 0.32]].map(([a, b]) => [x + side * a * r, y + b * r]), 2);
      form(ctx, wing, '#ffd98a', side > 0 ? '#cf7a48' : '#e39a55');
      inside(ctx, wing, () => { for (let k = 0; k < 8; k++) line(ctx, alpha('#a8583c', 0.45), r * 0.025, [[x + side * r * 0.15, y], [x + side * r * 0.6, y - r * 0.32 + k * r * 0.09], [x + side * r, y - r * 0.2 + k * r * 0.08]]); });
      form(ctx, organic(rng, x + side * r * 0.2, y + r * 0.12, r * 0.25, r * 0.21, { wobble: 0.05, step: 2 }), light, dark);
    }
    line(ctx, '#8a5a3c', r * 0.07, [[x, y - r * 0.05], [x, y - r * 0.4], [x + r * 0.1, y - r * 0.8]]);
  } else if (species === 'pine') {
    nut([[0, -0.98], [0.42, -0.45], [0.62, 0.2], [0.4, 0.75], [0, 0.9], [-0.4, 0.75], [-0.62, 0.2], [-0.42, -0.45]]);
    for (let row = 0; row < 8; row++) {
      const w = Math.sin(Math.PI * (0.12 + (row / 8) * 0.8)) * 0.6;
      for (let k = -2; k <= 2; k++) { const px = x + ((k + (row % 2) / 2) / 2.4) * w * r; const py = y - r * 0.78 + row * r * 0.21; if (Math.abs(px - x) > w * r) continue; dab(ctx, px, py + r * 0.05, r * 0.16, r * 0.12, alpha(PLUM, 0.5)); dab(ctx, px, py, r * 0.15, r * 0.1, tone('#e0ac78', '#8a5548', 0.3 + k * 0.15)); }
    }
  } else if (species === 'cactus') {
    const p = nut([[-0.5, -0.55], [0, -0.72], [0.5, -0.55], [0.62, 0.15], [0.3, 0.82], [-0.3, 0.82], [-0.62, 0.15]]);
    inside(ctx, p, () => { for (let k = 0; k < 16; k++) { const [px, py] = [x + rng.range(-0.5, 0.5) * r, y + rng.range(-0.5, 0.7) * r]; dab(ctx, px, py, r * 0.05, r * 0.07, '#ffd6a0'); line(ctx, '#fff2d4', r * 0.02, [[px, py], [px + r * 0.06, py - r * 0.1]], false); } dab(ctx, x - r * 0.28, y - r * 0.1, r * 0.08, r * 0.3, alpha('#ffffff', 0.35), 0.1); });
    for (const a of [-2.6, -2.1, -1.57, -1, -0.5]) leaf(ctx, x, y - r * 0.6, r * 0.38, a, r * 0.09, '#ffc95c');
  } else {
    glowOrb(ctx, x, y, r * 0.38, '#8dffe2');
    const p = nut([[0, -0.95], [0.34, -0.4], [0.62, 0.15], [0.42, 0.7], [0, 0.88], [-0.42, 0.7], [-0.62, 0.15], [-0.34, -0.4]]);
    inside(ctx, p, () => { for (const k of [-0.5, 0, 0.5]) line(ctx, alpha('#ffffff', 0.6), r * 0.05, [[x, y - r], [x + k * r, y], [x + k * r * 0.4, y + r * 0.9]]); for (let k = 0; k < 14; k++) dab(ctx, x + rng.range(-0.5, 0.5) * r, y + rng.range(-0.5, 0.8) * r, r * 0.035, r * 0.035, '#fff59a'); });
    for (const [a, b] of [[-0.8, -0.6], [0.85, -0.35], [0.7, 0.8]]) for (const t of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) leaf(ctx, x + a * r, y + b * r, r * 0.2, t, r * 0.03, '#fff7c4', false);
  }
}

function soilMound(ctx, color, w, h, rng) {
  form(ctx, organic(rng, 0, 0, w, h, { wobble: 0.08, count: 11, step: 3 }), mix(color, WARM, 0.12), mix(color, PLUM, 0.35));
  for (let i = 0; i < w * 0.9; i++) {
    const a = rng.range(0, TAU);
    const d = Math.sqrt(rng.next()) * 0.92;
    const r = rng.range(1.2, 4.2);
    const [x, y] = [Math.cos(a) * d * w, Math.sin(a) * d * h];
    dab(ctx, x + 0.8, y + 1, r, r * 0.7, mix(color, PLUM, 0.5));
    dab(ctx, x, y, r, r * 0.65, mix(color, i % 3 ? WARM : PLUM, rng.range(0.05, 0.3)));
  }
}

export function paintGrowth(ctx, species, stage, rng) {
  const { kind, soil, foliage } = SPECIES[species];
  soilMound(ctx, soil, 40 + stage * 6, 12 + stage * 1.6, rng);
  if (stage === 1) {
    paintSeed(ctx, species, 0, -19, 26, rng);
    for (let i = 0; i < 16; i++) dab(ctx, rng.range(-26, 26), rng.range(-2, 8), rng.range(3, 6), rng.range(2, 4), mix(soil, i % 2 ? WARM : PLUM, 0.2));
    return;
  }
  const sprouts = kind === 'cactus';
  if (stage === 2) {
    if (sprouts) form(ctx, organic(rng, 0, -20, 19, 23, { wobble: 0.04, step: 2 }), ...foliage), [-9, 0, 9].forEach((k) => { line(ctx, alpha(PLUM, 0.35), 1.6, [[k * 0.6, -41], [k, -20], [k * 0.7, 0]]); for (let y = -34; y < -2; y += 8) line(ctx, '#fff4cf', 1.2, [[k - 3, y - 3], [k, y], [k + 3, y - 3]], false); });
    else {
      line(ctx, tone(...foliage, 0.6), 5, [[0, 0], [-3, -18], [1, -40]]);
      for (const [a, l] of [[-2.55, 32], [-0.6, 34], [-1.8, 20], [-1.2, 19]]) leaf(ctx, 1, -39, l, a, l * 0.27, tone(...foliage, a > -1.57 ? 0.45 : 0.12));
    }
    return;
  }
  if (stage === 3 && !sprouts && kind !== 'pine') {
    // Whippy sapling: a thin stem with real leaves
    bough(ctx, [[0, 0], [4, -34], [-3, -66], [2, -98]], 8, 2.5, '#b58a62', '#6b4a58', rng);
    for (let i = 0; i < 15; i++) {
      const t = 0.28 + (i / 15) * 0.72;
      const side = i % 2 ? 1 : -1;
      const [x, y, len] = [Math.sin(t * 5) * 3, -98 * t, rng.range(24, 36) * (1.25 - t * 0.5)];
      leaf(ctx, x, y, len, -Math.PI / 2 + side * rng.range(0.7, 1.35), len * (kind === 'palm' ? 0.12 : 0.25), tone(...foliage, rng.range(0, 0.75)));
    }
    if (kind === 'magic') for (const [x, y] of [[-26, -72], [24, -86], [3, -112]]) glowOrb(ctx, x, y, 3, '#8dffe2');
    return;
  }
  const size = { 3: 104, 4: 150, 5: 204 }[stage];
  TREE_KINDS[kind](ctx, 0, 2, size, foliage, rng);
  if (stage === 5) {
    // Fully grown trees get a skirt of flowers
    for (let i = 0; i < 9; i++) {
      const k = rng.range(-1, 1);
      const [x, y] = [k * 62, 13 + rng.range(-6, 5) - Math.abs(k) * 6];
      blades(ctx, x, y, 13, 4, kind === 'maple' || kind === 'magic' ? foliage : GREEN, rng, 0.8);
      flower(ctx, x, y - 9, 5, rng.pick(['#fff3e0', '#ffcf5c', '#ff9db4']), rng);
    }
  }
}

export { stone, glowOrb, groundShadow };
