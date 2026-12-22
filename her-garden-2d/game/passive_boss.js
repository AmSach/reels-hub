// Cozy Passive Boss Encounter: "The Shy Storm Lantern" in Act VII Starlight Ruins!
// Zero violence, zero weapons, zero popup menus:
//   - Phase 1 (0/3): Soft mist rings drift west. Hop through them & collect 3 golden warmth embers.
//   - Phase 2 (1/3): Silver hail gusts arc down. Dodge or use dash/umbrella & catch 3 rising sparks.
//   - Phase 3 (2/3): The trembling spirit lowers right to eye level. Walk up and press [E] COMFORT.
// Victory melts the storm into warm peach-gold dawn petals, clears the ridge gloom,
// refills all hearts, and grants the orbiting Dawn Halo blessing!

export const BOSS_ARENA = {
  x0: 11740,
  x1: 12260,
  centerX: 11980,
  groundY: 192,
};

export function createPassiveBoss() {
  return {
    active: false,
    defeated: false,
    phase: 0, // 0=intro, 1=embers, 2=sparks, 3=comfort, 4=calm_outro
    phaseTimer: 0,
    x: BOSS_ARENA.centerX,
    y: 124,
    warmth: 0, // 0..6 embers/sparks + comfort -> 7
    collected: 0,
    orbs: [],
    hazards: [],
    spawnCd: 0.6,
    hitFlash: 0,
    calmedT: 0,
    buzzCd: 0,
  };
}

export function stepPassiveBoss(boss, dt, player, audio, helpers) {
  if (!boss || boss.defeated) return;
  const inArena = player.x >= BOSS_ARENA.x0 + 30 && player.x <= BOSS_ARENA.x1 - 30;
  if (!boss.active && inArena && player.x >= BOSS_ARENA.centerX - 180) {
    boss.active = true;
    boss.phase = 1;
    boss.phaseTimer = 0;
    boss.collected = 0;
    boss.orbs = [];
    boss.hazards = [];
    boss.spawnCd = 0.5;
    helpers.addShake(0.28, 2.4);
    helpers.buzz([20, 30, 20]);
    helpers.showWhisper("A shy storm lantern blocks the pass. Gather golden warmth to calm it.", 4.2);
    audio.playBell?.(0);
  }
  if (!boss.active) return;

  boss.phaseTimer += dt;
  boss.hitFlash = Math.max(0, boss.hitFlash - dt * 3);
  boss.buzzCd = Math.max(0, boss.buzzCd - dt);

  if (boss.phase === 1 || boss.phase === 2) {
    // Spirit drifts gracefully across the ruined arch above Poppy!
    const swaySpeed = boss.phase === 1 ? 0.9 : 1.35;
    boss.x = BOSS_ARENA.centerX + Math.sin(boss.phaseTimer * swaySpeed) * 110;
    boss.y = 112 + Math.cos(boss.phaseTimer * swaySpeed * 1.4) * 14;

    boss.spawnCd -= dt;
    if (boss.spawnCd <= 0) {
      boss.spawnCd = boss.phase === 1 ? 1.55 : 1.25;
      // Spawn one reachable golden warmth ember (Phase 1) or rising spark (Phase 2).
      if (boss.orbs.length < 2) {
        const ox = Math.max(11820, Math.min(12220, BOSS_ARENA.centerX + (Math.random() - 0.5) * 260));
        const oy = boss.phase === 1 ? 148 + Math.random() * 26 : 138 + Math.random() * 34;
        boss.orbs.push({ x: ox, y: oy, life: 0, maxLife: 6.5, color: boss.phase === 1 ? "#fad672" : "#f8bcc8" });
      }
      // Spawn one gentle dodgeable cool mist ring pushing sideways / arcing down.
      if (boss.phase === 1) {
        const fromRight = boss.x >= player.x;
        boss.hazards.push({
          x: boss.x,
          y: 170,
          vx: fromRight ? -94 : 94,
          vy: 0,
          r: 7,
          life: 0,
          maxLife: 3.6,
        });
      } else {
        boss.hazards.push({
          x: player.x + (Math.random() - 0.5) * 120,
          y: 66,
          vx: (Math.random() - 0.5) * 24,
          vy: 86,
          r: 7,
          life: 0,
          maxLife: 3.0,
        });
      }
    }

    // Step warmth orbs (touch to send a golden pulse straight into the spirit!).
    for (let i = boss.orbs.length - 1; i >= 0; i--) {
      const orb = boss.orbs[i];
      orb.life += dt;
      if (Math.hypot(player.x - orb.x, player.y - 18 - orb.y) < 26) {
        boss.orbs.splice(i, 1);
        boss.collected += 1;
        boss.warmth += 1;
        boss.hitFlash = 1;
        audio.playNoteRing?.(boss.warmth);
        helpers.addShake(0.18, 1.8);
        helpers.buzz(18);
        helpers.spawnRing(orb.x, orb.y, orb.color, 26);
        helpers.spawnDust(boss.x, boss.y, 10, "#fad672");
        if (boss.phase === 1 && boss.collected >= 3) {
          boss.phase = 2;
          boss.collected = 0;
          boss.hazards = [];
          boss.orbs = [];
          audio.playBell?.(2);
          helpers.showToast("Warmth reached it! 3 more sparks to calm the gust.", 3.0);
        } else if (boss.phase === 2 && boss.collected >= 3) {
          boss.phase = 3;
          boss.collected = 0;
          boss.hazards = [];
          boss.orbs = [];
          audio.playBell?.(4);
          helpers.showWhisper("It stopped shaking... walk close and press [E] COMFORT.", 4.6);
        }
        continue;
      }
      if (orb.life >= orb.maxLife) boss.orbs.splice(i, 1);
    }

    // Step gentle mist hazards (soft knockback bump if unprotected; umbrella/dash deflects harmlessly!).
    for (let i = boss.hazards.length - 1; i >= 0; i--) {
      const hz = boss.hazards[i];
      hz.life += dt;
      hz.x += hz.vx * dt;
      hz.y += hz.vy * dt;
      const shielded = player.dashTimer > 0 || (boss.phase === 2 && player.umbrellaOpen);
      if (!shielded && player.invulnTimer <= 0 && Math.hypot(player.x - hz.x, player.y - 18 - hz.y) < hz.r + 10) {
        boss.hazards.splice(i, 1);
        player.invulnTimer = 1.1;
        player.vx = (player.x >= hz.x ? 1 : -1) * 115;
        player.vy = -120;
        helpers.addShake(0.14, 1.5);
        helpers.buzz(15);
        helpers.spawnDust(hz.x, hz.y, 6, "#a8c7ff");
        continue;
      }
      if (hz.life >= hz.maxLife || hz.y > 220) boss.hazards.splice(i, 1);
    }
  } else if (boss.phase === 3) {
    // Spirit gently descends to eye level waiting quietly to be comforted!
    boss.x += (BOSS_ARENA.centerX - boss.x) * Math.min(1, dt * 3.0);
    boss.y += (166 - boss.y) * Math.min(1, dt * 2.4);
  } else if (boss.phase === 4) {
    boss.calmedT += dt;
    boss.y -= 26 * dt;
    if (boss.calmedT >= 2.2) {
      boss.active = false;
      boss.defeated = true;
    }
  }
}

export function comfortPassiveBoss(boss, player, audio, helpers) {
  if (!boss || boss.phase !== 3) return false;
  if (Math.hypot(player.x - boss.x, player.y - 18 - boss.y) > 58) return false;
  boss.phase = 4;
  boss.warmth = 7;
  boss.calmedT = 0;
  audio.playPurr?.();
  audio.playFirework?.();
  helpers.triggerMagicCleanse(player.x, player.y, "STORM CALMED!", true);
  helpers.showWhisper("The storm lantern melted into dawn petals. The pass to the Wishing Tree is clear.", 4.6);
  return true;
}

export function drawPassiveBoss(ctx, boss, camX, time, virtualW, drawWorldPrompt, imgs = null, activeBubbles = null, hasRBandaid = false, heroName = "R.") {
  if (!boss || boss.defeated) return;
  if (!boss.active && boss.x - camX > virtualW + 80) return;

  // Mutual-care reversal: R. stands on the cold ruin pass with his trembling flickering lantern!
  // After Poppy gathers 1+ warmth ember, she shares warmth with him first so BOTH calm the storm together!
  if (boss.active) {
    const rWorldX = boss.phase >= 3 ? Math.max(11836, boss.x - 42) : 11836;
    const rx = Math.round(rWorldX - camX);
    const ry = BOSS_ARENA.groundY;
    const rWarmed = boss.warmth >= 1;
    const rShiver = rWarmed ? 0 : (Math.floor(time * 24) % 2 === 0 ? -1 : 1);
    if (rx > -48 && rx < virtualW + 48) {
      const rGlow = ctx.createRadialGradient(rx + 6, ry - 20, 4, rx + 6, ry - 20, rWarmed ? 42 : 24);
      rGlow.addColorStop(0, rWarmed ? "rgba(250, 214, 114, 0.42)" : "rgba(168, 199, 255, 0.24)");
      rGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = rGlow;
      ctx.fillRect(rx - 40, ry - 64, 92, 84);
      if (imgs?.companion) {
        ctx.save();
        ctx.translate(rx + rShiver, ry);
        const rFrame = boss.phase === 4 ? 3 : rWarmed ? 0 : 6;
        ctx.drawImage(imgs.companion, rFrame * 48, 0, 48, 48, -24, -42, 48, 48);
        // Tiny trembling or glowing hand lantern held by R.
        ctx.fillStyle = rWarmed ? "#fad672" : "#a8c7ff";
        ctx.fillRect(10, -24, 5, 5);
        // Persistent cute cheek band-aid if Poppy patched him up after Barkus!
        if (hasRBandaid) {
          ctx.fillStyle = "#f2c6a0";
          ctx.fillRect(3, -25, 5, 3);
          ctx.fillStyle = "#d83e3b";
          ctx.fillRect(5, -24, 1, 1);
        }
        ctx.restore();
      }
      if (activeBubbles && (boss.warmth === 0 || boss.warmth === 1 || boss.phase === 3)) {
        const line = boss.phase === 3
          ? "Ready? Let's calm this lantern together."
          : boss.warmth === 0
            ? "Hey... honestly, saying big things out loud scares me too. Catch an ember?"
            : "Thanks for warming my hands first. Better when we face it together.";
        activeBubbles.push({
          name: heroName,
          text: line,
          screenX: rx,
          headY: ry - 54,
          dist: 0,
          priority: -1,
        });
      }
    }
  }

  const bx = Math.round(boss.x - camX);
  const by = Math.round(boss.y + Math.sin(time * 3.2) * (boss.phase === 3 ? 2 : 4));
  if (bx < -80 || bx > virtualW + 80) return;

  // Color shifts dynamically from palette frost blue -> warm sakura blush -> golden dawn!
  const calmRatio = Math.min(1, boss.warmth / 7);
  const bodyDark = boss.phase === 4 || calmRatio > 0.8 ? "#c89442" : calmRatio > 0.4 ? "#c7688a" : "#5e7ea8";
  const bodyCol = boss.phase === 4 || calmRatio > 0.8 ? "#fad672" : calmRatio > 0.4 ? "#f8bcc8" : "#a8c7ff";
  const glowRgb = boss.phase === 4 || calmRatio > 0.8 ? "250, 214, 114" : calmRatio > 0.4 ? "248, 188, 200" : "168, 199, 255";
  const alpha = boss.phase === 4 ? Math.max(0, 1 - boss.calmedT / 2.2) : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  // Soft pulsing radial aura around the giant storm lantern spirit.
  const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 34 + Math.sin(time * 6) * 4);
  grad.addColorStop(0, `rgba(${glowRgb}, 0.48)`);
  grad.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(bx - 38, by - 38, 76, 76);

  // Shivering offset during cold storm phases.
  const shakeX = boss.phase === 3 ? Math.round(Math.sin(time * 28) * 1.1) : 0;
  const cx = bx + shakeX;
  // Rounded stepped #1b1224-outlined paper-lantern spirit with bamboo ribs & glowing core!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(cx - 10, by - 21, 20, 4);
  ctx.fillRect(cx - 13, by - 16, 26, 28);
  ctx.fillRect(cx - 15, by - 12, 30, 20);
  ctx.fillRect(cx - 10, by + 12, 20, 5);
  // Hanging silk bail cord above cap.
  ctx.fillRect(cx - 1, by - 25, 2, 4);
  // Inner paper body + shaded bamboo side ribs.
  const fillCol = boss.hitFlash > 0.2 ? "#fff9ee" : bodyCol;
  ctx.fillStyle = bodyDark;
  ctx.fillRect(cx - 12, by - 14, 24, 24);
  ctx.fillRect(cx - 14, by - 10, 28, 16);
  ctx.fillStyle = fillCol;
  ctx.fillRect(cx - 10, by - 14, 20, 24);
  ctx.fillRect(cx - 12, by - 10, 24, 16);
  // Soft inner candle core.
  ctx.fillStyle = "#fff4e2";
  ctx.fillRect(cx - 8, by - 9, 16, 12);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(cx - 6, by - 8, 5, 3);
  // Subtle horizontal bamboo ribs across the paper shade.
  ctx.fillStyle = bodyDark;
  ctx.fillRect(cx - 13, by - 4, 26, 1);
  ctx.fillRect(cx - 13, by + 4, 26, 1);
  // Top/bottom antique brass lantern caps.
  ctx.fillStyle = "#6e4622";
  ctx.fillRect(cx - 9, by - 19, 18, 4);
  ctx.fillRect(cx - 9, by + 12, 18, 4);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(cx - 8, by - 18, 16, 3);
  ctx.fillRect(cx - 8, by + 12, 16, 3);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(cx - 6, by - 18, 8, 1);
  ctx.fillRect(cx - 6, by + 12, 8, 1);
  // Expressive eyes: worried curve -> gentle happy smile when calmed!
  ctx.fillStyle = "#1b1224";
  if (boss.phase >= 3 || calmRatio > 0.7) {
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
  // Swaying outlined ribbon tails underneath.
  const sway = Math.round(Math.sin(time * 5.2) * 3);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(cx - 7 + sway, by + 16, 5, 9);
  ctx.fillRect(cx + 2 - sway, by + 16, 5, 11);
  ctx.fillStyle = bodyCol;
  ctx.fillRect(cx - 6 + sway, by + 17, 3, 7);
  ctx.fillRect(cx + 3 - sway, by + 17, 3, 9);
  ctx.restore();

  // Warmth embers / sparks floating around arena!
  for (const orb of boss.orbs) {
    const ox = Math.round(orb.x - camX);
    const oy = Math.round(orb.y + Math.sin(time * 5 + orb.x) * 3);
    ctx.fillStyle = `rgba(250, 214, 114, 0.34)`;
    ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = orb.color;
    ctx.fillRect(ox - 4, oy - 4, 8, 8);
    ctx.fillStyle = "#fff9ee";
    ctx.fillRect(ox - 2, oy - 2, 4, 4);
  }

  // Gentle cool mist ring projectiles!
  for (const hz of boss.hazards) {
    const hx = Math.round(hz.x - camX);
    const hy = Math.round(hz.y);
    ctx.strokeStyle = "#a8c7ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx, hy, hz.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(168, 199, 255, 0.25)";
    ctx.beginPath();
    ctx.arc(hx, hy, hz.r - 2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (boss.phase === 3) {
    drawWorldPrompt(boss.x, boss.y - 30, "E COMFORT", 4);
  }
}
