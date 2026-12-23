export const EQUIPMENT_CATALOG = [
  {
    id: 'shovel',
    name: 'Garden Shovel',
    category: 'tools',
    price: 0,
    unlockWorld: 1,
    starter: true,
    icon: './assets/icons/Farming_Tools/Shovel.svg',
    description: 'Essential tool for digging neat planting holes in prepared soil.'
  },
  {
    id: 'watering_can',
    name: 'Watering Can',
    category: 'tools',
    price: 0,
    unlockWorld: 1,
    starter: true,
    icon: './assets/icons/Farming_Tools/Watering_Can.svg',
    description: 'Pours fresh water over seeds and saplings to help them grow.'
  },
  {
    id: 'gardening_gloves',
    name: 'Gardening Gloves',
    category: 'tools',
    price: 25,
    unlockWorld: 1,
    icon: './assets/icons/Farming_Tools/Gardening_Gloves.svg',
    description: 'Sturdy gloves that speed up clearing grass, weeds, and digging.'
  },
  {
    id: 'lawn_mower',
    name: 'Lawn Mower',
    category: 'tools',
    price: 45,
    unlockWorld: 1,
    icon: './assets/icons/Farming_Tools/Lawn_Mower.svg',
    description: 'Required to trim thick overgrown grass patches around fertile plots.'
  },
  {
    id: 'rake',
    name: 'Leaf Rake',
    category: 'tools',
    price: 60,
    unlockWorld: 2,
    icon: './assets/icons/Farming_Tools/Rake.svg',
    description: 'Clears tangled brush, seaweed, and heavy fallen leaves effortlessly.'
  },
  {
    id: 'plough',
    name: 'Hand Plough',
    category: 'tools',
    price: 85,
    unlockWorld: 2,
    icon: './assets/icons/Farming_Tools/Plough.svg',
    description: 'Breaks compacted sand, forest turf, and crusted soil before planting.'
  },
  {
    id: 'water_tank',
    name: 'Water Tank',
    category: 'machinery',
    price: 110,
    unlockWorld: 2,
    icon: './assets/icons/Machinery/Water_Tank.svg',
    description: 'Doubles water collected from ponds, springs, and desert oases (+2 per fill).'
  },
  {
    id: 'mowing_machine',
    name: 'Mowing Machine',
    category: 'machinery',
    price: 140,
    unlockWorld: 3,
    icon: './assets/icons/Machinery/Mowing_Machine.svg',
    description: 'Heavy-duty cutter that clears dense forest weeds and thorny brambles fast.'
  },
  {
    id: 'axe',
    name: 'Woodsman Axe',
    category: 'tools',
    price: 160,
    unlockWorld: 3,
    icon: './assets/icons/Farming_Tools/Axe.svg',
    description: 'Splits fallen branches and helps gather extra wood logs for tree stakes.'
  },
  {
    id: 'small_tractor',
    name: 'Small Tractor',
    category: 'machinery',
    price: 210,
    unlockWorld: 3,
    icon: './assets/icons/Machinery/Small_Tractor.svg',
    description: 'Clears rocky debris and tills tough mountain and forest soil in one pass.'
  },
  {
    id: 'tractor',
    name: 'Farm Tractor',
    category: 'machinery',
    price: 300,
    unlockWorld: 4,
    icon: './assets/icons/Farming_Tools/Tractor.svg',
    description: 'Powerful all-terrain tractor needed for heavy rocky boulders and deep tilling.'
  },
  {
    id: 'improved_tractor',
    name: 'Improved Tractor',
    category: 'machinery',
    price: 420,
    unlockWorld: 5,
    icon: './assets/icons/Machinery/Improved_Tractor.svg',
    description: 'Master machine that clears frozen roots, boulders, and desert hardpan instantly.'
  },
  {
    id: 'tool_upgrade',
    name: 'Master Tool Kit',
    category: 'upgrades',
    price: 240,
    unlockWorld: 4,
    icon: './assets/icons/Machinery/Tool_Upgrade.svg',
    description: 'Polished blades and handles: cuts farming action duration by 40%.'
  }
];

export const CONSUMABLE_SHOP_ITEMS = [
  {
    id: 'fertilizer',
    name: 'Organic Fertilizer',
    category: 'supplies',
    price: 15,
    unlockWorld: 1,
    grantAmount: 2,
    icon: './assets/icons/Farming_Tools/Fertilizer_Bag.svg',
    description: 'Pack of 2 rich compost bags required to nourish growing trees.'
  },
  {
    id: 'water',
    name: 'Spring Water Flask',
    category: 'supplies',
    price: 10,
    unlockWorld: 1,
    grantAmount: 3,
    icon: './assets/icons/Resources/Water_Droplet.svg',
    description: 'Adds 3 fresh water units to your supply — handy in dry worlds!'
  },
  {
    id: 'wood',
    name: 'Sturdy Wood Stakes',
    category: 'supplies',
    price: 18,
    unlockWorld: 2,
    grantAmount: 2,
    icon: './assets/icons/Resources/Wood_Log.svg',
    description: 'Pack of 2 timber stakes to support tall young trees against wind.'
  },
  {
    id: 'stone',
    name: 'Garden Border Stones',
    category: 'supplies',
    price: 20,
    unlockWorld: 4,
    grantAmount: 2,
    icon: './assets/icons/Resources/Stone.svg',
    description: 'Pack of 2 smooth stones used to protect mountain and oasis tree beds.'
  },
  {
    id: 'power_up',
    name: 'Sprout Surge Boost',
    category: 'supplies',
    price: 30,
    unlockWorld: 1,
    grantAmount: 1,
    icon: './assets/icons/Resources/Power_Up.svg',
    description: 'Grants 45 seconds of swift movement and instant farming energy!'
  }
];

export const RESOURCE_META = {
  water: {
    id: 'water',
    name: 'Fresh Water',
    icon: './assets/icons/Resources/Water_Droplet.svg',
    description: 'Collected from ponds, springs, and oases. Used with your Watering Can.'
  },
  fertilizer: {
    id: 'fertilizer',
    name: 'Fertilizer',
    icon: './assets/icons/Resources/Fertilizer.svg',
    description: 'Nutrient-rich compost found in bags or purchased at the Shop.'
  },
  wood: {
    id: 'wood',
    name: 'Wood Logs',
    icon: './assets/icons/Resources/Wood_Log.svg',
    description: 'Sturdy timber stakes used to brace young trees in windy regions.'
  },
  stone: {
    id: 'stone',
    name: 'Garden Stone',
    icon: './assets/icons/Resources/Stone.svg',
    description: 'Smooth stones used to build protective soil rings in harsh terrain.'
  },
  power_up: {
    id: 'power_up',
    name: 'Sprout Surge',
    icon: './assets/icons/Resources/Power_Up.svg',
    description: 'Activate from Inventory or HUD for a temporary speed & action boost.'
  }
};

export function getEquipmentById(id) {
  return EQUIPMENT_CATALOG.find((item) => item.id === id) || null;
}
