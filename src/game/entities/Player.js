import Phaser from '../phaser.js';
import { ASSET_KEYS, GROUND_Y, WORLD_WIDTH } from '../config.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';

export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    // Shadow oval on ground
    this.shadow = scene.add.ellipse(0, 0, 74, 18, 0x231f20, 0.22);
    this.add(this.shadow);

    // Sprite centered with bottom at feet (560x760 SVG scaled nicely to ~190px tall)
    this.sprite = scene.add.sprite(0, 12, ASSET_KEYS.SPROUTY_IDLE);
    this.sprite.setOrigin(0.5, 0.92);
    this.sprite.setScale(0.28);
    this.add(this.sprite);

    // Enable arcade physics body on the container
    scene.physics.world.enable(this);
    this.body.setSize(60, 145);
    this.body.setOffset(-30, -145);
    this.body.setCollideWorldBounds(true);
    this.body.setMaxVelocity(560, 1100);

    this.facing = 1; // 1 = right, -1 = left
    this.isActing = false;
    this.actionLockUntil = 0;
    this.stepTimer = 0;
    this.baseWalkSpeed = 320;
    this.baseRunSpeed = 460;
    this.jumpVelocity = -660;
    this.setDepth(25);
  }

  playActionPose(poseKey, durationMs = 420) {
    this.isActing = true;
    this.actionLockUntil = this.scene.time.now + durationMs;

    const map = {
      dig: ASSET_KEYS.SPROUTY_DIG,
      plant: ASSET_KEYS.SPROUTY_PLANT,
      water: ASSET_KEYS.SPROUTY_WATER,
      use_tool: ASSET_KEYS.SPROUTY_USE_TOOL,
      interact: ASSET_KEYS.SPROUTY_INTERACT
    };
    const tex = map[poseKey] || ASSET_KEYS.SPROUTY_INTERACT;
    this.sprite.setTexture(tex);

    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: 0.295,
      scaleY: 0.265,
      yoyo: true,
      duration: Math.min(180, durationMs * 0.45),
      ease: 'Sine.easeInOut'
    });
  }

  update(dt, input) {
    const now = this.scene.time.now;
    if (this.isActing && now >= this.actionLockUntil) {
      this.isActing = false;
    }

    // Keep shadow aligned on ground level under player
    const heightAboveGround = Math.max(0, GROUND_Y - this.y);
    const shadowScale = Math.max(0.45, 1 - heightAboveGround / 320);
    this.shadow.setPosition(0, heightAboveGround + 2);
    this.shadow.setScale(shadowScale, shadowScale);

    const boostMult = InventorySystem.isPowerUpActive() ? 1.38 : 1.0;

    if (this.isActing) {
      this.body.setVelocityX(0);
      return;
    }

    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const running = input.run || InventorySystem.isPowerUpActive();
    const speed = (running ? this.baseRunSpeed : this.baseWalkSpeed) * boostMult;

    this.body.setVelocityX(moveDir * speed);

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.sprite.setFlipX(this.facing < 0);
    }

    const onGround = this.body.blocked.down || this.body.touching.down || this.y >= GROUND_Y - 2;
    if (input.jump && onGround) {
      this.body.setVelocityY(this.jumpVelocity);
      AudioSystem.playJump();
    }

    // Clamp cleanly inside world bounds
    if (this.x < 60) this.x = 60;
    if (this.x > WORLD_WIDTH - 60) this.x = WORLD_WIDTH - 60;

    // Frame animation selection from supplied Sprouty poses
    if (!onGround) {
      this.sprite.setTexture(ASSET_KEYS.SPROUTY_JUMP);
      if (this.sprite.anims.isPlaying) this.sprite.stop();
    } else if (moveDir !== 0) {
      const animKey = running ? 'sprouty_run' : 'sprouty_walk';
      if (this.sprite.anims.currentAnim?.key !== animKey || !this.sprite.anims.isPlaying) {
        this.sprite.play(animKey);
      }
      this.stepTimer += dt;
      const interval = running ? 0.24 : 0.34;
      if (this.stepTimer >= interval) {
        this.stepTimer = 0;
        AudioSystem.playStep();
      }
    } else {
      if (this.sprite.anims.isPlaying) this.sprite.stop();
      this.sprite.setTexture(ASSET_KEYS.SPROUTY_IDLE);
      // Gentle breathing idle scale
      const breath = 0.28 + Math.sin(now * 0.004) * 0.004;
      this.sprite.setScale(0.28, breath);
    }
  }
}
