// Interactive Two-Person Minigame: "Skipping Stones Duel with R." (First to 3 Farther Throws!)
// Features detailed multi-stage wrist-flick animations, concentric expanding pond ripples,
// floating distance marker flags showing R.'s mark vs Poppy's mark, 3 stone types, and lively
// alternating banter between Poppy & R. after every skip!

export const STONE_DUEL_TYPES = [
  { id: "slate", label: "FLAT SLATE", color: "#dde6f2", shade: "#70809c", sweet: [0.54, 0.80], maxDist: 148 },
  { id: "sun",   label: "SUN PEBBLE", color: "#fae078", shade: "#d48532", sweet: [0.58, 0.84], maxDist: 172 },
  { id: "jade",  label: "JADE STONE", color: "#8ce0d2", shade: "#2f7c72", sweet: [0.52, 0.78], maxDist: 194 },
];

const HERO_THROW_LINES = [
  "Watch this. Pure physics.",
  "Wait, that actually skipped. Don't blink.",
  "Wind's on my side today, your turn.",
];

const HERO_PLOP_LINES = [
  "Okay, that rock was definitely rigged.",
  "Straight to the bottom. Pretend that never happened.",
  "Hey, a dramatic splash still counts for style.",
];

const HERO_LOSE_ROUND_LINES = [
  "Okay fine: I rehearsed saying hi outside the canteen three times.",
  "Okay fine: half these detours were just excuses to keep walking with you.",
  "Okay fine: even when tonight went sideways, I'm still glad it was with you.",
];

const HERO_WIN_ROUND_LINES = [
  "Got you by one hop. Flat stones catch the wind.",
  "Ooh, close. That yellow pebble really flies.",
];

const WIND_MODES = [
  { id: "calm", label: "CALM", stoneHint: "SLATE", bestStone: 0, flagDx: 4 },
  { id: "tail", label: "TAILWIND", stoneHint: "SUN", bestStone: 1, flagDx: 13 },
  { id: "cross", label: "CROSSWIND", stoneHint: "JADE", bestStone: 2, flagDx: -11 },
];

export function createStoneDuel(spot, groundYAtFn = null) {
  const dir = spot.dir || 1;
  const heroX = spot.x - dir * 32;
  const heroY = groundYAtFn ? (groundYAtFn(heroX) ?? spot.y) : spot.y;
  return {
    active: true,
    spot: { ...spot },
    heroX,
    heroY,
    y: spot.y,
    dir,
    phase: "hero_windup", // hero_windup | hero_fly | poppy_aim | poppy_fly | round_end | won
    phaseT: 0,
    poppyWins: 0,
    heroWins: 0,
    targetWins: 3,
    round: 1,
    stoneIdx: 0,
    power: 0.22,
    powerDir: 1,
    heroTargetDist: 92,
    poppyTargetDist: 0,
    heroBestX: spot.waterX + dir * 92,
    poppyBestX: 0,
    heroStone: null, // { x, y, startX, endX, waterY, hops, t, dur, done }
    poppyStone: null,
    ripples: [],
    splashes: [],
    hearts: [],
    windIdx: 0,
    comicPlopT: 0,
    heroLine: "Bet you can't beat mine. Loser owes an IOU, and yeah, I already owe you two.",
    heroLineTimer: 3.6,
    bannerText: "",
    bannerTimer: 0,
    lastWinner: null,
  };
}

function addRipple(duel, x, y, maxR = 16, color = "#fff4e2") {
  duel.ripples.push({ x, y, r: 2, maxR, color, life: 0, maxLife: 0.95 });
}

function addSplash(duel, x, y, count = 6, color = "#c9ebf2") {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.25 - Math.random() * Math.PI * 0.5;
    const spd = 22 + Math.random() * 44;
    duel.splashes.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0, maxLife: 0.52, color });
  }
}

function rollHeroThrow(duel) {
  const dir = duel.spot.dir || 1;
  // Fair friendly curve: round 1~88px, round 2~108px, scales cleanly so effort wins!
  const base = 78 + Math.min(34, duel.round * 9) + Math.random() * 42;
  const dist = Math.round(Math.max(54, Math.min(156, base)));
  duel.heroTargetDist = dist;
  duel.heroBestX = duel.spot.waterX + dir * dist;
  const hops = Math.max(2, Math.min(6, Math.round(dist / 26)));
  duel.heroStone = {
    startX: duel.spot.x - dir * 18,
    endX: duel.heroBestX,
    waterY: duel.spot.waterY,
    hops,
    lastHop: -1,
    t: 0,
    dur: 1.55,
    x: duel.spot.x - dir * 18,
    y: duel.spot.y - 16,
  };
  duel.heroLine = dist < 72
    ? HERO_PLOP_LINES[duel.round % HERO_PLOP_LINES.length]
    : HERO_THROW_LINES[duel.round % HERO_THROW_LINES.length];
  duel.heroLineTimer = 3.0;
}

export function triggerStoneDuelThrow(duel, audio) {
  if (!duel || duel.phase !== "poppy_aim") return false;
  const st = STONE_DUEL_TYPES[duel.stoneIdx % STONE_DUEL_TYPES.length];
  const inSweet = duel.power >= st.sweet[0] && duel.power <= st.sweet[1];
  const wind = WIND_MODES[(duel.windIdx || 0) % WIND_MODES.length];
  const windBonus = (duel.stoneIdx % STONE_DUEL_TYPES.length) === wind.bestStone ? 24 : 0;
  const dist = Math.round(
    (inSweet
      ? st.maxDist * (0.76 + 0.24 * (1 - Math.abs(duel.power - (st.sweet[0] + st.sweet[1]) * 0.5) * 4))
      : Math.max(38, st.maxDist * duel.power * 0.72)) + windBonus
  );
  const dir = duel.spot.dir || 1;
  duel.poppyTargetDist = dist;
  duel.poppyBestX = duel.spot.waterX + dir * dist;
  const hops = Math.max(1, Math.min(7, Math.round(dist / 25)));
  duel.poppyStone = {
    startX: duel.spot.x + dir * 8,
    endX: duel.poppyBestX,
    waterY: duel.spot.waterY,
    hops,
    lastHop: -1,
    t: 0,
    dur: 1.65,
    x: duel.spot.x + dir * 8,
    y: duel.spot.y - 16,
    color: st.color,
  };
  duel.phase = "poppy_fly";
  duel.phaseT = 0;
  audio?.playPet?.();
  return true;
}

export function cycleStoneDuelType(duel, audio) {
  if (!duel || duel.phase !== "poppy_aim") return false;
  duel.stoneIdx = (duel.stoneIdx + 1) % STONE_DUEL_TYPES.length;
  audio?.playStyleSwap?.();
  return true;
}

function stepStoneArc(stone, dt, duel, audio, isPoppy) {
  stone.t += dt;
  const u = Math.min(1, stone.t / stone.dur);
  const hopPhase = u * stone.hops;
  const curHop = Math.floor(hopPhase);
  const subU = hopPhase - curHop;
  stone.x = stone.startX + (stone.endX - stone.startX) * u;
  const arcH = Math.max(4, (1 - u * 0.65) * 18);
  stone.y = stone.waterY - Math.sin(subU * Math.PI) * arcH - 1;
  if (curHop > stone.lastHop && curHop < stone.hops && u > 0.1) {
    stone.lastHop = curHop;
    addRipple(duel, stone.x, stone.waterY, 12 + (stone.hops - curHop) * 2, isPoppy ? "#fad672" : "#c9ebf2");
    addSplash(duel, stone.x, stone.waterY, 5, isPoppy ? "#fff4e2" : "#c9ebf2");
    audio?.playStoneClack?.(Math.min(4, curHop));
  }
  return u >= 1;
}

export function stepStoneDuel(duel, dt, audio, helpers) {
  if (!duel || !duel.active) return;
  const safeDt = Math.min(0.1, Math.max(0, Number(dt) || 0));
  if (!Number.isFinite(duel.power)) duel.power = 0.25;
  duel.phaseT += safeDt;
  if (duel.heroLineTimer > 0) duel.heroLineTimer = Math.max(0, duel.heroLineTimer - safeDt);
  if (duel.bannerTimer > 0) duel.bannerTimer = Math.max(0, duel.bannerTimer - safeDt);

  for (let i = duel.ripples.length - 1; i >= 0; i--) {
    const rp = duel.ripples[i];
    rp.life += dt;
    rp.r = 2 + (rp.maxR - 2) * (rp.life / rp.maxLife);
    if (rp.life >= rp.maxLife) duel.ripples.splice(i, 1);
  }
  for (let i = duel.splashes.length - 1; i >= 0; i--) {
    const sp = duel.splashes[i];
    sp.life += dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 155 * dt;
    if (sp.life >= sp.maxLife) duel.splashes.splice(i, 1);
  }
  for (let i = duel.hearts.length - 1; i >= 0; i--) {
    const h = duel.hearts[i];
    h.life += dt;
    h.y -= 20 * dt;
    if (h.life >= 1.2) duel.hearts.splice(i, 1);
  }

  if (duel.phase === "hero_windup") {
    if (duel.phaseT >= 1.15) {
      rollHeroThrow(duel);
      duel.phase = "hero_fly";
      duel.phaseT = 0;
    }
  } else if (duel.phase === "hero_fly") {
    if (duel.heroStone && stepStoneArc(duel.heroStone, dt, duel, audio, false)) {
      addRipple(duel, duel.heroBestX, duel.spot.waterY, 22, "#c9ebf2");
      addSplash(duel, duel.heroBestX, duel.spot.waterY, 9, "#c9ebf2");
      duel.phase = "poppy_aim";
      duel.phaseT = 0;
      duel.power = 0.16;
      duel.powerDir = 1;
      duel.bannerText = `R.'S MARK: ${Math.round(duel.heroTargetDist * 0.12)}m - THROW!`;
      duel.bannerTimer = 2.8;
    }
  } else if (duel.phase === "poppy_aim") {
    duel.power += duel.powerDir * safeDt * 0.92;
    if (duel.power >= 1) { duel.power = 1; duel.powerDir = -1; }
    if (duel.power <= 0.1) { duel.power = 0.1; duel.powerDir = 1; }
  } else if (duel.phase === "poppy_fly") {
    if (duel.poppyStone && stepStoneArc(duel.poppyStone, dt, duel, audio, true)) {
      addRipple(duel, duel.poppyBestX, duel.spot.waterY, 24, "#fad672");
      addSplash(duel, duel.poppyBestX, duel.spot.waterY, 10, "#fad672");
      if (duel.poppyTargetDist > duel.heroTargetDist) {
        duel.poppyWins += 1;
        duel.lastWinner = "poppy";
        duel.hearts.push({ x: duel.spot.x - dir * 16, y: duel.spot.y - 34, life: 0 });
        duel.hearts.push({ x: duel.spot.x + dir * 4, y: duel.spot.y - 30, life: 0 });
        duel.heroLine = HERO_LOSE_ROUND_LINES[duel.poppyWins % HERO_LOSE_ROUND_LINES.length];
        duel.heroLineTimer = 3.2;
        duel.bannerText = `FARTHER! ${duel.poppyWins}/3 WINS!`;
        duel.bannerTimer = 2.2;
        audio?.playNoteRing?.(4);
        if (duel.poppyWins >= duel.targetWins) {
          duel.phase = "won";
          duel.phaseT = 0;
          duel.heroLine = "Okay fine, you win. That makes three IOUs now.";
          duel.heroLineTimer = 4.2;
          duel.bannerText = "YOU WON THE DUEL (3/3)!";
          duel.bannerTimer = 3.8;
          audio?.playVictorySwell?.();
          helpers?.onWin?.();
          return;
        }
      } else {
        duel.heroWins += 1;
        duel.lastWinner = "hero";
        if (duel.heroWins >= 3) {
          // Playful second-chance rematch gag so she never gets locked out of the win!
          duel.heroWins = 1;
          duel.heroLine = "Wait my foot slipped on that rock, doesn't count!";
          duel.heroLineTimer = 3.6;
          duel.bannerText = "FOUL FOOT! R. RESET HIS SCORE!";
          duel.bannerTimer = 2.6;
        } else {
          duel.heroLine = HERO_WIN_ROUND_LINES[duel.round % HERO_WIN_ROUND_LINES.length];
          duel.heroLineTimer = 3.2;
          duel.bannerText = "SO CLOSE! CHECK WIND FLAG!";
          duel.bannerTimer = 2.2;
        }
        audio?.playNoteRing?.(1);
      }
      duel.phase = "round_end";
      duel.phaseT = 0;
    }
  } else if (duel.phase === "round_end") {
    if (duel.phaseT >= 2.4) {
      duel.round += 1;
      duel.windIdx = (duel.round - 1) % WIND_MODES.length;
      duel.heroStone = null;
      duel.poppyStone = null;
      duel.phase = "hero_windup";
      duel.phaseT = 0;
    }
  } else if (duel.phase === "won") {
    if (duel.phaseT >= 1.2 && duel.comicPlopT === 0) {
      duel.comicPlopT = 1;
      addRipple(duel, duel.spot.waterX + (duel.spot.dir || 1) * 14, duel.spot.waterY, 14, "#fad672");
      addSplash(duel, duel.spot.waterX + (duel.spot.dir || 1) * 14, duel.spot.waterY, 7, "#fff4e2");
      audio?.playWellPlop?.();
    }
    if (duel.phaseT >= 4.8) {
      duel.active = false;
    }
  }
}

export function drawStoneDuel(ctx, duel, imgs, camX, time, drawPixelText, activeBubbles, heroName = "R.", viewW = 480) {
  if (!duel || !duel.active) return;
  const dir = duel.spot.dir || 1;
  const hx = Math.round(((Number.isFinite(duel.heroX) ? duel.heroX : duel.spot.x - dir * 32)) - camX);
  const hy = Math.round(Number.isFinite(duel.heroY) ? duel.heroY : duel.spot.y);

  // R. detailed wind-up, brow-shade watching pose, and cheer fist-pump beside Poppy!
  const useInteract = Boolean(imgs?.interactExt && (duel.phase === "poppy_fly" || (duel.phase === "round_end" && duel.lastWinner === "poppy") || duel.phase === "won"));
  if (useInteract) {
    const extCol = duel.phase === "poppy_fly" ? 3 : 4;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(dir, 1);
    ctx.drawImage(imgs.interactExt, extCol * 48, 3 * 48, 48, 48, -24, -42, 48, 48);
    ctx.restore();
  } else if (imgs?.companion) {
    let fi = 0;
    let tilt = 0;
    if (duel.phase === "hero_windup") {
      fi = duel.phaseT < 0.65 ? 4 : 6;
      tilt = duel.phaseT < 0.65 ? -0.14 : 0.16;
    } else if (duel.phase === "hero_fly") {
      fi = duel.phaseT < 0.35 ? 3 : 0;
    } else if (duel.phase === "won") {
      fi = 3;
    } else if (duel.phase === "round_end" && duel.lastWinner === "poppy") {
      fi = 6;
    }
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(dir, 1);
    if (tilt) ctx.rotate(tilt);
    ctx.drawImage(imgs.companion, fi * 48, 0, 48, 48, -24, -42, 48, 48);
    // Tiny skipping stone glistening in R.'s hand during wind-up!
    if (duel.phase === "hero_windup") {
      ctx.fillStyle = "#1b1224"; ctx.fillRect(duel.phaseT < 0.65 ? -10 : 10, -20, 6, 4);
      ctx.fillStyle = "#dde6f2"; ctx.fillRect(duel.phaseT < 0.65 ? -9 : 11, -19, 4, 2);
    }
    ctx.restore();
  }

  // Floating cork buoy holding wind pennant pole on the pond surface so it never ends flat in water!
  const wind = WIND_MODES[(duel.windIdx || 0) % WIND_MODES.length];
  const flagX = Math.round((duel.spot.waterX + dir * 138) - camX);
  const flagY = Math.round(duel.spot.waterY - 26);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(flagX - 6, Math.round(duel.spot.waterY) - 2, 13, 5);
  ctx.fillStyle = "#b87a4a";
  ctx.fillRect(flagX - 5, Math.round(duel.spot.waterY) - 1, 11, 3);
  ctx.fillStyle = "#f7ecd8";
  ctx.fillRect(flagX - 4, Math.round(duel.spot.waterY) - 1, 9, 1);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(flagX - 1, flagY, 3, 25);
  ctx.fillStyle = "#fad672";
  ctx.beginPath();
  ctx.moveTo(flagX + 1, flagY + 1);
  ctx.lineTo(flagX + 1 + wind.flagDx + Math.sin(time * 7) * 2, flagY + 4);
  ctx.lineTo(flagX + 1, flagY + 9);
  ctx.closePath();
  ctx.fill();
  if (duel.phase === "poppy_aim" && drawPixelText) {
    const tag = `${wind.label}: ${wind.stoneHint}`;
    const tagW = tag.length * 4 + 8;
    const tagX = Math.max(8, Math.min((viewW || 480) - tagW - 8, Math.round(flagX - tagW * 0.5)));
    // Float cleanly in open twilight sky above both the flag AND the floating lilypad platform!
    const tagY = Math.max(38, Math.min(flagY - 38, 108));
    ctx.fillStyle = "rgba(27, 18, 36, 0.90)";
    ctx.fillRect(tagX, tagY, tagW, 11);
    ctx.strokeStyle = "rgba(250, 214, 114, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(tagX + 0.5, tagY + 0.5, tagW - 1, 10);
    drawPixelText(ctx, tagX + 4, tagY + 3, tag, "#fce4bc", "#1b1224");
  }
  // Golden constructive-interference shimmer when Poppy beats R.'s mark!
  if (duel.lastWinner === "poppy" && (duel.phase === "round_end" || duel.phase === "won") && duel.heroBestX > 0 && duel.poppyBestX > 0) {
    const midWaveX = Math.round(((duel.heroBestX + duel.poppyBestX) * 0.5) - camX);
    ctx.save();
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(midWaveX, Math.round(duel.spot.waterY), 18 + Math.sin(time * 8) * 3, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Distance marker flags bobbing on tiny cork buoys so neither flag terminates raw on open water.
  if (duel.heroBestX > 0 && duel.phase !== "hero_windup") {
    const mx = Math.round(duel.heroBestX - camX);
    const wy = Math.round(duel.spot.waterY + Math.sin(time * 4) * 1);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(mx - 4, wy - 1, 10, 4);
    ctx.fillStyle = "#8a5a3a"; ctx.fillRect(mx - 3, wy, 8, 2);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(mx, wy - 15, 2, 15);
    ctx.fillStyle = "#c9ebf2"; ctx.fillRect(mx + 2, wy - 14, 8, 6);
    if (drawPixelText) drawPixelText(ctx, mx - 4, wy - 23, "R.", "#c9ebf2", "#1b1224");
  }
  if (duel.poppyBestX > 0 && (duel.phase === "round_end" || duel.phase === "won")) {
    const mx = Math.round(duel.poppyBestX - camX);
    const wy = Math.round(duel.spot.waterY + Math.cos(time * 4) * 1);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(mx - 4, wy - 1, 10, 4);
    ctx.fillStyle = "#b87a4a"; ctx.fillRect(mx - 3, wy, 8, 2);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(mx, wy - 17, 2, 17);
    ctx.fillStyle = "#fad672"; ctx.fillRect(mx + 2, wy - 16, 10, 6);
    if (drawPixelText) drawPixelText(ctx, mx - 6, wy - 26, "YOU", "#fad672", "#1b1224");
  }

  // Expanding concentric ripples & water splash droplets
  for (const rp of duel.ripples) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - rp.life / rp.maxLife);
    ctx.strokeStyle = rp.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(Math.round(rp.x - camX), Math.round(rp.y), rp.r, rp.r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const sp of duel.splashes) {
    ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.fillRect(Math.round(sp.x - camX), Math.round(sp.y), 2, 2);
  }
  ctx.globalAlpha = 1;

  // Flying skipping stones
  for (const [stone, col] of [[duel.heroStone, "#dde6f2"], [duel.poppyStone, duel.poppyStone?.color || "#fad672"]]) {
    if (!stone) continue;
    const sx = Math.round(stone.x - camX);
    const sy = Math.round(stone.y);
    ctx.fillStyle = "#1b1224"; ctx.fillRect(sx - 3, sy - 2, 6, 4);
    ctx.fillStyle = col; ctx.fillRect(sx - 2, sy - 1, 4, 2);
  }

  // Floating hearts on winning a round
  for (const h of duel.hearts) {
    const hx2 = Math.round(h.x - camX);
    const hy2 = Math.round(h.y);
    ctx.globalAlpha = Math.max(0, 1 - h.life / 1.2);
    ctx.fillStyle = "#f8bcc8";
    ctx.fillRect(hx2 - 2, hy2, 2, 2); ctx.fillRect(hx2 + 1, hy2, 2, 2);
    ctx.fillRect(hx2 - 1, hy2 + 1, 3, 2); ctx.fillRect(hx2, hy2 + 3, 1, 1);
  }
  ctx.globalAlpha = 1;

  // Crisp power gauge & stone picker during Poppy's aim turn!
  if (duel.phase === "poppy_aim" && drawPixelText) {
    const st = STONE_DUEL_TYPES[duel.stoneIdx % STONE_DUEL_TYPES.length];
    const px = Math.round(duel.spot.x - camX);
    const py = Math.round(duel.spot.y - 74);
    const gw = 58;
    const gx = Math.max(8, Math.min((viewW || 480) - gw - 8, Math.round(px - gw * 0.5)));
    ctx.fillStyle = "rgba(27, 18, 36, 0.94)";
    ctx.fillRect(gx - 2, py - 2, gw + 4, 10);
    ctx.fillStyle = "#483a4d"; ctx.fillRect(gx, py, gw, 6);
    const s0 = Math.round(gw * st.sweet[0]);
    const s1 = Math.round(gw * st.sweet[1]);
    ctx.fillStyle = "#fad672"; ctx.fillRect(gx + s0, py, s1 - s0, 6);
    const cur = Math.round(gx + (gw - 2) * duel.power);
    ctx.fillStyle = "#fff9ee"; ctx.fillRect(cur, py - 2, 2, 10);
    // Solid dark-plum pills behind labels so parentheses & letters stay crisp over any sky/roof!
    const topTag = `${st.label} (L)`;
    const topW = topTag.length * 4 + 6;
    const topX = Math.round(gx + gw * 0.5 - topW * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.90)";
    ctx.fillRect(topX, py - 13, topW, 9);
    drawPixelText(ctx, topX + 3, py - 11, topTag, st.color, "#1b1224");
    const botTag = "THROW (A)";
    const botW = botTag.length * 4 + 6;
    const botX = Math.round(gx + gw * 0.5 - botW * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.90)";
    ctx.fillRect(botX, py + 10, botW, 9);
    drawPixelText(ctx, botX + 3, py + 12, botTag, "#fad672", "#1b1224");
  }

  // Alternating R. banter bubble lifted clear above the stone timing bar during Poppy's aim turn!
  if (activeBubbles && duel.heroLine && duel.heroLineTimer > 0) {
    const aimClearLift = duel.phase === "poppy_aim" ? 108 : 58;
    activeBubbles.push({
      name: heroName || "R.",
      text: duel.heroLine,
      screenX: duel.phase === "poppy_aim" ? hx - 14 : hx,
      headY: hy - aimClearLift,
      dist: 0,
      priority: -3,
    });
  }
}
