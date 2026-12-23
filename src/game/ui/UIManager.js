import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

// These open and close with a sound of their own; talking and celebrations already have one
const AUDIBLE_MODALS = new Set(['inventory', 'shop', 'journal', 'map', 'pause', 'settings']);

class UIManagerClass {
  constructor() {
    this.root = null;
    this.stage = null;
    this.hudEl = null;
    this.modalEl = null;
    this.toastEl = null;
    this.activeModal = null; // 'dialogue' | 'inventory' | 'shop' | 'journal' | 'map' | 'pause' | 'discovery' | 'tree_complete' | 'world_complete' | 'settings'
    this.touchInput = {
      x: 0, // analog stick, -1..1
      y: 0,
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
    this.modalEl.className = 'modal-layer';

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'toast-stack';

    this.stage.appendChild(this.hudEl);
    this.stage.appendChild(this.createTouchPad());
    this.stage.appendChild(this.modalEl);
    this.stage.appendChild(this.toastEl);
    this.root.appendChild(this.stage);
  }

  // Lives outside the HUD markup, which is re-rendered while a finger is still down
  createTouchPad() {
    const pad = document.createElement('div');
    pad.className = 'touch-pad';
    pad.setAttribute('aria-label', 'Move');
    pad.style.display = 'none';
    const knob = document.createElement('div');
    knob.className = 'touch-pad-knob';
    pad.appendChild(knob);
    this.touchPadEl = pad;
    this.touchKnob = knob;

    let activePointer = null;
    const move = (e) => {
      if (e.pointerId !== activePointer) return;
      const rect = pad.getBoundingClientRect();
      const radius = rect.width / 2;
      let x = (e.clientX - rect.left - radius) / radius;
      let y = (e.clientY - rect.top - radius) / radius;
      const len = Math.hypot(x, y);
      if (len > 1) {
        x /= len;
        y /= len;
      }
      knob.style.transform = `translate(${x * radius * 0.55}px, ${y * radius * 0.55}px)`;
      const inDeadZone = len < 0.2;
      this.touchInput.x = inDeadZone ? 0 : x;
      this.touchInput.y = inDeadZone ? 0 : y;
    };
    const end = (e) => {
      if (e.pointerId !== activePointer) return;
      activePointer = null;
      this.resetTouchInput();
    };
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activePointer = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      move(e);
    });
    pad.addEventListener('pointermove', move);
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    return pad;
  }

  syncTouchPad() {
    const visible = this.hudEl.style.display !== 'none' && this.shouldShowTouchControls();
    this.touchPadEl.style.display = visible ? 'block' : 'none';
    if (!visible) this.resetTouchInput();
  }

  setGameCallbacks(callbacks) {
    this.gameCallbacks = callbacks || {};
  }

  showHUD(visible) {
    if (!this.hudEl) return;
    this.hudEl.style.display = visible ? 'flex' : 'none';
    this.syncTouchPad();
  }

  isModalOpen() {
    return Boolean(this.activeModal);
  }

  closeModal() {
    if (AUDIBLE_MODALS.has(this.activeModal)) AudioSystem.playClose();
    this.activeModal = null;
    if (this.modalEl) {
      this.modalEl.innerHTML = '';
    }
    this.gameCallbacks.onModalClosed?.();
  }

  setModalContent(name, html, onBind) {
    // Menus re-render in place, so only a change of modal counts as opening one
    if (AUDIBLE_MODALS.has(name) && name !== this.activeModal) AudioSystem.playOpen(name);
    // Same menu, new state: no entrance animation, and keep the reader's place
    const refreshed = name === this.activeModal;
    const scroller = this.modalEl.querySelector('.sheet-body');
    const { scrollTop = 0, dataset: { view } = {} } = scroller || {};
    this.modalEl.classList.toggle('refreshed', refreshed);
    this.activeModal = name;
    this.modalEl.innerHTML = html;
    const next = this.modalEl.querySelector('.sheet-body');
    if (refreshed && next && next.dataset.view === view) next.scrollTop = scrollTop;
    onBind?.(this.modalEl);
  }

  toast(message, durationMs = 2400) {
    if (!this.toastEl) return;
    const pill = document.createElement('div');
    pill.className = 'snackbar';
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
    this.touchInput.x = 0;
    this.touchInput.y = 0;
    if (this.touchKnob) this.touchKnob.style.transform = '';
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
