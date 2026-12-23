function buildMission({
  id,
  worldId,
  index,
  name,
  species,
  seedName,
  clueGiverId,
  clueText,
  hintText,
  seedLocation,
  plotX,
  plotY,
  obstacle = null,
  clearTool = null,
  steps,
  rewardCoins
}) {
  return {
    id,
    worldId,
    index,
    name,
    species,
    seedName,
    seedArt: `./assets/trees/Seeds/${species}_Seed.svg`,
    stageArts: [
      `./assets/trees/Growth_Stages/${species}_01_Seed.svg`,
      `./assets/trees/Growth_Stages/${species}_02_Germinating.svg`,
      `./assets/trees/Growth_Stages/${species}_03_Sapling.svg`,
      `./assets/trees/Growth_Stages/${species}_04_Young_Tree.svg`,
      `./assets/trees/Growth_Stages/${species}_05_Mature_Tree.svg`
    ],
    clueGiverId,
    clueText,
    hintText,
    seedLocation,
    plotX,
    plotY,
    obstacle,
    clearTool,
    steps,
    rewardCoins
  };
}

export const TREE_MISSIONS = [
  // =========================================================================
  // WORLD 1 — SUNNY FARMLAND (6 Oak Missions)
  // =========================================================================
  buildMission({
    id: 'farmland_1',
    worldId: 'farmland',
    index: 1,
    name: 'Barnstead Meadow Oak',
    species: 'Oak',
    seedName: 'Meadow Acorn',
    clueGiverId: 'farmer',
    clueText:
      'I spotted a shiny Meadow Acorn tucked right beside the old wheelbarrow, out past the barn!',
    hintText: 'Walk east from the barn and search around the wooden wheelbarrow.',
    seedLocation: { x: 719, y: 953, landmark: 'Wheelbarrow' },
    plotX: 490,
    plotY: 1526,
    obstacle: null,
    steps: ['dig', 'plant', 'water'],
    rewardCoins: 35
  }),
  buildMission({
    id: 'farmland_2',
    worldId: 'farmland',
    index: 2,
    name: 'Duck Pond Shade Oak',
    species: 'Oak',
    seedName: 'Pondside Acorn',
    clueGiverId: 'bird',
    clueText:
      'Chirp-chirp! I saw a Pondside Acorn gleaming beside the wooden fence by the duck pond!',
    hintText: 'Look near the wooden fence by the Duck Pond.',
    seedLocation: { x: 1089, y: 875, landmark: 'Wooden Fence' },
    plotX: 1464,
    plotY: 408,
    obstacle: 'grass',
    clearTool: null, // Hand-clearable tutorial grass!
    steps: ['clear', 'dig', 'plant', 'water'],
    rewardCoins: 40
  }),
  buildMission({
    id: 'farmland_3',
    worldId: 'farmland',
    index: 3,
    name: 'Pumpkin Patch Oak',
    species: 'Oak',
    seedName: 'Harvest Acorn',
    clueGiverId: 'gardener',
    clueText:
      'Look carefully by the plump pumpkin patch! And the tall grass at that plot needs a Lawn Mower from Pip’s stall.',
    hintText: 'Search beside the pumpkin. Buy the Lawn Mower (45 coins) from Pip!',
    seedLocation: { x: 1467, y: 713, landmark: 'Pumpkin Patch' },
    plotX: 1505,
    plotY: 1062,
    obstacle: 'thick_grass',
    clearTool: 'lawn_mower',
    steps: ['clear', 'dig', 'plant', 'water'],
    rewardCoins: 45
  }),
  buildMission({
    id: 'farmland_4',
    worldId: 'farmland',
    index: 4,
    name: 'Bridge Overlook Oak',
    species: 'Oak',
    seedName: 'Sunlit Acorn',
    clueGiverId: 'squirrel',
    clueText:
      'Squeak! Climb the steps onto the grassy terrace — a Sunlit Acorn rolled up there!',
    hintText: 'Take the steps up the Grass Terrace to grab the seed, and bring Fertilizer!',
    seedLocation: { x: 1386, y: 1497, landmark: 'Grassy Terrace' },
    plotX: 1757,
    plotY: 1573,
    obstacle: 'thick_grass',
    clearTool: 'lawn_mower',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 55
  }),
  buildMission({
    id: 'farmland_5',
    worldId: 'farmland',
    index: 5,
    name: 'Stump Hollow Oak',
    species: 'Oak',
    seedName: 'Hollow Acorn',
    clueGiverId: 'squirrel',
    clueText:
      'Near the old tree stump beyond the shop stall, a Hollow Acorn waits beneath the bark!',
    hintText: 'Explore east of the Shop Stall to the Tree Stump.',
    seedLocation: { x: 3049, y: 1457, landmark: 'Old Tree Stump' },
    plotX: 2925,
    plotY: 993,
    obstacle: 'thick_grass',
    clearTool: 'lawn_mower',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 65
  }),
  buildMission({
    id: 'farmland_6',
    worldId: 'farmland',
    index: 6,
    name: 'Golden Pasture Grand Oak',
    species: 'Oak',
    seedName: 'Royal Meadow Acorn',
    clueGiverId: 'rabbit',
    clueText:
      'Thump-thump! Take the steps up the grass terrace over in the east — the Royal Meadow Acorn shines there!',
    hintText: 'Take the steps up the east Grass Terrace to collect the final farmland seed.',
    seedLocation: { x: 2968, y: 408, landmark: 'East Terrace' },
    plotX: 3353,
    plotY: 1633,
    obstacle: 'thick_grass',
    clearTool: 'lawn_mower',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 80
  }),

  // =========================================================================
  // WORLD 2 — TROPICAL ISLAND (6 Palm Missions)
  // =========================================================================
  buildMission({
    id: 'island_1',
    worldId: 'island',
    index: 1,
    name: 'Starfish Cove Palm',
    species: 'Palm',
    seedName: 'Cove Coconut',
    clueGiverId: 'fisherman',
    clueText:
      'Ahoy! A plump Cove Coconut washed ashore right beside the bright starfish down the beach!',
    hintText: 'Search around the Starfish.',
    seedLocation: { x: 642, y: 1396, landmark: 'Beach Starfish' },
    plotX: 375,
    plotY: 739,
    obstacle: 'grass',
    clearTool: null,
    steps: ['clear', 'dig', 'plant', 'water'],
    rewardCoins: 50
  }),
  buildMission({
    id: 'island_2',
    worldId: 'island',
    index: 2,
    name: 'Lagoon Breeze Palm',
    species: 'Palm',
    seedName: 'Lagoon Coconut',
    clueGiverId: 'turtle',
    clueText:
      'Slowly now... look up on the sandy terrace, not far from the tropical plants. A Lagoon Coconut rests there!',
    hintText: 'Take the steps up the Sand Terrace.',
    seedLocation: { x: 1355, y: 356, landmark: 'Sand Terrace' },
    plotX: 924,
    plotY: 914,
    obstacle: 'leaves',
    clearTool: 'rake',
    steps: ['clear', 'dig', 'plant', 'water'],
    rewardCoins: 60
  }),
  buildMission({
    id: 'island_3',
    worldId: 'island',
    index: 3,
    name: 'Rope Fence Palm',
    species: 'Palm',
    seedName: 'Coral Coconut',
    clueGiverId: 'explorer',
    clueText:
      'Check behind the coastal rope fence! That plot also has sun-baked crust — you’ll want a Hand Plough.',
    hintText: 'Search near the Rope Fence. Buy the Leaf Rake & Hand Plough from Pip!',
    seedLocation: { x: 1577, y: 1080, landmark: 'Rope Fence' },
    plotX: 1824,
    plotY: 1612,
    obstacle: 'hard_soil',
    clearTool: 'plough',
    steps: ['till', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 70
  }),
  buildMission({
    id: 'island_4',
    worldId: 'island',
    index: 4,
    name: 'Reeds & Bridge Palm',
    species: 'Palm',
    seedName: 'Tidewater Coconut',
    clueGiverId: 'bird',
    clueText:
      'Squawk! Fly—or stroll—across the wooden bridge! A Tidewater Coconut awaits on the planks!',
    hintText: 'Walk onto the Wooden Bridge to find the Tidewater Coconut.',
    seedLocation: { x: 2115, y: 878, landmark: 'Wooden Bridge' },
    plotX: 1787,
    plotY: 438,
    obstacle: 'leaves',
    clearTool: 'rake',
    steps: ['clear', 'till', 'dig', 'plant', 'water'],
    rewardCoins: 80
  }),
  buildMission({
    id: 'island_5',
    worldId: 'island',
    index: 5,
    name: 'Freshwater Pool Palm',
    species: 'Palm',
    seedName: 'Emerald Coconut',
    clueGiverId: 'explorer',
    clueText:
      'Explore near the lush tropical plant well north of the freshwater pool — an Emerald Coconut hides beneath its fronds!',
    hintText: 'Search around the Tropical Plant. Bring Wood Stakes too!',
    seedLocation: { x: 2661, y: 503, landmark: 'Tropical Plant' },
    plotX: 3195,
    plotY: 1378,
    obstacle: 'hard_soil',
    clearTool: 'plough',
    steps: ['till', 'dig', 'plant', 'water', 'fertilize', 'stake'],
    rewardCoins: 90
  }),
  buildMission({
    id: 'island_6',
    worldId: 'island',
    index: 6,
    name: 'Sunrise Point King Palm',
    species: 'Palm',
    seedName: 'Golden Sun Coconut',
    clueGiverId: 'rabbit',
    clueText:
      'Wheee! Up on the eastern sand terrace above the beach, the Golden Sun Coconut catches the sunbeams!',
    hintText: 'Take the steps up the east Sand Terrace to collect the final island seed.',
    seedLocation: { x: 3192, y: 438, landmark: 'East Sand Terrace' },
    plotX: 3093,
    plotY: 990,
    obstacle: 'hard_soil',
    clearTool: 'plough',
    steps: ['till', 'dig', 'plant', 'water', 'fertilize', 'stake'],
    rewardCoins: 110
  }),

  // =========================================================================
  // WORLD 3 — AUTUMN FOREST (6 Maple Missions)
  // =========================================================================
  buildMission({
    id: 'autumn_1',
    worldId: 'autumn_forest',
    index: 1,
    name: 'Campfire Clearing Maple',
    species: 'Maple',
    seedName: 'Ember Maple Samara',
    clueGiverId: 'forest_keeper',
    clueText:
      'An Ember Maple Samara landed softly beside the warm campfire along the western trail.',
    hintText: 'Search near the Campfire.',
    seedLocation: { x: 758, y: 1031, landmark: 'Campfire' },
    plotX: 372,
    plotY: 597,
    obstacle: 'leaves',
    clearTool: 'rake',
    steps: ['clear', 'dig', 'plant', 'water'],
    rewardCoins: 65
  }),
  buildMission({
    id: 'autumn_2',
    worldId: 'autumn_forest',
    index: 2,
    name: 'Red Mushroom Maple',
    species: 'Maple',
    seedName: 'Crimson Maple Samara',
    clueGiverId: 'squirrel',
    clueText:
      'Chitter! Check the red mushrooms right near me — a Crimson Maple Samara dropped beside the caps!',
    hintText: 'Search by the Red Mushrooms.',
    seedLocation: { x: 1180, y: 1311, landmark: 'Red Mushrooms' },
    plotX: 1124,
    plotY: 413,
    obstacle: 'leaves',
    clearTool: 'rake',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 75
  }),
  buildMission({
    id: 'autumn_3',
    worldId: 'autumn_forest',
    index: 3,
    name: 'Log Canopy Maple',
    species: 'Maple',
    seedName: 'Amber Maple Samara',
    clueGiverId: 'gardener',
    clueText:
      'Look beside the big fallen log near the old stump! That plot also has dense brambles — use a Mowing Machine!',
    hintText: 'Search beside the Fallen Log. Purchase the Mowing Machine for thorny brambles.',
    seedLocation: { x: 1699, y: 1087, landmark: 'Fallen Log' },
    plotX: 1585,
    plotY: 1734,
    obstacle: 'dense_weeds',
    clearTool: 'mowing_machine',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 85
  }),
  buildMission({
    id: 'autumn_4',
    worldId: 'autumn_forest',
    index: 4,
    name: 'Mossy Boulder Maple',
    species: 'Maple',
    seedName: 'Mossy Maple Samara',
    clueGiverId: 'fox',
    clueText:
      'Heh, check behind the mossy rock. You’ll need a Small Tractor to shift rocks at the plot!',
    hintText: 'Search around the Mossy Rock. Buy the Small Tractor (210 coins) from Pip.',
    seedLocation: { x: 1746, y: 429, landmark: 'Mossy Rock' },
    plotX: 2100,
    plotY: 1090,
    obstacle: 'rock',
    clearTool: 'small_tractor',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize', 'stake'],
    rewardCoins: 100
  }),
  buildMission({
    id: 'autumn_5',
    worldId: 'autumn_forest',
    index: 5,
    name: 'Lantern Path Maple',
    species: 'Maple',
    seedName: 'Lantern Maple Samara',
    clueGiverId: 'owl',
    clueText:
      'Whooo-whooo! Glowy light falls on a seed resting near the path lantern before Pip’s woodland stand!',
    hintText: 'Search by the Lantern.',
    seedLocation: { x: 2605, y: 807, landmark: 'Trail Lantern' },
    plotX: 2759,
    plotY: 411,
    obstacle: 'rock',
    clearTool: 'small_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake'],
    rewardCoins: 115
  }),
  buildMission({
    id: 'autumn_6',
    worldId: 'autumn_forest',
    index: 6,
    name: 'Elder Canopy Maple',
    species: 'Maple',
    seedName: 'Heartwood Maple Samara',
    clueGiverId: 'owl',
    clueText:
      'Whooo! Out on the eastern wooden bridge sits the Heartwood Samara — the crown jewel of Autumn Forest!',
    hintText: 'Walk onto the east Wooden Bridge to collect the final maple seed.',
    seedLocation: { x: 3075, y: 1191, landmark: 'East Wooden Bridge' },
    plotX: 3343,
    plotY: 1753,
    obstacle: 'rock',
    clearTool: 'small_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake'],
    rewardCoins: 135
  }),

  // =========================================================================
  // WORLD 4 — MOUNTAIN VALLEY (6 Pine Missions)
  // =========================================================================
  buildMission({
    id: 'mountain_1',
    worldId: 'mountain_valley',
    index: 1,
    name: 'Cabin Hearth Pine',
    species: 'Pine',
    seedName: 'Hearth Pine Cone',
    clueGiverId: 'explorer',
    clueText:
      'Check right by the warm mountain campfire! A Hearth Pine Cone rolled near the logs.',
    hintText: 'Search beside the Campfire.',
    seedLocation: { x: 690, y: 1055, landmark: 'Mountain Campfire' },
    plotX: 333,
    plotY: 562,
    obstacle: 'leaves',
    clearTool: 'rake',
    steps: ['clear', 'dig', 'plant', 'water', 'stone_ring'],
    rewardCoins: 90
  }),
  buildMission({
    id: 'mountain_2',
    worldId: 'mountain_valley',
    index: 2,
    name: 'Glacier Bridge Pine',
    species: 'Pine',
    seedName: 'Frost Pine Cone',
    clueGiverId: 'owl',
    clueText:
      'Whooo! A Frost Pine Cone rests on the old Stone Bridge over the glacier stream!',
    hintText: 'Walk onto the Stone Bridge.',
    seedLocation: { x: 1215, y: 1021, landmark: 'Stone Bridge' },
    plotX: 871,
    plotY: 401,
    obstacle: 'rock',
    clearTool: 'small_tractor',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize', 'stone_ring'],
    rewardCoins: 105
  }),
  buildMission({
    id: 'mountain_3',
    worldId: 'mountain_valley',
    index: 3,
    name: 'Echo Cave Pine',
    species: 'Pine',
    seedName: 'Echo Pine Cone',
    clueGiverId: 'farmer',
    clueText:
      'Look near the dark Cave Entrance! Heavy boulders block the plot ahead — upgrade to the Farm Tractor!',
    hintText: 'Search near the Cave Entrance. Buy the Farm Tractor (300 coins) from Pip.',
    seedLocation: { x: 1629, y: 438, landmark: 'Cave Entrance' },
    plotX: 1745,
    plotY: 1023,
    obstacle: 'boulder',
    clearTool: 'tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stone_ring'],
    rewardCoins: 120
  }),
  buildMission({
    id: 'mountain_4',
    worldId: 'mountain_valley',
    index: 4,
    name: 'Snowdrift Ledge Pine',
    species: 'Pine',
    seedName: 'Snowcap Pine Cone',
    clueGiverId: 'rabbit',
    clueText:
      'Hop-hop! I left a Snowcap Pine Cone up on the white snow terrace!',
    hintText: 'Take the steps up the Snow Terrace.',
    seedLocation: { x: 2058, y: 1549, landmark: 'Snow Terrace' },
    plotX: 2185,
    plotY: 538,
    obstacle: 'boulder',
    clearTool: 'tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake'],
    rewardCoins: 135
  }),
  buildMission({
    id: 'mountain_5',
    worldId: 'mountain_valley',
    index: 5,
    name: 'Ancient Pillar Pine',
    species: 'Pine',
    seedName: 'Summit Pine Cone',
    clueGiverId: 'fox',
    clueText:
      'Sniff around the weathered Stone Pillar past the hot spring — a Summit Pine Cone is hidden there!',
    hintText: 'Search near the Stone Pillar.',
    seedLocation: { x: 2798, y: 931, landmark: 'Stone Pillar' },
    plotX: 2720,
    plotY: 426,
    obstacle: 'boulder',
    clearTool: 'tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 150
  }),
  buildMission({
    id: 'mountain_6',
    worldId: 'mountain_valley',
    index: 6,
    name: 'Peak Guardian Pine',
    species: 'Pine',
    seedName: 'Crown Alpine Cone',
    clueGiverId: 'rabbit',
    clueText:
      'Hop up the steps of the eastern Snow Terrace! The Crown Alpine Cone shines in the crisp mountain air!',
    hintText: 'Take the steps up the east Snow Terrace.',
    seedLocation: { x: 3217, y: 660, landmark: 'East Snow Terrace' },
    plotX: 3339,
    plotY: 1296,
    obstacle: 'boulder',
    clearTool: 'tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 175
  }),

  // =========================================================================
  // WORLD 5 — DESERT OASIS (6 Cactus Missions)
  // =========================================================================
  buildMission({
    id: 'desert_1',
    worldId: 'desert_oasis',
    index: 1,
    name: 'Caravan Crate Cactus',
    species: 'Cactus',
    seedName: 'Dune Cactus Seed',
    clueGiverId: 'mysterious_guide',
    clueText:
      'Look in the shade of the old wooden caravan crates west of the Emerald Oasis.',
    hintText: 'Search beside the Wooden Crate.',
    seedLocation: { x: 738, y: 993, landmark: 'Caravan Crate' },
    plotX: 430,
    plotY: 1426,
    obstacle: 'hard_soil',
    clearTool: 'plough',
    steps: ['till', 'dig', 'plant', 'water'],
    rewardCoins: 110
  }),
  buildMission({
    id: 'desert_2',
    worldId: 'desert_oasis',
    index: 2,
    name: 'Sun Arch Cactus',
    species: 'Cactus',
    seedName: 'Ruin Cactus Seed',
    clueGiverId: 'turtle',
    clueText:
      'Slow and steady... peek beneath the ancient Stone Arch Ruin for a Ruin Cactus Seed.',
    hintText: 'Search inside the Stone Arch Ruin.',
    seedLocation: { x: 1525, y: 1072, landmark: 'Stone Arch Ruin' },
    plotX: 1396,
    plotY: 424,
    obstacle: 'rock',
    clearTool: 'small_tractor',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize', 'stone_ring'],
    rewardCoins: 125
  }),
  buildMission({
    id: 'desert_3',
    worldId: 'desert_oasis',
    index: 3,
    name: 'Sandstone Ridge Cactus',
    species: 'Cactus',
    seedName: 'Amber Cactus Seed',
    clueGiverId: 'explorer',
    clueText:
      'Climb the steps onto the raised sand terrace! Sun-baked boulders ahead may call for an Improved Tractor.',
    hintText: 'Take the steps up the Sand Terrace. Upgrade to the Improved Tractor if boulders block your way.',
    seedLocation: { x: 1060, y: 541, landmark: 'Sand Terrace' },
    plotX: 1749,
    plotY: 1652,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize', 'stone_ring'],
    rewardCoins: 145
  }),
  buildMission({
    id: 'desert_4',
    worldId: 'desert_oasis',
    index: 4,
    name: 'Pillar Shade Cactus',
    species: 'Cactus',
    seedName: 'Mirage Cactus Seed',
    clueGiverId: 'bird',
    clueText:
      'Chirp! Hop along to the stone bridge near the Sandstone Pillar — a Mirage Cactus Seed glints in the sun!',
    hintText: 'Walk onto the Stone Bridge.',
    seedLocation: { x: 2055, y: 861, landmark: 'Desert Stone Bridge' },
    plotX: 1708,
    plotY: 535,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stone_ring'],
    rewardCoins: 165
  }),
  buildMission({
    id: 'desert_5',
    worldId: 'desert_oasis',
    index: 5,
    name: 'Mirage Spring Cactus',
    species: 'Cactus',
    seedName: 'Oasis Bloom Seed',
    clueGiverId: 'mysterious_guide',
    clueText:
      'North of the Mirage Spring, a large boulder hides an Oasis Bloom Seed beside its base.',
    hintText: 'Search beside the Large Rock.',
    seedLocation: { x: 2815, y: 882, landmark: 'Desert Boulder' },
    plotX: 3049,
    plotY: 996,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 185
  }),
  buildMission({
    id: 'desert_6',
    worldId: 'desert_oasis',
    index: 6,
    name: 'Grand Saguaro Oasis',
    species: 'Cactus',
    seedName: 'Crown Saguaro Seed',
    clueGiverId: 'owl',
    clueText:
      'Whooo! On the high eastern Sand Terrace lies the Crown Saguaro Seed. Guard your water wisely!',
    hintText: 'Take the steps up the east Sand Terrace.',
    seedLocation: { x: 2990, y: 438, landmark: 'East Sand Terrace' },
    plotX: 3338,
    plotY: 1696,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 210
  }),

  // =========================================================================
  // WORLD 6 — ENCHANTED FOREST (6 Magic Tree Missions)
  // =========================================================================
  buildMission({
    id: 'enchanted_1',
    worldId: 'enchanted_forest',
    index: 1,
    name: 'Lantern Grove Magic Tree',
    species: 'Magic',
    seedName: 'Glimmer Seed',
    clueGiverId: 'fairy',
    clueText:
      'A Glimmer Seed floats softly near the glowing mushrooms west of the Moonwell!',
    hintText: 'Search around the Glowing Mushroom.',
    seedLocation: { x: 639, y: 1342, landmark: 'Glowing Mushroom' },
    plotX: 421,
    plotY: 560,
    obstacle: 'dense_weeds',
    clearTool: 'mowing_machine',
    steps: ['clear', 'dig', 'plant', 'water', 'fertilize'],
    rewardCoins: 140
  }),
  buildMission({
    id: 'enchanted_2',
    worldId: 'enchanted_forest',
    index: 2,
    name: 'Moonwell Arch Magic Tree',
    species: 'Magic',
    seedName: 'Moonbeam Seed',
    clueGiverId: 'owl',
    clueText:
      'Whooo-whooo! Beneath the ancient Stone Arch Ruin, a Moonbeam Seed pulses with cyan light!',
    hintText: 'Search inside the Stone Arch Ruin.',
    seedLocation: { x: 1459, y: 466, landmark: 'Enchanted Stone Arch' },
    plotX: 896,
    plotY: 461,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stone_ring'],
    rewardCoins: 160
  }),
  buildMission({
    id: 'enchanted_3',
    worldId: 'enchanted_forest',
    index: 3,
    name: 'Bridge of Mist Magic Tree',
    species: 'Magic',
    seedName: 'Starlight Seed',
    clueGiverId: 'forest_keeper',
    clueText:
      'Walk out onto the western Stone Bridge — a Starlight Seed rests on the mossy parapet!',
    hintText: 'Walk onto the west Stone Bridge.',
    seedLocation: { x: 1215, y: 1021, landmark: 'West Stone Bridge' },
    plotX: 1792,
    plotY: 1194,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 185
  }),
  buildMission({
    id: 'enchanted_4',
    worldId: 'enchanted_forest',
    index: 4,
    name: 'Spirit Fox Magic Tree',
    species: 'Magic',
    seedName: 'Lumen Seed',
    clueGiverId: 'fox',
    clueText:
      'Look beside the great fallen log near the mossy stones — a Lumen Seed awaits your satchel!',
    hintText: 'Search beside the Fallen Log.',
    seedLocation: { x: 2170, y: 1760, landmark: 'Spirit Log' },
    plotX: 1994,
    plotY: 652,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 210
  }),
  buildMission({
    id: 'enchanted_5',
    worldId: 'enchanted_forest',
    index: 5,
    name: 'Shadow Whisper Magic Tree',
    species: 'Magic',
    seedName: 'Twilight Seed',
    clueGiverId: 'the_shadow',
    clueText:
      'Seek the glowing mushroom near my shadow cloak... the Twilight Seed answers only to patient hearts.',
    hintText: 'Search beside the eastern Glowing Mushroom.',
    seedLocation: { x: 2855, y: 840, landmark: 'Twilight Mushroom' },
    plotX: 2747,
    plotY: 1729,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 240
  }),
  buildMission({
    id: 'enchanted_6',
    worldId: 'enchanted_forest',
    index: 6,
    name: 'Heart of Sprouty Magic Tree',
    species: 'Magic',
    seedName: 'Heartseed of Sprouty',
    clueGiverId: 'rabbit',
    clueText:
      'Hop! The final Heartseed of Sprouty gleams out on the eastern Stone Bridge!',
    hintText: 'Walk onto the east Stone Bridge to collect the final seed of the game!',
    seedLocation: { x: 3095, y: 1190, landmark: 'East Stone Bridge' },
    plotX: 3344,
    plotY: 443,
    obstacle: 'hardpan',
    clearTool: 'improved_tractor',
    steps: ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'],
    rewardCoins: 300
  })
];

export function getMissionsForWorld(worldId) {
  return TREE_MISSIONS.filter((m) => m.worldId === worldId).sort((a, b) => a.index - b.index);
}

export function getMissionById(missionId) {
  return TREE_MISSIONS.find((m) => m.id === missionId) || null;
}
