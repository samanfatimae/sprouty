import { LITE } from '../device.js';

// Painting a world's ground takes a phone several seconds, so the result is kept on the device.
// Raise the number whenever the painted ground changes, or phones go on showing the old one.
const STORE = 'sprouty-ground-3';

const ready = new Map();
const available = LITE && typeof caches !== 'undefined' && typeof createImageBitmap !== 'undefined';
const urlOf = (worldId) => `/ground/${worldId}.webp`;

/** Fetches a world's ground, if this device has painted it before. */
export async function prepareGround(worldId) {
  if (!available) return;
  try {
    const saved = await (await caches.open(STORE)).match(urlOf(worldId));
    if (saved) ready.set(worldId, await createImageBitmap(await saved.blob()));
  } catch {
    // No storage, or a damaged picture: it is simply painted again
  }
}

/** The picture found by prepareGround(), if it has the expected size. */
export function takeGround(worldId, width, height) {
  const picture = ready.get(worldId);
  ready.delete(worldId);
  return picture?.width === width && picture.height === height ? picture : null;
}

/** Saves a freshly painted ground once the player has settled in. */
export function keepGround(worldId, canvas) {
  if (!available) return;
  setTimeout(() => {
    canvas.toBlob(async (blob) => {
      try {
        if (blob?.type !== 'image/webp') return;
        for (const name of await caches.keys()) if (name.startsWith('sprouty-ground-') && name !== STORE) await caches.delete(name);
        await (await caches.open(STORE)).put(urlOf(worldId), new Response(blob));
      } catch {
        // Storage is full or blocked
      }
    }, 'image/webp', 0.9);
  }, 4000);
}
