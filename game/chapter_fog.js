// Act VII Self-Contained Chapter: The Fog Forest Separation & Run-Into-Hug Reunion (Task H-05).
// Gate: Early Twilight Ruin Terrace (x = 11528, y = 208 -> exitX = 11564, exitY = 208).
//
// Grand 3200px, 4-Fork Emotional Odyssey (~4.5 minutes):
//   - Opening Beat (0..3.2s at px = 120): Silver-indigo mist rolls in; Poppy looks back (row 6 col 6):
//     "Wait... where'd his lamp go?" Cool desaturated mist overlay; calm 102 px/s pace.
//   - 4 Atmospheric Forks (x = 560, 1220, 1880, 2480):
//       Each fork splits into an Upper Mossy Cedar Ledge (y = 148, climbed via mossy bark steps)
//       and a Lower Hollow Path (y = 204).
//       * Decoy Will-o'-Wisps (cyan #58d8e8) bob before the WRONG branch (Lower F1, Upper F2,
//         Lower double-wisp bridge F3, Lower mire F4). Walking 130px into a decoy branch swirls
//         thick mist and returns Poppy softly (1.1s fade, 0 damage) to that fork's stone lantern.
//       * Every 2.4s (or on [E]/[G] call "R.!"), directional playWhistle(0.58, clarity) rings out
//         and 3 warm #fad672 concentric sound-wave arcs pulse from the TRUE branch (Upper F1,
//         Lower Hollow Log F2, Upper Stone Arch F3, Upper Fallen Cedar Trunk Climb F4).
//   - 3 Story Discoveries Along the True Branches:
//       * x = 840, y = 148: R.'s warm teal scarf caught on a cedar twig (row 6 col 5 hug).
//       * x = 1520, y = 204: R.'s dropped glove & glowing wax envelope -> helpers.onUnlockLetter10() ("quiet-panic").
//       * x = 2160, y = 148: Half-carved trail arrow in cedar bark ("P. + R. ->").
//   - Near-Fail Silence (x = 2720..2850): 3.0s hushed silence + soft heartbeat thump + Poppy sad whisper.
//   - 14-Second Reunion Hug & 360-Degree Lift-Spin (x >= 2860): R. sprints in from x = 3040, meets Poppy
//     at x = 2940, coupleDuet Row 1 (cols 0..9) embrace + relief squeeze + 4-frame 360 lift-spin + golden
//     shockwave blasting all fog clear + 32 sakura petals + crimson-gold scarf tied under her chin!

import {
  recordMissionFail,
  recordBeatCleared,
  evaluateGuidanceLadder,
  getEffortCelebrationLine,
  guardActorBounds,
} from "./guidance_director.js";
import {
  awardFestivalLight,
  drawActorBacklightRim,
  drawOutlinedEmote15x,
} from "./photo_reel.js";
import { clampChapterActor, expDamp } from "./physics_guard.js";

export const FOG_GATE = {
  id: "ch-fog",
  x: 11528,
  y: 208,
  exitX: 11564,
  exitY: 208,
  prompt: "E MIST TRAIL",
  title: "ACT VII CHAPTER: THE FOG FOREST",
};

const FOREST_WIDTH = 3200;
const LOWER_FLOOR_Y = 204;
const UPPER_LEDGE_Y = 148;

const FORK_SPECS = [
  {
    forkNumber: 1,
    forkX: 560,
    endX: 930,
    lanternX: 488,
    trueBranch: "upper",
    wrongBranch: "lower",
    whistleOrigin: { x: 608, y: 132 },
    wisps: [{ x: 604, y: 186, phase: 0.4 }],
    clarity: 0.54,
    label: "MOSSY CEDAR ROOTS",
  },
  {
    forkNumber: 2,
    forkX: 1220,
    endX: 1600,
    lanternX: 1148,
    trueBranch: "lower",
    wrongBranch: "upper",
    whistleOrigin: { x: 1268, y: 188 },
    wisps: [{ x: 1266, y: 130, phase: 1.7 }],
    clarity: 0.68,
    label: "HOLLOW CEDAR LOG",
  },
  {
    forkNumber: 3,
    forkX: 1880,
    endX: 2250,
    lanternX: 1808,
    trueBranch: "upper",
    wrongBranch: "lower",
    whistleOrigin: { x: 1928, y: 132 },
    wisps: [
      { x: 1920, y: 186, phase: 0.9 },
      { x: 1956, y: 181, phase: 2.6 },
    ],
    clarity: 0.82,
    label: "RUIN STONE ARCH",
  },
  {
    forkNumber: 4,
    forkX: 2480,
    endX: 2680,
    lanternX: 2408,
    trueBranch: "upper",
    wrongBranch: "lower",
    whistleOrigin: { x: 2530, y: 132 },
    wisps: [{ x: 2528, y: 188, phase: 3.1 }],
    clarity: 0.94,
    label: "FALLEN CEDAR CLIMB",
  },
];

const KEEPSAKE_CLUES = [
  {
    id: "teal_scarf",
    x: 840,
    y: UPPER_LEDGE_Y,
    prompt: "E WARM SCARF",
    line: "Wait, that's his scarf. Still warm.",
  },
  {
    id: "letter_10",
    x: 1520,
    y: LOWER_FLOOR_Y,
    prompt: "E WAX LETTER",
    line: "His glove. And he taped a note by the lantern.",
  },
  {
    id: "bark_arrow",
    x: 2160,
    y: UPPER_LEDGE_Y,
    prompt: "E CARVED BARK",
    line: "Idiot really marked the trees so I wouldn't get lost.",
  },
];

function buildForkPlatforms() {
  // Step 1: Build ascending mossy bark steps (204 -> 186 -> 167 -> 148), upper ledges, and east step-downs.
  const platforms = [];
  for (const fork of FORK_SPECS) {
    platforms.push(
      { x0: fork.forkX - 56, x1: fork.forkX - 34, y: 186, kind: "step", forkNumber: fork.forkNumber },
      { x0: fork.forkX - 36, x1: fork.forkX - 14, y: 167, kind: "step", forkNumber: fork.forkNumber },
      { x0: fork.forkX - 16, x1: fork.endX, y: UPPER_LEDGE_Y, kind: "ledge", forkNumber: fork.forkNumber },
      { x0: fork.endX - 2, x1: fork.endX + 22, y: 167, kind: "step", forkNumber: fork.forkNumber },
      { x0: fork.endX + 20, x1: fork.endX + 44, y: 186, kind: "step", forkNumber: fork.forkNumber }
    );
  }
  return platforms;
}

const FORK_PLATFORMS = buildForkPlatforms();

function isKeyDown(keys, code) {
  if (!keys) return false;
  if (typeof keys.has === "function") return keys.has(code);
  return Boolean(keys[code]);
}

function getForkForBeat(beatIndex) {
  const idx = Math.max(0, Math.min(FORK_SPECS.length - 1, (Number(beatIndex) || 1) - 1));
  return FORK_SPECS[idx];
}

function getActiveForkByX(px) {
  for (const fork of FORK_SPECS) {
    if (px < fork.endX + 36) return fork;
  }
  return null;
}

function emitWhistleWave(state, fork, audio) {
  // Step 1: Play directional stereo two-note whistle + spawn 3 warm #fad672 concentric sound-wave arcs!
  if (!fork) return;
  if (typeof audio?.playWhistle === "function") {
    audio.playWhistle(0.58, fork.clarity);
  } else {
    audio?.playBell?.(2);
  }
  for (let arcIdx = 0; arcIdx < 3; arcIdx++) {
    state.whistleArcs.push({
      originX: fork.whistleOrigin.x,
      originY: fork.whistleOrigin.y,
      delay: arcIdx * 0.16,
      life: 0,
      maxLife: 1.35,
      maxRadius: 34 + arcIdx * 14,
    });
  }
}

function triggerKeepsakeDiscovery(state, clue, audio, helpers) {
  if (!clue || state.cluesFound[clue.id]) return false;
  state.cluesFound[clue.id] = true;
  state.hugPoseTimer = 1.65;
  state.emoteCol = clue.id === "letter_10" ? 3 : 0;
  state.emoteTimer = 1.8;
  state.poppyLine = clue.line;
  state.poppyLineTimer = 3.2;

  if (clue.id === "letter_10") {
    audio?.playLetterOpen?.();
    helpers?.onUnlockLetter10?.();
    helpers?.onOpenLetter10?.();
  } else {
    audio?.playItemPickup?.();
  }
  return true;
}

export function createFogChapter(returnX = FOG_GATE.x, returnY = FOG_GATE.y, savedBeat = 1) {
  // Step 1: Resume cleanly at the saved fork checkpoint if she previously took an [ESC] breather!
  const clampedBeat = Math.max(1, Math.min(4, Number(savedBeat) || 1));
  const resumeFork = getForkForBeat(clampedBeat);
  const startX = clampedBeat > 1 ? resumeFork.lanternX : 120;

  return {
    active: true,
    fade: 1.0,
    exiting: false,
    exitDone: false,
    aborted: false,
    won: false,
    returnX,
    returnY,
    beat: clampedBeat,
    beatTimer: 0,
    watchdogTimer: 0,
    fails: 0,
    hintTier: 0,
    camX: Math.max(0, startX - 150),
    px: startX,
    py: LOWER_FLOOR_Y,
    pvx: 0,
    pvy: 0,
    pFacing: 1,
    pOnGround: true,
    pCrouch: false,
    jumpsLeft: 2,
    walkPhase: 0,
    doubleJumpSpinTimer: 0,
    hx: 3040,
    hy: LOWER_FLOOR_Y,
    hvx: 0,
    hFacing: -1,
    heroVanishGlimpseX: 308,
    openingTimer: clampedBeat > 1 ? 3.3 : 0,
    openingSpoken: clampedBeat > 1,
    whistleCooldown: 1.4,
    callCooldown: 0,
    prevCallKey: false,
    prevJumpKey: false,
    mistLoopTimer: 0,
    mistResetX: resumeFork.lanternX,
    silenceActive: false,
    silenceTimer: 0,
    heartbeatTimer: 0,
    silenceSpoken: false,
    reunionStarted: false,
    reunionTimer: 0,
    reunionStage: 0,
    fogDensity: 1.0,
    shockwaveRadius: 0,
    shockwaveAlpha: 0,
    scarfGifted: false,
    hugPoseTimer: 0,
    emoteCol: -1,
    emoteTimer: 0,
    heroEmoteCol: -1,
    heroEmoteTimer: 0,
    cluesFound: {},
    whistleArcs: [],
    callRings: [],
    guidePetals: [],
    sakuraPetals: [],
    stepRecoilTimers: {},
    heroLine: "",
    heroLineTimer: 0,
    poppyLine: "",
    poppyLineTimer: 0,
    hudTitle: "FIND R. IN THE FOG...",
    hudProgress: (clampedBeat - 1) * 0.22,
    signatureTriggered: false,
  };
}

export function interactFogChapter(state, audio, helpers) {
  // Step 1: Handle [E] inside chapter - inspect nearby keepsake clue OR call out "R.!" into the fog!
  if (!state || !state.active || state.exiting || state.reunionStarted || state.mistLoopTimer > 0) {
    return false;
  }

  for (const clue of KEEPSAKE_CLUES) {
    if (
      !state.cluesFound[clue.id] &&
      Math.abs(state.px - clue.x) <= 36 &&
      Math.abs(state.py - clue.y) <= 22
    ) {
      return triggerKeepsakeDiscovery(state, clue, audio, helpers);
    }
  }

  if (state.callCooldown <= 0) {
    state.callCooldown = 0.95;
    state.poppyLine = state.silenceActive ? "Hey, say something. I can't see anything." : "R.! Where are you?!";
    state.poppyLineTimer = 1.6;
    state.callRings.push({ x: state.px, y: state.py - 24, life: 0, maxLife: 0.7 });

    // During the 3.0s Near-Fail Silence (x = 2720..2850), no whistle answers!
    if (!state.silenceActive && state.px < 2720) {
      const fork = getActiveForkByX(state.px);
      emitWhistleWave(state, fork, audio);
      state.whistleCooldown = state.hintTier >= 2 ? 1.3 : 2.4;
    }
    return true;
  }
  return false;
}

function stepReunionSequence(state, dt, audio, helpers, herName, yourName) {
  // Step 1: Run the 14-second Run-Into-Hug, 360-degree Lift-Spin, Fog-Clearing Shockwave & Scarf Promise!
  void herName;
  void yourName;
  state.reunionTimer += dt;
  const elapsed = state.reunionTimer;
  const meetX = 2940;

  // Update shockwave ring and 32 celebratory sakura petals
  if (state.shockwaveAlpha > 0) {
    state.shockwaveRadius += 380 * dt;
    state.shockwaveAlpha = Math.max(0, state.shockwaveAlpha - dt * 0.72);
  }
  for (let idx = state.sakuraPetals.length - 1; idx >= 0; idx--) {
    const pt = state.sakuraPetals[idx];
    pt.life += dt;
    pt.x += pt.vx * dt + Math.sin(pt.life * 4 + pt.seed) * 10 * dt;
    pt.y += pt.vy * dt;
    pt.vy += 18 * dt;
    if (pt.life >= pt.maxLife) state.sakuraPetals.splice(idx, 1);
  }

  // Stage 0 (0.0..2.0s): R. shouts "POPPY!!" from x = 3040 and both sprint together to x = 2940!
  if (elapsed < 2.0) {
    state.reunionStage = 0;
    state.pFacing = 1;
    state.hFacing = -1;
    if (state.px < meetX - 6) {
      state.pvx = 96;
      state.px = Math.min(meetX - 6, state.px + state.pvx * dt);
      state.walkPhase += (Math.abs(state.pvx) / 14.0) * dt;
    } else {
      state.pvx = 0;
    }
    if (state.hx > meetX + 6) {
      state.hvx = -112;
      state.hx = Math.max(meetX + 6, state.hx + state.hvx * dt);
    } else {
      state.hvx = 0;
    }
    state.py = LOWER_FLOOR_Y;
    state.hy = LOWER_FLOOR_Y;
    return;
  }

  // Stage 1 (2.0..3.6s): Embrace impact + golden shockwave blasts ALL fog clear + 32 sakura petals erupt!
  if (state.reunionStage < 1) {
    state.reunionStage = 1;
    state.px = meetX;
    state.hx = meetX;
    state.pvx = 0;
    state.hvx = 0;
    state.shockwaveRadius = 8;
    state.shockwaveAlpha = 1.0;
    state.fogDensity = 0;
    state.emoteCol = 1;
    state.emoteTimer = 3.2;
    state.hudTitle = "FOUND IN THE FOG";
    state.hudProgress = 1.0;

    const petalColors = ["#f8bcc8", "#db80a2", "#fff4e2", "#fad672"];
    for (let petalIdx = 0; petalIdx < 32; petalIdx++) {
      const ang = (petalIdx / 32) * Math.PI * 2;
      const spd = 28 + (petalIdx % 5) * 14;
      state.sakuraPetals.push({
        x: meetX,
        y: 174,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        life: 0,
        maxLife: 4.6 + (petalIdx % 4) * 0.6,
        color: petalColors[petalIdx % petalColors.length],
        size: petalIdx % 3 === 0 ? 3 : 2,
        seed: petalIdx * 0.7,
      });
    }

    if (!state.signatureTriggered) {
      state.signatureTriggered = true;
      recordBeatCleared(helpers?.stats || {}, "fog", 4);
      awardFestivalLight(helpers?.stats, "fog_reunion");
      helpers?.onHitstop?.(0.06);
      helpers?.onZoom?.(0.14, 1.25, 2940, 178);
      helpers?.onSignature?.({
        id: "fog_reunion",
        caption: "Out of the fog",
        focusX: 2940,
        focusY: 178,
        festivalLightId: "fog_reunion",
      });
    }
  }

  if (elapsed < 3.6) {
    return;
  }

  // Stage 2 (3.6..5.2s): Deep relief squeeze
  if (elapsed < 5.2) {
    if (state.reunionStage < 2) {
      state.reunionStage = 2;
      state.poppyLine = "Don't just walk off like that again, seriously.";
      state.poppyLineTimer = 1.6;
      state.heroLine = "";
      state.heroLineTimer = 0;
    }
    return;
  }

  // Stage 3 (5.2..8.2s): Joyous 4-frame 360-degree lifted couple spin!
  if (elapsed < 8.2) {
    if (state.reunionStage < 3) {
      state.reunionStage = 3;
      state.emoteCol = 6;
      state.emoteTimer = 2.6;
      audio?.playNoteRing?.(5);
    }
    return;
  }

  // Stage 4 (8.2..9.8s): Forehead-to-forehead catch-breath hold
  if (elapsed < 9.8) {
    if (state.reunionStage < 4) {
      state.reunionStage = 4;
      const effort = getEffortCelebrationLine(helpers?.stats || {}, "fog");
      state.heroLine = effort.hardEarned
        ? "You kept listening through every trick in those woods and found me."
        : "You read the sound through the mist right away.";
      state.heroLineTimer = 1.6;
    }
    return;
  }

  // Stage 5 (9.8..12.2s): R. ties his crimson-gold scarf gently under Poppy's chin!
  if (elapsed < 12.2) {
    if (state.reunionStage < 5) {
      state.reunionStage = 5;
      state.scarfGifted = true;
      state.emoteCol = 0;
      state.emoteTimer = 2.2;
      state.heroLine =
        "I turned around and the mist swallowed the whole path. Never letting go of you like that again.";
      state.heroLineTimer = 2.4;
      audio?.playItemPickup?.();
    }
    return;
  }

  // Stage 6 (12.2..14.0s): Walk out together hand-in-hand on foot toward the east ruin arch!
  if (state.reunionStage < 6) {
    state.reunionStage = 6;
    state.px = meetX - 8;
    state.hx = meetX + 10;
    state.pFacing = 1;
    state.hFacing = 1;
  }
  state.pvx = 76;
  state.hvx = 76;
  state.px += state.pvx * dt;
  state.hx += state.hvx * dt;
  state.walkPhase += (Math.abs(state.pvx) / 14.0) * dt;

  if (elapsed >= 13.55 && !state.exiting) {
    state.won = true;
    state.exiting = true;
  }
}

export function stepFogChapter(state, dt, keys, audio, helpers) {
  if (!state || !state.active) return;
  const clampedDt = Math.min(0.1, Math.max(0, Number(dt) || 0));

  // Step 1: Smooth fade-out curtain when exiting (either via [ESC]/West Arch breather or East Reunion win).
  if (state.exiting) {
    if (state.aborted) {
      recordBeatCleared(helpers?.stats || {}, "fog", state.beat);
    }
    state.fade = Math.min(1, state.fade + clampedDt / 0.45);
    if (state.reunionStarted && state.reunionStage === 6) {
      state.px += 72 * clampedDt;
      state.hx += 72 * clampedDt;
      state.walkPhase += (72 / 14.0) * clampedDt;
    }
    if (state.fade >= 1) {
      state.exitDone = true;
    }
    return;
  }

  state.fade = Math.max(0, state.fade - clampedDt / 0.45);
  // NaN / bounds anti-softlock watchdog for Poppy and R. inside the Silver Fog!
  if (!Number.isFinite(state.px) || !Number.isFinite(state.py) || state.py > 280 || state.px < -24) {
    state.px = Math.max(24, Number(state.checkpointX) || 64);
    state.py = 192;
    state.pvx = 0;
    state.pvy = 0;
  }
  if (!Number.isFinite(state.hx) || !Number.isFinite(state.hy)) {
    state.hx = state.px + 32;
    state.hy = state.py;
  }

  // Decay speech, emote, hug-pose, call-ring, whistle-arc & step-recoil timers.
  if ((state.fade || 0) <= 0.18) {
    if (state.heroLineTimer > 0) state.heroLineTimer = Math.max(0, state.heroLineTimer - clampedDt);
    if (state.poppyLineTimer > 0) state.poppyLineTimer = Math.max(0, state.poppyLineTimer - clampedDt);
  }
  if (state.emoteTimer > 0) state.emoteTimer = Math.max(0, state.emoteTimer - clampedDt);
  if (state.heroEmoteTimer > 0) state.heroEmoteTimer = Math.max(0, state.heroEmoteTimer - clampedDt);
  if (state.hugPoseTimer > 0) state.hugPoseTimer = Math.max(0, state.hugPoseTimer - clampedDt);
  if (state.callCooldown > 0) state.callCooldown = Math.max(0, state.callCooldown - clampedDt);
  if (state.doubleJumpSpinTimer > 0) {
    state.doubleJumpSpinTimer = Math.max(0, state.doubleJumpSpinTimer - clampedDt);
  }
  for (const key of Object.keys(state.stepRecoilTimers)) {
    state.stepRecoilTimers[key] = Math.max(0, state.stepRecoilTimers[key] - clampedDt * 7);
    if (state.stepRecoilTimers[key] <= 0) delete state.stepRecoilTimers[key];
  }
  for (let idx = state.whistleArcs.length - 1; idx >= 0; idx--) {
    const arc = state.whistleArcs[idx];
    if (arc.delay > 0) {
      arc.delay -= clampedDt;
    } else {
      arc.life += clampedDt;
      if (arc.life >= arc.maxLife) state.whistleArcs.splice(idx, 1);
    }
  }
  for (let idx = state.callRings.length - 1; idx >= 0; idx--) {
    const ring = state.callRings[idx];
    ring.life += clampedDt;
    if (ring.life >= ring.maxLife) state.callRings.splice(idx, 1);
  }
  for (let idx = state.guidePetals.length - 1; idx >= 0; idx--) {
    const gp = state.guidePetals[idx];
    gp.life += clampedDt;
    gp.x += gp.vx * clampedDt;
    gp.y += gp.vy * clampedDt + Math.sin(gp.life * 5) * 8 * clampedDt;
    if (gp.life >= gp.maxLife) state.guidePetals.splice(idx, 1);
  }

  // Step 2: Check Escape key breather exit so she is never trapped.
  if ((isKeyDown(keys, "Escape") || isKeyDown(keys, "ShiftLeft") || isKeyDown(keys, "ShiftRight")) && !state.reunionStarted) {
    recordBeatCleared(helpers?.stats || {}, "fog", state.beat);
    state.aborted = true;
    state.exiting = true;
    return;
  }

  // Step 3: Opening 3.2s beat at px = 120 - mist rolls over R.'s distant lantern; Poppy looks back!
  if (state.openingTimer < 3.2) {
    if (state.openingTimer === 0) {
      audio?.playWind?.();
      helpers?.onDuckMusic?.(0.32);
    }
    state.openingTimer += clampedDt;
    if (state.openingTimer >= 0.75 && !state.openingSpoken) {
      state.openingSpoken = true;
      state.pFacing = -1;
      state.emoteCol = 4;
      state.emoteTimer = 1.9;
      state.poppyLine = "Wait... where'd his lamp go?";
      state.poppyLineTimer = 2.6;
    }
    if (state.openingTimer >= 3.2) {
      state.pFacing = 1;
    }
  }

  // Step 4: If Reunion sequence is active (x >= 2860), delegate directly to 14s choreography.
  if (state.reunionStarted) {
    state.watchdogTimer += clampedDt;
    if (state.watchdogTimer > 18.0 && !state.exiting) {
      state.won = true;
      state.exiting = true;
    }
    stepReunionSequence(state, clampedDt, audio, helpers);
    const targetCam = Math.max(0, Math.min(FOREST_WIDTH - 480, 2940 - 240));
    state.camX += (targetCam - state.camX) * Math.min(1, clampedDt * 5.2);
    return;
  }

  // Step 5: Handle soft 1.1s mist-swirl reset when Poppy walks 130px down a cyan wisp decoy branch!
  if (state.mistLoopTimer > 0) {
    state.mistLoopTimer -= clampedDt;
    state.watchdogTimer += clampedDt;
    if (state.mistLoopTimer <= 0.55 && state.px !== state.mistResetX) {
      state.px = state.mistResetX;
      state.py = LOWER_FLOOR_Y;
      state.pvx = 0;
      state.pvy = 0;
      state.pOnGround = true;
      state.pFacing = 1;
    }
    if (state.mistLoopTimer <= 0 || state.watchdogTimer > 9.0) {
      state.mistLoopTimer = 0;
      state.watchdogTimer = 0;
    }
    const targetCam = Math.max(0, Math.min(FOREST_WIDTH - 480, state.px - 170));
    state.camX += (targetCam - state.camX) * Math.min(1, clampedDt * 6.0);
    return;
  }

  state.watchdogTimer = 0;

  // Step 6: Horizontal & vertical platformer physics (calm 102 px/s speed; 62 px/s in Near-Fail Silence).
  const moveLeft = isKeyDown(keys, "KeyA") || isKeyDown(keys, "ArrowLeft");
  const moveRight = isKeyDown(keys, "KeyD") || isKeyDown(keys, "ArrowRight");
  const crouchHeld = isKeyDown(keys, "KeyS") || isKeyDown(keys, "ArrowDown");
  const jumpHeld =
    isKeyDown(keys, "Space") || isKeyDown(keys, "KeyW") || isKeyDown(keys, "ArrowUp");
  const callHeld = isKeyDown(keys, "KeyG") || isKeyDown(keys, "KeyF") || isKeyDown(keys, "KeyE");

  if (callHeld && !state.prevCallKey) {
    interactFogChapter(state, audio, helpers);
  }
  state.prevCallKey = callHeld;

  state.pCrouch = crouchHeld && state.pOnGround;
  const moveDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
  const maxRunSpeed = state.silenceActive ? 62 : state.openingTimer < 2.2 ? 42 : 102;
  state.pvx = state.pCrouch ? 0 : moveDir * maxRunSpeed;

  if (moveDir !== 0 && !state.pCrouch) {
    state.pFacing = moveDir;
    state.walkPhase += clampedDt * (Math.abs(state.pvx) / 102) * 7.2;
  }

  if (jumpHeld && !state.prevJumpKey && state.jumpsLeft > 0) {
    const isFirstJump = state.pOnGround || state.jumpsLeft === 2;
    state.pvy = isFirstJump ? -218 : -198;
    state.pOnGround = false;
    state.jumpsLeft = isFirstJump ? 1 : 0;
    if (isFirstJump) {
      audio?.playJump?.();
    } else {
      state.doubleJumpSpinTimer = 0.32;
      audio?.playDoubleJump?.();
    }
  }
  state.prevJumpKey = jumpHeld;

  const prevY = state.py;
  state.px += state.pvx * clampedDt;
  state.pvy += 560 * clampedDt;
  state.py += state.pvy * clampedDt;
  state.pOnGround = false;

  // Collide cleanly with mossy bark steps & upper cedar ledges (plus 8px forgiving top-edge mantle!).
  if (state.pvy >= 0 && !crouchHeld) {
    for (let platIdx = 0; platIdx < FORK_PLATFORMS.length; platIdx++) {
      const plat = FORK_PLATFORMS[platIdx];
      if (state.px >= plat.x0 - 6 && state.px <= plat.x1 + 6) {
        if (prevY <= plat.y + 8 && state.py >= plat.y) {
          state.py = plat.y;
          state.pvy = 0;
          state.pOnGround = true;
          state.jumpsLeft = 2;
          if (prevY < plat.y - 2) {
            state.stepRecoilTimers[platIdx] = 1.0;
          }
          break;
        }
      }
    }
  }

  if (state.py >= LOWER_FLOOR_Y) {
    state.py = LOWER_FLOOR_Y;
    state.pvy = 0;
    state.pOnGround = true;
    state.jumpsLeft = 2;
  }

  // Walking left past px < 36 exits cleanly while saving beat progress!
  if (state.px < 36) {
    recordBeatCleared(helpers?.stats || {}, "fog", state.beat);
    state.aborted = true;
    state.exiting = true;
    return;
  }

  // 9-second physics bounds sanitizer via guardActorBounds.
  const currentFork = getActiveForkByX(state.px) || FORK_SPECS[FORK_SPECS.length - 1];
  const actorProxy = {
    x: state.px,
    y: state.py,
    vx: state.pvx,
    vy: state.pvy,
    onGround: state.pOnGround,
  };
  if (guardActorBounds(actorProxy, currentFork.lanternX, LOWER_FLOOR_Y, 20, FOREST_WIDTH - 32, 258)) {
    state.px = actorProxy.x;
    state.py = actorProxy.y;
    state.pvx = actorProxy.vx;
    state.pvy = actorProxy.vy;
    state.pOnGround = actorProxy.onGround;
  }

  // Step 7: Auto-touch keepsake discoveries along the true branches so she never misses a story moment!
  for (const clue of KEEPSAKE_CLUES) {
    if (
      !state.cluesFound[clue.id] &&
      Math.abs(state.px - clue.x) <= 20 &&
      Math.abs(state.py - clue.y) <= 18
    ) {
      triggerKeepsakeDiscovery(state, clue, audio, helpers);
    }
  }

  // Step 8: Track fork beat progression, decoy wisp mist loops (+130px into wrong branch), and 5-Layer Guidance!
  for (const fork of FORK_SPECS) {
    if (state.px >= fork.endX + 24 && state.beat <= fork.forkNumber) {
      state.beat = Math.min(4, fork.forkNumber + 1);
      state.beatTimer = 0;
      recordBeatCleared(helpers?.stats || {}, "fog", state.beat);
    }

    // Decoy branch detection: walking 130px down the WRONG branch swirls mist and softly resets!
    if (state.px >= fork.forkX + 130 && state.px <= fork.endX - 10) {
      const onUpper = state.py <= 174;
      const inWrongBranch =
        (fork.wrongBranch === "upper" && onUpper) ||
        (fork.wrongBranch === "lower" && !onUpper);
      if (inWrongBranch) {
        if (state.hintTier >= 3) {
          // Tier 3 Story Save: R.'s golden lantern beam parts the mist and lifts her onto the true path!
          state.py = fork.trueBranch === "upper" ? UPPER_LEDGE_Y : LOWER_FLOOR_Y;
          state.pvy = 0;
          state.pOnGround = true;
          state.heroLine = "Oh hey, right here. Stay next to me.";
          state.heroLineTimer = 2.8;
        } else {
          state.fails = recordMissionFail(helpers?.stats || {}, "fog");
          state.mistLoopTimer = 1.1;
          state.mistResetX = fork.lanternX;
          state.pvx = 0;
          state.emoteCol = 4;
          state.emoteTimer = 1.1;
          state.poppyLine = "Wait, I looped right back to the lantern.";
          state.poppyLineTimer = 1.6;
          audio?.playWind?.();

          const postFail = evaluateGuidanceLadder(
            helpers?.stats || {},
            "fog",
            state.beatTimer,
            state.hintTier
          );
          if (postFail.tier > state.hintTier) {
            state.hintTier = postFail.tier;
            if (postFail.message) {
              if (state.hintTier === 1) {
                state.poppyLine =
                  "The blue lights just take you in circles. Follow my whistle instead.";
                state.poppyLineTimer = 3.6;
              } else {
                state.heroLine = postFail.message;
                state.heroLineTimer = 3.4;
              }
            }
          }
          return;
        }
      }
    }
  }

  state.hudProgress = Math.max(0, Math.min(0.96, (state.px - 120) / (2860 - 120)));

  // Step 9: Evaluate 5-Layer Guidance timer on active fork + periodic directional whistle & Tier 2 golden petals.
  if (state.px < 2720) {
    state.beatTimer += clampedDt;
    const guidance = evaluateGuidanceLadder(
      helpers?.stats || {},
      "fog",
      state.beatTimer,
      state.hintTier
    );
    if (guidance.upgraded) {
      state.hintTier = guidance.tier;
      if (state.hintTier === 1) {
        state.poppyLine =
          "The blue lights just take you in circles. Follow my whistle instead.";
        state.poppyLineTimer = 3.6;
      } else if (guidance.message) {
        state.heroLine = guidance.message;
        state.heroLineTimer = 3.4;
      }
    }

    const activeFork = getActiveForkByX(state.px);
    state.whistleCooldown -= clampedDt;
    if (state.whistleCooldown <= 0 && state.openingTimer >= 2.6 && activeFork) {
      emitWhistleWave(state, activeFork, audio);
      state.whistleCooldown = state.hintTier >= 2 ? 1.3 : 2.4;

      // Tier 2 Assist: drift golden lantern paper petals directly into the true branch entrance!
      if (state.hintTier >= 2) {
        for (let pIdx = 0; pIdx < 4; pIdx++) {
          state.guidePetals.push({
            x: activeFork.forkX - 24 + pIdx * 8,
            y: activeFork.trueBranch === "upper" ? UPPER_LEDGE_Y - 12 : LOWER_FLOOR_Y - 16,
            vx: 26 + pIdx * 4,
            vy: activeFork.trueBranch === "upper" ? -6 : 2,
            life: 0,
            maxLife: 1.45,
          });
        }
      }
    }
  }

  // Step 10: Near-Fail Silence (x = 2720..2850) - 3.0s hushed silence + soft heartbeat thump!
  if (state.px >= 2720 && state.px < 2860) {
    if (!state.silenceActive) {
      state.silenceActive = true;
      state.silenceTimer = 0;
      state.heartbeatTimer = 0.15;
      state.whistleArcs = [];
      state.hudTitle = "...";
    }
    state.silenceTimer += clampedDt;
    state.heartbeatTimer -= clampedDt;
    if (state.heartbeatTimer <= 0 && state.silenceTimer <= 3.1) {
      state.heartbeatTimer = 0.95;
      audio?.playLand?.("grass", 0.3);
    }
    if (!state.silenceSpoken && state.silenceTimer >= 0.45) {
      state.silenceSpoken = true;
      state.emoteCol = 5;
      state.emoteTimer = 2.0;
      state.poppyLine = "Hey, say something. I can't see anything.";
      state.poppyLineTimer = 2.6;
    }
  } else {
    state.silenceActive = false;
  }

  // Step 11: Trigger 14-Second Reunion Hug & 360 Lift-Spin once Poppy reaches x >= 2860!
  if (state.px >= 2860 && !state.reunionStarted) {
    state.reunionStarted = true;
    state.reunionTimer = 0;
    state.reunionStage = 0;
    state.silenceActive = false;
    state.hx = 3040;
    state.hy = LOWER_FLOOR_Y;
    state.heroEmoteCol = 3;
    state.heroEmoteTimer = 1.9;
    state.emoteCol = 3;
    state.emoteTimer = 1.9;
    state.heroLine = "POPPY!!";
    state.heroLineTimer = 1.8;
    state.poppyLine = "R.!!";
    state.poppyLineTimer = 1.2;
    if (typeof audio?.playWhistle === "function") {
      audio.playWhistle(0.18, 1.0);
    } else {
      audio?.playBell?.(4);
    }
  }

  // Smooth camera tracking ahead of Poppy
  const targetCamX = Math.max(0, Math.min(FOREST_WIDTH - 480, state.px - 168));
  state.camX = expDamp(state.camX, targetCamX, 5.6, clampedDt);
  clampChapterActor(state, "px", "py", "pvx", "pvy", { minX: 24, maxX: FOREST_WIDTH - 28, minY: 20, maxY: LOWER_FLOOR_Y + 6 }, 80, LOWER_FLOOR_Y);
}

function drawFogForestBackdrop(ctx, state, imgs, time, virtualW, virtualH) {
  // Step 1: Blend from cool desaturated indigo mist sky into warm golden-rose twilight as fog blasts clear!
  const warmMix = 1 - state.fogDensity;
  const skyGrad = ctx.createLinearGradient(0, 0, 0, LOWER_FLOOR_Y);
  // Step 1: Composite ORIGINAL moonlit/sunset sky, clouds, bg_bamboo -> bg_orchard & real foreground trees!
  if (imgs?.skyMoonlit) {
    ctx.drawImage(imgs.skyMoonlit, 0, 0, virtualW, virtualH);
    if (warmMix > 0.02 && imgs?.skySunset) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, warmMix);
      ctx.drawImage(imgs.skySunset, 0, 0, virtualW, virtualH);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
  if (imgs?.clouds) {
    const cloudOff = -(((Math.round(state.camX * 0.08 + time * 3) % imgs.clouds.width) + imgs.clouds.width) % imgs.clouds.width);
    for (let cx = cloudOff; cx < virtualW + imgs.clouds.width; cx += imgs.clouds.width) {
      ctx.drawImage(imgs.clouds, cx, 0, imgs.clouds.width, virtualH);
    }
  }

  // Real painted parallax bamboo forest -> warm sunset orchard hills as mist lifts!
  if (imgs?.bgBamboo) {
    const bw = imgs.bgBamboo.width;
    const bOff = -(((Math.round(state.camX * 0.24) % bw) + bw) % bw);
    for (let bx = bOff; bx < virtualW + bw; bx += bw) {
      ctx.drawImage(imgs.bgBamboo, bx, LOWER_FLOOR_Y - 140);
    }
  }
  if (warmMix > 0.05 && imgs?.bgOrchard) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, warmMix);
    const ow = imgs.bgOrchard.width;
    const oOff = -(((Math.round(state.camX * 0.28) % ow) + ow) % ow);
    for (let ox = oOff; ox < virtualW + ow; ox += ow) {
      ctx.drawImage(imgs.bgOrchard, ox, LOWER_FLOOR_Y - 140);
    }
    ctx.restore();
  }

  // Grounded foreground bamboo clusters & weeping willow depth sprites
  if (imgs?.bamboo) {
    for (let treeWorldX = 64; treeWorldX < 3200; treeWorldX += 188) {
      const sx = Math.round(treeWorldX - state.camX * 0.72);
      if (sx < -68 || sx > virtualW + 68) continue;
      ctx.drawImage(imgs.bamboo, sx - 32, LOWER_FLOOR_Y - 132);
    }
  }
  if (imgs?.willow) {
    for (let wx = 420; wx < 3100; wx += 560) {
      const sx = Math.round(wx - state.camX * 0.85);
      if (sx < -116 || sx > virtualW + 116) continue;
      ctx.drawImage(imgs.willow, sx - 56, LOWER_FLOOR_Y - 122);
    }
  }

  // Soft diagonal forest mist shafts & rolling clouds
  if (state.fogDensity > 0.02) {
    ctx.fillStyle = `rgba(196, 214, 238, ${(0.11 * state.fogDensity).toFixed(3)})`;
    for (let band = 0; band < 4; band++) {
      const driftX = Math.round(((time * (9 + band * 2.5) + band * 124 - state.camX * 0.52) % (virtualW + 200)) - 100);
      const bandY = 92 + band * 24;
      ctx.fillRect(driftX, bandY, 168, 12);
    }
  }

  // Mossy bamboo-stone floor using REAL tiles_world.png Row 4 + ground_strata_stone.png!
  for (let wx = Math.floor(state.camX / 16) * 16 - 16; wx < state.camX + virtualW + 32; wx += 16) {
    const sx = Math.round(wx - state.camX);
    const tx = Math.floor(wx / 16);
    const col = 1 + (Math.abs(tx * 7) % 2);
    if (imgs?.tiles) {
      ctx.drawImage(imgs.tiles, col * 16, 4 * 16, 16, 16, sx, LOWER_FLOOR_Y, 16, 16);
    } else {
      ctx.fillStyle = "#1d4338";
      ctx.fillRect(sx, LOWER_FLOOR_Y, 16, 16);
    }
    if (imgs?.groundStrataStone) {
      const subX = (((tx % 16) + 16) % 16) * 16;
      ctx.drawImage(imgs.groundStrataStone, subX, 0, 16, 64, sx, LOWER_FLOOR_Y + 16, 16, 64);
    } else {
      ctx.fillStyle = "#262838";
      ctx.fillRect(sx, LOWER_FLOOR_Y + 16, 16, 64);
    }
  }

  // West Breather Ruin Arch (x = 34) & East Shrine Arch (x = 3110) using REAL painted sprites!
  const westArchX = Math.round(34 - state.camX);
  if (westArchX > -96 && westArchX < virtualW + 96 && imgs?.ruinArch) {
    ctx.drawImage(imgs.ruinArch, westArchX - 48, LOWER_FLOOR_Y - 86);
  }
  const eastArchX = Math.round(3110 - state.camX);
  if (eastArchX > -96 && eastArchX < virtualW + 96 && imgs?.shrineArch) {
    ctx.drawImage(imgs.shrineArch, eastArchX - 56, LOWER_FLOOR_Y - 102);
  }
}

function drawForkStructuresAndClues(ctx, state, imgs, time, virtualW, drawPixelText) {
  // Step 1: Draw Tier 3 R. golden lantern beam illuminating the true ledges if Tier 3 is active!
  if (state.hintTier >= 3 && state.fogDensity > 0.1) {
    const activeFork = getActiveForkByX(state.px);
    if (activeFork) {
      const targetY = activeFork.trueBranch === "upper" ? UPPER_LEDGE_Y - 12 : LOWER_FLOOR_Y - 12;
      const beamX = Math.round(activeFork.forkX - state.camX);
      const grad = ctx.createLinearGradient(virtualW, 50, beamX - 20, targetY);
      grad.addColorStop(0, "rgba(250, 214, 114, 0.30)");
      grad.addColorStop(1, "rgba(250, 214, 114, 0.04)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(virtualW, 38);
      ctx.lineTo(virtualW, 96);
      ctx.lineTo(beamX - 24, targetY + 18);
      ctx.lineTo(beamX - 24, targetY - 22);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Step 2: Draw stone checkpoint lanterns, hollow log / stone arch / fallen cedar props, and mossy ledges.
  for (const fork of FORK_SPECS) {
    const lanternScreenX = Math.round(fork.lanternX - state.camX);
    if (lanternScreenX > -40 && lanternScreenX < virtualW + 40) {
      if (imgs?.lantern) {
        ctx.drawImage(imgs.lantern, lanternScreenX - 24, LOWER_FLOOR_Y - 43);
      } else {
        ctx.fillStyle = "#4c4d66";
        ctx.fillRect(lanternScreenX - 4, LOWER_FLOOR_Y - 24, 8, 24);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(lanternScreenX - 2, LOWER_FLOOR_Y - 21, 4, 5);
      }

      const halo = ctx.createRadialGradient(
        lanternScreenX,
        LOWER_FLOOR_Y - 19,
        2,
        lanternScreenX,
        LOWER_FLOOR_Y - 19,
        26
      );
      halo.addColorStop(0, "rgba(250, 214, 114, 0.34)");
      halo.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lanternScreenX, LOWER_FLOOR_Y - 19, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distinct fork landmarks (Fork 2 Lower Hollow Log, Fork 3 Upper Stone Arch & Lower Timber Bridge, Fork 4 Fallen Cedar)
    const fx = Math.round(fork.forkX - state.camX);
    if (fx > -420 && fx < virtualW + 80) {
      if (fork.forkNumber === 2) {
        ctx.fillStyle = "#4f2e2b";
        ctx.fillRect(fx + 18, LOWER_FLOOR_Y - 30, 112, 10);
        ctx.fillStyle = "#3f7a62";
        ctx.fillRect(fx + 22, LOWER_FLOOR_Y - 32, 104, 3);
      } else if (fork.forkNumber === 3) {
        ctx.fillStyle = "#767691";
        ctx.fillRect(fx + 24, UPPER_LEDGE_Y - 38, 6, 38);
        ctx.fillRect(fx + 66, UPPER_LEDGE_Y - 38, 6, 38);
        ctx.fillRect(fx + 20, UPPER_LEDGE_Y - 43, 56, 6);
        ctx.fillStyle = "#4f2e2b";
        ctx.fillRect(fx + 16, LOWER_FLOOR_Y - 2, 128, 4);
      } else if (fork.forkNumber === 4) {
        ctx.fillStyle = "#562f2d";
        ctx.fillRect(fx - 12, UPPER_LEDGE_Y + 4, 206, 16);
        ctx.fillStyle = "#1e3b68";
        ctx.fillRect(fx + 14, LOWER_FLOOR_Y - 1, 168, 4);
      }
    }

    // Alluring cyan Will-o'-Wisps bobbing before the WRONG branch!
    for (const wisp of fork.wisps) {
      const wx = Math.round(wisp.x - state.camX + Math.sin(time * 2.7 + wisp.phase) * 5);
      const wy = Math.round(wisp.y + Math.cos(time * 3.4 + wisp.phase) * 4);
      if (wx < -30 || wx > virtualW + 30) continue;

      const wispGlow = ctx.createRadialGradient(wx, wy, 1, wx, wy, 16);
      wispGlow.addColorStop(0, "rgba(201, 235, 242, 0.75)");
      wispGlow.addColorStop(0.5, "rgba(88, 160, 196, 0.36)");
      wispGlow.addColorStop(1, "rgba(88, 160, 196, 0)");
      ctx.fillStyle = wispGlow;
      ctx.beginPath();
      ctx.arc(wx, wy, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#58a0c4";
      ctx.fillRect(wx - 3, wy - 3, 6, 6);
      ctx.fillStyle = "#c9ebf2";
      ctx.fillRect(wx - 2, wy - 2, 4, 4);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(wx - 1, wy - 1, 2, 2);
    }
  }

  // Mossy bark steps & upper cedar ledges (with physical 2px recoil dip on landing!)
  for (let platIdx = 0; platIdx < FORK_PLATFORMS.length; platIdx++) {
    const plat = FORK_PLATFORMS[platIdx];
    const x0 = Math.round(plat.x0 - state.camX);
    const width = Math.round(plat.x1 - plat.x0);
    if (x0 + width < -20 || x0 > virtualW + 20) continue;
    const dip = Math.round((state.stepRecoilTimers[platIdx] || 0) * 2);
    const y0 = Math.round(plat.y + dip);

    ctx.fillStyle = "#1b1224";
    ctx.fillRect(x0 - 1, y0 - 1, width + 2, 8);
    ctx.fillStyle = "#4f2e2b";
    ctx.fillRect(x0, y0 + 2, width, 4);
    ctx.fillStyle = plat.kind === "ledge" ? "#46884b" : "#78b853";
    ctx.fillRect(x0, y0, width, 2);
  }

  // Step 3: Draw the 3 warm keepsake discoveries on the true branches!
  for (const clue of KEEPSAKE_CLUES) {
    const cx = Math.round(clue.x - state.camX);
    const cy = Math.round(clue.y);
    if (cx < -40 || cx > virtualW + 40) continue;
    const found = Boolean(state.cluesFound[clue.id]);

    if (clue.id === "teal_scarf") {
      // Cedar twig + R.'s fluttering warm teal scarf (until Poppy hugs it!)
      ctx.fillStyle = "#4f2e2b";
      ctx.fillRect(cx - 2, cy - 24, 3, 24);
      ctx.fillRect(cx, cy - 19, 8, 2);
      if (!found) {
        const flutter = Math.round(Math.sin(time * 4.2) * 2);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(cx + 3, cy - 20, 9, 10);
        ctx.fillStyle = "#2e5c5c";
        ctx.fillRect(cx + 4, cy - 19, 7, 4);
        ctx.fillStyle = "#8ce0d2";
        ctx.fillRect(cx + 5 + flutter, cy - 15, 5, 4);
      }
    } else if (clue.id === "letter_10") {
      // Old stone lantern + R.'s dropped glove & glowing wax-sealed Letter 10 ("quiet-panic")
      ctx.fillStyle = "#4c4d66";
      ctx.fillRect(cx - 12, cy - 18, 7, 18);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(cx - 10, cy - 14, 3, 4);
      ctx.fillStyle = "#3a2328";
      ctx.fillRect(cx - 2, cy - 4, 6, 4);
      if (!found) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(cx + 5, cy - 8, 9, 7);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(cx + 6, cy - 7, 7, 5);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(cx + 9, cy - 5, 2, 2);
      }
    } else if (clue.id === "bark_arrow") {
      // Cedar trunk with half-carved trail mark "P. + R. ->"
      ctx.fillStyle = "#4f2e2b";
      ctx.fillRect(cx - 14, cy - 44, 28, 44);
      ctx.fillStyle = "#cbb08c";
      ctx.fillRect(cx - 10, cy - 28, 20, 12);
      if (typeof drawPixelText === "function") {
        drawPixelText(ctx, cx - 12, cy - 38, "P.+R.->", "#fad672", "#1b1224");
      }
    }

    if (
      !found &&
      Math.abs(state.px - clue.x) <= 36 &&
      Math.abs(state.py - clue.y) <= 22 &&
      typeof drawPixelText === "function"
    ) {
      const boxW = clue.prompt.length * 4 + 8;
      const bx = Math.round(cx - boxW * 0.5);
      const by = cy - 46;
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(bx, by, boxW, 9);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, 8);
      drawPixelText(ctx, bx + 4, by + 2, clue.prompt, "#fad672", "#1b1224");
    }
  }

  // Step 4: Draw Tier 2 golden paper lantern petals & 3 warm #fad672 concentric acoustic whistle arcs!
  for (const gp of state.guidePetals) {
    const gx = Math.round(gp.x - state.camX);
    const gy = Math.round(gp.y);
    ctx.globalAlpha = Math.max(0, 1 - gp.life / gp.maxLife);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(gx, gy, 3, 2);
  }
  ctx.globalAlpha = 1;

  for (const arc of state.whistleArcs) {
    if (arc.delay > 0) continue;
    const progress = arc.life / arc.maxLife;
    const radius = 6 + progress * arc.maxRadius;
    const ax = Math.round(arc.originX - state.camX);
    const ay = Math.round(arc.originY);
    if (ax < -80 || ax > virtualW + 80) continue;

    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - progress) * 0.72);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax, ay, radius, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();
    ctx.restore();
  }

  for (const ring of state.callRings) {
    const progress = ring.life / ring.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - progress) * 0.55);
    ctx.strokeStyle = "#fff4e2";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(ring.x - state.camX), Math.round(ring.y), 5 + progress * 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  void imgs;
}

function drawActorsAndReunion(ctx, state, imgs, styledPoppyImg, time) {
  const poppySheet = styledPoppyImg || imgs?.poppy;
  const duetSheet = imgs?.coupleDuet;
  const hasDuet = Boolean(duetSheet && (duetSheet.width >= 640 || duetSheet.naturalWidth >= 640));

  // Step 1: Opening 0..1.1s fleeting glimpse of R.'s lantern vanishing behind silver mist!
  if (state.openingTimer < 1.15) {
    const gx = Math.round(state.heroVanishGlimpseX + state.openingTimer * 24 - state.camX);
    const vanishAlpha = Math.max(0, 1 - state.openingTimer / 1.1);
    ctx.save();
    ctx.globalAlpha = vanishAlpha * 0.7;
    if (imgs?.companion) {
      ctx.drawImage(imgs.companion, 48, 0, 48, 48, gx - 24, LOWER_FLOOR_Y - 42, 48, 48);
    }
    ctx.fillStyle = "#fad672";
    ctx.fillRect(gx + 8, LOWER_FLOOR_Y - 22, 4, 5);
    ctx.restore();
  }

  // Step 2: 14-Second Reunion Choreography (coupleDuet Row 1 cols 0..9 + shockwave + 32 sakura petals)!
  if (state.reunionStarted) {
    const elapsed = state.reunionTimer;
    const pScreenX = Math.round(state.px - state.camX);
    const hScreenX = Math.round(state.hx - state.camX);

    if (state.shockwaveAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = state.shockwaveAlpha;
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(Math.round(2940 - state.camX), 178, state.shockwaveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Stages 1..5 (2.0s .. 12.2s): Joined couple embrace, squeeze, 360 lift-spin, forehead touch & scarf tie!
    if (elapsed >= 2.0 && elapsed < 12.2) {
      const centerScreenX = Math.round(2940 - state.camX);
      const liftY = elapsed >= 5.2 && elapsed < 8.2 ? -5 : 0;
      drawActorBacklightRim(ctx, centerScreenX, LOWER_FLOOR_Y, 1.35);

      if (hasDuet) {
        let duetCol = 2;
        if (elapsed < 3.6) {
          duetCol = 2; // Embrace impact
        } else if (elapsed < 5.2) {
          duetCol = 3; // Deep relief squeeze
        } else if (elapsed < 8.2) {
          duetCol = 4 + (Math.floor((elapsed - 5.2) * 6.5) % 4); // 4-frame 360-degree Lifted Couple Spin (4..7)
        } else if (elapsed < 9.8) {
          duetCol = 8; // Forehead-to-forehead catch-breath hold
        } else {
          duetCol = 9; // R. gently tying crimson-gold scarf under Poppy's chin!
        }
        ctx.drawImage(
          duetSheet,
          duetCol * 64,
          56,
          64,
          56,
          centerScreenX - 32,
          LOWER_FLOOR_Y - 50 + liftY,
          64,
          56
        );
      } else {
        // Clean graceful fallback using imgs.poppy + imgs.companion!
        const spinFlip = elapsed >= 5.2 && elapsed < 8.2 && Math.sin(elapsed * 10) < 0 ? -1 : 1;
        if (imgs?.companion) {
          ctx.save();
          ctx.translate(centerScreenX + 5 * spinFlip, LOWER_FLOOR_Y);
          ctx.scale(-spinFlip, 1);
          ctx.drawImage(imgs.companion, 0, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }
        if (poppySheet) {
          const pRow = elapsed >= 5.2 && elapsed < 8.2 ? 4 : 6;
          const pCol = elapsed >= 5.2 && elapsed < 8.2 ? 1 + (Math.floor(elapsed * 9) % 4) : 5;
          ctx.save();
          ctx.translate(centerScreenX - 4 * spinFlip, LOWER_FLOOR_Y + liftY);
          ctx.scale(spinFlip, 1);
          ctx.drawImage(poppySheet, pCol * 48, pRow * 48, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }
      }

      // 18px curved golden ribbon smear arc during embrace impact & 360 spin (Law 2)!
      if ((elapsed >= 2.0 && elapsed < 2.28) || (elapsed >= 5.2 && elapsed < 8.2)) {
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 2;
        ctx.beginPath();
        const spinAngle = elapsed * 8.0;
        ctx.arc(centerScreenX, LOWER_FLOOR_Y - 22, 20, spinAngle, spinAngle + Math.PI * 0.75);
        ctx.stroke();
      }

      if (state.emoteTimer > 0 && state.emoteCol >= 0 && imgs?.emotes) {
        drawOutlinedEmote15x(ctx, imgs.emotes, state.emoteCol, centerScreenX, LOWER_FLOOR_Y - 68);
      }
    } else {
      // Stage 0 run-in (0..2.0s) OR Stage 6 hand-in-hand walk-out (12.2..14.0s) on foot!
      drawActorBacklightRim(ctx, pScreenX, LOWER_FLOOR_Y, 1.0);
      drawActorBacklightRim(ctx, hScreenX, LOWER_FLOOR_Y, 1.0);

      if (elapsed < 2.0 && hasDuet && Math.abs(state.hx - state.px) <= 44) {
        const strideCol = Math.floor(elapsed * 9) % 2;
        const midX = Math.round((pScreenX + hScreenX) * 0.5);
        ctx.drawImage(duetSheet, strideCol * 64, 56, 64, 56, midX - 32, LOWER_FLOOR_Y - 50, 64, 56);
      } else {
        if (imgs?.companionAction && elapsed < 2.0) {
          const sprintCol = Math.floor(time * 10) % 2;
          ctx.save();
          ctx.translate(hScreenX, LOWER_FLOOR_Y);
          ctx.scale(state.hFacing, 1);
          ctx.drawImage(imgs.companionAction, sprintCol * 48, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        } else if (imgs?.companion) {
          const walkCol = 1 + (Math.floor(state.walkPhase) % 2);
          ctx.save();
          ctx.translate(hScreenX, LOWER_FLOOR_Y);
          ctx.scale(state.hFacing, 1);
          ctx.drawImage(imgs.companion, walkCol * 48, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }

        if (poppySheet) {
          const pRow = elapsed < 2.0 ? 2 : 1;
          const pCol =
            elapsed < 2.0
              ? Math.floor(state.walkPhase) % 8
              : Math.floor(state.walkPhase) % 6;
          ctx.save();
          ctx.translate(pScreenX, LOWER_FLOOR_Y);
          ctx.scale(state.pFacing, 1);
          ctx.drawImage(poppySheet, pCol * 48, pRow * 48, 48, 48, -24, -42, 48, 48);
          if (state.scarfGifted) {
            const wave = Math.round(Math.sin(time * 6) * 2);
            ctx.fillStyle = "#d83e3b";
            ctx.fillRect(-10 - wave, -21, 10, 3);
            ctx.fillStyle = "#fad672";
            ctx.fillRect(-11 - wave, -20, 3, 2);
          }
          ctx.restore();
        }

        // Clasped hands pixel bridge during Stage 6 walk-out!
        if (elapsed >= 12.2) {
          ctx.fillStyle = "#fce4bc";
          ctx.fillRect(Math.min(pScreenX, hScreenX) + 6, LOWER_FLOOR_Y - 19, 6, 3);
        }
      }

      if (state.heroEmoteTimer > 0 && state.heroEmoteCol >= 0 && imgs?.emotes) {
        drawOutlinedEmote15x(ctx, imgs.emotes, state.heroEmoteCol, hScreenX, LOWER_FLOOR_Y - 64);
      }
      if (state.emoteTimer > 0 && state.emoteCol >= 0 && imgs?.emotes) {
        drawOutlinedEmote15x(ctx, imgs.emotes, pScreenX, LOWER_FLOOR_Y - 64);
      }
    }

    for (const pt of state.sakuraPetals) {
      ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x - state.camX), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    return;
  }

  // Step 3: Solo Poppy searching through the twilight fog (with warm night backlight rim!).
  const pScreenX = Math.round(state.px - state.camX);
  const pScreenY = Math.round(state.py);
  drawActorBacklightRim(ctx, pScreenX, pScreenY, 0.92);

  if (poppySheet) {
    let row = 0;
    let col = Math.floor(time * 1.6) % 3;
    if (state.openingTimer >= 0.75 && state.openingTimer < 3.0) {
      row = 6;
      col = 6; // look_back ("Wait... where'd his lamp go?")
    } else if (state.hugPoseTimer > 0) {
      row = 6;
      col = 5; // hug_letter (hugging R.'s warm teal scarf / Letter 10!)
    } else if (state.pCrouch) {
      row = 4;
      col = 0;
    } else if (!state.pOnGround) {
      row = 3;
      col = state.pvy < -30 ? 1 : state.pvy < 30 ? 2 : 3;
    } else if (Math.abs(state.pvx) > 8) {
      row = 1;
      col = Math.floor(state.walkPhase) % 6;
    } else if (state.silenceActive) {
      row = 5;
      col = 5; // sad ("Hey, say something. I can't see anything.")
    }

    ctx.save();
    ctx.translate(pScreenX, pScreenY);
    ctx.scale(state.pFacing, 1);
    ctx.drawImage(poppySheet, col * 48, row * 48, 48, 48, -24, -42, 48, 48);
    ctx.restore();
  }

  if (state.emoteTimer > 0 && state.emoteCol >= 0 && imgs?.emotes) {
    drawOutlinedEmote15x(ctx, imgs.emotes, state.emoteCol, pScreenX, pScreenY - 64);
  }
}

export function drawFogChapter(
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
  if (!state || !state.active) return;

  // Step 1: Render sky, parallax cedars, mossy floor & archways.
  drawFogForestBackdrop(ctx, state, imgs, time, virtualW, virtualH);

  // Step 2: Render 4 misty forks, decoy cyan wisps, warm acoustic whistle arcs, and 3 keepsake clues.
  drawForkStructuresAndClues(ctx, state, imgs, time, virtualW, drawPixelText);

  // Step 3: Render Poppy (and R. during opening vanish + 14-second reunion embrace & spin).
  drawActorsAndReunion(ctx, state, imgs, styledPoppyImg, time);

  // Step 4: Cool desaturated twilight mist overlay (punched around Poppy's lantern & blasted to 0 at Reunion!).
  if (state.fogDensity > 0.01) {
    const pScreenX = Math.round(state.px - state.camX);
    const pScreenY = Math.round(state.py - 20);
    const silenceBoost = state.silenceActive ? 0.14 : 0;
    const mistGrad = ctx.createRadialGradient(pScreenX, pScreenY, 32, pScreenX, pScreenY, 190);
    mistGrad.addColorStop(0, `rgba(24, 26, 46, ${(0.08 * state.fogDensity).toFixed(3)})`);
    mistGrad.addColorStop(
      1,
      `rgba(24, 26, 46, ${Math.min(0.68, (0.44 + silenceBoost) * state.fogDensity).toFixed(3)})`
    );
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }

  // Soft silver mist swirl veil during 1.1s decoy-wisp loop reset (0 heart damage).
  if (state.mistLoopTimer > 0) {
    const swirlAlpha = Math.sin(Math.min(1, state.mistLoopTimer / 1.1) * Math.PI) * 0.88;
    ctx.fillStyle = `rgba(140, 163, 209, ${swirlAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }

  // Subtle chapter top plate & [E] call hint
  if (typeof drawPixelText === "function" && !state.reunionStarted) {
    const actBtn = (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) ? "A" : "E";
    const banner = state.silenceActive ? "SILENCE IN THE MIST..." : `THE FOG FOREST - [${actBtn}] CALL FOR R.`;
    const boxW = banner.length * 4 + 12;
    const bx = Math.round((virtualW - boxW) * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.84)";
    ctx.fillRect(bx, 7, boxW, 11);
    ctx.strokeStyle = "#8ca3d1";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, 7.5, boxW - 1, 10);
    drawPixelText(ctx, bx + 6, 10, banner, "#fff4e2", "#1b1224");
  }

  // Step 5: Push active speech bubbles for Poppy & R.
  if (Array.isArray(activeBubbles) && (state.fade || 0) <= 0.18) {
    const pScreenX = Math.max(44, Math.min(virtualW - 44, Math.round(state.px - state.camX)));
    const hScreenX = Math.max(44, Math.min(virtualW - 44, Math.round(state.hx - state.camX)));

    if (state.heroLine && state.heroLineTimer > 0) {
      activeBubbles.push({
        name: yourName || "R.",
        text: state.heroLine,
        screenX: state.reunionStarted ? hScreenX : virtualW - 52,
        headY: LOWER_FLOOR_Y - 62,
        dist: 0,
        priority: -5,
      });
    } else if (state.poppyLine && state.poppyLineTimer > 0) {
      activeBubbles.push({
        name: herName || "Poppy",
        text: state.poppyLine,
        screenX: pScreenX,
        headY: Math.round(state.py - 60),
        dist: 0,
        priority: -4,
      });
    }
  }

  // Step 6: Doorway / chapter fade curtain (1 -> 0 on entry, 0 -> 1 on exit).
  if (state.fade > 0.01) {
    const clampedFade = Math.max(0, Math.min(1, state.fade));
    const eased = clampedFade * clampedFade * (3 - 2 * clampedFade);
    ctx.fillStyle = `rgba(22, 14, 28, ${eased.toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}
