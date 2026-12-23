import { createCanvas } from './landscape.js';

const SIZE = 2048;
const GAP = 2; // keeps neighbours from bleeding into each other

/**
 * Packs small paintings into a few large textures. Phones draw one texture at a time, so a hundred plants
 * from one sheet cost a single draw call, where a hundred separate textures would cost a hundred.
 */
class Atlas {
  constructor() {
    this.pages = [];
    this.spots = new Map(); // name -> { texture, frame, canvas, x, y, width, height }
    this.dirty = new Set();
  }

  get(name) {
    return this.spots.get(name);
  }

  add(textures, name, art) {
    const { width, height } = art;
    let page = this.pages.at(-1);
    if (page && page.x + width > SIZE) [page.x, page.y, page.row] = [0, page.y + page.row + GAP, 0];
    if (!page || page.y + height > SIZE) {
      const key = `atlas_${this.pages.length}`;
      const canvas = createCanvas(SIZE, SIZE);
      page = { key, canvas, texture: textures.addCanvas(key, canvas), x: 0, y: 0, row: 0 };
      this.pages.push(page);
    }
    const { x, y, canvas, key } = page;
    canvas.getContext('2d').drawImage(art, x, y);
    page.texture.add(name, 0, x, y, width, height);
    page.x += width + GAP;
    page.row = Math.max(page.row, height);

    // Uploading a sheet is slow, so wait until everything for this frame has been painted
    if (!this.dirty.size) queueMicrotask(() => this.upload());
    this.dirty.add(page);
    const spot = { texture: key, frame: name, canvas, x, y, width, height };
    this.spots.set(name, spot);
    return spot;
  }

  upload() {
    for (const page of this.dirty) page.texture.refresh();
    this.dirty.clear();
  }
}

export const atlas = new Atlas();
