import Phaser from '../phaser.js';
import { LITE } from '../device.js';
import { paintCharacter, REST } from '../art/characters.js';
import { createCanvas } from '../art/landscape.js';

const WIDTH = 190;
const HEIGHT = 190;
const FEET_Y = 172;
const RESOLUTION = LITE ? 0.8 : 1.5;
const FPS = LITE ? 20 : 40; // repaints per second

let nextId = 0;
let lastExtra = -1; // frame in which a background character was last repainted

/** A sprite that is repainted from its `pose` as it moves, so no animation frames are needed. */
export class CartoonActor extends Phaser.GameObjects.Image {
  constructor(scene, x, y, characterKey, { resolution = RESOLUTION, fps = FPS, priority = false } = {}) {
    const textureKey = `actor_${nextId++}`;
    const canvasTexture = scene.textures.addCanvas(textureKey, createCanvas(WIDTH * resolution, HEIGHT * resolution));
    super(scene, x, y, textureKey);
    this.setOrigin(0.5, FEET_Y / HEIGHT).setScale(1 / resolution);
    this.characterKey = characterKey;
    this.canvasTexture = canvasTexture;
    this.resolution = resolution;
    this.frameMs = 1000 / fps;
    this.priority = priority;
    this.pose = { ...REST, time: Math.random() * 10 };
    this.nextBlink = 1 + Math.random() * 3;
    this.lastPaint = -Infinity;
    this.paint();
    this.once('destroy', () => scene.textures.remove(textureKey));
  }

  /** Advances breathing and blinking, then repaints. Call after updating the pose. */
  animate(dt, visible = true) {
    const { pose } = this;
    pose.time += dt;
    this.nextBlink -= dt;
    if (this.nextBlink < -0.16) this.nextBlink = Math.random() < 0.2 ? 0.12 : 1.6 + Math.random() * 3.2;
    pose.blink = this.nextBlink < 0 ? Math.sin((-this.nextBlink / 0.16) * Math.PI) : 0;

    const now = this.scene.time.now;
    if (!visible || now - this.lastPaint < this.frameMs - 4) return;
    // Phones repaint one background character per frame at most, so that a crowd never causes a stutter
    if (LITE && !this.priority) {
      const { frame } = this.scene.game.loop;
      if (frame === lastExtra) return;
      lastExtra = frame;
    }
    this.lastPaint = now;
    this.paint();
  }

  paint() {
    const ctx = this.canvasTexture.getContext();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvasTexture.width, this.canvasTexture.height);
    ctx.setTransform(this.resolution, 0, 0, this.resolution, (WIDTH / 2) * this.resolution, FEET_Y * this.resolution);
    paintCharacter(ctx, this.characterKey, this.pose);
    this.canvasTexture.refresh();
  }
}

/** Whether something at (x, y) is close enough to the view to be worth repainting. */
export const isOnScreen = (scene, x, y) => {
  const v = scene.cameras.main.worldView;
  return x > v.x - 120 && x < v.right + 120 && y > v.y - 40 && y < v.bottom + 200;
};
