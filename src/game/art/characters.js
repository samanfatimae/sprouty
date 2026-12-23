import { mix } from './palette.js';

// Every painter draws with its feet at (0, 0), about 130 units tall, facing right in side view.

const INK = '#3b2c4a';
const TAU = Math.PI * 2;

const CAST = {
  sprouty: { skin: '#ffcfa3', hair: '#5a3550', style: 'bob', top: '#4f9be8', bottom: '#8a9a3e', shoes: '#fff0d4', strap: '#b0623a', flower: true, sprout: true },
  npc_farmer: { skin: '#f7bd92', hair: '#fff6e8', style: 'short', top: '#fff0d0', bottom: '#5fa03c', shoes: '#8a5236', overalls: true, beard: '#fffaf0', glasses: true, hat: 'straw', hatColor: '#ffce58', band: '#b0623a' },
  npc_gardener: { skin: '#ffcfa3', hair: '#ee7434', style: 'bun', top: '#fff2dc', bottom: '#66b84a', shoes: '#8a5236', skirt: true, apron: '#ffe6ac' },
  npc_merchant: { skin: '#f9bb93', hair: '#6b3a30', style: 'short', top: '#fff0d8', vest: '#b5603a', bottom: '#8c3f4c', shoes: '#5a3040', moustache: true, hat: 'beret', hatColor: '#ee4458', apron: '#fff4de', wide: 1.18 },
  npc_explorer: { skin: '#eeaa7c', hair: '#a4552e', style: 'curls', top: '#ffdf86', bottom: '#b8663c', shoes: '#7a4436', goggles: true, strap: '#8a5236' },
  npc_fisherman: { skin: '#f0ad84', hair: '#b9bccb', style: 'short', top: '#fff0d8', bottom: '#3c80d0', shoes: '#6b4038', overalls: true, beard: '#c3c6d4', hat: 'straw', hatColor: '#ffd760', band: '#3c80d0' },
  npc_forest_keeper: { skin: '#e8a878', hair: '#6b4030', style: 'short', top: '#4aa352', bottom: '#a87440', shoes: '#6b4030', cloak: '#3d8f4c', hat: 'straw', hatColor: '#c98c42', band: '#4aa352' },
  npc_fairy: { skin: '#ffd0ac', hair: '#96502f', style: 'long', top: '#a8e055', bottom: '#8fd048', shoes: '#ffd0ac', skirt: true, wings: true, crown: true, floats: true },
  npc_mysterious_guide: { skin: '#b97a4e', hair: '#7846c0', style: 'none', top: '#8650d0', bottom: '#4a3c70', shoes: '#3a2c50', cloak: '#7442bc', hat: 'hood', hatColor: '#8650d0', trim: '#ffd052' },
  npc_the_shadow: { skin: '#f2ead8', hair: '#33405c', style: 'none', top: '#3c4c6c', bottom: '#2f3a58', shoes: '#2a3048', cloak: '#35446a', mask: true, floats: true }
};

export const REST = { facing: 'down', time: 0, phase: 0, speed: 0, action: null, progress: 0, blink: 0, talk: 0, look: 0, wave: 0 };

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
    ctx.strokeStyle = c.band;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-26, -27);
    ctx.quadraticCurveTo(0, -19, 26, -27);
    ctx.stroke();
  } else if (c.hat === 'beret') {
    blob(ctx, 5, -30, 38, 15, volume(ctx, 5, -32, 36, c.hatColor), -0.1);
    limb(ctx, [5, -43], [9, -51], 0.2, 4, c.hatColor);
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
  if (!side && !back && !c.mask) for (const s of [-1, 1]) blob(ctx, s * 34, 4, 5, 7, mix(c.skin, '#d0604c', 0.12));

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
    eyes(ctx, [[fx - gap, 1], [fx + gap, 1]], p.blink, p.look * 2.4, 1.05);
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
    const flap = Math.sin(time * 4.2) * 0.1 + Math.abs(lag) * 0.03;
    blob(ctx, -10, -17, 11, 5.6, '#86d24a', 0.42 + flap);
    blob(ctx, 10, -18, 11, 5.6, '#a4e35c', -0.42 - flap);
    ctx.restore();
  }
}

/** Paints one cartoon person for the given pose. */
export function paintPerson(ctx, key, pose) {
  const c = CAST[key] || CAST.sprouty;
  const p = { ...REST, ...pose };
  const side = p.facing === 'side';
  const back = p.facing === 'up';
  const w = c.wide || 1;
  const s = Math.sin(p.phase);
  const act = p.action ? actionPose(p.action, p.progress) : null;

  // Breathing at rest; bounce, squash and stretch on every step
  const breath = Math.sin(p.time * 2.7) * 0.018 * (1 - p.speed);
  const bounce = Math.abs(Math.cos(p.phase)) * p.speed;
  const hover = c.floats ? 11 + Math.sin(p.time * 2.2) * 5 : 0;
  const squash = breath + (bounce - 0.5) * 0.09 * p.speed + (act?.squash || 0);
  const lag = c.floats ? Math.sin(p.time * 2) * 3 : -Math.sin(p.phase * (side ? 2 : 1) - 0.9) * 4 * p.speed - (side ? p.speed * 4 : 0) + Math.sin(p.time * 1.7);
  const lean = (side ? 0.11 : 0) * p.speed + (act?.lean || 0) + (side ? 0 : s * 0.05 * p.speed);

  ctx.save();
  ctx.translate(0, -hover);

  // Legs stay planted while the body moves above them
  const hipY = -26 - bounce * 5 + (act?.squash || 0) * -40;
  const legs = [-1, 1].map((n) => {
    const lift = Math.max(0, Math.cos(p.phase) * n) * 11 * p.speed;
    const stride = side ? s * n * 15 * p.speed : 0;
    return { n, hip: [n * (side ? 4 : 8.5 * w), hipY], foot: [n * (side ? 5 : 10 * w) + stride, -5 - lift] };
  });
  for (const { n, hip, foot } of legs) {
    limb(ctx, hip, foot, side ? -0.1 * p.speed : 0, 12, mix(c.skirt ? c.skin : c.bottom, '#4a2c6c', n < 0 && side ? 0.24 : 0.08));
    blob(ctx, foot[0] + (side ? 4 : 0), foot[1], 11, 6.5, volume(ctx, foot[0], foot[1], 12, c.shoes), side ? -foot[1] * 0.008 : 0);
  }

  ctx.translate(0, -bounce * 6);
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
    if (side) return [-n * s * 19 * p.speed + n * 3 + 2, -30 - Math.abs(s) * 4 * p.speed];
    return [n * (25 * w + Math.sin(p.time * 2.7) * 1.2), -30 + n * s * 7 * p.speed];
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
    blob(ctx, hands[i][0], hands[i][1], 6.6, 6.6, c.skin);
  };
  if (side) arm(0);

  // Body: a soft pear shape
  const trunk = (color, hem, spread) => {
    ctx.fillStyle = volume(ctx, 0, -44, 34, color);
    ctx.beginPath();
    ctx.moveTo(-15 * w, -61);
    ctx.quadraticCurveTo(-22 * w, -40, -spread * w + lag * 0.3, hem);
    ctx.quadraticCurveTo(lag * 0.3, hem + 7, spread * w + lag * 0.3, hem);
    ctx.quadraticCurveTo(22 * w, -40, 15 * w, -61);
    ctx.closePath();
    ctx.fill();
  };
  trunk(c.top, -23, 19);
  if (c.vest) for (const n of side ? [-1] : [-1, 1]) blob(ctx, n * 12 * w, -41, 8 * w, 19, c.vest, n * 0.08);
  if (c.skirt) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -40, 120, 60);
    ctx.clip();
    trunk(c.bottom, -13, 29);
    ctx.restore();
  } else {
    blob(ctx, 0, -25, 19 * w, 8, c.bottom);
  }
  if (c.overalls) {
    ctx.fillStyle = c.bottom;
    ctx.beginPath();
    ctx.roundRect(-13 + (side ? 4 : 0), -48, 26, 26, 5);
    ctx.fill();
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
  }
  if (c.cloak) {
    trunk(c.cloak, c.mask ? -4 : -14, 30);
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

// --- Animals --------------------------------------------------------------

const ANIMALS = {
  animal_rabbit(ctx, p, flop) {
    const fur = '#fff4ea';
    blob(ctx, -21, -20, 9, 9, '#ffffff');
    blob(ctx, 0, -20, 23, 20, volume(ctx, 0, -22, 24, fur));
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
    eyes(ctx, [[5, -48], [22, -48]], p.blink, 0, 0.95);
    for (const x of [-2, 27]) blob(ctx, x, -39, 4, 2.8, 'rgba(255,96,120,0.45)');
    blob(ctx, 15, -41 + Math.sin(p.time * 11) * 0.7, 3, 2.2, '#ff7a94');
    mouth(ctx, 15, -35, p.talk, p.time, 3.4);
  },
  animal_bird(ctx, p, flop) {
    for (const x of [-4, 7]) limb(ctx, [x, -14], [x + 1, -2], 0, 3.4, '#ffa52e');
    limb(ctx, [-20, -30], [-40, -36 - flop * 8], 0, 12, '#2778d8');
    blob(ctx, 0, -32, 26, 23, volume(ctx, 0, -34, 28, '#45a5ff'));
    blob(ctx, 8, -25, 16, 14, '#d8f1ff');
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
    ctx.restore();
  },
  animal_squirrel(ctx, p, flop) {
    const wag = Math.sin(p.time * 5) * 0.1 - flop * 0.3;
    ctx.save();
    ctx.translate(-14, -8);
    ctx.rotate(wag);
    blob(ctx, -12, -26, 17, 28, volume(ctx, -12, -28, 28, '#ff8a2e'), -0.15);
    blob(ctx, -18, -52, 15, 14, '#ffae58');
    ctx.restore();
    blob(ctx, 2, -20, 18, 19, volume(ctx, 2, -22, 20, '#f4812a'));
    blob(ctx, 8, -17, 10, 13, '#ffe6bd');
    for (const x of [-5, 10]) blob(ctx, x, -3, 10, 5, '#c85c20');
    for (const x of [0, 20]) blob(ctx, x, -61, 5.5, 9, '#f4812a', x ? 0.25 : -0.25);
    blob(ctx, 11, -45, 21, 18, volume(ctx, 10, -47, 22, '#ff9238'));
    blob(ctx, 19, -38, 11, 8, '#ffe6bd');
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
    blob(ctx, 14, -19, 9, 11, '#fff4e2');
    ctx.fillStyle = '#ff7a2a';
    for (const x of [5, 25]) {
      ctx.beginPath();
      ctx.moveTo(x - 8, -53);
      ctx.lineTo(x + (x > 10 ? 4 : -4), -75 + Math.sin(p.time * 2.3 + x) * 1.5);
      ctx.lineTo(x + 8, -53);
      ctx.fill();
    }
    blob(ctx, 15, -44, 23, 18, volume(ctx, 14, -47, 24, '#ff8838'));
    blob(ctx, 24, -36, 14, 9, '#fff4e2');
    eyes(ctx, [[10, -46], [26, -46]], p.blink, 0, 0.95);
    blob(ctx, 34, -40, 3.8, 3, INK);
    mouth(ctx, 27, -35, p.talk, p.time, 3.6);
  },
  animal_owl(ctx, p, flop) {
    const body = '#b56e3c';
    for (const x of [-9, 9]) blob(ctx, x, -3, 8, 4.5, '#ffb52e');
    blob(ctx, 0, -28, 25, 27, volume(ctx, 0, -32, 28, body));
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
      ctx.restore();
    }
    // Curious head tilt
    ctx.save();
    ctx.translate(0, -52);
    ctx.rotate(Math.sin(p.time * 0.9) ** 3 * 0.4);
    for (const n of [-1, 1]) blob(ctx, n * 20, -18, 6, 12, body, n * 0.6);
    blob(ctx, 0, 0, 28, 22, volume(ctx, 0, -3, 28, body));
    for (const n of [-1, 1]) blob(ctx, n * 11.5, 0, 13, 13.5, '#fff6e2');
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
    for (const [x, y, r] of [[-4, -36, 9], [-21, -25, 7], [13, -25, 7]]) blob(ctx, x, y, r, r * 0.85, '#62d0a8');
    limb(ctx, [-33, -13], [27, -13], 0, 7, '#ffe09a');
    blob(ctx, 40, -39 + nod, 17, 15, volume(ctx, 39, -41, 18, skin));
    eyes(ctx, [[37, -42 + nod], [49, -42 + nod]], p.blink, 0, 0.85);
    blob(ctx, 34, -34 + nod, 3.6, 2.5, 'rgba(255,96,104,0.45)');
    mouth(ctx, 44, -33 + nod, p.talk, p.time, 4);
  }
};

/** Paints an animal; `stretch` squashes (< 0) or stretches (> 0) it, `flop` drives ears, wings and tails. */
export function paintAnimal(ctx, key, pose) {
  const p = { ...REST, stretch: 0, flop: 0, ...pose };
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
