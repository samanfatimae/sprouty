import { SaveSystem } from './SaveSystem.js';
import { ProgressionSystem } from './ProgressionSystem.js';
import { getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { buildMissionObjectives } from '../data/quests.js';

export const QuestSystem = {
  recordClue(mission, speakerName, text = mission.clueText) {
    const prog = ProgressionSystem.getMissionProgress(mission.id);
    if (!prog.clueFound) {
      prog.clueFound = true;
      const already = SaveSystem.state.discoveredClues.some((c) => c.missionId === mission.id);
      if (!already) {
        SaveSystem.state.discoveredClues.push({
          missionId: mission.id,
          speakerName,
          text
        });
      }
      SaveSystem.save();
      return true;
    }
    return false;
  },

  collectSeed(mission) {
    const prog = ProgressionSystem.getMissionProgress(mission.id);
    if (prog.seedCollected) return false;
    prog.seedCollected = true;
    prog.clueFound = true;
    if (!SaveSystem.state.discoveredSeeds.includes(mission.id)) {
      SaveSystem.state.discoveredSeeds.push(mission.id);
    }
    SaveSystem.save();
    return true;
  },

  getCurrentHUDQuest(worldId) {
    const world = getWorldById(worldId);
    const mission = ProgressionSystem.getActiveMission(worldId);
    if (!mission) return null;
    const prog = ProgressionSystem.getMissionProgress(mission.id);
    const objectives = buildMissionObjectives(mission, prog, world);
    const completedCount = ProgressionSystem.getWorldCompletedCount(worldId);
    const totalCount = getMissionsForWorld(worldId).length;

    return {
      world,
      mission,
      progress: prog,
      objectives,
      completedCount,
      totalCount
    };
  }
};
