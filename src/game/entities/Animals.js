import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { CartoonActor, isOnScreen } from './CartoonActor.js';

const smooth = Phaser.Math.Easing.Sine.InOut;

export class Animal extends Phaser.GameObjects.Container {
  constructor(scene, data) {
    super(scene, data.x, data.y);
    scene.add.existing(this);
    this.info = data;
    this.homeX = data.x;
    this.clock = Math.random() * 6;
    this.watchUntil = 0;

    this.shadow = scene.add.ellipse(0, 0, 54, 16, 0x4a4058, 0.22);
    this.sprite = new CartoonActor(scene, 0, 3, data.spriteKey);
    this.badge = scene.add.image(0, -96, 'icon_clue').setDisplaySize(28, 28).setVisible(false);
    this.add([this.shadow, this.sprite, this.badge]);
    this.setDepth(DEPTH.ENTITY + data.y);
  }

  update(dt) {
    const { pose } = this.sprite;
    const talking = this.scene.time.now < this.watchUntil;
    pose.talk = Phaser.Math.Linear(pose.talk, talking ? 1 : 0, 0.2);
    pose.speed = 0;
    if (!talking) this.clock += dt;

    let height = 0;
    pose.stretch = Phaser.Math.Linear(pose.stretch || 0, 0, 0.3);
    pose.flop = Phaser.Math.Linear(pose.flop || 0, 0, 0.2);
    const behavior = this.info.behavior || 'hop';
    if (!talking) {
      if (behavior === 'hop' || behavior === 'bounce') height = this.hop(pose, behavior === 'bounce');
      else if (behavior === 'scurry') this.roam(dt, pose, 48, 3.6, 0.55, 17);
      else if (behavior === 'prowl') this.roam(dt, pose, 70, 7, 0.8, 8);
      else if (behavior === 'steady') this.roam(dt, pose, 34, 14, 0.9, 4);
    }
    this.sprite.y = 3 - height;
    this.shadow.setScale(1 - height / 110);
    this.sprite.animate(dt, isOnScreen(this.scene, this.x, this.y));
  }

  // Crouch, leap, land with a squash, then rest
  hop(pose, big) {
    const period = big ? 1.5 : 2.1;
    const air = big ? 0.46 : 0.36;
    const t = this.clock % period;
    if (t < 0.16) {
      pose.stretch = -0.2 * Math.sin((t / 0.16) * Math.PI * 0.5);
    } else if (t < 0.16 + air) {
      const k = (t - 0.16) / air;
      pose.stretch = 0.16 * Math.cos(k * Math.PI) ** 2;
      pose.flop = Math.cos(k * Math.PI) * 0.7;
      return Math.sin(k * Math.PI) * (big ? 38 : 24);
    } else if (t < 0.42 + air) {
      const k = (t - 0.16 - air) / 0.26;
      pose.stretch = -0.2 * Math.cos(k * Math.PI * 1.5) * (1 - k);
    }
    return 0;
  }

  // Walk out, pause, walk home; `share` is the part of each leg spent moving
  roam(dt, pose, distance, period, share, cadence) {
    const t = (this.clock % (period * 2)) / period;
    const outward = t < 1;
    const k = Math.min(1, (t % 1) / share);
    const progress = smooth(k);
    this.x = this.homeX + distance * (outward ? progress : 1 - progress);
    const moving = k < 1 ? Math.sin(k * Math.PI) : 0;
    this.sprite.setFlipX(k < 1 ? !outward : outward);
    pose.speed = moving;
    pose.phase += dt * cadence * moving;
    pose.flop = moving * 0.5;
    pose.stretch = Math.sin(pose.phase * 2) * 0.06 * moving;
  }

  setHasClue(hasClue) {
    this.badge.setVisible(hasClue);
    if (hasClue) {
      this.badge.y = -96 + Math.sin(this.scene.time.now * 0.005) * 4;
    }
  }

  facePlayer(playerX) {
    this.sprite.setFlipX(playerX < this.x);
    this.watchUntil = this.scene.time.now + 2600;
  }
}
