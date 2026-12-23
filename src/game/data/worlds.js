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
        x: 432,
        y: 1934,
        greeting:
          "Howdy, Sprouty! Welcome to Sunny Farmland. Folks say six heirloom oak seeds are tucked around these pastures. Let's bring the orchard back to life!"
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Soil & Seed Specialist',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 2580,
        y: 1464,
        greeting:
          'Healthy soil is the secret to happy saplings! Remember to check the pond for fresh water and visit the shop stall if grass gets too thick for your hands.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Tools & Supplies',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3565,
        y: 1937,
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
        x: 1445,
        y: 2004,
        behavior: 'hop',
        greeting: 'Chirp-chirp! From up in the sky I spot shiny seeds hidden behind bushes and pumpkins!'
      },
      {
        id: 'squirrel',
        name: 'Nutkin the Squirrel',
        spriteKey: 'animal_squirrel',
        portrait: './assets/characters/Animal_Characters/Squirrel.svg',
        x: 2691,
        y: 1986,
        behavior: 'scurry',
        greeting: 'Squeak! Acorns are my favorite! Have you checked near the old tree stump and wooden fences?'
      },
      {
        id: 'rabbit',
        name: 'Clover the Rabbit',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 4860,
        y: 645,
        behavior: 'bounce',
        greeting: 'Thump-thump! I hopped all the way up the grassy terraces earlier and saw something sparkling!'
      }
    ],
    props: [
      { key: 'obj_barn', x: 503, y: 816, scale: 1.05 },
      { key: 'obj_windmill', x: 1358, y: 2550, scale: 1 },
      { key: 'obj_hay_bale', x: 1005, y: 812, scale: 0.9 },
      { key: 'obj_wheelbarrow', x: 899, y: 1418, scale: 0.95 },
      { key: 'obj_wooden_fence', x: 1454, y: 1301, scale: 1 },
      { key: 'obj_bush', x: 1808, y: 1794, scale: 0.95 },
      { key: 'obj_pumpkin', x: 2021, y: 1058, scale: 0.9 },
      { key: 'obj_signpost', x: 2658, y: 849, scale: 0.9 },
      { key: 'obj_shop_stall', x: 3585, y: 1889, scale: 1.1 },
      { key: 'obj_wooden_crate', x: 3678, y: 648, scale: 0.95 },
      { key: 'obj_tree_stump', x: 4394, y: 2174, scale: 1 },
      { key: 'obj_wooden_fence', x: 5057, y: 1139, scale: 1 },
      { key: 'obj_flower_patch', x: 1097, y: 1973, scale: 0.9 },
      { key: 'obj_flower_patch', x: 3557, y: 1175, scale: 0.9 }
    ],
    landforms: [
      { type: 'terrace', x: 1952, y: 2291 },
      { type: 'bridge', material: 'wood', x: 3060, y: 1281 },
      { type: 'terrace', x: 4325, y: 657 },
      { type: 'hill', x: 2054, y: 2310, w: 394, h: 282, drop: 81 },
      { type: 'hill', x: 662, y: 2329, w: 217, h: 237, drop: 100 },
      { type: 'valley', x: 4255, y: 2116, w: 426, h: 182, drop: 94 },
      { type: 'hill', x: 3606, y: 633, w: 286, h: 217, drop: 115 }
    ],
    waterSources: [
      { id: 'pond_1', x: 1544, y: 831, label: 'Farm Duck Pond' },
      { id: 'pond_2', x: 3926, y: 2640, label: 'Meadow Brook' }
    ],
    collectibles: [
      { id: 'fm_w1', type: 'water', amount: 2, x: 1815, y: 605 },
      { id: 'fm_c1', type: 'coin', amount: 15, x: 1867, y: 2251 },
      { id: 'fm_f1', type: 'fertilizer', amount: 2, x: 2556, y: 506 },
      { id: 'fm_c2', type: 'coin', amount: 20, x: 3015, y: 1271 },
      { id: 'fm_f2', type: 'fertilizer', amount: 2, x: 3935, y: 1400 },
      { id: 'fm_w2', type: 'water', amount: 2, x: 4617, y: 2591 },
      { id: 'fm_c3', type: 'coin', amount: 25, x: 4240, y: 617 }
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
        x: 797,
        y: 1553,
        greeting:
          'Ahoy, Sprouty! The salt breeze is gentle today, but tropical seeds drift into sneaky corners along the shore. Keep your eyes peeled!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Coastal Cartographer',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 2783,
        y: 1043,
        greeting:
          'Sandy soil crusts over quickly in the sun! A Hand Plough or Rake from the shop makes coastal gardening a breeze.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Island Outpost',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3627,
        y: 1895,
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
        x: 1323,
        y: 2031,
        behavior: 'steady',
        greeting: 'Slow and steady finds every shell... and every palm seed buried near the starfish!'
      },
      {
        id: 'bird',
        name: 'Sunny the Gull',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 3462,
        y: 813,
        behavior: 'hop',
        greeting: 'Squawk! Look beyond the rope fence and under the beach umbrella!'
      },
      {
        id: 'rabbit',
        name: 'Pebble the Beach Hopper',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 4319,
        y: 2547,
        behavior: 'bounce',
        greeting: 'Wheee! The wooden bridge and sandy terraces hold extra treasures!'
      }
    ],
    props: [
      { key: 'obj_beach_umbrella', x: 1113, y: 2624, scale: 1.05 },
      { key: 'obj_starfish', x: 783, y: 2082, scale: 1 },
      { key: 'obj_tropical_plant', x: 1373, y: 521, scale: 1 },
      { key: 'obj_rope_fence', x: 2186, y: 1608, scale: 1 },
      { key: 'obj_rock_small', x: 2756, y: 1824, scale: 1 },
      { key: 'obj_reeds', x: 3680, y: 1149, scale: 1 },
      { key: 'obj_shop_stall', x: 3647, y: 1847, scale: 1.1 },
      { key: 'obj_tropical_plant', x: 3812, y: 743, scale: 1.05 },
      { key: 'obj_starfish', x: 4910, y: 2598, scale: 1 }
    ],
    landforms: [
      { type: 'terrace', x: 1905, y: 579 },
      { type: 'bridge', material: 'wood', x: 3120, y: 1299 },
      { type: 'terrace', x: 4661, y: 702 },
      { type: 'hill', x: 4541, y: 713, w: 391, h: 303, drop: 113 },
      { type: 'valley', x: 1907, y: 2223, w: 428, h: 250, drop: 96 },
      { type: 'hill', x: 616, y: 1095, w: 287, h: 195, drop: 80 },
      { type: 'valley', x: 4463, y: 2524, w: 277, h: 186, drop: 98 },
      { type: 'hill', x: 736, y: 2109, w: 399, h: 221, drop: 91 },
      { type: 'valley', x: 2546, y: 628, w: 286, h: 193, drop: 96 }
    ],
    waterSources: [
      { id: 'lagoon_1', x: 1716, y: 2286, label: 'Lagoon Spring' },
      { id: 'lagoon_2', x: 3725, y: 2537, label: 'Coral Freshwater Pool' }
    ],
    collectibles: [
      { id: 'is_w1', type: 'water', amount: 2, x: 1197, y: 956 },
      { id: 'is_c1', type: 'coin', amount: 20, x: 1820, y: 539 },
      { id: 'is_f1', type: 'fertilizer', amount: 2, x: 2198, y: 2586 },
      { id: 'is_c2', type: 'coin', amount: 25, x: 3075, y: 1289 },
      { id: 'is_wd1', type: 'wood', amount: 2, x: 3396, y: 2123 },
      { id: 'is_f2', type: 'fertilizer', amount: 2, x: 4208, y: 2013 },
      { id: 'is_c3', type: 'coin', amount: 30, x: 4576, y: 662 }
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
        x: 855,
        y: 1977,
        greeting:
          'Greetings, Sprouty! Autumn winds scattered our maple seeds beneath thick leaf drifts and mossy stones. Take your time exploring the trails.'
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Compost & Leaf Care',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 2517,
        y: 1053,
        greeting:
          'Fallen leaves make wonderful mulch once raked aside! And some tall maples will need wood stakes and fertilizer to thrive.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Woodland Depot',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3684,
        y: 1928,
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
        x: 1595,
        y: 2553,
        behavior: 'scurry',
        greeting: 'Chitter! I hid an extra maple seed near the red mushrooms — or was it by the campfire?'
      },
      {
        id: 'fox',
        name: 'Rusty the Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 2832,
        y: 2199,
        behavior: 'prowl',
        greeting: 'Heh, keen eyes spot what others pass by. Sniff around the mossy boulders and fallen logs!'
      },
      {
        id: 'owl',
        name: 'Hoot the Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 5036,
        y: 1362,
        behavior: 'perch',
        greeting: 'Whooo-whooo! From my perch I saw a glowing maple seed nestled past the lantern!'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 462, y: 2321, scale: 1.05 },
      { key: 'obj_campfire', x: 957, y: 1535, scale: 1 },
      { key: 'obj_mushroom_red', x: 1590, y: 1955, scale: 0.95 },
      { key: 'obj_fallen_leaves', x: 1532, y: 1245, scale: 1.1 },
      { key: 'obj_tree_stump', x: 2111, y: 1092, scale: 1 },
      { key: 'obj_rock_mossy', x: 2439, y: 632, scale: 1 },
      { key: 'obj_lantern', x: 3728, y: 1199, scale: 1 },
      { key: 'obj_shop_stall', x: 3704, y: 1880, scale: 1.1 },
      { key: 'obj_fallen_leaves', x: 4181, y: 2387, scale: 1.1 },
      { key: 'obj_mushroom_red', x: 5009, y: 762, scale: 1 },
      { key: 'obj_log_platform', x: 2264, y: 1616, scale: 1 },
      { key: 'obj_log_platform', x: 3104, y: 518, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'wood', x: 4560, y: 1769 },
      { type: 'valley', x: 1398, y: 2435, w: 428, h: 246, drop: 100 },
      { type: 'hill', x: 3024, y: 1684, w: 258, h: 180, drop: 113 },
      { type: 'valley', x: 759, y: 877, w: 408, h: 201, drop: 86 },
      { type: 'valley', x: 3392, y: 2422, w: 422, h: 275, drop: 93 },
      { type: 'valley', x: 3703, y: 625, w: 225, h: 203, drop: 82 },
      { type: 'hill', x: 1564, y: 682, w: 253, h: 214, drop: 100 },
      { type: 'valley', x: 2264, y: 2090, w: 293, h: 217, drop: 80 }
    ],
    waterSources: [
      { id: 'creek_1', x: 1190, y: 2448, label: 'Amber Creek' },
      { id: 'creek_2', x: 3575, y: 2475, label: 'Woodland Spring' }
    ],
    collectibles: [
      { id: 'af_f1', type: 'fertilizer', amount: 2, x: 1160, y: 587 },
      { id: 'af_c1', type: 'coin', amount: 25, x: 2204, y: 1676 },
      { id: 'af_wd1', type: 'wood', amount: 2, x: 2111, y: 2144 },
      { id: 'af_w1', type: 'water', amount: 2, x: 3075, y: 1070 },
      { id: 'af_c2', type: 'coin', amount: 30, x: 3044, y: 578 },
      { id: 'af_f2', type: 'fertilizer', amount: 2, x: 4200, y: 1127 },
      { id: 'af_wd2', type: 'wood', amount: 2, x: 4515, y: 1759 }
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
        x: 863,
        y: 1977,
        greeting:
          'Welcome to Mountain Valley! The air is crisp and rocky ridges guard the best pine plots. A tractor and stone borders will help a ton up here!'
      },
      {
        id: 'farmer',
        name: 'Barnaby the Farmer',
        role: 'Highland Builder',
        spriteKey: 'npc_farmer',
        portrait: './assets/characters/NPCs/Farmer.svg',
        x: 2543,
        y: 1053,
        greeting:
          'Tough mountain gravel needs serious machinery! Make sure you grab a Small Tractor or Farm Tractor from Pip before tackling boulders.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Highland Outfitter',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3691,
        y: 1925,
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
        x: 1290,
        y: 1227,
        behavior: 'perch',
        greeting: 'Whooo! Look by the cave entrance and stone bridges for pine cones tucked out of the wind!'
      },
      {
        id: 'rabbit',
        name: 'Snowdrop the Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 3144,
        y: 1820,
        behavior: 'bounce',
        greeting: 'Hop-hop! Up on the snow terraces I spotted glittering coins and pinecones!'
      },
      {
        id: 'fox',
        name: 'Silver the Mountain Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 4425,
        y: 2009,
        behavior: 'prowl',
        greeting: 'The cold wind hides seeds near the warm campfire and old stone pillars.'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 482, y: 2132, scale: 1.05 },
      { key: 'obj_campfire', x: 855, y: 1571, scale: 1 },
      { key: 'obj_rock_large', x: 1373, y: 1964, scale: 1 },
      { key: 'obj_cave_entrance', x: 2444, y: 582, scale: 1 },
      { key: 'obj_pine_tree_snow', x: 2349, y: 2409, scale: 1 },
      { key: 'obj_rock_small', x: 3572, y: 2472, scale: 1 },
      { key: 'obj_shop_stall', x: 3711, y: 1877, scale: 1.1 },
      { key: 'obj_stone_pillar', x: 4055, y: 1385, scale: 0.95 },
      { key: 'obj_rock_large', x: 4997, y: 2613, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 1770, y: 1514 },
      { type: 'terrace', x: 2960, y: 2369 },
      { type: 'terrace', x: 4698, y: 1035 },
      { type: 'hill', x: 4735, y: 1034, w: 366, h: 298, drop: 112 },
      { type: 'hill', x: 3405, y: 775, w: 348, h: 196, drop: 89 },
      { type: 'valley', x: 542, y: 793, w: 221, h: 235, drop: 88 },
      { type: 'valley', x: 3694, y: 2474, w: 259, h: 216, drop: 86 },
      { type: 'hill', x: 1316, y: 601, w: 236, h: 198, drop: 109 },
      { type: 'valley', x: 2537, y: 1907, w: 220, h: 158, drop: 91 }
    ],
    waterSources: [
      { id: 'glacier_1', x: 1128, y: 2558, label: 'Glacier Melt Pool' },
      { id: 'glacier_2', x: 4341, y: 2616, label: 'Alpine Hot Spring' }
    ],
    collectibles: [
      { id: 'mv_st1', type: 'stone', amount: 2, x: 861, y: 1100 },
      { id: 'mv_c1', type: 'coin', amount: 30, x: 1725, y: 1504 },
      { id: 'mv_f1', type: 'fertilizer', amount: 2, x: 2198, y: 1922 },
      { id: 'mv_st2', type: 'stone', amount: 2, x: 2875, y: 2329 },
      { id: 'mv_wd1', type: 'wood', amount: 2, x: 3551, y: 1250 },
      { id: 'mv_w1', type: 'water', amount: 2, x: 3911, y: 1007 },
      { id: 'mv_c2', type: 'coin', amount: 35, x: 4613, y: 995 }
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
        x: 362,
        y: 1326,
        greeting:
          'Peace, traveler Sprouty. Water is rare across these golden dunes, so seek hidden oasis pools and fill your Water Tank wisely!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Ruin Archaeologist',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 2256,
        y: 1037,
        greeting:
          'Ancient arches and crates mark old caravan routes. Many cactus seeds still rest in their shade!'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Caravan Bazaar',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3477,
        y: 588,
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
        x: 1113,
        y: 2568,
        behavior: 'steady',
        greeting: 'Hmm... beneath the stone arch ruin, desert seeds sleep waiting for a gentle hand.'
      },
      {
        id: 'bird',
        name: 'Pippin the Sunbird',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 3380,
        y: 2418,
        behavior: 'hop',
        greeting: 'Chirp! Check behind the wooden crates and tall sandstone pillars!'
      },
      {
        id: 'owl',
        name: 'Hoot the Desert Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 4970,
        y: 1964,
        behavior: 'perch',
        greeting: 'Whooo! Even in dry sand, an oasis awaits near the far canyon.'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 789, y: 837, scale: 1 },
      { key: 'obj_wooden_crate', x: 927, y: 1478, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 2288, y: 1575, scale: 1 },
      { key: 'obj_cactus', x: 2607, y: 2027, scale: 1 },
      { key: 'obj_stone_pillar', x: 3357, y: 1734, scale: 1 },
      { key: 'obj_shop_stall', x: 3497, y: 540, scale: 1.1 },
      { key: 'obj_rock_large', x: 4043, y: 1311, scale: 1 },
      { key: 'obj_cactus', x: 5058, y: 701, scale: 1.05 }
    ],
    landforms: [
      { type: 'terrace', x: 1463, y: 857 },
      { type: 'bridge', material: 'stone', x: 3030, y: 1274 },
      { type: 'terrace', x: 4358, y: 702 },
      { type: 'hill', x: 1489, y: 839, w: 371, h: 297, drop: 90 },
      { type: 'valley', x: 1788, y: 2169, w: 418, h: 295, drop: 85 },
      { type: 'hill', x: 808, y: 2129, w: 327, h: 165, drop: 92 },
      { type: 'valley', x: 3598, y: 2060, w: 248, h: 160, drop: 83 },
      { type: 'hill', x: 616, y: 768, w: 293, h: 197, drop: 95 },
      { type: 'valley', x: 4609, y: 2264, w: 219, h: 180, drop: 92 }
    ],
    waterSources: [
      { id: 'oasis_1', x: 1722, y: 2220, label: 'Emerald Oasis' },
      { id: 'oasis_2', x: 4109, y: 2327, label: 'Hidden Mirage Spring' }
    ],
    collectibles: [
      { id: 'do_w1', type: 'water', amount: 2, x: 1272, y: 1958 },
      { id: 'do_c1', type: 'coin', amount: 35, x: 1378, y: 817 },
      { id: 'do_f1', type: 'fertilizer', amount: 2, x: 1967, y: 2636 },
      { id: 'do_st1', type: 'stone', amount: 2, x: 2985, y: 1264 },
      { id: 'do_w2', type: 'water', amount: 2, x: 3593, y: 1040 },
      { id: 'do_f2', type: 'fertilizer', amount: 2, x: 4551, y: 2616 },
      { id: 'do_c2', type: 'coin', amount: 40, x: 4273, y: 662 }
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
        x: 699,
        y: 1532,
        greeting:
          'Welcome at last, Sprouty! This twilight grove waits for six Magic Trees to rekindle its glow. Follow the lanterns and listen to the woodland spirits!'
      },
      {
        id: 'forest_keeper',
        name: 'Rowan the Forest Keeper',
        role: 'Elder Caretaker',
        spriteKey: 'npc_forest_keeper',
        portrait: './assets/characters/NPCs/Forest_Keeper.svg',
        x: 2520,
        y: 1059,
        greeting:
          'Ancient roots run deep here. You will need your finest tractors, rakes, water, fertilizer, wood, and stone to awaken the final trees!'
      },
      {
        id: 'the_shadow',
        name: 'Umbra the Whisper',
        role: 'Riddle Spirit',
        spriteKey: 'npc_the_shadow',
        portrait: './assets/characters/NPCs/The_Shadow.svg',
        x: 4214,
        y: 987,
        greeting:
          'Do not fear the twilight, little gardener. Even shadows protect seeds that are waiting to shine...'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Starlight Emporium',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3564,
        y: 1983,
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
        x: 1410,
        y: 2118,
        behavior: 'perch',
        greeting: 'Whooo-whooo! Look beside the glowing mushrooms and stone ruins!'
      },
      {
        id: 'fox',
        name: 'Lumen the Spirit Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 3095,
        y: 2114,
        behavior: 'prowl',
        greeting: 'The moonwell sparkles brightest when every magic seed takes root!'
      },
      {
        id: 'rabbit',
        name: 'Wisp the Moon Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 4947,
        y: 1319,
        behavior: 'bounce',
        greeting: 'Hop! Check the stone bridges — the final Magic Seed awaits there!'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 1161, y: 1521, scale: 1.05 },
      { key: 'obj_mushroom_glow', x: 779, y: 2001, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 2189, y: 666, scale: 1 },
      { key: 'obj_glow_plant', x: 2313, y: 2622, scale: 1 },
      { key: 'obj_rock_mossy', x: 3519, y: 2492, scale: 1 },
      { key: 'obj_shop_stall', x: 3584, y: 1935, scale: 1.1 },
      { key: 'obj_mushroom_glow', x: 4103, y: 1248, scale: 1.05 },
      { key: 'obj_glow_plant', x: 4998, y: 2537, scale: 1 },
      { key: 'obj_log_platform', x: 2970, y: 2625, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 1770, y: 1514 },
      { type: 'bridge', material: 'stone', x: 4590, y: 1767 },
      { type: 'hill', x: 581, y: 870, w: 268, h: 237, drop: 95 },
      { type: 'valley', x: 3108, y: 915, w: 255, h: 182, drop: 86 },
      { type: 'valley', x: 2443, y: 2245, w: 272, h: 194, drop: 89 },
      { type: 'hill', x: 676, y: 2383, w: 323, h: 217, drop: 110 },
      { type: 'hill', x: 1291, y: 678, w: 264, h: 203, drop: 79 }
    ],
    waterSources: [
      { id: 'moonwell_1', x: 1281, y: 2601, label: 'Moonwell Spring' },
      { id: 'moonwell_2', x: 3752, y: 578, label: 'Starlight Pool' }
    ],
    collectibles: [
      { id: 'ef_w1', type: 'water', amount: 3, x: 1479, y: 1152 },
      { id: 'ef_c1', type: 'coin', amount: 40, x: 1725, y: 1504 },
      { id: 'ef_f1', type: 'fertilizer', amount: 3, x: 2070, y: 2111 },
      { id: 'ef_wd1', type: 'wood', amount: 2, x: 2910, y: 2685 },
      { id: 'ef_st1', type: 'stone', amount: 2, x: 3161, y: 1542 },
      { id: 'ef_pu1', type: 'power_up', amount: 1, x: 4106, y: 2054 },
      { id: 'ef_c2', type: 'coin', amount: 50, x: 4545, y: 1757 }
    ]
  }
];

export function getWorldById(worldId) {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}
