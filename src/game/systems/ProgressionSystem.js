import { WORLDS } from '../data/worlds.js';
import { getMissionsForWorld, getMissionById } from '../data/trees.js';
import { SaveSystem, createInitialMissionProgress } from './SaveSystem.js';
import { EconomySystem } from './EconomySystem.js';

export const ProgressionSystem = {
  isWorldUnlocked(worldId) {
    return SaveSystem.cheatMode || SaveSystem.state.unlockedWorlds.includes(worldId);
  },

  getUnlockedWorldCount() {
    return SaveSystem.cheatMode ? WORLDS.length : SaveSystem.state.unlockedWorlds.length;
  },

  isWorldCompleted(worldId) {
    return SaveSystem.state.completedWorlds.includes(worldId);
  },

  getWorldCompletedCount(worldId) {
    const missions = getMissionsForWorld(worldId);
    return missions.filter((m) => SaveSystem.state.missionProgress[m.id]?.completed).length;
  },

  getActiveMission(worldId) {
    const missions = getMissionsForWorld(worldId);
    const savedId = SaveSystem.state.currentMissionByWorld[worldId];
    if (savedId) {
      const m = getMissionById(savedId);
      if (m && !SaveSystem.state.missionProgress[m.id]?.completed) {
        return m;
      }
    }
    const firstIncomplete = missions.find((m) => !SaveSystem.state.missionProgress[m.id]?.completed);
    return firstIncomplete || missions[missions.length - 1] || null;
  },

  setActiveMission(mission) {
    SaveSystem.state.currentMissionByWorld[mission.worldId] = mission.id;
    SaveSystem.save();
  },

  getMissionProgress(missionId) {
    if (!SaveSystem.state.missionProgress[missionId]) {
      SaveSystem.state.missionProgress[missionId] = createInitialMissionProgress();
    }
    return SaveSystem.state.missionProgress[missionId];
  },

  completeMission(mission) {
    const prog = this.getMissionProgress(mission.id);
    const wasAlreadyCompleted = prog.completed;
    prog.completed = true;
    prog.growthStage = 5;

    let awardedCoins = 0;
    if (!prog.rewardClaimed) {
      prog.rewardClaimed = true;
      awardedCoins = mission.rewardCoins;
      EconomySystem.addCoins(awardedCoins);
    }

    // Advance active mission pointer to the next uncompleted mission in this world
    const worldMissions = getMissionsForWorld(mission.worldId);
    const nextMission = worldMissions.find((m) => !this.getMissionProgress(m.id).completed);
    if (nextMission) {
      SaveSystem.state.currentMissionByWorld[mission.worldId] = nextMission.id;
    }

    // Check if all 6 trees in this world are now complete
    let worldJustCompleted = false;
    let newlyUnlockedWorld = null;
    let worldBonusCoins = 0;

    const allComplete = worldMissions.every((m) => this.getMissionProgress(m.id).completed);
    if (allComplete && !SaveSystem.state.completedWorlds.includes(mission.worldId)) {
      SaveSystem.state.completedWorlds.push(mission.worldId);
      worldJustCompleted = true;

      const worldIdx = WORLDS.findIndex((w) => w.id === mission.worldId);
      const currentWorld = WORLDS[worldIdx];
      if (currentWorld?.completionBonus) {
        worldBonusCoins = currentWorld.completionBonus;
        EconomySystem.addCoins(worldBonusCoins);
      }
      const nextWorld = WORLDS[worldIdx + 1];
      if (nextWorld && !SaveSystem.state.unlockedWorlds.includes(nextWorld.id)) {
        SaveSystem.state.unlockedWorlds.push(nextWorld.id);
        newlyUnlockedWorld = nextWorld;
      }
    }

    SaveSystem.save();
    return {
      wasAlreadyCompleted,
      awardedCoins,
      nextMission: nextMission || null,
      worldJustCompleted,
      worldBonusCoins,
      newlyUnlockedWorld
    };
  },

  restartCurrentMission(worldId) {
    const active = this.getActiveMission(worldId);
    if (!active) return null;
    const prog = this.getMissionProgress(active.id);
    if (prog.completed) {
      // Do not erase completed progress or duplicate rewards
      return null;
    }
    // Reset only this active uncompleted mission's farming steps & seed state
    SaveSystem.state.missionProgress[active.id] = createInitialMissionProgress();
    SaveSystem.state.discoveredSeeds = SaveSystem.state.discoveredSeeds.filter((id) => id !== active.id);
    SaveSystem.state.discoveredClues = SaveSystem.state.discoveredClues.filter(
      (c) => c.missionId !== active.id
    );
    SaveSystem.save();
    return active;
  },

  getTotalCompletedTrees() {
    return Object.values(SaveSystem.state.missionProgress).filter((p) => p.completed).length;
  }
};
