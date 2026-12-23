/** Phones and tablets: devices whose main input is a finger. */
export function isTouchDevice() {
  const coarsePointer = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
  return Boolean(coarsePointer || (mobileUA && navigator.maxTouchPoints > 0));
}

/** Small screens with modest graphics chips get a lighter picture. Fixed for the whole visit. */
export const LITE = isTouchDevice();

/** Canvas pixels per design unit. Phones have so many pixels per inch that drawing every one is wasted work. */
export const RENDER_SCALE = LITE ? 0.7 : 1;
