import { SaveSystem } from './SaveSystem.js';

const CHEAT_COINS = 9999;

export const EconomySystem = {
  getCoins() {
    if (SaveSystem.cheatMode) return CHEAT_COINS;
    return SaveSystem.state.coins || 0;
  },

  addCoins(amount) {
    if (!amount || amount <= 0) return this.getCoins();
    SaveSystem.state.coins = (SaveSystem.state.coins || 0) + amount;
    SaveSystem.save();
    return SaveSystem.state.coins;
  },

  canAfford(price) {
    return this.getCoins() >= price;
  },

  spendCoins(price) {
    if (!this.canAfford(price)) return false;
    if (SaveSystem.cheatMode) return true;
    SaveSystem.state.coins -= price;
    SaveSystem.save();
    return true;
  }
};
