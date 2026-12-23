import Phaser from '../phaser.js';
import { getBackdrop } from '../art/objectTextures.js';
import { addBackdrop } from '../ui/backdrop.js';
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
    addBackdrop(this, getBackdrop(this.textures, 'farmland'), 0.5);

    UIManager.setGameCallbacks({
      onModalClosed: () => {
        UIManager.setGameCallbacks({}); // the next scene closes modals too, and must not land back here
        this.scene.start(this.returnScene, this.returnData);
      }
    });

    ShopUI.open();
  }
}
