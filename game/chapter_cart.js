// Act III Self-Contained Chapter (H-08): Runaway Apple Cart Downhill Cider Run!
// Gate: Orchard Hilltop (x = 3890, y = 192 -> exitX = 4292, exitY = 192 right beside Orchard Granny @ 4310).
//
// Grand 4800px, 4-Stage Co-Op Downhill Ride:
//   - Stage 1 (0..1300px): Brake-Snap Launch & Orchard Curves ([A/D] lean cart balance, [SPACE] hop mossy logs, [S] duck boughs)
//   - Stage 2 (1300..2900px): Crooked Sign vs Ground-Chalk Arrow Puzzle ([W/Up] High Lane vs [S/Down] Low Lane across 3 forks;
//     wind-loosened wooden arrow signs wobble and point the WRONG way, while the painted white ground-chalk arrow never lies!)
//   - Stage 3 (2900..4450px): Cider-Mill Covered Tunnel Ducks & Broken Trestle Ramp Leap ([SPACE] at yellow ramp chevron!)
//   - Stage 4 (4450..4800px): One-Wheel Tip Near-Fail -> Hay-Buffer Splash -> 20 Apples Rain Down & One Bonks Off R.'s Head
//     (coupleDuet Row 3 col 9) -> Shared Steaming Cider Mug Afterglow ("Orchard cider run", festivalLightId: "cart").

import {
  evaluateGuidanceLadder,
  recordMissionFail,
  recordBeatCleared,
  getEffortCelebrationLine,
  createIdleCompass,
  stepIdleCompass,
} from "./guidance_director.js";
import {
  awardFestivalLight,
  drawActorBacklightRim,
  drawOutlinedEmote15x,
  drawFestivalBackLantern,
} from "./photo_reel.js";
import { clampChapterActor, expDamp } from "./physics_guard.js";

export const CART_GATE = {
  id: "ch-cart",
  x: 3890,
  y: 192,
  exitX: 4292,
  exitY: 192,
  prompt: "E APPLE CART",
  title: "ACT III CHAPTER: RUNAWAY CIDER CART",
};

const TRACK_TOTAL_LENGTH = 4680;
const BASE_GROUND_Y = 204;
const HIGH_LANE_Y = 166;
const LOW_LANE_Y = 204; // Flush with green grass turf so the cart NEVER sinks underground!
const STAGE_START_X = [0, 0, 1300, 2900, 4460];
const BOOST_PADS = [
  { x: 540, hit: false },
  { x: 1880, hit: false },
  { x: 3620, hit: false },
];

// Deterministic downhill orchard obstacles & curve drift zones across 4680px.
const CURVE_ZONES = [
  { startX: 280, endX: 560, pushDir: 1, label: "LEFT BEND - LEAN [A]!" },
  { startX: 760, endX: 1060, pushDir: -1, label: "RIGHT BEND - LEAN [D]!" },
  { startX: 3060, endX: 3420, pushDir: 1, label: "MILL CURVE - LEAN [A]!" },
  { startX: 3680, endX: 3980, pushDir: -1, label: "RIVER BEND - LEAN [D]!" },
];

const TRACK_OBSTACLES = [
  { id: "log-1", kind: "log", x: 430, lane: "any" },
  { id: "bough-1", kind: "bough", x: 670, lane: "any" },
  { id: "barrel-1", kind: "barrel", x: 930, lane: "any" },
  { id: "bough-2", kind: "bough", x: 1160, lane: "any" },
  // Stage 2 in-lane obstacles between forks
  { id: "log-2", kind: "log", x: 1830, lane: "high" },
  { id: "bough-3", kind: "bough", x: 2350, lane: "low" },
  // Stage 3 covered cider-mill tunnel & trestle run
  { id: "beam-1", kind: "tunnel_beam", x: 3180, lane: "any" },
  { id: "barrel-2", kind: "barrel", x: 3490, lane: "any" },
  { id: "beam-2", kind: "tunnel_beam", x: 3820, lane: "any" },
  { id: "gap-trestle", kind: "trestle_gap", x: 4230, gapWidth: 112, lane: "any" },
];

// Catchable golden & crimson orchard apples placed on jump arcs & low duck lanes for real risk-reward fun!
function createApplePickups() {
  return [
    { id: "ap-1", x: 360, yOff: -12, gold: false, got: false },
    { id: "ap-2", x: 430, yOff: -56, gold: true, got: false },
    { id: "ap-3", x: 670, yOff: -10, gold: true, got: false },
    { id: "ap-4", x: 930, yOff: -58, gold: true, got: false },
    { id: "ap-5", x: 1160, yOff: -10, gold: false, got: false },
    { id: "ap-6", x: 1740, yOff: -46, gold: true, got: false },
    { id: "ap-7", x: 2290, yOff: -12, gold: false, got: false },
    { id: "ap-8", x: 3180, yOff: -10, gold: true, got: false },
    { id: "ap-9", x: 3490, yOff: -58, gold: true, got: false },
    { id: "ap-10", x: 3820, yOff: -10, gold: true, got: false },
    { id: "ap-11", x: 4286, yOff: -66, gold: true, got: false },
  ];
}

const FORK_PUZZLES = [
  {
    id: "fork-1",
    signX: 1450,
    splitX: 1580,
    mergeX: 1960,
    trueLane: "high",
    signPointsTo: "high",
    signCrooked: false,
  },
  {
    id: "fork-2",
    signX: 1990,
    splitX: 2130,
    mergeX: 2480,
    trueLane: "low",
    signPointsTo: "high", // Wind spun the wooden board! Chalk arrow on dirt points LOW!
    signCrooked: true,
  },
  {
    id: "fork-3",
    signX: 2510,
    splitX: 2650,
    mergeX: 2890,
    trueLane: "high",
    signPointsTo: "low", // Second crooked sign test to reward mastering the chalk clue!
    signCrooked: true,
  },
];

function startXForSavedBeat(beatIndex) {
  // Step 1: Map saved beat checkpoint (1..4) to orchard track coordinate so [ESC] breathers preserve progress.
  const clamped = Math.max(1, Math.min(4, Number(beatIndex) || 1));
  return STAGE_START_X[clamped] || 0;
}

export function createCartChapter(returnX = CART_GATE.x, returnY = CART_GATE.y, savedBeat = 1) {
  // Step 1: Hydrate starting stage, cart physics, and dual-rider animations.
  const initialBeat = Math.max(1, Math.min(4, Number(savedBeat) || 1));
  const trackStartX = startXForSavedBeat(initialBeat);

  return {
    active: true,
    fade: 1.0,
    exiting: false,
    exitDone: false,
    aborted: false,
    won: false,
    returnX,
    returnY,
    beat: initialBeat,
    beatTimer: 0,
    animTime: 0,
    fails: 0,
    hintTier: 0,
    compass: createIdleCompass(),
    _localStats: { memory: { fails: {}, hintsUsed: {}, beatsCleared: {}, festivalLights: [] } },

    // Track scroll & 2-wheel cider cart kinematics
    trackX: trackStartX,
    scrollSpeed: initialBeat >= 3 ? 152 : 132,
    cartOffsetY: 0,
    cartVy: 0,
    cartOnGround: true,
    ducking: false,
    tiltGauge: 0, // -1.0 (hard left tip) .. +1.0 (hard right tip)
    wheelAngle: 0,
    currentLane: "low", // "high" | "low"
    inSplitZone: false,
    resolvedObstacles: {},
    resolvedForks: {},

    // Timers, spring suspension, combo turbo boost, catchable apples & 3-barrel shield durability!
    shields: 3,
    maxShields: 3,
    appleScore: 0,
    combo: 0,
    turboTimer: 0,
    suspOffset: 0,
    suspVel: 0,
    jumpBufferTimer: 0,
    coyoteTimer: 0,
    boostPadsHit: {},
    poppyScarfWave: 0,
    apples: createApplePickups(),
    floatingTexts: [],
    hurtTimer: 0,
    invulnTimer: 0,
    damagePopup: "",
    damagePopupTimer: 0,
    launchTimer: initialBeat === 1 ? 0.55 : 0,
    introTimer: initialBeat === 1 ? 2.2 : 1.0,
    resetTimer: 0,
    resetReason: "",
    hitstopTimer: 0,
    shakeTimer: 0,
    highFiveTimer: 0,
    stageBanner: initialBeat > 1 ? `RESUMED STAGE ${initialBeat}/4` : "STAGE 1/4: ORCHARD HILL LAUNCH",
    stageBannerTimer: 2.2,

    // Finale & apple-bonk choreography + live tumbling spilled/falling orchard apples!
    finalePhase: initialBeat >= 4 ? "one_wheel" : "none", // "none" | "one_wheel" | "apple_rain" | "afterglow"
    finaleTimer: 0,
    afterglowStep: 0,
    signatureTriggered: false,
    bonkLanded: false,
    fallingApples: [],
    spilledApples: [],
    ambientAppleTimer: 0.7,
    duckGraceTimer: 0,
    sparks: [],

    // Rider screen-anchor coordinates & dialogue
    px: 146,
    py: BASE_GROUND_Y,
    hx: 122,
    hy: BASE_GROUND_Y,
    heroLine:
      "Brake broke. Lean with the turns, hop logs, duck branches.",
    heroLineTimer: 3.4,
    poppyLine: "",
    poppyLineTimer: 0,
    emoteActor: "none",
    emoteIdx: -1,
    emoteTimer: 0,
    hudTitle: `CIDER CART - STAGE ${initialBeat}/4`,
    hudProgress: trackStartX / TRACK_TOTAL_LENGTH,
  };
}

function pushCartParticles(state, x, y, count, paletteList, speedScale = 1.0) {
  // Step 1: Emit crisp pixel sparks, hay wisps, or autumn leaves with bounded pool size.
  for (let idx = 0; idx < count; idx++) {
    const angle = (Math.PI * 2 * idx) / Math.max(1, count) + (Math.random() - 0.5) * 0.45;
    const speed = (24 + Math.random() * 52) * speedScale;
    state.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      size: idx % 3 === 0 ? 3 : 2,
      color: paletteList[idx % paletteList.length],
      life: 0,
      maxLife: 0.42 + Math.random() * 0.36,
    });
  }
  if (state.sparks.length > 120) {
    state.sparks.splice(0, state.sparks.length - 120);
  }
}

function triggerCartReset(state, reasonText, audio, helpers) {
  // Step 1: Record fail for adaptive L3-L5 guidance and rewind ONLY to the start of the current stage!
  const statsObj = helpers?.stats || state._localStats;
  state.fails = recordMissionFail(statsObj, "cart");
  state.resetReason = String(reasonText || "STAGE REWIND!").slice(0, 36);
  state.resetTimer = 1.05;
  state.shakeTimer = 0.36;
  state.hurtTimer = 0.65;
  state.tiltGauge = 0;
  state.cartOffsetY = 0;
  state.cartVy = 0;
  state.cartOnGround = true;
  helpers?.buzz?.([34, 22, 44]);
  audio?.playThud?.();
  pushCartParticles(state, 142, state.py - 12, 18, ["#fad672", "#e59638", "#78b853"], 1.15);
}

function triggerCartImpact(state, shortMsg, obsId, audio, helpers) {
  // Step 1: Shatter struck obstacle, shake camera, buzz controller, bounce wheels, and keep rolling until all 3 barrel shields crack!
  if (obsId) {
    state.resolvedObstacles[obsId] = "smashed";
  }
  if (state.invulnTimer > 0) return;

  state.shields = Math.max(0, (state.shields ?? 3) - 1);
  state.combo = 0;
  state.turboTimer = 0;
  state.suspVel = -82;
  state.shakeTimer = 0.38;
  state.hitstopTimer = 0.055;
  state.hurtTimer = 0.68;
  state.invulnTimer = 1.15;
  state.cartVy = Math.min(state.cartVy, -84);
  state.cartOnGround = false;
  state.scrollSpeed = Math.max(76, state.scrollSpeed * 0.64);
  state.tiltGauge *= 0.32;
  state.emoteActor = "both";
  state.emoteIdx = 5;
  state.emoteTimer = 0.95;
  helpers?.buzz?.([28, 18, 36]);
  audio?.playThud?.();
  audio?.playStoneClack?.(0);
  pushCartParticles(state, 146, state.py - 14, 20, ["#d9a86c", "#864f3b", "#fad672", "#d83e3b"], 1.28);
  // Launch chunky outlined red & gold apples tumbling out of the wagon crate on every bump!
  if (!Array.isArray(state.spilledApples)) state.spilledApples = [];
  for (let aIdx = 0; aIdx < 5; aIdx++) {
    state.spilledApples.push({
      x: 148 + (aIdx - 2) * 5,
      y: state.py - 28,
      vx: -38 - aIdx * 16 + (Math.random() - 0.5) * 26,
      vy: -118 - Math.random() * 62,
      color: aIdx % 3 === 0 ? "#fad672" : "#d83e3b",
      bounces: 0,
      life: 0,
    });
  }
  if (state.spilledApples.length > 28) state.spilledApples.splice(0, state.spilledApples.length - 28);

  if (state.shields <= 0) {
    triggerCartReset(state, `${shortMsg} - REWIND STAGE!`, audio, helpers);
    return;
  }
  state.stageBannerTimer = 0;
  state.damagePopup = `${shortMsg} - ${state.shields}/3 BARRELS`;
  state.damagePopupTimer = 1.45;
}

function advanceCartStage(state, nextBeat, audio, helpers) {
  // Step 1: Persist cleared stage checkpoint and fire a mid-ride co-op high-five celebration!
  const statsObj = helpers?.stats || state._localStats;
  state.beat = nextBeat;
  state.beatTimer = 0;
  recordBeatCleared(statsObj, "cart", nextBeat);
  state.highFiveTimer = 0.34;
  state.hitstopTimer = 0.055;
  audio?.playHighFiveClap?.();
  audio?.playTaskDone?.();

  if (nextBeat === 2) {
    state.stageBanner = "STAGE 2/4: ORCHARD FORK SIGNS";
    state.stageBannerTimer = 2.4;
    state.hudTitle = "CIDER CART - STAGE 2/4: FORK SIGNS";
    state.heroLine = "Track splits up ahead. Trust the chalk on the dirt, not the signs.";
    state.heroLineTimer = 4.6;
  } else if (nextBeat === 3) {
    state.stageBanner = "STAGE 3/4: CIDER-MILL TRESTLE";
    state.stageBannerTimer = 2.4;
    state.hudTitle = "CIDER CART - STAGE 3/4: MILL TRESTLE";
    state.heroLine = "Mill roof's low ahead. Keep your head down, then jump the broken trestle.";
    state.heroLineTimer = 4.6;
  } else if (nextBeat === 4) {
    state.finalePhase = "one_wheel";
    state.finaleTimer = 0;
    state.stageBanner = "STAGE 4/4: HAY BALES AHEAD";
    state.stageBannerTimer = 2.2;
    state.hudTitle = "CIDER CART - STAGE 4/4: SAFE LANDING!";
    state.heroLine = "We just lost a wheel, hold on, aiming for the hay!";
    state.heroLineTimer = 2.6;
  }
}

function spawnRainingApples(state) {
  // Step 1: Launch 20 red and gold orchard apples upward on hay-buffer impact, tagging #0 as the comic head-bonk apple!
  state.fallingApples = [];
  for (let idx = 0; idx < 20; idx++) {
    const isHeroBonk = idx === 0;
    state.fallingApples.push({
      x: isHeroBonk ? state.hx + 2 : 76 + idx * 17 + ((idx * 11) % 13),
      y: isHeroBonk ? -16 : -10 - (idx % 6) * 18,
      vx: isHeroBonk ? 0 : ((idx % 5) - 2) * 14,
      vy: isHeroBonk ? 132 : 85 + (idx % 4) * 22,
      color: idx % 3 === 0 ? "#fad672" : "#d83e3b",
      isHeroBonk,
      bounced: false,
      settled: false,
    });
  }
}

export function interactCartChapter(state, audio, _helpers) {
  // Step 1: Allow [E] during Stage 4 afterglow to share cider banter and exit cleanly onto East Orchard (4292).
  if (!state || state.exiting) return false;
  if (state.beat === 4 && state.finalePhase === "afterglow" && state.finaleTimer >= 0.9) {
    if (state.afterglowStep === 0) {
      state.afterglowStep = 1;
      audio?.playMugClink?.();
      state.poppyLine = "Okay, warm cider and zero broken barrels.";
      state.poppyLineTimer = 3.8;
      state.heroLine = "Somehow you're wearing cider foam on your sleeve.";
      state.heroLineTimer = 4.2;
      state.emoteActor = "both";
      state.emoteIdx = 0;
      state.emoteTimer = 2.0;
      return true;
    }
    state.won = true;
    state.exiting = true;
    return true;
  }
  // During active ride, [E] gives a quick wheel-hop just like [Space] for intuitive play.
  if (state.cartOnGround && state.resetTimer <= 0 && state.beat < 4) {
    state.cartVy = -178;
    state.cartOnGround = false;
    audio?.playJump?.();
    pushCartParticles(state, 140, state.py, 8, ["#fad672", "#fff4e2"], 0.85);
    return true;
  }
  return false;
}

export function stepCartChapter(state, dt, keys, audio, helpers) {
  if (!state || state.exitDone) return;

  // Step 1: Smooth fade-in and breather/win fade-out transitions.
  if (state.exiting) {
    state.fade = Math.min(1, state.fade + dt * 2.5);
    if (state.fade >= 1) {
      state.exitDone = true;
    }
    return;
  }
  state.fade = Math.max(0, state.fade - dt * 2.4);

  // Step 2: Contact hitstop freeze + NaN/bounds anti-softlock watchdog!
  if (!Number.isFinite(state.trackX) || !Number.isFinite(state.scrollSpeed)) {
    state.trackX = Math.max(0, Number(state.checkpointTrackX) || 0);
    state.scrollSpeed = 120;
  }
  if (
    !Number.isFinite(state.py) ||
    !Number.isFinite(state.cartOffsetY) ||
    !Number.isFinite(state.cartVy) ||
    state.py > 280 ||
    state.py < -60
  ) {
    state.py = BASE_GROUND_Y;
    state.cartOffsetY = 0;
    state.cartVy = 0;
    state.cartOnGround = true;
  }
  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  state.animTime += dt;
  if (state.launchTimer > 0) state.launchTimer = Math.max(0, state.launchTimer - dt);
  if (state.introTimer > 0) state.introTimer = Math.max(0, state.introTimer - dt);
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  if (state.hurtTimer > 0) state.hurtTimer = Math.max(0, state.hurtTimer - dt);
  if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  if (state.damagePopupTimer > 0) state.damagePopupTimer = Math.max(0, state.damagePopupTimer - dt);
  if (state.highFiveTimer > 0) state.highFiveTimer = Math.max(0, state.highFiveTimer - dt);
  if (state.stageBannerTimer > 0) state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);
  if (state.turboTimer > 0) state.turboTimer = Math.max(0, state.turboTimer - dt);
  state.poppyScarfWave = (state.poppyScarfWave || 0) + dt * (6 + state.scrollSpeed * 0.055);
  // Real spring-damped wooden cart suspension bounce reacting to cobblestone bumps, jumps & impacts!
  const roadJitter = state.cartOnGround && state.beat < 4 ? Math.sin(state.trackX * 0.19) * 1.4 : 0;
  const springForce = (-(state.suspOffset || 0) * 180) - ((state.suspVel || 0) * 14) + roadJitter * 16;
  state.suspVel = (state.suspVel || 0) + springForce * dt;
  state.suspOffset = Math.max(-5, Math.min(5, (state.suspOffset || 0) + state.suspVel * dt));
  for (let fIdx = (state.floatingTexts || []).length - 1; fIdx >= 0; fIdx--) {
    const ft = state.floatingTexts[fIdx];
    ft.life += dt;
    ft.y -= 26 * dt;
    if (ft.life >= 0.85) state.floatingTexts.splice(fIdx, 1);
  }
  if ((state.fade || 0) <= 0.18) {
    if (state.heroLineTimer > 0) state.heroLineTimer = Math.max(0, state.heroLineTimer - dt);
    if (state.poppyLineTimer > 0) state.poppyLineTimer = Math.max(0, state.poppyLineTimer - dt);
  }
  if (state.emoteTimer > 0) state.emoteTimer = Math.max(0, state.emoteTimer - dt);

  // Step spark pool & live falling orchard/spilled apples across ALL stages (1..4)!
  for (let sIdx = state.sparks.length - 1; sIdx >= 0; sIdx--) {
    const sp = state.sparks[sIdx];
    sp.life += dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 150 * dt;
    if (sp.life >= sp.maxLife) state.sparks.splice(sIdx, 1);
  }
  if (!Array.isArray(state.spilledApples)) state.spilledApples = [];
  if (state.beat < 4 && state.resetTimer <= 0) {
    state.ambientAppleTimer = (state.ambientAppleTimer ?? 0.9) - dt;
    if (state.ambientAppleTimer <= 0) {
      state.ambientAppleTimer = 0.85 + Math.random() * 0.95;
      // Drop crisp red & gold apples off the scrolling orchard tree canopies overhead!
      state.spilledApples.push({
        x: 240 + Math.random() * 210,
        y: 84 + Math.random() * 34,
        vx: -(state.scrollSpeed || 120) * 0.65,
        vy: 14 + Math.random() * 28,
        color: Math.random() < 0.28 ? "#fad672" : "#d83e3b",
        bounces: 0,
        life: 0,
      });
    }
  }
  for (let aIdx = state.spilledApples.length - 1; aIdx >= 0; aIdx--) {
    const ap = state.spilledApples[aIdx];
    ap.life += dt;
    ap.x += ap.vx * dt;
    ap.y += ap.vy * dt;
    ap.vy += 290 * dt;
    if (ap.y >= BASE_GROUND_Y - 2) {
      ap.y = BASE_GROUND_Y - 2;
      if (ap.bounces < 2) {
        ap.bounces += 1;
        ap.vy = -78 / ap.bounces;
        ap.vx *= 0.82;
      } else {
        ap.vy = 0;
        ap.vx = -(state.scrollSpeed || 110) * 0.85;
      }
    }
    if (ap.x < -16 || ap.life > 3.6) state.spilledApples.splice(aIdx, 1);
  }

  // Step 3: Handle soft stage checkpoint rewind when all 3 barrels crack or trestle gap is missed.
  if (state.resetTimer > 0) {
    state.resetTimer = Math.max(0, state.resetTimer - dt);
    if (state.resetTimer <= 0) {
      state.trackX = STAGE_START_X[state.beat] || 0;
      state.resolvedObstacles = {};
      state.resolvedForks = {};
      state.currentLane = "low";
      state.inSplitZone = false;
      state.tiltGauge = 0;
      state.shields = state.maxShields || 3;
      state.invulnTimer = 0.8;
      state.resetReason = "";
    }
    return;
  }

  // Step 4: Stage 4 Finale Choreography (One-Wheel Tip -> Hay Buffer -> 20 Apples & Head Bonk -> Shared Cider Mug!).
  if (state.beat === 4) {
    state.finaleTimer += dt;
    state.hudProgress = 1.0;

    if (state.finalePhase === "one_wheel") {
      state.trackX = Math.min(TRACK_TOTAL_LENGTH, state.trackX + 118 * dt);
      state.tiltGauge = Math.sin(state.finaleTimer * 14) * 0.62;
      state.wheelAngle += dt * 11;
      if (state.finaleTimer >= 1.05) {
        state.finalePhase = "apple_rain";
        state.finaleTimer = 0;
        state.tiltGauge = 0;
        state.bonkLanded = false;
        audio?.playThud?.();
        spawnRainingApples(state);
        pushCartParticles(state, 168, BASE_GROUND_Y - 14, 24, ["#fad672", "#e59638", "#fff4e2"], 1.3);
      }
      return;
    }

    if (state.finalePhase === "apple_rain") {
      for (const apple of state.fallingApples) {
        if (apple.settled) continue;
        apple.x += apple.vx * dt;
        apple.y += apple.vy * dt;
        apple.vy += 260 * dt;

        if (apple.isHeroBonk && !state.bonkLanded && apple.y >= state.hy - 40) {
          state.bonkLanded = true;
          apple.vy = -88;
          apple.vx = -28;
          state.hitstopTimer = 0.065;
          audio?.playCorkPop?.();
          pushCartParticles(state, state.hx + 2, state.hy - 42, 12, ["#fad672", "#fff4e2", "#f8bcc8"], 0.9);

          if (!state.signatureTriggered) {
            state.signatureTriggered = true;
            const statsObj = helpers?.stats || state._localStats;
            awardFestivalLight(statsObj, "cart");
            const effort = getEffortCelebrationLine(statsObj, "cart", "R.");
            state.heroLine = effort.line;
            state.heroLineTimer = 4.6;
            state.poppyLine = "Hey, nice shot on the driver.";
            state.poppyLineTimer = 3.6;
            state.emoteActor = "both";
            state.emoteIdx = 1;
            state.emoteTimer = 2.6;
            helpers?.onSignature?.({
              id: "cart",
              caption: "Orchard cider run",
              focusX: 146,
              focusY: 168,
              festivalLightId: "cart",
              hardEarned: effort.hardEarned,
            });
            helpers?.onWinCart?.();
          }
        } else if (apple.y >= BASE_GROUND_Y - 3) {
          apple.y = BASE_GROUND_Y - 3;
          if (!apple.bounced) {
            apple.bounced = true;
            apple.vy = -64;
            apple.vx *= 0.55;
          } else {
            apple.settled = true;
            apple.vy = 0;
          }
        }
      }

      if (state.finaleTimer >= 2.5) {
        state.finalePhase = "afterglow";
        state.finaleTimer = 0;
        state.afterglowStep = 0;
        audio?.playMugClink?.();
        state.heroLine = "Okay, cider actually hits right now.";
        state.heroLineTimer = 4.8;
      }
      return;
    }

    if (state.finalePhase === "afterglow") {
      if (state.finaleTimer >= 2.2 && (keys?.has?.("Space") || keys?.has?.("Enter") || keys?.has?.("KeyE"))) {
        state.won = true;
        state.exiting = true;
      } else if (state.finaleTimer >= 9.0) {
        state.won = true;
        state.exiting = true;
      }
      return;
    }
  }

  // Step 5: Active Downhill Stages 1..3 Controls, Physics & L1-L5 Guidance Ladder!
  state.beatTimer += dt;
  const statsObj = helpers?.stats || state._localStats;
  const guidance = evaluateGuidanceLadder(statsObj, "cart", state.beatTimer, state.hintTier);
  state.hintTier = guidance.tier;
  if (guidance.upgraded && guidance.line) {
    state.heroLine = guidance.line;
    state.heroLineTimer = 5.0;
    state.emoteActor = "hero";
    state.emoteIdx = guidance.tier === 3 ? 6 : 3;
    state.emoteTimer = 1.8;
    audio?.playBell?.(guidance.tier);
  }
  if (guidance.shouldStorySave) {
    // L5 Heroic Story Save: R. braces the wheel lever and vaults straight to the next stage!
    audio?.playUpdraftWhoosh?.();
    const nextBeat = Math.min(4, state.beat + 1);
    state.trackX = STAGE_START_X[nextBeat] || TRACK_TOTAL_LENGTH;
    advanceCartStage(state, nextBeat, audio, helpers);
    return;
  }

  const leanLeft = keys?.has?.("KeyA") || keys?.has?.("ArrowLeft");
  const leanRight = keys?.has?.("KeyD") || keys?.has?.("ArrowRight");
  const upPressed = keys?.has?.("KeyW") || keys?.has?.("ArrowUp");
  const downPressed = keys?.has?.("KeyS") || keys?.has?.("ArrowDown");
  const jumpPressed = keys?.has?.("Space") || keys?.has?.("KeyW") || keys?.has?.("ArrowUp");
  const anyInput = Boolean(leanLeft || leanRight || upPressed || downPressed || jumpPressed);

  const compassTick = stepIdleCompass(state.compass, dt, state.trackX, state.introTimer > 0, anyInput);
  if (compassTick.shouldNudge && state.heroLineTimer <= 0.2) {
    state.heroLine =
      state.beat === 2
        ? "Watch the chalk arrows ahead!"
        : "Lean with the turns, hop the logs, duck low branches.";
    state.heroLineTimer = 4.2;
  }

  // Forward downhill speed & wheel spin (snappy 0.55s hillside launch + COMBO TURBO SLIPSTREAM!)
  const launchRamp = state.launchTimer > 0 ? Math.max(0.45, 1 - state.launchTimer / 0.55) : 1.0;
  const turboMult = state.turboTimer > 0 ? 1.26 : 1.0;
  const targetSpeed = (state.beat === 1 ? 142 : state.beat === 2 ? 152 : 164) * launchRamp * turboMult;
  const speedFactor = guidance.shouldAssist ? 0.88 : 1.0;
  state.scrollSpeed = expDamp(state.scrollSpeed, targetSpeed * speedFactor, 3.8, dt);
  state.trackX = Math.min(TRACK_TOTAL_LENGTH, state.trackX + state.scrollSpeed * dt);
  state.wheelAngle += (state.scrollSpeed * dt) / 9.0;
  state.hudProgress = Math.max(0, Math.min(1, state.trackX / TRACK_TOTAL_LENGTH));
  if (state.turboTimer > 0 && Math.random() < 0.55) {
    pushCartParticles(state, 114, state.py - 8, 1, ["#fad672", "#f8bcc8", "#fff4e2"], 0.9);
  }

  // Lane switching in Stage 2 before/inside fork approaches
  if (state.beat === 2) {
    if (upPressed && !downPressed) {
      state.currentLane = "high";
    } else if (downPressed && !upPressed) {
      state.currentLane = "low";
    }
  }

  // Check if currently inside a split fork track
  let activeFork = null;
  for (const fork of FORK_PUZZLES) {
    if (state.trackX >= fork.signX - 180 && state.trackX <= fork.mergeX) {
      activeFork = fork;
      break;
    }
  }
  state.inSplitZone = Boolean(activeFork && state.trackX >= activeFork.splitX && state.trackX <= activeFork.mergeX);

  // Tier 2 R. early true-lane & low-branch callouts!
  if (guidance.shouldAssist && activeFork && state.trackX >= activeFork.signX - 90 && state.trackX < activeFork.splitX - 20) {
    if (state.heroLineTimer <= 0.4) {
      state.heroLine =
        activeFork.trueLane === "high"
          ? "Chalk points up, go high!"
          : "Chalk points down, stay low!";
      state.heroLineTimer = 2.2;
    }
  }

  // Crouch / duck under boughs & tunnel beams (with 0.25s grace timer so brief releases still clear!)
  const duckHeldNow = Boolean(downPressed && (!activeFork || state.trackX > activeFork.splitX + 24));
  state.duckGraceTimer = duckHeldNow ? 0.25 : Math.max(0, (state.duckGraceTimer || 0) - dt);
  state.ducking = duckHeldNow || state.duckGraceTimer > 0;

  // Responsive 120ms Jump Buffer + Coyote Time + fast [S] Air-Drop Smash!
  state.jumpBufferTimer = jumpPressed ? 0.12 : Math.max(0, (state.jumpBufferTimer || 0) - dt);
  state.coyoteTimer = state.cartOnGround ? 0.10 : Math.max(0, (state.coyoteTimer || 0) - dt);
  if ((state.jumpBufferTimer || 0) > 0 && (state.coyoteTimer || 0) > 0) {
    const wheelieBoost = leanLeft ? -18 : 0;
    state.cartVy = -200 + wheelieBoost;
    state.cartOnGround = false;
    state.jumpBufferTimer = 0;
    state.coyoteTimer = 0;
    state.suspVel = -58;
    audio?.playJump?.();
    pushCartParticles(state, 136, state.py, 9, ["#fad672", "#fff4e2", "#f8bcc8"], 0.92);
  }
  if (!state.cartOnGround) {
    const airDropBoost = downPressed ? 380 : 0;
    state.cartOffsetY += state.cartVy * dt;
    state.cartVy += (470 + airDropBoost) * dt;
    if (state.cartOffsetY >= 0) {
      state.cartOffsetY = 0;
      state.cartVy = 0;
      state.cartOnGround = true;
      state.suspVel = downPressed ? 104 : 78;
      pushCartParticles(state, 136, state.py, downPressed ? 12 : 8, ["#e59638", "#78b853", "#fad672"], downPressed ? 1.05 : 0.72);
    }
  }

  // Glowing golden downhill speed boost pads!
  if (!state.boostPadsHit) state.boostPadsHit = {};
  for (const pad of BOOST_PADS) {
    if (!state.boostPadsHit[pad.x] && Math.abs(state.trackX - pad.x) < 24 && state.cartOnGround) {
      state.boostPadsHit[pad.x] = true;
      state.turboTimer = Math.max(state.turboTimer || 0, 1.8);
      state.combo = (state.combo || 0) + 1;
      state.suspVel = -48;
      state.floatingTexts.push({ x: 148, y: state.py - 60, text: "FASTER!", color: "#fad672", life: 0 });
      audio?.playNoteRing?.(5);
      pushCartParticles(state, 130, state.py, 14, ["#fad672", "#f8bcc8", "#fff4e2"], 1.2);
    }
  }

  const targetFloorY = state.inSplitZone ? (state.currentLane === "high" ? HIGH_LANE_Y : LOW_LANE_Y) : BASE_GROUND_Y;
  state.py = Math.max(HIGH_LANE_Y, Math.min(BASE_GROUND_Y, state.py + (targetFloorY - state.py) * Math.min(1, dt * 12.0)));
  state.hy = state.py;

  // Step 6: 2-Wheel Tilt Balance around orchard embankments!
  let activeCurve = null;
  for (const cz of CURVE_ZONES) {
    if (state.trackX >= cz.startX && state.trackX <= cz.endX) {
      activeCurve = cz;
      break;
    }
  }
  const curvePush = activeCurve ? activeCurve.pushDir * (guidance.shouldAssist ? 0.34 : 0.52) : 0;
  const playerLean = (leanRight ? 1 : 0) - (leanLeft ? 1 : 0);
  state.tiltGauge += (curvePush + playerLean * 1.15) * dt;
  if (!activeCurve && playerLean === 0) {
    state.tiltGauge += (0 - state.tiltGauge) * Math.min(1, dt * 3.4);
  } else if (guidance.shouldAssist) {
    state.tiltGauge *= 1 - Math.min(0.45, dt * 0.9);
  }
  if (Math.abs(state.tiltGauge) >= 1.05) {
    triggerCartImpact(state, "CURVE JOLT! LEAN A/D", null, audio, helpers);
  }

  // Step 7: Evaluate Stage 2 Crooked-Sign vs Ground-Chalk Fork Puzzle (jumping over the hay bale clears it!).
  for (const fork of FORK_PUZZLES) {
    if (!state.resolvedForks[fork.id] && state.trackX >= fork.splitX + 56) {
      state.resolvedForks[fork.id] = true;
      if (state.currentLane !== fork.trueLane) {
        if (state.cartOffsetY < -14) {
          // Clean airborne vault over the hay bale!
          state.resolvedForks[`${fork.id}_smashed`] = true;
          state.combo = (state.combo || 0) + 1;
          state.turboTimer = Math.max(state.turboTimer || 0, 1.0);
          state.floatingTexts.push({ x: 148, y: state.py - 56, text: `HAY VAULT x${state.combo}!`, color: "#fad672", life: 0 });
          audio?.playNoteRing?.(Math.min(5, state.combo));
          pushCartParticles(state, 146, state.py - 8, 12, ["#fad672", "#e59638", "#fff4e2"], 0.9);
        } else {
          state.resolvedForks[`${fork.id}_smashed`] = true;
          triggerCartImpact(
            state,
            fork.signCrooked ? "WATCH CHALK OR JUMP!" : "HAY BALE! JUMP OR SWITCH",
            null,
            audio,
            helpers
          );
        }
      } else {
        audio?.playNoteRing?.(2);
        pushCartParticles(state, 152, state.py - 16, 10, ["#fad672", "#fff4e2"], 0.9);
      }
    }
  }

  // Collect floating Golden & Crimson Festival Apples along jump arcs & low duck lines!
  if (Array.isArray(state.apples)) {
    const cartRiderY = state.py + state.cartOffsetY - (state.ducking ? 12 : 28);
    for (const ap of state.apples) {
      if (ap.got) continue;
      if (Math.abs(state.trackX - ap.x) <= 28) {
        const appleY = BASE_GROUND_Y + ap.yOff;
        if (Math.abs(cartRiderY - appleY) <= 32) {
          ap.got = true;
          state.appleScore = (state.appleScore || 0) + (ap.gold ? 2 : 1);
          state.combo = (state.combo || 0) + 1;
          state.turboTimer = Math.max(state.turboTimer || 0, ap.gold ? 1.55 : 0.85);
          state.floatingTexts.push({
            x: 150,
            y: Math.min(cartRiderY - 38, state.py - 74),
            text: ap.gold ? "+2 GOLD!" : "+1 APPLE",
            color: ap.gold ? "#fad672" : "#f8bcc8",
            life: 0,
          });
          audio?.playNoteRing?.(Math.min(5, state.combo));
          pushCartParticles(state, 146, appleY, 10, ap.gold ? ["#fad672", "#fff4e2"] : ["#d83e3b", "#f8bcc8"], 0.95);
        }
      }
    }
  }

  // Step 8: Evaluate Logs, Barrels, Low Apple Boughs, Tunnel Beams & Broken Trestle Gap!
  for (const obs of TRACK_OBSTACLES) {
    if (state.resolvedObstacles[obs.id]) continue;
    if (obs.lane !== "any" && state.inSplitZone && obs.lane !== state.currentLane) continue;

    // Early rustling leaf / rumble telegraph 135px ahead!
    if (!obs._warned && state.trackX >= obs.x - 135 && state.trackX < obs.x) {
      obs._warned = true;
      if (obs.kind === "bough" || obs.kind === "tunnel_beam") {
        audio?.playGustWarn?.();
        if (guidance.shouldAssist && state.heroLineTimer <= 0.3) {
          state.heroLine = "Low branch right ahead!";
          state.heroLineTimer = 1.6;
        }
      }
    }

    if (obs.kind === "trestle_gap") {
      if (state.trackX >= obs.x + 18 && state.trackX <= obs.x + obs.gapWidth - 14) {
        if (state.cartOffsetY > -4) {
          state.resolvedObstacles[obs.id] = true;
          triggerCartReset(state, "TRESTLE GAP! [SPACE] AT RAMP!", audio, helpers);
          return;
        }
      } else if (state.trackX > obs.x + obs.gapWidth) {
        state.resolvedObstacles[obs.id] = true;
        audio?.playNoteRing?.(5);
      }
      continue;
    }

    if (Math.abs(state.trackX - obs.x) <= 18) {
      if (obs.kind === "log" || obs.kind === "barrel") {
        if (state.cartOffsetY > -11) {
          triggerCartImpact(state, "BARREL BUMP! SPACE HOP", obs.id, audio, helpers);
        } else {
          state.resolvedObstacles[obs.id] = "cleared";
          state.combo = (state.combo || 0) + 1;
          state.turboTimer = Math.max(state.turboTimer || 0, 1.0);
          state.floatingTexts.push({ x: 148, y: state.py - 56, text: `CLEAN HOP x${state.combo}!`, color: "#fad672", life: 0 });
          audio?.playNoteRing?.(Math.min(5, state.combo));
        }
      } else if (obs.kind === "bough" || obs.kind === "tunnel_beam") {
        if (!state.ducking) {
          triggerCartImpact(state, "LOW BOUGH! HOLD S DUCK", obs.id, audio, helpers);
        } else {
          state.resolvedObstacles[obs.id] = "cleared";
          state.combo = (state.combo || 0) + 1;
          state.turboTimer = Math.max(state.turboTimer || 0, 1.15);
          state.floatingTexts.push({ x: 148, y: state.py - 46, text: `CLEAN DUCK x${state.combo}!`, color: "#b6d86c", life: 0 });
          audio?.playNoteRing?.(Math.min(5, state.combo));
        }
      }
    }
  }

  // Step 9: Stage milestone transitions along the 4680px downhill orchard!
  if (state.beat === 1 && state.trackX >= STAGE_START_X[2]) {
    advanceCartStage(state, 2, audio, helpers);
  } else if (state.beat === 2 && state.trackX >= STAGE_START_X[3]) {
    advanceCartStage(state, 3, audio, helpers);
  } else if (state.beat === 3 && state.trackX >= STAGE_START_X[4]) {
    advanceCartStage(state, 4, audio, helpers);
  }
  clampChapterActor(state, "trackX", "py", "cartTilt", "cartVy", { minX: 0, maxX: TRACK_TOTAL_LENGTH, minY: 20, maxY: LOW_LANE_Y + 24, maxAbsVx: 2.0, maxAbsVy: 460 }, 0, LOW_LANE_Y);
}

function drawSpokedWheel(ctx, cx, cy, radius, angle, damaged = false) {
  // Handcrafted #1b1224-outlined iron-rimmed oak wagon wheel with rotating spokes (+ bent rim wobble when damaged!).
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy + (damaged ? Math.round(Math.sin(angle * 2) * 1.4) : 0)));
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(0, 0, radius + 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Iron tire outer band
  ctx.fillStyle = damaged ? "#5c5360" : "#484556";
  ctx.beginPath();
  ctx.arc(0, 0, radius + 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Warm oak felloe ring
  ctx.fillStyle = damaged ? "#6e3e2f" : "#8e5538";
  ctx.beginPath();
  ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#261724";
  ctx.beginPath();
  ctx.arc(0, 0, radius - 2.6, 0, Math.PI * 2);
  ctx.fill();

  const spokeCount = damaged ? 3 : 4;
  ctx.strokeStyle = damaged ? "#b07d50" : "#dfb173";
  ctx.lineWidth = 1.4;
  for (let spoke = 0; spoke < spokeCount; spoke++) {
    const a = angle + (spoke * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * -(radius - 2.2), Math.sin(a) * -(radius - 2.2));
    ctx.lineTo(Math.cos(a) * (radius - 2.2), Math.sin(a) * (radius - 2.2));
    ctx.stroke();
  }
  // Brass axle cap
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -2, 5, 5);
  ctx.fillStyle = damaged ? "#b88a54" : "#fad672";
  ctx.fillRect(-1, -1, 3, 3);
  ctx.restore();
}

export function drawCartChapter(
  ctx,
  state,
  imgs,
  styledPoppyImg,
  time,
  virtualW,
  virtualH,
  drawPixelText,
  activeBubbles,
  herName = "Poppy",
  yourName = "R."
) {
  if (!state) return;
  const sceneOffsetX = Math.round((virtualW - 480) * 0.5);
  const shakeAmp = state.shakeTimer > 0 ? Math.max(1.5, (state.shakeTimer / 0.38) * 4.2) : 0;
  const shakeX = shakeAmp > 0 ? Math.round(Math.sin(time * 58) * shakeAmp) : 0;
  const shakeY = shakeAmp > 0 ? Math.round(Math.cos(time * 50) * shakeAmp) : 0;

  // Step 1: Composite ORIGINAL sky_sunset.png, clouds, bg_orchard.png, and real apple_tree.png sprites!
  if (imgs?.skySunset) {
    ctx.drawImage(imgs.skySunset, 0, 0, virtualW, virtualH);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, virtualH);
    skyGrad.addColorStop(0.0, "#3b467a");
    skyGrad.addColorStop(0.35, "#b56c84");
    skyGrad.addColorStop(0.7, "#f09b7c");
    skyGrad.addColorStop(1.0, "#fce4bc");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
  if (imgs?.clouds) {
    const cloudOff = -(((Math.round(state.trackX * 0.08 + time * 4) % imgs.clouds.width) + imgs.clouds.width) % imgs.clouds.width);
    for (let cx = cloudOff; cx < virtualW + imgs.clouds.width; cx += imgs.clouds.width) {
      ctx.drawImage(imgs.clouds, cx, 0, imgs.clouds.width, virtualH);
    }
  }

  ctx.save();
  ctx.translate(sceneOffsetX + shakeX, shakeY);
  const visLeftX = -sceneOffsetX - 96;
  const visRightX = virtualW - sceneOffsetX + 96;

  // Rolling painted autumn orchard parallax hills tiled edge-to-edge across ultrawide screens!
  if (imgs?.bgOrchard) {
    const ow = imgs.bgOrchard.width;
    const oOff = -(((Math.round(state.trackX * 0.24) % ow) + ow) % ow);
    const oStart = Math.floor((visLeftX - oOff) / ow) * ow + oOff;
    for (let ox = oStart; ox < visRightX + ow; ox += ow) {
      ctx.drawImage(imgs.bgOrchard, ox, BASE_GROUND_Y - 134);
    }
  } else {
    const hillScroll = (state.trackX * 0.22) % 240;
    ctx.fillStyle = "#5f7a58";
    for (let hx = Math.floor(visLeftX / 120) * 120 - 120; hx < visRightX + 240; hx += 120) {
      const screenHx = Math.round(hx - hillScroll);
      ctx.beginPath();
      ctx.arc(screenHx + 60, 212, 74, Math.PI, 0);
      ctx.fill();
    }
  }

  // Real painted apple_tree.png sprites scrolling at 0.55x parallax + cedar orchard fence rails!
  const treeScroll = (state.trackX * 0.55) % 148;
  for (let tx = Math.floor(visLeftX / 148) * 148 - 148; tx < visRightX + 148; tx += 148) {
    const sx = Math.round(tx - treeScroll);
    if (imgs?.appleTree) {
      ctx.drawImage(imgs.appleTree, sx - 12, BASE_GROUND_Y - 104);
    } else {
      ctx.fillStyle = "#4f2e2b";
      ctx.fillRect(sx + 22, 146, 9, 58);
      ctx.fillStyle = "#538a46";
      ctx.beginPath();
      ctx.arc(sx + 26, 134, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const fenceScroll = (state.trackX * 0.85) % 48;
  for (let fx = Math.floor(visLeftX / 48) * 48 - 48; fx < visRightX + 48; fx += 48) {
    const sx = Math.round(fx - fenceScroll);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(sx, BASE_GROUND_Y - 16, 48, 3);
    ctx.fillRect(sx, BASE_GROUND_Y - 9, 48, 3);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(sx, BASE_GROUND_Y - 15, 48, 2);
    ctx.fillRect(sx, BASE_GROUND_Y - 8, 48, 2);
    ctx.fillRect(sx + 2, BASE_GROUND_Y - 20, 4, 20);
  }

  // Step 2: Draw Orchard Turf & Dirt Track flush beneath the cart wheels across full viewport!
  const worldToScreenX = (wx) => Math.round(140 + (wx - state.trackX));
  const roadOff = -(((Math.round(state.trackX) % 16) + 16) % 16);
  const rxStart = Math.floor((visLeftX - roadOff) / 16) * 16 + roadOff;
  for (let rx = rxStart; rx < visRightX + 16; rx += 16) {
    const tx = Math.floor((rx + state.trackX) / 16);
    const col = 1 + (Math.abs(tx * 7) % 6);
    if (imgs?.tiles) {
      ctx.drawImage(imgs.tiles, col * 16, 0, 16, 16, rx, BASE_GROUND_Y + 2, 16, 16);
    } else {
      ctx.fillStyle = "#47783e";
      ctx.fillRect(rx, BASE_GROUND_Y + 2, 16, 16);
    }
    if (imgs?.groundStrata) {
      const subX = (((tx % 16) + 16) % 16) * 16;
      ctx.drawImage(imgs.groundStrata, subX, 0, 16, 64, rx, BASE_GROUND_Y + 18, 16, 64);
    } else {
      ctx.fillStyle = "#704832";
      ctx.fillRect(rx, BASE_GROUND_Y + 18, 16, 64);
    }
  }
  ctx.fillStyle = "rgba(184, 132, 92, 0.72)";
  ctx.fillRect(visLeftX, BASE_GROUND_Y + 1, visRightX - visLeftX, 5);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(visLeftX, BASE_GROUND_Y + 6, visRightX - visLeftX, 1);

  // Draw Stage 2 Fork Puzzles: Wooden Signpost (crooked if wind-spun!) + TRUE White Ground-Chalk Arrow!
  for (const fork of FORK_PUZZLES) {
    const signSx = worldToScreenX(fork.signX);
    const splitSx = worldToScreenX(fork.splitX);
    const mergeSx = worldToScreenX(fork.mergeX);

    if (mergeSx > -90 && signSx < 560) {
      // Angled wooden ramp connecting ground track smoothly up onto High Lane trestle!
      ctx.fillStyle = "#1b1224";
      ctx.beginPath();
      ctx.moveTo(splitSx - 42, BASE_GROUND_Y);
      ctx.lineTo(splitSx, HIGH_LANE_Y - 2);
      ctx.lineTo(splitSx, HIGH_LANE_Y + 7);
      ctx.lineTo(splitSx - 28, BASE_GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d9a86c";
      ctx.beginPath();
      ctx.moveTo(splitSx - 38, BASE_GROUND_Y);
      ctx.lineTo(splitSx, HIGH_LANE_Y);
      ctx.lineTo(splitSx, HIGH_LANE_Y + 5);
      ctx.lineTo(splitSx - 26, BASE_GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // High lane raised wooden orchard trestle deck (slim cedar posts + open daylight below so Low Lane NEVER looks buried in dirt!).
      const highLen = Math.max(10, mergeSx - splitSx);
      for (let lx = 0; lx < highLen; lx += 48) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(splitSx + lx + 8, HIGH_LANE_Y + 6, 5, BASE_GROUND_Y - HIGH_LANE_Y - 6);
        ctx.fillStyle = "#6e4730";
        ctx.fillRect(splitSx + lx + 9, HIGH_LANE_Y + 6, 3, BASE_GROUND_Y - HIGH_LANE_Y - 6);
      }
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(splitSx - 1, HIGH_LANE_Y - 3, highLen + 2, 11);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(splitSx, HIGH_LANE_Y - 1, highLen, 8);
      for (let lx = 0; lx < highLen; lx += 16) {
        const segW = Math.min(16, highLen - lx);
        if (imgs?.tiles) {
          const col = lx === 0 ? 0 : lx + 16 >= highLen ? 7 : 1 + (Math.abs(Math.floor(lx / 16) * 5) % 6);
          ctx.drawImage(imgs.tiles, col * 16, 0, segW, 8, splitSx + lx, HIGH_LANE_Y - 3, segW, 8);
        } else {
          ctx.fillStyle = "#78b853";
          ctx.fillRect(splitSx + lx, HIGH_LANE_Y - 3, segW, 5);
        }
      }

      // Blocked wrong-lane haystack obstacle (bursts into scattered straw wisps if smashed through!)
      const blockedY = fork.trueLane === "high" ? LOW_LANE_Y : HIGH_LANE_Y;
      const haySx = splitSx + 58;
      if (state.resolvedForks[`${fork.id}_smashed`]) {
        ctx.fillStyle = "#e59638";
        ctx.fillRect(haySx - 18, blockedY - 5, 10, 4);
        ctx.fillRect(haySx + 4, blockedY - 6, 12, 4);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(haySx - 6, blockedY - 8, 8, 3);
      } else if (imgs?.hayBale) {
        ctx.drawImage(imgs.hayBale, haySx - 16, blockedY - 20);
      } else {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(haySx - 15, blockedY - 21, 30, 22);
        ctx.fillStyle = "#e59638";
        ctx.fillRect(haySx - 13, blockedY - 19, 26, 18);
      }

      // Signpost + wobbling wooden arrow vs TRUE white ground-chalk arrow!
      if (signSx > -40 && signSx < 520) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(signSx - 3, BASE_GROUND_Y - 38, 6, 38);
        ctx.fillStyle = "#864f3b";
        ctx.fillRect(signSx - 2, BASE_GROUND_Y - 37, 4, 36);

        ctx.save();
        ctx.translate(signSx, BASE_GROUND_Y - 32);
        const wobble = fork.signCrooked ? Math.sin(time * 7.5) * 0.34 + 0.28 : 0;
        ctx.rotate(wobble);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(-15, -7, 30, 14);
        ctx.fillStyle = "#d9a86c";
        ctx.fillRect(-13, -5, 26, 10);
        if (drawPixelText) {
          drawPixelText(ctx, -10, -3, fork.signPointsTo === "high" ? "UP ^" : "DN v", "#1b1224");
        }
        ctx.restore();

        // Loose nail sparks on crooked sign so her eye catches the trick!
        if (fork.signCrooked) {
          ctx.fillStyle = "#fad672";
          ctx.fillRect(signSx - 8, BASE_GROUND_Y - 43, 2, 2);
          ctx.fillRect(signSx + 7, BASE_GROUND_Y - 41, 2, 2);
        }

        // TRUE White Ground-Chalk Arrow painted directly on the stone slab at the post base!
        ctx.fillStyle = "#4c4d66";
        ctx.fillRect(signSx - 16, BASE_GROUND_Y - 3, 32, 9);
        ctx.fillStyle = "#fff4e2";
        if (fork.trueLane === "high") {
          // Crisp upward chalk arrow
          ctx.fillRect(signSx - 2, BASE_GROUND_Y - 1, 4, 6);
          ctx.fillRect(signSx - 6, BASE_GROUND_Y, 12, 2);
          ctx.fillRect(signSx - 4, BASE_GROUND_Y - 2, 8, 2);
        } else {
          // Crisp downward chalk arrow
          ctx.fillRect(signSx - 2, BASE_GROUND_Y - 2, 4, 6);
          ctx.fillRect(signSx - 6, BASE_GROUND_Y + 2, 12, 2);
          ctx.fillRect(signSx - 4, BASE_GROUND_Y + 4, 8, 2);
        }
      }
    }
  }

  // Draw glowing golden downhill speed boost strips along the orchard turf!
  for (const pad of BOOST_PADS) {
    const pxPad = worldToScreenX(pad.x);
    if (pxPad < -36 || pxPad > 520) continue;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(pxPad - 18, BASE_GROUND_Y - 4, 36, 7);
    ctx.fillStyle = state.boostPadsHit?.[pad.x] ? "#78b853" : "#fad672";
    ctx.fillRect(pxPad - 16, BASE_GROUND_Y - 3, 32, 4);
    if (drawPixelText && !state.boostPadsHit?.[pad.x]) {
      drawPixelText(ctx, pxPad - 10, BASE_GROUND_Y - 12, ">>>", "#fad672", "#1b1224");
    }
  }

  // Catchable glowing Golden & Crimson Festival Apples along jump arcs & low duck lanes!
  if (Array.isArray(state.apples)) {
    for (const ap of state.apples) {
      if (ap.got) continue;
      const ax = worldToScreenX(ap.x);
      if (ax < -20 || ax > 520) continue;
      const ay = Math.round(BASE_GROUND_Y + ap.yOff + Math.sin(time * 4.5 + ap.x * 0.05) * 3);
      if (ap.gold) {
        ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
        ctx.beginPath();
        ctx.arc(ax, ay, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(ax - 4, ay - 4, 9, 9);
      ctx.fillStyle = ap.gold ? "#fad672" : "#d83e3b";
      ctx.fillRect(ax - 3, ay - 3, 7, 7);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(ax - 2, ay - 2, 2, 2);
      ctx.fillStyle = "#78b853";
      ctx.fillRect(ax, ay - 6, 3, 2);
    }
  }

  // Painted dirt chevron curve indicators tucked on the dirt cross-section below the wheels (never overlaps riders or bubbles!).
  for (const cz of CURVE_ZONES) {
    if (state.trackX >= cz.startX - 130 && state.trackX <= cz.endX) {
      const chevX = Math.max(48, Math.min(432, Math.round(worldToScreenX(Math.max(cz.startX, state.trackX + 54)))));
      if (drawPixelText) {
        const leanLbl = cz.pushDir > 0 ? "<< LEAN [A]" : "LEAN [D] >>";
        const lw = leanLbl.length * 4 + 10;
        const pillY = BASE_GROUND_Y + 14;
        ctx.fillStyle = "rgba(27, 18, 36, 0.90)";
        ctx.fillRect(Math.round(chevX - lw * 0.5), pillY, lw, 10);
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(chevX - lw * 0.5) + 0.5, pillY + 0.5, lw - 1, 9);
        drawPixelText(ctx, Math.round(chevX - leanLbl.length * 2), pillY + 3, leanLbl, "#fad672", "#1b1224");
      }
    }
  }

  // Step 3: Draw Logs, Barrels, High-Arched Boughs, Mill Tunnel Beams & Trestle Ramp Gap!
  for (const obs of TRACK_OBSTACLES) {
    const osx = worldToScreenX(obs.x);
    if (osx < -140 || osx > 560) continue;
    const laneY = obs.lane === "high" ? HIGH_LANE_Y : BASE_GROUND_Y;

    if (obs.kind === "log" || obs.kind === "barrel") {
      if (state.resolvedObstacles[obs.id] === "smashed") {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(osx - 15, laneY - 5, 11, 4);
        ctx.fillRect(osx + 3, laneY - 6, 10, 4);
        ctx.fillStyle = obs.kind === "barrel" ? "#a85d3c" : "#6e4730";
        ctx.fillRect(osx - 14, laneY - 4, 9, 2);
        ctx.fillRect(osx + 4, laneY - 5, 8, 2);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(osx - 3, laneY - 4, 5, 2);
      } else {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(osx - 10, laneY - 16, 20, 16);
        ctx.fillStyle = obs.kind === "barrel" ? "#a85d3c" : "#6e4730";
        ctx.fillRect(osx - 8, laneY - 14, 16, 13);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(osx - 8, laneY - 10, 16, 2);
        if (obs.kind === "log") {
          ctx.fillStyle = "#78b853";
          ctx.fillRect(osx - 6, laneY - 15, 7, 2);
        }
      }
    } else if (obs.kind === "bough" || obs.kind === "tunnel_beam") {
      // Lift timber arches & leafy apple boughs gracefully clear above head height with crimson pennant warning!
      const beamY = laneY - 56;
      if (obs.kind === "tunnel_beam") {
        // Side timber gantry pillars flanking behind the beam
        ctx.fillStyle = "#3a2328";
        ctx.fillRect(osx - 24, beamY - 2, 4, 52);
        ctx.fillRect(osx + 20, beamY - 2, 4, 52);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(osx - 26, beamY - 13, 52, 14);
        ctx.fillStyle = "#6e4730";
        ctx.fillRect(osx - 24, beamY - 11, 48, 10);
        ctx.fillStyle = "#d9a86c";
        ctx.fillRect(osx - 22, beamY - 8, 44, 2);
        // Fluttering crimson warning ribbon underneath
        const pennWave = Math.round(Math.sin(time * 9 + obs.x) * 2);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(osx - 16, beamY + 1, 3, 5 + pennWave * 0.4);
        ctx.fillRect(osx + 13, beamY + 1, 3, 5 - pennWave * 0.4);
      } else {
        // Real thick brown orchard limb extending off to the right edge so the bough NEVER looks like a floating brick!
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(osx + 14, beamY - 6, 40, 6);
        ctx.fillStyle = "#6e4730";
        ctx.fillRect(osx + 14, beamY - 5, 38, 4);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(osx - 25, beamY - 11, 50, 12);
        ctx.fillStyle = "#47783e";
        ctx.fillRect(osx - 23, beamY - 9, 46, 8);
        ctx.fillStyle = "#78b853";
        ctx.fillRect(osx - 18, beamY - 9, 36, 3);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(osx - 11, beamY - 3, 4, 4);
        ctx.fillRect(osx + 7, beamY - 4, 4, 4);
      }
      if (drawPixelText) {
        ctx.fillStyle = "rgba(27, 18, 36, 0.90)";
        ctx.fillRect(osx - 19, beamY - 29, 38, 10);
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 1;
        ctx.strokeRect(osx - 18.5, beamY - 28.5, 37, 9);
        drawPixelText(ctx, osx - 16, beamY - 26, "DUCK!", "#fad672", "#1b1224");
      }
    } else if (obs.kind === "trestle_gap") {
      // Handcrafted 16-bit broken orchard trestle ravine (depth gradient, cliff walls, snapped beams, river mist & timber ramp!).
      const gapTop = BASE_GROUND_Y;
      const gapH = Math.max(66, virtualH - gapTop + 4);
      const gapGrad = ctx.createLinearGradient(0, gapTop, 0, gapTop + gapH);
      gapGrad.addColorStop(0.0, "#6d526e");
      gapGrad.addColorStop(0.32, "#3c3252");
      gapGrad.addColorStop(0.75, "#232842");
      gapGrad.addColorStop(1.0, "#3a5a78");
      ctx.fillStyle = gapGrad;
      ctx.fillRect(osx, gapTop, obs.gapWidth, gapH);

      // Distant misty ridge silhouettes peeking behind the broken gorge opening
      ctx.fillStyle = "rgba(182, 128, 148, 0.32)";
      ctx.beginPath();
      ctx.moveTo(osx, gapTop + 26);
      ctx.lineTo(osx + Math.round(obs.gapWidth * 0.28), gapTop + 10);
      ctx.lineTo(osx + Math.round(obs.gapWidth * 0.56), gapTop + 22);
      ctx.lineTo(osx + Math.round(obs.gapWidth * 0.84), gapTop + 12);
      ctx.lineTo(osx + obs.gapWidth, gapTop + 24);
      ctx.lineTo(osx + obs.gapWidth, gapTop + gapH);
      ctx.lineTo(osx, gapTop + gapH);
      ctx.closePath();
      ctx.fill();

      // Shimmering creek far below in the valley floor + drifting warm mist bands
      ctx.fillStyle = "#5b92b5";
      ctx.fillRect(osx + 2, gapTop + gapH - 12, obs.gapWidth - 4, 12);
      ctx.fillStyle = "#c9ebf2";
      for (let rx = 8; rx < obs.gapWidth - 14; rx += 22) {
        const waveShift = Math.round(Math.sin(time * 3 + rx) * 2);
        ctx.fillRect(osx + rx + waveShift, gapTop + gapH - 9, 9, 2);
      }
      for (let mi = 0; mi < 3; mi++) {
        const mx = osx + ((mi * 38 + Math.round(time * 10)) % Math.max(40, obs.gapWidth - 28));
        ctx.fillStyle = "rgba(255, 232, 214, 0.24)";
        ctx.fillRect(mx, gapTop + 34 + mi * 8, 28, 5);
      }

      // Snapped timber trestle bridge stubs & diagonal cross-braces extending from both cliffs
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(osx, gapTop - 2, 18, 9);
      ctx.fillRect(osx + obs.gapWidth - 18, gapTop - 2, 18, 9);
      ctx.fillStyle = "#7a442d";
      ctx.fillRect(osx, gapTop, 15, 5);
      ctx.fillRect(osx + obs.gapWidth - 15, gapTop, 15, 5);
      ctx.fillStyle = "#c89442";
      ctx.fillRect(osx, gapTop, 13, 2);
      ctx.fillRect(osx + obs.gapWidth - 13, gapTop, 13, 2);
      // Angled timber trestle pilings plunging into the mist
      ctx.strokeStyle = "#1b1224";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(osx + 6, gapTop + 4);
      ctx.lineTo(osx + 16, gapTop + 48);
      ctx.moveTo(osx + obs.gapWidth - 6, gapTop + 4);
      ctx.lineTo(osx + obs.gapWidth - 16, gapTop + 48);
      ctx.stroke();
      ctx.strokeStyle = "#6e4730";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Solid mossy stone cliff abutments anchoring left & right edges cleanly into the turf
      for (const [cx0, isLeftSide] of [[osx - 9, true], [osx + obs.gapWidth - 2, false]]) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(cx0, gapTop - 1, 11, gapH + 2);
        ctx.fillStyle = "#483a4d";
        ctx.fillRect(cx0 + (isLeftSide ? 1 : 2), gapTop + 1, 8, gapH);
        ctx.fillStyle = "#70607c";
        ctx.fillRect(cx0 + (isLeftSide ? 6 : 2), gapTop + 2, 3, gapH - 4);
        ctx.fillStyle = "#48745e";
        ctx.fillRect(cx0, gapTop - 1, 11, 5);
        ctx.fillStyle = "#78b853";
        ctx.fillRect(cx0 + 1, gapTop - 1, 9, 2);
      }

      // Handcrafted outlined timber launch ramp with bright gold chevrons on the left lip
      ctx.fillStyle = "#1b1224";
      ctx.beginPath();
      ctx.moveTo(osx - 30, BASE_GROUND_Y + 2);
      ctx.lineTo(osx + 1, BASE_GROUND_Y - 12);
      ctx.lineTo(osx + 1, BASE_GROUND_Y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#8a4d32";
      ctx.beginPath();
      ctx.moveTo(osx - 26, BASE_GROUND_Y + 1);
      ctx.lineTo(osx - 1, BASE_GROUND_Y - 10);
      ctx.lineTo(osx - 1, BASE_GROUND_Y + 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(osx - 26, BASE_GROUND_Y);
      ctx.lineTo(osx - 1, BASE_GROUND_Y - 10);
      ctx.stroke();
      if (drawPixelText) {
        ctx.fillStyle = "rgba(27, 18, 36, 0.90)";
        ctx.fillRect(osx - 39, BASE_GROUND_Y - 46, 58, 10);
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 1;
        ctx.strokeRect(osx - 38.5, BASE_GROUND_Y - 45.5, 57, 9);
        drawPixelText(ctx, osx - 36, BASE_GROUND_Y - 43, "JUMP [SPACE]!", "#fad672", "#1b1224");
      }
    }
  }

  // Stage 4 Orchard Granny & Golden Hay Buffer parked cleanly right of the cart (ZERO overlap with Poppy!).
  const finishSx = worldToScreenX(TRACK_TOTAL_LENGTH);
  if (finishSx < 540) {
    const hayX = Math.max(138 + 38, finishSx + 30);
    if (imgs?.hayBale) {
      ctx.drawImage(imgs.hayBale, hayX, BASE_GROUND_Y - 22);
      ctx.drawImage(imgs.hayBale, hayX + 18, BASE_GROUND_Y - 22);
    } else {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(hayX, BASE_GROUND_Y - 24, 46, 24);
      ctx.fillStyle = "#c98b32";
      ctx.fillRect(hayX + 2, BASE_GROUND_Y - 22, 42, 20);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(hayX + 2, BASE_GROUND_Y - 21, 42, 5);
      ctx.fillRect(hayX + 4, BASE_GROUND_Y - 12, 38, 2);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(hayX + 12, BASE_GROUND_Y - 22, 2, 20);
      ctx.fillRect(hayX + 32, BASE_GROUND_Y - 22, 2, 20);
    }
    if (imgs?.villagers) {
      ctx.drawImage(imgs.villagers, 0, 0, 48, 48, Math.max(138 + 74, finishSx + 74), BASE_GROUND_Y - 42, 48, 48);
    }
  }

  // Step 4: Draw the Wooden 2-Wheel Festival Cider Cart, Spring Suspension, Speed Lines, Poppy & R.!
  if (state.turboTimer > 0 && state.beat < 4) {
    ctx.strokeStyle = "rgba(250, 214, 114, 0.45)";
    ctx.lineWidth = 1;
    for (let sl = 0; sl < 5; sl++) {
      const sy = 128 + sl * 15;
      const sx0 = ((480 - ((time * 280 + sl * 97) % 520)));
      ctx.beginPath();
      ctx.moveTo(sx0, sy);
      ctx.lineTo(sx0 + 28, sy);
      ctx.stroke();
    }
  }
  const cartCenterX = 138;
  const hurtJoltY = state.hurtTimer > 0 ? Math.round(Math.sin(time * 38) * 2) : 0;
  const wheelGroundY = Math.round(state.py + state.cartOffsetY + hurtJoltY);
  const clampedSusp = Math.max(-3, Math.min(3, Math.round(state.suspOffset || 0)));
  const cartBaseY = wheelGroundY + clampedSusp;
  const cartRot = Math.max(-0.18, Math.min(0.18, state.tiltGauge * 0.18 + (state.hurtTimer > 0 ? Math.sin(time * 32) * 0.06 : 0) + (!state.cartOnGround ? -0.07 : 0)));

  // Soft contact shadow planted flat on the dirt track beneath both spinning wheels!
  const airLift = Math.max(0, -state.cartOffsetY);
  const shadowW = Math.max(24, 58 - Math.round(airLift * 0.55));
  ctx.fillStyle = "rgba(27, 18, 36, 0.34)";
  ctx.fillRect(cartCenterX - Math.round(shadowW * 0.5), Math.round(state.py) - 1, shadowW, 4);

  // Damage level derived strictly from remaining barrel shields (3=mint, 2=scuffed, 1=battered, 0=cracked!).
  const intactShields = Math.max(0, Math.min(3, state.shields ?? 3));
  const damageLevel = 3 - intactShields;

  // Smoke puffs trailing off battered cart (damage >= 2)
  if (damageLevel >= 2 && state.beat < 4 && Math.random() < (damageLevel >= 3 ? 0.45 : 0.25)) {
    state.sparks.push({
      x: cartCenterX + 26,
      y: cartBaseY - 22,
      vx: -38 - Math.random() * 20,
      vy: -18 - Math.random() * 14,
      size: damageLevel >= 3 ? 4 : 3,
      color: Math.random() < 0.35 && damageLevel >= 2 ? "#e59638" : "#6c6578",
      life: 0,
      maxLife: 0.48,
    });
  }

  // Handcrafted iron leaf-springs & undercarriage chassis linking wheel hubs cleanly into wagon bed.
  const wheelHubY = wheelGroundY - 6;
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cartCenterX - 19, wheelHubY);
  ctx.quadraticCurveTo(cartCenterX, wheelHubY + 2, cartCenterX + 19, wheelHubY);
  ctx.moveTo(cartCenterX - 18, wheelHubY);
  ctx.lineTo(cartCenterX - 16, cartBaseY - 13);
  ctx.moveTo(cartCenterX + 18, wheelHubY);
  ctx.lineTo(cartCenterX + 16, cartBaseY - 13);
  ctx.stroke();
  ctx.strokeStyle = "#524c60";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(cartCenterX, cartBaseY - 10);
  ctx.rotate(cartRot + (damageLevel >= 2 ? 0.035 : 0));
  if (state.invulnTimer > 0 && Math.floor(time * 12) % 2 === 0) {
    ctx.globalAlpha = 0.78;
  }

  drawActorBacklightRim(ctx, 0, 10, 0.85);

  // Flowing wind-blown scarves BEHIND each rider (never cutting horizontally across Poppy's neck!).
  const scarfLen = Math.max(6, Math.min(16, Math.round(state.scrollSpeed * 0.075)));
  const scarfWave = Math.round(Math.sin(state.poppyScarfWave || time * 9) * 2.5);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-35 - scarfLen, (state.ducking ? -22 : -32) + scarfWave, scarfLen, 2);
  ctx.fillStyle = "#e5a64e";
  ctx.fillRect(-33 - Math.round(scarfLen * 0.85), (state.ducking ? -19 : -28) - scarfWave, Math.round(scarfLen * 0.85), 2);

  // Wooden wagon back-panel & side rails layered behind the riders
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-33, -24, 66, 20);
  ctx.fillStyle = "#593424";
  ctx.fillRect(-31, -22, 62, 16);

  // Oak cider cask strapped to rear of wagon + apple heap sized to remaining shields!
  if (intactShields >= 1) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(-30, -28, 12, 12);
    ctx.fillStyle = "#9c5636";
    ctx.fillRect(-29, -27, 10, 10);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(-29, -24, 10, 1);
    ctx.fillRect(-29, -20, 10, 1);
  }
  const applePile = intactShields >= 3
    ? [[8, -26, "#d83e3b"], [14, -27, "#fad672"], [20, -25, "#d83e3b"], [11, -23, "#c42f2d"], [17, -23, "#e88b3a"]]
    : intactShields === 2
      ? [[10, -25, "#d83e3b"], [16, -24, "#fad672"], [13, -22, "#c42f2d"]]
      : [[14, -24, "#d83e3b"]];
  for (const [ax, ay, col] of applePile) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ax - 1, ay - 1, 7, 6);
    ctx.fillStyle = col;
    ctx.fillRect(ax, ay, 5, 4);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(ax + 1, ay, 1, 1);
  }

  const lightCount = Array.isArray(state._localStats?.memory?.festivalLights)
    ? state._localStats.memory.festivalLights.length
    : 3;

  // Use coupleDuet Row 3 col 7..9 for strong left/right cart leans & comic apple-on-R.'s-head bonk!
  const showBonkPose = state.beat === 4 && (state.bonkLanded || state.finalePhase === "afterglow");
  const showHardLean = !state.ducking && state.highFiveTimer <= 0 && Math.abs(state.tiltGauge) >= 0.28;

  if ((showBonkPose || showHardLean) && imgs?.coupleDuet) {
    const duetCol = showBonkPose ? 9 : state.tiltGauge < 0 ? 7 : 8;
    ctx.drawImage(imgs.coupleDuet, duetCol * 64, 3 * 56, 64, 56, -32, -56, 64, 56);
    drawFestivalBackLantern(ctx, lightCount, false, time);
  } else {
    // Individual expressive Poppy & R. riding INSIDE the wagon walls!
    if (state.highFiveTimer > 0 && imgs?.interactExt) {
      ctx.drawImage(imgs.interactExt, 9 * 48, 3 * 48, 48, 48, -36, -52, 48, 48);
      ctx.drawImage(imgs.interactExt, 9 * 48, 2 * 48, 48, 48, -10, -52, 48, 48);
    } else {
      const isHurt = state.hurtTimer > 0;
      if (isHurt && imgs?.companionAction) {
        ctx.drawImage(imgs.companionAction, 11 * 48, 0, 48, 48, -38, -52, 48, 48);
      } else if (imgs?.companion) {
        const heroCol = isHurt ? 6 : state.ducking ? 5 : 2;
        ctx.drawImage(imgs.companion, heroCol * 48, 0, 48, 48, -38, -52, 48, 48);
      }
      const poppySheet = styledPoppyImg || imgs?.poppy;
      if (poppySheet) {
        const pRow = isHurt ? 5 : state.ducking ? 4 : 0;
        const pCol = isHurt ? 4 : state.ducking ? 0 : Math.floor((state.trackX * 0.045)) % 3;
        ctx.drawImage(poppySheet, pCol * 48, pRow * 48, 48, 48, -10, -52, 48, 48);
      }
    }
    drawFestivalBackLantern(ctx, lightCount, state.ducking, time);
  }

  // Handcrafted FOREGROUND wagon side-wall (3 oak planks, iron straps, curved front dash, bunting & lantern!)
  // Rear slanted tailgate & forward pull-shafts
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-35, -24, 5, 19);
  ctx.fillRect(30, -22, 6, 17);
  ctx.fillStyle = "#7a442d";
  ctx.fillRect(-34, -23, 3, 17);
  ctx.fillRect(31, -21, 4, 15);
  // Forward curved wooden wagon shafts
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(34, -12, 12, 4);
  ctx.fillStyle = "#a86940";
  ctx.fillRect(34, -11, 11, 2);

  // Main 3-plank oak wall overlapping lower legs so characters actually stand INSIDE the cart!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-32, -20, 64, 17);
  // Top plank (tilts loose at damageLevel >= 2!)
  const plankDrop = damageLevel >= 2 ? 2 : 0;
  ctx.fillStyle = "#a8633e";
  ctx.fillRect(-30, -18 + (damageLevel >= 2 ? 1 : 0), damageLevel >= 1 ? 42 : 60, 4);
  if (damageLevel < 1) {
    ctx.fillStyle = "#c98656";
    ctx.fillRect(-29, -18, 58, 1);
  } else {
    // Missing splintered corner notch when hurt!
    ctx.fillStyle = "#a8633e";
    ctx.fillRect(15, -18 + plankDrop, 15, 4);
    ctx.fillStyle = "#4d271c";
    ctx.fillRect(11, -18, 4, 5);
  }
  // Middle plank + grain seam
  ctx.fillStyle = "#8a4d32";
  ctx.fillRect(-30, -13, 60, 4);
  ctx.fillStyle = "#b07246";
  ctx.fillRect(-30, -13, 60, 1);
  // Bottom plank + dark shadow lip
  ctx.fillStyle = "#693824";
  ctx.fillRect(-30, -8, 60, 4);

  // Harvest red cloth pennant bunting along the wagon top rail
  for (let bx = -24; bx <= 18; bx += 12) {
    ctx.fillStyle = bx % 24 === 0 ? "#d83e3b" : "#fad672";
    ctx.fillRect(bx, -17, 6, 3);
    ctx.fillRect(bx + 1, -14, 4, 2);
  }

  // Iron vertical corner & center straps with brass rivets
  for (const sxStrap of [-30, -1, 27]) {
    ctx.fillStyle = "#2b2a38";
    ctx.fillRect(sxStrap, -19, 3, 16);
    ctx.fillStyle = damageLevel >= 2 ? "#756a78" : "#d9a86c";
    ctx.fillRect(sxStrap + 1, -17, 1, 1);
    ctx.fillRect(sxStrap + 1, -11, 1, 1);
    ctx.fillRect(sxStrap + 1, -6, 1, 1);
  }

  // Real dark fracture cracks painted right across planks on damageLevel 1 / 2!
  if (damageLevel >= 1) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(6, -15, 2, 3);
    ctx.fillRect(8, -12, 2, 3);
    ctx.fillRect(10, -9, 2, 4);
  }
  if (damageLevel >= 2) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(-19, -18, 2, 4);
    ctx.fillRect(-17, -14, 2, 4);
    ctx.fillRect(-15, -10, 2, 5);
    ctx.fillStyle = "#f26b4a";
    ctx.fillRect(12, -16, 2, 2);
  }

  // Brass swinging wagon lantern on the front rail (dims & flickers when battered!)
  const lanternLit = damageLevel < 2 || Math.floor(time * 14) % 3 !== 0;
  const lanternTilt = Math.round(Math.sin(time * 8 + state.tiltGauge * 5) * 1.5);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(31, -24, 6, 3);
  ctx.fillRect(33 + lanternTilt, -21, 6, 8);
  ctx.fillStyle = lanternLit ? "#fad672" : "#5e4e63";
  ctx.fillRect(34 + lanternTilt, -19, 4, 5);
  if (lanternLit) {
    ctx.fillStyle = damageLevel === 0 ? "rgba(250, 214, 114, 0.28)" : "rgba(242, 107, 74, 0.24)";
    ctx.beginPath();
    ctx.arc(36 + lanternTilt, -17, damageLevel === 0 ? 11 : 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Red impact flash tint on wagon body during hit jolt
  if (state.hurtTimer > 0.35) {
    ctx.fillStyle = "rgba(242, 107, 74, 0.34)";
    ctx.fillRect(-32, -20, 64, 17);
  }

  // Two steaming spiced cider mugs held in Stage 4 afterglow!
  if (state.beat === 4 && state.finalePhase === "afterglow") {
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(-6, -32, 5, 6);
    ctx.fillRect(6, -32, 5, 6);
    const steamLift = Math.round((time * 12) % 8);
    ctx.fillStyle = "#f8bcc8";
    ctx.fillRect(0, -39 - steamLift, 3, 3);
  }

  ctx.restore();

  // Spoked wooden cart wheels locked strictly to ground level (rear wheel wobbles on low durability!).
  drawSpokedWheel(ctx, cartCenterX - 18, wheelGroundY - 6, 8, state.wheelAngle, damageLevel >= 2);
  drawSpokedWheel(ctx, cartCenterX + 18, wheelGroundY - 6, 8, state.wheelAngle, false);

  // Floating combo / apple pickup popups lifted cleanly above rider heads
  if (drawPixelText && Array.isArray(state.floatingTexts)) {
    for (const ft of state.floatingTexts) {
      drawPixelText(ctx, Math.round(ft.x - ft.text.length * 2), Math.round(Math.min(ft.y, cartBaseY - 82)), ft.text, ft.color, "#1b1224");
    }
  }

  // Visibly falling orchard tree apples & tumbling spilled crate apples (Stages 1..4)!
  for (const apple of (state.spilledApples || [])) {
    const ax = Math.round(apple.x);
    const ay = Math.round(apple.y);
    if (ax < -10 || ax > 490) continue;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ax - 4, ay - 4, 9, 9);
    ctx.fillStyle = apple.color;
    ctx.fillRect(ax - 3, ay - 3, 7, 7);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(ax - 2, ay - 2, 2, 2);
    ctx.fillStyle = "#78b853";
    ctx.fillRect(ax, ay - 6, 3, 2);
  }
  // Raining red & gold apples in Stage 4!
  for (const apple of state.fallingApples) {
    const ax = Math.round(apple.x);
    const ay = Math.round(apple.y);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ax - 4, ay - 4, 9, 9);
    ctx.fillStyle = apple.color;
    ctx.fillRect(ax - 3, ay - 3, 7, 7);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(ax - 2, ay - 2, 2, 2);
    ctx.fillStyle = "#78b853";
    ctx.fillRect(ax, ay - 6, 3, 2);
  }

  // Co-op High-Five Starburst
  if (state.highFiveTimer > 0) {
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(cartCenterX - 7, cartBaseY - 46, 14, 2);
    ctx.fillRect(cartCenterX - 1, cartBaseY - 52, 2, 14);
  }

  // Crisp floating reaction icon cleared high above heads & speech bubbles!
  if (state.emoteTimer > 0 && state.emoteIdx >= 0) {
    drawOutlinedEmote15x(ctx, imgs?.emotes, state.emoteIdx, cartCenterX + 26, cartBaseY - 84);
  }

  // Sparks & leaves
  for (const sp of state.sparks) {
    ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
  }
  ctx.globalAlpha = 1;

  // Step 5: Tilt Balance Meter, Stage Banners & Speech Bubbles!
  if (drawPixelText) {
    const headerText = state.hudTitle || CART_GATE.title;
    const barW = Math.max(168, headerText.length * 4 + 18);
    const barX = Math.round(240 - barW * 0.5);
    ctx.fillStyle = "rgba(27, 18, 36, 0.9)";
    ctx.fillRect(barX, 8, barW, 18);
    ctx.strokeStyle = "#fad672";
    ctx.strokeRect(barX + 0.5, 8.5, barW - 1, 17);
    drawPixelText(ctx, Math.round(240 - headerText.length * 2), 11, headerText, "#fce4bc", "#1b1224");
    ctx.fillStyle = "#3a2328";
    ctx.fillRect(barX + 8, 20, barW - 16, 3);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(barX + 8, 20, Math.round((barW - 16) * (state.hudProgress || 0)), 3);

    // Compact Cart Balance Gauge + 3 Cider-Barrel Shield Icons right below top HUD
    if (state.beat < 4) {
      const gx = 172;
      const gy = 30;
      ctx.fillStyle = "rgba(27, 18, 36, 0.86)";
      ctx.fillRect(gx, gy, 88, 8);
      ctx.strokeStyle = Math.abs(state.tiltGauge) > 0.7 ? "#f26b4a" : "#8ca3d1";
      ctx.strokeRect(gx + 0.5, gy + 0.5, 87, 7);
      ctx.fillStyle = "#78b853";
      ctx.fillRect(gx + 34, gy + 2, 20, 4);
      const needleX = Math.round(gx + 44 + Math.max(-1, Math.min(1, state.tiltGauge)) * 38);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(needleX - 2, gy + 1, 4, 6);

      // 3 crisp mini cider-barrel shield icons + live APPLES & COMBO badge
      for (let sIdx = 0; sIdx < (state.maxShields || 3); sIdx++) {
        const bx = gx + 96 + sIdx * 11;
        const intact = sIdx < (state.shields ?? 3);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(bx - 1, gy - 1, 9, 10);
        ctx.fillStyle = intact ? "#a85d3c" : "#3a2c3d";
        ctx.fillRect(bx, gy, 7, 8);
        ctx.fillStyle = intact ? "#fad672" : "#5e4e63";
        ctx.fillRect(bx, gy + 2, 7, 1);
        ctx.fillRect(bx, gy + 5, 7, 1);
      }
      const scoreTxt = `APPLES ${state.appleScore || 0}${state.combo >= 2 ? `  x${state.combo}` : ""}`;
      drawPixelText(ctx, gx + 136, gy + 1, scoreTxt, state.combo >= 2 ? "#fad672" : "#fff4e2", "#1b1224");
    }

    drawPixelText(ctx, 10, 11, "B / ESC EXIT", "#f2d6cc", "#1b1224");
    const ctrlLine = state.beat === 2
      ? "UP/DOWN LANE  LEFT/RIGHT LEAN  A/SPC HOP"
      : "LEFT/RIGHT LEAN  A/SPC HOP  DOWN DUCK";
    drawPixelText(
      ctx,
      Math.round(240 - ctrlLine.length * 2),
      256,
      ctrlLine,
      "#fff4e2",
      "#1b1224"
    );

    if (state.stageBannerTimer > 0 && state.stageBanner) {
      const bw = state.stageBanner.length * 4 + 16;
      const bx = Math.round(240 - bw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(bx, 42, bw, 13);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(bx + 0.5, 42.5, bw - 1, 12);
      drawPixelText(ctx, bx + 8, 46, state.stageBanner, "#fad672", "#1b1224");
    }

    const alertBanner =
      state.resetTimer > 0 && state.resetReason
        ? state.resetReason
        : state.damagePopupTimer > 0 && state.damagePopup
          ? state.damagePopup
          : "";
    if (alertBanner) {
      const clippedAlert = String(alertBanner).slice(0, 40);
      const rw = Math.min(440, clippedAlert.length * 4 + 14);
      const rx = Math.round(240 - rw * 0.5);
      ctx.fillStyle = "rgba(44, 27, 51, 0.94)";
      ctx.fillRect(rx, 58, rw, 14);
      ctx.strokeStyle = "#f26b4a";
      ctx.strokeRect(rx + 0.5, 58.5, rw - 1, 13);
      drawPixelText(ctx, rx + 7, 62, clippedAlert, "#fad672", "#1b1224");
    }

    if (state.beat === 4 && state.finalePhase === "afterglow" && state.finaleTimer >= 0.9) {
      const prompt = state.afterglowStep === 0 ? "E TOAST CIDER" : "E WALK EAST";
      const pw = prompt.length * 4 + 12;
      const px = Math.round(cartCenterX - pw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(px, 132, pw, 11);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(px + 0.5, 132.5, pw - 1, 10);
      drawPixelText(ctx, px + 6, 135, prompt, "#fad672", "#1b1224");
    }
  }

  ctx.restore();

  if (activeBubbles && (state.fade || 0) <= 0.18) {
    if (state.poppyLine && state.poppyLineTimer > 0) {
      activeBubbles.push({
        name: herName || "Poppy",
        text: state.poppyLine,
        screenX: sceneOffsetX + cartCenterX + 8,
        headY: cartBaseY - 68,
        dist: 0,
        priority: -4,
      });
    } else if (state.heroLine && state.heroLineTimer > 0) {
      activeBubbles.push({
        name: yourName || "R.",
        text: state.heroLine,
        screenX: sceneOffsetX + cartCenterX - 10,
        headY: cartBaseY - 76,
        dist: 0,
        priority: -4,
      });
    }
  }

  if (state.fade > 0.01) {
    ctx.fillStyle = `rgba(27, 18, 36, ${Math.min(1, state.fade).toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}
