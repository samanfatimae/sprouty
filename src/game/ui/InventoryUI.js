import { UIManager } from './UIManager.js';
import { itemRow, segments, sheet } from './components.js';
import { EQUIPMENT_CATALOG, RESOURCE_META } from '../data/items.js';
import { TREE_MISSIONS } from '../data/trees.js';
import { getWorldById } from '../data/worlds.js';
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
          cards.push(
            itemRow({
              art: m.seedArt,
              name: m.seedName,
              note: planted ? 'Planted' : 'Ready',
              text: `For ${m.name}, ${getWorldById(m.worldId).name}`
            })
          );
        }
      }

      // 2. Resources
      if (tab === 'all' || tab === 'resources') {
        for (const key of Object.keys(RESOURCE_META)) {
          const meta = RESOURCE_META[key];
          const count = InventorySystem.getResourceCount(key);
          const canBoost = key === 'power_up' && count > 0;
          cards.push(
            itemRow({
              art: meta.icon,
              name: meta.name,
              note: `×${count}`,
              text: meta.description,
              cls: count ? '' : 'dim',
              action: canBoost ? '<button class="btn filled inv-boost-btn">Use</button>' : ''
            })
          );
        }
      }

      // 3. Tools & Equipment
      if (tab === 'all' || tab === 'equipment') {
        const selected = InventorySystem.getSelectedTool();
        for (const eq of EQUIPMENT_CATALOG) {
          const owned = InventorySystem.hasEquipment(eq.id);
          if (!owned) continue;
          const isSelected = selected === eq.id;
          cards.push(
            itemRow({
              art: eq.icon,
              name: eq.name,
              text: eq.description,
              cls: isSelected ? 'selected' : '',
              action: `<button class="btn ${isSelected ? 'filled' : 'tonal'} inv-equip-btn" data-tool="${eq.id}">${isSelected ? 'Equipped' : 'Equip'}</button>`
            })
          );
        }
      }

      const html = sheet({
        title: 'Inventory',
        closeId: 'inv-close',
        view: tab,
        actions: segments('tab', [['all', 'All'], ['seeds', 'Seeds'], ['resources', 'Resources'], ['equipment', 'Tools']], tab),
        body: cards.length
          ? `<div class="item-grid">${cards.join('')}</div>`
          : '<p class="empty">Nothing here yet. Seeds you find will show up here.</p>'
      });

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
