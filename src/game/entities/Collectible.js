import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';

const COLLECTIBLE_TEXTURE_MAP = {
  coin: 'icon_coin',
  water: 'icon_water',
  fertilizer: 'icon_fertilizer_bag',
  wood: 'icon_wood',
  stone: 'icon_stone',
  power_up: 'icon_power_up'
};

export class Collectible extends Phaser.GameObjects.Container {
  constructor(scene, data) {
    super(scene, data.x, data.y);
    scene.add.existing(this);
    this.info = data;
    this.collected = SaveSystem.state.collectedNodes.includes(data.id);

    const tex = COLLECTIBLE_TEXTURE_MAP[data.type] || 'icon_coin';
    this.sprite = scene.add.image(0, 0, tex).setDisplaySize(44, 44);
    this.add(this.sprite);

    this.glow = scene.add.circle(0, 0, 26, 0xf6c83d, 0.22);
    this.addAt(this.glow, 0);

    scene.tweens.add({
      targets: [this.sprite, this.glow],
      y: -7,
      duration: 1100 + Math.random() * 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.setDepth(DEPTH.ENTITY + data.y);
    if (this.collected) {
      this.setVisible(false);
    }
  }

  collect() {
    if (this.collected) return false;
    this.collected = true;
    if (!SaveSystem.state.collectedNodes.includes(this.info.id)) {
      SaveSystem.state.collectedNodes.push(this.info.id);
      SaveSystem.save();
    }

    this.scene.tweens.add({
      targets: this,
      y: this.y - 45,
      alpha: 0,
      scale: 1.25,
      duration: 300,
      ease: 'Cubic.easeOut',
      onComplete: () => this.setVisible(false)
    });
    return true;
  }
}

export class HiddenSeedSpot extends Phaser.GameObjects.Container {
  constructor(scene, mission) {
    super(scene, mission.seedLocation.x, mission.seedLocation.y);
    scene.add.existing(this);
    this.mission = mission;

    // Subtle shimmer ring so it's hidden among scenery until discovered/approached
    this.shimmer = scene.add.circle(0, -10, 22, 0x6fe0c8, 0.25);
    this.add(this.shimmer);

    this.seedSprite = scene.add
      .image(0, -14, `seed_${mission.species.toLowerCase()}`)
      .setDisplaySize(46, 46)
      .setAlpha(0.18);
    this.add(this.seedSprite);

    scene.tweens.add({
      targets: this.shimmer,
      scale: 1.4,
      alpha: 0.08,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.setDepth(DEPTH.ENTITY + mission.seedLocation.y + 20);
    this.refreshState(false);
  }

  refreshState(isPlayerNear) {
    const prog = ProgressionSystem.getMissionProgress(this.mission.id);
    const active = ProgressionSystem.getActiveMission(this.mission.worldId);
    const isCurrentMission = active?.id === this.mission.id;

    if (prog.seedCollected || !isCurrentMission) {
      this.setVisible(false);
      return;
    }

    this.setVisible(true);
    // Keep hidden/camouflaged until the player either gets the clue OR walks close to investigate!
    if (isPlayerNear) {
      this.seedSprite.setAlpha(1);
      this.shimmer.setAlpha(0.55);
    } else if (prog.clueFound) {
      this.seedSprite.setAlpha(0.55);
      this.shimmer.setAlpha(0.45);
    } else {
      this.seedSprite.setAlpha(0.08);
      this.shimmer.setAlpha(0.18);
    }
  }
}
