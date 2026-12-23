import { getEquipmentById } from '../data/items.js';
import { InventorySystem } from './InventorySystem.js';
import { ProgressionSystem } from './ProgressionSystem.js';
import { SaveSystem } from './SaveSystem.js';

// Tool tiers: owning a higher tier tractor satisfies lower tier tractor/plough/clear requirements too
const TOOL_SATISFIES = {
  lawn_mower: ['lawn_mower', 'mowing_machine'],
  mowing_machine: ['mowing_machine'],
  rake: ['rake', 'mowing_machine'],
  plough: ['plough', 'small_tractor', 'tractor', 'improved_tractor'],
  small_tractor: ['small_tractor', 'tractor', 'improved_tractor'],
  tractor: ['tractor', 'improved_tractor'],
  improved_tractor: ['improved_tractor'],
  shovel: ['shovel'],
  watering_can: ['watering_can']
};

export function hasRequiredTool(requiredToolId) {
  if (!requiredToolId) return true;
  const accepted = TOOL_SATISFIES[requiredToolId] || [requiredToolId];
  return accepted.some((id) => InventorySystem.hasEquipment(id));
}

export function getBestToolName(requiredToolId) {
  const eq = getEquipmentById(requiredToolId);
  return eq ? eq.name : requiredToolId;
}

export const FarmingSystem = {
  getNextStep(mission) {
    const prog = ProgressionSystem.getMissionProgress(mission.id);
    if (prog.completed) return null;
    const completed = prog.completedSteps || [];
    return mission.steps.find((s) => !completed.includes(s)) || null;
  },

  getActionPrompt(mission) {
    const prog = ProgressionSystem.getMissionProgress(mission.id);
    if (prog.completed) {
      return {
        canAct: false,
        step: null,
        label: `${mission.name} is flourishing!`,
        icon: './assets/icons/Gameplay_Actions/Objective_Completed.svg',
        missingReason: null
      };
    }

    const nextStep = this.getNextStep(mission);
    if (!nextStep) {
      return { canAct: false, step: null, label: 'All steps complete!', icon: null };
    }

    const check = this.validateStep(mission, nextStep);
    const meta = this.getStepUIMeta(mission, nextStep);
    return {
      canAct: check.ok,
      step: nextStep,
      label: meta.label,
      icon: meta.icon,
      missingReason: check.ok ? null : check.reason
    };
  },

  getStepUIMeta(mission, step) {
    switch (step) {
      case 'clear':
        return {
          label: mission.clearTool
            ? `Clear Obstacle (${getBestToolName(mission.clearTool)})`
            : 'Clear Tall Grass',
          icon: './assets/icons/Farming_Tools/Lawn_Mower.svg',
          pose: 'use_tool'
        };
      case 'till':
        return {
          label: `Prepare Soil (${getBestToolName(mission.clearTool || 'plough')})`,
          icon: './assets/icons/Farming_Tools/Plough.svg',
          pose: 'use_tool'
        };
      case 'dig':
        return {
          label: 'Dig Planting Hole (Shovel)',
          icon: './assets/icons/Gameplay_Actions/Dig.svg',
          pose: 'dig'
        };
      case 'plant':
        return {
          label: `Plant ${mission.seedName}`,
          icon: './assets/icons/Gameplay_Actions/Plant.svg',
          pose: 'plant'
        };
      case 'water':
        return {
          label: 'Water Plant (1 Water)',
          icon: './assets/icons/Gameplay_Actions/Water.svg',
          pose: 'water'
        };
      case 'fertilize':
        return {
          label: 'Apply Fertilizer (1 Fertilizer)',
          icon: './assets/icons/Resources/Fertilizer.svg',
          pose: 'plant'
        };
      case 'stake':
        return {
          label: 'Brace with Wood Stakes (1 Wood)',
          icon: './assets/icons/Resources/Wood_Log.svg',
          pose: 'use_tool'
        };
      case 'stone_ring':
        return {
          label: 'Build Stone Ring (1 Stone)',
          icon: './assets/icons/Resources/Stone.svg',
          pose: 'use_tool'
        };
      default:
        return {
          label: 'Tend Plot',
          icon: './assets/icons/Gameplay_Actions/Interact.svg',
          pose: 'interact'
        };
    }
  },

  validateStep(mission, step) {
    const prog = ProgressionSystem.getMissionProgress(mission.id);

    if (step === 'clear') {
      if (!hasRequiredTool(mission.clearTool)) {
        return {
          ok: false,
          reason: `Need ${getBestToolName(mission.clearTool)}! Buy it at Pip’s Shop.`
        };
      }
      return { ok: true };
    }

    if (step === 'till') {
      const req = mission.clearTool === 'small_tractor' || mission.clearTool === 'tractor' || mission.clearTool === 'improved_tractor'
        ? mission.clearTool
        : 'plough';
      if (!hasRequiredTool(req)) {
        return {
          ok: false,
          reason: `Need ${getBestToolName(req)} to loosen this tough soil! Visit Pip’s Shop.`
        };
      }
      return { ok: true };
    }

    if (step === 'dig') {
      if (!hasRequiredTool('shovel')) {
        return { ok: false, reason: 'Need a Garden Shovel to dig!' };
      }
      return { ok: true };
    }

    if (step === 'plant') {
      if (!prog.seedCollected) {
        return {
          ok: false,
          reason: `Find the hidden ${mission.seedName} first! (Hint: ${mission.seedLocation.landmark})`
        };
      }
      return { ok: true };
    }

    if (step === 'water') {
      if (!hasRequiredTool('watering_can')) {
        return { ok: false, reason: 'Need a Watering Can!' };
      }
      if (InventorySystem.getResourceCount('water') < 1) {
        return { ok: false, reason: 'Out of Water! Collect fresh water from a pond or oasis.' };
      }
      return { ok: true };
    }

    if (step === 'fertilize') {
      if (InventorySystem.getResourceCount('fertilizer') < 1) {
        return { ok: false, reason: 'Need Fertilizer! Pick up bags in the world or buy from Pip.' };
      }
      return { ok: true };
    }

    if (step === 'stake') {
      if (InventorySystem.getResourceCount('wood') < 1) {
        return { ok: false, reason: 'Need 1 Wood Log! Gather logs in the world or buy from Pip.' };
      }
      return { ok: true };
    }

    if (step === 'stone_ring') {
      if (InventorySystem.getResourceCount('stone') < 1) {
        return { ok: false, reason: 'Need 1 Garden Stone! Collect stones or buy from Pip.' };
      }
      return { ok: true };
    }

    return { ok: true };
  },

  computeGrowthStage(mission, completedSteps) {
    const planted = completedSteps.includes('plant');
    if (!planted) return 0;

    const postPlantSteps = mission.steps.slice(mission.steps.indexOf('plant') + 1);
    const donePost = postPlantSteps.filter((s) => completedSteps.includes(s)).length;

    if (postPlantSteps.length === 0) return 5;
    if (donePost >= postPlantSteps.length) return 5; // Mature tree!

    // Map intermediate progress cleanly across stages 2, 3, 4
    const ratio = donePost / postPlantSteps.length;
    if (ratio === 0) return 1; // Seed in soil
    if (ratio < 0.4) return 2; // Germinating
    if (ratio < 0.75) return 3; // Sapling
    return 4; // Young tree
  },

  performNextStep(mission) {
    const step = this.getNextStep(mission);
    if (!step) return { ok: false, reason: 'Tree is already fully grown!' };

    const check = this.validateStep(mission, step);
    if (!check.ok) return check;

    // Consume required resources
    if (step === 'water') InventorySystem.consumeResource('water', 1);
    if (step === 'fertilize') InventorySystem.consumeResource('fertilizer', 1);
    if (step === 'stake') InventorySystem.consumeResource('wood', 1);
    if (step === 'stone_ring') InventorySystem.consumeResource('stone', 1);

    const prog = ProgressionSystem.getMissionProgress(mission.id);
    if (!prog.completedSteps.includes(step)) {
      prog.completedSteps.push(step);
    }

    prog.growthStage = this.computeGrowthStage(mission, prog.completedSteps);

    let completionResult = null;
    if (prog.growthStage >= 5) {
      completionResult = ProgressionSystem.completeMission(mission);
    } else {
      SaveSystem.save();
    }

    return {
      ok: true,
      step,
      growthStage: prog.growthStage,
      completionResult
    };
  }
};
