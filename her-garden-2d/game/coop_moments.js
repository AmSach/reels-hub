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

export const BRIDGE_RUN = {
  x0: 3412,
  x1: 3656,
  groundY: 192,
  plankCount: 12,
  waitHeroX: 3418,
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
      catchFromX: 3528,
      catchFromY: BRIDGE_RUN.groundY,
      catchHeroFromX: 3560,
      ropeSnapped: false,
      landBurstDone: false,
      heroX: BRIDGE_RUN.waitHeroX,
      heroY: BRIDGE_RUN.groundY,
      heroMoving: false,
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
      exitTimer: 0,
      exited: false,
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

export function interactCoopMoments(cm, player, audio, helpers) {
  if (!cm) return false;

  // 0) Toggle synced Hand-Holding Stroll with R. at Mirror Lake shore or Wishing Tree / Forever Pier!
  const hh = cm.handHold;
  if (hh && !cm.bridge.active && !cm.tea.active && !cm.lantern.active) {
    const inShore = cm.lantern.done && player.x >= 12752 && player.x <= 12934 && Math.abs(player.y - 208) < 24;
    const inPier = player.x >= 14020 && player.x <= 14350 && Math.abs(player.y - 192) < 24;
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
      hh.heroX = keepHeroClearOfPoppy(hh.heroX, player.x, 30, inPier ? 13960 : 12756, inPier ? 14340 : 12930);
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
    lt.heroLine = "Cup your hands under the paper with me - watch it catch.";
    lt.heroLineTimer = 2.4;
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
  lt.heroLine = "Look at them shimmer out across the lake together.";
  lt.heroLineTimer = 3.2;
}

export function stepCoopMoments(cm, dt, player, audio, helpers, camX = null, virtualW = 640) {
  if (!cm) return;

  // === 0. SYNCED HAND-HOLDING STROLLS (Mirror Lake shore & Wishing Tree / Forever Pier) ===
  const hh = cm.handHold;
  if (hh) {
    if (hh.lineTimer > 0) hh.lineTimer = Math.max(0, hh.lineTimer - dt);
    stepEffects(hh, dt, 24);
    const inShore = cm.lantern.done && player.x >= 12748 && player.x <= 12940 && Math.abs(player.y - 208) < 26;
    const inPier = player.x >= 14020 && player.x <= 14360 && Math.abs(player.y - 192) < 26;
    if (!hh.active) {
      if (inPier) {
        if (hh.zone !== "pier") {
          hh.zone = "pier";
          hh.heroY = 192;
          hh.heroX = keepHeroClearOfPoppy(14212, player.x, 36, 14030, 14330);
        } else {
          const desired = keepHeroClearOfPoppy(hh.heroX, player.x, 34, 14030, 14330);
          hh.heroX += (desired - hh.heroX) * Math.min(1, dt * 6.0);
        }
      } else if (inShore) {
        if (hh.zone !== "shore") {
          hh.zone = "shore";
          hh.heroY = 208;
          hh.heroX = keepHeroClearOfPoppy(12800, player.x, 36, 12756, 12926);
        } else {
          const desired = keepHeroClearOfPoppy(hh.heroX, player.x, 34, 12756, 12926);
          hh.heroX += (desired - hh.heroX) * Math.min(1, dt * 6.0);
        }
      }
    } else {
      const bounds = hh.zone === "pier" ? [13960, 14348, 192] : [12756, 12936, 208];
      if (player.x < bounds[0] - 20 || player.x > bounds[1] + 20 || Math.abs(player.y - bounds[2]) > 34) {
        hh.active = false;
      } else {
        const walking = Math.abs(player.vx) > 8;
        const prev = hh.heroX;
        if (walking) {
          // While strolling, walk side-by-side in lockstep holding hands!
          const side = player.facing >= 0 ? -1 : 1;
          const targetX = Math.max(bounds[0], Math.min(bounds[1], player.x + side * 30));
          hh.heroX += (targetX - hh.heroX) * Math.min(1, dt * 10.0);
          hh.heroDir = player.facing >= 0 ? 1 : -1;
        } else {
          // When paused holding hands, stay put and turn BOTH characters to face each other!
          const gap = player.x - hh.heroX;
          if (Math.abs(gap) < 28) {
            const desiredX = Math.max(bounds[0], Math.min(bounds[1], player.x + (gap >= 0 ? -30 : 30)));
            hh.heroX += (desiredX - hh.heroX) * Math.min(1, dt * 8.0);
          }
          hh.heroDir = player.x >= hh.heroX ? 1 : -1;
          player.facing = hh.heroX >= player.x ? 1 : -1;
        }
        hh.heroY = bounds[2];
        hh.heroMoving = Math.abs(hh.heroX - prev) > 0.25 || walking;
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
      const u = Math.min(1, br.catchT / 0.92);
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
      br.heroMoving = Math.abs(br.heroX - prevHX) > 0.2;
      br.heroDir = 1;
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
      const targetHeroX = Math.min(BRIDGE_RUN.x1 - 2, player.x + 36);
      br.heroX += (targetHeroX - br.heroX) * Math.min(1, dt * 6.5);
      br.heroY = BRIDGE_RUN.groundY;
      br.heroMoving = Math.abs(br.heroX - prevHX) > 0.35;
      br.heroDir = br.heroMoving ? (br.heroX >= prevHX ? 1 : -1) : (player.x < br.heroX ? -1 : 1);
      if (Math.abs(br.heroX - prevHX) > 1.2 && Math.random() < 0.28) {
        br.heroTrail.push({ x: br.heroX, y: br.heroY, frame: 0, dir: 1, life: 0, maxLife: 0.16 });
      }
      for (const pl of br.planks) {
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
        br.heroLine = "GOTCHA! Hold my hand - not dropping you over that canyon!";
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
        br.exitTimer = 0;
        br.heroMoving = false;
        br.heroDir = -1;
        br.heroLine = "Heart rate maxed! Running ahead to check the Orchard & Tea Shop - catch up!";
        br.heroLineTimer = 2.6;
        addParticles(br.bursts, player.x, BRIDGE_RUN.groundY - 18, 20, "#fad672", "spark");
        addRing(br.rings, player.x, BRIDGE_RUN.groundY - 14, 42, "#fad672");
        audio?.playVictorySwell?.();
        helpers?.onZoom?.(0.072, 0.72, player.x, BRIDGE_RUN.groundY - 24);
        helpers?.triggerMagicCleanse?.(player.x, player.y, "CANYON CROSSED!", true);
        helpers?.onMomentWin?.("bridge");
      }
    }
  } else if (br.done && !br.exited) {
    // R. lingers briefly to wave & tell Poppy where he's headed, then sprints east off-screen!
    br.exitTimer = (br.exitTimer || 0) + dt;
    if (br.exitTimer >= 1.6) {
      const prevHX = br.heroX;
      br.heroDir = 1;
      br.heroX += 168 * dt;
      br.heroMoving = true;
      br.heroY = BRIDGE_RUN.groundY - Math.abs(Math.sin(br.exitTimer * 13)) * 2.0;
      if (Math.abs(br.heroX - prevHX) > 0.8 && Math.random() < 0.45) {
        br.heroTrail.push({ x: br.heroX, y: br.heroY, frame: Math.floor(br.exitTimer * 12) % 2, dir: 1, life: 0, maxLife: 0.22 });
      }
      const offRight = camX !== null ? (br.heroX - camX > virtualW + 48) : (br.heroX > player.x + 420);
      if (offRight || br.exitTimer >= 5.6) br.exited = true;
    } else {
      br.heroMoving = false;
      br.heroDir = player.x < br.heroX ? -1 : 1;
    }
  } else if (br.done && Math.abs(player.x - 3534) > 260) {
    // Repair bridge timber softly once Poppy leaves the valley so backtracking east/west never softlocks!
    if (br.planks.some((pl) => pl.fallen)) {
      br.planks = makeBridgePlanks();
      br.ropeSnapped = false;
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
    if (player.x < TEA_RUN.x0 - 96) {
      tea.active = false;
      tea.popCup = null;
      tea.heroX = TEA_RUN.waitHeroX;
      tea.heroLine = "";
      tea.heroLineTimer = 0;
      tea.cupsLeft = 3;
      tea.cupsCaught = 0;
      tea.tilt = 0;
    } else {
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
      tea.droplets.push({ x: tea.heroX + tea.heroDir * 12, y: TEA_RUN.groundY - 18, vx: -tea.heroDir * (14 + Math.random() * 18), vy: -18 - Math.random() * 18, life: 0 });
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
      tea.exitTimer = 0;
      tea.popCup = null;
      tea.heroLine = `Made it! ${tea.cupsLeft}/3 intact! Heading east to warm the Ruins lantern - meet me there!`;
      tea.heroLineTimer = 2.8;
      addParticles(tea.bursts, player.x, TEA_RUN.groundY - 26, 26, "#fad672", "confetti");
      addRing(tea.rings, player.x, TEA_RUN.groundY - 18, 44, "#fad672");
      audio?.playVictorySwell?.();
      helpers?.onZoom?.(0.08, 0.78, player.x, TEA_RUN.groundY - 24);
      helpers?.triggerMagicCleanse?.(player.x, player.y, "TEA SERVED!", true);
      helpers?.onMomentWin?.("tea");
    }
    }
  } else if (tea.done && !tea.exited) {
    // R. waves goodbye with a clear destination cue, then dashes east off-screen (zero vanish!).
    tea.exitTimer = (tea.exitTimer || 0) + dt;
    if (tea.exitTimer >= 1.8) {
      const prevHX = tea.heroX;
      tea.heroDir = 1;
      tea.heroX += 168 * dt;
      if (Math.abs(tea.heroX - prevHX) > 0.8 && Math.random() < 0.45) {
        tea.heroTrail.push({ x: tea.heroX, y: TEA_RUN.groundY, frame: Math.floor(tea.exitTimer * 12) % 2, dir: 1, life: 0, maxLife: 0.22 });
      }
      const offRight = camX !== null ? (tea.heroX - camX > virtualW + 48) : (tea.heroX > player.x + 440);
      if (offRight || tea.exitTimer >= 5.8) tea.exited = true;
    }
  } else if (!tea.active && !tea.done && Math.abs(player.x - tea.heroX) < 120) {
    const desired = keepHeroClearOfPoppy(TEA_RUN.waitHeroX, player.x, 34, 10396, 10520);
    tea.heroX += (desired - tea.heroX) * Math.min(1, dt * 8.0);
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
    player.facing = -1;
    lt.heroX += ((LANTERN_TOSS.spotX - 24) - lt.heroX) * Math.min(1, dt * 6.0);
    player.x += ((lt.poppyTargetX ?? LANTERN_TOSS.spotX + 20) - player.x) * Math.min(1, dt * 6.0);
    lt.seqT = (lt.seqT || 0) + dt;
    // Stage 0 -> 1: ignite lantern wick -> wish stamp silk ribbons!
    if (lt.stage === 0 && lt.seqT >= 2.2) {
      lt.stage = 1;
      lt.heroLine = "Make a quiet wish... I already know what mine is.";
      lt.heroLineTimer = 2.4;
      audio?.playNoteRing?.(3);
      addRing(lt.rings, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 28, 28, "#f8bcc8", 0.55);
      addParticles(lt.bursts, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 28, 12, "#f8bcc8", "spark");
    } else if (lt.stage === 1) {
      if (!lt.wishStamped && lt.seqT >= 3.2) {
        lt.wishStamped = true;
        audio?.playNoteRing?.(5);
        addHeart(lt.hearts, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 36, "#e85c6e");
        addParticles(lt.bursts, (lt.heroX + player.x) * 0.5, LANTERN_TOSS.groundY - 30, 14, "#fad672", "spark");
      }
      if (lt.seqT >= 4.4) {
        lt.stage = 2;
        lt.heroLine = "One, two... let's send it up together!";
        lt.heroLineTimer = 2.6;
      }
    } else if (lt.stage === 2 && !lt.released && lt.seqT >= 6.8) {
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
          cm.handHold.heroX = Math.max(12756, player.x - 32);
          cm.handHold.heroY = LANTERN_TOSS.groundY;
          cm.handHold.line = "Walk toward the Shrine together?";
          cm.handHold.lineTimer = 3.8;
        }
        helpers?.triggerMagicCleanse?.(player.x, player.y, "LANTERNS SENT!", true);
        helpers?.showWhisper?.("Five lanterns drift across Mirror Lake toward the Wishing Tree.", 4.4);
        helpers?.onMomentWin?.("lantern");
      }
    }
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
        drawRBandaidIfEarned(ctx, hasRBandaid, fi);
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

  // 1) Breaking Bridge Run over REAL DEEP VALLEY CHASM (3420..3648) w/ mist, towers, ropes & spinning planks!
  const br = cm.bridge;
  const brLeft = Math.round(BRIDGE_RUN.x0 - camX);
  if (brLeft < virtualW + 140 && brLeft > -360) {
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
    if (!hideHero && !br.exited) {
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
      const fi = br.catching
        ? (br.catchT < 0.35 ? 8 : 6)
        : br.heroMoving
          ? (Math.floor(time * 12) % 2)
          : (Math.sin(time * 2.5) > 0.2 ? 10 : 0);
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(br.heroDir || 1, 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, fi);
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

    if (!hideHero && (tea.active || !tea.exited)) {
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
      const bob = (tea.active || (tea.done && tea.exitTimer >= 1.8)) ? Math.round(Math.abs(Math.sin(time * 12)) * -3) : 0;
      const fi = (tea.active || (tea.done && tea.exitTimer >= 1.8)) ? (Math.floor(time * 12) % 2) : (tea.done ? 10 : 0);
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, TEA_RUN.groundY + bob);
        ctx.scale(tea.heroDir, 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, fi);
        // Outstretched coat arm reaching forward so the brass tray rests clearly in front of R.'s chest (zero face overlap!).
        ctx.fillStyle = "#1b1224"; ctx.fillRect(4, -18, 12, 5);
        ctx.fillStyle = "#3f7a85"; ctx.fillRect(5, -17, 10, 3);
        ctx.fillStyle = "#f2c6a0"; ctx.fillRect(14, -17, 3, 3);
        drawBrassTrayAndCups(ctx, 18, -15, tea.active ? tea.heroTilt : 0, 2, time);
        // Comic sky-blue sweat-drop flying off frantic R.'s forehead (clear of eyes/tray!).
        if (tea.active) {
          const swY = Math.round(-36 + Math.sin(time * 14) * 2.5);
          ctx.fillStyle = "#1b1224"; ctx.fillRect(9, swY - 1, 4, 6);
          ctx.fillStyle = "#c9ebf2"; ctx.fillRect(10, swY, 2, 4);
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
      const pDir = player.facing >= 0 ? 1 : -1;
      const px = Math.round(player.x - camX);
      const py = Math.round(player.y);
      // Outstretched sleeve holding brass tray cleanly in front of Poppy's hands (never slicing across her head!).
      ctx.fillStyle = "#1b1224"; ctx.fillRect(pDir > 0 ? px + 4 : px - 14, py - 18, 10, 5);
      ctx.fillStyle = "#f7ecd8"; ctx.fillRect(pDir > 0 ? px + 5 : px - 13, py - 17, 8, 3);
      ctx.fillStyle = "#f2c6a0"; ctx.fillRect(pDir > 0 ? px + 12 : px - 15, py - 17, 3, 3);
      drawBrassTrayAndCups(ctx, px + pDir * 17, py - 15, tea.tilt, shown, time);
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

  // 3) Cinematic Mirror Lake Lantern Release Together + drifting lake lanterns visible across Mirror Lake!
  const lt = cm.lantern;
  const ltCenter = Math.round(LANTERN_TOSS.spotX - camX);
  if (ltCenter > -280 && ltCenter < virtualW + 520) {
    if (!lt.done && !hideHero && !hideLanternWaitHero && (lt.active || Math.abs(player.x - lt.heroX) < 120)) {
      const hx = Math.round(lt.heroX - camX);
      const fi = lt.tossAnimT > 0.25 ? 3 : lt.tossAnimT > 0 ? 10 : lt.active ? 7 : lt.done ? 10 : 0;
      const heaveY = lt.tossAnimT > 0.15 ? -3 : 0;
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, LANTERN_TOSS.groundY + heaveY);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        drawRBandaidIfEarned(ctx, hasRBandaid, fi);
        ctx.restore();
      }
      if (!lt.active && !lt.done && Math.abs(player.x - LANTERN_TOSS.spotX) < 64) {
        drawWorldPrompt(LANTERN_TOSS.spotX, LANTERN_TOSS.groundY - 56, "E LIGHT LANTERNS", 4);
      }
      if (activeBubbles && lt.heroLine && lt.heroLineTimer > 0) {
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
    if (fl.x >= 12944 && fl.x <= 13392) {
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
