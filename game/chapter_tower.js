// Act VII Self-Contained Chapter (H-10): Starlight Clocktower Climb!
// Gate: Twilight Ruin Clocktower Buttress (x = 12590, y = 192 -> exitX = 12612, exitY = 192).
//
// Grand 1280px Vertical 4-Floor Co-Op Ascent:
//   - Floor 1 (y = 1180 -> 900): Co-Op Laced-Hands Stirrup Boost ([E] "E BOOST!" -> coupleDuet Row 3 col 0..1)
//     up a high stone balcony too tall to double-jump, followed by "E DROP ROPE" so R. climbs hand-over-hand
//     (coupleDuet Row 3 col 3) right up beside Poppy (zero teleporting R.!).
//   - Floor 2 (y = 900 -> 620): Rotating Brass Clockwork Gear Platforms & Second Co-Op Boost + Rope Drop.
//   - Floor 3 (y = 620 -> 350): The Giant Clock-Face Puzzle - the sweeping brass Minute Hand is NOT a hazard;
//     it is a flat solid rotating bridge you hop ONTO at 9-o'clock and ride smoothly up to 12-o'clock!
//   - Floor 4 (y = 350 -> 140): Belfry Wind Gusts (fluttering pennant telegraph -> hold [S] or [E] "HOLD GRIP" on ivy)
//     -> Crumbling Parapet Near-Fail -> R. Lunges & Catches Poppy's Wrist (coupleDuet Row 3 col 2)
//     -> Starlight Balcony Meteor Shower Wish (coupleDuet Row 3 col 4, clocktowerWish + Letter 09 "no-movie-lines").

import {
  evaluateGuidanceLadder,
  recordMissionFail,
  recordBeatCleared,
  getEffortCelebrationLine,
  createIdleCompass,
  stepIdleCompass,
} from "./guidance_director.js";
import {
  drawActorBacklightRim,
  drawOutlinedEmote15x,
  drawFestivalBackLantern,
  awardFestivalLight,
} from "./photo_reel.js";
import { clampChapterActor, expDamp, sweepCrossedY } from "./physics_guard.js";

export const TOWER_GATE = {
  id: "ch-tower",
  x: 12724,
  y: 208,
  exitX: 12748,
  exitY: 208,
  prompt: "E CLOCKTOWER",
  title: "ACT VII CHAPTER: STARLIGHT CLOCKTOWER",
};

const SHAFT_HEIGHT = 1240;
const BASE_COURTYARD_Y = 1176;
const FLOOR2_DECK_Y = 910;
const FLOOR3_CLOCK_DECK_Y = 636;
const FLOOR4_BELFRY_DECK_Y = 368;
const BALCONY_SUMMIT_Y = 152;

// Solid horizontal stone & brass platforms inside the 480px centered tower shaft.
const STATIC_LEDGES = [
  // Courtyard & Floor 1
  { x: 40, y: BASE_COURTYARD_Y, w: 400 },
  { x: 64, y: 1126, w: 108 },
  { x: 204, y: 1076, w: 116 },
  // High Ledge 1 (y = 972, 104px above 1076 -> requires R.'s [E] Stirrup Boost at x = 286!)
  { x: 256, y: 972, w: 164 },
  { x: 76, y: FLOOR2_DECK_Y, w: 332 },

  // Floor 2 Clockwork Gear Gallery
  { x: 68, y: 744, w: 128 },
  // High Ledge 2 (y = 636, 108px above 744 -> second Co-Op Boost at x = 112!)
  { x: 64, y: FLOOR3_CLOCK_DECK_Y, w: 142 },

  // Floor 3 Giant Clock-Face Pivot, Mid-Landing Maintenance Balcony & Floor 4 Belfry Landing
  { x: 52, y: 502, w: 74 },
  { x: 184, y: FLOOR4_BELFRY_DECK_Y, w: 224 },

  // Floor 4 Belfry Ivy Steps up to Summit Coping
  { x: 104, y: 316, w: 108 },
  { x: 220, y: 264, w: 112 },
  { x: 124, y: 212, w: 114 },
  { x: 188, y: BALCONY_SUMMIT_Y, w: 216 },
];

const ROTATING_GEARS = [
  { id: "gear-a", cx: 172, cy: 856, radius: 34, platW: 54, speed: 0.9 },
  { id: "gear-b", cx: 304, cy: 800, radius: 38, platW: 58, speed: -0.82 },
];

const CLOCK_PIVOT = { cx: 282, cy: 506, handLength: 92 };
const FLOOR3_LIFT_RAIL = { x: 158, w: 54, bottomY: FLOOR3_CLOCK_DECK_Y, topY: FLOOR4_BELFRY_DECK_Y };

function computeLiftPlatformY(mechPhase, assistPause = false) {
  // Smooth periodic vertical elevator cycle (bottom -> pause -> top -> pause) aligned EXACTLY with Floor 3 & Floor 4!
  const cycle = (mechPhase * (assistPause ? 0.24 : 0.30)) % 2;
  const seg = cycle <= 1 ? cycle : 2 - cycle;
  // Hold flush at Floor 3 (seg <= 0.18) and Floor 4 (seg >= 0.82) so boarding and stepping off feel effortless.
  const travel = Math.max(0, Math.min(1, (seg - 0.18) / 0.64));
  const eased = travel * travel * (3 - 2 * travel);
  return FLOOR3_LIFT_RAIL.bottomY + (FLOOR3_LIFT_RAIL.topY - FLOOR3_LIFT_RAIL.bottomY) * eased;
}

const IVY_GRIP_ZONES = [
  { x0: 100, x1: 340, y0: 196, y1: 336 },
];

// Interactive mechanical fixtures wired into REAL gameplay physics & lighting (zero fake props!).
const DOOR_KNOCKER_POS = { x: 222, y: BASE_COURTYARD_Y };
const BRAKE_LEVER_POS = { x: 222, y: FLOOR2_DECK_Y };
const SHUTTER_LEVER_POS = { x: 344, y: FLOOR4_BELFRY_DECK_Y };
const PENDULUM_LEN = 496;
const PENDULUM_PIVOT_X = CLOCK_PIVOT.cx;
const PENDULUM_PIVOT_Y = CLOCK_PIVOT.cy + 16;

// 8 interactive wall sconces: start dim blue-white and ignite permanently when Poppy passes or presses [E]!
const TOWER_SCONCE_POSITIONS = [
  { id: "s0", x: 58, y: 1126 },
  { id: "s1", x: 422, y: 1126 },
  { id: "s2", x: 58, y: 996 },
  { id: "s3", x: 422, y: 996 },
  { id: "s4", x: 58, y: 862 },
  { id: "s5", x: 422, y: 862 },
  { id: "s6", x: 58, y: 696 },
  { id: "s7", x: 422, y: 696 },
];

function getSystemClockParts() {
  // Step 1: Read real local system clock for true Hour/Minute/Second hand sync & brass plaque readout.
  const now = new Date();
  const hours24 = now.getHours();
  const hours12 = hours24 % 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const hh = String(hours24).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return {
    hours24,
    hours12,
    minutes,
    seconds,
    isNight: hours24 < 6 || hours24 >= 18,
    label: `${hh}:${mm}:${ss}`,
    hourAngle: -Math.PI * 0.5 + ((hours12 + minutes / 60 + seconds / 3600) * Math.PI * 2) / 12,
    minuteAngle: -Math.PI * 0.5 + ((minutes + seconds / 60) * Math.PI * 2) / 60,
    secondAngle: -Math.PI * 0.5 + (seconds * Math.PI * 2) / 60,
  };
}

function computePendulumBob(pendulumAngle) {
  // Single source of truth for BOTH rendering and rideable brass pendulum collision!
  return {
    x: PENDULUM_PIVOT_X - Math.sin(pendulumAngle) * PENDULUM_LEN,
    y: PENDULUM_PIVOT_Y + Math.cos(pendulumAngle) * PENDULUM_LEN,
  };
}

const WISH_OPTIONS = [
  {
    key: "stay_like_this",
    label: "[1 / A] Wish we stay just like this",
    poppyText: "I just wanted to stay like this a little longer.",
  },
  {
    key: "never_rush",
    label: "[2 / D] Wish tonight never has to rush",
    poppyText: "I wished we didn't have to rush tonight.",
  },
];

function findSupportingTowerLedge(x, y) {
  // Strict horizontal + vertical containment check (never matches distant ledges or floats off edges!).
  let best = null;
  let bestDist = Infinity;
  for (const ledge of STATIC_LEDGES) {
    if (x >= ledge.x - 4 && x <= ledge.x + ledge.w + 4 && Math.abs(ledge.y - y) <= 12) {
      const dist = Math.abs(ledge.y - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = ledge;
      }
    }
  }
  return best;
}

function clampHeroToTowerLedge(targetX, currentY) {
  const ledge = findSupportingTowerLedge(targetX, currentY);
  if (!ledge) return { x: Math.max(52, Math.min(428, targetX)), y: currentY };
  const margin = Math.min(12, Math.floor(ledge.w * 0.2));
  return {
    x: Math.max(ledge.x + margin, Math.min(ledge.x + ledge.w - margin, targetX)),
    y: ledge.y,
  };
}

function checkpointForSavedBeat(beatIndex) {
  // Step 1: Map saved floor beat (1..4) onto grounded stone deck coordinates.
  if (beatIndex >= 4) return { x: 236, y: FLOOR4_BELFRY_DECK_Y, beat: 4 };
  if (beatIndex === 3) return { x: 112, y: FLOOR3_CLOCK_DECK_Y, beat: 3 };
  if (beatIndex === 2) return { x: 118, y: FLOOR2_DECK_Y, beat: 2 };
  return { x: 108, y: BASE_COURTYARD_Y, beat: 1 };
}

export function createTowerChapter(returnX = TOWER_GATE.x, returnY = TOWER_GATE.y, savedBeat = 1) {
  const start = checkpointForSavedBeat(savedBeat);
  return {
    active: true,
    fade: 1.0,
    exiting: false,
    exitDone: false,
    aborted: false,
    won: false,
    returnX,
    returnY,
    beat: start.beat,
    beatTimer: 0,
    animTime: 0,
    fails: 0,
    hintTier: 0,
    compass: createIdleCompass(),
    _localStats: { memory: { fails: {}, hintsUsed: {}, beatsCleared: {}, festivalLights: [] } },

    // Vertical camera & Poppy/R. tower physics
    camY: Math.max(0, Math.min(SHAFT_HEIGHT - 270, start.y - 188)),
    px: start.x,
    py: start.y,
    pvx: 0,
    pvy: 0,
    pFacing: 1,
    pOnGround: true,
    pCrouch: false,
    pWalkPhase: 0,
    jumpsLeft: 2,
    jumpLatch: false,
    dashTimer: 0,
    dashCd: 0,
    dashDir: 1,
    fellRetry: false,
    fellTimer: 0,
    ridingHand: false,

    // Real independent second-player physics state for R. (zero teleports, zero magnet gluing!)
    hx: start.x - 42,
    hy: start.y,
    hvx: 0,
    hvy: 0,
    hOnGround: true,
    hJumpsLeft: 2,
    hJumpCd: 0,
    hRidingLift: false,
    hSide: -1,
    hStrolling: false,
    hFacing: 1,
    hWalkPhase: 0,
    rope1Dropped: start.beat >= 2,
    rope2Dropped: start.beat >= 3,
    rope1Unroll: start.beat >= 2 ? 1.0 : 0,
    rope2Unroll: start.beat >= 3 ? 1.0 : 0,
    pendingClimb: null, // null | { ropeId, ropeX, fromY, toY, duration }
    ropeDropAnimTimer: 0,
    heroClimb: null, // null | { ropeX, fromY, toY, t, duration }
    boostAnimTimer: 0,
    highFiveTimer: 0,
    hitstopTimer: 0,
    shakeTimer: 0,

    // Sweeping lift gondola phase + real system-time dial state
    handPhase: 0,
    handAngle: Math.PI,
    handPauseTimer: 0,
    liftY: FLOOR3_LIFT_RAIL.bottomY,
    prevLiftY: FLOOR3_LIFT_RAIL.bottomY,
    ridingLift: false,

    // Real coupled clockwork simulation synced to local system seconds!
    mechPhase: 0,
    pendulumAngle: 0,
    prevPendulumX: PENDULUM_PIVOT_X,
    ridingPendulum: false,
    escapementRock: 1,
    lastRealSecond: -1,
    tickFlashTimer: 0,
    gearAngleMain: 0,
    brakeActive: false,
    brakeTimer: 0,
    shutterClosed: false,
    shutterCloseProg: 0,
    knockerTimer: 0,
    litSconces: {},
    lanternAngles: [0, 0],
    lanternVels: [0, 0],
    bannerAngles: [0, 0, 0, 0],
    bannerVels: [0, 0, 0, 0],
    oilDrips: [
      { x: 186, y: 690, vy: 28 },
      { x: 326, y: 740, vy: 34 },
    ],

    // Floor 4 belfry wind gust state
    gustCycleTimer: 1.2,
    gustState: "calm", // "calm" | "telegraph" | "blowing"
    grippingIvy: false,

    // Summit wrist-catch near-fail, Great Festival Bell ring & meteor shower wish finale
    finalePhase: "none", // "none" | "wrist_catch" | "bell_ring" | "wish_choice" | "stargaze"
    finaleTimer: 0,
    bellRung: false,
    bellSwingTimer: 0,
    bellStrikerTimer: 0,
    bellWaveRadius: 0,
    selectedWishIdx: 0,
    wishChosen: false,
    signatureTriggered: false,
    meteors: [],
    sparks: [],

    // UI banners & speech lines
    stageBanner: `FLOOR ${start.beat}/4: STARLIGHT CLOCKTOWER`,
    stageBannerTimer: 2.2,
    resetTimer: 0,
    resetReason: "",
    heroLine: "Door's stuck shut. Stand on the chalk, I'll lift you up.",
    heroLineTimer: 5.0,
    poppyLine: "",
    poppyLineTimer: 0,
    emoteActor: "none",
    emoteIdx: -1,
    emoteTimer: 0,
    hudTitle: `CLOCKTOWER - FLOOR ${start.beat}/4`,
    hudProgress: (BASE_COURTYARD_Y - start.y) / (BASE_COURTYARD_Y - BALCONY_SUMMIT_Y),
  };
}

function pushTowerSparks(state, x, y, count, colors) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.4;
    const spd = 22 + Math.random() * 44;
    state.sparks.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 16,
      size: i % 2 === 0 ? 3 : 2,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 0.45 + Math.random() * 0.35,
    });
  }
  if (state.sparks.length > 100) state.sparks.splice(0, state.sparks.length - 100);
}

function spawnMeteorShower(state) {
  state.meteors = [];
  // Multi-wave dramatic shooting stars arcing cleanly across the crescent-moon rooftop vista!
  for (let idx = 0; idx < 18; idx++) {
    state.meteors.push({
      x: 90 + (idx * 37) % 390,
      y: 8 + (idx % 5) * 14,
      vx: -112 - (idx % 4) * 26,
      vy: 42 + (idx % 3) * 15,
      len: 26 + (idx % 3) * 12,
      rose: idx % 3 === 1,
      delay: idx * 0.48,
      life: 0,
    });
  }
}

function lockWishChoice(state, wishIdx, audio, helpers) {
  const chosen = WISH_OPTIONS[wishIdx] || WISH_OPTIONS[0];
  state.selectedWishIdx = wishIdx;
  state.wishChosen = true;
  state.finalePhase = "stargaze";
  state.finaleTimer = 0;
  const statsObj = helpers?.stats || state._localStats;
  if (!statsObj.memory) statsObj.memory = {};
  statsObj.memory.clocktowerWish = chosen.key;
  audio?.playVictorySwell?.();
  state.poppyLine = chosen.poppyText;
  state.poppyLineTimer = 4.2;
  state.heroLine =
    "Not giving up my wish yet. Come claim it under the Wishing Tree.";
  state.heroLineTimer = 5.4;
  state.emoteActor = "both";
  state.emoteIdx = 1;
  state.emoteTimer = 2.8;
  helpers?.onWinTower?.(chosen.key);
}

export function interactTowerChapter(state, audio, helpers) {
  if (!state || state.exiting) return false;
  if (state.fellRetry) {
    retryFromTowerFall(state, audio);
    return true;
  }

  // Step 1: Summit balcony Great Festival Bell ring, wish selection & exit handoff.
  if (state.finalePhase === "bell_ring") {
    if (!state.bellRung) {
      state.bellRung = true;
      state.bellSwingTimer = 3.4;
      state.bellStrikerTimer = 0.52;
      state.bellWaveRadius = 6;
      state.hitstopTimer = 0.065;
      state.shakeTimer = 0.22;
      // Blast both summit hanging lanterns physically outward on the bell chime shockwave!
      state.lanternVels = [-4.6, 4.6];
      const allLampsLit = Object.keys(state.litSconces || {}).length >= TOWER_SCONCE_POSITIONS.length;
      audio?.playBell?.(5);
      audio?.playVictorySwell?.();
      spawnMeteorShower(state);
      pushTowerSparks(state, 256, 92, allLampsLit ? 42 : 24, ["#fad672", "#fff4e2", "#f8bcc8"]);
      state.poppyLine = allLampsLit
        ? "Hey, lighting all the wall lamps woke the roof beacons up too."
        : "Whoa, you can see the whole street light up from here.";
      state.poppyLineTimer = 2.9;
    }
    return true;
  }
  if (state.finalePhase === "wish_choice") {
    lockWishChoice(state, state.selectedWishIdx, audio, helpers);
    return true;
  }
  if (state.finalePhase === "stargaze" && state.finaleTimer >= 1.2) {
    state.won = true;
    state.exiting = true;
    return true;
  }

  // Step 2a: Interactive Rusted Entrance Door Knockers (Floor 1)!
  if (Math.abs(state.px - DOOR_KNOCKER_POS.x) <= 32 && Math.abs(state.py - DOOR_KNOCKER_POS.y) <= 14) {
    state.knockerTimer = 0.55;
    state.shakeTimer = 0.14;
    audio?.playThud?.();
    pushTowerSparks(state, DOOR_KNOCKER_POS.x, DOOR_KNOCKER_POS.y - 42, 10, ["#8f5932", "#a6a5ba", "#4c4d66"]);
    state.heroLine = "Still rust. Give it a second, I'll boost you.";
    state.heroLineTimer = 3.2;
    return true;
  }

  // Step 2b: Working Floor 2 Brass Brake Lever (engages calipers onto coupled gears & slows crane arm to 0.45x!).
  if (Math.abs(state.px - BRAKE_LEVER_POS.x) <= 28 && Math.abs(state.py - BRAKE_LEVER_POS.y) <= 14) {
    state.brakeActive = !state.brakeActive;
    state.brakeTimer = state.brakeActive ? 6.5 : 0;
    audio?.playStoneClack?.(state.brakeActive ? 0 : 1);
    pushTowerSparks(state, BRAKE_LEVER_POS.x, BRAKE_LEVER_POS.y - 16, 14, ["#fad672", "#f26b4a", "#fff4e2"]);
    state.poppyLine = "";
    if (state.brakeActive && !state.brakeCommented) {
      state.brakeCommented = true;
      state.heroLine = "Nice, that stopped the wheel.";
      state.heroLineTimer = 2.0;
    }
    return true;
  }

  // Step 2c: Working Floor 4 Storm-Shutter Lever (slams iron louvers across middle arch, cutting wind push by 50%!).
  if (Math.abs(state.px - SHUTTER_LEVER_POS.x) <= 30 && Math.abs(state.py - SHUTTER_LEVER_POS.y) <= 14) {
    state.shutterClosed = !state.shutterClosed;
    state.shakeTimer = 0.18;
    audio?.playThud?.();
    audio?.playStoneClack?.(2);
    pushTowerSparks(state, 240, 260, 14, ["#c9ebf2", "#767691", "#fad672"]);
    state.poppyLine = "";
    if (state.shutterClosed && !state.shutterCommented) {
      state.shutterCommented = true;
      state.heroLine = "Peace and quiet. Forgot what that sounded like.";
      state.heroLineTimer = 2.0;
    }
    return true;
  }

  // Step 2d: Manual wall-sconce ignition shortcut if Poppy stands right by a dim lamp!
  for (const sc of TOWER_SCONCE_POSITIONS) {
    if (!state.litSconces?.[sc.id] && Math.hypot(state.px - sc.x, state.py - 18 - sc.y) <= 46) {
      if (!state.litSconces) state.litSconces = {};
      state.litSconces[sc.id] = true;
      audio?.playNoteRing?.(Object.keys(state.litSconces).length % 6);
      pushTowerSparks(state, sc.x, sc.y - 2, 12, ["#fad672", "#fff4e2", "#f26b4a"]);
      return true;
    }
  }

  // Step 2e: Co-Op Stirrup Boost #1 (x = 286, y = 1076 -> launches Poppy up to y = 972!).
  if (
    Math.abs(state.px - 284) <= 34 &&
    Math.abs(state.py - 1076) <= 14 &&
    Math.abs(state.hx - state.px) <= 64
  ) {
    state.pvy = -332;
    state.px = 286;
    state.pOnGround = false;
    state.boostAnimTimer = 0.48;
    state.hitstopTimer = 0.05;
    audio?.playUpdraftWhoosh?.();
    pushTowerSparks(state, state.px, state.py - 12, 14, ["#fad672", "#fff4e2", "#f8bcc8"]);
    state.heroLine = "Okay, throw the rope down when you're up.";
    state.heroLineTimer = 3.8;
    return true;
  }

  // Rope Spool #1 at (x = 274, y = 972) -> Poppy kneels to unroll rope downward, then R. climbs hand-over-hand!
  if (!state.rope1Dropped && Math.abs(state.px - 274) <= 38 && Math.abs(state.py - 972) <= 14) {
    state.rope1Dropped = true;
    state.rope1Unroll = 0.04;
    state.ropeDropAnimTimer = 0.44;
    state.pvx = 0;
    state.pFacing = -1;
    state.pendingClimb = { ropeId: 1, ropeX: 270, fromY: 1076, toY: 972, duration: 1.08 };
    audio?.playNoteRing?.(2);
    pushTowerSparks(state, 270, 972, 12, ["#fad672", "#d9a86c", "#fff4e2"]);
    state.poppyLine = "Here, grab it.";
    state.poppyLineTimer = 1.6;
    return true;
  }

  // Step 3: Co-Op Stirrup Boost #2 (x = 112, y = 744 -> launches Poppy up to Floor 3 Clock Deck y = 636!).
  if (
    Math.abs(state.px - 112) <= 36 &&
    Math.abs(state.py - 744) <= 14 &&
    Math.abs(state.hx - state.px) <= 64
  ) {
    state.pvy = -336;
    state.px = 112;
    state.pOnGround = false;
    state.boostAnimTimer = 0.48;
    state.hitstopTimer = 0.05;
    audio?.playUpdraftWhoosh?.();
    pushTowerSparks(state, state.px, state.py - 12, 14, ["#fad672", "#fff4e2", "#f8bcc8"]);
    state.heroLine = "One more boost up. Ready?";
    state.heroLineTimer = 3.8;
    return true;
  }

  // Rope Spool #2 at (x = 132, y = 636) -> animated unroll + R. hand-over-hand climb!
  if (!state.rope2Dropped && Math.abs(state.px - 132) <= 38 && Math.abs(state.py - FLOOR3_CLOCK_DECK_Y) <= 14) {
    state.rope2Dropped = true;
    state.rope2Unroll = 0.04;
    state.ropeDropAnimTimer = 0.44;
    state.pvx = 0;
    state.pFacing = 1;
    state.pendingClimb = { ropeId: 2, ropeX: 132, fromY: 744, toY: FLOOR3_CLOCK_DECK_Y, duration: 1.08 };
    audio?.playNoteRing?.(4);
    pushTowerSparks(state, 132, FLOOR3_CLOCK_DECK_Y, 12, ["#fad672", "#d9a86c", "#fff4e2"]);
    state.poppyLine = "Got it, come up.";
    state.poppyLineTimer = 1.6;
    return true;
  }

  return false;
}

function retryFromTowerFall(state, audio) {
  const cp = checkpointForSavedBeat(state.beat);
  state.px = cp.x;
  state.py = cp.y;
  state.pvx = 0;
  state.pvy = 0;
  state.pOnGround = true;
  state.jumpsLeft = 2;
  state.dashTimer = 0;
  state.dashCd = 0;
  state.ridingHand = false;
  state.ridingLift = false;
  state.ridingPendulum = false;
  state.hx = Math.max(56, cp.x - 40);
  state.hy = cp.y;
  state.hvx = 0;
  state.hvy = 0;
  state.hOnGround = true;
  state.hRidingLift = false;
  state.heroClimb = null;
  state.fellRetry = false;
  state.fellTimer = 0;
  state.resetTimer = 0;
  state.resetReason = "";
  audio?.playNoteRing?.(1);
}

function triggerTowerSlipReset(state, reasonText, audio, helpers) {
  const statsObj = helpers?.stats || state._localStats;
  state.fails = recordMissionFail(statsObj, "tower");
  state.fellRetry = true;
  state.fellTimer = 0;
  state.pvx = 0;
  state.pvy = 0;
  state.ridingHand = false;
  state.ridingLift = false;
  state.ridingPendulum = false;
  state.resetReason = reasonText;
  state.resetTimer = 99;
  state.shakeTimer = 0.24;
  audio?.playThud?.();
}

function advanceTowerFloor(state, nextBeat, audio, helpers) {
  if (nextBeat <= state.beat) return;
  const statsObj = helpers?.stats || state._localStats;
  state.beat = nextBeat;
  state.beatTimer = 0;
  recordBeatCleared(statsObj, "tower", nextBeat);
  state.highFiveTimer = 0.34;
  state.hitstopTimer = 0.05;
  audio?.playHighFiveClap?.();
  audio?.playTaskDone?.();
  state.hudTitle = `CLOCKTOWER - FLOOR ${nextBeat}/4`;
  state.stageBanner =
    nextBeat === 2
      ? "FLOOR 2/4: BRASS GEAR GALLERY"
      : nextBeat === 3
        ? "FLOOR 3/4: THE GIANT MINUTE HAND"
        : "FLOOR 4/4: STARLIGHT BELFRY";
  state.stageBannerTimer = 2.3;
  if (nextBeat === 3) {
    state.heroLine = "Wait till the big hand lines up, then hop on.";
    state.heroLineTimer = 4.8;
  } else if (nextBeat === 4) {
    state.heroLine = "Wind's picking up. Hold onto the ivy when it blows.";
    state.heroLineTimer = 4.8;
  }
}

export function stepTowerChapter(state, dt, keys, audio, helpers) {
  if (!state || state.exitDone) return;

  if (state.exiting) {
    state.fade = Math.min(1, state.fade + dt * 2.5);
    if (state.fade >= 1) state.exitDone = true;
    return;
  }
  state.fade = Math.max(0, state.fade - dt * 2.4);

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }
  // Honest fall-and-retry pause: NEVER magically teleports Poppy straight back up!
  if (state.fellRetry) {
    state.fellTimer = (state.fellTimer || 0) + dt;
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    const retryPressed = Boolean(state.retryQueued) || keys?.has?.("KeyR") || keys?.has?.("KeyE") || keys?.has?.("Enter") || (state.fellTimer > 0.35 && keys?.has?.("Space"));
    if (retryPressed) {
      state.retryQueued = false;
      retryFromTowerFall(state, audio);
    }
    return;
  }
  if (state.py > SHAFT_HEIGHT + 16) {
    triggerTowerSlipReset(state, "Slipped off the ledge! Try again.", audio, helpers);
    return;
  }
  // NaN / horizontal shaft-bounds anti-softlock watchdog for the 1240px vertical Clocktower climb.
  if (
    !Number.isFinite(state.px) ||
    !Number.isFinite(state.py) ||
    !Number.isFinite(state.pvx) ||
    !Number.isFinite(state.pvy) ||
    state.py < -60 ||
    state.px < -24 ||
    state.px > 504
  ) {
    const safeCp = checkpointForSavedBeat(state.beat);
    state.px = safeCp.x;
    state.py = safeCp.y;
    state.pvx = 0;
    state.pvy = 0;
    state.pOnGround = true;
    state.ridingHand = false;
  }

  state.animTime += dt;
  if (state.boostAnimTimer > 0) state.boostAnimTimer = Math.max(0, state.boostAnimTimer - dt);
  if (state.ropeDropAnimTimer > 0) state.ropeDropAnimTimer = Math.max(0, state.ropeDropAnimTimer - dt);
  if (state.bellSwingTimer > 0) state.bellSwingTimer = Math.max(0, state.bellSwingTimer - dt);
  if (state.bellWaveRadius > 0) {
    state.bellWaveRadius += 190 * dt;
    if (state.bellWaveRadius > 320) state.bellWaveRadius = 0;
  }
  if (state.rope1Dropped && state.rope1Unroll < 1) {
    state.rope1Unroll = Math.min(1, (state.rope1Unroll || 0) + dt * 2.5);
  }
  if (state.rope2Dropped && state.rope2Unroll < 1) {
    state.rope2Unroll = Math.min(1, (state.rope2Unroll || 0) + dt * 2.5);
  }
  if (state.pendingClimb) {
    const unroll = state.pendingClimb.ropeId === 1 ? state.rope1Unroll : state.rope2Unroll;
    if (unroll >= 0.92) {
      state.heroClimb = {
        ropeX: state.pendingClimb.ropeX,
        fromY: state.pendingClimb.fromY,
        toY: state.pendingClimb.toY,
        t: 0,
        duration: state.pendingClimb.duration,
      };
      state.pendingClimb = null;
    }
  }
  if (state.highFiveTimer > 0) state.highFiveTimer = Math.max(0, state.highFiveTimer - dt);
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  if (state.stageBannerTimer > 0) state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);
  if (state.resetTimer > 0) state.resetTimer = Math.max(0, state.resetTimer - dt);
  if ((state.fade || 0) <= 0.18) {
    if (state.heroLineTimer > 0) state.heroLineTimer = Math.max(0, state.heroLineTimer - dt);
    if (state.poppyLineTimer > 0) state.poppyLineTimer = Math.max(0, state.poppyLineTimer - dt);
  }
  if (state.emoteTimer > 0) state.emoteTimer = Math.max(0, state.emoteTimer - dt);

  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const sp = state.sparks[i];
    sp.life += dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 120 * dt;
    if (sp.life >= sp.maxLife) state.sparks.splice(i, 1);
  }

  // Step 1: Summit Finale Sequence (Crumbling Parapet Wrist-Catch -> Meteor Shower -> 2-Choice Wish -> Stargaze!).
  if (state.finalePhase !== "none") {
    state.finaleTimer += dt;
    state.hudProgress = 1.0;
    state.hudTitle = "CLOCKTOWER - STARLIGHT SUMMIT";
    state.stageBannerTimer = 0;
    const targetCamY = Math.max(0, BALCONY_SUMMIT_Y - 164);
    state.camY += (targetCamY - state.camY) * Math.min(1, dt * 5.0);

    for (const m of state.meteors) {
      if (state.finaleTimer < m.delay) continue;
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
    }

    if (state.finalePhase === "wrist_catch") {
      // Poppy walks cleanly to her summit mark; if R. is still climbing Floor 4 ledges, he climbs up visibly via real physics!
      const stepP = Math.sign(266 - state.px) * Math.min(Math.abs(266 - state.px), 84 * dt);
      state.px += stepP;
      state.pvx = dt > 0 ? stepP / dt : 0;
      if (Math.abs(state.pvx) > 4) state.pWalkPhase = (state.pWalkPhase || 0) + (Math.abs(state.pvx) / 14) * dt;
      state.py = BALCONY_SUMMIT_Y;
      state.pOnGround = true;
      state.pvy = 0;
      state.jumpsLeft = 2;
      state.pFacing = Math.abs(stepP) > 0.05 ? Math.sign(stepP) : -1;
      state.summitDuetBlend = 0;

      if (state.hy > BALCONY_SUMMIT_Y + 8) {
        // Real ledge-by-ledge jump climb for R. onto the summit (latch jump target until landing!).
        const prevHy = state.hy;
        state.hJumpCd = Math.max(0, (state.hJumpCd || 0) - dt);
        let wpX = 244;
        let wpY = BALCONY_SUMMIT_Y;
        if (!state.hOnGround && Number.isFinite(state.hJumpGoalX)) {
          wpX = state.hJumpGoalX;
          wpY = state.hJumpGoalY;
        } else if (state.hy > 322) { wpX = 170; wpY = 316; }
        else if (state.hy > 270) { wpX = 264; wpY = 264; }
        else if (state.hy > 218) { wpX = 186; wpY = 212; }
        const dxW = wpX - state.hx;
        const dirW = dxW >= 0 ? 1 : -1;
        state.hvx = dirW * Math.min(132, Math.max(58, Math.abs(dxW) * 2.2));
        if (state.hOnGround && state.hJumpCd <= 0 && (state.hy - wpY) >= 18) {
          state.hvy = -Math.min(286, Math.max(216, Math.sqrt(2 * 540 * ((state.hy - wpY) + 18))));
          state.hJumpGoalX = wpX;
          state.hJumpGoalY = wpY;
          state.hOnGround = false;
          state.hJumpCd = 0.36;
        }
        state.hx = Math.max(48, Math.min(432, state.hx + state.hvx * dt));
        state.hvy = Math.min(340, (state.hvy || 0) + 540 * dt);
        state.hy += state.hvy * dt;
        state.hOnGround = false;
        if (state.hvy >= 0) {
          for (const ledge of STATIC_LEDGES) {
            if (state.hx >= ledge.x - 4 && state.hx <= ledge.x + ledge.w + 4 && sweepCrossedY(prevHy, state.hy, ledge.y, 10, 4)) {
              state.hy = ledge.y;
              state.hvy = 0;
              state.hOnGround = true;
              break;
            }
          }
        }
        if (state.hy > BASE_COURTYARD_Y) { state.hy = BASE_COURTYARD_Y; state.hvy = 0; state.hOnGround = true; }
        if (state.hOnGround) { state.hJumpGoalX = null; state.hJumpGoalY = null; }
        if (Math.abs(state.hvx) > 4 && state.hOnGround) state.hWalkPhase = (state.hWalkPhase || 0) + (Math.abs(state.hvx) / 14) * dt;
        state.hFacing = dirW;
      } else {
        const stepH = Math.sign(244 - state.hx) * Math.min(Math.abs(244 - state.hx), 84 * dt);
        state.hx += stepH;
        state.hvx = dt > 0 ? stepH / dt : 0;
        if (Math.abs(state.hvx) > 4) state.hWalkPhase = (state.hWalkPhase || 0) + (Math.abs(state.hvx) / 14) * dt;
        state.hy = BALCONY_SUMMIT_Y;
        state.hOnGround = true;
        state.hvy = 0;
        state.hJumpsLeft = 2;
        state.hFacing = Math.abs(stepH) > 0.05 ? Math.sign(stepH) : 1;
      }
      if (state.hy <= BALCONY_SUMMIT_Y + 8 && Math.abs(state.hx - 244) < 6 && Math.abs(state.px - 266) < 6 && state.finaleTimer >= 0.8) {
        state.finalePhase = "bell_ring";
        state.finaleTimer = 0;
        state.bellRung = false;
        state.pvx = 0;
        state.hvx = 0;
        state.heroLine = "";
        state.heroLineTimer = 0;
      }
      return;
    }

    if (state.finalePhase === "bell_ring") {
      if (!state.bellRung && (keys?.has?.("Space") || keys?.has?.("Enter") || keys?.has?.("KeyE") || state.finaleTimer >= 2.2)) {
        interactTowerChapter(state, audio, helpers);
      }
      if (state.bellRung && state.finaleTimer >= 2.35) {
        state.finalePhase = "wish_choice";
        state.finaleTimer = 0;
        if (!state.signatureTriggered) {
          state.signatureTriggered = true;
          const statsObj = helpers?.stats || state._localStats;
          awardFestivalLight(statsObj, "clocktower");
          const effort = getEffortCelebrationLine(statsObj, "tower", "R.");
          state.heroLine = `${effort.line} Make a wish before they stop.`;
          state.heroLineTimer = 5.2;
          helpers?.onSignature?.({
            id: "clocktower",
            caption: "Top of the clocktower",
            focusX: 256,
            focusY: 120,
            festivalLightId: "clocktower",
            hardEarned: effort.hardEarned,
          });
        }
      }
      return;
    }

    if (state.finalePhase === "wish_choice") {
      state.summitDuetBlend = Math.min(1, (state.summitDuetBlend || 0) + dt / 0.45);
      if (keys?.has?.("Digit1") || keys?.has?.("KeyA") || keys?.has?.("ArrowLeft")) {
        state.selectedWishIdx = 0;
      } else if (keys?.has?.("Digit2") || keys?.has?.("KeyD") || keys?.has?.("ArrowRight")) {
        state.selectedWishIdx = 1;
      }
      if (keys?.has?.("Digit1")) {
        lockWishChoice(state, 0, audio, helpers);
      } else if (keys?.has?.("Digit2")) {
        lockWishChoice(state, 1, audio, helpers);
      } else if (state.finaleTimer >= 14.0) {
        lockWishChoice(state, state.selectedWishIdx, audio, helpers);
      }
      return;
    }

    if (state.finalePhase === "stargaze") {
      state.summitDuetBlend = Math.min(1, (state.summitDuetBlend || 0) + dt / 0.45);
      // Let the sweeping shooting stars, swinging bell & leaning cupped-hands animation speak with minimal quiet lines!
      state.heroLine = "";
      state.heroLineTimer = 0;
      state.poppyLine = "";
      state.poppyLineTimer = 0;
      if (state.finaleTimer >= 3.0 && state.finaleTimer < 6.4) {
        state.poppyLine = "Stop talking and just stay right here with me.";
        state.poppyLineTimer = 1.0;
      }
      // Keep fresh shooting stars drifting cleanly across the sky!
      for (const m of state.meteors) {
        if (m.y > 195 || m.x < -40) {
          m.x = 460 + Math.random() * 80;
          m.y = 6 + Math.random() * 58;
          m.life = 0;
        }
      }
      if (state.finaleTimer >= 2.8 && (keys?.has?.("Space") || keys?.has?.("Enter") || keys?.has?.("KeyE"))) {
        state.won = true;
        state.exiting = true;
      } else if (state.finaleTimer >= 10.5) {
        state.won = true;
        state.exiting = true;
      }
      return;
    }
  }

  // Step 2: Active Climb L1-L5 Guidance Ladder!
  state.beatTimer += dt;
  const statsObj = helpers?.stats || state._localStats;
  const guidance = evaluateGuidanceLadder(statsObj, "tower", state.beatTimer, state.hintTier);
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
    // Never teleport players across floors! Instead widen Lift Gondola dwell assist & pulse gentle hint.
    if (state.beat === 3 && state.heroLineTimer <= 0.2) {
      state.heroLine = "Lift's right there. Come on up.";
      state.heroLineTimer = 4.2;
    }
  }

  // Step 3: Coupled Clockwork Heartbeat, Brake Calipers, Real System Second Tick, & Floor 3 Lift Beam!
  const sysNow = new Date();
  const realSec = sysNow.getSeconds();
  if (state.lastRealSecond !== -1 && realSec !== state.lastRealSecond) {
    // True real-world escapement impulse every local system second!
    state.escapementRock = -(state.escapementRock || 1);
    state.tickFlashTimer = 0.22;
    if (Math.abs(state.py - FLOOR3_CLOCK_DECK_Y) <= 320) {
      audio?.playStoneClack?.(state.escapementRock > 0 ? 0 : 1);
    }
  }
  state.lastRealSecond = realSec;
  state.tickFlashTimer = Math.max(0, (state.tickFlashTimer || 0) - dt);
  state.knockerTimer = Math.max(0, (state.knockerTimer || 0) - dt);
  state.bellStrikerTimer = Math.max(0, (state.bellStrikerTimer || 0) - dt);

  if (state.brakeActive) {
    state.brakeTimer = Math.max(0, (state.brakeTimer || 0) - dt);
    if (state.brakeTimer <= 0) state.brakeActive = false;
  }
  const mechSpeedScale = state.brakeActive ? 0.42 : 1.0;
  state.mechPhase = (state.mechPhase || 0) + dt * mechSpeedScale;
  state.gearAngleMain = (state.gearAngleMain || 0) + dt * 0.9 * mechSpeedScale;
  state.pendulumAngle = Math.sin(state.mechPhase * 1.48) * 0.23;
  const pendBob = computePendulumBob(state.pendulumAngle);
  const pendDx = pendBob.x - (state.prevPendulumX ?? pendBob.x);
  state.prevPendulumX = pendBob.x;

  // Smoothly animate heavy iron storm-shutter louvers closing across middle Floor 4 belfry arch
  const targetShutter = state.shutterClosed ? 1 : 0;
  state.shutterCloseProg = (state.shutterCloseProg || 0) + (targetShutter - (state.shutterCloseProg || 0)) * Math.min(1, dt * 6.5);

  // Animate falling amber oil droplets inside Floor 2 copper lubrication pipes
  if (Array.isArray(state.oilDrips)) {
    for (const drop of state.oilDrips) {
      drop.y += (drop.vy || 30) * dt;
      if (drop.y > 904) {
        drop.y = 664;
        drop.vy = 26 + Math.random() * 14;
      }
    }
  }

  // Vertical Clockwork Brass Counterweight Lift Gondola connecting Floor 3 (y=636) directly to Floor 4 (y=368)!
  state.prevLiftY = state.liftY ?? FLOOR3_LIFT_RAIL.bottomY;
  state.liftY = computeLiftPlatformY(state.mechPhase || 0, guidance.shouldAssist);
  const handTipX = CLOCK_PIVOT.cx;
  const handTipY = CLOCK_PIVOT.cy;

  // Step 4: Floor 4 Belfry Wind Gust Cycle + REAL Damped Pendulum Physics for Banners & Hanging Lanterns!
  if (state.py <= FLOOR4_BELFRY_DECK_Y + 24) {
    state.gustCycleTimer -= dt;
    if (state.gustState === "calm" && state.gustCycleTimer <= 0) {
      state.gustState = "telegraph";
      state.gustCycleTimer = 0.95;
      audio?.playGustWarn?.();
    } else if (state.gustState === "telegraph" && state.gustCycleTimer <= 0) {
      state.gustState = "blowing";
      state.gustCycleTimer = 1.15;
    } else if (state.gustState === "blowing" && state.gustCycleTimer <= 0) {
      state.gustState = "calm";
      state.gustCycleTimer = 2.7;
    }
  } else {
    state.gustState = "calm";
  }

  const shutterWindFactor = 1.0 - (state.shutterCloseProg || 0) * 0.52;
  const liveWindForce = (state.gustState === "blowing" ? -2.8 : state.gustState === "telegraph" ? -1.1 : Math.sin(state.animTime * 1.1) * 0.16) * shutterWindFactor;
  if (!Array.isArray(state.lanternAngles)) {
    state.lanternAngles = [0, 0];
    state.lanternVels = [0, 0];
  }
  for (let i = 0; i < 2; i++) {
    const acc = -16 * state.lanternAngles[i] - 2.6 * state.lanternVels[i] + liveWindForce * (i === 0 ? 1.15 : 0.95);
    state.lanternVels[i] += acc * dt;
    state.lanternAngles[i] = Math.max(-0.55, Math.min(0.55, state.lanternAngles[i] + state.lanternVels[i] * dt));
  }
  if (!Array.isArray(state.bannerAngles)) {
    state.bannerAngles = [0, 0, 0, 0];
    state.bannerVels = [0, 0, 0, 0];
  }
  for (let i = 0; i < 4; i++) {
    const localWind = Math.sin(state.animTime * 1.8 + i * 1.3) * 0.25 + (state.tickFlashTimer > 0 ? 0.12 : 0);
    const acc = -11 * state.bannerAngles[i] - 3.0 * state.bannerVels[i] + localWind * 4.0;
    state.bannerVels[i] += acc * dt;
    state.bannerAngles[i] = Math.max(-0.35, Math.min(0.35, state.bannerAngles[i] + state.bannerVels[i] * dt));
  }

  // Auto-ignite wall sconces when Poppy walks or jumps close with her back-lantern!
  if (!state.litSconces) state.litSconces = {};
  for (const sc of TOWER_SCONCE_POSITIONS) {
    if (!state.litSconces[sc.id] && Math.hypot(state.px - sc.x, state.py - 18 - sc.y) <= 44) {
      state.litSconces[sc.id] = true;
      audio?.playNoteRing?.(Object.keys(state.litSconces).length % 6);
      pushTowerSparks(state, sc.x, sc.y - 2, 10, ["#fad672", "#fff4e2", "#f26b4a"]);
    }
  }

  // Step 5: Poppy Movement, Double-Jump, Ivy Grip & Platform Collisions!
  const leftHeld = keys?.has?.("KeyA") || keys?.has?.("ArrowLeft");
  const rightHeld = keys?.has?.("KeyD") || keys?.has?.("ArrowRight");
  const jumpHeld = keys?.has?.("Space") || keys?.has?.("KeyW") || keys?.has?.("ArrowUp");
  const crouchOrGripHeld = keys?.has?.("KeyS") || keys?.has?.("ArrowDown") || keys?.has?.("KeyE");
  const anyInput = Boolean(leftHeld || rightHeld || jumpHeld || crouchOrGripHeld);

  const compassTick = stepIdleCompass(state.compass, dt, state.py, false, anyInput);
  if (compassTick.shouldNudge && state.heroLineTimer <= 0.2) {
    state.heroLine =
      state.beat === 3
        ? "Lift's by the clock face, right there."
        : "Right here, step up and I'll lift you.";
    state.heroLineTimer = 4.4;
  }

  const inIvyZone = IVY_GRIP_ZONES.some(
    (z) => state.px >= z.x0 && state.px <= z.x1 && state.py >= z.y0 && state.py <= z.y1
  );
  state.grippingIvy = Boolean(crouchOrGripHeld && inIvyZone && state.pOnGround);
  state.pCrouch = state.grippingIvy;

  const moveDir = state.ropeDropAnimTimer > 0 ? 0 : (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
  if (moveDir !== 0 && !state.grippingIvy) state.pFacing = moveDir;

  // Responsive Clocktower Petal Dash on [ShiftLeft / ShiftRight] (latches quick 1-frame taps!).
  const dashPressed = Boolean(state.dashQueued) || keys?.has?.("ShiftLeft") || keys?.has?.("ShiftRight");
  state.dashQueued = false;
  state.dashCd = Math.max(0, (state.dashCd || 0) - dt);
  if (dashPressed && state.dashCd <= 0 && !state.grippingIvy && state.ropeDropAnimTimer <= 0) {
    state.dashTimer = 0.16;
    state.dashCd = 0.58;
    state.dashDir = moveDir !== 0 ? moveDir : (state.pFacing || 1);
    state.pFacing = state.dashDir;
    state.pvy = Math.min(state.pvy, 0);
    pushTowerSparks(state, state.px, state.py - 18, 8, ["#f8bcc8", "#fad672", "#fff4e2"]);
    audio?.playDash?.();
  }
  if ((state.dashTimer || 0) > 0) {
    state.dashTimer = Math.max(0, state.dashTimer - dt);
    state.pvx = (state.dashDir || state.pFacing || 1) * 248;
  } else {
    const targetVx = state.grippingIvy || state.ropeDropAnimTimer > 0 ? 0 : moveDir * 116;
    state.pvx += (targetVx - state.pvx) * Math.min(1, dt * 12);
  }
  if (Math.abs(state.pvx) > 4 && state.pOnGround) {
    state.pWalkPhase = (state.pWalkPhase || 0) + (Math.abs(state.pvx) / 14.0) * dt;
  }

  // Belfry wind push if not gripping ivy (physically halved when Floor 4 storm shutters are closed!).
  if (state.gustState === "blowing" && !state.grippingIvy) {
    const baseGust = guidance.shouldAssist ? -46 : -92;
    state.pvx += baseGust * shutterWindFactor * dt * 5.2;
  }

  if (jumpHeld && !state.jumpLatch && !state.grippingIvy) {
    if (state.pOnGround || state.ridingHand || state.ridingLift || state.ridingPendulum || state.jumpsLeft > 0) {
      state.pvy = state.pOnGround || state.ridingHand || state.ridingLift || state.ridingPendulum ? -224 : -204;
      if (!state.pOnGround && !state.ridingHand && !state.ridingLift && !state.ridingPendulum) state.jumpsLeft = Math.max(0, state.jumpsLeft - 1);
      else state.jumpsLeft = 1;
      state.pOnGround = false;
      state.ridingHand = false;
      state.ridingLift = false;
      state.ridingPendulum = false;
      audio?.playJump?.();
    }
  }
  state.jumpLatch = Boolean(jumpHeld);

  const prevPy = state.py;
  if (state.ridingPendulum) {
    // Ride smoothly atop the swinging brass pendulum bob across Floor 1/2!
    state.px = Math.max(52, Math.min(428, state.px + pendDx + moveDir * 96 * dt));
    state.py = pendBob.y - 24;
    state.pvy = 0;
    state.pOnGround = true;
    state.jumpsLeft = 2;
    if (Math.abs(state.px - pendBob.x) > 28) {
      state.ridingPendulum = false;
    }
  } else if (state.ridingLift) {
    // Ride smoothly on the wide vertical Brass Counterweight Lift Gondola straight to Floor 4!
    state.px = Math.max(52, Math.min(428, state.px + state.pvx * dt));
    state.py = state.liftY;
    state.pvy = 0;
    state.pOnGround = true;
    state.jumpsLeft = 2;
    if (Math.abs(state.px - FLOOR3_LIFT_RAIL.x) > FLOOR3_LIFT_RAIL.w * 0.5 + 8) {
      state.ridingLift = false;
    } else if (state.liftY <= FLOOR4_BELFRY_DECK_Y + 2 && state.px >= 176) {
      state.ridingLift = false;
      state.py = FLOOR4_BELFRY_DECK_Y;
    }
  } else {
    state.px = Math.max(48, Math.min(432, state.px + state.pvx * dt));
    const dashGravity = (state.dashTimer || 0) > 0 ? 0.18 : 1.0;
    state.pvy = Math.min(340, state.pvy + 540 * dashGravity * dt);
    state.py += state.pvy * dt;
    state.pOnGround = false;

    // Collide downward / board the vertical Clockwork Brass Lift Gondola (CHECKED BEFORE STATIC_LEDGES so walking on works!).
    if (state.pvy >= 0) {
      const halfLiftW = FLOOR3_LIFT_RAIL.w * 0.5 + 4;
      if (state.beat >= 3 && Math.abs(state.px - FLOOR3_LIFT_RAIL.x) <= halfLiftW) {
        if (sweepCrossedY(prevPy, state.py, state.liftY, 10, 8) || Math.abs(state.py - state.liftY) <= 6) {
          state.ridingLift = true;
          state.py = state.liftY;
          state.pvy = 0;
          state.pOnGround = true;
          state.jumpsLeft = 2;
          audio?.playNoteRing?.(3);
        }
      }

      // Collide downward with static stone ledges (including generous 8px top-edge mantle forgiveness!)
      if (!state.ridingLift) for (const ledge of STATIC_LEDGES) {
        if (state.px >= ledge.x - 6 && state.px <= ledge.x + ledge.w + 6) {
          if (sweepCrossedY(prevPy, state.py, ledge.y, 8, 2)) {
            state.py = ledge.y;
            state.pvy = 0;
            state.pOnGround = true;
            state.jumpsLeft = 2;
            break;
          }
        }
      }

      // Collide downward with Floor 2 rotating brass gears (coupled to brake lever!).
      if (!state.pOnGround) {
        for (const gear of ROTATING_GEARS) {
          const topY = gear.cy - 6;
          if (Math.abs(state.px - gear.cx) <= gear.platW * 0.5) {
            if (sweepCrossedY(prevPy, state.py, topY, 8, 2)) {
              state.py = topY;
              state.pvy = 0;
              state.pOnGround = true;
              state.jumpsLeft = 2;
              state.px = Math.max(54, Math.min(426, state.px + gear.speed * 16 * mechSpeedScale * dt));
              break;
            }
          }
        }
      }

      // Collide downward with the swinging Floor 1/2 Giant Brass Pendulum Bob cap!
      if (!state.pOnGround) {
        const bobTopY = pendBob.y - 24;
        if (Math.abs(state.px - pendBob.x) <= 24 && sweepCrossedY(prevPy, state.py, bobTopY, 10, 4)) {
          state.ridingPendulum = true;
          state.py = bobTopY;
          state.pvy = 0;
          state.pOnGround = true;
          state.jumpsLeft = 2;
          audio?.playNoteRing?.(1);
        }
      }

      // Keep Floor 3 lift check clean; primary boarding already ran above STATIC_LEDGES.
    }
  }

  // Soft floor-slip catch if Poppy drops far below her current floor checkpoint
  const floorBottomLimit =
    state.beat === 4 ? FLOOR4_BELFRY_DECK_Y + 95 : state.beat === 3 ? FLOOR3_CLOCK_DECK_Y + 110 : SHAFT_HEIGHT;
  if (state.py > floorBottomLimit) {
    triggerTowerSlipReset(
      state,
      state.beat === 3
        ? "MISSED THE CHAIN LIFT! BOARD RIGHT BESIDE THE DIAL TO RIDE UP!"
        : "SLIPPED IN THE BELFRY GUST! HOLD [S / E] ON IVY STONES!",
      audio,
      helpers
    );
    return;
  }

  // Step 6: R. TRUE Second-Player Physics (real gravity, swept ledges/gears/lift, real jumps, independent personal space!).
  const prevHx = state.hx;
  const prevHy = state.hy;
  state.hJumpCd = Math.max(0, (state.hJumpCd || 0) - dt);
  if (state.heroClimb) {
    state.heroClimb.t += dt;
    const u = Math.min(1, state.heroClimb.t / state.heroClimb.duration);
    state.hx = state.heroClimb.ropeX + Math.sin(u * Math.PI * 3) * 1.2;
    state.hy = state.heroClimb.fromY + (state.heroClimb.toY - state.heroClimb.fromY) * u;
    state.hvx = 0;
    state.hvy = 0;
    state.hOnGround = false;
    state.hRidingLift = false;
    if (u >= 1) {
      state.hx = state.heroClimb.ropeX;
      state.hy = state.heroClimb.toY;
      state.hOnGround = true;
      state.heroClimb = null;
      state.highFiveTimer = 0.34;
      audio?.playHighFiveClap?.();
    }
  } else if (state.hRidingLift) {
    // Ride visibly WITH Poppy atop the Brass Chain Elevator Gondola straight to Floor 4!
    const liftSlotX = Math.max(FLOOR3_LIFT_RAIL.x - 18, Math.min(FLOOR3_LIFT_RAIL.x + 18, state.ridingLift ? state.px - 18 * (state.pFacing || 1) : FLOOR3_LIFT_RAIL.x - 8));
    state.hx += (liftSlotX - state.hx) * Math.min(1, dt * 6.0);
    state.hy = state.liftY;
    state.hvx = dt > 0 ? (state.hx - prevHx) / dt : 0;
    state.hvy = 0;
    state.hOnGround = true;
    state.hFacing = state.px >= state.hx ? 1 : -1;
    // Step cleanly off onto Floor 4 deck once the gondola pauses at the top!
    if (state.liftY <= FLOOR4_BELFRY_DECK_Y + 3 && !state.ridingLift && state.py <= FLOOR4_BELFRY_DECK_Y + 24) {
      state.hRidingLift = false;
      state.hx = Math.max(state.hx, 192);
      state.hy = FLOOR4_BELFRY_DECK_Y;
      state.hOnGround = true;
      state.hvx = 48;
      pushTowerSparks(state, state.hx, state.hy, 5, ["#fad672", "#d9a86c"]);
    }
    // Step back off onto Floor 3 if Poppy decides not to ride up!
    if (!state.ridingLift && state.py > FLOOR3_CLOCK_DECK_Y - 24 && state.liftY >= FLOOR3_CLOCK_DECK_Y - 4) {
      state.hRidingLift = false;
      state.hy = FLOOR3_CLOCK_DECK_Y;
      state.hOnGround = true;
    }
  } else {
    // Choose a natural independent goal X (never whips behind Poppy's back like a magnet!).
    if (Math.abs(state.hx - state.px) > 16) {
      state.hSide = state.hx >= state.px ? 1 : -1;
    }
    const wantBoostSpot1 = !state.rope1Dropped && state.py < 1090 && state.hy > 1020 && state.hy < 1100;
    const wantBoostSpot2 = state.rope1Dropped && !state.rope2Dropped && state.py < 760 && state.hy > 700 && state.hy < 770;
    const wantElevator = (state.ridingLift || state.py < FLOOR3_CLOCK_DECK_Y - 30) && state.hy >= FLOOR3_CLOCK_DECK_Y - 24 && state.hy <= FLOOR3_CLOCK_DECK_Y + 20;

    let goalX = state.hx;
    let goalY = state.hy;
    // Latch active mid-air jump target until landing so crossing a floor Y threshold never reverses him mid-flight!
    if (!state.hOnGround && Number.isFinite(state.hJumpGoalX)) {
      goalX = state.hJumpGoalX;
      goalY = state.hJumpGoalY;
    } else if (wantElevator) {
      goalX = FLOOR3_LIFT_RAIL.x;
      goalY = state.liftY;
    } else if (wantBoostSpot1) {
      goalX = 276;
      goalY = 1076;
    } else if (wantBoostSpot2) {
      goalX = 120;
      goalY = 744;
    } else {
      // Relaxed human hysteresis: stay put calmly unless Poppy drifts > 74px away or climbs > 30px above/below!
      const rawDistX = Math.abs(state.px - state.hx);
      const rawDistY = Math.abs(state.py - state.hy);
      if (rawDistX > 74 || rawDistY > 28) state.hStrolling = true;
      else if (rawDistX <= 46 && rawDistY <= 18) state.hStrolling = false;

      if (state.hStrolling) {
        goalX = Math.max(54, Math.min(426, state.px + (state.hSide || -1) * 44));
        goalY = state.py;
        // Full 4-floor edge-to-edge waypoint planner (walks to takeoff edge before jumping across gaps/gears!).
        if (state.py < state.hy - 28) {
          if (state.hy > 1130) {
            goalX = 122; goalY = 1126;
          } else if (state.hy > 1084 && state.hy <= 1130) {
            goalX = state.hx < 156 ? 166 : 226; goalY = state.hx < 156 ? 1126 : 1076;
          } else if (state.rope1Dropped && (state.rope1Unroll || 0) >= 0.9 && state.hy >= 1066 && state.hy <= 1084) {
            goalX = 270; goalY = 1076;
            if (Math.abs(state.hx - 270) < 18 && !state.heroClimb) {
              state.heroClimb = { ropeX: 270, fromY: 1076, toY: 972, t: 0, duration: 1.05 };
            }
          } else if (state.hy > 918 && state.hy <= 982) {
            goalX = 298; goalY = FLOOR2_DECK_Y;
          } else if (state.hy > 860 && state.hy <= 918) {
            // Walk directly beneath Gear A so R. lands cleanly on its moving brass crown (y=850).
            goalX = 172; goalY = 850;
          } else if (state.hy > 804 && state.hy <= 860) {
            // Step to Gear A's right lip (x=192) before leaping cleanly across to Gear B (x=304, y=794)!
            goalX = state.hx < 184 ? 192 : 300; goalY = state.hx < 184 ? 850 : 794;
          } else if (state.hy > 750 && state.hy <= 804) {
            // Step to Gear B's left lip (x=280) before leaping cleanly onto the Floor 2 upper boost deck (x=184, y=744)!
            goalX = state.hx > 286 ? 280 : 182; goalY = state.hx > 286 ? 794 : 744;
          } else if (state.rope2Dropped && (state.rope2Unroll || 0) >= 0.9 && state.hy >= 734 && state.hy <= 750) {
            goalX = 132; goalY = 744;
            if (Math.abs(state.hx - 132) < 18 && !state.heroClimb) {
              state.heroClimb = { ropeX: 132, fromY: 744, toY: FLOOR3_CLOCK_DECK_Y, t: 0, duration: 1.05 };
            }
          } else if (state.hy <= FLOOR4_BELFRY_DECK_Y + 6 && state.hy > BALCONY_SUMMIT_Y + 8) {
            if (state.hy > 322) { goalX = 170; goalY = 316; }
            else if (state.hy > 270) { goalX = 264; goalY = 264; }
            else if (state.hy > 218) { goalX = 186; goalY = 212; }
            else { goalX = 244; goalY = BALCONY_SUMMIT_Y; }
          }
        }
      }
    }

    // Real second-player physics with crisp human double-jump/dash reach across gears & ledges (zero teleports!).
    {
      const dxGoal = goalX - state.hx;
      const moveDirH = dxGoal >= 0 ? 1 : -1;
      const airMaxSpeed = 164;
      const groundMaxSpeed = 128;
      const maxSpd = state.hOnGround ? groundMaxSpeed : airMaxSpeed;
      const desiredHvx = Math.abs(dxGoal) > 6 ? moveDirH * Math.min(maxSpd, Math.max(64, Math.abs(dxGoal) * 2.1)) : 0;
      state.hvx += (desiredHvx - (state.hvx || 0)) * Math.min(1, dt * (state.hOnGround ? 12 : 6.5));
      if (Math.abs(state.hvx) < 2 && desiredHvx === 0) state.hvx = 0;

      // Real platforming jump planning matched to Poppy's true tower jump reach (<= 66px vertical, <= 165px horizontal!).
      if (state.hOnGround && state.hJumpCd <= 0) {
        const curLedge = findSupportingTowerLedge(state.hx, state.hy);
        const nearEdge = curLedge && ((moveDirH > 0 && state.hx >= curLedge.x + curLedge.w - 18) || (moveDirH < 0 && state.hx <= curLedge.x + 18));
        const verticalStep = state.hy - goalY;
        const reachableClimb = verticalStep >= 18 && verticalStep <= 66 && Math.abs(dxGoal) <= 165;
        const shouldHopLift = wantElevator && Math.abs(state.hx - FLOOR3_LIFT_RAIL.x) < 52 && Math.abs(state.liftY - state.hy) < 46;
        if (shouldHopLift) {
          state.hRidingLift = true;
          state.hy = state.liftY;
          state.hvy = 0;
          state.hOnGround = true;
          pushTowerSparks(state, state.hx, state.hy, 5, ["#fad672", "#fff4e2"]);
        } else if (reachableClimb || (nearEdge && verticalStep >= -24 && verticalStep <= 66 && Math.abs(dxGoal) > 14)) {
          const dyClimb = Math.max(28, Math.min(68, verticalStep));
          state.hvy = -Math.min(298, Math.max(216, Math.sqrt(2 * 540 * (dyClimb + 18))));
          state.hvx = moveDirH * Math.min(airMaxSpeed, Math.max(82, Math.abs(dxGoal) * 1.65));
          state.hJumpGoalX = goalX;
          state.hJumpGoalY = goalY;
          state.hOnGround = false;
          state.hJumpCd = 0.36;
          pushTowerSparks(state, state.hx, state.hy, 4, ["#d9a86c", "#fff4e2"]);
        }
      }

      // Apply real gravity & horizontal integration with swept landing collision on ALL ledges + gears + lift!
      state.hx = Math.max(48, Math.min(432, state.hx + state.hvx * dt));
      state.hvy = Math.min(340, (state.hvy || 0) + 540 * dt);
      state.hy += state.hvy * dt;
      state.hOnGround = false;

      if (state.hvy >= 0) {
        if (Math.abs(state.hx - FLOOR3_LIFT_RAIL.x) <= FLOOR3_LIFT_RAIL.w * 0.5 + 4 && sweepCrossedY(prevHy, state.hy, state.liftY, 10, 8)) {
          state.hRidingLift = true;
          state.hy = state.liftY;
          state.hvy = 0;
          state.hOnGround = true;
        }
        if (!state.hRidingLift) {
          for (const ledge of STATIC_LEDGES) {
            if (state.hx >= ledge.x - 4 && state.hx <= ledge.x + ledge.w + 4 && sweepCrossedY(prevHy, state.hy, ledge.y, 10, 4)) {
              state.hy = ledge.y;
              state.hvy = 0;
              state.hOnGround = true;
              break;
            }
          }
        }
        if (!state.hOnGround) {
          for (const gear of ROTATING_GEARS) {
            const topY = gear.cy - 6;
            if (Math.abs(state.hx - gear.cx) <= gear.platW * 0.5 && sweepCrossedY(prevHy, state.hy, topY, 10, 4)) {
              state.hy = topY;
              state.hvy = 0;
              state.hOnGround = true;
              break;
            }
          }
        }
      }
      // Floor safety catch strictly at courtyard base so R. never falls out of the world.
      if (state.hy > BASE_COURTYARD_Y) {
        state.hy = BASE_COURTYARD_Y;
        state.hvy = 0;
        state.hOnGround = true;
      }
      if (state.hOnGround) {
        state.hJumpGoalX = null;
        state.hJumpGoalY = null;
      }
      if (Math.abs(state.hvx) > 4 && state.hOnGround) {
        state.hWalkPhase = (state.hWalkPhase || 0) + (Math.abs(state.hvx) / 14.0) * dt;
      }
      state.hFacing = Math.abs(state.hvx) > 8 ? (state.hvx > 0 ? 1 : -1) : (state.px >= state.hx ? 1 : -1);
    }
  }

  // Step 7: Floor Progression & Summit Parapet Wrist-Catch Trigger!
  if (state.beat === 1 && state.py <= FLOOR2_DECK_Y + 4 && state.rope1Dropped) {
    advanceTowerFloor(state, 2, audio, helpers);
  } else if (state.beat <= 2 && state.py <= FLOOR3_CLOCK_DECK_Y + 4 && state.rope2Dropped) {
    advanceTowerFloor(state, 3, audio, helpers);
  } else if (state.beat <= 3 && state.py <= FLOOR4_BELFRY_DECK_Y + 4) {
    advanceTowerFloor(state, 4, audio, helpers);
  }

  if (state.py <= BALCONY_SUMMIT_Y + 6 && state.px >= 200) {
    // Ground Poppy & R. immediately so Poppy NEVER stays stuck in her red mid-air double-jump spin ring!
    state.finalePhase = "wrist_catch";
    state.finaleTimer = 0;
    state.py = BALCONY_SUMMIT_Y;
    state.pvx = 0;
    state.pvy = 0;
    state.pOnGround = true;
    state.jumpsLeft = 2;
    state.hitstopTimer = 0.04;
    state.shakeTimer = 0.08;
    audio?.playThud?.();
    pushTowerSparks(state, state.px, BALCONY_SUMMIT_Y + 2, 8, ["#d9a86c", "#fad672", "#fff4e2"]);
    state.heroLine = "";
    state.heroLineTimer = 0;
    return;
  }

  // Smooth vertical camera tracking (frames the FULL Floor 3 Great Clock Dial cleanly below the top HUD bar!)
  const onFloor3Dial = state.py >= 520 && state.py <= 646 && state.beat >= 3;
  const desiredCamY = onFloor3Dial
    ? 378
    : Math.max(0, Math.min(SHAFT_HEIGHT - 270, state.py - 168));
  state.camY = expDamp(state.camY, desiredCamY, 6.5, dt);
  clampChapterActor(state, "px", "py", "pvx", "pvy", { minX: 48, maxX: 432, minY: 16, maxY: BASE_COURTYARD_Y + 4 }, 108, BASE_COURTYARD_Y);
  state.hudProgress = Math.max(
    0,
    Math.min(1, (BASE_COURTYARD_Y - state.py) / (BASE_COURTYARD_Y - BALCONY_SUMMIT_Y))
  );

  // Guard tip X/Y reference so linter knows handTipX/Y are live
  void handTipX;
  void handTipY;
}

function drawBrassGear(ctx, cx, cy, radius, angle, isBackground = false) {
  // Step 1: Draw sculpted interlocking clockwork gear with beveled teeth, pierced spokes, rivets & brass sheen.
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(angle);
  const toothCount = radius >= 46 ? 12 : radius >= 30 ? 10 : 8;
  const inkCol = isBackground ? "#191529" : "#1b1224";
  const rimCol = isBackground ? "#4b3838" : "#d9a86c";
  const rimDark = isBackground ? "#32252e" : "#8f5932";
  const rimHi = isBackground ? "#715246" : "#fad672";

  // Teeth around perimeter
  for (let tooth = 0; tooth < toothCount; tooth++) {
    ctx.save();
    ctx.rotate((tooth * Math.PI * 2) / toothCount);
    ctx.fillStyle = inkCol;
    ctx.fillRect(-5, -radius - 6, 10, 9);
    ctx.fillStyle = rimDark;
    ctx.fillRect(-4, -radius - 5, 8, 7);
    ctx.fillStyle = rimCol;
    ctx.fillRect(-3, -radius - 5, 6, 4);
    ctx.fillStyle = rimHi;
    ctx.fillRect(-2, -radius - 5, 4, 2);
    ctx.restore();
  }

  // Outer brass ring
  ctx.fillStyle = inkCol;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rimDark;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rimCol;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isBackground ? "#1e1a2e" : "#221a30";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(7, radius - 8), 0, Math.PI * 2);
  ctx.fill();

  // Pierced radial spokes + inner boss ring
  const spokeCount = radius >= 30 ? 6 : 4;
  for (let sp = 0; sp < spokeCount; sp++) {
    ctx.save();
    ctx.rotate((sp * Math.PI * 2) / spokeCount);
    ctx.fillStyle = rimDark;
    ctx.fillRect(-3, -radius + 7, 6, radius - 11);
    ctx.fillStyle = rimCol;
    ctx.fillRect(-1.5, -radius + 8, 3, radius - 13);
    if (!isBackground) {
      ctx.fillStyle = rimHi;
      ctx.fillRect(-1, -radius + 10, 2, 2);
    }
    ctx.restore();
  }

  // Center axle hub with highlight rivets
  const hubR = Math.max(6, Math.round(radius * 0.24));
  ctx.fillStyle = inkCol;
  ctx.beginPath();
  ctx.arc(0, 0, hubR + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rimCol;
  ctx.beginPath();
  ctx.arc(0, 0, hubR - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rimHi;
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
}

function drawTowerSconce(ctx, sx, sy, time, seed = 0, isLit = true) {
  // Step 1: Draw ornate wrought-iron bracketed sconce; unlit lamps stay cool slate-blue until Poppy's lantern ignites them!
  const wallDir = sx < 240 ? -1 : 1;
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(wallDir < 0 ? sx - 11 : sx, sy - 1, 11, 3);
  ctx.fillRect(sx - 4, sy - 9, 8, 15);
  // Scrolled iron bracket curl above & below
  ctx.fillStyle = "#524c64";
  ctx.fillRect(wallDir < 0 ? sx - 10 : sx + 1, sy, 9, 1);
  ctx.fillRect(wallDir < 0 ? sx - 8 : sx + 4, sy - 4, 3, 2);
  ctx.fillRect(wallDir < 0 ? sx - 8 : sx + 4, sy + 2, 3, 2);
  ctx.fillRect(sx - 3, sy - 6, 6, 10);
  // Brass lantern cap & finial
  ctx.fillStyle = "#8f5932";
  ctx.fillRect(sx - 4, sy - 8, 8, 2);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(sx - 2, sy - 10, 4, 2);

  if (!isLit) {
    ctx.fillStyle = "#2f3954";
    ctx.fillRect(sx - 2, sy - 5, 4, 7);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(sx - 1, sy - 2, 2, 3);
    const cool = ctx.createRadialGradient(sx, sy - 2, 1, sx, sy - 2, 12);
    cool.addColorStop(0, "rgba(140, 163, 209, 0.14)");
    cool.addColorStop(1, "rgba(140, 163, 209, 0)");
    ctx.fillStyle = cool;
    ctx.beginPath();
    ctx.arc(sx, sy - 2, 12, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const flicker = Math.sin(time * 9 + seed * 2.1) * 0.06 + Math.cos(time * 15 + seed) * 0.03;
  ctx.fillStyle = "#f26b4a";
  ctx.fillRect(sx - 2, sy - 5, 4, 7);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(sx - 2, sy - 4, 4, 5);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(sx - 1, sy - 3 + (flicker > 0.02 ? -1 : 0), 2, 3);
  const glowR = 50 + flicker * 26;
  const glow = ctx.createRadialGradient(sx, sy - 1, 2, sx, sy - 1, glowR);
  glow.addColorStop(0, "rgba(255, 224, 130, 0.34)");
  glow.addColorStop(0.45, "rgba(229, 150, 56, 0.15)");
  glow.addColorStop(1, "rgba(229, 150, 56, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy - 1, glowR, 0, Math.PI * 2);
  ctx.fill();
}

function drawTowerBanner(ctx, bx, by, bannerH, clothHex, physAngle = 0) {
  // Step 1: Draw swaying heraldic festival banner driven by damped wind/tick physics, with gold brocade & astrolabe motif.
  const sway = Math.round((physAngle || 0) * 28);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(bx - 9, by - 2, 19, 4);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(bx - 8, by - 1, 17, 2);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(bx - 10, by - 2, 3, 4);
  ctx.fillRect(bx + 8, by - 2, 3, 4);

  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(bx - 7, by + 2);
  ctx.lineTo(bx + 8, by + 2);
  ctx.lineTo(bx + 8 + sway, by + bannerH);
  ctx.lineTo(bx + sway, by + bannerH - 8);
  ctx.lineTo(bx - 7 + sway, by + bannerH);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = clothHex;
  ctx.beginPath();
  ctx.moveTo(bx - 5, by + 3);
  ctx.lineTo(bx + 6, by + 3);
  ctx.lineTo(bx + 6 + sway, by + bannerH - 2);
  ctx.lineTo(bx + sway, by + bannerH - 10);
  ctx.lineTo(bx - 5 + sway, by + bannerH - 2);
  ctx.closePath();
  ctx.fill();

  // Gold brocade border stitching, astrolabe ring & hanging fringe tassels
  ctx.fillStyle = "#fad672";
  ctx.fillRect(bx - 4, by + 5, 1, bannerH - 13);
  ctx.fillRect(bx + 4, by + 5, 1, bannerH - 13);
  const midSway = Math.round(sway * 0.4);
  ctx.fillRect(bx - 2 + midSway, by + 15, 5, 1);
  ctx.fillRect(bx - 2 + midSway, by + 19, 5, 1);
  ctx.fillRect(bx - 2 + midSway, by + 15, 1, 5);
  ctx.fillRect(bx + 2 + midSway, by + 15, 1, 5);
  ctx.fillRect(bx + midSway, by + 13, 1, 9);
  for (const txOff of [-5, 0, 5]) {
    ctx.fillRect(bx + txOff + sway, by + bannerH - (txOff === 0 ? 9 : 1), 1, 3);
  }
}

function drawLancetWindow(ctx, wx, wy, w, h, time, openSky = false, gustActive = false, shutterProg = 0) {
  // Step 1: Draw carved Gothic pointed arch window with stained-glass diamond lattice or working iron storm shutters!
  const halfW = w * 0.5;
  const springY = wy + Math.round(w * 0.52);

  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(wx - 4, wy + h + 2);
  ctx.lineTo(wx - 4, springY);
  ctx.quadraticCurveTo(wx - 4, wy - 4, wx + halfW, wy - 8);
  ctx.quadraticCurveTo(wx + w + 4, wy - 4, wx + w + 4, springY);
  ctx.lineTo(wx + w + 4, wy + h + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#4f526f";
  ctx.beginPath();
  ctx.moveTo(wx - 2, wy + h);
  ctx.lineTo(wx - 2, springY);
  ctx.quadraticCurveTo(wx - 2, wy - 1, wx + halfW, wy - 5);
  ctx.quadraticCurveTo(wx + w + 2, wy - 1, wx + w + 2, springY);
  ctx.lineTo(wx + w + 2, wy + h);
  ctx.closePath();
  ctx.fill();

  const winGrad = ctx.createLinearGradient(0, wy, 0, wy + h);
  winGrad.addColorStop(0.0, "#10162f");
  winGrad.addColorStop(0.55, openSky ? "#263664" : "#222f58");
  winGrad.addColorStop(1.0, openSky ? "#494670" : "#3a3860");
  ctx.fillStyle = winGrad;
  ctx.beginPath();
  ctx.moveTo(wx + 2, wy + h);
  ctx.lineTo(wx + 2, springY + 1);
  ctx.quadraticCurveTo(wx + 2, wy + 2, wx + halfW, wy - 1);
  ctx.quadraticCurveTo(wx + w - 2, wy + 2, wx + w - 2, springY + 1);
  ctx.lineTo(wx + w - 2, wy + h);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx + 2, wy + h);
  ctx.lineTo(wx + 2, springY + 1);
  ctx.quadraticCurveTo(wx + 2, wy + 2, wx + halfW, wy - 1);
  ctx.quadraticCurveTo(wx + w - 2, wy + 2, wx + w - 2, springY + 1);
  ctx.lineTo(wx + w - 2, wy + h);
  ctx.closePath();
  ctx.clip();

  for (let st = 0; st < 8; st++) {
    const sx = wx + 5 + ((st * 17 + wy) % Math.max(8, w - 10));
    const sy = wy + 6 + ((st * 23) % Math.max(12, h - 14));
    ctx.fillStyle = (st + Math.floor(time * 2)) % 3 === 0 ? "#fad672" : "#fff4e2";
    ctx.fillRect(sx, sy, 1, 1);
  }
  ctx.fillStyle = "#19213c";
  ctx.beginPath();
  ctx.moveTo(wx, wy + h);
  ctx.lineTo(wx + Math.round(w * 0.35), wy + h - 18);
  ctx.lineTo(wx + Math.round(w * 0.72), wy + h - 10);
  ctx.lineTo(wx + w, wy + h - 22);
  ctx.lineTo(wx + w, wy + h);
  ctx.closePath();
  ctx.fill();

  if (openSky) {
    const speed = gustActive ? 190 : 54;
    const streakAlpha = (gustActive ? 0.55 : 0.25) * (1 - shutterProg * 0.78);
    ctx.fillStyle = gustActive ? `rgba(255, 244, 226, ${streakAlpha.toFixed(2)})` : `rgba(201, 235, 242, ${streakAlpha.toFixed(2)})`;
    for (let ws = 0; ws < 4; ws++) {
      const yLine = wy + 18 + ws * 24;
      const xOff = w - (((Math.round(time * speed + ws * 37)) % (w + 34)) - 17);
      ctx.fillRect(wx + xOff, yLine, gustActive ? 22 : 12, 1);
    }
    // Working riveted iron storm-shutter louvers closing across the arch when shutterProg > 0!
    if (shutterProg > 0.01) {
      const slatPitch = 24;
      const slatH = Math.max(2, Math.round(2 + shutterProg * 22));
      for (let sy = wy + 8; sy < wy + h; sy += slatPitch) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(wx + 1, sy - 1, w - 2, slatH + 2);
        ctx.fillStyle = "#3c4059";
        ctx.fillRect(wx + 2, sy, w - 4, slatH);
        ctx.fillStyle = "#626685";
        ctx.fillRect(wx + 2, sy, w - 4, 2);
        ctx.fillStyle = "#d9a86c";
        ctx.fillRect(wx + 4, sy + 1, 2, 2);
        ctx.fillRect(wx + w - 6, sy + 1, 2, 2);
      }
      // Central vertical iron pull-rod
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(wx + halfW - 1, wy + 6, 3, h - 6);
    }
  } else {
    // Gothic trefoil stone tracery & diagonal leaded stained-glass diamond lattice
    ctx.strokeStyle = "rgba(27, 18, 36, 0.42)";
    ctx.lineWidth = 1;
    for (let dy = 0; dy < h + w; dy += 16) {
      ctx.beginPath();
      ctx.moveTo(wx, wy + dy);
      ctx.lineTo(wx + w, wy + dy - w);
      ctx.moveTo(wx + w, wy + dy);
      ctx.lineTo(wx, wy + dy - w);
      ctx.stroke();
    }
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wx + halfW - 1, wy + 2, 2, h);
    ctx.fillRect(wx + 2, wy + Math.round(h * 0.45), w - 4, 2);
    ctx.fillRect(wx + 2, wy + Math.round(h * 0.74), w - 4, 2);
    ctx.fillStyle = "rgba(250, 214, 114, 0.35)";
    ctx.fillRect(wx + halfW - 4, wy + 12, 8, 8);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(wx + halfW - 1, wy + 15, 2, 2);
  }
  ctx.restore();

  ctx.fillStyle = "#1b1224";
  ctx.fillRect(wx - 6, wy + h, w + 12, 5);
  ctx.fillStyle = "#767691";
  ctx.fillRect(wx - 5, wy + h + 1, w + 10, 2);

  const beamAlpha = (openSky ? 0.085 : 0.055) * (1 - shutterProg * 0.78);
  ctx.save();
  ctx.fillStyle = `rgba(220, 234, 255, ${beamAlpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(wx + 4, wy + h - 4);
  ctx.lineTo(wx + w - 4, springY + 6);
  ctx.lineTo(wx + w - 58, wy + h + 96);
  ctx.lineTo(wx - 54, wy + h + 96);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTowerMasonryShell(ctx, imgs, time, camY, state) {
  // Step 1: Solid opaque stone clocktower shaft (eliminates ghost-mountains bleeding through bricks!) + grand exterior silhouette!
  const wallLeft = 36;
  const wallW = 408;
  const shaftGrad = ctx.createLinearGradient(0, 152, 0, SHAFT_HEIGHT);
  shaftGrad.addColorStop(0.0, "#1d223b");
  shaftGrad.addColorStop(0.32, "#191c31");
  shaftGrad.addColorStop(0.68, "#18182b");
  shaftGrad.addColorStop(1.0, "#141222");
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(wallLeft, 152, wallW, SHAFT_HEIGHT - 152);

  // Coursed shaded ashlar masonry blocks with deterministic variation (zero noisy flickering!)
  for (let rowY = 160; rowY < SHAFT_HEIGHT; rowY += 16) {
    const rowIdx = Math.floor(rowY / 16);
    const stagger = (rowIdx % 2) * 16;
    for (let bx = wallLeft + 8 - stagger; bx < wallLeft + wallW - 8; bx += 32) {
      const hash = Math.abs(Math.imul(bx * 37 + rowIdx * 91, 2654435761)) % 10;
      if (hash < 3) {
        ctx.fillStyle = "rgba(76, 77, 102, 0.19)";
        ctx.fillRect(Math.max(wallLeft + 8, bx + 1), rowY + 1, Math.min(30, wallLeft + wallW - 8 - Math.max(wallLeft + 8, bx + 1)), 14);
      } else if (hash === 7) {
        ctx.fillStyle = "rgba(18, 12, 28, 0.34)";
        ctx.fillRect(Math.max(wallLeft + 8, bx + 1), rowY + 1, Math.min(30, wallLeft + wallW - 8 - Math.max(wallLeft + 8, bx + 1)), 14);
      }
      // Faint highlight along top stone edge
      if (hash < 5) {
        ctx.fillStyle = "rgba(166, 165, 186, 0.08)";
        ctx.fillRect(Math.max(wallLeft + 8, bx + 1), rowY + 1, Math.min(28, wallLeft + wallW - 8 - Math.max(wallLeft + 8, bx + 1)), 1);
      }
    }
    ctx.fillStyle = "rgba(12, 9, 20, 0.55)";
    ctx.fillRect(wallLeft + 8, rowY, wallW - 16, 1);
  }

  // Carved stone floor stringcourses & brass trim friezes + ribbed Gothic spandrel arches & iron tie-rods!
  for (const corniceY of [FLOOR2_DECK_Y, FLOOR3_CLOCK_DECK_Y, FLOOR4_BELFRY_DECK_Y]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wallLeft - 4, corniceY + 8, wallW + 8, 8);
    ctx.fillStyle = "#484966";
    ctx.fillRect(wallLeft - 2, corniceY + 9, wallW + 4, 4);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(wallLeft + 8, corniceY + 13, wallW - 16, 2);
    // Corbelled stone spandrel arches + wrought-iron tie-rod & S-scroll wall anchor plates
    ctx.fillStyle = "#2b2c42";
    ctx.fillRect(wallLeft + 8, corniceY + 15, 22, 12);
    ctx.fillRect(wallLeft + wallW - 30, corniceY + 15, 22, 12);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wallLeft + 14, corniceY + 20, 404 - 12, 2);
    ctx.fillStyle = "#524c64";
    ctx.fillRect(wallLeft + 14, corniceY + 20, 404 - 12, 1);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(wallLeft + 10, corniceY + 16, 4, 9);
    ctx.fillRect(wallLeft + wallW - 14, corniceY + 16, 4, 9);
  }

  // Curved brass calibration degree scale behind the swinging pendulum bob arc
  ctx.strokeStyle = "rgba(217, 168, 108, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(PENDULUM_PIVOT_X, PENDULUM_PIVOT_Y, PENDULUM_LEN, Math.PI * 0.40, Math.PI * 0.60);
  ctx.stroke();

  // Swinging Rideable Giant Brass Pendulum descending down the rear center shaft (exact sync with computePendulumBob!)
  const pendSwing = state.pendulumAngle || 0;
  ctx.save();
  ctx.translate(PENDULUM_PIVOT_X, PENDULUM_PIVOT_Y);
  ctx.rotate(pendSwing);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-3, 0, 7, PENDULUM_LEN + 26);
  ctx.fillStyle = "#6c4830";
  ctx.fillRect(-2, 0, 5, PENDULUM_LEN + 24);
  ctx.fillStyle = "#b58548";
  ctx.fillRect(-1, 0, 2, PENDULUM_LEN + 22);
  // Sculpted brass pendulum bob with concentric sun-ray rings, rivets & bottom plumb spike
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(0, PENDULUM_LEN, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a5a32";
  ctx.beginPath();
  ctx.arc(0, PENDULUM_LEN, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath();
  ctx.arc(-2, PENDULUM_LEN - 2, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.beginPath();
  ctx.arc(-7, PENDULUM_LEN - 8, 7, 0, Math.PI * 2);
  ctx.fill();
  // Pointed bottom brass plumb spike
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, PENDULUM_LEN + 25, 4, 8);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-1, PENDULUM_LEN + 25, 2, 7);
  ctx.restore();

  // Horizontal riveted brass foot-platform cap atop the pendulum bob (world space so Poppy stands flat!)
  const pendBobWorld = computePendulumBob(pendSwing);
  const capX = Math.round(pendBobWorld.x - 18);
  const capY = Math.round(pendBobWorld.y - 26);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(capX - 1, capY - 1, 38, 7);
  ctx.fillStyle = "#b0723b";
  ctx.fillRect(capX, capY, 36, 5);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(capX + 1, capY, 34, 2);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(capX + 2, capY, 32, 1);

  // Floor 1 Grand Arched Entrance Doorway ("Door's rusted shut") with voussoirs, iron studs & rattling bronze knockers!
  const doorX = 188;
  const doorW = 68;
  const doorTopY = BASE_COURTYARD_Y - 82;
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(doorX - 8, BASE_COURTYARD_Y);
  ctx.lineTo(doorX - 8, doorTopY + 34);
  ctx.arc(doorX + doorW * 0.5, doorTopY + 34, doorW * 0.5 + 8, Math.PI, 0);
  ctx.lineTo(doorX + doorW + 8, BASE_COURTYARD_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#4c4d66";
  ctx.beginPath();
  ctx.moveTo(doorX - 4, BASE_COURTYARD_Y);
  ctx.lineTo(doorX - 4, doorTopY + 34);
  ctx.arc(doorX + doorW * 0.5, doorTopY + 34, doorW * 0.5 + 4, Math.PI, 0);
  ctx.lineTo(doorX + doorW + 4, BASE_COURTYARD_Y);
  ctx.closePath();
  ctx.fill();
  // Heavy iron-bound oak double door planks
  ctx.fillStyle = "#472924";
  ctx.beginPath();
  ctx.moveTo(doorX, BASE_COURTYARD_Y);
  ctx.lineTo(doorX, doorTopY + 34);
  ctx.arc(doorX + doorW * 0.5, doorTopY + 34, doorW * 0.5, Math.PI, 0);
  ctx.lineTo(doorX + doorW, BASE_COURTYARD_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2c1718";
  ctx.fillRect(doorX + doorW * 0.5 - 1, doorTopY + 4, 2, BASE_COURTYARD_Y - doorTopY - 4);
  for (let plankX = doorX + 10; plankX < doorX + doorW - 6; plankX += 11) {
    ctx.fillRect(plankX, doorTopY + 14, 1, BASE_COURTYARD_Y - doorTopY - 14);
  }
  // Rusted iron strap hinges, nail studs & big crossbar latch
  ctx.fillStyle = "#3a3846";
  ctx.fillRect(doorX + 2, BASE_COURTYARD_Y - 56, doorW - 4, 5);
  ctx.fillRect(doorX + 2, BASE_COURTYARD_Y - 26, doorW - 4, 5);
  ctx.fillStyle = "#8f4e36";
  ctx.fillRect(doorX + 14, BASE_COURTYARD_Y - 42, doorW - 28, 4);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(doorX + 24, BASE_COURTYARD_Y - 41, 4, 4);
  ctx.fillRect(doorX + 40, BASE_COURTYARD_Y - 41, 4, 4);
  // Twin interactive bronze ring knockers that rattle when tested with [E]!
  const knockerJolt = (state.knockerTimer || 0) > 0 ? Math.round(Math.sin(state.knockerTimer * 45) * 3) : 0;
  for (const kx of [doorX + 20, doorX + 48]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(kx - 4, BASE_COURTYARD_Y - 44, 8, 8);
    ctx.fillStyle = "#8f5932";
    ctx.fillRect(kx - 3, BASE_COURTYARD_Y - 43, 6, 6);
    ctx.strokeStyle = "#d9a86c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(kx + knockerJolt, BASE_COURTYARD_Y - 38, 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Twin tall Gothic lancet windows on Floors 1 & 2 revealing real stars outside (cleared east of pendulum bob!)
  drawLancetWindow(ctx, 336, 1020, 48, 112, time, false, false, 0);
  drawLancetWindow(ctx, 94, 774, 44, 108, time, false, false, 0);
  drawLancetWindow(ctx, 342, 774, 44, 108, time, false, false, 0);

  // Three soaring open belfry arches on Floor 4 (middle arch seals with working iron storm shutters!)
  const gustActive = state.gustState !== "calm";
  drawLancetWindow(ctx, 72, 186, 86, 152, time, true, gustActive, 0);
  drawLancetWindow(ctx, 196, 178, 88, 160, time, true, gustActive, state.shutterCloseProg || 0);
  drawLancetWindow(ctx, 322, 186, 86, 152, time, true, gustActive, 0);

  // Swaying royal crimson & midnight-teal heraldic festival banners driven by damped wind/tick physics!
  drawTowerBanner(ctx, 76, 956, 56, "#9e2d3b", state.bannerAngles?.[0] || 0);
  drawTowerBanner(ctx, 404, 956, 56, "#2c5f6e", state.bannerAngles?.[1] || 0);
  drawTowerBanner(ctx, 224, 956, 48, "#9e2d3b", state.bannerAngles?.[2] || 0);
  drawTowerBanner(ctx, 412, 678, 52, "#9e2d3b", state.bannerAngles?.[3] || 0);

  // Grand background interlocking dusky-bronze clockwork gear train with TRUE inverse radius ratios!
  // Exact formula: omega_2 = -omega_1 * (r_1 / r_2)
  const gMain = state.gearAngleMain || 0;
  drawBrassGear(ctx, 104, 836, 42, -gMain * (34 / 42), true);
  drawBrassGear(ctx, 250, 774, 52, gMain * (34 / 52), true);
  drawBrassGear(ctx, 366, 858, 38, -gMain * (34 / 38), true);
  drawBrassGear(ctx, 356, 1084, 34, gMain, true);

  // Escapement Wheel & Graham Deadbeat Anchor Fork at (256, 614) rocking every real system second!
  const escAngle = (state.lastRealSecond || 0) * (Math.PI / 30);
  drawBrassGear(ctx, 256, 614, 16, escAngle, true);
  ctx.save();
  ctx.translate(256, 594);
  ctx.rotate((state.escapementRock || 1) * 0.20);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-15, -2, 30, 4);
  ctx.fillRect(-15, 0, 4, 8);
  ctx.fillRect(11, 0, 4, 8);
  ctx.fillStyle = state.tickFlashTimer > 0 ? "#fad672" : "#767691";
  ctx.fillRect(-14, -1, 28, 2);
  ctx.fillRect(-14, 1, 2, 6);
  ctx.fillRect(12, 1, 2, 6);
  ctx.restore();

  // Taut vertical copper drive chains coupled to mechPhase (slows down when brake is pulled!)
  ctx.fillStyle = "#3f2e2c";
  ctx.fillRect(216, 616, 3, 294);
  ctx.fillRect(302, 616, 3, 294);
  for (let cy = 620; cy < 906; cy += 10) {
    const linkOff = Math.floor((state.mechPhase || 0) * 14) % 10;
    ctx.fillStyle = "#8a603a";
    ctx.fillRect(216, cy + linkOff, 3, 4);
    ctx.fillRect(302, cy + (10 - linkOff), 3, 4);
  }

  // Twin vertical copper lubrication pipes with glass sight-windows, brass pressure gauges & live oil drips!
  for (const pipeX of [186, 326]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(pipeX - 3, 656, 6, 252);
    ctx.fillStyle = "#8f5932";
    ctx.fillRect(pipeX - 2, 656, 4, 252);
    // Glass sight window + round brass pressure gauge
    ctx.fillStyle = "#223447";
    ctx.fillRect(pipeX - 2, 740, 4, 34);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(pipeX - 4, 738, 8, 2);
    ctx.fillRect(pipeX - 4, 774, 8, 2);
    ctx.fillStyle = "#1b1224";
    ctx.beginPath();
    ctx.arc(pipeX, 720, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff4e2";
    ctx.beginPath();
    ctx.arc(pipeX, 720, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.brakeActive ? "#d83e3b" : "#3f7a62";
    ctx.fillRect(pipeX, 717, 1, 3);
  }
  if (Array.isArray(state.oilDrips)) {
    for (const drop of state.oilDrips) {
      ctx.fillStyle = "#fad672";
      ctx.fillRect(Math.round(drop.x) - 1, Math.round(drop.y), 2, 4);
    }
  }

  // Counterbalanced Hanging Stone Weights in side pulley channels (rise visibly when Poppy drops ropes!)
  const w1Y = 1048 - Math.round((state.rope1Unroll || 0) * 58);
  const w2Y = 724 - Math.round((state.rope2Unroll || 0) * 62);
  for (const [wx, ceilY, wy] of [[64, 926, w1Y], [416, 652, w2Y]]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wx - 1, ceilY, 2, wy - ceilY);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(wx - 4, ceilY - 4, 8, 8);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wx - 7, wy, 14, 18);
    ctx.fillStyle = "#4c4d66";
    ctx.fillRect(wx - 6, wy + 1, 12, 16);
    ctx.fillStyle = "#8f5932";
    ctx.fillRect(wx - 6, wy + 4, 12, 2);
    ctx.fillRect(wx - 6, wy + 12, 12, 2);
  }

  // Floor 2 Working Brass Brake Lever & Caliper Shoes clamping the (250, 774) master gear!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(BRAKE_LEVER_POS.x - 10, BRAKE_LEVER_POS.y - 6, 20, 6);
  ctx.fillStyle = "#524c64";
  ctx.fillRect(BRAKE_LEVER_POS.x - 8, BRAKE_LEVER_POS.y - 5, 16, 4);
  ctx.save();
  ctx.translate(BRAKE_LEVER_POS.x, BRAKE_LEVER_POS.y - 5);
  ctx.rotate(state.brakeActive ? 0.46 : -0.42);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -18, 4, 18);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(-1, -17, 2, 16);
  ctx.fillStyle = state.brakeActive ? "#f26b4a" : "#fad672";
  ctx.fillRect(-3, -21, 6, 5);
  ctx.restore();
  // Steel brake cable & caliper shoes on master gear (250, 774)
  ctx.strokeStyle = "#3a3846";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(BRAKE_LEVER_POS.x, BRAKE_LEVER_POS.y - 6);
  ctx.lineTo(250, 826);
  ctx.stroke();
  ctx.fillStyle = state.brakeActive ? "#f26b4a" : "#524c64";
  ctx.fillRect(238, 823, 24, 5);

  // Floor 4 Working Storm-Shutter Winch Lever!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(SHUTTER_LEVER_POS.x - 10, SHUTTER_LEVER_POS.y - 6, 20, 6);
  ctx.fillStyle = "#524c64";
  ctx.fillRect(SHUTTER_LEVER_POS.x - 8, SHUTTER_LEVER_POS.y - 5, 16, 4);
  ctx.save();
  ctx.translate(SHUTTER_LEVER_POS.x, SHUTTER_LEVER_POS.y - 5);
  ctx.rotate(state.shutterClosed ? 0.48 : -0.42);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -18, 4, 18);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(-1, -17, 2, 16);
  ctx.fillStyle = state.shutterClosed ? "#8ce0d2" : "#fad672";
  ctx.fillRect(-3, -21, 6, 5);
  ctx.restore();

  // Heavy exterior buttressed stone walls with beveled quoins & corner pilasters
  for (let wallY = 148; wallY < SHAFT_HEIGHT; wallY += 64) {
    if (imgs?.groundStrataStone) {
      ctx.drawImage(imgs.groundStrataStone, 0, 0, 16, Math.min(64, SHAFT_HEIGHT - wallY), 28, wallY, 16, Math.min(64, SHAFT_HEIGHT - wallY));
      ctx.drawImage(imgs.groundStrataStone, 16, 0, 16, Math.min(64, SHAFT_HEIGHT - wallY), 436, wallY, 16, Math.min(64, SHAFT_HEIGHT - wallY));
    } else {
      ctx.fillStyle = "#4c4d66";
      ctx.fillRect(28, wallY, 16, 64);
      ctx.fillRect(436, wallY, 16, 64);
    }
  }
  // Outer buttress stepping edges & carved stone quoin trim
  for (let qy = 160; qy < SHAFT_HEIGHT; qy += 32) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(24, qy, 5, 16);
    ctx.fillRect(451, qy, 5, 16);
    ctx.fillStyle = "#626480";
    ctx.fillRect(25, qy + 1, 4, 14);
    ctx.fillRect(451, qy + 1, 4, 14);
  }
  // Inner crisp shadow & warm highlight framing the left/right shaft edges
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(43, 152, 2, SHAFT_HEIGHT - 152);
  ctx.fillRect(435, 152, 2, SHAFT_HEIGHT - 152);

  // Twin carved summit corner turrets & crenellated stone parapet along y = 152 (replaces blunt flat box top!)
  for (const tx of [24, 424]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(tx - 2, 134, 36, 22);
    ctx.fillStyle = "#4f526f";
    ctx.fillRect(tx, 136, 32, 18);
    ctx.fillStyle = "#767691";
    ctx.fillRect(tx, 136, 32, 4);
    // Pointed patinated-copper finial cap + gold beacon sphere
    ctx.fillStyle = "#1b1224";
    ctx.beginPath();
    ctx.moveTo(tx - 4, 136);
    ctx.lineTo(tx + 16, 108);
    ctx.lineTo(tx + 36, 136);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2d5f59";
    ctx.beginPath();
    ctx.moveTo(tx - 1, 135);
    ctx.lineTo(tx + 16, 111);
    ctx.lineTo(tx + 33, 135);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4e8e82";
    ctx.beginPath();
    ctx.moveTo(tx + 4, 134);
    ctx.lineTo(tx + 16, 114);
    ctx.lineTo(tx + 16, 134);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fad672";
    ctx.fillRect(tx + 14, 104, 4, 6);
    // Warm glowing beacon window inside turret
    ctx.fillStyle = "#fad672";
    ctx.fillRect(tx + 13, 141, 6, 8);
    const tGlow = ctx.createRadialGradient(tx + 16, 145, 2, tx + 16, 145, 24);
    tGlow.addColorStop(0, "rgba(250, 214, 114, 0.36)");
    tGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = tGlow;
    ctx.beginPath();
    ctx.arc(tx + 16, 145, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crenellated stone merlons flanking summit parapet on left/right wings
  for (let mx = 62; mx <= 170; mx += 22) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(mx - 1, 142, 16, 12);
    ctx.fillStyle = "#626480";
    ctx.fillRect(mx, 143, 14, 9);
    ctx.fillStyle = "#a6a5ba";
    ctx.fillRect(mx, 143, 14, 2);
  }
  for (let mx = 404; mx <= 416; mx += 12) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(mx - 1, 142, 12, 12);
    ctx.fillStyle = "#626480";
    ctx.fillRect(mx, 143, 10, 9);
  }

  // Interactive wall sconces (light up as Poppy's lantern passes nearby) + upper Floor 3/4 architectural sconces!
  TOWER_SCONCE_POSITIONS.forEach((sc, idx) => {
    drawTowerSconce(ctx, sc.x, sc.y, time, idx, Boolean(state.litSconces?.[sc.id]));
  });
  [[58, 520], [422, 520], [58, 294], [422, 294]].forEach(([sx, sy], idx) => {
    drawTowerSconce(ctx, sx, sy, time, idx + 8, true);
  });

  // Twin wrought-iron standing courtyard braziers framing Floor 1's grand entry!
  for (const bx of [170, 274]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(bx - 7, BASE_COURTYARD_Y - 22, 14, 22);
    ctx.fillStyle = "#524c64";
    ctx.fillRect(bx - 5, BASE_COURTYARD_Y - 16, 10, 14);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(bx - 6, BASE_COURTYARD_Y - 20, 12, 3);
    const fl = Math.round(Math.sin(time * 12 + bx) * 2);
    ctx.fillStyle = "#f26b4a";
    ctx.fillRect(bx - 4, BASE_COURTYARD_Y - 27 - Math.abs(fl), 8, 7 + Math.abs(fl));
    ctx.fillStyle = "#fad672";
    ctx.fillRect(bx - 3, BASE_COURTYARD_Y - 25, 6, 5);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(bx - 1, BASE_COURTYARD_Y - 24, 2, 3);
    const bGlow = ctx.createRadialGradient(bx, BASE_COURTYARD_Y - 24, 2, bx, BASE_COURTYARD_Y - 24, 38);
    bGlow.addColorStop(0, "rgba(250, 198, 96, 0.30)");
    bGlow.addColorStop(1, "rgba(250, 198, 96, 0)");
    ctx.fillStyle = bGlow;
    ctx.beginPath();
    ctx.arc(bx, BASE_COURTYARD_Y - 24, 38, 0, Math.PI * 2);
    ctx.fill();
  }
  void camY;
}

function drawGreatClockDial(ctx, cx, cy, time, state, drawPixelText) {
  // Step 1: Pure, unobstructed monumental stained-glass cathedral clock face synced EXACTLY to local system time!
  // Includes real meshing internal clockwork gears visible behind glass, rivets & live HH:MM:SS plaque (zero fake 4th arm!).
  const sysClock = getSystemClockParts();
  const outerR = 96;
  const faceR = 82;
  const gMain = state.gearAngleMain || 0;

  const aura = ctx.createRadialGradient(cx, cy, 24, cx, cy, outerR + 30);
  aura.addColorStop(0, "rgba(255, 232, 168, 0.24)");
  aura.addColorStop(0.65, "rgba(250, 214, 114, 0.09)");
  aura.addColorStop(1, "rgba(250, 214, 114, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR + 30, 0, Math.PI * 2);
  ctx.fill();

  // Outer carved stone bezel with 16 burnished brass bolts
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(cx, cy, outerR + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#565672";
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();
  for (let b = 0; b < 16; b++) {
    const ba = (b * Math.PI * 2) / 16;
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(Math.round(cx + Math.cos(ba) * (outerR - 6)) - 1, Math.round(cy + Math.sin(ba) * (outerR - 6)) - 1, 3, 3);
  }
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(cx, cy, faceR + 4, 0, Math.PI * 2);
  ctx.fill();

  // Dark clockwork recess housing visible interlocking gears BEHIND the translucent glass face!
  ctx.fillStyle = "#1e1a2e";
  ctx.beginPath();
  ctx.arc(cx, cy, faceR, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, faceR - 2, 0, Math.PI * 2);
  ctx.clip();
  drawBrassGear(ctx, cx - 28, cy - 18, 28, -gMain * (34 / 28), true);
  drawBrassGear(ctx, cx + 26, cy - 14, 24, gMain * (34 / 24), true);
  drawBrassGear(ctx, cx + 10, cy + 28, 32, -gMain * (34 / 32), true);
  drawBrassGear(ctx, cx - 32, cy + 24, 18, gMain * (34 / 18), true);
  ctx.restore();

  // Warm backlit stained-glass alabaster dial wash
  const dialGrad = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy, faceR);
  dialGrad.addColorStop(0.0, "rgba(255, 240, 194, 0.34)");
  dialGrad.addColorStop(0.62, "rgba(229, 178, 92, 0.16)");
  dialGrad.addColorStop(1.0, "rgba(44, 38, 72, 0.56)");
  ctx.fillStyle = dialGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, faceR, 0, Math.PI * 2);
  ctx.fill();

  // Inner concentric brass rings & gothic rose-window tracery
  ctx.strokeStyle = "#d9a86c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, faceR - 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(217, 168, 108, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.stroke();

  // 60 precise minute ticks + 12 radial hour marks + Roman cardinal plaques (XII clearly uncovered!)
  for (let tick = 0; tick < 60; tick++) {
    const a = (tick * Math.PI * 2) / 60 - Math.PI * 0.5;
    const isHour = tick % 5 === 0;
    if (isHour) {
      const tx = Math.round(cx + Math.cos(a) * (faceR - 11));
      const ty = Math.round(cy + Math.sin(a) * (faceR - 11));
      if (tick % 15 === 0 && drawPixelText) {
        const roman = tick === 0 ? "XII" : tick === 15 ? "III" : tick === 30 ? "VI" : "IX";
        const rw = roman.length * 4 + 6;
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(tx - Math.round(rw * 0.5), ty - 5, rw, 10);
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 1;
        ctx.strokeRect(tx - Math.round(rw * 0.5) + 0.5, ty - 4.5, rw - 1, 9);
        drawPixelText(ctx, tx - roman.length * 2, ty - 2, roman, "#fad672", "#1b1224");
      } else {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(tx - 3, ty - 3, 6, 6);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(tx - 2, ty - 2, 4, 4);
      }
    } else {
      ctx.fillStyle = "rgba(250, 214, 114, 0.65)";
      ctx.fillRect(Math.round(cx + Math.cos(a) * (faceR - 6)), Math.round(cy + Math.sin(a) * (faceR - 6)), 1, 1);
    }
  }

  // Real System-Time Hand 1: Sleek symmetrical cathedral bronze HOUR Hand (len = 44px!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sysClock.hourAngle);
  ctx.fillStyle = "#1b1224";
  ctx.beginPath(); ctx.moveTo(-8, -3.5); ctx.lineTo(34, -3.2); ctx.lineTo(46, 0); ctx.lineTo(34, 3.2); ctx.lineTo(-8, 3.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath(); ctx.moveTo(-6, -2.1); ctx.lineTo(33.5, -2); ctx.lineTo(43.5, 0); ctx.lineTo(33.5, 2); ctx.lineTo(-6, 2.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.beginPath(); ctx.moveTo(4, -1); ctx.lineTo(32, -1); ctx.lineTo(41, 0); ctx.lineTo(32, 1); ctx.lineTo(4, 1); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Real System-Time Hand 2: Slender symmetrical silver-gold MINUTE Hand (len = 66px!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sysClock.minuteAngle);
  ctx.fillStyle = "#1b1224";
  ctx.beginPath(); ctx.moveTo(-9, -2.8); ctx.lineTo(54, -2.2); ctx.lineTo(67, 0); ctx.lineTo(54, 2.2); ctx.lineTo(-9, 2.8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff4e2";
  ctx.beginPath(); ctx.moveTo(-5, -1.3); ctx.lineTo(53.5, -1.1); ctx.lineTo(64, 0); ctx.lineTo(53.5, 1.1); ctx.lineTo(-5, 1.3); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Real System-Time Hand 3: Crisp Crimson Counterweighted SECOND Hand (len = 72px, steps every real second!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sysClock.secondAngle);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-16, -1.6, 86, 3.2);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-14, -0.9, 83, 1.8);
  ctx.fillStyle = "#fad672";
  ctx.beginPath(); ctx.arc(-13, 0, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Ornate riveted brass Chronometer Plaque drawn cleanly ABOVE the hands so HH:MM:SS is always razor-sharp!
  if (drawPixelText) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(cx - 27, cy + 32, 54, 13);
    ctx.strokeStyle = "#d9a86c";
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 26.5, cy + 32.5, 53, 12);
    drawPixelText(ctx, cx - 16, cy + 36, sysClock.label, "#fad672", "#1b1224");
    ctx.fillStyle = state.tickFlashTimer > 0 ? "#fad672" : "#3f7a62";
    ctx.fillRect(cx - 23, cy + 37, 3, 3);
  }

  // Ornate central sun-boss pivot cap
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Subtle curved glass reflection sweep on upper-left quadrant
  ctx.strokeStyle = "rgba(255, 244, 226, 0.14)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, faceR - 9, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();

  // Step 2: Vertical Brass Chain Counterweight Lift Gondola (Floor 3 y=636 <-> Floor 4 y=368, unmistakable climb!)
  const rx = FLOOR3_LIFT_RAIL.x;
  const rw = FLOOR3_LIFT_RAIL.w;
  const railTop = FLOOR3_LIFT_RAIL.topY + 12;
  const railBot = FLOOR3_LIFT_RAIL.bottomY + 6;
  for (const sideOff of [-rw * 0.5 + 2, rw * 0.5 - 2]) {
    const px = Math.round(rx + sideOff);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(px - 3, railTop, 6, railBot - railTop);
    ctx.fillStyle = "#6e4e34";
    ctx.fillRect(px - 2, railTop, 4, railBot - railTop);
    ctx.fillStyle = "#8a603a";
    const linkOff = Math.floor((state.mechPhase || 0) * 16) % 10;
    for (let cyLink = railTop + linkOff; cyLink < railBot; cyLink += 10) {
      ctx.fillRect(px - 1, cyLink, 2, 4);
    }
  }
  // Upper sprocket drive pulley wheels at top of lift shaft
  for (const sideOff of [-rw * 0.5 + 2, rw * 0.5 - 2]) {
    drawBrassGear(ctx, rx + sideOff, railTop + 4, 9, (state.mechPhase || 0) * 1.6, false);
  }
  // Animated glowing golden up-chevron signposts showing the ride path from Floor 3 straight to Floor 4!
  for (let ai = 0; ai < 3; ai++) {
    const pulse = Math.sin(time * 4.5 - ai * 1.1) > 0.1;
    const ay = Math.round(FLOOR3_LIFT_RAIL.bottomY - 52 - ai * 74);
    ctx.strokeStyle = pulse ? "#fad672" : "rgba(250, 214, 114, 0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx - 7, ay + 5);
    ctx.lineTo(rx, ay - 2);
    ctx.lineTo(rx + 7, ay + 5);
    ctx.stroke();
  }
  // Rideable wooden-and-brass Gondola Deck with glowing lantern rail & riveted corner brackets
  const ly = Math.round(state.liftY ?? FLOOR3_LIFT_RAIL.bottomY);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(rx - rw * 0.5 - 1, ly - 1, rw + 2, 12);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(rx - rw * 0.5, ly, rw, 9);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(rx - rw * 0.5, ly, rw, 3);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(rx - rw * 0.5 + 2, ly, rw - 4, 1);
  // Corner lanterns & brass safety railing
  for (const postOff of [-rw * 0.5 + 2, rw * 0.5 - 2]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(rx + postOff - 2, ly - 18, 4, 18);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(rx + postOff - 1, ly - 17, 2, 16);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(rx + postOff - 2, ly - 22, 4, 5);
  }
  if (drawPixelText && state.beat === 3 && Math.abs(state.py - FLOOR3_LIFT_RAIL.bottomY) <= 18 && !state.ridingLift) {
    drawPixelText(ctx, rx - 14, Math.min(ly - 50, FLOOR3_LIFT_RAIL.bottomY - 56), "RIDE UP", "#fad672", "#1b1224");
  }
}

function drawTowerLedgeSupports(ctx, ledge) {
  // Step 1: Paint carved stone corbel brackets & riveted underside trim so ledges look physically anchored to masonry!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(ledge.x - 1, ledge.y + 9, ledge.w + 2, 5);
  ctx.fillStyle = "#3e405b";
  ctx.fillRect(ledge.x, ledge.y + 10, ledge.w, 3);
  const step = ledge.w >= 180 ? 52 : 40;
  for (let bx = ledge.x + 12; bx <= ledge.x + ledge.w - 18; bx += step) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(bx, ledge.y + 12, 10, 11);
    ctx.fillStyle = "#4c4d66";
    ctx.fillRect(bx + 1, ledge.y + 12, 8, 8);
    ctx.fillStyle = "#767691";
    ctx.fillRect(bx + 1, ledge.y + 12, 8, 2);
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(bx + 2, ledge.y + 19, 6, 4);
  }
}

function drawSummitBelfry(ctx, state, time) {
  // Step 1: Grand curved patinated-copper belfry canopy roof, hanging festival lanterns, cross-braced timber frame & sculpted bell!
  // Cross-braced timber posts
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(190, 50, 9, 102);
  ctx.fillRect(313, 50, 9, 102);
  ctx.fillRect(180, 44, 152, 10);
  ctx.fillStyle = "#6e4236";
  ctx.fillRect(192, 52, 5, 100);
  ctx.fillRect(315, 52, 5, 100);
  ctx.fillRect(182, 46, 148, 6);
  ctx.fillStyle = "#a3684a";
  ctx.fillRect(193, 52, 2, 98);
  ctx.fillRect(316, 52, 2, 98);
  // Diagonal timber knee braces
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(194, 80); ctx.lineTo(222, 50);
  ctx.moveTo(318, 80); ctx.lineTo(290, 50);
  ctx.stroke();
  ctx.strokeStyle = "#6e4236";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Curved patinated-copper bell-tower pagoda/gothic canopy roof crowning the summit
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(164, 48);
  ctx.quadraticCurveTo(212, 34, 256, 8);
  ctx.quadraticCurveTo(300, 34, 348, 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2d5f59";
  ctx.beginPath();
  ctx.moveTo(170, 46);
  ctx.quadraticCurveTo(214, 33, 256, 12);
  ctx.quadraticCurveTo(298, 33, 342, 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#4f9486";
  ctx.beginPath();
  ctx.moveTo(178, 44);
  ctx.quadraticCurveTo(218, 33, 256, 14);
  ctx.lineTo(256, 44);
  ctx.closePath();
  ctx.fill();
  // Golden ridge finial spire
  ctx.fillStyle = "#fad672";
  ctx.fillRect(254, 1, 4, 11);
  ctx.fillRect(252, 5, 8, 2);
  ctx.fillRect(166, 45, 180, 3);

  // Two swaying crimson & gold paper lanterns hung on TRUE damped pendulum physics (reacts to wind gusts & bell shockwave!)
  [[182, state.lanternAngles?.[0] || 0], [330, state.lanternAngles?.[1] || 0]].forEach(([lx, ang]) => {
    ctx.save();
    ctx.translate(lx, 48);
    ctx.rotate(ang);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(0, 0, 1, 8);
    ctx.fillRect(-4, 7, 9, 12);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(-3, 8, 7, 10);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(-1, 10, 3, 6);
    const lGlow = ctx.createRadialGradient(0, 13, 2, 0, 13, 24);
    lGlow.addColorStop(0, "rgba(250, 214, 114, 0.36)");
    lGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(0, 13, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Ornate wrought-iron summit balustrade & glowing stone corner newel lamps
  for (let railX = 192; railX <= 396; railX += 10) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(railX - 1, BALCONY_SUMMIT_Y - 12, 4, 12);
    ctx.fillStyle = "#48455c";
    ctx.fillRect(railX, BALCONY_SUMMIT_Y - 11, 2, 11);
  }
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(188, BALCONY_SUMMIT_Y - 14, 214, 4);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(190, BALCONY_SUMMIT_Y - 13, 210, 2);

  // Sculpted Great Brass Festival Bell swinging from wooden yoke
  const bellSwing = state.bellSwingTimer > 0 ? Math.sin(time * 9.5) * 0.28 * (state.bellSwingTimer / 3.4) : Math.sin(time * 1.4) * 0.03;
  ctx.save();
  ctx.translate(256, 54);
  ctx.rotate(bellSwing);
  // Heavy wooden yoke beam
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-16, -2, 32, 7);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(-14, -1, 28, 5);
  // Braided crimson pull-rope hanging down to balcony hand height
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-1, 28, 2, 56);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-3, 79, 6, 6);
  // Flared 16-bit bronze bell body + glowing rim sheen
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(-11, 5);
  ctx.lineTo(11, 5);
  ctx.lineTo(14, 21);
  ctx.lineTo(18, 27);
  ctx.lineTo(-18, 27);
  ctx.lineTo(-14, 21);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#b0723b";
  ctx.beginPath();
  ctx.moveTo(-9, 7);
  ctx.lineTo(9, 7);
  ctx.lineTo(12, 21);
  ctx.lineTo(15, 25);
  ctx.lineTo(-15, 25);
  ctx.lineTo(-12, 21);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-7, 8, 5, 16);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(-5, 9, 2, 13);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(-3, 25, 6, 4);
  ctx.restore();

  // Mechanical brass bell-striker hammer pivoted beside the bell skirt!
  const strikerSwing = (state.bellStrikerTimer || 0) > 0 ? Math.sin(state.bellStrikerTimer * 22) * 0.48 : -0.35;
  ctx.save();
  ctx.translate(284, 72);
  ctx.rotate(strikerSwing);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-16, -2, 16, 4);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(-14, -1, 14, 2);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-18, -4, 5, 8);
  ctx.restore();

  if (state.bellWaveRadius > 0) {
    ctx.save();
    ctx.strokeStyle = "rgba(250, 214, 114, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 82, state.bellWaveRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTowerChapter(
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
  const camY = Math.round(state.camY);

  // Step 1: Deep moonlit alpine panorama with TRUE vertical climb parallax (mountains sink beneath balcony as you ascend!).
  if (imgs?.skyMoonlit) {
    ctx.drawImage(imgs.skyMoonlit, 0, 0, virtualW, virtualH);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, virtualH);
    skyGrad.addColorStop(0.0, "#10162f");
    skyGrad.addColorStop(0.55, "#232d54");
    skyGrad.addColorStop(1.0, "#3f3861");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
  if (imgs?.clouds) {
    const cOff = -(((Math.round(time * 3) % imgs.clouds.width) + imgs.clouds.width) % imgs.clouds.width);
    const cloudYShift = Math.round((1 - camY / Math.max(1, SHAFT_HEIGHT - 270)) * 22);
    for (let cx = cOff; cx < virtualW + imgs.clouds.width; cx += imgs.clouds.width) {
      ctx.drawImage(imgs.clouds, cx, cloudYShift - 10, imgs.clouds.width, virtualH);
    }
  }
  if (imgs?.bgWinter) {
    const bw = imgs.bgWinter.width;
    const elevDrop = Math.round((1 - camY / Math.max(1, SHAFT_HEIGHT - 270)) * 38);
    for (let bx = 0; bx < virtualW + bw; bx += bw) {
      ctx.drawImage(imgs.bgWinter, bx, virtualH - 142 + elevDrop);
    }
  }

  // Twinkling stars
  for (let s = 0; s < 36; s++) {
    const sx = ((s * 67 + 19) % Math.max(480, virtualW));
    const sy = ((s * 41 + 11) % 190);
    ctx.fillStyle = (s + Math.floor(time * 3)) % 4 === 0 ? "#fad672" : "#fff4e2";
    ctx.fillRect(sx, sy, s % 5 === 0 ? 2 : 1, s % 5 === 0 ? 2 : 1);
  }

  ctx.save();
  ctx.translate(sceneOffsetX, 0);

  // Distant Valley Festival Lantern Panorama visible near the Summit Balcony!
  if (camY < 260) {
    const vistaAlpha = Math.max(0, Math.min(1, (260 - camY) / 180));
    ctx.save();
    for (let lIdx = 0; lIdx < 34; lIdx++) {
      const lx = ((lIdx * 53 + 24) % 448) + 16;
      const rise = ((time * (5 + (lIdx % 4) * 1.8) + lIdx * 17) % 118);
      const ly = Math.round(232 - rise);
      if (ly < 46) continue;
      const flare = state.bellRung ? 1.35 : 0.85;
      ctx.globalAlpha = vistaAlpha * Math.min(1, (rise / 24)) * Math.min(1, (ly - 42) / 36);
      ctx.fillStyle = lIdx % 3 === 0 ? "rgba(248, 188, 200, 0.32)" : "rgba(250, 214, 114, 0.34)";
      ctx.beginPath();
      ctx.arc(lx, ly, (lIdx % 4 === 0 ? 5 : 3.5) * flare, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lIdx % 3 === 0 ? "#f8bcc8" : "#fad672";
      ctx.fillRect(lx - 1, ly - 1, lIdx % 4 === 0 ? 3 : 2, lIdx % 4 === 0 ? 4 : 3);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(lx, ly, 1, 1);
    }
    ctx.restore();
  }

  // Sweeping angled rooftop twilight vista during stargaze & meteor wish finale!
  if (state.finalePhase === "wish_choice" || state.finalePhase === "stargaze") {
    const skyTilt = ctx.createLinearGradient(-sceneOffsetX, 0, virtualW - sceneOffsetX, 175);
    skyTilt.addColorStop(0, "rgba(18, 14, 42, 0.42)");
    skyTilt.addColorStop(0.55, "rgba(38, 28, 72, 0.16)");
    skyTilt.addColorStop(1, "rgba(248, 188, 200, 0.12)");
    ctx.fillStyle = skyTilt;
    ctx.fillRect(-sceneOffsetX, 0, virtualW, 270);
    // Distant angled moonlit valley lantern lights glittering far below the clocktower!
    for (let vl = 0; vl < 18; vl++) {
      const vx = 12 + ((vl * 29) % 162) + (vl >= 9 ? 304 : 0);
      const vy = 204 + ((vl * 13) % 44) - Math.round((vx / 480) * 14);
      const tw = 0.45 + 0.5 * Math.sin(time * 2.2 + vl * 1.4);
      ctx.globalAlpha = tw;
      ctx.fillStyle = vl % 3 === 0 ? "#f8bcc8" : "#fad672";
      ctx.fillRect(vx, vy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Dramatic shooting star streaks with tapering gold/sakura comet tails & twinkling heads!
  for (const m of state.meteors) {
    if (state.finaleTimer < m.delay || m.y > 195 || m.x < -60) continue;
    const tailLen = m.len || 28;
    const tailX = m.x - (m.vx / 130) * tailLen;
    const tailY = m.y - (m.vy / 130) * tailLen;
    const tGrad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    tGrad.addColorStop(0, "#fff4e2");
    tGrad.addColorStop(0.3, m.rose ? "rgba(248, 188, 200, 0.85)" : "rgba(250, 214, 114, 0.88)");
    tGrad.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.strokeStyle = tGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.round(m.x), Math.round(m.y));
    ctx.lineTo(Math.round(tailX), Math.round(tailY));
    ctx.stroke();
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) - 1, 3, 3);
    ctx.fillStyle = m.rose ? "#f8bcc8" : "#fad672";
    ctx.fillRect(Math.round(m.x), Math.round(m.y) - 2, 1, 5);
    ctx.fillRect(Math.round(m.x) - 2, Math.round(m.y), 5, 1);
  }

  // Step 2: Grand Solid Stone Clocktower Interior, Gothic Arches, Interlocking Gears, Rose Clock Dial & Summit Belfry!
  ctx.save();
  ctx.translate(0, -camY);

  drawTowerMasonryShell(ctx, imgs, time, camY, state);

  // Giant Illuminated Stained-Glass Clock Dial at Floor 3 (synced to local system time!) + Sweeping Brass Catwalk Truss!
  drawGreatClockDial(ctx, CLOCK_PIVOT.cx, CLOCK_PIVOT.cy, time, state, drawPixelText);

  // Floor 2 Foreground Rotating Brass Gears (coupled to brake lever mechPhase!)
  for (const gear of ROTATING_GEARS) {
    drawBrassGear(ctx, gear.cx, gear.cy, gear.radius, (state.mechPhase || 0) * gear.speed, false);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5) - 1, gear.cy - 9, gear.platW + 2, 6);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5), gear.cy - 8, gear.platW, 4);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5) + 1, gear.cy - 8, gear.platW - 2, 2);
  }

  // Floor 4 Lush Hanging Emerald Ivy Vines anchored cleanly down to the Floor 4 deck (y = 368)!
  for (const iz of IVY_GRIP_ZONES) {
    const midX = Math.round((iz.x0 + iz.x1) * 0.5);
    const vineBottom = FLOOR4_BELFRY_DECK_Y;
    for (const strandOff of [-14, 0, 14]) {
      const vx = midX + strandOff;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(vx - 1, iz.y0, 3, vineBottom - iz.y0);
      ctx.fillStyle = "#3f7a62";
      ctx.fillRect(vx, iz.y0, 1, vineBottom - iz.y0);
      for (let ly = iz.y0 + 6; ly < vineBottom - 4; ly += 10) {
        const side = ((ly + strandOff) % 20 === 0) ? -4 : 2;
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(vx + side - 1, ly - 1, 6, 5);
        ctx.fillStyle = ly % 30 === 0 ? "#78b853" : "#3f7a62";
        ctx.fillRect(vx + side, ly, 4, 3);
      }
    }
  }
  // Fluttering belfry pennant at (396, 248)
  const pennantWave = state.gustState === "calm" ? 4 : state.gustState === "telegraph" ? 13 : 22;
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(395, 231, 5, 36);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(396, 232, 3, 34);
  ctx.fillStyle = state.gustState === "calm" ? "#8ca3d1" : "#f26b4a";
  ctx.fillRect(396 - pennantWave, 234, pennantWave, 7);
  if (state.finalePhase === "none" && state.gustState !== "calm" && drawPixelText) {
    // Centered crisp alert just beneath the HUD bar (never clipped by screen edges or pennant).
    const gw = 128;
    const gx = Math.round(240 - gw * 0.5);
    const gy = Math.round(camY + 31);
    ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
    ctx.fillRect(gx, gy, gw, 12);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, 11);
    drawPixelText(ctx, gx + 6, gy + 4, "WIND GUST! HOLD [S / E] GRIP!", "#fad672", "#1b1224");
  }

  // Static Stone Ledges with carved stone corbel supports!
  for (const ledge of STATIC_LEDGES) {
    drawTowerLedgeSupports(ctx, ledge);
    if (imgs?.tiles) {
      for (let lx = ledge.x; lx < ledge.x + ledge.w; lx += 16) {
        const segW = Math.min(16, ledge.x + ledge.w - lx);
        const col = lx === ledge.x ? 14 : 15;
        ctx.drawImage(imgs.tiles, col * 16, 4 * 16, segW, 12, lx, ledge.y, segW, 12);
      }
    } else {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(ledge.x - 1, ledge.y - 1, ledge.w + 2, 12);
      ctx.fillStyle = "#767691";
      ctx.fillRect(ledge.x, ledge.y, ledge.w, 10);
    }
    // Crisp top moonlit rim on every platform edge so jump clearances read effortlessly!
    ctx.fillStyle = "rgba(255, 244, 226, 0.25)";
    ctx.fillRect(ledge.x + 1, ledge.y, ledge.w - 2, 1);
  }

  // Soft golden drifting dust motes floating inside the clocktower beams
  ctx.fillStyle = "rgba(255, 244, 226, 0.42)";
  for (let dm = 0; dm < 18; dm++) {
    const mx = 56 + ((dm * 73 + Math.round(time * 5 + dm * 3)) % 368);
    const my = 180 + ((dm * 97 + Math.round(Math.sin(time * 0.9 + dm) * 14)) % (SHAFT_HEIGHT - 220));
    ctx.fillRect(mx, my, dm % 3 === 0 ? 2 : 1, dm % 3 === 0 ? 2 : 1);
  }

  // Grand Summit Belfry Canopy Roof, Lanterns, Balustrade & Great Brass Bell
  drawSummitBelfry(ctx, state, time);

  // Co-Op Stirrup Boost Chalk Marks, Wooden Rope Spools & Animated Unrolling Hemp Ropes!
  ctx.fillStyle = "#fad672";
  ctx.fillRect(276, 1074, 18, 2);
  ctx.fillRect(104, 742, 18, 2);
  // Physical wooden rope spools mounted on the upper ledges
  for (const [spX, spY, dropped] of [[270, 972, state.rope1Dropped], [132, FLOOR3_CLOCK_DECK_Y, state.rope2Dropped]]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(spX - 5, spY - 7, 10, 7);
    ctx.fillStyle = dropped ? "#864f3b" : "#d9a86c";
    ctx.fillRect(spX - 4, spY - 6, 8, 5);
  }
  if (state.rope1Dropped) {
    const len1 = Math.round(104 * (state.rope1Unroll ?? 1));
    const sway1 = state.rope1Unroll < 1 ? Math.round(Math.sin(time * 22) * 3) : state.heroClimb ? Math.round(Math.sin(time * 16) * 1.5) : 0;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(268 + sway1, 972, 5, len1);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(269 + sway1, 972, 3, len1);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(268 + sway1, 972 + Math.max(0, len1 - 4), 5, 4);
  }
  if (state.rope2Dropped) {
    const len2 = Math.round(108 * (state.rope2Unroll ?? 1));
    const sway2 = state.rope2Unroll < 1 ? Math.round(Math.sin(time * 22) * 3) : state.heroClimb ? Math.round(Math.sin(time * 16) * 1.5) : 0;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(130 + sway2, FLOOR3_CLOCK_DECK_Y, 5, len2);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(131 + sway2, FLOOR3_CLOCK_DECK_Y, 3, len2);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(130 + sway2, FLOOR3_CLOCK_DECK_Y + Math.max(0, len2 - 4), 5, 4);
  }

  // Contextual world prompts right above Boost Marks & Rope Spools!
  if (drawPixelText && state.finalePhase === "none") {
    if (Math.abs(state.px - 284) <= 42 && Math.abs(state.py - 1076) <= 18) {
      drawPixelText(ctx, 256, 1020, "E CO-OP BOOST!", "#fad672", "#1b1224");
    } else if (!state.rope1Dropped && Math.abs(state.px - 274) <= 46 && Math.abs(state.py - 972) <= 18) {
      drawPixelText(ctx, 246, 922, "E DROP ROPE FOR R.", "#fad672", "#1b1224");
    } else if (Math.abs(state.px - 112) <= 42 && Math.abs(state.py - 744) <= 18) {
      drawPixelText(ctx, 82, 690, "E CO-OP BOOST!", "#fad672", "#1b1224");
    } else if (!state.rope2Dropped && Math.abs(state.px - 132) <= 46 && Math.abs(state.py - FLOOR3_CLOCK_DECK_Y) <= 18) {
      drawPixelText(ctx, 98, FLOOR3_CLOCK_DECK_Y - 50, "E DROP ROPE FOR R.", "#fad672", "#1b1224");
    } else if (Math.abs(state.px - DOOR_KNOCKER_POS.x) <= 28 && Math.abs(state.py - DOOR_KNOCKER_POS.y) <= 16) {
      drawPixelText(ctx, DOOR_KNOCKER_POS.x - 36, DOOR_KNOCKER_POS.y - 52, "E TEST RUSTED DOOR", "#fad672", "#1b1224");
    } else if (Math.abs(state.px - BRAKE_LEVER_POS.x) <= 28 && Math.abs(state.py - BRAKE_LEVER_POS.y) <= 16) {
      const bLbl = state.brakeActive ? "E RELEASE GEAR BRAKE" : "E PULL GEAR BRAKE";
      drawPixelText(ctx, BRAKE_LEVER_POS.x - bLbl.length * 2, BRAKE_LEVER_POS.y - 54, bLbl, "#fad672", "#1b1224");
    } else if (Math.abs(state.px - SHUTTER_LEVER_POS.x) <= 30 && Math.abs(state.py - SHUTTER_LEVER_POS.y) <= 16) {
      const sLbl = state.shutterClosed ? "E OPEN STORM SHUTTERS" : "E CLOSE STORM SHUTTERS";
      drawPixelText(ctx, SHUTTER_LEVER_POS.x - sLbl.length * 2, SHUTTER_LEVER_POS.y - 54, sLbl, "#8ce0d2", "#1b1224");
    }
  }

  // Step 3: Draw Poppy & R. Using Expressive coupleDuet Row 3 Frames (0=Boost Crouch, 1=Heave, 2=Wrist Catch, 3=Rope Climb, 4=Balcony Sit)!
  const lightCount = Array.isArray(state._localStats?.memory?.festivalLights)
    ? state._localStats.memory.festivalLights.length
    : 5;

  const summitBlend = Math.max(0, Math.min(1, state.summitDuetBlend || 0));
  if ((state.finalePhase === "wish_choice" || state.finalePhase === "stargaze") && (imgs?.towerSummitDuet || imgs?.coupleDuet)) {
    // Carved warm oak belfry bench beneath their seated leaning pose!
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(232, BALCONY_SUMMIT_Y - 12, 48, 5);
    ctx.fillRect(235, BALCONY_SUMMIT_Y - 7, 4, 7);
    ctx.fillRect(273, BALCONY_SUMMIT_Y - 7, 4, 7);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(233, BALCONY_SUMMIT_Y - 11, 46, 3);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(234, BALCONY_SUMMIT_Y - 11, 44, 1);

    // Subtle warm golden glow radiating strictly from the cupped starlight between their palms!
    const starPulse = 0.24 + 0.14 * Math.sin(time * 3.8);
    const starGlow = ctx.createRadialGradient(256, BALCONY_SUMMIT_Y - 22, 1, 256, BALCONY_SUMMIT_Y - 22, 24);
    starGlow.addColorStop(0, `rgba(250, 214, 114, ${starPulse.toFixed(3)})`);
    starGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = starGlow;
    ctx.fillRect(232, BALCONY_SUMMIT_Y - 46, 48, 48);

    // Smooth crossfade from standing sprites into seated-leaning cupped-hands pose!
    if (summitBlend < 0.96 && imgs?.companion && imgs?.poppy) {
      ctx.save();
      ctx.globalAlpha = 1 - summitBlend;
      ctx.drawImage(imgs.companion, 0, 0, 48, 48, Math.round(state.hx) - 24, Math.round(state.hy) - 42, 48, 48);
      ctx.drawImage(styledPoppyImg || imgs.poppy, 0, 0, 48, 48, Math.round(state.px) - 24, Math.round(state.py) - 42, 48, 48);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = summitBlend;
    if (imgs?.towerSummitDuet) {
      const fIdx = state.finalePhase === "stargaze" && state.finaleTimer > 3.2 && state.finaleTimer < 9.0
        ? (Math.sin(time * 2.1) > 0.2 ? 2 : 1)
        : (Math.floor(time * 1.4) % 2);
      ctx.drawImage(imgs.towerSummitDuet, fIdx * 64, 0, 64, 56, 256 - 32, BALCONY_SUMMIT_Y - 50, 64, 56);
    } else {
      ctx.drawImage(imgs.coupleDuet, 4 * 64, 3 * 56, 64, 56, 256 - 32, BALCONY_SUMMIT_Y - 50, 64, 56);
    }
    ctx.restore();
  } else {
    // Draw SINGLE-CHARACTER R. (hand-over-hand climb, solo stirrup boost heave, velocity-locked walk, or looking up at Poppy!)
    drawActorBacklightRim(ctx, Math.round(state.hx), Math.round(state.hy), 0.9);
    ctx.save();
    const heroWalking = Math.abs(state.hvx || 0) > 4;
    const heroBreathY = !heroWalking && !state.heroClimb && Math.sin(time * 2.4) > 0.65 ? -1 : 0;
    ctx.translate(Math.round(state.hx), Math.round(state.hy) + heroBreathY);
    if (state.heroClimb) {
      // Hand-over-hand alternating climb frames using single-character R. sheet (NEVER a 2-character coupleDuet cell!)
      const climbFlip = Math.floor(time * 9) % 2 === 0 ? 1 : -1;
      ctx.scale(climbFlip, 1);
      if (imgs?.companionAction) {
        const cCol = Math.floor(time * 9) % 2 === 0 ? 8 : 9;
        ctx.drawImage(imgs.companionAction, cCol * 48, 0, 48, 48, -24, -42, 48, 48);
      } else if (imgs?.companion) {
        ctx.drawImage(imgs.companion, 2 * 48, 0, 48, 48, -24, -42, 48, 48);
      }
    } else {
      if (state.hFacing < 0) ctx.scale(-1, 1);
      if (state.boostAnimTimer > 0) {
        // Solo R. crouch -> upward stirrup heave + golden boost wind-arc (eliminates duplicate Poppy clone!)
        if (imgs?.companionAction) {
          const bCol = state.boostAnimTimer > 0.24 ? 3 : 9;
          ctx.drawImage(imgs.companionAction, bCol * 48, 0, 48, 48, -24, -42, 48, 48);
        } else if (imgs?.companion) {
          ctx.drawImage(imgs.companion, 3 * 48, 0, 48, 48, -24, -42, 48, 48);
        }
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(8, -26, 14, Math.PI * 0.85, Math.PI * 1.65);
        ctx.stroke();
      } else if (state.highFiveTimer > 0 && imgs?.interactExt) {
        ctx.drawImage(imgs.interactExt, 9 * 48, 3 * 48, 48, 48, -24, -42, 48, 48);
      } else if (!heroWalking && state.py < state.hy - 34 && imgs?.interactExt) {
        // Shading brow looking fondly up at Poppy climbing above him!
        ctx.drawImage(imgs.interactExt, 3 * 48, 3 * 48, 48, 48, -24, -42, 48, 48);
      } else if (imgs?.companion) {
        const hCol = heroWalking
          ? 1 + (Math.floor(state.hWalkPhase || 0) % 2)
          : state.finalePhase === "bell_ring"
            ? 3
            : Math.sin(time * 1.6) > 0.72
              ? 4
              : 0;
        ctx.drawImage(imgs.companion, hCol * 48, 0, 48, 48, -24, -42, 48, 48);
      }
    }
    ctx.restore();

    // Draw Poppy (with animated kneeling rope-unroll, somersault, ivy grip, and velocity-proportional walk!)
    drawActorBacklightRim(ctx, Math.round(state.px), Math.round(state.py), 0.95);
    const poppySheet = styledPoppyImg || imgs?.poppy;
    ctx.save();
    ctx.translate(Math.round(state.px), Math.round(state.py));
    if (state.pFacing < 0) ctx.scale(-1, 1);
    if (state.ropeDropAnimTimer > 0 && imgs?.interactExt) {
      // Kneel & unlatch/toss the coiled hemp rope down to R.!
      ctx.drawImage(imgs.interactExt, 0, 1 * 48, 48, 48, -24, -42, 48, 48);
    } else if (state.highFiveTimer > 0 && imgs?.interactExt) {
      ctx.drawImage(imgs.interactExt, 9 * 48, 2 * 48, 48, 48, -24, -42, 48, 48);
    } else if (!state.pOnGround && state.jumpsLeft === 0 && state.finalePhase === "none" && Math.abs(state.pvy || 0) > 10 && imgs?.interactExt) {
      const somCol = 4 + (Math.floor(time * 10) % 3);
      ctx.drawImage(imgs.interactExt, somCol * 48, 0, 48, 48, -24, -42, 48, 48);
    } else if (poppySheet) {
      const poppyMoving = Math.abs(state.pvx) > 10 && state.pOnGround;
      const pRow = state.grippingIvy ? 4 : !state.pOnGround ? 2 : poppyMoving ? 1 : 0;
      const pCol = state.grippingIvy
        ? 0
        : !state.pOnGround
          ? (state.pvy < 0 ? 1 : 2)
          : poppyMoving
            ? Math.floor(state.pWalkPhase || 0) % 6
            : Math.floor(time * 2) % 3;
      ctx.drawImage(poppySheet, pCol * 48, pRow * 48, 48, 48, -24, -42, 48, 48);
    }
    drawFestivalBackLantern(ctx, lightCount, state.grippingIvy || state.ropeDropAnimTimer > 0, time);
    ctx.restore();
  }

  // Outlined 1.5x Emotes & Sparks in world space
  if (state.emoteTimer > 0 && state.emoteIdx >= 0) {
    drawOutlinedEmote15x(ctx, imgs?.emotes, state.emoteIdx, Math.round(state.px), Math.round(state.py) - 64);
  }
  for (const sp of state.sparks) {
    ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
  }
  ctx.globalAlpha = 1;

  ctx.restore(); // end -camY world transform

  // Step 4: HUD, Interactive 2-Choice Meteor Wish Card & Controls Bar!
  if (drawPixelText) {
    const headerText = state.hudTitle || TOWER_GATE.title;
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

    drawPixelText(ctx, 10, 11, "ESC BREATHER", "#f2d6cc", "#1b1224");

    // 8 tiny brass wall-lamp indicator pips beside top HUD showing lit sconces!
    for (let sIdx = 0; sIdx < TOWER_SCONCE_POSITIONS.length; sIdx++) {
      const pipX = barX + barW + 6 + sIdx * 6;
      const lit = Boolean(state.litSconces?.[TOWER_SCONCE_POSITIONS[sIdx].id]);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(pipX, 13, 5, 7);
      ctx.fillStyle = lit ? "#fad672" : "#3a384d";
      ctx.fillRect(pipX + 1, 14, 3, 5);
      if (lit) {
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(pipX + 2, 15, 1, 2);
      }
    }

    if (state.finalePhase === "wish_choice") {
      ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
      ctx.fillRect(72, 188, 336, 52);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(72.5, 188.5, 335, 51);
      const wishBtn = (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) ? "(A)" : "[E]";
      drawPixelText(ctx, 134, 194, `MAKE A METEOR SHOWER WISH ${wishBtn}:`, "#fad672", "#1b1224");
      for (let idx = 0; idx < WISH_OPTIONS.length; idx++) {
        const selected = state.selectedWishIdx === idx;
        const rowY = 207 + idx * 14;
        if (selected) {
          ctx.fillStyle = "rgba(250, 214, 114, 0.22)";
          ctx.fillRect(80, rowY - 2, 320, 11);
        }
        drawPixelText(
          ctx,
          86,
          rowY,
          `${selected ? "> " : "  "}${WISH_OPTIONS[idx].label}`,
          selected ? "#fff4e2" : "#8ca3d1",
          "#1b1224"
        );
      }
    } else if (state.finalePhase === "stargaze" && state.finaleTimer >= 1.2) {
      const descTxt = "E DESCEND TOGETHER";
      const dw = descTxt.length * 4 + 14;
      const dx = Math.round(240 - dw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(dx, 220, dw, 12);
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 1;
      ctx.strokeRect(dx + 0.5, 220.5, dw - 1, 11);
      drawPixelText(ctx, dx + 7, 224, descTxt, "#fad672", "#1b1224");
    } else {
      const isTouch = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
      const ctrlText = isTouch ? "D-PAD MOVE  UP x2  R DASH  A BOOST/ROPE" : "[A/D] MOVE  [W] x2  [SHIFT] DASH  [E] BOOST/ROPE  [S] IVY";
      const cw = ctrlText.length * 4 + 12;
      const cx0 = Math.round(240 - cw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.84)";
      ctx.fillRect(cx0, 253, cw, 11);
      drawPixelText(
        ctx,
        Math.round(240 - ctrlText.length * 2),
        256,
        ctrlText,
        "#fff4e2",
        "#1b1224"
      );
    }

    if (state.stageBannerTimer > 0 && state.stageBanner) {
      const bw = state.stageBanner.length * 4 + 16;
      const bx = Math.round(240 - bw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(bx, 42, bw, 13);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(bx + 0.5, 42.5, bw - 1, 12);
      drawPixelText(ctx, bx + 8, 46, state.stageBanner, "#fad672", "#1b1224");
    }

    if (state.fellRetry) {
      ctx.fillStyle = "rgba(20, 14, 30, 0.72)";
      ctx.fillRect(-sceneOffsetX, 0, virtualW, 270);
      const line1 = "SLIPPED! PRESS [R / E / SPACE] TO RETRY";
      const line2 = "[ESC] EXIT TO VALLEY";
      const rw = Math.max(line1.length, state.resetReason ? state.resetReason.length : 0) * 4 + 24;
      const rx = Math.round(240 - rw * 0.5);
      ctx.fillStyle = "rgba(44, 27, 51, 0.96)";
      ctx.fillRect(rx, 102, rw, 42);
      ctx.strokeStyle = "#f26b4a";
      ctx.strokeRect(rx + 0.5, 102.5, rw - 1, 41);
      if (state.resetReason) {
        drawPixelText(ctx, Math.round(240 - state.resetReason.length * 2), 111, state.resetReason, "#f8bcc8", "#1b1224");
      }
      drawPixelText(ctx, Math.round(240 - line1.length * 2), 124, line1, "#fad672", "#1b1224");
      drawPixelText(ctx, Math.round(240 - line2.length * 2), 134, line2, "#dde8ff", "#1b1224");
    } else if (state.resetTimer > 0 && state.resetReason) {
      const rw = Math.min(454, state.resetReason.length * 4 + 14);
      const rx = Math.round(240 - rw * 0.5);
      ctx.fillStyle = "rgba(44, 27, 51, 0.95)";
      ctx.fillRect(rx, 112, rw, 15);
      ctx.strokeStyle = "#f26b4a";
      ctx.strokeRect(rx + 0.5, 112.5, rw - 1, 14);
      drawPixelText(ctx, rx + 7, 117, state.resetReason, "#fad672", "#1b1224");
    }
  }

  ctx.restore();

  if (activeBubbles && (state.fade || 0) <= 0.18) {
    if (state.poppyLine && state.poppyLineTimer > 0) {
      activeBubbles.push({
        name: herName || "Poppy",
        text: state.poppyLine,
        screenX: sceneOffsetX + Math.round(state.px),
        headY: Math.max(46, Math.round(state.py - camY - 56)),
        dist: 0,
        priority: -4,
      });
    } else if (state.heroLine && state.heroLineTimer > 0) {
      activeBubbles.push({
        name: yourName || "R.",
        text: state.heroLine,
        screenX: sceneOffsetX + Math.round(state.hx),
        headY: Math.max(46, Math.round(state.hy - camY - 56)),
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
