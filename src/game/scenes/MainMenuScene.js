import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { getTheme } from '../art/palette.js';
import { getBackdrop } from '../art/objectTextures.js';
import { CartoonActor } from '../entities/CartoonActor.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIManager } from '../ui/UIManager.js';
import { Modals } from '../ui/Modals.js';
import { Fullscreen } from '../ui/fullscreen.js';
import { centerStage } from '../ui/backdrop.js';
import { icon, iconButton } from '../ui/components.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    UIManager.showHUD(false);
    UIManager.closeModal();
    AudioSystem.startMusic('menu');

    centerStage(this);

    // Island drifting in the mist, right of the menu
    this.cameras.main.setBackgroundColor(getTheme('farmland').seaMist);
    const art = getBackdrop(this.textures, 'farmland');
    const island = this.add.image(GAME_WIDTH / 2 + 260, GAME_HEIGHT / 2, art).setScale(1.95);
    // Its mirror image carries the sea on to the left edge of wide screens
    const sea = this.add.image(island.x - island.displayWidth + 1, island.y, art).setScale(1.95).setFlipX(true);
    this.hero = this.add.existing(new CartoonActor(this, island.x + 150, 715, 'sprouty', { resolution: 2 })).setScale(0.62);
    this.tweens.add({
      targets: [island, sea, this.hero],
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

    const html = `
      <div class="menu">
        <h1>Sprouty</h1>
        ${
          hasSave
            ? `<button class="btn filled hero" id="menu-continue">${icon('play')}Continue</button>`
            : `<button class="btn filled hero" id="menu-play">${icon('play')}Play</button>`
        }
        <div class="menu-row">
          ${hasSave ? '<button class="btn surface" id="menu-play">New game</button>' : ''}
          ${iconButton('menu-settings', 'settings', 'Settings', 'surface')}
          ${Fullscreen.isAvailable() ? iconButton('menu-fullscreen', 'expand', 'Full screen (F)', 'surface') : ''}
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
          }, () => this.renderMenuUI());
        } else {
          SaveSystem.markStarted();
          UIManager.closeModal();
          this.scene.start('WorldSelectionScene');
        }
      });

      UIManager.bindClick(root.querySelector('#menu-fullscreen'), () => Fullscreen.toggle());

      UIManager.bindClick(root.querySelector('#menu-settings'), () => {
        Modals.openSettingsMenu(() => this.renderMenuUI());
      });
    });
  }
}
