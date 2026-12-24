// Visibility Director, 8-Stage Festival Light Back-Lantern, & Live Auto-Captured Photo Reel!
// Ensures every big 16-bit emotional beat fires Motion + Sound + Light simultaneously:
//   - Half-speed slow-motion (0.42s - 0.62s) + 15% camera push-in + 55ms contact hitstop
//   - Warm golden night backlight rim so 16-bit silhouettes pop cleanly against dark trees
//   - 1.5x (24x24) crisp outlined emotes & 2.2s letterboxed poetic micro-captions
//   - Live 160x90 gameplay snapshot captured automatically from her actual run & downloadable as a PNG strip!

export const FESTIVAL_LIGHT_ORDER = [
  { id: "kite", label: "Windmill Kite Ribbon", color: "#f26b4a" },
  { id: "bridge", label: "Canyon Rescue Silk", color: "#fad672" },
  { id: "cart", label: "Granny Wen's Cider Glow", color: "#e59638" },
  { id: "fireflies", label: "Bamboo Golden Swarm", color: "#b6d86c" },
  { id: "rain_dance", label: "Monsoon Waltz Drop", color: "#58a0c4" },
  { id: "market_lantern", label: "Night Market Painted Seal", color: "#f8bcc8" },
  { id: "tea_elders", label: "Three Elders' Tea Blessing", color: "#fff4e2" },
  { id: "ice_rescue", label: "Frozen Lake Hearth Scarf", color: "#d83e3b" },
];

export function awardFestivalLight(stats, lightId) {
  if (!lightId || !stats) return false;
  if (!stats.memory) stats.memory = {};
  if (!Array.isArray(stats.memory.festivalLights)) stats.memory.festivalLights = [];
  if (!stats.memory.festivalLights.includes(lightId)) {
    stats.memory.festivalLights.push(lightId);
    return true;
  }
  return false;
}

export function captureLivePolaroid(sourceCanvas, photoReel, opts) {
  // Step 1: Capture an authentic 160x90 pixel-art snapshot centered on the signature moment.
  if (!sourceCanvas || !Array.isArray(photoReel) || typeof document === "undefined") return null;
  try {
    const snap = document.createElement("canvas");
    snap.width = 160;
    snap.height = 90;
    const sctx = snap.getContext("2d");
    sctx.imageSmoothingEnabled = false;
    const sw = sourceCanvas.width || 480;
    const sh = sourceCanvas.height || 270;
    const cropH = Math.min(sh, 180);
    const cropW = Math.min(sw, Math.round(cropH * (160 / 90)));
    const focusScreenX = typeof opts?.screenX === "number" ? opts.screenX : Math.round(sw * 0.5);
    const focusScreenY = typeof opts?.screenY === "number" ? opts.screenY : Math.round(sh * 0.62);
    const sx = Math.max(0, Math.min(sw - cropW, Math.round(focusScreenX - cropW * 0.5)));
    const sy = Math.max(0, Math.min(sh - cropH, Math.round(focusScreenY - cropH * 0.55)));
    sctx.fillStyle = "#1b1224";
    sctx.fillRect(0, 0, 160, 90);
    sctx.drawImage(sourceCanvas, sx, sy, cropW, cropH, 0, 0, 160, 90);
    const entry = {
      id: opts?.id || `snap-${photoReel.length + 1}`,
      caption: opts?.caption || "Lantern Festival Memory",
      dataUrl: snap.toDataURL("image/png"),
      img: snap,
    };
    const existingIdx = photoReel.findIndex((p) => p.id === entry.id);
    if (existingIdx >= 0) photoReel[existingIdx] = entry;
    else if (photoReel.length < 10) photoReel.push(entry);
    return entry;
  } catch (_err) {
    return null;
  }
}

export function triggerSignatureMoment(runtime, sourceCanvas, opts = {}) {
  // Step 1: Fire slow-motion, camera push-in, rim light, poetic caption, sound sting & live Polaroid together!
  if (!runtime) return;
  const hard = Boolean(opts.hardEarned);
  runtime.slowMoTimer = Math.max(runtime.slowMoTimer || 0, hard ? 0.62 : 0.42);
  runtime.rimLightTimer = Math.max(runtime.rimLightTimer || 0, hard ? 2.8 : 2.2);
  if (opts.caption) {
    runtime.signatureBanner = {
      text: opts.caption,
      timer: hard ? 2.7 : 2.2,
      maxTimer: hard ? 2.7 : 2.2,
    };
  }
  if (opts.festivalLightId) {
    awardFestivalLight(runtime.stats, opts.festivalLightId);
  }
  if (typeof opts.onZoom === "function" && Number.isFinite(opts.focusX)) {
    opts.onZoom(0.14, hard ? 1.35 : 1.05, opts.focusX, opts.focusY ?? 176);
  }
  if (typeof opts.onHitstop === "function") {
    opts.onHitstop(0.055);
  }
  opts.audio?.playVictorySwell?.();
  setTimeout(() => opts.audio?.playShutter?.(), 160);

  if (!Array.isArray(runtime.photoReel)) runtime.photoReel = [];
  const screenX = Number.isFinite(opts.focusX) ? Math.round(opts.focusX - (runtime.camX || 0)) : undefined;
  const screenY = Number.isFinite(opts.focusY) ? Math.round(opts.focusY) : undefined;
  captureLivePolaroid(sourceCanvas, runtime.photoReel, {
    id: opts.id || opts.festivalLightId || "moment",
    caption: opts.caption || "Tonight's Walk",
    screenX,
    screenY,
  });
}

export function drawFestivalBackLantern(targetCtx, lightCount, crouch, time) {
  // Step 1: Draw Poppy's glowing glass satchel lantern growing warmer across all 8 earned Festival Lights!
  const count = Math.max(0, Math.min(8, Number(lightCount) || 0));
  if (count <= 0) return;
  const swing = Math.round(Math.sin(time * 3.4) * 1.2);
  const lx = -12 + swing;
  const ly = crouch ? -17 : -22;
  const glowR = 7 + count * 2.4;
  const alpha = (0.16 + count * 0.045).toFixed(2);

  const grad = targetCtx.createRadialGradient(lx + 2, ly + 3, 1, lx + 2, ly + 3, glowR);
  grad.addColorStop(0, `rgba(250, 214, 114, ${alpha})`);
  grad.addColorStop(0.6, `rgba(248, 188, 200, ${(0.08 + count * 0.02).toFixed(2)})`);
  grad.addColorStop(1, "rgba(250, 214, 114, 0)");
  targetCtx.fillStyle = grad;
  targetCtx.beginPath();
  targetCtx.arc(lx + 2, ly + 3, glowR, 0, Math.PI * 2);
  targetCtx.fill();

  // Crisp dark leather satchel strap anchoring lantern to Poppy's shoulder (never floats detached!).
  const strapAnchorX = -3;
  const strapAnchorY = crouch ? -22 : -27;
  targetCtx.strokeStyle = "#1b1224";
  targetCtx.lineWidth = 2;
  targetCtx.beginPath();
  targetCtx.moveTo(strapAnchorX, strapAnchorY);
  targetCtx.lineTo(lx + 2, ly - 1);
  targetCtx.stroke();
  targetCtx.strokeStyle = "#864f3b";
  targetCtx.lineWidth = 1;
  targetCtx.stroke();

  // Crisp 5x7 iron-and-glass lantern body with 1px #1b1224 outline
  targetCtx.fillStyle = "#1b1224";
  targetCtx.fillRect(lx, ly - 1, 5, 1);
  targetCtx.fillRect(lx - 1, ly, 7, 7);
  targetCtx.fillStyle = "#e59638";
  targetCtx.fillRect(lx, ly, 5, 1);
  targetCtx.fillRect(lx, ly + 5, 5, 1);
  targetCtx.fillStyle = count >= 5 ? "#fff4e2" : "#fad672";
  targetCtx.fillRect(lx, ly + 1, 5, 4);
  if (count >= 3) {
    targetCtx.fillStyle = "#f8bcc8";
    targetCtx.fillRect(lx + 2, ly + 2, 1, 2);
  }
}

export function drawActorBacklightRim(ctx, screenX, footY, strength = 1.0) {
  // Step 1: Soft warm backlight halo so 16-bit dark outlines pop effortlessly against dark pine/ruin nights.
  if (strength <= 0.02) return;
  const r = 28;
  const g = ctx.createRadialGradient(screenX, footY - 22, 3, screenX, footY - 22, r);
  g.addColorStop(0, `rgba(250, 214, 114, ${(0.26 * strength).toFixed(2)})`);
  g.addColorStop(0.65, `rgba(248, 188, 200, ${(0.11 * strength).toFixed(2)})`);
  g.addColorStop(1, "rgba(250, 214, 114, 0)");
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(screenX, footY - 22, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawOutlinedEmote15x(ctx, emotesImg, emoteIdx, centerX, topY) {
  // Step 1: Crisp floating 16x16 pixel emote with soft warm halo (no giant opaque 24px white disc blocking heads/bubbles!).
  if (!emotesImg || emoteIdx < 0) return;
  const dx = Math.round(centerX - 8);
  const dy = Math.round(topY);
  ctx.save();
  const halo = ctx.createRadialGradient(centerX, dy + 8, 1, centerX, dy + 8, 11);
  halo.addColorStop(0, "rgba(255, 244, 226, 0.55)");
  halo.addColorStop(1, "rgba(255, 244, 226, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(centerX, dy + 8, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(emotesImg, (emoteIdx % 8) * 16, 0, 16, 16, dx, dy, 16, 16);
  ctx.restore();
}

export function drawSignatureOverlay(ctx, runtime, virtualW, virtualH, drawPixelText) {
  // Step 1: Render poetic 2.2s letterboxed micro-caption pill during signature moments.
  const sb = runtime?.signatureBanner;
  if (!sb || sb.timer <= 0) return;
  const u = Math.min(1, Math.min(sb.timer, sb.maxTimer - sb.timer + 0.25) / 0.35);
  const alpha = Math.max(0, Math.min(1, u));
  const text = String(sb.text || "").toUpperCase();
  const boxW = Math.min(virtualW - 32, Math.max(116, text.length * 4 + 26));
  const boxX = Math.round((virtualW - boxW) * 0.5);
  const boxY = virtualH - 36;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(27, 18, 36, 0.92)";
  ctx.fillRect(boxX, boxY, boxW, 17);
  ctx.strokeStyle = "#fad672";
  ctx.lineWidth = 1;
  ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, 16);
  if (drawPixelText) {
    const tx = Math.round(boxX + (boxW - text.length * 4) * 0.5);
    drawPixelText(ctx, tx, boxY + 6, text, "#fff4e2", "#1b1224");
  }
  ctx.restore();
}

export function drawPinnedTreePolaroids(ctx, photoReel, treeWorldX, groundY, camX, time) {
  // Step 1: Hang her actual run's captured Polaroids along a warm glowing string beside the Wishing Tree!
  if (!Array.isArray(photoReel) || photoReel.length === 0) return;
  const shown = photoReel.slice(-5);
  const anchorL = Math.round(treeWorldX - 118 - camX);
  const anchorR = Math.round(treeWorldX - 18 - camX);
  if (anchorR < -20 || anchorL > 1940) return;

  ctx.save();
  ctx.strokeStyle = "#fad672";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(anchorL, groundY - 54);
  ctx.quadraticCurveTo((anchorL + anchorR) * 0.5, groundY - 46, anchorR, groundY - 56);
  ctx.stroke();

  for (let i = 0; i < shown.length; i++) {
    const snap = shown[i];
    const frac = shown.length === 1 ? 0.5 : i / (shown.length - 1);
    const px = Math.round(anchorL + 8 + frac * (anchorR - anchorL - 16));
    const sag = Math.sin(frac * Math.PI) * 5;
    const py = Math.round(groundY - 52 + sag);
    const sway = Math.sin(time * 2.1 + i * 1.1) * 0.07;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(sway);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(-10, -1, 20, 17);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(-9, 0, 18, 15);
    if (snap.img) {
      ctx.drawImage(snap.img, 0, 0, 160, 90, -8, 1, 16, 10);
    } else {
      ctx.fillStyle = "#cc7892";
      ctx.fillRect(-8, 1, 16, 10);
    }
    // Tiny gold wooden clothespin on top!
    ctx.fillStyle = "#fad672";
    ctx.fillRect(-1, -2, 2, 3);
    ctx.restore();
  }
  ctx.restore();
}

export function downloadKeepsakeStrip(photoReel, herName = "Poppy", yourName = "R.", dateStr = "") {
  // Step 1: Assemble a real cream-vellum Polaroid poster of her playthrough and download as PNG!
  if (typeof document === "undefined") return false;
  const photos = Array.isArray(photoReel) ? photoReel : [];
  const cols = 2;
  const rows = Math.max(1, Math.ceil(Math.max(1, photos.length) / cols));
  const cardW = 260;
  const cardH = 178;
  const pad = 24;
  const headerH = 74;
  const footerH = 44;
  const out = document.createElement("canvas");
  out.width = pad * 2 + cols * cardW + (cols - 1) * 18;
  out.height = headerH + rows * cardH + (rows - 1) * 18 + footerH;
  const octx = out.getContext("2d");
  octx.imageSmoothingEnabled = false;

  octx.fillStyle = "#2c1b33";
  octx.fillRect(0, 0, out.width, out.height);
  octx.strokeStyle = "#fad672";
  octx.lineWidth = 3;
  octx.strokeRect(8, 8, out.width - 16, out.height - 16);

  octx.fillStyle = "#fff4e2";
  octx.font = "bold 20px Georgia, serif";
  octx.textAlign = "center";
  octx.fillText(`${herName} & ${yourName} - Lantern Festival Walk`, out.width * 0.5, 38);
  octx.fillStyle = "#f8bcc8";
  octx.font = "13px Georgia, serif";
  octx.fillText(dateStr || "Every part that went wrong turned into my favorite part.", out.width * 0.5, 58);

  if (photos.length === 0) {
    octx.fillStyle = "#fff4e2";
    octx.fillText("Walk under the Moonlit Wishing Tree - Keepsake Saved", out.width * 0.5, headerH + 80);
  } else {
    photos.forEach((p, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = pad + col * (cardW + 18);
      const y = headerH + row * (cardH + 18);
      octx.fillStyle = "#fff4e2";
      octx.fillRect(x, y, cardW, cardH);
      octx.strokeStyle = "#1b1224";
      octx.lineWidth = 2;
      octx.strokeRect(x, y, cardW, cardH);
      if (p.img) {
        octx.drawImage(p.img, 0, 0, 160, 90, x + 10, y + 10, 240, 135);
      }
      octx.fillStyle = "#2c1b33";
      octx.font = "italic 13px Georgia, serif";
      octx.fillText(p.caption || `Memory ${idx + 1}`, x + cardW * 0.5, y + 164);
    });
  }

  const link = document.createElement("a");
  link.download = "her-garden-lantern-festival.png";
  link.href = out.toDataURL("image/png");
  link.click();
  return true;
}
