# First Principles Guide - Creative Code Reels Hub

Plain-English, zero-jargon handbook for `E:\creative-code-reels` and its unified single-page cinematic host (`hub/`).

## 1. Purpose and What You Built
This project takes all 11 creative coding reels from `Argupta99/creative-code-reels` and hosts them from one single home page (`hub/index.html`). Instead of opening 11 separate folders, you get one dark cinema screening room with:
- A live **3D camera-moving hero stage** where the selected reel runs inside a perspective glass frame with subtle orbital drift and cursor parallax.
- A **bottom preview filmstrip scroller** so you can glide across all 11 reels with mouse wheel, drag, arrows, or keyboard (`ArrowLeft` / `ArrowRight`), and switch reels with a smooth whip-pan transition.
- **Interactive mode** (`I` or click the stage) that flattens the camera so you can orbit, drag, and click directly inside the live Three.js/Canvas reel.
- **Cinema fullscreen mode** (`F`) that hides the navigation chrome for distraction-free viewing.

## 2. Everyday Analogy
Think of this hub like a **film festival projector room**:
- `hub/index.html` is the room itself (screen, floating pill controller, bottom filmstrip tray).
- The `<iframe>` inside `#viewportFrame` is the **projector lens**. When you pick a different reel card, it smoothly slides a new reel into the lens without leaving the page.
- `hub/app.js` is the **camera operator** using smooth weighted springs (`lerp`) so the screen gently breathes and follows your pointer instead of snapping rigidly.
- `hub/server.py` (local) and `vercel.json` (cloud) simply hand the browser each HTML/JS/font/video file with the right label (`MIME type`) and map `/` to `/hub/index.html`.

## 3. End-to-End Wiring (Who Calls Whom)
```text
Browser visits "/"
  -> Local: hub/server.py rewrites "/" -> "/hub/index.html"
  -> Vercel: vercel.json rewrites "/" -> "/hub/index.html"
       -> Loads /hub/styles.css (obsidian theme, glass pill nav, 3D stage, filmstrip)
       -> Loads /hub/app.js (REELS catalog of all 11 items + camera physics loop)
            -> Renders 11 preview cards into #scrollerTrack
            -> Loads selected reel URL into <iframe id="reelFrame">
            -> Runs requestAnimationFrame(animateCamera) at 60 fps
```

### Reel Catalog Mapping (All 11)
| # | Title | Live URL Served | Source Folder |
| :- | :--- | :--- | :--- |
| 01 | Code Sakura | `/code-sakura/code-sakura.html` | `code-sakura/` |
| 02 | Language of Love | `/love-words-flower/love-flower-standalone.html` | `love-words-flower/` |
| 03 | Rose Bouquet | `/particle-rose-bouquet/rose-bouquet-standalone.html` | `particle-rose-bouquet/` |
| 04 | Love Heart · TD | `/love-heart-td/index.html` | `love-heart-td/` |
| 05 | Four Seasons | `/one-tree-four-seasons/index.html` | `one-tree-four-seasons/` |
| 06 | Her Garden | `/her-garden/dist/index.html` | `her-garden/` (Vite build) |
| 07 | I Miss You Universe | `/i-miss-you-universe/index.html` | `i-miss-you-universe/` |
| 08 | Krishna · Embers | `/hub/reels/krishna-beats/index.html` | `krishna-beats/` (media showcase) |
| 09 | Sorry Teddy | `/hub/reels/sorry-teddy/index.html` | `sorry-teddy/` (Canvas 2D port of `sorry_teddy.py`) |
| 10 | Love Portrait | `/love-letter-portrait/index.html` | `love-letter-portrait/` |
| 11 | Sorry Portrait | `/sorry-portrait/index.html` | `sorry-portrait/` |

## 4. Exact Formulas Used
- **Damped camera follow (`lerp` in `hub/app.js`):**
  ```text
  # Exact formula: current = current + (target - current) * factor
  # With factor = 0.065, each frame closes 6.5% of the remaining gap,
  # creating a smooth weighted cinema gimbal feel with zero jerky snaps.
  ```
- **Sorry Teddy heartbeat pulse (`hub/reels/sorry-teddy/index.html`):**
  ```text
  # Exact formula: pulse = 1 + 0.15 * max(exp(-((t - 2.8) / 0.12)^2), exp(-((t - 3.25) / 0.12)^2))
  # Two narrow Gaussian peaks simulate a double-beat pulse on the envelope heart.
  ```

## 5. Run Commands (Copy-Paste)
- **Run locally:**
  ```powershell
  E:\Python312\python.exe E:\creative-code-reels\hub\server.py
  # Open http://127.0.0.1:8765/
  ```
- **Rebuild `her-garden` after editing its React source:**
  ```powershell
  Set-Location E:\creative-code-reels\her-garden
  npx vite build --base=./
  ```
- **Deploy to Vercel:**
  ```powershell
  Set-Location E:\creative-code-reels
  vercel --prod --yes --name reels-hub
  ```

## 6. Quick Q&A (`Say out loud:`)
- **Q: How do all 11 reels run from a single page?**
  **Say out loud:** "The home page acts like a cinema screening room. A lightweight catalog lists all 11 reels, and clicking any preview card swaps that reel live into the central 3D perspective stage using an isolated iframe so styles and Three.js loops never collide."
- **Q: Why did `sorry-teddy` and `krishna-beats` get wrapper pages?**
  **Say out loud:** "Those two originally ran in Python (`pygame` and `OpenCV`), so browsers cannot execute them directly. We ported `sorry-teddy` into a faithful HTML5 Canvas 2D animation and wrapped `krishna-beats` with its Kling clip, high-res artwork plates, floating golden embers, and downloadable source links."


---

## REQ-142: Foundation-First 16-Bit Rig Lock, Single-R. Mutex & 8-Batch Frame Audit

### 5 Core Engine Rules
1. **Single-R. Actor Ownership (`heroDrawsThisFrame <= 1`):** Only one actor owns R. on screen at any `x` (`0..16800`). `isDogBossOwningHero()` locks R. to `dog_boss.js` during the Barkus ambush (`14990..15550`), and `world_entities.js` skips companion drawing whenever `dog_boss` owns R.
2. **Integer 16-Bit Rig Contract:** `drawPoppy` and `drawEntity` use integer `ctx.scale(facing >= 0 ? 1 : -1, 1)` with zero sub-pixel `scale` or `rotate`. Poppy is natively ~3px taller than R. on `feet_y = 43` (`POPPY_IDLE_Y: 1..44` vs `HERO_IDLE_Y: 4..44`), and Barkus is a 4-legged shaggy mountain shepherd (`cols 6..8`).
3. **Spatial UI Guard (`#speechBubble` Anti-Occlusion):** `engine.js` computes Poppy's screen bounding box and repositions `#speechBubble` so it has `0px` overlap over Poppy. Character dialogue contains zero `[KEY]` tutorial strings.
4. **World-Data Separation (`level.js`):** Landmark coordinates (`LOTUS_ISLAND_RANGE`, `QUIET_SNOW_WALK_X0`, `WISHING_TREE_X`, `WISHING_TREE_CENTER_X = 16268`, `WISHING_BARKUS_X`, `WISHING_TREE_SPECTATORS`) live in `level.js` so `engine.js` and `story_bridges.js` share one source of truth.
5. **8-Batch (192-Frame) Playwright Audit (`tools/frame_by_frame_audit.py`):** Captures 8 batches x 24 frames (192 frames total) across physics, jumps, dialogue, Barkus ambush, and Wishing Tree finale, asserting zero page errors, zero multi-R. frames, zero bubble overlaps, and zero tutorial speech.

---

## REQ-143: Zero-Death Courses, Split-Time Barkus, Handcrafted 16-Bit Art & Bubble Order Fix

### Everyday Analogies & Plain-English Mechanics
1. **Why the canal strip used to look flat peach:** Imagine drawing a swimming pool on the back of a curtain that only opens when a pond is in sight. Because `drawWaterBodies()` returned early whenever no pond was on screen (`10160..14244`), Course 1 (`glass_canal`) and Course 2 (`ruin_spires`) skipped painting their water and canyon mist, exposing the salmon-colored horizon underneath the mountains. Moving course scenery into `drawCourseBackdrops(camX)` right after `drawBackdrop()` guarantees deep teal canal water (`[42, 47, 65]`) and twilight indigo canyon mist (`[41, 32, 51]`) render every single frame.
2. **Handcrafted 16-bit course fixtures:**
   - **Curved ribbed paper lanterns (`drawPaperBounceLantern`):** Stepped pixel silhouettes with dark iron caps, curved bamboo ribs, amber glow blooms, swaying silk tassels, and overhead catenary festoon cables connecting across both spans (replacing flat nested red/yellow squares).
   - **Pixel-beaded golden chime dash rings:** 12-segment outlined brass pixel rings with radial halos and 3 orbiting sparkles (replacing bare stroked circles).
   - **Supported crumbling piers:** Masonry corbel brackets, vertical drop-supports down to the canal/mist, and trailing moss so slabs never look like floating rectangles.
3. **Zero-death course rescues & forgiving world physics (`level.js` + `engine.js`):**
   - Course 1 (`glass_canal`, `10440..11060`): bobbing florist's wooden skiff (`COURSE_CANAL_SKIFF`), striped bounce awning (`COURSE_AWNINGS`), shallow canal wading with ankle ripples (`COURSE_CANAL_WATER_Y = 228`), and pier climb ladders (`COURSE_CLIMBABLES`).
   - Course 2 (`ruin_spires`, `12980..13600`): 2 taut burgundy/gold festival banners (`COURSE_BANNERS`) that sag `12px` and bounce Poppy upward (`vy = -278`), plus braided ivy climb ropes along the central spire walls.
   - Global `0.18s` ledge-grab scramble, bramble thorn snag (free hop, flattens for `6.0s` on 2nd hit within `8s`), and gentle deep-water upward buoyancy.
4. **Split-time Barkus Phase 3 slow-mo (`dog_boss.js`):**
   ```text
   # Exact formula: bossDt = (ricochetWindow > 0 || ricochetSlowMo > 0) ? dt * 0.48 : dt
   # Poppy, her controls, ricocheted golden bank-shots, and the 1.25s unscaled ricochetWindow
   # stay at 1.0x real speed while Barkus, frost waves, blizzard, and un-ricocheted snowballs
   # glide at 0.48x for a cinematic, forgiving finisher.
   ```
   Direct Barkus hits call `applyBarkusNonKoHit()` instead of heart-KO resets: gentle knockback tumble, up to 2 loose snowballs scattered back on the snow, `+1` Barkus bravery capped at the current phase threshold (`14`/`9`/`4`), and nearest drift buried `4.0s`.
5. **Rescue speech bubble ordering fix (`engine.js`):** `activeBubbles.push` for `runtime.deathSeq` previously ran ~270 lines after `#speechBubble` DOM placement, hiding R.'s rescue and injured-hand lines. Moving the push directly above DOM bubble rendering makes `"Hang on - hand's still sore, I'm coming! Hold tight."` appear cleanly beside the golden rope.

### Quick Q&A (`Say out loud:`)
- **Q: How does slow-motion in the final Barkus phase feel responsive instead of sluggish?**
  **Say out loud:** "We split the clock in two. Only Barkus, his frost waves, and the blizzard run at 48% speed during the bank-shot window, while Poppy and her inputs stay at full 100% speed so lining up the shot feels snappy and cinematic."
- **Q: What happens if a player falls during an obstacle course or bumps into thorns?**
  **Say out loud:** "Nothing kills her or resets her progress. The canal has shallow wading water, a wooden skiff, a bounce awning, and pier ladders; the ruin canyon has two bouncy festival banners and ivy climb ropes. Thorns just snag and hop her free, and hitting the same patch twice flattens it temporarily."


## REQ-144 Addendum: Full-Rate 24 fps Audit, Water-Bank Step-Out, Ultrawide Sky Tiling & GBA Controls (`?v=20261226n`)

- **Why the meadow preview looked blurry:** Only the 600-frame audit contact sheet shrank `960x540` screenshots down 3x to `320x180` thumbnails with nearest-neighbor scaling. The live game renders crisp `480x270` 1:1 pixels; on ultrawide monitors (`1920x540`), `drawSkyTiled` keeps the sun/moon centered and mirror-tiles the side sky wings so Bayer dithering dots stay square instead of stretching into vertical bars.
- **Poppy Brook effortless exit (`engine.js`):** When walking out of shallow water (`p.inWater && dir !== 0 && prevY - probeGround <= 22`), Poppy smoothly steps up onto the grass bank without needing a jump or getting caught on the lip.
- **Course 1/2 compass & whispers (`engine.js`, `story_pack.js`):** `computeNextGoalText()` tracks Glasshouse Course 1, its exit terrace, and Ruin Course 2 accurately instead of reverting to Night Market. Stale bramble hint replaced and whispers added for both courses.
- **Game Boy Advance minimal control bar (`index.html`, `game.css`, `engine.js`):**
  - Resting desktop bar cut from 12 shortcuts / 3 rows down to 1 pill row of 4 controls: `A D Move`, `Space Jump`, `Shift Dash`, `E Act`.
  - `F Throw` and `Q Clash` appear only while Barkus combat is active (both on desktop footer and as a stacked handheld row `SNOW`/`CLASH` above `E`/`JUMP` on touch screens).
  - Top-left `goalTracker` automatically hides while `#chaseHud` is visible so combat/minigame bars never collide on portrait phones.
  - All extra keyboard shortcuts (`S`, `U`, `G`, `J`, `T`, `M`, `C`) remain active on keyboard, and `Wind`, `Journal`, `Sound`, `CRT` stay clickable in the top pill bar.
  **Say out loud:** "We trimmed the controls down to classic Game Boy simplicity: move, jump, dash, and act. Combat buttons only show up when Barkus appears, so the screen stays quiet and readable the rest of the walk."


## REQ-145 Addendum: Handheld Off-Screen Phone Deck, 4-Way Cross D-Pad & Plain Combat Labels (`?v=20261226o`)

- **Off-screen phone deck (`index.html`, `game.css`):** `#touchControls` moved out of `.stage-frame` into `.shell` directly below the canvas on portrait/coarse-pointer phones (`stageBottom=547`, `deckTop=565`), keeping 100% of the game world uncovered. Space stays reserved when hidden during cutscenes so the screen never jumps up and down. On short landscape phones (`max-height: 520px`), the controls tuck lightly at bottom corners so the screen stays tall.
- **Classic 4-way cross D-pad + B/A (`index.html`, `game.css`):** Left side is now a 3x3 cross pad (`ArrowUp`, `KeyA`, `KeyD`, `KeyS`), so **Up** handles jumping, double-jumping, climbing ladders/ivy, and advancing opening dialogue without needing a separate `JUMP` button. Right side holds classic staggered round `DASH (B)` and `ACT (A)` buttons.
- **Plain Barkus-only combat buttons (`index.html`, `game.css`, `engine.js`):** Renamed cryptic `SNOW`/`CLASH` labels to `THROW` (`snowball`) and `BROOM` (`pin dog`), and aligned desktop/boss-HUD text (`F Throw snowball`, `Q Broom pin`, `[Q] BROOM PIN`). Also lifted `.chase-hud` to `32px` on narrow phones so it sits cleanly below `ACT VIII` and tucked `.mini-card` to `bottom: 8px` now that buttons are off the screen.
  **Say out loud:** "On phones, the buttons now sit in a dedicated handheld pad below the screen, with a real four-way arrow pad where Up jumps and climbs, plus plain Throw snowball and Broom pin dog buttons that only appear during the Barkus fight."


## REQ-146 Addendum: Everyday Human Dialogue, Matte Handheld Hardware Deck & True Full-Screen Landscape (`?v=20261226q`)

- **Everyday human dialogue rewrite (~90+ lines across 15 game modules):** Stripped greeting-card lines, announcer callouts, and motivational praise across Barkus, Rain Dance, Ice Lake, Night Market, Fog Forest, Kite Ridge, Cider Cart, Clocktower, Bridge/Tea/Lantern co-op, Stone Duel, Chicken Coop, story bridges, mission wait anchors, and intro/companion scenes. Locked Letters 01, 10 (`1:17 AM`), and 12 in `story_pack.js` remain untouched.
- **Flat matte handheld deck (`index.html`, `game.css`):** Replaced the glossy purple pill card, floating center sphere, and gold neon button rims with a seamless single-piece matte cross D-pad (`#362c42` with flat recessed center dimple), diagonal Game Boy speaker slits, and solid matte `B`/`A` caps (`DASH` / `ACT` legends stamped beneath the caps). Barkus combat tabs (`THROW` / `BROOM`) use matching matte plastic caps with `snowball` / `pin dog` legends below.
- **Full-screen landscape phones + single-sun sky (`engine.js`, `game.css`):** `syncViewportSize()` drops padding on short landscape screens (`window.innerHeight <= 520 && window.innerWidth > window.innerHeight`) so `844x390` phones fill edge-to-edge with zero side strip (`stageW=844, stageH=390`). `drawSkyTiled()` now mirrors only the sun-free leftmost `36%` sky strip across wide wings, eliminating the duplicate sun while keeping 1:1 square Bayer dithering pixels.
  **Say out loud:** "We rewrote the spoken lines to sound like normal people instead of a greeting card, swapped the glossy phone pad for a flat matte handheld deck with a real one-piece cross D-pad and speaker slits, fixed landscape phones to fill the entire screen edge-to-edge, and removed the extra mirrored sun on wide screens."


## REQ-147 Addendum: Compact Note/Photo Saved Chip (`?v=20261226r`)

- **What was wrong:** Walking near a letter auto-collected it and popped up a wide cream `.mini-card` across the bottom of the screen, slicing the first paragraph mid-word (`.slice(0, 84) + "..."` produced `"open spac..."`) and telling phone players `"Press [E]"` instead of matching their `A` button.
- **Fix (`engine.js`, `game.css`):** Replaced the wide cream slab with a compact dark-plum/gold corner chip (`Saved: <letter title>` + `"Tap here or press A to read"` on touch screens or `"Click here or press E to read"` on desktop) with zero chopped preview text. Polaroid pickup chips now show `"Photo saved - tap/click to view"`.
  **Say out loud:** "Instead of slicing the first sentence mid-word across a big cream box, picking up a note now shows a small corner chip with the title and whether to tap it or press A or E to read."


## REQ-148 Addendum: Full Gameplay Parity, Story Climax Polish & Audit Notes (`?v=20261226s`)

- **Verified structural integrity:** All 8 `festivalLights` (`cart`, `clocktower`, `fireflies`, `fog_reunion`, `ice_rescue`, `kite`, `market_lantern`, `rain_dance`) are obtainable, and all 12 letters are unlocked and reachable without touching cut Tea Relay or Barn Chicken Coop code.
- **Phone soft-lock & parity fixes:**
  - **Stone Duel (`index.html`, `engine.js`):** Added `#stoneDuelBar` (`Throw`, `Stone`, `Exit`) visible only during Stone Duel, and wired `ArrowUp` / `KeyE` to throw alongside `Space`/`Enter`.
  - **Secret II Red Umbrella (`index.html`, `engine.js`, `cutscenes.js`):** Added `#umbrellaBtn` inside `.topbar` (stays hidden until `"rainy-bench"` is unlocked) so touch players can toggle the umbrella anytime.
  - **Night Market lantern motif (`chapter_market.js:616`):** Allowed `KeyE` (`ACT` / `A`) alongside `Space` to confirm the painted lantern motif.
- **Story & banter tightening (`story_pack.js`, `stone_duel.js`, `chapter_cart.js`, `cutscenes.js`):** Replaced `"Yes. A thousand times yes."` / `"Yes. A hundred times yes."` / `"planned every step"` with warm natural reactions, stripped quiz/tutorial phrasing from Stone Duel lines, fixed the lowercase typo in the 100% curtain call, and removed hardcoded `[E]`/`[SHIFT]` clutter from goal pills and HUD bars.
- **Remaining honest gaps (not automated):** `story_pack.js` still carries placeholder sample names/dates/memories (`isSampleStory: true`), optional trimming of `"actually"` inside locked Letters 01/10/12, harmless disabled legacy code from cut Tea Relay/Chicken Coop, and `.toast` peeking slightly behind the ultra-slim top bar on short landscape phones.
  **Say out loud:** "We checked every chapter and ending end-to-end, fixed three real phone control gaps so nothing gets stuck, confirmed all eight festival lights and twelve letters work, tightened the ending and Stone Duel banter, and flagged the personal story swap as the final step only you can fill in."


## REQ-149 & REQ-150 Addendum: Engine Grounding Invariants, Fixed 6-Button Console & Blind QA Sweep (`?v=20261226w`)

- **Why Poppy floated in the old Stone Duel test & the engine fix (`engine.js`, `stone_duel.js`):** The earlier test jumped directly to water coordinates without checking terrain, and the engine had no dry-ground guard inside `stepStoneDuel`. Now Stone Duel refuses to launch over water/void, pins both Poppy and R. to `groundYAt()` every frame, and **auto-cancels immediately** if either actor ever enters water or void (`water_invariant_autocancel: true`).
- **Fixed 6-button handheld console mapping (zero floating buttons over gameplay!):** Removed `#stoneDuelBar` and `#lanternBar` completely. Every game action now maps permanently to the same physical console buttons (`D-pad` move/jump/climb/crouch, **`A`** act/open/throw/advance, **`B`** dash/back/cancel/exit, **`L`** broom pin/cycle stone/umbrella toggle/tilt, **`R`** snowball throw/guiding wind, **`TIME`** time-of-day, **`BOOK`** journal). `drawWorldPrompt` automatically swaps `E`/`W`/`SPACE`/`Q`/`F` to `A`/`UP`/`L`/`R` on phones, and desktop `[G]`/`[J]`/`[C]` badges hide on touch screens.
- **Blind QA subagent catches fixed (`engine.js`, `dog_boss.js`, `cutscenes.js`, `level.js`, `stone_duel.js`, `world_entities.js`, `game.css`):**
  - OpenCode CLI (`v2.6.1`) hung with zero output in headless Windows mode; stopped cleanly and ran a fresh independent blind QA subagent across all 10 screenshots and source files.
  - Suppressed `FROG FRIEND!` award & floating popups during Stone Duel; anchored wind, `R.`, and `YOU` pond flags on floating cork buoys; lifted `CALM: SLATE`, power bar, `(L)`/`(A)` dark pills, and R.'s speech bubble (`108px`) clear of every sprite and heart emote; fixed `dir`-aware hearts/tilt/clamp math.
  - Replaced misplaced winter snow backdrops in Act VI Glasshouse & Act VII Ruins with warm lotus and twilight indigo ridges; added grounded timber support poles under canal awnings and mooring posts under canyon banners; pulled canal willow back onto dry bank; lifted `W CLIMB` off R.'s chest.
  - Resting Barkus broom now sits behind R.'s back shoulder (zero streak over his face).
  - Spaced Wishing Tree & finale waving villagers (`>= 48..108px`), moved pier flower onto grass, fixed overlapping lilypads/torii/`m2` raft, added personal-space separation between R. and Poppy, and fixed `FONT_3X5` `0`/`8`/`&` plus `(`, `)`, `'`, `,` glyphs.
  - Cleared `ACT VIII`/`.topbar`/whisper/shoulder button overlaps on short landscape phones.
  **Say out loud:** "Every minigame now runs on the exact same six-button handheld layout with zero floating buttons on the picture, dry-ground rules stop Stone Duel from ever running over water, and a fresh blind QA sweep caught and fixed biome art, overlapping villagers, floating props, broom layering, pixel font letters, and phone bar spacing."


## REQ-151 Addendum: Final Static Polish & Story Editor Guide (`?v=20261226x`)

- **Grounded static props (`build_phase0_assets.py`, `engine.js`):**
  - Added a stepped stone plinth terrace beneath the distant 5-tier pagoda in `parallax_2_horizon.png`.
  - Added grounded timber-post catenary cables and vertical hanging cords for all 6 pond/brook bounce-lantern spans (`brook`, `orchard_pond`, `jade_pool`, `lotus_west`, `lotus_east`, `glass_pond`).
  - Added timber pulley stanchions + guide wire for non-water gorge rafts (`m1` on Kite Ridge) and weathered timber trestle legs for non-course crumbling bridges.
  - Added stepped mossy stone/timber embankments with stepping stones along `WATER_ZONES` shores (excluding Forever Pier).
- **Stone Duel shore frog fix (`engine.js`):** Tightened standing calm-frog radius (`56px` -> `40px`, keeping `56px` when crouching) so standing on the dry Stone Duel bank (`x=7514`) never triggers a premature frog unlock toast.
- **Complete editor guide:** Created `her-garden-2d/docs/STORY_AND_DIALOGUE_EDITOR_GUIDE.md` (509 lines) listing every placeholder (`PERSONAL_CONFIG`, title screen, Polaroids, Memory Stars, climax), all 12 letters + bonus/secret notes, and every spoken dialogue line by `file:line`.
  **Say out loud:** "We grounded the pagoda, pond lanterns, Kite Ridge bridges and raft, and pond edges, stopped the frog award from firing early at Stone Duel, and generated a single 509-line guide listing every placeholder and dialogue line you can edit."


---

## Final Release Sync (`her-garden-2d` `?v=20261228r`, `REQ-253..265`)
- Full beginner-to-wiring reference lives in [`her-garden-2d/docs/FIRST_PRINCIPLES_GUIDE.md`](../her-garden-2d/docs/FIRST_PRINCIPLES_GUIDE.md) and voice guardrails live in [`her-garden-2d/docs/DUAL_VOICE_DNA.md`](../her-garden-2d/docs/DUAL_VOICE_DNA.md).
- Highlights finalized in `?v=20261228r`: player-grade swimming/climbing R. AI, unskippable Clocktower/Ice Lake/Barkus gates, smooth momentum-preserving entries & aborts, fade-in speech bubble gate across all 6 chapters, natural human dialogue reset across all gameplay scenes + 12 rewritten letters (keeping exact 5:24/5:49 AM quotes intact), 4 optional Polaroid photo slots (`4:3`, `1:1`, `3:4`, `16:10`), `37/37` clean JS modules, `75/75` assets present, `0` em/en dashes, `0` real names, and live Vercel HTTP `200`.
