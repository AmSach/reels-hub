# Story and Script Bible: Her Garden - Poppy's Walk

> **Archive Notice (`2026-12-28`, `?v=20261228r`):** Original Dec 23 design bible kept for history. For the live synced letters, placeholders, 4 optional photo slots, and every spoken dialogue line, use `STORY_AND_DIALOGUE_EDITOR_GUIDE.md`, `DUAL_VOICE_DNA.md`, and `FIRST_PRINCIPLES_GUIDE.md`.

> **Status:** `isSampleStory: true` (Complete Sample / Template Narrative Package)
> **Project Root:** `E:\creative-code-reels\her-garden-2d`
> **Target Data File:** `game/story_pack.js` (zero edits required in `game/engine.js` or `game/level.js` to swap in real story copy)
> **Edition Switches:** `index.html` (Prom-posal edition, default) | `index.html?mode=proposal` (Proposal edition)
> **Tone Lock:** Grounded, warm, slightly awkward, genuinely funny, plainspoken. No movie-trailer lines, no grand speeches about fate, no filler adjectives.

## 0. How to Read and Use This Bible

This document serves as the complete narrative blueprint, expanded script, and storyboard reference for **Her Garden: Poppy's Walk**. Everything inside uses a **realistic fictional sample story** (`isSampleStory: true`, placeholder names `Poppy` and `R.`, placeholder date `May 2027`) built around ordinary moments: the GAEE induction competition evening (`sugar cubes vs sugar powder` for roommate closet trauma), crispy canteen samosas, tangled wired earphones after missing a shuttle, exam-week vending-machine coffee, getting rained on outside a chai shop, quiet terrace railings, and honest promises.

Every story entry carries a **`[SWAP WITH YOUR REAL MEMORY]`** prompt so Aman can drop in real dates, places, inside jokes, and photos (`photo_01.png` through `photo_04.png`) without rewriting pacing or level logic.

### Live Code vs. Expanded Bible Notes

A quick honesty check against the repository (`game/story_pack.js`, `game/level.js`, `game/cutscenes.js`, `game/engine.js`):

- **Already live as-is:** Biome ranges, exact coordinates (`x`, `y`), task unlock types, 5 companion cameo triggers and whispers, 8 stone lanterns, 6 Memory Stars, 4 Polaroid placeholders, 9 `ITEM_CATALOG` keys, 3 Secret Cutscenes, 5-phase Grand 100% Dawn Ending, and the 4 climax reply buttons.
- **Expanded in this Bible (drop-in ready):** Each of the 12 letters in `story_pack.js` currently ships with 3 shorter paragraphs (~95-115 words). This Bible expands all 12 letters (plus Bonus Cat Note and Secret Letter 13) to **4-5 crisp paragraphs (~135-175 words each)** so the writing breathes more naturally when read beside Poppy's pixel portrait.
- **Flagged future hooks:** `story_pack.js` defines `dynamicNote(choices.memoryVibe)` and `getClimaxPayload` reads `choices.promise`, while `engine.js` currently leaves `stats.choices = {}` empty. Muddy/wet/clean and Highroad/Waterside letter postscripts are also drafted here as **optional drop-in upgrades** clearly labeled `[PROPOSED HOOK]` alongside the `[LIVE]` engine checks.

---

## 1. Six-Act Emotional Arc and Pacing Map

The world spans **`9600px` wide at `480x270` virtual resolution** (`20` full horizontal screens, `1600px` or `3.33` screens per biome). The color script shifts gradually from cool-morning cream and peach through sage bamboo, rose-ink rain, indigo twilight, and moonlit navy, finally inverting back to rose-gold sunrise if the player earns the optional 100% Dawn cutscene.

| Act | Biome ID and Display Name | X-Range (Screens) | Sky / Tint / Palette Ramp (`data/palette.json`) | Music Scale & Pace (`game/audio.js`) | Key Gameplay & Landmarks | Emotional Beat |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Act I** | `meadow` - **SUNLIT POPPY MEADOW** | `0..1600` (Screens 1-3.3) | `sky_morning` (`sky_dusk_blue -> sky_periwinkle -> sky_coral -> sky_peach -> sky_cream`), tint: `none` | `meadow` C pentatonic-add9 `[C4, D4, E4, G4, A4, C5]`, `0.68s` step, bright triangle pluck | Sakura (`x=16`), Mailbox (`x=134`), Shallow Brook (`352..544`) w/ stones & paper boat, Mud banks (`300..350`, `546..570`), Windmill (`x=616`), Torii (`x=1084`), 3 wild poppies, Polaroid `p1`, Star 1, Lantern `l-meadow-1` (pre-lit) | **Spark and ease.** Light-hearted embarrassment, low stakes, learning mud sticks and water washes clean. First wave cameo (`c-meadow`). |
| **Act II** | `cliffside` - **WINDMILL AQUEDUCT** | `1600..3200` (Screens 3.3-6.7) | `sky_morning` + warm veil `rgba(255, 232, 200, 0.05)` | `cliffside` D major-ish `[D4, E4, G4, A4, B4, D5]`, `0.68s` step, airy energy | Windmills (`1684`, `3048`), Ruin Arch (`2496`), Bouncy mushrooms (`1812`, `1948`), Crumbling plank canyons (`2176..2448`, `2704..3008`), Moving rafts `m1`/`m2`, Gust-Tunnel (`2448..2700`) w/ 2 stone windbreak walls, Roaring Waterfall Mist (`2736..2824`), Bunnies, Polaroid `p2`, Star 2, Lanterns `l-cliff-1`, `l-cliff-2` | **Shared momentum.** Figuring out timing together: leaning close over one earphone, noticing the tiny tells before she laughs. |
| **Act III** | `bamboo` - **BAMBOO LANTERN GROVE** | `3200..4800` (Screens 6.7-10.0) | `sky_sunset` + cool teal tint `rgba(46, 92, 92, 0.14)`, stone span (`3200..3748`) | `bamboo` Hirajoshi-tinted `[C4, D4, Eb4, G4, Ab4, C5]`, `0.68s` step, focused & reflective | Bamboo clusters, Stone bench (`3420`), 3 Iron Wind-Bells (`3392`, `3532`, `3748`), Jade Pool (`3824..4208`) w/ Raft `m3` & `9.2s` Firefly Chase, Giant Calico Cat (`4220 -> 4296`), Torii gates (`3680`, `4512`), Star 3, Lantern `l-bamboo-1` | **Real effort and honesty.** Moving past jokes into the rough weeks: exam-week exhaustion, apologizing for taking up space, chasing stubbornly after small magic. |
| **Act IV** | `lotus` - **WISTERIA LOTUS POND** | `4800..6400` (Screens 10.0-13.3) | `sky_sunset` + rose wash `rgba(204, 120, 146, 0.12)`, Rain Zone (`4816..6380`) + continuous soft rain bed | `lotus` D minor 9 warmth `[D4, F4, G4, A4, C5, E5]`, slow `0.92s` step, sustained low bass | 3 Weeping Willows (`4880`, `5542`, `6232`), Broad Lotus Pond (`5056..5552` & `5728..6224`), Mid Sanctuary Rain Isle (`5552..5728`) w/ bench (`5606`), 13 Lilypads w/ 5 emerald frogs, Auto red lacquer umbrella, Raft `m4`, Cameo `c-rain` (`5570`), Polaroid `p3`, Star 4, Lanterns `l-lotus-1`, `l-lotus-2`, **Secret II trigger** | **Emotional turn.** Slowing down completely. No umbrella rush, sitting quiet under warm rain, realizing silence feels comfortable instead of tense. |
| **Act V** | `ruins` - **TWILIGHT RUIN TERRACE** | `6400..8000` (Screens 13.3-16.7) | `sky_twilight` + dusk tint `rgba(46, 63, 120, 0.18)`, cool night breath puffs begin at `x >= 6400` | `ruins` B minor 9 `[B3, D4, E4, F#4, A4, B4]`, slow `0.92s` step, intimate & steady | Ruin Arches (`6604`, `6812`, `7560`), Crumbling moat chasm (`7040..7296`) w/ lift `m5`, High stone ledges for 2 Dusk Dew Crystals (`7396`, `7736`), Sakura threshold (`7832`), Cameo `c-ruins` (`7924`), Polaroid `p4`, Star 5, Lantern `l-ruins-1` | **Vulnerability and grounding.** Dropping bravado, making plain promises instead of speeches, admitting what almost got deleted at 1:17 AM. |
| **Act VI** | `shrine` - **MOONLIT WISHING SHRINE** | `8000..9600` (Screens 16.7-20.0) | `sky_night` (`ink_indigo -> sky_navy -> sky_indigo -> sky_twilight -> sky_dusk_blue`), tint: `none` | `shrine` C maj7 music-box `[C4, E4, G4, B4, C5, E5]`, slow `0.92s` step, open and warm | Starlight Mirror Lake (`8320..8752`) w/ Raft `m6` & 2 lilypads, Shrine Arch (`8820`), Wishing Tree (`9280`), Nightflowers & petals (`9120..9424`), Star 6, Lantern `l-shrine-1`, **`SHRINE_FINALE_X = 9160`** | **Arrival without ambush.** Nervous honesty, zero crowd, zero pressure. Whatever her answer is, the valley stays open. |

### Opening Biome Whispers (HUD Strip, Exact Live Strings)

- **Act I (`meadow`):** `"Morning. Twelve sealed notes across the valley. Some open only once you earn them."`
- **Act II (`cliffside`):** `"Gusty ridges and a roaring waterfall ahead. Keep an eye out for bunnies and mist."`
- **Act III (`bamboo`):** `"Three iron wind-bells hang in the bamboo. Ring all three and race the fireflies."`
- **Act IV (`lotus`):** `"Warm rain over the lilypads. Crouch softly if you want the frogs to stay."`
- **Act V (`ruins`):** `"Evening chill settling in. Light the lanterns and search the high stone ledges."`
- **Act VI (`shrine`):** `"Almost to the tree. Secrets and the 100% dawn wait separately from the question."`

### Why the Prom-posal Is Strictly Separate from Secrets and 100% Completion

This separation is a deliberate design choice, and it reinforces the emotional thesis of the script: **you should never have to pass a fetch-quest exam to be asked an honest question.**

1. **Emotional honesty:** If the Wishing Tree locked the Prom-posal (or Proposal) behind 32/32 collectibles, it would turn a gift into a chore. By triggering `startEndingCutscene()` at `x >= 9160` regardless of completion count, even a nervous player who skipped half the ledges still gets the quiet moment at the tree, plus the respectful button **`"Find the rest first"`** if she wants to turn back west.
2. **Real player agency:** The adaptive line in `getClimaxPayload()` reflects how she actually walked (`Highroad walker` vs `Waterside wanderer`, letter count, star count) without scolding her for missing items.
3. **True 100% Completion (`32/32`)** is a celebratory thank-you for curiosity:
   - `12` Letters (`LETTERS.length`)
   - `6` Memory Stars (`MEMORY_STARS.length`)
   - `4` Polaroid Photo Frames (`POLAROID_PICKUPS.length`)
   - `8` Stone Lantern Checkpoints (`LANTERNS.length`; `l-meadow-1` starts lit)
   - `1` Firefly Chase win (`stats.chaseWon`)
   - `1` Bonus Giant Cat Note read (`stats.bonusCatRead`)
   - **Total:** `12 + 6 + 4 + 8 + 1 + 1 = 32` items (`computeCompletion()` in `game/cutscenes.js`).
4. **3 Secret Cutscenes** (`firefly-parade`, `rainy-bench`, `starlight-echo`) live outside both the 32-item counter and the Wishing Tree trigger. They reward gentle attention: waking the cat and saying hi twice, sitting still in the rain, collecting all frames or stars.

---

## 2. Character Sheets and Voice Bibles

### 2.1 Poppy (Protagonist / Player Avatar)

- **Visual Design (`assets/world/poppy_sheet.png`, `384x336`, `8x7` grid of `48x48` frames):**
  - Warm peach skin shaded with `cloud_lit` top highlights and `soil_pebble` back limbs.
  - Dark chestnut bob (`wood_dark`, `soil_lit` sunlit bang glint) anchored by an asymmetric **rose-red and sakura-pink ribbon bow** with a single `gold_glow` center sparkle. Back-of-head twirl frame (`[2, 4]`) shows both red trailing bow ribbons.
  - Cream pleated dress (`cream_paper` / `cloud_mid` shadow) with a `poppy_red` waist sash, `sakura_mid` hem band, tiny `cloud_lit` collar trim, and red Mary Jane shoes (`poppy_red`, shaded back shoe `sakura_shadow`).
  - Ink outline: `ink_deep` (`#1b1224`), zero pure black or pure white.
- **Sprite Row Map:**
  - `Row 0 (IDLE)`: neutral, breath, look-up soft smile, blink, yawn, idle wave.
  - `Row 1 (WALK)`: 6-frame smooth gait with swaying hair and skirt.
  - `Row 2 (RUN)`: 8-frame lean-forward sprint (`96 -> 130 -> 160 px/s`).
  - `Row 3 (AIR / ACT)`: jump rise 2f, apex, fall 2f, land 2f, wall slide.
  - `Row 4 (SPECIAL)`: crouch, twirl 4f (showing bow back), pickup letter, hold bouquet, celebratory hop.
  - `Row 5 (EXPRESSIONS)`: `happy`, `blush`, `surprised`, `thoughtful`, `ouch`, `sad`, `sparkle`, `proposal_yes` (with dual mini heart pixels).
  - `Row 6 (SWIM / WAIT)`: swim paddle 4f, sit bench, hug letter, look back sad, celebrate alt.
- **Emote Bubbles (`assets/world/poppy_emotes.png`, `128x16`, 8 frames):**
  - `0` Heart | `1` Blush swirls | `2` Gold sparkle star | `3` Alert `!` | `4` Curious `?` | `5` Ellipsis `...` | `6` Music note | `7` Ouch sweat drop.
- **Physical Storytelling & Idle Quirks (`game/engine.js`):**
  - **Idle breathing & blink:** gentle 10-beat rhythm (`cyc === 9` triggers blink).
  - **Bow butterfly (`idleTime > 2.8s`):** If Poppy stands still upright on dry land near a butterfly (`dist < 140px`), it flutters over and lands right on her bow (`y - 38`), eliciting `soft_smile` + sparkle emote + chime.
  - **Idle charm cycle (`idleTime > 4.2s`):** Rotates between `wave` (music note emote), `yawn` (ellipsis emote), and `happy` (heart emote).
  - **Mud behavior:** Mud banks (`MUD_ZONES`) slow top speed (`86 -> 108 px/s`), increase `dirt` (`0..1`), climb her dress hem in organic brown pixel flecks (`#4c2f24` / `#6d4834`), and plant a **cheeky mud speck on her cheek** when `dirt > 0.8`. Muddy footprints trail behind her for `9s`, and crouching in mud splashes extra clay (`+0.14`).
  - **Water & rinse behavior:** Stepping into brooks, deep ponds, puddles, or waterfall mist increases `wetness` (cool navy `source-atop` sheen) and rinses `dirt` off with brown-to-foam particles. Clearing noticeable mud triggers `playWash()`, `soft_smile`, sparkle emote, and toast **`"All rinsed clean!"`**.
  - **Auto dry-off twirl (`wetness > 0.65`, dry rest `0.65s`):** Poppy spontaneously spins (`twirlTimer = 0.36`, `playShakeOff()`) and slings a ring of 10 water droplets outward.
  - **Lantern warmth:** Standing within `56px` of a lit stone lantern accelerates drying (`0.34/s` vs `0.06-0.14/s`) and drifts tiny `cloud_lit` steam specks upward.
  - **Rain umbrella:** Entering Act IV rain (`4816..6380`) smoothly raises `rainAlpha` and auto-pops her **red lacquer dome umbrella** (`red_umbrella.png`, closes automatically when swimming or crouching under the willow).
  - **Evening breath puffs (`x >= 6400`):** Every `2.4s` while standing or moving slowly in Acts V and VI, a tiny puff of warm mist leaves her face so the player physically feels the drop in temperature.
  - **Direction-reversal skid:** Reversing at `|vx| > 106 px/s` kicks a surface-matched spray (mud clots, puddle foam, or grass dust) and tilts Poppy slightly backward.
  - **Skipping remorse:** Passing a sealed or unopened letter by `220px` triggers `look_back` + ellipsis `...` emote for `1.2s` (no scolding text, just quiet curiosity).

### 2.2 The Companion (`R.` - Sample Placeholder Initial)

- **Visual Design (`assets/world/companion_sheet.png`, `384x48`, 8 frames of `48x48`):**
  - Espresso-walnut messy layered hair (`wood_dark` / `ink_earth`, side bangs, sunlit `wood_mid` / `soil_lit` / `sky_peach` glint).
  - Deep teal-slate utility coat (`mid_pine` lit edge, `ink_indigo` shaded back, `water_bright` front rim) worn open over a `cream_paper` Henley tee.
  - Warm **amber-ochre woven scarf** (`gold_amber`, `gold_glow` edge highlight) that visually echoes Poppy's red sash and ribbon.
  - Crossbody tan leather satchel (`wood_mid` strap, `wood_dark` / `soil_lit` pouch, single `gold_glow` brass buckle).
  - Charcoal cuffed trousers (`ink_indigo` / `stone_shadow`, `stone_mid` ankle cuffs) and lace-up leather boots (`ink_earth` / `wood_dark`).
- **Sprite Frame Map (`COMPANION_FRAMES`):**
  - `0: idle` (hand relaxed near coat pocket)
  - `1: walk0` | `2: walk1` (unhurried stride)
  - `3: wave` (right hand raised, crescent smile eyes)
  - `4: crouch` (pointing east toward the stone windbreak walls)
  - `5: rain_umbrella` (holding wooden handle of red lacquer dome umbrella)
  - `6: nervous_rub` (left hand rubbing back of neck, tiny blue sweatdrop at temple, blush pixels)
  - `7: bouquet` (both hands offering a kraft-paper cone with red poppy, sakura pink bloom, cream daisy, and a **tiny cream wax-sealed envelope tucked inside the ribbon**)
- **Voice Bible & Narrative Rules:**
  - **Rare and never clingy:** Appears in only 5 brief scripted cameos (`5.8s` to `7.5s` each) before fading into the trees. Gives a practical hint or small gift, then leaves Poppy space to own the walk.
  - **Self-deprecating without wallowing:** Admits being bad at small talk, bad at hiding nerves, and guilty of deleting texts twice, but never fishes for reassurance or begs.
  - **Specific over poetic:** Mentions concrete nouns (8% battery, garlic chutney, fogged glasses, vending-machine coffee, steel bench, blue awning, cramped thumb on a chat window).
  - **Zero pressure:** Never demands a yes, never uses words like "forever", "soulmate", or "you owe me". Always leaves an open door ("no rush", "talk whenever", "zero pressure").
  - **Banned phrasing in all Companion dialogue & letters:** `delve`, `tapestry`, `testament`, `pivotal`, `robust`, `seamless`, `landscape`, `soulmate`, `timeless`, `ethereal`, `luminous`, `whisper-soft`, `destiny`, `etched forever`, "Not X, but Y" contrasts, dramatic one-line closers.

### 2.3 Giant Calico Cat (Bamboo Sanctuary Guardian)

- **Visual Design (`assets/world/giant_cat.png`, `192x48`, 4 frames of `48x48`):**
  - Oversized plush shrine cat (`cream_paper` / `cloud_lit` fur, `gold_amber` and `wood_dark` calico patches, pink `sakura_lit` inner ears, tiny `sakura_mid` nose, whiskers in `stone_shadow`).
  - Wears a `poppy_red` shrine collar with a round `gold_glow` bell.
  - Frames: `0: sleep_in`, `1: sleep_out` (breathing gently under floating `"ZZZ"`), `2: yawn_wake` (eyes popped wide, surprised peach mouth), `3: happy_aside` (curved smiling eyes, curling tail lifted up).
- **Personality & Role:** Completely unbothered guardian perched at `x=4220, y=192` right across the Jade Pool exit. Nothing forces him awake except stubbornness: ringing all 3 iron wind-bells and winning the Firefly Chase. Once woken, he purrs (`playPurr()`), scoots politely east to `wokeX=4296`, flashes an `"E"` prompt for the Bonus Cat Note (`bonusCatRead`), and offers **Secret I: Firefly Parade** on a second press of `E`. Appears at the Wishing Tree during Phase 2 of the Grand 100% Dawn Ending.

### 2.4 Meadow Bunnies (Shy Guides & Companions)

- **Visual Design (`assets/phase0/bunny_sheet.png`, `96x20`, 4 frames of `24x20`):**
  - Plump `cream_paper` body, `cloud_lit` head and fluffy tail, upright ears with `sakura_lit` inner pink, crisp `ink_deep` eye, outlined in `ink_plum`.
- **Locations (7 total):** Meadow (`644`, `1268`), Cliffside (`1756`), Bamboo exit (`4432`), Lotus Rain Isle (`5620`), Ruins exit (`7864`), Shrine approach (`9024`).
- **Behavior & Narrative Meaning:** Mirrors trust in the story. Sprint straight toward them and they flee (`52px` range, stretching to `78px` and faster flee speed if Poppy is muddy `dirt > 0.45` and running `> 90 px/s`). Crouch (`S`) or approach gently, press **`E`**, and the bunny stays to hop beside her for `18.0s`. The very first befriended bunny gifts the **Bunny Ribbon Charm** (unlocks Letter 03). Two bunnies return beneath the Wishing Tree in the Grand 100% Dawn Ending.

### 2.5 Supporting World Wildlife

- **Emerald Lilypad Frogs (`frog_sheet.png`, `FROG_PAD_INDICES = [0, 3, 6, 9, 12]`):** Sit blinking on the Lotus Pond lilypads. Stomp or run past and they splash into the pond (`playFrog()`, respawn `6.0s`). Crouch calmly (`S`, `|vx| <= 48`) on their pad and they stay put, immediately unlocking Letter 08's calm seal (`pond_calm = 3`).
- **Perched Finches (`bird_sheet.png`, 7 spots in `gold`, `sakura`, `blue`):** Perch on the Mailbox (`146`), Torii gates (`1110`, `3706`), Ruin arches (`2524`, `6632`, `7588`), and Shrine arch (`8848`). Sprint near them and they flush skyward (`playBirdFlush()`); tiptoe crouched and they watch peacefully.
- **Butterflies (`butterfly_sheet.png`, gold & sakura):** Flutter through warm acts and land on Poppy's bow after `2.8s` of stillness.
- **Koi & Paper Boats:** Drift beneath deep pools (`waterfall`, `jade`, `lotus`, `moon`) while wooden paper boats rock on brook/pond surfaces (`422`, `4010`, `5280`, `5980`, `8512`).

---

## 3. Master Story Callbacks Thread

Six physical details recur deliberately across letters, stars, cameos, and secret endings so the 9600px walk reads like one continuous memory:

| Callback Object / Moment | Introduced | Echoed Mid-Journey | Paid Off |
| :--- | :--- | :--- | :--- |
| **8% battery & tangled white Type-C charger** | Letter 01 (`"01. THE CHARGER TEXT"`) | Memory Star 1 (`x=960`) | Letter 11 sign-off (`"okay maybe you can keep the charger"`) |
| **Lukewarm canteen momos & aggressive garlic chutney** | Letter 02 (`"02. BAD CANTEEN MOMOS"`) | Memory Star 2 (`x=2560`) | Secret Letter 13 (`"questionable momo run is completely on me"`) |
| **One wired earphone yanked out by street dogs** | Letter 03 (`"03. ONE EARPHONE EACH"`) | Memory Star 3 (`x=4032`) | Letter 11 (exact song that resets a rough morning) |
| **Shoulder-lift laugh tell & forgotten glasses** | Letter 04 (`"04. BEFORE YOU LAUGH"`) | Memory Star 5 (`x=7216`) | Letter 10 & Finale honesty (no hiding behind polish) |
| **Blue chai-shop awning in the rain & soaked sleeve** | Cameo `c-rain` (`x=5570`) + Letter 07 (`"07. THE RAIN WALK"`) | Memory Star 4 (`x=5624`) | Secret II: Rainy Bench (warm teacup steaming on willow isle) |
| **`"sorry for bothering you"` voice notes & 1:17 AM deleted draft** | Letter 06 (`"06. STOP APOLOGIZING"`) | Letter 10 (`"10. ALMOST DELETED THIS"`) | Secret Letter 13 (`"the small parts I almost chickened out of writing"`) |

---

## 4. All 12 Letters (Production-Ready Expanded Scripts)

Every letter below matches the exact `id`, `index`, `biomeId`, `landmark`, `(x, y)`, `expression`, `emote`, and `task` from `game/story_pack.js`, expanded to **4-5 vivid, plainspoken paragraphs (~135-175 words of body copy each)**.

### Reactive Postscript System (Live + Proposed Upgrade Hooks)

`getReactivePostscript(stats, letter)` fires a single short line in italics beneath the letter body.

**Currently `[LIVE]` in `game/story_pack.js` (first match wins, skipped on Letter 01):**
1. `letter.dynamicNote(stats.choices)` -> matches `memoryVibe`:
   - `"quiet"` -> `"Matches what you picked earlier: no plan, just good company."`
   - `"laughs"` -> `"Right after the dumb jokes stop, sitting quiet with you hits just as good."`
   - `"talks"` -> `"Still nice even after a 2 AM coffee rant finally runs out of fuel."`
2. `stats.returnedIds.has(letter.id)` -> `"Oh nice, you actually turned back for this one."`
3. `stats.thornHits >= 3 && letter.index >= 4` -> `"Took ${thornHits} thorn pokes getting here and didn't quit."`
4. `stats.memoryIds.size >= 3 && letter.index >= 6` -> `"You even caught ${memoryIds.size} of the hidden stars."`
5. `stats.litLanternIds.size >= 4 && stats.foundIds.size >= 6` -> `"You lit ${litLanternIds.size} lanterns on the way through."`
6. `stats.skippedIds.size === 0 && stats.foundIds.size >= 4` -> `"Haven't missed a single note yet."`
7. `stats.skippedIds.size >= 4` -> `"Skipped a few earlier, still glad you stopped for this one."`

**`[PROPOSED HOOK]` Postscripts (Highroad vs Waterside + Muddy / Wet / Clean state):**
If Aman wants `getReactivePostscript` to react even more personally to physical state (reading `runtime.player.dirt`, `runtime.player.wetness`, and `stats.routeScore`), drop these lines in above rule 6:
- **Muddy (`player.dirt > 0.45`):** `"You brought half the mud bank with you on your boots. Respect the shortcut."`
- **Wet (`player.wetness > 0.45 && !inRain`):** `"Still a little damp from the water. Stand by a lantern if you want to dry off."`
- **Clean rinse (`player.dirt <= 0.05 && wasDirtyPreviously`):** `"Good, the water actually got the mud off before this envelope."`
- **Highroad leaning (`routeScore.highroad > routeScore.waterside + 2`):** `"Saw you climbing the upper ledges instead of taking the flat road."`
- **Waterside leaning (`routeScore.waterside > routeScore.highroad + 2`):** `"You really took your time down by the water, huh."`

---

### Letter 01: `before-sunrise`
- **Biome:** `meadow` (Act I) | **Landmark:** `Sunlit Mailbox` | **Coords:** `(x: 136, y: 162)`
- **Portrait / Emote:** `happy` / `0` (heart) | **Unlock Task:** `free` (`"Waiting at the mailbox"`)
- **Title:** `01. THE CHARGER TEXT`
- **Salutation:** `Before you run off.`

> Still funny to me that all of this started because my phone hit 8% on the second floor of the library during a power cut. The fans stopped, everybody groaned, and I leaned across whispering like a nervous raccoon for a Type-C cable.
>
> You gave me a sharp eyebrow raise, held it two seconds, and dug a tangled white brick out of your bag anyway. It had a yellow rubber band on one end and three old receipts stuck to the plug.
>
> I meant to return it in fifteen minutes. Instead you asked what playlist I was saving, we traded two terrible recommendations, and the reading hall bell rang before either of us checked the clock.
>
> So I tucked twelve notes between here and the tree at the end. Mud sticks to your boots along the banks, water washes it clean, and pressing G lets the wind nudge you east. No rush at all.

- **Sign:** `- yes, i still owe you a charger cable`
- **Reactive Postscript:** Suppressed on Letter 01 (`if (letter.id === "before-sunrise") return null;`).
- **`[SWAP WITH YOUR REAL MEMORY]`:** Replace the library power-cut and 8% Type-C cable with the exact real place, problem, or small favor that got your first long conversation started. Keep the last paragraph's gentle mechanic hint intact.

---

### Letter 02: `half-a-second`
- **Biome:** `meadow` (Act I) | **Landmark:** `Poppy Brook Overlook` | **Coords:** `(x: 1228, y: 150)`
- **Portrait / Emote:** `blush` / `1` (blush swirls) | **Unlock Task:** `poppies` (`need: 3` - `"Pick 3 scarlet poppies around the meadow"`)
- **Title:** `02. BAD CANTEEN MOMOS`
- **Salutation:** `That Tuesday after lab.`

> You swore the tin-roof stall behind the back gate made the best momos in town. You had a whole case prepared, complete with hand gestures and a warning that I owed you an apology after the first bite.
>
> They were lukewarm, the garlic chutney was genuinely hostile, and my flimsy plastic plate folded clean down the middle before I even reached the third piece. Half a dollop of red sauce landed straight on my thumb.
>
> You defended them anyway with your whole chest while frantically fanning your tongue with your lab notebook like a malfunctioning ceiling fan. I laughed hard enough that I stopped pretending to act calm around someone I barely knew.
>
> When we finished, neither of us stood up. We stayed on that chipped concrete wall for another forty minutes complaining about awful lab partners and guessing what the stray dogs named themselves, just putting off the walk back to the hostel gate.

- **Sign:** `- still not trusting your food reviews`
- **Reactive Postscript Hooks:**
  - *Returned after skipping:* `"Oh nice, you actually turned back for this one."`
  - *Muddy `[PROPOSED]`* (two mud zones sit just east/west of the brook): `"Tracking brook mud up to the overlook for momo slander. Fair."`
  - *Clean rinse `[PROPOSED]`:* `"At least you washed the brook mud off before opening this one."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap the tin-roof momo stall for your first funny bad-food, spilled-drink, or overly confident hangout recommendation and the exact spot you sat talking afterward.

---

### Letter 03: `boring-tuesdays`
- **Biome:** `cliffside` (Act II) | **Landmark:** `High Windmill Ledge` | **Coords:** `(x: 2012, y: 104)`
- **Portrait / Emote:** `thoughtful` / `6` (music note) | **Unlock Task:** `bunny` (`need: 1` - `"Pet a bunny with E to receive its ribbon"`)
- **Title:** `03. ONE EARPHONE EACH`
- **Salutation:** `Your playlist won, obviously.`

> We let the earlier shuttle pull away completely on purpose because we were halfway through an album you insisted I needed to hear properly, front to back, zero skipping allowed.
>
> So we took the slow stretch outside the metro with one wired earphone tucked in each ear. Every time the cable tugged taut, both of us leaned slightly inward without mentioning it, looking faintly ridiculous to anyone walking past.
>
> My side popped out three separate times: once when you turned fast to wave at a sleepy street dog, once when you waved both hands arguing that a bakery neon sign hung slightly crooked, and once right as a scooter honked past the corner. By the third block I stopped fixing it and just walked half a pace closer to your shoulder.
>
> No big plan, no expensive dinner, no dressed-up photos. Just taking the longer street because the good part of the day was already walking right beside me.

- **Sign:** `- queue the same song next time`
- **Reactive Postscript Hooks:**
  - *Returned after skipping:* `"Oh nice, you actually turned back for this one."`
  - *Highroad `[PROPOSED]`:* `"Took the windmill jump route like you actually wanted the view."`
  - *Waterside / standard:* `skippedIds.size === 0` kicks in starting at Letter 04.
- **`[SWAP WITH YOUR REAL MEMORY]`:** Replace the missed shuttle, wired earphone, and bakery neon sign with a real commute, song, or aimless walk you stretched out on purpose.

---

### Letter 04: `rough-edges`
- **Biome:** `cliffside` (Act II) | **Landmark:** `Aqueduct Crumble Span` | **Coords:** `(x: 2828, y: 124)`
- **Portrait / Emote:** `sparkle` / `2` (sparkle star) | **Unlock Task:** `waterfall` (`need: 1` - `"Rinse under the Act II waterfall mist"`)
- **Title:** `04. BEFORE YOU LAUGH`
- **Salutation:** `You give yourself away every time.`

> You genuinely believe you keep a dead-serious straight face right before telling a story that cracked you up. You really do not.
>
> There is a full half-second warning every single time. Your shoulders lift half an inch, you look down at your cuff sleeves like you are checking them for lint, and you lose the battle completely before even reaching the punchline.
>
> I stopped pointing it out months ago because I did not want you getting self-conscious and trying to hide it. Same rule applies to the way you squint hard at projector slides in the back row and stubbornly insist you left your glasses behind on purpose to save bag space.
>
> Most people walk around wearing their polished highlight reel whenever they like somebody. Honestly, the small unguarded quirks are the exact things that made me start looking forward to seeing you before I even knew why.

- **Sign:** `- wear the glasses`
- **Reactive Postscript Hooks:**
  - *Live:* `thornHits >= 3`: `"Took X thorn pokes getting here and didn't quit."` | `skippedIds === 0`: `"Haven't missed a single note yet."`
  - *Wet `[PROPOSED]`:* `"Hair still damp from the waterfall mist, which fits the whole honest-mess theme."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap the shoulder-lift tell and forgotten glasses for two real, gentle, slightly funny habits she actually has (never anything mean or embarrassing).

---

### Letter 05: `heavy-head`
- **Biome:** `bamboo` (Act III) | **Landmark:** `Upper Bamboo Canopy` | **Coords:** `(x: 3732, y: 96)`
- **Portrait / Emote:** `hug_letter` / `0` (heart) | **Unlock Task:** `bells` (`need: 3` - `"Ring all 3 iron wind-bells in the bamboo"`)
- **Title:** `05. EXAM WEEK MESS`
- **Salutation:** `Remember that Friday at 11 PM?`

> Nothing lined up for you that entire week. You bombed a quiz you actually pulled an all-nighter for, bumped a half-full iced tea straight onto three pages of handwritten notes, and sat down by the stairwell pretending you were totally fine.
>
> I showed up ten minutes later with two terrible vending-machine coffees, one bent pack of soggy biscuits, and zero advice because you had enough lectures for one week. You took one sip of that bitter plastic-cup brew, made a face like you had chewed aluminum foil, and still kept drinking it.
>
> Then you let yourself rant for almost an hour straight, jumping from the spilled notes to the broken printer to how tired your neck felt. Halfway through, you still managed to impersonate the professor waving a one-inch chalk stub and cracked both of us up.
>
> Watching you stay kind and funny even at the bottom of a miserable week changed something solid for me. You do not have to hold yourself upright every second.

- **Sign:** `- you're allowed to have bad days`
- **Reactive Postscript Hooks:**
  - *Live:* `returnedIds`, `thornHits >= 3`, `litLanternIds >= 4`, `skippedIds === 0`, `skippedIds >= 4`.
  - *Highroad `[PROPOSED]`:* `"Climbing straight up the canopy bells instead of staying safe below. Sounds like you."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap exam week, iced tea on notes, and vending-machine coffee for one real stressful week when you showed up with zero fixing energy and just listened.

---

### Letter 06: `borrow-eyes`
- **Biome:** `bamboo` (Act III) | **Landmark:** `Hidden Torii Alcove` | **Coords:** `(x: 4546, y: 150)`
- **Portrait / Emote:** `sparkle` / `2` (sparkle star) | **Unlock Task:** `chase` (`need: 1` - `"Outrun the golden firefly swarm across Jade Pool"`)
- **Title:** `06. STOP APOLOGIZING`
- **Salutation:** `You weren't being annoying once.`

> Half your texts still open with "sorry for bothering you" right before you send me the best part of my entire day. I keep waiting for the day I finally convince you to drop that prefix for good.
>
> You will record a four-minute voice note about a weird dream, a stray cat on the stairs, or something absurd that happened in class, pause twice to mutter "okay I am rambling," and apologize like you just assigned me extra weekend homework.
>
> Here is the actual truth: I have never once tapped 2x speed on one of those. I usually wait until I get back to my room, kick my shoes near the door, lie flat on the bed, and listen straight through because your voice makes ordinary evenings feel noticeably lighter.
>
> You do not need to trim yourself down to stay polite around me. Ramble on. Take up the space you actually want to take up.

- **Sign:** `- seriously mean it`
- **Reactive Postscript Hooks:**
  - *Live:* `memoryIds.size >= 3` kicks in starting at Letter 06: `"You even caught X of the hidden stars."`
  - *Waterside `[PROPOSED]`* (right past the Jade Pool swim): `"Swam across the jade pool for a note about 4-minute voice notes. Worth it."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap "sorry for bothering you" and voice notes for whatever small way she downplays herself around you (late-night texts, nerdy rants, asking twice for reassurance).

---

### Letter 07: `sorry-habit`
- **Biome:** `lotus` (Act IV) | **Landmark:** `Weeping Wisteria Pier` | **Coords:** `(x: 5792, y: 138)`
- **Portrait / Emote:** `happy` / `0` (heart) | **Unlock Task:** `gift_umbrella` (`need: 1` - `"Meet him under the Act IV rain willow"`)
- **Title:** `07. THE RAIN WALK`
- **Salutation:** `Zero umbrella, terrible decision.`

> The sky held its breath all afternoon and then dumped an entire week of rain the exact second we stepped off the auditorium stairs. We sprinted under the narrow blue awning beside the chai shop, both completely drenched before the first lamppost.
>
> My jacket covered maybe one of your shoulders and zero percent of your sleeves. You shivered, wiped water off your eyebrows with the back of your wrist, and said, "okay, tea right now before we freeze," like you were issuing an emergency decree.
>
> We shared one tiny wobbling steel bench while rain hammered the tin overhang inches from our shoes and turned the streetlamps into blurry orange smears. Two paper cups warmed up our palms faster than any heater could.
>
> Walking back afterward with soaked cuffs and fogged-up glasses, I stopped pretending to play this cool in my own head. Right there on the slick pavement, I knew how badly I wanted to keep doing ordinary messy days with you.

- **Sign:** `- jacket still smells like rain`
- **Reactive Postscript Hooks:**
  - *Live:* `returnedIds`, `thornHits >= 3`, `memoryIds >= 3`, `litLanternIds >= 4`, `skippedIds === 0`, `skippedIds >= 4`.
  - *Wet `[PROPOSED]`:* `"Fitting that you opened this one still damp under the red umbrella."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap the blue chai-shop awning and wobbling steel bench for the exact weather mishap, wrong turn, or ordinary evening where it quietly clicked that you really liked her.

---

### Letter 08: `five-forty-pm`
- **Biome:** `lotus` (Act IV) | **Landmark:** `Mid-Pond Lilypad Isle` | **Coords:** `(x: 6048, y: 120)`
- **Portrait / Emote:** `blush` / `1` (blush swirls) | **Unlock Task:** `calm_pond` (`need: 3` - `"Click 3 pond ripples or crouch gently near a frog"`)
- **Title:** `08. NOT AWKWARD`
- **Salutation:** `Sitting quiet on the terrace.`

> With almost everyone else, a ten-second pause makes me scramble to invent some dumb filler question about weather, exams, or weekend plans before the air gets stiff.
>
> With you, leaning on that dusty concrete railing around 5:40 PM watching traffic lights flip from green to red downstairs felt completely unforced. No one had to keep the room moving. No one had to crack a joke on cue just to prove the evening was going well.
>
> I glanced over once and caught you watching clouds drift behind the rooftop water tank with your chin propped on your sleeve. You looked completely at ease, like the day had finally stopped asking you for anything.
>
> I have never walked home after hanging out with you feeling social-battery drained. That happens rarely enough in real life that I stopped brushing past it as coincidence.

- **Sign:** `- easy to sit beside`
- **Reactive Postscript Hooks:**
  - *Live `dynamicNote(choices.memoryVibe)` (future hook once quiz/choice setter is wired in `engine.js`):*
    - `quiet`: `"Matches what you picked earlier: no plan, just good company."`
    - `laughs`: `"Right after the dumb jokes stop, sitting quiet with you hits just as good."`
    - `talks`: `"Still nice even after a 2 AM coffee rant finally runs out of fuel."`
  - *Waterside `[PROPOSED]`:* `"Taking the lilypad pace paid off. Quiet fits this pond."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap the dusty terrace railing and traffic lights for a real quiet moment: waiting for a train, sitting on library steps, driving without the radio, watching sunset from a park wall.

---

### Letter 09: `no-movie-lines`
- **Biome:** `ruins` (Act V) | **Landmark:** `Mossy Ruin Arch` | **Coords:** `(x: 6884, y: 132)`
- **Portrait / Emote:** `thoughtful` / `0` (heart) | **Unlock Task:** `lanterns` (`need: 4` - `"Light 4 stone lanterns along the valley"`)
- **Title:** `09. IF WE DISAGREE`
- **Salutation:** `Keeping this part honest.`

> I am not going to stand here promising that every week is going to stay sunny or drop polished movie speeches on a rooftop. Real life gets clunky when people are hungry, sleep-deprived, stressed about deadlines, or stubbing their toe on a misread text.
>
> We are eventually going to misunderstand each other over something small. That is normal. What matters more than pretending it never happens is how two people behave five minutes after it starts.
>
> Here is what I can actually promise without exaggerating: when something bothers me, I will tell you straight in plain words instead of going quiet for three days and hoping you read my mind.
>
> And when I mess up, I will drop the ego and fix it instead of trying to win a debate against somebody I care about. Being on the same team beats scoring a point every single time.

- **Sign:** `- plain and simple`
- **Reactive Postscript Hooks:**
  - *Live:* `litLanternIds >= 4` is guaranteed here because unlocking Letter 09 requires 4 lanterns (so unless `returnedIds` or `thornHits >= 3` or `memoryIds >= 3` triggers first, `"You lit X lanterns on the way through."` fires nicely!).
- **`[SWAP WITH YOUR REAL MEMORY]`:** Customize the concrete promise to what actually matters most to her (checking in after fights, never giving the silent treatment, admitting mistakes quickly, showing up on time).

---

### Letter 10: `quiet-panic`
- **Biome:** `ruins` (Act V) | **Landmark:** `Lantern Cliff Overlook` | **Coords:** `(x: 7626, y: 102)`
- **Portrait / Emote:** `blush` / `0` (heart) | **Unlock Task:** `crystals` (`need: 2` - `"Collect 2 Dusk Dew Crystals on the high ruins"`)
- **Title:** `10. ALMOST DELETED THIS`
- **Salutation:** `Typed it at 1:17 AM.`

> Somewhere over the last few months, my brain quietly picked up one very stubborn reflex. Whenever something ridiculously good happens, my thumb heads straight for your chat before I even remember to tell my closest friends.
>
> Whenever something annoying, exhausting, or unfair happens, still your chat. Halfway through typing a complaint I catch myself smiling because I already know exactly which dry one-liner you are going to send back.
>
> I actually backspaced out of drafting this note twice at 1:17 AM because putting that sentence down plainly felt way too exposed for a late-night screen. Part of me wanted to bury it under a safer joke.
>
> You never lectured me into dropping the fake-tough act. You just stayed warm, observant, and steady enough that pretending felt unnecessary. I stopped keeping score and just started telling you the truth faster.

- **Sign:** `- glad i left this one in`
- **Reactive Postscript Hooks:**
  - *Live:* `returnedIds`, `thornHits >= 3`, `memoryIds >= 3`, `litLanternIds >= 4`.
  - *Highroad `[PROPOSED]`* (two crystals live on high crumbling ledges): `"Climbed the highest ruin ledges just to read a note I almost backspaced."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Replace `1:17 AM` with a real late-night hour or confession draft you almost unsent, and keep the reflex about whose chat comes first.

---

### Letter 11: `not-an-address`
- **Biome:** `shrine` (Act VI) | **Landmark:** `Starlight Mirror Lake` | **Coords:** `(x: 8486, y: 134)`
- **Portrait / Emote:** `sparkle` / `2` (sparkle star) | **Unlock Task:** `gift_ribbon` (`need: 1` - `"Receive the Wishing Ribbon from him near the gate"`)
- **Title:** `11. YOU KNOW ME TOO WELL`
- **Salutation:** `Even the annoying habits.`

> You know I pace in tight little circles whenever I am nervous about something that actually matters. You know I solemnly tell the waiter I am completely full and then shamelessly eat half your dessert two minutes after the plate hits the table.
>
> You know which exact song resets my mood on a horrible morning, and you caught the exact week I quietly started showing up ten minutes early to places I used to be chronically late for.
>
> You even know when my laugh turns fake polite around strangers versus when I actually think something is funny. Having someone pay attention that closely used to freak me out a little.
>
> Somehow knowing all of those goofy, unedited details did not scare you off once. I still have not quite worked out how I got that lucky, though you definitely earned permanent custody of the white cable by now.

- **Sign:** `- okay maybe you can keep the charger`
- **Reactive Postscript Hooks:**
  - *Live:* `returnedIds`, `thornHits >= 3`, `memoryIds >= 3`, `litLanternIds >= 4`, `skippedIds === 0`.
  - *Waterside `[PROPOSED]`:* `"Crossing the mirror lake right before the gate. Calm water suits the last stretch."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap pacing/dessert-stealing/arriving early for 3 real funny habits she knows cold about you. Keep the playful callback to Letter 01's item in the sign-off!

---

### Letter 12: `last-ribbon`
- **Biome:** `shrine` (Act VI) | **Landmark:** `Shrine Torii Steps` | **Coords:** `(x: 9076, y: 146)`
- **Portrait / Emote:** `bouquet` / `0` (heart) | **Unlock Task:** `stars_or_letters` (`need: 3` - `"Find 3 Memory Stars (or open 8 letters)"`)
- **Title:** `12. RIGHT UNDER THE TREE`
- **Salutation:** `Okay, I'll stop stalling.`

> Yes, building an entire 16-bit pixel valley complete with muddy banks, rain puddles, bouncy mushrooms, fireflies, and one deeply stubborn giant calico cat just to ask a single question is completely extra. You have full legal permission to roast me about this all week.
>
> I just did not want to hold up a loud poster in front of a crowded hallway where everybody stares, or hide behind a safe two-line text message when the question actually meant something to me.
>
> I wanted to make a quiet place that felt a little bit like our favorite conversations: unhurried, slightly goofy, honest around the edges, and yours to explore at whatever speed you felt like taking.
>
> Take one more step under the branches when you are ready. Even if you want to pause right here, breathe for a second, or wander back west first, that is completely okay.

- **Sign:** `- here goes nothing`
- **Reactive Postscript Hooks:**
  - *Live:* `skippedIds.size === 0` (`"Haven't missed a single note yet."`), `returnedIds`, `memoryIds >= 3`, `litLanternIds >= 4`.
  - *Muddy `[PROPOSED]`:* `"Showing up under the wishing tree with muddy boots. Zero complaints."`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Keep the self-aware humor about building a whole pixel game, and adjust `"crowded hallway"` if you are using `?mode=proposal` (for instance, `"loud restaurant table"` or `"crowd with twenty phone cameras"`).

---

## 5. Additional Narrative Text

### 5.1 The 6 Memory Stars (`MEMORY_STARS`)

Optional collectible golden stars tucked along the walk. Opening any star fires `showWhisper(line, 4.0)` and flashes `sparkle`. Collecting all 6 triggers **Secret III: Starlight Echo** (if not already unlocked by the 4 Polaroids).

| ID | Biome & Coords | Live Whisper Line (`story_pack.js`) | Expanded Journal Sub-Caption (Optional) | `[SWAP WITH YOUR REAL MEMORY]` |
| :--- | :--- | :--- | :--- | :--- |
| `ms-1` | `meadow` (`960, 142`) | `"Star 1: The 8% battery library charger save."` | `"Held together by one yellow rubber band and questionable optimism."` | First object or tiny favor from day one. |
| `ms-2` | `cliffside` (`2560, 132`) | `"Star 2: Lukewarm canteen momos, 4/10, great talk."` | `"Aggressive garlic chutney, folded plate, forty extra minutes on the wall."` | Funniest mediocre meal or snack you still laugh about. |
| `ms-3` | `bamboo` (`4032, 174`) | `"Star 3: Wired earphones yanked out by every street dog."` | `"Missed the earlier shuttle entirely on purpose."` | Shared song, album, or walk home. |
| `ms-4` | `lotus` (`5624, 146`) | `"Star 4: That blue chai-shop awning in the rain."` | `"Two hot cups, one wobbling steel bench, zero working umbrellas."` | Weather disaster or unexpected shelter stop. |
| `ms-5` | `ruins` (`7216, 142`) | `"Star 5: Still pretending you didn't need your glasses."` | `"Plus the half-second shoulder lift right before every punchline."` | Her funniest harmless habit or denial. |
| `ms-6` | `shrine` (`8664, 158`) | `"Star 6: Stealing half your dessert after saying I'm full."` | `"And pacing tight little circles whenever I actually care."` | Your own habit she busts you for immediately. |

### 5.2 The 8 Stone Lantern Whispers (`LANTERN_WHISPERS`)

Passing within `22px` (or pressing `E`) lights a stone lantern checkpoint, spawns gold dust, saves progress, warms/dries Poppy faster, and displays the whisper for `4.0s`.

| Lantern ID | Coords | Biome | Live Whisper (`story_pack.js`) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `l-meadow-1` | `(576, 208)` | Meadow (pre-lit) | `"Checkpoint saved. If thorns poke you, you pop back here."` | Starts `lit: true`; first safety anchor. |
| `l-cliff-1` | `(1656, 192)` | Cliffside | `"Try the red mushrooms to reach the high ledges."` | Gentle onboarding before canyon highroad. |
| `l-cliff-2` | `(2472, 192)` | Cliffside | `"Those cracked planks drop fast. Keep moving."` | Right at the start of Gust-Tunnel ridge. |
| `l-bamboo-1` | `(3260, 208)` | Bamboo | `"Halfway there. Good jumps so far."` | Mid-journey milestone (`x = 3260 / 9600`). |
| `l-lotus-1` | `(4844, 208)` | Lotus | `"Sunset ahead. Pond reflects everything."` | Marks entry into rain zone (`4816`). |
| `l-lotus-2` | `(5576, 192)` | Lotus Isle | `"Click the water if you want ripples."` | Sits beside willow sanctuary & bench (`5606`). |
| `l-ruins-1` | `(6456, 208)` | Ruins | `"Pretty dark now. One stretch left."` | Night breath puffs begin at `6400`. |
| `l-shrine-1` | `(8256, 208)` | Shrine | `"Right past this gate."` | Last lantern before Mirror Lake & Wishing Tree. |

### 5.3 Bonus Giant Cat Note (`BONUS_CAT_NOTE`)

Unlocked by ringing all 3 wind-bells, catching the golden fireflies across Jade Pool, waking the Giant Calico Cat, and pressing **`E`** beside him (`bookmarkable: false`, portrait: `sparkle`). Counts as 1 of the 32 items for 100% completion.

- **Meta / Title:** `BONUS NOTE - SLEEPY CAT`
- **Salutation:** `You outran the fireflies.`

> Honestly did not expect anyone to jump cleanly through all three iron wind-bells, wake up the neighborhood lawn ornament, and sprint across the jade pool before the golden swarm blinked out.
>
> Most people see a sleeping calico blocking a ledge and shrug right past it. You rang every chime on the canopy and insisted on finding out what happened next.
>
> That stubborn little streak you bring to everything, even convincing a pixel cat to move forty pixels east, is quietly one of my favorite things about watching you move through a room.
>
> You officially earned the bonus iced coffee, the best seat by the window, and full bragging rights over the cat. Press E near him one more time if you want to see what he kept tucked behind his tail.

- **Sign:** `- bonus coffee owed`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Swap `"bonus iced coffee"` for her real favorite treat/drink/seat. Notice the final line naturally hints at pressing `E` again to trigger **Secret I: Firefly Parade**!

### 5.4 Secret Letter 13 (`SECRET_LETTER_13`)

Displayed strictly inside `#secretLetterBox` on the `yes` climax screen when **all 12 letters are collected** (`foundIds.size >= LETTERS.length`).

- **Title:** `P.S. YOU GOT ALL 12`
- **Salutation:** `Respect.`

> You actually checked every moss ledge, splashed through muddy banks, washed off under the waterfall mist, swam the lotus pond, outran the fireflies, lit the stone lanterns, and opened every single one of all twelve envelopes.
>
> Most people sprint straight for the tree to see what the ending says. Thanks for slowing down long enough to read all the small rambling paragraphs I almost chickened out of writing at 1:17 AM.
>
> Whether you came here for the highroad jumps or lingered down by the water, knowing you read the quiet parts matters way more than any high score on a screen.
>
> Next iced coffee and questionable tin-roof momo run is completely on me. No splitting the bill, no arguing, and definitely better napkins this time.

- **Sign:** `- deal?`
- **`[SWAP WITH YOUR REAL MEMORY]`:** Mirror your Letter 02 food joke in paragraph 4 and your Letter 10 late-night detail in paragraph 2.

### 5.5 Item Gift Flavor Text (All 9 `ITEM_CATALOG` Keepsakes)

Live labels and hints come directly from `ITEM_CATALOG` in `game/story_pack.js`, paired with new **Journal flavor text** written to match the grounded tone (ready to render as secondary captions inside `renderJournalDrawer()` if desired).

| Item Key | Live Label | Target | Live Hint | Toast on Pickup / Award | Proposed Journal Flavor Text |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `poppies` | `Scarlet Poppies` | `3` | `Meadow wildflowers` | `"Picked Wild Poppy X/3"` | `"Three stubborn little red stems plucked between mud banks. Unlocks Note 02, zero florist packaging required."` |
| `bunny_charm` | `Bunny Ribbon Charm` | `1` | `Befriend a bunny [E]` | `"Bunny gifted you a Ribbon Charm! (Unlocks Note 03)"` | `"Tucked behind a very forgiving meadow bunny's ear. Turns out moving slowly works better than sprinting."` |
| `waterfall_mist` | `Mist-Washed Seal` | `1` | `Stand in Act II waterfall mist` | `"Mist-Washed Seal unlocked! (Note 04 ready)"` | `"Cold spray straight off the aqueduct. Rinsed the cliff mud off your boots and unlocked Note 04."` |
| `wind_bells` | `Bamboo Wind-Bells` | `3` | `Jump through 3 iron bells` | `"Wind-bell rung (X/3)"` | `"Three weathered iron chimes hung in the high bamboo. Ringing the last one wakes the golden swarm."` |
| `firefly_jar` | `Firefly Lantern Jar` | `1` | `Outrun the Jade Pool swarm` | `"Firefly Lantern Jar earned! (Note 06 unlocked)"` | `"Caught fair and square across the jade pool. Warm enough to keep in your pocket; bright enough to wake a giant cat."` |
| `umbrella_charm` | `Paper Umbrella Charm` | `1` | `Meet him under Act IV rain willow` | `"Gift from him: Paper Umbrella Charm! (Note 07 unlocked)"` | `"Tiny painted charm pressed into your hand under the willow awning. Dried zero actual sleeves, meant well anyway."` |
| `pond_calm` | `Lotus Ripple Seal` | `3` | `Ripple the pond 3x or sit by a frog` | `"Calm pond ripple (X/3)"` / `"Sat calm by a lilypad frog! (Note 08 unlocked)"` | `"Proof you stopped stomping for five seconds. Even the emerald frogs decided you were good company."` |
| `dusk_crystals` | `Dusk Dew Crystals` | `2` | `High crumbling ruin ledges` | `"Found Dusk Crystal X/2"` | `"Two cold evening droplets gathered on the upper stone arches. Unlocks the draft almost deleted at 1:17 AM."` |
| `wishing_ribbon` | `Wishing Ribbon` | `1` | `Gift from him before the shrine` | `"Gift from him: Wishing Ribbon! (Note 11 unlocked)"` | `"A thin red ribbon handed over with a very obvious nervous neck-rub. Ties straight to the gate ahead."` |

---

## 6. Shot-by-Shot Storyboards and Dialogue Scripts

### 6.1 Companion Cameo Beats (All 5 Rare Encounters)

Every cameo uses `COMPANION_CAMEOS` (`game/level.js`): Companion fades in quickly (`alpha += dt * 2.5`), holds his scripted pose, delivers one short HUD whisper (`4.4s`), then turns east to walk away (`c.timer < 1.6`, `32 px/s`) while fading out over the final `1.0s`.

> **Timing Note (Engine Parity):** In `game/engine.js` line 2994, `const walking = c.timer < 1.6` means he holds his signature pose first and walks off east during the final `1.6s`.

#### Cameo 1: `c-meadow` (Act I, `5.8s`, trigger `x >= 468`, anchor `x=612, y=208`)
| Time Window | Camera & Framing | Companion Pose / Action | Poppy Reaction | Lighting & Audio | On-Screen Caption (Whisper / Toast) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0.0-0.4s` | Meadow scroll trailing Poppy across shallow brook stepping stones (`352..544`). | `wave` (frame 3) fades in `alpha 0 -> 1` beside the windmill (`x=616`). | Exits brook (`wetness` sheen visible). | Morning `sky_morning`, bright `meadow` pluck (`0.68s`). | Whisper (`4.4s`): **`"Over here! Gather 3 poppies around the meadow to open note 02."`** |
| `0.4-4.2s` | Player free to walk/jump; Poppy passes mud bank (`546..570`). | Holds `wave` smiling, amber scarf trailing left. | Optional bunny pet nearby (`644`). | Lantern `l-meadow-1` warm glow just ahead (`576`). | *(Whisper lingers; no modal lock.)* |
| `4.2-5.8s` | Camera continues east naturally. | Turns to `walk0`/`walk1` (`frames 1-2`), strolls east at `32 px/s`, `alpha 1 -> 0` from `4.8-5.8s`. | Free control. | Soft meadow wind bed. | *(Clean exit into grass hill.)* |

#### Cameo 2: `c-gust` (Act II, `6.2s`, trigger `x >= 2418`, anchor `x=2494, y=192`)
| Time Window | Camera & Framing | Companion Pose / Action | Poppy Reaction | Lighting & Audio | On-Screen Caption (Whisper / Toast) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0.0-0.4s` | Ridge opening after canyon rafts (`m1`) & crumbling planks (`2392`). | `crouch` (frame 4) fades in right west of Windbreak Wall 1 (`2514`). Points east. | Lands on ridge terrace (`y=192`). | Warm cliffside veil; `gust` cycle hums (`calm/warn/blast`). | Whisper (`4.4s`): **`"Hold S behind the stone walls when the ridge wind whistles."`** |
| `0.4-4.6s` | Player sees both windbreak walls (`2514`, `2594`). | Holds low `crouch` pose pointing toward shelter. | Tests crouch `S` before `blast` phase (`-340 px/s^2` pushback). | `playGustWarn()` (`420 Hz` hiss) then `playGustBlast()` (`680 Hz` surge). | *(Shelter sparks cool `waterFoam` mist dots when protected.)* |
| `4.6-6.2s` | Ridge track stays framed. | Stands into `walk0`/`walk1`, walks east past arch (`2496`), fades out cleanly. | Continues toward Polaroid `p2` (`2612`). | Gust recedes behind ridge. | *(Clean exit.)* |

#### Cameo 3: `c-bamboo` (Act III, `5.8s`, trigger `x >= 3250`, anchor `x=3366, y=208`)
| Time Window | Camera & Framing | Companion Pose / Action | Poppy Reaction | Lighting & Audio | On-Screen Caption (Whisper / Toast) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0.0-0.4s` | Stone path entry past `l-bamboo-1` (`3260`) and first bamboo cluster (`3296`). | `wave` (frame 3) fades in near bouncy mushroom (`3340`). | Crisp `stone` footsteps tap beneath her. | Cool teal bamboo tint (`rgba(46,92,92,0.14)`), Hirajoshi scale. | Whisper (`4.4s`): **`"Ring all 3 iron bells overhead and chase the golden swarm across Jade Pool."`** |
| `0.4-4.2s` | Bamboo canopy platforms (`3424`, `3536`, `3696`) frame upward. | Holds cheerful `wave`, scarf echoing bamboo gold accents. | Eyes upward toward Bell 1 (`3392`). | Soft canopy breeze; optional bell chime `playBell(0)` (`C5`). | *(Whisper lingers.)* |
| `4.2-5.8s` | Camera glides east toward bench (`3420`). | Switches to `walk0`/`walk1`, strolls east into stalks, fades `alpha -> 0`. | Starts vertical bell climb. | Bamboo ambience resumes. | *(Clean exit.)* |

#### Cameo 4: `c-rain` (Act IV, `7.5s`, trigger `x >= 5470`, anchor `x=5570, y=192`) - **Key Gift Cameo**
| Time Window | Camera & Framing | Companion Pose / Action | Poppy Reaction | Lighting & Audio | On-Screen Caption (Whisper / Toast) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0.0-0.4s` | Poppy nears Mid Sanctuary Rain Isle (`5552..5728`) under weeping willow (`5542`). | `rain_umbrella` (frame 5) fades in holding **red lacquer umbrella** (`cx-15, y-62`). | Auto umbrella open above her (unless swimming/crouching). | Rose sunset wash + `rainAlpha = 1.0`, looping `1150 Hz` soft rain bed, slow `lotus` D minor 9. | Whisper (`4.4s`): **`"Still raining like that evening by the chai shop. Take this umbrella charm (unlocks Note 07)."`** + Toast: **`"Gift from him: Paper Umbrella Charm! (Note 07 unlocked)"`** |
| `0.4-5.9s` | Scenic willow bench (`5606`) + mud island + lantern `l-lotus-2` (`5576`). | Stands steady holding the red dome umbrella over the stone path. | Optional Secret II trigger if Poppy crouches (`S`) calmly for `1.55s` here! | `playItemPickup()` chime (`587->784->880->1175 Hz`); soft rain rattle. | *(Note 07 at `5792` immediately unlocks east across the pier.)* |
| `5.9-7.5s` | Camera shifts east toward Polaroid `p3` (`5692`). | Lowers umbrella (hidden in walk state), steps east (`walk0`/`walk1`), fades out in willow shade. | Continues east to Letter 07 (`5792`). | Rain bed holds constant warmth. | *(Clean exit.)* |

#### Cameo 5: `c-ruins` (Act V, `6.8s`, trigger `x >= 7820`, anchor `x=7924, y=208`) - **Key Gift Cameo**
| Time Window | Camera & Framing | Companion Pose / Action | Poppy Reaction | Lighting & Audio | On-Screen Caption (Whisper / Toast) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0.0-0.4s` | Quiet transition past sakura tree (`7832`) and bunny (`7864`) toward Shrine border (`8000`). | `nervous_rub` (frame 6) fades in, hand rubbing neck, temple sweatdrop visible. | Breath puffs visible whenever she pauses (`x >= 6400`). | Deep dusk tint (`rgba(46,63,120,0.18)`), slow `ruins` B minor 9. | Whisper (`4.4s`): **`"Take this Wishing Ribbon for Note 11 ahead. See you under the tree."`** + Toast: **`"Gift from him: Wishing Ribbon! (Note 11 unlocked)"`** |
| `0.4-5.2s` | Nightflowers glow gently near his boots (`7912`). | Holds shy `nervous_rub` pose, smiling softly without making a big speech. | Pause option to pet nearby bunny (`7864`). | `playItemPickup()` chime; distant evening chill. | *(Note 11 at `8486` unlocks across Mirror Lake.)* |
| `5.2-6.8s` | Camera frames east toward Shrine twilight shift. | Walks east (`walk0`/`walk1`) toward `x=8000`, fades into night foliage. | Crosses into Act VI (`shrine`). | Music crossfades to `shrine` music-box maj7. | *(Clean exit.)* |

---

### 6.2 Act VI Prom-posal Cutscene (`~4.5s`, Live `cs.t: 0.0 -> 4.2s + 0.3s settle`)

Triggered automatically once when `p.x >= SHRINE_FINALE_X` (`9160`), regardless of secret/letter count. Player can click or press `E`/`Space` to jump directly (`cs.t = 99`).

> **Engineering Choreography Note:** Companion spawns at `9360` and walks west at `28 px/s` toward `p.x + 34` (`9194` if triggered right at `9160`, ~`5.9s` walk). The modal opens at `4.2s` while he may still be mid-step (`~11px` east of final stop) unless `walkSpeed` is bumped to `~58 px/s` later so he lands squarely at `p.x + 34` before `cs.t = 2.9s` (`nervous_rub -> bouquet`). Both the live engine behavior and intended ideal pose hold are noted below.

| Time Window | Camera & Framing | Companion Action | Poppy Action | Lighting / Sky FX | Audio / Music | Caption / UI |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0.0-0.8s` | Smooth camera drift (`dt * 3.0`) toward Wishing Tree focal `targetCam = 9220 - 216`. Top/bottom `ink_deep` letterbox bars slide `0 -> 26px`. | Spawns at `x=9360`, walks west (`walk0`/`walk1`, flipped facing Poppy). | `vx = 0`, faces east (`1`). Settles cleanly to `y=192` if mid-jump (dust puff on land). Umbrella closes. Pose: `surprised` + `!` emote (`3`). | `14` warm `skyLanterns` spawn (`9080..9420`) rising beneath crescent moon. | `shrine` music-box maj7 (`0.92s`), gentle wind. | HUD fades hidden under letterbox bars. |
| `0.8-2.2s` | Centered two-shot beneath the Wishing Tree canopy (`9280`) amid fallen petals (`9120..9424`). | Continues steady walk west toward `p.x + 34`. | Watches him approach; petals drift down at `0.45x` slow-motion speed. | Nightflowers glow soft violet/cream; sky lanterns bob horizontally. | Soft music-box chord pulse. | Silence (let pixels carry the moment). |
| `2.2-2.9s` | Locked medium-wide shrine frame. | Stops (or nearly arrives); intended transition to `nervous_rub` (frame 6, scratching neck, subtle blush). | Shifts from `surprised` to **`blush`** + **heart emote (`0`)** (`4.0s` hold). | Moonlight reflects softly across distant Mirror Lake. | Ambient chimes ring out. | *(Subtle stillness before the bouquet.)* |
| `2.9-4.2s` | Held quiet two-shot, lanterns ascending past upper letterbox edge. | Switches to **`bouquet`** (frame 7, offering poppy/sakura/daisy cone w/ tiny tucked wax-sealed envelope). | Stays in `blush` expression with floating heart bob. | Drifting petals & ascending gold lantern halos. | Music-box resolves upward toward `C5/E5`. | *(Pause for breath.)* |
| `4.2-4.5s` | Modal backdrop fades softly over active shrine scene. | Holds bouquet beneath tree. | Portrait switches to live `96x96` `climaxPortrait` (`blush`). | Scene stays softly animated behind stationery modal. | Optional gentle paper rustle (no loud fanfare yet). | **`#finaleModal` opens at stage `"ask"`.** |

#### Edition Variants & Exact Interactive Reply Branches

**Shared Dynamic Echoes (`getClimaxPayload(mode, stats)`):**
- **`routeEcho`:**
  - If `highroad > waterside`: `"You took the high ledges and cracked bridges like you wanted every secret."`
  - Else if `waterside > 0`: `"You lingered down by the water and lilypads instead of rushing past."`
  - Else: `"I genuinely just like having you around."`
- **`promiseEcho` (`?mode=proposal` only, `[FUTURE HOOK]` once `stats.choices.promise` is populated):**
  - `"honest"` -> `"And yeah, I'll stay honest with you."`
  - `"laugh"` -> `"Promise to keep trying to make you laugh through the weird stuff."`
  - `"gentle"` -> `"I'll stay patient, even on the messy days."`

**Mode A: Prom-posal Edition (Default `index.html`)**
- **Eyebrow:** `WISHING TREE - PROM NIGHT` (uses `PERSONAL_CONFIG.promEventLine`)
- **Question:** `"Will you go to prom with me?"`
- **Lead:** `"Okay, cheesy part over: ${routeEcho} I really want to go with you."`
- **Extra line (under 12 letters):** `"X of 12 envelopes opened so far. Take your time."` (All 12: `"You opened all twelve notes before walking under the branches."`)
- **Sign:** `- R.` (placeholder from `PERSONAL_CONFIG.yourName`)

**Mode B: Proposal Edition (`index.html?mode=proposal`)**
- **Eyebrow:** `UNDER THE WISHING TREE`
- **Question:** `"Will you marry me?"`
- **Lead:** `"${routeEcho} ${promiseEcho}"`
- **Extra line:** Same letter count reassurance (`"Take your time."` / `"You opened all twelve notes..."`).
- **Sign:** `- R.`
- **Event Tag (`yes` state):** `POPPY - FOREVER NOTE`

**All 4 Interactive Reply Branches (`renderClimaxStage` in `game/engine.js`):**

| Button Label (on `"ask"`) | Availability | Stage & Portrait | On-Screen Copy | Audio / FX | Follow-Up Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`Yes!`** | Always | `"yes"` - `proposal_yes` (heart aura) | **Prom-posal:** Title `"Wait, actually yes?"` \| Body `"Locked in. Screenshot this ticket for Prom Night (May 2027). You grabbed X/12 notes and Y/6 stars."`<br>**Proposal:** Title `"Okay wow, yes."` \| Body `"Saved this for us (X/12 notes, Y/6 stars). Screenshot it if you want."`<br>+ Path summary chips (`buildPathSummary`) + **Secret Letter 13** box if `foundIds.size >= 12`! | `launchCelebration()` (confetti/petals + celebratory hop + `playFinale(complete)`). `stats.answer = "yes"` saved. | `Copy keepsake` (copies ticket summary to clipboard + toast `"Keepsake copied to clipboard"`), `Keep wandering`, `Walk again` (`resetWalk()`). |
| **`Tell me one more thing`** | Always | `"oneMore"` - `hug_letter` | Title `"Just one honest thing before you answer,"`<br>**Prom-posal Body:** `"Didn't want to put you on the spot with a loud poster in front of the hallway. Just wanted to ask properly with zero pressure."`<br>**Proposal Body:** `"Didn't want a crowd or a camera shoved in your face. Just wanted to ask somewhere quiet that's actually yours."`<br>Extra: `"And whenever you are ready: ${question}"` | Calm pause; zero guilt. | `Yes!`, `Back` (returns to `"ask"`). |
| **`Find the rest first`** | Only when `foundIds.size < 12` | Closes modal (`keepWandering = true`), fires `triggerGuidingWind()` | Guiding Wind ribbons pull Poppy back west toward the nearest unopened envelope. `finaleDismissed = true` so she can explore freely without re-triggering the cutscene automatically; clicking near `x=9260` reopens `#finaleModal` anytime. | `playWind()`, blowing sakura/wind trail. | Free gameplay. |
| **`Let us talk in person`** | Always | `"talk"` - `thoughtful` (`emote 0`, `3.0s`) | Title `"Whenever you are ready."`<br>**Prom-posal Body:** `"Totally fair, no pressure from a pixel game. Talk to me whenever you feel like it."`<br>**Proposal Body:** `"Totally fair. Let's talk in person whenever you're ready, zero pressure."`<br>Extra: `"Nothing disappears here. Take all the time you want."` | Quiet, respectful hold. `stats.answer = "talk"` saved. | `Keep wandering`, `Open question again`. |

---

### 6.3 Secret I: Firefly Parade (`5.6s`)
- **Trigger:** Ring 3 Bamboo wind-bells -> outrun Firefly Chase -> wake Giant Calico Cat -> press `E` once for `BONUS_CAT_NOTE` -> **press `E` a second time** beside the cat (`bonusCatRead && !secretsFound.has("firefly-parade")`).
- **Banner / Sub-banner:** `"SECRET I - FIREFLY PARADE"` / `"The Jade Pool remembers everyone who stays curious."` (Sub-banner stored in `cutscenes.js` metadata / Journal card.)

| Time Window | Camera & Backdrop | Visual Choreography | Music / SFX Cue | On-Screen Text |
| :--- | :--- | :--- | :--- | :--- |
| `0.0-0.7s` | Holds Bamboo/Cat sanctuary frame. Cool deep jade veil `rgba(18, 42, 48, 0.34)`. | `ink_deep` letterbox bars slide `0 -> 28px`. 38 golden fireflies scatter around center `(240, 112)` offset by `cos(ang * 2) * 60`. | `playSecretChime()` 6-note rising sine arpeggio (`G4, B4, D5, F#5, B5, D6`). | *(Bars rising.)* |
| `0.7-2.2s` | Locked medium frame over sleeping-turned-happy cat. | `grow = t / 2.2`: 38 fireflies spiral inward onto a parametric pulsing heart equation (`hx = 16 sin^3(ang)`), each with `5x5` glow halo + `2x2` bright gold core. | Chime resonance trails out softly over Bamboo silence. | Top center: **`SECRET I - FIREFLY PARADE`**<br>Bottom right: **`SPACE TO SKIP`** |
| `2.2-4.8s` | Full heart holds above Jade Pool. | Heart rotates gently as each particle orbits at staggered speed (`1.2 + (i % 4) * 0.25`). Cat smiles below (`happy_aside` frame). | Quiet bamboo ambience pauses underneath cutscene. | Title card holds cleanly. |
| `4.8-5.6s` | Clean drop back to world (`sc.done = true`). | Firefly heart completes orbit; letterbox clears instantly on exit. | Returns to `bamboo` music. | Post-cutscene Whisper (`4.2s`): **`"Secret cutscene saved in your Journal [J] for replay anytime."`** |

---

### 6.4 Secret II: Rainy Bench (`5.6s`)
- **Trigger:** Crouch calmly (`S` / `ArrowDown`) for **`1.55s`** inside the Act IV Willow Sanctuary Isle (`x: 5535..5730`) while `rainAlpha > 0.4`.
- **Banner / Sub-banner:** `"SECRET II - RAINY BENCH"` / `"No rush. Just quiet rain, warm tea, and good company."`

| Time Window | Camera & Backdrop | Visual Choreography | Music / SFX Cue | On-Screen Text |
| :--- | :--- | :--- | :--- | :--- |
| `0.0-0.7s` | Locked frame on Weeping Willow Isle (`5542`), wooden bench (`5606`), and crouching Poppy (umbrella folded down). | Warm golden cloudbreak veil fades in (`warmth = min(0.32, t * 0.08)`). Letterbox slides to `28px`. | `playSecretChime()` over gentle soft rain bed (`1150 Hz`). | *(Bars rising.)* |
| `0.7-3.4s` | Wide pond strip across `player.x - 160` to `+224`. | **24 glowing sakura lotus blooms** pop open sequentially every `0.14s` along the pond surface (`y = 204`), bobbing softly with gold centers and pink halos. | Chime shimmer over steady rain whisper. | Top center: **`SECRET II - RAINY BENCH`**<br>Bottom right: **`SPACE TO SKIP`** |
| `3.4-5.0s` | Holds warm golden-rain stillness. | Tiny **pixel teacup** (`cream` cup `5x4`, `gold_amber` tea line `3x1`) gleams right beside Poppy and the willow bench (`player.x + 16, player.y - 6`), paying off Letter 07's chai-shop awning. | Quiet warmth; no hurry cues. | Title holds. |
| `5.0-5.6s` | Returns cleanly to gameplay. | Warm glow clears; Poppy remains crouched beside bench if `S` is held. | `lotus` D minor 9 & rain bed resume. | Whisper (`4.2s`): **`"Secret cutscene saved in your Journal [J] for replay anytime."`** |

---

### 6.5 Secret III: Starlight Echo (`5.6s`)
- **Trigger:** Collect **all 4 Polaroid photo frames** (`p1..p4`, fires on closing the 4th Polaroid modal) **OR** collect **all 6 Memory Stars** (`ms-1..ms-6`, fires on touching the 6th star).
- **Banner / Sub-banner:** `"SECRET III - STARLIGHT ECHO"` / `"Every candid stop stayed bright behind you."`

| Time Window | Camera & Backdrop | Visual Choreography | Music / SFX Cue | On-Screen Text |
| :--- | :--- | :--- | :--- | :--- |
| `0.0-0.7s` | Deep twilight overlay `rgba(24, 20, 56, 0.42)` washes over current biome. | Letterbox bars close to `28px`. **4 floating Polaroid frames** (`24x28`, alternating `#8a6d9c` plum and `#d87d7d` rose prints with gold moon/sun corners) appear at `x = 92, 188, 284, 380`, bobbing gently on sine waves. | `playSecretChime()` 6-note arpeggio. | Top center (`0.6s+`): **`SECRET III - STARLIGHT ECHO`**<br>Bottom right: **`SPACE TO SKIP`** |
| `0.7-4.5s` | Centered memory gallery suspended in midnight sky. | **12 diagonal golden meteors** streak upper-right to lower-left (`vx = -140..-196`, `vy = 82..100`) starting every `0.35s` (`delay = i * 0.35`). | Shimmer decay into quiet night. | Title holds steady. |
| `4.5-5.6s` | Last meteor clears frame (`delay 3.85s`). | Polaroids float gently together through the twilight veil until `t = 5.6s`. | Current biome music resumes. | Whisper (`4.2s`): **`"Secret cutscene saved in your Journal [J] for replay anytime."`** |

---

### 6.6 Grand 100% Finale: `DAWN OF A HUNDRED LANTERNS` (`14.0s`, 5 Phases)

Unlocked **strictly at `32/32` (`100%`)** via `Watch 100% Dawn` button in the topbar or inside the Keepsakes Journal `[J]`. Completely decoupled from answering the Prom-posal or Proposal.

- **Banner:** `100% - DAWN OF A HUNDRED LANTERNS`
- **Sub-banner:** `Every letter, star, lantern, and photo found.`
- **Audio Timeline (`playGrand100Fanfare()` in `game/audio.js`):**
  - `0.00-0.84s`: Ascending C major chord swell (`C4, E4, G4, C5, E5, G5, C6`, `triangle -> sine`, `0.95s` hold).
  - `2.80-3.76s`: Rising sparkle arpeggio (`C5, D5, E5, G5, B5, C6, E6`, `sine`, `0.65s` hold).
  - `8.80-9.12s`: Full warm climax chime burst (`C5, E5, G5, C6, E6`, `triangle`, `1.35s` hold).

| Phase & Time | Camera & Sky Wash | Visual Choreography (Exact Code Counts & Poses) | Audio Cue (`playGrand100Fanfare`) | On-Screen Text |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1: Sky Lanterns**<br>`0.0-2.8s` | Camera glides smoothly (`dt * 2.5`) to Wishing Tree focal `9220 - 240`. Midnight slowly warms with **Rose Dawn** overlay (`rgba(219, 128, 162, 0..0.28)` over `4.2s`). | **96 rising sky lanterns** (every 5th lantern larger `6x8` amber core; others `4x6`) lift upward across the full `480px` width, swaying gently on sine curves and looping back from the bottom. Companion (`idle`, flipped) stands across from Poppy (`idle`). | `0.00s` deep ascending C major fanfare swell (`triangle` roots -> `sine` highs). | `0.6s+`: **`100% - DAWN OF A HUNDRED LANTERNS`** (top center), **`SPACE TO SKIP`** (bottom right). |
| **Phase 2: Gathering Friends**<br>`2.8-5.4s` | Rose Dawn settles at full warmth by `4.2s`. Wishing Tree framed symmetrically. | **7 pixel birds** in a V-formation (`#fad672` gold, `#f8bcc8` sakura, `#c9ebf2` sky) glide west-to-east across `y=66..93` flapping wings. Below the tree: **Giant Calico Cat** (`happy_aside`, frame 3 at `x=128, y=148`) and **2 hopping bunnies** (`x=178`, `x=286`, `y=173`) gather silently beside Poppy and Companion. | `2.80s` rising sparkle arpeggio (`C5 -> E6`) marks the birds cresting dawn. | Title card holds; creatures gather below tree. |
| **Phase 3: Meteor Heart**<br>`5.4-8.8s` | At `6.0s`, **Golden Sunrise** veil begins warming (`rgba(250, 214, 114, 0..0.24)` over `5.0s`). | **20 golden dawn meteors** streak diagonally (`delay = 5.4 + i * 0.22`). Above the Wishing Tree (`hCx = 250, hCy = 86`), a **42-dot pulsing heart constellation** (alternating `gold_glow` and `sakura`) fades in (`1.4s`) and breathes (`1 + sin(t*5)*0.08`). Companion switches `idle -> nervous_rub` (`6.0-8.4s`) then **`bouquet`** (`8.4s+`). | Arpeggio glow settles beneath meteor streaks; quiet build before `8.8s`. | Heart pulses cleanly over gathered cast. |
| **Phase 4: Shockwave & Petals**<br>`8.8-11.4s` | Full Rose-Gold Sunrise wash peaks at `11.0s`. | **Golden shockwave ring** expands rapidly (`r = 12 -> 197px` over `1.8s`, centered at `(240, 166)`). **64-particle petal blizzard** (`sakura`, `gold_glow`, `cream`) sweeps right-to-left diagonally. Poppy leaps into **`celebrate`** (`[7, 5]`); Companion holds out **`bouquet`** (`frame 7`). | `8.80s` triumphant 5-note high chord (`C5, E5, G5, C6, E6`, `1.35s` hold). | Peak sunrise frame. |
| **Phase 5: Quiet Hold**<br>`11.4-14.0s` | Golden sunrise holds warmly over lanterns, heart constellation, fluttering petals, cat, bunnies, Poppy, and Companion. | Everything keeps gently moving through the final `2.6s` breathing room before exiting cleanly back to free-roam shrine. | Natural chord decay into warm silence. | Bottom center: **`THANK YOU FOR PLAYING`** (in `sakura`). On close: Whisper **`"100% Complete - Dawn of a Hundred Lanterns saved in your Journal [J]."`** |

---

## 7. Personalization Swap Guide (For Aman)

When you are ready to replace the sample story (`isSampleStory: true`) with your real story, edit **only** `game/story_pack.js`, drop 4 cropped PNGs into `assets/photos/`, and leave `engine.js`, `level.js`, and `cutscenes.js` untouched (zero code risk).

> **Photo Prep Tip:** Keep Polaroids at `240x160` (`3:2` horizontal) with soft palette dithering (or subtle warm filter) so they match the 16-bit frame aesthetic (`photo_placeholder.png`).

| File / Constant | Current Sample Value | What to Replace With | Verification / Length Rule |
| :--- | :--- | :--- | :--- |
| `PERSONAL_CONFIG.isSampleStory` | `true` | `false` | Marks the build as your real personalized gift. |
| `PERSONAL_CONFIG.herNickname` | `"Poppy"` | Her real name or nickname | Appears in climax `eventTag`. Also update `<title>` / brand header in `index.html` if renaming the valley. |
| `PERSONAL_CONFIG.yourName` | `"R."` | `"Aman"` (or your nickname) | Prefixed automatically with `- ` on the climax signature. |
| `PERSONAL_CONFIG.chapterDate` | `"May 2027"` | Real event month/year (e.g. `"April 2026"`) | Shown inside the `yes` ticket copy and keepsake chip. |
| `PERSONAL_CONFIG.promEventLine` | `"Prom Night"` | Event title (e.g. `"Spring Formal"`, `"Prom 2026"`) | Ignored when URL has `?mode=proposal`. |
| `LETTERS[0]` (`01. SUGAR POWDER LOGIC`) | GAEE induction competition evening, sugar powder vs sugar cubes | Your exact real origin story (already customized to GAEE evening!) | 3-5 paragraphs, ~130-180 words. Keep a quick hint about `G` Guiding Wind or mud/water. |
| `LETTERS[1]` (`02. HALF A SECOND`) | Canteen samosas, folded paper plate, green chutney | First funny hangout / snack / confident recommendation | Keep `task.type: "poppies"` untouched; swap text only. |
| `LETTERS[2]` (`03. ONE EARPHONE EACH`) | Missed shuttle, wired earphones, street dogs | Favorite commute, playlist, or aimless walk | Keep `task.type: "bunny"`. |
| `LETTERS[3]` (`04. BEFORE YOU LAUGH`) | Shoulder-lift tell, forgotten glasses | 2 harmless, endearing quirks she does without realizing | Keep it affectionate, never teasing harshly. |
| `LETTERS[4]` (`05. EXAM WEEK MESS`) | Friday 11 PM quiz crash, vending coffee, soggy biscuits | One real rough week where you sat beside her without lecturing | Keep `task.type: "bells"`. |
| `LETTERS[5]` (`06. STOP APOLOGIZING`) | `"sorry for bothering you"`, 4-min voice notes | One way she shrinks herself that you wish she would stop doing | Keep `task.type: "chase"`. |
| `LETTERS[6]` (`07. THE RAIN WALK`) | Blue chai-shop awning, soaked cuffs, wobbling steel bench | The moment it quietly clicked that you genuinely wanted this | Keep `c-rain` whisper in `game/level.js` synced if you change `"chai shop"`! |
| `LETTERS[7]` (`08. NOT AWKWARD`) | Dusty terrace railing at 5:40 PM, traffic lights | One real quiet moment that felt completely comfortable | Keep `dynamicNote` aligned if you ever wire `memoryVibe`. |
| `LETTERS[8]` (`09. IF WE DISAGREE`) | Straight talk over sulking; team over winning | Your actual honest conflict promise (plain, realistic, zero drama) | Keep grounded; no `"forever"` promises. |
| `LETTERS[9]` (`10. ALMOST DELETED THIS`) | 1:17 AM backspaced draft, first chat thumb reflex | Real vulnerable truth you usually joke past | Pick an exact real timestamp if you have one. |
| `LETTERS[10]` (`11. YOU KNOW ME TOO WELL`) | Pacing circles, stealing half dessert, arriving early | 3 real quirks she knows cold about you + callback to Letter 01 | Great place to close the Letter 01 running joke. |
| `LETTERS[11]` (`12. RIGHT UNDER THE TREE`) | Building a 16-bit valley vs crowded hallway poster | Honest wrap-up why you asked quietly here | Swap `"crowded hallway"` if running `?mode=proposal`. |
| `MEMORY_STARS[0..5]` | 6 short one-liners referencing Letters 01, 02, 03, 07, 04, 11 | 6 punchy inside-joke one-liners (< 65 chars each) | Must stay readable on one whisper bar line. |
| `BONUS_CAT_NOTE` | `"bonus iced coffee"` & stubborn streak | Her favorite real drink/snack/window seat | Keep the hint to press `E` near the cat again! |
| `SECRET_LETTER_13` | `"questionable canteen snack run"` | Callback promise to your Letter 02 food joke | Unlocked only when `foundIds.size === 12`. |
| `SIDEQUEST_PICKUPS[0..8].noteLine` (`game/sidequests.js`) | 9 one-line handwritten `"R.'s Trail Notes"` whispers | 9 quick personal inside jokes or real trail notes (< 85 chars each) | Pops live in `#whisperBar` + overhead Zelda item hold when picked up! |
| `assets/world/photo_1.png .. photo_4.png` (optional) | Pixel-art couple poses in Night Market Photo Booth | Drop up to 4 real `240x160` photos to blend into the Curtain Photo Booth & Polaroid slots | Falls back automatically to handcrafted 16-bit Poppy & R. couple poses if omitted. |
| `POLAROID_PICKUPS[0]` (`p1`) | `photo_placeholder.png` | `assets/photos/photo_01.png` (240x160) | Also wire `POLAROID_PICKUPS[i].imgSrc` or load path in `engine.js` `openPolaroid()` line 730 (currently hardcoded to placeholder until real photos are ready). |
| `POLAROID_PICKUPS[1]` (`p2`) | `photo_placeholder.png` | `assets/photos/photo_02.png` (240x160) | Candid outdoor / breezy walk photo matches Act II ridge. |
| `POLAROID_PICKUPS[2]` (`p3`) | `photo_placeholder.png` | `assets/photos/photo_03.png` (240x160) | Evening, coffee, or rainy sunset photo matches Act IV pond. |
| `POLAROID_PICKUPS[3]` (`p4`) | `photo_placeholder.png` | `assets/photos/photo_04.png` (240x160) | Favorite recent photo together right before the Wishing Tree. |
| `COMPANION_CAMEOS[3].whisper` | `"Still raining like that evening by the chai shop..."` | Match your real Letter 07 spot (`game/level.js` line 296) | Keeps the rain cameo and Letter 07 aligned. |

### Pre-Send Final Checklist (Before Sending the Link)

1. Confirm `isSampleStory: false`, real `yourName`, real `herNickname`, and right URL mode (`/` for Prom-posal vs `/?mode=proposal` for Proposal).
2. Read all 12 letters out loud once. If a line sounds like something you would never actually text or say in person, cut it down to how you really talk.
3. Verify `assets/photos/photo_01..04.png` are wired cleanly in `openPolaroid()` (line 730 of `game/engine.js`, keeping the `onerror` fallback to `photo_placeholder.png`).
4. Do a quick ASCII check on `story_pack.js` (zero Unicode em/en dashes, zero typos in inside-joke names or dates).
5. Test one full play-through across **mud -> water rinse -> waterfall mist -> rain umbrella -> Giant Cat `E` x2 -> Wishing Tree `"Find the rest first"` -> `Copy keepsake`**, making sure her progress saves cleanly in `localStorage`.
