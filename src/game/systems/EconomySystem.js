import { SaveSystem } from './SaveSystem.js';

export const EconomySystem = {
  getCoins() {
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
    SaveSystem.state.coins -= price;
    SaveSystem.save();
    return true;
  }
};
