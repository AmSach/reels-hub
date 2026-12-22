# Full World Viewer & Player Audit V3 - Her Garden (Poppy's Walk)

Date: 2026-12-23
Commit Audited: `b208f02` on `amsach/main`
Method: 22-stop local Playwright visual sweep across all 8 biomes (14400px, 30 screens) + mobile portrait `390x844` check (`ERRORS: []`, `FAILED_REQS: []`), plus direct pixel inspection of rendered screenshots.

## Verified Strengths
- Topbar and bottom control bar stay crisp with zero clipping on desktop (`1280x720`) and mobile portrait (`390x844`, `scrollWidth == clientWidth == 368`).
- Barn Chicken Coop (`b208f02`): hens stay spread across the yard and hay bales (Govind unobstructed), R. visibly carries hens and tumbles on one knee (`MISSED!` / `JUKE!`) with rotating live chatter, and the `"mishap"` deadlock is gone.
- Shy Sky-Lantern co-op cutscene (`b208f02`): frost blue -> amber spark -> blush pink -> golden release works cleanly via `[E]` or clickable button with zero knockback puffs or bubbles.
- Final Dogfight climax placement (`13410..13750`) frames the Moonlit Torii gate, R. guarding Poppy with broomstick, Barkus growling, and the glowing Wishing Tree directly ahead.
- Orchard Village Square (`4880..5150`) reads lively and cohesive (stalls, strolling townsfolk, crisp overhead bubbles, music notes, grounded bunnies).

## Concrete Defects Found & Fixed in V3
1. **R. standing on top of the Pier Style Mirror (`21_act8_wishing_tree_pier.png`):** Mirror at `13996` visually collides with R. beside the Wishing Tree during the finale / Forever Pier transition. Fix: move Pier Style Mirror east to `14168`.
2. **`E CARRY LAMP` prompt crowding the Giant Cat and Style Mirror (`12_act4_giant_cat_mirror.png`):** `LANTERN_CARRY_START` sits right between both props. Fix: move `LANTERN_CARRY_START` east into clear Bamboo Lane space (`6792`).
3. **Barn Coop `R.:0` score pill peeking onto Mirror Lake shoreline (`19_act8_mirror_lake_shore.png`):** Score pill renders even when Poppy has walked east past the barn yard. Fix: hide Coop score pills when idle/won and Poppy is outside the yard (`|x - 12540| > 195`).
4. **Spurious `"villagers noticed your look and sketched a poster by the arch!"` toast firing at default outfit (`08_dog_waiting_r.png`, `11_act4_bamboo_bells.png`):** Toast should fire only after Poppy actually changes her style at a mirror.
5. **Over-eager `SPACE JUMP` pill appearing when idle beside flat Echo Pedestal (`15_act6_glasshouse_old_boss_empty.png`):** Check and tighten jump-cue trigger so it appears only near genuine gaps, ledges, or platforms.
6. **Empty scenic flat stretches lowering excitement:**
   - Act II->III open span (`3390..3576`) after the waterfall
   - Act VI moonlit overlook (`10390..10680`) vacated after moving Barkus to the finale
   - Act VIII shoreline (`12748..12912`) leading from Barn Coop to Mirror Lake
7. **Flat camera & reward feel:** Winning a challenge, catching the 2PT Golden Rooster, parrying Barkus, or saving a slipping moment needed brief pixel-clean camera zoom-ins, short hit-pause snaps, and richer celebratory chord swells.
8. **Mobile portrait goal pill sizing (`22_mobile_portrait_shrine.png`):** Slightly large over the torii top on `390px` screens; tighten font/padding under `@media (max-width: 520px)`.

## New Co-op Action & Feel Upgrades Shipped in V3
1. **Breaking Bridge Crossing with R. (`3390..3576`):** Planks shake and crack behind both of you; if a plank gives way under Poppy, R. lunges in with a mid-slip hand catch, camera zoom, hit-pause snap, and heart sparks (`Gotcha!`).
2. **Chaotic Tea-Tray Balance Run with R. (`10390..10680`):** Carry 3 wobbling steaming masala chai cups across the moonlit terrace beside R. Steady with `[A/D]` and tap `[E]`/`[Space]`/click to catch flying cups mid-air while R. juggles his own spilling tray.
3. **Rhythm Lantern Toss Together (`12748..12912`):** Toss 5 paper sky-lanterns over the Starlight Mirror Lake toward the Wishing Tree by tapping `[E]`/`[Space]`/click on the golden timing ring for ascending harp chords, zooms, and hit-pause `"PERFECT!"` snaps.
4. **Dynamic Camera Zoom, Hit-Pause Snaps & Victory Swells:** Wired across Coop (Golden Rooster catch, crate burst, win), Dogfight (parry, mega hit, Barkus flee), Sky-Lantern release, and all 3 new co-op moments.
