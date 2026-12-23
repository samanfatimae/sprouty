import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { LITE } from '../device.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { Footprints } from '../world/Footprints.js';
import { CartoonActor } from './CartoonActor.js';

// A playful mix of walking and one-legged hops. Each leg's turn is one move, picked at random.
// `time` is in seconds, `height` in world units; `hops` are the parts of the turn spent in the air,
// and `flair` is how far the arms fly up.
const MOVES = {
  step: { chance: 38, time: 0.34, height: 0, flair: 0, hops: [] },
  hop: { chance: 34, time: 0.46, height: 17, flair: 0, hops: [[0.34, 0.84]] },
  double: { chance: 12, time: 0.66, height: 13, flair: 0.3, hops: [[0.2, 0.5], [0.58, 0.88]] },
  leap: { chance: 11, time: 0.6, height: 36, flair: 1, hops: [[0.26, 0.86]] },
  twirl: { chance: 5, time: 0.64, height: 27, flair: 0.8, hops: [[0.24, 0.86]] }
};
const EVERYDAY = new Set(['step', 'hop']); // the others never come twice in a row
const RUN_TIME = 0.78; // moves are quicker and higher at a run
const RUN_HEIGHT = 1.3;
const AIR_DRIVE = 1.1; // a slight surge in the air, made up for on the ground
const CLIMB_SPEED = 185;
const STEP_WEIGHT = 0.5; // the step is lighter than the landing, for a da-DUM rhythm
const TURN = [['side', false], ['down', false], ['side', true], ['up', false]]; // facings around a twirl

const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount;

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.shadow = scene.add.ellipse(0, 0, 58, 20, 0x4a4058, 0.26);
    this.sprite = new CartoonActor(scene, 0, 3, 'sprouty', { fps: LITE ? 30 : 40, priority: true });
    this.add([this.shadow, this.sprite]);

    // Only the feet collide, so Sprouty can stand in front of and behind things
    scene.physics.world.enable(this);
    this.body.setSize(40, 22);
    this.body.setOffset(-20, -16);
    this.body.setCollideWorldBounds(true);

    this.facing = 'down'; // 'up' | 'down' | 'side'
    this.flip = false;
    this.isActing = false;
    this.actionStart = 0;
    this.actionDuration = 0;
    this.baseWalkSpeed = 300;
    this.baseRunSpeed = 450;

    this.map = scene.map;
    this.footprints = new Footprints(scene, scene.map);
    this.moving = false;
    this.running = false;
    this.heading = Math.PI / 2;
    this.airborne = false;
    this.skipping = false;
    this.climbing = false;
    this.flying = false;
    this.move = null; // set by startBeat()
    this.moveName = 'step';
    this.hopIndex = -1;
    this.setDepth(DEPTH.ENTITY + y);
  }

  faceTowards(target) {
    this.flip = target.x < this.x;
    this.facing = 'side';
  }

  setClimbing(on) {
    if (this.climbing === on) return;
    this.climbing = on;
    const { pose } = this.sprite;
    pose.action = on ? 'climb' : null;
    pose.speed = 0;
    this.reach = 0;
    if (on) this.facing = 'up';
  }

  climb(dt, input, face) {
    const push = Math.max(-1, Math.min(1, input.y));
    this.moving = Math.abs(push) > 0.05;
    this.heading = push > 0 ? Math.PI / 2 : -Math.PI / 2;
    const speed = CLIMB_SPEED * (InventorySystem.isPowerUpActive() || input.run ? 1.5 : 1);
    this.body.setVelocity((face.gx - this.x) * 6 + input.x * 60, push * speed);
    const { pose } = this.sprite;
    pose.speed = this.moving ? 0.7 : 0;
    if (!this.moving) return;
    const before = Math.floor(this.reach * 2);
    this.reach += (Math.abs(push) * speed * dt) / 84; // two rungs a cycle
    pose.progress = this.reach % 1;
    pose.phase = this.reach * Math.PI * 2;
    if (Math.floor(this.reach * 2) !== before) AudioSystem.playStep('wood', 0.55, before % 2 ? 1 : -1);
  }

  takeOff() {
    this.halt();
    this.setClimbing(false);
    this.flying = true;
    this.body.enable = false;
    this.shadow.setVisible(false);
    this.sprite.pose.action = 'glide';
    this.setDepth(DEPTH.EFFECTS - 4);
  }

  /** Hangs below the glider, facing where it goes. */
  fly(heading, bank) {
    this.heading = heading;
    const [dx, dy] = [Math.cos(heading), Math.sin(heading)];
    this.facing = Math.abs(dx) >= Math.abs(dy) * 0.8 ? 'side' : dy < 0 ? 'up' : 'down';
    this.flip = dx < 0;
    this.sprite.setAngle(bank * 13);
  }

  touchDown(x, y) {
    this.flying = false;
    this.sprite.setAngle(0);
    this.sprite.pose.action = null;
    this.shadow.setVisible(true);
    this.body.enable = true;
    this.body.reset(x, y);
    this.touchGround(1, 1.5);
  }

  halt() {
    this.moving = false;
    this.body.setVelocity(0, 0);
  }

  playActionPose(poseKey, durationMs = 420) {
    this.isActing = true;
    this.actionStart = this.scene.time.now;
    this.actionDuration = durationMs;
    this.facing = 'side'; // actions reach sideways
    this.sprite.pose.action = poseKey;
    this.sprite.pose.progress = 0;
  }

  /** Runs every frame, including behind open menus, so Sprouty never freezes. */
  animate(dt) {
    const { pose } = this.sprite;
    if (this.isActing) {
      pose.progress = Math.min(1, (this.scene.time.now - this.actionStart) / this.actionDuration);
      if (pose.progress >= 1) {
        this.isActing = false;
        pose.action = null;
      }
    }
    this.animateSkip(dt, pose);
    const [facing, flip] = this.getFacing(pose);
    pose.facing = facing;
    this.sprite.setFlipX(facing === 'side' && flip);
    this.sprite.animate(dt);
  }

  animateSkip(dt, pose) {
    if (this.climbing || this.flying) {
      this.skipping = this.airborne = false;
    } else if (this.moving && !this.skipping) {
      this.skipping = true;
      this.startBeat(pose, 0);
    } else if (this.skipping) {
      pose.beat += dt / this.move.time;
      const hopIndex = this.move.hops.findIndex(([from, to]) => pose.beat >= from && pose.beat < to);
      if (this.airborne && hopIndex !== this.hopIndex) {
        this.airborne = false;
        this.touchGround(pose.lead, 0.75 + this.move.height / 70);
      }
      if (!this.airborne && hopIndex >= 0 && this.moving) {
        this.airborne = true;
        this.hopIndex = hopIndex;
        AudioSystem.playHop(this.map.surfaceAt(this.x, this.y), this.move.height / 17, this.moveName === 'twirl');
      }
      // Finish a hop already begun, but start nothing new once the keys are released
      if (!this.moving && !this.airborne) this.skipping = false;
      else if (pose.beat >= 1) this.startBeat(pose, pose.beat - 1);
    }

    let lift = 0;
    let stretch = 0;
    if (this.airborne) {
      const k = this.getHopProgress(pose);
      lift = Math.sin(k * Math.PI);
      stretch = 0.05 * Math.cos(k * Math.PI) ** 2;
    } else if (this.skipping) stretch = -0.07; // knees give a little on the ground
    pose.stretch += (stretch - pose.stretch) * (1 - Math.exp(-dt * 26));
    pose.skip += ((this.skipping ? 1 : 0) - pose.skip) * (1 - Math.exp(-dt * 16));
    if (pose.skip < 0.01) pose.skip = 0;

    const height = this.flying ? 0 : lift * (this.move?.height ?? 0);
    this.sprite.y = 3 - height;
    this.shadow.setScale(1 - height / 110);
  }

  /** How far through the current hop, 0 to 1. */
  getHopProgress(pose) {
    const [from, to] = this.move.hops[this.hopIndex];
    return (pose.beat - from) / (to - from);
  }

  /** Where Sprouty looks: the way they are going, except while spinning in the air. */
  getFacing(pose) {
    if (!this.airborne || this.moveName !== 'twirl' || this.isActing) return [this.facing, this.flip];
    const start = TURN.findIndex(([facing, flip]) => facing === this.facing && (facing !== 'side' || flip === this.flip));
    return TURN[(start + Math.floor(this.getHopProgress(pose) * 4 + 0.5)) % 4];
  }

  /** Steps onto the other leg, with a freshly picked move. */
  startBeat(pose, beat) {
    pose.lead = -pose.lead;
    pose.beat = beat;
    this.hopIndex = -1;
    this.moveName = this.pickMove();
    const { time, height, flair, hops } = MOVES[this.moveName];
    const airShare = hops.reduce((sum, [from, to]) => sum + to - from, 0);
    this.move = {
      hops,
      time: time * vary(0.1) * (this.running ? RUN_TIME : 1),
      height: height * vary(0.22) * (this.running ? RUN_HEIGHT : 1),
      groundDrive: (1 - AIR_DRIVE * airShare) / (1 - airShare)
    };
    pose.flair = flair;
    this.touchGround(pose.lead, hops.length ? STEP_WEIGHT : 0.75);
  }

  pickMove() {
    const options = Object.entries(MOVES).filter(([name]) => EVERYDAY.has(name) || name !== this.moveName);
    let roll = Math.random() * options.reduce((sum, [, { chance }]) => sum + chance, 0);
    return options.find(([, { chance }]) => (roll -= chance) < 0)?.[0] ?? 'hop';
  }

  touchGround(foot, weight) {
    const surface = this.map.surfaceAt(this.x, this.y);
    AudioSystem.playStep(surface, weight * (this.running ? 1.25 : 1), foot);
    this.footprints.stamp(this.x, this.y, this.heading, surface, foot);
  }

  update(dt, input) {
    // Every change of depth re-sorts the whole display list
    const depth = DEPTH.ENTITY + Math.round(this.y / 4) * 4;
    if (depth !== this.depth) this.setDepth(depth);

    if (this.isActing) {
      this.halt();
      return;
    }

    // Hand over hand up a rope ladder
    const face = this.map.climbAt(this.x, this.y);
    this.setClimbing(Boolean(face?.climb));
    if (this.climbing) {
      this.climb(dt, input, face);
      return;
    }

    // Clamp to a unit circle so diagonals aren't faster
    const len = Math.hypot(input.x, input.y);
    if (len === 0) {
      this.halt();
      return;
    }
    const dx = input.x / Math.max(1, len);
    const dy = input.y / Math.max(1, len);

    const boosted = InventorySystem.isPowerUpActive();
    this.moving = true;
    this.running = Boolean(input.run || boosted);
    this.heading = Math.atan2(dy, dx);
    const speed = (this.running ? this.baseRunSpeed : this.baseWalkSpeed) * (boosted ? 1.38 : 1);
    const drive = this.airborne ? AIR_DRIVE : (this.move?.groundDrive ?? 1);
    this.body.setVelocity(dx * speed * drive, dy * speed * drive);

    if (Math.abs(dx) >= Math.abs(dy) * 0.8) {
      this.facing = 'side';
      this.flip = dx < 0;
    } else {
      this.facing = dy < 0 ? 'up' : 'down';
    }
  }
}
