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

  // Floor 3 Giant Clock-Face Pivot & 12-o'clock Upper Landing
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

const CLOCK_PIVOT = { cx: 256, cy: 516, handLength: 126 };

const IVY_GRIP_ZONES = [
  { x0: 100, x1: 340, y0: 196, y1: 336 },
];

const WISH_OPTIONS = [
  {
    key: "stay_like_this",
    label: "[1 / A] Wish we stay just like this",
    poppyText: "I wished we get to stay right like this - laughing through every detour.",
  },
  {
    key: "never_rush",
    label: "[2 / D] Wish tonight never has to rush",
    poppyText: "I wished tonight never had to hurry toward midnight.",
  },
];

function findSupportingTowerLedge(x, y) {
  // Step 1: Locate the exact static stone ledge supporting an actor at elevation y so R. NEVER floats off platform edges!
  let best = null;
  let bestDist = Infinity;
  for (const ledge of STATIC_LEDGES) {
    if (Math.abs(ledge.y - y) <= 12) {
      const clampedX = Math.max(ledge.x, Math.min(ledge.x + ledge.w, x));
      const dist = Math.abs(x - clampedX) + Math.abs(ledge.y - y);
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
  const margin = Math.min(14, Math.floor(ledge.w * 0.25));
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
    ridingHand: false,

    hx: start.x - 24,
    hy: start.y,
    hvx: 0,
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

    // Giant brass Minute Hand sweep state (sweeps from 8:30 through 9:00 up to 12:00 and back)
    handPhase: 0,
    handAngle: Math.PI, // Math.PI = 9-o'clock left level; Math.PI * 1.5 = 12-o'clock top!
    handPauseTimer: 0,

    // Floor 4 belfry wind gust state
    gustCycleTimer: 1.2,
    gustState: "calm", // "calm" | "telegraph" | "blowing"
    grippingIvy: false,

    // Summit wrist-catch near-fail, Great Festival Bell ring & meteor shower wish finale
    finalePhase: "none", // "none" | "wrist_catch" | "bell_ring" | "wish_choice" | "stargaze"
    finaleTimer: 0,
    bellRung: false,
    bellSwingTimer: 0,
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
    heroLine:
      "Door's rusted shut. Stand on the chalk mark and I'll boost you up.",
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
  for (let idx = 0; idx < 11; idx++) {
    state.meteors.push({
      x: 70 + idx * 38,
      y: 12 + (idx % 4) * 16,
      vx: -95 - (idx % 3) * 24,
      vy: 42 + (idx % 3) * 12,
      delay: idx * 0.42,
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
    "Not telling my wish yet. Ask me under the Wishing Tree.";
  state.heroLineTimer = 5.4;
  state.emoteActor = "both";
  state.emoteIdx = 1;
  state.emoteTimer = 2.8;
  helpers?.onWinTower?.(chosen.key);
}

export function interactTowerChapter(state, audio, helpers) {
  if (!state || state.exiting) return false;

  // Step 1: Summit balcony Great Festival Bell ring, wish selection & exit handoff.
  if (state.finalePhase === "bell_ring") {
    if (!state.bellRung) {
      state.bellRung = true;
      state.bellSwingTimer = 3.4;
      state.bellWaveRadius = 6;
      state.hitstopTimer = 0.065;
      state.shakeTimer = 0.22;
      audio?.playBell?.(5);
      audio?.playVictorySwell?.();
      spawnMeteorShower(state);
      pushTowerSparks(state, 256, 92, 24, ["#fad672", "#fff4e2", "#f8bcc8"]);
      state.poppyLine = "Whoa, you can see the whole street light up from here.";
      state.poppyLineTimer = 2.6;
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

  // Step 2: Co-Op Stirrup Boost #1 (x = 286, y = 1076 -> launches Poppy up to y = 972!).
  if (
    Math.abs(state.px - 284) <= 34 &&
    Math.abs(state.py - 1076) <= 14 &&
    Math.abs(state.hx - state.px) <= 48
  ) {
    state.pvy = -332;
    state.px = 286;
    state.pOnGround = false;
    state.boostAnimTimer = 0.48;
    state.hitstopTimer = 0.05;
    audio?.playUpdraftWhoosh?.();
    pushTowerSparks(state, state.px, state.py - 12, 14, ["#fad672", "#fff4e2", "#f8bcc8"]);
    state.heroLine = "Up you go, drop the rope once you're up.";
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
    state.poppyLine = "Catch the rope, R.!";
    state.poppyLineTimer = 1.6;
    return true;
  }

  // Step 3: Co-Op Stirrup Boost #2 (x = 112, y = 744 -> launches Poppy up to Floor 3 Clock Deck y = 636!).
  if (
    Math.abs(state.px - 112) <= 36 &&
    Math.abs(state.py - 744) <= 14 &&
    Math.abs(state.hx - state.px) <= 48
  ) {
    state.pvy = -336;
    state.px = 112;
    state.pOnGround = false;
    state.boostAnimTimer = 0.48;
    state.hitstopTimer = 0.05;
    audio?.playUpdraftWhoosh?.();
    pushTowerSparks(state, state.px, state.py - 12, 14, ["#fad672", "#fff4e2", "#f8bcc8"]);
    state.heroLine = "Toss that rope down so I can come up.";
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
    state.poppyLine = "Rope's down - climb on up!";
    state.poppyLineTimer = 1.6;
    return true;
  }

  return false;
}

function triggerTowerSlipReset(state, reasonText, audio, helpers) {
  const statsObj = helpers?.stats || state._localStats;
  state.fails = recordMissionFail(statsObj, "tower");
  const cp = checkpointForSavedBeat(state.beat);
  state.px = cp.x;
  state.py = cp.y;
  state.pvx = 0;
  state.pvy = 0;
  state.pOnGround = true;
  state.ridingHand = false;
  state.hx = cp.x - 22;
  state.hy = cp.y;
  state.resetReason = reasonText;
  state.resetTimer = 1.1;
  state.shakeTimer = 0.22;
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
    state.heroLine =
      "Wait for the minute hand to line up level, then hop on.";
    state.heroLineTimer = 4.8;
  } else if (nextBeat === 4) {
    state.heroLine = "Wind's crazy up here - hang onto the ivy when the flag snaps.";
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
  // NaN / shaft-bounds anti-softlock watchdog for the 1240px vertical Clocktower climb.
  if (
    !Number.isFinite(state.px) ||
    !Number.isFinite(state.py) ||
    !Number.isFinite(state.pvx) ||
    !Number.isFinite(state.pvy) ||
    state.py > SHAFT_HEIGHT + 40 ||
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
  if (state.heroLineTimer > 0) state.heroLineTimer = Math.max(0, state.heroLineTimer - dt);
  if (state.poppyLineTimer > 0) state.poppyLineTimer = Math.max(0, state.poppyLineTimer - dt);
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
      if (state.finaleTimer >= 1.45) {
        state.finalePhase = "bell_ring";
        state.finaleTimer = 0;
        state.bellRung = false;
        state.px = 266;
        state.py = BALCONY_SUMMIT_Y;
        state.hx = 244;
        state.hy = BALCONY_SUMMIT_Y;
        state.heroLine = "Made it. Wanna ring the bell?";
        state.heroLineTimer = 4.2;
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
      if (state.finaleTimer >= 2.4 && (keys?.has?.("Space") || keys?.has?.("Enter") || keys?.has?.("KeyE"))) {
        state.won = true;
        state.exiting = true;
      } else if (state.finaleTimer >= 9.5) {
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
    // L5 Heroic Counterweight Lift Basket advances ONLY the stuck floor cleanly!
    audio?.playUpdraftWhoosh?.();
    if (state.beat < 4) {
      const nextBeat = state.beat + 1;
      const cp = checkpointForSavedBeat(nextBeat);
      state.px = cp.x;
      state.py = cp.y;
      state.pvx = 0;
      state.pvy = 0;
      state.hx = cp.x - 22;
      state.hy = cp.y;
      if (nextBeat >= 2) state.rope1Dropped = true;
      if (nextBeat >= 3) state.rope2Dropped = true;
      advanceTowerFloor(state, nextBeat, audio, helpers);
    } else {
      state.px = 248;
      state.py = BALCONY_SUMMIT_Y;
      state.hx = 232;
      state.hy = BALCONY_SUMMIT_Y;
      state.finalePhase = "wrist_catch";
      state.finaleTimer = 0;
      audio?.playBridgeCrack?.();
    }
    return;
  }

  // Step 3: Sweep the Giant Brass Minute Hand between 9-o'clock (Math.PI) and 12:30 (Math.PI * 1.56)!
  if (state.handPauseTimer > 0) {
    state.handPauseTimer = Math.max(0, state.handPauseTimer - dt);
  } else {
    const prevCycle = Math.sin(state.handPhase);
    state.handPhase += dt * (guidance.shouldAssist ? 0.88 : 1.18);
    const nextCycle = Math.sin(state.handPhase);
    const norm = (nextCycle + 1) * 0.5; // 0.0 -> 1.0 -> 0.0
    state.handAngle = Math.PI + norm * (Math.PI * 0.54);
    if (guidance.shouldAssist && Math.sign(prevCycle) !== Math.sign(nextCycle)) {
      // L4 Assist: gear brake pauses the minute hand briefly at 9-o'clock and 12-o'clock!
      state.handPauseTimer = 0.55;
    }
  }
  const handTipX = CLOCK_PIVOT.cx + Math.cos(state.handAngle) * CLOCK_PIVOT.handLength;
  const handTipY = CLOCK_PIVOT.cy + Math.sin(state.handAngle) * CLOCK_PIVOT.handLength;
  const handMidX = CLOCK_PIVOT.cx + Math.cos(state.handAngle) * (CLOCK_PIVOT.handLength * 0.66);
  const handMidY = CLOCK_PIVOT.cy + Math.sin(state.handAngle) * (CLOCK_PIVOT.handLength * 0.66);

  // Step 4: Floor 4 Belfry Wind Gust Cycle (calm -> 0.9s fluttering-pennant telegraph -> 1.15s gust).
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
        ? "Hop on the minute hand at 9 o'clock and ride it up."
        : "Stand at the chalk mark so I can boost you up.";
    state.heroLineTimer = 4.4;
  }

  const inIvyZone = IVY_GRIP_ZONES.some(
    (z) => state.px >= z.x0 && state.px <= z.x1 && state.py >= z.y0 && state.py <= z.y1
  );
  state.grippingIvy = Boolean(crouchOrGripHeld && inIvyZone && state.pOnGround);
  state.pCrouch = state.grippingIvy;

  const moveDir = state.ropeDropAnimTimer > 0 ? 0 : (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
  if (moveDir !== 0 && !state.grippingIvy) state.pFacing = moveDir;
  const targetVx = state.grippingIvy || state.ropeDropAnimTimer > 0 ? 0 : moveDir * 116;
  state.pvx += (targetVx - state.pvx) * Math.min(1, dt * 12);
  if (Math.abs(state.pvx) > 4 && state.pOnGround) {
    state.pWalkPhase = (state.pWalkPhase || 0) + (Math.abs(state.pvx) / 14.0) * dt;
  }

  // Belfry wind push if not gripping ivy!
  if (state.gustState === "blowing" && !state.grippingIvy) {
    const gustPush = guidance.shouldAssist ? -46 : -92;
    state.pvx += gustPush * dt * 5.2;
  }

  if (jumpHeld && !state.jumpLatch && !state.grippingIvy) {
    if (state.pOnGround || state.ridingHand || state.jumpsLeft > 0) {
      state.pvy = state.pOnGround || state.ridingHand ? -224 : -204;
      if (!state.pOnGround && !state.ridingHand) state.jumpsLeft = Math.max(0, state.jumpsLeft - 1);
      else state.jumpsLeft = 1;
      state.pOnGround = false;
      state.ridingHand = false;
      audio?.playJump?.();
    }
  }
  state.jumpLatch = Boolean(jumpHeld);

  const prevPy = state.py;
  if (state.ridingHand) {
    // Ride smoothly along the sweeping brass Minute Hand!
    state.px = Math.max(64, Math.min(416, handMidX + moveDir * 16));
    state.py = handMidY - 2;
    state.pvy = 0;
    state.pOnGround = true;
    state.jumpsLeft = 2;
    // Step seamlessly off onto Floor 4 Belfry Deck near 12-o'clock!
    if (handMidY <= FLOOR4_BELFRY_DECK_Y + 14 && handMidX >= 184) {
      state.ridingHand = false;
      state.px = Math.max(204, Math.min(360, handMidX));
      state.py = FLOOR4_BELFRY_DECK_Y;
    }
  } else {
    state.px = Math.max(48, Math.min(432, state.px + state.pvx * dt));
    state.pvy = Math.min(340, state.pvy + 540 * dt);
    state.py += state.pvy * dt;
    state.pOnGround = false;

    // Collide downward with static stone ledges (including generous 8px top-edge mantle forgiveness!)
    if (state.pvy >= 0) {
      for (const ledge of STATIC_LEDGES) {
        if (state.px >= ledge.x - 6 && state.px <= ledge.x + ledge.w + 6) {
          if (prevPy <= ledge.y + 8 && state.py >= ledge.y) {
            state.py = ledge.y;
            state.pvy = 0;
            state.pOnGround = true;
            state.jumpsLeft = 2;
            break;
          }
        }
      }

      // Collide downward with Floor 2 rotating brass gears!
      if (!state.pOnGround) {
        for (const gear of ROTATING_GEARS) {
          const topY = gear.cy - 6;
          if (Math.abs(state.px - gear.cx) <= gear.platW * 0.5) {
            if (prevPy <= topY + 8 && state.py >= topY) {
              state.py = topY;
              state.pvy = 0;
              state.pOnGround = true;
              state.jumpsLeft = 2;
              state.px = Math.max(54, Math.min(426, state.px + gear.speed * 16 * dt));
              break;
            }
          }
        }
      }

      // Collide downward with the Giant Brass Minute Hand bridge!
      if (!state.pOnGround) {
        for (const frac of [0.45, 0.66, 0.88]) {
          const segX = CLOCK_PIVOT.cx + Math.cos(state.handAngle) * (CLOCK_PIVOT.handLength * frac);
          const segY = CLOCK_PIVOT.cy + Math.sin(state.handAngle) * (CLOCK_PIVOT.handLength * frac);
          if (Math.abs(state.px - segX) <= 24 && prevPy <= segY + 10 && state.py >= segY - 4) {
            state.ridingHand = true;
            state.py = segY - 2;
            state.pvy = 0;
            state.pOnGround = true;
            state.jumpsLeft = 2;
            audio?.playNoteRing?.(3);
            break;
          }
        }
      }
    }
  }

  // Soft floor-slip catch if Poppy drops far below her current floor checkpoint
  const floorBottomLimit =
    state.beat === 4 ? FLOOR4_BELFRY_DECK_Y + 95 : state.beat === 3 ? FLOOR3_CLOCK_DECK_Y + 110 : SHAFT_HEIGHT;
  if (state.py > floorBottomLimit) {
    triggerTowerSlipReset(
      state,
      state.beat === 3
        ? "MISSED THE CLOCK HAND! HOP ON AT 9-O'CLOCK WHEN IT SWINGS LEVEL!"
        : "SLIPPED IN THE BELFRY GUST! HOLD [S / E] ON IVY STONES!",
      audio,
      helpers
    );
    return;
  }

  // Step 6: R. Honest Grounded Co-Op Traversal (climbs ropes/ladders hand-over-hand, clamps strictly inside stone ledges, velocity-locked walk!).
  const prevHx = state.hx;
  if (state.heroClimb) {
    state.heroClimb.t += dt;
    const u = Math.min(1, state.heroClimb.t / state.heroClimb.duration);
    state.hx = state.heroClimb.ropeX + Math.sin(u * Math.PI * 3) * 1.2;
    state.hy = state.heroClimb.fromY + (state.heroClimb.toY - state.heroClimb.fromY) * u;
    state.hvx = 0;
    if (u >= 1) {
      const landed = clampHeroToTowerLedge(state.heroClimb.ropeX, state.heroClimb.toY);
      state.hx = landed.x;
      state.hy = landed.y;
      state.heroClimb = null;
      state.highFiveTimer = 0.34;
      audio?.playHighFiveClap?.();
    }
  } else {
    // Check honest vertical ladder/step transitions between stone decks so R. NEVER floats across gaps or walls!
    if (!state.rope1Dropped && state.py < 1000) {
      // Wait on Ledge (204..320, y=1076) waving up at Rope Spool #1!
      state.hy = 1076;
    } else if (state.rope1Dropped && state.hy > 940 && state.py <= FLOOR2_DECK_Y + 8) {
      // Step down/across onto Floor 2 Deck (y=910) once Poppy reaches Floor 2
      const hop = clampHeroToTowerLedge(state.px - 24, FLOOR2_DECK_Y);
      state.hy = hop.y;
    } else if (state.beat >= 2 && state.hy > 780 && state.py <= 752) {
      // Climb side clockwork iron rungs onto the Boost #2 ledge (y=744)
      state.heroClimb = { ropeX: 96, fromY: state.hy, toY: 744, t: 0, duration: 0.78 };
    } else if (state.rope2Dropped && state.hy > 420 && state.py <= FLOOR4_BELFRY_DECK_Y + 12) {
      // Climb east belfry iron ladder up to Floor 4 Belfry Deck (y=368) once Poppy rides the Minute Hand up!
      state.heroClimb = { ropeX: 382, fromY: state.hy, toY: FLOOR4_BELFRY_DECK_Y, t: 0, duration: 1.05 };
    } else if (state.hy > 220 && state.py <= 218) {
      // Climb upper belfry iron ladder to Summit Balcony (y=152) in time to catch Poppy's wrist!
      state.heroClimb = { ropeX: 374, fromY: state.hy, toY: BALCONY_SUMMIT_Y, t: 0, duration: 0.86 };
    } else if (state.pOnGround && !state.ridingHand && Math.abs(state.py - state.hy) <= 64) {
      const sameFloorLedge = findSupportingTowerLedge(state.px, state.py);
      if (sameFloorLedge && Math.abs(sameFloorLedge.y - state.hy) <= 64) {
        state.hy = sameFloorLedge.y;
      }
    }

    let desiredHx = state.px - 26 * (state.pFacing || 1);
    if (!state.rope1Dropped && state.py < 1000) desiredHx = 276;
    else if (state.rope1Dropped && !state.rope2Dropped && state.py < 660) desiredHx = 120;
    const clamped = clampHeroToTowerLedge(desiredHx, state.hy);
    const dxHero = clamped.x - state.hx;
    const maxStep = 104 * dt;
    state.hx += Math.abs(dxHero) <= maxStep ? dxHero : Math.sign(dxHero) * maxStep;
    state.hy = clamped.y;
    state.hvx = dt > 0 ? (state.hx - prevHx) / dt : 0;
    if (Math.abs(state.hvx) > 4) {
      state.hWalkPhase = (state.hWalkPhase || 0) + (Math.abs(state.hvx) / 14.0) * dt;
    }
    state.hFacing = Math.abs(state.hvx) > 8 ? (state.hvx > 0 ? 1 : -1) : state.px >= state.hx ? 1 : -1;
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
    // Near-Fail -> Signature Moment: coping stone chips, R. lunges and catches Poppy's wrist!
    state.finalePhase = "wrist_catch";
    state.finaleTimer = 0;
    state.px = 236;
    state.py = BALCONY_SUMMIT_Y;
    state.hx = 248;
    state.hy = BALCONY_SUMMIT_Y;
    state.hitstopTimer = 0.065;
    state.shakeTimer = 0.25;
    audio?.playBridgeCrack?.();
    pushTowerSparks(state, 236, BALCONY_SUMMIT_Y + 4, 16, ["#a6a5ba", "#fad672", "#fff4e2"]);
    state.heroLine = "Got you, ledge broke. Pull up.";
    state.heroLineTimer = 2.0;
    return;
  }

  // Smooth vertical camera tracking
  const desiredCamY = Math.max(0, Math.min(SHAFT_HEIGHT - 270, state.py - 168));
  state.camY += (desiredCamY - state.camY) * Math.min(1, dt * 6.5);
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

function drawTowerSconce(ctx, sx, sy, time, seed = 0) {
  // Step 1: Draw wrought-iron bracketed torch/lantern sconce with layered flickering flame & warm amber pool.
  const flicker = Math.sin(time * 9 + seed * 2.1) * 0.06 + Math.cos(time * 15 + seed) * 0.03;
  const wallDir = sx < 240 ? -1 : 1;
  // Bracket arm into pilaster
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(wallDir < 0 ? sx - 10 : sx, sy - 1, 10, 3);
  ctx.fillRect(sx - 4, sy - 7, 8, 12);
  ctx.fillStyle = "#524c64";
  ctx.fillRect(wallDir < 0 ? sx - 9 : sx + 1, sy, 8, 1);
  ctx.fillRect(sx - 3, sy - 6, 6, 10);
  // Warm glass cage & dancing flame core
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(sx - 2, sy - 5, 4, 7);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(sx - 2, sy - 4, 4, 5);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(sx - 1, sy - 3 + (flicker > 0.02 ? -1 : 0), 2, 3);
  // Soft warm radial pool across ashlar stone
  const glowR = 44 + flicker * 26;
  const glow = ctx.createRadialGradient(sx, sy - 1, 2, sx, sy - 1, glowR);
  glow.addColorStop(0, "rgba(255, 224, 130, 0.30)");
  glow.addColorStop(0.45, "rgba(229, 150, 56, 0.14)");
  glow.addColorStop(1, "rgba(229, 150, 56, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy - 1, glowR, 0, Math.PI * 2);
  ctx.fill();
}

function drawTowerBanner(ctx, bx, by, bannerH, clothHex, time, phase = 0) {
  // Step 1: Draw swaying heraldic festival banner hung from a brass crossbar with gold swallowtail hem.
  const sway = Math.round(Math.sin(time * 2.2 + phase) * 1.6);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(bx - 9, by - 2, 19, 4);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(bx - 8, by - 1, 17, 2);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(bx - 10, by - 2, 3, 4);
  ctx.fillRect(bx + 8, by - 2, 3, 4);

  // Cloth body + dark outline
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

  // Embroidered gold stripe & diamond star motif
  ctx.fillStyle = "#fad672";
  ctx.fillRect(bx - 3, by + 5, 1, bannerH - 12);
  ctx.fillRect(bx + 3, by + 5, 1, bannerH - 12);
  ctx.fillRect(bx - 1 + Math.round(sway * 0.4), by + 16, 3, 3);
  ctx.fillRect(bx + Math.round(sway * 0.4), by + 14, 1, 7);
}

function drawLancetWindow(ctx, wx, wy, w, h, time, openSky = false, gustActive = false) {
  // Step 1: Draw carved Gothic pointed arch window revealing moonlit night sky, stars, and diagonal light shaft!
  const halfW = w * 0.5;
  const springY = wy + Math.round(w * 0.52);

  // Recessed dark stone frame
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(wx - 4, wy + h + 2);
  ctx.lineTo(wx - 4, springY);
  ctx.quadraticCurveTo(wx - 4, wy - 4, wx + halfW, wy - 8);
  ctx.quadraticCurveTo(wx + w + 4, wy - 4, wx + w + 4, springY);
  ctx.lineTo(wx + w + 4, wy + h + 2);
  ctx.closePath();
  ctx.fill();

  // Beveled stone arch surround
  ctx.fillStyle = "#4f526f";
  ctx.beginPath();
  ctx.moveTo(wx - 2, wy + h);
  ctx.lineTo(wx - 2, springY);
  ctx.quadraticCurveTo(wx - 2, wy - 1, wx + halfW, wy - 5);
  ctx.quadraticCurveTo(wx + w + 2, wy - 1, wx + w + 2, springY);
  ctx.lineTo(wx + w + 2, wy + h);
  ctx.closePath();
  ctx.fill();

  // Deep moonlit sky aperture inside the arch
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

  // Clip distant stars & wind streaks cleanly inside arch opening
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx + 2, wy + h);
  ctx.lineTo(wx + 2, springY + 1);
  ctx.quadraticCurveTo(wx + 2, wy + 2, wx + halfW, wy - 1);
  ctx.quadraticCurveTo(wx + w - 2, wy + 2, wx + w - 2, springY + 1);
  ctx.lineTo(wx + w - 2, wy + h);
  ctx.closePath();
  ctx.clip();

  // Twinkling stars visible outside tower
  for (let st = 0; st < 8; st++) {
    const sx = wx + 5 + ((st * 17 + wy) % Math.max(8, w - 10));
    const sy = wy + 6 + ((st * 23) % Math.max(12, h - 14));
    ctx.fillStyle = (st + Math.floor(time * 2)) % 3 === 0 ? "#fad672" : "#fff4e2";
    ctx.fillRect(sx, sy, 1, 1);
  }
  // Distant misty ridge line along bottom of tall open arch
  ctx.fillStyle = "#19213c";
  ctx.beginPath();
  ctx.moveTo(wx, wy + h);
  ctx.lineTo(wx + Math.round(w * 0.35), wy + h - 18);
  ctx.lineTo(wx + Math.round(w * 0.72), wy + h - 10);
  ctx.lineTo(wx + w, wy + h - 22);
  ctx.lineTo(wx + w, wy + h);
  ctx.closePath();
  ctx.fill();

  // Swirling wind streaks rushing across open Floor 4 belfry arches
  if (openSky) {
    const speed = gustActive ? 190 : 54;
    ctx.fillStyle = gustActive ? "rgba(255, 244, 226, 0.55)" : "rgba(201, 235, 242, 0.25)";
    for (let ws = 0; ws < 4; ws++) {
      const yLine = wy + 18 + ws * 24;
      const xOff = w - (((Math.round(time * speed + ws * 37)) % (w + 34)) - 17);
      ctx.fillRect(wx + xOff, yLine, gustActive ? 22 : 12, 1);
    }
  } else {
    // Slender Gothic stone mullion + transom bars for stained-glass feel on Floors 1-2
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wx + halfW - 1, wy + 2, 2, h);
    ctx.fillRect(wx + 2, wy + Math.round(h * 0.45), w - 4, 2);
    ctx.fillRect(wx + 2, wy + Math.round(h * 0.74), w - 4, 2);
    // Warm amber rose diamond near arch crown
    ctx.fillStyle = "rgba(250, 214, 114, 0.35)";
    ctx.fillRect(wx + halfW - 4, wy + 12, 8, 8);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(wx + halfW - 1, wy + 15, 2, 2);
  }
  ctx.restore();

  // Stone window sill lip
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(wx - 6, wy + h, w + 12, 5);
  ctx.fillStyle = "#767691";
  ctx.fillRect(wx - 5, wy + h + 1, w + 10, 2);

  // Diagonal cool-silver moonlight beam pouring diagonally down onto the tower masonry!
  ctx.save();
  ctx.fillStyle = openSky ? "rgba(220, 234, 255, 0.085)" : "rgba(220, 234, 255, 0.055)";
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

  // Carved stone floor stringcourses & brass trim friezes dividing all 4 grand chambers!
  for (const corniceY of [FLOOR2_DECK_Y, FLOOR3_CLOCK_DECK_Y, FLOOR4_BELFRY_DECK_Y]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wallLeft - 4, corniceY + 8, wallW + 8, 8);
    ctx.fillStyle = "#484966";
    ctx.fillRect(wallLeft - 2, corniceY + 9, wallW + 4, 4);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(wallLeft + 8, corniceY + 13, wallW - 16, 2);
  }

  // Swinging Giant Brass Pendulum descending down the rear center shaft (ties Floors 1-3 together visually!)
  const pendSwing = Math.sin(time * 1.48) * 0.22;
  ctx.save();
  ctx.translate(CLOCK_PIVOT.cx, CLOCK_PIVOT.cy + 16);
  ctx.rotate(pendSwing);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-3, 0, 7, 560);
  ctx.fillStyle = "#6c4830";
  ctx.fillRect(-2, 0, 5, 560);
  ctx.fillStyle = "#b58548";
  ctx.fillRect(-1, 0, 2, 558);
  // Sculpted brass pendulum bob swinging across Floor 1/2!
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(0, 496, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a5a32";
  ctx.beginPath();
  ctx.arc(0, 496, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath();
  ctx.arc(-2, 494, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.beginPath();
  ctx.arc(-7, 488, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Floor 1 Grand Arched Entrance Doorway ("Door's rusted shut"), placed in the wide-open arch bay right of the y=1126 ledge!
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
  // Rusted iron strap hinges & big crossbar latch
  ctx.fillStyle = "#3a3846";
  ctx.fillRect(doorX + 2, BASE_COURTYARD_Y - 56, doorW - 4, 5);
  ctx.fillRect(doorX + 2, BASE_COURTYARD_Y - 26, doorW - 4, 5);
  ctx.fillStyle = "#8f4e36";
  ctx.fillRect(doorX + 14, BASE_COURTYARD_Y - 42, doorW - 28, 4);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(doorX + 24, BASE_COURTYARD_Y - 41, 4, 4);
  ctx.fillRect(doorX + 40, BASE_COURTYARD_Y - 41, 4, 4);

  // Twin tall Gothic lancet windows on Floors 1 & 2 revealing real stars outside (cleared east of pendulum bob!)
  drawLancetWindow(ctx, 336, 1020, 48, 112, time, false, false);
  drawLancetWindow(ctx, 94, 774, 44, 108, time, false, false);
  drawLancetWindow(ctx, 342, 774, 44, 108, time, false, false);

  // Three soaring open belfry arches on Floor 4 letting sky & swirling wind rush directly across the ivy!
  const gustActive = state.gustState !== "calm";
  drawLancetWindow(ctx, 72, 186, 86, 152, time, true, gustActive);
  drawLancetWindow(ctx, 196, 178, 88, 160, time, true, gustActive);
  drawLancetWindow(ctx, 322, 186, 86, 152, time, true, gustActive);

  // Swaying royal crimson & midnight-teal heraldic festival banners hanging across Floors 1 & 2!
  drawTowerBanner(ctx, 76, 956, 56, "#9e2d3b", time, 0.2);
  drawTowerBanner(ctx, 404, 956, 56, "#2c5f6e", time, 1.4);
  drawTowerBanner(ctx, 224, 956, 48, "#9e2d3b", time, 2.2);
  drawTowerBanner(ctx, 412, 678, 52, "#9e2d3b", time, 0.9);

  // Grand background interlocking dusky-bronze clockwork gear train (adds depth without gameplay confusion!)
  drawBrassGear(ctx, 104, 836, 42, -time * 0.24, true);
  drawBrassGear(ctx, 250, 774, 52, time * 0.19, true);
  drawBrassGear(ctx, 366, 858, 38, -time * 0.28, true);
  drawBrassGear(ctx, 356, 1084, 34, time * 0.21, true);
  // Taut vertical copper drive chains connecting Floor 2 horology up toward the Clock Dial!
  ctx.fillStyle = "#3f2e2c";
  ctx.fillRect(216, 616, 3, 294);
  ctx.fillRect(302, 616, 3, 294);
  for (let cy = 620; cy < 906; cy += 10) {
    const linkOff = Math.floor(time * 12) % 10;
    ctx.fillStyle = "#8a603a";
    ctx.fillRect(216, cy + linkOff, 3, 4);
    ctx.fillRect(302, cy + (10 - linkOff), 3, 4);
  }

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

  // Warm flickering iron wall sconces flanking every floor chamber!
  const sconcePairs = [
    [58, 1126], [422, 1126],
    [58, 996], [422, 996],
    [58, 862], [422, 862],
    [58, 696], [422, 696],
    [58, 520], [422, 520],
    [58, 294], [422, 294],
  ];
  sconcePairs.forEach(([sx, sy], idx) => drawTowerSconce(ctx, sx, sy, time, idx));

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

function drawGreatClockDial(ctx, cx, cy, time, handAngle) {
  // Step 1: Monumental glowing stained-glass cathedral clock face with rose tracery, Roman marks & ornate rideable Minute Hand!
  // Soft atmospheric outer moonlit aura
  const aura = ctx.createRadialGradient(cx, cy, 30, cx, cy, 148);
  aura.addColorStop(0, "rgba(255, 232, 168, 0.24)");
  aura.addColorStop(0.65, "rgba(250, 214, 114, 0.10)");
  aura.addColorStop(1, "rgba(250, 214, 114, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.fill();

  // Outer stone surround & gilded bronze bezel
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(cx, cy, 126, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#565672";
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(cx, cy, 116, 0, Math.PI * 2);
  ctx.fill();

  // Warm backlit stained-glass alabaster dial gradient
  const dialGrad = ctx.createRadialGradient(cx, cy - 12, 8, cx, cy, 112);
  dialGrad.addColorStop(0.0, "rgba(255, 240, 194, 0.42)");
  dialGrad.addColorStop(0.65, "rgba(229, 178, 92, 0.24)");
  dialGrad.addColorStop(1.0, "rgba(62, 54, 92, 0.62)");
  ctx.fillStyle = dialGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 112, 0, Math.PI * 2);
  ctx.fill();

  // Inner concentric brass rings & gothic rose-window tracery
  ctx.strokeStyle = "#d9a86c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(217, 168, 108, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();

  // 12 radial leaded mullion spokes + minute ticks + bright cardinal brass numerals
  for (let tick = 0; tick < 60; tick++) {
    const a = (tick * Math.PI * 2) / 60;
    const isHour = tick % 5 === 0;
    if (isHour) {
      ctx.strokeStyle = "rgba(27, 18, 36, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112);
      ctx.stroke();
      const tx = Math.round(cx + Math.cos(a) * 102);
      const ty = Math.round(cy + Math.sin(a) * 102);
      const isCard = tick % 15 === 0;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(tx - (isCard ? 5 : 3), ty - (isCard ? 5 : 3), isCard ? 10 : 6, isCard ? 10 : 6);
      ctx.fillStyle = isCard ? "#fad672" : "#d9a86c";
      ctx.fillRect(tx - (isCard ? 4 : 2), ty - (isCard ? 4 : 2), isCard ? 8 : 4, isCard ? 8 : 4);
    } else {
      ctx.fillStyle = "rgba(250, 214, 114, 0.55)";
      ctx.fillRect(Math.round(cx + Math.cos(a) * 106), Math.round(cy + Math.sin(a) * 106), 1, 1);
    }
  }

  // Slow background skeleton Hour Hand (points gently near XI/XII)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI * 1.38 + Math.sin(time * 0.15) * 0.04);
  ctx.fillStyle = "rgba(27, 18, 36, 0.55)";
  ctx.fillRect(-4, -3, 76, 6);
  ctx.fillStyle = "rgba(217, 168, 108, 0.5)";
  ctx.fillRect(0, -1, 70, 2);
  ctx.restore();

  // Giant Ornate Rideable Brass Minute Hand Bridge!
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(handAngle);
  // Counterweight scroll tail
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(-18, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath();
  ctx.arc(-18, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  // Main structural hand girder with crisp sunlit top walking rim
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-14, -7, CLOCK_PIVOT.handLength + 16, 14);
  ctx.fillStyle = "#b0723b";
  ctx.fillRect(-12, -5, CLOCK_PIVOT.handLength + 12, 10);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(8, -4, CLOCK_PIVOT.handLength - 12, 6);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(10, -5, CLOCK_PIVOT.handLength - 14, 3);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(12, -5, CLOCK_PIVOT.handLength - 22, 1);
  // Pierced ornamental diamonds along girder
  for (let dx = 24; dx < CLOCK_PIVOT.handLength - 16; dx += 22) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(dx, -1, 8, 3);
    ctx.fillStyle = "#fce4bc";
    ctx.fillRect(dx + 2, 0, 4, 1);
  }
  // Spear-point brass finial tip
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.moveTo(CLOCK_PIVOT.handLength - 4, -9);
  ctx.lineTo(CLOCK_PIVOT.handLength + 14, 0);
  ctx.lineTo(CLOCK_PIVOT.handLength - 4, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.beginPath();
  ctx.moveTo(CLOCK_PIVOT.handLength - 2, -6);
  ctx.lineTo(CLOCK_PIVOT.handLength + 10, 0);
  ctx.lineTo(CLOCK_PIVOT.handLength - 2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Ornate central sun-boss pivot cap
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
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

  // Two swaying crimson & gold paper lanterns hanging from roof eaves!
  for (const [lx, ph] of [[182, 0.3], [330, 1.9]]) {
    const sw = Math.round(Math.sin(time * 2.6 + ph) * 2);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(lx, 48, 1, 8);
    ctx.fillRect(lx - 4 + sw, 55, 9, 12);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(lx - 3 + sw, 56, 7, 10);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(lx - 1 + sw, 58, 3, 6);
    const lGlow = ctx.createRadialGradient(lx + sw, 61, 2, lx + sw, 61, 24);
    lGlow.addColorStop(0, "rgba(250, 214, 114, 0.36)");
    lGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lx + sw, 61, 24, 0, Math.PI * 2);
    ctx.fill();
  }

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

  // Meteor shower streaks across the balcony sky!
  for (const m of state.meteors) {
    if (state.finaleTimer < m.delay || m.y > 195) continue;
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.round(m.x), Math.round(m.y));
    ctx.lineTo(Math.round(m.x + 22), Math.round(m.y - 10));
    ctx.stroke();
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) - 1, 3, 3);
  }

  // Step 2: Grand Solid Stone Clocktower Interior, Gothic Arches, Interlocking Gears, Rose Clock Dial & Summit Belfry!
  ctx.save();
  ctx.translate(0, -camY);

  drawTowerMasonryShell(ctx, imgs, time, camY, state);

  // Giant Illuminated Stained-Glass Clock Dial at Floor 3 + Ornate Rideable Brass Minute Hand!
  drawGreatClockDial(ctx, CLOCK_PIVOT.cx, CLOCK_PIVOT.cy, time, state.handAngle);

  // Floor 2 Foreground Rotating Brass Gears (clearly brighter gold than rear bronze gear train!)
  for (const gear of ROTATING_GEARS) {
    drawBrassGear(ctx, gear.cx, gear.cy, gear.radius, time * gear.speed, false);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5) - 1, gear.cy - 9, gear.platW + 2, 6);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5), gear.cy - 8, gear.platW, 4);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5) + 1, gear.cy - 8, gear.platW - 2, 2);
  }

  // Floor 4 Lush Hanging Emerald Ivy Vines with pixel leaf clusters!
  for (const iz of IVY_GRIP_ZONES) {
    const midX = Math.round((iz.x0 + iz.x1) * 0.5);
    for (const strandOff of [-14, 0, 14]) {
      const vx = midX + strandOff;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(vx - 1, iz.y0, 3, iz.y1 - iz.y0);
      ctx.fillStyle = "#3f7a62";
      ctx.fillRect(vx, iz.y0, 1, iz.y1 - iz.y0);
      for (let ly = iz.y0 + 6; ly < iz.y1 - 4; ly += 10) {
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
    const gw = 128;
    ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
    ctx.fillRect(262, 220, gw, 12);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.strokeRect(262.5, 220.5, gw - 1, 11);
    drawPixelText(ctx, 268, 224, "WIND GUST! HOLD [S / E] GRIP!", "#fad672", "#1b1224");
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
    }
  }

  // Step 3: Draw Poppy & R. Using Expressive coupleDuet Row 3 Frames (0=Boost Crouch, 1=Heave, 2=Wrist Catch, 3=Rope Climb, 4=Balcony Sit)!
  const lightCount = Array.isArray(state._localStats?.memory?.festivalLights)
    ? state._localStats.memory.festivalLights.length
    : 5;

  if (state.finalePhase === "wrist_catch" && imgs?.coupleDuet) {
    drawActorBacklightRim(ctx, 242, BALCONY_SUMMIT_Y, 1.15);
    ctx.drawImage(imgs.coupleDuet, 2 * 64, 3 * 56, 64, 56, 242 - 32, BALCONY_SUMMIT_Y - 50, 64, 56);
  } else if ((state.finalePhase === "wish_choice" || state.finalePhase === "stargaze") && imgs?.coupleDuet) {
    drawActorBacklightRim(ctx, 256, BALCONY_SUMMIT_Y, 1.1);
    ctx.drawImage(imgs.coupleDuet, 4 * 64, 3 * 56, 64, 56, 256 - 32, BALCONY_SUMMIT_Y - 50, 64, 56);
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
    } else if (!state.pOnGround && state.jumpsLeft === 0 && imgs?.interactExt) {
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

    if (state.finalePhase === "wish_choice") {
      ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
      ctx.fillRect(72, 188, 336, 52);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(72.5, 188.5, 335, 51);
      const wishBtn = (typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth <= 900)) ? "(A)" : "[E]";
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
      const isTouch = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth <= 900);
      const ctrlText = isTouch ? "D-PAD MOVE  UP x2  A BOOST/ROPE  DOWN IVY" : "[A/D] MOVE  [W] x2  [E] BOOST/ROPE  [S] IVY";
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
      ctx.fillRect(bx, 34, bw, 13);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(bx + 0.5, 34.5, bw - 1, 12);
      drawPixelText(ctx, bx + 8, 38, state.stageBanner, "#fad672", "#1b1224");
    }

    if (state.resetTimer > 0 && state.resetReason) {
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

  if (activeBubbles) {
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
