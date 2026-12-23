// Hand-painted diorama look: soft shading without outlines, vivid tops, lilac cliffs.
export const SHADE = 0x4a4058;

// Each world is split into regions that override its base look; `valley` is the floor of sunken ground.
// Trees may name one variant, as in 'obj_tree_round:5'.
export const THEMES = {
  farmland: {
    seaDeep: '#3f8fb5', seaMist: '#a9d3dc', top: '#7fb551', topLight: '#a8d168', scrub: '#5b8a45',
    beach: '#dcc27c', trail: '#ecd596', cliffLight: '#e3cbd6', cliffDark: '#8f69a8', rim: '#f5ac94',
    water: '#58b8d8', foliage: ['#8cc152', '#3f7d4c'], roof: '#8fc455', trees: ['obj_tree_round'], flowers: ['#fff6e0', '#ffcf4d', '#f58aa0'],
    ground: 'grass', soil: '#a0624e', kinds: ['oak', 'apple', 'birch', 'poplar', 'blossom', 'willow'],
    regions: [
      { top: '#a5c862', topLight: '#c9e07e', flowers: ['#ffb3c8', '#fff0f4', '#ff8fae'], trees: ['obj_tree_round:5', 'obj_tree_round:5', 'obj_tree_round:1'], decor: { obj_flower_patch: 7, obj_grass_tuft: 4, obj_beehive: 1, obj_bush: 2 } },
      { top: '#d6bf58', topLight: '#efdc84', scrub: '#a89440', trees: ['obj_tree_round:4'], decor: { obj_dry_grass: 9, obj_grass_tuft: 2, obj_barrel: 1, obj_pebbles: 1 } },
      { top: '#619a55', topLight: '#83b765', scrub: '#3f7345', trees: ['obj_tree_round:2', 'obj_tree_round:6', 'obj_tree_round:0'], decor: { obj_fern: 7, obj_mushroom_brown: 3, obj_rock_mossy: 2, obj_dead_branch: 2 } }
    ],
    valley: { top: '#5fa45c', topLight: '#8cc56a', scrub: '#3f7a4b', trees: ['obj_tree_round:6', 'obj_tree_round:2'], decor: { obj_fern: 6, obj_reeds: 3, obj_flower_patch: 5, obj_mushroom_brown: 2, obj_rock_mossy: 1 } },
    decor: { obj_grass_tuft: 5, obj_flower_patch: 4, obj_fern: 3, obj_bush: 3, obj_rock_small: 2, obj_rock_mossy: 1, obj_mushroom_brown: 1, obj_dead_branch: 1, obj_beehive: 1, obj_barrel: 1 }
  },
  island: {
    seaDeep: '#1fa3ad', seaMist: '#a4e0d8', top: '#ecca7c', topLight: '#f9e09c', scrub: '#79a552',
    beach: '#f7dda0', trail: '#fdeec4', cliffLight: '#f7d2b8', cliffDark: '#b8759a', rim: '#ffbf98',
    water: '#3dc9cc', foliage: ['#8ecb58', '#2f8a63'], roof: '#ee9a5a', trees: ['obj_palm_tree', 'obj_palm_tree', 'obj_tropical_plant'], flowers: ['#fff8e6', '#ff8f6e'],
    ground: 'sand', soil: '#c9925e', kinds: ['palm'],
    regions: [
      { ground: 'grass', top: '#9cc062', topLight: '#c2d878', scrub: '#5a9150', trees: ['obj_palm_tree', 'obj_tropical_plant', 'obj_tropical_plant'], decor: { obj_fern: 7, obj_bush: 3, obj_flower_patch: 4, obj_grass_tuft: 3 } },
      { top: '#f3c3a0', topLight: '#ffdcbf', scrub: '#c78f6e', trees: ['obj_palm_tree'], decor: { obj_shells: 6, obj_pebbles: 3, obj_rock_sand: 3, obj_dry_grass: 1 } },
      { top: '#cfc76c', topLight: '#e8e08e', scrub: '#8d9a4c', trees: ['obj_palm_tree'], decor: { obj_dry_grass: 7, obj_grass_tuft: 3, obj_flower_patch: 2, obj_dead_branch: 1 } }
    ],
    valley: { ground: 'grass', top: '#6fae68', topLight: '#a2cf78', scrub: '#3f8558', trees: ['obj_tropical_plant', 'obj_palm_tree'], decor: { obj_fern: 7, obj_flower_patch: 5, obj_bush: 2, obj_grass_tuft: 2 } },
    decor: { obj_dry_grass: 4, obj_fern: 3, obj_shells: 4, obj_rock_sand: 2, obj_flower_patch: 2, obj_bush: 2, obj_dead_branch: 2, obj_barrel: 1, obj_pebbles: 2 }
  },
  autumn_forest: {
    seaDeep: '#4a86a6', seaMist: '#e3c8ae', top: '#dc9d44', topLight: '#f0bc5c', scrub: '#b0602f',
    beach: '#dcae6a', trail: '#f2d294', cliffLight: '#e8c4c0', cliffDark: '#8f5a88', rim: '#f79a78',
    water: '#5fb0cc', foliage: ['#f0813c', '#a83c40'], roof: '#cf5a3c', trees: ['obj_autumn_tree'], flowers: ['#ee6c35', '#d8463c', '#ffd35c'],
    ground: 'leaves', soil: '#7d4a48', kinds: ['maple', 'golden', 'russet', 'bare'],
    regions: [
      { top: '#c96f3e', topLight: '#e58e50', scrub: '#8f3f32', trees: ['obj_autumn_tree:0', 'obj_autumn_tree:2'], decor: { obj_autumn_fern: 6, obj_mushroom_brown: 4, obj_dead_branch: 2 } },
      { top: '#e2bf58', topLight: '#f6dc80', scrub: '#ae8a38', trees: ['obj_autumn_tree:1', 'obj_autumn_tree:4', 'obj_autumn_tree:6'], decor: { obj_dry_grass: 7, obj_autumn_fern: 2, obj_pumpkin: 1, obj_pebbles: 1 } },
      { ground: 'grass', top: '#93a052', topLight: '#b6bf68', scrub: '#5c7440', trees: ['obj_pine_tree:0', 'obj_pine_tree:1', 'obj_pine_tree:2'], decor: { obj_fern: 6, obj_mushroom_brown: 3, obj_rock_small: 3, obj_dead_branch: 2 } }
    ],
    valley: { ground: 'grass', top: '#8b9b4e', topLight: '#b9bd62', scrub: '#5b6f3e', trees: ['obj_autumn_tree:1', 'obj_autumn_tree:3'], decor: { obj_fern: 5, obj_autumn_fern: 4, obj_reeds: 3, obj_mushroom_brown: 3 } },
    decor: { obj_autumn_fern: 5, obj_dry_grass: 3, obj_mushroom_brown: 3, obj_dead_branch: 2, obj_rock_small: 2, obj_pumpkin: 1, obj_barrel: 1, obj_pebbles: 2 }
  },
  mountain_valley: {
    seaDeep: '#3a7fbe', seaMist: '#bcdcf2', top: '#d3e8f4', topLight: '#f6fcff', scrub: '#5f9a94',
    beach: '#bcd3e0', trail: '#b9c3d8', cliffLight: '#ccd0f0', cliffDark: '#6467b0', rim: '#d8b4dc',
    water: '#63c0ec', foliage: ['#5fae90', '#276676'], roof: '#5f8fe0', trees: ['obj_pine_tree_snow', 'obj_pine_tree'], flowers: ['#ffffff', '#8fb4f0'],
    ground: 'snow', soil: '#8a7484', kinds: ['snowpine', 'snowpine', 'pine', 'frosted'],
    regions: [
      { ground: 'grass', top: '#9fca97', topLight: '#c6e4b2', scrub: '#5a9672', flowers: ['#ffffff', '#ffd76a', '#f59ac0'], trees: ['obj_pine_tree'], decor: { obj_flower_patch: 6, obj_heather: 4, obj_grass_tuft: 3, obj_fern: 2 } },
      { top: '#abd6f0', topLight: '#d3efff', scrub: '#5f9ab8', trees: ['obj_pine_tree_snow'], decor: { obj_crystals: 4, obj_frost_grass: 3, obj_rock_snow: 3 } },
      { top: '#c2bcd8', topLight: '#e0dcf0', scrub: '#7d84ac', trees: ['obj_pine_tree:4', 'obj_pine_tree_snow'], decor: { obj_rock_snow: 6, obj_pebbles: 5, obj_heather: 2, obj_dead_branch: 2 } }
    ],
    valley: { ground: 'grass', top: '#7dba84', topLight: '#aedb9c', scrub: '#478363', flowers: ['#ffffff', '#ffd76a', '#f59ac0'], trees: ['obj_pine_tree'], decor: { obj_flower_patch: 6, obj_fern: 5, obj_heather: 3, obj_reeds: 2 } },
    decor: { obj_frost_grass: 5, obj_heather: 4, obj_rock_snow: 4, obj_dead_branch: 1, obj_pebbles: 3, obj_crystals: 1 }
  },
  desert_oasis: {
    seaDeep: '#2f98a8', seaMist: '#f0d6ae', top: '#f0b760', topLight: '#fbd284', scrub: '#b98a3e',
    beach: '#f6cf88', trail: '#fbe3ac', cliffLight: '#f8c6a2', cliffDark: '#b8618a', rim: '#ff9f78',
    water: '#2fc2b0', foliage: ['#93c255', '#3f8658'], roof: '#e8764c', trees: ['obj_cactus', 'obj_cactus', 'obj_palm_tree'], flowers: ['#f0705c', '#ffe08a'],
    ground: 'dune', soil: '#b9764e', kinds: ['cactus', 'pear', 'palm'],
    regions: [
      { top: '#e08e5c', topLight: '#f2ac78', scrub: '#a85a40', trees: ['obj_cactus'], decor: { obj_rock_sand: 7, obj_pebbles: 4, obj_dead_branch: 2, obj_dry_grass: 2 } },
      { ground: 'grass', top: '#c3bb62', topLight: '#dfd884', scrub: '#838f45', trees: ['obj_palm_tree', 'obj_palm_tree', 'obj_cactus'], decor: { obj_dry_grass: 6, obj_grass_tuft: 4, obj_bush: 2, obj_fern: 2 } },
      { top: '#f2dcb4', topLight: '#fff0d2', scrub: '#c4a274', trees: ['obj_cactus'], decor: { obj_bones: 3, obj_pebbles: 5, obj_dry_grass: 3, obj_shells: 1 } }
    ],
    valley: { ground: 'grass', top: '#8fb25c', topLight: '#bdd27a', scrub: '#578848', trees: ['obj_palm_tree'], decor: { obj_fern: 5, obj_reeds: 4, obj_flower_patch: 4, obj_bush: 2, obj_grass_tuft: 3 } },
    decor: { obj_dry_grass: 6, obj_rock_sand: 4, obj_bones: 1, obj_dead_branch: 1, obj_pebbles: 3, obj_barrel: 1, obj_shells: 1 }
  },
  enchanted_forest: {
    seaDeep: '#3b4a9a', seaMist: '#a48ddc', top: '#3f9a90', topLight: '#5cbda2', scrub: '#2b6a78',
    beach: '#5f9aa8', trail: '#b7a0e4', cliffLight: '#b89ae6', cliffDark: '#5a3d9c', rim: '#e48cdc',
    water: '#4fe0e0', foliage: ['#c57ae6', '#5b3da8'], roof: '#9a68dc', trees: ['obj_magic_tree'], flowers: ['#7ff5d8', '#e0a0ff', '#fff59a'],
    ground: 'moss', soil: '#5a4a78', kinds: ['magic', 'moonwillow', 'parasol'],
    regions: [
      { top: '#7560b0', topLight: '#9a84d4', scrub: '#4c3b8c', trees: ['obj_magic_tree:0', 'obj_magic_tree:2'], decor: { obj_heather: 6, obj_moon_fern: 3, obj_crystals: 2 } },
      { top: '#468cbc', topLight: '#6cb6da', scrub: '#2f5f94', trees: ['obj_magic_tree:1', 'obj_magic_tree:6'], decor: { obj_crystals: 6, obj_moon_fern: 3, obj_pebbles: 2, obj_rock_small: 2 } },
      { top: '#a870ac', topLight: '#cc94c8', scrub: '#6f4588', trees: ['obj_magic_tree:3', 'obj_magic_tree:5'], decor: { obj_flower_patch: 5, obj_mushroom_brown: 4, obj_moon_fern: 3 } }
    ],
    valley: { top: '#2f7f8c', topLight: '#4fb0a4', scrub: '#1f5570', trees: ['obj_magic_tree:1', 'obj_magic_tree:3'], decor: { obj_moon_fern: 6, obj_crystals: 3, obj_reeds: 2, obj_heather: 3 } },
    decor: { obj_moon_fern: 5, obj_crystals: 3, obj_mushroom_brown: 2, obj_heather: 3, obj_rock_small: 2, obj_dead_branch: 1, obj_pebbles: 1 }
  }
};

// The country between the six lands of the last level
THEMES.grand_realm = {
  ...THEMES.farmland,
  seaDeep: '#3a83bc', seaMist: '#b3d9e8', top: '#86bd62', topLight: '#b4da7c', kinds: ['oak', 'blossom', 'willow', 'pine', 'golden'],
  regions: [
    { top: '#a3cb72', topLight: '#cbe494', flowers: ['#ffb3c8', '#ffd76a', '#ffffff'], trees: ['obj_tree_round:5', 'obj_tree_round:0'], decor: { obj_flower_patch: 8, obj_grass_tuft: 4, obj_bush: 2 } },
    { top: '#6fae74', topLight: '#98cb86', scrub: '#437a55', trees: ['obj_tree_round:6', 'obj_pine_tree:1'], decor: { obj_fern: 6, obj_flower_patch: 3, obj_rock_mossy: 2, obj_mushroom_brown: 2 } },
    { top: '#c4c76a', topLight: '#e2e08e', scrub: '#94954a', trees: ['obj_tree_round:4', 'obj_tree_round:1'], decor: { obj_dry_grass: 5, obj_grass_tuft: 4, obj_flower_patch: 4 } }
  ]
};

export const getTheme = (worldId) => THEMES[worldId] || THEMES.farmland;

const toRgb = (hex) => {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;

export function mix(a, b, t) {
  const rb = toRgb(b);
  return toHex(toRgb(a).map((v, i) => v + (rb[i] - v) * t));
}

export function alpha(hex, a) {
  return `rgba(${toRgb(hex).join(',')},${a})`;
}

// Boosts saturation slightly, then squeezes the range between plum shadow and warm white
function grade(hex) {
  const rgb = toRgb(hex);
  const lum = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
  const low = [52, 40, 72];
  const high = [255, 249, 238];
  return toHex(rgb.map((v, i) => low[i] + ((v + (lum - v) * -0.12) / 255) * (high[i] - low[i])));
}

/** Recolours a supplied SVG and drops its ink outlines, keeping open ink lines such as smiles. */
export function restyleSvg(source) {
  return source
    .replace(/<[a-z][^>]*>/gi, (tag) => {
      if (/id="[^"]*_Outline"/.test(tag)) {
        return tag.replace(/(fill|stroke)="#231f20"/g, '$1="none"');
      }
      if (/stroke="#231f20"/.test(tag) && /fill="#/.test(tag)) {
        return tag.replace('stroke="#231f20"', 'stroke="none"');
      }
      if (/stroke="#231f20"/.test(tag) && /fill="none"/.test(tag)) {
        return tag.replace('stroke="#231f20"', 'stroke="#231f20" stroke-opacity="0.4"');
      }
      return tag;
    })
    .replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, grade);
}

/** Same as load.svg, with the art restyled before it is rasterised. */
export function loadRestyledSvg(scene, key, url, size) {
  scene.load.svg(key, url, size);
  // Phaser's own Set, not a native one
  scene.load.list.each((file) => {
    if (file.key !== key || file.type !== 'svg' || file.restyled) return;
    file.restyled = true;
    const process = file.onProcess;
    file.onProcess = function () {
      this.xhrLoader = { responseText: restyleSvg(this.xhrLoader.responseText) };
      process.call(this);
    };
  });
}
