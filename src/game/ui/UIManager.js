import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

class UIManagerClass {
  constructor() {
    this.root = null;
    this.stage = null;
    this.hudEl = null;
    this.modalEl = null;
    this.toastEl = null;
    this.activeModal = null; // 'dialogue' | 'inventory' | 'shop' | 'journal' | 'map' | 'pause' | 'discovery' | 'tree_complete' | 'world_complete' | 'settings'
    this.touchInput = {
      left: false,
      right: false,
      jump: false,
      interactJustPressed: false,
      actionJustPressed: false
    };
    this.gameCallbacks = {};
  }

  init() {
    this.root = document.getElementById('ui-root');
    this.root.innerHTML = '';

    this.stage = document.createElement('div');
    this.stage.className = 'ui-stage';

    this.hudEl = document.createElement('div');
    this.hudEl.className = 'hud-layer';
    this.hudEl.style.display = 'none';

    this.modalEl = document.createElement('div');
    this.modalEl.style.position = 'absolute';
    this.modalEl.style.inset = '0';
    this.modalEl.style.pointerEvents = 'none';

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'toast-stack';

    this.stage.appendChild(this.hudEl);
    this.stage.appendChild(this.modalEl);
    this.stage.appendChild(this.toastEl);
    this.root.appendChild(this.stage);
  }

  setGameCallbacks(callbacks) {
    this.gameCallbacks = callbacks || {};
  }

  showHUD(visible) {
    if (!this.hudEl) return;
    this.hudEl.style.display = visible ? 'flex' : 'none';
  }

  isModalOpen() {
    return Boolean(this.activeModal);
  }

  closeModal() {
    this.activeModal = null;
    if (this.modalEl) {
      this.modalEl.innerHTML = '';
      this.modalEl.style.pointerEvents = 'none';
    }
    this.gameCallbacks.onModalClosed?.();
  }

  setModalContent(name, html, onBind) {
    this.activeModal = name;
    this.modalEl.innerHTML = html;
    this.modalEl.style.pointerEvents = 'auto';
    onBind?.(this.modalEl);
  }

  toast(message, durationMs = 2400) {
    if (!this.toastEl) return;
    const pill = document.createElement('div');
    pill.className = 'toast-pill';
    pill.textContent = message;
    this.toastEl.appendChild(pill);
    setTimeout(() => {
      pill.style.opacity = '0';
      pill.style.transition = 'opacity 0.25s ease';
      setTimeout(() => pill.remove(), 260);
    }, durationMs);
  }

  shouldShowTouchControls() {
    const mode = SaveSystem.state.settings.touchControls || 'auto';
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent || ''
    );
    return Boolean(coarse || (mobileUA && navigator.maxTouchPoints > 0));
  }

  resetTouchInput() {
    this.touchInput.left = false;
    this.touchInput.right = false;
    this.touchInput.jump = false;
    this.touchInput.interactJustPressed = false;
    this.touchInput.actionJustPressed = false;
  }

  bindClick(el, fn) {
    if (!el) return;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      AudioSystem.playClick();
      fn(e);
    });
  }
}

export const UIManager = new UIManagerClass();
