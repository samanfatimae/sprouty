import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { loadRestyledSvg } from '../art/palette.js';
import { centerStage } from '../ui/backdrop.js';
import { createObjectTextures } from '../art/objectTextures.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    // Quiet loading screen: a name and a thin bar
    this.cameras.main.setBackgroundColor('#f8faf0');
    centerStage(this);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, 'Sprouty', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '110px',
        fontStyle: '800',
        color: '#3b6b1c'
      })
      .setOrigin(0.5);

    const bar = this.add.graphics();
    const drawBar = (val) => {
      bar.clear();
      bar.fillStyle(0xe1e4d9, 1).fillRoundedRect(GAME_WIDTH / 2 - 240, GAME_HEIGHT / 2 + 50, 480, 16, 8);
      bar.fillStyle(0x3b6b1c, 1).fillRoundedRect(GAME_WIDTH / 2 - 240, GAME_HEIGHT / 2 + 50, Math.max(16, 480 * val), 16, 8);
    };
    drawBar(0);
    this.load.on('progress', drawBar);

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
