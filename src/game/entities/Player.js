import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { CartoonActor } from './CartoonActor.js';

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.shadow = scene.add.ellipse(0, 0, 58, 20, 0x4a4058, 0.26);
    this.sprite = new CartoonActor(scene, 0, 3, 'sprouty');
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
    this.stepTimer = 0;
    this.baseWalkSpeed = 300;
    this.baseRunSpeed = 450;
    this.setDepth(DEPTH.ENTITY + y);
  }

  faceTowards(target) {
    this.flip = target.x < this.x;
    this.facing = 'side';
  }

  halt() {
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
    // Ease in and out of the walk; steps lengthen with real speed
    const velocity = this.body.velocity.length();
    const target = velocity > 10 ? Math.min(1.25, 0.6 + velocity / 750) : 0;
    pose.speed += (target - pose.speed) * (1 - Math.exp(-dt * 13));
    if (pose.speed < 0.01) {
      pose.speed = 0;
      pose.phase = 0;
    }
    pose.phase += dt * (velocity > 10 ? 6 + velocity * 0.018 : 6);
    pose.facing = this.facing;
    this.sprite.setFlipX(this.facing === 'side' && this.flip);
    this.sprite.animate(dt);
  }

  update(dt, input) {
    this.setDepth(DEPTH.ENTITY + this.y);

    if (this.isActing) {
      this.halt();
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
    const running = input.run || boosted;
    const speed = (running ? this.baseRunSpeed : this.baseWalkSpeed) * (boosted ? 1.38 : 1);
    this.body.setVelocity(dx * speed, dy * speed);

    if (Math.abs(dx) >= Math.abs(dy) * 0.8) {
      this.facing = 'side';
      this.flip = dx < 0;
    } else {
      this.facing = dy < 0 ? 'up' : 'down';
    }

    this.stepTimer += dt;
    if (this.stepTimer >= (running ? 0.24 : 0.34)) {
      this.stepTimer = 0;
      AudioSystem.playStep();
    }
  }
}
