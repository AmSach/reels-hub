// Modular Task Unlock Engine, True 100% Completion Calculator,
// 3 Story-Linked Secret Cutscenes (with Polaroid photo reference slots & rewards),
// and the Full-Cast 5-Phase Grand 100% Dawn Curtain Call.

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
      const dogCleared = Boolean(runtime?.dogBoss?.defeated);
      const unlocked = dogCleared || stars >= t.need || lettersFound >= 8;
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

// Step 3: Spawn & tick 4 story-linked cinematic cutscenes w/ memory callbacks & photo slots!
export function createSpecialCutscene(kind, runtime) {
  const base = {
    kind, // "firefly-parade" | "rainy-bench" | "starlight-echo" | "grand-100"
    t: 0,
    duration: kind === "grand-100" ? 14.5 : kind === "starlight-echo" ? 8.6 : 8.0,
    letterbox: 0,
    banner: "",
    beats: [],
    rewardLabel: "",
    particles: [],
    meteors: [],
    birds: [],
    done: false,
  };

  if (kind === "firefly-parade") {
    base.banner = "SECRET I - THE CALICO CAT & FIREFLIES";
    base.rewardLabel = "Unlocked: Glowing Firefly Hairpin + Orbiting Cat-Lantern";
    base.beats = [
      { from: 0.4, to: 2.9, title: "Remember the stray cat by the stairs?", text: "You stopped mid-sentence just to pet it while the shuttle pulled away without us." },
      { from: 2.9, to: 5.5, title: "A Quiet Evening Snapshot", text: "A saved keepsake frame for a stray cat, warm chai, or slow night walk." },
      { from: 5.5, to: 8.1, title: "Cosmetic Reward Unlocked", text: "You got a glowing Firefly Hairpin (Style Mirror) + an orbiting golden cat-lantern!" },
    ];
    for (let i = 0; i < 40; i++) {
      base.particles.push({ angle: (i / 40) * Math.PI * 2, radius: 14 + (i % 5) * 10, speed: 1.0 + (i % 4) * 0.25 });
    }
  } else if (kind === "rainy-bench") {
    base.banner = "SECRET II - BLUE AWNING CALLBACK";
    base.rewardLabel = "Unlocked: Summonable Red Umbrella [U] Anywhere";
    base.beats = [
      { from: 0.4, to: 3.0, title: "Reference: Note 07 - The Rain Walk", text: "Zero umbrella, one wobbling steel bench, and half a jacket trying to fight a monsoon." },
      { from: 3.0, to: 5.6, title: "Blue Awning Snapshot", text: "A saved keepsake frame for rainy evenings and steamed-up glasses." },
      { from: 5.6, to: 8.1, title: "Cosmetic Reward Unlocked", text: "Press [U] anytime to pop open the red lacquer umbrella anywhere in the valley!" },
    ];
    for (let i = 0; i < 24; i++) {
      base.particles.push({ x: (runtime.player.x - 160) + i * 16, y: (i * 23) % 240, vy: 150 + (i % 4) * 28, phase: i * 0.5 });
    }
  } else if (kind === "starlight-echo") {
    base.banner = "SECRET III - FOUR CANDID STOPS";
    base.rewardLabel = "Unlocked: Starlight Petal Dash Trail";
    base.beats = [
      { from: 0.4, to: 3.0, title: "Stop 01 -> 02", text: "Sugar cubes vs sugar powder at GAEE's induction, straight into lukewarm canteen snacks." },
      { from: 3.0, to: 5.8, title: "Stop 03 -> 04", text: "One earphone each outside the metro, crooked bakery signs, and soaked cuffs by Raju's stall." },
      { from: 5.8, to: 8.7, title: "Cosmetic Reward Unlocked", text: "Your Petal Dash [Shift] now leaves a glowing rainbow-gold starlight trail!" },
    ];
    for (let i = 0; i < 14; i++) {
      base.meteors.push({ x: 80 + i * 36, y: -12 - (i % 4) * 26, vx: -140 - (i % 3) * 28, vy: 82 + (i % 2) * 18, delay: i * 0.32 });
    }
  } else if (kind === "grand-100") {
    base.banner = "100% - FULL VALLEY CURTAIN CALL";
    base.rewardLabel = "Everything found. Replay anytime from Journal [J].";
    base.beats = [
      { from: 0.4, to: 3.1, title: "From a questionable sugar-powder question at GAEE...", text: "You read all 12 notes, lit every lantern, and explored every corner." },
      { from: 3.1, to: 6.0, title: "...past awful snacks, mud banks, and gusty cliffs...", text: "Dadi, Maya, Kabir, Uncle, Jiya, Dev, Raju, and Tara came out to wave." },
      { from: 6.0, to: 8.9, title: "...while Dev still missed his E-string...", text: "Jiya hung the yellow lantern anyway. The whole street knew both stories." },
      { from: 8.9, to: 11.7, title: "Under the Wishing Tree", text: "A saved keepsake frame for your favorite photo together right here." },
      { from: 11.7, to: 14.6, title: "Thanks for walking the whole valley.", text: "Stay on the Forever Pier as long as you like. Sky lanterns stay open." },
    ];
    for (let i = 0; i < 96; i++) {
      base.particles.push({
        x: 10 + ((i * 53) % 460),
        y: 268 + (i % 9) * 18,
        vy: 18 + (i % 6) * 7,
        phase: i * 0.7,
        big: i % 5 === 0,
      });
    }
    for (let i = 0; i < 20; i++) {
      base.meteors.push({
        x: 140 + ((i * 47) % 380),
        y: -16 - (i % 5) * 22,
        vx: -175 - (i % 3) * 22,
        vy: 96 + (i % 2) * 16,
        delay: 5.4 + i * 0.22,
      });
    }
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

export function activeBeatForCutscene(sc) {
  if (!sc || !sc.beats) return null;
  return sc.beats.find((b) => sc.t >= b.from && sc.t < b.to) || null;
}

export function stepSpecialCutscene(sc, dt, runtime, virtualW = 480) {
  sc.t += dt;
  sc.letterbox = Math.min(1, sc.t / 0.65);
  if (sc.kind === "grand-100") {
    const targetCam = Math.max(0, Math.min(WORLD_WIDTH - virtualW, 16240 - virtualW * 0.5));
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

// Helper: draw crisp tilted vintage Polaroid frame containing actual photo_placeholder.png!
function drawPolaroidCard(ctx, imgs, cx, cy, w, h, tilt, tag, introU = 1) {
  const u = Math.max(0, Math.min(1, introU));
  const eased = 1 - Math.pow(1 - u, 3);
  const slideY = Math.round((1 - eased) * 12);
  const scale = 0.84 + eased * 0.16;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, eased * 1.15));
  ctx.translate(cx, cy + slideY);
  ctx.scale(scale, scale);
  ctx.rotate(tilt * eased);
  ctx.fillStyle = "rgba(10, 6, 18, 0.52)";
  ctx.fillRect(-w / 2 + 3, -h / 2 + 3, w, h);
  ctx.fillStyle = "#fbf5e8";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = "#2c1b33";
  ctx.lineWidth = 1;
  ctx.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
  if (imgs.photoPlaceholder) {
    ctx.drawImage(imgs.photoPlaceholder, -w / 2 + 4, -h / 2 + 4, w - 8, h - 16);
  } else {
    ctx.fillStyle = "#4b436e";
    ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 16);
  }
  ctx.fillStyle = "#6e3d4c";
  ctx.fillRect(-Math.min(w - 16, tag.length * 2) / 2, h / 2 - 7, Math.min(w - 16, tag.length * 2), 2);
  ctx.restore();
}

// Step 4: Story-rich pixel scene staging + Polaroid reference frames!
export function drawSpecialCutscene(ctx, sc, runtime, imgs, virtualW, virtualH, drawPixelText) {
  const PAL = {
    inkDeep: "#1b1224",
    goldGlow: "#fad672",
    goldAmber: "#e59638",
    cream: "#fff4e2",
    sakura: "#f8bcc8",
  };
  const midX = Math.round(virtualW * 0.5);
  // Gentle ~1.3 Hz idle breathing offsets and periodic soft blink cycles across cutscenes.
  const breathCycle = (phase = 0) => (Math.sin(sc.t * Math.PI * 2 * 1.3 + phase) > 0.55 ? -1 : 0);
  const blinkTick = (period = 3.6, offset = 0) => ((sc.t + offset) % period) > (period - 0.16);
  const poppyBreath = breathCycle(0);
  const compBreath = breathCycle(1.4);
  const catBreath = breathCycle(2.6);

  if (sc.kind === "firefly-parade") {
    ctx.fillStyle = "rgba(16, 36, 44, 0.48)";
    ctx.fillRect(0, 0, virtualW, virtualH);
    // Warm rising fireflies behind the real cast!
    const grow = Math.min(1, sc.t / 2.2);
    for (const pt of sc.particles) {
      const ang = pt.angle + sc.t * pt.speed;
      const hx = 16 * Math.pow(Math.sin(ang), 3);
      const hy = -(13 * Math.cos(ang) - 5 * Math.cos(2 * ang) - 2 * Math.cos(3 * ang) - Math.cos(4 * ang));
      const x = Math.round(midX + hx * (2.6 + grow * 1.4) + Math.cos(ang * 2) * (1 - grow) * 48);
      const y = Math.round(92 + hy * (2.1 + grow * 0.8));
      ctx.fillStyle = "rgba(250,214,114,0.28)";
      ctx.fillRect(x - 2, y - 2, 5, 5);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    // Stage Poppy, Companion & awake Giant Cat right together with ~1.3 Hz breathing & blinks!
    if (imgs.giantCat) {
      const catFrame = blinkTick(3.8, 0.8) ? 2 : 3;
      ctx.drawImage(imgs.giantCat, catFrame * 48, 0, 48, 48, midX - 24, 152 + catBreath, 48, 48);
    }
    if (imgs.poppy) {
      const pCol = blinkTick(3.4, 0.2) ? 3 : 6;
      const pRow = blinkTick(3.4, 0.2) ? 0 : 5;
      ctx.drawImage(imgs.poppy, pCol * 48, pRow * 48, 48, 48, midX - 68, 152 + poppyBreath, 48, 48);
    }
    if (imgs.companion) {
      ctx.save();
      ctx.translate(midX + 52, 194 + compBreath);
      ctx.scale(-1, 1);
      ctx.drawImage(imgs.companion, (blinkTick(4.2, 1.3) ? 0 : 3) * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
    // Center Polaroid placeholder slot slides and scales in during beat 2!
    if (sc.t >= 2.7 && sc.t < 5.7) {
      drawPolaroidCard(ctx, imgs, midX, 102, 76, 62, -0.04, "SECRET CAT", (sc.t - 2.7) / 0.48);
    }
  } else if (sc.kind === "rainy-bench") {
    ctx.fillStyle = "rgba(32, 34, 62, 0.44)";
    ctx.fillRect(0, 0, virtualW, virtualH);
    // Live diagonal monsoon rain streaks + umbrella dome splash plinks!
    ctx.fillStyle = "rgba(182, 212, 240, 0.56)";
    for (const rp of sc.particles) {
      const rx = ((rp.x - sc.t * 44) % virtualW + virtualW) % virtualW;
      const ry = ((rp.y + sc.t * rp.vy) % virtualH + virtualH) % virtualH;
      ctx.fillRect(Math.round(rx), Math.round(ry), 1, 7);
    }
    for (let pi = 0; pi < 3; pi++) {
      const pPhase = (sc.t * 2.2 + pi * 0.33) % 1;
      const px = Math.round(midX - 18 + pi * 18);
      const py = Math.round(126 + pPhase * -4);
      ctx.globalAlpha = Math.max(0, 1 - pPhase) * 0.65;
      ctx.fillStyle = "#c9ebf2";
      ctx.fillRect(px - 2, py, 2, 1);
      ctx.fillRect(px + 2, py, 2, 1);
    }
    ctx.globalAlpha = 1;
    // Warm golden chai glow pool + glowing lotus blooms!
    const gr = ctx.createRadialGradient(midX, 158, 12, midX, 158, 130);
    gr.addColorStop(0, "rgba(250, 214, 114, 0.28)");
    gr.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, virtualW, virtualH);
    // Bench + Poppy & Companion sharing ONE red lacquer umbrella + two steaming paper chai cups!
    if (imgs.tiles) {
      ctx.drawImage(imgs.tiles, 12 * 16, 80, 16, 16, midX - 16, 180, 16, 16);
      ctx.drawImage(imgs.tiles, 13 * 16, 80, 16, 16, midX, 180, 16, 16);
    }
    if (imgs.poppy) {
      const pCol = blinkTick(3.5, 0.5) ? 3 : 1;
      const pRow = blinkTick(3.5, 0.5) ? 0 : 5;
      ctx.drawImage(imgs.poppy, pCol * 48, pRow * 48, 48, 48, midX - 38, 152 + poppyBreath, 48, 48);
    }
    if (imgs.companion) {
      ctx.save();
      ctx.translate(midX + 18, 194 + compBreath);
      ctx.scale(-1, 1);
      ctx.drawImage(imgs.companion, 5 * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
    if (imgs.umbrella) {
      ctx.save();
      ctx.translate(midX, 156 + compBreath);
      ctx.rotate(Math.sin(sc.t * 1.9) * 0.036);
      ctx.drawImage(imgs.umbrella, -24, -34);
      ctx.restore();
    }
    // Two steaming paper cups!
    for (const ox of [-6, 4]) {
      ctx.fillStyle = PAL.cream;
      ctx.fillRect(midX + ox, 184, 5, 5);
      ctx.fillStyle = PAL.goldAmber;
      ctx.fillRect(midX + ox + 1, 184, 3, 1);
      const sy = 178 - Math.floor((sc.t * 6 + ox) % 8);
      ctx.fillStyle = "rgba(255,244,226,0.65)";
      ctx.fillRect(midX + ox + 2, sy, 2, 2);
    }
    if (sc.t >= 2.8 && sc.t < 5.7) {
      drawPolaroidCard(ctx, imgs, midX, 86, 76, 62, 0.03, "RAIN WALK", (sc.t - 2.8) / 0.48);
    }
  } else if (sc.kind === "starlight-echo") {
    ctx.fillStyle = "rgba(20, 18, 48, 0.54)";
    ctx.fillRect(0, 0, virtualW, virtualH);
    const gap = Math.min(98, Math.max(66, Math.floor((virtualW - 56) / 4)));
    const startX = Math.round(midX - gap * 1.5);
    for (let i = 0; i < 4; i++) {
      const fx = startX + i * gap;
      const fy = Math.round(112 + Math.sin(sc.t * 2 + i * 1.3) * 6);
      const tilt = (i % 2 === 0 ? -1 : 1) * 0.06;
      drawPolaroidCard(ctx, imgs, fx, fy, 56, 48, tilt, `PHOTO 0${i + 1}`, (sc.t - i * 0.25) / 0.55);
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
    const dawnAmt = Math.min(1, sc.t / 4.2);
    const sunriseAmt = Math.max(0, Math.min(1, (sc.t - 6.0) / 5.0));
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
    // Full cast curtain call: Giant Cat, Bunnies, AND cheering Village Cast!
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
        const catFrame = blinkTick(4.0, 1.1) ? 2 : 3;
        ctx.drawImage(imgs.giantCat, catFrame * 48, 0, 48, 48, midX - 118, 148 + catBreath, 48, 48);
      }
      if (imgs.bunny) {
        const hop = Math.floor(sc.t * 6) % 4;
        ctx.drawImage(imgs.bunny, hop * 24, 0, 24, 20, midX - 68, 173, 24, 20);
        ctx.drawImage(imgs.bunny, ((hop + 2) % 4) * 24, 0, 24, 20, midX + 54, 173, 24, 20);
      }
      if (imgs.villagers) {
        const vf = Math.floor(sc.t * 4) % 2;
        // Dadi, Maya, Kabir, Jiya, Dev, Raju waving across both sides!
        const sxScale = virtualW / 480;
        const cast = [
          { dx: Math.round(-176 * sxScale), row: 0, col: 0, flip: false },
          { dx: Math.round(-144 * sxScale), row: 0, col: 1, flip: false },
          { dx: Math.round(112 * sxScale), row: 0, col: 3, flip: true },
          { dx: Math.round(144 * sxScale), row: 1, col: 1, flip: true },
          { dx: Math.round(176 * sxScale), row: 1, col: 0, flip: true },
        ];
        for (const member of cast) {
          ctx.save();
          ctx.translate(midX + member.dx, 192);
          if (member.flip) ctx.scale(-1, 1);
          ctx.drawImage(imgs.villagers, (member.col * 2 + vf) * 48, member.row * 48, 48, 48, -24, -44, 48, 48);
          ctx.restore();
        }
      }
    }
    if (sc.t >= 5.4) {
      for (const m of sc.meteors) {
        if (sc.t < m.delay) continue;
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(Math.round(m.x), Math.round(m.y), 3, 2);
        ctx.fillStyle = PAL.cream;
        ctx.fillRect(Math.round(m.x + 3), Math.round(m.y - 2), 9, 1);
        ctx.fillRect(Math.round(m.x + 10), Math.round(m.y - 4), 7, 1);
      }
    }
    // Center Polaroid finale slot!
    if (sc.t >= 8.9 && sc.t < 12.2) {
      drawPolaroidCard(ctx, imgs, midX, 92, 84, 68, -0.02, "OUR FINALE", (sc.t - 8.9) / 0.52);
    }
    if (imgs.companion && imgs.poppy) {
      const pBlink = sc.t < 8.8 && blinkTick(3.6, 0.3);
      const popFrameX = (pBlink ? 3 : sc.t >= 8.8 ? 7 : 0) * 48;
      const popFrameY = (pBlink ? 0 : sc.t >= 8.8 ? 5 : 0) * 48;
      ctx.drawImage(imgs.poppy, popFrameX, popFrameY, 48, 48, midX - 34, 150 + poppyBreath, 48, 48);
      ctx.save();
      ctx.translate(midX + 16, 192 + compBreath);
      ctx.scale(-1, 1);
      const cFrame = sc.t < 6.0 ? 0 : sc.t < 8.4 ? 6 : 7;
      ctx.drawImage(imgs.companion, cFrame * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
  }

  // Letterbox cinema bars (captions rendered cleanly via razor-sharp HTML #sceneCaption!).
  const barH = Math.round(sc.letterbox * 32);
  ctx.fillStyle = PAL.inkDeep;
  ctx.fillRect(0, 0, virtualW, barH);
  ctx.fillRect(0, virtualH - barH, virtualW, barH);
  if (sc.t > 0.5) {
    const bw = sc.banner.length * 4;
    drawPixelText(ctx, Math.round((virtualW - bw) * 0.5), 11, sc.banner, PAL.goldGlow, PAL.inkDeep);
    const sw = "SPACE TO SKIP";
    drawPixelText(ctx, virtualW - sw.length * 4 - 10, 11, sw, PAL.cream, PAL.inkDeep);
  }
}
