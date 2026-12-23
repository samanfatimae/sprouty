import { WORLDS } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';

const SAVE_KEY = 'sprouty_game_save_v1';

export function createInitialMissionProgress() {
  return {
    clueFound: false,
    seedCollected: false,
    completedSteps: [],
    growthStage: 0, // 0=empty, 1=seed, 2=germinating, 3=sapling, 4=young, 5=mature
    completed: false,
    rewardClaimed: false
  };
}

export function createDefaultState() {
  const missionProgress = {};
  const currentMissionByWorld = {};

  for (const world of WORLDS) {
    const missions = getMissionsForWorld(world.id);
    currentMissionByWorld[world.id] = missions[0]?.id || null;
    for (const m of missions) {
      missionProgress[m.id] = createInitialMissionProgress();
    }
  }

  return {
    version: 1,
    hasStarted: false,
    currentWorldId: 'farmland',
    unlockedWorlds: ['farmland'],
    completedWorlds: [],
    coins: 20,
    resources: {
      water: 3,
      fertilizer: 1,
      wood: 0,
      stone: 0,
      power_up: 1
    },
    ownedEquipment: ['shovel', 'watering_can'],
    selectedTool: 'shovel',
    discoveredSeeds: [], // array of mission ids whose seed was discovered
    collectedNodes: [], // array of collectible node ids
    discoveredClues: [], // array of { missionId, speakerName, text }
    missionProgress,
    currentMissionByWorld,
    powerUpUntil: 0,
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      cheatMode: false,
      haptics: true,
      touchControls: 'auto' // 'auto' | 'on' | 'off'
    }
  };
}

class SaveSystemClass {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  /**
   * Cheat mode is layered over the save by the other systems instead of being written into it,
   * so switching it off brings back what the player really earned.
   */
  get cheatMode() {
    return this.state.settings.cheatMode === true;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      try {
        fn(this.state);
      } catch (err) {
        console.error('State listener error:', err);
      }
    }
  }

  hasSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.hasStarted);
    } catch {
      return false;
    }
  }

  load() {
    const fallback = createDefaultState();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;

      // Deep-merge safely so newly added worlds/missions/fields never break old saves
      // Finishing a world opens the next one, also when that next one was added to the game later
      const unlockedWorlds = WORLDS.filter((w, i) => (parsed.unlockedWorlds || fallback.unlockedWorlds).includes(w.id) || (parsed.completedWorlds || []).includes(WORLDS[i - 1]?.id)).map((w) => w.id);

      return {
        ...fallback,
        ...parsed,
        unlockedWorlds,
        resources: { ...fallback.resources, ...(parsed.resources || {}) },
        settings: { ...fallback.settings, ...(parsed.settings || {}) },
        missionProgress: { ...fallback.missionProgress, ...(parsed.missionProgress || {}) },
        currentMissionByWorld: {
          ...fallback.currentMissionByWorld,
          ...(parsed.currentMissionByWorld || {})
        }
      };
    } catch (err) {
      console.warn('Could not parse Sprouty save data, using fresh state.', err);
      return fallback;
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('Failed to save Sprouty progress to LocalStorage:', err);
    }
    this.notify();
  }

  resetNewGame() {
    const prevSettings = { ...(this.state?.settings || {}) };
    this.state = createDefaultState();
    this.state.hasStarted = true;
    this.state.settings = { ...this.state.settings, ...prevSettings };
    this.save();
    return this.state;
  }

  markStarted() {
    if (!this.state.hasStarted) {
      this.state.hasStarted = true;
      this.save();
    }
  }

  updateSettings(partial) {
    this.state.settings = { ...this.state.settings, ...partial };
    this.save();
  }
}

export const SaveSystem = new SaveSystemClass();
