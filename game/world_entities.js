// Autonomous Entity Physics, Turbulent Wind Field & AI Brain Module.
// Replaces hardcoded sine offsets and character-glued props with real independent world entities:
//   - Turbulent valley windField (layered traveling waves + randomized drifting gust eddies)
//   - Physics-simulated Kite entities anchored to real grounded wooden spool posts (never bolted to R.)
//   - Aerodynamic wind-blown Letter entity + autonomous Meadow Crow AI state machine
//   - Independent Bunny & Frog AI brains with randomized states, curiosity, startle, and real hop gravity

function randomBetween(minVal, maxVal) {
  return minVal + Math.random() * (maxVal - minVal);
}

function clampValue(value, minVal, maxVal) {
  return Math.max(minVal, Math.min(maxVal, value));
}

function createGustEddy(originX = 120) {
  // Step 1: Seed one drifting air pocket with randomized strength, radius, lift bias, and lifespan.
  return {
    centerX: originX + randomBetween(-140, 280),
    centerY: randomBetween(74, 178),
    radius: randomBetween(46, 98),
    speedX: randomBetween(24, 62),
    strengthX: randomBetween(22, 68),
    liftBiasY: randomBetween(-36, 18),
    swirlSpin: (Math.random() < 0.5 ? -1 : 1) * randomBetween(14, 34),
    phase: randomBetween(0, Math.PI * 2),
    age: 0,
    maxAge: randomBetween(3.2, 6.8),
  };
}

export function createWindField(baseOriginX = 200) {
  // Step 1: Initialize shared valley wind with 3 drifting randomized eddies so nothing repeats robotically.
  return {
    baseBreezeX: 34,
    baseBreezeY: -8,
    eddies: [
      createGustEddy(baseOriginX),
      createGustEddy(baseOriginX + 180),
      createGustEddy(baseOriginX + 360),
    ],
    gustWavePhase: randomBetween(0, Math.PI * 2),
    gustBurstTimer: randomBetween(1.4, 3.8),
    gustBurstStrength: 0,
  };
}

export function stepWindField(windField, dt, focusX = 200) {
  if (!windField) return;
  const stepDt = Math.min(0.08, Math.max(0.001, dt));
  windField.gustWavePhase += stepDt * 1.15;

  // Step 1: Occasional spontaneous valley gust swells that rise and ease organically.
  windField.gustBurstTimer -= stepDt;
  if (windField.gustBurstTimer <= 0) {
    windField.gustBurstTimer = randomBetween(2.2, 5.4);
    windField.gustBurstStrength = randomBetween(18, 52);
  }
  windField.gustBurstStrength *= Math.exp(-stepDt * 0.9);

  // Step 2: Drift turbulent eddies eastward and respawn expired pockets smoothly near focusX.
  for (let eddyIdx = 0; eddyIdx < windField.eddies.length; eddyIdx++) {
    const eddy = windField.eddies[eddyIdx];
    eddy.age += stepDt;
    eddy.phase += stepDt * 2.1;
    eddy.centerX += eddy.speedX * stepDt;
    eddy.centerY += Math.sin(eddy.phase) * 9 * stepDt;
    if (eddy.age >= eddy.maxAge || eddy.centerX > focusX + 460 || eddy.centerX < focusX - 420) {
      windField.eddies[eddyIdx] = createGustEddy(focusX - 80);
    }
  }
}

export function sampleWindField(windField, worldX, worldY, time) {
  // Step 1: Combine steady valley trade breeze, slow harmonic thermals, and nearby randomized gust eddies.
  if (!windField) {
    return {
      windX: 32 + Math.sin(time * 1.3 + worldX * 0.015) * 14,
      windY: -6 + Math.cos(time * 1.7 + worldX * 0.02) * 12,
      gustFactor: 0.35,
    };
  }

  let windX =
    windField.baseBreezeX +
    windField.gustBurstStrength +
    Math.sin(windField.gustWavePhase + worldX * 0.011) * 18 +
    Math.cos(time * 0.75 + worldY * 0.023) * 9;
  let windY =
    windField.baseBreezeY +
    Math.sin(windField.gustWavePhase * 1.3 + worldX * 0.017) * 14 +
    Math.sin(time * 1.9 + worldX * 0.008) * 7;
  let gustSum = windField.gustBurstStrength / 52;

  for (const eddy of windField.eddies) {
    const deltaX = worldX - eddy.centerX;
    const deltaY = worldY - eddy.centerY;
    const dist = Math.hypot(deltaX, deltaY);
    if (dist >= eddy.radius) continue;
    const lifeFade = Math.sin(Math.min(1, eddy.age / Math.max(0.1, eddy.maxAge)) * Math.PI);
    const falloff = (1 - dist / eddy.radius) * lifeFade;
    const invDist = dist > 0.001 ? 1 / dist : 0;
    // Exact swirl tangent: (-deltaY, deltaX) / dist
    windX += (eddy.strengthX - deltaY * invDist * eddy.swirlSpin) * falloff;
    windY += (eddy.liftBiasY + deltaX * invDist * eddy.swirlSpin) * falloff;
    gustSum += falloff * 0.7;
  }

  return {
    windX,
    windY,
    gustFactor: clampValue(gustSum, 0, 1.5),
  };
}

// === AUTONOMOUS PHYSICS KITE ENTITIES ===

function createRibbonTail(anchorX, anchorY, knotCount = 5) {
  const knots = [];
  for (let knotIdx = 0; knotIdx < knotCount; knotIdx++) {
    knots.push({
      x: anchorX - (knotIdx + 1) * 6,
      y: anchorY + (knotIdx + 1) * 3,
      vx: 0,
      vy: 0,
    });
  }
  return knots;
}

export function createKiteEntity(config) {
  // Step 1: Anchor each kite to a REAL grounded world spool coordinate (never glued relative to R.!).
  const anchorX = Number(config.anchorX) || 1864;
  const anchorY = Number(config.anchorY) || 192;
  const lineLength = Number(config.lineLength) || 128;
  const startX = Number(config.startX ?? anchorX + 34);
  const startY = Number(config.startY ?? anchorY - lineLength * 0.78);

  return {
    id: config.id || "kite",
    kind: config.kind === "teal" ? "teal" : "crimson",
    anchorX,
    anchorY,
    lineLength,
    x: startX,
    y: startY,
    vx: randomBetween(-6, 8),
    vy: randomBetween(-4, 4),
    angle: -0.18,
    angularVel: 0,
    brainState: "soaring", // soaring | climbing_gust | banking | settling
    brainTimer: randomBetween(1.6, 3.8),
    preferredElev: randomBetween(0.68, 0.88),
    bankBias: Math.random() < 0.5 ? -1 : 1,
    tail: createRibbonTail(startX, startY, 5),
    phaseSeed: randomBetween(0, Math.PI * 2),
  };
}

export function stepKiteEntity(kite, dt, windField, time) {
  if (!kite) return;
  const stepDt = Math.min(0.05, Math.max(0.001, dt));
  const localWind = sampleWindField(windField, kite.x, kite.y, time + kite.phaseSeed);

  // Step 1: Independent Kite AI Brain picks soaring / climbing / banking / settling moods organically.
  kite.brainTimer -= stepDt;
  if (kite.brainTimer <= 0) {
    if (localWind.gustFactor > 0.65) {
      kite.brainState = "climbing_gust";
      kite.brainTimer = randomBetween(1.4, 2.8);
    } else {
      const roll = Math.random();
      if (roll < 0.42) kite.brainState = "soaring";
      else if (roll < 0.72) {
        kite.brainState = "banking";
        kite.bankBias = -kite.bankBias;
      } else {
        kite.brainState = "settling";
      }
      kite.brainTimer = randomBetween(1.8, 4.1);
    }
  }

  // Step 2: Aerodynamic lift, gravity, drag, and mood-specific steering currents.
  let forceX = (localWind.windX - kite.vx) * 0.62;
  let forceY = (localWind.windY * 0.75 - kite.vy) * 0.58;
  const gravityY = 26;
  const liftY = -clampValue(Math.abs(localWind.windX) * 0.72 + localWind.gustFactor * 22, 18, 72);

  if (kite.brainState === "climbing_gust") {
    forceY -= 26;
    forceX += 16;
  } else if (kite.brainState === "banking") {
    forceX += kite.bankBias * 24;
    forceY += Math.sin(time * 2.4 + kite.phaseSeed) * 14;
  } else if (kite.brainState === "settling") {
    forceY += 16;
  } else {
    forceY += Math.sin(time * 1.45 + kite.phaseSeed) * 10;
  }

  kite.vx += forceX * stepDt;
  kite.vy += (forceY + gravityY + liftY) * stepDt;
  // Crisp aerodynamic damping + speed ceiling so wind gusts never slingshot or overshoot the spool tether.
  kite.vx *= Math.exp(-stepDt * 3.4);
  kite.vy *= Math.exp(-stepDt * 3.4);
  kite.vx = clampValue(kite.vx, -68, 68);
  kite.vy = clampValue(kite.vy, -62, 62);

  kite.x += kite.vx * stepDt;
  kite.y += kite.vy * stepDt;

  // Keep kite safely high above ground & roofs while obeying its physical spool tether length!
  const spoolX = kite.anchorX;
  const spoolY = kite.anchorY - 12;
  const dx = kite.x - spoolX;
  const dy = kite.y - spoolY;
  const dist = Math.hypot(dx, dy);
  if (dist > kite.lineLength && dist > 0.001) {
    const pull = dist - kite.lineLength;
    const nx = dx / dist;
    const ny = dy / dist;
    kite.x -= nx * pull;
    kite.y -= ny * pull;
    // Remove outward radial velocity so the kite arcs smoothly along its taut string instead of bouncing!
    const radialVel = kite.vx * nx + kite.vy * ny;
    if (radialVel > 0) {
      kite.vx -= nx * radialVel * 0.92;
      kite.vy -= ny * radialVel * 0.92;
    }
  }
  const minCeilingY = 30;
  const maxFloorY = spoolY - 46;
  if (kite.y < minCeilingY) {
    kite.y = minCeilingY;
    kite.vy = Math.max(0, kite.vy * -0.2);
  } else if (kite.y > maxFloorY) {
    kite.y = maxFloorY;
    kite.vy = Math.min(-10, kite.vy * -0.3);
  }

  // Smoothly ease pitch/bank angle toward velocity direction + subtle wind quiver.
  const targetAngle = clampValue(kite.vx * 0.011 + kite.vy * 0.004, -0.45, 0.45);
  kite.angle += (targetAngle - kite.angle) * Math.min(1, stepDt * 6.5);

  // Step 3: Update 5-knot physics ribbon tail with taut segment clamping and ground clearance!
  let leaderX = kite.x - Math.sin(kite.angle) * 6;
  let leaderY = kite.y + 8;
  for (let knotIdx = 0; knotIdx < kite.tail.length; knotIdx++) {
    const knot = kite.tail[knotIdx];
    const drag = Math.exp(-stepDt * 7.0);
    knot.vx = knot.vx * drag + (localWind.windX * -0.22 + Math.sin(time * 5.6 - knotIdx * 1.05 + kite.phaseSeed) * 10) * stepDt;
    knot.vy = knot.vy * drag + (16 + Math.cos(time * 5.0 - knotIdx * 0.85 + kite.phaseSeed) * 7) * stepDt;
    knot.x += knot.vx * stepDt;
    knot.y += knot.vy * stepDt;

    const kdx = knot.x - leaderX;
    const kdy = knot.y - leaderY;
    const kDist = Math.hypot(kdx, kdy);
    const segLen = 5.5;
    if (kDist > segLen && kDist > 0.001) {
      knot.x = leaderX + (kdx / kDist) * segLen;
      knot.y = leaderY + (kdy / kDist) * segLen;
    }
    if (knot.y > spoolY - 12) knot.y = spoolY - 12;
    leaderX = knot.x;
    leaderY = knot.y;
  }
}

export function drawKiteEntity(ctx, kite, imgs, camX, time) {
  if (!kite || !ctx) return;
  const spoolScreenX = Math.round(kite.anchorX - camX);
  const spoolScreenY = Math.round(kite.anchorY);
  const kiteScreenX = Math.round(kite.x - camX);
  const kiteScreenY = Math.round(kite.y);

  // Step 1: Draw the grounded tall bamboo kite-spool post on the ridge turf (string anchors above heads!).
  if (spoolScreenX > -24 && spoolScreenX < 2000) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(spoolScreenX - 2, spoolScreenY - 24, 4, 24);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(spoolScreenX - 1, spoolScreenY - 23, 2, 22);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(spoolScreenX - 5, spoolScreenY - 13, 10, 4);
    ctx.fillStyle = kite.kind === "teal" ? "#58a0c4" : "#d83e3b";
    ctx.fillRect(spoolScreenX - 3, spoolScreenY - 12, 6, 2);
  }

  // Step 2: Draw natural gravity-sagged silk tether string (tightens dynamically with wind pull, never bows upward!).
  const spoolTopY = spoolScreenY - 22;
  const kiteSpeed = Math.hypot(kite.vx || 0, kite.vy || 0);
  const stringSag = Math.max(4, 15 - kiteSpeed * 0.14);
  const midX = (spoolScreenX + kiteScreenX) * 0.5;
  const midY = (spoolTopY + kiteScreenY) * 0.5 + stringSag;
  ctx.strokeStyle = kite.kind === "teal" ? "rgba(201, 235, 242, 0.28)" : "rgba(255, 244, 226, 0.30)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(spoolScreenX, spoolTopY);
  ctx.quadraticCurveTo(midX, midY, kiteScreenX, kiteScreenY + 4);
  ctx.stroke();

  // Step 3: Draw fluttering 5-ribbon tail knots with #1b1224 pixel outlines.
  const ribbonColors =
    kite.kind === "teal"
      ? ["#58a0c4", "#c9ebf2", "#fad672", "#b6d86c", "#fff4e2"]
      : ["#d83e3b", "#fad672", "#f8bcc8", "#fff4e2", "#f26b4a"];
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(kiteScreenX, kiteScreenY + 6);
  for (const knot of kite.tail) {
    ctx.lineTo(Math.round(knot.x - camX), Math.round(knot.y));
  }
  ctx.stroke();
  for (let knotIdx = 0; knotIdx < kite.tail.length; knotIdx++) {
    const knot = kite.tail[knotIdx];
    const kx = Math.round(knot.x - camX);
    const ky = Math.round(knot.y);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(kx - 2, ky - 2, 5, 4);
    ctx.fillStyle = ribbonColors[knotIdx % ribbonColors.length];
    ctx.fillRect(kx - 1, ky - 1, 3, 2);
  }

  // Step 4: Draw REAL 16-bit festivalActors Row 2 kite sprite (crimson diamond or teal swallow)!
  ctx.save();
  ctx.translate(kiteScreenX, kiteScreenY);
  ctx.rotate(kite.angle);
  if (imgs?.festivalActors) {
    const flexFrame = Math.floor(time * 4.5 + kite.phaseSeed) % 2;
    const srcCol = (kite.kind === "teal" ? 2 : 0) + flexFrame;
    ctx.drawImage(imgs.festivalActors, srcCol * 48, 2 * 48, 48, 48, -24, -24, 48, 48);
  } else {
    // Clean diamond silhouette fallback (never a flat box!)
    ctx.fillStyle = "#1b1224";
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(9, -1);
    ctx.lineTo(0, 11);
    ctx.lineTo(-9, -1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = kite.kind === "teal" ? "#316794" : "#d83e3b";
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(7, -1);
    ctx.lineTo(0, 9);
    ctx.lineTo(-7, -1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fce4bc";
    ctx.fillRect(-6, -1, 13, 1);
    ctx.fillRect(0, -8, 1, 16);
  }
  ctx.restore();
}

// === NATURAL WIND-BLOWN PAPER LETTER + AUTONOMOUS CROW ENTITY ===

export function createWindLetterEntity(startXRaw, startY) {
  const startX = Math.max(206, startXRaw);
  return {
    active: true,
    caughtOpenTimer: 0,
    t: 0,
    snatched: false,
    breezeStage: 0,
    letterbox: 0,
    startX,
    startY,
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    rot: 0,
    rotVel: 0,
    flipPhase: randomBetween(0, Math.PI * 2),
    scaleX: 1,
    teasesLeft: 2,
    dodgeCd: 0,
    stage: 1, // 1 = natural wind drift across meadow, 2 = gust across Poppy Brook with autonomous crow
    driftGoalX: startX + randomBetween(112, 168),
    driftGoalY: randomBetween(126, 158),
    goalTimer: randomBetween(1.8, 3.2),
    flutterSeed: randomBetween(0, Math.PI * 2),
    trail: [{ x: startX, y: startY }],
    // Autonomous Meadow Crow brain for Stage 2 east of Poppy Brook
    crowState: "patrol", // patrol | caw | swoop | recover
    crowTimer: randomBetween(1.1, 2.0),
    crowAnchorX: 590,
    crowBaseY: 134,
    crowTargetY: 168,
    cawedThisCycle: false,
  };
}

export function stepWindLetterEntity(letter, dt, windField, groundYAtFn, player, time, hooks = {}) {
  // Step 1: Physics-driven aerodynamic paper flutter reacting organically to randomized gusts & eddies.
  const stepDt = Math.min(0.05, Math.max(0.001, dt));
  letter.t += stepDt;
  const barGoal = letter.t < 4.5 ? 1 : 0;
  letter.letterbox += (barGoal - letter.letterbox) * Math.min(1, stepDt * 3.0);

  if (letter.stage === 1 && letter.t < 0.95) {
    // Brief natural gust pickup in Poppy's hands before tearing free!
    const tremor = Math.sin(letter.t * 30 + letter.flutterSeed) * Math.max(0, letter.t - 0.35) * 3.8;
    letter.x = letter.startX + tremor;
    letter.y = letter.startY - Math.max(0, letter.t - 0.55) * 14;
    letter.rot = tremor * 0.08;
    letter.scaleX = 1;
    if (letter.breezeStage === 0 && letter.t >= 0.3) {
      letter.breezeStage = 1;
      hooks.onBreezeBuild?.(letter);
    }
    return;
  }

  if (!letter.snatched) {
    letter.snatched = true;
    // Kick free with a genuine randomized upward-east gust impulse!
    letter.vx = randomBetween(54, 86);
    letter.vy = randomBetween(-98, -68);
    letter.rotVel = randomBetween(-3.8, 3.8);
    hooks.onSnatch?.(letter);
  }

  const localWind = sampleWindField(windField, letter.x, letter.y, time + letter.flutterSeed);
  letter.dodgeCd = Math.max(0, letter.dodgeCd - stepDt);

  if (letter.stage === 1) {
    // Step 2: Autonomous meandering wind-pocket goals so every playthrough flows naturally (zero hardcoded loop!).
    letter.goalTimer -= stepDt;
    if (letter.goalTimer <= 0 || Math.hypot(letter.driftGoalX - letter.x, letter.driftGoalY - letter.y) < 28) {
      letter.goalTimer = randomBetween(1.6, 3.2);
      const minRoamX = Math.max(198, Math.min(340, player.x + 28));
      const maxRoamX = Math.min(410, Math.max(minRoamX + 46, player.x + 150));
      letter.driftGoalX = randomBetween(minRoamX, maxRoamX);
      letter.driftGoalY = randomBetween(112, 160);
    }

    // Playful randomized wind-dodge if Poppy walks right under it without jumping/dashing!
    const airCatch = !player.onGround || player.dashTimer > 0;
    if (!airCatch && letter.teasesLeft > 0 && letter.dodgeCd <= 0 && Math.hypot(player.x - letter.x, player.y - 16 - letter.y) < 44) {
      letter.teasesLeft -= 1;
      letter.dodgeCd = randomBetween(0.95, 1.35);
      const escapeDir = letter.x > 392 ? 1 : 1;
      letter.vx += escapeDir * randomBetween(92, 128);
      letter.vy = randomBetween(-108, -74);
      letter.rotVel = escapeDir * randomBetween(4.2, 6.8);
      letter.driftGoalX = clampValue(Math.max(player.x + 28, letter.x + randomBetween(52, 82)), 208, 412);
      letter.driftGoalY = randomBetween(114, 150);
      hooks.onDodge?.(letter);
    }

    // Aerodynamic paper lift, stall wobble, drag, and gentle homing drift toward current wind eddy pocket.
    const toGoalX = letter.driftGoalX - letter.x;
    const toGoalY = letter.driftGoalY - letter.y;
    const liftFromSpeed = -Math.min(48, Math.abs(letter.vx) * 0.42);
    const flutterAccelY = Math.sin(letter.flipPhase) * 28;
    const gravityPaper = 38;

    letter.vx += (localWind.windX * 0.85 + toGoalX * 1.15 - letter.vx * 1.9) * stepDt;
    letter.vy += (localWind.windY * 0.65 + toGoalY * 1.45 + liftFromSpeed + flutterAccelY + gravityPaper - letter.vy * 2.15) * stepDt;
    // Keep Note 01 ahead of Poppy during Stage 1 so running east always feels like chasing it, never backtracking!
    const stage1MinX = Math.max(162, Math.min(392, player.x + 18));
    letter.x = clampValue(letter.x + letter.vx * stepDt, stage1MinX, 428);
    letter.y += letter.vy * stepDt;

    const floorY = Math.min(168, (groundYAtFn(letter.x) ?? 208) - 24);
    if (letter.y > floorY) {
      letter.y = floorY;
      letter.vy = randomBetween(-54, -30);
      letter.vx += localWind.windX * 0.25;
    } else if (letter.y < 64) {
      letter.y = 64;
      letter.vy = Math.abs(letter.vy) * 0.35 + 12;
    }

    // Natural tumbling rotation & edge-on paper flip scale driven by real speed & wind gusts!
    const airSpeed = Math.hypot(letter.vx, letter.vy);
    letter.flipPhase += stepDt * (2.6 + airSpeed * 0.045);
    const targetRot = clampValue(letter.vx * 0.008 + Math.sin(letter.flipPhase * 0.7) * 0.28, -0.78, 0.78);
    letter.rotVel += (targetRot - letter.rot) * 9.0 * stepDt;
    letter.rotVel *= Math.exp(-stepDt * 4.5);
    letter.rot += letter.rotVel * stepDt;
    letter.scaleX = 0.28 + 0.72 * Math.abs(Math.cos(letter.flipPhase));

    // Hand off seamlessly to Stage 2 east across Poppy Brook when Poppy reaches the letter!
    if (letter.t > 1.75 && Math.hypot(player.x - letter.x, player.y - 20 - letter.y) < 38) {
      letter.stage = 2;
      letter.vx = randomBetween(118, 148);
      letter.vy = randomBetween(-88, -62);
      letter.crowState = "patrol";
      letter.crowTimer = randomBetween(1.6, 2.3);
      letter.crowAnchorX = randomBetween(566, 616);
      letter.crowBaseY = randomBetween(126, 144);
      letter.teasesLeft = 0;
      hooks.onCrossBrook?.(letter);
    }
  } else {
    // Step 3: Stage 2 - wind sails Letter 01 across Poppy Brook, then an autonomous Meadow Crow teases it!
    letter.crowTimer -= stepDt;
    if (letter.x < letter.crowAnchorX - 28 && letter.crowState === "patrol") {
      const toBankX = letter.crowAnchorX - letter.x;
      const toBankY = letter.crowBaseY - letter.y;
      letter.vx += (Math.max(48, toBankX * 1.1) + localWind.windX * 0.45 - letter.vx * 1.45) * stepDt;
      letter.vy += (toBankY * 1.75 + Math.sin(time * 3.8 + letter.flutterSeed) * 26 - letter.vy * 1.9) * stepDt;
    } else if (letter.crowState === "patrol") {
      letter.vx += ((letter.crowAnchorX + Math.sin(time * 1.3 + letter.flutterSeed) * 28 - letter.x) * 2.2 - letter.vx * 2.0) * stepDt;
      letter.vy += ((letter.crowBaseY + Math.cos(time * 2.2) * 8 - letter.y) * 2.8 - letter.vy * 2.2) * stepDt;
      if (letter.crowTimer <= 0) {
        letter.crowState = "caw";
        letter.crowTimer = randomBetween(0.55, 0.85);
        letter.cawedThisCycle = false;
      }
    } else if (letter.crowState === "caw") {
      letter.vx *= Math.exp(-stepDt * 4.5);
      letter.vy *= Math.exp(-stepDt * 4.5);
      if (!letter.cawedThisCycle && Math.abs(player.x - letter.x) < 230) {
        letter.cawedThisCycle = true;
        hooks.onCrowCaw?.(letter);
      }
      if (letter.crowTimer <= 0) {
        letter.crowState = "swoop";
        letter.crowTimer = randomBetween(0.85, 1.25);
        letter.crowTargetY = randomBetween(160, 174);
      }
    } else if (letter.crowState === "swoop") {
      const swoopTargetX = clampValue(player.x + randomBetween(-14, 24), 535, 640);
      letter.vx += ((swoopTargetX - letter.x) * 1.8 - letter.vx * 1.6) * stepDt;
      letter.vy += ((letter.crowTargetY - letter.y) * 4.8 - letter.vy * 2.6) * stepDt;
      if (letter.crowTimer <= 0) {
        letter.crowState = "patrol";
        letter.crowTimer = randomBetween(1.1, 1.9);
        letter.crowAnchorX = randomBetween(560, 622);
        letter.crowBaseY = randomBetween(126, 144);
      }
    }

    letter.x += letter.vx * stepDt;
    letter.y += letter.vy * stepDt;
    const floorBankY = Math.min(176, (groundYAtFn(letter.x) ?? 208) - 20);
    letter.y = clampValue(letter.y, 68, floorBankY);
    letter.flipPhase += stepDt * (3.2 + Math.hypot(letter.vx, letter.vy) * 0.035);
    letter.rot = clampValue(letter.vx * 0.006, -0.55, 0.55);
    letter.scaleX = 0.34 + 0.66 * Math.abs(Math.cos(letter.flipPhase));
  }

  // Track flowing trail ribbon points
  const lastPt = letter.trail[letter.trail.length - 1];
  if (!lastPt || Math.hypot(letter.x - lastPt.x, letter.y - lastPt.y) > 3.5) {
    letter.trail.push({ x: letter.x, y: letter.y });
    if (letter.trail.length > 34) letter.trail.shift();
  }
}

// === AUTONOMOUS ANIMAL AI BRAINS (Bunnies & Frogs) ===

export function stepBunnyBrain(bunny, dt, player, groundYAtFn, thorns = []) {
  const stepDt = Math.min(0.06, Math.max(0.001, dt));
  if (!bunny.aiState) {
    bunny.aiState = "rest";
    bunny.aiTimer = randomBetween(0.8, 2.8);
    bunny.wanderTargetX = bunny.homeX;
    bunny.hopVy = 0;
    bunny.hopOffset = 0;
  }

  const distToPlayer = player.x - bunny.x;
  const absDist = Math.abs(distToPlayer);
  const playerFast = Math.abs(player.vx) > 76 && !player.crouch;
  const playerGentle = player.crouch || Math.abs(player.vx) < 38;

  // Step 1: High-priority social reactions (bonded friend -> follow; startled sprint -> flee; quiet crouch -> curious!).
  if (bunny.friendlyTimer > 0) {
    bunny.friendlyTimer -= stepDt;
    bunny.aiState = "follow";
  } else if (absDist < (player.dirt > 0.45 && playerFast ? 86 : 62) && playerFast) {
    bunny.aiState = "startled";
    bunny.aiTimer = randomBetween(0.9, 1.5);
    bunny.dir = distToPlayer > 0 ? -1 : 1;
  } else if (absDist < 84 && absDist > 26 && playerGentle && bunny.aiState !== "startled") {
    bunny.aiState = "curious";
  } else if (bunny.aiState === "follow" && bunny.friendlyTimer <= 0) {
    bunny.aiState = "rest";
    bunny.aiTimer = randomBetween(1.0, 2.4);
  }

  // Step 2: Autonomous randomized state transitions when unbothered.
  if (bunny.aiState !== "follow" && bunny.aiState !== "curious") {
    bunny.aiTimer -= stepDt;
    if (bunny.aiTimer <= 0) {
      const roll = Math.random();
      if (roll < 0.34) {
        bunny.aiState = "rest";
        bunny.aiTimer = randomBetween(1.2, 3.4);
      } else if (roll < 0.56) {
        bunny.aiState = "groom";
        bunny.aiTimer = randomBetween(0.9, 1.9);
      } else {
        bunny.aiState = "wander";
        bunny.wanderTargetX = bunny.homeX + randomBetween(-54, 54);
        bunny.aiTimer = randomBetween(1.4, 3.0);
      }
    }
  }

  // Step 3: Execute movement + genuine parabolic hop physics (zero floating over water or sliding!).
  let targetX = bunny.x;
  let moveSpeed = 0;
  if (bunny.aiState === "follow") {
    targetX = player.x - player.facing * 26;
    moveSpeed = 94;
  } else if (bunny.aiState === "startled") {
    targetX = bunny.x + bunny.dir * 42;
    moveSpeed = player.dirt > 0.45 ? 58 : 44;
  } else if (bunny.aiState === "curious") {
    targetX = player.x - Math.sign(distToPlayer || 1) * 28;
    moveSpeed = 24;
    bunny.dir = distToPlayer >= 0 ? 1 : -1;
  } else if (bunny.aiState === "wander") {
    targetX = bunny.wanderTargetX ?? bunny.homeX;
    moveSpeed = 22;
  }

  const dx = targetX - bunny.x;
  const shouldMove = moveSpeed > 0 && Math.abs(dx) > 5;
  if (shouldMove) {
    bunny.dir = dx >= 0 ? 1 : -1;
    const stepX = bunny.x + bunny.dir * Math.min(Math.abs(dx), moveSpeed * stepDt);
    const centerFloor = groundYAtFn(stepX + 12);
    const nextFloor = groundYAtFn(stepX);
    const nearSpike = Array.isArray(thorns) && thorns.some((th) => Math.abs((stepX + 12) - (th.x + 8 * (th.count || 2))) < 20);
    if (nextFloor !== null && centerFloor === nextFloor && Math.abs(nextFloor - bunny.y) <= 20 && !nearSpike) {
      bunny.x = stepX;
      bunny.y = nextFloor;
      // Trigger realistic subtle bunny hop whenever grounded & moving!
      if ((bunny.hopOffset || 0) <= 0.1) {
        bunny.hopVy = bunny.aiState === "startled" ? -92 : bunny.aiState === "follow" ? -78 : -58;
      }
      bunny.hopTimer += stepDt * (moveSpeed / 9.5);
    } else {
      bunny.aiState = "rest";
      bunny.aiTimer = randomBetween(0.9, 1.8);
    }
  } else {
    bunny.hopTimer += stepDt * (bunny.aiState === "groom" ? 4.4 : 1.4);
  }

  // Gravity on vertical bunny hop arc
  if ((bunny.hopOffset || 0) > 0 || (bunny.hopVy || 0) < 0) {
    bunny.hopVy = (bunny.hopVy || 0) + 460 * stepDt;
    bunny.hopOffset = Math.max(0, (bunny.hopOffset || 0) - bunny.hopVy * stepDt);
    if (bunny.hopOffset <= 0) {
      bunny.hopOffset = 0;
      bunny.hopVy = 0;
    }
  }

  const safeGround = groundYAtFn(bunny.x);
  if (safeGround !== null) {
    bunny.y = safeGround;
  } else if (groundYAtFn(bunny.homeX) !== null) {
    bunny.x = bunny.homeX;
    bunny.y = groundYAtFn(bunny.homeX);
  }
}

export function stepFrogBrain(frog, pad, dt, player, time) {
  // Step 1: Give each lilypad frog autonomous blinking, spontaneous croaks, and playful tiny hops!
  const stepDt = Math.min(0.06, Math.max(0.001, dt));
  let didCroak = false;
  if (!frog.aiTimer) {
    frog.aiTimer = randomBetween(1.4, 4.2);
    frog.padOffsetX = 0;
    frog.tinyHopLift = 0;
    frog.tinyHopVy = 0;
  }

  if (frog.state === "sit") {
    frog.aiTimer -= stepDt;
    if (frog.aiTimer <= 0) {
      const roll = Math.random();
      if (roll < 0.45) {
        didCroak = true;
        frog.croakPulse = 0.42;
      } else if (roll < 0.78) {
        frog.tinyHopVy = -62;
        frog.padOffsetX = randomBetween(-4, 4);
      }
      frog.aiTimer = randomBetween(1.8, 4.8);
    }
    frog.croakPulse = Math.max(0, (frog.croakPulse || 0) - stepDt);
    if (frog.tinyHopLift > 0 || frog.tinyHopVy < 0) {
      frog.tinyHopVy += 380 * stepDt;
      frog.tinyHopLift = Math.max(0, frog.tinyHopLift - frog.tinyHopVy * stepDt);
      if (frog.tinyHopLift <= 0) {
        frog.tinyHopLift = 0;
        frog.tinyHopVy = 0;
      }
    }
    frog.x = pad.x + 8 + (frog.padOffsetX || 0);
    frog.y = pad.y + 4 - (frog.tinyHopLift || 0);
    frog.blink = Math.sin(time * 2.5 + frog.padIdx * 1.7) > 0.91 ? 1 : 0;
  } else if (frog.state === "leap") {
    frog.x += frog.vx * stepDt;
    frog.vy += 320 * stepDt;
    frog.y += frog.vy * stepDt;
  } else {
    frog.respawnTimer -= stepDt;
    if (frog.respawnTimer <= 0 && Math.abs(player.x - pad.x) > 48) {
      frog.state = "sit";
      frog.aiTimer = randomBetween(1.5, 3.6);
    }
  }
  return didCroak;
}

// === CONTINUOUS VALLEY-WIDE PLAYER-STYLE COMPANION ENTITY (R.) ===
// Single persistent teammate who runs, brakes, leaps gaps, vaults red spikes, hops terraces,
// and waits warmly beside upcoming mission gates (like Windmill Ridge Kites & the orchard's Apple Cart)
// instead of popping in/out as isolated cameos or marching off-screen!

const MISSION_WAIT_ANCHORS = [
  { id: "kite", gateX: 2360, waitX: 2332, triggerRange: 280, line: "Good wind right here. Want to try the kites?" },
  { id: "cart", gateX: 3890, waitX: 3862, triggerRange: 280, line: "Cider stall's right here. Come help me with this cart." },
  { id: "market", gateX: 9848, waitX: 9818, triggerRange: 260, line: "Market's still lit up. Want to stop by?" },
  { id: "tower", gateX: 12724, waitX: 12694, triggerRange: 340, line: "Door's locked shut. Come on, we can climb up." },
  { id: "ice", gateX: 14174, waitX: 14138, triggerRange: 340, line: "Lake's frozen over. Give me your hand before we step out." },
];

function clampSafeGroundStep(prevX, nextX, groundYAtFn, edgePad = 14) {
  // Step 1: Hard physical lip clamp so a grounded companion NEVER slides off a cliff or into water!
  if (nextX === prevX) return { x: prevX, blocked: false };
  const dir = nextX > prevX ? 1 : -1;
  const maxStep = Math.abs(nextX - prevX);
  let lastSafe = prevX;
  for (let d = 2; d <= maxStep; d += 2) {
    const probe = prevX + dir * d;
    if (groundYAtFn(probe) === null || groundYAtFn(probe + dir * edgePad) === null) {
      return { x: lastSafe, blocked: true };
    }
    lastSafe = probe;
  }
  if (groundYAtFn(nextX) === null || groundYAtFn(nextX + dir * edgePad) === null) {
    return { x: lastSafe, blocked: true };
  }
  return { x: nextX, blocked: false };
}

export function createCompanionEntity(startX = 256, startY = 208) {
  return {
    active: false,
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    facing: 1,
    side: -1, // Keeps R. steadily on his current side of Poppy (never dashes across her when she turns!)
    onGround: true,
    walkPhase: 0,
    dirt: 0,
    wetness: 0,
    aiState: "idle", // idle | follow | vault | leap | wait_gate | wave_edge
    jumpCooldown: 0,
    landSquash: 0,
    scarfWave: 0,
    waitLine: "",
    waitLineTimer: 0,
    activeAnchorId: null,
    waitingAtEdge: false,
    inWater: false,
    stuckTimer: 0,
    gateWaveTimer: 0,
    reactionTimer: 0,
    playerDistX: 0,
    playerDistY: 0,
  };
}

export function adoptCompanionAt(entity, worldX, worldY, facing = 1, sideHint = null) {
  // Step 1: Continuous zero-teleport handoff from any Opening, Bridge, Chapter, or Co-op moment!
  if (!entity || !Number.isFinite(worldX)) return;
  entity.active = true;
  entity.x = worldX;
  entity.y = Number.isFinite(worldY) ? worldY : 192;
  entity.vx = 0;
  entity.vy = 0;
  entity.facing = facing >= 0 ? 1 : -1;
  if (sideHint === -1 || sideHint === 1) entity.side = sideHint;
  entity.onGround = true;
  entity.inWater = false;
  entity.stuckTimer = 0;
  entity.aiState = "idle";
  entity.waitLine = "";
  entity.waitLineTimer = 0;
  entity.waitingAtEdge = false;
}

export function faceActorsEachOther(actorA, actorB) {
  // Step 1: Shared social gaze law so talking/paused characters NEVER stand back-to-back!
  if (!actorA || !actorB) return;
  const ax = Number(actorA.x ?? actorA.heroX ?? 0);
  const bx = Number(actorB.x ?? actorB.heroX ?? 0);
  if (Math.abs(ax - bx) < 2) return;
  const aFacesRight = bx >= ax;
  if ("facing" in actorA) actorA.facing = aFacesRight ? 1 : -1;
  if ("heroFacing" in actorA) actorA.heroFacing = aFacesRight ? 1 : -1;
  if ("facing" in actorB) actorB.facing = aFacesRight ? -1 : 1;
  if ("heroFacing" in actorB) actorB.heroFacing = aFacesRight ? -1 : 1;
}

function isThornNear(thorns, probeX, curY) {
  if (!Array.isArray(thorns)) return false;
  for (const thorn of thorns) {
    const thornW = Math.max(24, (thorn.count || 2) * 16);
    const center = thorn.x + thornW * 0.5;
    if (Math.abs(probeX - center) < thornW * 0.5 + 16 && Math.abs((thorn.y ?? curY) - curY) < 30) {
      return true;
    }
  }
  return false;
}

function supportYAt(probeX, groundYAtFn, worldCtx, refY = 208) {
  // Step 1: Check solid ground first, then lilypads, moving rafts, and reachable static ledges.
  const dryGy = groundYAtFn(probeX);
  if (dryGy !== null) return dryGy;
  if (!worldCtx) return null;
  if (Array.isArray(worldCtx.lilypads)) {
    for (const pad of worldCtx.lilypads) {
      if (Math.abs(probeX - pad.x) <= 18 && pad.y >= refY - 40 && pad.y <= refY + 46) return pad.y;
    }
  }
  if (Array.isArray(worldCtx.movingPlatforms)) {
    for (const raft of worldCtx.movingPlatforms) {
      if (probeX >= raft.x - 4 && probeX <= raft.x + (raft.w || 48) + 4 && raft.y >= refY - 48 && raft.y <= refY + 52) {
        return raft.y;
      }
    }
  }
  if (Array.isArray(worldCtx.staticPlatforms)) {
    for (const plat of worldCtx.staticPlatforms) {
      if (probeX >= plat.x - 2 && probeX <= plat.x + (plat.w || 48) + 2 && plat.y >= refY - 44 && plat.y <= refY + 42) {
        return plat.y;
      }
    }
  }
  return null;
}

function findJumpableLandingX(startX, dir, maxDist, groundYAtFn, refY, worldCtx = null) {
  // Step 1: Scan ahead past a chasm/water drop for a reachable solid bank, lilypad, or moving raft (<= 156px gap).
  let seenVoid = false;
  for (let offset = 10; offset <= maxDist; offset += 8) {
    const probeX = startX + dir * offset;
    const probeGy = supportYAt(probeX, groundYAtFn, worldCtx, refY);
    if (probeGy === null) {
      seenVoid = true;
    } else if (seenVoid && probeGy >= refY - 44 && probeGy <= refY + 48) {
      return { x: probeX + dir * 8, y: probeGy, gap: offset };
    }
  }
  return null;
}

export function stepCompanionEntity(entity, dt, player, groundYAtFn, thorns, windField, time, isGateCompletedFn, onDustFn, camX = null, virtualW = 480, worldCtx = null) {
  // Step 1: Smart autonomous player-style teammate AI!
  // Follows Poppy warmly across the valley, leads eagerly to upcoming mission gates, vaults red spikes,
  // chains lilypads & rafts, swims real ponds instead of freezing on banks, and recovers cleanly if outrun.
  if (!entity || !entity.active || !player) return;
  const stepDt = Math.min(0.05, Math.max(0.001, dt));
  const prevX = entity.x;
  entity.jumpCooldown = Math.max(0, (entity.jumpCooldown || 0) - stepDt);
  entity.landSquash = Math.max(0, (entity.landSquash || 0) - stepDt * 5.2);
  entity.waitLineTimer = Math.max(0, (entity.waitLineTimer || 0) - stepDt);
  entity.gateWaveTimer = Math.max(0, (entity.gateWaveTimer || 0) - stepDt);
  entity.reactionTimer = Math.max(0, (entity.reactionTimer || 0) - stepDt);
  entity.playerDistX = Math.abs(player.x - entity.x);
  entity.playerDistY = Math.abs(player.y - entity.y);
  entity.scarfWave += stepDt * (4.8 + Math.abs(entity.vx) * 0.045);

  const waterAtFn = worldCtx && typeof worldCtx.waterZoneAt === "function" ? worldCtx.waterZoneAt : () => null;
  const dryAtEntity = groundYAtFn(entity.x);
  const supportAtEntity = supportYAt(entity.x, groundYAtFn, worldCtx, entity.y);
  const waterUnderEntity = supportAtEntity === null ? waterAtFn(entity.x) : null;
  // Keep supportAtEntity priority so R. stands cleanly atop lilypads and moving rafts instead of sinking.

  // Pick goal target: nearby unfinished mission gate anchor -> jog ahead warmly waving; else walk beside Poppy!
  let chosenAnchor = null;
  for (const anchor of MISSION_WAIT_ANCHORS) {
    if (typeof isGateCompletedFn === "function" && isGateCompletedFn(anchor.id)) continue;
    if (Math.abs(player.x - anchor.gateX) <= anchor.triggerRange) {
      chosenAnchor = anchor;
      break;
    }
  }

  // Keep R. independent on whichever side he already occupies (never whip behind Poppy like a magnet!).
  if (Math.abs(entity.x - player.x) > 16) {
    entity.side = entity.x >= player.x ? 1 : -1;
  } else if (entity.side !== -1 && entity.side !== 1) {
    entity.side = -1;
  }
  // Relaxed human comfort gap (44..58px) so R. feels like a separate person walking WITH her!
  const comfortGap = 50 + Math.round(Math.sin((time || 0) * 0.37) * 6);
  let goalX = player.x + entity.side * comfortGap;
  // Unified cliff + thorn safety check prevents side-flip ping-pong jitter between cliff and spikes.
  const isSafeGoalSpot = (candidateX) => {
    const candidateGy = groundYAtFn(candidateX);
    if (candidateGy === null && !waterAtFn(candidateX)) return false;
    return !isThornNear(thorns, candidateX, candidateGy ?? player.y);
  };
  if (!isSafeGoalSpot(goalX)) {
    const flippedX = player.x - entity.side * 38;
    if (isSafeGoalSpot(flippedX) && groundYAtFn(flippedX) !== null) {
      goalX = flippedX;
      entity.side = -entity.side;
    } else {
      let foundSafeGoal = false;
      for (let off = 14; off <= 96; off += 10) {
        const safeOut = player.x + entity.side * (38 + off);
        if (groundYAtFn(safeOut) !== null && !isThornNear(thorns, safeOut, groundYAtFn(safeOut))) {
          goalX = safeOut;
          foundSafeGoal = true;
          break;
        }
        const safeIn = player.x - entity.side * (24 + off);
        if (groundYAtFn(safeIn) !== null && !isThornNear(thorns, safeIn, groundYAtFn(safeIn))) {
          goalX = safeIn;
          entity.side = -entity.side;
          foundSafeGoal = true;
          break;
        }
      }
      // Hold safely where standing instead of walking toward an unsafe cliff/thorn spot!
      if (!foundSafeGoal) goalX = entity.x;
    }
  }
  // Proactive ahead-lead: jog up to unfinished gates so R. waves and introduces the moment before Poppy arrives!
  if (chosenAnchor) {
    if (player.x <= chosenAnchor.gateX - 18 || Math.abs(player.x - chosenAnchor.gateX) > 64) {
      goalX = chosenAnchor.waitX;
    }
    if (entity.activeAnchorId !== chosenAnchor.id) {
      entity.activeAnchorId = chosenAnchor.id;
      entity.waitLine = chosenAnchor.line;
      entity.waitLineTimer = 4.6;
      entity.gateWaveTimer = 2.6;
    }
    if (entity.playerDistY > 36 || entity.playerDistX > 180) {
      entity.waitLineTimer = Math.min(entity.waitLineTimer, 0.25);
    }
  } else {
    entity.activeAnchorId = null;
    if (entity.waitLineTimer <= 0) entity.waitLine = "";
  }

  // Tighter strictly off-screen rejoin so R. never strands far behind, never loops backward, and never pops on-screen!
  const rawDistToPlayer = Math.abs(player.x - entity.x);
  const playerIsDry = groundYAtFn(player.x) !== null;
  const isOffScreen = camX !== null && (entity.x < camX - 24 || entity.x > camX + virtualW + 24);
  if (isOffScreen && !entity.inWater && playerIsDry && (rawDistToPlayer > 260 || (entity.waitingAtEdge && rawDistToPlayer > 140))) {
    const enterFromLeft = player.x >= entity.x;
    const edgeBaseX = enterFromLeft ? (camX - 28) : (camX + virtualW + 28);
    let spawnX = null;
    let spawnGy = null;
    let spawnWater = null;
    for (let off = 0; off <= 360; off += 12) {
      const probeX = enterFromLeft ? Math.max(20, edgeBaseX - off) : (edgeBaseX + off);
      const strictlyOffScreen = enterFromLeft ? (probeX <= camX - 22) : (probeX >= camX + virtualW + 22);
      if (!strictlyOffScreen) continue;
      if (enterFromLeft && probeX <= entity.x + 4) continue;
      if (!enterFromLeft && probeX >= entity.x - 4) continue;
      const probeGy = groundYAtFn(probeX);
      if (probeGy !== null) {
        spawnX = probeX;
        spawnGy = probeGy;
        break;
      }
      if (!spawnWater && waterAtFn(probeX)) {
        spawnWater = { x: probeX, wz: waterAtFn(probeX) };
      }
    }
    if (spawnX !== null && spawnGy !== null) {
      entity.x = spawnX;
      entity.y = spawnGy;
      entity.vx = 0;
      entity.vy = 0;
      entity.facing = enterFromLeft ? 1 : -1;
      entity.side = enterFromLeft ? -1 : 1;
      entity.onGround = true;
      entity.inWater = false;
      entity.stuckTimer = 0;
      entity.waitingAtEdge = false;
      entity.alphaFade = 1.0;
    } else if (spawnWater) {
      // Fallback: swim cleanly in from strictly off-screen water edge rather than permanently soft-locking!
      entity.x = spawnWater.x;
      entity.y = spawnWater.wz.surfaceY + 4;
      entity.vx = enterFromLeft ? 92 : -92;
      entity.vy = 0;
      entity.facing = enterFromLeft ? 1 : -1;
      entity.side = enterFromLeft ? -1 : 1;
      entity.onGround = false;
      entity.inWater = true;
      entity.stuckTimer = 0;
      entity.waitingAtEdge = false;
      entity.alphaFade = 1.0;
    } else if (rawDistToPlayer > 360) {
      // Ultimate anti-softlock safety net strictly when far off-camera behind unmapped void.
      const fallbackX = enterFromLeft ? (camX - 26) : (camX + virtualW + 26);
      const fallbackGy = groundYAtFn(player.x) ?? player.y;
      entity.x = Math.max(36, Math.min(16764, fallbackX));
      entity.y = fallbackGy;
      entity.vx = 0;
      entity.vy = 0;
      entity.facing = enterFromLeft ? 1 : -1;
      entity.onGround = true;
      entity.inWater = false;
      entity.stuckTimer = 0;
      entity.waitingAtEdge = false;
    }
  }
  entity.alphaFade = Math.min(1, (entity.alphaFade ?? 1) + stepDt * 3.0);

  const dx = goalX - entity.x;
  const distToGoal = Math.abs(dx);
  const moveDir = dx >= 0 ? 1 : -1;
  entity.waitingAtEdge = false;

  // Step 2: Natural human hysteresis + brisk ahead-lead pace when guiding Poppy to a chapter gate!
  if (rawDistToPlayer > 70 || (chosenAnchor && distToGoal > 28)) {
    entity.isStrolling = true;
  } else if (distToGoal <= 16 && rawDistToPlayer <= 60) {
    entity.isStrolling = false;
  }
  let targetVx = 0;
  if (entity.isStrolling && distToGoal > 12) {
    const leadingCore = chosenAnchor && (chosenAnchor.id === "tower" || chosenAnchor.id === "ice");
    const baseSpeed = leadingCore
      ? Math.min(220, Math.max(156, distToGoal * 2.0))
      : distToGoal > 120 ? 220 : distToGoal > 56 ? 174 : Math.min(120, Math.max(58, distToGoal * 2.2));
    targetVx = moveDir * baseSpeed;
  }

  // Step 3: Swimming physics when crossing real ponds/lakes instead of freezing at shorelines!
  if (entity.inWater && waterUnderEntity) {
    const swimSpeed = Math.min(152, Math.max(96, distToGoal * 1.7));
    targetVx = distToGoal > 10 ? moveDir * swimSpeed : 0;
    entity.vx += (targetVx - entity.vx) * Math.min(1, stepDt * 6.0);
    entity.x = Math.max(36, Math.min(16764, entity.x + entity.vx * stepDt));
    entity.y = waterUnderEntity.surfaceY + 4 + Math.sin((time || 0) * 6.5 + entity.x * 0.08) * 1.4;
    entity.vy = 0;
    entity.onGround = false;
    entity.wetness = Math.min(1, (entity.wetness || 0) + stepDt * 0.55);
    if (Math.random() < stepDt * 4.5 && Math.abs(entity.vx) > 20) {
      onDustFn?.(entity.x - moveDir * 4, waterUnderEntity.surfaceY + 1, 1, "#c9ebf2");
    }
    const climbOutGy = supportYAt(entity.x + moveDir * 14, groundYAtFn, worldCtx, entity.y);
    if (climbOutGy !== null) {
      entity.x += moveDir * 12;
      entity.y = climbOutGy;
      entity.vy = -172;
      entity.onGround = false;
      entity.inWater = false;
      entity.jumpCooldown = 0.28;
      entity.aiState = "leap";
      onDustFn?.(entity.x, waterUnderEntity.surfaceY, 4, "#c9ebf2");
    }
    entity.facing = Math.abs(entity.vx) > 6 ? (entity.vx >= 0 ? 1 : -1) : (player.x >= entity.x ? 1 : -1);
    entity.walkPhase += (Math.abs(entity.vx) / 14.0) * stepDt;
    entity.aiState = "swim";
    entity.stuckTimer = 0;
    return;
  } else if (entity.inWater && !waterUnderEntity) {
    entity.inWater = false;
  }

  // Keep cleanly inside world & check ahead for spikes, terraces, lilypads, rafts, and water!
  const lookDist = entity.onGround ? 18 : 10;
  const aheadX = entity.x + moveDir * lookDist;
  const curGy = supportAtEntity ?? entity.y;
  const aheadGy = supportYAt(aheadX, groundYAtFn, worldCtx, curGy);

  if (entity.onGround && entity.jumpCooldown <= 0) {
    // A0) Active underfoot thorn escape (checks land, lilypads/rafts, water, or vertical hop so never stuck!).
    if (isThornNear(thorns, entity.x, curGy)) {
      const rightOk = supportYAt(entity.x + 28, groundYAtFn, worldCtx, curGy) !== null || Boolean(waterAtFn(entity.x + 28));
      const leftOk = supportYAt(entity.x - 28, groundYAtFn, worldCtx, curGy) !== null || Boolean(waterAtFn(entity.x - 28));
      let escapeDir = entity.x >= player.x ? 1 : -1;
      if (escapeDir > 0 && !rightOk && leftOk) escapeDir = -1;
      else if (escapeDir < 0 && !leftOk && rightOk) escapeDir = 1;
      const hasHorizontalSafe = escapeDir > 0 ? rightOk : leftOk;
      entity.vy = hasHorizontalSafe ? -212 : -196;
      entity.vx = hasHorizontalSafe ? escapeDir * 124 : 0;
      entity.onGround = false;
      entity.jumpCooldown = 0.34;
      entity.aiState = "vault";
      onDustFn?.(entity.x, entity.y, 4, "#f7ecd8");
    } else if (isThornNear(thorns, entity.x + moveDir * 20, curGy) && supportYAt(entity.x + moveDir * 42, groundYAtFn, worldCtx, curGy) !== null) {
      if (distToGoal > 6 || isThornNear(thorns, entity.x + Math.sign(entity.vx || moveDir) * 14, curGy)) {
        entity.vy = -224;
        entity.vx = moveDir * Math.max(126, Math.abs(targetVx));
        entity.onGround = false;
        entity.jumpCooldown = 0.40;
        entity.aiState = "vault";
        onDustFn?.(entity.x, entity.y, 4, "#f7ecd8");
      }
    } else if (aheadGy === null) {
      // B) Gap or pond ahead -> jump onto reachable bank/lilypad/raft, OR swim cleanly into water!
      const playerBeyondEdge = moveDir > 0 ? player.x > entity.x + 20 : player.x < entity.x - 20;
      const landing = (playerBeyondEdge || chosenAnchor)
        ? findJumpableLandingX(entity.x, moveDir, 156, groundYAtFn, curGy, worldCtx)
        : null;
      const waterAhead = waterAtFn(aheadX) || waterAtFn(entity.x + moveDir * 28);
      if (landing && landing.gap <= 148) {
        entity.vy = landing.gap > 88 ? -262 : -224;
        entity.vx = moveDir * Math.min(176, Math.max(128, landing.gap * 1.48));
        entity.onGround = false;
        entity.jumpCooldown = 0.48;
        entity.aiState = "leap";
        onDustFn?.(entity.x, entity.y, 5, "#f7ecd8");
      } else if (waterAhead && (playerBeyondEdge || Boolean(player.inWater) || chosenAnchor)) {
        // Hop smoothly into the pond and swim right after Poppy!
        entity.x += moveDir * 22;
        entity.y = waterAhead.surfaceY + 4;
        entity.vx = moveDir * 88;
        entity.vy = 0;
        entity.onGround = false;
        entity.inWater = true;
        entity.aiState = "swim";
        onDustFn?.(entity.x, waterAhead.surfaceY, 6, "#c9ebf2");
        return;
      } else {
        targetVx = 0;
        entity.vx = 0;
        entity.waitingAtEdge = true;
        entity.aiState = "wave_edge";
        entity.facing = player.x >= entity.x ? 1 : -1;
      }
    } else if (aheadGy < curGy - 7 && curGy - aheadGy <= 46) {
      // C) Springy terrace step-up hop onto elevated ground!
      entity.vy = -Math.max(162, (curGy - aheadGy) * 5.8 + 94);
      entity.onGround = false;
      entity.jumpCooldown = 0.26;
      entity.aiState = "vault";
      onDustFn?.(entity.x, entity.y, 3, "#f7ecd8");
    }
  }

  // Smooth horizontal acceleration & real airborne carry with safe edge check (only clamps against real cliffs, not water we want to swim!).
  const accel = entity.onGround ? 10.5 : 3.6;
  entity.vx += (targetVx - entity.vx) * Math.min(1, stepDt * accel);
  if (Math.abs(entity.vx) < 2.2 && targetVx === 0) entity.vx = 0;
  const rawStep = Math.max(-178 * stepDt, Math.min(178 * stepDt, entity.vx * stepDt));
  const rawNextX = Math.max(36, Math.min(16764, entity.x + rawStep));
  if (entity.onGround) {
    const safeMove = clampSafeGroundStep(entity.x, rawNextX, (px) => supportYAt(px, groundYAtFn, worldCtx, curGy), 12);
    const nextGy = supportYAt(safeMove.x, groundYAtFn, worldCtx, curGy) ?? curGy;
    if (isThornNear(thorns, safeMove.x, nextGy) && !isThornNear(thorns, entity.x, curGy)) {
      entity.vx = 0;
    } else {
      entity.x = safeMove.x;
    }
    if (safeMove.blocked) {
      const lipWater = waterAtFn(entity.x + moveDir * 22);
      if (lipWater && (Math.abs(player.x - entity.x) > 36 || Boolean(player.inWater) || chosenAnchor)) {
        entity.x += moveDir * 20;
        entity.y = lipWater.surfaceY + 4;
        entity.vx = moveDir * 88;
        entity.onGround = false;
        entity.inWater = true;
        entity.aiState = "swim";
        onDustFn?.(entity.x, lipWater.surfaceY, 5, "#c9ebf2");
        return;
      }
      entity.vx = 0;
      entity.waitingAtEdge = true;
      entity.aiState = "wave_edge";
      entity.facing = player.x >= entity.x ? 1 : -1;
    }
  } else {
    entity.x = rawNextX;
  }

  // Real vertical gravity + crisp landing squash & dust!
  const floorGy = supportYAt(entity.x, groundYAtFn, worldCtx, entity.y);
  if (floorGy !== null) {
    if (!entity.onGround || entity.y < floorGy - 1.5) {
      const wasAir = !entity.onGround;
      entity.vy = Math.min(360, entity.vy + 590 * stepDt);
      entity.y += entity.vy * stepDt;
      if (entity.y >= floorGy && entity.vy >= 0) {
        entity.y = floorGy;
        if (wasAir && entity.vy > 70) {
          entity.landSquash = 1;
          onDustFn?.(entity.x, entity.y, 4, "#f7ecd8");
        }
        entity.vy = 0;
        entity.onGround = true;
      }
    } else {
      entity.y = floorGy;
      entity.vy = 0;
      entity.onGround = true;
    }
  } else if (waterAtFn(entity.x)) {
    const wz = waterAtFn(entity.x);
    entity.vy = Math.min(320, entity.vy + 540 * stepDt);
    entity.y += entity.vy * stepDt;
    if (entity.y >= wz.surfaceY + 4) {
      entity.y = wz.surfaceY + 4;
      entity.vy = 0;
      entity.onGround = false;
      entity.inWater = true;
      entity.aiState = "swim";
      onDustFn?.(entity.x, wz.surfaceY, 6, "#c9ebf2");
    }
  } else {
    // Airborne over a gap: keep arcing forward smoothly until solid land arrives!
    entity.onGround = false;
    entity.vy = Math.min(320, entity.vy + 540 * stepDt);
    entity.y += entity.vy * stepDt;
    if (entity.y > 236) {
      let safeX = entity.x;
      let safeGy = groundYAtFn(player.x);
      if (safeGy !== null) {
        safeX = player.x;
      } else {
        for (let off = 16; off <= 360; off += 12) {
          const leftGy = groundYAtFn(entity.x - off);
          if (leftGy !== null) { safeX = entity.x - off; safeGy = leftGy; break; }
          const rightGy = groundYAtFn(entity.x + off);
          if (rightGy !== null) { safeX = entity.x + off; safeGy = rightGy; break; }
        }
      }
      if (safeGy !== null) {
        entity.x = safeX;
        entity.y = safeGy;
        entity.vy = 0;
        entity.vx = 0;
        entity.onGround = true;
      }
    }
  }

  // Anti-stuck watchdog: if strolling toward a goal but barely moving for >0.55s, execute an athletic hop!
  if (entity.isStrolling && distToGoal > 30 && Math.abs(entity.x - prevX) < 12 * stepDt) {
    entity.stuckTimer = (entity.stuckTimer || 0) + stepDt;
    if (entity.stuckTimer > 0.55 && entity.onGround && entity.jumpCooldown <= 0) {
      entity.stuckTimer = 0;
      const aheadW = waterAtFn(entity.x + moveDir * 24);
      if (aheadW) {
        entity.x += moveDir * 22;
        entity.y = aheadW.surfaceY + 4;
        entity.inWater = true;
        entity.onGround = false;
      } else {
        entity.vy = -224;
        entity.vx = moveDir * 136;
        entity.onGround = false;
        entity.jumpCooldown = 0.45;
        entity.aiState = "leap";
        onDustFn?.(entity.x, entity.y, 4, "#f7ecd8");
      }
    }
  } else {
    entity.stuckTimer = 0;
  }

  // Velocity-locked animation state (never runs in place!)
  const speedAbs = Math.abs(entity.vx);
  if (speedAbs > 5 && entity.onGround) {
    entity.facing = entity.vx >= 0 ? 1 : -1;
    entity.walkPhase += (speedAbs / 15.0) * stepDt;
    entity.aiState = chosenAnchor ? "wait_gate" : "follow";
  } else if (entity.onGround) {
    entity.facing = player.x >= entity.x ? 1 : -1;
    if (!entity.waitingAtEdge) {
      entity.aiState = chosenAnchor ? "wait_gate" : "idle";
    }
  }

  // Subtle ambient breeze nudge for scarf display only
  if (windField) {
    entity.windPush = sampleWindField(windField, entity.x, entity.y - 24, time).windX;
  }
}

let companionFxCanvas = null;
let companionFxCtx = null;

export function drawCompanionWithWeather(ctx, sheet, frameCol, dirt = 0, wetness = 0, dx = -24, dy = -42, iblOpts = null) {
  // Silhouette-clipped mud spatters & wet darkening tint on R.'s coat/boots (matches Poppy's weather FX!).
  const safeDirt = Math.max(0, Math.min(1, Number(dirt) || 0));
  const safeWet = Math.max(0, Math.min(1, Number(wetness) || 0));
  const drawLitOrRaw = (source, srcX, srcY) => {
    if (iblOpts && iblOpts.drawFn && iblOpts.state) {
      iblOpts.drawFn(
        ctx,
        source,
        srcX,
        srcY,
        48,
        48,
        dx,
        dy,
        iblOpts.worldX,
        iblOpts.worldY,
        iblOpts.facing,
        iblOpts.state,
        iblOpts.lights
      );
      return;
    }
    ctx.drawImage(source, srcX, srcY, 48, 48, dx, dy, 48, 48);
  };
  if (safeDirt <= 0.14 && safeWet <= 0.22) {
    drawLitOrRaw(sheet, frameCol * 48, 0);
    return;
  }
  if (!companionFxCanvas && typeof document !== "undefined") {
    companionFxCanvas = document.createElement("canvas");
    companionFxCanvas.width = 48;
    companionFxCanvas.height = 48;
    companionFxCanvas.dataset.role = "companionFx";
    companionFxCtx = companionFxCanvas.getContext("2d");
    if (companionFxCtx) companionFxCtx.imageSmoothingEnabled = false;
  }
  if (!companionFxCtx || !companionFxCanvas) {
    drawLitOrRaw(sheet, frameCol * 48, 0);
    return;
  }
  companionFxCtx.globalCompositeOperation = "source-over";
  companionFxCtx.clearRect(0, 0, 48, 48);
  companionFxCtx.drawImage(sheet, frameCol * 48, 0, 48, 48, 0, 0, 48, 48);
  companionFxCtx.globalCompositeOperation = "source-atop";
  if (safeWet > 0.22) {
    const wetAlpha = Math.min(0.28, safeWet * 0.25);
    companionFxCtx.fillStyle = `rgba(30, 59, 104, ${wetAlpha.toFixed(2)})`;
    companionFxCtx.fillRect(0, 12, 48, 36);
  }
  if (safeDirt > 0.14) {
    const mudTop = Math.round(43 - safeDirt * 13);
    companionFxCtx.fillStyle = `rgba(93, 59, 43, ${Math.min(0.84, 0.34 + safeDirt * 0.48).toFixed(2)})`;
    companionFxCtx.fillRect(0, mudTop + 3, 48, 48 - mudTop);
    const specks = [
      [18, 40], [22, 38], [26, 41], [30, 39], [20, 35],
      [27, 36], [23, 32], [29, 34], [17, 37], [25, 30], [21, 30],
    ];
    const speckCount = Math.min(specks.length, Math.floor(safeDirt * specks.length));
    for (let i = 0; i < speckCount; i++) {
      const [sx, sy] = specks[i];
      companionFxCtx.fillStyle = i % 2 === 0 ? "#4c2f24" : "#6d4834";
      companionFxCtx.fillRect(sx, sy, 2, 2);
    }
    if (safeDirt > 0.78) {
      companionFxCtx.fillStyle = "#5d3b2b";
      companionFxCtx.fillRect(25, 19, 2, 1);
    }
  }
  companionFxCtx.globalCompositeOperation = "source-over";
  drawLitOrRaw(companionFxCanvas, 0, 0);
}

export function drawCompanionEntity(ctx, entity, imgs, camX, virtualW, time, activeBubbles, yourName = "R.", hasBandaid = false, iblCtx = null) {
  // Step 1: Render persistent valley companion R. with shrinking air shadow, hand band-aid continuity, and speed-locked frames!
  if (!entity || !entity.active || !imgs?.companion) return;
  const screenX = Math.round(entity.x - camX);
  if (screenX < -56 || screenX > virtualW + 56) return;
  const drawY = Math.round(entity.y);

  // Soft shrinking shadow on the ground beneath jump arcs, OR gentle ripple rings while swimming!
  const airH = entity.onGround ? 0 : 12;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, entity.alphaFade ?? 1));
  if (entity.inWater) {
    ctx.fillStyle = "rgba(201, 235, 242, 0.55)";
    const ripW = 18 + Math.round(Math.sin(time * 7.2) * 3);
    ctx.fillRect(screenX - Math.round(ripW * 0.5), drawY - 1, ripW, 2);
    ctx.beginPath();
    ctx.rect(screenX - 28, drawY - 48, 56, 48);
    ctx.clip();
  } else {
    ctx.fillStyle = "rgba(27, 18, 36, 0.28)";
    ctx.fillRect(screenX - Math.max(5, 9 - Math.round(airH * 0.25)), drawY - 1, Math.max(10, 18 - Math.round(airH * 0.5)), 3);
  }

  const isWalking = entity.onGround && Math.abs(entity.vx) > 5;
  const isJumping = !entity.onGround;
  const isWaving = (entity.aiState === "wait_gate" && !isWalking && (entity.gateWaveTimer || 0) > 0) || entity.waitingAtEdge;
  const breathY = !isWalking && !isJumping && Math.sin(time * 2.8) > 0.65 ? -1 : 0;
  const landDipY = entity.landSquash > 0.35 ? 1 : 0;

  ctx.translate(screenX, drawY + breathY + landDipY);
  ctx.scale(entity.facing >= 0 ? 1 : -1, 1);

  const iblOpts = iblCtx && iblCtx.state && iblCtx.drawFn
    ? {
        state: iblCtx.state,
        lights: iblCtx.lights,
        drawFn: iblCtx.drawFn,
        worldX: entity.x,
        worldY: entity.y,
        facing: entity.facing >= 0 ? 1 : -1,
      }
    : null;

  if (isJumping && !hasBandaid) {
    if (entity.aiState === "vault" && imgs.companionAction) {
      drawCompanionWithWeather(ctx, imgs.companionAction, 9, entity.dirt, entity.wetness, -24, -42, iblOpts);
    } else {
      const jumpCol = entity.vy < 0 ? 1 : 2;
      drawCompanionWithWeather(ctx, imgs.companion, jumpCol, entity.dirt, entity.wetness, -24, -42, iblOpts);
    }
  } else if (hasBandaid && isWalking && imgs.companionAction) {
    // Injured-hand continuity after Barkus: gentle favoring limp instead of full sprint!
    const limpCol = Math.floor(entity.walkPhase * 0.72) % 2 === 0 ? 13 : 11;
    drawCompanionWithWeather(ctx, imgs.companionAction, limpCol, entity.dirt, entity.wetness, -24, -42, iblOpts);
  } else {
    const frameCol = isWalking
      ? (Math.floor(entity.walkPhase) % 2 === 0 ? 1 : 2)
      : isWaving
        ? (Math.floor(time * 2.0) % 2 === 0 ? 3 : 0)
        : 0;
    drawCompanionWithWeather(ctx, imgs.companion, frameCol, entity.dirt, entity.wetness, -24, -42, iblOpts);
  }
  if (hasBandaid) {
    // Consistent scraped-hand band-aid souvenir matching dog_boss.js!
    const bx = isWalking ? 6 : 5;
    const by = -16;
    ctx.fillStyle = "#f2c6a0";
    ctx.fillRect(bx, by, 4, 2);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(bx + 1, by + 1, 1, 1);
  }
  ctx.restore();

  if (
    entity.waitLine
    && entity.waitLineTimer > 0
    && (entity.playerDistY || 0) <= 36
    && (entity.playerDistX || 0) <= 180
    && Array.isArray(activeBubbles)
    && screenX > 52
    && screenX < virtualW - 52
  ) {
    activeBubbles.push({
      name: yourName || "R.",
      text: entity.waitLine,
      screenX,
      headY: drawY - 50,
      dist: 40,
      priority: 1,
    });
  }
}
