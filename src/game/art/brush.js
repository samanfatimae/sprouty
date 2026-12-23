import { alpha, mix } from './palette.js';

// Shared strokes for all painted art. Light always comes from the upper left.

const TAU = Math.PI * 2;
export const PLUM = '#3d2f52';
export const WARM = '#fff3d6';

const ramps = new Map();
/** Nine cached steps from light (0) to dark (1), with a warm glint and plum shadow at the ends. */
export function tone(light, dark, t) {
  const id = light + dark;
  let ramp = ramps.get(id);
  if (!ramp) {
    ramp = Array.from({ length: 9 }, (_, i) => mix(mix(light, WARM, i < 2 ? 0.3 - i * 0.15 : 0), i > 6 ? mix(dark, PLUM, 0.18) : dark, i / 8));
    ramps.set(id, ramp);
  }
  return ramp[Math.max(0, Math.min(8, Math.round(t * 8)))];
}

/** Catmull-Rom curve through `points`, sampled every `step` units. */
export function smooth(points, step = 8, closed = true) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const axis = (a) =>
        0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t);
      out.push([axis(0), axis(1)]);
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

/** Closed, lumpy outline, clockwise on screen. No two come out alike. */
export function organic(rng, cx, cy, rx, ry, { wobble = 0.16, count = 9, step = 8 } = {}) {
  const phase = rng.range(0, TAU);
  const lobes = rng.pick([2, 3, 3, 4]);
  const bulge = wobble * rng.range(0.3, 0.8);
  return smooth(
    Array.from({ length: count }, (_, i) => {
      const a = ((i + rng.range(-0.22, 0.22)) / count) * TAU;
      const k = 1 + rng.range(-wobble, wobble) * 0.6 + Math.sin(a * lobes + phase) * bulge;
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    }),
    step
  );
}

/** Smooth 1D noise in -1..1. */
export function createNoise(rng) {
  const values = Array.from({ length: 256 }, () => rng.range(-1, 1));
  const one = (t) => {
    const i = Math.floor(t);
    const f = t - i;
    const k = f * f * (3 - 2 * f);
    return values[i & 255] * (1 - k) + values[(i + 1) & 255] * k;
  };
  return (t) => one(t) * 0.7 + one(t * 2.3 + 40) * 0.3;
}

/** Smooth 2D noise in 0..1. */
export function createNoise2(rng) {
  const values = Array.from({ length: 1024 }, () => rng.next());
  const at = (x, y) => values[(x * 37 + y * 101) & 1023];
  const ease = (f) => f * f * (3 - 2 * f);
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = ease(x - xi);
    const fy = ease(y - yi);
    return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy;
  };
}

export function trace(ctx, points, closed = true) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  if (closed) ctx.closePath();
}

export function fill(ctx, color, points) {
  ctx.fillStyle = color;
  trace(ctx, points);
  ctx.fill();
}

/** Smooth-edged fill through a handful of control points. */
export const shape = (ctx, color, points, step = 4) => fill(ctx, color, smooth(points, step));

export function line(ctx, color, width, points, curved = true) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  trace(ctx, curved && points.length > 2 ? smooth(points, 4, false) : points, false);
  ctx.stroke();
}

let coarse = false;
/** For pictures painted so small that specks cover a pixel or two: those become plain squares, and stones lose their grain. */
export const setCoarse = (on) => (coarse = on);

export function dab(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color;
  if (coarse && rx < 3.5) {
    ctx.fillRect(x - rx, y - ry, rx * 1.8, ry * 1.8);
    return;
  }
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, TAU);
  ctx.fill();
}

export function inside(ctx, points, paint) {
  ctx.save();
  trace(ctx, points);
  ctx.clip();
  paint();
  ctx.restore();
}

export function boundsOf(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x, y, right, bottom] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return { x, y, w: right - x, h: bottom - y, cx: (x + right) / 2, cy: (y + bottom) / 2 };
}

/** Rounded form: light upper left, dark lower right. */
export function form(ctx, points, light, dark) {
  const b = boundsOf(points);
  const g = ctx.createLinearGradient(b.x + b.w * 0.2, b.y, b.x + b.w * 0.75, b.y + b.h);
  g.addColorStop(0, mix(light, WARM, 0.18));
  g.addColorStop(0.35, light);
  g.addColorStop(1, dark);
  fill(ctx, g, points);
}

/** Outline of a stroke whose width runs from w0 to w1 (or follows a function of 0..1). */
export function ribbon(points, w0, w1 = w0) {
  const width = typeof w0 === 'function' ? w0 : (t) => w0 + (w1 - w0) * t;
  const left = [];
  const right = [];
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(points.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    const t = i / Math.max(1, points.length - 1);
    left.push([x + (nx * width(t, 1)) / 2, y + (ny * width(t, 1)) / 2]);
    right.push([x - (nx * width(t, -1)) / 2, y - (ny * width(t, -1)) / 2]);
  });
  return [...left, ...right.reverse()];
}

/** Tapering limb with bark ridges, knots and a lit side. */
export function bough(ctx, controls, w0, w1, light, dark, rng) {
  const path = smooth(controls, 4, false);
  const outline = ribbon(path, (t) => (w0 + (w1 - w0) * t) * rng.range(0.93, 1.07));
  form(ctx, outline, light, dark);
  if (w0 < 5) return;
  inside(ctx, outline, () => {
    for (let i = 0; i < w0 * 0.9; i++) {
      const a = rng.range(0, 0.8);
      const from = Math.floor(a * path.length);
      const to = Math.min(path.length - 1, from + Math.ceil(path.length * rng.range(0.08, 0.3)));
      const off = rng.range(-0.48, 0.48) * w0;
      const ridge = path.slice(from, to + 1).map(([x, y]) => [x + off + rng.range(-0.5, 0.5), y]);
      if (ridge.length > 1) line(ctx, alpha(off < 0 && i % 2 ? mix(light, WARM, 0.35) : mix(dark, PLUM, 0.35), 0.55), Math.max(0.8, w0 * 0.05), ridge, false);
    }
    if (w0 > 11 && rng.next() < 0.7) {
      const [kx, ky] = path[Math.floor(path.length * rng.range(0.3, 0.6))];
      dab(ctx, kx, ky, w0 * 0.15, w0 * 0.2, mix(dark, PLUM, 0.5));
      dab(ctx, kx - 0.6, ky - 0.4, w0 * 0.08, w0 * 0.11, mix(dark, PLUM, 0.8));
    }
  });
}

/** Leaf with a midrib. */
export function leaf(ctx, x, y, length, angle, width, color, rib = true) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + c * length * 0.45 - s * width, y + s * length * 0.45 + c * width, x + c * length, y + s * length);
  ctx.quadraticCurveTo(x + c * length * 0.45 + s * width, y + s * length * 0.45 - c * width, x, y);
  ctx.fill();
  if (rib) line(ctx, alpha(WARM, 0.35), Math.max(0.6, width * 0.14), [[x, y], [x + c * length * 0.86, y + s * length * 0.86]], false);
}

/** Tuft of curved, tapering blades rooted around (x, y). */
export function blades(ctx, x, y, height, count, [light, dark], rng, spread = 0.5) {
  const all = Array.from({ length: count }, () => rng.range(-1, 1)).sort((a, b) => Math.abs(b) - Math.abs(a));
  for (const k of all) {
    const h = height * rng.range(0.55, 1.05) * (1 - Math.abs(k) * 0.3);
    const bx = x + k * height * spread * 0.45;
    const lean = k * height * spread + rng.range(-0.12, 0.12) * height;
    const w = Math.max(0.8, height * rng.range(0.04, 0.075));
    ctx.fillStyle = tone(light, dark, rng.range(0, 1));
    ctx.beginPath();
    ctx.moveTo(bx - w, y);
    ctx.quadraticCurveTo(bx + lean * 0.25 - w, y - h * 0.65, bx + lean, y - h);
    ctx.quadraticCurveTo(bx + lean * 0.25 + w, y - h * 0.55, bx + w, y);
    ctx.fill();
  }
}

/** Blades by the thousand: gathered by shade and filled together, which is far quicker than one at a time. */
export class BladeBatch {
  constructor(ctx, light, dark, rng) {
    this.ctx = ctx;
    this.rng = rng;
    this.shades = [0.1, 0.35, 0.65, 0.9].map((k) => ({ color: tone(light, dark, k), path: new Path2D(), count: 0 }));
  }

  add(x, y, height, count, spread) {
    const { rng } = this;
    for (let i = 0; i < count; i++) {
      const k = rng.range(-1, 1);
      const h = height * rng.range(0.55, 1.05) * (1 - Math.abs(k) * 0.3);
      const bx = x + k * height * spread * 0.45;
      const lean = k * height * spread;
      const w = Math.max(0.8, height * 0.058);
      const shade = rng.pick(this.shades);
      shade.path.moveTo(bx - w, y);
      shade.path.quadraticCurveTo(bx + lean * 0.25 - w, y - h * 0.65, bx + lean, y - h);
      shade.path.quadraticCurveTo(bx + lean * 0.25 + w, y - h * 0.55, bx + w, y);
      if (++shade.count >= 600) this.paint(shade);
    }
  }

  paint(shade) {
    this.ctx.fillStyle = shade.color;
    this.ctx.fill(shade.path);
    shade.path = new Path2D();
    shade.count = 0;
  }

  finish() {
    for (const shade of this.shades) if (shade.count) this.paint(shade);
  }
}

export function flower(ctx, x, y, r, color, rng, petals = rng.pick([5, 5, 6])) {
  const turn = rng.range(0, TAU);
  for (let i = 0; i < petals; i++) {
    const a = turn + (i / petals) * TAU;
    dab(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.52, r * 0.36, i % 2 ? color : mix(color, WARM, 0.35), a);
  }
  dab(ctx, x, y, r * 0.32, r * 0.27, mix('#f2ab35', PLUM, 0.12));
  dab(ctx, x - r * 0.07, y - r * 0.08, r * 0.17, r * 0.14, '#ffe07a');
}

/** Foliage built up leaf by leaf over soft masses; blobs are [x, y, r]. */
export function foliageMass(ctx, blobs, [light, dark], rng, { leaf: size = 0.19, density = 1, accents = [], long = 1.7 } = {}) {
  const top = Math.min(...blobs.map(([, y, r]) => y - r));
  const bottom = Math.max(...blobs.map(([, y, r]) => y + r));
  const deep = mix(dark, PLUM, 0.32);
  for (const [x, y, r] of blobs) fill(ctx, deep, organic(rng, x, y + r * 0.07, r * 1.03, r * 0.98, { wobble: 0.1, count: 8, step: Math.max(2, r / 6) }));
  for (const [x, y, r] of blobs) {
    const lift = ((y - top) / (bottom - top)) * 0.35;
    form(ctx, organic(rng, x, y, r * 0.93, r * 0.9, { wobble: 0.1, count: 8, step: Math.max(2, r / 6) }), tone(light, dark, 0.25 + lift), tone(light, dark, 0.9));
    const count = Math.round((r > 14 ? 95 : 34) * density);
    for (let i = 0; i < count; i++) {
      const a = rng.range(0, TAU);
      // Some leaves poke past the edge so the silhouette is ragged
      const d = Math.sqrt(rng.next()) * r * 1.07;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      const shade = 0.42 + (Math.sin(a) * 0.42 + Math.cos(a) * 0.2) * (d / r) + lift + rng.range(-0.2, 0.2);
      const s = r * size * rng.range(0.6, 1.15);
      dab(ctx, px, py, s * 0.5 * long, s * 0.42, tone(light, dark, shade), a + rng.range(-0.7, 0.7));
    }
  }
  for (const accent of accents) {
    for (const [x, y, r] of blobs) {
      for (let i = 0; i < accent.count; i++) {
        const a = rng.range(0, TAU);
        const d = Math.sqrt(rng.next()) * r * 0.85;
        accent.paint(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, rng);
      }
    }
  }
}

/** Sawn board from a to b with uneven edges, grain and worn ends. */
export function plank(ctx, a, b, width, color, rng) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  const at = (t, k) => [a[0] + (b[0] - a[0]) * t + nx * width * k, a[1] + (b[1] - a[1]) * t + ny * width * k];
  const j = () => rng.range(-0.05, 0.05);
  const end = Math.min(0.04, 2 / len);
  const pts = [
    at(rng.range(0, end), -0.5), at(0.3, -0.5 + j()), at(0.68, -0.5 + j()), at(1 - rng.range(0, end), -0.5 + j()),
    at(1 - rng.range(0, end), 0.5), at(0.7, 0.5 + j()), at(0.32, 0.5 + j()), at(rng.range(0, end), 0.5)
  ];
  const base = mix(color, rng.next() < 0.5 ? WARM : PLUM, rng.range(0, 0.12));
  form(ctx, pts, mix(base, WARM, 0.1), mix(base, PLUM, 0.24));
  inside(ctx, pts, () => {
    for (let i = 0; i < Math.max(2, width / 3.2); i++) {
      const k = rng.range(-0.42, 0.42);
      const t = rng.range(0, 0.5);
      const u = t + rng.range(0.2, 0.5);
      line(ctx, alpha(mix(color, PLUM, 0.55), 0.4), 0.9, [at(t, k), at((t + u) / 2, k + j() * 1.5), at(u, k)]);
    }
    line(ctx, alpha(WARM, 0.4), Math.max(0.8, width * 0.09), [at(0, -0.44), at(1, -0.44)], false);
    if (width > 7 && len > 26 && rng.next() < 0.5) {
      const [x, y] = at(rng.range(0.25, 0.75), rng.range(-0.15, 0.15));
      dab(ctx, x, y, width * 0.13, width * 0.18, alpha(mix(color, PLUM, 0.65), 0.7), Math.atan2(ny, nx));
    }
  });
}

/** Weathered boulder with lit planes, cracks and speckles; (x, y) is its foot. */
export function stone(ctx, x, y, rx, h, color, rng, { moss, snow } = {}) {
  const dark = mix(color, PLUM, 0.48);
  const tilt = rng.range(-0.18, 0.18);
  const body = smooth(
    [[-1, -0.1], [-0.92, -0.5], [-0.5 + tilt, -0.92], [0.05 + tilt, -1], [0.6 + tilt, -0.82], [0.96, -0.42], [1, -0.08], [0.55, 0.07], [-0.5, 0.08]].map(
      ([px, py]) => [x + px * rx * rng.range(0.92, 1.06), y + py * h * rng.range(0.93, 1.05)]
    ),
    3
  );
  form(ctx, body, color, dark);
  if (coarse && rx < 14) {
    if (snow) dab(ctx, x, y - h * 0.8, rx * 0.6, h * 0.22, '#fbfdff');
    return;
  }
  inside(ctx, body, () => {
    const ridge = [[-0.95, -0.42], [-0.35, -0.5 + tilt], [0.12, -0.38], [0.62, -0.46], [1.1, -0.3]].map(([px, py]) => [x + px * rx, y + (py + rng.range(-0.06, 0.06)) * h]);
    const top = [...smooth(ridge, 3, false), [x + rx * 1.2, y - h * 1.3], [x - rx * 1.2, y - h * 1.3]];
    ctx.globalAlpha = 0.55;
    fill(ctx, mix(color, WARM, 0.45), top);
    ctx.globalAlpha = 1;
    // Planes falling away from the ridge
    for (let i = 0; i < 3; i++) {
      const px = x + rng.range(-0.8, 0.6) * rx;
      fill(ctx, alpha(i % 2 ? WARM : PLUM, 0.12), [[px, y - h * 0.45], [px + rx * rng.range(0.2, 0.5), y - h * 0.4], [px + rx * rng.range(0, 0.4), y + h * 0.1], [px - rx * 0.15, y + h * 0.1]]);
    }
    for (let i = 0; i < 4 + rx / 18; i++) {
      let px = x + rng.range(-0.75, 0.75) * rx;
      let py = y - rng.range(0.35, 0.85) * h;
      const crack = [[px, py]];
      for (let k = 0; k < 3; k++) crack.push([(px += rng.range(-0.1, 0.12) * rx), (py += rng.range(0.06, 0.16) * h)]);
      line(ctx, alpha(dark, 0.7), Math.max(0.9, rx * 0.018), crack, false);
      line(ctx, alpha(WARM, 0.4), Math.max(0.6, rx * 0.012), crack.map(([a, b]) => [a + 1.3, b + 0.6]), false);
    }
    for (let i = 0; i < rx * 0.8; i++) dab(ctx, x + rng.range(-1, 1) * rx, y - rng.range(0, 1) * h, rng.range(0.5, 1.5), rng.range(0.4, 1), alpha(i % 3 ? dark : WARM, 0.35));
    if (snow) {
      const edge = Array.from({ length: 8 }, (_, i) => [x + (i / 3.5 - 1) * rx * 1.1, y - h * rng.range(0.5, 0.74)]);
      fill(ctx, '#d4e2f4', [...smooth(edge.map(([a, b]) => [a, b + h * 0.07]), 3, false), [x + rx * 1.3, y - h * 1.4], [x - rx * 1.3, y - h * 1.4]]);
      fill(ctx, '#fbfdff', [...smooth(edge, 3, false), [x + rx * 1.3, y - h * 1.4], [x - rx * 1.3, y - h * 1.4]]);
    }
    if (moss) {
      for (let i = 0; i < rx * 7; i++) {
        const px = rng.range(-1, 1);
        const py = rng.range(0.45, 1.05) + Math.sin(px * 7 + tilt * 20) * 0.12;
        dab(ctx, x + px * rx, y - py * h, rng.range(1.5, 3.6), rng.range(1.2, 2.4), tone(moss[0], moss[1], rng.range(0.1, 0.9)));
      }
    }
  });
}

/** Loose shadow so nothing sits on a perfect oval. */
export function groundShadow(ctx, rng, x, y, rx, ry, opacity = 0.18) {
  fill(ctx, alpha(PLUM, opacity), organic(rng, x, y, rx, ry, { wobble: 0.14 }));
}
