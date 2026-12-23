import Phaser from '../phaser.js';
import { SEA_MARGIN, CAMERA_ZOOM, DEPTH } from '../config.js';
import { RENDER_SCALE } from '../device.js';
import { getBed } from '../art/objectTextures.js';
import { getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { getTheme } from '../art/palette.js';
import { enterWorld } from '../world/enterWorld.js';
import { TopDownMap } from '../world/TopDownMap.js';
import { Seasons, addSeasonBell } from '../world/Seasons.js';
import { Player } from '../entities/Player.js';
import { Glider } from '../entities/Glider.js';
import { NPC } from '../entities/NPC.js';
import { Animal } from '../entities/Animals.js';
import { TreePlot } from '../entities/Tree.js';
import { Collectible, HiddenSeedSpot } from '../entities/Collectible.js';
import { ClueSign, GuideSign } from '../entities/Signboard.js';
import { GuideSystem } from '../systems/GuideSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { FarmingSystem } from '../systems/FarmingSystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIManager } from '../ui/UIManager.js';
import { HUD } from '../ui/HUD.js';
import { DialogueUI } from '../ui/DialogueUI.js';
import { InventoryUI } from '../ui/InventoryUI.js';
import { ShopUI } from '../ui/ShopUI.js';
import { JournalUI } from '../ui/JournalUI.js';
import { MapUI } from '../ui/MapUI.js';
import { Modals } from '../ui/Modals.js';

const HIGH_ABOVE = { x: -1e6, y: 0 }; // hides nothing, so nothing on the ground need turn see-through

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.worldId = data?.worldId || SaveSystem.state.currentWorldId || 'farmland';
    SaveSystem.state.currentWorldId = this.worldId;
    SaveSystem.markStarted();
  }

  create() {
    this.bell = null; // the scene object is used again for every world
    this.worldData = getWorldById(this.worldId);
    this.missions = getMissionsForWorld(this.worldId);

    const { width, height } = this.worldData.layout;
    // The coastline's own colliders keep Sprouty on land
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setZoom(CAMERA_ZOOM * RENDER_SCALE);
    this.cameras.main.setBounds(
      -SEA_MARGIN.x,
      -SEA_MARGIN.y,
      width + SEA_MARGIN.x * 2,
      height + SEA_MARGIN.y * 2
    );
    this.cameras.main.setBackgroundColor(getTheme(this.worldId).seaMist);

    AudioSystem.startMusic(this.worldData.musicKey);

    this.map = new TopDownMap(this, this.worldData, this.missions);
    this.buildWaterSources();
    this.buildEntities();

    this.player = new Player(this, ...this.map.getStart());
    this.physics.add.collider(this.player, this.map.solids);

    this.glider = this.worldData.glider ? new Glider(this, this.player, this.map) : null;
    this.seasons = this.worldData.seasons ? new Seasons(this, this.map) : null;
    this.listenToTheSky();
    HUD.status = this.seasons?.label ?? '';

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12, 0, 50);

    // Keyboard bindings
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      g: Phaser.Input.Keyboard.KeyCodes.G,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
      i: Phaser.Input.Keyboard.KeyCodes.I,
      j: Phaser.Input.Keyboard.KeyCodes.J,
      m: Phaser.Input.Keyboard.KeyCodes.M,
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
      four: Phaser.Input.Keyboard.KeyCodes.FOUR,
      five: Phaser.Input.Keyboard.KeyCodes.FIVE,
      six: Phaser.Input.Keyboard.KeyCodes.SIX
    });

    this.setupUICallbacks();
    UIManager.showHUD(true);
    this.lastHudSync = 0;
    this.lastContextSig = '';
    this.currentContext = null;
    this.refreshHUD(true);
    UIManager.hideCover();
  }

  buildWaterSources() {
    this.waterNodes = this.worldData.waterSources.map((ws) => {
      const badge = this.add
        .image(ws.x, ws.y - 12, 'icon_water')
        .setDisplaySize(36, 36)
        .setDepth(DEPTH.FLAT);
      const tween = this.tweens.add({
        targets: badge,
        y: ws.y - 24,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.map.culler.add(badge, { tween, sway: 14 });
      return { ...ws, badge };
    });
  }

  buildEntities() {
    this.npcs = this.worldData.npcs.map((n) => new NPC(this, n));
    this.animals = this.worldData.animals.map((a) => new Animal(this, a));
    this.treePlots = this.missions.map((m) => new TreePlot(this, m));
    this.hiddenSeeds = this.missions.map((m) => new HiddenSeedSpot(this, m));
    this.clueSigns = this.map.signSpots.map((s, i) => new ClueSign(this, s, i));
    this.guideSigns = this.map.guideSpots.map((s, i) => new GuideSign(this, s, i));
    this.collectibles = this.worldData.collectibles.map((c) => new Collectible(this, c));
    this.buildExtras();

    const { culler } = this.map;
    for (const plot of this.treePlots) culler.add(plot.bed);
    culler.addActors([
      ...this.npcs, ...this.animals, ...this.treePlots, ...this.hiddenSeeds, ...this.clueSigns, ...this.guideSigns, ...this.collectibles
    ]);
  }

  /** The Season Bell, and trees raised in other worlds. */
  buildExtras() {
    const { culler } = this.map;
    for (const { kind, x, y, mission } of this.worldData.extras ?? []) {
      if (kind === 'bell') {
        this.bell = culler.add(addSeasonBell(this, x, y));
        this.map.addSolid(x, y - 10, 150, 22);
        continue;
      }
      culler.add(this.add.image(x, y, getBed(this.textures, mission.worldId, mission.index)).setDepth(DEPTH.FLAT));
      culler.add(this.add.image(x, y + 14, `tree_${mission.species.toLowerCase()}_5`).setOrigin(0.5, 0.9).setScale(1.15).setDepth(DEPTH.ENTITY + y));
      this.map.addSolid(x, y - 6, 44, 18);
    }
  }

  listenToTheSky() {
    const text = (message, color) => this.spawnFloatingText(this.player.x, this.player.y - 190, message, color);
    this.events.off('season').on('season', (name) => UIManager.toast(`${name} comes to the Grand Realm`));
    this.events.off('glider-breeze').on('glider-breeze', () => UIManager.toast('A sea breeze carries you back to land'));
    this.events.off('glider-landed').on('glider-landed', () => this.refreshHUD(true));
    this.events.off('glider-ring').on('glider-ring', ({ coins, whole }) => {
      EconomySystem.addCoins(coins);
      text(whole ? `Perfect flight! +${coins} Coins` : `+${coins}`, '#f6c83d');
    });
    this.landName = null;
    this.landFor = 0;
    this.rainClock = 0;
  }

  /** Names each land on arrival, plays its tune, and lets rain fill the watering can. */
  updateSky(dt) {
    if (!this.seasons) return;
    this.seasons.update(dt);
    this.glider?.animate(dt);
    this.map.fitHaze();
    if ((this.landFor += dt) > 0.8) {
      this.landFor = 0;
      const { x, y } = this.player;
      const id = this.map.landIdAt(x, y);
      if (id !== this.landName) {
        // Said only if Sprouty is still there at the next look, so that borders do not chatter
        if (this.landNext === id) {
          const { name, musicKey } = getWorldById(id);
          if (this.landName) UIManager.toast(id === this.worldId ? 'The Heartland' : name);
          this.landName = id;
          AudioSystem.startMusic(musicKey);
        }
        this.landNext = id;
      }
    }
    if (this.seasons.raining && (this.rainClock += dt) > 4) {
      this.rainClock = 0;
      if (InventorySystem.getResourceCount('water') < 12) InventorySystem.addResource('water', 1);
    }
    const height = this.glider?.active ? ` · ${Math.round(this.glider.altitude / 10) * 10} m up` : '';
    HUD.status = this.seasons.label + height;
  }

  setupUICallbacks() {
    UIManager.setGameCallbacks({
      openInventory: () => {
        if (UIManager.isModalOpen()) return;
        InventoryUI.open(() => this.refreshHUD(true));
      },
      openJournal: () => {
        if (UIManager.isModalOpen()) return;
        JournalUI.open(this.worldId);
      },
      openMap: () => {
        if (UIManager.isModalOpen()) return;
        MapUI.open(this.worldId, this.player, this.map.getThumbnailUrl());
      },
      openShop: () => {
        if (UIManager.isModalOpen()) return;
        ShopUI.open(() => this.refreshHUD(true));
      },
      openPause: () => {
        if (UIManager.isModalOpen()) return;
        Modals.openPause({
          onRestartMission: () => {
            const restarted = ProgressionSystem.restartCurrentMission(this.worldId);
            if (restarted) {
              UIManager.toast(`Restarted ${restarted.name} mission.`);
              enterWorld(this, this.worldId);
            } else {
              UIManager.toast('Current world missions are already completed!');
            }
          },
          onWorlds: () => {
            UIManager.showHUD(false);
            this.scene.start('WorldSelectionScene');
          },
          onMainMenu: () => {
            UIManager.showHUD(false);
            this.scene.start('MainMenuScene');
          },
          onSettingsChanged: () => this.refreshHUD(true)
        });
      },
      onModalClosed: () => {
        UIManager.resetTouchInput();
        this.refreshHUD(true);
      }
    });
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.updateSky(dt);
    this.map.culler.update();
    this.player.animate(dt);
    for (const npc of this.npcs) npc.update(dt, this.player);
    for (const animal of this.animals) animal.update(dt);

    // Hotkeys
    if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
      if (UIManager.isModalOpen()) {
        UIManager.closeModal();
      } else {
        UIManager.gameCallbacks.openPause?.();
      }
      return;
    }

    if (UIManager.isModalOpen()) {
      this.player.halt();
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.i)) {
      UIManager.gameCallbacks.openInventory?.();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.j)) {
      UIManager.gameCallbacks.openJournal?.();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.m)) {
      UIManager.gameCallbacks.openMap?.();
      return;
    }

    // Number keys 1-6 select tools quickly
    const numKeys = [
      this.keys.one,
      this.keys.two,
      this.keys.three,
      this.keys.four,
      this.keys.five,
      this.keys.six
    ];
    numKeys.forEach((k, idx) => {
      if (Phaser.Input.Keyboard.JustDown(k)) {
        const owned = InventorySystem.getOwnedEquipment().filter(
          (id) => id !== 'water_tank' && id !== 'tool_upgrade'
        );
        if (owned[idx]) {
          InventorySystem.selectTool(owned[idx]);
          AudioSystem.playSelectTool();
          this.refreshHUD(true);
        }
      }
    });

    // Combine keyboard & mobile touch input
    const { cursors, keys } = this;
    const right = cursors.right.isDown || keys.d.isDown;
    const left = cursors.left.isDown || keys.a.isDown;
    const down = cursors.down.isDown || keys.s.isDown;
    const up = cursors.up.isDown || keys.w.isDown;
    const input = {
      x: Number(right) - Number(left) || UIManager.touchInput.x,
      y: Number(down) - Number(up) || UIManager.touchInput.y,
      run: keys.shift.isDown || UIManager.touchInput.run
    };

    const flying = Boolean(this.glider?.active);
    if (flying) this.glider.update(dt, input);
    else this.player.update(dt, input);
    this.map.update(flying ? HIGH_ABOVE : this.player);
    if (Phaser.Input.Keyboard.JustDown(this.keys.g)) this.glider?.active ? this.glider.land() : this.glider?.launch();

    // Auto-collect world resource/coin pickups on touch
    if (!flying) this.checkAutoCollectibles();

    // Update NPC/Animal clue badges & Active Plot markers & Seed visibility
    this.updateWorldIndicators();

    // Determine nearest contextual interaction
    const ctx = this.computeNearestContext();
    this.currentContext = ctx;

    const interactPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.e) || UIManager.touchInput.interactJustPressed;
    const actionPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.space) || UIManager.touchInput.actionJustPressed;

    UIManager.touchInput.interactJustPressed = false;
    UIManager.touchInput.actionJustPressed = false;

    if ((interactPressed || actionPressed) && ctx?.onTrigger) {
      ctx.onTrigger();
    }

    // Periodic HUD refresh (keeps power-up timer & prompt crisp without recreating DOM every frame)
    const sig = ctx ? `${ctx.id}:${ctx.label}` : 'none';
    if (sig !== this.lastContextSig || time - this.lastHudSync > 900) {
      this.refreshHUD(false);
    }
  }

  checkAutoCollectibles() {
    for (const c of this.collectibles) {
      if (c.collected) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y - 20, c.x, c.y);
      if (dist < 58) {
        if (c.collect()) {
          AudioSystem.playPickup(c.info.type);
          if (c.info.type === 'coin') {
            EconomySystem.addCoins(c.info.amount);
            this.spawnFloatingText(c.x, c.y - 20, `+${c.info.amount} Coins`, '#f6c83d');
          } else {
            InventorySystem.addResource(c.info.type, c.info.amount);
            this.spawnFloatingText(
              c.x,
              c.y - 20,
              `+${c.info.amount} ${c.info.type.replace('_', ' ')}`,
              '#6fe0c8'
            );
          }
          this.refreshHUD(true);
        }
      }
    }
  }

  updateWorldIndicators() {
    const active = ProgressionSystem.getActiveMission(this.worldId);
    const activeProg = active ? ProgressionSystem.getMissionProgress(active.id) : null;

    for (const npc of this.npcs) {
      if (npc.info.opensShop) {
        npc.setBadge('shop');
      } else if (active && active.clueGiverId === npc.info.id && !activeProg.seedCollected) {
        npc.setBadge('clue');
      } else {
        npc.setBadge(null);
      }
    }

    for (const animal of this.animals) {
      const hasClue = Boolean(active && active.clueGiverId === animal.info.id && !activeProg.seedCollected);
      animal.setHasClue(hasClue);
    }

    for (const plot of this.treePlots) {
      plot.setActiveHighlight(active?.id === plot.mission.id);
    }

    for (const sign of this.clueSigns) sign.refresh(active?.id === sign.mission.id && !activeProg.seedCollected);
    const [target] = GuideSystem.getTargets(this.worldData);
    for (const sign of this.guideSigns) sign.refresh(target);

    for (const spot of this.hiddenSeeds) {
      const dist = Phaser.Math.Distance.BetweenPoints(this.player, spot);
      spot.refreshState(dist < 170);
    }
  }

  // The closest thing in reach wins; a hidden seed always takes priority
  computeNearestContext() {
    if (this.glider?.active) {
      if (this.glider.settling || this.glider.rescue) return null;
      const { landing } = this.glider;
      return { id: `glide_${landing}`, label: landing ? 'Keep gliding' : 'Land', icon: './assets/icons/Seeds_And_Plants/Leaves.svg', key: 'SPACE', onTrigger: () => this.glider.land() };
    }
    const distanceTo = (o) => Phaser.Math.Distance.BetweenPoints(this.player, o);

    // 1. Check Hidden Seed Spot for active mission first!
    for (const spot of this.hiddenSeeds) {
      if (!spot.visible) continue;
      if (distanceTo(spot) < 95) {
        return {
          id: `seed_${spot.mission.id}`,
          label: `Discover ${spot.mission.seedName}`,
          icon: './assets/icons/Gameplay_Actions/Search.svg',
          key: 'E',
          onTrigger: () => this.handleSeedDiscovery(spot.mission)
        };
      }
    }

    const candidates = [
      ...this.treePlots.map((o) => ({ o, reach: 125, build: () => this.plotContext(o) })),
      ...this.waterNodes.map((o) => ({ o, reach: 190, build: () => this.waterContext(o) })),
      ...this.npcs.map((o) => ({ o, reach: 110, build: () => this.npcContext(o) })),
      ...this.animals.map((o) => ({ o, reach: 105, build: () => this.animalContext(o) })),
      ...(this.bell ? [{ o: this.bell, reach: 130, build: () => this.bellContext() }] : []),
      ...[...this.clueSigns.filter((s) => s.visible), ...this.guideSigns].map((o) => ({ o, reach: 130, build: () => this.signContext(o) }))
    ];

    // Compare relative to reach so a wide pond doesn't lose or win unfairly
    let best = null;
    let bestScore = 1;
    for (const c of candidates) {
      const score = distanceTo(c.o) / c.reach;
      if (score < bestScore) {
        best = c;
        bestScore = score;
      }
    }
    if (best) return best.build();
    if (!this.glider?.canLaunch()) return null;
    return { id: 'glide', label: 'Open the glider', icon: './assets/icons/Seeds_And_Plants/Leaves.svg', key: 'SPACE', onTrigger: () => this.glider.launch() };
  }

  plotContext(plot) {
    const active = ProgressionSystem.getActiveMission(this.worldId);
    const prog = ProgressionSystem.getMissionProgress(plot.mission.id);
    if (prog.completed) {
      return {
        id: `plot_done_${plot.mission.id}`,
        label: `${plot.mission.name} (Fully Grown ✓)`,
        icon: './assets/icons/Gameplay_Actions/Objective_Completed.svg',
        key: 'E',
        onTrigger: () => {
          AudioSystem.playTreeRustle();
          UIManager.toast(`${plot.mission.name} is flourishing!`);
        }
      };
    }
    if (active && plot.mission.id === active.id) {
      const prompt = FarmingSystem.getActionPrompt(plot.mission);
      return {
        id: `plot_${plot.mission.id}_${prompt.step}`,
        label: prompt.label,
        icon: prompt.icon,
        key: 'SPACE',
        onTrigger: () => this.handlePlotAction(plot, prompt)
      };
    }
    if (SaveSystem.cheatMode) {
      return {
        id: `plot_switch_${plot.mission.id}`,
        label: `Grow ${plot.mission.name} now`,
        icon: './assets/icons/Navigation_Icons/Unlock.svg',
        key: 'E',
        onTrigger: () => {
          ProgressionSystem.setActiveMission(plot.mission);
          this.refreshHUD(true);
        }
      };
    }
    return {
      id: `plot_locked_${plot.mission.id}`,
      label: `Grow ${active ? active.name : 'previous tree'} first (#${plot.mission.index})`,
      icon: './assets/icons/Navigation_Icons/Lock.svg',
      key: 'E',
      onTrigger: () => {
        AudioSystem.playError();
        UIManager.toast(`Complete #${active.index} ${active.name} before this plot!`);
      }
    };
  }

  waterContext(ws) {
    const gain = InventorySystem.hasEquipment('water_tank') ? 4 : 2;
    return {
      id: `water_${ws.id}`,
      label: `Collect Fresh Water (+${gain})`,
      icon: './assets/icons/Resources/Water_Droplet.svg',
      key: 'E',
      onTrigger: () => {
        this.player.faceTowards(ws);
        this.player.playActionPose('water', 380);
        InventorySystem.addResource('water', gain);
        AudioSystem.playWater();
        this.spawnFloatingText(ws.x, ws.y - 50, `+${gain} Water`, '#5bb8e8');
        this.refreshHUD(true);
      }
    };
  }

  npcContext(npc) {
    return {
      id: `npc_${npc.info.id}`,
      label: `Talk to ${npc.info.name}`,
      icon: './assets/icons/Gameplay_Actions/Talk.svg',
      key: 'E',
      onTrigger: () => {
        npc.facePlayer(this.player.x);
        this.player.faceTowards(npc);
        this.player.playActionPose('interact', 300);
        const dlg = DialogueSystem.buildDialogueForCharacter(npc.info, this.worldData);
        DialogueUI.open({
          ...dlg,
          onShop: () => ShopUI.open(() => this.refreshHUD(true)),
          onClose: () => this.refreshHUD(true)
        });
      }
    };
  }

  animalContext(animal) {
    return {
      id: `animal_${animal.info.id}`,
      label: `Greet ${animal.info.name}`,
      icon: './assets/icons/Gameplay_Actions/Talk.svg',
      key: 'E',
      onTrigger: () => {
        animal.facePlayer(this.player.x);
        const dlg = DialogueSystem.buildDialogueForCharacter(animal.info, this.worldData);
        DialogueUI.open({
          ...dlg,
          onClose: () => this.refreshHUD(true)
        });
      }
    };
  }

  bellContext() {
    return {
      id: 'season_bell',
      label: 'Ring the Season Bell',
      icon: './assets/icons/Seeds_And_Plants/Sunlight.svg',
      key: 'E',
      onTrigger: () => {
        this.player.faceTowards(this.bell);
        this.player.playActionPose('interact', 420);
        AudioSystem.playBell();
        this.tweens.add({ targets: this.bell, angle: { from: -4, to: 4 }, duration: 110, yoyo: true, repeat: 4, onComplete: () => this.bell.setAngle(0) });
        this.spawnSparkles(this.bell.x, this.bell.y - 90);
        this.seasons.next();
      }
    };
  }

  signContext(sign) {
    return {
      id: `sign_${sign.x}_${sign.y}`,
      label: 'Read Signboard',
      icon: './assets/icons/Gameplay_Actions/Clue.svg',
      key: 'E',
      onTrigger: () => {
        this.player.faceTowards(sign);
        DialogueUI.open({ ...GuideSystem.read(this.worldData, sign.mission), onClose: () => this.refreshHUD(true) });
      }
    };
  }

  handleSeedDiscovery(mission) {
    const collected = QuestSystem.collectSeed(mission);
    if (!collected) return;

    this.player.playActionPose('interact', 400);
    AudioSystem.playSeedFound();
    this.spawnSparkles(mission.seedLocation.x, mission.seedLocation.y - 20, 0x6fe0c8);

    Modals.showSeedDiscovery(mission, () => {
      this.refreshHUD(true);
    });
  }

  handlePlotAction(plot, prompt) {
    if (!prompt.canAct) {
      AudioSystem.playError();
      UIManager.toast(prompt.missingReason || 'Cannot perform action yet.');
      return;
    }

    const res = FarmingSystem.performNextStep(plot.mission);
    if (!res.ok) {
      AudioSystem.playError();
      UIManager.toast(res.reason);
      return;
    }

    const meta = FarmingSystem.getStepUIMeta(plot.mission, res.step);
    const speedFactor =
      (InventorySystem.hasEquipment('tool_upgrade') ? 0.6 : 1.0) *
      (InventorySystem.isPowerUpActive() ? 0.65 : 1.0);
    this.player.faceTowards(plot);
    this.player.playActionPose(meta.pose, Math.round(450 * speedFactor));

    AudioSystem.playFarmStep(res.step);

    plot.refreshVisuals(true);
    this.spawnSparkles(plot.x, plot.y - 40, 0x9bd05f);
    this.refreshHUD(true);

    if (res.completionResult) {
      AudioSystem.playTreeGrow();
      this.spawnSparkles(plot.x, plot.y - 120, 0xf6c83d);
      const cr = res.completionResult;

      this.time.delayedCall(520, () => {
        Modals.showTreeComplete(plot.mission, cr, () => {
          if (cr.worldJustCompleted) {
            UIManager.showHUD(false);
            this.scene.start('CompletionScene', {
              worldId: this.worldId,
              worldBonusCoins: cr.worldBonusCoins,
              newlyUnlockedWorld: cr.newlyUnlockedWorld
            });
          } else {
            this.refreshHUD(true);
          }
        });
      });
    }
  }

  spawnFloatingText(x, y, text, color = '#f6f1ea') {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color,
        stroke: '#4a4058',
        strokeThickness: 5
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.EFFECTS);

    this.tweens.add({
      targets: t,
      y: y - 54,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy()
    });
  }

  spawnSparkles(x, y, color = 0xf6c83d) {
    for (let i = 0; i < 10; i++) {
      const dot = this.add.circle(x, y, 6 + Math.random() * 5, color).setDepth(DEPTH.EFFECTS);
      const angle = (Math.PI * 2 * i) / 10;
      const dist = 36 + Math.random() * 44;
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 20,
        alpha: 0,
        scale: 0.2,
        duration: 550,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy()
      });
    }
  }

  refreshHUD(force) {
    const sig = this.currentContext ? `${this.currentContext.id}:${this.currentContext.label}` : 'none';
    if (!force && sig === this.lastContextSig && this.time.now - this.lastHudSync < 850) {
      return;
    }
    this.lastContextSig = sig;
    this.lastHudSync = this.time.now;
    HUD.render(this.worldId, this.currentContext);
  }
}
