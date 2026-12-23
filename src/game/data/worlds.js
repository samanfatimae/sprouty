export const WORLDS = [
  {
    id: 'farmland',
    order: 1,
    name: 'Sunny Farmland',
    subtitle: 'Rolling green pastures, wooden fences, and cozy farmsteads.',
    description:
      'Learn the ropes of seed discovery and tree care among friendly farm folks and gentle meadows.',
    envFolder: 'Farmland',
    envPrefix: 'Farmland',
    treeSpecies: 'Oak',
    themeColor: '#6ea848',
    skyTint: '#8cc8ef',
    musicKey: 'farmland',
    completionBonus: 80,
    npcs: [
      {
        id: 'farmer',
        name: 'Barnaby the Farmer',
        role: 'Farmstead Caretaker',
        spriteKey: 'npc_farmer',
        portrait: './assets/characters/NPCs/Farmer.svg',
        x: 420,
        greeting:
          "Howdy, Sprouty! Welcome to Sunny Farmland. Folks say six heirloom oak seeds are tucked around these pastures. Let's bring the orchard back to life!"
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Soil & Seed Specialist',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 1640,
        greeting:
          'Healthy soil is the secret to happy saplings! Remember to check the pond for fresh water and visit the shop stall if grass gets too thick for your hands.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Tools & Supplies',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2420,
        opensShop: true,
        greeting:
          'Step right up! I keep mowers, fertilizer, and sturdy tools stocked for hardworking explorers like you!'
      }
    ],
    animals: [
      {
        id: 'bird',
        name: 'Pippin the Bluebird',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 980,
        behavior: 'hop',
        greeting: 'Chirp-chirp! From up in the sky I spot shiny seeds hidden behind bushes and pumpkins!'
      },
      {
        id: 'squirrel',
        name: 'Nutkin the Squirrel',
        spriteKey: 'animal_squirrel',
        portrait: './assets/characters/Animal_Characters/Squirrel.svg',
        x: 1960,
        behavior: 'scurry',
        greeting: 'Squeak! Acorns are my favorite! Have you checked near the old tree stump and wooden fences?'
      },
      {
        id: 'rabbit',
        name: 'Clover the Rabbit',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 3060,
        behavior: 'bounce',
        greeting: 'Thump-thump! I hopped all the way up the grassy platforms earlier and saw something sparkling!'
      }
    ],
    props: [
      { key: 'obj_barn', x: 260, y: 884, scale: 1.05 },
      { key: 'obj_windmill', x: 640, y: 884, scale: 1.0 },
      { key: 'obj_hay_bale', x: 520, y: 884, scale: 0.9 },
      { key: 'obj_wheelbarrow', x: 800, y: 884, scale: 0.95 },
      { key: 'obj_wooden_fence', x: 1120, y: 884, scale: 1.0 },
      { key: 'obj_bush', x: 1320, y: 884, scale: 0.95 },
      { key: 'obj_pumpkin', x: 1500, y: 884, scale: 0.9 },
      { key: 'obj_signpost', x: 1790, y: 884, scale: 0.9 },
      { key: 'obj_shop_stall', x: 2420, y: 884, scale: 1.1 },
      { key: 'obj_wooden_crate', x: 2620, y: 884, scale: 0.95 },
      { key: 'obj_tree_stump', x: 2880, y: 884, scale: 1.0 },
      { key: 'obj_wooden_fence', x: 3250, y: 884, scale: 1.0 },
      { key: 'obj_flower_patch', x: 700, y: 884, scale: 0.9 },
      { key: 'obj_flower_patch', x: 2140, y: 884, scale: 0.9 }
    ],
    platforms: [
      { key: 'obj_grass_platform', x: 1280, y: 710, width: 320 },
      { key: 'obj_wooden_bridge', x: 2040, y: 730, width: 320 },
      { key: 'obj_grass_platform', x: 3040, y: 710, width: 320 }
    ],
    waterSources: [
      { id: 'pond_1', x: 1030, label: 'Farm Duck Pond', key: 'obj_pond' },
      { id: 'pond_2', x: 2740, label: 'Meadow Brook', key: 'obj_pond' }
    ],
    collectibles: [
      { id: 'fm_w1', type: 'water', amount: 2, x: 960, y: 840 },
      { id: 'fm_c1', type: 'coin', amount: 15, x: 1280, y: 635 },
      { id: 'fm_f1', type: 'fertilizer', amount: 2, x: 1850, y: 845 },
      { id: 'fm_c2', type: 'coin', amount: 20, x: 2040, y: 655 },
      { id: 'fm_f2', type: 'fertilizer', amount: 2, x: 2630, y: 840 },
      { id: 'fm_w2', type: 'water', amount: 2, x: 2800, y: 840 },
      { id: 'fm_c3', type: 'coin', amount: 25, x: 3040, y: 635 }
    ]
  },
  {
    id: 'island',
    order: 2,
    name: 'Tropical Island',
    subtitle: 'Sunlit beaches, swaying palms, and crystal lagoon springs.',
    description:
      'Explore sandy coves, gather fresh lagoon water, and clear coastal brush to raise six island palms.',
    envFolder: 'Island',
    envPrefix: 'Island',
    treeSpecies: 'Palm',
    themeColor: '#2ea8a0',
    skyTint: '#6bd1f2',
    musicKey: 'island',
    completionBonus: 110,
    npcs: [
      {
        id: 'fisherman',
        name: 'Captain Coral',
        role: 'Island Angler',
        spriteKey: 'npc_fisherman',
        portrait: './assets/characters/NPCs/Fisherman.svg',
        x: 380,
        greeting:
          'Ahoy, Sprouty! The salt breeze is gentle today, but tropical seeds drift into sneaky corners along the shore. Keep your eyes peeled!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Coastal Cartographer',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 1700,
        greeting:
          'Sandy soil crusts over quickly in the sun! A Hand Plough or Rake from the shop makes coastal gardening a breeze.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Island Outpost',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2480,
        opensShop: true,
        greeting:
          'Welcome to my beach stand! Need a Rake, Hand Plough, or Water Tank for the tropical sun?'
      }
    ],
    animals: [
      {
        id: 'turtle',
        name: 'Shelly the Sea Turtle',
        spriteKey: 'animal_turtle',
        portrait: './assets/characters/Animal_Characters/Turtle.svg',
        x: 920,
        behavior: 'steady',
        greeting: 'Slow and steady finds every shell... and every palm seed buried near the starfish!'
      },
      {
        id: 'bird',
        name: 'Sunny the Gull',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 2050,
        behavior: 'hop',
        greeting: 'Squawk! Look beyond the rope fence and under the beach umbrella!'
      },
      {
        id: 'rabbit',
        name: 'Pebble the Beach Hopper',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 3120,
        behavior: 'bounce',
        greeting: 'Wheee! The wooden bridges over the cove hold extra treasures!'
      }
    ],
    props: [
      { key: 'obj_beach_umbrella', x: 520, y: 884, scale: 1.05 },
      { key: 'obj_starfish', x: 760, y: 884, scale: 1.0 },
      { key: 'obj_tropical_plant', x: 1180, y: 884, scale: 1.0 },
      { key: 'obj_rope_fence', x: 1420, y: 884, scale: 1.0 },
      { key: 'obj_rock_small', x: 1890, y: 884, scale: 1.0 },
      { key: 'obj_reeds', x: 2220, y: 884, scale: 1.0 },
      { key: 'obj_shop_stall', x: 2480, y: 884, scale: 1.1 },
      { key: 'obj_tropical_plant', x: 2820, y: 884, scale: 1.05 },
      { key: 'obj_starfish', x: 3280, y: 884, scale: 1.0 }
    ],
    platforms: [
      { key: 'obj_sand_platform', x: 1220, y: 710, width: 320 },
      { key: 'obj_wooden_bridge', x: 2080, y: 720, width: 340 },
      { key: 'obj_sand_platform', x: 3060, y: 700, width: 320 }
    ],
    waterSources: [
      { id: 'lagoon_1', x: 1020, label: 'Lagoon Spring', key: 'obj_pond' },
      { id: 'lagoon_2', x: 2680, label: 'Coral Freshwater Pool', key: 'obj_pond' }
    ],
    collectibles: [
      { id: 'is_w1', type: 'water', amount: 2, x: 980, y: 840 },
      { id: 'is_c1', type: 'coin', amount: 20, x: 1220, y: 635 },
      { id: 'is_f1', type: 'fertilizer', amount: 2, x: 1580, y: 845 },
      { id: 'is_c2', type: 'coin', amount: 25, x: 2080, y: 645 },
      { id: 'is_wd1', type: 'wood', amount: 2, x: 2280, y: 845 },
      { id: 'is_f2', type: 'fertilizer', amount: 2, x: 2920, y: 845 },
      { id: 'is_c3', type: 'coin', amount: 30, x: 3060, y: 625 }
    ]
  },
  {
    id: 'autumn_forest',
    order: 3,
    name: 'Autumn Forest',
    subtitle: 'Crisp amber leaves, woodland trails, and mossy clearings.',
    description:
      'Sweep aside fallen leaves, gather woodland compost and timber, and restore six golden maple trees.',
    envFolder: 'Autumn_Forest',
    envPrefix: 'Autumn_Forest',
    treeSpecies: 'Maple',
    themeColor: '#d97a32',
    skyTint: '#f2b872',
    musicKey: 'autumn',
    completionBonus: 140,
    npcs: [
      {
        id: 'forest_keeper',
        name: 'Rowan the Forest Keeper',
        role: 'Woodland Guardian',
        spriteKey: 'npc_forest_keeper',
        portrait: './assets/characters/NPCs/Forest_Keeper.svg',
        x: 410,
        greeting:
          'Greetings, Sprouty! Autumn winds scattered our maple seeds beneath thick leaf drifts and mossy stones. Take your time exploring the trails.'
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Compost & Leaf Care',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 1620,
        greeting:
          'Fallen leaves make wonderful mulch once raked aside! And some tall maples will need wood stakes and fertilizer to thrive.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Woodland Depot',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2460,
        opensShop: true,
        greeting:
          'Crisp weather calls for sharp tools! Check out the Mowing Machine, Woodsman Axe, and Small Tractor!'
      }
    ],
    animals: [
      {
        id: 'squirrel',
        name: 'Nutkin the Squirrel',
        spriteKey: 'animal_squirrel',
        portrait: './assets/characters/Animal_Characters/Squirrel.svg',
        x: 880,
        behavior: 'scurry',
        greeting: 'Chitter! I hid an extra maple seed near the red mushrooms — or was it by the campfire?'
      },
      {
        id: 'fox',
        name: 'Rusty the Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 2020,
        behavior: 'prowl',
        greeting: 'Heh, keen eyes spot what others pass by. Sniff around the mossy boulders and log platforms!'
      },
      {
        id: 'owl',
        name: 'Hoot the Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 3090,
        behavior: 'perch',
        greeting: 'Whooo-whooo! From my perch I saw a glowing maple seed nestled past the lantern!'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 250, y: 884, scale: 1.05 },
      { key: 'obj_campfire', x: 640, y: 884, scale: 1.0 },
      { key: 'obj_mushroom_red', x: 820, y: 884, scale: 0.95 },
      { key: 'obj_fallen_leaves', x: 1120, y: 884, scale: 1.1 },
      { key: 'obj_tree_stump', x: 1380, y: 884, scale: 1.0 },
      { key: 'obj_rock_mossy', x: 1850, y: 884, scale: 1.0 },
      { key: 'obj_lantern', x: 2220, y: 884, scale: 1.0 },
      { key: 'obj_shop_stall', x: 2460, y: 884, scale: 1.1 },
      { key: 'obj_fallen_leaves', x: 2820, y: 884, scale: 1.1 },
      { key: 'obj_mushroom_red', x: 3280, y: 884, scale: 1.0 }
    ],
    platforms: [
      { key: 'obj_log_platform', x: 1240, y: 710, width: 300 },
      { key: 'obj_log_platform', x: 2040, y: 720, width: 300 },
      { key: 'obj_wooden_bridge', x: 3040, y: 705, width: 330 }
    ],
    waterSources: [
      { id: 'creek_1', x: 1000, label: 'Amber Creek', key: 'obj_pond' },
      { id: 'creek_2', x: 2660, label: 'Woodland Spring', key: 'obj_pond' }
    ],
    collectibles: [
      { id: 'af_f1', type: 'fertilizer', amount: 2, x: 760, y: 845 },
      { id: 'af_c1', type: 'coin', amount: 25, x: 1240, y: 635 },
      { id: 'af_wd1', type: 'wood', amount: 2, x: 1440, y: 845 },
      { id: 'af_w1', type: 'water', amount: 2, x: 1880, y: 845 },
      { id: 'af_c2', type: 'coin', amount: 30, x: 2040, y: 645 },
      { id: 'af_f2', type: 'fertilizer', amount: 2, x: 2740, y: 845 },
      { id: 'af_wd2', type: 'wood', amount: 2, x: 3040, y: 630 }
    ]
  },
  {
    id: 'mountain_valley',
    order: 4,
    name: 'Mountain Valley',
    subtitle: 'Crisp alpine slopes, boulder trails, and snow-dusted pines.',
    description:
      'Use upgraded tractors and tools to clear rocky terrain, reinforce stone beds, and grow hardy alpine pines.',
    envFolder: 'Mountain_Valley',
    envPrefix: 'Mountain_Valley',
    treeSpecies: 'Pine',
    themeColor: '#5a87b8',
    skyTint: '#a6cde8',
    musicKey: 'mountain',
    completionBonus: 180,
    npcs: [
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Alpine Mountaineer',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 400,
        greeting:
          'Welcome to Mountain Valley! The air is crisp and rocky ridges guard the best pine plots. A tractor and stone borders will help a ton up here!'
      },
      {
        id: 'farmer',
        name: 'Barnaby the Farmer',
        role: 'Highland Builder',
        spriteKey: 'npc_farmer',
        portrait: './assets/characters/NPCs/Farmer.svg',
        x: 1650,
        greeting:
          'Tough mountain gravel needs serious machinery! Make sure you grab a Small Tractor or Farm Tractor from Pip before tackling boulders.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Highland Outfitter',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2440,
        opensShop: true,
        greeting:
          'Brrr! Warm up with heavy-duty Farm Tractors, Master Tool Kits, and border stones!'
      }
    ],
    animals: [
      {
        id: 'owl',
        name: 'Hoot the Alpine Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 920,
        behavior: 'perch',
        greeting: 'Whooo! Look by the cave entrance and stone bridges for pine cones tucked out of the wind!'
      },
      {
        id: 'rabbit',
        name: 'Snowdrop the Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 2040,
        behavior: 'bounce',
        greeting: 'Hop-hop! Up on the snow platforms I spotted glittering coins and pinecones!'
      },
      {
        id: 'fox',
        name: 'Silver the Mountain Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 3120,
        behavior: 'prowl',
        greeting: 'The cold wind hides seeds near the warm campfire and old stone pillars.'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 240, y: 884, scale: 1.05 },
      { key: 'obj_campfire', x: 600, y: 884, scale: 1.0 },
      { key: 'obj_rock_large', x: 850, y: 884, scale: 1.0 },
      { key: 'obj_cave_entrance', x: 1360, y: 884, scale: 1.0 },
      { key: 'obj_pine_tree_snow', x: 1840, y: 884, scale: 1.0 },
      { key: 'obj_rock_small', x: 2180, y: 884, scale: 1.0 },
      { key: 'obj_shop_stall', x: 2440, y: 884, scale: 1.1 },
      { key: 'obj_stone_pillar', x: 2840, y: 884, scale: 0.95 },
      { key: 'obj_rock_large', x: 3280, y: 884, scale: 1.0 }
    ],
    platforms: [
      { key: 'obj_stone_bridge', x: 1180, y: 710, width: 340 },
      { key: 'obj_snow_platform', x: 2020, y: 710, width: 320 },
      { key: 'obj_snow_platform', x: 3060, y: 695, width: 320 }
    ],
    waterSources: [
      { id: 'glacier_1', x: 1020, label: 'Glacier Melt Pool', key: 'obj_pond' },
      { id: 'glacier_2', x: 2660, label: 'Alpine Hot Spring', key: 'obj_pond' }
    ],
    collectibles: [
      { id: 'mv_st1', type: 'stone', amount: 2, x: 780, y: 845 },
      { id: 'mv_c1', type: 'coin', amount: 30, x: 1180, y: 635 },
      { id: 'mv_f1', type: 'fertilizer', amount: 2, x: 1520, y: 845 },
      { id: 'mv_st2', type: 'stone', amount: 2, x: 2020, y: 635 },
      { id: 'mv_wd1', type: 'wood', amount: 2, x: 2240, y: 845 },
      { id: 'mv_w1', type: 'water', amount: 2, x: 2740, y: 845 },
      { id: 'mv_c2', type: 'coin', amount: 35, x: 3060, y: 620 }
    ]
  },
  {
    id: 'desert_oasis',
    order: 5,
    name: 'Desert Oasis',
    subtitle: 'Golden sand dunes, ancient stone ruins, and hidden oasis springs.',
    description:
      'Conserve precious oasis water, break sun-baked hardpan, and nurture resilient giant desert cacti.',
    envFolder: 'Desert_Oasis',
    envPrefix: 'Desert_Oasis',
    treeSpecies: 'Cactus',
    themeColor: '#d9a441',
    skyTint: '#f5cf86',
    musicKey: 'desert',
    completionBonus: 220,
    npcs: [
      {
        id: 'mysterious_guide',
        name: 'Zara the Dune Guide',
        role: 'Oasis Keeper',
        spriteKey: 'npc_mysterious_guide',
        portrait: './assets/characters/NPCs/Mysterious_Guide.svg',
        x: 410,
        greeting:
          'Peace, traveler Sprouty. Water is rare across these golden dunes, so seek hidden oasis pools and fill your Water Tank wisely!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Ruin Archaeologist',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 1640,
        greeting:
          'Ancient arches and crates mark old caravan routes. Many cactus seeds still rest in their shade!'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Caravan Bazaar',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2450,
        opensShop: true,
        greeting:
          'Beat the heat! Stock up on Water Flasks, Improved Tractors, and Sprout Surge boosts!'
      }
    ],
    animals: [
      {
        id: 'turtle',
        name: 'Dune the Tortoise',
        spriteKey: 'animal_turtle',
        portrait: './assets/characters/Animal_Characters/Turtle.svg',
        x: 920,
        behavior: 'steady',
        greeting: 'Hmm... beneath the stone arch ruin, desert seeds sleep waiting for a gentle hand.'
      },
      {
        id: 'bird',
        name: 'Pippin the Sunbird',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 2040,
        behavior: 'hop',
        greeting: 'Chirp! Check behind the wooden crates and tall sandstone pillars!'
      },
      {
        id: 'owl',
        name: 'Hoot the Desert Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 3120,
        behavior: 'perch',
        greeting: 'Whooo! Even in dry sand, an oasis awaits near the far canyon.'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 560, y: 884, scale: 1.0 },
      { key: 'obj_wooden_crate', x: 780, y: 884, scale: 1.0 },
      { key: 'obj_stone_arch_ruin', x: 1320, y: 884, scale: 1.0 },
      { key: 'obj_cactus', x: 1840, y: 884, scale: 1.0 },
      { key: 'obj_stone_pillar', x: 2180, y: 884, scale: 1.0 },
      { key: 'obj_shop_stall', x: 2450, y: 884, scale: 1.1 },
      { key: 'obj_rock_large', x: 2860, y: 884, scale: 1.0 },
      { key: 'obj_cactus', x: 3280, y: 884, scale: 1.05 }
    ],
    platforms: [
      { key: 'obj_sand_platform', x: 1160, y: 710, width: 320 },
      { key: 'obj_stone_bridge', x: 2020, y: 710, width: 340 },
      { key: 'obj_sand_platform', x: 3060, y: 695, width: 320 }
    ],
    waterSources: [
      { id: 'oasis_1', x: 1020, label: 'Emerald Oasis', key: 'obj_pond' },
      { id: 'oasis_2', x: 2700, label: 'Hidden Mirage Spring', key: 'obj_pond' }
    ],
    collectibles: [
      { id: 'do_w1', type: 'water', amount: 2, x: 960, y: 845 },
      { id: 'do_c1', type: 'coin', amount: 35, x: 1160, y: 635 },
      { id: 'do_f1', type: 'fertilizer', amount: 2, x: 1520, y: 845 },
      { id: 'do_st1', type: 'stone', amount: 2, x: 2020, y: 635 },
      { id: 'do_w2', type: 'water', amount: 2, x: 2660, y: 845 },
      { id: 'do_f2', type: 'fertilizer', amount: 2, x: 2920, y: 845 },
      { id: 'do_c2', type: 'coin', amount: 40, x: 3060, y: 620 }
    ]
  },
  {
    id: 'enchanted_forest',
    order: 6,
    name: 'Enchanted Forest',
    subtitle: 'Glowing moonlit flora, ancient arches, and luminous magic trees.',
    description:
      'Use every skill and tool you have mastered to awaken six radiant Magic Trees and restore the heart of Sprouty’s world.',
    envFolder: 'Enchanted_Forest',
    envPrefix: 'Enchanted_Forest',
    treeSpecies: 'Magic',
    themeColor: '#3a9aa0',
    skyTint: '#2a7a8c',
    musicKey: 'enchanted',
    completionBonus: 350,
    npcs: [
      {
        id: 'fairy',
        name: 'Luma the Forest Fairy',
        role: 'Guardian of Light',
        spriteKey: 'npc_fairy',
        portrait: './assets/characters/NPCs/Fairy.svg',
        x: 390,
        greeting:
          'Welcome at last, Sprouty! This twilight grove waits for six Magic Trees to rekindle its glow. Follow the lanterns and listen to the woodland spirits!'
      },
      {
        id: 'forest_keeper',
        name: 'Rowan the Forest Keeper',
        role: 'Elder Caretaker',
        spriteKey: 'npc_forest_keeper',
        portrait: './assets/characters/NPCs/Forest_Keeper.svg',
        x: 1640,
        greeting:
          'Ancient roots run deep here. You will need your finest tractors, rakes, water, fertilizer, wood, and stone to awaken the final trees!'
      },
      {
        id: 'the_shadow',
        name: 'Umbra the Whisper',
        role: 'Riddle Spirit',
        spriteKey: 'npc_the_shadow',
        portrait: './assets/characters/NPCs/The_Shadow.svg',
        x: 2940,
        greeting:
          'Do not fear the twilight, little gardener. Even shadows protect seeds that are waiting to shine...'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Starlight Emporium',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2440,
        opensShop: true,
        greeting:
          'Final expedition gear right here! Grab the Improved Tractor, Master Tool Kit, and all supplies you need!'
      }
    ],
    animals: [
      {
        id: 'owl',
        name: 'Hoot the Star Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 920,
        behavior: 'perch',
        greeting: 'Whooo-whooo! Look beside the glowing mushrooms and stone ruins!'
      },
      {
        id: 'fox',
        name: 'Lumen the Spirit Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 2040,
        behavior: 'prowl',
        greeting: 'The moonwell sparkles brightest when every magic seed takes root!'
      },
      {
        id: 'rabbit',
        name: 'Wisp the Moon Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 3260,
        behavior: 'bounce',
        greeting: 'Hop! Check the highest platforms — the final Magic Seed awaits above!'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 540, y: 884, scale: 1.05 },
      { key: 'obj_mushroom_glow', x: 780, y: 884, scale: 1.0 },
      { key: 'obj_stone_arch_ruin', x: 1300, y: 884, scale: 1.0 },
      { key: 'obj_glow_plant', x: 1820, y: 884, scale: 1.0 },
      { key: 'obj_rock_mossy', x: 2180, y: 884, scale: 1.0 },
      { key: 'obj_shop_stall', x: 2440, y: 884, scale: 1.1 },
      { key: 'obj_mushroom_glow', x: 2820, y: 884, scale: 1.05 },
      { key: 'obj_glow_plant', x: 3340, y: 884, scale: 1.0 }
    ],
    platforms: [
      { key: 'obj_stone_bridge', x: 1180, y: 710, width: 340 },
      { key: 'obj_log_platform', x: 2020, y: 710, width: 320 },
      { key: 'obj_stone_bridge', x: 3120, y: 695, width: 340 }
    ],
    waterSources: [
      { id: 'moonwell_1', x: 1020, label: 'Moonwell Spring', key: 'obj_pond' },
      { id: 'moonwell_2', x: 2680, label: 'Starlight Pool', key: 'obj_pond' }
    ],
    collectibles: [
      { id: 'ef_w1', type: 'water', amount: 3, x: 980, y: 845 },
      { id: 'ef_c1', type: 'coin', amount: 40, x: 1180, y: 635 },
      { id: 'ef_f1', type: 'fertilizer', amount: 3, x: 1480, y: 845 },
      { id: 'ef_wd1', type: 'wood', amount: 2, x: 2020, y: 635 },
      { id: 'ef_st1', type: 'stone', amount: 2, x: 2240, y: 845 },
      { id: 'ef_pu1', type: 'power_up', amount: 1, x: 2740, y: 845 },
      { id: 'ef_c2', type: 'coin', amount: 50, x: 3120, y: 620 }
    ]
  }
];

export function getWorldById(worldId) {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}
