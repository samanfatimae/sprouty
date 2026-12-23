import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';

export class NPC extends Phaser.GameObjects.Container {
  constructor(scene, data) {
    super(scene, data.x, data.y);
    scene.add.existing(this);
    this.info = data;

    this.shadow = scene.add.ellipse(0, 0, 56, 18, 0x231f20, 0.2);
    this.add(this.shadow);

    this.sprite = scene.add.image(0, 8, data.spriteKey);
    this.sprite.setOrigin(0.5, 0.96);
    this.sprite.setScale(0.22);
    this.add(this.sprite);

    // Nameplate
    this.label = scene.add
      .text(0, -142, data.name.split(' ')[0], {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#231f20',
        backgroundColor: '#fff8ec',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5);
    this.add(this.label);

    // Quest / clue indicator badge
    this.badge = scene.add.image(0, -174, 'icon_clue').setDisplaySize(30, 30).setVisible(false);
    this.add(this.badge);

    // Gentle idle bob
    scene.tweens.add({
      targets: this.sprite,
      scaleY: 0.225,
      duration: 1300 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.setDepth(DEPTH.ENTITY + data.y);
  }

  setBadge(type) {
    if (!type) {
      this.badge.setVisible(false);
      return;
    }
    this.badge.setTexture(type === 'shop' ? 'icon_shop' : 'icon_clue');
    this.badge.setVisible(true);
    this.badge.y = -174 + Math.sin(this.scene.time.now * 0.005) * 4;
  }

  facePlayer(playerX) {
    this.sprite.setFlipX(playerX < this.x);
  }
}
