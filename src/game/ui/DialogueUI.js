import { getPortraitUrl } from '../art/characters.js';
import { UIManager } from './UIManager.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const DialogueUI = {
  open({ speaker, lines, opensShop = false, onShop = null, onClose = null }) {
    let page = 0;

    const renderPage = () => {
      const text = lines[page] || '';
      const isLast = page >= lines.length - 1;
      if (speaker.spriteKey) AudioSystem.playVoice(speaker.spriteKey);
      else AudioSystem.playSign();

      const html = `
        <div class="dialogue-overlay" id="dialogue-backdrop">
          <div class="sprout-card dialogue-box interactive">
            <div class="dialogue-portrait">
              <img src="${speaker.image || getPortraitUrl(speaker.spriteKey)}" alt="${speaker.name}" />
            </div>
            <div class="dialogue-content">
              <div class="dialogue-speaker">
                <img src="./assets/icons/Gameplay_Actions/Talk.svg" style="width:18px;height:18px;" alt="" />
                <span>${speaker.name}</span>
                ${speaker.role ? `<span style="opacity:0.85;font-size:0.86em;">• ${speaker.role}</span>` : ''}
              </div>
              <p class="dialogue-text">${text}</p>
              <div class="dialogue-actions">
                ${
                  opensShop
                    ? `<button class="sprout-btn sprout-btn-gold" id="dlg-shop-btn">
                         <img src="./assets/icons/Navigation_Icons/Shop.svg" style="width:22px;height:22px;" alt="" />
                         Open Shop
                       </button>`
                    : ''
                }
                <button class="sprout-btn" id="dlg-close-btn">Close</button>
                <button class="sprout-btn sprout-btn-green" id="dlg-next-btn">
                  ${isLast ? 'Got it!' : 'Continue ▶'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      UIManager.setModalContent('dialogue', html, (root) => {
        UIManager.bindClick(root.querySelector('#dlg-close-btn'), () => {
          UIManager.closeModal();
          onClose?.();
        });
        UIManager.bindClick(root.querySelector('#dlg-next-btn'), () => {
          if (!isLast) {
            page += 1;
            renderPage();
          } else {
            UIManager.closeModal();
            onClose?.();
          }
        });
        const shopBtn = root.querySelector('#dlg-shop-btn');
        if (shopBtn) {
          UIManager.bindClick(shopBtn, () => {
            UIManager.closeModal();
            onShop?.();
          });
        }
      });
    };

    renderPage();
  }
};
