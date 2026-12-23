import Phaser from '../phaser.js';
import { WORLDS } from '../data/worlds.js';
import { TREE_MISSIONS } from '../data/trees.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { getDioramaUrl, hasDiorama } from '../art/landscape.js';
import { enterWorld } from '../world/enterWorld.js';
import { UIManager } from '../ui/UIManager.js';
import { coinChip, icon, iconButton, progress } from '../ui/components.js';

export class WorldSelectionScene extends Phaser.Scene {
  constructor() {
    super('WorldSelectionScene');
  }

  create() {
    UIManager.showHUD(false);
    UIManager.closeModal();
    AudioSystem.startMusic('menu');

    this.renderWorldSelect();
  }

  /** Fills in the pictures one at a time, nearest first, so the screen opens and scrolls at once. */
  paintPending(root, current) {
    const cards = [...root.querySelectorAll('.world-card')];
    const home = Math.max(0, cards.indexOf(current));
    const queue = cards.map((card, i) => [Math.abs(i - home), card]).sort((a, b) => a[0] - b[0]).map(([, card]) => card);
    const next = () => {
      const card = queue.shift();
      if (!card?.isConnected || !UIManager.coverEl.hidden) return;
      const img = card.querySelector('img.pending');
      if (img) {
        img.src = getDioramaUrl(card.dataset.world);
        img.classList.remove('pending');
      }
      setTimeout(next, img ? 60 : 0);
    };
    setTimeout(next, 60);
  }

  renderWorldSelect() {
    const coins = EconomySystem.getCoins();
    const totalTrees = ProgressionSystem.getTotalCompletedTrees();

    const cardsHtml = WORLDS.map((w) => {
      const unlocked = ProgressionSystem.isWorldUnlocked(w.id);
      const completed = ProgressionSystem.isWorldCompleted(w.id);
      const doneTrees = ProgressionSystem.getWorldCompletedCount(w.id);
      const status = completed ? 'Complete' : unlocked ? `${doneTrees}/6 trees` : 'Locked';

      return `
        <button class="world-card ${unlocked ? '' : 'locked'}" data-world="${w.id}" aria-disabled="${!unlocked}">
          <span class="world-art">
            <img ${hasDiorama(w.id) ? `src="${getDioramaUrl(w.id)}"` : 'class="pending"'} alt="" />
            ${completed || !unlocked ? `<i>${icon(completed ? 'check' : 'lock')}</i>` : ''}
          </span>
          <strong>${w.name}</strong>
          <small>${status}</small>
          ${progress(doneTrees / 6)}
        </button>
      `;
    }).join('');

    const html = `
      <div class="screen">
        <header class="screen-header">
          ${iconButton('ws-back', 'back', 'Main menu', 'tonal')}
          <h2>Worlds</h2>
          <span class="chip"><img src="./assets/icons/Seeds_And_Plants/Tree.svg" alt="Trees" />${totalTrees}/${TREE_MISSIONS.length}</span>
          ${coinChip(coins)}
          ${iconButton('ws-shop', 'store', 'Shop', 'tonal')}
        </header>
        <div class="carousel">${cardsHtml}</div>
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

      const current = root.querySelector(`[data-world="${SaveSystem.state.currentWorldId}"]`);
      current?.scrollIntoView({ inline: 'center', block: 'nearest' });

      root.querySelectorAll('.world-card').forEach((btn) => {
        UIManager.bindClick(btn, () => {
          const worldId = btn.getAttribute('data-world');
          if (!ProgressionSystem.isWorldUnlocked(worldId)) {
            AudioSystem.playError();
            UIManager.toast('Complete the previous world first!');
            return;
          }
          SaveSystem.state.currentWorldId = worldId;
          SaveSystem.markStarted();
          enterWorld(this, worldId);
        });
      });

      this.paintPending(root, current);
    });
  }
}
