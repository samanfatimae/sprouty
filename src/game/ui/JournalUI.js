import { getRegionName } from '../config.js';
import { UIManager } from './UIManager.js';
import { WORLDS, getWorldById } from '../data/worlds.js';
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
          const statusText = p.completed
            ? 'Mature Tree ✓'
            : isCurrent
              ? `Active (${p.completedSteps.length}/${m.steps.length} steps)`
              : 'Not Started';
          return `
            <div class="tree-progress-row ${p.completed ? 'completed' : isCurrent ? 'current' : ''}">
              <img src="${art}" alt="${m.name}" />
              <div style="flex:1;">
                <div style="font-family:var(--font-display);font-weight:700;">#${m.index} ${m.name}</div>
                <div style="font-size:0.82em;opacity:0.85;">${statusText} • Reward: ${m.rewardCoins} coins</div>
              </div>
            </div>
          `;
        })
        .join('');

      const worldProgressHtml = WORLDS.map((w) => {
        const count = ProgressionSystem.getWorldCompletedCount(w.id);
        const unlocked = ProgressionSystem.isWorldUnlocked(w.id);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:10px;background:var(--parchment);margin-bottom:4px;font-size:0.88em;">
            <span><strong>${w.order}. ${w.name}</strong></span>
            <span>${unlocked ? `${count}/6 Trees` : 'Locked'}</span>
          </div>
        `;
      }).join('');

      const html = `
        <div class="modal-backdrop" id="journal-backdrop">
          <div class="sprout-card modal-box interactive">
            <div class="modal-header">
              <h2 class="modal-title">
                <img src="./assets/icons/Navigation_Icons/Journal.svg" alt="" />
                <span>Adventure Journal — ${world.name}</span>
              </h2>
              <button class="sprout-btn sprout-icon-btn" id="journal-close">
                <img src="./assets/icons/Navigation_Icons/Close.svg" alt="Close" />
              </button>
            </div>
            <div class="modal-body">
              <div class="journal-grid">
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <div class="journal-section">
                    <h3>
                      <img src="./assets/icons/Gameplay_Actions/Quest.svg" style="width:22px;height:22px;" alt="" />
                      Current Tree Mission
                    </h3>
                    ${
                      active
                        ? `
                      <div style="font-weight:800;font-size:1.05em;margin-bottom:8px;">${active.name}</div>
                      <ul class="hud-objectives" style="font-size:0.92em;">
                        ${objectives
                          .map(
                            (o) => `
                          <li class="${o.done ? 'done' : ''}">
                            <span class="hud-obj-dot">${o.done ? '✓' : ''}</span>
                            <span>${o.text}</span>
                          </li>
                        `
                          )
                          .join('')}
                      </ul>
                      <div style="margin-top:10px;">
                        <button class="sprout-btn sprout-btn-sky" id="journal-hint-btn" style="min-height:40px;font-size:0.88em;">
                          <img src="./assets/icons/Gameplay_Actions/Clue.svg" style="width:18px;height:18px;" alt="" />
                          ${showHint ? 'Hide Hint' : 'Need a Hint?'}
                        </button>
                        ${
                          showHint
                            ? `<p style="margin:8px 0 0 0;padding:8px 10px;background:#eef9e7;border:1px solid var(--line);border-radius:10px;font-size:0.88em;font-weight:700;">${active.hintText} (${getRegionName(active.seedLocation.x, active.seedLocation.y)})</p>`
                            : ''
                        }
                      </div>
                    `
                        : '<p>All 6 trees in this world are complete!</p>'
                    }
                  </div>

                  <div class="journal-section">
                    <h3>
                      <img src="./assets/icons/Gameplay_Actions/Clue.svg" style="width:22px;height:22px;" alt="" />
                      Discovered Clues
                    </h3>
                    ${
                      clues.length
                        ? clues
                            .map(
                              (c) => `
                          <div style="padding:7px 10px;border-radius:10px;background:var(--parchment);margin-bottom:6px;font-size:0.88em;">
                            <strong>${c.speakerName}:</strong> “${c.text}”
                          </div>
                        `
                            )
                            .join('')
                        : '<p style="font-size:0.88em;opacity:0.8;">Talk to locals and animals or read signboards to gather seed clues!</p>'
                    }
                  </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:12px;">
                  <div class="journal-section">
                    <h3>
                      <img src="./assets/icons/Seeds_And_Plants/Tree.svg" style="width:22px;height:22px;" alt="" />
                      World Trees (${ProgressionSystem.getWorldCompletedCount(worldId)}/6)
                    </h3>
                    <div class="tree-progress-list">${treeCardsHtml}</div>
                  </div>

                  <div class="journal-section">
                    <h3>World Progression</h3>
                    ${worldProgressHtml}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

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
