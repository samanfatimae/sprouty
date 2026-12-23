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
        x: 288,
        y: 1289,
        greeting:
          "Howdy, Sprouty! Welcome to Sunny Farmland. Folks say six heirloom oak seeds are tucked around these pastures. Let's bring the orchard back to life!"
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Soil & Seed Specialist',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 1720,
        y: 976,
        greeting:
          'Healthy soil is the secret to happy saplings! Remember to check the pond for fresh water and visit the shop stall if grass gets too thick for your hands.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Tools & Supplies',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2370,
        y: 1307,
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
        x: 963,
        y: 1336,
        behavior: 'hop',
        greeting: 'Chirp-chirp! From up in the sky I spot shiny seeds hidden behind bushes and pumpkins!'
      },
      {
        id: 'squirrel',
        name: 'Nutkin the Squirrel',
        spriteKey: 'animal_squirrel',
        portrait: './assets/characters/Animal_Characters/Squirrel.svg',
        x: 1794,
        y: 1324,
        behavior: 'scurry',
        greeting: 'Squeak! Acorns are my favorite! Have you checked near the old tree stump and wooden fences?'
      },
      {
        id: 'rabbit',
        name: 'Clover the Rabbit',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 3240,
        y: 430,
        behavior: 'bounce',
        greeting: 'Thump-thump! I hopped all the way up the grassy terraces earlier and saw something sparkling!'
      }
    ],
    props: [
      { key: 'obj_barn', x: 335, y: 544, scale: 1.05 },
      { key: 'obj_windmill', x: 905, y: 1700, scale: 1 },
      { key: 'obj_hay_bale', x: 670, y: 541, scale: 0.9 },
      { key: 'obj_wheelbarrow', x: 599, y: 945, scale: 0.95 },
      { key: 'obj_wooden_fence', x: 969, y: 867, scale: 1 },
      { key: 'obj_bush', x: 1205, y: 1196, scale: 0.95 },
      { key: 'obj_pumpkin', x: 1347, y: 705, scale: 0.9 },
      { key: 'obj_signpost', x: 1772, y: 566, scale: 0.9 },
      { key: 'obj_shop_stall', x: 2390, y: 1259, scale: 1.1 },
      { key: 'obj_wooden_crate', x: 2452, y: 432, scale: 0.95 },
      { key: 'obj_tree_stump', x: 2929, y: 1449, scale: 1 },
      { key: 'obj_wooden_fence', x: 3371, y: 759, scale: 1 },
      { key: 'obj_flower_patch', x: 731, y: 1315, scale: 0.9 },
      { key: 'obj_flower_patch', x: 2371, y: 783, scale: 0.9 }
    ],
    landforms: [
      { type: 'terrace', x: 1301, y: 1527 },
      { type: 'bridge', material: 'wood', x: 2040, y: 854 },
      { type: 'terrace', x: 2883, y: 438 }
    ],
    waterSources: [
      { id: 'pond_1', x: 1029, y: 554, label: 'Farm Duck Pond' },
      { id: 'pond_2', x: 2617, y: 1760, label: 'Meadow Brook' }
    ],
    collectibles: [
      { id: 'fm_w1', type: 'water', amount: 2, x: 1210, y: 403 },
      { id: 'fm_c1', type: 'coin', amount: 15, x: 1216, y: 1487 },
      { id: 'fm_f1', type: 'fertilizer', amount: 2, x: 1704, y: 337 },
      { id: 'fm_c2', type: 'coin', amount: 20, x: 1995, y: 844 },
      { id: 'fm_f2', type: 'fertilizer', amount: 2, x: 2623, y: 933 },
      { id: 'fm_w2', type: 'water', amount: 2, x: 3078, y: 1727 },
      { id: 'fm_c3', type: 'coin', amount: 25, x: 2798, y: 398 }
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
        x: 531,
        y: 1035,
        greeting:
          'Ahoy, Sprouty! The salt breeze is gentle today, but tropical seeds drift into sneaky corners along the shore. Keep your eyes peeled!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Coastal Cartographer',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 1855,
        y: 695,
        greeting:
          'Sandy soil crusts over quickly in the sun! A Hand Plough or Rake from the shop makes coastal gardening a breeze.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Island Outpost',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2411,
        y: 1279,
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
        x: 882,
        y: 1354,
        behavior: 'steady',
        greeting: 'Slow and steady finds every shell... and every palm seed buried near the starfish!'
      },
      {
        id: 'bird',
        name: 'Sunny the Gull',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 2308,
        y: 542,
        behavior: 'hop',
        greeting: 'Squawk! Look beyond the rope fence and under the beach umbrella!'
      },
      {
        id: 'rabbit',
        name: 'Pebble the Beach Hopper',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 2879,
        y: 1698,
        behavior: 'bounce',
        greeting: 'Wheee! The wooden bridge and sandy terraces hold extra treasures!'
      }
    ],
    props: [
      { key: 'obj_beach_umbrella', x: 742, y: 1749, scale: 1.05 },
      { key: 'obj_starfish', x: 522, y: 1388, scale: 1 },
      { key: 'obj_tropical_plant', x: 915, y: 347, scale: 1 },
      { key: 'obj_rope_fence', x: 1457, y: 1072, scale: 1 },
      { key: 'obj_rock_small', x: 1837, y: 1216, scale: 1 },
      { key: 'obj_reeds', x: 2453, y: 766, scale: 1 },
      { key: 'obj_shop_stall', x: 2431, y: 1231, scale: 1.1 },
      { key: 'obj_tropical_plant', x: 2541, y: 495, scale: 1.05 },
      { key: 'obj_starfish', x: 3273, y: 1732, scale: 1 }
    ],
    landforms: [
      { type: 'terrace', x: 1270, y: 386 },
      { type: 'bridge', material: 'wood', x: 2080, y: 866 },
      { type: 'terrace', x: 3107, y: 468 }
    ],
    waterSources: [
      { id: 'lagoon_1', x: 1144, y: 1524, label: 'Lagoon Spring' },
      { id: 'lagoon_2', x: 2483, y: 1691, label: 'Coral Freshwater Pool' }
    ],
    collectibles: [
      { id: 'is_w1', type: 'water', amount: 2, x: 798, y: 637 },
      { id: 'is_c1', type: 'coin', amount: 20, x: 1185, y: 346 },
      { id: 'is_f1', type: 'fertilizer', amount: 2, x: 1465, y: 1724 },
      { id: 'is_c2', type: 'coin', amount: 25, x: 2035, y: 856 },
      { id: 'is_wd1', type: 'wood', amount: 2, x: 2264, y: 1415 },
      { id: 'is_f2', type: 'fertilizer', amount: 2, x: 2805, y: 1342 },
      { id: 'is_c3', type: 'coin', amount: 30, x: 3022, y: 428 }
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
        x: 570,
        y: 1318,
        greeting:
          'Greetings, Sprouty! Autumn winds scattered our maple seeds beneath thick leaf drifts and mossy stones. Take your time exploring the trails.'
      },
      {
        id: 'gardener',
        name: 'Flora the Gardener',
        role: 'Compost & Leaf Care',
        spriteKey: 'npc_gardener',
        portrait: './assets/characters/NPCs/Gardener.svg',
        x: 1678,
        y: 702,
        greeting:
          'Fallen leaves make wonderful mulch once raked aside! And some tall maples will need wood stakes and fertilizer to thrive.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Woodland Depot',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2449,
        y: 1301,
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
        x: 1063,
        y: 1702,
        behavior: 'scurry',
        greeting: 'Chitter! I hid an extra maple seed near the red mushrooms — or was it by the campfire?'
      },
      {
        id: 'fox',
        name: 'Rusty the Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 1888,
        y: 1466,
        behavior: 'prowl',
        greeting: 'Heh, keen eyes spot what others pass by. Sniff around the mossy boulders and fallen logs!'
      },
      {
        id: 'owl',
        name: 'Hoot the Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 3357,
        y: 908,
        behavior: 'perch',
        greeting: 'Whooo-whooo! From my perch I saw a glowing maple seed nestled past the lantern!'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 308, y: 1547, scale: 1.05 },
      { key: 'obj_campfire', x: 638, y: 1023, scale: 1 },
      { key: 'obj_mushroom_red', x: 1060, y: 1303, scale: 0.95 },
      { key: 'obj_fallen_leaves', x: 1021, y: 830, scale: 1.1 },
      { key: 'obj_tree_stump', x: 1407, y: 728, scale: 1 },
      { key: 'obj_rock_mossy', x: 1626, y: 421, scale: 1 },
      { key: 'obj_lantern', x: 2485, y: 799, scale: 1 },
      { key: 'obj_shop_stall', x: 2469, y: 1253, scale: 1.1 },
      { key: 'obj_fallen_leaves', x: 2787, y: 1591, scale: 1.1 },
      { key: 'obj_mushroom_red', x: 3339, y: 508, scale: 1 },
      { key: 'obj_log_platform', x: 1509, y: 1077, scale: 1 },
      { key: 'obj_log_platform', x: 2069, y: 345, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'wood', x: 3040, y: 1179 }
    ],
    waterSources: [
      { id: 'creek_1', x: 793, y: 1632, label: 'Amber Creek' },
      { id: 'creek_2', x: 2383, y: 1650, label: 'Woodland Spring' }
    ],
    collectibles: [
      { id: 'af_f1', type: 'fertilizer', amount: 2, x: 773, y: 391 },
      { id: 'af_c1', type: 'coin', amount: 25, x: 1449, y: 1137 },
      { id: 'af_wd1', type: 'wood', amount: 2, x: 1407, y: 1429 },
      { id: 'af_w1', type: 'water', amount: 2, x: 2050, y: 713 },
      { id: 'af_c2', type: 'coin', amount: 30, x: 2009, y: 405 },
      { id: 'af_f2', type: 'fertilizer', amount: 2, x: 2800, y: 751 },
      { id: 'af_wd2', type: 'wood', amount: 2, x: 2995, y: 1169 }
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
        x: 575,
        y: 1318,
        greeting:
          'Welcome to Mountain Valley! The air is crisp and rocky ridges guard the best pine plots. A tractor and stone borders will help a ton up here!'
      },
      {
        id: 'farmer',
        name: 'Barnaby the Farmer',
        role: 'Highland Builder',
        spriteKey: 'npc_farmer',
        portrait: './assets/characters/NPCs/Farmer.svg',
        x: 1695,
        y: 702,
        greeting:
          'Tough mountain gravel needs serious machinery! Make sure you grab a Small Tractor or Farm Tractor from Pip before tackling boulders.'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Highland Outfitter',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2454,
        y: 1299,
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
        x: 860,
        y: 818,
        behavior: 'perch',
        greeting: 'Whooo! Look by the cave entrance and stone bridges for pine cones tucked out of the wind!'
      },
      {
        id: 'rabbit',
        name: 'Snowdrop the Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 2096,
        y: 1213,
        behavior: 'bounce',
        greeting: 'Hop-hop! Up on the snow terraces I spotted glittering coins and pinecones!'
      },
      {
        id: 'fox',
        name: 'Silver the Mountain Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 2950,
        y: 1339,
        behavior: 'prowl',
        greeting: 'The cold wind hides seeds near the warm campfire and old stone pillars.'
      }
    ],
    props: [
      { key: 'obj_cabin', x: 321, y: 1421, scale: 1.05 },
      { key: 'obj_campfire', x: 570, y: 1047, scale: 1 },
      { key: 'obj_rock_large', x: 915, y: 1309, scale: 1 },
      { key: 'obj_cave_entrance', x: 1629, y: 388, scale: 1 },
      { key: 'obj_pine_tree_snow', x: 1566, y: 1606, scale: 1 },
      { key: 'obj_rock_small', x: 2381, y: 1648, scale: 1 },
      { key: 'obj_shop_stall', x: 2474, y: 1251, scale: 1.1 },
      { key: 'obj_stone_pillar', x: 2703, y: 923, scale: 0.95 },
      { key: 'obj_rock_large', x: 3331, y: 1742, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 1180, y: 1009 },
      { type: 'terrace', x: 1973, y: 1579 },
      { type: 'terrace', x: 3132, y: 690 }
    ],
    waterSources: [
      { id: 'glacier_1', x: 752, y: 1705, label: 'Glacier Melt Pool' },
      { id: 'glacier_2', x: 2894, y: 1744, label: 'Alpine Hot Spring' }
    ],
    collectibles: [
      { id: 'mv_st1', type: 'stone', amount: 2, x: 574, y: 733 },
      { id: 'mv_c1', type: 'coin', amount: 30, x: 1135, y: 999 },
      { id: 'mv_f1', type: 'fertilizer', amount: 2, x: 1465, y: 1281 },
      { id: 'mv_st2', type: 'stone', amount: 2, x: 1888, y: 1539 },
      { id: 'mv_wd1', type: 'wood', amount: 2, x: 2367, y: 833 },
      { id: 'mv_w1', type: 'water', amount: 2, x: 2607, y: 671 },
      { id: 'mv_c2', type: 'coin', amount: 35, x: 3047, y: 650 }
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
        x: 241,
        y: 884,
        greeting:
          'Peace, traveler Sprouty. Water is rare across these golden dunes, so seek hidden oasis pools and fill your Water Tank wisely!'
      },
      {
        id: 'explorer',
        name: 'Maya the Explorer',
        role: 'Ruin Archaeologist',
        spriteKey: 'npc_explorer',
        portrait: './assets/characters/NPCs/Explorer.svg',
        x: 1504,
        y: 691,
        greeting:
          'Ancient arches and crates mark old caravan routes. Many cactus seeds still rest in their shade!'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Caravan Bazaar',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2311,
        y: 408,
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
        x: 742,
        y: 1712,
        behavior: 'steady',
        greeting: 'Hmm... beneath the stone arch ruin, desert seeds sleep waiting for a gentle hand.'
      },
      {
        id: 'bird',
        name: 'Pippin the Sunbird',
        spriteKey: 'animal_bird',
        portrait: './assets/characters/Animal_Characters/Bird.svg',
        x: 2253,
        y: 1612,
        behavior: 'hop',
        greeting: 'Chirp! Check behind the wooden crates and tall sandstone pillars!'
      },
      {
        id: 'owl',
        name: 'Hoot the Desert Owl',
        spriteKey: 'animal_owl',
        portrait: './assets/characters/Animal_Characters/Owl.svg',
        x: 3313,
        y: 1309,
        behavior: 'perch',
        greeting: 'Whooo! Even in dry sand, an oasis awaits near the far canyon.'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 526, y: 558, scale: 1 },
      { key: 'obj_wooden_crate', x: 618, y: 985, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 1525, y: 1050, scale: 1 },
      { key: 'obj_cactus', x: 1738, y: 1351, scale: 1 },
      { key: 'obj_stone_pillar', x: 2238, y: 1156, scale: 1 },
      { key: 'obj_shop_stall', x: 2331, y: 360, scale: 1.1 },
      { key: 'obj_rock_large', x: 2695, y: 874, scale: 1 },
      { key: 'obj_cactus', x: 3372, y: 467, scale: 1.05 }
    ],
    landforms: [
      { type: 'terrace', x: 975, y: 571 },
      { type: 'bridge', material: 'stone', x: 2020, y: 849 },
      { type: 'terrace', x: 2905, y: 468 }
    ],
    waterSources: [
      { id: 'oasis_1', x: 1148, y: 1480, label: 'Emerald Oasis' },
      { id: 'oasis_2', x: 2739, y: 1551, label: 'Hidden Mirage Spring' }
    ],
    collectibles: [
      { id: 'do_w1', type: 'water', amount: 2, x: 848, y: 1305 },
      { id: 'do_c1', type: 'coin', amount: 35, x: 890, y: 531 },
      { id: 'do_f1', type: 'fertilizer', amount: 2, x: 1311, y: 1757 },
      { id: 'do_st1', type: 'stone', amount: 2, x: 1975, y: 839 },
      { id: 'do_w2', type: 'water', amount: 2, x: 2395, y: 693 },
      { id: 'do_f2', type: 'fertilizer', amount: 2, x: 3034, y: 1744 },
      { id: 'do_c2', type: 'coin', amount: 40, x: 2820, y: 428 }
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
        x: 466,
        y: 1021,
        greeting:
          'Welcome at last, Sprouty! This twilight grove waits for six Magic Trees to rekindle its glow. Follow the lanterns and listen to the woodland spirits!'
      },
      {
        id: 'forest_keeper',
        name: 'Rowan the Forest Keeper',
        role: 'Elder Caretaker',
        spriteKey: 'npc_forest_keeper',
        portrait: './assets/characters/NPCs/Forest_Keeper.svg',
        x: 1680,
        y: 706,
        greeting:
          'Ancient roots run deep here. You will need your finest tractors, rakes, water, fertilizer, wood, and stone to awaken the final trees!'
      },
      {
        id: 'the_shadow',
        name: 'Umbra the Whisper',
        role: 'Riddle Spirit',
        spriteKey: 'npc_the_shadow',
        portrait: './assets/characters/NPCs/The_Shadow.svg',
        x: 2809,
        y: 658,
        greeting:
          'Do not fear the twilight, little gardener. Even shadows protect seeds that are waiting to shine...'
      },
      {
        id: 'merchant',
        name: 'Pip the Shopkeeper',
        role: 'Starlight Emporium',
        spriteKey: 'npc_merchant',
        portrait: './assets/characters/NPCs/Merchant.svg',
        x: 2369,
        y: 1338,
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
        x: 940,
        y: 1412,
        behavior: 'perch',
        greeting: 'Whooo-whooo! Look beside the glowing mushrooms and stone ruins!'
      },
      {
        id: 'fox',
        name: 'Lumen the Spirit Fox',
        spriteKey: 'animal_fox',
        portrait: './assets/characters/Animal_Characters/Fox.svg',
        x: 2063,
        y: 1409,
        behavior: 'prowl',
        greeting: 'The moonwell sparkles brightest when every magic seed takes root!'
      },
      {
        id: 'rabbit',
        name: 'Wisp the Moon Hare',
        spriteKey: 'animal_rabbit',
        portrait: './assets/characters/Animal_Characters/Rabbit.svg',
        x: 3298,
        y: 879,
        behavior: 'bounce',
        greeting: 'Hop! Check the stone bridges — the final Magic Seed awaits there!'
      }
    ],
    props: [
      { key: 'obj_lantern', x: 774, y: 1014, scale: 1.05 },
      { key: 'obj_mushroom_glow', x: 519, y: 1334, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 1459, y: 444, scale: 1 },
      { key: 'obj_glow_plant', x: 1542, y: 1748, scale: 1 },
      { key: 'obj_rock_mossy', x: 2346, y: 1661, scale: 1 },
      { key: 'obj_shop_stall', x: 2389, y: 1290, scale: 1.1 },
      { key: 'obj_mushroom_glow', x: 2735, y: 832, scale: 1.05 },
      { key: 'obj_glow_plant', x: 3332, y: 1691, scale: 1 },
      { key: 'obj_log_platform', x: 1980, y: 1750, scale: 1 }
    ],
    landforms: [
      { type: 'bridge', material: 'stone', x: 1180, y: 1009 },
      { type: 'bridge', material: 'stone', x: 3060, y: 1178 }
    ],
    waterSources: [
      { id: 'moonwell_1', x: 854, y: 1734, label: 'Moonwell Spring' },
      { id: 'moonwell_2', x: 2501, y: 385, label: 'Starlight Pool' }
    ],
    collectibles: [
      { id: 'ef_w1', type: 'water', amount: 3, x: 986, y: 768 },
      { id: 'ef_c1', type: 'coin', amount: 40, x: 1135, y: 999 },
      { id: 'ef_f1', type: 'fertilizer', amount: 3, x: 1380, y: 1407 },
      { id: 'ef_wd1', type: 'wood', amount: 2, x: 1920, y: 1810 },
      { id: 'ef_st1', type: 'stone', amount: 2, x: 2107, y: 1028 },
      { id: 'ef_pu1', type: 'power_up', amount: 1, x: 2737, y: 1369 },
      { id: 'ef_c2', type: 'coin', amount: 50, x: 3015, y: 1168 }
    ]
  }
];

export function getWorldById(worldId) {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}
