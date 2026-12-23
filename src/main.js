import Phaser from './game/phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from './game/config.js';
import { LITE, RENDER_SCALE, isTouchDevice } from './game/device.js';
import { Fullscreen } from './game/ui/fullscreen.js';
import { BootScene } from './game/scenes/BootScene.js';
import { PreloadScene } from './game/scenes/PreloadScene.js';
import { MainMenuScene } from './game/scenes/MainMenuScene.js';
import { WorldSelectionScene } from './game/scenes/WorldSelectionScene.js';
import { GameScene } from './game/scenes/GameScene.js';
import { ShopScene } from './game/scenes/ShopScene.js';
import { CompletionScene } from './game/scenes/CompletionScene.js';

function updateOrientationOverlay() {
  const overlay = document.getElementById('rotate-overlay');
  if (!overlay) return;

  const isPortrait = window.innerHeight > window.innerWidth;
  const showRotatePrompt = isTouchDevice() && isPortrait && window.innerWidth <= 900;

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
  width: Math.round(GAME_WIDTH * RENDER_SCALE),
  height: Math.round(GAME_HEIGHT * RENDER_SCALE),
  backgroundColor: '#4d97b8',
  scale: {
    mode: Phaser.Scale.EXPAND, // full-bleed: wider phones see more world instead of side bars
    autoCenter: Phaser.Scale.NO_CENTER
  },
  render: {
    antialiasGL: !LITE, // edges are already soft in the artwork, so phones can skip multisampling
    powerPreference: 'high-performance'
  },
  // Unused parts of Phaser that would slow down the start: its effects shaders and its own audio (see AudioSystem)
  disablePreFX: true,
  disablePostFX: true,
  audio: { noAudio: true },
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

// A long press is a held finger here, not a request for a menu
if (LITE) document.addEventListener('contextmenu', (e) => e.preventDefault());

Fullscreen.init();
new Phaser.Game(config);
