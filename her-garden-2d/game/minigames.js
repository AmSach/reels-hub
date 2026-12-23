// Modular Interactive Toys, Rhythm Mini-Games, Environmental Puzzles & Wonder Setpieces!
// Covers BOTH OpenCode blueprints:
//   - Act II: Windmill Gear Crank (rotates breeze & unlocks high gust ribbon)
//   - Act III: Cider Cart Clap Freestyle rhythm, Season Graft tree (Spring/Autumn/Winter blossoms)
//   - Act IV: Bamboo Whisper Stealth (sound meter: moss quiet = glowing hints!)
//   - Act V: Umbrella Echo (Q/E tilt bounces falling golden rain notes into chime sockets!)
//   - Act VI: Firefly Jar DJ (3-bug 4-beat Simon Says!), Fog Glass Doodle pad, Scarab Jar push
//   - Act VII: Cairn Memory Stack (3-tone match + judging raccoon!), Dithered Mountain Eye blink
//   - Interactive World Point-to-Comment targets (world itself becomes dialogue menu!)

export const WINDMILL_CRANK = { x: 2196, y: 208 };
export const CIDER_RHYTHM_SPOT = { x: 5280, y: 208 };
export const GRAFTED_TREE_SPOT = { x: 3916, y: 192 };
export const FOG_WINDOW_SPOT = { x: 9522, y: 208 };
export const FIREFLY_DJ_SPOT = { x: 9664, y: 208 };
export const CAIRN_PUZZLE_SPOT = { x: 11824, y: 208 };
export const GOSSIP_RELAY_SPOT = { x: 4828, y: 208 };
export const TRUTH_STRETCH_SPOT = { x: 1052, y: 208 };
export const SENTENCE_FINISH_SPOT = { x: 1480, y: 192 };
export const SILENCE_CHOICE_SPOT = { x: 8148, y: 192 };

export const SCARAB_JARS = [
  { id: "sj-1", x: 10186, y: 192, targetX: 10248, lit: false },
  { id: "sj-2", x: 10280, y: 192, targetX: 10340, lit: false },
];

export const POINT_COMMENTS = [
  { x: 152, y: 186, r: 28, who: "R.", text: "My mailbox. Still leaning slightly left since 2024." },
  { x: 492, y: 210, r: 30, who: "R.", text: "That paper boat survived three rainstorms. Respect." },
  { x: 2210, y: 150, r: 44, who: "R.", text: "Big creaky mill. Crank the brass lever if you want extra wind." },
  { x: 5212, y: 182, r: 36, who: "R.", text: "Kabir's oven smells illegal. Tap on his clap beat." },
  { x: 6692, y: 162, r: 32, who: "R.", text: "Quiet zone ahead. Walk softly on moss and listen." },
  { x: 9480, y: 142, r: 42, who: "R.", text: "Look up at the clock tower. Always five minutes late." },
  { x: 10312, y: 182, r: 34, who: "R.", text: "Seriously, hold look on that spyglass toward the ridge." },
  { x: 16268, y: 152, r: 48, who: "R.", text: "The Wishing Tree. Walk under it whenever you are ready." },
];

export const WHISPER_SECRETS = [
  { x: 5620, y: 180, text: "Lantern spirit whispers: 'He practiced waving at that tree six times.'" },
  { x: 6040, y: 164, text: "Moss owl whispers: 'Crouching near the willow in rain wakes a secret umbrella.'" },
  { x: 6780, y: 164, text: "Bamboo cricket whispers: 'Carry Jiya's lantern gently across the lane.'" },
];

export const UMBRELLA_SOCKETS = [
  { id: "us-1", x: 7660, y: 132, lit: false },
  { id: "us-2", x: 8160, y: 126, lit: false },
  { id: "us-3", x: 8480, y: 134, lit: false },
];

// Active rain-note projectiles that bounce musically off Poppy's tilted red umbrella!
export function createRainNotes() {
  return [
    { x: 7640, y: 40, vy: 58, vx: 0, bouncing: false, note: 0, trail: [] },
    { x: 8140, y: 20, vy: 54, vx: 0, bouncing: false, note: 2, trail: [] },
    { x: 8460, y: 55, vy: 62, vx: 0, bouncing: false, note: 4, trail: [] },
  ];
}

export function stepRainNotes(notes, sockets, dt, player, tiltAngle) {
  let hit = null;
  if (player.x < 7350 || player.x > 8950) return hit;
  for (let i = 0; i < notes.length; i++) {
    const rn = notes[i];
    if (!rn.trail) rn.trail = [];
    for (let ti = rn.trail.length - 1; ti >= 0; ti--) {
      rn.trail[ti].life += dt;
      if (rn.trail[ti].life >= 0.48) rn.trail.splice(ti, 1);
    }
    if (rn.bouncing) {
      rn.x += rn.vx * dt;
      rn.y += rn.vy * dt;
      rn.vy += 120 * dt;
      if (Math.random() < 0.42) {
        rn.trail.push({ x: rn.x, y: rn.y, life: 0, kind: Math.random() > 0.5 ? 1 : 0 });
      }
      for (const sk of sockets) {
        if (!sk.lit && Math.hypot(rn.x - sk.x, rn.y - sk.y) < 20) {
          sk.lit = true;
          hit = { kind: "socket", socket: sk };
        }
      }
      if (rn.y > 224 || Math.abs(rn.x - player.x) > 300) {
        rn.bouncing = false;
        rn.y = 26;
        rn.x = sockets[i % sockets.length].x - 24 + (i * 12);
        rn.vx = 0;
        rn.vy = 56;
      }
    } else {
      rn.y += rn.vy * dt;
      // Bounce cleanly off Poppy's open red lacquer dome!
      if (player.umbrellaOpen && player.umbrellaProg > 0.6 && Math.abs(rn.x - player.x) < 22 && rn.y >= player.y - 54 && rn.y <= player.y - 34) {
        rn.bouncing = true;
        rn.vy = -128;
        rn.vx = Math.sin(tiltAngle) * 210 + (player.facing * 24);
        hit = { kind: "bounce", note: rn.note, x: rn.x, y: rn.y };
      } else if (rn.y > 218) {
        rn.y = 24 + (i * 10);
        rn.x = sockets[i % sockets.length].x - 16 + (Math.sin(performance.now() * 0.001 + i) * 18);
      }
    }
  }
  return hit;
}

export function drawMinigameWorldProps(ctx, camX, time, runtime, virtualW) {
  const memory = runtime.stats?.memory || runtime.memory || {};
  // 1. Windmill Brass Crank Lever (Act II)
  const wcX = Math.round(WINDMILL_CRANK.x - camX);
  if (wcX > -72 && wcX < virtualW + 72) {
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(wcX - 6, WINDMILL_CRANK.y - 10, 12, 10);
    ctx.fillStyle = memory.windmillCranked ? "#fae078" : "#d08e44";
    ctx.save();
    ctx.translate(wcX, WINDMILL_CRANK.y - 10);
    ctx.rotate(runtime.windmillCrankAngle ?? (memory.windmillCranked ? 0.65 : -0.55));
    ctx.fillRect(-2, -16, 4, 16);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(-3, -18, 6, 4);
    ctx.restore();
  }

  // 2. Grafted Four-Season Sapling Tree (crisp outlined pixel cluster matching valley art!)
  const gtX = Math.round(GRAFTED_TREE_SPOT.x - camX);
  if (gtX > -72 && gtX < virtualW + 72) {
    const gy = GRAFTED_TREE_SPOT.y;
    const col = memory.graftMode === 1 ? "#f8bcc8" : memory.graftMode === 2 ? "#c9ebf2" : "#f29d38";
    const colDark = memory.graftMode === 1 ? "#c7688a" : memory.graftMode === 2 ? "#7aa4cc" : "#c05d30";
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(gtX - 4, gy - 26, 8, 26);
    ctx.fillStyle = "#5c3c2e";
    ctx.fillRect(gtX - 3, gy - 26, 6, 26);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(gtX - 2, gy - 24, 2, 22);
    // Stepped pixel-art canopy clusters with #1b1224 rim.
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(gtX - 11, gy - 48, 22, 24);
    ctx.fillRect(gtX - 15, gy - 42, 30, 14);
    ctx.fillStyle = colDark;
    ctx.fillRect(gtX - 10, gy - 46, 20, 20);
    ctx.fillRect(gtX - 14, gy - 40, 28, 12);
    ctx.fillStyle = col;
    ctx.fillRect(gtX - 9, gy - 46, 15, 13);
    ctx.fillRect(gtX - 12, gy - 41, 10, 7);
    ctx.fillRect(gtX + 2, gy - 40, 9, 8);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(gtX - 7, gy - 44, 4, 2);
    ctx.fillRect(gtX + 4, gy - 38, 2, 2);
  }

  // 2b. Grounded visual props for Fish Story, Rumor Bird Post, Silence Lantern Seat, Firefly DJ Crate, Cairn Pedestal & Carry Lamp!
  const drawTinyPost = (wx, wy, kind) => {
    const px = Math.round(wx - camX);
    if (px < -72 || px > virtualW + 72) return;
    if (kind === "fish") {
      // Wooden angling story-board placed clearly beside her with a painted blue-and-cream trout!
      const fx = px + 22;
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(fx - 2, wy - 28, 4, 28);
      ctx.fillStyle = "#8a5a3c";
      ctx.fillRect(fx - 13, wy - 38, 26, 16);
      ctx.strokeStyle = "#3a221d";
      ctx.strokeRect(fx - 12.5, wy - 37.5, 25, 15);
      ctx.fillStyle = "#58a0c4";
      ctx.fillRect(fx - 6, wy - 32, 10, 6);
      ctx.fillRect(fx + 4, wy - 33, 3, 8);
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(fx - 4, wy - 31, 2, 1);
    } else if (kind === "rumor") {
      // Charming bobbing blue rumor-bird perched clearly beside her on a taller cedar post!
      const rx = px + 22;
      const bob = Math.round(Math.sin(time * 4.2) * 1.2);
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(rx - 2, wy - 28, 4, 28);
      ctx.fillRect(rx - 5, wy - 28, 10, 2);
      ctx.fillStyle = "#316794";
      ctx.fillRect(rx - 5, wy - 35 + bob, 11, 7);
      ctx.fillStyle = "#58a0c4";
      ctx.fillRect(rx - 3, wy - 33 + bob, 6, 3);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(rx + 6, wy - 33 + bob, 3, 2);
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(rx + 2, wy - 33 + bob, 2, 2);
    } else if (kind === "seat") {
      // Warm cushioned sanctuary stone stool beside glowing mini lantern!
      ctx.fillStyle = "#565a78";
      ctx.fillRect(px - 10, wy - 8, 20, 8);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(px - 8, wy - 10, 16, 3);
      ctx.fillStyle = "rgba(250, 214, 114, 0.24)";
      ctx.beginPath(); ctx.arc(px + 14, wy - 12, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fad672";
      ctx.fillRect(px + 12, wy - 14, 4, 5);
    } else if (kind === "dj") {
      // Wooden crate holding 3 glowing color-coded firefly jars (Gold / Jade / Rose)!
      ctx.fillStyle = "#5c362c";
      ctx.fillRect(px - 14, wy - 10, 28, 10);
      ctx.strokeStyle = "#3a221d";
      ctx.strokeRect(px - 13.5, wy - 9.5, 27, 9);
      const cols = ["#fad672", "#8ce0d2", "#f8bcc8"];
      cols.forEach((c, i) => {
        const jx = px - 10 + i * 8;
        ctx.fillStyle = "#3a221d";
        ctx.fillRect(jx, wy - 20, 6, 10);
        ctx.fillStyle = c;
        ctx.fillRect(jx + 1, wy - 18, 4, 7);
      });
    } else if (kind === "cairn") {
      // Carved stone plinth with 3 distinct stacked tone stones!
      ctx.fillStyle = "#484a66";
      ctx.fillRect(px - 10, wy - 6, 20, 6);
      ctx.fillStyle = "#6e7496";
      ctx.fillRect(px - 8, wy - 11, 16, 5);
      ctx.fillStyle = "#8a92b4";
      ctx.fillRect(px - 6, wy - 16, 12, 5);
      ctx.fillStyle = "#6fa07c";
      ctx.fillRect(px - 4, wy - 20, 8, 4);
    } else if (kind === "lamp") {
      // Hanging warm festival lantern on a taller bamboo pole placed beside Poppy!
      const lx = px - 18;
      ctx.fillStyle = "#2e5c5c";
      ctx.fillRect(lx - 2, wy - 44, 3, 44);
      ctx.fillRect(lx - 2, wy - 44, 14, 3);
      ctx.fillStyle = "rgba(250, 214, 114, 0.30)";
      ctx.beginPath(); ctx.arc(lx + 11, wy - 31, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2c1b33";
      ctx.fillRect(lx + 7, wy - 37, 8, 12);
      ctx.fillStyle = "#f29d38";
      ctx.fillRect(lx + 8, wy - 36, 6, 10);
      ctx.fillStyle = "#fae078";
      ctx.fillRect(lx + 9, wy - 33, 4, 4);
    }
  };
  drawTinyPost(SILENCE_CHOICE_SPOT.x, SILENCE_CHOICE_SPOT.y, "seat");
  drawTinyPost(FIREFLY_DJ_SPOT.x, FIREFLY_DJ_SPOT.y, "dj");
  drawTinyPost(6630, 192, "lamp");

  // 3. Personal keepsake plaques hidden until real story memories are added later.
  const plaques = [];
  for (const pl of plaques) {
    const px = Math.round(pl.x - camX);
    if (px < -72 || px > virtualW + 72) continue;
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(px - 2, pl.y - 16, 4, 16);
    ctx.fillStyle = memory.namedSpots?.[pl.id] ? "#f5e3c6" : "#b89672";
    ctx.fillRect(px - 9, pl.y - 22, 18, 9);
    ctx.strokeStyle = "#3a221d";
    ctx.strokeRect(px - 8.5, pl.y - 21.5, 17, 8);
  }

  // 4. Wanted Poster placed cleanly on solid gable walls (never floating inside arches or shoji windows!).
  if (memory.wantedPosterShown) {
    for (const wp of [{ x: 4724, y: 170 }, { x: 6854, y: 158 }]) {
      const wx = Math.round(wp.x - camX);
      if (wx < -72 || wx > virtualW + 72) continue;
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(wx - 11, wp.y - 14, 22, 26);
      ctx.fillStyle = "#fff1d6";
      ctx.fillRect(wx - 9, wp.y - 12, 18, 22);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(wx - 6, wp.y - 9, 12, 2);
      ctx.fillStyle = "#5c362c";
      ctx.fillRect(wx - 4, wp.y - 4, 8, 8);
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(wx - 2, wp.y - 2, 4, 4);
    }
  }

  // 5. Bench Cushion & Teacup reward after sitting on 3+ benches!
  if ((memory.benchesSat || 0) >= 3) {
    for (const [bx, by, bk] of runtime.scatterRef || []) {
      if (bk !== "bench") continue;
      const sx = Math.round(bx - camX);
      if (sx < -72 || sx > virtualW + 72) continue;
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(sx + 6, by - 9, 10, 3);
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(sx + 22, by - 10, 4, 4);
    }
  }

  // 6. Umbrella Echo floating pond chime sockets + glowing rain notes (Act V)
  if (runtime.player.x > 7200 && runtime.player.x < 9050) {
    for (const sk of runtime.umbrellaSockets || []) {
      const sx = Math.round(sk.x - camX);
      if (sx < -72 || sx > virtualW + 72) continue;
      ctx.fillStyle = sk.lit ? "rgba(250, 214, 114, 0.34)" : "rgba(180, 220, 240, 0.22)";
      ctx.beginPath(); ctx.arc(sx, sk.y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = sk.lit ? "#fae078" : "#c9ebf2";
      ctx.beginPath(); ctx.arc(sx, sk.y, 6, 0, Math.PI * 2); ctx.stroke();
    }
    for (const rn of runtime.rainNotes || []) {
      // Tiny musical eighth-note trail drifting off bounced Umbrella Echo notes.
      for (const nt of rn.trail || []) {
        const tx = Math.round(nt.x - camX);
        const ty = Math.round(nt.y - nt.life * 8);
        if (tx < -12 || tx > virtualW + 12) continue;
        ctx.globalAlpha = Math.max(0, 1 - nt.life / 0.48) * 0.78;
        ctx.fillStyle = nt.kind ? "#fae078" : "#c9ebf2";
        ctx.fillRect(tx, ty, 2, 2);
        ctx.fillRect(tx + 1, ty - 3, 1, 3);
        if (nt.kind) ctx.fillRect(tx + 1, ty - 3, 2, 1);
      }
      ctx.globalAlpha = 1;
      const rx = Math.round(rn.x - camX);
      if (rx < -12 || rx > virtualW + 12) continue;
      ctx.fillStyle = rn.bouncing ? "#fae078" : "#fff1d6";
      ctx.beginPath(); ctx.arc(rx, Math.round(rn.y), 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 7. Scarab Pushable Firefly Jars (Act VI)
  for (const sj of runtime.scarabJars || []) {
    const sx = Math.round(sj.x - camX);
    const tx = Math.round(sj.targetX - camX);
    if (sx < -32 && tx < -32) continue;
    if (sx > virtualW + 32 && tx > virtualW + 32) continue;
    // Target floor pad
    ctx.fillStyle = sj.lit ? "rgba(250, 214, 114, 0.36)" : "rgba(140, 210, 220, 0.24)";
    ctx.fillRect(tx - 8, sj.y - 3, 16, 4);
    // Glowing glass jar tilting smoothly while pushed + fluttering firefly specks inside!
    const tilt = sj.tilt || 0;
    ctx.save();
    ctx.translate(sx, sj.y);
    ctx.rotate(tilt);
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(-6, -14, 12, 14);
    ctx.fillStyle = sj.lit ? "#fae078" : "#96e0d2";
    ctx.fillRect(-4, -11, 8, 9);
    const flRate = Math.abs(tilt) > 0.02 ? 12 : 3.2;
    for (let fi = 0; fi < 2; fi++) {
      const fx = Math.round(Math.sin(time * flRate + fi * 2.4 + sx * 0.1) * 2.5);
      const fy = Math.round(-7 + Math.cos(time * (flRate * 0.85) + fi * 1.7) * 2.5);
      ctx.fillStyle = "#fff9e0";
      ctx.fillRect(fx, fy, 1, 1);
    }
    ctx.restore();
  }

  // 8. Judging pixel raccoon peeking at Cairn Memory Stack (Act VII)!
  if (runtime.raccoonTimer > 0) {
    const rx = Math.round(CAIRN_PUZZLE_SPOT.x + 26 - camX);
    if (rx > -72 && rx < virtualW + 72) {
      ctx.fillStyle = "#48485a";
      ctx.fillRect(rx - 6, CAIRN_PUZZLE_SPOT.y - 12, 12, 10);
      ctx.fillStyle = "#1c1824";
      ctx.fillRect(rx - 5, CAIRN_PUZZLE_SPOT.y - 10, 10, 3);
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(rx - 3, CAIRN_PUZZLE_SPOT.y - 9, 2, 2);
      ctx.fillRect(rx + 2, CAIRN_PUZZLE_SPOT.y - 9, 2, 2);
    }
  }

  // 9. Dithered Mountain Eye blinking majestically inside the ridge during Spyglass look!
  if (runtime.mountainEyeTimer > 0) {
    const blink = Math.abs(Math.sin(runtime.mountainEyeTimer * 2.2));
    const ex = Math.round(virtualW * 0.56);
    const ey = 128;
    const eh = Math.max(1, Math.round(blink * 10));
    ctx.fillStyle = "rgba(250, 214, 114, 0.32)";
    ctx.beginPath(); ctx.ellipse(ex, ey, 22, eh + 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3da";
    ctx.beginPath(); ctx.ellipse(ex, ey, 16, eh, 0, 0, Math.PI * 2); ctx.fill();
    if (eh > 3) {
      ctx.fillStyle = "#1c1830";
      ctx.beginPath(); ctx.arc(ex, ey, Math.min(5, eh - 1), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fae078";
      ctx.fillRect(ex - 1, ey - 2, 2, 2);
    }
  }

  // 10. Previous-run glowing muddy footprint from Restart Trick!
  if (runtime.meta?.restartCount >= 2 && runtime.meta?.lastFootprint) {
    const fx = Math.round(runtime.meta.lastFootprint.x - camX);
    if (fx > -16 && fx < virtualW + 16) {
      ctx.fillStyle = "rgba(250, 214, 114, 0.30)";
      ctx.beginPath(); ctx.arc(fx, runtime.meta.lastFootprint.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5d3b2b";
      ctx.fillRect(fx - 3, runtime.meta.lastFootprint.y - 1, 6, 3);
    }
  }

  // 11. Subtle frosted glass corner mark removed from cottage doorway until fog-doodle modal is active.
}
