import Phaser from '../phaser.js';
import { UIManager } from '../ui/UIManager.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    UIManager.init();
    this.scene.start('PreloadScene');
  }
}
