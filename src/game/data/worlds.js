import { createGrandRealm } from './grandRealm.js';
import { LAYOUTS } from './layouts.js';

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
        x: 595,
        y: 1438,
        greeting:
          "Howdy, Sprouty! Welcome to Sunny Farmland. Folks say six heirloom oak seeds are tucked around these pastures. Let's bring the orchard back to life!"
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Soil & Seed Specialist',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 1751,
        y: 1128,
        greeting:
          'Healthy soil is the secret to happy saplings! Remember to check the pond for fresh water and visit the shop stall if grass gets too thick for your hands.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Tools & Supplies',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2397,
        y: 1697,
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
        x: 1585,
        y: 2232,
        behavior: 'hop',
        greeting: 'Chirp-chirp! From up in the sky I spot shiny seeds hidden behind bushes and pumpkins!'
      },
      {
        id: 'squirrel',
        name: 'Nutkin the Squirrel',
        spriteKey: 'animal_squirrel',
        portrait: './assets/characters/Animal_Characters/Squirrel.svg',
        x: 2269,
        y: 1862,
        behavior: 'scurry',
        greeting: 'Squeak! Acorns are my favorite! Have you checked near the old tree stump and wooden fences?'
      },
      {
        id: 'rabbit',
        name: 'Clover the Rabbit',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 2931,
        y: 558,
        behavior: 'bounce',
        greeting: 'Thump-thump! I hopped all the way up the grassy terraces earlier and saw something sparkling!'
      }
    ],
    props: [
      { key: 'obj_barn', x: 520, y: 955, scale: 1.05 },
      { key: 'obj_windmill', x: 577, y: 2034, scale: 1 },
      { key: 'obj_hay_bale', x: 1276, y: 738, scale: 0.9 },
      { key: 'obj_wheelbarrow', x: 1284, y: 1168, scale: 0.95 },
      { key: 'obj_wooden_fence', x: 1485, y: 901, scale: 1 },
      { key: 'obj_bush', x: 1447, y: 1496, scale: 0.95 },
      { key: 'obj_pumpkin', x: 1710, y: 1452, scale: 0.9 },
      { key: 'obj_signpost', x: 1796, y: 932, scale: 0.9 },
      { key: 'obj_shop_stall', x: 2417, y: 1649, scale: 1.1 },
      { key: 'obj_wooden_crate', x: 2536, y: 695, scale: 0.95 },
      { key: 'obj_tree_stump', x: 3024, y: 1594, scale: 1 },
      { key: 'obj_wooden_fence', x: 3357, y: 919, scale: 1 },
      { key: 'obj_flower_patch', x: 869, y: 1486, scale: 0.9 },
      { key: 'obj_flower_patch', x: 2485, y: 1127, scale: 0.9 }
    ],
    landforms: [
      { type: 'bridge', material: 'wood', x: 2060, y: 1230 },
      { type: 'terrace', x: 1040, y: 1856 },
      { type: 'terrace', x: 3236, y: 628 },
      { type: 'hill', x: 1135, y: 1871, w: 394, h: 282, drop: 81 },
      { type: 'valley', x: 2850, y: 1950, w: 330, h: 180, drop: 94 },
      { type: 'hill', x: 934, y: 864, w: 230, h: 200, drop: 100 }
    ],
    waterSources: [
      { id: 'pond_1', x: 1666, y: 592, label: 'Farm Duck Pond' },
      { id: 'pond_2', x: 2372, y: 2149, label: 'Meadow Brook' }
    ],
    collectibles: [
      { id: 'fm_w1', type: 'water', amount: 2, x: 1390, y: 629 },
      { id: 'fm_c1', type: 'coin', amount: 15, x: 955, y: 1816 },
      { id: 'fm_f1', type: 'fertilizer', amount: 2, x: 1854, y: 765 },
      { id: 'fm_c2', type: 'coin', amount: 20, x: 2015, y: 1220 },
      { id: 'fm_f2', type: 'fertilizer', amount: 2, x: 2640, y: 1168 },
      { id: 'fm_w2', type: 'water', amount: 2, x: 3281, y: 1861 },
      { id: 'fm_c3', type: 'coin', amount: 25, x: 3151, y: 588 }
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
        x: 1473,
        y: 687,
        greeting:
          'Ahoy, Sprouty! The salt breeze is gentle today, but tropical seeds drift into sneaky corners along the shore. Keep your eyes peeled!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Coastal Cartographer',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 4546,
        y: 2105,
        greeting:
          'Sandy soil crusts over quickly in the sun! A Hand Plough or Rake from the shop makes coastal gardening a breeze.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Island Outpost',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3423,
        y: 2924,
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
        x: 2239,
        y: 917,
        behavior: 'steady',
        greeting: 'Slow and steady finds every shell... and every palm seed buried near the starfish!'
      },
      {
        id: 'bird',
        name: 'Sunny the Gull',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 3954,
        y: 3290,
        behavior: 'hop',
        greeting: 'Squawk! Look beyond the rope fence and under the beach umbrella!'
      },
      {
        id: 'rabbit',
        name: 'Pebble the Beach Hopper',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 2048,
        y: 2848,
        behavior: 'bounce',
        greeting: 'Wheee! The wooden bridge and sandy terraces hold extra treasures!'
      }
    ],
    props: [
      { key: 'obj_beach_umbrella', x: 2084, y: 1258, scale: 1.05 },
      { key: 'obj_starfish', x: 1525, y: 1082, scale: 1 },
      { key: 'obj_tropical_plant', x: 2798, y: 382, scale: 1 },
      { key: 'obj_rope_fence', x: 3742, y: 1224, scale: 1 },
      { key: 'obj_rock_small', x: 3965, y: 1943, scale: 1 },
      { key: 'obj_reeds', x: 3509, y: 3411, scale: 1 },
      { key: 'obj_shop_stall', x: 3443, y: 2876, scale: 1.1 },
      { key: 'obj_tropical_plant', x: 3168, y: 3519, scale: 1.05 },
      { key: 'obj_starfish', x: 1558, y: 2665, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'wood', x: 2500, y: 760 },
      { type: 'bridge', material: 'wood', x: 2500, y: 3180 },
      { type: 'terrace', x: 1250, y: 1400 },
      { type: 'terrace', x: 3908, y: 1502 },
      { type: 'hill', x: 1137, y: 2378, w: 220, h: 150, drop: 80 },
      { type: 'valley', x: 3917, y: 2363, w: 220, h: 155, drop: 90 },
      { type: 'valley', x: 1903, y: 2838, w: 260, h: 150, drop: 85 }
    ],
    waterSources: [
      { id: 'lagoon_1', x: 3088, y: 1212, label: 'Lagoon Spring' },
      { id: 'lagoon_2', x: 3077, y: 2783, label: 'Coral Freshwater Pool' }
    ],
    collectibles: [
      { id: 'is_w1', type: 'water', amount: 2, x: 2224, y: 403 },
      { id: 'is_c1', type: 'coin', amount: 20, x: 1165, y: 1360 },
      { id: 'is_f1', type: 'fertilizer', amount: 2, x: 3593, y: 1445 },
      { id: 'is_c2', type: 'coin', amount: 25, x: 2455, y: 750 },
      { id: 'is_wd1', type: 'wood', amount: 2, x: 3624, y: 2523 },
      { id: 'is_f2', type: 'fertilizer', amount: 2, x: 2742, y: 3046 },
      { id: 'is_c3', type: 'coin', amount: 30, x: 3823, y: 1462 }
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
        x: 2358,
        y: 4291,
        greeting:
          'Greetings, Sprouty! Autumn winds scattered our maple seeds beneath thick leaf drifts and mossy stones. Take your time exploring the trails.'
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Compost & Leaf Care',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 1775,
        y: 2346,
        greeting:
          'Fallen leaves make wonderful mulch once raked aside! And some tall maples will need wood stakes and fertilizer to thrive.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Woodland Depot',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 1970,
        y: 1580,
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
        x: 1055,
        y: 3456,
        behavior: 'scurry',
        greeting: 'Chitter! I hid an extra maple seed near the red mushrooms — or was it by the campfire?'
      },
      {
        id: 'fox',
        name: 'Rusty the Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 1974,
        y: 3093,
        behavior: 'prowl',
        greeting: 'Heh, keen eyes spot what others pass by. Sniff around the mossy boulders and fallen logs!'
      },
      {
        id: 'owl',
        name: 'Hoot the Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 1757,
        y: 755,
        behavior: 'perch',
        greeting: 'Whooo-whooo! From my perch I saw a glowing maple seed nestled past the lantern!'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 1811, y: 4926, scale: 1.05 },
      { key: 'obj_campfire', x: 2074, y: 4107, scale: 1 },
      { key: 'obj_mushroom_red', x: 1314, y: 3419, scale: 0.95 },
      { key: 'obj_fallen_leaves', x: 1226, y: 3973, scale: 1.1 },
      { key: 'obj_tree_stump', x: 794, y: 3100, scale: 1 },
      { key: 'obj_rock_mossy', x: 1529, y: 2423, scale: 1 },
      { key: 'obj_lantern', x: 1954, y: 1991, scale: 1 },
      { key: 'obj_shop_stall', x: 1990, y: 1532, scale: 1.1 },
      { key: 'obj_fallen_leaves', x: 1391, y: 1165, scale: 1.1 },
      { key: 'obj_mushroom_red', x: 1610, y: 321, scale: 1 },
      { key: 'obj_log_platform', x: 1242, y: 3168, scale: 1 },
      { key: 'obj_log_platform', x: 2205, y: 1895, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'wood', dir: 'v', x: 1720, y: 2780 },
      { type: 'valley', x: 788, y: 4445, w: 360, h: 230, drop: 100 },
      { type: 'hill', x: 2100, y: 3400, w: 250, h: 180, drop: 113 },
      { type: 'valley', x: 1009, y: 2198, w: 380, h: 201, drop: 86 },
      { type: 'valley', x: 2300, y: 1250, w: 240, h: 190, drop: 82 },
      { type: 'hill', x: 1191, y: 619, w: 250, h: 200, drop: 100 },
      { type: 'valley', x: 2271, y: 4662, w: 290, h: 200, drop: 80 }
    ],
    waterSources: [
      { id: 'creek_1', x: 1689, y: 3204, label: 'Amber Creek' },
      { id: 'creek_2', x: 2544, y: 912, label: 'Woodland Spring' }
    ],
    collectibles: [
      { id: 'af_f1', type: 'fertilizer', amount: 2, x: 1807, y: 4515 },
      { id: 'af_c1', type: 'coin', amount: 25, x: 1124, y: 3279 },
      { id: 'af_wd1', type: 'wood', amount: 2, x: 1273, y: 3803 },
      { id: 'af_w1', type: 'water', amount: 2, x: 2223, y: 2205 },
      { id: 'af_c2', type: 'coin', amount: 30, x: 2186, y: 2056 },
      { id: 'af_f2', type: 'fertilizer', amount: 2, x: 887, y: 1888 },
      { id: 'af_wd2', type: 'wood', amount: 2, x: 1710, y: 2735 }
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
        x: 2798,
        y: 3579,
        greeting:
          'Welcome to Mountain Valley! The air is crisp and rocky ridges guard the best pine plots. A tractor and stone borders will help a ton up here!'
      },
      {
        id: 'farmer',
        name: 'Barnaby the Farmer',
        role: 'Highland Builder',
        spriteKey: 'npc_farmer',
        portrait: './assets/characters/NPCs/Farmer.svg',
        x: 933,
        y: 3231,
        greeting:
          'Tough mountain gravel needs serious machinery! Make sure you grab a Small Tractor or Farm Tractor from Pip before tackling boulders.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Highland Outfitter',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3584,
        y: 2291,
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
        x: 3777,
        y: 3210,
        behavior: 'perch',
        greeting: 'Whooo! Look by the cave entrance and stone bridges for pine cones tucked out of the wind!'
      },
      {
        id: 'rabbit',
        name: 'Snowdrop the Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 2019,
        y: 2501,
        behavior: 'bounce',
        greeting: 'Hop-hop! Up on the snow terraces I spotted glittering coins and pinecones!'
      },
      {
        id: 'fox',
        name: 'Silver the Mountain Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 3143,
        y: 657,
        behavior: 'prowl',
        greeting: 'The cold wind hides seeds near the warm campfire and old stone pillars.'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 1811, y: 3883, scale: 1.05 },
      { key: 'obj_campfire', x: 2797, y: 3279, scale: 1 },
      { key: 'obj_rock_large', x: 3970, y: 3254, scale: 1 },
      { key: 'obj_cave_entrance', x: 973, y: 3688, scale: 1 },
      { key: 'obj_pine_tree_snow', x: 1744, y: 2545, scale: 1 },
      { key: 'obj_rock_small', x: 3390, y: 2509, scale: 1 },
      { key: 'obj_shop_stall', x: 3604, y: 2243, scale: 1.1 },
      { key: 'obj_stone_pillar', x: 4030, y: 1111, scale: 0.95 },
      { key: 'obj_rock_large', x: 1951, y: 259, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 2350, y: 2170 },
      { type: 'terrace', x: 2600, y: 3800 },
      { type: 'terrace', x: 3274, y: 1420 },
      { type: 'hill', x: 3369, y: 1435, w: 390, h: 290, drop: 112 },
      { type: 'hill', x: 1531, y: 2564, w: 300, h: 180, drop: 89 },
      { type: 'valley', x: 838, y: 3229, w: 200, h: 150, drop: 88 },
      { type: 'hill', x: 2396, y: 450, w: 236, h: 150, drop: 109 },
      { type: 'valley', x: 1257, y: 1024, w: 220, h: 140, drop: 86 },
      { type: 'valley', x: 3415, y: 3813, w: 240, h: 130, drop: 91 }
    ],
    waterSources: [
      { id: 'glacier_1', x: 2993, y: 3920, label: 'Glacier Melt Pool' },
      { id: 'glacier_2', x: 3412, y: 565, label: 'Alpine Hot Spring' }
    ],
    collectibles: [
      { id: 'mv_st1', type: 'stone', amount: 2, x: 2638, y: 3090 },
      { id: 'mv_c1', type: 'coin', amount: 30, x: 2305, y: 2160 },
      { id: 'mv_f1', type: 'fertilizer', amount: 2, x: 1985, y: 3037 },
      { id: 'mv_st2', type: 'stone', amount: 2, x: 2515, y: 3760 },
      { id: 'mv_wd1', type: 'wood', amount: 2, x: 2910, y: 2080 },
      { id: 'mv_w1', type: 'water', amount: 2, x: 3514, y: 1039 },
      { id: 'mv_c2', type: 'coin', amount: 35, x: 3189, y: 1380 }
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
        x: 631,
        y: 1314,
        greeting:
          'Peace, traveler Sprouty. Water is rare across these golden dunes, so seek hidden oasis pools and fill your Water Tank wisely!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Ruin Archaeologist',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 2809,
        y: 1175,
        greeting:
          'Ancient arches and crates mark old caravan routes. Many cactus seeds still rest in their shade!'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Caravan Bazaar',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 4485,
        y: 476,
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
        x: 2038,
        y: 1920,
        behavior: 'steady',
        greeting: 'Hmm... beneath the stone arch ruin, desert seeds sleep waiting for a gentle hand.'
      },
      {
        id: 'bird',
        name: 'Pippin the Sunbird',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 4480,
        y: 1713,
        behavior: 'hop',
        greeting: 'Chirp! Check behind the wooden crates and tall sandstone pillars!'
      },
      {
        id: 'owl',
        name: 'Hoot the Desert Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 6313,
        y: 1473,
        behavior: 'perch',
        greeting: 'Whooo! Even in dry sand, an oasis awaits near the far canyon.'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 915, y: 669, scale: 1 },
      { key: 'obj_wooden_crate', x: 1317, y: 1027, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 2962, y: 1672, scale: 1 },
      { key: 'obj_cactus', x: 3720, y: 1986, scale: 1 },
      { key: 'obj_stone_pillar', x: 4403, y: 1297, scale: 1 },
      { key: 'obj_shop_stall', x: 4505, y: 428, scale: 1.1 },
      { key: 'obj_rock_large', x: 5382, y: 1152, scale: 1 },
      { key: 'obj_cactus', x: 6182, y: 548, scale: 1.05 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 3420, y: 1480 },
      { type: 'terrace', x: 1824, y: 1454 },
      { type: 'terrace', x: 6023, y: 796 },
      { type: 'hill', x: 1919, y: 1469, w: 385, h: 235, drop: 90 },
      { type: 'valley', x: 2485, y: 822, w: 360, h: 170, drop: 85 },
      { type: 'hill', x: 751, y: 945, w: 280, h: 165, drop: 92 },
      { type: 'valley', x: 4350, y: 1650, w: 248, h: 160, drop: 83 },
      { type: 'hill', x: 5064, y: 796, w: 250, h: 180, drop: 95 },
      { type: 'valley', x: 5861, y: 1862, w: 219, h: 150, drop: 92 }
    ],
    waterSources: [
      { id: 'oasis_1', x: 2465, y: 1688, label: 'Emerald Oasis' },
      { id: 'oasis_2', x: 4982, y: 1716, label: 'Hidden Mirage Spring' }
    ],
    collectibles: [
      { id: 'do_w1', type: 'water', amount: 2, x: 1767, y: 968 },
      { id: 'do_c1', type: 'coin', amount: 35, x: 1739, y: 1414 },
      { id: 'do_f1', type: 'fertilizer', amount: 2, x: 2322, y: 1900 },
      { id: 'do_st1', type: 'stone', amount: 2, x: 3375, y: 1470 },
      { id: 'do_w2', type: 'water', amount: 2, x: 4666, y: 743 },
      { id: 'do_f2', type: 'fertilizer', amount: 2, x: 5835, y: 1942 },
      { id: 'do_c2', type: 'coin', amount: 40, x: 5938, y: 756 }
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
        x: 791,
        y: 2283,
        greeting:
          'Welcome at last, Sprouty! This twilight grove waits for six Magic Trees to rekindle its glow. Follow the lanterns and listen to the woodland spirits!'
      },
      {
        id: 'forest_keeper',
        name: 'Rowan the Forest Keeper',
        role: 'Elder Caretaker',
        spriteKey: 'npc_forest_keeper',
        portrait: './assets/characters/NPCs/Forest_Keeper.svg',
        x: 2858,
        y: 1119,
        greeting:
          'Ancient roots run deep here. You will need your finest tractors, rakes, water, fertilizer, wood, and stone to awaken the final trees!'
      },
      {
        id: 'the_shadow',
        name: 'Umbra the Whisper',
        role: 'Riddle Spirit',
        spriteKey: 'npc_the_shadow',
        portrait: './assets/characters/NPCs/The_Shadow.svg',
        x: 4171,
        y: 1820,
        greeting:
          'Do not fear the twilight, little gardener. Even shadows protect seeds that are waiting to shine...'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Starlight Emporium',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 3200,
        y: 2637,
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
        x: 1373,
        y: 2705,
        behavior: 'perch',
        greeting: 'Whooo-whooo! Look beside the glowing mushrooms and stone ruins!'
      },
      {
        id: 'fox',
        name: 'Lumen the Spirit Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 2985,
        y: 2878,
        behavior: 'prowl',
        greeting: 'The moonwell sparkles brightest when every magic seed takes root!'
      },
      {
        id: 'rabbit',
        name: 'Wisp the Moon Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 4585,
        y: 1965,
        behavior: 'bounce',
        greeting: 'Hop! Check the stone bridges — the final Magic Seed awaits there!'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 1330, y: 2213, scale: 1.05 },
      { key: 'obj_mushroom_glow', x: 1165, y: 2546, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 2453, y: 1070, scale: 1 },
      { key: 'obj_glow_plant', x: 2803, y: 3832, scale: 1 },
      { key: 'obj_rock_mossy', x: 3424, y: 3984, scale: 1 },
      { key: 'obj_shop_stall', x: 3220, y: 2589, scale: 1.1 },
      { key: 'obj_mushroom_glow', x: 4000, y: 2011, scale: 1.05 },
      { key: 'obj_glow_plant', x: 4311, y: 3873, scale: 1 },
      { key: 'obj_log_platform', x: 3240, y: 4015, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 1690, y: 2370 },
      { type: 'bridge', material: 'stone', x: 3690, y: 2330 },
      { type: 'bridge', material: 'stone', dir: 'v', x: 2660, y: 1470 },
      { type: 'bridge', material: 'stone', dir: 'v', x: 2760, y: 3180 },
      { type: 'bridge', material: 'stone', x: 1690, y: 830 },
      { type: 'bridge', material: 'stone', x: 3690, y: 3830 },
      { type: 'hill', x: 828, y: 2781, w: 230, h: 140, drop: 80 },
      { type: 'valley', x: 2830, y: 593, w: 240, h: 150, drop: 86 },
      { type: 'valley', x: 2578, y: 4099, w: 260, h: 170, drop: 89 },
      { type: 'hill', x: 4503, y: 2601, w: 290, h: 180, drop: 110 },
      { type: 'hill', x: 2437, y: 2652, w: 200, h: 115, drop: 70 }
    ],
    waterSources: [
      { id: 'moonwell_1', x: 1047, y: 2160, label: 'Moonwell Spring' },
      { id: 'moonwell_2', x: 2437, y: 2063, label: 'Starlight Pool' }
    ],
    collectibles: [
      { id: 'ef_w1', type: 'water', amount: 3, x: 1395, y: 2070 },
      { id: 'ef_c1', type: 'coin', amount: 40, x: 1645, y: 2360 },
      { id: 'ef_f1', type: 'fertilizer', amount: 3, x: 2137, y: 2691 },
      { id: 'ef_wd1', type: 'wood', amount: 2, x: 3225, y: 4172 },
      { id: 'ef_st1', type: 'stone', amount: 2, x: 3022, y: 2476 },
      { id: 'ef_pu1', type: 'power_up', amount: 1, x: 3950, y: 2563 },
      { id: 'ef_c2', type: 'coin', amount: 50, x: 3645, y: 2320 }
    ]
  }
];

for (const world of WORLDS) world.layout = LAYOUTS[world.id];
WORLDS.push(createGrandRealm(WORLDS));

export function getWorldById(worldId) {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}
