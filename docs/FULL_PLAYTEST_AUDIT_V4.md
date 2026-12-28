# Full Playtest Audit V4 - Her Garden 2D

Date: 2026-12-23
Target Commit Audited: `28175f1` (`?v=20261223o`) -> Fixed in `?v=20261223p`
Repo: `E:\creative-code-reels\her-garden-2d`

## Audit Methodology & Transparency Note
- **OpenCode Status:** OpenCode CLI (`v2.6.1`) lists 10 free models (`big-pickle`, `deepseek-v4.1-flash-free`, `flint-v1.1-free`, `hy4-flash-free`, `iceman-free`, `mimo-v2.6-flash-free`, `muse-ember-1.1-free`, `nemotron-3.5-lightning-free`, `nemotron-3.5-super-vl-free`, `subq-savant-1.4-free`) with no external paid provider configured in `opencode.json`. All 10/10 hit the account-wide `"Free usage limit reached"` cap when invoked, so zero OpenCode review outputs were produced.
- **Independent Full-Codebase Audits Completed:**
  1. Engine, Audio, UI, Story & Save/Load Auditor (`46b36bfd`)
  2. World, Props & Indoor Layout Auditor (`7b18f02e`) - exact opaque PNG bounding boxes verified
  3. Co-op & Boss QA Auditor (`a195d193`) - exact sprite frame bboxes verified
  4. Animation & Pacing Architect (`3f21ab2c`) - top 12 animations and 6 pacing refinements
- **Live Browser Verification:** Laptop battery was unplugged (`ac_online: false`), so live Playwright runs were offloaded to Google Colab Pro.

## CRITICAL Defects (11)
1. **Toy modal dismissed incorrectly on `E`/click (`engine.js:2409-2420`):** Pressing `E` or clicking the canvas while `toyModal` is open fell through to `closeFinale(true)`, permanently setting `finaleDismissed = true` while leaving `toyModal` open. **Fix:** Explicit `toyModal` close branch before any `finaleModal` check.
2. **Touch `pointerleave` cancels held keyboard keys (`engine.js:3821-3830, 3855-3858`):** `releaseTouchPointer` dispatched `keyup` even when no touch pointer was tracked in `activeTouchCodes`. **Fix:** Guard `if (!ptrSet || !ptrSet.has(pointerId)) return;`.
3. **First-gesture Gramophone/Vinyl riff dropped (`audio.js:250-252, 563-598`):** `ctx.resume()` ran asynchronously, so `ctx.state !== "running"` silently dropped the first 5-note switch riff. **Fix:** Queue a one-shot callback in `unlock()` to fire as soon as `ctx.resume()` resolves.
4. **Notes 07 & 11 permanent cameo softlock (`engine.js:5685-5719, 5874-5880, 8404` & `level.js:351-352`):** Cameos `c-rain` (`umbrella_charm`) and `c-ruins` (`wishing_ribbon`) marked `c.done = true` even when ungifted; Secret II suppressed `c-rain` even without `umbrella_charm`; `exclusiveHeroScene` hid cameos forever when `dogBoss.defeated` was true. **Fix:** Never finalize `c.done` while a required charm is unowned; gate `c-rain` suppression on `umbrella_charm` ownership; scope `dogBoss?.defeated` inside `exclusiveHeroScene` to `player.x > 13200`.
5. **Wishing Tree trigger inside Barkus arena (`level.js:298` & `engine.js:5990`):** `SHRINE_FINALE_X = 13680` sat inside `DOG_ARENA` (`13410..13750`) and lacked a `dogBoss?.defeated` check, risking mid-fight proposal triggers. **Fix:** Move `SHRINE_FINALE_X` to `13840` under the Wishing Tree trunk, require `runtime.dogBoss?.defeated`, and align `POINT_COMMENTS` (`minigames.js:35`) to `13868`.
6. **Thorns inside boss walk-out and coop/lake exit (`level.js:179-180`):** Thorns at `12160` and `12724` blocked the Shy Lantern walk-out, Barn Coop east exit, R.'s jog path (`12654..12800`), and Mirror Lake approach. **Fix:** Delete both thorn entries.
7. **Forever Pier string lanterns drag on the floor (`sidequests.js:238`):** `y0/y1 = 172` plus sag dropped lanterns to `y = 193..198` below `groundY = 192`. **Fix:** Raise `y0`/`y1` to `134`.
8. **`tea.heroX` separation trapped inside Mirror Lake draw (`coop_moments.js:1106-1108`):** State mutation ran inside render under the wrong region cull, so Tea-Tray idle spacing never worked. **Fix:** Move into `stepCoopMoments` right after the `tea` block.
9. **Forever Pier 344px R. disappear dead zone (`coop_moments.js:226, 360, 365, 853` & `engine.js:8112`):** `dogBoss` hid R. past `13675`, while pier `handHold` drew at `>= 14020`, interacted at `>= 13680`, and reset `heroX` to `14116` every idle frame. **Fix:** Keep `dogBoss` resting R. visible until `14020`, unify `inPier` at `14020..14360` (active bounds `13960..14348`), and preserve `hh.heroX` cleanly once placed.
10. **Held chicken frozen forever on mishap (`chicken_coop.js:177, 329-330`):** `scatterFlockEvenly` omitted `"held_poppy"`, stranding a bird ungrabbable after losing; `finishRound` win also left any carried bird un-released. **Fix:** Include `"held_poppy"` in `scatterFlockEvenly` and release held birds cleanly on win.
11. **Duplicate R. between Ruins, Barn & Mirror Lake (`chicken_coop.js:551, 555, 820`, `level.js:352` & `engine.js:8129`):** Leaving the barn while `phase === "idle"` kept `coop.active = true` forever, suppressing `c-ruins` and drawing both Barn R. and Mirror Lake R. past `12755`. **Fix:** Reset `coop.active = false` when leaving yard in `"idle"`, move `c-ruins` west (`triggerX: 12240, x: 12332`), and guard `hideLanternWaitHero` to active non-idle coop ownership.

## HIGH Defects (28+)
- **Barkus Dogfight (`dog_boss.js`):**
  - Taunt cancelled itself after `0.42s` because patrol lacked `&& dog.tauntTimer <= 0`.
  - Barkus snapped 180 degrees mid-stun/charge/leap/howl/roar, blocking flank shots.
  - Ambush `sweep` froze R. mid-frame for `2.35s` because early `return` skipped `heroMoveT`.
  - `letter12Scene` dropped permanently if `modalOpen` at healing completion (added `letter12Handed` retry in `"resting"`).
  - `resetDogBossRound` left stale `howlSent`, timers, VFX, and `heroX`.
  - Leaving arena left HUD/prompts/bubbles visible; fixed distance gates and arena exit pause/reset.
  - Golden drift (`13690`) overlapped ambush landing (`13712`), shifted west to `13646`; stale `heroMoveStartX` typo `10536 -> 13536`.
  - `shrine_arch` (`level.js:239`) shifted `13448 -> 13392`.
- **Letter 12 Seal Lock (`cutscenes.js:56-66`):** Entering shrine early let Barkus hand over Letter 12 then blocked opening it with `"Sealed: Stars X/3 or Letters Y/8"`. **Fix:** `dogBoss?.defeated` unlocks `stars_or_letters`.
- **Audio (`audio.js`):** `lotus.rainBed = 0.58` leaked outside Lotus/indoors/title/reset (`resetMood()` + ducking); `lotus.octaveShift: 0.5` caused jarring octave folding (`-> 1`); chord 0 repeated twice (`chordIdx = 1`, `padTimer = 4.1`); lowered `reverbReturn` (`0.48 -> 0.36`), `masterGain` (`0.92 -> 0.78`), true ceiling compressor (`-2dB`, ratio `20`); indoor Vinyl `gramoBanner` rendered & ticked indoors.
- **Passive Boss (`passive_boss.js`):** Eliminated frame-1 teleport (`heroStartX`), fixed mid-screen pop-out at `virtualW = 640` (`camX + virtualW + 48`), added arrival + `0.55s` `stepCd` anti-skip guard.
- **Chicken Coop (`chicken_coop.js`):** Reset `poppyScore = 0` on mishap/rematch, cancel/reset if leaving barn mid-play (`> 120px`), avoid `12800 -> 12594` rematch teleport, clean yard spacing (`barnX: 12344, keeperX: 12424, poppyCoopX: 12462, leftPlayX: 12500, hayBales: 12510/12558/12590, rightPlayX: 12628, heroCoopX: 12668`, deleted `petals` at `12396`).
- **Co-op Moments & World Spacing (`coop_moments.js`, `level.js`, `sidequests.js`, `wardrobe.js`, `world_fun.js`):** Abandon resets on Bridge/Tea walk-west, Tea-Tray `virtualW` exit, Bridge `!br.exited` guard, smooth lerps on Tea/Lantern/Bridge starts, Mirror Lake `MUSHROOM 12804` deleted (`nightflower 12764`, `cn-4 12776`, `l-shrine-1 12900`), `STATIC_PLATFORM 10380 -> 10296`, `ep-2 10680 -> 10716`, `petals 10688 -> 10762`, `windmill 3404 -> 3364` & `BRIDGE_RUN.waitHeroX 3402 -> 3418`, `wr-2 11912 -> 11944, y=114`, `ruin_arch 11960 -> 12078`, `MUSHROOM 11856 -> 11792`, `pb-arch2 y=114 -> 123`, Forever Pier pileup resolved (`wm-pier 14242`, `BUNNY 14012`, `pb-pier 14144, 169`, `wr-3 y=184`, `gm-pier 14086`, `hh.heroX 14212`, `kr-pier baseY=90`).
- **Indoor Shop (`indoor.js`):** Raised/repositioned pendant lamps (`lx=98` / `311`, shorter cords), shifted calico cat clear of fireplace (`350`, floor-aligned, station/anchor `370`), clamped player right bound at `364` before fireplace, extended corkboard `+8px` with `memCountText y=117`, removed redundant vinyl platter rects (`338-341`), panned room toward `room.x` when `virtualW < 480`.
- **Engine, Cutscenes & Mobile UI (`engine.js`, `cutscenes.js`, `game.css`, `index.html`):** Fixed `rainy-bench` `NaN` rain streak `vy`, scaled `grand-100` cast offsets to `virtualW / 480`, centralized `inBlockingScene` input guard (`Shift`, `S`, `F`, `U`, `G`, `Q`, `E`, `J`, `Escape`, canvas click), allowed `M`/`C` on title overlay, guarded `event.repeat` on opening, allowed `Enter` to skip cutscenes, ticked `tickVfx(dt)` before cutscene early returns, fixed `!p.modalOpen -> !runtime.modalOpen` typos, persisted `bell.rung` / `stats.choices` / `finaleShown` / `finaleDismissed`, wrapped `localStorage.removeItem` in `try/catch`, full `resetWalk()` cleanup, fixed `SPACE` pill guards (`sy > 44`), guarded `damageFromHazard` against cutscenes and deferred `resetDogBossRound` past `deathSeq`, lifted mobile `.opening-bar` (`bottom: 92px`), hid `.touch-controls` during blocking cutscenes, added `.polaroid-frame` scroll cap and `100dvh`, loaded `Plus Jakarta Sans` + `viewport-fit=cover`, and bumped cache buster to `?v=20261223p`.

## MEDIUM/LOW Polish Applied
- Moved `floatingLanterns` draw loop outside `ltCenter` cull so lanterns remain visible across east Mirror Lake.
- Corrected R.'s cheek band-aid placement on hurt/kneeling/resting frames, Tea-Tray sweat drop & droplet height, Barkus broom angles (`thrust: -1.48`, `winded: -1.38`), guard-break push sign, and `player.y` dodge checks.
- Floored shrinking finale button font at `10px` (`padding: 3px 8px`) for phone legibility.
- Updated outdated `"Acts I-VI"`, `"6-biome"`, and `"Note 11"` comments and replaced `"seamlessly"` in `spyglass.js`.
