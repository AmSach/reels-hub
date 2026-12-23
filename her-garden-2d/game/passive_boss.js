// Co-op Sky-Lantern Lighting Cutscene: "Warming the Shy Lantern Together" in Act VII Ruins!
// Zero violence, zero knockback puffs, zero dodging bubbles:
//   - R. vaults onto the ruin terrace right beside Poppy beneath the shivering frost-blue lantern.
//   - Interactive strictly via quick buttons or [E]:
//       Step 0 -> 1: "CUP FLAME"       (spark amber light between both their hands)
//       Step 1 -> 2: "WARM PAPER"      (swirling sakura-gold warmth climbs into the lantern)
//       Step 2 -> 3: "RELEASE TO DAWN" (both lift it together into peach-gold dawn petals!)
// Victory warms the terrace, refills all hearts, and grants the Dawn Halo glow!

export const BOSS_ARENA = {
  x0: 11740,
  x1: 12260,
  centerX: 11980,
  groundY: 192,
  poppySpotX: 11962,
  heroSpotX: 11918,
};

export const LANTERN_STEPS = [
  { label: "Cup Flame [E]", prompt: "E CUP FLAME", line: "It's shivering out here... cup your hands beside mine?" },
  { label: "Warm Paper [E]", prompt: "E WARM PAPER", line: "Hold steady - feel it warming up between us?" },
  { label: "Release Lantern [E]", prompt: "E RELEASE", line: "One, two... let's send it up together." },
];

export function createPassiveBoss() {
  return {
    active: false,
    defeated: false,
    phase: 0, // 0=idle, 1=step_cutscene (steps 0..2), 4=release_outro
    step: 0,
    phaseTimer: 0,
    x: BOSS_ARENA.centerX,
    y: 132,
    warmth: 0, // 0..3 lighting steps
    hitFlash: 0,
    calmedT: 0,
    heroX: 11732,
    heroStartX: 11732,
    heroY: BOSS_ARENA.groundY,
    heroEntryT: 0,
    heroArrived: false,
    stepCd: 0,
    heroTrail: [],
    sparks: [],
  };
}

function addLanternSparks(boss, x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.4;
    const spd = 24 + Math.random() * 44;
    boss.sparks.push({
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.55,
      color: i % 2 === 0 ? color : "#fff4e2",
    });
  }
}

export function stepPassiveBoss(boss, dt, player, audio, helpers, camX = null, virtualW = 640) {
  if (!boss || boss.defeated) return;
  boss.stepCd = Math.max(0, (boss.stepCd || 0) - dt);

  for (let i = boss.sparks.length - 1; i >= 0; i--) {
    const sp = boss.sparks[i];
    sp.life += dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy -= 18 * dt;
    if (sp.life >= sp.maxLife) boss.sparks.splice(i, 1);
  }
  for (let i = boss.heroTrail.length - 1; i >= 0; i--) {
    boss.heroTrail[i].life += dt;
    if (boss.heroTrail[i].life >= boss.heroTrail[i].maxLife) boss.heroTrail.splice(i, 1);
  }

  const inArena = player.x >= BOSS_ARENA.x0 + 48 && player.x <= BOSS_ARENA.x1 - 40;
  if (!boss.active && inArena && player.x >= BOSS_ARENA.centerX - 140) {
    boss.active = true;
    boss.phase = 1;
    boss.step = 0;
    boss.warmth = 0;
    boss.phaseTimer = 0;
    boss.x = BOSS_ARENA.centerX;
    boss.y = 148;
    boss.heroX = Math.max(11760, player.x - 120);
    boss.heroStartX = boss.heroX;
    boss.heroY = BOSS_ARENA.groundY;
    boss.heroEntryT = 0;
    boss.heroArrived = false;
    boss.stepCd = 0.55;
    boss.heroTrail = [];
    helpers.buzz?.([16, 22]);
    helpers.showWhisper?.("A shivering sky-lantern drifts overhead. Warm and release it with R.!", 4.0);
    audio?.playBell?.(0);
  }
  if (!boss.active) return;

  boss.phaseTimer += dt;
  boss.hitFlash = Math.max(0, boss.hitFlash - dt * 2.4);

  // R. vaults onto the ruin pass and stands warmly beside Poppy facing the lantern.
  if (!boss.heroArrived) {
    boss.heroEntryT += dt;
    const u = Math.min(1, boss.heroEntryT / 0.85);
    const eased = 1 - Math.pow(1 - u, 3);
    const startX = boss.heroStartX ?? Math.max(11760, BOSS_ARENA.heroSpotX - 110);
    boss.heroX = startX + (BOSS_ARENA.heroSpotX - startX) * eased;
    boss.heroY = BOSS_ARENA.groundY - Math.sin(u * Math.PI) * 28;
    if (u < 0.75 && Math.random() < 0.5) {
      boss.heroTrail.push({ x: boss.heroX, y: boss.heroY, frame: 9, life: 0, maxLife: 0.22 });
    }
    if (u >= 1) {
      boss.heroX = BOSS_ARENA.heroSpotX;
      boss.heroY = BOSS_ARENA.groundY;
      boss.heroArrived = true;
      helpers.spawnDust?.(boss.heroX, BOSS_ARENA.groundY, 5, "#fad672");
    }
  } else {
    boss.heroX += (BOSS_ARENA.heroSpotX - boss.heroX) * Math.min(1, dt * 6.0);
    boss.heroY = BOSS_ARENA.groundY;
  }

  // Gently bring Poppy beside R. during the quiet lighting cutscene (zero knockback ever!).
  if (boss.phase === 1) {
    player.vx *= 0.6;
    const dxPoppy = BOSS_ARENA.poppySpotX - player.x;
    if (Math.abs(dxPoppy) > 2) {
      player.x += Math.sign(dxPoppy) * Math.min(Math.abs(dxPoppy), 96 * dt);
      // Turn Poppy warmly toward R. while settling in (never overwrite manual facing afterward!).
      player.facing = boss.heroX < player.x ? -1 : 1;
    } else if (boss.phaseTimer < 0.25) {
      player.facing = boss.heroX < player.x ? -1 : 1;
    }
    // Lantern floats lower into reach as it warms up between them!
    const targetY = boss.step === 0 ? 150 : boss.step === 1 ? 142 : 136;
    boss.x += (BOSS_ARENA.centerX - boss.x) * Math.min(1, dt * 4.0);
    boss.y += (targetY - boss.y) * Math.min(1, dt * 3.0);
    if (boss.step >= 1 && Math.random() < 0.22) {
      addLanternSparks(boss, (BOSS_ARENA.heroSpotX + BOSS_ARENA.poppySpotX) * 0.5 + 10, boss.y + 12, 1, boss.step >= 2 ? "#f8bcc8" : "#fad672");
    }
  } else if (boss.phase === 4) {
    // Glowing lantern lifts skyward while R. calls out where he is heading next!
    boss.calmedT += dt;
    boss.y -= 30 * dt;
    boss.x += Math.sin(boss.calmedT * 2.2) * 8 * dt;
    if (Math.random() < 0.35) addLanternSparks(boss, boss.x, boss.y + 12, 1, "#fad672");
    if (boss.calmedT >= 1.9) {
      boss.phase = 5;
      boss.exitT = 0;
      helpers.spawnDust?.(boss.heroX, BOSS_ARENA.groundY, 6, "#fad672");
    }
  } else if (boss.phase === 5) {
    // R. dashes east off-screen toward Govind's red barn (zero sudden pop-out!).
    boss.calmedT += dt;
    boss.exitT = (boss.exitT || 0) + dt;
    if (boss.calmedT < 3.0) {
      boss.y -= 30 * dt;
      boss.x += Math.sin(boss.calmedT * 2.2) * 8 * dt;
    }
    const prevHX = boss.heroX;
    boss.heroX += 168 * dt;
    boss.heroY = BOSS_ARENA.groundY - Math.abs(Math.sin(boss.exitT * 13)) * 2.5;
    if (Math.abs(boss.heroX - prevHX) > 0.8 && Math.random() < 0.48) {
      boss.heroTrail.push({ x: boss.heroX, y: boss.heroY, frame: Math.floor(boss.exitT * 12) % 2, life: 0, maxLife: 0.24 });
    }
    if (Math.random() < 0.22) helpers.spawnDust?.(boss.heroX - 6, BOSS_ARENA.groundY, 1, "#fad672");
    const offRight = camX !== null ? (boss.heroX - camX > virtualW + 48) : (boss.heroX > Math.max(player.x + 360, BOSS_ARENA.x1 + 140));
    if (offRight || boss.exitT >= 5.2) {
      boss.active = false;
      boss.defeated = true;
    }
  }
}

export function comfortPassiveBoss(boss, player, audio, helpers) {
  if (!boss || boss.defeated || !boss.active || boss.phase !== 1) return false;
  if (!boss.heroArrived || (boss.stepCd || 0) > 0) return false;
  boss.stepCd = 0.55;
  if (boss.step === 0) {
    boss.step = 1;
    boss.warmth = 1;
    boss.hitFlash = 1;
    audio?.playNoteRing?.(2);
    helpers?.buzz?.(16);
    helpers?.spawnRing?.(boss.x, boss.y, "#fad672", 28);
    addLanternSparks(boss, (BOSS_ARENA.heroSpotX + BOSS_ARENA.poppySpotX) * 0.5 + 12, boss.y + 16, 12, "#fad672");
    helpers?.showToast?.("The wick caught a tiny golden spark!", 2.2);
    return true;
  }
  if (boss.step === 1) {
    boss.step = 2;
    boss.warmth = 2;
    boss.hitFlash = 1;
    audio?.playNoteRing?.(4);
    helpers?.buzz?.(20);
    helpers?.spawnRing?.(boss.x, boss.y, "#f8bcc8", 34);
    addLanternSparks(boss, boss.x, boss.y + 10, 16, "#f8bcc8");
    helpers?.showToast?.("The paper lantern blushed warm pink and stopped shivering!", 2.4);
    return true;
  }
  // Step 2 -> release into the night sky together!
  boss.step = 3;
  boss.warmth = 3;
  boss.phase = 4;
  boss.calmedT = 0;
  audio?.playVictorySwell?.();
  helpers?.onZoom?.(0.075, 0.82, boss.x, boss.y);
  helpers?.buzz?.([20, 24, 34]);
  addLanternSparks(boss, boss.x, boss.y, 26, "#fad672");
  helpers?.triggerMagicCleanse?.(player.x, player.y, "LANTERN LIT!", true);
  helpers?.showWhisper?.("It drifted upward glowing gold. The road ahead feels much warmer.", 4.6);
  return true;
}

export function drawPassiveBoss(ctx, boss, camX, time, virtualW, drawWorldPrompt, imgs = null, activeBubbles = null, hasRBandaid = false, heroName = "R.", hideHero = false) {
  if (!boss || boss.defeated) return;
  if (!boss.active && boss.x - camX > virtualW + 80) return;

  // Soft intimate cutscene spotlight & letterbox while lighting the sky-lantern together!
  if (boss.active && boss.phase === 1) {
    const midX = Math.round(BOSS_ARENA.centerX - camX - 24);
    const midY = Math.round(boss.y + 20);
    const vig = ctx.createRadialGradient(midX, midY, 32, midX, midY, 195);
    vig.addColorStop(0, "rgba(27, 18, 36, 0)");
    vig.addColorStop(1, "rgba(27, 18, 36, 0.34)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, virtualW, 270);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(0, 0, virtualW, 12);
    ctx.fillRect(0, 258, virtualW, 12);
  }

  // Draw R. standing warmly right beside Poppy lighting the lantern together!
  if (boss.active && !hideHero) {
    const rWorldX = boss.heroX ?? BOSS_ARENA.heroSpotX;
    const rx = Math.round(rWorldX - camX);
    const ry = Math.round(boss.heroY ?? BOSS_ARENA.groundY);
    const rWarmed = boss.step >= 1 || boss.phase >= 4;
    const entering = !boss.heroArrived;
    const rShiver = (!entering && boss.step === 0) ? (Math.floor(time * 22) % 2 === 0 ? -1 : 1) : 0;
    const actSheet = imgs?.companionAction || imgs?.companion;
    const useAct = Boolean(imgs?.companionAction);

    if (actSheet && boss.heroTrail) {
      for (const tr of boss.heroTrail) {
        const a = Math.max(0, 1 - tr.life / tr.maxLife) * 0.32;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(Math.round(tr.x - camX), Math.round(tr.y));
        ctx.drawImage(actSheet, (useAct ? tr.frame : 1) * 48, 0, 48, 48, -24, -42, 48, 48);
        ctx.restore();
      }
    }

    if (rx > -48 && rx < virtualW + 48) {
      const rGlow = ctx.createRadialGradient(rx + 12, ry - 22, 4, rx + 12, ry - 22, rWarmed ? 46 : 26);
      rGlow.addColorStop(0, rWarmed ? "rgba(250, 214, 114, 0.45)" : "rgba(168, 199, 255, 0.25)");
      rGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = rGlow;
      ctx.fillRect(rx - 36, ry - 66, 98, 86);
      if (actSheet) {
        ctx.save();
        ctx.translate(rx + rShiver, ry);
        let sprite = imgs.companion;
        let rFrame = boss.phase === 4 ? 3 : boss.step >= 2 ? 7 : rWarmed ? 0 : 6;
        if (useAct && entering) { sprite = actSheet; rFrame = 9; }
        else if (useAct && boss.phase === 5) { sprite = actSheet; rFrame = Math.floor((boss.exitT || 0) * 12) % 2; }
        else if (useAct && boss.phase === 4) { sprite = actSheet; rFrame = 10; }
        ctx.drawImage(sprite, rFrame * 48, 0, 48, 48, -24, -42, 48, 48);
        // Tiny shared matchstick/wick flame glowing between R. and Poppy (only before release!).
        if (boss.phase === 1) {
          const flameCol = boss.step >= 2 ? "#f8bcc8" : rWarmed ? "#fad672" : "#a8c7ff";
          ctx.fillStyle = "#1b1224";
          ctx.fillRect(10, -25, 7, 7);
          ctx.fillStyle = flameCol;
          ctx.fillRect(11, -24, 5, 5);
        }
        if (hasRBandaid) {
          const isWaving = boss.phase === 4;
          ctx.fillStyle = "#f2c6a0";
          ctx.fillRect(isWaving ? 5 : 4, isWaving ? -15 : -10, 4, 2);
          ctx.fillStyle = "#d83e3b";
          ctx.fillRect(isWaving ? 6 : 5, isWaving ? -14 : -9, 1, 1);
        }
        ctx.restore();
      }
      if (activeBubbles && !entering && (boss.phase === 1 || boss.phase === 4)) {
        const meta = LANTERN_STEPS[Math.min(boss.step, LANTERN_STEPS.length - 1)];
        const msg = boss.phase === 4
          ? "Govind needs help with runaway hens at the red barn east - race you there!"
          : meta.line;
        activeBubbles.push({
          name: heroName || "R.",
          text: msg,
          screenX: rx,
          headY: ry - 56,
          dist: 0,
          priority: -2,
        });
      }
    }
  }

  const bx = Math.round(boss.x - camX);
  const by = Math.round(boss.y + Math.sin(time * 2.8) * (boss.step >= 2 ? 2 : 3.5));
  if (bx < -80 || bx > virtualW + 80) return;

  const calmRatio = Math.min(1, boss.warmth / 3);
  const bodyDark = boss.phase === 4 || calmRatio >= 1 ? "#c89442" : calmRatio > 0.5 ? "#c7688a" : calmRatio > 0.1 ? "#8b729c" : "#5e7ea8";
  const bodyCol = boss.phase === 4 || calmRatio >= 1 ? "#fad672" : calmRatio > 0.5 ? "#f8bcc8" : calmRatio > 0.1 ? "#f7ecd8" : "#a8c7ff";
  const glowRgb = boss.phase === 4 || calmRatio >= 1 ? "250, 214, 114" : calmRatio > 0.5 ? "248, 188, 200" : "168, 199, 255";
  if (boss.phase === 5 && boss.calmedT >= 2.8) return;
  const alpha = boss.phase >= 4 ? Math.max(0, 1 - boss.calmedT / 2.8) : 1;

  // Rising warmth ribbon arcing straight up from their cupped hands into the sky-lantern!
  if (boss.active && boss.phase === 1 && boss.step >= 1) {
    const startX = Math.round((BOSS_ARENA.heroSpotX + BOSS_ARENA.poppySpotX) * 0.5 + 8 - camX);
    for (let wi = 0; wi < 6; wi++) {
      const ph = (time * 1.9 + wi * 0.16) % 1;
      const sx = Math.round(startX + (bx - startX) * ph + Math.sin(time * 7 + wi) * 3);
      const sy = Math.round((BOSS_ARENA.groundY - 24) + (by + 12 - (BOSS_ARENA.groundY - 24)) * ph);
      ctx.fillStyle = boss.step >= 2 ? "#f8bcc8" : "#fad672";
      ctx.fillRect(sx - 1, sy - 1, 3, 3);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 38 + Math.sin(time * 5) * 4);
  grad.addColorStop(0, `rgba(${glowRgb}, 0.50)`);
  grad.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(bx - 44, by - 44, 88, 88);

  const wobble = (boss.phase === 1 && boss.step === 0) ? Math.round(Math.sin(time * 18) * 1) : 0;
  const cx = bx + wobble;
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(cx - 12, by - 16, 24, 28);
  ctx.fillRect(cx - 10, by - 19, 20, 34);
  ctx.fillStyle = bodyDark;
  ctx.fillRect(cx - 11, by - 15, 22, 26);
  ctx.fillStyle = bodyCol;
  ctx.fillRect(cx - 9, by - 14, 18, 24);
  ctx.fillStyle = "#fff9ee";
  ctx.fillRect(cx - 7, by - 12, 4, 18);
  ctx.fillStyle = "rgba(27, 18, 36, 0.25)";
  ctx.fillRect(cx - 10, by - 7, 20, 1);
  ctx.fillRect(cx - 10, by + 2, 20, 1);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(cx - 10, by - 20, 20, 6);
  ctx.fillRect(cx - 10, by + 11, 20, 6);
  ctx.fillStyle = "#6e4622";
  ctx.fillRect(cx - 9, by - 19, 18, 4);
  ctx.fillRect(cx - 9, by + 12, 18, 4);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(cx - 8, by - 18, 16, 3);
  ctx.fillRect(cx - 8, by + 12, 16, 3);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(cx - 6, by - 18, 8, 1);
  ctx.fillRect(cx - 6, by + 12, 8, 1);
  ctx.fillStyle = "#1b1224";
  if (boss.step >= 2 || boss.phase === 4) {
    ctx.fillRect(cx - 6, by - 5, 4, 2);
    ctx.fillRect(cx + 2, by - 5, 4, 2);
    ctx.fillRect(cx - 2, by - 1, 4, 1);
  } else {
    ctx.fillRect(cx - 6, by - 6, 3, 4);
    ctx.fillRect(cx + 3, by - 6, 3, 4);
    ctx.fillRect(cx - 3, by + 1, 6, 1);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(cx - 5, by - 5, 1, 1);
    ctx.fillRect(cx + 4, by - 5, 1, 1);
  }
  const sway = Math.round(Math.sin(time * 4.8) * 3);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(cx - 7 + sway, by + 16, 5, 9);
  ctx.fillRect(cx + 2 - sway, by + 16, 5, 11);
  ctx.fillStyle = bodyCol;
  ctx.fillRect(cx - 6 + sway, by + 17, 3, 7);
  ctx.fillRect(cx + 3 - sway, by + 17, 3, 9);
  ctx.restore();

  for (const sp of boss.sparks) {
    const sx = Math.round(sp.x - camX);
    const sy = Math.round(sp.y);
    ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.fillRect(sx - 1, sy - 1, 3, 3);
  }
  ctx.globalAlpha = 1;
}
