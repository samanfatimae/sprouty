import { UIManager } from './UIManager.js';
import { EQUIPMENT_CATALOG } from '../data/items.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';

export const HUD = {
  lastContextKey: '',

  render(worldId, contextPrompt = null) {
    const el = UIManager.hudEl;
    if (!el) return;

    const quest = QuestSystem.getCurrentHUDQuest(worldId);
    const coins = EconomySystem.getCoins();
    const water = InventorySystem.getResourceCount('water');
    const fertilizer = InventorySystem.getResourceCount('fertilizer');
    const wood = InventorySystem.getResourceCount('wood');
    const stone = InventorySystem.getResourceCount('stone');
    const powerSec = InventorySystem.getPowerUpRemainingSeconds();
    const showTouch = UIManager.shouldShowTouchControls();

    const ownedTools = EQUIPMENT_CATALOG.filter(
      (eq) =>
        InventorySystem.hasEquipment(eq.id) &&
        eq.id !== 'water_tank' &&
        eq.id !== 'tool_upgrade'
    );
    const selectedTool = InventorySystem.getSelectedTool();

    const objHtml = quest
      ? quest.objectives
          .slice(0, 5)
          .map((o, idx, arr) => {
            const isFirstPending = !o.done && arr.findIndex((x) => !x.done) === idx;
            const cls = o.done ? 'done' : isFirstPending ? 'active' : '';
            return `<li class="${cls}"><span class="hud-obj-dot">${o.done ? '✓' : ''}</span><span>${o.text}</span></li>`;
          })
          .join('')
      : '<li>All trees grown!</li>';

    const questTitle = quest
      ? `${quest.mission.name} (${quest.completedCount}/${quest.totalCount} Trees)`
      : 'World Complete!';

    const hotbarHtml = ownedTools
      .slice(0, 8)
      .map(
        (tool, i) => `
      <button class="tool-slot ${selectedTool === tool.id ? 'selected' : ''}" data-tool="${tool.id}" title="${tool.name}">
        <span class="slot-num">${i + 1}</span>
        <img src="${tool.icon}" alt="${tool.name}" />
      </button>
    `
      )
      .join('');

    const promptHtml = contextPrompt
      ? `
      <button class="context-prompt interactive" id="hud-context-btn" title="Press ${contextPrompt.key || 'E'}">
        ${contextPrompt.icon ? `<img src="${contextPrompt.icon}" alt="" />` : ''}
        <span>${contextPrompt.label}</span>
        <span class="key-chip">${contextPrompt.key || 'E'}</span>
      </button>
    `
      : '';

    el.innerHTML = `
      <div class="hud-top">
        <div class="sprout-panel hud-quest-box">
          <div class="hud-world-pill">
            <img src="./assets/icons/Seeds_And_Plants/Tree.svg" alt="" style="width:16px;height:16px;" />
            <span>${quest ? quest.world.name : ''}</span>
          </div>
          <h3 class="hud-mission-title">
            <img src="./assets/icons/Gameplay_Actions/Quest.svg" alt="" style="width:20px;height:20px;" />
            <span>${questTitle}</span>
          </h3>
          <ul class="hud-objectives">${objHtml}</ul>
        </div>

        <div class="hud-top-right">
          <div class="hud-bar-row">
            <div class="coin-badge" title="Coins">
              <img src="./assets/icons/Resources/Coin.svg" alt="Coins" />
              <span>${coins}</span>
            </div>
            <button class="sprout-btn sprout-icon-btn" id="hud-btn-inventory" title="Inventory (I)">
              <img src="./assets/icons/UI_Icons/Inventory_Bag.svg" alt="Inventory" />
            </button>
            <button class="sprout-btn sprout-icon-btn" id="hud-btn-journal" title="Journal (J)">
              <img src="./assets/icons/Navigation_Icons/Journal.svg" alt="Journal" />
            </button>
            <button class="sprout-btn sprout-icon-btn" id="hud-btn-map" title="World Map (M)">
              <img src="./assets/icons/Navigation_Icons/World_Map.svg" alt="Map" />
            </button>
            <button class="sprout-btn sprout-icon-btn" id="hud-btn-shop" title="Equipment Shop">
              <img src="./assets/icons/Navigation_Icons/Shop.svg" alt="Shop" />
            </button>
            <button class="sprout-btn sprout-icon-btn" id="hud-btn-worlds" title="World Selection">
              <img src="./assets/icons/Navigation_Icons/Home.svg" alt="Worlds" />
            </button>
            <button class="sprout-btn sprout-icon-btn" id="hud-btn-pause" title="Pause & Settings (ESC)">
              <img src="./assets/icons/Navigation_Icons/Pause.svg" alt="Pause" />
            </button>
          </div>

          <div class="sprout-panel resource-strip">
            <span class="res-pill" title="Water">
              <img src="./assets/icons/Resources/Water_Droplet.svg" alt="Water" /> ${water}
            </span>
            <span class="res-pill" title="Fertilizer">
              <img src="./assets/icons/Resources/Fertilizer.svg" alt="Fertilizer" /> ${fertilizer}
            </span>
            <span class="res-pill" title="Wood Logs">
              <img src="./assets/icons/Resources/Wood_Log.svg" alt="Wood" /> ${wood}
            </span>
            <span class="res-pill" title="Garden Stone">
              <img src="./assets/icons/Resources/Stone.svg" alt="Stone" /> ${stone}
            </span>
          </div>

          ${
            powerSec > 0
              ? `<div class="powerup-banner"><img src="./assets/icons/Resources/Power_Up.svg" style="width:18px;height:18px;" alt="" /> Sprout Surge: ${powerSec}s</div>`
              : ''
          }
        </div>
      </div>

      <div class="hud-bottom">
        ${
          showTouch
            ? `
          <div class="touch-cluster">
            <button class="touch-btn" id="touch-left" aria-label="Move Left">
              <img src="./assets/icons/Navigation_Icons/Back.svg" alt="Left" />
            </button>
            <button class="touch-btn" id="touch-right" aria-label="Move Right">
              <img src="./assets/icons/Navigation_Icons/Back.svg" alt="Right" style="transform:scaleX(-1)" />
            </button>
            <button class="touch-btn" id="touch-jump" aria-label="Jump">
              <img src="./assets/icons/Gameplay_Actions/Jump.svg" alt="Jump" />
            </button>
          </div>
        `
            : '<div></div>'
        }

        <div class="hud-center-controls">
          ${promptHtml}
          <div class="sprout-panel tool-hotbar">${hotbarHtml}</div>
        </div>

        ${
          showTouch
            ? `
          <div class="touch-cluster">
            <button class="touch-btn touch-btn-interact" id="touch-interact" aria-label="Interact">
              <img src="./assets/icons/Gameplay_Actions/Interact.svg" alt="" />
              <span>TALK</span>
            </button>
            <button class="touch-btn touch-btn-action" id="touch-action" aria-label="Farm Action">
              <img src="./assets/icons/Gameplay_Actions/Plant.svg" alt="" />
              <span>ACT</span>
            </button>
          </div>
        `
            : '<div></div>'
        }
      </div>
    `;

    // Bind top bar buttons
    UIManager.bindClick(el.querySelector('#hud-btn-inventory'), () => UIManager.gameCallbacks.openInventory?.());
    UIManager.bindClick(el.querySelector('#hud-btn-journal'), () => UIManager.gameCallbacks.openJournal?.());
    UIManager.bindClick(el.querySelector('#hud-btn-map'), () => UIManager.gameCallbacks.openMap?.());
    UIManager.bindClick(el.querySelector('#hud-btn-shop'), () => UIManager.gameCallbacks.openShop?.());
    UIManager.bindClick(el.querySelector('#hud-btn-worlds'), () => UIManager.gameCallbacks.goWorldSelect?.());
    UIManager.bindClick(el.querySelector('#hud-btn-pause'), () => UIManager.gameCallbacks.openPause?.());

    // Tool selection
    el.querySelectorAll('.tool-slot').forEach((btn) => {
      UIManager.bindClick(btn, () => {
        const toolId = btn.getAttribute('data-tool');
        InventorySystem.selectTool(toolId);
        this.render(worldId, contextPrompt);
      });
    });

    // Context prompt click
    const ctxBtn = el.querySelector('#hud-context-btn');
    if (ctxBtn && contextPrompt?.onTrigger) {
      UIManager.bindClick(ctxBtn, () => contextPrompt.onTrigger());
    }

    // Touch controls hold / tap handlers
    if (showTouch) {
      const bindHold = (selector, prop) => {
        const btn = el.querySelector(selector);
        if (!btn) return;
        const down = (e) => {
          e.preventDefault();
          UIManager.touchInput[prop] = true;
          btn.classList.add('pressed');
        };
        const up = (e) => {
          e.preventDefault();
          UIManager.touchInput[prop] = false;
          btn.classList.remove('pressed');
        };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointerleave', up);
        btn.addEventListener('pointercancel', up);
      };

      bindHold('#touch-left', 'left');
      bindHold('#touch-right', 'right');
      bindHold('#touch-jump', 'jump');

      const tInteract = el.querySelector('#touch-interact');
      if (tInteract) {
        tInteract.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          UIManager.touchInput.interactJustPressed = true;
        });
      }
      const tAction = el.querySelector('#touch-action');
      if (tAction) {
        tAction.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          UIManager.touchInput.actionJustPressed = true;
        });
      }
    }
  }
};
