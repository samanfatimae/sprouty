import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { getProp } from '../art/objectTextures.js';

const INK = '#4a3040';
const ACCENT = '#a8352f';

const write = (scene, x, y, size, color) =>
  scene.add.text(x, y, '', { fontFamily: 'Nunito, sans-serif', fontSize: `${size}px`, fontStyle: '900', color, align: 'center' }).setOrigin(0.5);

/** Shrinks a line of text until it fits its board. */
function fit(text, value, width) {
  text.setScale(1).setText(value);
  if (text.width > width) text.setScale(width / text.width);
}

class Signboard extends Phaser.GameObjects.Container {
  constructor(scene, x, y, prop, variant) {
    super(scene, x, y);
    scene.add.existing(this);
    const { texture, frame, originX, originY } = getProp(scene.textures, prop, variant);
    this.shadow = scene.add.ellipse(4, 0, 170, 22, 0x4a4058, 0.2);
    this.board = scene.add.image(0, 0, texture, frame).setOrigin(originX, originY);
    this.add([this.shadow, this.board]);
    this.setDepth(DEPTH.ENTITY + y);
  }

  arrow(x, y, size) {
    const arrow = this.scene.add.image(x, y, 'sign_arrow').setDisplaySize(size, size);
    this.add(arrow);
    return arrow;
  }

  pointAt(arrow, target) {
    arrow.setRotation(Math.atan2(target.y - this.y, target.x - this.x));
  }
}

/** Stands beside a hidden seed, and only while that seed is the one to find. */
export class ClueSign extends Signboard {
  constructor(scene, { x, y, mission, solid }, variant) {
    super(scene, x, y, 'obj_clue_board', variant);
    this.mission = mission;
    this.solid = solid;
    const title = write(scene, 0, -76, 22, INK);
    const detail = write(scene, 14, -48, 18, ACCENT);
    this.add([title, detail]);
    fit(title, mission.seedLocation.landmark, 150);
    fit(detail, mission.seedName, 118);
    this.pointAt(this.arrow(-64, -48, 26), mission.seedLocation);
    this.glow = scene.add.circle(0, -62, 105, 0xffe07a, 0.2);
    this.addAt(this.glow, 0);
    this.badge = scene.add.image(0, -138, 'icon_clue').setDisplaySize(34, 34);
    this.add(this.badge);
  }

  refresh(active) {
    this.setVisible(active);
    this.solid.body.enable = active;
    if (!active) return;
    this.badge.y = -138 + Math.sin(this.scene.time.now * 0.005) * 5;
    this.glow.setScale(1 + Math.sin(this.scene.time.now * 0.004) * 0.06);
  }
}

/** Trail post with an arrow towards whatever Sprouty needs next. */
export class GuideSign extends Signboard {
  constructor(scene, { x, y }, variant) {
    super(scene, x, y, 'obj_guide_board', variant);
    this.pointer = this.arrow(-73, -62, 40);
    this.title = write(scene, 22, -75, 22, INK);
    this.detail = write(scene, 22, -49, 16, ACCENT);
    this.add([this.title, this.detail]);
    this.signature = '';
  }

  refresh(target) {
    const signature = target ? `${target.title}|${target.detail}` : 'done';
    if (signature === this.signature) return;
    this.signature = signature;
    this.pointer.setVisible(Boolean(target));
    fit(this.title, target ? target.title : 'All trees grown!', 138);
    fit(this.detail, target ? target.detail : 'Well done, Sprouty', 138);
    if (target) this.pointAt(this.pointer, target);
  }
}
