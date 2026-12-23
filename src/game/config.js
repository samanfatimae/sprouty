export const GAME_WIDTH = 1920;
export const GAME_HEIGHT = 1080;
export const SEA_MARGIN = { x: 560, y: 440 }; // open water around the world
export const CAMERA_ZOOM = 0.8;

// Entities are depth-sorted by the y of their feet, offset to stay above the ground
export const DEPTH = { GROUND: 0, WATER: 1, FLAT: 2, ENTITY: 10, EFFECTS: 5000 };

/** Where something is, in words. The Grand Realm goes by the names of its lands. */
export function getRegionName({ layout, lands }, x, y) {
  const land = lands?.find((l) => x > l.x && y > l.y && x < l.x + l.width && y < l.y + l.height);
  if (lands) return land ? `${land.on ? 'on' : 'in'} ${land.name}` : 'in the Heartland';
  const ns = y < layout.height * 0.36 ? 'north' : y > layout.height * 0.64 ? 'south' : '';
  const ew = x < layout.width * 0.33 ? 'west' : x > layout.width * 0.67 ? 'east' : '';
  return ns || ew ? `in the ${ns}${ew}` : 'near the middle of the map';
}

export const COLORS = {
  INK: 0x231f20,
  CREAM: 0xfff8ec,
  LEAF: 0x6ea848,
  GOLD: 0xf6c83d,
  SKY: 0x5bb8e8,
  CORAL: 0xe56b55,
  MINT: 0x6fe0c8
};
