// Cozy 2-Person Team Boss Encounter: "Barkus the Goofy Courtyard Dog"
// Located on the flat snowy Glasshouse overlook (x = 10340..10720, groundY = 192).
// Zero violence: Poppy tosses fluffy snowballs [E]/[F] while R. steps sideways,
// blocks charges with a broomstick wall (with playful stumble + grin!),
// AND right after Barkus leaves, Poppy patches up injured R. with her first-aid kit
// leaving a cute heart band-aid on R.'s cheek through Acts VII & VIII!

export const DOG_ARENA = {
  x0: 10340,
  x1: 10720,
  groundY: 192,
  maxBravery: 7,
};

const HERO_GUARD_LINES = [
  "Stay behind me! Toss snowballs [E] to shoo him back!",
  "Got him! I'm not letting a single bark near you.",
  "Nice throw! Hit him with one more snow puff!",
  "Back, big fluff! Broomstick wall is open for business.",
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
    bravery: DOG_ARENA.maxBravery,
    heroX: 10540,
    heroSwing: 0,
    heroStumble: 0,
    heroLine: HERO_GUARD_LINES[0],
    heroLineIdx: 0,
    snowballs: [],
    throwCd: 0,
    puffs: [],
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
  dog.snowballs.push({
    x: player.x + dir * 10,
    y: player.y - 20,
    vx: dir * 218,
    vy: -62,
  });
  audio.playPebbleSkip?.();
  return true;
}

export function startPatchUpR(dog, player, audio, helpers) {
  if (!dog || !dog.defeated || dog.injuryState !== "waiting") return false;
  dog.injuryState = "healing";
  dog.injuryTimer = 0;
  dog.heroLine = "Ow, okay, maybe I scraped my hand blocking that giant fluffball.";
  audio.playStyleSwap?.();
  helpers.addShake(0.14, 1.4);
  helpers.buzz([18, 22, 18]);
  return true;
}

export function stepDogBoss(dog, dt, player, audio, helpers) {
  if (!dog) return;

  for (let i = dog.puffs.length - 1; i >= 0; i--) {
    const pf = dog.puffs[i];
    pf.t += dt;
    pf.x += pf.vx * dt;
    pf.y += pf.vy * dt;
    pf.vy += 90 * dt;
    if (pf.t >= pf.maxLife) dog.puffs.splice(i, 1);
  }

  // Post-fight Role-Reversal: Poppy patches up injured R.!
  if (dog.defeated) {
    dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.0);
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
      const targetHeroX = player.x + (player.facing >= 0 ? 28 : -28);
      dog.heroX += (targetHeroX - dog.heroX) * Math.min(1, dt * 4.2);
    }
    return;
  }

  dog.throwCd = Math.max(0, dog.throwCd - dt);
  dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.5);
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

  // Expressive R. stepping: weaves slightly beside Poppy instead of freezing like a statue!
  const towardDog = dog.dogX >= player.x ? 1 : -1;
  const patrolShift = Math.sin(performance.now() * 0.0042) * 5;
  const guardTargetX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, player.x + towardDog * 30 + patrolShift));
  dog.heroX += (guardTargetX - dog.heroX) * Math.min(1, dt * 8.5);

  for (let i = dog.snowballs.length - 1; i >= 0; i--) {
    const sb = dog.snowballs[i];
    sb.vy += 180 * dt;
    sb.x += sb.vx * dt;
    sb.y += sb.vy * dt;
    if (Math.hypot(sb.x - dog.dogX, sb.y - (dog.dogY - 18)) < 26) {
      dog.snowballs.splice(i, 1);
      dog.bravery = Math.max(0, dog.bravery - 1);
      dog.dogState = dog.bravery <= 0 ? "flee" : "stunned";
      dog.stateTimer = dog.bravery <= 0 ? 1.8 : 0.72;
      dog.dogX = Math.min(DOG_ARENA.x1 - 24, Math.max(DOG_ARENA.x0 + 24, dog.dogX + (sb.vx >= 0 ? 22 : -22)));
      helpers.addShake(0.16, 2.0);
      audio.playNoteRing?.(Math.min(6, DOG_ARENA.maxBravery - dog.bravery));
      for (let pi = 0; pi < 9; pi++) {
        dog.puffs.push({
          x: dog.dogX,
          y: dog.dogY - 18,
          vx: (Math.random() - 0.5) * 90,
          vy: -30 - Math.random() * 55,
          t: 0,
          maxLife: 0.55 + Math.random() * 0.25,
        });
      }
      if (dog.bravery <= 0) {
        dog.defeated = true;
        dog.injuryState = "waiting";
        dog.injuryTimer = 0;
        dog.heroLine = "Phew! He ran home... ouch, bumped my hand blocking that broomstick.";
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
    if (dog.stateTimer <= 0) {
      dog.dogState = "charge";
      dog.stateTimer = 1.6;
    }
  } else if (dog.dogState === "charge") {
    dog.dogX += dog.dogDir * 108 * dt;
    if (Math.abs(dog.dogX - dog.heroX) < 32) {
      dog.heroSwing = 1.0;
      // Comical little stumble-and-grin recoil when deflecting Barkus!
      dog.heroStumble = 1.0;
      dog.heroX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX + dog.dogDir * 9));
      dog.dogState = "stunned";
      dog.stateTimer = 0.85;
      dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX - dog.dogDir * 52));
      dog.heroLine = dog.bravery <= 3 ? "Whoa! Nearly dropped the broom - got it!" : "Blocked! Stay right behind the broomstick wall!";
      helpers.addShake(0.18, 2.4);
      helpers.buzz(20);
      audio.playSlide?.();
      for (let pi = 0; pi < 6; pi++) {
        dog.puffs.push({
          x: dog.heroX + (dog.dogDir < 0 ? 12 : -12),
          y: DOG_ARENA.groundY - 16,
          vx: -dog.dogDir * (30 + Math.random() * 40),
          vy: -20 - Math.random() * 35,
          t: 0,
          maxLife: 0.45,
        });
      }
    }
    if (Math.abs(dog.dogX - player.x) < 22) {
      player.vx = -dog.dogDir * 95;
      dog.heroSwing = 1.0;
      dog.heroStumble = 0.8;
      dog.dogState = "stunned";
      dog.stateTimer = 0.9;
      dog.dogX += -dog.dogDir * 44;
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

export function drawDogBoss(ctx, dog, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player) {
  if (!dog) return;
  for (const pf of dog.puffs) {
    const px = Math.round(pf.x - camX);
    const py = Math.round(pf.y);
    ctx.globalAlpha = Math.max(0, 1 - pf.t / pf.maxLife);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(px - 2, py - 2, 5, 5);
    ctx.globalAlpha = 1;
  }

  if (!dog.defeated) {
    const dx = Math.round(dog.dogX - camX);
    if (dx > -48 && dx < virtualW + 48) {
      const bounce = dog.dogState === "charge" ? Math.round(Math.abs(Math.sin(time * 18)) * 5) : Math.round(Math.abs(Math.sin(time * 6)) * 2);
      const dy = DOG_ARENA.groundY - bounce;
      ctx.save();
      ctx.translate(dx, dy);
      if (dog.dogDir > 0) ctx.scale(-1, 1);
      ctx.fillStyle = "rgba(25, 33, 60, 0.35)";
      ctx.fillRect(-16, bounce - 2, 32, 4);
      const wag = Math.round(Math.sin(time * 16) * 3);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(14, -22 + wag, 7, 5);
      ctx.fillStyle = "#c98b55";
      ctx.fillRect(15, -21 + wag, 5, 3);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-17, -25, 32, 18);
      ctx.fillStyle = "#b87946";
      ctx.fillRect(-16, -24, 30, 16);
      ctx.fillStyle = "#f2d8b6";
      ctx.fillRect(-12, -16, 16, 8);
      const step = dog.dogState === "charge" ? Math.round(Math.sin(time * 24) * 3) : 0;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-14 + step, -8, 6, 8);
      ctx.fillRect(6 - step, -8, 6, 8);
      ctx.fillStyle = "#f2d8b6";
      ctx.fillRect(-13 + step, -4, 4, 4);
      ctx.fillRect(7 - step, -4, 4, 4);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-24, -36, 18, 16);
      ctx.fillStyle = "#c98b55";
      ctx.fillRect(-23, -35, 16, 14);
      ctx.fillStyle = "#7d4638";
      ctx.fillRect(-12, -33, 5, 10);
      ctx.fillStyle = "#f2d8b6";
      ctx.fillRect(-25, -26, 7, 6);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-25, -26, 3, 2);
      ctx.fillRect(-19, -31, 2, 2);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(-16, -21, 9, 3);
      ctx.restore();
      if (dog.dogState === "windup") drawWorldPrompt(dog.dogX, dy - 42, "WOOF!", 2);
      else if (dog.dogState === "stunned") drawWorldPrompt(dog.dogX, dy - 42, "POOF!", 2);
    }
  }

  for (const sb of dog.snowballs) {
    const sx = Math.round(sb.x - camX);
    const sy = Math.round(sb.y);
    ctx.fillStyle = "rgba(255, 250, 240, 0.45)";
    ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(sx - 4, sy - 4, 8, 8);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(sx - 3, sy - 3, 6, 6);
  }

  const showHero = (dog.active && !dog.defeated) || dog.injuryState === "waiting" || dog.injuryState === "healing" || dog.celebrateTimer > 0;
  if (showHero) {
    const hx = Math.round(dog.heroX - camX);
    const hy = DOG_ARENA.groundY;
    const faceDir = dog.defeated
      ? (player && player.x >= dog.heroX ? 1 : -1)
      : (dog.dogX >= dog.heroX ? 1 : -1);
    const stumbleY = dog.heroStumble > 0 ? Math.round(Math.sin(dog.heroStumble * 18) * 2) : 0;
    const frame = dog.injuryState === "waiting"
      ? 6 // nervous rub / wincing holding brushed hand!
      : dog.injuryState === "healing"
        ? (dog.bandaidGiven ? 3 : 4)
        : dog.celebrateTimer > 0
          ? 3
          : dog.heroStumble > 0.3
            ? 2
            : 0;
    ctx.save();
    ctx.translate(hx, hy + stumbleY);
    ctx.scale(faceDir, 1);
    if (imgs.companion) {
      ctx.drawImage(imgs.companion, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    }
    if (!dog.defeated) {
      const swingAng = dog.heroSwing > 0 ? -0.5 + dog.heroSwing * 1.15 : -0.15 + Math.sin(time * 4) * 0.08;
      ctx.save();
      ctx.translate(10, -22);
      ctx.rotate(swingAng);
      ctx.fillStyle = "#5c362c";
      ctx.fillRect(-1, -14, 3, 28);
      ctx.fillStyle = "#e5b658";
      ctx.fillRect(-4, 12, 9, 8);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(-4, 11, 9, 2);
      ctx.restore();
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
          ctx.fillStyle = hi % 2 === 0 ? "#e85c6e" : "#fad672";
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
        headY: hy - 54,
        dist: 0,
        priority: -2,
      });
    }
  }
}
