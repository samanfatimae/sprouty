import { UIManager } from './UIManager.js';
import { WORLD_WIDTH } from '../config.js';
import { getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';

export const MapUI = {
  open(worldId, playerX) {
    const world = getWorldById(worldId);
    const missions = getMissionsForWorld(worldId);
    const active = ProgressionSystem.getActiveMission(worldId);

    const toPct = (x) => Math.max(4, Math.min(96, (x / WORLD_WIDTH) * 100));

    const pins = [];

    // NPCs
    for (const npc of world.npcs) {
      pins.push(`
        <div class="map-pin" style="left:${toPct(npc.x)}%;top:36%;" title="${npc.name}">
          <div class="map-pin-badge" style="background:#dff2ff;">
            <img src="${npc.portrait}" alt="${npc.name}" />
          </div>
          <span class="map-pin-label">${npc.name.split(' ')[0]}</span>
        </div>
      `);
    }

    // Water sources
    for (const ws of world.waterSources) {
      pins.push(`
        <div class="map-pin" style="left:${toPct(ws.x)}%;top:55%;" title="${ws.label}">
          <div class="map-pin-badge" style="background:#cfefff;">
            <img src="./assets/icons/Resources/Water_Droplet.svg" alt="Water" />
          </div>
          <span class="map-pin-label">${ws.label}</span>
        </div>
      `);
    }

    // Tree Plots
    for (const m of missions) {
      const prog = ProgressionSystem.getMissionProgress(m.id);
      const isActive = active?.id === m.id && !prog.completed;
      const bg = prog.completed ? '#b9ea9e' : isActive ? '#ffe27a' : '#fff8ec';
      const icon = prog.completed
        ? m.stageArts[4]
        : './assets/icons/Seeds_And_Plants/Soil.svg';

      pins.push(`
        <div class="map-pin" style="left:${toPct(m.plotX)}%;top:72%;" title="#${m.index} ${m.name}">
          <div class="map-pin-badge" style="background:${bg};">
            <img src="${icon}" alt="${m.name}" />
          </div>
          <span class="map-pin-label">#${m.index} ${prog.completed ? '✓' : isActive ? 'Active' : 'Plot'}</span>
        </div>
      `);

      // Show discovered seed location or clued seed location for active mission
      if (isActive && (prog.clueFound || prog.seedCollected) && !prog.seedCollected) {
        pins.push(`
          <div class="map-pin" style="left:${toPct(m.seedLocation.x)}%;top:22%;" title="Seed Clue: ${m.seedLocation.landmark}">
            <div class="map-pin-badge" style="background:#b7fff0;">
              <img src="${m.seedArt}" alt="Seed" />
            </div>
            <span class="map-pin-label">Seed Clue!</span>
          </div>
        `);
      }
    }

    // Player pin
    pins.push(`
      <div class="map-pin" style="left:${toPct(playerX)}%;top:54%;z-index:10;" title="Sprouty (You)">
        <div class="map-pin-badge" style="background:var(--gold);transform:scale(1.15);">
          <img src="./assets/characters/Main_Character/Sprouty_Front.svg" alt="Sprouty" />
        </div>
        <span class="map-pin-label" style="background:var(--coral);">YOU</span>
      </div>
    `);

    const bgUrl = `./assets/environments/${world.envFolder}/${world.envPrefix}_Background_Full.svg`;

    const html = `
      <div class="modal-backdrop" id="map-backdrop">
        <div class="sprout-card modal-box interactive">
          <div class="modal-header">
            <h2 class="modal-title">
              <img src="./assets/icons/Navigation_Icons/World_Map.svg" alt="" />
              <span>${world.name} — Explorer Map</span>
            </h2>
            <button class="sprout-btn sprout-icon-btn" id="map-close">
              <img src="./assets/icons/Navigation_Icons/Close.svg" alt="Close" />
            </button>
          </div>
          <div class="modal-body">
            <div class="map-canvas-wrap">
              <img class="map-bg" src="${bgUrl}" alt="${world.name}" />
              <div class="map-track"></div>
              ${pins.join('')}
            </div>
            <div class="map-legend">
              <span>🟡 You (Sprouty)</span>
              <span>🔵 NPCs & Shop</span>
              <span>💧 Fresh Water Sources</span>
              <span>🌱 Active / Completed Tree Plots</span>
              <span>✨ Discovered Seed Clues</span>
            </div>
          </div>
        </div>
      </div>
    `;

    UIManager.setModalContent('map', html, (root) => {
      UIManager.bindClick(root.querySelector('#map-close'), () => UIManager.closeModal());
    });
  }
};
