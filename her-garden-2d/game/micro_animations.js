// High-Readability 16-Bit World, Couple & Movement Micro-Animation Engine.
// Implements Sections 9.0, 9.2, and 9.3 of MASTER_EXPANSION_BLUEPRINT.md in <= 0.3ms/frame:
//   - Bold 10-22px curved smear crescents (Law 2)
//   - 0.52s Zelda-style overhead item hold with golden starburst rays (Section 9.3 #8)
//   - 0.32s co-op mid-stride high-five with 0.055s hitstop & 16px 4-point star clap (Section 9.3 #11)
//   - Caught-looking 3-stage glance chain, shared cold-air Bezier breath hearts, rain-shield sleeve & flick
//   - 6-firefly couple figure-eight halo, sakura petal-in-hair brush, turn-pivot skirt swish
//   - Puddle lantern/blossom/crescent-moon reflections + shatter flecks, waterfall mist rainbow & dew sparkles
//   - Recessed snow boot tracks, melted Shrine lantern rings, Barkus paw craters & curious nibbling koi
//   - 3-act Wishing Tree petal hush & upward spiral vortex, live Keepsake Sky Constellation & Forever Pier dawn!

import { LANDMARKS, PUDDLE_SPOTS, WATER_ZONES } from "./level.js";
import { VILLAGE_HOUSES } from "./market.js";

const MICRO_PALETTE = {
  inkDeep: "#1b1224",
  inkPlum: "#2c1b33",
  inkIndigo: "#19213c",
  skyPeriwinkle: "#8ca3d1",
  skyCoral: "#ea9482",
  skyPeach: "#f8be95",
  skyCream: "#fce4bc",
  cloudLit: "#fff4e2",
  grassLit: "#78b853",
  stoneShadow: "#4c4d66",
  waterBright: "#58a0c4",
  waterFoam: "#c9ebf2",
  sakuraMid: "#db80a2",
  sakuraLit: "#f8bcc8",
  poppyRed: "#d83e3b",
  poppyCoral: "#f26b4a",
  goldAmber: "#e59638",
  goldGlow: "#fad672",
  creamPaper: "#f7ecd8",
};

const CONSTELLATION_OFFSETS = [
  { dx: -96, dy: 64 }, { dx: -74, dy: 44 }, { dx: -52, dy: 56 }, { dx: -28, dy: 34 },
  { dx: -6, dy: 24 },  { dx: 18, dy: 32 },  { dx: 42, dy: 26 },  { dx: 66, dy: 42 },
  { dx: 88, dy: 60 },  { dx: 52, dy: 66 },  { dx: 16, dy: 58 },  { dx: -18, dy: 52 },
  { dx: -62, dy: 28 }, { dx: -38, dy: 72 }, { dx: 0, dy: 42 },   { dx: 34, dy: 48 },
  { dx: 76, dy: 26 },  { dx: 98, dy: 38 },  { dx: -86, dy: 36 }, { dx: 26, dy: 74 },
];

// Step 1: Create clean, bounded state container for all 26 world/couple micro-animations & 15 movement cues.
export function createMicroAnimState() {
  return {
    // Caught-looking glance chain (Section 9.2 #1)
    peekCount: 0,
    peekState: "idle", // "idle" | "peeking" | "caught" | "giggle"
    peekTimer: 0,
    giggleTimer: 0,
    // Shared cold-air breath clouds & every-3rd-breath Bezier mist heart (Section 9.2 #4)
    breathPuffs: [],
    coupleBreathCount: 0,
    poppyBreathTimer: 0.4,
    heroBreathTimer: 1.5,
    // Mid-stride co-op high-five (Section 9.3 #11)
    highFiveTimer: 0,
    highFiveMaxTimer: 0.32,
    highFiveHitstop: 0,
    highFiveX: 0,
    highFiveY: 0,
    seenHighFives: new Set(),
    // Running turn-around skirt-swish pivot & secondary scarf wave (Section 9.3 #1, Section 9.2 #7)
    turnPivotTimer: 0,
    turnPivotDir: 1,
    lastMoveDir: 0,
    sharedScarfPhase: 0,
    // Overhead Zelda-style 2-hand item hold (Section 9.3 #8)
    itemHoldTimer: 0,
    itemHoldMaxTimer: 0.52,
    itemHoldKind: "",
    itemHoldLabel: "",
    // Bold 10-22px curved smear crescents (Section 9.0 Law 2)
    smearArcs: [],
    // Snow boot tracks, melted lantern rings & Barkus paw craters (Section 9.2 #10)
    snowTracks: [],
    pawCraters: [],
    lastPoppyTrackX: -9999,
    lastHeroTrackX: -9999,
    lastDogState: "idle",
    // Curious nibbling koi & surface bloop rings (Section 9.2 #13)
    koiNibbles: [],
    koiBankTimer: 0,
    activeKoiZoneX: null,
    // Roadside puddle reflection shatters & post-rain dew sparkles (Section 9.2 #9, #12)
    puddleShatters: [],
    puddleCooldowns: {},
    postRainTimer: 0,
    wasRaining: false,
    // Rain-shield umbrella tilt & canopy droplet flick (Section 9.2 #3)
    umbrellaTiltAngle: 0,
    wasGustingInRain: false,
    umbrellaFlickDrops: [],
    // Curious 6-firefly couple figure-eight halo (Section 9.2 #8)
    orbitBlend: 0,
    orbitPhase: 0,
    // Sakura petal-in-hair brush (Section 9.2 #6) & over-the-shoulder exit hop (Section 9.2 #5)
    petalBrushTimer: 0,
    petalBrushActive: 0,
    exitHopTimer: 0,
    exitHopCameoId: null,
    // Split-second anime/SNES parry silhouette flash (Section 9.2 #16)
    parryFlashTimer: 0,
    parryFlashX: 0,
    parryFlashY: 0,
    // Wishing Tree 3-act petal hush, rising spiral vortex & live Keepsake Sky Constellation (Section 9.2 #22-#26)
    vortexAct: 0,
    vortexTimer: 0,
    vortexPetals: [],
    constellationTimer: 0,
  };
}

// Step 2: Spawn a bold 10-22px curved 16-bit smear crescent so fast hand/skirt/stone/broom arcs read effortlessly.
export function triggerSmearArc(
  micro,
  x,
  y,
  radius = 16,
  startAngle = -0.9,
  endAngle = 0.9,
  color = MICRO_PALETTE.cloudLit,
  duration = 0.13
) {
  if (!micro || !Array.isArray(micro.smearArcs)) return;
  const clampedRadius = Math.max(10, Math.min(24, Number(radius) || 16));
  const safeDuration = Math.max(0.08, Math.min(0.35, Number(duration) || 0.13));
  if (micro.smearArcs.length >= 24) {
    micro.smearArcs.shift();
  }
  micro.smearArcs.push({
    x: Number(x) || 0,
    y: Number(y) || 0,
    radius: clampedRadius,
    startAngle: Number(startAngle) || 0,
    endAngle: Number(endAngle) || Math.PI * 0.65,
    color: color || MICRO_PALETTE.cloudLit,
    life: 0,
    maxLife: safeDuration,
  });
}

// Step 3: Trigger 0.52s Zelda-style two-hand overhead item showcase with golden starburst rays.
export function triggerOverheadItemHold(micro, kind, label = "") {
  if (!micro) return;
  micro.itemHoldTimer = 0.52;
  micro.itemHoldMaxTimer = 0.52;
  micro.itemHoldKind = String(kind || "poppy");
  micro.itemHoldLabel = String(label || "");
}

// Step 4: Trigger 0.32s mid-stride co-op palm clap with 0.055s contact hitstop, audio clap, and 16px 4-point star burst.
export function triggerMidStrideHighFive(micro, id, x, y, audio, helpers) {
  if (!micro) return false;
  if (id) {
    if (!(micro.seenHighFives instanceof Set)) {
      micro.seenHighFives = new Set(Array.isArray(micro.seenHighFives) ? micro.seenHighFives : []);
    }
    if (micro.seenHighFives.has(id)) return false;
    micro.seenHighFives.add(id);
  }
  micro.highFiveTimer = 0.32;
  micro.highFiveMaxTimer = 0.32;
  micro.highFiveHitstop = 0.055;
  micro.highFiveX = Number(x) || 0;
  micro.highFiveY = Number(y) || 0;

  if (typeof audio?.playHighFiveClap === "function") {
    audio.playHighFiveClap();
  } else {
    audio?.playCatchSnap?.();
  }
  helpers?.triggerCameraZoom?.(0.08, 0.45, micro.highFiveX, micro.highFiveY - 22);
  triggerSmearArc(micro, micro.highFiveX, micro.highFiveY - 24, 15, -Math.PI * 0.85, -Math.PI * 0.15, MICRO_PALETTE.goldGlow, 0.14);
  return true;
}

// Step 5: Optional helper for Barkus Golden Mega Snowball / broom parry 0.09s anime contrast flash.
export function triggerParryFlash(micro, x, y, duration = 0.09) {
  if (!micro) return;
  micro.parryFlashTimer = Math.max(0.05, Math.min(0.18, Number(duration) || 0.09));
  micro.parryFlashX = Number(x) || 0;
  micro.parryFlashY = Number(y) || 0;
}

// Step 6: Locate whichever single R. actor is currently active in the outdoor valley (zero duplicate ghost tracking).
function locateActiveHero(runtime) {
  if (!runtime) return null;
  if (runtime.storyBridge && !runtime.storyBridge.done) {
    return { x: runtime.storyBridge.heroX, y: runtime.storyBridge.heroY, facing: runtime.storyBridge.heroFacing || -1, source: "bridge_scene" };
  }
  if (runtime.cutscene && typeof runtime.cutscene.companionX === "number") {
    return { x: runtime.cutscene.companionX, y: 192, facing: -1, source: "finale" };
  }
  if (runtime.coopMoments?.handHold?.active) {
    const handHold = runtime.coopMoments.handHold;
    return { x: handHold.heroX, y: handHold.heroY, facing: handHold.heroDir || 1, source: "handHold" };
  }
  if (runtime.coopMoments?.bridge?.active) {
    const bridgeRun = runtime.coopMoments.bridge;
    return { x: bridgeRun.heroX, y: 192, facing: 1, source: "bridgeRun" };
  }
  if (runtime.coopMoments?.tea?.active) {
    const teaRun = runtime.coopMoments.tea;
    return { x: teaRun.heroX, y: 192, facing: 1, source: "teaRun" };
  }
  if (runtime.dogBoss?.active) {
    return { x: runtime.dogBoss.heroX, y: 192, facing: 1, source: "dogBoss" };
  }
  if (runtime.chickenCoop?.active) {
    return { x: runtime.chickenCoop.heroX, y: 208, facing: 1, source: "chickenCoop" };
  }
  if (runtime.boss?.active) {
    return { x: runtime.boss.heroX, y: runtime.boss.heroY || 192, facing: runtime.boss.heroDir || 1, source: "skyLantern" };
  }
  if (Array.isArray(runtime.cameos)) {
    for (const cameo of runtime.cameos) {
      if (cameo.active) {
        return {
          x: cameo.curX ?? cameo.x,
          y: cameo.curY ?? cameo.y,
          facing: cameo.facing || -1,
          phase: cameo.phase,
          pose: cameo.pose,
          id: cameo.id,
          source: "cameo",
        };
      }
    }
  }
  return null;
}

function seedWishingVortexPetals(micro) {
  micro.vortexPetals = [];
  for (let index = 0; index < 48; index++) {
    const color = index % 3 === 0
      ? MICRO_PALETTE.poppyRed
      : index % 3 === 1
        ? MICRO_PALETTE.sakuraLit
        : MICRO_PALETTE.goldGlow;
    micro.vortexPetals.push({
      angle: (index / 48) * Math.PI * 2,
      heightOffset: (index % 12) * 3.8,
      radialBias: (index % 5) * 2.2,
      speed: 2.3 + (index % 4) * 0.28,
      x: 16214 + ((index % 9) - 4) * 8,
      y: 190,
      color,
    });
  }
}

// Step 7: Advance all procedural world, couple, movement, weather, snow, koi, and climax micro-animations.
export function stepMicroAnimations(micro, deltaSeconds, runtime, audio) {
  if (!micro || !runtime || !runtime.player) return;
  const rawDelta = Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0));

  // Step 7a: Contact hitstop decay (0.055s micro-freeze on co-op high-five clap).
  if (micro.highFiveHitstop > 0) {
    micro.highFiveHitstop = Math.max(0, micro.highFiveHitstop - rawDelta);
  }
  const effectiveDelta = micro.highFiveHitstop > 0 ? rawDelta * 0.15 : rawDelta;

  const player = runtime.player;
  const hero = locateActiveHero(runtime);
  const heroDistance = hero ? Math.hypot(hero.x - player.x, (hero.y || player.y) - player.y) : Infinity;

  // Step 7b: Decay short-lived overlay timers and smear crescents.
  micro.highFiveTimer = Math.max(0, micro.highFiveTimer - rawDelta);
  micro.itemHoldTimer = Math.max(0, micro.itemHoldTimer - effectiveDelta);
  micro.turnPivotTimer = Math.max(0, micro.turnPivotTimer - effectiveDelta);
  micro.petalBrushActive = Math.max(0, micro.petalBrushActive - effectiveDelta);
  micro.exitHopTimer = Math.max(0, micro.exitHopTimer - effectiveDelta);
  micro.parryFlashTimer = Math.max(0, micro.parryFlashTimer - rawDelta);
  micro.sharedScarfPhase += effectiveDelta * 5.4;

  for (let arcIndex = micro.smearArcs.length - 1; arcIndex >= 0; arcIndex--) {
    const smear = micro.smearArcs[arcIndex];
    smear.life += rawDelta;
    if (smear.life >= smear.maxLife) {
      micro.smearArcs.splice(arcIndex, 1);
    }
  }

  // Step 7c: Running turn-around skirt-swish pivot detection (Section 9.3 #1).
  const currentMoveDir = player.vx > 72 ? 1 : player.vx < -72 ? -1 : 0;
  if (player.onGround && currentMoveDir !== 0 && micro.lastMoveDir !== 0 && currentMoveDir !== micro.lastMoveDir) {
    micro.turnPivotTimer = 0.16;
    micro.turnPivotDir = currentMoveDir;
    triggerSmearArc(
      micro,
      player.x,
      player.y - 14,
      12,
      currentMoveDir > 0 ? Math.PI * 0.55 : -Math.PI * 0.15,
      currentMoveDir > 0 ? Math.PI * 1.15 : Math.PI * 0.45,
      MICRO_PALETTE.creamPaper,
      0.14
    );
  }
  if (currentMoveDir !== 0) {
    micro.lastMoveDir = currentMoveDir;
  } else if (Math.abs(player.vx) < 18) {
    micro.lastMoveDir = 0;
  }

  // Step 7d: Caught-Looking Glance Chain (Section 9.2 #1).
  if (micro.peekState === "giggle") {
    micro.giggleTimer -= effectiveDelta;
    if (micro.giggleTimer <= 0) {
      micro.peekState = "idle";
      micro.peekTimer = 0;
    }
  } else if (micro.peekState === "caught") {
    micro.peekTimer -= effectiveDelta;
    if (micro.peekTimer <= 0) {
      micro.peekState = "idle";
      micro.peekTimer = 0;
    }
  } else if (hero && heroDistance <= 64 && Math.abs(player.vx) < 6 && player.onGround) {
    const vectorToHero = hero.x - player.x;
    const isFacingAway = vectorToHero * (player.facing || 1) < -2;
    const isFacingHero = vectorToHero * (player.facing || 1) > 2;

    if (isFacingAway) {
      micro.peekTimer += effectiveDelta;
      if (micro.peekTimer >= 1.6) {
        micro.peekState = "peeking";
      }
    } else if (isFacingHero && micro.peekState === "peeking") {
      micro.peekCount += 1;
      if (micro.peekCount >= 3) {
        micro.peekCount = 0;
        micro.peekState = "giggle";
        micro.giggleTimer = 1.35;
        audio?.playNoteRing?.(2);
      } else {
        micro.peekState = "caught";
        micro.peekTimer = 0.85;
      }
    } else if (!isFacingAway) {
      micro.peekTimer = Math.max(0, micro.peekTimer - effectiveDelta * 2);
    }
  } else {
    micro.peekState = "idle";
    micro.peekTimer = 0;
  }

  // Step 7e: Over-the-Shoulder Exit Glance & Happy Turn-Back Hop (Section 9.2 #5).
  if (hero && hero.source === "cameo" && hero.phase === "exit") {
    const facingExitingHero = (hero.x - player.x) * (player.facing || 1) > 0;
    if (facingExitingHero && micro.exitHopCameoId !== hero.id) {
      micro.exitHopCameoId = hero.id;
      micro.exitHopTimer = 0.42;
    }
  }

  // Step 7f: Rain-Shield Umbrella Tilt & Canopy Droplet Flick (Section 9.2 #3).
  const inMonsoonRain = (runtime.rainAlpha || 0) > 0.25 && player.x >= 7500 && player.x <= 8820;
  const gustActiveInRain = inMonsoonRain && (runtime.gust?.state === "blast" || Math.sin((runtime.time || 0) * 1.35) > 0.52);
  const targetUmbrellaTilt = gustActiveInRain ? -0.11 : 0;
  micro.umbrellaTiltAngle += (targetUmbrellaTilt - micro.umbrellaTiltAngle) * Math.min(1, effectiveDelta * 7.5);
  if (micro.wasGustingInRain && !gustActiveInRain && hero && heroDistance < 76) {
    for (let dropIndex = 0; dropIndex < 8; dropIndex++) {
      const spreadAngle = -Math.PI * 0.85 + (dropIndex / 7) * Math.PI * 0.7;
      const speed = 34 + (dropIndex % 3) * 12;
      micro.umbrellaFlickDrops.push({
        x: hero.x + Math.cos(spreadAngle) * 14,
        y: hero.y - 38,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 14,
        life: 0,
        maxLife: 0.48,
      });
    }
  }
  micro.wasGustingInRain = gustActiveInRain;
  for (let index = micro.umbrellaFlickDrops.length - 1; index >= 0; index--) {
    const droplet = micro.umbrellaFlickDrops[index];
    droplet.life += effectiveDelta;
    droplet.x += droplet.vx * effectiveDelta;
    droplet.y += droplet.vy * effectiveDelta;
    droplet.vy += 120 * effectiveDelta;
    if (droplet.life >= droplet.maxLife) {
      micro.umbrellaFlickDrops.splice(index, 1);
    }
  }

  // Step 7g: Alternating Cold-Air Breath Clouds & Every-3rd-Breath Bezier Mist Heart (x >= 11200, Section 9.2 #4).
  if (player.x >= 11200) {
    const closeTogether = Boolean(
      hero && (heroDistance < 42 || runtime.coopMoments?.handHold?.active)
    );
    micro.poppyBreathTimer -= effectiveDelta;
    micro.heroBreathTimer -= effectiveDelta;

    if (micro.poppyBreathTimer <= 0) {
      micro.poppyBreathTimer = 2.2;
      if (closeTogether) {
        micro.coupleBreathCount += 1;
      }
      const makeHeart = Boolean(runtime.stats?.answer === "yes") && closeTogether && micro.coupleBreathCount % 3 === 0;
      if (makeHeart && hero) {
        const midX = (player.x + hero.x) * 0.5;
        const midY = Math.min(player.y, hero.y) - 31;
        micro.breathPuffs.push({
          isHeart: true,
          x: midX,
          y: midY,
          fromLeftX: Math.min(player.x, hero.x) + 4,
          fromRightX: Math.max(player.x, hero.x) - 4,
          life: 0,
          maxLife: 0.95,
        });
      } else {
        micro.breathPuffs.push({
          isHeart: false,
          x: player.x + (player.facing || 1) * 6,
          y: player.y - (player.crouch ? 21 : 30),
          vx: (player.facing || 1) * 7,
          vy: -8,
          life: 0,
          maxLife: 0.85,
        });
      }
    }

    if (hero && hero.x >= 11200 && micro.heroBreathTimer <= 0) {
      micro.heroBreathTimer = 2.2;
      if (!(closeTogether && micro.coupleBreathCount % 3 === 0)) {
        micro.breathPuffs.push({
          isHeart: false,
          x: hero.x + (hero.facing || -1) * 6,
          y: hero.y - 31,
          vx: (hero.facing || -1) * 7,
          vy: -8,
          life: 0,
          maxLife: 0.85,
        });
      }
    }
  }
  for (let puffIndex = micro.breathPuffs.length - 1; puffIndex >= 0; puffIndex--) {
    const puff = micro.breathPuffs[puffIndex];
    puff.life += effectiveDelta;
    if (!puff.isHeart) {
      puff.x += (puff.vx || 0) * effectiveDelta;
      puff.y += (puff.vy || 0) * effectiveDelta;
    } else {
      puff.y -= 5 * effectiveDelta;
    }
    if (puff.life >= puff.maxLife) {
      micro.breathPuffs.splice(puffIndex, 1);
    }
  }

  // Step 7h: Sakura Petal-in-Hair Brush under sakura or wishing_tree landmarks (Section 9.2 #6).
  let underBlossomCanopy = false;
  for (const landmark of LANDMARKS) {
    if ((landmark.type === "sakura" || landmark.type === "wishing_tree") && Math.abs(player.x - landmark.x) <= 78) {
      underBlossomCanopy = true;
      break;
    }
  }
  if (underBlossomCanopy && hero && heroDistance < 44 && Math.abs(player.vx) < 8 && player.onGround) {
    micro.petalBrushTimer += effectiveDelta;
    if (micro.petalBrushTimer >= 3.5) {
      micro.petalBrushTimer = 0;
      micro.petalBrushActive = 1.35;
    }
  } else {
    micro.petalBrushTimer = Math.max(0, micro.petalBrushTimer - effectiveDelta * 1.5);
  }

  // Step 7i: Curious Couple-Orbiting Fireflies forming a 6-firefly figure-eight halo when < 54px apart (Section 9.2 #8).
  const coupleCloseForHalo = Boolean(hero && (heroDistance < 54 || runtime.coopMoments?.handHold?.active));
  const targetOrbitBlend = coupleCloseForHalo ? 1 : 0;
  micro.orbitBlend += (targetOrbitBlend - micro.orbitBlend) * Math.min(1, effectiveDelta * 3.2);
  micro.orbitPhase += effectiveDelta * 2.35;

  if (Array.isArray(runtime.fireflies) && runtime.fireflies.length > 0) {
    const lightCount = Array.isArray(runtime.stats?.memory?.festivalLights)
      ? runtime.stats.memory.festivalLights.length
      : 0;
    if (lightCount > 0 && Math.abs(player.vx) < 18 && player.vy >= -20) {
      for (let index = 0; index < Math.min(6, runtime.fireflies.length); index++) {
        const fly = runtime.fireflies[index];
        if (typeof fly.x !== "number" || typeof fly.y !== "number") continue;
        const dx = player.x - fly.x;
        if (Math.abs(dx) < 120) {
          fly.x += Math.sign(dx) * 14 * effectiveDelta;
          fly.y += ((player.y - 24) - fly.y) * Math.min(1, effectiveDelta * 1.8);
        }
      }
    } else if (player.vy < -65) {
      for (let index = 0; index < Math.min(6, runtime.fireflies.length); index++) {
        const fly = runtime.fireflies[index];
        if (typeof fly.x === "number" && Math.abs(fly.x - player.x) < 64) {
          fly.y -= 26 * effectiveDelta;
        }
      }
    }
  }

  // Step 7j: Roadside Puddle Reflection Shatter when splashed + Post-Rain Dew Sparkles (Section 9.2 #9, #12).
  for (const key of Object.keys(micro.puddleCooldowns)) {
    micro.puddleCooldowns[key] -= effectiveDelta;
    if (micro.puddleCooldowns[key] <= 0) delete micro.puddleCooldowns[key];
  }
  if (player.onGround && Math.abs(player.vx) > 40) {
    for (const puddleSpot of PUDDLE_SPOTS) {
      if (player.x >= puddleSpot.x && player.x <= puddleSpot.x + puddleSpot.w && Math.abs(player.y - puddleSpot.y) <= 8) {
        if (!micro.puddleCooldowns[puddleSpot.x]) {
          micro.puddleCooldowns[puddleSpot.x] = 0.72;
          const flecks = [];
          for (let fleckIndex = 0; fleckIndex < 7; fleckIndex++) {
            flecks.push({
              dx: ((fleckIndex / 6) - 0.5) * puddleSpot.w * 0.9,
              vx: ((fleckIndex % 2 === 0 ? 1 : -1) * (8 + fleckIndex * 3)),
              vy: -16 - (fleckIndex % 3) * 7,
              dy: 0,
            });
          }
          micro.puddleShatters.push({
            puddleX: puddleSpot.x,
            centerX: puddleSpot.x + puddleSpot.w * 0.5,
            y: puddleSpot.y,
            life: 0,
            maxLife: 0.7,
            flecks,
          });
        }
      }
    }
  }
  for (let index = micro.puddleShatters.length - 1; index >= 0; index--) {
    const shatter = micro.puddleShatters[index];
    shatter.life += effectiveDelta;
    for (const fleck of shatter.flecks) {
      fleck.dx += fleck.vx * effectiveDelta;
      fleck.dy += fleck.vy * effectiveDelta;
      fleck.vy += 62 * effectiveDelta;
      if (fleck.dy > 1) fleck.dy = 1;
    }
    if (shatter.life >= shatter.maxLife) {
      micro.puddleShatters.splice(index, 1);
    }
  }

  const currentRainAlpha = Number(runtime.rainAlpha || 0);
  if (currentRainAlpha >= 0.35) {
    micro.wasRaining = true;
  } else if (micro.wasRaining && currentRainAlpha < 0.35) {
    micro.wasRaining = false;
    micro.postRainTimer = 5.0;
  }
  if (micro.postRainTimer > 0) {
    micro.postRainTimer = Math.max(0, micro.postRainTimer - effectiveDelta);
  }

  // Step 7k: Paired Snow Boot Tracks (x >= 13700) & Barkus Paw Craters (Section 9.2 #10).
  if (player.x >= 13700 && player.onGround && Math.abs(player.x - micro.lastPoppyTrackX) >= 14) {
    micro.lastPoppyTrackX = player.x;
    if (micro.snowTracks.length >= 64) micro.snowTracks.shift();
    micro.snowTracks.push({ x: player.x, y: player.y, life: 0, maxLife: 7.5 });
  }
  if (hero && hero.x >= 13700 && Math.abs(hero.x - micro.lastHeroTrackX) >= 15) {
    micro.lastHeroTrackX = hero.x;
    if (micro.snowTracks.length >= 64) micro.snowTracks.shift();
    micro.snowTracks.push({ x: hero.x, y: hero.y, life: 0, maxLife: 7.5 });
  }
  for (let index = micro.snowTracks.length - 1; index >= 0; index--) {
    micro.snowTracks[index].life += effectiveDelta;
    if (micro.snowTracks[index].life >= micro.snowTracks[index].maxLife) {
      micro.snowTracks.splice(index, 1);
    }
  }

  const dogBoss = runtime.dogBoss;
  if (dogBoss?.active) {
    const landedFromLeap = micro.lastDogState === "leap" && dogBoss.dogState !== "leap";
    const slammedCharge = micro.lastDogState === "charge" && dogBoss.dogState === "stunned";
    if (landedFromLeap || slammedCharge) {
      if (micro.pawCraters.length >= 16) micro.pawCraters.shift();
      micro.pawCraters.push({ x: dogBoss.dogX, y: dogBoss.dogY || 192, life: 0, maxLife: 4.5 });
    }
    micro.lastDogState = dogBoss.dogState;
  }
  for (let index = micro.pawCraters.length - 1; index >= 0; index--) {
    micro.pawCraters[index].life += effectiveDelta;
    if (micro.pawCraters[index].life >= micro.pawCraters[index].maxLife) {
      micro.pawCraters.splice(index, 1);
    }
  }

  // Step 7l: Curious Nibbling Koi when idling within 48px of any koi pond bank (Section 9.2 #13).
  let nearKoiEdgeX = null;
  let nearKoiSurfaceY = 214;
  if (Math.abs(player.vx) < 10 && player.onGround && !player.inWater) {
    for (const waterZone of WATER_ZONES) {
      if (!waterZone.koi) continue;
      if (Math.abs(player.x - waterZone.x0) <= 48) {
        nearKoiEdgeX = waterZone.x0 + 14;
        nearKoiSurfaceY = waterZone.surfaceY;
        break;
      }
      if (Math.abs(player.x - waterZone.x1) <= 48) {
        nearKoiEdgeX = waterZone.x1 - 14;
        nearKoiSurfaceY = waterZone.surfaceY;
        break;
      }
    }
  }
  if (nearKoiEdgeX !== null) {
    micro.koiBankTimer += effectiveDelta;
    if (micro.koiNibbles.length === 0 && micro.koiBankTimer >= 0.65) {
      micro.koiNibbles = [
        { x: nearKoiEdgeX - 5, y: nearKoiSurfaceY + 2, phase: 0, color: MICRO_PALETTE.poppyCoral },
        { x: nearKoiEdgeX + 6, y: nearKoiSurfaceY + 4, phase: 1.7, color: MICRO_PALETTE.goldGlow },
      ];
    }
    for (const koi of micro.koiNibbles) {
      koi.phase += effectiveDelta * 3.1;
    }
  } else {
    micro.koiBankTimer = 0;
    micro.koiNibbles.length = 0;
  }

  // Step 7m: 3-Act Wishing Tree Petal Hush, Rising Spiral Vortex & Keepsake Sky Constellation (Section 9.2 #22, #24).
  const finaleCutscene = runtime.cutscene;
  if (finaleCutscene) {
    const cutsceneTime = Number(finaleCutscene.t || 0);
    micro.vortexTimer = cutsceneTime;
    micro.constellationTimer += effectiveDelta;
    if (micro.vortexPetals.length === 0) {
      seedWishingVortexPetals(micro);
    }

    if (cutsceneTime < 0.55) {
      // Act 1 (0.0..0.55s - The Hush): Decelerate ambient drifting petals to hover weightlessly.
      micro.vortexAct = 1;
      if (Array.isArray(runtime.petals)) {
        for (const ambientPetal of runtime.petals) {
          if (typeof ambientPetal.vx === "number") ambientPetal.vx *= Math.pow(0.08, effectiveDelta);
          if (typeof ambientPetal.vy === "number") ambientPetal.vy *= Math.pow(0.08, effectiveDelta);
        }
      }
    } else if (cutsceneTime <= 4.2) {
      // Act 2 (0.55..4.2s - The Spiral): 48 scarlet, blush & gold petals rise in a counter-clockwise helix (r = 46 -> 18px).
      micro.vortexAct = 2;
      const spiralProgress = Math.max(0, Math.min(1, (cutsceneTime - 0.55) / 3.65));
      const helixRadius = 46 - spiralProgress * 28;
      for (let index = 0; index < micro.vortexPetals.length; index++) {
        const vortexPetal = micro.vortexPetals[index];
        vortexPetal.angle -= vortexPetal.speed * effectiveDelta;
        const localLift = ((spiralProgress * 92 + vortexPetal.heightOffset * 2.2) % 92);
        const radius = Math.max(14, helixRadius + vortexPetal.radialBias - (localLift / 92) * 10);
        vortexPetal.x = 16214 + Math.cos(vortexPetal.angle) * radius;
        vortexPetal.y = 190 - localLift;
      }
    } else {
      // Act 3 (> 4.2s - The Settle): Drift petals softly back down to the grass.
      micro.vortexAct = 3;
      for (const vortexPetal of micro.vortexPetals) {
        if (vortexPetal.y < 190) {
          vortexPetal.y = Math.min(190, vortexPetal.y + 18 * effectiveDelta);
          vortexPetal.x += Math.sin(cutsceneTime * 2.2 + vortexPetal.angle) * 9 * effectiveDelta;
        }
      }
    }
  } else if (runtime.stats?.finaleShown) {
    micro.constellationTimer += effectiveDelta;
    micro.vortexAct = 0;
  } else {
    micro.vortexAct = 0;
    micro.constellationTimer = 0;
  }
}

// Step 8: Draw world-layer micro-animations (waterfall mist rainbow, puddle reflections/shatters, snow tracks, koi, hearth sparks).
export function drawMicroWorldUnderlay(ctx, micro, runtime, camX, time, virtualW) {
  if (!ctx || !micro || !runtime) return;

  // Step 8a: Pastel 4-band waterfall mist rainbow (x = 2900..3260) & post-rain wildflower dew sparkles (Section 9.2 #12).
  const rainbowCenterScreenX = Math.round(3084 - camX);
  const playerNearWaterfall = Math.abs((runtime.player?.x || 0) - 3084) <= 220;
  const showMistRainbow = (rainbowCenterScreenX > -140 && rainbowCenterScreenX < virtualW + 140 && playerNearWaterfall)
    || micro.postRainTimer > 0;

  if (showMistRainbow) {
    const arcScreenX = micro.postRainTimer > 0 && (rainbowCenterScreenX < -120 || rainbowCenterScreenX > virtualW + 120)
      ? Math.round(virtualW * 0.52)
      : rainbowCenterScreenX;
    const rainbowFade = micro.postRainTimer > 0 ? Math.min(1, micro.postRainTimer / 1.5) : 1;
    const rainbowBands = [
      { radius: 58, color: MICRO_PALETTE.skyPeach },
      { radius: 55, color: MICRO_PALETTE.goldGlow },
      { radius: 52, color: MICRO_PALETTE.grassLit },
      { radius: 49, color: MICRO_PALETTE.skyPeriwinkle },
    ];
    ctx.save();
    ctx.globalAlpha = 0.18 * rainbowFade;
    ctx.lineWidth = 3;
    for (const band of rainbowBands) {
      ctx.strokeStyle = band.color;
      ctx.beginPath();
      ctx.arc(arcScreenX, 196, band.radius, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    ctx.restore();

    // 8 winking 4-frame cross-star dew sparkles across nearby wildflowers!
    for (let sparkleIndex = 0; sparkleIndex < 8; sparkleIndex++) {
      const worldSparkX = Math.floor((camX + 24) / 48) * 48 + sparkleIndex * 54 + 18;
      const screenSparkX = Math.round(worldSparkX - camX);
      if (screenSparkX < 4 || screenSparkX > virtualW - 4) continue;
      const frameStep = Math.floor(time * 6 + sparkleIndex * 1.3) % 4;
      if (frameStep === 3) continue;
      const sparkY = 186 + (sparkleIndex % 2) * 14;
      ctx.fillStyle = frameStep === 1 ? MICRO_PALETTE.goldGlow : MICRO_PALETTE.cloudLit;
      ctx.fillRect(screenSparkX, sparkY, 1, 1);
      if (frameStep === 1 || frameStep === 2) {
        ctx.fillRect(screenSparkX - 1, sparkY, 3, 1);
        ctx.fillRect(screenSparkX, sparkY - 1, 1, 3);
      }
    }
  }

  // Step 8b: Roadside puddle lantern, blossom & crescent-moon reflections + 7-fleck shatter burst (Section 9.2 #9).
  const activeShatterSet = new Set(micro.puddleShatters.map((item) => item.puddleX));
  const worldLanterns = Array.isArray(runtime.lanterns) ? runtime.lanterns : [];

  for (const puddleSpot of PUDDLE_SPOTS) {
    const screenX = Math.round(puddleSpot.x - camX);
    if (screenX + puddleSpot.w < -12 || screenX > virtualW + 12) continue;

    if (!activeShatterSet.has(puddleSpot.x)) {
      // Check for any lit stone lantern within 140px to mirror a warm vertical gold smear.
      let nearLitLantern = false;
      for (const lanternItem of worldLanterns) {
        if (lanternItem.lit && Math.abs(lanternItem.x - (puddleSpot.x + puddleSpot.w * 0.5)) <= 140) {
          nearLitLantern = true;
          break;
        }
      }
      if (nearLitLantern) {
        const smearX = screenX + Math.round(puddleSpot.w * 0.36);
        ctx.fillStyle = "rgba(250, 214, 114, 0.52)";
        ctx.fillRect(smearX, puddleSpot.y, 4, 2);
        ctx.fillStyle = MICRO_PALETTE.cloudLit;
        ctx.fillRect(smearX + 1, puddleSpot.y, 2, 1);
      }

      // Mirror pink blossom pixels when near sakura or apple trees.
      let nearBlossomTree = false;
      for (const landmark of LANDMARKS) {
        if ((landmark.type === "sakura" || landmark.type === "apple_tree") && Math.abs(landmark.x - puddleSpot.x) <= 130) {
          nearBlossomTree = true;
          break;
        }
      }
      if (nearBlossomTree) {
        ctx.fillStyle = MICRO_PALETTE.sakuraLit;
        ctx.fillRect(screenX + 5, puddleSpot.y + 1, 2, 1);
        ctx.fillRect(screenX + puddleSpot.w - 8, puddleSpot.y, 2, 1);
      }

      // Mirror a tiny #fff4e2 crescent moon in evening/night Acts VI-VIII (x >= 9000).
      if (puddleSpot.x >= 9000) {
        const moonX = screenX + Math.round(puddleSpot.w * 0.64);
        ctx.fillStyle = MICRO_PALETTE.cloudLit;
        ctx.fillRect(moonX, puddleSpot.y, 2, 2);
        ctx.fillStyle = MICRO_PALETTE.waterBright;
        ctx.fillRect(moonX + 1, puddleSpot.y, 1, 1);
      }
    }
  }

  for (const shatter of micro.puddleShatters) {
    const fadeRatio = Math.max(0, 1 - shatter.life / shatter.maxLife);
    ctx.save();
    ctx.globalAlpha = fadeRatio;
    for (let index = 0; index < shatter.flecks.length; index++) {
      const fleck = shatter.flecks[index];
      const fx = Math.round(shatter.centerX + fleck.dx - camX);
      const fy = Math.round(shatter.y + fleck.dy);
      ctx.fillStyle = index % 2 === 0 ? MICRO_PALETTE.goldGlow : MICRO_PALETTE.waterFoam;
      ctx.fillRect(fx, fy, 2, 1);
    }
    ctx.restore();
  }

  // Step 8c: Warm melted dark-stone rings under lit Shrine lanterns, recessed snow boot tracks & Barkus paw craters (Section 9.2 #10).
  for (const lanternItem of worldLanterns) {
    if (!lanternItem.lit || lanternItem.x < 13700) continue;
    const lx = Math.round(lanternItem.x - camX);
    if (lx < -24 || lx > virtualW + 24) continue;
    ctx.save();
    ctx.fillStyle = "rgba(76, 77, 102, 0.45)";
    ctx.beginPath();
    ctx.ellipse(lx, lanternItem.y + 1, 16, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(250, 214, 114, 0.28)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  for (const track of micro.snowTracks) {
    const tx = Math.round(track.x - camX);
    if (tx < -8 || tx > virtualW + 8) continue;
    const alpha = Math.max(0, 1 - track.life / track.maxLife) * 0.8;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = MICRO_PALETTE.skyPeriwinkle;
    ctx.fillRect(tx - 2, track.y, 4, 2);
    ctx.fillStyle = MICRO_PALETTE.cloudLit;
    ctx.fillRect(tx - 2, track.y + 2, 4, 1);
    ctx.restore();
  }

  for (const crater of micro.pawCraters) {
    const cx = Math.round(crater.x - camX);
    if (cx < -16 || cx > virtualW + 16) continue;
    const alpha = Math.max(0, 1 - crater.life / crater.maxLife) * 0.85;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = MICRO_PALETTE.stoneShadow;
    ctx.fillRect(cx - 5, crater.y, 10, 3);
    ctx.fillStyle = MICRO_PALETTE.skyPeriwinkle;
    ctx.fillRect(cx - 4, crater.y + 1, 8, 2);
    ctx.fillStyle = MICRO_PALETTE.cloudLit;
    ctx.fillRect(cx - 5, crater.y + 3, 10, 1);
    ctx.restore();
  }

  // Step 8d: Curious nibbling koi & concentric surface "bloop" rings at the pond edge (Section 9.2 #13).
  for (const koi of micro.koiNibbles) {
    const kx = Math.round(koi.x - camX);
    if (kx < -16 || kx > virtualW + 16) continue;
    const bobY = Math.round(koi.y + Math.sin(koi.phase) * 1.2);
    ctx.fillStyle = koi.color;
    ctx.fillRect(kx - 3, bobY, 5, 2);
    ctx.fillStyle = MICRO_PALETTE.cloudLit;
    ctx.fillRect(kx - 1, bobY, 2, 1);
    const ringProgress = (koi.phase * 0.35) % 1;
    const ringRadius = 2 + ringProgress * 6;
    ctx.save();
    ctx.strokeStyle = MICRO_PALETTE.waterFoam;
    ctx.globalAlpha = Math.max(0, (1 - ringProgress) * 0.72);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(kx - 3, koi.y - 1, ringRadius, ringRadius * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Step 8e: Breathing cottage hearth windows (0.8 Hz) & rising chimney ember sparks every 3.2s (Section 9.2 #15).
  for (let houseIndex = 0; houseIndex < VILLAGE_HOUSES.length; houseIndex++) {
    const house = VILLAGE_HOUSES[houseIndex];
    const hx = Math.round(house.x - camX);
    if (hx < -96 || hx > virtualW + 96) continue;
    const hearthPulse = 0.14 + (Math.sin(time * Math.PI * 1.6 + houseIndex * 0.9) * 0.5 + 0.5) * 0.16;
    ctx.fillStyle = `rgba(250, 214, 114, ${hearthPulse.toFixed(3)})`;
    ctx.fillRect(hx - 12, house.y - 34, 8, 8);
    const emberCycle = (time + houseIndex * 1.1) % 3.2;
    if (emberCycle < 1.4) {
      const emberProgress = emberCycle / 1.4;
      const emberX = Math.round(hx + 10 + Math.sin(emberProgress * 5 + houseIndex) * 3);
      const emberY = Math.round(house.y - 68 - emberProgress * 18);
      ctx.fillStyle = MICRO_PALETTE.poppyCoral;
      ctx.globalAlpha = Math.max(0, 1 - emberProgress);
      ctx.fillRect(emberX, emberY, 2, 2);
      ctx.globalAlpha = 1;
    }
  }
}

// Step 9: Draw crisp handcrafted 16-bit mini-icon inside the overhead Zelda item-hold starburst.
function drawOverheadItemIcon(ctx, kind, centerX, centerY) {
  ctx.fillStyle = MICRO_PALETTE.inkDeep;
  ctx.fillRect(centerX - 5, centerY - 5, 10, 10);
  if (kind.includes("crystal")) {
    ctx.fillStyle = MICRO_PALETTE.waterFoam;
    ctx.fillRect(centerX - 2, centerY - 4, 4, 8);
    ctx.fillStyle = MICRO_PALETTE.skyPeriwinkle;
    ctx.fillRect(centerX - 3, centerY - 2, 6, 4);
  } else if (kind.includes("note") || kind.includes("letter") || kind.includes("mail")) {
    ctx.fillStyle = MICRO_PALETTE.creamPaper;
    ctx.fillRect(centerX - 4, centerY - 3, 8, 6);
    ctx.fillStyle = MICRO_PALETTE.poppyRed;
    ctx.fillRect(centerX - 1, centerY - 1, 2, 2);
  } else if (kind.includes("cider") || kind.includes("tea")) {
    ctx.fillStyle = MICRO_PALETTE.goldAmber;
    ctx.fillRect(centerX - 3, centerY - 3, 6, 7);
    ctx.fillStyle = MICRO_PALETTE.cloudLit;
    ctx.fillRect(centerX - 2, centerY - 4, 4, 2);
  } else if (kind.includes("ribbon") || kind.includes("scarf")) {
    ctx.fillStyle = MICRO_PALETTE.poppyRed;
    ctx.fillRect(centerX - 4, centerY - 2, 8, 3);
    ctx.fillStyle = MICRO_PALETTE.goldGlow;
    ctx.fillRect(centerX - 1, centerY - 2, 3, 5);
  } else {
    // Wild Poppy / blossom default
    ctx.fillStyle = MICRO_PALETTE.poppyRed;
    ctx.fillRect(centerX - 4, centerY - 4, 8, 5);
    ctx.fillStyle = MICRO_PALETTE.goldGlow;
    ctx.fillRect(centerX - 1, centerY - 2, 2, 2);
    ctx.fillStyle = MICRO_PALETTE.grassLit;
    ctx.fillRect(centerX - 1, centerY + 1, 2, 3);
  }
}

function drawFourPointStar(ctx, centerX, centerY, outerRadius, fillStyle) {
  ctx.save();
  ctx.fillStyle = MICRO_PALETTE.inkDeep;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - outerRadius - 1);
  ctx.lineTo(centerX + 3, centerY - 3);
  ctx.lineTo(centerX + outerRadius + 1, centerY);
  ctx.lineTo(centerX + 3, centerY + 3);
  ctx.lineTo(centerX, centerY + outerRadius + 1);
  ctx.lineTo(centerX - 3, centerY + 3);
  ctx.lineTo(centerX - outerRadius - 1, centerY);
  ctx.lineTo(centerX - 3, centerY - 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - outerRadius);
  ctx.lineTo(centerX + 2, centerY - 2);
  ctx.lineTo(centerX + outerRadius, centerY);
  ctx.lineTo(centerX + 2, centerY + 2);
  ctx.lineTo(centerX, centerY + outerRadius);
  ctx.lineTo(centerX - 2, centerY + 2);
  ctx.lineTo(centerX - outerRadius, centerY);
  ctx.lineTo(centerX - 2, centerY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Step 10: Draw couple, character, boss-juice, Wishing Tree vortex/constellation & Forever Pier dawn overlays.
export function drawMicroCoupleOverlay(
  ctx,
  micro,
  runtime,
  imgs,
  camX,
  time,
  virtualW,
  virtualH,
  drawPixelText
) {
  if (!ctx || !micro || !runtime || !runtime.player) return;

  const player = runtime.player;
  const playerScreenX = Math.round(player.x - camX);
  const playerScreenY = Math.round(player.y);
  const hero = locateActiveHero(runtime);
  const heroScreenX = hero ? Math.round(hero.x - camX) : null;
  const heroScreenY = hero ? Math.round(hero.y) : null;

  // Step 10a: Forever Pier Rose-Gold Pre-Dawn Horizon Melt & Sleeping Barkus (x >= 16340, Section 9.2 #26).
  if (player.x >= 16340 || camX + virtualW > 16340) {
    const pierProgress = Math.max(0, Math.min(1, (Math.max(player.x, camX + virtualW * 0.5) - 16340) / 420));
    const maxAlpha = pierProgress * 0.42;
    if (maxAlpha > 0.01) {
      const horizonGrad = ctx.createLinearGradient(0, 86, 0, 194);
      horizonGrad.addColorStop(0, "rgba(234, 148, 130, 0)");
      horizonGrad.addColorStop(0.52, `rgba(234, 148, 130, ${(maxAlpha * 0.65).toFixed(3)})`);
      horizonGrad.addColorStop(1, `rgba(248, 190, 149, ${maxAlpha.toFixed(3)})`);
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, 86, virtualW, 108);
    }

    if (runtime.stats?.memory?.barkusBefriended && player.x >= 16364) {
      const sleepScreenX = Math.round(16378 - camX);
      if (sleepScreenX > -40 && sleepScreenX < virtualW + 40) {
        if (imgs?.coupleDuet) {
          ctx.drawImage(imgs.coupleDuet, 9 * 64, 5 * 56, 64, 56, sleepScreenX - 32, 192 - 50, 64, 56);
        } else {
          ctx.fillStyle = MICRO_PALETTE.inkDeep;
          ctx.fillRect(sleepScreenX - 8, 182, 16, 10);
          ctx.fillStyle = "#864f3b";
          ctx.fillRect(sleepScreenX - 7, 183, 14, 8);
        }
        if (typeof drawPixelText === "function") {
          const sleepZOffset = Math.round(Math.sin(time * 2.2) * 2);
          drawPixelText(ctx, sleepScreenX + 6, 172 + sleepZOffset, "Z..Z", MICRO_PALETTE.skyCream, MICRO_PALETTE.inkDeep);
        }
      }
    }
  }

  // Step 10b: Live Keepsake Sky Constellation above Wishing Tree (y = 22..86 above 16188, Section 9.2 #24).
  const treeScreenX = Math.round(16188 - camX);
  if (treeScreenX > -160 && treeScreenX < virtualW + 160 && (runtime.cutscene || runtime.stats?.finaleShown)) {
    const lettersEarned = runtime.stats?.foundIds?.size || 0;
    const starsEarned = runtime.stats?.memoryIds?.size || 0;
    const lightsEarned = Array.isArray(runtime.stats?.memory?.festivalLights)
      ? runtime.stats.memory.festivalLights.length
      : 0;
    const totalEarnedNodes = Math.max(4, Math.min(CONSTELLATION_OFFSETS.length, lettersEarned + starsEarned + lightsEarned));
    const ignitedCount = Math.min(totalEarnedNodes, Math.floor(micro.constellationTimer / 0.22) + 1);
    const saidYes = runtime.stats?.answer === "yes";

    ctx.save();
    ctx.strokeStyle = saidYes ? "rgba(248, 188, 200, 0.68)" : "rgba(255, 244, 226, 0.42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let index = 0; index < ignitedCount; index++) {
      const node = CONSTELLATION_OFFSETS[index];
      const nx = treeScreenX + node.dx;
      const ny = node.dy;
      if (index === 0) ctx.moveTo(nx, ny);
      else ctx.lineTo(nx, ny);
    }
    ctx.stroke();

    for (let index = 0; index < ignitedCount; index++) {
      const node = CONSTELLATION_OFFSETS[index];
      const nx = treeScreenX + node.dx;
      const ny = node.dy;
      const pulse = Math.sin(time * 4.2 + index * 0.8) > -0.15;
      if (saidYes) {
        ctx.fillStyle = "rgba(248, 188, 200, 0.28)";
        ctx.fillRect(nx - 3, ny - 3, 7, 7);
      }
      ctx.fillStyle = saidYes
        ? (index % 2 === 0 ? MICRO_PALETTE.sakuraLit : MICRO_PALETTE.goldGlow)
        : MICRO_PALETTE.cloudLit;
      ctx.fillRect(nx - 1, ny - 1, 2, 2);
      if (pulse) {
        ctx.fillRect(nx - 2, ny, 4, 1);
        ctx.fillRect(nx, ny - 2, 1, 4);
      }
    }
    ctx.restore();
  }

  // Step 10c: 3-Act Wishing Tree Petal Vortex & Branch-by-Branch Festival Light Ribbons (Section 9.2 #22, #23).
  if (treeScreenX > -140 && treeScreenX < virtualW + 140 && (micro.vortexAct > 0 || runtime.stats?.finaleShown)) {
    const lights = Array.isArray(runtime.stats?.memory?.festivalLights) ? runtime.stats.memory.festivalLights : [];
    const ribbonColors = [
      MICRO_PALETTE.poppyRed, MICRO_PALETTE.goldGlow, MICRO_PALETTE.skyPeach, MICRO_PALETTE.waterFoam,
      MICRO_PALETTE.sakuraLit, MICRO_PALETTE.goldAmber, MICRO_PALETTE.grassLit, MICRO_PALETTE.skyPeriwinkle,
    ];
    for (let lightIndex = 0; lightIndex < Math.min(8, lights.length); lightIndex++) {
      const branchX = treeScreenX - 42 + lightIndex * 12;
      const branchY = 118 + (lightIndex % 3) * 8;
      const sway = Math.round(Math.sin(time * 2.4 + lightIndex) * 1.5);
      ctx.fillStyle = "rgba(250, 214, 114, 0.22)";
      ctx.fillRect(branchX - 5, branchY - 5, 12, 12);
      ctx.fillStyle = ribbonColors[lightIndex % ribbonColors.length];
      ctx.fillRect(branchX + sway, branchY, 2, 11);
    }

    if (micro.vortexAct >= 2 && micro.vortexPetals.length > 0) {
      for (const petalItem of micro.vortexPetals) {
        const px = Math.round(petalItem.x - camX);
        const py = Math.round(petalItem.y);
        if (px < -8 || px > virtualW + 8) continue;
        ctx.fillStyle = petalItem.color;
        ctx.fillRect(px, py, 2, 2);
      }
      if (micro.vortexAct === 3) {
        // Rest 2 delicate pink pixels on Poppy's dress hem and R.'s shoulder after the vortex settles.
        ctx.fillStyle = MICRO_PALETTE.sakuraLit;
        ctx.fillRect(playerScreenX - 3, playerScreenY - 8, 2, 1);
        if (heroScreenX !== null) {
          ctx.fillRect(heroScreenX + 3, heroScreenY - 26, 2, 1);
        }
      }
    }
  }

  // Step 10d: Split-Second Anime/SNES Parry & Mega-Hit Contrast Flash (0.09s, Section 9.2 #16).
  if (micro.parryFlashTimer > 0) {
    const flashScreenX = Math.round(micro.parryFlashX - camX);
    const flashScreenY = Math.round(micro.parryFlashY);
    ctx.save();
    ctx.fillStyle = "rgba(25, 33, 60, 0.52)";
    ctx.fillRect(0, 0, virtualW, virtualH);
    for (let needleIndex = 0; needleIndex < 12; needleIndex++) {
      const angle = (needleIndex / 12) * Math.PI * 2;
      ctx.strokeStyle = needleIndex % 2 === 0 ? MICRO_PALETTE.goldGlow : MICRO_PALETTE.cloudLit;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(flashScreenX + Math.cos(angle) * 6, flashScreenY + Math.sin(angle) * 6);
      ctx.lineTo(flashScreenX + Math.cos(angle) * 24, flashScreenY + Math.sin(angle) * 24);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Step 10e: Curious 6-Firefly Couple Figure-Eight Halo when < 54px apart (Section 9.2 #8).
  const sceneQuiet = Boolean(runtime.storyBridge || runtime.craftScene || runtime.opening || runtime.cutscene || runtime.rainDance?.active);
  if (!sceneQuiet && micro.orbitBlend > 0.05 && heroScreenX !== null && heroScreenY !== null) {
    const midScreenX = (playerScreenX + heroScreenX) * 0.5;
    const midScreenY = Math.min(playerScreenY, heroScreenY) - 22;
    ctx.save();
    ctx.globalAlpha = micro.orbitBlend * 0.92;
    for (let flyIndex = 0; flyIndex < 6; flyIndex++) {
      const tParam = micro.orbitPhase + (flyIndex / 6) * Math.PI * 2;
      const haloX = Math.round(midScreenX + Math.sin(tParam) * 26);
      const haloY = Math.round(midScreenY + Math.sin(tParam * 2) * 8);
      ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
      ctx.fillRect(haloX - 2, haloY - 2, 6, 6);
      ctx.fillStyle = flyIndex % 2 === 0 ? MICRO_PALETTE.goldGlow : MICRO_PALETTE.cloudLit;
      ctx.fillRect(haloX, haloY, 2, 2);
    }
    ctx.restore();
  }

  // Step 10f: Rain-Shield Darkened Outer Sleeve & Canopy Droplet Flick (Section 9.2 #3).
  if ((runtime.rainAlpha || 0) > 0.25 && heroScreenX !== null && Math.abs(player.x - hero.x) < 76) {
    const outerDir = hero.x >= player.x ? 1 : -1;
    ctx.fillStyle = "rgba(25, 33, 60, 0.34)";
    ctx.fillRect(heroScreenX + outerDir * 5 - 3, heroScreenY - 26, 6, 12);
  }
  for (const droplet of micro.umbrellaFlickDrops) {
    const dx = Math.round(droplet.x - camX);
    const dy = Math.round(droplet.y);
    ctx.fillStyle = MICRO_PALETTE.waterFoam;
    ctx.fillRect(dx, dy, 2, 1);
  }

  // Step 10g: Caught-Looking 2px Blush / Sweat-Drop / crisp 16x16 Emote Giggle Chain (zero solid white box!).
  if (!sceneQuiet && heroScreenX !== null && heroScreenY !== null) {
    if (micro.peekState === "peeking") {
      const cheekDir = player.x >= hero.x ? 1 : -1;
      ctx.fillStyle = MICRO_PALETTE.sakuraLit;
      ctx.fillRect(heroScreenX + cheekDir * 4, heroScreenY - 31, 2, 1);
    } else if (micro.peekState === "caught") {
      const emoteY = heroScreenY - 62;
      if (imgs?.emotes) {
        ctx.drawImage(imgs.emotes, 5 * 16, 0, 16, 16, heroScreenX - 8, emoteY, 16, 16);
      } else {
        ctx.fillStyle = MICRO_PALETTE.waterFoam;
        ctx.fillRect(heroScreenX + 7, heroScreenY - 40, 3, 5);
      }
    } else if (micro.peekState === "giggle") {
      const bob = Math.round(Math.abs(Math.sin(time * 7)) * 3);
      const actors = [
        { sx: playerScreenX, sy: playerScreenY - 60 - bob, col: 0 },
        { sx: heroScreenX, sy: heroScreenY - 60 - bob, col: 1 },
      ];
      for (const actor of actors) {
        if (imgs?.emotes) {
          ctx.drawImage(imgs.emotes, actor.col * 16, 0, 16, 16, actor.sx - 8, actor.sy, 16, 16);
        } else {
          ctx.fillStyle = MICRO_PALETTE.poppyRed;
          ctx.fillRect(actor.sx - 3, actor.sy + 4, 7, 6);
        }
      }
    }

    // Over-the-shoulder happy turn-back sparkle hop (Section 9.2 #5).
    if (micro.exitHopTimer > 0) {
      drawFourPointStar(ctx, heroScreenX, heroScreenY - 48, 5, MICRO_PALETTE.goldGlow);
    }
  }

  // Step 10h: Sakura Petal-in-Hair Drift & Running Turn-Pivot Heel Dust (never double-draw over live actors!).
  if (!sceneQuiet && micro.petalBrushActive > 0) {
    const petalDriftY = Math.round((1 - Math.min(1, micro.petalBrushActive)) * 14);
    const petalDriftX = Math.round(Math.sin(time * 6) * 2);
    ctx.fillStyle = MICRO_PALETTE.sakuraLit;
    ctx.fillRect(playerScreenX - 2 + petalDriftX, playerScreenY - 38 + petalDriftY, 3, 2);
    if (heroScreenX !== null && Math.abs(playerScreenX - heroScreenX) < 58 && imgs?.emotes) {
      ctx.drawImage(imgs.emotes, 16, 0, 16, 16, Math.round((playerScreenX + heroScreenX) * 0.5) - 8, playerScreenY - 56, 16, 16);
    }
  }
  if (micro.turnPivotTimer > 0) {
    const dustRatio = micro.turnPivotTimer / 0.16;
    const dustX = Math.round(playerScreenX - micro.turnPivotDir * (6 + (1 - dustRatio) * 8));
    ctx.fillStyle = MICRO_PALETTE.creamPaper;
    ctx.fillRect(dustX - 3, playerScreenY - 5, 6, 4);
    ctx.fillRect(dustX + 2, playerScreenY - 3, 3, 2);
  }

  // Step 10i: Shared Cold-Air Breath Clouds & 10x9 Quadratic Bezier Mist Heart (Section 9.2 #4).
  for (const puff of micro.breathPuffs) {
    const progress = puff.life / puff.maxLife;
    const alpha = Math.sin(progress * Math.PI) * 0.48;
    const px = Math.round(puff.x - camX);
    const py = Math.round(puff.y);

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    if (puff.isHeart) {
      ctx.strokeStyle = MICRO_PALETTE.cloudLit;
      ctx.fillStyle = "rgba(248, 188, 200, 0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px, py + 4);
      ctx.quadraticCurveTo(px - 7, py - 1, px - 4, py - 4);
      ctx.quadraticCurveTo(px - 1, py - 6, px, py - 2);
      ctx.quadraticCurveTo(px + 1, py - 6, px + 4, py - 4);
      ctx.quadraticCurveTo(px + 7, py - 1, px, py + 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = MICRO_PALETTE.cloudLit;
      ctx.fillRect(px - 3, py - 2, 6, 3);
      ctx.fillRect(px - 2, py - 3, 4, 5);
    }
    ctx.restore();
  }

  // Step 10j: Bold 10-22px 16-Bit Smear Crescents (Section 9.0 Law 2).
  for (const smear of micro.smearArcs) {
    const ageRatio = smear.life / smear.maxLife;
    const sx = Math.round(smear.x - camX);
    const sy = Math.round(smear.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - ageRatio);
    ctx.strokeStyle = MICRO_PALETTE.goldGlow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, sy, smear.radius, smear.startAngle, smear.endAngle);
    ctx.stroke();
    ctx.strokeStyle = smear.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(8, smear.radius - 1), smear.startAngle + 0.08, smear.endAngle - 0.08);
    ctx.stroke();
    ctx.restore();
  }

  // Step 10k: 0.52s Zelda-Style Overhead Item-Hold Starburst & Icon (NEVER draw over cutscenes/bridges!).
  const microSceneBlocked = Boolean(
    runtime?.storyBridge || runtime?.craftScene || runtime?.rainDance?.active
    || runtime?.opening || runtime?.cutscene || runtime?.activeChapter
  );
  if (micro.itemHoldTimer > 0 && !microSceneBlocked) {
    const holdProgress = 1 - micro.itemHoldTimer / Math.max(0.1, micro.itemHoldMaxTimer);
    const liftPop = Math.sin(Math.min(1, holdProgress * 3.2) * Math.PI * 0.5);
    const iconCenterX = playerScreenX;
    const iconCenterY = Math.round(playerScreenY - 44 - liftPop * 8);

    // Warm night backlight rim + rotating 8-ray golden starburst.
    const burstGlow = ctx.createRadialGradient(iconCenterX, iconCenterY, 2, iconCenterX, iconCenterY, 22);
    burstGlow.addColorStop(0, "rgba(250, 214, 114, 0.55)");
    burstGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = burstGlow;
    ctx.fillRect(iconCenterX - 24, iconCenterY - 24, 48, 48);

    ctx.save();
    ctx.strokeStyle = MICRO_PALETTE.goldGlow;
    ctx.lineWidth = 1.2;
    for (let rayIndex = 0; rayIndex < 8; rayIndex++) {
      const rayAngle = time * 3.2 + (rayIndex / 8) * Math.PI * 2;
      const innerR = 7;
      const outerR = rayIndex % 2 === 0 ? 15 : 11;
      ctx.beginPath();
      ctx.moveTo(iconCenterX + Math.cos(rayAngle) * innerR, iconCenterY + Math.sin(rayAngle) * innerR);
      ctx.lineTo(iconCenterX + Math.cos(rayAngle) * outerR, iconCenterY + Math.sin(rayAngle) * outerR);
      ctx.stroke();
    }
    ctx.restore();

    const poppyNearlyStill = Math.abs(runtime?.player?.vx || 0) < 28;
    if (imgs?.interactExt && poppyNearlyStill) {
      const poseCol = holdProgress < 0.22 ? 0 : 1;
      ctx.drawImage(imgs.interactExt, poseCol * 48, 1 * 48, 48, 48, playerScreenX - 24, playerScreenY - 42, 48, 48);
    }
    drawOverheadItemIcon(ctx, micro.itemHoldKind, iconCenterX, iconCenterY);

    const nearbyBubble = Array.isArray(runtime?.villagerStates)
      && runtime.villagerStates.some((vs) => vs.bubbleTimer > 0 && Math.abs((vs.curX ?? -9999) - (runtime?.player?.x ?? 0)) < 120);
    if (micro.itemHoldLabel && !nearbyBubble && typeof drawPixelText === "function") {
      const labelText = micro.itemHoldLabel.toUpperCase();
      const labelW = labelText.length * 4 + 6;
      const labelX = Math.round(iconCenterX - (labelText.length * 4) * 0.5);
      const labelY = iconCenterY - 17;
      ctx.fillStyle = "rgba(27, 18, 36, 0.88)";
      ctx.fillRect(labelX - 3, labelY - 2, labelW, 9);
      ctx.strokeStyle = MICRO_PALETTE.goldGlow;
      ctx.lineWidth = 1;
      ctx.strokeRect(labelX - 2.5, labelY - 1.5, labelW - 1, 8);
      drawPixelText(ctx, labelX, labelY, labelText, MICRO_PALETTE.goldGlow, MICRO_PALETTE.inkDeep);
    }
  }

  // Step 10l: 0.32s Mid-Stride Co-Op High-Five 16px 4-Point Star Clap (NEVER duplicate sprites over cutscenes/bridges!).
  if (micro.highFiveTimer > 0 && !microSceneBlocked) {
    const clapProgress = 1 - micro.highFiveTimer / Math.max(0.1, micro.highFiveMaxTimer);
    const clapScreenX = Math.round(micro.highFiveX - camX);
    const clapScreenY = Math.round(micro.highFiveY - 26);

    if (imgs?.interactExt && clapProgress < 0.78) {
      ctx.drawImage(imgs.interactExt, 9 * 48, 2 * 48, 48, 48, clapScreenX - 34, Math.round(micro.highFiveY) - 42, 48, 48);
      ctx.drawImage(imgs.interactExt, 9 * 48, 3 * 48, 48, 48, clapScreenX - 14, Math.round(micro.highFiveY) - 42, 48, 48);
    }

    ctx.save();
    ctx.strokeStyle = MICRO_PALETTE.cloudLit;
    ctx.globalAlpha = Math.max(0, 1 - clapProgress);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(clapScreenX, clapScreenY, 5 + clapProgress * 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const starRadius = Math.max(4, Math.round(8 * (1 - clapProgress * 0.45)));
    drawFourPointStar(ctx, clapScreenX, clapScreenY, starRadius, MICRO_PALETTE.goldGlow);
    drawFourPointStar(ctx, clapScreenX, clapScreenY, Math.max(2, starRadius - 4), MICRO_PALETTE.cloudLit);
  }
}
