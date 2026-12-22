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

// Faint pixelated horizon memory slots shimmering beyond the distant mountain ridge.
// Drop real photos into assets/photos/photo_01..04.png and set photoFile to auto-pixelate them!
export const HORIZON_MEMORIES = [
  { id: "mem-1", tag: "MEMORY 01", label: "FIRST STOP", panAnchor: 210, tint: "#fad672", photoFile: null, kind: "lantern_pair" },
  { id: "mem-2", tag: "MEMORY 02", label: "GOLDEN ORCHARD", panAnchor: 660, tint: "#f29d38", photoFile: null, kind: "autumn_breeze" },
  { id: "mem-3", tag: "MEMORY 03", label: "RAINY POND", panAnchor: 1140, tint: "#a8c7ff", photoFile: null, kind: "umbrella_pond" },
  { id: "mem-4", tag: "MEMORY 04", label: "WISHING TREE", panAnchor: 1580, tint: "#f8bcc8", photoFile: null, kind: "moon_tree" },
];

const MEMORY_W = 48;
const MEMORY_H = 32;
const memoryCanvases = new Map();

let rawVistaCanvas = null;
let rawVistaCtx = null;
let lensCanvas = null;
let lensCtx = null;
let frostPattern = null;
let cachedBezelCanvas = null;
let cachedBezelRadius = -1;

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

// Build a dreamy feathered 48x32 pixelated vignette (or auto-pixelate a real photo when photoFile is set).
function buildPixelMemoryCanvas(mem) {
  const c = document.createElement("canvas");
  c.width = MEMORY_W;
  c.height = MEMORY_H;
  const mctx = c.getContext("2d");
  mctx.imageSmoothingEnabled = false;

  // Step 1: Soft dusk sky wash inside the tiny 48x32 memory canvas.
  const grad = mctx.createLinearGradient(0, 0, 0, MEMORY_H);
  if (mem.kind === "lantern_pair") {
    grad.addColorStop(0, "#3b2c52");
    grad.addColorStop(1, "#a66d68");
  } else if (mem.kind === "autumn_breeze") {
    grad.addColorStop(0, "#5c3340");
    grad.addColorStop(1, "#e09d52");
  } else if (mem.kind === "umbrella_pond") {
    grad.addColorStop(0, "#243554");
    grad.addColorStop(1, "#5c7ca3");
  } else {
    grad.addColorStop(0, "#1c1f40");
    grad.addColorStop(1, "#6b4770");
  }
  mctx.fillStyle = grad;
  mctx.fillRect(0, 0, MEMORY_W, MEMORY_H);

  // Step 2: Handcrafted miniature silhouette scene so every memory reads warmly even before real photos are added.
  if (mem.kind === "lantern_pair") {
    mctx.fillStyle = "#fce094";
    mctx.fillRect(22, 6, 4, 5);
    mctx.fillStyle = "rgba(252, 224, 148, 0.35)";
    mctx.fillRect(19, 4, 10, 9);
    // Low horizon ground and two quiet silhouettes facing each other.
    mctx.fillStyle = "#2b1b2e";
    mctx.fillRect(0, 25, MEMORY_W, 7);
    mctx.fillRect(16, 17, 4, 8);
    mctx.fillRect(17, 14, 2, 3);
    mctx.fillRect(28, 18, 4, 7);
    mctx.fillRect(29, 15, 2, 3);
    mctx.fillStyle = "#f2b8c4";
    mctx.fillRect(12, 12, 1, 1);
    mctx.fillRect(34, 9, 1, 1);
    mctx.fillRect(25, 13, 1, 1);
  } else if (mem.kind === "autumn_breeze") {
    mctx.fillStyle = "#f9d678";
    mctx.fillRect(18, 12, 12, 12);
    mctx.fillStyle = "#4d2724";
    mctx.fillRect(0, 25, MEMORY_W, 7);
    mctx.fillRect(8, 13, 3, 12);
    mctx.fillStyle = "#c95b3b";
    mctx.fillRect(3, 8, 13, 7);
    mctx.fillStyle = "#f29d38";
    mctx.fillRect(5, 6, 9, 4);
    // Drifting leaves across the warm sun.
    mctx.fillStyle = "#ffe6a6";
    mctx.fillRect(24, 10, 2, 1);
    mctx.fillRect(31, 15, 2, 1);
    mctx.fillRect(37, 11, 1, 1);
    mctx.fillRect(19, 19, 2, 1);
  } else if (mem.kind === "umbrella_pond") {
    mctx.fillStyle = "#19263d";
    mctx.fillRect(0, 22, MEMORY_W, 10);
    // Glowing red lacquer umbrella arching over two tiny figures.
    mctx.fillStyle = "#c94245";
    mctx.fillRect(17, 11, 14, 3);
    mctx.fillRect(19, 9, 10, 2);
    mctx.fillRect(21, 8, 6, 1);
    mctx.fillStyle = "#e8d2ae";
    mctx.fillRect(23, 14, 1, 6);
    mctx.fillStyle = "#1d1a2c";
    mctx.fillRect(20, 16, 3, 6);
    mctx.fillRect(25, 16, 3, 6);
    // Soft pond reflections and rain ticks.
    mctx.fillStyle = "rgba(250, 214, 114, 0.55)";
    mctx.fillRect(18, 25, 12, 1);
    mctx.fillRect(21, 28, 6, 1);
    mctx.fillStyle = "rgba(220, 236, 255, 0.5)";
    mctx.fillRect(9, 7, 1, 3);
    mctx.fillRect(36, 12, 1, 3);
    mctx.fillRect(14, 16, 1, 3);
  } else {
    // Moonlit pink wishing tree + ascending golden sky lanterns.
    mctx.fillStyle = "#fff1cc";
    mctx.fillRect(32, 4, 6, 6);
    mctx.fillStyle = "#261b33";
    mctx.fillRect(34, 4, 4, 4);
    mctx.fillStyle = "#2b1c2e";
    mctx.fillRect(0, 26, MEMORY_W, 6);
    mctx.fillRect(21, 18, 5, 8);
    mctx.fillStyle = "#cc7892";
    mctx.fillRect(12, 10, 22, 9);
    mctx.fillStyle = "#f2b8c4";
    mctx.fillRect(15, 7, 16, 5);
    mctx.fillStyle = "#fad672";
    mctx.fillRect(9, 14, 2, 2);
    mctx.fillRect(38, 13, 2, 2);
    mctx.fillRect(27, 6, 1, 2);
  }

  // Step 3: If a real photo is configured later, downsample it sharply into the 48x32 frame!
  if (mem.photoFile) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      mctx.clearRect(0, 0, MEMORY_W, MEMORY_H);
      mctx.imageSmoothingEnabled = true;
      mctx.drawImage(img, 0, 0, MEMORY_W, MEMORY_H);
      applyMemoryFeatherMask(mctx);
    };
    img.src = mem.photoFile;
  }

  applyMemoryFeatherMask(mctx);
  return c;
}

function applyMemoryFeatherMask(mctx) {
  // Soft oval edge dissolve so the memory blends seamlessly into the distant sky horizon.
  mctx.save();
  mctx.globalCompositeOperation = "destination-in";
  const mask = mctx.createRadialGradient(MEMORY_W * 0.5, MEMORY_H * 0.5, 6, MEMORY_W * 0.5, MEMORY_H * 0.5, MEMORY_W * 0.52);
  mask.addColorStop(0, "rgba(255,255,255,1)");
  mask.addColorStop(0.58, "rgba(255,255,255,0.82)");
  mask.addColorStop(1, "rgba(255,255,255,0)");
  mctx.fillStyle = mask;
  mctx.fillRect(0, 0, MEMORY_W, MEMORY_H);
  mctx.restore();
}

function getMemoryCanvas(mem) {
  if (!memoryCanvases.has(mem.id)) {
    memoryCanvases.set(mem.id, buildPixelMemoryCanvas(mem));
  }
  return memoryCanvases.get(mem.id);
}

function drawHorizonMemories(targetCtx, view, time, virtualW) {
  // Draw each memory as a faint, gently bobbing pixelated mirage beyond the mountain ridge.
  const cx = Math.round(virtualW * 0.5);
  let activeMem = null;
  let bestDist = Infinity;
  for (const mem of HORIZON_MEMORIES) {
    const delta = mem.panAnchor - view.panOffset;
    const dist = Math.abs(delta);
    if (dist < bestDist) {
      bestDist = dist;
      activeMem = mem;
    }
    if (dist > 360) continue;
    const vis = Math.max(0, 1 - dist / 340);
    const smooth = vis * vis * (3 - 2 * vis);
    const bob = Math.sin(time * 0.8 + mem.panAnchor * 0.01) * 2.5;
    const drawW = 138;
    const drawH = 92;
    const drawX = Math.round(cx + delta * 0.24 - drawW * 0.5);
    // Float memories clearly above the far mountain peak so roofs/ridges never swallow them.
    const drawY = Math.round(22 + bob);
    const mc = getMemoryCanvas(mem);

    targetCtx.save();
    targetCtx.imageSmoothingEnabled = false;
    // Soft glowing mist halo behind the faint mirage.
    targetCtx.globalAlpha = smooth * 0.2;
    targetCtx.fillStyle = mem.tint;
    targetCtx.beginPath();
    targetCtx.ellipse(drawX + drawW * 0.5, drawY + drawH * 0.5, drawW * 0.44, drawH * 0.4, 0, 0, Math.PI * 2);
    targetCtx.fill();
    // Crisp chunky pixelated memory mirage blended softly into the far twilight sky.
    targetCtx.globalAlpha = smooth * (0.50 + 0.08 * Math.sin(time * 1.1));
    targetCtx.drawImage(mc, drawX, drawY, drawW, drawH);
    targetCtx.restore();
  }
  return bestDist < 220 ? activeMem : null;
}

export function createSpyglassView(spyglass, hasSeenMountainEye) {
  // Step 1: Frame a different shimmering horizon memory right ahead from each lookout!
  const isGlassOrPier = spyglass.id === "sg-glass" || spyglass.id === "sg-pier";
  const initialPan = spyglass.id === "sg-cliff" ? 210 : spyglass.id === "sg-glass" ? 660 : 1580;
  const triggerEye = isGlassOrPier && !hasSeenMountainEye;
  return {
    id: spyglass.id,
    baseX: spyglass.x + 16,
    vista: spyglass.vista,
    panOffset: initialPan - 70,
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
  const eyeY = 154;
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

  // Step 2: Render the real live distant biome backdrop + faint pixelated horizon memories + landmarks!
  rawVistaCtx.clearRect(0, 0, virtualW, virtualH);
  drawBackdropFn(rawVistaCtx, scopeCamX);
  const activeHorizonMemory = drawHorizonMemories(rawVistaCtx, view, time, virtualW);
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

  // Step 4: Smooth continuous circular-lens refraction (zero vertical mountain seams or dark side cutouts!).
  const dim = lensCanvas.width;
  const half = Math.round(dim * 0.5);
  lensCtx.clearRect(0, 0, dim, dim);
  lensCtx.imageSmoothingEnabled = false;
  const cropRadiusX = Math.min(Math.floor(virtualW * 0.46), radius + 24);
  for (let lx = -radius; lx < radius; lx += 1) {
    const normX = lx / Math.max(1, radius);
    // Gentle antique pocket-lens barrel curve sampled continuously across full backdrop width.
    const warpedNorm = normX * (0.86 + 0.14 * normX * normX);
    const srcX = Math.max(0, Math.min(virtualW - 1, Math.round(virtualW * 0.5 + warpedNorm * cropRadiusX)));
    const squeezeY = 1 - normX * normX * 0.06;
    const srcH = Math.min(virtualH, Math.round((radius * 2) / squeezeY));
    const srcY = Math.max(0, Math.min(virtualH - srcH, Math.round(virtualH * 0.48 - srcH * 0.5)));
    lensCtx.drawImage(
      rawVistaCanvas,
      srcX,
      srcY,
      1,
      srcH,
      half + lx,
      half - radius,
      1,
      radius * 2
    );
  }

  // Subtle warm sunlit horizontal horizon mist (matches sunset/plum valley palette).
  const midFrost = lensCtx.createLinearGradient(0, half - 18, 0, half + 16);
  midFrost.addColorStop(0, "rgba(252, 228, 188, 0)");
  midFrost.addColorStop(0.5, "rgba(252, 228, 188, 0.11)");
  midFrost.addColorStop(1, "rgba(252, 228, 188, 0)");
  lensCtx.fillStyle = midFrost;
  lensCtx.fillRect(0, half - 18, dim, 34);

  // Delicate warm-gold/plum thick-glass rim shading (no clashing neon cyan stripe!).
  lensCtx.fillStyle = "rgba(44, 27, 51, 0.18)";
  lensCtx.fillRect(half - radius, half - radius, Math.round(radius * 0.18), radius * 2);
  lensCtx.fillStyle = "rgba(250, 214, 114, 0.08)";
  lensCtx.fillRect(half + radius - Math.round(radius * 0.18), half - radius, Math.round(radius * 0.18), radius * 2);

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

  // Highlight the shimmering horizon memory (or nearest landmark) inside the scope reticle!
  if (activeHorizonMemory) {
    const labelText = `${activeHorizonMemory.tag} - ${activeHorizonMemory.label}`;
    const lw = labelText.length * 4;
    ctx.fillStyle = "rgba(18, 12, 28, 0.78)";
    ctx.fillRect(centerX - Math.round(lw * 0.5) - 4, centerY + 34, lw + 8, 9);
    drawPixelText(ctx, centerX - Math.round(lw * 0.5), centerY + 36, labelText, activeHorizonMemory.tint, "#140c1e");
  } else {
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
      ctx.fillRect(centerX - Math.round(lw * 0.5) - 4, centerY + 34, lw + 8, 9);
      drawPixelText(ctx, centerX - Math.round(lw * 0.5), centerY + 36, closestLandmark.label, closestLandmark.color, "#140c1e");
    }
  }

  // Quiet sky bearing readout inside upper inner glass arc.
  const deltaM = Math.round(view.panOffset);
  const bearingLabel = activeHorizonMemory
    ? activeHorizonMemory.label
    : deltaM >= 0 ? `EAST +${deltaM}M` : `WEST ${deltaM}M`;
  drawPixelText(ctx, centerX - Math.round(bearingLabel.length * 2), centerY - radius + 14, bearingLabel, "#fae078", "#140c1e");
  ctx.restore();

  // Step 6: Cached crisp pixel-stepped antique brass bezel (60fps zero per-frame loop cost!).
  if (!cachedBezelCanvas || cachedBezelRadius !== radius) {
    cachedBezelRadius = radius;
    const outerR = radius + 4;
    const innerR = radius - 1;
    const side = outerR * 2 + 2;
    cachedBezelCanvas = document.createElement("canvas");
    cachedBezelCanvas.width = side;
    cachedBezelCanvas.height = side;
    const bCtx = cachedBezelCanvas.getContext("2d");
    const mid = outerR + 1;
    for (let py = -outerR; py <= outerR; py += 1) {
      for (let px = -outerR; px <= outerR; px += 1) {
        const dist = Math.hypot(px, py);
        if (dist < innerR || dist > outerR) continue;
        let col = "#a87032";
        if (dist >= outerR - 1.2 || dist <= innerR + 1.0) {
          col = "#1c1218";
        } else if (px + py < -radius * 0.55) {
          col = "#f7d67e";
        } else if (px + py > radius * 0.55) {
          col = "#6e4622";
        } else {
          col = ((px + py) & 1) === 0 ? "#c4883e" : "#a87032";
        }
        bCtx.fillStyle = col;
        bCtx.fillRect(mid + px, mid + py, 1, 1);
      }
    }
    for (let ri = 0; ri < 8; ri++) {
      const ang = (ri / 8) * Math.PI * 2;
      const rx = Math.round(mid + Math.cos(ang) * (radius + 2));
      const ry = Math.round(mid + Math.sin(ang) * (radius + 2));
      bCtx.fillStyle = "#1c1218";
      bCtx.fillRect(rx - 1, ry - 1, 3, 3);
      bCtx.fillStyle = "#ffe9a8";
      bCtx.fillRect(rx, ry, 1, 1);
    }
  }
  ctx.drawImage(cachedBezelCanvas, centerX - (radius + 5), centerY - (radius + 5));

  // Step 7: Clean dark-plum & gold stepped pixel caption plate below the bezel.
  if (eased > 0.72) {
    const hint = "A/D OR ARROWS PAN - SPACE/E CLOSE";
    const hw = hint.length * 4 + 14;
    const hy = centerY + radius + 12;
    const hx = centerX - Math.round(hw * 0.5);
    ctx.fillStyle = "#181024";
    ctx.fillRect(hx, hy, hw, 12);
    ctx.fillStyle = "#c89442";
    ctx.fillRect(hx + 1, hy, hw - 2, 1);
    ctx.fillRect(hx + 1, hy + 11, hw - 2, 1);
    ctx.fillRect(hx, hy + 1, 1, 10);
    ctx.fillRect(hx + hw - 1, hy + 1, 1, 10);
    ctx.fillStyle = "rgba(44, 27, 51, 0.92)";
    ctx.fillRect(hx + 1, hy + 1, hw - 2, 10);
    drawPixelText(ctx, centerX - Math.round((hint.length * 4) * 0.5), hy + 3, hint, "#fcebd2", "#140c1e");
  }
  ctx.restore();
}
