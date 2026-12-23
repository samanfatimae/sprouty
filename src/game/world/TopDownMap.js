import Phaser from '../phaser.js';
import { WORLD_WIDTH, WORLD_HEIGHT, SEA_MARGIN, PLAY_BOUNDS, DEPTH, getTrailY } from '../config.js';
import { SHADE, alpha, getTheme, mix } from '../art/palette.js';
import {
  createCanvas, createRng, paintCliffs, paintCottage, paintScrub, paintSea, paintShore, paintTop,
  paintTree, rockPolygon, tracePolygon
} from '../art/landscape.js';

const GROUND_KEY = 'topdown_ground';

// Props Sprouty can walk over or through
const WALKABLE_PROPS = new Set([
  'obj_flower_patch', 'obj_fallen_leaves', 'obj_starfish', 'obj_reeds', 'obj_glow_plant', 'obj_grass_tuft'
]);
const FLAT_PROPS = new Set(['obj_fallen_leaves', 'obj_starfish']);
const BUILDINGS = new Set(['obj_barn', 'obj_cabin', 'obj_windmill', 'obj_shop_stall', 'obj_cave_entrance']);

const RIVER_HALF = 78;
const BRIDGE_HALF_HEIGHT = 66;
const TERRACE = { halfW: 180, top: 130, bottom: 110, cliff: 56, stairHalf: 55 };

const GROUND_SCALE = 0.8; // keeps the painted map under the 4096px texture limit of phones
const CLIFF = 105; // drop from the island's top to the sea
const COAST_CLEARANCE = 150;
const CELL = 24; // coastline collider grid
const MESA_KEY = 'topdown_mesa';

const boundsCache = new Map();

// Most supplied SVGs have empty margins (or art shifted off-centre), so find the drawn area
function getArtBounds(scene, key) {
  if (boundsCache.has(key)) return boundsCache.get(key);
  const img = scene.textures.get(key).getSourceImage();
  const { width, height } = img;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, width, height);
  let left = width;
  let right = 0;
  let top = height;
  let bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 100) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  const bounds = {
    width: right - left,
    height: bottom - top,
    originX: (left + right) / 2 / width,
    originY: bottom / height
  };
  boundsCache.set(key, bounds);
  return bounds;
}

const insidePolygon = (points, x, y) => {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

/** Shapes and paints a world's island, and owns every solid collider in it. */
export class TopDownMap {
  constructor(scene, world, missions) {
    this.scene = scene;
    this.world = world;
    this.missions = missions;
    this.theme = getTheme(world.id);
    this.solids = scene.physics.add.staticGroup();
    this.rng = new Phaser.Math.RandomDataGenerator([world.id]); // same scenery on every visit
    this.art = createRng(world.id);
    this.bridges = world.landforms.filter((l) => l.type === 'bridge').sort((a, b) => a.x - b.x);
    this.terraces = world.landforms.filter((l) => l.type === 'terrace');
    this.mesas = [];
    // [x, y, clearance]; tall scenery needs room below things it could hide
    this.taken = [
      ...world.props.map((p) => [p.x, p.y, 210]),
      ...world.npcs.map((p) => [p.x, p.y, 190]),
      ...world.animals.map((p) => [p.x, p.y, 190]),
      ...world.waterSources.map((p) => [p.x, p.y, 280]),
      ...world.collectibles.map((p) => [p.x, p.y, 170]),
      ...missions.map((m) => [m.plotX, m.plotY, 260]),
      ...missions.map((m) => [m.seedLocation.x, m.seedLocation.y, 190]),
      ...this.terraces.map((t) => [t.x, t.y + 30, 380])
    ];

    this.coast = this.buildCoast();
    this.islands = this.splitByRivers(this.coast);
    this.drawGround();
    this.addCoastColliders();
    this.addTerraceColliders();
    this.addRiverRipples();
    this.addPondColliders();
    for (const p of world.props) this.addProp(p.key, p.x, p.y, p.scale);
    for (const n of world.npcs) this.addSolid(n.x, n.y - 8, 44, 18);
    for (const m of missions) this.addSolid(m.plotX, m.plotY - 6, 44, 18);
    this.addMesas();
    this.addScatteredTrees();
    this.addSeaLife();
    this.addMist();
  }

  // --- Island shape ----------------------------------------------------------

  /** Irregular coastline (clockwise) that always keeps clear of everything the player needs to reach. */
  buildCoast() {
    const { left, right, top, bottom } = PLAY_BOUNDS;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const keep = this.taken.map(([x, y]) => [x, y, COAST_CLEARANCE]);
    for (const t of this.terraces) {
      for (const dx of [-200, 200]) keep.push([t.x + dx, t.y - 120, 90], [t.x + dx, t.y + 170, 90]);
    }
    for (let x = 190; x <= WORLD_WIDTH - 190; x += 60) keep.push([x, getTrailY(x), 130]);

    const count = 46;
    const edge = (i, outset) => {
      const angle = (i / count) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return [
        cx + Math.sign(c) * Math.abs(c) ** 0.42 * ((right - left) / 2 + outset),
        cy + Math.sign(s) * Math.abs(s) ** 0.42 * ((bottom - top) / 2 + outset)
      ];
    };
    const outsets = Array.from({ length: count }, (_, i) => {
      // March in from the sea towards a random depth, stopping short of anything important
      const depth = this.art.next() < 0.45 ? this.art.range(120, 280) : this.art.range(-40, 80);
      let reached = 110;
      for (let outset = 110; outset >= -depth; outset -= 10) {
        const [ex, ey] = edge(i, outset);
        if (keep.some(([x, y, r]) => Math.hypot(x - ex, y - ey) < r)) break;
        reached = outset;
      }
      return reached;
    });
    // Coves widen gradually instead of cutting in as spikes; this only ever adds land
    const SLOPE = 60;
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < count; i++) {
        const neighbours = Math.max(outsets[(i + 1) % count], outsets[(i + count - 1) % count]);
        outsets[i] = Math.max(outsets[i], neighbours - SLOPE);
      }
    }
    return outsets.map((outset, i) => edge(i, outset));
  }

  riverEdge(b, side, y) {
    const wave = side < 0 ? y : y + 400;
    return b.x + side * (RIVER_HALF + 6) + Math.sin(wave * 0.013) * 9 + Math.sin(wave * 0.031) * 5;
  }

  splitByRivers(coast) {
    // Densify, so crossings land close to the river edge
    const dense = coast.flatMap((a, i) => {
      const b = coast[(i + 1) % coast.length];
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12);
      return Array.from({ length: n }, (_, k) => ({
        x: a[0] + ((b[0] - a[0]) * k) / n, y: a[1] + ((b[1] - a[1]) * k) / n, corner: k === 0
      }));
    });
    const pieces = [];
    for (let i = 0; i <= this.bridges.length; i++) {
      const west = this.bridges[i - 1];
      const east = this.bridges[i];
      const beyondEast = (p) => east && p.x > this.riverEdge(east, -1, p.y);
      const beyondWest = (p) => west && p.x < this.riverEdge(west, 1, p.y);
      const inside = dense.map((p) => !beyondEast(p) && !beyondWest(p));
      const start = inside.findIndex((ok, k) => ok && !inside[(k + dense.length - 1) % dense.length]);
      const from = Math.max(0, start);
      const points = [];
      for (let k = 0; k < dense.length; k++) {
        const at = (from + k) % dense.length;
        const p = dense[at];
        const leaving = inside[at] && !inside[(at + 1) % dense.length];
        const entering = inside[at] && !inside[(at + dense.length - 1) % dense.length];
        if (inside[at] && (p.corner || leaving || entering)) points.push([p.x, p.y]);
        if (!leaving) continue;
        // Follow the river bank to where the coast resumes
        const out = dense[(at + 1) % dense.length];
        let back = at + 1;
        while (!inside[back % dense.length]) back++;
        const endY = dense[back % dense.length].y;
        const [river, side] = beyondEast(out) ? [east, -1] : [west, 1];
        const steps = Math.max(1, Math.round(Math.abs(endY - p.y) / 70));
        for (let n = 1; n < steps; n++) {
          const y = p.y + ((endY - p.y) * n) / steps;
          points.push([this.riverEdge(river, side, y), y]);
        }
      }
      pieces.push(points);
    }
    return pieces;
  }

  isLand(x, y, margin = 0) {
    const spots = margin ? [[x - margin, y], [x + margin, y], [x, y - margin], [x, y + margin]] : [[x, y]];
    return spots.every(([sx, sy]) => this.islands.some((points) => insidePolygon(points, sx, sy)));
  }

  addCoastColliders() {
    const x0 = PLAY_BOUNDS.left - 5 * CELL;
    const y0 = PLAY_BOUNDS.top - 5 * CELL;
    const cols = Math.ceil((PLAY_BOUNDS.right - x0) / CELL) + 6;
    const rows = Math.ceil((PLAY_BOUNDS.bottom - y0) / CELL) + 6;
    const onBridge = (x, y) =>
      this.bridges.some((b) => Math.abs(b.x - x) < RIVER_HALF + 40 && Math.abs(b.y - y) < BRIDGE_HALF_HEIGHT - 4);
    // Runs of sea cells become one body each, and equal runs merge downwards
    let open = new Map();
    const close = (run) =>
      this.addSolid(x0 + ((run.from + run.to) / 2) * CELL, y0 + ((run.top + run.bottom) / 2) * CELL, (run.to - run.from) * CELL, (run.bottom - run.top) * CELL);
    for (let r = 0; r <= rows; r++) {
      const current = new Map();
      let from = -1;
      for (let c = 0; c <= cols && r < rows; c++) {
        const x = x0 + (c + 0.5) * CELL;
        const y = y0 + (r + 0.5) * CELL;
        const sea = c < cols && !this.isLand(x, y) && !onBridge(x, y);
        if (sea && from < 0) from = c;
        if (!sea && from >= 0) {
          const id = `${from}_${c}`;
          const run = open.get(id) || { from, to: c, top: r };
          run.bottom = r + 1;
          current.set(id, run);
          from = -1;
        }
      }
      for (const [id, run] of open) if (!current.has(id)) close(run);
      open = current;
    }
  }

  addSolid(x, y, width, height) {
    const zone = this.scene.add.zone(x, y, width, height);
    this.scene.physics.add.existing(zone, true);
    this.solids.add(zone);
  }

  addProp(key, x, y, scale = 1) {
    const art = getArtBounds(this.scene, key);
    const width = art.width * scale;
    if (!FLAT_PROPS.has(key)) {
      this.scene.add.ellipse(x, y - 3, width * 0.95, Math.min(34, width * 0.24), SHADE, 0.2).setDepth(DEPTH.FLAT);
    }
    this.scene.add
      .image(x, y, key)
      .setOrigin(art.originX, art.originY)
      .setScale(scale)
      .setDepth(FLAT_PROPS.has(key) ? DEPTH.FLAT : DEPTH.ENTITY + y);

    if (WALKABLE_PROPS.has(key)) return;
    if (key === 'obj_stone_arch_ruin') {
      // Two legs, so the archway itself stays open
      for (const side of [-1, 1]) this.addSolid(x + side * width * 0.4, y - 10, width * 0.2, 22);
      return;
    }
    const depth = BUILDINGS.has(key) ? 60 : 26;
    this.addSolid(x, y - depth / 2, Math.max(28, width * 0.86), depth);
  }

  addTree(key, x, y, scale) {
    const art = getArtBounds(this.scene, key);
    this.scene.add.ellipse(x, y - 4, art.width * scale * 0.7, 30, SHADE, 0.2).setDepth(DEPTH.FLAT);
    this.scene.add
      .image(x, y, key)
      .setOrigin(art.originX, art.originY)
      .setScale(scale)
      .setDepth(DEPTH.ENTITY + y);
  }

  addPondColliders() {
    for (const ws of this.world.waterSources) {
      this.addSolid(ws.x, ws.y, 230, 76);
      this.addSolid(ws.x, ws.y, 150, 118);
    }
  }

  addTerraceColliders() {
    const { halfW, top, bottom, cliff, stairHalf } = TERRACE;
    for (const t of this.terraces) {
      const height = top + bottom + cliff;
      const midY = t.y - top + height / 2;
      this.addSolid(t.x - halfW + 8, midY, 16, height);
      this.addSolid(t.x + halfW - 8, midY, 16, height);
      this.addSolid(t.x, t.y - top + 8, halfW * 2, 16);
      const frontW = halfW - stairHalf;
      for (const side of [-1, 1]) {
        this.addSolid(t.x + side * (stairHalf + frontW / 2), t.y + bottom + cliff / 2, frontW, cliff);
      }
    }
  }

  addRiverRipples() {
    for (const b of this.bridges) {
      for (let i = 0; i < 12; i++) {
        const y = 260 + (i / 12) * (WORLD_HEIGHT - 400);
        if (y > b.y - BRIDGE_HALF_HEIGHT - 190 && y < b.y + BRIDGE_HALF_HEIGHT + 50) continue;
        const ripple = this.scene.add
          .ellipse(b.x + this.rng.between(-40, 40), y, this.rng.between(18, 40), 4, 0xffffff, 0.5)
          .setDepth(DEPTH.WATER);
        this.scene.tweens.add({
          targets: ripple,
          y: y + 110,
          alpha: { from: 0.55, to: 0 },
          duration: 4200,
          delay: this.rng.between(0, 3000),
          repeat: -1
        });
      }
    }
  }

  isNearRiver(x, margin) {
    return this.bridges.some((b) => Math.abs(b.x - x) < RIVER_HALF + margin);
  }

  // Finds open ground away from the trail, rivers and everything interactive
  findSpot(coastMargin, trailGap, clearance, lift) {
    const x = this.rng.between(PLAY_BOUNDS.left, PLAY_BOUNDS.right);
    const y = this.rng.between(PLAY_BOUNDS.top + 60, PLAY_BOUNDS.bottom);
    if (this.isNearRiver(x, coastMargin + 40) || !this.isLand(x, y, coastMargin)) return null;
    if (Math.abs(y - lift - getTrailY(x)) < trailGap) return null;
    if (this.taken.some(([tx, ty, r]) => Math.hypot(tx - x, ty - (y - lift)) < r + clearance)) return null;
    return [x, y];
  }

  // Leaves a path all round, and never hides the trail or anything interactive
  canFitMesa(x, y, rx, ry, rise) {
    const hiddenTop = y - ry - rise - 140; // rooftops and plot labels included
    const front = y + ry + 100;
    if (this.isNearRiver(x, rx + 60)) return false;
    for (const dx of [-rx - 60, 0, rx + 60]) {
      if (!this.isLand(x + dx, y - ry - 60) || !this.isLand(x + dx, y + ry + 60)) return false;
      const trail = getTrailY(x + dx);
      if (trail > hiddenTop + 60 && trail < front + 10) return false;
    }
    if (this.taken.some(([tx, ty]) => Math.abs(tx - x) < rx + 120 && ty > hiddenTop && ty < front)) return false;
    if (this.terraces.some((t) => Math.abs(t.x - x) < rx + 250 && t.y + 240 > hiddenTop && t.y - 190 < front)) return false;
    return this.mesas.every((m) => Math.abs(m.x - x) > rx + m.rx + 90 || Math.abs(m.y - y) > ry + m.ry + 260);
  }

  /** Tall blocks with cottages or groves on top. Too steep to climb, so they are solid. */
  addMesas() {
    const { textures } = this.scene;
    for (let i = 0; i < 1500 && this.mesas.length < 7; i++) {
      const rx = this.rng.between(95, 160);
      const ry = this.rng.between(48, 72);
      const rise = this.rng.between(100, 180);
      const x = this.rng.between(PLAY_BOUNDS.left, PLAY_BOUNDS.right);
      const y = this.rng.between(PLAY_BOUNDS.top + 100, PLAY_BOUNDS.bottom);
      if (!this.canFitMesa(x, y, rx, ry, rise)) continue;
      const n = this.mesas.length;
      const key = `${MESA_KEY}_${n}`;
      if (textures.exists(key)) textures.remove(key);
      const width = rx * 2 + 60;
      const height = ry * 2 + rise + 150;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      const topY = height - rise - ry - 14;
      const points = rockPolygon(this.art, width / 2, topY, rx, ry, 10);
      paintCliffs(ctx, points, rise, this.theme, this.art);
      paintTop(ctx, points, this.theme);
      for (let k = 0; k < 8; k++) {
        paintScrub(ctx, width / 2 + this.art.range(-0.7, 0.7) * rx, topY + this.art.range(-0.6, 0.5) * ry, 20, this.theme.scrub, this.art);
      }
      if (n % 3 === 2) {
        for (const [dx, dy] of [[-0.35, -0.1], [0.3, -0.2], [0, 0.3]]) {
          paintTree(ctx, width / 2 + dx * rx, topY + dy * ry, 95, this.theme.foliage, this.art);
        }
      } else {
        paintCottage(ctx, width / 2 - 8, topY + 8, 74, this.theme.roof);
        if (rx > 135) paintCottage(ctx, width / 2 + 70, topY + 38, 52, this.theme.roof);
      }
      textures.addCanvas(key, canvas);

      // Its base outline sits `rise` below the top, centred on (x, y)
      this.scene.add.ellipse(x + 14, y + 12, rx * 2.15, ry * 2.1, SHADE, 0.2).setDepth(DEPTH.FLAT);
      const image = this.scene.add
        .image(x, y + ry + 14, key)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH.ENTITY + y + ry * 0.7);
      this.addSolid(x, y, rx * 1.9, ry * 1.2);
      this.addSolid(x, y, rx * 1.3, ry * 1.9);
      this.mesas.push({ image, x, y, rx, ry, rise });
      this.taken.push([x, y - rise / 2, 190]);
    }
  }

  /** Thins out a mesa while Sprouty is hidden behind it. */
  update(player) {
    for (const m of this.mesas) {
      const behind =
        Math.abs(player.x - m.x) < m.rx + 20 && player.y < m.y && player.y > m.y - m.ry - m.rise - 30;
      const target = behind ? 0.45 : 1;
      m.image.alpha += (target - m.image.alpha) * 0.15;
    }
  }

  addScatteredTrees() {
    let placed = 0;
    for (let i = 0; i < 1400 && placed < 44; i++) {
      const spot = this.findSpot(55, 190, 0, 60);
      if (!spot) continue;
      const [x, y] = spot;
      this.addTree(this.rng.pick(this.theme.trees), x, y, this.rng.realInRange(0.62, 0.9));
      this.addSolid(x, y - 10, 46, 22);
      this.taken.push([x, y - 60, this.rng.pick([110, 150, 220])]);
      placed++;
    }
  }

  // --- Sea and air -------------------------------------------------------------

  addSeaLife() {
    const { scene, world, rng } = this;
    const { x: mx, y: my } = SEA_MARGIN;
    for (let i = 0; i < 16; i++) {
      const side = i % 4;
      const x = side === 0 ? -rng.between(120, mx - 80) : side === 1 ? WORLD_WIDTH + rng.between(120, mx - 80) : rng.between(0, WORLD_WIDTH);
      const y = side === 2 ? -rng.between(90, my - 60) : side === 3 ? WORLD_HEIGHT + rng.between(260, my - 40) : rng.between(0, WORLD_HEIGHT);
      const rock = scene.add.image(x, y, `${world.id}_sea_rock`).setScale(rng.realInRange(0.5, 1.2)).setDepth(DEPTH.FLAT);
      scene.tweens.add({ targets: rock, y: y + 5, duration: rng.between(1800, 2600), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    // Boats pass along the north and south shores
    const lanes = [[-110, 1], [-280, -1], [WORLD_HEIGHT + 310, -1], [WORLD_HEIGHT + 400, 1]];
    lanes.forEach(([y, dir], i) => {
      const from = dir > 0 ? -mx - 400 : WORLD_WIDTH + mx + 400;
      const to = dir > 0 ? WORLD_WIDTH + mx + 400 : -mx - 400;
      const boat = scene.add.image(from, y, `${world.id}_boat`).setFlipX(dir < 0).setDepth(DEPTH.FLAT);
      const sail = scene.tweens.add({ targets: boat, x: to, duration: 95000 + i * 9000, repeat: -1 });
      sail.seek(rng.between(8000, 80000));
      scene.tweens.add({ targets: boat, angle: { from: -0.8, to: 0.8 }, duration: 2300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  addMist() {
    const camera = this.scene.cameras.main;
    this.scene.add
      .image(camera.width / 2, camera.height / 2, `${this.world.id}_mist`)
      .setScrollFactor(0)
      .setDisplaySize(camera.width / camera.zoom + 4, camera.height / camera.zoom + 4)
      .setAlpha(0.4)
      .setDepth(DEPTH.EFFECTS - 1);
  }

  // --- Ground painting -------------------------------------------------------

  drawGround() {
    const { textures } = this.scene;
    const { theme, art } = this;
    const { x: mx, y: my } = SEA_MARGIN;
    if (textures.exists(GROUND_KEY)) textures.remove(GROUND_KEY);
    const texture = textures.createCanvas(
      GROUND_KEY,
      Math.round((WORLD_WIDTH + mx * 2) * GROUND_SCALE),
      Math.round((WORLD_HEIGHT + my * 2) * GROUND_SCALE)
    );
    const ctx = texture.getContext();
    ctx.setTransform(GROUND_SCALE, 0, 0, GROUND_SCALE, mx * GROUND_SCALE, my * GROUND_SCALE);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    paintSea(ctx, -mx, -my, WORLD_WIDTH + mx * 2, WORLD_HEIGHT + my * 2, theme);

    // Low beaches peeking out from under the southern cliffs
    const beaches = [];
    this.coast.forEach(([x, y], i) => {
      const s = Math.sin((i / this.coast.length) * Math.PI * 2);
      if (s < 0.15 || this.isNearRiver(x, 190) || art.next() < 0.5) return;
      beaches.push({ points: rockPolygon(art, x, y + CLIFF - 8, art.range(110, 190), art.range(55, 85), 13), height: 12, x, y: y + CLIFF });
    });
    paintShore(ctx, [...this.islands.map((points) => ({ points, height: CLIFF })), ...beaches], theme, art);
    for (const b of beaches) {
      paintCliffs(ctx, b.points, b.height, theme, art);
      paintTop(ctx, b.points, { top: theme.beach, topLight: mix(theme.beach, theme.top, 0.4) });
      for (let i = 0; i < 4; i++) paintScrub(ctx, b.x + art.range(-70, 70), b.y + art.range(10, 40), 24, theme.scrub, art);
      if (art.next() < 0.45) {
        for (const [dx, dy] of [[-35, 30], [30, 38], [0, 52]]) paintTree(ctx, b.x + dx, b.y + dy, 105, theme.foliage, art);
      }
    }
    for (const points of this.islands) paintCliffs(ctx, points, CLIFF, theme, art);
    for (const points of this.islands) this.paintIslandTop(ctx, points);
    for (const b of this.bridges) this.paintBridge(ctx, b);
    for (const t of this.terraces) this.paintTerrace(ctx, t);
    for (const ws of this.world.waterSources) this.paintPond(ctx, ws);

    texture.refresh();
    this.scene.add.image(-mx, -my, GROUND_KEY).setOrigin(0, 0).setScale(1 / GROUND_SCALE).setDepth(DEPTH.GROUND);
  }

  paintIslandTop(ctx, points) {
    const { theme, art } = this;
    paintTop(ctx, points, theme);
    ctx.save();
    tracePolygon(ctx, points);
    ctx.clip();

    // Soft washes of light and shade, like gouache
    for (let i = 0; i < 60; i++) {
      const x = art.range(0, WORLD_WIDTH);
      const y = art.range(0, WORLD_HEIGHT);
      const r = art.range(140, 380);
      const color = art.next() < 0.55 ? theme.topLight : mix(theme.top, theme.scrub, 0.45);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, alpha(color, 0.4));
      g.addColorStop(1, alpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    this.paintTrail(ctx);

    for (let i = 0; i < 150; i++) {
      const x = art.range(0, WORLD_WIDTH);
      const y = art.range(0, WORLD_HEIGHT);
      if (Math.abs(y - getTrailY(x)) < 80) continue;
      if (i % 3) {
        ctx.fillStyle = alpha(art.pick(theme.flowers), 0.9);
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.arc(x + art.range(-26, 26), y + art.range(-13, 13), art.range(2, 4), 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        paintScrub(ctx, x, y, art.range(16, 26), mix(theme.scrub, theme.top, 0.25), art);
      }
    }
    // Undergrowth gathers along the cliff tops
    points.forEach(([x, y], i) => {
      const [nx, ny] = points[(i + 1) % points.length];
      const steps = Math.ceil(Math.hypot(nx - x, ny - y) / 46);
      for (let k = 0; k < steps; k++) {
        const px = x + ((nx - x) * k) / steps;
        const py = y + ((ny - y) * k) / steps;
        if (art.next() < 0.45 || Math.abs(py - getTrailY(px)) < 110) continue;
        paintScrub(ctx, px, py, art.range(22, 40), theme.scrub, art);
      }
    });
    ctx.restore();
  }

  paintTrail(ctx) {
    for (const [width, opacity] of [[118, 0.28], [92, 0.4], [62, 0.45]]) {
      ctx.strokeStyle = alpha(this.theme.trail, opacity);
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let x = 90; x <= WORLD_WIDTH - 90; x += 20) {
        ctx.lineTo(x, getTrailY(x) + Math.sin(x * 0.021 + width) * 5);
      }
      ctx.stroke();
    }
  }

  paintBridge(ctx, b) {
    const stone = b.material === 'stone';
    const half = RIVER_HALF + 34;
    const top = b.y - BRIDGE_HALF_HEIGHT;
    const height = BRIDGE_HALF_HEIGHT * 2;
    const [light, dark] = stone ? ['#d6ccce', '#8d8194'] : ['#e0a468', '#96587a'];

    ctx.fillStyle = 'rgba(74,64,88,0.22)';
    ctx.fillRect(b.x - RIVER_HALF, top + 60, RIVER_HALF * 2, height + 10);
    // Thick southern side of the deck, on two piers
    ctx.fillStyle = dark;
    ctx.fillRect(b.x - half, top + height, half * 2, 22);
    for (const dx of [-42, 42]) ctx.fillRect(b.x + dx - 9, top + height, 18, 66);

    const planks = stone ? 6 : 13;
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = mix(light, i % 2 ? dark : '#f6e8da', this.art.range(0.05, 0.22));
      ctx.fillRect(b.x - half + (i / planks) * half * 2, top, (half * 2) / planks - 2, height);
    }
    for (const y of [top - 8, top + height - 6]) {
      ctx.fillStyle = mix(light, dark, 0.55);
      ctx.fillRect(b.x - half, y, half * 2, 12);
      ctx.fillStyle = mix(light, '#fff3e6', 0.4);
      ctx.fillRect(b.x - half, y, half * 2, 5);
    }
  }

  paintPond(ctx, { x, y }) {
    const { theme, art } = this;
    const shore = rockPolygon(art, x, y, 140, 74, 14);
    const grow = (k) => shore.map(([px, py]) => [x + (px - x) * k, y + (py - y) * k]);
    ctx.fillStyle = theme.rim;
    tracePolygon(ctx, grow(1.08));
    ctx.fill();
    ctx.fillStyle = theme.water;
    tracePolygon(ctx, shore);
    ctx.fill();
    ctx.fillStyle = alpha(theme.seaDeep, 0.3);
    tracePolygon(ctx, grow(0.7));
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    tracePolygon(ctx, grow(0.9));
    ctx.setLineDash([90, 26, 40, 34]);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [dx, dy] of [[-135, 20], [125, -38], [-85, -66]]) paintScrub(ctx, x + dx, y + dy, 30, theme.scrub, art);
  }

  paintTerrace(ctx, t) {
    const { halfW, top, bottom, cliff, stairHalf } = TERRACE;
    const { theme, art } = this;
    const [l, r, n, s] = [t.x - halfW, t.x + halfW, t.y - top, t.y + bottom];
    const j = () => art.range(-7, 7);
    const points = [
      [l + 34, n + j()], [t.x + j(), n - 4], [r - 40, n + j()], [r, n + 36], [r + j(), t.y], [r - 4, s - 26],
      [r - 34, s], [t.x + stairHalf, s + 4], [t.x - stairHalf, s + 4], [l + 38, s], [l + 2, s - 30], [l + j(), t.y], [l, n + 32]
    ];
    ctx.fillStyle = alpha('#4a4058', 0.18);
    tracePolygon(ctx, points.map(([x, y]) => [x + 16, y]), cliff + 8);
    ctx.fill();
    paintCliffs(ctx, points, cliff, theme, art);
    paintTop(ctx, points, { top: mix(theme.top, theme.topLight, 0.6), topLight: mix(theme.topLight, '#fff6dc', 0.25) });
    for (const [dx, dy] of [[-140, -95], [130, -100], [-150, 70], [148, 60]]) paintScrub(ctx, t.x + dx, t.y + dy, 28, theme.scrub, art);

    // Worn steps cut into the south face
    const steps = 5;
    const stepH = (cliff + 24) / steps;
    for (let i = 0; i < steps; i++) {
      const y = s - 14 + i * stepH;
      const grow = i * 3;
      ctx.fillStyle = mix('#efe2da', theme.cliffDark, 0.12 + i * 0.05);
      ctx.fillRect(t.x - stairHalf - grow, y, (stairHalf + grow) * 2, stepH);
      ctx.fillStyle = alpha(theme.cliffDark, 0.45);
      ctx.fillRect(t.x - stairHalf - grow, y + stepH - 5, (stairHalf + grow) * 2, 5);
    }
  }

  /** Small copy of the painted island for the explorer map. */
  getThumbnailUrl() {
    if (!this.thumbnailUrl) {
      const canvas = createCanvas(1080, 600);
      const k = GROUND_SCALE;
      canvas
        .getContext('2d')
        .drawImage(
          this.scene.textures.get(GROUND_KEY).getSourceImage(),
          SEA_MARGIN.x * k, SEA_MARGIN.y * k, WORLD_WIDTH * k, WORLD_HEIGHT * k, 0, 0, 1080, 600
        );
      this.thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);
    }
    return this.thumbnailUrl;
  }
}
