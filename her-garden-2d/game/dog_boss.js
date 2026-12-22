// Cozy 2-Person Team Boss Encounter: "Barkus the Fierce Courtyard Hound"
// Located on the flat snowy Glasshouse overlook (x = 10340..10720, groundY = 192).
// Zero violence: Poppy tosses fluffy snowballs [E]/[F] while R. weaves forward,
// blocks lunges with a pixel-outlined guardian broomstick wall (sweep arc & sparks!),
// the snarling hound glares warily then bolts back into the blizzard,
// AND right after it flees, Poppy patches up injured R. with her first-aid kit
// leaving a cute heart band-aid on R.'s cheek through Acts VII & VIII!

export const DOG_ARENA = {
  x0: 10340,
  x1: 10720,
  groundY: 192,
  maxBravery: 7,
};

const HERO_GUARD_LINES = [
  "Stay behind me! Toss snowballs [E]/[F] to drive him back!",
  "Got him! I'm not letting him get a single step closer to you.",
  "Direct hit! Keep throwing - he hates the cold snow!",
  "Back off, big guy! Broomstick wall is holding strong.",
];

export function createDogBoss() {
  return {
    active: false,
    defeated: false,
    dogX: 10680,
    dogY: DOG_ARENA.groundY,
    dogDir: -1,
    dogState: "idle", // idle | windup | charge | stunned | flee
    stateTimer: 0,
    runPhase: 0,
    kickTimer: 0,
    blockSparkTimer: 0,
    blockSparkX: 0,
    bravery: DOG_ARENA.maxBravery,
    heroX: 10540,
    heroPrevX: 10540,
    heroMoving: false,
    heroSwing: 0,
    heroStumble: 0,
    heroLine: HERO_GUARD_LINES[0],
    heroLineIdx: 0,
    snowballs: [],
    throwCd: 0,
    puffs: [],
    // Post-fight retreat film so the hound glares back warily then bolts east!
    fleeTimer: 0,
    // Post-fight role-reversal care scene ("waiting" -> "healing" -> "done")!
    injuryState: "none",
    injuryTimer: 0,
    bandaidGiven: false,
    celebrateTimer: 0,
  };
}

export function throwPlayerSnowball(dog, player, audio) {
  if (!dog || !dog.active || dog.defeated || dog.dogState === "flee" || dog.throwCd > 0) return false;
  const dir = dog.dogX >= player.x ? 1 : -1;
  dog.throwCd = 0.34;
  const spawnX = player.x + dir * 10;
  const spawnY = player.y - 20;
  dog.snowballs.push({
    x: spawnX,
    y: spawnY,
    vx: dir * 218,
    vy: -62,
    trail: [],
  });
  // Crisp mitten release puff so every throw pops!
  for (let pi = 0; pi < 3; pi++) {
    dog.puffs.push({
      x: spawnX,
      y: spawnY,
      vx: dir * (16 + Math.random() * 24),
      vy: -14 - Math.random() * 18,
      t: 0,
      maxLife: 0.28 + Math.random() * 0.12,
      kind: "snow",
    });
  }
  audio.playPebbleSkip?.();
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

export function stepDogBoss(dog, dt, player, audio, helpers) {
  if (!dog) return;

  dog.blockSparkTimer = Math.max(0, dog.blockSparkTimer - dt);

  for (let i = dog.puffs.length - 1; i >= 0; i--) {
    const pf = dog.puffs[i];
    pf.t += dt;
    pf.x += pf.vx * dt;
    pf.y += pf.vy * dt;
    pf.vy += (pf.kind === "spark" ? 45 : 95) * dt;
    if (pf.t >= pf.maxLife) dog.puffs.splice(i, 1);
  }

  // Animated post-fight retreat film: wary glare back, then hurried tail-tucked bolt east!
  if (dog.defeated && dog.fleeTimer > 0) {
    dog.fleeTimer = Math.max(0, dog.fleeTimer - dt);
    const elapsed = 2.4 - dog.fleeTimer;
    if (elapsed > 0.65) {
      dog.dogDir = 1;
      dog.dogX += 132 * dt;
      dog.kickTimer -= dt;
      if (dog.kickTimer <= 0) {
        dog.kickTimer = 0.095;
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
    dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.0);
    dog.heroMoving = false;
    if (dog.injuryState === "waiting") {
      dog.injuryTimer += dt;
      // Auto-trigger lovingly if she walks right up to check on him after 1.1s!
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

  const inArena = player.x >= DOG_ARENA.x0 + 20 && player.x <= DOG_ARENA.x1 - 20;
  if (!dog.active && inArena && player.x >= DOG_ARENA.x0 + 70) {
    dog.active = true;
    dog.dogState = "windup";
    dog.stateTimer = 1.4;
    dog.heroX = player.x + 32;
    helpers.addShake(0.2, 2.0);
    helpers.buzz([24, 30, 24]);
    helpers.showWhisper("Barkus! Stay behind R. and press [E] or [F] to toss snowballs.", 3.6);
    audio.playBell?.(0);
  }
  if (!dog.active) return;

  // Expressive R. stepping: weaves dynamically beside Poppy using accumulated game time!
  dog.patrolClock = (dog.patrolClock || 0) + dt;
  const towardDog = dog.dogX >= player.x ? 1 : -1;
  const patrolShift = Math.sin(dog.patrolClock * 4.6) * 6;
  const guardTargetX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, player.x + towardDog * 30 + patrolShift));
  dog.heroPrevX = dog.heroX;
  dog.heroX += (guardTargetX - dog.heroX) * Math.min(1, dt * 8.5);
  dog.heroMoving = Math.abs(dog.heroX - dog.heroPrevX) > 0.28;

  for (let i = dog.snowballs.length - 1; i >= 0; i--) {
    const sb = dog.snowballs[i];
    sb.trail.push({ x: sb.x, y: sb.y });
    if (sb.trail.length > 4) sb.trail.shift();
    sb.vy += 180 * dt;
    sb.x += sb.vx * dt;
    sb.y += sb.vy * dt;
    if (Math.hypot(sb.x - dog.dogX, sb.y - (dog.dogY - 26)) < 34) {
      dog.snowballs.splice(i, 1);
      dog.bravery = Math.max(0, dog.bravery - 1);
      dog.dogState = dog.bravery <= 0 ? "flee" : "stunned";
      dog.stateTimer = dog.bravery <= 0 ? 2.4 : 0.78;
      dog.dogX = Math.min(DOG_ARENA.x1 - 24, Math.max(DOG_ARENA.x0 + 24, dog.dogX + (sb.vx >= 0 ? 20 : -20)));
      helpers.addShake(0.16, 2.0);
      audio.playNoteRing?.(Math.min(6, DOG_ARENA.maxBravery - dog.bravery));
      for (let pi = 0; pi < 11; pi++) {
        dog.puffs.push({
          x: dog.dogX + (Math.random() - 0.5) * 14,
          y: dog.dogY - 24 + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 105,
          vy: -36 - Math.random() * 58,
          t: 0,
          maxLife: 0.5 + Math.random() * 0.25,
          kind: pi % 4 === 0 ? "spark" : "snow",
        });
      }
      if (dog.bravery <= 0) {
        dog.defeated = true;
        dog.fleeTimer = 2.4;
        dog.injuryState = "waiting";
        dog.injuryTimer = 0;
        dog.heroLine = "Phew! He bolted into the trees... ouch, scraped my hand on that last block.";
        helpers.showWhisper("R. scraped his hand protecting you! Walk over or press [E] to patch him up.", 4.6);
        audio.playFirework?.();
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
    // Little playful paw-scrape snow puffs during bark coil!
    dog.kickTimer -= dt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.24;
      dog.puffs.push({
        x: dog.dogX - dog.dogDir * 16,
        y: DOG_ARENA.groundY - 2,
        vx: -dog.dogDir * (22 + Math.random() * 14),
        vy: -18 - Math.random() * 16,
        t: 0,
        maxLife: 0.34,
        kind: "snow",
      });
    }
    if (dog.stateTimer <= 0) {
      dog.dogState = "charge";
      dog.stateTimer = 1.65;
    }
  } else if (dog.dogState === "charge") {
    dog.runPhase += dt * 12.5;
    dog.dogX += dog.dogDir * 114 * dt;
    dog.kickTimer -= dt;
    if (dog.kickTimer <= 0) {
      dog.kickTimer = 0.085;
      dog.puffs.push({
        x: dog.dogX - dog.dogDir * 16,
        y: DOG_ARENA.groundY - 3,
        vx: -dog.dogDir * (34 + Math.random() * 24),
        vy: -20 - Math.random() * 22,
        t: 0,
        maxLife: 0.38,
        kind: "snow",
      });
    }
    if (Math.abs(dog.dogX - dog.heroX) < 34) {
      dog.heroSwing = 1.0;
      dog.heroStumble = 1.0;
      dog.blockSparkTimer = 0.32;
      dog.blockSparkX = dog.heroX + (dog.dogDir < 0 ? 18 : -18);
      dog.heroX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX + dog.dogDir * 9));
      dog.dogState = "stunned";
      dog.stateTimer = 0.85;
      dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX - dog.dogDir * 56));
      dog.heroLine = dog.bravery <= 3 ? "Whoa! Nearly dropped the broom - got it!" : "Blocked! Stay right behind the broomstick wall!";
      helpers.addShake(0.18, 2.4);
      helpers.buzz(20);
      audio.playSlide?.();
      for (let pi = 0; pi < 9; pi++) {
        dog.puffs.push({
          x: dog.blockSparkX,
          y: DOG_ARENA.groundY - 22,
          vx: -dog.dogDir * (26 + Math.random() * 52) + (Math.random() - 0.5) * 30,
          vy: -26 - Math.random() * 44,
          t: 0,
          maxLife: 0.42,
          kind: pi % 2 === 0 ? "spark" : "snow",
        });
      }
    } else if (Math.abs(dog.dogX - player.x) < 22) {
      // dogDir points from dog toward player, so positive dogDir knocks Poppy safely away!
      player.vx = dog.dogDir * 95;
      dog.heroSwing = 1.0;
      dog.heroStumble = 0.8;
      dog.dogState = "stunned";
      dog.stateTimer = 0.9;
      dog.dogX += -dog.dogDir * 48;
      dog.heroLine = "Whoa! Got you! Right behind me again.";
      helpers.buzz(18);
    }
    if (dog.stateTimer <= 0) {
      dog.dogState = "windup";
      dog.stateTimer = 1.1;
    }
  } else if (dog.dogState === "stunned") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "windup";
      dog.stateTimer = 1.0;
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

function drawOutlinedSnowball(ctx, sx, sy, sz) {
  const half = Math.floor(sz / 2);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(sx - half + 1, sy - half, sz - 2, sz);
  ctx.fillRect(sx - half, sy - half + 1, sz, sz - 2);
  ctx.fillStyle = "#c9ebf2";
  ctx.fillRect(sx - half + 1, sy - half + 1, sz - 2, sz - 2);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(sx - half + 1, sy - half + 1, sz - 3, sz - 3);
}

function drawGuardianBroom(ctx, swingNorm, time) {
  const swingAng = swingNorm > 0 ? -0.58 + swingNorm * 1.25 : -0.18 + Math.sin(time * 4.4) * 0.08;
  ctx.save();
  ctx.translate(10, -21);
  ctx.rotate(swingAng);
  // Crisp #1b1224 outlined wooden handle matching Poppy/R. line weight!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-2, -16, 5, 29);
  ctx.fillStyle = "#4f2e2b";
  ctx.fillRect(-1, -15, 3, 27);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(-1, -15, 2, 27);
  // Bound golden straw bristles + crimson cord wrap!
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
  // Crisp pixel sweep crescent arc while swinging!
  if (swingNorm > 0.15) {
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

export function drawDogBoss(ctx, dog, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player) {
  if (!dog) return;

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
      ctx.fillStyle = frac > 0.4 ? "#fff4e2" : "#c9ebf2";
      ctx.fillRect(px - Math.floor(sz / 2), py - Math.floor(sz / 2), sz, sz);
      ctx.globalAlpha = 1;
    }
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
          frameIdx = 11; // tense wary glare back before fleeing!
        } else {
          frameIdx = Math.floor(elapsed * 9) % 2 === 0 ? 9 : 10; // ears-back tail-tucked lope!
          shadowW = frameIdx === 10 ? 38 : 44;
          fadeAlpha = Math.max(0, Math.min(1, dog.fleeTimer / 0.55));
        }
      } else if (dog.dogState === "windup") {
        frameIdx = Math.floor(time * 5.8) % 2 === 0 ? 2 : 3;
      } else if (dog.dogState === "charge") {
        const gf = Math.floor(dog.runPhase) % 4;
        frameIdx = 4 + gf;
        if (gf === 1) shadowW = 34;
      } else if (dog.dogState === "stunned") {
        frameIdx = 8;
        if (dog.stateTimer > 0.45) shakeX = Math.round(Math.sin(time * 56) * 2.5);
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
      ctx.translate(dx + shakeX, DOG_ARENA.groundY);
      if (dog.dogDir > 0) ctx.scale(-1, 1);
      if (imgs.dogBoss) {
        // 80x64 cell, paws sit near y=59 -> align claws cleanly to groundY!
        ctx.drawImage(imgs.dogBoss, frameIdx * 80, 0, 80, 64, -40, -59, 80, 64);
      }
      // Crisp horizontal pixel speed streaks streaming behind the hound during full lunge!
      if (!dog.defeated && dog.dogState === "charge") {
        const step = Math.floor(time * 30) % 6;
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(34 + step, -38, 11, 1);
        ctx.fillRect(38 - step, -28, 14, 1);
        ctx.fillRect(32 + step, -16, 9, 1);
      }
      // Sharp crimson/gold bark shock ticks bursting from snarling jaws during windup!
      if (!dog.defeated && dog.dogState === "windup") {
        const pulse = Math.floor(time * 12) % 3;
        ctx.fillStyle = pulse === 0 ? "#f26b4a" : "#fad672";
        ctx.fillRect(-38 - pulse * 2, -26, 2, 5);
        ctx.fillRect(-37 - pulse * 2, -32, 3, 2);
        ctx.fillRect(-37 - pulse * 2, -19, 3, 2);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // Floating pixel impact/threat cues matching fierce tone!
      if (!dog.defeated && dog.dogState === "stunned") {
        // Crisp cold snow-flake shards jolting off snout!
        for (let si = 0; si < 3; si++) {
          const ang = time * 9 + si * 2.1;
          const shardX = Math.round(dx - 8 + Math.cos(ang) * 16);
          const shardY = Math.round(DOG_ARENA.groundY - 46 + Math.sin(ang) * 5);
          drawPixelStar(ctx, shardX, shardY, si % 2 === 0 ? "#c9ebf2" : "#fff4e2");
        }
        drawWorldPrompt(dog.dogX + 6, DOG_ARENA.groundY - 72, "SNARL!", 2);
      } else if (!dog.defeated && dog.dogState === "windup") {
        drawWorldPrompt(dog.dogX, DOG_ARENA.groundY - 60, "GRRR!", 2);
      } else if (dog.defeated && (2.4 - dog.fleeTimer) <= 0.65) {
        // Tense alert exclamation tick before the hound bolts into the blizzard!
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(dx - 2, DOG_ARENA.groundY - 63, 5, 11);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(dx - 1, DOG_ARENA.groundY - 62, 3, 6);
        ctx.fillRect(dx - 1, DOG_ARENA.groundY - 54, 3, 1);
      }
    }
  }

  // Outlined pixel snowballs + fluffy 3-dot motion trail!
  for (const sb of dog.snowballs) {
    if (sb.trail) {
      for (let ti = 0; ti < sb.trail.length; ti++) {
        const pt = sb.trail[ti];
        const sz = ti >= sb.trail.length - 1 ? 4 : 2;
        ctx.globalAlpha = 0.25 + (ti / sb.trail.length) * 0.45;
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(Math.round(pt.x - camX - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
      }
      ctx.globalAlpha = 1;
    }
    drawOutlinedSnowball(ctx, Math.round(sb.x - camX), Math.round(sb.y), 9);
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
      ? 6 // nervous rub / wincing holding brushed hand!
      : dog.injuryState === "healing"
        ? (dog.bandaidGiven ? 3 : 4)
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
      drawGuardianBroom(ctx, dog.heroSwing, time);
    }
    // Cute heart band-aid souvenir right on R.'s cheek once Poppy patches him up!
    if (dog.bandaidGiven) {
      ctx.fillStyle = "#f2c6a0";
      ctx.fillRect(3, -25, 5, 3);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(5, -24, 1, 1);
    }
    ctx.restore();

    if (dog.injuryState === "waiting") {
      // Prompt sits right above R.'s head while his speech bubble lifts high above it (zero overlap!).
      drawWorldPrompt(dog.heroX, hy - 48, "E PATCH UP R.", 4);
    }
    // Role-reversal First-Aid healing ribbon & heart band-aid flying from Poppy onto R.!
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
        // Poppy's cream First-Aid Kit (+ cross) & orbiting bandage ribbons around R.!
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
        headY: dog.injuryState === "waiting" ? hy - 84 : hy - 54,
        dist: 0,
        priority: -2,
      });
    }
  }
}
