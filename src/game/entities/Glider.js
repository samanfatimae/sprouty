import { DEPTH } from '../config.js';
import { LITE } from '../device.js';
import { PLUM, WARM, bough, form, inside, line, smooth } from '../art/brush.js';
import { alpha } from '../art/palette.js';
import { createCanvas, createRng } from '../art/landscape.js';
import { AudioSystem } from '../systems/AudioSystem.js';

const SPEED = { glide: 480, dive: 730, land: 120 };
const SINK = { glide: 62, dive: 210, land: 470 }; // height lost per second
const LIFT = 310; // height won per second in warm air
const CEILING = 2100;
const TURN = 2.7; // radians per second
const MIN_LAUNCH = 90; // lower hills are not worth unfolding a glider for
const ZOOM_OUT = LITE ? 0.72 : 0.6;
const THERMAL_RADIUS = 230;
const PUFFS = 7;
const RING_COINS = 5;
const PATH_BONUS = 40;

/**
 * Sprouty's leaf glider, with the warm air and golden rings that go with it.
 * In flight, (gx, gy) is a spot on the plane of the lowest ground and z the height above it; the picture shows it at y = gy - z.
 */
export class Glider {
  constructor(scene, player, map) {
    this.scene = scene;
    this.player = player;
    this.map = map;
    this.active = false;
    this.landing = false;
    this.rescue = null;
    this.settling = null;
    this.baseZoom = scene.cameras.main.zoom;
    this.time = 0;
    createTextures(scene.textures);

    this.wing = scene.add.image(0, -112, 'glider').setScale(0.5).setVisible(false);
    player.addAt(this.wing, 1); // behind Sprouty, in front of the shadow
    this.shadow = scene.add.ellipse(0, 0, 92, 30, 0x3d2f52, 0.36).setDepth(DEPTH.EFFECTS - 5).setVisible(false);

    this.thermals = (map.world.thermals ?? []).map(({ x, y }) => ({
      x, y,
      puffs: Array.from({ length: PUFFS }, () => scene.add.image(x, y, 'updraft').setDepth(DEPTH.EFFECTS - 4.6).setVisible(false))
    }));
    this.rings = (map.world.ringPaths ?? []).flatMap(({ from: [x0, y0, up], to: [x1, y1], rings }, path) =>
      Array.from({ length: rings }, (_, i) => {
        const k = 0.1 + (i / (rings - 1)) * 0.82;
        const [x, y] = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
        // On the line of a steady glide, a little below it so that there is height to spare
        const z = Math.max(130, up + 10 - Math.hypot(x - x0, y - y0) * (SINK.glide / SPEED.glide) * 1.06);
        return { x, y, z, path, taken: false, image: scene.add.image(x, y - z, 'sky_ring').setDepth(DEPTH.EFFECTS - 4.5).setVisible(false) };
      })
    );
    this.streak = 0;
  }

  canLaunch() {
    const { player, map } = this;
    return !this.active && !player.isActing && !player.climbing && map.elevationAt(player.x, player.y) >= MIN_LAUNCH;
  }

  launch() {
    if (!this.canLaunch()) return;
    const { player, map } = this;
    const height = map.elevationAt(player.x, player.y);
    Object.assign(this, { active: true, landing: false, rescue: null, settling: null, gx: player.x, gy: player.y + height, z: height + 24, vz: 170, speed: 260, bank: 0, heading: player.heading, streak: 0 });
    player.takeOff();
    this.wing.setVisible(true);
    this.shadow.setVisible(true);
    AudioSystem.playGliderOpen();
  }

  /** Drops towards the shadow below. */
  land() {
    if (this.active && !this.rescue) this.landing = !this.landing;
  }

  update(dt, input) {
    if (this.settling) {
      this.settle(dt);
      return;
    }
    const { map } = this;
    const len = Math.hypot(input.x, input.y);
    let wanted = len > 0.15 ? Math.atan2(input.y, input.x) : this.heading;
    if (this.rescue) wanted = Math.atan2(this.rescue.y - this.gy, this.rescue.x - this.gx);
    const turn = Math.atan2(Math.sin(wanted - this.heading), Math.cos(wanted - this.heading));
    this.heading += Math.sign(turn) * Math.min(Math.abs(turn), TURN * dt * (this.landing ? 2 : 1));
    this.bank += (Math.max(-1, Math.min(1, turn)) - this.bank) * Math.min(1, dt * 5);

    const mode = this.landing ? 'land' : input.run && !this.rescue ? 'dive' : 'glide';
    this.speed += (SPEED[mode] - this.speed) * Math.min(1, dt * (this.landing ? 5 : 2));
    const rising = !this.landing && this.thermals.some((t) => Math.hypot(t.x - this.gx, (t.y - this.gy) * 1.2) < THERMAL_RADIUS);
    let climb = rising && this.z < CEILING ? LIFT : -SINK[mode];
    if (this.rescue) climb = this.z < 190 ? 150 : 0;
    if (rising !== this.rising && rising) AudioSystem.playUpdraft();
    this.rising = rising;
    this.vz += (climb - this.vz) * Math.min(1, dt * 3);

    const gx = this.gx + Math.cos(this.heading) * this.speed * dt;
    const gy = this.gy + Math.sin(this.heading) * this.speed * dt;
    const outside = gx < -250 || gx > map.width + 250 || gy < -150 || gy > map.height + 500;
    if (outside) this.heading = Math.atan2(map.height / 2 - this.gy, map.width / 2 - this.gx);
    else if (this.isWall(gx, gy)) {
      if (this.isWall(this.gx, this.gy)) this.gy -= 420 * dt; // sank behind a mountain: back out of its shade
      else {
        this.heading += Math.PI;
        this.speed *= 0.5;
      }
    } else [this.gx, this.gy] = [gx, gy];
    this.z += this.vz * dt;

    this.checkGround();
    if (this.active) this.place();
    this.checkRings();
  }

  /** Rock in the way: a mountainside ahead, or a mountain that hides this spot from view. */
  isWall(gx, gy) {
    return Math.max(this.map.heightBelow(gx, gy), this.map.elevationAt(gx, gy - this.z)) > this.z + 16;
  }

  checkGround() {
    const { map } = this;
    const ground = map.heightBelow(this.gx, this.gy);
    this.ground = ground;
    if (this.rescue) {
      if (Math.hypot(this.rescue.x - this.gx, this.rescue.y - this.gy) < 70) this.touchDown(this.rescue.x, this.rescue.y, 0);
      return;
    }
    const hidden = map.elevationAt(this.gx, this.gy - this.z); // what the picture shows here
    const height = Math.max(ground, hidden <= this.z + 16 ? hidden : 0);
    if (this.vz > 0) return;
    if (!height && this.z < 90 && !map.isLand(this.gx, this.gy, 24)) {
      this.rescue = this.findSpot(this.gx, this.gy, 0, 6000);
      this.landing = false;
      if (this.rescue) this.scene.events.emit('glider-breeze');
      return;
    }
    if (this.z > height + 5) return;
    const spot = this.findSpot(this.gx, this.gy - height, height, 420) ?? this.findSpot(this.gx, this.gy - height, null, 2500);
    if (spot) this.touchDown(spot.x, spot.y, height);
    else this.vz = 120;
  }

  /** The nearest place to stand, at a given height or at any. */
  findSpot(x, y, height, reach) {
    const { map, scene } = this;
    const open = (sx, sy) =>
      (map.elevationAt(sx, sy) > 0 || map.isLand(sx, sy, 26)) && map.rimAt(sx, sy) < 2 && (height === null || map.elevationAt(sx, sy) === height) &&
      !scene.physics.overlapRect(sx - 27, sy - 22, 54, 34, false, true).length;
    if (open(x, y)) return { x, y };
    for (let r = 30; r <= reach; r += r < 400 ? 30 : 90) {
      const count = Math.max(10, Math.round(r / 40));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const [sx, sy] = [x + Math.cos(a) * r, y + Math.sin(a) * r];
        if (open(sx, sy)) return { x: sx, y: sy };
      }
    }
    return null;
  }

  touchDown(x, y) {
    const { player } = this;
    const far = Math.hypot(player.x - x, player.y - y);
    this.settling = { x0: player.x, y0: player.y, x, y, t: 0, time: Math.max(0.12, Math.min(0.8, far / 500)) };
  }

  settle(dt) {
    const { player } = this;
    const s = this.settling;
    s.t = Math.min(1, s.t + dt / s.time);
    const k = s.t * s.t * (3 - 2 * s.t);
    player.setPosition(s.x0 + (s.x - s.x0) * k, s.y0 + (s.y - s.y0) * k);
    this.shadow.setPosition(s.x, s.y).setScale(1);
    if (s.t < 1) return;
    this.active = this.landing = false;
    this.settling = this.rescue = null;
    this.wing.setVisible(false);
    this.shadow.setVisible(false);
    player.touchDown(s.x, s.y);
    AudioSystem.playGliderLand();
    this.scene.events.emit('glider-landed');
  }

  place() {
    const { player } = this;
    player.setPosition(this.gx, this.gy - this.z);
    player.fly(this.heading, this.bank);
    this.wing.setAngle(this.bank * 16).setScale(0.5 * (player.facing === 'side' ? 0.86 : 1), 0.5 + Math.sin(this.time * 5) * 0.012);
    this.shadow.setPosition(this.gx, this.gy - this.ground).setScale(Math.max(0.45, 1 - (this.z - this.ground) / 2600));
  }

  checkRings() {
    const { player } = this;
    for (const ring of this.rings) {
      if (ring.taken || Math.abs(ring.x - this.gx) > 420 || Math.abs(ring.z - this.z) > 420) continue;
      if (Math.hypot(ring.image.x - player.x, ring.image.y - (player.y - 60)) > 105) continue;
      ring.taken = true;
      this.streak += 1;
      AudioSystem.playRing(this.streak);
      this.scene.tweens.add({ targets: ring.image, scale: 1.9, alpha: 0, duration: 320, onComplete: () => ring.image.setVisible(false) });
      const whole = this.rings.every((r) => r.path !== ring.path || r.taken);
      this.scene.events.emit('glider-ring', { ring, coins: RING_COINS + (whole ? PATH_BONUS : 0), whole });
    }
  }

  /** Runs every frame, on foot too: warm air shimmers, rings turn, and the view widens in flight. */
  animate(dt) {
    this.time += dt;
    const camera = this.scene.cameras.main;
    const zoom = this.baseZoom * (this.active && !this.settling ? ZOOM_OUT : 1);
    if (Math.abs(camera.zoom - zoom) > 0.001) camera.setZoom(camera.zoom + (zoom - camera.zoom) * Math.min(1, dt * 2.2));
    else if (camera.zoom !== zoom) camera.setZoom(zoom);

    const view = camera.worldView;
    const seen = (x, y, margin) => x > view.x - margin && x < view.right + margin && y > view.y - margin && y < view.bottom + margin;
    for (const { x, y, puffs } of this.thermals) {
      const near = seen(x, y - 450, 900);
      puffs.forEach((puff, i) => {
        puff.setVisible(near);
        if (!near) return;
        const k = (this.time * 0.22 + i / PUFFS) % 1;
        puff.setPosition(x + Math.sin(k * 9 + i) * 26, y - k * 950).setScale(0.75 + k * 0.6).setAlpha(Math.sin(k * Math.PI) * (this.active ? 0.75 : 0.3));
      });
    }
    for (const ring of this.rings) {
      if (ring.taken) continue;
      const shown = this.active && seen(ring.image.x, ring.image.y, 100);
      ring.image.setVisible(shown);
      if (shown) ring.image.setScale(0.9 + Math.sin(this.time * 3 + ring.x) * 0.06, 0.9).setAngle(Math.sin(this.time * 1.6 + ring.y) * 7);
    }
  }

  /** Metres above the ground, for the player to read. */
  get altitude() {
    return Math.max(0, Math.round((this.z - this.ground) / 4));
  }
}

function createTextures(textures) {
  const add = (key, width, height, paint) => {
    if (textures.exists(key)) return;
    const canvas = createCanvas(width, height);
    paint(canvas.getContext('2d'), createRng(key));
    textures.addCanvas(key, canvas);
  };
  // One great leaf, folded along its midrib, over a bar to hold on to
  add('glider', 460, 230, (c, r) => {
    c.translate(230, 96);
    for (const side of [-1, 1]) line(c, '#8f6a58', 5, [[side * 118, 22], [side * 56, 86], [side * 52, 116]], false);
    bough(c, [[-62, 118], [0, 121], [62, 118]], 11, 9, '#d8a06c', '#7a4c54', r);
    const leafShape = smooth([[-222, 26], [-168, -30], [-86, -66], [0, -80], [86, -66], [168, -30], [222, 26], [150, 20], [82, 34], [0, 22], [-82, 34], [-150, 20]], 5);
    form(c, leafShape, '#b9e07a', '#4f9a58');
    inside(c, leafShape, () => {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const x = side * (14 + i * 25);
          line(c, alpha('#3f7d4c', 0.5), 3, [[x * 0.45, -62 + i * 5], [x * 0.85, -18 + i * 3], [x * 1.06, 36]]);
          line(c, alpha(WARM, 0.4), 1.6, [[x * 0.45 + 3, -61 + i * 5], [x * 0.85 + 3, -17 + i * 3], [x * 1.06 + 3, 36]]);
        }
      }
      for (let i = 0; i < 90; i++) { c.fillStyle = alpha(i % 2 ? WARM : PLUM, 0.12); c.fillRect(r.range(-220, 220), r.range(-80, 36), r.range(3, 14), 2); }
    });
    line(c, '#e4f3a4', 6, [[-220, 25], [-168, -29], [-86, -65], [0, -79], [86, -65], [168, -29], [220, 25]]);
    line(c, '#6fae50', 7, [[0, -80], [0, 24]], false);
    line(c, '#7ec45c', 6, [[0, -78], [10, -90], [24, -94]]);
  });
  add('sky_ring', 170, 170, (c) => {
    for (const [width, color] of [[30, 'rgba(255,220,110,0.22)'], [17, '#c98a2c'], [12, '#ffd04f'], [4, '#fff6cf']]) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.beginPath();
      c.ellipse(85, 85, 60, 64, 0, 0, Math.PI * 2);
      c.stroke();
    }
  });
  add('updraft', 340, 130, (c) => {
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = `rgba(255,250,225,${0.85 - i * 0.18})`;
      c.lineWidth = 9 - i * 2;
      c.beginPath();
      c.ellipse(170, 65, 152 - i * 27, 48 - i * 9, 0, i * 1.5 + 0.3, i * 1.5 + 4);
      c.stroke();
    }
  });
}
