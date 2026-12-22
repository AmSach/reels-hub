// Cozy 2-Person Team Boss Encounter: "Barkus the Goofy Courtyard Dog"
// Located on the flat snowy Glasshouse overlook (x = 10340..10760, groundY = 192).
// Zero violence: Poppy tosses fluffy snowballs [E]/[F] while R. stands heroically
// between them waving a wooden broomstick to block charges and shield her every time!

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
    heroLine: HERO_GUARD_LINES[0],
    heroLineIdx: 0,
    snowballs: [],
    throwCd: 0,
    puffs: [],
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
    big: false,
  });
  audio.playPebbleSkip?.();
  return true;
}

export function stepDogBoss(dog, dt, player, audio, helpers) {
  if (!dog) return;

  // Update lingering victory snow-puffs & cozy team celebration even after the dog runs off.
  for (let i = dog.puffs.length - 1; i >= 0; i--) {
    const pf = dog.puffs[i];
    pf.t += dt;
    pf.x += pf.vx * dt;
    pf.y += pf.vy * dt;
    pf.vy += 90 * dt;
    if (pf.t >= pf.maxLife) dog.puffs.splice(i, 1);
  }
  if (dog.defeated) {
    if (dog.celebrateTimer > 0) {
      dog.celebrateTimer = Math.max(0, dog.celebrateTimer - dt);
      const targetHeroX = player.x + (player.facing >= 0 ? 28 : -28);
      dog.heroX += (targetHeroX - dog.heroX) * Math.min(1, dt * 4.5);
    }
    return;
  }

  dog.throwCd = Math.max(0, dog.throwCd - dt);
  dog.heroSwing = Math.max(0, dog.heroSwing - dt * 3.5);

  const inArena = player.x >= DOG_ARENA.x0 + 20 && player.x <= DOG_ARENA.x1 - 20;
  if (!dog.active && inArena && player.x >= DOG_ARENA.x0 + 70) {
    dog.active = true;
    dog.dogState = "windup";
    dog.stateTimer = 1.4;
    dog.heroX = player.x + 32;
    helpers.addShake(0.2, 2.0);
    helpers.buzz([24, 30, 24]);
    helpers.showWhisper("A huge goofy dog! Stay behind R. and press [E] or [F] to toss snowballs!", 4.2);
    audio.playBell?.(0);
  }
  if (!dog.active) return;

  // Keep R. heroically positioned BETWEEN Poppy and the goofy dog at all times!
  const towardDog = dog.dogX >= player.x ? 1 : -1;
  const guardTargetX = Math.max(DOG_ARENA.x0 + 28, Math.min(DOG_ARENA.x1 - 28, player.x + towardDog * 30));
  dog.heroX += (guardTargetX - dog.heroX) * Math.min(1, dt * 8.5);

  // Move Poppy's fluffy snowballs & check soft comedic poof hits on Barkus!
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
        dog.celebrateTimer = 6.5;
        dog.heroLine = "Teamwork: 10/10. You tossed those snowballs like a pro!";
        helpers.triggerMagicCleanse(player.x, player.y, "BEST TEAM! DOG SHU'D!", true);
        helpers.showWhisper("Barkus sneezed snow off his nose and ran happily home!", 3.8);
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

  // Barkus playful goofy state machine (windup bark -> charge -> hero broomstick block!).
  dog.stateTimer -= dt;
  dog.dogDir = dog.dogX >= player.x ? -1 : 1;
  if (dog.dogState === "windup") {
    if (dog.stateTimer <= 0) {
      dog.dogState = "charge";
      dog.stateTimer = 1.6;
    }
  } else if (dog.dogState === "charge") {
    dog.dogX += dog.dogDir * 108 * dt;
    // R. swings his broomstick like a superhero whenever Barkus gets close to the guard shield!
    if (Math.abs(dog.dogX - dog.heroX) < 32) {
      dog.heroSwing = 1.0;
      dog.dogState = "stunned";
      dog.stateTimer = 0.85;
      dog.dogX = Math.max(DOG_ARENA.x0 + 24, Math.min(DOG_ARENA.x1 - 24, dog.heroX - dog.dogDir * 52));
      dog.heroLine = "Blocked! Stay right behind the broomstick wall!";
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
    // If she sprinted straight into Barkus directly, R. gently sweeps her safely back with zero hurt!
    if (Math.abs(dog.dogX - player.x) < 22) {
      player.vx = -dog.dogDir * 95;
      dog.heroSwing = 1.0;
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

export function drawDogBoss(ctx, dog, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName) {
  if (!dog) return;
  // Fluffy snow impact poofs
  for (const pf of dog.puffs) {
    const px = Math.round(pf.x - camX);
    const py = Math.round(pf.y);
    ctx.globalAlpha = Math.max(0, 1 - pf.t / pf.maxLife);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(px - 2, py - 2, 5, 5);
    ctx.globalAlpha = 1;
  }

  // Draw the adorable goofy big courtyard dog (Barkus) with wagging tail & floppy ears!
  if (!dog.defeated) {
    const dx = Math.round(dog.dogX - camX);
    if (dx > -48 && dx < virtualW + 48) {
      const bounce = dog.dogState === "charge" ? Math.round(Math.abs(Math.sin(time * 18)) * 5) : Math.round(Math.abs(Math.sin(time * 6)) * 2);
      const dy = DOG_ARENA.groundY - bounce;
      ctx.save();
      ctx.translate(dx, dy);
      if (dog.dogDir > 0) ctx.scale(-1, 1);
      // Shadow grounded cleanly on snow ledge
      ctx.fillStyle = "rgba(25, 33, 60, 0.35)";
      ctx.fillRect(-16, bounce - 2, 32, 4);
      // Wagging fluffy tail
      const wag = Math.round(Math.sin(time * 16) * 3);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(14, -22 + wag, 7, 5);
      ctx.fillStyle = "#c98b55";
      ctx.fillRect(15, -21 + wag, 5, 3);
      // Big fluffy body & white belly patch
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-17, -25, 32, 18);
      ctx.fillStyle = "#b87946";
      ctx.fillRect(-16, -24, 30, 16);
      ctx.fillStyle = "#f2d8b6";
      ctx.fillRect(-12, -16, 16, 8);
      // 4 sturdy paws stepping quickly when zooming
      const step = dog.dogState === "charge" ? Math.round(Math.sin(time * 24) * 3) : 0;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-14 + step, -8, 6, 8);
      ctx.fillRect(6 - step, -8, 6, 8);
      ctx.fillStyle = "#f2d8b6";
      ctx.fillRect(-13 + step, -4, 4, 4);
      ctx.fillRect(7 - step, -4, 4, 4);
      // Big goofy head, floppy ear, snout & bright collar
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
      // Red bandana collar!
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(-16, -21, 9, 3);
      ctx.restore();

      if (dog.dogState === "windup") {
        drawWorldPrompt(dog.dogX, dy - 42, "WOOF!", 2);
      } else if (dog.dogState === "stunned") {
        drawWorldPrompt(dog.dogX, dy - 42, "POOF!", 2);
      }
    }
  }

  // Draw flying fluffy pixel snowballs!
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

  // Draw R. (the hero!) guarding Poppy with his broomstick wall during the fight & celebration!
  if ((dog.active && !dog.defeated) || dog.celebrateTimer > 0) {
    const hx = Math.round(dog.heroX - camX);
    const hy = DOG_ARENA.groundY;
    const faceDog = dog.defeated ? -1 : (dog.dogX >= dog.heroX ? 1 : -1);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(faceDog, 1);
    const frame = dog.celebrateTimer > 0 ? COMPANION_FRAME_WAVE : COMPANION_FRAME_STAND;
    if (imgs.companion) {
      ctx.drawImage(imgs.companion, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    }
    // Crisp wooden guardian broomstick waving forward to block Barkus!
    const swingAng = dog.heroSwing > 0 ? -0.5 + dog.heroSwing * 1.15 : -0.15 + Math.sin(time * 4) * 0.08;
    if (!dog.defeated) {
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
    ctx.restore();

    if (dog.celebrateTimer > 0) {
      // Cute floating victory hearts above both of them standing side-by-side!
      const hY = Math.round(hy - 48 - Math.sin(time * 3.5) * 4);
      ctx.fillStyle = "#e85c6e";
      ctx.fillRect(hx - 2, hY, 2, 2);
      ctx.fillRect(hx + 1, hY, 2, 2);
      ctx.fillRect(hx - 1, hY + 1, 3, 2);
      ctx.fillRect(hx, hY + 3, 1, 1);
    }

    if (activeBubbles && (dog.celebrateTimer > 0 || dog.heroLine)) {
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

const COMPANION_FRAME_STAND = 0;
const COMPANION_FRAME_WAVE = 4;
