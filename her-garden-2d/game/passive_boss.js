// Co-op Sky-Lantern Lighting Cutscene: "Warming the Shy Lantern Together" in Act VII Ruins!
// Zero violence, zero knockback puffs, zero stuck controls, zero frozen lunge frames:
//   - R. jogs in smoothly onto the ruin terrace right beside Poppy beneath the shivering frost-blue lantern.
//   - A crisp floating [E] prompt sits right over the lantern between them (works with E, Space, Click, or Button!).
//   - Poppy can step naturally instead of getting fought by velocity locks.
//   - Once lit and released skyward, R. waves warmly with his destination line, then jogs calmly east off-screen.

import { groundYAt, THORNS } from "./level.js";

export const BOSS_ARENA = {
  x0: 12140,
  x1: 12660,
  centerX: 12356,
  groundY: 192,
  heroSpotX: 12334,
  poppySpotX: 12378,
};

export const LANTERN_STEPS = [
  { label: "Cup Flame", prompt: "E CUP FLAME", line: "Shivering like me before coffee. Cup your hands beside mine?" },
  { label: "Warm Paper", prompt: "E WARM PAPER", line: "Feel it catch? Whole sky's waiting on this one." },
  { label: "Release Lantern", prompt: "E RELEASE", line: "One, two... let fate take it up." },
];

export function createPassiveBoss() {
  return {
    active: false,
    defeated: false,
    phase: 0, // 0=idle, 1=step_cutscene (steps 0..2), 4=release_outro (wave), 5=jog_exit
    step: 0,
    phaseTimer: 0,
    x: BOSS_ARENA.centerX,
    y: 132,
    warmth: 0, // 0..3 lighting steps
    hitFlash: 0,
    calmedT: 0,
    exitT: 0,
    heroX: 12132,
    heroStartX: 12132,
    heroY: BOSS_ARENA.groundY,
    heroVy: 0,
    heroOnGround: true,
    heroVx: 0,
    heroWalkPhase: 0,
    heroEntryT: 0,
    heroArrived: false,
    heroDir: 1,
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
  // Keep trail clear so R. never renders muddy yellow blocks beneath his boots.
  boss.heroTrail.length = 0;

  const inArena = player.x >= BOSS_ARENA.x0 + 60 && player.x <= BOSS_ARENA.x1 - 40;
  if (!boss.active && inArena && player.x >= BOSS_ARENA.centerX - 115) {
    // Query live R. position BEFORE setting boss.active = true so getLiveHeroPosition never reads stale boss.heroX!
    const liveLx = helpers?.getLiveHeroX?.(player.x);
    const onScreen = liveLx !== null && liveLx !== undefined && (camX === null || (liveLx >= camX - 36 && liveLx <= camX + virtualW + 36));
    boss.active = true;
    boss.phase = 1;
    boss.step = 0;
    boss.warmth = 0;
    boss.phaseTimer = 0;
    boss.x = boss.heroX + 18;
    boss.y = 148;
    boss.entryBlend = 0;
    boss.lanternAlpha = 0;
    boss.poppyGlide = false;
    boss.heroX = onScreen
      ? liveLx
      : (camX !== null ? Math.round(camX - 28) : Math.max(12160, player.x - 180));
    boss.heroStartX = boss.heroX;
    boss.heroY = BOSS_ARENA.groundY;
    boss.heroEntryT = 0;
    boss.heroArrived = false;
    boss.heroDir = 1;
    boss.stepCd = 0.28;
    boss.exitT = 0;
    // Fold Poppy's umbrella cleanly so no stray red umbrella floats inside snowy Act VII Ruins!
    player.umbrellaOpen = false;
    player.manualUmbrella = false;
    player.umbrellaProg = 0;
    player.umbrellaPhase = "closed";
    helpers.buzz?.([14, 18]);
    const actBtn = (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) ? "A" : "E";
    helpers.showWhisper?.(`A shivering sky-lantern drifts overhead. Walk close & press [${actBtn}] with R.!`, 4.2);
    audio?.playBell?.(0);
  }
  if (!boss.active) return;

  boss.phaseTimer += dt;
  boss.hitFlash = Math.max(0, boss.hitFlash - dt * 2.4);

  const prevHeroX = boss.heroX ?? BOSS_ARENA.heroSpotX;
  // R. jogs in smoothly along the stone terrace with real groundYAt + gravity physics (zero mid-air float!).
  if (!boss.heroArrived) {
    boss.heroEntryT += dt;
    const dxHero = BOSS_ARENA.heroSpotX - boss.heroX;
    const stepHero = Math.sign(dxHero) * Math.min(Math.abs(dxHero), 145 * dt);
    boss.heroX += stepHero;
    boss.heroDir = dxHero >= 0 ? 1 : -1;
    if (Math.abs(BOSS_ARENA.heroSpotX - boss.heroX) <= 2 || boss.heroEntryT >= 1.6) {
      boss.heroX = BOSS_ARENA.heroSpotX;
      boss.heroArrived = true;
      helpers.spawnDust?.(boss.heroX, groundYAt(boss.heroX) ?? BOSS_ARENA.groundY, 4, "#fad672");
    }
  } else if (boss.phase < 5) {
    const dxSpot = BOSS_ARENA.heroSpotX - boss.heroX;
    boss.heroX += Math.sign(dxSpot) * Math.min(Math.abs(dxSpot), 110 * dt);
    boss.heroDir = player.x >= boss.heroX ? 1 : -1;
  }

  if (boss.phase === 1) {
    boss.entryBlend = Math.min(1, (boss.entryBlend || 0) + dt * 1.45);
    boss.lanternAlpha = Math.min(1, (boss.lanternAlpha || 0) + dt * 1.35);
    player.umbrellaOpen = false;
    player.manualUmbrella = false;
    player.umbrellaProg = 0;
    const dxPoppy = BOSS_ARENA.poppySpotX - player.x;
    if (boss.poppyGlide) {
      if (Math.abs(dxPoppy) <= 2) {
        player.x = BOSS_ARENA.poppySpotX;
        boss.poppyGlide = false;
      } else {
        player.x += Math.sign(dxPoppy) * Math.min(Math.abs(dxPoppy), 130 * dt);
        player.facing = dxPoppy >= 0 ? 1 : -1;
      }
    } else if (Math.abs(player.vx) < 12 && Math.abs(dxPoppy) > 3 && Math.abs(dxPoppy) <= 58) {
      player.x += Math.sign(dxPoppy) * Math.min(Math.abs(dxPoppy), 72 * dt);
      player.facing = boss.heroX < player.x ? -1 : 1;
    } else if (boss.step >= 1 && Math.abs(dxPoppy) <= 20 && Math.abs(player.vx) < 12) {
      player.facing = boss.heroX < player.x ? -1 : 1;
    }
    // Keep player gently inside the terrace if they stop paying attention, without freezing movement.
    if (player.x < BOSS_ARENA.x0 + 48) player.x = BOSS_ARENA.x0 + 48;
    if (player.x > BOSS_ARENA.x1 - 36) player.x = BOSS_ARENA.x1 - 36;

    // Smoothly bring the lantern right beside R. as he jogs in, floating straight between them!
    const targetX = boss.heroArrived ? BOSS_ARENA.centerX : (boss.heroX + 18);
    const targetY = boss.step === 0 ? 150 : boss.step === 1 ? 142 : 136;
    boss.x += (targetX - boss.x) * Math.min(1, dt * 4.5);
    boss.y += (targetY - boss.y) * Math.min(1, dt * 3.0);
    if (boss.step >= 1 && Math.random() < 0.22) {
      addLanternSparks(boss, BOSS_ARENA.centerX, boss.y + 12, 1, boss.step >= 2 ? "#f8bcc8" : "#fad672");
    }
  } else if (boss.phase === 4) {
    // Smoothly fade letterbox & spotlight out as the glowing lantern drifts upward gently!
    boss.calmedT += dt;
    boss.entryBlend = Math.max(0, (boss.entryBlend ?? 1) - dt * 1.35);
    boss.lanternAlpha = Math.max(0, 1 - Math.max(0, boss.calmedT - 0.6) / 3.0);
    if (boss.calmedT < 4.5) {
      const liftEase = Math.min(1, boss.calmedT / 0.8);
      boss.y -= (26 * liftEase) * dt;
      boss.x += Math.sin(boss.calmedT * 2.2) * 8 * dt;
    }
    if (boss.calmedT < 3.4 && Math.random() < 0.35) addLanternSparks(boss, boss.x, boss.y + 12, 1, "#fad672");
    boss.heroDir = player.x >= boss.heroX ? 1 : -1;
    // Stay calmly with her instead of bolting on a 1.8s stopwatch! Walk ahead only once she moves east.
    const poppyWalkingOn = player.x > BOSS_ARENA.x1 - 12 || player.x > boss.heroX + 125;
    if (boss.calmedT >= 3.2 && poppyWalkingOn) {
      boss.phase = 5;
      boss.exitT = 0;
      boss.heroDir = 1;
      helpers.spawnDust?.(boss.heroX, BOSS_ARENA.groundY, 4, "#fad672");
    }
  } else if (boss.phase === 5) {
    // R. walks calmly east (matching pace, never dashing away silently!) toward the red barn.
    boss.calmedT += dt;
    boss.exitT = (boss.exitT || 0) + dt;
    if (boss.calmedT < 4.8) {
      boss.y -= 26 * dt;
      boss.x += Math.sin(boss.calmedT * 2.2) * 7 * dt;
    }
    boss.heroDir = 1;
    const prevGy = groundYAt(boss.heroX) ?? (boss.heroY ?? BOSS_ARENA.groundY);
    boss.heroX += 84 * dt;
    const nextGy = groundYAt(boss.heroX) ?? prevGy;
    const nearThorn = THORNS.some((th) => Math.abs(boss.heroX - (th.x + (th.w || 24) * 0.5)) < 22);
    // Hop naturally across the 12688 terrace step-down AND over red ruin thorns instead of floating!
    if ((Math.abs(nextGy - prevGy) >= 6 || nearThorn) && (boss.heroOnGround ?? true)) {
      boss.heroVy = nearThorn ? -168 : -118;
      boss.heroOnGround = false;
    }
    if (Math.random() < 0.10 && (boss.heroOnGround ?? true)) helpers.spawnDust?.(boss.heroX - 6, boss.heroY, 1, "#fad672");
    const offRight = camX !== null ? (boss.heroX - camX > virtualW + 48) : (boss.heroX > Math.max(player.x + 360, BOSS_ARENA.x1 + 120));
    if (offRight || boss.exitT >= 6.4) {
      boss.active = false;
      boss.defeated = true;
    }
  }

  // Apply real vertical gravity & velocity-proportional stride phase every frame!
  const floorY = groundYAt(boss.heroX) ?? BOSS_ARENA.groundY;
  if ((boss.heroY ?? floorY) < floorY - 0.5 || !(boss.heroOnGround ?? true)) {
    boss.heroVy = Math.min(340, (boss.heroVy || 0) + 580 * dt);
    boss.heroY = (boss.heroY ?? floorY) + boss.heroVy * dt;
    if (boss.heroY >= floorY) {
      boss.heroY = floorY;
      boss.heroVy = 0;
      boss.heroOnGround = true;
    }
  } else {
    boss.heroY = floorY;
    boss.heroVy = 0;
    boss.heroOnGround = true;
  }
  const speedPx = dt > 0 ? Math.abs(boss.heroX - prevHeroX) / dt : 0;
  boss.heroVx = speedPx;
  if (speedPx > 4.0) {
    boss.heroWalkPhase = (boss.heroWalkPhase || 0) + (speedPx / 14.0) * dt;
  }
}

export function comfortPassiveBoss(boss, player, audio, helpers) {
  if (!boss || boss.defeated || !boss.active || boss.phase !== 1) return false;
  if ((boss.heroEntryT || 0) < 0.25 || (boss.stepCd || 0) > 0) return false;
  if (!boss.heroArrived) {
    // Let R. finish walking naturally to heroSpotX instead of snapping him across the terrace!
    boss.stepCd = 0.2;
    return false;
  }
  boss.stepCd = 0.24;

  // Smoothly glide Poppy beside him instead of snapping when she presses E to cup hands!
  if (Math.abs(player.x - BOSS_ARENA.poppySpotX) > 4) {
    boss.poppyGlide = true;
    player.vx = 0;
  }
  player.facing = -1;

  if (boss.step === 0) {
    boss.step = 1;
    boss.warmth = 1;
    boss.hitFlash = 1;
    audio?.playNoteRing?.(2);
    helpers?.buzz?.(16);
    helpers?.spawnRing?.(boss.x, boss.y, "#fad672", 28);
    addLanternSparks(boss, (BOSS_ARENA.heroSpotX + BOSS_ARENA.poppySpotX) * 0.5 + 12, boss.y + 16, 12, "#fad672");
    const actBtn = (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) ? "A" : "E";
    helpers?.showToast?.(`Flame caught. Press [${actBtn}] again.`, 2.2);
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
    const actBtn = (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches) ? "A" : "E";
    helpers?.showToast?.(`Ready. Press [${actBtn}] to let go together.`, 2.4);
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
  helpers?.showWhisper?.("There it goes. Road ahead is easier to see now.", 4.6);
  return true;
}

export function drawPassiveBoss(ctx, boss, camX, time, virtualW, drawWorldPrompt, imgs = null, activeBubbles = null, hasRBandaid = false, heroName = "R.", hideHero = false) {
  if (!boss || boss.defeated) return;
  if (!boss.active && boss.x - camX > virtualW + 80) return;

  // Smooth eased cutscene spotlight & letterbox while lighting the sky-lantern together (never snaps on/off!).
  const easeAmt = Math.max(0, Math.min(1, boss.entryBlend || 0));
  if (boss.active && easeAmt > 0.01) {
    const smoothE = easeAmt * easeAmt * (3 - 2 * easeAmt);
    const midX = Math.round(BOSS_ARENA.centerX - camX - 24);
    const midY = Math.round(boss.y + 20);
    const vig = ctx.createRadialGradient(midX, midY, 32, midX, midY, 195);
    vig.addColorStop(0, "rgba(27, 18, 36, 0)");
    vig.addColorStop(1, `rgba(27, 18, 36, ${(0.30 * smoothE).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, virtualW, 270);
    const barH = Math.round(12 * smoothE);
    if (barH > 0) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(0, 0, virtualW, barH);
      ctx.fillRect(0, 270 - barH, virtualW, barH);
    }
  }

  // Draw R. using clean calm companion frames (never frozen mid-air lunge or cape-sprint clipping Poppy!).
  if (boss.active && !hideHero && imgs?.companion) {
    const rWorldX = boss.heroX ?? BOSS_ARENA.heroSpotX;
    const rx = Math.round(rWorldX - camX);
    const ry = Math.round(boss.heroY ?? BOSS_ARENA.groundY);
    const rWarmed = boss.step >= 1 || boss.phase >= 4;
    const entering = !boss.heroArrived;
    const exiting = boss.phase === 5;
    const rShiver = (!entering && !exiting && boss.step === 0) ? Math.sin(time * 3.0) * 0.45 : 0;

    if (rx > -48 && rx < virtualW + 48) {
      const rGlow = ctx.createRadialGradient(rx + 12, ry - 22, 4, rx + 12, ry - 22, rWarmed ? 46 : 26);
      rGlow.addColorStop(0, rWarmed ? "rgba(250, 214, 114, 0.45)" : "rgba(168, 199, 255, 0.25)");
      rGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = rGlow;
      ctx.fillRect(rx - 36, ry - 66, 98, 86);

      ctx.save();
      ctx.translate(Math.round(rx + rShiver), ry);
      ctx.scale(boss.heroDir || 1, 1);
      let rFrame = 0;
      const airborne = !(boss.heroOnGround ?? true);
      const moving = (boss.heroVx || 0) > 4.0;
      if (airborne) {
        rFrame = (boss.heroVy || 0) < 0 ? 1 : 2;
      } else if (moving) {
        rFrame = (Math.floor(boss.heroWalkPhase || 0) % 2 === 0) ? 1 : 2;
      } else if (boss.phase === 4 || boss.step >= 2) {
        rFrame = 3;
      } else if (boss.step === 1) {
        rFrame = 0;
      } else {
        rFrame = 6;
      }
      if (rFrame >= 0) {
        ctx.drawImage(imgs.companion, rFrame * 48, 0, 48, 48, -24, -42, 48, 48);
      }

      // Soft warm glowing wick flame pulsing delicately between R. and Poppy (zero boxy blue square!).
      if (boss.phase === 1 && !entering) {
        const flameCol = boss.step >= 2 ? "#f8bcc8" : rWarmed ? "#fad672" : "#a8c7ff";
        const fR = 4 + Math.sin(time * 9) * 1.2;
        const fGlow = ctx.createRadialGradient(14, -21, 1, 14, -21, fR + 6);
        fGlow.addColorStop(0, boss.step >= 1 ? "rgba(250,214,114,0.85)" : "rgba(168,199,255,0.75)");
        fGlow.addColorStop(1, "rgba(250,214,114,0)");
        ctx.fillStyle = fGlow;
        ctx.beginPath(); ctx.arc(14, -21, fR + 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = flameCol;
        ctx.beginPath(); ctx.arc(14, -21, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff9ee";
        ctx.fillRect(13, -22, 2, 2);
      }
      if (hasRBandaid) {
        ctx.fillStyle = "#f2c6a0";
        ctx.fillRect(4, -14, 4, 2);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(5, -13, 1, 1);
      }
      ctx.restore();

      if (activeBubbles && !entering && (boss.phase === 1 || (boss.phase === 4 && boss.calmedT >= 0.45))) {
        const meta = LANTERN_STEPS[Math.min(boss.step, LANTERN_STEPS.length - 1)];
        const msg = boss.phase === 4
          ? (boss.calmedT < 3.4
            ? "There it goes. Stay right here a second."
            : "Red barn's east when you're ready. I'm right behind you.")
          : meta.line;
        activeBubbles.push({
          name: heroName || "R.",
          text: msg,
          screenX: rx - 26,
          headY: ry - 60,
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
  const bodyDark = boss.phase >= 4 || calmRatio >= 1 ? "#c89442" : calmRatio > 0.5 ? "#c7688a" : calmRatio > 0.1 ? "#8b729c" : "#5e7ea8";
  const bodyCol = boss.phase >= 4 || calmRatio >= 1 ? "#fad672" : calmRatio > 0.5 ? "#f8bcc8" : calmRatio > 0.1 ? "#f7ecd8" : "#a8c7ff";
  const glowRgb = boss.phase >= 4 || calmRatio >= 1 ? "250, 214, 114" : calmRatio > 0.5 ? "248, 188, 200" : "168, 199, 255";
  if (boss.phase === 5 && boss.calmedT >= 2.8) return;
  const alpha = boss.phase >= 4
    ? Math.max(0, boss.lanternAlpha ?? (1 - boss.calmedT / 3.2))
    : Math.max(0, Math.min(1, boss.lanternAlpha ?? 1));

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
  if (boss.step >= 2 || boss.phase >= 4) {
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

  // Crisp floating [E] action prompt centered directly over the lantern between R. & Poppy!
  if (boss.active && boss.phase === 1 && drawWorldPrompt) {
    const meta = LANTERN_STEPS[Math.min(boss.step, LANTERN_STEPS.length - 1)];
    drawWorldPrompt(boss.x, by - 32, meta.prompt, 5);
  }

  for (const sp of boss.sparks) {
    const sx = Math.round(sp.x - camX);
    const sy = Math.round(sp.y);
    ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.fillRect(sx - 1, sy - 1, 3, 3);
  }
  ctx.globalAlpha = 1;
}
