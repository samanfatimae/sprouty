import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { loadRestyledSvg } from '../art/palette.js';
import { createObjectTextures } from '../art/objectTextures.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    // Quiet, misty loading screen
    this.cameras.main.setBackgroundColor('#4d97b8');

    const box = this.add.graphics();
    box.fillStyle(0xf6f1ea, 1);
    box.fillRoundedRect(GAME_WIDTH / 2 - 320, GAME_HEIGHT / 2 - 70, 640, 140, 8);

    const title = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 24, 'Growing Sprouty’s Worlds...', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '34px',
        color: '#4a4058'
      })
      .setOrigin(0.5);

    const barBg = this.add.graphics();
    barBg.fillStyle(0xddd5d3, 1);
    barBg.fillRoundedRect(GAME_WIDTH / 2 - 250, GAME_HEIGHT / 2 + 16, 500, 32, 16);

    const barFill = this.add.graphics();
    this.load.on('progress', (val) => {
      barFill.clear();
      barFill.fillStyle(0x6fae45, 1);
      if (val > 0.02) {
        barFill.fillRoundedRect(GAME_WIDTH / 2 - 246, GAME_HEIGHT / 2 + 20, 492 * val, 24, 12);
      }
      title.setText(`Growing Sprouty’s Worlds... ${Math.round(val * 100)}%`);
    });

    // Characters, trees, scenery and pickups are painted in code (see art/); only plain icons are loaded
    const icons = [
      ['icon_fertilizer', 'Resources/Fertilizer.svg'],
      ['icon_quest', 'Gameplay_Actions/Quest.svg'],
      ['icon_clue', 'Gameplay_Actions/Clue.svg'],
      ['icon_shop', 'Navigation_Icons/Shop.svg'],
      ['icon_lock', 'Navigation_Icons/Lock.svg'],
      ['icon_check', 'Navigation_Icons/Check.svg'],
      ['icon_star', 'UI_Icons/Star.svg']
    ];
    for (const [key, rel] of icons) {
      loadRestyledSvg(this, key, `./assets/icons/${rel}`, { width: 128, height: 128 });
    }
  }

  create() {
    // Island illustrations, growth stages and pickups; scenery is painted when a world first needs it
    createObjectTextures(this.textures);

    this.scene.start('MainMenuScene');
  }
}
