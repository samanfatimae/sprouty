import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { WORLDS } from '../data/worlds.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { getDioramaUrl } from '../art/landscape.js';
import { UIManager } from '../ui/UIManager.js';

export class WorldSelectionScene extends Phaser.Scene {
  constructor() {
    super('WorldSelectionScene');
  }

  create() {
    UIManager.showHUD(false);
    UIManager.closeModal();
    AudioSystem.startMusic('menu');

    this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'farmland_full')
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setAlpha(0.3);

    this.renderWorldSelect();
  }

  renderWorldSelect() {
    const coins = EconomySystem.getCoins();
    const totalTrees = ProgressionSystem.getTotalCompletedTrees();

    const cardsHtml = WORLDS.map((w) => {
      const unlocked = ProgressionSystem.isWorldUnlocked(w.id);
      const completed = ProgressionSystem.isWorldCompleted(w.id);
      const doneTrees = ProgressionSystem.getWorldCompletedCount(w.id);
      const pct = Math.round((doneTrees / 6) * 100);
      const thumb = getDioramaUrl(w.id);

      return `
        <div class="sprout-panel interactive world-card" data-world="${w.id}"
             style="padding:12px;display:flex;flex-direction:column;gap:8px;cursor:${unlocked ? 'pointer' : 'not-allowed'};opacity:${unlocked ? 1 : 0.72};background:${completed ? '#e7eadb' : 'rgba(246,241,234,0.92)'};">
          <div style="position:relative;border:1px solid var(--line);border-radius:12px;overflow:hidden;height:112px;background:#c3ccd2;">
            <img class="world-thumb" src="${thumb}" alt="${w.name}" style="width:100%;height:100%;object-fit:cover;object-position:50% 25%;filter:${unlocked ? 'none' : 'saturate(0.35)'};" />
            <div style="position:absolute;top:6px;left:6px;background:var(--ink);color:#fff;border-radius:999px;padding:2px 9px;font-size:0.74em;font-weight:800;">
              World ${w.order}
            </div>
            ${
              completed
                ? `<div style="position:absolute;top:6px;right:6px;background:var(--leaf);color:#fff;border:1px solid var(--line);border-radius:999px;padding:2px 8px;font-size:0.72em;font-weight:800;">COMPLETED ✓</div>`
                : !unlocked
                  ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(120,126,142,0.35);">
                       <img src="./assets/icons/Navigation_Icons/Lock.svg" style="width:42px;height:42px;" alt="Locked" />
                     </div>`
                  : ''
            }
          </div>
          <div style="font-family:var(--font-display);font-weight:700;font-size:1.08em;">${w.name}</div>
          <div style="font-size:0.78em;color:#75697c;line-height:1.25;min-height:2.5em;">${w.subtitle}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.84em;font-weight:800;">
            <span>${unlocked ? `${doneTrees}/6 Trees` : 'LOCKED'}</span>
            <span style="color:var(--leaf-dark);">${pct}%</span>
          </div>
          <div style="height:10px;background:#ddd5d3;border:1px solid var(--line);border-radius:999px;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:${completed ? 'var(--leaf)' : 'var(--gold)'};"></div>
          </div>
          <button class="sprout-btn ${unlocked ? (completed ? 'sprout-btn-sky' : 'sprout-btn-green') : ''} enter-world-btn"
                  data-world="${w.id}" ${unlocked ? '' : 'disabled'} style="min-height:42px;font-size:0.92em;">
            ${!unlocked ? 'Locked' : completed ? 'Revisit World' : 'Explore World'}
          </button>
        </div>
      `;
    }).join('');

    const html = `
      <div style="position:absolute;inset:0;padding:2% 3%;display:flex;flex-direction:column;gap:14px;pointer-events:auto;">
        <div class="sprout-panel" style="padding:10px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <button class="sprout-btn sprout-icon-btn" id="ws-back" title="Main Menu">
              <img src="./assets/icons/Navigation_Icons/Back.svg" alt="Back" />
            </button>
            <div>
              <h2 style="margin:0;font-family:var(--font-display);font-size:1.5em;">Select a World</h2>
              <div style="font-size:0.84em;font-weight:700;opacity:0.85;">Grow all 6 trees in each world to unlock the next! (${totalTrees}/36 Trees)</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="coin-badge">
              <img src="./assets/icons/Resources/Coin.svg" alt="Coins" />
              <span>${coins}</span>
            </div>
            <button class="sprout-btn sprout-btn-gold" id="ws-shop">
              <img src="./assets/icons/Navigation_Icons/Shop.svg" style="width:22px;height:22px;" alt="" />
              Equipment Shop
            </button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:14px;flex:1;align-content:center;">
          ${cardsHtml}
        </div>
      </div>
    `;

    UIManager.setModalContent('world_select', html, (root) => {
      UIManager.bindClick(root.querySelector('#ws-back'), () => {
        UIManager.closeModal();
        this.scene.start('MainMenuScene');
      });

      UIManager.bindClick(root.querySelector('#ws-shop'), () => {
        UIManager.closeModal();
        this.scene.start('ShopScene', { returnScene: 'WorldSelectionScene' });
      });

      root.querySelectorAll('.enter-world-btn').forEach((btn) => {
        UIManager.bindClick(btn, () => {
          const worldId = btn.getAttribute('data-world');
          if (!ProgressionSystem.isWorldUnlocked(worldId)) {
            AudioSystem.playError();
            UIManager.toast('Complete the previous world first!');
            return;
          }
          SaveSystem.state.currentWorldId = worldId;
          SaveSystem.markStarted();
          UIManager.closeModal();
          this.scene.start('GameScene', { worldId });
        });
      });
    });
  }
}
