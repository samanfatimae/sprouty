import Phaser from './game/phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from './game/config.js';
import { Fullscreen } from './game/ui/fullscreen.js';
import { BootScene } from './game/scenes/BootScene.js';
import { PreloadScene } from './game/scenes/PreloadScene.js';
import { MainMenuScene } from './game/scenes/MainMenuScene.js';
import { WorldSelectionScene } from './game/scenes/WorldSelectionScene.js';
import { GameScene } from './game/scenes/GameScene.js';
import { ShopScene } from './game/scenes/ShopScene.js';
import { CompletionScene } from './game/scenes/CompletionScene.js';

function isGenuineMobileDevice() {
  const coarsePointer = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
  return Boolean(coarsePointer || (mobileUA && navigator.maxTouchPoints > 0));
}

function updateOrientationOverlay() {
  const overlay = document.getElementById('rotate-overlay');
  if (!overlay) return;

  const isPortrait = window.innerHeight > window.innerWidth;
  const showRotatePrompt = isGenuineMobileDevice() && isPortrait && window.innerWidth <= 900;

  overlay.classList.toggle('visible', showRotatePrompt);
  overlay.setAttribute('aria-hidden', String(!showRotatePrompt));
}

window.addEventListener('resize', updateOrientationOverlay);
window.addEventListener('orientationchange', updateOrientationOverlay);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', updateOrientationOverlay);
} else {
  updateOrientationOverlay();
}

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#4d97b8',
  scale: {
    mode: Phaser.Scale.EXPAND, // full-bleed: wider phones see more world instead of side bars
    autoCenter: Phaser.Scale.NO_CENTER
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [
    BootScene,
    PreloadScene,
    MainMenuScene,
    WorldSelectionScene,
    GameScene,
    ShopScene,
    CompletionScene
  ]
};

Fullscreen.init();
new Phaser.Game(config);
