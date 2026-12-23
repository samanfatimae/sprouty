import Phaser from '../phaser.js';
import { addBackdrop } from '../ui/backdrop.js';
import { coinChip, icon } from '../ui/components.js';
import { WORLDS, getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIManager } from '../ui/UIManager.js';

export class CompletionScene extends Phaser.Scene {
  constructor() {
    super('CompletionScene');
  }

  init(data) {
    this.worldId = data?.worldId || 'farmland';
    this.worldBonusCoins = data?.worldBonusCoins || 0;
    this.newlyUnlockedWorld = data?.newlyUnlockedWorld || null;
  }

  create() {
    UIManager.showHUD(false);
    AudioSystem.playWorldComplete();

    const world = getWorldById(this.worldId);
    const missions = getMissionsForWorld(this.worldId);
    const isFinalWorld = world.order === WORLDS.length;

    addBackdrop(this, `${world.id}_full`, 0.75);

    const next = this.newlyUnlockedWorld;
    const html = `
      <div class="scrim">
        <section class="dialog completion" role="dialog" aria-label="${world.name} restored">
          <span class="eyebrow">${isFinalWorld ? 'Adventure complete' : 'World complete'}</span>
          <h2>${world.name} restored</h2>
          <div class="gallery">${missions.map((m) => `<img src="${m.stageArts[4]}" alt="${m.name}" title="${m.name}" />`).join('')}</div>
          <p>${isFinalWorld ? 'Every tree in all six worlds is alive again.' : next ? `${next.name} is now open.` : 'All 6 trees are thriving.'}</p>
          ${coinChip(`+${this.worldBonusCoins}`)}
          <div class="dialog-actions">
            <button class="btn text" id="comp-stay">Stay here</button>
            <button class="btn ${next ? 'tonal' : 'filled'}" id="comp-world-select">${icon('globe')}Worlds</button>
            ${next ? `<button class="btn filled" id="comp-next-world">Go to ${next.name}${icon('next')}</button>` : ''}
          </div>
        </section>
      </div>
    `;

    UIManager.setModalContent('world_complete', html, (root) => {
      const nextBtn = root.querySelector('#comp-next-world');
      if (nextBtn && this.newlyUnlockedWorld) {
        UIManager.bindClick(nextBtn, () => {
          UIManager.closeModal();
          this.scene.start('GameScene', { worldId: this.newlyUnlockedWorld.id });
        });
      }
      UIManager.bindClick(root.querySelector('#comp-world-select'), () => {
        UIManager.closeModal();
        this.scene.start('WorldSelectionScene');
      });
      UIManager.bindClick(root.querySelector('#comp-stay'), () => {
        UIManager.closeModal();
        this.scene.start('GameScene', { worldId: this.worldId });
      });
    });
  }
}
