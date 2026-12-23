import { THEMES, mix } from './palette.js';
import {
  createRng, createCanvas, paintTree, paintClump, paintCottage, paintCliffs, paintTop, paintScrub, paintBoat,
  paintSeaRock, rockPolygon, tracePolygon, paintDiorama
} from './landscape.js';

function paintPine(ctx, x, y, size, [light, dark], snow) {
  ctx.fillStyle = '#6b5862';
  ctx.fillRect(x - 5, y - 26, 10, 26);
  for (let i = 0; i < 4; i++) {
    const w = size * (0.3 - i * 0.055);
    const base = y - 20 - i * size * 0.2;
    const tip = base - size * 0.36;
    for (const [side, color] of [[-1, snow ? mix(light, '#ffffff', 0.7) : light], [1, snow ? mix(dark, '#e4e9f2', 0.45) : dark]]) {
      ctx.fillStyle = color;
      tracePolygon(ctx, [[x, tip], [x + side * w, base], [x + side * w * 0.4, base + 7], [x, base + 10]]);
      ctx.fill();
    }
  }
}

function paintRock(ctx, x, y, r, theme, rng, mossy) {
  const points = rockPolygon(rng, x, y - r * 0.62, r, r * 0.32, 8);
  paintCliffs(ctx, points, r * 0.42, theme, rng);
  paintTop(ctx, points, mossy ? theme : { top: '#e6cfd4', topLight: '#f8e6e2' });
  if (mossy) paintScrub(ctx, x - r * 0.3, y - r * 0.55, r * 0.3, theme.scrub, rng);
}

const { farmland, autumn_forest: autumn, enchanted_forest: enchanted, mountain_valley: mountain } = THEMES;

// Scenery drawn in code in place of the outlined SVG versions
const PAINTERS = {
  obj_tree_round: [260, 250, (c, r) => paintTree(c, 130, 240, 230, farmland.foliage, r)],
  obj_autumn_tree: [260, 250, (c, r) => paintTree(c, 130, 240, 230, autumn.foliage, r)],
  obj_magic_tree: [260, 250, (c, r) => paintTree(c, 130, 240, 230, enchanted.foliage, r)],
  obj_pine_tree: [200, 280, (c) => paintPine(c, 100, 272, 265, mountain.foliage, false)],
  obj_pine_tree_snow: [200, 280, (c) => paintPine(c, 100, 272, 265, mountain.foliage, true)],
  obj_bush: [200, 100, (c) => paintClump(c, [[60, 66, 27], [140, 66, 27], [100, 52, 36], [82, 74, 22], [118, 74, 22]], farmland.foliage)],
  obj_barn: [260, 230, (c) => paintCottage(c, 158, 222, 150, farmland.roof)],
  obj_cabin: [260, 210, (c) => paintCottage(c, 155, 202, 132, autumn.roof)],
  obj_rock_large: [220, 130, (c, r) => paintRock(c, 110, 100, 92, farmland, r, false)],
  obj_rock_mossy: [180, 110, (c, r) => paintRock(c, 90, 84, 74, farmland, r, true)],
  obj_rock_small: [140, 90, (c, r) => paintRock(c, 70, 66, 50, farmland, r, false)]
};

export function createObjectTextures(textures) {
  const add = (key, width, height, paint) => {
    if (textures.exists(key)) return;
    const canvas = createCanvas(width, height);
    paint(canvas.getContext('2d'), createRng(key), canvas);
    textures.addCanvas(key, canvas);
  };
  for (const [key, [width, height, paint]] of Object.entries(PAINTERS)) add(key, width, height, paint);
  for (const [id, theme] of Object.entries(THEMES)) {
    add(`${id}_full`, 1280, 720, (c, r, canvas) => paintDiorama(canvas, id));
    add(`${id}_boat`, 620, 150, (c, r) => paintBoat(c, 495, 95, 130, theme, r));
    add(`${id}_sea_rock`, 150, 130, (c, r) => paintSeaRock(c, 75, 65, 42, theme, r));
    add(`${id}_mist`, 480, 270, (c) => {
      // Fog closing in around the edges of the view
      c.scale(480, 270);
      const g = c.createRadialGradient(0.5, 0.5, 0.4, 0.5, 0.5, 0.8);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, mix(theme.seaMist, '#ffffff', 0.12));
      c.fillStyle = g;
      c.fillRect(0, 0, 1, 1);
    });
  }
}
