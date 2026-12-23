import { getRegionName } from '../config.js';
import { ProgressionSystem } from './ProgressionSystem.js';
import { FarmingSystem } from './FarmingSystem.js';
import { QuestSystem } from './QuestSystem.js';

const nearest = (list, x, y) => [...list].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];

/** What the signboards say. */
export const GuideSystem = {
  /** Up to two places worth walking to, most useful first: { title, detail, x, y }. */
  getTargets(world) {
    const mission = ProgressionSystem.getActiveMission(world.id);
    const prog = mission && ProgressionSystem.getMissionProgress(mission.id);
    if (!mission || prog.completed) return [];

    if (!prog.seedCollected) {
      const { x, y, landmark } = mission.seedLocation;
      const seed = { title: landmark, detail: `Find the ${mission.seedName}`, x, y };
      const giver = [...world.npcs, ...world.animals].find((c) => c.id === mission.clueGiverId);
      if (prog.clueFound || !giver) return [seed];
      return [seed, { title: giver.name.split(' ')[0], detail: 'Knows a clue', x: giver.x, y: giver.y }];
    }

    const { plotX, plotY } = mission;
    const { step, label, missingReason } = FarmingSystem.getActionPrompt(mission);
    const plot = { title: `Plot #${mission.index}`, detail: label, x: plotX, y: plotY };
    if (!missingReason) return [plot];
    if (step === 'water') {
      const pond = nearest(world.waterSources, plotX, plotY);
      return [{ title: pond.label, detail: 'Collect water', x: pond.x, y: pond.y }, plot];
    }
    const shop = world.npcs.find((n) => n.opensShop);
    return [{ title: 'Pip’s Shop', detail: 'Buy what you need', x: shop.x, y: shop.y }, plot];
  },

  /** Reading any board while a seed is missing counts as finding its clue. */
  read(world, clueMission = null) {
    const targets = this.getTargets(world);
    const active = ProgressionSystem.getActiveMission(world.id);
    const speaker = {
      name: clueMission ? clueMission.seedLocation.landmark : 'Trail Signboard',
      role: clueMission ? `Seed spot #${clueMission.index}` : world.name,
      image: './assets/icons/Gameplay_Actions/Clue.svg'
    };
    if (!targets.length) return { speaker, lines: [`Every tree in ${world.name} is fully grown. Enjoy the view!`] };

    const seedMissing = !ProgressionSystem.getMissionProgress(active.id).seedCollected;
    if (seedMissing) {
      QuestSystem.recordClue(active, 'Signboard', active.hintText);
      const { x, y } = active.seedLocation;
      const where = clueMission ? 'Look for the glow right beside this board!' : `It is ${getRegionName(world, x, y)}, marked on your map (M).`;
      return { speaker, lines: [`Looking for the ${active.seedName}? ${active.hintText} ${where}`] };
    }
    return { speaker, lines: targets.map((t) => `${t.title}: ${t.detail}. It is ${getRegionName(world, t.x, t.y)}.`) };
  }
};
