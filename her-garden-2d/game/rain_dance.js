// Act V Outdoor Co-Op Setpiece: Monsoon Rain Dance Under the Shared Red Umbrella (Task H-04).
// Location: Wisteria Lotus Island (x = 8048, y = 192), right beside R.'s rain-shelter spot.
//
// Core Design & 7 Laws of 16-Bit Readability:
//   1. "Figure It Out" Puddle Telegraph: 0.52s before each waltz beat closes, one of the 4 rain puddles
//      around their boots (west, east, canopy crown, center twin-boots) gleams #fad672 gold with ripples.
//   2. 3 Escalating Verses of 5 / 6 / 7 beats (18 total steps) + 2.0s mid-dance breathers & banter.
//   3. Stepped-on-boot mishap (>= 3 misses in a verse) ties directly to Letter 07 ("sorry-habit") and
//      restarts ONLY the current verse in 1.1s.
//   4. Full 5-Layer Guidance via evaluateGuidanceLadder (Tier 1 puddle clue, Tier 2 gold step callouts +
//      widened +-0.46s hit window, Tier 3 heroic waist-catch straight into the final romantic dip).
//   5. Signature Finale (4.2s): 42 frozen diamond raindrops suspended mid-air for 0.85s + diagonal warm
//      golden sunbeam parting the monsoon clouds + "Dancing in the rain" Polaroid & Festival Light #5.

import {
  recordMissionFail,
  evaluateGuidanceLadder,
  getEffortCelebrationLine,
} from "./guidance_director.js";
import {
  awardFestivalLight,
  drawActorBacklightRim,
  drawOutlinedEmote15x,
} from "./photo_reel.js";
import { drawChoreographedCouple, createPartnerMotionState } from "./partner_choreo.js";
import { renderDanceGpuAtmosphere, drawEtherealMagicVortex } from "./dance_gpu_fx.js";

export const RAIN_DANCE_SPOT = {
  x: 8048,
  y: 192,
  prompt: "E SHARE UMBRELLA",
};

// Three escalating energetic waltz verses of 5 / 6 / 7 beats = 18 choreographed steps ending on a romantic [S] dip.
const VERSE_CHOREOGRAPHY = [
  {
    verseNumber: 1,
    beatIntervalSec: 1.36,
    steps: ["west", "east", "west", "crown", "east"],
  },
  {
    verseNumber: 2,
    beatIntervalSec: 1.18,
    steps: ["east", "west", "center", "crown", "west", "east"],
  },
  {
    verseNumber: 3,
    beatIntervalSec: 1.04,
    steps: ["west", "crown", "east", "center", "west", "crown", "center"],
  },
];

const TOTAL_WALTZ_STEPS = VERSE_CHOREOGRAPHY.reduce(
  (sum, verseSpec) => sum + verseSpec.steps.length,
  0
);

const PUDDLE_META = {
  west: {
    offsetX: -28,
    offsetY: 2,
    tier2Label: "LEFT [A]",
    duetCol: 0,
    glideShiftX: -10,
    emoteCol: 2,
  },
  east: {
    offsetX: 28,
    offsetY: 2,
    tier2Label: "RIGHT [D]",
    duetCol: 1,
    glideShiftX: 10,
    emoteCol: 2,
  },
  crown: {
    offsetX: 0,
    offsetY: -48,
    tier2Label: "TWIRL [SPC]",
    duetCol: 2,
    glideShiftX: 0,
    emoteCol: 6,
  },
  center: {
    offsetX: 0,
    offsetY: 3,
    tier2Label: "DIP [S]",
    duetCol: 6,
    glideShiftX: 0,
    emoteCol: 0,
  },
};

function buildFrozenRaindrops(centerX, groundY) {
  // Step 1: Precompute 42 deterministic diamond raindrop coordinates around the umbrella dome.
  const drops = [];
  for (let dropIdx = 0; dropIdx < 42; dropIdx++) {
    const ringBand = dropIdx % 7;
    const rowBand = Math.floor(dropIdx / 7);
    const spreadX = (ringBand - 3) * 22 + ((rowBand % 2 === 0 ? -1 : 1) * 7);
    const heightOffset = 18 + rowBand * 18 + ((dropIdx * 7) % 11);
    drops.push({
      worldX: centerX + spreadX,
      worldY: groundY - heightOffset,
      size: dropIdx % 3 === 0 ? 3 : 2,
      twinklePhase: dropIdx * 0.65,
      driftVy: 10 + (dropIdx % 4) * 4,
    });
  }
  return drops;
}

function mapCodeToStepKind(code) {
  // Step 1: Map keyboard event.code (or fallback event.key) onto one of the 4 puddle step directions.
  if (code === "KeyA" || code === "ArrowLeft" || code === "a" || code === "A") {
    return "west";
  }
  if (code === "KeyD" || code === "ArrowRight" || code === "d" || code === "D") {
    return "east";
  }
  if (
    code === "Space" ||
    code === "KeyW" ||
    code === "ArrowUp" ||
    code === " " ||
    code === "w" ||
    code === "W"
  ) {
    return "crown";
  }
  if (code === "KeyS" || code === "ArrowDown" || code === "s" || code === "S") {
    return "center";
  }
  return null;
}

function computeCompletedSteps(verseIndex, beatIndex) {
  let done = 0;
  for (let idx = 0; idx < verseIndex && idx < VERSE_CHOREOGRAPHY.length; idx++) {
    done += VERSE_CHOREOGRAPHY[idx].steps.length;
  }
  return done + beatIndex;
}

function spawnFoamSplashArc(rd, stepKind, count = 10) {
  // Step 1: Fling 10 silver water_foam droplets in a curved silhouette-breaking fan arc.
  const meta = PUDDLE_META[stepKind] || PUDDLE_META.center;
  const originX = rd.centerX + rd.glideX + (stepKind === "crown" ? 0 : meta.offsetX * 0.45);
  const originY = stepKind === "crown" ? rd.groundY - 40 : rd.groundY - 2;
  for (let idx = 0; idx < count; idx++) {
    const frac = count <= 1 ? 0.5 : idx / (count - 1);
    let angle = -Math.PI * 0.85 + frac * Math.PI * 0.7;
    if (stepKind === "west") angle = -Math.PI * 0.92 + frac * Math.PI * 0.48;
    if (stepKind === "east") angle = -Math.PI * 0.56 + frac * Math.PI * 0.48;
    const speed = (stepKind === "crown" ? 46 : 36) + (idx % 3) * 11;
    rd.droplets.push({
      worldX: originX + (frac - 0.5) * 10,
      worldY: originY,
      velX: Math.cos(angle) * speed,
      velY: Math.sin(angle) * speed - (stepKind === "crown" ? 12 : 18),
      life: 0,
      maxLife: 0.56 + (idx % 3) * 0.08,
      color: idx % 4 === 0 ? "#fad672" : idx % 2 === 0 ? "#c9ebf2" : "#fff4e2",
      size: idx % 3 === 0 ? 2 : 1,
    });
  }
}

function addPuddleRipple(rd, puddleKind, color = "#fad672", maxRadius = 18) {
  const meta = PUDDLE_META[puddleKind] || PUDDLE_META.center;
  rd.ripples.push({
    puddleKind,
    worldX: rd.centerX + meta.offsetX,
    worldY: rd.groundY + (puddleKind === "crown" ? 1 : meta.offsetY),
    radius: 3,
    maxRadius,
    color,
    life: 0,
    maxLife: 0.75,
  });
}

export function createRainDance() {
  // Step 1: Construct clean idle Rain Dance controller ready for startRainDance().
  return {
    active: false,
    won: false,
    hidePlayerSprite: false,
    exclusiveActors: false,
    centerX: RAIN_DANCE_SPOT.x + 10,
    groundY: RAIN_DANCE_SPOT.y,
    phase: "idle", // idle | intro | verse | breather | stumble | finale
    phaseTimer: 0,
    watchdogTimer: 0,
    verseIndex: 0, // 0..2
    beatIndex: 0,
    beatClock: 0,
    beatResolved: false,
    beatTimer: 0, // cumulative seconds spent on current verse for L3/L4/L5 guidance
    verseMisses: 0,
    combo: 0,
    totalHits: 0,
    localFails: 0,
    hintTier: 0,
    freezeRain: false,
    freezeTimer: 0,
    sunbeamAlpha: 0,
    poseKind: "idle", // idle | west | east | crown | center | final_dip | stumble | breather
    moveVariant: 0,
    sideSign: 1,
    activeChoreo: "idle",
    motionState: createPartnerMotionState(),
    umbrellaTilt: 0,
    hopY: 0,
    leanAngle: 0,
    introStepX: 0,
    poseTimer: 0,
    poseDuration: 0.76,
    smearDir: 0,
    smearTimer: 0,
    glideX: 0,
    targetGlideX: 0,
    emoteCol: -1,
    emoteTimer: 0,
    heroLine: "",
    heroLineTimer: 0,
    poppyLine: "",
    poppyLineTimer: 0,
    popupText: "",
    popupColor: "#fad672",
    popupTimer: 0,
    hudTitle: "",
    hudProgress: 0,
    signatureFired: false,
    effortCelebrated: false,
    frozenDrops: [],
    droplets: [],
    ripples: [],
    notes: [],
  };
}

export function startRainDance(rd, player, heroX) {
  // Step 1: Initialize or reset active 3-verse monsoon waltz centered under R.'s red umbrella.
  const state = rd || createRainDance();
  const resolvedHeroX = Number.isFinite(heroX) ? heroX : RAIN_DANCE_SPOT.x + 20;
  const anchorX = Math.round((RAIN_DANCE_SPOT.x + resolvedHeroX) * 0.5);

  state.active = true;
  state.won = false;
  state.hidePlayerSprite = true;
  state.exclusiveActors = true;
  state.centerX = anchorX;
  state.groundY = RAIN_DANCE_SPOT.y;
  state.phase = "intro";
  state.phaseTimer = 0;
  state.watchdogTimer = 0;
  state.verseIndex = 0;
  state.beatIndex = 0;
  state.beatClock = 0;
  state.beatResolved = false;
  state.beatTimer = 0;
  state.verseMisses = 0;
  state.combo = 0;
  state.totalHits = 0;
  state.freezeRain = false;
  state.freezeTimer = 0;
  state.sunbeamAlpha = 0;
  state.poseKind = "idle";
  state.moveVariant = 0;
  state.hopY = 0;
  state.leanAngle = 0;
  state.introStepX = -22;
  state.poseTimer = 0;
  state.smearDir = 0;
  state.smearTimer = 0;
  state.glideX = 0;
  state.targetGlideX = 0;
  state.emoteCol = 2;
  state.emoteTimer = 1.8;
  state.poppyLine = "Oh great, rain. Sorry, just got your shoe.";
  state.poppyLineTimer = 1.45;
  state.heroLine = "Shoes are already wet anyway. Come on, wait it out here with me.";
  state.heroLineTimer = 3.1;
  state.popupText = "UNDER ONE UMBRELLA";
  state.popupColor = "#fad672";
  state.popupTimer = 1.5;
  state.hudTitle = "UMBRELLA WALTZ - VERSE 1/3";
  state.hudProgress = 0;
  state.signatureFired = false;
  state.effortCelebrated = false;
  state.frozenDrops = buildFrozenRaindrops(anchorX, RAIN_DANCE_SPOT.y);
  state.droplets = [];
  state.ripples = [];
  state.notes = [];
  spawnFoamSplashArc(state, "west", 7);
  addPuddleRipple(state, "center", "#c9ebf2", 18);

  if (player && typeof player === "object") {
    player.x = anchorX - 6;
    player.y = RAIN_DANCE_SPOT.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
  }
  return state;
}

function enterSignatureFinale(rd, audio, helpers, viaTier3Save = false) {
  // Step 1: Lock into the 2-frame Romantic Final Waltz Dip & freeze 42 diamond raindrops mid-air.
  rd.phase = "finale";
  rd.phaseTimer = 0;
  rd.watchdogTimer = 0;
  rd.freezeRain = true;
  rd.freezeTimer = 0.85;
  rd.sunbeamAlpha = 1.0;
  rd.poseKind = "final_dip";
  rd.poseTimer = 0;
  rd.poseDuration = 4.2;
  rd.smearDir = 1;
  rd.smearTimer = 0.16;
  rd.targetGlideX = 0;
  rd.emoteCol = 1;
  rd.emoteTimer = 2.8;
  rd.hudTitle = "DANCING IN THE RAIN";
  rd.hudProgress = 1.0;
  rd.popupText = viaTier3Save ? "CAUGHT YOUR WAIST!" : "PERFECT FINAL DIP!";
  rd.popupColor = "#fad672";
  rd.popupTimer = 1.8;

  if (viaTier3Save) {
    rd.heroLine = "Whoa, got you. Didn't mean to dip you like that.";
    rd.heroLineTimer = 2.5;
    rd.poppyLine = "";
    rd.poppyLineTimer = 0;
  } else {
    rd.heroLine = "Oh hey, rain stopped.";
    rd.heroLineTimer = 2.4;
    rd.poppyLine = "";
    rd.poppyLineTimer = 0;
  }

  spawnFoamSplashArc(rd, "crown", 12);
  addPuddleRipple(rd, "center", "#fad672", 28);
  audio?.playPedestal?.(4);

  if (!rd.signatureFired) {
    rd.signatureFired = true;
    awardFestivalLight(helpers?.stats, "rain_dance");
    helpers?.onHitstop?.(0.055);
    helpers?.onZoom?.(0.14, 1.15, rd.centerX, 174);
    helpers?.onSignature?.({
      id: "rain_dance",
      caption: "Dancing in the rain",
      focusX: rd.centerX,
      focusY: 174,
      festivalLightId: "rain_dance",
    });
  }
}

function advanceBeatOrVerse(rd, audio, helpers) {
  // Step 1: Move to the next beat in the current verse, or trigger breather / signature finale.
  const verseSpec = VERSE_CHOREOGRAPHY[rd.verseIndex];
  const nextBeat = rd.beatIndex + 1;
  rd.hudProgress = Math.min(1, computeCompletedSteps(rd.verseIndex, nextBeat) / TOTAL_WALTZ_STEPS);

  if (nextBeat < verseSpec.steps.length) {
    rd.beatIndex = nextBeat;
    rd.beatClock = 0;
    rd.beatResolved = false;
    return;
  }

  if (rd.verseIndex < VERSE_CHOREOGRAPHY.length - 1) {
    rd.phase = "breather";
    rd.phaseTimer = 0;
    rd.watchdogTimer = 0;
    rd.targetGlideX = 0;
    rd.poseKind = "breather";
    rd.poseTimer = 0;
    rd.emoteCol = 0;
    rd.emoteTimer = 1.9;
    if (rd.verseIndex === 0) {
      rd.poppyLine = "Wait, since when can you dance?";
      rd.poppyLineTimer = 1.0;
      rd.heroLine = "Practiced once with a broom, stop laughing.";
      rd.heroLineTimer = 2.0;
    } else {
      rd.poppyLine = "Okay the broom taught you decently.";
      rd.poppyLineTimer = 1.0;
      rd.heroLine = "Hold on, it's speeding up a bit.";
      rd.heroLineTimer = 2.0;
    }
    audio?.playNoteRing?.(rd.verseIndex + 3);
    return;
  }

  enterSignatureFinale(rd, audio, helpers, false);
}

function registerStepMiss(rd, audio, helpers, reasonLabel = "MISSED STEP") {
  // Step 1: Evaluate Tier 3 rescue first so 6+ fails or 75s turns any slip into R.'s waist-catch finale.
  const stats = helpers?.stats || {};
  const preCheck = evaluateGuidanceLadder(stats, "rain_dance", rd.beatTimer, rd.hintTier);
  if (preCheck.tier > rd.hintTier) {
    rd.hintTier = preCheck.tier;
  }
  if (rd.hintTier >= 3) {
    enterSignatureFinale(rd, audio, helpers, true);
    return;
  }

  // Step 2: Count verse-local miss; on >= 3 misses in one verse, trigger Letter 07 stepped-on-boot gag!
  rd.verseMisses += 1;
  rd.combo = 0;
  rd.emoteCol = 5;
  rd.emoteTimer = 0.85;
  rd.popupText = reasonLabel;
  rd.popupColor = "#f8bcc8";
  rd.popupTimer = 0.75;
  audio?.playSplash?.();

  if (rd.verseMisses >= 3) {
    const failTotal = recordMissionFail(stats, "rain_dance");
    rd.localFails = failTotal;
    const postFailGuidance = evaluateGuidanceLadder(stats, "rain_dance", rd.beatTimer, rd.hintTier);
    if (postFailGuidance.tier > rd.hintTier) {
      rd.hintTier = postFailGuidance.tier;
    }
    if (rd.hintTier >= 3) {
      enterSignatureFinale(rd, audio, helpers, true);
      return;
    }

    rd.phase = "stumble";
    rd.phaseTimer = 0;
    rd.watchdogTimer = 0;
    rd.poseKind = "stumble";
    rd.poseTimer = 0;
    rd.targetGlideX = 0;
    rd.poppyLine = "Sorry, got your boot.";
    rd.poppyLineTimer = 0.55;
    rd.heroLine = "Stop apologizing, my boots needed washing anyway.";
    rd.heroLineTimer = 1.15;
    rd.popupText = "STEPPED ON R.'S BOOT!";
    rd.popupColor = "#fad672";
    rd.popupTimer = 1.05;
    spawnFoamSplashArc(rd, "center", 8);
    return;
  }

  advanceBeatOrVerse(rd, audio, helpers);
}

export function onRainDanceKey(rd, code, audio, helpers) {
  // Step 1: Ignore keys when Rain Dance is inactive; allow Escape to step away cleanly without softlock.
  if (!rd || !rd.active) return false;
  if (code === "Escape" || code === "ShiftLeft" || code === "ShiftRight") {
    rd.active = false;
    rd.hidePlayerSprite = false;
    rd.exclusiveActors = false;
    rd.freezeRain = false;
    return true;
  }

  const pressedStep = mapCodeToStepKind(code);
  if (!pressedStep) return false;
  if (rd.phase !== "verse" || rd.beatResolved) return true;

  // Step 2: Compare press timing against the verse beat closure (widens +-0.28s -> +-0.46s at Tier 2+).
  const verseSpec = VERSE_CHOREOGRAPHY[rd.verseIndex];
  const expectedStep = verseSpec.steps[rd.beatIndex];
  const hitWindowSec = rd.hintTier >= 2 ? 0.46 : 0.28;
  const timeRemaining = verseSpec.beatIntervalSec - rd.beatClock;

  // Ignore very early button taps before the 0.56s puddle gleam even starts so double-taps don't punish.
  if (timeRemaining > Math.max(0.56, hitWindowSec + 0.12)) {
    return true;
  }

  rd.beatResolved = true;
  const onTime = Math.abs(timeRemaining) <= hitWindowSec;
  if (!onTime || pressedStep !== expectedStep) {
    registerStepMiss(rd, audio, helpers, pressedStep !== expectedStep ? "WRONG PUDDLE!" : "EARLY!");
    return true;
  }

  // Step 3: Execute 3-phase readable 16-bit dance move (anticipation -> 16px smear -> 0.65s pose hold) + 10 droplets!
  const isFinalDip =
    rd.verseIndex === VERSE_CHOREOGRAPHY.length - 1 &&
    rd.beatIndex === verseSpec.steps.length - 1;
  const stepMeta = PUDDLE_META[expectedStep] || PUDDLE_META.center;
  const globalStepIdx = computeCompletedSteps(rd.verseIndex, rd.beatIndex);

  rd.combo += 1;
  rd.totalHits += 1;
  rd.poseKind = isFinalDip ? "final_dip" : expectedStep;
  rd.moveVariant = (rd.totalHits + rd.verseIndex) % 3;
  // Dynamically pick from 8 varied salsa choreography moves & swap sides naturally on cross-body leads!
  if (isFinalDip) {
    rd.activeChoreo = "dip";
  } else if (expectedStep === "west" || expectedStep === "east") {
    if (rd.moveVariant === 0) {
      rd.activeChoreo = "cross_body";
      rd.sideSign = (rd.sideSign || 1) * -1;
    } else if (rd.moveVariant === 1) {
      rd.activeChoreo = "promenade_arc";
    } else {
      rd.activeChoreo = "flick";
    }
  } else if (expectedStep === "crown") {
    rd.activeChoreo = rd.combo >= 3 && rd.moveVariant === 1 ? "cathedral_lift" : rd.moveVariant === 2 ? "ribbon_release" : "underarm";
  } else {
    rd.activeChoreo = rd.moveVariant === 1 ? "dip" : "cuddle";
  }
  rd.poseTimer = 0;
  rd.poseDuration = expectedStep === "crown" ? 0.88 : 0.80;
  rd.smearDir = expectedStep === "west" ? -1 : 1;
  rd.smearTimer = 0.18;
  rd.targetGlideX = stepMeta.glideShiftX * (rd.moveVariant === 1 ? 1.35 : 1.0);
  rd.emoteCol = rd.combo >= 4 && rd.combo % 3 === 0 ? 1 : stepMeta.emoteCol;
  rd.emoteTimer = 0.9;
  const moveNames = {
    west: rd.activeChoreo === "promenade_arc" ? "PROMENADE GLIDE!" : rd.activeChoreo === "cross_body" ? "CROSS-BODY LEAD!" : "SALSA HEEL-FLICK!",
    east: rd.activeChoreo === "promenade_arc" ? "MOONLIT PROMENADE!" : rd.activeChoreo === "cross_body" ? "SIDE-SWAP PASS!" : "HIP-SWAY FLICK!",
    crown: rd.activeChoreo === "cathedral_lift" ? "STARLIGHT LIFT!" : rd.activeChoreo === "ribbon_release" ? "SILK FREE-SPIN!" : (rd.combo >= 3 ? "DOUBLE UNDERARM!" : "UNDERARM TURN!"),
    center: rd.activeChoreo === "dip" ? "SURPRISE BACK-DIP!" : "CUDDLE WRAP!",
  };
  rd.popupText = moveNames[expectedStep] || "STEP!";
  rd.popupColor = "#fad672";
  rd.popupTimer = 0.8;

  // Emit floating golden/rose eighth-note particles drifting upward from the umbrella!
  rd.notes = rd.notes || [];
  for (let nIdx = 0; nIdx < 2; nIdx++) {
    rd.notes.push({
      worldX: rd.centerX + rd.glideX + (nIdx === 0 ? -12 : 12),
      worldY: rd.groundY - 44 - nIdx * 5,
      vx: (nIdx === 0 ? -10 : 12) + rd.smearDir * 5,
      vy: -22 - nIdx * 6,
      life: 0,
      maxLife: 1.05,
      color: nIdx === 0 ? "#fad672" : "#f8bcc8",
    });
  }

  spawnFoamSplashArc(rd, expectedStep, expectedStep === "crown" ? 14 : 10);
  addPuddleRipple(rd, expectedStep, "#fad672", 24);
  if (rd.combo >= 2) {
    addPuddleRipple(rd, "center", "#f8bcc8", 28);
  }
  audio?.playPedestal?.(globalStepIdx % 5);
  if (rd.combo % 3 === 0) {
    helpers?.onHitstop?.(0.04);
    helpers?.onZoom?.(0.05, 0.36, rd.centerX + rd.glideX, rd.groundY - 22);
    for (let bonus = 0; bonus < 2; bonus++) {
      rd.notes.push({
        worldX: rd.centerX + rd.glideX + (bonus === 0 ? -18 : 18),
        worldY: rd.groundY - 38,
        vx: bonus === 0 ? -18 : 18,
        vy: -30,
        life: 0,
        maxLife: 1.1,
        color: "#8ce0d2",
      });
    }
  }

  if (isFinalDip) {
    enterSignatureFinale(rd, audio, helpers, false);
  } else {
    advanceBeatOrVerse(rd, audio, helpers);
  }
  return true;
}

import { clampChapterActor, expDamp } from "./physics_guard.js";

export function stepRainDance(rd, dt, player, audio, helpers) {
  if (!rd || !rd.active) return;

  // Step 1: Anchor Poppy smoothly at the shared umbrella spot and decay visual timers.
  const clampedDt = Math.min(0.1, Math.max(0, Number(dt) || 0));
  rd.phaseTimer += clampedDt;
  rd.watchdogTimer += clampedDt;
  rd.poseTimer += clampedDt;
  if (rd.smearTimer > 0) rd.smearTimer = Math.max(0, rd.smearTimer - clampedDt);
  if (rd.emoteTimer > 0) rd.emoteTimer = Math.max(0, rd.emoteTimer - clampedDt);
  if (rd.heroLineTimer > 0) rd.heroLineTimer = Math.max(0, rd.heroLineTimer - clampedDt);
  if (rd.poppyLineTimer > 0) rd.poppyLineTimer = Math.max(0, rd.poppyLineTimer - clampedDt);
  if (rd.popupTimer > 0) rd.popupTimer = Math.max(0, rd.popupTimer - clampedDt);

  rd.glideX = expDamp(rd.glideX || 0, rd.targetGlideX || 0, 9.2, clampedDt);
  rd.umbrellaTilt = expDamp(rd.umbrellaTilt || 0, ((rd.targetGlideX || 0) - (rd.glideX || 0)) * 0.015, 6.5, clampedDt);
  rd.introStepX = (rd.introStepX || 0) * Math.exp(-clampedDt * 5.2);

  // Expressive vertical hop & sway curves for varied dance moves!
  if (rd.poseKind !== "idle" && rd.poseTimer < rd.poseDuration) {
    const u = Math.max(0, Math.min(1, rd.poseTimer / Math.max(0.2, rd.poseDuration)));
    const isHopMove =
      rd.poseKind === "crown" ||
      (rd.poseKind === "center" && rd.moveVariant === 0) ||
      ((rd.poseKind === "west" || rd.poseKind === "east") && rd.moveVariant === 1);
    rd.hopY = isHopMove ? -Math.sin(u * Math.PI) * (rd.poseKind === "crown" ? 6.5 : 5.0) : 0;
    const targetLean =
      rd.poseKind === "west"
        ? -0.075
        : rd.poseKind === "east"
          ? 0.075
          : rd.poseKind === "center" && rd.moveVariant === 1
            ? -0.055
            : 0;
    rd.leanAngle = expDamp(rd.leanAngle || 0, targetLean, 14, clampedDt);
  } else {
    rd.hopY = (rd.hopY || 0) * Math.exp(-clampedDt * 12);
    rd.leanAngle = (rd.leanAngle || 0) * Math.exp(-clampedDt * 12);
  }
  clampChapterActor(rd, "glideX", "hopY", null, null, { minX: -28, maxX: 28, minY: -18, maxY: 6 }, 0, 0);

  if (Array.isArray(rd.notes)) {
    for (let nIdx = rd.notes.length - 1; nIdx >= 0; nIdx--) {
      const nt = rd.notes[nIdx];
      nt.life += clampedDt;
      nt.worldX += nt.vx * clampedDt;
      nt.worldY += nt.vy * clampedDt;
      if (nt.life >= nt.maxLife) rd.notes.splice(nIdx, 1);
    }
  }
  if (player && typeof player === "object") {
    player.x = rd.centerX + rd.glideX - 6;
    player.y = rd.groundY;
    player.vx = 0;
    player.vy = 0;
  }

  // Step 2: Update flying water_foam droplets and expanding puddle ripples.
  for (let idx = rd.droplets.length - 1; idx >= 0; idx--) {
    const drop = rd.droplets[idx];
    drop.life += clampedDt;
    drop.worldX += drop.velX * clampedDt;
    drop.worldY += drop.velY * clampedDt;
    drop.velY += 165 * clampedDt;
    if (drop.life >= drop.maxLife) rd.droplets.splice(idx, 1);
  }
  for (let idx = rd.ripples.length - 1; idx >= 0; idx--) {
    const rip = rd.ripples[idx];
    rip.life += clampedDt;
    rip.radius = 3 + (rip.maxRadius - 3) * (rip.life / rip.maxLife);
    if (rip.life >= rip.maxLife) rd.ripples.splice(idx, 1);
  }

  // Step 3: 9-second anti-softlock watchdog on non-input transition phases.
  if (rd.phase !== "verse" && rd.watchdogTimer > 9.0) {
    rd.watchdogTimer = 0;
    if (rd.phase === "finale") {
      rd.won = true;
      rd.active = false;
      rd.hidePlayerSprite = false;
      rd.exclusiveActors = false;
      rd.freezeRain = false;
      helpers?.onWin?.();
      return;
    }
    rd.phase = "verse";
    rd.phaseTimer = 0;
  }

  // Step 4: Advance active state machine (intro -> verse <-> breather / stumble -> finale).
  if (rd.phase === "intro") {
    if (rd.phaseTimer < clampedDt * 1.5) {
      audio?.playUmbrellaOpen?.();
      audio?.playSplash?.();
    }
    if (rd.phaseTimer >= 3.1) {
      rd.phase = "verse";
      rd.phaseTimer = 0;
      rd.watchdogTimer = 0;
      rd.beatIndex = 0;
      rd.beatClock = 0;
      rd.beatResolved = false;
      rd.hudTitle = "UMBRELLA WALTZ - VERSE 1/3";
    }
    return;
  }

  if (rd.phase === "breather") {
    if (rd.phaseTimer >= 2.0) {
      rd.verseIndex = Math.min(VERSE_CHOREOGRAPHY.length - 1, rd.verseIndex + 1);
      rd.beatIndex = 0;
      rd.beatClock = 0;
      rd.beatResolved = false;
      rd.verseMisses = 0;
      rd.beatTimer = 0;
      rd.phase = "verse";
      rd.phaseTimer = 0;
      rd.watchdogTimer = 0;
      rd.hudTitle = `MONSOON WALTZ - VERSE ${rd.verseIndex + 1}/3`;
    }
    return;
  }

  if (rd.phase === "stumble") {
    // Restart ONLY the current verse in 1.1s (never wipes earlier verses!).
    if (rd.phaseTimer >= 1.1) {
      rd.beatIndex = 0;
      rd.beatClock = 0;
      rd.beatResolved = false;
      rd.verseMisses = 0;
      rd.poseKind = "idle";
      rd.phase = "verse";
      rd.phaseTimer = 0;
      rd.watchdogTimer = 0;
      rd.hudProgress = computeCompletedSteps(rd.verseIndex, 0) / TOTAL_WALTZ_STEPS;
      if (rd.hintTier >= 1) {
        const clue = evaluateGuidanceLadder(helpers?.stats || {}, "rain_dance", rd.beatTimer, rd.hintTier);
        if (clue.message) {
          rd.heroLine = clue.message;
          rd.heroLineTimer = 3.0;
        }
      }
    }
    return;
  }

  if (rd.phase === "finale") {
    if (rd.freezeTimer > 0) {
      rd.freezeTimer = Math.max(0, rd.freezeTimer - clampedDt);
      if (rd.freezeTimer <= 0) {
        rd.freezeRain = false;
      }
    } else {
      for (const fdrop of rd.frozenDrops) {
        fdrop.worldY += fdrop.driftVy * clampedDt;
      }
    }
    if (rd.phaseTimer >= 2.5 && !rd.effortCelebrated) {
      rd.effortCelebrated = true;
      const effort = getEffortCelebrationLine(helpers?.stats || {}, "rain_dance");
      rd.poppyLine = "Rain finally let up.";
      rd.poppyLineTimer = 1.4;
      rd.heroLine = `${effort.line} Sun's coming out, let's head down to the shore.`;
      rd.heroLineTimer = 2.4;
      spawnFoamSplashArc(rd, "crown", 10);
    }
    if (rd.phaseTimer >= 4.9) {
      rd.won = true;
      rd.active = false;
      rd.hidePlayerSprite = false;
      rd.exclusiveActors = false;
      rd.freezeRain = false;
      helpers?.onWin?.();
    }
    return;
  }

  // Active Verse Rhythm Clock + 5-Layer Guidance Director!
  rd.watchdogTimer = 0;
  rd.beatTimer += clampedDt;
  rd.beatClock += clampedDt;

  const guidance = evaluateGuidanceLadder(
    helpers?.stats || {},
    "rain_dance",
    rd.beatTimer,
    rd.hintTier
  );
  if (guidance.upgraded) {
    rd.hintTier = guidance.tier;
    if (guidance.shouldStorySave) {
      enterSignatureFinale(rd, audio, helpers, true);
      return;
    }
    if (guidance.message) {
      rd.heroLine = guidance.message;
      rd.heroLineTimer = 3.4;
    }
  }

  const verseSpec = VERSE_CHOREOGRAPHY[rd.verseIndex];
  const expectedStep = verseSpec.steps[rd.beatIndex];
  const timeRemaining = verseSpec.beatIntervalSec - rd.beatClock;
  const hitWindowSec = rd.hintTier >= 2 ? 0.46 : 0.28;

  // Trigger puddle gold-gleam ripple once at 0.52s before the beat ring closes!
  if (!rd.beatResolved && timeRemaining <= 0.52 && timeRemaining + clampedDt > 0.52) {
    addPuddleRipple(rd, expectedStep, "#fad672", 20);
  }

  // Return glide cleanly to center when pose hold finishes.
  if (rd.poseTimer >= rd.poseDuration && rd.poseKind !== "idle") {
    rd.poseKind = "idle";
    rd.targetGlideX = 0;
  }

  if (!rd.beatResolved && timeRemaining < -hitWindowSec) {
    rd.beatResolved = true;
    registerStepMiss(rd, audio, helpers, "LATE!");
  }
}

function drawSunbeamAndFrozenDrops(ctx, rd, camX, time) {
  // Step 1: Paint warm diagonal sunbeam parting the monsoon clouds during the 4.2s signature finale.
  if (rd.phase !== "finale") return;
  const centerScreenX = Math.round(rd.centerX - camX);
  const fadeOut = rd.phaseTimer > 3.4 ? Math.max(0, (4.2 - rd.phaseTimer) / 0.8) : 1;
  const beamAlpha = Math.min(1, rd.phaseTimer / 0.35) * fadeOut;

  ctx.save();
  const beamGrad = ctx.createLinearGradient(centerScreenX - 68, 0, centerScreenX + 36, rd.groundY + 8);
  beamGrad.addColorStop(0, `rgba(255, 244, 226, ${(0.30 * beamAlpha).toFixed(3)})`);
  beamGrad.addColorStop(0.55, `rgba(250, 214, 114, ${(0.24 * beamAlpha).toFixed(3)})`);
  beamGrad.addColorStop(1, "rgba(250, 214, 114, 0.02)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(centerScreenX - 88, 0);
  ctx.lineTo(centerScreenX - 24, 0);
  ctx.lineTo(centerScreenX + 46, rd.groundY + 6);
  ctx.lineTo(centerScreenX - 42, rd.groundY + 6);
  ctx.closePath();
  ctx.fill();

  // Step 2: Draw 42 suspended glittering diamond raindrops mid-air (frozen solid for 0.85s, then shimmering!).
  const dropVisibility = rd.freezeRain
    ? 1.0
    : Math.max(0, 1 - (rd.phaseTimer - 0.85) / 1.45);
  if (dropVisibility > 0.02) {
    for (let idx = 0; idx < rd.frozenDrops.length; idx++) {
      const fdrop = rd.frozenDrops[idx];
      const sx = Math.round(fdrop.worldX - camX);
      const sy = Math.round(fdrop.worldY);
      const twinkle = 0.55 + 0.45 * Math.sin(time * 9.0 + fdrop.twinklePhase);
      ctx.globalAlpha = dropVisibility * twinkle;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(sx - 1, sy - 2, 3, 5);
      ctx.fillStyle = idx % 3 === 0 ? "#fad672" : "#c9ebf2";
      ctx.fillRect(sx, sy - 1, 1, 3);
      ctx.fillRect(sx - 1, sy, 3, 1);
      if (twinkle > 0.82) {
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(sx, sy, 1, 1);
      }
    }
  }
  ctx.restore();
}

function drawMonsoonPuddles(ctx, rd, camX, time, drawPixelText) {
  // Step 1: Render the 4 diegetic rain puddles around their boots + 0.52s gold gleam & closing beat ring.
  const verseSpec = VERSE_CHOREOGRAPHY[rd.verseIndex] || VERSE_CHOREOGRAPHY[0];
  const expectedStep = rd.phase === "verse" && !rd.beatResolved ? verseSpec.steps[rd.beatIndex] : null;
  const timeRemaining = verseSpec.beatIntervalSec - rd.beatClock;
  const gleamActive = expectedStep !== null && timeRemaining <= 0.52 && timeRemaining >= -0.32;
  const gleamStrength = gleamActive
    ? Math.max(0, Math.min(1, 1 - Math.max(0, timeRemaining) / 0.52))
    : 0;

  for (const [kind, meta] of Object.entries(PUDDLE_META)) {
    const px = Math.round(rd.centerX + meta.offsetX - camX);
    const py = Math.round(rd.groundY + meta.offsetY);
    const isTarget = gleamActive && expectedStep === kind;

    ctx.save();
    if (kind === "crown") {
      // Overhead umbrella canopy crown halo + faint mirrored water sheen below!
      const haloAlpha = isTarget ? 0.32 + gleamStrength * 0.56 : 0.14;
      ctx.strokeStyle = isTarget ? "#fad672" : "#58a0c4";
      ctx.globalAlpha = haloAlpha;
      ctx.lineWidth = isTarget ? 2 : 1;
      ctx.beginPath();
      ctx.ellipse(px, py, isTarget ? 18 : 14, 5, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      if (isTarget) {
        ctx.fillStyle = "#fff4e2";
        for (let crownDot = -2; crownDot <= 2; crownDot++) {
          ctx.fillRect(px + crownDot * 6, py - 5 - Math.abs(crownDot % 2), 2, 2);
        }
      }
    } else {
      // Ground rain puddle with dark ink rim and shimmering monsoon reflection!
      const halfW = kind === "center" ? 15 : 12;
      ctx.fillStyle = "#1e3b68";
      ctx.beginPath();
      ctx.ellipse(px, py, halfW + 1, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isTarget ? "#fad672" : "#316794";
      ctx.globalAlpha = isTarget ? 0.55 + 0.42 * gleamStrength : 0.68;
      ctx.beginPath();
      ctx.ellipse(px, py, halfW, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isTarget) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(px - 5, py - 1, 10, 1);
      } else {
        const idleGlint = Math.round(Math.sin(time * 3.5 + meta.offsetX) * 3);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = "#c9ebf2";
        ctx.fillRect(px + idleGlint - 2, py, 4, 1);
      }
    }

    // Closing golden beat ring converging onto the gleaming puddle at timeRemaining -> 0!
    if (isTarget) {
      const ringProgress = Math.max(0, Math.min(1.2, timeRemaining / 0.52));
      const ringRadiusX = 9 + ringProgress * 15;
      const ringRadiusY = kind === "crown" ? 4 + ringProgress * 7 : 3 + ringProgress * 5;
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = timeRemaining <= 0.14 ? "#fff4e2" : "#fad672";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(px, py, ringRadiusX, ringRadiusY, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Show crisp diegetic key badge right beside the active target puddle so the dance feels immediately playable & joyful!
      if (typeof drawPixelText === "function") {
        const keyBadge = kind === "west" ? "[A]" : kind === "east" ? "[D]" : kind === "crown" ? "[SPC]" : "[S]";
        const label = rd.hintTier >= 2 ? meta.tier2Label : keyBadge;
        const textX = Math.round(px - (label.length * 4) * 0.5);
        const textY = kind === "crown" ? py - 15 : py + 7;
        drawPixelText(ctx, textX, textY, label, "#fad672", "#1b1224");
      }
    }
    ctx.restore();
  }

  // Expanding concentric puddle ripples
  for (const rip of rd.ripples) {
    const rx = Math.round(rip.worldX - camX);
    const ry = Math.round(rip.worldY);
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - rip.life / rip.maxLife) * 0.78);
    ctx.strokeStyle = rip.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rip.radius, Math.max(2, rip.radius * 0.28), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawDanceCouple(ctx, rd, imgs, styledPoppyImg, camX, time) {
  // Step 1: Dramatic expressive waltz choreography with squash/stretch, golden ribbon spirals, spinning parasol halo & puddle energy!
  const coupleX = Math.round(rd.centerX + rd.glideX + (rd.introStepX || 0) * 0.45 - camX);
  const footY = Math.round(rd.groundY + (rd.hopY || 0));
  const comboBoost = rd.combo >= 3 ? 1.3 : 1.0;
  drawActorBacklightRim(ctx, coupleX, Math.round(rd.groundY), (rd.phase === "finale" ? 1.45 : 1.0) * comboBoost);

  // Pulsing golden spotlight & rotating petal ring on the wet grass when chaining a combo!
  if (rd.phase === "finale" || rd.combo >= 2 || rd.poseKind === "crown") {
    ctx.save();
    const ringR = 22 + Math.sin(time * 7) * 3 + (rd.poseKind === "crown" ? 8 : 0);
    ctx.strokeStyle = rd.poseKind === "crown" ? "rgba(248, 188, 200, 0.72)" : "rgba(250, 214, 114, 0.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(coupleX, Math.round(rd.groundY) - 1, ringR, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Swirling silk waltz ribbons & floating rose petals trailing behind spins, glides & dips!
  if (rd.poseKind !== "idle" && rd.poseKind !== "stumble") {
    ctx.save();
    const ribbonCount = rd.poseKind === "crown" || rd.poseKind === "final_dip" ? 3 : 2;
    for (let rb = 0; rb < ribbonCount; rb++) {
      ctx.strokeStyle = rb === 0 ? "rgba(250, 214, 114, 0.68)" : rb === 1 ? "rgba(248, 188, 200, 0.66)" : "rgba(140, 224, 210, 0.62)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let seg = 0; seg <= 10; seg++) {
        const ang = time * (rd.poseKind === "crown" ? 11 : 6) + rb * 2.1 + seg * 0.42;
        const rad = 14 + seg * 1.8;
        const rx = coupleX + Math.cos(ang) * rad;
        const ry = footY - 10 - seg * 4.2 + Math.sin(ang * 1.3) * 4;
        if (seg === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // High-energy choreographic swing: wide side sweeps, jaunty bounce leaps, dizzying crown pirouettes & deep final dip!
  let dynamicX = 0;
  let dynamicY = 0;
  let dynamicRot = rd.leanAngle || 0;
  let squashX = 1.0;
  let squashY = 1.0;
  if (rd.poseKind === "west") {
    dynamicX = -Math.sin(Math.min(1, rd.poseTimer / 0.52) * Math.PI) * 14;
    dynamicY = -Math.sin(Math.min(1, rd.poseTimer / 0.52) * Math.PI) * 7;
    dynamicRot -= 0.14;
  } else if (rd.poseKind === "east") {
    dynamicX = Math.sin(Math.min(1, rd.poseTimer / 0.52) * Math.PI) * 14;
    dynamicY = -Math.sin(Math.min(1, rd.poseTimer / 0.52) * Math.PI) * 7;
    dynamicRot += 0.14;
  } else if (rd.poseKind === "crown") {
    dynamicY = -Math.abs(Math.sin(rd.poseTimer * 9.5)) * 16;
    dynamicRot += Math.sin(rd.poseTimer * 14) * 0.16;
    squashX = 0.92 + Math.sin(rd.poseTimer * 18) * 0.08;
    squashY = 1.08 - Math.sin(rd.poseTimer * 18) * 0.06;
  } else if (rd.poseKind === "center") {
    dynamicY = -Math.sin(Math.min(1, rd.poseTimer / 0.45) * Math.PI) * 12;
  } else if (rd.poseKind === "final_dip") {
    dynamicRot += rd.phaseTimer < 3.1 ? -0.22 : Math.sin(time * 8) * 0.1;
  }
  if (rd.poseKind !== "idle" && rd.poseTimer < 0.12) {
    squashX = 1.14;
    squashY = 0.88;
  } else if (Math.abs((rd.hopY || 0) + dynamicY) > 3) {
    squashX = 0.93;
    squashY = 1.08;
  }

  // Step 2: Live TWO-BODY asynchronous salsa choreography (separate R. & Poppy, dynamic side-swaps, articulated hands, tilting umbrella!).
  const moveName = rd.phase === "finale"
    ? "dip"
    : (rd.poseKind === "idle" || rd.poseKind === "stumble" || rd.poseKind === "breather")
      ? "idle"
      : (rd.activeChoreo || "cross_body");
  const moveProg = rd.phase === "finale"
    ? Math.min(1, rd.phaseTimer / 0.85)
    : Math.max(0, Math.min(1, rd.poseTimer / Math.max(0.2, rd.poseDuration || 0.8)));

  drawChoreographedCouple({
    ctx,
    mode: "rain",
    moveName,
    moveProgress: moveProg,
    time,
    anchorX: coupleX + dynamicX * 0.45,
    groundY: Math.round(rd.groundY),
    sideSign: rd.sideSign || 1,
    facingDir: 1,
    imgs,
    styledPoppyImg,
    isReflection: false,
    umbrellaTiltLag: rd.umbrellaTilt || 0,
    motionState: rd.motionState || (rd.motionState = createPartnerMotionState()),
  });

  // Step 3: Bold curved #fff4e2 / #fad672 / #f8bcc8 motion smear crescent on step impact!
  ctx.save();
  ctx.translate(Math.round(coupleX + dynamicX * 0.45), Math.round(footY + dynamicY * 0.45));
  if (rd.smearTimer > 0) {
    ctx.strokeStyle = rd.poseKind === "crown" ? "#f8bcc8" : (rd.smearTimer > 0.07 ? "#fff4e2" : "#fad672");
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (rd.poseKind === "crown") {
      ctx.arc(0, -24, 22, 0.1 * Math.PI, 1.3 * Math.PI);
    } else {
      const startAng = rd.smearDir < 0 ? 0.55 * Math.PI : -0.25 * Math.PI;
      const endAng = rd.smearDir < 0 ? 1.25 * Math.PI : 0.45 * Math.PI;
      ctx.arc(0, -18, 20, startAng, endAng);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Floating playful move callout lifted well above the beat-dot bar & umbrella crown!
  if (rd.poseKind !== "idle" && rd.poseKind !== "stumble" && rd.poseTimer < 0.72 && !rd.popupText) {
    const moveLabel =
      rd.activeChoreo === "underarm" ? (rd.combo >= 3 ? "DOUBLE UNDERARM!!" : "UNDERARM TURN!") :
      rd.activeChoreo === "cathedral_lift" ? "STARLIGHT LIFT!" :
      rd.activeChoreo === "ribbon_release" ? "SILK FREE-SPIN!" :
      rd.activeChoreo === "promenade_arc" ? "MOONLIT PROMENADE!" :
      rd.activeChoreo === "cuddle" ? "CUDDLE WRAP!" :
      rd.activeChoreo === "flick" ? "SALSA HEEL-FLICK!" :
      rd.activeChoreo === "dip" ? "ROMANTIC DIP!" : "CROSS-BODY LEAD!";
    ctx.save();
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#1b1224";
    ctx.fillText(moveLabel, coupleX + 1, Math.round(rd.groundY - 90));
    ctx.fillStyle = rd.combo >= 3 ? "#f8bcc8" : "#fad672";
    ctx.fillText(moveLabel, coupleX, Math.round(rd.groundY - 91));
    ctx.restore();
  }
  if (rd.emoteTimer > 0 && rd.emoteCol >= 0 && imgs?.emotes) {
    drawOutlinedEmote15x(ctx, imgs.emotes, rd.emoteCol, coupleX + 18, Math.round(footY + dynamicY - 78));
  }
}

export function drawRainDance(
  ctx,
  rd,
  imgs,
  styledPoppyImg,
  camX,
  time,
  virtualW,
  drawPixelText,
  activeBubbles,
  heroName = "R."
) {
  if (!rd || !rd.active) return;

  // GPU volumetric god-rays, lantern bloom, dream bokeh, shockwave pulse & time-freeze prism wash!
  const rainFocusX = Math.round(rd.centerX + rd.glideX - camX);
  const rainIntensity = Math.min(1.35, 0.55 + rd.combo * 0.14 + (rd.phase === "finale" ? 0.55 : 0));
  const rainPulse = rd.poseTimer < 0.72 ? Math.min(1, rd.poseTimer / 0.72) : 0;
  renderDanceGpuAtmosphere(ctx, {
    virtualW: virtualW || 480,
    virtualH: 270,
    coupleX: rainFocusX,
    coupleY: rd.groundY - 22,
    mode: "rain",
    time,
    intensity: rainIntensity,
    pulse: rainPulse,
    freeze: rd.phase === "finale" ? Math.min(1, rd.phaseTimer / 0.45) : 0,
  });

  // Back layer of swirling golden/sakura magic vortex & sky heart constellation!
  drawEtherealMagicVortex(ctx, {
    coupleX: rainFocusX,
    groundY: rd.groundY,
    mode: "rain",
    time,
    intensity: rainIntensity,
    layer: "back",
  });

  // Step 1: Draw sunbeam + 42 frozen diamond raindrops behind/around the couple during finale.
  drawSunbeamAndFrozenDrops(ctx, rd, camX, time);

  // Step 2: Draw the 4 puddle telegraphs, golden closing rings, and expanding water ripples.
  drawMonsoonPuddles(ctx, rd, camX, time, drawPixelText);

  // Step 3: Draw Poppy & R. dancing under the shared red lacquer umbrella + smear arcs + 1.5x emotes.
  drawDanceCouple(ctx, rd, imgs, styledPoppyImg, camX, time);

  // Front orbiting stardust petals & diamond light pearls passing right in front of the couple!
  drawEtherealMagicVortex(ctx, {
    coupleX: rainFocusX,
    groundY: rd.groundY,
    mode: "rain",
    time,
    intensity: rainIntensity,
    layer: "front",
  });

  // Step 4: Draw curved arcs of silver water_foam droplets & drifting pavilion eighth-notes.
  for (const drop of rd.droplets) {
    const sx = Math.round(drop.worldX - camX);
    const sy = Math.round(drop.worldY);
    ctx.globalAlpha = Math.max(0, 1 - drop.life / drop.maxLife);
    ctx.fillStyle = drop.color;
    ctx.fillRect(sx, sy, drop.size, drop.size);
  }
  if (Array.isArray(rd.notes)) {
    for (const nt of rd.notes) {
      const nx = Math.round(nt.worldX - camX);
      const ny = Math.round(nt.worldY);
      ctx.globalAlpha = Math.max(0, 1 - nt.life / nt.maxLife);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(nx - 2, ny - 4, 6, 7);
      ctx.fillStyle = nt.color;
      ctx.fillRect(nx - 1, ny, 3, 2);
      ctx.fillRect(nx + 1, ny - 3, 1, 4);
      ctx.fillRect(nx + 1, ny - 3, 3, 1);
    }
  }
  ctx.globalAlpha = 1;

  // Step 5: Draw compact floating verse beat dots & step popup feedback above the umbrella.
  const centerScreenX = Math.round(rd.centerX - camX);
  if (rd.phase === "verse" && typeof drawPixelText === "function") {
    const verseSpec = VERSE_CHOREOGRAPHY[rd.verseIndex];
    const totalDots = verseSpec.steps.length;
    const barWidth = totalDots * 7 + 6;
    const barX = Math.round(centerScreenX - barWidth * 0.5);
    const barY = Math.round(rd.groundY - 76);

    ctx.fillStyle = "rgba(27, 18, 36, 0.86)";
    ctx.fillRect(barX, barY, barWidth, 8);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX + 0.5, barY + 0.5, barWidth - 1, 7);

    for (let dotIdx = 0; dotIdx < totalDots; dotIdx++) {
      const dx = barX + 4 + dotIdx * 7;
      ctx.fillStyle =
        dotIdx < rd.beatIndex
          ? "#fad672"
          : dotIdx === rd.beatIndex
            ? "#fff4e2"
            : "#4c4d66";
      ctx.fillRect(dx, barY + 2, 4, 4);
    }
  }

  if (rd.popupTimer > 0 && rd.popupText && typeof drawPixelText === "function") {
    const riseOffset = Math.round((1 - Math.min(1, rd.popupTimer)) * 8);
    const textX = Math.round(centerScreenX - (rd.popupText.length * 4) * 0.5);
    drawPixelText(ctx, textX, Math.round(rd.groundY - 88 - riseOffset), rd.popupText, rd.popupColor, "#1b1224");
  }

  // Step 6: Route live banter & emotional lines into activeBubbles (Poppy first during quick exchanges, then R.).
  if (Array.isArray(activeBubbles)) {
    if (rd.poppyLine && rd.poppyLineTimer > 0) {
      activeBubbles.push({
        name: "Poppy",
        text: rd.poppyLine,
        screenX: Math.max(44, Math.min((virtualW || 480) - 44, centerScreenX - 10)),
        headY: rd.groundY - 62,
        dist: 0,
        priority: -5,
      });
    } else if (rd.heroLine && rd.heroLineTimer > 0) {
      activeBubbles.push({
        name: heroName || "R.",
        text: rd.heroLine,
        screenX: Math.max(44, Math.min((virtualW || 480) - 44, centerScreenX + 8)),
        headY: rd.groundY - 62,
        dist: 0,
        priority: -4,
      });
    }
  }
}
