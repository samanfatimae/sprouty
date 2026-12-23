import { UIManager } from './UIManager.js';
import { EQUIPMENT_CATALOG, RESOURCE_META } from '../data/items.js';
import { TREE_MISSIONS } from '../data/trees.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const InventoryUI = {
  open(onChanged = null) {
    let tab = 'all';

    const render = () => {
      const cards = [];

      // 1. Discovered Seeds (unplanted vs planted)
      if (tab === 'all' || tab === 'seeds') {
        for (const missionId of SaveSystem.state.discoveredSeeds) {
          const m = TREE_MISSIONS.find((x) => x.id === missionId);
          if (!m) continue;
          const prog = ProgressionSystem.getMissionProgress(missionId);
          const planted = (prog.completedSteps || []).includes('plant');
          cards.push(`
            <div class="item-card ${planted ? 'owned' : ''}">
              <img class="item-art" src="${m.seedArt}" alt="${m.seedName}" />
              <div class="item-name">${m.seedName}</div>
              <span class="qty-pill">${planted ? 'Planted ✓' : 'In Satchel (1)'}</span>
              <div class="item-desc">For ${m.name} in ${m.worldId.replace('_', ' ')}.</div>
            </div>
          `);
        }
      }

      // 2. Resources
      if (tab === 'all' || tab === 'resources') {
        for (const key of Object.keys(RESOURCE_META)) {
          const meta = RESOURCE_META[key];
          const count = InventorySystem.getResourceCount(key);
          const isBoost = key === 'power_up';
          cards.push(`
            <div class="item-card">
              <img class="item-art" src="${meta.icon}" alt="${meta.name}" />
              <div class="item-name">${meta.name}</div>
              <span class="qty-pill">Qty: ${count}</span>
              <div class="item-desc">${meta.description}</div>
              ${
                isBoost
                  ? `<button class="sprout-btn sprout-btn-gold inv-boost-btn" ${count <= 0 ? 'disabled' : ''}>Activate</button>`
                  : ''
              }
            </div>
          `);
        }
      }

      // 3. Tools & Equipment
      if (tab === 'all' || tab === 'equipment') {
        const selected = InventorySystem.getSelectedTool();
        for (const eq of EQUIPMENT_CATALOG) {
          const owned = InventorySystem.hasEquipment(eq.id);
          if (!owned) continue;
          const isSelected = selected === eq.id;
          cards.push(`
            <div class="item-card ${isSelected ? 'owned' : ''}">
              <img class="item-art" src="${eq.icon}" alt="${eq.name}" />
              <div class="item-name">${eq.name}</div>
              <span class="qty-pill">${isSelected ? 'Equipped' : 'Owned'}</span>
              <div class="item-desc">${eq.description}</div>
              <button class="sprout-btn ${isSelected ? 'sprout-btn-green' : ''} inv-equip-btn" data-tool="${eq.id}">
                ${isSelected ? 'Active' : 'Equip'}
              </button>
            </div>
          `);
        }
      }

      const html = `
        <div class="modal-backdrop" id="inv-backdrop">
          <div class="sprout-card modal-box interactive">
            <div class="modal-header">
              <h2 class="modal-title">
                <img src="./assets/icons/UI_Icons/Inventory_Bag.svg" alt="" />
                <span>Explorer Satchel & Inventory</span>
              </h2>
              <button class="sprout-btn sprout-icon-btn" id="inv-close">
                <img src="./assets/icons/Navigation_Icons/Close.svg" alt="Close" />
              </button>
            </div>
            <div class="modal-body">
              <div class="tab-row">
                <button class="sprout-btn ${tab === 'all' ? 'sprout-btn-green' : ''}" data-tab="all">All Items</button>
                <button class="sprout-btn ${tab === 'seeds' ? 'sprout-btn-green' : ''}" data-tab="seeds">Seeds</button>
                <button class="sprout-btn ${tab === 'resources' ? 'sprout-btn-green' : ''}" data-tab="resources">Resources</button>
                <button class="sprout-btn ${tab === 'equipment' ? 'sprout-btn-green' : ''}" data-tab="equipment">Tools & Gear</button>
              </div>
              ${
                cards.length
                  ? `<div class="item-grid">${cards.join('')}</div>`
                  : `<p style="text-align:center;font-weight:700;padding:24px;">No items in this category yet — explore the world!</p>`
              }
            </div>
          </div>
        </div>
      `;

      UIManager.setModalContent('inventory', html, (root) => {
        UIManager.bindClick(root.querySelector('#inv-close'), () => UIManager.closeModal());
        root.querySelectorAll('[data-tab]').forEach((b) => {
          UIManager.bindClick(b, () => {
            tab = b.getAttribute('data-tab');
            render();
          });
        });
        root.querySelectorAll('.inv-equip-btn').forEach((b) => {
          UIManager.bindClick(b, () => {
            InventorySystem.selectTool(b.getAttribute('data-tool'));
            AudioSystem.playSelectTool();
            onChanged?.();
            render();
          });
        });
        const boostBtn = root.querySelector('.inv-boost-btn');
        if (boostBtn) {
          UIManager.bindClick(boostBtn, () => {
            const res = InventorySystem.activatePowerUp();
            if (res.ok) {
              AudioSystem.playPowerUp();
              UIManager.toast('Sprout Surge activated! Speed & action boost for 45s!');
              onChanged?.();
              render();
            } else {
              AudioSystem.playError();
              UIManager.toast(res.reason);
            }
          });
        }
      });
    };

    render();
  }
};
