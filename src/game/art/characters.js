import { alpha, mix } from './palette.js';

// Every painter draws with its feet at (0, 0), about 130 units tall, facing right in side view.

const INK = '#3b2c4a';
const TAU = Math.PI * 2;

const CAST = {
  sprouty: { skin: '#ffcfa3', hair: '#5a3550', style: 'bob', freckles: true, pattern: 'dots', top: '#4f9be8', bottom: '#8a9a3e', shoes: '#fff0d4', strap: '#b0623a', flower: true, sprout: true },
  npc_farmer: { skin: '#f7bd92', hair: '#fff6e8', style: 'short', pattern: 'plaid', print: '#d8604c', top: '#fff0d0', bottom: '#5fa03c', shoes: '#8a5236', overalls: true, beard: '#fffaf0', glasses: true, hat: 'straw', hatColor: '#ffce58', band: '#b0623a' },
  npc_gardener: { skin: '#ffcfa3', hair: '#ee7434', style: 'bun', freckles: true, pattern: 'dots', print: '#7fb04c', top: '#fff2dc', bottom: '#66b84a', shoes: '#8a5236', skirt: true, apron: '#ffe6ac' },
  npc_merchant: { skin: '#f9bb93', hair: '#6b3a30', style: 'short', pattern: 'stripes', print: '#d99a6a', top: '#fff0d8', vest: '#b5603a', bottom: '#8c3f4c', shoes: '#5a3040', moustache: true, hat: 'beret', hatColor: '#ee4458', apron: '#fff4de', wide: 1.18 },
  npc_explorer: { skin: '#eeaa7c', hair: '#a4552e', style: 'curls', freckles: true, pattern: 'plaid', print: '#c98a3c', top: '#ffdf86', bottom: '#b8663c', shoes: '#7a4436', goggles: true, strap: '#8a5236' },
  npc_fisherman: { skin: '#f0ad84', hair: '#b9bccb', style: 'short', pattern: 'stripes', print: '#3c80d0', top: '#fff0d8', bottom: '#3c80d0', shoes: '#6b4038', overalls: true, beard: '#c3c6d4', hat: 'straw', hatColor: '#ffd760', band: '#3c80d0' },
  npc_forest_keeper: { skin: '#e8a878', hair: '#6b4030', style: 'short', top: '#4aa352', bottom: '#a87440', shoes: '#6b4030', cloak: '#3d8f4c', leafy: '#8fd05c', hat: 'straw', hatColor: '#c98c42', band: '#4aa352' },
  npc_fairy: { skin: '#ffd0ac', hair: '#96502f', style: 'long', top: '#a8e055', bottom: '#8fd048', shoes: '#ffd0ac', skirt: true, wings: true, crown: true, floats: true },
  npc_mysterious_guide: { skin: '#b97a4e', hair: '#7846c0', style: 'none', top: '#8650d0', bottom: '#4a3c70', shoes: '#3a2c50', cloak: '#7442bc', hat: 'hood', hatColor: '#8650d0', trim: '#ffd052', stars: '#ffe59a' },
  npc_the_shadow: { skin: '#f2ead8', hair: '#33405c', style: 'none', top: '#3c4c6c', bottom: '#2f3a58', shoes: '#2a3048', cloak: '#35446a', mask: true, floats: true, stars: '#8fb4ff' }
};

export const REST = { facing: 'down', time: 0, phase: 0, speed: 0, action: null, progress: 0, blink: 0, talk: 0, look: 0, wave: 0, stretch: 0, skip: 0, beat: 0, lead: 1, flair: 0 };

function blob(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, TAU);
  ctx.fill();
}

function volume(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.5, r * 0.1, x, y, r * 1.35);
  g.addColorStop(0, mix(color, '#ffffff', 0.22));
  g.addColorStop(0.5, color);
  g.addColorStop(1, mix(color, '#6b3a8c', 0.3));
  return g;
}

/** Bendy tube limb from a to b, bowed sideways by `bend`. */
function limb(ctx, a, b, bend, width, color) {
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.quadraticCurveTo(mx, my, ...b);
  ctx.stroke();
}

/** Short fur, feather or cloth strokes over an oval; the layout is fixed so it never flickers. */
function ticks(ctx, x, y, rx, ry, color, count, length, angle = 1.2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996;
    const d = Math.sqrt((i + 0.5) / count) * 0.86;
    const px = x + Math.cos(a) * rx * d;
    const py = y + Math.sin(a) * ry * d;
    const t = angle + Math.cos(a) * 0.5;
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(t) * length, py + Math.sin(t) * length);
  }
  ctx.stroke();
}

/** Print for a shirt or dress, painted inside the current clip. */
function paintPattern(ctx, c) {
  const print = alpha(c.print || mix(c.top, '#ffffff', 0.55), 0.6);
  ctx.strokeStyle = print;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (c.pattern !== 'dots') for (let y = -60; y < -16; y += 7.5) { ctx.moveTo(-32, y); ctx.quadraticCurveTo(0, y + 5, 32, y); }
  if (c.pattern === 'plaid') for (let x = -26; x <= 26; x += 8.5) { ctx.moveTo(x * 0.75, -64); ctx.lineTo(x, -18); }
  ctx.stroke();
  if (c.pattern === 'dots') for (let i = 0; i < 24; i++) blob(ctx, -24 + (i % 6) * 9.5 + (Math.floor(i / 6) % 2) * 4.7, -57 + Math.floor(i / 6) * 9, 1.5, 1.5, print);
}

function eyes(ctx, points, blink, look, size = 1) {
  for (const [x, y] of points) {
    if (blink > 0.6) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6 * size;
      ctx.beginPath();
      ctx.arc(x, y - 1, 4.5 * size, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      continue;
    }
    const open = 1 - blink;
    blob(ctx, x + look, y, 4.8 * size, 7.2 * size * open, INK);
    blob(ctx, x + look + 1.5 * size, y - 2.8 * size * open, 1.9 * size, 2.3 * size * open, '#ffffff');
    blob(ctx, x + look - 1.4 * size, y + 2.8 * size * open, 1 * size, 1.1 * size * open, 'rgba(255,255,255,0.7)');
  }
}

function mouth(ctx, x, y, talk, time, width = 5) {
  const gape = talk * (0.5 + 0.5 * Math.sin(time * 17) * Math.sin(time * 6.3));
  if (gape > 0.15) {
    blob(ctx, x, y + 1, width * 0.8, 1.5 + gape * 5, '#8c2f4c');
    blob(ctx, x, y + 2 + gape * 3, width * 0.5, gape * 2.2, '#ff8a92');
    return;
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y - 2, width, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

// Hand positions, tool angle and body squash for each action; k runs 0 to 1
function actionPose(action, k) {
  const swing = Math.sin(k * Math.PI);
  switch (action) {
    case 'dig': {
      const stab = Math.sin(k * TAU);
      return { near: [24, -30 + stab * 9], far: [20, -44 + stab * 9], squash: -0.09 * stab, lean: 0.2 * swing, tool: 'shovel', angle: 0.35 - k * 0.7 };
    }
    case 'use_tool': {
      // Wind up slowly, then whip through
      const a = k < 0.4 ? -1.9 * (k / 0.4) : -1.9 + 3.1 * Math.min(1, ((k - 0.4) / 0.35) ** 2);
      return { near: [Math.cos(a) * 32, -42 + Math.sin(a) * 28], far: [Math.cos(a) * 24, -44 + Math.sin(a) * 22], squash: k < 0.4 ? 0.09 * (k / 0.4) : -0.12 * swing, lean: a * 0.12, tool: 'hoe', angle: a + 0.5 };
    }
    case 'water':
      return { near: [34, -46 - swing * 6], far: [26, -44], squash: 0.03 * swing, lean: 0.1 * swing, tool: 'can', angle: 0.6 * swing };
    case 'plant':
      return { near: [28, -30 + swing * 20], far: [20, -30 + swing * 20], squash: -0.26 * swing, lean: 0.3 * swing, tool: 'seed', angle: 0 };
    case 'climb': {
      const pull = Math.sin(k * TAU) * 14;
      return { near: [17, -84 + pull], far: [-17, -84 - pull], squash: 0.03 * Math.cos(k * TAU * 2), lean: 0.05 * Math.sin(k * TAU) };
    }
    case 'glide':
      return { near: [27, -107], far: [-27, -107], squash: 0.05, lean: 0 };
    default:
      return { near: [32, -62 - swing * 24 + Math.sin(k * 18) * 4], far: null, squash: 0.07 * swing, lean: -0.06 * swing };
  }
}

function paintTool(ctx, tool, [x, y], angle, k) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (tool === 'shovel') {
    limb(ctx, [0, -26], [0, 20], 0, 4.5, '#c07840');
    ctx.fillStyle = '#a9c0d8';
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(8, 16);
    ctx.quadraticCurveTo(9, 32, 0, 38);
    ctx.quadraticCurveTo(-9, 32, -8, 16);
    ctx.fill();
  } else if (tool === 'hoe') {
    limb(ctx, [-10, 0], [38, 0], 0, 4.5, '#c07840');
    limb(ctx, [38, 0], [36, 14], 0, 7, '#a9c0d8');
  } else if (tool === 'can') {
    limb(ctx, [8, 4], [26, -6], 0, 5, '#3ba8c8');
    ctx.fillStyle = '#4fc4e0';
    ctx.beginPath();
    ctx.roundRect(-12, -6, 24, 20, 5);
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const f = (k * 2.2 + i / 5) % 1;
      blob(ctx, x + 26 + f * 12 + (i % 3) * 3, y + 6 + f * f * 44, 2, 3.4, `rgba(90,200,255,${1 - f * 0.6})`);
    }
    return;
  } else if (tool === 'seed') {
    blob(ctx, 0, 6, 5, 7, '#e0a050');
    blob(ctx, -1.5, 3, 1.6, 2.4, '#ffe0a0');
  }
  ctx.restore();
}

function paintHair(ctx, c, side, lag, layer) {
  const color = volume(ctx, 0, -14, 38, c.hair);
  if (layer === 'behind') {
    if (c.style === 'bob') {
      blob(ctx, -3 * side, -1, 37, 33, color);
      for (const s of side ? [-1] : [-1, 1]) blob(ctx, s * 28 + lag, 18, 11, 17, color, -s * 0.15 + lag * 0.02);
    }
    if (c.style === 'long') {
      blob(ctx, -3 * side, -1, 37, 33, color);
      for (const s of side ? [-1] : [-1, 1]) blob(ctx, s * 29 + lag, 27, 10, 27, color, -s * 0.12 + lag * 0.02);
    }
    if (c.style === 'bun') {
      blob(ctx, -8 * side + lag * 0.5, -42, 14, 13, color);
      blob(ctx, -3 * side, -4, 36, 31, color);
    }
    if (c.style === 'curls') {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.92 + (i / 8) * 1.16);
        blob(ctx, Math.cos(a) * 33 + lag * 0.3, -7 + Math.sin(a) * 29 + Math.sin(i * 2) * 2, 13, 13, color);
      }
    }
    if (c.style === 'short') blob(ctx, -3 * side, -5, 36, 29, color);
    return;
  }
  if (c.style === 'none') return;
  // Swept fringe
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-35, 0);
  ctx.bezierCurveTo(-38, -48, 38, -48, 35, -4);
  if (side) {
    ctx.quadraticCurveTo(30, -18, 14, -19);
    ctx.quadraticCurveTo(-4, -18, -8, 6);
    ctx.quadraticCurveTo(-20, 14, -35, 0);
  } else {
    ctx.quadraticCurveTo(28, -15, 12, -20);
    ctx.quadraticCurveTo(-10, -9, -26, -9);
    ctx.quadraticCurveTo(-32, -7, -35, 0);
  }
  ctx.fill();
  // Parting, strands and a soft shine
  ctx.lineCap = 'round';
  for (const [x, k] of [[-22, 0], [-12, 1], [0, 0], [12, 1], [22, 0]]) {
    ctx.strokeStyle = alpha(k ? mix(c.hair, '#ffffff', 0.45) : mix(c.hair, '#3a2050', 0.5), 0.5);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x * 0.45 + 6, -35);
    ctx.quadraticCurveTo(x * 1.1, -30, x * 1.2, -19 + Math.abs(x) * 0.25);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(-2, -2, 29, Math.PI * 1.16, Math.PI * 1.42);
  ctx.stroke();
}

function paintHat(ctx, c, side, back) {
  if (c.hat === 'straw') {
    blob(ctx, 0, -20, 50, 12, mix(c.hatColor, '#a04c28', 0.28));
    blob(ctx, 0, -23, 50, 11, c.hatColor);
    ctx.fillStyle = volume(ctx, 0, -38, 28, c.hatColor);
    ctx.beginPath();
    ctx.moveTo(-27, -23);
    ctx.bezierCurveTo(-27, -58, 27, -58, 27, -23);
    ctx.quadraticCurveTo(0, -15, -27, -23);
    ctx.fill();
    // Woven straw, then the band and a flower tucked into it
    ctx.strokeStyle = alpha(mix(c.hatColor, '#8a4428', 0.55), 0.5);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const k of [0.45, 0.62, 0.8]) { ctx.moveTo(-50 * (0.5 + k / 2), -23 + k * 3); ctx.quadraticCurveTo(0, -20 + k * 14, 50 * (0.5 + k / 2), -23 + k * 3); }
    for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 5.6, -27); ctx.quadraticCurveTo(i * 5.4, -42, i * 3, -47 + Math.abs(i) * 1.2); }
    for (const y of [-41, -35]) { ctx.moveTo(-21, y); ctx.quadraticCurveTo(0, y + 5, 21, y); }
    ctx.stroke();
    ctx.strokeStyle = c.band;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-26, -27);
    ctx.quadraticCurveTo(0, -19, 26, -27);
    ctx.stroke();
    blob(ctx, 21, -31, 8, 3.4, '#7fb84a', -0.8);
    for (let i = 0; i < 5; i++) blob(ctx, 17 + Math.cos(i * 1.257) * 3.4, -25 + Math.sin(i * 1.257) * 3.4, 2.6, 2.6, '#fff6ea');
    blob(ctx, 17, -25, 2, 2, '#ffb52e');
  } else if (c.hat === 'beret') {
    blob(ctx, 5, -30, 38, 15, volume(ctx, 5, -32, 36, c.hatColor), -0.1);
    limb(ctx, [5, -43], [9, -51], 0.2, 4, c.hatColor);
    ctx.strokeStyle = alpha(mix(c.hatColor, '#3a2050', 0.5), 0.45);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const x of [-24, -10, 18, 32]) { ctx.moveTo(6, -43); ctx.quadraticCurveTo(x * 0.8, -40, x, -26); }
    ctx.stroke();
    limb(ctx, [-27, -20], [31, -25], 0.06, 4, mix(c.hatColor, '#3a2050', 0.3));
  } else if (c.hat === 'hood') {
    ctx.fillStyle = volume(ctx, 0, -10, 42, c.hatColor);
    ctx.beginPath();
    ctx.moveTo(-41, 20);
    ctx.bezierCurveTo(-46, -58, 46, -58, 41, 20);
    if (!back) ctx.bezierCurveTo(32, -26, side ? -6 : -32, -26, side ? -10 : -41, 20);
    ctx.fill();
  }
}

function paintHead(ctx, c, p, lag) {
  const side = p.facing === 'side' ? 1 : 0;
  const back = p.facing === 'up';
  const { time } = p;
  if (c.mask) {
    for (const s of [-1, 1]) {
      limb(ctx, [s * 14, -26], [s * 32, -58], s * 0.2, 6, '#5a4a78');
      limb(ctx, [s * 25, -44], [s * 42, -46], 0, 4.5, '#5a4a78');
    }
  }
  if (!back) paintHair(ctx, c, side, lag, 'behind');
  blob(ctx, 0, 0, 34, 31, volume(ctx, 0, 0, 34, c.skin));
  if (!side && !back && !c.mask) for (const s of [-1, 1]) blob(ctx, s * 34, 4, 5, 7, mix(c.skin, '#d0604c', 0.12)), blob(ctx, s * 34.5, 4.5, 2.6, 4, mix(c.skin, '#c04a4c', 0.32));

  if (back) {
    paintHair(ctx, c, 0, lag, 'behind');
    if (c.style !== 'none') blob(ctx, 0, -3, 36, 32, volume(ctx, 0, -8, 38, c.hair));
    if (c.mask) blob(ctx, 0, 0, 34, 31, volume(ctx, 0, 0, 34, c.top));
  } else {
    const fx = side ? 13 : 0;
    const gap = side ? 9.5 : 13;
    const cheeks = side ? [[fx + 11, 13]] : [[-21, 12], [21, 12]];
    for (const [x, y] of cheeks) blob(ctx, x, y, 6.5, 4.2, c.mask ? 'rgba(120,90,200,0.3)' : 'rgba(255,96,104,0.38)');
    if (c.beard) {
      ctx.fillStyle = volume(ctx, fx * 0.6, 16, 30, c.beard);
      ctx.beginPath();
      ctx.moveTo(-31 + fx, 6);
      ctx.quadraticCurveTo(fx * 0.8, 14, 32, 6);
      ctx.bezierCurveTo(36, 40, 12 + lag * 0.5, 50, fx * 0.6 + lag, 49);
      ctx.bezierCurveTo(-14 + lag * 0.5, 48, -36 + fx * 0.6, 38, -31 + fx, 6);
      ctx.fill();
    }
    if (c.beard) ticks(ctx, fx * 0.6, 28, 23, 15, alpha(mix(c.beard, '#7a6a98', 0.5), 0.55), 20, 6, 1.5);
    eyes(ctx, [[fx - gap, 1], [fx + gap, 1]], p.blink, p.look * 2.4, 1.05);
    if (!c.mask) {
      // Brows, nose, lashes and freckles
      const brow = mix(c.hair, '#5a3040', 0.35);
      for (const s of [-1, 1]) {
        limb(ctx, [fx + s * (gap - 4), -11 - p.talk], [fx + s * (gap + 5), -9.5 - p.talk * 2], -s * 0.2, 2.2, brow);
        if (p.blink < 0.6) limb(ctx, [fx + s * (gap + 3.5), -3.5], [fx + s * (gap + 7), -6], 0, 1.6, INK);
      }
      blob(ctx, fx + p.look, 8, 2.8, 2, mix(c.skin, '#d0604c', 0.32));
      if (c.freckles) for (const s of side ? [1] : [-1, 1]) for (const [dx, dy] of [[-3, 9.5], [0.5, 11.5], [3.5, 9]]) blob(ctx, fx + s * 18 + dx, dy, 0.9, 0.9, mix(c.skin, '#a04a30', 0.5));
    }
    mouth(ctx, fx + p.look, c.beard || c.moustache ? 20 : 15, p.talk, time);
    if (c.moustache) for (const s of [-1, 1]) blob(ctx, fx + s * 7, 12 + p.talk * Math.sin(time * 17), 9, 4.5, c.hair, s * 0.28);
    if (c.glasses) {
      ctx.strokeStyle = '#a86a34';
      ctx.lineWidth = 2.6;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(fx + s * gap, 1, 10.5, 0, TAU);
        ctx.stroke();
      }
    }
    paintHair(ctx, c, side, lag, 'front');
    if (c.goggles) {
      limb(ctx, [-32, -16], [32, -16], 0.08, 6, '#8a5236');
      for (const s of [-1, 1]) {
        blob(ctx, fx * 0.7 + s * 12, -19, 10, 9, '#8a5236');
        blob(ctx, fx * 0.7 + s * 12, -19, 7, 6.5, '#7fe4f5');
        blob(ctx, fx * 0.7 + s * 12 - 2, -21, 2.4, 2, '#ffffff');
      }
    }
  }
  paintHat(ctx, c, side, back);
  if (c.crown) {
    ['#ff7fae', '#fff3c0', '#ffc94d', '#fff3c0', '#ff7fae'].forEach((color, i) => blob(ctx, (i - 2) * 13, -23 - (2 - Math.abs(i - 2)) * 3, 6, 6, color));
  }
  if (c.sprout) {
    // Springy seedling on top of the head
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(lag * 0.045 + Math.sin(time * 2.1) * 0.08);
    limb(ctx, [0, 4], [0, -13], 0.12, 3.6, '#5fae3c');
    const flap = Math.sin(time * 4.2) * 0.1 + Math.abs(lag) * 0.03 + Math.sin(p.beat * Math.PI) * p.skip * 0.3; // leaves bounce with each skip
    blob(ctx, -10, -17, 11, 5.6, '#86d24a', 0.42 + flap);
    blob(ctx, 10, -18, 11, 5.6, '#a4e35c', -0.42 - flap);
    ctx.restore();
  }
}

/**
 * Paints one cartoon person for the given pose. When skipping, `skip` is how strongly (0 to 1), `lead` the leg
 * being hopped on (-1 or 1) and `beat` how far through that leg's turn (0 to 1); the other knee swings up and forward,
 * and `flair` throws the arms up with it.
 * `stretch` squashes (< 0) or stretches (> 0) the body.
 */
export function paintPerson(ctx, key, pose) {
  const c = CAST[key] || CAST.sprouty;
  const p = { ...REST, ...pose };
  const side = p.facing === 'side';
  const back = p.facing === 'up';
  const w = c.wide || 1;
  const s = Math.sin(p.phase);
  const act = p.action ? actionPose(p.action, p.progress) : null;
  // Runs on smoothly from one leg's turn into the other's
  const skipStride = p.lead * Math.cos(p.beat * Math.PI) * p.skip;
  const knee = Math.sin(p.beat * Math.PI) * p.skip;

  // Breathing at rest; bounce, squash and stretch on every step
  const breath = Math.sin(p.time * 2.7) * 0.018 * (1 - p.speed);
  const bounce = Math.abs(Math.cos(p.phase)) * p.speed;
  const hover = c.floats ? 11 + Math.sin(p.time * 2.2) * 5 : 0;
  const squash = breath + (bounce - 0.5) * 0.09 * p.speed + (act?.squash || 0) + p.stretch;
  const lag = c.floats ? Math.sin(p.time * 2) * 3 : -Math.sin(p.phase * (side ? 2 : 1) - 0.9) * 4 * p.speed - (side ? p.speed * 4 : 0) + Math.sin(p.time * 1.7) - (side ? p.skip * 3 : 0) + (side ? 0 : p.lead * knee * 3);
  const lean = (side ? 0.07 * p.skip : p.lead * knee * 0.07) + (side ? 0.11 : 0) * p.speed + (act?.lean || 0) + (side ? 0 : s * 0.05 * p.speed);

  ctx.save();
  ctx.translate(0, -hover);

  // Legs stay planted while the body moves above them
  const hipY = -26 - bounce * 5 + (act?.squash || 0) * -40 - p.stretch * 34;
  const legs = [-1, 1].map((n) => {
    const lift = Math.max(0, Math.cos(p.phase) * n) * 11 * p.speed;
    const stride = side ? s * n * 15 * p.speed + n * skipStride * 14 : 0;
    const raised = n === p.lead ? 0 : knee;
    return { n, raised, hip: [n * (side ? 4 : 8.5 * w), hipY], foot: [n * (side ? 5 : 10 * w) + stride, -5 - lift - raised * 19] };
  });
  for (const { n, hip, foot, raised } of legs) {
    limb(ctx, hip, foot, side ? -0.1 * p.speed - raised * 0.6 : -n * raised * 0.35, 12, mix(c.skirt ? c.skin : c.bottom, '#4a2c6c', n < 0 && side ? 0.24 : 0.08));
    const toe = foot[0] + (side ? 4 : 0);
    blob(ctx, toe, foot[1] + 2, 11.4, 5.4, mix(c.shoes, '#3a2050', 0.5), side ? -foot[1] * 0.008 : 0);
    blob(ctx, toe, foot[1], 11, 6.5, volume(ctx, foot[0], foot[1], 12, c.shoes), side ? -foot[1] * 0.008 : 0);
    if (!back && c.shoes !== c.skin) for (const y of [-4, -1]) limb(ctx, [toe - 3, foot[1] + y], [toe + 3, foot[1] + y - 1], 0, 1.3, mix(c.shoes, c.shoes === '#fff0d4' ? '#c0705c' : '#ffffff', 0.55));
    if (!c.skirt) limb(ctx, [foot[0] - 5, foot[1] - 6], [foot[0] + 5, foot[1] - 6], 0, 3, mix(c.bottom, '#ffffff', 0.22));
  }

  ctx.translate(0, -bounce * 6 - p.stretch * 26);
  ctx.translate(0, -22);
  ctx.rotate(lean);
  ctx.scale(1 - squash * 0.8, 1 + squash);
  ctx.translate(0, 22);

  if (c.wings) {
    const flap = Math.sin(p.time * 15) * 0.32;
    for (const n of side ? [-1] : [-1, 1]) {
      blob(ctx, n * 32, -66, 28, 14, 'rgba(180,245,255,0.75)', -n * (0.7 + flap));
      blob(ctx, n * 27, -40, 19, 10, 'rgba(214,190,255,0.75)', n * (0.4 + flap));
    }
  }

  // Shoulders to hands: arms counter-swing the legs
  const shoulder = (n) => [n * (side ? 5 : 17 * w), -53];
  const hands = [-1, 1].map((n) => {
    if (side) return [-n * s * 19 * p.speed + n * 3 + 2 - n * skipStride * 20, -30 - Math.abs(s) * 4 * p.speed - Math.abs(skipStride) * 5 - knee * (3 + p.flair * 22)];
    return [n * (25 * w + Math.sin(p.time * 2.7) * 1.2 + knee * (5 + p.flair * 9)), -30 + n * s * 7 * p.speed + n * skipStride * 9 - knee * (4 + p.flair * 26)];
  });
  if (act) {
    hands[1] = act.near;
    if (act.far) hands[0] = act.far;
  } else if (p.wave > 0) {
    hands[1] = [hands[1][0] + (45 - hands[1][0]) * p.wave + Math.sin(p.time * 13) * 7 * p.wave, hands[1][1] - 50 * p.wave];
  } else if (p.talk > 0) {
    hands[1] = [hands[1][0] + 4, hands[1][1] - 14 * p.talk - Math.sin(p.time * 5) * 6];
  }
  const arm = (i) => {
    const n = i * 2 - 1;
    const sleeve = c.cloak || c.top;
    limb(ctx, shoulder(n), hands[i], (side ? 0.18 : -n * 0.2) * (hands[i][1] < -53 ? -1 : 1), 10.5, mix(sleeve, '#5a3a80', side && !i ? 0.24 : 0.1));
    const [hx, hy] = hands[i];
    const [sx, sy] = shoulder(n);
    const reach = Math.hypot(hx - sx, hy - sy) || 1;
    const [ux, uy] = [(sx - hx) / reach, (sy - hy) / reach];
    blob(ctx, hx, hy, 6.6, 6.6, c.skin);
    limb(ctx, [hx + ux * 7 - uy * 4.6, hy + uy * 7 + ux * 4.6], [hx + ux * 7 + uy * 4.6, hy + uy * 7 - ux * 4.6], 0, 3.4, mix(sleeve, '#ffffff', 0.4)); // cuff
    limb(ctx, [hx - 1.5, hy + 1.5], [hx - 1.5, hy + 5], 0, 1.1, mix(c.skin, '#b0504c', 0.4));
    limb(ctx, [hx + 1.6, hy + 1.5], [hx + 1.6, hy + 5], 0, 1.1, mix(c.skin, '#b0504c', 0.4));
  };
  if (side) arm(0);

  // Body: a soft pear shape
  const trunk = (color, hem, spread, decorate) => {
    ctx.fillStyle = volume(ctx, 0, -44, 34, color);
    ctx.beginPath();
    ctx.moveTo(-15 * w, -61);
    ctx.quadraticCurveTo(-22 * w, -40, -spread * w + lag * 0.3, hem);
    ctx.quadraticCurveTo(lag * 0.3, hem + 7, spread * w + lag * 0.3, hem);
    ctx.quadraticCurveTo(22 * w, -40, 15 * w, -61);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    decorate?.();
    // Folds and a stitched hem
    ctx.strokeStyle = alpha(mix(color, '#3a2050', 0.6), 0.32);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const k of [-0.62, -0.2, 0.3, 0.68]) { ctx.moveTo(k * spread * 0.8, hem - 15); ctx.quadraticCurveTo(k * spread * 0.85 + lag * 0.2, hem - 6, k * spread * 1.05 + lag * 0.3, hem + 5); }
    ctx.stroke();
    ctx.strokeStyle = alpha(mix(color, '#ffffff', 0.65), 0.7);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 2.6]);
    ctx.beginPath();
    ctx.moveTo(-spread * w + lag * 0.3, hem - 3);
    ctx.quadraticCurveTo(lag * 0.3, hem + 3.5, spread * w + lag * 0.3, hem - 3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };
  trunk(c.top, -23, 19, () => paintPattern(ctx, c));
  if (!back && !c.cloak) for (const n of [-1, 1]) blob(ctx, n * 6 + (side ? 4 : 0), -58, 7, 3.6, mix(c.top, '#ffffff', 0.5), n * 0.5); // collar
  if (c.vest) for (const n of side ? [-1] : [-1, 1]) blob(ctx, n * 12 * w, -41, 8 * w, 19, c.vest, n * 0.08), blob(ctx, n * 7 * w, -42, 1.5, 1.5, '#ffd86b'), blob(ctx, n * 7 * w, -34, 1.5, 1.5, '#ffd86b'), limb(ctx, [n * 14 * w - 3, -34], [n * 14 * w + 3, -34], 0, 1.8, mix(c.vest, '#ffffff', 0.4));
  if (c.skirt) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -40, 120, 60);
    ctx.clip();
    trunk(c.bottom, -13, 29);
    ctx.restore();
  } else {
    blob(ctx, 0, -25, 19 * w, 8, c.bottom);
    if (!c.overalls && !c.cloak) {
      limb(ctx, [-18 * w, -28], [18 * w, -28], 0.08, 4, mix(c.bottom, '#4a2430', 0.55));
      if (!back) blob(ctx, side ? 6 : 0, -26, 3.2, 2.8, '#ffd86b');
    }
  }
  if (c.overalls) {
    ctx.fillStyle = c.bottom;
    ctx.beginPath();
    ctx.roundRect(-13 + (side ? 4 : 0), -48, 26, 26, 5);
    ctx.fill();
    if (!back) {
      ctx.fillStyle = mix(c.bottom, '#3a2050', 0.18);
      ctx.beginPath();
      ctx.roundRect(-7 + (side ? 4 : 0), -40, 14, 11, 3);
      ctx.fill();
      ctx.strokeStyle = alpha('#ffe9b0', 0.75);
      ctx.lineWidth = 1.1;
      ctx.setLineDash([2.4, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const n of [-1, 1]) {
      limb(ctx, [n * 11, -46], [n * 12, -60], 0, 4.5, c.bottom);
      if (!back) blob(ctx, n * 10, -45, 2.3, 2.3, '#ffd052');
    }
  }
  if (c.apron && !back) {
    ctx.fillStyle = c.apron;
    ctx.beginPath();
    ctx.roundRect(-11 + (side ? 6 : 0), -38, 22, 23, 6);
    ctx.fill();
    ctx.strokeStyle = alpha('#b0623a', 0.5);
    ctx.lineWidth = 1.1;
    ctx.setLineDash([2.4, 2]);
    ctx.stroke();
    ctx.setLineDash([]);
    limb(ctx, [-5 + (side ? 6 : 0), -28], [5 + (side ? 6 : 0), -28], 0.25, 1.6, '#c98a5c');
    blob(ctx, side ? 6 : 0, -21, 2.4, 2.4, '#ef7f78');
  }
  if (c.cloak) {
    trunk(c.cloak, c.mask ? -4 : -14, 30, () => {
      for (let i = 0; i < 13; i++) {
        const [x, y] = [-26 + ((i * 17) % 53), -52 + ((i * 11) % 41)];
        if (c.leafy) blob(ctx, x, y, 4.4, 2, alpha(c.leafy, 0.6), i);
        if (c.stars) { blob(ctx, x, y, 2.6, 0.7, c.stars); blob(ctx, x, y, 0.7, 2.6, c.stars); }
      }
    });
    if (c.trim) limb(ctx, [-13, -58], [13, -58], -0.12, 4.5, c.trim);
  }
  if (c.strap) {
    limb(ctx, [-13, -57], [15, -28], 0, 5, c.strap);
    ctx.fillStyle = mix(c.strap, '#4a2c6c', 0.15);
    ctx.beginPath();
    ctx.roundRect(8, -32 + Math.abs(s) * 2 * p.speed, 15, 13, 4);
    ctx.fill();
  }
  if (c.flower && !back) {
    for (let i = 0; i < 5; i++) blob(ctx, -8 + Math.cos((i / 5) * TAU) * 4, -45 + Math.sin((i / 5) * TAU) * 4, 3, 3, '#ffffff');
    blob(ctx, -8, -45, 2.6, 2.6, '#ffc93c');
  }

  if (back && !act) [0, 1].forEach(arm);

  // Head follows the body a beat late
  ctx.save();
  ctx.translate(lag * -0.25 + (side ? 2 : 0), -87 - Math.cos(p.phase * 2 - 0.9) * 2 * p.speed);
  ctx.rotate(Math.sin(p.time * 1.3) * 0.025 * (1 - p.speed) + p.talk * Math.sin(p.time * 4.1) * 0.06 - lean * 0.5);
  paintHead(ctx, c, p, lag);
  ctx.restore();

  if (act?.tool) paintTool(ctx, act.tool, hands[1], act.angle, p.progress);
  if (!back || act) (side ? [1] : [0, 1]).forEach(arm);
  ctx.restore();
}

function whiskers(ctx, x, y, reach) {
  for (const n of [-1, 1]) for (const k of [-1, 1]) limb(ctx, [x + n * 5, y + k], [x + n * reach, y + k * 3.4], 0.08 * n * k, 0.9, 'rgba(90,60,80,0.55)');
}

// --- Animals --------------------------------------------------------------

const ANIMALS = {
  animal_rabbit(ctx, p, flop) {
    const fur = '#fff4ea';
    blob(ctx, -21, -20, 9, 9, '#ffffff');
    blob(ctx, 0, -20, 23, 20, volume(ctx, 0, -22, 24, fur));
    ticks(ctx, 0, -19, 20, 16, 'rgba(176,136,160,0.5)', 26, 4.5);
    for (const x of [8, 12, 16]) limb(ctx, [x, -5], [x, -2], 0, 1.1, 'rgba(150,104,130,0.7)');
    blob(ctx, -9, -4, 13, 6, fur);
    blob(ctx, 12, -4, 8, 5, fur);
    for (const [x, a] of [[2, -0.18], [15, 0.14]]) {
      ctx.save();
      ctx.translate(x, -58);
      ctx.rotate(a - flop * 0.7 + Math.sin(p.time * 2 + x) * 0.05);
      blob(ctx, 0, -20, 7.5, 23, fur);
      blob(ctx, 0.5, -19, 3.8, 17, '#ff9fb4');
      ctx.restore();
    }
    blob(ctx, 9, -46, 23, 20, volume(ctx, 8, -48, 24, fur));
    ticks(ctx, 4, -58, 15, 6, 'rgba(176,136,160,0.45)', 10, 4);
    eyes(ctx, [[5, -48], [22, -48]], p.blink, 0, 0.95);
    whiskers(ctx, 15, -39, 14);
    for (const x of [-2, 27]) blob(ctx, x, -39, 4, 2.8, 'rgba(255,96,120,0.45)');
    blob(ctx, 15, -41 + Math.sin(p.time * 11) * 0.7, 3, 2.2, '#ff7a94');
    mouth(ctx, 15, -35, p.talk, p.time, 3.4);
  },
  animal_bird(ctx, p, flop) {
    for (const x of [-4, 7]) limb(ctx, [x, -14], [x + 1, -2], 0, 3.4, '#ffa52e');
    limb(ctx, [-20, -30], [-40, -36 - flop * 8], 0, 12, '#2778d8');
    blob(ctx, 0, -32, 26, 23, volume(ctx, 0, -34, 28, '#45a5ff'));
    ticks(ctx, -4, -38, 20, 14, 'rgba(24,84,170,0.45)', 24, 5, 2.4);
    blob(ctx, 8, -25, 16, 14, '#d8f1ff');
    ticks(ctx, 8, -25, 12, 9, 'rgba(96,150,200,0.55)', 14, 3.6);
    ctx.fillStyle = '#ffb52e';
    ctx.beginPath();
    ctx.moveTo(24, -44);
    ctx.lineTo(40, -38 - p.talk * 3);
    ctx.lineTo(24, -33);
    ctx.fill();
    for (const [x, a] of [[-2, -0.4], [5, 0.1]]) limb(ctx, [2, -52], [x, -65], a, 4.5, '#2778d8');
    eyes(ctx, [[13, -42]], p.blink, 0, 1.15);
    blob(ctx, 10, -31, 4.5, 3, 'rgba(255,96,120,0.5)');
    ctx.save();
    ctx.translate(-4, -38);
    ctx.rotate(0.35 - flop * 1.7 - Math.max(0, Math.sin(p.time * 0.9) - 0.9) * Math.sin(p.time * 30) * 6);
    blob(ctx, -11, 4, 17, 10, '#2778d8', 0.15);
    for (const [y, l] of [[-1, 17], [4, 20], [9, 14]]) limb(ctx, [-3, y], [-6 - l, y + 3], 0.1, 1.7, '#7fc0ff');
    ctx.restore();
  },
  animal_squirrel(ctx, p, flop) {
    const wag = Math.sin(p.time * 5) * 0.1 - flop * 0.3;
    ctx.save();
    ctx.translate(-14, -8);
    ctx.rotate(wag);
    blob(ctx, -12, -26, 17, 28, volume(ctx, -12, -28, 28, '#ff8a2e'), -0.15);
    blob(ctx, -18, -52, 15, 14, '#ffae58');
    ticks(ctx, -14, -32, 14, 26, 'rgba(168,66,20,0.5)', 26, 8, -1.8);
    ticks(ctx, -18, -52, 11, 10, 'rgba(255,238,190,0.8)', 10, 6, -1.8);
    ctx.restore();
    blob(ctx, 2, -20, 18, 19, volume(ctx, 2, -22, 20, '#f4812a'));
    blob(ctx, 8, -17, 10, 13, '#ffe6bd');
    for (const x of [-5, 10]) blob(ctx, x, -3, 10, 5, '#c85c20');
    for (const x of [0, 20]) blob(ctx, x, -61, 5.5, 9, '#f4812a', x ? 0.25 : -0.25);
    blob(ctx, 11, -45, 21, 18, volume(ctx, 10, -47, 22, '#ff9238'));
    ticks(ctx, 5, -52, 14, 9, 'rgba(168,66,20,0.45)', 14, 4.5);
    for (const [x, a] of [[0, -0.25], [20, 0.25]]) blob(ctx, x, -60, 2.8, 5.6, '#ffc59a', a);
    blob(ctx, 19, -38, 11, 8, '#ffe6bd');
    whiskers(ctx, 21, -38, 11);
    eyes(ctx, [[8, -47], [23, -47]], p.blink, 0, 0.9);
    blob(ctx, 21, -41, 2.6, 2, INK);
    mouth(ctx, 20, -36, p.talk, p.time, 3);
    const nibble = Math.sin(p.time * 14) * 1.2 * (1 - p.speed);
    blob(ctx, 19, -24 + nibble, 6, 6.5, '#a8602c');
    blob(ctx, 19, -28 + nibble, 6.8, 3.4, '#70402c');
    limb(ctx, [6, -27], [16, -22 + nibble], 0.2, 6, '#e06c20');
  },
  animal_fox(ctx, p, flop) {
    ctx.save();
    ctx.translate(-18, -18);
    ctx.rotate(Math.sin(p.time * 3.4) * 0.2 - flop * 0.4);
    blob(ctx, -17, -10, 24, 12, volume(ctx, -15, -12, 24, '#ff7a2a'), 0.55);
    blob(ctx, -32, -19, 10, 8, '#fff4e2', 0.55);
    ctx.restore();
    const step = Math.sin(p.phase) * 8 * p.speed;
    for (const [x, k] of [[-12, 1], [-5, -1], [9, -1], [15, 1]]) limb(ctx, [x, -14], [x + step * k, -3], 0, 7.5, k > 0 ? '#5c2f3c' : '#7a3c40');
    blob(ctx, 0, -21, 23, 14, volume(ctx, 0, -24, 22, '#ff7a2a'));
    ticks(ctx, -4, -23, 17, 9, 'rgba(158,56,20,0.45)', 20, 5, 2.6);
    blob(ctx, 14, -19, 9, 11, '#fff4e2');
    ticks(ctx, 14, -19, 6, 8, 'rgba(206,150,120,0.6)', 9, 4);
    ctx.fillStyle = '#ff7a2a';
    for (const x of [5, 25]) {
      ctx.beginPath();
      ctx.moveTo(x - 8, -53);
      ctx.lineTo(x + (x > 10 ? 4 : -4), -75 + Math.sin(p.time * 2.3 + x) * 1.5);
      ctx.lineTo(x + 8, -53);
      ctx.fill();
    }
    for (const x of [5, 25]) blob(ctx, x + (x > 10 ? 1.5 : -1.5), -60, 3.4, 7, '#5c2f3c', x > 10 ? 0.2 : -0.2);
    blob(ctx, 15, -44, 23, 18, volume(ctx, 14, -47, 24, '#ff8838'));
    ticks(ctx, 12, -52, 16, 8, 'rgba(158,56,20,0.45)', 15, 4.5);
    blob(ctx, 24, -36, 14, 9, '#fff4e2');
    whiskers(ctx, 30, -37, 11);
    eyes(ctx, [[10, -46], [26, -46]], p.blink, 0, 0.95);
    blob(ctx, 34, -40, 3.8, 3, INK);
    mouth(ctx, 27, -35, p.talk, p.time, 3.6);
  },
  animal_owl(ctx, p, flop) {
    const body = '#b56e3c';
    for (const x of [-9, 9]) blob(ctx, x, -3, 8, 4.5, '#ffb52e');
    blob(ctx, 0, -28, 25, 27, volume(ctx, 0, -32, 28, body));
    ticks(ctx, 0, -28, 22, 24, 'rgba(92,44,36,0.5)', 34, 5);
    blob(ctx, 0, -21, 16, 18, '#ffe2ac');
    ctx.strokeStyle = '#d99c58';
    ctx.lineWidth = 2.4;
    for (const [x, y] of [[-6, -27], [6, -27], [0, -19], [-6, -12], [6, -12]]) {
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
    const flap = flop + Math.max(0, Math.sin(p.time * 0.8) - 0.88) * Math.abs(Math.sin(p.time * 14)) * 7;
    for (const n of [-1, 1]) {
      ctx.save();
      ctx.translate(n * 21, -40);
      ctx.rotate(-n * flap);
      blob(ctx, n * 3, 14, 8, 18, '#8a4c34', -n * 0.12);
      for (const y of [8, 15, 22]) limb(ctx, [n * 3 - 5, y], [n * 3 + 5, y], 0.45, 1.6, '#d99c58');
      ctx.restore();
    }
    // Curious head tilt
    ctx.save();
    ctx.translate(0, -52);
    ctx.rotate(Math.sin(p.time * 0.9) ** 3 * 0.4);
    for (const n of [-1, 1]) blob(ctx, n * 20, -18, 6, 12, body, n * 0.6);
    blob(ctx, 0, 0, 28, 22, volume(ctx, 0, -3, 28, body));
    ticks(ctx, 0, -12, 20, 8, 'rgba(92,44,36,0.5)', 16, 4.5);
    for (const n of [-1, 1]) {
      blob(ctx, n * 11.5, 0, 13, 13.5, '#fff6e2');
      for (let i = 0; i < 12; i++) { const a = i * 0.5236; limb(ctx, [n * 11.5 + Math.cos(a) * 9.4, Math.sin(a) * 9.8], [n * 11.5 + Math.cos(a) * 12, Math.sin(a) * 12.4], 0, 1.2, '#dfb887'); }
    }
    eyes(ctx, [[-11, 0], [11, 0]], p.blink, 0, 1.25);
    ctx.fillStyle = '#ffb52e';
    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 14 + p.talk * Math.sin(p.time * 15) * 3);
    ctx.fill();
    ctx.restore();
  },
  animal_turtle(ctx, p) {
    const crawl = Math.sin(p.phase);
    const skin = '#7fd05c';
    for (const [x, k] of [[-20, 1], [16, -1]]) limb(ctx, [x, -12], [x + crawl * 6 * k, -4], 0, 12, '#5fb04c');
    limb(ctx, [-30, -13], [-40, -10 + crawl * 2], 0, 6, skin);
    const nod = Math.sin(p.time * 1.6) * 2.5;
    limb(ctx, [18, -18], [35, -32 + nod], 0.15, 14, skin);
    ctx.fillStyle = volume(ctx, -4, -28, 34, '#2fa38c');
    ctx.beginPath();
    ctx.moveTo(-35, -13);
    ctx.bezierCurveTo(-34, -60, 26, -60, 28, -13);
    ctx.closePath();
    ctx.fill();
    for (const [x, y, r] of [[-4, -36, 9], [-21, -25, 7], [13, -25, 7]]) {
      blob(ctx, x, y, r + 1.6, r * 0.85 + 1.6, '#1f7a70');
      blob(ctx, x, y, r, r * 0.85, '#62d0a8');
      blob(ctx, x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.36, '#a5efc8');
    }
    limb(ctx, [-33, -13], [27, -13], 0, 7, '#ffe09a');
    for (let x = -28; x < 26; x += 9) limb(ctx, [x, -15.5], [x + 1.5, -10.5], 0, 1.4, '#c99550');
    blob(ctx, 40, -39 + nod, 17, 15, volume(ctx, 39, -41, 18, skin));
    eyes(ctx, [[37, -42 + nod], [49, -42 + nod]], p.blink, 0, 0.85);
    blob(ctx, 34, -34 + nod, 3.6, 2.5, 'rgba(255,96,104,0.45)');
    mouth(ctx, 44, -33 + nod, p.talk, p.time, 4);
  }
};

/** Paints an animal; `stretch` squashes (< 0) or stretches (> 0) it, `flop` drives ears, wings and tails. */
export function paintAnimal(ctx, key, pose) {
  const p = { ...REST, flop: 0, ...pose };
  const breathe = Math.sin(p.time * 3) * 0.02;
  ctx.save();
  ctx.scale(1 - (p.stretch + breathe) * 0.8, 1 + p.stretch + breathe);
  ANIMALS[key](ctx, p, p.flop);
  ctx.restore();
}

export const paintCharacter = (ctx, key, pose) => (ANIMALS[key] ? paintAnimal : paintPerson)(ctx, key, pose);

const portraits = new Map();
/** Head-and-shoulders picture for dialogue boxes and map pins. */
export function getPortraitUrl(key) {
  if (!portraits.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 220;
    const ctx = canvas.getContext('2d');
    const animal = Boolean(ANIMALS[key]);
    const zoom = animal ? 2.2 : 1.85;
    ctx.setTransform(zoom, 0, 0, zoom, animal ? 100 : 110, animal ? 208 : 262);
    paintCharacter(ctx, key, REST);
    portraits.set(key, canvas.toDataURL());
  }
  return portraits.get(key);
}
