// Cooperative-Competitive Barn Mini-Game: "Runaway Chicken Coop Race with R."
// Located on the wide open Lantern Road clearing (x = 13176..13500, groundY = 208).
//   - Barn Keeper Govind asks Poppy & R. to pen escaped hens back into wooden coops.
//   - Catch -> Carry -> Lock-In loop ([E] or Click to grab; bring to West Coop to latch!).
//   - 4 distinct chicken personalities (White Clucker, Amber Sprinter, Speckled Hay-Hopper,
//     Golden Rooster worth 2 pts!).
//   - Lively human R. AI chases hens one by one with dive lunges that can whiff, stumble
//     recoveries, flapping hens wriggling free mid-carry, and rotating banter while moving!
//   - On any loss or tie, R.'s crate bursts in a wide fan across the whole yard (never clumping
//     beside Govind), R. reacts right away and immediately scrambles back after the loose hens
//     instead of freezing or teleporting between rounds.

export const COOP_ARENA = {
  x0: 13176,
  x1: 13500,
  groundY: 208,
  barnX: 13144,
  keeperX: 13224,
  poppyCoopX: 13262,
  heroCoopX: 13468,
  leftPlayX: 13300,
  rightPlayX: 13428,
  hayBales: [
    { x: 13310, w: 32, h: 18 },
    { x: 13358, w: 32, h: 18 },
    { x: 13390, w: 32, h: 18 },
  ],
  roundDuration: 46.0,
};

const MISHAP_KINDS = ["latch_slip", "sneeze_scatter", "trip_tumble"];

const KIND_META = {
  white:   { row: 0, pts: 1, speed: 58, jumpProb: 0.012, fleeDist: 52, slipChance: 0.14 },
  amber:   { row: 1, pts: 1, speed: 92, jumpProb: 0.018, fleeDist: 64, slipChance: 0.28 },
  speckle: { row: 2, pts: 1, speed: 70, jumpProb: 0.038, fleeDist: 60, slipChance: 0.24 },
  rooster: { row: 3, pts: 2, speed: 82, jumpProb: 0.028, fleeDist: 68, slipChance: 0.34 },
};

const HERO_BANTER = {
  chase: [
    "Hey! Come back here, little sprinter!",
    "Left flank! No, right flank! Stop zigzagging!",
    "I swear these hens run faster than I do.",
    "One down soon... probably... maybe!",
  ],
  rooster: [
    "Eyes on the golden rooster, that one counts double!",
    "Oh no you don't, shiny feathers!",
  ],
  whiff: [
    "WHOA - okay that hen definitely juked me!",
    "Missed! Ground was slippery, totally the hay!",
    "Hey! Hopping over my hands is cheating!",
    "Face-full of feathers, zero chicken.",
  ],
  drop: [
    "Hey, stop flapping! Come back here!",
    "Dropped it! Tiny bird, huge attitude!",
    "Nope, lost my grip - chasing it again!",
  ],
  catch: [
    "Ha! Got one! Hold still, featherball!",
    "Mine! Off to the East crate we go!",
    "Quick, don't peek at my footwork!",
  ],
  latch: [
    "In you go! Stay put this time!",
    "Locked tight! Next bird, coming through!",
    "Alright, racing straight back out for another!",
  ],
};

function pickBanter(coop, key) {
  const pool = HERO_BANTER[key] || HERO_BANTER.chase;
  let idx = Math.floor(Math.random() * pool.length);
  if (idx === coop.lastBanterIdx[key] && pool.length > 1) idx = (idx + 1) % pool.length;
  coop.lastBanterIdx[key] = idx;
  coop.heroLine = pool[idx];
  coop.heroLineTimer = 2.6;
}

function spawnFlockForRound(attempt) {
  const roster = attempt <= 1
    ? ["white", "white", "white", "amber", "speckle", "rooster"]
    : attempt === 2
      ? ["white", "amber", "amber", "speckle", "speckle", "rooster", "white"]
      : ["amber", "amber", "speckle", "speckle", "rooster", "rooster", "amber"];
  const span = COOP_ARENA.rightPlayX - COOP_ARENA.leftPlayX;
  const slots = roster.length;
  return roster.map((kind, idx) => {
    const baseSlot = COOP_ARENA.leftPlayX + ((idx + 0.5) / slots) * span;
    const jitter = ((idx % 2 === 0 ? -1 : 1) * 6);
    return {
      id: `ch-${attempt}-${idx}`,
      kind,
      x: Math.max(COOP_ARENA.leftPlayX, Math.min(COOP_ARENA.rightPlayX, baseSlot + jitter)),
      y: COOP_ARENA.groundY - (idx % 3 === 1 ? 18 : 0),
      vx: (idx % 2 === 0 ? 1 : -1) * (20 + (idx % 3) * 10),
      vy: 0,
      dir: idx % 2 === 0 ? 1 : -1,
      state: "free", // free | held_poppy | held_hero | penned_poppy | penned_hero
      animT: idx * 0.7,
      hopCd: 0.7 + (idx % 3) * 0.5,
      dashCd: 0,
      fakeCd: 1.4 + (idx % 3) * 0.5,
      escapeLock: 0,
    };
  });
}

export function createChickenCoop() {
  return {
    active: false,
    won: false,
    heroExited: false,
    wonT: 0,
    attempt: 1,
    phase: "idle", // idle | play | mishap | won
    timer: COOP_ARENA.roundDuration,
    finishDelay: 0,
    mishapTimer: 0,
    mishapKind: "latch_slip",
    mishapBurstDone: false,
    poppyScore: 0,
    heroScore: 0,
    poppyCarryId: null,
    heroCarryId: null,
    heroCarrySlipChecked: false,
    heroCarrySlipAt: 0,
    heroX: 13394,
    heroPrevX: 13394,
    heroDir: -1,
    heroDelay: 0,
    heroState: "idle", // idle | chase | windup | dive | carry | stumble | mishap
    heroStateTimer: 0,
    heroTargetId: null,
    heroTargetTime: 0,
    heroMoving: false,
    heroLine: "",
    heroLineTimer: 0,
    heroChatCd: 1.8,
    lastBanterIdx: {},
    keeperLine: "My hens slipped the latch again! Grab 'em [E/Click] & race R.?",
    chickens: spawnFlockForRound(1),
    feathers: [],
    popups: [],
    shockRings: [],
    coopBurstTimer: 0,
    poppyPenBounce: 0,
    heroPenBounce: 0,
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

function scatterFlockEvenly(coop, originX) {
  const escaped = coop.chickens.filter(
    (ch) => ch.state === "penned_hero" || ch.state === "free" || ch.state === "held_hero" || ch.state === "held_poppy"
  );
  const span = COOP_ARENA.rightPlayX - COOP_ARENA.leftPlayX - 10;
  escaped.forEach((ch, idx) => {
    const u = escaped.length <= 1 ? 0.5 : idx / (escaped.length - 1);
    const targetX = COOP_ARENA.leftPlayX + 6 + u * span;
    const flightT = 0.65 + (idx % 3) * 0.14;
    ch.state = "free";
    ch.x = originX - 8 + (idx % 3 - 1) * 8;
    ch.y = COOP_ARENA.groundY - 16 - (idx % 2) * 8;
    ch.vx = (targetX - ch.x) / flightT;
    ch.vy = -125 - (idx % 3) * 28;
    ch.dir = ch.vx >= 0 ? 1 : -1;
    ch.hopCd = 0.6 + (idx % 3) * 0.35;
    ch.escapeLock = 0.45;
  });
}

function separateChickens(chickens, dt) {
  for (let i = 0; i < chickens.length; i++) {
    const a = chickens[i];
    if (a.state !== "free") continue;
    for (let j = i + 1; j < chickens.length; j++) {
      const b = chickens[j];
      if (b.state !== "free") continue;
      if (Math.abs(a.y - b.y) > 16) continue;
      const dx = a.x - b.x;
      if (Math.abs(dx) < 20) {
        const push = (dx >= 0 ? 1 : -1) * (20 - Math.abs(dx)) * 2.8 * dt;
        a.x += push;
        b.x -= push;
      }
    }
  }
}

export function startCoopRace(coop, audio, helpers, fromMishap = false) {
  if (!coop) return false;
  if (!fromMishap && (coop.phase === "play" || coop.phase === "mishap")) return false;
  coop.active = true;
  coop.phase = "play";
  coop.heroExited = false;
  coop.wonT = 0;
  coop.timer = COOP_ARENA.roundDuration;
  coop.finishDelay = 0;
  coop.mishapTimer = 0;
  coop.mishapBurstDone = false;
  coop.coopBurstTimer = 0;
  coop.poppyCarryId = null;
  coop.heroCarryId = null;
  coop.heroCarrySlipChecked = false;
  coop.heroScore = 0;
  // Reset both scores fairly on retry/mishap so neither side keeps stale points.
  coop.poppyScore = 0;
  // On retry straight out of a mishap, keep R. running continuously where he stands!
  if (!fromMishap) {
    if (!coop.heroExited) coop.heroX = 13394;
    else coop.heroX = 13468;
    coop.heroDelay = 0.45;
    coop.chickens = spawnFlockForRound(coop.attempt);
  } else {
    coop.heroDelay = 0;
    const remaining = coop.chickens.filter((c) => c.state === "free").length;
    if (remaining < 3) {
      coop.chickens = spawnFlockForRound(coop.attempt);
    }
  }
  coop.heroState = "chase";
  coop.heroStateTimer = 0;
  coop.heroTargetId = null;
  coop.heroTargetTime = 0;
  coop.heroChatCd = 2.0;
  coop.heroLine = fromMishap
    ? "Okay, fresh start! Catching these one by one now!"
    : coop.attempt === 1
      ? "Game on! West Coop is yours, East Crate is mine!"
      : "Rematch! No fumbling latches this round, promise.";
  coop.heroLineTimer = 2.8;
  coop.keeperLine = "";
  addFeathers(coop, 13348, COOP_ARENA.groundY - 22, 14, "#fff4e2");
  audio?.playBell?.(1);
  helpers?.buzz?.([20, 24]);
  helpers?.showWhisper?.("Catch loose hens [E/Click] -> carry to West Coop! Beat R.'s score!", 4.0);
  return true;
}

export function interactChickenCoop(coop, player, audio, helpers) {
  if (!coop) return false;
  if (Math.abs(player.x - COOP_ARENA.keeperX) < 52 && (coop.phase === "idle" || coop.phase === "won")) {
    if (coop.phase === "won") {
      coop.attempt += 1;
      coop.poppyScore = 0;
    }
    return startCoopRace(coop, audio, helpers, false);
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
        coop.poppyPenBounce = 0.28;
        addFeathers(coop, COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 18, pts > 1 ? 14 : 7, pts > 1 ? "#fad672" : "#fff4e2");
        addPopup(coop, COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 46, pts > 1 ? "+2 ROOSTER!" : "+1 LATCHED!", "#fad672");
        audio?.playPedestal?.(Math.min(4, coop.poppyScore));
        helpers?.buzz?.(16);
      }
      coop.poppyCarryId = null;
      return true;
    }
    return false;
  }

  // Catch nearest loose chicken within generous 38px grab range!
  let best = null;
  let bestDist = 38;
  for (const ch of coop.chickens) {
    if (ch.state !== "free") continue;
    const d = Math.hypot(player.x - ch.x, (player.y - 14) - (ch.y - 10));
    if (d < bestDist) {
      bestDist = d;
      best = ch;
    }
  }
  if (best) {
    // Team-Pincer puzzle on the Gold Boss Rooster: jukes solo grabs once unless R. corners the other side!
    if (best.kind === "rooster" && Math.abs(best.x - coop.heroX) > 78 && (coop.roosterJukes || 0) < 2) {
      coop.roosterJukes = (coop.roosterJukes || 0) + 1;
      best.vy = -128;
      best.vx = (best.x >= player.x ? 1 : -1) * 112;
      addFeathers(coop, best.x, best.y - 12, 6, "#fad672");
      addPopup(coop, best.x, best.y - 28, "SOLO JUKE! HERD TO R.!", "#fad672");
      coop.heroLine = "That gold rooster's slippery! Chase him toward my side so we corner him together!";
      coop.heroLineTimer = 3.0;
      audio?.playBirdFlush?.();
      return true;
    }
    best.state = "held_poppy";
    coop.poppyCarryId = best.id;
    player.scaleX = 1.22;
    player.scaleY = 0.78;
    addFeathers(coop, best.x, best.y - 12, 8, best.kind === "rooster" ? "#fad672" : "#fff4e2");
    addPopup(coop, best.x, best.y - 26, best.kind === "rooster" ? "PINCER CATCH! 2PT!" : "GOT ONE!", "#c9ebf2");
    if (best.kind === "rooster") {
      audio?.playCatchSnap?.();
      helpers?.onHitstop?.(0.058);
      helpers?.onZoom?.(0.072, 0.56, best.x, best.y - 16);
    } else {
      audio?.playStyleSwap?.();
    }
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
    coop.heroLine = "Ha! Wait - why is my crate latch rattling like that...?";
  } else if (coop.mishapKind === "sneeze_scatter") {
    coop.heroLine = "Wait - is that a feather by my nose...? uh-oh!";
  } else {
    coop.heroLine = "Watch this smooth victory key spin-";
  }
  coop.heroLineTimer = 2.6;
  audio?.playNoteRing?.(0);
  helpers?.addShake?.(0.18, 1.8);
}

function finishRound(coop, audio, helpers) {
  if (coop.poppyScore > coop.heroScore) {
    coop.phase = "won";
    coop.won = true;
    coop.poppyCarryId = null;
    coop.heroCarryId = null;
    for (const ch of coop.chickens) {
      if (ch.state === "held_poppy" || ch.state === "held_hero") {
        ch.state = "free";
        ch.y = COOP_ARENA.groundY;
      }
    }
    coop.heroLine = "Okay, fair win! Meet me east by Mirror Lake for lanterns!";
    coop.heroLineTimer = 2.8;
    coop.wonT = 0;
    coop.heroExited = false;
    coop.keeperLine = "Ha! Never seen anyone out-catch him. Here's a Barn Ribbon!";
    addFeathers(coop, 13340, COOP_ARENA.groundY - 40, 26, "#fad672");
    addShockRing(coop, COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 24, 52, "#fad672");
    audio?.playVictorySwell?.();
    helpers?.onZoom?.(0.08, 0.85, COOP_ARENA.poppyCoopX + 20, COOP_ARENA.groundY - 24);
    helpers?.buzz?.([20, 26, 36]);
    helpers?.onWinCoop?.();
    helpers?.triggerMagicCleanse?.(COOP_ARENA.poppyCoopX, COOP_ARENA.groundY, "COOP CHAMPION!", true);
  } else {
    triggerLossMishap(coop, audio, helpers);
  }
}

function chooseHeroTarget(coop) {
  let best = null;
  let bestScore = Infinity;
  for (const ch of coop.chickens) {
    if (ch.state !== "free") continue;
    const dist = Math.abs(ch.x - coop.heroX);
    // Bias slightly toward the golden rooster when nearby, without ignoring closer hens!
    const score = ch.kind === "rooster" ? dist * 0.78 : dist;
    if (score < bestScore) {
      bestScore = score;
      best = ch;
    }
  }
  coop.heroTargetId = best ? best.id : null;
  coop.heroTargetTime = 0;
  return best;
}

function stepHeroChasingAI(coop, dt, audio) {
  coop.heroPrevX = coop.heroX;
  coop.heroDelay = Math.max(0, (coop.heroDelay || 0) - dt);
  coop.heroChatCd = Math.max(0, (coop.heroChatCd || 0) - dt);
  const heroSpeed = coop.attempt === 1 ? 60 : coop.attempt === 2 ? 70 : 78;

  if (coop.heroDelay > 0) {
    coop.heroMoving = true;
    coop.heroDir = -1;
    coop.heroX = Math.max(COOP_ARENA.x0 + 18, Math.min(COOP_ARENA.x1 - 18, coop.heroX - 28 * dt));
    return;
  }

  // Carrying ONE captured hen toward East Crate (can occasionally wriggle free!)
  if (coop.heroCarryId) {
    const ch = coop.chickens.find((c) => c.id === coop.heroCarryId);
    coop.heroDir = 1;
    coop.heroX += heroSpeed * 0.84 * dt;
    coop.heroState = "carry";
    coop.heroMoving = true;
    if (ch && !coop.heroCarrySlipChecked && coop.heroX >= coop.heroCarrySlipAt) {
      coop.heroCarrySlipChecked = true;
      const slipChance = KIND_META[ch.kind].slipChance;
      if (Math.random() < slipChance) {
        ch.state = "free";
        ch.x = coop.heroX - 6;
        ch.y = COOP_ARENA.groundY - 28;
        ch.vx = -76 - Math.random() * 34;
        ch.vy = -126;
        ch.dir = -1;
        ch.escapeLock = 0.8;
        coop.heroCarryId = null;
        coop.heroState = "stumble";
        coop.heroStateTimer = 0.62;
        addFeathers(coop, ch.x, ch.y, 9, ch.kind === "rooster" ? "#fad672" : "#fff4e2");
        addPopup(coop, coop.heroX, COOP_ARENA.groundY - 48, "SLIPPED!", "#f26b4a");
        pickBanter(coop, "drop");
        audio?.playNoteRing?.(1);
        return;
      }
    }
    if (coop.heroX >= COOP_ARENA.heroCoopX - 18) {
      if (ch) {
        ch.state = "penned_hero";
        ch.x = COOP_ARENA.heroCoopX;
        ch.y = COOP_ARENA.groundY;
        coop.heroScore += KIND_META[ch.kind].pts;
        coop.heroPenBounce = 0.28;
        addFeathers(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 18, 8, "#fff4e2");
        addPopup(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 46, `+${KIND_META[ch.kind].pts} R.!`, "#f26b4a");
        pickBanter(coop, "latch");
      }
      coop.heroCarryId = null;
      coop.heroState = "chase";
      coop.heroTargetId = null;
    }
    return;
  }

  // Brief comedic stumble recovery after whiffing or losing a struggling bird!
  if (coop.heroState === "stumble") {
    coop.heroStateTimer -= dt;
    coop.heroMoving = false;
    if (coop.heroStateTimer <= 0) {
      coop.heroState = "chase";
      coop.heroTargetId = null;
    }
    return;
  }

  // Telegraph crouch right before R. dives at a hen!
  if (coop.heroState === "windup") {
    coop.heroStateTimer -= dt;
    coop.heroMoving = false;
    if (coop.heroStateTimer <= 0) {
      coop.heroState = "dive";
      coop.heroStateTimer = 0.28;
      const target = coop.chickens.find((c) => c.id === coop.heroTargetId && c.state === "free");
      const dir = target ? (target.x >= coop.heroX ? 1 : -1) : coop.heroDir;
      coop.heroDir = dir;
      // Give the bird a sporting chance to hop or dash clear of his lunge!
      if (target && target.y >= COOP_ARENA.groundY - 6 && Math.random() < 0.34) {
        target.vy = -126;
        target.vx = dir * (KIND_META[target.kind].speed * 1.15);
        target.dir = dir;
      }
    }
    return;
  }

  // Active forward dive grab: hits cleanly OR whiffs into a dusty stumble!
  if (coop.heroState === "dive") {
    coop.heroStateTimer -= dt;
    coop.heroX += coop.heroDir * (heroSpeed * 1.55) * dt;
    coop.heroMoving = true;
    const target = coop.chickens.find((c) => c.id === coop.heroTargetId && c.state === "free");
    if (target && Math.abs(target.x - coop.heroX) < 20 && target.y >= COOP_ARENA.groundY - 18) {
      target.state = "held_hero";
      coop.heroCarryId = target.id;
      coop.heroCarrySlipChecked = false;
      coop.heroCarrySlipAt = Math.min(COOP_ARENA.heroCoopX - 30, coop.heroX + (COOP_ARENA.heroCoopX - coop.heroX) * 0.48);
      coop.heroState = "carry";
      addFeathers(coop, target.x, target.y - 10, 7, target.kind === "rooster" ? "#fad672" : "#fff4e2");
      pickBanter(coop, "catch");
      return;
    }
    if (coop.heroStateTimer <= 0) {
      coop.heroState = "stumble";
      coop.heroStateTimer = 0.58;
      addFeathers(coop, coop.heroX, COOP_ARENA.groundY - 8, 5, "#fff4e2");
      addPopup(coop, coop.heroX, COOP_ARENA.groundY - 46, "MISSED!", "#c9ebf2");
      pickBanter(coop, "whiff");
      audio?.playSlide?.();
    }
    return;
  }

  // Active non-stop chasing one hen at a time with live banter!
  let target = coop.chickens.find((c) => c.id === coop.heroTargetId && c.state === "free");
  coop.heroTargetTime += dt;
  if (!target || coop.heroTargetTime > 3.6) {
    target = chooseHeroTarget(coop);
  }
  if (target) {
    const dx = target.x - coop.heroX;
    coop.heroDir = dx >= 0 ? 1 : -1;
    coop.heroX += Math.sign(dx) * Math.min(Math.abs(dx), heroSpeed * dt);
    coop.heroMoving = Math.abs(dx) > 3;
    if (coop.heroChatCd <= 0) {
      coop.heroChatCd = 3.2;
      pickBanter(coop, target.kind === "rooster" ? "rooster" : "chase");
    }
    if (Math.abs(dx) < 28 && target.y >= COOP_ARENA.groundY - 22 && (target.escapeLock || 0) <= 0) {
      coop.heroState = "windup";
      coop.heroStateTimer = 0.16;
    }
  } else {
    coop.heroMoving = false;
  }
}

export function stepChickenCoop(coop, dt, player, audio, helpers) {
  if (!coop) return;

  coop.coopBurstTimer = Math.max(0, coop.coopBurstTimer - dt);
  coop.poppyPenBounce = Math.max(0, (coop.poppyPenBounce || 0) - dt);
  coop.heroPenBounce = Math.max(0, (coop.heroPenBounce || 0) - dt);
  if (coop.heroLineTimer > 0) {
    coop.heroLineTimer = Math.max(0, coop.heroLineTimer - dt);
  }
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

  const nearYard = player.x > COOP_ARENA.x0 - 160 && player.x < COOP_ARENA.x1 + 36;
  const farFromYard = player.x < COOP_ARENA.x0 - 120 || player.x > COOP_ARENA.x1 + 120;
  if (!nearYard && coop.phase === "idle") {
    coop.active = false;
    return;
  }
  if (farFromYard && (coop.phase === "play" || coop.phase === "mishap")) {
    coop.active = false;
    coop.phase = "idle";
    coop.poppyCarryId = null;
    coop.heroCarryId = null;
    coop.poppyScore = 0;
    coop.heroScore = 0;
    coop.heroX = 13394;
    coop.heroMoving = false;
    coop.heroState = "idle";
    coop.heroLine = "";
    coop.heroLineTimer = 0;
    coop.chickens = spawnFlockForRound(coop.attempt);
    return;
  }

  if (coop.phase === "idle" && nearYard) {
    coop.active = true;
    coop.heroDir = player.x < coop.heroX ? -1 : 1;
    for (const ch of coop.chickens) {
      if (ch.state !== "free") continue;
      ch.animT += dt * 5;
      ch.x += ch.vx * 0.25 * dt;
      if (ch.x < COOP_ARENA.leftPlayX) { ch.x = COOP_ARENA.leftPlayX; ch.vx = Math.abs(ch.vx); ch.dir = 1; }
      if (ch.x > COOP_ARENA.rightPlayX) { ch.x = COOP_ARENA.rightPlayX; ch.vx = -Math.abs(ch.vx); ch.dir = -1; }
    }
    separateChickens(coop.chickens, dt);
    return;
  }

  if (coop.phase === "won") {
    coop.wonT = (coop.wonT || 0) + dt;
    if (coop.heroExited) {
      coop.heroMoving = false;
      return;
    }
    // Linger warmly beside Poppy until she actually decides to head east toward Mirror Lake (never walk off on a timer!).
    const poppyLeaving = player.x > Math.max(13540, coop.heroX + 96);
    if (!poppyLeaving) {
      coop.heroMoving = false;
      coop.heroDir = player.x >= coop.heroX ? 1 : -1;
      if (coop.wonT > 2.2) {
        coop.heroLine = "Best barn team ever. Take a breather - walk east when you want Mirror Lake!";
      }
      return;
    }
    // Same single R. walks calmly east past the crate straight to Mirror Lake (14000), handing off cleanly!
    coop.heroDir = 1;
    coop.heroMoving = true;
    coop.heroX += 84 * dt;
    if (coop.heroX >= 13998) {
      coop.heroX = 14000;
      coop.heroMoving = false;
      coop.heroExited = true;
    }
    return;
  }

  // Creative comedic mishap sequence: bursts hens wide across the whole yard,
  // R. reacts live AND scrambles back after the flock immediately, then restarts cleanly!
  if (coop.phase === "mishap") {
    coop.mishapTimer += dt;
    if (coop.mishapTimer >= 1.05 && !coop.mishapBurstDone) {
      coop.mishapBurstDone = true;
      coop.coopBurstTimer = 2.2;
      coop.heroScore = 0;
      addShockRing(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 22, 46, "#fad672");
      addFeathers(coop, COOP_ARENA.heroCoopX, COOP_ARENA.groundY - 26, 26, "#fff4e2");
      helpers?.addShake?.(0.30, 3.2);
      helpers?.onZoom?.(0.068, 0.58, COOP_ARENA.heroCoopX - 10, COOP_ARENA.groundY - 26);
      helpers?.onHitstop?.(0.05);
      helpers?.buzz?.([28, 22, 36]);
      audio?.playHowlWarning?.();
      const shout = coop.mishapKind === "latch_slip"
        ? "SNAP! LATCH BROKE!"
        : coop.mishapKind === "sneeze_scatter"
          ? "ACHOO!"
          : "BONK! FREE!";
      addPopup(coop, COOP_ARENA.heroCoopX - 10, COOP_ARENA.groundY - 58, shout, "#f26b4a");
      scatterFlockEvenly(coop, COOP_ARENA.heroCoopX - 12);
      coop.heroLine = coop.mishapKind === "latch_slip"
        ? "Wait - did the latch just snap?! Okay, chasing them back!"
        : coop.mishapKind === "sneeze_scatter"
          ? "Feather allergy! Going after them right now - your lead!"
          : "Showboating cancelled! Getting every single one back!";
      coop.heroLineTimer = 2.6;
    }

    // Keep loose bursting hens bouncing evenly across the yard (NEVER piling beside Govind!)
    for (const ch of coop.chickens) {
      if (ch.state !== "free") continue;
      ch.escapeLock = Math.max(0, (ch.escapeLock || 0) - dt);
      ch.animT += dt * 11;
      ch.vy += 260 * dt;
      ch.x += ch.vx * dt;
      ch.y += ch.vy * dt;
      if (ch.y >= COOP_ARENA.groundY) { ch.y = COOP_ARENA.groundY; ch.vy = 0; ch.vx *= 0.72; }
      if (ch.x < COOP_ARENA.leftPlayX) { ch.x = COOP_ARENA.leftPlayX; ch.vx = Math.abs(ch.vx) * 0.55; ch.dir = 1; }
      if (ch.x > COOP_ARENA.rightPlayX) { ch.x = COOP_ARENA.rightPlayX; ch.vx = -Math.abs(ch.vx) * 0.55; ch.dir = -1; }
    }
    separateChickens(coop.chickens, dt);

    // After the quick shock beat, R. runs right back into the yard chasing the scattered hens!
    if (coop.mishapBurstDone && coop.mishapTimer >= 1.95) {
      coop.heroDir = -1;
      coop.heroX = Math.max(13360, coop.heroX - 72 * dt);
      coop.heroMoving = coop.heroX > 13361;
    } else {
      coop.heroMoving = false;
    }

    // Deadlock FIXED: always pass fromMishap = true so startCoopRace restarts cleanly ONCE!
    if (coop.mishapTimer >= 3.35) {
      coop.attempt += 1;
      startCoopRace(coop, audio, helpers, true);
    }
    return;
  }

  // === ACTIVE PLAY ===
  coop.timer = Math.max(0, coop.timer - dt);

  if (coop.poppyCarryId && Math.abs(player.vx) > 120) {
    player.vx *= 0.84;
  }
  if (coop.poppyCarryId && Math.abs(player.x - COOP_ARENA.poppyCoopX) < 34) {
    interactChickenCoop(coop, player, audio, helpers);
  }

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
    ch.escapeLock = Math.max(0, (ch.escapeLock || 0) - dt);

    // Closest chaser threat (Poppy or R.), dodging past walls back toward center!
    const dPoppy = ch.x - player.x;
    const dHero = ch.x - coop.heroX;
    const nearest = Math.abs(dPoppy) < Math.abs(dHero) ? dPoppy : dHero;
    if (Math.abs(nearest) < meta.fleeDist) {
      let runDir = nearest >= 0 ? 1 : -1;
      // Avoid pinning straight into Govind or East crate: juke inward past the chaser!
      if (ch.x < COOP_ARENA.leftPlayX + 18 && runDir < 0) runDir = 1;
      if (ch.x > COOP_ARENA.rightPlayX - 18 && runDir > 0) runDir = -1;
      if (ch.kind === "rooster" && ch.fakeCd <= 0 && Math.abs(nearest) < 38) {
        ch.fakeCd = 2.6;
        ch.vx = -runDir * meta.speed * 1.28;
        ch.dir = -runDir;
        ch.vy = -125;
        addPopup(coop, ch.x, ch.y - 24, "JUKE!", "#fad672");
      } else {
        ch.vx += (runDir * meta.speed - ch.vx) * Math.min(1, dt * 6.0);
        ch.dir = runDir;
      }
      if (ch.y >= COOP_ARENA.groundY - 1 && ch.hopCd <= 0 && Math.random() < meta.jumpProb * 10) {
        ch.vy = ch.kind === "speckle" ? -168 : -118;
        ch.hopCd = 1.45;
      }
    } else {
      ch.vx *= Math.pow(0.45, dt);
      if (Math.abs(ch.vx) < 12) ch.vx = ch.dir * 20;
    }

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
    if (ch.x < COOP_ARENA.leftPlayX) {
      ch.x = COOP_ARENA.leftPlayX;
      ch.vx = Math.max(38, Math.abs(ch.vx));
      if (ch.y >= COOP_ARENA.groundY - 1) ch.vy = -88;
      ch.dir = 1;
    }
    if (ch.x > COOP_ARENA.rightPlayX) {
      ch.x = COOP_ARENA.rightPlayX;
      ch.vx = -Math.max(38, Math.abs(ch.vx));
      if (ch.y >= COOP_ARENA.groundY - 1) ch.vy = -88;
      ch.dir = -1;
    }
  }
  separateChickens(coop.chickens, dt);

  stepHeroChasingAI(coop, dt, audio);
  coop.heroX = Math.max(COOP_ARENA.leftPlayX - 10, Math.min(COOP_ARENA.x1 - 36, coop.heroX));

  if (coop.timer <= 0) {
    finishRound(coop, audio, helpers);
  } else if (freeCount === 0) {
    coop.finishDelay += dt;
    if (coop.finishDelay >= 0.45) {
      finishRound(coop, audio, helpers);
    }
  }
}

export function drawChickenCoop(ctx, coop, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText, hideHero = false) {
  if (!coop) return;
  const gx0 = Math.round(COOP_ARENA.barnX - camX);
  if (gx0 < -420 || gx0 > virtualW + 240) return;

  if (imgs.barnHouse) {
    ctx.drawImage(imgs.barnHouse, Math.round(COOP_ARENA.barnX - camX), COOP_ARENA.groundY - 88);
  }

  ctx.fillStyle = "#1b1224";
  ctx.fillRect(Math.round(COOP_ARENA.x0 + 18 - camX), COOP_ARENA.groundY - 12, COOP_ARENA.x1 - COOP_ARENA.x0 - 36, 3);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(Math.round(COOP_ARENA.x0 + 19 - camX), COOP_ARENA.groundY - 11, COOP_ARENA.x1 - COOP_ARENA.x0 - 38, 1);

  if (imgs.hayBale) {
    for (const hb of COOP_ARENA.hayBales) {
      ctx.drawImage(imgs.hayBale, Math.round(hb.x - camX), COOP_ARENA.groundY - 20);
    }
  }

  if (imgs.coopPen) {
    const drawPenWithBounce = (centerX, frame, bounceT) => {
      const u = bounceT > 0 ? bounceT / 0.28 : 0;
      const shakeX = u > 0 ? Math.round(Math.sin(time * 58) * u * 2.5) : 0;
      const scaleX = 1 + Math.sin(u * Math.PI) * 0.12;
      const scaleY = 1 - Math.sin(u * Math.PI) * 0.11;
      ctx.save();
      ctx.translate(Math.round(centerX - camX) + shakeX, COOP_ARENA.groundY + 2);
      ctx.scale(scaleX, scaleY);
      ctx.drawImage(imgs.coopPen, frame * 60, 0, 60, 48, -30, -48, 60, 48);
      ctx.restore();
    };
    drawPenWithBounce(COOP_ARENA.poppyCoopX, 0, coop.poppyPenBounce || 0);
    const rFrame = coop.coopBurstTimer > 0 ? 1 : 0;
    drawPenWithBounce(COOP_ARENA.heroCoopX, rFrame, coop.heroPenBounce || 0);
  }
  if (drawPixelText && (coop.phase === "play" || coop.phase === "mishap" || Math.abs(player.x - 13340) < 195)) {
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

  const actSheet = imgs.companionAction || imgs.companion;
  const useAct = Boolean(imgs.companionAction);
  if (actSheet && coop.active && !hideHero && !coop.heroExited) {
    const hx = Math.round(coop.heroX - camX);
    // Use calm companion_sheet walking/idle frames when not actively lunging/stumbling/diving (no sprint-at-turtle-speed!).
    const isActionFrame = useAct && (
      coop.heroState === "stumble" || coop.heroState === "windup" || coop.heroState === "dive"
      || (coop.phase === "mishap" && coop.mishapBurstDone)
    );
    const useSprite = isActionFrame ? actSheet : imgs.companion;
    let frame = 0;
    if (isActionFrame) {
      if (coop.phase === "mishap" && coop.mishapBurstDone) frame = coop.mishapKind === "trip_tumble" ? 12 : 11;
      else if (coop.heroState === "stumble") frame = 12;
      else if (coop.heroState === "windup") frame = 6;
      else frame = 8; // Forward dash lunge frame for dive (instead of standing wave frame 3).
    } else if (imgs.companion) {
      frame = coop.heroMoving ? (Math.floor(time * 9) % 2 === 0 ? 1 : 2) : (coop.phase === "won" ? 3 : 0);
    }
    ctx.save();
    ctx.translate(hx, COOP_ARENA.groundY);
    ctx.scale(coop.heroDir, 1);
    ctx.drawImage(useSprite, frame * 48, 0, 48, 48, -24, -42, 48, 48);
    ctx.restore();
    // Signature comedy payoff on win: Gold Boss Rooster perches proudly right on R.'s head + spinning golden feather!
    if (coop.phase === "won" && !coop.heroMoving) {
      if (imgs.festivalActors) {
        const bobR = Math.round(Math.sin(time * 4.5) * 1);
        ctx.drawImage(imgs.festivalActors, 3 * 48, 1 * 48, 48, 48, hx - 24, COOP_ARENA.groundY - 76 + bobR, 48, 48);
      }
      if ((coop.wonT || 0) < 6.0) {
        const fxGold = Math.round(((hx + (player.x - camX)) * 0.5) + Math.sin(time * 2.8) * 10);
        const fyGold = Math.round(COOP_ARENA.groundY - 56 + ((coop.wonT || 0) * 8));
        ctx.save();
        ctx.translate(fxGold, Math.min(COOP_ARENA.groundY - 8, fyGold));
        ctx.rotate(time * 2.4);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(-3, -2, 6, 4);
        ctx.fillStyle = "#fad672"; ctx.fillRect(-2, -1, 4, 2);
        ctx.restore();
      }
    }
    if (coop.phase === "won" && imgs.chicken) {
      // Two happy hens bobbing proudly on the West Coop roof rail!
      for (let hi = 0; hi < 2; hi++) {
        const perchX = Math.round(COOP_ARENA.poppyCoopX - 10 + hi * 20 - camX);
        const perchY = COOP_ARENA.groundY - 34 + Math.round(Math.sin(time * 5 + hi * 2) * 1);
        ctx.drawImage(imgs.chicken, (hi * 4) * 24, 0, 24, 24, perchX - 12, perchY - 22, 24, 24);
      }
    }
    if (activeBubbles && coop.heroLine && coop.phase !== "idle" && coop.heroLineTimer > 0) {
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

  if (imgs.chicken) {
    for (const ch of coop.chickens) {
      if (ch.state === "penned_poppy" || ch.state === "penned_hero") continue;
      const meta = KIND_META[ch.kind];
      const pose = (ch.state === "held_poppy" || ch.state === "held_hero")
        ? (Math.floor(ch.animT) % 2 === 0 ? 2 : 3)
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

  if (coop.phase === "play" && coop.poppyCarryId) {
    drawWorldPrompt(COOP_ARENA.poppyCoopX, COOP_ARENA.groundY - 58, "E LATCH!", 4);
  }

  for (const sr of coop.shockRings) {
    const u = Math.min(1, sr.life / sr.maxLife);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - u);
    ctx.strokeStyle = sr.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(Math.round(sr.x - camX), Math.round(sr.y), sr.maxR * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const f of coop.feathers) {
    ctx.save();
    ctx.translate(Math.round(f.x - camX), Math.round(f.y));
    ctx.rotate(f.rot || 0);
    ctx.fillStyle = f.color;
    ctx.globalAlpha = Math.max(0, 1 - f.life / f.maxLife);
    ctx.fillRect(-1.5, -1, 3, 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (drawPixelText && (coop.phase === "play" || coop.phase === "mishap" || Math.abs(player.x - 13340) < 195)) {
    for (const pp of coop.popups) {
      drawPixelText(ctx, Math.round(pp.x - camX - pp.text.length * 2), Math.round(pp.y), pp.text, pp.color, "#1b1224");
    }
  }
}
