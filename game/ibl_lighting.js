// Lightweight 2D Pixel-Art Image-Based Lighting (IBL) Engine.
// Preserves all canonical 48x48 sprites, 1px #1b1224 outlines, and locked 48-color pixel aesthetic:
//   1. Samples the LIVE blended sky (morning/sunset/twilight/moonlit + TOD override) into a tiny
//      24x12 offscreen probe canvas to measure real zenith, mid-sky, horizon, shadow tint,
//      brightest light-source direction (sun/moon), and key highlight color.
//   2. Applies exact 1-pixel inner-rim lighting, zenith crown light, cool shadow-side shading,
//      and biome ground-bounce tint directly on a 48x48 scratch canvas (zero blurry halos!).
//   3. Draws subtle colored lantern/tree/moonlight spill pools and a soft directional sky shaft
//      from the sampled sky sun/moon column so world tiles and actors share one cohesive atmosphere.

const PROBE_WIDTH = 24;
const PROBE_HEIGHT = 12;
const ACTOR_CANVAS_SIZE = 48;

const BIOME_BOUNCE_RGB = {
  meadow: [120, 184, 83],
  windmill: [148, 176, 94],
  orchard: [204, 134, 72],
  bamboo: [74, 138, 108],
  lotus: [88, 160, 196],
  glasshouse: [184, 152, 118],
  market: [216, 138, 86],
  ruins: [92, 108, 156],
  shrine: [164, 182, 224],
  winter: [184, 210, 236],
  pier: [122, 158, 206],
};

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function clampUnit(value) {
  return Math.max(0, Math.min(1, value));
}

function blendRgb(baseRgb, mixRgb, weight) {
  const safeWeight = clampUnit(weight);
  const invWeight = 1 - safeWeight;
  return [
    baseRgb[0] * invWeight + mixRgb[0] * safeWeight,
    baseRgb[1] * invWeight + mixRgb[1] * safeWeight,
    baseRgb[2] * invWeight + mixRgb[2] * safeWeight,
  ];
}

function computeLuminance(red, green, blue) {
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
}

export function createIblLightingState() {
  // Step 1: Initialize reusable offscreen scratch canvases once (zero per-frame allocations).
  let probeCanvas = null;
  let probeCtx = null;
  let actorCanvas = null;
  let actorCtx = null;

  if (typeof document !== "undefined") {
    probeCanvas = document.createElement("canvas");
    probeCanvas.width = PROBE_WIDTH;
    probeCanvas.height = PROBE_HEIGHT;
    probeCtx = probeCanvas.getContext("2d", { willReadFrequently: true });
    if (probeCtx) probeCtx.imageSmoothingEnabled = false;

    actorCanvas = document.createElement("canvas");
    actorCanvas.width = ACTOR_CANVAS_SIZE;
    actorCanvas.height = ACTOR_CANVAS_SIZE;
    actorCtx = actorCanvas.getContext("2d", { willReadFrequently: true });
    if (actorCtx) actorCtx.imageSmoothingEnabled = false;
  }

  return {
    probeCanvas,
    probeCtx,
    actorCanvas,
    actorCtx,
    lastSampleKey: "",
    sampleCount: 0,
    zenith: [140, 163, 209],
    midSky: [234, 148, 130],
    horizon: [248, 190, 149],
    keyColor: [255, 240, 210],
    shadowColor: [44, 34, 72],
    groundBounce: [168, 186, 128],
    keyDirX: 0.45,
    keyAnchorFracX: 0.72,
    brightness: 0.72,
    nightFactor: 0.0,
    warmth: 0.55,
  };
}

export function sampleSkyEnvironment(iblState, drawSkyFn, virtualW, virtualH, todKey, camX, biomeId = "meadow", rainAlpha = 0) {
  // Step 1: Throttle sky probe sampling because sky blends smoothly across hundreds of pixels.
  if (!iblState || !iblState.probeCtx || typeof drawSkyFn !== "function") return iblState;
  const camBucket = Math.round((Number(camX) || 0) / 36);
  const rainBucket = Math.round(clampUnit(rainAlpha) * 10);
  const sampleKey = `${todKey}|${camBucket}|${biomeId}|${rainBucket}`;
  if (sampleKey === iblState.lastSampleKey) return iblState;
  iblState.lastSampleKey = sampleKey;
  iblState.sampleCount += 1;

  // Step 2: Render the live sky into the tiny 24x12 environment probe canvas.
  const probeCtx = iblState.probeCtx;
  probeCtx.save();
  probeCtx.clearRect(0, 0, PROBE_WIDTH, PROBE_HEIGHT);
  const scaleX = PROBE_WIDTH / Math.max(1, virtualW);
  const scaleY = PROBE_HEIGHT / Math.max(1, virtualH);
  probeCtx.scale(scaleX, scaleY);
  drawSkyFn(probeCtx, camX);
  probeCtx.restore();

  // Step 3: Read probe pixels and compute zenith, mid-sky, horizon, brightest key light & direction.
  let pixels;
  try {
    pixels = probeCtx.getImageData(0, 0, PROBE_WIDTH, PROBE_HEIGHT).data;
  } catch {
    return iblState;
  }

  const bandSums = [
    [0, 0, 0, 0], // zenith (rows 0..3)
    [0, 0, 0, 0], // midSky (rows 4..7)
    [0, 0, 0, 0], // horizon (rows 8..11)
  ];
  const samples = [];
  let lumTotal = 0;
  let pixelCount = 0;

  for (let py = 0; py < PROBE_HEIGHT; py++) {
    const bandIdx = py < 4 ? 0 : (py < 8 ? 1 : 2);
    for (let px = 0; px < PROBE_WIDTH; px++) {
      const offset = (py * PROBE_WIDTH + px) * 4;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      const alpha = pixels[offset + 3];
      if (alpha < 12) continue;

      bandSums[bandIdx][0] += red;
      bandSums[bandIdx][1] += green;
      bandSums[bandIdx][2] += blue;
      bandSums[bandIdx][3] += 1;

      const lum = computeLuminance(red, green, blue);
      lumTotal += lum;
      pixelCount += 1;
      // Weight upper/middle sky higher when estimating sun or moon horizontal direction.
      const skyRowWeight = py < 9 ? 1.0 : 0.45;
      samples.push({ px, py, red, green, blue, lum, weight: lum * skyRowWeight });
    }
  }
  if (pixelCount === 0) return iblState;

  const avgBand = (sum) => sum[3] > 0 ? [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]] : [140, 140, 180];
  let zenith = avgBand(bandSums[0]);
  let midSky = avgBand(bandSums[1]);
  let horizon = avgBand(bandSums[2]);

  // Step 4: Sort brightest 14% of sky samples to extract sun/moon key color and horizontal bearing.
  samples.sort((left, right) => right.weight - left.weight);
  const topCount = Math.max(4, Math.floor(samples.length * 0.14));
  let keyRed = 0;
  let keyGreen = 0;
  let keyBlue = 0;
  let weightedX = 0;
  let weightSum = 0;
  for (let idx = 0; idx < topCount; idx++) {
    const entry = samples[idx];
    const entryWeight = Math.max(0.05, entry.weight);
    keyRed += entry.red * entryWeight;
    keyGreen += entry.green * entryWeight;
    keyBlue += entry.blue * entryWeight;
    weightedX += ((entry.px + 0.5) / PROBE_WIDTH) * entryWeight;
    weightSum += entryWeight;
  }
  let keyColor = weightSum > 0
    ? [keyRed / weightSum, keyGreen / weightSum, keyBlue / weightSum]
    : [255, 240, 210];
  const anchorFracX = weightSum > 0 ? (weightedX / weightSum) : 0.65;
  const keyDirX = Math.max(-1, Math.min(1, (anchorFracX - 0.5) * 2.15));

  // Cool down sky colors delicately during rainstorms so wet air feels cohesive.
  const safeRain = clampUnit(rainAlpha);
  if (safeRain > 0.02) {
    const stormSlate = [78, 96, 134];
    zenith = blendRgb(zenith, stormSlate, safeRain * 0.42);
    midSky = blendRgb(midSky, stormSlate, safeRain * 0.36);
    horizon = blendRgb(horizon, [118, 132, 162], safeRain * 0.30);
    keyColor = blendRgb(keyColor, [196, 214, 240], safeRain * 0.45);
  }

  // Lift key highlight slightly so nocturnal moonlit rim edges still read cleanly against deep indigo.
  const brightness = lumTotal / pixelCount;
  const nightFactor = clampUnit((0.56 - brightness) / 0.38);
  keyColor = blendRgb(keyColor, nightFactor > 0.45 ? [208, 228, 255] : [255, 244, 222], 0.24 + nightFactor * 0.22);

  // Derive shadow-side bounce tint from darkest upper-sky tones rather than flat pure black.
  const shadowColor = blendRgb(zenith, [28, 20, 52], 0.58);
  const biomeRgb = BIOME_BOUNCE_RGB[biomeId] || BIOME_BOUNCE_RGB.meadow;
  const groundBounce = blendRgb(horizon, biomeRgb, 0.52);
  const warmth = clampUnit((keyColor[0] - keyColor[2] + 90) / 180);

  iblState.zenith = zenith.map(clampByte);
  iblState.midSky = midSky.map(clampByte);
  iblState.horizon = horizon.map(clampByte);
  iblState.keyColor = keyColor.map(clampByte);
  iblState.shadowColor = shadowColor.map(clampByte);
  iblState.groundBounce = groundBounce.map(clampByte);
  iblState.keyDirX = Math.abs(keyDirX) < 0.14 ? (keyDirX >= 0 ? 0.35 : -0.35) : keyDirX;
  iblState.keyAnchorFracX = anchorFracX;
  iblState.brightness = Math.round(brightness * 1000) / 1000;
  iblState.nightFactor = Math.round(nightFactor * 1000) / 1000;
  iblState.warmth = Math.round(warmth * 1000) / 1000;
  return iblState;
}

export function collectVisibleLights(runtime, camX, virtualW, defs) {
  // Step 1: Collect every visible active world emitter once per frame with physical color and radius.
  const lights = [];
  if (!runtime || !defs) return lights;
  const pad = 110;
  const time = runtime.time || 0;
  const flickerA = Math.sin(time * 6.8) * 0.08 + Math.sin(time * 13.1) * 0.03;

  const pushLight = (worldX, worldY, radius, colorRgb, intensity) => {
    const screenX = worldX - camX;
    if (screenX < -radius - pad || screenX > virtualW + radius + pad) return;
    lights.push({ worldX, worldY, screenX, radius, colorRgb, intensity });
  };

  for (const lantern of runtime.lanterns || []) {
    if (lantern.lit) pushLight(lantern.x + 12, lantern.y - 24, 68, [250, 210, 108], 0.85 + flickerA);
  }
  for (const letter of defs.letters || []) {
    if (!runtime.stats?.foundIds?.has(letter.id)) {
      pushLight(letter.x + 10, letter.y + 8, 42, [255, 236, 186], 0.52 + flickerA * 0.6);
    }
  }
  for (const star of defs.memoryStars || []) {
    if (!runtime.stats?.memoryIds?.has(star.id)) {
      pushLight(star.x, star.y, 34, [201, 232, 255], 0.58 + flickerA * 0.7);
    }
  }
  for (const pedestal of defs.echoPedestals || []) {
    if (runtime.stats?.pedestalsLit?.has(pedestal.id)) {
      pushLight(pedestal.x + 16, pedestal.y - 18, 56, [250, 214, 114], 0.72 + flickerA);
    }
  }
  for (const jar of defs.fireflyJars || []) {
    const isOpen = runtime.stats?.jarsOpen?.has(jar.id);
    pushLight(jar.x + 16, jar.y - 16, isOpen ? 60 : 32, [250, 218, 120], isOpen ? 0.74 + flickerA : 0.34);
  }
  for (const stall of defs.marketStalls || []) {
    if (stall.cell === 2 || stall.cell === 3) {
      pushLight(stall.x + 48, stall.y - 34, 84, [247, 174, 96], 0.78 + flickerA * 0.5);
    }
  }
  for (const arch of defs.marketArches || []) {
    if (arch.id === "arch-night") {
      pushLight(arch.x + 64, arch.y - 44, 94, [244, 148, 108], 0.72 + flickerA * 0.5);
    }
  }
  // Glasshouse warm panes, Wishing Tree shrine canopy (soft warm key, zero whiteout!), and Forever Pier lamps.
  pushLight(9304, 152, 82, [246, 202, 144], 0.50);
  pushLight(10284, 138, 82, [246, 202, 144], 0.50);
  pushLight(16280, 132, 86, [248, 206, 160], 0.34 + flickerA * 0.25);
  for (const pierLampX of [16368, 16528, 16688]) {
    pushLight(pierLampX + 16, 180, 58, [252, 214, 126], 0.38 + flickerA * 0.45);
  }
  for (const cameo of runtime.cameos || []) {
    if (cameo.active && cameo.id === "c-ruins") {
      pushLight(cameo.curX + (cameo.facing || 1) * 14, (cameo.curY ?? cameo.y) - 22, 68, [250, 214, 114], 0.62 + flickerA);
    }
  }
  // Cap floating sky-lantern glow pools to nearest 6 visible so dozens never stack into whiteout!
  let skyLanternLights = 0;
  for (const skyLantern of runtime.skyLanterns || []) {
    if (skyLanternLights >= 6) break;
    const lx = skyLantern.x - camX;
    if (lx < -32 || lx > virtualW + 32) continue;
    pushLight(skyLantern.x, skyLantern.y, 26, [252, 202, 116], 0.16);
    skyLanternLights += 1;
  }
  if ((runtime.stats?.memory?.festivalLights?.length || 0) > 0 && runtime.player) {
    pushLight(runtime.player.x - (runtime.player.facing || 1) * 6, runtime.player.y - 20, 36, [250, 216, 124], 0.28 + flickerA * 0.3);
  }
  if (runtime.boss?.active && !runtime.boss.defeated) {
    const warmed = (runtime.boss.step || 0) >= 1;
    pushLight(runtime.boss.x, runtime.boss.y, 82, warmed ? [250, 214, 114] : [168, 199, 255], warmed ? 0.88 : 0.66);
  }
  return lights;
}

function findStrongestActorLight(worldFootX, worldFootY, visibleLights, iblState) {
  // Step 1: Start from the real live sky direction & color sampled above.
  const skyStrength = 0.36 + iblState.nightFactor * 0.24;
  let dirX = iblState.keyDirX >= 0 ? 1 : -1;
  let color = iblState.keyColor;
  let strength = skyStrength;

  // Step 2: Check nearby colored world emitters (lanterns, stalls, tree, stars) for warm local rim spill.
  let bestInfluence = 0;
  const bestRangeBoost = 1.65;
  for (const light of visibleLights || []) {
    const deltaX = light.worldX - worldFootX;
    const deltaY = light.worldY - (worldFootY - 22);
    const maxRange = light.radius * bestRangeBoost;
    const dist = Math.hypot(deltaX, deltaY);
    if (dist >= maxRange || dist < 1) continue;
    const falloff = Math.pow(1 - dist / maxRange, 1.25) * light.intensity;
    if (falloff > bestInfluence) {
      bestInfluence = falloff;
      dirX = deltaX >= 0 ? 1 : -1;
      color = blendRgb(iblState.keyColor, light.colorRgb, clampUnit(falloff * 1.45));
      strength = Math.min(0.88, skyStrength * 0.50 + falloff * 0.78);
    }
  }
  return { dirX, color, strength, localInfluence: bestInfluence };
}

export function drawIblLitSprite(
  targetCtx,
  spriteSource,
  srcX,
  srcY,
  srcW,
  srcH,
  destX,
  destY,
  worldFootX,
  worldFootY,
  facing,
  iblState,
  visibleLights
) {
  // Step 1: Fast fallback if offscreen actor canvas is unavailable.
  if (!spriteSource || !iblState || !iblState.actorCtx) {
    targetCtx.drawImage(spriteSource, srcX, srcY, srcW, srcH, destX, destY, srcW, srcH);
    return;
  }

  const actorCtx = iblState.actorCtx;
  const width = Math.min(ACTOR_CANVAS_SIZE, srcW);
  const height = Math.min(ACTOR_CANVAS_SIZE, srcH);
  actorCtx.globalCompositeOperation = "source-over";
  actorCtx.clearRect(0, 0, ACTOR_CANVAS_SIZE, ACTOR_CANVAS_SIZE);
  actorCtx.drawImage(spriteSource, srcX, srcY, width, height, 0, 0, width, height);

  // Step 2: Convert world light direction into sprite-local X axis (accounts for ctx.scale(facing, 1)).
  const effective = findStrongestActorLight(worldFootX, worldFootY, visibleLights, iblState);
  const localLightDirX = (facing >= 0 ? 1 : -1) * effective.dirX;
  const keyRgb = effective.color;
  const zenithRgb = iblState.zenith;
  const bounceRgb = iblState.groundBounce;
  const shadowRgb = iblState.shadowColor;

  let imgData;
  try {
    imgData = actorCtx.getImageData(0, 0, width, height);
  } catch {
    targetCtx.drawImage(spriteSource, srcX, srcY, srcW, srcH, destX, destY, srcW, srcH);
    return;
  }

  const pixels = imgData.data;
  const stride = width * 4;
  const isOpaque = (px, py) => {
    if (px < 0 || py < 0 || px >= width || py >= height) return false;
    return pixels[py * stride + px * 4 + 3] > 28;
  };

  // Step 3: Exact 1px inner-rim & hemisphere bounce pass preserving crisp #1b1224 outer outlines!
  const ambientWeight = 0.06 + iblState.nightFactor * 0.14;
  const rimWeight = Math.min(0.62, 0.24 + effective.strength * 0.42);
  const crownWeight = Math.min(0.46, 0.18 + (1 - iblState.nightFactor * 0.35) * 0.22);
  const bounceWeight = Math.min(0.30, 0.12 + effective.localInfluence * 0.16);
  const shadowSideWeight = Math.min(0.24, 0.08 + iblState.nightFactor * 0.14);

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const idx = py * stride + px * 4;
      if (pixels[idx + 3] <= 28) continue;

      let red = pixels[idx];
      let green = pixels[idx + 1];
      let blue = pixels[idx + 2];
      const lumSum = red + green + blue;

      // Never recolor crisp dark ink outlines or pure-black expressive eyes aggressively.
      const isOuterOutline = !isOpaque(px - 1, py) || !isOpaque(px + 1, py) || !isOpaque(px, py - 1) || !isOpaque(px, py + 1);
      if (isOuterOutline) {
        const outlineFacesLight = !isOpaque(px + localLightDirX, py);
        if (outlineFacesLight && effective.strength > 0.38) {
          const gentleLift = 0.12 + effective.localInfluence * 0.16;
          red = red * (1 - gentleLift) + keyRgb[0] * gentleLift;
          green = green * (1 - gentleLift) + keyRgb[1] * gentleLift;
          blue = blue * (1 - gentleLift) + keyRgb[2] * gentleLift;
        }
        pixels[idx] = clampByte(red);
        pixels[idx + 1] = clampByte(green);
        pixels[idx + 2] = clampByte(blue);
        continue;
      }

      if (lumSum < 62) continue;

      // Subtle full-body sky temperature harmonization so sprites belong physically in each biome's light.
      red = red * (1 - ambientWeight) + (py < height * 0.5 ? zenithRgb[0] : bounceRgb[0]) * ambientWeight;
      green = green * (1 - ambientWeight) + (py < height * 0.5 ? zenithRgb[1] : bounceRgb[1]) * ambientWeight;
      blue = blue * (1 - ambientWeight) + (py < height * 0.5 ? zenithRgb[2] : bounceRgb[2]) * ambientWeight;

      // Crisp 1-pixel inner rim highlight strictly inside the outline facing the sun, moon, or nearest lantern.
      const facesLightEdge = !isOpaque(px + localLightDirX * 2, py);
      const facesTopEdge = !isOpaque(px, py - 2);
      const facesShadowEdge = !isOpaque(px - localLightDirX * 2, py);
      const facesBottomEdge = !isOpaque(px, py + 2) && py >= height * 0.58;

      if (facesLightEdge) {
        red = red * (1 - rimWeight) + keyRgb[0] * rimWeight;
        green = green * (1 - rimWeight) + keyRgb[1] * rimWeight;
        blue = blue * (1 - rimWeight) + keyRgb[2] * rimWeight;
      } else if (facesTopEdge && py <= height * 0.62) {
        const topColor = blendRgb(zenithRgb, keyRgb, 0.45);
        red = red * (1 - crownWeight) + topColor[0] * crownWeight;
        green = green * (1 - crownWeight) + topColor[1] * crownWeight;
        blue = blue * (1 - crownWeight) + topColor[2] * crownWeight;
      } else if (facesShadowEdge) {
        red = red * (1 - shadowSideWeight) + shadowRgb[0] * shadowSideWeight;
        green = green * (1 - shadowSideWeight) + shadowRgb[1] * shadowSideWeight;
        blue = blue * (1 - shadowSideWeight) + shadowRgb[2] * shadowSideWeight;
      }

      if (facesBottomEdge) {
        red = red * (1 - bounceWeight) + bounceRgb[0] * bounceWeight;
        green = green * (1 - bounceWeight) + bounceRgb[1] * bounceWeight;
        blue = blue * (1 - bounceWeight) + bounceRgb[2] * bounceWeight;
      }

      pixels[idx] = clampByte(red);
      pixels[idx + 1] = clampByte(green);
      pixels[idx + 2] = clampByte(blue);
    }
  }

  actorCtx.putImageData(imgData, 0, 0);
  targetCtx.drawImage(iblState.actorCanvas, 0, 0, width, height, destX, destY, srcW, srcH);
}

export function drawIblAtmospherePass(ctx, virtualW, virtualH, iblState, visibleLights, rainAlpha = 0) {
  // Step 1: Sky-hemisphere vertical bounce wash sampled directly from the live sky PNG.
  if (!ctx || !iblState) return;
  const [zr, zg, zb] = iblState.zenith;
  const [hr, hg, hb] = iblState.horizon;
  const [br, bg, bb] = iblState.groundBounce;
  const [kr, kg, kb] = iblState.keyColor;
  const safeRain = clampUnit(rainAlpha);

  ctx.save();
  // Keep vertical hemisphere wash above the underground cutaway so soil stays rich & grounded.
  const groundFadeY = Math.round(virtualH * 0.78);
  const hemiAlpha = 0.036 + iblState.nightFactor * 0.048;
  const hemiGrad = ctx.createLinearGradient(0, 0, 0, groundFadeY);
  hemiGrad.addColorStop(0.0, `rgba(${zr}, ${zg}, ${zb}, ${(hemiAlpha * 0.85).toFixed(3)})`);
  hemiGrad.addColorStop(0.62, `rgba(${hr}, ${hg}, ${hb}, ${(hemiAlpha * 0.40).toFixed(3)})`);
  hemiGrad.addColorStop(1.0, `rgba(${br}, ${bg}, ${bb}, ${(hemiAlpha * 0.10).toFixed(3)})`);
  ctx.fillStyle = hemiGrad;
  ctx.fillRect(0, 0, virtualW, groundFadeY);

  // Step 2: Soft feathered radial sun/moon atmospheric bloom (zero hard diagonal edges, fades before soil!).
  const bloomStrength = (0.095 - safeRain * 0.06) * (0.68 + iblState.brightness * 0.36);
  if (bloomStrength > 0.015) {
    const anchorX = Math.round(iblState.keyAnchorFracX * virtualW);
    const anchorY = Math.round(virtualH * (iblState.nightFactor > 0.45 ? 0.24 : 0.34));
    // Fade smoothly to 0 before reaching the underground cutaway (zero horizontal clip line!).
    const bloomRadius = Math.round(Math.min(virtualW * 0.36, groundFadeY - anchorY));
    ctx.globalCompositeOperation = "screen";
    const bloomGrad = ctx.createRadialGradient(anchorX, anchorY, 8, anchorX, anchorY, Math.max(24, bloomRadius));
    bloomGrad.addColorStop(0.0, `rgba(${kr}, ${kg}, ${kb}, ${bloomStrength.toFixed(3)})`);
    bloomGrad.addColorStop(0.45, `rgba(${kr}, ${kg}, ${kb}, ${(bloomStrength * 0.34).toFixed(3)})`);
    bloomGrad.addColorStop(1.0, `rgba(${kr}, ${kg}, ${kb}, 0)`);
    ctx.fillStyle = bloomGrad;
    ctx.fillRect(anchorX - bloomRadius, anchorY - bloomRadius, bloomRadius * 2, bloomRadius * 2);
  }

  // Step 3: Soft self-clamping "screen" light pools from lanterns/stalls/tree (prevents additive whiteout!).
  const poolBaseScale = 0.10 + iblState.nightFactor * 0.12;
  ctx.globalCompositeOperation = "screen";
  for (const light of visibleLights || []) {
    const [lr, lg, lb] = light.colorRgb;
    const poolAlpha = Math.min(0.18, light.intensity * poolBaseScale);
    if (poolAlpha <= 0.015) continue;
    const poolGrad = ctx.createRadialGradient(light.screenX, light.worldY, 2, light.screenX, light.worldY, light.radius);
    poolGrad.addColorStop(0.0, `rgba(${lr}, ${lg}, ${lb}, ${poolAlpha.toFixed(3)})`);
    poolGrad.addColorStop(0.45, `rgba(${lr}, ${lg}, ${lb}, ${(poolAlpha * 0.36).toFixed(3)})`);
    poolGrad.addColorStop(1.0, `rgba(${lr}, ${lg}, ${lb}, 0)`);
    ctx.fillStyle = poolGrad;
    ctx.fillRect(light.screenX - light.radius, light.worldY - light.radius, light.radius * 2, light.radius * 2);
  }
  ctx.restore();
}
