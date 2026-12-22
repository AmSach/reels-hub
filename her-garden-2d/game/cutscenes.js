// Modular Task Unlock Engine, True 100% Completion Calculator,
// 3 Separate Secret Cutscenes, and the 5-Phase Grand 100% Dawn Cutscene.
// Keeping this isolated from engine.js preserves strict layering & clarity.

import { LETTERS, MEMORY_STARS, WORLD_WIDTH } from "./story_pack.js";
import { LANTERNS, POLAROID_PICKUPS } from "./level.js";
import { SIDEQUEST_CATALOG } from "./sidequests.js";

// Step 1: Evaluate whether a letter's unlock task is complete (returns { unlocked, cur, need, text }).
export function evalLetterTask(letter, stats, runtime) {
  const t = letter?.task;
  if (!t || t.type === "free") return { unlocked: true, cur: 1, need: 1, text: "Open" };

  const items = stats.items || {};
  switch (t.type) {
    case "poppies": {
      const cur = Number(items.poppies || 0);
      return { unlocked: cur >= t.need, cur, need: t.need, text: `Pick poppies (${cur}/${t.need})` };
    }
    case "bunny": {
      const cur = Number(items.bunny_charm || 0);
      return { unlocked: cur >= 1, cur, need: 1, text: cur >= 1 ? "Bunny charm gifted" : "Pet a bunny [E]" };
    }
    case "waterfall": {
      const cur = Number(items.waterfall_mist || 0);
      return { unlocked: cur >= 1, cur, need: 1, text: cur >= 1 ? "Mist-washed" : "Step in Act II waterfall mist" };
    }
    case "bells": {
      const cur = runtime ? runtime.bells.filter((b) => b.rung).length : Number(items.wind_bells || 0);
      return { unlocked: cur >= t.need, cur, need: t.need, text: `Ring bamboo bells (${cur}/${t.need})` };
    }
    case "chase": {
      const cur = stats.chaseWon ? 1 : 0;
      return { unlocked: cur >= 1, cur, need: 1, text: cur >= 1 ? "Fireflies caught" : "Outrun Jade Pool fireflies" };
    }
    case "gift_umbrella": {
      const cur = Number(items.umbrella_charm || 0);
      return { unlocked: cur >= 1, cur, need: 1, text: cur >= 1 ? "Umbrella charm received" : "Meet him under Act V willow" };
    }
    case "calm_pond": {
      const cur = Math.min(t.need, Number(items.pond_calm || 0));
      return { unlocked: cur >= t.need, cur, need: t.need, text: `Pond ripples / calm frog (${cur}/${t.need})` };
    }
    case "lanterns": {
      const cur = stats.litLanternIds ? stats.litLanternIds.size : 0;
      return { unlocked: cur >= t.need, cur, need: t.need, text: `Light lanterns (${cur}/${t.need})` };
    }
    case "crystals": {
      const cur = Number(items.dusk_crystals || 0);
      return { unlocked: cur >= t.need, cur, need: t.need, text: `Dusk crystals (${cur}/${t.need})` };
    }
    case "gift_ribbon": {
      const cur = Number(items.wishing_ribbon || 0);
      return { unlocked: cur >= 1, cur, need: 1, text: cur >= 1 ? "Wishing Ribbon gifted" : "Meet him before the shrine gate" };
    }
    case "stars_or_letters": {
      const stars = stats.memoryIds ? stats.memoryIds.size : 0;
      const lettersFound = stats.foundIds ? stats.foundIds.size : 0;
      const unlocked = stars >= t.need || lettersFound >= 8;
      return {
        unlocked,
        cur: Math.min(t.need, stars),
        need: t.need,
        text: unlocked ? "Ready" : `Stars ${stars}/3 or Letters ${lettersFound}/8`,
      };
    }
    default:
      return { unlocked: true, cur: 1, need: 1, text: "Open" };
  }
}

// Step 2: True 100% Completion Calculator (strictly separate from reaching the Prom-posal tree!).
export function computeCompletion(stats) {
  const letters = stats.foundIds?.size || 0;
  const stars = stats.memoryIds?.size || 0;
  const polaroids = stats.polaroidIds?.size || 0;
  const lanterns = stats.litLanternIds?.size || 0;
  const sidequests = stats.sidequestsDone?.size || 0;
  const chase = stats.chaseWon ? 1 : 0;
  const catNote = stats.bonusCatRead ? 1 : 0;

  const done = letters + stars + polaroids + lanterns + sidequests + chase + catNote;
  const total = LETTERS.length + MEMORY_STARS.length + POLAROID_PICKUPS.length + LANTERNS.length + SIDEQUEST_CATALOG.length + 2;
  const pct = Math.min(100, Math.round((done / total) * 100));
  return {
    done,
    total,
    pct,
    isComplete: done >= total,
    breakdown: {
      letters: `${letters}/${LETTERS.length}`,
      stars: `${stars}/${MEMORY_STARS.length}`,
      polaroids: `${polaroids}/${POLAROID_PICKUPS.length}`,
      lanterns: `${lanterns}/${LANTERNS.length}`,
      sidequests: `${sidequests}/${SIDEQUEST_CATALOG.length}`,
      chase: chase === 1,
      catNote: catNote === 1,
    },
  };
}

// Step 3: Spawn & tick 4 separate cinematic cutscenes (3 Secret + 1 Grand 100% Finale!).
export function createSpecialCutscene(kind, runtime) {
  const base = {
    kind, // "firefly-parade" | "rainy-bench" | "starlight-echo" | "grand-100"
    t: 0,
    duration: kind === "grand-100" ? 14.0 : 5.6,
    letterbox: 0,
    banner: "",
    subBanner: "",
    particles: [],
    meteors: [],
    birds: [],
    done: false,
  };

  if (kind === "firefly-parade") {
    base.banner = "SECRET I - FIREFLY PARADE";
    base.subBanner = "The Jade Pool remembers everyone who stays curious.";
    for (let i = 0; i < 38; i++) {
      base.particles.push({ angle: (i / 38) * Math.PI * 2, radius: 14 + (i % 5) * 10, speed: 1.2 + (i % 4) * 0.25 });
    }
  } else if (kind === "rainy-bench") {
    base.banner = "SECRET II - RAINY BENCH";
    base.subBanner = "No rush. Just quiet rain, warm tea, and good company.";
    for (let i = 0; i < 24; i++) {
      base.particles.push({ x: (runtime.player.x - 160) + i * 16, y: 204 - (i % 3) * 4, phase: i * 0.5 });
    }
  } else if (kind === "starlight-echo") {
    base.banner = "SECRET III - STARLIGHT ECHO";
    base.subBanner = "Every candid stop stayed bright behind you.";
    for (let i = 0; i < 12; i++) {
      base.meteors.push({ x: 80 + i * 38, y: -12 - (i % 4) * 26, vx: -140 - (i % 3) * 28, vy: 82 + (i % 2) * 18, delay: i * 0.35 });
    }
  } else if (kind === "grand-100") {
    base.banner = "100% - DAWN OF A HUNDRED LANTERNS";
    base.subBanner = "Every letter, star, lantern, and photo found.";
    // 96 rising sky lanterns sweeping across every parallax band!
    for (let i = 0; i < 96; i++) {
      base.particles.push({
        x: 10 + ((i * 53) % 460),
        y: 268 + (i % 9) * 18,
        vy: 18 + (i % 6) * 7,
        phase: i * 0.7,
        big: i % 5 === 0,
      });
    }
    // 20 golden dawn meteors!
    for (let i = 0; i < 20; i++) {
      base.meteors.push({
        x: 140 + ((i * 47) % 380),
        y: -16 - (i % 5) * 22,
        vx: -175 - (i % 3) * 22,
        vy: 96 + (i % 2) * 16,
        delay: 5.4 + i * 0.22,
      });
    }
    // 7 V-formation birds flying across the dawn crescent!
    for (let i = 0; i < 7; i++) {
      base.birds.push({
        x: -24 - Math.abs(i - 3) * 14,
        y: 66 + Math.abs(i - 3) * 9,
        vx: 74 + (i % 2) * 8,
        color: i % 3 === 0 ? "#fad672" : i % 3 === 1 ? "#f8bcc8" : "#c9ebf2",
      });
    }
  }
  return base;
}

export function stepSpecialCutscene(sc, dt, runtime, virtualW = 480) {
  sc.t += dt;
  sc.letterbox = Math.min(1, sc.t / 0.7);
  if (sc.kind === "grand-100") {
    const targetCam = Math.max(0, Math.min(WORLD_WIDTH - virtualW, 13720 - virtualW * 0.5));
    runtime.camX += (targetCam - runtime.camX) * Math.min(1, dt * 2.5);
    for (const sl of sc.particles) {
      sl.y -= sl.vy * dt;
      sl.x += Math.sin(sc.t * 1.4 + sl.phase) * 9 * dt;
      if (sl.y < -20) sl.y = 264;
    }
    if (sc.t >= 2.8) {
      for (const bd of sc.birds) bd.x += bd.vx * dt;
    }
    for (const m of sc.meteors) {
      if (sc.t >= m.delay) { m.x += m.vx * dt; m.y += m.vy * dt; }
    }
  } else if (sc.kind === "starlight-echo") {
    for (const m of sc.meteors) {
      if (sc.t >= m.delay) { m.x += m.vx * dt; m.y += m.vy * dt; }
    }
  }
  if (sc.t >= sc.duration) sc.done = true;
}

// Step 4: Crisp 16-bit pixel rendering for all 4 special cutscenes!
export function drawSpecialCutscene(ctx, sc, runtime, imgs, virtualW, virtualH, drawPixelText) {
  const PAL = {
    inkDeep: "#1b1224",
    goldGlow: "#fad672",
    goldAmber: "#e59638",
    cream: "#fff4e2",
    sakura: "#f8bcc8",
    poppy: "#d83e3b",
    waterBright: "#58a0c4",
  };

  if (sc.kind === "firefly-parade") {
    // Glowing spiral vortex of golden fireflies forming a pulsing heart above Jade Pool!
    ctx.fillStyle = "rgba(18, 42, 48, 0.34)";
    ctx.fillRect(0, 0, virtualW, virtualH);
    const cx = Math.round(virtualW * 0.5);
    const cy = 112;
    const grow = Math.min(1, sc.t / 2.2);
    for (const pt of sc.particles) {
      const ang = pt.angle + sc.t * pt.speed;
      const hx = 16 * Math.pow(Math.sin(ang), 3);
      const hy = -(13 * Math.cos(ang) - 5 * Math.cos(2 * ang) - 2 * Math.cos(3 * ang) - Math.cos(4 * ang));
      const x = Math.round(cx + hx * (2.4 + grow * 1.4) + Math.cos(ang * 2) * (1 - grow) * 60);
      const y = Math.round(cy + hy * (2.2 + grow * 1.1));
      ctx.fillStyle = "rgba(250,214,114,0.3)";
      ctx.fillRect(x - 2, y - 2, 5, 5);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  } else if (sc.kind === "rainy-bench") {
    // Warm golden break in the clouds + glowing lotus blooms rising one by one!
    const warmth = Math.min(0.32, sc.t * 0.08);
    ctx.fillStyle = `rgba(252, 220, 178, ${warmth.toFixed(2)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
    for (let i = 0; i < sc.particles.length; i++) {
      if (sc.t < i * 0.14) continue;
      const lx = Math.round(sc.particles[i].x - runtime.camX);
      const ly = Math.round(sc.particles[i].y - Math.sin(sc.t * 3 + sc.particles[i].phase) * 2);
      if (lx < -10 || lx > virtualW + 10) continue;
      ctx.fillStyle = "rgba(248, 188, 200, 0.35)";
      ctx.fillRect(lx - 4, ly - 4, 9, 9);
      ctx.fillStyle = PAL.sakura;
      ctx.fillRect(lx - 2, ly - 1, 4, 3);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(lx - 1, ly - 2, 2, 1);
    }
    // Warm teacup icon beside player & bench!
    const tx = Math.round(runtime.player.x - runtime.camX + 16);
    const ty = Math.round(runtime.player.y - 6);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(tx, ty, 5, 4);
    ctx.fillStyle = PAL.goldAmber;
    ctx.fillRect(tx + 1, ty, 3, 1);
  } else if (sc.kind === "starlight-echo") {
    // Twilight aurora ribbons + 4 glowing drifting Polaroid frames centered on any aspect ratio!
    ctx.fillStyle = "rgba(24, 20, 56, 0.42)";
    ctx.fillRect(0, 0, virtualW, virtualH);
    const gap = Math.min(96, Math.max(58, Math.floor((virtualW - 60) / 4)));
    const startX = Math.round(virtualW * 0.5 - gap * 1.5 - 12);
    for (let i = 0; i < 4; i++) {
      const fx = startX + i * gap;
      const fy = Math.round(78 + Math.sin(sc.t * 2 + i) * 7);
      ctx.fillStyle = "rgba(252,228,188,0.22)";
      ctx.fillRect(fx - 3, fy - 3, 30, 34);
      ctx.fillStyle = PAL.cream;
      ctx.fillRect(fx, fy, 24, 28);
      ctx.fillStyle = i % 2 === 0 ? "#8a6d9c" : "#d87d7d";
      ctx.fillRect(fx + 2, fy + 2, 20, 17);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(fx + 14, fy + 5, 4, 4);
    }
    for (const m of sc.meteors) {
      if (sc.t < m.delay) continue;
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 3, 2);
      ctx.fillStyle = PAL.cream;
      ctx.fillRect(Math.round(m.x + 3), Math.round(m.y - 2), 6, 1);
      ctx.fillRect(Math.round(m.x + 8), Math.round(m.y - 4), 5, 1);
    }
  } else if (sc.kind === "grand-100") {
    // 5-PHASE GRAND 100% FINALE: DAWN OF A HUNDRED LANTERNS!
    const dawnAmt = Math.min(1, sc.t / 4.2);
    const sunriseAmt = Math.max(0, Math.min(1, (sc.t - 6.0) / 5.0));

    // Phase 1: Midnight -> Rose Dawn -> Golden Sunrise sky wash + 96 sky lanterns!
    if (dawnAmt > 0.02) {
      ctx.fillStyle = `rgba(219, 128, 162, ${(dawnAmt * 0.28).toFixed(2)})`;
      ctx.fillRect(0, 0, virtualW, virtualH);
    }
    if (sunriseAmt > 0.02) {
      ctx.fillStyle = `rgba(250, 214, 114, ${(sunriseAmt * 0.24).toFixed(2)})`;
      ctx.fillRect(0, 0, virtualW, virtualH);
    }
    for (const sl of sc.particles) {
      const lx = Math.round((sl.x / 480) * virtualW);
      const ly = Math.round(sl.y);
      const sz = sl.big ? 6 : 4;
      ctx.fillStyle = "rgba(250, 214, 114, 0.24)";
      ctx.fillRect(lx - sz, ly - sz, sz * 2 + 1, sz * 2 + 1);
      ctx.fillStyle = PAL.goldAmber;
      ctx.fillRect(lx - Math.floor(sz / 2), ly - Math.floor(sz / 2), sz, sz + 2);
      ctx.fillStyle = PAL.cream;
      ctx.fillRect(lx - 1, ly - 1, 2, 2);
    }

    const midX = Math.round(virtualW * 0.5);
    // Phase 2 (2.8s+): V-formation dawn birds + gathering cat & bunnies beneath Wishing Tree!
    if (sc.t >= 2.8) {
      for (const bd of sc.birds) {
        const bx = Math.round(bd.x);
        const by = Math.round(bd.y + Math.sin(sc.t * 14 + bd.y) * 2);
        if (bx < -10 || bx > virtualW + 10) continue;
        ctx.fillStyle = bd.color;
        ctx.fillRect(bx - 2, by, 5, 2);
        ctx.fillRect(bx - 4, by - (Math.floor(sc.t * 12) % 2 ? 2 : -1), 3, 1);
        ctx.fillRect(bx + 2, by - (Math.floor(sc.t * 12) % 2 ? 2 : -1), 3, 1);
      }
      if (imgs.giantCat) {
        ctx.drawImage(imgs.giantCat, 3 * 48, 0, 48, 48, midX - 112, 148, 48, 48);
      }
      if (imgs.bunny) {
        const hop = Math.floor(sc.t * 6) % 4;
        ctx.drawImage(imgs.bunny, hop * 24, 0, 24, 20, midX - 62, 173, 24, 20);
        ctx.drawImage(imgs.bunny, ((hop + 2) % 4) * 24, 0, 24, 20, midX + 46, 173, 24, 20);
      }
    }

    // Phase 3 (5.4s+): 20 meteors + glowing pulsing pixel HEART constellation above Wishing Tree!
    if (sc.t >= 5.4) {
      for (const m of sc.meteors) {
        if (sc.t < m.delay) continue;
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(Math.round(m.x), Math.round(m.y), 3, 2);
        ctx.fillStyle = PAL.cream;
        ctx.fillRect(Math.round(m.x + 3), Math.round(m.y - 2), 9, 1);
        ctx.fillRect(Math.round(m.x + 10), Math.round(m.y - 4), 7, 1);
      }
      const pulse = 1 + Math.sin(sc.t * 5) * 0.08;
      const hCx = Math.round(virtualW * 0.52);
      const hCy = 86;
      const hAlpha = Math.min(1, (sc.t - 5.4) / 1.4);
      ctx.globalAlpha = hAlpha;
      for (let i = 0; i < 42; i++) {
        const ang = (i / 42) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(ang), 3);
        const hy = -(13 * Math.cos(ang) - 5 * Math.cos(2 * ang) - 2 * Math.cos(3 * ang) - Math.cos(4 * ang));
        const px = Math.round(hCx + hx * 2.5 * pulse);
        const py = Math.round(hCy + hy * 2.1 * pulse);
        ctx.fillStyle = i % 2 === 0 ? PAL.goldGlow : PAL.sakura;
        ctx.fillRect(px - 1, py - 1, 2, 2);
      }
      ctx.globalAlpha = 1;
    }

    // Phase 4 (8.8s+): Golden shockwave ring + Poppy & Companion standing together w/ bouquet + petal blizzard!
    if (sc.t >= 8.8) {
      const ringT = Math.min(1, (sc.t - 8.8) / 1.8);
      if (ringT < 1) {
        ctx.strokeStyle = `rgba(250, 214, 114, ${(1 - ringT).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(midX, 166, 12 + ringT * Math.max(185, virtualW * 0.45), 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 64; i++) {
        const px = ((i * 29 + Math.floor(sc.t * 140)) % (virtualW + 30)) - 15;
        const py = ((i * 41 + Math.floor(sc.t * 68)) % virtualH);
        ctx.fillStyle = i % 3 === 0 ? PAL.sakura : i % 3 === 1 ? PAL.goldGlow : PAL.cream;
        ctx.fillRect(px, py, 2, 2);
      }
    }
    if (imgs.companion && imgs.poppy) {
      const popFrameX = sc.t >= 8.8 ? 7 * 48 : 0;
      const popFrameY = sc.t >= 8.8 ? 5 * 48 : 0;
      ctx.drawImage(imgs.poppy, popFrameX, popFrameY, 48, 48, midX - 34, 150, 48, 48);
      ctx.save();
      ctx.translate(midX + 16, 192);
      ctx.scale(-1, 1);
      const cFrame = sc.t < 6.0 ? 0 : sc.t < 8.4 ? 6 : 7;
      ctx.drawImage(imgs.companion, cFrame * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
  }

  // Letterbox cinema bars & crisp title card!
  const barH = Math.round(sc.letterbox * 28);
  ctx.fillStyle = PAL.inkDeep;
  ctx.fillRect(0, 0, virtualW, barH);
  ctx.fillRect(0, virtualH - barH, virtualW, barH);

  if (sc.t > 0.6) {
    const bw = sc.banner.length * 4;
    drawPixelText(ctx, Math.round((virtualW - bw) * 0.5), 11, sc.banner, PAL.goldGlow, PAL.inkDeep);
    const sw = "SPACE TO SKIP";
    drawPixelText(ctx, virtualW - sw.length * 4 - 10, virtualH - 15, sw, PAL.cream, PAL.inkDeep);
  }
  if (sc.kind === "grand-100" && sc.t >= 11.4) {
    drawPixelText(ctx, Math.round(virtualW * 0.5 - 64), virtualH - 15, "THANK YOU FOR PLAYING", PAL.sakura, PAL.inkDeep);
  }
}
