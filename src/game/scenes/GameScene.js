import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT, WORLD_WIDTH, GROUND_Y } from '../config.js';
import { getWorldById } from '../data/worlds.js';
import { getMissionsForWorld } from '../data/trees.js';
import { Player } from '../entities/Player.js';
import { NPC } from '../entities/NPC.js';
import { Animal } from '../entities/Animals.js';
import { TreePlot } from '../entities/Tree.js';
import { Collectible, HiddenSeedSpot } from '../entities/Collectible.js';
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
    this.worldData = getWorldById(this.worldId);
    this.missions = getMissionsForWorld(this.worldId);

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    this.cameras.main.setBackgroundColor(this.worldData.skyTint);

    AudioSystem.startMusic(this.worldData.musicKey);

    this.buildEnvironment();
    this.buildPhysicsGroundAndPlatforms();
    this.buildWorldObjects();
    this.buildEntities();

    this.player = new Player(this, 190, GROUND_Y);
    this.physics.add.collider(this.player, this.groundBody);
    this.physics.add.collider(this.player, this.platformGroup);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 80);

    // Keyboard bindings
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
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
  }

  buildEnvironment() {
    const id = this.worldData.id;

    // Layer 1 Sky (fixed/slow parallax, spans viewport cleanly)
    this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, `${id}_l1`)
      .setScrollFactor(0.05, 1)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setDepth(0);

    // Layer 2 Distant Background (2 mirrored tiles cover 3840px smoothly)
    this.add.image(960, 540, `${id}_l2`).setScrollFactor(0.32, 1).setDepth(1);
    this.add.image(2880, 540, `${id}_l2`).setFlipX(true).setScrollFactor(0.32, 1).setDepth(1);

    // Layer 3 Middle Ground
    this.add.image(960, 540, `${id}_l3`).setScrollFactor(0.65, 1).setDepth(2);
    this.add.image(2880, 540, `${id}_l3`).setFlipX(true).setScrollFactor(0.65, 1).setDepth(2);

    // Layer 5 Ground Platform (1:1 world coordinates, mirrored seamlessly at x=1920)
    this.add.image(960, 540, `${id}_l5`).setDepth(3);
    this.add.image(2880, 540, `${id}_l5`).setFlipX(true).setDepth(3);

    // Layer 4 Foreground plants (subtle depth)
    this.add.image(960, 540, `${id}_l4`).setDepth(4);
    this.add.image(2880, 540, `${id}_l4`).setFlipX(true).setDepth(4);

    // Layer 6 Decorative objects
    this.add.image(960, 540, `${id}_l6`).setDepth(5);
    this.add.image(2880, 540, `${id}_l6`).setFlipX(true).setDepth(5);
  }

  buildPhysicsGroundAndPlatforms() {
    // Ground floor static collider matching GROUND_Y
    this.groundBody = this.physics.add.staticGroup();
    const floor = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 98, WORLD_WIDTH, 196, 0x000000, 0);
    this.physics.add.existing(floor, true);
    this.groundBody.add(floor);

    // One-way elevated platforms so player can walk under them and jump onto them!
    this.platformGroup = this.physics.add.staticGroup();
    for (const plat of this.worldData.platforms) {
      const sprite = this.add.image(plat.x, plat.y, plat.key).setOrigin(0.5, 0.28).setDepth(9);
      const collider = this.add.rectangle(plat.x, plat.y + 8, plat.width - 36, 22, 0x000000, 0);
      this.physics.add.existing(collider, true);
      collider.body.checkCollision.down = false;
      collider.body.checkCollision.left = false;
      collider.body.checkCollision.right = false;
      this.platformGroup.add(collider);
    }
  }

  buildWorldObjects() {
    // Decorative props
    for (const prop of this.worldData.props) {
      this.add
        .image(prop.x, prop.y + 8, prop.key)
        .setOrigin(0.5, 0.96)
        .setScale(prop.scale || 1)
        .setDepth(10);
    }

    // Interactive Water Sources
    this.waterNodes = this.worldData.waterSources.map((ws) => {
      const sprite = this.add.image(ws.x, GROUND_Y + 12, ws.key).setOrigin(0.5, 0.85).setScale(0.75).setDepth(11);
      const badge = this.add
        .image(ws.x, GROUND_Y - 54, 'icon_water')
        .setDisplaySize(32, 32)
        .setDepth(12);
      this.tweens.add({
        targets: badge,
        y: GROUND_Y - 62,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      return { ...ws, sprite, badge };
    });
  }

  buildEntities() {
    this.npcs = this.worldData.npcs.map((n) => new NPC(this, n));
    this.animals = this.worldData.animals.map((a) => new Animal(this, a));
    this.treePlots = this.missions.map((m) => new TreePlot(this, m));
    this.hiddenSeeds = this.missions.map((m) => new HiddenSeedSpot(this, m));
    this.collectibles = this.worldData.collectibles.map((c) => new Collectible(this, c));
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
        MapUI.open(this.worldId, this.player.x);
      },
      openShop: () => {
        if (UIManager.isModalOpen()) return;
        ShopUI.open(() => this.refreshHUD(true));
      },
      goWorldSelect: () => {
        UIManager.closeModal();
        UIManager.showHUD(false);
        this.scene.start('WorldSelectionScene');
      },
      openPause: () => {
        if (UIManager.isModalOpen()) return;
        Modals.openPause({
          onRestartMission: () => {
            const restarted = ProgressionSystem.restartCurrentMission(this.worldId);
            if (restarted) {
              UIManager.toast(`Restarted ${restarted.name} mission.`);
              this.scene.restart({ worldId: this.worldId });
            } else {
              UIManager.toast('Current world missions are already completed!');
            }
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
      this.player.body.setVelocityX(0);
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
          this.refreshHUD(true);
        }
      }
    });

    // Combine keyboard & mobile touch input
    const input = {
      left: this.cursors.left.isDown || this.keys.a.isDown || UIManager.touchInput.left,
      right: this.cursors.right.isDown || this.keys.d.isDown || UIManager.touchInput.right,
      jump:
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.keys.w) ||
        UIManager.touchInput.jump,
      run: this.keys.shift.isDown
    };

    this.player.update(dt, input);

    // Auto-collect world resource/coin pickups on touch
    this.checkAutoCollectibles();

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
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y - 50, c.x, c.y);
      if (dist < 64) {
        if (c.collect()) {
          if (c.data.type === 'coin') {
            EconomySystem.addCoins(c.data.amount);
            AudioSystem.playCoin();
            this.spawnFloatingText(c.x, c.y - 20, `+${c.data.amount} Coins`, '#f6c83d');
          } else {
            InventorySystem.addResource(c.data.type, c.data.amount);
            AudioSystem.playCollect();
            this.spawnFloatingText(
              c.x,
              c.y - 20,
              `+${c.data.amount} ${c.data.type.replace('_', ' ')}`,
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
      if (npc.data.opensShop) {
        npc.setBadge('shop');
      } else if (active && active.clueGiverId === npc.data.id && !activeProg.seedCollected) {
        npc.setBadge('clue');
      } else {
        npc.setBadge(null);
      }
    }

    for (const animal of this.animals) {
      const hasClue = Boolean(active && active.clueGiverId === animal.data.id && !activeProg.seedCollected);
      animal.setHasClue(hasClue);
    }

    for (const plot of this.treePlots) {
      plot.setActiveHighlight(active?.id === plot.mission.id);
    }

    for (const spot of this.hiddenSeeds) {
      const dist = Math.abs(this.player.x - spot.x) + Math.abs(this.player.y - spot.y) * 0.6;
      spot.refreshState(dist < 155);
    }
  }

  computeNearestContext() {
    const px = this.player.x;
    const py = this.player.y;

    // 1. Check Hidden Seed Spot for active mission first!
    for (const spot of this.hiddenSeeds) {
      if (!spot.visible) continue;
      const dx = Math.abs(px - spot.x);
      const dy = Math.abs(py - spot.y);
      if (dx < 85 && dy < 95) {
        return {
          id: `seed_${spot.mission.id}`,
          label: `Discover ${spot.mission.seedName}`,
          icon: './assets/icons/Gameplay_Actions/Search.svg',
          key: 'E',
          onTrigger: () => this.handleSeedDiscovery(spot.mission)
        };
      }
    }

    // 2. Check Active Tree Plot (or any plot nearby)
    const active = ProgressionSystem.getActiveMission(this.worldId);
    for (const plot of this.treePlots) {
      if (Math.abs(px - plot.x) < 92 && Math.abs(py - GROUND_Y) < 85) {
        const prog = ProgressionSystem.getMissionProgress(plot.mission.id);
        if (prog.completed) {
          return {
            id: `plot_done_${plot.mission.id}`,
            label: `${plot.mission.name} (Fully Grown ✓)`,
            icon: './assets/icons/Gameplay_Actions/Objective_Completed.svg',
            key: 'E',
            onTrigger: () => UIManager.toast(`${plot.mission.name} is flourishing!`)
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
        return {
          id: `plot_locked_${plot.mission.id}`,
          label: `Grow ${active ? active.name : 'previous tree'} first (#${plot.mission.index})`,
          icon: './assets/icons/Navigation_Icons/Lock.svg',
          key: 'E',
          onTrigger: () =>
            UIManager.toast(`Complete #${active.index} ${active.name} before this plot!`)
        };
      }
    }

    // 3. Check Water Sources
    for (const ws of this.waterNodes) {
      if (Math.abs(px - ws.x) < 110 && Math.abs(py - GROUND_Y) < 80) {
        const gain = InventorySystem.hasEquipment('water_tank') ? 4 : 2;
        return {
          id: `water_${ws.id}`,
          label: `Collect Fresh Water (+${gain})`,
          icon: './assets/icons/Resources/Water_Droplet.svg',
          key: 'E',
          onTrigger: () => {
            this.player.playActionPose('water', 380);
            InventorySystem.addResource('water', gain);
            AudioSystem.playWater();
            this.spawnFloatingText(ws.x, GROUND_Y - 70, `+${gain} Water`, '#5bb8e8');
            this.refreshHUD(true);
          }
        };
      }
    }

    // 4. Check NPCs
    for (const npc of this.npcs) {
      if (Math.abs(px - npc.x) < 95 && Math.abs(py - GROUND_Y) < 90) {
        return {
          id: `npc_${npc.data.id}`,
          label: `Talk to ${npc.data.name}`,
          icon: './assets/icons/Gameplay_Actions/Talk.svg',
          key: 'E',
          onTrigger: () => {
            npc.facePlayer(this.player.x);
            this.player.playActionPose('interact', 300);
            const dlg = DialogueSystem.buildDialogueForCharacter(npc.data, this.worldData);
            DialogueUI.open({
              ...dlg,
              onShop: () => ShopUI.open(() => this.refreshHUD(true)),
              onClose: () => this.refreshHUD(true)
            });
          }
        };
      }
    }

    // 5. Check Animals
    for (const animal of this.animals) {
      if (Math.abs(px - animal.x) < 88 && Math.abs(py - GROUND_Y) < 90) {
        return {
          id: `animal_${animal.data.id}`,
          label: `Greet ${animal.data.name}`,
          icon: './assets/icons/Gameplay_Actions/Talk.svg',
          key: 'E',
          onTrigger: () => {
            animal.facePlayer(this.player.x);
            const dlg = DialogueSystem.buildDialogueForCharacter(animal.data, this.worldData);
            DialogueUI.open({
              ...dlg,
              onClose: () => this.refreshHUD(true)
            });
          }
        };
      }
    }

    return null;
  }

  handleSeedDiscovery(mission) {
    const collected = QuestSystem.collectSeed(mission);
    if (!collected) return;

    this.player.playActionPose('interact', 400);
    AudioSystem.playTreeGrow();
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
    this.player.playActionPose(meta.pose, Math.round(450 * speedFactor));

    if (res.step === 'dig' || res.step === 'till' || res.step === 'clear') {
      AudioSystem.playDig();
    } else if (res.step === 'water') {
      AudioSystem.playWater();
    } else {
      AudioSystem.playPlant();
    }

    plot.refreshVisuals(true);
    this.spawnSparkles(plot.x, GROUND_Y - 40, 0x9bd05f);
    this.refreshHUD(true);

    if (res.completionResult) {
      AudioSystem.playTreeGrow();
      this.spawnSparkles(plot.x, GROUND_Y - 120, 0xf6c83d);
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

  spawnFloatingText(x, y, text, color = '#fff8ec') {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color,
        stroke: '#231f20',
        strokeThickness: 5
      })
      .setOrigin(0.5)
      .setDepth(40);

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
      const dot = this.add.circle(x, y, 6 + Math.random() * 5, color).setDepth(35);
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
