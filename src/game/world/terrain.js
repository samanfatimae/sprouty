import { createNoise2, smooth } from '../art/brush.js';

// The shape of a world, worked out from its layout (data/layouts.js) by arithmetic alone.
// `field` is roughly the distance to the coast: positive on land, negative at sea.

const RIVER_HALF = 86;

const ease = (t) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/** Small repeatable random generator, the same one the painters use. */
export function createRandom(seedText) {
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

const ellipse = ([cx, cy, rx, ry], x, y) => (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * Math.min(rx, ry);

/** Larger of two values, with the crease between them rounded off. */
function blend(a, b, k = 90) {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.max(a, b) + (h * h * k) / 4;
}

function distanceToLine(points, x, y) {
  let best = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, (ax + dx * t - x) ** 2 + (ay + dy * t - y) ** 2);
  }
  return Math.sqrt(best);
}

export function createTerrain(layout, id) {
  const { width, height, land, water = [], islets = [], rough = 1, embeds = [] } = layout;
  const rng = createRandom(`terrain_${id}`);
  const [broad, fine] = [createNoise2(rng), createNoise2(rng)];
  const parts = embeds.map((e) => ({ ...e, terrain: createTerrain(e.layout, e.id) }));
  const shift = (points, { x, y }) => points.map(([px, py]) => [px + x, py + y]);

  const trails = [...(layout.trails || []).map((points) => smooth(points, 20, false)), ...parts.flatMap((p) => p.terrain.trails.map((t) => shift(t, p)))];
  const ownRivers = (layout.rivers || []).map(({ points, bridge, half = RIVER_HALF }) => ({ points: smooth(points, 60, false), bridge, half }));
  const rivers = [
    ...ownRivers,
    ...parts.flatMap((p) => p.terrain.rivers.map((r) => ({ ...r, points: shift(r.points, p), bridge: r.bridge && [r.bridge[0] + p.x, r.bridge[1] + p.y] })))
  ];
  const boxes = ownRivers.map(({ points }) => {
    const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
    return [Math.min(...xs) - 400, Math.min(...ys) - 400, Math.max(...xs) + 400, Math.max(...ys) + 400];
  });

  const field = (x, y) => {
    let f = -600;
    for (const e of land) f = blend(f, ellipse(e, x, y));
    if (f > -400) f += ((broad(x / 330, y / 330) - 0.5) * 190 + (fine(x / 95, y / 95) - 0.5) * 60) * rough;
    for (const e of water) f = Math.min(f, -ellipse(e, x, y) + (fine(x / 120, y / 120) - 0.5) * 70);
    for (const e of islets) f = Math.max(f, ellipse(e, x, y) + (fine(x / 120, y / 120) - 0.5) * 60);
    ownRivers.forEach(({ points, half, bridge }, i) => {
      const [l, t, r, b] = boxes[i];
      if (x < l || x > r || y < t || y > b) return;
      const free = bridge ? ease((Math.hypot(x - bridge[0], y - bridge[1]) - 130) / 200) : 1; // straight banks where a bridge must fit
      f = Math.min(f, distanceToLine(points, x, y) - half - (broad(x / 170 + 9, y / 170) - 0.4) * 55 * free);
    });
    for (const p of parts) {
      const [lx, ly] = [x - p.x, y - p.y];
      if (lx < -100 || ly < -100 || lx > p.layout.width + 100 || ly > p.layout.height + 100) continue;
      f = Math.max(f, p.terrain.field(lx, ly));
    }
    return f;
  };

  /** Which embedded world a spot belongs to, or null for the country between them. */
  const partAt = (x, y) => {
    let best = null;
    let most = -260;
    for (const p of parts) {
      const [lx, ly] = [x - p.x, y - p.y];
      if (lx < -200 || ly < -200 || lx > p.layout.width + 200 || ly > p.layout.height + 200) continue;
      let f = -600;
      for (const e of p.layout.land) f = Math.max(f, ellipse(e, lx, ly));
      if (f > most) [most, best] = [f, p];
    }
    return best;
  };

  return { width, height, field, trails, rivers, parts, partAt };
}

// Which sides of a grid cell the coast enters and leaves by, for each combination of dry corners. Land stays on the right.
const [T, R, B, L] = [0, 1, 2, 3];
const CASES = [
  [], [[L, B]], [[B, R]], [[L, R]], [[R, T]], [[R, T], [L, B]], [[B, T]], [[L, T]],
  [[T, L]], [[T, B]], [[T, L], [B, R]], [[T, R]], [[R, L]], [[R, B]], [[B, L]], []
];

/** Traces every coastline: islands clockwise on screen, lagoons the other way round. */
export function traceCoast({ width, height, field }, step) {
  const margin = step * 6;
  const cols = Math.ceil((width + margin * 2) / step) + 1;
  const rows = Math.ceil((height + margin * 2) / step) + 1;
  const values = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const edge = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      values[r * cols + c] = edge ? -100 : field(c * step - margin, r * step - margin);
    }
  }
  const at = (c, r) => values[r * cols + c];
  // Each crossing has a number: horizontal grid lines first, then vertical ones
  const across = (c, r) => r * cols + c;
  const down = (c, r) => cols * rows + r * cols + c;
  const next = new Map();
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const kind = (at(c, r) > 0 ? 8 : 0) + (at(c + 1, r) > 0 ? 4 : 0) + (at(c + 1, r + 1) > 0 ? 2 : 0) + (at(c, r + 1) > 0 ? 1 : 0);
      const sides = [across(c, r), down(c + 1, r), across(c, r + 1), down(c, r)];
      for (const [from, to] of CASES[kind]) next.set(sides[from], sides[to]);
    }
  }
  const locate = (key) => {
    const vertical = key >= cols * rows;
    const n = vertical ? key - cols * rows : key;
    const [c, r] = [n % cols, Math.floor(n / cols)];
    const a = at(c, r);
    const t = a / (a - (vertical ? at(c, r + 1) : at(c + 1, r)));
    return vertical ? [c * step - margin, (r + t) * step - margin] : [(c + t) * step - margin, r * step - margin];
  };
  const loops = [];
  while (next.size) {
    const loop = [];
    let key = next.keys().next().value;
    while (next.has(key)) {
      const to = next.get(key);
      next.delete(key);
      loop.push(locate(key));
      key = to;
    }
    if (loop.length > 16) loops.push(round(loop));
  }
  return loops;
}

/** Evens out the spacing of grid crossings and softens their corners. */
function round(loop) {
  const n = loop.length;
  const soft = loop.map(([x, y], i) => {
    const [a, b] = [loop[(i + n - 1) % n], loop[(i + 1) % n]];
    return [(a[0] + x * 2 + b[0]) / 4, (a[1] + y * 2 + b[1]) / 4];
  });
  const kept = [soft[0]];
  for (const p of soft) if (Math.hypot(p[0] - kept.at(-1)[0], p[1] - kept.at(-1)[1]) > 24) kept.push(p);
  return smooth(kept, 13);
}

/** Twice the signed area: positive for land seen from above, negative for a lagoon. */
export const areaOf = (loop) => loop.reduce((sum, [x, y], i) => {
  const [nx, ny] = loop[(i + 1) % loop.length];
  return sum + x * ny - nx * y;
}, 0);

/** Points in a coarse grid, for quickly finding what lies near a spot. */
export class PointIndex {
  constructor(cell = 160) {
    this.cell = cell;
    this.cells = new Map();
  }

  add(x, y, data) {
    const key = Math.floor(x / this.cell) * 100003 + Math.floor(y / this.cell);
    if (!this.cells.has(key)) this.cells.set(key, []);
    this.cells.get(key).push({ x, y, data });
  }

  /** True once `test` accepts anything within `reach` (measured as a square). */
  some(x, y, reach, test) {
    const { cell, cells } = this;
    for (let c = Math.floor((x - reach) / cell); c <= Math.floor((x + reach) / cell); c++) {
      for (let r = Math.floor((y - reach) / cell); r <= Math.floor((y + reach) / cell); r++) {
        const found = cells.get(c * 100003 + r);
        if (found) for (const p of found) if (Math.abs(p.x - x) <= reach && Math.abs(p.y - y) <= reach && test(p)) return true;
      }
    }
    return false;
  }

  within(x, y, reach) {
    const found = [];
    this.some(x, y, reach, (p) => { found.push(p); return false; });
    return found;
  }
}
