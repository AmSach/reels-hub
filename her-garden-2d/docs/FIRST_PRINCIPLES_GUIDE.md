

---

## REQ-153 Addendum: 8-Key Physical Console Standard & Full Audit (`?v=20261226z`)

### 8-Key Physical Console Pinout
Every screen, minigame, chapter, modal, and tool in `her-garden-2d` is 100% playable using only these 8 physical switches (matching the 8-button handheld touch deck 1:1):

| Physical Switch | Keyboard Code | Handheld Label | Function |
| :--- | :--- | :--- | :--- |
| Up | `KeyW` | D-Pad Up | Jump / Climb / Advance |
| Left | `KeyA` | D-Pad Left | Move Left |
| Down | `KeyS` | D-Pad Down | Crouch / Dive / Ivy |
| Right | `KeyD` | D-Pad Right | Move Right |
| Action A | `KeyE` | `A` (ACT) | Interact / Talk / Throw Stone / Confirm |
| Action B | `ShiftLeft` | `B` (DASH/BACK) | Dash / Cancel / Exit any modal, stall, or chapter |
| Left Bumper | `KeyQ` | `L` (TOOL) | Broom Pin / Switch Stone / Umbrella (`S + Q` toggles Journal) |
| Right Bumper | `KeyF` | `R` (THROW/WIND) | Snowball / Guiding Wind (`S + F` cycles Time of Day) |


---

## REQ-154 Addendum: 3rd IOU Running Joke, Quiet-Stretch Banter, Biome Ambience & Cleanup (`?v=20261226aa`)
- **State-Reactive IOUs:** `createMarketChapter(..., iouCount)` reads whether `pond_charm` ("3rd IOU Slip (Lotus Pebble)") was won in Stone Duel and updates R.'s Night Market banter between 2 IOUs and 3 IOUs.
- **Walk-and-Talk Banter:** Added 3 non-blocking walk-and-talk banter + firefly spark moments (`wb-orchard` at `x=5040`, `wb-glasshouse` at `x=9460`, `wb-ruins` at `x=11760`) plus a Twilight Ruins lantern festoon (`11715..11805`).
- **Per-Biome Ambience:** `GardenAudio.tickAmbience` morphs breeze filter frequency/Q and triggers gentle stereo-panned biome details (meadow finches, cliffside wind, orchard leaves, bamboo wind-chime, lotus raindrop/frog, market murmur, ruins shimmer, shrine bell).
- **Dead-Code Cleanup:** Removed `ambience.js`, `story.js`, `game/chicken_coop.js`, `assets/world/chicken_sheet.png`, and 4 unreferenced `assets/phase0/` mockup PNGs (`UNREFERENCED_ASSETS=0`).


---

## REQ-155 Addendum: Personal Letters & Guide Parser Fix (`?v=20261226ab`)
- **Personal Letters (`story_pack.js`):** Replaced generic slots with the user's real stories: `05. ZERO SURVIVAL INSTINCT` (health/worry), `08. WITHOUT THE PUNCHLINE` (guarded past & real trust), `09. ZERO FILTER` (unfiltered dirty talk & zero judgment), `10. ALMOST DELETED THIS` (rewrote P4), and `11. THE FAKE BREAKUP` (simulated love/breakup debate that led to building this console gift).
- **Naturalized Notes:** Rewrote `SECRET_LETTER_13`, `BONUS_CAT_NOTE`, and the remaining editable slots (`02, 03, 04, 06, 07`) in plain human English.
- **Guide Parser Fix:** Replaced the regex letter parser in `generate_editor_guide.py` with direct `node --input-type=module` JSON export so letters never mangle or leak JS keys.


---

## REQ-157 Addendum: OpenCode Iterative Human Dialogue Loop & Rule 29 (`?v=20261226ad`)
- **Rule 29 (`No_Silent_Lower_Quality_Fallbacks_Rule.md`):** Added and synced across all global agent configs via `sync_global_rules.py`.
- **OpenCode Audit Loop:** Ran `opencode run --archived -m opencode/big-pickle` on `STORY_AND_DIALOGUE_EDITOR_GUIDE.md` (letters improved from `6/10` to `8/10 VERDICT: HUMAN`, plus `9` final surgical fixes applied afterward).


---

## REQ-158 Addendum: 5 AM Fake-Breakup & "Home / Shade" Letters (`?v=20261226ae`)
- **Letter 11 (`11. 5:24 AM TO 6:34 AM`):** Woven from the real 5:24 AM - 6:34 AM fake-breakup chat (`Feviquick on broken glass`, `sent to 6 others`, oxygen-tank / entire-sky, crashing planes, `u win`, and taking the leap -> building this console gift).
- **Letter 12 (`12. RIGHT UNDER THE TREE`):** Loving present-tense version of the 5:49 AM `"You are my home / You are my shade"` line right before the Wishing Tree.
- **Names & Hygiene:** Kept `Poppy` & `R.` untouched, removed `"simulated"` everywhere, and verified `opencode` `8/10 VERDICT: HUMAN`.


---

## REQ-177 Addendum: Starlight Clocktower Working Mechanisms & System-Time Sync (`?v=20261227q`)
- **Live System-Time Clock (`getSystemClockParts()`):** Reads `new Date()` every frame and converts hours, minutes, and seconds into exact angles (`theta = -pi/2 + 2*pi * t / T`), driving the Hour, Minute, and Second hands plus the lower-dial `HH:MM:SS` chronometer plaque and 1-second escapement ticks.
- **Coupled Gear Train & Brake Lever:** Background horology gears mesh via inverse radius ratios (`omega_2 = -omega_1 * (r_1 / r_2)`). Pulling the Floor 2 brass brake lever (`[E]`) clamps the caliper shoes and scales `mechSpeedScale` to `0.42x`, visibly slowing the gear train, copper drive chains, pendulum, and Floor 3 sweeping brass catwalk truss.
- **Rideable Pendulum Bob & Counterweights:** `computePendulumBob(pendulumAngle)` drives both the rendered brass cap and Poppy's standing collision, while Floor 1/2 stone counterweights rise as ropes unroll.
- **Floor 4 Storm-Shutter Winch & Damped Lanterns:** Closing the middle belfry iron louvers (`[E]`) cuts `shutterWindFactor` to `0.48x` (halving wind push) and dims wind streaks; summit lanterns and banners follow damped pendulum physics (`theta'' = -k*theta - c*theta' + F_wind`) and kick outward on the summit bell shockwave.
