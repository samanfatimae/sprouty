import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { getTheme } from '../art/palette.js';
import { CartoonActor } from '../entities/CartoonActor.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIManager } from '../ui/UIManager.js';
import { Modals } from '../ui/Modals.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    UIManager.showHUD(false);
    UIManager.closeModal();
    AudioSystem.startMusic('menu');

    // Island drifting in the mist, right of the menu card
    this.cameras.main.setBackgroundColor(getTheme('farmland').seaMist);
    const island = this.add.image(GAME_WIDTH / 2 + 260, GAME_HEIGHT / 2, 'farmland_full').setScale(1.95);
    this.hero = this.add.existing(new CartoonActor(this, island.x + 150, 715, 'sprouty', { resolution: 2 })).setScale(0.62);
    this.tweens.add({
      targets: [island, this.hero],
      y: '+=8',
      duration: 3200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.renderMenuUI();
  }

  update(time, delta) {
    // Sprouty waves every few seconds
    this.hero.pose.wave = Phaser.Math.Clamp(Math.sin(time * 0.0011) * 6 - 3.5, 0, 1);
    this.hero.animate(delta / 1000);
  }

  renderMenuUI() {
    const hasSave = SaveSystem.hasSavedGame();
    const s = SaveSystem.state.settings;

    const html = `
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:3% 4%;pointer-events:auto;">
        <div class="sprout-card" style="padding:28px 30px;width:min(92%, 32em);text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="./assets/icons/Seeds_And_Plants/Sprout.svg" style="width:52px;height:52px;" alt="Sprouty" />
            <h1 style="margin:0;font-family:var(--font-display);font-size:3.1em;letter-spacing:2px;color:var(--leaf-dark);">
              SPROUTY
            </h1>
            <img src="./assets/icons/Seeds_And_Plants/Tree.svg" style="width:52px;height:52px;" alt="Tree" />
          </div>
          <p style="margin:0;font-weight:800;color:#75697c;font-size:1.05em;">
            Explore 6 vibrant worlds, uncover hidden seeds, and grow 36 wondrous trees!
          </p>

          <div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px;margin-top:6px;">
            ${
              hasSave
                ? `<button class="sprout-btn sprout-btn-green" id="menu-continue" style="font-size:1.22em;">
                     <img src="./assets/icons/Navigation_Icons/Play.svg" style="width:24px;height:24px;" alt="" />
                     Continue Adventure
                   </button>`
                : ''
            }
            <button class="sprout-btn ${hasSave ? 'sprout-btn-gold' : 'sprout-btn-green'}" id="menu-play" style="font-size:1.18em;">
              <img src="./assets/icons/Navigation_Icons/World_Map.svg" style="width:24px;height:24px;" alt="" />
              ${hasSave ? 'New Game / Play Fresh' : 'Play Adventure'}
            </button>
            <button class="sprout-btn" id="menu-settings">
              <img src="./assets/icons/Navigation_Icons/Settings.svg" style="width:22px;height:22px;" alt="" />
              Settings
            </button>
          </div>

          <div style="display:flex;gap:10px;margin-top:4px;flex-wrap:wrap;justify-content:center;">
            <button class="sprout-btn" id="menu-sound-toggle" style="min-height:44px;font-size:0.9em;">
              Sound: <strong>${s.soundEnabled ? 'ON' : 'OFF'}</strong>
            </button>
            <button class="sprout-btn" id="menu-music-toggle" style="min-height:44px;font-size:0.9em;">
              Music: <strong>${s.musicEnabled ? 'ON' : 'OFF'}</strong>
            </button>
          </div>
        </div>
      </div>
    `;

    UIManager.setModalContent('main_menu', html, (root) => {
      const contBtn = root.querySelector('#menu-continue');
      if (contBtn) {
        UIManager.bindClick(contBtn, () => {
          AudioSystem.ensureContext();
          UIManager.closeModal();
          this.scene.start('WorldSelectionScene');
        });
      }

      UIManager.bindClick(root.querySelector('#menu-play'), () => {
        AudioSystem.ensureContext();
        if (hasSave) {
          Modals.confirmNewGame(() => {
            SaveSystem.resetNewGame();
            UIManager.closeModal();
            this.scene.start('WorldSelectionScene');
          });
        } else {
          SaveSystem.markStarted();
          UIManager.closeModal();
          this.scene.start('WorldSelectionScene');
        }
      });

      UIManager.bindClick(root.querySelector('#menu-settings'), () => {
        Modals.openSettingsMenu(() => this.renderMenuUI());
      });

      UIManager.bindClick(root.querySelector('#menu-sound-toggle'), () => {
        SaveSystem.updateSettings({ soundEnabled: !SaveSystem.state.settings.soundEnabled });
        this.renderMenuUI();
      });

      UIManager.bindClick(root.querySelector('#menu-music-toggle'), () => {
        SaveSystem.updateSettings({ musicEnabled: !SaveSystem.state.settings.musicEnabled });
        AudioSystem.syncMusic();
        this.renderMenuUI();
      });
    });
  }
}
