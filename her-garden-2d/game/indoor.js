// Cozy Enterable Indoor Village Tea & Letter Shop!
// Walk up to the glowing doorway on Orchard Village Square (x=4952) and press [E] ENTER
// to step inside a warm fireplace bookshop w/ music player, style mirror, magical steaming tea,
// pettable purring fireplace cat, window view of drifting petals, and keepsake journal lectern.

export const INDOOR_DOOR = {
  x: 4952,
  y: 208,
  label: "Tea & Letter Shop",
};

export const INDOOR_STATIONS = [
  { id: "door", x: 72, label: "E EXIT" },
  { id: "mirror", x: 138, label: "E STYLE" },
  { id: "vinyl", x: 198, label: "E MUSIC" },
  { id: "tea", x: 264, label: "E TEA" },
  { id: "book", x: 326, label: "E JOURNAL" },
  { id: "cat", x: 370, label: "E PET" },
];

export const ROOM_FLOOR_Y = 204;

export function createIndoorState(returnX = 4952, returnY = 208) {
  return {
    active: true,
    fade: 1.0,
    x: 84,
    facing: 1,
    vx: 0,
    animTime: 0,
    walkPhase: 0,
    exiting: false,
    exitDone: false,
    returnX,
    returnY,
    teaTimer: 0,
    shake: 0,
    cleanseParticles: [],
    mirrorSpark: 0,
    catHappy: 0,
    catBubble: null,
    magicPopup: null,
    musicNoteTimer: 0,
  };
}

export function triggerIndoorTeaMagic(room, labelText = "+HEART & WARM!") {
  room.teaTimer = 1.65;
  room.shake = 0.34;
  room.magicPopup = { text: labelText, y: ROOM_FLOOR_Y - 48, timer: 1.65, maxTimer: 1.65 };
  room.cleanseParticles = [];
  // Swirling golden, rose, and cream star-motes rising around Poppy!
  const cols = ["#fad672", "#fff6e2", "#f8bcc8", "#8ce0d2"];
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    room.cleanseParticles.push({
      ang,
      radius: 10 + (i % 4) * 5,
      yOff: -4 - (i % 5) * 6,
      speed: 2.8 + (i % 3) * 0.9,
      rise: 18 + (i % 4) * 9,
      life: 0,
      maxLife: 1.25 + (i % 3) * 0.25,
      color: cols[i % cols.length],
      size: i % 3 === 0 ? 3 : 2,
    });
  }
}

export function triggerIndoorCatPet(room, hintText) {
  room.catHappy = 2.6;
  room.shake = 0.14;
  room.catBubble = { text: hintText, timer: 4.8 };
  room.magicPopup = { text: "PURR~", y: ROOM_FLOOR_Y - 44, timer: 1.35, maxTimer: 1.35 };
  for (let i = 0; i < 8; i++) {
    room.cleanseParticles.push({
      ang: (i / 8) * Math.PI * 2,
      radius: 8 + (i % 3) * 4,
      yOff: -10,
      speed: 1.8,
      rise: 22,
      life: 0,
      maxLife: 1.0,
      color: i % 2 === 0 ? "#f8bcc8" : "#fad672",
      size: 2,
      anchorX: 370,
    });
  }
}

import { clampChapterActor, expDamp } from "./physics_guard.js";

export function stepIndoorRoom(room, dt, keys) {
  // Step 1: Smooth doorway fade-in (enter) and fade-out (exit) over ~0.5s.
  if (room.exiting) {
    room.fade = Math.min(1, room.fade + dt / 0.45);
    room.vx = 0;
    if (room.fade >= 1) room.exitDone = true;
    room.animTime += dt;
    return;
  }
  room.fade = Math.max(0, room.fade - dt / 0.55);
  room.animTime += dt;
  room.shake = Math.max(0, room.shake - dt);
  room.teaTimer = Math.max(0, room.teaTimer - dt);
  room.mirrorSpark = Math.max(0, room.mirrorSpark - dt);
  room.catHappy = Math.max(0, room.catHappy - dt);
  room.musicNoteTimer = Math.max(0, room.musicNoteTimer - dt);
  if (room.catBubble) {
    room.catBubble.timer -= dt;
    if (room.catBubble.timer <= 0) room.catBubble = null;
  }
  if (room.magicPopup) {
    room.magicPopup.timer -= dt;
    room.magicPopup.y -= 14 * dt;
    if (room.magicPopup.timer <= 0) room.magicPopup = null;
  }
  for (let i = room.cleanseParticles.length - 1; i >= 0; i--) {
    const pt = room.cleanseParticles[i];
    pt.life += dt;
    pt.ang += pt.speed * dt;
    pt.yOff -= pt.rise * dt;
    if (pt.life >= pt.maxLife) room.cleanseParticles.splice(i, 1);
  }
  const moveL = keys.has("KeyA") || keys.has("ArrowLeft");
  const moveR = keys.has("KeyD") || keys.has("ArrowRight");
  const dir = (moveR ? 1 : 0) - (moveL ? 1 : 0);
  const safeDt = Math.min(0.1, Math.max(0, Number(dt) || 0));
  const targetVx = dir * 108;
  room.vx = expDamp(room.vx || 0, targetVx, dir === 0 ? 18 : 14, safeDt);
  if (dir === 0 && Math.abs(room.vx) < 1.5) room.vx = 0;
  if (dir !== 0) {
    room.facing = dir;
  }
  if (Math.abs(room.vx) > 4) {
    // Scale walk cycle FPS smoothly with actual indoor horizontal speed.
    room.walkPhase = (room.walkPhase || 0) + safeDt * (Math.abs(room.vx) / 108) * 7.2;
  }
  room.x += room.vx * safeDt;
  clampChapterActor(room, "x", null, "vx", null, { minX: 58, maxX: 364, maxAbsVx: 140 }, 180, 0);
}

export function nearestIndoorStation(room) {
  let best = null;
  let bestD = 32;
  for (const st of INDOOR_STATIONS) {
    const d = Math.abs(room.x - st.x);
    if (d < bestD) { bestD = d; best = st; }
  }
  return best;
}

export function drawIndoorRoom(ctx, room, runtime, imgs, virtualW, virtualH, drawPixelText, styledPoppySheet, drawEarAccFn, keepsakes = null) {
  const time = runtime.time;
  const offX = virtualW < 480
    ? Math.max(virtualW - 458, Math.min(-22, Math.round(virtualW * 0.5 - room.x)))
    : Math.round((virtualW - 480) * 0.5);
  const shX = room.shake > 0 ? Math.round((Math.random() - 0.5) * 4 * (room.shake / 0.34)) : 0;
  const shY = room.shake > 0 ? Math.round((Math.random() - 0.5) * 3 * (room.shake / 0.34)) : 0;

  ctx.fillStyle = "#160f1a";
  ctx.fillRect(0, 0, virtualW, virtualH);

  ctx.save();
  ctx.translate(offX + shX, shY);

  // Back wall: warm amber cream plaster + cedar wainscoting paneling.
  ctx.fillStyle = "#e8d2b2";
  ctx.fillRect(28, 36, 424, 168);
  ctx.fillStyle = "#cbb08c";
  ctx.fillRect(28, 36, 424, 12);
  ctx.fillStyle = "#5c362c";
  ctx.fillRect(28, 146, 424, 58);
  ctx.fillStyle = "#7a4a3a";
  for (let px = 38; px < 444; px += 22) {
    ctx.fillRect(px, 152, 16, 46);
  }
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(22, 26, 436, 12);
  for (let bx = 64; bx < 430; bx += 84) {
    ctx.fillRect(bx, 38, 10, 12);
  }
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(22, 26, 10, 186);
  ctx.fillRect(448, 26, 10, 186);

  // Two tall mullion windows showing soft twilight sky & drifting sakura petals outside.
  for (const wx of [112, 326]) {
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(wx - 3, 62, 54, 62);
    ctx.fillStyle = "#485284";
    ctx.fillRect(wx, 65, 48, 56);
    ctx.fillStyle = "#8a7aa8";
    ctx.fillRect(wx, 95, 48, 26);
    ctx.fillStyle = "#fce4bc";
    ctx.fillRect(wx + 34, 72, 8, 8);
    for (let pi = 0; pi < 3; pi++) {
      const py = 68 + Math.floor((time * 14 + pi * 19 + wx) % 50);
      const px = wx + 4 + Math.floor((time * 9 + pi * 17) % 40);
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(wx + 23, 65, 2, 56);
    ctx.fillRect(wx, 92, 48, 2);
    ctx.fillStyle = "#7a4a3a";
    ctx.fillRect(wx - 4, 121, 56, 4);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(wx + 6, 117, 4, 4);
    ctx.fillStyle = "#5c8c42";
    ctx.fillRect(wx + 5, 119, 6, 2);
  }

  // Tall colorful oak Bookshelf packed with book spines.
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(230, 56, 70, 94);
  ctx.fillStyle = "#5c362c";
  ctx.fillRect(234, 60, 62, 86);
  const bookCols = ["#b83a3f", "#3d8ea8", "#e5a038", "#5c8c42", "#9874c8", "#f2d6cc"];
  for (let sy = 76; sy <= 140; sy += 16) {
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(234, sy, 62, 3);
    for (let bx = 237; bx < 291; bx += 6) {
      const h = 9 + ((bx + sy) % 4);
      ctx.fillStyle = bookCols[((bx + sy) / 3 | 0) % bookCols.length];
      ctx.fillRect(bx, sy - h, 5, h);
    }
  }

  // Keepsake Photo & Memory Pin-Board (x=166..226, y=56..124, between left window & oak bookshelf!).
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(166, 56, 60, 68);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(168, 58, 56, 64);
  ctx.fillStyle = "#8a5a42";
  ctx.fillRect(170, 60, 52, 60);
  // Subtle cork grain speckles so the board looks handmade and tactile.
  ctx.fillStyle = "#a06d52";
  for (let gi = 0; gi < 16; gi++) {
    ctx.fillRect(172 + ((gi * 13) % 48), 65 + ((gi * 19) % 50), 1, 1);
  }
  // Tiny dark walnut & gold brass plaque right above the frame reading MEMORIES.
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(176, 49, 40, 11);
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(177, 50, 38, 9);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(177, 50, 38, 1);
  ctx.fillRect(177, 58, 38, 1);
  drawPixelText(ctx, 180, 52, "MEMORIES", "#fad672", "#1b1224");
  // Subtle twine string running across the top row holding pinned wax-sealed letters!
  ctx.fillStyle = "#cbb08c";
  ctx.fillRect(171, 68, 50, 1);
  ctx.fillRect(171, 82, 50, 1);
  const foundSet = runtime.stats?.foundIds || new Set();
  const polSet = runtime.stats?.polaroidIds || new Set();
  const allLetters = keepsakes?.letters || [];
  const allPols = keepsakes?.polaroids || [];
  const totalLetterSlots = 12;
  for (let li = 0; li < totalLetterSlots; li++) {
    const col = li % 6;
    const row = Math.floor(li / 6);
    const ex = 172 + col * 8;
    const ey = 66 + row * 14;
    const unlocked = li < allLetters.length ? foundSet.has(allLetters[li].id) : li < foundSet.size;
    if (unlocked) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(ex - 1, ey, 8, 7);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(ex, ey + 1, 6, 5);
      ctx.fillStyle = "#e6d2b5";
      ctx.fillRect(ex + 1, ey + 2, 4, 1);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(ex + 2, ey + 3, 2, 2);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(ex + 2, ey, 2, 1);
    } else {
      ctx.fillStyle = "#6e4635";
      ctx.fillRect(ex, ey + 1, 6, 5);
      ctx.fillStyle = "#563529";
      ctx.fillRect(ex + 1, ey + 2, 4, 3);
    }
  }
  // Bottom row of the cork board: 4 miniature Polaroid snapshot prints!
  const polPalettes = [
    ["#7eb4cf", "#6ca052"],
    ["#8ea8d8", "#db80a2"],
    ["#485284", "#fad672"],
    ["#2c2b4a", "#e59638"],
  ];
  for (let pi = 0; pi < 4; pi++) {
    const px = 172 + pi * 12;
    const py = 96 + (pi % 2 === 1 ? 2 : 0);
    const unlocked = pi < allPols.length ? polSet.has(allPols[pi].id) : pi < polSet.size;
    if (unlocked) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(px - 1, py - 1, 11, 15);
      ctx.fillStyle = "#fff6e6";
      ctx.fillRect(px, py, 9, 13);
      ctx.fillStyle = polPalettes[pi][0];
      ctx.fillRect(px + 1, py + 1, 7, 5);
      ctx.fillStyle = polPalettes[pi][1];
      ctx.fillRect(px + 1, py + 5, 7, 4);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(px + 4, py - 1, 1, 2);
      if (Math.sin(time * 2.8 + pi * 1.9) > 0.72) {
        ctx.fillStyle = "#fff6e6";
        ctx.fillRect(px + 2, py + 2, 2, 1);
      }
    } else {
      ctx.fillStyle = "#6e4635";
      ctx.fillRect(px, py, 9, 13);
      ctx.fillStyle = "#563529";
      ctx.fillRect(px + 1, py + 1, 7, 8);
    }
  }
  // Tiny live badge count inside bottom cork + crisp [CLICK/J] pill tucked cleanly below the oak frame!
  const memCountText = `${foundSet.size}/12 ${polSet.size}/4`;
  drawPixelText(ctx, 174, 112, memCountText, "#fff4e2", "#3a221d");
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(178, 125, 36, 9);
  ctx.fillStyle = "#c89442";
  ctx.fillRect(178, 125, 36, 1);
  ctx.fillRect(178, 133, 36, 1);
  drawPixelText(ctx, 182, 127, "CLICK/J", "#fad672", "#1b1224");

  // Front wooden Door back outside.
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(54, 128, 36, 76);
  ctx.fillStyle = "#7a4a3a";
  ctx.fillRect(58, 132, 28, 72);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(78, 168, 4, 4);

  // Soft moonbeam window dust motes drifting calmly across the warm room!
  for (let di = 0; di < 8; di++) {
    const mx = Math.round(64 + ((di * 52 + time * (4 + (di % 3) * 1.5)) % 340));
    const my = Math.round(78 + ((di * 31) % 98) + Math.sin(time * 1.4 + di) * 4);
    ctx.fillStyle = di % 2 === 0 ? "rgba(255, 244, 226, 0.52)" : "rgba(250, 214, 114, 0.42)";
    ctx.fillRect(mx, my, 1, 1);
  }

  // Indoor Gilded Style Mirror (+ gentle breathing rim sparkle!).
  if (imgs.wardrobeMirror) {
    ctx.drawImage(imgs.wardrobeMirror, 122, 164);
    const msPhase = (time * 1.6) % 1;
    const sparkX = Math.round(126 + (msPhase > 0.5 ? 20 : 2));
    const sparkY = Math.round(170 + (msPhase > 0.5 ? 16 : 4));
    if (Math.sin(time * 4.2) > 0.35) {
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(sparkX, sparkY - 1, 1, 3);
      ctx.fillRect(sparkX - 1, sparkY, 3, 1);
    }
    if (runtime.stats?.memory?.muddyMirrorFogged) {
      ctx.fillStyle = "rgba(182, 168, 158, 0.34)";
      ctx.fillRect(130, 174, 15, 16);
    }
    if (room.mirrorSpark > 0) {
      ctx.strokeStyle = `rgba(250, 214, 114, ${Math.min(1, room.mirrorSpark).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(138, 178, 18 + (1 - room.mirrorSpark) * 10, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Indoor Vinyl Record Player Cabinet (+ drifting gold music notes & live track banner!).
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(180, 174, 36, 30);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(182, 176, 32, 26);
  if (imgs.worldProps) ctx.drawImage(imgs.worldProps, 64, 0, 32, 32, 182, 143, 32, 32);
  if ((runtime.gramoBannerTimer || 0) > 0 && runtime.gramoBanner) {
    const bw = runtime.gramoBanner.length * 4 + 8;
    const bx = Math.round(198 - bw * 0.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
    ctx.fillRect(bx, 128, bw, 9);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, 128.5, bw - 1, 8);
    drawPixelText(ctx, bx + 4, 130, runtime.gramoBanner, "#fad672", "#1b1224");
  }
  if (runtime.stats.musicModeIdx > 0 || room.musicNoteTimer > 0) {
    for (let ni = 0; ni < 2; ni++) {
      const ny = Math.round(142 - ((time * 18 + ni * 16) % 28));
      const nx = Math.round(196 + Math.sin(time * 3 + ni * 2.2) * 8);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(nx, ny, 3, 2);
      ctx.fillRect(nx + 2, ny - 4, 1, 5);
    }
    // Crisp stepped pixel soundwave arc pulsing out from the vinyl horn!
    const waveR = 4 + Math.floor((time * 16) % 10);
    ctx.fillStyle = "rgba(250, 214, 114, 0.65)";
    ctx.fillRect(198 + waveR, 150, 1, 3);
    ctx.fillRect(197 + waveR, 149, 1, 1);
    ctx.fillRect(197 + waveR, 153, 1, 1);
  }

  // Cozy Tea Counter with steaming brass kettle & two ceramic mugs!
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(234, 176, 62, 28);
  ctx.fillStyle = "#7a4a3a";
  ctx.fillRect(236, 178, 58, 24);
  ctx.fillStyle = "#cbb08c";
  ctx.fillRect(232, 173, 66, 5);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(258, 164, 10, 9);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(259, 165, 8, 7);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(260, 166, 3, 2);
  for (let si = 0; si < 2; si++) {
    const stmY = 158 - Math.floor((time * 14 + si * 7) % 12);
    ctx.fillStyle = "rgba(255, 244, 226, 0.72)";
    ctx.fillRect(262 + Math.round(Math.sin(time * 3 + si * 2) * 2), stmY, 3, 2);
  }
  for (const cx of [244, 278]) {
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(cx, 168, 5, 5);
  }
  // Second teacup left warm on a tiny blush heart napkin ("R. was just here!").
  ctx.fillStyle = "#f8bcc8";
  ctx.fillRect(276, 173, 9, 2);
  const cupStmY = 160 - Math.floor((time * 10) % 10);
  ctx.fillStyle = "rgba(255, 244, 226, 0.56)";
  ctx.fillRect(280 + Math.round(Math.sin(time * 2.4) * 1.5), cupStmY, 2, 2);

  // Keepsake Journal Lectern (x=315..337).
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(315, 174, 22, 30);
  ctx.fillStyle = "#f7ecd8";
  ctx.fillRect(317, 170, 18, 6);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(325, 171, 2, 4);

  // Flickering Brick Fireplace Hearth (far right wall, x=394..442)!
  ctx.fillStyle = "#4d3538";
  ctx.fillRect(392, 126, 50, 78);
  ctx.fillStyle = "#6e4e52";
  ctx.fillRect(390, 124, 54, 6);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(402, 164, 30, 38);
  const flk = Math.sin(time * 11) * 2;
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(407, Math.round(182 - Math.abs(flk)), 20, 18 + Math.round(Math.abs(flk)));
  ctx.fillStyle = "#e59638";
  ctx.fillRect(411, Math.round(186 - flk * 0.6), 12, 14);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(414, 190, 6, 9);
  // Dancing crackling pixel hearth sparks rising up the fireplace flue!
  for (let si = 0; si < 4; si++) {
    const prog = (time * (0.9 + (si % 2) * 0.4) + si * 0.27) % 1;
    const spX = Math.round(411 + ((si * 7) % 14) + Math.sin(time * 6 + si) * 2);
    const spY = Math.round(184 - prog * 20);
    ctx.fillStyle = prog < 0.5 ? "#fad672" : "#f26b4a";
    ctx.fillRect(spX, spY, 1, 1);
  }

  // Warm plank floor + plush woven crimson rug.
  ctx.fillStyle = "#4f2e2b";
  ctx.fillRect(22, ROOM_FLOOR_Y, 436, 40);
  ctx.fillStyle = "#6e4236";
  for (let fx = 28; fx < 450; fx += 36) ctx.fillRect(fx, ROOM_FLOOR_Y + 2, 32, 8);
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(22, ROOM_FLOOR_Y + 36, 436, 30);
  ctx.fillStyle = "#8c3342";
  ctx.fillRect(140, ROOM_FLOOR_Y + 1, 224, 8);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(144, ROOM_FLOOR_Y + 2, 216, 1);
  ctx.fillRect(144, ROOM_FLOOR_Y + 7, 216, 1);
  // Breathing warm firelight strip painted over planks & right edge of rug so it actually glows!
  ctx.fillStyle = `rgba(229, 150, 56, ${(0.12 + 0.05 * Math.sin(time * 8)).toFixed(2)})`;
  ctx.fillRect(354, ROOM_FLOOR_Y, 88, 10);
  ctx.fillStyle = `rgba(250, 214, 114, ${(0.08 + 0.04 * Math.sin(time * 8)).toFixed(2)})`;
  ctx.fillRect(382, ROOM_FLOOR_Y + 1, 52, 6);

  // Pettable calico cat basking by the fireplace! (Wakes up happily when petted!)
  if (imgs.giantCat) {
    const awake = room.catHappy > 0;
    const bounce = awake ? Math.round(Math.abs(Math.sin(time * 10)) * 3) : 0;
    const cf = awake ? (Math.floor(time * 6) % 2 === 0 ? 2 : 3) : (Math.floor(time * 1.4) % 2);
    ctx.drawImage(imgs.giantCat, cf * 48, 0, 48, 48, 350, ROOM_FLOOR_Y - 38 - bounce, 40, 40);
    if (!awake) {
      drawPixelText(ctx, 368, ROOM_FLOOR_Y - 42 - Math.round(Math.sin(time * 2) * 2), "ZZZ", "#fce4bc", "#2c1b33");
    } else {
      ctx.fillStyle = "#d83e3b";
      const hy = ROOM_FLOOR_Y - 46 - Math.round((2.6 - room.catHappy) * 5) % 14;
      ctx.fillRect(368, hy, 2, 2);
      ctx.fillRect(372, hy, 2, 2);
      ctx.fillRect(367, hy + 1, 8, 2);
      ctx.fillRect(368, hy + 3, 6, 1);
      ctx.fillRect(369, hy + 4, 4, 1);
    }
  }

  // Slowly swinging warm pendant paper lamps clear of both windows & bookshelf.
  for (let li = 0; li < 2; li++) {
    const lx = li === 0 ? 98 : 311;
    const sway = Math.round(Math.sin(time * 1.5 + li * 1.4));
    const breath = 0.23 + 0.04 * Math.sin(time * 2.2 + li);
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(lx, 36, 2, 8);
    ctx.fillRect(lx + sway, 44, 2, 8);
    const gr = ctx.createRadialGradient(lx + sway + 1, 58, 4, lx + sway + 1, 58, 74);
    gr.addColorStop(0, `rgba(250, 214, 114, ${breath.toFixed(2)})`);
    gr.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = gr;
    ctx.fillRect(lx - 76 + sway, 24, 152, 174);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(lx - 5 + sway, 52, 12, 10);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(lx - 4 + sway, 53, 10, 8);
  }

  // Golden radial aura blooming around Poppy during her magical tea sip!
  if (room.teaTimer > 0) {
    const a = Math.sin((room.teaTimer / 1.65) * Math.PI);
    const aura = ctx.createRadialGradient(room.x, ROOM_FLOOR_Y - 22, 4, room.x, ROOM_FLOOR_Y - 22, 44);
    aura.addColorStop(0, `rgba(250, 214, 114, ${(a * 0.55).toFixed(2)})`);
    aura.addColorStop(0.55, `rgba(248, 188, 200, ${(a * 0.28).toFixed(2)})`);
    aura.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(room.x - 46, ROOM_FLOOR_Y - 68, 92, 92);
  }

  // Draw Poppy walking or sipping her steaming ceramic mug!
  const walkMoving = Math.abs(room.vx) > 6;
  let col;
  let row;
  if (walkMoving) {
    row = 1;
    col = Math.floor(room.walkPhase ?? room.animTime * 6) % 6;
  } else if (room.teaTimer > 0) {
    // Blend softly between blush [1, 5] and soft_smile [2, 0] while sipping warm tea.
    const sipPhase = Math.sin(room.teaTimer * 3.2);
    row = sipPhase > 0.1 ? 5 : 0;
    col = sipPhase > 0.1 ? 1 : 2;
  } else {
    row = 0;
    col = Math.floor(room.animTime * 1.2) % 3;
  }
  const idleBreathY = !walkMoving && Math.sin(room.animTime * 2.2) > 0.65 ? -1 : 0;
  ctx.save();
  ctx.translate(Math.round(room.x), ROOM_FLOOR_Y + idleBreathY);
  ctx.scale(room.facing, 1);
  ctx.drawImage(styledPoppySheet || imgs.poppy, col * 48, row * 48, 48, 48, -24, -42, 48, 48);
  if (drawEarAccFn) drawEarAccFn(ctx, runtime.stats.style?.accessory, false, time);
  if (room.teaTimer > 0) {
    const sipLift = Math.round(Math.abs(Math.sin(room.teaTimer * 5.2)) * 5);
    ctx.fillStyle = "#261624";
    ctx.fillRect(7, -23 - sipLift, 7, 7);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(8, -22 - sipLift, 5, 5);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(12, -20 - sipLift, 2, 2);
  }
  ctx.restore();

  // Swirling magical dust motes orbiting Poppy (or floating up off the cat!).
  for (const pt of room.cleanseParticles) {
    const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
    const cx = pt.anchorX !== undefined ? pt.anchorX : room.x;
    const px = Math.round(cx + Math.cos(pt.ang) * pt.radius);
    const py = Math.round(ROOM_FLOOR_Y + pt.yOff + Math.sin(pt.ang) * 4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.fillRect(px, py, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  // Floating magical feedback popup (+HEART & WARM! / PURR~) right over Poppy/cat!
  if (room.magicPopup) {
    const lbl = room.magicPopup.text;
    const px = Math.round((lbl === "PURR~" ? 370 : room.x) - (lbl.length * 4) / 2);
    const py = Math.round(room.magicPopup.y);
    drawPixelText(ctx, px, py, lbl, "#fad672", "#1b1224");
  }

  // Crisp floating proximity keycap for nearest indoor station.
  const near = nearestIndoorStation(room);
  if (near) {
    const label = near.label;
    const w = label.length * 4 + 8;
    const py = 148 + Math.round(Math.sin(time * 5.2) * 1.5);
    ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
    ctx.fillRect(Math.round(near.x - w / 2), py - 9, w, 9);
    ctx.strokeStyle = "#fad672";
    ctx.strokeRect(Math.round(near.x - w / 2) + 0.5, py - 8.5, w - 1, 8);
    drawPixelText(ctx, Math.round(near.x - (label.length * 4) / 2), py - 7, label, "#fad672", "#1b1224");
  }

  // Cozy top sign plate.
  const title = "VILLAGE TEA & LETTER SHOP";
  const tw = title.length * 4 + 14;
  ctx.fillStyle = "rgba(24, 16, 34, 0.9)";
  ctx.fillRect(Math.round(240 - tw / 2), 8, tw, 14);
  ctx.strokeStyle = "#fad672";
  ctx.strokeRect(Math.round(240 - tw / 2) + 0.5, 8.5, tw - 1, 13);
  drawPixelText(ctx, Math.round(240 - (title.length * 4) / 2), 13, title, "#fce4bc", "#1b1224");

  ctx.restore();

  if (room.fade > 0.01) {
    const f = Math.max(0, Math.min(1, room.fade));
    const easedFade = f * f * (3 - 2 * f);
    ctx.fillStyle = `rgba(22, 14, 28, ${easedFade.toFixed(3)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}
