import Phaser from '../phaser.js';
import { ASSET_KEYS, DEPTH } from '../config.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';

const SCALE = 0.22;
const FEET_ORIGIN = { side: 0.95, front: 0.98 }; // side poses are 560x760, front/back 300x600

const ACTION_TEXTURES = {
  dig: ASSET_KEYS.SPROUTY_DIG,
  plant: ASSET_KEYS.SPROUTY_PLANT,
  water: ASSET_KEYS.SPROUTY_WATER,
  use_tool: ASSET_KEYS.SPROUTY_USE_TOOL,
  interact: ASSET_KEYS.SPROUTY_INTERACT
};

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.shadow = scene.add.ellipse(0, 0, 58, 20, 0x231f20, 0.24);
    this.sprite = scene.add.sprite(0, 0, ASSET_KEYS.SPROUTY_FRONT).setScale(SCALE);
    this.add([this.shadow, this.sprite]);

    // Only the feet collide, so Sprouty can stand in front of and behind things
    scene.physics.world.enable(this);
    this.body.setSize(40, 22);
    this.body.setOffset(-20, -16);
    this.body.setCollideWorldBounds(true);

    this.facing = 'down'; // 'up' | 'down' | 'side'
    this.flip = false;
    this.isActing = false;
    this.actionLockUntil = 0;
    this.stepTimer = 0;
    this.baseWalkSpeed = 300;
    this.baseRunSpeed = 450;
    this.showIdle();
    this.setDepth(DEPTH.ENTITY + y);
  }

  faceTowards(target) {
    this.flip = target.x < this.x;
    this.facing = 'side';
  }

  halt() {
    this.body.setVelocity(0, 0);
    if (!this.isActing) this.showIdle();
  }

  // Resets everything the walk, breathing and action poses may have changed
  setPose(textureKey, originY) {
    if (this.sprite.anims.isPlaying) this.sprite.stop();
    this.sprite.setTexture(textureKey);
    this.sprite.setOrigin(0.5, originY).setFlipX(this.flip).setPosition(0, 0).setAngle(0);
  }

  showIdle() {
    if (this.facing === 'side') {
      this.setPose(ASSET_KEYS.SPROUTY_IDLE, FEET_ORIGIN.side);
    } else {
      this.setPose(
        this.facing === 'up' ? ASSET_KEYS.SPROUTY_BACK : ASSET_KEYS.SPROUTY_FRONT,
        FEET_ORIGIN.front
      );
      this.sprite.setFlipX(false);
    }
    const breath = Math.sin(this.scene.time.now * 0.004) * 0.003;
    this.sprite.setScale(SCALE, SCALE + breath);
  }

  playActionPose(poseKey, durationMs = 420) {
    this.isActing = true;
    this.actionLockUntil = this.scene.time.now + durationMs;
    this.facing = 'side'; // all action artwork is drawn side-on
    this.setPose(ACTION_TEXTURES[poseKey] || ASSET_KEYS.SPROUTY_INTERACT, FEET_ORIGIN.side);

    this.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setScale(SCALE);
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: SCALE * 1.05,
      scaleY: SCALE * 0.95,
      yoyo: true,
      duration: Math.min(180, durationMs * 0.45),
      ease: 'Sine.easeInOut'
    });
  }

  update(dt, input) {
    const now = this.scene.time.now;
    this.setDepth(DEPTH.ENTITY + this.y);

    if (this.isActing) {
      this.body.setVelocity(0, 0);
      if (now < this.actionLockUntil) return;
      this.isActing = false;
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

    this.sprite.setScale(SCALE);
    if (Math.abs(dx) >= Math.abs(dy) * 0.8) {
      this.facing = 'side';
      this.flip = dx < 0;
      this.sprite.setOrigin(0.5, FEET_ORIGIN.side).setFlipX(this.flip).setPosition(0, 0).setAngle(0);
      this.sprite.play(running ? 'sprouty_run' : 'sprouty_walk', true);
    } else {
      // Front/back art is a single frame each, so the walk is a small hop and sway
      this.facing = dy < 0 ? 'up' : 'down';
      this.flip = false;
      this.setPose(
        this.facing === 'up' ? ASSET_KEYS.SPROUTY_BACK : ASSET_KEYS.SPROUTY_FRONT,
        FEET_ORIGIN.front
      );
      const phase = now * (running ? 0.016 : 0.011);
      this.sprite.setY(-Math.abs(Math.sin(phase)) * 7).setAngle(Math.sin(phase) * 3.5);
    }

    this.stepTimer += dt;
    if (this.stepTimer >= (running ? 0.24 : 0.34)) {
      this.stepTimer = 0;
      AudioSystem.playStep();
    }
  }
}
