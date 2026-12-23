import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { isTouchDevice } from '../device.js';

// These open and close with a sound of their own; talking and celebrations already have one
const AUDIBLE_MODALS = new Set(['inventory', 'shop', 'journal', 'map', 'pause', 'settings']);

// What the back button presses in each menu, in order of preference
const BACK_BUTTONS = [
  '#inv-close', '#shop-close', '#journal-close', '#map-close', '#set-close', '#pause-resume', '#dlg-close-btn', '#dlg-next-btn',
  '#ng-cancel', '#ws-back', '#celebrate-ok', '#comp-world-select'
];

// Joystick distances from its centre, as shares of its radius
const DEAD_ZONE = 0.14;
const FULL_SPEED = 0.7;
const RUN = 1.25;
const FOLLOW = 1.6;

const TAP_SLOP = 16; // pixels a finger may slide and still be tapping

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
      run: false,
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

    this.coverEl = document.createElement('div');
    this.coverEl.className = 'cover';
    this.coverEl.hidden = true;

    this.stage.appendChild(this.createTouchPad()); // below the HUD, so its buttons win
    this.stage.appendChild(this.hudEl);
    this.stage.appendChild(this.modalEl);
    this.stage.appendChild(this.toastEl);
    this.stage.appendChild(this.coverEl);
    this.root.appendChild(this.stage);

    // The Android app calls this for its back button, and leaves the game when it returns false
    window.sproutyBack = () => this.back();
  }

  /**
   * A stick that appears under the thumb, wherever it lands on the left of the screen.
   * Lives outside the HUD markup, which is re-rendered while a finger is still down.
   */
  createTouchPad() {
    const zone = document.createElement('div');
    zone.className = 'touch-zone';
    zone.setAttribute('aria-label', 'Move');
    zone.style.display = 'none';
    zone.innerHTML = '<div class="touch-pad"><div class="touch-pad-knob"></div></div>';
    const pad = zone.firstChild;
    const knob = pad.firstChild;
    this.touchZoneEl = zone;

    let pointer = null;
    let radius = 0;
    let rest = null; // centre of the pad when nobody touches it
    let origin = null; // centre of the pad under the thumb
    const place = () => {
      pad.style.transform = `translate(${origin.x - rest.x}px, ${origin.y - rest.y}px)`;
    };
    const move = (e) => {
      if (e.pointerId !== pointer) return;
      let [dx, dy] = [e.clientX - origin.x, e.clientY - origin.y];
      const far = Math.hypot(dx, dy) / radius;
      if (far > FOLLOW) {
        // Drag the pad along, so turning back never takes a long swipe
        const k = 1 - FOLLOW / far;
        origin = { x: origin.x + dx * k, y: origin.y + dy * k };
        [dx, dy] = [dx * (1 - k), dy * (1 - k)];
        place();
      }
      const len = Math.hypot(dx, dy) / radius;
      const [ux, uy] = len ? [dx / radius / len, dy / radius / len] : [0, 0];
      const reach = Math.min(1, len) * radius * 0.6;
      knob.style.transform = `translate(${ux * reach}px, ${uy * reach}px)`;
      const push = Math.max(0, Math.min(1, (len - DEAD_ZONE) / (FULL_SPEED - DEAD_ZONE)));
      const run = len > RUN;
      if (run && !this.touchInput.run) this.vibrate(8);
      pad.classList.toggle('running', run);
      Object.assign(this.touchInput, { x: ux * push, y: uy * push, run });
    };
    this.releaseTouchPad = () => {
      pointer = null;
      pad.classList.remove('held', 'running');
      pad.style.transform = knob.style.transform = '';
    };
    const end = (e) => {
      if (e.pointerId !== pointer) return;
      this.releaseTouchPad();
      this.stopMoving();
    };
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (pointer !== null) return;
      pointer = e.pointerId;
      zone.setPointerCapture(pointer);
      const area = zone.getBoundingClientRect();
      radius = pad.offsetWidth / 2;
      rest = { x: area.left + pad.offsetLeft + radius, y: area.top + pad.offsetTop + radius };
      // A touch on the resting pad already points somewhere; anywhere else, the pad comes to the thumb
      const onPad = Math.hypot(e.clientX - rest.x, e.clientY - rest.y) < radius;
      origin = onPad ? { ...rest } : { x: e.clientX, y: e.clientY };
      pad.classList.add('held');
      place();
      move(e);
    });
    zone.addEventListener('pointermove', move);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(type, end);
    return zone;
  }

  syncTouchPad() {
    const visible = this.hudEl.style.display !== 'none' && this.shouldShowTouchControls();
    this.touchZoneEl.style.display = visible ? 'block' : 'none';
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

  /** Painting a world keeps the browser busy for a while, so say so first, then start. */
  cover(title, start, note = '') {
    if (!this.coverEl.hidden) return;
    this.coverEl.innerHTML = `<img src="./assets/icons/Seeds_And_Plants/Sprout.svg" alt="" /><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}`;
    this.coverEl.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(start));
  }

  hideCover() {
    requestAnimationFrame(() => requestAnimationFrame(() => (this.coverEl.hidden = true)));
  }

  /** Steps back out of whatever is open, or pauses. False when there is nothing left to go back from. */
  back() {
    if (!this.coverEl.hidden) return true;
    if (this.isModalOpen()) {
      const button = BACK_BUTTONS.map((id) => this.modalEl.querySelector(id)).find(Boolean);
      button?.click();
      return Boolean(button);
    }
    if (this.hudEl.style.display === 'none') return false;
    this.gameCallbacks.openPause?.();
    return true;
  }

  vibrate(ms = 10) {
    if (isTouchDevice() && SaveSystem.state.settings.haptics !== false) navigator.vibrate?.(ms);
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
    // A tap beside a menu closes it; celebrations and questions wait for an answer
    if (AUDIBLE_MODALS.has(name)) this.onTap(this.modalEl.querySelector('.scrim'), (e) => e.target.matches('.scrim') && this.back());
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
    return isTouchDevice();
  }

  resetTouchInput() {
    this.releaseTouchPad?.();
    this.stopMoving();
    this.touchInput.interactJustPressed = false;
    this.touchInput.actionJustPressed = false;
  }

  stopMoving() {
    Object.assign(this.touchInput, { x: 0, y: 0, run: false });
  }

  bindClick(el, fn) {
    this.onTap(el, (e) => {
      AudioSystem.playClick();
      this.vibrate();
      fn(e);
    });
  }

  /** Like a click, but browsers only send those for a lone finger, and the other one is usually on the joystick. */
  onTap(el, fn) {
    if (!el) return;
    let start = null;
    const find = (e) => [...e.changedTouches].find((t) => t.identifier === start?.identifier);
    el.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      start = e.changedTouches[0];
    }, { passive: true });
    el.addEventListener('touchcancel', () => (start = null)); // it became a scroll
    el.addEventListener('touchend', (e) => {
      e.stopPropagation();
      const touch = find(e);
      if (!touch) return;
      const slid = Math.hypot(touch.clientX - start.clientX, touch.clientY - start.clientY) > TAP_SLOP;
      start = null;
      if (e.cancelable) e.preventDefault(); // no click to follow, which could land on whatever opens next
      if (!slid && !el.disabled) fn(e);
    });
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      fn(e);
    });
  }
}

export const UIManager = new UIManagerClass();
