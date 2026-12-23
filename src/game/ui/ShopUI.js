import { UIManager } from './UIManager.js';
import { COIN, coinChip, icon, itemRow, segments, sheet } from './components.js';
import { EQUIPMENT_CATALOG, CONSUMABLE_SHOP_ITEMS } from '../data/items.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const ShopUI = {
  open(onPurchased = null) {
    let category = 'all';

    const render = () => {
      const coins = EconomySystem.getCoins();
      const unlockedWorldsCount = ProgressionSystem.getUnlockedWorldCount();

      const eqItems = EQUIPMENT_CATALOG.filter((item) => !item.starter).map((item) => ({
        ...item,
        kind: 'equipment'
      }));
      const supItems = CONSUMABLE_SHOP_ITEMS.map((item) => ({
        ...item,
        kind: 'supply'
      }));

      let items = [...eqItems, ...supItems];
      if (category !== 'all') {
        items = items.filter((i) => i.category === category);
      }

      const cardsHtml = items
        .map((item) => {
          const isOwned = item.kind === 'equipment' && InventorySystem.hasEquipment(item.id);
          const isLocked = item.unlockWorld > unlockedWorldsCount;
          const canAfford = coins >= item.price;

          let action;
          if (isOwned) {
            action = `<span class="chip">${icon('check')}Owned</span>`;
          } else if (isLocked) {
            action = `<span class="chip">${icon('lock')}World ${item.unlockWorld}</span>`;
          } else {
            action = `
              <button class="btn ${canAfford ? 'gold' : 'outlined'} shop-buy-btn"
                      data-kind="${item.kind}" data-id="${item.id}" aria-label="Buy ${item.name} for ${item.price} coins">
                <img src="${COIN}" alt="" />${item.price}
              </button>`;
          }

          return itemRow({
            art: item.icon,
            name: item.name,
            note: item.kind === 'supply' ? `×${InventorySystem.getResourceCount(item.id)}` : '',
            text: item.description,
            cls: isLocked && !isOwned ? 'dim' : '',
            action
          });
        })
        .join('');

      const html = sheet({
        title: 'Shop',
        closeId: 'shop-close',
        view: category,
        actions:
          segments(
            'cat',
            [['all', 'All'], ['tools', 'Tools'], ['machinery', 'Machines'], ['upgrades', 'Upgrades'], ['supplies', 'Supplies']],
            category
          ) + coinChip(coins),
        body: `<div class="item-grid">${cardsHtml}</div>`
      });

      UIManager.setModalContent('shop', html, (root) => {
        UIManager.bindClick(root.querySelector('#shop-close'), () => UIManager.closeModal());
        root.querySelectorAll('[data-cat]').forEach((b) => {
          UIManager.bindClick(b, () => {
            category = b.getAttribute('data-cat');
            render();
          });
        });

        root.querySelectorAll('.shop-buy-btn').forEach((b) => {
          UIManager.bindClick(b, () => {
            const kind = b.getAttribute('data-kind');
            const id = b.getAttribute('data-id');
            const res =
              kind === 'equipment'
                ? InventorySystem.buyEquipment(id)
                : InventorySystem.buyConsumable(id);

            if (res.ok) {
              AudioSystem.playCoin();
              UIManager.toast(`Bought ${res.item.name}!`);
              onPurchased?.();
              render();
            } else {
              AudioSystem.playError();
              UIManager.toast(res.reason);
            }
          });
        });
      });
    };

    render();
  }
};
