import Phaser from '../phaser.js';
import { ASSET_KEYS, GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { WORLDS } from '../data/worlds.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    // Cozy illustrated loading screen
    this.cameras.main.setBackgroundColor('#8cc8ef');

    const box = this.add.graphics();
    box.fillStyle(0xfff8ec, 1);
    box.lineStyle(4, 0x231f20, 1);
    box.fillRoundedRect(GAME_WIDTH / 2 - 320, GAME_HEIGHT / 2 - 70, 640, 140, 24);
    box.strokeRoundedRect(GAME_WIDTH / 2 - 320, GAME_HEIGHT / 2 - 70, 640, 140, 24);

    const title = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 24, 'Growing Sprouty’s Worlds...', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '34px',
        color: '#231f20'
      })
      .setOrigin(0.5);

    const barBg = this.add.graphics();
    barBg.fillStyle(0xf2e2c4, 1);
    barBg.lineStyle(3, 0x231f20, 1);
    barBg.fillRoundedRect(GAME_WIDTH / 2 - 250, GAME_HEIGHT / 2 + 16, 500, 32, 16);
    barBg.strokeRoundedRect(GAME_WIDTH / 2 - 250, GAME_HEIGHT / 2 + 16, 500, 32, 16);

    const barFill = this.add.graphics();
    this.load.on('progress', (val) => {
      barFill.clear();
      barFill.fillStyle(0x6ea848, 1);
      if (val > 0.02) {
        barFill.fillRoundedRect(GAME_WIDTH / 2 - 246, GAME_HEIGHT / 2 + 20, 492 * val, 24, 12);
      }
      title.setText(`Growing Sprouty’s Worlds... ${Math.round(val * 100)}%`);
    });

    // 1. Main character poses (560x760)
    const poses = [
      [ASSET_KEYS.SPROUTY_IDLE, 'Sprouty_Idle.svg'],
      [ASSET_KEYS.SPROUTY_WALK_1, 'Sprouty_Walk_1.svg'],
      [ASSET_KEYS.SPROUTY_WALK_2, 'Sprouty_Walk_2.svg'],
      [ASSET_KEYS.SPROUTY_RUN_1, 'Sprouty_Run_1.svg'],
      [ASSET_KEYS.SPROUTY_RUN_2, 'Sprouty_Run_2.svg'],
      [ASSET_KEYS.SPROUTY_JUMP, 'Sprouty_Jump.svg'],
      [ASSET_KEYS.SPROUTY_DIG, 'Sprouty_Dig.svg'],
      [ASSET_KEYS.SPROUTY_PLANT, 'Sprouty_Plant.svg'],
      [ASSET_KEYS.SPROUTY_WATER, 'Sprouty_Water.svg'],
      [ASSET_KEYS.SPROUTY_USE_TOOL, 'Sprouty_Use_Tool.svg'],
      [ASSET_KEYS.SPROUTY_INTERACT, 'Sprouty_Interact.svg']
    ];
    for (const [key, file] of poses) {
      this.load.svg(key, `./assets/characters/Character_Poses/${file}`, { width: 560, height: 760 });
    }
    this.load.svg(ASSET_KEYS.SPROUTY_FRONT, './assets/characters/Main_Character/Sprouty_Front.svg', {
      width: 300,
      height: 600
    });

    // 2. NPCs (300x600)
    const npcs = [
      ['npc_farmer', 'Farmer.svg'],
      ['npc_gardener', 'Gardener.svg'],
      ['npc_merchant', 'Merchant.svg'],
      ['npc_explorer', 'Explorer.svg'],
      ['npc_fisherman', 'Fisherman.svg'],
      ['npc_forest_keeper', 'Forest_Keeper.svg'],
      ['npc_fairy', 'Fairy.svg'],
      ['npc_mysterious_guide', 'Mysterious_Guide.svg'],
      ['npc_the_shadow', 'The_Shadow.svg']
    ];
    for (const [key, file] of npcs) {
      this.load.svg(key, `./assets/characters/NPCs/${file}`, { width: 300, height: 600 });
    }

    // 3. Animal characters (256x256)
    const animals = [
      ['animal_bird', 'Bird.svg'],
      ['animal_fox', 'Fox.svg'],
      ['animal_owl', 'Owl.svg'],
      ['animal_rabbit', 'Rabbit.svg'],
      ['animal_squirrel', 'Squirrel.svg'],
      ['animal_turtle', 'Turtle.svg']
    ];
    for (const [key, file] of animals) {
      this.load.svg(key, `./assets/characters/Animal_Characters/${file}`, { width: 256, height: 256 });
    }

    // 4. All 6 Worlds: full background + 6 parallax layers (1920x1080)
    for (const w of WORLDS) {
      const base = `./assets/environments/${w.envFolder}`;
      this.load.svg(`${w.id}_full`, `${base}/${w.envPrefix}_Background_Full.svg`, {
        width: 960,
        height: 540
      });
      this.load.svg(`${w.id}_l1`, `${base}/Layers/${w.envPrefix}_1_sky.svg`, { width: 1920, height: 1080 });
      this.load.svg(`${w.id}_l2`, `${base}/Layers/${w.envPrefix}_2_distant_background.svg`, {
        width: 1920,
        height: 1080
      });
      this.load.svg(`${w.id}_l3`, `${base}/Layers/${w.envPrefix}_3_middle_ground.svg`, {
        width: 1920,
        height: 1080
      });
      this.load.svg(`${w.id}_l4`, `${base}/Layers/${w.envPrefix}_4_foreground.svg`, {
        width: 1920,
        height: 1080
      });
      this.load.svg(`${w.id}_l5`, `${base}/Layers/${w.envPrefix}_5_ground_platform.svg`, {
        width: 1920,
        height: 1080
      });
      this.load.svg(`${w.id}_l6`, `${base}/Layers/${w.envPrefix}_6_decorative_objects.svg`, {
        width: 1920,
        height: 1080
      });
    }

    // 5. Tree species growth stages & seeds (256x256)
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
      this.load.svg(`seed_${low}`, `./assets/trees/Seeds/${sp}_Seed.svg`, { width: 256, height: 256 });
      stageSuffixes.forEach((suf, idx) => {
        this.load.svg(`tree_${low}_${idx + 1}`, `./assets/trees/Growth_Stages/${sp}_${suf}.svg`, {
          width: 256,
          height: 256
        });
      });
    }

    // 6. Icons (128x128)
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
      this.load.svg(key, `./assets/icons/${rel}`, { width: 128, height: 128 });
    }

    // 7. Game objects (native SVG sizes)
    const objects = [
      ['obj_barn', 'Buildings/Barn.svg', 260, 170],
      ['obj_cabin', 'Buildings/Cabin.svg', 260, 170],
      ['obj_shop_stall', 'Buildings/Shop_Stall.svg', 260, 130],
      ['obj_windmill', 'Buildings/Windmill.svg', 240, 290],
      ['obj_beach_umbrella', 'Decorations/Beach_Umbrella.svg', 200, 150],
      ['obj_campfire', 'Decorations/Campfire.svg', 120, 120],
      ['obj_fallen_leaves', 'Decorations/Fallen_Leaves.svg', 160, 60],
      ['obj_hay_bale', 'Decorations/Hay_Bale.svg', 140, 90],
      ['obj_lantern', 'Decorations/Lantern.svg', 100, 140],
      ['obj_mushroom_glow', 'Decorations/Mushroom_Glow.svg', 160, 120],
      ['obj_mushroom_red', 'Decorations/Mushroom_Red.svg', 120, 100],
      ['obj_pond', 'Decorations/Pond.svg', 360, 90],
      ['obj_pumpkin', 'Decorations/Pumpkin.svg', 120, 90],
      ['obj_signpost', 'Decorations/Signpost.svg', 160, 140],
      ['obj_starfish', 'Decorations/Starfish.svg', 100, 70],
      ['obj_tree_stump', 'Decorations/Tree_Stump.svg', 120, 90],
      ['obj_wheelbarrow', 'Decorations/Wheelbarrow.svg', 200, 100],
      ['obj_wooden_crate', 'Decorations/Wooden_Crate.svg', 100, 100],
      ['obj_rope_fence', 'Fences/Rope_Fence.svg', 260, 110],
      ['obj_wooden_fence', 'Fences/Wooden_Fence.svg', 260, 100],
      ['obj_bush', 'Plants/Bush.svg', 200, 100],
      ['obj_cactus', 'Plants/Cactus.svg', 160, 190],
      ['obj_flower_patch', 'Plants/Flower_Patch.svg', 120, 100],
      ['obj_glow_plant', 'Plants/Glow_Plant.svg', 120, 150],
      ['obj_grass_tuft', 'Plants/Grass_Tuft.svg', 120, 80],
      ['obj_pine_tree_snow', 'Plants/Pine_Tree_Snow.svg', 200, 280],
      ['obj_reeds', 'Plants/Reeds.svg', 100, 120],
      ['obj_tropical_plant', 'Plants/Tropical_Plant.svg', 160, 130],
      ['obj_grass_platform', 'Platforms/Grass_Platform.svg', 360, 120],
      ['obj_log_platform', 'Platforms/Log_Platform.svg', 300, 70],
      ['obj_sand_platform', 'Platforms/Sand_Platform.svg', 360, 120],
      ['obj_snow_platform', 'Platforms/Snow_Platform.svg', 360, 120],
      ['obj_stone_bridge', 'Platforms/Stone_Bridge.svg', 360, 130],
      ['obj_wooden_bridge', 'Platforms/Wooden_Bridge.svg', 360, 120],
      ['obj_cave_entrance', 'Rocks/Cave_Entrance.svg', 280, 180],
      ['obj_rock_large', 'Rocks/Rock_Large.svg', 220, 90],
      ['obj_rock_mossy', 'Rocks/Rock_Mossy.svg', 180, 90],
      ['obj_rock_small', 'Rocks/Rock_Small.svg', 140, 70],
      ['obj_stone_arch_ruin', 'Rocks/Stone_Arch_Ruin.svg', 220, 250],
      ['obj_stone_pillar', 'Rocks/Stone_Pillar.svg', 120, 200]
    ];
    for (const [key, rel, width, height] of objects) {
      this.load.svg(key, `./assets/objects/${rel}`, { width, height });
    }
  }

  create() {
    // Define player walk & run animations from supplied poses
    if (!this.anims.exists('sprouty_walk')) {
      this.anims.create({
        key: 'sprouty_walk',
        frames: [{ key: ASSET_KEYS.SPROUTY_WALK_1 }, { key: ASSET_KEYS.SPROUTY_WALK_2 }],
        frameRate: 6,
        repeat: -1
      });
    }
    if (!this.anims.exists('sprouty_run')) {
      this.anims.create({
        key: 'sprouty_run',
        frames: [{ key: ASSET_KEYS.SPROUTY_RUN_1 }, { key: ASSET_KEYS.SPROUTY_RUN_2 }],
        frameRate: 10,
        repeat: -1
      });
    }

    this.scene.start('MainMenuScene');
  }
}
