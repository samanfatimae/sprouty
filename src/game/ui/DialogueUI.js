import { getPortraitUrl } from '../art/characters.js';
import { UIManager } from './UIManager.js';
import { cookie, icon } from './components.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export const DialogueUI = {
  open({ speaker, lines, opensShop = false, onShop = null, onClose = null }) {
    let page = 0;

    const close = () => {
      UIManager.closeModal();
      onClose?.();
    };

    const renderPage = () => {
      const isLast = page >= lines.length - 1;
      if (speaker.spriteKey) AudioSystem.playVoice(speaker.spriteKey);
      else AudioSystem.playSign();

      const html = `
        <div class="dialogue-overlay">
          <section class="dialogue" role="dialog" aria-label="${speaker.name}">
            ${cookie(speaker.image || getPortraitUrl(speaker.spriteKey), '')}
            <div class="dialogue-text">
              <h3>${speaker.name}${speaker.role ? `<small>${speaker.role}</small>` : ''}</h3>
              <p>${lines[page] || ''}</p>
            </div>
            <div class="dialogue-actions">
              ${opensShop ? `<button class="btn tonal" id="dlg-shop-btn">${icon('store')}Shop</button>` : ''}
              ${isLast ? '' : '<button class="btn text" id="dlg-close-btn">Skip</button>'}
              <button class="btn filled" id="dlg-next-btn">${isLast ? 'Got it' : `Next${icon('next')}`}</button>
            </div>
          </section>
        </div>
      `;

      UIManager.setModalContent('dialogue', html, (root) => {
        UIManager.bindClick(root.querySelector('#dlg-close-btn'), close);
        const next = () => {
          if (isLast) return close();
          page += 1;
          renderPage();
        };
        // The whole box turns the page, not just its button
        UIManager.bindClick(root.querySelector('#dlg-next-btn'), next);
        UIManager.bindClick(root.querySelector('.dialogue'), next);
        UIManager.bindClick(root.querySelector('#dlg-shop-btn'), () => {
          UIManager.closeModal();
          onShop?.();
        });
      });
    };

    renderPage();
  }
};
