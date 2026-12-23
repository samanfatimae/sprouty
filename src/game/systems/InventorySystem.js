import { SaveSystem } from './SaveSystem.js';
import { getEquipmentById, CONSUMABLE_SHOP_ITEMS, EQUIPMENT_CATALOG } from '../data/items.js';
import { EconomySystem } from './EconomySystem.js';
import { ProgressionSystem } from './ProgressionSystem.js';

const CHEAT_RESOURCES = 99;

export const InventorySystem = {
  hasEquipment(toolId) {
    return this.getOwnedEquipment().includes(toolId);
  },

  getOwnedEquipment() {
    if (SaveSystem.cheatMode) return EQUIPMENT_CATALOG.map((item) => item.id);
    return SaveSystem.state.ownedEquipment;
  },

  getSelectedTool() {
    const { selectedTool } = SaveSystem.state;
    return this.hasEquipment(selectedTool) ? selectedTool : 'shovel';
  },

  selectTool(toolId) {
    if (!this.hasEquipment(toolId)) return false;
    SaveSystem.state.selectedTool = toolId;
    SaveSystem.save();
    return true;
  },

  getResourceCount(type) {
    if (SaveSystem.cheatMode) return CHEAT_RESOURCES;
    return SaveSystem.state.resources[type] || 0;
  },

  addResource(type, amount = 1) {
    if (!SaveSystem.state.resources[type]) {
      SaveSystem.state.resources[type] = 0;
    }
    SaveSystem.state.resources[type] += amount;
    SaveSystem.save();
    return SaveSystem.state.resources[type];
  },

  consumeResource(type, amount = 1) {
    if (this.getResourceCount(type) < amount) return false;
    if (SaveSystem.cheatMode) return true;
    SaveSystem.state.resources[type] -= amount;
    SaveSystem.save();
    return true;
  },

  isPowerUpActive() {
    return Date.now() < (SaveSystem.state.powerUpUntil || 0);
  },

  getPowerUpRemainingSeconds() {
    const ms = (SaveSystem.state.powerUpUntil || 0) - Date.now();
    return ms > 0 ? Math.ceil(ms / 1000) : 0;
  },

  activatePowerUp() {
    if (this.getResourceCount('power_up') <= 0) {
      return { ok: false, reason: 'No Sprout Surge Boosts in inventory.' };
    }
    this.consumeResource('power_up', 1);
    SaveSystem.state.powerUpUntil = Date.now() + 45000;
    SaveSystem.save();
    return { ok: true };
  },

  buyEquipment(equipmentId) {
    const item = getEquipmentById(equipmentId);
    if (!item) return { ok: false, reason: 'Unknown item.' };
    if (this.hasEquipment(equipmentId)) return { ok: false, reason: 'You already own this equipment.' };

    const unlockedCount = ProgressionSystem.getUnlockedWorldCount();
    if (item.unlockWorld > unlockedCount) {
      return { ok: false, reason: `Unlocks at World ${item.unlockWorld}.` };
    }
    if (!EconomySystem.canAfford(item.price)) {
      return { ok: false, reason: `Not enough coins! Need ${item.price} coins.` };
    }

    EconomySystem.spendCoins(item.price);
    SaveSystem.state.ownedEquipment.push(equipmentId);
    SaveSystem.state.selectedTool = equipmentId;
    SaveSystem.save();
    return { ok: true, item };
  },

  buyConsumable(consumableId) {
    const item = CONSUMABLE_SHOP_ITEMS.find((c) => c.id === consumableId);
    if (!item) return { ok: false, reason: 'Unknown supply.' };

    const unlockedCount = ProgressionSystem.getUnlockedWorldCount();
    if (item.unlockWorld > unlockedCount) {
      return { ok: false, reason: `Unlocks at World ${item.unlockWorld}.` };
    }
    if (!EconomySystem.canAfford(item.price)) {
      return { ok: false, reason: `Not enough coins! Need ${item.price} coins.` };
    }

    EconomySystem.spendCoins(item.price);
    this.addResource(item.id, item.grantAmount);
    return { ok: true, item };
  }
};
