import Phaser from '../phaser.js';
import { WORLD_WIDTH, WORLD_HEIGHT, PLAY_BOUNDS, DEPTH, getTrailY } from '../config.js';

const INK = '#231f20';
const GROUND_KEY = 'topdown_ground';

// Ground colours and border trees per world
const THEMES = {
  farmland: {
    ground: '#8cc152', patch: '#9bd05f', detail: '#6ea848', trail: '#e0bd84', trailEdge: '#b98f56',
    cliff: '#8a5a38', terrace: '#a9d86c', water: '#5bb8e8', trees: ['obj_tree_round'], flowers: ['#ffffff', '#f6c83d', '#f08fb0']
  },
  island: {
    ground: '#f2d99b', patch: '#f8e6b6', detail: '#d9b870', trail: '#fbf0cf', trailEdge: '#d9b870',
    cliff: '#c79a5b', terrace: '#fae9b8', water: '#3fc4d8', trees: ['obj_palm_tree'], flowers: ['#ffffff', '#ff9d7a']
  },
  autumn_forest: {
    ground: '#c9a04f', patch: '#d8b05c', detail: '#a87a35', trail: '#a9764a', trailEdge: '#7d5231',
    cliff: '#7d5231', terrace: '#e0bb66', water: '#4fa3c7', trees: ['obj_autumn_tree'], flowers: ['#e2662c', '#c9402f', '#f6c83d']
  },
  mountain_valley: {
    ground: '#dfe9f0', patch: '#f3f8fb', detail: '#b4c6d3', trail: '#b9b4ab', trailEdge: '#8f8a82',
    cliff: '#8b98ab', terrace: '#ffffff', water: '#7cc9ea', trees: ['obj_pine_tree_snow', 'obj_pine_tree'], flowers: ['#ffffff', '#a9c4e8']
  },
  desert_oasis: {
    ground: '#eec27a', patch: '#f5d190', detail: '#cf9c52', trail: '#f9e2b0', trailEdge: '#cf9c52',
    cliff: '#b87843', terrace: '#f8d99a', water: '#38bfb0', trees: ['obj_cactus', 'obj_rock_large'], flowers: ['#e56b55', '#cf9c52']
  },
  enchanted_forest: {
    ground: '#35565f', patch: '#3f6670', detail: '#274149', trail: '#7a6a96', trailEdge: '#54476e',
    cliff: '#3b3455', terrace: '#4c7a80', water: '#54d3d8', trees: ['obj_magic_tree'], flowers: ['#6fe0c8', '#d59bff', '#f6f0a0']
  }
};

// Props Sprouty can walk over or through
const WALKABLE_PROPS = new Set([
  'obj_flower_patch', 'obj_fallen_leaves', 'obj_starfish', 'obj_reeds', 'obj_glow_plant', 'obj_grass_tuft'
]);
const FLAT_PROPS = new Set(['obj_fallen_leaves', 'obj_starfish']);
const BUILDINGS = new Set(['obj_barn', 'obj_cabin', 'obj_windmill', 'obj_shop_stall', 'obj_cave_entrance']);

const RIVER_HALF = 78;
const BRIDGE_HALF_HEIGHT = 66;
const TERRACE = { halfW: 180, top: 130, bottom: 110, cliff: 56, stairHalf: 55 };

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

/** Draws a world's ground and scenery, and owns every solid collider in it. */
export class TopDownMap {
  constructor(scene, world, missions) {
    this.scene = scene;
    this.world = world;
    this.missions = missions;
    this.theme = THEMES[world.id] || THEMES.farmland;
    this.solids = scene.physics.add.staticGroup();
    this.rng = new Phaser.Math.RandomDataGenerator([world.id]); // same scenery on every visit
    this.bridges = world.landforms.filter((l) => l.type === 'bridge');
    this.terraces = world.landforms.filter((l) => l.type === 'terrace');

    this.drawGround();
    this.addLandformColliders();
    this.addRiverRipples();
    this.addPondColliders();
    for (const p of world.props) this.addProp(p.key, p.x, p.y, p.scale);
    for (const n of world.npcs) this.addSolid(n.x, n.y - 8, 44, 18);
    for (const m of missions) this.addSolid(m.plotX, m.plotY - 6, 44, 18);
    this.addBorderTrees();
    this.addScatteredTrees();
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
      this.scene.add.ellipse(x, y - 3, width * 0.95, Math.min(34, width * 0.24), 0x231f20, 0.18).setDepth(DEPTH.FLAT);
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
    this.scene.add.ellipse(x, y - 4, art.width * scale * 0.7, 30, 0x231f20, 0.18).setDepth(DEPTH.FLAT);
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

  addLandformColliders() {
    for (const b of this.bridges) {
      const gapTop = b.y - BRIDGE_HALF_HEIGHT;
      const gapBottom = b.y + BRIDGE_HALF_HEIGHT;
      this.addSolid(b.x, gapTop / 2, RIVER_HALF * 2, gapTop);
      this.addSolid(b.x, (gapBottom + WORLD_HEIGHT) / 2, RIVER_HALF * 2, WORLD_HEIGHT - gapBottom);
    }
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
      for (let i = 0; i < 9; i++) {
        const y = (i / 9) * WORLD_HEIGHT;
        const ripple = this.scene.add
          .ellipse(b.x + this.rng.between(-45, 45), y, this.rng.between(24, 46), 5, 0xffffff, 0.5)
          .setDepth(DEPTH.WATER);
        this.scene.tweens.add({
          targets: ripple,
          y: y + WORLD_HEIGHT / 9,
          alpha: { from: 0.55, to: 0 },
          duration: 3600,
          delay: this.rng.between(0, 3000),
          repeat: -1
        });
      }
    }
    if (!this.bridges.length) return;
    // Ripples slide under the bridge decks, which are cut from the painted ground
    for (const b of this.bridges) {
      const w = RIVER_HALF * 2 + 60;
      const h = BRIDGE_HALF_HEIGHT * 2 + 24;
      this.scene.add
        .image(0, 0, GROUND_KEY)
        .setOrigin(0, 0)
        .setCrop(b.x - w / 2, b.y - h / 2, w, h)
        .setDepth(DEPTH.FLAT);
    }
  }

  isNearRiver(x, margin) {
    return this.bridges.some((b) => Math.abs(b.x - x) < RIVER_HALF + margin);
  }

  addBorderTrees() {
    const { left, right, top, bottom } = PLAY_BOUNDS;
    const spots = [];
    for (let x = 20; x < WORLD_WIDTH; x += 150) {
      spots.push([x, top - 45], [x + 70, top - 130], [x, WORLD_HEIGHT + 60]);
    }
    for (let y = top + 70; y < bottom; y += 130) {
      spots.push([left - 75, y], [right + 75, y + 40]);
    }
    for (const [sx, sy] of spots) {
      const x = sx + this.rng.between(-18, 18);
      if (this.isNearRiver(x, 50)) continue;
      this.addTree(this.rng.pick(this.theme.trees), x, sy + this.rng.between(-10, 10), this.rng.realInRange(0.8, 1));
    }
  }

  addScatteredTrees() {
    const { world, missions } = this;
    // [x, y, clearance]; trees are tall, so spots just above one also need room
    const taken = [
      ...world.props.map((p) => [p.x, p.y, 210]),
      ...world.npcs.map((p) => [p.x, p.y, 190]),
      ...world.animals.map((p) => [p.x, p.y, 190]),
      ...world.waterSources.map((p) => [p.x, p.y, 280]),
      ...world.collectibles.map((p) => [p.x, p.y, 170]),
      ...missions.map((m) => [m.plotX, m.plotY, 260]),
      ...missions.map((m) => [m.seedLocation.x, m.seedLocation.y, 190]),
      ...this.terraces.map((t) => [t.x, t.y + 30, 380])
    ];
    let placed = 0;
    for (let i = 0; i < 900 && placed < 34; i++) {
      const x = this.rng.between(PLAY_BOUNDS.left + 100, PLAY_BOUNDS.right - 100);
      const y = this.rng.between(PLAY_BOUNDS.top + 130, PLAY_BOUNDS.bottom - 40);
      if (this.isNearRiver(x, 90) || Math.abs(y - 60 - getTrailY(x)) < 190) continue;
      if (taken.some(([tx, ty, r]) => Math.hypot(tx - x, ty - (y - 60)) < r)) continue;
      this.addTree(this.rng.pick(this.theme.trees), x, y, this.rng.realInRange(0.75, 0.95));
      this.addSolid(x, y - 10, 46, 22);
      taken.push([x, y - 60, 220]);
      placed++;
    }
  }

  // --- Ground painting -------------------------------------------------------

  drawGround() {
    const { textures } = this.scene;
    if (textures.exists(GROUND_KEY)) textures.remove(GROUND_KEY);
    const texture = textures.createCanvas(GROUND_KEY, WORLD_WIDTH, WORLD_HEIGHT);
    const ctx = texture.getContext();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.fillStyle = this.theme.ground;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.paintGroundDetail(ctx);
    this.paintTrail(ctx);
    for (const b of this.bridges) this.paintRiver(ctx, b);
    for (const b of this.bridges) this.paintBridge(ctx, b);
    for (const t of this.terraces) this.paintTerrace(ctx, t);
    for (const ws of this.world.waterSources) this.paintPond(ctx, ws);

    texture.refresh();
    this.scene.add.image(0, 0, GROUND_KEY).setOrigin(0, 0).setDepth(DEPTH.GROUND);
  }

  paintGroundDetail(ctx) {
    const { rng, theme } = this;
    ctx.fillStyle = theme.patch;
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.ellipse(rng.between(0, WORLD_WIDTH), rng.between(0, WORLD_HEIGHT), rng.between(60, 190), rng.between(30, 80), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = theme.detail;
    ctx.lineWidth = 4;
    for (let i = 0; i < 420; i++) {
      const x = rng.between(0, WORLD_WIDTH);
      const y = rng.between(0, WORLD_HEIGHT);
      ctx.beginPath();
      for (const dx of [-7, 0, 7]) {
        ctx.moveTo(x + dx * 0.4, y);
        ctx.lineTo(x + dx, y - (dx === 0 ? 14 : 10));
      }
      ctx.stroke();
    }
    for (let i = 0; i < 170; i++) {
      const x = rng.between(0, WORLD_WIDTH);
      const y = rng.between(0, WORLD_HEIGHT);
      ctx.fillStyle = rng.pick(theme.flowers);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = theme.detail;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  paintTrail(ctx) {
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(-60, getTrailY(-60));
      for (let x = -40; x <= WORLD_WIDTH + 60; x += 20) ctx.lineTo(x, getTrailY(x));
    };
    for (const [color, width] of [[this.theme.trailEdge, 118], [this.theme.trail, 102]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      trace();
      ctx.stroke();
    }
    ctx.fillStyle = this.theme.trailEdge;
    for (let i = 0; i < 150; i++) {
      const x = this.rng.between(0, WORLD_WIDTH);
      ctx.beginPath();
      ctx.ellipse(x, getTrailY(x) + this.rng.between(-38, 38), this.rng.between(4, 9), 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  paintRiver(ctx, b) {
    const edge = (y) => Math.sin(y * 0.013) * 9 + Math.sin(y * 0.031) * 5;
    const trace = (half) => {
      ctx.beginPath();
      for (let y = -20; y <= WORLD_HEIGHT + 20; y += 20) ctx.lineTo(b.x - half + edge(y), y);
      for (let y = WORLD_HEIGHT + 20; y >= -20; y -= 20) ctx.lineTo(b.x + half + edge(y + 400), y);
      ctx.closePath();
    };
    ctx.fillStyle = this.theme.detail;
    trace(RIVER_HALF + 20);
    ctx.fill();
    ctx.fillStyle = this.theme.water;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    trace(RIVER_HALF + 6);
    ctx.fill();
    ctx.stroke();
  }

  paintBridge(ctx, b) {
    const stone = b.material === 'stone';
    const half = RIVER_HALF + 28;
    const top = b.y - BRIDGE_HALF_HEIGHT;
    const height = BRIDGE_HALF_HEIGHT * 2;
    ctx.fillStyle = stone ? '#b3aea6' : '#b97a48';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(b.x - half, top, half * 2, height);

    ctx.lineWidth = 3;
    ctx.strokeStyle = stone ? '#86817a' : '#7d4d2a';
    const planks = stone ? 4 : 9;
    for (let i = 1; i < planks; i++) {
      const x = b.x - half + (i / planks) * half * 2;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + height);
      ctx.stroke();
    }
    if (stone) {
      for (const fy of [1 / 3, 2 / 3]) {
        ctx.beginPath();
        ctx.moveTo(b.x - half, top + height * fy);
        ctx.lineTo(b.x + half, top + height * fy);
        ctx.stroke();
      }
    }

    // Rails along both open sides
    ctx.fillStyle = stone ? '#8f8a83' : '#8a5530';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (const y of [top - 10, top + height - 6]) {
      ctx.fillRect(b.x - half, y, half * 2, 16);
      ctx.strokeRect(b.x - half, y, half * 2, 16);
    }
  }

  paintPond(ctx, { x, y }) {
    const oval = (dx, dy, rx, ry, color, outlined) => {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      if (outlined) ctx.stroke();
    };
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    oval(0, 4, 154, 88, this.theme.detail);
    oval(0, 0, 138, 74, this.theme.water, true);
    oval(-34, -20, 58, 20, 'rgba(255,255,255,0.35)');
    oval(48, 26, 30, 7, 'rgba(255,255,255,0.35)');
  }

  paintTerrace(ctx, t) {
    const { halfW, top, bottom, cliff, stairHalf } = TERRACE;
    const left = t.x - halfW;
    const topY = t.y - top;
    const lipY = t.y + bottom;
    const width = halfW * 2;

    ctx.fillStyle = 'rgba(35,31,32,0.18)';
    ctx.beginPath();
    ctx.roundRect(left - 8, topY + 30, width + 16, top + bottom + cliff - 16, 28);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillStyle = this.theme.cliff;
    ctx.beginPath();
    ctx.roundRect(left, topY, width, top + bottom + cliff, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = this.theme.terrace;
    ctx.beginPath();
    ctx.roundRect(left, topY, width, top + bottom, 26);
    ctx.fill();
    ctx.stroke();

    // Stairs up the south face
    const steps = 5;
    const stairTop = lipY - 14;
    const stepH = (cliff + 24) / steps;
    for (let i = 0; i < steps; i++) {
      ctx.fillStyle = i % 2 ? '#cfc6b6' : '#e6dfd1';
      ctx.fillRect(t.x - stairHalf, stairTop + i * stepH, stairHalf * 2, stepH);
      ctx.strokeRect(t.x - stairHalf, stairTop + i * stepH, stairHalf * 2, stepH);
    }
  }

  /** Small copy of the painted ground for the explorer map. */
  getThumbnailUrl() {
    if (!this.thumbnailUrl) {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 600;
      canvas.getContext('2d').drawImage(this.scene.textures.get(GROUND_KEY).getSourceImage(), 0, 0, 1080, 600);
      this.thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);
    }
    return this.thumbnailUrl;
  }
}
