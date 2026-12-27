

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


---

## 8-Biome Working Physical Intricacies (`game/valley_mechanics.js`)

### Purpose & Zero-Padding Design
`valley_mechanics.js` adds living mechanical and physical details across all 8 valley biomes without adding any mandatory chores or slowing down casual playthrough time (which stays around 15 to 22 minutes):
- **Act I (Meadow):** Brook Sluice Hand-Wheel (`x=398`) lowers Brook 1 water level and exposes a dry mossy shortcut stone (`x=528`); spring-loaded Mailbox Flag (`x=134`) pivots up when carrying trail notes, and a copper weathervane tracks live wind.
- **Act II (Cliffside):** Aqueduct Waterwheel (`x=1946`) spins with live wind; toggling `WINDMILL_CRANK` (`x=2196`) vents a rising wind-thermal column (`x=2206..2248`) straight up to the Letter 03 ledge (`y=122`); moving rafts dip smoothly under Poppy's landing weight (`raftDip`).
- **Act III (Orchard):** Wooden Screw Cider Press (`x=4892`) fills a glass carboy and grants a 35s walk-speed boost; Wishing Well Bucket (`x=4236`) hauls up cool water to rinse mud (`dirt = 0`) off both Poppy and R. even after all 3 wishes are used.
- **Act IV (Bamboo):** Bamboo *Shishi-odoshi* tipping water fountain (`x=6656`) fills from a spring trickle, tips under torque, clacks against wet stone, and makes the sleeping Giant Calico Cat twitch an ear; suspended Bamboo Wind-Chimes (`x=5552, 5888, 6948`) swing in the wind and ring when Poppy dashes past.
- **Act V (Lotus Pond):** Rainwater Bamboo Gutter Spout (`x=7984`) pours Act V rain into the pond with live surface ripples.
- **Act VI (Glasshouse):** Brass Conservatory Roof-Vent Wheel (`x=9618`) opens roof louvers and vents a warm golden firefly thermal (`x=9670..9714`) lifting Poppy up to `wr-1` (`y=122`).
- **Act VII (Twilight Ruins):** Ruin Moat Lever (`x=11846`) and lit `ECHO_PEDESTALS` raise 3 counterweighted stepping pillars (`x=11912, 11992, 12052`) from `y=248` to walkable `y=196`.
- **Act VIII (Forever Pier):** Real-Time Pier Harbour Clock Post (`x=16448`) synced to `new Date()` local time, warm Pier Brazier (`x=16404`), Night Market painted lantern post (`x=16358`), and shimmering sky-lantern water reflections (`16340..16796`).

### Exact Formulas
- **Harbour Clock Angles:** `hourAngle = (((hours24 % 12) + minutes / 60) / 12) * 2*PI - PI/2`
- **Ruin Moat Pillar Elevation:** `topY = 248 - heightProg * 52` (rises from `248` submerged to `196` walkable)
- **Mailbox Flag Damped Spring:** `flagAccel = (targetFlagAngle - mailboxFlagAngle) * 42 - mailboxFlagVel * 7.5`

### Say out loud (Q&A Script)
> "Every biome now has real working mechanics, like the meadow sluice wheel, orchard cider press, bamboo tipping fountain, glasshouse roof vent, rising ruin moat pillars, and a live system-time clock on Forever Pier. None of them block your path; they either react naturally as you pass or give you a quick shortcut."
