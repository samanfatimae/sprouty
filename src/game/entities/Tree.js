import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { getBed, getProp } from '../art/objectTextures.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';

// What has to be cleared off each kind of overgrown plot: [prop, scale]
const OBSTACLES = {
  grass: ['obj_grass_tuft', 0.85],
  leaves: ['obj_fallen_leaves', 0.75],
  dense_weeds: ['obj_bush', 0.7],
  rock: ['obj_rock_small', 0.72],
  boulder: ['obj_rock_large', 0.65],
  hardpan: ['obj_rock_large', 0.65]
};

export class TreePlot extends Phaser.GameObjects.Container {
  constructor(scene, mission) {
    super(scene, mission.plotX, mission.plotY);
    scene.add.existing(this);
    this.mission = mission;

    // Tilled bed, flat on the ground so Sprouty can stand on it
    this.bed = scene.add.image(mission.plotX, mission.plotY, getBed(scene.textures, mission.biome ?? mission.worldId, mission.index)).setDepth(DEPTH.FLAT);

    // Dug earth in the middle of the bed
    this.soil = scene.add.image(0, 2, 'dug_soil');
    this.add(this.soil);

    // Optional obstacle sprite (grass / leaves / rock / boulder / hardpan)
    this.obstacleSprite = scene.add.image(0, 0, 'dug_soil');
    this.add(this.obstacleSprite);

    // Protective stone ring / stake accents
    this.stoneAccent = scene.add.image(-38, 2, 'icon_stone').setDisplaySize(32, 32).setVisible(false);
    this.stoneAccent2 = scene.add.image(38, 2, 'icon_stone').setDisplaySize(32, 32).setVisible(false);
    this.stakeAccent = scene.add.image(-32, -24, 'icon_wood').setDisplaySize(32, 32).setAngle(-22).setVisible(false);
    this.add([this.stoneAccent, this.stoneAccent2, this.stakeAccent]);

    // Tree stage sprite (256x256 SVGs)
    this.treeSprite = scene.add
      .image(0, 14, `tree_${mission.species.toLowerCase()}_1`)
      .setOrigin(0.5, 0.9)
      .setVisible(false);
    this.add(this.treeSprite);

    // Active mission signpost arrow
    this.marker = scene.add.image(0, -130, 'icon_quest').setDisplaySize(34, 34).setVisible(false);
    this.add(this.marker);

    this.label = scene.add
      .text(0, 66, `#${mission.index} ${mission.name}`, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f6f1ea',
        backgroundColor: 'rgba(74,64,88,0.62)',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5);
    this.add(this.label);

    this.setDepth(DEPTH.ENTITY + mission.plotY);
    this.refreshVisuals(false);
  }

  refreshVisuals(animateGrowth = false) {
    const prog = ProgressionSystem.getMissionProgress(this.mission.id);
    const steps = prog.completedSteps || [];

    // Obstacle state
    const needsClear = this.mission.steps.includes('clear') && !steps.includes('clear');
    const needsTill = this.mission.steps.includes('till') && !steps.includes('till') && !needsClear;

    this.obstacleSprite.setVisible(needsClear || needsTill);
    if (needsClear) this.showObstacle(...(OBSTACLES[this.mission.obstacle] || OBSTACLES.grass));
    else if (needsTill) this.showObstacle('obj_rock_small', 0.55);

    // Soil dug vs untouched
    const isDug = steps.includes('dig');
    this.soil.setAlpha(isDug || prog.growthStage > 0 ? 1 : 0.35);

    // Stake / stone accents
    this.stakeAccent.setVisible(steps.includes('stake'));
    const hasRing = steps.includes('stone_ring');
    this.stoneAccent.setVisible(hasRing);
    this.stoneAccent2.setVisible(hasRing);

    // Tree growth stage 1..5
    const stage = prog.growthStage || 0;
    if (stage > 0) {
      const texKey = `tree_${this.mission.species.toLowerCase()}_${Math.min(5, stage)}`;
      this.treeSprite.setTexture(texKey).setVisible(true);
      // Scale up gradually as tree matures (stage 5 is lush & tall!)
      const scaleMap = { 1: 0.45, 2: 0.58, 3: 0.72, 4: 0.9, 5: 1.15 };
      const targetScale = scaleMap[stage] || 1.0;

      if (animateGrowth) {
        this.treeSprite.setScale(targetScale * 0.65);
        this.scene.tweens.add({
          targets: this.treeSprite,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: 460,
          ease: 'Back.easeOut'
        });
      } else {
        this.treeSprite.setScale(targetScale);
      }
    } else {
      this.treeSprite.setVisible(false);
    }
  }

  showObstacle(key, scale) {
    const { texture, frame, originX, originY } = getProp(this.scene.textures, key, this.mission.index);
    this.obstacleSprite.setTexture(texture, frame).setOrigin(originX, originY).setScale(scale);
  }

  setActiveHighlight(isActive) {
    const prog = ProgressionSystem.getMissionProgress(this.mission.id);
    this.marker.setVisible(isActive && !prog.completed);
    if (this.marker.visible) {
      const baseY = prog.growthStage >= 3 ? -220 : -118;
      this.marker.y = baseY + Math.sin(this.scene.time.now * 0.006) * 6;
    }
  }
}
