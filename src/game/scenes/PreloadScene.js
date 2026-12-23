import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { loadRestyledSvg } from '../art/palette.js';
import { createObjectTextures } from '../art/objectTextures.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    // Quiet, misty loading screen
    this.cameras.main.setBackgroundColor('#4d97b8');

    const box = this.add.graphics();
    box.fillStyle(0xf6f1ea, 1);
    box.fillRoundedRect(GAME_WIDTH / 2 - 320, GAME_HEIGHT / 2 - 70, 640, 140, 8);

    const title = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 24, 'Growing Sprouty’s Worlds...', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '34px',
        color: '#4a4058'
      })
      .setOrigin(0.5);

    const barBg = this.add.graphics();
    barBg.fillStyle(0xddd5d3, 1);
    barBg.fillRoundedRect(GAME_WIDTH / 2 - 250, GAME_HEIGHT / 2 + 16, 500, 32, 16);

    const barFill = this.add.graphics();
    this.load.on('progress', (val) => {
      barFill.clear();
      barFill.fillStyle(0x6fae45, 1);
      if (val > 0.02) {
        barFill.fillRoundedRect(GAME_WIDTH / 2 - 246, GAME_HEIGHT / 2 + 20, 492 * val, 24, 12);
      }
      title.setText(`Growing Sprouty’s Worlds... ${Math.round(val * 100)}%`);
    });

    // Characters and most scenery are drawn in code; see art/

    // 1. Tree species growth stages & seeds (256x256)
    const speciesList = ['Oak', 'Palm', 'Maple', 'Pine', 'Cactus', 'Magic'];
    const stageSuffixes = [
      '01_Seed',
      '02_Germinating',
      '03_Sapling',
      '04_Young_Tree',
      '05_Mature_Tree'
    ];
    for (const sp of speciesList) {
      const low = sp.toLowerCase();
      loadRestyledSvg(this, `seed_${low}`, `./assets/trees/Seeds/${sp}_Seed.svg`, { width: 256, height: 256 });
      stageSuffixes.forEach((suf, idx) => {
        loadRestyledSvg(this, `tree_${low}_${idx + 1}`, `./assets/trees/Growth_Stages/${sp}_${suf}.svg`, {
          width: 256,
          height: 256
        });
      });
    }

    // 2. Icons (128x128)
    const icons = [
      ['icon_coin', 'Resources/Coin.svg'],
      ['icon_water', 'Resources/Water_Droplet.svg'],
      ['icon_fertilizer', 'Resources/Fertilizer.svg'],
      ['icon_fertilizer_bag', 'Farming_Tools/Fertilizer_Bag.svg'],
      ['icon_wood', 'Resources/Wood_Log.svg'],
      ['icon_stone', 'Resources/Stone.svg'],
      ['icon_power_up', 'Resources/Power_Up.svg'],
      ['icon_soil', 'Seeds_And_Plants/Soil.svg'],
      ['icon_quest', 'Gameplay_Actions/Quest.svg'],
      ['icon_clue', 'Gameplay_Actions/Clue.svg'],
      ['icon_shop', 'Navigation_Icons/Shop.svg'],
      ['icon_lock', 'Navigation_Icons/Lock.svg'],
      ['icon_check', 'Navigation_Icons/Check.svg'],
      ['icon_star', 'UI_Icons/Star.svg']
    ];
    for (const [key, rel] of icons) {
      loadRestyledSvg(this, key, `./assets/icons/${rel}`, { width: 128, height: 128 });
    }

    // 3. Game objects (native SVG sizes)
    const objects = [
      ['obj_shop_stall', 'Buildings/Shop_Stall.svg', 260, 130],
      ['obj_windmill', 'Buildings/Windmill.svg', 240, 290],
      ['obj_beach_umbrella', 'Decorations/Beach_Umbrella.svg', 200, 150],
      ['obj_campfire', 'Decorations/Campfire.svg', 120, 120],
      ['obj_fallen_leaves', 'Decorations/Fallen_Leaves.svg', 160, 60],
      ['obj_hay_bale', 'Decorations/Hay_Bale.svg', 140, 90],
      ['obj_lantern', 'Decorations/Lantern.svg', 100, 140],
      ['obj_mushroom_glow', 'Decorations/Mushroom_Glow.svg', 160, 120],
      ['obj_mushroom_red', 'Decorations/Mushroom_Red.svg', 120, 100],
      ['obj_pumpkin', 'Decorations/Pumpkin.svg', 120, 90],
      ['obj_signpost', 'Decorations/Signpost.svg', 160, 140],
      ['obj_starfish', 'Decorations/Starfish.svg', 100, 70],
      ['obj_tree_stump', 'Decorations/Tree_Stump.svg', 120, 90],
      ['obj_wheelbarrow', 'Decorations/Wheelbarrow.svg', 200, 100],
      ['obj_wooden_crate', 'Decorations/Wooden_Crate.svg', 100, 100],
      ['obj_rope_fence', 'Fences/Rope_Fence.svg', 260, 110],
      ['obj_wooden_fence', 'Fences/Wooden_Fence.svg', 260, 100],
      ['obj_cactus', 'Plants/Cactus.svg', 160, 190],
      ['obj_flower_patch', 'Plants/Flower_Patch.svg', 120, 100],
      ['obj_glow_plant', 'Plants/Glow_Plant.svg', 120, 150],
      ['obj_grass_tuft', 'Plants/Grass_Tuft.svg', 120, 80],
      ['obj_palm_tree', 'Plants/Palm_Tree.svg', 300, 300],
      ['obj_reeds', 'Plants/Reeds.svg', 100, 120],
      ['obj_tropical_plant', 'Plants/Tropical_Plant.svg', 160, 130],
      ['obj_log_platform', 'Platforms/Log_Platform.svg', 300, 70],
      ['obj_cave_entrance', 'Rocks/Cave_Entrance.svg', 280, 180],
      ['obj_stone_arch_ruin', 'Rocks/Stone_Arch_Ruin.svg', 220, 250],
      ['obj_stone_pillar', 'Rocks/Stone_Pillar.svg', 120, 200]
    ];
    for (const [key, rel, width, height] of objects) {
      loadRestyledSvg(this, key, `./assets/objects/${rel}`, { width, height });
    }
  }

  create() {
    // Island illustrations, trees, rocks and cottages are painted in code
    createObjectTextures(this.textures);

    this.scene.start('MainMenuScene');
  }
}
