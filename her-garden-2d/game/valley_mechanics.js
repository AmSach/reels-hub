// Working Mechanical & Physical Intricacies Across All 8 Valley Biomes
// + Button-Driven Forever Pier Barkus Animations (on-model barkus_pier_sheet.png).
// Every mechanism is 100% non-blocking: either passive/reactive physics on contact
// OR an optional 1-press [E]/[F]/[Q]/[Shift] shortcut, speed boost, or playful trick.

export const MAILBOX_POS = { x: 134, y: 208 };
export const BROOK_SLUICE_POS = { x: 404, y: 208, dryStoneX: 528 };
export const AQUEDUCT_WHEEL_POS = { x: 2156, y: 208 };
export const WINDMILL_UPDRAFT_ZONE = { x: 2206, w: 42, topY: 108, baseY: 208 };
export const CIDER_PRESS_POS = { x: 4842, y: 208 };
export const SHISHI_ODOSHI_POS = { x: 6612, y: 192 };
export const BAMBOO_CHIME_SPOTS = [
  { id: "chime-1", x: 5552, y: 136 },
  { id: "chime-2", x: 5888, y: 136 },
  { id: "chime-3", x: 6948, y: 120 },
];
export const LOTUS_SPOUT_POS = { x: 7978, y: 192, dropX: 7954, waterY: 214 };
export const GLASSHOUSE_VENT_POS = { x: 9608, y: 208 };
export const GLASSHOUSE_THERMAL_ZONE = { x: 9670, w: 44, topY: 106, baseY: 208 };
export const RUIN_MOAT_LEVER_POS = { x: 11842, y: 208 };
export const RUIN_MOAT_PILLARS = [
  { id: "mp-1", x: 11912, w: 28, minPedestals: 1 },
  { id: "mp-2", x: 11992, w: 28, minPedestals: 2 },
  { id: "mp-3", x: 12052, w: 28, minPedestals: 3 },
];
export const PIER_BARKUS_HOME_X = 16382;
export const PIER_BRAZIER_POS = { x: 16412, y: 192 };
export const PIER_CLOCK_POS = { x: 16456, y: 192 };
export const PIER_LANTERN_POST_POS = { x: 16356, y: 192 };

const INK_DARK = "#1b1224";
const GOLD_BRIGHT = "#fad672";
const GOLD_WARM = "#e59638";
const CREAM_LIGHT = "#fff4e2";
const WATER_FOAM = "#c9ebf2";
const POPPY_RED = "#d83e3b";
const SAKURA_PINK = "#f8bcc8";

export function createValleyMechanicsState() {
  // Step 1: Initialize all 8 biome mechanical states + Forever Pier Barkus trick state.
  return {
    sluiceOpen: false,
    sluiceAnim: 0,
    mailboxFlagAngle: 0,
    mailboxFlagVel: 0,
    weathervaneAngle: 0,
    aqueductAngle: 0,
    wellWinchAngle: 0,
    wellBucketOffset: 0,
    wellSplashTimer: 0,
    ciderPressAngle: 0,
    ciderFillLevel: 0,
    shishiFill: 0.25,
    shishiTipAngle: 0,
    shishiTipping: false,
    shishiClackCooldown: 0,
    catEarTwitchTimer: 0,
    chimeStates: BAMBOO_CHIME_SPOTS.map((spot) => ({
      id: spot.id,
      x: spot.x,
      y: spot.y,
      angle: 0,
      angularVel: 0,
      cooldown: 0,
    })),
    spoutDrops: [],
    ventOpen: false,
    ventOpenProg: 0,
    moatLeverPulled: false,
    moatPillarHeights: [0, 0, 0],
    brazierLit: true,
    brazierEmberTimer: 0,
    pierBarkus: {
      x: PIER_BARKUS_HOME_X,
      y: 192,
      facing: 1,
      mode: "idle", // idle | hop_spin | belly_rub | macaron_catch | sleep | fetch_out | fetch_return | whistle_bow | zoomies
      timer: 0,
      trickIndex: 0,
      jumpY: 0,
      stickX: 16490,
      stickY: 189,
      macaronT: 0,
      particles: [],
    },
  };
}

export function getLocalSystemClockParts() {
  // Step 1: Read the user's real local system clock for Forever Pier Harbour Clock Post.
  const now = new Date();
  const hours24 = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  // Exact formula: hourAngle = ((h % 12) + m / 60) / 12 * 2*PI - PI/2
  const hourAngle = (((hours24 % 12) + minutes / 60) / 12) * Math.PI * 2 - Math.PI * 0.5;
  const minuteAngle = ((minutes + seconds / 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
  const secondAngle = (seconds / 60) * Math.PI * 2 - Math.PI * 0.5;
  const label = `${String(hours24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  return { hours24, minutes, seconds, hourAngle, minuteAngle, secondAngle, label };
}

export function getRuinMoatPillarTopY(mech, pillarIndex) {
  // Step 1: Compute walkable top Y of each counterweighted Ruin Moat pillar.
  // Exact formula: topY = 248 - heightProg * 52 (rises from 248 submerged to 196 walkable)
  const heightProg = mech?.moatPillarHeights?.[pillarIndex] || 0;
  return 248 - heightProg * 52;
}

export function triggerPierBarkusFetch(mech, runtime, audio) {
  if (!mech?.pierBarkus || !runtime?.stats?.memory?.barkusBefriended) return false;
  if (runtime.player.x < 16340) return false;
  const barkus = mech.pierBarkus;
  const throwDir = runtime.player.x > 16620 ? -1 : 1;
  barkus.mode = "fetch_out";
  barkus.timer = 0;
  barkus.stickX = Math.max(16354, Math.min(16760, runtime.player.x + throwDir * 115));
  barkus.stickY = 189;
  audio?.playDash?.();
  return true;
}

export function triggerPierBarkusWhistle(mech, runtime, audio) {
  if (!mech?.pierBarkus || !runtime?.stats?.memory?.barkusBefriended) return false;
  if (runtime.player.x < 16340) return false;
  const barkus = mech.pierBarkus;
  barkus.mode = "whistle_bow";
  barkus.timer = 0;
  barkus.facing = runtime.player.x >= barkus.x ? 1 : -1;
  audio?.playPet?.();
  return true;
}

export function interactValleyMechanics(mech, runtime, rx, ry, allow, audio, helpers) {
  if (!mech || !runtime) return false;
  const player = runtime.player;

  // Step 1: Act I Brook Sluice Hand-Wheel (lowers water & exposes dry shortcut stone).
  if (allow("E SLUICE") && Math.abs(rx - BROOK_SLUICE_POS.x) < 38 && Math.abs(ry - (BROOK_SLUICE_POS.y - 14)) < 42) {
    mech.sluiceOpen = !mech.sluiceOpen;
    audio?.playStoneClack?.(mech.sluiceOpen ? 0 : 1);
    helpers?.spawnRing?.(BROOK_SLUICE_POS.x, BROOK_SLUICE_POS.y - 16, WATER_FOAM, 22);
    helpers?.buzz?.(12);
    return true;
  }

  // Step 2: Act III Wooden Screw Cider Press (fills carboy & grants brisk 35s walk-speed boost).
  if (allow("E PRESS") && Math.abs(rx - CIDER_PRESS_POS.x) < 40 && Math.abs(ry - (CIDER_PRESS_POS.y - 14)) < 42) {
    mech.ciderPressAngle += Math.PI * 1.5;
    mech.ciderFillLevel = Math.min(1, mech.ciderFillLevel + 0.5);
    runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 35.0);
    if (helpers?.maxHeartsFor) player.hearts = helpers.maxHeartsFor(runtime.stats);
    audio?.playWellPlop?.();
    helpers?.spawnRing?.(CIDER_PRESS_POS.x, CIDER_PRESS_POS.y - 14, GOLD_BRIGHT, 24);
    helpers?.buzz?.(12);
    return true;
  }

  // Step 3: Act III Wishing Well Bucket Rinse (available even after 3/3 coin wishes).
  if (allow("E BUCKET") && (runtime.wellWishCount || 0) >= 3 && Math.abs(rx - 4256) < 54 && Math.abs(ry - 172) < 44) {
    mech.wellWinchAngle += Math.PI * 2;
    mech.wellBucketOffset = 1.0;
    mech.wellSplashTimer = 0.65;
    player.dirt = 0;
    if (runtime.companionEntity) runtime.companionEntity.dirt = 0;
    audio?.playWellPlop?.();
    helpers?.spawnRing?.(4256, 184, WATER_FOAM, 26);
    helpers?.buzz?.(10);
    return true;
  }

  // Step 4: Act IV Bamboo Shishi-odoshi gentle nudge.
  if (allow("E TIP") && Math.abs(rx - SHISHI_ODOSHI_POS.x) < 36 && Math.abs(ry - (SHISHI_ODOSHI_POS.y - 12)) < 38) {
    mech.shishiFill = 1.0;
    return true;
  }

  // Step 5: Act VI Brass Conservatory Roof-Vent Wheel (opens roof louvers & releases rising thermal).
  if (allow("E VENT") && Math.abs(rx - GLASSHOUSE_VENT_POS.x) < 40 && Math.abs(ry - (GLASSHOUSE_VENT_POS.y - 14)) < 42) {
    mech.ventOpen = !mech.ventOpen;
    audio?.playStoneClack?.(mech.ventOpen ? 1 : 2);
    helpers?.spawnRing?.(GLASSHOUSE_VENT_POS.x, GLASSHOUSE_VENT_POS.y - 16, GOLD_BRIGHT, 24);
    helpers?.buzz?.(12);
    return true;
  }

  // Step 6: Act VII Ruin Moat Counterweight Lever (raises all 3 moat stepping blocks immediately).
  if (allow("E RAISE") && Math.abs(rx - RUIN_MOAT_LEVER_POS.x) < 40 && Math.abs(ry - (RUIN_MOAT_LEVER_POS.y - 14)) < 42) {
    mech.moatLeverPulled = !mech.moatLeverPulled;
    audio?.playStoneClack?.(0);
    helpers?.spawnRing?.(RUIN_MOAT_LEVER_POS.x, RUIN_MOAT_LEVER_POS.y - 16, WATER_FOAM, 24);
    helpers?.buzz?.(14);
    return true;
  }

  // Step 7: Act VIII Forever Pier Barkus 4-trick [E] cycle (hop_spin -> belly_rub -> macaron_catch -> sleep).
  const barkus = mech.pierBarkus;
  if (allow("E PLAY") && runtime.stats?.memory?.barkusBefriended && player.x >= 16340 && Math.abs(rx - barkus.x) < 40 && Math.abs(ry - 180) < 42) {
    const tricks = ["hop_spin", "belly_rub", "macaron_catch", "sleep"];
    barkus.mode = tricks[barkus.trickIndex % tricks.length];
    barkus.trickIndex = (barkus.trickIndex + 1) % tricks.length;
    barkus.timer = 0;
    barkus.facing = player.x >= barkus.x ? 1 : -1;
    if (barkus.mode === "belly_rub") audio?.playPurr?.();
    else audio?.playPet?.();
    helpers?.buzz?.(10);
    return true;
  }

  // Step 8: Act VIII Forever Pier Brazier toggle.
  if (allow("E WARM") && Math.abs(rx - PIER_BRAZIER_POS.x) < 34 && Math.abs(ry - (PIER_BRAZIER_POS.y - 12)) < 38) {
    mech.brazierLit = !mech.brazierLit;
    audio?.playLantern?.(mech.brazierLit);
    helpers?.spawnRing?.(PIER_BRAZIER_POS.x, PIER_BRAZIER_POS.y - 14, GOLD_BRIGHT, 20);
    return true;
  }

  return false;
}

export function drawValleyMechanicsPrompts(pxNow, mech, runtime, drawWorldPrompt) {
  if (!mech || !runtime || !drawWorldPrompt) return;
  if (Math.abs(pxNow - BROOK_SLUICE_POS.x) < 36) {
    drawWorldPrompt(BROOK_SLUICE_POS.x, BROOK_SLUICE_POS.y - 34, "E SLUICE", 3);
  }
  if (Math.abs(pxNow - 4256) < 48 && (runtime.wellWishCount || 0) >= 3) {
    drawWorldPrompt(4256, 146, "E BUCKET", 3);
  }
  if (Math.abs(pxNow - CIDER_PRESS_POS.x) < 38) {
    drawWorldPrompt(CIDER_PRESS_POS.x, CIDER_PRESS_POS.y - 38, "E PRESS", 3);
  }
  if (Math.abs(pxNow - SHISHI_ODOSHI_POS.x) < 34) {
    drawWorldPrompt(SHISHI_ODOSHI_POS.x, SHISHI_ODOSHI_POS.y - 28, "E TIP", 3);
  }
  if (Math.abs(pxNow - GLASSHOUSE_VENT_POS.x) < 38) {
    drawWorldPrompt(GLASSHOUSE_VENT_POS.x, GLASSHOUSE_VENT_POS.y - 34, "E VENT", 3);
  }
  if (Math.abs(pxNow - RUIN_MOAT_LEVER_POS.x) < 38) {
    drawWorldPrompt(RUIN_MOAT_LEVER_POS.x, RUIN_MOAT_LEVER_POS.y - 30, "E RAISE", 3);
  }
  if (runtime.stats?.memory?.barkusBefriended && pxNow >= 16340 && Math.abs(pxNow - mech.pierBarkus.x) < 38) {
    drawWorldPrompt(mech.pierBarkus.x, 150, "E PLAY", 3);
  }
  if (Math.abs(pxNow - PIER_BRAZIER_POS.x) < 32) {
    drawWorldPrompt(PIER_BRAZIER_POS.x, PIER_BRAZIER_POS.y - 28, "E WARM", 2);
  }
}

export function stepValleyMechanics(mech, runtime, dt, audio, helpers) {
  if (!mech || !runtime) return;
  const player = runtime.player;
  const gustStrength = runtime.gust?.strength || 0;

  // Step 1: Act I Sluice & Mailbox Flag spring physics.
  const targetSluice = mech.sluiceOpen ? 1 : 0;
  mech.sluiceAnim += (targetSluice - mech.sluiceAnim) * Math.min(1, dt * 6.5);

  const hasTrailNotes = (runtime.stats?.pickedSideIds?.size || 0) > 0 || runtime.stats?.sidequestsDone?.has("sq-postcards");
  const targetFlagAngle = hasTrailNotes ? -Math.PI * 0.48 : 0;
  // Exact formula: damped spring angular acceleration = stiffness * error - damping * vel
  const flagAccel = (targetFlagAngle - mech.mailboxFlagAngle) * 42 - mech.mailboxFlagVel * 7.5;
  mech.mailboxFlagVel += flagAccel * dt;
  mech.mailboxFlagAngle += mech.mailboxFlagVel * dt;
  mech.weathervaneAngle = Math.sin(runtime.time * 1.4) * 0.25 + gustStrength * 0.65;

  // Step 2: Act II Aqueduct Waterwheel & Raft Weight-Dip damping.
  const wheelSpeed = 1.6 + gustStrength * 1.8 + (runtime.stats?.memory?.windmillCranked ? 1.4 : 0);
  mech.aqueductAngle = (mech.aqueductAngle + dt * wheelSpeed) % (Math.PI * 2);

  for (const platform of runtime.moving || []) {
    const riding = player.onGround && player.ridingId === platform.id;
    const targetDip = riding ? 3.2 : 0;
    platform.raftDip = (platform.raftDip || 0) + (targetDip - (platform.raftDip || 0)) * Math.min(1, dt * 9.0);
  }

  // Step 3: Act III Wishing Well bucket settle & splash timer.
  mech.wellBucketOffset = Math.max(0, mech.wellBucketOffset - dt * 1.3);
  mech.wellSplashTimer = Math.max(0, mech.wellSplashTimer - dt);

  // Step 4: Act IV Bamboo Shishi-odoshi torque-tipping fountain & wind-chimes.
  mech.shishiClackCooldown = Math.max(0, mech.shishiClackCooldown - dt);
  mech.catEarTwitchTimer = Math.max(0, mech.catEarTwitchTimer - dt);
  if (!mech.shishiTipping) {
    mech.shishiFill += dt * 0.22;
    if (mech.shishiFill >= 1.0) {
      mech.shishiTipping = true;
    }
  } else {
    mech.shishiTipAngle += dt * 3.8;
    if (mech.shishiTipAngle >= 0.68) {
      mech.shishiTipping = false;
      mech.shishiFill = 0;
      mech.shishiTipAngle = 0;
      mech.catEarTwitchTimer = 0.55;
      if (mech.shishiClackCooldown <= 0 && Math.abs(player.x - SHISHI_ODOSHI_POS.x) < 220) {
        mech.shishiClackCooldown = 1.2;
        audio?.playStoneClack?.(1);
      }
    }
  }

  for (const chime of mech.chimeStates) {
    chime.cooldown = Math.max(0, chime.cooldown - dt);
    const playerNear = Math.abs(player.x - chime.x) < 22 && Math.abs(player.vx) > 65;
    if (playerNear && chime.cooldown <= 0) {
      chime.angularVel += Math.sign(player.vx) * 2.8;
      chime.cooldown = 0.75;
      audio?.playPedestal?.(0);
    }
    const windTorque = Math.sin(runtime.time * 2.2 + chime.x * 0.01) * 0.14 + gustStrength * 0.35;
    const springAccel = (windTorque - chime.angle) * 26 - chime.angularVel * 3.4;
    chime.angularVel += springAccel * dt;
    chime.angle += chime.angularVel * dt;
  }

  // Step 5: Act V Pavilion Rainwater Gutter Spout droplets when raining.
  if ((runtime.rainAlpha || 0) > 0.25 && Math.abs(player.x - LOTUS_SPOUT_POS.x) < 380) {
    if (Math.random() < dt * 11) {
      mech.spoutDrops.push({
        x: LOTUS_SPOUT_POS.dropX + (Math.random() - 0.5) * 3,
        y: LOTUS_SPOUT_POS.y - 26,
        vy: 55 + Math.random() * 25,
      });
    }
  }
  for (let idx = mech.spoutDrops.length - 1; idx >= 0; idx--) {
    const drop = mech.spoutDrops[idx];
    drop.vy += 180 * dt;
    drop.y += drop.vy * dt;
    if (drop.y >= LOTUS_SPOUT_POS.waterY) {
      helpers?.spawnRing?.(drop.x, LOTUS_SPOUT_POS.waterY, WATER_FOAM, 9);
      mech.spoutDrops.splice(idx, 1);
    }
  }

  // Step 6: Act VI Conservatory Roof-Vent Louver progress.
  const targetVent = mech.ventOpen ? 1 : 0;
  mech.ventOpenProg += (targetVent - mech.ventOpenProg) * Math.min(1, dt * 5.0);

  // Step 7: Act VII Counterweighted Ruin Moat Stepping Pillars.
  const litCount = runtime.stats?.pedestalsLit?.size || 0;
  for (let idx = 0; idx < RUIN_MOAT_PILLARS.length; idx++) {
    const pillar = RUIN_MOAT_PILLARS[idx];
    const shouldRaise = mech.moatLeverPulled || litCount >= pillar.minPedestals;
    const targetHeight = shouldRaise ? 1 : 0;
    mech.moatPillarHeights[idx] += (targetHeight - mech.moatPillarHeights[idx]) * Math.min(1, dt * 3.8);
  }

  // Step 8: Act VIII Brazier ember clock & Forever Pier Barkus state machine.
  mech.brazierEmberTimer += dt;
  const barkus = mech.pierBarkus;
  if (runtime.stats?.memory?.barkusBefriended && player.x >= 16340) {
    barkus.timer += dt;
    if ((player.dashTimer || 0) > 0.14 && barkus.mode !== "zoomies" && barkus.mode !== "fetch_out" && barkus.mode !== "fetch_return") {
      barkus.mode = "zoomies";
      barkus.timer = 0;
      barkus.facing = player.facing >= 0 ? 1 : -1;
    }
    if (barkus.mode === "hop_spin") {
      barkus.jumpY = -Math.abs(Math.sin(barkus.timer * Math.PI * 3.2)) * 9;
      if (barkus.timer > 1.35) { barkus.mode = "idle"; barkus.jumpY = 0; }
    } else if (barkus.mode === "belly_rub") {
      barkus.jumpY = 0;
      if (barkus.timer > 1.8) barkus.mode = "idle";
    } else if (barkus.mode === "macaron_catch") {
      const leapProg = Math.max(0, Math.min(1, (barkus.timer - 0.32) / 0.72));
      barkus.jumpY = barkus.timer >= 0.32 && barkus.timer <= 1.04 ? -Math.sin(leapProg * Math.PI) * 28 : 0;
      if (barkus.timer > 1.45) { barkus.mode = "idle"; barkus.jumpY = 0; }
    } else if (barkus.mode === "whistle_bow") {
      barkus.jumpY = barkus.timer > 0.4 ? -Math.abs(Math.sin((barkus.timer - 0.4) * Math.PI * 2.5)) * 7 : 0;
      if (barkus.timer > 1.2) { barkus.mode = "idle"; barkus.jumpY = 0; }
    } else if (barkus.mode === "fetch_out") {
      const dx = barkus.stickX - barkus.x;
      barkus.facing = dx >= 0 ? 1 : -1;
      barkus.x += Math.sign(dx) * Math.min(Math.abs(dx), 168 * dt);
      barkus.jumpY = -Math.abs(Math.sin(barkus.timer * 14)) * 5;
      if (Math.abs(dx) < 6) { barkus.mode = "fetch_return"; barkus.timer = 0; }
    } else if (barkus.mode === "fetch_return") {
      const targetX = Math.max(16352, Math.min(16760, player.x + player.facing * 24));
      const dx = targetX - barkus.x;
      barkus.facing = dx >= 0 ? 1 : -1;
      barkus.x += Math.sign(dx) * Math.min(Math.abs(dx), 152 * dt);
      barkus.jumpY = -Math.abs(Math.sin(barkus.timer * 12)) * 4;
      if (Math.abs(dx) < 6) { barkus.mode = "whistle_bow"; barkus.timer = 0; barkus.jumpY = 0; audio?.playPet?.(); }
    } else if (barkus.mode === "zoomies") {
      barkus.x = Math.max(16352, Math.min(16760, barkus.x + barkus.facing * 158 * dt));
      barkus.jumpY = -Math.abs(Math.sin(barkus.timer * 15)) * 5;
      if (barkus.x <= 16354 || barkus.x >= 16758) barkus.facing *= -1;
      if (barkus.timer > 1.7) { barkus.mode = "idle"; barkus.jumpY = 0; }
    } else if (barkus.mode === "sleep") {
      const dx = PIER_BARKUS_HOME_X - barkus.x;
      if (Math.abs(dx) > 3) {
        barkus.facing = dx >= 0 ? 1 : -1;
        barkus.x += Math.sign(dx) * Math.min(Math.abs(dx), 72 * dt);
      } else {
        barkus.facing = 1;
      }
      barkus.jumpY = 0;
    } else {
      barkus.jumpY = 0;
    }
  }
}

export function drawValleyMechanicsBack(ctx, mech, runtime, camX, virtualW, imgs) {
  const sheet = imgs?.valleyMechanicsSheet;
  const drawCell = (col, row, wx, wy) => {
    if (!sheet) return false;
    const sx = Math.round(wx - camX - 28);
    if (sx < -64 || sx > virtualW + 64) return true;
    ctx.drawImage(sheet, col * 56, row * 64, 56, 64, sx, Math.round(wy - 62), 56, 64);
    return true;
  };
  if (!mech || !runtime) return;
  const time = runtime.time || 0;

  // 1) Act I Mailbox Spring Tin Flag & Copper Weathervane (x=134) + Brook Sluice (x=404)
  const mailX = Math.round(MAILBOX_POS.x - camX);
  if (mailX > -40 && mailX < virtualW + 40) {
    // Copper weathervane atop mailbox post
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(mailX + 12, MAILBOX_POS.y - 38, 2, 10);
    ctx.save();
    ctx.translate(mailX + 13, MAILBOX_POS.y - 38);
    ctx.rotate(mech.weathervaneAngle * 0.45);
    ctx.fillStyle = GOLD_WARM;
    ctx.fillRect(-5, -1, 10, 2);
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.fillRect(3, -2, 3, 4);
    ctx.restore();
    // Spring-loaded red tin flag
    ctx.save();
    ctx.translate(mailX + 20, MAILBOX_POS.y - 18);
    ctx.rotate(mech.mailboxFlagAngle);
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(-1, -9, 3, 9);
    ctx.fillStyle = POPPY_RED;
    ctx.fillRect(0, -9, 5, 4);
    ctx.restore();
  }

  drawCell(0, mech.sluiceOpen ? 1 : 0, BROOK_SLUICE_POS.x, BROOK_SLUICE_POS.y);
  const sluiceX = Math.round(BROOK_SLUICE_POS.x - camX);
  if (sluiceX > -60 && sluiceX < virtualW + 60) {
    const groundY = BROOK_SLUICE_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(sluiceX - 5, groundY - 26, 10, 26);
    ctx.fillStyle = "#6c4834";
    ctx.fillRect(sluiceX - 4, groundY - 25, 8, 25);
    ctx.save();
    ctx.translate(sluiceX, groundY - 18);
    ctx.rotate(mech.sluiceAnim * Math.PI * 2);
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#b87a4a";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = GOLD_WARM;
    ctx.fillRect(-6, -1, 12, 2);
    ctx.fillRect(-1, -6, 2, 12);
    ctx.restore();
    if (mech.sluiceAnim > 0.15) {
      ctx.fillStyle = WATER_FOAM;
      ctx.fillRect(sluiceX + 12, groundY + 4, 4, 5);
    }
  }
  if (mech.sluiceAnim > 0.25) {
    const stoneX = Math.round(BROOK_SLUICE_POS.dryStoneX - camX);
    if (stoneX > -24 && stoneX < virtualW + 24) {
      const stoneY = Math.round(216 - mech.sluiceAnim * 7);
      ctx.fillStyle = INK_DARK;
      ctx.fillRect(stoneX - 2, stoneY - 1, 20, 10);
      ctx.fillStyle = "#6e7496";
      ctx.fillRect(stoneX - 1, stoneY, 18, 8);
      ctx.fillStyle = "#5c9e64";
      ctx.fillRect(stoneX, stoneY, 16, 2);
    }
  }

  // 2) Act II Aqueduct Overshot Waterwheel (x=1946) & Windmill Updraft Column
  drawCell(1, Math.floor((runtime.time || 0) * 6) % 2, AQUEDUCT_WHEEL_POS.x, AQUEDUCT_WHEEL_POS.y);
  const wheelX = Math.round(AQUEDUCT_WHEEL_POS.x - camX);
  if (wheelX > -80 && wheelX < virtualW + 80) {
    const wheelY = AQUEDUCT_WHEEL_POS.y - 22;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(wheelX - 18, wheelY - 18, 36, 40);
    ctx.fillStyle = "#484a66";
    ctx.fillRect(wheelX - 17, wheelY - 17, 34, 39);
    ctx.save();
    ctx.translate(wheelX, wheelY);
    ctx.rotate(mech.aqueductAngle);
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#8a5a3a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
    for (let spoke = 0; spoke < 4; spoke++) {
      ctx.rotate(Math.PI * 0.25);
      ctx.fillStyle = "#6c4834";
      ctx.fillRect(-14, -1, 28, 2);
    }
    ctx.restore();
    // Falling water droplets off wheel paddles
    for (let di = 0; di < 3; di++) {
      const dropY = Math.round(wheelY + 8 + ((time * 38 + di * 9) % 16));
      ctx.fillStyle = WATER_FOAM;
      ctx.fillRect(wheelX - 6 + di * 6, dropY, 2, 2);
    }
  }
  if (runtime.stats?.memory?.windmillCranked) {
    const draftX = Math.round(WINDMILL_UPDRAFT_ZONE.x - camX);
    if (draftX > -60 && draftX < virtualW + 60) {
      for (let idx = 0; idx < 7; idx++) {
        const prog = (time * 1.4 + idx * 0.14) % 1;
        const streakX = draftX + 6 + ((idx * 11) % 30);
        const streakY = Math.round(WINDMILL_UPDRAFT_ZONE.baseY - prog * 96);
        ctx.fillStyle = "rgba(255, 244, 226, 0.52)";
        ctx.fillRect(streakX, streakY, 1, 7);
      }
    }
  }

  // 3) Act III Wishing Well Bucket & Splash (x=4236) + Wooden Screw Cider Press (x=4876)
  const wellX = Math.round(4256 - camX);
  if (wellX > -48 && wellX < virtualW + 48) {
    const bucketY = Math.round(176 - mech.wellBucketOffset * 12);
    ctx.fillStyle = "#8a5a3a";
    ctx.fillRect(wellX - 1, 160, 2, bucketY - 160);
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(wellX - 5, bucketY, 10, 8);
    ctx.fillStyle = "#b87a4a";
    ctx.fillRect(wellX - 4, bucketY + 1, 8, 6);
    if (mech.wellSplashTimer > 0) {
      ctx.fillStyle = WATER_FOAM;
      ctx.fillRect(wellX - 9, bucketY - 3, 3, 3);
      ctx.fillRect(wellX + 7, bucketY - 4, 3, 3);
    }
  }

  drawCell(2, mech.ciderFillLevel > 0 ? 1 : 0, CIDER_PRESS_POS.x, CIDER_PRESS_POS.y);
  const pressX = Math.round(CIDER_PRESS_POS.x - camX);
  if (pressX > -48 && pressX < virtualW + 48) {
    const py = CIDER_PRESS_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(pressX - 12, py - 24, 24, 24);
    ctx.fillStyle = "#6c4834";
    ctx.fillRect(pressX - 11, py - 23, 22, 23);
    ctx.fillStyle = "#b87a4a";
    ctx.fillRect(pressX - 8, py - 15, 16, 13);
    ctx.fillStyle = POPPY_RED;
    ctx.fillRect(pressX - 5, py - 16, 3, 2);
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.fillRect(pressX + 1, py - 16, 3, 2);
    ctx.fillStyle = GOLD_WARM;
    ctx.fillRect(pressX - 2, py - 30, 4, 15);
    ctx.fillRect(pressX - 8, py - 29 + Math.round(Math.sin(mech.ciderPressAngle) * 1.5), 16, 2);
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(pressX + 12, py - 10, 8, 10);
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(pressX + 13, py - 9, 6, 8);
    const fillH = Math.round(mech.ciderFillLevel * 7);
    if (fillH > 0) {
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fillRect(pressX + 13, py - 2 - fillH, 6, fillH);
    }
  }

  // 4) Act IV Bamboo Shishi-odoshi (x=6622) & Wind-Chimes
  drawCell(3, mech.shishiTipping ? 1 : 0, SHISHI_ODOSHI_POS.x, SHISHI_ODOSHI_POS.y);
  const shishiX = Math.round(SHISHI_ODOSHI_POS.x - camX);
  if (shishiX > -48 && shishiX < virtualW + 48) {
    const sy = SHISHI_ODOSHI_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(shishiX - 10, sy - 6, 20, 6);
    ctx.fillStyle = "#565a78";
    ctx.fillRect(shishiX - 9, sy - 5, 18, 5);
    ctx.fillStyle = "#3f7a62";
    ctx.fillRect(shishiX - 2, sy - 16, 4, 11);
    ctx.save();
    ctx.translate(shishiX, sy - 14);
    ctx.rotate(-0.18 + mech.shishiTipAngle);
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(-10, -3, 20, 6);
    ctx.fillStyle = "#6fa07c";
    ctx.fillRect(-9, -2, 18, 4);
    ctx.restore();
    if (mech.catEarTwitchTimer > 0) {
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fillRect(shishiX - 58, sy - 46, 2, 4);
    }
  }
  for (const chime of mech.chimeStates) {
    const cx = Math.round(chime.x - camX);
    if (cx < -32 || cx > virtualW + 32) continue;
    ctx.save();
    ctx.translate(cx, chime.y);
    ctx.rotate(chime.angle);
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(-5, 0, 10, 14);
    ctx.fillStyle = "#7ab882";
    ctx.fillRect(-4, 1, 2, 11);
    ctx.fillRect(-1, 1, 2, 13);
    ctx.fillRect(2, 1, 2, 10);
    ctx.fillStyle = CREAM_LIGHT;
    ctx.fillRect(-1, 14, 2, 6);
    ctx.restore();
  }

  // 5) Act V Rainwater Bamboo Gutter Spout (x=7984)
  drawCell(4, (runtime.rainAlpha || 0) > 0.2 ? 1 : 0, LOTUS_SPOUT_POS.x, LOTUS_SPOUT_POS.y);
  const spoutX = Math.round(LOTUS_SPOUT_POS.x - camX);
  if (spoutX > -40 && spoutX < virtualW + 40) {
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(spoutX - 22, LOTUS_SPOUT_POS.y - 30, 24, 5);
    ctx.fillStyle = "#6fa07c";
    ctx.fillRect(spoutX - 21, LOTUS_SPOUT_POS.y - 29, 22, 3);
    for (const drop of mech.spoutDrops) {
      ctx.fillStyle = WATER_FOAM;
      ctx.fillRect(Math.round(drop.x - camX), Math.round(drop.y), 2, 3);
    }
  }

  // 6) Act VI Conservatory Roof-Vent Wheel (x=9618) & Warm Thermal Column
  drawCell(5, mech.ventOpen ? 1 : 0, GLASSHOUSE_VENT_POS.x, GLASSHOUSE_VENT_POS.y);
  const ventX = Math.round(GLASSHOUSE_VENT_POS.x - camX);
  if (ventX > -48 && ventX < virtualW + 48) {
    const vy = GLASSHOUSE_VENT_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(ventX - 4, vy - 22, 8, 22);
    ctx.fillStyle = GOLD_WARM;
    ctx.fillRect(ventX - 3, vy - 21, 6, 21);
    ctx.save();
    ctx.translate(ventX, vy - 18);
    ctx.rotate(mech.ventOpenProg * Math.PI * 2);
    ctx.strokeStyle = GOLD_BRIGHT;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (mech.ventOpenProg > 0.25) {
    const thermX = Math.round(GLASSHOUSE_THERMAL_ZONE.x - camX);
    if (thermX > -60 && thermX < virtualW + 60) {
      for (let idx = 0; idx < 8; idx++) {
        const prog = (time * 1.15 + idx * 0.125) % 1;
        const fx = thermX + 6 + ((idx * 9) % 32);
        const fy = Math.round(GLASSHOUSE_THERMAL_ZONE.baseY - prog * 102);
        ctx.fillStyle = idx % 2 === 0 ? "rgba(250, 214, 114, 0.65)" : "rgba(255, 244, 226, 0.45)";
        ctx.fillRect(fx, fy, 2, 2);
      }
    }
  }

  // 7) Act VII Ruin Moat Lever (x=11846) & Counterweighted Moat Stepping Pillars
  drawCell(6, 1, RUIN_MOAT_LEVER_POS.x, RUIN_MOAT_LEVER_POS.y);
  const leverX = Math.round(RUIN_MOAT_LEVER_POS.x - camX);
  if (leverX > -40 && leverX < virtualW + 40) {
    const ly = RUIN_MOAT_LEVER_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(leverX - 5, ly - 12, 10, 12);
    ctx.fillStyle = "#565a78";
    ctx.fillRect(leverX - 4, ly - 11, 8, 11);
    ctx.save();
    ctx.translate(leverX, ly - 10);
    ctx.rotate(mech.moatLeverPulled ? 0.55 : -0.55);
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.fillRect(-1, -12, 3, 12);
    ctx.restore();
  }
  for (let idx = 0; idx < RUIN_MOAT_PILLARS.length; idx++) {
    const pillar = RUIN_MOAT_PILLARS[idx];
    const px = Math.round(pillar.x - camX);
    if (px < -40 || px > virtualW + 40) continue;
    const topY = Math.round(getRuinMoatPillarTopY(mech, idx));
    if (topY < 246) {
      if (sheet) {
        ctx.drawImage(sheet, 6 * 56, 0, 56, 64, px - 14, topY - 3, 56, 64);
      } else {
        ctx.fillStyle = INK_DARK;
        ctx.fillRect(px - 1, topY - 1, pillar.w + 2, 260 - topY);
        ctx.fillStyle = "#484a66";
        ctx.fillRect(px, topY, pillar.w, 258 - topY);
      }
    }
  }

  // 8) Act VIII Forever Pier Real-Time Harbour Clock Post (x=16448), Brazier (x=16404) & Painted Lantern
  drawCell(7, 0, PIER_CLOCK_POS.x, PIER_CLOCK_POS.y);
  const clockX = Math.round(PIER_CLOCK_POS.x - camX);
  if (clockX > -48 && clockX < virtualW + 48) {
    const cy = PIER_CLOCK_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(clockX - 3, cy - 42, 6, 42);
    ctx.fillStyle = "#3c3b54";
    ctx.fillRect(clockX - 2, cy - 41, 4, 41);
    const dialY = cy - 48;
    ctx.fillStyle = INK_DARK;
    ctx.beginPath(); ctx.arc(clockX, dialY, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CREAM_LIGHT;
    ctx.beginPath(); ctx.arc(clockX, dialY, 8, 0, Math.PI * 2); ctx.fill();
    const clockParts = getLocalSystemClockParts();
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(clockX, dialY);
    ctx.lineTo(clockX + Math.cos(clockParts.hourAngle) * 4, dialY + Math.sin(clockParts.hourAngle) * 4);
    ctx.moveTo(clockX, dialY);
    ctx.lineTo(clockX + Math.cos(clockParts.minuteAngle) * 6, dialY + Math.sin(clockParts.minuteAngle) * 6);
    ctx.stroke();
    ctx.strokeStyle = POPPY_RED;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(clockX, dialY);
    ctx.lineTo(clockX + Math.cos(clockParts.secondAngle) * 6.5, dialY + Math.sin(clockParts.secondAngle) * 6.5);
    ctx.stroke();
  }

  drawCell(7, 1, PIER_BRAZIER_POS.x, PIER_BRAZIER_POS.y);
  const brazierX = Math.round(PIER_BRAZIER_POS.x - camX);
  if (brazierX > -40 && brazierX < virtualW + 40) {
    const by = PIER_BRAZIER_POS.y;
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(brazierX - 7, by - 12, 14, 12);
    ctx.fillStyle = "#484a66";
    ctx.fillRect(brazierX - 6, by - 11, 12, 5);
    if (mech.brazierLit) {
      const flicker = Math.round(Math.sin(time * 12) * 1.5);
      ctx.fillStyle = GOLD_WARM;
      ctx.fillRect(brazierX - 4, by - 16, 8, 5);
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fillRect(brazierX - 2, by - 19 + flicker, 4, 5);
    }
  }

  if (runtime.stats?.memory?.lanternPattern) {
    const postX = Math.round(PIER_LANTERN_POST_POS.x - camX);
    if (postX > -32 && postX < virtualW + 32) {
      const py = PIER_LANTERN_POST_POS.y;
      ctx.fillStyle = INK_DARK;
      ctx.fillRect(postX - 2, py - 34, 4, 34);
      ctx.fillRect(postX - 2, py - 34, 10, 3);
      ctx.fillStyle = SAKURA_PINK;
      ctx.fillRect(postX + 4, py - 29, 7, 9);
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fillRect(postX + 6, py - 26, 3, 4);
    }
  }
}

export function drawValleyMechanicsFore(ctx, mech, runtime, camX, virtualW, imgs, drawPixelText) {
  if (!mech || !runtime) return;

  // Step 1: Persistent Sky-Lantern Water Reflections beneath Forever Pier (16340..16796)
  for (const lantern of runtime.skyLanterns || []) {
    if (lantern.x < 16320 || lantern.x > 16820) continue;
    const lx = Math.round(lantern.x - camX);
    if (lx < -16 || lx > virtualW + 16) continue;
    const shimmer = Math.round(Math.sin(runtime.time * 4.5 + lantern.phase) * 2);
    ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
    ctx.fillRect(lx - 3 + shimmer, 220, 6, 2);
    ctx.fillRect(lx - 2 - shimmer, 226, 4, 2);
  }

  // Step 2: Forever Pier Interactive On-Model Barkus (using barkus_pier_sheet.png)
  const barkus = mech.pierBarkus;
  if (runtime.stats?.memory?.barkusBefriended && runtime.player.x >= 16340) {
    const bx = Math.round(barkus.x - camX);
    const by = Math.round(barkus.y + barkus.jumpY);
    if (bx > -64 && bx < virtualW + 64) {
      const sheet = imgs?.barkusPier;
      let col = 0;
      let flipX = barkus.facing < 0;
      if (barkus.mode === "sleep") col = 7;
      else if (barkus.mode === "belly_rub") { col = 3; flipX = Math.floor(barkus.timer * 4.5) % 2 === 1; }
      else if (barkus.mode === "macaron_catch") col = barkus.timer >= 0.32 && barkus.timer <= 1.04 ? 4 : 2;
      else if (barkus.mode === "whistle_bow") col = barkus.timer < 0.4 ? 2 : 0;
      else if (barkus.mode === "fetch_out" || barkus.mode === "zoomies") col = Math.floor(barkus.timer * 10) % 2 === 0 ? 5 : 1;
      else if (barkus.mode === "fetch_return") col = Math.floor(barkus.timer * 10) % 2 === 0 ? 6 : 5;
      else col = Math.floor(runtime.time * 3.2) % 2;

      if (sheet) {
        ctx.save();
        ctx.translate(bx, by);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(sheet, col * 64, 0, 64, 56, -32, -50, 64, 56);
        ctx.restore();
      }
      if (barkus.mode === "sleep" && drawPixelText) {
        drawPixelText(ctx, bx + 8, by - 36 - Math.round(Math.sin(runtime.time * 2) * 2), "ZZZ", CREAM_LIGHT, INK_DARK);
      }
      if (barkus.mode === "macaron_catch" && barkus.timer < 0.72) {
        const arc = barkus.timer / 0.72;
        const mx = Math.round(bx + (runtime.player.x - camX - bx) * (1 - arc));
        const my = Math.round(182 - Math.sin(arc * Math.PI) * 38);
        ctx.fillStyle = GOLD_BRIGHT;
        ctx.fillRect(mx - 2, my - 2, 5, 4);
        ctx.fillStyle = SAKURA_PINK;
        ctx.fillRect(mx - 2, my, 5, 1);
      }
      if (barkus.mode === "fetch_out") {
        const sx = Math.round(barkus.stickX - camX);
        ctx.fillStyle = GOLD_BRIGHT;
        ctx.fillRect(sx - 4, barkus.stickY, 8, 2);
      }
    }
  }
}
