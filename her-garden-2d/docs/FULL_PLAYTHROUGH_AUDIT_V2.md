# Full-Playthrough Stringent Audit V2 - Her Garden 2D

Date: 2026-12-22
Scope: Full walk from Opening (`x=0`) through Act I-VIII (`x=14400`), Tea Shop, Spyglass, Stone Skipping, Ring Race, Courtyard Guard Hound + R. patch-up, Act VII Shy Storm Lantern, Wishing Tree finale + `Elevator hold music` warm-up, Forever Pier, mobile `390x844`, and Restart.

## 1. Who Actually Audited & Replied (Honest Status)

| Agent / Model | Status | What Actually Happened |
| :--- | :--- | :--- |
| `Lead Story Scriptwriter` (subagent) | Replied (idle) | Completed story script bible pass earlier. |
| `Creative Game Director` (subagent) | Replied (idle) | Completed creative world ideas doc earlier. |
| `Strict Source Code QA Auditor` (subagent) | Replied (idle) | Completed full line-by-line source QA audit with exact `file:line` bugs. |
| `Live Hands-On Game Tester` (browser subagent, run 1) | Errored (`429`) | Hit `RESOURCE_EXHAUSTED (code 429)` quota error initially; waited ~20 min and retried same default model in run 2. |
| `Live Hands-On Game Tester V2` (browser subagent, run 2) | Completed (`0` errors) | Played all 9 stops live on Vercel (`50/50` HTTP requests OK, zero console/page errors). Confirmed Spyglass seam gone + memories clear, Nisha clear of `RING RACE`, `Elevator hold music` neutral cream right button, Finale unread-note -> Escape -> walk right with zero soft-lock, Fierce Guard Hound `X/7 LEFT`, Shy Storm Lantern outlined pixel sprite, Forever Pier grown tree clear of bench & gramophone (`final_step_119.png`). Caught 3 tiny polish items (`E PATCH UP R.` behind bubble, opening bar before first line, Tea Shop toast overlapping wall sign), all fixed afterward. |
| `Qwen/Qwen3.5-9B` on Colab T4 (`vlmaud`) | Completed (`269s`) | Actually drove live Chromium through all 9 chapters (`Opening`, `Acts I-VIII`, Guard Hound snowballs, rain umbrella, Spyglass, Tea Shop, `Elevator hold music`, `No` shrink). Caught real runtime crash `Cannot read properties of undefined (reading 'life')`, `Keep this letter / Fold back` opening confusion, Guard Hound `3/7` wording ambiguity, and Lotus Pond `[E]` hint wording. Session terminated cleanly afterward. |
| OpenCode panel (10 free models) | Partial / unusable | 5 hit free usage limits (`big-pickle`, `deepseek-v4.1-flash-free`, `hy4-flash-free`, `muse-ember-1.1-free`, `nemotron-3.5-super-vl-free`), 2 timed out (`iceman-free`, `mimo-v2.6-flash-free`), 3 replied (`flint-v1.1-free`, `nemotron-3.5-lightning-free`, `subq-savant-1.4-free`) but Windows `cmd.exe` truncated the multi-line prompt so they invented nonexistent elements (discarded). |
| Colab `v31pw`, `v32play`, `v32_tail` Playwright sweeps | Passed (`errors: []`) | Captured 25+ live PNGs inspected visually, catching clipped `E PATCH UP R.`, spyglass seam/memory overlap, floating purple wisteria top strips, and mobile toast/whisper collision. |

## 2. P0 / P1 / P2 Fixes Applied In This Pass

### Fatal & Soft-Lock Bugs Fixed
- **Batch 1 `resetWalk()` syntax error (`engine.js:1918-1919`):** Fixed stray `p.dropThroughTimer = 0;` statements inside `Object.assign(runtime.player, {...})`.
- **Village draw block duplicate inside `physicsStep`:** Moved `VILLAGE_BACKROW`, `VILLAGE_HOUSES`, `LADDERS`, `MARKET_ARCHES`, `BUNTING_STRINGS`, and `MARKET_STALLS` cleanly before `STATIC_PLATFORMS` strictly inside `render()`, removing the accidental duplicate inside physics.
- **Finale `Read unread notes` soft-lock (`engine.js`):** Clears `runtime.cutscene` via `closeFinale(true)` before opening the unread letter so closing it never traps Poppy under the Wishing Tree.
- **Runtime crash `Cannot read properties of undefined (reading 'life')`:** Added defensive null guards across all particle update and render loops (`magicHelix`, `dust`, `rings`, `shootingStars`, `footprints`, `puddleRipples`, `windRibbons`, `petals`, `afterimages`, `swooshes`, `confetti`).
- **`magicPopups` `NaN` leak:** Switched all 5 popup spawns to `timer: <maxLife>`.
- **`Walk again` handler:** Passes `() => resetWalk(true)` instead of a raw DOM `PointerEvent`.
- **Global hotkeys (`KeyU`, `KeyG`, `KeyQ`) & `Escape`:** Gated hotkeys during modals/cutscenes/opening/indoor; `Escape` now clicks `.toy-close-btn` so cleanup hooks run.
- **`resetWalk()` completeness:** Also clears `animTime`, `climaxStage`, `skipGame`, `bellDelayTimer`, `umbrellaTilt`, `activePrompt`, hides `#toyModal`, `#speechBubble`, `#chaseHud`, `#stealthHud`, `#miniCard`, `#toast`, `#whisperBar`, and refreshes Poppy's styled sheet.
- **Clipboard honest toast:** `Copy keepsake` only reports success inside `.then()`, with a clear screenshot fallback on rejection.
- **Toy modal leaks (`toy_modals.js`):** `launchFireflyDjModal` cancels all pending `setTimeout` blink timers on close; `launchFogDoodleModal` removes its `window` `pointerup` listener on close.
- **Stone-skipping `blur` / `visibilitychange`:** Clears `skipGame.charging` when the tab loses focus.

### Gameplay, Clarity & User-Screenshot Fixes
- **Nisha & Ring Race collision (`market.js:284`):** Shifted Nisha from `x=9836` to `x=9788`, separating her sprite and speech bubble from the Glasshouse Ring Race trigger (`x=9844`).
- **Meadow Ring Race & Thorns (`world_fun.js:61`):** Shifted `cg-meadow` start from `x=772` to `x=842`, clear of thorns at `804`.
- **Callback quiz highlight spoiler (`game.css:1085`):** Removed dark maroon fill from `.paper-btn.yes-grow` so clicking `"Elevator hold music"` never highlights the right option in dark maroon (keeps subtle gold border and gentle scale only).
- **Wishing Well / edge speech bubble clipping (`engine.js`):** Measures live bubble width after unhiding and clamps `left` in pixels inside the stage margins so `"Tiny ripple echo..."` never cuts off screen edges.
- **Firefly Jar DJ narrow viewport clipping (`game.css`):** Made `.toy-sheet` `box-sizing: border-box; max-height: 88vh; overflow-y: auto;` and `.toy-jar-btn` responsive (`clamp(58px, 22vw, 72px)`) with `flex-wrap: wrap`.
- **Spyglass vertical seam & hidden memories (`spyglass.js`):** Sampled the circular lens refraction continuously across the full backdrop width (zero vertical mountain seam, zero dark vertical cutout bars) and raised pixelated horizon memories to `y=22` with stronger visibility above the ridge.
- **Guard Hound combat (`dog_boss.js` & `engine.js`):** Fixed knockback sign to push Poppy *away* from the hound (`dogDir * 95`), converted player hit to `else if`, clamped `celebrateTimer` hero position inside arena bounds, replaced `performance.now()` with accumulated `patrolClock`, lifted `E PATCH UP R.` above R.'s bubble tail (`hy - 66`), and clarified HUD label to `BARKUS (X/7 LEFT)`.
- **Act VII Shy Storm Lantern (`passive_boss.js`):** Moved arena east off the moat chasm (`x0: 11740, x1: 12260`), moved R. clear of thorns (`x=11836`), moved `wr-2` away from spawn (`x=11912`), and upgraded the lantern spirit to a rounded `#1b1224`-outlined pixel-art lantern matching `palette.json`.
- **Bunnies grounded (`engine.js`):** Guarded against `groundYAt(...) === null` so bunnies never receive `null` (`-19` sky y) and clamp back to solid ground every frame.
- **Z-order & visual polish:** Houses/arches/stalls/bunting now draw *behind* platforms and collectibles; floating top purple wisteria from `phase0/parallax_6_foreground.png` cropped strictly to bottom 80px grass tufts (`assets/phase0/` untouched); Forever Pier grown sapling moved to `x=14180` (clear of bench and gramophone) and redrawn with crisp `#1b1224`-outlined pixel clusters (same for grafted sapling in `minigames.js`); villagers wave on staggered phases instead of lockstep; Act V rain secret sets `manualUmbrella = true` and refreshes HUD counters; `craftScene` steps sparkles/rings live; `WARDROBE_MIRRORS` priority raised to `3` (`42px`).
- **Copy cleanup & mobile CSS:** Removed raw `assets/photos/...` placeholder hints and 4th-wall dev violin line; fixed Act IV/V rain willow typo and `G`->`E` journal hint; shifted mobile `<=640px` `.toast` (`top: 84px`) clear of `.whisper-bar` (`top: 132px`); moved `.season-card` to `top: 68px`; added scroll limit to `.style-drawer`.

## 3. Verification Status
- Local checks passed: `test_huge_world.mjs` (`HUGE_WORLD_AUDIT_ALL_PASSED`), `node --check` on all 18 JS modules (`JS_SYNTAX_FAILS=0`), zero duplicate `VILLAGE_BACKROW` draws, zero Unicode em/en dashes across JS/CSS/HTML.
- Next: Push to `amsach main`, wait for Vercel deploy, and run live Colab CPU Playwright verification (`v33pw`) across all patched scenes.

## 4. Deferred Until User Provides Real Story Assets
- Replace placeholder sample story text in `game/story_pack.js` (including Letter 12 and `"7 thorn pokes"` dynamic postscript) once real story details are ready.
- Drop real photos into `assets/photos/photo_01..04.png` and wire `photoFile` in `spyglass.js` when ready.
- Blank stone ruin arch plaque visual can take custom keepsake names once the real story arrives.
