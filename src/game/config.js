export const GAME_WIDTH = 1920;
export const GAME_HEIGHT = 1080;
export const WORLD_WIDTH = 3600;
export const WORLD_HEIGHT = 2000;

// Walkable area: the tree border sits outside of it
export const PLAY_BOUNDS = { left: 110, top: 190, right: WORLD_WIDTH - 110, bottom: WORLD_HEIGHT - 90 };

// Entities are depth-sorted by the y of their feet, offset to stay above the ground
export const DEPTH = { GROUND: 0, WATER: 1, FLAT: 2, ENTITY: 10, EFFECTS: 5000 };

// The main trail winds from west to east; bridges in worlds.js are placed on it
export function getTrailY(x) {
  return 1000 + 180 * Math.sin((x / WORLD_WIDTH) * Math.PI * 3);
}

export function getRegionName(x, y) {
  const ns = y < WORLD_HEIGHT * 0.38 ? 'north' : y > WORLD_HEIGHT * 0.62 ? 'south' : '';
  const ew = x < WORLD_WIDTH / 3 ? 'west' : x > (WORLD_WIDTH * 2) / 3 ? 'east' : '';
  return ns || ew ? `in the ${ns}${ew}` : 'near the middle of the map';
}

export const ASSET_KEYS = {
  // Sprouty poses
  SPROUTY_IDLE: 'sprouty_idle',
  SPROUTY_WALK_1: 'sprouty_walk_1',
  SPROUTY_WALK_2: 'sprouty_walk_2',
  SPROUTY_RUN_1: 'sprouty_run_1',
  SPROUTY_RUN_2: 'sprouty_run_2',
  SPROUTY_DIG: 'sprouty_dig',
  SPROUTY_PLANT: 'sprouty_plant',
  SPROUTY_WATER: 'sprouty_water',
  SPROUTY_USE_TOOL: 'sprouty_use_tool',
  SPROUTY_INTERACT: 'sprouty_interact',
  SPROUTY_FRONT: 'sprouty_front',
  SPROUTY_BACK: 'sprouty_back'
};

export const COLORS = {
  INK: 0x231f20,
  CREAM: 0xfff8ec,
  LEAF: 0x6ea848,
  GOLD: 0xf6c83d,
  SKY: 0x5bb8e8,
  CORAL: 0xe56b55,
  MINT: 0x6fe0c8
};
