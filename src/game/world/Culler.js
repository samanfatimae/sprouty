const MARGIN = 140; // how far outside the view things are still kept ready
const STEP = 90; // how far the camera moves between checks; must stay below MARGIN

/**
 * Takes whatever is out of view off the display list and pauses its tweens.
 * A world has thousands of images, and Phaser would otherwise sort, animate and draw every one each frame.
 */
export class Culler {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.moving = [];
    this.actors = [];
    this.lastX = this.lastY = Infinity;
  }

  /** Something that stays put, give or take `sway`. `box` is [left, top, right, bottom] where it cannot be measured. */
  add(object, { tween = null, sway = 0, box = null } = {}) {
    const b = box ? null : object.getBounds();
    const [left, top, right, bottom] = box || [b.x, b.y, b.right, b.bottom];
    // Leaving and rejoining the display list must not reshuffle things that share a depth
    object.setDepth(object.depth + this.items.length * 1e-6);
    this.items.push({ object, tween, left: left - sway, top: top - sway, right: right + sway, bottom: bottom + sway, shown: true });
    this.lastX = Infinity;
    return object;
  }

  /** Something that travels across the map, like a cloud. */
  addMoving(object) {
    this.moving.push(object);
  }

  /** Characters and other containers, whose own code decides about `visible`. */
  addActors(actors) {
    this.actors.push(...actors);
    this.lastX = Infinity;
  }

  update() {
    const camera = this.scene.cameras.main;
    const { scrollX, scrollY } = camera;
    const [halfW, halfH] = [camera.width / camera.zoom / 2, camera.height / camera.zoom / 2];
    const [cx, cy] = [scrollX + camera.width / 2, scrollY + camera.height / 2];

    for (const o of this.moving) {
      const x = o.x + scrollX * (1 - o.scrollFactorX) - cx;
      const y = o.y + scrollY * (1 - o.scrollFactorY) - cy;
      o.visible = Math.abs(x) < halfW + o.displayWidth && Math.abs(y) < halfH + o.displayHeight;
    }

    if (Math.abs(cx - this.lastX) < STEP && Math.abs(cy - this.lastY) < STEP && halfW === this.halfW) return;
    [this.lastX, this.lastY, this.halfW] = [cx, cy, halfW];
    const [left, right, top, bottom] = [cx - halfW - MARGIN, cx + halfW + MARGIN, cy - halfH - MARGIN, cy + halfH + MARGIN];
    for (const item of this.items) {
      const shown = item.right > left && item.left < right && item.bottom > top && item.top < bottom;
      if (shown === item.shown) continue;
      item.shown = shown;
      if (shown) {
        item.object.addToDisplayList();
        item.tween?.resume();
      } else {
        item.object.removeFromDisplayList();
        item.tween?.pause();
      }
    }
    // Room for a grown tree above, a nameplate below and an animal's stroll
    for (const o of this.actors) {
      const near = o.x > left - 200 && o.x < right + 200 && o.y > top - 60 && o.y < bottom + 300;
      o.cameraFilter = near ? 0 : camera.id;
    }
  }
}
