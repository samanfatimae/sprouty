import { THEMES } from '../art/palette.js';
import { LAYOUTS } from './layouts.js';

// The last level: all six worlds side by side on one continent, joined by a new Heartland and two mountains.
// Everything the six worlds contain is copied from worlds.js, so a change there shows up here too.

const PLACES = [
  ['autumn_forest', 200, 200], ['mountain_valley', 3500, 200], ['enchanted_forest', 11900, 200],
  ['farmland', 200, 5900], ['desert_oasis', 4400, 6500], ['island', 12100, 5200]
];
const at = Object.fromEntries(PLACES.map(([id, x, y]) => [id, { x, y }]));

const alpine = THEMES.mountain_valley;
const MEADOW = { ...alpine, ...alpine.regions[0] };
const ROCK = { ...alpine, ...alpine.regions[2] };
const SNOW = { ...alpine, trees: ['obj_pine_tree_snow'] };
const ASH = {
  ...THEMES.desert_oasis, barren: true, ground: 'sand', top: '#8d6f78', topLight: '#aa8a8c', scrub: '#5e4656', trail: '#c9a08e', cliffLight: '#b08c98', cliffDark: '#553553',
  rim: '#ff8a5c', flowers: ['#ff9a5c', '#ffd06a'], trees: ['obj_autumn_tree:5'], decor: { obj_dead_branch: 4, obj_pebbles: 6, obj_rock_small: 4, obj_dry_grass: 2 }
};

/**
 * One ledge of a mountain. `south` and `north` are its rims from west to east and `up` is its height above the lowlands;
 * how far each cliff drops follows from whatever lies below it, so ledges can overlap, pinch and merge like real rock.
 * `gate` is where the way up meets the southern rim: steps, or a rope ladder with `climb`.
 */
const SCORCHED = { ...ASH, barren: false, ground: 'grass', top: '#b3a06c', topLight: '#cfc184', scrub: '#7d6a4a', cliffLight: '#c2a2a4', trees: ['obj_autumn_tree:5', 'obj_autumn_tree:2', 'obj_pine_tree:4'] };
const ledge = (up, look, gate, south, north, more = {}) => ({ type: 'hill', up, look, gate, south, north, ...more });

// Two summits over a broad massif: the Little Sister in the west, and the crowned main peak in the east
const CLOUDSPIRE = [
  ledge(150, MEADOW, 10000,
    [[8330, 2350], [8420, 2800], [8700, 3090], [9050, 3010], [9330, 3250], [9700, 3480], [10000, 3440], [10350, 3470], [10620, 3240], [10950, 3330], [11300, 3180], [11560, 2780], [11640, 2330]],
    [[8380, 1950], [8700, 1650], [9300, 1560], [10000, 1500], [10700, 1560], [11300, 1680], [11600, 1980]]),
  ledge(360, MEADOW, 10900,
    [[10560, 2500], [10650, 2760], [10900, 2890], [11150, 2760], [11380, 2560], [11450, 2300]],
    [[10620, 2200], [11000, 2080], [11380, 2120]], { climb: true }),
  ledge(380, MEADOW, 9520,
    [[8620, 2330], [8720, 2640], [9000, 2760], [9260, 2650], [9520, 2790], [9760, 2640], [9800, 2330]],
    [[8680, 2060], [9000, 1950], [9400, 1930], [9740, 2050]]),
  ledge(700, ROCK, 9420,
    [[8820, 1560], [8900, 1900], [9150, 2140], [9420, 2060], [9700, 2230], [9980, 2420], [10250, 2330], [10480, 2130], [10800, 2210], [11050, 2010], [11230, 1650]],
    [[8900, 1300], [9300, 1120], [9900, 1060], [10600, 1080], [11150, 1330]], { climb: true }),
  ledge(960, SNOW, 9440,
    [[9000, 1400], [9080, 1590], [9300, 1690], [9520, 1590], [9600, 1370]],
    [[9080, 1200], [9300, 1130], [9530, 1200]]),
  ledge(1000, ROCK, 10200,
    [[9860, 1350], [9960, 1620], [10200, 1790], [10440, 1680], [10700, 1800], [10950, 1600], [11060, 1300]],
    [[9920, 1080], [10300, 940], [10800, 960], [11020, 1090]]),
  ledge(1300, SNOW, 10380,
    [[10060, 1060], [10140, 1210], [10380, 1270], [10620, 1330], [10860, 1230], [10900, 1040]],
    [[10130, 830], [10450, 730], [10830, 830]], { climb: true }),
  ledge(1580, SNOW, 10560,
    [[10300, 720], [10360, 850], [10560, 900], [10740, 830], [10790, 700]],
    [[10370, 590], [10560, 540], [10740, 590]])
];
const EMBER_PEAK = [
  ledge(170, SCORCHED, 5350,
    [[4480, 5280], [4560, 5700], [4850, 5920], [5100, 5820], [5350, 6040], [5650, 5960], [5900, 5780], [6120, 5380]],
    [[4560, 5020], [4900, 4840], [5500, 4800], [5980, 5000]]),
  ledge(420, ASH, 5080,
    [[4760, 5030], [4840, 5300], [5080, 5450], [5330, 5340], [5560, 5510], [5800, 5300], [5850, 5020]],
    [[4850, 4780], [5300, 4650], [5750, 4770]], { climb: true }),
  ledge(690, ASH, 5480,
    [[4980, 4700], [5060, 4900], [5280, 5000], [5480, 4920], [5620, 4680]],
    [[5050, 4490], [5300, 4410], [5560, 4500]], { crater: { x: 5270, y: 4680, rx: 170, ry: 85 } })
];
const SUMMIT = { x: 10560, y: 760, up: 1580 };

// Table mountains with no way up: only a glider gets there
const PERCHES = [
  { type: 'hill', x: 11150, y: 5130, w: 250, h: 150, drop: 300, sealed: true, look: { ...THEMES.enchanted_forest } },
  { type: 'hill', x: 6750, y: 5000, w: 190, h: 120, drop: 240, sealed: true, look: MEADOW }
];

export const GRAND_LAYOUT = {
  width: 17500,
  height: 9500,
  land: [
    [7600, 5350, 4300, 900], [7400, 6500, 900, 800], [3300, 5150, 900, 500], [3000, 5950, 950, 620], [5300, 5700, 1500, 1250], [8000, 4500, 750, 800],
    [10000, 2700, 2350, 2500], [11700, 3900, 850, 850], [12250, 6000, 1050, 700], [9100, 5900, 1200, 640]
  ],
  trails: [
    [[7600, 5700], [8200, 5480], [8900, 5350], [9500, 4900], [9950, 4350], [10000, 3850]],
    [[8200, 5480], [7500, 5700], [6900, 6150], [6350, 6500], [5300, 6560], [4350, 6200], [3500, 5950], [2900, 6250], [2700, 6800], [2700, 7259]],
    [[3500, 5950], [3350, 5450], [3050, 5120], [2600, 4900], [2050, 4640], [1950, 4620]],
    [[8200, 5480], [8020, 4950], [7900, 4300], [7560, 3630]],
    [[7500, 5700], [7450, 6300], [7250, 6950], [6950, 7730]],
    [[8900, 5350], [9800, 5480], [10700, 5640], [11600, 5800], [12500, 6000], [13250, 6160]],
    [[9950, 4350], [10900, 4420], [11700, 4050], [12150, 3400], [12280, 2760]]
  ],
  embeds: PLACES.map(([id, x, y]) => ({ id, x, y, layout: LAYOUTS[id] }))
};

const SHOP = { x: 8420, y: 5190 };

export function createGrandRealm(worlds) {
  const lands = PLACES.map(([id, x, y]) => ({ world: worlds.find((w) => w.id === id), id, x, y }));
  const copy = (list) => lands.flatMap((land) => land.world[list].map((item) => ({ ...item, ...(item.id && { id: `${land.id}_${item.id}` }), x: item.x + land.x, y: item.y + land.y })));
  return {
    id: 'grand_realm',
    order: worlds.length + 1,
    name: 'The Grand Realm',
    subtitle: 'All six lands on one great continent, beneath a mountain you can climb and glide from.',
    description: 'Cross every land in changing seasons and weather, climb Cloudspire, and plant one tree from each corner of the world.',
    envFolder: 'Enchanted_Forest',
    envPrefix: 'Enchanted_Forest',
    treeSpecies: 'Every kind',
    themeColor: '#5a9a6a',
    skyTint: '#9ad0e8',
    musicKey: 'farmland',
    completionBonus: 1000,
    layout: GRAND_LAYOUT,
    seasons: true,
    glider: true,
    lands: [
      { name: 'Cloudspire', on: true, x: 8250, y: 600, width: 3500, height: 3300 },
      { name: 'Ember Peak', on: true, x: 4350, y: 4600, width: 1900, height: 1900 },
      ...lands.map(({ world, x, y }) => ({ name: `the ${world.name}`, x, y, width: world.layout.width, height: world.layout.height }))
    ],
    // Trees the player raised in the six worlds stand here fully grown
    embeds: lands.map(({ id, x, y }) => ({ id, x, y })),
    npcs: [
      {
        id: 'merchant', name: 'Pip the Shopkeeper', role: 'Heartland Market', spriteKey: 'npc_merchant', portrait: './assets/characters/NPCs/Merchant.svg',
        x: SHOP.x - 20, y: SHOP.y + 48, opensShop: true,
        greeting: 'All roads lead to the Heartland! I have a stall in every land now, and the same good tools in each of them.'
      },
      {
        id: 'sky_guide', name: 'Wren the Sky Pilot', role: 'Glider Maker', spriteKey: 'npc_explorer', portrait: './assets/characters/NPCs/Explorer.svg', x: 10330, y: 4010,
        greeting: 'That is Cloudspire up there! Take the steps and rope ladders to any ledge, then open your leaf glider. Steer with the arrows, ride the swirling warm air to climb, and fly through the golden rings for coins!'
      },
      {
        id: 'season_keeper', name: 'Luma the Season Keeper', role: 'Voice of the Bell', spriteKey: 'npc_fairy', portrait: './assets/characters/NPCs/Fairy.svg', x: 8960, y: 5010,
        greeting: 'Spring, summer, autumn, winter: here they follow one another before your eyes. Ring the Season Bell beside me if you cannot wait for the next one! And when it rains, your watering can fills all by itself.'
      },
      ...copy('npcs')
    ],
    animals: [
      { id: 'summit_owl', name: 'Old Hoot of the Summit', spriteKey: 'animal_owl', portrait: './assets/characters/Animal_Characters/Owl.svg', x: 10400, y: 780, behavior: 'perch', greeting: 'Whooo made it all the way up? You can see every land from here. Now spread your leaf and fly!' },
      ...copy('animals')
    ],
    props: [
      { key: 'obj_shop_stall', ...SHOP, scale: 1.1 },
      { key: 'obj_cabin', x: 8640, y: 4920, scale: 1.05 },
      { key: 'obj_campfire', x: 8800, y: 5110, scale: 1 },
      { key: 'obj_windmill', x: 9900, y: 5230, scale: 1 },
      { key: 'obj_stone_arch_ruin', x: 9200, y: 1470, scale: 0.85 },
      { key: 'obj_cave_entrance', x: 9080, y: 2520, scale: 0.9 },
      { key: 'obj_campfire', x: 8860, y: 2560, scale: 0.9 },
      ...copy('props')
    ],
    landforms: [...CLOUDSPIRE, ...EMBER_PEAK, ...PERCHES, ...copy('landforms')],
    waterSources: [{ id: 'heartland_well', x: 10050, y: 5850, label: 'Heartland Spring' }, ...copy('waterSources')],
    collectibles: [
      { id: 'summit_power', type: 'power_up', amount: 2, x: 10470, y: 820 },
      { id: 'ember_coins', type: 'coin', amount: 80, x: 5500, y: 4790 },
      { id: 'perch_coins', type: 'coin', amount: 100, x: 6700, y: 5010 },
      { id: 'perch_gift', type: 'power_up', amount: 1, x: 6820, y: 4990 },
      { id: 'cloud_1', type: 'coin', amount: 40, x: 9720, y: 3230 }, { id: 'cloud_2', type: 'stone', amount: 4, x: 11240, y: 2440 },
      { id: 'cloud_3', type: 'wood', amount: 4, x: 11330, y: 2920 }, { id: 'cloud_4', type: 'coin', amount: 60, x: 9430, y: 1420 },
      { id: 'cloud_5', type: 'fertilizer', amount: 4, x: 10130, y: 1480 },
      ...copy('collectibles')
    ],
    extras: [{ id: 'season_bell', kind: 'bell', x: 9130, y: 4960, clear: 180 }],
    // Columns of rising air, on the plane of the lowest ground
    thermals: [
      [10000, 4500], [7900, 5000], [12100, 4600], [3400, 5300], [2100, 7300], [5700, 7900], [9300, 7600], [14600, 5700], [16000, 7300], [14500, 2600], [5700, 2500], [1800, 2700], [6300, 6250]
    ].map(([x, y]) => ({ x, y })),
    // Flight paths from the summit: where they end, and how many rings mark the way
    ringPaths: [[2100, 7000], [1900, 3200], [5400, 3900], [8000, 7600], [14400, 6000], [14500, 2700], [11150, 5400]].map(([x, y]) => ({ from: [SUMMIT.x, SUMMIT.y + SUMMIT.up, SUMMIT.up], to: [x, y], rings: 7 })),
    // Bare peaks too steep to climb: they crown the summits and line up into a range beside the massif
    crags: [
      [10560, 640, 330, 430, 1], [9300, 1250, 330, 350, 1], [9740, 1270, 330, 470, 1], [10970, 1230, 200, 320, 1], [11120, 1560, 190, 270], [8760, 2140, 270, 330], [11510, 2230, 210, 330],
      [8130, 2380, 420, 520], [8010, 1870, 460, 640, 1], [8420, 1560, 520, 700, 1], [11870, 1900, 480, 640, 1], [11640, 1390, 460, 620, 1], [11960, 2520, 320, 390],
      [4330, 5150, 320, 400], [6190, 5130, 300, 420]
    ].map(([x, y, w, h, snow]) => ({ x, y, w, h, snow: Boolean(snow) })),
    // Water, or lava, spilling over a southern rim into a pool below: the height of the ledge says which rim
    falls: [{ x: 10110, up: 700, width: 74 }, { x: 10700, up: 1300, width: 46 }, { x: 5210, up: 690, width: 58, lava: true }]
  };
}

const spot = (id, x, y) => ({ x: at[id].x + x, y: at[id].y + y });

/** One tree from every land, planted together in the Heartland. The last two need the mountain and the glider. */
export function createGrandMissions(worlds, buildMission) {
  const beside = (id, key, landmark, nth = 0) => {
    const prop = worlds.find((w) => w.id === id).props.filter((p) => p.key === key)[nth];
    return { ...spot(id, prop.x + 125, prop.y + 8), landmark };
  };
  const all = ['clear', 'till', 'dig', 'plant', 'water', 'fertilize', 'stake', 'stone_ring'];
  return [
    {
      name: 'Homecoming Oak', species: 'Oak', biome: 'farmland', seedName: 'Homecoming Acorn', clueGiverId: 'farmland_farmer', seedLocation: beside('farmland', 'obj_windmill', 'Old Windmill'),
      clueText: 'Remember the old windmill in Sunny Farmland, down in the southwest? An acorn from your very first oak rolled up beside it!', hintText: 'Follow the western trail to Sunny Farmland and search beside the windmill.', steps: all.slice(0, 5), rewardCoins: 320
    },
    {
      name: 'Tidecaller Palm', species: 'Palm', biome: 'island', seedName: 'Tidecaller Coconut', clueGiverId: 'island_fisherman', seedLocation: beside('island', 'obj_starfish', 'Lagoon Starfish'),
      clueText: 'The tide left one last coconut on the ring island in the southeast, right by the bright starfish!', hintText: 'Take the eastern trail to the Tropical Island and search near the first starfish.', steps: all.slice(0, 6), rewardCoins: 340
    },
    {
      name: 'Everember Maple', species: 'Maple', biome: 'autumn_forest', seedName: 'Everember Samara', clueGiverId: 'autumn_forest_forest_keeper', seedLocation: beside('autumn_forest', 'obj_lantern', 'Forest Lantern'),
      clueText: 'Far up the Autumn Forest trail, past the long bridge, a samara glows by the lantern.', hintText: 'Head northwest to the Autumn Forest, cross its bridge and search by the lantern.', steps: all.slice(0, 7), rewardCoins: 360
    },
    {
      name: 'Mirage King Cactus', species: 'Cactus', biome: 'desert_oasis', seedName: 'Mirage King Seed', clueGiverId: 'desert_oasis_mysterious_guide', seedLocation: { ...beside('desert_oasis', 'obj_stone_arch_ruin', 'Desert Arch'), x: at.desert_oasis.x + worlds.find((w) => w.id === 'desert_oasis').props.find((p) => p.key === 'obj_stone_arch_ruin').x },
      clueText: 'Under the stone arch in the southern dunes sleeps the seed of a king.', hintText: 'Go south to the Desert Oasis and search inside the stone arch.', steps: all, rewardCoins: 400
    },
    {
      name: 'Crown of Cloudspire', species: 'Pine', biome: 'mountain_valley', seedName: 'Cloud Cone', clueGiverId: 'sky_guide', seedLocation: { x: 10640, y: 790, landmark: 'Cloudspire Summit' },
      clueText: 'The Cloud Cone lies on the very top of Cloudspire! Climb ledge by ledge to reach it, then glide back down.', hintText: 'Climb the steps and rope ladders of Cloudspire, right to the summit. Glide down afterwards!', steps: all, rewardCoins: 500
    },
    {
      name: 'Heart of the World', species: 'Magic', biome: 'enchanted_forest', seedName: 'Skyheart Seed', clueGiverId: 'season_keeper', seedLocation: { x: 11210, y: 5140, landmark: 'Sky Perch' }, byAir: true,
      clueText: 'On the violet table mountain east of here no path leads up. Only somebody who comes from the sky can pick up the Skyheart Seed.', hintText: 'Climb Cloudspire, open your glider and land on the violet Sky Perch to the south.', steps: all, rewardCoins: 700
    }
  ].map((m, i) => ({
    ...buildMission({ id: `grand_${i + 1}`, worldId: 'grand_realm', index: i + 1, obstacle: 'hardpan', clearTool: 'improved_tractor', plotX: [8450, 8860, 9270, 9680, 8860, 9270][i], plotY: [5790, 5740, 5740, 5790, 6060, 6060][i], ...m }),
    biome: m.biome,
    byAir: Boolean(m.byAir)
  }));
}
