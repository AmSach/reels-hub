# Excruciating Player-View Gameplay & Detailing Audit (`?v=20261224r`)

This report logs every visual, spacing, motion, physics, prop, and UI flaw caught by actually **playing through** `her-garden-2d` frame by frame in Chromium across 16:9, 21:9 ultrawide, and dual 32:9 monitors, plus our automated physics/edge stress tests.

## 1. Companion Motion & Grounding Root Causes (Fixed)
- **Windmill Ridge cliff walk-off & mid-air fly loop:** `kite` wait anchor sat too close to the `2432` chasm lip and `stepCompanionEntity` only damped velocity (`vx *= 0.45`) instead of stopping against the edge. Fixed with `clampSafeGroundStep` (hard 14px lip stop), moving all 6 mission wait anchors safely back (`kite: 2332`, `cart: 3862`, `market: 9818`, `fog: 11496`, `tower: 12694`, `ice: 14138`), and stopping R. from walking off when Poppy is already within 72px of a gate.
- **Poppy Brook gliding (`openingHost`):** R. walked blindly across water (`416..624`). Fixed to hand off directly into `companionEntity` before the brook bank.
- **Chicken Coop 14-second auto-abandon:** Removed the timer forcing R. to walk east even if Poppy stayed put; clamped his recoil stagger inside `COOP_ARENA`.
- **Lotus Pond mid-air respawn loop:** Fixed the safety net & initial activation search to locate the nearest dry bank instead of resetting to `y=192` over open pond water.
- **Dual-R. clones:** Expanded `isAnyCoopMomentShowingHero` bridge claim across the waterfall gorge (`2860..3826`) so only one R. ever appears on screen while restoring R. right beside Poppy at `E APPLE CART` (`3890`).
- **Velocity-locked walk cycles:** Eliminated remaining hardcoded `walkPhase += dt * const` timers in `chapter_market.js` and `chapter_fog.js`.
- **Ground guards on cutscenes:** Clamped `craftScene` and `letter12Scene` companion steps strictly to valid `groundYAt` ground.

## 2. Visual & Prop Detailing Fixes (From Live Gameplay Frames)
- **Dual-monitor 32:9 hard vertical sky cut:** `drawWrapped` in `engine.js` previously drew at most 2 tiles (`960px` max on a `1064px` dual-32:9 canvas). Replaced with a full `for` loop across `VIRTUAL_W`.
- **Twilight Ruin Chasm flat peach rectangle (`11856..12128`):** Replaced the blank salmon void with a deep indigo-to-silver twilight mist gradient, drifting haze clouds, and cliff abutment walls.
- **Sheared floating bamboo stalks:** Replaced 3-band horizontal slice-shearing in `drawSwayingTree` with continuous base-pivoted skew sway.
- **Apple Cart wheels, axles & bough limbs:** Aligned turf flush under wheels, added wheel contact shadow and solid chassis axle struts connecting wheel hubs into the bed, clamped suspension bounce (`[-3..3]`), attached a thick brown orchard limb extending off-screen from low boughs, lifted combo popups, and stopped `trackX` before Granny Wen so she never overlaps Poppy.
- **Kite strings across faces:** Moved Windmill Ridge kite spool posts east (`2406`, `2420`) with softer tether opacity, arced Poppy's chapter kite string higher above R., and centered Kite controls.
- **Night Market compaction & readability:** Fixed stale East Exit Arch (`1812 -> 828`), pulled Candy-Apple Bench (`575 -> 556`) and Photo Booth (`705 -> 662`) tightly behind the 3 adjacent stalls (`180/310/440`), and framed both `LAMP BRIGHT/DIM` and `A/D AIM BOTTLE` prompts inside crisp dark pills.
- **Missing tiny pixel font glyphs:** Added `[`, `]`, `>`, `<`, and `+` to `FONT_3X5`, fixing `[A/D]`, `[S]`, `>>>`, `E BRIDGE RUN`, `CATCH SWARM`, and `P.+R.->`.
- **Detached lantern & ugly emote boxes:** Anchored Poppy's satchel back-lantern with a dark leather shoulder strap (`photo_reel.js`), removed solid white 26x26 boxes behind micro-emotes, and muted background giggle/petal overlays during cutscenes.
- **Cluttered zones cleaned & spaced:**
  - Removed floating moss platform over `E APPLE CART` (`3890 -> 4096`) and inside Windmill Ruin Arch (`2796 -> 2852`).
  - Spread **Sky-Lantern Overlook** (`p4: 12242 -> 12164`, `wr-2: 12344 -> 12468`) so the co-op lantern has open sky.
  - Cleaned **Lotus Island** (moved buried lotus `7984 -> 7936`, raised sunken `p3` to `8198, 176`, removed redundant mushroom `8192`).
  - Re-spaced **Forever Pier** (`bench: 16418`, `gramophone: 16492`, `lamp: 16548`, `bird: 16564`, `wr-3: 16608`, `bunny: 16628`, `sapling: 16668`) so hand-holding, the Style Mirror, and the Wishing Tree vista never collide.
  - Hid background villagers within `46px` of an active `storyBridge.heroX` so nobody photobombs `BR-06`.
  - Hid bottom foreground grass tufts during `storyBridge` letterbox bars so `[E / SPACE] SKIP` stays crisp.
  - Clamped `#speechBubble` vertically by measured DOM height so no bubble clips above the viewport.

## 3. Honesty Note & Remaining Owner Personalization
- **Letters 01, 10 (1:17 AM), and 12** remain locked untouched as requested.
- Letters **02-09 & 11** plus neighbor gossip still hold draft copy waiting for your personal stories/photos when you are ready.
- **Next optional deep polish (if desired):** manual end-to-end human playthrough covering all 40/40 keepsakes including completing **Fog Forest** interior puzzle beats and **Frozen Mirror Lake** hole-rescue beat straight through to the **100% Dawn finale**.
