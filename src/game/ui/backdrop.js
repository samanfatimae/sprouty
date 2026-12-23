import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { RENDER_SCALE } from '../device.js';

/** Keeps the 1920x1080 design area centred; the canvas itself grows to fill any screen shape. */
export function centerStage(scene) {
  const center = () => scene.cameras.main?.setZoom(RENDER_SCALE).centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
  center();
  scene.scale.on('resize', center);
  scene.events.once('shutdown', () => scene.scale.off('resize', center));
}

/** A picture covering the whole screen, whatever its aspect ratio. */
export function addBackdrop(scene, key, alpha) {
  const image = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, key).setAlpha(alpha);
  const cover = () => image.setScale(Math.max(scene.scale.width / image.width, scene.scale.height / image.height) / RENDER_SCALE);
  cover();
  scene.scale.on('resize', cover);
  scene.events.once('shutdown', () => scene.scale.off('resize', cover));
  centerStage(scene);
  return image;
}
