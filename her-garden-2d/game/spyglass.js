// Brass Pocket Spyglass POV renderer with compressed-middle optical refraction,
// frosted curved-glass rim condensation, manual A/D horizon panning, landmark blips,
// and the animated Dithered Mountain Eye blink on Glasshouse/Pier vistas.

const SCOPE_RADIUS = 84;
const SCOPE_CANVAS_W = 480;
const SCOPE_CANVAS_H = 270;

// Real valley landmarks spotted through the telescope horizon.
const SCOPE_LANDMARKS = [
  { x: 2196, label: "WINDMILL RIDGE", color: "#fad672" },
  { x: 4236, label: "WISHING WELL", color: "#f8bcc8" },
  { x: 4952, label: "ORCHARD VILLAGE", color: "#f29d38" },
  { x: 6630, label: "BAMBOO GROVE", color: "#8ce0d2" },
  { x: 8140, label: "LOTUS SANCTUARY", color: "#a8c7ff" },
  { x: 9522, label: "GLASS CONSERVATORY", color: "#c9ebf2" },
  { x: 11424, label: "STONE RIDGE", color: "#f5c47a" },
  { x: 13760, label: "WISHING TREE", color: "#fad672" },
  { x: 14312, label: "FOREVER PIER", color: "#fff2cc" },
];

let rawVistaCanvas = null;
let rawVistaCtx = null;
let lensCanvas = null;
let lensCtx = null;
let frostPattern = null;

function ensureBuffers(virtualW, virtualH) {
  if (!rawVistaCanvas) {
    rawVistaCanvas = document.createElement("canvas");
    rawVistaCanvas.width = virtualW;
    rawVistaCanvas.height = virtualH;
    rawVistaCtx = rawVistaCanvas.getContext("2d");
    rawVistaCtx.imageSmoothingEnabled = false;
  } else if (rawVistaCanvas.width !== virtualW || rawVistaCanvas.height !== virtualH) {
    rawVistaCanvas.width = virtualW;
    rawVistaCanvas.height = virtualH;
    rawVistaCtx = rawVistaCanvas.getContext("2d");
    rawVistaCtx.imageSmoothingEnabled = false;
  }
  if (!lensCanvas) {
    const dim = SCOPE_RADIUS * 2 + 8;
    lensCanvas = document.createElement("canvas");
    lensCanvas.width = dim;
    lensCanvas.height = dim;
    lensCtx = lensCanvas.getContext("2d");
    lensCtx.imageSmoothingEnabled = false;
  }
  if (!frostPattern) {
    const tile = document.createElement("canvas");
    tile.width = 4;
    tile.height = 4;
    const tCtx = tile.getContext("2d");
    // Step 1: Tiny Bayer-style frosted glass sparkle grain tile.
    tCtx.fillStyle = "rgba(224, 238, 255, 0.22)";
    tCtx.fillRect(0, 0, 1, 1);
    tCtx.fillRect(2, 2, 1, 1);
    tCtx.fillStyle = "rgba(202, 224, 252, 0.14)";
    tCtx.fillRect(2, 0, 1, 1);
    tCtx.fillRect(0, 2, 1, 1);
    frostPattern = lensCtx.createPattern(tile, "repeat");
  }
}

export function createSpyglassView(spyglass, hasSeenMountainEye) {
  // Step 1: Choose an inviting eastern vista target offset for each lookout.
  const isGlassOrPier = spyglass.id === "sg-glass" || spyglass.id === "sg-pier";
  const initialPan = spyglass.id === "sg-cliff" ? 210 : spyglass.id === "sg-glass" ? 260 : 120;
  const triggerEye = isGlassOrPier && !hasSeenMountainEye;
  return {
    id: spyglass.id,
    baseX: spyglass.x + 16,
    vista: spyglass.vista,
    panOffset: initialPan - 90,
    targetPan: initialPan,
    panVelocity: 0,
    manualControl: false,
    openProgress: 0,
    closing: false,
    age: 0,
    eyeActive: triggerEye,
    eyeDelay: 1.0,
    eyeDuration: 3.1,
  };
}

export function stepSpyglassView(view, dt, moveLeft, moveRight) {
  if (!view) return null;
  view.age += dt;
  // Step 1: Smooth optical iris raise/lower transition.
  const speed = view.closing ? 4.2 : 3.2;
  view.openProgress = Math.max(0, Math.min(1, view.openProgress + (view.closing ? -dt * speed : dt * speed)));
  if (view.closing && view.openProgress <= 0.01) return null;

  // Step 2: Allow manual A/D or Arrow panning with gentle inertia.
  if (!view.closing) {
    if (moveLeft || moveRight) {
      view.manualControl = true;
      const dir = moveRight ? 1 : -1;
      view.panVelocity = Math.max(-290, Math.min(290, view.panVelocity + dir * 760 * dt));
    } else if (!view.manualControl) {
      view.panOffset += (view.targetPan - view.panOffset) * Math.min(1, dt * 1.45);
      view.panVelocity *= Math.pow(0.08, dt);
    } else {
      view.panVelocity *= Math.pow(0.05, dt);
    }
    view.panOffset = Math.max(-420, Math.min(1760, view.panOffset + view.panVelocity * dt));
  }
  return view;
}

function drawDistantSilhouettes(targetCtx, scopeCamX, worldWidth, time, virtualW) {
  // Step 1: Draw charming miniature horizon silhouettes aligned to real valley coordinates.
  for (const landmark of SCOPE_LANDMARKS) {
    const sx = Math.round(virtualW * 0.5 + (landmark.x - scopeCamX) * 0.36);
    if (sx < -60 || sx > virtualW + 60) continue;
    const baseY = 186;
    targetCtx.fillStyle = "rgba(32, 24, 52, 0.58)";
    if (landmark.label === "WINDMILL RIDGE") {
      targetCtx.fillRect(sx - 5, baseY - 26, 10, 26);
      targetCtx.fillStyle = "rgba(255, 240, 200, 0.65)";
      targetCtx.save();
      targetCtx.translate(sx, baseY - 22);
      targetCtx.rotate(time * 0.7);
      targetCtx.fillRect(-14, -1, 28, 2);
      targetCtx.fillRect(-1, -14, 2, 28);
      targetCtx.restore();
    } else if (landmark.label === "BAMBOO GROVE") {
      targetCtx.fillStyle = "rgba(184, 62, 62, 0.7)";
      targetCtx.fillRect(sx - 12, baseY - 22, 3, 22);
      targetCtx.fillRect(sx + 9, baseY - 22, 3, 22);
      targetCtx.fillRect(sx - 16, baseY - 24, 32, 3);
      targetCtx.fillRect(sx - 13, baseY - 18, 26, 2);
    } else if (landmark.label === "GLASS CONSERVATORY") {
      targetCtx.fillStyle = "rgba(176, 226, 240, 0.42)";
      targetCtx.beginPath();
      targetCtx.arc(sx, baseY, 16, Math.PI, 0);
      targetCtx.fill();
      targetCtx.strokeStyle = "rgba(232, 246, 255, 0.65)";
      targetCtx.lineWidth = 1;
      targetCtx.beginPath();
      targetCtx.arc(sx, baseY, 16, Math.PI, 0);
      targetCtx.stroke();
    } else if (landmark.label === "WISHING TREE") {
      targetCtx.fillStyle = "rgba(38, 24, 52, 0.72)";
      targetCtx.fillRect(sx - 3, baseY - 20, 6, 20);
      targetCtx.fillStyle = "rgba(248, 188, 200, 0.56)";
      targetCtx.beginPath();
      targetCtx.arc(sx, baseY - 28, 18, 0, Math.PI * 2);
      targetCtx.fill();
    } else {
      targetCtx.fillRect(sx - 6, baseY - 12, 12, 12);
    }
    // Tiny warm glowing lantern window or spire glint.
    const pulse = 0.55 + 0.4 * Math.sin(time * 3.8 + landmark.x * 0.01);
    targetCtx.fillStyle = `rgba(250, 214, 114, ${pulse.toFixed(2)})`;
    targetCtx.fillRect(sx - 1, baseY - 14, 2, 2);
  }
  // Step 2: Rising distant wish lanterns past the eastern horizon.
  if (scopeCamX > worldWidth - 1900) {
    for (let i = 0; i < 14; i++) {
      const lx = Math.round(((i * 47 + Math.sin(time * 0.4 + i) * 14) % virtualW));
      const ly = Math.round(176 - ((time * (10 + (i % 4) * 3) + i * 29) % 130));
      targetCtx.fillStyle = "rgba(250, 214, 114, 0.25)";
      targetCtx.fillRect(lx - 2, ly - 2, 6, 6);
      targetCtx.fillStyle = "#fae078";
      targetCtx.fillRect(lx, ly, 2, 3);
    }
  }
}

function drawMountainEye(targetCtx, view, time, virtualW) {
  if (!view.eyeActive) return;
  const elapsed = view.age - view.eyeDelay;
  if (elapsed < 0 || elapsed > view.eyeDuration) return;
  const u = elapsed / view.eyeDuration;
  // Step 1: Open smoothly, hold watchful gaze, then fold closed in one slow blink.
  const openAmt = u < 0.28
    ? u / 0.28
    : u < 0.62
      ? 1
      : u < 0.78
        ? 1 - (u - 0.62) / 0.16
        : u < 0.90
          ? (u - 0.78) / 0.12
          : 1 - (u - 0.90) / 0.10;
  const eyeX = Math.round(virtualW * 0.5 + 8);
  const eyeY = 142;
  const halfW = 19;
  const halfH = Math.max(1, Math.round(openAmt * 9));

  targetCtx.save();
  // Soft pale-gold aura tucked into the mountain ridge.
  targetCtx.fillStyle = `rgba(250, 214, 114, ${(openAmt * 0.24).toFixed(2)})`;
  targetCtx.beginPath();
  targetCtx.ellipse(eyeX, eyeY, halfW + 7, halfH + 6, 0, 0, Math.PI * 2);
  targetCtx.fill();

  // Almond eyelid cutout filled with warm aged-parchment sclera.
  targetCtx.fillStyle = "#181024";
  targetCtx.beginPath();
  targetCtx.ellipse(eyeX, eyeY, halfW + 1, halfH + 1, 0, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.beginPath();
  targetCtx.ellipse(eyeX, eyeY, halfW, halfH, 0, 0, Math.PI * 2);
  targetCtx.clip();
  targetCtx.fillStyle = "#f2e2be";
  targetCtx.fillRect(eyeX - halfW, eyeY - halfH, halfW * 2, halfH * 2);

  // Amber iris drifting slightly toward the viewer + pinpoint highlight.
  const pupilShift = Math.round(Math.sin(time * 1.4) * 3);
  targetCtx.fillStyle = "#3a221d";
  targetCtx.beginPath();
  targetCtx.arc(eyeX + pupilShift, eyeY, 6, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.fillStyle = "#fad672";
  targetCtx.fillRect(eyeX + pupilShift - 2, eyeY - 3, 2, 2);
  targetCtx.restore();
}

export function drawSpyglassPOV(ctx, view, drawBackdropFn, time, drawPixelText, worldWidth, virtualW = SCOPE_CANVAS_W, virtualH = SCOPE_CANVAS_H) {
  if (!view || view.openProgress <= 0.01) return;
  ensureBuffers(virtualW, virtualH);

  // Step 1: Smooth cubic ease so lifting the brass tube feels weighted and tactile.
  const eased = view.closing
    ? view.openProgress * view.openProgress
    : 1 - Math.pow(1 - view.openProgress, 3);
  const centerX = Math.round(virtualW * 0.5);
  const centerY = Math.round(virtualH * 0.5 - 6);
  const radius = Math.max(8, Math.round(SCOPE_RADIUS * eased));
  const scopeCamX = view.baseX + view.panOffset;

  // Step 2: Render the real live distant biome backdrop + landmarks into rawVistaCanvas.
  rawVistaCtx.clearRect(0, 0, virtualW, virtualH);
  drawBackdropFn(rawVistaCtx, scopeCamX);
  drawDistantSilhouettes(rawVistaCtx, scopeCamX, worldWidth, time, virtualW);
  drawMountainEye(rawVistaCtx, view, time, virtualW);

  // Step 3: Frosted dimmed outer surround across full adaptive viewport width!
  ctx.save();
  const veilAlpha = (0.76 * eased).toFixed(2);
  ctx.fillStyle = `rgba(14, 9, 24, ${veilAlpha})`;
  ctx.beginPath();
  ctx.rect(0, 0, virtualW, virtualH);
  ctx.arc(centerX, centerY, radius + 3, 0, Math.PI * 2, true);
  ctx.fill("evenodd");

  // Subtle frosted halo ring outside the brass rim (Bayer pixel ice-mist transition).
  if (eased > 0.35 && frostPattern) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 16, 0, Math.PI * 2);
    ctx.arc(centerX, centerY, radius + 3, 0, Math.PI * 2, true);
    ctx.clip("evenodd");
    ctx.globalAlpha = 0.55 * eased;
    ctx.fillStyle = frostPattern;
    ctx.fillRect(centerX - radius - 18, centerY - radius - 18, (radius + 18) * 2, (radius + 18) * 2);
    ctx.restore();
  }

  // Step 4: Optical compressed-middle & curved-edge barrel glass refraction inside lens!
  const dim = lensCanvas.width;
  const half = Math.round(dim * 0.5);
  lensCtx.clearRect(0, 0, dim, dim);
  const stripWidth = 4;
  for (let lx = -radius; lx < radius; lx += stripWidth) {
    const normX = lx / Math.max(1, radius);
    // Non-linear thick-lens warp: center expands crisply (1.22x), outer crescents compress horizontally.
    const warpedNorm = normX * (0.64 + 0.52 * normX * normX);
    const srcX = Math.round(virtualW * 0.5 + warpedNorm * 138);
    // Gentle vertical bow near the thick glass rim.
    const squeezeY = 1 - normX * normX * 0.14;
    const srcH = Math.round(148 / squeezeY);
    const srcY = Math.max(0, Math.round(132 - srcH * 0.5));
    const safeSrcW = Math.max(4, Math.round(stripWidth * (0.62 + normX * normX * 1.15)));
    lensCtx.drawImage(
      rawVistaCanvas,
      Math.max(0, Math.min(virtualW - safeSrcW, srcX)),
      srcY,
      safeSrcW,
      Math.min(virtualH - srcY, srcH),
      half + lx,
      half - radius,
      stripWidth,
      radius * 2
    );
  }

  // Subtle horizontal frosted band across the distant sky middle (atmospheric compression sheen).
  const midFrost = lensCtx.createLinearGradient(0, half - 22, 0, half + 18);
  midFrost.addColorStop(0, "rgba(218, 236, 255, 0)");
  midFrost.addColorStop(0.5, "rgba(232, 244, 255, 0.15)");
  midFrost.addColorStop(1, "rgba(218, 236, 255, 0)");
  lensCtx.fillStyle = midFrost;
  lensCtx.fillRect(0, half - 22, dim, 40);

  // Subtle cool/warm thick-glass rim dispersion crescents.
  lensCtx.fillStyle = "rgba(118, 224, 242, 0.16)";
  lensCtx.fillRect(half - radius, half - radius, Math.round(radius * 0.24), radius * 2);
  lensCtx.fillStyle = "rgba(255, 206, 146, 0.14)";
  lensCtx.fillRect(half + radius - Math.round(radius * 0.24), half - radius, Math.round(radius * 0.24), radius * 2);

  // Clip main canvas to the circular brass aperture and blit the refracted lens.
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(lensCanvas, centerX - half, centerY - half);

  // Frosted condensation wisps creeping delicately around inner curved glass rim.
  if (frostPattern) {
    ctx.save();
    ctx.globalAlpha = 0.65 * eased;
    ctx.fillStyle = frostPattern;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 2, 0, Math.PI * 2);
    ctx.arc(centerX, centerY, Math.max(4, radius - 14), 0, Math.PI * 2, true);
    ctx.clip("evenodd");
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  // Sweeping glass glint reflecting as she pans the telescope tube.
  const glintOffset = Math.round(((view.panOffset * 0.18) % 64) - 24);
  ctx.fillStyle = "rgba(255, 252, 238, 0.11)";
  ctx.beginPath();
  ctx.moveTo(centerX - 38 + glintOffset, centerY - radius);
  ctx.lineTo(centerX - 22 + glintOffset, centerY - radius);
  ctx.lineTo(centerX - 58 + glintOffset, centerY + radius);
  ctx.lineTo(centerX - 74 + glintOffset, centerY + radius);
  ctx.closePath();
  ctx.fill();

  // Inner velvet tube vignette darkening softly at the glass edge.
  const innerShade = ctx.createRadialGradient(centerX, centerY, radius * 0.56, centerX, centerY, radius);
  innerShade.addColorStop(0, "rgba(0, 0, 0, 0)");
  innerShade.addColorStop(1, "rgba(18, 12, 28, 0.68)");
  ctx.fillStyle = innerShade;
  ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

  // Step 5: Fine brass crosshairs + degree ticks + live dust motes drifting across the glass.
  ctx.fillStyle = "rgba(250, 214, 114, 0.52)";
  ctx.fillRect(centerX - 26, centerY, 18, 1);
  ctx.fillRect(centerX + 9, centerY, 18, 1);
  ctx.fillRect(centerX, centerY - 22, 1, 14);
  ctx.fillRect(centerX, centerY + 9, 1, 14);
  for (let ti = -3; ti <= 3; ti++) {
    if (ti === 0) continue;
    ctx.fillRect(centerX + ti * 14, centerY + radius - 14, 1, ti % 2 === 0 ? 5 : 3);
  }
  for (let di = 0; di < 6; di++) {
    const mx = Math.round(centerX - 42 + ((di * 29 + time * 5) % 84));
    const my = Math.round(centerY - 32 + Math.sin(time * 0.9 + di * 1.7) * 26);
    ctx.fillStyle = "rgba(255, 248, 224, 0.35)";
    ctx.fillRect(mx, my, 1, 1);
  }

  // Highlight nearest landmark right inside the scope reticle!
  let closestLandmark = null;
  let closestDist = Infinity;
  for (const landmark of SCOPE_LANDMARKS) {
    const d = Math.abs(landmark.x - scopeCamX);
    if (d < closestDist) {
      closestDist = d;
      closestLandmark = landmark;
    }
  }
  if (closestLandmark && closestDist < 360) {
    const lw = closestLandmark.label.length * 4;
    ctx.fillStyle = "rgba(18, 12, 28, 0.78)";
    ctx.fillRect(centerX - Math.round(lw * 0.5) - 4, centerY - 26, lw + 8, 9);
    drawPixelText(ctx, centerX - Math.round(lw * 0.5), centerY - 24, closestLandmark.label, closestLandmark.color, "#140c1e");
  }

  // Bearing meter inside upper inner glass arc.
  const deltaM = Math.round(view.panOffset);
  const bearingLabel = deltaM >= 0 ? `EAST +${deltaM}M` : `WEST ${deltaM}M`;
  drawPixelText(ctx, centerX - Math.round(bearingLabel.length * 2), centerY - radius + 14, bearingLabel, "#fae078", "#140c1e");
  ctx.restore();

  // Step 6: Antique stepped brass telescope bezel + rivets + cream highlight arc!
  ctx.strokeStyle = "#1c1218";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#a87032";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#fae078";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 2, -Math.PI * 0.85, -Math.PI * 0.25);
  ctx.stroke();

  for (let ri = 0; ri < 8; ri++) {
    const ang = (ri / 8) * Math.PI * 2;
    const rx = Math.round(centerX + Math.cos(ang) * (radius + 3));
    const ry = Math.round(centerY + Math.sin(ang) * (radius + 3));
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(rx - 1, ry - 1, 2, 2);
  }

  // Step 7: Compact control & vista caption bar right below the brass bezel.
  if (eased > 0.72) {
    const hint = "A/D PAN  -  E CLOSE";
    const hw = hint.length * 4 + 12;
    const hy = centerY + radius + 14;
    ctx.fillStyle = "rgba(20, 12, 28, 0.92)";
    ctx.fillRect(centerX - Math.round(hw * 0.5), hy, hw, 11);
    ctx.strokeStyle = "#fad672";
    ctx.lineWidth = 1;
    ctx.strokeRect(centerX - Math.round(hw * 0.5) + 0.5, hy + 0.5, hw - 1, 10);
    drawPixelText(ctx, centerX - Math.round((hint.length * 4) * 0.5), hy + 3, hint, "#fad672", "#140c1e");
  }
  ctx.restore();
}
