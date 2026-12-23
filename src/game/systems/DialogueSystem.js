import { getRegionName } from '../config.js';
import { ProgressionSystem } from './ProgressionSystem.js';
import { QuestSystem } from './QuestSystem.js';
import { FarmingSystem } from './FarmingSystem.js';

export const DialogueSystem = {
  buildDialogueForCharacter(character, world) {
    const activeMission = ProgressionSystem.getActiveMission(world.id);
    const lines = [];

    if (!activeMission) {
      lines.push(character.greeting);
      lines.push(`Every tree in ${world.name} is flourishing thanks to your care, Sprouty!`);
      return { speaker: character, lines, opensShop: !!character.opensShop };
    }

    const prog = ProgressionSystem.getMissionProgress(activeMission.id);
    const isClueGiver = activeMission.clueGiverId === character.id;

    if (character.opensShop) {
      lines.push(character.greeting);
      if (isClueGiver && !prog.seedCollected) {
        QuestSystem.recordClue(activeMission, character.name);
        lines.push(`By the way! Clue for ${activeMission.name}: "${activeMission.clueText}"`);
      } else {
        const prompt = FarmingSystem.getActionPrompt(activeMission);
        if (prompt.missingReason) {
          lines.push(`Tip for your current tree: ${prompt.missingReason}`);
        }
      }
      return { speaker: character, lines, opensShop: true };
    }

    if (isClueGiver) {
      if (!prog.seedCollected) {
        QuestSystem.recordClue(activeMission, character.name);
        lines.push(character.greeting);
        lines.push(`Here is a clue for the ${activeMission.seedName}: "${activeMission.clueText}"`);
      } else if (!prog.completed) {
        lines.push(`Great job finding the ${activeMission.seedName}!`);
        lines.push(
          `Head to the ${activeMission.name} plot (${getRegionName(world, activeMission.plotX, activeMission.plotY)}) and finish tending it.`
        );
      } else {
        lines.push(`Look how splendid ${activeMission.name} looks! You have a true green thumb!`);
      }
    } else {
      lines.push(character.greeting);
      const clueHolder =
        world.npcs.find((n) => n.id === activeMission.clueGiverId) ||
        world.animals.find((a) => a.id === activeMission.clueGiverId);
      if (!prog.clueFound && !prog.seedCollected && clueHolder) {
        lines.push(
          `Psst! Have you spoken with ${clueHolder.name} yet? They know where the ${activeMission.seedName} is hidden!`
        );
      } else if (!prog.seedCollected) {
        lines.push(
          `Keep searching around ${activeMission.seedLocation.landmark} — the ${activeMission.seedName} is waiting nearby!`
        );
      } else if (!prog.completed) {
        const nextStep = FarmingSystem.getNextStep(activeMission);
        const meta = FarmingSystem.getStepUIMeta(activeMission, nextStep);
        lines.push(`Next up for ${activeMission.name}: ${meta.label}!`);
      }
    }

    return {
      speaker: character,
      lines,
      opensShop: false
    };
  }
};
