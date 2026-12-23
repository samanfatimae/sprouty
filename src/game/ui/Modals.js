import { getRegionName } from '../config.js';
import { UIManager } from './UIManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const Modals = {
  showSeedDiscovery(mission, onDone = null) {
    const html = `
      <div class="modal-backdrop">
        <div class="sprout-card celebration-card interactive">
          <div class="hud-world-pill" style="background:var(--sky);">
            <img src="./assets/icons/Gameplay_Actions/Search.svg" style="width:16px;height:16px;" alt="" />
            <span>SEED DISCOVERED!</span>
          </div>
          <img class="celebration-art" src="${mission.seedArt}" alt="${mission.seedName}" />
          <h2 style="margin:0;font-family:var(--font-display);font-size:1.6em;">${mission.seedName}</h2>
          <p style="margin:0;font-weight:700;line-height:1.45;">
            You discovered the hidden seed for <strong>${mission.name}</strong>!
            Added to your Satchel & Journal. Head to its soil plot (${getRegionName(mission.plotX, mission.plotY)}) to grow it!
          </p>
          <button class="sprout-btn sprout-btn-green" id="seed-ok-btn">Awesome!</button>
        </div>
      </div>
    `;

    UIManager.setModalContent('discovery', html, (root) => {
      UIManager.bindClick(root.querySelector('#seed-ok-btn'), () => {
        UIManager.closeModal();
        onDone?.();
      });
    });
  },

  showTreeComplete(mission, result, onContinue = null) {
    const html = `
      <div class="modal-backdrop">
        <div class="sprout-card celebration-card interactive">
          <div class="hud-world-pill">
            <img src="./assets/icons/UI_Icons/Star.svg" style="width:16px;height:16px;" alt="" />
            <span>TREE FULLY GROWN!</span>
          </div>
          <img class="celebration-art" src="${mission.stageArts[4]}" alt="${mission.name}" />
          <h2 style="margin:0;font-family:var(--font-display);font-size:1.6em;">${mission.name}</h2>
          <p style="margin:0;font-weight:700;">
            Wonderful care, Sprouty! Your ${mission.species} tree stands tall and healthy.
          </p>
          <div class="coin-badge">
            <img src="./assets/icons/Resources/Coin.svg" alt="Coins" />
            <span>+${result.awardedCoins} Coins</span>
          </div>
          ${
            result.nextMission
              ? `<div style="font-size:0.9em;font-weight:700;opacity:0.9;">Next Mission Unlocked: <strong>${result.nextMission.name}</strong></div>`
              : `<div style="font-size:0.9em;font-weight:800;color:var(--leaf-dark);">All 6 trees in this world are complete!</div>`
          }
          <button class="sprout-btn sprout-btn-green" id="tree-done-btn">Continue Adventure</button>
        </div>
      </div>
    `;

    UIManager.setModalContent('tree_complete', html, (root) => {
      UIManager.bindClick(root.querySelector('#tree-done-btn'), () => {
        UIManager.closeModal();
        onContinue?.();
      });
    });
  },

  openPause({ onRestartMission, onMainMenu, onSettingsChanged }) {
    const render = () => {
      const s = SaveSystem.state.settings;
      const touchLabel =
        s.touchControls === 'on' ? 'Always On' : s.touchControls === 'off' ? 'Off' : 'Auto';

      const html = `
        <div class="modal-backdrop">
          <div class="sprout-card celebration-card interactive" style="max-width:460px;">
            <h2 class="modal-title" style="justify-content:center;">
              <img src="./assets/icons/Navigation_Icons/Settings.svg" alt="" />
              <span>Pause & Settings</span>
            </h2>
            <div style="display:flex;flex-direction:column;gap:10px;width:100%;margin-top:6px;">
              <button class="sprout-btn sprout-btn-green" id="pause-resume">Resume Game</button>
              <button class="sprout-btn" id="pause-sound">
                Sound Effects: <strong>${s.soundEnabled ? 'ON' : 'OFF'}</strong>
              </button>
              <button class="sprout-btn" id="pause-music">
                Background Music: <strong>${s.musicEnabled ? 'ON' : 'OFF'}</strong>
              </button>
              <button class="sprout-btn" id="pause-touch">
                On-Screen Touch Controls: <strong>${touchLabel}</strong>
              </button>
              <button class="sprout-btn sprout-btn-gold" id="pause-restart">
                Restart Current Tree Mission
              </button>
              <button class="sprout-btn sprout-btn-coral" id="pause-menu">
                Return to Main Menu
              </button>
            </div>
          </div>
        </div>
      `;

      UIManager.setModalContent('pause', html, (root) => {
        UIManager.bindClick(root.querySelector('#pause-resume'), () => UIManager.closeModal());

        UIManager.bindClick(root.querySelector('#pause-sound'), () => {
          SaveSystem.updateSettings({ soundEnabled: !SaveSystem.state.settings.soundEnabled });
          render();
        });

        UIManager.bindClick(root.querySelector('#pause-music'), () => {
          SaveSystem.updateSettings({ musicEnabled: !SaveSystem.state.settings.musicEnabled });
          AudioSystem.syncMusic();
          render();
        });

        UIManager.bindClick(root.querySelector('#pause-touch'), () => {
          const order = ['auto', 'on', 'off'];
          const next = order[(order.indexOf(SaveSystem.state.settings.touchControls || 'auto') + 1) % order.length];
          SaveSystem.updateSettings({ touchControls: next });
          onSettingsChanged?.();
          render();
        });

        UIManager.bindClick(root.querySelector('#pause-restart'), () => {
          UIManager.closeModal();
          onRestartMission?.();
        });

        UIManager.bindClick(root.querySelector('#pause-menu'), () => {
          UIManager.closeModal();
          onMainMenu?.();
        });
      });
    };

    render();
  },

  openSettingsMenu(onChanged = null) {
    const render = () => {
      const s = SaveSystem.state.settings;
      const touchLabel =
        s.touchControls === 'on' ? 'Always On' : s.touchControls === 'off' ? 'Off' : 'Auto';

      const html = `
        <div class="modal-backdrop">
          <div class="sprout-card celebration-card interactive" style="max-width:440px;">
            <h2 class="modal-title" style="justify-content:center;">
              <img src="./assets/icons/Navigation_Icons/Settings.svg" alt="" />
              <span>Game Settings</span>
            </h2>
            <div style="display:flex;flex-direction:column;gap:10px;width:100%;">
              <button class="sprout-btn" id="set-sound">Sound Effects: <strong>${s.soundEnabled ? 'ON' : 'OFF'}</strong></button>
              <button class="sprout-btn" id="set-music">Background Music: <strong>${s.musicEnabled ? 'ON' : 'OFF'}</strong></button>
              <button class="sprout-btn" id="set-touch">Touch Controls: <strong>${touchLabel}</strong></button>
              <button class="sprout-btn sprout-btn-green" id="set-close">Done</button>
            </div>
          </div>
        </div>
      `;

      UIManager.setModalContent('settings', html, (root) => {
        UIManager.bindClick(root.querySelector('#set-sound'), () => {
          SaveSystem.updateSettings({ soundEnabled: !SaveSystem.state.settings.soundEnabled });
          onChanged?.();
          render();
        });
        UIManager.bindClick(root.querySelector('#set-music'), () => {
          SaveSystem.updateSettings({ musicEnabled: !SaveSystem.state.settings.musicEnabled });
          AudioSystem.syncMusic();
          onChanged?.();
          render();
        });
        UIManager.bindClick(root.querySelector('#set-touch'), () => {
          const order = ['auto', 'on', 'off'];
          const next = order[(order.indexOf(SaveSystem.state.settings.touchControls || 'auto') + 1) % order.length];
          SaveSystem.updateSettings({ touchControls: next });
          onChanged?.();
          render();
        });
        UIManager.bindClick(root.querySelector('#set-close'), () => UIManager.closeModal());
      });
    };

    render();
  },

  confirmNewGame(onConfirm) {
    const html = `
      <div class="modal-backdrop">
        <div class="sprout-card celebration-card interactive" style="max-width:460px;">
          <h2 style="margin:0;font-family:var(--font-display);">Start a New Adventure?</h2>
          <p style="margin:0;font-weight:700;">
            Starting a New Game will erase your existing saved worlds, grown trees, coins, and equipment.
          </p>
          <div style="display:flex;gap:12px;margin-top:8px;">
            <button class="sprout-btn" id="ng-cancel">Keep Save</button>
            <button class="sprout-btn sprout-btn-coral" id="ng-confirm">Reset & Start Fresh</button>
          </div>
        </div>
      </div>
    `;

    UIManager.setModalContent('confirm_new_game', html, (root) => {
      UIManager.bindClick(root.querySelector('#ng-cancel'), () => UIManager.closeModal());
      UIManager.bindClick(root.querySelector('#ng-confirm'), () => {
        UIManager.closeModal();
        onConfirm?.();
      });
    });
  }
};
