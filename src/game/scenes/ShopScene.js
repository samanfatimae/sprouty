import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { ShopUI } from '../ui/ShopUI.js';
import { UIManager } from '../ui/UIManager.js';

export class ShopScene extends Phaser.Scene {
  constructor() {
    super('ShopScene');
  }

  init(data) {
    this.returnScene = data?.returnScene || 'WorldSelectionScene';
    this.returnData = data?.returnData || {};
  }

  create() {
    UIManager.showHUD(false);
    this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'farmland_full')
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setAlpha(0.5);

    UIManager.setGameCallbacks({
      onModalClosed: () => {
        this.scene.start(this.returnScene, this.returnData);
      }
    });

    ShopUI.open();
  }
}
