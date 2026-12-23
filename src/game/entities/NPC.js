import Phaser from '../phaser.js';
import { GROUND_Y } from '../config.js';

export class NPC extends Phaser.GameObjects.Container {
  constructor(scene, data) {
    super(scene, data.x, GROUND_Y);
    scene.add.existing(this);
    this.data = data;

    this.shadow = scene.add.ellipse(0, 2, 74, 16, 0x231f20, 0.2);
    this.add(this.shadow);

    this.sprite = scene.add.image(0, 8, data.spriteKey);
    this.sprite.setOrigin(0.5, 0.96);
    this.sprite.setScale(0.32);
    this.add(this.sprite);

    // Nameplate
    this.label = scene.add
      .text(0, -198, data.name.split(' ')[0], {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#231f20',
        backgroundColor: '#fff8ec',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5);
    this.add(this.label);

    // Quest / clue indicator badge
    this.badge = scene.add.image(0, -234, 'icon_clue').setDisplaySize(30, 30).setVisible(false);
    this.add(this.badge);

    // Gentle idle bob
    scene.tweens.add({
      targets: this.sprite,
      scaleY: 0.327,
      duration: 1300 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.setDepth(18);
  }

  setBadge(type) {
    if (!type) {
      this.badge.setVisible(false);
      return;
    }
    this.badge.setTexture(type === 'shop' ? 'icon_shop' : 'icon_clue');
    this.badge.setVisible(true);
    this.badge.y = -234 + Math.sin(this.scene.time.now * 0.005) * 4;
  }

  facePlayer(playerX) {
    this.sprite.setFlipX(playerX < this.x);
  }
}
