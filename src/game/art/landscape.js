import { alpha, mix, getTheme } from './palette.js';
import {
  PLUM, WARM, createNoise, dab, fill, form, inside, leaf, line, organic, plank, shape, smooth, stone, tone, trace, blades
} from './brush.js';
import { paintTree } from './flora.js';
import { paintCottage } from './props.js';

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
  // Keeps it in memory: Phaser reads every canvas back, which stalls badly on GPU-backed ones
  canvas.getContext('2d', { willReadFrequently: true });
  return canvas;
}

/** Rough, rounded block of land, clockwise on screen. */
export const landform = (rng, cx, cy, rx, ry, step = 6) => organic(rng, cx, cy, rx, ry, { wobble: 0.13, count: 10, step });

/** Runs of consecutive points whose cliff faces the viewer. */
function southRuns(points) {
  const n = points.length;
  const south = points.map((a, i) => points[(i + 1) % n][0] < a[0]);
  const start = Math.max(0, south.findIndex((ok, i) => ok && !south[(i + n - 1) % n]));
  const runs = [];
  let run = null;
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (south[i]) {
      if (!run) runs.push((run = [points[i]]));
      run.push(points[(i + 1) % n]);
    } else run = null;
  }
  return runs.map(runAlong);
}

/** Measures a path, so that points can be found by their distance along it. */
function runAlong(path) {
  let length = 0;
  const at = path.map((p, i) => (length += i ? Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0));
  let last = 1;
  const along = (d) => {
    if (path.length < 2) return path[0];
    if (at[last - 1] > d) last = 1; // usually called with growing distances
    while (last < at.length - 1 && at[last] < d) last++;
    const i = last;
    const t = Math.min(1, Math.max(0, (d - at[i - 1]) / (at[i] - at[i - 1] || 1)));
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t];
  };
  return { path, length, along };
}

/**
 * South-facing cliffs: buttresses, strata, cracks, ledges and loose rock. Points must be clockwise on screen.
 * `look` is a theme, or a function giving the theme at (x, y); likewise `tall`, the height of the face.
 */
export function paintCliffs(ctx, points, tall, look, rng) {
  const heightAt = typeof tall === 'function' ? tall : () => tall;
  let height = typeof tall === 'function' ? 115 : tall;
  const themeAt = typeof look === 'function' ? look : () => look;
  const unit = Math.min(height, 115); // keeps detail the same size on very tall faces
  // Rock breaks into columns of uneven width and tone
  let left = 0;
  let shift = 0;
  let jut = 0;
  const faces = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if ((left -= len) < 0) {
      left = rng.range(0.12, 0.62) * unit;
      shift = rng.range(-0.3, 0.3);
      jut = rng.range(-0.02, 0.07) * unit;
    }
    if (b[0] < a[0]) faces.push([a, b, len, shift, jut]);
  });
  faces.sort((f, g) => f[0][1] + f[1][1] - g[0][1] - g[1][1]);
  for (const [a, b, len, k, drop] of faces) {
    const theme = themeAt(a[0], a[1]);
    const side = (b[1] - a[1]) / len; // > 0 faces right, < 0 faces left
    let light = mix(theme.cliffLight, side > 0 ? theme.cliffDark : '#f4e9e4', Math.abs(side) * 0.42);
    light = mix(light, k > 0 ? theme.cliffDark : WARM, Math.abs(k));
    height = heightAt(a[0], a[1]);
    const y = Math.min(a[1], b[1]);
    const g = ctx.createLinearGradient(0, y, 0, Math.max(a[1], b[1]) + height);
    g.addColorStop(0, mix(light, theme.cliffDark, 0.25));
    g.addColorStop(0.14, light);
    g.addColorStop(0.5, mix(light, theme.cliffDark, 0.42));
    g.addColorStop(1, mix(theme.cliffDark, theme.rim, 0.18));
    ctx.fillStyle = g;
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5; // hides seams between facets
    trace(ctx, [[a[0], a[1] - 1], [b[0], b[1] - 1], [b[0], b[1] + height + drop], [a[0], a[1] + height + drop]]);
    ctx.fill();
    ctx.stroke();
  }

  for (const { length, along } of southRuns(points)) {
    if (length < unit * 0.2) continue;
    // Broken strata
    height = heightAt(...along(length / 2));
    const layers = Math.max(4, Math.round(height / 28));
    for (let layer = 1; layer <= layers; layer++) {
      const level = (layer + 0.1) / (layers + 1);
      for (let d = rng.range(0, 40); d < length; d += unit * rng.range(0.4, 1.3)) {
        const span = unit * rng.range(0.25, 0.9);
        const theme = themeAt(...along(d));
        const height = heightAt(...along(d));
        const y = level + rng.range(-0.05, 0.05);
        const seam = [];
        for (let t = 0; t <= 1; t += 0.2) {
          const [px, py] = along(Math.min(length, d + span * t));
          seam.push([px, py + height * y + unit * rng.range(-0.022, 0.022)]);
        }
        line(ctx, alpha(theme.cliffDark, 0.42), unit * 0.02, seam);
        line(ctx, alpha(WARM, 0.36), unit * 0.012, seam.map(([a, b]) => [a, b + unit * 0.022]));
      }
    }
    for (let d = rng.range(5, 30); d < length; d += ((unit * unit) / height) * rng.range(0.14, 0.5)) {
      let [x, y] = along(d);
      const theme = themeAt(x, y);
      height = heightAt(x, y);
      const kind = rng.next();
      if (kind < 0.55) {
        // Crack
        y += height * rng.range(0, 0.8) - unit * 0.1;
        const crack = [[x, y]];
        for (let i = 0; i < 4; i++) crack.push([(x += rng.range(-0.05, 0.05) * unit), (y += rng.range(0.03, 0.09) * unit)]);
        line(ctx, alpha(mix(theme.cliffDark, PLUM, 0.4), 0.55), unit * 0.016, crack, false);
        line(ctx, alpha(WARM, 0.35), unit * 0.01, crack.map(([a, b]) => [a - unit * 0.016, b]), false);
      } else if (kind < 0.85) {
        // Ledge catching the light, sometimes with something growing on it
        const w = unit * rng.range(0.1, 0.24);
        y += height * rng.range(0.25, 0.75);
        shape(ctx, alpha(mix(theme.cliffDark, PLUM, 0.3), 0.4), [[x - w, y], [x + w, y + 2], [x + w * 0.6, y + unit * 0.09], [x - w * 0.5, y + unit * 0.11]]);
        shape(ctx, mix(theme.cliffLight, WARM, 0.35), [[x - w, y], [x - w * 0.3, y - unit * 0.03], [x + w, y], [x + w * 0.4, y + unit * 0.025], [x - w * 0.6, y + unit * 0.03]]);
        if (rng.next() < 0.5) blades(ctx, x, y, unit * 0.17, 7, [theme.topLight, theme.scrub], rng, 0.9);
      } else {
        // Fallen block at the foot
        stone(ctx, x, y + height + unit * 0.03, unit * rng.range(0.07, 0.17), unit * rng.range(0.08, 0.2), mix(theme.cliffLight, theme.cliffDark, 0.25), rng);
      }
    }
  }
}

/** A jagged peak with its foot at (x, y): lit western flanks, shaded eastern ones, and snow above the line where it settles. */
export function paintCrag(ctx, x, y, w, h, theme, rng, snowy = false) {
  const stoneColor = mix(theme.cliffLight, '#b9a8b8', 0.35);
  const peak = (cx, base, width, height) => {
    const apex = [cx + rng.range(-0.09, 0.09) * width, base - height];
    // Broken edges: long slopes, short steps
    const edge = (side) => {
      const out = [];
      const n = 7;
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const reach = (t ** 1.18 + rng.range(-0.035, 0.045)) * width * 0.5;
        out.push([apex[0] + side * reach, apex[1] + (t + rng.range(-0.03, 0.03)) * height]);
        if (rng.next() < 0.6) out.push([apex[0] + side * (reach + width * 0.018), apex[1] + (t + rng.range(0.045, 0.075)) * height]);
      }
      return [...out, [cx + side * width * 0.5, base]];
    };
    const [left, right] = [edge(-1), edge(1)];
    const spine = [apex];
    for (let i = 1; i <= 7; i++) spine.push([apex[0] + (cx - apex[0]) * (i / 7) + (i % 2 ? 1 : -1) * rng.range(0.015, 0.065) * width + (i / 7) * width * 0.08, apex[1] + (i / 7) * height]);
    const foot = [[cx + width * 0.25, base + 12], [cx, base + 17], [cx - width * 0.25, base + 11]];
    const outline = [apex, ...right, ...foot, ...[...left].reverse()];
    const slope = (light, dark) => {
      const g = ctx.createLinearGradient(0, apex[1], 0, base);
      g.addColorStop(0, light);
      g.addColorStop(1, dark);
      return g;
    };
    fill(ctx, slope(mix(stoneColor, WARM, 0.35), mix(stoneColor, theme.cliffDark, 0.3)), outline);
    inside(ctx, outline, () => {
      const shaded = [...spine, [cx + width * 0.2, base + 20], [cx + width * 0.7, base + 20], [cx + width * 0.7, apex[1]]];
      fill(ctx, slope(mix(stoneColor, theme.cliffDark, 0.5), mix(theme.cliffDark, PLUM, 0.22)), shaded);
      // Buttresses: each a lit plane with a shadow on its eastern side
      for (let i = 0; i < 11; i++) {
        const t = rng.range(0.16, 0.86);
        const side = i % 2 ? 1 : -1;
        const px = apex[0] + side * rng.range(0.06, 0.8) * t * width * 0.46;
        const py = apex[1] + t * height;
        const [bw, bh] = [width * rng.range(0.05, 0.13), height * rng.range(0.13, 0.34)];
        const kink = rng.range(-0.3, 0.3) * bw;
        fill(ctx, alpha(side < 0 ? mix(stoneColor, WARM, 0.55) : mix(stoneColor, theme.cliffDark, 0.3), 0.6), [[px, py], [px + kink, py + bh], [px - bw, py + bh * rng.range(0.8, 1.1)]]);
        fill(ctx, alpha(mix(theme.cliffDark, PLUM, side < 0 ? 0 : 0.35), 0.5), [[px, py], [px + bw * 0.8, py + bh * rng.range(0.7, 1)], [px + kink, py + bh]]);
      }
      for (let i = 0; i < height / 11; i++) {
        const [px, py] = [cx + rng.range(-0.5, 0.5) * width, base - rng.next() * height * 0.8];
        const s = rng.range(8, 26);
        line(ctx, alpha(mix(theme.cliffDark, PLUM, 0.4), 0.38), 1.6, [[px, py], [px + rng.range(-5, 5), py + s * 0.5], [px + rng.range(-8, 8), py + s]], false);
      }
      if (snowy) {
        // Snow lies deep near the top and runs down the gullies in tongues
        const drape = (from, to, color, reach) => {
          const edgeLine = [];
          for (let i = 0; i <= 14; i++) edgeLine.push([from + ((to - from) * i) / 14, apex[1] + height * (reach + (i % 2 ? rng.range(0.06, 0.2) : rng.range(-0.05, 0.02)))]);
          fill(ctx, color, [[from, apex[1] - 10], ...edgeLine, [to, apex[1] - 10]]);
        };
        drape(cx - width * 0.6, cx + width * 0.6, '#fbfdff', 0.4);
        ctx.save();
        trace(ctx, shaded);
        ctx.clip();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = alpha('#9fb0e4', 0.62);
        ctx.fillRect(cx - width, apex[1] - 10, width * 2, height * 0.68);
        ctx.restore();
        for (let i = 0; i < 6; i++) fill(ctx, 'rgba(255,255,255,0.75)', organic(rng, cx + rng.range(-0.32, 0.32) * width, base - height * rng.range(0.12, 0.45), width * rng.range(0.03, 0.08), height * 0.014, { wobble: 0.3 }));
      }
    });
    line(ctx, alpha(WARM, 0.75), 2.4, [apex, ...left.slice(0, -1)], false);
    line(ctx, alpha(snowy ? '#ffffff' : WARM, 0.45), 2, spine.slice(0, 6), false);
  };
  peak(x + w * rng.pick([-0.24, 0.24]), y - 14, w * 0.62, h * rng.range(0.6, 0.76));
  peak(x + rng.range(-0.05, 0.05) * w, y - 6, w * 0.8, h);
  peak(x - w * 0.3, y, w * 0.4, h * rng.range(0.3, 0.46));
  peak(x + w * 0.31, y + 1, w * 0.38, h * rng.range(0.24, 0.4));
  // Scree
  for (let i = 0; i < w / 15; i++) stone(ctx, x + rng.range(-0.52, 0.52) * w, y + rng.range(4, 19), rng.range(5, 16), rng.range(6, 17), mix(stoneColor, theme.cliffDark, 0.2), rng, { snow: snowy });
  for (let i = 0; i < w / 70; i++) paintScrub(ctx, x + rng.range(-0.5, 0.5) * w, y + rng.range(8, 20), rng.range(12, 22), theme.scrub, rng);
}

/** Painted surface with a lit edge and turf (or sand, or snow) spilling over the drop. */
export function paintTop(ctx, points, theme, rng, fringe = 13) {
  const ys = points.map((p) => p[1]);
  const g = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
  g.addColorStop(0, theme.topLight);
  g.addColorStop(1, theme.top);
  fill(ctx, g, points);
  ctx.strokeStyle = alpha(mix(theme.topLight, '#fff6e6', 0.5), 0.75);
  ctx.lineWidth = Math.min(3, fringe * 0.25);
  ctx.lineJoin = 'round';
  ctx.stroke();
  paintFringe(ctx, points, theme, rng, fringe);
}

/** Turf, sand or snow hanging over every south-facing edge. `look` is a theme, or a function giving the theme at (x, y). */
export function paintFringe(ctx, points, look, rng, fringe = 13) {
  const themeAt = typeof look === 'function' ? look : () => look;
  // Cut into stretches that share a look
  const runs = southRuns(points).flatMap(({ path }) => {
    const parts = [];
    let from = 0;
    for (let i = 1; i <= path.length; i++) {
      if (i < path.length && themeAt(...path[i]) === themeAt(...path[from])) continue;
      parts.push({ ...runAlong(path.slice(from, i + 1)), theme: themeAt(...path[from]) });
      from = i;
    }
    return parts;
  });
  for (const { length, along, theme } of runs) {
    if (length < fringe * 3) continue;
    const sway = createNoise(rng);
    if (theme.ground === 'sand' || theme.ground === 'dune' || theme.ground === 'snow') {
      // Drifts sag over the lip
      const lip = [];
      for (let d = 0; d <= length; d += fringe * 0.7) { const [x, y] = along(d); lip.push([x, y + fringe * (0.5 + sway(d / (fringe * 3)) * 0.65)]); }
      const top = Array.from({ length: 24 }, (_, i) => along(length * (1 - i / 23))).map(([x, y]) => [x, y - 3]);
      const curve = smooth(lip, 3, false);
      fill(ctx, alpha(theme.cliffDark, 0.35), [...curve.map(([x, y]) => [x, y + fringe * 0.35]), ...top]);
      fill(ctx, mix(theme.top, theme.topLight, 0.45), [...curve, ...top]);
      line(ctx, alpha(WARM, 0.55), fringe * 0.12, curve, false);
      continue;
    }
    for (let d = 0; d < length; d += fringe * 0.17) {
      const [x, y] = along(d);
      const h = fringe * (0.75 + sway(d / (fringe * 4)) * 0.6) * rng.range(0.5, 1.2);
      leaf(ctx, x, y - 2, h + 3, Math.PI / 2 + rng.range(-0.4, 0.4), fringe * 0.13, tone(mix(theme.topLight, theme.top, 0.3), theme.scrub, rng.range(0, 1)), false);
    }
  }
}

/** Low undergrowth that softens cliff edges and banks. */
export function paintScrub(ctx, x, y, size, color, rng) {
  const light = mix(color, '#f4e79a', 0.42);
  const dark = mix(color, PLUM, 0.3);
  dab(ctx, x + size * 0.08, y + size * 0.1, size * 0.95, size * 0.28, alpha(PLUM, 0.12));
  const count = Math.min(46, Math.max(12, size * 1.5));
  const spots = Array.from({ length: count }, () => [rng.range(-1, 1), rng.range(-0.38, 0.3)]).sort((a, b) => a[1] - b[1]);
  for (const [a, b] of spots) {
    const [px, py] = [x + a * size * (1 - Math.abs(b) * 0.7), y + b * size];
    const l = size * rng.range(0.2, 0.42);
    leaf(ctx, px, py, l, -Math.PI / 2 + a * 0.8 + rng.range(-0.5, 0.5), l * 0.24, tone(light, dark, 0.45 - b * 0.6 + rng.range(-0.35, 0.35)), false);
  }
}

/**
 * Shoreline foam and reflection for land whose waterline sits `height` below its top edge.
 * `foamScale` below 1 paints the foam smaller and stretches it: softer, but wide strokes round a coast are slow.
 */
export function paintShore(ctx, shapes, theme, rng, reflection = 170, foamScale = 1) {
  // All in one outline, so that lagoons stay open
  const each = (fn) => {
    ctx.beginPath();
    for (const { points, height } of shapes) {
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + height) : ctx.moveTo(x, y + height)));
      ctx.closePath();
    }
    fn();
  };

  // Mirrored bulk of the island
  const jagged = shapes.map(({ points, height }) => ({ height, points: points.map(([x, y]) => [x + rng.range(-5, 5), y + rng.range(-9, 9)]) }));
  ctx.fillStyle = alpha(mix(theme.seaDeep, theme.cliffDark, 0.55), 0.16);
  for (const k of [0.35, 0.65, 1]) {
    ctx.beginPath();
    for (const { points, height } of jagged) {
      points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y + height + (reflection * height * k) / 110));
      ctx.closePath();
    }
    ctx.fill();
  }

  // Foam ring on its own canvas so the gap can be punched out
  const { canvas } = ctx;
  const foam = createCanvas(canvas.width * foamScale, canvas.height * foamScale);
  const target = ctx;
  ctx = foam.getContext('2d');
  ctx.scale(foamScale, foamScale);
  ctx.transform(...['a', 'b', 'c', 'd', 'e', 'f'].map((k) => target.getTransform()[k]));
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
    for (let i = 0; i < points.length; i += 9) {
      const [x, y] = points[i];
      if (rng.next() < 0.35) continue;
      ctx.lineWidth = rng.range(3, 7);
      ctx.beginPath();
      ctx.ellipse(x, y + height, rng.range(12, 48), rng.range(8, 26), rng.range(-0.5, 0.5), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx = target;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.85;
  ctx.drawImage(foam, 0, 0, canvas.width, canvas.height);
  ctx.restore();

  // Warm wet rim where rock meets water
  ctx.lineJoin = 'round';
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 14;
  each(() => ctx.stroke());

  // Stray surf further out, and pebbles in the shallows
  for (const { points, height } of shapes) {
    for (let i = 0; i < points.length; i += 5) {
      const [x, y] = points[i];
      const [bx, by] = points[(i + 1) % points.length];
      const d = Math.hypot(bx - x, by - y) || 1;
      const out = rng.range(34, 78); // seawards is to the left of the outline
      const [px, py] = [x + ((by - y) / d) * out, y + height - ((bx - x) / d) * out];
      const w = rng.range(8, 24);
      if (rng.next() < 0.3) line(ctx, `rgba(255,255,255,${rng.range(0.3, 0.65)})`, 2.4, [[px - w, py + 2], [px, py - 3], [px + w, py + 2]]);
      else if (rng.next() < 0.3) dab(ctx, x + rng.range(-16, 16), y + height + rng.range(4, 16), rng.range(3, 8), rng.range(2, 5), mix(theme.cliffLight, theme.cliffDark, rng.next()));
    }
  }
}

/** Open water: depth, shoals and wind-blown swell. */
export function paintSea(ctx, x, y, width, height, theme, rng) {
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
  const k = Math.min(1, height / 1600);
  const calm = Math.max(1, (width * height) / 25e6); // swells per area, for the biggest maps
  for (let i = 0; i < 80 * calm; i++) {
    const [px, py, r] = [x + rng.next() * width, y + rng.next() * height, rng.range(60, 230) * k];
    fill(ctx, alpha(i % 2 ? theme.seaMist : mix(theme.seaDeep, PLUM, 0.15), 0.07), organic(rng, px, py, r * 1.9, r * 0.55, { wobble: 0.3, count: 11 }));
  }
  for (let i = 0; i < (150 + 470 * k) * calm; i++) {
    const [px, py, w] = [x + rng.next() * width, y + rng.next() * height, rng.range(9, 40) * Math.max(0.4, k)];
    const wave = [[px - w, py + w * 0.1], [px - w * 0.4, py - w * 0.12], [px + w * 0.2, py + w * 0.05], [px + w, py - w * 0.06]];
    line(ctx, alpha(i % 4 ? mix(theme.seaMist, '#ffffff', 0.4) : theme.seaDeep, rng.range(0.15, 0.42)), rng.range(1.3, 3) * Math.max(0.45, k), wave);
  }
}

/** Planked boat, bow to the right, with a churned wake: a barge of saplings or a patched sail. */
export function paintBoat(ctx, x, y, s, theme, rng, sail = false) {
  for (let i = 0; i < 150; i++) {
    const t = rng.next();
    const edge = rng.next() < 0.45 ? rng.pick([-1, 1]) : rng.range(-0.8, 0.8);
    dab(ctx, x - (0.6 + t * 3.1) * s, y + edge * (0.07 + t * 0.09) * s, s * rng.range(0.02, 0.09), s * rng.range(0.008, 0.018), `rgba(255,255,255,${(1 - t) * 0.7})`);
  }
  const hull = smooth([[-0.82, -0.2], [-0.72, 0.03], [-0.5, 0.14], [0.05, 0.17], [0.55, 0.12], [0.76, -0.04], [0.9, -0.3], [0.6, -0.09], [0, -0.03], [-0.55, -0.07]].map(([a, b]) => [x + a * s, y + b * s]), 3);
  fill(ctx, alpha(PLUM, 0.24), hull.map(([a, b]) => [a, y + 0.26 * s - (b - y) * 0.6]));
  if (sail) {
    plank(ctx, [x + s * 0.05, y], [x + s * 0.07, y - s * 1.0], s * 0.05, '#a9704f', rng);
    for (const pts of [[[0.03, -0.95], [-0.32, -0.6], [-0.5, -0.17], [0.03, -0.13]], [[0.12, -0.9], [0.4, -0.52], [0.68, -0.2], [0.12, -0.16]]]) {
      const cloth = smooth(pts.map(([a, b]) => [x + a * s, y + b * s]), 4);
      form(ctx, cloth, '#fff4dc', mix(theme.rim, PLUM, 0.12));
      inside(ctx, cloth, () => { for (let i = 1; i < 6; i++) line(ctx, alpha(theme.rim, 0.6), s * 0.028, [[x - s * 0.6, y - s * i * 0.16], [x + s * 0.7, y - s * i * 0.16 + s * 0.05]], false); });
    }
    shape(ctx, theme.roof, [[x + s * 0.07, y - s * 1.0], [x + s * 0.24, y - s * 0.96], [x + s * 0.09, y - s * 0.9]]);
    dab(ctx, x - s * 0.28, y - s * 0.06, s * 0.1, s * 0.09, '#b07c56');
  } else {
    for (let i = 0; i < 3; i++) {
      const px = x + (i - 1) * 0.37 * s;
      dab(ctx, px, y - s * 0.02, s * 0.13, s * 0.08, '#8a5a50');
      paintTree(ctx, px, y - s * 0.02, s * rng.range(0.48, 0.64), theme, rng);
    }
  }
  form(ctx, hull, '#a8705f', '#4b3850');
  inside(ctx, hull, () => {
    for (let i = 0; i < 4; i++) {
      const strake = [[-0.85, -0.14], [-0.5, 0.0], [0.1, 0.03], [0.6, -0.02], [0.92, -0.24]].map(([a, b]) => [x + a * s, y + (b + i * 0.045) * s]);
      line(ctx, alpha(PLUM, 0.5), s * 0.01, strake);
      line(ctx, alpha(WARM, 0.25), s * 0.008, strake.map(([a, b]) => [a, b + s * 0.012]));
    }
  });
  line(ctx, '#e0ab7c', s * 0.032, [[-0.82, -0.2], [-0.55, -0.06], [0, -0.02], [0.6, -0.08], [0.9, -0.3]].map(([a, b]) => [x + a * s, y + b * s]));
  for (const k of [-0.45, 0.35]) { dab(ctx, x + k * s, y + s * 0.07, s * 0.055, s * 0.055, '#efe0d2'); dab(ctx, x + k * s, y + s * 0.07, s * 0.027, s * 0.027, '#6b4a58'); }
}

/** Weathered rock in the sea, or a tiny islet with something growing on it. */
export function paintSeaRock(ctx, x, y, r, theme, rng, islet = false) {
  const color = mix(theme.cliffLight, theme.cliffDark, 0.2);
  fill(ctx, 'rgba(61,47,82,0.2)', organic(rng, x, y + r * 0.5, r * 1.25, r * 0.6));
  for (const k of [1.5, 1.25]) {
    const ring = organic(rng, x, y + r * 0.15, r * k, r * k * 0.46);
    for (let i = 0; i < ring.length - 5; i += 9) line(ctx, `rgba(255,255,255,${1.9 - k})`, Math.max(1.4, r * 0.06), ring.slice(i, i + 5 + Math.floor(rng.next() * 4)), false);
  }
  if (islet) {
    const land = organic(rng, x, y - r * 0.35, r * 1.1, r * 0.42, { step: 3 });
    paintCliffs(ctx, land, r * 0.42, theme, rng);
    paintTop(ctx, land, theme, rng, r * 0.14);
    paintTree(ctx, x - r * 0.12, y - r * 0.32, r * 1.75, theme, rng);
    paintScrub(ctx, x + r * 0.5, y - r * 0.3, r * 0.3, theme.scrub, rng);
    stone(ctx, x + r * 0.72, y + r * 0.02, r * 0.24, r * 0.3, color, rng);
    return;
  }
  const extra = { snow: theme.ground === 'snow' };
  stone(ctx, x - r * 0.62, y + r * 0.1, r * 0.45, r * rng.range(0.4, 0.8), color, rng, extra);
  stone(ctx, x + r * 0.1, y + r * 0.18, r * 0.78, r * rng.range(0.9, 1.4), color, rng, extra);
  if (rng.next() < 0.6) stone(ctx, x + r * 0.85, y + r * 0.24, r * 0.32, r * 0.4, color, rng, extra);
  for (let i = 0; i < 16; i++) dab(ctx, x + rng.range(-0.9, 1) * r, y + r * rng.range(0.12, 0.28), r * rng.range(0.05, 0.13), r * 0.035, 'rgba(255,255,255,0.8)');
}

// Stacked blocks of each world's menu island, back to front where they overlap: [x, y, rx, ry, cliff height, dressing]
const DIORAMAS = {
  // One broad farm with a knoll
  farmland: [
    [-150, 120, 130, 60, 14, 'beach'], [215, 105, 150, 62, 14, 'beach'], [55, 190, 105, 48, 14, 'grove'], [-215, -55, 50, 30, 165, 'bare'], [130, -100, 75, 45, 200, 'scrub'],
    [-20, -190, 150, 80, 290, 'village'], [-105, 5, 85, 40, 110, 'scrub'], [150, 5, 100, 48, 100, 'trees'], [15, 75, 165, 58, 115, 'cottage']
  ],
  // A ring of low sand around a lagoon
  island: [
    [0, -130, 190, 52, 34, 'grove'], [-235, -70, 92, 60, 30, 'beach'], [235, -75, 95, 58, 46, 'trees'], [-290, 45, 78, 62, 26, 'grove'], [290, 40, 80, 64, 24, 'beach'],
    [0, 25, 52, 24, 18, 'bare'], [-190, 150, 118, 50, 28, 'cottage'], [195, 152, 120, 48, 30, 'grove'], [20, 205, 118, 40, 22, 'beach']
  ],
  // A tall stair of forest terraces
  autumn_forest: [
    [30, -245, 105, 52, 150, 'grove'], [-75, -165, 95, 48, 130, 'trees'], [105, -120, 110, 52, 125, 'cottage'], [-70, -45, 125, 56, 110, 'trees'], [95, 10, 120, 56, 95, 'grove'],
    [-55, 95, 135, 58, 70, 'village'], [110, 160, 100, 46, 40, 'trees']
  ],
  // Three peaks over a valley
  mountain_valley: [
    [-240, -95, 90, 45, 220, 'crag'], [220, -125, 105, 50, 265, 'crag'], [0, -165, 125, 60, 290, 'crag'], [-150, 10, 120, 52, 120, 'trees'], [185, 20, 125, 54, 105, 'village'],
    [15, 110, 190, 62, 60, 'grove'], [-215, 150, 85, 40, 24, 'bare']
  ],
  // A long low ribbon of mesas
  desert_oasis: [
    [-390, 20, 75, 42, 120, 'bare'], [-255, -30, 100, 48, 175, 'scrub'], [-110, 25, 110, 48, 70, 'trees'], [45, -45, 95, 44, 210, 'cottage'], [170, 35, 115, 50, 60, 'grove'],
    [320, -15, 95, 46, 150, 'scrub'], [425, 50, 70, 38, 50, 'bare'], [-250, 90, 120, 44, 24, 'beach'], [20, 105, 150, 46, 26, 'grove']
  ],
  // Six separate isles
  enchanted_forest: [
    [-265, -160, 100, 50, 90, 'trees'], [25, -195, 118, 56, 150, 'village'], [300, -135, 95, 48, 80, 'grove'], [-310, 65, 105, 50, 60, 'grove'], [-5, 40, 135, 60, 120, 'cottage'], [295, 95, 110, 52, 70, 'trees'], [35, 200, 80, 34, 30, 'bare']
  ],
  // A whole continent beneath one mountain; the last entry names the land a block is taken from
  grand_realm: [
    [-330, -130, 105, 52, 70, 'trees', 'autumn_forest'], [345, -120, 105, 52, 80, 'trees', 'enchanted_forest'], [-150, -145, 120, 60, 170, 'crag', 'mountain_valley'], [55, -175, 135, 66, 290, 'crag', 'mountain_valley'], [175, -110, 90, 46, 180, 'crag', 'mountain_valley'],
    [0, 15, 250, 74, 70, 'village'], [-300, 90, 135, 60, 50, 'cottage', 'farmland'], [300, 100, 130, 58, 34, 'grove', 'island'], [20, 145, 160, 56, 50, 'trees', 'desert_oasis']
  ]
};

/** Whole-island illustration used by the menus and world cards. */
export function paintDiorama(canvas, worldId) {
  const ctx = canvas.getContext('2d');
  const theme = getTheme(worldId);
  const rng = createRng(`diorama_${worldId}`);
  const { width, height } = canvas;
  paintSea(ctx, 0, 0, width, height, theme, rng);
  const k = height / 720;
  ctx.setTransform(k, 0, 0, k, width / 2, height / 2);

  // Each world stacks its island a little differently; the first keeps a flat spot for Sprouty
  const j = worldId === 'farmland' ? 6 : 26;
  const blocks = DIORAMAS[worldId].map(([x, y, rx, ry, h, kind, land]) => {
    const [px, py] = [x + rng.range(-j, j), y + rng.range(-j, j) * 0.4];
    return { points: landform(rng, px, py, rx * 1.03, ry * 1.03, 4), x: px, y: py, rx, ry, height: h > 20 ? h * (1 + rng.range(-j, j) / 130) : h, kind, theme: land ? getTheme(land) : theme };
  });
  paintShore(ctx, blocks.map(({ points, height: h }) => ({ points, height: h })), theme, rng, 60);
  for (const b of blocks) {
    const { theme } = b;
    paintCliffs(ctx, b.points, b.height, theme, rng);
    const low = b.kind === 'beach' || b.kind === 'grove';
    paintTop(ctx, b.points, low ? { ...theme, ground: 'sand', top: theme.beach, topLight: mix(theme.beach, theme.top, 0.4) } : theme, rng, low ? 5 : 9);
    inside(ctx, b.points, () => {
      for (let i = 0; i < b.rx * 0.7; i++) {
        const [px, py] = [b.x + rng.range(-1, 1) * b.rx, b.y + rng.range(-1, 1) * b.ry];
        if (i % 4 && !low) blades(ctx, px, py, rng.range(4, 8), 3, [theme.topLight, theme.scrub], rng, 0.8);
        else dab(ctx, px, py, 1.8, 1.4, rng.pick(theme.flowers));
      }
    });
    for (let i = 0; i < 5; i++) paintScrub(ctx, b.x + rng.range(-0.65, 0.65) * b.rx, b.y + rng.range(-0.6, 0.45) * b.ry, 15, theme.scrub, rng);
    if (b.kind === 'village') {
      paintTree(ctx, b.x - 85, b.y + 6, 62, theme, rng);
      paintCottage(ctx, b.x - 5, b.y - 12, 62, theme, rng);
      paintCottage(ctx, b.x + 66, b.y + 34, 42, theme, rng, { timber: true });
    }
    if (b.kind === 'cottage') {
      paintTree(ctx, b.x - 100, b.y + 12, 64, theme, rng);
      paintCottage(ctx, b.x - 20, b.y + 14, 61, theme, rng);
    }
    if (b.kind === 'crag') {
      paintCrag(ctx, b.x + 4, b.y + 6, b.rx * 1.25, b.rx * 1.12, theme, rng, true);
      for (const dx of [-0.72, 0.74]) paintTree(ctx, b.x + dx * b.rx, b.y + b.ry * 0.35, 52, theme, rng);
    }
    if (b.kind === 'bare') paintTree(ctx, b.x, b.y + 5, 58, theme, rng);
    if (b.kind === 'grove') for (const [dx, dy] of [[-34, -4], [38, 0], [2, 18]]) paintTree(ctx, b.x + dx, b.y + dy, rng.range(60, 82), theme, rng);
    if (b.kind === 'trees') for (const [dx, dy] of [[30, -10], [58, 4]]) paintTree(ctx, b.x + dx, b.y + dy, rng.range(48, 60), theme, rng);
    if (b.kind === 'beach') stone(ctx, b.x + rng.range(-60, 60), b.y + b.ry * 0.6, 13, 15, theme.cliffLight, rng);
  }
  for (const [x, y, r] of [[395, 60, 22], [430, 190, 12], [335, 235, 11], [-400, 210, 14]]) paintSeaRock(ctx, x + rng.range(-20, 20), y + rng.range(-14, 14), r, theme, rng);
  paintSeaRock(ctx, 470, -95, 34, theme, rng, true);
  paintBoat(ctx, -430, -25, 68, theme, rng);
  paintBoat(ctx, -500, 110, 76, theme, rng, true);
  ctx.save();
  ctx.scale(-1, 1);
  paintBoat(ctx, -470, -190, 54, theme, rng, true);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return canvas;
}

const urls = new Map();
export const hasDiorama = (worldId) => urls.has(worldId);

export function getDioramaUrl(worldId) {
  if (!urls.has(worldId)) urls.set(worldId, paintDiorama(createCanvas(640, 360), worldId).toDataURL('image/jpeg', 0.88));
  return urls.get(worldId);
}
