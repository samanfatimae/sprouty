import { getRegionName } from '../config.js';
import { UIManager } from './UIManager.js';
import { icon, sheet } from './components.js';
import { getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { buildMissionObjectives } from '../data/quests.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';

export const JournalUI = {
  open(worldId) {
    let showHint = false;

    const render = () => {
      const world = getWorldById(worldId);
      const missions = getMissionsForWorld(worldId);
      const active = ProgressionSystem.getActiveMission(worldId);
      const activeProg = active ? ProgressionSystem.getMissionProgress(active.id) : null;
      const objectives = active ? buildMissionObjectives(active, activeProg, world) : [];

      const clues = SaveSystem.state.discoveredClues.filter((c) =>
        missions.some((m) => m.id === c.missionId)
      );

      const treeCardsHtml = missions
        .map((m) => {
          const p = ProgressionSystem.getMissionProgress(m.id);
          const isCurrent = active?.id === m.id && !p.completed;
          const art = p.completed
            ? m.stageArts[4]
            : p.growthStage > 0
              ? m.stageArts[p.growthStage - 1]
              : m.seedArt;
          const status = p.completed
            ? 'Grown'
            : isCurrent
              ? `${p.completedSteps.length}/${m.steps.length} steps`
              : `${m.rewardCoins} coins`;
          return `
            <div class="tree-tile ${p.completed ? 'grown' : isCurrent ? 'current' : ''}">
              <img src="${art}" alt="" />
              <strong>${m.name}</strong>
              <small>${status}</small>
            </div>
          `;
        })
        .join('');

      const missionHtml = active
        ? `
          <h3>${active.name}</h3>
          <ul class="steps">
            ${objectives.map((o) => `<li class="${o.done ? 'done' : ''}"><i>${o.done ? icon('check') : ''}</i>${o.text}</li>`).join('')}
          </ul>
          ${
            showHint
              ? `<p class="note">${active.hintText} It is ${getRegionName(world, active.seedLocation.x, active.seedLocation.y)}.</p>`
              : ''
          }
          <button class="btn tonal" id="journal-hint-btn">${icon('hint')}${showHint ? 'Hide hint' : 'Hint'}</button>`
        : '<h3>World complete</h3><p>All 6 trees here are fully grown.</p>';

      const cluesHtml = clues.length
        ? `<h3>Clues</h3>${clues.map((c) => `<p class="note"><strong>${c.speakerName}</strong>${c.text}</p>`).join('')}`
        : '';

      const html = sheet({
        title: 'Journal',
        closeId: 'journal-close',
        body: `
          <div class="journal">
            <div>${missionHtml}${cluesHtml}</div>
            <div>
              <h3>${world.name} · ${ProgressionSystem.getWorldCompletedCount(worldId)}/6</h3>
              <div class="tree-grid">${treeCardsHtml}</div>
            </div>
          </div>`
      });

      UIManager.setModalContent('journal', html, (root) => {
        UIManager.bindClick(root.querySelector('#journal-close'), () => UIManager.closeModal());
        const hintBtn = root.querySelector('#journal-hint-btn');
        if (hintBtn) {
          UIManager.bindClick(hintBtn, () => {
            showHint = !showHint;
            render();
          });
        }
      });
    };

    render();
  }
};
