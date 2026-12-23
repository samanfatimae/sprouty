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
      'I spotted a shiny Meadow Acorn tucked right beside the old wheelbarrow east of the windmill!',
    hintText: 'Walk past the windmill (x ≈ 810) and search around the wooden wheelbarrow.',
    seedLocation: { x: 815, y: 860, landmark: 'Wheelbarrow' },
    plotX: 690,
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
      'Chirp-chirp! I saw a Pondside Acorn gleaming just behind the wooden fence by the duck pond!',
    hintText: 'Look near the wooden fence right after the Duck Pond (x ≈ 1150).',
    seedLocation: { x: 1150, y: 860, landmark: 'Wooden Fence' },
    plotX: 1210,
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
    hintText: 'Search beside the pumpkin (x ≈ 1510). Buy the Lawn Mower (45 coins) from Pip at x ≈ 2420!',
    seedLocation: { x: 1515, y: 860, landmark: 'Pumpkin Patch' },
    plotX: 1410,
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
      'Squeak! Climb up onto the grassy platform near x ≈ 1280 — a Sunlit Acorn rolled up there!',
    hintText: 'Jump onto the Grass Platform at x ≈ 1280 (W / Up Arrow) to grab the seed, and bring Fertilizer!',
    seedLocation: { x: 1320, y: 650, landmark: 'Grassy Platform' },
    plotX: 1890,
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
    hintText: 'Explore east of the Shop Stall to the Tree Stump at x ≈ 2890.',
    seedLocation: { x: 2890, y: 860, landmark: 'Old Tree Stump' },
    plotX: 2770,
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
      'Thump-thump! Hop onto the high grass platform on the far east side — the Royal Meadow Acorn shines there!',
    hintText: 'Jump onto the east Grass Platform at x ≈ 3040 to collect the final farmland seed.',
    seedLocation: { x: 3090, y: 650, landmark: 'East Platform' },
    plotX: 3340,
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
    hintText: 'Search around the Starfish at x ≈ 765.',
    seedLocation: { x: 765, y: 860, landmark: 'Beach Starfish' },
    plotX: 640,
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
      'Slowly now... look up on the sandy ledge above the tropical plants. A Lagoon Coconut rests there!',
    hintText: 'Jump up onto the Sand Platform at x ≈ 1220.',
    seedLocation: { x: 1260, y: 650, landmark: 'Sand Platform' },
    plotX: 1120,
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
    hintText: 'Search near the Rope Fence (x ≈ 1435). Buy the Leaf Rake & Hand Plough from Pip!',
    seedLocation: { x: 1435, y: 860, landmark: 'Rope Fence' },
    plotX: 1560,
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
      'Squawk! Fly—or jump—across the wooden bridge at x ≈ 2080! A Tidewater Coconut awaits on the planks!',
    hintText: 'Jump onto the Wooden Bridge at x ≈ 2080 to find the Tidewater Coconut.',
    seedLocation: { x: 2120, y: 660, landmark: 'Wooden Bridge' },
    plotX: 1960,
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
      'Explore near the lush tropical plant east of the freshwater pool — an Emerald Coconut hides beneath its fronds!',
    hintText: 'Search around the Tropical Plant at x ≈ 2825. Bring Wood Stakes too!',
    seedLocation: { x: 2825, y: 860, landmark: 'Tropical Plant' },
    plotX: 2920,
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
      'Wheee! Up on the eastern sand ledge above the beach, the Golden Sun Coconut catches the sunbeams!',
    hintText: 'Jump onto the east Sand Platform at x ≈ 3060 to collect the final island seed.',
    seedLocation: { x: 3090, y: 640, landmark: 'East Sand Platform' },
    plotX: 3360,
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
    hintText: 'Search near the Campfire at x ≈ 645.',
    seedLocation: { x: 645, y: 860, landmark: 'Campfire' },
    plotX: 540,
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
    hintText: 'Search by the Red Mushrooms at x ≈ 825.',
    seedLocation: { x: 825, y: 860, landmark: 'Red Mushrooms' },
    plotX: 1160,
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
      'Jump onto the fallen log platform near the old stump! That plot also has dense brambles — use a Mowing Machine!',
    hintText: 'Jump onto the Log Platform at x ≈ 1240. Purchase the Mowing Machine for thorny brambles.',
    seedLocation: { x: 1265, y: 650, landmark: 'Log Platform' },
    plotX: 1470,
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
      'Heh, check behind the mossy rock at x ≈ 1850. You’ll need a Small Tractor to shift rocks at the plot!',
    hintText: 'Search around the Mossy Rock (x ≈ 1850). Buy the Small Tractor (210 coins) from Pip.',
    seedLocation: { x: 1855, y: 860, landmark: 'Mossy Rock' },
    plotX: 1930,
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
    hintText: 'Search by the Lantern at x ≈ 2225.',
    seedLocation: { x: 2225, y: 860, landmark: 'Trail Lantern' },
    plotX: 2880,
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
      'Whooo! Above the eastern wooden bridge sits the Heartwood Samara — the crown jewel of Autumn Forest!',
    hintText: 'Jump onto the east Wooden Bridge at x ≈ 3040 to collect the final maple seed.',
    seedLocation: { x: 3060, y: 645, landmark: 'East Wooden Bridge' },
    plotX: 3370,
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
    hintText: 'Search beside the Campfire at x ≈ 605.',
    seedLocation: { x: 605, y: 860, landmark: 'Mountain Campfire' },
    plotX: 500,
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
      'Whooo! A Frost Pine Cone rests atop the high Stone Bridge overlooking the glacier pool!',
    hintText: 'Jump onto the Stone Bridge at x ≈ 1180.',
    seedLocation: { x: 1200, y: 650, landmark: 'Stone Bridge' },
    plotX: 1120,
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
    hintText: 'Search near the Cave Entrance (x ≈ 1370). Buy the Farm Tractor (300 coins) from Pip.',
    seedLocation: { x: 1370, y: 860, landmark: 'Cave Entrance' },
    plotX: 1510,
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
      'Hop-hop! I left a Snowcap Pine Cone up on the white snow platform near x ≈ 2020!',
    hintText: 'Jump onto the Snow Platform at x ≈ 2020.',
    seedLocation: { x: 2040, y: 650, landmark: 'Snow Platform' },
    plotX: 1940,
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
    hintText: 'Search near the Stone Pillar at x ≈ 2845.',
    seedLocation: { x: 2845, y: 860, landmark: 'Stone Pillar' },
    plotX: 2940,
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
      'Hop up to the highest eastern Snow Platform! The Crown Alpine Cone shines in the crisp mountain air!',
    hintText: 'Jump onto the east Snow Platform at x ≈ 3060.',
    seedLocation: { x: 3085, y: 635, landmark: 'East Snow Platform' },
    plotX: 3380,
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
    hintText: 'Search beside the Wooden Crate at x ≈ 785.',
    seedLocation: { x: 785, y: 860, landmark: 'Caravan Crate' },
    plotX: 650,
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
      'Slow and steady... peek beneath the ancient Stone Arch Ruin at x ≈ 1320 for a Ruin Cactus Seed.',
    hintText: 'Search inside the Stone Arch Ruin at x ≈ 1320.',
    seedLocation: { x: 1325, y: 860, landmark: 'Stone Arch Ruin' },
    plotX: 1140,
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
      'Climb onto the raised sand platform west of the ruins! Sun-baked boulders ahead may call for an Improved Tractor.',
    hintText: 'Jump onto the Sand Platform at x ≈ 1160. Upgrade to the Improved Tractor if boulders block your way.',
    seedLocation: { x: 1185, y: 650, landmark: 'Sand Platform' },
    plotX: 1520,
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
      'Chirp! Hop onto the stone bridge near the Sandstone Pillar — a Mirage Cactus Seed glints in the sun!',
    hintText: 'Jump onto the Stone Bridge at x ≈ 2020.',
    seedLocation: { x: 2045, y: 650, landmark: 'Desert Stone Bridge' },
    plotX: 1940,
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
      'East of the Mirage Spring, a large boulder hides an Oasis Bloom Seed beside its base.',
    hintText: 'Search beside the Large Rock at x ≈ 2865.',
    seedLocation: { x: 2865, y: 860, landmark: 'Desert Boulder' },
    plotX: 2960,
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
      'Whooo! On the high eastern Sand Platform lies the Crown Saguaro Seed. Guard your water wisely!',
    hintText: 'Jump onto the east Sand Platform at x ≈ 3060.',
    seedLocation: { x: 3085, y: 635, landmark: 'East Sand Platform' },
    plotX: 3380,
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
    hintText: 'Search around the Glowing Mushroom at x ≈ 785.',
    seedLocation: { x: 785, y: 860, landmark: 'Glowing Mushroom' },
    plotX: 640,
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
    hintText: 'Search inside the Stone Arch Ruin at x ≈ 1300.',
    seedLocation: { x: 1305, y: 860, landmark: 'Enchanted Stone Arch' },
    plotX: 1120,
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
      'Climb onto the western Stone Bridge above the Moonwell — a Starlight Seed rests on the mossy parapet!',
    hintText: 'Jump onto the west Stone Bridge at x ≈ 1180.',
    seedLocation: { x: 1205, y: 650, landmark: 'West Stone Bridge' },
    plotX: 1520,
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
      'Look upon the elevated Log Platform above the mossy stones — a Lumen Seed awaits your satchel!',
    hintText: 'Jump onto the Log Platform at x ≈ 2020.',
    seedLocation: { x: 2045, y: 650, landmark: 'Spirit Log Platform' },
    plotX: 1940,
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
    hintText: 'Search beside the eastern Glowing Mushroom at x ≈ 2825.',
    seedLocation: { x: 2825, y: 860, landmark: 'Twilight Mushroom' },
    plotX: 3020,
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
      'Hop! The final Heartseed of Sprouty gleams atop the highest eastern Stone Bridge!',
    hintText: 'Jump onto the east Stone Bridge at x ≈ 3120 to collect the final seed of the game!',
    seedLocation: { x: 3145, y: 635, landmark: 'East Stone Bridge' },
    plotX: 3400,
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
