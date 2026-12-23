import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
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

    this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, `${world.id}_full`)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setAlpha(0.75);

    const treesGallery = missions
      .map(
        (m) => `
      <div style="background:#fff;border:2.5px solid var(--ink);border-radius:14px;padding:8px;text-align:center;width:120px;">
        <img src="${m.stageArts[4]}" alt="${m.name}" style="width:68px;height:68px;object-fit:contain;" />
        <div style="font-size:0.74em;font-weight:800;line-height:1.2;">${m.name}</div>
      </div>
    `
      )
      .join('');

    const html = `
      <div class="modal-backdrop">
        <div class="sprout-card celebration-card interactive" style="width:min(92%, 820px);">
          <div class="hud-world-pill" style="background:var(--gold);color:var(--ink);">
            <img src="./assets/icons/Navigation_Icons/Achievements.svg" style="width:18px;height:18px;" alt="" />
            <span>${isFinalWorld ? 'GRAND ADVENTURE COMPLETE!' : 'WORLD COMPLETE!'}</span>
          </div>
          <h1 style="margin:0;font-family:var(--font-display);font-size:2em;">
            ${world.name} Restored!
          </h1>
          <p style="margin:0;font-weight:700;">
            ${
              isFinalWorld
                ? 'Every single tree across all six worlds is alive and glowing! You are a true Master Gardener!'
                : `All 6 ${world.treeSpecies} trees are thriving in ${world.name}!`
            }
          </p>

          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:6px 0;">
            ${treesGallery}
          </div>

          <div class="coin-badge">
            <img src="./assets/icons/Resources/Money_Bag.svg" alt="Bonus" />
            <span>World Bonus: +${this.worldBonusCoins} Coins</span>
          </div>

          ${
            this.newlyUnlockedWorld
              ? `<div class="sprout-panel" style="padding:10px 18px;background:#e5f6dc;font-weight:800;">
                   ✨ New World Unlocked: <strong>${this.newlyUnlockedWorld.name}</strong>!
                 </div>`
              : ''
          }

          <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
            ${
              this.newlyUnlockedWorld
                ? `<button class="sprout-btn sprout-btn-green" id="comp-next-world">
                     Travel to ${this.newlyUnlockedWorld.name} ▶
                   </button>`
                : ''
            }
            <button class="sprout-btn sprout-btn-sky" id="comp-world-select">World Selection</button>
            <button class="sprout-btn" id="comp-stay">Keep Exploring ${world.name}</button>
          </div>
        </div>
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
