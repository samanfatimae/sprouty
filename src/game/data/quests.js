import { getEquipmentById } from './items.js';

export const STEP_LABELS = {
  clear: 'Clear the overgrown plot',
  till: 'Till & loosen tough soil',
  dig: 'Dig a planting hole (Shovel)',
  plant: 'Plant the discovered seed',
  water: 'Water the tree (Watering Can + Water)',
  fertilize: 'Apply Fertilizer',
  stake: 'Support with Wood Stakes',
  stone_ring: 'Build protective Stone Ring'
};

export function getStepDescription(mission, step) {
  if (step === 'clear') {
    if (mission.clearTool) {
      const tool = getEquipmentById(mission.clearTool);
      return `Clear obstacle (${tool ? tool.name : mission.clearTool})`;
    }
    return 'Clear tall grass';
  }
  if (step === 'till') {
    const tool = getEquipmentById(mission.clearTool || 'plough');
    return `Till hard soil (${tool ? tool.name : 'Plough'})`;
  }
  if (step === 'plant') {
    return `Plant ${mission.seedName}`;
  }
  return STEP_LABELS[step] || step;
}

export function buildMissionObjectives(mission, missionProgress, world) {
  if (!mission) return [];

  const cluePerson =
    world.npcs.find((n) => n.id === mission.clueGiverId) ||
    world.animals.find((a) => a.id === mission.clueGiverId);

  const clueDone = !!missionProgress.clueFound;
  const seedDone = !!missionProgress.seedCollected;
  const completedSteps = missionProgress.completedSteps || [];

  const objectives = [
    {
      id: 'clue',
      text: cluePerson ? `Ask ${cluePerson.name} or read a signboard` : 'Follow clues in the area',
      done: clueDone || seedDone
    },
    {
      id: 'seed',
      text: `Find hidden ${mission.seedName} (near ${mission.seedLocation.landmark})`,
      done: seedDone
    }
  ];

  for (const step of mission.steps) {
    objectives.push({
      id: `step_${step}`,
      text: getStepDescription(mission, step),
      done: completedSteps.includes(step)
    });
  }

  return objectives;
}
