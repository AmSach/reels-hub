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
      "Ground door's rusted shut, so we climb the clockwork! Meet me at the chalk mark [E] and I'll boost you up high ledges!",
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
    "My wish? Against festival rules to tell before the Wishing Tree. Ask me again under the branches.";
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
      state.poppyLine = "Look at all the village lanterns answering down in the valley!";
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
    state.heroLine = "Up you go! Unroll the hemp rope spool [E] on top so I can climb up after you!";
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
    state.heroLine = "Nice vault! Unlatch the brass rope spool [E] so I can climb up to the clock face!";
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
      "Wide gap across the clock dial... wait for that giant brass minute hand to swing level and ride it up!";
    state.heroLineTimer = 4.8;
  } else if (nextBeat === 4) {
    state.heroLine = "Almost at the balcony! Hold [S] or [E] on the ivy stones whenever the belfry pennant flutters!";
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
        state.heroLine = "We made the summit belfry! Pull the crimson bell rope [E] with me to wake the valley lanterns!";
        state.heroLineTimer = 4.2;
      }
      return;
    }

    if (state.finalePhase === "bell_ring") {
      if (!state.bellRung && (keys?.has?.("Space") || keys?.has?.("Enter") || state.finaleTimer >= 2.2)) {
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
          state.heroLine = `${effort.line} Shooting stars right over the belfry - make a wish quick!`;
          state.heroLineTimer = 5.2;
          helpers?.onSignature?.({
            id: "clocktower",
            caption: "Above the whole valley.",
            focusX: 256,
            focusY: 120,
            festivalLightId: "clocktower",
            hardEarned: effort.hardEarned,
          });
        }
      }
      return;
    }

    if (state.finalePhase === "bell_ring" && !state.bellRung) {
      const prompt = "E RING SUMMIT FESTIVAL BELL!";
      const pw = prompt.length * 4 + 14;
      const px = Math.round(240 - pw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(px, 204, pw, 13);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(px + 0.5, 204.5, pw - 1, 12);
      drawPixelText(ctx, px + 7, 208, prompt, "#fad672", "#1b1224");
    } else if (state.finalePhase === "wish_choice") {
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
      if (state.finaleTimer >= 2.4 && (keys?.has?.("Space") || keys?.has?.("Enter"))) {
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
        ? "Hop onto the brass minute hand when it swings left to 9-o'clock and ride it up to the belfry!"
        : "Stand with me at the glowing chalk mark and press [E] so I can boost you onto the high ledge!";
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
    state.heroLine = "Got your wrist - stone lip gave out, pull up with me!";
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

function drawBrassGear(ctx, cx, cy, radius, angle) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(angle);
  ctx.fillStyle = "#1b1224";
  for (let tooth = 0; tooth < 8; tooth++) {
    ctx.save();
    ctx.rotate((tooth * Math.PI) / 4);
    ctx.fillRect(-5, -radius - 4, 10, 8);
    ctx.fillStyle = "#e59638";
    ctx.fillRect(-4, -radius - 3, 8, 6);
    ctx.restore();
  }
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a86c";
  ctx.beginPath();
  ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2c1b33";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(6, radius - 11), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();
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

  // Step 1: Composite ORIGINAL sky_moonlit.png, clouds, and bg_winter.png panorama at open summit balcony!
  if (imgs?.skyMoonlit) {
    ctx.drawImage(imgs.skyMoonlit, 0, 0, virtualW, virtualH);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, virtualH);
    skyGrad.addColorStop(0.0, "#12172e");
    skyGrad.addColorStop(0.55, "#232d54");
    skyGrad.addColorStop(1.0, "#3f3861");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
  if (imgs?.clouds) {
    const cOff = -(((Math.round(time * 3) % imgs.clouds.width) + imgs.clouds.width) % imgs.clouds.width);
    for (let cx = cOff; cx < virtualW + imgs.clouds.width; cx += imgs.clouds.width) {
      ctx.drawImage(imgs.clouds, cx, 0, imgs.clouds.width, virtualH);
    }
  }
  if (imgs?.bgWinter) {
    const bw = imgs.bgWinter.width;
    for (let bx = 0; bx < virtualW + bw; bx += bw) {
      ctx.drawImage(imgs.bgWinter, bx, virtualH - 128);
    }
  }

  // Twinkling stars
  for (let s = 0; s < 32; s++) {
    const sx = ((s * 67 + 19) % Math.max(480, virtualW));
    const sy = ((s * 41 + 11) % 190);
    ctx.fillStyle = (s + Math.floor(time * 3)) % 4 === 0 ? "#fad672" : "#fff4e2";
    ctx.fillRect(sx, sy, s % 5 === 0 ? 2 : 1, s % 5 === 0 ? 2 : 1);
  }

  ctx.save();
  ctx.translate(sceneOffsetX, 0);

  // Distant Valley Festival Lantern Panorama visible once near the open Summit Balcony!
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

  // Step 2: Stone Clocktower Interior Walls (below y = 165) opening into Open Starlight Balcony at Summit!
  ctx.save();
  ctx.translate(0, -camY);

  // Textured stone clocktower shaft using coursed ashlar brick joints & glowing wall sconces!
  ctx.fillStyle = "rgba(22, 16, 32, 0.84)";
  ctx.fillRect(36, 152, 408, SHAFT_HEIGHT - 152);
  ctx.fillStyle = "rgba(86, 86, 118, 0.22)";
  for (let rowY = 160; rowY < SHAFT_HEIGHT; rowY += 16) {
    ctx.fillRect(44, rowY, 392, 1);
    const stagger = (Math.floor(rowY / 16) % 2) * 16;
    for (let brickX = 44 + stagger; brickX < 436; brickX += 32) {
      ctx.fillRect(brickX, rowY, 1, 16);
    }
  }
  for (let wallY = 148; wallY < SHAFT_HEIGHT; wallY += 64) {
    if (imgs?.groundStrataStone) {
      ctx.drawImage(imgs.groundStrataStone, 0, 0, 12, Math.min(64, SHAFT_HEIGHT - wallY), 32, wallY, 12, Math.min(64, SHAFT_HEIGHT - wallY));
      ctx.drawImage(imgs.groundStrataStone, 16, 0, 12, Math.min(64, SHAFT_HEIGHT - wallY), 436, wallY, 12, Math.min(64, SHAFT_HEIGHT - wallY));
    } else {
      ctx.fillStyle = "#4c4d66";
      ctx.fillRect(32, wallY, 12, 64);
      ctx.fillRect(436, wallY, 12, 64);
    }
  }
  // Warm iron wall sconces casting soft radial amber pools along the ascent!
  for (const sconceY of [1128, 920, 712, 480, 290]) {
    for (const sx of [56, 424]) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(sx - 3, sconceY - 5, 6, 9);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(sx - 2, sconceY - 3, 4, 4);
      const glow = ctx.createRadialGradient(sx, sconceY - 1, 2, sx, sconceY - 1, 34);
      glow.addColorStop(0, "rgba(250, 214, 114, 0.24)");
      glow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sconceY - 1, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Giant Illuminated Stained-Glass Clock Dial at Floor 3 with leaded mullion spokes!
  ctx.fillStyle = "#1b1224";
  ctx.beginPath();
  ctx.arc(CLOCK_PIVOT.cx, CLOCK_PIVOT.cy, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(250, 214, 114, 0.16)";
  ctx.beginPath();
  ctx.arc(CLOCK_PIVOT.cx, CLOCK_PIVOT.cy, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d9a86c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CLOCK_PIVOT.cx, CLOCK_PIVOT.cy, 88, 0, Math.PI * 2);
  ctx.stroke();
  for (let hr = 0; hr < 12; hr++) {
    const a = (hr * Math.PI) / 6;
    ctx.strokeStyle = "rgba(27, 18, 36, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(CLOCK_PIVOT.cx, CLOCK_PIVOT.cy);
    ctx.lineTo(CLOCK_PIVOT.cx + Math.cos(a) * 110, CLOCK_PIVOT.cy + Math.sin(a) * 110);
    ctx.stroke();
    const tx = Math.round(CLOCK_PIVOT.cx + Math.cos(a) * 98);
    const ty = Math.round(CLOCK_PIVOT.cy + Math.sin(a) * 98);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(tx - 3, ty - 3, 6, 6);
  }

  // Floor 2 Rotating Brass Gears
  for (const gear of ROTATING_GEARS) {
    drawBrassGear(ctx, gear.cx, gear.cy, gear.radius, time * gear.speed);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(Math.round(gear.cx - gear.platW * 0.5), gear.cy - 7, gear.platW, 3);
  }

  // Giant Rideable Brass Minute Hand Bridge!
  ctx.save();
  ctx.translate(CLOCK_PIVOT.cx, CLOCK_PIVOT.cy);
  ctx.rotate(state.handAngle);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-6, -6, CLOCK_PIVOT.handLength + 10, 12);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(-4, -4, CLOCK_PIVOT.handLength + 6, 8);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(10, -4, CLOCK_PIVOT.handLength - 10, 3);
  ctx.restore();

  // Floor 4 Leafy Hanging Ivy Vines with pixel leaf clusters!
  for (const iz of IVY_GRIP_ZONES) {
    const midX = Math.round((iz.x0 + iz.x1) * 0.5);
    for (let strandOff of [-10, 0, 10]) {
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
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(396, 232, 3, 34);
  ctx.fillStyle = state.gustState === "calm" ? "#8ca3d1" : "#f26b4a";
  ctx.fillRect(396 - pennantWave, 234, pennantWave, 7);
  if (state.gustState !== "calm" && drawPixelText) {
    drawPixelText(ctx, 268, 224, "WIND GUST! HOLD [S / E] GRIP!", "#fad672", "#1b1224");
  }

  // Static Stone Ledges using REAL tiles_world.png Row 4 ruin stone tiles!
  for (const ledge of STATIC_LEDGES) {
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
  }

  // Summit Belfry Timber Arch & Great Hanging Brass Festival Bell at (256, 86)!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(190, 56, 8, 96);
  ctx.fillRect(314, 56, 8, 96);
  ctx.fillRect(182, 48, 148, 10);
  ctx.fillStyle = "#6e4236";
  ctx.fillRect(192, 57, 4, 94);
  ctx.fillRect(316, 57, 4, 94);
  ctx.fillRect(184, 50, 144, 6);
  // Decorative summit parapet iron balustrade
  for (let railX = 192; railX <= 396; railX += 12) {
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(railX, BALCONY_SUMMIT_Y - 11, 2, 11);
  }
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(190, BALCONY_SUMMIT_Y - 12, 210, 2);

  const bellSwing = state.bellSwingTimer > 0 ? Math.sin(time * 9.5) * 0.28 * (state.bellSwingTimer / 3.4) : Math.sin(time * 1.4) * 0.03;
  ctx.save();
  ctx.translate(256, 58);
  ctx.rotate(bellSwing);
  // Braided crimson pull-rope hanging down to balcony hand height
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-1, 24, 2, 54);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-2, 74, 4, 5);
  // Outlined 16-bit Great Brass Summit Bell
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-11, 4, 22, 18);
  ctx.fillRect(-14, 19, 28, 6);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(-9, 6, 18, 15);
  ctx.fillRect(-12, 20, 24, 4);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-6, 7, 5, 13);
  ctx.fillRect(-2, 23, 4, 4);
  ctx.restore();

  if (state.bellWaveRadius > 0) {
    ctx.save();
    ctx.strokeStyle = "rgba(250, 214, 114, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 82, state.bellWaveRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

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

    if (state.finalePhase === "bell_ring" && !state.bellRung) {
      const prompt = "E RING SUMMIT FESTIVAL BELL!";
      const pw = prompt.length * 4 + 14;
      const px = Math.round(240 - pw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(px, 204, pw, 13);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(px + 0.5, 204.5, pw - 1, 12);
      drawPixelText(ctx, px + 7, 208, prompt, "#fad672", "#1b1224");
    } else if (state.finalePhase === "wish_choice") {
      ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
      ctx.fillRect(72, 188, 336, 52);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(72.5, 188.5, 335, 51);
      drawPixelText(ctx, 134, 194, "MAKE A METEOR SHOWER WISH [E]:", "#fad672", "#1b1224");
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
      drawPixelText(ctx, 178, 224, "E DESCEND TOGETHER", "#fad672", "#1b1224");
    } else {
      const ctrlText = "[A/D] MOVE  [SPACE] x2  [E] BOOST/ROPE  [S] IVY";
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
