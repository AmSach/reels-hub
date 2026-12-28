// Three Co-op Two-Person Action Moments with R. (handcrafted 16-bit SNES/Ghibli flat 2D animation):
// Locked 48-color palette, crisp 1px #1b1224 outlines, zero flat box props:
//   1. Breaking Bridge Run (Act II -> III, x = 3412..3656 over deep valley chasm 3420..3648, groundY = 192):
//      Deep misty canyon walls, tall timber towers, snapping hemp ropes, 12 spinning falling planks,
//      R. afterimage lunge catch over the abyss, golden silk catch arc, rising hearts & shock-ring landing!
//   2. Chaotic Tea-Tray Balance Run (Act VI overlook, x = 10390..10680, groundY = 192):
//      Ornate brass trays, porcelain teacups w/ handles & curling steam ribbons, tumbling airborne
//      cup w/ curved trajectory trail, frantic sweating R. spilling droplets, confetti pennant!
//   3. Rhythm Lantern Toss Together (Act VIII shoreline, x = 12748..12912, groundY = 208):
//      Multi-ribbed paper lanterns w/ swaying silk tassels, shimmering Mirror Lake water reflections,
//      dual wind-up toss choreography, compass-tick timing ring, double starburst PERFECT burst!

import { expDamp } from "./physics_guard.js";

export const BRIDGE_RUN = {
  x0: 3412,
  x1: 3656,
  groundY: 192,
  plankCount: 12,
  waitHeroX: 3418,
};

export const TEA_RUN = {
  x0: 10396,
  midX: 10696,
  x1: 11020,
  groundY: 192,
  waitHeroX: 10418,
};

export const TEA_PUDDLES = [
  { x: 10488, w: 22 },
  { x: 10588, w: 22 },
  { x: 10784, w: 24 },
  { x: 10912, w: 24 },
];

export const HANDHOLD_ZONES = {
  shore: { minX: 13840, maxX: 14240, anchorMin: 13856, anchorMax: 14208, y: 208 },
  pier:  { minX: 16140, maxX: 16768, anchorMin: 16154, anchorMax: 16748, y: 192 },
};

export const LANTERN_TOSS = {
  x0: 14048,
  x1: 14212,
  spotX: 14102,
  groundY: 208,
  total: 5,
};

function makeBridgePlanks() {
  const planks = [];
  const step = (BRIDGE_RUN.x1 - BRIDGE_RUN.x0 - 16) / BRIDGE_RUN.plankCount;
  for (let i = 0; i < BRIDGE_RUN.plankCount; i++) {
    planks.push({
      x: Math.round(BRIDGE_RUN.x0 + 8 + i * step),
      w: Math.round(step - 2),
      crackT: 0,
      fallen: false,
      dropY: 0,
      rot: 0,
      rotVel: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 0.6),
    });
  }
  return planks;
}

export function keepHeroClearOfPoppy(heroX, playerX, minGap = 32, minX = -Infinity, maxX = Infinity) {
  const dx = heroX - playerX;
  if (Math.abs(dx) >= minGap) return Math.max(minX, Math.min(maxX, heroX));
  const pushDir = dx >= 0 ? 1 : -1;
  let target = playerX + pushDir * minGap;
  if (target < minX) target = playerX + minGap;
  if (target > maxX) target = playerX - minGap;
  return Math.max(minX, Math.min(maxX, target));
}

export function restoreBridgePlanks(cm) {
  if (!cm?.bridge) return;
  cm.bridge.planks = makeBridgePlanks();
  cm.bridge.ropeSnapped = false;
  cm.bridge.catching = false;
  cm.bridge.catchTriggered = false;
  cm.bridge.heroMoving = false;
}

export const TEA_MACARONS = [
  { id: "m1", x: 10499, y: 158 },
  { id: "m2", x: 10599, y: 158 },
  { id: "m3", x: 10796, y: 156 },
  { id: "m4", x: 10924, y: 156 },
];

export function createCoopMoments() {
  return {
    handHold: {
      active: false,
      zone: null, // null | "shore" | "pier"
      heroX: 14100,
      heroY: 208,
      heroDir: 1,
      heroMoving: false,
      callingBack: false,
      callIdx: 0,
      heartCd: 0.9,
      line: "",
      lineTimer: 0,
      lineIdx: 0,
      hearts: [],
    },
    bridge: {
      active: false,
      done: false,
      catching: false,
      catchTriggered: false,
      catchT: 0,
      catchFromX: 3528,
      catchFromY: BRIDGE_RUN.groundY,
      catchHeroFromX: 3560,
      ropeSnapped: false,
      landBurstDone: false,
      heroX: BRIDGE_RUN.waitHeroX,
      heroY: BRIDGE_RUN.groundY,
      heroMoving: false,
      heroVx: 0,
      heroWalkPhase: 0,
      heroDir: 1,
      heroTrail: [],
      heroLine: "",
      heroLineTimer: 0,
      exitTimer: 0,
      exited: false,
      planks: makeBridgePlanks(),
      bursts: [],
      rings: [],
      hearts: [],
    },
    tea: {
      disabled: true,
      active: false,
      done: true,
      stage: 1,
      checkpointDone: false,
      cupsLeft: 3,
      cupsCaught: 0,
      tilt: 0,
      tiltVel: 0,
      heroTilt: 0,
      heroTripT: 0,
      gustTimer: 1.8,
      gustDir: 0, // -1 left | 0 calm | 1 right
      passDone: false,
      puddleCooldown: 0,
      popCup: null, // null | { kind: "spill"|"pass", startX, startY, x, y, xOff, yOff, vy, rot, life, trail: [] }
      macaronGot: [],
      macaronCombo: 0,
      gooseX: 10744,
      gooseDir: -1,
      gooseState: "waddle", // waddle | bow | honk
      gooseCd: 0,
      starFlashT: 0,
      heroX: TEA_RUN.waitHeroX,
      heroVx: 0,
      heroWalkPhase: 0,
      heroDir: 1,
      heroTrail: [],
      heroLine: "",
      heroLineTimer: 0,
      exitTimer: 0,
      exited: true,
      heroBanterIdx: 0,
      heroBanterCd: 2.2,
      bursts: [],
      rings: [],
      popups: [],
      droplets: [],
      hearts: [],
    },
    lantern: {
      active: false,
      done: false,
      launched: 0,
      tossAnimT: 0,
      heroX: LANTERN_TOSS.spotX - 38,
      poppyTargetX: LANTERN_TOSS.spotX + 20,
      heroLine: "",
      heroLineTimer: 0,
      seqT: 0,
      stage: 0, // 0=ignite, 1=wish_stamp, 2=lift_ready, 3=constellation_bloom
      released: false,
      sisterCount: 0,
      sisterCd: 0,
      wishStamped: false,
      floatingLanterns: [],
      bursts: [],
      rings: [],
      hearts: [],
      popups: [],
    },
  };
}

function addParticles(list, x, y, count, color = "#fad672", kind = "spark") {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.6;
    const spd = kind === "dust" ? 16 + Math.random() * 34 : 28 + Math.random() * 58;
    list.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 4,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (kind === "dust" ? 8 : 22),
      life: 0,
      maxLife: kind === "dust" ? 0.55 + Math.random() * 0.25 : 0.48 + Math.random() * 0.36,
      color: i % 3 === 0 ? "#fff4e2" : color,
      kind,
      rot: Math.random() * Math.PI * 2,
    });
  }
}

function addRing(list, x, y, maxR, color = "#fad672", maxLife = 0.46) {
  list.push({ x, y, maxR, color, life: 0, maxLife });
}

function addHeart(list, x, y, color = "#e85c6e") {
  list.push({ x: x + (Math.random() - 0.5) * 14, y, vy: -24 - Math.random() * 14, ph: Math.random() * 6.28, life: 0, maxLife: 1.05, color });
}

function stepEffects(obj, dt, grav = 140) {
  if (obj.bursts) {
    for (let i = obj.bursts.length - 1; i >= 0; i--) {
      const p = obj.bursts[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === "dust" ? 28 : grav) * dt;
      p.rot += dt * 7.5;
      if (p.life >= p.maxLife) obj.bursts.splice(i, 1);
    }
  }
  if (obj.rings) {
    for (let i = obj.rings.length - 1; i >= 0; i--) {
      obj.rings[i].life += dt;
      if (obj.rings[i].life >= obj.rings[i].maxLife) obj.rings.splice(i, 1);
    }
  }
  if (obj.hearts) {
    for (let i = obj.hearts.length - 1; i >= 0; i--) {
      const h = obj.hearts[i];
      h.life += dt;
      h.y += h.vy * dt;
      if (h.life >= h.maxLife) obj.hearts.splice(i, 1);
    }
  }
  if (obj.popups) {
    for (let i = obj.popups.length - 1; i >= 0; i--) {
      obj.popups[i].life += dt;
      obj.popups[i].y -= 20 * dt;
      if (obj.popups[i].life >= 1.05) obj.popups.splice(i, 1);
    }
  }
  if (obj.heroTrail) {
    for (let i = obj.heroTrail.length - 1; i >= 0; i--) {
      obj.heroTrail[i].life += dt;
      if (obj.heroTrail[i].life >= obj.heroTrail[i].maxLife) obj.heroTrail.splice(i, 1);
    }
  }
}

export function isAnyCoopMomentExclusive(cm) {
  if (!cm) return false;
  return Boolean(cm.bridge.active || cm.tea.active || cm.lantern.active || cm.handHold?.active);
}

export function isAnyCoopMomentShowingHero(cm, player) {
  // Single-source-of-truth mutex: returns the exact live R. owned by coop_moments whenever it draws R. on screen!
  if (!cm || !player) return null;
  const px = Number(player.x || 0);
  const py = Number(player.y || 192);
  const br = cm.bridge;
  // Only claim R. once the bridge run actually starts or right after landing (never teleport him onto the tiny 3360..3420 ledge before!).
  if (br && !br.exited && (br.active || (br.done && Math.abs(px - br.heroX) < 180))) {
    return { x: br.heroX, y: br.heroY ?? BRIDGE_RUN.groundY, dir: br.heroDir ?? 1, owner: "bridge" };
  }
  const tea = cm.tea;
  if (tea && !tea.disabled && !tea.exited && (tea.active || (!tea.done && Math.abs(px - TEA_RUN.waitHeroX) < 160) || (tea.done && Math.abs(px - tea.heroX) < 240))) {
    return { x: tea.heroX, y: TEA_RUN.groundY, dir: tea.heroDir ?? 1, owner: "tea" };
  }
  const lt = cm.lantern;
  if (lt && lt.active) {
    return { x: lt.heroX, y: LANTERN_TOSS.groundY, dir: 1, owner: "lantern" };
  }
  const hh = cm.handHold;
  if (hh && hh.heroInitialized) {
    const sz = HANDHOLD_ZONES.shore;
    const pz = HANDHOLD_ZONES.pier;
    const inShore = lt?.done && px >= sz.minX && px <= sz.maxX && Math.abs(py - sz.y) < 32;
    const inPier = px >= pz.minX && px <= pz.maxX && Math.abs(py - pz.y) < 32;
    const showAtEdge = (hh.zone === "shore" && lt?.done && px >= sz.minX - 190 && px < 14680)
      || (hh.zone === "pier" && px >= pz.minX - 240 && px < pz.maxX + 1000);
    if (hh.active || inShore || inPier || showAtEdge) {
      return { x: hh.heroX, y: hh.heroY ?? 192, dir: hh.heroDir ?? 1, owner: "handHold" };
    }
  }
  return null;
}

export function interactCoopMoments(cm, player, audio, helpers) {
  if (!cm) return false;

  // 0) Toggle synced Hand-Holding Stroll with R. on the long Mirror Lake shore or Wishing Tree / Forever Pier!
  const hh = cm.handHold;
  if (hh && !cm.bridge.active && !cm.tea.active && !cm.lantern.active) {
    const sz = HANDHOLD_ZONES.shore;
    const pz = HANDHOLD_ZONES.pier;
    const inShore = cm.lantern.done && player.x >= sz.minX && player.x <= sz.maxX && Math.abs(player.y - sz.y) < 28;
    const inPier = player.x >= pz.minX && player.x <= pz.maxX && Math.abs(player.y - pz.y) < 28;
    if (hh.active && Math.abs(player.x - hh.heroX) < 68) {
      hh.active = false;
      hh.line = "Right beside you whenever you want.";
      hh.lineTimer = 2.6;
      audio?.playStyleSwap?.();
      return true;
    }
    if (!hh.active && (inShore || inPier) && Math.abs(player.x - hh.heroX) < 72) {
      hh.active = true;
      hh.callingBack = false;
      hh.zone = inPier ? "pier" : "shore";
      const z = inPier ? pz : sz;
      hh.heroY = z.y;
      hh.heroInitialized = true;
      hh.line = inPier
        ? "No rush out here. Walk with me?"
        : "Take my hand - let's go slow across the bank.";
      hh.lineTimer = 3.4;
      addHeart(hh.hearts, (player.x + hh.heroX) * 0.5, hh.heroY - 26, "#f8bcc8");
      audio?.playCatchSnap?.();
      helpers?.onZoom?.(0.055, 0.55, (player.x + hh.heroX) * 0.5, hh.heroY - 20);
      return true;
    }
  }

  // 1) Tactile Tea-Tray Delivery Relay start or mid-air porcelain cup catch!
  const tea = cm.tea;
  if (!tea.disabled && !tea.done && !tea.active && Math.abs(player.x - TEA_RUN.waitHeroX) < 58 && Math.abs(player.y - TEA_RUN.groundY) < 28) {
    tea.active = true;
    tea.stage = 1;
    tea.checkpointDone = false;
    tea.cupsLeft = 3;
    tea.cupsCaught = 0;
    tea.macaronGot = [];
    tea.macaronCombo = 0;
    tea.gooseX = 10744;
    tea.gooseDir = -1;
    tea.gooseState = "waddle";
    tea.gooseCd = 0;
    tea.starFlashT = 0;
    tea.tilt = 0;
    tea.tiltVel = 0;
    tea.gustDir = 0;
    tea.gustTimer = 2.0;
    tea.passDone = false;
    tea.pouring = false;
    tea.pourGauge = 0.1;
    tea.pourDir = 1;
    tea.pourTimer = 0;
    tea.puddleCooldown = 0;
    tea.heroTripT = 0;
    tea.popCup = null;
    tea.heroX = Math.max(TEA_RUN.x0 + 18, player.x + 36);
    tea.heroLine = "Keep the tray steady and hop the puddles with me!";
    tea.heroLineTimer = 3.2;
    addRing(tea.rings, player.x, player.y - 20, 28, "#fad672");
    audio?.playBell?.(1);
    helpers?.showWhisper?.("Balance left/right, hop puddles, catch passes.", 3.4);
    return true;
  }
  if (tea.active && tea.pouring) {
    // Interactive Midway Hot-Chai Rim-Pour Timing Challenge!
    tea.pouring = false;
    const inGoldRim = tea.pourGauge >= 0.68 && tea.pourGauge <= 0.86;
    if (inGoldRim) {
      tea.cupsLeft = 3;
      tea.tilt = 0;
      tea.tiltVel = 0;
      tea.starFlashT = 0.34;
      addParticles(tea.bursts, TEA_RUN.midX, TEA_RUN.groundY - 26, 20, "#fad672", "confetti");
      addRing(tea.rings, TEA_RUN.midX, TEA_RUN.groundY - 20, 34, "#fad672");
      addHeart(tea.hearts, TEA_RUN.midX, TEA_RUN.groundY - 32, "#f8bcc8");
      tea.popups.push({ x: TEA_RUN.midX, y: TEA_RUN.groundY - 42, text: "Didn't spill a drop.", color: "#fad672", life: 0 });
      audio?.playMugClink?.();
      audio?.playNoteRing?.(6);
      helpers?.onHitstop?.(0.05);
      tea.heroLine = "We walked slowly past the goose.";
      tea.heroLineTimer = 2.6;
    } else {
      const overfilled = tea.pourGauge > 0.86;
      tea.tilt = overfilled ? 0.52 : -0.44;
      tea.tiltVel = overfilled ? 1.1 : -0.95;
      for (let di = 0; di < 9; di++) {
        tea.droplets.push({
          x: TEA_RUN.midX,
          y: TEA_RUN.groundY - 18,
          vx: (Math.random() - 0.5) * 58,
          vy: -36 - Math.random() * 28,
          life: 0,
        });
      }
      tea.popups.push({
        x: TEA_RUN.midX,
        y: TEA_RUN.groundY - 42,
        text: overfilled ? "OVERFILL SPLASH!" : "SHORT POUR - STEADY!",
        color: "#f26b4a",
        life: 0,
      });
      audio?.playSplash?.();
      helpers?.addShake?.(0.18, 2.0);
      helpers?.buzz?.([22, 16]);
      tea.heroLine = overfilled ? "Hot splash, watch the rim!" : "Easy, keep the tray level.";
      tea.heroLineTimer = 2.5;
    }
    return true;
  }
  if (tea.active && tea.popCup) {
    const isPass = tea.popCup.kind === "pass";
    const cx = isPass ? tea.popCup.x : player.x + tea.popCup.xOff;
    const cy = isPass ? tea.popCup.y : player.y + tea.popCup.yOff;
    tea.popCup = null;
    tea.cupsCaught += 1;
    if (isPass) tea.cupsLeft = Math.min(3, tea.cupsLeft + 1);
    tea.starFlashT = 0.36;
    addHeart(tea.hearts, cx, cy - 8, "#f8bcc8");
    tea.tilt *= 0.2;
    tea.tiltVel = 0;
    addParticles(tea.bursts, cx, cy, 16, "#fad672", "spark");
    addRing(tea.rings, cx, cy, 28, "#fad672");
    addRing(tea.rings, cx, cy, 16, "#fff4e2");
    if (isPass) addHeart(tea.hearts, cx, cy - 8, "#f8bcc8");
    tea.popups.push({ x: cx, y: cy - 12, text: isPass ? "TEAM SAVE!" : "NICE CATCH!", color: "#fad672", life: 0 });
    audio?.playCatchSnap?.();
    helpers?.onHitstop?.(0.055);
    helpers?.onZoom?.(0.068, 0.5, cx, cy);
    helpers?.buzz?.([18, 22]);
    tea.heroLine = isPass
      ? "Nice catch."
      : "Good catch. Ignore my shaking tray.";
    tea.heroLineTimer = 2.4;
    return true;
  }

  // 2) Cinematic Mirror Lake Lantern Release Together (optional single release tap, zero button spam!)
  const lt = cm.lantern;
  if (!lt.done && !lt.active && Math.abs(player.x - LANTERN_TOSS.spotX) < 58 && Math.abs(player.y - LANTERN_TOSS.groundY) < 28) {
    lt.active = true;
    lt.seqT = 0;
    lt.stage = 0;
    lt.released = false;
    lt.sisterCount = 0;
    lt.sisterCd = 0;
    lt.wishStamped = false;
    lt.launched = 0;
    lt.tossAnimT = 0;
    lt.poppyTargetX = LANTERN_TOSS.spotX + 20;
    player.vx = 0;
    // Face Poppy warmly toward R. across the lantern between them!
    player.facing = -1;
    lt.heroLine = "Wait, look at the lanterns waiting by the water. Wanna light one together?";
    lt.heroLineTimer = 3.1;
    lt.poppyLine = "";
    lt.poppyLineTimer = 0;
    addRing(lt.rings, LANTERN_TOSS.spotX - 2, LANTERN_TOSS.groundY - 26, 30, "#fad672");
    audio?.playBell?.(2);
    helpers?.onZoom?.(0.075, 1.4, LANTERN_TOSS.spotX - 2, LANTERN_TOSS.groundY - 28);
    return true;
  }
  if (lt.active && lt.stage === 2 && !lt.released) {
    triggerLanternReleaseTogether(lt, player, audio, helpers);
    return true;
  }
  return false;
}

function triggerLanternReleaseTogether(lt, player, audio, helpers) {
  lt.released = true;
  lt.stage = 3;
  lt.sisterCd = 0.42;
  lt.tossAnimT = 0.72;
  lt.launched = 1;
  const launchX = (lt.heroX + player.x) * 0.5;
  const launchY = LANTERN_TOSS.groundY - 44;
  lt.floatingLanterns.push({
    x: launchX,
    y: launchY,
    targetY: 52,
    vx: 26,
    vy: 38,
    ph: 0.4,
    gold: true,
    settled: false,
    trail: [],
  });
  addRing(lt.rings, launchX, launchY, 44, "#fad672", 0.72);
  addRing(lt.rings, launchX, launchY, 26, "#fff4e2", 0.48);
  addParticles(lt.bursts, launchX, launchY, 22, "#fad672", "spark");
  for (let hi = 0; hi < 4; hi++) {
    addHeart(lt.hearts, launchX + (hi - 1.5) * 9, launchY - 4, hi % 2 === 0 ? "#e85c6e" : "#fad672");
  }
  audio?.playCatchSnap?.();
  audio?.playVictorySwell?.();
  helpers?.onHitstop?.(0.055);
  helpers?.onZoom?.(0.09, 1.2, launchX + 18, LANTERN_TOSS.groundY - 42);
  helpers?.buzz?.([20, 24, 30]);
  lt.heroLine = "Okay that actually looks really cool.";
  lt.heroLineTimer = 3.2;
}

function isBridgeSafeAt(br, x) {
  if (x <= 3424 || x >= 3644) return true;
  return br.planks.some((pl) => !pl.fallen && x >= pl.x - 4 && x <= pl.x + pl.w + 4);
}

function nearestSafeBridgeX(br, x) {
  if (isBridgeSafeAt(br, x)) return x;
  let bestX = Math.abs(x - 3418) <= Math.abs(x - 3648) ? 3418 : 3648;
  let bestDist = Math.abs(x - bestX);
  for (const pl of br.planks) {
    if (pl.fallen) continue;
    const cx = pl.x + pl.w * 0.5;
    const d = Math.abs(x - cx);
    if (d < bestDist) { bestDist = d; bestX = cx; }
  }
  return bestX;
}

export function stepCoopMoments(cm, dt, player, audio, helpers, camX = null, virtualW = 640) {
  if (!cm) return;

  // === 0. SYNCED HAND-HOLDING STROLLS (Long Mirror Lake shore & Forever Pier - NEVER vanishes; lovingly calls her back!) ===
  const hh = cm.handHold;
  if (hh) {
    if (hh.lineTimer > 0) hh.lineTimer = Math.max(0, hh.lineTimer - dt);
    stepEffects(hh, dt, 24);
    const sz = HANDHOLD_ZONES.shore;
    const pz = HANDHOLD_ZONES.pier;
    const inShore = cm.lantern.done && player.x >= sz.minX && player.x <= sz.maxX && Math.abs(player.y - sz.y) < 32;
    const inPier = player.x >= pz.minX && player.x <= pz.maxX && Math.abs(player.y - pz.y) < 32;
    // Stay visibly on the shore waving & calling her back until she actually finishes crossing Mirror Lake (x >= 14680)!
    const shoreNearEdge = cm.lantern.done && !inPier && player.x >= sz.minX - 190 && player.x < 14680;
    const pierNearEdge = player.x >= pz.minX - 240 && player.x < pz.maxX + 1000;
    hh.callingBack = false;

    if (!hh.active) {
      if (inPier) {
        if (hh.zone !== "pier" || !hh.heroInitialized) {
          hh.zone = "pier";
          hh.heroY = pz.y;
          const livePierX = helpers?.getLiveHeroX?.(player.x);
          const fallbackBehind = Math.max(pz.anchorMin, Math.min(pz.anchorMax, player.x - (player.facing || 1) * 28));
          hh.heroX = livePierX !== null && livePierX !== undefined ? livePierX : fallbackBehind;
          hh.heroInitialized = true;
          hh.heroMoving = false;
        } else {
          // Natural trailing stroll on Forever Pier (NEVER pushes R. awkwardly ahead of Poppy's nose!).
          const prevPierHeroX = hh.heroX;
          const walkFace = Math.abs(player.vx) > 6 ? Math.sign(player.vx) : (player.facing || 1);
          const followSpot = Math.max(pz.anchorMin, Math.min(pz.anchorMax, player.x - walkFace * 28));
          const gapToSpot = followSpot - hh.heroX;
          const absGap = Math.abs(gapToSpot);
          const startThreshold = Math.abs(player.vx) > 10 ? 18 : 44;
          if (absGap > startThreshold) {
            const chaseSpeed = Math.min(96, Math.max(38, absGap * 1.9));
            hh.heroX += Math.sign(gapToSpot) * Math.min(absGap, chaseSpeed * dt);
            hh.heroMoving = Math.abs(hh.heroX - prevPierHeroX) > 0.15;
            hh.heroDir = gapToSpot >= 0 ? 1 : -1;
          } else {
            hh.heroMoving = false;
            hh.heroDir = player.x >= hh.heroX ? 1 : -1;
          }
        }
      } else if (inShore) {
        if (hh.zone !== "shore" || !hh.heroInitialized) {
          hh.zone = "shore";
          hh.heroY = sz.y;
          const liveShoreX = helpers?.getLiveHeroX?.(player.x);
          hh.heroX = liveShoreX !== null && liveShoreX !== undefined
            ? liveShoreX
            : (camX !== null ? Math.round(camX - 28) : keepHeroClearOfPoppy(14100, player.x, 36, sz.anchorMin, sz.anchorMax));
          hh.heroInitialized = true;
        } else {
          const desired = keepHeroClearOfPoppy(hh.heroX, player.x, 34, sz.anchorMin, sz.anchorMax);
          const dxShore = desired - hh.heroX;
          hh.heroX += Math.sign(dxShore) * Math.min(Math.abs(dxShore), 120 * dt);
        }
        hh.heroMoving = false;
        hh.heroDir = player.x >= hh.heroX ? 1 : -1;
      } else if (hh.zone === "shore" && shoreNearEdge) {
        // Lovingly wait right at the edge waving and calling Poppy back (ZERO disappearing!).
        const edgeX = player.x > sz.maxX ? sz.anchorMax : sz.anchorMin;
        const dxEdge = edgeX - hh.heroX;
        hh.heroX += Math.sign(dxEdge) * Math.min(Math.abs(dxEdge), 110 * dt);
        hh.heroY = sz.y;
        hh.heroMoving = false;
        hh.callingBack = true;
        hh.heroDir = player.x >= hh.heroX ? 1 : -1;
        if (hh.lineTimer <= 0) {
          const callLines = player.x > sz.maxX
            ? [
                "Careful near that dark water - come back here and take my hand.",
                "Don't leave me on the bank! Come back a second?",
              ]
            : [
                "Hey, wait up - don't wander off alone! Come back to me.",
                "My hand's still waiting right here whenever you turn around.",
              ];
          hh.line = callLines[hh.callIdx % callLines.length];
          hh.callIdx += 1;
          hh.lineTimer = 3.2;
          addHeart(hh.hearts, hh.heroX + hh.heroDir * 6, hh.heroY - 30, "#f8bcc8");
        }
      } else if (hh.zone === "pier" && player.x < pz.minX && player.x >= pz.minX - 240) {
        const dxPierEdge = pz.anchorMin - hh.heroX;
        hh.heroX += Math.sign(dxPierEdge) * Math.min(Math.abs(dxPierEdge), 110 * dt);
        hh.heroY = pz.y;
        hh.heroMoving = false;
        hh.callingBack = true;
        hh.heroDir = player.x >= hh.heroX ? 1 : -1;
        if (hh.lineTimer <= 0) {
          const callLines = [
            "Hey - where are you sneaking off to? Come back, hold my hand!",
            "Come back over here for a second.",
          ];
          hh.line = callLines[hh.callIdx % callLines.length];
          hh.callIdx += 1;
          hh.lineTimer = 3.2;
          addHeart(hh.hearts, hh.heroX + hh.heroDir * 6, hh.heroY - 30, "#f8bcc8");
        }
      } else if (hh.zone === "shore" && player.x >= 14680) {
        // Release west-shore handHold cleanly once Poppy crosses Mirror Lake so companionEntity walks in from off-screen left!
        hh.zone = null;
        hh.active = false;
        hh.heroInitialized = false;
        hh.heroMoving = false;
      } else {
        hh.heroMoving = false;
        void pierNearEdge;
      }
    } else {
      const z = hh.zone === "pier" ? pz : sz;
      const beyond = player.x < z.minX - 24 || player.x > z.maxX + 24 || Math.abs(player.y - z.y) > 36;
      if (beyond) {
        // Release hands gently while STAYING right at the edge to lovingly call her back!
        hh.active = false;
        hh.callingBack = true;
        hh.heroMoving = false;
        hh.heroDir = player.x >= hh.heroX ? 1 : -1;
        hh.line = player.x > z.maxX
          ? "Careful near the edge. Come back and grab my hand."
          : "Hey, don't wander off alone - come back, I wasn't done walking with you.";
        hh.lineTimer = 3.8;
        addHeart(hh.hearts, hh.heroX + hh.heroDir * 6, hh.heroY - 30, "#f8bcc8");
      } else {
        const walking = Math.abs(player.vx) > 8;
        const prev = hh.heroX;
        if (walking) {
          const side = player.facing >= 0 ? -1 : 1;
          const targetX = Math.max(z.anchorMin, Math.min(z.anchorMax, player.x + side * 20));
          const dxWalk = targetX - hh.heroX;
          hh.heroX += Math.sign(dxWalk) * Math.min(Math.abs(dxWalk), 118 * dt);
          hh.heroDir = player.facing >= 0 ? 1 : -1;
        } else {
          const gap = player.x - hh.heroX;
          if (Math.abs(gap) > 22 || Math.abs(gap) < 16) {
            const desiredX = Math.max(z.anchorMin, Math.min(z.anchorMax, player.x + (gap >= 0 ? -20 : 20)));
            const dxGap = desiredX - hh.heroX;
            hh.heroX += Math.sign(dxGap) * Math.min(Math.abs(dxGap), 92 * dt);
          }
          hh.heroDir = player.x >= hh.heroX ? 1 : -1;
          player.facing = hh.heroX >= player.x ? 1 : -1;
        }
        hh.heroY = z.y;
        hh.heroMoving = Math.abs(hh.heroX - prev) > 0.18;
        if (Math.abs(player.vx) > 108) player.vx *= 0.86;
        hh.heartCd -= dt;
        if (hh.heroMoving && hh.heartCd <= 0) {
          hh.heartCd = 1.1;
          addHeart(hh.hearts, (player.x + hh.heroX) * 0.5, hh.heroY - 24, Math.random() > 0.5 ? "#f8bcc8" : "#fad672");
          if (hh.lineTimer <= 0) {
            const lines = [
              "Not letting go till we reach the water's edge.",
              "Way better than walking solo, right?",
              "Look how quiet the water gets when we slow down.",
              "Glad you stopped here with me.",
              "Still can't believe sugar powder turned into this.",
              "Hands are freezing, glad yours aren't.",
            ];
            hh.line = lines[hh.lineIdx % lines.length];
            hh.lineIdx += 1;
            hh.lineTimer = 3.8;
          }
        }
      }
    }
  }

  // === 1. BREAKING BRIDGE RUN ===
  const br = cm.bridge;
  if (br.heroLineTimer > 0) br.heroLineTimer = Math.max(0, br.heroLineTimer - dt);
  stepEffects(br, dt, 180);
  if (!br.done && !br.active && player.x >= BRIDGE_RUN.x0 + 8 && player.x <= BRIDGE_RUN.x1 - 30) {
    // Query live R. position BEFORE setting br.active = true so getLiveHeroPosition never reads stale waitHeroX!
    const liveBrX = helpers?.getLiveHeroX?.(player.x);
    br.active = true;
    br.heroX = liveBrX !== null && liveBrX !== undefined
      ? liveBrX
      : (camX !== null ? Math.round(camX - 28) : Math.max(BRIDGE_RUN.x0 - 24, player.x - 24));
    br.heroLine = "Run, these planks sound super sketchy.";
    br.heroLineTimer = 2.8;
    audio?.playBridgeCrack?.();
    helpers?.addShake?.(0.18, 2.0);
  }
  if (br.active) {
    if (player.x < BRIDGE_RUN.x0 - 96) {
      br.active = false;
      br.heroX = BRIDGE_RUN.waitHeroX;
      br.heroY = BRIDGE_RUN.groundY;
      br.planks = makeBridgePlanks();
      br.ropeSnapped = false;
      br.catchTriggered = false;
      br.catching = false;
      br.heroLine = "";
      br.heroLineTimer = 0;
    } else if (br.catching) {
      br.catchT += dt;
      // Hold a brief crisp 0.28s mid-air wrist-catch moment so rescue feels dramatic without stalling!
      const rawT = br.catchT;
      const u = rawT < 0.22
        ? (rawT / 0.22) * 0.28
        : rawT < 0.50
          ? 0.28 + ((rawT - 0.22) / 0.28) * 0.06
          : Math.min(1, 0.34 + ((rawT - 0.50) / 0.58) * 0.66);
      const ease = u * u * (3 - 2 * u);
      const prevHX = br.heroX;
      player.x = (br.catchFromX ?? 3528) + (3576 - (br.catchFromX ?? 3528)) * ease;
      const dip = u < 0.25 ? Math.sin((u / 0.25) * Math.PI) * 14 : 0;
      const arc = u >= 0.2 ? -Math.sin(((u - 0.2) / 0.8) * Math.PI) * 26 : 0;
      player.y = (br.catchFromY ?? BRIDGE_RUN.groundY) + dip + arc;
      player.vx = 0;
      player.vy = 0;
      player.onGround = u >= 1;
      br.heroX = (br.catchHeroFromX ?? 3560) + (3612 - (br.catchHeroFromX ?? 3560)) * ease;
      br.heroY = BRIDGE_RUN.groundY - Math.sin(u * Math.PI) * 12;
      br.heroVx = dt > 0 ? Math.abs(br.heroX - prevHX) / dt : 0;
      br.heroMoving = br.heroVx > 8;
      if (br.heroMoving) br.heroWalkPhase = (br.heroWalkPhase || 0) + dt * Math.max(2.6, Math.min(9.5, br.heroVx * 0.09));
      br.heroDir = 1;
      if (br.heroVx > 80 && Math.random() < 0.65) {
        br.heroTrail.push({ x: br.heroX, y: br.heroY, frame: u < 0.45 ? 8 : 9, dir: 1, life: 0, maxLife: 0.22 });
      }
      if (u >= 0.32 && u < 0.38 && Math.random() < 0.6) {
        addHeart(br.hearts, (player.x + br.heroX) * 0.5, player.y - 26);
      }
      if (u >= 1) {
        br.catching = false;
        br.heroY = BRIDGE_RUN.groundY;
        if (!br.landBurstDone) {
          br.landBurstDone = true;
          addParticles(br.bursts, player.x, BRIDGE_RUN.groundY, 12, "#fff4e2", "dust");
          addRing(br.rings, player.x, BRIDGE_RUN.groundY - 4, 30, "#fad672");
        }
        br.heroLine = "Don't look down, keep running, almost across!";
        br.heroLineTimer = 2.2;
      }
    } else {
      const prevHX = br.heroX;
      const rawTargetHeroX = Math.min(BRIDGE_RUN.x1 - 2, Math.max(BRIDGE_RUN.x0 + 6, player.x + 36));
      // Target only intact bridge planks or solid cliff ends inside stepCoopMoments (never fight drawCoopMoments!).
      const targetHeroX = isBridgeSafeAt(br, rawTargetHeroX) ? rawTargetHeroX : nearestSafeBridgeX(br, rawTargetHeroX);
      const dxBr = targetHeroX - br.heroX;
      if (Math.abs(dxBr) > 1.5) {
        const nextHX = br.heroX + Math.sign(dxBr) * Math.min(Math.abs(dxBr), 152 * dt);
        br.heroX = isBridgeSafeAt(br, nextHX) ? nextHX : br.heroX;
      }
      br.heroY = BRIDGE_RUN.groundY;
      const movedPx = Math.abs(br.heroX - prevHX);
      br.heroVx = dt > 0 ? movedPx / dt : 0;
      br.heroMoving = br.heroVx > 10;
      if (br.heroMoving) br.heroWalkPhase = (br.heroWalkPhase || 0) + dt * Math.max(2.6, Math.min(9.5, br.heroVx * 0.09));
      br.heroDir = br.heroMoving ? (br.heroX >= prevHX ? 1 : -1) : (player.x < br.heroX ? -1 : 1);
      if (br.heroVx > 110 && movedPx > 1.2 && Math.random() < 0.28) {
        br.heroTrail.push({ x: br.heroX, y: br.heroY, frame: 0, dir: br.heroDir, life: 0, maxLife: 0.16 });
      }
      for (let pi = 0; pi < br.planks.length; pi++) {
        const pl = br.planks[pi];
        // Pre-glow weak planks (3, 6, 9) warm amber 42px ahead so observing the bridge pays off!
        pl.warnGlow = !pl.fallen && (pi % 3 === 2) && player.x >= pl.x - 42 && player.x <= pl.x + pl.w;
        if (!pl.fallen && player.x > pl.x + pl.w * 0.45) {
          pl.crackT += dt;
          if (pl.crackT >= 0.32) {
            pl.fallen = true;
            addParticles(br.bursts, pl.x + pl.w * 0.5, BRIDGE_RUN.groundY, 8, "#c89442", "splinter");
            addParticles(br.bursts, pl.x + pl.w * 0.5, BRIDGE_RUN.groundY + 2, 5, "#f7ecd8", "dust");
            audio?.playBridgeCrack?.();
            helpers?.addShake?.(0.14, 2.0);
          }
        }
        if (pl.fallen) {
          pl.dropY = Math.min(130, pl.dropY + 205 * dt);
          pl.rot += pl.rotVel * dt;
        }
      }
      if (!br.catchTriggered && player.x >= 3520 && player.x <= 3552) {
        br.catchTriggered = true;
        br.catching = true;
        br.ropeSnapped = true;
        br.catchT = 0;
        br.catchFromX = player.x;
        br.catchFromY = player.y;
        br.catchHeroFromX = br.heroX;
        br.heroLine = "Got you, hold on. Not dropping you.";
        br.heroLineTimer = 2.8;
        addParticles(br.bursts, player.x, player.y - 16, 18, "#f8bcc8", "spark");
        addRing(br.rings, player.x + 8, BRIDGE_RUN.groundY - 18, 36, "#fad672");
        addHeart(br.hearts, player.x + 4, BRIDGE_RUN.groundY - 32, "#e85c6e");
        addHeart(br.hearts, player.x + 14, BRIDGE_RUN.groundY - 26, "#fad672");
        audio?.playCatchSnap?.();
        helpers?.onHitstop?.(0.068);
        helpers?.onZoom?.(0.08, 0.78, player.x + 12, BRIDGE_RUN.groundY - 18);
        helpers?.addShake?.(0.24, 3.0);
        helpers?.buzz?.([24, 20, 32]);
      }
      if (player.x >= BRIDGE_RUN.x1 - 12) {
        br.active = false;
        br.done = true;
        br.scarred = true;
        br.exitTimer = 0;
        br.heroMoving = false;
        // Keep R.'s exact current X so he jogs smoothly onto orchard grass without a 1-frame snap!
        br.heroY = BRIDGE_RUN.groundY;
        br.heroDir = player.x < br.heroX ? -1 : 1;
        br.heroLine = "Okay, breathing again. Orchard's right ahead.";
        br.heroLineTimer = 2.8;
        // Animated relief breath + cinnamon leaf swirl right on landing (replaces frozen BR-02b cutscene!).
        br.breathReliefT = 2.4;
        addParticles(br.bursts, player.x, BRIDGE_RUN.groundY - 18, 20, "#fad672", "spark");
        addParticles(br.bursts, br.heroX, BRIDGE_RUN.groundY - 24, 10, "#f26b4a", "petal");
        addRing(br.rings, player.x, BRIDGE_RUN.groundY - 14, 42, "#fad672");
        audio?.playVictorySwell?.();
        audio?.playMugClink?.();
        helpers?.onZoom?.(0.072, 0.72, player.x, BRIDGE_RUN.groundY - 24);
        helpers?.triggerMagicCleanse?.(player.x, player.y, "CANYON CROSSED!", true);
        helpers?.onMomentWin?.("bridge");
      }
    }
  } else if (br.done && !br.exited) {
    // Keep R. standing safely on solid grass east of the chasm (never hanging off the snapped beam edge!).
    br.exitTimer = (br.exitTimer || 0) + dt;
    br.breathReliefT = Math.max(0, (br.breathReliefT || 0) - dt);
    const safeEastX = Math.max(BRIDGE_RUN.x1 + 32, Math.min(3740, br.heroX));
    if (br.heroX < safeEastX) {
      br.heroX = Math.min(safeEastX, br.heroX + 84 * dt);
      br.heroDir = 1;
      br.heroMoving = true;
    } else {
      br.heroMoving = false;
      br.heroDir = player.x < br.heroX ? -1 : 1;
    }
    br.heroY = BRIDGE_RUN.groundY;
    // Hand straight over to the persistent valley companion once Poppy moves onward (no blind walk-off!).
    if (player.x > BRIDGE_RUN.x1 + 90) {
      br.exited = true;
    } else if (br.exitTimer > 4.2 && br.heroLineTimer <= 0) {
      br.heroLine = "Still catching my breath too... walk east whenever you're ready.";
      br.heroLineTimer = 3.2;
    }
  } else if (br.done && Math.abs(player.x - 3534) > 260) {
    // Keep the canyon bridge visibly scarred, sagged & rope-lashed after collapse so the world remembers!
    br.scarred = true;
    if (br.planks.some((pl) => pl.fallen)) {
      br.planks = makeBridgePlanks().map((pl, idx) => ({
        ...pl,
        dropY: (idx === 3 || idx === 6 || idx === 9) ? 4 : (idx === 4 || idx === 7 ? 2 : 0),
        rot: (idx === 3 ? -0.14 : idx === 6 ? 0.12 : idx === 9 ? -0.1 : 0),
        repaired: true,
      }));
    }
  }

  // === 2. TACTILE TEA-TRAY DELIVERY RELAY (Balance Gauge + Wind Gusts + Chai Puddles + R. Cup Pass + Tea Table!) ===
  const tea = cm.tea;
  if (tea.heroLineTimer > 0) tea.heroLineTimer = Math.max(0, tea.heroLineTimer - dt);
  tea.puddleCooldown = Math.max(0, (tea.puddleCooldown || 0) - dt);
  tea.heroTripT = Math.max(0, (tea.heroTripT || 0) - dt);
  stepEffects(tea, dt, 150);
  for (let i = tea.droplets.length - 1; i >= 0; i--) {
    const dr = tea.droplets[i];
    dr.life += dt; dr.x += dr.vx * dt; dr.y += dr.vy * dt; dr.vy += 170 * dt;
    if (dr.life >= 0.55) tea.droplets.splice(i, 1);
  }
  if (tea.active) {
    if (player.x < TEA_RUN.x0 - 96) {
      tea.active = false;
      tea.stage = 1;
      tea.checkpointDone = false;
      tea.popCup = null;
      tea.heroX = TEA_RUN.waitHeroX;
      tea.heroLine = "";
      tea.heroLineTimer = 0;
      tea.cupsLeft = 3;
      tea.cupsCaught = 0;
      tea.tilt = 0;
      tea.tiltVel = 0;
      tea.gustDir = 0;
      tea.passDone = false;
    } else {
      const prevHX = tea.heroX;
      const targetHeroX = Math.min(TEA_RUN.x1 + 20, player.x + 48);
      tea.heroDir = targetHeroX >= tea.heroX ? 1 : -1;
      tea.heroX += (targetHeroX - tea.heroX) * Math.min(1, dt * 6.0);
      tea.heroVx = dt > 0 ? Math.abs(tea.heroX - prevHX) / dt : 0;
      if (tea.heroVx > 8) {
        tea.heroWalkPhase = (tea.heroWalkPhase || 0) + dt * Math.max(2.6, Math.min(9.5, tea.heroVx * 0.09));
      }
      if (tea.heroVx > 80 && Math.random() < 0.28) {
        tea.heroTrail.push({ x: tea.heroX, y: TEA_RUN.groundY, frame: Math.floor(performance.now() * 0.011) % 2, dir: tea.heroDir, life: 0, maxLife: 0.16 });
      }

      // Stage 1 -> 2 Midway Checkpoint & Interactive Hot-Chai Thermos Pour at TEA_RUN.midX!
      if (!tea.checkpointDone && player.x >= TEA_RUN.midX) {
        tea.checkpointDone = true;
        tea.stage = 2;
        tea.pouring = true;
        tea.pourGauge = 0.08;
        tea.pourDir = 1;
        tea.pourTimer = 0;
        player.vx = 0;
        player.x = TEA_RUN.midX;
        tea.tilt *= 0.4;
        tea.tiltVel = 0;
        audio?.playBell?.(2);
        tea.heroLine = "Hold up, refill the thermos when the rim glows gold.";
        tea.heroLineTimer = 2.6;
      }

      if (tea.pouring) {
        player.vx = 0;
        player.x = TEA_RUN.midX;
        tea.heroX += (TEA_RUN.midX + 26 - tea.heroX) * Math.min(1, dt * 10);
        tea.heroDir = -1;
        tea.heroVx = 0;
        tea.pourTimer = (tea.pourTimer || 0) + dt;
        tea.pourGauge += (tea.pourDir || 1) * dt * 1.68;
        if (tea.pourGauge >= 1.0) {
          tea.pourGauge = 1.0;
          tea.pourDir = -1;
        } else if (tea.pourGauge <= 0.06) {
          tea.pourGauge = 0.06;
          tea.pourDir = 1;
        }
        if (tea.pourTimer >= 2.6) {
          // Anti-softlock overflow if unpressed for 2.6s
          tea.pouring = false;
          tea.tilt = 0.48;
          audio?.playSplash?.();
          tea.popups.push({ x: TEA_RUN.midX, y: TEA_RUN.groundY - 42, text: "Okay, too full.", color: "#f26b4a", life: 0 });
        }
        return;
      }

      // Real interactive breeze gusts pushing the tray needle left/right (stronger in Stage 2!).
      tea.gustTimer = (tea.gustTimer ?? 1.8) - dt;
      if (tea.gustTimer <= 0) {
        if (tea.gustDir === 0) {
          tea.gustDir = Math.random() > 0.5 ? 1 : -1;
          tea.gustTimer = tea.stage >= 2 ? 2.2 : 1.9;
          audio?.playWind?.();
          tea.heroLine = tea.gustDir > 0 ? "Gust from the east, lean into it!" : "Headwind, steady the tray!";
          tea.heroLineTimer = 1.8;
        } else {
          tea.gustDir = 0;
          tea.gustTimer = tea.stage >= 2 ? 1.8 : 2.3;
        }
      }

      // Real player-driven tray balance inertia: responsive & tactile so counter-steering [A/D] matters!
      const moveTorque = Math.max(-1, Math.min(1, player.vx / 112)) * 1.05;
      const gustTorque = tea.gustDir * (tea.stage >= 2 ? 0.94 : 0.72);
      const restoring = -tea.tilt * 1.82;
      tea.tiltVel = (tea.tiltVel || 0) * Math.exp(-dt * 3.5) + (moveTorque + gustTorque + restoring) * dt * 1.56;
      tea.tilt = Math.max(-1.05, Math.min(1.05, tea.tilt + tea.tiltVel * dt));
      tea.heroTilt = Math.sin(performance.now() * 0.008) * 0.28 + (tea.heroTripT > 0 ? 0.45 : 0);

      // Floating Golden Chai Macaron jump bonuses right over each steaming puddle!
      if (!tea.macaronGot) tea.macaronGot = [];
      for (const mc of TEA_MACARONS) {
        if (tea.macaronGot.includes(mc.id)) continue;
        if (Math.hypot(player.x - mc.x, (player.y - 16) - mc.y) < 22) {
          tea.macaronGot.push(mc.id);
          tea.macaronCombo = (tea.macaronCombo || 0) + 1;
          tea.tilt *= 0.5;
          tea.tiltVel = 0;
          addParticles(tea.bursts, mc.x, mc.y, 12, "#fad672", "confetti");
          addRing(tea.rings, mc.x, mc.y, 24, "#fad672");
          tea.popups.push({
            x: mc.x,
            y: mc.y - 16,
            text: tea.macaronCombo > 1 ? `CHAI x${tea.macaronCombo}!` : "BONUS!",
            color: "#fad672",
            life: 0,
          });
          audio?.playNoteRing?.(Math.min(6, 2 + tea.macaronCombo));
          helpers?.onZoom?.(0.032, 0.25, mc.x, mc.y);
        }
      }

      // Pompous White Festival Goose patrolling Stage 2 (10716..10772):
      // Figure-it-out trick: walk calmly (|vx| <= 74) and he bows politely; sprint and he HONKS!
      tea.gooseCd = Math.max(0, (tea.gooseCd || 0) - dt);
      tea.starFlashT = Math.max(0, (tea.starFlashT || 0) - dt);
      const distGoose = Math.abs(player.x - (tea.gooseX ?? 10744));
      if (distGoose < 38) {
        tea.gooseDir = player.x < tea.gooseX ? -1 : 1;
        if (Math.abs(player.vx) > 76 && player.onGround) {
          tea.gooseState = "honk";
          if (tea.gooseCd <= 0 && distGoose < 24) {
            tea.gooseCd = 1.25;
            tea.tiltVel += (player.vx >= 0 ? -1 : 1) * 2.1;
            tea.tilt = Math.max(-1.0, Math.min(1.0, tea.tilt + (player.vx >= 0 ? -0.32 : 0.32)));
            audio?.playBirdFlush?.();
            tea.popups.push({ x: tea.gooseX, y: TEA_RUN.groundY - 34, text: "Easy - walk slow.", color: "#f26b4a", life: 0 });
            tea.heroLine = "Walk slowly past the goose so it doesn't chase.";
            tea.heroLineTimer = 2.6;
          }
        } else {
          if (tea.gooseState !== "bow") {
            tea.gooseState = "bow";
            tea.popups.push({ x: tea.gooseX, y: TEA_RUN.groundY - 30, text: "It bought it.", color: "#fad672", life: 0 });
          }
        }
      } else {
        tea.gooseState = "waddle";
        tea.gooseX = (tea.gooseX ?? 10744) + (tea.gooseDir || -1) * 22 * dt;
        if (tea.gooseX < 10716) { tea.gooseX = 10716; tea.gooseDir = 1; }
        if (tea.gooseX > 10772) { tea.gooseX = 10772; tea.gooseDir = -1; }
      }

      // Hot steaming chai puddles: jump over them with [Space] or splash & jolt tray tilt!
      if (tea.puddleCooldown <= 0 && player.onGround) {
        const hitPd = TEA_PUDDLES.find((pd) => player.x >= pd.x + 2 && player.x <= pd.x + pd.w - 2);
        if (hitPd) {
          tea.puddleCooldown = 0.85;
          tea.tiltVel += (player.vx >= 0 ? 1 : -1) * 2.2;
          tea.tilt = Math.max(-1.02, Math.min(1.02, tea.tilt + (player.vx >= 0 ? 0.36 : -0.36)));
          audio?.playSplash?.();
          helpers?.addShake?.(0.14, 1.8);
          for (let di = 0; di < 8; di++) {
            tea.droplets.push({ x: player.x, y: TEA_RUN.groundY - 4, vx: (Math.random() - 0.5) * 62, vy: -42 - Math.random() * 34, life: 0 });
          }
          tea.popups.push({ x: player.x, y: player.y - 34, text: "", color: "#c9ebf2", life: 0 });
        }
      }

      if (Math.random() < (Math.abs(tea.tilt) > 0.5 ? 0.36 : 0.14)) {
        tea.droplets.push({ x: tea.heroX + tea.heroDir * 14, y: TEA_RUN.groundY - 18, vx: -tea.heroDir * (14 + Math.random() * 18), vy: -18 - Math.random() * 18, life: 0 });
      }

      // Guaranteed joyful R. Mid-Run Cooperative Cup Pass in Scene 2 right at x = 10848!
      if (!tea.passDone && !tea.popCup && player.x >= 10848) {
        tea.passDone = true;
        tea.heroTripT = 0.7;
        tea.heroLine = "Whoa, tripped. Catch mine!";
        tea.heroLineTimer = 2.6;
        tea.popCup = {
          kind: "pass",
          startX: tea.heroX + 12,
          startY: TEA_RUN.groundY - 22,
          x: tea.heroX + 12,
          y: TEA_RUN.groundY - 22,
          xOff: 0,
          yOff: -34,
          vy: 0,
          rot: 0,
          life: 0,
          maxLife: 1.55,
          trail: [],
        };
        audio?.playNoteRing?.(4);
        helpers?.onZoom?.(0.055, 0.55, (tea.heroX + player.x) * 0.5, TEA_RUN.groundY - 28);
      }

      // Tipping past red edge pops a porcelain saucer spinning upward!
      if (!tea.popCup && Math.abs(tea.tilt) >= 0.96 && tea.cupsLeft > 1) {
        tea.tilt *= 0.45;
        tea.tiltVel = 0;
        tea.popCup = {
          kind: "spill",
          xOff: (tea.tilt >= 0 ? 1 : -1) * 12,
          yOff: -30,
          vy: -108,
          rot: 0,
          life: 0,
          maxLife: 1.32,
          trail: [],
        };
        audio?.playNoteRing?.(2);
      }

      if (tea.popCup) {
        const pc = tea.popCup;
        pc.life += dt;
        pc.rot += dt * 11;
        if (pc.kind === "pass") {
          const u = Math.min(1, pc.life / pc.maxLife);
          const tx = player.x + (player.facing >= 0 ? 12 : -12);
          const ty = player.y - 16;
          pc.x = pc.startX + (tx - pc.startX) * u;
          pc.y = pc.startY + (ty - pc.startY) * u - Math.sin(u * Math.PI) * 56;
          pc.trail.push({ x: pc.x, y: pc.y });
          if (pc.trail.length > 10) pc.trail.shift();
          if (u >= 1) {
            addParticles(tea.bursts, pc.x, pc.y, 10, "#c9ebf2", "spark");
            tea.popCup = null;
            tea.heroLine = "Dropped one, keep going to the table.";
            tea.heroLineTimer = 2.0;
          }
        } else {
          pc.vy += 155 * dt;
          pc.yOff += pc.vy * dt;
          pc.trail.push({ x: player.x + pc.xOff, y: player.y + pc.yOff });
          if (pc.trail.length > 8) pc.trail.shift();
          if (pc.yOff >= -6 || pc.life >= pc.maxLife) {
            addParticles(tea.bursts, player.x + pc.xOff, player.y - 6, 10, "#c9ebf2", "spark");
            tea.cupsLeft = Math.max(1, tea.cupsLeft - 1);
            tea.popCup = null;
            tea.heroLine = "Spilled one, still got the rest.";
            tea.heroLineTimer = 2.0;
          }
        }
      }

      if (player.x >= TEA_RUN.x1 - 6) {
        tea.active = false;
        tea.done = true;
        tea.exitTimer = 0;
        tea.popCup = null;
        tea.gustDir = 0;
        tea.tilt = 0;
        tea.heroDir = -1;
        tea.heroLine = `Made it with ${tea.cupsLeft}/3 cups intact.`;
        tea.heroLineTimer = 3.0;
        addParticles(tea.bursts, TEA_RUN.x1, TEA_RUN.groundY - 26, 28, "#fad672", "confetti");
        addHeart(tea.hearts, TEA_RUN.x1 - 8, TEA_RUN.groundY - 34, "#f8bcc8");
        addHeart(tea.hearts, TEA_RUN.x1 + 8, TEA_RUN.groundY - 30, "#fad672");
        addRing(tea.rings, TEA_RUN.x1, TEA_RUN.groundY - 18, 46, "#fad672");
        audio?.playVictorySwell?.();
        audio?.playMugClink?.();
        helpers?.onZoom?.(0.08, 0.78, TEA_RUN.x1, TEA_RUN.groundY - 24);
        helpers?.triggerMagicCleanse?.(player.x, player.y, "TEA SERVED!", true);
        helpers?.onMomentWin?.("tea");
      }
    }
  } else if (tea.done && !tea.exited) {
    // R. lingers warmly beside the Tea Table until Poppy walks east (no sudden stopwatch run-off!).
    tea.exitTimer = (tea.exitTimer || 0) + dt;
    const poppyMovingOn = player.x > TEA_RUN.x1 + 110;
    if (poppyMovingOn) {
      tea.heroDir = 1;
      tea.heroX += 84 * dt;
      const offRight = camX !== null ? (tea.heroX - camX > virtualW + 48) : (tea.heroX > player.x + 420);
      if (offRight || tea.exitTimer >= 22.0) tea.exited = true;
    } else {
      tea.heroDir = player.x < tea.heroX ? -1 : 1;
      if (tea.exitTimer > 3.2 && tea.heroLineTimer <= 0) {
        tea.heroLine = "Still hanging out here. Walk over when you're ready.";
        tea.heroLineTimer = 3.2;
      }
    }
  } else if (!tea.active && !tea.done && Math.abs(player.x - tea.heroX) < 120) {
    const desired = keepHeroClearOfPoppy(TEA_RUN.waitHeroX, player.x, 34, 10396, 10540);
    tea.heroX += (desired - tea.heroX) * Math.min(1, dt * 8.0);
    tea.heroDir = player.x >= tea.heroX ? 1 : -1;
  }

  // === 3. RHYTHM LANTERN TOSS ===
  const lt = cm.lantern;
  if (lt.heroLineTimer > 0) lt.heroLineTimer = Math.max(0, lt.heroLineTimer - dt);
  if (lt.poppyLineTimer > 0) lt.poppyLineTimer = Math.max(0, lt.poppyLineTimer - dt);
  if (lt.tossAnimT > 0) lt.tossAnimT = Math.max(0, lt.tossAnimT - dt);
  stepEffects(lt, dt, 40);
  for (let i = lt.floatingLanterns.length - 1; i >= 0; i--) {
    const fl = lt.floatingLanterns[i];
    fl.ph += dt * 2.4;
    if (!fl.settled) {
      fl.x += fl.vx * dt;
      fl.y -= fl.vy * dt;
      fl.trail.push({ x: fl.x, y: fl.y });
      if (fl.trail.length > 9) fl.trail.shift();
      if (fl.y <= fl.targetY) {
        fl.y = fl.targetY;
        fl.settled = true;
      }
    } else {
      // Gently drift across the Starlight Lake sky forever reflecting on the water!
      fl.x += 5.5 * dt;
      if (fl.x > 14680) fl.x = 14248;
      if (fl.trail.length) fl.trail.shift();
    }
  }
  if (lt.active) {
    player.vx = 0;
    player.facing = -1;
    lt.heroX += ((LANTERN_TOSS.spotX - 24) - lt.heroX) * Math.min(1, dt * 6.0);
    player.x += ((lt.poppyTargetX ?? LANTERN_TOSS.spotX + 20) - player.x) * Math.min(1, dt * 6.0);
    lt.seqT = (lt.seqT || 0) + dt;
    // Gentle 4-beat buildup: invite -> Poppy reacts & warms the paper -> make a wish -> count & release!
    if (lt.stage === 0 && lt.seqT >= 3.2 && lt.seqT < 5.8 && !lt.poppyReplied) {
      lt.poppyReplied = true;
      lt.poppyLine = "Hold the bottom steady, don't let our wish catch fire yet.";
      lt.poppyLineTimer = 2.5;
      audio?.playNoteRing?.(2);
    } else if (lt.stage === 0 && lt.seqT >= 5.8) {
      lt.stage = 1;
      lt.poppyLine = "";
      lt.heroLine = "Make a wish. No, I'm not letting you read mine early.";
      lt.heroLineTimer = 3.0;
      audio?.playNoteRing?.(3);
      addRing(lt.rings, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 28, 28, "#f8bcc8", 0.55);
      addParticles(lt.bursts, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 28, 12, "#f8bcc8", "spark");
    } else if (lt.stage === 1) {
      if (!lt.wishStamped && lt.seqT >= 7.4) {
        lt.wishStamped = true;
        audio?.playNoteRing?.(5);
        addHeart(lt.hearts, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 36, "#e85c6e");
        addParticles(lt.bursts, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 30, 14, "#fad672", "spark");
      }
      if (lt.seqT >= 9.2) {
        lt.stage = 2;
        lt.heroLine = "One, two... let the sky keep it for us.";
        lt.heroLineTimer = 3.0;
      }
    } else if (lt.stage === 2 && !lt.released && lt.seqT >= 12.6) {
      // Gentle auto-release if she simply watches the cutscene unfold!
      triggerLanternReleaseTogether(lt, player, audio, helpers);
    } else if (lt.stage === 3) {
      lt.sisterCd -= dt;
      if (lt.sisterCount < 4 && lt.sisterCd <= 0) {
        lt.sisterCount += 1;
        lt.sisterCd = 0.45;
        lt.launched = 1 + lt.sisterCount;
        const sx = (lt.heroX + player.x) * 0.5 + lt.sisterCount * 10;
        const sy = LANTERN_TOSS.groundY - 38;
        lt.floatingLanterns.push({
          x: sx,
          y: sy,
          targetY: 36 + (lt.sisterCount % 3) * 18,
          vx: 28 + lt.sisterCount * 7,
          vy: 34 + (lt.sisterCount % 2) * 8,
          ph: lt.sisterCount * 1.5,
          gold: lt.sisterCount % 2 === 1,
          settled: false,
          trail: [],
        });
        audio?.playNoteRing?.(Math.min(7, lt.sisterCount + 2));
        addParticles(lt.bursts, sx, sy, 8, "#fad672", "spark");
      }
      if (lt.sisterCount >= 4 && lt.sisterCd <= -1.2) {
        lt.active = false;
        lt.done = true;
        if (cm.handHold) {
          cm.handHold.active = true;
          cm.handHold.zone = "shore";
          cm.handHold.heroX = lt.heroX;
          cm.handHold.heroY = LANTERN_TOSS.groundY;
          cm.handHold.heroInitialized = true;
          cm.handHold.line = "One last walk toward the Shrine. No hiding anymore.";
          cm.handHold.lineTimer = 3.8;
        }
        helpers?.triggerMagicCleanse?.(player.x, player.y, "LANTERNS SENT!", true);
        helpers?.showWhisper?.("Five lanterns out over Mirror Lake.", 4.4);
        helpers?.onMomentWin?.("lantern");
      }
    }
  } else if (!lt.done && Math.abs(player.x - LANTERN_TOSS.spotX) < 130) {
    const liveLtX = helpers?.getLiveHeroX?.(LANTERN_TOSS.spotX);
    if (liveLtX !== null && liveLtX !== undefined) {
      lt.heroX = liveLtX;
    } else {
      const desired = keepHeroClearOfPoppy(LANTERN_TOSS.spotX - 38, player.x, 36, 14056, 14210);
      lt.heroX += (desired - lt.heroX) * Math.min(1, dt * 8.0);
    }
  }
}

function drawOutlinedLantern(ctx, x, y, time, ph, isGold, scale = 1) {
  const sway = Math.round(Math.sin(time * 4.2 + ph) * 2);
  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1) ctx.scale(scale, scale);
  // Warm glow halo
  const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, isGold ? 18 : 13);
  gr.addColorStop(0, isGold ? "rgba(250, 214, 114, 0.52)" : "rgba(248, 188, 200, 0.40)");
  gr.addColorStop(1, "rgba(250, 214, 114, 0)");
  ctx.fillStyle = gr;
  ctx.fillRect(-18, -18, 36, 36);
  // Outlined curved body
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-6, -6, 12, 12);
  ctx.fillRect(-5, -8, 10, 16);
  ctx.fillStyle = isGold ? "#c89442" : "#c7688a";
  ctx.fillRect(-5, -5, 10, 10);
  ctx.fillStyle = isGold ? "#fad672" : "#f8bcc8";
  ctx.fillRect(-4, -5, 8, 9);
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(-2, -3, 4, 5);
  // Horizontal bamboo ribs
  ctx.fillStyle = "rgba(27, 18, 36, 0.28)";
  ctx.fillRect(-5, -2, 10, 1);
  ctx.fillRect(-5, 2, 10, 1);
  // Wood collars
  ctx.fillStyle = "#6e4622";
  ctx.fillRect(-4, -7, 8, 2);
  ctx.fillRect(-4, 5, 8, 2);
  // Swaying silk tassel tail
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(sway - 1, 7, 2, 4);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(sway - 1, 10, 2, 2);
  ctx.restore();
}

function drawBrassTrayAndCups(ctx, cx, cy, tilt, cupCount, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  // Crisp outlined brass serving tray sized cleanly for waist/hand level (never covers faces!).
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-12, -1, 24, 5);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(-11, 0, 22, 3);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-10, 0, 20, 1);
  for (let c = 0; c < cupCount; c++) {
    const ux = -9 + c * 7;
    // Small porcelain teacup w/ handle & gold rim
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ux - 1, -6, 6, 6);
    ctx.fillRect(ux + 4, -4, 2, 2);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(ux, -5, 4, 4);
    ctx.fillStyle = "#c89442";
    ctx.fillRect(ux, -5, 4, 1);
    // Gentle curling steam puff
    const sp = (time * 2.2 + c * 0.4) % 1;
    const stX = Math.round(ux + 1 + Math.sin(time * 6 + c * 2) * 1.2);
    ctx.globalAlpha = Math.max(0, (1 - sp) * 0.72);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(stX, Math.round(-8 - sp * 7), 2, 2);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawSharedEffects(ctx, obj, camX, drawPixelText) {
  if (obj.rings) {
    for (const r of obj.rings) {
      const u = Math.min(1, r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = u < 0.4 ? 2 : 1;
      ctx.beginPath();
      ctx.arc(Math.round(r.x - camX), Math.round(r.y), r.maxR * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (obj.bursts) {
    for (const p of obj.bursts) {
      const px = Math.round(p.x - camX);
      const py = Math.round(p.y);
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.kind === "splinter") {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(-3, -1, 6, 3);
        ctx.fillStyle = p.color; ctx.fillRect(-2, 0, 4, 1);
        ctx.restore();
      } else if (p.kind === "dust") {
        ctx.fillRect(px - 2, py - 2, 5, 4);
      } else if (p.kind === "confetti") {
        ctx.fillRect(px - 1, py - 1, 3, 2);
      } else {
        ctx.fillRect(px, py - 1, 1, 3);
        ctx.fillRect(px - 1, py, 3, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  if (obj.hearts) {
    for (const h of obj.hearts) {
      const hx = Math.round(h.x - camX + Math.sin(h.ph + h.life * 5) * 3);
      const hy = Math.round(h.y);
      ctx.globalAlpha = Math.max(0, 1 - h.life / h.maxLife);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(hx - 3, hy - 1, 7, 5);
      ctx.fillStyle = h.color;
      ctx.fillRect(hx - 2, hy, 2, 2);
      ctx.fillRect(hx + 1, hy, 2, 2);
      ctx.fillRect(hx - 1, hy + 1, 3, 2);
      ctx.fillRect(hx, hy + 3, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  if (obj.popups && drawPixelText) {
    for (const pp of obj.popups) {
      drawPixelText(ctx, Math.round(pp.x - camX - pp.text.length * 2), Math.round(pp.y), pp.text, pp.color, "#1b1224");
    }
  }
}

function drawRBandaidIfEarned(ctx, hasRBandaid, frameIdx = 0) {
  if (!hasRBandaid) return;
  const xOff = frameIdx === 12 ? 4 : (frameIdx === 11 || frameIdx === 13) ? 6 : 5;
  const yOff = frameIdx === 12 ? -10 : -15;
  ctx.fillStyle = "#f2c6a0";
  ctx.fillRect(xOff, yOff, 4, 2);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(xOff + 1, yOff + 1, 1, 1);
}

export function drawCoopMoments(ctx, cm, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText, hideHero = false, hasRBandaid = false, hideLanternWaitHero = false) {
  if (!cm) return;
  const actSheet = imgs.companionAction || imgs.companion;
  const useAct = Boolean(imgs.companionAction);

  // 0) Synced Hand-Holding Stroll (clean calm idle/walk frames, waving call-back when she steps beyond edge!).
  const hh = cm.handHold;
  if (hh && hh.heroInitialized && !hideHero && !cm.lantern.active) {
    const sz = HANDHOLD_ZONES.shore;
    const pz = HANDHOLD_ZONES.pier;
    const inShore = cm.lantern.done && player.x >= sz.minX && player.x <= sz.maxX && Math.abs(player.y - sz.y) < 32;
    const inPier = player.x >= pz.minX && player.x <= pz.maxX && Math.abs(player.y - pz.y) < 32;
    const showAtEdge = (hh.zone === "shore" && cm.lantern.done && player.x >= sz.minX - 190 && player.x < 14680)
      || (hh.zone === "pier" && player.x >= pz.minX - 240 && player.x < pz.maxX + 1000);
    if (hh.active || inShore || inPier || showAtEdge) {
      const hx = Math.round(hh.heroX - camX);
      const hy = Math.round(hh.heroY);
      const px = Math.round(player.x - camX);
      const py = Math.round(player.y);
      if (hh.active && Math.abs(px - hx) <= 26) {
        const mx = Math.round((hx + px) * 0.5);
        const my = Math.round(Math.min(hy, py) - 16 + Math.sin(time * (hh.heroMoving ? 8 : 2.6)) * 1.1);
        const glow = ctx.createRadialGradient(mx, my, 2, mx, my, 12);
        glow.addColorStop(0, "rgba(250, 214, 114, 0.48)");
        glow.addColorStop(0.55, "rgba(248, 188, 200, 0.24)");
        glow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(mx - 14, my - 14, 28, 28);
        // Short curved downward wrist tuck ONLY when standing close (NEVER a stretched straight bar!).
        const hxHand = hx + (px >= hx ? 5 : -5);
        const pxHand = px + (hx >= px ? 4 : -4);
        ctx.strokeStyle = "#1b1224";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(hxHand, hy - 18); ctx.quadraticCurveTo(mx, my + 2, pxHand, py - 18); ctx.stroke();
        ctx.strokeStyle = "#f2c6a0";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hxHand, hy - 18); ctx.quadraticCurveTo(mx, my + 2, pxHand, py - 18); ctx.stroke();
        ctx.fillStyle = "#fad672"; ctx.fillRect(mx - 1, my + 1, 2, 2);
      }
      // Use calm companion_sheet.png frames (0=idle, 1/2=gentle walk, 3=wave call-back) - NEVER sprint frame 0!
      if (imgs.companion) {
        const fi = hh.heroMoving
          ? (Math.floor(time * 7) % 2 === 0 ? 1 : 2)
          : hh.callingBack
            ? 3
            : 0;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(hh.active ? hh.heroDir : (player.x >= hh.heroX ? 1 : -1), 1);
        ctx.drawImage(imgs.companion, fi * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, 0);
        ctx.restore();
      }
      if (!hh.active && Math.abs(player.x - hh.heroX) < 68) {
        drawWorldPrompt(hh.heroX, hh.heroY - 52, "E HOLD HANDS", 4);
      }
      if (hh.active && Math.abs(player.x - hh.heroX) < 52 && drawPixelText) {
        const lbl = "[E] LET GO";
        const lw = lbl.length * 4 + 8;
        const lx = Math.round(((hx + px) * 0.5) - lw * 0.5);
        const ly = Math.round(Math.max(hy, py) + 6);
        ctx.fillStyle = "rgba(27, 18, 36, 0.85)";
        ctx.fillRect(lx, ly, lw, 9);
        drawPixelText(ctx, lx + 4, ly + 2, lbl, "#f8bcc8", "#1b1224");
      }
      if (activeBubbles && hh.line && hh.lineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: hh.line, screenX: hx, headY: hh.heroY - 62, dist: 0, priority: -2 });
      }
      drawSharedEffects(ctx, hh, camX, drawPixelText);
    }
  }

  // 1) Breaking Bridge Run over REAL DEEP VALLEY CHASM (3420..3648) w/ mist, towers, ropes & spinning planks!
  const br = cm.bridge;
  const brLeft = Math.round(BRIDGE_RUN.x0 - camX);
  const brRight = Math.round(BRIDGE_RUN.x1 - camX);
  if (brLeft < virtualW + 240 && brRight > -240) {
    const postL = Math.round(BRIDGE_RUN.x0 + 4 - camX);
    const postR = Math.round(BRIDGE_RUN.x1 - 8 - camX);
    const ropeY = BRIDGE_RUN.groundY - 34;
    const chasmL = Math.round(3420 - camX);
    const chasmR = Math.round(3648 - camX);
    // Deep valley mist & rising twilight haze inside the chasm below the bridge!
    const mistGrad = ctx.createLinearGradient(0, BRIDGE_RUN.groundY + 6, 0, 270);
    mistGrad.addColorStop(0, "rgba(28, 22, 46, 0)");
    mistGrad.addColorStop(0.55, "rgba(182, 152, 198, 0.28)");
    mistGrad.addColorStop(1, "rgba(248, 226, 212, 0.56)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(chasmL, BRIDGE_RUN.groundY + 6, chasmR - chasmL, 270 - (BRIDGE_RUN.groundY + 6));
    // Soft drifting mist clouds deep down in the valley!
    for (let mi = 0; mi < 4; mi++) {
      const mx = Math.round(chasmL + ((mi * 64 + time * (8 + mi * 2)) % Math.max(80, chasmR - chasmL)));
      const my = Math.round(234 + (mi % 2) * 14 + Math.sin(time * 1.4 + mi) * 3);
      ctx.fillStyle = "rgba(255, 240, 230, 0.22)";
      ctx.fillRect(mx - 18, my, 36, 7);
      ctx.fillRect(mx - 10, my - 4, 20, 4);
    }
    // Vertical stone cliff-face abutments anchoring both sides of the gorge!
    for (const [cx0, side] of [[chasmL - 10, -1], [chasmR - 2, 1]]) {
      ctx.fillStyle = "#1b1224"; ctx.fillRect(cx0, BRIDGE_RUN.groundY, 12, 80);
      ctx.fillStyle = "#483a4d"; ctx.fillRect(cx0 + (side < 0 ? 1 : 2), BRIDGE_RUN.groundY, 9, 80);
      ctx.fillStyle = "#70607c"; ctx.fillRect(cx0 + (side < 0 ? 6 : 2), BRIDGE_RUN.groundY + 2, 3, 74);
      ctx.fillStyle = "#5c8c42"; ctx.fillRect(cx0 + 1, BRIDGE_RUN.groundY, 10, 4);
    }
    // Swaying double catenary suspension cables (whip loose once snapped!)
    ctx.strokeStyle = "#1b1224";
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (!br.ropeSnapped) {
      ctx.moveTo(postL + 2, ropeY);
      ctx.quadraticCurveTo((postL + postR) * 0.5, BRIDGE_RUN.groundY - 12 + Math.sin(time * 3.8) * 2, postR + 2, ropeY);
    } else {
      ctx.moveTo(postL + 2, ropeY);
      ctx.quadraticCurveTo(postL + 42, ropeY + 34 + Math.sin(time * 9) * 3, postL + 78, ropeY + 28);
      ctx.moveTo(postR + 2, ropeY);
      ctx.quadraticCurveTo(postR - 38, ropeY + 28 + Math.cos(time * 8) * 3, postR - 72, ropeY + 24);
    }
    ctx.stroke();
    ctx.strokeStyle = "#c89442";
    ctx.lineWidth = 1;
    ctx.stroke();
    // Vertical rope hangers connecting main suspension cable straight down to the timber deck!
    if (!br.ropeSnapped) {
      const midX = (postL + postR) * 0.5;
      for (let hi = 1; hi < 10; hi++) {
        const u = hi / 10;
        const hx = Math.round(postL + 2 + (postR - postL) * u);
        const topY = Math.round((1 - u) * (1 - u) * ropeY + 2 * (1 - u) * u * (BRIDGE_RUN.groundY - 12) + u * u * ropeY);
        ctx.fillStyle = "#864f3b";
        ctx.fillRect(hx, topY, 1, Math.max(2, BRIDGE_RUN.groundY - 2 - topY));
      }
      void midX;
    }
    // Tall timber suspension bridge towers with glowing warm lantern finials!
    for (const px of [postL, postR]) {
      ctx.fillStyle = "#1b1224"; ctx.fillRect(px - 2, BRIDGE_RUN.groundY - 40, 10, 42);
      ctx.fillStyle = "#6e4622"; ctx.fillRect(px - 1, BRIDGE_RUN.groundY - 39, 8, 40);
      ctx.fillStyle = "#c89442"; ctx.fillRect(px + 1, BRIDGE_RUN.groundY - 38, 2, 36);
      ctx.fillStyle = "#1b1224"; ctx.fillRect(px, BRIDGE_RUN.groundY - 47, 6, 7);
      ctx.fillStyle = "#fad672"; ctx.fillRect(px + 1, BRIDGE_RUN.groundY - 46, 4, 5);
    }
    // Spinning cracked timber planks (stays visibly weathered & rope-lashed after collapse!)
    for (let pi = 0; pi < br.planks.length; pi++) {
      const pl = br.planks[pi];
      const shake = pl.crackT > 0 && !pl.fallen ? Math.round(Math.sin(time * 54) * 1.8) : 0;
      const cx = Math.round(pl.x + pl.w * 0.5 - camX) + shake;
      const cy = Math.round(BRIDGE_RUN.groundY - 1 + pl.dropY + (br.scarred && !pl.fallen && !pl.repaired ? Math.sin((pi / br.planks.length) * Math.PI) * 3 : 0));
      ctx.save();
      ctx.translate(cx, cy);
      if (pl.fallen || pl.repaired) ctx.rotate(pl.rot || 0);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-pl.w * 0.5 - 1, -4, pl.w + 2, 8);
      const scarredBoard = br.scarred && (pi === 3 || pi === 6 || pi === 9);
      ctx.fillStyle = pl.crackT > 0 ? "#fad672" : pl.warnGlow ? "#e59638" : (scarredBoard ? "#63382e" : "#864f3b");
      ctx.fillRect(-pl.w * 0.5, -3, pl.w, 6);
      ctx.fillStyle = scarredBoard ? "#9e6b44" : "#c89442";
      ctx.fillRect(-pl.w * 0.5, -3, pl.w, 2);
      ctx.fillStyle = "#1b1224";
      if (pl.crackT > 0.08 || scarredBoard) ctx.fillRect(-1, -3, 2, 6);
      if (scarredBoard) {
        // Emergency hemp-rope lashing holding cracked canyon planks together!
        ctx.fillStyle = "#d9a86c";
        ctx.fillRect(-pl.w * 0.5 + 2, -4, 2, 8);
        ctx.fillRect(pl.w * 0.5 - 4, -4, 2, 8);
      }
      ctx.restore();
    }
    const bridgeOwnsHeroNow = Boolean(
      br.active
      || (br.done && !br.exited && Math.abs(player.x - br.heroX) < 180)
    );
    if (!hideHero && !br.exited && bridgeOwnsHeroNow) {
      if (actSheet) {
        for (const tr of br.heroTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.36;
          ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
          ctx.drawImage(actSheet, (useAct ? tr.frame : 1) * 48, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }
      }
      // Pure read-only render of R.'s position (physics owns br.heroX clamping so R. never oscillates on the lip!).
      const hx = Math.round(br.heroX - camX);
      const hy = Math.round(br.heroY);
      void expDamp;
      if (br.active && br.catching) {
        // Golden silk catch arc linking R.'s outstretched hand straight to Poppy!
        const px = Math.round(player.x - camX);
        const py = Math.round(player.y - 18);
        ctx.strokeStyle = "#fad672";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(hx - 6, hy - 20);
        ctx.quadraticCurveTo((hx + px) * 0.5, Math.min(hy, py) - 24, px, py);
        ctx.stroke();
      }
      const useBrSprint = br.active && actSheet && (br.catching || (br.heroVx || 0) > 80);
      if (useBrSprint) {
        const fi = br.catching ? (br.catchT < 0.45 ? 8 : 6) : (Math.floor(time * 12) % 2);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(br.heroDir || 1, 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, fi);
        ctx.restore();
      } else if (imgs.companion) {
        const isWalking = (br.heroVx || 0) > 8 || (br.done && !br.exited && br.heroMoving);
        const panting = br.done && (br.breathReliefT || 0) > 0;
        const fi = isWalking
          ? (Math.floor(br.heroWalkPhase ?? time * 7) % 2 === 0 ? 1 : 2)
          : panting
            ? (Math.sin(time * 9) > 0 ? 6 : 0)
            : (br.catching ? 3 : (Math.sin(time * 3.0) > 0.15 ? 3 : 0));
        const idleBreathY = panting ? Math.round(Math.sin(time * 9) * 1.4) : (!isWalking && Math.sin(time * 2.2) > 0.65 ? -1 : 0);
        ctx.save();
        ctx.translate(hx, hy + idleBreathY);
        ctx.scale(br.heroDir || 1, 1);
        ctx.drawImage(imgs.companion, fi * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, 0);
        ctx.restore();
      }
      if (!br.active && !br.done && Math.abs(player.x - br.heroX) < 76) {
        drawWorldPrompt(br.heroX, br.heroY - 60, "E BRIDGE RUN", 3);
      }
      if (activeBubbles && br.heroLine && br.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: br.heroLine, screenX: hx, headY: br.heroY - 60, dist: 0, priority: -2 });
      }
    }
    drawSharedEffects(ctx, br, camX, drawPixelText);
  }

  // 2) 2-Scene Tactile Tea-Tray Delivery Relay (span-wide culling so table NEVER pops out or disappears!)
  const tea = cm.tea;
  const teaLeft = Math.round(TEA_RUN.x0 - camX);
  const teaRight = Math.round(TEA_RUN.x1 - camX);
  if (tea && !tea.disabled && teaLeft < virtualW + 240 && teaRight > -240) {
    // Midway Stage 1/2 Checkpoint Flag & R.'s Thermos Refill Crate!
    const mx = Math.round(TEA_RUN.midX - camX);
    if (mx > -48 && mx < virtualW + 48) {
      const mWave = Math.round(Math.sin(time * 5.2) * 1.5);
      ctx.fillStyle = "#1b1224"; ctx.fillRect(mx - 1, TEA_RUN.groundY - 34, 4, 34);
      ctx.fillStyle = "#6e4622"; ctx.fillRect(mx, TEA_RUN.groundY - 33, 2, 32);
      ctx.fillStyle = "#1b1224"; ctx.fillRect(mx + 2, TEA_RUN.groundY - 32, 13, 9);
      ctx.fillStyle = tea.checkpointDone ? "#78b853" : "#fad672";
      ctx.fillRect(mx + 3, TEA_RUN.groundY - 31 + (mWave > 0 ? 1 : 0), 11, 7);
      // Warm brass thermos crate on the ground
      ctx.fillStyle = "#1b1224"; ctx.fillRect(mx - 12, TEA_RUN.groundY - 12, 11, 12);
      ctx.fillStyle = "#c89442"; ctx.fillRect(mx - 11, TEA_RUN.groundY - 11, 9, 10);
      ctx.fillStyle = "#fad672"; ctx.fillRect(mx - 9, TEA_RUN.groundY - 10, 5, 2);
      if (drawPixelText && tea.active) {
        drawPixelText(ctx, mx - 12, TEA_RUN.groundY - 43, tea.checkpointDone ? "OK" : "1/2", tea.checkpointDone ? "#8ce0d2" : "#fad672", "#1b1224");
      }
      if (tea.active && tea.pouring) {
        // Live arcing amber chai stream + tight [0.68..0.86] gold rim-pour timing bar!
        ctx.strokeStyle = "#e59638";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(mx + 14, TEA_RUN.groundY - 26);
        ctx.quadraticCurveTo(mx + 6, TEA_RUN.groundY - 34, mx + 1, TEA_RUN.groundY - 19);
        ctx.stroke();

        const barW = 64;
        const barX = mx - 32;
        const barY = TEA_RUN.groundY - 62;
        ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
        ctx.fillRect(barX - 2, barY - 2, barW + 4, 10);
        ctx.strokeStyle = "#fad672";
        ctx.strokeRect(barX - 1.5, barY - 1.5, barW + 3, 9);
        ctx.fillStyle = "#3a2328";
        ctx.fillRect(barX, barY, barW, 6);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(barX + Math.round(barW * 0.68), barY, Math.round(barW * 0.18), 6);
        ctx.fillStyle = "#fff9ee";
        ctx.fillRect(barX + Math.round((barW - 2) * (tea.pourGauge || 0)), barY - 2, 2, 10);
        if (drawPixelText) {
          drawPixelText(ctx, barX - 6, barY - 11, "E RIM POUR!", "#fad672", "#1b1224");
        }
      }
    }
    if (tea.active) {
      // Floating golden Chai Macarons over each hot puddle (jump bonuses!)
      for (const mc of TEA_MACARONS) {
        if (tea.macaronGot?.includes(mc.id)) continue;
        const mcx = Math.round(mc.x - camX);
        if (mcx < -20 || mcx > virtualW + 20) continue;
        const mcy = Math.round(mc.y + Math.sin(time * 4.5 + mc.x * 0.1) * 2.5);
        ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
        ctx.beginPath(); ctx.arc(mcx, mcy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1b1224"; ctx.fillRect(mcx - 5, mcy - 3, 10, 7);
        ctx.fillStyle = "#f8bcc8"; ctx.fillRect(mcx - 4, mcy - 2, 8, 2);
        ctx.fillStyle = "#fff4e2"; ctx.fillRect(mcx - 4, mcy, 8, 1);
        ctx.fillStyle = "#fad672"; ctx.fillRect(mcx - 4, mcy + 1, 8, 2);
      }
      // Steaming hot chai puddles along the lane to [Space] jump over!
      for (const pd of TEA_PUDDLES) {
        const pdx = Math.round(pd.x - camX);
        if (pdx < -40 || pdx > virtualW + 40) continue;
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(pdx - 1, TEA_RUN.groundY - 2, pd.w + 2, 5);
        ctx.fillStyle = "#8a5a3c";
        ctx.fillRect(pdx, TEA_RUN.groundY - 1, pd.w, 3);
        ctx.fillStyle = "#c89442";
        ctx.fillRect(pdx + 2, TEA_RUN.groundY - 1, pd.w - 4, 1);
        // Curling amber steam puffs clearly signaling hot puddle obstacle!
        for (let si = 0; si < 3; si++) {
          const sp = (time * 1.9 + si * 0.33) % 1;
          const sx = Math.round(pdx + 4 + si * 7 + Math.sin(time * 5 + si) * 2);
          ctx.globalAlpha = Math.max(0, (1 - sp) * 0.65);
          ctx.fillStyle = "#fff4e2";
          ctx.fillRect(sx, Math.round(TEA_RUN.groundY - 5 - sp * 10), 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }

    // Swirling breeze gust wind ribbons when gust pushes the balance gauge!
    if (tea.active && tea.gustDir !== 0) {
      ctx.strokeStyle = "rgba(201, 235, 242, 0.72)";
      ctx.lineWidth = 1;
      for (let gi = 0; gi < 4; gi++) {
        const gy = TEA_RUN.groundY - 24 - gi * 18;
        const gx = ((time * 140 * tea.gustDir + gi * 96) % virtualW + virtualW) % virtualW;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + tea.gustDir * 22, gy + Math.sin(time * 8 + gi) * 2);
        ctx.stroke();
      }
    }

    // Cozy Red-Checked Tea Table + Steaming Clay Teapot finish landmark!
    const fx = Math.round(TEA_RUN.x1 - camX);
    const ty = TEA_RUN.groundY;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(fx - 18, ty - 22, 36, 22);
    ctx.fillStyle = "#6e4622";
    ctx.fillRect(fx - 15, ty - 14, 4, 14);
    ctx.fillRect(fx + 11, ty - 14, 4, 14);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(fx - 17, ty - 21, 34, 8);
    ctx.fillStyle = "#d83e3b";
    for (let cx = -16; cx < 16; cx += 6) ctx.fillRect(fx + cx, ty - 21, 3, 4);
    for (let cx = -13; cx < 16; cx += 6) ctx.fillRect(fx + cx, ty - 17, 3, 4);
    // Cute steaming clay teapot on the table!
    ctx.fillStyle = "#1b1224"; ctx.fillRect(fx - 5, ty - 31, 10, 10);
    ctx.fillStyle = "#c89442"; ctx.fillRect(fx - 4, ty - 30, 8, 8);
    ctx.fillStyle = "#fad672"; ctx.fillRect(fx - 3, ty - 29, 4, 2);
    const tSp = (time * 1.6) % 1;
    ctx.globalAlpha = Math.max(0, (1 - tSp) * 0.78);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(fx - 1 + Math.round(Math.sin(time * 4) * 2), Math.round(ty - 34 - tSp * 9), 2, 2);
    ctx.globalAlpha = 1;
    // Little finish pennant beside the table
    const wave = Math.round(Math.sin(time * 6) * 2);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(fx + 18, ty - 42, 4, 42);
    ctx.fillStyle = "#fad672"; ctx.fillRect(fx + 21, ty - 40, 12, 8);
    ctx.fillStyle = "#d83e3b"; ctx.fillRect(fx + 29, ty - 40 + (wave > 0 ? 1 : 0), 4, 4);
    // Pompous White Festival Goose on Stage 2 path (bows to calm walkers, honks at sprinters!)
    const gxGoose = Math.round((tea.gooseX ?? 10744) - camX);
    if (gxGoose > -36 && gxGoose < virtualW + 36) {
      if (imgs.festivalActors) {
        const gCol = tea.gooseState === "bow"
          ? 4 + (Math.floor(time * 3) % 2)
          : tea.gooseState === "honk"
            ? 6 + (Math.floor(time * 10) % 2)
            : (Math.floor(time * 5) % 4);
        ctx.save();
        ctx.translate(gxGoose, TEA_RUN.groundY);
        ctx.scale(tea.gooseDir || 1, 1);
        ctx.drawImage(imgs.festivalActors, gCol * 48, 0, 48, 48, -24, -44, 48, 48);
        ctx.restore();
      } else {
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(gxGoose - 6, TEA_RUN.groundY - 14, 12, 10);
      }
    }
    // Delivered trays & braided heart-steam plume resting on the table once won!
    if (tea.done) {
      drawBrassTrayAndCups(ctx, fx - 8, ty - 23, 0, Math.max(1, tea.cupsLeft), time);
      const heartSteamY = Math.round(ty - 38 - ((time * 9) % 14));
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(fx - 3, heartSteamY, 2, 2);
      ctx.fillRect(fx, heartSteamY, 2, 2);
      ctx.fillRect(fx - 2, heartSteamY + 2, 3, 2);
    }
    // Crisp 4-point white-gold star flash on mid-air porcelain cup catch!
    if ((tea.starFlashT || 0) > 0) {
      const sfx = Math.round(player.x - camX);
      const sfy = Math.round(player.y - 26);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(sfx - 9, sfy - 1, 18, 2);
      ctx.fillRect(sfx - 1, sfy - 9, 2, 18);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(sfx - 4, sfy - 4, 8, 8);
    }

    if (!hideHero && (tea.active || !tea.exited)) {
      if (tea.active && actSheet) {
        for (const tr of tea.heroTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.28;
          ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
          ctx.scale(tr.dir, 1);
          ctx.drawImage(actSheet, (useAct ? tr.frame : 1) * 48, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }
      }
      const hx = Math.round(tea.heroX - camX);
      const isJoggingOut = tea.done && (player.x > TEA_RUN.x1 + 110 || tea.exitTimer >= 16.0);
      const teaHeroSpeed = tea.heroVx || 0;
      const useTeaSprint = tea.active && actSheet && teaHeroSpeed > 80;
      const bob = useTeaSprint ? Math.round(Math.abs(Math.sin(time * 12)) * -3) : 0;
      if (useTeaSprint) {
        const fi = Math.floor(time * 12) % 2;
        ctx.save();
        ctx.translate(hx, TEA_RUN.groundY + bob);
        ctx.scale(tea.heroDir, 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, fi);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(4, -18, 12, 5);
        ctx.fillStyle = "#3f7a85"; ctx.fillRect(5, -17, 10, 3);
        ctx.fillStyle = "#f2c6a0"; ctx.fillRect(14, -17, 3, 3);
        drawBrassTrayAndCups(ctx, 18, -15, tea.heroTilt, tea.heroTripT > 0 ? 1 : 2, time);
        const swY = Math.round(-36 + Math.sin(time * 14) * 2.5);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(9, swY - 1, 4, 6);
        ctx.fillStyle = "#c9ebf2"; ctx.fillRect(10, swY, 2, 4);
        ctx.restore();
      } else if (imgs.companion) {
        const walkingSlow = (tea.active && teaHeroSpeed > 8) || isJoggingOut;
        const fi = walkingSlow
          ? (Math.floor(tea.heroWalkPhase ?? time * 7) % 2 === 0 ? 1 : 2)
          : (tea.done ? 3 : 0);
        const idleBreathY = !walkingSlow && Math.sin(time * 2.2) > 0.65 ? -1 : 0;
        ctx.save();
        ctx.translate(hx, TEA_RUN.groundY + idleBreathY);
        ctx.scale(tea.heroDir || 1, 1);
        ctx.drawImage(imgs.companion, fi * 48, 0, 48, 48, -24, -42, 48, 48);
        if (!tea.done) {
          drawBrassTrayAndCups(ctx, 16, -15, tea.active ? tea.heroTilt * 0.5 : 0, tea.heroTripT > 0 ? 1 : 2, time);
        }
        drawRBandaidIfEarned(ctx, hasRBandaid, 0);
        ctx.restore();
      }
      if (!tea.disabled && !tea.active && !tea.done && Math.abs(player.x - TEA_RUN.waitHeroX) < 62) {
        drawWorldPrompt(TEA_RUN.waitHeroX, TEA_RUN.groundY - 52, "E TEA", 4);
      }
      if (activeBubbles && tea.heroLine && tea.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: tea.heroLine, screenX: hx + 14, headY: TEA_RUN.groundY - 76, dist: 0, priority: -2 });
      }
    }
    if (tea.active) {
      const shown = tea.popCup && tea.popCup.kind === "spill" ? Math.max(1, tea.cupsLeft - 1) : tea.cupsLeft;
      const pDir = player.facing >= 0 ? 1 : -1;
      const px = Math.round(player.x - camX);
      const py = Math.round(player.y);
      ctx.fillStyle = "#1b1224"; ctx.fillRect(pDir > 0 ? px + 4 : px - 14, py - 18, 10, 5);
      ctx.fillStyle = "#f7ecd8"; ctx.fillRect(pDir > 0 ? px + 5 : px - 13, py - 17, 8, 3);
      ctx.fillStyle = "#f2c6a0"; ctx.fillRect(pDir > 0 ? px + 12 : px - 15, py - 17, 3, 3);
      const trayJitter = Math.abs(tea.tilt) > 0.68 ? Math.round(Math.sin(time * 42) * 1.4) : 0;
      drawBrassTrayAndCups(ctx, px + pDir * 17 + trayJitter, py - 15, tea.tilt * 0.48, shown, time);

      // Crisp horizontal TRAY BALANCE GAUGE right above Poppy so player sees physics live!
      const gw = 44;
      const gx = Math.round(px - gw * 0.5);
      const gy = Math.round(py - 46);
      ctx.fillStyle = "rgba(27, 18, 36, 0.90)";
      ctx.fillRect(gx - 1, gy - 1, gw + 2, 7);
      ctx.fillStyle = "#b84444"; ctx.fillRect(gx, gy, 7, 5); ctx.fillRect(gx + gw - 7, gy, 7, 5);
      ctx.fillStyle = "#d99b38"; ctx.fillRect(gx + 7, gy, 6, 5); ctx.fillRect(gx + gw - 13, gy, 6, 5);
      ctx.fillStyle = "#4fa36b"; ctx.fillRect(gx + 13, gy, gw - 26, 5);
      const needleX = Math.round(px + Math.max(-1, Math.min(1, tea.tilt)) * (gw * 0.5 - 2));
      ctx.fillStyle = "#1b1224"; ctx.fillRect(needleX - 2, gy - 2, 5, 9);
      ctx.fillStyle = Math.abs(tea.tilt) > 0.72 ? "#fad672" : "#fff9ee";
      ctx.fillRect(needleX - 1, gy - 1, 3, 7);

      // Flying tea droplets
      for (const dr of tea.droplets) {
        ctx.globalAlpha = Math.max(0, 1 - dr.life / 0.55);
        ctx.fillStyle = "#c89442";
        ctx.fillRect(Math.round(dr.x - camX), Math.round(dr.y), 2, 2);
      }
      ctx.globalAlpha = 1;

      // Dashed target arc & crisp [E] catch ring for spinning teacup or R.'s cooperative cup pass!
      if (tea.popCup) {
        const isPass = tea.popCup.kind === "pass";
        if (isPass) {
          ctx.save();
          ctx.setLineDash([2, 2]);
          ctx.strokeStyle = "rgba(250, 214, 114, 0.65)";
          ctx.beginPath();
          ctx.moveTo(Math.round(tea.popCup.startX - camX), Math.round(tea.popCup.startY));
          ctx.quadraticCurveTo(Math.round(((tea.popCup.startX + player.x) * 0.5) - camX), Math.round(TEA_RUN.groundY - 78), px, py - 16);
          ctx.stroke();
          ctx.restore();
        }
        for (let ti = 0; ti < tea.popCup.trail.length; ti++) {
          const tp = tea.popCup.trail[ti];
          ctx.globalAlpha = ((ti + 1) / tea.popCup.trail.length) * 0.48;
          ctx.fillStyle = isPass ? "#f8bcc8" : "#fad672";
          ctx.fillRect(Math.round(tp.x - camX) - 1, Math.round(tp.y) - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
        const cx = Math.round((isPass ? tea.popCup.x : player.x + tea.popCup.xOff) - camX);
        const cy = Math.round(isPass ? tea.popCup.y : player.y + tea.popCup.yOff);
        ctx.fillStyle = `rgba(250, 214, 114, ${(0.38 + Math.sin(time * 18) * 0.16).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tea.popCup.rot);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(-4, -4, 8, 8); ctx.fillRect(3, -2, 2, 4);
        ctx.fillStyle = "#fff4e2"; ctx.fillRect(-3, -3, 6, 6);
        ctx.fillStyle = "#c89442"; ctx.fillRect(-3, -3, 6, 1);
        ctx.restore();
        if (drawPixelText) {
          const lbl = isPass ? "[E] CATCH R.'S!" : "[E] CATCH!";
          const lw = lbl.length * 4 + 8;
          const lx = Math.round(cx - lw * 0.5);
          const ly = Math.round(cy - 22);
          ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
          ctx.fillRect(lx, ly, lw, 9);
          ctx.strokeStyle = isPass ? "#f8bcc8" : "#fad672";
          ctx.lineWidth = 1;
          ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, 8);
          drawPixelText(ctx, lx + 4, ly + 2, lbl, isPass ? "#f8bcc8" : "#fad672", "#1b1224");
        }
      }
    }
    drawSharedEffects(ctx, tea, camX, drawPixelText);
  }

  // 3) Cinematic Mirror Lake Lantern Release Together + drifting lake lanterns visible across Mirror Lake!
  const lt = cm.lantern;
  const ltCenter = Math.round(LANTERN_TOSS.spotX - camX);
  if (ltCenter > -360 && ltCenter < virtualW + 520) {
    if (!lt.done && !hideHero && !hideLanternWaitHero && lt.active) {
      const hx = Math.round(lt.heroX - camX);
      const heaveY = lt.tossAnimT > 0.15 ? -3 : 0;
      if (lt.tossAnimT > 0.25 && actSheet) {
        ctx.save();
        ctx.translate(hx, LANTERN_TOSS.groundY + heaveY);
        ctx.drawImage(actSheet, (useAct ? 3 : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, 3);
        ctx.restore();
      } else if (imgs.companion) {
        const fi = lt.tossAnimT > 0 ? 3 : lt.active ? 7 : 0;
        ctx.save();
        ctx.translate(hx, LANTERN_TOSS.groundY + heaveY);
        ctx.drawImage(imgs.companion, fi * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, 0);
        ctx.restore();
      }
      if (!lt.active && !lt.done && Math.abs(player.x - LANTERN_TOSS.spotX) < 64) {
        drawWorldPrompt(LANTERN_TOSS.spotX, LANTERN_TOSS.groundY - 56, "E LIGHT LANTERNS", 4);
      }
      if (activeBubbles && lt.poppyLine && lt.poppyLineTimer > 0) {
        activeBubbles.push({ name: "Poppy", text: lt.poppyLine, screenX: Math.round(player.x - camX), headY: LANTERN_TOSS.groundY - 62, dist: 0, priority: -2 });
      } else if (activeBubbles && lt.heroLine && lt.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: lt.heroLine, screenX: hx, headY: LANTERN_TOSS.groundY - 62, dist: 0, priority: -2 });
      }
    }
    if (lt.active) {
      // Soft intimate cinema letterbox + warm firelight vignette during the together sequence!
      const midX = Math.round((lt.heroX + player.x) * 0.5 - camX);
      const midY = Math.round(LANTERN_TOSS.groundY - 26);
      const vig = ctx.createRadialGradient(midX, midY, 26, midX, midY, 195);
      vig.addColorStop(0, "rgba(27, 18, 36, 0)");
      vig.addColorStop(1, "rgba(27, 18, 36, 0.36)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, virtualW, 270);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(0, 0, virtualW, 12);
      ctx.fillRect(0, 258, virtualW, 12);

      // Warm cupped hands sleeves linking R. & Poppy toward the shared glowing lantern!
      const px = Math.round(player.x - camX);
      const hx = Math.round(lt.heroX - camX);
      if (lt.stage <= 2) {
        const lift = lt.stage === 2 ? Math.round(-6 - Math.abs(Math.sin(time * 4)) * 3) : 0;
        const lanY = LANTERN_TOSS.groundY - 28 + lift;
        const glow = ctx.createRadialGradient(midX, lanY, 4, midX, lanY, lt.stage === 0 ? 32 : 52);
        glow.addColorStop(0, lt.stage >= 1 ? "rgba(250, 214, 114, 0.55)" : "rgba(248, 188, 200, 0.42)");
        glow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(midX - 56, lanY - 56, 112, 112);

        // Teal & cream sleeves cupping underneath the lantern together!
        ctx.strokeStyle = "#1b1224"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(hx + 6, LANTERN_TOSS.groundY - 18); ctx.lineTo(midX - 4, lanY + 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px - 6, LANTERN_TOSS.groundY - 18); ctx.lineTo(midX + 4, lanY + 7); ctx.stroke();
        ctx.strokeStyle = "#3f7a85"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hx + 6, LANTERN_TOSS.groundY - 18); ctx.lineTo(midX - 4, lanY + 7); ctx.stroke();
        ctx.strokeStyle = "#f7ecd8"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px - 6, LANTERN_TOSS.groundY - 18); ctx.lineTo(midX + 4, lanY + 7); ctx.stroke();

        // Swirling gold & blush wish ribbons orbiting the lantern during Stage 1+!
        if (lt.stage >= 1) {
          for (let ri = 0; ri < 8; ri++) {
            const ang = time * 3.8 + (ri / 8) * Math.PI * 2;
            const rx = Math.round(midX + Math.cos(ang) * 18);
            const ry = Math.round(lanY + Math.sin(ang) * 7 - Math.sin(time * 2 + ri) * 3);
            ctx.fillStyle = ri % 2 === 0 ? "#fad672" : "#f8bcc8";
            ctx.fillRect(rx - 1, ry - 1, 2, 2);
          }
        }
        drawOutlinedLantern(ctx, midX, lanY, time, 0, lt.stage >= 1, lt.stage === 2 ? 1.15 : 1.0);
        if (lt.wishStamped) {
          ctx.fillStyle = "#d83e3b";
          ctx.fillRect(midX - 1, lanY - 1, 3, 3);
        }
        if (lt.stage === 2 && !lt.released && drawPixelText) {
          const lbl = "[E/SPACE] LIFT TOGETHER!";
          const lw = lbl.length * 4 + 10;
          const lx = Math.round(midX - lw * 0.5);
          const ly = Math.round(lanY - 22);
          ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
          ctx.fillRect(lx, ly, lw, 10);
          ctx.strokeStyle = "#fad672";
          ctx.lineWidth = 1;
          ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, 9);
          drawPixelText(ctx, lx + 5, ly + 2, lbl, "#fad672", "#1b1224");
        }
      }
    }
    drawSharedEffects(ctx, lt, camX, drawPixelText);
  }
  for (const fl of lt.floatingLanterns) {
    const flx = Math.round(fl.x - camX + Math.sin(fl.ph) * 4);
    if (flx < -40 || flx > virtualW + 40) continue;
    // Shimmering vertical water reflection across Starlight Mirror Lake!
    if (fl.x >= 14244 && fl.x <= 14692) {
      ctx.fillStyle = fl.gold ? "rgba(250, 214, 114, 0.24)" : "rgba(248, 188, 200, 0.20)";
      for (let wy = 216; wy <= 238; wy += 4) {
        const rw = Math.max(2, 8 - Math.round((wy - 216) * 0.2));
        ctx.fillRect(flx - rw * 0.5 + Math.round(Math.sin(time * 5 + wy) * 1.5), wy, rw, 2);
      }
    }
    // Rising curved golden arc spark trail
    for (let ti = 0; ti < fl.trail.length; ti++) {
      const tp = fl.trail[ti];
      ctx.globalAlpha = ((ti + 1) / fl.trail.length) * 0.45;
      ctx.fillStyle = fl.gold ? "#fad672" : "#f8bcc8";
      ctx.fillRect(Math.round(tp.x - camX) - 1, Math.round(tp.y) - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
    drawOutlinedLantern(ctx, flx, Math.round(fl.y + Math.cos(fl.ph * 1.3) * 2), time, fl.ph, fl.gold, 1.0);
  }
}
