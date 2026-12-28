// Act II Chapter (H-07): Kite Ridge 4-Stage Aerial Duet!
// Poppy steers her crimson poppy diamond kite alongside R.'s teal swallow kite across Windmill Ridge:
//   - Stage 1 (0..5 rings): Launch & Line-Trim across sunset thermals ([W/Up/Space] climb, [S/Down] dive, [A/D] reel/let-out)
//   - Stage 2 (5..11 rings): Thermal Climb & Tangle Puzzle (decoy rings cross R.'s string lane; >0.7s rub tangles & resets stage)
//   - Stage 3 (11..16 rings): Storm-Crow Duel (0.8s "CAW!" telegraph + playBirdFlush() before horizontal altitude swoop)
//   - Stage 4: Downdraft Near-Fail (10px above grass) -> Twin-Kite Sky-Heart Weave -> Ridge Grass Stargaze Afterglow (Letter 02)

import {
  evaluateGuidanceLadder,
  recordMissionFail,
  recordBeatCleared,
  getEffortCelebrationLine,
  createIdleCompass,
  stepIdleCompass,
  guardActorBounds,
} from "./guidance_director.js";
import {
  awardFestivalLight,
  drawActorBacklightRim,
  drawOutlinedEmote15x,
  drawFestivalBackLantern,
} from "./photo_reel.js";
import { clampChapterActor, expDamp } from "./physics_guard.js";

export const KITE_GATE = {
  id: "ch-kite",
  x: 2360,
  y: 208,
  exitX: 2384,
  exitY: 208,
  prompt: "E FLY KITES",
  title: "ACT II CHAPTER: KITE RIDGE",
};

const RIDGE_GROUND_Y = 198;
const STAGE_RING_GOALS = [0, 5, 11, 16];
const KITE_TAIL_KNOTS = 5;

function ringStartForBeat(beatIndex) {
  // Step 1: Map saved beat index (1..4) to earned ring checkpoint so [ESC] breathers never lose progress.
  if (beatIndex >= 4) return 16;
  if (beatIndex === 3) return 11;
  if (beatIndex === 2) return 5;
  return 0;
}

function makeTailHistory(startX, startY) {
  const knots = [];
  for (let knotIdx = 0; knotIdx < KITE_TAIL_KNOTS; knotIdx++) {
    knots.push({ x: startX - (knotIdx + 1) * 7, y: startY + (knotIdx + 1) * 4 });
  }
  return knots;
}

export function createKiteChapter(returnX = KITE_GATE.x, returnY = KITE_GATE.y, savedBeat = 1) {
  // Step 1: Normalize starting beat (1..4) and seed dual catenary kites + 5-ribbon tails.
  const initialBeat = Math.max(1, Math.min(4, Number(savedBeat) || 1));
  const startRings = ringStartForBeat(initialBeat);
  const poppyKiteStartX = 296;
  const poppyKiteStartY = 78;
  const heroKiteStartX = 226;
  const heroKiteStartY = 122;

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
    watchdogTimer: 0,
    fails: 0,
    hintTier: 0,
    camX: 0,

    // Ridge ground positions for Poppy & chapter-owned R. (walk onto ridge smoothly on Stage 1 launch!)
    px: initialBeat === 1 ? 74 : 112,
    py: RIDGE_GROUND_Y,
    pvx: 0,
    pvy: 0,
    pFacing: 1,
    pOnGround: true,
    pCrouch: false,
    pWalkPhase: 0,
    hx: initialBeat === 1 ? 114 : 150,
    hy: RIDGE_GROUND_Y,
    hvx: 0,
    hFacing: 1,
    hWalkPhase: 0,
    launchWalkTimer: initialBeat === 1 ? 1.35 : 0,

    // 3 silk line-knot shields so string rubs & crow clips deal tactile jolt damage before any stage reset!
    lineKnots: 3,
    maxKnots: 3,
    hurtTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    damagePopup: "",
    damagePopupTimer: 0,

    // Dialogue & top HUD fields matched accurately to resumed beat (never shows Stage 1 copy on Stage 4!)
    heroLine:
      initialBeat === 4
        ? "Air just dropped out, pull up quick!"
        : initialBeat === 3
          ? "Watch that crow, it keeps diving at the tails."
          : initialBeat === 2
            ? "Gusts keep pulling mine sideways. Skip any high ring that crosses our strings."
            : "First kites go up together, try not to cross strings.",
    heroLineTimer: 4.8,
    poppyLine: "",
    poppyLineTimer: 0,
    hudTitle:
      initialBeat === 4
        ? "KITE RIDGE - STAGE 4/4: SUNSET SKY-HEART"
        : initialBeat === 3
          ? `KITE RIDGE - STAGE 3/4: STORM CROW (${startRings}/16)`
          : initialBeat === 2
            ? `KITE RIDGE - STAGE 2/4: TANGLE LANES (${startRings}/11)`
            : "KITE RIDGE - STAGE 1/4: LAUNCH (0/5)",
    hudProgress: startRings / 16,
    signatureTriggered: false,

    // Kite physics, catenary tension & 5-ribbon tail chains
    animTime: 0,
    introTimer: initialBeat === 1 ? 3.8 : 1.2,
    ringsCaught: startRings,
    ringSpawnTimer: 0.45,
    ringSerial: 0,
    rings: [],

    poppyKiteX: poppyKiteStartX,
    poppyKiteY: poppyKiteStartY,
    poppyKiteVx: 0,
    poppyKiteVy: 0,
    poppyTail: makeTailHistory(poppyKiteStartX, poppyKiteStartY),

    heroKiteX: heroKiteStartX,
    heroKiteY: heroKiteStartY,
    heroPhase: 0.4,
    heroTail: makeTailHistory(heroKiteStartX, heroKiteStartY),

    // Stage 2 string-crossing puzzle state
    stringCrossed: false,
    stringCrossX: 0,
    stringCrossY: 0,
    stringCrossTimer: 0,
    resetTimer: 0,
    resetReason: "",

    // Stage 3 Storm-Crow duel state
    crowState: "idle", // idle | caw | swoop | recover
    crowTimer: 1.6,
    crowX: 444,
    crowY: 76,
    crowTargetY: 84,

    // Stage 4 Downdraft -> Sky-Heart Weave -> Grass Stargaze Afterglow
    finalePhase: initialBeat === 4 ? "downdraft" : "none", // none | downdraft | heart_weave | afterglow
    finaleTimer: 0,
    heartTrail: [],
    afterglowStep: 0,

    // 16-bit juice: hitstop, smear crescents, high-five & particles
    hitstopTimer: 0,
    tugSmearTimer: 0,
    highFiveTimer: 0,
    stageBanner: initialBeat === 1
      ? ""
      : `STAGE ${initialBeat}/4: KITE RIDGE`,
    stageBannerTimer: initialBeat === 1 ? 0 : 2.2,
    emoteActor: "hero",
    emoteIdx: -1,
    emoteTimer: 0,
    gustStrength: 0,
    sparks: [],
    compass: createIdleCompass(),
    _localStats: { memory: { fails: {}, hintsUsed: {}, beatsCleared: {}, festivalLights: [] } },
  };
}

function pushBurstParticles(state, centerX, centerY, count, paletteCols, speedScale = 1.0) {
  for (let idx = 0; idx < count; idx++) {
    const angle = (idx / Math.max(1, count)) * Math.PI * 2 + (idx % 3) * 0.17;
    const speed = (24 + (idx % 4) * 14) * speedScale;
    state.sparks.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 10,
      life: 0,
      maxLife: 0.55 + (idx % 3) * 0.16,
      color: paletteCols[idx % paletteCols.length],
      size: idx % 3 === 0 ? 3 : 2,
    });
  }
}

function computeSegmentIntersection(ax, ay, bx, by, cx, cy, dx, dy) {
  // Step 1: Exact 2D parametric segment intersection between Poppy's kite line AB and R.'s kite line CD.
  // Exact formula: denom = (bx - ax)*(dy - cy) - (by - ay)*(dx - cx)
  const rX = bx - ax;
  const rY = by - ay;
  const sX = dx - cx;
  const sY = dy - cy;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-5) return null;
  const diffX = cx - ax;
  const diffY = cy - ay;
  const paramT = (diffX * sY - diffY * sX) / denom;
  const paramU = (diffX * rY - diffY * rX) / denom;
  if (paramT > 0.08 && paramT < 0.96 && paramU > 0.08 && paramU < 0.96) {
    return {
      x: ax + paramT * rX,
      y: ay + paramT * rY,
    };
  }
  return null;
}

function buildKiteStringCurve(handX, handY, kiteX, kiteY, sagOffset, swayX, segments = 6) {
  // Single source of truth for BOTH rendering and collision: real wind-bowed quadratic silk kite string.
  const ctrlX = (handX + kiteX) * 0.5 + swayX;
  const ctrlY = (handY + kiteY) * 0.5 + sagOffset;
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    pts.push({
      x: inv * inv * handX + 2 * inv * t * ctrlX + t * t * kiteX,
      y: inv * inv * handY + 2 * inv * t * ctrlY + t * t * kiteY,
    });
  }
  return { ctrlX, ctrlY, pts };
}

function findCurvedStringIntersection(curveA, curveB) {
  for (let i = 0; i < curveA.length - 1; i++) {
    for (let j = 0; j < curveB.length - 1; j++) {
      const hit = computeSegmentIntersection(
        curveA[i].x, curveA[i].y, curveA[i + 1].x, curveA[i + 1].y,
        curveB[j].x, curveB[j].y, curveB[j + 1].x, curveB[j + 1].y
      );
      if (hit) return hit;
    }
  }
  return null;
}

function stepKiteTailChain(tailKnots, anchorX, anchorY, dt, windTime, flutterAmp = 3.2) {
  // Step 1: Update 5-knot trailing ribbon tail with exact expDamp and rigid max segment length (zero lag-stretch!).
  const segLen = 7.5;
  let leaderX = anchorX;
  let leaderY = anchorY;
  for (let knotIdx = 0; knotIdx < tailKnots.length; knotIdx++) {
    const knot = tailKnots[knotIdx];
    const droop = 2.4 + knotIdx * 1.4;
    const targetX = leaderX - segLen;
    const targetY = leaderY + droop + Math.sin(windTime * 6.4 - knotIdx * 1.1) * (flutterAmp + knotIdx * 0.35);
    knot.x = expDamp(knot.x, targetX, 22, dt);
    knot.y = expDamp(knot.y, targetY, 22, dt);
    // Hard physical ribbon constraint so knots can never drift behind or detach during fast climbs!
    const deltaX = knot.x - leaderX;
    const deltaY = knot.y - leaderY;
    const dist = Math.hypot(deltaX, deltaY);
    if (dist > segLen * 1.15 && dist > 0.001) {
      const clampedDist = segLen * 1.15;
      knot.x = leaderX + (deltaX / dist) * clampedDist;
      knot.y = leaderY + (deltaY / dist) * clampedDist;
    }
    leaderX = knot.x;
    leaderY = knot.y;
  }
}

function spawnWindRing(state) {
  // Step 1: Spawn true wind-rings in Poppy's clear upper/outer lane, plus Stage 2 decoy rings across R.'s line.
  state.ringSerial += 1;
  const isStage2 = state.beat === 2;
  const spawnDecoy = isStage2 && state.ringSerial % 3 === 0 && state.hintTier < 2;

  if (spawnDecoy) {
    // Decoy ring spawns below R.'s kite altitude so grabbing it pulls Poppy's line across R.'s string.
    const decoyY = Math.max(128, Math.min(152, Math.round(state.heroKiteY + 28)));
    state.rings.push({
      x: 492,
      y: decoyY,
      vx: -64,
      decoy: true,
      bobPhase: state.ringSerial * 1.3,
    });
    // Pair decoy with a safe high golden ring cleanly below the top HUD bar.
    state.rings.push({
      x: 548,
      y: Math.max(66, Math.min(88, Math.round(state.heroKiteY - 38))),
      vx: -64,
      decoy: false,
      bobPhase: state.ringSerial * 1.9,
    });
    return;
  }

  let ringY = 84;
  if (state.beat === 1) {
    const laneHeights = [74, 102, 68, 118, 86];
    ringY = laneHeights[state.ringSerial % laneHeights.length];
  } else if (state.beat === 2) {
    // Keep true rings safely in the open upper lane above R.'s cruise string and below the HUD bar.
    ringY = Math.max(66, Math.min(92, Math.round(state.heroKiteY - 38 + ((state.ringSerial % 2) * 10 - 5))));
  } else {
    const stage3Heights = [70, 122, 82, 134, 96];
    ringY = stage3Heights[state.ringSerial % stage3Heights.length];
  }

  state.rings.push({
    x: 494,
    y: ringY,
    vx: state.beat === 3 ? -72 : -64,
    decoy: false,
    bobPhase: state.ringSerial * 1.1,
  });
}

function triggerStageReset(state, reasonText, audio, helpers) {
  // Step 1: Under-1.5s stage-local checkpoint reset when all 3 silk line-knots snap (never drops to earlier stages!).
  const statsObj = helpers?.stats || state._localStats;
  recordMissionFail(statsObj, "kite");
  state.fails += 1;
  state.resetTimer = 1.05;
  state.resetReason = String(reasonText || "LINE SNAPPED - RE-LAUNCHING!").slice(0, 38);
  state.stringCrossTimer = 0;
  state.stringCrossed = false;
  state.rings = [];
  state.crowState = "idle";
  state.crowTimer = 1.8;
  state.ringsCaught = ringStartForBeat(state.beat);
  state.lineKnots = state.maxKnots || 3;
  state.shakeTimer = 0.36;
  state.hurtTimer = 0.65;
  state.emoteActor = "hero";
  state.emoteIdx = 5; // sweat_drop
  state.emoteTimer = 1.2;
  helpers?.buzz?.([32, 20, 42]);
  audio?.playCrumble?.();
  pushBurstParticles(state, state.poppyKiteX, state.poppyKiteY, 14, ["#f26b4a", "#fad672", "#fff4e2"], 1.15);
}

function triggerKiteLineJolt(state, shortMsg, audio, helpers) {
  // Step 1: Apply punchy camera shake, controller buzz, feather/spark burst & line recoil instead of hair-trigger stage restart!
  if (state.invulnTimer > 0) return;
  state.lineKnots = Math.max(0, (state.lineKnots ?? 3) - 1);
  state.shakeTimer = 0.36;
  state.hurtTimer = 0.64;
  state.invulnTimer = 1.15;
  state.hitstopTimer = 0.05;
  state.stringCrossTimer = 0;
  state.stringCrossed = false;
  // Bounce Poppy's kite upward/away from the hazard while keeping its top tip below the HUD bar.
  state.poppyKiteY = Math.max(62, state.poppyKiteY - 24);
  state.poppyKiteVy = -64;
  state.emoteActor = "both";
  state.emoteIdx = 5;
  state.emoteTimer = 0.95;
  helpers?.buzz?.([24, 16, 30]);
  audio?.playCrumble?.();
  pushBurstParticles(state, state.poppyKiteX, state.poppyKiteY, 14, ["#fad672", "#f26b4a", "#fff4e2"], 1.15);

  if (state.lineKnots <= 0) {
    triggerStageReset(state, `${shortMsg} - RE-LAUNCH STAGE!`, audio, helpers);
    return;
  }
  state.stageBannerTimer = 0;
  state.damagePopup = `${shortMsg} - ${state.lineKnots}/3 KNOTS`;
  state.damagePopupTimer = 1.45;
}

function advanceKiteBeat(state, nextBeat, audio, helpers) {
  const statsObj = helpers?.stats || state._localStats;
  state.beat = nextBeat;
  state.beatTimer = 0;
  state.stringCrossed = false;
  state.stringCrossTimer = 0;
  state.rings = [];
  recordBeatCleared(statsObj, "kite", nextBeat);

  // Mid-mission co-op high-five / cheer celebration!
  state.highFiveTimer = 0.62;
  state.hitstopTimer = 0.055;
  state.emoteActor = "both";
  state.emoteIdx = 0; // heart
  state.emoteTimer = 1.35;
  pushBurstParticles(state, (state.px + state.hx) * 0.5, state.py - 28, 14, ["#fad672", "#f8bcc8", "#fff4e2"], 1.0);
  audio?.playTaskUnlock?.();

  if (nextBeat === 2) {
    state.stageBanner = "STAGE 2/4: THERMAL CLIMB & TANGLE LANES";
    state.stageBannerTimer = 2.8;
    state.heroLine = "Gusts keep pulling mine sideways. Skip any high ring that crosses our strings.";
    state.heroLineTimer = 4.6;
  } else if (nextBeat === 3) {
    state.stageBanner = "STAGE 3/4: STORM-CROW RIDGE DUEL";
    state.stageBannerTimer = 2.8;
    state.crowState = "idle";
    state.crowTimer = 1.35;
    state.heroLine = "Watch that crow, it keeps diving at the tails.";
    state.heroLineTimer = 4.6;
  } else if (nextBeat === 4) {
    state.stageBanner = "STAGE 4/4: SUNSET SKY-HEART WEAVE";
    state.stageBannerTimer = 2.6;
    state.finalePhase = "downdraft";
    state.finaleTimer = 0;
    state.heroLine = "Air just dropped out, pull up quick!";
    state.heroLineTimer = 4.2;
    audio?.playGustBlast?.();
  }
}

export function interactKiteChapter(state, audio, helpers) {
  if (!state || state.exiting) return false;

  // Step 1: Allow polite skip of opening line after 2.0s or advancing grass stargaze afterglow.
  if (state.introTimer > 0 && state.animTime >= 1.5) {
    state.introTimer = 0;
    audio?.playBell?.(1);
    return true;
  }

  if (state.beat === 4) {
    if (state.finalePhase === "downdraft") {
      state.finalePhase = "heart_weave";
      state.finaleTimer = 0;
      state.tugSmearTimer = 0.24;
      audio?.playUpdraftWhoosh?.();
      return true;
    }
    if (state.finalePhase === "afterglow") {
      if (state.afterglowStep === 0) {
        state.afterglowStep = 1;
        state.poppyLine = "No tangled strings.";
        state.poppyLineTimer = 3.8;
        state.heroLine = "Check that stone post down the ridge, left note two there.";
        state.heroLineTimer = 4.4;
        state.emoteActor = "both";
        state.emoteIdx = 1;
        state.emoteTimer = 1.6;
        audio?.playNoteRing?.(4);
        return true;
      }
      if (state.finaleTimer >= 1.2) {
        state.won = true;
        state.exiting = true;
        audio?.playLantern?.(true);
        void helpers;
        return true;
      }
    }
    return false;
  }

  // Step 2: Active flight [E] quick two-handed line tug flare (wind-up -> smear crescent -> crisp lift!).
  if (state.resetTimer <= 0) {
    state.poppyKiteVy = Math.max(-135, state.poppyKiteVy - 68);
    state.tugSmearTimer = 0.22;
    audio?.playUpdraftWhoosh?.();
    pushBurstParticles(state, state.poppyKiteX - 6, state.poppyKiteY + 4, 6, ["#fff4e2", "#fad672"], 0.7);
    return true;
  }
  return false;
}

export function stepKiteChapter(state, dt, keys, audio, helpers) {
  if (!state || !state.active) return;

  // Step 1: Smooth doorway/curtain fade-in and breather/victory fade-out.
  if (state.exiting) {
    state.fade = Math.min(1, state.fade + dt / 0.45);
    if (state.fade >= 1) state.exitDone = true;
    state.animTime += dt;
    return;
  }
  state.fade = Math.max(0, state.fade - dt / 0.45);

  // Always-available [ESC] breather exit preserving earned beat progress!
  if ((keys?.has?.("Escape") || keys?.has?.("ShiftLeft") || keys?.has?.("ShiftRight")) && !state.won) {
    recordBeatCleared(helpers?.stats || state._localStats, "kite", state.beat);
    state.aborted = true;
    state.exiting = true;
    return;
  }

  // Contact hitstop freeze (Law 3 of 16-Bit Readability)
  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  state.animTime += dt;
  state.launchWalkTimer = Math.max(0, (state.launchWalkTimer || 0) - dt);
  state.introTimer = Math.max(0, state.introTimer - dt);
  if ((state.fade || 0) <= 0.18) {
    state.heroLineTimer = Math.max(0, state.heroLineTimer - dt);
    state.poppyLineTimer = Math.max(0, state.poppyLineTimer - dt);
  }
  state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);
  state.tugSmearTimer = Math.max(0, state.tugSmearTimer - dt);
  state.highFiveTimer = Math.max(0, state.highFiveTimer - dt);
  state.emoteTimer = Math.max(0, state.emoteTimer - dt);
  state.hurtTimer = Math.max(0, (state.hurtTimer || 0) - dt);
  state.invulnTimer = Math.max(0, (state.invulnTimer || 0) - dt);
  state.shakeTimer = Math.max(0, (state.shakeTimer || 0) - dt);
  state.damagePopupTimer = Math.max(0, (state.damagePopupTimer || 0) - dt);

  // Update floating burst particles
  for (let spIdx = state.sparks.length - 1; spIdx >= 0; spIdx--) {
    const spark = state.sparks[spIdx];
    spark.life += dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 42 * dt;
    if (spark.life >= spark.maxLife) state.sparks.splice(spIdx, 1);
  }

  // Step 2: 9-Second Physics & Bounds Anti-Softlock Watchdog!
  const poppyActor = { x: state.px, y: state.py, vx: state.pvx, vy: state.pvy, onGround: true };
  if (guardActorBounds(poppyActor, 108, RIDGE_GROUND_Y, 34, 210, 250)) {
    state.px = poppyActor.x;
    state.py = poppyActor.y;
  }
  if (!Number.isFinite(state.poppyKiteX) || !Number.isFinite(state.poppyKiteY)) {
    state.poppyKiteX = 296;
    state.poppyKiteY = 82;
    state.poppyKiteVx = 0;
    state.poppyKiteVy = 0;
  }
  if (state.resetTimer > 0) {
    state.watchdogTimer += dt;
    if (state.watchdogTimer > 9.0) {
      state.resetTimer = 0;
      state.watchdogTimer = 0;
    }
  } else {
    state.watchdogTimer = 0;
  }

  // Stage-local reset recovery breather (< 1.2s)
  if (state.resetTimer > 0) {
    state.resetTimer = Math.max(0, state.resetTimer - dt);
    state.poppyKiteX += (304 - state.poppyKiteX) * Math.min(1, dt * 6);
    state.poppyKiteY += (80 - state.poppyKiteY) * Math.min(1, dt * 6);
    stepKiteTailChain(state.poppyTail, state.poppyKiteX, state.poppyKiteY, dt, state.animTime, 3.0);
    stepKiteTailChain(state.heroTail, state.heroKiteX, state.heroKiteY, dt, state.animTime, 2.8);
    return;
  }

  // Step 3: Stage 4 Downdraft -> Twin-Kite Sky-Heart Weave -> Ridge Grass Stargaze Afterglow!
  if (state.beat === 4) {
    state.hudTitle = "KITE RIDGE - STAGE 4/4: SUNSET SKY-HEART";
    state.hudProgress = 1.0;
    state.finaleTimer += dt;

    if (state.finalePhase === "downdraft") {
      state.gustStrength = 1.0;
      // Dip both kites to y = 188 (10px above the y = 198 ridge grass!)
      const dipTargetY = RIDGE_GROUND_Y - 10;
      state.poppyKiteY += (dipTargetY - state.poppyKiteY) * Math.min(1, dt * 3.8);
      state.heroKiteY += (dipTargetY - 2 - state.heroKiteY) * Math.min(1, dt * 3.8);
      state.poppyKiteX += (278 - state.poppyKiteX) * Math.min(1, dt * 3.0);
      state.heroKiteX += (216 - state.heroKiteX) * Math.min(1, dt * 3.0);

      const pullUpPressed =
        keys?.has?.("Space") ||
        keys?.has?.("KeyW") ||
        keys?.has?.("ArrowUp") ||
        state.finaleTimer >= 3.4;
      if (pullUpPressed && state.finaleTimer >= 0.45) {
        state.finalePhase = "heart_weave";
        state.finaleTimer = 0;
        state.heartTrail = [];
        state.tugSmearTimer = 0.28;
        state.hitstopTimer = 0.055;
        state.poppyLine = "Catch that warm gust!";
        state.poppyLineTimer = 2.6;
        audio?.playUpdraftWhoosh?.();
        pushBurstParticles(state, state.poppyKiteX, state.poppyKiteY, 14, ["#fad672", "#f8bcc8", "#fff4e2"], 1.1);
      }
    } else if (state.finalePhase === "heart_weave") {
      state.gustStrength = 0.45;
      // Parametric twin-kite heart curve painting across the sunset sky (x center = 258, y center = 94)
      // Exact formula: x = cx +- 16*sin^3(t)*s, y = cy - (13*cos(t) - 5*cos(2t) - 2*cos(3t) - cos(4t))*s
      const weaveDuration = 3.1;
      const progress = Math.min(1, state.finaleTimer / weaveDuration);
      const theta = Math.PI * (1 - progress); // sweeps from bottom tip (pi) up around lobes to top cleft (0)!
      const heartScale = 2.2;
      const centerX = 264;
      const centerY = 104;
      const lobeX = 16 * Math.pow(Math.sin(theta), 3) * heartScale;
      const lobeY =
        (13 * Math.cos(theta) -
          5 * Math.cos(2 * theta) -
          2 * Math.cos(3 * theta) -
          Math.cos(4 * theta)) *
        (heartScale * 0.78);

      state.poppyKiteX = centerX + lobeX;
      state.poppyKiteY = centerY - lobeY;
      state.heroKiteX = centerX - lobeX;
      state.heroKiteY = centerY - lobeY;

      state.heartTrail.push({
        px: state.poppyKiteX,
        py: state.poppyKiteY,
        hx: state.heroKiteX,
        hy: state.heroKiteY,
        age: 0,
      });
      if (state.heartTrail.length > 160) state.heartTrail.shift();

      if (progress >= 0.72 && !state.signatureTriggered) {
        state.signatureTriggered = true;
        const statsObj = helpers?.stats || state._localStats;
        awardFestivalLight(statsObj, "kite");
        const effort = getEffortCelebrationLine(statsObj, "kite", "R.");
        state.heroLine = effort.line;
        state.heroLineTimer = 4.6;
        state.emoteActor = "both";
        state.emoteIdx = 1; // double_heart
        state.emoteTimer = 2.4;
        pushBurstParticles(state, centerX, centerY - 6, 24, ["#fad672", "#f8bcc8", "#fff4e2", "#f26b4a"], 1.25);
        helpers?.onSignature?.({
          id: "kite",
          caption: "Kites over Windmill Ridge",
          focusX: 240,
          focusY: 118,
          festivalLightId: "kite",
          hardEarned: effort.hardEarned,
        });
        helpers?.onWinKite?.();
      }

      if (state.finaleTimer >= weaveDuration + 0.55) {
        state.finalePhase = "afterglow";
        state.finaleTimer = 0;
        state.afterglowStep = 0;
        // Match coupleDuet row 3 col 6 orientation: R. sits LEFT, Poppy sits RIGHT so bubble tails point correctly!
        state.hx = 132;
        state.px = 158;
        state.heroLine = "Didn't even tangle once. Left the next note down by that stone post.";
        state.heroLineTimer = 5.4;
        state.poppyLine = "Good run on the ridge.";
        state.poppyLineTimer = 4.2;
      }
    } else if (state.finalePhase === "afterglow") {
      state.gustStrength = 0.25;
      // Both sit on the warm grass while kites sway gently inside the sky-heart!
      state.poppyKiteX = 286 + Math.sin(state.animTime * 1.4) * 7;
      state.poppyKiteY = 76 + Math.cos(state.animTime * 1.7) * 5;
      state.heroKiteX = 242 - Math.sin(state.animTime * 1.4) * 7;
      state.heroKiteY = 80 + Math.sin(state.animTime * 1.6) * 5;

      if (
        state.finaleTimer >= 2.2 &&
        (keys?.has?.("Space") || keys?.has?.("Enter") || keys?.has?.("KeyE"))
      ) {
        state.won = true;
        state.exiting = true;
      } else if (state.finaleTimer >= 9.5) {
        state.won = true;
        state.exiting = true;
      }
    }

    stepKiteTailChain(state.poppyTail, state.poppyKiteX, state.poppyKiteY, dt, state.animTime, 3.6);
    stepKiteTailChain(state.heroTail, state.heroKiteX, state.heroKiteY, dt, state.animTime + 0.9, 3.4);
    return;
  }

  // Step 4: Active Stages 1..3 Controls, Physics & L1-L5 Guidance Ladder!
  state.beatTimer += dt;
  const statsObj = helpers?.stats || state._localStats;
  const guidance = evaluateGuidanceLadder(statsObj, "kite", state.beatTimer, state.hintTier);
  if (guidance.upgraded) {
    state.hintTier = guidance.tier;
    state.heroLine = guidance.message;
    state.heroLineTimer = 5.0;
    state.emoteActor = "hero";
    state.emoteIdx = guidance.tier === 3 ? 6 : 3;
    state.emoteTimer = 1.8;
    audio?.playBell?.(guidance.tier);
  }
  if (guidance.shouldStorySave) {
    // L5 Heroic Story Save: warm thermal lifts both kites clear and advances ONLY the stuck beat!
    pushBurstParticles(state, state.poppyKiteX, state.poppyKiteY, 18, ["#fad672", "#fff4e2", "#f8bcc8"], 1.15);
    audio?.playUpdraftWhoosh?.();
    const nextBeat = Math.min(4, state.beat + 1);
    state.ringsCaught = ringStartForBeat(nextBeat);
    advanceKiteBeat(state, nextBeat, audio, helpers);
    return;
  }

  const climbHeld = keys?.has?.("KeyW") || keys?.has?.("ArrowUp") || keys?.has?.("Space");
  const diveHeld = keys?.has?.("KeyS") || keys?.has?.("ArrowDown");
  const reelInHeld = keys?.has?.("KeyA") || keys?.has?.("ArrowLeft");
  const letOutHeld = keys?.has?.("KeyD") || keys?.has?.("ArrowRight");
  const hasAnyInput = Boolean(climbHeld || diveHeld || reelInHeld || letOutHeld);

  // L2 Idle Compass nudge if she watches without steering for 12s
  const compassTick = stepIdleCompass(state.compass, dt, state.poppyKiteY, state.introTimer > 0, hasAnyInput);
  if (compassTick.shouldNudge && state.heroLineTimer <= 0.2) {
    state.heroLine =
      state.beat === 3
        ? "Climb or dip right after the crow caws!"
        : "Keep your crimson kite steady in the wind and trim your line!";
    state.heroLineTimer = 4.2;
  }

  // Subtle grounded footwork with velocity-proportional walkPhase (plus Stage 1 ridge walk-in launch!).
  const prevPx = state.px;
  const prevHx = state.hx;
  if (state.launchWalkTimer > 0) {
    state.px = Math.min(112, state.px + 38 * dt);
    state.hx = Math.min(150, state.hx + 38 * dt);
  } else if (reelInHeld && !letOutHeld) {
    // Keep Poppy safely clear of the left frame edge; holding A reels the kite, never aborts the stage!
    state.px = Math.max(68, state.px - 18 * dt);
  } else if (letOutHeld && !reelInHeld) {
    state.px = Math.min(130, state.px + 18 * dt);
  } else {
    state.px = expDamp(state.px, 112, 2.2, dt);
  }
  state.pvx = dt > 0 ? (state.px - prevPx) / dt : 0;
  state.hvx = dt > 0 ? (state.hx - prevHx) / dt : 0;
  if (Math.abs(state.pvx) > 3) {
    state.pWalkPhase = (state.pWalkPhase || 0) + (Math.abs(state.pvx) / 14.0) * dt;
  }
  if (Math.abs(state.hvx) > 3) {
    state.hWalkPhase = (state.hWalkPhase || 0) + (Math.abs(state.hvx) / 14.0) * dt;
  }

  // Poppy crimson diamond kite: snappy steering + crisp braking on key release (zero laggy overshoot!).
  const verticalInput = (diveHeld ? 1 : 0) - (climbHeld ? 1 : 0);
  const horizontalInput = (letOutHeld ? 1 : 0) - (reelInHeld ? 1 : 0);
  const naturalBreezeBob = Math.sin(state.animTime * 2.4) * 5;
  const targetVy = verticalInput * 124 + (verticalInput === 0 ? naturalBreezeBob : 0);
  const targetVx = horizontalInput * 108;

  // Higher damping rate when releasing keys so the kite stops immediately where you aimed it!
  const dampY = verticalInput === 0 ? 20.0 : 15.5;
  const dampX = horizontalInput === 0 ? 20.0 : 15.0;
  state.poppyKiteVy = expDamp(state.poppyKiteVy, targetVy, dampY, dt);
  state.poppyKiteVx = expDamp(state.poppyKiteVx, targetVx, dampX, dt);
  if (verticalInput === 0 && Math.abs(state.poppyKiteVy) < 1.5) state.poppyKiteVy = 0;
  if (horizontalInput === 0 && Math.abs(state.poppyKiteVx) < 1.5) state.poppyKiteVx = 0;

  let nextKiteX = Math.max(208, Math.min(404, state.poppyKiteX + state.poppyKiteVx * dt));
  let nextKiteY = Math.max(62, Math.min(154, state.poppyKiteY + state.poppyKiteVy * dt));
  // Soft physical line-length clamp anchored to Poppy's hand so kite never outruns its tether.
  const lineOriginX = state.px + 7;
  const lineOriginY = state.py - 22;
  const lineDx = nextKiteX - lineOriginX;
  const lineDy = nextKiteY - lineOriginY;
  const lineDist = Math.hypot(lineDx, lineDy);
  const maxLineLen = 315;
  if (lineDist > maxLineLen && lineDist > 0.001) {
    nextKiteX = lineOriginX + (lineDx / lineDist) * maxLineLen;
    nextKiteY = lineOriginY + (lineDy / lineDist) * maxLineLen;
  }
  state.poppyKiteX = nextKiteX;
  state.poppyKiteY = nextKiteY;
  state.pCrouch = climbHeld && state.gustStrength > 0.35;

  // R.'s teal swallow kite cruises calmly on a lower lane with frame-rate-independent smoothing.
  state.heroPhase += dt * (state.beat >= 2 ? (Math.PI * 2) / 5.2 : (Math.PI * 2) / 5.8);
  const assistShortLine = guidance.shouldAssist;
  const targetHeroKiteX = assistShortLine
    ? 192 + Math.cos(state.heroPhase * 0.7) * 10
    : (state.beat >= 2 ? 228 + Math.cos(state.heroPhase * 0.75) * 18 : 216 + Math.cos(state.heroPhase * 0.6) * 14);
  const waveAmpY = assistShortLine ? 10 : (state.beat >= 2 ? 16 : 12);
  const targetHeroKiteY = (assistShortLine ? 128 : 120) + Math.sin(state.heroPhase) * waveAmpY;
  state.heroKiteX = expDamp(state.heroKiteX, targetHeroKiteX, 6.5, dt);
  state.heroKiteY = expDamp(state.heroKiteY, targetHeroKiteY, 6.5, dt);

  state.gustStrength = state.beat >= 2 ? 0.35 + 0.25 * Math.abs(Math.sin(state.heroPhase)) : 0.18;

  // Step 5: Check curved catenary string-crossing tangle puzzle (matches rendered Bezier curves!).
  const poppyHandX = state.px + 7;
  const poppyHandY = state.py - 22;
  const heroHandX = state.hx + 7;
  const heroHandY = state.hy - 22;
  const breezeBreathe = Math.sin(state.animTime * 3.1) * 3.0;
  const pullingHard = Math.hypot(state.poppyKiteVx || 0, state.poppyKiteVy || 0) > 26 || state.tugSmearTimer > 0;
  const poppySag = (pullingHard ? 8 : 18) + breezeBreathe * 0.6;
  const heroSag = 20 - breezeBreathe * 0.5;
  const poppyCurve = buildKiteStringCurve(poppyHandX, poppyHandY, state.poppyKiteX, state.poppyKiteY + 5, poppySag, -8, 6);
  const heroCurve = buildKiteStringCurve(heroHandX, heroHandY, state.heroKiteX, state.heroKiteY + 5, heroSag, 6, 6);
  const crossHit =
    state.beat >= 2 && state.beatTimer >= 0.95
      ? findCurvedStringIntersection(poppyCurve.pts, heroCurve.pts)
      : null;

  if (crossHit) {
    state.stringCrossed = true;
    state.stringCrossX = crossHit.x;
    state.stringCrossY = crossHit.y;
    state.stringCrossTimer += dt;
    if (Math.random() < dt * 18) {
      pushBurstParticles(state, crossHit.x, crossHit.y, 2, ["#fad672", "#f26b4a"], 0.55);
    }
    if (state.stringCrossTimer === dt || (state.stringCrossTimer > 0.18 && state.stringCrossTimer < 0.24)) {
      audio?.playGustWarn?.();
    }
    const tangleThreshold = assistShortLine ? 1.35 : 1.15;
    if (state.stringCrossTimer > tangleThreshold) {
      triggerKiteLineJolt(state, "STRING BURN! KEEP CLEAR", audio, helpers);
    }
  } else {
    state.stringCrossed = false;
    state.stringCrossTimer = Math.max(0, state.stringCrossTimer - dt * 1.6);
  }

  // Step 6: Spawn & step golden wind-rings across the ridge sky!
  state.ringSpawnTimer -= dt;
  if (state.ringSpawnTimer <= 0 && state.introTimer <= 1.2) {
    spawnWindRing(state);
    state.ringSpawnTimer = state.beat === 1 ? 1.55 : state.beat === 2 ? 1.65 : 1.5;
  }

  const pickupRadius = assistShortLine ? 23 : 18;
  for (let rIdx = state.rings.length - 1; rIdx >= 0; rIdx--) {
    const ring = state.rings[rIdx];
    ring.x += ring.vx * dt;
    const ringCurrentY = ring.y + Math.sin(state.animTime * 3.2 + ring.bobPhase) * 3.5;
    const dist = Math.hypot(state.poppyKiteX - ring.x, state.poppyKiteY - ringCurrentY);
    if (dist <= pickupRadius) {
      state.rings.splice(rIdx, 1);
      state.ringsCaught += 1;
      state.hitstopTimer = 0.045;
      audio?.playNoteRing?.(state.ringsCaught % 6);
      pushBurstParticles(
        state,
        ring.x,
        ringCurrentY,
        10,
        ring.decoy ? ["#e59638", "#fad672"] : ["#fad672", "#fff4e2", "#f8bcc8"],
        0.95
      );

      // Check stage clear thresholds (5, 11, 16)!
      if (state.beat === 1 && state.ringsCaught >= STAGE_RING_GOALS[1]) {
        advanceKiteBeat(state, 2, audio, helpers);
        return;
      }
      if (state.beat === 2 && state.ringsCaught >= STAGE_RING_GOALS[2]) {
        advanceKiteBeat(state, 3, audio, helpers);
        return;
      }
      if (state.beat === 3 && state.ringsCaught >= STAGE_RING_GOALS[3]) {
        advanceKiteBeat(state, 4, audio, helpers);
        return;
      }
      continue;
    }
    if (ring.x < 120) {
      state.rings.splice(rIdx, 1);
    }
  }

  // Step 7: Stage 3 Storm-Crow Duel (0.8s "CAW!" telegraph + playBirdFlush() -> horizontal altitude swoop!)
  if (state.beat === 3) {
    state.crowTimer -= dt;
    if (state.crowState === "idle") {
      state.crowX = 442 + Math.cos(state.animTime * 3.0) * 10;
      state.crowY = expDamp(state.crowY, state.poppyKiteY, 3.2, dt);
      if (state.crowTimer <= 0) {
        state.crowState = "caw";
        state.crowTimer = 0.82; // 0.8s L1 telegraph!
        state.crowTargetY = Math.max(64, Math.min(144, Math.round(state.poppyKiteY)));
        state.crowY = state.crowTargetY;
        audio?.playBirdFlush?.();
      }
    } else if (state.crowState === "caw") {
      state.crowX = 438;
      state.crowY = state.crowTargetY;
      if (state.crowTimer <= 0) {
        state.crowState = "swoop";
        state.crowTimer = 1.45;
      }
    } else if (state.crowState === "swoop") {
      const swoopSpeed = assistShortLine ? 215 : 285;
      state.crowX -= swoopSpeed * dt;
      state.crowY = state.crowTargetY;
      const crowDist = Math.hypot(state.poppyKiteX - state.crowX, state.poppyKiteY - state.crowY);
      if (crowDist < 16) {
        state.crowState = "recover";
        state.crowTimer = 0.85;
        triggerKiteLineJolt(state, "CROW SNAG! DUCK ON CAW", audio, helpers);
      }
      if (state.crowX < 118 || state.crowTimer <= 0) {
        state.crowState = "recover";
        state.crowTimer = 0.9;
      }
    } else if (state.crowState === "recover") {
      state.crowX = 456 - (0.9 - Math.max(0, state.crowTimer)) * 14;
      state.crowY = 58;
      if (state.crowTimer <= 0) {
        state.crowState = "idle";
        state.crowTimer = 1.9;
      }
    }
  }

  // Update HUD strings & tail physics
  const stageTitles = [
    "",
    `KITE RIDGE - STAGE 1/4: LAUNCH (${state.ringsCaught}/5)`,
    `KITE RIDGE - STAGE 2/4: TANGLE LANES (${state.ringsCaught}/11)`,
    `KITE RIDGE - STAGE 3/4: STORM CROW (${state.ringsCaught}/16)`,
  ];
  state.hudTitle = stageTitles[state.beat] || KITE_GATE.title;
  state.hudProgress = Math.min(1, state.ringsCaught / 16);

  stepKiteTailChain(state.poppyTail, state.poppyKiteX, state.poppyKiteY, dt, state.animTime, 3.4 + state.gustStrength * 2.0);
  stepKiteTailChain(state.heroTail, state.heroKiteX, state.heroKiteY, dt, state.animTime + 1.2, 3.0 + state.gustStrength * 1.6);
  clampChapterActor(state, "px", "py", "pvx", "pvy", { minX: 48, maxX: 160, minY: RIDGE_GROUND_Y - 110, maxY: RIDGE_GROUND_Y + 4 }, 112, RIDGE_GROUND_Y);
  clampChapterActor(state, "poppyKiteX", "poppyKiteY", "poppyKiteVx", "poppyKiteVy", { minX: 44, maxX: 444, minY: 24, maxY: RIDGE_GROUND_Y - 16 }, 296, 78);
  clampChapterActor(state, "heroKiteX", "heroKiteY", "heroKiteVx", "heroKiteVy", { minX: 44, maxX: 444, minY: 24, maxY: RIDGE_GROUND_Y - 16 }, 226, 122);
}

function drawDiamondKite(ctx, kiteX, kiteY, tailKnots, isPoppy, imgs, time, smearTimer = 0) {
  // Step 1: Draw 5-ribbon fluttering tail first so kite body layers cleanly on top!
  const ribbonPalette = isPoppy
    ? ["#d83e3b", "#fad672", "#f8bcc8", "#fff4e2", "#f26b4a"]
    : ["#58a0c4", "#c9ebf2", "#fad672", "#b6d86c", "#fff4e2"];

  ctx.save();
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(kiteX), Math.round(kiteY + 7));
  for (const knot of tailKnots) {
    ctx.lineTo(Math.round(knot.x), Math.round(knot.y));
  }
  ctx.stroke();

  for (let knotIdx = 0; knotIdx < tailKnots.length; knotIdx++) {
    const knot = tailKnots[knotIdx];
    const kx = Math.round(knot.x);
    const ky = Math.round(knot.y);
    const wing = Math.round(Math.sin(time * 10 + knotIdx * 1.4));
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(kx - 3, ky - 2, 7, 5);
    ctx.fillStyle = ribbonPalette[knotIdx % ribbonPalette.length];
    ctx.fillRect(kx - 2, ky - 1 + wing, 2, 3);
    ctx.fillRect(kx + 1, ky - 1 - wing, 2, 3);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(kx, ky, 1, 1);
  }

  // Optional 16-bit smear crescent when tugging line upward (Law 2 of 16-Bit Readability)
  if (smearTimer > 0) {
    ctx.strokeStyle = "#fff4e2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(Math.round(kiteX), Math.round(kiteY + 4), 13, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  // Step 2: Use festivalActors Row 2 col 0..1 (crimson) / col 2..3 (teal) if loaded, else crisp pixel diamond/swallow kite!
  const drawX = Math.round(kiteX);
  const drawY = Math.round(kiteY);
  const tilt = Math.sin(time * 3.8 + (isPoppy ? 0 : 1.4)) * 0.12;
  ctx.translate(drawX, drawY);
  ctx.rotate(tilt);

  if (imgs?.festivalActors) {
    const flexFrame = Math.floor(time * 5) % 2;
    const srcCol = (isPoppy ? 0 : 2) + flexFrame;
    ctx.drawImage(imgs.festivalActors, srcCol * 48, 2 * 48, 48, 48, -24, -24, 48, 48);
  } else {
    // Crisp 16-bit outlined bamboo-and-paper kite fallback (20x22 silhouette)
    ctx.fillStyle = "#1b1224";
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(10, -1);
    ctx.lineTo(0, 11);
    ctx.lineTo(-10, -1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isPoppy ? "#d83e3b" : "#316794";
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(8, -1);
    ctx.lineTo(0, 9);
    ctx.lineTo(-8, -1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isPoppy ? "#f26b4a" : "#58a0c4";
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(8, -1);
    ctx.lineTo(0, -1);
    ctx.closePath();
    ctx.fill();

    // Bamboo cross-spar & emblem
    ctx.fillStyle = "#fce4bc";
    ctx.fillRect(-7, -1, 15, 1);
    ctx.fillRect(0, -8, 1, 17);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(-2, -3, 5, 4);
  }
  ctx.restore();
}

export function drawKiteChapter(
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

  // Step 1: Composite ORIGINAL sky_sunset.png, clouds, horizon, midHills & real spinning Windmill!
  if (imgs?.skySunset) {
    ctx.drawImage(imgs.skySunset, 0, 0, virtualW, virtualH);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, virtualH);
    skyGrad.addColorStop(0.0, "#2e3f78");
    skyGrad.addColorStop(0.54, "#cc7892");
    skyGrad.addColorStop(1.0, "#fce4bc");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
  if (imgs?.clouds) {
    const cloudOff = -(((Math.round(time * 4) % imgs.clouds.width) + imgs.clouds.width) % imgs.clouds.width);
    for (let cx = cloudOff; cx < virtualW + imgs.clouds.width; cx += imgs.clouds.width) {
      ctx.drawImage(imgs.clouds, cx, 0, imgs.clouds.width, virtualH);
    }
  }

  const shakeAmp = state.shakeTimer > 0 ? Math.max(1.5, (state.shakeTimer / 0.36) * 3.8) : 0;
  const shakeX = shakeAmp > 0 ? Math.round(Math.sin(time * 56) * shakeAmp) : 0;
  const shakeY = shakeAmp > 0 ? Math.round(Math.cos(time * 48) * shakeAmp) : 0;

  ctx.save();
  ctx.translate(sceneOffsetX + shakeX, shakeY);

  if (imgs?.horizon) ctx.drawImage(imgs.horizon, 0, 0, 480, 270);
  if (imgs?.midHills) ctx.drawImage(imgs.midHills, 0, 0, 480, 270);

  // Real painted windmill.png & spinning 8-frame windmill_blades_8.png inset clear of the left frame edge!
  if (imgs?.windmill) {
    ctx.drawImage(imgs.windmill, 32, RIDGE_GROUND_Y - 102);
    if (imgs?.windmillBlades8) {
      const bf = Math.floor(time * 5.2) % 8;
      ctx.drawImage(imgs.windmillBlades8, bf * 88, 0, 88, 88, 24, RIDGE_GROUND_Y - 116, 88, 88);
    }
  } else {
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(71, 126, 10, 28);
  }
  if (imgs?.sakura) {
    ctx.drawImage(imgs.sakura, 390, RIDGE_GROUND_Y - 108);
  }

  // Step 2: Glowing Sky-Heart Ribbon Trail (Stage 4 Signature Moment & Afterglow!)
  if (state.heartTrail.length > 1) {
    ctx.save();
    for (const [keyX, keyY, strokeCol, widthPx] of [
      ["px", "py", "#f8bcc8", 3],
      ["px", "py", "#fad672", 1.4],
      ["hx", "hy", "#f8bcc8", 3],
      ["hx", "hy", "#fff4e2", 1.4],
    ]) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = widthPx;
      ctx.beginPath();
      for (let ptIdx = 0; ptIdx < state.heartTrail.length; ptIdx++) {
        const pt = state.heartTrail[ptIdx];
        if (ptIdx === 0) ctx.moveTo(pt[keyX], pt[keyY]);
        else ctx.lineTo(pt[keyX], pt[keyY]);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Step 3: Ridge turf using REAL tiles_world.png Row 0 + ground_strata.png + cedar rail fence + wind-bent grass!
  for (let rx = -48; rx < 528; rx += 16) {
    const tx = Math.floor(rx / 16);
    const col = 1 + (Math.abs(tx * 7) % 6);
    if (imgs?.tiles) {
      ctx.drawImage(imgs.tiles, col * 16, 0, 16, 16, rx, RIDGE_GROUND_Y, 16, 16);
    } else {
      ctx.fillStyle = "#46884b";
      ctx.fillRect(rx, RIDGE_GROUND_Y, 16, 16);
    }
    if (imgs?.groundStrata) {
      const subX = (((tx % 16) + 16) % 16) * 16;
      ctx.drawImage(imgs.groundStrata, subX, 0, 16, 64, rx, RIDGE_GROUND_Y + 16, 16, 64);
    } else {
      ctx.fillStyle = "#1d4338";
      ctx.fillRect(rx, RIDGE_GROUND_Y + 16, 16, 64);
    }
  }
  // Cozy cedar ridge rail fence behind characters
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-24, RIDGE_GROUND_Y - 12, 528, 3);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(-24, RIDGE_GROUND_Y - 11, 528, 2);
  for (let postX = 8; postX < 480; postX += 54) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(postX - 1, RIDGE_GROUND_Y - 16, 5, 16);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(postX, RIDGE_GROUND_Y - 15, 3, 15);
  }

  const grassBend = Math.round((1.5 + state.gustStrength * 4.5) * Math.sin(time * 5.2) + state.gustStrength * 3);
  for (let gx = 12; gx < 468; gx += 16) {
    ctx.fillStyle = gx % 32 === 0 ? "#b6d86c" : "#78b853";
    ctx.fillRect(gx, RIDGE_GROUND_Y - 3, 2, 3);
    ctx.fillRect(gx + grassBend, RIDGE_GROUND_Y - 6, 2, 3);
    if (gx % 48 === 0) {
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(gx + 5, RIDGE_GROUND_Y - 4, 3, 3);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(gx + 6, RIDGE_GROUND_Y - 3, 1, 1);
    }
  }

  // Real stone lantern cairn nod at east ridge (x = 426)
  if (imgs?.lantern) {
    ctx.drawImage(imgs.lantern, 402, RIDGE_GROUND_Y - 43);
  }

  // Step 4: Golden Wind-Rings (and Amber-Copper Decoy Rings in Stage 2!)
  for (const ring of state.rings) {
    const rx = Math.round(ring.x);
    const ry = Math.round(ring.y + Math.sin(time * 3.2 + ring.bobPhase) * 3.5);
    ctx.save();
    ctx.strokeStyle = "#1b1224";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 7, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring.decoy ? "#f26b4a" : "#fad672";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 7, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = ring.decoy ? "rgba(242, 107, 74, 0.22)" : "rgba(250, 214, 114, 0.24)";
    ctx.beginPath();
    ctx.ellipse(rx, ry, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (ring.decoy && drawPixelText) {
      drawPixelText(ctx, rx - 8, ry - 18, "CROSS", "#f26b4a", "#1b1224");
    }
    ctx.restore();
  }

  // Step 5: Taut Curved Catenary Kite Strings + Friction Rub Warning Sparks!
  const sittingAfterglow = state.beat === 4 && state.finalePhase === "afterglow";
  const poppyHandX = Math.round(state.px + (sittingAfterglow ? 10 : 7));
  const poppyHandY = Math.round(state.py - (sittingAfterglow ? 12 : 22));
  const heroHandX = Math.round(state.hx + (sittingAfterglow ? 10 : 7));
  const heroHandY = Math.round(state.hy - (sittingAfterglow ? 12 : 22));

  // Graceful wind-bowed catenary silk strings (same exact curve parameters & clock as collision sampling!).
  const drawBreeze = Math.sin(state.animTime * 3.1) * 3.0;
  const drawPulling = Math.hypot(state.poppyKiteVx || 0, state.poppyKiteVy || 0) > 26 || state.tugSmearTimer > 0;
  const heroCurve = buildKiteStringCurve(heroHandX, heroHandY, state.heroKiteX, state.heroKiteY + 5, 20 - drawBreeze * 0.5, 6, 6);
  const poppySag = (drawPulling ? 8 : 18) + drawBreeze * 0.6;
  const poppyCurve = buildKiteStringCurve(poppyHandX, poppyHandY, state.poppyKiteX, state.poppyKiteY + 5, poppySag, -8, 6);

  const showStringCross = Boolean(state.beat >= 2 && state.beat < 4 && state.stringCrossed);

  ctx.strokeStyle = showStringCross ? "#f26b4a" : "#c9ebf2";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(heroHandX, heroHandY);
  ctx.quadraticCurveTo(heroCurve.ctrlX, heroCurve.ctrlY, state.heroKiteX, state.heroKiteY + 5);
  ctx.stroke();

  ctx.strokeStyle = showStringCross ? "#fad672" : "rgba(255, 244, 226, 0.86)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(poppyHandX, poppyHandY);
  ctx.quadraticCurveTo(poppyCurve.ctrlX, poppyCurve.ctrlY, state.poppyKiteX, state.poppyKiteY + 5);
  ctx.stroke();

  if (showStringCross) {
    const cx = Math.round(state.stringCrossX);
    const cy = Math.round(state.stringCrossY);
    const pulseR = 6 + Math.sin(time * 24) * 2.5;
    ctx.fillStyle = "rgba(242, 107, 74, 0.45)";
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    if (drawPixelText) {
      drawPixelText(ctx, cx - 26, cy - 16, "STRING RUB!", "#fad672", "#1b1224");
    }
  }

  // Step 6: Draw Both Kites + 5-Ribbon Tails!
  drawDiamondKite(ctx, state.heroKiteX, state.heroKiteY, state.heroTail, false, imgs, time, 0);
  drawDiamondKite(ctx, state.poppyKiteX, state.poppyKiteY, state.poppyTail, true, imgs, time, state.tugSmearTimer);

  // Step 7: Stage 3 Storm-Crow (0.8s "CAW!" telegraph + dashed lane cue + horizontal swoop!)
  if (state.beat === 3 && state.crowState !== "idle") {
    const cx = Math.round(state.crowX);
    const cy = Math.round(state.crowY);
    if (state.crowState === "caw") {
      // L1 altitude lane telegraph before swoop
      ctx.save();
      ctx.strokeStyle = "rgba(250, 214, 114, 0.55)";
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(148, cy);
      ctx.lineTo(432, cy);
      ctx.stroke();
      ctx.restore();
      if (drawPixelText) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(cx - 18, cy - 22, 24, 10);
        ctx.strokeStyle = "#fad672";
        ctx.strokeRect(cx - 17.5, cy - 21.5, 23, 9);
        drawPixelText(ctx, cx - 14, cy - 19, "CAW!", "#fad672", "#1b1224");
      }
      drawOutlinedEmote15x(ctx, imgs?.emotes, 3, cx + 8, cy - 34);
    }

    ctx.save();
    ctx.translate(cx, cy);
    if (state.crowState === "swoop") {
      // Crisp wind-smear lines trailing behind the left-diving crow (on its right/+X tail side)!
      ctx.strokeStyle = "#fff4e2";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(10, -5);
      ctx.lineTo(26, -2);
      ctx.moveTo(12, 4);
      ctx.lineTo(28, 2);
      ctx.stroke();
    }
    if (imgs?.festivalActors) {
      // Flip horizontally because festivalActors crow (Row 1 col 4..7) is drawn facing +X right, while it flies -X left!
      ctx.scale(-1, 1);
      const crowCol =
        state.crowState === "caw" ? 6 : state.crowState === "swoop" ? 7 : 4 + (Math.floor(time * 8) % 2);
      ctx.drawImage(imgs.festivalActors, crowCol * 48, 1 * 48, 48, 48, -24, -24, 48, 48);
    } else {
      const flap = Math.round(Math.sin(time * 16) * 4);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-9, -4, 18, 8);
      ctx.fillRect(-4, -8 - flap, 9, 6);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(-13, -2, 5, 3);
    }
    ctx.restore();
  }

  // Step 8: Draw Poppy & R. on the Sunset Ridge (Backlight Rims + CoupleDuet / InteractExt Poses!)
  const lightCount = (helpersLightCount(state) || 0);
  drawActorBacklightRim(ctx, Math.round(state.px), state.py, 0.85);
  drawActorBacklightRim(ctx, Math.round(state.hx), state.hy, 0.85);

  if (sittingAfterglow && imgs?.coupleDuet) {
    // CoupleDuet Row 3 col 6: lying/sitting back on ridge grass together watching their kites!
    const midCoupleX = Math.round((state.px + state.hx) * 0.5);
    ctx.drawImage(imgs.coupleDuet, 6 * 64, 3 * 56, 64, 56, midCoupleX - 32, state.py - 50, 64, 56);
  } else {
    const isHurt = state.hurtTimer > 0;
    const blinkAlpha = state.invulnTimer > 0 && Math.floor(time * 12) % 2 === 0 ? 0.74 : 1.0;
    // Draw R.
    ctx.save();
    ctx.translate(Math.round(state.hx), state.hy);
    ctx.globalAlpha = blinkAlpha;
    if (state.highFiveTimer > 0 && imgs?.interactExt) {
      ctx.scale(-1, 1);
      ctx.drawImage(imgs.interactExt, 9 * 48, 3 * 48, 48, 48, -24, -42, 48, 48);
    } else if (isHurt && imgs?.companionAction) {
      ctx.drawImage(imgs.companionAction, 11 * 48, 0, 48, 48, -24, -42, 48, 48);
    } else if (imgs?.companion) {
      const heroWalking = Math.abs(state.hvx || 0) > 5;
      const heroCol = sittingAfterglow
        ? 4
        : isHurt || showStringCross
          ? 6
          : heroWalking
            ? 1 + (Math.floor(state.hWalkPhase || 0) % 2)
            : 0;
      ctx.drawImage(imgs.companion, heroCol * 48, 0, 48, 48, -24, -42, 48, 48);
    }
    ctx.restore();

    // Draw Poppy
    const poppySheet = styledPoppyImg || imgs?.poppy;
    ctx.save();
    ctx.translate(Math.round(state.px), state.py);
    ctx.globalAlpha = blinkAlpha;
    if (state.pvx < -5) ctx.scale(-1, 1);
    if (state.highFiveTimer > 0 && imgs?.interactExt) {
      ctx.drawImage(imgs.interactExt, 9 * 48, 2 * 48, 48, 48, -24, -42, 48, 48);
    } else if (isHurt && poppySheet) {
      ctx.drawImage(poppySheet, 4 * 48, 5 * 48, 48, 48, -24, -42, 48, 48);
    } else if (!sittingAfterglow && (state.pCrouch || state.tugSmearTimer > 0) && imgs?.interactExt) {
      const tugCol = 5 + (Math.floor(time * 6) % 2);
      ctx.drawImage(imgs.interactExt, tugCol * 48, 2 * 48, 48, 48, -24, -42, 48, 48);
    } else if (poppySheet) {
      const poppyWalking = Math.abs(state.pvx || 0) > 5;
      const poppyRow = sittingAfterglow ? 6 : poppyWalking ? 1 : 0;
      const poppyCol = sittingAfterglow
        ? 4
        : poppyWalking
          ? Math.floor(state.pWalkPhase || 0) % 6
          : Math.floor(time * 2) % 3;
      ctx.drawImage(poppySheet, poppyCol * 48, poppyRow * 48, 48, 48, -24, -42, 48, 48);
    }
    drawFestivalBackLantern(ctx, lightCount, sittingAfterglow, time);
    ctx.restore();
  }

  // Co-op High-Five Starburst between palms!
  if (state.highFiveTimer > 0) {
    const clapX = Math.round((state.px + state.hx) * 0.5);
    const clapY = state.py - 30;
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(clapX - 7, clapY - 1, 14, 2);
    ctx.fillRect(clapX - 1, clapY - 7, 2, 14);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(clapX - 3, clapY - 3, 6, 6);
  }

  // Bold 1.5x Outlined Reaction Emotes (Law 7)
  if (state.emoteTimer > 0 && state.emoteIdx >= 0) {
    if (state.emoteActor === "both" || state.emoteActor === "poppy") {
      drawOutlinedEmote15x(ctx, imgs?.emotes, state.emoteIdx, Math.round(state.px), state.py - 66);
    }
    if (state.emoteActor === "both" || state.emoteActor === "hero") {
      drawOutlinedEmote15x(ctx, imgs?.emotes, state.emoteIdx, Math.round(state.hx), state.hy - 66);
    }
  }

  // Burst sparks & petals
  for (const spark of state.sparks) {
    ctx.globalAlpha = Math.max(0, 1 - spark.life / spark.maxLife);
    ctx.fillStyle = spark.color;
    ctx.fillRect(Math.round(spark.x), Math.round(spark.y), spark.size, spark.size);
  }
  ctx.globalAlpha = 1;

  // Step 9: Crisp Contextual Prompts, Stage Banner & Speech Bubbles!
  if (drawPixelText) {
    // Top title & progress bar
    const headerText = state.hudTitle || KITE_GATE.title;
    const barW = Math.max(156, headerText.length * 4 + 16);
    const barX = Math.round(240 - barW * 0.5);
    ctx.fillStyle = "rgba(27, 18, 36, 0.9)";
    ctx.fillRect(barX, 8, barW, 18);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX + 0.5, 8.5, barW - 1, 17);
    drawPixelText(ctx, Math.round(240 - headerText.length * 2), 11, headerText, "#fce4bc", "#1b1224");
    ctx.fillStyle = "#3a2328";
    ctx.fillRect(barX + 8, 20, barW - 16, 3);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(barX + 8, 20, Math.round((barW - 16) * (state.hudProgress || 0)), 3);

    drawPixelText(ctx, 10, 11, "ESC BREATHER", "#f2d6cc", "#1b1224");
    const isTouch = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
    const ctrlText = isTouch ? "UP CLIMB  DOWN DIVE  L/R TRIM  A TUG" : "[W] CLIMB  [S] DIVE  [A/D] TRIM  [E] TUG";
    drawPixelText(ctx, Math.round(240 - ctrlText.length * 2), 256, ctrlText, "#fff4e2", "#1b1224");

    if (state.stageBannerTimer > 0 && state.stageBanner) {
      const bw = state.stageBanner.length * 4 + 16;
      const bx = Math.round(240 - bw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(bx, 29, bw, 12);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(bx + 0.5, 29.5, bw - 1, 11);
      drawPixelText(ctx, bx + 8, 32, state.stageBanner, "#fad672", "#1b1224");
    }

    // 3 Silk Line-Knot durability diamonds right beside top HUD!
    if (state.beat < 4) {
      for (let kIdx = 0; kIdx < (state.maxKnots || 3); kIdx++) {
        const kx = barX + barW + 8 + kIdx * 10;
        const intact = kIdx < (state.lineKnots ?? 3);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(kx - 1, 12, 8, 8);
        ctx.fillStyle = intact ? "#fad672" : "#3a2c3d";
        ctx.fillRect(kx, 13, 6, 6);
        if (intact) {
          ctx.fillStyle = "#d83e3b";
          ctx.fillRect(kx + 2, 15, 2, 2);
        }
      }
    }

    const kiteAlert =
      state.resetTimer > 0 && state.resetReason
        ? state.resetReason
        : state.damagePopupTimer > 0 && state.damagePopup
          ? state.damagePopup
          : "";
    if (kiteAlert) {
      const clipped = String(kiteAlert).slice(0, 40);
      const rw = Math.min(440, clipped.length * 4 + 16);
      const rx = Math.round(240 - rw * 0.5);
      ctx.fillStyle = "rgba(44, 27, 51, 0.94)";
      ctx.fillRect(rx, 43, rw, 13);
      ctx.strokeStyle = "#f26b4a";
      ctx.strokeRect(rx + 0.5, 43.5, rw - 1, 12);
      drawPixelText(ctx, rx + 8, 46, clipped, "#fad672", "#1b1224");
    }

    if (state.beat === 4 && state.finalePhase === "downdraft") {
      const prompt = "DOWNDRAFT! HOLD [SPACE / W] PULL UP!";
      const pw = prompt.length * 4 + 14;
      const px = Math.round(240 - pw * 0.5);
      ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
      ctx.fillRect(px, 148, pw, 13);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(px + 0.5, 148.5, pw - 1, 12);
      drawPixelText(ctx, px + 7, 152, prompt, "#fad672", "#1b1224");
    } else if (sittingAfterglow && state.finaleTimer >= 1.2) {
      const exitPrompt = state.afterglowStep === 0 ? "E TALK TOGETHER" : "E WALK ON";
      const ew = exitPrompt.length * 4 + 12;
      const ex = Math.round(145 - ew * 0.5);
      // Place prompt below their grass bench feet so it never collides with speech bubbles overhead!
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(ex, 206, ew, 11);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(ex + 0.5, 206.5, ew - 1, 10);
      drawPixelText(ctx, ex + 6, 209, exitPrompt, "#fad672", "#1b1224");
    }
  }

  if (activeBubbles && (state.fade || 0) <= 0.18) {
    if (state.poppyLine && state.poppyLineTimer > 0) {
      activeBubbles.push({
        name: herName || "Poppy",
        text: state.poppyLine,
        screenX: sceneOffsetX + Math.round(state.px),
        headY: state.py - 56,
        dist: 0,
        priority: -4,
      });
    } else if (state.heroLine && state.heroLineTimer > 0) {
      activeBubbles.push({
        name: yourName || "R.",
        text: state.heroLine,
        screenX: sceneOffsetX + Math.round(state.hx),
        headY: state.hy - 56,
        dist: 0,
        priority: -3,
      });
    }
  }

  ctx.restore();

  // Smooth doorway fade curtain
  if (state.fade > 0.01) {
    const f = Math.max(0, Math.min(1, state.fade));
    const eased = f * f * (3 - 2 * f);
    ctx.fillStyle = `rgba(27, 18, 36, ${eased.toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}

function helpersLightCount(state) {
  const lights = state?._localStats?.memory?.festivalLights;
  const base = Array.isArray(lights) ? lights.length : 0;
  return state?.signatureTriggered ? Math.max(1, base) : base;
}
