import { alpha, mix, getTheme } from './palette.js';

export function createRng(seedText) {
  let s = 2166136261;
  for (const c of String(seedText)) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, range: (a, b) => a + next() * (b - a), pick: (list) => list[Math.floor(next() * list.length)] };
}

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return canvas;
}

export function tracePolygon(ctx, points, dy = 0) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy)));
  ctx.closePath();
}

/** Rough polygon with flat chamfers, clockwise on screen. */
export function rockPolygon(rng, cx, cy, rx, ry, count = 9) {
  const start = rng.range(0, 0.5);
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + start + rng.range(-0.2, 0.2)) / count) * Math.PI * 2;
    // Superellipse, so tops read as blocks rather than ovals
    const c = Math.cos(a);
    const s = Math.sin(a);
    const k = rng.range(0.92, 1.05);
    return [cx + Math.sign(c) * Math.abs(c) ** 0.65 * rx * k, cy + Math.sign(s) * Math.abs(s) ** 0.65 * ry * k];
  });
}

/** South-facing cliff faces, shaded per facet. Points must be clockwise on screen. */
export function paintCliffs(ctx, points, height, theme, rng) {
  const faces = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    if (b[0] < a[0]) faces.push([a, b]);
  });
  faces.sort((f, g) => f[0][1] + f[1][1] - g[0][1] - g[1][1]);
  for (const [a, b] of faces) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const side = (b[1] - a[1]) / len; // > 0 faces right, < 0 faces left
    const light = mix(theme.cliffLight, side > 0 ? theme.cliffDark : '#f4e9e4', Math.abs(side) * 0.42);
    const y = Math.min(a[1], b[1]);
    const g = ctx.createLinearGradient(0, y, 0, Math.max(a[1], b[1]) + height);
    g.addColorStop(0, light);
    g.addColorStop(0.45, mix(light, theme.cliffDark, 0.4));
    g.addColorStop(1, mix(theme.cliffDark, theme.rim, 0.18));
    ctx.fillStyle = g;
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5; // hides seams between facets
    ctx.beginPath();
    ctx.moveTo(a[0], a[1] - 1);
    ctx.lineTo(b[0], b[1] - 1);
    ctx.lineTo(b[0], b[1] + height);
    ctx.lineTo(a[0], a[1] + height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Broken ledges: pale slanted chips along the face
    if (len < 45) continue;
    const at = (t, d) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + d];
    for (let n = 0; n < Math.ceil(len / 120); n++) {
      const t = rng.range(0, 0.6);
      const w = rng.range(0.2, 0.4);
      const d = rng.next() < 0.5 ? 0 : height * rng.range(0.3, 0.6);
      const chip = [at(t, d), at(t + w, d), at(t + w * 0.75, d + height * rng.range(0.12, 0.3)), at(t + w * 0.2, d + height * rng.range(0.08, 0.2))];
      ctx.fillStyle = alpha(rng.next() < 0.6 ? '#f3dcd2' : theme.cliffDark, 0.28);
      tracePolygon(ctx, chip);
      ctx.fill();
    }
  }
}

export function paintTop(ctx, points, theme) {
  const ys = points.map((p) => p[1]);
  const g = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
  g.addColorStop(0, theme.topLight);
  g.addColorStop(1, theme.top);
  ctx.fillStyle = g;
  tracePolygon(ctx, points);
  ctx.fill();
  ctx.strokeStyle = alpha(mix(theme.topLight, '#fff6e6', 0.5), 0.75);
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** Low, ragged undergrowth that softens cliff edges. */
export function paintScrub(ctx, x, y, size, color, rng) {
  for (let i = 0; i < 14; i++) {
    const px = x + rng.range(-1, 1) * size;
    const py = y + rng.range(-0.35, 0.35) * size;
    const r = size * rng.range(0.2, 0.36);
    ctx.fillStyle = alpha(mix(color, i % 3 ? '#4d4553' : '#d9cfa0', 0.16), 0.85);
    ctx.beginPath();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI + (k / 10) * Math.PI;
      const rr = k % 2 ? r * 0.84 : r * 1.05;
      ctx.lineTo(px + Math.cos(a) * rr * 1.15, py + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }
}

export function paintClump(ctx, blobs, [light, dark]) {
  for (const [x, y, r] of blobs) {
    const g = ctx.createLinearGradient(x - r * 0.3, y - r, x + r * 0.3, y + r);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + r;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
}

/** A round-headed tree standing on (x, y). */
export function paintTree(ctx, x, y, size, foliage, rng) {
  ctx.fillStyle = '#6b5862';
  for (const dx of [-0.2, 0.02, 0.22]) ctx.fillRect(x + dx * size - size * 0.02, y - size * 0.35, size * 0.05, size * 0.35);
  const j = () => rng.range(-0.03, 0.03) * size;
  paintClump(
    ctx,
    [
      [0, -0.78, 0.23], [-0.22, -0.62, 0.21], [0.23, -0.6, 0.21], [-0.34, -0.4, 0.17],
      [0.36, -0.38, 0.17], [0.02, -0.52, 0.25], [-0.13, -0.33, 0.18], [0.16, -0.31, 0.18]
    ].map(([bx, by, r]) => [x + bx * size + j(), y + by * size + j(), r * size]),
    foliage
  );
}

/** Whitewashed cottage with a turf roof; (x, y) is its front corner. */
export function paintCottage(ctx, x, y, size, roof, { door = true } = {}) {
  const u = [0.62, -0.34];
  const v = [-0.9, -0.42];
  const p = (a, b, h) => [x + (u[0] * a + v[0] * b) * size, y + (u[1] * a + v[1] * b - h) * size];
  const quad = (color, pts) => {
    ctx.fillStyle = color;
    tracePolygon(ctx, pts);
    ctx.fill();
  };
  const wall = 0.42;
  const ridge = 0.86;
  quad(mix(roof, '#4a4058', 0.3), [p(1, -0.06, wall), p(1, 1.06, wall), p(0.5, 1.06, ridge), p(0.5, -0.06, ridge)]);
  quad('#e6dedd', [p(0, 0, 0), p(0, 1, 0), p(0, 1, wall), p(0, 0, wall)]);
  quad('#fbf6ee', [p(0, 0, 0), p(0, 0, wall), p(0.5, 0, ridge), p(1, 0, wall), p(1, 0, 0)]);
  quad(roof, [p(-0.1, -0.06, wall - 0.07), p(-0.1, 1.06, wall - 0.07), p(0.5, 1.06, ridge), p(0.5, -0.06, ridge)]);
  quad(mix(roof, '#fff6dc', 0.35), [p(0.46, -0.06, ridge - 0.05), p(0.46, 1.06, ridge - 0.05), p(0.5, 1.06, ridge), p(0.5, -0.06, ridge)]);
  quad('#e9e1dc', [p(0.42, 0.78, ridge + 0.17), p(0.42, 0.94, ridge + 0.17), p(0.42, 0.94, ridge - 0.12), p(0.42, 0.78, ridge - 0.12)]);
  if (door) quad('#a08f96', [p(0.38, 0, 0), p(0.38, 0, 0.3), p(0.62, 0, 0.3), p(0.62, 0, 0)]);
  quad('#a79aa2', [p(0, 0.28, 0.18), p(0, 0.28, 0.32), p(0, 0.42, 0.32), p(0, 0.42, 0.18)]);
}

/** Shoreline foam and reflection for land whose waterline sits `height` below its top edge. */
export function paintShore(ctx, shapes, theme, rng, reflection = 170) {
  const each = (fn) => {
    for (const { points, height } of shapes) {
      tracePolygon(ctx, points, height);
      fn();
    }
  };

  // Mirrored bulk of the island
  for (const { points, height } of shapes) {
    const jag = points.map(([x, y]) => [x + rng.range(-14, 14), y + rng.range(-24, 24)]);
    ctx.fillStyle = alpha(mix(theme.seaDeep, theme.cliffDark, 0.55), 0.16);
    for (const k of [0.35, 0.65, 1]) {
      tracePolygon(ctx, jag, height + (reflection * height * k) / 110);
      ctx.fill();
    }
  }

  // Foam ring on its own canvas so the gap can be punched out
  const { canvas } = ctx;
  const foam = createCanvas(canvas.width, canvas.height);
  const target = ctx;
  ctx = foam.getContext('2d');
  ctx.setTransform(target.getTransform());
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 50;
  each(() => ctx.stroke());
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = 38;
  each(() => {
    ctx.stroke();
    ctx.fill();
  });
  // Broken, uneven line
  for (const { points, height } of shapes) {
    for (const [x, y] of points) {
      if (rng.next() < 0.35) continue;
      ctx.lineWidth = rng.range(3, 7);
      ctx.beginPath();
      ctx.ellipse(x, y + height, rng.range(20, 60), rng.range(14, 34), rng.range(-0.5, 0.5), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx = target;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.85;
  ctx.drawImage(foam, 0, 0);
  ctx.restore();

  // Warm wet rim where rock meets water
  ctx.lineJoin = 'round';
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 14;
  each(() => ctx.stroke());
}

export function paintSea(ctx, x, y, width, height, theme) {
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.scale(width / 2, height / 2);
  const g = ctx.createRadialGradient(0, 0, 0.2, 0, 0, 1.35);
  g.addColorStop(0, theme.seaDeep);
  g.addColorStop(0.55, mix(theme.seaDeep, theme.seaMist, 0.3));
  g.addColorStop(1, theme.seaMist);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/** Low dark boat carrying saplings, bow to the right, with a churned wake behind it. */
export function paintBoat(ctx, x, y, s, theme, rng) {
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 95; i++) {
    const t = rng.next();
    const px = x - (0.6 + t * 3.1) * s;
    const edge = rng.next() < 0.45 ? rng.pick([-1, 1]) : rng.range(-0.8, 0.8);
    ctx.globalAlpha = (1 - t) * 0.9;
    ctx.beginPath();
    ctx.ellipse(px, y + edge * (0.07 + t * 0.09) * s, s * rng.range(0.03, 0.09), s * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const hull = (flip) => {
    ctx.beginPath();
    ctx.moveTo(x - 0.8 * s, y - 0.2 * s * flip);
    ctx.quadraticCurveTo(x - 0.65 * s, y + 0.14 * s * flip, x, y + 0.14 * s * flip);
    ctx.quadraticCurveTo(x + 0.7 * s, y + 0.14 * s * flip, x + 0.86 * s, y - 0.3 * s * flip);
    ctx.quadraticCurveTo(x + 0.62 * s, y - 0.04 * s * flip, x, y - 0.04 * s * flip);
    ctx.quadraticCurveTo(x - 0.6 * s, y - 0.04 * s * flip, x - 0.8 * s, y - 0.2 * s * flip);
    ctx.fill();
  };
  ctx.fillStyle = 'rgba(74,64,88,0.28)';
  ctx.save();
  ctx.translate(0, 0.26 * s);
  hull(-1);
  ctx.restore();
  for (let i = 0; i < 3; i++) paintTree(ctx, x + (i - 1) * 0.36 * s, y + 0.04 * s, s * rng.range(0.44, 0.58), theme.foliage, rng);
  ctx.fillStyle = '#5b4a5c';
  hull(1);
  ctx.strokeStyle = '#8b7078';
  ctx.lineWidth = s * 0.025;
  ctx.beginPath();
  ctx.moveTo(x - 0.6 * s, y - 0.01 * s);
  ctx.quadraticCurveTo(x, y + 0.03 * s, x + 0.64 * s, y - 0.04 * s);
  ctx.stroke();
}

/** Boulder poking out of the sea. */
export function paintSeaRock(ctx, x, y, r, theme, rng) {
  const points = rockPolygon(rng, x, y - r * 0.6, r, r * 0.45, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.2, r * 1.45, r * 0.75, 0, 0.2, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(74,64,88,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.75, r * 0.9, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  paintCliffs(ctx, points, r * 0.8, theme, rng);
  ctx.fillStyle = mix(theme.rim, '#fff0e4', 0.35);
  tracePolygon(ctx, points);
  ctx.fill();
}

// Stacked blocks for the menu island: [x, y, rx, ry, cliff height, dressing]
const DIORAMA = [
  [-150, 120, 130, 60, 14, 'beach'],
  [215, 105, 150, 62, 14, 'beach'],
  [55, 190, 105, 48, 14, 'grove'],
  [-215, -55, 50, 30, 165, 'bare'],
  [130, -100, 75, 45, 200, 'scrub'],
  [-20, -190, 150, 80, 290, 'village'],
  [-105, 5, 85, 40, 110, 'scrub'],
  [150, 5, 100, 48, 100, 'trees'],
  [15, 75, 165, 58, 115, 'cottage']
];

/** Whole-island illustration used by the menus and world cards. */
export function paintDiorama(canvas, worldId) {
  const ctx = canvas.getContext('2d');
  const theme = getTheme(worldId);
  const rng = createRng(`diorama_${worldId}`);
  const { width, height } = canvas;
  paintSea(ctx, 0, 0, width, height, theme);
  const k = height / 720;
  ctx.setTransform(k, 0, 0, k, width / 2, height / 2);

  const blocks = DIORAMA.map(([x, y, rx, ry, h, kind]) => ({
    points: rockPolygon(rng, x, y, rx, ry, 10), x, y, rx, ry, height: h, kind
  }));
  paintShore(ctx, blocks.map(({ points, height: h }) => ({ points, height: h })), theme, rng, 60);
  for (const b of blocks) {
    paintCliffs(ctx, b.points, b.height, theme, rng);
    const low = b.kind === 'beach' || b.kind === 'grove';
    paintTop(ctx, b.points, low ? { ...theme, top: theme.beach, topLight: mix(theme.beach, theme.top, 0.4) } : theme);
    for (let i = 0; i < 5; i++) {
      paintScrub(ctx, b.x + rng.range(-0.65, 0.65) * b.rx, b.y + rng.range(-0.6, 0.45) * b.ry, 15, theme.scrub, rng);
    }
    if (b.kind === 'village') {
      paintCottage(ctx, b.x - 5, b.y - 12, 50, theme.roof);
      paintCottage(ctx, b.x + 62, b.y + 34, 36, theme.roof);
    }
    if (b.kind === 'cottage') paintCottage(ctx, b.x - 20, b.y + 14, 52, theme.roof);
    if (b.kind === 'grove') {
      for (const [dx, dy] of [[-30, -4], [35, 0], [2, 18]]) paintTree(ctx, b.x + dx, b.y + dy, 66, theme.foliage, rng);
    }
    if (b.kind === 'trees') {
      for (const [dx, dy] of [[25, -10], [52, 4]]) paintTree(ctx, b.x + dx, b.y + dy, 44, theme.foliage, rng);
    }
  }
  for (const [x, y, r] of [[395, 60, 20], [430, 190, 10], [335, 235, 9], [-400, 210, 11]]) paintSeaRock(ctx, x, y, r, theme, rng);
  paintBoat(ctx, -430, -25, 68, theme, rng);
  paintBoat(ctx, -500, 110, 76, theme, rng);
  ctx.save();
  ctx.scale(-1, 1);
  paintBoat(ctx, -470, -60, 60, theme, rng);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return canvas;
}

const urls = new Map();
export function getDioramaUrl(worldId) {
  if (!urls.has(worldId)) urls.set(worldId, paintDiorama(createCanvas(640, 360), worldId).toDataURL('image/jpeg', 0.88));
  return urls.get(worldId);
}
