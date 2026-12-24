import { getRegionName } from '../config.js';
import { getWorldById } from '../data/worlds.js';
import { UIManager } from './UIManager.js';
import { isTouchDevice } from '../device.js';
import { Fullscreen } from './fullscreen.js';
import { coinChip, cookie, icon, iconButton, segments } from './components.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

const switchRow = (id, iconName, label, on, attrs = '') => `
  <button class="setting" id="${id}" ${attrs} role="switch" aria-checked="${on}">
    ${icon(iconName)}<span>${label}</span><i class="switch"></i>
  </button>`;

const settingsList = () => {
  const s = SaveSystem.state.settings;
  return `
    <div class="settings">
      ${switchRow('set-sound', 'sound', 'Sound', s.soundEnabled)}
      ${switchRow('set-music', 'music', 'Music', s.musicEnabled)}
      ${Fullscreen.isAvailable() ? switchRow('set-fullscreen', 'expand', 'Full screen', Fullscreen.isOn(), 'data-fullscreen') : ''}
      ${isTouchDevice() && navigator.vibrate ? switchRow('set-haptics', 'vibrate', 'Vibration', s.haptics !== false) : ''}
      <div class="setting">
        ${icon('joystick')}<span>Joystick</span>
        ${segments('touch', [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']], s.touchControls || 'auto')}
      </div>
      ${switchRow('set-cheat', 'key', 'Cheat mode', SaveSystem.cheatMode)}
    </div>`;
};

const bindSettings = (root, onChange) => {
  UIManager.bindClick(root.querySelector('#set-sound'), () => {
    SaveSystem.updateSettings({ soundEnabled: !SaveSystem.state.settings.soundEnabled });
    onChange();
  });
  UIManager.bindClick(root.querySelector('#set-music'), () => {
    SaveSystem.updateSettings({ musicEnabled: !SaveSystem.state.settings.musicEnabled });
    AudioSystem.syncMusic();
    onChange();
  });
  UIManager.bindClick(root.querySelector('#set-haptics'), () => {
    SaveSystem.updateSettings({ haptics: SaveSystem.state.settings.haptics === false });
    onChange();
  });
  UIManager.bindClick(root.querySelector('#set-cheat'), () => {
    SaveSystem.updateSettings({ cheatMode: !SaveSystem.cheatMode });
    UIManager.toast(SaveSystem.cheatMode ? 'Cheat mode on: everything is unlocked!' : 'Cheat mode off');
    onChange();
  });
  UIManager.bindClick(root.querySelector('#set-fullscreen'), () => Fullscreen.toggle());
  root.querySelectorAll('[data-touch]').forEach((b) => {
    UIManager.bindClick(b, () => {
      SaveSystem.updateSettings({ touchControls: b.dataset.touch });
      onChange();
    });
  });
};

/** Picture on the left, a few words and one button on the right. */
const celebrate = (name, { art, eyebrow, title, text, extra = '', button }, onDone) => {
  const html = `
    <div class="scrim">
      <section class="dialog celebration" role="dialog" aria-label="${title}">
        ${cookie(art, '', 'large')}
        <div>
          <span class="eyebrow">${eyebrow}</span>
          <h2>${title}</h2>
          <p>${text}</p>
          ${extra}
          <button class="btn filled large" id="celebrate-ok">${button}</button>
        </div>
      </section>
    </div>`;
  UIManager.setModalContent(name, html, (root) => {
    UIManager.bindClick(root.querySelector('#celebrate-ok'), () => {
      UIManager.closeModal();
      onDone?.();
    });
  });
};

export const Modals = {
  showSeedDiscovery(mission, onDone = null) {
    celebrate(
      'discovery',
      {
        art: mission.seedArt,
        eyebrow: 'Seed found',
        title: mission.seedName,
        text: `Plant it at the ${mission.name} plot, ${getRegionName(getWorldById(mission.worldId), mission.plotX, mission.plotY)}.`,
        button: 'Continue'
      },
      onDone
    );
  },

  showTreeComplete(mission, result, onContinue = null) {
    celebrate(
      'tree_complete',
      {
        art: mission.stageArts[4],
        eyebrow: 'Fully grown',
        title: mission.name,
        text: result.nextMission ? `Next up: ${result.nextMission.name}` : 'All 6 trees in this world are complete!',
        extra: coinChip(`+${result.awardedCoins}`),
        button: 'Continue'
      },
      onContinue
    );
  },

  openPause({ onRestartMission, onWorlds, onMainMenu, onSettingsChanged }) {
    const render = () => {
      const html = `
        <div class="scrim">
          <section class="dialog pause" role="dialog" aria-label="Paused">
            <div class="pause-actions">
              <h2>Paused</h2>
              <button class="btn filled large" id="pause-resume">${icon('play')}Resume</button>
              <button class="btn tonal" id="pause-worlds">${icon('globe')}Worlds</button>
              <button class="btn tonal" id="pause-restart">${icon('restart')}Restart tree</button>
              <button class="btn text" id="pause-menu">${icon('exit')}Main menu</button>
            </div>
            ${settingsList()}
          </section>
        </div>
      `;

      UIManager.setModalContent('pause', html, (root) => {
        const closeThen = (id, fn) =>
          UIManager.bindClick(root.querySelector(id), () => {
            UIManager.closeModal();
            fn?.();
          });
        closeThen('#pause-resume');
        closeThen('#pause-worlds', onWorlds);
        closeThen('#pause-restart', onRestartMission);
        closeThen('#pause-menu', onMainMenu);
        bindSettings(root, () => {
          onSettingsChanged?.();
          render();
        });
      });
    };

    render();
  },

  openSettingsMenu(onClose = null) {
    const render = () => {
      const html = `
        <div class="scrim">
          <section class="dialog" role="dialog" aria-label="Settings">
            <header class="dialog-header"><h2>Settings</h2>${iconButton('set-close', 'close', 'Close', 'tonal')}</header>
            ${settingsList()}
          </section>
        </div>
      `;

      UIManager.setModalContent('settings', html, (root) => {
        bindSettings(root, render);
        UIManager.bindClick(root.querySelector('#set-close'), () => {
          UIManager.closeModal();
          onClose?.();
        });
      });
    };

    render();
  },

  confirmNewGame(onConfirm, onCancel = null) {
    const html = `
      <div class="scrim">
        <section class="dialog" role="alertdialog" aria-label="Start over?">
          <h2>Start over?</h2>
          <p>This erases your saved worlds, trees, coins and tools.</p>
          <div class="dialog-actions">
            <button class="btn text" id="ng-cancel">Keep my save</button>
            <button class="btn danger" id="ng-confirm">Erase and restart</button>
          </div>
        </section>
      </div>
    `;

    UIManager.setModalContent('confirm_new_game', html, (root) => {
      UIManager.bindClick(root.querySelector('#ng-cancel'), () => {
        UIManager.closeModal();
        onCancel?.();
      });
      UIManager.bindClick(root.querySelector('#ng-confirm'), () => {
        UIManager.closeModal();
        onConfirm?.();
      });
    });
  }
};
