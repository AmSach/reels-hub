// Cozy Enterable Indoor Village Tea & Letter Shop!
// Walk up to the glowing doorway on Orchard Village Square (x=4952) and press [E] ENTER
// to step inside a warm fireplace bookshop w/ music player, style mirror, steaming tea,
// curled sleeping cat, window view of drifting petals, and keepsake guestbook.

export const INDOOR_DOOR = {
  x: 4952,
  y: 208,
  label: "Tea & Letter Shop",
};

export const INDOOR_STATIONS = [
  { id: "door", x: 76, label: "E EXIT" },
  { id: "mirror", x: 146, label: "E STYLE" },
  { id: "vinyl", x: 214, label: "E MUSIC" },
  { id: "tea", x: 294, label: "E TEA" },
  { id: "confess", x: 338, label: "E GOSSIP" },
  { id: "book", x: 386, label: "E JOURNAL" },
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
    returnX,
    returnY,
  };
}

export function stepIndoorRoom(room, dt, keys) {
  room.fade = Math.max(0, room.fade - dt * 2.8);
  room.animTime += dt;
  const moveL = keys.has("KeyA") || keys.has("ArrowLeft");
  const moveR = keys.has("KeyD") || keys.has("ArrowRight");
  const dir = (moveR ? 1 : 0) - (moveL ? 1 : 0);
  room.vx = dir * 108;
  if (dir !== 0) room.facing = dir;
  room.x = Math.max(58, Math.min(422, room.x + room.vx * dt));
}

export function nearestIndoorStation(room) {
  let best = null;
  let bestD = 36;
  for (const st of INDOOR_STATIONS) {
    const d = Math.abs(room.x - st.x);
    if (d < bestD) { bestD = d; best = st; }
  }
  return best;
}

export function drawIndoorRoom(ctx, room, runtime, imgs, virtualW, virtualH, drawPixelText, styledPoppySheet, drawEarAccFn) {
  const time = runtime.time;
  // Center the cozy 480x270 interior room cleanly on any aspect ratio!
  const offX = Math.round((virtualW - 480) * 0.5);
  ctx.fillStyle = "#160f1a";
  ctx.fillRect(0, 0, virtualW, virtualH);

  ctx.save();
  ctx.translate(offX, 0);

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
  // Wooden ceiling beams & cozy roof trim.
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(22, 26, 436, 12);
  for (let bx = 64; bx < 430; bx += 84) {
    ctx.fillRect(bx, 38, 10, 12);
  }

  // Side timber walls.
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(22, 26, 10, 186);
  ctx.fillRect(448, 26, 10, 186);

  // Two tall mullion windows showing soft twilight sky & drifting sakura petals outside!
  for (const wx of [112, 326]) {
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(wx - 3, 62, 54, 62);
    ctx.fillStyle = "#485284";
    ctx.fillRect(wx, 65, 48, 56);
    ctx.fillStyle = "#8a7aa8";
    ctx.fillRect(wx, 95, 48, 26);
    ctx.fillStyle = "#fce4bc";
    ctx.fillRect(wx + 34, 72, 8, 8);
    // Drifting outside petals seen through window glass!
    for (let pi = 0; pi < 3; pi++) {
      const py = 68 + Math.floor((time * 14 + pi * 19 + wx) % 50);
      const px = wx + 4 + Math.floor((time * 9 + pi * 17) % 40);
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(px, py, 2, 2);
    }
    // Cross mullions & sill flower pots.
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

  // Tall colorful oak Bookshelf packed with book spines (x=242..306)!
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(240, 56, 70, 94);
  ctx.fillStyle = "#5c362c";
  ctx.fillRect(244, 60, 62, 86);
  const bookCols = ["#b83a3f", "#3d8ea8", "#e5a038", "#5c8c42", "#9874c8", "#f2d6cc"];
  for (let sy = 76; sy <= 140; sy += 16) {
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(244, sy, 62, 3);
    for (let bx = 247; bx < 301; bx += 6) {
      const h = 9 + ((bx + sy) % 4);
      ctx.fillStyle = bookCols[((bx + sy) / 3 | 0) % bookCols.length];
      ctx.fillRect(bx, sy - h, 5, h);
    }
  }

  // Front wooden Door back outside (left side, x=60..92).
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(58, 128, 36, 76);
  ctx.fillStyle = "#7a4a3a";
  ctx.fillRect(62, 132, 28, 72);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(82, 168, 4, 4);

  // Indoor Gilded Style Mirror (fogs slightly if muddy hands touched it!).
  if (imgs.wardrobeMirror) {
    ctx.drawImage(imgs.wardrobeMirror, 130, 164);
    if (runtime.stats?.memory?.muddyMirrorFogged) {
      ctx.fillStyle = "rgba(182, 168, 158, 0.34)";
      ctx.fillRect(138, 174, 15, 16);
      ctx.fillStyle = "rgba(93, 59, 43, 0.55)";
      ctx.fillRect(142, 180, 4, 3);
    }
  }

  // Indoor Vinyl Record Player Cabinet (x=196..232)!
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(196, 174, 36, 30);
  ctx.fillStyle = "#864f3b";
  ctx.fillRect(198, 176, 32, 26);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(202, 170, 24, 5);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(206, 169 + Math.round(Math.sin(time * 8) * 0.5), 14, 1);
  if (imgs.worldProps) ctx.drawImage(imgs.worldProps, 64, 0, 32, 32, 198, 144, 32, 32);

  // Cozy Tea Counter with steaming kettle & two cups (x=264..328)!
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(264, 176, 62, 28);
  ctx.fillStyle = "#7a4a3a";
  ctx.fillRect(266, 178, 58, 24);
  ctx.fillStyle = "#cbb08c";
  ctx.fillRect(262, 173, 66, 5);
  // Brass kettle + curl of steam + two ceramic mugs!
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(288, 164, 10, 9);
  ctx.fillStyle = "#e59638";
  ctx.fillRect(289, 165, 8, 7);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(290, 166, 3, 2);
  const stmY = 158 - Math.floor((time * 12) % 10);
  ctx.fillStyle = "rgba(255, 244, 226, 0.7)";
  ctx.fillRect(293 + Math.round(Math.sin(time * 3) * 2), stmY, 3, 2);
  for (const cx of [274, 308]) {
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(cx, 168, 5, 5);
  }

  // Flickering Brick Fireplace Hearth (far right wall, x=394..442) + curled calico cat!
  ctx.fillStyle = "#4d3538";
  ctx.fillRect(392, 126, 50, 78);
  ctx.fillStyle = "#6e4e52";
  ctx.fillRect(390, 124, 54, 6);
  ctx.fillStyle = "#1b1224";
  ctx.fillRect(402, 164, 30, 38);
  // Animated dancing hearth flame!
  const flk = Math.sin(time * 11) * 2;
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(407, Math.round(182 - Math.abs(flk)), 20, 18 + Math.round(Math.abs(flk)));
  ctx.fillStyle = "#e59638";
  ctx.fillRect(411, Math.round(186 - flk * 0.6), 12, 14);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(414, 190, 6, 9);

  // Keepsake Guestbook Lectern (x=366..388).
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(366, 174, 22, 30);
  ctx.fillStyle = "#f7ecd8";
  ctx.fillRect(368, 170, 18, 6);
  ctx.fillStyle = "#d83e3b";
  ctx.fillRect(376, 171, 2, 4);

  // Warm plank floor + plush woven crimson rug!
  ctx.fillStyle = "#4f2e2b";
  ctx.fillRect(22, ROOM_FLOOR_Y, 436, 40);
  ctx.fillStyle = "#6e4236";
  for (let fx = 28; fx < 450; fx += 36) ctx.fillRect(fx, ROOM_FLOOR_Y + 2, 32, 8);
  ctx.fillStyle = "#3a221d";
  ctx.fillRect(22, ROOM_FLOOR_Y + 36, 436, 30);
  // Woven rug.
  ctx.fillStyle = "#8c3342";
  ctx.fillRect(156, ROOM_FLOOR_Y + 1, 214, 8);
  ctx.fillStyle = "#fad672";
  ctx.fillRect(160, ROOM_FLOOR_Y + 2, 206, 1);
  ctx.fillRect(160, ROOM_FLOOR_Y + 7, 206, 1);

  // Curled sleeping calico cat basking by the fireplace!
  if (imgs.giantCat) {
    const cf = Math.floor(time * 1.4) % 2;
    ctx.drawImage(imgs.giantCat, cf * 48, 0, 48, 48, 366, ROOM_FLOOR_Y - 36, 40, 40);
  }

  // Hanging warm pendant paper lamps casting cozy cones across the room!
  for (const lx of [158, 294]) {
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(lx, 36, 2, 26);
    const gr = ctx.createRadialGradient(lx + 1, 68, 4, lx + 1, 68, 76);
    gr.addColorStop(0, "rgba(250, 214, 114, 0.25)");
    gr.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = gr;
    ctx.fillRect(lx - 76, 30, 152, 174);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(lx - 5, 62, 12, 10);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(lx - 4, 63, 10, 8);
  }

  // Draw Poppy walking happily inside the warm room (with her live Style Mirror outfit & ear flower!).
  const walkMoving = Math.abs(room.vx) > 6;
  const col = walkMoving ? Math.floor(room.animTime * 8) % 6 : Math.floor(room.animTime * 2) % 3;
  const row = walkMoving ? 1 : 0;
  ctx.save();
  ctx.translate(Math.round(room.x), ROOM_FLOOR_Y);
  ctx.scale(room.facing, 1);
  ctx.drawImage(styledPoppySheet || imgs.poppy, col * 48, row * 48, 48, 48, -24, -42, 48, 48);
  if (drawEarAccFn) drawEarAccFn(ctx, runtime.stats.style?.accessory, false, time);
  ctx.restore();

  // Crisp floating proximity keycap for nearest indoor station!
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

  // Cozy top sign plate!
  const title = "VILLAGE TEA & LETTER SHOP";
  const tw = title.length * 4 + 14;
  ctx.fillStyle = "rgba(24, 16, 34, 0.9)";
  ctx.fillRect(Math.round(240 - tw / 2), 8, tw, 14);
  ctx.strokeStyle = "#fad672";
  ctx.strokeRect(Math.round(240 - tw / 2) + 0.5, 8.5, tw - 1, 13);
  drawPixelText(ctx, Math.round(240 - (title.length * 4) / 2), 13, title, "#fce4bc", "#1b1224");

  ctx.restore();

  // Smooth warm iris fade-in when entering/leaving!
  if (room.fade > 0.02) {
    ctx.fillStyle = `rgba(22, 14, 28, ${room.fade.toFixed(2)})`;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }
}
