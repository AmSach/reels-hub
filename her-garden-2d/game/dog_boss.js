// Epic Final Climax 2-Person Boss Encounter: "Barkus the Fierce Stray Hound"
// Located right on the flat Moonlit Shrine terrace BEFORE the Wishing Tree (x = 15210..15550, groundY = 192).
//   - R. waits visibly facing west ("There you are. Saved the last walk for us.") before the fight!
//   - Walk-Together Ambush Lead-Up (3.4s): R. strolls beside Poppy toward the Wishing Tree, branches
//     rustle violently, R. pushes her safely behind him, and Barkus leaps out slamming onto the stone!
//   - Real Loseable Stakes & Armor Reading: Direct hits cost 1 heart; hitting 0 hearts triggers R.'s
//     heroic save AND Barkus recovers back to full 14/14 bravery so you must genuinely outplay him!
//   - Post-fight: R. kneels/clutches hurt hand -> Poppy patches him -> R. hands over the final
//     letter (Note 12) and limps warmly beside the camp lantern right before the Wishing Tree promposal!

export const DOG_ARENA = {
  x0: 15210,
  x1: 15550,
  groundY: 192,
  maxBravery: 14,
  maxAmmo: 5,
  maxGuard: 3,
  restX: 15454,
};

export const ARENA_BRAZIERS = [
  { id: "bz-west", x: 15292 },
  { id: "bz-east", x: 15472 },
];

export const ARENA_LANTERNS = [
  { id: "al-west", x: 15308, y: 150 },
  { id: "al-east", x: 15452, y: 150 },
];

const HERO_GUARD_LINES = [
  "Eyes are on me. Ruin his whole night from behind.",
  "Keep dancing, he lands wherever you stand still.",
  "East golden drift hits like a courtroom verdict.",
  "If he breaks my guard, avenge my dramatic honor.",
];

// Gentle non-KO Barkus knockback: tumbles Poppy, scatters up to 2 loose snowballs,
// lets Barkus recover +1 bravery (capped at phase threshold), and buries nearest drift 4.0s.
function applyBarkusNonKoHit(dog, player, srcX, pushDirRaw, popupText, helpers) {
  if (!dog || !player || (player.invulnTimer || 0) > 0) return false;
  const pushDir = pushDirRaw >= 0 ? 1 : -1;
  player.vx = pushDir * 124;
  player.vy = -132;
  player.onGround = false;
  player.invulnTimer = 1.1;
  player.hurtTimer = 0.24;
  player.scaleX = 0.84;
  player.scaleY = 1.18;
  const scatterCount = Math.min(dog.ammo || 0, 2);
  for (let si = 0; si < scatterCount; si++) {
    dog.ammo = Math.max(0, dog.ammo - 1);
    dog.looseBalls.push({
      x: player.x + pushDir * 6,
      y: Math.min(DOG_ARENA.groundY - 12, player.y - 16),
      vx: (si % 2 === 0 ? -1 : 1) * (58 + si * 24),
      vy: -108 - si * 18,
      life: 0,
    });
  }
  const phaseCap = dog.phase === 3 ? 4 : dog.phase === 2 ? 9 : DOG_ARENA.maxBravery;
  dog.bravery = Math.min(phaseCap, dog.bravery + 1);
  const nearDrift = findNearestDrift(dog, player.x, 72);
  if (nearDrift) {
    nearDrift.buriedTimer = Math.max(nearDrift.buriedTimer || 0, 4.0);
  }
  addPopup(dog, player.x, player.y - 36, popupText, "#f26b4a");
  helpers?.onBarkusTumble?.(srcX, dog);
  helpers?.addShake?.(0.18, 2.2);
  helpers?.buzz?.([20, 16]);
  return true;
}

function createSnowDrifts() {
  return [
    { id: "west", x: 15262, stock: 2, maxStock: 2, regrow: 0, buriedTimer: 0, golden: false, goldenTimer: 0, pulse: 0 },
    { id: "mid", x: 15364, stock: 2, maxStock: 2, regrow: 0, buriedTimer: 0, golden: false, goldenTimer: 0, pulse: 1.4 },
    { id: "east", x: 15446, stock: 1, maxStock: 1, regrow: 0, buriedTimer: 0, golden: true, goldenTimer: 0, pulse: 2.8 },
  ];
}

function createBlizzardFlakes() {
  const flakes = [];
  for (let i = 0; i < 42; i++) {
    flakes.push({
      x: DOG_ARENA.x0 + Math.random() * (DOG_ARENA.x1 - DOG_ARENA.x0),
      y: 40 + Math.random() * (DOG_ARENA.groundY - 40),
      spd: 30 + Math.random() * 48,
      sz: i % 4 === 0 ? 2 : 1,
      ph: Math.random() * Math.PI * 2,
    });
  }
  return flakes;
}

export function createDogBoss() {
  return {
    active: false,
    defeated: false,
    phase: 1,
    phaseFlash: 0,
    phaseBanner: "",
    phaseBannerTimer: 0,
    phase2Triggered: false,
    phase3Triggered: false,
    resetCount: 0,
    fogAlpha: 0,
    braziers: ARENA_BRAZIERS.map((bz) => ({ ...bz, lit: true })),
    lanternBounceCd: 0,
    clashCd: 0,
    ricochetWindow: 0,
    ricochetCd: 0,
    ricochetArcT: 0,
    ricochetSlowMo: 0,
    ambushT: 0,
    ambushRustled: false,
    ambushSlammed: false,
    dogX: 15572,
    dogY: DOG_ARENA.groundY,
    dogDir: -1,
    dogState: "idle", // idle | ambush | feint | windup | charge | leap_windup | leap | howl_windup | howl | roar | stunned | flee
    stateTimer: 0,
    doubleChargeLeft: 0,
    feintStartX: 15510,
    feintTargetX: 15534,
    leapStartX: 15510,
    leapTargetX: 15300,
    leapDuration: 0.68,
    leapElapsed: 0,
    attackCount: 0,
    exposedWindow: 0,
    howlSent: false,
    runPhase: 0,
    kickTimer: 0,
    blockSparkTimer: 0,
    blockSparkX: 0,
    bravery: DOG_ARENA.maxBravery,
    // Snowball satchel (STRICTLY 1 snowball per scoop!)
    ammo: 3,
    megaReady: false,
    drifts: createSnowDrifts(),
    icePatches: [],
    looseBalls: [],
    scoopAnim: 0,
    scoopDur: 0.52,
    scoopCd: 0,
    scoopGolden: false,
    scoopOriginX: 15364,
    throwAnim: 0,
    throwDir: 1,
    charging: false,
    chargeTime: 0,
    // R. martial-arts choreography, guard stamina & injured state!
    heroX: 15336,
    heroPrevX: 15336,
    heroVx: 0,
    heroWalkPhase: 0,
    heroJumpY: 0,
    heroLean: 0,
    heroMove: "ready", // ready | walk_together | sweep | spin | thrust | vault
    heroMoveT: 0,
    heroMoveDur: 0.5,
    heroMoveStartX: 15336,
    heroMoveTargetX: 15336,
    heroMoving: false,
    heroSwing: 0,
    heroStumble: 0,
    heroTrail: [],
    slashArcs: [],
    heroGuard: DOG_ARENA.maxGuard,
    heroGuardRegen: 0,
    heroWindedTimer: 0,
    teamworkLink: false,
    heroLine: "",
    heroLineIdx: 0,
    patrolClock: 0,
    tauntTimer: 0,
    tauntCd: 3.4,
    campTimer: 0,
    lastPoppyX: 15300,
    // Projectiles, waves, particles, blizzard & popups!
    snowballs: [],
    frostWaves: [],
    shockRings: [],
    throwCd: 0,
    puffs: [],
    popups: [],
    flakes: createBlizzardFlakes(),
    // Post-fight retreat & permanent resting R. (limps to lantern and NEVER disappears!)
    fleeTimer: 0,
    injuryState: "none", // none | waiting | healing | resting
    injuryTimer: 0,
    bandaidGiven: false,
    letter12Handed: false,
    celebrateTimer: 0,
  };
}

function addPopup(dog, x, y, text, color = "#fff4e2") {
  dog.popups.push({ x, y, text, color, life: 0, maxLife: 1.05 });
}

function addShockRing(dog, x, y, maxR, color = "#fad672") {
  dog.shockRings.push({ x, y, maxR, color, life: 0, maxLife: 0.42 });
}

function addSlashArc(dog, x, y, facing, kind, color = "#fad672") {
  dog.slashArcs.push({ x, y, facing, kind, color, life: 0, maxLife: kind === "spin" ? 0.52 : 0.34 });
}

function addIcePatch(dog, x, width = 56, dur = 7.2) {
  const clampedX = Math.max(DOG_ARENA.x0 + 30, Math.min(DOG_ARENA.x1 - 30, x));
  dog.icePatches.push({ x: clampedX, w: width, life: 0, maxLife: dur });
  if (dog.icePatches.length > 3) dog.icePatches.shift();
}

function triggerHeroMove(dog, move, dur, targetX = null) {
  dog.heroMove = move;
  dog.heroMoveT = 0;
  dog.heroMoveDur = dur;
  dog.heroMoveStartX = dog.heroX;
  dog.heroMoveTargetX = targetX !== null
    ? Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, targetX))
    : dog.heroX;
  dog.heroSwing = 1.0;
}

function spawnSnowBurst(dog, x, y, count, withSparks = false, colorBias = "snow") {
  for (let pi = 0; pi < count; pi++) {
    dog.puffs.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 124,
      vy: -36 - Math.random() * 68,
      t: 0,
      maxLife: 0.42 + Math.random() * 0.3,
      kind: withSparks && pi % 3 === 0 ? "spark" : colorBias,
    });
  }
}

export function findNearestDrift(dog, playerX, maxDist = 42) {
  if (!dog || !dog.drifts) return null;
  let best = null;
  let bestDist = maxDist;
  for (const dr of dog.drifts) {
    if (dr.buriedTimer > 0) continue;
    if (dr.stock <= 0 && !dr.golden) continue;
    const d = Math.abs(playerX - dr.x);
    if (d < bestDist) {
      bestDist = d;
      best = dr;
    }
  }
  return best;
}

// STRICTLY 1 snowball per scoop with full 3-beat 0.52s bend-down -> pack -> satchel animation!
export function scoopFromDrift(dog, player, audio) {
  if (!dog || !dog.active || dog.defeated || dog.dogState === "ambush" || dog.scoopCd > 0) return false;
  const dr = findNearestDrift(dog, player.x, 42);
  if (!dr) return false;
  if (dog.ammo >= DOG_ARENA.maxAmmo && (!dr.golden || dog.megaReady)) return false;

  dog.scoopDur = 0.52;
  dog.scoopAnim = dog.scoopDur;
  dog.scoopCd = 0.56;
  dog.scoopOriginX = dr.x;
  player.scaleX = 1.24;
  player.scaleY = 0.72;
  player.pickupTimer = 0.25;

  if (dr.golden) {
    dr.golden = false;
    dr.goldenTimer = 10.5;
    dr.stock = Math.max(0, dr.stock - 1);
    if (dr.stock <= 0) dr.regrow = 6.2;
    dog.scoopGolden = true;
    dog.megaReady = true;
    dog.ammo = Math.min(DOG_ARENA.maxAmmo, dog.ammo + 1);
    addPopup(dog, player.x, player.y - 44, "+1 MEGA!", "#fad672");
    spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 6, 10, true, "gold");
    addShockRing(dog, dr.x, DOG_ARENA.groundY - 6, 22, "#fad672");
    audio.playSnowScoop?.(true);
    return true;
  }

  dr.stock = Math.max(0, dr.stock - 1);
  if (dr.stock <= 0) dr.regrow = 6.2;
  dog.scoopGolden = false;
  dog.ammo = Math.min(DOG_ARENA.maxAmmo, dog.ammo + 1);
  addPopup(dog, player.x, player.y - 40, "+1 SNOW", "#c9ebf2");
  spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 5, 6, false, "snow");
  audio.playSnowScoop?.(false);
  return true;
}

export function throwPlayerSnowball(dog, player, audio, chargeFrac = 0) {
  if (!dog || !dog.active || dog.defeated || dog.dogState === "ambush" || dog.dogState === "flee" || dog.throwCd > 0) return false;
  if (dog.scoopAnim > 0.24) return false;

  if (dog.ammo <= 0 && !dog.megaReady) {
    if (scoopFromDrift(dog, player, audio)) return true;
    addPopup(dog, player.x, player.y - 40, "SCOOP SNOW!", "#f26b4a");
    audio.playLocked?.();
    return false;
  }

  const useMega = Boolean(dog.megaReady);
  const clampedCharge = Math.max(0, Math.min(1, chargeFrac));
  const boosted = dog.teamworkLink;
  const dir = dog.dogX >= player.x ? 1 : -1;

  if (useMega) dog.megaReady = false;
  else dog.ammo = Math.max(0, dog.ammo - 1);

  dog.throwCd = useMega ? 0.42 : 0.27;
  dog.throwAnim = 0.28;
  dog.throwDir = dir;
  player.facing = dir;
  player.scaleX = useMega ? 1.24 : 1.15;
  player.scaleY = useMega ? 0.82 : 0.88;
  player.vx -= dir * (useMega ? 52 : 24);

  const speedBase = useMega ? 300 : 232 + clampedCharge * 92;
  const speed = speedBase * (boosted ? 1.15 : 1.0);
  const liftY = useMega ? -38 : -54 + clampedCharge * 18;
  const spawnX = player.x + dir * 13;
  const spawnY = player.y - 23;

  dog.snowballs.push({
    x: spawnX,
    y: spawnY,
    vx: dir * speed,
    vy: liftY,
    mega: useMega,
    charged: !useMega && clampedCharge >= 0.45,
    boosted,
    damage: useMega ? 3 : 1,
    trail: [],
  });

  addSlashArc(dog, player.x + dir * 8, player.y - 22, dir, "throw", useMega ? "#fad672" : "#fff4e2");
  for (let pi = 0; pi < (useMega ? 8 : 4); pi++) {
    dog.puffs.push({
      x: spawnX,
      y: spawnY,
      vx: dir * (20 + Math.random() * 34),
      vy: -14 - Math.random() * 18,
      t: 0,
      maxLife: 0.28 + Math.random() * 0.14,
      kind: useMega && pi % 2 === 0 ? "spark" : "snow",
    });
  }
  if (boosted && !useMega) addPopup(dog, spawnX, spawnY - 12, "ASSIST!", "#fad672");
  audio.playSnowThrow?.(useMega ? 2 : clampedCharge >= 0.45 ? 1 : 0);
  return true;
}

export function resetDogBossRound(dog) {
  if (!dog || dog.defeated) return;
  dog.phase = 1;
  dog.phase2Triggered = false;
  dog.phase3Triggered = false;
  dog.bravery = DOG_ARENA.maxBravery;
  dog.resetCount = (dog.resetCount || 0) + 1;
  dog.fogAlpha = 0;
  dog.braziers = ARENA_BRAZIERS.map((bz) => ({ ...bz, lit: true }));
  dog.lanternBounceCd = 0;
  dog.clashCd = 0;
  dog.ricochetWindow = 0;
  dog.ricochetCd = 0;
  dog.ricochetArcT = 0;
  dog.ricochetSlowMo = 0;
  dog.dogX = 15498;
  dog.dogY = DOG_ARENA.groundY;
  dog.dogDir = -1;
  dog.dogState = "windup";
  dog.stateTimer = 1.2;
  dog.doubleChargeLeft = 0;
  dog.exposedWindow = 0;
  dog.howlSent = false;
  dog.attackCount = 0;
  dog.leapElapsed = 0;
  dog.ammo = 3;
  dog.megaReady = false;
  dog.heroX = 15336;
  dog.heroPrevX = 15336;
  dog.heroJumpY = 0;
  dog.heroLean = 0;
  dog.heroStumble = 0;
  dog.heroGuard = DOG_ARENA.maxGuard;
  dog.heroGuardRegen = 0;
  dog.heroWindedTimer = 0;
  dog.blockSparkTimer = 0;
  dog.scoopAnim = 0;
  dog.scoopCd = 0;
  dog.throwAnim = 0;
  dog.throwCd = 0;
  dog.tauntTimer = 0;
  dog.tauntCd = 3.0;
  dog.campTimer = 0;
  dog.lastPoppyX = 15300;
  dog.heroMove = "ready";
  dog.heroMoveT = 0;
  dog.heroMoveStartX = 15336;
  dog.heroMoveTargetX = 15336;
  dog.heroTrail = [];
  dog.slashArcs = [];
  dog.shockRings = [];
  dog.puffs = [];
  dog.popups = [];
  dog.drifts = createSnowDrifts();
  dog.icePatches = [];
  dog.snowballs = [];
  dog.frostWaves = [];
  dog.looseBalls = [];
  dog.charging = false;
  dog.chargeTime = 0;
  dog.phaseBanner = "ROUND RESET - TRY AGAIN!";
  dog.phaseBannerTimer = 2.0;
  dog.heroLine = dog.resetCount >= 2
    ? "Okay, think I figured him out. Go behind him when I swing."
    : "Whoa, okay, reset. Let's try that again.";
}

// Active Tag-Team Broom Clash (callable on [Q] when close to R. or auto-triggers in Phase I!).
export function triggerBroomClash(dog, player, audio, helpers) {
  if (!dog || !dog.active || dog.defeated || dog.dogState === "ambush" || dog.dogState === "flee") return false;
  if (dog.heroWindedTimer > 0 || (dog.clashCd || 0) > 0) return false;
  const softBonus = (dog.resetCount || 0) >= 2 ? 0.3 : 0;
  const lockDur = 1.45 + softBonus;
  dog.clashCd = 4.6;
  const flankSide = player && player.x >= dog.dogX ? -1 : 1;
  const clashX = Math.max(DOG_ARENA.x0 + 34, Math.min(DOG_ARENA.x1 - 34, dog.dogX + flankSide * 38));
  triggerHeroMove(dog, "thrust", 0.44, clashX);
  addSlashArc(dog, clashX + (-flankSide) * 14, DOG_ARENA.groundY - 22, -flankSide, "thrust", "#fad672");
  addShockRing(dog, dog.dogX, DOG_ARENA.groundY - 22, 34, "#fad672");
  dog.dogState = "stunned";
  dog.stateTimer = lockDur;
  dog.exposedWindow = lockDur;
  dog.tauntTimer = lockDur;
  dog.heroLine = "Locked him up. Your shot.";
  addPopup(dog, clashX, DOG_ARENA.groundY - 56, "CLASH! FLANK!", "#fad672");
  helpers?.addShake?.(0.16, 2.2);
  audio?.playBroomBlock?.();
  return true;
}

// Re-ignite a Phase II courtyard brazier on contact/dash/interact to clear dusk haze!
export function igniteNearbyBrazier(dog, player, audio, helpers, radius = 32) {
  if (!dog || !dog.active || dog.defeated || !Array.isArray(dog.braziers) || !player) return false;
  let ignited = false;
  for (const bz of dog.braziers) {
    if (bz.lit) continue;
    if (Math.abs(player.x - bz.x) <= radius) {
      bz.lit = true;
      ignited = true;
      addShockRing(dog, bz.x, DOG_ARENA.groundY - 18, 30, "#fad672");
      spawnSnowBurst(dog, bz.x, DOG_ARENA.groundY - 18, 12, true, "gold");
      addPopup(dog, bz.x, DOG_ARENA.groundY - 48, "BRAZIER LIT!", "#fad672");
      audio?.playLantern?.(true);
      helpers?.buzz?.([14, 18]);
    }
  }
  if (ignited && dog.braziers.every((bz) => bz.lit) && dog.phase === 2) {
    dog.exposedWindow = 1.85;
    dog.dogState = "stunned";
    dog.stateTimer = 1.85;
    dog.heroLine = "Lights back on. Make him regret that.";
    addPopup(dog, dog.dogX, dog.dogY - 66, "DAZZLED! 2X!", "#fad672");
  }
  return ignited;
}

export function befriendBarkus(dog, player, audio, helpers) {
  if (!dog || !dog.defeated || dog.befriended) return false;
  dog.befriended = true;
  dog.treatAnimT = 3.8;
  dog.treatTossFromX = player ? player.x : (dog.heroX || 15460);
  dog.treatTossFromY = (player ? player.y : DOG_ARENA.groundY) - 18;
  dog.heroLine = "Caught it straight mid-air. Fine, he owns my heart too now.";
  audio?.playPet?.();
  audio?.playTaskUnlock?.();
  helpers?.buzz?.([14, 20, 26]);
  helpers?.onBefriendBarkus?.();
  addShockRing(dog, dog.mercifulDogX || 15510, DOG_ARENA.groundY - 20, 28, "#fad672");
  spawnSnowBurst(dog, dog.mercifulDogX || 15510, DOG_ARENA.groundY - 22, 10, true, "gold");
  helpers?.triggerMagicCleanse?.(dog.mercifulDogX || 15510, DOG_ARENA.groundY, "BARKUS BEFRIENDED!", true);
  return true;
}

export function startPatchUpR(dog, player, audio, helpers) {
  if (!dog || !dog.defeated || dog.injuryState !== "waiting") return false;
  dog.injuryState = "healing";
  dog.injuryTimer = 0;
  dog.heroLine = "Just a scratch. Don't worry, I've survived worse tragedies.";
  audio.playStyleSwap?.();
  helpers.addShake(0.14, 1.4);
  helpers.buzz([18, 22, 18]);
  return true;
}

function chooseNextAttack(dog) {
  dog.attackCount += 1;
  // Escalating multi-move combo patterns across Phases I, II, and III!
  if (dog.phase === 3) {
    const slot = dog.attackCount % 4;
    if (slot === 0) {
      dog.dogState = "leap_windup";
      dog.stateTimer = 0.56;
      dog.heroLine = "Big leap! Let's see where gravity drops him.";
    } else if (slot === 1) {
      dog.dogState = "howl_windup";
      dog.stateTimer = 0.68;
      dog.howlSent = false;
      dog.heroLine = "Snow wave incoming. Jump, or I'm calling that 1-0 to the dog.";
    } else if (slot === 2) {
      dog.dogState = "feint";
      dog.stateTimer = 0.36;
      dog.feintStartX = dog.dogX;
      dog.feintTargetX = Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 24, dog.dogX + (dog.dogDir > 0 ? -46 : 46)));
    } else {
      dog.dogState = "windup";
      dog.stateTimer = 0.66;
      dog.doubleChargeLeft = 1;
    }
    return;
  }
  if (dog.phase === 2) {
    const slot = dog.attackCount % 4;
    if (slot === 0) {
      dog.dogState = "feint";
      dog.stateTimer = 0.42;
      dog.feintStartX = dog.dogX;
      dog.feintTargetX = Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 24, dog.dogX + (dog.dogDir > 0 ? -44 : 44)));
    } else if (slot === 1) {
      dog.dogState = "howl_windup";
      dog.stateTimer = 0.76;
      dog.howlSent = false;
      dog.heroLine = "Another wave. Jump it before he steals the highlight reel.";
    } else if (slot === 2) {
      dog.dogState = "leap_windup";
      dog.stateTimer = 0.64;
      dog.heroLine = "Going right over me. Ruin his grand landing from behind.";
    } else {
      dog.dogState = "windup";
      dog.stateTimer = 0.80;
      dog.doubleChargeLeft = 1;
    }
    return;
  }
  // Phase I: Teach feints + ice slam lunge cleanly without overwhelming on frame 1.
  if (dog.attackCount % 3 === 0) {
    dog.dogState = "feint";
    dog.stateTimer = 0.44;
    dog.feintStartX = dog.dogX;
    dog.feintTargetX = Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 24, dog.dogX + (dog.dogDir > 0 ? -42 : 42)));
  } else {
    dog.dogState = "windup";
    dog.stateTimer = 0.96;
  }
}

function easeOutCubic(u) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
}

export function stepDogBoss(dog, dt, player, audio, helpers) {
  if (!dog) return;
  // Step 1: NaN / out-of-bounds anti-softlock watchdog for Barkus arena actors!
  if (!Number.isFinite(dog.dogX) || dog.dogX < DOG_ARENA.x0 - 80 || dog.dogX > DOG_ARENA.x1 + 120) {
    dog.dogX = 15498;
  }
  if (!Number.isFinite(dog.dogY) || dog.dogY > 260 || dog.dogY < 40) dog.dogY = DOG_ARENA.groundY;
  if (!Number.isFinite(dog.heroX)) dog.heroX = 15336;
  if (!Number.isFinite(dog.heroJumpY)) dog.heroJumpY = 0;

  // Step 2: Unscaled real-time timers so Poppy's input & ricochet window run strictly at 1.0x!
  dog.blockSparkTimer = Math.max(0, dog.blockSparkTimer - dt);
  dog.scoopAnim = Math.max(0, dog.scoopAnim - dt);
  dog.scoopCd = Math.max(0, dog.scoopCd - dt);
  dog.throwAnim = Math.max(0, dog.throwAnim - dt);
  dog.phaseFlash = Math.max(0, dog.phaseFlash - dt * 2.2);
  dog.phaseBannerTimer = Math.max(0, dog.phaseBannerTimer - dt);
  dog.clashCd = Math.max(0, (dog.clashCd || 0) - dt);
  dog.lanternBounceCd = Math.max(0, (dog.lanternBounceCd || 0) - dt);
  dog.ricochetCd = Math.max(0, (dog.ricochetCd || 0) - dt);
  dog.ricochetWindow = Math.max(0, (dog.ricochetWindow || 0) - dt);
  dog.ricochetArcT = (dog.ricochetArcT || 0) + dt;
  dog.ricochetSlowMo = Math.max(0, (dog.ricochetSlowMo || 0) - dt);
  // Split-time factor: slows ONLY Barkus, frost waves, blizzard, and un-ricocheted balls to 0.48x!
  const bossDt = (dog.ricochetWindow > 0 || dog.ricochetSlowMo > 0) ? dt * 0.48 : dt;
  const unlitCount = Array.isArray(dog.braziers) ? dog.braziers.filter((b) => !b.lit).length : 0;
  const targetFog = (dog.active && !dog.defeated && dog.phase === 2 && unlitCount > 0) ? (0.22 + unlitCount * 0.14) : 0;
  dog.fogAlpha = (dog.fogAlpha || 0) + (targetFog - (dog.fogAlpha || 0)) * Math.min(1, dt * 3.5);

  // Step dynamic blizzard snowflakes (calm walk -> gusty -> fierce gale)!
  const galeMul = dog.defeated ? 0.65 : dog.dogState === "ambush" ? 0.85 : dog.phase === 3 ? 2.6 : dog.phase === 2 ? 1.85 : 1.05;
  for (const fl of dog.flakes) {
    fl.ph += bossDt * 2.4;
    fl.x -= (fl.spd * galeMul * 0.78) * bossDt;
    fl.y += (fl.spd * 0.55 + Math.sin(fl.ph) * 8) * bossDt;
    if (fl.y > DOG_ARENA.groundY + 2) { fl.y = 40; fl.x = DOG_ARENA.x0 + Math.random() * (DOG_ARENA.x1 - DOG_ARENA.x0 + 40); }
    if (fl.x < DOG_ARENA.x0 - 30) { fl.x = DOG_ARENA.x1 + 20; }
  }

  // Step ice patches, particles, shock rings, slash ribbons & popups!
  for (let i = dog.icePatches.length - 1; i >= 0; i--) {
    const ip = dog.icePatches[i];
    ip.life += dt;
    if (ip.life >= ip.maxLife) dog.icePatches.splice(i, 1);
  }
  for (let i = dog.puffs.length - 1; i >= 0; i--) {
    const pf = dog.puffs[i];
    if (!pf) { dog.puffs.splice(i, 1); continue; }
    pf.t += dt; pf.x += pf.vx * dt; pf.y += pf.vy * dt;
    pf.vy += (pf.kind === "spark" ? 45 : 95) * dt;
    if (pf.t >= pf.maxLife) dog.puffs.splice(i, 1);
  }
  for (let i = dog.shockRings.length - 1; i >= 0; i--) {
    const sr = dog.shockRings[i];
    if (!sr) { dog.shockRings.splice(i, 1); continue; }
    sr.life += dt;
    if (sr.life >= sr.maxLife) dog.shockRings.splice(i, 1);
  }
  for (let i = dog.slashArcs.length - 1; i >= 0; i--) {
    const sa = dog.slashArcs[i];
    if (!sa) { dog.slashArcs.splice(i, 1); continue; }
    sa.life += dt;
    if (sa.life >= sa.maxLife) dog.slashArcs.splice(i, 1);
  }
  for (let i = dog.heroTrail.length - 1; i >= 0; i--) {
    const tr = dog.heroTrail[i];
    if (!tr) { dog.heroTrail.splice(i, 1); continue; }
    tr.life += dt;
    if (tr.life >= tr.maxLife) dog.heroTrail.splice(i, 1);
  }
  for (let i = dog.popups.length - 1; i >= 0; i--) {
    const pp = dog.popups[i];
    if (!pp) { dog.popups.splice(i, 1); continue; }
    pp.life += dt; pp.y -= 20 * dt;
    if (pp.life >= pp.maxLife) dog.popups.splice(i, 1);
  }

  // Retreat film: wary glare back, then hurried tail-tucked bolt east!
  if (dog.defeated && dog.fleeTimer > 0) {
    dog.fleeTimer = Math.max(0, dog.fleeTimer - dt);
    const elapsed = 2.4 - dog.fleeTimer;
    if (elapsed > 0.65) {
      dog.dogDir = 1;
      dog.dogX += 142 * dt;
      dog.kickTimer -= dt;
      if (dog.kickTimer <= 0) {
        dog.kickTimer = 0.085;
        dog.puffs.push({ x: dog.dogX - 24, y: DOG_ARENA.groundY - 3, vx: -36 - Math.random() * 24, vy: -24 - Math.random() * 20, t: 0, maxLife: 0.36, kind: "snow" });
      }
    }
  }

  // Post-fight Role-Reversal: R. kneels/clutches hand -> Poppy patches him -> R. LIMPS to lantern!
  if (dog.defeated) {
    dog.charging = false;
    dog.chargeTime = 0;
    dog.frostWaves = [];
    dog.icePatches = [];
    dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.0);
    dog.heroJumpY = 0;
    dog.heroLean = 0;
    dog.heroMove = "ready";
    dog.heroMoving = false;
    if (dog.injuryState === "waiting") {
      dog.injuryTimer += dt;
      if (Math.abs(player.x - dog.heroX) < 34 && dog.injuryTimer > 1.1) {
        startPatchUpR(dog, player, audio, helpers);
      }
    } else if (dog.injuryState === "healing") {
      dog.injuryTimer += dt;
      if (dog.injuryTimer >= 2.3 && !dog.bandaidGiven) {
        dog.bandaidGiven = true;
        dog.heroLine = "Okay damn, I'd melt. Thanks, that actually fixed me.";
        audio.playTaskUnlock?.();
        helpers.onRBandaid?.();
        helpers.triggerMagicCleanse(dog.heroX, DOG_ARENA.groundY, "R. PATCHED UP!", true);
        // Visible happy healed sparkle & shockwave burst right around R.!
        addShockRing(dog, dog.heroX, DOG_ARENA.groundY - 22, 34, "#fad672");
        spawnSnowBurst(dog, dog.heroX, DOG_ARENA.groundY - 24, 12, true, "gold");
      }
      if (dog.injuryTimer >= 4.4) {
        dog.injuryState = "resting";
        dog.celebrateTimer = 3.2;
        dog.restStartT = 0;
        // Start Barkus OFF-SCREEN east where he bolted so he visibly trots cautiously back!
        dog.mercifulDogX = 15820;
        dog.heroLine = "Oh look, the villain's back for redemption. Toss him a macaron?";
      }
    } else if (dog.injuryState === "resting") {
      dog.restStartT = (dog.restStartT || 0) + dt;
      const prevDogX = dog.mercifulDogX || 15820;
      dog.mercyDogMoving = false;
      if ((dog.treatAnimT || 0) > 0) {
        dog.treatAnimT = Math.max(0, dog.treatAnimT - dt);
        dog.mercyPayoffPhase = dog.treatAnimT;
      }
      if (!dog.befriended && prevDogX > 15510) {
        dog.mercifulDogX = Math.max(15510, prevDogX - 60 * dt);
        dog.mercyDogMoving = true;
        dog.mercyDogFacing = -1;
        dog.mercyTrotPhase = (dog.mercyTrotPhase || 0) + dt * 9.0;
      } else if (!dog.befriended) {
        dog.mercyDogFacing = player && player.x > prevDogX ? 1 : -1;
        dog.mercyTrotPhase = (dog.mercyTrotPhase || 0) + dt * (player && Math.abs(player.x - prevDogX) < 64 ? 5.2 : 2.1);
      } else if ((dog.treatAnimT || 0) <= 0.9 && prevDogX < 16010) {
        // After macaron catch + happy play-bow + look-back, Barkus trots joyfully east off-camera to the Wishing Tree!
        dog.mercifulDogX = Math.min(16010, prevDogX + 82 * dt);
        dog.mercyDogMoving = true;
        dog.mercyDogFacing = 1;
        dog.mercyTrotPhase = (dog.mercyTrotPhase || 0) + dt * 10.5;
      } else if (dog.befriended) {
        dog.mercyDogFacing = (dog.treatAnimT || 0) > 1.3 ? -1 : 1;
        dog.mercyTrotPhase = (dog.mercyTrotPhase || 0) + dt * 5.8;
      }
      // Strictly hand over Letter 12 ONLY AFTER Poppy finished patching R. up + 1.1s breath!
      if (dog.bandaidGiven && dog.restStartT >= 1.1 && !dog.letter12Handed && helpers.onHandFinalLetter12?.(dog.heroX, DOG_ARENA.groundY)) {
        dog.letter12Handed = true;
      }
      dog.celebrateTimer = Math.max(0, dog.celebrateTimer - dt);
      const dxRest = DOG_ARENA.restX - dog.heroX;
      if (Math.abs(dxRest) > 3) {
        dog.heroX += Math.sign(dxRest) * Math.min(Math.abs(dxRest), 34 * dt);
        dog.heroMoving = true;
      } else {
        dog.heroMoving = false;
      }
      if (Math.abs(player.x - dog.heroX) < 76) {
        if (dog.befriended && (dog.treatAnimT || 0) > 2.2) {
          dog.heroLine = "Caught it straight mid-air. Fine, he's family now.";
        } else if (dog.befriended && (dog.treatAnimT || 0) > 0.2) {
          dog.heroLine = "Go ahead, legend. Save us a seat under the tree.";
        } else if (!dog.befriended && prevDogX <= 15516) {
          dog.heroLine = "He remembers mercy. Macaron truce?";
        } else {
          dog.heroLine = dog.celebrateTimer > 0
            ? "I'll stay right here for a bit. Wait, is he coming back?"
            : "Hand still stings a little, worth it though. Go ahead.";
        }
      } else {
        dog.heroLine = "";
      }
    }
    return;
  }

  dog.throwCd = Math.max(0, dog.throwCd - dt);
  dog.parryFlashTimer = Math.max(0, (dog.parryFlashTimer || 0) - dt);
  dog.heroSwing = Math.max(0, dog.heroSwing - dt * 2.6);
  dog.heroStumble = Math.max(0, dog.heroStumble - dt * 2.8);
  dog.exposedWindow = Math.max(0, dog.exposedWindow - dt);

  // Trigger Barkus ambush early on the pass approach (zero backward player snap even at full dash!).
  if (!dog.active && !dog.defeated && player.x >= DOG_ARENA.x0 + 20) {
    // Keep R.'s REAL position so he sprints visibly into frame from west (zero teleport pop!).
    if (!Number.isFinite(dog.heroX)) {
      dog.heroX = Math.max(20, player.x - 190);
    }
    dog.active = true;
    dog.dogState = "ambush";
    dog.ambushT = 0;
    dog.ambushRustled = false;
    dog.ambushSlammed = false;
    dog.heroMove = "walk_together";
    dog.dogX = 15582;
    dog.dogY = DOG_ARENA.groundY;
    dog.dogDir = -1;
    dog.heroLine = "Still with me? Good. Don't let go of the evening just yet.";
    return;
  }
  if (!dog.active) return;
  // Soft snowbank drag cushions the east arena edge naturally (hard bound only past outer wall).
  if (!dog.defeated && player.x > DOG_ARENA.x1 - 44 && player.vx > 0) {
    const edgeFactor = Math.max(0, (player.x - (DOG_ARENA.x1 - 44)) / 24);
    player.vx *= Math.max(0, 1 - dt * (5 + edgeFactor * 14));
  }
  if (!dog.defeated && player.x > DOG_ARENA.x1 - 18) {
    player.x = DOG_ARENA.x1 - 18;
    player.vx = Math.min(0, player.vx);
  }
  if (player.x < DOG_ARENA.x0 - 120) {
    resetDogBossRound(dog);
    dog.active = false;
    dog.dogState = "idle";
    dog.dogX = 15572;
    dog.heroLine = "";
    dog.phaseBanner = "";
    dog.phaseBannerTimer = 0;
    return;
  }

  // Step 8.0s atmospheric "Calm Before the Storm" Walking-Together Ambush Cutscene!
  if (dog.dogState === "ambush") {
    dog.ambushT += dt;
    dog.charging = false;
    dog.chargeTime = 0;
    if (dog.ambushT < 2.6) {
      dog.heroMove = "walk_together";
      const sideTarget = Math.min(DOG_ARENA.x1 - 88, player.x + 38);
      dog.heroPrevX = dog.heroX;
      const dxAmbush = sideTarget - dog.heroX;
      const catchSpeed = Math.abs(dxAmbush) > 85 ? 210 : 132;
      dog.heroX += Math.sign(dxAmbush) * Math.min(Math.abs(dxAmbush), catchSpeed * dt);
      dog.heroMoving = Math.abs(dog.heroX - dog.heroPrevX) > 0.25 || Math.abs(player.vx) > 10;
      dog.heroVx = dt > 0 ? Math.abs(dog.heroX - dog.heroPrevX) / dt : 0;
      if (dog.heroMoving) dog.heroWalkPhase = (dog.heroWalkPhase || 0) + dt * Math.max(2.6, Math.min(9.0, Math.max(dog.heroVx, Math.abs(player.vx)) * 0.085));
      dog.heroLine = dog.ambushT < 1.3
        ? "Still with me? Good. If we fall, we're blaming fate."
        : "Wait. Whole mountain just held its breath.";
    } else if (dog.ambushT < 4.8) {
      if (!dog.ambushRustled) {
        dog.ambushRustled = true;
        spawnSnowBurst(dog, 15542, DOG_ARENA.groundY - 26, 14, true, "snow");
        addPopup(dog, 15534, DOG_ARENA.groundY - 52, "RUSTLE!", "#fad672");
        helpers.addShake(0.18, 2.0);
        helpers.onZoom?.(0.06, 1.4, 15480, DOG_ARENA.groundY - 26);
        audio.playHowlWarning?.();
      }
      dog.heroMove = "ready";
      dog.heroMoving = false;
      const shieldTarget = Math.min(DOG_ARENA.x1 - 74, player.x + 42);
      const dxShield = shieldTarget - dog.heroX;
      dog.heroX += Math.sign(dxShield) * Math.min(Math.abs(dxShield), 138 * dt);
      dog.heroLine = "Behind me, quick. I refuse to lose to a dog twice in one lifetime.";
    } else {
      const u = Math.min(1, (dog.ambushT - 4.8) / 0.85);
      dog.dogX = 15582 + (15512 - 15582) * easeOutCubic(u);
      dog.dogY = DOG_ARENA.groundY - Math.sin(u * Math.PI) * 62;
      dog.dogDir = -1;
      if (u >= 1 && !dog.ambushSlammed) {
        dog.ambushSlammed = true;
        dog.dogY = DOG_ARENA.groundY;
        spawnSnowBurst(dog, dog.dogX, DOG_ARENA.groundY - 4, 20, true, "snow");
        addShockRing(dog, dog.dogX, DOG_ARENA.groundY - 12, 46, "#f26b4a");
        addIcePatch(dog, dog.dogX - 18, 52, 6.8);
        triggerHeroMove(dog, "sweep", 0.52, dog.heroX + 8);
        addSlashArc(dog, dog.heroX + 12, DOG_ARENA.groundY - 22, 1, "sweep", "#fad672");
        helpers.addShake(0.34, 3.8);
        helpers.buzz([30, 26, 36]);
        audio.playLand?.("snow", 1.2);
        audio.playBell?.(0);
      }
      if (dog.heroMove === "sweep") {
        dog.heroMoveT += dt;
        if (dog.heroMoveT >= dog.heroMoveDur) {
          dog.heroMove = "ready";
          dog.heroJumpY = 0;
          dog.heroLean = 0;
        }
      }
      if (dog.ambushT >= 6.1) {
        dog.heroLine = "I'll hold the front line. Tear his plot armor apart from behind.";
      }
      if (dog.ambushT >= 8.0) {
        dog.dogState = "windup";
        dog.stateTimer = 1.1;
        dog.phase = 1;
        dog.tauntCd = 2.6;
        dog.campTimer = 0;
        dog.lastPoppyX = player.x;
        dog.phaseBanner = "FLANK TOGETHER - PROTECT THE PASS";
        dog.phaseBannerTimer = 2.4;
      }
    }
    return;
  }

  // Step Phase II overhead bouncing paper lanterns & auto-reignite braziers on dash/pass!
  if (dog.active && !dog.defeated && dog.dogState !== "ambush" && player) {
    if (dog.phase === 2 && unlitCount > 0) {
      igniteNearbyBrazier(dog, player, audio, helpers, player.dashTimer > 0 ? 36 : 24);
    }
    if (dog.lanternBounceCd <= 0 && player.vy >= -10) {
      for (const ln of ARENA_LANTERNS) {
        if (Math.abs(player.x - ln.x) < 18 && Math.abs(player.y - ln.y) < 14) {
          player.vy = -246;
          player.y = ln.y - 6;
          player.onGround = false;
          player.airJumps = Math.max(1, player.airJumps || 0);
          player.airDashReady = true;
          dog.lanternBounceCd = 0.28;
          addShockRing(dog, ln.x, ln.y, 18, "#fad672");
          audio?.playLanternBounce?.(1);
          break;
        }
      }
    }
    // Phase III generous timed Broom-Ricochet window with split-time slow-mo (Poppy stays 1.0x!).
    if (dog.phase === 3 && dog.heroWindedTimer <= 0 && dog.ricochetWindow <= 0 && dog.ricochetCd <= 0 && dog.dogState !== "flee") {
      dog.ricochetWindow = (dog.resetCount || 0) >= 2 ? 1.55 : 1.25;
      dog.ricochetCd = 4.2;
      dog.ricochetSlowMo = dog.ricochetWindow;
      dog.heroLine = "Throw one at my broom!";
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 54, "BANK OFF BROOM!", "#fad672");
    }
  }

  // Step hold-to-charge snowball packing!
  if (dog.charging) dog.chargeTime = Math.min(1.0, dog.chargeTime + dt * 1.5);

  // Environmental hazard: slippery ice patch glide ONLY when moving (zero idle backwards drift!).
  if (player.onGround) {
    for (const ip of dog.icePatches) {
      if (Math.abs(player.x - ip.x) < ip.w * 0.5 && Math.abs(player.vx) > 20) {
        player.vx += Math.sign(player.vx) * 24 * dt;
        if (Math.random() < 0.2) spawnSnowBurst(dog, player.x, DOG_ARENA.groundY - 1, 1, false, "snow");
      }
    }
  }

  // Step R.'s choreographed martial-arts move animations!
  if (dog.heroMove !== "ready" && dog.heroMove !== "walk_together") {
    dog.heroMoveT += dt;
    const u = Math.min(1, dog.heroMoveT / Math.max(0.05, dog.heroMoveDur));
    const eased = easeOutCubic(u);
    if (dog.heroMove === "thrust") {
      dog.heroX = dog.heroMoveStartX + (dog.heroMoveTargetX - dog.heroMoveStartX) * eased;
      dog.heroLean = Math.sin(u * Math.PI) * 0.22;
      dog.heroJumpY = -Math.sin(u * Math.PI) * 6;
      if (u < 0.78 && Math.random() < 0.78) {
        dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY + dog.heroJumpY, frame: 8, dir: dog.dogX >= dog.heroX ? 1 : -1, life: 0, maxLife: 0.22 });
      }
    } else if (dog.heroMove === "spin") {
      dog.heroJumpY = -Math.sin(u * Math.PI) * 22;
      dog.heroLean = Math.sin(u * Math.PI * 2) * 0.14;
      if (u < 0.9 && Math.random() < 0.55) {
        dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY + dog.heroJumpY, frame: 9, dir: Math.cos(u * Math.PI * 4) >= 0 ? 1 : -1, life: 0, maxLife: 0.2 });
      }
    } else if (dog.heroMove === "vault") {
      dog.heroX = dog.heroMoveStartX + (dog.heroMoveTargetX - dog.heroMoveStartX) * eased;
      dog.heroJumpY = -Math.sin(u * Math.PI) * 52;
      dog.heroLean = Math.cos(u * Math.PI) * 0.16;
      if (u < 0.9 && Math.random() < 0.7) {
        dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY + dog.heroJumpY, frame: 9, dir: dog.dogX >= dog.heroX ? 1 : -1, life: 0, maxLife: 0.22 });
      }
    } else if (dog.heroMove === "sweep") {
      dog.heroLean = Math.sin(u * Math.PI) * 0.16;
      dog.heroJumpY = -Math.sin(u * Math.PI) * 4;
    }
    if (u >= 1) {
      dog.heroMove = "ready";
      dog.heroJumpY = 0;
      dog.heroLean = 0;
    }
  } else {
    dog.heroJumpY = 0;
    dog.heroLean = 0;
  }

  // Step snowdrift regrowth, burial timer & golden frost drift timer!
  for (const dr of dog.drifts) {
    dr.pulse += dt * 3.4;
    if (dr.buriedTimer > 0) dr.buriedTimer = Math.max(0, dr.buriedTimer - dt);
    if (dr.stock <= 0 && dr.regrow > 0) {
      dr.regrow -= dt;
      if (dr.regrow <= 0) {
        dr.stock = dr.maxStock;
        spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 4, 4, false, "snow");
      }
    }
    if (dr.id === "east" && !dr.golden) {
      dr.goldenTimer -= dt;
      if (dr.goldenTimer <= 0) {
        dr.golden = true;
        dr.stock = Math.max(1, dr.stock);
        spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 8, 6, true, "gold");
      }
    }
  }

  // Hold [S] (crouch) on a drift smoothly chains 1-by-1 scoop animations!
  if (player.crouch && player.onGround && dog.scoopCd <= 0) {
    const nearDr = findNearestDrift(dog, player.x, 38);
    if (nearDr && (dog.ammo < DOG_ARENA.maxAmmo || (nearDr.golden && !dog.megaReady))) {
      scoopFromDrift(dog, player, audio);
    }
  }

  // Loose bonus snowballs dropped by interrupts!
  for (let i = dog.looseBalls.length - 1; i >= 0; i--) {
    const lb = dog.looseBalls[i];
    lb.life += dt; lb.vy += 260 * dt; lb.x += lb.vx * dt; lb.y += lb.vy * dt;
    if (lb.y >= DOG_ARENA.groundY - 4) { lb.y = DOG_ARENA.groundY - 4; lb.vy = -lb.vy * 0.25; lb.vx *= 0.65; }
    if (Math.hypot(player.x - lb.x, player.y - 14 - lb.y) < 22 && dog.ammo < DOG_ARENA.maxAmmo) {
      dog.ammo += 1;
      addPopup(dog, lb.x, lb.y - 12, "+1 FREE!", "#c9ebf2");
      audio.playSnowScoop?.(false);
      dog.looseBalls.splice(i, 1);
      continue;
    }
    if (lb.life > 7.5) dog.looseBalls.splice(i, 1);
  }

  // R. guard stamina, injured kneel state & interactive Poppy rally!
  if (dog.heroWindedTimer > 0) {
    dog.heroWindedTimer = Math.max(0, dog.heroWindedTimer - dt);
    dog.heroMoving = false;
    // Poppy must actually step close (within 22px) to rally downed R. - never auto-rally standing still!
    if (Math.abs(player.x - dog.heroX) < 22 && dog.heroWindedTimer < 2.85) {
      dog.heroWindedTimer = 0;
      dog.heroGuard = DOG_ARENA.maxGuard;
      dog.heroLine = "Still breathing. Make him regret touching my broom.";
      addShockRing(dog, dog.heroX, DOG_ARENA.groundY - 20, 28, "#fad672");
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 40, "RALLIED!", "#fad672");
      audio.playTaskUnlock?.();
      helpers.buzz([14, 18]);
    } else if (dog.heroWindedTimer <= 0) {
      dog.heroGuard = DOG_ARENA.maxGuard;
      dog.heroLine = "Okay, back up. I got him.";
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 40, "GUARD UP!", "#fad672");
    }
  } else if (dog.heroGuard < DOG_ARENA.maxGuard) {
    const regenTarget = (dog.resetCount || 0) >= 2 ? 3.8 : 4.6;
    dog.heroGuardRegen += dt;
    if (dog.heroGuardRegen >= regenTarget) { dog.heroGuardRegen = 0; dog.heroGuard += 1; }
  }

  // Smooth patrol positioning when not mid-move!
  dog.patrolClock += dt;
  const towardDog = dog.dogX >= player.x ? 1 : -1;
  if (dog.heroWindedTimer <= 0 && dog.heroMove === "ready" && dog.tauntTimer <= 0) {
    const patrolShift = Math.sin(dog.patrolClock * 4.4) * 5;
    const guardTargetX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, player.x + towardDog * 38 + patrolShift));
    dog.heroPrevX = dog.heroX;
    dog.heroX += (guardTargetX - dog.heroX) * Math.min(1, dt * 8.5);
    dog.heroVx = dt > 0 ? Math.abs(dog.heroX - dog.heroPrevX) / dt : 0;
    dog.heroMoving = dog.heroVx > 10;
    if (dog.heroMoving) dog.heroWalkPhase = (dog.heroWalkPhase || 0) + dt * Math.max(2.6, Math.min(9.5, dog.heroVx * 0.09));
    if (dog.heroVx > 85) {
      dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY, frame: 0, dir: towardDog, life: 0, maxLife: 0.16 });
    }
  } else {
    dog.heroVx = 0;
  }

  const behindR = Math.abs(player.x - dog.heroX) <= 68 && (dog.dogX - dog.heroX) * (dog.heroX - player.x) >= -12;
  dog.teamworkLink = dog.heroWindedTimer <= 0 && behindR;

  // Step frost shockwaves (scaled by bossDt so slow-mo makes hopping waves crisp & cinematic!).
  for (let i = dog.frostWaves.length - 1; i >= 0; i--) {
    const fw = dog.frostWaves[i];
    fw.x += fw.vx * bossDt;
    fw.life += bossDt;
    if (dog.heroMove === "spin" && Math.abs(fw.x - dog.heroX) < 34) {
      spawnSnowBurst(dog, fw.x, DOG_ARENA.groundY - 12, 8, true, "snow");
      addPopup(dog, fw.x, DOG_ARENA.groundY - 26, "PARRIED!", "#fad672");
      audio.playBroomBlock?.();
      dog.frostWaves.splice(i, 1);
      continue;
    }
    if (Math.abs(fw.x - player.x) < 16 && player.y > DOG_ARENA.groundY - 18) {
      if (player.umbrellaOpen || player.dashTimer > 0) {
        addPopup(dog, player.x, player.y - 36, "DEFLECT!", "#c9ebf2");
        spawnSnowBurst(dog, fw.x, DOG_ARENA.groundY - 12, 6, true, "snow");
        audio.playUmbrellaOpen?.();
      } else {
        applyBarkusNonKoHit(dog, player, fw.x, fw.vx >= 0 ? 1 : -1, "BRR!", helpers);
      }
      dog.frostWaves.splice(i, 1);
      continue;
    }
    if (fw.life > 3.2 || fw.x < DOG_ARENA.x0 - 20 || fw.x > DOG_ARENA.x1 + 20) dog.frostWaves.splice(i, 1);
  }

  // Step thrown snowballs (non-ricocheted balls ride bossDt slow-mo; golden bank-shots blaze at 1.0x!).
  for (let i = dog.snowballs.length - 1; i >= 0; i--) {
    const sb = dog.snowballs[i];
    if (!Number.isFinite(sb.x) || !Number.isFinite(sb.y) || !Number.isFinite(sb.vx) || !Number.isFinite(sb.vy)) {
      dog.snowballs.splice(i, 1);
      continue;
    }
    const sbDt = sb.ricocheted ? dt : bossDt;
    sb.trail.push({ x: sb.x, y: sb.y });
    if (sb.trail.length > (sb.mega ? 8 : 5)) sb.trail.shift();
    sb.vy += (sb.mega ? 115 : sb.charged ? 140 : 172) * sbDt;
    sb.x += sb.vx * sbDt;
    sb.y += sb.vy * sbDt;

    // Phase III Broom-Ricochet Bank-Shot! Deflecting any snowball off R.'s braced broom doubles speed & pierces armor!
    if (!sb.ricocheted && dog.ricochetWindow > 0 && dog.heroWindedTimer <= 0 && Math.hypot(sb.x - dog.heroX, sb.y - (DOG_ARENA.groundY - 22)) < 26) {
      sb.ricocheted = true;
      sb.mega = sb.mega || sb.charged;
      sb.charged = true;
      sb.damage = sb.mega ? 3 : 2;
      const toDog = dog.dogX >= dog.heroX ? 1 : -1;
      sb.vx = toDog * 420;
      sb.vy = -26;
      dog.ricochetWindow = 0;
      dog.ricochetSlowMo = 0.35;
      dog.parryFlashTimer = 0.12;
      triggerHeroMove(dog, "sweep", 0.36, dog.heroX);
      addSlashArc(dog, dog.heroX + toDog * 16, DOG_ARENA.groundY - 22, toDog, "sweep", "#fad672");
      addShockRing(dog, dog.heroX + toDog * 12, DOG_ARENA.groundY - 22, 34, "#fad672");
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 58, "HOME RUN!", "#fad672");
      helpers.hitstop?.(0.06);
      helpers.addShake?.(0.22, 3.0);
      audio.playBroomBlock?.();
      dog.heroLine = "Ha, that got him.";
    }

    if (Math.hypot(sb.x - dog.dogX, sb.y - (dog.dogY - 26)) < (sb.mega ? 42 : 34)) {
      dog.snowballs.splice(i, 1);
      const wasMidAir = dog.dogState === "leap";
      const wasWindup = dog.dogState === "windup" || dog.dogState === "leap_windup" || dog.dogState === "howl_windup";
      const wasExposed = dog.exposedWindow > 0;
      const hitFromFront = (sb.vx > 0 && dog.dogDir < 0) || (sb.vx < 0 && dog.dogDir > 0);
      const isFlank = !hitFromFront;

      // Thick winter coat blocks blind front-on shots; in Phase II/III, even windup uncharged hits bounce off!
      const armoredBlock = hitFromFront && !sb.mega && !sb.ricocheted && !wasMidAir && !wasExposed && dog.dogState !== "stunned"
        && (!wasWindup || (dog.phase >= 2 && !sb.charged));
      if (armoredBlock) {
        addPopup(dog, dog.dogX, dog.dogY - 62, dog.phase >= 2 ? "ARMOR! FLANK!" : "BLOCKED!", "#a8c7ff");
        spawnSnowBurst(dog, sb.x, sb.y, 7, false, "snow");
        audio.playLocked?.();
        dog.heroLine = "Front's too furry, hit his back!";
        continue;
      }

      // Heroic Save Payoff: hitting Barkus while R. is winded triggers an instant R. Rally Slash + Mega Ball!
      let savedHeroBonus = 0;
      if (dog.heroWindedTimer > 0) {
        savedHeroBonus = 2;
        dog.heroWindedTimer = 0;
        dog.heroGuard = DOG_ARENA.maxGuard;
        dog.megaReady = true;
        triggerHeroMove(dog, "spin", 0.56);
        addSlashArc(dog, dog.heroX, DOG_ARENA.groundY - 24, dog.dogX >= dog.heroX ? 1 : -1, "spin", "#fad672");
        addPopup(dog, dog.heroX, DOG_ARENA.groundY - 60, "SAVED R.! +2!", "#f8bcc8");
        dog.heroLine = "Okay, huge save. Here, throw the gold one.";
        helpers.onZoom?.(0.07, 0.52, dog.heroX, DOG_ARENA.groundY - 24);
      }

      const isCrit = sb.mega || sb.ricocheted || wasMidAir || wasExposed || (isFlank && sb.charged) || savedHeroBonus > 0;
      const dmg = (sb.mega ? 3 : sb.ricocheted ? 2 : (wasMidAir || wasExposed || isFlank) ? 2 : 1) + savedHeroBonus;

      dog.bravery = Math.max(0, dog.bravery - dmg);
      dog.exposedWindow = 0;
      dog.doubleChargeLeft = 0;
      dog.dogY = DOG_ARENA.groundY;
      dog.dogState = dog.bravery <= 0 ? "flee" : "stunned";
      dog.stateTimer = dog.bravery <= 0 ? 2.4 : isCrit ? 1.05 : 0.72;
      dog.dogX = Math.min(DOG_ARENA.x1 - 24, Math.max(DOG_ARENA.x0 + 24, dog.dogX + (sb.vx >= 0 ? (isCrit ? 34 : 20) : (isCrit ? -34 : -20))));

      helpers.addShake(isCrit ? 0.25 : 0.14, isCrit ? 3.4 : 1.8);
      helpers.hitstop?.(isCrit ? 0.08 : 0.04);
      helpers.buzz(isCrit ? [22, 18, 28] : 14);
      audio.playSnowHit?.(isCrit);
      addShockRing(dog, dog.dogX, dog.dogY - 24, isCrit ? 36 : 20, sb.mega ? "#fad672" : "#c9ebf2");
      spawnSnowBurst(dog, dog.dogX, dog.dogY - 26, isCrit ? 16 : 10, isCrit, sb.mega ? "gold" : "snow");

      if (sb.mega) {
        dog.parryFlashTimer = 0.11;
        addPopup(dog, dog.dogX, dog.dogY - 64, "-3 MEGA!", "#fad672");
        helpers.onZoom?.(0.075, 0.56, dog.dogX, dog.dogY - 26);
        helpers.hitstop?.(0.065);
        if (dog.heroGuard < DOG_ARENA.maxGuard) dog.heroGuard += 1;
      } else if (wasMidAir) {
        addPopup(dog, dog.dogX, dog.dogY - 64, "-2 AIR!", "#fad672");
      } else if (wasExposed) {
        addPopup(dog, dog.dogX, dog.dogY - 62, "-2 COUNTER!", "#fad672");
      } else if (isFlank) {
        addPopup(dog, dog.dogX, dog.dogY - 62, "-2 FLANK!", "#fad672");
      } else if (wasWindup) {
        addPopup(dog, dog.dogX, dog.dogY - 60, "INTERRUPT!", "#c9ebf2");
        if (dog.heroGuard < DOG_ARENA.maxGuard) dog.heroGuard += 1;
        if (dog.looseBalls.length < 3) {
          dog.looseBalls.push({ x: dog.dogX, y: DOG_ARENA.groundY - 20, vx: (player.x < dog.dogX ? -1 : 1) * 78, vy: -115, life: 0 });
        }
      } else {
        addPopup(dog, dog.dogX, dog.dogY - 56, "-1", "#fff4e2");
      }

      // Dramatic Phase II Blizzard Dusk (with extinguishing braziers!) & Phase III Bank-Shot Final Stand!
      if (dog.bravery > 0 && dog.bravery <= 9 && !dog.phase2Triggered) {
        dog.phase2Triggered = true;
        dog.phase = 2;
        dog.phaseFlash = 0.65;
        dog.phaseBanner = "LIGHT THE LAMPS!";
        dog.phaseBannerTimer = 2.4;
        dog.dogState = "roar";
        dog.stateTimer = 0.95;
        if (Array.isArray(dog.braziers)) {
          for (const bz of dog.braziers) bz.lit = false;
        }
        triggerHeroMove(dog, "spin", 0.65);
        addSlashArc(dog, dog.heroX, DOG_ARENA.groundY - 24, 1, "spin", "#fad672");
        addShockRing(dog, dog.heroX, DOG_ARENA.groundY - 22, 42, "#fad672");
        dog.heroLine = "Great, he knocked the lamps out. Run past them to relight.";
        audio.playHowlWarning?.();
      } else if (dog.bravery > 0 && dog.bravery <= 4 && !dog.phase3Triggered) {
        dog.phase3Triggered = true;
        dog.phase = 3;
        dog.phaseFlash = 0.85;
        dog.phaseBanner = "HIT R.'S BROOM!";
        dog.phaseBannerTimer = 2.4;
        if (Array.isArray(dog.braziers)) {
          for (const bz of dog.braziers) bz.lit = true;
        }
        dog.ricochetWindow = 1.45;
        dog.ricochetCd = 4.2;
        dog.ricochetSlowMo = 1.45;
        const target = Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 54, dog.dogX - 42));
        triggerHeroMove(dog, "thrust", 0.44, target);
        addSlashArc(dog, target + 16, DOG_ARENA.groundY - 24, 1, "thrust", "#fad672");
        addShockRing(dog, dog.dogX, DOG_ARENA.groundY - 24, 48, "#fad672");
        dog.exposedWindow = 1.85;
        dog.stateTimer = 1.85;
        dog.heroLine = "Off my broom, finish it.";
        helpers.onZoom?.(0.08, 0.72, dog.heroX + 18, DOG_ARENA.groundY - 22);
        helpers.hitstop?.(0.09);
        audio.playBroomBlock?.();
      } else if (dog.bravery <= 0) {
        dog.defeated = true;
        dog.fleeTimer = 2.4;
        dog.injuryState = "waiting";
        dog.injuryTimer = 0;
        triggerHeroMove(dog, "sweep", 0.48, dog.heroX + 12);
        addSlashArc(dog, dog.heroX + 14, DOG_ARENA.groundY - 22, 1, "sweep", "#fad672");
        dog.heroLine = "He bolted. Ugh, caught my hand on the stone.";
        helpers.showWhisper("R. scraped his hand - walk over to patch it up.", 4.6);
        helpers.onZoom?.(0.08, 0.85, dog.heroX, DOG_ARENA.groundY - 24);
        audio.playVictorySwell?.();
      } else if (wasMidAir || sb.mega || isFlank) {
        dog.heroLine = "Clean hit, he felt that one.";
      } else {
        dog.heroLineIdx = (dog.heroLineIdx + 1) % HERO_GUARD_LINES.length;
        dog.heroLine = HERO_GUARD_LINES[dog.heroLineIdx];
      }
      continue;
    }
    if (sb.y > DOG_ARENA.groundY + 12 || sb.x < DOG_ARENA.x0 - 40 || sb.x > DOG_ARENA.x1 + 40) dog.snowballs.splice(i, 1);
  }

  // Anti-camp tracker: standing on one drift triggers a targeted slam that BURIES the drift so E-spam fails!
  if (Math.abs(player.x - (dog.lastPoppyX || player.x)) > 30) {
    dog.lastPoppyX = player.x;
    dog.campTimer = 0;
  } else {
    dog.campTimer = (dog.campTimer || 0) + dt;
    if (dog.campTimer >= 1.55 && dog.dogState !== "leap" && dog.dogState !== "flee" && dog.dogState !== "roar" && dog.dogState !== "ambush") {
      dog.campTimer = 0;
      const campDrift = findNearestDrift(dog, player.x, 48);
      if (campDrift) {
        campDrift.buriedTimer = 4.8;
        campDrift.stock = 0;
        spawnSnowBurst(dog, campDrift.x, DOG_ARENA.groundY - 6, 12, true, "snow");
      }
      dog.dogState = "leap_windup";
      dog.stateTimer = 0.50;
      addPopup(dog, player.x, player.y - 46, "DRIFT BURIED! MOVE!", "#f26b4a");
      dog.heroLine = "He's jumping right on that pile, move!";
      audio.playHowlWarning?.();
    }
  }

  // Real 2-person Bait & Flank window: R. waves opposite Poppy drawing Barkus's gaze so she flanks behind him!
  if (dog.heroWindedTimer <= 0) {
    if (dog.tauntTimer > 0) {
      dog.tauntTimer = Math.max(0, dog.tauntTimer - dt);
    } else {
      dog.tauntCd = (dog.tauntCd ?? 3.4) - dt;
      if (dog.tauntCd <= 0 && dog.dogState !== "leap" && dog.dogState !== "flee") {
        dog.tauntTimer = 3.2;
        dog.tauntCd = 5.4;
        const flankSide = player.x >= dog.dogX ? -1 : 1;
        const baitX = Math.max(DOG_ARENA.x0 + 34, Math.min(DOG_ARENA.x1 - 34, dog.dogX + flankSide * 58));
        triggerHeroMove(dog, "thrust", 0.42, baitX);
        addSlashArc(dog, baitX, DOG_ARENA.groundY - 22, -flankSide, "sweep", "#fad672");
        addPopup(dog, baitX, DOG_ARENA.groundY - 52, "EYES ON ME!", "#fad672");
        dog.heroLine = "Hey! Over here! Go behind him!";
        audio.playBroomBlock?.();
      }
    }
  } else {
    dog.tauntTimer = 0;
  }

  dog.stateTimer -= bossDt;
  // Lock facing during committed animations so Barkus never 180-snaps mid-stun or mid-charge!
  const canTurn = dog.dogState !== "stunned" && dog.dogState !== "charge" && dog.dogState !== "leap" && dog.dogState !== "howl" && dog.dogState !== "roar";
  if (canTurn) {
    const targetX = (dog.heroWindedTimer > 0 || dog.tauntTimer > 0) ? dog.heroX : player.x;
    dog.dogDir = dog.dogX >= targetX ? -1 : 1;
  }

  if (dog.dogState === "roar") {
    if (dog.stateTimer <= 0) chooseNextAttack(dog);
  } else if (dog.dogState === "feint") {
    const dur = dog.phase === 3 ? 0.36 : 0.44;
    const u = Math.min(1, (dur - Math.max(0, dog.stateTimer)) / dur);
    dog.dogX = dog.feintStartX + (dog.feintTargetX - dog.feintStartX) * easeOutCubic(u);
    dog.dogY = DOG_ARENA.groundY - Math.sin(u * Math.PI) * 14;
    if (dog.stateTimer <= 0) {
      dog.dogY = DOG_ARENA.groundY;
      dog.dogState = "windup";
      dog.stateTimer = dog.phase === 3 ? 0.54 : 0.66;
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 58, "FAKE OUT!", "#f26b4a");
    }
  } else if (dog.dogState === "windup") {
    dog.kickTimer -= bossDt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.2;
      dog.puffs.push({ x: dog.dogX - dog.dogDir * 16, y: DOG_ARENA.groundY - 2, vx: -dog.dogDir * (22 + Math.random() * 14), vy: -18 - Math.random() * 16, t: 0, maxLife: 0.34, kind: "snow" });
    }
    if (dog.stateTimer <= 0) {
      dog.dogState = "charge";
      dog.stateTimer = 1.65;
    }
  } else if (dog.dogState === "charge") {
    dog.runPhase += bossDt * (dog.phase >= 2 ? 16.5 : 14.0);
    dog.dogX += dog.dogDir * (dog.phase === 3 ? 162 : dog.phase === 2 ? 144 : 126) * bossDt;
    dog.kickTimer -= bossDt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.08;
      dog.puffs.push({ x: dog.dogX - dog.dogDir * 16, y: DOG_ARENA.groundY - 3, vx: -dog.dogDir * (34 + Math.random() * 24), vy: -20 - Math.random() * 22, t: 0, maxLife: 0.38, kind: "snow" });
    }
    if (dog.heroWindedTimer <= 0 && Math.abs(dog.dogX - dog.heroX) < 38) {
      const parryKind = dog.attackCount % 2 === 0 ? "thrust" : "sweep";
      const pushDir = dog.dogDir < 0 ? 1 : -1;
      triggerHeroMove(dog, parryKind, 0.38, dog.heroX + pushDir * (parryKind === "thrust" ? 18 : 6));
      addSlashArc(dog, dog.heroX + pushDir * 18, DOG_ARENA.groundY - 22, pushDir, parryKind, "#fad672");
      dog.heroStumble = 0.85;
      dog.blockSparkTimer = 0.38;
      dog.blockSparkX = dog.heroX + pushDir * 18;
      dog.heroGuard = Math.max(0, dog.heroGuard - 1);
      dog.heroGuardRegen = 0;
      dog.dogState = "stunned";
      dog.stateTimer = 1.45;
      dog.exposedWindow = 1.45;
      dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX + pushDir * 64));
      addIcePatch(dog, dog.blockSparkX, 52, 6.8);
      helpers.addShake(0.24, 3.0);
      helpers.hitstop?.(0.065);
      helpers.onZoom?.(0.065, 0.45, dog.blockSparkX, DOG_ARENA.groundY - 24);
      helpers.buzz(22);
      audio.playBroomBlock?.();
      addShockRing(dog, dog.blockSparkX, DOG_ARENA.groundY - 22, 30, "#fad672");
      spawnSnowBurst(dog, dog.blockSparkX, DOG_ARENA.groundY - 22, 12, true, "snow");
      addPopup(dog, dog.blockSparkX, DOG_ARENA.groundY - 50, parryKind === "thrust" ? "PARRY! 2X!" : "SWEEP! 2X!", "#fad672");
      if (dog.heroGuard <= 0) {
        dog.heroWindedTimer = 3.6;
        // Knock R. back away from Barkus onto one knee so Poppy must run close to rally him!
        dog.heroX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, dog.heroX - pushDir * 14));
        dog.heroLine = "Uh, can't hold him long, hit him!";
        addPopup(dog, dog.heroX, DOG_ARENA.groundY - 42, "SAVE R.!", "#f26b4a");
      } else {
        dog.heroLine = "Got him, throw now!";
      }
    } else if (dog.heroWindedTimer > 0 && Math.abs(dog.dogX - dog.heroX) < 30) {
      // Barkus catches winded R. - dramatic shove back + ice slam!
      const pushDir = dog.dogDir;
      dog.heroX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX + pushDir * 24));
      dog.heroStumble = 1.0;
      dog.dogState = "stunned";
      dog.stateTimer = 0.9;
      dog.dogX -= pushDir * 44;
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 54, "OUCH!", "#f26b4a");
      helpers.addShake(0.26, 3.2);
      helpers.buzz([24, 18]);
      dog.heroLine = "Ow, I'm fine, keep throwing!";
    } else if (Math.abs(dog.dogX - player.x) < 22 && player.y > DOG_ARENA.groundY - 34) {
      applyBarkusNonKoHit(dog, player, dog.dogX, dog.dogDir, "WHOA!", helpers);
      dog.dogState = "stunned";
      dog.stateTimer = 0.85;
      dog.dogX += -dog.dogDir * 52;
      dog.heroLine = "Whoa, stay back a sec!";
    }
    if (dog.stateTimer <= 0) {
      if (dog.doubleChargeLeft > 0) {
        dog.doubleChargeLeft -= 1;
        dog.dogState = "windup";
        dog.stateTimer = 0.56;
        addPopup(dog, dog.dogX, DOG_ARENA.groundY - 62, "2ND LUNGE!", "#f26b4a");
      } else {
        chooseNextAttack(dog);
      }
    }
  } else if (dog.dogState === "leap_windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "leap";
      dog.leapStartX = dog.dogX;
      dog.leapTargetX = Math.max(DOG_ARENA.x0 + 34, Math.min(DOG_ARENA.x1 - 34, player.x + (player.x > dog.dogX ? -12 : 12)));
      dog.leapDuration = dog.phase === 3 ? 0.62 : 0.68;
      dog.leapElapsed = 0;
      spawnSnowBurst(dog, dog.dogX, DOG_ARENA.groundY - 4, 8, false, "snow");
      audio.playDash?.();
      if (dog.heroWindedTimer <= 0) {
        const meetX = (dog.leapStartX + dog.leapTargetX) * 0.5;
        triggerHeroMove(dog, "vault", 0.56, meetX);
      }
    }
  } else if (dog.dogState === "leap") {
    dog.leapElapsed += bossDt;
    const u = Math.min(1, dog.leapElapsed / dog.leapDuration);
    dog.dogX = dog.leapStartX + (dog.leapTargetX - dog.leapStartX) * u;
    dog.dogY = DOG_ARENA.groundY - Math.sin(u * Math.PI) * 68;
    if (dog.heroMove === "vault" && Math.abs(u - 0.5) < 0.08 && !dog.howlSent) {
      dog.howlSent = true;
      addSlashArc(dog, dog.heroX, DOG_ARENA.groundY + dog.heroJumpY - 22, dog.dogDir < 0 ? 1 : -1, "sweep", "#fad672");
      addShockRing(dog, dog.dogX, dog.dogY - 24, 28, "#fad672");
      addPopup(dog, dog.heroX, DOG_ARENA.groundY + dog.heroJumpY - 44, "INTERCEPT!", "#fad672");
      audio.playBroomBlock?.();
    }
    if (u >= 1) {
      dog.howlSent = false;
      dog.dogY = DOG_ARENA.groundY;
      spawnSnowBurst(dog, dog.dogX, DOG_ARENA.groundY - 4, 14, true, "snow");
      addIcePatch(dog, dog.dogX, 58, 7.6);
      // Heavy pounce slam briefly buries any nearby snowdrift!
      for (const dr of dog.drifts) {
        if (Math.abs(dr.x - dog.dogX) < 38) {
          dr.buriedTimer = 3.8;
          addPopup(dog, dr.x, DOG_ARENA.groundY - 26, "BURIED!", "#a8c7ff");
        }
      }
      helpers.addShake(0.24, 3.0);
      audio.playLand?.("snow", 1);
      if (Math.abs(dog.dogX - player.x) < 30 && player.y > DOG_ARENA.groundY - 34) {
        applyBarkusNonKoHit(dog, player, dog.dogX, player.x >= dog.dogX ? 1 : -1, "TUMBLED!", helpers);
      }
      dog.dogState = "stunned";
      dog.stateTimer = 1.15;
      dog.exposedWindow = 1.15;
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 62, "OPEN! 2X", "#fad672");
    }
  } else if (dog.dogState === "howl_windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "howl";
      dog.stateTimer = 0.85;
      audio.playHowlWarning?.();
      dog.frostWaves.push({ x: dog.dogX + dog.dogDir * 24, vx: dog.dogDir * (dog.phase === 3 ? 172 : 150), life: 0 });
      dog.frostWaves.push({ x: dog.dogX + dog.dogDir * 72, vx: dog.dogDir * (dog.phase === 3 ? 196 : 172), life: 0 });
      if (dog.heroWindedTimer <= 0) {
        triggerHeroMove(dog, "spin", 0.62);
        addSlashArc(dog, dog.heroX, DOG_ARENA.groundY - 24, 1, "spin", "#c9ebf2");
      }
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 64, "JUMP OVER!", "#a8c7ff");
    }
  } else if (dog.dogState === "howl") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "stunned";
      dog.stateTimer = 0.88;
      dog.exposedWindow = 0.88;
    }
  } else if (dog.dogState === "stunned") {
    if (dog.stateTimer <= 0) {
      if (dog.doubleChargeLeft > 0) {
        dog.doubleChargeLeft -= 1;
        dog.dogState = "windup";
        dog.stateTimer = 0.56;
        addPopup(dog, dog.dogX, DOG_ARENA.groundY - 62, "2ND LUNGE!", "#f26b4a");
      } else {
        chooseNextAttack(dog);
      }
    }
  }

  dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.dogX));
}

function drawPixelStar(ctx, cx, cy, col) {
  ctx.fillStyle = col;
  ctx.fillRect(cx, cy - 2, 1, 5);
  ctx.fillRect(cx - 2, cy, 5, 1);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(cx, cy, 1, 1);
}

function drawPixelBadge(ctx, sx, sy, text, textCol, drawPixelText) {
  if (!drawPixelText) return;
  const w = text.length * 4 + 8;
  const x = Math.round(sx - w * 0.5);
  const y = Math.round(sy - 9);
  ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
  ctx.fillRect(x, y, w, 9);
  ctx.strokeStyle = textCol;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 8);
  drawPixelText(ctx, x + 4, y + 2, text, textCol, "#1b1224");
}

function drawOutlinedSnowball(ctx, sx, sy, sz, golden = false) {
  const half = Math.floor(sz / 2);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(sx - half + 1, sy - half, sz - 2, sz);
  ctx.fillRect(sx - half, sy - half + 1, sz, sz - 2);
  ctx.fillStyle = golden ? "#e59638" : "#c9ebf2";
  ctx.fillRect(sx - half + 1, sy - half + 1, sz - 2, sz - 2);
  ctx.fillStyle = golden ? "#fad672" : "#fff4e2";
  ctx.fillRect(sx - half + 1, sy - half + 1, sz - 3, sz - 3);
  if (golden) { ctx.fillStyle = "#ffffff"; ctx.fillRect(sx - 1, sy - 1, 2, 2); }
}

function drawSnowDrift(ctx, dr, camX, time, groundY) {
  const sx = Math.round(dr.x - camX);
  if (sx < -32 || sx > 720) return;
  const buried = dr.buriedTimer > 0;
  const fullRatio = dr.golden ? 1 : dr.stock / dr.maxStock;
  const moundH = buried ? 6 : (dr.stock <= 0 && !dr.golden ? 4 : Math.round(7 + fullRatio * 5));
  const moundW = dr.golden ? 30 : 26;
  const halfW = Math.floor(moundW / 2);

  if (dr.golden && !buried) {
    const a = 0.26 + 0.1 * Math.sin(dr.pulse);
    const glow = ctx.createRadialGradient(sx, groundY - moundH * 0.5, 2, sx, groundY - moundH * 0.5, 24);
    glow.addColorStop(0, `rgba(250, 214, 114, ${a.toFixed(2)})`);
    glow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, groundY - moundH * 0.5, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#1b1224";
  ctx.fillRect(sx - halfW, groundY - 5, moundW, 5);
  ctx.fillRect(sx - halfW + 3, groundY - moundH + 1, moundW - 6, moundH - 1);
  ctx.fillRect(sx - halfW + 7, groundY - moundH - 1, moundW - 14, 3);
  ctx.fillStyle = buried ? "#70809c" : dr.golden ? "#f8e7b4" : "#c9ebf2";
  ctx.fillRect(sx - halfW + 1, groundY - 4, moundW - 2, 4);
  ctx.fillRect(sx - halfW + 4, groundY - moundH + 2, moundW - 8, moundH - 2);
  ctx.fillStyle = buried ? "#a8c7ff" : dr.golden ? "#fff9e0" : "#fff4e2";
  ctx.fillRect(sx - halfW + 5, groundY - moundH + 2, moundW - 12, Math.max(2, moundH - 5));
  ctx.fillRect(sx - halfW + 8, groundY - moundH, moundW - 16, 2);

  if (!buried && dr.golden) {
    drawPixelStar(ctx, sx, Math.round(groundY - moundH - 7 + Math.sin(time * 4.5) * 2), "#fad672");
  } else if (!buried && dr.stock > 0) {
    for (let i = 0; i < dr.stock; i++) {
      const px = sx - (dr.stock - 1) * 3 + i * 6;
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(px - 1, groundY - 4, 3, 2);
    }
  }
}

function drawGuardianBroom(ctx, dog, time) {
  const winded = dog.heroWindedTimer > 0;
  const move = dog.heroMove || "ready";
  const u = Math.min(1, dog.heroMoveT / Math.max(0.05, dog.heroMoveDur));

  let tx = 8;
  let ty = -20;
  let ang = -0.34 + Math.sin(time * 3.8) * 0.08;
  if (move === "ready" || move === "walk_together") {
    // Carry resting neatly over shoulder BEHIND R.'s silhouette (never streaking across his face!).
    tx = -6;
    ty = -19;
    ang = 0.42 + Math.sin(time * 2.8) * 0.04;
  }

  if (winded) {
    tx = 12; ty = -10; ang = -1.38;
  } else if (move === "sweep") {
    const sweepEased = easeOutCubic(u);
    ang = -2.0 + sweepEased * 3.35;
    tx = 10 + Math.sin(u * Math.PI) * 5;
    ty = -21;
  } else if (move === "spin") {
    ang = u * Math.PI * 4.2;
    tx = 4;
    ty = -23;
  } else if (move === "thrust") {
    const ext = Math.sin(u * Math.PI);
    tx = 8 + ext * 11;
    ty = -20;
    ang = -1.48;
  } else if (move === "vault") {
    ang = -1.2 + u * Math.PI * 2.5;
    tx = 7;
    ty = -24;
  }

  ctx.save();
  ctx.translate(Math.round(tx), Math.round(ty));
  ctx.rotate(ang);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -18, 5, 33);
  ctx.fillStyle = "#5c342e";
  ctx.fillRect(-1, -17, 3, 31);
  ctx.fillStyle = "#965840";
  ctx.fillRect(-1, -17, 1, 31);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-1, -6, 3, 2);
  ctx.fillRect(-1, 5, 3, 2);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-6, 13, 13, 11);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-5, 13, 11, 2);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(-5, 15, 11, 8);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-4, 15, 3, 7);
  ctx.fillRect(0, 15, 2, 8);
  ctx.fillRect(3, 15, 2, 7);
  ctx.fillStyle = "#4f2e2b";
  ctx.fillRect(-2, 19, 1, 4);
  ctx.fillRect(2, 19, 1, 4);
  ctx.restore();
}

function drawSlashArcs(ctx, slashArcs, camX) {
  for (const sa of slashArcs) {
    const u = Math.min(1, sa.life / sa.maxLife);
    const alpha = Math.max(0, 1 - u * u);
    const cx = Math.round(sa.x - camX);
    const cy = Math.round(sa.y);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sa.facing, 1);
    ctx.globalAlpha = alpha * 0.92;
    if (sa.kind === "spin") {
      ctx.strokeStyle = sa.color;
      ctx.lineWidth = 3 * (1 - u * 0.55);
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 + u * 10, 10 + u * 5, 0, u * 5, u * 5 + Math.PI * 1.45);
      ctx.stroke();
      ctx.strokeStyle = "#fff4e2";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21 + u * 8, 8 + u * 4, 0, -u * 6, -u * 6 + Math.PI * 1.2);
      ctx.stroke();
    } else if (sa.kind === "thrust") {
      const len = 18 + Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * 32;
      ctx.strokeStyle = sa.color;
      ctx.lineWidth = Math.max(1, 5 * (1 - u));
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
      ctx.strokeStyle = "#fff4e2";
      ctx.lineWidth = 2 * (1 - u);
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(len + 6, 0);
      ctx.stroke();
    } else if (sa.kind === "throw") {
      ctx.strokeStyle = sa.color;
      ctx.lineWidth = Math.max(1, 2.8 * (1 - u));
      ctx.beginPath();
      ctx.arc(0, 2, 11 + u * 6, -Math.PI * 0.72, Math.PI * 0.08);
      ctx.stroke();
    } else {
      ctx.strokeStyle = sa.color;
      ctx.lineWidth = Math.max(1, 5.5 * (1 - u));
      ctx.beginPath();
      ctx.arc(0, 0, 20 + u * 8, -Math.PI * 0.62, Math.PI * 0.42);
      ctx.stroke();
      ctx.strokeStyle = "#fff4e2";
      ctx.lineWidth = Math.max(1, 2.2 * (1 - u));
      ctx.beginPath();
      ctx.arc(0, 0, 22 + u * 8, -Math.PI * 0.52, Math.PI * 0.34);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawRestLanternAndBroom(ctx, restX, groundY, camX, time) {
  const rx = Math.round(restX - camX);
  const glow = ctx.createRadialGradient(rx - 16, groundY - 8, 2, rx - 16, groundY - 8, 36);
  glow.addColorStop(0, `rgba(250, 214, 114, ${(0.36 + 0.08 * Math.sin(time * 5.2)).toFixed(2)})`);
  glow.addColorStop(1, "rgba(250, 214, 114, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(rx - 52, groundY - 46, 76, 62);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(rx - 20, groundY - 11, 8, 11);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(rx - 19, groundY - 10, 6, 2);
  ctx.fillRect(rx - 19, groundY - 2, 6, 2);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(rx - 19, groundY - 8, 6, 6);
  ctx.fillStyle = "#fff9e0";
  ctx.fillRect(rx - 17, groundY - 7, 2, 4);

  ctx.save();
  ctx.translate(rx + 14, groundY - 12);
  ctx.rotate(0.24);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -18, 4, 30);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(-1, -17, 2, 28);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-4, 7, 8, 2);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(-4, 9, 8, 5);
  ctx.restore();
}

export function drawDogBoss(ctx, dog, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText = null, hideHero = false) {
  if (!dog) return;
  const actSheet = imgs.companionAction || imgs.companion;
  const useAct = Boolean(imgs.companionAction);

  // Dynamic arena blizzard streaks (intensifies across Phases I -> II -> III!).
  if (dog.active && !dog.defeated && dog.dogState !== "ambush") {
    ctx.fillStyle = dog.phase === 3 ? "rgba(255, 240, 210, 0.72)" : "rgba(220, 238, 255, 0.56)";
    for (const fl of dog.flakes) {
      const fx = Math.round(fl.x - camX);
      if (fx < -8 || fx > virtualW + 8) continue;
      ctx.fillRect(fx, Math.round(fl.y), dog.phase >= 2 ? fl.sz + 2 : fl.sz, 1);
    }
  }
  if (dog.phaseFlash > 0.02) {
    ctx.fillStyle = dog.phase === 3
      ? `rgba(250, 214, 114, ${(dog.phaseFlash * 0.24).toFixed(2)})`
      : `rgba(216, 62, 59, ${(dog.phaseFlash * 0.22).toFixed(2)})`;
    ctx.fillRect(0, 0, virtualW, 270);
  }

  // Slippery ice patches left by Barkus's heavy lunge/pounce slams!
  for (const ip of dog.icePatches) {
    const fade = Math.max(0, 1 - Math.max(0, ip.life - (ip.maxLife - 1.2)) / 1.2);
    const ix = Math.round(ip.x - ip.w * 0.5 - camX);
    ctx.globalAlpha = fade * 0.85;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ix, DOG_ARENA.groundY - 2, ip.w, 3);
    ctx.fillStyle = "#7fb2d9";
    ctx.fillRect(ix + 1, DOG_ARENA.groundY - 2, ip.w - 2, 2);
    ctx.fillStyle = "#c9ebf2";
    ctx.fillRect(ix + 5, DOG_ARENA.groundY - 2, Math.max(4, Math.floor(ip.w * 0.35)), 1);
    ctx.fillRect(ix + Math.floor(ip.w * 0.65), DOG_ARENA.groundY - 2, Math.max(4, Math.floor(ip.w * 0.2)), 1);
    ctx.globalAlpha = 1;
  }

  // Dynamic arena blizzard dusk overlay (Phase II braziers + glowing warm rim readability!).
  if (dog.active && !dog.defeated && (dog.fogAlpha || 0) > 0.02) {
    ctx.fillStyle = `rgba(18, 16, 40, ${Math.min(0.46, dog.fogAlpha).toFixed(2)})`;
    ctx.fillRect(0, 0, virtualW, 270);
  }
  // Phase II Stone Braziers & Overhead Paper Lanterns inside Barkus courtyard!
  if (player && player.x > DOG_ARENA.x0 - 200 && player.x < DOG_ARENA.x1 + 200) {
    for (const bz of (dog.braziers || [])) {
      const bx = Math.round(bz.x - camX);
      if (bx < -28 || bx > virtualW + 28) continue;
      if (bz.lit) {
        const bg = ctx.createRadialGradient(bx, DOG_ARENA.groundY - 18, 2, bx, DOG_ARENA.groundY - 18, 36);
        bg.addColorStop(0, "rgba(250, 214, 114, 0.42)");
        bg.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = bg;
        ctx.fillRect(bx - 36, DOG_ARENA.groundY - 54, 72, 62);
      }
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(bx - 7, DOG_ARENA.groundY - 15, 14, 15);
      ctx.fillStyle = "#5c5266";
      ctx.fillRect(bx - 6, DOG_ARENA.groundY - 14, 12, 13);
      if (bz.lit) {
        const flicker = Math.floor(time * 8) % 2;
        ctx.fillStyle = "#e59638";
        ctx.fillRect(bx - 4, DOG_ARENA.groundY - 21 - flicker, 8, 7 + flicker);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(bx - 2, DOG_ARENA.groundY - 23 + flicker, 4, 6);
      } else {
        const ey = Math.round(DOG_ARENA.groundY - 22 + Math.sin(time * 6 + bz.x) * 3);
        ctx.fillStyle = "#f26b4a";
        ctx.fillRect(bx - 2, ey, 4, 4);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(bx - 1, ey + 1, 2, 2);
      }
    }
    if (dog.active && !dog.defeated && dog.phase === 2) {
      for (const ln of ARENA_LANTERNS) {
        const lx = Math.round(ln.x - camX);
        if (lx < -24 || lx > virtualW + 24) continue;
        const bobY = Math.round(ln.y + Math.sin(time * 2.8 + ln.x * 0.05) * 2);
        ctx.fillStyle = "rgba(250, 214, 114, 0.24)";
        ctx.beginPath(); ctx.arc(lx, bobY, 15, 0, Math.PI * 2); ctx.fill();
        // Hanging iron rope to shrine eaves
        ctx.fillStyle = "rgba(27, 18, 36, 0.6)";
        ctx.fillRect(lx, bobY - 26, 1, 20);
        // Wrought-iron top cap
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(lx - 4, bobY - 7, 8, 2);
        // Rounded bamboo-ribbed paper globe
        ctx.fillRect(lx - 5, bobY - 5, 10, 10);
        ctx.fillRect(lx - 6, bobY - 3, 12, 6);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(lx - 4, bobY - 4, 8, 8);
        ctx.fillRect(lx - 5, bobY - 2, 10, 4);
        ctx.fillStyle = "#e59638";
        ctx.fillRect(lx - 3, bobY - 3, 6, 6);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(lx - 2, bobY - 2, 4, 4);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(lx - 1, bobY - 1, 2, 2);
        // Dark bamboo rib ticks & swaying tassel
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(lx - 5, bobY, 1, 1);
        ctx.fillRect(lx + 4, bobY, 1, 1);
        ctx.fillRect(lx - 3, bobY + 5, 6, 2);
        const tassX = lx + Math.round(Math.sin(time * 3.4 + ln.x) * 1);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(tassX, bobY + 7, 1, 4);
      }
    }
  }
  // Phase III gold Broom-Ricochet timing arc & split-time slow-mo border pulse!
  if (dog.active && !dog.defeated && (dog.ricochetSlowMo || 0) > 0) {
    ctx.fillStyle = "rgba(27, 18, 36, 0.24)";
    ctx.fillRect(0, 0, virtualW, 14);
    ctx.fillRect(0, 256, virtualW, 14);
    ctx.fillStyle = "rgba(250, 214, 114, 0.14)";
    ctx.fillRect(0, 14, virtualW, 242);
  }
  if (dog.active && !dog.defeated && dog.ricochetWindow > 0 && dog.heroWindedTimer <= 0) {
    const rcx = Math.round(dog.heroX - camX);
    const rcy = DOG_ARENA.groundY - 22;
    const pulse = 1 + Math.sin(time * 12) * 0.08;
    const rGlow = ctx.createRadialGradient(rcx, rcy, 3, rcx, rcy, 24);
    rGlow.addColorStop(0, "rgba(250, 214, 114, 0.36)");
    rGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = rGlow;
    ctx.beginPath(); ctx.arc(rcx, rcy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.strokeStyle = "#1b1224";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(rcx, rcy, 19 * pulse, -Math.PI * 0.85, Math.PI * 0.15);
    ctx.stroke();
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rcx, rcy, 19 * pulse, -Math.PI * 0.85, Math.PI * 0.15);
    ctx.stroke();
    ctx.restore();
    drawPixelStar(ctx, Math.round(rcx + Math.cos(-Math.PI * 0.35 + Math.sin(time * 9) * 0.5) * 19), Math.round(rcy + Math.sin(-Math.PI * 0.35 + Math.sin(time * 9) * 0.5) * 19), "#fad672");
  }
  // 3 interactive snowdrift mounds inside the arena!
  if (player && player.x > DOG_ARENA.x0 - 200 && player.x < DOG_ARENA.x1 + 200) {
    for (const dr of dog.drifts) drawSnowDrift(ctx, dr, camX, time, DOG_ARENA.groundY);
    if (dog.active && !dog.defeated && dog.dogState !== "ambush" && (dog.ammo < DOG_ARENA.maxAmmo || !dog.megaReady)) {
      const dr = findNearestDrift(dog, player.x, 42);
      if (dr && (dr.golden ? !dog.megaReady : dog.ammo < DOG_ARENA.maxAmmo)) {
        drawWorldPrompt(dr.x, DOG_ARENA.groundY - 48, dr.golden ? "E GOLDEN!" : "E SCOOP", 3);
      }
    }
  }

  if (dog.injuryState === "resting") {
    drawRestLanternAndBroom(ctx, DOG_ARENA.restX, DOG_ARENA.groundY, camX, time);
  }

  for (const lb of dog.looseBalls) {
    drawOutlinedSnowball(ctx, Math.round(lb.x - camX), Math.round(lb.y + Math.sin(time * 7 + lb.x) * 1.5), 7, false);
  }

  // Golden teamwork tether connecting R. & Poppy!
  if (dog.active && !dog.defeated && dog.dogState !== "ambush" && dog.teamworkLink && player) {
    const px = Math.round(player.x - camX);
    const hx = Math.round(dog.heroX - camX);
    ctx.fillStyle = "rgba(250, 214, 114, 0.56)";
    const startX = Math.min(px, hx);
    const span = Math.abs(hx - px);
    for (let dx = 4; dx < span - 4; dx += 6) ctx.fillRect(startX + dx, DOG_ARENA.groundY - 2, 3, 2);
  }

  for (const sr of dog.shockRings) {
    const u = Math.min(1, sr.life / sr.maxLife);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - u);
    ctx.strokeStyle = sr.color;
    ctx.lineWidth = Math.max(1, 3 * (1 - u));
    ctx.beginPath();
    ctx.arc(Math.round(sr.x - camX), Math.round(sr.y), 6 + u * sr.maxR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const pf of dog.puffs) {
    const px = Math.round(pf.x - camX);
    const py = Math.round(pf.y);
    const frac = 1 - pf.t / pf.maxLife;
    if (frac <= 0) continue;
    if (pf.kind === "spark") {
      ctx.globalAlpha = Math.max(0, frac);
      drawPixelStar(ctx, px, py, "#fad672");
      ctx.globalAlpha = 1;
    } else {
      const sz = frac > 0.55 ? 5 : frac > 0.28 ? 3 : 2;
      ctx.globalAlpha = Math.min(1, frac * 1.4);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(px - Math.floor(sz / 2) - 1, py - Math.floor(sz / 2) - 1, sz + 2, sz + 2);
      ctx.fillStyle = pf.kind === "gold" ? "#fad672" : frac > 0.4 ? "#fff4e2" : "#c9ebf2";
      ctx.fillRect(px - Math.floor(sz / 2), py - Math.floor(sz / 2), sz, sz);
      ctx.globalAlpha = 1;
    }
  }

  // Telegraph lanes, glowing FLANK 2X target arrow behind Barkus, & amber ambush eye glint!
  if (dog.active && !dog.defeated) {
    if (dog.dogState === "ambush" && dog.ambushT >= 2.6 && dog.ambushT < 4.9) {
      const ex = Math.round(15552 - camX);
      const ey = DOG_ARENA.groundY - 26;
      ctx.fillStyle = "#fad672";
      ctx.fillRect(ex, ey, 3, 2);
      ctx.fillRect(ex + 6, ey, 3, 2);
    } else if (dog.tauntTimer > 0 && drawPixelText) {
      const backX = Math.round(dog.dogX - dog.dogDir * 36 - camX);
      const arrowY = Math.round(DOG_ARENA.groundY - 62 + Math.sin(time * 12) * 3);
      const lbl = "FLANK 2X!";
      const lw = lbl.length * 4 + 8;
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(Math.round(backX - lw * 0.5), arrowY - 10, lw, 9);
      ctx.strokeStyle = "#fad672";
      ctx.strokeRect(Math.round(backX - lw * 0.5) + 0.5, arrowY - 9.5, lw - 1, 8);
      drawPixelText(ctx, Math.round(backX - lbl.length * 2), arrowY - 8, lbl, "#fad672", "#1b1224");
    } else if (dog.dogState === "windup") {
      const dx = Math.round(dog.dogX - camX);
      const pulse = 0.3 + 0.24 * Math.sin(time * 24);
      ctx.fillStyle = `rgba(216, 62, 59, ${pulse.toFixed(2)})`;
      for (let i = 0; i < 6; i++) ctx.fillRect(dx + dog.dogDir * (26 + i * 16) - 4, DOG_ARENA.groundY - 2, 9, 2);
    } else if (dog.dogState === "leap_windup" && player) {
      const sx = Math.round(dog.dogX - camX);
      const ex = Math.round(player.x - camX);
      ctx.fillStyle = "rgba(250, 214, 114, 0.72)";
      for (let i = 1; i < 7; i++) {
        const u = i / 7;
        ctx.fillRect(Math.round(sx + (ex - sx) * u) - 1, Math.round(DOG_ARENA.groundY - 24 - Math.sin(u * Math.PI) * 58) - 1, 2, 2);
      }
    }
  }

  for (const fw of dog.frostWaves) {
    const wx = Math.round(fw.x - camX);
    const wy = DOG_ARENA.groundY;
    ctx.fillStyle = "#1b1224"; ctx.fillRect(wx - 7, wy - 14, 14, 14);
    ctx.fillStyle = "#7fb2d9"; ctx.fillRect(wx - 6, wy - 13, 12, 12);
    ctx.fillStyle = "#c9ebf2"; ctx.fillRect(wx - 4, wy - 12, 8, 5);
    ctx.fillStyle = "#fff4e2"; ctx.fillRect(wx - 2, wy - 11, 4, 2);
  }

  // Fierce Courtyard Guard Hound (hidden in the dark pines until he leaps out at 4.8s!).
  const showDog = (dog.active && !dog.defeated && !(dog.dogState === "ambush" && dog.ambushT < 4.8)) || dog.fleeTimer > 0;
  if (showDog) {
    const dx = Math.round(dog.dogX - camX);
    if (dx > -84 && dx < virtualW + 84) {
      let frameIdx = 0;
      let fadeAlpha = 1;
      let shakeX = 0;
      let shadowW = 48;
      if (dog.defeated) {
        const elapsed = 2.4 - dog.fleeTimer;
        if (elapsed <= 0.65) frameIdx = 11;
        else { frameIdx = Math.floor(elapsed * 9) % 2 === 0 ? 9 : 10; shadowW = frameIdx === 10 ? 38 : 44; fadeAlpha = Math.max(0, Math.min(1, dog.fleeTimer / 0.55)); }
      } else if (dog.dogState === "ambush") {
        frameIdx = dog.ambushSlammed ? 11 : 5;
      } else if (dog.dogState === "windup" || dog.dogState === "leap_windup") {
        frameIdx = Math.floor(time * 6.5) % 2 === 0 ? 2 : 3;
      } else if (dog.dogState === "charge" || dog.dogState === "leap" || dog.dogState === "feint") {
        const gf = Math.floor(dog.runPhase || time * 14) % 4;
        frameIdx = dog.dogState === "leap" ? 5 : dog.dogState === "feint" ? 9 : 4 + gf;
        if (dog.dogState === "leap") shadowW = 28;
      } else if (dog.dogState === "howl_windup" || dog.dogState === "howl" || dog.dogState === "roar") {
        frameIdx = Math.floor(time * 5) % 2 === 0 ? 11 : 3;
      } else if (dog.dogState === "stunned") {
        frameIdx = 8;
        if (dog.stateTimer > 0.4) shakeX = Math.round(Math.sin(time * 56) * 2.5);
      } else {
        frameIdx = Math.floor(time * 2.6) % 2;
      }

      ctx.globalAlpha = 0.36 * fadeAlpha;
      ctx.fillStyle = "#19213c";
      ctx.fillRect(dx - Math.floor(shadowW / 2), DOG_ARENA.groundY - 2, shadowW, 4);
      ctx.fillRect(dx - Math.floor(shadowW / 2) + 5, DOG_ARENA.groundY - 3, shadowW - 10, 1);
      ctx.globalAlpha = fadeAlpha;

      ctx.save();
      ctx.translate(dx + shakeX, Math.round(dog.dogY));
      if (dog.dogDir > 0) ctx.scale(-1, 1);
      if (imgs.dogBoss) ctx.drawImage(imgs.dogBoss, frameIdx * 80, 0, 80, 64, -40, -59, 80, 64);
      // Golden snow-shake vulnerable window cue ("SHAKE! 2X!")
      if (!dog.defeated && dog.exposedWindow > 0) {
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-32, -52, 64, 48);
      }
      if (!dog.defeated && dog.dogState === "charge") {
        const step = Math.floor(time * 30) % 6;
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(34 + step, -38, 11, 1);
        ctx.fillRect(38 - step, -28, 14, 1);
        ctx.fillRect(32 + step, -16, 9, 1);
      }
      if (!dog.defeated && (dog.dogState === "windup" || dog.dogState === "leap_windup" || dog.dogState === "roar")) {
        const pulse = Math.floor(time * 12) % 3;
        ctx.fillStyle = dog.dogState === "leap_windup" ? "#fad672" : pulse === 0 ? "#f26b4a" : "#fad672";
        ctx.fillRect(-38 - pulse * 2, -26, 2, 5);
        ctx.fillRect(-37 - pulse * 2, -32, 3, 2);
        ctx.fillRect(-37 - pulse * 2, -19, 3, 2);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      if (!dog.defeated && dog.dogState === "stunned") {
        for (let si = 0; si < 3; si++) {
          const ang = time * 9 + si * 2.1;
          drawPixelStar(ctx, Math.round(dx - 8 + Math.cos(ang) * 16), Math.round(dog.dogY - 46 + Math.sin(ang) * 5), dog.exposedWindow > 0 ? "#fad672" : "#c9ebf2");
        }
        drawPixelBadge(ctx, dx + 14, Math.round(dog.dogY - 68), dog.exposedWindow > 0 ? "EXPOSED 2X!" : "SNARL!", dog.exposedWindow > 0 ? "#fad672" : "#c9ebf2", drawPixelText);
      } else if (!dog.defeated && dog.dogState === "windup") {
        drawPixelBadge(ctx, dx, Math.round(dog.dogY - 60), dog.heroWindedTimer > 0 ? "SAVE R.!" : "GRRR!", "#f26b4a", drawPixelText);
      } else if (!dog.defeated && dog.dogState === "leap_windup") {
        drawPixelBadge(ctx, dx, Math.round(dog.dogY - 62), "POUNCE!", "#fad672", drawPixelText);
      } else if (!dog.defeated && (dog.dogState === "howl_windup" || dog.dogState === "roar")) {
        drawPixelBadge(ctx, dx, Math.round(dog.dogY - 62), dog.dogState === "roar" ? "FURIOUS!" : "HOWL!", dog.dogState === "roar" ? "#f26b4a" : "#a8c7ff", drawPixelText);
      } else if (dog.defeated && (2.4 - dog.fleeTimer) <= 0.65) {
        ctx.fillStyle = "#1b1224"; ctx.fillRect(dx - 2, DOG_ARENA.groundY - 63, 5, 11);
        ctx.fillStyle = "#fad672"; ctx.fillRect(dx - 1, DOG_ARENA.groundY - 62, 3, 6); ctx.fillRect(dx - 1, DOG_ARENA.groundY - 54, 3, 1);
      }
    }
  }

  // Aim preview arc & growing snowball while Poppy holds [F]!
  if (dog.active && !dog.defeated && dog.dogState !== "ambush" && dog.charging && player && (dog.ammo > 0 || dog.megaReady)) {
    const useMega = dog.megaReady;
    const dir = dog.dogX >= player.x ? 1 : -1;
    const speedBase = useMega ? 300 : 232 + dog.chargeTime * 92;
    const vx = dir * speedBase * (dog.teamworkLink ? 1.15 : 1.0);
    const vy = useMega ? -38 : -54 + dog.chargeTime * 18;
    const grav = useMega ? 115 : dog.chargeTime >= 0.45 ? 140 : 172;
    for (let i = 1; i <= 8; i++) {
      const t = i * 0.06;
      ctx.fillStyle = useMega ? "#fad672" : "#fff4e2";
      ctx.fillRect(Math.round(player.x + dir * 13 + vx * t - camX) - 1, Math.round(player.y - 23 + vy * t + 0.5 * grav * t * t) - 1, 2, 2);
    }
    drawOutlinedSnowball(ctx, Math.round(player.x + dir * 13 - camX), Math.round(player.y - 23), useMega ? 11 : Math.round(7 + dog.chargeTime * 4), useMega);
  }

  // 3-beat physical scoop/pack/tuck snowball animation directly in front of Poppy!
  if (dog.active && !dog.defeated && dog.scoopAnim > 0 && player) {
    const p = 1 - dog.scoopAnim / dog.scoopDur;
    const px = Math.round(player.x - camX);
    const dir = player.facing >= 0 ? 1 : -1;
    if (p < 0.34) {
      const u = p / 0.34;
      const sx = Math.round(px + dir * (10 + (1 - u) * 3));
      const sy = Math.round(DOG_ARENA.groundY - 3 - u * 11);
      drawOutlinedSnowball(ctx, sx, sy, 6, dog.scoopGolden);
    } else if (p < 0.72) {
      const u = (p - 0.34) / 0.38;
      const sx = Math.round(px + dir * 10);
      const sy = Math.round(DOG_ARENA.groundY - 14 - u * 8 + Math.sin(u * Math.PI * 3) * 1.5);
      drawOutlinedSnowball(ctx, sx, sy, Math.round(6 + u * 4), dog.scoopGolden);
      drawPixelStar(ctx, sx + (Math.sin(u * 12) > 0 ? 5 : -5), sy - 3, dog.scoopGolden ? "#fad672" : "#c9ebf2");
    } else {
      const u = (p - 0.72) / 0.28;
      const sx = Math.round(px + dir * (10 - u * 14));
      const sy = Math.round(DOG_ARENA.groundY - 22 - Math.sin(u * Math.PI) * 10);
      drawOutlinedSnowball(ctx, sx, sy, 7, dog.scoopGolden);
    }
  }

  if (dog.active && !dog.defeated && dog.dogState !== "ambush" && dog.ammo === 0 && !dog.megaReady && player) {
    const dr = findNearestDrift(dog, player.x, 380);
    if (dr && Math.abs(dr.x - player.x) > 36) {
      drawPixelBadge(ctx, Math.round(player.x - camX), Math.round(player.y - 62), dr.x < player.x ? "<- DRIFT" : "DRIFT ->", "#f26b4a", drawPixelText);
    }
  }

  for (const sb of dog.snowballs) {
    if (sb.trail) {
      for (let ti = 0; ti < sb.trail.length; ti++) {
        const pt = sb.trail[ti];
        const sz = ti >= sb.trail.length - 1 ? (sb.mega ? 6 : 4) : 2;
        ctx.globalAlpha = 0.25 + (ti / sb.trail.length) * 0.5;
        ctx.fillStyle = sb.mega || sb.boosted ? "#fad672" : "#fff4e2";
        ctx.fillRect(Math.round(pt.x - camX - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
      }
      ctx.globalAlpha = 1;
    }
    drawOutlinedSnowball(ctx, Math.round(sb.x - camX), Math.round(sb.y), sb.mega ? 12 : sb.charged ? 10 : 9, sb.mega);
  }

  // R. afterimage ghost trails during thrust/spin/vault moves!
  if (!hideHero && actSheet) {
    for (const tr of dog.heroTrail) {
      const a = Math.max(0, 1 - tr.life / tr.maxLife) * 0.36;
      const gFrame = useAct ? tr.frame : Math.min(3, tr.frame);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
      ctx.scale(tr.dir, 1);
      ctx.drawImage(actSheet, gFrame * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
  }

  // R. waits visibly facing west on the Moonlit Shrine road even BEFORE the fight starts!
  const nearWaitSpot = player && player.x > DOG_ARENA.x0 - 220 && player.x < DOG_ARENA.x1 + 140;
  const showHero = !hideHero && (dog.active || dog.defeated || nearWaitSpot);
  if (showHero) {
    const hx = Math.round(dog.heroX - camX);
    const hy = Math.round(DOG_ARENA.groundY + (dog.heroJumpY || 0));
    const faceDir = !dog.active && !dog.defeated
      ? -1
      : dog.dogState === "ambush" && dog.ambushT < 1.3
        ? 1
        : dog.injuryState === "resting" && dog.heroMoving
          ? (DOG_ARENA.restX >= dog.heroX ? 1 : -1)
          : dog.defeated
            ? (player && player.x >= dog.heroX ? 1 : -1)
            : (dog.dogX >= dog.heroX ? 1 : -1);
    const stumbleY = dog.heroStumble > 0 ? Math.round(Math.sin(dog.heroStumble * 20) * 2) : 0;
    const waveNow = ((!dog.active && !dog.defeated) || (dog.injuryState === "resting" && !dog.heroMoving)) && player && Math.abs(player.x - dog.heroX) < 120 && Math.sin(time * 2.2) > 0.25;

    let spriteImg = imgs.companion;
    let frame = 0;

    if (dog.dogState === "ambush" && dog.ambushT < 1.3) {
      spriteImg = imgs.companion;
      frame = dog.heroMoving ? (Math.floor(time * 7) % 2 === 0 ? 1 : 2) : 0;
    } else if (!dog.active && !dog.defeated) {
      spriteImg = imgs.companion;
      frame = waveNow ? 3 : 0;
    } else if (dog.injuryState === "resting" && !dog.heroMoving) {
      spriteImg = waveNow ? imgs.companion : actSheet;
      frame = waveNow ? 3 : (useAct ? 10 : 0);
    } else if (useAct) {
      spriteImg = actSheet;
      if (dog.injuryState === "waiting") {
        frame = Math.floor(time * 1.1) % 2 === 0 ? 11 : 12;
      } else if (dog.injuryState === "healing") {
        frame = dog.bandaidGiven ? 10 : 12;
      } else if (dog.injuryState === "resting" && dog.heroMoving) {
        frame = Math.floor(time * 5.2) % 2 === 0 ? 13 : 11;
      } else if (dog.heroWindedTimer > 0) {
        frame = 12;
      } else if (dog.heroMove === "sweep") {
        const mu = dog.heroMoveT / Math.max(0.05, dog.heroMoveDur);
        frame = mu < 0.35 ? 7 : 8;
      } else if (dog.heroMove === "thrust") {
        frame = 8;
      } else if (dog.heroMove === "spin" || dog.heroMove === "vault") {
        frame = 9;
      } else if (dog.heroStumble > 0.25) {
        frame = 11;
      } else if ((dog.heroVx || 0) > 85) {
        frame = Math.floor(time * 11) % 2;
      } else if (dog.heroMoving && imgs.companion) {
        spriteImg = imgs.companion;
        frame = Math.floor(dog.heroWalkPhase ?? time * 6) % 2 === 0 ? 1 : 2;
      } else {
        frame = 6;
      }
    } else {
      frame = dog.injuryState === "waiting" ? 6 : dog.heroMoving ? (Math.floor(time * 10) % 2 === 0 ? 1 : 2) : 0;
    }

    if (dog.heroJumpY < -2) {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#19213c";
      ctx.fillRect(hx - 10, DOG_ARENA.groundY - 2, 20, 3);
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.translate(hx, hy + stumbleY);
    ctx.scale(faceDir, 1);
    const broomInBack = !dog.defeated && dog.active && (dog.heroMove === "ready" || dog.heroMove === "walk_together" || !dog.heroMove);
    if (broomInBack && !(dog.dogState === "ambush" && dog.ambushT < 1.3)) {
      drawGuardianBroom(ctx, dog, time);
    }
    if (spriteImg) ctx.drawImage(spriteImg, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    if (!broomInBack && !dog.defeated && dog.active && !(dog.dogState === "ambush" && dog.ambushT < 1.3)) {
      drawGuardianBroom(ctx, dog, time);
    }
    if (dog.bandaidGiven) {
      const bx = frame === 12 ? 4 : (frame === 11 || frame === 13) ? 6 : 5;
      const by = frame === 12 ? -10 : -15;
      ctx.fillStyle = "#f2c6a0"; ctx.fillRect(bx, by, 4, 2);
      ctx.fillStyle = "#d83e3b"; ctx.fillRect(bx + 1, by + 1, 1, 1);
    }
    ctx.restore();

    if (!dog.defeated && dog.active && dog.dogState !== "ambush") {
      for (let gi = 0; gi < DOG_ARENA.maxGuard; gi++) {
        const px = hx - (DOG_ARENA.maxGuard * 3) + gi * 7;
        ctx.fillStyle = "#1b1224"; ctx.fillRect(px, DOG_ARENA.groundY + 2, 5, 4);
        ctx.fillStyle = gi < dog.heroGuard ? "#fad672" : "#443248"; ctx.fillRect(px + 1, DOG_ARENA.groundY + 3, 3, 2);
      }
      if (dog.heroWindedTimer > 0) {
        drawPixelBadge(ctx, hx, hy - 54, "WALK CLOSE!", "#f26b4a", drawPixelText);
      }
    }

    if (dog.injuryState === "waiting" && player && Math.abs(player.x - dog.heroX) < 64) {
      drawWorldPrompt(dog.heroX, hy - 48, "E PATCH UP R.", 4);
    }
    if (dog.injuryState === "healing") {
      const px = player ? Math.round(player.x - camX) : hx - 26;
      const midX = Math.round((hx + px) * 0.5);
      const midY = hy - 20;
      // Soft intimate spotlight dimming snowy storm around just Poppy & kneeling R.!
      const vig = ctx.createRadialGradient(midX, midY, 24, midX, midY, 175);
      vig.addColorStop(0, "rgba(27, 18, 36, 0)");
      vig.addColorStop(1, "rgba(27, 18, 36, 0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, virtualW, 270);

      const glow = ctx.createRadialGradient(midX, midY, 6, midX, midY, 68);
      glow.addColorStop(0, "rgba(250, 214, 114, 0.46)");
      glow.addColorStop(0.6, "rgba(248, 188, 200, 0.28)");
      glow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(midX - 76, midY - 64, 152, 130);

      // Warm heartbeat pulse rings radiating gently between them!
      const pulseU = (dog.injuryTimer % 0.9) / 0.9;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - pulseU) * 0.55);
      ctx.strokeStyle = "#f8bcc8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(midX, midY, 10 + pulseU * 26, 6 + pulseU * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (dog.injuryTimer < 2.5) {
        const u = Math.min(1, dog.injuryTimer / 2.3);
        for (let bi = 0; bi < 10; bi++) {
          const ang = u * Math.PI * 3.8 + bi * 0.62;
          ctx.fillStyle = bi % 2 === 0 ? "#fff9ee" : "#f8bcc8";
          ctx.fillRect(Math.round(midX + Math.cos(ang) * (16 - u * 5)), Math.round(midY + Math.sin(ang) * 9), 2, 2);
        }
        const bx = Math.round(px + ((hx + 3) - px) * u);
        const by = Math.round(hy - 20 + (-5) * u - Math.sin(u * Math.PI) * 14);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(bx - 4, by - 2, 8, 5);
        ctx.fillStyle = "#f2c6a0"; ctx.fillRect(bx - 3, by - 1, 6, 3);
        ctx.fillStyle = "#d83e3b"; ctx.fillRect(bx - 1, by, 2, 1);
      } else {
        const hu = Math.min(1, (dog.injuryTimer - 2.3) / 2.8);
        for (let hi = 0; hi < 6; hi++) {
          const ax = Math.round(midX + Math.sin(hu * Math.PI * 2 + hi * 1.1) * (14 + (hi % 2) * 4));
          const ay = Math.round(hy - 28 - hu * 28 - (hi % 3) * 4);
          ctx.fillStyle = hi % 2 === 0 ? "#d83e3b" : "#fad672";
          ctx.fillRect(ax - 2, ay, 2, 2); ctx.fillRect(ax + 1, ay, 2, 2);
          ctx.fillRect(ax - 1, ay + 1, 3, 2); ctx.fillRect(ax, ay + 3, 1, 1);
        }
      }
    }

    if (activeBubbles && dog.heroLine && (!player || Math.abs(player.x - dog.heroX) < 220)) {
      activeBubbles.push({
        name: heroName || "R.",
        text: dog.heroLine,
        screenX: hx,
        headY: dog.injuryState === "waiting" ? hy - 84 : hy - 80,
        dist: 0,
        priority: -2,
      });
    }
  }

  // Split-second anime/SNES deep-indigo impact flash on Golden Mega hit!
  if ((dog.parryFlashTimer || 0) > 0) {
    ctx.save();
    ctx.fillStyle = "rgba(25, 33, 60, 0.42)";
    ctx.fillRect(0, 0, virtualW, 270);
    ctx.restore();
  }
  // Friendly Mercy Barkus: animated trot in, cautious wag, heartfelt macaron catch/bow payoff, single-dog handoff!
  const bWorldX = dog.mercifulDogX || 15820;
  const shouldDrawMercyDog = Boolean(
    dog.defeated
    && dog.injuryState === "resting"
    && bWorldX < 15980
    && (!player || player.x < 15960)
    && (imgs.barkusPier || imgs.coupleDuet)
  );
  if (shouldDrawMercyDog) {
    const bx = Math.round(bWorldX - camX);
    if (bx > -48 && bx < virtualW + 48) {
      const faceDir = dog.mercyDogFacing ?? -1;
      const payoffElapsed = dog.befriended ? Math.max(0, 3.8 - (dog.treatAnimT || 0)) : -1;
      let hopY = 0;
      if (imgs.barkusPier) {
        let pCol = 0;
        if (dog.mercyDogMoving) {
          pCol = Math.floor(dog.mercyTrotPhase || 0) % 2 === 0 ? 5 : 6;
          hopY = -Math.round(Math.abs(Math.sin((dog.mercyTrotPhase || 0) * Math.PI * 0.5)) * 2);
        } else if (dog.befriended && payoffElapsed >= 0.25 && payoffElapsed < 1.15) {
          pCol = 4; // Joyful macaron leap-catch!
          hopY = -Math.round(Math.sin(((payoffElapsed - 0.25) / 0.9) * Math.PI) * 10);
        } else if (dog.befriended && payoffElapsed >= 1.15 && payoffElapsed < 2.25) {
          pCol = 2; // Grateful play-bow!
        } else if (player && Math.abs(player.x - bWorldX) < 62) {
          pCol = Math.floor(dog.mercyTrotPhase || 0) % 2; // Friendly happy wag!
        } else {
          pCol = 0;
        }
        ctx.save();
        ctx.translate(bx, DOG_ARENA.groundY + hopY);
        ctx.scale(faceDir, 1);
        ctx.drawImage(imgs.barkusPier, pCol * 64, 0, 64, 56, -32, -50, 64, 56);
        ctx.restore();
      } else {
        const bCol = !dog.befriended ? (player && Math.abs(player.x - bWorldX) < 52 ? 7 : 6) : 8;
        ctx.save();
        ctx.translate(bx, DOG_ARENA.groundY);
        ctx.scale(faceDir, 1);
        ctx.drawImage(imgs.coupleDuet, bCol * 64, 5 * 56, 64, 56, -32, -50, 64, 56);
        ctx.restore();
      }
      // Curved tossed macaron arc right into Barkus's jaws!
      if (dog.befriended && payoffElapsed >= 0 && payoffElapsed < 0.65) {
        const arcU = payoffElapsed / 0.65;
        const fromX = (dog.treatTossFromX || bWorldX - 24) - camX;
        const mx = Math.round(fromX + (bx + faceDir * 8 - fromX) * arcU);
        const my = Math.round(DOG_ARENA.groundY - 22 - Math.sin(arcU * Math.PI) * 32);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(mx - 3, my - 3, 7, 6);
        ctx.fillStyle = "#fad672"; ctx.fillRect(mx - 2, my - 2, 5, 4);
        ctx.fillStyle = "#f8bcc8"; ctx.fillRect(mx - 2, my, 5, 1);
      }
      // Warm floating hearts right above Barkus during his happy play-bow!
      if (dog.befriended && payoffElapsed >= 0.7 && payoffElapsed < 2.8) {
        const hu = (payoffElapsed - 0.7) / 2.1;
        for (let hi = 0; hi < 3; hi++) {
          const hxP = Math.round(bx + Math.sin(hu * Math.PI * 2 + hi * 2.1) * 10);
          const hyP = Math.round(DOG_ARENA.groundY - 40 - hu * 18 - hi * 5);
          ctx.fillStyle = "#1b1224"; ctx.fillRect(hxP - 2, hyP - 1, 5, 4);
          ctx.fillStyle = "#f8bcc8"; ctx.fillRect(hxP - 1, hyP, 1, 1); ctx.fillRect(hxP + 1, hyP, 1, 1);
          ctx.fillRect(hxP - 1, hyP + 1, 3, 1); ctx.fillRect(hxP, hyP + 2, 1, 1);
        }
      }
      if (!dog.befriended && !dog.mercyDogMoving && player && Math.abs(player.x - bWorldX) < 58) {
        drawWorldPrompt(bWorldX, DOG_ARENA.groundY - 46, "E OFFER TREAT", 5);
      }
    }
  }

  drawSlashArcs(ctx, dog.slashArcs, camX);

  if (dog.blockSparkTimer > 0) {
    const bx = Math.round(dog.blockSparkX - camX);
    const by = DOG_ARENA.groundY - 22;
    drawPixelStar(ctx, bx, by, "#fad672");
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(bx - 1, by - 5, 3, 1); ctx.fillRect(bx - 1, by + 5, 3, 1);
    ctx.fillRect(bx - 6, by - 1, 1, 3); ctx.fillRect(bx + 6, by - 1, 1, 3);
  }

  if (dog.phaseBannerTimer > 0 && dog.phaseBanner && drawPixelText) {
    const a = Math.min(1, dog.phaseBannerTimer * 2.2);
    ctx.globalAlpha = a;
    drawPixelBadge(ctx, Math.round(virtualW * 0.5), 228, dog.phaseBanner, dog.phase === 3 ? "#fad672" : dog.phase === 2 ? "#f26b4a" : "#fce4bc", drawPixelText);
    ctx.globalAlpha = 1;
  }
  if (drawPixelText) {
    for (const pp of dog.popups) {
      const a = Math.max(0, 1 - pp.life / pp.maxLife);
      ctx.globalAlpha = a;
      drawPixelText(ctx, Math.round(pp.x - camX - (pp.text.length * 4) * 0.5), Math.round(pp.y), pp.text, pp.color, "#1b1224");
      ctx.globalAlpha = 1;
    }
  }
}
