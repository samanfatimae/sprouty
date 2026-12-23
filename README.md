# SPROUTY — 2D Top-Down Adventure Farming Game

A colourful, relaxing 2D top-down adventure, exploration, and farming game built with **Phaser 3**, **JavaScript**, **Vite**, and **LocalStorage**. Explore 7 illustrated worlds of very different shapes and sizes, cross hills and valleys, climb mountains and glide back down, follow signboards and NPC & animal clues, discover hidden seeds, gather resources, upgrade farming equipment, and grow 42 unique trees!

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

### Windows and Android Apps
The same build is wrapped with **Electron** (Windows installer) and **Capacitor** (Android APK).

```bash
npm run desktop        # play in a desktop window
npm run build:exe      # installer in release/
npm run sync:android   # copy the game into android/, then build it with Android Studio or Gradle (JDK 21)
```

---

## Releasing

Every push to `main` makes GitHub Actions build both apps. When the version is new, it also publishes them as a GitHub release:

```bash
npm version patch      # or minor / major: updates package.json, commits and tags
git push
```

To test builds without releasing, push without changing the version (or run the **Release** workflow by hand) and download the
artifacts from the Actions tab.

### Android signing key (set up once)
Android only installs an update over an existing app when both are signed with the same key. Without a key the workflow still
publishes an APK, but signs it with a temporary one, so players must uninstall (and lose their save) to update.

1. Create a key, and back it up somewhere safe. It cannot be recovered:
   ```bash
   keytool -genkeypair -v -keystore sprouty.jks -alias sprouty -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Print it as text: `base64 -w0 sprouty.jks` (Git Bash or Linux).
3. In the GitHub repository, under **Settings → Secrets and variables → Actions**, add:
   - `ANDROID_KEYSTORE_BASE64`: the text from step 2
   - `ANDROID_KEYSTORE_PASSWORD`: the keystore password
   - `ANDROID_KEY_ALIAS`: `sprouty`

---

## Controls

### Desktop
- **W / A / S / D** or **Arrow keys**: Skip in 8 directions, leaving fading footprints on soft ground
- **Shift**: Skip faster
- **E**: Interact (talk to NPCs/animals, read signboards, discover hidden seeds, collect water)
- **Space**: Contextual farming action on the active tree plot
- **Rope ladders**: walk up or down onto them to climb
- **Space** (or **G**) on high ground in the Grand Realm: open the leaf glider. Steer with the movement keys, hold **Shift** to dive, and press **Space** again to land
- **1 – 6**: Quick-select owned equipment
- **I**: Open / close Inventory
- **J**: Open / close Adventure Journal
- **M**: Open / close World Map
- **F**: Full screen (also on the main menu and in settings)
- **ESC**: Pause & Settings / close active modal
- **Cheat mode** (in settings): Unlocks every world, tree plot and tool, with unlimited coins and supplies

### Mobile Landscape
- **Joystick**: touch anywhere on the left and it appears under your thumb; push past its rim to run
- One **action button** on the right appears whenever something is in reach (talk, read, dig, water)
- The same button opens the glider on high ground, and lands it
- Tap a conversation to turn its page, or beside a menu to close it; Android's **back** button closes menus and pauses
- Tap the quest card for all steps, the coins for the shop, and the menu button for worlds and settings
- The joystick can be set to Auto, On or Off in the pause menu, and vibration switched off

### Performance on phones
Touch devices get a lighter picture (`src/game/device.js`): a lower canvas resolution, fewer clouds and less frequent repaints.
Each world's painted ground is saved on the device after the first visit (`src/game/world/groundStore.js`). **Raise the number in
`STORE` there whenever the painted ground changes**, or phones will keep showing the old one.

---

## Worlds & Progression (42 Tree Missions)

Each world features **6 progressive tree missions**. Completing all 6 trees unlocks the next world:

1. **Sunny Farmland** (6 Oak missions) — Tutorial mechanics, grass clearing, pond water, fertilizer.
2. **Tropical Island** (6 Palm missions) — Sandy terrain, Leaf Rake, Hand Plough, Water Tank, wood stakes.
3. **Autumn Forest** (6 Maple missions) — Fallen leaves, Mowing Machine, Small Tractor, timber bracing.
4. **Mountain Valley** (6 Pine missions) — Cave & cliff terrain, Farm Tractor, protective stone borders.
5. **Desert Oasis** (6 Cactus missions) — Scarce oasis pools, sun-baked hardpan, Improved Tractor.
6. **Enchanted Forest** (6 Magic Tree missions) — Luminous twilight grove using all tools, supplies, and skills.
7. **The Grand Realm** (one tree of every kind) — All six lands on one continent, around a new Heartland.
   - **Seasons** follow one another every 100 seconds, or whenever the Season Bell is rung, and each land has **weather** of its own.
   - **Cloudspire** and the volcano **Ember Peak** can be climbed by steps and rope ladders, and left by **glider**: warm air lifts it, golden rings pay coins.
   - The last seed lies on a table mountain that can only be reached through the air.

Each world's size and coastline is described in `src/game/data/layouts.js`, and the Grand Realm in `src/game/data/grandRealm.js`.

---

## Project Structure

```text
sprouty/
├── index.html
├── package.json
├── vite.config.js
├── electron/                 # Windows app shell (packaged by electron-builder.yml)
├── android/                  # Android app shell (Capacitor, capacitor.config.json)
├── .github/workflows/        # Release workflow: builds and publishes the APK and EXE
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
