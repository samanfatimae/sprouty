import Phaser from '../phaser.js';
import { DEPTH } from '../config.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';

export class TreePlot extends Phaser.GameObjects.Container {
  constructor(scene, mission) {
    super(scene, mission.plotX, mission.plotY);
    scene.add.existing(this);
    this.mission = mission;

    // Tilled bed, drawn flat on the ground so Sprouty can stand on it
    this.bed = scene.add.graphics({ x: mission.plotX, y: mission.plotY }).setDepth(DEPTH.FLAT);
    this.bed.fillStyle(0x6b4428, 1).fillRoundedRect(-88, -44, 176, 92, 22);
    this.bed.lineStyle(4, 0x231f20, 1).strokeRoundedRect(-88, -44, 176, 92, 22);
    this.bed.lineStyle(4, 0x4f3019, 0.8);
    for (const fy of [-22, 2, 26]) this.bed.lineBetween(-68, fy, 68, fy);

    // Base soil patch indicator
    this.soilIcon = scene.add.image(0, 4, 'icon_soil').setDisplaySize(96, 60).setOrigin(0.5, 0.85);
    this.add(this.soilIcon);

    // Optional obstacle sprite (grass / leaves / rock / boulder / hardpan)
    this.obstacleSprite = scene.add.image(0, 0, 'obj_grass_tuft').setOrigin(0.5, 0.92);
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
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff8ec',
        backgroundColor: 'rgba(35,31,32,0.72)',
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

    if (needsClear) {
      this.obstacleSprite.setVisible(true);
      const obs = this.mission.obstacle;
      if (obs === 'leaves') {
        this.obstacleSprite.setTexture('obj_fallen_leaves').setScale(0.75);
      } else if (obs === 'rock' || obs === 'boulder' || obs === 'hardpan') {
        this.obstacleSprite
          .setTexture(obs === 'rock' ? 'obj_rock_small' : 'obj_rock_large')
          .setScale(obs === 'rock' ? 0.72 : 0.65);
      } else if (obs === 'dense_weeds') {
        this.obstacleSprite.setTexture('obj_bush').setScale(0.6);
      } else {
        this.obstacleSprite.setTexture('obj_grass_tuft').setScale(0.85);
      }
    } else if (needsTill) {
      this.obstacleSprite.setVisible(true);
      this.obstacleSprite.setTexture('obj_rock_small').setScale(0.55);
    } else {
      this.obstacleSprite.setVisible(false);
    }

    // Soil dug vs untouched
    const isDug = steps.includes('dig');
    this.soilIcon.setAlpha(isDug || prog.growthStage > 0 ? 1 : 0.55);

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

  setActiveHighlight(isActive) {
    const prog = ProgressionSystem.getMissionProgress(this.mission.id);
    this.marker.setVisible(isActive && !prog.completed);
    if (this.marker.visible) {
      const baseY = prog.growthStage >= 3 ? -220 : -118;
      this.marker.y = baseY + Math.sin(this.scene.time.now * 0.006) * 6;
    }
  }
}
