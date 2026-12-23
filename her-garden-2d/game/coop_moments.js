// Three Co-op Two-Person Action Moments with R. (handcrafted 16-bit SNES/Ghibli flat 2D animation):
// Locked 48-color palette, crisp 1px #1b1224 outlines, zero flat box props:
//   1. Breaking Bridge Run (Act II -> III, x = 3390..3576, groundY = 192):
//      Anchor cedar posts, snapping hemp ropes, spinning falling planks + wood splinters,
//      R. afterimage lunge catch, golden silk crescent arc, rising hearts & shock-ring landing!
//   2. Chaotic Tea-Tray Balance Run (Act VI overlook, x = 10390..10680, groundY = 192):
//      Ornate brass trays, porcelain teacups w/ handles & curling steam ribbons, tumbling airborne
//      cup w/ curved trajectory trail, frantic sweating R. spilling droplets, confetti pennant!
//   3. Rhythm Lantern Toss Together (Act VIII shoreline, x = 12748..12912, groundY = 208):
//      Multi-ribbed paper lanterns w/ swaying silk tassels, shimmering Mirror Lake water reflections,
//      dual wind-up toss choreography, compass-tick timing ring, double starburst PERFECT burst!

export const BRIDGE_RUN = {
  x0: 3390,
  x1: 3576,
  groundY: 192,
  plankCount: 8,
  waitHeroX: 3402,
};

export const TEA_RUN = {
  x0: 10396,
  x1: 10676,
  groundY: 192,
  waitHeroX: 10412,
};

export const LANTERN_TOSS = {
  x0: 12748,
  x1: 12912,
  spotX: 12838,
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

export function createCoopMoments() {
  return {
    handHold: {
      active: false,
      zone: null, // null | "shore" | "pier"
      heroX: 12800,
      heroY: 208,
      heroDir: 1,
      heroMoving: false,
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
      ropeSnapped: false,
      landBurstDone: false,
      heroX: BRIDGE_RUN.waitHeroX,
      heroY: BRIDGE_RUN.groundY,
      heroTrail: [],
      heroLine: "",
      heroLineTimer: 0,
      planks: makeBridgePlanks(),
      bursts: [],
      rings: [],
      hearts: [],
    },
    tea: {
      active: false,
      done: false,
      cupsLeft: 3,
      cupsCaught: 0,
      tilt: 0,
      heroTilt: 0,
      popCup: null, // null | { xOff, yOff, vy, rot, life, trail: [] }
      popCd: 1.75,
      heroX: TEA_RUN.waitHeroX,
      heroDir: 1,
      heroTrail: [],
      heroLine: "",
      heroLineTimer: 0,
      heroBanterIdx: 0,
      heroBanterCd: 2.2,
      bursts: [],
      rings: [],
      popups: [],
      droplets: [],
    },
    lantern: {
      active: false,
      done: false,
      launched: 0,
      perfects: 0,
      ringU: 0,
      ringDir: 1,
      tossAnimT: 0,
      heroX: LANTERN_TOSS.spotX - 24,
      heroLine: "",
      heroLineTimer: 0,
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

export function interactCoopMoments(cm, player, audio, helpers) {
  if (!cm) return false;

  // 0) Toggle synced Hand-Holding Stroll with R. at Mirror Lake shore or Wishing Tree / Forever Pier!
  const hh = cm.handHold;
  if (hh && !cm.bridge.active && !cm.tea.active && !cm.lantern.active) {
    const inShore = cm.lantern.done && player.x >= 12752 && player.x <= 12934 && Math.abs(player.y - 208) < 24;
    const inPier = player.x >= 13680 && player.x <= 14350 && Math.abs(player.y - 192) < 24;
    if (hh.active && Math.abs(player.x - hh.heroX) < 62) {
      hh.active = false;
      hh.line = "Okay, right here whenever you want to hold hands again.";
      hh.lineTimer = 2.6;
      audio?.playStyleSwap?.();
      return true;
    }
    if (!hh.active && (inShore || inPier) && Math.abs(player.x - hh.heroX) < 64) {
      hh.active = true;
      hh.zone = inPier ? "pier" : "shore";
      hh.heroY = inPier ? 192 : 208;
      hh.heroX = keepHeroClearOfPoppy(player.x - 30, player.x, 30, inPier ? 13656 : 12756, inPier ? 14340 : 12930);
      hh.line = inPier ? "Walk the pier with me? Zero rushing tonight." : "Come on, walk to the Shrine together.";
      hh.lineTimer = 3.2;
      addHeart(hh.hearts, (player.x + hh.heroX) * 0.5, hh.heroY - 26, "#f8bcc8");
      audio?.playCatchSnap?.();
      helpers?.onZoom?.(0.055, 0.55, (player.x + hh.heroX) * 0.5, hh.heroY - 20);
      return true;
    }
  }

  // 1) Chaotic Tea-Tray Run start or mid-air porcelain cup catch!
  const tea = cm.tea;
  if (!tea.done && !tea.active && Math.abs(player.x - TEA_RUN.waitHeroX) < 54 && Math.abs(player.y - TEA_RUN.groundY) < 28) {
    tea.active = true;
    tea.cupsLeft = 3;
    tea.cupsCaught = 0;
    tea.tilt = 0;
    tea.popCup = null;
    tea.popCd = 1.4;
    tea.heroX = player.x + 24;
    tea.heroLine = "Hold [A/D] steady & tap [E/Space] if a cup jumps!";
    tea.heroLineTimer = 3.0;
    addRing(tea.rings, player.x, player.y - 20, 28, "#fad672");
    audio?.playBell?.(1);
    helpers?.showWhisper?.("Tea-Tray Run! Keep moving east and catch flying cups [E/Space]!", 3.6);
    return true;
  }
  if (tea.active && tea.popCup) {
    const cx = player.x + tea.popCup.xOff;
    const cy = player.y + tea.popCup.yOff;
    tea.popCup = null;
    tea.cupsCaught += 1;
    tea.tilt *= 0.2;
    addParticles(tea.bursts, cx, cy, 14, "#fad672", "spark");
    addRing(tea.rings, cx, cy, 26, "#fad672");
    addRing(tea.rings, cx, cy, 16, "#fff4e2");
    tea.popups.push({ x: cx, y: cy - 12, text: "NICE CATCH!", color: "#fad672", life: 0 });
    audio?.playCatchSnap?.();
    helpers?.onHitstop?.(0.055);
    helpers?.onZoom?.(0.068, 0.5, cx, cy);
    helpers?.buzz?.([18, 22]);
    tea.heroLine = tea.cupsCaught >= 2
      ? "WHOA nice reflex! My saucer almost went to orbit!"
      : "Clean catch! Don't look at MY wobbling tray!";
    tea.heroLineTimer = 2.2;
    return true;
  }

  // 2) Rhythm Lantern Toss start or timing-ring launch!
  const lt = cm.lantern;
  if (!lt.done && !lt.active && Math.abs(player.x - LANTERN_TOSS.spotX) < 58 && Math.abs(player.y - LANTERN_TOSS.groundY) < 28) {
    lt.active = true;
    lt.launched = 0;
    lt.perfects = 0;
    lt.ringU = 0.08;
    lt.ringDir = 1;
    lt.tossAnimT = 0;
    lt.heroX = LANTERN_TOSS.spotX - 38;
    player.x = LANTERN_TOSS.spotX + 10;
    player.vx = 0;
    player.facing = 1;
    lt.heroLine = "Hit [E/Space] when the gold ring meets the lantern!";
    lt.heroLineTimer = 3.0;
    addRing(lt.rings, LANTERN_TOSS.spotX, LANTERN_TOSS.groundY - 26, 30, "#fad672");
    audio?.playBell?.(2);
    return true;
  }
  if (lt.active) {
    const perfect = lt.ringU >= 0.58 && lt.ringU <= 0.90;
    const launchX = (lt.heroX + player.x) * 0.5 + 8;
    const launchY = LANTERN_TOSS.groundY - 38;
    lt.launched += 1;
    lt.tossAnimT = 0.55;
    if (perfect) lt.perfects += 1;
    lt.floatingLanterns.push({
      x: launchX,
      y: launchY,
      targetY: 36 + (lt.launched % 3) * 18,
      vx: 26 + lt.launched * 7 + (perfect ? 10 : 0),
      vy: 38 + (perfect ? 10 : 0),
      ph: lt.launched * 1.4,
      gold: perfect,
      settled: false,
      trail: [],
    });
    lt.popups.push({
      x: launchX,
      y: launchY - 18,
      text: perfect ? "PERFECT!" : "GOOD!",
      color: perfect ? "#fad672" : "#f8bcc8",
      life: 0,
    });
    lt.ringU = 0.06;
    if (perfect) {
      addRing(lt.rings, launchX, launchY, 40, "#fad672", 0.56);
      addRing(lt.rings, launchX, launchY, 24, "#fff4e2", 0.36);
      addParticles(lt.bursts, launchX, launchY, 16, "#fad672", "spark");
      addHeart(lt.hearts, launchX, launchY - 6, "#f8bcc8");
      audio?.playCatchSnap?.();
      audio?.playNoteRing?.(Math.min(7, lt.launched + 1));
      helpers?.onHitstop?.(0.055);
      helpers?.onZoom?.(0.072, 0.54, player.x + 8, LANTERN_TOSS.groundY - 38);
      helpers?.buzz?.([18, 22]);
      lt.heroLine = lt.launched >= LANTERN_TOSS.total ? "Five lanterns glowing straight toward the Wishing Tree!" : "Synced! Catch the next gold ring together!";
    } else {
      addRing(lt.rings, launchX, launchY, 24, "#f8bcc8", 0.42);
      addParticles(lt.bursts, launchX, launchY, 8, "#f8bcc8", "spark");
      audio?.playNoteRing?.(Math.min(5, lt.launched));
      lt.heroLine = "Still super pretty! Aim right when the ticks meet!";
    }
    lt.heroLineTimer = 2.0;

    if (lt.launched >= LANTERN_TOSS.total) {
      lt.active = false;
      lt.done = true;
      // Transition right into a sweet hand-holding stroll along Mirror Lake!
      if (cm.handHold) {
        cm.handHold.active = true;
        cm.handHold.zone = "shore";
        cm.handHold.heroX = Math.max(12756, player.x - 30);
        cm.handHold.heroY = LANTERN_TOSS.groundY;
        cm.handHold.line = "Walk toward the Shrine together?";
        cm.handHold.lineTimer = 3.6;
      }
      for (let hi = 0; hi < 5; hi++) addHeart(lt.hearts, launchX + (hi - 2) * 10, LANTERN_TOSS.groundY - 30, hi % 2 === 0 ? "#e85c6e" : "#fad672");
      audio?.playVictorySwell?.();
      helpers?.onZoom?.(0.085, 0.9, LANTERN_TOSS.spotX + 26, LANTERN_TOSS.groundY - 48);
      helpers?.triggerMagicCleanse?.(player.x, player.y, "LANTERNS SENT!", true);
      helpers?.showWhisper?.("Five lanterns shimmer across Mirror Lake toward the Wishing Tree.", 4.4);
      helpers?.onMomentWin?.("lantern");
    }
    return true;
  }

  return false;
}

export function stepCoopMoments(cm, dt, player, audio, helpers) {
  if (!cm) return;

  // === 0. SYNCED HAND-HOLDING STROLLS (Mirror Lake shore & Wishing Tree / Forever Pier) ===
  const hh = cm.handHold;
  if (hh) {
    if (hh.lineTimer > 0) hh.lineTimer = Math.max(0, hh.lineTimer - dt);
    stepEffects(hh, dt, 24);
    const inShore = cm.lantern.done && player.x >= 12748 && player.x <= 12940 && Math.abs(player.y - 208) < 26;
    const inPier = player.x >= 14020 && player.x <= 14360 && Math.abs(player.y - 192) < 26;
    if (!hh.active) {
      if (inPier) { hh.zone = "pier"; hh.heroY = 192; hh.heroX = keepHeroClearOfPoppy(14116, player.x, 36, 14030, 14330); }
      else if (inShore) { hh.zone = "shore"; hh.heroY = 208; hh.heroX = keepHeroClearOfPoppy(12800, player.x, 36, 12756, 12926); }
    } else {
      const bounds = hh.zone === "pier" ? [13656, 14348, 192] : [12756, 12936, 208];
      if (player.x < bounds[0] - 20 || player.x > bounds[1] + 20 || Math.abs(player.y - bounds[2]) > 34) {
        hh.active = false;
      } else {
        const side = player.facing >= 0 ? -1 : 1;
        const targetX = Math.max(bounds[0], Math.min(bounds[1], player.x + side * 30));
        const prev = hh.heroX;
        hh.heroX += (targetX - hh.heroX) * Math.min(1, dt * 11.0);
        hh.heroY = bounds[2];
        hh.heroDir = player.facing >= 0 ? 1 : -1;
        hh.heroMoving = Math.abs(hh.heroX - prev) > 0.25 || Math.abs(player.vx) > 8;
        // Softly pace Poppy so they truly stroll together hand-in-hand!
        if (Math.abs(player.vx) > 128) player.vx *= 0.86;
        hh.heartCd -= dt;
        if (hh.heroMoving && hh.heartCd <= 0) {
          hh.heartCd = 1.25;
          addHeart(hh.hearts, (player.x + hh.heroX) * 0.5, hh.heroY - 24, Math.random() > 0.5 ? "#f8bcc8" : "#fad672");
          if (hh.lineTimer <= 0) {
            const lines = [
              "Not letting go till this pier runs out.",
              "Way better than walking solo, right?",
              "Look how quiet the water gets when we slow down.",
              "Best part of the whole valley is right here.",
            ];
            hh.line = lines[hh.lineIdx % lines.length];
            hh.lineIdx += 1;
            hh.lineTimer = 3.6;
          }
        }
      }
    }
  }

  // === 1. BREAKING BRIDGE RUN ===
  const br = cm.bridge;
  if (br.heroLineTimer > 0) br.heroLineTimer = Math.max(0, br.heroLineTimer - dt);
  stepEffects(br, dt, 180);
  if (!br.done && !br.active && player.x >= BRIDGE_RUN.x0 - 8 && player.x <= BRIDGE_RUN.x1 - 30) {
    br.active = true;
    br.heroX = Math.max(BRIDGE_RUN.x0, player.x - 16);
    br.heroLine = "Run with me! Those planks sound sketchy!";
    br.heroLineTimer = 2.8;
    audio?.playBridgeCrack?.();
    helpers?.addShake?.(0.18, 2.0);
  }
  if (br.active) {
    if (br.catching) {
      br.catchT += dt;
      const u = Math.min(1, br.catchT / 0.92);
      const ease = u * u * (3 - 2 * u);
      const prevHX = br.heroX;
      player.x = 3478 + (3520 - 3478) * ease;
      const dip = u < 0.25 ? Math.sin((u / 0.25) * Math.PI) * 14 : 0;
      const arc = u >= 0.2 ? -Math.sin(((u - 0.2) / 0.8) * Math.PI) * 24 : 0;
      player.y = BRIDGE_RUN.groundY + dip + arc;
      player.vx = 0;
      player.vy = 0;
      player.onGround = u >= 1;
      br.heroX = 3482 + (3552 - 3482) * ease;
      br.heroY = BRIDGE_RUN.groundY - Math.sin(u * Math.PI) * 12;
      if (Math.abs(br.heroX - prevHX) > 0.3 && Math.random() < 0.65) {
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
        br.heroLine = "Phew! Keep sprinting east - almost across!";
        br.heroLineTimer = 2.2;
      }
    } else {
      const prevHX = br.heroX;
      const targetHeroX = Math.min(BRIDGE_RUN.x1 + 14, player.x + 36);
      br.heroX += (targetHeroX - br.heroX) * Math.min(1, dt * 6.5);
      br.heroY = BRIDGE_RUN.groundY;
      if (Math.abs(br.heroX - prevHX) > 1.2 && Math.random() < 0.28) {
        br.heroTrail.push({ x: br.heroX, y: br.heroY, frame: 0, dir: 1, life: 0, maxLife: 0.16 });
      }
      for (const pl of br.planks) {
        if (!pl.fallen && player.x > pl.x + pl.w * 0.36) {
          pl.crackT += dt;
          if (pl.crackT >= 0.26) {
            pl.fallen = true;
            addParticles(br.bursts, pl.x + pl.w * 0.5, BRIDGE_RUN.groundY, 8, "#c89442", "splinter");
            addParticles(br.bursts, pl.x + pl.w * 0.5, BRIDGE_RUN.groundY + 2, 5, "#f7ecd8", "dust");
            audio?.playBridgeCrack?.();
            helpers?.addShake?.(0.14, 2.0);
          }
        }
        if (pl.fallen) {
          pl.dropY = Math.min(96, pl.dropY + 195 * dt);
          pl.rot += pl.rotVel * dt;
        }
      }
      if (!br.catchTriggered && player.x >= 3476 && player.x <= 3502) {
        br.catchTriggered = true;
        br.catching = true;
        br.ropeSnapped = true;
        br.catchT = 0;
        br.heroLine = "GOTCHA! Hold my hand - not dropping you today!";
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
      if (player.x >= BRIDGE_RUN.x1 - 4) {
        br.active = false;
        br.done = true;
        br.heroLine = "Heart rate officially maxed out. Orchard ahead!";
        br.heroLineTimer = 3.2;
        addParticles(br.bursts, player.x, BRIDGE_RUN.groundY - 18, 20, "#fad672", "spark");
        addRing(br.rings, player.x, BRIDGE_RUN.groundY - 14, 42, "#fad672");
        audio?.playVictorySwell?.();
        helpers?.onZoom?.(0.072, 0.72, player.x, BRIDGE_RUN.groundY - 24);
        helpers?.triggerMagicCleanse?.(player.x, player.y, "BRIDGE CLEARED!", true);
        helpers?.onMomentWin?.("bridge");
      }
    }
  }

  // === 2. CHAOTIC TEA-TRAY BALANCE RUN ===
  const tea = cm.tea;
  if (tea.heroLineTimer > 0) tea.heroLineTimer = Math.max(0, tea.heroLineTimer - dt);
  stepEffects(tea, dt, 150);
  for (let i = tea.droplets.length - 1; i >= 0; i--) {
    const dr = tea.droplets[i];
    dr.life += dt; dr.x += dr.vx * dt; dr.y += dr.vy * dt; dr.vy += 170 * dt;
    if (dr.life >= 0.55) tea.droplets.splice(i, 1);
  }
  if (tea.active) {
    const prevHX = tea.heroX;
    const targetHeroX = Math.min(TEA_RUN.x1 + 16, player.x + 38);
    tea.heroDir = targetHeroX >= tea.heroX ? 1 : -1;
    tea.heroX += (targetHeroX - tea.heroX) * Math.min(1, dt * 6.0);
    if (Math.abs(tea.heroX - prevHX) > 1.0 && Math.random() < 0.28) {
      tea.heroTrail.push({ x: tea.heroX, y: TEA_RUN.groundY, frame: Math.floor(performance.now() * 0.011) % 2, dir: tea.heroDir, life: 0, maxLife: 0.16 });
    }
    tea.tilt += (Math.sin(performance.now() * 0.0046) * 0.52 - player.vx * 0.0022 - tea.tilt) * Math.min(1, dt * 4.2);
    tea.heroTilt = Math.sin(performance.now() * 0.0085) * 0.36;
    if (Math.random() < 0.24) {
      tea.droplets.push({ x: tea.heroX + tea.heroDir * 12, y: TEA_RUN.groundY - 26, vx: -tea.heroDir * (14 + Math.random() * 18), vy: -18 - Math.random() * 18, life: 0 });
    }
    tea.heroBanterCd -= dt;
    if (tea.heroBanterCd <= 0 && !tea.popCup) {
      tea.heroBanterCd = 3.0;
      const lines = [
        "My saucer literally just tried to orbit Saturn!",
        "Steady steps... okay maybe slightly faster!",
        "Don't spill! We promised extra masala chai!",
      ];
      tea.heroLine = lines[tea.heroBanterIdx % lines.length];
      tea.heroBanterIdx += 1;
      tea.heroLineTimer = 2.4;
    }
    tea.popCd -= dt;
    if (!tea.popCup && tea.popCd <= 0 && tea.cupsLeft > 0) {
      tea.popCd = 2.5;
      tea.popCup = { xOff: (Math.random() > 0.5 ? 1 : -1) * 12, yOff: -34, vy: -102, rot: 0, life: 0, trail: [] };
      audio?.playNoteRing?.(2);
    }
    if (tea.popCup) {
      tea.popCup.life += dt;
      tea.popCup.vy += 155 * dt;
      tea.popCup.yOff += tea.popCup.vy * dt;
      tea.popCup.rot += dt * 11;
      tea.popCup.trail.push({ x: player.x + tea.popCup.xOff, y: player.y + tea.popCup.yOff });
      if (tea.popCup.trail.length > 8) tea.popCup.trail.shift();
      if (Math.random() < 0.45) {
        tea.droplets.push({ x: player.x + tea.popCup.xOff, y: player.y + tea.popCup.yOff, vx: (Math.random() - 0.5) * 32, vy: -16, life: 0 });
      }
      if (tea.popCup.yOff >= -6 || tea.popCup.life >= 1.28) {
        addParticles(tea.bursts, player.x + tea.popCup.xOff, player.y - 6, 10, "#c9ebf2", "spark");
        tea.cupsLeft = Math.max(1, tea.cupsLeft - 1);
        tea.popCup = null;
        tea.heroLine = "Whoops, spilled one! Still carrying the rest!";
        tea.heroLineTimer = 2.0;
        helpers?.onZoom?.(0.05, 0.36, player.x, player.y - 16);
      }
    }
    if (player.x >= TEA_RUN.x1 - 4) {
      tea.active = false;
      tea.done = true;
      tea.popCup = null;
      tea.heroLine = `Made it! ${tea.cupsLeft}/3 cups intact - absolute legends!`;
      tea.heroLineTimer = 3.8;
      addParticles(tea.bursts, player.x, TEA_RUN.groundY - 26, 26, "#fad672", "confetti");
      addRing(tea.rings, player.x, TEA_RUN.groundY - 18, 44, "#fad672");
      audio?.playVictorySwell?.();
      helpers?.onZoom?.(0.08, 0.78, player.x, TEA_RUN.groundY - 24);
      helpers?.triggerMagicCleanse?.(player.x, player.y, "TEA SERVED!", true);
      helpers?.onMomentWin?.("tea");
    }
  }

  // === 3. RHYTHM LANTERN TOSS ===
  const lt = cm.lantern;
  if (lt.heroLineTimer > 0) lt.heroLineTimer = Math.max(0, lt.heroLineTimer - dt);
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
      if (fl.x > 13380) fl.x = 12948;
      if (fl.trail.length) fl.trail.shift();
    }
  }
  if (lt.active) {
    player.vx = 0;
    lt.ringU += lt.ringDir * 0.92 * dt;
    if (lt.ringU >= 1.04) lt.ringU = 0.08;
  } else if (!lt.done && Math.abs(player.x - LANTERN_TOSS.spotX) < 130) {
    // Always keep R. clearly visible side by side instead of overlapping behind Poppy!
    const desired = keepHeroClearOfPoppy(LANTERN_TOSS.spotX - 38, player.x, 36, 12756, 12910);
    lt.heroX += (desired - lt.heroX) * Math.min(1, dt * 8.0);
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
  // Outlined ornate brass tray
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(-15, -1, 30, 5);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(-14, 0, 28, 3);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(-13, 0, 26, 1);
  for (let c = 0; c < cupCount; c++) {
    const ux = -10 + c * 8;
    // Porcelain cup w/ handle & chai rim
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ux - 1, -7, 7, 7);
    ctx.fillRect(ux + 5, -5, 2, 3);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(ux, -6, 5, 5);
    ctx.fillStyle = "#c89442";
    ctx.fillRect(ux, -6, 5, 1);
    // Curling rising steam ribbon
    const sp = (time * 2.2 + c * 0.4) % 1;
    const stX = Math.round(ux + 2 + Math.sin(time * 6 + c * 2) * 1.5);
    ctx.globalAlpha = Math.max(0, (1 - sp) * 0.72);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(stX, Math.round(-9 - sp * 10), 2, 2);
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

function drawRBandaidIfEarned(ctx, hasRBandaid) {
  if (!hasRBandaid) return;
  ctx.fillStyle = "#f2c6a0";
  ctx.fillRect(3, -25, 5, 3);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(5, -24, 1, 1);
}

export function drawCoopMoments(ctx, cm, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText, hideHero = false, hasRBandaid = false) {
  if (!cm) return;
  const actSheet = imgs.companionAction || imgs.companion;
  const useAct = Boolean(imgs.companionAction);

  // 0) Synced Hand-Holding Stroll (glowing clasped hands + lockstep walk + floating hearts!)
  const hh = cm.handHold;
  if (hh && !hideHero && !cm.lantern.active) {
    const inShore = cm.lantern.done && player.x >= 12748 && player.x <= 12940 && Math.abs(player.y - 208) < 26;
    const inPier = player.x >= 14020 && player.x <= 14360 && Math.abs(player.y - 192) < 26;
    if (hh.active || inShore || inPier) {
      const hx = Math.round(hh.heroX - camX);
      const hy = Math.round(hh.heroY);
      const px = Math.round(player.x - camX);
      const py = Math.round(player.y);
      if (hh.active) {
        // Warm glowing linked-hands bridge & golden clasp between R. and Poppy!
        const mx = Math.round((hx + px) * 0.5);
        const my = Math.round(Math.min(hy, py) - 18 + Math.sin(time * (hh.heroMoving ? 10 : 3)) * 1.5);
        const glow = ctx.createRadialGradient(mx, my, 2, mx, my, 15);
        glow.addColorStop(0, "rgba(250, 214, 114, 0.52)");
        glow.addColorStop(0.55, "rgba(248, 188, 200, 0.28)");
        glow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(mx - 18, my - 18, 36, 36);
        ctx.strokeStyle = "#1b1224";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(hx + (px >= hx ? 6 : -6), hy - 18); ctx.lineTo(mx, my); ctx.lineTo(px + (hx >= px ? 4 : -4), py - 18); ctx.stroke();
        ctx.strokeStyle = "#f2c6a0";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hx + (px >= hx ? 6 : -6), hy - 18); ctx.lineTo(mx, my); ctx.lineTo(px + (hx >= px ? 4 : -4), py - 18); ctx.stroke();
        ctx.fillStyle = "#fad672"; ctx.fillRect(mx - 1, my - 1, 2, 2);
      }
      if (actSheet && (hh.active || inPier || inShore)) {
        const fi = hh.heroMoving ? (Math.floor(time * 8) % 2) : (hh.active ? 10 : 0);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(hh.active ? hh.heroDir : (player.x >= hh.heroX ? 1 : -1), 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid);
        ctx.restore();
      }
      if (!hh.active && Math.abs(player.x - hh.heroX) < 62) {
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

  // 1) Breaking Bridge Run w/ cedar posts, snapping hemp ropes, spinning planks & R. lunge catch!
  const br = cm.bridge;
  const brLeft = Math.round(BRIDGE_RUN.x0 - camX);
  if (brLeft < virtualW + 100 && brLeft > -260) {
    const postL = Math.round(BRIDGE_RUN.x0 + 4 - camX);
    const postR = Math.round(BRIDGE_RUN.x1 - 8 - camX);
    const ropeY = BRIDGE_RUN.groundY - 22;
    // Swaying double hemp guard-ropes (whip loose once snapped!)
    ctx.strokeStyle = "#1b1224";
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (!br.ropeSnapped) {
      ctx.moveTo(postL + 2, ropeY);
      ctx.quadraticCurveTo((postL + postR) * 0.5, ropeY + 6 + Math.sin(time * 3.8) * 2, postR + 2, ropeY);
    } else {
      ctx.moveTo(postL + 2, ropeY);
      ctx.quadraticCurveTo(postL + 28, ropeY + 22 + Math.sin(time * 9) * 3, postL + 52, ropeY + 18);
      ctx.moveTo(postR + 2, ropeY);
      ctx.quadraticCurveTo(postR - 26, ropeY + 18 + Math.cos(time * 8) * 3, postR - 46, ropeY + 14);
    }
    ctx.stroke();
    ctx.strokeStyle = "#c89442";
    ctx.lineWidth = 1;
    ctx.stroke();
    // Cedar anchor posts
    for (const px of [postL, postR]) {
      ctx.fillStyle = "#1b1224"; ctx.fillRect(px - 1, BRIDGE_RUN.groundY - 28, 8, 30);
      ctx.fillStyle = "#6e4622"; ctx.fillRect(px, BRIDGE_RUN.groundY - 27, 6, 28);
      ctx.fillStyle = "#c89442"; ctx.fillRect(px + 1, BRIDGE_RUN.groundY - 26, 2, 24);
      ctx.fillStyle = "#fad672"; ctx.fillRect(px + 1, BRIDGE_RUN.groundY - 24, 2, 2);
    }
    // Spinning cracked timber planks
    for (const pl of br.planks) {
      const shake = pl.crackT > 0 && !pl.fallen ? Math.round(Math.sin(time * 54) * 1.8) : 0;
      const cx = Math.round(pl.x + pl.w * 0.5 - camX) + shake;
      const cy = Math.round(BRIDGE_RUN.groundY - 1 + pl.dropY);
      ctx.save();
      ctx.translate(cx, cy);
      if (pl.fallen) ctx.rotate(pl.rot);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-pl.w * 0.5 - 1, -4, pl.w + 2, 8);
      ctx.fillStyle = pl.crackT > 0 ? "#c89442" : "#864f3b";
      ctx.fillRect(-pl.w * 0.5, -3, pl.w, 6);
      ctx.fillStyle = "#c89442";
      ctx.fillRect(-pl.w * 0.5, -3, pl.w, 2);
      ctx.fillStyle = "#1b1224";
      if (pl.crackT > 0.08) ctx.fillRect(-1, -3, 2, 6);
      ctx.restore();
    }
    if (!hideHero && (!br.done || Math.abs(player.x - br.heroX) < 120)) {
      if (actSheet) {
        for (const tr of br.heroTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.36;
          ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
          ctx.drawImage(actSheet, (useAct ? tr.frame : 1) * 48, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }
      }
      const hx = Math.round(br.heroX - camX);
      const hy = Math.round(br.heroY);
      if (br.catching) {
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
      const fi = br.catching ? (br.catchT < 0.35 ? 8 : 6) : br.active ? (Math.floor(time * 12) % 2) : (Math.sin(time * 2.5) > 0.2 ? 10 : 0);
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, hy);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid);
        ctx.restore();
      }
      if (!br.active && !br.done && Math.abs(player.x - br.heroX) < 76) {
        drawWorldPrompt(br.heroX, br.heroY - 50, "BRIDGE RUN ->", 3);
      }
      if (activeBubbles && br.heroLine && br.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: br.heroLine, screenX: hx, headY: br.heroY - 60, dist: 0, priority: -2 });
      }
    }
    drawSharedEffects(ctx, br, camX, drawPixelText);
  }

  // 2) Chaotic Tea-Tray Balance Run w/ ornate brass trays, steaming porcelain cups & frantic R.!
  const tea = cm.tea;
  const teaLeft = Math.round(TEA_RUN.x0 - camX);
  if (teaLeft < virtualW + 120 && teaLeft > -360) {
    // Fluttering finish pennant flag
    const fx = Math.round(TEA_RUN.x1 - camX);
    const wave = Math.round(Math.sin(time * 6) * 2);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(fx - 1, TEA_RUN.groundY - 42, 4, 42);
    ctx.fillStyle = "#6e4622"; ctx.fillRect(fx, TEA_RUN.groundY - 41, 2, 40);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(fx + 1, TEA_RUN.groundY - 40, 14, 10);
    ctx.fillStyle = "#fad672"; ctx.fillRect(fx + 2, TEA_RUN.groundY - 39, 12, 8);
    ctx.fillStyle = "#d83e3b"; ctx.fillRect(fx + 10, TEA_RUN.groundY - 39 + (wave > 0 ? 1 : 0), 4, 4);

    if (!hideHero && (tea.active || !tea.done || Math.abs(player.x - tea.heroX) < 120)) {
      if (actSheet) {
        for (const tr of tea.heroTrail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.30;
          ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
          ctx.scale(tr.dir, 1);
          ctx.drawImage(actSheet, (useAct ? tr.frame : 1) * 48, 0, 48, 48, -24, -42, 48, 48);
          ctx.restore();
        }
      }
      const hx = Math.round(tea.heroX - camX);
      const bob = tea.active ? Math.round(Math.abs(Math.sin(time * 12)) * -3) : 0;
      const fi = tea.active ? (Math.floor(time * 12) % 2) : (tea.done ? 10 : 0);
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, TEA_RUN.groundY + bob);
        ctx.scale(tea.heroDir, 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid);
        drawBrassTrayAndCups(ctx, 11, -24, tea.active ? tea.heroTilt : 0, 2, time);
        // Comic sky-blue sweat-drop flying off frantic R.'s forehead!
        if (tea.active) {
          const swY = Math.round(-36 + Math.sin(time * 14) * 3);
          ctx.fillStyle = "#1b1224"; ctx.fillRect(-10, swY - 1, 4, 6);
          ctx.fillStyle = "#c9ebf2"; ctx.fillRect(-9, swY, 2, 4);
        }
        ctx.restore();
      }
      if (!tea.active && !tea.done && Math.abs(player.x - TEA_RUN.waitHeroX) < 58) {
        drawWorldPrompt(TEA_RUN.waitHeroX, TEA_RUN.groundY - 52, "E TEA RUN", 4);
      }
      if (activeBubbles && tea.heroLine && tea.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: tea.heroLine, screenX: hx, headY: TEA_RUN.groundY - 62, dist: 0, priority: -2 });
      }
    }
    if (tea.active) {
      const shown = tea.popCup ? Math.max(0, tea.cupsLeft - 1) : tea.cupsLeft;
      drawBrassTrayAndCups(ctx, Math.round(player.x - camX), Math.round(player.y - 34), tea.tilt, shown, time);
      // Flying tea droplets
      for (const dr of tea.droplets) {
        ctx.globalAlpha = Math.max(0, 1 - dr.life / 0.55);
        ctx.fillStyle = "#c89442";
        ctx.fillRect(Math.round(dr.x - camX), Math.round(dr.y), 2, 2);
      }
      ctx.globalAlpha = 1;
      // Spinning airborne porcelain teacup w/ curved motion trail!
      if (tea.popCup) {
        for (let ti = 0; ti < tea.popCup.trail.length; ti++) {
          const tp = tea.popCup.trail[ti];
          ctx.globalAlpha = ((ti + 1) / tea.popCup.trail.length) * 0.42;
          ctx.fillStyle = "#fad672";
          ctx.fillRect(Math.round(tp.x - camX) - 1, Math.round(tp.y) - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
        const cx = Math.round(player.x + tea.popCup.xOff - camX);
        const cy = Math.round(player.y + tea.popCup.yOff);
        ctx.fillStyle = `rgba(250, 214, 114, ${(0.34 + Math.sin(time * 18) * 0.14).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tea.popCup.rot);
        ctx.fillStyle = "#1b1224"; ctx.fillRect(-4, -4, 8, 8); ctx.fillRect(3, -2, 2, 4);
        ctx.fillStyle = "#fff4e2"; ctx.fillRect(-3, -3, 6, 6);
        ctx.fillStyle = "#c89442"; ctx.fillRect(-3, -3, 6, 1);
        ctx.restore();
        if (drawPixelText) {
          const lbl = "[E/SPC] CUP!";
          const lw = lbl.length * 4 + 8;
          const lx = Math.round(cx - lw * 0.5);
          const ly = Math.round(cy - 22);
          ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
          ctx.fillRect(lx, ly, lw, 9);
          ctx.strokeStyle = "#fad672";
          ctx.lineWidth = 1;
          ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, 8);
          drawPixelText(ctx, lx + 4, ly + 2, lbl, "#fad672", "#1b1224");
        }
      }
    }
    drawSharedEffects(ctx, tea, camX, drawPixelText);
  }

  // 3) Rhythm Lantern Toss Together w/ swaying silk tassels, water reflections & starburst timing ring!
  const lt = cm.lantern;
  const ltCenter = Math.round(LANTERN_TOSS.spotX - camX);
  if (ltCenter > -280 && ltCenter < virtualW + 520) {
    if (!tea.active && !tea.done && Math.abs(player.x - tea.heroX) < 120) {
    tea.heroX = keepHeroClearOfPoppy(TEA_RUN.waitHeroX, player.x, 34, 10396, 10520);
  }
  if (!lt.done && !hideHero && (lt.active || Math.abs(player.x - lt.heroX) < 120)) {
      const hx = Math.round(lt.heroX - camX);
      const fi = lt.tossAnimT > 0.25 ? 3 : lt.tossAnimT > 0 ? 10 : lt.active ? 7 : lt.done ? 10 : 0;
      const heaveY = lt.tossAnimT > 0.15 ? -3 : 0;
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, LANTERN_TOSS.groundY + heaveY);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid);
        ctx.restore();
      }
      if (!lt.active && !lt.done && Math.abs(player.x - LANTERN_TOSS.spotX) < 64) {
        drawWorldPrompt(LANTERN_TOSS.spotX, LANTERN_TOSS.groundY - 56, "E TOSS LANTERNS", 4);
      }
      if (activeBubbles && lt.heroLine && lt.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: lt.heroLine, screenX: hx, headY: LANTERN_TOSS.groundY - 62, dist: 0, priority: -2 });
      }
    }
    if (lt.active) {
      const rx = Math.round((lt.heroX + player.x) * 0.5 + 8 - camX);
      const ry = LANTERN_TOSS.groundY - 40;
      const targetR = 12;
      const curR = Math.round(targetR + (1 - lt.ringU) * 26);
      const inSweet = lt.ringU >= 0.58 && lt.ringU <= 0.90;
      // Compass-tick converging ring!
      ctx.strokeStyle = inSweet ? "#fad672" : "#f8bcc8";
      ctx.lineWidth = inSweet ? 2.5 : 1.5;
      ctx.beginPath(); ctx.arc(rx, ry, Math.max(8, curR), 0, Math.PI * 2); ctx.stroke();
      for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
        const tx = Math.round(rx + Math.cos(ang) * Math.max(8, curR));
        const ty = Math.round(ry + Math.sin(ang) * Math.max(8, curR));
        ctx.fillStyle = inSweet ? "#fff4e2" : "#fad672";
        ctx.fillRect(tx - 1, ty - 1, 3, 3);
      }
      ctx.strokeStyle = "rgba(255, 244, 226, 0.78)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(rx, ry, targetR, 0, Math.PI * 2); ctx.stroke();
      drawOutlinedLantern(ctx, rx, ry, time, 0, inSweet, 1.0);
      if (drawPixelText) {
        const lbl = `${lt.launched}/${LANTERN_TOSS.total} [E/SPACE]`;
        const lw = lbl.length * 4 + 8;
        const lx = Math.round(rx + 22);
        const ly = Math.round(ry - 4);
        ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
        ctx.fillRect(lx, ly, lw, 9);
        ctx.strokeStyle = inSweet ? "#fad672" : "#f8bcc8";
        ctx.lineWidth = 1;
        ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, 8);
        drawPixelText(ctx, lx + 4, ly + 2, lbl, inSweet ? "#fad672" : "#fff4e2", "#1b1224");
      }
    }
    for (const fl of lt.floatingLanterns) {
      // Shimmering vertical water reflection across Starlight Mirror Lake!
      if (fl.x >= 12944 && fl.x <= 13392) {
        const rx = Math.round(fl.x - camX + Math.sin(fl.ph) * 4);
        ctx.fillStyle = fl.gold ? "rgba(250, 214, 114, 0.24)" : "rgba(248, 188, 200, 0.20)";
        for (let wy = 216; wy <= 238; wy += 4) {
          const rw = Math.max(2, 8 - Math.round((wy - 216) * 0.2));
          ctx.fillRect(rx - rw * 0.5 + Math.round(Math.sin(time * 5 + wy) * 1.5), wy, rw, 2);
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
      drawOutlinedLantern(ctx, Math.round(fl.x - camX + Math.sin(fl.ph) * 4), Math.round(fl.y + Math.cos(fl.ph * 1.3) * 2), time, fl.ph, fl.gold, 1.0);
    }
    drawSharedEffects(ctx, lt, camX, drawPixelText);
  }
}
