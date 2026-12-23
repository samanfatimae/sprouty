import { UIManager } from './UIManager.js';
import { COIN, icon, iconButton } from './components.js';
import { EQUIPMENT_CATALOG } from '../data/items.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';

const RESOURCES = [
  ['water', 'Water', 'Water_Droplet'],
  ['fertilizer', 'Fertilizer', 'Fertilizer'],
  ['wood', 'Wood', 'Wood_Log'],
  ['stone', 'Stone', 'Stone']
];

const RING = 2 * Math.PI * 16;

export const HUD = {
  worldId: null,
  context: null,
  lastHtml: '',
  lastContextId: null,
  questOpen: false,
  status: '', // season, weather and height, in worlds that have them

  render(worldId, context = null) {
    const el = UIManager.hudEl;
    if (!el) return;
    this.worldId = worldId;
    this.context = context;

    const touch = UIManager.shouldShowTouchControls();
    const html = `
      <div class="hud-top">
        ${this.questHtml(QuestSystem.getCurrentHUDQuest(worldId))}
        <div class="hud-status">
          <div class="toolbar">
            <button class="chip chip-gold" id="hud-btn-shop" aria-label="Shop" title="Shop">
              <img src="${COIN}" alt="Coins" />${EconomySystem.getCoins()}
            </button>
            ${iconButton('hud-btn-inventory', 'bag', 'Inventory (I)')}
            ${iconButton('hud-btn-journal', 'book', 'Journal (J)')}
            ${iconButton('hud-btn-map', 'map', 'Map (M)')}
            ${iconButton('hud-btn-pause', 'menu', 'Menu (ESC)')}
          </div>
          <div class="hud-resources">
            <span class="chip chip-boost" id="hud-boost" hidden></span>
            ${this.status ? `<span class="chip chip-sky">${this.status}</span>` : ''}
            ${this.resourcesHtml()}
          </div>
        </div>
      </div>
      <div class="hud-bottom">
        ${this.toolsHtml(touch)}
        ${this.actionHtml(touch)}
      </div>
    `;

    // Rebuilding the markup under a finger would swallow the tap, so only do it when something changed
    if (html !== this.lastHtml || !el.firstChild) {
      this.lastHtml = html;
      el.innerHTML = html;
      this.bind(el, touch);
      if (context?.id !== this.lastContextId) el.querySelector('#hud-action')?.classList.add('enter');
    }
    this.lastContextId = context?.id ?? null;

    const boost = InventorySystem.getPowerUpRemainingSeconds();
    const boostEl = el.querySelector('#hud-boost');
    boostEl.hidden = boost <= 0;
    boostEl.textContent = `Surge ${boost}s`;

    UIManager.syncTouchPad();
  },

  questHtml(quest) {
    if (!quest) {
      return `<div class="quest"><div class="quest-head"><span class="quest-ring done">${icon('check')}</span><span class="quest-now"><small>World complete</small>Every tree is grown</span></div></div>`;
    }
    const { objectives, mission } = quest;
    const done = objectives.filter((o) => o.done).length;
    const current = objectives.find((o) => !o.done);
    const steps = objectives
      .map((o) => `<li class="${o.done ? 'done' : o === current ? 'active' : ''}"><i>${o.done ? icon('check') : ''}</i>${o.text}</li>`)
      .join('');
    return `
      <div class="quest ${this.questOpen ? 'open' : ''}">
        <button class="quest-head" id="hud-quest" aria-expanded="${this.questOpen}">
          <span class="quest-ring">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="16" />
              <circle class="value" cx="20" cy="20" r="16" stroke-dasharray="${(done / objectives.length) * RING} ${RING}" ${done ? '' : 'visibility="hidden"'} />
            </svg>
            ${done}/${objectives.length}
          </span>
          <span class="quest-now"><small>${mission.name}</small>${this.questOpen ? `Tree ${quest.completedCount + 1} of ${quest.totalCount}` : current?.text ?? 'Done'}</span>
          ${icon('chevron')}
        </button>
        ${this.questOpen ? `<ul class="steps">${steps}</ul>` : ''}
      </div>`;
  },

  // Water is always worth knowing; the rest appear once there is something to count
  resourcesHtml() {
    const held = RESOURCES.map(([key, name, file]) => [name, file, InventorySystem.getResourceCount(key), key]).filter(
      ([, , count, key]) => count > 0 || key === 'water'
    );
    return `<span class="chip">${held
      .map(([name, file, count]) => `<span title="${name}"><img src="./assets/icons/Resources/${file}.svg" alt="${name}" />${count}</span>`)
      .join('')}</span>`;
  },

  toolsHtml(touch) {
    const selected = InventorySystem.getSelectedTool();
    const tools = EQUIPMENT_CATALOG.filter(
      (eq) => InventorySystem.hasEquipment(eq.id) && eq.id !== 'water_tank' && eq.id !== 'tool_upgrade'
    ).slice(0, 8);
    return `<div class="toolbar tools">${tools
      .map(
        (tool, i) => `
        <button class="tool-slot ${selected === tool.id ? 'selected' : ''}" data-tool="${tool.id}" aria-label="${tool.name}" title="${tool.name}">
          <img src="${tool.icon}" alt="" />${touch || i > 5 ? '' : `<kbd>${i + 1}</kbd>`}
        </button>`
      )
      .join('')}</div>`;
  },

  // One button for whatever is in reach: talking, reading, digging, watering
  actionHtml(touch) {
    const { context } = this;
    if (!context) return '';
    return `
      <button class="fab ${touch ? 'fab-touch' : ''}" id="hud-action">
        ${context.icon ? `<img src="${context.icon}" alt="" />` : ''}
        <span>${context.label}</span>
        ${touch ? '' : `<kbd>${context.key === 'SPACE' ? 'Space' : context.key || 'E'}</kbd>`}
      </button>`;
  },

  bind(el, touch) {
    const calls = {
      '#hud-btn-inventory': 'openInventory',
      '#hud-btn-journal': 'openJournal',
      '#hud-btn-map': 'openMap',
      '#hud-btn-shop': 'openShop',
      '#hud-btn-pause': 'openPause'
    };
    for (const [selector, name] of Object.entries(calls)) {
      UIManager.bindClick(el.querySelector(selector), () => UIManager.gameCallbacks[name]?.());
    }

    UIManager.bindClick(el.querySelector('#hud-quest'), () => {
      this.questOpen = !this.questOpen;
      this.render(this.worldId, this.context);
    });

    el.querySelectorAll('.tool-slot').forEach((btn) => {
      UIManager.bindClick(btn, () => {
        InventorySystem.selectTool(btn.dataset.tool);
        AudioSystem.playSelectTool();
        this.render(this.worldId, this.context);
      });
    });

    const action = el.querySelector('#hud-action');
    if (touch) {
      // Fires on touch-down and is picked up by the next game update, so it works mid-walk
      action?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        UIManager.touchInput.actionJustPressed = true;
        UIManager.vibrate(14);
      });
    } else {
      UIManager.bindClick(action, () => this.context?.onTrigger?.());
    }
  }
};
