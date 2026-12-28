// Act VI Self-Contained Chapter: Lantern Night Market (compact 960px cozy bazaar, 3 adjacent stalls -> auto bench & photo booth!).
// R. strolls warmly beside Poppy beneath swaying overhead lantern garlands:
//   1. Stall 1 (x = 180, "E GOLDFISH"): Goldfish Paper-Scoop
//   2. Stall 2 (x = 310, "E RING TOSS"): Bottle Ring Toss
//   3. Stall 3 (x = 440, "E PAINT LANTERN"): Paint lantern + wax seal -> flows directly into sitting bench!
//   4. Auto Candy-Apple Bench (x = 556, no E button): sit together -> forehead clack laugh -> full heal -> photo booth!
//   5. Auto Velvet Photo Booth (x = 662, no E button): randomized live pose cues + real 16-bit 4-frame strip!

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

export const NIGHT_MARKET_GATE = {
  id: "ch-market",
  x: 9848,
  y: 208,
  exitX: 9868,
  exitY: 208,
  prompt: "E NIGHT MARKET",
  title: "ACT VI CHAPTER: LANTERN NIGHT MARKET",
};

const MARKET_WIDTH = 960;
const MARKET_FLOOR_Y = 204;

export const LANTERN_MOTIFS = ["sakura", "crescent", "firefly", "constellation"];

const BOOTH_POSE_POOL = [
  { id: "peace", label: "PEACE SIGNS!", key: "KeyW", keyLabel: "W", pRow: 0, pCol: 1, hCol: 3, duet: null },
  { id: "bunny", label: "BUNNY EARS!", key: "KeyA", keyLabel: "A", pRow: 4, pCol: 2, hCol: 4, duet: null },
  { id: "peek", label: "LOOK & SMILE!", key: "KeyD", keyLabel: "D", pRow: 5, pCol: 0, hCol: 6, duet: null },
  { id: "heart", label: "FOREHEAD BOOP!", key: "KeyS", keyLabel: "S", pRow: 5, pCol: 0, hCol: 0, duet: [5, 4] },
  { id: "jump", label: "BIG JUMP!", key: "KeyE", keyLabel: "E", pRow: 2, pCol: 1, hCol: 3, duet: [3, 4] },
];

function shuffleBoothPoses() {
  const pool = [...BOOTH_POSE_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 4);
}

const MARKET_STOPS = [
  { id: "goldfish", x: 180, prompt: "E GOLDFISH", title: "GOLDFISH SCOOP", stallIdx: 2, isStall: true },
  { id: "ring_toss", x: 310, prompt: "E RING TOSS", title: "BOTTLE RING TOSS", stallIdx: 0, isStall: true },
  { id: "paint_lantern", x: 440, prompt: "E PAINT LANTERN", title: "LANTERN PAINTER", stallIdx: 1, isStall: true },
  { id: "candy_apple", x: 556, prompt: "", title: "CANDY APPLE BENCH", stallIdx: -1, isStall: false },
  { id: "photo_booth", x: 662, prompt: "", title: "VELVET PHOTO BOOTH", stallIdx: -1, isStall: false },
];

function createGoldfishSubgame() {
  return {
    scoopX: 78,
    scoopY: 42,
    dipTimer: 0,
    paperWear: 0,
    tearResetTimer: 0,
    fishCaught: 0,
    lanternCycleTimer: 0,
    lanternDimmed: false,
    actionLatch: false,
    fishList: [
      { x: 34, y: 26, vx: 26, vy: 12, phase: 0.2, variant: "kohaku", caught: false },
      { x: 76, y: 54, vx: -24, vy: 14, phase: 1.4, variant: "yamabuki", caught: false },
      { x: 118, y: 32, vx: -28, vy: -11, phase: 2.7, variant: "sanke", caught: false },
      { x: 56, y: 64, vx: 22, vy: -13, phase: 3.9, variant: "sakura", caught: false },
      { x: 128, y: 58, vx: -20, vy: 10, phase: 5.1, variant: "kohaku", caught: false },
    ],
    ripples: [],
  };
}

function createRingTossSubgame() {
  return {
    aimBottleIdx: 0,
    powerGauge: 0.25,
    powerDir: 1,
    bottlesRinged: [false, false, false],
    ringsLanded: 0,
    misses: 0,
    flyingRing: null,
    heroFlyingRing: null,
    heroThrowWindow: 0,
    caughtBlushing: false,
    actionLatch: false,
    aimLatch: false,
  };
}

export function createMarketChapter(returnX = NIGHT_MARKET_GATE.x, returnY = NIGHT_MARKET_GATE.y, savedBeat = 1, iouCount = 2) {
  const initialBeat = Math.max(1, Math.min(4, Number(savedBeat) || 1));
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
    beatCheckpointX: 96,
    beatTimer: 0,
    watchdogTimer: 0,
    animTime: 0,
    fails: 0,
    hintTier: 0,
    camX: 0,
    px: 108,
    py: MARKET_FLOOR_Y,
    pvx: 0,
    pvy: 0,
    pFacing: 1,
    pOnGround: true,
    pCrouch: false,
    walkPhase: 0,
    hx: 80,
    hy: MARKET_FLOOR_Y,
    hvx: 0,
    hFacing: 1,
    iouCount,
    heroLine: iouCount >= 3
      ? "Pick whatever, I got tonight. And yeah, I know I'm still at three IOUs."
      : "Pick whatever, I got tonight. And yeah, I still owe you those two IOUs.",
    heroLineTimer: 4.0,
    poppyLine: "",
    poppyLineTimer: 0,
    hudTitle: "LANTERN NIGHT MARKET: 0/2 STALLS LIT",
    hudProgress: 0.08,
    signatureTriggered: false,

    activeStop: null,
    stallsDone: {
      goldfish: initialBeat >= 2,
      ring_toss: initialBeat >= 3,
      paint_lantern: false,
    },
    stopsDone: {
      candy_apple: false,
      photo_booth: false,
    },
    goldfishGame: createGoldfishSubgame(),
    ringGame: createRingTossSubgame(),
    motifIndex: 0,
    chosenPattern: "sakura",
    sealStampTimer: 0,
    motifLatch: false,
    candyTimer: 0,
    candyBiteTaken: false,
    boothTimer: 0,
    boothFlashes: 0,
    flashAlpha: 0,
    finaleStarted: false,
    finaleTimer: 0,
    fireworkSparks: [],
    floatingHearts: [],
    hitstopTimer: 0,
    popupBanner: "",
    popupTimer: 0,
    compass: createIdleCompass(),
    compassPulse: 0,
  };
}

function countCompletedStalls(state) {
  return (
    (state.stallsDone.goldfish ? 1 : 0) +
    (state.stallsDone.ring_toss ? 1 : 0) +
    (state.stallsDone.paint_lantern ? 1 : 0)
  );
}

function findNearestMarketStop(playerX) {
  let nearest = null;
  let bestDist = 42;
  for (const stop of MARKET_STOPS) {
    const dist = Math.abs(playerX - stop.x);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = stop;
    }
  }
  return nearest;
}

function showMarketPopup(state, text, duration = 1.6) {
  state.popupBanner = text;
  state.popupTimer = duration;
}

function spawnHeartBurst(state, worldX, worldY, count = 6) {
  for (let idx = 0; idx < count; idx++) {
    state.floatingHearts.push({
      x: worldX + (idx - count * 0.5) * 7,
      y: worldY - (idx % 3) * 5,
      vy: -18 - (idx % 3) * 6,
      life: 0,
      maxLife: 1.25,
    });
  }
}

function spawnFireworkBurst(state, worldX, skyY, palette) {
  // Generous luminous chrysanthemum firework burst (inner ring + wide outer bloom!)
  for (let spoke = 0; spoke < 44; spoke++) {
    const angle = (spoke / 44) * Math.PI * 2;
    const speed = spoke % 2 === 0 ? 78 : 44;
    state.fireworkSparks.push({
      x: worldX,
      y: skyY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 1.85,
      color: palette[spoke % palette.length],
      size: spoke % 3 === 0 ? 4 : 2,
    });
  }
}

function recordStallProgress(state, helpers) {
  const doneCount = countCompletedStalls(state);
  const nextBeat = Math.min(3, 1 + doneCount);
  state.beat = Math.max(state.beat, nextBeat);
  recordBeatCleared(helpers?.stats || {}, "market", state.beat);
  if (doneCount === 3) {
    helpers?.onBonusStar?.();
    showMarketPopup(state, "ALL 3 STALLS DONE", 2.0);
  } else if (doneCount === 2) {
    showMarketPopup(state, "EAST ARCH OPEN", 2.0);
  }
}

export function interactMarketChapter(state, audio, helpers) {
  // Step 1: When no stop sub-game is open, enter whichever of the 5 festival stops Poppy stands beside.
  if (!state || !state.active || state.exiting || state.finaleStarted) return false;

  if (!state.activeStop) {
    const stop = findNearestMarketStop(state.px);
    if (!stop) return false;
    state.activeStop = stop.id;
    state.beatTimer = 0;
    state.pvx = 0;
    audio?.playTaskUnlock?.();

    if (stop.id === "goldfish") {
      state.goldfishGame = createGoldfishSubgame();
      state.heroLine = "Wait for the lamp over the tub to dim first.";
      state.heroLineTimer = 3.4;
    } else if (stop.id === "ring_toss") {
      state.ringGame = createRingTossSubgame();
      state.heroLine = "Three rings gets the bunny. Come throw with me.";
      state.heroLineTimer = 3.4;
    } else if (stop.id === "paint_lantern") {
      state.sealStampTimer = 0;
      state.heroLine = "Which pattern do you want on ours?";
      state.heroLineTimer = 3.8;
    } else if (stop.id === "candy_apple") {
      state.candyTimer = 0;
      state.candyBiteTaken = false;
      state.heroLine = "Last candy apple on the tray. Count of three?";
      state.heroLineTimer = 3.0;
    } else if (stop.id === "photo_booth") {
      state.boothTimer = 0;
      state.boothFlashes = 0;
      state.heroLine = "Four quick flashes, don't blink.";
      state.heroLineTimer = 3.2;
    }
    return true;
  }

  // Step 2: Inside an active stop, route [E] / click to that stop's primary action!
  if (state.activeStop === "goldfish") {
    return triggerGoldfishDip(state, audio, helpers);
  }
  if (state.activeStop === "ring_toss") {
    return triggerRingTossThrow(state, audio, helpers);
  }
  if (state.activeStop === "paint_lantern" && state.sealStampTimer <= 0) {
    state.chosenPattern = LANTERN_MOTIFS[state.motifIndex % LANTERN_MOTIFS.length];
    state.sealStampTimer = 1.05;
    state.hitstopTimer = 0.055;
    if (helpers?.stats) {
      if (!helpers.stats.memory) helpers.stats.memory = {};
      helpers.stats.memory.lanternPattern = state.chosenPattern;
    }
    helpers?.onPaintLantern?.(state.chosenPattern);
    showMarketPopup(state, `SEALED ${state.chosenPattern.toUpperCase()} LANTERN!`, 1.7);
    audio?.playCorkPop?.();
    audio?.playLantern?.(true);
    return true;
  }
  if (state.activeStop === "candy_apple" && !state.candyBiteTaken) {
    state.candyBiteTaken = true;
    state.candyTimer = Math.max(state.candyTimer, 1.15);
    return true;
  }
  if (state.activeStop === "photo_booth" && state.boothFlashes >= 4 && state.boothTimer >= 4.2) {
    state.activeStop = null;
    return true;
  }
  return false;
}

function triggerGoldfishDip(state, audio, helpers) {
  const game = state.goldfishGame;
  if (game.dipTimer > 0 || game.tearResetTimer > 0) return false;
  game.dipTimer = 0.34;
  game.ripples.push({ x: game.scoopX, y: game.scoopY, r: 3, life: 0 });

  // Step 1: Dipping while the lantern is dimmed warm amber costs almost zero paper tear!
  const wearMultiplier = state.hintTier >= 2 ? 0.45 : 1.0;
  if (game.lanternDimmed) {
    game.paperWear += 0.06 * wearMultiplier;
    let caughtOne = false;
    for (const fish of game.fishList) {
      if (!fish.caught && Math.hypot(fish.x - game.scoopX, fish.y - game.scoopY) <= 21) {
        fish.caught = true;
        caughtOne = true;
        game.fishCaught += 1;
        break;
      }
    }
    if (caughtOne) {
      audio?.playWellPlop?.();
      audio?.playNoteRing?.((game.fishCaught + 1) % 6);
      showMarketPopup(state, `GOLDFISH CAUGHT ${game.fishCaught}/3!`, 1.2);
      if (game.fishCaught >= 3) {
        state.stallsDone.goldfish = true;
        state.activeStop = null;
        state.heroLine = "Wait how'd you get three without tearing the paper?";
        state.heroLineTimer = 3.8;
        spawnHeartBurst(state, state.px, state.py - 42, 6);
        recordStallProgress(state, helpers);
        audio?.playSidequestDone?.();
      }
    } else {
      audio?.playPebbleSkip?.();
    }
    return true;
  }

  // Step 2: Dipping while the stall lantern is bright makes deep-swimming fish splash and tear the paper!
  game.paperWear += 0.52 * wearMultiplier;
  audio?.playSplash?.();
  showMarketPopup(state, "BRIGHT LANTERN - DEEP SPLASH WET PAPER!", 1.25);
  if (game.paperWear >= 1.0) {
    state.fails = recordMissionFail(helpers?.stats || {}, "market");
    game.tearResetTimer = 0.95;
    state.heroLine = "Ugh, paper broke. Wait till the lamp dims.";
    state.heroLineTimer = 3.4;
  }
  return true;
}

function stepGoldfishSubgame(state, deltaSec, keys, audio, helpers) {
  const game = state.goldfishGame;
  if (keys.has("KeyQ")) {
    state.activeStop = null;
    return;
  }

  // Step 1: Evaluate L1-L5 guidance ladder for the Goldfish Paper-Scoop puzzle.
  const guidance = evaluateGuidanceLadder(helpers?.stats || {}, "market", state.beatTimer, state.hintTier);
  state.hintTier = guidance.tier;
  if (guidance.shouldHint || guidance.assistJustStarted) {
    state.heroLine = guidance.message;
    state.heroLineTimer = 4.2;
  }
  if (guidance.shouldStorySave) {
    state.heroLine = guidance.message;
    state.heroLineTimer = 4.4;
    state.stallsDone.goldfish = true;
    state.activeStop = null;
    recordStallProgress(state, helpers);
    audio?.playSidequestDone?.();
    return;
  }

  if (game.tearResetTimer > 0) {
    game.tearResetTimer = Math.max(0, game.tearResetTimer - deltaSec);
    if (game.tearResetTimer <= 0) {
      game.paperWear = 0;
    }
    return;
  }

  // Step 2: Every 2.3s of bright glare, the hanging stall lantern dims warm amber so fish rise to surface!
  const brightSpan = 2.3;
  const dimSpan = state.hintTier >= 2 ? 1.95 : 1.45;
  game.lanternCycleTimer = (game.lanternCycleTimer + deltaSec) % (brightSpan + dimSpan);
  game.lanternDimmed = game.lanternCycleTimer >= brightSpan;
  game.dipTimer = Math.max(0, game.dipTimer - deltaSec);

  const moveX = ((keys.has("KeyD") || keys.has("ArrowRight")) ? 1 : 0)
    - ((keys.has("KeyA") || keys.has("ArrowLeft")) ? 1 : 0);
  const moveY = ((keys.has("KeyS") || keys.has("ArrowDown")) ? 1 : 0)
    - ((keys.has("KeyW") || keys.has("ArrowUp")) ? 1 : 0);
  game.scoopX = Math.max(16, Math.min(140, game.scoopX + moveX * 82 * deltaSec));
  game.scoopY = Math.max(14, Math.min(70, game.scoopY + moveY * 68 * deltaSec));

  for (const fish of game.fishList) {
    if (fish.caught) continue;
    const speedScale = game.lanternDimmed ? 0.55 : 1.15;
    fish.x += fish.vx * speedScale * deltaSec;
    fish.y += fish.vy * speedScale * deltaSec;
    if (fish.x < 16 || fish.x > 140) fish.vx = -fish.vx;
    if (fish.y < 14 || fish.y > 70) fish.vy = -fish.vy;
    if (state.hintTier >= 2 && game.lanternDimmed) {
      fish.x += (game.scoopX - fish.x) * deltaSec * 0.85;
      fish.y += (game.scoopY - fish.y) * deltaSec * 0.85;
    }
  }

  for (let idx = game.ripples.length - 1; idx >= 0; idx--) {
    game.ripples[idx].life += deltaSec;
    game.ripples[idx].r += 24 * deltaSec;
    if (game.ripples[idx].life >= 0.65) game.ripples.splice(idx, 1);
  }

  const dipKey = keys.has("Space") || keys.has("KeyE");
  if (dipKey && !game.actionLatch) {
    game.actionLatch = true;
    triggerGoldfishDip(state, audio, helpers);
  } else if (!dipKey) {
    game.actionLatch = false;
  }
}

const RING_BOTTLE_SPECS = [
  { shelfLift: 0, sweetCenter: 0.50, sweetWidth: 0.17, gaugeSpeed: 1.34, swayAmp: 0 },
  { shelfLift: 5, sweetCenter: 0.63, sweetWidth: 0.14, gaugeSpeed: 1.58, swayAmp: 0.035 },
  { shelfLift: 10, sweetCenter: 0.72, sweetWidth: 0.12, gaugeSpeed: 1.82, swayAmp: 0.06 },
];

function getRingSweetBand(state, bottleIdx) {
  const spec = RING_BOTTLE_SPECS[bottleIdx] || RING_BOTTLE_SPECS[0];
  const assistBonus = state.hintTier >= 2 || (state.ringGame?.misses || 0) >= 6 ? 0.07 : 0;
  const halfW = (spec.sweetWidth + assistBonus) * 0.5;
  const sway = spec.swayAmp ? Math.sin((state.animTime || 0) * 2.3 + bottleIdx) * spec.swayAmp : 0;
  const center = Math.max(0.22, Math.min(0.86, spec.sweetCenter + sway));
  return {
    min: Math.max(0.12, center - halfW),
    max: Math.min(0.95, center + halfW),
    gaugeSpeed: spec.gaugeSpeed,
  };
}

function triggerRingTossThrow(state, audio, _helpers) {
  const ringGame = state.ringGame;
  if (ringGame.flyingRing) return false;

  // Step 1: Respect Poppy's aimed bottle (only auto-select an unringed bottle if her current target was already ringed before aiming!).
  let targetIdx = ringGame.aimBottleIdx;
  if (ringGame.bottlesRinged[targetIdx] && !ringGame.manualAimedRinged) {
    const openIdx = ringGame.bottlesRinged.findIndex((ringed) => !ringed);
    if (openIdx >= 0) targetIdx = openIdx;
  }
  ringGame.aimBottleIdx = targetIdx;

  const band = getRingSweetBand(state, targetIdx);
  const inSweetBand = ringGame.powerGauge >= band.min && ringGame.powerGauge <= band.max;
  const willLand = !ringGame.bottlesRinged[targetIdx] && inSweetBand;

  ringGame.flyingRing = {
    bottleIdx: targetIdx,
    progress: 0,
    willLand,
  };
  ringGame.heroFlyingRing = {
    progress: 0,
    wideOffset: 26,
  };
  ringGame.heroThrowWindow = 0.85;
  audio?.playSnowThrow?.(0);
  return true;
}

function stepRingTossSubgame(state, deltaSec, keys, audio, helpers) {
  const ringGame = state.ringGame;
  if (keys.has("KeyQ")) {
    state.activeStop = null;
    return;
  }

  // Step 1: If Poppy taps [A/ArrowLeft] while R. deliberately misses wide, he blushes furiously!
  const lookLeft = keys.has("KeyA") || keys.has("ArrowLeft");
  const lookRight = keys.has("KeyD") || keys.has("ArrowRight");

  if (ringGame.heroThrowWindow > 0) {
    ringGame.heroThrowWindow = Math.max(0, ringGame.heroThrowWindow - deltaSec);
    if (lookLeft && !ringGame.caughtBlushing) {
      ringGame.caughtBlushing = true;
      state.pFacing = -1;
      state.hitstopTimer = 0.05;
      state.heroLine = "Okay fine, I totally missed on purpose.";
      state.heroLineTimer = 4.2;
      state.poppyLine = "You missed the shelf by three feet.";
      state.poppyLineTimer = 3.2;
      showMarketPopup(state, "CAUGHT R. MISSING ON PURPOSE!", 1.8);
      spawnHeartBurst(state, state.hx, state.hy - 46, 5);
      audio?.playBell?.(3);
    }
  } else if ((lookLeft || lookRight) && !ringGame.aimLatch && !ringGame.flyingRing) {
    ringGame.aimLatch = true;
    const stepDir = lookRight ? 1 : -1;
    ringGame.aimBottleIdx = (ringGame.aimBottleIdx + stepDir + 3) % 3;
    ringGame.manualAimedRinged = Boolean(ringGame.bottlesRinged[ringGame.aimBottleIdx]);
    audio?.playStyleSwap?.();
  } else if (!lookLeft && !lookRight) {
    ringGame.aimLatch = false;
  }

  // Step 2: Oscillate the ring toss angle/power gauge at the targeted bottle's difficulty speed!
  if (!ringGame.flyingRing) {
    const band = getRingSweetBand(state, ringGame.aimBottleIdx);
    ringGame.powerGauge += ringGame.powerDir * deltaSec * band.gaugeSpeed;
    if (ringGame.powerGauge >= 1) {
      ringGame.powerGauge = 1;
      ringGame.powerDir = -1;
    } else if (ringGame.powerGauge <= 0.08) {
      ringGame.powerGauge = 0.08;
      ringGame.powerDir = 1;
    }
  } else {
    ringGame.flyingRing.progress += deltaSec * 1.72;
    if (ringGame.heroFlyingRing) {
      ringGame.heroFlyingRing.progress += deltaSec * 1.55;
    }
    if (ringGame.flyingRing.progress >= 1) {
      const landed = ringGame.flyingRing.willLand;
      const bIdx = ringGame.flyingRing.bottleIdx;
      ringGame.flyingRing = null;
      ringGame.heroFlyingRing = null;
      ringGame.manualAimedRinged = false;
      if (landed && !ringGame.bottlesRinged[bIdx]) {
        ringGame.bottlesRinged[bIdx] = true;
        ringGame.ringsLanded += 1;
        const nextOpen = ringGame.bottlesRinged.findIndex((flag) => !flag);
        if (nextOpen >= 0) ringGame.aimBottleIdx = nextOpen;
        audio?.playNoteRing?.(ringGame.ringsLanded + 2);
        showMarketPopup(state, `RING LANDED ${ringGame.ringsLanded}/3!`, 1.2);
        if (ringGame.ringsLanded >= 3) {
          state.stallsDone.ring_toss = true;
          state.activeStop = null;
          state.heroLine = "Bunny fits your bag.";
          state.heroLineTimer = 3.8;
          spawnHeartBurst(state, state.px, state.py - 44, 6);
          recordStallProgress(state, helpers);
          audio?.playSidequestDone?.();
          return;
        }
      } else {
        ringGame.misses += 1;
        audio?.playStoneClack?.(0);
        showMarketPopup(
          state,
          ringGame.bottlesRinged[bIdx] ? "ALREADY RINGED! AIM [A/D]!" : "RIM CLINK! HIT THE GOLD BAND!",
          1.15
        );
      }
    }
  }

  const tossKey = keys.has("Space") || keys.has("KeyE");
  if (tossKey && !ringGame.actionLatch) {
    ringGame.actionLatch = true;
    triggerRingTossThrow(state, audio, helpers);
  } else if (!tossKey) {
    ringGame.actionLatch = false;
  }
}

function stepLanternPainterSubgame(state, deltaSec, keys, audio, helpers) {
  if (keys.has("KeyQ") && state.sealStampTimer <= 0) {
    state.activeStop = null;
    return;
  }
  if (state.sealStampTimer > 0) {
    state.sealStampTimer = Math.max(0, state.sealStampTimer - deltaSec);
    if (state.sealStampTimer <= 0) {
      state.stallsDone.paint_lantern = true;
      state.activeStop = null;
      state.heroLine = "There, sealed it. We'll spot ours at the tree.";
      state.heroLineTimer = 4.0;
      spawnHeartBurst(state, (state.px + state.hx) * 0.5, state.py - 42, 7);
      recordStallProgress(state, helpers);
      audio?.playSidequestDone?.();
    }
    return;
  }

  const prevKey = keys.has("KeyA") || keys.has("ArrowLeft");
  const nextKey = keys.has("KeyD") || keys.has("ArrowRight");
  if ((prevKey || nextKey) && !state.motifLatch) {
    state.motifLatch = true;
    const stepDir = nextKey ? 1 : -1;
    state.motifIndex = (state.motifIndex + stepDir + LANTERN_MOTIFS.length) % LANTERN_MOTIFS.length;
    state.chosenPattern = LANTERN_MOTIFS[state.motifIndex];
    audio?.playStyleSwap?.();
  } else if (!prevKey && !nextKey) {
    state.motifLatch = false;
  }

  if (keys.has("Space") || keys.has("KeyE")) {
    interactMarketChapter(state, audio, helpers);
  }
}

function stepCandyAppleBench(state, deltaSec, keys, audio, helpers) {
  // Step 1: Both lean in to bite one glossy red candy apple -> forehead clack -> laugh + full heart heal!
  const prevT = state.candyTimer;
  state.candyTimer += deltaSec;
  if ((keys.has("Space") || keys.has("KeyE")) && !state.candyBiteTaken) {
    state.candyBiteTaken = true;
  }

  if (prevT < 1.35 && state.candyTimer >= 1.35) {
    state.hitstopTimer = 0.055;
    state.heroLine = "Ow, sorry. Here, take the caramel side.";
    state.heroLineTimer = 3.2;
    showMarketPopup(state, "OW. FULL HEARTS.", 1.7);
    spawnHeartBurst(state, 556, MARKET_FLOOR_Y - 40, 8);
    if (helpers?.stats) {
      helpers.stats.hearts = helpers.stats.maxHearts || 3;
    }
    helpers?.onHeal?.();
    audio?.playStoneClack?.(0);
    audio?.playSip?.();
  }

  if (state.candyTimer >= 3.8) {
    state.stopsDone.candy_apple = true;
    state.poppyLine = "Still the best part of the market.";
    state.poppyLineTimer = 2.4;
    // Automatically step straight into the Velvet Photo Booth with randomized pose cues!
    state.px = 662;
    state.hx = 634;
    state.activeStop = "photo_booth";
    state.boothTimer = 0;
    state.boothFlashes = 0;
    state.boothCueIdx = 0;
    state.boothPoses = shuffleBoothPoses();
    state.boothCaptured = [];
    state.boothHitCue = false;
  }
}

function stepPhotoBooth(state, deltaSec, keys, audio, helpers) {
  // Step 1: Cycle randomized pose cues before every camera flash so each keepsake strip feels alive!
  if (!Array.isArray(state.boothPoses) || state.boothPoses.length < 4) {
    state.boothPoses = shuffleBoothPoses();
    state.boothCaptured = [];
  }
  state.boothTimer += deltaSec;
  const activeCue = state.boothPoses[Math.min(3, state.boothFlashes)];
  if (activeCue && keys && (keys.has(activeCue.key) || keys.has("KeyE"))) {
    state.boothHitCue = true;
  }
  const expectedFlashes = Math.min(4, Math.floor(state.boothTimer / 1.45));
  if (expectedFlashes > state.boothFlashes) {
    const snappedPose = state.boothPoses[state.boothFlashes] || BOOTH_POSE_POOL[0];
    if (!Array.isArray(state.boothCaptured)) state.boothCaptured = [];
    state.boothCaptured.push({ ...snappedPose, nailed: Boolean(state.boothHitCue) });
    state.boothHitCue = false;
    state.boothFlashes = expectedFlashes;
    state.flashAlpha = 0.88;
    audio?.playShutter?.();
    if (state.boothFlashes === 4) {
      state.stopsDone.photo_booth = true;
      helpers?.onBoothSnap?.();
      state.heroLine = "Saving the extra strip in my jacket.";
      state.heroLineTimer = 3.8;
      spawnHeartBurst(state, 662, MARKET_FLOOR_Y - 44, 6);
    }
  }
  if (state.boothTimer >= 7.8) {
    state.activeStop = null;
  }
}

function stepEastArchFireworkFinale(state, deltaSec, audio, helpers) {
  // Step 1: Blossom early rose-gold test firework overhead while R.'s hand brushes Poppy's hand!
  const prevT = state.finaleTimer;
  state.finaleTimer += deltaSec;
  state.px = 796;
  state.hx = 774;
  state.pFacing = 1;
  state.hFacing = 1;

  if (prevT < 0.25 && state.finaleTimer >= 0.25) {
    state.heroLine = "Oh nice, first test shell.";
    state.heroLineTimer = 3.2;
    spawnFireworkBurst(state, 818, 54, ["#f8bcc8", "#fad672", "#fff4e2", "#f26b4a"]);
    audio?.playFirework?.();
  }
  if (prevT < 1.15 && state.finaleTimer >= 1.15) {
    spawnFireworkBurst(state, 748, 66, ["#fad672", "#8ce0d2", "#f8bcc8", "#fff4e2"]);
    audio?.playFirework?.();
  }
  if (prevT < 2.05 && state.finaleTimer >= 2.05) {
    spawnFireworkBurst(state, 842, 60, ["#fff4e2", "#f26b4a", "#fad672", "#f8bcc8"]);
    audio?.playFirework?.();
  }

  if (!state.signatureTriggered && state.finaleTimer >= 0.95) {
    state.signatureTriggered = true;
    const effort = getEffortCelebrationLine(helpers?.stats || {}, "market");
    awardFestivalLight(helpers?.stats, "market_lantern");
    helpers?.onSignature?.({
      id: "market_lantern",
      caption: "First firework",
      focusX: 800,
      focusY: 176,
      festivalLightId: "market_lantern",
      hardEarned: effort.hardEarned,
    });
    state.heroLine = "Wait for the big ones at the tree.";
    state.heroLineTimer = 3.6;
    spawnHeartBurst(state, 795, MARKET_FLOOR_Y - 42, 6);
  }

  if (state.finaleTimer >= 4.6 && !state.exiting) {
    state.won = true;
    state.exiting = true;
  }
}

export function stepMarketChapter(state, dt, keys, audio, helpers) {
  if (!state || !state.active) return;

  // Step 1: Smooth doorway fade-in/out and Escape breather exit preserving saved stall progress.
  // Edge-latch Escape: if a stall subgame is open, close ONLY the subgame instead of leaving the whole market!
  const escDown = Boolean(keys?.has("Escape") || keys?.has("ShiftLeft") || keys?.has("ShiftRight"));
  if (escDown && !state.escLatch && !state.exiting && !state.finaleStarted && !state.won) {
    state.escLatch = true;
    if (state.activeStop) {
      if (state.activeStop === "paint_lantern" && state.sealStampTimer > 0) return;
      state.activeStop = null;
      state.heroLine = "Try whichever stall you want.";
      state.heroLineTimer = 2.4;
      audio?.playUmbrellaClose?.();
      return;
    }
    state.exiting = true;
    state.aborted = !state.won;
  } else if (!escDown) {
    state.escLatch = false;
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

  // Step 2: Advance timers, floating hearts, firework sparks, and NaN/bounds watchdog.
  if (!Number.isFinite(state.px) || !Number.isFinite(state.py) || state.px < -20 || state.px > 980 || state.py > 270) {
    state.px = 140;
    state.py = 192;
    state.pvx = 0;
    state.pvy = 0;
  }
  state.animTime += dt;
  state.beatTimer += dt;
  state.flashAlpha = Math.max(0, state.flashAlpha - dt * 2.4);
  if ((state.fade || 0) <= 0.18) {
    state.heroLineTimer = Math.max(0, state.heroLineTimer - dt);
    state.poppyLineTimer = Math.max(0, state.poppyLineTimer - dt);
  }
  state.popupTimer = Math.max(0, state.popupTimer - dt);

  for (let idx = state.floatingHearts.length - 1; idx >= 0; idx--) {
    const heart = state.floatingHearts[idx];
    heart.life += dt;
    heart.y += heart.vy * dt;
    if (heart.life >= heart.maxLife) state.floatingHearts.splice(idx, 1);
  }
  for (let idx = state.fireworkSparks.length - 1; idx >= 0; idx--) {
    const spark = state.fireworkSparks[idx];
    spark.life += dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 32 * dt;
    if (spark.life >= spark.maxLife) state.fireworkSparks.splice(idx, 1);
  }

  const actorProxy = { x: state.px, y: state.py, vx: state.pvx, vy: state.pvy, onGround: true };
  if (guardActorBounds(actorProxy, 108, MARKET_FLOOR_Y, 16, MARKET_WIDTH - 24, 266)) {
    state.px = actorProxy.x;
    state.py = MARKET_FLOOR_Y;
    state.pvx = 0;
  }

  // Step 3: Route physics either to the active festival stop, the East Arch firework finale, or street walk!
  if (state.finaleStarted) {
    stepEastArchFireworkFinale(state, dt, audio, helpers);
  } else if (state.activeStop === "goldfish") {
    stepGoldfishSubgame(state, dt, keys, audio, helpers);
  } else if (state.activeStop === "ring_toss") {
    stepRingTossSubgame(state, dt, keys, audio, helpers);
  } else if (state.activeStop === "paint_lantern") {
    stepLanternPainterSubgame(state, dt, keys, audio, helpers);
  } else if (state.activeStop === "candy_apple") {
    stepCandyAppleBench(state, dt, keys, audio, helpers);
  } else if (state.activeStop === "photo_booth") {
    stepPhotoBooth(state, dt, keys, audio, helpers);
  } else {
    const moveLeft = keys.has("KeyA") || keys.has("ArrowLeft");
    const moveRight = keys.has("KeyD") || keys.has("ArrowRight");
    const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    state.pvx = dir * 106;
    if (dir !== 0) {
      state.pFacing = dir;
      state.walkPhase += (Math.abs(state.pvx) / 14.0) * dt;
    }
    state.px = Math.max(24, Math.min(880, state.px + state.pvx * dt));

    // Auto-start the cozy non-interactive candy-apple bench cutscene once all 3 stalls are done (or walking past 536)!
    const allStallsDone = Boolean(state.stopsDone.goldfish && state.stopsDone.ring_toss && state.stopsDone.paint_lantern);
    if (!state.stopsDone.candy_apple && (allStallsDone || state.px >= 536)) {
      state.px = 556;
      state.hx = 528;
      state.activeStop = "candy_apple";
      state.candyTimer = 0;
      state.candyBiteTaken = false;
      state.heroLine = "Done with the stalls? Come sit with me.";
      state.heroLineTimer = 2.6;
      return;
    }

    // Breather exit through West Market Arch
    if (state.px <= 36 && moveLeft) {
      state.exiting = true;
      state.aborted = !state.won;
      return;
    }

    // R. strolls warmly side-by-side at (px - 28) throughout the compact 960px bazaar!
    const targetHeroX = state.px - 28;
    state.hvx = (targetHeroX - state.hx) * 8.5;
    state.hx = expDamp(state.hx, targetHeroX, 10, dt);
    state.hy = MARKET_FLOOR_Y;
    state.hFacing = Math.abs(state.pvx) > 4 ? state.pFacing : 1;

    const compassState = stepIdleCompass(state.compass, dt, state.px, false, false);
    state.compassPulse = compassState.pulseAlpha;
    if (compassState.shouldNudge) {
      const stallsLit = countCompletedStalls(state);
      state.heroLine = stallsLit < 2
        ? "Try Goldfish, Ring Toss, or Lantern Painting with E."
        : "East gate's open whenever you're ready to head out.";
      state.heroLineTimer = 3.8;
    }

    // East Arch gate check at x >= 760
    const stallsLit = countCompletedStalls(state);
    if (state.px >= 760) {
      if (stallsLit >= 2) {
        state.finaleStarted = true;
        state.finaleTimer = 0;
        state.pvx = 0;
      } else {
        state.px = 754;
        state.heroLine = `Do one more stall first, I'm already down ${state.iouCount >= 3 ? "three" : "two"} IOUs anyway.`;
        state.heroLineTimer = 3.2;
        showMarketPopup(state, `PLAY ${2 - stallsLit} MORE STALL TO LIGHT EAST ARCH!`, 1.5);
      }
    }
  }

  const stallsLit = countCompletedStalls(state);
  state.hudTitle = state.finaleStarted
    ? "LANTERN NIGHT MARKET: FIRST FIREWORK"
    : `LANTERN NIGHT MARKET: ${Math.min(2, stallsLit)}/2 STALLS LIT`;
  state.hudProgress = state.finaleStarted ? 1.0 : Math.min(0.92, 0.1 + stallsLit * 0.28 + (state.px / MARKET_WIDTH) * 0.12);

  const desiredCamX = Math.max(0, Math.min(MARKET_WIDTH - 480, state.px - 220));
  state.camX = expDamp(state.camX, desiredCamX, 7.2, dt);
  clampChapterActor(state, "px", "py", "pvx", "pvy", { minX: 28, maxX: MARKET_WIDTH - 36, minY: MARKET_FLOOR_Y - 120, maxY: MARKET_FLOOR_Y + 4 }, 96, MARKET_FLOOR_Y);
  clampChapterActor(state, "hx", "hy", "hvx", null, { minX: 16, maxX: MARKET_WIDTH - 24, minY: MARKET_FLOOR_Y - 120, maxY: MARKET_FLOOR_Y + 4 }, 68, MARKET_FLOOR_Y);
}

function drawLanternMotifPreview(ctx, leftX, topY, motif, time) {
  // Step 1: Draw a big glowing 44x52 preview paper lantern with live 16-bit artwork for all 4 motifs!
  const glow = ctx.createRadialGradient(leftX + 22, topY + 26, 4, leftX + 22, topY + 26, 40);
  glow.addColorStop(0, "rgba(250, 214, 114, 0.48)");
  glow.addColorStop(1, "rgba(250, 214, 114, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(leftX - 18, topY - 12, 80, 78);

  // Cedar caps + glowing cream-gold paper body (exact 44x52 frame)
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(leftX - 1, topY - 1, 46, 54);
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(leftX + 8, topY, 28, 5);
  ctx.fillRect(leftX + 8, topY + 47, 28, 5);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(leftX, topY + 5, 44, 42);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(leftX + 3, topY + 8, 38, 36);

  // Swaying crimson silk tassel
  const sway = Math.round(Math.sin(time * 3.2) * 2);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(leftX + 21 + sway, topY + 52, 2, 10);

  if (motif === "sakura") {
    for (const [bx, by] of [[14, 18], [28, 25], [18, 34]]) {
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(leftX + bx, topY + by, 4, 4);
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(leftX + bx - 2, topY + by + 1, 2, 2);
      ctx.fillRect(leftX + bx + 4, topY + by + 1, 2, 2);
      ctx.fillRect(leftX + bx + 1, topY + by - 2, 2, 2);
      ctx.fillRect(leftX + bx + 1, topY + by + 4, 2, 2);
    }
  } else if (motif === "crescent") {
    ctx.fillStyle = "#2c2b4a";
    ctx.fillRect(leftX + 6, topY + 11, 32, 30);
    ctx.fillStyle = "#fff4e2";
    ctx.beginPath();
    ctx.arc(leftX + 22, topY + 25, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2c2b4a";
    ctx.beginPath();
    ctx.arc(leftX + 26, topY + 23, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8ca3d1";
    ctx.fillRect(leftX + 10, topY + 33, 24, 3);
  } else if (motif === "firefly") {
    ctx.fillStyle = "#28362c";
    ctx.fillRect(leftX + 6, topY + 11, 32, 30);
    for (let idx = 0; idx < 7; idx++) {
      const ang = idx * 0.92 + time * 1.6;
      const rad = 3 + idx * 1.8;
      const fx = Math.round(leftX + 22 + Math.cos(ang) * rad);
      const fy = Math.round(topY + 26 + Math.sin(ang) * rad * 0.8);
      ctx.fillStyle = idx % 2 === 0 ? "#fad672" : "#b6d86c";
      ctx.fillRect(fx, fy, 3, 3);
    }
  } else {
    ctx.fillStyle = "#1d2747";
    ctx.fillRect(leftX + 6, topY + 11, 32, 30);
    const stars = [[11, 33], [17, 21], [25, 27], [32, 16], [29, 35]];
    ctx.strokeStyle = "rgba(255, 244, 226, 0.75)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    stars.forEach(([sx, sy], idx) => {
      if (idx === 0) ctx.moveTo(leftX + sx, topY + sy);
      else ctx.lineTo(leftX + sx, topY + sy);
    });
    ctx.stroke();
    ctx.fillStyle = "#fad672";
    for (const [sx, sy] of stars) {
      ctx.fillRect(leftX + sx - 1, topY + sy - 1, 3, 3);
    }
  }
}

function drawArticulatedPixelKoi(ctx, fx, fy, fish, surfaced, time) {
  // Step 1: Orient articulated 16-bit fan-tail calico koi along swimming velocity with wagging tail & pectoral fins!
  const heading = Math.atan2(fish.vy || 0.01, fish.vx || 1);
  const wag = Math.sin(time * (surfaced ? 8.5 : 12.5) + (fish.phase || 0)) * (surfaced ? 2.4 : 1.6);
  const finFlutter = Math.round(Math.sin(time * 9.5 + (fish.phase || 0)));

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(heading);

  if (!surfaced) {
    // Deep-water swimming koi silhouette (graceful teal-navy koi form with faint scale shimmer - NEVER a plain rectangle!)
    ctx.fillStyle = "rgba(18, 40, 54, 0.76)";
    ctx.fillRect(-5, -3, 10, 6); // body
    ctx.fillRect(4, -2, 3, 4); // snout
    ctx.fillRect(-8, Math.round(-3 + wag * 0.6), 4, 3); // upper fan-tail lobe
    ctx.fillRect(-8, Math.round(0 + wag * 0.6), 4, 3); // lower fan-tail lobe
    ctx.fillRect(-1, -5 - Math.max(0, finFlutter), 3, 2); // pectoral fin L
    ctx.fillRect(-1, 3 + Math.max(0, finFlutter), 3, 2); // pectoral fin R
    ctx.fillStyle = "rgba(140, 224, 210, 0.28)";
    ctx.fillRect(-2, -1, 5, 2);
    ctx.restore();
    return;
  }

  // Surfaced 16-bit calico/fan-tail festival koi with #1b1224 ink outline!
  const variant = fish.variant || "kohaku";
  const baseBody =
    variant === "yamabuki" ? "#fad672" : variant === "sakura" ? "#fff4e2" : variant === "sanke" ? "#fff4e2" : "#f26b4a";
  const spotCol =
    variant === "yamabuki" ? "#e59638" : variant === "sakura" ? "#f8bcc8" : "#d83e3b";
  const tailCol = variant === "yamabuki" ? "#fff4e2" : "#f8bcc8";
  const wagPx = Math.round(wag);

  // Concentric golden surface ripple around surfaced koi
  ctx.strokeStyle = "rgba(250, 214, 114, 0.62)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10 + Math.sin(time * 6 + fish.phase) * 1.6, 6, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Flowing bifurcated fan-tail
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-11, -4 + wagPx, 6, 4);
  ctx.fillRect(-11, 0 + wagPx, 6, 4);
  ctx.fillStyle = tailCol;
  ctx.fillRect(-10, -3 + wagPx, 5, 2);
  ctx.fillRect(-10, 1 + wagPx, 5, 2);

  // Fluttering side pectoral fins
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-1, -6 - Math.max(0, finFlutter), 4, 3);
  ctx.fillRect(-1, 3 + Math.max(0, finFlutter), 4, 3);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(0, -5 - Math.max(0, finFlutter), 2, 2);
  ctx.fillRect(0, 3 + Math.max(0, finFlutter), 2, 2);

  // Tapered koi body + rounded head (#1b1224 1px outline)
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-6, -4, 13, 8);
  ctx.fillRect(5, -3, 4, 6);
  ctx.fillStyle = baseBody;
  ctx.fillRect(-5, -3, 11, 6);
  ctx.fillRect(5, -2, 3, 4);

  // Calico dorsal markings & tiny ink eyes
  ctx.fillStyle = spotCol;
  ctx.fillRect(-3, -2, 4, 3);
  ctx.fillRect(2, -1, 3, 2);
  if (variant === "sanke") {
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(-1, 1, 2, 2);
  }
  // Dorsal fin highlight + eyes
  ctx.fillStyle = "#fff9ee";
  ctx.fillRect(-2, -1, 3, 1);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(6, -2, 1, 1);
  ctx.fillRect(6, 1, 1, 1);

  ctx.restore();
}

function drawGoldfishOverlay(ctx, state, virtualW, time, drawPixelText) {
  // Step 1: Render the interactive 156x84 cedar water-tub sub-game + hanging dimming amber lantern + articulated 16-bit koi!
  const game = state.goldfishGame;
  const tubW = 156;
  const tubH = 84;
  const tubX = Math.round((virtualW - tubW) * 0.5);
  const tubY = 48;

  // Hanging stall lantern right above the tub (dims warm amber every 2.3s!)
  const lampX = tubX + Math.round(tubW * 0.5);
  const lampY = 30;
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(lampX - 1, 14, 2, 11);
  ctx.fillRect(lampX - 8, lampY - 6, 16, 14);
  ctx.fillStyle = "#6e4236";
  ctx.fillRect(lampX - 6, lampY - 6, 12, 2);
  ctx.fillRect(lampX - 6, lampY + 6, 12, 2);
  ctx.fillStyle = game.lanternDimmed ? "#c87428" : "#fff9ee";
  ctx.fillRect(lampX - 6, lampY - 4, 12, 10);
  if (!game.lanternDimmed) {
    ctx.fillStyle = "rgba(255, 249, 238, 0.24)";
    ctx.beginPath();
    ctx.arc(lampX, lampY + 1, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // 156x84 cedar-framed water tub with plank corner joints & sunken river pebbles
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(tubX - 5, tubY - 5, tubW + 10, tubH + 10);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(tubX - 4, tubY - 4, tubW + 8, tubH + 8);
  ctx.fillStyle = "#d9a86c";
  ctx.fillRect(tubX - 3, tubY - 3, tubW + 6, 2);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(tubX - 1, tubY - 1, tubW + 2, tubH + 2);
  ctx.fillStyle = game.lanternDimmed ? "#1b4656" : "#286b7a";
  ctx.fillRect(tubX, tubY, tubW, tubH);

  // Subtle river pebbles & water caustics + floating pink sakura petals on the tub surface
  for (const [pxOff, pyOff, pr] of [[22, 68, 3], [52, 20, 2], [112, 70, 3], [134, 24, 2]]) {
    ctx.fillStyle = "rgba(20, 36, 48, 0.45)";
    ctx.beginPath();
    ctx.arc(tubX + pxOff, tubY + pyOff, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  const causticShift = Math.round(Math.sin(time * 2.2) * 5);
  ctx.fillStyle = game.lanternDimmed ? "rgba(250, 214, 114, 0.08)" : "rgba(201, 235, 242, 0.16)";
  ctx.fillRect(tubX + 16 + causticShift, tubY + 12, 48, 3);
  ctx.fillRect(tubX + 82 - causticShift, tubY + 58, 52, 2);
  for (const [petX, petY] of [[18, 16], [138, 66]]) {
    const drift = Math.round(Math.sin(time * 1.8 + petX) * 2);
    ctx.fillStyle = "#f8bcc8";
    ctx.fillRect(tubX + petX + drift, tubY + petY, 3, 2);
  }

  // Articulated 16-bit calico & golden koi!
  for (const fish of game.fishList) {
    if (fish.caught) continue;
    drawArticulatedPixelKoi(ctx, Math.round(tubX + fish.x), Math.round(tubY + fish.y), fish, game.lanternDimmed, time);
  }

  for (const rp of game.ripples) {
    ctx.strokeStyle = "#fff4e2";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(tubX + rp.x, tubY + rp.y, rp.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Traditional bamboo-handled washi paper poi scoop cursor!
  const sx = Math.round(tubX + game.scoopX);
  const sy = Math.round(tubY + game.scoopY);
  const scoopR = game.dipTimer > 0 ? 10 : 12;
  ctx.save();
  ctx.translate(sx, sy);
  // Carved bamboo handle extending down-right
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(scoopR - 2, scoopR - 2);
  ctx.lineTo(scoopR + 10, scoopR + 10);
  ctx.stroke();
  ctx.strokeStyle = "#d9a86c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(scoopR - 2, scoopR - 2);
  ctx.lineTo(scoopR + 10, scoopR + 10);
  ctx.stroke();
  // Outlined circular bamboo hoop + translucent washi paper
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, scoopR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = game.tearResetTimer > 0 ? "#d83e3b" : "#fce4bc";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, scoopR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 244, 226, ${Math.max(0.10, 0.50 * (1 - game.paperWear)).toFixed(2)})`;
  ctx.fill();
  if (game.paperWear > 0.35) {
    ctx.strokeStyle = "rgba(44, 27, 51, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(3, 4);
    ctx.stroke();
  }
  ctx.restore();

  // Paper integrity & fish counter HUD (crisp dark border separates it cleanly from stall lights behind!)
  ctx.fillStyle = "rgba(24, 16, 34, 0.95)";
  ctx.fillRect(tubX, tubY + tubH + 6, tubW, 13);
  ctx.strokeStyle = "#fad672";
  ctx.lineWidth = 1;
  ctx.strokeRect(tubX + 0.5, tubY + tubH + 6.5, tubW - 1, 12);
  ctx.fillStyle = "#483a4d";
  ctx.fillRect(tubX + 44, tubY + tubH + 10, 56, 5);
  ctx.fillStyle = game.paperWear > 0.65 ? "#d83e3b" : "#8ce0d2";
  ctx.fillRect(tubX + 44, tubY + tubH + 10, Math.round(56 * Math.max(0, 1 - game.paperWear)), 5);

  if (drawPixelText) {
    const stateLabel = game.lanternDimmed ? "LAMP DIM - SCOOP KOI! SPACE" : "LAMP BRIGHT - WAIT FOR DIM...";
    const lblW = stateLabel.length * 4 + 12;
    const lblX = Math.round(tubX + (tubW - lblW) * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
    ctx.fillRect(lblX, tubY - 16, lblW, 11);
    ctx.strokeStyle = game.lanternDimmed ? "#fad672" : "#8ca3d1";
    ctx.strokeRect(lblX + 0.5, tubY - 15.5, lblW - 1, 10);
    drawPixelText(ctx, lblX + 6, tubY - 13, stateLabel, game.lanternDimmed ? "#fad672" : "#fff4e2", "#1b1224");
    drawPixelText(ctx, tubX + 4, tubY + tubH + 10, "PAPER", "#fff4e2", "#1b1224");
    drawPixelText(ctx, tubX + 108, tubY + tubH + 10, `KOI ${game.fishCaught}/3`, "#fad672", "#1b1224");
  }
}

function drawRingTossOverlay(ctx, state, virtualW, drawPixelText) {
  // Step 1: Render 3 stepped-shelf sparkling glass bottles, dynamic narrow sweet-spot gauge & R.'s wide ring arc!
  const rg = state.ringGame;
  const panelW = 156;
  const panelH = 80;
  const px = Math.round((virtualW - panelW) * 0.5);
  const py = 46;

  ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
  ctx.fillRect(px, py, panelW, panelH);
  ctx.strokeStyle = "#fad672";
  ctx.strokeRect(px + 0.5, py + 0.5, panelW - 1, panelH - 1);

  // Cute plush white bunny sitting on the top prize shelf
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(px + 73, py + 7, 10, 9);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(px + 74, py + 8, 8, 7);
  ctx.fillRect(px + 75, py + 3, 2, 5);
  ctx.fillRect(px + 79, py + 3, 2, 5);
  ctx.fillStyle = "#f8bcc8";
  ctx.fillRect(px + 77, py + 10, 2, 2);

  const bottleColors = ["#8ce0d2", "#8ca3d1", "#f8bcc8"];
  for (let bIdx = 0; bIdx < 3; bIdx++) {
    const spec = RING_BOTTLE_SPECS[bIdx];
    const bx = px + 34 + bIdx * 44;
    const by = py + 48 - spec.shelfLift;
    // Stepped cedar carnival shelf under each bottle
    ctx.fillStyle = "#6e4236";
    ctx.fillRect(bx - 12, by + 2, 24, 4);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(bx - 12, by + 2, 24, 1);

    // Outlined glass bottle with cork/lip & specular glint
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(bx - 6, by - 15, 12, 18);
    ctx.fillRect(bx - 3, by - 23, 6, 9);
    ctx.fillStyle = bottleColors[bIdx];
    ctx.fillRect(bx - 5, by - 14, 10, 16);
    ctx.fillRect(bx - 2, by - 22, 4, 8);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(bx - 3, by - 12, 2, 8);

    if (rg.bottlesRinged[bIdx]) {
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bx, by - 15, 7, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (rg.aimBottleIdx === bIdx) {
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 8.5, by - 25.5, 17, 29);
    }
  }

  if (rg.flyingRing) {
    const bIdx = rg.flyingRing.bottleIdx;
    const lift = RING_BOTTLE_SPECS[bIdx]?.shelfLift || 0;
    const targetX = px + 34 + bIdx * 44;
    const ringY = py + 70 - rg.flyingRing.progress * (36 + lift);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(targetX, ringY, 7 - rg.flyingRing.progress * 1.2, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (rg.heroFlyingRing) {
    const heroRingX = px + 14 - rg.heroFlyingRing.progress * 12;
    const heroRingY = py + 70 - rg.heroFlyingRing.progress * 54;
    ctx.strokeStyle = "#8ca3d1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(heroRingX, heroRingY, 6, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Oscillating angle/power gauge displaying the exact aimed bottle's tight golden band!
  const band = getRingSweetBand(state, rg.aimBottleIdx);
  const gx = px + 14;
  const gy = py + 64;
  const gw = 128;
  ctx.fillStyle = "#35263d";
  ctx.fillRect(gx, gy, gw, 7);
  ctx.strokeStyle = "#1b1224";
  ctx.strokeRect(gx - 0.5, gy - 0.5, gw + 1, 8);
  const sweetX = gx + Math.round(gw * band.min);
  const sweetW = Math.max(8, Math.round(gw * (band.max - band.min)));
  ctx.fillStyle = "#fad672";
  ctx.fillRect(sweetX, gy, sweetW, 7);
  ctx.fillStyle = "#fff9ee";
  ctx.fillRect(gx + Math.round((gw - 2) * rg.powerGauge), gy - 2, 2, 11);

  if (drawPixelText) {
    const rtLbl = `A/D AIM BOTTLE ${rg.aimBottleIdx + 1} - SPACE TOSS`;
    const rw = rtLbl.length * 4 + 12;
    const rx = Math.round(px + (panelW - rw) * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
    ctx.fillRect(rx, py - 14, rw, 11);
    ctx.strokeStyle = "#fad672";
    ctx.strokeRect(rx + 0.5, py - 13.5, rw - 1, 10);
    drawPixelText(ctx, rx + 6, py - 11, rtLbl, "#fad672", "#1b1224");
  }
}

function drawPhotoBoothStripOverlay(ctx, state, imgs, poppySheet, virtualW, drawPixelText) {
  // Step 1: Render a REAL 16-bit keepsake photo strip using actual coupleDuet / companion + poppy sprites + randomized pose cues!
  const stripW = 86;
  const stripH = 192;
  const sx = Math.round((virtualW - stripW) * 0.5);
  const sy = 26;

  ctx.fillStyle = "#1b1224";
  ctx.fillRect(sx - 2, sy - 2, stripW + 4, stripH + 4);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(sx, sy, stripW, stripH);

  const captured = Array.isArray(state.boothCaptured) ? state.boothCaptured : [];
  for (let frameIdx = 0; frameIdx < 4; frameIdx++) {
    const fy = sy + 6 + frameIdx * 44;
    const isSnapped = frameIdx < state.boothFlashes;
    ctx.fillStyle = isSnapped ? "#2d2246" : "#cbb89d";
    ctx.fillRect(sx + 6, fy, 74, 38);
    if (!isSnapped) continue;

    // Warm festival bokeh tint behind each captured pose
    const glow = ctx.createRadialGradient(sx + 43, fy + 20, 4, sx + 43, fy + 20, 32);
    glow.addColorStop(0, "rgba(250, 214, 114, 0.34)");
    glow.addColorStop(1, "rgba(45, 34, 70, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sx + 6, fy, 74, 38);

    const pose = captured[frameIdx] || BOOTH_POSE_POOL[frameIdx % BOOTH_POSE_POOL.length];
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + 6, fy, 74, 38);
    ctx.clip();
    if (pose.duet && imgs?.coupleDuet) {
      const [dr, dc] = pose.duet;
      ctx.drawImage(imgs.coupleDuet, dc * 64, dr * 56, 64, 56, sx + 14, fy - 2, 58, 50);
    } else {
      if (imgs?.companion) {
        ctx.drawImage(imgs.companion, (pose.hCol || 0) * 48, 0, 48, 48, sx + 10, fy - 1, 36, 38);
      }
      if (poppySheet) {
        ctx.save();
        ctx.translate(sx + 74, fy - 1);
        ctx.scale(-1, 1);
        ctx.drawImage(poppySheet, (pose.pCol || 0) * 48, (pose.pRow || 0) * 48, 48, 48, 0, 0, 36, 38);
        ctx.restore();
      }
    }
    ctx.restore();
    if (pose.nailed) {
      ctx.fillStyle = "#fad672";
      ctx.fillRect(sx + 10, fy + 4, 3, 3);
      ctx.fillRect(sx + 71, fy + 6, 3, 3);
    }
  }

  if (drawPixelText) {
    drawPixelText(ctx, sx + 10, sy + stripH - 9, "NIGHT MARKET 2026", "#6e4730");
    if (state.boothFlashes < 4 && Array.isArray(state.boothPoses)) {
      const cue = state.boothPoses[state.boothFlashes];
      const countLeft = Math.max(1, Math.ceil(1.45 - (state.boothTimer % 1.45)));
      const cueTxt = state.boothHitCue ? `POSE LOCKED! ${countLeft}` : `[${cue.keyLabel}] ${cue.label} ${countLeft}`;
      const cw = cueTxt.length * 4 + 14;
      const cxBox = Math.round((virtualW - cw) * 0.5);
      ctx.fillStyle = "rgba(24, 16, 34, 0.94)";
      ctx.fillRect(cxBox, sy + stripH + 6, cw, 13);
      ctx.strokeStyle = state.boothHitCue ? "#b6d86c" : "#fad672";
      ctx.strokeRect(cxBox + 0.5, sy + stripH + 6.5, cw - 1, 12);
      drawPixelText(ctx, cxBox + 7, sy + stripH + 10, cueTxt, state.boothHitCue ? "#b6d86c" : "#fad672", "#1b1224");
    }
  }
}

export function drawMarketChapter(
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
  const drawW = Math.min(virtualW, MARKET_WIDTH);
  const worldOffsetX = Math.max(0, Math.round((virtualW - drawW) * 0.5));
  const baseCamX = Math.round(state.camX + (480 - drawW) * 0.5);
  const camX = Math.max(0, Math.min(Math.max(0, MARKET_WIDTH - drawW), baseCamX));
  const poppyScreenX = Math.round(state.px - camX);
  const heroScreenX = Math.round(state.hx - camX);
  const poppySheet = styledPoppyImg || imgs?.poppy;

  // Step 1: Composite ORIGINAL sky_twilight.png, clouds, bg_lotus.png & distant village_backrow.png rooflines!
  if (imgs?.skyTwilight) {
    ctx.drawImage(imgs.skyTwilight, 0, 0, virtualW, virtualH);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, MARKET_FLOOR_Y);
    skyGrad.addColorStop(0, "#17132b");
    skyGrad.addColorStop(0.55, "#2d2246");
    skyGrad.addColorStop(1, "#543456");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, virtualW, MARKET_FLOOR_Y);
  }
  if (imgs?.clouds) {
    const cOff = -(((Math.round(camX * 0.06 + time * 3) % imgs.clouds.width) + imgs.clouds.width) % imgs.clouds.width);
    for (let cx = cOff; cx < virtualW + imgs.clouds.width; cx += imgs.clouds.width) {
      ctx.drawImage(imgs.clouds, cx, 0, imgs.clouds.width, virtualH);
    }
  }
  if (imgs?.bgLotus) {
    const lw = imgs.bgLotus.width;
    const lOff = -(((Math.round(camX * 0.2) % lw) + lw) % lw);
    for (let lx = lOff; lx < virtualW + lw; lx += lw) {
      ctx.drawImage(imgs.bgLotus, lx, MARKET_FLOOR_Y - 140);
    }
  }
  if (imgs?.villageBackrow) {
    const vw = imgs.villageBackrow.width;
    const vOff = -(((Math.round(camX * 0.35) % vw) + vw) % vw);
    for (let vx = vOff; vx < virtualW + vw; vx += vw) {
      ctx.drawImage(imgs.villageBackrow, vx, MARKET_FLOOR_Y - 108);
    }
  }

  ctx.save();
  ctx.translate(worldOffsetX, 0);

  for (const spark of state.fireworkSparks) {
    ctx.globalAlpha = Math.max(0, 1 - spark.life / spark.maxLife);
    ctx.fillStyle = spark.color;
    ctx.fillRect(Math.round(spark.x - camX), Math.round(spark.y), spark.size, spark.size);
  }
  ctx.globalAlpha = 1;

  // Step 2: Draw overhead swaying festival lantern strings spanning the full 1920px street!
  for (let spanX = 0; spanX < MARKET_WIDTH; spanX += 160) {
    const x0 = Math.round(spanX - camX);
    const x1 = Math.round(spanX + 160 - camX);
    if (x1 < -30 || x0 > virtualW + 30) continue;
    ctx.strokeStyle = "#2b1c28";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, 38);
    ctx.quadraticCurveTo((x0 + x1) * 0.5, 54, x1, 38);
    ctx.stroke();

    for (let li = 1; li <= 4; li++) {
      const frac = li / 5;
      const lx = Math.round(x0 + (x1 - x0) * frac);
      const sag = Math.sin(frac * Math.PI) * 9;
      const sway = Math.round(Math.sin(time * 2.6 + spanX * 0.02 + li) * 1.6);
      const ly = Math.round(40 + sag);
      ctx.fillStyle = li % 2 === 0 ? "#f26b4a" : "#fad672";
      ctx.fillRect(lx - 3 + sway, ly, 6, 8);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(lx - 1 + sway, ly + 2, 2, 4);
    }
  }

  // Stone-paved festival street using REAL tiles_world.png Row 4 stone tiles + ground_strata_stone.png!
  const floorStartX = Math.floor((camX - worldOffsetX) / 16) * 16 - 16;
  const floorEndX = camX - worldOffsetX + virtualW + 32;
  for (let wx = floorStartX; wx < floorEndX; wx += 16) {
    const sx = Math.round(wx - camX);
    const tx = Math.floor(wx / 16);
    const col = 1 + (Math.abs(tx * 5) % 2);
    if (imgs?.tiles) {
      ctx.drawImage(imgs.tiles, col * 16, 4 * 16, 16, 16, sx, MARKET_FLOOR_Y, 16, 16);
    } else {
      ctx.fillStyle = "#2b2033";
      ctx.fillRect(sx, MARKET_FLOOR_Y, 16, 16);
    }
    if (imgs?.groundStrataStone) {
      const subX = (((tx % 16) + 16) % 16) * 16;
      ctx.drawImage(imgs.groundStrataStone, subX, 0, 16, 64, sx, MARKET_FLOOR_Y + 16, 16, 64);
    } else {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(sx, MARKET_FLOOR_Y + 16, 16, 64);
    }
  }

  // Real painted market_arch.png grand festival arches at West Entrance (48) and East Finale (828)!
  const stallsLitCount = countCompletedStalls(state);
  for (const [archWorldX, isEast] of [[48, false], [828, true]]) {
    const ax = Math.round(archWorldX - camX);
    if (ax < -96 || ax > virtualW + 96) continue;
    if (imgs?.marketArch) {
      ctx.drawImage(imgs.marketArch, ax - 64, MARKET_FLOOR_Y - 110);
      if (!isEast || stallsLitCount >= 2) {
        const archGlow = ctx.createRadialGradient(ax, MARKET_FLOOR_Y - 76, 4, ax, MARKET_FLOOR_Y - 76, 36);
        archGlow.addColorStop(0, "rgba(250, 214, 114, 0.34)");
        archGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = archGlow;
        ctx.beginPath();
        ctx.arc(ax, MARKET_FLOOR_Y - 76, 36, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#5c2828";
      ctx.fillRect(ax - 18, MARKET_FLOOR_Y - 68, 5, 68);
      ctx.fillRect(ax + 13, MARKET_FLOOR_Y - 68, 5, 68);
      ctx.fillRect(ax - 22, MARKET_FLOOR_Y - 74, 44, 8);
    }
  }

  // Step 3: Render all 5 interactive market stops (3 stalls, candy-apple bench, velvet photo booth).
  for (const stop of MARKET_STOPS) {
    const sx = Math.round(stop.x - camX);
    if (sx < -80 || sx > virtualW + 80) continue;

    if (stop.isStall) {
      if (imgs?.marketStalls) {
        ctx.drawImage(imgs.marketStalls, stop.stallIdx * 96, 0, 96, 80, sx - 48, MARKET_FLOOR_Y - 78, 96, 80);
      } else {
        ctx.fillStyle = "#6e4236";
        ctx.fillRect(sx - 40, MARKET_FLOOR_Y - 58, 80, 58);
        ctx.fillStyle = "#b83a3f";
        ctx.fillRect(sx - 44, MARKET_FLOOR_Y - 68, 88, 12);
      }
      if (state.stallsDone[stop.id]) {
        ctx.fillStyle = "#fad672";
        ctx.fillRect(sx - 4, MARKET_FLOOR_Y - 76, 8, 8);
      }
    } else if (stop.id === "candy_apple") {
      const benchDip = state.activeStop === "candy_apple" ? 2 : 0;
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(sx - 20, MARKET_FLOOR_Y - 8 + benchDip, 4, 8 - benchDip);
      ctx.fillRect(sx + 16, MARKET_FLOOR_Y - 8 + benchDip, 4, 8 - benchDip);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(sx - 24, MARKET_FLOOR_Y - 12 + benchDip, 48, 5);
      // Lantern post + glossy red candy apple stand beside bench
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(sx + 30, MARKET_FLOOR_Y - 46, 3, 46);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(sx + 27, MARKET_FLOOR_Y - 52, 9, 8);
    } else if (stop.id === "photo_booth") {
      // Vintage cedar & crimson-velvet curtain Photo Booth
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(sx - 26, MARKET_FLOOR_Y - 64, 52, 64);
      ctx.fillStyle = "#8c2638";
      ctx.fillRect(sx - 20, MARKET_FLOOR_Y - 52, 18, 50);
      ctx.fillRect(sx + 2, MARKET_FLOOR_Y - 52, 18, 50);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(sx - 22, MARKET_FLOOR_Y - 60, 44, 5);
    }
  }

  // Step 4: Draw Poppy and R. (coupleDuet Row 5 poses during Lantern Paint / Candy-Apple Bench, or side-by-side).
  drawActorBacklightRim(ctx, poppyScreenX, state.py, 0.95);
  drawActorBacklightRim(ctx, heroScreenX, state.hy, 0.9);

  if (state.activeStop === "paint_lantern" && imgs?.coupleDuet) {
    const paintCol = state.sealStampTimer > 0 ? 2 : (Math.floor(time * 3) % 2);
    ctx.drawImage(imgs.coupleDuet, paintCol * 64, 5 * 56, 64, 56, Math.round(440 - camX - 32), MARKET_FLOOR_Y - 50, 64, 56);
  } else if (state.activeStop === "candy_apple" && imgs?.coupleDuet) {
    const candyCol = state.candyTimer < 1.35 ? 3 : (state.candyTimer < 2.0 ? 4 : 5);
    ctx.drawImage(imgs.coupleDuet, candyCol * 64, 5 * 56, 64, 56, Math.round(556 - camX - 32), MARKET_FLOOR_Y - 48, 64, 56);
  } else if (state.activeStop !== "photo_booth") {
    // Draw R. walking warmly at px - 28 (or blushing neck-rub when caught throwing wide!)
    ctx.save();
    ctx.translate(heroScreenX, Math.round(state.hy));
    ctx.scale(state.hFacing, 1);
    if (state.activeStop === "ring_toss" && state.ringGame.caughtBlushing && imgs?.coupleDuet) {
      ctx.drawImage(imgs.coupleDuet, 1 * 64, 4 * 56, 64, 56, -32, -50, 64, 56);
    } else if (imgs?.companion) {
      const heroMoving = Math.abs(state.pvx) > 8 && !state.activeStop;
      const compCol = state.activeStop === "ring_toss" && state.ringGame.caughtBlushing
        ? 6
        : (heroMoving ? 1 + (Math.floor(state.walkPhase) % 2) : 0);
      ctx.drawImage(imgs.companion, compCol * 48, 0, 48, 48, -24, -42, 48, 48);
    }
    ctx.restore();

    // Draw Poppy
    ctx.save();
    ctx.translate(poppyScreenX, Math.round(state.py));
    ctx.scale(state.pFacing, 1);
    if (poppySheet) {
      const moving = Math.abs(state.pvx) > 8 && !state.activeStop;
      const row = state.activeStop === "candy_apple" ? 6 : (moving ? 1 : 0);
      const col = state.activeStop === "candy_apple"
        ? 4
        : (moving ? Math.floor(state.walkPhase) % 6 : Math.floor(time * 1.4) % 3);
      ctx.drawImage(poppySheet, col * 48, row * 48, 48, 48, -24, -42, 48, 48);
    }
    const earnedLights = (state.signatureTriggered ? 6 : 5);
    drawFestivalBackLantern(ctx, earnedLights, false, time);
    ctx.restore();

    if (state.finaleStarted && state.finaleTimer >= 0.65) {
      // Gentle clasped hand link as R.'s hand brushes hers under the rose-gold firework!
      ctx.fillStyle = "#fce4bc";
      ctx.fillRect(Math.round((heroScreenX + poppyScreenX) * 0.5 - 2), MARKET_FLOOR_Y - 19, 5, 3);
      drawOutlinedEmote15x(ctx, imgs?.emotes, 0, Math.round((heroScreenX + poppyScreenX) * 0.5), MARKET_FLOOR_Y - 68);
    }
  }

  if (state.activeStop === "ring_toss" && state.ringGame.caughtBlushing) {
    drawOutlinedEmote15x(ctx, imgs?.emotes, 5, heroScreenX, MARKET_FLOOR_Y - 66);
  } else if (state.activeStop === "candy_apple" && state.candyTimer >= 1.35) {
    drawOutlinedEmote15x(ctx, imgs?.emotes, 1, Math.round(556 - camX), MARKET_FLOOR_Y - 78);
  }

  // Floating sugar/festival hearts
  for (const heart of state.floatingHearts) {
    const hx2 = Math.round(heart.x - camX);
    const hy2 = Math.round(heart.y);
    ctx.globalAlpha = Math.max(0, 1 - heart.life / heart.maxLife);
    ctx.fillStyle = "#f8bcc8";
    ctx.fillRect(hx2 - 2, hy2, 2, 2);
    ctx.fillRect(hx2 + 1, hy2, 2, 2);
    ctx.fillRect(hx2 - 1, hy2 + 1, 3, 2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Step 5: Render active sub-game overlays (Goldfish Tub, Bottle Ring Toss, 44x52 Lantern Painter, Photo Strip).
  if (state.activeStop === "goldfish") {
    drawGoldfishOverlay(ctx, state, virtualW, time, drawPixelText);
  } else if (state.activeStop === "ring_toss") {
    drawRingTossOverlay(ctx, state, virtualW, drawPixelText);
  } else if (state.activeStop === "paint_lantern") {
    const motif = LANTERN_MOTIFS[state.motifIndex % LANTERN_MOTIFS.length];
    const previewX = Math.round((virtualW - 44) * 0.5);
    const previewY = 66;
    drawLanternMotifPreview(ctx, previewX, previewY, motif, time);
    if (drawPixelText) {
      const label = `A/D MOTIF: ${motif.toUpperCase()} - E STAMP SEAL`;
      const lw = label.length * 4 + 12;
      const lx = Math.round((virtualW - lw) * 0.5);
      // Place caption cleanly ABOVE the preview lantern so R.'s speech bubble below never clips it!
      ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
      ctx.fillRect(lx, previewY - 16, lw, 11);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(lx + 0.5, previewY - 15.5, lw - 1, 10);
      drawPixelText(ctx, lx + 6, previewY - 13, label, "#fad672", "#1b1224");
    }
  } else if (state.activeStop === "photo_booth") {
    drawPhotoBoothStripOverlay(ctx, state, imgs, poppySheet, virtualW, drawPixelText);
  }

  // Top banner, proximity prompt keycap, and speech bubbles
  if (drawPixelText) {
    const topLabel = state.hudTitle || NIGHT_MARKET_GATE.title;
    const bw = topLabel.length * 4 + 12;
    const bx = Math.round((virtualW - bw) * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.9)";
    ctx.fillRect(bx, 7, bw, 13);
    ctx.strokeStyle = "#fad672";
    ctx.strokeRect(bx + 0.5, 7.5, bw - 1, 12);
    drawPixelText(ctx, bx + 6, 11, topLabel, "#fff4e2", "#1b1224");

    if (!state.activeStop && !state.finaleStarted) {
      const nearStop = findNearestMarketStop(state.px);
      if (nearStop && nearStop.prompt) {
        const pw = nearStop.prompt.length * 4 + 10;
        const pxBox = Math.round(nearStop.x - camX + worldOffsetX - pw * 0.5);
        const pyBox = MARKET_FLOOR_Y - 88 + Math.round(Math.sin(time * 5) * 1.5);
        ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
        ctx.fillRect(pxBox, pyBox, pw, 11);
        ctx.strokeStyle = "#fad672";
        ctx.strokeRect(pxBox + 0.5, pyBox + 0.5, pw - 1, 10);
        drawPixelText(ctx, pxBox + 5, pyBox + 3, nearStop.prompt, "#fad672", "#1b1224");
      }
    }

    if (state.popupTimer > 0 && state.popupBanner) {
      const popX = Math.round((virtualW - state.popupBanner.length * 4) * 0.5);
      drawPixelText(ctx, popX, 24, state.popupBanner, "#fad672", "#1b1224");
    }
  }

  const hideOverlayBubble =
    (state.activeStop === "goldfish" && (state.goldfishGame?.tearResetTimer || 0) <= 0)
    || (state.activeStop === "ring_toss" && !state.ringGame?.caughtBlushing)
    || state.activeStop === "photo_booth";
  if (Array.isArray(activeBubbles) && !hideOverlayBubble && (state.fade || 0) <= 0.18) {
    if (state.heroLine && state.heroLineTimer > 0) {
      activeBubbles.push({
        name: yourName || "R.",
        text: state.heroLine,
        screenX: heroScreenX + worldOffsetX,
        headY: MARKET_FLOOR_Y - 56,
        dist: 0,
        priority: -3,
      });
    } else if (state.poppyLine && state.poppyLineTimer > 0) {
      activeBubbles.push({
        name: herName || "Poppy",
        text: state.poppyLine,
        screenX: poppyScreenX + worldOffsetX,
        headY: MARKET_FLOOR_Y - 56,
        dist: 0,
        priority: -3,
      });
    }
  }

  if (state.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 249, 238, ${state.flashAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }

  if (state.fade > 0.01) {
    const f = Math.max(0, Math.min(1, state.fade));
    ctx.fillStyle = `rgba(18, 12, 26, ${(f * f * (3 - 2 * f)).toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}
