import { getWorldById } from '../data/worlds.js';
import { UIManager } from '../ui/UIManager.js';
import { prepareGround } from './groundStore.js';

/** Opens (or reopens) a world from any scene, behind a cover while it is being painted. */
export function enterWorld(scene, worldId) {
  const world = getWorldById(worldId);
  UIManager.cover(world.name, async () => {
    await prepareGround(worldId);
    if (UIManager.isModalOpen()) UIManager.closeModal();
    scene.scene.start('GameScene', { worldId });
  }, world.layout.embeds ? 'Painting a whole continent. This takes a little longer.' : '');
}
