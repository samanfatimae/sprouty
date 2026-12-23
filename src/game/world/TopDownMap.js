import Phaser from '../phaser.js';
import { WORLD_WIDTH, WORLD_HEIGHT, SEA_MARGIN, PLAY_BOUNDS, CAMERA_ZOOM, DEPTH, getTrailY } from '../config.js';
import { LITE, RENDER_SCALE } from '../device.js';
import { keepGround, takeGround } from './groundStore.js';
import { Culler } from './Culler.js';
import { THEMES, alpha, getTheme, mix } from '../art/palette.js';
import {
  BladeBatch, PLUM, WARM, blades, bough, createNoise, createNoise2, dab, fill, flower, form, inside, leaf, line, organic, plank,
  ribbon, smooth, stone, trace
} from '../art/brush.js';
import { driftLeaves, paintTree, reeds, toadstool } from '../art/flora.js';
import { paintCottage } from '../art/props.js';
import { createWorldTextures, getFog, getProp, getShadow, variantCount } from '../art/objectTextures.js';
import {
  createCanvas, createRng, landform, paintCliffs, paintFringe, paintScrub, paintSea, paintShore, paintTop
} from '../art/landscape.js';

const GROUND_KEY = 'topdown_ground';

// Things Sprouty can walk over or through
const WALKABLE_PROPS = new Set([
  'obj_flower_patch', 'obj_fallen_leaves', 'obj_starfish', 'obj_reeds', 'obj_glow_plant', 'obj_grass_tuft', 'obj_dry_grass',
  'obj_frost_grass', 'obj_fern', 'obj_autumn_fern', 'obj_moon_fern', 'obj_heather', 'obj_mushroom_brown', 'obj_dead_branch',
  'obj_shells', 'obj_pebbles', 'obj_bones'
]);
const FLAT_PROPS = new Set(['obj_fallen_leaves', 'obj_starfish', 'obj_pebbles', 'obj_shells']);
const SWAYING_PROPS = new Set(['obj_flower_patch', 'obj_reeds', 'obj_grass_tuft', 'obj_dry_grass', 'obj_frost_grass', 'obj_fern', 'obj_autumn_fern', 'obj_moon_fern', 'obj_heather']);
const BUILDINGS = new Set(['obj_barn', 'obj_cabin', 'obj_windmill', 'obj_shop_stall', 'obj_cave_entrance']);
// Rocks take on the local stone
const LOCAL_ROCK = { snow: 'obj_rock_snow', dune: 'obj_rock_sand' };

const RIVER_HALF = 78;
const BRIDGE_HALF_HEIGHT = 66;
// The small knolls; larger hills and valleys give their own size in worlds.js
const TERRACE = { w: 180, top: 130, bottom: 110, drop: 56 };
const GATE_HALF = 55; // half the width of steps and slopes

// Phones paint exactly the pixels they show. Elsewhere, 0.8 keeps the painted map under the 16.7 megapixel canvas limit of browsers
const GROUND_SCALE = LITE ? CAMERA_ZOOM * RENDER_SCALE : 0.8;
const SOFT_SCALE = LITE ? 0.35 : 1; // soft washes and foam can be painted this much smaller and stretched
const TILE = 2040; // the painted map is cut into textures this size; Phaser repeats powers of two, which bleeds at the edges
const AREA = (WORLD_WIDTH * WORLD_HEIGHT) / 7200000; // scenery counts below are per 3600x2000 of world
const CLIFF = 105; // drop from the island's top to the sea
const COAST_CLEARANCE = 150;
const CELL = 24; // coastline collider grid
const MASK = 4; // world units per land-mask pixel
const MESA_KEY = 'topdown_mesa';
const FOG_VARIANTS = 4;
const CLOUD_PARALLAX = 1.3; // clouds are nearer the camera than the ground, so they slide past faster

const boundsCache = new Map();

// Props rarely fill their canvas, so measure the drawn area for colliders and shadows
function getArtBounds({ frame, canvas, x: artX, y: artY, width, height }) {
  if (boundsCache.has(frame)) return boundsCache.get(frame);
  const { data } = canvas.getContext('2d').getImageData(artX, artY, width, height);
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
  boundsCache.set(frame, bounds);
  return bounds;
}

const ease = (t) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/**
 * Lets a course (trail or river) wander off `base`, returning a function of the distance along it.
 * It passes straight through every pin and bends around `avoid`: [along, across, radius].
 */
function meander(rng, { from, to, base, reach, wavelength, pins, avoid }) {
  const STEP = 20;
  const noise = createNoise(rng);
  const count = Math.ceil((to - from) / STEP) + 1;
  const at = (i) => from + i * STEP;
  const freedom = Array.from({ length: count }, (_, i) => Math.min(1, ...pins.map((pin) => ease((Math.abs(at(i) - pin) - 120) / 240))));
  let values = freedom.map((k, i) => base(at(i)) + Math.max(-1, Math.min(1, noise((at(i) - from) / wavelength) * 2)) * reach * k);
  const steerClear = () => {
    values = values.map((v, i) => {
      const home = base(at(i));
      for (const [along, across, r] of avoid) {
        const d = Math.abs(at(i) - along);
        if (d >= r) continue;
        const half = Math.sqrt(r * r - d * d);
        if (Math.abs(v - across) < half) v = Math.abs(home - across) < half ? home : across + Math.sign(home - across) * half;
      }
      return v;
    });
  };
  for (let pass = 0; pass < 14; pass++) {
    if (pass < 9) steerClear();
    values = values.map((v, i) => {
      const smoothed = (values[Math.max(0, i - 1)] + v * 2 + values[Math.min(count - 1, i + 1)]) / 4;
      return freedom[i] ? smoothed : base(at(i));
    });
  }
  return (t) => {
    const f = Math.max(0, Math.min(count - 1.001, (t - from) / STEP));
    const i = Math.floor(f);
    return values[i] + (values[i + 1] - values[i]) * (f - i);
  };
}

/** Shapes and paints a world's island, and owns every solid collider in it. */
export class TopDownMap {
  constructor(scene, world, missions) {
    this.scene = scene;
    this.world = world;
    this.missions = missions;
    this.theme = getTheme(world.id);
    this.themeIndex = Object.keys(THEMES).indexOf(world.id);
    this.solids = scene.physics.add.staticGroup();
    this.rng = new Phaser.Math.RandomDataGenerator([world.id]); // same scenery on every visit
    this.art = createRng(world.id);
    this.bridges = world.landforms.filter((l) => l.type === 'bridge').sort((a, b) => a.x - b.x);
    this.regions = this.buildRegions();
    this.landforms = this.buildLandforms();
    this.rimAt = this.buildRimMask();
    this.signSpots = this.placeClueSigns();
    this.culler = new Culler(scene);
    createWorldTextures(scene.textures, world.id);
    this.mesas = [];
    this.paths = [];
    this.planted = []; // [x, y, solid] of trees and clutter
    // [x, y, clearance]; tall scenery needs room below things it could hide
    this.taken = [
      ...world.props.map((p) => [p.x, p.y, 210]),
      ...world.npcs.map((p) => [p.x, p.y, 190]),
      ...world.animals.map((p) => [p.x, p.y, 190]),
      ...world.waterSources.map((p) => [p.x, p.y, 280]),
      ...world.collectibles.map((p) => [p.x, p.y, 170]),
      ...missions.map((m) => [m.plotX, m.plotY, 260]),
      ...missions.map((m) => [m.seedLocation.x, m.seedLocation.y, 190]),
      ...this.landforms.flatMap((l) => this.gatesOf(l).map((gate) => [...gate.outside, 130])),
      ...this.signSpots.map((s) => [s.x, s.y, 200])
    ];
    // Real footprints, for anything that winds between them
    this.footprints = [
      ...world.props.map((p) => [p.x, p.y - 15, BUILDINGS.has(p.key) ? 165 : 95]),
      ...world.npcs.map((p) => [p.x, p.y, 75]),
      ...world.animals.map((p) => [p.x, p.y, 75]),
      ...world.waterSources.map((p) => [p.x, p.y, 200]),
      ...missions.map((m) => [m.plotX, m.plotY, 125]),
      ...missions.map((m) => [m.seedLocation.x, m.seedLocation.y, 55]),
      ...this.signSpots.map((s) => [s.x, s.y - 20, 90])
    ];
    const around = [...this.footprints, ...this.landforms.flatMap((l) => this.circlesAround(l))];

    this.trailY = meander(this.art, {
      from: 0, to: WORLD_WIDTH, base: getTrailY, reach: 210, wavelength: 380,
      pins: this.bridges.map((b) => b.x), avoid: around
    });
    this.rivers = this.bridges.map((b) => this.buildRiver(b, around));
    this.guideSpots = this.placeGuidePosts();
    this.taken.push(...this.guideSpots.map((s) => [s.x, s.y, 210]));
    this.footprints.push(...this.guideSpots.map((s) => [s.x, s.y - 20, 90]));
    this.ponds = world.waterSources.map((ws) => ({ ...ws, shore: organic(this.art, ws.x, ws.y, this.art.range(116, 134), this.art.range(64, 76), { wobble: 0.2, count: 9, step: 6 }) }));

    this.coast = this.buildCoast();
    this.islands = this.splitByRivers(this.coast);
    this.landAt = this.buildLandMask();
    this.buildPaths();
    this.drawGround();
    this.addCoastColliders();
    this.addLandformColliders();
    this.addRiverRipples();
    this.addPondColliders();
    for (const p of world.props) this.addProp(p.key, p.x, p.y, p.scale);
    for (const n of world.npcs) this.addSolid(n.x, n.y - 8, 44, 18);
    for (const s of this.signSpots) s.solid = this.addSolid(s.x, s.y - 8, 140, 18);
    for (const s of this.guideSpots) this.addSolid(s.x, s.y - 8, 170, 18);
    for (const m of missions) this.addSolid(m.plotX, m.plotY - 6, 44, 18);
    this.addMesas();
    this.addTrees();
    this.addClutter();
    this.addSeaLife();
    this.addMist();
  }

  // --- Regions, hills and valleys ----------------------------------------------

  /** Scatters regions over a loose grid, dealing out looks so that neighbours tend to differ. */
  buildRegions() {
    const { art, theme } = this;
    const looks = [theme, ...theme.regions.map((r) => ({ ...theme, ...r }))];
    const [cols, rows] = [4, 2];
    const first = Math.floor(art.next() * looks.length);
    this.warp = [createNoise2(art), createNoise2(art)];
    return Array.from({ length: cols * rows }, (_, i) => {
      const [col, row] = [i % cols, Math.floor(i / cols)];
      return {
        x: ((col + art.range(0.2, 0.8)) / cols) * WORLD_WIDTH,
        y: ((row + art.range(0.2, 0.8)) / rows) * WORLD_HEIGHT,
        look: looks[(first + col + row * 2) % looks.length]
      };
    });
  }

  regionAt(x, y) {
    const [wx, wy] = [x + (this.warp[0](x / 260, y / 260) - 0.5) * 520, y + (this.warp[1](x / 260, y / 260) - 0.5) * 520];
    let best = null;
    let nearest = Infinity;
    for (const r of this.regions) {
      const d = (r.x - wx) ** 2 + (r.y - wy) ** 2;
      if (d < nearest) [nearest, best] = [d, r.look];
    }
    return best;
  }

  /** Colours and plants for a spot, valley floors included. */
  themeAt(x, y) {
    const l = this.landformAt(x, y);
    return l?.type === 'valley' ? l.theme : this.regionAt(x, y);
  }

  /** Raised hills and sunken valleys, outer ones first so that a knoll can stand on a hill. */
  buildLandforms() {
    const { theme } = this;
    return this.world.landforms
      .filter((l) => l.type !== 'bridge')
      .map((l) => {
        const knoll = l.type === 'terrace';
        const form = knoll ? { ...TERRACE, x: l.x, y: l.y, type: 'hill', knoll } : { ...l, top: l.h, bottom: l.h };
        form.theme = form.type === 'valley' ? { ...theme, ...theme.valley } : this.regionAt(l.x, l.y);
        form.points = knoll ? this.buildKnoll(form) : this.buildOutline(form);
        return form;
      })
      .sort((a, b) => Number(Boolean(a.knoll)) - Number(Boolean(b.knoll)));
  }

  /** Uneven rim, clockwise. Only the gaps for the steps and the slope, top and bottom, are fixed. */
  buildOutline(l) {
    const { art } = this;
    const quarter = (from, y) =>
      Array.from({ length: 5 }, (_, i) => {
        const a = from + ((i + 0.5 + art.range(-0.25, 0.25)) / 5) * (Math.PI / 2);
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const k = 1 + art.range(-0.07, 0.06);
        return [Math.sign(c) * Math.abs(c) ** 0.62 * l.w * k, Math.sign(s) * Math.abs(s) ** 0.62 * y * k];
      }).filter(([x]) => Math.abs(x) > GATE_HALF + 60);
    const g = GATE_HALF + 14;
    return smooth(
      [
        ...quarter(Math.PI, l.top), [-g, -l.top], [g, -l.top], ...quarter(Math.PI * 1.5, l.top),
        ...quarter(0, l.bottom), [g, l.bottom], [-g, l.bottom], ...quarter(Math.PI / 2, l.bottom)
      ].map(([x, y]) => [l.x + x, l.y + y]),
      10
    );
  }

  /**
   * Ways on and off: steps down the cliff that faces the viewer, and a gentle slope on the far side.
   * Hills have their steps to the south, valleys to the north.
   */
  gatesOf(l) {
    const [north, south] = [l.y - l.top, l.y + l.bottom];
    if (l.type === 'valley') {
      return [
        { kind: 'steps', outside: [l.x, north - 45], inside: [l.x, north + l.drop + 45] },
        { kind: 'slope', outside: [l.x, south + 55], inside: [l.x, south - 50] }
      ];
    }
    const steps = { kind: 'steps', outside: [l.x, south + l.drop + 32], inside: [l.x, south - 40] };
    return l.knoll ? [steps] : [steps, { kind: 'slope', outside: [l.x, north - 55], inside: [l.x, north + 50] }];
  }

  /** Circles that keep the trail and rivers off a landform. */
  circlesAround(l) {
    const fall = l.type === 'hill' ? l.drop : 0;
    const r = (l.top + l.bottom + fall) / 2 + 75;
    const reach = Math.max(0, l.w - (l.top + l.bottom) / 4);
    const count = Math.max(1, Math.ceil(reach / 60));
    return Array.from({ length: count * 2 + 1 }, (_, i) => [l.x + (i / count - 1) * reach, l.y + (l.bottom - l.top + fall) / 2, r]);
  }

  /** The highest or deepest landform whose rim encloses a spot, if any. */
  landformAt(x, y) {
    let found = null;
    for (const l of this.landforms ?? []) {
      if (Math.abs(x - l.x) > l.w * 1.15 || y < l.y - l.top * 1.15 || y > l.y + l.bottom * 1.15) continue;
      let within = false;
      l.points.forEach(([ax, ay], i) => {
        const [bx, by] = l.points[(i + 1) % l.points.length];
        if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) within = !within;
      });
      if (within) found = l;
    }
    return found;
  }

  /** Edges with a rock face below them: a hill's southern rim or a valley's northern one. */
  wallsOf(l) {
    return l.points
      .map((a, i) => [a, l.points[(i + 1) % l.points.length]])
      .filter(([a, b]) => (l.type === 'hill' ? b[0] < a[0] : b[0] >= a[0]));
  }

  /** Marks rims and rock faces: 2 on or right beside them, 1 close by, 0 elsewhere. */
  buildRimMask() {
    const [width, height] = [WORLD_WIDTH / MASK, WORLD_HEIGHT / MASK];
    const ctx = createCanvas(width, height).getContext('2d');
    ctx.scale(1 / MASK, 1 / MASK);
    for (const [color, reach] of [['#ff0000', 58], ['#00ff00', 20]]) {
      for (const l of this.landforms) {
        ctx.fillStyle = ctx.strokeStyle = color;
        ctx.lineWidth = reach * 2;
        ctx.lineJoin = 'round';
        const shapes = [l.points, ...this.wallsOf(l).map(([a, b]) => [a, b, [b[0], b[1] + l.drop], [a[0], a[1] + l.drop]])];
        for (const points of shapes) {
          ctx.beginPath();
          points.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.closePath();
          ctx.stroke();
          if (points !== l.points) ctx.fill();
        }
      }
    }
    const { data } = ctx.getImageData(0, 0, width, height);
    return (x, y) => {
      const [col, row] = [Math.floor(x / MASK), Math.floor(y / MASK)];
      if (col < 0 || row < 0 || col >= width || row >= height) return 0;
      const i = (row * width + col) * 4;
      return data[i + 3] < 128 ? 0 : data[i + 1] > 127 ? 2 : 1;
    };
  }

  /** One board per hidden seed: beside it, at the foot of its hill, or at the near end of its bridge. */
  placeClueSigns() {
    const { world, missions } = this;
    const busy = [
      ...world.props.map((p) => [p.x, p.y, BUILDINGS.has(p.key) ? 230 : 150]),
      ...world.npcs.map((p) => [p.x, p.y, 150]),
      ...world.animals.map((p) => [p.x, p.y, 150]),
      ...world.waterSources.map((p) => [p.x, p.y, 270]),
      ...world.collectibles.map((p) => [p.x, p.y, 120]),
      ...missions.map((m) => [m.plotX, m.plotY, 230]),
      ...missions.map((m) => [m.seedLocation.x, m.seedLocation.y, 105])
    ];
    return missions.map((mission) => {
      const { x, y } = mission.seedLocation;
      const bridge = this.bridges.find((b) => Math.abs(b.x - x) < 130 && Math.abs(b.y - y) < 80);
      const hill = this.landformAt(x, y);
      const spots = [];
      if (bridge) for (const dx of [-255, 255, -330, 330]) for (const dy of [-120, 150]) spots.push([bridge.x + dx, bridge.y + dy]);
      else {
        if (hill?.knoll) for (const dx of [175, -175]) for (const dy of [10, 45]) spots.push([hill.x + dx, hill.y + hill.bottom + hill.drop + dy]);
        for (let r = 130; r < 420; r += 30) for (const a of [-0.5, 0.35, -1.1, 0.9, -2.2, 2.4, -1.6, 1.6, 3.1]) spots.push([x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r]);
      }
      const open = (k) => ([sx, sy]) =>
        [-105, 0, 105].every((dx) => this.rimAt(sx + dx, sy) < 2) &&
        (bridge || this.bridges.every((b) => Math.abs(b.x - sx) > 260)) &&
        busy.every(([bx, by, r]) => Math.hypot(bx - sx, (by - sy) * 1.3) > r * k);
      const [sx, sy] = spots.find(open(1)) || spots.find(open(0.75)) || spots.find(open(0.5)) || spots[0];
      busy.push([sx, sy, 260]);
      return { x: Math.round(sx), y: Math.round(sy), mission };
    });
  }

  /** Boards along the trail that point to whatever Sprouty should do next. */
  placeGuidePosts() {
    const posts = [];
    for (let i = 0; i < 3; i++) {
      const goal = 700 + i * ((WORLD_WIDTH - 1400) / 2);
      search: for (let d = 0; d < 600; d += 30) {
        for (const x of [goal + d, goal - d]) {
          for (const dy of [-85, 175]) {
            const y = this.trailY(x) + dy;
            const clear =
              x > 300 && x < WORLD_WIDTH - 300 && !this.isNearRiver(x, 190, y) && [-140, 0, 140].every((dx) => !this.rimAt(x + dx, y)) &&
              [-130, 0, 130].every((dx) => { const t = this.trailY(x + dx); return dy < 0 ? t - y > 52 : y - t > 125; }) &&
              this.footprints.every(([fx, fy, r]) => Math.hypot(fx - x, fy - (y - 40)) > r + 110);
            if (!clear) continue;
            posts.push({ x: Math.round(x), y: Math.round(y) });
            break search;
          }
        }
      }
    }
    return posts;
  }

  // --- Island shape ----------------------------------------------------------

  /** Ragged coastline (clockwise) that always keeps clear of everything the player needs to reach. */
  buildCoast() {
    const { left, right, top, bottom } = PLAY_BOUNDS;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const keep = this.taken.map(([x, y]) => [x, y, COAST_CLEARANCE]);
    for (const l of this.landforms) {
      const fall = l.type === 'hill' ? l.drop : 0;
      for (const k of [-1, -0.5, 0, 0.5, 1]) keep.push([l.x + k * l.w, l.y - l.top + 10, 110], [l.x + k * l.w, l.y + l.bottom + fall, 110]);
    }
    for (let x = 190; x <= WORLD_WIDTH - 190; x += 60) keep.push([x, this.trailY(x), 130]);

    const count = 68;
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
      const depth = this.art.next() < 0.6 ? this.art.range(150, 520) : this.art.range(-60, 90);
      let reached = 100;
      for (let outset = 100; outset >= -depth; outset -= 10) {
        const [ex, ey] = edge(i, outset);
        if (keep.some(([x, y, r]) => Math.hypot(x - ex, y - ey) < r)) break;
        reached = outset;
      }
      return reached;
    });
    // Coves widen gradually instead of cutting in as spikes; this only ever adds land
    const SLOPE = 105;
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < count; i++) {
        const neighbours = Math.max(outsets[(i + 1) % count], outsets[(i + count - 1) % count]);
        outsets[i] = Math.max(outsets[i], neighbours - SLOPE);
      }
    }
    this.headlands = outsets.map((outset, i) => edge(i, outset));
    // Curves between the headlands, then small nicks and knuckles along the rock
    const curve = smooth(this.headlands, 13);
    const noise = createNoise(this.art);
    const total = curve.length;
    return curve.map(([x, y], i) => {
      const [ax, ay] = curve[(i + total - 1) % total];
      const [bx, by] = curve[(i + 1) % total];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const fade = Math.min(1, i / 12, (total - i) / 12); // so the loop closes cleanly
      const push = (noise(i / 9) * 15 + noise(i / 2.6 + 90) * 6) * fade;
      return [x + ((by - ay) / len) * push, y - ((bx - ax) / len) * push];
    });
  }

  buildRiver(b, around) {
    const course = meander(this.art, {
      from: -100, to: WORLD_HEIGHT + 200, base: () => b.x, reach: 210, wavelength: 300, pins: [b.y],
      avoid: around.filter(([x]) => Math.abs(x - b.x) > RIVER_HALF).map(([x, y, r]) => [y, x, r + RIVER_HALF + 22])
    });
    const swell = createNoise(this.art);
    const free = (y) => ease((Math.abs(y - b.y) - 100) / 160);
    return {
      course,
      half: (y, side) => RIVER_HALF + 6 + (swell(y / 130 + side * 50) * 17 + swell(y / 37 + side * 90) * 5) * free(y)
    };
  }

  riverEdge(b, side, y) {
    const river = this.rivers[this.bridges.indexOf(b)];
    return river.course(y) + side * river.half(y, side);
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
      const within = dense.map((p) => !beyondEast(p) && !beyondWest(p));
      const start = within.findIndex((ok, k) => ok && !within[(k + dense.length - 1) % dense.length]);
      const from = Math.max(0, start);
      const points = [];
      for (let k = 0; k < dense.length; k++) {
        const at = (from + k) % dense.length;
        const p = dense[at];
        const leaving = within[at] && !within[(at + 1) % dense.length];
        const entering = within[at] && !within[(at + dense.length - 1) % dense.length];
        if (within[at] && (p.corner || leaving || entering)) points.push([p.x, p.y]);
        if (!leaving) continue;
        // Follow the river bank to where the coast resumes
        const out = dense[(at + 1) % dense.length];
        let back = at + 1;
        while (!within[back % dense.length]) back++;
        const endY = dense[back % dense.length].y;
        const [river, side] = beyondEast(out) ? [east, -1] : [west, 1];
        const steps = Math.max(1, Math.round(Math.abs(endY - p.y) / 14));
        for (let n = 1; n < steps; n++) {
          const y = p.y + ((endY - p.y) * n) / steps;
          points.push([this.riverEdge(river, side, y), y]);
        }
      }
      pieces.push(points);
    }
    return pieces;
  }

  /** Knoll with an uneven rim; only the gap at the steps is fixed. */
  buildKnoll(t) {
    const { w: halfW, top, bottom } = TERRACE;
    const stairHalf = GATE_HALF;
    const j = (d) => this.art.range(-d, d) * 1.6;
    const w = halfW + this.art.range(0, 18);
    const e = halfW + this.art.range(0, 18);
    return smooth(
      [
        [-w + 26 + j(14), -top + 26 + j(10)], [-w * 0.45 + j(18), -top + j(12)], [e * 0.1 + j(20), -top - 6 + j(14)], [e * 0.55 + j(18), -top + 4 + j(12)],
        [e - 14 + j(10), -top + 42 + j(12)], [e + 4 + j(12), -14 + j(18)], [e - 6 + j(8), bottom - 38 + j(8)], [e * 0.62 + j(12), bottom - 2 + j(6)],
        [stairHalf + 12, bottom + 3], [-stairHalf - 12, bottom + 3], [-w * 0.64 + j(12), bottom + j(6)], [-w + 8 + j(8), bottom - 36 + j(8)], [-w - 2 + j(12), -8 + j(18)]
      ].map(([x, y]) => [t.x + x, t.y + y]),
      10
    );
  }

  /** Footpaths that branch off the trail (or each other) to everything worth visiting. */
  buildPaths() {
    const { art, world } = this;
    const trail = [];
    for (let x = 150; x <= WORLD_WIDTH - 150; x += 20) trail.push([x, this.trailY(x)]);
    this.paths.push({ points: trail, width: 78 });

    // Inside a hill or valley, paths start from its gates instead of the trail
    const starts = new Map([[null, this.paths]]);
    for (const l of this.landforms) {
      const gates = this.gatesOf(l);
      starts.set(l, gates.map((gate) => ({ points: [gate.inside] })));
      for (const { kind, outside, inside: [ix, iy] } of gates) {
        if (kind === 'steps') continue;
        const [ox, oy] = outside;
        this.paths.push({ points: smooth([[ox, oy], [ox + art.range(-6, 6), (oy + iy) / 2], [ix, iy]], 12, false), width: 78, on: l, slope: true });
      }
    }

    const goals = [
      ...this.missions.map((m) => [m.plotX, m.plotY + 45]),
      ...world.npcs.map((n) => [n.x, n.y + 26]),
      ...this.ponds.map((p) => [p.x + art.range(-60, 60), p.y + 112]),
      ...this.landforms.flatMap((l) => this.gatesOf(l).map((gate) => gate.outside)),
      ...this.landforms.filter((l) => !l.knoll).map((l) => this.gatesOf(l)[1].inside), // a way right across
      ...world.props.filter((p) => BUILDINGS.has(p.key)).map((p) => [p.x, p.y + 28])
    ].sort((a, b) => Math.abs(a[1] - this.trailY(a[0])) - Math.abs(b[1] - this.trailY(b[0])));

    for (const [gx, gy] of goals) {
      let best = null;
      const on = this.landformAt(gx, gy);
      const from = starts.get(on);
      for (let attempt = 0; attempt < 40; attempt++) {
        const path = attempt % 3 && !on ? from[0] : art.pick(from);
        if (path.on && path.on !== on) continue;
        const near = on ? path.points : path.points.filter(([x, y]) => Math.hypot(x - gx, y - gy) < Math.abs(gy - this.trailY(gx)) + 260);
        if (!near.length) continue;
        const [sx, sy] = art.pick(near);
        const len = Math.hypot(gx - sx, gy - sy);
        const [nx, ny] = [-(gy - sy) / len, (gx - sx) / len];
        if (len < 60) {
          if (on && len < 1) continue; // the gate itself; try for the far one
          best = { score: 0, points: null };
          break;
        }
        // Swing out one way, then usually back the other, with a few smaller kinks
        const swing = art.pick([-1, 1]) * art.range(0.12, 0.3) * len;
        const back = swing * art.range(-0.9, 0.5);
        const count = Math.max(3, Math.round(len / 75));
        const mids = Array.from({ length: count - 1 }, (_, i) => {
          const t = (i + 1) / count;
          const out = Math.sin(Math.PI * t) * (swing * (1 - t) + back * t) * 1.5 + art.range(-13, 13);
          return [sx + (gx - sx) * t + nx * out, sy + (gy - sy) * t + ny * out];
        });
        const points = smooth([[sx, sy], ...mids, [gx, gy]], 16, false);
        let blocked = 0;
        for (const [x, y] of points) {
          if (!this.isLand(x, y, 30)) blocked += 9;
          if (this.rimAt(x, y) === 2) blocked += 3;
          if (Math.hypot(x - gx, y - gy) < 70) continue;
          for (const [ox, oy, r] of this.footprints) if (Math.hypot(ox - x, oy - y) < r * 0.8 && Math.hypot(ox - gx, oy - gy) > 110) blocked += 1;
        }
        const score = blocked * 60 + len;
        if (!best || score < best.score) best = { score, points, blocked };
      }
      if (!best?.points || best.blocked >= 4) continue;
      const path = { points: best.points, width: art.range(30, 46), on };
      this.paths.push(path);
      if (on) from.push(path);
    }
  }

  onPath(x, y, margin, paths = this.paths) {
    return paths.some(({ points, width }) => points.some(([px, py]) => Math.abs(px - x) < width / 2 + margin && Math.abs(py - y) < width / 2 + margin));
  }

  /** What is underfoot: 'wood' or 'stone' on bridges and steps, 'path' on worn earth, else the local ground. */
  surfaceAt(x, y) {
    const bridge = this.bridges.find((b) => Math.abs(b.x - x) < RIVER_HALF + 40 && Math.abs(b.y - y) < BRIDGE_HALF_HEIGHT + 6);
    if (bridge) return bridge.material === 'stone' ? 'stone' : 'wood';
    for (const l of this.landforms) {
      const rim = l.type === 'valley' ? l.y - l.top : l.y + l.bottom;
      if (Math.abs(x - l.x) < GATE_HALF + 12 && y > rim - 14 && y < rim + l.drop + 10) return 'stone';
    }
    const l = this.landformAt(x, y);
    // Hills and valleys are painted over any path that runs beneath them
    if (this.onPath(x, y, 0, l ? this.paths.filter((p) => p.on === l) : this.paths)) return 'path';
    return this.groundThemeAt(x, y).ground;
  }

  /** The look the ground was painted with, hilltops and valley floors included. */
  groundThemeAt(x, y) {
    return (this.landformAt(x, y) || {}).theme || this.regionAt(x, y);
  }

  /** Low-resolution picture of the land, so asking whether a spot is dry costs one lookup. */
  buildLandMask() {
    const width = WORLD_WIDTH / MASK;
    const height = WORLD_HEIGHT / MASK;
    const ctx = createCanvas(width, height).getContext('2d');
    for (const points of this.islands) fill(ctx, '#000000', points.map(([x, y]) => [x / MASK, y / MASK]));
    const { data } = ctx.getImageData(0, 0, width, height);
    return (x, y) => {
      const [col, row] = [Math.floor(x / MASK), Math.floor(y / MASK)];
      return col >= 0 && row >= 0 && col < width && row < height && data[(row * width + col) * 4 + 3] > 127;
    };
  }

  isLand(x, y, margin = 0) {
    const { landAt } = this;
    if (!margin) return landAt(x, y);
    return landAt(x - margin, y) && landAt(x + margin, y) && landAt(x, y - margin) && landAt(x, y + margin);
  }

  /** Western end of the trail, a safe step in from wherever the coast happens to be. */
  getStart() {
    let x = 190;
    while (!this.isLand(x, this.trailY(x), 60)) x += 10;
    return [x, this.trailY(x)];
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
    const zone = new Phaser.GameObjects.Zone(this.scene, x, y, width, height); // never drawn, so kept off the display list
    this.scene.physics.add.existing(zone, true);
    this.solids.add(zone);
    return zone;
  }

  /** Variant is random but repeatable, except where a world has its own version. */
  pickVariant(key) {
    if (key === 'obj_shop_stall') return this.themeIndex;
    if (key === 'obj_cabin') return this.world.id === 'mountain_valley' ? 1 : 0;
    if (key === 'obj_stone_pillar' && this.world.id === 'mountain_valley') return 1;
    return this.rng.between(0, variantCount(key) - 1);
  }

  addShadow(x, y, width, height, opacity = 0.2) {
    const shape = getShadow(this.scene.textures, this.rng.between(0, 5));
    const shadow = this.scene.add
      .image(x, y, shape.texture, shape.frame)
      .setDisplaySize(width, height)
      .setAlpha(opacity)
      .setDepth(DEPTH.FLAT);
    this.culler.add(shadow);
  }

  addProp(name, x, y, scale = 1) {
    const { scene, rng } = this;
    const key = /^obj_rock_(large|small)$/.test(name) ? LOCAL_ROCK[this.theme.ground] || name : name;
    const { texture, frame, art, originX, originY } = getProp(scene.textures, key, this.pickVariant(key));
    const width = getArtBounds(art).width * scale;
    const flat = FLAT_PROPS.has(key);
    if (!flat) this.addShadow(x + 5, y - 2, width * 1.05, Math.min(44, width * 0.3));
    const image = scene.add.image(x, y, texture, frame).setOrigin(originX, originY).setScale(scale).setDepth(flat ? DEPTH.FLAT : DEPTH.ENTITY + y);
    let tween = null;
    if (SWAYING_PROPS.has(key)) {
      tween = scene.tweens.add({
        targets: image, angle: { from: -1.6, to: 1.6 }, duration: rng.between(1700, 2800), delay: rng.between(0, 1500), yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
      });
    }

    this.culler.add(image, { tween, sway: 10 });

    if (WALKABLE_PROPS.has(key)) return image;
    if (key === 'obj_stone_arch_ruin') {
      // Two legs, so the archway itself stays open
      for (const side of [-1, 1]) this.addSolid(x + side * 74 * scale, y - 10, 46 * scale, 22);
      return image;
    }
    const depth = BUILDINGS.has(key) ? 60 : 26;
    this.addSolid(x, y - depth / 2, Math.max(28, width * 0.82), depth);
    return image;
  }

  /** `name` may pin a variant, as in 'obj_tree_round:5'. */
  addTree(name, x, y, scale) {
    const [key, variant] = name.split(':');
    const { texture, frame, art, originX, originY } = getProp(this.scene.textures, key, variant ? Number(variant) : this.rng.between(0, variantCount(key) - 1));
    const width = getArtBounds(art).width * scale;
    this.addShadow(x + 8, y - 3, width * 0.95, 46);
    const flip = this.rng.frac() < 0.5;
    this.culler.add(this.scene.add.image(x, y, texture, frame).setOrigin(originX, originY).setScale(scale).setFlipX(flip).setDepth(DEPTH.ENTITY + y));
    this.addSolid(x, y - 10, 44, 22);
    this.planted.push([x, y, true]);
  }

  /** Stacks thin bodies so the collider follows the shoreline. */
  addPondColliders() {
    const ROW = 14;
    for (const { shore } of this.ponds) {
      const ys = shore.map((p) => p[1]);
      for (let y = Math.min(...ys) + 10; y < Math.max(...ys) - 8; y += ROW) {
        const xs = shore.filter((p) => Math.abs(p[1] - y) < ROW).map((p) => p[0]);
        const [left, right] = [Math.min(...xs) + 10, Math.max(...xs) - 10];
        if (right - left > 12) this.addSolid((left + right) / 2, y, right - left, ROW);
      }
    }
  }

  /** Rock faces are solid from rim to foot, other rims are a thin line; steps and slopes stay open. */
  addLandformColliders() {
    for (const l of this.landforms) {
      const walls = new Set(this.wallsOf(l).map(([a]) => a));
      l.points.forEach((a, i) => {
        const b = l.points[(i + 1) % l.points.length];
        const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const atGate = Math.abs(x - l.x) < GATE_HALF && !(l.knoll && y < l.y);
        if (atGate) return;
        if (walls.has(a)) this.addSolid(x, Math.min(a[1], b[1]) + l.drop / 2, Math.abs(a[0] - b[0]) + 4, l.drop);
        else this.addSolid(x, y, 18, 18);
      });
    }
  }

  addRiverRipples() {
    this.bridges.forEach((b, n) => {
      const { course } = this.rivers[n];
      for (let i = 0; i < 24; i++) {
        const y = 230 + (i / 24) * (WORLD_HEIGHT - 370);
        if (y > b.y - BRIDGE_HALF_HEIGHT - 190 && y < b.y + BRIDGE_HALF_HEIGHT + 50) continue;
        const drift = this.rng.between(-40, 40);
        const w = this.rng.between(10, 26);
        const ripple = this.scene.add.graphics({ x: course(y) + drift, y }).setDepth(DEPTH.WATER);
        ripple.lineStyle(3, 0xffffff, 0.8).beginPath();
        ripple.moveTo(-w, 2).lineTo(-w * 0.5, -1).lineTo(0, -2.5).lineTo(w * 0.4, -1).lineTo(w, 3).strokePath();
        const tween = this.scene.tweens.add({
          targets: ripple,
          y: y + 110,
          x: course(y + 110) + drift,
          alpha: { from: 0.6, to: 0 },
          duration: this.rng.between(3600, 5200),
          delay: this.rng.between(0, 3000),
          repeat: -1
        });
        const across = [ripple.x, course(y + 110) + drift];
        this.culler.add(ripple, { tween, box: [Math.min(...across) - w, y - 5, Math.max(...across) + w, y + 115] });
      }
    });
  }

  isNearRiver(x, margin, y) {
    return this.bridges.some((b, i) => Math.abs((y === undefined ? b.x : this.rivers[i].course(y)) - x) < RIVER_HALF + margin);
  }

  // Open ground away from paths, rivers and everything interactive
  isFree(x, y, { coast, path, clearance, lift = 0, gap, looseness = 1 }) {
    if (y < PLAY_BOUNDS.top + 40 || this.isNearRiver(x, coast + 30, y) || !this.isLand(x, y, coast) || this.rimAt(x, y)) return false;
    if (this.onPath(x, y - lift, path) || (lift && this.onPath(x, y, 34))) return false;
    if (this.taken.some(([tx, ty, r]) => Math.hypot(tx - x, ty - (y - lift)) < r * looseness + clearance)) return false;
    return this.planted.every(([px, py, solid]) => Math.hypot(px - x, (py - y) * 1.25) > (solid ? gap : gap * 0.55));
  }

  randomSpot(rules) {
    const x = this.rng.between(PLAY_BOUNDS.left, PLAY_BOUNDS.right);
    const y = this.rng.between(PLAY_BOUNDS.top + 40, PLAY_BOUNDS.bottom);
    return this.isFree(x, y, rules) ? [x, y] : null;
  }

  // Leaves a way all round, and never hides the trail or anything interactive
  canFitMesa(x, y, rx, ry, rise) {
    const hiddenTop = y - ry - rise - 140; // rooftops and plot labels included
    const front = y + ry + 100;
    if (this.isNearRiver(x, rx + 60, y)) return false;
    for (const dx of [-rx - 60, 0, rx + 60]) {
      if (!this.isLand(x + dx, y - ry - 60) || !this.isLand(x + dx, y + ry + 60)) return false;
      const trail = this.trailY(x + dx);
      if (trail > hiddenTop + 60 && trail < front + 10) return false;
    }
    if (this.paths.some(({ points }) => points.some(([px, py]) => Math.abs(px - x) < rx + 45 && py > y - ry - 50 && py < front - 30))) return false;
    if (this.taken.some(([tx, ty]) => Math.abs(tx - x) < rx + 120 && ty > hiddenTop && ty < front)) return false;
    if (this.landforms.some((l) => Math.abs(l.x - x) < rx + l.w + 70 && l.y + l.bottom + l.drop + 70 > hiddenTop && l.y - l.top - 60 < front)) return false;
    return this.mesas.every((m) => Math.abs(m.x - x) > rx + m.rx + 90 || Math.abs(m.y - y) > ry + m.ry + 260);
  }

  /** Tall outcrops, each dressed differently. Too steep to climb, so they are solid. */
  addMesas() {
    const { textures } = this.scene;
    const { art } = this;
    const dressings = this.rng.shuffle(['cottage', 'grove', 'ruin', 'hamlet', 'garden', 'cottage', 'grove', 'ruin', 'garden', 'grove', 'hamlet']);
    for (let i = 0; i < 12000 && this.mesas.length < dressings.length; i++) {
      const dressing = dressings[this.mesas.length];
      const rx = this.rng.between(dressing === 'hamlet' && i < 900 ? 130 : 84, 165);
      const ry = this.rng.between(46, 78);
      const rise = this.rng.between(70, 190);
      const x = this.rng.between(PLAY_BOUNDS.left, PLAY_BOUNDS.right);
      const y = this.rng.between(PLAY_BOUNDS.top + 100, PLAY_BOUNDS.bottom);
      if (!this.canFitMesa(x, y, rx, ry, rise)) continue;
      const theme = this.regionAt(x, y);
      const key = `${MESA_KEY}_${this.mesas.length}`;
      if (textures.exists(key)) textures.remove(key);
      const width = rx * 2 + 120;
      const height = ry * 2 + rise + 190;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      const cx = width / 2;
      const topY = height - rise - ry - 30;
      const points = landform(art, cx, topY, rx, ry, 5);
      // A lower shelf leaning against some of them
      if (art.next() < 0.6) {
        const side = art.pick([-1, 1]);
        const drop = rise * art.range(0.35, 0.6);
        const shelf = landform(art, cx + side * rx * 0.5, topY + drop + ry * 0.35, rx * 0.55, ry * 0.75, 5);
        paintCliffs(ctx, points, rise, theme, art);
        paintCliffs(ctx, shelf, rise - drop, theme, art);
        paintTop(ctx, shelf, theme, art, 10);
        for (let k = 0; k < 4; k++) paintScrub(ctx, cx + side * rx * art.range(0.3, 0.8), topY + drop + ry * art.range(0.5, 0.9), 17, theme.scrub, art);
      } else paintCliffs(ctx, points, rise, theme, art);
      paintTop(ctx, points, theme, art, 12);
      inside(ctx, points, () => this.paintTurf(ctx, cx - rx, topY - ry, rx * 2, ry * 2, 130, theme));
      for (let k = 0; k < 7; k++) paintScrub(ctx, cx + art.range(-0.75, 0.75) * rx, topY + art.range(-0.65, 0.5) * ry, art.range(13, 24), theme.scrub, art);

      const stamp = (name, dx, dy, scale) => {
        const { art: img, originX, originY } = getProp(textures, name, Math.floor(art.next() * variantCount(name)));
        ctx.drawImage(img.canvas, img.x, img.y, img.width, img.height, cx + dx * rx - img.width * originX * scale, topY + dy * ry - img.height * originY * scale, img.width * scale, img.height * scale);
      };
      const tree = (dx, dy) => paintTree(ctx, cx + dx * rx, topY + dy * ry, art.range(92, 138), theme, art);
      if (dressing === 'cottage') {
        tree(-0.68, -0.05);
        paintCottage(ctx, cx - 2, topY + 12, art.range(74, 88), theme, art, { timber: art.next() < 0.5 });
      } else if (dressing === 'hamlet') {
        tree(0.05, -0.4);
        paintCottage(ctx, cx - 38, topY + 6, 74, theme, art);
        paintCottage(ctx, cx + 62, topY + 36, 62, theme, art, { timber: true });
      } else if (dressing === 'ruin') {
        stamp('obj_stone_pillar', -0.48, -0.1, 0.55);
        stamp('obj_stone_arch_ruin', 0.12, 0.1, 0.5);
        stamp('obj_stone_pillar', 0.68, 0.2, 0.42);
      } else if (dressing === 'garden') {
        tree(0.55, -0.2);
        stamp('obj_flower_patch', -0.5, 0, 0.75);
        stamp('obj_wooden_fence', 0, 0.42, 0.7);
        stamp('obj_bush', 0.1, -0.1, 0.55);
      } else for (const [dx, dy] of [[-0.1, -0.5], [-0.55, -0.15], [0.45, -0.2], [0.05, 0.3]]) tree(dx + art.range(-0.1, 0.1), dy);
      textures.addCanvas(key, canvas);

      // Its base outline sits `rise` below the top, centred on (x, y)
      this.addShadow(x + 16, y + 14, rx * 2.35, ry * 2.4, 0.24);
      const image = this.scene.add
        .image(x, y + ry + 30, key)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH.ENTITY + y + ry * 0.7);
      this.addSolid(x, y, rx * 1.9, ry * 1.2);
      this.addSolid(x, y, rx * 1.3, ry * 1.9);
      this.culler.add(image);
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

  /** Loose groves with a few loners between them. */
  addTrees() {
    const { rng } = this;
    const rules = { coast: 50, path: 58, clearance: 0, lift: 60, gap: 88 };
    const plant = (x, y) => this.addTree(rng.pick(this.themeAt(x, y).trees), x, y, rng.realInRange(0.5, 1));
    for (let i = 0, groves = 0; i < 900 * AREA && groves < 14 * AREA; i++) {
      const spot = this.randomSpot({ ...rules, gap: 260 });
      if (!spot) continue;
      groves++;
      plant(...spot);
      const size = rng.between(2, 7);
      for (let n = 0, tries = 0; n < size && tries < 40; tries++) {
        const angle = rng.realInRange(0, Math.PI * 2);
        const reach = rng.realInRange(85, 95 + size * 26);
        const [x, y] = [spot[0] + Math.cos(angle) * reach * 1.2, spot[1] + Math.sin(angle) * reach * 0.8];
        if (!this.isFree(x, y, rules)) continue;
        plant(x, y);
        n++;
      }
    }
    for (let i = 0, n = 0; i < 700 * AREA && n < 16 * AREA; i++) {
      const spot = this.randomSpot({ ...rules, gap: 170 });
      if (!spot) continue;
      plant(...spot);
      n++;
    }
  }

  /** Ferns, stones, logs and other small finds, in uneven patches. Landmarks named in clues are never repeated. */
  addClutter() {
    const { rng, world } = this;
    const landmarks = new Set(world.props.map((p) => p.key).filter((k) => !SWAYING_PROPS.has(k)));
    const bags = new Map();
    const bagFor = ({ decor }) => {
      if (!bags.has(decor)) bags.set(decor, Object.entries(decor).filter(([k]) => !landmarks.has(k)).flatMap(([k, weight]) => Array(weight).fill(k)));
      return bags.get(decor);
    };
    const place = (key, x, y) => {
      const solid = !WALKABLE_PROPS.has(key);
      if (!this.isFree(x, y, { coast: 26, path: solid ? 42 : 16, clearance: 0, gap: solid ? 105 : 62, looseness: solid ? 0.62 : 0.5 })) return false;
      this.addProp(key, x, y, rng.realInRange(solid ? 0.5 : 0.45, solid ? 0.95 : 0.85));
      this.planted.push([x, y, solid]);
      return true;
    };
    for (let i = 0, n = 0; i < 4500 * AREA && n < 200 * AREA; i++) {
      const x = rng.between(PLAY_BOUNDS.left, PLAY_BOUNDS.right);
      const y = rng.between(PLAY_BOUNDS.top, PLAY_BOUNDS.bottom);
      const bag = bagFor(this.themeAt(x, y));
      const key = rng.pick(bag);
      if (!place(key, x, y)) continue;
      n++;
      if (!WALKABLE_PROPS.has(key)) continue;
      // Plants like company
      for (let k = rng.between(0, 4); k > 0; k--) {
        if (place(rng.frac() < 0.75 ? key : rng.pick(bag), x + rng.between(-95, 95), y + rng.between(-62, 62))) n++;
      }
    }
  }

  // --- Sea and air -------------------------------------------------------------

  addSeaLife() {
    const { scene, world, rng } = this;
    const { x: mx, y: my } = SEA_MARGIN;
    for (let i = 0; i < 40; i++) {
      const side = i % 4;
      const x = side === 0 ? -rng.between(110, mx - 60) : side === 1 ? WORLD_WIDTH + rng.between(110, mx - 60) : rng.between(0, WORLD_WIDTH);
      const y = side === 2 ? -rng.between(110, my - 60) : side === 3 ? WORLD_HEIGHT + rng.between(220, my - 40) : rng.between(0, WORLD_HEIGHT);
      const rock = scene.add
        .image(x, y, `${world.id}_sea_rock_${rng.between(0, 5)}`)
        .setOrigin(0.5, 0.75)
        .setScale(rng.realInRange(0.4, 1.25))
        .setFlipX(rng.frac() < 0.5)
        .setDepth(DEPTH.FLAT);
      const tween = scene.tweens.add({ targets: rock, y: y + 5, duration: rng.between(1800, 2600), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.culler.add(rock, { tween, sway: 5 });
    }

    // Boats pass along the north and south shores
    const lanes = [[-110, 1], [-280, -1], [WORLD_HEIGHT + 310, -1], [WORLD_HEIGHT + 400, 1]];
    lanes.forEach(([y, dir], i) => {
      const from = dir > 0 ? -mx - 400 : WORLD_WIDTH + mx + 400;
      const to = dir > 0 ? WORLD_WIDTH + mx + 400 : -mx - 400;
      const boat = scene.add.image(from, y, `${world.id}_boat_${i % 2}`).setOrigin(0.5, 0.75).setFlipX(dir < 0).setDepth(DEPTH.FLAT);
      this.culler.addMoving(boat);
      const sail = scene.tweens.add({ targets: boat, x: to, duration: 135000 + i * 9000, repeat: -1 });
      sail.seek(rng.between(8000, 80000));
      scene.tweens.add({ targets: boat, y: y + rng.between(-16, 16), angle: { from: -1.2, to: 1.2 }, duration: rng.between(2100, 3100), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  /** One bank of fog, drifting slowly back and forth. Tweens that seek() need an explicit `from`, or they start at 0. */
  addFogBank(x, y, width, height, opacity, depth) {
    const { scene, rng } = this;
    const sway = width * rng.realInRange(0.08, 0.16) * rng.sign();
    const { texture, frame } = getFog(scene.textures, this.world.id, rng.between(0, FOG_VARIANTS - 1));
    const bank = scene.add
      .image(x - sway, y, texture, frame)
      .setDisplaySize(width, height)
      .setFlipX(rng.frac() < 0.5)
      .setDepth(depth);
    const tween = scene.tweens.add({ targets: bank, x: { from: x - sway, to: x + sway }, alpha: { from: opacity, to: opacity * 0.65 }, duration: rng.between(14000, 24000), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    tween.seek(rng.between(0, 20000));
    this.culler.add(bank, { tween, sway: Math.abs(sway) * 2 });
  }

  /** Fog at several heights: on the sea below the cliffs, around the mesas' feet, and as clouds overhead. */
  addMist() {
    this.addSeaFog();
    this.addLowMist();
    this.addClouds();
    this.addHaze();
  }

  addSeaFog() {
    const { rng } = this;
    const { x: mx, y: my } = SEA_MARGIN;
    const depth = DEPTH.FLAT + 1; // over boats and sea rocks, under everything standing on the island
    // Pooled against the cliffs, leaving their tops clear
    this.headlands.forEach(([x, y], i) => {
      const angle = (i / this.headlands.length) * Math.PI * 2;
      const drop = Math.max(0, Math.sin(angle)) * CLIFF;
      const width = rng.between(420, 640);
      this.addFogBank(x + Math.cos(angle) * 230, y + Math.sin(angle) * 120 + drop, width, width * 0.36, rng.realInRange(0.55, 0.8), depth);
    });
    // Thick along the rim of the map, so the sea seems to go on beyond it
    const rim = (x, y) => this.addFogBank(x, y, rng.between(1000, 1400), rng.between(420, 560), rng.realInRange(0.6, 0.8), depth);
    for (let x = -mx; x <= WORLD_WIDTH + mx; x += 430) {
      rim(x, -my + rng.between(-20, 70));
      rim(x, WORLD_HEIGHT + my - rng.between(-20, 50));
    }
    for (let y = -my + 260; y < WORLD_HEIGHT + my - 200; y += 270) {
      rim(-mx + rng.between(-80, 40), y);
      rim(WORLD_WIDTH + mx - rng.between(-80, 40), y);
    }
  }

  addLowMist() {
    const { rng } = this;
    for (const m of this.mesas) {
      this.addFogBank(m.x, m.y + m.ry + 4, m.rx * 3.2, 130, 0.9, m.image.depth + 0.5);
    }
    for (const l of this.landforms) {
      if (l.type === 'valley') this.addFogBank(l.x, l.y + l.drop * 0.4, l.w * 1.7, l.top * 1.3, 0.38, DEPTH.WATER + 0.5);
    }
    this.bridges.forEach((b, i) => {
      for (let y = 260; y < WORLD_HEIGHT; y += 210) {
        if (Math.abs(y - b.y) < 200) continue;
        this.addFogBank(this.rivers[i].course(y), y, rng.between(230, 320), 130, 0.7, DEPTH.WATER + 0.5);
      }
    });
  }

  addClouds() {
    const { scene, rng } = this;
    const west = -2100;
    const drift = (kind, y, width, opacity, duration, parallax, depth) => {
      const { texture, frame } = getFog(scene.textures, this.world.id, rng.between(0, FOG_VARIANTS - 1), kind);
      const cloud = scene.add
        .image(west, y, texture, frame)
        .setDisplaySize(width, width * 0.42)
        .setAlpha(opacity)
        .setScrollFactor(parallax)
        .setDepth(depth);
      this.culler.addMoving(cloud);
      scene.tweens.add({ targets: cloud, x: { from: west, to: WORLD_WIDTH + 2700 }, duration, repeat: -1 }).seek(rng.between(0, duration));
    };
    const every = LITE ? 2 : 1; // big see-through layers are what phones draw slowest
    for (let i = 0; i < 9; i += every) {
      drift('shade', 100 + i * 350, rng.between(900, 1500), 0.14, rng.between(210000, 280000), 1, DEPTH.EFFECTS - 3);
    }
    for (let i = 0; i < 11; i += every) {
      drift('fog', -500 + i * 450, rng.between(1100, 1800), rng.realInRange(0.13, 0.2), rng.between(135000, 195000), CLOUD_PARALLAX, DEPTH.EFFECTS - 2);
    }
  }

  addHaze() {
    const camera = this.scene.cameras.main;
    this.scene.add
      .image(camera.width / 2, camera.height / 2, `${this.world.id}_mist`)
      .setScrollFactor(0)
      .setDisplaySize(camera.width / camera.zoom + 4, camera.height / camera.zoom + 4)
      .setAlpha(0.5)
      .setDepth(DEPTH.EFFECTS - 1);
  }

  // --- Ground painting -------------------------------------------------------

  drawGround() {
    const { x: mx, y: my } = SEA_MARGIN;
    const [width, height] = [Math.round((WORLD_WIDTH + mx * 2) * GROUND_SCALE), Math.round((WORLD_HEIGHT + my * 2) * GROUND_SCALE)];
    const saved = takeGround(this.world.id, width, height);
    const picture = saved || this.paintIsland(createCanvas(width, height));
    if (!saved) keepGround(this.world.id, picture);
    if (LITE) this.art = createRng(`${this.world.id}_scenery`); // so what follows looks the same with a saved ground

    this.addGroundTiles(picture);
    this.thumbnail = createCanvas(1080, 600);
    this.thumbnail
      .getContext('2d')
      .drawImage(picture, mx * GROUND_SCALE, my * GROUND_SCALE, WORLD_WIDTH * GROUND_SCALE, WORLD_HEIGHT * GROUND_SCALE, 0, 0, 1080, 600);
    saved?.close();
  }

  paintIsland(canvas) {
    const { theme, art } = this;
    const { x: mx, y: my } = SEA_MARGIN;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(GROUND_SCALE, 0, 0, GROUND_SCALE, mx * GROUND_SCALE, my * GROUND_SCALE);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    paintSea(ctx, -mx, -my, WORLD_WIDTH + mx * 2, WORLD_HEIGHT + my * 2, theme, art);

    // Low beaches peeking out from under the southern cliffs
    const beaches = [];
    this.headlands.forEach(([x, y], i) => {
      const s = Math.sin((i / this.headlands.length) * Math.PI * 2);
      if (s < 0.15 || this.isNearRiver(x, 190, y) || art.next() < 0.5) return;
      beaches.push({ points: organic(art, x, y + CLIFF - 8, art.range(100, 210), art.range(48, 88), { wobble: 0.22, count: 11 }), height: 12, x, y: y + CLIFF });
    });
    paintShore(ctx, [...this.islands.map((points) => ({ points, height: CLIFF })), ...beaches], theme, art, 170, LITE ? 0.5 : 1);
    const sand = { ...theme, ground: 'sand', top: theme.beach, topLight: mix(theme.beach, theme.top, 0.4) };
    for (const b of beaches) {
      paintCliffs(ctx, b.points, b.height, theme, art);
      paintTop(ctx, b.points, sand, art, 5);
      inside(ctx, b.points, () => {
        for (let i = 0; i < 90; i++) dab(ctx, b.x + art.range(-200, 200), b.y + art.range(-80, 90), art.range(1, 3), art.range(1, 2), mix(theme.beach, i % 2 ? PLUM : WARM, 0.35));
      });
      for (let i = 0; i < 4; i++) paintScrub(ctx, b.x + art.range(-80, 80), b.y + art.range(10, 40), art.range(16, 28), theme.scrub, art);
      if (art.next() < 0.5) for (const [dx, dy] of [[-40, 30], [34, 36], [0, 50]]) if (art.next() < 0.8) paintTree(ctx, b.x + dx + art.range(-14, 14), b.y + dy, art.range(88, 132), theme, art);
      if (art.next() < 0.6) stone(ctx, b.x + art.range(-90, 90), b.y + 42, art.range(12, 26), art.range(14, 30), theme.cliffLight, art);
    }
    for (const points of this.islands) paintCliffs(ctx, points, CLIFF, theme, art);
    for (const points of this.islands) paintTop(ctx, points, theme, art, 17);
    this.paintGround(ctx);
    for (const b of this.bridges) this.paintBridge(ctx, b);
    for (const l of this.landforms) {
      if (l.type === 'valley') this.paintValley(ctx, l);
      else this.paintHill(ctx, l);
      this.paintPaths(ctx, this.paths.filter((p) => p.on === l));
    }
    for (const pond of this.ponds) this.paintPond(ctx, pond);
    return canvas;
  }

  addGroundTiles(canvas) {
    const { textures, add } = this.scene;
    const step = TILE - 4; // neighbours overlap, or a hairline shows between them
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const key = `${GROUND_KEY}_${x}_${y}`;
        if (textures.exists(key)) textures.remove(key);
        const tile = createCanvas(Math.min(TILE, canvas.width - x), Math.min(TILE, canvas.height - y));
        tile.getContext('2d').drawImage(canvas, -x, -y);
        textures.addCanvas(key, tile);
        add
          .image(x / GROUND_SCALE - SEA_MARGIN.x, y / GROUND_SCALE - SEA_MARGIN.y, key)
          .setOrigin(0, 0)
          .setScale(1 / GROUND_SCALE)
          .setDepth(DEPTH.GROUND);
      }
    }
  }

  /** Fine texture for one area, following the local ground: blades, ripples, drifts or litter. */
  paintTurf(ctx, x, y, width, height, count, only = null) {
    const { art } = this;
    const patch = (this.patches ??= createNoise2(art));
    const blade = (this.bladeTones ??= new Map());
    const batches = {};
    for (let i = 0; i < count; i++) {
      const [px, py] = [x + art.next() * width, y + art.next() * height];
      const theme = only || this.regionAt(px, py);
      const { ground } = theme;
      if (!blade.has(theme)) blade.set(theme, [mix(theme.topLight, WARM, 0.15), mix(theme.top, theme.scrub, 0.75)]);
      const [light, dark] = blade.get(theme);
      const lush = patch(px / 190, py / 150);
      if (ground === 'sand' || ground === 'dune') {
        if (i % 3 === 0) {
          const w = art.range(10, 34) * (ground === 'dune' ? 1.5 : 1);
          const ripple = [[px - w, py + 2], [px - w * 0.3, py - 3], [px + w * 0.4, py + 1], [px + w, py - 3]];
          line(ctx, alpha(mix(theme.top, theme.cliffDark, 0.45), 0.12 + lush * 0.28), 2, ripple);
          line(ctx, alpha(WARM, 0.15 + lush * 0.35), 1.6, ripple.map(([a, b]) => [a, b + 2.6]));
        } else dab(ctx, px, py, art.range(0.8, 2.4), art.range(0.7, 1.6), alpha(i % 2 ? mix(theme.top, PLUM, 0.4) : WARM, 0.45));
      } else if (ground === 'snow') {
        if (i % 12 === 0) {
          const w = art.range(20, 85);
          const drift = [[px - w, py + 4], [px - w * 0.4, py - 3], [px + w * 0.3, py - 4], [px + w, py + 3]];
          line(ctx, alpha('#8fb2dc', 0.1 + lush * 0.24), 4, drift.map(([a, b]) => [a, b + 3]));
          line(ctx, alpha('#ffffff', 0.5), 2.4, drift);
        } else if (i % 4 === 1 && lush > 0.62) blades(ctx, px, py, art.range(5, 12), 4, ['#cfe8e4', theme.scrub], art, 0.9);
        else dab(ctx, px, py, art.range(0.8, 2.2), art.range(0.7, 1.7), i % 2 ? '#ffffff' : alpha('#7fa0d0', 0.4));
      } else if (art.next() < 0.22 + lush * 1.05) {
        const height = art.range(5, 9) + lush * 9;
        if (LITE) (batches[theme.top + light] ??= new BladeBatch(ctx, light, dark, art)).add(px, py, height, 3, 0.9);
        else blades(ctx, px, py, height, 3, [light, dark], art, 0.9);
        if (ground === 'leaves' && i % 2) leaf(ctx, px + 6, py, art.range(6, 12), art.range(0, 6.28), 2.8, art.pick([...theme.flowers, '#a83c40', '#e08a3c']), false);
        if (ground === 'moss' && i % 14 === 0) { dab(ctx, px, py - 7, 5, 5, alpha('#8dffe2', 0.2)); dab(ctx, px, py - 7, 1.7, 1.7, '#c9fff2'); }
      }
    }
    for (const batch of Object.values(batches)) batch.finish();
  }

  paintGround(target) {
    const { art } = this;
    // Painted on its own layer and trimmed to the coast once: clipping every stroke is far too slow
    const layer = createCanvas(WORLD_WIDTH * GROUND_SCALE, WORLD_HEIGHT * GROUND_SCALE);
    const ctx = layer.getContext('2d');
    ctx.scale(GROUND_SCALE, GROUND_SCALE);
    const anywhere = () => [art.range(0, WORLD_WIDTH), art.range(60, WORLD_HEIGHT)];

    const washes = LITE ? createCanvas(layer.width * SOFT_SCALE, layer.height * SOFT_SCALE) : layer;
    const soft = washes.getContext('2d');
    if (LITE) soft.scale(GROUND_SCALE * SOFT_SCALE, GROUND_SCALE * SOFT_SCALE);
    this.paintRegions(soft);

    // Meadow patches: soft washes under ragged-edged ones
    for (let i = 0; i < 70 * AREA; i++) {
      const [x, y] = anywhere();
      const theme = this.regionAt(x, y);
      const r = art.range(140, 380);
      const color = art.next() < 0.55 ? theme.topLight : mix(theme.top, theme.scrub, 0.45);
      const g = soft.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, alpha(color, 0.4));
      g.addColorStop(1, alpha(color, 0));
      soft.fillStyle = g;
      soft.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 130 * AREA; i++) {
      const [x, y] = anywhere();
      const theme = this.regionAt(x, y);
      const tints = [mix(theme.top, theme.scrub, 0.55), theme.topLight, mix(theme.top, theme.trail, 0.5), mix(theme.top, theme.rim, 0.35)];
      const r = art.range(40, 190);
      const color = art.pick(tints);
      for (const k of [1, 0.72]) fill(soft, alpha(color, 0.13), organic(art, x, y, r * 1.5 * k, r * 0.72 * k, { wobble: 0.34, count: 13 }));
    }
    if (LITE) ctx.drawImage(washes, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.paintTurf(ctx, 0, 60, WORLD_WIDTH, WORLD_HEIGHT - 60, 12000 * AREA);
    this.paintPaths(ctx, this.paths.filter((p) => !p.on));

    // Little finds, thickest where the noise says so
    const patch = createNoise2(art);
    for (let i = 0; i < 620 * AREA; i++) {
      const [x, y] = anywhere();
      const theme = this.regionAt(x, y);
      if (patch(x / 260, y / 210) + art.range(-0.25, 0.25) < 0.45 || this.onPath(x, y, 14)) continue;
      const kind = art.next();
      if (kind < 0.36) {
        const color = art.pick(theme.flowers);
        for (let k = art.range(3, 9); k > 0; k--) {
          const [fx, fy] = [x + art.range(-34, 34), y + art.range(-17, 17)];
          blades(ctx, fx, fy + 5, 8, 3, [theme.topLight, theme.scrub], art, 0.9);
          flower(ctx, fx, fy, art.range(3.2, 5.6), art.next() < 0.8 ? color : art.pick(theme.flowers), art);
        }
      } else if (kind < 0.62) paintScrub(ctx, x, y, art.range(13, 27), mix(theme.scrub, theme.top, 0.2), art);
      else if (kind < 0.78) for (let k = art.range(2, 6); k > 0; k--) stone(ctx, x + art.range(-26, 26), y + art.range(-10, 10), art.range(3, 10), art.range(3, 10), mix(theme.cliffLight, WARM, 0.15), art, { snow: theme.ground === 'snow' });
      else if (kind < 0.86) bough(ctx, [[x - 18, y], [x, y - 5], [x + art.range(12, 26), y + art.range(-7, 5)]], 4.5, 1.5, '#b89a86', '#6b5064', art);
      else if (kind < 0.92 && theme.ground !== 'dune') for (const [dx, s] of [[-8, 11], [6, 15], [15, 9]]) toadstool(ctx, x + dx, y, s, art.pick(['#e2653f', '#c98a56', '#efc27a']), art);
      else {
        ctx.save();
        ctx.translate(x, y);
        driftLeaves(ctx, art, 34, 15, theme.ground === 'leaves' ? 13 : 5, theme.ground === 'leaves' ? [...theme.flowers, '#a83c40'] : [theme.scrub, theme.topLight, theme.trail]);
        ctx.restore();
      }
    }
    // Undergrowth gathers along the cliff tops
    for (const points of this.islands) {
      for (let i = 0; i < points.length; i += 3) {
        const [x, y] = points[i];
        if (patch(x / 170 + 40, y / 170) < 0.42 || this.onPath(x, y, 40)) continue;
        paintScrub(ctx, x + art.range(-14, 14), y + art.range(-12, 6), art.range(14, 36), this.regionAt(x, y).scrub, art);
      }
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    for (const points of this.islands) {
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    }
    ctx.fill();
    target.drawImage(layer, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  /** Region colours, painted tiny and stretched so that they melt into each other. */
  paintRegions(ctx) {
    const STEP = 18;
    const small = createCanvas(WORLD_WIDTH / STEP, WORLD_HEIGHT / STEP);
    const sc = small.getContext('2d');
    for (let y = 0; y < small.height; y++) {
      for (let x = 0; x < small.width; x++) {
        const look = this.regionAt((x + 0.5) * STEP, (y + 0.5) * STEP);
        if (look === this.theme) continue;
        sc.fillStyle = look.top;
        sc.fillRect(x, y, 1, 1);
      }
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Nudged copies feather the borders further
    for (const [dx, dy, a] of [[0, 0, 0.5], [-26, 14, 0.4], [24, -18, 0.4], [10, 26, 0.35]]) {
      ctx.globalAlpha = a;
      ctx.drawImage(small, dx, dy, WORLD_WIDTH, WORLD_HEIGHT);
    }
    ctx.restore();
  }

  /** Worn earth with crumbling edges, ruts, footprints and stray stones. */
  paintPaths(ctx, paths) {
    if (!paths.length) return;
    const { theme, art } = this;
    const noise = createNoise(art);
    const shades = [[1.42, 0.3], [1.12, 0.42], [0.74, 0.5]];
    shades.forEach(([k, opacity], layer) => {
      ctx.fillStyle = alpha(layer === 2 ? mix(theme.trail, WARM, 0.25) : theme.trail, opacity);
      ctx.beginPath();
      paths.forEach(({ points, width, on, slope }, k0) => {
        const n = on ? k0 + 1 : k0; // the trail comes first when painting open ground
        const len = points.length;
        const edge = ribbon(points, (t, side) => {
          const s = t * len;
          const taper = slope ? Math.min(1, 0.3 + t * 3, 0.3 + (1 - t) * 3) : n ? 0.65 + 0.35 * Math.min(1, (1 - t) * 4) : Math.min(1, t * 26, (1 - t) * 26);
          return width * k * taper * (1 + noise(s / 5 + side * 31 + n * 17) * 0.36 + noise(s * 0.9 + side * 77 + layer * 9) * 0.16);
        });
        edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
      });
      ctx.fill();
    });
    const earth = mix(theme.trail, PLUM, 0.42);
    paths.forEach(({ points, width }) => {
      points.forEach(([x, y], i) => {
        const [ax, ay] = points[Math.max(0, i - 1)];
        const [bx, by] = points[Math.min(points.length - 1, i + 1)];
        const dir = Math.atan2(by - ay, bx - ax);
        const off = (d) => [x - Math.sin(dir) * d + art.range(-6, 6), y + Math.cos(dir) * d + art.range(-4, 4)];
        for (let k = 0; k < width / 13; k++) dab(ctx, ...off(art.range(-0.5, 0.5) * width), art.range(1, 4), art.range(0.8, 2), alpha(k % 2 ? earth : WARM, 0.3), dir);
        if (width > 60) for (const side of [-1, 1]) if (noise(i / 4 + side * 60) > -0.1) line(ctx, alpha(earth, 0.2), 4, [off(side * 13), [bx - Math.sin(dir) * side * 13, by + Math.cos(dir) * side * 13]], false);
        for (const side of [-1, 1]) {
          const roll = art.next();
          const spot = off(side * width * art.range(0.5, 0.72));
          if (roll < 0.1) stone(ctx, ...spot, art.range(4, 10), art.range(4, 9), mix(theme.cliffLight, theme.trail, 0.35), art);
          else if (roll < 0.42) blades(ctx, ...spot, art.range(8, 17), 5, [theme.topLight, theme.scrub], art, 0.9);
        }
      });
    });
  }

  paintBridge(ctx, b) {
    const { art, theme } = this;
    const isStone = b.material === 'stone';
    const half = RIVER_HALF + 40;
    const top = b.y - BRIDGE_HALF_HEIGHT;
    const height = BRIDGE_HALF_HEIGHT * 2;
    const [light, dark] = isStone ? ['#ddd2d3', '#8d8194'] : ['#dda26c', '#96587a'];
    // The deck humps slightly and nothing on it is quite square
    const hump = (x) => -9 * Math.cos(((x - b.x) / half) * (Math.PI / 2));

    fill(ctx, alpha(PLUM, 0.24), organic(art, b.x, b.y + 46, RIVER_HALF + 4, height * 0.62, { wobble: 0.06 }));
    if (isStone) {
      const side = [];
      for (let x = -half; x <= half; x += 8) side.push([b.x + x, top + height + hump(b.x + x) - 4]);
      const under = [];
      for (let x = half; x >= -half; x -= 6) { const arch = Math.max(0, 1 - (x / 56) ** 2); under.push([b.x + x, top + height + 72 - Math.sqrt(arch) * 46]); }
      const wall = [...side, ...under];
      form(ctx, wall, light, dark);
      inside(ctx, wall, () => {
        for (let row = 0; row < 7; row++) for (let x = -half - 20; x < half; x += art.range(22, 36)) { const w = art.range(9, 15); form(ctx, organic(art, b.x + x + (row % 2) * 13, top + height + row * 13 - 6, w, 6, { wobble: 0.08, step: 4 }), mix(light, WARM, art.range(0, 0.3)), mix(light, dark, 0.75)); }
      });
      line(ctx, alpha(theme.scrub, 0.7), 4, under.slice(8, 32));
    } else {
      for (const dx of [-52, 0, 52]) bough(ctx, [[b.x + dx + art.range(-3, 3), top + height + 74], [b.x + dx, top + height + 30], [b.x + dx, top + height - 6]], 17, 14, '#b5806a', '#5b3b58', art);
      for (const dx of [-26, 26]) plank(ctx, [b.x + dx - 24, top + height + 46], [b.x + dx + 24, top + height + 14], 7, '#96604c', art);
      const beam = Array.from({ length: 9 }, (_, i) => b.x - half + (i / 8) * half * 2).map((x) => [x, top + height + 8 + hump(x)]);
      for (let i = 0; i < 8; i++) plank(ctx, beam[i], beam[i + 1], 18, dark, art);
    }

    if (isStone) {
      const deck = [];
      for (let x = -half; x <= half; x += 10) deck.push([b.x + x, top + hump(b.x + x)]);
      for (let x = half; x >= -half; x -= 10) deck.push([b.x + x, top + height + hump(b.x + x)]);
      fill(ctx, mix(light, dark, 0.7), deck);
      inside(ctx, deck, () => {
        for (let row = 0; row < 8; row++) for (let x = -half - 8; x < half + 12; x += art.range(23, 34)) { const y = top + 9 + row * 17 + hump(b.x + x); form(ctx, organic(art, b.x + x + (row % 2) * 13, y, art.range(12, 16), 8, { wobble: 0.1, step: 4 }), mix(light, WARM, art.range(0, 0.35)), mix(light, dark, art.range(0.3, 0.6))); }
        for (let i = 0; i < 80; i++) dab(ctx, b.x + art.range(-half, half), top + art.next() * height, 3, 2, alpha(theme.scrub, 0.4));
      });
    } else {
      for (let x = -half + 7; x < half; x += 15) {
        const y = hump(b.x + x);
        const skew = art.range(-3, 3);
        const [a, z] = [[b.x + x - skew, top + y + art.range(-7, 3)], [b.x + x + skew, top + height + y + art.range(-3, 8)]];
        plank(ctx, a, z, art.range(13, 15.5), mix(light, dark, art.range(0, 0.25)), art);
        for (const t of [0.09, 0.91]) dab(ctx, a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t, 1.7, 1.7, '#5b4a5c');
      }
    }
    // Parapet stones, or posts with slack rope
    for (const y of [top - 2, top + height]) {
      if (isStone) for (let x = -half; x <= half; x += art.range(21, 29)) stone(ctx, b.x + x, y + 5 + hump(b.x + x), art.range(12, 16), art.range(14, 22), light, art, { moss: art.next() < 0.3 ? [theme.topLight, theme.scrub] : null });
      else {
        const posts = [-half + 4, -half * 0.36, half * 0.34, half - 4].map((x) => [b.x + x + art.range(-4, 4), y + 5 + hump(b.x + x)]);
        for (let i = 0; i < 3; i++) for (const h of [16, 30]) {
          const [p, q] = [posts[i], posts[i + 1]];
          const sag = [[p[0], p[1] - h], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - h + art.range(6, 12)], [q[0], q[1] - h]];
          line(ctx, '#8f6a58', 4.5, sag);
          line(ctx, '#ecd2a4', 1.8, sag.map(([x, v]) => [x, v - 1]));
        }
        for (const [x, v] of posts) { plank(ctx, [x, v + 2], [x + art.range(-2, 2), v - 38], 11, '#b57a52', art); dab(ctx, x, v - 38, 5.5, 2.8, '#eabf92'); }
      }
    }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) paintScrub(ctx, b.x + side * (half + art.range(-4, 16)), i % 2 ? top - art.range(2, 16) : top + height + art.range(8, 22), art.range(12, 22), theme.scrub, art);
  }

  paintPond(ctx, { x, y, shore }) {
    const { theme, art } = this;
    const grow = (k, j = 0) => shore.map(([px, py]) => [x + (px - x) * k + art.range(-j, j), y + (py - y) * k + art.range(-j, j)]);
    const [deep, bright] = [mix(theme.water, theme.seaDeep, 0.65), mix(theme.water, '#ffffff', 0.32)];
    fill(ctx, alpha(mix(theme.scrub, PLUM, 0.2), 0.35), organic(art, x, y + 3, 158, 92, { wobble: 0.16, count: 12 }));
    fill(ctx, mix(theme.beach, theme.soil, 0.25), grow(1.13, 2));
    fill(ctx, theme.rim, grow(1.06, 1));
    fill(ctx, mix(theme.soil, PLUM, 0.25), grow(1.01));
    const water = shore.map(([px, py]) => [px, py + 4]);
    const g = ctx.createLinearGradient(0, y - 80, 0, y + 80);
    g.addColorStop(0, mix(theme.water, theme.seaDeep, 0.35));
    g.addColorStop(1, bright);
    inside(ctx, shore, () => {
      fill(ctx, g, water);
      for (const k of [0.78, 0.55, 0.32]) fill(ctx, alpha(deep, 0.2), organic(art, x + 6, y - 4, 128 * k, 68 * k, { wobble: 0.24 }));
      for (let i = 0; i < 24; i++) dab(ctx, x + art.range(-135, 135), y + art.range(-20, 78), art.range(4, 13), art.range(2, 5), alpha(theme.soil, 0.14));
      for (let i = 0; i < 26; i++) {
        const [px, py, w] = [x + art.range(-120, 120), y + art.range(-58, 62), art.range(8, 28)];
        line(ctx, `rgba(255,255,255,${art.range(0.25, 0.7)})`, art.range(1.3, 2.8), [[px - w, py + 1.5], [px, py - 1.5], [px + w, py + 1]]);
      }
      // Fish below the surface
      for (let i = 0; i < 3; i++) { const [px, py, a] = [x + art.range(-75, 75), y + art.range(-35, 40), art.range(-0.5, 0.5)]; dab(ctx, px, py, 12, 4.6, alpha('#ff9a5c', 0.75), a); leaf(ctx, px - Math.cos(a) * 11, py - Math.sin(a) * 11, 9, a + Math.PI, 5, alpha('#ff9a5c', 0.6), false); }
    });
    for (let i = art.range(0, 9); i < shore.length - 8; i += art.range(9, 20)) line(ctx, 'rgba(255,255,255,0.8)', 2.6, grow(0.94).slice(Math.floor(i), Math.floor(i) + 7), false);
    // Lily pads drift in one corner
    const [lx, ly] = [x + art.pick([-1, 1]) * art.range(35, 70), y + art.range(-22, 26)];
    const pads = theme.ground === 'snow' ? ['#eef9ff', '#a9cfe8'] : [theme.foliage[0], theme.foliage[1]];
    for (let i = 0; i < 7; i++) {
      const [px, py, r] = [lx + art.range(-36, 36), ly + art.range(-20, 20), art.range(6, 13)];
      const turn = art.range(0, 6);
      const pad = Array.from({ length: 16 }, (_, k) => [px + Math.cos(turn + k * 0.36) * r, py + Math.sin(turn + k * 0.36) * r * 0.62]);
      fill(ctx, alpha(deep, 0.5), [[px, py + 3], ...pad.map(([a, b]) => [a + 1, b + 3])]);
      form(ctx, [[px, py], ...pad], ...pads);
      for (let k = 2; k < 15; k += 3) line(ctx, alpha(WARM, 0.4), 0.9, [[px, py], [(px + pad[k][0]) / 2, (py + pad[k][1]) / 2]], false);
      if (i % 3 === 0) flower(ctx, px, py - 3, 7, art.pick(['#ffd3e2', '#fff6ec', '#ffb0c8']), art, 8);
    }
    // Banks: stones, scrub and reeds, never evenly spaced
    const bank = grow(1.1, 5).filter(() => art.next() < 0.42).sort((a, b) => a[1] - b[1]);
    for (const [px, py] of bank) {
      const k = art.next();
      if (k < 0.45) stone(ctx, px, py + 5, art.range(5, 15), art.range(6, 17), mix(theme.cliffLight, WARM, 0.15), art, { snow: theme.ground === 'snow', moss: art.next() < 0.4 ? [theme.topLight, theme.scrub] : null });
      else if (k < 0.75) paintScrub(ctx, px, py, art.range(12, 24), theme.scrub, art);
      else if (py < y || Math.abs(px - x) > 95) reeds(ctx, px, py + 3, art.range(30, 56), art);
    }
  }

  paintHill(ctx, t) {
    const { points, theme, w, top, bottom, drop: cliff } = t;
    const { art } = this;
    const size = (w * (top + bottom)) / 43200; // relative to a knoll
    fill(ctx, alpha(PLUM, 0.2), points.map(([x, y]) => [x + 18 + art.range(-3, 3), y + cliff + 9 + art.range(-3, 3)]));
    paintCliffs(ctx, points, cliff, theme, art);
    paintTop(ctx, points, { ...theme, top: mix(theme.top, theme.topLight, 0.6), topLight: mix(theme.topLight, '#fff6dc', 0.25) }, art, 13);
    inside(ctx, points, () => {
      for (let i = 0; i < 9 * size; i++) fill(ctx, alpha(i % 2 ? theme.top : theme.topLight, 0.3), organic(art, t.x + art.range(-0.85, 0.85) * w, t.y + art.range(-top, bottom) * 0.85, art.range(30, 80), art.range(16, 38), { wobble: 0.3 }));
      this.paintTurf(ctx, t.x - w * 1.1, t.y - top * 1.1, w * 2.2, (top + bottom) * 1.1, 560 * size, theme);
      for (let i = 0; i < 16 * size; i++) flower(ctx, t.x + art.range(-0.92, 0.92) * w, t.y + art.range(-top, bottom) * 0.88, art.range(3, 5.5), art.pick(theme.flowers), art);
    });
    this.dressRim(ctx, t);
    this.paintSteps(ctx, t.x, t.y + bottom, cliff, theme);
  }

  /** Sunken floor: the far wall drops from the northern rim, and the near rim simply hides what is behind it. */
  paintValley(ctx, l) {
    const { points, theme, x, y, w, top, bottom, drop } = l;
    const { art } = this;
    const rim = [...points].reverse(); // seen from inside, the northern edge is the one facing the viewer
    const size = (w * (top + bottom)) / 43200;
    const g = ctx.createLinearGradient(0, y - top, 0, y + bottom);
    g.addColorStop(0, mix(theme.top, theme.scrub, 0.45));
    g.addColorStop(0.55, theme.top);
    g.addColorStop(1, mix(theme.top, theme.topLight, 0.6));
    inside(ctx, points, () => {
      fill(ctx, g, points);
      for (let i = 0; i < 10 * size; i++) fill(ctx, alpha(i % 2 ? theme.scrub : theme.topLight, 0.2), organic(art, x + art.range(-0.9, 0.9) * w, y + art.range(-top, bottom) * 0.9, art.range(40, 110), art.range(18, 46), { wobble: 0.3 }));
      this.paintTurf(ctx, x - w * 1.1, y - top * 1.1, w * 2.2, (top + bottom) * 1.1, 620 * size, theme);
      for (let i = 0; i < 18 * size; i++) flower(ctx, x + art.range(-0.92, 0.92) * w, y + art.range(-top * 0.4, bottom * 0.9), art.range(3, 5.5), art.pick(theme.flowers), art);
      // Shade gathers under the rim, deepest below the wall
      for (const [width, a] of [[110, 0.1], [60, 0.13], [24, 0.2]]) { ctx.lineWidth = width; ctx.strokeStyle = alpha(PLUM, a); trace(ctx, points); ctx.stroke(); }
      for (const [d, a] of [[34, 0.12], [16, 0.2]]) fill(ctx, alpha(PLUM, a), [...this.wallsOf(l).map(([[px, py]]) => [px, py + drop + d + art.range(-3, 3)]), [x + w * 1.2, y - top * 1.3], [x - w * 1.2, y - top * 1.3]]);
      paintCliffs(ctx, rim, drop, this.regionAt(x, y - top), art);
    });
    paintFringe(ctx, rim, this.regionAt(x, y - top), art, 13);
    const near = points.filter(([, py]) => py > y + bottom * 0.2);
    line(ctx, alpha(mix(theme.topLight, WARM, 0.5), 0.8), 4, near, false);
    this.dressRim(ctx, l);
    this.paintSteps(ctx, x, y - top, drop, theme);
  }

  /** Scrub and stones along a rim, clear of its gates. */
  dressRim(ctx, l) {
    const { art } = this;
    const { points, theme } = l;
    for (let i = 0; i < points.length; i += 4) {
      const [x, y] = points[i];
      if (art.next() < 0.55 || Math.abs(x - l.x) < GATE_HALF + 28) continue;
      if (art.next() < 0.7) paintScrub(ctx, x, y, art.range(14, 28), theme.scrub, art);
      else stone(ctx, x, y + 5, art.range(9, 17), art.range(10, 20), theme.cliffLight, art);
    }
  }

  /** Worn slabs down a rock face from (cx, s), each a little out of line. */
  paintSteps(ctx, cx, s, cliff, theme) {
    const { art } = this;
    const steps = Math.round((cliff + 24) / 16);
    const stepH = (cliff + 24) / steps;
    for (let i = 0; i < steps; i++) {
      const y = s - 14 + i * stepH;
      const w = GATE_HALF + (i * 12) / steps + art.range(-3, 3);
      const x = cx + art.range(-4, 4);
      const slab = (dy) => smooth([[x - w, y + 3 + dy], [x - w * 0.4, y + art.range(-1.5, 2) + dy], [x + w * 0.4, y + art.range(-1.5, 2) + dy], [x + w, y + 3 + dy], [x + w - 3, y + stepH + dy], [x, y + stepH + 2 + dy], [x - w + 3, y + stepH + dy]], 6);
      fill(ctx, mix(theme.cliffDark, PLUM, 0.2), slab(5));
      const face = slab(0);
      form(ctx, face, mix('#f4e8de', theme.cliffDark, 0.06 + (i / steps) * 0.25), mix('#e0cfcb', theme.cliffDark, 0.2 + (i / steps) * 0.25));
      inside(ctx, face, () => {
        for (let k = 0; k < 2; k++) { const px = x + art.range(-w, w); line(ctx, alpha(theme.cliffDark, 0.5), 1.4, [[px, y - 2], [px + art.range(-6, 6), y + stepH / 2], [px + art.range(-6, 6), y + stepH + 3]]); }
        for (let k = 0; k < 14; k++) dab(ctx, x + art.range(-w, w), y + art.next() * stepH, art.range(1, 2.6), 1.2, alpha(k % 2 ? PLUM : WARM, 0.3));
      });
    }
    for (const side of [-1, 1]) for (let i = 0; i < cliff / 17; i++) {
      const [x, y] = [cx + side * (GATE_HALF + 11 + art.range(-3, 7)), s + 2 + i * 19];
      if (i % 2) paintScrub(ctx, x, y, art.range(11, 17), theme.scrub, art);
      else stone(ctx, x, y + 5, art.range(9, 14), art.range(12, 20), theme.cliffLight, art);
    }
  }

  /** Small copy of the painted island for the explorer map. */
  getThumbnailUrl() {
    if (!this.thumbnailUrl) {
      this.thumbnailUrl = this.thumbnail.toDataURL('image/jpeg', 0.85);
    }
    return this.thumbnailUrl;
  }
}
