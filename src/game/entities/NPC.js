import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { CartoonActor, isOnScreen } from './CartoonActor.js';

export class NPC extends Phaser.GameObjects.Container {
  constructor(scene, data) {
    super(scene, data.x, data.y);
    scene.add.existing(this);
    this.info = data;

    this.shadow = scene.add.ellipse(0, 0, 56, 18, 0x4a4058, 0.2);
    this.add(this.shadow);

    this.sprite = new CartoonActor(scene, 0, 4, data.spriteKey);
    this.add(this.sprite);
    this.talkUntil = 0;
    this.greeted = false;
    this.waveUntil = 0;

    // Nameplate
    this.label = scene.add
      .text(0, -150, data.name.split(' ')[0], {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#4a4058',
        backgroundColor: 'rgba(246,241,234,0.88)',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5);
    this.add(this.label);

    // Quest / clue indicator badge
    this.badge = scene.add.image(0, -184, 'icon_clue').setDisplaySize(30, 30).setVisible(false);
    this.add(this.badge);

    this.setDepth(DEPTH.ENTITY + data.y);
  }

  setBadge(type) {
    if (!type) {
      this.badge.setVisible(false);
      return;
    }
    this.badge.setTexture(type === 'shop' ? 'icon_shop' : 'icon_clue');
    this.badge.setVisible(true);
    this.badge.y = -184 + Math.sin(this.scene.time.now * 0.005) * 4;
  }

  /** Watches Sprouty nearby, and waves once per visit. */
  update(dt, player) {
    const now = this.scene.time.now;
    const { pose } = this.sprite;
    const dx = player.x - this.x;
    const distance = Math.hypot(dx, player.y - this.y);
    if (distance < 300 && !this.greeted) {
      this.greeted = true;
      this.waveUntil = now + 1500;
    } else if (distance > 480) {
      this.greeted = false;
    }
    const ease = 1 - Math.exp(-dt * 10);
    const talking = now < this.talkUntil;
    pose.talk += ((talking ? 1 : 0) - pose.talk) * ease;
    pose.wave += ((now < this.waveUntil && !talking ? 1 : 0) - pose.wave) * ease;
    if (pose.wave < 0.02) pose.wave = 0;
    if (pose.talk < 0.02) pose.talk = 0;
    pose.look += ((distance < 420 ? Phaser.Math.Clamp(dx / 120, -1, 1) : 0) - pose.look) * ease;
    if (!talking) {
      pose.facing = 'down';
      this.sprite.setFlipX(false);
    }
    this.sprite.animate(dt, isOnScreen(this.scene, this.x, this.y));
  }

  facePlayer(playerX) {
    this.sprite.pose.facing = 'side';
    this.sprite.pose.look = 0;
    this.sprite.setFlipX(playerX < this.x);
    this.talkUntil = this.scene.time.now + 3200;
  }
}
