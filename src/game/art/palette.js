// Hand-painted diorama look: soft shading without outlines, vivid tops, lilac cliffs.
export const SHADE = 0x4a4058;

export const THEMES = {
  farmland: {
    seaDeep: '#3f8fb5', seaMist: '#a9d3dc', top: '#7fb551', topLight: '#a8d168', scrub: '#5b8a45',
    beach: '#dcc27c', trail: '#ecd596', cliffLight: '#e3cbd6', cliffDark: '#8f69a8', rim: '#f5ac94',
    water: '#58b8d8', foliage: ['#8cc152', '#3f7d4c'], roof: '#8fc455', trees: ['obj_tree_round'], flowers: ['#fff6e0', '#ffcf4d', '#f58aa0']
  },
  island: {
    seaDeep: '#1fa3ad', seaMist: '#a4e0d8', top: '#ecca7c', topLight: '#f9e09c', scrub: '#79a552',
    beach: '#f7dda0', trail: '#fdeec4', cliffLight: '#f7d2b8', cliffDark: '#b8759a', rim: '#ffbf98',
    water: '#3dc9cc', foliage: ['#8ecb58', '#2f8a63'], roof: '#ee9a5a', trees: ['obj_palm_tree'], flowers: ['#fff8e6', '#ff8f6e']
  },
  autumn_forest: {
    seaDeep: '#4a86a6', seaMist: '#e3c8ae', top: '#dc9d44', topLight: '#f0bc5c', scrub: '#b0602f',
    beach: '#dcae6a', trail: '#f2d294', cliffLight: '#e8c4c0', cliffDark: '#8f5a88', rim: '#f79a78',
    water: '#5fb0cc', foliage: ['#f0813c', '#a83c40'], roof: '#cf5a3c', trees: ['obj_autumn_tree'], flowers: ['#ee6c35', '#d8463c', '#ffd35c']
  },
  mountain_valley: {
    seaDeep: '#3a7fbe', seaMist: '#bcdcf2', top: '#d3e8f4', topLight: '#f6fcff', scrub: '#5f9a94',
    beach: '#bcd3e0', trail: '#b9c3d8', cliffLight: '#ccd0f0', cliffDark: '#6467b0', rim: '#d8b4dc',
    water: '#63c0ec', foliage: ['#5fae90', '#276676'], roof: '#5f8fe0', trees: ['obj_pine_tree_snow', 'obj_pine_tree'], flowers: ['#ffffff', '#8fb4f0']
  },
  desert_oasis: {
    seaDeep: '#2f98a8', seaMist: '#f0d6ae', top: '#f0b760', topLight: '#fbd284', scrub: '#b98a3e',
    beach: '#f6cf88', trail: '#fbe3ac', cliffLight: '#f8c6a2', cliffDark: '#b8618a', rim: '#ff9f78',
    water: '#2fc2b0', foliage: ['#93c255', '#3f8658'], roof: '#e8764c', trees: ['obj_cactus', 'obj_rock_large'], flowers: ['#f0705c', '#ffe08a']
  },
  enchanted_forest: {
    seaDeep: '#3b4a9a', seaMist: '#a48ddc', top: '#3f9a90', topLight: '#5cbda2', scrub: '#2b6a78',
    beach: '#5f9aa8', trail: '#b7a0e4', cliffLight: '#b89ae6', cliffDark: '#5a3d9c', rim: '#e48cdc',
    water: '#4fe0e0', foliage: ['#c57ae6', '#5b3da8'], roof: '#9a68dc', trees: ['obj_magic_tree'], flowers: ['#7ff5d8', '#e0a0ff', '#fff59a']
  }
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
