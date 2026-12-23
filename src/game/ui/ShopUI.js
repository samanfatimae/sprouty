import { UIManager } from './UIManager.js';
import { EQUIPMENT_CATALOG, CONSUMABLE_SHOP_ITEMS } from '../data/items.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const ShopUI = {
  open(onPurchased = null) {
    let category = 'all';
    let feedbackMsg = '';

    const render = () => {
      const coins = EconomySystem.getCoins();
      const unlockedWorldsCount = SaveSystem.state.unlockedWorlds.length;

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

          let actionHtml = '';
          if (isOwned) {
            actionHtml = `<button class="sprout-btn sprout-btn-green" disabled>Owned ✓</button>`;
          } else if (isLocked) {
            actionHtml = `<button class="sprout-btn" disabled>Unlocks World ${item.unlockWorld}</button>`;
          } else {
            actionHtml = `
              <button class="sprout-btn ${canAfford ? 'sprout-btn-gold' : 'sprout-btn-coral'} shop-buy-btn"
                      data-kind="${item.kind}" data-id="${item.id}">
                <img src="./assets/icons/Resources/Coin.svg" style="width:20px;height:20px;" alt="" />
                ${item.price}
              </button>
            `;
          }

          const qtyNote =
            item.kind === 'supply'
              ? `<span class="qty-pill">In Bag: ${InventorySystem.getResourceCount(item.id)}</span>`
              : '';

          return `
            <div class="item-card ${isOwned ? 'owned' : isLocked ? 'locked-card' : ''}">
              <img class="item-art" src="${item.icon}" alt="${item.name}" />
              <div class="item-name">${item.name}</div>
              ${qtyNote}
              <div class="item-desc">${item.description}</div>
              ${actionHtml}
            </div>
          `;
        })
        .join('');

      const html = `
        <div class="modal-backdrop" id="shop-backdrop">
          <div class="sprout-card modal-box interactive">
            <div class="modal-header">
              <h2 class="modal-title">
                <img src="./assets/icons/Navigation_Icons/Shop.svg" alt="" />
                <span>Pip’s Farming & Machinery Shop</span>
              </h2>
              <div style="display:flex;align-items:center;gap:12px;">
                <div class="coin-badge">
                  <img src="./assets/icons/Resources/Coin.svg" alt="Coins" />
                  <span>${coins}</span>
                </div>
                <button class="sprout-btn sprout-icon-btn" id="shop-close">
                  <img src="./assets/icons/Navigation_Icons/Close.svg" alt="Close" />
                </button>
              </div>
            </div>
            <div class="modal-body">
              <div class="tab-row">
                <button class="sprout-btn ${category === 'all' ? 'sprout-btn-green' : ''}" data-cat="all">All</button>
                <button class="sprout-btn ${category === 'tools' ? 'sprout-btn-green' : ''}" data-cat="tools">Tools</button>
                <button class="sprout-btn ${category === 'machinery' ? 'sprout-btn-green' : ''}" data-cat="machinery">Machinery</button>
                <button class="sprout-btn ${category === 'upgrades' ? 'sprout-btn-green' : ''}" data-cat="upgrades">Upgrades</button>
                <button class="sprout-btn ${category === 'supplies' ? 'sprout-btn-green' : ''}" data-cat="supplies">Supplies</button>
              </div>
              ${
                feedbackMsg
                  ? `<div class="sprout-panel" style="padding:10px 14px;margin-bottom:12px;background:#fff3c4;font-weight:800;">${feedbackMsg}</div>`
                  : ''
              }
              <div class="item-grid">${cardsHtml}</div>
            </div>
          </div>
        </div>
      `;

      UIManager.setModalContent('shop', html, (root) => {
        UIManager.bindClick(root.querySelector('#shop-close'), () => UIManager.closeModal());
        root.querySelectorAll('[data-cat]').forEach((b) => {
          UIManager.bindClick(b, () => {
            category = b.getAttribute('data-cat');
            feedbackMsg = '';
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
              feedbackMsg = `Purchased ${res.item.name}!`;
              UIManager.toast(`Bought ${res.item.name}!`);
              onPurchased?.();
              render();
            } else {
              AudioSystem.playError();
              feedbackMsg = res.reason;
              UIManager.toast(res.reason);
              render();
            }
          });
        });
      });
    };

    render();
  }
};
