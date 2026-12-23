import Phaser from '../phaser.js';
import { SEA_MARGIN, CAMERA_ZOOM, DEPTH } from '../config.js';
import { LITE, RENDER_SCALE } from '../device.js';
import { keepGround, takeGround } from './groundStore.js';
import { Culler } from './Culler.js';
import { PointIndex, areaOf, createTerrain, traceCoast } from './terrain.js';
import { THEMES, alpha, getTheme, mix } from '../art/palette.js';
import {
  BladeBatch, PLUM, WARM, blades, bough, createNoise, createNoise2, dab, fill, flower, form, inside, leaf, line, organic, plank,
  ribbon, setCoarse, smooth, stone, tone, trace
} from '../art/brush.js';
import { driftLeaves, paintTree, reeds, toadstool } from '../art/flora.js';
import { paintCottage } from '../art/props.js';
import { addFalls, paintFall } from './falls.js';
import { createWorldTextures, getFog, getProp, getShadow, variantCount } from '../art/objectTextures.js';
import {
  createCanvas, createRng, landform, paintCliffs, paintCrag, paintFringe, paintScrub, paintSea, paintShore, paintTop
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
const BRIDGE_V = { half: 58, reach: 150 }; // a bridge that runs north to south: half its width, half its length
// The small knolls; larger hills and valleys give their own size in worlds.js
const TERRACE = { w: 180, top: 130, bottom: 110, drop: 56 };
const GATE_HALF = 55; // half the width of steps and slopes

// Phones paint exactly the pixels they show. Elsewhere, 0.8 keeps the painted map under the 16.7 megapixel canvas limit of browsers
const GROUND_SCALE = LITE ? CAMERA_ZOOM * RENDER_SCALE : 0.8;
const SOFT_SCALE = LITE ? 0.35 : 1; // soft washes and foam can be painted this much smaller and stretched
const TILE = 2040; // the painted map is cut into textures this size; Phaser repeats powers of two, which bleeds at the edges
const AREA_UNIT = 7200000; // scenery counts below are per 3600x2000 of world
const GROUND_PIXELS = LITE ? 12e6 : 40e6; // the biggest maps are painted more coarsely, to stay below this
const CLIFF = 105; // drop from the island's top to the sea
const CELL = 24; // coastline collider grid
const REGION_CELL = 20;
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

    this.terrain = createTerrain(world.layout, world.id);
    const { width, height } = this.terrain;
    this.width = width;
    this.height = height;
    this.play = { left: 60, top: 60, right: width - 60, bottom: height - 60 };
    this.area = (width * height) / AREA_UNIT;
    this.vast = this.area > 12; // the Grand Realm: painted coarser, with fewer and larger strokes
    this.mask = this.area > 8 ? 8 : 4; // world units per pixel of the masks below
    this.groundScale = Math.min(GROUND_SCALE, Math.sqrt(GROUND_PIXELS / ((width + SEA_MARGIN.x * 2) * (height + SEA_MARGIN.y * 2))));
    this.coasts = traceCoast(this.terrain, this.area > 8 ? 32 : 24);
    this.landAt = this.buildLandMask();
    this.shores = this.sampleShores();

    this.bridges = world.landforms.filter((l) => l.type === 'bridge').sort((a, b) => a.x - b.x);
    this.regions = this.buildRegions();
    this.landforms = this.buildLandforms();
    this.rimAt = this.buildRimMask();
    this.signSpots = this.placeClueSigns();
    this.culler = new Culler(scene);
    createWorldTextures(scene.textures, world.id);
    this.mesas = [];
    this.seasonal = []; // trees that a change of season may dress differently
    this.paths = [];
    this.pathIndex = new PointIndex(120);
    this.planted = new PointIndex(200); // trees and clutter; data says whether it is solid
    // data is the clearance; tall scenery needs room below things it could hide
    this.taken = new PointIndex(300);
    const take = (x, y, r) => this.taken.add(x, y, r);
    for (const p of world.props) take(p.x, p.y, 210);
    for (const p of [...world.npcs, ...world.animals]) take(p.x, p.y, 190);
    for (const p of world.waterSources) take(p.x, p.y, 280);
    for (const p of world.collectibles) take(p.x, p.y, 170);
    for (const p of world.extras ?? []) take(p.x, p.y, p.clear ?? 200);
    for (const p of world.crags ?? []) { take(p.x, p.y, p.w * 0.6 + 40); take(p.x, p.y - p.h * 0.4, p.w * 0.45); }
    for (const m of missions) { take(m.plotX, m.plotY, 260); take(m.seedLocation.x, m.seedLocation.y, 190); }
    for (const l of this.landforms) for (const gate of this.gatesOf(l)) take(...gate.outside, 130);
    for (const s of this.signSpots) take(s.x, s.y, 200);
    // Real footprints, for anything that winds between them
    this.footprints = new PointIndex(250);
    const stand = (x, y, r) => this.footprints.add(x, y, r);
    for (const p of world.props) stand(p.x, p.y - 15, BUILDINGS.has(p.key) ? 165 : 95);
    for (const p of [...world.npcs, ...world.animals]) stand(p.x, p.y, 75);
    for (const p of world.waterSources) stand(p.x, p.y, 200);
    for (const p of world.extras ?? []) stand(p.x, p.y, 90);
    for (const p of world.crags ?? []) stand(p.x, p.y, p.w * 0.5);
    for (const m of missions) { stand(m.plotX, m.plotY, 125); stand(m.seedLocation.x, m.seedLocation.y, 55); }
    for (const s of this.signSpots) stand(s.x, s.y - 20, 90);

    this.trails = this.terrain.trails;
    this.trailIndex = new PointIndex(200);
    for (const points of this.trails) for (const [x, y] of points) this.trailIndex.add(x, y);
    this.guideSpots = this.placeGuidePosts();
    for (const s of this.guideSpots) { take(s.x, s.y, 210); stand(s.x, s.y - 20, 90); }
    this.ponds = world.waterSources.map((ws) => ({ ...ws, shore: organic(this.art, ws.x, ws.y, this.art.range(116, 134), this.art.range(64, 76), { wobble: 0.2, count: 9, step: 6 }) }));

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
    this.addCrags();
    addFalls(this);
    this.addMesas();
    this.addTrees();
    this.addClutter();
    this.addSeaLife();
    this.addMist();
  }

  // --- Regions, hills and valleys ----------------------------------------------

  /**
   * Scatters regions over a loose grid, dealing out looks so that neighbours tend to differ. A world made of
   * several lands does so for each land. The result is kept as a grid of region numbers, as it is asked for constantly.
   */
  buildRegions() {
    const { art, terrain, width, height } = this;
    this.warp = [createNoise2(art), createNoise2(art)];
    const regions = [];
    const scatter = (part, theme, left, top, w, h) => {
      const looks = [theme, ...theme.regions.map((r) => ({ ...theme, ...r }))];
      const [cols, rows] = [Math.max(2, Math.round(w / 1350)), Math.max(2, Math.round(h / 1400))];
      const first = Math.floor(art.next() * looks.length);
      for (let i = 0; i < cols * rows; i++) {
        const [col, row] = [i % cols, Math.floor(i / cols)];
        regions.push({
          part,
          x: left + ((col + art.range(0.2, 0.8)) / cols) * w,
          y: top + ((row + art.range(0.2, 0.8)) / rows) * h,
          look: looks[(first + col + row * 2) % looks.length]
        });
      }
    };
    scatter(null, this.theme, 0, 0, width, height);
    for (const p of terrain.parts) scatter(p, getTheme(p.id), p.x, p.y, p.layout.width, p.layout.height);

    this.regionCols = Math.ceil(width / REGION_CELL) + 1;
    this.regionRows = Math.ceil(height / REGION_CELL) + 1;
    this.regionGrid = new Uint8Array(this.regionCols * this.regionRows);
    for (let r = 0; r < this.regionRows; r++) {
      for (let c = 0; c < this.regionCols; c++) {
        const [x, y] = [c * REGION_CELL, r * REGION_CELL];
        const [wx, wy] = [x + (this.warp[0](x / 260, y / 260) - 0.5) * 520, y + (this.warp[1](x / 260, y / 260) - 0.5) * 520];
        const part = terrain.parts.length ? terrain.partAt(x * 0.6 + wx * 0.4, y * 0.6 + wy * 0.4) : null;
        let nearest = Infinity;
        regions.forEach((region, i) => {
          if (region.part !== part) return;
          const d = (region.x - wx) ** 2 + (region.y - wy) ** 2;
          if (d < nearest) [nearest, this.regionGrid[r * this.regionCols + c]] = [d, i];
        });
      }
    }
    return regions;
  }

  regionOf(x, y) {
    const c = Math.max(0, Math.min(this.regionCols - 1, Math.round(x / REGION_CELL)));
    const r = Math.max(0, Math.min(this.regionRows - 1, Math.round(y / REGION_CELL)));
    return this.regions[this.regionGrid[r * this.regionCols + c]];
  }
  regionAt(x, y) {
    return this.regionOf(x, y).look;
  }

  /** The world whose land this is: this one, or one of those a larger world is made of. */
  landIdAt(x, y) {
    return this.regionOf(x, y).part?.id ?? this.world.id;
  }
  /** Colours and plants for a spot, valley floors included. */
  themeAt(x, y) {
    const l = this.landformAt(x, y);
    return l?.type === 'valley' || l?.look ? l.theme : this.regionAt(x, y);
  }

  /**
   * Raised hills and sunken valleys, outer ones first so that a knoll can stand on a hill.
   * `elevation` is how far a hilltop lies above the sea-level ground, all the hills below it included.
   */
  buildLandforms() {
    const { theme } = this;
    const forms = this.world.landforms
      .filter((l) => l.type !== 'bridge')
      .map((l) => {
        const knoll = l.type === 'terrace';
        const form = knoll ? { ...TERRACE, x: l.x, y: l.y, type: 'hill', knoll } : { ...l, top: l.h, bottom: l.h };
        if (l.south) this.measureLedge(form);
        else form.gx = l.x + (l.gate || 0);
        const local = this.regionAt(form.x, form.y);
        form.theme = l.look ? { ...theme, ...l.look } : form.type === 'valley' ? { ...local, ...getTheme(this.landIdAt(form.x, form.y)).valley } : local;
        form.points = knoll ? this.buildKnoll(form) : l.south ? this.buildLedge(form) : this.buildOutline(form);
        return form;
      })
      .sort((a, b) => Number(Boolean(a.knoll)) - Number(Boolean(b.knoll)));
    this.landforms = [];
    for (const l of forms) {
      if (l.up) {
        l.elevation = l.up;
        l.drops = new Map();
        for (const p of l.points) l.drops.set(p, (l.drop = this.findDrop(l, ...p) ?? l.drop ?? l.up));
        l.drop = this.findDrop(l, l.gx, l.gy); // at the way up
      } else {
        l.gy ??= l.y + l.bottom;
        const below = this.landformAt(l.gx, l.gy + l.drop + 30);
        l.elevation = l.type === 'hill' ? l.drop + (below?.elevation ?? 0) : 0;
      }
      this.landforms.push(l);
    }
    return this.landforms;
  }
  /** How far the rock drops from a mountain rim at (x, y): down to the highest ground that shows at the foot of it. */
  findDrop(l, x, y) {
    for (const up of [...new Set([...this.landforms.map((o) => o.elevation), 0])].filter((e) => e < l.up).sort((a, b) => b - a)) {
      if (this.elevationAt(x, y + l.up - up + 8) === up) return l.up - up;
    }
    return null;
  }

  /** Height of a landform's rock face below a point of its rim, or below the rim nearest to that point. */
  dropAt(l, p) {
    if (!l.drops) return l.drop;
    const known = l.drops.get(p);
    if (known !== undefined) return known;
    let [best, drop] = [Infinity, l.drop];
    for (const [q, d] of l.drops) {
      const far = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
      if (far < best) [best, drop] = [far, d];
    }
    return drop;
  }

  /** Centre, size and way up of a mountain ledge, from its two rims. */
  measureLedge(l) {
    const all = [...l.south, ...l.north];
    const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    l.x = (left + right) / 2;
    l.y = (top + bottom) / 2;
    l.w = (right - left) / 2;
    l.top = l.bottom = (bottom - top) / 2;
    l.tier = l.up;
    l.gx = l.gate;
    const i = l.south.findIndex(([x]) => x > l.gx);
    const [[ax, ay], [bx, by]] = [l.south[i - 1], l.south[i]];
    l.gy = Math.round(ay + ((by - ay) * (l.gx - ax)) / (bx - ax));
  }

  /** The outline of a mountain ledge: its two rims, broken up by small notches, with a level stretch at the way up. */
  buildLedge(l) {
    const { art } = this;
    const rough = (rim) => rim.flatMap(([x, y], i) => {
      if (!i) return [[x, y]];
      const [ax, ay] = rim[i - 1];
      return [[ax + (x - ax) * art.range(0.38, 0.62) + art.range(-10, 10), (ay + y) / 2 + art.range(-34, 34)], [x, y]];
    });
    const g = GATE_HALF + 14;
    const south = rough(l.south).filter(([x]) => Math.abs(x - l.gx) > g + 45);
    const split = south.findIndex(([x]) => x > l.gx);
    south.splice(split, 0, [l.gx - g, l.gy], [l.gx + g, l.gy]);
    return smooth([...rough(l.north), ...south.reverse()], 16);
  }

  /** Uneven rim, clockwise. Only the gaps for the steps and the slope, top and bottom, are fixed. */
  buildOutline(l) {
    const { art } = this;
    const loose = l.tier === undefined ? 1 : 0.35; // ledges of a mountain must keep their width
    const gate = l.gx - l.x;
    const quarter = (from, y) =>
      Array.from({ length: 5 }, (_, i) => {
        const a = from + ((i + 0.5 + art.range(-0.25, 0.25)) / 5) * (Math.PI / 2);
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const k = 1 + art.range(-0.07, 0.06) * loose;
        return [Math.sign(c) * Math.abs(c) ** 0.62 * l.w * k, Math.sign(s) * Math.abs(s) ** 0.62 * y * k];
      }).filter(([x, py]) => Math.abs(x - (py > 0 ? gate : 0)) > GATE_HALF + 60);
    const g = GATE_HALF + 14;
    const north = [...quarter(Math.PI, l.top), [-g, -l.top], [g, -l.top], ...quarter(Math.PI * 1.5, l.top)];
    const south = [...quarter(0, l.bottom), ...quarter(Math.PI / 2, l.bottom)];
    const split = south.filter(([x]) => x > gate).length; // where the steps go
    return smooth(
      [
        ...north,
        ...south.slice(0, split), [gate + g, l.bottom], [gate - g, l.bottom], ...south.slice(split)
      ].map(([x, y]) => [l.x + x, l.y + y]),
      l.tier === undefined ? 10 : 16
    );
  }

  /**
   * Ways on and off: steps down the cliff that faces the viewer, and a gentle slope on the far side.
   * Hills have their steps to the south, valleys to the north.
   */
  gatesOf(l) {
    if (l.sealed) return []; // only to be reached through the air
    const [north, south] = [l.y - l.top, l.y + l.bottom];
    if (l.type === 'valley') {
      return [
        { kind: 'steps', outside: [l.x, north - 45], inside: [l.x, north + l.drop + 45] },
        { kind: 'slope', outside: [l.x, south + 55], inside: [l.x, south - 50] }
      ];
    }
    const steps = { kind: 'steps', outside: [l.gx, l.gy + l.drop + 32], inside: [l.gx, l.gy - 40] };
    return l.knoll || l.tier !== undefined ? [steps] : [steps, { kind: 'slope', outside: [l.x, north - 55], inside: [l.x, north + 50] }];
  }

  /** Whether a landform's rim encloses a spot. */
  encloses(l, x, y) {
    if (Math.abs(x - l.x) > l.w * 1.15 || y < l.y - l.top * 1.15 || y > l.y + l.bottom * 1.15) return false;
    let within = false;
    l.points.forEach(([ax, ay], i) => {
      const [bx, by] = l.points[(i + 1) % l.points.length];
      if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) within = !within;
    });
    return within;
  }

  /** The highest or deepest landform whose rim encloses a spot, if any. */
  landformAt(x, y) {
    for (let i = this.landforms.length - 1; i >= 0; i--) if (this.encloses(this.landforms[i], x, y)) return this.landforms[i];
    return null;
  }

  /**
   * Height of the ground under a flier. The picture shows a hilltop shifted up by its height, so (x, y) is measured
   * on the plane of the lowest ground, and what is found there appears at y - height.
   */
  heightBelow(x, y) {
    let height = 0;
    for (const l of this.landforms) if (l.elevation > height && this.encloses(l, x, y - l.elevation)) height = l.elevation;
    return height;
  }

  elevationAt(x, y) {
    return this.landformAt(x, y)?.elevation ?? 0;
  }
  /** Edges with a rock face below them: a hill's southern rim or a valley's northern one. */
  wallsOf(l) {
    return l.points
      .map((a, i) => [a, l.points[(i + 1) % l.points.length]])
      .filter(([a, b]) => (l.type === 'hill' ? b[0] < a[0] : b[0] >= a[0]));
  }

  /** Marks rims and rock faces: 2 on or right beside them, 1 close by, 0 elsewhere. */
  buildRimMask() {
    const { mask } = this;
    const [width, height] = [Math.ceil(this.width / mask), Math.ceil(this.height / mask)];
    const ctx = createCanvas(width, height).getContext('2d');
    ctx.scale(1 / mask, 1 / mask);
    for (const l of this.landforms) {
      // A higher ledge covers whatever rims run beneath it
      if (l.up) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
        ctx.beginPath();
        l.points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const [color, reach] of [['#ff0000', 58], ['#00ff00', 20]]) {
        ctx.fillStyle = ctx.strokeStyle = color;
        ctx.lineWidth = reach * 2;
        ctx.lineJoin = 'round';
        const shapes = [l.points, ...this.wallsOf(l).map(([a, b]) => [a, b, [b[0], b[1] + this.dropAt(l, a)], [a[0], a[1] + this.dropAt(l, a)]])];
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
    const marks = new Uint8Array(width * height);
    for (let i = 0; i < marks.length; i++) marks[i] = data[i * 4 + 3] < 128 ? 0 : data[i * 4 + 1] > 127 ? 2 : 1;
    return (x, y) => {
      const [col, row] = [Math.floor(x / mask), Math.floor(y / mask)];
      return col < 0 || row < 0 || col >= width || row >= height ? 0 : marks[row * width + col];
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
      if (bridge?.dir === 'v') for (const dy of [260, 320, -230, -300]) for (const dx of [170, -170, 220, -220]) spots.push([bridge.x + dx, bridge.y + dy]);
      else if (bridge) for (const dx of [-255, 255, -330, 330]) for (const dy of [-120, 150]) spots.push([bridge.x + dx, bridge.y + dy]);
      else {
        if (hill?.knoll) for (const dx of [175, -175]) for (const dy of [10, 45]) spots.push([hill.x + dx, hill.y + hill.bottom + hill.drop + dy]);
        for (let r = 130; r < 420; r += 30) for (const a of [-0.5, 0.35, -1.1, 0.9, -2.2, 2.4, -1.6, 1.6, 3.1]) spots.push([x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r]);
      }
      const open = (k) => ([sx, sy]) =>
        [-105, 0, 105].every((dx) => this.rimAt(sx + dx, sy) < 2) &&
        this.isLand(sx, sy, 110) &&
        (!hill || hill.knoll || this.landformAt(sx, sy) === hill) &&
        (bridge || this.bridges.every((b) => Math.hypot(b.x - sx, b.y - sy) > 260)) &&
        busy.every(([bx, by, r]) => Math.hypot(bx - sx, (by - sy) * 1.3) > r * k);
      const [sx, sy] = spots.find(open(1)) || spots.find(open(0.75)) || spots.find(open(0.5)) || spots[0];
      busy.push([sx, sy, 260]);
      return { x: Math.round(sx), y: Math.round(sy), mission };
    });
  }

  /** Boards along the trails that point to whatever Sprouty should do next. */
  placeGuidePosts() {
    const { terrain, trails } = this;
    const own = terrain.parts.length ? this.world.layout.trails.length : trails.length;
    const posts = [];
    trails.forEach((points, n) => {
      const count = n >= own ? 1 : n || terrain.parts.length ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const goal = Math.round(((i + 0.45) / count) * points.length);
        search: for (let d = 0; d < points.length / count / 2; d++) {
          for (const at of [goal + d, goal - d]) {
            if (!points[at]) continue;
            for (const dy of [-85, 175]) {
              const [x, y] = [points[at][0], points[at][1] + dy];
              const clear =
                this.isLand(x, y, 150) && [-140, 0, 140].every((dx) => !this.rimAt(x + dx, y)) &&
                this.bridges.every((b) => Math.hypot(b.x - x, b.y - y) > 270) &&
                !this.trailIndex.some(x, y, 150, (p) => p.y - y < 52 && y - p.y < 125) &&
                !this.footprints.some(x, y - 40, 310, (p) => Math.hypot(p.x - x, p.y - (y - 40)) < p.data + 110) &&
                posts.every((p) => Math.hypot(p.x - x, p.y - y) > 700);
              if (!clear) continue;
              posts.push({ x: Math.round(x), y: Math.round(y) });
              break search;
            }
          }
        }
      }
    });
    return posts;
  }
  // --- Island shape ----------------------------------------------------------

  /** Points along every open shore with the direction of the sea, for beaches and fog. */
  sampleShores() {
    const spots = [];
    for (const loop of this.coasts) {
      if (Math.abs(areaOf(loop)) < 200000) continue;
      const step = Math.max(8, Math.round(loop.length / Math.max(6, Math.round((loop.length * 13) / 270))));
      for (let i = 0; i < loop.length; i += step) {
        const [ax, ay] = loop[(i + loop.length - 5) % loop.length];
        const [bx, by] = loop[(i + 5) % loop.length];
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const [nx, ny] = [(by - ay) / len, -(bx - ax) / len];
        const [x, y] = loop[i];
        // Rivers are too narrow for either
        if (![260, 420].some((d) => this.landAt(x + nx * d, y + ny * d + Math.max(0, ny) * CLIFF))) spots.push({ x, y, nx, ny });
      }
    }
    return spots;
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

  addPath(path) {
    this.paths.push(path);
    for (const [x, y] of path.points) this.pathIndex.add(x, y, path);
    return path;
  }

  /** Footpaths that branch off the trails (or each other) to everything worth visiting. */
  buildPaths() {
    const { art, world } = this;
    for (const points of this.trails) this.addPath({ points, width: 78, trail: true });

    // Inside a hill or valley, paths start from its gates instead of the trail
    const starts = new Map();
    for (const l of this.landforms) {
      const gates = this.gatesOf(l);
      starts.set(l, gates.map((gate) => ({ points: [gate.inside] })));
      for (const { kind, outside, inside: [ix, iy] } of gates) {
        if (kind === 'steps') continue;
        const [ox, oy] = outside;
        this.addPath({ points: smooth([[ox, oy], [ox + art.range(-6, 6), (oy + iy) / 2], [ix, iy]], 12, false), width: 78, on: l, slope: true });
      }
    }

    // How far the open ground's paths are from a spot
    const reachTo = (x, y) => {
      for (let reach = 200; reach < 3000; reach *= 1.6) {
        let nearest = Infinity;
        this.pathIndex.some(x, y, reach, (p) => { if (!p.data.on) nearest = Math.min(nearest, Math.hypot(p.x - x, p.y - y)); return false; });
        if (nearest <= reach) return nearest;
      }
      return 3000;
    };
    const goals = [
      ...this.missions.map((m) => [m.plotX, m.plotY + 45]),
      ...[...world.npcs, ...(world.extras ?? [])].map((n) => [n.x, n.y + 26]),
      ...this.ponds.map((p) => [p.x + art.range(-60, 60), p.y + 112]),
      ...this.landforms.flatMap((l) => this.gatesOf(l).map((gate) => gate.outside)),
      ...this.landforms.flatMap((l) => (l.knoll ? [] : this.gatesOf(l).slice(1).map((gate) => gate.inside))), // a way right across
      ...world.props.filter((p) => BUILDINGS.has(p.key)).map((p) => [p.x, p.y + 28])
    ].map((goal) => ({ goal, far: reachTo(...goal) })).sort((a, b) => a.far - b.far);

    for (const { goal: [gx, gy], far } of goals) {
      let best = null;
      const on = this.landformAt(gx, gy);
      const from = on ? starts.get(on) : null;
      if (from && !from.length) continue; // no way up on foot
      const nearby = on ? null : this.pathIndex.within(gx, gy, far + 260).filter((p) => !p.data.on);
      if (nearby && !nearby.length) continue;
      for (let attempt = 0; attempt < 40; attempt++) {
        const spot = on ? null : art.pick(nearby);
        const [sx, sy] = on ? art.pick(art.pick(from).points) : [spot.x, spot.y];
        const len = Math.hypot(gx - sx, gy - sy);
        const [nx, ny] = [-(gy - sy) / len, (gx - sx) / len];
        if (len < 60) {
          if (on && len < 1) continue; // the gate itself; try for the far one
          best = { score: 0, points: null };
          break;
        }
        // Swing out one way, then usually back the other, with a few smaller kinks
        const swing = art.pick([-1, 1]) * art.range(0.12, 0.3) * len * (on?.tier === undefined ? 1 : 0.3);
        const back = swing * art.range(-0.9, 0.5);
        const count = Math.max(3, Math.round(len / 75));
        const mids = Array.from({ length: count - 1 }, (_, i) => {
          const k = (i + 1) / count;
          const out = Math.sin(Math.PI * k) * (swing * (1 - k) + back * k) * 1.5 + art.range(-13, 13);
          return [sx + (gx - sx) * k + nx * out, sy + (gy - sy) * k + ny * out];
        });
        const points = smooth([[sx, sy], ...mids, [gx, gy]], 16, false);
        let blocked = 0;
        for (const [x, y] of points) {
          if (!this.isLand(x, y, 30)) blocked += 9;
          if (this.rimAt(x, y) === 2) blocked += 3;
          if (Math.hypot(x - gx, y - gy) < 70) continue;
          this.footprints.some(x, y, 160, (p) => { if (Math.hypot(p.x - x, p.y - y) < p.data * 0.8 && Math.hypot(p.x - gx, p.y - gy) > 110) blocked += 1; return false; });
        }
        const score = blocked * 60 + len;
        if (!best || score < best.score) best = { score, points, blocked };
      }
      if (!best?.points || best.blocked >= 4) continue;
      const path = this.addPath({ points: best.points, width: art.range(30, 46), on });
      if (on) from.push(path);
    }
  }
  /** `accept` may limit the search to some of the paths. */
  onPath(x, y, margin, accept = null) {
    return this.pathIndex.some(x, y, margin + 40, ({ x: px, y: py, data }) => {
      const reach = data.width / 2 + margin;
      return Math.abs(px - x) < reach && Math.abs(py - y) < reach && (!accept || accept(data));
    });
  }

  bridgeAt(x, y, slack = 0) {
    return this.bridges.find((b) =>
      b.dir === 'v'
        ? Math.abs(b.x - x) < BRIDGE_V.half + slack && Math.abs(b.y - y) < BRIDGE_V.reach
        : Math.abs(b.x - x) < RIVER_HALF + 40 && Math.abs(b.y - y) < BRIDGE_HALF_HEIGHT + slack);
  }

  /** The rock face that has a way up here, if any. */
  climbAt(x, y) {
    return this.landforms.find((l) => {
      if (l.sealed || Math.abs(x - l.gx) >= GATE_HALF + 12) return false;
      const rim = l.type === 'valley' ? l.y - l.top : l.gy;
      return y > rim - 14 && y < rim + l.drop + 10;
    });
  }
  /** What is underfoot: 'wood' or 'stone' on bridges and steps, 'path' on worn earth, else the local ground. */
  surfaceAt(x, y) {
    const bridge = this.bridgeAt(x, y, 6);
    if (bridge) return bridge.material === 'stone' ? 'stone' : 'wood';
    const face = this.climbAt(x, y);
    if (face) return face.climb ? 'climb' : 'stone';
    const l = this.landformAt(x, y);
    // Hills and valleys are painted over any path that runs beneath them
    if (this.onPath(x, y, 0, l && ((p) => p.on === l))) return 'path';
    return this.groundThemeAt(x, y).ground;
  }

  /** The look the ground was painted with, hilltops and valley floors included. */
  groundThemeAt(x, y) {
    return (this.landformAt(x, y) || {}).theme || this.regionAt(x, y);
  }

  /** Low-resolution picture of the land, so asking whether a spot is dry costs one lookup. */
  buildLandMask() {
    const { mask } = this;
    const width = Math.ceil(this.width / mask);
    const height = Math.ceil(this.height / mask);
    const ctx = createCanvas(width, height).getContext('2d');
    ctx.scale(1 / mask, 1 / mask);
    this.traceIslands(ctx);
    ctx.fill();
    const { data } = ctx.getImageData(0, 0, width, height);
    const dry = new Uint8Array(width * height);
    let count = 0;
    for (let i = 0; i < dry.length; i++) if (data[i * 4 + 3] > 127) { dry[i] = 1; count++; }
    this.landArea = (count * mask * mask) / (AREA_UNIT * 0.75); // as if a quarter of the map were sea
    return (x, y) => {
      const [col, row] = [Math.floor(x / mask), Math.floor(y / mask)];
      return col >= 0 && row >= 0 && col < width && row < height && dry[row * width + col] === 1;
    };
  }

  /** Every coastline as one outline; lagoons run the other way round and so stay open. */
  traceIslands(ctx) {
    ctx.beginPath();
    for (const points of this.coasts) {
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    }
  }

  isLand(x, y, margin = 0) {
    const { landAt } = this;
    if (!margin) return landAt(x, y);
    return landAt(x - margin, y) && landAt(x + margin, y) && landAt(x, y - margin) && landAt(x, y + margin);
  }

  /** The start of the main trail. */
  getStart() {
    return this.trails[0].find(([x, y]) => this.isLand(x, y, 60));
  }
  addCoastColliders() {
    const [x0, y0] = [-CELL, -CELL];
    const cols = Math.ceil(this.width / CELL) + 2;
    const rows = Math.ceil(this.height / CELL) + 2;
    // Far out at sea nobody needs stopping
    const nearLand = (x, y) => [-6, -3, 0, 3, 6].some((dx) => [-6, -3, 0, 3, 6].some((dy) => this.landAt(x + dx * CELL, y + dy * CELL)));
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
        const sea = c < cols && !this.isLand(x, y) && !this.bridgeAt(x, y, -4) && nearLand(x, y) && !this.elevationAt(x, y);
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

  /** Variant is random but repeatable, except where a land has its own version. */
  pickVariant(key, land) {
    if (key === 'obj_shop_stall') return Object.keys(THEMES).indexOf(land) % variantCount(key);
    if (key === 'obj_cabin') return land === 'mountain_valley' ? 1 : land === 'autumn_forest' ? 0 : 2;
    if (key === 'obj_stone_pillar' && land === 'mountain_valley') return 1;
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
    const key = /^obj_rock_(large|small)$/.test(name) ? LOCAL_ROCK[this.regionAt(x, y).ground] || name : name;
    const { texture, frame, art, originX, originY } = getProp(scene.textures, key, this.pickVariant(key, this.landIdAt(x, y)));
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
    const v = variant ? Number(variant) : this.rng.between(0, variantCount(key) - 1);
    const { texture, frame, art, originX, originY } = getProp(this.scene.textures, key, v);
    const width = getArtBounds(art).width * scale;
    this.addShadow(x + 8, y - 3, width * 0.95, 46);
    const flip = this.rng.frac() < 0.5;
    const image = this.scene.add.image(x, y, texture, frame).setOrigin(originX, originY).setScale(scale).setFlipX(flip).setDepth(DEPTH.ENTITY + y);
    this.culler.add(image);
    this.addSolid(x, y - 10, 44, 22);
    this.planted.add(x, y, true);
    if (!this.landformAt(x, y)?.look?.barren) this.seasonal.push({ image, key, variant: v });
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
        const atGate = !l.sealed && (walls.has(a) && l.type === 'hill' ? Math.abs(x - l.gx) < GATE_HALF : y > l.y && l.type !== 'hill' ? Math.abs(x - l.gx) < GATE_HALF : Math.abs(x - l.x) < GATE_HALF && !l.knoll && l.tier === undefined);
        if (atGate) return;
        const covered = (py) => this.elevationAt(x, py) > l.elevation; // a higher ledge lies over this part, and Sprouty may walk there
        if (walls.has(a)) {
          const [top, drop] = [Math.min(a[1], b[1]), this.dropAt(l, a)];
          if (!l.up) this.addSolid(x, top + drop / 2, Math.abs(a[0] - b[0]) + 4, drop);
          else {
            const part = drop / Math.ceil(drop / 30);
            let from = null;
            for (let k = 0; k <= drop + 1; k += part) {
              const open = k + part / 2 > drop || covered(top + k + part / 2);
              if (!open) from ??= k;
              else if (from !== null) {
                this.addSolid(x, top + (from + k) / 2, Math.abs(a[0] - b[0]) + 4, k - from);
                from = null;
              }
            }
          }
        } else if (!covered(y)) this.addSolid(x, y, Math.max(18, Math.abs(a[0] - b[0]) + 4), Math.max(18, Math.abs(a[1] - b[1]) + 4));
      });
    }
  }

  /** Calls back every `gap` units along each river, with the way it flows there. */
  alongRivers(gap, visit) {
    for (const { points, bridge } of this.terrain.rivers) {
      let since = gap / 2;
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1];
        const [bx, by] = points[i];
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const flow = [(bx - ax) / len, (by - ay) / len];
        for (let d = 0; d < len; d += 10) {
          if ((since += 10) < gap) continue;
          since = 0;
          const [x, y] = [ax + flow[0] * d, ay + flow[1] * d + Math.abs(flow[0]) * 48]; // a northern bank hides the water below it
          if (x < -200 || y < 60 || x > this.width + 200 || y > this.height) continue;
          visit(x, y, flow, bridge ? Math.hypot(x - bridge[0], y - bridge[1]) : Infinity);
        }
      }
    }
  }

  addRiverRipples() {
    this.alongRivers(95, (x, y, [fx, fy], fromBridge) => {
      if (fromBridge < 250 || this.landAt(x, y) || this.landAt(x + fx * 110, y + fy * 110)) return;
      const drift = this.rng.between(-38, 38);
      const [sx, sy] = [x + fy * drift, y + Math.abs(fx) * drift * 0.5];
      const w = this.rng.between(10, 26);
      const ripple = this.scene.add.graphics({ x: sx, y: sy }).setDepth(DEPTH.WATER);
      ripple.lineStyle(3, 0xffffff, 0.8).beginPath();
      ripple.moveTo(-w, 2).lineTo(-w * 0.5, -1).lineTo(0, -2.5).lineTo(w * 0.4, -1).lineTo(w, 3).strokePath();
      const [ex, ey] = [sx + fx * 110, sy + fy * 110];
      const tween = this.scene.tweens.add({
        targets: ripple, x: ex, y: ey, alpha: { from: 0.6, to: 0 }, duration: this.rng.between(3600, 5200), delay: this.rng.between(0, 3000), repeat: -1
      });
      this.culler.add(ripple, { tween, box: [Math.min(sx, ex) - w, Math.min(sy, ey) - 5, Math.max(sx, ex) + w, Math.max(sy, ey) + 5] });
    });
  }
  // Open ground away from paths, bridges and everything interactive
  isFree(x, y, { coast, path, clearance, lift = 0, gap, looseness = 1 }) {
    if (!this.isLand(x, y, coast) || this.rimAt(x, y) || this.bridges.some((b) => Math.abs(b.x - x) < 150 && Math.abs(b.y - y) < 190)) return false;
    if (this.onPath(x, y - lift, path) || (lift && this.onPath(x, y, 34))) return false;
    if (this.taken.some(x, y - lift, 280 + clearance, (p) => Math.hypot(p.x - x, p.y - (y - lift)) < p.data * looseness + clearance)) return false;
    return !this.planted.some(x, y, gap, (p) => Math.hypot(p.x - x, (p.y - y) * 1.25) <= (p.data ? gap : gap * 0.55));
  }
  randomSpot(rules) {
    const x = this.rng.between(this.play.left, this.play.right);
    const y = this.rng.between(this.play.top + 40, this.play.bottom);
    return this.isFree(x, y, rules) ? [x, y] : null;
  }

  // Leaves a way all round, and never hides a trail or anything interactive
  canFitMesa(x, y, rx, ry, rise) {
    const hiddenTop = y - ry - rise - 140; // rooftops and plot labels included
    const front = y + ry + 100;
    if (this.bridges.some((b) => Math.abs(b.x - x) < rx + 230 && b.y > hiddenTop - 60 && b.y < front + 120)) return false;
    for (const dx of [-rx - 60, 0, rx + 60]) {
      if (!this.isLand(x + dx, y - ry - 60) || !this.isLand(x + dx, y + ry + 60)) return false;
    }
    const reach = Math.max(rx + 120, y - hiddenTop, front - y);
    if (this.trailIndex.some(x, y, reach, (p) => Math.abs(p.x - x) < rx + 70 && p.y > hiddenTop + 60 && p.y < front + 10)) return false;
    if (this.pathIndex.some(x, y, reach, (p) => Math.abs(p.x - x) < rx + 45 && p.y > y - ry - 50 && p.y < front - 30)) return false;
    if (this.taken.some(x, y, reach, (p) => Math.abs(p.x - x) < rx + 120 && p.y > hiddenTop && p.y < front)) return false;
    if (this.landforms.some((l) => Math.abs(l.x - x) < rx + l.w + 70 && l.y + l.bottom + l.drop + 70 > hiddenTop && l.y - l.top - 60 < front)) return false;
    return this.mesas.every((m) => Math.abs(m.x - x) > rx + m.rx + 90 || Math.abs(m.y - y) > ry + m.ry + 260);
  }
  /** Tall outcrops, each dressed differently. Too steep to climb, so they are solid. */
  addMesas() {
    const { textures } = this.scene;
    const { art } = this;
    const kinds = ['cottage', 'grove', 'ruin', 'hamlet', 'garden', 'cottage', 'grove', 'ruin', 'garden', 'grove', 'hamlet'];
    const count = Math.min(LITE ? 18 : 32, Math.round(this.landArea * 4.5));
    const dressings = this.rng.shuffle(Array.from({ length: count }, (_, i) => kinds[i % kinds.length]));
    for (let i = 0; i < 12000 && this.mesas.length < dressings.length; i++) {
      const dressing = dressings[this.mesas.length];
      const rx = this.rng.between(dressing === 'hamlet' && i < 900 ? 130 : 84, 165);
      const ry = this.rng.between(46, 78);
      const rise = this.rng.between(70, 190);
      const x = this.rng.between(this.play.left, this.play.right);
      const y = this.rng.between(this.play.top + 100, this.play.bottom);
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
      this.taken.add(x, y - rise / 2, 190);
    }
  }

  /** Peaks too steep to climb. */
  addCrags() {
    this.crags = (this.world.crags ?? []).map(({ x, y, w, h, snow }, i) => {
      const key = `${MESA_KEY}_crag_${i}`;
      const { textures } = this.scene;
      if (textures.exists(key)) textures.remove(key);
      const canvas = createCanvas(w * 1.2 + 40, h + 80);
      paintCrag(canvas.getContext('2d'), canvas.width / 2, canvas.height - 34, w, h, this.themeAt(x, y), this.art, snow);
      textures.addCanvas(key, canvas);
      this.addShadow(x + 22, y + 2, w * 1.2, 90, 0.24);
      const image = this.scene.add.image(x, y + 34, key).setOrigin(0.5, 1).setDepth(DEPTH.ENTITY + y);
      this.culler.add(image);
      this.addSolid(x, y - 6, w * 0.94, 34);
      this.addSolid(x, y - 34, w * 0.6, 36);
      return { image, x, y, rx: w * 0.42, ry: 0, rise: h * 0.8 };
    });
  }

  /** Thins out a mesa or peak while Sprouty is hidden behind it. */
  update(player) {
    this.fitHaze();
    for (const m of [...this.mesas, ...this.crags]) {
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
    for (let i = 0, groves = 0; i < 1100 * this.area && groves < 14 * this.landArea; i++) {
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
    for (let i = 0, n = 0; i < 900 * this.area && n < 16 * this.landArea; i++) {
      const spot = this.randomSpot({ ...rules, gap: 170 });
      if (!spot) continue;
      plant(...spot);
      n++;
    }
  }

  /** Ferns, stones, logs and other small finds, in uneven patches. Landmarks named in clues are never repeated. */
  addClutter() {
    const { rng, world } = this;
    const landmarks = new Set((world.layout.embeds ? [] : world.props).map((p) => p.key).filter((k) => !SWAYING_PROPS.has(k)));
    const bags = new Map();
    const bagFor = ({ decor }) => {
      if (!bags.has(decor)) bags.set(decor, Object.entries(decor).filter(([k]) => !landmarks.has(k)).flatMap(([k, weight]) => Array(weight).fill(k)));
      return bags.get(decor);
    };
    const place = (key, x, y) => {
      const solid = !WALKABLE_PROPS.has(key);
      if (!this.isFree(x, y, { coast: 26, path: solid ? 42 : 16, clearance: 0, gap: solid ? 105 : 62, looseness: solid ? 0.62 : 0.5 })) return false;
      this.addProp(key, x, y, rng.realInRange(solid ? 0.5 : 0.45, solid ? 0.95 : 0.85));
      this.planted.add(x, y, solid);
      return true;
    };
    for (let i = 0, n = 0; i < 5000 * this.area && n < 200 * this.landArea; i++) {
      const x = rng.between(this.play.left, this.play.right);
      const y = rng.between(this.play.top, this.play.bottom);
      if (!this.landAt(x, y)) continue;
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
    for (let i = 0; i < 40 * Math.max(1, Math.sqrt(this.area / 2)); i++) {
      const side = i % 4;
      const x = side === 0 ? -rng.between(110, mx - 60) : side === 1 ? this.width + rng.between(110, mx - 60) : rng.between(0, this.width);
      const y = side === 2 ? -rng.between(110, my - 60) : side === 3 ? this.height + rng.between(220, my - 40) : rng.between(0, this.height);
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
    const lanes = [[-110, 1], [-280, -1], [this.height + 310, -1], [this.height + 400, 1]];
    lanes.forEach(([y, dir], i) => {
      const from = dir > 0 ? -mx - 400 : this.width + mx + 400;
      const to = dir > 0 ? this.width + mx + 400 : -mx - 400;
      const boat = scene.add.image(from, y, `${world.id}_boat_${i % 2}`).setOrigin(0.5, 0.75).setFlipX(dir < 0).setDepth(DEPTH.FLAT);
      this.culler.addMoving(boat);
      const sail = scene.tweens.add({ targets: boat, x: to, duration: (135000 + i * 9000) * (this.width / 5400), repeat: -1 });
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
    this.shores.forEach(({ x, y, nx, ny }) => {
      const drop = Math.max(0, ny) * CLIFF;
      const width = rng.between(420, 640);
      this.addFogBank(x + nx * 230, y + ny * 120 + drop, width, width * 0.36, rng.realInRange(0.55, 0.8), depth);
    });
    // Thick along the rim of the map, so the sea seems to go on beyond it
    const rim = (x, y) => this.addFogBank(x, y, rng.between(1000, 1400), rng.between(420, 560), rng.realInRange(0.6, 0.8), depth);
    for (let x = -mx; x <= this.width + mx; x += 430) {
      rim(x, -my + rng.between(-20, 70));
      rim(x, this.height + my - rng.between(-20, 50));
    }
    for (let y = -my + 260; y < this.height + my - 200; y += 270) {
      rim(-mx + rng.between(-80, 40), y);
      rim(this.width + mx - rng.between(-80, 40), y);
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
    this.alongRivers(210, (x, y, flow, fromBridge) => {
      if (fromBridge > 200) this.addFogBank(x, y, rng.between(230, 320), 130, 0.7, DEPTH.WATER + 0.5);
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
      scene.tweens.add({ targets: cloud, x: { from: west, to: this.width + 2700 }, duration: duration * (this.width / 5400), repeat: -1 }).seek(rng.between(0, duration * (this.width / 5400)));
    };
    const every = LITE ? 2 : 1; // big see-through layers are what phones draw slowest
    const rows = Math.ceil(this.height / 350) * Math.max(1, Math.round(this.width / 6500));
    for (let i = 0; i < rows; i += every) {
      drift('shade', 100 + (i * 350) % (this.height + 200), rng.between(900, 1500), 0.14, rng.between(210000, 280000), 1, DEPTH.EFFECTS - 3);
    }
    for (let i = 0; i < rows * 1.2; i += every) {
      drift('fog', -500 + (i * 450) % (this.height + 1900), rng.between(1100, 1800), rng.realInRange(0.13, 0.2), rng.between(135000, 195000), CLOUD_PARALLAX, DEPTH.EFFECTS - 2);
    }
  }

  /** Keeps the haze at the edges of the view when the camera zooms. */
  fitHaze() {
    const camera = this.scene.cameras.main;
    if (this.hazeZoom === camera.zoom) return;
    this.hazeZoom = camera.zoom;
    this.haze.setDisplaySize(camera.width / camera.zoom + 4, camera.height / camera.zoom + 4);
  }

  addHaze() {
    const camera = this.scene.cameras.main;
    this.haze = this.scene.add
      .image(camera.width / 2, camera.height / 2, `${this.world.id}_mist`)
      .setScrollFactor(0)
      .setDisplaySize(camera.width / camera.zoom + 4, camera.height / camera.zoom + 4)
      .setAlpha(0.5)
      .setDepth(DEPTH.EFFECTS - 1);
  }

  // --- Ground painting -------------------------------------------------------

  drawGround() {
    const { x: mx, y: my } = SEA_MARGIN;
    const scale = this.groundScale;
    const [width, height] = [Math.round((this.width + mx * 2) * scale), Math.round((this.height + my * 2) * scale)];
    const saved = takeGround(this.world.id, width, height);
    const picture = saved || this.paintIsland(createCanvas(width, height));
    if (!saved) keepGround(this.world.id, picture);
    if (LITE) this.art = createRng(`${this.world.id}_scenery`); // so what follows looks the same with a saved ground

    // The last world's pictures are of no more use
    for (const key of this.scene.textures.getTextureKeys()) if (key.startsWith(GROUND_KEY) || key.startsWith(MESA_KEY)) this.scene.textures.remove(key);
    this.addGroundTiles(picture);
    const k = Math.min(1080 / this.width, 720 / this.height);
    this.thumbnail = createCanvas(this.width * k, this.height * k);
    this.thumbnail
      .getContext('2d')
      .drawImage(picture, mx * scale, my * scale, this.width * scale, this.height * scale, 0, 0, this.thumbnail.width, this.thumbnail.height);
    saved?.close();
  }

  paintIsland(canvas) {
    const { theme, art } = this;
    const themeAt = (x, y) => this.regionAt(x, y);
    setCoarse(this.vast);
    const { x: mx, y: my } = SEA_MARGIN;
    const scale = this.groundScale;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, mx * scale, my * scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    paintSea(ctx, -mx, -my, this.width + mx * 2, this.height + my * 2, theme, art);

    // Low beaches peeking out from under the southern cliffs
    const beaches = [];
    this.shores.forEach(({ x, y, ny }) => {
      if (ny < 0.15 || art.next() < 0.5) return;
      beaches.push({ points: organic(art, x, y + CLIFF - 8, art.range(100, 210), art.range(48, 88), { wobble: 0.22, count: 11 }), height: 12, x, y: y + CLIFF });
    });
    paintShore(ctx, [...this.coasts.map((points) => ({ points, height: CLIFF })), ...beaches], theme, art, 170, LITE || this.area > 8 ? 0.5 : 1);
    for (const b of beaches) {
      const theme = this.regionAt(b.x, b.y - CLIFF);
      const sand = { ...theme, ground: 'sand', top: theme.beach, topLight: mix(theme.beach, theme.top, 0.4) };
      paintCliffs(ctx, b.points, b.height, theme, art);
      paintTop(ctx, b.points, sand, art, 5);
      inside(ctx, b.points, () => {
        for (let i = 0; i < 90; i++) dab(ctx, b.x + art.range(-200, 200), b.y + art.range(-80, 90), art.range(1, 3), art.range(1, 2), mix(theme.beach, i % 2 ? PLUM : WARM, 0.35));
      });
      for (let i = 0; i < 4; i++) paintScrub(ctx, b.x + art.range(-80, 80), b.y + art.range(10, 40), art.range(16, 28), theme.scrub, art);
      if (art.next() < 0.5) for (const [dx, dy] of [[-40, 30], [34, 36], [0, 50]]) if (art.next() < 0.8) paintTree(ctx, b.x + dx + art.range(-14, 14), b.y + dy, art.range(88, 132), theme, art);
      if (art.next() < 0.6) stone(ctx, b.x + art.range(-90, 90), b.y + 42, art.range(12, 26), art.range(14, 30), theme.cliffLight, art);
    }
    for (const points of this.coasts) paintCliffs(ctx, points, CLIFF, themeAt, art);
    this.traceIslands(ctx);
    ctx.fillStyle = mix(theme.top, theme.topLight, 0.5);
    ctx.strokeStyle = alpha(mix(theme.topLight, '#fff6e6', 0.5), 0.75);
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    for (const points of this.coasts) paintFringe(ctx, points, themeAt, art, 17);
    this.paintGround(ctx);
    for (const b of this.bridges) this.paintBridge(ctx, b);
    for (const l of this.landforms) {
      if (l.type === 'valley') this.paintValley(ctx, l);
      else this.paintHill(ctx, l);
      this.paintPaths(ctx, this.paths.filter((p) => p.on === l));
    }
    for (const f of this.world.falls ?? []) paintFall(ctx, this, f);
    for (const pond of this.ponds) this.paintPond(ctx, pond);
    setCoarse(false);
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
          .image(x / this.groundScale - SEA_MARGIN.x, y / this.groundScale - SEA_MARGIN.y, key)
          .setOrigin(0, 0)
          .setScale(1 / this.groundScale)
          .setDepth(DEPTH.GROUND);
      }
    }
  }

  /** A tuft from a small set painted beforehand: on the largest map there are too many to draw blade by blade. */
  stampTuft(ctx, theme, light, dark, x, y, height) {
    const { art } = this;
    const tufts = (this.tufts ??= new Map());
    if (!tufts.has(theme)) {
      tufts.set(theme, Array.from({ length: 10 }, () => {
        const canvas = createCanvas(24, 20);
        blades(canvas.getContext('2d'), 12, 19, 17, 3, [light, dark], art, 0.9);
        return canvas;
      }));
    }
    const k = height / 17;
    ctx.drawImage(art.pick(tufts.get(theme)), x - 12 * k, y - 19 * k, 24 * k, 20 * k);
  }

  /** Fine texture for one area, following the local ground: blades, ripples, drifts or litter. */
  paintTurf(ctx, x, y, width, height, count, only = null, accept = null) {
    const { art } = this;
    const patch = (this.patches ??= createNoise2(art));
    const blade = (this.bladeTones ??= new Map());
    const batches = {};
    if (this.vast) count *= 0.42;
    for (let i = 0; i < count; i++) {
      const [px, py] = [x + art.next() * width, y + art.next() * height];
      if (accept ? !accept(px, py) : !only && !this.landAt(px, py)) continue;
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
        const height = (art.range(5, 9) + lush * 9) * (this.vast ? 1.35 : 1);
        if (this.vast) this.stampTuft(ctx, theme, light, dark, px, py, height);
        else if (LITE) (batches[theme.top + light] ??= new BladeBatch(ctx, light, dark, art)).add(px, py, height, 3, 0.9);
        else blades(ctx, px, py, height, 3, [light, dark], art, 0.9);
        if (ground === 'leaves' && i % 2 && this.vast) dab(ctx, px + 6, py, art.range(2, 3.4), art.range(1.2, 2.2), art.pick([...theme.flowers, '#a83c40', '#e08a3c']));
        else if (ground === 'leaves' && i % 2) leaf(ctx, px + 6, py, art.range(6, 12), art.range(0, 6.28), 2.8, art.pick([...theme.flowers, '#a83c40', '#e08a3c']), false);
        if (ground === 'moss' && i % 14 === 0) { dab(ctx, px, py - 7, 5, 5, alpha('#8dffe2', 0.2)); dab(ctx, px, py - 7, 1.7, 1.7, '#c9fff2'); }
      }
    }
    for (const batch of Object.values(batches)) batch.finish();
  }

  paintGround(target) {
    const { art } = this;
    const scale = this.groundScale;
    // Painted on its own layer and trimmed to the coast once: clipping every stroke is far too slow
    const layer = createCanvas(this.width * scale, this.height * scale);
    const ctx = layer.getContext('2d');
    ctx.scale(scale, scale);
    // Somewhere on land, or just off it
    const anywhere = () => {
      for (;;) {
        const [x, y] = [art.range(0, this.width), art.range(0, this.height)];
        if (this.landAt(x, y) || art.next() < 0.1) return [x, y];
      }
    };

    const softly = LITE || this.vast;
    const softScale = this.vast ? 0.3 : SOFT_SCALE;
    const washes = softly ? createCanvas(layer.width * softScale, layer.height * softScale) : layer;
    const soft = washes.getContext('2d');
    if (softly) soft.scale(scale * softScale, scale * softScale);
    this.paintRegions(soft);

    // Meadow patches: soft washes under ragged-edged ones
    for (let i = 0; i < 62 * this.landArea; i++) {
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
    for (let i = 0; i < 115 * this.landArea; i++) {
      const [x, y] = anywhere();
      const theme = this.regionAt(x, y);
      const tints = [mix(theme.top, theme.scrub, 0.55), theme.topLight, mix(theme.top, theme.trail, 0.5), mix(theme.top, theme.rim, 0.35)];
      const r = art.range(40, 190);
      const color = art.pick(tints);
      for (const k of [1, 0.72]) fill(soft, alpha(color, 0.13), organic(art, x, y, r * 1.5 * k, r * 0.72 * k, { wobble: 0.34, count: 13 }));
    }
    if (softly) ctx.drawImage(washes, 0, 0, this.width, this.height);
    this.paintTurf(ctx, 0, 0, this.width, this.height, 12000 * this.area);
    this.paintPaths(ctx, this.paths.filter((p) => !p.on));

    // Little finds, thickest where the noise says so
    const patch = createNoise2(art);
    for (let i = 0; i < 560 * this.landArea; i++) {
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
    for (const points of this.coasts) {
      for (let i = 0; i < points.length; i += 3) {
        const [x, y] = points[i];
        if (patch(x / 170 + 40, y / 170) < 0.42 || this.onPath(x, y, 40)) continue;
        paintScrub(ctx, x + art.range(-14, 14), y + art.range(-12, 6), art.range(14, 36), this.regionAt(x, y).scrub, art);
      }
    }
    ctx.globalCompositeOperation = 'destination-in';
    this.traceIslands(ctx);
    ctx.fill();
    target.drawImage(layer, 0, 0, this.width, this.height);
  }

  /** Region colours, painted tiny and stretched so that they melt into each other. */
  paintRegions(ctx) {
    const STEP = 18;
    const small = createCanvas(this.width / STEP, this.height / STEP);
    const sc = small.getContext('2d');
    for (let y = 0; y < small.height; y++) {
      for (let x = 0; x < small.width; x++) {
        const look = this.regionAt((x + 0.5) * STEP, (y + 0.5) * STEP);
        sc.fillStyle = look.top;
        sc.fillRect(x, y, 1, 1);
      }
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(small, 0, 0, small.width * STEP, small.height * STEP);
    // Nudged copies feather the borders further
    for (const [dx, dy, a] of [[0, 0, 0.5], [-26, 14, 0.4], [24, -18, 0.4], [10, 26, 0.35]]) {
      ctx.globalAlpha = a;
      ctx.drawImage(small, dx, dy, small.width * STEP, small.height * STEP);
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
    if (b.dir === 'v') {
      this.paintBridgeV(ctx, b);
      return;
    }
    const { art } = this;
    const theme = this.regionAt(b.x, b.y);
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

  /** A bridge that runs north to south: a flat deck between two rails, with its trestles showing at the near end. */
  paintBridgeV(ctx, b) {
    const { art } = this;
    const theme = this.regionAt(b.x, b.y);
    const isStone = b.material === 'stone';
    const [light, dark] = isStone ? ['#ddd2d3', '#8d8194'] : ['#dda26c', '#96587a'];
    const { half, reach } = BRIDGE_V;
    const [top, bottom] = [b.y - reach, b.y + reach];
    fill(ctx, alpha(PLUM, 0.24), organic(art, b.x + 22, b.y + 40, half + 26, reach * 0.9, { wobble: 0.05 }));
    for (const y of [b.y - 40, b.y + 45]) {
      for (const side of [-1, 1]) {
        const x = b.x + side * (half - 4);
        if (isStone) stone(ctx, x, y + 74, 19, 70, dark, art);
        else bough(ctx, [[x + art.range(-3, 3), y + 72], [x, y + 30], [x, y]], 16, 13, '#b5806a', '#5b3b58', art);
      }
    }
    for (let y = top; y < bottom; y += 15) {
      const [dx, skew] = [art.range(-4, 4), art.range(-3, 3)];
      if (!isStone) {
        plank(ctx, [b.x - half + dx, y + skew], [b.x + half + dx, y - skew], art.range(13, 15.5), mix(light, dark, art.range(0, 0.25)), art);
        for (const side of [-1, 1]) dab(ctx, b.x + side * (half - 9), y, 1.7, 1.7, '#5b4a5c');
      } else for (let x = -half + 12; x < half; x += art.range(23, 30)) form(ctx, organic(art, b.x + x + ((y / 15) % 2) * 6, y, art.range(12, 15), 8, { wobble: 0.1, step: 4 }), mix(light, WARM, art.range(0, 0.35)), mix(light, dark, art.range(0.3, 0.6)));
    }
    for (const side of [-1, 1]) {
      const x = b.x + side * (half + 2);
      if (isStone) for (let y = top; y <= bottom; y += art.range(20, 26)) stone(ctx, x + art.range(-2, 2), y + 8, art.range(11, 14), art.range(15, 22), light, art, { moss: art.next() < 0.3 ? [theme.topLight, theme.scrub] : null });
      else {
        const posts = [0, 0.34, 0.67, 1].map((t) => [x + art.range(-2, 2), top + 14 + t * (bottom - top - 10)]);
        for (let i = 0; i < 3; i++) for (const h of [15, 29]) {
          const [p, q] = [posts[i], posts[i + 1]];
          const sag = [[p[0], p[1] - h], [(p[0] + q[0]) / 2 + side * 3, (p[1] + q[1]) / 2 - h + 7], [q[0], q[1] - h]];
          line(ctx, '#8f6a58', 4.5, sag);
          line(ctx, '#ecd2a4', 1.8, sag.map(([a, v]) => [a, v - 1]));
        }
        for (const [px, v] of posts) { plank(ctx, [px, v + 2], [px + art.range(-2, 2), v - 38], 11, '#b57a52', art); dab(ctx, px, v - 38, 5.5, 2.8, '#eabf92'); }
      }
      for (const y of [top, bottom]) paintScrub(ctx, x + side * art.range(6, 22), y + art.range(-10, 10), art.range(12, 22), theme.scrub, art);
    }
  }

  paintPond(ctx, { x, y, shore }) {
    const { art } = this;
    const theme = this.themeAt(x, y);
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
    fill(ctx, alpha(PLUM, 0.2), points.map((p) => [p[0] + 18 + art.range(-3, 3), p[1] + this.dropAt(t, p) + 9 + art.range(-3, 3)]));
    paintCliffs(ctx, points, t.drops ? (x, y) => this.dropAt(t, [x, y]) : cliff, theme, art);
    paintTop(ctx, points, { ...theme, top: mix(theme.top, theme.topLight, 0.6), topLight: mix(theme.topLight, '#fff6dc', 0.25) }, art, 13);
    inside(ctx, points, () => {
      for (let i = 0; i < 9 * size; i++) fill(ctx, alpha(i % 2 ? theme.top : theme.topLight, 0.3), organic(art, t.x + art.range(-0.85, 0.85) * w, t.y + art.range(-top, bottom) * 0.85, art.range(30, 80), art.range(16, 38), { wobble: 0.3 }));
      this.paintTurf(ctx, t.x - w * 1.1, t.y - top * 1.1, w * 2.2, (top + bottom) * 1.1, 560 * size, theme, t.tier === undefined ? null : (x, y) => this.landformAt(x, y) === t);
      for (let i = 0; i < 16 * size; i++) flower(ctx, t.x + art.range(-0.92, 0.92) * w, t.y + art.range(-top, bottom) * 0.88, art.range(3, 5.5), art.pick(theme.flowers), art);
    });
    this.dressRim(ctx, t);
    if (t.climb) this.paintClimb(ctx, t.gx, t.gy, cliff, theme);
    else if (!t.sealed) this.paintSteps(ctx, t.gx, t.gy, cliff, theme);
    if (t.crater) this.paintCrater(ctx, t);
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
      if (art.next() < 0.55 || Math.abs(x - l.gx) < GATE_HALF + 28) continue;
      if (art.next() < 0.7) paintScrub(ctx, x, y, art.range(14, 28), theme.scrub, art);
      else stone(ctx, x, y + 5, art.range(9, 17), art.range(10, 20), theme.cliffLight, art);
    }
  }

  /** Handholds up a tall face: a rope ladder over knotted vines. */
  paintClimb(ctx, cx, s, cliff, theme) {
    const { art } = this;
    const half = 34;
    fill(ctx, alpha(PLUM, 0.22), organic(art, cx, s + cliff / 2, half + 24, cliff / 2 + 8, { wobble: 0.08, count: 12 }));
    for (let i = 0; i < 8; i++) {
      const x = cx + art.range(-1, 1) * (half + 14);
      const vine = Array.from({ length: 6 }, (_, k) => [x + art.range(-9, 9), s - 4 + (k / 5) * cliff * art.range(0.6, 1)]);
      line(ctx, mix(theme.scrub, PLUM, 0.25), 4, vine);
      for (const [vx, vy] of vine) for (const a of [0.4, 2.6]) leaf(ctx, vx, vy, art.range(9, 15), a, 4, tone(theme.topLight, theme.scrub, art.next()), false);
    }
    const sway = (y) => Math.sin(y / 60) * 3;
    const rungs = Math.round(cliff / 21);
    for (const side of [-1, 1]) {
      const rope = Array.from({ length: 9 }, (_, i) => { const y = s - 26 + (i / 8) * (cliff + 40); return [cx + side * half + sway(y), y]; });
      line(ctx, '#8f6a58', 6, rope);
      line(ctx, '#ecd2a4', 2.2, rope.map(([x, y]) => [x - 1, y]));
      plank(ctx, [cx + side * half, s + 2], [cx + side * half, s - 42], 12, '#b57a52', art);
    }
    for (let i = 0; i <= rungs; i++) {
      const y = s - 12 + (i / rungs) * (cliff + 18);
      plank(ctx, [cx - half - 6 + sway(y), y + art.range(-2, 2)], [cx + half + 6 + sway(y), y + art.range(-2, 2)], 8.5, i % 5 ? '#cf9a68' : '#e3b07c', art);
    }
  }

  /** A lake of lava in the top of a volcano. */
  paintCrater(ctx, l) {
    const { art } = this;
    const { x, y, rx, ry } = l.crater;
    const shape = (k) => organic(art, x, y, rx * k, ry * k, { wobble: 0.07, count: 12 });
    fill(ctx, '#4a2c3c', shape(1.24));
    fill(ctx, '#74384a', shape(1.12));
    const lake = shape(1);
    form(ctx, lake, '#ffb648', '#e8472c');
    inside(ctx, lake, () => {
      for (let i = 0; i < 26; i++) fill(ctx, alpha(i % 3 ? '#8f2f34' : '#ffe07a', i % 3 ? 0.55 : 0.8), organic(art, x + art.range(-1, 1) * rx, y + art.range(-1, 1) * ry, art.range(9, 34), art.range(4, 12), { wobble: 0.3 }));
    });
    for (let a = 0; a < 6.28; a += 0.34) stone(ctx, x + Math.cos(a) * rx * 1.17, y + Math.sin(a) * ry * 1.2 + 6, art.range(11, 22), art.range(12, 24), '#8a6470', art);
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
