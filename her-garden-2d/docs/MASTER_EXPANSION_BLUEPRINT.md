# Her Garden 2D - Hydrogen/Helium-Proof Master Expansion Blueprint

> [!IMPORTANT]
> **Purpose of This Document:** This game is a real-life promposal gift. Every single coordinate, sprite cell, audio call, state field, hint timer, fail-safe rescue, `engine.js` line hook, and verification command is spelled out here with **zero guesswork** so ANY model - Claude Opus, Gemini Carbon, Gemini Neon, Hydrogen, or Helium - can pick up at any token boundary and build without ever guessing, breaking existing scenes, or leaving the player stuck.

Permanent repo mirror: [MASTER_EXPANSION_BLUEPRINT.md](file:///E:/creative-code-reels/her-garden-2d/docs/MASTER_EXPANSION_BLUEPRINT.md)
Companion overview: [GAME_DESIGN_OVERHAUL.md](file:///C:/Users/amans/.gemini/antigravity/brain/3d67798a-c06b-43cc-8ba8-2458a3096641/GAME_DESIGN_OVERHAUL.md)

---

## 1. The Story Spine & Emotional Curve

**Logline:** *Tonight is the valley's annual Lantern Festival. R. secretly planned every step of the walk to the Wishing Tree for Poppy, asking half the village to help. His careful plan keeps going hilariously wrong - and every mishap they solve together becomes the love story.*

### 1.1 The 11-Beat Emotional Arc
A flat "cute" curve makes the ending feel ordinary. The **Fog Forest separation** (emotional low) and **Frozen Mirror Lake rescue** (role reversal where Poppy saves R.) give the Wishing Tree climax real weight:

```mermaid
flowchart LR
  B1["1. Curious<br/>Note 01 & Poppies"] --> B2["2. Playful<br/>Kite Ridge & Bridge"]
  B2 --> B3["3. Giddy<br/>Runaway Apple Cart"]
  B3 --> B4["4. Wonder<br/>Bells & Firefly Heart"]
  B4 --> B5["5. Butterflies<br/>Rain Dance & Truth Duel"]
  B5 --> B6["6. Pure Joy<br/>Night Market & Lantern Paint"]
  B6 --> B7["7. Comedic Rush<br/>Tea Relay & Goose"]
  B7 --> B8["8. Fear / Alone<br/>Fog Forest Separation"]
  B8 --> B9["9. Relief / Warmth<br/>Run-Into-Hug & Clocktower"]
  B9 --> B10["10. Brave & Protective<br/>Frozen Lake Save & Barkus"]
  B10 --> B11["11. Happy Tears & Peace<br/>Wishing Tree & Forever Pier"]
```

### 1.2 Three Threads Running All Night
1. **The 8-Stage Festival Light Back-Lantern:** Poppy carries a small glass lantern on her satchel (`runtime.stats.memory.festivalLights`, array of up to 8 earned IDs: `kite`, `bridge`, `cart`, `fireflies`, `rain_dance`, `market_lantern`, `tea_elders`, `ice_rescue`). Each earned light visibly brightens her lantern glow (+3px warm radius per light). At the Wishing Tree (`x = 16240`), hanging it lights the branches with the exact memories she earned.
2. **R.'s Behind-the-Back Secret:** Whenever Poppy walks within `46px` of idle R. in any stay zone, R. tucks a gold-cornered card behind his back (`c.hidingSecret = true`), shifts to `COMPANION_FRAMES.nervous_rub` (`6`), and mutters a flustered excuse (*"Nothing behind my back, eyes forward!"*). At the Wishing Tree, it is revealed as her hand-stamped Festival Ticket & Promposal Card (which Barkus briefly steals inside R.'s satchel!).
3. **The Live Auto-Captured Photo Reel:** At every mission's Signature Moment, the engine automatically captures a crisp `160x90` offscreen canvas snapshot of **her actual gameplay frame** (`runtime.photoReel`, up to 10 snapshots). At the Wishing Tree, those real snapshots of her run pin onto a glowing ribbon string beside your custom real-life photos, and can be downloaded as a keepsake `.png` strip.

### 1.3 Zero Orphan Missions: 14 Bridging Story Cutscenes (`her-garden-2d/game/story_bridges.js`, Task `H-02C`)
> [!IMPORTANT]
> **Why Earlier Missions Felt Empty:** Previously, Poppy walked up to an object, played a 20-second minigame out of nowhere, and walked away in silence. **Every single act transition and major mission MUST be framed by a 9-to-16-second playable bridging cutscene (`BR-01..BR-14`)** with eased letterbox bars, smooth camera pans, two-person blocking, physical props, and a natural emotional handoff into the next goal! (Skippable politely after `2.5s` via `[E/Space]`, tracked in `stats.memory.bridgesSeen` so none ever replay annoyingly.)

| ID | Trigger Coordinate / Event | Shot-by-Shot Bridging Cutscene (`9s-16s` each) & How It Connects the Story |
| :--- | :--- | :--- |
| **`BR-01`** | East Meadow Overlook (`x = 1748`, after Poppy Hairpin) | **The Sunset Pact:** R. walks beside Poppy to the cliff rail, points across the 8-biome valley toward the distant Wishing Tree silhouette on the snowy peak, explains tonight's Moonrise Lantern Festival, and spots two diamond kites waiting up on Windmill Ridge. |
| **`BR-02`** | Canyon Gorge West & East (`x = 3388` pre / `3668` post) | **Rotten Timbers & Cliff Breather:** *Before:* R. tests the first suspension plank with his boot (`playBridgeCrack`) as dust falls into the misty valley: *"Stay three steps behind me."* *After:* Both sit dangling boots on the east grass (`coupleDuet` Row 3) while R. rubs his wrist from catching her, then sniffs warm spiced cinnamon drifting from Orchard Hill! |
| **`BR-03`** | Orchard Hill (`x = 3872` pre / `4310` post) | **Broken Wheel-Chock & Shared Cider Mug:** *Before:* Granny Wen's heavy cider cart snaps its wooden chock; R. vaults the tailboard and pulls Poppy aboard! *After:* Granny Wen (`4310`) pours steaming cider into **one** clay mug; Poppy & R. warm hands on either side as twilight fireflies drift west from Bamboo Grove. |
| **`BR-04`** | Bamboo Entrance & Jade Pool (`x = 5440` pre / `6560` post) | **The Unlit Festival Street:** *Before:* Lantern-Maker the lantern maker holds up a dark unlit festival lantern: *"Without the three grove bells waking the golden swarm, not one lantern lights tonight."* *After:* All `36` caught fireflies form a beating heart around Poppy & R., ignite Bamboo Lane's overhead lanterns down the street one by one, and pour **Light #3** into Poppy's glass satchel lantern as the first monsoon raindrops splash! |
| **`BR-05`** | Lotus Willow & East Bank (`x = 7984` pre / `8796` post) | **Caught in the Monsoon & Clearing Stars:** *Before:* Rain breaks hard; R. jogs up opening the red lacquer umbrella over Poppy's head (`rain_umbrella`), leading straight into the **Rain Dance** & **Skip-Stone Truth Duel**. *After:* Clouds part to reveal evening stars reflecting in the Glasshouse conservatory dome ahead. |
| **`BR-06`** | Night Market Arch (`x = 9828`) | **Behind His Back at the Bazaar:** R. stops beneath the glowing market arch, hastily hides the gold-stamped card behind his back (`coupleDuet` Row 4 `col 0`), blushes when Poppy catches him, and sweeps the curtain aside: *"Pick any stall - tonight's on me."* |
| **`BR-07`** | Tea House (`x = 10364` pre / `11036` post) | **Auntie Mei's Moonrise Panic & The Elders' Blessing:** *Before:* Delivery boy hops nursing a twisted ankle; Auntie Mei (`10374`) shoves two steaming brass trays into R.'s and Poppy's arms as the distant moonrise bell tolls! *After:* Elders Hsu (`11062`) & Priya (`11088`) clink cups in unison, braid heart-steam into Poppy's lantern (**Light #5**), and point gravely at thick silver fog swallowing the Ruin Trail east! |
| **`BR-08`** | Ruin Mist Edge (`x = 11508` pre / `chapter_fog` post) | **Swallowed by Silver Fog & The Scarf Promise:** *Before:* Poppy pauses to read a mossy stone, turns back (`look_back`), and watches R.'s lantern silhouette vanish behind a rolling wall of silver mist (`"R.?!"`) -> opens `chapter_fog`. *After:* 14-second Run-Into-Hug, 360-degree lifted spin, fog shockwave clear, and R. tying his crimson-gold scarf under her chin. |
| **`BR-09`** | Starlight Terrace (`x = 12152` pre / `12584` post) | **The Runaway Baby Lantern & The Secret Wish:** *Before:* Recognizing the shivering sky-lantern as the lantern maker escaped festival lantern hiding behind R.'s coat! *After:* Watching it spin happily skyward promising to meet them at the Wishing Tree, R. taps the locked Clocktower ivy buttress (`12590`) inviting her up to the balcony meteor shower. |
| **`BR-10`** | Govind's Red Barn (`x = 13162` pre / `13508` post) | **Firework Jailbreak & Rooster Crown:** *Before:* An early test-firework booms pink overhead (`playFirework`), popping the wooden barn latch as hens stampede past Govind! *After:* The Gold Boss Rooster lands squarely on R.'s head (`festivalActors` Row 1 `col 3`) while the first winter snowflakes drift down toward Mirror Lake! |
| **`BR-11`** | Mirror Lake Shore (`x = 14162` pre / `chapter_ice` post) | **Thin Ice Shortcut & Hearth on the Snowbank:** *Before:* R. tests the frozen lake edge with his boot heel and offers his hand: *"Shortcut before moonrise - skate with me?"* *After:* Tumbled on the east snowbank after Poppy hauls him out, frosty breath clouds forming a heart as she wraps his scarf back around his neck. |
| **`BR-12`** | Shrine Pass (`x = 15212` pre / `15536` post) | **The Stolen Satchel & The Macaron Truce:** *Before:* Walking shoulder-to-shoulder toward the shrine arch when hungry stray Barkus darts out and snatches R.'s leather satchel (gold ticket corner sticking out of his jaws!). *After:* Slow-mo satchel catch -> Poppy bandaging R.'s scraped palm -> Poppy kneeling (`interactExt` Row 1 `col 4`) offering Barkus a tea macaron so his ears perk up and he trots happily east beside them -> **Letter 12 (`last-ribbon`)** handoff! |
| **`BR-13`** | Wishing Tree Procession (`x = 16036..16240`) | **The Whole Valley Gathered:** Music hushes to solo music-box piano. Camera glides slowly as Poppy & R. walk past Granny Wen, Auntie Mei, the Elders, wagging Barkus, and the descending Shy Sky-Lantern -> 3-act petal hush & spiral -> hanging the 8-Light lantern -> live playthrough Polaroids pinning to the ribbon -> R.'s one-knee promposal! |
| **`BR-14`** | Forever Pier (`x = 16344`) | **Rose-Gold Pre-Dawn Epilogue:** Hand-in-hand walk out over the moonlit-water-reflected pier as peach pre-dawn light warms the horizon, custom-painted lanterns drift across the sea, and Barkus curls fast asleep by the lantern post. |

### 1.4 Grand Multi-Stage Mission Scale Mandate (2.5 to 5 Minutes Per Major Mission!)
> [!WARNING]
> **Ban 20-Second Mini-Tasks:** Every major chapter and main-path mission MUST play like a full 3-to-4-stage setpiece lasting **2.5 to 5 minutes** with clear stage banners (`STAGE 1/4 .. STAGE 4/4`), mid-stage co-op high-fives, escalating twists, and a real sense of journey:
> - **Note 01 Opening Chase (~90s, 3 stages):** Wind theft (`136`) -> Poppy Brook stepping-stone chase (`352`) -> Moss platform climb & cawing ridge crow swoop-tag (`592..920`) -> Bench reading breather.
> - **Kite Ridge (`chapter_kite.js`, ~3 min, 4 stages):** Launch & line-trim -> Valley thermal climb -> Crosswind tangle duel -> Cawing storm-crow dive & twin-kite sky-heart weave.
> - **Canyon Bridge (`BRIDGE_RUN`, ~2.5 min, 3 stages):** Pre-bridge anchor check (`BR-02`) -> Glowing-plank run & cable-snap uphill tilt -> Final collapse leap, `0.58s` wrist-catch freeze-frame & cliff-sit breather.
> - **Runaway Cider Cart (`chapter_cart.js`, `4800px`, ~3.5 min, 4 stages):** Upper orchard barrel slalom -> Wind-spun fork sign chalk puzzle -> Covered cider-mill tunnel bough-ducking -> Broken trestle ramp jump & cider mug hearth.
> - **Bamboo Bells & Firefly Awakening (~3.5 min, 3 stages):** High-canopy 3-bell colour chime (`Gold/Rose/Mint`) -> Teasing swarm stalk -> 3-color chime-order split across Jade Pool -> Street-lighting firefly heart (`BR-04`).
> - **Monsoon Rain Suite (~4 min, 2 linked acts):** 3-verse puddle-telegraphed **Rain Dance** (15 total dance steps + frozen-raindrop dip) -> Best-of-5 **Skip-Stone Truth Duel** (wind-pennant puzzle + 5 real escalating confessions!).
> - **Festival Night Market (`chapter_market.js`, `1920px`, ~5 min, 5 stops):** Goldfish Paper-Scoop (3 rounds) + Bottle Ring Toss (catch R. throwing wide!) + 4-Motif Lantern Painting + Shared Candy-Apple Bench + 4-Frame Photo Booth + First Firework!
> - **Auntie Mei's Tea Relay (~3 min, 3 stages):** Moonrise panic cutscene (`BR-07`) -> Stage 1 gust & macaron balance -> Midway thermos pour + mid-stride high-five -> Stage 2 Pompous Goose stealth-walk + R.'s airborne teacup pass -> Elders' synchronous blessing!
> - **Fog Forest Odyssey (`chapter_fog.js`, `3200px`, ~4.5 min, 4 forks + reunion):** Vanishing cutscene (`BR-08`) -> Fork 1 acoustic whistle vs cyan wisp + warm teal scarf -> Fork 2 hollow log + Letter 10 lantern reading -> Fork 3 deceptive double-wisp bridge -> Fork 4 mossy fallen-cedar climb -> `3.0s` silent heartbeat hush -> 14s Run-Into-Hug & 360 spin!
> - **Starlight Clocktower (`chapter_tower.js`, `1280px` tall, ~4 min, 4 floors):** Exterior ivy two-hand boosts & rope drops -> Inner meshing brass-gear chamber -> Giant sweeping clock-face minute-hand ride -> Summit wind-grip, crumbling parapet catch & meteor-shower wish!
> - **Govind's Barn & Boss Rooster (~3.5 min, 3 waves):** Firework breakout (`BR-10`) -> Wave 1 flock scatter -> Wave 2 R.'s crate explosion gag -> Wave 3 Gold-Plumed Boss Rooster team-pincer chase & head-perch comedy!
> - **Frozen Mirror Lake (`chapter_ice.js`, `2400px`, ~4 min, 2 acts):** Act A hand-in-hand rhythm figure-skating & spiderweb thin-ice leaps (`1400px`) -> Mid-lake fracture cutscene -> Act B `[S]` prone belly-crawl, scarf toss, 3-pull slipping heave rescue & snowbank scarf-wrap!
> - **Barkus Satchel Climax (`dog_boss.js`, ~4 min, 3 phases + mercy):** Satchel-snatch ambush (`BR-12`) -> Phase 1 snow-shake window -> Phase 2 blizzard & protect-downed-R. stand -> Phase 3 broom lock + Golden Mega slow-mo satchel catch -> Patching R.'s hand + Macaron befriending truce!

---

## 2. The 5-Layer "Earn-It, Never-Stuck" Guidance Architecture

> [!WARNING]
> **Golden Rule of Promposal Difficulty:** She must **think, notice patterns, and feel genuine pride** when she figures out a mission - AND it must be **mathematically impossible for her to get stuck forever** and miss the promposal. Never show an immersion-breaking `"Skip Mission"` button. Use the 5-layer diegetic ladder below in EVERY puzzle, boss, and chapter!

### 2.1 Shared State Schema in `runtime.stats.memory` (`world_memory.js`)
Add these fields to `makeDefaultMemory()` and `hydrateMemory()` in `her-garden-2d/game/world_memory.js`:
```js
fails: {},            // { [missionId]: number } - incremented on every beat fail
hintsUsed: {},        // { [missionId]: number } - highest guidance tier triggered (0..3)
beatsCleared: {},     // { [missionId]: number } - highest beat index reached (1..3) so retries never lose progress
festivalLights: [],   // string[] up to 8 IDs
lanternPattern: "sakura", // "sakura" | "crescent" | "firefly" | "constellation" (painted at Night Market)
barkusBefriended: false,  // true once Poppy feeds Barkus after Phase 3
clocktowerWish: "laugh",  // Poppy's chosen wish at Clocktower summit
duelTruthsHeard: 0,       // count of honest confessions unlocked in Skip Duel
```

### 2.2 The 5 Guidance Layers (Implement via `her-garden-2d/game/guidance_director.js`)

| Layer | Trigger Condition | What Happens On Screen (Zero Spoilers -> Full Rescue) | Difficulty Change |
| :--- | :--- | :--- | :--- |
| **L1: World Telegraph** | `0 fails`, `0s` | The trick is shown visually/audibly inside the world BEFORE input is needed (e.g., puddle flashes gold `0.45s` before dance beat; cracked plank glows amber; crow caws before swooping low; Barkus shakes snow off for `1.15s` with gold rim). | **100% full challenge** |
| **L2: Idle Compass** | Player stays within a `160px` span for `12.0s` with no mission/letter progress | Guiding Songbird (`summonGuideBird`) or nearby R. points toward the next active spot with a gentle in-character line (*"Auntie Mei is waving by the Glasshouse tea table east!"*) + subtle golden pulse ring around the target `[E]` prompt. | **100% full challenge** |
| **L3: Observation Hint (`Tier 1`)** | `fails[id] === 2` OR `beatTimer >= 28.0s` on one beat | R. calls out a warm, specific **observation clue** naming what to watch (*"Watch which puddle flashes gold first!"*, *"Hold [S] to crawl flat so the thin ice holds!"*, *"Walk slowly past the goose - it only chases runners!"*). Sets `hintsUsed[id] = Math.max(hintsUsed[id], 1)`. | **100% full challenge** (she still executes the trick herself!) |
| **L4: R. Teamwork Assist (`Tier 2`)** | `fails[id] === 4` OR `beatTimer >= 55.0s` on one beat | R. **physically helps inside the story** (shortens his kite string, slides his broom halfway across the ice, tosses a lantern onto the true Fog Forest ledge, counts the Rain Dance beat out loud widening timing `+-0.24s -> +-0.42s`, drops 2 loose snowballs beside Poppy). Sets `hintsUsed[id] = Math.max(hintsUsed[id], 2)`. | **~35% gentler execution**, still requires her final winning action |
| **L5: Heroic Story Save (`Tier 3`)** | `fails[id] >= 6` OR `beatTimer >= 75.0s` on one beat | A scripted, charming couple rescue advances **only the stuck beat** in-story (e.g., R. lunges in with a rope / Barkus trips over his own stolen satchel strap / a warm gust lifts both kites clear) and hands control right back to Poppy for the Signature Moment. **Zero UI skip shame, zero infinite wall.** | **Guaranteed forward progress** |

### 2.3 Three Mandatory Anti-Softlock Safeguards (Every Chapter & Mission)
1. **Under-1.5s Beat-Local Checkpoints:** Failing Beat 2 or Beat 3 NEVER restarts Beat 1. Respawn at `state.beatCheckpointX` in `<= 1.4s` with full hearts.
2. **Always-Available Breather Exit (`[ESC]` or West Arch):** Inside every chapter (`chapter_kite`, `chapter_cart`, `chapter_market`, `chapter_fog`, `chapter_tower`, `chapter_ice`), pressing `Escape` (or walking left to `x <= 36`) smoothly fades back to the main valley gate (`returnX, returnY`) while **keeping `beatsCleared[id]` saved**, so returning resumes at the exact beat she reached.
3. **9-Second Input/Physics Watchdog:** In every chapter `stepX()` and in `engine.js`, if `player.y > 268 || Number.isNaN(player.x)` or any sub-transition locks input for `> 9.0s` without `modalOpen`, snap `player` cleanly to `(safeX, safeY)`, clear `vx = vy = 0`, set `onGround = true`, and restore input.

### 2.4 Effort-Aware Win Celebrations
- **`fails === 0` (First-Try Ace):** R. grins with `emoteIdx = 3` (`surprised/star`): *"First try?! Okay, show-off, leave some skill for the rest of us."*
- **`fails >= 3` (Hard-Earned Triumph):** Signature Moment slow-mo extends from `0.42s -> 0.62s`, extra 18 gold/sakura confetti motes burst, and R. beams: *"You did NOT give up on that. That win was 100% you."*
- **Wishing Tree Callback (`story_pack.js`):** `getClimaxPayload()` checks the max entry in `stats.memory.fails`; if `>= 3`, R. names her grit lovingly before asking.

---

## 3. Exact Verified Codebase Cheat Sheet (Zero Guesswork)

> [!CAUTION]
> **NEVER invent nonexistent image keys, audio methods, or ungrounded X coordinates.** Use ONLY the verified values below unless a task explicitly creates a new procedural canvas helper or `audio.js` method.

### 3.1 Non-Negotiable `test_huge_world.mjs` Gates
Every commit MUST pass `node "C:/Users/amans/.gemini/antigravity/brain/3d67798a-c06b-43cc-8ba8-2458a3096641/scratch/test_huge_world.mjs"`:
1. `WORLD_WIDTH === 16800`, `BIOMES.length === 8`, `SHRINE_FINALE_X === 16240`, `FOREVER_PIER_X0 === 16340`. **NEVER shift `TERRAIN_SPANS` in `level.js`.**
2. `SIDEQUEST_CATALOG.length === 6` and `computeCompletion(st).total === 40` (`12 letters + 6 stars + 4 polaroids + 10 lanterns + 6 sidequests + chase + cat note`). Keep all 6 sidequest IDs (`sq-mail`, `sq-cider`, `sq-tea`, `sq-chimes`, `sq-fish`, `sq-lanterns`) intact when reframing `sq-mail` title/goal to `"R.'s Trail Notes"`.
3. **Zero Unicode em/en dashes (`\u2013`, `\u2014`)** anywhere in `.js`, `.html`, `.css`, or `.py`. Use ASCII ` - ` only.
4. **Zero banned words** (case-insensitive regex enforced by test + user rules):
   `delve`, `tapestry`, `testament`, `pivotal`, `robust`, `seamless`, `landscape`, `soulmate`, `timeless`, `momo`, `momos`.
5. **100% Grounded & Non-Overlapping Props:** Every entry in `VILLAGERS`, `ECHO_PEDESTALS`, `SPYGLASSES`, `SIGNPOSTS`, `GRAMOPHONES`, `FIREFLY_JARS`, `STONE_CAIRNS`, `MUSHROOMS`, `TASK_ITEMS`, `THORNS`, and `pinwheel` is tested for `groundYAt(x) === y` and `>= 20px` X-separation from every other prop!
6. **21 `assets/phase0/*.png` files untouched.**
7. **Git Push Rule:** Push ONLY to `git push amsach main` (NEVER `origin`, which returns HTTP 403).
8. **Power Rule (`E:\battery-guard\logs\health.json`):** Read `health.json` before running Playwright. If `ac_online: true`, local Playwright is allowed. If `ac_online: false`, NEVER run local Playwright/Chromium - run only lightweight `<= 5s` Node syntax/ESM/audit checks locally or offload to Colab/ChaosForce.

### 3.2 Pre-Verified 100% Prop-Free Grounded Coordinates (`hits = []`)
All coordinates below were programmatically verified against `level.js`, `sidequests.js`, and `market.js` to have `groundYAt(x) === y` and **zero** overlap with any house door, stall, arch, mushroom, thorn, lantern, or villager:

| Purpose | Constant / ID | Exact `x` | Exact `y` | Biome / Story Placement |
| :--- | :--- | :--- | :--- | :--- |
| **Kite Ridge Gate** (`chapter_kite.js`) | `KITE_GATE` | `2360` | `208` | Act II Windmill Aqueduct terrace (before Gust Ridge) |
| **Runaway Cart Gate** (`chapter_cart.js`) | `CART_GATE` | `3890` | `192` | Act III Upper Golden Orchard hill |
| **Granny Wen NPC** (`market.js`) | `v-granny-wen` | `4310` | `192` | Act III Orchard ridge east of Wishing Well (`4236`) |
| **Rain Dance Spot** (`rain_dance.js`) | `RAIN_DANCE_SPOT` | `8048` | `192` | Act V Wisteria Lotus Island beside R.'s red umbrella (`8068`) |
| **Night Market Gate** (`chapter_market.js`) | `NIGHT_MARKET_GATE` | `9848` | `208` | Act VI East end of Glasshouse Evening Market |
| **Auntie Mei NPC** (`market.js`) | `v-auntie-mei` | `10374` | `192` | Act VI West of Tea-Tray Relay start (`10396`, clear of `sg-glass@10312`) |
| **Lantern Elder Hsu** (`market.js`) | `v-elder-hsu` | `11062` | `192` | Act VI East of Tea Table (`11020`, clear of pennant `11053` & `pin@11120`) |
| **Lantern Elder Priya** (`market.js`) | `v-elder-priya` | `11088` | `192` | Act VI Beside Elder Hsu (`26px` clear of `11062` and `32px` clear of `pin@11120`) |
| **Fog Forest Gate** (`chapter_fog.js`) | `FOG_GATE` | `11528` | `208` | Act VII Early Twilight Ruin Terrace (`68px` clear of `name-ruins@11460` & `thorn@11364`) |
| **Clocktower Gate** (`chapter_tower.js`) | `TOWER_GATE` | `12590` | `192` | Act VII High Starlight Ruin Terrace (`50px` clear of `ep-4@12640`) |
| **Frozen Lake West Gate** (`chapter_ice.js`) | `ICE_GATE` | `14174` | `208` | Act VIII Mirror Lake West Bank (`36px` clear of `l-shrine-1@14210`) |
| **Frozen Lake East Exit** (`chapter_ice.js`) | `ICE_GATE.exitX` | `14756` | `192` | Act VIII Mirror Lake East Shrine Bank (`60px` clear of `gate-shrine@14696`) |
| **Wishing Tree Gathered Cast** | Finale NPCs | `16056..16136` | `192` | Act VIII Peaceful clearing right west of Wishing Tree (`16188` / `16240`) |

### 3.3 Exact Sprite-Sheet Dimensions & Frame Indices (`imgs.*`)
- **`imgs.poppy`** (`384x336`, `48x48` cells, `8 cols x 7 rows`, foot anchor `drawImage(..., col*48, row*48, 48, 48, -24, -42, 48, 48)`):
  - `row 0`: idle (`col 0..2`, blink `col 3`, yawn `col 4`, wave `col 5`, soft_smile `col 2`).
  - `row 1`: calm walk (`col 0..5`).
  - `row 2`: full sprint (`col 0..7`).
  - `row 3`: jump/air (`col 0..1` rise, `2` apex, `3..4` fall, `5..6` land/skid, `7` wall-slide).
  - `row 4`: crouch (`col 0`), twirl (`col 1..4` - **use for Rain Dance & Ice Skate spins!**), pickup (`col 5`), bouquet (`col 6`), celebrate (`col 7`).
  - `row 5`: expressions (`0=happy, 1=blush, 2=surprised, 3=thoughtful, 4=ouch, 5=sad, 6=sparkle, 7=proposal_yes`).
  - `row 6`: swim (`col 0..3`), bench sit (`col 4`), hug_letter (`col 5`), look_back (`col 6`).
- **`imgs.emotes`** (`128x16`, `16x16` cells, `col 0..7`: `0=heart, 1=double_heart, 2=music_note, 3=exclamation/star, 4=question, 5=sweat_drop, 6=sparkles, 7=ouch_swirl`).
- **`imgs.companion`** (`384x48`, `48x48` cells, `col 0..7`, foot anchor `(-24, -42, 48, 48)`):
  `0=idle, 1=walk0, 2=walk1, 3=wave, 4=crouch, 5=rain_umbrella, 6=nervous_rub, 7=bouquet`.
  *(Rule: ALWAYS use `imgs.companion` frames `0/1/2` when R.'s speed is `<= 80 px/s`!)*
- **`imgs.companionAction`** (`672x48`, `48x48` cells, `col 0..13`, foot anchor `(-24, -42, 48, 48)`, built by `tools/build_companion_action_sheet.py` using `data/palette.json`):
  `0=sprint_0, 1=sprint_1, 2=skid_stop, 3=hero_kneel, 4=satchel_reach, 5=bandaid_apply, 6=guard_stance, 7=swing_coil, 8=swing_strike (lunge/catch), 9=air_vault, 10=heart_smile, 11=wince_hand, 12=injured_kneel, 13=limp_step`.
- **NEW `imgs.coupleDuet`** (`640x336`, `64x56` cells, `10 cols x 6 rows` = **60 handcrafted couple & chapter frames**, foot anchor `(-32, -50, 64, 56)`, generated by `tools/build_festival_animations.py` in Task `H-02A` - full cell map in Section 9.1!).
- **NEW `imgs.festivalActors`** (`384x144`, `48x48` cells, `8 cols x 3 rows` = **24 handcrafted actor/prop frames**, generated by `tools/build_festival_animations.py` in Task `H-02A` - goose, gold boss rooster, cawing crow, kites, and 4 painted hero lanterns!).
- **NEW `imgs.interactExt`** (`480x192`, `48x48` cells, `10 cols x 4 rows` = **40 everyday movement, `[E]` interaction & mid-mission action frames** for Poppy & R., foot anchor `(-24, -42, 48, 48)`, generated by `tools/build_festival_animations.py` in Task `H-02A` - turn-swish pivot, anime petal-dash, ledge mantle, Zelda overhead item hold, lantern wick-touch, kneel-petting, co-op high-five, side-arm stone whip, hand-over-hand pull, and doorway step-in!).
- **`imgs.villagers`** (`384x96`, `48x48` cells, `row 0..1`, `v.col` in `0..3` where `srcCol = v.col * 2 + animF` (`animF` in `0..1`), foot anchor `(-24, -44, 48, 48)`).
- **`imgs.umbrellaSheet`** (`288x40`, `48x40` cells, `col 0..5` furled -> full red lacquer dome).
- **`imgs.chicken`** (`384x24`, `24x24` cells, `16 cols`); **`imgs.dogBoss`** (`960x64`, `64x64` cells, `15 cols`); **`imgs.marketStalls`** (`384x80`, `96x80` cells, `0=florist, 1=bakery, 2=lanterns, 3=chai`).

### 3.4 Verified `audio.*` Methods (`her-garden-2d/game/audio.js`)
Always call with optional chaining (`audio?.playBell?.(1)`). Existing methods:
`playJump()`, `playDoubleJump()`, `playMushroom()`, `playSplash()`, `playSwimKick()`, `playThornHit()`, `playDeath()`, `playCrumble()`, `playWind()`, `playLantern(lit)`, `playLetterOpen()`, `playFinale(complete)`, `playBell(0..4)`, `playGustWarn()`, `playGustBlast()`, `playPurr()`, `playShutter()`, `playFrog()`, `playButterfly()`, `playPet()`, `playFootstep(surface, ratio)`, `playLand(surface, intensity)`, `playSkid(surface)`, `playWash()`, `playShakeOff()`, `playBirdFlush()`, `playLocked()`, `playItemPickup()`, `playTaskUnlock()`, `playSecretChime()`, `playGrand100Fanfare()`, `playAppleDrop()`, `playStoneClack(boost)`, `playWellPlop()`, `playCorkPop()`, `playSip()`, `playPedestal(0..4)`, `playPebbleSkip()`, `playLanternLaunch()`, `playSidequestDone()`, `playLanternBounce(idx)`, `playUpdraftWhoosh()`, `playUmbrellaOpen()`, `playUmbrellaClose()`, `playSeasonShift(0..3)`, `playDash()`, `playDive()`, `playSlide()`, `playNoteRing(0..6)`, `playFirework()`, `playStyleSwap()`, `playSnowScoop(isGolden)`, `playSnowThrow(0..2)`, `playSnowHit(isCrit)`, `playBroomBlock()`, `playHowlWarning()`, `playCatchSnap()`, `playBridgeCrack()`, `playVictorySwell()`.
- **One new method to add in Task `H-02` (`audio.js`):** `playWhistle(pan = 0, clarity = 1.0)` - uses existing `this._runWhenRunning` + `StereoPannerNode` (`pan` in `[-0.85, 0.85]`) + two warm sine/triangle notes (`587.33 Hz -> 880.0 Hz`, `D5 -> A5`, soft hall send) so Poppy hears R.'s directional whistle in Fog Forest!

---

## 4. Universal Chapter Contract & 10-Point `engine.js` Wiring Template

### 4.1 Standard Self-Contained Chapter Module Pattern
Every new chapter (`chapter_kite.js`, `chapter_cart.js`, `chapter_market.js`, `chapter_fog.js`, `chapter_tower.js`, `chapter_ice.js`) MUST follow `indoor.js` so it never shifts main-world coordinates and never clashes with main-world props:

```js
// Standard exports for every chapter_<name>.js:
export const <NAME>_GATE = {
  id: "ch-<name>",
  x: <verifiedX>,
  y: <verifiedY>,
  exitX: <returnOrEastX>,
  exitY: <returnOrEastY>,
  prompt: "E <SHORT PROMPT>", // <= 16 uppercase chars for FONT_3X5!
  title: "<Chapter Banner>",
};

export function create<Name>Chapter(returnX = <NAME>_GATE.x, returnY = <NAME>_GATE.y, savedBeat = 1) {
  return {
    active: true,
    fade: 1.0,          // 1 -> 0 fade-in over 0.45s; 0 -> 1 fade-out when exiting
    exiting: false,
    exitDone: false,
    won: false,
    returnX,
    returnY,
    beat: savedBeat,    // 1 | 2 | 3 | 4 (4 = signature + afterglow)
    beatTimer: 0,       // time spent on current beat (drives L3 28s, L4 55s, L5 75s guidance!)
    watchdogTimer: 0,   // anti-softlock timer
    fails: 0,
    hintTier: 0,        // 0 | 1 | 2 | 3
    camX: 0,
    px: 96, py: 192, pvx: 0, pvy: 0, pFacing: 1, pOnGround: true, pCrouch: false,
    hx: 132, hy: 192, hvx: 0, hFacing: 1, // Single chapter-owned R.!
    heroLine: "", heroLineTimer: 0,
    poppyLine: "", poppyLineTimer: 0,
    hudTitle: "", hudProgress: 0,
    signatureTriggered: false,
  };
}

export function interact<Name>Chapter(state, audio, helpers) { /* handles KeyE / click inside chapter */ }
export function step<Name>Chapter(state, dt, keys, audio, helpers) { /* physics, guidance L1-L5, exitDone */ }
export function draw<Name>Chapter(ctx, state, imgs, styledPoppyImg, time, virtualW, virtualH, drawPixelText, activeBubbles) { /* full 270p render + fade curtain */ }
```

### 4.2 Exact 10-Point `engine.js` Wiring Checklist (Use Only When Integrating!)
To avoid merge conflicts, **only wire a chapter into `engine.js` once its module passes `--check` standalone**:
1. **Top Imports (`engine.js ~L175`):** Import `<NAME>_GATE, create<Name>Chapter, step<Name>Chapter, draw<Name>Chapter, interact<Name>Chapter`.
2. **`runtime` State (`engine.js ~L726`):** Add `activeChapter: null, // null | { kind: "kite"|"cart"|"market"|"fog"|"tower"|"ice", state }` and `rainDance: null,` and `photoReel: [], slowMoTimer: 0, signatureBanner: null,`.
3. **`resetWalk()` (`engine.js ~L2106`):** Reset `runtime.activeChapter = null; runtime.rainDance = null; runtime.slowMoTimer = 0; runtime.signatureBanner = null;`.
4. **`computeNextGoalText()` (`engine.js ~L2012`):** Replace filler pedestal/crystal prompts with the clean Lantern Festival story progression (Section 7.2).
5. **`handleInteract()` (`engine.js ~L2525`, right above `if (runtime.indoor)`):**
   - If `runtime.activeChapter` is active, route `E` / click directly to `interact<Name>Chapter(...)` and `return;`.
   - Near each `<NAME>_GATE` (`Math.abs(rx - GATE.x) < 44 && allow(GATE.prompt)`), open `runtime.activeChapter = { kind, state: create<Name>Chapter(...) }`, play `audio.playTaskUnlock?.()`, and `return;`.
6. **Keydown `Escape` (`engine.js ~L3755`):** If `runtime.activeChapter && !runtime.activeChapter.state.exiting`, set `runtime.activeChapter.state.exiting = true; runtime.activeChapter.state.aborted = true; return;` (saves `beatsCleared[kind]` so she never loses beat progress!).
7. **`physicsStep(dt)` (`engine.js ~L4237`, right beside `if (runtime.indoor)`):**
   - Apply Signature Slow-Mo: `const effDt = runtime.slowMoTimer > 0 ? dt * 0.48 : dt; if (runtime.slowMoTimer > 0) runtime.slowMoTimer = Math.max(0, runtime.slowMoTimer - dt);`.
   - If `runtime.activeChapter` is active, step ONLY that chapter, and when `state.exitDone` is true:
     - Set `runtime.player.x = state.won ? GATE.exitX : state.returnX;`
     - Set `runtime.player.y = state.won ? GATE.exitY : state.returnY;`
     - Set `runtime.doorFade = 0.48; runtime.activeChapter = null;`
     - `return;` (skips outdoor physics cleanly, exact same pattern as `runtime.indoor`!).
8. **`#chaseHud` Top Bar (`engine.js ~L4630`):** When `runtime.activeChapter` or `runtime.rainDance?.active` has `hudTitle`, show `#chaseHud` with `hudTitle` and `hudProgress * 100%`.
9. **`exclusiveHeroScene` (`engine.js ~L8772`):** Include `Boolean(runtime.activeChapter || runtime.rainDance?.active)` so outdoor cameos NEVER spawn a duplicate R.
10. **`render()` (`engine.js ~L7464`, right beside `if (runtime.indoor)`):** If `runtime.activeChapter` is active, clear `activeBubbles`, call `draw<Name>Chapter(...)`, flush `#speechBubble`, draw Signature Moment caption overlay if active, and `return;`. Draw outdoor glowing cedar/lantern gate posts + `drawWorldPrompt(GATE.x, GATE.y - 50, GATE.prompt, 3)` when outdoor!

---

## 5. Visibility Pass & Live Auto-Photo Reel (`her-garden-2d/game/photo_reel.js`)

16-bit details vanish unless motion, sound, and light fire together. `photo_reel.js` centralizes **all three** plus the **8-stage Festival Light** and **Playthrough Polaroid Strip**:

### 5.1 `triggerSignatureMoment(runtime, sourceCanvas, opts)`
- **`opts`:** `{ id, caption, focusX, focusY, festivalLightId = null, hardEarned = false, audio }`
- **Actions executed simultaneously:**
  1. **Half-speed slow-mo:** `runtime.slowMoTimer = opts.hardEarned ? 0.62 : 0.42;`
  2. **15% Camera push-in:** calls `triggerCameraZoom(0.14, opts.hardEarned ? 1.35 : 1.05, opts.focusX, opts.focusY)`
  3. **Rim-light & 1.5x Outlined Emote:** sets `runtime.rimLightTimer = 2.1` (draws a `1px` `#fad672` warm silhouette offset `(-1, 0)` / `(1, 0)` behind Poppy and R.) and draws `1.5x` (`24x24`) heart/sparkle emote with a crisp `#fff9ee` backing halo.
  4. **Poetic Letterbox Micro-Caption (`2.1s`):** `runtime.signatureBanner = { text: opts.caption, timer: 2.1, maxTimer: 2.1 }` rendered in a slim dark-plum pill at `y = 228` (`"He caught your wrist."`, `"Rain stood still."`, `"Found in the fog."`, `"You pulled him out."`).
  5. **Unique Sound Sting:** `audio?.playVictorySwell?.()` + `audio?.playShutter?.()` (`0.18s` delayed soft camera click).
  6. **Award Festival Light:** pushes `opts.festivalLightId` into `runtime.stats.memory.festivalLights` (deduplicated, max 8).
  7. **Auto-Capture Live Playthrough Polaroid:** creates a `160x90` offscreen `<canvas>` (`imageSmoothingEnabled = false`), blits `sourceCanvas` centered around `(focusX, focusY)`, stores `{ id: opts.id, caption: opts.caption, dataUrl: snapCanvas.toDataURL("image/png"), ts: Date.now() }` into `runtime.photoReel` (replaces duplicate `id`, max 10 photos).

### 5.2 `drawFestivalBackLantern(targetCtx, lightCount, crouch, time)`
- Called inside `drawPoppy()` right after drawing Poppy's scarf (`engine.js ~L7139`):
- When `lightCount >= 1`, draws a `5x7` pixel glass lantern hanging off Poppy's back satchel (`x = -11`, `y = crouch ? -17 : -22`), with `#1b1224` iron cap, `#fad672` / `#f8bcc8` core, and a soft radial glow whose radius grows `6 + lightCount * 2.5` px (`alpha = 0.14 + lightCount * 0.04`).

### 5.3 `downloadKeepsakeStrip(photoReel, herName, yourName, dateStr)`
- Renders a vertical/grid cream-vellum `#fff4e2` 16-bit Keepsake Polaroid Poster (`680px` wide) containing every captured snapshot from `runtime.photoReel`, captioned underneath each frame, signed `${herName} & ${yourName} - Lantern Festival`, and triggers an instant `<a download="her-garden-keepsake.png">` save!

---

## 6. Excruciating Specs for All 7 New Modules

### 6.1 `chapter_kite.js` - Kite Ridge (Neon Track `N1`)
- **Gate:** `KITE_GATE = { id: "ch-kite", x: 2360, y: 208, exitX: 2384, exitY: 208, prompt: "E FLY KITES", title: "ACT II CHAPTER: KITE RIDGE" }`
- **Story Setup (`4.0s`):** R. holds two bamboo-and-paper diamond kites (crimson poppy kite for her, teal swallow kite for him): *"Festival tradition - first kites up on Windmill Ridge set the wind for moonrise. Keep our strings from crossing!"*
- **The "Figure It Out" Trick:** Chasing every golden wind-ring blindly crosses Poppy's string over R.'s string and tangles them! **Skipping a ring that crosses R.'s altitude lane is smarter than grabbing every ring.**
- **Controls & Physics:** Poppy stands on a breezy `640px` grassy ridge (`py = 198`); `[W/Up/Space]` lifts her kite (`poppyKiteY` in `34..146`), `[S/Down]` dips it; `[A/D]` lets out or reels in line (`poppyKiteX` in `220..390`). R.'s kite (`heroKiteX, heroKiteY`) glides along a smooth sine wave (`period 4.4s`). Draw curved catenary strings from both hands (`hx+6, hy-20` and `px+6, py-20`) to each kite + fluttering 4-knot tails!
- **3 Rising Beats (Total `~55s`):**
  - **Beat 1 (`0..6` rings):** Gentle breeze; learn lifting/dipping through `16px` golden wind-rings (`audio?.playNoteRing?.(score % 6)`).
  - **Beat 2 (`6..12` rings):** Crosswind gusts (`playGustWarn`) push R.'s kite across center altitude; 2 decoy rings appear on the opposite side of R.'s string (touching strings for `> 0.65s` sparks `"STRINGS TANGLED!"` -> `< 1.2s` beat-2 reset, `fails++`).
  - **Beat 3 (`12..18` rings + Crow):** A silhouette ridge crow perches/circles right, **caws visibly (`"CAW!"` bubble + `playBirdFlush`, `0.75s` telegraph)**, then dives horizontally at Poppy's kite altitude! Dip or climb out of that lane after the caw.
- **Guidance Ladder:** Tier 1 (`2 fails` / `28s`): R. shouts *"Skip rings across my line - untangled beats greedy! And duck when the crow caws!"* Tier 2 (`4 fails` / `55s`): R. reels his kite close (`heroKiteX = 185`), cutting string-cross overlap by 50%. Tier 3 (`6 fails` / `75s`): A warm updraft lifts both kites clear into the finale loop!
- **Near-Fail -> Signature -> Afterglow:** A sudden downdraft dips both kites `8px` above the grass -> Poppy pulls up (`[Space/W]`) -> both kites spiral together painting a glowing **golden-pink heart trail across the sunset sky** (`triggerSignatureMoment`: `"Two kites, one wind."`, `festivalLightId: "kite"`). Afterglow: both sit on the ridge grass (`POPPY_EXPRS.sit`) watching the kites; hints at **Letter 02 (`half-a-second`)**.

### 6.2 `chapter_cart.js` - Runaway Apple Cart (Neon Track `N2`)
- **Gate:** `CART_GATE = { id: "ch-cart", x: 3890, y: 192, exitX: 4292, exitY: 192, prompt: "E APPLE CART", title: "ACT III CHAPTER: RUNAWAY CIDER CART" }`
- **Story Setup:** Granny Wen's wooden festival apple cart slips its wheel chock at the top of Orchard Hill! R. vaults onto the back rail and pulls Poppy aboard: *"Brake rope snapped - steer with me before Granny Wen's cider barrels smash!"*
- **The "Figure It Out" Trick:** At Beat 2 track forks, wooden arrow signs point to the safe lane - **except wind-loosened signs spin/tilt! Look at the painted white ground-chalk arrow / post shadow at the base of the sign**, which never lies.
- **Controls & Physics:** Auto-scrolling downhill orchard track (`scrollSpeed = 128 -> 156 px/s`, `3600px` total run = `~26s` active ride across 3 beats):
  - `[A / D]` leans body weight to keep the 2-wheel cart tilt gauge centered around curved embankments.
  - `[Space]` hops the cart wheels over rolling apple barrels / fallen mossy logs (`playJump` + wheel spark!).
  - `[S / Down]` shouts `"DUCK!"` pulling both Poppy and R. into crouch (`row 4, col 0` / `COMPANION_FRAMES.crouch`) under low golden apple boughs (`0.85s` rustling-leaf warning ahead!).
- **3 Rising Beats:**
  - **Beat 1 (`0..1100px`):** Gentle orchard curves + 3 log hops + 1 low bough duck.
  - **Beat 2 (`1100..2400px`):** Two track forks (`High Lane` vs `Low Lane`, switch with `[W]` / `[S]` before fork); Fork 2 has a spinning crooked sign whose ground-chalk arrow reveals the true lane! Wrong lane hits deep mud/haystack -> `< 1.3s` Beat 2 checkpoint reset (`fails++`).
  - **Beat 3 (`2400..3450px`):** Steep cider-mill trestle with a broken plank gap requiring a timed `[Space]` ramp jump!
- **Guidance Ladder:** Tier 1 (`2 fails`): R. points down: *"Wind spun that sign - check the white chalk arrow on the dirt!"* Tier 2 (`4 fails`): R. leans far out to stabilize tilt (`+45%` damping) and calls `"LOW BRANCH [S]!"` / `"REAL LANE UP [W]!"` early. Tier 3 (`6 fails`): Cart bursts straight through the haystack cleanly!
- **Near-Fail -> Signature -> Afterglow:** Cart tips onto one wheel for `0.9s` after landing the trestle jump -> settles upright into Granny Wen's hay buffer -> **20 red/gold apples rain out of the air and one bonks softly onto R.'s head** (`triggerSignatureMoment`: `"Saved the festival cider."`, `festivalLightId: "cart"`). Granny Wen (`4310`) pours one steaming mug they share (`awardItem("festival_cider", 1)` + unlocks `sq-cider` progress!).

### 6.3 `rain_dance.js` - Rain Dance Under the Shared Umbrella (Carbon Track `C4`)
- **Location:** Outdoor on Act V Wisteria Lotus Island (`RAIN_DANCE_SPOT = { x: 8048, y: 192 }`, prompt `"E RAIN DANCE"`, right beside `c-rain` R. at `8068`). During `rainDance.active`, `rainDance` temporarily owns R. at `8068` (`exclusiveHeroScene = true`, zero duplicate R.!).
- **Story Setup:** R. tilts the red lacquer umbrella over both of them: *"Rain ruined my whole schedule anyway... dance with me till the clouds break?"*
- **The "Figure It Out" Trick:** Don't stare blindly at UI letters - **watch the 4 rain puddles around their boots!** `0.48s` before every lo-fi waltz beat (`audio?.playPedestal?.(note)`), one puddle ripples & gleams warm `#fad672` gold:
  - **West puddle gleam** -> `[A / ArrowLeft]` ( synchronized left glide-step + water fan splash!)
  - **East puddle gleam** -> `[D / ArrowRight]` (synchronized right glide-step!)
  - **overhead canopy raindrop halo** -> `[Space / W / ArrowUp]` (Poppy twirls `row 4, col 1..4` under R.'s raised umbrella hand, flinging 10 silver droplets off the lacquer rim!)
  - **Center twin-boot puddle gleam** -> `[S / ArrowDown]` (gentle waltz dip / bashful shoulder-lean!)
- **3 Escalating Verses:**
  - **Verse 1 (4 beats, `1.35s` spacing):** Gentle 2-direction glide + 1 twirl.
  - **Verse 2 (5 beats, `1.15s` spacing):** Adds `[S]` dip + alternating puddles.
  - **Verse 3 (6 beats, `1.00s` spacing):** Full waltz combo ending on a final `[S]` dip!
  - Missing `>= 3` steps in one verse makes Poppy step softly on R.'s boot (`"Oops - sorry!"` -> R. laughs: *"Stop apologizing, my boots needed washing anyway"* - direct living tie-in to **Letter 07 `sorry-habit`**!) and restarts **only the current verse** in `1.1s` (`fails++`).
- **Guidance Ladder:** Tier 1 (`2 fails`): R. smiles: *"Watch our feet - whichever puddle flashes gold tells you the next step!"* Tier 2 (`4 fails`): R. counts `"Left... Right... Spin... Dip!"` in subtle floating gold text above the puddles and widens beat window `+-0.26s -> +-0.44s`. Tier 3 (`6 fails`): R. catches her waist on the stumble and turns it straight into the final dip!
- **Signature Moment:** On the Verse 3 final dip, **all falling raindrops freeze suspended in mid-air like glittering diamonds for `0.65s`**, a warm golden sunbeam parts the purple clouds, and both blush nose-to-nose (`triggerSignatureMoment`: `"Rain stood still."`, `festivalLightId: "rain_dance"`).

### 6.4 `chapter_market.js` - Festival Night Market & Photo Booth (Neon Track `N3`)
- **Gate:** `NIGHT_MARKET_GATE = { id: "ch-market", x: 9848, y: 208, exitX: 9868, exitY: 208, prompt: "E NIGHT MARKET", title: "ACT VI CHAPTER: LANTERN NIGHT MARKET" }`
- **Layout (`1440px` cozy lantern-strung evening lane, `floorY = 204`, R. strolls side-by-side at `px - 26`):**
  Contains **3 playable festival stalls** (`x = 320`, `640`, `960`), **1 Candy-Apple Bench** (`x = 1120`), and **1 Vintage Curtain Photo Booth** (`x = 1280`). Completing **any 2 of 3 stalls** lights the East Arch (`x = 1380`) and awards `festivalLightId: "market_lantern"` (doing all 3 awards a bonus star token!).
  1. **Stall 1 - Goldfish Paper-Scoop (`x = 320`, `"E GOLDFISH"`):** Mini water-tub canvas overlay (`140x76` centered above stall). Move paper `poi` scoop `[A/D/W/S]`, press `[Space/E]` to scoop 3 darting orange koi. **The Trick:** Dipping while koi swim deep wets and tears the paper meter (`tear += dt * 0.55`); **wait until the hanging stall lantern dims every `2.4s`**, which draws koi up to the surface where scooping costs almost zero paper wear!
  2. **Stall 2 - Bottle Ring Toss (`x = 640`, `"E RING TOSS"`):** Angle + power ring toss onto 3 glass milk bottles. **Emotional Easter Egg:** R. tosses alongside Poppy and **deliberately overthrows his rings** when she is behind; if Poppy faces left (`[A]`) mid-throw to catch him, he blushes (`nervous_rub`): *"Okay fine, I wanted you to win the plush bunny!"*
  3. **Stall 3 - Festival Lantern Painter (`x = 960`, `"E PAINT LANTERN"`):** Poppy & R. kneel together painting their shared moonrise lantern! Cycle `[A/D]` or click between 4 handcrafted 16-bit motifs (`"sakura"` crimson blossoms, `"crescent"` silver moon & clouds, `"firefly"` golden swarm spiral, `"constellation"` linked stars) and press `[E]` to stamp wax seal. **Saves to `runtime.stats.memory.lanternPattern` - this EXACT painted motif renders on the hero lantern released first at the Wishing Tree!**
  4. **Candy-Apple Bench (`x = 1120`, `"E CANDY APPLE"`):** Zero momos! They share one glossy caramelized candy apple on a wooden bench (`POPPY_EXPRS.sit`), lean in at the same second, clack foreheads slightly, and laugh with hearts.
  5. **Curtain Photo Booth (`x = 1280`, `"E PHOTO BOOTH"`):** Flashbulb snaps 4 times (`playShutter`), displaying a vertical 4-frame booth strip combining your real uploaded photos (`./assets/world/photo_1.png .. photo_4.png` if present, falling back gracefully to pixel-art couple poses of Poppy & R. making silly/blushing faces!).
- **Signature Moment:** Stepping toward the East Arch triggers an early festival test-firework (`playFirework`) bursting rose-gold overhead; both look up together and R.'s hand brushes hers (`triggerSignatureMoment`: `"Under the first firework."`, `festivalLightId: "market_lantern"`).

### 6.5 `chapter_fog.js` - Fog Forest Separation & Run-Into-Hug Reunion (Carbon Track `C2`)
- **Gate:** `FOG_GATE = { id: "ch-fog", x: 11528, y: 208, exitX: 11564, exitY: 208, prompt: "E MIST TRAIL", title: "ACT VII CHAPTER: THE FOG FOREST" }`
- **Why This Chapter Matters Most:** The emotional low point. Halfway to the ruins, silver-indigo fog rolls across the cedar path. Poppy turns back (`POPPY_EXPRS.look_back`) and **R. is gone**. Music ducks to sparse quiet felt-piano notes; saturation drops via a cool `rgba(24, 26, 46, 0.44)` mist layer; Poppy's max run speed eases gently (`104 px/s`); HUD shows only `"Find R. in the fog..."`.
- **The "Figure It Out" Trick (Sound Tells the Truth, Lights Lie):**
  - Across **3 misty forks** (`x = 580`, `x = 1120`, `x = 1620` inside a `2160px` forest), each fork splits into an **Upper Mossy Root Ledge (`y = 152`)** and a **Lower Hollow Path (`y = 204`)**.
  - A bright cyan **Will-o'-Wisp** bobs alluringly in front of the **WRONG** branch. Walking `110px` down the wisp's decoy branch thickens the mist and resets Poppy softly (`1.1s` mist swirl, zero heart damage, `fails++`) back to that fork's stone marker!
  - Every `2.5s` (or whenever Poppy presses `[G]` / `[E]` to call out `"R.?!"`), **R.'s distant two-note whistle** plays (`audio?.playWhistle?.(0.55, clarity)` or `playBell(2)` fallback) AND **3 faint warm-gold concentric sound-wave arcs (`#fad672`, alpha `0.34`) pulse out of the TRUE branch** (`Upper` on Fork 1, `Lower` on Fork 2, `Upper` over the fallen cedar trunk on Fork 3)!
- **Emotional Keepsake Clues on the True Path:**
  - **After Fork 1 (`x = 760, y = 152`):** R.'s dropped **teal scarf** snagged on a low branch (`[E]` or touch -> Poppy hugs it to her chest `POPPY_EXPRS.hug_letter`: *"His scarf... it's still warm. He went east."*).
  - **After Fork 2 (`x = 1290, y = 204`):** R.'s dropped **notebook page / Letter 10 (`quiet-panic`)** glowing beside an unlit lantern (`onOpenLetter10` callback opens `quiet-panic` right here if unread - its real words land 10x harder when she is actually searching for him!).
  - **Fork 3 (`x = 1620`):** A massive fallen cedar blocks the lower hollow while 2 cyan wisps dance low; climbing the mossy bark steps (`x = 1580 -> 1636 -> 1692, y = 186 -> 164 -> 146`) clears the trunk into the clearing (`x = 1820, y = 200`).
- **Guidance Ladder:** Tier 1 (`2 fails` / `28s`): Poppy whispers to herself: *"Those blue wisps keep looping me back... listen for the warm gold rings from his whistle!"* Tier 2 (`4 fails` / `55s`): R. whistles every `1.3s` AND a warm golden paper petal drifts directly into the true branch entrance. Tier 3 (`6 fails` / `75s`): R.'s voice breaks right through the mist (*"Over the mossy cedar trunk - follow my lantern!"*), lighting the true ledges bright gold!
- **Near-Fail (`x = 1800..1880`):** For `2.8s`, the whistle stops completely. Total hushed silence. Poppy slows (`POPPY_EXPRS.sad`).
- **Signature Moment (`x = 1900`, Reunion Hug!):** R. shouts *"POPPY!"* from `x = 2060` and sprints in on foot (`companionAction` `0/1`); Poppy auto-runs `40px` east to meet him at `x = 1960` -> **full multi-beat Run-Into-Hug & Lift-Spin choreography** (Poppy `hug_letter` + R. arms-wrap at `6px` spacing, `1.5` turn gentle spin lifting Poppy `5px` off ground, **expanding golden shockwave blasts all fog outward from `(1960, 180)`**, full warm twilight color & music flood back, 24 sakura petals burst!). `triggerSignatureMoment`: `"Never letting you out of sight."`, `festivalLightId: "fog_reunion"`.
- **Afterglow (`3.0s`):** R. ties his spare crimson-gold scarf warmly around Poppy (*"I turned around and the fog swallowed the trail. Don't ever scare me like that again."*) and both walk out side-by-side on foot!

### 6.6 `chapter_tower.js` - Starlight Clocktower Climb (Neon Track `N4`)
- **Gate:** `TOWER_GATE = { id: "ch-tower", x: 12724, y: 208, exitX: 12748, exitY: 208, prompt: "E CLOCKTOWER", title: "ACT VII CHAPTER: STARLIGHT CLOCKTOWER" }`
- **Story Setup:** The old ruin clocktower overlooks the whole moonlit valley, but the ground door is rusted shut. R. taps the stone ivy buttress: *"Best view in the valley is on the clock balcony. Climb with me - I'll boost you up the high ledges!"*
- **Vertical Camera Architecture:** Fixed `480px` (or centered `virtualW`) tower shaft, **`920px` tall** (`y = 860` base courtyard up to `y = 110` starry clock-face balcony; `camY` tracks `Math.max(0, Math.min(650, py - 165))`).
- **The "Figure It Out" Trick (Two Co-Op Moves + Ride the Clock Hand):**
  1. **High Stone Ledges (`> 48px` tall):** Too high even for double-jump! Stand beside R. at the glowing chalk mark and press `[E]` (`"E BOOST!"`) -> R. crouches (`crouch`), laces his hands, and launches Poppy upward (`pvy = -295`, `playUpdraftWhoosh`)! Once atop the ledge, Poppy taps `[E]` at the rope spool (`"E DROP ROPE"`) so R. climbs up on foot right beside her (zero teleporting R.!).
  2. **Beat 2 Brass Clockwork Gears & Giant Minute Hand (`y = 540 -> 280`):** Rotating toothed brass gears act as moving platforms. Across the wide central clock-face gap, **the sweeping brass Minute Hand is NOT a hazard to dodge - it is a solid rotating bridge you jump ONTO at 9-o'clock and ride up to 12-o'clock!**
  3. **Beat 3 Summit Gust (`y = 260 -> 140`):** Chilly night wind gusts blow every `3.6s` (`0.9s` fluttering-pennant telegraph); hold `[S]` or `[E]` (`"HOLD GRIP"`) on ivy rungs for `1.1s` while the gust passes.
- **Guidance Ladder:** Tier 1 (`2 fails` / `28s`): R. points at the clock face: *"That big brass minute hand is flat on top - hop onto it when it swings level!"* Tier 2 (`4 fails` / `55s`): The minute hand pauses `0.85s` at 9-o'clock and 12-o'clock with a soft tick chime, and summit wind push drops by 50%. Tier 3 (`6 fails` / `75s`): R. lowers the maintenance counterweight basket lift from the upper gear so both ride smoothly to the balcony!
- **Near-Fail -> Signature -> Afterglow:** Top stone coping crumbles under Poppy's boot at `y = 156` -> R. lunges from the balcony rail (`companionAction` frame `8`) and pulls her onto the stone parapet -> **a silver-gold meteor shower streaks across the indigo sky** (`triggerSignatureMoment`: `"Above the whole valley."`).
  - Quick warm 2-button wish choice for Poppy (*"Wish we stay just like this"* vs *"Wish tonight never has to rush"* -> saved in `clocktowerWish`). Poppy asks what R. wished; R. rubs his neck (`nervous_rub`): *"Against the rules to tell before the Wishing Tree. Ask me under the branches."* Also awards/unlocks **Letter 09 (`no-movie-lines`)**.

### 6.7 `chapter_ice.js` - Frozen Mirror Lake: Skating Duet & Poppy Saves R. (Carbon Track `C3`)
- **Gate:** `ICE_GATE = { id: "ch-ice", x: 14174, y: 208, exitX: 14756, exitY: 192, prompt: "E FROZEN LAKE", title: "ACT VIII CHAPTER: FROZEN MIRROR LAKE" }`
  *(Note: Bridges Poppy AND R. together from the west shore `14174` straight across Mirror Lake onto the east Shrine bank `14756`, completely solving the old water dead-end!)*
- **Part A - Moonlit Hand-in-Hand Skating Duet (Beats 1 & 2, `x = 80..1180`, `iceY = 202`):**
  - Starlit mirror-ice surface reflecting aurora ribbons, snow-pine silhouettes, and both characters!
  - Poppy and R. glide forward hand-in-hand (`baseVx = 86 px/s`, `[D]` accelerates glide, `[A]` brakes softly, leaving twin curved white skate-blade etchings on the ice!).
  - **Beat 1 (`x = 80..620`):** 3 shimmering golden rhythm rings on the ice; pressing `[Space]` inside a ring triggers a **synchronized couple figure-skate spin** (`row 4, col 1..4`, rising ice crystals, `playNoteRing`).
  - **Beat 2 (`x = 620..1180`):** Dark spiderweb **thin-ice patches** (`4` patches, `w = 44px`) lie along the lane; `[Space]` leap cleanly over them (skating heavy across one cracks it -> quick `1.1s` slip reset to `x = 620`, `fails++`).
- **Part B - The Ice Breaks & Role-Reversal Rescue (Beat 3, `x = 1180..1680`):**
  - **Near-Fail Script (`2.2s` at `x = 1210`):** A loud fracture (`playBridgeCrack` + screen shake) splits the mid-lake sheet! R. shoves Poppy safely east onto solid snow-packed bank (`px = 1490, h = 202`) just as the ice beneath `hx = 1270` gives way! R. drops waist-deep in icy dark water, gripping the jagged ice shelf (`hy = 218`, shivering breath puffs, `"I'm okay - stay back, the middle sheet is paper-thin!"`).
  - **The "Figure It Out" Trick (Poppy Saves R.!):**
    - Between `x = 1310` and `x = 1465` is groaning thin ice. If Poppy walks/runs **upright** (`!pCrouch && Math.abs(pvx) > 12`) onto `1310..1450`, crack lines race under her boots (`"TOO HEAVY UPRIGHT! CRACK!"`) and knock her gently back onto the solid `1490` snow ledge (`1.0s` recovery, `fails++`).
    - **Holding `[S / ArrowDown]` (Flat Ice-Crawl)** drops Poppy low (`row 4, col 0`), distributing her weight so the ice holds with only soft creaks as she inches left (`crawlSpeed = 48 px/s`) to `px <= 1332`!
    - Within `64px` of R. (`px <= 1334`), prompt `"E THROW SCARF"` appears -> pressing `[E]` flings the crimson-gold Fog-Forest scarf in a taut arc straight into R.'s hands!
    - **3-Beat Rhythmic Heave (`"SPACE/E PULL! (1/3..3/3)"`):** Each press hauls R. `6px` higher; on **Pull 2/3**, the ice lip chips and R. slips `4px` back for a heart-stopping `0.5s` gasp before **Pull 3/3** hauls him completely onto safe pack-ice!
- **Guidance Ladder:** Tier 1 (`2 fails` / `24s` in Part B): R. calls out: *"Don't walk upright! Hold [S] to crouch-crawl flat across the ice so it holds your weight!"* Tier 2 (`4 fails` / `48s`): R. jams his wooden broom forward across the ice to `x = 1395`, halving Poppy's crawl distance (`"Grab my broom tip from there [E]!"`). Tier 3 (`6 fails` / `72s`): Poppy tosses the long scarf end wrapped around a heavy pine branch, hooking R.'s wrist from the safe bank so she only needs the final `[E]` pull!
- **Signature Moment & Afterglow:** Both tumble onto the snowy east bank (`x = 1560`) laughing, exhaling twin frosty breath clouds that curl into a pale heart: *"You saved me. Hey... that's supposed to be my job."* Poppy kneels and wraps the warm scarf back around R.'s neck (`1.4s` tender hold -> `triggerSignatureMoment`: `"You pulled him out."`, `festivalLightId: "ice_rescue"`). Unlocks/awards `wishing_ribbon` + **Letter 11 (`not-an-address`)** if not yet held, and exits onto `x = 14756` with R. walking right beside her toward Barkus!

---

## 7. Upgrades to Existing Missions (`N5`) & Clutter Cleanup (`C1`)

### 7.1 Existing Missions Upgraded with "Figure It Out" Moments & 4-Tier Guidance

| Mission & File | Exact Upgrade Spec (Setup -> "Figure It Out" Trick -> Signature Payoff) |
| :--- | :--- |
| **1. Note 01 Escape** (`engine.js` `noteEscape`) | **Beat 3 Crow Tag (`x = 480..592`):** Instead of floating passively at `592`, a cheeky meadow crow holds Note 01 at `y = 138` (above single-jump) and every `2.1s` **caws (`"CAW!"` + `playBirdFlush`) then swoops down to `y = 168` for `1.0s`**. Wait for the caw, jump, snatch! Tier 2 (`4s` missed jumps): crow perches lower at `y = 176`. Signature: `"First note caught."` |
| **2. Canyon Bridge Run** (`coop_moments.js` `BRIDGE_RUN`) | **3 Beats:** Planks `3, 6, 9` glow faint amber + shed dust `0.55s` before dropping (read the safe planks!); at `x = 3530` one top cable snaps (`ropeSnapped = true`), tilting remaining planks `+6px` uphill; final 2 planks drop together requiring jump -> R.'s `0.6s` mid-air wrist-catch freeze-frame (`triggerSignatureMoment`: `"He caught your wrist."`, `festivalLightId: "bridge"`). Afterglow: sitting on east cliff catching breath. |
| **3. Bells & Firefly Swarm** (`engine.js` `FIREFLY_CHASE`) | **Story:** Bells wake the fireflies needed to light tonight's festival lanterns. **Trick:** As Poppy rings the 3 bamboo bells, each bell chimes a color tint (`1=Gold #fad672, 2=Rose #f8bcc8, 3=Mint #8ce0d2`). In Stage 2 (`6260..6548`), the swarm splits into 3 mini-swarms of those colors hovering within `90px`; **touch them in `Gold -> Rose -> Mint` order** (wrong color softly bounces + flashes the right color pill; Tier 2 locks already-tagged colors). Signature: fireflies swirl into a glowing **2.0s heart around Poppy & R.** before flowing into her back-lantern (`festivalLightId: "fireflies"`). |
| **4. Skip-Stone Truth Duel** (`stone_duel.js`) | **Story Stakes:** *"Deal: whoever skips shorter says one honest thing out loud."* Add a fluttering **far-shore wind pennant** (`CALM -> Flat Slate`, `TAILWIND -> Sun Pebble`, `CROSSWIND -> heavy Jade Stone`) so reading the flag rewards smart stone selection! Include **5 genuine alternating confessions** (3 from R. when she wins rounds, 2 gentle playful ones if he wins a round, plus comedic rematch slip if he reaches 3 first so she can always win!). |
| **5. Festival Tea Relay** (`coop_moments.js` `TEA_RUN`) | **Story Setup:** Auntie Mei (`10374`) waves frantically: *"My delivery boy twisted his ankle! If the 3 Lantern Elders don't get hot tea before moonrise, nobody blesses the lanterns!"* R. volunteers both of them. **Trick:** Add **1 pompous white festival goose** patrolling `x = 10720..10768` in Stage 2! If Poppy sprints (`|vx| > 78`) near the goose, it honks (`"HONK!"`) and bumps her tray tilt; **if she slows to a calm walk (`|vx| <= 72`), the goose bows politely and lets her pass untouched!** Finish (`11020`): Elders Hsu & Priya raise porcelain cups in sync, mug clink + heart-braided steam (`festivalLightId: "tea_elders"`). |
| **6. Barn Hens & Rooster Pincer** (`chicken_coop.js`) | **Story:** Early festival firework tests spooked Govind's flock. **Beat 3 Final Bird (`poppyScore >= 3`):** Spawn **1 Gold-Plumed Boss Rooster** (`kind: "rooster"`) that jukes away from solo approaches! **Trick:** Herd it toward R. (`|rooster.x - coop.heroX| < 54`) so R. spreads his arms blocking one side while Poppy scoops from the other (`"PINCER CATCH!"`). Signature: rooster hops onto R.'s head as round ends! |
| **7. Barkus Satchel Showdown** (`dog_boss.js`) | **Story:** Hungry stray Barkus snatched R.'s leather satchel (holding Letter 12 & the festival ticket!) during the ambush (`15210`). Draw the brown strap/envelope peeking from Barkus's mouth! **Trick:** After a charge or leap, Barkus stops for `1.15s` to **shake snow off his coat** (warm gold rim + snow spray) - prime `2x` vulnerable window! **Phase 2 (`bravery <= 9`):** Blizzard knocks R. to one knee once; stand within `36px` in front of R. and deflect/hit Barkus (`"PROTECTED R.!"`). **Phase 3 (`bravery <= 4`):** R. braces his broom locking Barkus while a golden drift spawns -> 1 Golden Mega Snowball pops the satchel high in **slow-mo** for Poppy to catch! **Mercy Afterglow:** Instead of Barkus bolting scared forever, he sits whimpering hungrily; prompt `"E OFFER TREAT"` lets Poppy toss a tea macaron (`barkusBefriended = true`, happy tail-wag hearts, Barkus trots east to sit faithfully beside the Wishing Tree!). |

### 7.2 Clutter Cleanup Without Breaking `test_huge_world.mjs` (`C1`)
1. **`sidequests.js`:** Keep all 6 objects in `SIDEQUEST_CATALOG` with exact IDs (`sq-mail`, `sq-cider`, `sq-tea`, `sq-chimes`, `sq-fish`, `sq-lanterns`) so `comp.total === 40` stays green! Update `sq-mail.title` to `"R.'s Trail Notes"` and add a `noteLine` string to each of the 9 `SIDEQUEST_PICKUPS` (`pc-1..3`, `mt-1..3`, `wr-1..3`) so picking any of them pops a sweet 1-line handwritten trail note from R. via `showWhisper`!
2. **Echo Pedestals (`ECHO_PEDESTALS`) & Dusk Crystals:** Keep them grounded in the world as rewarding optional chime/star discoveries, **remove them from `computeNextGoalText()`** so the top-left Goal pill NEVER nags her about pedestals or crystals!
3. **New Clean `computeNextGoalText()` (`engine.js ~L2012`):**
   - `noteEscape?.active` -> `"Goal: Wait for the crow's caw & catch Note 01!"`
   - `x < 1800 && poppies < 3` -> `"Goal: Pick 3 Wild Poppies for R. (${poppies}/3)"`
   - `x < 3660 && !coopMoments.bridge.done` -> `"Goal: Cross Windmill Ridge (or Fly Kites [E])"`
   - `x < 5400 && !sidequestsDone.has("sq-cider")` -> `"Goal: Help Granny Wen's Cider Cart east"`
   - `x < 7200 && !chaseWon` -> `"Goal: Ring 3 Bamboo Bells & catch Firefly Swarm"`
   - `x < 9000 && !sidequestsDone.has("sq-fish")` -> `"Goal: Dance in the Rain [E] & Skip-Stone Duel"`
   - `x < 11200 && !coopMoments.tea.done` -> `"Goal: Visit Night Market [E] & Auntie Mei's Tea Relay"`
   - `x < 13600 && !chickenCoop.won` -> `"Goal: Cross Fog Trail, warm Sky-Lantern & Barn Hens"`
   - `x < 15150 && !dogBoss.defeated` -> `"Goal: Cross Frozen Mirror Lake [E] toward the Shrine"`
   - `!dogBoss.defeated` -> `"Goal: Win back R.'s satchel from Barkus!"`
   - `!finaleShown` -> `"Goal: Meet R. under the Moonlit Wishing Tree"`
   - Default -> `"Goal: Stroll Forever Pier hand-in-hand"`

---

## 8. Wishing Tree Finale (`16240`) & Forever Pier (`16340..16780`) Rebuild (`C5`)

### 8.1 Three Hard Bug Fixes Included in `C5`
1. **Fix Stale Finale Lantern & Confetti Spawns (`engine.js` L1617, L1625, L1849):**
   - Change `15380 + Math.random() * 400` -> `16060 + Math.random() * 380`
   - Change `15480 + Math.random() * 260` -> `16110 + Math.random() * 260`
   - Change `15400 + Math.random() * 340` -> `16080 + Math.random() * 340`
2. **Reflect R. Alongside Poppy in All Ponds & Forever Pier (`engine.js` `drawWaterBodies` L7190):**
   - Right after `drawPoppy(reflectCtx, camX, false, true);`, draw whichever single R. is active near water (`handHold`, `c-rain`, `stoneDuel`, `cutscene`) onto `reflectCtx` so R. is never a ghost missing from water reflections!
3. **Add Moonlit Sea Reflection Underneath Forever Pier (`level.js` `WATER_ZONES` L73 & `engine.js`):**
   - Add `{ x0: 16340, x1: 16796, surfaceY: 214, mode: "shallow", style: "moon", stones: [], boatX: null, koi: false, underPier: true }` to `WATER_ZONES` (note: `groundYAt(16340..16800)` stays `192` boardwalk timber in `TERRAIN_SPANS`, so Poppy & R. walk solidly at `y = 192` while shimmering moonlit water at `y = 214..270` + timber pier pilings every `64px` reflect both of them underneath!).

### 8.2 Choreographed Wishing Tree Finale Sequence (`x = 16240`)
1. **The Gathered Valley Clearing (`x = 16048..16156, y = 192`):** As Poppy walks past `x = 15980` after calming Barkus, the warm faces from her night are quietly gathered by the torii welcoming her with soft smiles (no noisy overlapping bubbles): Granny Wen (`16056`), Auntie Mei (`16084`), Elder Hsu (`16112`), friendly Barkus sitting wagging his tail (`16142` if `barkusBefriended`), and the **Shy Sky-Lantern** drifting gently down at `(16224, 146)` casting warm rose-gold light!
2. **Hanging the Festival Light (`cs.t = 0.8..2.6s`):** Golden sparks stream from Poppy's back-lantern up into the Wishing Tree canopy (`x = 16188`); colored silk ribbons & fireflies ignite across the branches matching `stats.memory.festivalLights.length`.
3. **Pinned Playthrough Polaroids (`cs.t = 2.4..5.2s`):** Up to 5 mini Polaroid frames from `runtime.photoReel` flutter onto a glowing string between the tree branches, showing tiny live snapshots of her actual run!
4. **R.'s Clocktower Wish & The Reveal Line (`story_pack.js` `getClimaxPayload`):**
   - Lead-in line weaves:
     - *"Remember my secret wish up on the clocktower? You're standing in it."* (if `clocktower` visited)
     - **"I planned every step of tonight for the Lantern Festival. And every single part that went wrong turned into my favorite part."**
     - Plus 1 personalized callback to her effort/choices (her hardest-won mission from `fails`, saving him on the frozen lake, finding him in the fog, dancing in the rain, or wearing his poppy hairpin).
5. **Saying "Yes!" -> Custom Painted Lantern Rises First & Pre-Dawn Pier:**
   - Clicking `"Yes!"` launches **her custom-painted Night Market lantern (`stats.memory.lanternPattern`)** rising center-stage from `(16216, 184)`, followed by 28 glowing festival lanterns, Elders raising tea cups, and Barkus giving a happy bounce!
   - Adds `"Save Keepsake Photo Strip (.png)"` button in `#climaxActions` calling `downloadKeepsakeStrip(...)`.
   - As Poppy & R. hold hands walking east onto **Forever Pier (`16340..16768`)**, a soft rose-gold pre-dawn gradient warms the eastern horizon (`y = 90..192`) reflected in the moonlit water below!

---

## 9. Master 16-Bit Animation & Sprite-Sheet Expansion Bible (124 New Sprite Frames + 15 Everyday Movement/Interaction Animations + 26 Live Micro-Animations)

> [!IMPORTANT]
> **Why 16-Bit Animations Get Missed (And How Every Builder MUST Fix It):**
> At `480x270` virtual resolution (`48x48` characters), a `1px` bob or a `0.12s` pose swap is **invisible to a human player** during gameplay! Every builder model (Carbon, Neon, Hydrogen, Helium) MUST enforce the **7 Laws of 16-Bit Readability** below on every movement, `[E]` interaction, mission action, and cutscene.

### 9.0 The 7 Mandatory Laws of 16-Bit Animation Readability
1. **Break the Outer Silhouette by `5px to 14px`:** Never animate only inside the torso! Swing arms clear outside the body box, flare Poppy's dress `6-9px` wide on turns/jumps, whip scarves & R.'s coat tails `8-13px` behind, and hold props (`envelope`, `teacup`, `snowball`, `flower`, `lantern`, `scarf`) out in open negative space away from the chest.
2. **3-Phase Timing (`0.18s Wind-Up -> 0.12s Smear Action -> 0.45s-0.75s Key-Pose Hold`):** Fast 16-bit animations without a wind-up and hold blur past unseen. Every jump, throw, catch, pluck, boost, high-five, or hug MUST:
   - **Wind-up / Anticipation (`0.16-0.24s`):** Lean or crouch `3-5px` in the *opposite* direction (`scaleX = 1.16, scaleY = 0.84`).
   - **Bold Smear Crescent (`0.10-0.14s`):** Draw a `10-20px` curved `#fff4e2` / `#fad672` pixel crescent tracing the hand/broom/stone/skirt arc!
   - **Readable Hold (`0.45-0.75s`):** Hold the widest silhouette frame long enough for her eye to savor it.
3. **Contact Hitstop (`50-75ms` Micro-Freeze) + `8-15%` Camera Nudge:** Whenever hands clasp, a high-five lands, a teacup/letter/satchel is caught, or a snowball crits, trigger a `0.055s` hitstop right on the contact frame + `triggerCameraZoom(0.08, 0.45, x, y)`.
4. **Auto Backlight Rim Against Dark Backgrounds:** In twilight/night biomes (`x >= 5400` or inside Fog/Clocktower/Shrine), dark `#1b1224` sprite outlines vanish against dark pines. Always draw a soft `26-40px` warm radial backlight (`rgba(250, 214, 114, 0.22)`) or `1px` `#fad672` rim behind active interaction poses!
5. **3-Frame Secondary Lag (Scarf, Bow, Coat, Tassels):** Hair bows, `12px` trailing scarves, lantern tassels, and R.'s coat hem must lag `3-4 frames` behind body acceleration and whip forward when stopping.
6. **World Recoil (Props Must Move Back!):** Nothing in the world stays rigid when touched! Benches dip `2px` when sat on; mailboxes pop their red flag on a spring; apple trunks bend `3px` & shed leaves; stone lanterns rock on their hooks when lit; coop doors swing & bounce; lily pads sink `3px` under boots!
7. **Bold `1.5x` Outlined Emotes & Prop Callouts:** Render reaction emotes at `24x24` (`1.5x`) with a `1px` `#fff4e2` halo during missions so joy, panic, and blush read effortlessly on large and ultrawide monitors.

### 9.1 `tools/build_festival_animations.py` -> 3 New Sprite Sheets (124 Handcrafted Frames)
*(Note: `test_huge_world.mjs` dynamically validates every URL in `ASSET_MANIFEST` for existence and `size > 100` bytes while keeping `assets/phase0/` locked at `21` files. Adding `coupleDuet`, `festivalActors`, and `interactExt` to `assets/world/` and `ASSET_MANIFEST` passes `test_huge_world.mjs` cleanly.)*

#### Sheet A: `assets/world/couple_duet_sheet.png` (`640x336`, `10 cols x 6 rows`, `64x56` cells, anchor `(-32, -50, 64, 56)`)
| Row | Theme | Exact Frame-by-Frame Choreography (`col 0 .. col 9`, play at `6-9 fps` with `>= 0.55s` hold on key poses!) |
| :--- | :--- | :--- |
| **Row 0** | **Rain Dance Waltz** (`rain_dance.js`) | `0`: Synced left waltz glide under shared red umbrella (hems swept right, boot splash). `1`: Synced right waltz glide. `2..5`: **4-frame 360-degree Poppy under-umbrella twirl** beneath R.'s raised arm (cream skirt bell-flare, crimson scarf arc, silver water droplets). `6`: Bashful shoulder-lean. `7`: Laughing forehead touch. `8..9`: **2-frame Romantic Final Waltz Dip** (R. supports Poppy's waist, red umbrella tilted behind them like a crimson moon halo, nose-to-nose blush!). |
| **Row 1** | **Fog Reunion Hug & Lift-Spin** (`chapter_fog.js`) | `0..1`: Desperate open-arms run-in stride A & B. `2`: **Embrace impact** (Poppy buries face in R.'s teal shoulder, his arms wrap tight, scarf whips forward). `3`: Deep relief squeeze (eyes shut). `4..7`: **4-frame 360-degree Lifted Couple Spin** (Poppy lifted `5px` clear of moss, knees tucked slightly back, dress & teal coat tails swirling around center!). `8`: Forehead-to-forehead catch-breath hold. `9`: R. gently tying his crimson-gold scarf under Poppy's chin! |
| **Row 2** | **Frozen Lake Skate & Rescue** (`chapter_ice.js`) | `0..1`: Hand-in-hand synchronized ice-skate glide left-edge & right-edge. `2..3`: **Couple Figure-Skate Arabesque & Spin**. `4..5`: **Poppy Flat Prone Ice-Crawl** (`52px` low horizontal belly-crawl, elbows pulling forward alternating left/right so weight spreads across thin ice!). `6`: **R. Waist-Deep in Broken Ice** gripping jagged white ice rim shivering. `7`: R. reaching both hands upward catching the tossed crimson-gold scarf. `8`: Both tumbled back on snowbank laughing. `9`: Poppy kneeling close wrapping the scarf snugly around R.'s neck! |
| **Row 3** | **Clocktower, Kites & Cart** (`chapter_tower/kite/cart`) | `0`: R. two-handed stirrup crouch (`"BOOST"` ready). `1`: R. upward heave launching Poppy skyward. `2`: R. leaning over stone parapet catching Poppy's wrist mid-crumble! `3`: R. climbing hand-over-hand up Poppy's dropped hemp rope. `4`: **Balcony Stargaze Sit** (both sitting on clock ledge dangling boots, R.'s head resting gently toward Poppy's shoulder). `5..6`: Two-handed kite-line lean-back tug & lying back on grass watching kites. `7..8`: Apple-cart hard left lean & hard right lean. `9`: **Comic red apple bonking off R.'s head** while Poppy covers a giggle! |
| **Row 4** | **Wishing Tree Kneel & Chemistry** (`engine.js`, `cutscenes.js`) | `0`: R. hastily tucking gold-cornered Festival Ticket behind his back. `1`: Caught-peeking shy neck-rub with `2px` pink cheek blush. `2..3`: **Petal-in-Hair Brush** (R. reaching gently to brush a fallen sakura petal off Poppy's bow -> Poppy shy smile). `4`: R. taking a deep breath, hand over heart. `5`: **Smooth drop onto one knee**, teal coat tail settling on grass. `6`: **One-knee Promposal Offer** lifting glowing Festival Ticket & wildflower bouquet with both hands. `7`: Hopeful upward gaze hold. `8`: **"Yes!" Spring-Up Hug**. `9`: Holding clasped hands high toward the rising lantern sky! |
| **Row 5** | **Night Market & Barkus Mercy** (`chapter_market`, `dog_boss`) | `0`: Kneeling side-by-side dipping paintbrushes. `1`: Painting their shared paper lantern. `2`: Pressing the gold wax seal together. `3..5`: **Candy-Apple Bench** (`3`: both leaning in toward one glossy red candy apple; `4`: cute gentle forehead clack; `5`: laughing nose-scrunch!). `6..9`: **Barkus Mercy Arc** (`6`: Barkus sitting small with drooped floppy ears; `7`: nose stretched sniffing Poppy's offered macaron; `8`: happy chomp with perked ears & tail blur; `9`: **Barkus curled asleep in a cozy ball** for Forever Pier!). |

#### Sheet B: `assets/world/festival_actors_sheet.png` (`384x144`, `8 cols x 3 rows`, `48x48` cells)
- **Row 0 (`0..7`) - Pompous White Festival Goose (`coop_moments.js` Tea Relay):** `0..3` chest-puffed waddle cycle; `4..5` polite gentleman wing-bow (triggered when Poppy walks calmly `|vx| <= 72`); `6..7` wings-spread neck-out `"HONK!"` charge (triggered when Poppy sprints!).
- **Row 1 (`0..7`) - Gold-Plumed Boss Rooster & Cheeky Ridge Crow:** `0..1` proud gold-and-emerald rooster strut; `2` panicked wing-flap juke; `3` **rooster perched proudly on top of R.'s head**; `4..5` black ridge crow wingbeat glide; `6` beak-wide `"CAW!"` telegraph; `7` low swoop clutching Note 01 envelope in talons!
- **Row 2 (`0..7`) - Diamond Kites & 4 Custom Painted Hero Lanterns:** `0..1` crimson Poppy kite flex A/B; `2..3` teal Swallow kite flex A/B; `4` `"sakura"` blossom painted lantern; `5` `"crescent"` silver-moon lantern; `6` `"firefly"` golden-spiral lantern; `7` `"constellation"` star-thread lantern (each with swaying silk tassel!).

#### Sheet C: `assets/world/poppy_interact_ext_sheet.png` (`480x192`, `10 cols x 4 rows`, `48x48` cells, anchor `(-24, -42, 48, 48)`)
*Dedicated to **high-frequency in-game movement, `[E]` interactions, and active mission animations** she sees every few seconds while playing!*
| Row | Category | Exact Frame-by-Frame Choreography (`col 0 .. col 9`, bold `6-12px` silhouette breaks!) |
| :--- | :--- | :--- |
| **Row 0** | **Poppy Expressive Movement** (`engine.js`) | `0..1`: **Running Turn-Around Skirt-Swish Pivot** (weight planted back, skirt & scarf whipping `9px` across, hair bow trailing). `2..3`: **Petal-Dash `[Shift]` Anime Wind-Tuck** (`22 deg` forward lean, both arms swept back, dress streaming horizontally). `4..6`: **3-frame Mid-Air Double-Jump Tuck Sommersault** (scarf tracing a crimson ring!). `7..8`: **2-frame Platform Ledge Hop-Mantle** (hands plant on grass lip -> knees vault up). `9`: **Arms-Wide Lilypad / Beam Tightrope Balance**! |
| **Row 1** | **Poppy `[E]` World Interactions** (`engine.js`) | `0..1`: **Pluck & Overhead Zelda Hold** (`0`: deep knee-bend reaching `10px` forward; `1`: rising tall holding flower/note/apple/charm high above head with both hands for `0.5s`!). `2..3`: **Lantern Wick-Light** (`2`: leaning forward offering her glowing glass lantern out; `3`: shielding eyes happily as the stone lantern flares gold). `4..5`: **Kneel & Gentle Animal Petting** (low kneel extending palm `9px` forward stroking up/down for bunnies, cat, and Barkus). `6..7`: **Two-Handed Tree Shove / Bell Hop-Tap / Crank Turn**. `8..9`: **3/4-Back Doorway & Chapter-Gate Step-In** (turning into the warm lit arch instead of fading sideways!). |
| **Row 2** | **Poppy Active Mission Moves** (`stone_duel`, `coop`, `ice`, `dog`) | `0..2`: **3-frame Side-Arm Stone-Skip Whip** (`0`: hip-twisted backswing coil; `1`: wide horizontal arm-whip + `16px` smear; `2`: one-leg follow-through watching the pond!). `3..4`: **2-Handed Hen Dive & Flapping Carry** (arms wrapped around a big flapping hen). `5..6`: **Two-Handed Rope / Scarf Heave-Pull** (leaning `25 deg` back hauling R.'s scarf / kite string hand-over-hand!). `7..8`: **Two-Mitten Snowball Pack (`pat-pat`) & Pitcher Leg-Kick Windup**. `9`: **Mid-Stride One-Hand High-Five Leap**! |
| **Row 3** | **R. Active Traversal & Co-Op Moves** (`companion_director`, `coop`, `stone_duel`) | `0..1`: **R. Ledge Jump-Up & Soft Knee-Bend Landing** (so R. actually jumps steps/puddles instead of sliding!). `2`: **R. Turn-Around Coat-Flare Pivot**. `3..4`: **R. Shading Eyes (`hand-to-brow`) Watching Poppy's Stone Skip & Cheer Fist-Pump!** `5..6`: **R. Two-Handed Teacup Toss & Panicked Tray-Balance Tilt** (elbows high!). `7..8`: **R. Pincer Wide-Arms Rooster Block** (knees bent, arms spread `34px` wide herding the gold rooster!). `9`: **R. Mid-Stride High-Five Reach** (pairs with Poppy Row 2 `col 9`!) |

---

### 9.3 15 High-Frequency In-Game Movement, Interaction & Mission Animations (Seen Every Few Seconds!)
Builders MUST wire these directly into `engine.js` and mission modules so the game feels tactile every single second - not only in cutscenes:

1. **Running Turn-Pivot + Heel Dust (`engine.js` `physicsStep` & `drawPoppy`):** Reversing horizontal input while `|vx| > 72` plays `interactExt` Row 0 `col 0..1` for `0.15s` with a `6px` heel dust puff (`playSkid`).
2. **Double-Jump Sommersault + 8-Petal Ring (`engine.js`):** Second air-jump plays `interactExt` Row 0 `col 4..6` over `0.32s` while spawning `8` radially expanding crimson/pink petals around Poppy's center.
3. **Petal-Dash Forward Tuck + Slipstream Wake (`engine.js`):** Pressing `Shift` uses `interactExt` Row 0 `col 2..3`, spawns `3` warm coral/gold silhouette afterimages, and bends nearby `SCATTER` grass/flowers sharply in her wake!
4. **Automatic Top-Edge Ledge Mantle (`engine.js`):** Clipping within the top `8px` of any `STATIC_PLATFORMS` or step-up ledge while rising/falling plays `interactExt` Row 0 `col 7..8` (`0.16s` smooth hop onto the top surface - also prevents frustrating missed-by-2px jumps!).
5. **Lilypad & Stepping-Stone Balance Dip (`engine.js`):** Standing on narrow water stones or frog pads uses `interactExt` Row 0 `col 9` (arms out balancing) while depressing the pad `3px` with a concentric water ring!
6. **3-Beat Wax-Letter Pluck & Seal-Break (`engine.js` `openLetter`):** Touching/pressing `[E]` on a letter plays a `0.42s` beat BEFORE opening the parchment modal: Poppy plucks the envelope -> `5` tiny red wax pixels pop off with a crisp `playCorkPop` / `playLetterOpen` -> holds `hug_letter`!
7. **Wick-to-Wick Stone Lantern Ignition + Hook Swing (`engine.js`):** Lighting any lantern plays `interactExt` Row 1 `col 2..3` (`0.38s`), arcs a bright `10px` gold spark from Poppy's lantern to the stone lantern, rocks the lantern head gently, and blooms warm radial light!
8. **Zelda-Style Kneel-Pluck & `0.48s` Overhead Item Hold (`engine.js`):** Picking up any Wild Poppy, Trail Note, Dusk Crystal, or Charm plays `interactExt` Row 1 `col 0..1` lifting the actual item sprite `12px` above Poppy's head with a golden starburst halo so she NEVER misses what she just picked up!
9. **Physical Prop Recoil on Trees, Bells, Cranks, Spyglasses, Gramophones & Doors (`engine.js`, `minigames.js`):**
   - *Apple Trees:* `Row 1 col 6` shove -> trunk bends `3px`, `10` autumn leaves flutter down, dropped apples bounce twice!
   - *Bamboo Bells:* `Row 1 col 7` upward tap -> bell swings `+-32 deg` damped pendulum + expanding gold sound rings!
   - *Doorways & Chapter Gates:* `Row 1 col 8..9` (`0.35s`) turning `3/4` into the lit arch walking forward (`scale 1.0 -> 0.88`) during fade!
10. **Tactile Kneel-and-Stroke Animal Petting (`engine.js`, `indoor.js`, `dog_boss.js`):** Pressing `[E]` on any bunny, the Tea Shop cat, or post-fight Barkus plays `interactExt` Row 1 `col 4..5` (`0.65s` two-stroke hand bob) while the animal squints happy eyes, leans `2px` into her hand, and pops a `24x24` outlined heart!
11. **Mid-Mission Checkpoint Co-Op High-Five! (`coop_moments.js`, `chicken_coop.js`, `chapter_*`):** Whenever Poppy & R. clear a mid-mission stage within `42px` of each other (Tea Relay `10696` refill, Barn 3rd hen, Clocktower gear deck, Barkus Phase transition), both flash `interactExt` Row 2 `col 9` + Row 3 `col 9` for `0.28s` with `0.05s` hitstop, a crisp clap chime, and a `14px` gold star burst between their palms!
12. **R. Real Ledge-Jumps & Puddle-Hops (`companion_director.js`, `coop_moments.js`):** Whenever R.'s ground height changes by `>= 8px` or crosses a puddle while following Poppy, trigger `interactExt` Row 3 `col 0..1` (`vy` parabolic hop arc + landing dust) instead of sliding horizontally!
13. **Skip-Stone Side-Arm Whip + R. Shading-Eyes Reaction (`stone_duel.js`):** Throwing in `stone_duel.js` plays Poppy's 3-frame side-arm whip (`Row 2 col 0..2`) with a `16px` cream smear crescent while R. switches to `Row 3 col 3` (hand shading brow watching her pebble skip across the water, then `col 4` fist-pump when she beats his flag!).
14. **Two-Handed Tug-of-War Physics (`chapter_ice.js`, `chapter_kite.js`, `chapter_tower.js`):** Pulling R. from the broken ice or reeling kite gusts uses `Row 2 col 5..6` leaning `25 deg` back with taut vibrating rope/scarf catenary lines and boot-heel snow/grass spray!
15. **Two-Mitten Snowball Pack & Wide Broom-Slash Arcs (`dog_boss.js`):** Scooping snow shows `Row 2 col 7` (`pat-pat` growing snowball `2px -> 7px` in hands); charged throws use `Row 2 col 8` pitcher kick + throw smear; R.'s broom blocks draw `26px` multi-band `#fad672` / `#fff4e2` crescent slash trails!

---

### 9.2 26 Live Procedural & Physics Micro-Animations (`her-garden-2d/game/micro_animations.js`)
Implement as lightweight pure-canvas / particle / state helpers (`<= 0.3ms/frame`, zero heavy allocations) called from `physicsStep` and `render`:

#### A. Couple Micro-Chemistry (7 Animations)
1. **Caught-Looking Glance Chain:** When Poppy stands idle within `64px` of R. facing *away* for `1.6s`, R. leans `1px` forward peeking with a `2px` `#f8bcc8` blush dot; the instant Poppy flips toward him, he snaps to `coupleDuet` Row 4 `col 1` (neck-rub) with a tiny sweat drop (`emotes` `col 5`). Catch him peeking **3 times** -> both pop `1.5x` heart emotes and giggle!
2. **Synced Boot-Step Cadence & Shoulder-Stop Overshoot:** During `handHold.active`, drive R.'s walk cycle phase directly from Poppy's `walkPhase` so their boots strike the ground in unison; when Poppy stops (`|vx| < 6`), R. glides `3px` past and eases back shoulder-to-shoulder while their clasped wrist arc swings gently forward-and-back (`sin(walkPhase) * 2.5px`) instead of bouncing vertically.
3. **Rain-Shield Umbrella Tilt & Darkened Outer Sleeve:** In Act V rain (`7520..8784`), whenever wind gusts blow, R. tilts the shared red umbrella `4px` toward Poppy (`rot = -0.11 rad`) so rain drips off the far rim onto *his* outer teal shoulder (tint outer `6x12` sleeve strip `rgba(25, 33, 60, 0.34)`) while Poppy stays dry; when the gust subsides, R. flicks the umbrella (`8` silver `water_foam` droplets spray off the canopy!).
4. **Shared Cold-Air Breath Heart (`x >= 11200`):** R. exhales soft pale mist puffs (`cloud_lit`, alpha `0.38`) on an alternating `2.2s` beat with Poppy; every **3rd quiet breath** while standing `< 42px` apart or holding hands, both breath puffs curl inward along quadratic Bezier arcs to form a delicate `10x9` mist heart for `0.9s` before dissolving!
5. **Over-the-Shoulder Exit Glance & Happy Turn-Back Hop:** Before R. walks off-screen at the end of any stay zone or Sky-Lantern scene, he pauses `0.6s` near the viewport margin, glances back (`facing = -exitDir`), and waves (`COMPANION_FRAMES.wave`); if Poppy turns toward him during that `0.6s`, he performs a `4px` happy hop (`vy = -45`) with a sparkle emote!
6. **Sakura Petal-in-Hair Brush:** Standing calm `< 44px` from R. beneath any `sakura` or `wishing_tree` for `3.5s` drifts one bright pink petal onto Poppy's hair bow, triggering `coupleDuet` Row 4 `col 2..3` as R. gently brushes it free!
7. **Synchronized Scarf Sine-Wave:** Once Poppy receives R.'s crimson-gold scarf in Fog Forest (`festivalLights.includes("fog_reunion")`), lock Poppy's scarf flutter phase to R.'s scarf phase whenever within `96px` so the wind ripples across both of them as one continuous wave.

#### B. Living Ghibli World & Sensory Atmosphere (8 Animations)
8. **Curious Couple-Orbiting Fireflies:** Nearby `runtime.fireflies` gently steer toward Poppy's glowing back-lantern when `|vx| < 18`, then scatter playfully when she jumps; whenever Poppy stands `< 52px` from R. or holds hands, **6 golden fireflies smoothly converge into a tilted figure-eight halo orbiting both characters**!
9. **Roadside Puddle Lantern, Blossom & Crescent-Moon Shatter:** Upgrade `PUDDLE_SPOTS` rendering so each puddle mirrors a soft vertical gold smear from any lit lantern within `140px`, pink blossom pixels under trees, and a tiny `#fff4e2` crescent moon in Acts VI-VIII; running through a puddle shatters that reflection into `7` twinkling sub-flecks for `0.7s` before calming!
10. **Paired Snow Boot Tracks, Melted Lantern Rings & Barkus Paw Craters:** Past `x = 13700` (Shrine snow), spawn recessed `sky_periwinkle` (`#8ca3d1`, `4x2`) boot prints under BOTH Poppy and R.; draw warm melted dark-stone rings (`r = 16px`) under lit Shrine lanterns; inside `DOG_ARENA`, stamp `10x4` recessed paw craters where Barkus lands that slowly fill back in over `4.5s`!
11. **Bell-Startled Bird Waves & Villager Double-Takes:** Ringing a Bamboo Bell, lighting a lantern, or releasing a sky-lantern flushes all `perchedBirds` on screen in a left-to-right `0.12s` staggered wave; villagers within `64px` turn their heads and pop a tiny music-note (`col 2`) or sparkle (`col 6`) when Poppy walks by in a newly swapped Style Mirror outfit or muddy hem!
12. **Pastel Waterfall Mist Rainbow & After-Rain Dew Sparkles:** Within `180px` of the Act II waterfall (`3084`) or for `5.0s` as `rainAlpha` fades below `0.35`, render a soft translucent 4-band pixel rainbow arc (`sky_peach`, `gold_glow`, `grass_lit`, `sky_periwinkle` at `alpha = 0.18`) inside the mist + `8` tiny 4-frame cross-star dew sparkles winking on wildflowers!
13. **Curious Nibbling Koi & Paper-Boat Wake:** Idling within `48px` of any koi pond bank draws `2` koi smoothly up to the water surface edge where they make tiny concentric `"bloop"` nibble rings (`r = 2..8px`).
14. **Traveling Gust Waves on Village Bunting & String Lights:** Drive `BUNTING_STRINGS` pennant offsets with a traveling wave `sin(time * 6 - index * 0.55) * (1 + gust.strength * 2.5)` plus an upward air-wake whip whenever Poppy petal-dashes underneath!
15. **Breathing Cottage Hearth Windows & Chimney Sparks:** Modulate village house window warm-gold overlays at `0.8 Hz` like breathing hearth firelight, drifting `1` tiny `#f26b4a` ember spark upward every `3.2s` into the slow chimney smoke wisps.

#### C. Signature Boss & Minigame Juice Animations (6 Animations)
16. **Split-Second Anime/SNES Parry & Mega-Hit Silhouette Flash (`0.09s`):** On a Barkus Golden Mega Snowball hit or R.'s spin-parry, flash a `0.09s` high-contrast `ink_indigo` (`#19213c`) sky/ground dim while drawing Poppy, R., and the impact burst in pure bright `#fad672` / `#fff4e2` rim-lit contrast with `12` radial snow needles!
17. **Canyon Bridge Wrist-Catch Freeze-Frame (`0.58s`):** At the end of `BRIDGE_RUN`, hold a `0.58s` dramatic slow-motion mid-air frame (`R.` in `companionAction` `8` anchored on east timber post, Poppy suspended at `45 deg` holding his hand, golden silk tension arc + whipping hair/scarf streaks) before pulling her onto solid cliff grass!
18. **Tea Relay Star-Flash Catch & Braided Elder Steam:** Catching R.'s airborne teacup pops a 4-point `#fff4e2` star cross + tiny rising `#f8bcc8` steam heart; finishing `3/3` plays a porcelain mug-clink animation with Elders Hsu & Priya as two cream steam ribbons intertwine into a double-helix heart plume!
19. **Firefly Swarm 2-Second Beating Couple Heart:** Completing the `Gold -> Rose -> Mint` bamboo swarm chase swirls `36` glowing fireflies into a `44px` beating heart silhouette around Poppy & R. (`2` gentle pulses over `2.0s`) before streaming like a comet into Poppy's glass back-lantern!
20. **Skip-Stone Gold Ripple Interference & Comic Sideways Sinker:** Whenever Poppy's stone skips past R.'s distance flag, render a bright `#fad672` constructive-interference shimmer arc where their water ellipses intersect; on `3/3` match win, R. winds up dramatically and plops one pebble `6px` sideways into the water (`"PLOP."` + sweat drop) before placing a shimmering pearl pebble by her boots!
21. **Barn Coop Fence-Perch Hens & Spinning Golden Rooster Feather:** When `chickenCoop` enters `"won"`, animate `2` white hens hopping up onto the wooden coop rail bobbing happily, perch the Gold Boss Rooster (`festivalActors` Row 1 `col 3`) right on R.'s head, and drift a slow-rotating golden feather (`sin(t * 3) * 14px` sway) down between them!

#### D. Wishing Tree Promposal & Forever Pier Climax Spectacle (5 Animations)
22. **3-Act Wishing Tree Petal Hush & Rising Spiral Vortex (`x = 16240`):**
    - *Act 1 (`cs.t = 0.0..0.55s` - The Hush):* Every drifting sakura petal on screen decelerates to zero velocity, hovering weightlessly in mid-air as ambient wind hushes.
    - *Act 2 (`cs.t = 0.55..4.2s` - The Spiral):* As R. drops onto one knee (`coupleDuet` Row 4 `4..7`), `48` scarlet, blush, and gold petals lift from the grass in a gentle upward counter-clockwise helix (`radius = 46 -> 18px`) framing both of them!
    - *Act 3 (`cs.t > 4.2s` - The Settle):* Petals drift softly back down, resting `2` pink pixels on R.'s coat shoulder and Poppy's dress hem.
23. **Branch-by-Branch Festival Light Ignition:** Hanging Poppy's back-lantern launches up to `8` golden-rose light motes up the Wishing Tree trunk; each mote unfurls a colored `2x11` silk branch ribbon and blooms a soft radial canopy glow!
24. **Live Keepsake Sky Constellation:** Above the Wishing Tree (`y = 22..88`), ignite twinkling star nodes one by one (`0.22s` apart) for every letter/star/light she earned, connecting them with `1px` `rgba(255, 244, 226, 0.42)` constellation lines that pulse warm `#f8bcc8` rose-gold the instant she clicks `"Yes!"`!
25. **Custom-Painted Hero Lantern First Ascent + Multi-Depth Lantern Wave:** On `"Yes!"`, launch her custom-painted Night Market lantern (`festivalActors` Row 2 `4..7`) rising slowly at `1.25x` scale center-screen first, followed `0.9s` later by `28` festival lanterns across `3` parallax depth scales (`0.5x`, `0.75x`, `1.0x`) while friendly Barkus does a happy vertical bounce!
26. **Forever Pier Pre-Dawn Horizon Melt, Twin Water Reflection & Sleeping Barkus:** As Poppy and R. walk hand-in-hand past `x = 16340`, smoothly blend a warm `sky_coral` / `sky_peach` pre-dawn horizon glow (`alpha = 0 -> 0.42` from `16340 -> 16760`), reflect **both Poppy and R.** in the gentle moonlit sea ripples beneath the pier pilings, and draw friendly Barkus (`coupleDuet` Row 5 `col 9`) curled fast asleep with tiny `"z..z"` pixels by the pier post!

---

## 10. Atomic 18-Task Execution Checklist (`H-01` .. `H-18`)

> [!TIP]
> **Instructions for Carbon, Neon, Hydrogen, or Helium:**
> Work **one or two atomic tasks at a time**. Every task below touches only 1-3 isolated files so you never exceed context or create merge tangles.
> **Mandatory Gate After EVERY Task:**
> 1. Check `E:\battery-guard\logs\health.json` (`ac_online` rule!).
> 2. Run strict ESM check on all `game/*.js` + dash/slop hygiene scan + `node "C:/Users/amans/.gemini/antigravity/brain/3d67798a-c06b-43cc-8ba8-2458a3096641/scratch/test_huge_world.mjs"`.
> 3. Bump `engine.js?v=` in `her-garden-2d/index.html`, commit, `git push amsach main` (NEVER `origin`), and check `[x]` below in `her-garden-2d/docs/MASTER_EXPANSION_BLUEPRINT.md` + `docs/USER_REQUESTS_LEDGER.md`!

### Phase A - Foundation, Guidance & Visibility (Do First!)
- [x] **`H-01` (`world_memory.js` + NEW `guidance_director.js`):** Add `fails`, `hintsUsed`, `beatsCleared`, `festivalLights`, `lanternPattern`, `barkusBefriended`, `clocktowerWish`, `duelTruthsHeard` to `world_memory.js`. Create `her-garden-2d/game/guidance_director.js` implementing `recordMissionFail(stats, id)`, `stepGuidanceLadder(stats, id, beatTimer)` returning `{ tier, shouldTriggerHint, shouldTriggerAssist, shouldTriggerSave }`, `stepIdleCompass(runtime, dt)`, and the 9-second physics/input watchdog helper.
- [x] **`H-02` (`audio.js` + NEW `photo_reel.js`):** Add `playWhistle(pan = 0, clarity = 1.0)` to `audio.js`. Create `her-garden-2d/game/photo_reel.js` implementing `triggerSignatureMoment(...)`, `drawSignatureOverlay(...)`, `drawFestivalBackLantern(...)`, `drawRimLightedActor(...)`, and `downloadKeepsakeStrip(...)`.
- [x] **`H-02A` (NEW `tools/build_festival_animations.py` -> 3 New Sprite Sheets = 124 Frames!):** Write & run `E:\Python312\python.exe her-garden-2d/tools/build_festival_animations.py` using `data/palette.json` (`1px` `#1b1224` outlines, big `6-12px` silhouette breaks per Section 9.0!) to generate: (1) `assets/world/couple_duet_sheet.png` (`640x336`, 60 frames, Section 9.1 Sheet A), (2) `assets/world/festival_actors_sheet.png` (`384x144`, 24 frames, Section 9.1 Sheet B), and (3) `assets/world/poppy_interact_ext_sheet.png` (`480x192`, 40 everyday movement/interaction/mission frames, Section 9.1 Sheet C). Register `coupleDuet`, `festivalActors`, and `interactExt` in `ASSET_MANIFEST` (`engine.js`) and visually inspect 4x magnified contact sheets via `read_file`!
- [x] **`H-02B` (NEW `her-garden-2d/game/micro_animations.js` + Everyday Movement/Interaction Wiring):** Implement the 26 live world & couple micro-animations (Section 9.2) AND the 15 high-frequency movement, `[E]` interaction, prop-recoil, R. ledge-hop, and co-op mid-mission high-five helpers (Section 9.3), obeying all 7 Laws of 16-Bit Readability (wind-up, `10-20px` smear crescent, `55ms` contact hitstop, warm night backlight rim, `0.5s+` key-pose hold).
- [x] **`H-02C` (NEW `her-garden-2d/game/story_bridges.js` - 14 Bridging Story Cutscenes `BR-01..BR-14`):** Implement the unified playable Bridging Cutscene Director (`checkStoryBridges`, `stepStoryBridge`, `drawStoryBridge`, `skipStoryBridge`) covering all 14 multi-shot story bridges (`BR-01..BR-14` in Section 1.3, `9s-16s` each, eased letterbox, smooth camera pans, character blocking, props, `2.5s` polite skip, persisted in `stats.memory.bridgesSeen`) so ZERO missions start or end cold!
- [x] **`H-03` (`story_pack.js` + `market.js` + `sidequests.js` + `companion_director.js` - Carbon `C1`):**
  - Weave the Lantern Festival premise into `OPENING_SCRIPT`, `BIOMES` whispers, and `getClimaxPayload()` (the reveal line + effort/struggle callback!).
  - Add grounded NPCs `v-granny-wen` (`x: 4310, y: 192, row: 0, col: 0`), `v-auntie-mei` (`x: 10374, y: 192, row: 0, col: 2`), `v-elder-hsu` (`x: 11062, y: 192, row: 1, col: 3`), and `v-elder-priya` (`x: 11088, y: 192, row: 0, col: 3`) to `VILLAGERS` in `market.js`.
  - Reframe `sq-mail` as `"R.'s Trail Notes"` with 9 personal `noteLine` strings on `SIDEQUEST_PICKUPS` in `sidequests.js` (keeping all 6 `SIDEQUEST_CATALOG` IDs intact!).
  - Add R.'s behind-the-back golden festival ticket tuck (`c.hidingSecret`) when Poppy stands `< 46px` in `companion_director.js`.

### Phase B - Parallel Self-Contained Chapters (Zero File Overlap!)
- [x] **`H-04` (NEW `rain_dance.js` - Carbon `C4`):** Build 3-verse puddle-telegraphed Rain Dance at `RAIN_DANCE_SPOT` (`8048, 192`), stepped-on-boot Letter 07 tie-in, L1-L5 guidance, and frozen-raindrop sunbeam final dip (`festivalLightId: "rain_dance"`).
- [x] **`H-05` (NEW `chapter_fog.js` - Carbon `C2`):** Build 4-fork, `3200px` Fog Forest Odyssey (`FOG_GATE` at `11528, 208`): desaturated mist, stereo whistle + gold acoustic arcs vs cyan decoy wisps across 4 forks, dropped warm teal scarf (`760`), hollow log & Letter 10 `quiet-panic` (`1380`), double-wisp bridge (`2040`), fallen cedar trunk climb (`2560`), `3.0s` silent hush, and 14s run-into-hug 360-spin reunion blasting fog clear (`festivalLightId: "fog_reunion"`).
- [x] **`H-06` (NEW `chapter_ice.js` - Carbon `C3`):** Build 4-screen Frozen Mirror Lake (`ICE_GATE` `14174, 208` -> `exitX: 14756, 192`): Part A hand-in-hand rhythm skate & thin-ice jump; Part B ice break under R., `[S]` flat crouch-crawl weight puzzle, Fog-Forest scarf throw, 3-pull heave with Beat-2 slip near-fail, frosty breath heart & scarf-wrap afterglow (`festivalLightId: "ice_rescue"` + Letter 11).
- [x] **`H-07` (NEW `chapter_kite.js` - Neon `N1`):** Build Kite Ridge (`KITE_GATE` `2360, 208`): dual catenary kites, skip-crossing-rings puzzle, Beat-3 cawing ridge crow, L1-L5 guidance, sky-heart trail signature (`festivalLightId: "kite"`), grass-sitting Letter 02 afterglow.
- [x] **`H-08` (NEW `chapter_cart.js` - Neon `N2`):** Build Runaway Apple Cart (`CART_GATE` `3890, 192` -> `exitX: 4292, 192`): downhill 2-wheel tilt `[A/D]`, log hops `[Space]`, low-branch `[S]` duck, Beat-2 crooked sign vs ground-chalk arrow puzzle, trestle gap jump, apple-on-R.'s-head signature (`festivalLightId: "cart"`), Granny Wen shared cider mug.
- [x] **`H-09` (NEW `chapter_market.js` - Neon `N3`):** Build Festival Night Market (`NIGHT_MARKET_GATE` `9848, 208`): Goldfish Paper-Scoop dim-lantern puzzle, Bottle Ring Toss (catch R. missing on purpose!), 4-motif Festival Lantern Painter (`stats.memory.lanternPattern`), shared Candy-Apple bench, 4-frame Curtain Photo Booth, and first-firework hand-brush signature (`festivalLightId: "market_lantern"`).
- [x] **`H-10` (NEW `chapter_tower.js` - Neon `N4`):** Build vertical 4-screen Clocktower Climb (`TOWER_GATE` `12724, 208`): `[E]` R. two-hand boost + rope drop co-op, rotating brass gears, rideable sweeping Minute Hand bridge puzzle, summit gust `[S/E]` grip, crumbling coping wrist-catch, meteor shower wish (`clocktowerWish` + R.'s secret wish) + Letter 09.

### Phase C - Existing Mission Upgrades (`N5`)
- [x] **`H-11` (`coop_moments.js` + `stone_duel.js`):**
  - Bridge Run: glowing amber cracked-plank telegraph, cable-snap uphill tilt, `0.6s` mid-air wrist-catch freeze-frame (`festivalLightId: "bridge"`), cliff-sit afterglow.
  - Tea Relay: walking-past-goose puzzle at `10720..10768` (`|vx| <= 72` bows politely, running triggers honk bump!), moonrise timer, Elders sync cup-raise & heart steam (`festivalLightId: "tea_elders"`).
  - Skip-Stone Duel: far-shore wind-flag stone-type puzzle + 5 truth-bet confessions + comedic rematch slip.
- [x] **`H-12` (`chicken_coop.js` + `dog_boss.js`):**
  - Barn Coop: Beat-3 Gold Boss Rooster requiring team pincer near R. + rooster perches on R.'s head on win!
  - Barkus Showdown: satchel strap in mouth, `1.15s` snow-shake vulnerable window, Phase 2 protect downed R., Phase 3 broom hold + Golden Mega slow-mo satchel catch, and `"E OFFER TREAT"` macaron befriending (`barkusBefriended = true`).

### Phase D - Master Wiring, Finale Rebuild & Live Visual Verification
- [x] **`H-13` (`engine.js` Chapter & Mission Wiring):** Wire `guidance_director.js`, `photo_reel.js`, `rain_dance.js`, and all completed `chapter_*.js` gates using the exact 10-point template (Section 4.2), update `computeNextGoalText()` (Section 7.2), add Note 01 Beat-3 cawing crow swoop and Bamboo Firefly Stage-2 bell-color order (`Gold -> Rose -> Mint`) + firefly couple heart (`festivalLightId: "fireflies"`).
- [x] **`H-14` (`level.js` + `cutscenes.js` + `engine.js` Finale, Micro-Animations & Reflection Rebuild - Carbon `C5`):**
  - Fix stale `15380..15480` lantern/confetti coords -> `16060..16420`.
  - Wire `micro_animations.js` into `physicsStep()` and `render()` so all 26 couple, weather, boss-juice, and climax animations run live!
  - Add R. reflection in `drawWaterBodies()` + Forever Pier moonlit water zone (`16340..16796`) & timber pilings.
  - Render gathered valley cast (`Granny Wen`, `Auntie Mei`, `Elders`, wagging/sleeping `Barkus`, descending `Shy Sky-Lantern`) at `16056..16224`, **3-act Wishing Tree petal hush & spiral vortex**, **4-frame one-knee promposal kneel (`coupleDuet` Row 4 `4..7`)**, branch-by-branch Festival Light illumination, **live Keepsake Sky Constellation**, pinned `runtime.photoReel` snapshots, custom-painted first lantern launch on `"Yes!"`, downloadable `.png` keepsake strip button, and Forever Pier rose-gold pre-dawn horizon glow!
- [x] **`H-15` (Full Automated & Visual Verification Sweep):** Run strict ESM check across all modules, zero-dash/zero-slop hygiene check, `test_huge_world.mjs`, and (on AC power or Colab) Playwright screenshot verification of every new sprite sheet pose, couple micro-animation, chapter beat, hint tier, and the Wishing Tree one-knee promposal finale (`ERRORS: []`, `FAILED: []`), visually inspecting every `.png` via `read_file`.
- [x] **`H-16` (Docs & Ledger Final Sync):** Update `her-garden-2d/docs/STORY_AND_SCRIPT_BIBLE.md` Personalization Swap Guide (custom photo paths + custom note lines for Aman), mark all tasks `[x]`, flip `docs/USER_REQUESTS_LEDGER.md` rows `[DONE]`, and push final release to `amsach main`.
