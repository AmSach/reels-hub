// Three Co-op Two-Person Action Moments with R. (pure flat 2D locked 48-color palette):
//   1. Breaking Bridge Run (Act II -> III, x = 3390..3576, groundY = 192):
//      Planks crack and fall behind you; R. catches Poppy mid-slip with zoom + hit-pause!
//   2. Chaotic Tea-Tray Balance Run (Act VI overlook, x = 10390..10680, groundY = 192):
//      Carry 3 wobbling masala chai cups beside R.; catch flying cups [E]/[Space]/Click!
//   3. Rhythm Lantern Toss Together (Act VIII shoreline, x = 12748..12912, groundY = 208):
//      Launch 5 glowing sky-lanterns over Mirror Lake on the golden timing ring!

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
    });
  }
  return planks;
}

export function createCoopMoments() {
  return {
    bridge: {
      active: false,
      done: false,
      catching: false,
      catchTriggered: false,
      catchT: 0,
      heroX: BRIDGE_RUN.waitHeroX,
      heroY: BRIDGE_RUN.groundY,
      heroLine: "",
      heroLineTimer: 0,
      planks: makeBridgePlanks(),
      bursts: [],
    },
    tea: {
      active: false,
      done: false,
      cupsLeft: 3,
      cupsCaught: 0,
      tilt: 0,
      tiltVel: 0,
      popCup: null, // null | { xOff, yOff, vy, life }
      popCd: 1.9,
      heroX: TEA_RUN.waitHeroX,
      heroDir: 1,
      heroLine: "",
      heroLineTimer: 0,
      heroBanterIdx: 0,
      heroBanterCd: 2.2,
      bursts: [],
    },
    lantern: {
      active: false,
      done: false,
      launched: 0,
      perfects: 0,
      ringU: 0, // 0..1 shrinking pulse; sweet spot 0.62..0.88
      ringDir: 1,
      heroX: LANTERN_TOSS.spotX - 24,
      heroLine: "",
      heroLineTimer: 0,
      floatingLanterns: [],
      popups: [],
    },
  };
}

function addSpark(list, x, y, count, color = "#fad672") {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 24 + Math.random() * 48;
    list.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 22,
      life: 0,
      maxLife: 0.48 + Math.random() * 0.35,
      color: i % 2 === 0 ? color : "#fff4e2",
    });
  }
}

export function isAnyCoopMomentExclusive(cm) {
  if (!cm) return false;
  return Boolean(cm.bridge.active || cm.tea.active || cm.lantern.active);
}

export function interactCoopMoments(cm, player, audio, helpers) {
  if (!cm) return false;

  // 1) Start or tap-catch during Chaotic Tea-Tray Run!
  const tea = cm.tea;
  if (!tea.done && !tea.active && Math.abs(player.x - TEA_RUN.waitHeroX) < 54 && Math.abs(player.y - TEA_RUN.groundY) < 28) {
    tea.active = true;
    tea.cupsLeft = 3;
    tea.cupsCaught = 0;
    tea.tilt = 0;
    tea.popCup = null;
    tea.popCd = 1.6;
    tea.heroX = player.x + 22;
    tea.heroLine = "Hold [A/D] steady & tap [E/Space] if a cup jumps!";
    tea.heroLineTimer = 3.2;
    audio?.playBell?.(1);
    helpers?.showWhisper?.("Tea-Tray Run! Keep moving east and catch flying cups [E/Space]!", 3.6);
    return true;
  }
  if (tea.active && tea.popCup) {
    tea.popCup = null;
    tea.cupsCaught += 1;
    tea.tilt *= 0.25;
    addSpark(tea.bursts, player.x, player.y - 34, 12, "#fad672");
    audio?.playCatchSnap?.();
    helpers?.onHitstop?.(0.055);
    helpers?.onZoom?.(0.06, 0.48, player.x, player.y - 20);
    helpers?.buzz?.([18, 22]);
    tea.heroLine = tea.cupsCaught >= 2
      ? "WHOA nice reflex! My saucer almost flew off!"
      : "Clean catch! Don't look at MY wobbling tray!";
    tea.heroLineTimer = 2.2;
    return true;
  }

  // 2) Start or hit timing ring during Rhythm Lantern Toss Together!
  const lt = cm.lantern;
  if (!lt.done && !lt.active && Math.abs(player.x - LANTERN_TOSS.spotX) < 58 && Math.abs(player.y - LANTERN_TOSS.groundY) < 28) {
    lt.active = true;
    lt.launched = 0;
    lt.perfects = 0;
    lt.ringU = 0.08;
    lt.ringDir = 1;
    lt.heroX = LANTERN_TOSS.spotX - 24;
    player.x = LANTERN_TOSS.spotX + 10;
    player.vx = 0;
    player.facing = 1;
    lt.heroLine = "Hit [E/Space] when the gold ring meets the lantern!";
    lt.heroLineTimer = 3.0;
    audio?.playBell?.(2);
    return true;
  }
  if (lt.active) {
    const perfect = lt.ringU >= 0.60 && lt.ringU <= 0.90;
    lt.launched += 1;
    if (perfect) lt.perfects += 1;
    lt.floatingLanterns.push({
      x: (lt.heroX + player.x) * 0.5 + 8,
      y: LANTERN_TOSS.groundY - 26,
      vx: 14 + lt.launched * 4 + (perfect ? 8 : 0),
      vy: 22 + (perfect ? 8 : 0),
      ph: lt.launched * 1.3,
      gold: perfect,
    });
    lt.popups.push({
      x: (lt.heroX + player.x) * 0.5 + 8,
      y: LANTERN_TOSS.groundY - 54,
      text: perfect ? "PERFECT!" : "GOOD!",
      color: perfect ? "#fad672" : "#f8bcc8",
      life: 0,
    });
    lt.ringU = 0.06;
    if (perfect) {
      audio?.playCatchSnap?.();
      audio?.playNoteRing?.(Math.min(7, lt.launched + 1));
      helpers?.onHitstop?.(0.05);
      helpers?.onZoom?.(0.065, 0.52, player.x, LANTERN_TOSS.groundY - 36);
      helpers?.buzz?.([18, 22]);
      lt.heroLine = lt.launched >= LANTERN_TOSS.total ? "Five glowing lanterns straight to the Wishing Tree!" : "Synced! Next one together!";
    } else {
      audio?.playNoteRing?.(Math.min(5, lt.launched));
      lt.heroLine = "Close enough, still pretty! Try catching the gold ring!";
    }
    lt.heroLineTimer = 2.0;

    if (lt.launched >= LANTERN_TOSS.total) {
      lt.active = false;
      lt.done = true;
      audio?.playVictorySwell?.();
      helpers?.onZoom?.(0.08, 0.85, LANTERN_TOSS.spotX + 24, LANTERN_TOSS.groundY - 46);
      helpers?.triggerMagicCleanse?.(player.x, player.y, "LANTERNS SENT!", true);
      helpers?.showWhisper?.("Five lanterns drift over Mirror Lake toward the Wishing Tree.", 4.4);
      helpers?.onMomentWin?.("lantern");
    }
    return true;
  }

  return false;
}

export function stepCoopMoments(cm, dt, player, audio, helpers) {
  if (!cm) return;

  // === 1. BREAKING BRIDGE RUN WITH R. ===
  const br = cm.bridge;
  if (br.heroLineTimer > 0) br.heroLineTimer = Math.max(0, br.heroLineTimer - dt);
  for (let i = br.bursts.length - 1; i >= 0; i--) {
    const p = br.bursts[i];
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
    if (p.life >= p.maxLife) br.bursts.splice(i, 1);
  }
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
      const u = Math.min(1, br.catchT / 0.85);
      const ease = u * u * (3 - 2 * u);
      player.x = 3478 + (3518 - 3478) * ease;
      player.y = BRIDGE_RUN.groundY + (1 - Math.sin(u * Math.PI)) * 0 - Math.sin(u * Math.PI) * 18 + (u < 0.28 ? 14 * (1 - u / 0.28) : 0);
      player.vx = 0;
      player.vy = 0;
      player.onGround = u >= 1;
      br.heroX = 3482 + (3536 - 3482) * ease;
      if (u >= 1) {
        br.catching = false;
        br.heroLine = "Phew! Keep sprinting east - almost across!";
        br.heroLineTimer = 2.2;
      }
    } else {
      const targetHeroX = Math.min(BRIDGE_RUN.x1 + 12, player.x + 26);
      br.heroX += (targetHeroX - br.heroX) * Math.min(1, dt * 6.5);
      // Crack & drop each plank behind Poppy!
      for (const pl of br.planks) {
        if (!pl.fallen && player.x > pl.x + pl.w * 0.4) {
          pl.crackT += dt;
          if (pl.crackT >= 0.28) {
            pl.fallen = true;
            addSpark(br.bursts, pl.x + pl.w * 0.5, BRIDGE_RUN.groundY, 5, "#c89442");
            audio?.playBridgeCrack?.();
            helpers?.addShake?.(0.12, 1.8);
          }
        }
        if (pl.fallen) pl.dropY = Math.min(90, pl.dropY + 185 * dt);
      }
      // Dramatic mid-span slip catch with R.!
      if (!br.catchTriggered && player.x >= 3476 && player.x <= 3500) {
        br.catchTriggered = true;
        br.catching = true;
        br.catchT = 0;
        br.heroLine = "GOTCHA! Hold my hand - not dropping you today!";
        br.heroLineTimer = 2.6;
        addSpark(br.bursts, player.x, player.y - 18, 16, "#f8bcc8");
        audio?.playCatchSnap?.();
        helpers?.onHitstop?.(0.068);
        helpers?.onZoom?.(0.075, 0.72, player.x + 12, BRIDGE_RUN.groundY - 18);
        helpers?.addShake?.(0.24, 3.0);
        helpers?.buzz?.([24, 20, 32]);
      }
      if (player.x >= BRIDGE_RUN.x1 - 4) {
        br.active = false;
        br.done = true;
        br.heroLine = "Okay, heart rate officially maxed out. Orchard ahead!";
        br.heroLineTimer = 3.2;
        audio?.playVictorySwell?.();
        helpers?.onZoom?.(0.065, 0.65, player.x, BRIDGE_RUN.groundY - 24);
        helpers?.triggerMagicCleanse?.(player.x, player.y, "BRIDGE CLEARED!", true);
        helpers?.onMomentWin?.("bridge");
      }
    }
  }

  // === 2. CHAOTIC TEA-TRAY BALANCE RUN WITH R. ===
  const tea = cm.tea;
  if (tea.heroLineTimer > 0) tea.heroLineTimer = Math.max(0, tea.heroLineTimer - dt);
  for (let i = tea.bursts.length - 1; i >= 0; i--) {
    const p = tea.bursts[i];
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
    if (p.life >= p.maxLife) tea.bursts.splice(i, 1);
  }
  if (tea.active) {
    const targetHeroX = Math.min(TEA_RUN.x1 + 10, player.x + 28);
    tea.heroDir = targetHeroX >= tea.heroX ? 1 : -1;
    tea.heroX += (targetHeroX - tea.heroX) * Math.min(1, dt * 6.0);
    // Gentle swaying tray physics
    tea.tilt += (Math.sin(performance.now() * 0.0042) * 0.48 - player.vx * 0.0022 - tea.tilt) * Math.min(1, dt * 4.0);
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
      tea.popCd = 2.6;
      tea.popCup = { xOff: (Math.random() > 0.5 ? 1 : -1) * 10, yOff: -34, vy: -96, life: 0 };
      audio?.playNoteRing?.(2);
    }
    if (tea.popCup) {
      tea.popCup.life += dt;
      tea.popCup.vy += 155 * dt;
      tea.popCup.yOff += tea.popCup.vy * dt;
      if (tea.popCup.yOff >= -6 || tea.popCup.life >= 1.25) {
        // Soft comedic splash (never kills or ends fun!)
        addSpark(tea.bursts, player.x + tea.popCup.xOff, player.y - 6, 8, "#c9ebf2");
        tea.cupsLeft = Math.max(1, tea.cupsLeft - 1);
        tea.popCup = null;
        tea.heroLine = "Whoops, spilled one! Still carrying the rest!";
        tea.heroLineTimer = 2.0;
        helpers?.onZoom?.(0.045, 0.35, player.x, player.y - 16);
      }
    }
    if (player.x >= TEA_RUN.x1 - 4) {
      tea.active = false;
      tea.done = true;
      tea.popCup = null;
      tea.heroLine = `Made it! ${tea.cupsLeft}/3 cups intact - absolute legends!`;
      tea.heroLineTimer = 3.8;
      audio?.playVictorySwell?.();
      helpers?.onZoom?.(0.075, 0.72, player.x, TEA_RUN.groundY - 24);
      helpers?.triggerMagicCleanse?.(player.x, player.y, "TEA SERVED!", true);
      helpers?.onMomentWin?.("tea");
    }
  }

  // === 3. RHYTHM LANTERN TOSS TOGETHER ===
  const lt = cm.lantern;
  if (lt.heroLineTimer > 0) lt.heroLineTimer = Math.max(0, lt.heroLineTimer - dt);
  for (let i = lt.floatingLanterns.length - 1; i >= 0; i--) {
    const fl = lt.floatingLanterns[i];
    fl.ph += dt * 3.0;
    fl.x += fl.vx * dt;
    fl.y -= fl.vy * dt;
    if (fl.y < -20) lt.floatingLanterns.splice(i, 1);
  }
  for (let i = lt.popups.length - 1; i >= 0; i--) {
    const pp = lt.popups[i];
    pp.life += dt;
    pp.y -= 18 * dt;
    if (pp.life >= 1.0) lt.popups.splice(i, 1);
  }
  if (lt.active) {
    player.vx = 0;
    lt.ringU += lt.ringDir * 0.95 * dt;
    if (lt.ringU >= 1.05) {
      lt.ringU = 0.08;
    }
  }
}

export function drawCoopMoments(ctx, cm, imgs, camX, time, virtualW, drawWorldPrompt, activeBubbles, heroName, player, drawPixelText, hideHero = false) {
  if (!cm) return;
  const actSheet = imgs.companionAction || imgs.companion;
  const useAct = Boolean(imgs.companionAction);

  // 1) Breaking Bridge Deck & R. Mid-Slip Catch!
  const br = cm.bridge;
  const brLeft = Math.round(BRIDGE_RUN.x0 - camX);
  if (brLeft < virtualW + 100 && brLeft > -260) {
    for (const pl of br.planks) {
      const shake = pl.crackT > 0 && !pl.fallen ? Math.round(Math.sin(time * 52) * 1.5) : 0;
      const px = Math.round(pl.x - camX) + shake;
      const py = Math.round(BRIDGE_RUN.groundY - 4 + pl.dropY);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(px - 1, py - 1, pl.w + 2, 8);
      ctx.fillStyle = pl.crackT > 0 ? "#c89442" : "#864f3b";
      ctx.fillRect(px, py, pl.w, 6);
      ctx.fillStyle = "#c89442";
      ctx.fillRect(px, py, pl.w, 2);
    }
    if (!hideHero && (!br.done || Math.abs(player.x - br.heroX) < 120)) {
      const hx = Math.round(br.heroX - camX);
      const fi = br.catching ? 6 : br.active ? (Math.floor(time * 12) % 2) : (Math.sin(time * 2.5) > 0.2 ? 10 : 0);
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, Math.round(br.heroY));
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        ctx.restore();
      }
      if (!br.active && !br.done && Math.abs(player.x - br.heroX) < 76) {
        drawWorldPrompt(br.heroX, br.heroY - 50, "BRIDGE RUN ->", 3);
      }
      if (activeBubbles && br.heroLine && br.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: br.heroLine, screenX: hx, headY: br.heroY - 58, dist: 0, priority: -2 });
      }
    }
    for (const p of br.bursts) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - camX), Math.round(p.y), 3, 2);
    }
    ctx.globalAlpha = 1;
  }

  // 2) Chaotic Tea-Tray Balance Run!
  const tea = cm.tea;
  const teaLeft = Math.round(TEA_RUN.x0 - camX);
  if (teaLeft < virtualW + 120 && teaLeft > -360) {
    // Subtle finish pennant at East end
    const fx = Math.round(TEA_RUN.x1 - camX);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(fx - 1, TEA_RUN.groundY - 40, 4, 40);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(fx + 2, TEA_RUN.groundY - 38, 12, 8);

    if (!hideHero && (tea.active || !tea.done || Math.abs(player.x - tea.heroX) < 120)) {
      const hx = Math.round(tea.heroX - camX);
      const fi = tea.active ? (Math.floor(time * 11) % 2) : (tea.done ? 10 : 0);
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, TEA_RUN.groundY);
        ctx.scale(tea.heroDir, 1);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        // R.'s wobbling tray + tiny steaming teacup
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(6, -24, 14, 3);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(7, -23, 12, 1);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(10, -28, 5, 5);
        ctx.restore();
      }
      if (!tea.active && !tea.done && Math.abs(player.x - TEA_RUN.waitHeroX) < 58) {
        drawWorldPrompt(TEA_RUN.waitHeroX, TEA_RUN.groundY - 52, "E TEA RUN", 4);
      }
      if (activeBubbles && tea.heroLine && tea.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: tea.heroLine, screenX: hx, headY: TEA_RUN.groundY - 60, dist: 0, priority: -2 });
      }
    }
    if (tea.active) {
      // Poppy's live tilted brass tea tray & steaming cups!
      const px = Math.round(player.x - camX);
      const py = Math.round(player.y - 34);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tea.tilt);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-13, -1, 26, 4);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(-12, 0, 24, 2);
      const shown = tea.popCup ? Math.max(0, tea.cupsLeft - 1) : tea.cupsLeft;
      for (let c = 0; c < shown; c++) {
        const cx = -9 + c * 7;
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(cx - 1, -6, 6, 6);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(cx, -5, 4, 4);
      }
      ctx.restore();
      if (tea.popCup) {
        const cx = Math.round(player.x + tea.popCup.xOff - camX);
        const cy = Math.round(player.y + tea.popCup.yOff);
        ctx.fillStyle = "#fad672";
        ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
        if (drawPixelText) drawPixelText(ctx, cx - 16, cy + 10, "[E/SPC] CUP!", "#fad672", "#1b1224");
      }
    }
    for (const p of tea.bursts) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - camX), Math.round(p.y), 3, 2);
    }
    ctx.globalAlpha = 1;
  }

  // 3) Rhythm Lantern Toss Together right before Mirror Lake & Wishing Tree!
  const lt = cm.lantern;
  const ltCenter = Math.round(LANTERN_TOSS.spotX - camX);
  if (ltCenter > -220 && ltCenter < virtualW + 220) {
    if (!hideHero && (lt.active || Math.abs(player.x - lt.heroX) < 120)) {
      const hx = Math.round(lt.heroX - camX);
      const fi = lt.active ? 7 : lt.done ? 10 : 0;
      if (actSheet) {
        ctx.save();
        ctx.translate(hx, LANTERN_TOSS.groundY);
        ctx.drawImage(actSheet, (useAct ? fi : 0) * 48, 0, 48, 48, -24, -42, 48, 48);
        ctx.restore();
      }
      if (!lt.active && !lt.done && Math.abs(player.x - LANTERN_TOSS.spotX) < 64) {
        drawWorldPrompt(LANTERN_TOSS.spotX, LANTERN_TOSS.groundY - 56, "E TOSS LANTERNS", 4);
      }
      if (activeBubbles && lt.heroLine && lt.heroLineTimer > 0) {
        activeBubbles.push({ name: heroName || "R.", text: lt.heroLine, screenX: hx, headY: LANTERN_TOSS.groundY - 60, dist: 0, priority: -2 });
      }
    }
    if (lt.active) {
      const rx = Math.round((lt.heroX + player.x) * 0.5 + 8 - camX);
      const ry = LANTERN_TOSS.groundY - 40;
      const targetR = 12;
      const curR = Math.round(targetR + (1 - lt.ringU) * 26);
      const inSweet = lt.ringU >= 0.60 && lt.ringU <= 0.90;
      // Outer golden timing ring converging onto target!
      ctx.strokeStyle = inSweet ? "#fad672" : "#f8bcc8";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rx, ry, Math.max(8, curR), 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 244, 226, 0.72)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(rx, ry, targetR, 0, Math.PI * 2); ctx.stroke();
      // Glowing lantern waiting between them
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(rx - 5, ry - 6, 10, 12);
      ctx.fillStyle = inSweet ? "#fad672" : "#f8bcc8";
      ctx.fillRect(rx - 4, ry - 5, 8, 10);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(rx - 2, ry - 3, 4, 5);
      if (drawPixelText) drawPixelText(ctx, rx - 22, ry + 16, `${lt.launched}/${LANTERN_TOSS.total} [E/SPACE]`, "#fad672", "#1b1224");
    }
    for (const fl of lt.floatingLanterns) {
      const fx = Math.round(fl.x - camX + Math.sin(fl.ph) * 4);
      const fy = Math.round(fl.y);
      ctx.fillStyle = fl.gold ? "rgba(250, 214, 114, 0.36)" : "rgba(248, 188, 200, 0.28)";
      ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(fx - 4, fy - 5, 8, 10);
      ctx.fillStyle = fl.gold ? "#fad672" : "#f8bcc8";
      ctx.fillRect(fx - 3, fy - 4, 6, 8);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(fx - 1, fy - 2, 2, 3);
    }
    if (drawPixelText) {
      for (const pp of lt.popups) {
        drawPixelText(ctx, Math.round(pp.x - camX - pp.text.length * 2), Math.round(pp.y), pp.text, pp.color, "#1b1224");
      }
    }
  }
}
