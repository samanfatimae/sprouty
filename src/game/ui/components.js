// Markup shared by every screen. Styles live in styles/main.css.

const ICONS = {
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  bag: '<path d="M6 10.5a6 6 0 0 1 12 0V18a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 18zM9.5 5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1M9.5 10.5h5M6 15h12"/>',
  book: '<path d="M5 18.5V6a2.5 2.5 0 0 1 2.5-2.5H19V16H7.5A2.5 2.5 0 0 0 7.5 21H19v-5M9.5 8h5.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chevron: '<path d="M7 10l5 5 5-5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  exit: '<path d="M13 4h4.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13M9 8l-4 4 4 4M5 12h9"/>',
  expand: '<path d="M4.5 9.5v-3a2 2 0 0 1 2-2h3M14.5 4.5h3a2 2 0 0 1 2 2v3M19.5 14.5v3a2 2 0 0 1-2 2h-3M9.5 19.5h-3a2 2 0 0 1-2-2v-3"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  hint: '<path d="M9.5 17.5h5M10.5 20.5h3M9.5 17.5c0-2-3-3.2-3-7a5.5 5.5 0 0 1 11 0c0 3.8-3 5-3 7"/>',
  joystick: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/>',
  key: '<circle cx="8" cy="15.5" r="4"/><path d="M11 12.5L19.5 4M16 7.5l3 3"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  map: '<path d="M9 4.5L3.5 7v12.5L9 17l6 2.5 5.5-2.5V4.5L15 7zM9 4.5V17M15 7v12.5"/>',
  menu: '<path d="M5 8h14M5 16h14"/>',
  music: '<circle cx="7" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/><path d="M9.5 17.5V6L19 4v11.5"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  play: '<path fill="currentColor" d="M8.5 6v12l9.5-6z"/>',
  restart: '<path d="M5 12.5a7 7 0 1 0 2.3-5.2L5 9.5M5 4.5v5h5"/>',
  settings: '<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>',
  sound: '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  store: '<path d="M5 11.5V20h14v-8.5M10 20v-4.5h4V20M3.5 8.5l2-4.5h13l2 4.5a2.83 2.83 0 0 1-5.66 0 2.83 2.83 0 0 1-5.68 0 2.83 2.83 0 0 1-5.66 0z"/>',
  vibrate: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 9v6M19.5 9v6"/>'
};

export const COIN = './assets/icons/Resources/Coin.svg';

export const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

export const iconButton = (id, name, label, cls = '') =>
  `<button class="icon-btn ${cls}" id="${id}" aria-label="${label}" title="${label}">${icon(name)}</button>`;

export const coinChip = (text) => `<span class="chip chip-gold"><img src="${COIN}" alt="Coins" />${text}</span>`;

/** Art sitting on Material's scalloped "cookie" shape. */
export const cookie = (src, alt, cls = '') =>
  `<div class="cookie ${cls}"><img src="${src}" alt="${alt}" /></div>`;

/** Wavy progress bar, `value` from 0 to 1. */
export const progress = (value) =>
  `<div class="wavy" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(value * 100)}"><i style="width:${value * 100}%"></i><b></b></div>`;

/** Connected button group; `options` is [[value, label], ...]. */
export const segments = (name, options, selected) => `
  <div class="segments" role="group">
    ${options
      .map(
        ([value, label]) =>
          `<button class="segment ${value === selected ? 'selected' : ''}" data-${name}="${value}" aria-pressed="${value === selected}">${label}</button>`
      )
      .join('')}
  </div>`;

/** Large panel with a title bar. `view` names the tab shown, so scroll position survives re-renders of it. */
export const sheet = ({ title, closeId, body, actions = '', view = '' }) => `
  <div class="scrim">
    <section class="sheet" role="dialog" aria-label="${title}">
      <header class="sheet-header">
        <h2>${title}</h2>
        ${actions}
        ${iconButton(closeId, 'close', 'Close', 'tonal')}
      </header>
      <div class="sheet-body" data-view="${view}">${body}</div>
    </section>
  </div>`;

/** Inventory and shop entry. */
export const itemRow = ({ art, name, note = '', text, action = '', cls = '' }) => `
  <div class="item ${cls}">
    <div class="item-art"><img src="${art}" alt="" /></div>
    <div class="item-text">
      <div class="item-name">${name}${note ? `<span class="item-note">${note}</span>` : ''}</div>
      <p>${text}</p>
    </div>
    ${action}
  </div>`;
