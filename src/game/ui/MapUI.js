import { getPortraitUrl } from '../art/characters.js';
import { UIManager } from './UIManager.js';
import { icon, iconButton } from './components.js';
import { getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';

export const MapUI = {
  open(worldId, player, mapImageUrl) {
    const world = getWorldById(worldId);
    const { width, height } = world.layout;
    const missions = getMissionsForWorld(worldId);
    const active = ProgressionSystem.getActiveMission(worldId);

    const pct = (v, size) => Math.max(5, Math.min(95, (v / size) * 100));
    const at = (x, y) => `left:${pct(x, width)}%;top:${pct(y, height)}%;`;

    const pins = [];
    const pin = (x, y, cls, title, content, label = '') =>
      pins.push(`
        <div class="map-pin ${cls}" style="${at(x, y)}" title="${title}">
          <span>${content}</span>${label ? `<small>${label}</small>` : ''}
        </div>`);
    const img = (src) => `<img src="${src}" alt="" />`;

    for (const ws of world.waterSources) {
      pin(ws.x, ws.y, 'water', ws.label, img('./assets/icons/Resources/Water_Droplet.svg'));
    }

    for (const m of missions) {
      const prog = ProgressionSystem.getMissionProgress(m.id);
      const isActive = active?.id === m.id && !prog.completed;
      const cls = prog.completed ? 'grown' : isActive ? 'active' : 'plot';
      pin(m.plotX, m.plotY, cls, `#${m.index} ${m.name}`, prog.completed ? icon('check') : m.index, isActive ? 'Plot' : '');

      // The seed shows up once somebody has given its location away
      if (isActive && prog.clueFound && !prog.seedCollected) {
        pin(m.seedLocation.x, m.seedLocation.y, 'active', m.seedLocation.landmark, img(m.seedArt), 'Seed');
      }
    }

    for (const npc of world.npcs) {
      pin(npc.x, npc.y, 'npc', npc.name, img(getPortraitUrl(npc.spriteKey)), npc.name.split(' ')[0]);
    }

    pin(player.x, player.y, 'you', 'You', img(getPortraitUrl('sprouty')), 'You');

    const html = `
      <div class="scrim">
        <section class="map" style="--ratio: ${(width / height).toFixed(3)}" role="dialog" aria-label="Map of ${world.name}">
          <img class="map-bg" src="${mapImageUrl}" alt="" />
          ${pins.join('')}
          <h2>${world.name}</h2>
          ${iconButton('map-close', 'close', 'Close', 'tonal')}
        </section>
      </div>
    `;

    UIManager.setModalContent('map', html, (root) => {
      UIManager.bindClick(root.querySelector('#map-close'), () => UIManager.closeModal());
    });
  }
};
