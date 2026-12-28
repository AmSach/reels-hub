// Working Mechanical & Physical Intricacies Across All 8 Valley Biomes
// + Button-Driven Forever Pier Barkus Animations (on-model barkus_pier_sheet.png).
// Every prop uses cozy 48x48 pixel art from valley_mechanics_sheet.png on collision-free
// coordinates with zero legacy fillRect/arc double-draws.

export const MAILBOX_POS = { x: 134, y: 208 };
export const BROOK_SLUICE_POS = { x: 404, y: 208, dryStoneX: 528 };
export const WINDMILL_VANE_POS = { x: 2196, y: 208 };
export const WINDMILL_UPDRAFT_ZONE = { x: 2206, w: 42, topY: 108, baseY: 208 };
export const CIDER_PRESS_POS = { x: 4280, y: 192 };
export const SHISHI_ODOSHI_POS = { x: 6772, y: 192 };
export const BAMBOO_CHIME_SPOTS = [
  { id: "chime-1", x: 5552, y: 136 },
  { id: "chime-2", x: 5888, y: 136 },
  { id: "chime-3", x: 6948, y: 120 },
];
export const LOTUS_SPOUT_POS = { x: 7978, y: 192, dropX: 7963, waterY: 214 };
export const GLASSHOUSE_VENT_POS = { x: 9356, y: 208 };
export const GLASSHOUSE_THERMAL_ZONE = { x: 9340, w: 36, topY: 112, baseY: 208 };
export const RUIN_MOAT_LEVER_POS = { x: 11844, y: 208 };
export const RUIN_MOAT_PILLARS = [
  { id: "mp-1", x: 11914, w: 22, minPedestals: 1 },
  { id: "mp-2", x: 11974, w: 22, minPedestals: 2 },
  { id: "mp-3", x: 12034, w: 22, minPedestals: 3 },
];
export const PIER_BARKUS_HOME_X = 16390;
export const PIER_BRAZIER_POS = { x: 16456, y: 192 };
export const PIER_CLOCK_POS = { x: 16522, y: 192 };
export const PIER_LANTERN_POST_POS = { x: 16690, y: 192 };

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
    sluiceRushTimer: 0,
    sluiceDrops: [],
    mailboxFlagAngle: 0,
    mailboxFlagVel: 0,
    weathervaneAngle: 0,
    wellBucketOffset: 0,
    wellSplashTimer: 0,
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
    pierBarkus: {
      x: PIER_BARKUS_HOME_X,
      y: 192,
      facing: 1,
      mode: "idle",
      timer: 0,
      trickIndex: 0,
      jumpY: 0,
      stickX: 16490,
      stickY: 189,
    },
  };
}

export function getLocalSystemClockParts() {
  // Step 1: Read the user's real local system clock for Forever Pier Harbour Clock Post.
  const now = new Date();
  const hours24 = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  // Exact formula: hourAngle = ((h % 12) + m / 60 + s / 3600) / 12 * 2*PI - PI/2
  const hourAngle = (((hours24 % 12) + minutes / 60 + seconds / 3600) / 12) * Math.PI * 2 - Math.PI * 0.5;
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
  const hasBarkus = Boolean(runtime?.stats?.memory?.barkusBefriended || runtime?.dogBoss?.defeated);
  if (!mech?.pierBarkus || !hasBarkus) return false;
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
  const hasBarkus = Boolean(runtime?.stats?.memory?.barkusBefriended || runtime?.dogBoss?.defeated);
  if (!mech?.pierBarkus || !hasBarkus) return false;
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

  if (allow("E SLUICE") && Math.abs(rx - BROOK_SLUICE_POS.x) < 38 && Math.abs(ry - (BROOK_SLUICE_POS.y - 14)) < 42) {
    mech.sluiceOpen = !mech.sluiceOpen;
    mech.sluiceRushTimer = 1.4;
    // Step 1: Burst visible foam drops pouring east from the sluice gate toward the mossy stepping stone!
    for (let idx = 0; idx < 12; idx++) {
      mech.sluiceDrops.push({
        x: BROOK_SLUICE_POS.x + 10 + Math.random() * 14,
        y: BROOK_SLUICE_POS.y - 12 + Math.random() * 10,
        vx: (mech.sluiceOpen ? 76 : 36) + Math.random() * 52,
        vy: -36 - Math.random() * 44,
        life: 0,
      });
    }
    audio?.playStoneClack?.(mech.sluiceOpen ? 0 : 1);
    audio?.playSwimKick?.();
    helpers?.spawnRing?.(BROOK_SLUICE_POS.x + 10, BROOK_SLUICE_POS.y - 12, WATER_FOAM, 26);
    helpers?.spawnRing?.(BROOK_SLUICE_POS.dryStoneX, 212, WATER_FOAM, 28);
    helpers?.spawnSplash?.(BROOK_SLUICE_POS.dryStoneX, 210, 10);
    helpers?.setPoppyMood?.("happy", 0, 1.3);
    helpers?.triggerCamPeek?.(BROOK_SLUICE_POS.dryStoneX - 18, 1.35);
    helpers?.showToast?.(
      mech.sluiceOpen
        ? "Sluice open: brook lowered and stepping stone rose ahead."
        : "Sluice closed: brook rose back over the stone.",
      2.8
    );
    helpers?.buzz?.(12);
    return true;
  }

  if (allow("E PRESS") && Math.abs(rx - CIDER_PRESS_POS.x) < 40 && Math.abs(ry - (CIDER_PRESS_POS.y - 14)) < 42) {
    mech.ciderFillLevel = Math.min(1, mech.ciderFillLevel + 0.5);
    runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 35.0);
    if (helpers?.maxHeartsFor) player.hearts = helpers.maxHeartsFor(runtime.stats);
    audio?.playWellPlop?.();
    helpers?.spawnRing?.(CIDER_PRESS_POS.x, CIDER_PRESS_POS.y - 14, GOLD_BRIGHT, 28);
    helpers?.spawnDust?.(CIDER_PRESS_POS.x, CIDER_PRESS_POS.y - 18, 10, GOLD_BRIGHT, "spark", 2);
    helpers?.setPoppyMood?.("happy", 0, 1.6);
    helpers?.showToast?.("Fresh apple cider: hearts restored and speed boost active.", 2.6);
    helpers?.buzz?.(12);
    return true;
  }

  if (allow("E BUCKET") && (runtime.wellWishCount || 0) >= 3 && Math.abs(rx - 4256) < 54 && Math.abs(ry - 172) < 44) {
    mech.wellBucketOffset = 1.0;
    mech.wellSplashTimer = 0.85;
    player.dirt = 0;
    if (runtime.companionEntity) runtime.companionEntity.dirt = 0;
    audio?.playWellPlop?.();
    audio?.playSwimKick?.();
    helpers?.spawnRing?.(4256, 184, WATER_FOAM, 30);
    helpers?.spawnSplash?.(player.x, player.y - 12, 10);
    helpers?.setPoppyMood?.("happy", 0, 1.5);
    helpers?.showToast?.("Cool well splash: mud washed clean off both of you.", 2.5);
    helpers?.buzz?.(10);
    return true;
  }

  if (allow("E TIP") && Math.abs(rx - SHISHI_ODOSHI_POS.x) < 36 && Math.abs(ry - (SHISHI_ODOSHI_POS.y - 12)) < 38) {
    mech.shishiFill = 1.0;
    helpers?.spawnRing?.(SHISHI_ODOSHI_POS.x, SHISHI_ODOSHI_POS.y - 14, WATER_FOAM, 22);
    helpers?.spawnSplash?.(SHISHI_ODOSHI_POS.x + 8, SHISHI_ODOSHI_POS.y - 4, 8);
    helpers?.setPoppyMood?.("happy", 0, 1.2);
    helpers?.showToast?.("Bamboo spout tipped: wait for the clack.", 2.2);
    helpers?.buzz?.(10);
    return true;
  }

  if (allow("E VENT") && Math.abs(rx - GLASSHOUSE_VENT_POS.x) < 40 && Math.abs(ry - (GLASSHOUSE_VENT_POS.y - 14)) < 42) {
    mech.ventOpen = !mech.ventOpen;
    audio?.playStoneClack?.(mech.ventOpen ? 1 : 2);
    helpers?.spawnRing?.(GLASSHOUSE_VENT_POS.x, GLASSHOUSE_VENT_POS.y - 16, GOLD_BRIGHT, 28);
    helpers?.spawnDust?.(GLASSHOUSE_THERMAL_ZONE.x + 18, GLASSHOUSE_THERMAL_ZONE.baseY - 22, 12, GOLD_BRIGHT, "spark", 2);
    helpers?.triggerCamPeek?.(GLASSHOUSE_THERMAL_ZONE.x + 18, 1.15);
    helpers?.setPoppyMood?.("happy", 0, 1.3);
    helpers?.showToast?.(
      mech.ventOpen
        ? "Vent open: warm firefly updraft lifts you higher ahead."
        : "Vent closed: warm updraft paused.",
      2.6
    );
    helpers?.buzz?.(12);
    return true;
  }

  if (allow("E RAISE") && Math.abs(rx - RUIN_MOAT_LEVER_POS.x) < 40 && Math.abs(ry - (RUIN_MOAT_LEVER_POS.y - 14)) < 42) {
    mech.moatLeverPulled = !mech.moatLeverPulled;
    audio?.playStoneClack?.(0);
    audio?.playSwimKick?.();
    helpers?.spawnRing?.(RUIN_MOAT_LEVER_POS.x, RUIN_MOAT_LEVER_POS.y - 16, WATER_FOAM, 26);
    for (const pillar of RUIN_MOAT_PILLARS) {
      helpers?.spawnRing?.(pillar.x, 212, WATER_FOAM, 22);
      helpers?.spawnSplash?.(pillar.x, 210, 6);
    }
    helpers?.triggerCamPeek?.(RUIN_MOAT_PILLARS[1].x, 1.4);
    helpers?.setPoppyMood?.("happy", 0, 1.3);
    helpers?.showToast?.(
      mech.moatLeverPulled
        ? "Moat pillars raised: hop straight across ahead."
        : "Moat pillars lowered back into the water.",
      2.6
    );
    helpers?.buzz?.(14);
    return true;
  }

  const barkus = mech.pierBarkus;
  if (allow("E PLAY") && (runtime.stats?.memory?.barkusBefriended || runtime.dogBoss?.defeated) && player.x >= 16340 && Math.abs(rx - barkus.x) < 40 && Math.abs(ry - 180) < 42) {
    const tricks = ["hop_spin", "belly_rub", "macaron_catch", "sleep"];
    barkus.mode = tricks[barkus.trickIndex % tricks.length];
    barkus.trickIndex = (barkus.trickIndex + 1) % tricks.length;
    barkus.timer = 0;
    barkus.facing = player.x >= barkus.x ? 1 : -1;
    const trickLines = {
      hop_spin: "Barkus did a happy hop spin.",
      belly_rub: "Belly rubs for Barkus.",
      macaron_catch: "Barkus jumped for a macaron.",
      sleep: "Barkus curled up for a quick nap.",
    };
    helpers?.spawnRing?.(barkus.x, barkus.y - 16, GOLD_BRIGHT, 22);
    helpers?.spawnDust?.(barkus.x, barkus.y - 24, 6, SAKURA_PINK, "spark", 2);
    helpers?.setPoppyMood?.("happy", 0, 1.3);
    helpers?.showToast?.(trickLines[barkus.mode] || "Good boy, Barkus.", 2.1);
    if (barkus.mode === "belly_rub") audio?.playPurr?.();
    else audio?.playPet?.();
    helpers?.buzz?.(10);
    return true;
  }

  if (allow("E WARM") && Math.abs(rx - PIER_BRAZIER_POS.x) < 34 && Math.abs(ry - (PIER_BRAZIER_POS.y - 12)) < 38) {
    mech.brazierLit = !mech.brazierLit;
    audio?.playLantern?.(mech.brazierLit);
    helpers?.spawnRing?.(PIER_BRAZIER_POS.x, PIER_BRAZIER_POS.y - 14, mech.brazierLit ? GOLD_BRIGHT : WATER_FOAM, 24);
    helpers?.spawnDust?.(
      PIER_BRAZIER_POS.x,
      PIER_BRAZIER_POS.y - 18,
      9,
      mech.brazierLit ? GOLD_BRIGHT : CREAM_LIGHT,
      mech.brazierLit ? "spark" : "puff",
      2
    );
    helpers?.setPoppyMood?.(mech.brazierLit ? "happy" : "calm", 0, 1.2);
    helpers?.showToast?.(
      mech.brazierLit ? "Pier brazier lit: warm glow by the water." : "Pier brazier banked for the night.",
      2.2
    );
    helpers?.buzz?.(10);
    return true;
  }

  return false;
}

export function drawValleyMechanicsPrompts(pxNow, mech, runtime, drawWorldPrompt) {
  if (!mech || !runtime || !drawWorldPrompt) return;
  if (Math.abs(pxNow - BROOK_SLUICE_POS.x) < 36) drawWorldPrompt(BROOK_SLUICE_POS.x, BROOK_SLUICE_POS.y - 34, "E SLUICE", 3);
  if (Math.abs(pxNow - 4256) < 48 && (runtime.wellWishCount || 0) >= 3) drawWorldPrompt(4256, 146, "E BUCKET", 3);
  if (Math.abs(pxNow - CIDER_PRESS_POS.x) < 38) drawWorldPrompt(CIDER_PRESS_POS.x, CIDER_PRESS_POS.y - 38, "E PRESS", 3);
  if (Math.abs(pxNow - SHISHI_ODOSHI_POS.x) < 34) drawWorldPrompt(SHISHI_ODOSHI_POS.x, SHISHI_ODOSHI_POS.y - 28, "E TIP", 3);
  if (Math.abs(pxNow - GLASSHOUSE_VENT_POS.x) < 38) drawWorldPrompt(GLASSHOUSE_VENT_POS.x, GLASSHOUSE_VENT_POS.y - 34, "E VENT", 3);
  if (Math.abs(pxNow - RUIN_MOAT_LEVER_POS.x) < 38) drawWorldPrompt(RUIN_MOAT_LEVER_POS.x, RUIN_MOAT_LEVER_POS.y - 30, "E RAISE", 3);
  if ((runtime.stats?.memory?.barkusBefriended || runtime.dogBoss?.defeated) && pxNow >= 16340 && Math.abs(pxNow - mech.pierBarkus.x) < 38) {
    drawWorldPrompt(mech.pierBarkus.x, 150, "E PLAY", 5);
  }
  if (Math.abs(pxNow - PIER_BRAZIER_POS.x) < 32) drawWorldPrompt(PIER_BRAZIER_POS.x, PIER_BRAZIER_POS.y - 28, "E WARM", 2);
}

import { expDamp } from "./physics_guard.js";

export function stepValleyMechanics(mech, runtime, dt, audio, helpers) {
  if (!mech || !runtime) return;
  const player = runtime.player;
  const gustStrength = runtime.gust?.strength || 0;

  // Step 1: Act I Sluice & Mailbox Flag spring physics + animated brook water-rush drops.
  const targetSluice = mech.sluiceOpen ? 1 : 0;
  mech.sluiceAnim = expDamp(mech.sluiceAnim, targetSluice, 6.5, dt);
  mech.sluiceRushTimer = Math.max(0, (mech.sluiceRushTimer || 0) - dt);
  if (Array.isArray(mech.sluiceDrops)) {
    for (let idx = mech.sluiceDrops.length - 1; idx >= 0; idx--) {
      const drop = mech.sluiceDrops[idx];
      drop.life += dt;
      drop.vy += 195 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      if (drop.y >= 214 || drop.life > 0.9) {
        if (drop.y >= 214) helpers?.spawnRing?.(drop.x, 214, WATER_FOAM, 10);
        mech.sluiceDrops.splice(idx, 1);
      }
    }
  }

  const hasTrailNotes = (runtime.stats?.pickedSideIds?.size || 0) > 0 || runtime.stats?.sidequestsDone?.has("sq-postcards");
  const targetFlagAngle = hasTrailNotes ? -Math.PI * 0.48 : 0;
  const flagAccel = (targetFlagAngle - mech.mailboxFlagAngle) * 42 - mech.mailboxFlagVel * 7.5;
  mech.mailboxFlagVel = Math.max(-18, Math.min(18, mech.mailboxFlagVel + flagAccel * dt));
  mech.mailboxFlagAngle += mech.mailboxFlagVel * dt;
  mech.weathervaneAngle = Math.sin(runtime.time * 1.4) * 0.25 + gustStrength * 0.65;

  // Step 2: Act II Raft Weight-Dip damping.
  for (const platform of runtime.moving || []) {
    const riding = player.onGround && player.ridingId === platform.id;
    const targetDip = riding ? 3.2 : 0;
    platform.raftDip = expDamp(platform.raftDip || 0, targetDip, 9.0, dt);
  }

  // Step 3: Act III Wishing Well bucket settle & splash timer.
  mech.wellBucketOffset = Math.max(0, mech.wellBucketOffset - dt * 1.3);
  mech.wellSplashTimer = Math.max(0, mech.wellSplashTimer - dt);

  // Step 4: Act IV Bamboo Shishi-odoshi torque-tipping fountain & wind-chimes.
  mech.shishiClackCooldown = Math.max(0, mech.shishiClackCooldown - dt);
  mech.catEarTwitchTimer = Math.max(0, mech.catEarTwitchTimer - dt);
  if (!mech.shishiTipping) {
    mech.shishiFill += dt * 0.22;
    if (mech.shishiFill >= 1.0) mech.shishiTipping = true;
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
    chime.angularVel = Math.max(-14, Math.min(14, chime.angularVel + springAccel * dt));
    chime.angle = Math.max(-1.1, Math.min(1.1, chime.angle + chime.angularVel * dt));
  }

  // Step 5: Act V Pavilion Rainwater Gutter Spout droplets when raining.
  if ((runtime.rainAlpha || 0) > 0.25 && Math.abs(player.x - LOTUS_SPOUT_POS.x) < 380) {
    if (Math.random() < dt * 11) {
      mech.spoutDrops.push({
        x: LOTUS_SPOUT_POS.dropX + (Math.random() - 0.5) * 3,
        y: LOTUS_SPOUT_POS.y - 18,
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
  mech.ventOpenProg = expDamp(mech.ventOpenProg, targetVent, 5.0, dt);

  // Step 7: Act VII Counterweighted Ruin Moat Stepping Pillars.
  const litCount = runtime.stats?.pedestalsLit?.size || 0;
  for (let idx = 0; idx < RUIN_MOAT_PILLARS.length; idx++) {
    const pillar = RUIN_MOAT_PILLARS[idx];
    const shouldRaise = mech.moatLeverPulled || litCount >= pillar.minPedestals;
    const targetHeight = shouldRaise ? 1 : 0;
    mech.moatPillarHeights[idx] = expDamp(mech.moatPillarHeights[idx], targetHeight, 3.8, dt);
  }

  // Step 8: Forever Pier Barkus state machine.
  const barkus = mech.pierBarkus;
  if ((runtime.stats?.memory?.barkusBefriended || runtime.dogBoss?.defeated) && player.x >= 16340) {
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
  if (!mech || !runtime) return;
  const time = runtime.time || 0;
  const sheet = imgs?.valleyMechanicsSheet;
  const drawCell = (col, row, wx, wy) => {
    if (!sheet) return;
    const sx = Math.round(wx - camX - 32);
    if (sx < -68 || sx > virtualW + 68) return;
    ctx.drawImage(sheet, col * 64, row * 64, 64, 64, sx, Math.round(wy - 60), 64, 64);
  };

  // Act I: Brook Sluice (col 0) + visible rushing foam & Rounded Mossy Cobble (x=528)
  drawCell(0, mech.sluiceOpen ? 1 : 0, BROOK_SLUICE_POS.x, BROOK_SLUICE_POS.y);
  if (mech.sluiceOpen || (mech.sluiceRushTimer || 0) > 0) {
    const rushX = Math.round(BROOK_SLUICE_POS.x + 12 - camX);
    if (rushX > -40 && rushX < virtualW + 40) {
      for (let idx = 0; idx < 4; idx++) {
        const prog = ((time * 2.4) + idx * 0.25) % 1;
        ctx.fillStyle = idx % 2 === 0 ? WATER_FOAM : "#9be1f2";
        ctx.fillRect(rushX + Math.round(prog * 28), 206 + (idx % 2) * 3, 5, 2);
      }
    }
  }
  for (const drop of mech.sluiceDrops || []) {
    ctx.fillStyle = WATER_FOAM;
    ctx.fillRect(Math.round(drop.x - camX), Math.round(drop.y), 2, 2);
  }
  if (mech.sluiceAnim > 0.25) {
    const stoneX = Math.round(BROOK_SLUICE_POS.dryStoneX - camX);
    if (stoneX > -24 && stoneX < virtualW + 24) {
      const stoneY = Math.round(215 - mech.sluiceAnim * 6);
      if (imgs?.worldProps) {
        ctx.drawImage(imgs.worldProps, 5 * 32, 32, 32, 32, stoneX - 8, stoneY - 22, 32, 32);
      }
      if ((mech.sluiceRushTimer || 0) > 0) {
        ctx.fillStyle = WATER_FOAM;
        ctx.fillRect(stoneX - 10, 211, 4, 2);
        ctx.fillRect(stoneX + 18, 211, 4, 2);
      }
    }
  }

  // Act II: Windmill Vane Post (col 1) + soft rising breeze motes when cranked
  drawCell(1, Math.floor(time * 4) % 2, WINDMILL_VANE_POS.x, WINDMILL_VANE_POS.y);
  if (runtime.stats?.memory?.windmillCranked) {
    const draftX = Math.round(WINDMILL_UPDRAFT_ZONE.x - camX);
    if (draftX > -60 && draftX < virtualW + 60) {
      for (let idx = 0; idx < 6; idx++) {
        const prog = (time * 1.2 + idx * 0.16) % 1;
        ctx.fillStyle = idx % 2 === 0 ? "rgba(255, 244, 226, 0.52)" : "rgba(248, 188, 200, 0.48)";
        ctx.fillRect(draftX + 6 + ((idx * 9) % 28), Math.round(WINDMILL_UPDRAFT_ZONE.baseY - prog * 92), 2, 2);
      }
    }
  }

  // Act III: Cider Press (col 2) + Wishing Well bucket splash
  drawCell(2, mech.ciderFillLevel > 0 ? 1 : 0, CIDER_PRESS_POS.x, CIDER_PRESS_POS.y);
  if (mech.wellSplashTimer > 0) {
    const wellX = Math.round(4256 - camX);
    if (wellX > -32 && wellX < virtualW + 32) {
      ctx.fillStyle = WATER_FOAM;
      ctx.fillRect(wellX - 7, 174, 2, 3);
      ctx.fillRect(wellX + 5, 173, 2, 3);
    }
  }

  // Act IV: Bamboo Tsukubai Shishi-odoshi (col 3) + Wind-Chimes
  drawCell(3, mech.shishiTipping ? 1 : 0, SHISHI_ODOSHI_POS.x, SHISHI_ODOSHI_POS.y);
  if (mech.catEarTwitchTimer > 0) {
    const catX = Math.round(6566 - camX);
    if (catX > -32 && catX < virtualW + 32) {
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fillRect(catX, 146, 2, 4);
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

  // Act V: Lotus Toro Spout (col 4) + rain droplets
  drawCell(4, (runtime.rainAlpha || 0) > 0.2 ? 1 : 0, LOTUS_SPOUT_POS.x, LOTUS_SPOUT_POS.y);
  for (const drop of mech.spoutDrops) {
    ctx.fillStyle = WATER_FOAM;
    ctx.fillRect(Math.round(drop.x - camX), Math.round(drop.y), 2, 3);
  }

  // Act VI: Glasshouse Firefly Bell (col 5) + rising fireflies
  drawCell(5, mech.ventOpen ? 1 : 0, GLASSHOUSE_VENT_POS.x, GLASSHOUSE_VENT_POS.y);
  if (mech.ventOpenProg > 0.25) {
    const thermX = Math.round(GLASSHOUSE_THERMAL_ZONE.x - camX);
    if (thermX > -60 && thermX < virtualW + 60) {
      for (let idx = 0; idx < 7; idx++) {
        const prog = (time * 1.1 + idx * 0.14) % 1;
        ctx.fillStyle = idx % 2 === 0 ? "rgba(250, 214, 114, 0.72)" : "rgba(255, 244, 226, 0.50)";
        ctx.fillRect(thermX + 6 + ((idx * 9) % 28), Math.round(GLASSHOUSE_THERMAL_ZONE.baseY - prog * 96), 2, 2);
      }
    }
  }

  // Act VII: Ruin Echo Lever (col 6, row 1) flips visually & lights rune pip + 3 Moss-Capped Ruin Moat Pillars (col 6, row 0)
  const leverX = Math.round(RUIN_MOAT_LEVER_POS.x - camX);
  if (leverX > -48 && leverX < virtualW + 48 && sheet) {
    ctx.save();
    ctx.translate(leverX, RUIN_MOAT_LEVER_POS.y);
    if (mech.moatLeverPulled) ctx.scale(-1, 1);
    ctx.drawImage(sheet, 6 * 64, 64, 64, 64, -32, -60, 64, 64);
    ctx.restore();
    ctx.fillStyle = mech.moatLeverPulled ? GOLD_BRIGHT : WATER_FOAM;
    ctx.fillRect(leverX - 2, RUIN_MOAT_LEVER_POS.y - 19, 4, 4);
  }
  for (let idx = 0; idx < RUIN_MOAT_PILLARS.length; idx++) {
    const pillar = RUIN_MOAT_PILLARS[idx];
    const px = Math.round(pillar.x - camX);
    if (px < -40 || px > virtualW + 40) continue;
    const topY = Math.round(getRuinMoatPillarTopY(mech, idx));
    if (topY < 246 && sheet) {
      ctx.drawImage(sheet, 6 * 64, 0, 64, 64, px - 21, topY - 14, 64, 64);
    }
  }

  // Act VIII: Pier Harbour Clock Post (col 7, row 0) + crisp center-aligned live hands
  drawCell(7, 0, PIER_CLOCK_POS.x, PIER_CLOCK_POS.y);
  const clockX = Math.round(PIER_CLOCK_POS.x - camX);
  if (clockX > -40 && clockX < virtualW + 40) {
    // Sprite cream dial bbox is (26..38, 20..32) inside 64x64 anchored at (x-32, y-60) -> exact center (clockX+0.5, y-33.5)
    const dialCx = clockX + 0.5;
    const dialCy = PIER_CLOCK_POS.y - 33.5;
    const clockParts = getLocalSystemClockParts();
    ctx.strokeStyle = INK_DARK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(dialCx + Math.cos(clockParts.hourAngle) * 2.8, dialCy + Math.sin(clockParts.hourAngle) * 2.8);
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(dialCx + Math.cos(clockParts.minuteAngle) * 4.2, dialCy + Math.sin(clockParts.minuteAngle) * 4.2);
    ctx.stroke();
    ctx.strokeStyle = POPPY_RED;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(dialCx + Math.cos(clockParts.secondAngle) * 4.3, dialCy + Math.sin(clockParts.secondAngle) * 4.3);
    ctx.stroke();
    ctx.fillStyle = INK_DARK;
    ctx.fillRect(clockX, PIER_CLOCK_POS.y - 34, 1, 1);
  }

  // Act VIII: Pier Hibachi Brazier (col 7, row 1) + ember sparks
  drawCell(7, 1, PIER_BRAZIER_POS.x, PIER_BRAZIER_POS.y);
  if (mech.brazierLit) {
    const brazierX = Math.round(PIER_BRAZIER_POS.x - camX);
    if (brazierX > -32 && brazierX < virtualW + 32) {
      const flicker = Math.round(Math.sin(time * 11) * 1.5);
      ctx.fillStyle = GOLD_WARM;
      ctx.fillRect(brazierX - 3, PIER_BRAZIER_POS.y - 15, 6, 3);
      ctx.fillStyle = GOLD_BRIGHT;
      ctx.fillRect(brazierX - 1, PIER_BRAZIER_POS.y - 17 + flicker, 2, 3);
    }
  }

  // Act VIII: Painted Night Market Lantern on Forever Pier post
  if (runtime.stats?.memory?.lanternPattern && imgs?.festivalActors) {
    const postX = Math.round(PIER_LANTERN_POST_POS.x - camX);
    if (postX > -32 && postX < virtualW + 32) {
      ctx.drawImage(imgs.festivalActors, 4 * 48, 2 * 48, 48, 48, postX - 24, PIER_LANTERN_POST_POS.y - 44, 48, 48);
    }
  }
}

export function drawValleyMechanicsFore(ctx, mech, runtime, camX, virtualW, imgs, drawPixelText) {
  if (!mech || !runtime) return;

  for (const lantern of runtime.skyLanterns || []) {
    if (lantern.x < 16320 || lantern.x > 16820) continue;
    const lx = Math.round(lantern.x - camX);
    if (lx < -16 || lx > virtualW + 16) continue;
    const shimmer = Math.round(Math.sin(runtime.time * 4.5 + lantern.phase) * 2);
    ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
    ctx.fillRect(lx - 3 + shimmer, 220, 6, 2);
    ctx.fillRect(lx - 2 - shimmer, 226, 4, 2);
  }

  const barkus = mech.pierBarkus;
  if ((runtime.stats?.memory?.barkusBefriended || runtime.dogBoss?.defeated) && runtime.player.x >= 16340) {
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
