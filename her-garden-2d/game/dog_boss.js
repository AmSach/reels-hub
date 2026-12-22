// Strategic 2-Person Team Boss Encounter: "Barkus the Fierce Courtyard Hound"
// Located on the flat snowy Glasshouse overlook (x = 10340..10720, groundY = 192).
// Zero violence, deep teamwork & rhythm:
//   1. Gather snowballs from 3 snowdrift mounds ([E] or crouch [S] to scoop, max 5).
//      Forward East Drift spawns a Golden Frost charge -> 3-dmg Mega Snowball!
//   2. Tap [F]/[E] for quick throws, or hold [F] to charge a fast flat throw with aim arc.
//   3. Standing behind R. grants TEAMWORK GUARD (+15% throw speed + golden trail).
//   4. Barkus rotates 3 telegraphed attacks:
//        - Low Lunge (R. broomstick blocks it -> EXPOSED! 2x counter window)
//        - High Pounce (leaps over R.! Dash away or hit mid-air for 2x AIR INTERCEPT!)
//        - Howl Frost Waves (jump [Space] or open umbrella [U] to clear!)
//   5. Interrupting windup drops a bonus loose snowball & restores +1 guard shield to R.
//   6. Post-fight role reversal: Poppy patches up R.'s scraped hand for Acts VII & VIII!

export const DOG_ARENA = {
  x0: 10340,
  x1: 10720,
  groundY: 192,
  maxBravery: 10,
  maxAmmo: 5,
  maxGuard: 3,
};

const HERO_GUARD_LINES = [
  "Behind me! Scoop snow [E/S] and toss [F]!",
  "Got him! I'm not letting him get a step closer!",
  "Nice hit! Grab the gold drift when he backs off!",
  "Broomstick wall holding strong - aim when he staggers!",
];

function createSnowDrifts() {
  return [
    { id: "west", x: 10396, stock: 3, maxStock: 3, regrow: 0, golden: false, goldenTimer: 0, pulse: 0 },
    { id: "mid", x: 10508, stock: 3, maxStock: 3, regrow: 0, golden: false, goldenTimer: 0, pulse: 1.4 },
    { id: "east", x: 10622, stock: 2, maxStock: 2, regrow: 0, golden: true, goldenTimer: 0, pulse: 2.8 },
  ];
}

export function createDogBoss() {
  return {
    active: false,
    defeated: false,
    dogX: 10680,
    dogY: DOG_ARENA.groundY,
    dogDir: -1,
    dogState: "idle", // idle | windup | charge | leap_windup | leap | howl_windup | howl | stunned | flee
    stateTimer: 0,
    leapStartX: 10680,
    leapTargetX: 10440,
    leapDuration: 0.72,
    leapElapsed: 0,
    attackCount: 0,
    exposedWindow: 0, // >0 means R. blocked or player stunned -> 2x COUNTER damage!
    howlSent: false,
    runPhase: 0,
    kickTimer: 0,
    blockSparkTimer: 0,
    blockSparkX: 0,
    bravery: DOG_ARENA.maxBravery,
    // Snowball satchel & gathering state!
    ammo: 3,
    megaReady: false,
    drifts: createSnowDrifts(),
    looseBalls: [],
    scoopAnim: 0,
    scoopCd: 0,
    throwAnim: 0,
    throwDir: 1,
    charging: false,
    chargeTime: 0,
    // R. guard stamina & winded window (so Poppy protects R. too!)
    heroX: 10536,
    heroPrevX: 10536,
    heroMoving: false,
    heroSwing: 0,
    heroStumble: 0,
    heroGuard: DOG_ARENA.maxGuard,
    heroGuardRegen: 0,
    heroWindedTimer: 0,
    teamworkLink: false,
    heroLine: HERO_GUARD_LINES[0],
    heroLineIdx: 0,
    patrolClock: 0,
    // Projectiles, frost shockwaves, particles & floating combat popups!
    snowballs: [],
    frostWaves: [],
    throwCd: 0,
    puffs: [],
    popups: [],
    // Post-fight retreat & role-reversal care scene!
    fleeTimer: 0,
    injuryState: "none",
    injuryTimer: 0,
    bandaidGiven: false,
    celebrateTimer: 0,
  };
}

function addPopup(dog, x, y, text, color = "#fff4e2") {
  dog.popups.push({ x, y, text, color, life: 0, maxLife: 0.95 });
}

function spawnSnowBurst(dog, x, y, count, withSparks = false, colorBias = "snow") {
  for (let pi = 0; pi < count; pi++) {
    dog.puffs.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 118,
      vy: -34 - Math.random() * 64,
      t: 0,
      maxLife: 0.42 + Math.random() * 0.28,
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

export function scoopFromDrift(dog, player, audio) {
  if (!dog || !dog.active || dog.defeated || dog.scoopCd > 0) return false;
  const dr = findNearestDrift(dog, player.x, 42);
  if (!dr) return false;
  if (dog.ammo >= DOG_ARENA.maxAmmo && (!dr.golden || dog.megaReady)) return false;

  dog.scoopCd = 0.34;
  dog.scoopAnim = 0.28;
  player.scaleX = 1.22;
  player.scaleY = 0.78;
  player.pickupTimer = 0.22;

  if (dr.golden) {
    dr.golden = false;
    dr.goldenTimer = 7.2;
    dr.stock = Math.max(0, dr.stock - 1);
    if (dr.stock <= 0) dr.regrow = 3.2;
    dog.megaReady = true;
    dog.ammo = Math.min(DOG_ARENA.maxAmmo, dog.ammo + 2);
    addPopup(dog, player.x, player.y - 42, "MEGA READY!", "#fad672");
    spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 6, 10, true, "gold");
    audio.playSnowScoop?.(true);
    return true;
  }

  dr.stock = Math.max(0, dr.stock - 1);
  if (dr.stock <= 0) dr.regrow = 2.6;
  const gain = Math.min(2, DOG_ARENA.maxAmmo - dog.ammo);
  dog.ammo += gain;
  addPopup(dog, player.x, player.y - 38, `+${gain} SNOW`, "#c9ebf2");
  spawnSnowBurst(dog, dr.x, DOG_ARENA.groundY - 5, 6, false, "snow");
  audio.playSnowScoop?.(false);
  return true;
}

export function throwPlayerSnowball(dog, player, audio, chargeFrac = 0) {
  if (!dog || !dog.active || dog.defeated || dog.dogState === "flee" || dog.throwCd > 0) return false;

  // Smart fallback: if satchel empty while standing on a snowdrift, pack snow immediately!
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

  if (useMega) {
    dog.megaReady = false;
  } else {
    dog.ammo = Math.max(0, dog.ammo - 1);
  }

  dog.throwCd = useMega ? 0.42 : 0.27;
  dog.throwAnim = 0.25;
  dog.throwDir = dir;
  player.facing = dir;
  player.scaleX = useMega ? 1.24 : 1.14;
  player.scaleY = useMega ? 0.84 : 0.90;
  player.vx -= dir * (useMega ? 48 : 22);

  const speedBase = useMega ? 276 : 222 + clampedCharge * 86;
  const speed = speedBase * (boosted ? 1.14 : 1.0);
  const liftY = useMega ? -44 : -58 + clampedCharge * 18;
  const spawnX = player.x + dir * 12;
  const spawnY = player.y - 22;

  dog.snowballs.push({
    x: spawnX,
    y: spawnY,
    vx: dir * speed,
    vy: liftY,
    mega: useMega,
    charged: !useMega && clampedCharge >= 0.5,
    boosted,
    damage: useMega ? 3 : 1,
    trail: [],
  });

  // Crisp mitten release puff so every throw snaps!
  for (let pi = 0; pi < (useMega ? 7 : 4); pi++) {
    dog.puffs.push({
      x: spawnX,
      y: spawnY,
      vx: dir * (18 + Math.random() * 34),
      vy: -16 - Math.random() * 20,
      t: 0,
      maxLife: 0.28 + Math.random() * 0.14,
      kind: useMega && pi % 2 === 0 ? "spark" : "snow",
    });
  }
  if (boosted && !useMega) addPopup(dog, spawnX, spawnY - 12, "ASSIST!", "#fad672");
  audio.playSnowThrow?.(useMega ? 2 : clampedCharge >= 0.5 ? 1 : 0);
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
  // Escalate variety clearly as Barkus loses bravery!
  if (dog.bravery <= 5 && dog.attackCount % 3 === 0) {
    dog.dogState = "howl_windup";
    dog.stateTimer = 0.85;
    dog.howlSent = false;
    dog.heroLine = "Howl wave incoming - jump [Space] or open umbrella [U]!";
  } else if (dog.bravery <= 7 && dog.attackCount % 2 === 0) {
    dog.dogState = "leap_windup";
    dog.stateTimer = 0.78;
    dog.heroLine = "He's coiling to leap over me - hit him mid-air!";
  } else {
    dog.dogState = "windup";
    dog.stateTimer = dog.bravery <= 4 ? 0.95 : 1.18;
  }
}

export function stepDogBoss(dog, dt, player, audio, helpers) {
  if (!dog) return;

  dog.blockSparkTimer = Math.max(0, dog.blockSparkTimer - dt);
  dog.scoopAnim = Math.max(0, dog.scoopAnim - dt);
  dog.scoopCd = Math.max(0, dog.scoopCd - dt);
  dog.throwAnim = Math.max(0, dog.throwAnim - dt);

  for (let i = dog.puffs.length - 1; i >= 0; i--) {
    const pf = dog.puffs[i];
    if (!pf) { dog.puffs.splice(i, 1); continue; }
    pf.t += dt;
    pf.x += pf.vx * dt;
    pf.y += pf.vy * dt;
    pf.vy += (pf.kind === "spark" ? 45 : 95) * dt;
    if (pf.t >= pf.maxLife) dog.puffs.splice(i, 1);
  }
  for (let i = dog.popups.length - 1; i >= 0; i--) {
    const pp = dog.popups[i];
    if (!pp) { dog.popups.splice(i, 1); continue; }
    pp.life += dt;
    pp.y -= 20 * dt;
    if (pp.life >= pp.maxLife) dog.popups.splice(i, 1);
  }

  // Animated post-fight retreat film: wary glare back, then hurried tail-tucked bolt east!
  if (dog.defeated && dog.fleeTimer > 0) {
    dog.fleeTimer = Math.max(0, dog.fleeTimer - dt);
    const elapsed = 2.4 - dog.fleeTimer;
    if (elapsed > 0.65) {
      dog.dogDir = 1;
      dog.dogX += 136 * dt;
      dog.kickTimer -= dt;
      if (dog.kickTimer <= 0) {
        dog.kickTimer = 0.09;
        dog.puffs.push({
          x: dog.dogX - 24,
          y: DOG_ARENA.groundY - 3,
          vx: -34 - Math.random() * 22,
          vy: -24 - Math.random() * 20,
          t: 0,
          maxLife: 0.36,
          kind: "snow",
        });
      }
    }
  }

  // Post-fight Role-Reversal: Poppy patches up injured R.!
  if (dog.defeated) {
    dog.charging = false;
    dog.chargeTime = 0;
    dog.frostWaves = [];
    dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.0);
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
      if (dog.injuryTimer >= 4.8) {
        dog.injuryState = "done";
        dog.celebrateTimer = 4.5;
      }
    } else if (dog.celebrateTimer > 0) {
      dog.celebrateTimer = Math.max(0, dog.celebrateTimer - dt);
      const targetHeroX = Math.max(
        DOG_ARENA.x0 + 28,
        Math.min(DOG_ARENA.x1 - 28, player.x + (player.facing >= 0 ? 28 : -28)),
      );
      const prevX = dog.heroX;
      dog.heroX += (targetHeroX - dog.heroX) * Math.min(1, dt * 4.2);
      dog.heroMoving = Math.abs(dog.heroX - prevX) > 0.25;
    }
    return;
  }

  dog.throwCd = Math.max(0, dog.throwCd - dt);
  dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.2);
  dog.heroStumble = Math.max(0, dog.heroStumble - dt * 2.8);
  dog.exposedWindow = Math.max(0, dog.exposedWindow - dt);

  const inArena = player.x >= DOG_ARENA.x0 + 20 && player.x <= DOG_ARENA.x1 - 20;
  if (!dog.active && inArena && player.x >= DOG_ARENA.x0 + 70) {
    dog.active = true;
    dog.dogState = "windup";
    dog.stateTimer = 1.35;
    dog.heroX = player.x + 34;
    helpers.addShake(0.2, 2.0);
    helpers.buzz([24, 30, 24]);
    helpers.showWhisper("Barkus! Scoop snow [E/S] at drifts, hold [F] to charge, stay behind R.!", 4.2);
    audio.playBell?.(0);
  }
  if (!dog.active) return;

  // Step hold-to-charge snowball packing!
  if (dog.charging) {
    dog.chargeTime = Math.min(1.0, dog.chargeTime + dt * 1.45);
  }

  // Step snowdrift regrowth & golden frost drift timer!
  for (const dr of dog.drifts) {
    dr.pulse += dt * 3.2;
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

  // Auto-pack snow gently while crouching [S] on any snowdrift!
  if (player.crouch && player.onGround && dog.scoopCd <= 0) {
    const nearDr = findNearestDrift(dog, player.x, 38);
    if (nearDr && (dog.ammo < DOG_ARENA.maxAmmo || (nearDr.golden && !dog.megaReady))) {
      scoopFromDrift(dog, player, audio);
    }
  }

  // Loose bonus snowballs dropped by interrupting Barkus!
  for (let i = dog.looseBalls.length - 1; i >= 0; i--) {
    const lb = dog.looseBalls[i];
    lb.life += dt;
    lb.vy += 260 * dt;
    lb.x += lb.vx * dt;
    lb.y += lb.vy * dt;
    if (lb.y >= DOG_ARENA.groundY - 4) {
      lb.y = DOG_ARENA.groundY - 4;
      lb.vy = -lb.vy * 0.25;
      lb.vx *= 0.65;
    }
    if (Math.hypot(player.x - lb.x, player.y - 14 - lb.y) < 22 && dog.ammo < DOG_ARENA.maxAmmo) {
      dog.ammo += 1;
      addPopup(dog, lb.x, lb.y - 12, "+1 FREE!", "#c9ebf2");
      audio.playSnowScoop?.(false);
      dog.looseBalls.splice(i, 1);
      continue;
    }
    if (lb.life > 7.5) dog.looseBalls.splice(i, 1);
  }

  // R. guard regeneration & winded recovery state!
  if (dog.heroWindedTimer > 0) {
    dog.heroWindedTimer = Math.max(0, dog.heroWindedTimer - dt);
    dog.heroMoving = false;
    if (dog.heroWindedTimer <= 0) {
      dog.heroGuard = DOG_ARENA.maxGuard;
      dog.heroLine = "Catching my breath - okay, broom wall is back up!";
      addPopup(dog, dog.heroX, DOG_ARENA.groundY - 48, "GUARD UP!", "#fad672");
    }
  } else if (dog.heroGuard < DOG_ARENA.maxGuard) {
    dog.heroGuardRegen += dt;
    if (dog.heroGuardRegen >= 4.2) {
      dog.heroGuardRegen = 0;
      dog.heroGuard += 1;
    }
  }

  // Expressive R. stepping: weaves dynamically between Poppy and Barkus!
  dog.patrolClock += dt;
  const towardDog = dog.dogX >= player.x ? 1 : -1;
  if (dog.heroWindedTimer <= 0) {
    const patrolShift = Math.sin(dog.patrolClock * 4.6) * 5;
    const guardTargetX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, player.x + towardDog * 32 + patrolShift));
    dog.heroPrevX = dog.heroX;
    dog.heroX += (guardTargetX - dog.heroX) * Math.min(1, dt * 8.5);
    dog.heroMoving = Math.abs(dog.heroX - dog.heroPrevX) > 0.28;
  }

  // Teamwork aura: active when Poppy stands safely behind R.'s shoulder!
  const behindR = Math.abs(player.x - dog.heroX) <= 68 && (dog.dogX - dog.heroX) * (dog.heroX - player.x) >= -12;
  dog.teamworkLink = dog.heroWindedTimer <= 0 && behindR;

  // Step active frost shockwaves (jump [Space] or umbrella [U] blocks them!).
  for (let i = dog.frostWaves.length - 1; i >= 0; i--) {
    const fw = dog.frostWaves[i];
    fw.x += fw.vx * dt;
    fw.life += dt;
    if (Math.abs(fw.x - player.x) < 16 && player.y > DOG_ARENA.groundY - 18) {
      if (player.umbrellaOpen || player.dashTimer > 0) {
        addPopup(dog, player.x, player.y - 36, "DEFLECT!", "#c9ebf2");
        spawnSnowBurst(dog, fw.x, DOG_ARENA.groundY - 12, 6, true, "snow");
        audio.playUmbrellaOpen?.();
      } else {
        player.vx = (fw.vx >= 0 ? 1 : -1) * 115;
        player.vy = -105;
        addPopup(dog, player.x, player.y - 34, "BRR!", "#a8c7ff");
        helpers.addShake(0.12, 1.8);
        helpers.buzz(14);
      }
      dog.frostWaves.splice(i, 1);
      continue;
    }
    if (fw.life > 3.2 || fw.x < DOG_ARENA.x0 - 20 || fw.x > DOG_ARENA.x1 + 20) {
      dog.frostWaves.splice(i, 1);
    }
  }

  // Step thrown snowballs & rich counter-hit rules!
  for (let i = dog.snowballs.length - 1; i >= 0; i--) {
    const sb = dog.snowballs[i];
    sb.trail.push({ x: sb.x, y: sb.y });
    if (sb.trail.length > (sb.mega ? 7 : 5)) sb.trail.shift();
    sb.vy += (sb.mega ? 120 : sb.charged ? 145 : 175) * dt;
    sb.x += sb.vx * dt;
    sb.y += sb.vy * dt;

    if (Math.hypot(sb.x - dog.dogX, sb.y - (dog.dogY - 26)) < (sb.mega ? 40 : 34)) {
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
      dog.stateTimer = dog.bravery <= 0 ? 2.4 : isCrit ? 1.08 : 0.72;
      dog.dogX = Math.min(DOG_ARENA.x1 - 24, Math.max(DOG_ARENA.x0 + 24, dog.dogX + (sb.vx >= 0 ? (isCrit ? 32 : 20) : (isCrit ? -32 : -20))));

      helpers.addShake(isCrit ? 0.24 : 0.14, isCrit ? 3.2 : 1.8);
      helpers.hitstop?.(isCrit ? 0.08 : 0.04);
      helpers.buzz(isCrit ? [22, 18, 28] : 14);
      audio.playSnowHit?.(isCrit);
      spawnSnowBurst(dog, dog.dogX, dog.dogY - 26, isCrit ? 16 : 10, isCrit, sb.mega ? "gold" : "snow");

      if (sb.mega) {
        addPopup(dog, dog.dogX, dog.dogY - 62, "-3 MEGA!", "#fad672");
        if (dog.heroGuard < DOG_ARENA.maxGuard) dog.heroGuard += 1;
      } else if (wasMidAir) {
        addPopup(dog, dog.dogX, dog.dogY - 64, "-2 AIR!", "#fad672");
      } else if (wasExposed) {
        addPopup(dog, dog.dogX, dog.dogY - 62, "-2 COUNTER!", "#fad672");
      } else if (wasWindup) {
        addPopup(dog, dog.dogX, dog.dogY - 60, "INTERRUPT!", "#c9ebf2");
        // Reward interrupting windup with a free loose snowball & +1 R. guard!
        if (dog.heroGuard < DOG_ARENA.maxGuard) dog.heroGuard += 1;
        if (dog.looseBalls.length < 3) {
          dog.looseBalls.push({ x: dog.dogX, y: DOG_ARENA.groundY - 20, vx: (player.x < dog.dogX ? -1 : 1) * 78, vy: -115, life: 0 });
        }
      } else {
        addPopup(dog, dog.dogX, dog.dogY - 56, "-1", "#fff4e2");
      }

      if (dog.bravery <= 0) {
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
    if (sb.y > DOG_ARENA.groundY + 12 || sb.x < DOG_ARENA.x0 - 40 || sb.x > DOG_ARENA.x1 + 40) {
      dog.snowballs.splice(i, 1);
    }
  }

  dog.stateTimer -= dt;
  dog.dogDir = dog.dogX >= player.x ? -1 : 1;

  if (dog.dogState === "windup") {
    dog.kickTimer -= dt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.22;
      dog.puffs.push({ x: dog.dogX - dog.dogDir * 16, y: DOG_ARENA.groundY - 2, vx: -dog.dogDir * (22 + Math.random() * 14), vy: -18 - Math.random() * 16, t: 0, maxLife: 0.34, kind: "snow" });
    }
    if (dog.stateTimer <= 0) {
      dog.dogState = "charge";
      dog.stateTimer = 1.65;
    }
  } else if (dog.dogState === "charge") {
    dog.runPhase += dt * 13.5;
    dog.dogX += dog.dogDir * (dog.bravery <= 4 ? 132 : 116) * dt;
    dog.kickTimer -= dt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.08;
      dog.puffs.push({ x: dog.dogX - dog.dogDir * 16, y: DOG_ARENA.groundY - 3, vx: -dog.dogDir * (34 + Math.random() * 24), vy: -20 - Math.random() * 22, t: 0, maxLife: 0.38, kind: "snow" });
    }
    if (dog.heroWindedTimer <= 0 && Math.abs(dog.dogX - dog.heroX) < 34) {
      dog.heroSwing = 1.0;
      dog.heroStumble = 1.0;
      dog.blockSparkTimer = 0.36;
      dog.blockSparkX = dog.heroX + (dog.dogDir < 0 ? 18 : -18);
      dog.heroX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX + dog.dogDir * 10));
      dog.heroGuard = Math.max(0, dog.heroGuard - 1);
      dog.heroGuardRegen = 0;
      dog.dogState = "stunned";
      dog.stateTimer = 1.55;
      dog.exposedWindow = 1.55;
      dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX - dog.dogDir * 60));
      helpers.addShake(0.2, 2.6);
      helpers.hitstop?.(0.055);
      helpers.buzz(22);
      audio.playBroomBlock?.();
      spawnSnowBurst(dog, dog.blockSparkX, DOG_ARENA.groundY - 22, 10, true, "snow");
      addPopup(dog, dog.blockSparkX, DOG_ARENA.groundY - 46, "BLOCKED! 2X NOW", "#fad672");
      if (dog.heroGuard <= 0) {
        dog.heroWindedTimer = 2.2;
        dog.heroLine = "Whoa, arms are tired - cover me a second!";
        addPopup(dog, dog.heroX, DOG_ARENA.groundY - 56, "R. WINDED!", "#f26b4a");
      } else {
        dog.heroLine = "Blocked! He's wide open - throw now for 2x!";
      }
    } else if (Math.abs(dog.dogX - player.x) < 22 && player.onGround) {
      player.vx = dog.dogDir * 112;
      player.vy = -85;
      dog.dogState = "stunned";
      dog.stateTimer = 0.85;
      dog.dogX += -dog.dogDir * 52;
      dog.heroLine = "Whoa! Right behind me again!";
      addPopup(dog, player.x, player.y - 36, "BACK!", "#f26b4a");
      helpers.buzz(18);
    }
    if (dog.stateTimer <= 0) {
      chooseNextAttack(dog);
    }
  } else if (dog.dogState === "leap_windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "leap";
      dog.leapStartX = dog.dogX;
      dog.leapTargetX = Math.max(DOG_ARENA.x0 + 34, Math.min(DOG_ARENA.x1 - 34, player.x + (player.x > dog.dogX ? -12 : 12)));
      dog.leapDuration = 0.72;
      dog.leapElapsed = 0;
      spawnSnowBurst(dog, dog.dogX, DOG_ARENA.groundY - 4, 8, false, "snow");
      audio.playDash?.();
    }
  } else if (dog.dogState === "leap") {
    dog.leapElapsed += dt;
    const u = Math.min(1, dog.leapElapsed / dog.leapDuration);
    dog.dogX = dog.leapStartX + (dog.leapTargetX - dog.leapStartX) * u;
    dog.dogY = DOG_ARENA.groundY - Math.sin(u * Math.PI) * 66;
    if (u >= 1) {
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
      dog.stateTimer = 1.15;
      dog.exposedWindow = 1.15;
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 62, "OPEN! 2X", "#fad672");
    }
  } else if (dog.dogState === "howl_windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "howl";
      dog.stateTimer = 0.9;
      audio.playHowlWarning?.();
      dog.frostWaves.push({ x: dog.dogX + dog.dogDir * 24, vx: dog.dogDir * 145, life: 0 });
      dog.frostWaves.push({ x: dog.dogX + dog.dogDir * 68, vx: dog.dogDir * 165, life: 0 });
      addPopup(dog, dog.dogX, DOG_ARENA.groundY - 64, "JUMP / [U]!", "#a8c7ff");
    }
  } else if (dog.dogState === "howl") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "stunned";
      dog.stateTimer = 0.95;
      dog.exposedWindow = 0.95;
    }
  } else if (dog.dogState === "stunned") {
    if (dog.stateTimer <= 0) {
      chooseNextAttack(dog);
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

// Non-interactive outlined pixel badge (never hijacks promptQueue [E]!).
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
  if (golden) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx - 1, sy - 1, 2, 2);
  }
}

function drawSnowDrift(ctx, dr, camX, time, groundY) {
  const sx = Math.round(dr.x - camX);
  if (sx < -32 || sx > 720) return;
  const fullRatio = dr.golden ? 1 : dr.stock / dr.maxStock;
  const moundH = dr.stock <= 0 && !dr.golden ? 4 : Math.round(7 + fullRatio * 5);
  const moundW = dr.golden ? 30 : 26;
  const halfW = Math.floor(moundW / 2);

  // Soft radial golden glow aura on Golden Frost drift (zero boxy rectangle!).
  if (dr.golden) {
    const a = 0.24 + 0.1 * Math.sin(dr.pulse);
    const glow = ctx.createRadialGradient(sx, groundY - moundH * 0.5, 2, sx, groundY - moundH * 0.5, 24);
    glow.addColorStop(0, `rgba(250, 214, 114, ${a.toFixed(2)})`);
    glow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, groundY - moundH * 0.5, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outlined 3-tier pixel snowdrift pile!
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

  // Stock pips right on front base edge.
  if (dr.golden) {
    const sy = Math.round(groundY - moundH - 7 + Math.sin(time * 4.5) * 2);
    drawPixelStar(ctx, sx, sy, "#fad672");
  } else if (dr.stock > 0) {
    for (let i = 0; i < dr.stock; i++) {
      const px = sx - (dr.stock - 1) * 3 + i * 6;
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(px - 1, groundY - 4, 3, 2);
    }
  }
}

function drawGuardianBroom(ctx, swingNorm, time, winded) {
  const swingAng = winded
    ? 0.95
    : swingNorm > 0
      ? -0.58 + swingNorm * 1.25
      : -0.18 + Math.sin(time * 4.4) * 0.08;
  ctx.save();
  ctx.translate(10, winded ? -15 : -21);
  ctx.rotate(swingAng);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -16, 5, 29);
  ctx.fillStyle = "#4f2e2b";
  ctx.fillRect(-1, -15, 3, 27);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(-1, -15, 2, 27);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-6, 11, 13, 10);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(-5, 11, 11, 2);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(-5, 13, 11, 7);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-4, 13, 3, 6);
  ctx.fillRect(0, 13, 2, 7);
  ctx.fillRect(3, 13, 2, 6);
  ctx.fillStyle = "#4f2e2b";
  ctx.fillRect(-2, 17, 1, 3);
  ctx.fillRect(2, 17, 1, 3);
  ctx.restore();
  if (!winded && swingNorm > 0.15) {
    const a = Math.min(1, swingNorm);
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(20, -34, 2, 10);
    ctx.fillRect(22, -26, 2, 12);
    ctx.fillRect(20, -14, 2, 9);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(19, -29, 2, 16);
    ctx.globalAlpha = 1;
  }
}

export function drawDogBoss(ctx, dog, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText = null) {
  if (!dog) return;

  // Draw the 3 interactive snowdrift mounds inside the arena!
  if (player && player.x > DOG_ARENA.x0 - 200 && player.x < DOG_ARENA.x1 + 200) {
    for (const dr of dog.drifts) {
      drawSnowDrift(ctx, dr, camX, time, DOG_ARENA.groundY);
    }
    // Offer real [E] prompt on nearest snowdrift during active fight!
    if (dog.active && !dog.defeated && (dog.ammo < DOG_ARENA.maxAmmo || !dog.megaReady)) {
      const dr = findNearestDrift(dog, player.x, 42);
      if (dr && (dr.golden ? !dog.megaReady : dog.ammo < DOG_ARENA.maxAmmo)) {
        drawWorldPrompt(dr.x, DOG_ARENA.groundY - 22, dr.golden ? "E GOLDEN!" : "E SCOOP", 3);
      }
    }
  }

  // Loose free snowballs dropped on interrupts!
  for (const lb of dog.looseBalls) {
    const lx = Math.round(lb.x - camX);
    const ly = Math.round(lb.y + Math.sin(time * 7 + lb.x) * 1.5);
    drawOutlinedSnowball(ctx, lx, ly, 7, false);
  }

  // Teamwork golden guard tether connecting R. and Poppy when standing safely behind R.!
  if (dog.active && !dog.defeated && dog.teamworkLink && player) {
    const px = Math.round(player.x - camX);
    const hx = Math.round(dog.heroX - camX);
    ctx.fillStyle = "rgba(250, 214, 114, 0.52)";
    const startX = Math.min(px, hx);
    const span = Math.abs(hx - px);
    for (let dx = 4; dx < span - 4; dx += 6) {
      ctx.fillRect(startX + dx, DOG_ARENA.groundY - 2, 3, 2);
    }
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

  // Draw red ground telegraph lane for Low Lunge OR dotted leap arc for High Pounce!
  if (dog.active && !dog.defeated) {
    if (dog.dogState === "windup") {
      const dx = Math.round(dog.dogX - camX);
      const pulse = 0.28 + 0.22 * Math.sin(time * 24);
      ctx.fillStyle = `rgba(216, 62, 59, ${pulse.toFixed(2)})`;
      for (let i = 0; i < 6; i++) {
        const lx = dx + dog.dogDir * (26 + i * 16);
        ctx.fillRect(lx - 4, DOG_ARENA.groundY - 2, 9, 2);
      }
    } else if (dog.dogState === "leap_windup" && player) {
      const sx = Math.round(dog.dogX - camX);
      const ex = Math.round(player.x - camX);
      ctx.fillStyle = "rgba(250, 214, 114, 0.65)";
      for (let i = 1; i < 7; i++) {
        const u = i / 7;
        const ax = Math.round(sx + (ex - sx) * u);
        const ay = Math.round(DOG_ARENA.groundY - 24 - Math.sin(u * Math.PI) * 58);
        ctx.fillRect(ax - 1, ay - 1, 2, 2);
      }
    }
  }

  // Sliding frost shockwaves from Barkus's Howl!
  for (const fw of dog.frostWaves) {
    const wx = Math.round(fw.x - camX);
    const wy = DOG_ARENA.groundY;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(wx - 7, wy - 14, 14, 14);
    ctx.fillStyle = "#7fb2d9";
    ctx.fillRect(wx - 6, wy - 13, 12, 12);
    ctx.fillStyle = "#c9ebf2";
    ctx.fillRect(wx - 4, wy - 12, 8, 5);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(wx - 2, wy - 11, 4, 2);
  }

  // Draw the fierce Courtyard Guard Hound (during battle AND tense retreat!).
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
        if (elapsed <= 0.65) {
          frameIdx = 11;
        } else {
          frameIdx = Math.floor(elapsed * 9) % 2 === 0 ? 9 : 10;
          shadowW = frameIdx === 10 ? 38 : 44;
          fadeAlpha = Math.max(0, Math.min(1, dog.fleeTimer / 0.55));
        }
      } else if (dog.dogState === "windup" || dog.dogState === "leap_windup") {
        frameIdx = Math.floor(time * 6.5) % 2 === 0 ? 2 : 3;
      } else if (dog.dogState === "charge" || dog.dogState === "leap") {
        const gf = Math.floor(dog.runPhase || time * 14) % 4;
        frameIdx = dog.dogState === "leap" ? 5 : 4 + gf;
        if (dog.dogState === "leap") shadowW = 28;
        else if (gf === 1) shadowW = 34;
      } else if (dog.dogState === "howl_windup" || dog.dogState === "howl") {
        frameIdx = Math.floor(time * 4) % 2 === 0 ? 11 : 3;
      } else if (dog.dogState === "stunned") {
        frameIdx = 8;
        if (dog.stateTimer > 0.4) shakeX = Math.round(Math.sin(time * 56) * 2.5);
      } else {
        frameIdx = Math.floor(time * 2.6) % 2;
      }

      // Grounded pixel contact shadow directly beneath the hound!
      ctx.globalAlpha = 0.36 * fadeAlpha;
      ctx.fillStyle = "#19213c";
      ctx.fillRect(dx - Math.floor(shadowW / 2), DOG_ARENA.groundY - 2, shadowW, 4);
      ctx.fillRect(dx - Math.floor(shadowW / 2) + 5, DOG_ARENA.groundY - 3, shadowW - 10, 1);
      ctx.globalAlpha = fadeAlpha;

      ctx.save();
      ctx.translate(dx + shakeX, Math.round(dog.dogY));
      if (dog.dogDir > 0) ctx.scale(-1, 1);
      if (imgs.dogBoss) {
        ctx.drawImage(imgs.dogBoss, frameIdx * 80, 0, 80, 64, -40, -59, 80, 64);
      }
      if (!dog.defeated && dog.dogState === "charge") {
        const step = Math.floor(time * 30) % 6;
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(34 + step, -38, 11, 1);
        ctx.fillRect(38 - step, -28, 14, 1);
        ctx.fillRect(32 + step, -16, 9, 1);
      }
      if (!dog.defeated && (dog.dogState === "windup" || dog.dogState === "leap_windup")) {
        const pulse = Math.floor(time * 12) % 3;
        ctx.fillStyle = dog.dogState === "leap_windup" ? "#fad672" : pulse === 0 ? "#f26b4a" : "#fad672";
        ctx.fillRect(-38 - pulse * 2, -26, 2, 5);
        ctx.fillRect(-37 - pulse * 2, -32, 3, 2);
        ctx.fillRect(-37 - pulse * 2, -19, 3, 2);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // Non-interactive combat badges (never override promptQueue [E]!).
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
      } else if (!dog.defeated && dog.dogState === "howl_windup") {
        drawPixelBadge(ctx, dx, Math.round(dog.dogY - 62), "HOWL!", "#a8c7ff", drawPixelText);
      } else if (dog.defeated && (2.4 - dog.fleeTimer) <= 0.65) {
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(dx - 2, DOG_ARENA.groundY - 63, 5, 11);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(dx - 1, DOG_ARENA.groundY - 62, 3, 6);
        ctx.fillRect(dx - 1, DOG_ARENA.groundY - 54, 3, 1);
      }
    }
  }

  // Aim preview arc & growing snowball while Poppy holds [F]!
  if (dog.active && !dog.defeated && dog.charging && player && (dog.ammo > 0 || dog.megaReady)) {
    const useMega = dog.megaReady;
    const dir = dog.dogX >= player.x ? 1 : -1;
    const speedBase = useMega ? 276 : 222 + dog.chargeTime * 86;
    const vx = dir * speedBase * (dog.teamworkLink ? 1.14 : 1.0);
    const vy = useMega ? -44 : -58 + dog.chargeTime * 18;
    const grav = useMega ? 120 : dog.chargeTime >= 0.5 ? 145 : 175;
    for (let i = 1; i <= 7; i++) {
      const t = i * 0.065;
      const ax = Math.round(player.x + dir * 12 + vx * t - camX);
      const ay = Math.round(player.y - 22 + vy * t + 0.5 * grav * t * t);
      ctx.fillStyle = useMega ? "#fad672" : "#fff4e2";
      ctx.fillRect(ax - 1, ay - 1, 2, 2);
    }
    drawOutlinedSnowball(ctx, Math.round(player.x + dir * 12 - camX), Math.round(player.y - 22), useMega ? 11 : Math.round(7 + dog.chargeTime * 4), useMega);
  }

  // Empty-ammo pointer guiding Poppy straight to the nearest ready snowdrift!
  if (dog.active && !dog.defeated && dog.ammo === 0 && !dog.megaReady && player) {
    const dr = findNearestDrift(dog, player.x, 380);
    if (dr && Math.abs(dr.x - player.x) > 36) {
      drawPixelBadge(ctx, Math.round(player.x - camX), Math.round(player.y - 46), dr.x < player.x ? "<- DRIFT" : "DRIFT ->", "#f26b4a", drawPixelText);
    }
  }

  // Outlined pixel snowballs + fluffy / golden motion trails!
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

  // Impact star burst right when R.'s broomstick wall blocks Barkus!
  if (dog.blockSparkTimer > 0) {
    const bx = Math.round(dog.blockSparkX - camX);
    const by = DOG_ARENA.groundY - 22;
    drawPixelStar(ctx, bx, by, "#fad672");
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(bx - 1, by - 5, 3, 1);
    ctx.fillRect(bx - 1, by + 5, 3, 1);
    ctx.fillRect(bx - 6, by - 1, 1, 3);
    ctx.fillRect(bx + 6, by - 1, 1, 3);
  }

  const showHero = (dog.active && !dog.defeated) || dog.injuryState === "waiting" || dog.injuryState === "healing" || dog.celebrateTimer > 0;
  if (showHero) {
    const hx = Math.round(dog.heroX - camX);
    const hy = DOG_ARENA.groundY;
    const faceDir = dog.defeated
      ? (player && player.x >= dog.heroX ? 1 : -1)
      : (dog.dogX >= dog.heroX ? 1 : -1);
    const stumbleY = dog.heroStumble > 0 ? Math.round(Math.sin(dog.heroStumble * 20) * 2) : 0;
    const frame = dog.injuryState === "waiting"
      ? 6
      : dog.injuryState === "healing"
        ? (dog.bandaidGiven ? 3 : 4)
        : dog.heroWindedTimer > 0
          ? 4
          : dog.celebrateTimer > 0
            ? (dog.heroMoving ? (Math.floor(time * 9) % 2 === 0 ? 1 : 2) : 3)
            : dog.heroStumble > 0.25
              ? 2
              : dog.heroMoving
                ? (Math.floor(time * 10) % 2 === 0 ? 1 : 2)
                : 0;
    ctx.save();
    ctx.translate(hx, hy + stumbleY);
    ctx.scale(faceDir, 1);
    if (imgs.companion) {
      ctx.drawImage(imgs.companion, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    }
    if (!dog.defeated) {
      drawGuardianBroom(ctx, dog.heroSwing, time, dog.heroWindedTimer > 0);
    }
    if (dog.bandaidGiven) {
      ctx.fillStyle = "#f2c6a0";
      ctx.fillRect(3, -25, 5, 3);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(5, -24, 1, 1);
    }
    ctx.restore();

    // R.'s 3 diegetic guard shield pips under his boots during fight!
    if (!dog.defeated) {
      for (let gi = 0; gi < DOG_ARENA.maxGuard; gi++) {
        const px = hx - 9 + gi * 7;
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(px, hy + 2, 5, 4);
        ctx.fillStyle = gi < dog.heroGuard ? "#fad672" : "#443248";
        ctx.fillRect(px + 1, hy + 3, 3, 2);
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
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(mx - 8, my - 5, 16, 12);
        ctx.fillStyle = "#fff9ee";
        ctx.fillRect(mx - 7, my - 4, 14, 10);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(mx - 1, my - 2, 2, 6);
        ctx.fillRect(mx - 3, my, 6, 2);
        const u = Math.min(1, dog.injuryTimer / 1.9);
        for (let bi = 0; bi < 10; bi++) {
          const ang = u * Math.PI * 5 + bi * 0.62;
          ctx.fillStyle = bi % 2 === 0 ? "#fff9ee" : "#f8bcc8";
          ctx.fillRect(Math.round(hx + Math.cos(ang) * (15 - u * 5)), Math.round(hy - 20 + Math.sin(ang) * 8), 3, 2);
        }
        const bx = Math.round(mx + ((hx + 3) - mx) * u);
        const by = Math.round(my + ((hy - 25) - my) * u - Math.sin(u * Math.PI) * 14);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(bx - 5, by - 3, 10, 6);
        ctx.fillStyle = "#f2c6a0";
        ctx.fillRect(bx - 4, by - 2, 8, 4);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(bx - 1, by - 1, 2, 2);
      } else {
        const hu = Math.min(1, (dog.injuryTimer - 1.9) / 2.6);
        for (let hi = 0; hi < 5; hi++) {
          const ax = Math.round((hx + px) * 0.5 + (hi - 2) * 11 + Math.sin(hu * 5 + hi) * 3);
          const ay = Math.round(hy - 32 - hu * 26 - (hi % 2) * 5);
          ctx.fillStyle = hi % 2 === 0 ? "#d83e3b" : "#fad672";
          ctx.fillRect(ax - 2, ay, 2, 2);
          ctx.fillRect(ax + 1, ay, 2, 2);
          ctx.fillRect(ax - 1, ay + 1, 3, 2);
          ctx.fillRect(ax, ay + 3, 1, 1);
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

  // Crisp floating combat popups (-1, -2 COUNTER!, -3 MEGA!, +2 SNOW, BLOCKED!).
  if (drawPixelText) {
    for (const pp of dog.popups) {
      const a = Math.max(0, 1 - pp.life / pp.maxLife);
      ctx.globalAlpha = a;
      const sx = Math.round(pp.x - camX - (pp.text.length * 4) * 0.5);
      drawPixelText(ctx, sx, Math.round(pp.y), pp.text, pp.color, "#1b1224");
      ctx.globalAlpha = 1;
    }
  }
}
