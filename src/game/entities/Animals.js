import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';

export class Animal extends Phaser.GameObjects.Container {
  constructor(scene, data) {
    super(scene, data.x, data.y);
    scene.add.existing(this);
    this.info = data;
    this.homeX = data.x;

    this.shadow = scene.add.ellipse(0, 2, 54, 14, 0x231f20, 0.18);
    this.add(this.shadow);

    this.sprite = scene.add.image(0, 4, data.spriteKey);
    this.sprite.setOrigin(0.5, 0.92);
    this.sprite.setScale(0.3);
    this.add(this.sprite);

    this.badge = scene.add.image(0, -90, 'icon_clue').setDisplaySize(28, 28).setVisible(false);
    this.add(this.badge);

    // Distinct personality behaviors so animals don't all behave identically
    const behavior = data.behavior || 'hop';
    if (behavior === 'hop' || behavior === 'bounce') {
      scene.tweens.add({
        targets: this.sprite,
        y: -14,
        duration: behavior === 'bounce' ? 480 : 620,
        yoyo: true,
        repeat: -1,
        repeatDelay: 900 + Math.random() * 800,
        ease: 'Quad.easeOut'
      });
    } else if (behavior === 'scurry' || behavior === 'prowl') {
      const dist = behavior === 'prowl' ? 55 : 35;
      scene.tweens.add({
        targets: this,
        x: this.homeX + dist,
        duration: behavior === 'prowl' ? 2200 : 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        onYoyo: () => this.sprite.setFlipX(true),
        onRepeat: () => this.sprite.setFlipX(false)
      });
    } else if (behavior === 'perch') {
      scene.tweens.add({
        targets: this.sprite,
        angle: { from: -4, to: 4 },
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      // steady turtle wobble
      scene.tweens.add({
        targets: this.sprite,
        scaleX: 0.31,
        scaleY: 0.29,
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    this.setDepth(DEPTH.ENTITY + data.y);
  }

  setHasClue(hasClue) {
    this.badge.setVisible(hasClue);
    if (hasClue) {
      this.badge.y = -90 + Math.sin(this.scene.time.now * 0.005) * 4;
    }
  }

  facePlayer(playerX) {
    this.sprite.setFlipX(playerX < this.x);
  }
}
