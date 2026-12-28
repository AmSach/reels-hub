// Act VIII Self-Contained Chapter: Frozen Mirror Lake (2400px Two-Act Setpiece).
// Act A (Beats 1 & 2, x = 90..1520): Moonlit hand-in-hand figure-skating duet with aurora mirror
// reflections, 4 golden aurora chime spin rings, 5 thin-ice spiderweb leaps, and 2 snow-drift ramps.
// Mid-Chapter Fracture (x >= 1530, 3.2s): Ice shatters at hx = 1610 as R. shoves Poppy safely east!
// Act B (Beat 3, x = 1580..1920): Role-reversal rescue - Poppy holds [S] to belly-crawl flat across
// thin ice, throws the crimson-gold Fog-Forest scarf, hauls R. out in 3 rhythmic pulls (with Pull 2/3
// ice-lip chip near-fail!), and wraps her warm scarf snugly around R.'s neck on the east snowbank.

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
  drawActorBacklightRim,
  drawOutlinedEmote15x,
  drawFestivalBackLantern,
  awardFestivalLight,
} from "./photo_reel.js";
import { clampChapterActor, expDamp } from "./physics_guard.js";
import { drawChoreographedCouple, createPartnerMotionState, isChoreoFrameStop } from "./partner_choreo.js";
import { renderDanceGpuAtmosphere, drawEtherealMagicVortex } from "./dance_gpu_fx.js";

export const ICE_GATE = {
  id: "ch-ice",
  x: 14174,
  y: 208,
  exitX: 14756,
  exitY: 192,
  prompt: "E FROZEN LAKE",
  title: "ACT VIII CHAPTER: FROZEN MIRROR LAKE",
};

const CHAPTER_WIDTH = 2400;
const ICE_SURFACE_Y = 202;
const ICE_SHEET_START_X = 88;
const ICE_SHEET_END_X = 1835;
const FRACTURE_TRIGGER_X = 1530;
const HERO_HOLE_X = 1610;
const SAFE_EAST_BANK_X = 1860;
const AFTERGLOW_BANK_X = 1940;

const AURORA_CHIME_RINGS = [
  { index: 0, x: 230, line: "Zero falls so far. Don't ruin my reputation now." },
  { index: 1, x: 385, line: "Drop me and we grow wings on the way down." },
  { index: 2, x: 540, line: "Look down. We're literally skating across the entire sky." },
  { index: 3, x: 695, line: "Dark cracks ahead. Leap when I squeeze your hand." },
];

const ICE_ARCH_BELLS = [
  { id: "ab-0", x: 310, y: 128, sway: 0, swayVel: 0, cd: 0, rung: false },
  { id: "ab-1", x: 620, y: 124, sway: 0, swayVel: 0, cd: 0, rung: false },
  { id: "ab-2", x: 960, y: 124, sway: 0, swayVel: 0, cd: 0, rung: false },
  { id: "ab-3", x: 1235, y: 126, sway: 0, swayVel: 0, cd: 0, rung: false },
];

const SLALOM_FLAGS = [
  { id: "sf-0", x: 175, color: "#d83e3b", hitCd: 0, whip: 0 },
  { id: "sf-1", x: 465, color: "#8ce0d2", hitCd: 0, whip: 0 },
  { id: "sf-2", x: 845, color: "#fad672", hitCd: 0, whip: 0 },
  { id: "sf-3", x: 1110, color: "#d83e3b", hitCd: 0, whip: 0 },
  { id: "sf-4", x: 1390, color: "#8ce0d2", hitCd: 0, whip: 0 },
];

const ICE_STARS_INIT = [
  { id: "st-0", x: 268, y: 162 },
  { id: "st-1", x: 310, y: 138 },
  { id: "st-2", x: 495, y: 162 },
  { id: "st-3", x: 620, y: 134 },
  { id: "st-4", x: 742, y: 166 },
  { id: "st-5", x: 890, y: 146 },
  { id: "st-6", x: 1005, y: 124 },
  { id: "st-7", x: 1046, y: 142 },
  { id: "st-8", x: 1295, y: 122 },
  { id: "st-9", x: 1455, y: 142 },
];

const ICE_PENGUINS_INIT = [
  { id: "pg-0", x: 292, y: ICE_SURFACE_Y, vx: 0, slideTimer: 0 },
  { id: "pg-1", x: 668, y: ICE_SURFACE_Y, vx: 0, slideTimer: 0 },
  { id: "pg-2", x: 1138, y: ICE_SURFACE_Y, vx: 0, slideTimer: 0 },
];

const FIGURE_DANCE_MOVES = [
  { id: "crossover", label: "CROSSOVER WEAVE!", duration: 0.92, zoom: 1.09 },
  { id: "underarm", label: "UNDERARM TURN!", duration: 0.96, zoom: 1.11 },
  { id: "death_spiral", label: "DEATH SPIRAL!", duration: 1.05, zoom: 1.12 },
  { id: "whip", label: "SLINGSHOT THROW-LEAP!", duration: 1.02, zoom: 1.08 },
  { id: "starlight_cradle", label: "STARLIGHT CRADLE!", duration: 1.02, zoom: 1.11 },
  { id: "arabesque", label: "LOW SPIRAL LUNGE!", duration: 0.94, zoom: 1.10 },
  { id: "mirror", label: "MIRROR FREE SPIN!", duration: 0.96, zoom: 1.09 },
  { id: "fig8", label: "HEART-CARVE DIP!", duration: 1.08, zoom: 1.12 },
];

const THIN_ICE_CRACKS = [
  { x: 890, width: 46 },
  { x: 1046, width: 46 },
  { x: 1175, width: 46 },
  { x: 1336, width: 46 },
  { x: 1455, width: 46 },
];

const SNOW_DRIFT_RAMPS = [
  { x: 1005, width: 34 },
  { x: 1295, width: 34 },
];

export function createIceChapter(returnX = ICE_GATE.x, returnY = ICE_GATE.y, savedBeat = 1) {
  // Step 1: Hydrate starting positions from saved beat so breather exits never erase earned progress.
  const initialBeat = Math.max(1, Math.min(3, Number(savedBeat) || 1));
  const startAtRescue = initialBeat >= 3;
  const startX = startAtRescue ? SAFE_EAST_BANK_X : (initialBeat === 2 ? 780 : 96);
  const heroStartX = startAtRescue ? HERO_HOLE_X : startX - 24;
  const heroStartY = startAtRescue ? 218 : ICE_SURFACE_Y;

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
    beatCheckpointX: startX,
    beatTimer: 0,
    watchdogTimer: 0,
    animTime: 0,
    fails: 0,
    hintTier: 0,
    camX: Math.max(0, startX - 180),
    px: startX,
    py: ICE_SURFACE_Y,
    pvx: startAtRescue ? 0 : 64,
    pvy: 0,
    pFacing: startAtRescue ? -1 : 1,
    pOnGround: true,
    pCrouch: false,
    hx: heroStartX,
    hy: heroStartY,
    hvx: 0,
    hFacing: 1,
    heroLine: startAtRescue
      ? "Stay flat, love. Don't let this lake claim both of us."
      : "Take my hand. If it breaks, we go down swinging together.",
    heroLineTimer: 3.8,
    poppyLine: "",
    poppyLineTimer: 0,
    hudTitle: startAtRescue ? "STAGE 3/4: THIN-ICE RESCUE" : "STAGE 1/4: AURORA CHIME SKATE",
    hudProgress: startAtRescue ? 0.62 : 0.08,
    signatureTriggered: false,

    // Dynamic camera & choreography state
    camZoom: 1.0,
    camZoomTarget: 1.0,
    camFocusY: ICE_SURFACE_Y - 36,
    camLeadX: 44,
    sideSign: 1,
    motionState: createPartnerMotionState(),
    danceMove: "none",
    danceTimer: 0,
    danceDuration: 0,
    danceNextIdx: 0,
    danceCooldown: 0,
    danceCount: 0,
    styleCombo: 0,
    styleComboTimer: 0,
    auroraBoost: 0,
    airSpinAngle: 0,
    carvedShapes: [],
    archBells: ICE_ARCH_BELLS.map((bell) => ({ ...bell })),
    slalomFlags: SLALOM_FLAGS.map((flag) => ({ ...flag })),
    iceStars: ICE_STARS_INIT.map((star) => ({ ...star, collected: false })),
    icePenguins: ICE_PENGUINS_INIT.map((pg) => ({ ...pg })),
    starsCollected: 0,

    // Act A duet skating & FX state
    subPhase: startAtRescue ? "crawl_rescue" : "skating",
    ringsCleared: [false, false, false, false],
    ringsCount: 0,
    spinTimer: 0,
    jumpWindupTimer: 0,
    highFiveTimer: 0,
    slipResetTimer: 0,
    hitstopTimer: 0,
    shakeTimer: 0,
    skatePhase: 0,
    skateTrails: [],
    sprayParticles: [],
    crystalParticles: [],

    // Mid-chapter fracture, smooth haul-out & Act B rescue state
    fractureDone: startAtRescue,
    cutsceneTimer: 0,
    knockbackTimer: 0,
    crackBurstX: 0,
    crackBurstTimer: 0,
    crawlPhase: 0,
    broomExtended: false,
    branchHookReady: false,
    scarfTossTimer: 0,
    scarfConnected: false,
    pullCount: 0,
    pullAnimTimer: 0,
    pullCooldown: 0,
    slipGaspTimer: 0,
    haulTimer: 0,
    haulStartHx: HERO_HOLE_X,
    haulStartHy: 211,
    haulStartPx: SAFE_EAST_BANK_X,
    haulStartPy: ICE_SURFACE_Y,
    afterglowTimer: 0,
    hardEarnedWin: false,
    popupBanner: "",
    popupTimer: 0,
    compass: createIdleCompass(),
    compassPulse: 0,
  };
}

function setChapterPopup(state, labelText, durationSec = 1.6) {
  state.popupBanner = labelText;
  state.popupTimer = durationSec;
}

function spawnIceSprayFan(state, originX, originY, dirSign, count = 8) {
  // Step 1: Emit a 10px fan of crisp white and periwinkle ice shavings on skate turns, brakes, or heaves.
  const palette = ["#fff4e2", "#dde8ff", "#8ca3d1", "#fad672"];
  for (let idx = 0; idx < count; idx++) {
    const spreadAngle = -Math.PI * 0.42 + (idx / Math.max(1, count - 1)) * 0.55;
    const speed = 34 + (idx % 3) * 18;
    state.sprayParticles.push({
      x: originX,
      y: originY - 2,
      vx: Math.cos(spreadAngle) * speed * dirSign,
      vy: Math.sin(spreadAngle) * speed - 18,
      life: 0,
      maxLife: 0.42 + (idx % 3) * 0.1,
      color: palette[idx % palette.length],
      size: idx % 2 === 0 ? 2 : 1,
    });
  }
}

function spawnSpinCrystals(state, centerX, centerY, count = 14) {
  // Step 1: Burst rising aurora ice crystals during synchronized arabesque spins and celebration beats.
  const colors = ["#fad672", "#8ce0d2", "#f8bcc8", "#fff4e2"];
  for (let idx = 0; idx < count; idx++) {
    const angle = (idx / count) * Math.PI * 2;
    state.crystalParticles.push({
      x: centerX + Math.cos(angle) * 12,
      y: centerY - 16 + Math.sin(angle) * 6,
      vx: Math.cos(angle) * 20,
      vy: -28 - (idx % 4) * 9,
      life: 0,
      maxLife: 0.85 + (idx % 3) * 0.18,
      color: colors[idx % colors.length],
      size: idx % 3 === 0 ? 3 : 2,
    });
  }
}

function findActiveChimeRing(state) {
  for (const ring of AURORA_CHIME_RINGS) {
    if (!state.ringsCleared[ring.index] && Math.abs(state.px - ring.x) <= 36) {
      return ring;
    }
  }
  return null;
}

function getScarfReachThreshold(state) {
  if (state.branchHookReady) return 1882;
  if (state.broomExtended) return 1762;
  return 1678;
}

function bumpStyleCombo(state, amount = 1) {
  state.styleCombo += amount;
  state.styleComboTimer = 4.2;
  state.auroraBoost = Math.min(1.0, state.auroraBoost + 0.14 * amount);
}

function triggerFigureDanceMove(state, ring, audio) {
  // Step 1: Cycle through 4 distinct expressive figure-dancing moves so every press feels lively & fresh!
  const move = FIGURE_DANCE_MOVES[state.danceNextIdx % FIGURE_DANCE_MOVES.length];
  state.danceNextIdx += 1;
  state.danceMove = move.id;
  state.danceDuration = move.duration;
  state.danceTimer = move.duration;
  state.danceCooldown = 0.24;
  state.danceCount += 1;
  state.spinTimer = move.duration;
  state.hitstopTimer = 0.04;
  bumpStyleCombo(state, ring ? 2 : 1);

  if (ring) {
    state.ringsCleared[ring.index] = true;
    state.ringsCount += 1;
    state.heroLine = ring.line;
    state.heroLineTimer = 3.1;
    setChapterPopup(state, `${move.label} (${state.ringsCount}/4)`, 1.5);
    audio?.playNoteRing?.(state.ringsCount % 6);
  } else {
    setChapterPopup(state, move.label, 1.2);
    audio?.playNoteRing?.(state.danceCount % 6);
  }

  if (move.id === "crossover" || move.id === "underarm") {
    state.sideSign = (state.sideSign || 1) * -1;
  }
  // Etch luminous heart / figure-8 directly into the mirror ice during figure-8 carve!
  if (move.id === "fig8" && state.carvedShapes.length < 16) {
    state.carvedShapes.push({
      x: (state.px + state.hx) * 0.5,
      y: ICE_SURFACE_Y + 4,
      kind: state.danceCount % 2 === 0 ? "heart" : "fig8",
      life: 0,
      maxLife: 8.0,
    });
  }
  spawnSpinCrystals(state, (state.px + state.hx) * 0.5, state.py - (move.id === "lift" ? 14 : 0), ring ? 16 : 12);
  spawnIceSprayFan(state, state.px, state.py, 1, 9);
}

function triggerArabesqueSpin(state, ring, audio) {
  triggerFigureDanceMove(state, ring, audio);
}

function startHaulOutTransition(state, audio) {
  // Step 1: Smooth 0.95s physical haul-out arc from the shattered hole up onto the snowbank (ZERO teleport!).
  state.subPhase = "haul_out";
  state.haulTimer = 0;
  state.haulStartHx = state.hx;
  state.haulStartHy = state.hy;
  state.haulStartPx = state.px;
  state.haulStartPy = state.py;
  state.pCrouch = false;
  state.pFacing = -1;
  state.hFacing = 1;
  state.shakeTimer = 0.24;
  state.hitstopTimer = 0.055;
  state.hudTitle = "STAGE 4/4: PULLING HIM SAFE!";
  setChapterPopup(state, "GOT HIM! UP ONTO THE BANK!", 1.5);
  spawnIceSprayFan(state, state.hx, ICE_SURFACE_Y, 1, 14);
  spawnIceSprayFan(state, state.hx, ICE_SURFACE_Y, -1, 10);
  audio?.playSplash?.();
  audio?.playCatchSnap?.();
}

function stepHaulOut(state, deltaSec, audio, helpers) {
  state.haulTimer += deltaSec;
  const dur = 0.85;
  const u = Math.min(1, state.haulTimer / dur);
  const eased = u * u * (3 - 2 * u);
  // Pull R. straight up onto the nearest solid dry snowbank edge (zero 316px lake slide!).
  const targetHx = ICE_SHEET_END_X + 18;
  const targetPx = Math.max(state.haulStartPx, ICE_SHEET_END_X + 44);
  state.hx = state.haulStartHx + (targetHx - state.haulStartHx) * eased;
  const hopArc = Math.sin(u * Math.PI) * 26;
  state.hy = state.haulStartHy + (ICE_SURFACE_Y - state.haulStartHy) * eased - hopArc;
  state.px = state.haulStartPx + (targetPx - state.haulStartPx) * Math.min(1, eased * 1.1);
  state.py = ICE_SURFACE_Y;
  state.pFacing = -1;
  state.hFacing = 1;
  state.pvx = 0;
  state.hvx = 0;
  if (Math.random() < 0.4 && u < 0.72) {
    spawnIceSprayFan(state, state.hx, state.hy, 1, 2);
  }
  if (u >= 1) {
    beginSnowbankAfterglow(state, audio, helpers, true);
  }
}

function triggerHeavePull(state, audio, helpers) {
  // Step 1: Advance the 3-beat rhythmic scarf pull with Pull 2/3 ice-lip chip near-fail drama!
  if (state.pullCooldown > 0 || state.slipGaspTimer > 0) return false;
  state.pullCount += 1;
  state.pullAnimTimer = 0.58;
  state.pullCooldown = 0.44;
  state.hitstopTimer = 0.06;
  spawnIceSprayFan(state, state.px + 8, state.py, 1, 8);

  if (state.pullCount === 1) {
    state.hy = 212;
    state.px = Math.min(1845, state.px + 9);
    state.heroLine = "Got the end, pull!";
    state.heroLineTimer = 2.4;
    setChapterPopup(state, "HEAVE 1/3 - KEEP PULLING!", 1.3);
    audio?.playSnowScoop?.(false);
    return true;
  }

  if (state.pullCount === 2) {
    // Step 2: Pull 2/3 chips the jagged ice shelf so R. slips 5px back for a 0.55s heart-stopping gasp!
    state.hy = 206;
    state.px = Math.min(1855, state.px + 8);
    state.slipGaspTimer = 0.55;
    state.shakeTimer = 0.28;
    state.hy = 211;
    state.poppyLine = "I AM NOT losing you to a puddle. Don't let go!";
    state.poppyLineTimer = 2.4;
    setChapterPopup(state, "ICE LIP CHIPPED! ONE BIG PULL 2/3!", 1.4);
    spawnIceSprayFan(state, HERO_HOLE_X + 14, ICE_SURFACE_Y, 1, 10);
    audio?.playBridgeCrack?.();
    return true;
  }

  // Step 3: Pull 3/3 launches the smooth physical haul-out slide onto the east snowbank!
  startHaulOutTransition(state, audio);
  return true;
}

function beginSnowbankAfterglow(state, audio, helpers, arrivedSmoothly = false) {
  // Step 1: Transition both characters onto the safe east snowbank for the 8.5s hearth afterglow.
  const effort = getEffortCelebrationLine(helpers?.stats || {}, "ice");
  state.hardEarnedWin = Boolean(effort.hardEarned);
  state.subPhase = "afterglow";
  state.beat = 4;
  state.afterglowTimer = 0;
  state.won = true;
  state.pCrouch = false;
  state.pvx = 0;
  state.pvy = 0;
  if (!arrivedSmoothly) {
    state.px = AFTERGLOW_BANK_X + 14;
    state.py = ICE_SURFACE_Y;
    state.hx = AFTERGLOW_BANK_X - 14;
    state.hy = ICE_SURFACE_Y;
  }
  state.pFacing = -1;
  state.hFacing = 1;
  state.hitstopTimer = arrivedSmoothly ? 0.03 : 0.075;
  state.shakeTimer = arrivedSmoothly ? 0.12 : 0.2;
  state.hudTitle = "STAGE 4/4: ON THE BANK";
  state.hudProgress = 1.0;
  state.heroLine = "Okay damn, I'd melt. Even half-frozen, you still win this round.";
  state.heroLineTimer = 3.6;
  state.poppyLine = "";
  setChapterPopup(state, "PULLED HIM OUT!", 1.9);
  spawnSpinCrystals(state, AFTERGLOW_BANK_X, ICE_SURFACE_Y, state.hardEarnedWin ? 26 : 16);
  recordBeatCleared(helpers?.stats || {}, "ice", 4);
  if (!arrivedSmoothly) audio?.playCatchSnap?.();
  audio?.playVictorySwell?.();
}

export function interactIceChapter(state, audio, helpers) {
  // Step 1: Route KeyE / click cleanly across figure-dancing moves, chime spins, scarf toss, rhythmic pulls, or exit.
  if (!state || !state.active || state.exiting) return false;

  if (state.subPhase === "skating" && state.spinTimer <= 0 && state.danceCooldown <= 0) {
    const activeRing = findActiveChimeRing(state);
    triggerFigureDanceMove(state, activeRing || null, audio);
    return true;
  }

  if (state.subPhase === "crawl_rescue" && state.knockbackTimer <= 0 && state.scarfTossTimer <= 0) {
    const reachLimitX = getScarfReachThreshold(state);
    if (state.px <= reachLimitX) {
      state.scarfTossTimer = 0.55;
      state.hitstopTimer = 0.055;
      state.pFacing = -1;
      state.poppyLine = state.broomExtended && !state.branchHookReady
        ? "Grab the scarf looped on your broom handle!"
        : "Grab my scarf, both hands!";
      state.poppyLineTimer = 2.4;
      setChapterPopup(state, "SCARF CAUGHT!", 1.2);
      audio?.playCatchSnap?.();
      return true;
    }
  }

  if (state.subPhase === "heave_pull") {
    if (state.branchHookReady) {
      beginSnowbankAfterglow(state, audio, helpers);
      return true;
    }
    return triggerHeavePull(state, audio, helpers);
  }

  if (state.subPhase === "afterglow" && state.afterglowTimer >= 5.2) {
    state.exiting = true;
    return true;
  }

  return false;
}

function stepIceParticles(state, deltaSec) {
  // Step 1: Advance ice shavings, spin crystals, and skate blade etchings with smooth fade decay.
  for (let idx = state.sprayParticles.length - 1; idx >= 0; idx--) {
    const pt = state.sprayParticles[idx];
    pt.life += deltaSec;
    pt.x += pt.vx * deltaSec;
    pt.y += pt.vy * deltaSec;
    pt.vy += 120 * deltaSec;
    if (pt.life >= pt.maxLife) state.sprayParticles.splice(idx, 1);
  }
  for (let idx = state.crystalParticles.length - 1; idx >= 0; idx--) {
    const crystal = state.crystalParticles[idx];
    crystal.life += deltaSec;
    crystal.x += crystal.vx * deltaSec;
    crystal.y += crystal.vy * deltaSec;
    if (crystal.life >= crystal.maxLife) state.crystalParticles.splice(idx, 1);
  }
  for (let idx = state.skateTrails.length - 1; idx >= 0; idx--) {
    state.skateTrails[idx].life += deltaSec;
    if (state.skateTrails[idx].life >= 1.7) state.skateTrails.splice(idx, 1);
  }
  for (let idx = state.carvedShapes.length - 1; idx >= 0; idx--) {
    state.carvedShapes[idx].life += deltaSec;
    if (state.carvedShapes[idx].life >= state.carvedShapes[idx].maxLife) state.carvedShapes.splice(idx, 1);
  }
}

function stepIceInteractiveProps(state, deltaSec, audio) {
  // Step 1: Update swaying arch wind-bells, slalom flags, aurora stars, and belly-sliding penguin buddies!
  for (const bell of state.archBells || []) {
    bell.cd = Math.max(0, bell.cd - deltaSec);
    bell.swayVel += (-bell.sway * 18 - bell.swayVel * 3.8) * deltaSec;
    bell.sway += bell.swayVel * deltaSec;
    if (bell.cd <= 0 && Math.abs(state.px - bell.x) <= 22 && state.py <= bell.y + 32) {
      bell.cd = 0.9;
      bell.rung = true;
      bell.swayVel = (state.pvx >= 0 ? 1 : -1) * 7.5;
      bumpStyleCombo(state, 1);
      setChapterPopup(state, "BELL CHIME!", 0.95);
      spawnSpinCrystals(state, bell.x, bell.y, 10);
      audio?.playBell?.((state.styleCombo % 4));
    }
  }
  for (const flag of state.slalomFlags || []) {
    flag.hitCd = Math.max(0, flag.hitCd - deltaSec);
    flag.whip = Math.max(0, flag.whip - deltaSec * 2.5);
    if (flag.hitCd <= 0 && Math.abs(state.px - flag.x) <= 14 && state.pOnGround && Math.abs(state.pvx) > 45) {
      flag.hitCd = 1.4;
      flag.whip = 1.0;
      bumpStyleCombo(state, 1);
      spawnIceSprayFan(state, flag.x, ICE_SURFACE_Y, -Math.sign(state.pvx || 1), 6);
      setChapterPopup(state, "CARVE!", 0.65);
      audio?.playSkid?.("snow");
    }
  }
  for (const star of state.iceStars || []) {
    if (star.collected) continue;
    if (Math.hypot(state.px - star.x, (state.py - 18) - star.y) <= 22) {
      star.collected = true;
      state.starsCollected += 1;
      bumpStyleCombo(state, 1);
      spawnSpinCrystals(state, star.x, star.y, 8);
      audio?.playNoteRing?.(state.starsCollected % 6);
    }
  }
  for (const pg of state.icePenguins || []) {
    if (pg.slideTimer > 0) {
      pg.slideTimer = Math.max(0, pg.slideTimer - deltaSec);
      pg.x += pg.vx * deltaSec;
      if (Math.random() < 0.25) spawnIceSprayFan(state, pg.x, ICE_SURFACE_Y, -1, 1);
    } else if (Math.abs(state.px - pg.x) < 28 && state.subPhase === "skating") {
      pg.slideTimer = 2.1;
      pg.vx = Math.max(92, Math.abs(state.pvx) * 1.12);
      bumpStyleCombo(state, 1);
      setChapterPopup(state, "PENGUIN BUDDY!", 0.9);
      audio?.playPet?.();
    }
  }
}

function stepActASkating(state, deltaSec, keys, audio, helpers) {
  // Step 1: Handle Beat 2 slip reset recovery under 1.1s without ever restarting Beat 1.
  if (state.slipResetTimer > 0) {
    state.slipResetTimer = Math.max(0, state.slipResetTimer - deltaSec);
    if (state.slipResetTimer <= 0) {
      state.px = 780;
      state.py = ICE_SURFACE_Y;
      state.pvx = 58;
      state.pvy = 0;
      state.pOnGround = true;
      state.hx = 754;
      state.hy = ICE_SURFACE_Y;
      state.heroLine = "Dark ice ahead. Lighter feet, okay?";
      state.heroLineTimer = 2.8;
    }
    return;
  }

  // Step 2: Responsive ice-skate momentum with Flow speed boosts & crisp snow-spray hockey stops!
  const moveLeft = keys.has("KeyA") || keys.has("ArrowLeft");
  const moveRight = keys.has("KeyD") || keys.has("ArrowRight");
  const jumpPressed = keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp");

  const flowMult = 1 + Math.min(0.48, (state.styleCombo || 0) * 0.11);
  const targetSpeed = moveRight ? Math.round(132 * flowMult) : (moveLeft ? (state.px < 220 ? -84 : 26) : Math.round(80 * Math.min(1.22, flowMult)));
  const previousVx = state.pvx;
  state.pvx += (targetSpeed - state.pvx) * Math.min(1, deltaSec * 5.6);

  if (moveLeft && previousVx > 56 && Math.random() < 0.45) {
    spawnIceSprayFan(state, state.px + 6, state.py, 1, 6);
    audio?.playSkid?.("snow");
  }

  state.pFacing = state.pvx < -8 ? -1 : 1;
  state.px = Math.max(24, Math.min(1550, state.px + state.pvx * deltaSec));
  state.skatePhase += deltaSec * (Math.abs(state.pvx) / 82) * 5.4;

  if (state.px <= 36 && moveLeft) {
    state.exiting = true;
    state.aborted = true;
    return;
  }

  // Step 3: Trigger synchronized couple figure-dance inside Beat 1 rings or graceful Double-Axel skate leap!
  if (jumpPressed && state.pOnGround) {
    const activeRing = state.beat === 1 ? findActiveChimeRing(state) : null;
    if (activeRing && state.spinTimer <= 0) {
      triggerFigureDanceMove(state, activeRing, audio);
    } else if (state.jumpWindupTimer <= 0) {
      const onSnowRamp = SNOW_DRIFT_RAMPS.some((ramp) => Math.abs(state.px - ramp.x) <= ramp.width * 0.65);
      state.pvy = onSnowRamp ? -236 : -202;
      state.pOnGround = false;
      state.jumpWindupTimer = 0.16;
      state.airSpinAngle = 0;
      bumpStyleCombo(state, onSnowRamp ? 2 : 1);
      spawnIceSprayFan(state, state.px, state.py, -1, onSnowRamp ? 12 : 7);
      setChapterPopup(state, onSnowRamp ? "RAMP FLIGHT!" : (state.styleCombo >= 3 ? "DOUBLE AXEL!" : "SWAN LEAP!"), 0.95);
      audio?.playJump?.();
    }
  }

  // Step 4: Integrate vertical leap arc (with graceful mid-air twirl!) and keep R. gliding beside Poppy.
  if (!state.pOnGround) {
    state.py += state.pvy * deltaSec;
    state.pvy += 510 * deltaSec;
    state.airSpinAngle += deltaSec * 14.0;
    if (state.py >= ICE_SURFACE_Y) {
      state.py = ICE_SURFACE_Y;
      state.pvy = 0;
      state.pOnGround = true;
      state.airSpinAngle = 0;
      const hadAirSpin = state.spinTimer > 0.05;
      if (hadAirSpin) {
        bumpStyleCombo(state, 1);
        state.pvx = Math.min(198, Math.max(state.pvx, 152));
        setChapterPopup(state, "CLEAN LANDING! +FLOW", 0.95);
        spawnIceSprayFan(state, state.px, state.py, 1, 10);
        spawnIceSprayFan(state, state.px, state.py, -1, 8);
      } else {
        spawnIceSprayFan(state, state.px, state.py, 1, 7);
      }
      audio?.playLand?.("snow", 0.5);
    }
  } else {
    state.airSpinAngle = 0;
  }

  stepIceInteractiveProps(state, deltaSec, audio);

  // Auto-trigger a joyful figure-dance flourish once per Aurora Chime Gate so players effortlessly see it!
  if (state.beat === 1 && state.pOnGround && state.danceCooldown <= 0 && state.spinTimer <= 0) {
    const passRing = AURORA_CHIME_RINGS.find((ring) => !state.ringsCleared[ring.index] && Math.abs(state.px - ring.x) < 18);
    if (passRing) {
      triggerFigureDanceMove(state, passRing, audio);
    }
  }

  const desiredHeroX = state.px - 24;
  state.hx += (desiredHeroX - state.hx) * Math.min(1, deltaSec * 12);
  state.hy = state.py;
  state.hFacing = state.pFacing;

  if (state.pOnGround && Math.abs(state.pvx) > 20 && state.skateTrails.length < 64) {
    state.skateTrails.push({ x: state.px - 4, hX: state.hx - 4, sway: Math.sin(state.skatePhase) * 2.5, life: 0 });
  }

  // Step 5: Advance Beat 1 -> Beat 2 with a mid-mission co-op high-five, and check Beat 2 thin-ice cracks.
  if (state.beat === 1 && state.px >= 780) {
    state.beat = 2;
    state.beatCheckpointX = 780;
    state.beatTimer = 0;
    state.highFiveTimer = 0.52;
    state.hitstopTimer = 0.055;
    state.heroLine = "Beautiful. Keep that rhythm, you're making me look slow.";
    state.heroLineTimer = 3.2;
    setChapterPopup(state, "STAGE 2/4 - THIN ICE AHEAD!", 1.6);
    recordBeatCleared(helpers?.stats || {}, "ice", 2);
    audio?.playBell?.(2);
  }

  if (state.beat === 2) {
    const guidance = evaluateGuidanceLadder(helpers?.stats || {}, "ice", state.beatTimer, state.hintTier);
    state.hintTier = guidance.tier;
    if (guidance.shouldAssist) {
      const upcomingCrack = THIN_ICE_CRACKS.find((patch) => patch.x - state.px > 18 && patch.x - state.px < 56);
      if (upcomingCrack && state.pOnGround) {
        setChapterPopup(state, "JUMP NOW - SPACE!", 0.5);
      }
    }

    for (const crackPatch of THIN_ICE_CRACKS) {
      const insideCrack = Math.abs(state.px - crackPatch.x) < 18;
      if (insideCrack && state.pOnGround && state.py >= ICE_SURFACE_Y - 2) {
        if (state.hintTier >= 3) {
          state.pvy = -188;
          state.pOnGround = false;
          state.heroLine = "Got you. Let's clear this crack together.";
          state.heroLineTimer = 2.2;
          audio?.playJump?.();
          break;
        }
        state.fails = recordMissionFail(helpers?.stats || {}, "ice");
        state.slipResetTimer = 1.1;
        state.shakeTimer = 0.35;
        state.crackBurstX = crackPatch.x;
        state.crackBurstTimer = 1.0;
        setChapterPopup(state, "THIN ICE CRACKED - JUMP OVER!", 1.2);
        audio?.playBridgeCrack?.();
        return;
      }
    }
  }

  // Step 6: Trigger the 3.2s Mid-Chapter Fracture Cutscene once the skating pair reaches x >= 1530.
  if (state.px >= FRACTURE_TRIGGER_X && !state.fractureDone) {
    state.subPhase = "fracture_cutscene";
    state.cutsceneTimer = 0;
    state.pOnGround = true;
    state.py = ICE_SURFACE_Y;
    state.pvy = 0;
    state.shakeTimer = 0.58;
    state.hudTitle = "MID-LAKE FRACTURE!";
    setChapterPopup(state, "THE MIDDLE SHEET IS BREAKING!", 2.0);
    audio?.playBridgeCrack?.();
  }
}

function stepFractureCutscene(state, deltaSec, audio, helpers) {
  // Progressive 4.8s fracture buildup: slow creep & growing ice cracks -> shove -> splash -> settle!
  const previousTimer = state.cutsceneTimer;
  state.cutsceneTimer += deltaSec;
  const elapsed = state.cutsceneTimer;

  if (elapsed < 1.65) {
    // Beat 1: Slow cautious creep as hairline fractures visibly spiderweb beneath their skates!
    const creepFrac = elapsed / 1.65;
    state.crackBuildProg = creepFrac;
    state.px = FRACTURE_TRIGGER_X + creepFrac * 38;
    state.hx = FRACTURE_TRIGGER_X - 24 + creepFrac * 52;
    state.py = ICE_SURFACE_Y;
    state.hy = ICE_SURFACE_Y;
    state.pvx = 22 * (1 - creepFrac * 0.7);
    state.hvx = 28 * (1 - creepFrac * 0.7);
    state.skatePhase += deltaSec * 2.2;
    state.pFacing = 1;
    state.hFacing = 1;
    if (previousTimer < 0.15) {
      state.poppyLine = "Wait, did the whole sky just crack under us?";
      state.poppyLineTimer = 1.6;
      audio?.playBridgeCrack?.();
    } else if (previousTimer < 0.9 && elapsed >= 0.9) {
      state.heroLine = "No, no, get to the bank! *heart broken again*";
      state.heroLineTimer = 1.1;
      state.shakeTimer = 0.22;
      spawnIceSprayFan(state, state.hx + 8, ICE_SURFACE_Y, 1, 5);
      audio?.playBridgeCrack?.();
    }
  } else if (elapsed < 2.75) {
    // Beat 2: Cracks widen right under R.; he shoves Poppy safely east onto solid snow!
    state.crackBuildProg = 1.0;
    const pushFrac = (elapsed - 1.65) / 1.10;
    const easedPush = 1 - Math.pow(1 - pushFrac, 3);
    state.px = (FRACTURE_TRIGGER_X + 38) + (SAFE_EAST_BANK_X - (FRACTURE_TRIGGER_X + 38)) * easedPush;
    state.py = ICE_SURFACE_Y;
    state.pvx = 0;
    state.pFacing = -1;
    state.hx = (FRACTURE_TRIGGER_X + 28) + (HERO_HOLE_X - (FRACTURE_TRIGGER_X + 28)) * Math.min(1, pushFrac * 1.1);
    state.hy = ICE_SURFACE_Y;
    state.hFacing = 1;
    state.shakeTimer = Math.max(state.shakeTimer || 0, 0.18);
  } else {
    // Beat 3: Ice collapses cleanly beneath R. in full center camera view!
    if (previousTimer < 2.75) {
      state.hx = HERO_HOLE_X;
      state.hy = 218;
      state.shakeTimer = 0.45;
      state.heroLine = "Stay back! I'm not watching you fall through for me.";
      state.heroLineTimer = 3.6;
      state.poppyLine = "Shut up, you idiot. I'm pulling you out!";
      state.poppyLineTimer = 2.8;
      spawnIceSprayFan(state, HERO_HOLE_X, ICE_SURFACE_Y, 1, 14);
      spawnIceSprayFan(state, HERO_HOLE_X, ICE_SURFACE_Y, -1, 14);
      audio?.playSplash?.();
      audio?.playBridgeCrack?.();
    }
    state.px = SAFE_EAST_BANK_X;
    state.pFacing = -1;
    state.pvx = 0;
    state.hvx = 0;
  }

  if (elapsed >= 4.8) {
    state.fractureDone = true;
    state.subPhase = "crawl_rescue";
    state.beat = 3;
    state.beatCheckpointX = SAFE_EAST_BANK_X;
    state.beatTimer = 0;
    state.pvx = 0;
    state.pFacing = -1;
    state.popupBanner = "";
    state.popupTimer = 0;
    state.hudTitle = "STAGE 3/4: THIN-ICE RESCUE";
    recordBeatCleared(helpers?.stats || {}, "ice", 3);
  }
}

function stepActBRescue(state, deltaSec, keys, audio, helpers) {
  // Step 1: Evaluate the 5-layer guidance ladder so Poppy discovers [S] crawl without ever getting stuck.
  const guidance = evaluateGuidanceLadder(helpers?.stats || {}, "ice", state.beatTimer, state.hintTier);
  state.hintTier = guidance.tier;
  if (guidance.shouldHint) {
    state.heroLine = guidance.message;
    state.heroLineTimer = 4.4;
  }
  if (guidance.assistJustStarted) {
    state.broomExtended = true;
    state.heroLine = guidance.message;
    state.heroLineTimer = 4.4;
    setChapterPopup(state, "R. SLID HIS BROOM OUT!", 1.8);
    audio?.playSlide?.();
  }
  if (guidance.shouldStorySave) {
    state.broomExtended = true;
    state.branchHookReady = true;
    state.heroLine = guidance.message;
    state.heroLineTimer = 4.6;
    setChapterPopup(state, "SCARF HOOKED - PULL [E]!", 2.2);
    audio?.playTaskUnlock?.();
  }

  const compassState = stepIdleCompass(state.compass, deltaSec, state.px, state.knockbackTimer > 0, false);
  state.compassPulse = compassState.pulseAlpha;
  if (compassState.shouldNudge && state.hintTier === 0) {
    state.heroLine = "Stay flat! I'm not watching this lake swallow both of us.";
    state.heroLineTimer = 3.6;
  }

  // Step 2: Animate scarf toss arc when Poppy presses [E] within reach of R.
  if (state.scarfTossTimer > 0) {
    state.scarfTossTimer = Math.max(0, state.scarfTossTimer - deltaSec);
    if (state.scarfTossTimer <= 0) {
      state.scarfConnected = true;
      if (state.branchHookReady) {
        beginSnowbankAfterglow(state, audio, helpers);
      } else {
        state.subPhase = "heave_pull";
        state.pullCount = 0;
        state.hudTitle = "STAGE 4/4: PULL HIM OUT!";
        setChapterPopup(state, "SPACE OR E TO PULL 1/3!", 1.6);
      }
    }
    return;
  }

  // Step 3: Handle gentle 1.0s knockback onto solid 1860 snow bank if she walked upright on thin ice.
  if (state.knockbackTimer > 0) {
    state.knockbackTimer = Math.max(0, state.knockbackTimer - deltaSec);
    state.px += (SAFE_EAST_BANK_X - state.px) * Math.min(1, deltaSec * 8.5);
    state.pvx = 0;
    return;
  }

  // Step 4: Flat prone belly-crawl [S/ArrowDown] spreads weight safely (48 px/s); upright walking cracks!
  state.pCrouch = keys.has("KeyS") || keys.has("ArrowDown");
  const moveLeft = keys.has("KeyA") || keys.has("ArrowLeft");
  const moveRight = keys.has("KeyD") || keys.has("ArrowRight");
  const inputDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
  const moveSpeed = state.pCrouch ? 48 : 88;
  state.pvx = inputDir * moveSpeed;

  if (inputDir !== 0) {
    state.pFacing = inputDir;
    if (state.pCrouch) {
      state.crawlPhase += deltaSec * 6.5;
    }
  }

  state.px = Math.max(1660, Math.min(1980, state.px + state.pvx * deltaSec));

  if (!state.pCrouch && Math.abs(state.pvx) > 10 && state.px >= 1650 && state.px <= 1815) {
    state.fails = recordMissionFail(helpers?.stats || {}, "ice");
    state.knockbackTimer = 1.0;
    state.shakeTimer = 0.34;
    state.crackBurstX = state.px;
    state.crackBurstTimer = 1.1;
    state.heroLine = "Stay low, don't stand on that!";
    state.heroLineTimer = 3.2;
    setChapterPopup(state, "TOO HEAVY STANDING! CRACK!", 1.35);
    spawnIceSprayFan(state, state.px, state.py, 1, 9);
    audio?.playBridgeCrack?.();
    return;
  }

  if (keys.has("KeyE") && state.px <= getScarfReachThreshold(state)) {
    interactIceChapter(state, audio, helpers);
  }
}

function stepHeavePull(state, deltaSec, keys, audio, helpers) {
  // Step 1: Tick pull cooldowns and accept rhythmic [Space] or [E] two-handed scarf heaves.
  state.pullCooldown = Math.max(0, state.pullCooldown - deltaSec);
  state.pullAnimTimer = Math.max(0, state.pullAnimTimer - deltaSec);
  state.slipGaspTimer = Math.max(0, state.slipGaspTimer - deltaSec);
  state.pFacing = -1;
  state.pCrouch = false;

  if ((keys.has("Space") || keys.has("KeyE")) && state.pullCooldown <= 0 && state.slipGaspTimer <= 0) {
    triggerHeavePull(state, audio, helpers);
  }
}

function stepSnowbankAfterglow(state, deltaSec, audio, helpers) {
  // Step 1: Play the 8.5s snowbank laugh, frost-breath heart, and warm scarf-wrap signature moment!
  const prevTimer = state.afterglowTimer;
  state.afterglowTimer += deltaSec;
  const elapsed = state.afterglowTimer;

  if (prevTimer < 3.3 && elapsed >= 3.3) {
    state.poppyLine = "Here, take the scarf. Your hands are freezing.";
    state.poppyLineTimer = 2.8;
    audio?.playPet?.();
  }

  if (!state.signatureTriggered && elapsed >= 3.55) {
    state.signatureTriggered = true;
    const effort = getEffortCelebrationLine(helpers?.stats || {}, "ice");
    awardFestivalLight(helpers?.stats, "ice_rescue");
    helpers?.onSignature?.({
      id: "ice_rescue",
      caption: "Off the frozen lake",
      focusX: AFTERGLOW_BANK_X,
      focusY: 184,
      festivalLightId: "ice_rescue",
      hardEarned: effort.hardEarned,
    });
    helpers?.onAwardRibbon?.();
    state.heroLine = effort.line;
    state.heroLineTimer = 3.2;
  }

  if (elapsed >= 6.4) {
    // Step 2: Walk side-by-side eastward with REAL animated footsteps (zero frozen sliding!).
    state.pFacing = 1;
    state.hFacing = 1;
    state.pvx = 52;
    state.hvx = 52;
    state.skatePhase = (state.skatePhase || 0) + deltaSec * 6.8;
    state.px = Math.min(2160, state.px + state.pvx * deltaSec);
    state.hx = state.px - 28;
  } else {
    state.pvx = 0;
    state.hvx = 0;
  }

  if (elapsed >= 8.5 && !state.exiting) {
    state.exiting = true;
  }
}

export function stepIceChapter(state, dt, keys, audio, helpers) {
  if (!state || !state.active) return;

  // Step 1: Handle smooth fade-in/out and Escape breather exit while keeping beatsCleared saved.
  if ((keys?.has("Escape") || keys?.has("ShiftLeft") || keys?.has("ShiftRight")) && !state.exiting && !state.won) {
    state.exiting = true;
    state.aborted = !state.won;
  }
  if (state.exiting) {
    state.fade = Math.min(1, state.fade + dt / 0.45);
    if (state.fade >= 1) state.exitDone = true;
    return;
  }
  state.fade = Math.max(0, state.fade - dt / 0.45);

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  // Step 2: Update timers, particles, and 9-second anti-softlock physics/input watchdog.
  state.animTime += dt;
  state.beatTimer += dt;
  state.spinTimer = Math.max(0, state.spinTimer - dt);
  state.danceTimer = Math.max(0, (state.danceTimer || 0) - dt);
  state.danceCooldown = Math.max(0, (state.danceCooldown || 0) - dt);
  if (state.danceTimer <= 0) state.danceMove = "none";
  if (state.styleComboTimer > 0) {
    state.styleComboTimer = Math.max(0, state.styleComboTimer - dt);
    if (state.styleComboTimer <= 0) state.styleCombo = 0;
  }
  state.auroraBoost = Math.max(0, (state.auroraBoost || 0) - dt * 0.045);
  state.jumpWindupTimer = Math.max(0, state.jumpWindupTimer - dt);
  state.highFiveTimer = Math.max(0, state.highFiveTimer - dt);
  state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  state.crackBurstTimer = Math.max(0, state.crackBurstTimer - dt);
  if ((state.fade || 0) <= 0.18) {
    state.heroLineTimer = Math.max(0, state.heroLineTimer - dt);
    state.poppyLineTimer = Math.max(0, state.poppyLineTimer - dt);
  }
  state.popupTimer = Math.max(0, state.popupTimer - dt);
  stepIceParticles(state, dt);

  const actorProxy = { x: state.px, y: state.py, vx: state.pvx, vy: state.pvy, onGround: state.pOnGround };
  if (guardActorBounds(actorProxy, state.beatCheckpointX, ICE_SURFACE_Y, 16, CHAPTER_WIDTH - 24, 266)) {
    state.px = actorProxy.x;
    state.py = actorProxy.y;
    state.pvx = 0;
    state.pvy = 0;
    state.pOnGround = true;
  }

  if (state.subPhase === "fracture_cutscene") {
    state.watchdogTimer += dt;
    if (state.watchdogTimer > 9.0) {
      state.fractureDone = true;
      state.subPhase = "crawl_rescue";
      state.px = SAFE_EAST_BANK_X;
      state.py = ICE_SURFACE_Y;
      state.hx = HERO_HOLE_X;
      state.hy = 218;
      state.watchdogTimer = 0;
    }
  } else {
    state.watchdogTimer = 0;
  }

  // Step 3: Step current chapter phase and smoothly track horizontal camera + top HUD bar.
  if (state.subPhase === "skating") {
    stepActASkating(state, dt, keys, audio, helpers);
    state.hudTitle = state.beat === 1 ? "STAGE 1/4: AURORA CHIME SKATE" : "STAGE 2/4: THIN-ICE SPIDERWEBS";
    state.hudProgress = Math.min(0.58, Math.max(0.05, (state.px - 90) / 2500));
  } else if (state.subPhase === "fracture_cutscene") {
    stepFractureCutscene(state, dt, audio, helpers);
    state.hudProgress = 0.6;
  } else if (state.subPhase === "crawl_rescue") {
    stepActBRescue(state, dt, keys, audio, helpers);
    const crawlSpan = Math.max(0, (SAFE_EAST_BANK_X - state.px) / 190);
    state.hudProgress = 0.62 + Math.min(0.18, crawlSpan * 0.18);
  } else if (state.subPhase === "heave_pull") {
    stepHeavePull(state, dt, keys, audio, helpers);
    state.hudProgress = 0.8 + (state.pullCount / 3) * 0.14;
  } else if (state.subPhase === "haul_out") {
    stepHaulOut(state, dt, audio, helpers);
    state.hudProgress = 0.94 + Math.min(0.05, (state.haulTimer / 0.95) * 0.05);
  } else if (state.subPhase === "afterglow") {
    stepSnowbankAfterglow(state, dt, audio, helpers);
  }

  // Dynamic cinematic camerawork: velocity look-ahead, gentle dance zoom-in & aerial leap framing!
  const desiredLead = state.subPhase === "skating"
    ? Math.max(-28, Math.min(72, state.pvx * 0.52))
    : 0;
  state.camLeadX = expDamp(state.camLeadX ?? 44, desiredLead, 4.2, dt);
  const focusTargetX = state.subPhase === "fracture_cutscene" || state.subPhase === "crawl_rescue" || state.subPhase === "heave_pull" || state.subPhase === "haul_out"
    ? (state.px + state.hx) * 0.5
    : state.px + state.camLeadX;
  const targetCamX = Math.max(0, Math.min(CHAPTER_WIDTH - 480, focusTargetX - 240));
  state.camX = expDamp(state.camX, targetCamX, 5.8, dt);

  let desiredZoom = 1.0;
  if (state.danceMove && state.danceMove !== "none") {
    const moveObj = FIGURE_DANCE_MOVES.find((mv) => mv.id === state.danceMove);
    desiredZoom = moveObj ? moveObj.zoom : 1.1;
  } else if (state.subPhase === "haul_out") {
    desiredZoom = 1.08;
  } else if (state.subPhase === "afterglow" && state.afterglowTimer < 5.6) {
    desiredZoom = 1.12;
  } else if (!state.pOnGround && state.pvy < -40) {
    desiredZoom = 1.03;
  }
  state.camZoom = expDamp(state.camZoom ?? 1.0, desiredZoom, 4.5, dt);
  const desiredFocusY = !state.pOnGround
    ? Math.max(ICE_SURFACE_Y - 62, Math.min(ICE_SURFACE_Y - 30, state.py - 30))
    : (state.danceMove === "swoop" ? ICE_SURFACE_Y - 44 : ICE_SURFACE_Y - 34);
  state.camFocusY = expDamp(state.camFocusY ?? (ICE_SURFACE_Y - 34), desiredFocusY, 4.8, dt);
  clampChapterActor(state, "px", "py", "pvx", "pvy", { minX: 24, maxX: CHAPTER_WIDTH - 24, minY: ICE_SURFACE_Y - 130, maxY: ICE_SURFACE_Y + 26 }, 96, ICE_SURFACE_Y);
  clampChapterActor(state, "hx", "hy", "hvx", null, { minX: 16, maxX: CHAPTER_WIDTH - 16, minY: ICE_SURFACE_Y - 130, maxY: ICE_SURFACE_Y + 34 }, 72, ICE_SURFACE_Y);
}

function drawTiledLayer(ctx, img, scrollX, destY, virtualW, destH = null) {
  if (!img || !img.width) return;
  const tileW = img.width;
  const drawH = destH ?? img.height;
  const offset = -(((Math.round(scrollX) % tileW) + tileW) % tileW);
  for (let x = offset; x < virtualW + tileW; x += tileW) {
    ctx.drawImage(img, 0, 0, tileW, img.height, x, destY, tileW, drawH);
  }
}

function drawAuroraRibbons(ctx, time, virtualW, flippedY = false, auroraBoost = 0) {
  // Step 1: Soft undulating horizontal aurora veil flaring brighter pink/teal/gold as the couple dances!
  const boostMult = 1 + Math.min(1, auroraBoost || 0) * 1.15;
  const bands = [
    { color: `rgba(140, 224, 210, ${(0.11 * boostMult).toFixed(3)})`, baseY: 36, amp: 8, freq: 0.015, speed: 1.1 },
    { color: `rgba(248, 188, 200, ${(0.085 * boostMult).toFixed(3)})`, baseY: 48, amp: 6, freq: 0.019, speed: 1.45 },
    { color: `rgba(250, 214, 114, ${(0.065 * boostMult).toFixed(3)})`, baseY: 28, amp: 5, freq: 0.012, speed: 0.85 },
  ];
  ctx.save();
  for (const band of bands) {
    ctx.fillStyle = band.color;
    ctx.beginPath();
    const thickness = flippedY ? 10 : 12;
    for (let sx = 0; sx <= virtualW + 8; sx += 8) {
      const wave = Math.sin(sx * band.freq + time * band.speed) * band.amp;
      const topY = flippedY
        ? ICE_SURFACE_Y + 8 + band.baseY * 0.48 - wave * 0.45
        : band.baseY + wave;
      if (sx === 0) ctx.moveTo(sx, topY);
      else ctx.lineTo(sx, topY);
    }
    for (let sx = virtualW + 8; sx >= 0; sx -= 8) {
      const wave = Math.sin(sx * band.freq + time * band.speed) * band.amp;
      const botY = (flippedY
        ? ICE_SURFACE_Y + 8 + band.baseY * 0.48 - wave * 0.45
        : band.baseY + wave) + thickness;
      ctx.lineTo(sx, botY);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSnowPines(ctx, imgs, camX, virtualW, reflected = false) {
  // Step 1: Composite the REAL painted bg_winter.png mountains & snow-dusted pines (upright or mirror-reflected)!
  if (imgs?.bgWinter) {
    ctx.save();
    if (reflected) {
      ctx.translate(0, ICE_SURFACE_Y + 2);
      ctx.scale(1, -0.52);
      ctx.globalAlpha = 0.28;
      drawTiledLayer(ctx, imgs.bgWinter, camX * 0.24, -140, virtualW, 140);
    } else {
      drawTiledLayer(ctx, imgs.bgWinter, camX * 0.24, ICE_SURFACE_Y - 140, virtualW, 140);
    }
    ctx.restore();
    return;
  }
  // Minimal fallback only if bgWinter PNG somehow failed to load.
  for (let worldX = 40; worldX < CHAPTER_WIDTH; worldX += 68) {
    const screenX = Math.round(worldX - camX * 0.55);
    if (screenX < -32 || screenX > virtualW + 32) continue;
    ctx.fillStyle = "#17223d";
    ctx.fillRect(screenX - 2, ICE_SURFACE_Y - 28, 4, 28);
  }
}

function drawFrostBreathHeart(ctx, centerX, topY, time) {
  // Step 1: Curl twin frosty mist clouds inward into a delicate glowing pale-rose heart on the snowbank!
  const pulse = 1 + Math.sin(time * 3.8) * 0.08;
  ctx.save();
  ctx.translate(Math.round(centerX), Math.round(topY));
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = "rgba(255, 244, 226, 0.82)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(-11, -2, -6, -8);
  ctx.quadraticCurveTo(-1, -12, 0, -5);
  ctx.quadraticCurveTo(1, -12, 6, -8);
  ctx.quadraticCurveTo(11, -2, 0, 6);
  ctx.stroke();
  ctx.fillStyle = "rgba(248, 188, 200, 0.36)";
  ctx.fill();
  ctx.restore();
}

function drawIceActors(ctx, state, imgs, styledPoppyImg, time, camX, isReflection, helpers) {
  const poppyScreenX = Math.round(state.px - camX);
  const heroScreenX = Math.round(state.hx - camX);
  const poppySheet = styledPoppyImg || imgs?.poppy;
  const lightCount = helpers?.stats?.memory?.festivalLights?.length || (state.signatureTriggered ? 8 : 6);

  if (!isReflection) {
    drawActorBacklightRim(ctx, poppyScreenX, state.py, 1.0);
    drawActorBacklightRim(ctx, heroScreenX, state.hy, 0.95);
  }

  // Case 1: Dedicated bespoke 96x84 figure-skating key-pose sheets (zero noodle arms, crisp steel blades!).
  const inPairedSkate = state.subPhase === "skating" && state.pOnGround && state.highFiveTimer <= 0;
  if (inPairedSkate) {
    const danceProg = state.danceDuration > 0 ? Math.max(0, Math.min(1, 1 - state.danceTimer / state.danceDuration)) : 0;
    const pairScreenX = Math.round((poppyScreenX + heroScreenX) * 0.5);
    const speedMag = Math.abs(state.pvx || 0);
    // Vary gliding naturally with speed & rhythm (no single metronome loop repeating everywhere!).
    const phrase = Math.floor(time / 4.2) % 3;
    const autoMove = speedMag < 42 ? "arabesque" : (phrase === 2 ? "underarm" : "crossover");
    const activeMove = (state.danceMove && state.danceMove !== "none") ? state.danceMove : autoMove;
    const paceFactor = Math.max(0.14, Math.min(0.42, speedMag / 340));
    const effProg = (state.danceMove && state.danceMove !== "none")
      ? danceProg
      : (((state.skatePhase * paceFactor + Math.sin(time * 0.85) * 0.08) % 1) + 1) % 1;
    drawChoreographedCouple({
      ctx,
      mode: "ice",
      moveName: activeMove,
      moveProgress: effProg,
      time,
      anchorX: pairScreenX,
      groundY: Math.round(state.py),
      sideSign: state.sideSign || 1,
      facingDir: state.pFacing || 1,
      imgs,
      styledPoppyImg,
      isReflection,
      motionState: isReflection ? null : (state.motionState || (state.motionState = createPartnerMotionState())),
    });
    return;
  }

  // Case 1b: Snowbank scarf-wrap afterglow (using rebuilt couple_duet Row 2 col 8..9!)
  const inSnowbankDuet = state.subPhase === "afterglow" && state.afterglowTimer < 6.4;
  if (imgs?.coupleDuet && inSnowbankDuet) {
    const pairScreenX = Math.round((poppyScreenX + heroScreenX) * 0.5);
    const pairFootY = Math.round(state.py);
    const duetCol = state.afterglowTimer < 3.3 ? 8 : 9;
    ctx.save();
    ctx.translate(pairScreenX, isReflection ? ICE_SURFACE_Y + (ICE_SURFACE_Y - pairFootY) + 2 : pairFootY);
    if (isReflection) {
      ctx.scale(1, -0.74);
      ctx.globalAlpha = 0.32;
    }
    ctx.drawImage(imgs.coupleDuet, duetCol * 64, 2 * 56, 64, 56, -32, -50, 64, 56);
    ctx.restore();
    return;
  }

  // Case 2: Draw R. individually (skating fallback, fracture shove, waist-deep in ice hole, or walking out).
  ctx.save();
  const heroDrawY = isReflection ? ICE_SURFACE_Y + (ICE_SURFACE_Y - state.hy) + 2 : Math.round(state.hy);
  ctx.translate(heroScreenX, heroDrawY);
  if (isReflection) {
    ctx.scale(state.hFacing, -0.74);
    ctx.globalAlpha = 0.3;
  } else {
    ctx.scale(state.hFacing, 1);
  }

  const heroInWater = state.subPhase === "crawl_rescue" || state.subPhase === "heave_pull"
    || (state.subPhase === "fracture_cutscene" && state.cutsceneTimer >= 1.15);

  if (heroInWater && !isReflection) {
    // Clip strictly at the ice surface line (y = -12 relative to state.hy = 218) so R.'s chest, scarf, head & raised arms read clearly!
    ctx.beginPath();
    ctx.rect(-34, -58, 68, Math.max(42, 60 - (state.hy - ICE_SURFACE_Y)));
    ctx.clip();
    const shiverOffset = Math.round(Math.sin(time * 26) * 1);
    if (imgs?.coupleDuet) {
      const holeCol = (state.scarfConnected || state.scarfTossTimer > 0) ? 7 : 6;
      ctx.drawImage(imgs.coupleDuet, holeCol * 64, 2 * 56, 64, 56, -32 + shiverOffset, -54, 64, 56);
    } else if (state.subPhase === "haul_out" && imgs?.companionAction) {
    // R. soaring cleanly up out of the hole over the jagged ice lip onto solid snow!
    ctx.rotate(-0.28);
    ctx.drawImage(imgs.companionAction, 3 * 48, 0, 48, 48, -24, -42, 48, 48);
  } else if (state.danceMove === "swoop" && imgs?.companion) {
    ctx.rotate(0.14);
    ctx.drawImage(imgs.companion, 3 * 48, 0, 48, 48, -24, -42, 48, 48);
  } else if (imgs?.companion) {
      ctx.drawImage(imgs.companion, 4 * 48, 0, 48, 48, -24 + shiverOffset, -46, 48, 48);
    }
  } else if (state.highFiveTimer > 0 && imgs?.interactExt) {
    ctx.drawImage(imgs.interactExt, 9 * 48, 3 * 48, 48, 48, -24, -42, 48, 48);
  } else if (state.subPhase === "fracture_cutscene" && state.cutsceneTimer < 1.15 && imgs?.companionAction) {
    ctx.drawImage(imgs.companionAction, 8 * 48, 0, 48, 48, -24, -42, 48, 48);
  } else if (state.subPhase === "haul_out" && imgs?.companionAction) {
    // R. soaring cleanly up out of the hole over the jagged ice lip onto solid snow!
    ctx.rotate(-0.28);
    ctx.drawImage(imgs.companionAction, 3 * 48, 0, 48, 48, -24, -42, 48, 48);
  } else if (state.danceMove === "swoop" && imgs?.companion) {
    ctx.rotate(0.14);
    ctx.drawImage(imgs.companion, 3 * 48, 0, 48, 48, -24, -42, 48, 48);
  } else if (imgs?.companion) {
    const compCol = Math.abs(state.pvx) > 12 ? (1 + (Math.floor(state.skatePhase) % 2)) : 0;
    ctx.rotate(state.subPhase === "skating" ? 0.08 : 0);
    ctx.drawImage(imgs.companion, compCol * 48, 0, 48, 48, -24, -42, 48, 48);
  }
  ctx.restore();

  // Case 3: Draw Poppy individually (belly-crawl, two-handed 25-deg scarf heave, skate leap, or fallback duet).
  ctx.save();
  // Graceful forward curved throw-leap swoop (Poppy arcs cleanly ahead of R., never stacked on his head!).
  const swoopFrac = state.danceMove === "swoop" && state.danceDuration > 0
    ? 1 - state.danceTimer / state.danceDuration
    : 0;
  const swoopArc = state.danceMove === "swoop" ? Math.sin(swoopFrac * Math.PI) : 0;
  const swoopOffsetX = state.danceMove === "swoop" ? Math.round(14 + swoopArc * 12) * state.pFacing : 0;
  const poppyDrawY = isReflection
    ? ICE_SURFACE_Y + (ICE_SURFACE_Y - state.py) + 2
    : Math.round(state.py - swoopArc * 18);
  ctx.translate((state.danceMove === "swoop" ? heroScreenX + swoopOffsetX : poppyScreenX), poppyDrawY);
  if (isReflection) {
    ctx.scale(state.pFacing, -0.74);
    ctx.globalAlpha = 0.32;
  } else {
    ctx.scale(state.pFacing, 1);
  }

  if (state.pCrouch && state.subPhase === "crawl_rescue") {
    if (imgs?.coupleDuet) {
      const crawlCol = 4 + (Math.floor(state.crawlPhase) % 2);
      ctx.drawImage(imgs.coupleDuet, crawlCol * 64, 2 * 56, 64, 56, -32, -50, 64, 56);
    } else if (poppySheet) {
      ctx.scale(1.24, 0.72);
      ctx.drawImage(poppySheet, 0, 4 * 48, 48, 48, -24, -40, 48, 48);
    }
  } else if (state.subPhase === "heave_pull" || state.subPhase === "haul_out") {
    const heaveLean = state.pullAnimTimer > 0 || state.subPhase === "haul_out" ? -0.42 : -0.24;
    ctx.rotate(heaveLean);
    if (imgs?.interactExt) {
      const pullCol = state.pullAnimTimer > 0.25 || state.subPhase === "haul_out" ? 6 : 5;
      ctx.drawImage(imgs.interactExt, pullCol * 48, 2 * 48, 48, 48, -24, -42, 48, 48);
    } else if (poppySheet) {
      ctx.drawImage(poppySheet, 5 * 48, 4 * 48, 48, 48, -24, -42, 48, 48);
    }
    if (!isReflection && state.pullAnimTimer > 0.3) {
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4, -22, 16, 0.2, 2.2);
      ctx.stroke();
    }
  } else if (state.danceMove === "swoop" && poppySheet) {
    // Graceful forward curved ice-skating leap ahead of R. with trailing golden petal arc!
    ctx.rotate(0.26);
    ctx.drawImage(poppySheet, 2 * 48, 3 * 48, 48, 48, -24, -42, 48, 48);
    if (!isReflection) {
      ctx.strokeStyle = "rgba(250, 214, 114, 0.78)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, -4);
      ctx.quadraticCurveTo(-12, 8, 2, -2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(248, 188, 200, 0.68)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-30, -8);
      ctx.quadraticCurveTo(-16, 4, -2, -6);
      ctx.stroke();
    }
  } else if (state.highFiveTimer > 0 && imgs?.interactExt) {
    ctx.drawImage(imgs.interactExt, 9 * 48, 2 * 48, 48, 48, -24, -42, 48, 48);
  } else if (poppySheet) {
    let row = 1;
    let col = Math.floor(state.skatePhase) % 6;
    if (state.spinTimer > 0) {
      row = 4;
      col = 1 + (Math.floor(time * 12) % 4);
    } else if (!state.pOnGround) {
      row = 3;
      col = state.pvy < 0 ? 1 : 3;
      ctx.rotate(Math.sin(state.airSpinAngle || 0) * 0.22);
    } else if (state.afterglowTimer > 0 && state.afterglowTimer < 6.4) {
      row = 4;
      col = state.afterglowTimer < 3.3 ? 7 : 5;
    } else if (Math.abs(state.pvx) <= 10) {
      row = 0;
      col = Math.floor(time * 1.5) % 3;
    }
    ctx.rotate(state.subPhase === "skating" && state.pOnGround ? 0.08 : 0);
    ctx.drawImage(poppySheet, col * 48, row * 48, 48, 48, -24, -42, 48, 48);
  }

  // Never draw the square back-lantern over Poppy's head/ear while she is lying flat belly-crawling!
  if (!isReflection && !(state.pCrouch && state.subPhase === "crawl_rescue")) {
    drawFestivalBackLantern(ctx, lightCount, state.pCrouch, time);
  }
  ctx.restore();
}

export function drawIceChapter(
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
  const drawW = Math.min(virtualW, CHAPTER_WIDTH);
  const camX = Math.max(0, Math.min(Math.max(0, CHAPTER_WIDTH - drawW), Math.round(state.camX + (480 - drawW) * 0.5)));
  const shakeX = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;
  const shakeY = state.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);
  // Dynamic cinematic zoom centered gracefully around the skating pair while keeping HUD sharp!
  const activeDanceProg = state.danceDuration > 0 ? Math.max(0, Math.min(1, 1 - state.danceTimer / state.danceDuration)) : 0;
  const hitZoomBump = state.danceMove && state.danceMove !== "none" && isChoreoFrameStop(state.danceMove, activeDanceProg) ? 0.045 : 0;
  const zoom = (state.camZoom ?? 1.0) + hitZoomBump;
  const focusY = state.camFocusY ?? (ICE_SURFACE_Y - 34);
  if (Math.abs(zoom - 1.0) > 0.002) {
    ctx.translate(virtualW * 0.5, focusY);
    ctx.scale(zoom, zoom);
    ctx.translate(-virtualW * 0.5, -focusY);
  }

  // Step 1: Composite the ORIGINAL moonlit dithered sky, drifting pixel clouds, subtle aurora & bg_winter mountains/pines!
  if (imgs?.skyMoonlit) {
    ctx.drawImage(imgs.skyMoonlit, 0, 0, virtualW, virtualH);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, ICE_SURFACE_Y);
    skyGrad.addColorStop(0, "#0f152a");
    skyGrad.addColorStop(0.58, "#1b284a");
    skyGrad.addColorStop(1, "#2f436e");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, ICE_SURFACE_Y);
  }

  for (let starIdx = 0; starIdx < 24; starIdx++) {
    const sx = ((starIdx * 79 + Math.round(camX * 0.12)) % virtualW + virtualW) % virtualW;
    const sy = 10 + ((starIdx * 37) % 92);
    const twinkle = Math.sin(time * 2.6 + starIdx) > 0.35;
    ctx.fillStyle = twinkle ? "#fff4e2" : "#8ca3d1";
    ctx.fillRect(sx, sy, twinkle && starIdx % 4 === 0 ? 2 : 1, 1);
  }

  if (imgs?.clouds) {
    drawTiledLayer(ctx, imgs.clouds, camX * 0.08 + time * 4, 0, virtualW, virtualH);
  }

  drawAuroraRibbons(ctx, time, virtualW, false, state.auroraBoost || 0);
  drawSnowPines(ctx, imgs, camX, virtualW, false);

  // Rich crystalline glacial frozen lake depth + diagonal moonlight sheen shafts (zero boring flat horizontal stripes!)
  const iceGrad = ctx.createLinearGradient(0, ICE_SURFACE_Y, 0, virtualH);
  iceGrad.addColorStop(0.0, "#7abbd6");
  iceGrad.addColorStop(0.08, "#4c84ad");
  iceGrad.addColorStop(0.36, "#284d78");
  iceGrad.addColorStop(0.75, "#152a4a");
  iceGrad.addColorStop(1.0, "#0b162a");
  ctx.fillStyle = iceGrad;
  ctx.fillRect(0, ICE_SURFACE_Y, virtualW, virtualH - ICE_SURFACE_Y);
  // Frosted crystalline ice-lip highlight
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(0, ICE_SURFACE_Y - 1, virtualW, 1);
  ctx.fillStyle = "#e8f4ff";
  ctx.fillRect(0, ICE_SURFACE_Y, virtualW, 2);
  ctx.fillStyle = "rgba(182, 232, 250, 0.52)";
  ctx.fillRect(0, ICE_SURFACE_Y + 2, virtualW, 2);

  // Diagonal glossy moonlight sheen bands drifting across the frozen surface
  ctx.save();
  ctx.beginPath();
  ctx.rect(Math.max(0, ICE_SHEET_START_X - camX), ICE_SURFACE_Y + 2, ICE_SHEET_END_X - ICE_SHEET_START_X, virtualH - ICE_SURFACE_Y);
  ctx.clip();
  for (let shIdx = 0; shIdx < 9; shIdx++) {
    const sxBase = ((shIdx * 112 - camX * 0.72) % (virtualW + 180) + (virtualW + 180)) % (virtualW + 180) - 90;
    ctx.fillStyle = shIdx % 2 === 0 ? "rgba(218, 240, 255, 0.085)" : "rgba(140, 224, 210, 0.055)";
    ctx.beginPath();
    ctx.moveTo(sxBase, ICE_SURFACE_Y);
    ctx.lineTo(sxBase + 28, ICE_SURFACE_Y);
    ctx.lineTo(sxBase - 22, virtualH);
    ctx.lineTo(sxBase - 50, virtualH);
    ctx.closePath();
    ctx.fill();
  }
  // Trapped frozen underwater air-bubbles & delicate branching deep frost-veins scrolling with the ice sheet!
  for (let bi = 0; bi < 42; bi++) {
    const wx = ICE_SHEET_START_X + 24 + bi * 42;
    const bx = Math.round(wx - camX);
    if (bx < -16 || bx > virtualW + 16) continue;
    const by = ICE_SURFACE_Y + 9 + ((bi * 17) % 44);
    const br = (bi % 5 === 0) ? 3 : (bi % 2 === 0 ? 2 : 1);
    ctx.fillStyle = "rgba(220, 242, 255, 0.24)";
    ctx.fillRect(bx, by, br, br);
    if (bi % 4 === 0) {
      ctx.strokeStyle = "rgba(196, 232, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 2);
      ctx.lineTo(bx + 2, by + 6);
      ctx.lineTo(bx + 12, by + 3);
      ctx.moveTo(bx + 2, by + 6);
      ctx.lineTo(bx + 7, by + 13);
      ctx.stroke();
    }
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(Math.max(0, ICE_SHEET_START_X - camX), ICE_SURFACE_Y, ICE_SHEET_END_X - ICE_SHEET_START_X, virtualH - ICE_SURFACE_Y);
  ctx.clip();
  drawAuroraRibbons(ctx, time, virtualW, true, state.auroraBoost || 0);
  drawSnowPines(ctx, imgs, camX, virtualW, true);
  drawIceActors(ctx, state, imgs, styledPoppyImg, time, camX, true, null);

  // Persistent glowing Figure-8 & Heart patterns carved directly into the mirror ice!
  for (const shape of state.carvedShapes || []) {
    const sx = Math.round(shape.x - camX);
    const fade = Math.max(0, 1 - shape.life / shape.maxLife);
    ctx.save();
    ctx.globalAlpha = fade * 0.85;
    ctx.strokeStyle = shape.kind === "heart" ? "#f8bcc8" : "#fad672";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (shape.kind === "heart") {
      ctx.moveTo(sx, shape.y + 8);
      ctx.bezierCurveTo(sx - 18, shape.y + 2, sx - 16, shape.y - 4, sx, shape.y + 2);
      ctx.bezierCurveTo(sx + 16, shape.y - 4, sx + 18, shape.y + 2, sx, shape.y + 8);
    } else {
      ctx.ellipse(sx - 10, shape.y + 3, 10, 4, 0, 0, Math.PI * 2);
      ctx.moveTo(sx + 20, shape.y + 3);
      ctx.ellipse(sx + 10, shape.y + 3, 10, 4, 0, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Crisp sweeping curved skate-blade etchings (zero boring horizontal bar stripes!)
  for (const trail of state.skateTrails) {
    const alpha = Math.max(0, 0.65 * (1 - trail.life / 1.7));
    ctx.fillStyle = `rgba(240, 248, 255, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(trail.x - camX), Math.round(ICE_SURFACE_Y + 2 + trail.sway * 0.6), 7, 1);
    ctx.fillStyle = `rgba(140, 224, 210, ${(alpha * 0.72).toFixed(2)})`;
    ctx.fillRect(Math.round(trail.hX - camX), Math.round(ICE_SURFACE_Y + 4 - trail.sway * 0.6), 7, 1);
  }
  ctx.restore();

  // Solid snow-capped stone shoreline banks using REAL tiles_world.png Row 5 + ground_strata_stone.png!
  const drawBank = (x0, x1) => {
    for (let wx = x0; wx < x1; wx += 16) {
      const sx = Math.round(wx - camX);
      if (sx < -16 || sx > virtualW + 16) continue;
      const isLeft = wx === x0;
      const isRight = wx + 16 >= x1;
      const col = isLeft ? 4 : isRight ? 7 : 5 + (Math.abs(Math.floor(wx / 16)) % 2);
      if (imgs?.tiles) {
        ctx.drawImage(imgs.tiles, col * 16, 5 * 16, 16, 16, sx, ICE_SURFACE_Y - 3, 16, 16);
      } else {
        ctx.fillStyle = "#dce6f7";
        ctx.fillRect(sx, ICE_SURFACE_Y - 3, 16, 16);
      }
      if (imgs?.groundStrataStone) {
        const subX = (((Math.floor(wx / 16) % 16) + 16) % 16) * 16;
        ctx.drawImage(imgs.groundStrataStone, subX, 0, 16, 64, sx, ICE_SURFACE_Y + 13, 16, 64);
      } else {
        ctx.fillStyle = "#2b323e";
        ctx.fillRect(sx, ICE_SURFACE_Y + 13, 16, 64);
      }
    }
  };
  drawBank(0, ICE_SHEET_START_X);
  drawBank(ICE_SHEET_END_X, CHAPTER_WIDTH);

  // East Shrine real stone lantern & shrine arch welcoming her off the ice!
  const shrineArchX = Math.round(2180 - camX);
  if (shrineArchX > -90 && shrineArchX < virtualW + 90 && imgs?.shrineArch) {
    ctx.drawImage(imgs.shrineArch, shrineArchX - 56, ICE_SURFACE_Y - 103);
  }
  const shrinePostX = Math.round(2120 - camX);
  if (shrinePostX > -40 && shrinePostX < virtualW + 40) {
    if (imgs?.lantern) {
      ctx.drawImage(imgs.lantern, shrinePostX - 24, ICE_SURFACE_Y - 46);
    } else {
      ctx.fillStyle = "#2b334a";
      ctx.fillRect(shrinePostX - 3, ICE_SURFACE_Y - 38, 6, 36);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(shrinePostX - 4, ICE_SURFACE_Y - 44, 8, 6);
    }
    const glow = ctx.createRadialGradient(shrinePostX, ICE_SURFACE_Y - 26, 2, shrinePostX, ICE_SURFACE_Y - 26, 28);
    glow.addColorStop(0, "rgba(250, 214, 114, 0.36)");
    glow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(shrinePostX, ICE_SURFACE_Y - 26, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Step 3: Handcrafted Aurora Chime Gates (shimmering frosted light curtains + snow-rimmed pads, zero flat yellow ovals!)
  for (const ring of AURORA_CHIME_RINGS) {
    const rx = Math.round(ring.x - camX);
    if (rx < -44 || rx > virtualW + 44) continue;
    const cleared = state.ringsCleared[ring.index];
    ctx.save();
    // Vertical translucent northern-lights curtain ribbon rising from the ice pad
    const curtainH = cleared ? 26 : 56 + Math.sin(time * 3.5 + ring.index) * 5;
    const curGrad = ctx.createLinearGradient(0, ICE_SURFACE_Y - curtainH, 0, ICE_SURFACE_Y);
    if (cleared) {
      curGrad.addColorStop(0, "rgba(140, 224, 210, 0)");
      curGrad.addColorStop(1, "rgba(140, 224, 210, 0.22)");
    } else {
      curGrad.addColorStop(0, "rgba(250, 214, 114, 0)");
      curGrad.addColorStop(0.45, "rgba(140, 224, 210, 0.24)");
      curGrad.addColorStop(1, "rgba(250, 214, 114, 0.42)");
    }
    ctx.fillStyle = curGrad;
    ctx.fillRect(rx - 18, ICE_SURFACE_Y - curtainH, 36, curtainH);
    // Frosted glowing crystalline chime rune posts flanking the ice pad
    for (const sideOff of [-20, 18]) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(rx + sideOff - 2, ICE_SURFACE_Y - 12, 6, 13);
      ctx.fillStyle = cleared ? "#8ce0d2" : "#fad672";
      ctx.fillRect(rx + sideOff - 1, ICE_SURFACE_Y - 11, 4, 9);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(rx + sideOff, ICE_SURFACE_Y - 10, 2, 4);
    }
    // Crisp scalloped ice-shimmer pad flush on the lake surface
    ctx.fillStyle = cleared ? "rgba(140, 224, 210, 0.45)" : "rgba(250, 214, 114, 0.72)";
    ctx.fillRect(rx - 18, ICE_SURFACE_Y, 36, 2);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(rx - 12, ICE_SURFACE_Y + 1, 24, 1);
    if (!cleared && (!state.danceMove || state.danceMove === "none") && Math.abs(state.px - ring.x) < 62 && drawPixelText) {
      drawPixelText(ctx, rx - 14, ICE_SURFACE_Y - 68, "E DANCE", "#fad672", "#1b1224");
    }
    ctx.restore();
  }

  // Sculpted powdery snow-drift jump ramps (shaded blue underside, bright moonlit lip, pine sprigs & dotted arc!)
  for (const ramp of SNOW_DRIFT_RAMPS) {
    const rampX = Math.round(ramp.x - camX);
    if (rampX < -52 || rampX > virtualW + 52) continue;
    ctx.fillStyle = "#1b1224";
    ctx.beginPath();
    ctx.moveTo(rampX - 24, ICE_SURFACE_Y + 2);
    ctx.quadraticCurveTo(rampX - 2, ICE_SURFACE_Y - 2, rampX + 16, ICE_SURFACE_Y - 14);
    ctx.lineTo(rampX + 20, ICE_SURFACE_Y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#9ab8dc";
    ctx.beginPath();
    ctx.moveTo(rampX - 22, ICE_SURFACE_Y + 1);
    ctx.quadraticCurveTo(rampX - 2, ICE_SURFACE_Y - 1, rampX + 15, ICE_SURFACE_Y - 12);
    ctx.lineTo(rampX + 18, ICE_SURFACE_Y + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f2f8ff";
    ctx.beginPath();
    ctx.moveTo(rampX - 22, ICE_SURFACE_Y + 1);
    ctx.quadraticCurveTo(rampX - 3, ICE_SURFACE_Y - 2, rampX + 15, ICE_SURFACE_Y - 12);
    ctx.lineTo(rampX + 12, ICE_SURFACE_Y - 4);
    ctx.lineTo(rampX - 18, ICE_SURFACE_Y + 1);
    ctx.closePath();
    ctx.fill();
    // Little twinkling guide dots arcing up toward the ramp flight crystal
    ctx.fillStyle = "rgba(250, 214, 114, 0.72)";
    for (let di = 1; di <= 3; di++) {
      ctx.fillRect(rampX + 16 + di * 9, ICE_SURFACE_Y - 16 - Math.round(Math.sin(di * 0.8) * 14), 2, 2);
    }
  }

  for (const crackPatch of THIN_ICE_CRACKS) {
    const cx = Math.round(crackPatch.x - camX);
    if (cx < -48 || cx > virtualW + 48) continue;
    const dist = Math.abs(state.px - crackPatch.x);
    ctx.fillStyle = "rgba(17, 22, 42, 0.72)";
    ctx.fillRect(cx - 22, ICE_SURFACE_Y, 44, 7);
    ctx.strokeStyle = dist < 74 ? "#fad672" : "#b9ccf0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 20, ICE_SURFACE_Y + 3);
    ctx.lineTo(cx - 5, ICE_SURFACE_Y + 1);
    ctx.lineTo(cx + 8, ICE_SURFACE_Y + 5);
    ctx.lineTo(cx + 20, ICE_SURFACE_Y + 2);
    ctx.moveTo(cx - 4, ICE_SURFACE_Y + 1);
    ctx.lineTo(cx + 3, ICE_SURFACE_Y + 7);
    ctx.stroke();
  }

  // Progressive hairline crack buildup right beneath their skates during fracture_cutscene!
  if (state.subPhase === "fracture_cutscene" && (state.crackBuildProg || 0) > 0.02 && state.cutsceneTimer < 2.75) {
    const prog = Math.min(1, state.crackBuildProg);
    const originX = Math.round(HERO_HOLE_X - camX);
    const span = Math.round(14 + prog * 72);
    ctx.save();
    ctx.strokeStyle = prog > 0.65 ? "#fff4e2" : "#b9ccf0";
    ctx.lineWidth = prog > 0.72 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(originX - span, ICE_SURFACE_Y + 2);
    ctx.lineTo(originX - span * 0.4, ICE_SURFACE_Y + 5);
    ctx.lineTo(originX, ICE_SURFACE_Y + 1);
    ctx.lineTo(originX + span * 0.45, ICE_SURFACE_Y + 6);
    ctx.lineTo(originX + span, ICE_SURFACE_Y + 2);
    if (prog > 0.35) {
      ctx.moveTo(originX - 8, ICE_SURFACE_Y + 2);
      ctx.lineTo(originX - 18, ICE_SURFACE_Y + 11 * prog);
      ctx.moveTo(originX + 10, ICE_SURFACE_Y + 3);
      ctx.lineTo(originX + 20, ICE_SURFACE_Y + 12 * prog);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Act B groaning thin-ice sheet veins (1645..1830) and shattered water hole around hx = 1610
  if (state.subPhase !== "skating" && state.subPhase !== "fracture_cutscene") {
    const holeScreenX = Math.round(HERO_HOLE_X - camX);
    ctx.strokeStyle = "rgba(220, 234, 255, 0.55)";
    ctx.beginPath();
    for (let vx = 1648; vx < 1828; vx += 26) {
      const svx = Math.round(vx - camX);
      ctx.moveTo(svx, ICE_SURFACE_Y + 1);
      ctx.lineTo(svx + 12, ICE_SURFACE_Y + 5);
      ctx.lineTo(svx + 22, ICE_SURFACE_Y + 2);
    }
    ctx.stroke();

    // Dark icy water hole + organic jagged 16-bit ice-shard rim (zero smooth oval!)
    ctx.fillStyle = "#101b36";
    ctx.beginPath();
    ctx.ellipse(holeScreenX, ICE_SURFACE_Y + 4, 27, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#dceafa";
    for (const [dx, dy, w, h] of [[-29, 0, 9, 4], [-21, 5, 11, 3], [-8, 7, 14, 3], [8, 6, 12, 3], [21, 1, 9, 4], [-18, -2, 8, 2], [10, -2, 8, 2]]) {
      ctx.fillRect(holeScreenX + dx, ICE_SURFACE_Y + dy, w, h);
    }
    ctx.fillStyle = "#1b1224";
    for (const [dx, dy, w] of [[-29, 4, 9], [-21, 8, 11], [-8, 10, 14], [8, 9, 12], [21, 5, 9]]) {
      ctx.fillRect(holeScreenX + dx, ICE_SURFACE_Y + dy, w, 1);
    }

    if (state.crackBurstTimer > 0) {
      const burstX = Math.round(state.crackBurstX - camX);
      ctx.strokeStyle = "#fff4e2";
      ctx.beginPath();
      for (let ray = 0; ray < 6; ray++) {
        const ang = (ray / 6) * Math.PI;
        ctx.moveTo(burstX, ICE_SURFACE_Y + 2);
        ctx.lineTo(burstX + Math.cos(ang) * 20, ICE_SURFACE_Y + 2 + Math.sin(ang) * 8);
      }
      ctx.stroke();
    }

    // Tier 2 wooden broom slid halfway across the ice to x = 1755!
    if (state.broomExtended) {
      const broomLeft = Math.round(1632 - camX);
      const broomRight = Math.round(1755 - camX);
      ctx.strokeStyle = "#c89442";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(broomLeft, ICE_SURFACE_Y - 1);
      ctx.lineTo(broomRight, ICE_SURFACE_Y - 2);
      ctx.stroke();
      ctx.fillStyle = "#e5a038";
      ctx.fillRect(broomLeft - 6, ICE_SURFACE_Y - 4, 8, 5);
    }
  }

  // Cozy handcrafted winter festival props: detailed snowman, tapered slalom pennants, cedar lantern arches, real frost crystals & animated penguins!
  const snowmanX = Math.round(760 - camX);
  if (snowmanX > -28 && snowmanX < virtualW + 28) {
    // Grounded snow base pile + twig arms + coal smile + earmuffs/scarf + glowing lantern!
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(snowmanX - 12, ICE_SURFACE_Y - 2, 24, 4);
    ctx.fillRect(snowmanX - 9, ICE_SURFACE_Y - 14, 18, 13);
    ctx.fillRect(snowmanX - 7, ICE_SURFACE_Y - 25, 14, 12);
    ctx.fillStyle = "#d4e4f7";
    ctx.fillRect(snowmanX - 8, ICE_SURFACE_Y - 13, 16, 11);
    ctx.fillRect(snowmanX - 6, ICE_SURFACE_Y - 24, 12, 10);
    ctx.fillStyle = "#fff8ee";
    ctx.fillRect(snowmanX - 7, ICE_SURFACE_Y - 13, 11, 8);
    ctx.fillRect(snowmanX - 5, ICE_SURFACE_Y - 24, 9, 7);
    // Cozy crimson scarf & top-hat band
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(snowmanX - 7, ICE_SURFACE_Y - 14, 14, 3);
    ctx.fillRect(snowmanX + 3, ICE_SURFACE_Y - 12, 4, 7);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(snowmanX + 4, ICE_SURFACE_Y - 6, 2, 1);
    ctx.fillStyle = "#2b2540";
    ctx.fillRect(snowmanX - 8, ICE_SURFACE_Y - 26, 16, 3);
    ctx.fillRect(snowmanX - 5, ICE_SURFACE_Y - 33, 10, 7);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(snowmanX - 5, ICE_SURFACE_Y - 28, 10, 2);
    // Coal eyes, buttons, carrot nose & twig arm holding warm amber lantern
    ctx.fillStyle = "#f26b4a";
    ctx.fillRect(snowmanX - 1, ICE_SURFACE_Y - 19, 5, 2);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(snowmanX - 4, ICE_SURFACE_Y - 22, 2, 2);
    ctx.fillRect(snowmanX + 1, ICE_SURFACE_Y - 22, 2, 2);
    ctx.fillRect(snowmanX - 1, ICE_SURFACE_Y - 9, 2, 2);
    ctx.fillRect(snowmanX - 1, ICE_SURFACE_Y - 5, 2, 2);
    ctx.fillRect(snowmanX - 14, ICE_SURFACE_Y - 14, 6, 2);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(snowmanX - 16, ICE_SURFACE_Y - 11, 4, 5);
    const smGlow = ctx.createRadialGradient(snowmanX - 14, ICE_SURFACE_Y - 9, 1, snowmanX - 14, ICE_SURFACE_Y - 9, 16);
    smGlow.addColorStop(0, "rgba(250, 214, 114, 0.34)");
    smGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = smGlow;
    ctx.beginPath(); ctx.arc(snowmanX - 14, ICE_SURFACE_Y - 9, 16, 0, Math.PI * 2); ctx.fill();
  }
  for (const flag of state.slalomFlags || []) {
    const fx = Math.round(flag.x - camX);
    if (fx < -26 || fx > virtualW + 26) continue;
    const wave = Math.sin(time * 7 + flag.x * 0.1) * (2.5 + flag.whip * 6);
    // Snowy mound base + banded cedar pole + waving tapered swallow-tail cloth pennant!
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(fx - 5, ICE_SURFACE_Y - 2, 11, 4);
    ctx.fillStyle = "#eef6ff";
    ctx.fillRect(fx - 4, ICE_SURFACE_Y - 1, 9, 2);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(fx - 2, ICE_SURFACE_Y - 28, 4, 27);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(fx - 1, ICE_SURFACE_Y - 27, 2, 26);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(fx - 2, ICE_SURFACE_Y - 30, 4, 3);
    // Tapered waving pennant cloth with 1px dark outline & cream stripe
    ctx.fillStyle = "#1b1224";
    ctx.beginPath();
    ctx.moveTo(fx + 1, ICE_SURFACE_Y - 27);
    ctx.lineTo(fx + 19, ICE_SURFACE_Y - 24 + wave * 0.4);
    ctx.lineTo(fx + 13, ICE_SURFACE_Y - 21 + wave * 0.25);
    ctx.lineTo(fx + 19, ICE_SURFACE_Y - 17 + wave * 0.5);
    ctx.lineTo(fx + 1, ICE_SURFACE_Y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = flag.color;
    ctx.beginPath();
    ctx.moveTo(fx + 1, ICE_SURFACE_Y - 26);
    ctx.lineTo(fx + 17, ICE_SURFACE_Y - 23 + wave * 0.4);
    ctx.lineTo(fx + 11, ICE_SURFACE_Y - 21 + wave * 0.25);
    ctx.lineTo(fx + 17, ICE_SURFACE_Y - 18 + wave * 0.5);
    ctx.lineTo(fx + 1, ICE_SURFACE_Y - 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(fx + 2, ICE_SURFACE_Y - 22, 6, 1);
  }
  for (const bell of state.archBells || []) {
    const bx = Math.round(bell.x - camX);
    if (bx < -56 || bx > virtualW + 56) continue;
    const archTop = bell.y - 38;
    // Heavy handcrafted snow-capped winter cedar festival arch anchored into carved stone plinths!
    for (const side of [-26, 20]) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(bx + side - 1, ICE_SURFACE_Y - 10, 10, 12);
      ctx.fillStyle = "#4d5268";
      ctx.fillRect(bx + side, ICE_SURFACE_Y - 9, 8, 10);
      ctx.fillStyle = "#eef6ff";
      ctx.fillRect(bx + side - 1, ICE_SURFACE_Y - 11, 10, 3);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(bx + side + 1, archTop + 2, 6, ICE_SURFACE_Y - archTop - 10);
      ctx.fillStyle = "#7a3b34";
      ctx.fillRect(bx + side + 2, archTop + 3, 4, ICE_SURFACE_Y - archTop - 12);
      ctx.fillStyle = "#a85446";
      ctx.fillRect(bx + side + 2, archTop + 3, 1, ICE_SURFACE_Y - archTop - 12);
    }
    // Sweeping double-beam cedar eave topped with fresh glistening snow cap!
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(bx - 32, archTop, 64, 7);
    ctx.fillRect(bx - 28, archTop + 9, 56, 4);
    ctx.fillStyle = "#7a3b34";
    ctx.fillRect(bx - 31, archTop + 1, 62, 5);
    ctx.fillRect(bx - 27, archTop + 10, 54, 2);
    ctx.fillStyle = "#f2f8ff";
    ctx.fillRect(bx - 33, archTop - 2, 66, 3);
    ctx.fillStyle = "#c8dff5";
    ctx.fillRect(bx - 32, archTop + 1, 64, 1);
    // Twin warm paper eaves lanterns reflecting softly into the mirror lake below!
    for (const lxOff of [-22, 22]) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(bx + lxOff - 3, archTop + 11, 7, 9);
      ctx.fillStyle = "#f2a65a";
      ctx.fillRect(bx + lxOff - 2, archTop + 12, 5, 7);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(bx + lxOff - 1, archTop + 13, 3, 4);
      const lGlow = ctx.createRadialGradient(bx + lxOff, archTop + 16, 1, bx + lxOff, archTop + 16, 16);
      lGlow.addColorStop(0, "rgba(250, 214, 114, 0.34)");
      lGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = lGlow;
      ctx.beginPath(); ctx.arc(bx + lxOff, archTop + 16, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(250, 214, 114, 0.14)";
      ctx.fillRect(bx + lxOff - 4, ICE_SURFACE_Y + 2, 8, 22);
    }
    // Swaying real wind_bell.png sprite (or brass bell fallback) hanging from the center beam!
    ctx.save();
    ctx.translate(bx, archTop + 11);
    ctx.rotate(bell.sway * 0.25);
    if (imgs?.windBell) {
      const bf = bell.rung ? (Math.floor(time * 8) % 2) : 0;
      ctx.drawImage(imgs.windBell, bf * 16, 0, 16, 24, -8, 2, 16, 24);
    } else {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-1, 0, 2, 18);
      ctx.fillRect(-6, 17, 12, 10);
      ctx.fillStyle = bell.rung ? "#fad672" : "#e59638";
      ctx.fillRect(-5, 18, 10, 8);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(-1, 27, 2, 6);
    }
    ctx.restore();
  }
  for (const star of state.iceStars || []) {
    if (star.collected) continue;
    const sx = Math.round(star.x - camX);
    if (sx < -20 || sx > virtualW + 20) continue;
    const sy = Math.round(star.y + Math.sin(time * 4.2 + star.x * 0.08) * 3);
    const cGlow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 12);
    cGlow.addColorStop(0, "rgba(182, 232, 250, 0.48)");
    cGlow.addColorStop(1, "rgba(182, 232, 250, 0)");
    ctx.fillStyle = cGlow;
    ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
    if (imgs?.collectCrystal) {
      ctx.drawImage(imgs.collectCrystal, sx - 10, sy - 12);
    } else {
      ctx.fillStyle = "#1b1224";
      ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 5, sy); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 5, sy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#8ce0d2";
      ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx - 3, sy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(sx - 1, sy - 2, 2, 2);
    }
  }
  for (const pg of state.icePenguins || []) {
    const px = Math.round(pg.x - camX);
    if (px < -24 || px > virtualW + 24) continue;
    const sliding = pg.slideTimer > 0;
    const flap = Math.round(Math.sin(time * 10 + pg.x) * 1.5);
    ctx.fillStyle = "#1b1224";
    if (sliding) {
      ctx.fillRect(px - 8, ICE_SURFACE_Y - 7, 16, 7);
      ctx.fillStyle = "#2b3248";
      ctx.fillRect(px - 7, ICE_SURFACE_Y - 6, 14, 5);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(px - 5, ICE_SURFACE_Y - 3, 10, 2);
      ctx.fillStyle = "#f26b4a";
      ctx.fillRect(px + 7, ICE_SURFACE_Y - 5, 4, 2);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(px - 1, ICE_SURFACE_Y - 6, 3, 2);
    } else {
      const bob = Math.round(Math.abs(Math.sin(time * 4.5 + pg.x)) * 1);
      ctx.fillRect(px - 5, ICE_SURFACE_Y - 14 - bob, 10, 14);
      ctx.fillStyle = "#2b3248";
      ctx.fillRect(px - 4, ICE_SURFACE_Y - 13 - bob, 8, 12);
      ctx.fillStyle = "#fff8ee";
      ctx.fillRect(px - 3, ICE_SURFACE_Y - 9 - bob, 6, 7);
      ctx.fillStyle = "#2b3248";
      ctx.fillRect(px - 6, ICE_SURFACE_Y - 9 - bob + flap, 2, 5);
      ctx.fillRect(px + 4, ICE_SURFACE_Y - 9 - bob - flap, 2, 5);
      ctx.fillStyle = "#f26b4a";
      ctx.fillRect(px - 1, ICE_SURFACE_Y - 11 - bob, 3, 2);
      ctx.fillRect(px - 3, ICE_SURFACE_Y - 2, 3, 2);
      ctx.fillRect(px + 1, ICE_SURFACE_Y - 2, 3, 2);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(px - 4, ICE_SURFACE_Y - 9 - bob, 8, 2);
    }
  }

  // Also show shattered hole during final collapse beat of fracture_cutscene (t >= 2.75s)!
  if (state.subPhase === "fracture_cutscene" && state.cutsceneTimer >= 2.75) {
    const holeScreenX = Math.round(HERO_HOLE_X - camX);
    ctx.fillStyle = "#101b36";
    ctx.beginPath();
    ctx.ellipse(holeScreenX, ICE_SURFACE_Y + 4, 27, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#dceafa";
    for (const [dx, dy, w, h] of [[-29, 0, 9, 4], [-21, 5, 11, 3], [-8, 7, 14, 3], [8, 6, 12, 3], [21, 1, 9, 4]]) {
      ctx.fillRect(holeScreenX + dx, ICE_SURFACE_Y + dy, w, h);
    }
  }

  // Soft radial stage dimming during active figure-dance moves & snowbank afterglow so silhouettes pop!
  const iceCoupleX = Math.round(((state.px + state.hx) * 0.5) - camX);
  const showDanceFx = (state.subPhase === "skating" && state.danceMove && state.danceMove !== "none") || state.subPhase === "afterglow";
  if (showDanceFx) {
    ctx.save();
    const dimGrad = ctx.createRadialGradient(iceCoupleX, state.py - 28, 36, iceCoupleX, state.py - 28, 175);
    dimGrad.addColorStop(0, "rgba(12, 18, 38, 0.0)");
    dimGrad.addColorStop(0.55, "rgba(12, 18, 38, 0.22)");
    dimGrad.addColorStop(1, "rgba(10, 14, 30, 0.40)");
    ctx.fillStyle = dimGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
    ctx.restore();
  }

  // GPU WebGL iridescent aurora curtains, moonlight shafts, bloom halo & shockwave pulse (restrained during rescue)!
  const iceIntensity = showDanceFx
    ? Math.min(1.15, 0.40 + (state.styleCombo || 0) * 0.12 + (state.auroraBoost || 0) * 0.40 + (state.subPhase === "afterglow" ? 0.35 : 0))
    : 0.28;
  const icePulse = state.spinTimer > 0 && state.danceDuration > 0
    ? Math.max(0, Math.min(1, 1 - state.danceTimer / state.danceDuration))
    : 0;
  renderDanceGpuAtmosphere(ctx, {
    virtualW,
    virtualH,
    coupleX: iceCoupleX,
    coupleY: Math.round(state.py - 20),
    mode: "ice",
    time,
    intensity: iceIntensity,
    pulse: icePulse,
    freeze: state.danceMove === "fig8" || state.danceMove === "starlight_cradle" || state.subPhase === "afterglow" ? 0.72 : 0,
  });

  // Back stardust silk helix ONLY during active skating dance moves or snowbank afterglow (ZERO swirls during rescue!).
  if (showDanceFx) {
    drawEtherealMagicVortex(ctx, {
      coupleX: iceCoupleX,
      groundY: Math.round(state.py),
      mode: "ice",
      time,
      intensity: iceIntensity,
      layer: "back",
    });
  }

  // Step 4: Draw R. and Poppy upright above the mirror ice, plus the taut crimson-gold scarf arc!
  drawIceActors(ctx, state, imgs, styledPoppyImg, time, camX, false, { stats: null });

  // Front orbiting glacial star-pearls ONLY during active skating dance moves or snowbank afterglow!
  if (showDanceFx) {
    drawEtherealMagicVortex(ctx, {
      coupleX: iceCoupleX,
      groundY: Math.round(state.py),
      mode: "ice",
      time,
      intensity: iceIntensity,
      layer: "front",
    });
  }

  if (state.scarfTossTimer > 0 || state.subPhase === "heave_pull" || state.subPhase === "haul_out") {
    const tossProgress = state.scarfTossTimer > 0 ? 1 - state.scarfTossTimer / 0.55 : 1;
    const startX = Math.round(state.px - 8 - camX);
    const startY = Math.round(state.py - (state.pCrouch ? 10 : 22));
    const targetX = Math.round(state.hx + 8 - camX);
    const targetY = Math.round(state.hy - 24);
    const curEndX = Math.round(startX + (targetX - startX) * tossProgress);
    const curEndY = Math.round(startY + (targetY - startY) * tossProgress);
    const sag = state.subPhase === "heave_pull" ? (state.pullAnimTimer > 0 ? -2 : 4) : -14 * Math.sin(tossProgress * Math.PI);

    ctx.save();
    ctx.strokeStyle = "#d83e3b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo((startX + curEndX) * 0.5, (startY + curEndY) * 0.5 + sag, curEndX, curEndY);
    ctx.stroke();
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // Mid-mission high-five star burst between palms!
  if (state.highFiveTimer > 0) {
    const starX = Math.round((state.px + state.hx) * 0.5 - camX);
    const starY = ICE_SURFACE_Y - 28;
    ctx.fillStyle = "#fad672";
    ctx.fillRect(starX - 7, starY - 1, 14, 2);
    ctx.fillRect(starX - 1, starY - 7, 2, 14);
  }

  // Twin frost-breath heart & 1.5x outlined emotes during snowbank afterglow / key beats
  const poppyScreenX = Math.round(state.px - camX);
  const heroScreenX = Math.round(state.hx - camX);
  if (state.subPhase === "afterglow" && state.afterglowTimer < 6.2) {
    drawFrostBreathHeart(ctx, (poppyScreenX + heroScreenX) * 0.5, ICE_SURFACE_Y - 46, time);
    // Clean sparkling golden stars instead of odd pink-dot emote frame!
    for (let si = 0; si < 4; si++) {
      const spX = Math.round((poppyScreenX + heroScreenX) * 0.5 + Math.cos(time * 3.1 + si * 1.6) * 20);
      const spY = Math.round(ICE_SURFACE_Y - 50 - Math.sin(time * 2.4 + si * 1.2) * 10);
      ctx.fillStyle = si % 2 === 0 ? "#fad672" : "#f8bcc8";
      ctx.fillRect(spX - 1, spY, 3, 1);
      ctx.fillRect(spX, spY - 1, 1, 3);
    }
  } else if (state.slipGaspTimer > 0) {
    drawOutlinedEmote15x(ctx, imgs?.emotes, 3, heroScreenX, state.hy - 64);
  } else if (state.spinTimer > 0.2) {
    drawOutlinedEmote15x(ctx, imgs?.emotes, 2, poppyScreenX, state.py - 68);
  }

  // Step 5: Render ice spray particles, aurora crystals, crisp world prompts, and dialogue bubbles.
  for (const pt of state.sprayParticles) {
    ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x - camX), Math.round(pt.y), pt.size, pt.size);
  }
  for (const crystal of state.crystalParticles) {
    ctx.globalAlpha = Math.max(0, 1 - crystal.life / crystal.maxLife);
    ctx.fillStyle = crystal.color;
    ctx.fillRect(Math.round(crystal.x - camX), Math.round(crystal.y), crystal.size, crystal.size);
  }
  // Gentle drifting snowfall reacting subtly to skating speed!
  for (let fi = 0; fi < 28; fi++) {
    const fx = (((fi * 73 - camX * (0.35 + (fi % 3) * 0.2) - time * (12 + (fi % 4) * 5)) % virtualW) + virtualW) % virtualW;
    const fy = (((fi * 41 + time * (18 + (fi % 3) * 9)) % virtualH) + virtualH) % virtualH;
    ctx.fillStyle = fi % 3 === 0 ? "rgba(255, 248, 238, 0.72)" : "rgba(206, 228, 255, 0.45)";
    ctx.fillRect(Math.round(fx), Math.round(fy), fi % 4 === 0 ? 2 : 1, fi % 4 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
  ctx.restore(); // Close zoomed world transform so HUD pills, legends & bubbles render razor-sharp at 1:1!

  const toScreenX = (worldScreenX) => Math.round((worldScreenX - virtualW * 0.5) * zoom + virtualW * 0.5 + shakeX);
  const toScreenY = (worldScreenY) => Math.round((worldScreenY - focusY) * zoom + focusY + shakeY);
  const hudPoppyX = toScreenX(poppyScreenX);
  const hudHeroX = toScreenX(heroScreenX);

  if (drawPixelText) {
    // Top chapter stage pill
    const banner = state.hudTitle || ICE_GATE.title;
    const pillW = banner.length * 4 + 14;
    const pillX = Math.round((virtualW - pillW) * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.88)";
    ctx.fillRect(pillX, 8, pillW, 13);
    ctx.strokeStyle = "#fad672";
    ctx.strokeRect(pillX + 0.5, 8.5, pillW - 1, 12);
    drawPixelText(ctx, pillX + 7, 12, banner, "#fff4e2", "#1b1224");

    if (state.subPhase === "crawl_rescue" && state.knockbackTimer <= 0) {
      const reachX = getScarfReachThreshold(state);
      const promptText = state.px <= reachX
        ? "E THROW SCARF"
        : (!state.pCrouch ? "HOLD S BELLY CRAWL" : "CRAWL WEST TO R.");
      const pw = promptText.length * 4 + 10;
      const pxBox = Math.round(hudPoppyX - pw * 0.5);
      const pyBox = toScreenY(ICE_SURFACE_Y - (state.pCrouch ? 38 : 56));
      ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
      ctx.fillRect(pxBox, pyBox, pw, 11);
      ctx.strokeStyle = state.px <= reachX ? "#fad672" : "#8ce0d2";
      ctx.strokeRect(pxBox + 0.5, pyBox + 0.5, pw - 1, 10);
      drawPixelText(ctx, pxBox + 5, pyBox + 3, promptText, "#fad672", "#1b1224");
    } else if (state.subPhase === "heave_pull") {
      const pullLabel = `SPACE/E PULL! ${Math.min(3, state.pullCount + 1)}/3`;
      const pw = pullLabel.length * 4 + 10;
      const pxBox = Math.round(hudPoppyX - pw * 0.5);
      const pyBox = toScreenY(ICE_SURFACE_Y - 58);
      ctx.fillStyle = "rgba(24, 16, 34, 0.94)";
      ctx.fillRect(pxBox, pyBox, pw, 11);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(pxBox + 0.5, pyBox + 0.5, pw - 1, 10);
      drawPixelText(ctx, pxBox + 5, pyBox + 3, pullLabel, "#fad672", "#1b1224");
    }

    if (state.popupTimer > 0 && state.popupBanner) {
      const popX = Math.round((virtualW - state.popupBanner.length * 4) * 0.5);
      drawPixelText(ctx, popX, 26, state.popupBanner, "#fad672", "#1b1224");
    }
    if (state.subPhase === "skating") {
      if ((state.styleCombo || 0) >= 2) {
        const flowTxt = `FLOW x${Math.min(5, state.styleCombo)}`;
        const fw = flowTxt.length * 4 + 12;
        ctx.fillStyle = "rgba(24, 16, 34, 0.9)";
        ctx.fillRect(virtualW - fw - 10, 8, fw, 12);
        ctx.strokeStyle = "#8ce0d2";
        ctx.strokeRect(virtualW - fw - 9.5, 8.5, fw - 1, 11);
        drawPixelText(ctx, virtualW - fw - 4, 12, flowTxt, "#8ce0d2", "#1b1224");
      }
      const isTouch = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
      const skateHint = isTouch
        ? "D-PAD CARVE   A FIGURE DANCE   UP AXEL"
        : "[A/D] CARVE   [SPACE] AXEL   [E] DANCE / AIR SPIN";
      drawPixelText(ctx, Math.round((virtualW - skateHint.length * 4) * 0.5), virtualH - 12, skateHint, "#dde8ff", "#1b1224");
    }
  }

  if (Array.isArray(activeBubbles) && (state.fade || 0) <= 0.18) {
    if (state.heroLine && state.heroLineTimer > 0) {
      activeBubbles.push({
        name: yourName || "R.",
        text: state.heroLine,
        screenX: hudHeroX,
        headY: toScreenY(state.hy - 70),
        dist: 0,
        priority: -3,
      });
    } else if (state.poppyLine && state.poppyLineTimer > 0) {
      activeBubbles.push({
        name: herName || "Poppy",
        text: state.poppyLine,
        screenX: hudPoppyX,
        headY: toScreenY(state.py - 70),
        dist: 0,
        priority: -3,
      });
    }
  }

  if (state.fade > 0.01) {
    const clampedFade = Math.max(0, Math.min(1, state.fade));
    ctx.fillStyle = `rgba(16, 14, 28, ${(clampedFade * clampedFade * (3 - 2 * clampedFade)).toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}
