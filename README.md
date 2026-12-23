# SPROUTY — 2D Top-Down Adventure Farming Game

A colourful, relaxing 2D top-down adventure, exploration, and farming game built with **Phaser 3**, **JavaScript**, **Vite**, and **LocalStorage**. Explore 6 illustrated worlds, cross hills and valleys, follow signboards and NPC & animal clues, discover hidden seeds, gather resources, upgrade farming equipment, and grow 36 unique trees!

---

## Quick Start

### Option 1 — VS Code Live Server
Open the project folder in VS Code, right-click `index.html`, and choose **Open with Live Server**. All relative CSS, ESM Phaser modules, and `./assets/` paths resolve directly without a build step.

### Option 2 — Vite Dev Server (Node.js)
- **Node.js** (v18+ or v22 LTS) and **npm**

```bash
npm install
npm run dev
```
*(If using Windows PowerShell with a Restricted execution policy, run `npm.cmd install` and `npm.cmd run dev`, or run from Command Prompt / Git Bash.)*

Then open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build
```bash
npm run build
npm run preview
```

---

## Controls

### Desktop
- **W / A / S / D** or **Arrow keys**: Skip in 8 directions, leaving fading footprints on soft ground
- **Shift**: Skip faster
- **E**: Interact (talk to NPCs/animals, read signboards, discover hidden seeds, collect water)
- **Space**: Contextual farming action on the active tree plot
- **1 – 6**: Quick-select owned equipment
- **I**: Open / close Inventory
- **J**: Open / close Adventure Journal
- **M**: Open / close World Map
- **F**: Full screen (also on the main menu and in settings)
- **ESC**: Pause & Settings / close active modal

### Mobile Landscape
- **Joystick** on the left to move; one **action button** on the right appears whenever something is in reach (talk, read, dig, water)
- Tap the quest card for all steps, the coins for the shop, and the menu button for worlds and settings
- The joystick can be set to Auto, On or Off in the pause menu

---

## Worlds & Progression (36 Tree Missions)

Each world features **6 progressive tree missions**. Completing all 6 trees unlocks the next world:

1. **Sunny Farmland** (6 Oak missions) — Tutorial mechanics, grass clearing, pond water, fertilizer.
2. **Tropical Island** (6 Palm missions) — Sandy terrain, Leaf Rake, Hand Plough, Water Tank, wood stakes.
3. **Autumn Forest** (6 Maple missions) — Fallen leaves, Mowing Machine, Small Tractor, timber bracing.
4. **Mountain Valley** (6 Pine missions) — Cave & cliff terrain, Farm Tractor, protective stone borders.
5. **Desert Oasis** (6 Cactus missions) — Scarce oasis pools, sun-baked hardpan, Improved Tractor.
6. **Enchanted Forest** (6 Magic Tree missions) — Luminous twilight grove using all tools, supplies, and skills.

---

## Project Structure

```text
sprouty/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── assets/               # Organized SVG artwork (characters, environments, icons, trees, objects)
├── SPROUTY_ASSETS (3)/       # Original supplied asset archive
└── src/
    ├── main.js               # Phaser 3 entry point (1920x1080 design area, expands to fill the screen)
    ├── styles/main.css       # Material 3 Expressive tokens, components & HUD
    └── game/
        ├── config.js         # Resolution, world size, walkable bounds, trail & asset keys
        ├── data/             # Configurable worlds, 36 tree missions, quests & shop items
        ├── entities/         # Player, NPC, Animals, TreePlot, Collectible & HiddenSeedSpot
        ├── scenes/           # Boot, Preload, MainMenu, WorldSelection, Game, Shop, Completion
        ├── systems/          # Save, Progression, Farming, Inventory, Economy, Dialogue, Quest, Audio
        ├── art/              # Brush toolkit, plants, props, terrain & characters, all painted in code with random variants
        ├── world/            # TopDownMap: winding coast, trail, rivers, paths, scenery & solid colliders; Footprints
        └── ui/               # HUD, DialogueUI, InventoryUI, ShopUI, JournalUI, MapUI, Modals, full screen, shared components
```
