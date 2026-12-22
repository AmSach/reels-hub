// Epic Fluid 2-Person Boss Encounter: "Barkus the Fierce Courtyard Hound"
// Located on the flat snowy Glasshouse overlook (x = 10340..10720, groundY = 192).
//   - Strictly 1 snowball per scoop with full 3-beat 0.52s physical scoop/pack/satchel animation!
//   - R. performs 5 fluid martial-arts broomstick moves with eased curves, curved slash ribbons,
//     afterimages, dynamic lean & flowing scarf (ready, sweep, spin, thrust, vault).
//   - Escalating 3-Phase Blizzard Battle:
//       Phase 1 (10..7): Low Lunge + R. Crescent Sweep Parry -> EXPOSED 2X!
//       Phase 2 (6..4):  Enrage roar + blizzard gust + R. Airborne Whirlwind Spin + Feint/Pounce/Howl!
//       Phase 3 (3..1):  R. Heroic Dash Thrust (4 afterimages + shock ring) -> FINAL STAND!
//   - Post-fight: R. NEVER vanishes! After Poppy patches up his scraped hand, R. walks to the
//     overlook edge, sets down a warm brass lantern, leans his broom, and waves warmly forever.

export const DOG_ARENA = {
  x0: 10340,
  x1: 10720,
  groundY: 192,
  maxBravery: 10,
  maxAmmo: 5,
  maxGuard: 3,
  restX: 10574,
};

const HERO_GUARD_LINES = [
  "Behind me! Scoop snow [E/S] one by one, hold [F] to aim!",
  "Got him! My broomstick wall isn't budging.",
  "Nice throw! Grab the golden drift when he backs off!",
  "Stay light on your feet - watch for his stagger!",
];

function createSnowDrifts() {
  return [
    { id: "west", x: 10396, stock: 3, maxStock: 3, regrow: 0, golden: false, goldenTimer: 0, pulse: 0 },
    { id: "mid", x: 10506, stock: 3, maxStock: 3, regrow: 0, golden: false, goldenTimer: 0, pulse: 1.4 },
    { id: "east", x: 10622, stock: 2, maxStock: 2, regrow: 0, golden: true, goldenTimer: 0, pulse: 2.8 },
  ];
}

function createBlizzardFlakes() {
  const flakes = [];
  for (let i = 0; i < 34; i++) {
    flakes.push({
      x: DOG_ARENA.x0 + Math.random() * (DOG_ARENA.x1 - DOG_ARENA.x0),
      y: 40 + Math.random() * (DOG_ARENA.groundY - 40),
      spd: 28 + Math.random() * 44,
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
    dogX: 10680,
    dogY: DOG_ARENA.groundY,
    dogDir: -1,
    dogState: "idle", // idle | feint | windup | charge | leap_windup | leap | howl_windup | howl | roar | stunned | flee
    stateTimer: 0,
    feintStartX: 10680,
    feintTargetX: 10700,
    leapStartX: 10680,
    leapTargetX: 10440,
    leapDuration: 0.72,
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
    looseBalls: [],
    scoopAnim: 0, // counts down 0.52 -> 0
    scoopDur: 0.52,
    scoopCd: 0,
    scoopGolden: false,
    scoopOriginX: 10506,
    throwAnim: 0, // counts down 0.28 -> 0
    throwDir: 1,
    charging: false,
    chargeTime: 0,
    // R. martial-arts choreography & state!
    heroX: 10536,
    heroPrevX: 10536,
    heroJumpY: 0,
    heroLean: 0,
    heroMove: "ready", // ready | sweep | spin | thrust | vault
    heroMoveT: 0,
    heroMoveDur: 0.5,
    heroMoveStartX: 10536,
    heroMoveTargetX: 10536,
    heroMoving: false,
    heroSwing: 0,
    heroStumble: 0,
    heroTrail: [],
    slashArcs: [],
    heroGuard: DOG_ARENA.maxGuard,
    heroGuardRegen: 0,
    heroWindedTimer: 0,
    teamworkLink: false,
    heroLine: HERO_GUARD_LINES[0],
    heroLineIdx: 0,
    patrolClock: 0,
    // Projectiles, waves, particles, blizzard & popups!
    snowballs: [],
    frostWaves: [],
    shockRings: [],
    throwCd: 0,
    puffs: [],
    popups: [],
    flakes: createBlizzardFlakes(),
    // Post-fight retreat & permanent resting R. (NEVER disappears!)
    fleeTimer: 0,
    injuryState: "none", // none | waiting | healing | resting
    injuryTimer: 0,
    bandaidGiven: false,
    celebrateTimer: 0,
    restIdleLineCd: 0,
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
  if (!dog || !dog.active || dog.defeated || dog.scoopCd > 0) return false;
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
    dr.goldenTimer = 7.2;
    dr.stock = Math.max(0, dr.stock - 1);
    if (dr.stock <= 0) dr.regrow = 3.2;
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
  if (dr.stock <= 0) dr.regrow = 2.6;
  dog.scoopGolden = false;
  dog.ammo = Math.min(DOG_ARENA.maxAmmo, dog.ammo + 1);
  addPopup(dog, player.x, player.y - 40, "+1 SNOW", "#c9ebf2");
  spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 5, 6, false, "snow");
  audio.playSnowScoop?.(false);
  return true;
}

export function throwPlayerSnowball(dog, player, audio, chargeFrac = 0) {
  if (!dog || !dog.active || dog.defeated || dog.dogState === "flee" || dog.throwCd > 0) return false;
  if (dog.scoopAnim > 0.24) return false; // let the scoop finish reaching hands before whip-throwing!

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

  const speedBase = useMega ? 290 : 228 + clampedCharge * 86;
  const speed = speedBase * (boosted ? 1.15 : 1.0);
  const liftY = useMega ? -40 : -56 + clampedCharge * 18;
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

  // Curved mitten release arc ribbon + puff!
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

export function startPatchUpR(dog, player, audio, helpers) {
  if (!dog || !dog.defeated || dog.injuryState !== "waiting") return false;
  dog.injuryState = "healing";
  dog.injuryTimer = 0;
  dog.heroLine = "Ow, okay, maybe I scraped my hand blocking that giant hound.";
  audio.playStyleSwap?.();
  helpers.addShake(0.14, 1.4);
  helpers.buzz([18, 22, 18]);
  return true;
}

function chooseNextAttack(dog) {
  dog.attackCount += 1;
  // Escalating multi-move patterns across Phases 1, 2 & 3!
  if (dog.phase >= 2 && dog.attackCount % 4 === 0) {
    dog.dogState = "feint";
    dog.stateTimer = 0.44;
    dog.feintStartX = dog.dogX;
    dog.feintTargetX = Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 24, dog.dogX + (dog.dogDir > 0 ? -42 : 42)));
  } else if (dog.phase >= 2 && dog.attackCount % 3 === 0) {
    dog.dogState = "howl_windup";
    dog.stateTimer = 0.8;
    dog.howlSent = false;
    dog.heroLine = "Howl wave incoming - I'll spin, you jump [Space] or [U]!";
  } else if (dog.bravery <= 7 && dog.attackCount % 2 === 0) {
    dog.dogState = "leap_windup";
    dog.stateTimer = 0.72;
    dog.heroLine = "He's leaping over me - watch my vault or hit mid-air!";
  } else {
    dog.dogState = "windup";
    dog.stateTimer = dog.phase >= 3 ? 0.82 : dog.phase === 2 ? 0.96 : 1.15;
  }
}

function easeOutCubic(u) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
}

export function stepDogBoss(dog, dt, player, audio, helpers) {
  if (!dog) return;

  dog.blockSparkTimer = Math.max(0, dog.blockSparkTimer - dt);
  dog.scoopAnim = Math.max(0, dog.scoopAnim - dt);
  dog.scoopCd = Math.max(0, dog.scoopCd - dt);
  dog.throwAnim = Math.max(0, dog.throwAnim - dt);
  dog.phaseFlash = Math.max(0, dog.phaseFlash - dt * 2.2);
  dog.phaseBannerTimer = Math.max(0, dog.phaseBannerTimer - dt);

  // Step dynamic blizzard snowflakes (calm -> gusty -> fierce gale)!
  const galeMul = dog.defeated ? 0.7 : dog.phase === 3 ? 2.4 : dog.phase === 2 ? 1.7 : 1.0;
  for (const fl of dog.flakes) {
    fl.ph += dt * 2.4;
    fl.x -= (fl.spd * galeMul * 0.75) * dt;
    fl.y += (fl.spd * 0.55 + Math.sin(fl.ph) * 8) * dt;
    if (fl.y > DOG_ARENA.groundY + 2) { fl.y = 40; fl.x = DOG_ARENA.x0 + Math.random() * (DOG_ARENA.x1 - DOG_ARENA.x0 + 40); }
    if (fl.x < DOG_ARENA.x0 - 30) { fl.x = DOG_ARENA.x1 + 20; }
  }

  // Step particles, shock rings, slash ribbons & popups!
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

  // Post-fight Role-Reversal: R. gets patched up, then STAYS VISIBLY ON THE OVERLOOK FOREVER!
  if (dog.defeated) {
    dog.charging = false;
    dog.chargeTime = 0;
    dog.frostWaves = [];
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
      if (dog.injuryTimer >= 1.9 && !dog.bandaidGiven) {
        dog.bandaidGiven = true;
        dog.heroLine = "Fair trade. Guess we keep each other patched up now.";
        audio.playTaskUnlock?.();
        helpers.onRBandaid?.();
        helpers.triggerMagicCleanse(dog.heroX, DOG_ARENA.groundY, "R. PATCHED UP!", true);
      }
      if (dog.injuryTimer >= 4.6) {
        dog.injuryState = "resting";
        dog.celebrateTimer = 3.0;
        dog.heroLine = "I'll keep watch by the lantern. Go light up the Wishing Tree ahead!";
      }
    } else if (dog.injuryState === "resting") {
      // Walk warmly over to the overlook rest lantern (never vanish into thin air!).
      dog.celebrateTimer = Math.max(0, dog.celebrateTimer - dt);
      const dxRest = DOG_ARENA.restX - dog.heroX;
      if (Math.abs(dxRest) > 3) {
        dog.heroX += Math.sign(dxRest) * Math.min(Math.abs(dxRest), 54 * dt);
        dog.heroMoving = true;
      } else {
        dog.heroMoving = false;
      }
      // Show friendly warm reminder line only when Poppy lingers close!
      if (Math.abs(player.x - dog.heroX) < 72) {
        dog.heroLine = dog.celebrateTimer > 0
          ? "I'll keep watch by the lantern. Go light up the Wishing Tree ahead!"
          : "Nice broom work, huh? I'm right here if you swing back.";
      } else {
        dog.heroLine = "";
      }
    }
    return;
  }

  dog.throwCd = Math.max(0, dog.throwCd - dt);
  dog.heroSwing = Math.max(0, dog.heroSwing - dt * 2.6);
  dog.heroStumble = Math.max(0, dog.heroStumble - dt * 2.8);
  dog.exposedWindow = Math.max(0, dog.exposedWindow - dt);

  const inArena = player.x >= DOG_ARENA.x0 + 20 && player.x <= DOG_ARENA.x1 - 20;
  if (!dog.active && inArena && player.x >= DOG_ARENA.x0 + 70) {
    dog.active = true;
    dog.phase = 1;
    dog.phaseBanner = "PHASE I - GUARD THE PASS";
    dog.phaseBannerTimer = 2.0;
    dog.dogState = "windup";
    dog.stateTimer = 1.25;
    dog.heroX = player.x + 36;
    triggerHeroMove(dog, "sweep", 0.42, player.x + 42);
    addSlashArc(dog, dog.heroX + 10, DOG_ARENA.groundY - 22, 1, "sweep", "#fad672");
    helpers.addShake(0.22, 2.2);
    helpers.buzz([24, 30, 24]);
    helpers.showWhisper("Barkus! Scoop snow [E/S] one by one, hold [F] to charge, watch R.'s parries!", 4.2);
    audio.playBell?.(0);
  }
  if (!dog.active) return;

  // Step hold-to-charge snowball packing!
  if (dog.charging) dog.chargeTime = Math.min(1.0, dog.chargeTime + dt * 1.5);

  // Step R.'s choreographed martial-arts move animations!
  if (dog.heroMove !== "ready") {
    dog.heroMoveT += dt;
    const u = Math.min(1, dog.heroMoveT / Math.max(0.05, dog.heroMoveDur));
    const eased = easeOutCubic(u);
    if (dog.heroMove === "thrust") {
      dog.heroX = dog.heroMoveStartX + (dog.heroMoveTargetX - dog.heroMoveStartX) * eased;
      dog.heroLean = Math.sin(u * Math.PI) * 0.24;
      dog.heroJumpY = -Math.sin(u * Math.PI) * 6;
      if (u < 0.78 && Math.random() < 0.75) {
        dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY + dog.heroJumpY, frame: 2, dir: dog.dogX >= dog.heroX ? 1 : -1, life: 0, maxLife: 0.22 });
      }
    } else if (dog.heroMove === "spin") {
      dog.heroJumpY = -Math.sin(u * Math.PI) * 22;
      dog.heroLean = Math.sin(u * Math.PI * 2) * 0.14;
      if (u < 0.9 && Math.random() < 0.55) {
        dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY + dog.heroJumpY, frame: 3, dir: Math.cos(u * Math.PI * 4) >= 0 ? 1 : -1, life: 0, maxLife: 0.2 });
      }
    } else if (dog.heroMove === "vault") {
      dog.heroX = dog.heroMoveStartX + (dog.heroMoveTargetX - dog.heroMoveStartX) * eased;
      dog.heroJumpY = -Math.sin(u * Math.PI) * 52;
      dog.heroLean = Math.cos(u * Math.PI) * 0.18;
      if (u < 0.9 && Math.random() < 0.7) {
        dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY + dog.heroJumpY, frame: 1, dir: dog.dogX >= dog.heroX ? 1 : -1, life: 0, maxLife: 0.22 });
      }
    } else if (dog.heroMove === "sweep") {
      dog.heroLean = Math.sin(u * Math.PI) * 0.2;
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

  // Step snowdrift regrowth & golden frost drift timer!
  for (const dr of dog.drifts) {
    dr.pulse += dt * 3.4;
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

  // R. guard stamina & winded recovery!
  if (dog.heroWindedTimer > 0) {
    dog.heroWindedTimer = Math.max(0, dog.heroWindedTimer - dt);
    dog.heroMoving = false;
    if (dog.heroWindedTimer <= 0) {
      dog.heroGuard = DOG_ARENA.maxGuard;
      dog.heroLine = "Back on my feet! Broom wall ready!";
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 48, "GUARD UP!", "#fad672");
    }
  } else if (dog.heroGuard < DOG_ARENA.maxGuard) {
    dog.heroGuardRegen += dt;
    if (dog.heroGuardRegen >= 4.0) { dog.heroGuardRegen = 0; dog.heroGuard += 1; }
  }

  // Smooth patrol positioning when not mid-move!
  dog.patrolClock += dt;
  const towardDog = dog.dogX >= player.x ? 1 : -1;
  if (dog.heroWindedTimer <= 0 && dog.heroMove === "ready") {
    const patrolShift = Math.sin(dog.patrolClock * 4.4) * 5;
    const guardTargetX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, player.x + towardDog * 32 + patrolShift));
    dog.heroPrevX = dog.heroX;
    dog.heroX += (guardTargetX - dog.heroX) * Math.min(1, dt * 8.5);
    dog.heroMoving = Math.abs(dog.heroX - dog.heroPrevX) > 0.28;
    if (dog.heroMoving && Math.abs(dog.heroX - dog.heroPrevX) > 1.2) {
      dog.heroTrail.push({ x: dog.heroX, y: DOG_ARENA.groundY, frame: 1, dir: towardDog, life: 0, maxLife: 0.16 });
    }
  }

  const behindR = Math.abs(player.x - dog.heroX) <= 68 && (dog.dogX - dog.heroX) * (dog.heroX - player.x) >= -12;
  dog.teamworkLink = dog.heroWindedTimer <= 0 && behindR;

  // Step frost shockwaves (R. whirlwind spin, Poppy [Space] jump, or [U] umbrella deflect them!).
  for (let i = dog.frostWaves.length - 1; i >= 0; i--) {
    const fw = dog.frostWaves[i];
    fw.x += fw.vx * dt;
    fw.life += dt;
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
        player.vx = (fw.vx >= 0 ? 1 : -1) * 118;
        player.vy = -108;
        addPopup(dog, player.x, player.y - 34, "BRR!", "#a8c7ff");
        helpers.addShake(0.14, 2.0);
        helpers.buzz(14);
      }
      dog.frostWaves.splice(i, 1);
      continue;
    }
    if (fw.life > 3.2 || fw.x < DOG_ARENA.x0 - 20 || fw.x > DOG_ARENA.x1 + 20) dog.frostWaves.splice(i, 1);
  }

  // Step thrown snowballs & phase escalation beats!
  for (let i = dog.snowballs.length - 1; i >= 0; i--) {
    const sb = dog.snowballs[i];
    sb.trail.push({ x: sb.x, y: sb.y });
    if (sb.trail.length > (sb.mega ? 8 : 5)) sb.trail.shift();
    sb.vy += (sb.mega ? 115 : sb.charged ? 140 : 172) * dt;
    sb.x += sb.vx * dt;
    sb.y += sb.vy * dt;

    if (Math.hypot(sb.x - dog.dogX, sb.y - (dog.dogY - 26)) < (sb.mega ? 42 : 34)) {
      dog.snowballs.splice(i, 1);
      const wasMidAir = dog.dogState === "leap";
      const wasWindup = dog.dogState === "windup" || dog.dogState === "leap_windup" || dog.dogState === "howl_windup";
      const wasExposed = dog.exposedWindow > 0;
      const isCrit = sb.mega || wasMidAir || wasExposed;
      const dmg = sb.mega ? 3 : (wasMidAir || wasExposed) ? 2 : 1;

      dog.bravery = Math.max(0, dog.bravery - dmg);
      dog.exposedWindow = 0;
      dog.dogY = DOG_ARENA.groundY;
      dog.dogState = dog.bravery <= 0 ? "flee" : "stunned";
      dog.stateTimer = dog.bravery <= 0 ? 2.4 : isCrit ? 1.0 : 0.72;
      dog.dogX = Math.min(DOG_ARENA.x1 - 24, Math.max(DOG_ARENA.x0 + 24, dog.dogX + (sb.vx >= 0 ? (isCrit ? 34 : 20) : (isCrit ? -34 : -20))));

      helpers.addShake(isCrit ? 0.25 : 0.14, isCrit ? 3.4 : 1.8);
      helpers.hitstop?.(isCrit ? 0.08 : 0.04);
      helpers.buzz(isCrit ? [22, 18, 28] : 14);
      audio.playSnowHit?.(isCrit);
      addShockRing(dog, dog.dogX, dog.dogY - 24, isCrit ? 36 : 20, sb.mega ? "#fad672" : "#c9ebf2");
      spawnSnowBurst(dog, dog.dogX, dog.dogY - 26, isCrit ? 16 : 10, isCrit, sb.mega ? "gold" : "snow");

      if (sb.mega) {
        addPopup(dog, dog.dogX, dog.dogY - 64, "-3 MEGA!", "#fad672");
        if (dog.heroGuard < DOG_ARENA.maxGuard) dog.heroGuard += 1;
      } else if (wasMidAir) {
        addPopup(dog, dog.dogX, dog.dogY - 64, "-2 AIR!", "#fad672");
      } else if (wasExposed) {
        addPopup(dog, dog.dogX, dog.dogY - 62, "-2 COUNTER!", "#fad672");
      } else if (wasWindup) {
        addPopup(dog, dog.dogX, dog.dogY - 60, "INTERRUPT!", "#c9ebf2");
        if (dog.heroGuard < DOG_ARENA.maxGuard) dog.heroGuard += 1;
        if (dog.looseBalls.length < 3) {
          dog.looseBalls.push({ x: dog.dogX, y: DOG_ARENA.groundY - 20, vx: (player.x < dog.dogX ? -1 : 1) * 78, vy: -115, life: 0 });
        }
      } else {
        addPopup(dog, dog.dogX, dog.dogY - 56, "-1", "#fff4e2");
      }

      // Dramatic Phase 2 Enrage & Phase 3 Heroic Dash-Parry Showpieces!
      if (dog.bravery > 0 && dog.bravery <= 6 && !dog.phase2Triggered) {
        dog.phase2Triggered = true;
        dog.phase = 2;
        dog.phaseFlash = 0.65;
        dog.phaseBanner = "PHASE II - BLIZZARD FURY!";
        dog.phaseBannerTimer = 2.0;
        dog.dogState = "roar";
        dog.stateTimer = 0.95;
        triggerHeroMove(dog, "spin", 0.65);
        addSlashArc(dog, dog.heroX, DOG_ARENA.groundY - 24, 1, "spin", "#fad672");
        addShockRing(dog, dog.heroX, DOG_ARENA.groundY - 22, 42, "#fad672");
        dog.heroLine = "Whoa - wind's picking up! Let me clear the snow!";
        audio.playHowlWarning?.();
      } else if (dog.bravery > 0 && dog.bravery <= 3 && !dog.phase3Triggered) {
        dog.phase3Triggered = true;
        dog.phase = 3;
        dog.phaseFlash = 0.85;
        dog.phaseBanner = "FINAL STAND - FINISH HIM!";
        dog.phaseBannerTimer = 2.2;
        const target = Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 54, dog.dogX - 42));
        triggerHeroMove(dog, "thrust", 0.44, target);
        addSlashArc(dog, target + 16, DOG_ARENA.groundY - 24, 1, "thrust", "#fad672");
        addShockRing(dog, dog.dogX, DOG_ARENA.groundY - 24, 48, "#fad672");
        dog.exposedWindow = 2.1;
        dog.stateTimer = 2.1;
        dog.heroLine = "NOW! I drove him back - hit him with everything!";
        helpers.hitstop?.(0.09);
        audio.playBroomBlock?.();
      } else if (dog.bravery <= 0) {
        dog.defeated = true;
        dog.fleeTimer = 2.4;
        dog.injuryState = "waiting";
        dog.injuryTimer = 0;
        dog.heroLine = "Phew! He bolted into the trees... ouch, scraped my hand on that last block.";
        helpers.showWhisper("R. scraped his hand protecting you! Walk over or press [E] to patch him up.", 4.6);
        audio.playFirework?.();
      } else if (wasMidAir || sb.mega) {
        dog.heroLine = "WHOA! What a shot! He definitely felt that one!";
      } else {
        dog.heroLineIdx = (dog.heroLineIdx + 1) % HERO_GUARD_LINES.length;
        dog.heroLine = HERO_GUARD_LINES[dog.heroLineIdx];
      }
      continue;
    }
    if (sb.y > DOG_ARENA.groundY + 12 || sb.x < DOG_ARENA.x0 - 40 || sb.x > DOG_ARENA.x1 + 40) dog.snowballs.splice(i, 1);
  }

  dog.stateTimer -= dt;
  dog.dogDir = dog.dogX >= player.x ? -1 : 1;

  if (dog.dogState === "roar") {
    if (dog.stateTimer <= 0) chooseNextAttack(dog);
  } else if (dog.dogState === "feint") {
    const u = Math.min(1, (0.44 - Math.max(0, dog.stateTimer)) / 0.44);
    dog.dogX = dog.feintStartX + (dog.feintTargetX - dog.feintStartX) * easeOutCubic(u);
    dog.dogY = DOG_ARENA.groundY - Math.sin(u * Math.PI) * 14;
    if (dog.stateTimer <= 0) {
      dog.dogY = DOG_ARENA.groundY;
      dog.dogState = "windup";
      dog.stateTimer = 0.72;
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 58, "FAKE OUT!", "#f26b4a");
    }
  } else if (dog.dogState === "windup") {
    dog.kickTimer -= dt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.2;
      dog.puffs.push({ x: dog.dogX - dog.dogDir * 16, y: DOG_ARENA.groundY - 2, vx: -dog.dogDir * (22 + Math.random() * 14), vy: -18 - Math.random() * 16, t: 0, maxLife: 0.34, kind: "snow" });
    }
    if (dog.stateTimer <= 0) {
      dog.dogState = "charge";
      dog.stateTimer = 1.65;
    }
  } else if (dog.dogState === "charge") {
    dog.runPhase += dt * (dog.phase >= 2 ? 15.5 : 13.5);
    dog.dogX += dog.dogDir * (dog.phase === 3 ? 148 : dog.phase === 2 ? 132 : 118) * dt;
    dog.kickTimer -= dt;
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
      dog.stateTimer = 1.6;
      dog.exposedWindow = 1.6;
      dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX + pushDir * 64));
      helpers.addShake(0.24, 3.0);
      helpers.hitstop?.(0.065);
      helpers.buzz(22);
      audio.playBroomBlock?.();
      addShockRing(dog, dog.blockSparkX, DOG_ARENA.groundY - 22, 30, "#fad672");
      spawnSnowBurst(dog, dog.blockSparkX, DOG_ARENA.groundY - 22, 12, true, "snow");
      addPopup(dog, dog.blockSparkX, DOG_ARENA.groundY - 50, parryKind === "thrust" ? "PARRY! 2X!" : "SWEEP! 2X!", "#fad672");
      if (dog.heroGuard <= 0) {
        dog.heroWindedTimer = 2.0;
        dog.heroLine = "Arms are burning - cover me a second!";
        addPopup(dog, dog.heroX, DOG_ARENA.groundY - 58, "R. WINDED!", "#f26b4a");
      } else {
        dog.heroLine = "Blocked! He's wide open - throw now for 2x!";
      }
    } else if (Math.abs(dog.dogX - player.x) < 22 && player.onGround) {
      player.vx = dog.dogDir * 116;
      player.vy = -88;
      dog.dogState = "stunned";
      dog.stateTimer = 0.85;
      dog.dogX += -dog.dogDir * 52;
      dog.heroLine = "Whoa! Right behind me again!";
      addPopup(dog, player.x, player.y - 36, "BACK!", "#f26b4a");
      helpers.buzz(18);
    }
    if (dog.stateTimer <= 0) chooseNextAttack(dog);
  } else if (dog.dogState === "leap_windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "leap";
      dog.leapStartX = dog.dogX;
      dog.leapTargetX = Math.max(DOG_ARENA.x0 + 34, Math.min(DOG_ARENA.x1 - 34, player.x + (player.x > dog.dogX ? -14 : 14)));
      dog.leapDuration = 0.72;
      dog.leapElapsed = 0;
      spawnSnowBurst(dog, dog.dogX, DOG_ARENA.groundY - 4, 8, false, "snow");
      audio.playDash?.();
      // R. launches an athletic SKY INTERCEPT VAULT right after him!
      if (dog.heroWindedTimer <= 0) {
        const meetX = (dog.leapStartX + dog.leapTargetX) * 0.5;
        triggerHeroMove(dog, "vault", 0.58, meetX);
      }
    }
  } else if (dog.dogState === "leap") {
    dog.leapElapsed += dt;
    const u = Math.min(1, dog.leapElapsed / dog.leapDuration);
    dog.dogX = dog.leapStartX + (dog.leapTargetX - dog.leapStartX) * u;
    dog.dogY = DOG_ARENA.groundY - Math.sin(u * Math.PI) * 68;
    // Dramatic mid-air broom intercept deflect!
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
      spawnSnowBurst(dog, dog.dogX, DOG_ARENA.groundY - 4, 12, true, "snow");
      helpers.addShake(0.22, 2.8);
      audio.playLand?.("snow", 1);
      if (Math.abs(dog.dogX - player.x) < 28 && player.onGround) {
        player.vx = (player.x >= dog.dogX ? 1 : -1) * 124;
        player.vy = -105;
        addPopup(dog, player.x, player.y - 36, "POUNCED!", "#f26b4a");
      }
      dog.dogState = "stunned";
      dog.stateTimer = 1.25;
      dog.exposedWindow = 1.25;
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 62, "OPEN! 2X", "#fad672");
    }
  } else if (dog.dogState === "howl_windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "howl";
      dog.stateTimer = 0.9;
      audio.playHowlWarning?.();
      dog.frostWaves.push({ x: dog.dogX + dog.dogDir * 24, vx: dog.dogDir * 145, life: 0 });
      dog.frostWaves.push({ x: dog.dogX + dog.dogDir * 70, vx: dog.dogDir * 168, life: 0 });
      if (dog.heroWindedTimer <= 0) {
        triggerHeroMove(dog, "spin", 0.62);
        addSlashArc(dog, dog.heroX, DOG_ARENA.groundY - 24, 1, "spin", "#c9ebf2");
      }
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 64, "JUMP / [U]!", "#a8c7ff");
    }
  } else if (dog.dogState === "howl") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "stunned";
      dog.stateTimer = 0.95;
      dog.exposedWindow = 0.95;
    }
  } else if (dog.dogState === "stunned") {
    if (dog.stateTimer <= 0) chooseNextAttack(dog);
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
  const fullRatio = dr.golden ? 1 : dr.stock / dr.maxStock;
  const moundH = dr.stock <= 0 && !dr.golden ? 4 : Math.round(7 + fullRatio * 5);
  const moundW = dr.golden ? 30 : 26;
  const halfW = Math.floor(moundW / 2);

  if (dr.golden) {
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
  ctx.fillStyle = dr.golden ? "#f8e7b4" : "#c9ebf2";
  ctx.fillRect(sx - halfW + 1, groundY - 4, moundW - 2, 4);
  ctx.fillRect(sx - halfW + 4, groundY - moundH + 2, moundW - 8, moundH - 2);
  ctx.fillStyle = dr.golden ? "#fff9e0" : "#fff4e2";
  ctx.fillRect(sx - halfW + 5, groundY - moundH + 2, moundW - 12, Math.max(2, moundH - 5));
  ctx.fillRect(sx - halfW + 8, groundY - moundH, moundW - 16, 2);

  if (dr.golden) {
    drawPixelStar(ctx, sx, Math.round(groundY - moundH - 7 + Math.sin(time * 4.5) * 2), "#fad672");
  } else if (dr.stock > 0) {
    for (let i = 0; i < dr.stock; i++) {
      const px = sx - (dr.stock - 1) * 3 + i * 6;
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(px - 1, groundY - 4, 3, 2);
    }
  }
}

// Fluid multi-angle martial-arts bo-staff broomstick renderer with smooth eased poses & ribbon shimmer!
function drawGuardianBroom(ctx, dog, time) {
  const winded = dog.heroWindedTimer > 0;
  const move = dog.heroMove || "ready";
  const u = Math.min(1, dog.heroMoveT / Math.max(0.05, dog.heroMoveDur));

  let tx = 8;
  let ty = -20;
  let ang = -0.34 + Math.sin(time * 3.8) * 0.08;

  if (winded) {
    tx = 10; ty = -13; ang = 1.05;
  } else if (move === "sweep") {
    // Wide 190-deg overhead-to-snow crescent parry!
    const sweepEased = easeOutCubic(u);
    ang = -2.0 + sweepEased * 3.35;
    tx = 10 + Math.sin(u * Math.PI) * 5;
    ty = -21;
  } else if (move === "spin") {
    // Blazing 720-deg two-handed whirlwind bo-staff spin!
    ang = u * Math.PI * 4.2;
    tx = 4;
    ty = -23;
  } else if (move === "thrust") {
    // Snap forward horizontal spear-thrust!
    const ext = Math.sin(u * Math.PI);
    tx = 8 + ext * 11;
    ty = -20;
    ang = 1.48;
  } else if (move === "vault") {
    // Dynamic airborne overhead spin-slam!
    ang = -1.2 + u * Math.PI * 2.5;
    tx = 7;
    ty = -24;
  }

  ctx.save();
  ctx.translate(Math.round(tx), Math.round(ty));
  ctx.rotate(ang);
  // Crisp #1b1224 outlined ashwood bo-staff shaft!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -18, 5, 33);
  ctx.fillStyle = "#5c342e";
  ctx.fillRect(-1, -17, 3, 31);
  ctx.fillStyle = "#965840";
  ctx.fillRect(-1, -17, 1, 31);
  // Brass ferrule collar + leather hand wraps!
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-1, -6, 3, 2);
  ctx.fillRect(-1, 5, 3, 2);
  // Bound golden straw bristles + crimson wrap cord!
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

// Smooth multi-segment tapered crescent/whirlwind/thrust energy ribbons!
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
      // Counter-rotating golden whirlwind energy rings!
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
      // Wide tapered crescent parry slash ribbon!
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

// Rest lantern & leaned guardian broom beside R. after the fight (R. stays right here waving!).
function drawRestLanternAndBroom(ctx, restX, groundY, camX, time) {
  const rx = Math.round(restX - camX);
  // Warm flickering brass camp lantern neatly to R.'s left (completely clear of East snowdrift!).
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

  // Guardian broom planted neatly at a slight diagonal behind R.!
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

export function drawDogBoss(ctx, dog, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText = null) {
  if (!dog) return;

  // Dynamic arena blizzard streaks (intensifies across Phases 1 -> 2 -> 3!).
  if (dog.active && !dog.defeated) {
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

  // 3 interactive snowdrift mounds inside the arena!
  if (player && player.x > DOG_ARENA.x0 - 200 && player.x < DOG_ARENA.x1 + 200) {
    for (const dr of dog.drifts) drawSnowDrift(ctx, dr, camX, time, DOG_ARENA.groundY);
    if (dog.active && !dog.defeated && (dog.ammo < DOG_ARENA.maxAmmo || !dog.megaReady)) {
      const dr = findNearestDrift(dog, player.x, 42);
      if (dr && (dr.golden ? !dog.megaReady : dog.ammo < DOG_ARENA.maxAmmo)) {
        drawWorldPrompt(dr.x, DOG_ARENA.groundY - 22, dr.golden ? "E GOLDEN!" : "E SCOOP", 3);
      }
    }
  }

  // Resting lantern & leaned broomstick once battle ends!
  if (dog.injuryState === "resting") {
    drawRestLanternAndBroom(ctx, DOG_ARENA.restX, DOG_ARENA.groundY, camX, time);
  }

  // Loose bonus snowballs dropped on interrupts!
  for (const lb of dog.looseBalls) {
    drawOutlinedSnowball(ctx, Math.round(lb.x - camX), Math.round(lb.y + Math.sin(time * 7 + lb.x) * 1.5), 7, false);
  }

  // Teamwork golden guard tether connecting R. & Poppy!
  if (dog.active && !dog.defeated && dog.teamworkLink && player) {
    const px = Math.round(player.x - camX);
    const hx = Math.round(dog.heroX - camX);
    ctx.fillStyle = "rgba(250, 214, 114, 0.56)";
    const startX = Math.min(px, hx);
    const span = Math.abs(hx - px);
    for (let dx = 4; dx < span - 4; dx += 6) ctx.fillRect(startX + dx, DOG_ARENA.groundY - 2, 3, 2);
  }

  // Expanding shockwave rings!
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

  // Snow puffs & golden guard sparks!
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

  // Telegraph lanes & leap arc preview!
  if (dog.active && !dog.defeated) {
    if (dog.dogState === "windup") {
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

  // Sliding frost shockwaves!
  for (const fw of dog.frostWaves) {
    const wx = Math.round(fw.x - camX);
    const wy = DOG_ARENA.groundY;
    ctx.fillStyle = "#1b1224"; ctx.fillRect(wx - 7, wy - 14, 14, 14);
    ctx.fillStyle = "#7fb2d9"; ctx.fillRect(wx - 6, wy - 13, 12, 12);
    ctx.fillStyle = "#c9ebf2"; ctx.fillRect(wx - 4, wy - 12, 8, 5);
    ctx.fillStyle = "#fff4e2"; ctx.fillRect(wx - 2, wy - 11, 4, 2);
  }

  // Fierce Courtyard Guard Hound!
  const showDog = !dog.defeated || dog.fleeTimer > 0;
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
        drawPixelBadge(ctx, dx, Math.round(dog.dogY - 60), "GRRR!", "#f26b4a", drawPixelText);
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
  if (dog.active && !dog.defeated && dog.charging && player && (dog.ammo > 0 || dog.megaReady)) {
    const useMega = dog.megaReady;
    const dir = dog.dogX >= player.x ? 1 : -1;
    const speedBase = useMega ? 290 : 228 + dog.chargeTime * 86;
    const vx = dir * speedBase * (dog.teamworkLink ? 1.15 : 1.0);
    const vy = useMega ? -40 : -56 + dog.chargeTime * 18;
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
    const p = 1 - dog.scoopAnim / dog.scoopDur; // 0..1
    const px = Math.round(player.x - camX);
    const dir = player.facing >= 0 ? 1 : -1;
    if (p < 0.34) {
      // Beat 1: Dip hands deep into snowdrift scooping!
      const u = p / 0.34;
      const sx = Math.round(px + dir * (10 + (1 - u) * 3));
      const sy = Math.round(DOG_ARENA.groundY - 3 - u * 11);
      drawOutlinedSnowball(ctx, sx, sy, 6, dog.scoopGolden);
    } else if (p < 0.72) {
      // Beat 2: Rotating & patting snowball neatly between both mittens!
      const u = (p - 0.34) / 0.38;
      const sx = Math.round(px + dir * 10);
      const sy = Math.round(DOG_ARENA.groundY - 14 - u * 8 + Math.sin(u * Math.PI * 3) * 1.5);
      drawOutlinedSnowball(ctx, sx, sy, Math.round(6 + u * 4), dog.scoopGolden);
      drawPixelStar(ctx, sx + (Math.sin(u * 12) > 0 ? 5 : -5), sy - 3, dog.scoopGolden ? "#fad672" : "#c9ebf2");
    } else {
      // Beat 3: Pop cleanly in a tiny arc into Poppy's side satchel!
      const u = (p - 0.72) / 0.28;
      const sx = Math.round(px + dir * (10 - u * 14));
      const sy = Math.round(DOG_ARENA.groundY - 22 - Math.sin(u * Math.PI) * 10);
      drawOutlinedSnowball(ctx, sx, sy, 7, dog.scoopGolden);
    }
  }

  // Empty-ammo pointer guiding Poppy to nearest ready snowdrift!
  if (dog.active && !dog.defeated && dog.ammo === 0 && !dog.megaReady && player) {
    const dr = findNearestDrift(dog, player.x, 380);
    if (dr && Math.abs(dr.x - player.x) > 36) {
      drawPixelBadge(ctx, Math.round(player.x - camX), Math.round(player.y - 62), dr.x < player.x ? "<- DRIFT" : "DRIFT ->", "#f26b4a", drawPixelText);
    }
  }

  // Outlined pixel snowballs + trails!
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
  if (imgs.companion) {
    for (const tr of dog.heroTrail) {
      const a = Math.max(0, 1 - tr.life / tr.maxLife) * 0.36;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
      ctx.scale(tr.dir, 1);
      ctx.drawImage(imgs.companion, tr.frame * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
  }

  // R. ALWAYS stays visible during fight, waiting, healing, AND resting beside the overlook lantern!
  const showHero = dog.active || dog.defeated;
  if (showHero) {
    const hx = Math.round(dog.heroX - camX);
    const hy = Math.round(DOG_ARENA.groundY + (dog.heroJumpY || 0));
    const faceDir = dog.defeated
      ? (player && player.x >= dog.heroX ? 1 : -1)
      : (dog.dogX >= dog.heroX ? 1 : -1);
    const stumbleY = dog.heroStumble > 0 ? Math.round(Math.sin(dog.heroStumble * 20) * 2) : 0;
    const waveNow = dog.injuryState === "resting" && player && Math.abs(player.x - dog.heroX) < 72 && Math.sin(time * 2.2) > 0.25;
    const frame = dog.injuryState === "waiting"
      ? 6
      : dog.injuryState === "healing"
        ? (dog.bandaidGiven ? 3 : 4)
        : dog.injuryState === "resting"
          ? (dog.heroMoving ? (Math.floor(time * 8) % 2 === 0 ? 1 : 2) : waveNow ? 3 : 0)
          : dog.heroWindedTimer > 0
            ? 4
            : dog.heroMove === "thrust"
              ? 2
              : dog.heroMove === "vault" || dog.heroMove === "spin"
                ? 3
                : dog.heroStumble > 0.25
                  ? 2
                  : dog.heroMoving
                    ? (Math.floor(time * 10) % 2 === 0 ? 1 : 2)
                    : 0;

    // Ground contact shadow beneath R. when leaping during spin/vault!
    if (dog.heroJumpY < -2) {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#19213c";
      ctx.fillRect(hx - 10, DOG_ARENA.groundY - 2, 20, 3);
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.translate(hx, hy + stumbleY);
    ctx.scale(faceDir, 1);
    if (dog.heroLean) ctx.rotate(dog.heroLean);
    // Flowing crimson heroic scarf whipping behind R.'s neck during combat moves!
    if (!dog.defeated || dog.injuryState === "resting") {
      const whip = dog.heroMove !== "ready" ? 8 : dog.heroMoving ? 5 : 2;
      const flutter = Math.round(Math.sin(time * (dog.heroMove !== "ready" ? 18 : 6)) * 2);
      ctx.fillStyle = "#b82933";
      ctx.fillRect(-10 - whip, -24 + flutter, 6 + whip, 2);
      ctx.fillStyle = "#f26b4a";
      ctx.fillRect(-11 - whip, -23 + flutter, 4, 2);
    }
    if (imgs.companion) ctx.drawImage(imgs.companion, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    if (!dog.defeated) drawGuardianBroom(ctx, dog, time);
    if (dog.bandaidGiven) {
      ctx.fillStyle = "#f2c6a0"; ctx.fillRect(3, -25, 5, 3);
      ctx.fillStyle = "#d83e3b"; ctx.fillRect(5, -24, 1, 1);
    }
    ctx.restore();

    if (!dog.defeated) {
      for (let gi = 0; gi < DOG_ARENA.maxGuard; gi++) {
        const px = hx - 9 + gi * 7;
        ctx.fillStyle = "#1b1224"; ctx.fillRect(px, DOG_ARENA.groundY + 2, 5, 4);
        ctx.fillStyle = gi < dog.heroGuard ? "#fad672" : "#443248"; ctx.fillRect(px + 1, DOG_ARENA.groundY + 3, 3, 2);
      }
    }

    if (dog.injuryState === "waiting") {
      drawWorldPrompt(dog.heroX, hy - 48, "E PATCH UP R.", 4);
    }
    if (dog.injuryState === "healing") {
      const px = player ? Math.round(player.x - camX) : hx - 26;
      const mx = Math.round((hx + px) * 0.5);
      const my = hy - 22;
      const glow = ctx.createRadialGradient(hx, hy - 20, 6, hx, hy - 20, 56);
      glow.addColorStop(0, "rgba(250, 214, 114, 0.42)");
      glow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(hx - 60, hy - 74, 120, 100);
      if (dog.injuryTimer < 2.2) {
        ctx.fillStyle = "#1b1224"; ctx.fillRect(mx - 8, my - 5, 16, 12);
        ctx.fillStyle = "#fff9ee"; ctx.fillRect(mx - 7, my - 4, 14, 10);
        ctx.fillStyle = "#d83e3b"; ctx.fillRect(mx - 1, my - 2, 2, 6); ctx.fillRect(mx - 3, my, 6, 2);
        const u = Math.min(1, dog.injuryTimer / 1.9);
        for (let bi = 0; bi < 10; bi++) {
          const ang = u * Math.PI * 5 + bi * 0.62;
          ctx.fillStyle = bi % 2 === 0 ? "#fff9ee" : "#f8bcc8";
          ctx.fillRect(Math.round(hx + Math.cos(ang) * (15 - u * 5)), Math.round(hy - 20 + Math.sin(ang) * 8), 3, 2);
        }
        const bx = Math.round(mx + ((hx + 3) - mx) * u);
        const by = Math.round(my + ((hy - 25) - my) * u - Math.sin(u * Math.PI) * 14);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(bx - 5, by - 3, 10, 6);
        ctx.fillStyle = "#f2c6a0"; ctx.fillRect(bx - 4, by - 2, 8, 4);
        ctx.fillStyle = "#d83e3b"; ctx.fillRect(bx - 1, by - 1, 2, 2);
      } else {
        const hu = Math.min(1, (dog.injuryTimer - 1.9) / 2.6);
        for (let hi = 0; hi < 5; hi++) {
          const ax = Math.round((hx + px) * 0.5 + (hi - 2) * 11 + Math.sin(hu * 5 + hi) * 3);
          const ay = Math.round(hy - 32 - hu * 26 - (hi % 2) * 5);
          ctx.fillStyle = hi % 2 === 0 ? "#d83e3b" : "#fad672";
          ctx.fillRect(ax - 2, ay, 2, 2); ctx.fillRect(ax + 1, ay, 2, 2);
          ctx.fillRect(ax - 1, ay + 1, 3, 2); ctx.fillRect(ax, ay + 3, 1, 1);
        }
      }
    }

    if (activeBubbles && dog.heroLine) {
      activeBubbles.push({
        name: heroName || "R.",
        text: dog.heroLine,
        screenX: hx,
        headY: dog.injuryState === "waiting" ? hy - 84 : hy - 70,
        dist: 0,
        priority: -2,
      });
    }
  }

  // Smooth curved martial-arts slash ribbons & Poppy throw arcs!
  drawSlashArcs(ctx, dog.slashArcs, camX);

  // Brief impact star burst when R. parries Barkus!
  if (dog.blockSparkTimer > 0) {
    const bx = Math.round(dog.blockSparkX - camX);
    const by = DOG_ARENA.groundY - 22;
    drawPixelStar(ctx, bx, by, "#fad672");
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(bx - 1, by - 5, 3, 1); ctx.fillRect(bx - 1, by + 5, 3, 1);
    ctx.fillRect(bx - 6, by - 1, 1, 3); ctx.fillRect(bx + 6, by - 1, 1, 3);
  }

  // Dramatic floating phase banner (PHASE I / II / FINAL STAND) & combat popups!
  if (dog.phaseBannerTimer > 0 && dog.phaseBanner && drawPixelText) {
    const a = Math.min(1, dog.phaseBannerTimer * 2);
    ctx.globalAlpha = a;
    drawPixelBadge(ctx, Math.round(virtualW * 0.5), 62, dog.phaseBanner, dog.phase === 3 ? "#fad672" : dog.phase === 2 ? "#f26b4a" : "#c9ebf2", drawPixelText);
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
