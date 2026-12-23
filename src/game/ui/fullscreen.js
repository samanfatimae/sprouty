// Browser full screen. The whole page is expanded, not the canvas, so the HTML UI stays on top.

const root = document.documentElement;
const element = () => document.fullscreenElement || document.webkitFullscreenElement || null;

export const Fullscreen = {
  /** False on iPhones, inside most app shells, and when installed, where it is unavailable or pointless. */
  isAvailable() {
    const installed = ['fullscreen', 'standalone'].some((m) => window.matchMedia(`(display-mode: ${m})`).matches);
    return Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled) && (!installed || this.isOn());
  },

  isOn: () => Boolean(element()),

  /** Must run inside a tap or key press. */
  async toggle() {
    try {
      if (element()) {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        return;
      }
      if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
      else await root.webkitRequestFullscreen();
      await screen.orientation?.lock?.('landscape'); // phones only; desktops reject it
    } catch {
      // Refused by the browser: carry on in the window
    }
  },

  init() {
    // Players can also leave with Esc or a swipe, so controls follow the browser rather than the click
    const sync = () => {
      for (const el of document.querySelectorAll('[data-fullscreen]')) el.setAttribute('aria-checked', String(this.isOn()));
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('keydown', (e) => {
      if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && this.isAvailable()) this.toggle();
    });
  }
};
