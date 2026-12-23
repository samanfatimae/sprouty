import { DEPTH } from '../config.js';
import { alpha, mix } from '../art/palette.js';
import { PLUM, WARM, blades, dab } from '../art/brush.js';
import { createCanvas, createRng } from '../art/landscape.js';

// Hard ground keeps no prints
const SOFT_GROUND = new Set(['grass', 'moss', 'leaves', 'snow', 'sand', 'dune']);
const GRASSY = new Set(['grass', 'moss', 'leaves']);

const WIDTH = 52;
const HEIGHT = 44;
const RESOLUTION = 1.5;
const SLANT = 0.66; // the ground is seen at an angle
const DIRECTIONS = 8;
const FOOT_OFFSET = 9; // left and right of the line of travel
const MIN_GAP = 22; // skipping on the spot, as against a wall, must not pile up prints
const HOLD_MS = 1800;
const FADE_MS = 2600;

/** Single prints, left and right in turn, pressed into soft ground; they spring back after a while. */
export class Footprints {
  constructor(scene, map) {
    this.scene = scene;
    this.map = map;
    this.last = {}; // latest print of each foot
  }

  /** `angle` is the direction of travel in radians, `foot` is -1 for left or 1 for right. */
  stamp(x, y, angle, surface, foot) {
    if (!SOFT_GROUND.has(surface)) return;
    const last = this.last[foot];
    if (last && Math.hypot(x - last.x, y - last.y) < MIN_GAP) return;
    this.last[foot] = { x, y };

    const print = this.scene.add
      .image(x - Math.sin(angle) * foot * FOOT_OFFSET, y + Math.cos(angle) * foot * FOOT_OFFSET * SLANT, this.getTexture(this.map.groundThemeAt(x, y), surface, angle))
      .setScale(1 / RESOLUTION)
      .setDepth(DEPTH.FLAT - 0.1);
    this.scene.tweens.add({
      targets: print,
      alpha: 0,
      delay: HOLD_MS,
      duration: FADE_MS,
      ease: 'Sine.easeIn',
      onComplete: () => print.destroy()
    });
  }

  /** Painted once per ground colour and direction. */
  getTexture(theme, surface, angle) {
    const { textures } = this.scene;
    const turn = ((Math.round((angle / (Math.PI * 2)) * DIRECTIONS) % DIRECTIONS) + DIRECTIONS) % DIRECTIONS;
    const key = `footprint_${surface}_${theme.top}_${turn}`;
    if (textures.exists(key)) return key;

    const canvas = createCanvas(WIDTH * RESOLUTION, HEIGHT * RESOLUTION);
    const ctx = canvas.getContext('2d');
    const art = createRng(key);
    const grassy = GRASSY.has(surface);
    const dark = mix(grassy ? mix(theme.top, theme.scrub, 0.75) : theme.top, PLUM, grassy ? 0.3 : 0.42);
    const light = mix(theme.topLight, surface === 'snow' ? '#ffffff' : WARM, 0.45);

    ctx.scale(RESOLUTION, RESOLUTION);
    ctx.translate(WIDTH / 2, HEIGHT / 2);
    ctx.save();
    ctx.scale(1, SLANT);
    ctx.rotate((turn / DIRECTIONS) * Math.PI * 2);
    dab(ctx, 0, 0, 16, 9.5, alpha(dark, 0.16)); // flattened surroundings
    for (const [color, dx, dy, grow] of [[alpha(light, 0.75), 1, 2, 1], [alpha(dark, grassy ? 0.62 : 0.5), 0, 0, 0]]) {
      dab(ctx, 4 + dx, dy, 7.5 + grow, 5.6 + grow, color);
      dab(ctx, -7 + dx, dy, 4.4 + grow, 4.4 + grow, color);
    }
    ctx.restore();
    if (grassy) {
      // Blades knocked outwards around the prints
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + art.range(-0.2, 0.2);
        blades(ctx, Math.cos(a) * art.range(13, 17), Math.sin(a) * art.range(7, 10) + 3, art.range(5, 8), 3, [theme.topLight, mix(theme.scrub, theme.top, 0.25)], art, 1.5);
      }
    }
    textures.addCanvas(key, canvas);
    return key;
  }
}
