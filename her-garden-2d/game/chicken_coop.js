// Cooperative-Competitive Barn Mini-Game: "Runaway Chicken Coop Race with R."
// Located on the wide open Lantern Road clearing (x = 12376..12700, groundY = 208).
//   - Barn Keeper Govind asks Poppy & R. to pen escaped hens back into wooden coops.
//   - True Catch -> Carry -> Lock-In loop ([E] or Click to grab; bring to West Coop to latch!).
//   - 4 distinct chicken personalities (White Clucker, Amber Sprinter, Speckled Hay-Hopper,
//     Golden Rooster worth 2 pts!).
//   - Competitive R. AI uses the 14-frame companion_action_sheet (sprint, dive-grab, carry, latch).
//   - On ANY loss/tie, R. hilariously loses his entire flock by accident (different animated
//     mishap every attempt: latch_slip -> sneeze_scatter -> trip_tumble), resetting R.'s score
//     to 0 while escalating the next round's chicken mix!

export const COOP_ARENA = {
  x0: 12376,
  x1: 12700,
  groundY: 208,
  barnX: 12380,
  keeperX: 12456,
  poppyCoopX: 12420,
  heroCoopX: 12654,
  hayBales: [
    { x: 12492, w: 32, h: 18 },
    { x: 12554, w: 32, h: 18 },
    { x: 12612, w: 32, h: 18 },
  ],
  roundDuration: 42.0,
};

const MISHAP_KINDS = ["latch_slip", "sneeze_scatter", "trip_tumble"];

const KIND_META = {
  white:   { row: 0, pts: 1, speed: 58, jumpProb: 0.008, fleeDist: 56 },
  amber:   { row: 1, pts: 1, speed: 94, jumpProb: 0.012, fleeDist: 68 },
  speckle: { row: 2, pts: 1, speed: 70, jumpProb: 0.036, fleeDist: 64 },
  rooster: { row: 3, pts: 2, speed: 84, jumpProb: 0.024, fleeDist: 72 },
};

function spawnFlockForRound(attempt) {
  // Every retry mixes faster / hoppier / 2pt Golden Roosters so no two rounds play alike!
  const roster = attempt <= 1
    ? ["white", "white", "white", "amber", "speckle", "rooster"]
    : attempt === 2
      ? ["white", "amber", "amber", "speckle", "speckle", "rooster", "white"]
      : ["amber", "amber", "speckle", "speckle", "rooster", "rooster", "amber"];
  return roster.map((kind, idx) => ({
    id: `ch-${attempt}-${idx}`,
    kind,
    x: 12484 + ((idx * 34) % 156),
    y: COOP_ARENA.groundY,
    vx: (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 3) * 10),
    vy: 0,
    dir: idx % 2 === 0 ? 1 : -1,
    state: "free", // free | held_poppy | held_hero | penned_poppy | penned_hero
    animT: idx * 0.7,
    hopCd: 0.8 + (idx % 3) * 0.6,
    dashCd: 0,
    fakeCd: 1.6 + (idx % 3) * 0.5,
  }));
}

export function createChickenCoop() {
  return {
    active: false,
    won: false,
    attempt: 1,
    phase: "idle", // idle | play | mishap | won
    timer: COOP_ARENA.roundDuration,
    mishapTimer: 0,
    mishapKind: "latch_slip",
    mishapBurstDone: false,
    poppyScore: 0,
    heroScore: 0,
    poppyCarryId: null,
    heroCarryId: null,
    heroX: 12582,
    heroPrevX: 12582,
    heroDir: -1,
    heroDelay: 0,
    heroState: "idle", // idle | chase | dive | carry | return | mishap
    heroStateTimer: 0,
    heroTargetId: null,
    heroMoving: false,
    heroLine: "",
    heroLineTimer: 0,
    keeperLine: "My hens slipped the latch again! Grab 'em [E/Click] & race R.?",
    chickens: spawnFlockForRound(1),
    feathers: [],
    popups: [],
    shockRings: [],
    coopBurstTimer: 0,
  };
}

function addPopup(coop, x, y, text, color = "#fff4e2") {
  coop.popups.push({ x, y, text, color, life: 0, maxLife: 1.1 });
}

function addFeathers(coop, x, y, count, color = "#fff4e2") {
  for (let i = 0; i < count; i++) {
    coop.feathers.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 90,
      vy: -32 - Math.random() * 58,
      life: 0,
      maxLife: 0.75 + Math.random() * 0.45,
      color: i % 3 === 0 ? "#fad672" : color,
      rot: Math.random() * Math.PI * 2,
    });
  }
}

function addShockRing(coop, x, y, maxR, color = "#fad672") {
  coop.shockRings.push({ x, y, maxR, color, life: 0, maxLife: 0.48 });
}

export function startCoopRace(coop, audio, helpers) {
  if (!coop || coop.phase === "play" || coop.phase === "mishap") return false;
  coop.active = true;
  coop.phase = "play";
  coop.timer = COOP_ARENA.roundDuration;
  coop.mishapTimer = 0;
  coop.mishapBurstDone = false;
  coop.coopBurstTimer = 0;
  coop.poppyCarryId = null;
  coop.heroCarryId = null;
  coop.heroScore = 0;
  coop.poppyScore = coop.attempt > 1 ? Math.max(0, coop.poppyScore) : 0;
  coop.heroX = 12582;
  coop.heroDelay = 1.4;
  coop.heroState = "chase";
  coop.heroTargetId = null;
  coop.chickens = spawnFlockForRound(coop.attempt);
  coop.heroLine = coop.attempt === 1
    ? "Game on! You take West Coop, I take East Crate!"
    : coop.attempt === 2
      ? "Round two! Zero broken latches this time, promise."
      : "Okay, seriously focusing now. Bring it on!";
  coop.keeperLine = "";
  addFeathers(coop, 12548, COOP_ARENA.groundY - 22, 16, "#fff4e2");
  audio.playBell?.(1);
  helpers?.buzz?.([20, 24]);
  helpers?.showWhisper?.("Catch loose hens [E/Click] -> carry to West Coop! Beat R.'s score!", 4.2);
  return true;
}

export function interactChickenCoop(coop, player, audio, helpers) {
  if (!coop) return false;
  if (Math.abs(player.x - COOP_ARENA.keeperX) < 52 && (coop.phase === "idle" || coop.phase === "won")) {
    if (coop.phase === "won") {
      coop.attempt += 1;
      coop.poppyScore = 0;
    }
    return startCoopRace(coop, audio, helpers);
  }
  if (coop.phase !== "play") return false;

  // Deposit carried chicken at Poppy's West Coop!
  if (coop.poppyCarryId) {
    const ch = coop.chickens.find((c) => c.id === coop.poppyCarryId);
    if (Math.abs(player.x - COOP_ARENA.poppyCoopX) < 48) {
      if (ch) {
        const pts = KIND_META[ch.kind].pts;
        ch.state = "penned_poppy";
        ch.x = COOP_ARENA.poppyCoopX + (Math.random() - 0.5) * 16;
        ch.y = COOP_ARENA.groundY;
        coop.poppyScore += pts;
        addFeathers(coop, COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 18, pts > 1 ? 14 : 7, pts > 1 ? "#fad672" : "#fff4e2");
        addPopup(coop, COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 46, pts > 1 ? "+2 ROOSTER!" : "+1 LATCHED!", "#fad672");
        audio.playPedestal?.(Math.min(4, coop.poppyScore));
        helpers?.buzz?.(16);
      }
      coop.poppyCarryId = null;
      return true;
    }
    return false;
  }

  // Catch nearest loose chicken within generous 34px grab range!
  let best = null;
  let bestDist = 36;
  for (const ch of coop.chickens) {
    if (ch.state !== "free") continue;
    const d = Math.hypot(player.x - ch.x, (player.y - 14) - (ch.y - 10));
    if (d < bestDist) {
      bestDist = d;
      best = ch;
    }
  }
  if (best) {
    best.state = "held_poppy";
    coop.poppyCarryId = best.id;
    player.scaleX = 1.22;
    player.scaleY = 0.78;
    addFeathers(coop, best.x, best.y - 12, 8, best.kind === "rooster" ? "#fad672" : "#fff4e2");
    addPopup(coop, best.x, best.y - 26, best.kind === "rooster" ? "CAUGHT 2PT!" : "GOT ONE!", "#c9ebf2");
    audio.playStyleSwap?.();
    helpers?.buzz?.(14);
    return true;
  }
  return false;
}

function triggerLossMishap(coop, audio, helpers) {
  coop.phase = "mishap";
  coop.mishapTimer = 0;
  coop.mishapBurstDone = false;
  coop.mishapKind = MISHAP_KINDS[(coop.attempt - 1) % MISHAP_KINDS.length];
  coop.heroCarryId = null;
  coop.poppyCarryId = null;
  if (coop.mishapKind === "latch_slip") {
    coop.heroLine = "Ha! Got the lead! Just leaning right here on my sturdy latch...";
  } else if (coop.mishapKind === "sneeze_scatter") {
    coop.heroLine = "Wait - is that a feather floating by my nose...? uh-oh.";
  } else {
    coop.heroLine = "Check out this key spin victory trick-";
  }
  audio.playNoteRing?.(0);
  helpers?.addShake?.(0.18, 1.8);
}

function finishRound(coop, audio, helpers) {
  if (coop.poppyScore > coop.heroScore) {
    coop.phase = "won";
    coop.won = true;
    coop.heroLine = "Okay, fair win! You're officially the village's chicken champion.";
    coop.keeperLine = "Ha! Never seen anyone out-catch him. Here's a Barn Ribbon!";
    addFeathers(coop, 12540, COOP_ARENA.groundY - 40, 26, "#fad672");
    addShockRing(coop, COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 24, 52, "#fad672");
    audio.playFirework?.();
    helpers?.buzz?.([20, 26, 36]);
    helpers?.onWinCoop?.();
    helpers?.triggerMagicCleanse?.(COOP_ARENA.poppyCoopX, COOP_ARENA.groundY, "COOP CHAMPION!", true);
  } else {
    triggerLossMishap(coop, audio, helpers);
  }
}

export function stepChickenCoop(coop, dt, player, audio, helpers) {
  if (!coop) return;

  coop.coopBurstTimer = Math.max(0, coop.coopBurstTimer - dt);
  for (let i = coop.feathers.length - 1; i >= 0; i--) {
    const f = coop.feathers[i];
    f.life += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vy += 68 * dt;
    f.vx *= 0.96;
    f.rot += dt * 4.5;
    if (f.life >= f.maxLife) coop.feathers.splice(i, 1);
  }
  for (let i = coop.popups.length - 1; i >= 0; i--) {
    const pp = coop.popups[i];
    pp.life += dt;
    pp.y -= 18 * dt;
    if (pp.life >= pp.maxLife) coop.popups.splice(i, 1);
  }
  for (let i = coop.shockRings.length - 1; i >= 0; i--) {
    const sr = coop.shockRings[i];
    sr.life += dt;
    if (sr.life >= sr.maxLife) coop.shockRings.splice(i, 1);
  }

  const nearYard = player.x > COOP_ARENA.x0 - 180 && player.x < COOP_ARENA.x1 + 180;
  if (!nearYard && coop.phase === "idle") return;

  // R. shows up warmly beside Poppy once she reaches the barn yard!
  if (coop.phase === "idle" && nearYard) {
    coop.active = true;
    coop.heroDir = player.x < coop.heroX ? -1 : 1;
    for (const ch of coop.chickens) {
      if (ch.state !== "free") continue;
      ch.animT += dt * 5;
      ch.x += ch.vx * 0.25 * dt;
      if (ch.x < COOP_ARENA.x0 + 88) { ch.x = COOP_ARENA.x0 + 88; ch.vx = Math.abs(ch.vx); ch.dir = 1; }
      if (ch.x > COOP_ARENA.x1 - 76) { ch.x = COOP_ARENA.x1 - 76; ch.vx = -Math.abs(ch.vx); ch.dir = -1; }
    }
    return;
  }

  if (coop.phase === "won") {
    coop.heroMoving = false;
    coop.heroDir = player.x >= coop.heroX ? 1 : -1;
    return;
  }

  // Creative comedic loss-recovery animation (DIFFERENT on every retry, R.'s score resets to 0!)
  if (coop.phase === "mishap") {
    coop.mishapTimer += dt;
    if (coop.mishapTimer >= 1.35 && !coop.mishapBurstDone) {
      coop.mishapBurstDone = true;
      coop.coopBurstTimer = 2.6;
      coop.heroScore = 0;
      addShockRing(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 22, 46, "#fad672");
      addFeathers(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 26, 28, "#fff4e2");
      helpers?.addShake?.(0.32, 3.4);
      helpers?.buzz?.([28, 22, 36]);
      audio.playHowlWarning?.();
      const shout = coop.mishapKind === "latch_slip"
        ? "SNAP! LATCH BROKE!"
        : coop.mishapKind === "sneeze_scatter"
          ? "ACHOO!"
          : "BONK! FREE!";
      addPopup(coop, COOP_ARENA.heroCoopX - 10, COOP_ARENA.groundY - 58, shout, "#f26b4a");

      // Burst ALL of R.'s penned chickens skyward across the yard!
      for (const ch of coop.chickens) {
        if (ch.state === "penned_hero") {
          ch.state = "free";
          ch.x = COOP_ARENA.heroCoopX - 18;
          ch.y = COOP_ARENA.groundY - 12;
          ch.vx = -90 - Math.random() * 110;
          ch.vy = -120 - Math.random() * 90;
          ch.dir = -1;
        }
      }
      coop.heroLine = coop.mishapKind === "latch_slip"
        ? "Wait - did the latch just... okay I never saw that. Your lead!"
        : coop.mishapKind === "sneeze_scatter"
          ? "Feather allergy. Completely involuntary. Go ahead, take the lead!"
          : "Showboating is cancelled. I'm handing this one to you!";
    }
    // Keep bursting hens bouncing smoothly across the barn floor!
    for (const ch of coop.chickens) {
      if (ch.state !== "free") continue;
      ch.animT += dt * 11;
      ch.vy += 260 * dt;
      ch.x += ch.vx * dt;
      ch.y += ch.vy * dt;
      if (ch.y >= COOP_ARENA.groundY) { ch.y = COOP_ARENA.groundY; ch.vy = 0; ch.vx *= 0.85; }
      if (ch.x < COOP_ARENA.x0 + 82) { ch.x = COOP_ARENA.x0 + 82; ch.vx = Math.abs(ch.vx) * 0.6; }
    }
    if (coop.mishapTimer >= 3.85) {
      coop.attempt += 1;
      startCoopRace(coop, audio, helpers);
    }
    return;
  }

  // === ACTIVE PLAY ===
  coop.timer = Math.max(0, coop.timer - dt);

  // Subtle realistic carry weight while holding a flapping chicken!
  if (coop.poppyCarryId && Math.abs(player.vx) > 120) {
    player.vx *= 0.84;
  }
  // Auto-latch when Poppy brushes straight into her West Coop door while carrying!
  if (coop.poppyCarryId && Math.abs(player.x - COOP_ARENA.poppyCoopX) < 34) {
    interactChickenCoop(coop, player, audio, helpers);
  }

  // Update all chickens (4 distinct personalities + hay-bale jumping + fleeing both players!)
  let freeCount = 0;
  for (const ch of coop.chickens) {
    if (ch.state === "held_poppy") {
      freeCount += 1;
      ch.animT += dt * 14;
      ch.x = player.x + player.facing * 2;
      ch.y = player.y - 34;
      ch.dir = player.facing;
      if (Math.random() < 0.08) addFeathers(coop, ch.x, ch.y, 1, ch.kind === "rooster" ? "#fad672" : "#fff4e2");
      continue;
    }
    if (ch.state === "held_hero") {
      freeCount += 1;
      ch.animT += dt * 14;
      ch.x = coop.heroX;
      ch.y = COOP_ARENA.groundY - 36;
      ch.dir = coop.heroDir;
      continue;
    }
    if (ch.state !== "free") continue;
    freeCount += 1;

    const meta = KIND_META[ch.kind];
    ch.animT += dt * (Math.abs(ch.vx) > 40 ? 11 : 6);
    ch.hopCd -= dt;
    ch.fakeCd -= dt;
    ch.dashCd = Math.max(0, ch.dashCd - dt);

    // Closest chaser threat (Poppy or R.)
    const dPoppy = ch.x - player.x;
    const dHero = ch.x - coop.heroX;
    const nearest = Math.abs(dPoppy) < Math.abs(dHero) ? dPoppy : dHero;
    if (Math.abs(nearest) < meta.fleeDist) {
      const runDir = nearest >= 0 ? 1 : -1;
      if (ch.kind === "rooster" && ch.fakeCd <= 0 && Math.abs(nearest) < 38) {
        ch.fakeCd = 2.6;
        ch.vx = -runDir * meta.speed * 1.35;
        ch.dir = -runDir;
        ch.vy = -125;
        addPopup(coop, ch.x, ch.y - 24, "JUKE!", "#fad672");
      } else {
        ch.vx += (runDir * meta.speed - ch.vx) * Math.min(1, dt * 6.0);
        ch.dir = runDir;
      }
      if (ch.y >= COOP_ARENA.groundY - 1 && ch.hopCd <= 0 && Math.random() < meta.jumpProb * 10) {
        ch.vy = ch.kind === "speckle" ? -168 : -118;
        ch.hopCd = 1.6;
      }
    } else {
      ch.vx *= Math.pow(0.45, dt);
      if (Math.abs(ch.vx) < 12) ch.vx = ch.dir * 18;
    }

    // Physics + hay-bale top landings!
    ch.vy += 310 * dt;
    ch.x += ch.vx * dt;
    const prevY = ch.y;
    ch.y += ch.vy * dt;
    for (const hb of COOP_ARENA.hayBales) {
      const topY = COOP_ARENA.groundY - hb.h;
      if (ch.vy >= 0 && ch.x > hb.x && ch.x < hb.x + hb.w && prevY <= topY + 4 && ch.y >= topY) {
        ch.y = topY;
        ch.vy = 0;
      }
    }
    if (ch.y >= COOP_ARENA.groundY) { ch.y = COOP_ARENA.groundY; ch.vy = 0; }
    if (ch.x < COOP_ARENA.x0 + 74) { ch.x = COOP_ARENA.x0 + 74; ch.vx = Math.abs(ch.vx); ch.dir = 1; }
    if (ch.x > COOP_ARENA.x1 - 74) { ch.x = COOP_ARENA.x1 - 74; ch.vx = -Math.abs(ch.vx); ch.dir = -1; }
  }

  // Competitive R. AI: fair 1.4s reaction pause on round start, then chases, dives, carries & locks!
  coop.heroPrevX = coop.heroX;
  coop.heroDelay = Math.max(0, (coop.heroDelay || 0) - dt);
  const heroSpeed = coop.attempt === 1 ? 62 : coop.attempt === 2 ? 74 : 84;
  if (coop.heroDelay > 0) {
    coop.heroMoving = false;
  } else if (coop.heroCarryId) {
    coop.heroDir = 1;
    coop.heroX += heroSpeed * 0.86 * dt;
    coop.heroState = "carry";
    coop.heroMoving = true;
    if (coop.heroX >= COOP_ARENA.heroCoopX - 18) {
      const ch = coop.chickens.find((c) => c.id === coop.heroCarryId);
      if (ch) {
        ch.state = "penned_hero";
        ch.x = COOP_ARENA.heroCoopX;
        ch.y = COOP_ARENA.groundY;
        coop.heroScore += KIND_META[ch.kind].pts;
        addFeathers(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 18, 8, "#fff4e2");
        addPopup(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 46, `+${KIND_META[ch.kind].pts} R.!`, "#f26b4a");
      }
      coop.heroCarryId = null;
      coop.heroState = "chase";
    }
  } else if (coop.heroState === "dive") {
    coop.heroStateTimer -= dt;
    coop.heroMoving = false;
    if (coop.heroStateTimer <= 0) coop.heroState = "chase";
  } else {
    let target = coop.chickens.find((c) => c.id === coop.heroTargetId && c.state === "free");
    if (!target) {
      let bestDist = Infinity;
      for (const ch of coop.chickens) {
        if (ch.state !== "free") continue;
        const d = Math.abs(ch.x - coop.heroX);
        if (d < bestDist) { bestDist = d; target = ch; }
      }
      coop.heroTargetId = target ? target.id : null;
    }
    if (target) {
      const dx = target.x - coop.heroX;
      coop.heroDir = dx >= 0 ? 1 : -1;
      coop.heroX += Math.sign(dx) * Math.min(Math.abs(dx), heroSpeed * dt);
      coop.heroMoving = Math.abs(dx) > 4;
      if (Math.abs(dx) < 22 && target.y >= COOP_ARENA.groundY - 22) {
        target.state = "held_hero";
        coop.heroCarryId = target.id;
        coop.heroState = "dive";
        coop.heroStateTimer = 0.25;
        addFeathers(coop, target.x, target.y - 10, 6, "#fff4e2");
        coop.heroLine = target.kind === "rooster" ? "Ooh, got the golden rooster!" : "Ha! Mine now!";
      }
    } else {
      coop.heroMoving = false;
    }
  }

  coop.heroX = Math.max(COOP_ARENA.x0 + 62, Math.min(COOP_ARENA.x1 - 36, coop.heroX));

  if (coop.timer <= 0 || freeCount === 0) {
    finishRound(coop, audio, helpers);
  }
}

export function drawChickenCoop(ctx, coop, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText, hideHero = false) {
  if (!coop) return;
  const gx0 = Math.round(COOP_ARENA.barnX - camX);
  if (gx0 < -420 || gx0 > virtualW + 240) return;

  // 1) Rustic Timber Barn Facade!
  if (imgs.barnHouse) {
    ctx.drawImage(imgs.barnHouse, Math.round(COOP_ARENA.barnX - camX), COOP_ARENA.groundY - 88);
  }

  // 2) Wooden fence posts framing the yard cleanly
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(Math.round(COOP_ARENA.x0 + 18 - camX), COOP_ARENA.groundY - 12, COOP_ARENA.x1 - COOP_ARENA.x0 - 36, 3);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(Math.round(COOP_ARENA.x0 + 19 - camX), COOP_ARENA.groundY - 11, COOP_ARENA.x1 - COOP_ARENA.x0 - 38, 1);

  // 3) 3 Golden Hay Bales (hens hop right on top!)
  if (imgs.hayBale) {
    for (const hb of COOP_ARENA.hayBales) {
      ctx.drawImage(imgs.hayBale, Math.round(hb.x - camX), COOP_ARENA.groundY - 20);
    }
  }

  // 4) West Coop (Poppy) & East Crate (R., pops open during comedic loss mishap!)
  if (imgs.coopPen) {
    ctx.drawImage(imgs.coopPen, 0, 0, 60, 48, Math.round(COOP_ARENA.poppyCoopX - 30 - camX), COOP_ARENA.groundY - 46, 60, 48);
    const rFrame = coop.coopBurstTimer > 0 ? 1 : 0;
    ctx.drawImage(imgs.coopPen, rFrame * 60, 0, 60, 48, Math.round(COOP_ARENA.heroCoopX - 30 - camX), COOP_ARENA.groundY - 46, 60, 48);
  }
  if (drawPixelText) {
    const drawScorePill = (sx, sy, txt, col) => {
      const pw = txt.length * 4 + 8;
      const px = Math.round(sx - pw * 0.5);
      const py = Math.round(sy);
      ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
      ctx.fillRect(px, py, pw, 9);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, 8);
      drawPixelText(ctx, px + 4, py + 2, txt, col, "#1b1224");
    };
    drawScorePill(COOP_ARENA.poppyCoopX - camX, COOP_ARENA.groundY - 58, `YOU:${coop.poppyScore}`, "#fad672");
    drawScorePill(COOP_ARENA.heroCoopX - camX, COOP_ARENA.groundY - 58, `R.:${coop.heroScore}`, "#f26b4a");
  }

  // 5) Friendly Barn Keeper Govind waving right beside the barn (48x48 villager cell!).
  if (imgs.villagers) {
    const vx = Math.round(COOP_ARENA.keeperX - camX);
    ctx.drawImage(imgs.villagers, 2 * 48, 1 * 48, 48, 48, vx - 24, COOP_ARENA.groundY - 44, 48, 48);
    if ((coop.phase === "idle" || coop.phase === "won") && Math.abs(player.x - COOP_ARENA.keeperX) < 56) {
      drawWorldPrompt(COOP_ARENA.keeperX, COOP_ARENA.groundY - 48, coop.phase === "won" ? "E REMATCH" : "E COOP RACE", 4);
      if (activeBubbles && coop.keeperLine) {
        activeBubbles.push({
          name: "Govind",
          text: coop.keeperLine,
          screenX: vx,
          headY: COOP_ARENA.groundY - 58,
          dist: 0,
          priority: -1,
        });
      }
    }
  }

  // 6) R. inside the Barn Coop Yard (full 14-frame sprite choreography!)
  const actSheet = imgs.companionAction || imgs.companion;
  const useAct = Boolean(imgs.companionAction);
  if (actSheet && coop.active && !hideHero) {
    const hx = Math.round(coop.heroX - camX);
    let frame = 0;
    if (useAct) {
      if (coop.phase === "won") frame = 10;
      else if (coop.phase === "mishap") {
        frame = coop.mishapBurstDone
          ? (coop.mishapKind === "trip_tumble" ? 12 : 11)
          : (coop.mishapKind === "sneeze_scatter" ? 7 : 10);
      } else if (coop.heroState === "dive") frame = 3;
      else if (coop.heroMoving) frame = Math.floor(time * 11) % 2;
      else frame = 6;
    } else {
      frame = coop.heroMoving ? (Math.floor(time * 8) % 2 === 0 ? 1 : 2) : 0;
    }
    ctx.save();
    ctx.translate(hx, COOP_ARENA.groundY);
    ctx.scale(coop.heroDir, 1);
    ctx.drawImage(actSheet, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    ctx.restore();
    if (activeBubbles && coop.heroLine && coop.phase !== "idle") {
      activeBubbles.push({
        name: heroName || "R.",
        text: coop.heroLine,
        screenX: hx,
        headY: COOP_ARENA.groundY - 62,
        dist: 0,
        priority: -2,
      });
    }
  }

  // 7) All 4 expressive animated chicken personalities!
  if (imgs.chicken) {
    for (const ch of coop.chickens) {
      if (ch.state === "penned_poppy" || ch.state === "penned_hero") continue;
      const meta = KIND_META[ch.kind];
      const pose = (ch.state === "held_poppy" || ch.state === "held_hero")
        ? 3
        : ch.y < COOP_ARENA.groundY - 4
          ? 2
          : (Math.floor(ch.animT) % 2);
      const frame = meta.row * 4 + pose;
      const cx = Math.round(ch.x - camX);
      const cy = Math.round(ch.y);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(ch.dir, 1);
      ctx.drawImage(imgs.chicken, frame * 24, 0, 24, 24, -12, -22, 24, 24);
      ctx.restore();
      if (ch.kind === "rooster" && ch.state === "free" && drawPixelText) {
        drawPixelText(ctx, cx - 5, cy - 28, "2PT", "#fad672", "#1b1224");
      }
    }
  }

  // Carry prompt right above West Coop!
  if (coop.phase === "play" && coop.poppyCarryId) {
    drawWorldPrompt(COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 58, "E LATCH!", 4);
  }

  // Floating feathers, shock rings & popups!
  for (const sr of coop.shockRings) {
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
  for (const f of coop.feathers) {
    const a = Math.max(0, 1 - f.life / f.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = f.color;
    ctx.fillRect(Math.round(f.x - camX), Math.round(f.y), 3, 2);
    ctx.globalAlpha = 1;
  }
  if (drawPixelText) {
    for (const pp of coop.popups) {
      const a = Math.max(0, 1 - pp.life / pp.maxLife);
      ctx.globalAlpha = a;
      drawPixelText(ctx, Math.round(pp.x - camX - (pp.text.length * 4) * 0.5), Math.round(pp.y), pp.text, pp.color, "#1b1224");
      ctx.globalAlpha = 1;
    }
  }
}
