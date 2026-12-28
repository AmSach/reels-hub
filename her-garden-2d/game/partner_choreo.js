// Two-Body Asynchronous Partner Choreography Engine with TRUE 2D Key-Animation Craft!
// Principles implemented:
//   1. Persistent Momentum Flow: createPartnerMotionState() carries real spring-damped position,
//      tilt, scale, and umbrella velocity across move transitions (ZERO popping or snapping back to idle!).
//   2. 4-Stage Sakuga Timing:
//        - Anticipation (0.00..0.16): crouch wind-up, knee bend, pull-back squash (sx=1.10, sy=0.88).
//        - Snap / Smear (0.16..0.46): explosive ease-out dash w/ stretch & 2 echoing motion afterimages.
//        - Apex Frame-Stop (0.46..0.64): dramatic held silhouette freeze + micro-accent lines so the pose pops!
//        - Follow-Through (0.64..1.00): graceful landing cushion & settling sway after torso slows.
//   3. Overlapping Secondary Cloth Physics: live 5-node trailing crimson scarf (Poppy) and amber scarf (R.)
//      whipping dynamically AFTER body stops and turns!
//   4. Lead/Follow Human Phase Lag (0.12s), Dynamic Side-Swapping Z-Order, Articulated Connecting Arms,
//      and 8 full expressive moves per dance (Rain Dance Salsa + Frozen Lake Figure Skating).

function smoothStep(value) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * (3 - 2 * clamped);
}

// Piece-wise sakuga timing curve: anticipation pullback -> snappy accel -> crisp held plateau -> soft settle!
function sakugaPhaseCurve(rawU) {
  const u = Math.max(0, Math.min(1, rawU));
  if (u < 0.16) {
    // Anticipation dip: ease backward slightly storing kinetic energy
    const local = u / 0.16;
    return {
      progress: -0.14 * Math.sin(local * Math.PI),
      stage: "anticipation",
      squashX: 1.0 + 0.11 * Math.sin(local * Math.PI),
      squashY: 1.0 - 0.11 * Math.sin(local * Math.PI),
      smearStrength: 0,
      isFrameStop: false,
    };
  }
  if (u < 0.46) {
    // Fast explosive action snap with stretch & motion ghost smear
    const local = (u - 0.16) / 0.30;
    const snap = 1 - Math.pow(1 - local, 3);
    return {
      progress: snap,
      stage: "action",
      squashX: 0.91 + 0.09 * local,
      squashY: 1.11 - 0.11 * local,
      smearStrength: Math.sin(local * Math.PI),
      isFrameStop: false,
    };
  }
  if (u < 0.65) {
    // Iconic FRAME-STOP / IMPACT HOLD at the apex keyframe!
    return {
      progress: 1.0,
      stage: "frame_stop",
      squashX: 1.02,
      squashY: 0.98,
      smearStrength: 0.28,
      isFrameStop: true,
    };
  }
  // Follow-through cushion & overshoot settle back toward neutral flow
  const local = (u - 0.65) / 0.35;
  const settle = Math.cos(local * Math.PI * 0.5);
  const cushion = Math.sin(local * Math.PI) * 0.08;
  return {
    progress: settle + Math.sin(local * Math.PI * 1.5) * 0.04,
    stage: "follow_through",
    squashX: 1.0 + cushion,
    squashY: 1.0 - cushion,
    smearStrength: 0,
    isFrameStop: false,
  };
}

function expFollow(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * Math.max(0.001, dt)));
}

export function createPartnerMotionState() {
  // Persistent spring physics & cloth chains so EVERY move flows continuously out of the last!
  return {
    initialized: false,
    hx: -15,
    hy: 0,
    px: 15,
    py: 0,
    hTilt: 0,
    pTilt: 0,
    hSx: 1,
    hSy: 1,
    pSx: 1,
    pSy: 1,
    umbX: 0,
    umbY: -46,
    umbRot: 0,
    lastTime: 0,
    heroGhosts: [],  // [{x, y, col, facing, tilt, alpha}]
    poppyGhosts: [], // [{x, y, row, col, facing, tilt, alpha}]
    ghostCd: 0,
    heroScarf: Array.from({ length: 5 }, (_, i) => ({ x: -15 - i * 3, y: -21 + i })),
    poppyScarf: Array.from({ length: 5 }, (_, i) => ({ x: 15 - i * 3, y: -21 + i })),
  };
}

function stepClothChain(chain, anchorX, anchorY, windVx, windVy, segLen, dt) {
  if (!chain || !chain.length) return;
  chain[0].x = anchorX;
  chain[0].y = anchorY;
  for (let i = 1; i < chain.length; i++) {
    const prev = chain[i - 1];
    const node = chain[i];
    // Natural soft gravity + trailing velocity drag (never shoots upward like a rigid stick!)
    node.x += windVx * dt * (0.48 + i * 0.08);
    node.y += (Math.max(4, windVy) + 38) * dt * (0.38 + i * 0.12);
    const dx = node.x - prev.x;
    const dy = Math.max(-0.5, node.y - prev.y);
    const dist = Math.hypot(dx, dy) || 0.001;
    node.x = prev.x + (dx / dist) * segLen;
    node.y = prev.y + (dy / dist) * segLen;
  }
}

function drawClothRibbon(ctx, chain, fillColor, trimColor, alpha = 1) {
  if (!chain || chain.length < 3) return;
  const traceCurve = (yShift = 0) => {
    ctx.beginPath();
    ctx.moveTo(chain[0].x, chain[0].y + yShift);
    for (let i = 1; i < chain.length - 1; i++) {
      const mx = (chain[i].x + chain[i + 1].x) * 0.5;
      const my = (chain[i].y + chain[i + 1].y) * 0.5 + yShift;
      ctx.quadraticCurveTo(chain[i].x, chain[i].y + yShift, mx, my);
    }
    const last = chain[chain.length - 1];
    ctx.lineTo(last.x, last.y + yShift);
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 4.2;
  traceCurve(0);
  ctx.stroke();

  ctx.strokeStyle = fillColor;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 0.9;
  traceCurve(-0.5);
  ctx.stroke();
  ctx.restore();
}

function drawOutlinedArm(ctx, startX, startY, elbowX, elbowY, endX, endY, sleeveColor, handColor = "#f7cfb6", width = 2) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(elbowX, elbowY, endX, endY);
  ctx.stroke();

  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = width;
  ctx.stroke();

  ctx.fillStyle = "#1b1224";
  ctx.fillRect(Math.round(endX) - 2, Math.round(endY) - 2, 4, 4);
  ctx.fillStyle = handColor;
  ctx.fillRect(Math.round(endX) - 1, Math.round(endY) - 1, 2, 2);
  ctx.restore();
}

function drawSingleActor(ctx, sheet, col, row, drawX, drawY, facing, tiltRad, sx = 1, sy = 1, size = 48, alpha = 1) {
  if (!sheet) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(Math.round(drawX), Math.round(drawY));
  if (facing < 0) ctx.scale(-1, 1);
  if (Math.abs(tiltRad) > 0.004) {
    ctx.rotate(facing < 0 ? -tiltRad : tiltRad);
  }
  if (Math.abs(sx - 1) > 0.005 || Math.abs(sy - 1) > 0.005) {
    ctx.scale(sx, sy);
  }
  ctx.drawImage(sheet, col * size, row * size, size, size, -24, -42, size, size);
  ctx.restore();
}

function quickQuickSlowOffset(clockSec, lagSec = 0) {
  const cycle = (((clockSec - lagSec) * 1.38) % 1 + 1) % 1;
  if (cycle < 0.22) {
    const local = cycle / 0.22;
    return { bounceY: -Math.sin(local * Math.PI) * 3.2, swayX: -2.5 * Math.sin(local * Math.PI), stepIdx: 1 };
  }
  if (cycle < 0.44) {
    const local = (cycle - 0.22) / 0.22;
    return { bounceY: -Math.sin(local * Math.PI) * 2.5, swayX: 2.8 * Math.sin(local * Math.PI), stepIdx: 2 };
  }
  if (cycle < 0.76) {
    const local = (cycle - 0.44) / 0.32;
    return { bounceY: -Math.sin(local * Math.PI) * 4.4, swayX: -1.8 * Math.sin(local * Math.PI), stepIdx: 3 };
  }
  return { bounceY: 0, swayX: 0.9 * Math.sin(((cycle - 0.76) / 0.24) * Math.PI), stepIdx: 0 };
}

export function drawChoreographedCouple({
  ctx,
  mode, // "rain" | "ice"
  moveName,
  moveProgress, // 0..1 inside active move
  time,
  anchorX,
  groundY,
  sideSign = 1,
  facingDir = 1,
  imgs,
  styledPoppyImg,
  isReflection = false,
  umbrellaTiltLag = 0,
  motionState = null,
}) {
  const poppySheet = styledPoppyImg || imgs?.poppy;
  const heroSheet = imgs?.companion;
  const heroActionSheet = imgs?.companionAction;

  // Step 1: 4-Stage Sakuga Timing with true lead (R.) -> follow (Poppy, +0.11s lag!) offset!
  const leadSak = sakugaPhaseCurve(moveProgress);
  const followSak = sakugaPhaseCurve(Math.max(0, Math.min(1, (moveProgress - 0.11) / 0.89)));
  const leadP = leadSak.progress;
  const followP = followSak.progress;
  const followClamped = Math.max(0, Math.min(1, followP));
  const leadU = Math.max(0, Math.min(1, moveProgress));
  const followU = Math.max(0, Math.min(1, (moveProgress - 0.11) / 0.89));

  const heroBeat = quickQuickSlowOffset(time, 0);
  const poppyBeat = quickQuickSlowOffset(time, 0.14);

  // Target transforms driven by sakuga timing curves
  let tHx = -15 * sideSign + heroBeat.swayX;
  let tPx = 15 * sideSign + poppyBeat.swayX;
  let tHy = heroBeat.bounceY;
  let tPy = poppyBeat.bounceY;
  let tHTilt = heroBeat.swayX * 0.025;
  let tPTilt = poppyBeat.swayX * 0.032;
  let heroFacing = sideSign >= 0 ? 1 : -1;
  let poppyFacing = -heroFacing;

  let heroUseAction = false;
  let heroCol = heroBeat.stepIdx === 1 ? 1 : heroBeat.stepIdx === 2 ? 2 : 0;
  let poppyRow = 1;
  let poppyCol = Math.floor(time * 5.2 + 0.8) % 6;
  let poppyInFront = true;
  let armStyle = "open_hold";
  let umbrellaShow = mode === "rain";
  let tUmbX = 0;
  let tUmbY = -48;
  let tUmbRot = umbrellaTiltLag;

  // Step 2: Keyframe Choreography Targets (anticipation pull-back -> explosive peak -> frame-stop hold -> follow-through!)
  if (moveName === "idle") {
    tHx = -15 * sideSign + Math.sin(time * 2.4) * 2.8;
    tPx = 15 * sideSign + Math.sin(time * 2.4 - 0.55) * 3.4;
    heroCol = Math.floor(time * 2.8) % 2 === 0 ? 0 : 1;
    poppyRow = 0;
    poppyCol = Math.sin(time * 2.4) > 0.35 ? 4 : 0;
    armStyle = "open_hold";
    tUmbX = tHx * 0.3;
    tUmbRot = Math.sin(time * 2.2) * 0.08 + umbrellaTiltLag;
  } else if (moveName === "cross_body" || moveName === "crossover") {
    const fromSide = -sideSign;
    tHx = fromSide * 13 + (sideSign * -13 - fromSide * 13) * smoothStep(leadU) + Math.sin(leadU * Math.PI) * -9 * sideSign;
    tPx = -fromSide * 17 + (sideSign * 17 + fromSide * 17) * smoothStep(followU) + (followSak.stage === "anticipation" ? -5 * sideSign : 0);
    tHy = -leadP * 4 + heroBeat.bounceY * 0.4;
    tPy = -followClamped * (moveName === "crossover" ? 10 : 6.5);
    tHTilt = -0.14 * leadP * sideSign;
    tPTilt = 0.22 * followP * sideSign;
    heroCol = leadSak.stage === "anticipation" ? 4 : leadU < 0.72 ? 2 : 3;
    poppyRow = 2;
    poppyCol = Math.floor(followU * 7) % 8;
    heroFacing = tPx >= tHx ? 1 : -1;
    poppyFacing = followU < 0.78 ? sideSign : -heroFacing;
    poppyInFront = true;
    armStyle = followU < 0.36 ? "cross_hold" : followU < 0.74 ? "overhead_arch" : "open_hold";
    tUmbX = tHx * 0.4;
    tUmbY = -48 - leadClampedSafe(leadP) * 5;
    tUmbRot = 0.19 * leadP * sideSign;
  } else if (moveName === "underarm") {
    const spinFrame = Math.floor(followU * 5);
    tHx = -15 * sideSign - leadP * 5 * sideSign;
    tPx = 16 * sideSign - followP * 9 * sideSign;
    tHy = -leadClampedSafe(leadP) * 2.5;
    tPy = -followClamped * 9.5;
    tHTilt = -0.09 * leadP * sideSign;
    tPTilt = Math.sin(followU * Math.PI * 2) * 0.18;
    heroCol = 3;
    poppyRow = 4;
    poppyCol = spinFrame === 0 ? 1 : spinFrame === 1 ? 2 : spinFrame === 2 ? 3 : spinFrame === 3 ? 4 : 7;
    poppyFacing = spinFrame <= 2 ? sideSign : -sideSign;
    poppyInFront = spinFrame >= 1 && spinFrame <= 3;
    armStyle = "overhead_arch";
    tUmbX = -6 * sideSign;
    tUmbY = -56 - followClamped * 4;
    tUmbRot = Math.sin(followU * Math.PI * 2) * 0.14;
  } else if (moveName === "cuddle") {
    tHx = -14 * sideSign + leadP * 3 * sideSign;
    tPx = 13 * sideSign - followP * 4 * sideSign;
    tHy = heroBeat.bounceY * 0.6;
    tPy = -Math.abs(Math.sin(followU * Math.PI * 2)) * 4;
    tHTilt = 0.11 * leadP * sideSign;
    tPTilt = -0.12 * followP * sideSign;
    heroUseAction = true;
    heroCol = 9;
    poppyRow = 5;
    poppyCol = followSak.isFrameStop || (followU > 0.35 && followU < 0.72) ? 1 : 0;
    armStyle = "waist_wrap";
    tUmbY = -50 + Math.sin(time * 4) * 2;
    tUmbRot = -0.11 * sideSign;
  } else if (moveName === "flick") {
    tHx = -14 * sideSign - leadP * 8 * sideSign;
    tPx = 14 * sideSign + followP * 13 * sideSign;
    tHy = -leadClampedSafe(leadP) * 4;
    tPy = -followClamped * 9;
    tHTilt = -0.16 * leadP * sideSign;
    tPTilt = 0.28 * followP * sideSign;
    heroCol = 2;
    poppyRow = 3;
    poppyCol = followSak.isFrameStop ? 1 : 4;
    heroFacing = sideSign;
    poppyFacing = followU > 0.55 ? -sideSign : sideSign;
    armStyle = "open_hold";
    tUmbX = tHx * 0.45;
    tUmbRot = -0.26 * leadP * sideSign;
  } else if (moveName === "promenade_arc") {
    tHx = -17 * sideSign + leadP * 8 * sideSign;
    tPx = 19 * sideSign - followP * 4 * sideSign;
    tHy = -leadClampedSafe(leadP) * 3.5;
    tPy = -followClamped * 7;
    tHTilt = -0.10 * leadP * sideSign;
    tPTilt = 0.18 * followP * sideSign;
    heroCol = 2;
    poppyRow = 2;
    poppyCol = Math.floor(followU * 7) % 8;
    heroFacing = sideSign;
    poppyFacing = sideSign;
    armStyle = "open_hold";
    tUmbX = -4 * sideSign;
    tUmbY = -50 - leadClampedSafe(leadP) * 4;
    tUmbRot = 0.17 * sideSign;
  } else if (moveName === "cathedral_lift") {
    tHx = -11 * sideSign;
    tPx = 11 * sideSign;
    tHy = leadSak.stage === "anticipation" ? 3 : 1;
    tPy = followSak.stage === "anticipation" ? 3 : -followClamped * 22;
    tHTilt = 0.10 * sideSign;
    tPTilt = -0.22 * followP * sideSign;
    heroCol = leadSak.stage === "anticipation" ? 4 : 3;
    poppyRow = 5;
    poppyCol = 7;
    heroFacing = sideSign;
    poppyFacing = -sideSign;
    armStyle = "whip_arc";
    tUmbX = -10 * sideSign;
    tUmbY = -58 - followClamped * 4;
    tUmbRot = -0.16 * sideSign;
  } else if (moveName === "ribbon_release" || moveName === "mirror") {
    tHx = -(14 + leadP * 16);
    tPx = 14 + followP * 16;
    tHy = -leadClampedSafe(leadP) * 3.5;
    tPy = -followClamped * 7.5;
    tHTilt = -0.14 * leadP;
    tPTilt = 0.18 * followP;
    heroUseAction = true;
    heroCol = leadSak.isFrameStop ? 2 : 6;
    poppyRow = 4;
    poppyCol = Math.floor(followU * 4) + 1;
    heroFacing = followU > 0.35 ? -1 : 1;
    poppyFacing = -heroFacing;
    armStyle = followClamped > 0.2 ? "free_solo" : "open_hold";
    tUmbX = tHx * 0.65;
    tUmbY = -52;
    tUmbRot = -0.19 * leadP;
  } else if (moveName === "whip") {
    tHx = -18 * facingDir - leadP * 6 * facingDir;
    tPx = (14 + followP * 24) * facingDir;
    tHy = leadSak.stage === "anticipation" ? 3 : 1;
    tPy = followSak.stage === "anticipation" ? 2 : -followClamped * 24;
    tHTilt = -0.19 * leadP * facingDir;
    tPTilt = 0.34 * followP * facingDir;
    heroUseAction = true;
    heroCol = followU < 0.32 ? 3 : 7;
    poppyRow = 3;
    poppyCol = followU < 0.5 ? 1 : 3;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = followClamped > 0.28 ? "free_solo" : "whip_arc";
  } else if (moveName === "arabesque") {
    tHx = -18 * facingDir;
    tPx = (16 + followP * 7) * facingDir;
    tHy = 2;
    tPy = -5 * followClamped;
    tHTilt = 0.10 * facingDir;
    tPTilt = 0.30 * followP * facingDir;
    heroUseAction = true;
    heroCol = 12;
    poppyRow = 4;
    poppyCol = 1;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = "open_hold";
  } else if (moveName === "death_spiral") {
    tHx = -18 * facingDir;
    tPx = (18 + followP * 9) * facingDir;
    tHy = 1;
    tPy = 3 - followClamped * 1;
    tHTilt = -0.22 * facingDir;
    tPTilt = -0.58 * followClamped * facingDir;
    heroUseAction = true;
    heroCol = 12;
    poppyRow = 4;
    poppyCol = 1;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = "whip_arc";
  } else if (moveName === "starlight_cradle") {
    tHx = -10 * facingDir;
    tPx = 10 * facingDir;
    tPy = -followClamped * 22;
    tHTilt = Math.sin(followU * Math.PI * 2) * 0.10;
    tPTilt = 0.26 * followP * facingDir;
    heroCol = 3;
    poppyRow = 4;
    poppyCol = Math.floor(followU * 4) + 1;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = "overhead_arch";
  } else if (moveName === "dip" || moveName === "fig8") {
    const dir = mode === "ice" ? facingDir : sideSign;
    tHx = -11 * dir;
    tPx = (12 + followClamped * 7) * dir;
    tHy = followClamped * 2.5;
    tPy = followClamped * 3.5;
    tHTilt = 0.18 * followClamped * dir;
    tPTilt = -0.50 * followClamped * dir;
    heroUseAction = true;
    heroCol = 7;
    poppyRow = 5;
    poppyCol = followClamped > 0.35 ? 1 : 7;
    heroFacing = dir;
    poppyFacing = -dir;
    armStyle = "dip_catch";
    tUmbX = -4 * dir;
    tUmbY = -48 + followClamped * 2;
    tUmbRot = -0.24 * followClamped * dir;
  }

  // Step 3: Smooth persistent spring continuity & secondary cloth update (NO teleports between moves!)
  let curHx = tHx, curHy = tHy, curPx = tPx, curPy = tPy;
  let curHTilt = tHTilt, curPTilt = tPTilt;
  let curUmbX = tUmbX, curUmbY = tUmbY, curUmbRot = tUmbRot;
  let dt = 0.016;
  let heroVx = 0, poppyVx = 0, poppyVy = 0;

  if (motionState && !isReflection) {
    dt = Math.max(0.008, Math.min(0.05, motionState.lastTime > 0 ? time - motionState.lastTime : 0.016));
    motionState.lastTime = time;
    if (!motionState.initialized) {
      motionState.initialized = true;
      motionState.hx = tHx; motionState.hy = tHy;
      motionState.px = tPx; motionState.py = tPy;
      motionState.hTilt = tHTilt; motionState.pTilt = tPTilt;
      motionState.umbX = tUmbX; motionState.umbY = tUmbY; motionState.umbRot = tUmbRot;
    }
    const prevHx = motionState.hx, prevPx = motionState.px, prevPy = motionState.py;
    // Slight snappiness during action, locked poise during frame-stop!
    const followRate = leadSak.isFrameStop ? 22 : 13.5;
    motionState.hx = expFollow(motionState.hx, tHx, followRate, dt);
    motionState.hy = expFollow(motionState.hy, tHy, followRate, dt);
    motionState.px = expFollow(motionState.px, tPx, followRate * 0.92, dt);
    motionState.py = expFollow(motionState.py, tPy, followRate * 0.92, dt);
    motionState.hTilt = expFollow(motionState.hTilt, tHTilt, 14, dt);
    motionState.pTilt = expFollow(motionState.pTilt, tPTilt, 12, dt);
    motionState.hSx = expFollow(motionState.hSx, leadSak.squashX, 18, dt);
    motionState.hSy = expFollow(motionState.hSy, leadSak.squashY, 18, dt);
    motionState.pSx = expFollow(motionState.pSx, followSak.squashX, 18, dt);
    motionState.pSy = expFollow(motionState.pSy, followSak.squashY, 18, dt);
    motionState.umbX = expFollow(motionState.umbX, tUmbX, 9.5, dt);
    motionState.umbY = expFollow(motionState.umbY, tUmbY, 9.5, dt);
    motionState.umbRot = expFollow(motionState.umbRot, tUmbRot, 8.0, dt);

    heroVx = (motionState.hx - prevHx) / dt;
    poppyVx = (motionState.px - prevPx) / dt;
    poppyVy = (motionState.py - prevPy) / dt;

    curHx = motionState.hx; curHy = motionState.hy;
    curPx = motionState.px; curPy = motionState.py;
    curHTilt = motionState.hTilt; curPTilt = motionState.pTilt;
    curUmbX = motionState.umbX; curUmbY = motionState.umbY; curUmbRot = motionState.umbRot;

    // Emit echoing sakuga afterimage ghosts during explosive snap / smear & hold!
    motionState.ghostCd = Math.max(0, motionState.ghostCd - dt);
    if ((followSak.smearStrength > 0.25 || Math.hypot(poppyVx, poppyVy) > 36) && motionState.ghostCd <= 0) {
      motionState.ghostCd = 0.045;
      motionState.poppyGhosts.push({
        x: anchorX + curPx,
        y: groundY + curPy,
        row: poppyRow,
        col: poppyCol,
        facing: poppyFacing,
        tilt: curPTilt,
        sx: motionState.pSx,
        sy: motionState.pSy,
        life: 0,
        maxLife: 0.22,
      });
      if (motionState.poppyGhosts.length > 3) motionState.poppyGhosts.shift();
      motionState.heroGhosts.push({
        x: anchorX + curHx,
        y: groundY + curHy,
        useAction: heroUseAction,
        col: heroCol,
        facing: heroFacing,
        tilt: curHTilt,
        sx: motionState.hSx,
        sy: motionState.hSy,
        life: 0,
        maxLife: 0.18,
      });
      if (motionState.heroGhosts.length > 2) motionState.heroGhosts.shift();
    }
    for (let i = motionState.poppyGhosts.length - 1; i >= 0; i--) {
      motionState.poppyGhosts[i].life += dt;
      if (motionState.poppyGhosts[i].life >= motionState.poppyGhosts[i].maxLife) motionState.poppyGhosts.splice(i, 1);
    }
    for (let i = motionState.heroGhosts.length - 1; i >= 0; i--) {
      motionState.heroGhosts[i].life += dt;
      if (motionState.heroGhosts[i].life >= motionState.heroGhosts[i].maxLife) motionState.heroGhosts.splice(i, 1);
    }

    // Step overlapping 5-node cloth scarves trailing behind R. and Poppy!
    stepClothChain(motionState.heroScarf, anchorX + curHx - heroFacing * 4, groundY + curHy - 21, -heroVx * 0.45 - heroFacing * 36, -6 - Math.sin(time * 6) * 8, 3.6, dt);
    stepClothChain(motionState.poppyScarf, anchorX + curPx - poppyFacing * 4, groundY + curPy - 21, -poppyVx * 0.55 - poppyFacing * 42, -8 - poppyVy * 0.35 + Math.cos(time * 7) * 9, 4.0, dt);
  }

  const hx = anchorX + curHx;
  const hy = mode === "ice" && isReflection ? groundY + (groundY - (groundY + curHy)) + 2 : groundY + curHy;
  const px = anchorX + curPx;
  const py = mode === "ice" && isReflection ? groundY + (groundY - (groundY + curPy)) + 2 : groundY + curPy;
  const hSx = motionState && !isReflection ? motionState.hSx : leadSak.squashX;
  const hSy = motionState && !isReflection ? motionState.hSy : leadSak.squashY;
  const pSx = motionState && !isReflection ? motionState.pSx : followSak.squashX;
  const pSy = motionState && !isReflection ? motionState.pSy : followSak.squashY;

  ctx.save();
  if (isReflection) ctx.globalAlpha = 0.32;

  // Step 4: Paint echoing motion afterimage ghosts behind live actors!
  if (motionState && !isReflection) {
    for (const hg of motionState.heroGhosts) {
      const a = 0.24 * (1 - hg.life / hg.maxLife);
      drawSingleActor(ctx, hg.useAction && heroActionSheet ? heroActionSheet : heroSheet, hg.col, 0, hg.x, hg.y, hg.facing, hg.tilt, hg.sx, hg.sy, 48, a);
    }
    for (const pg of motionState.poppyGhosts) {
      const a = 0.30 * (1 - pg.life / pg.maxLife);
      drawSingleActor(ctx, poppySheet, pg.col, pg.row, pg.x, pg.y, pg.facing, pg.tilt, pg.sx, pg.sy, 48, a);
    }
  }

  // Step 5: Subtle graphic anime frame-stop accent lines during apex hold!
  if (!isReflection && (followSak.isFrameStop || leadSak.isFrameStop) && moveName !== "idle") {
    ctx.save();
    ctx.strokeStyle = mode === "ice" ? "rgba(255, 248, 238, 0.55)" : "rgba(250, 214, 114, 0.62)";
    ctx.lineWidth = 1;
    const fx = (hx + px) * 0.5;
    const fy = (hy + py) * 0.5 - 20;
    for (let ray = 0; ray < 8; ray++) {
      const ang = (ray / 8) * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(ang) * 26, fy + Math.sin(ang) * 24);
      ctx.lineTo(fx + Math.cos(ang) * 36, fy + Math.sin(ang) * 32);
      ctx.stroke();
    }
    ctx.restore();
  }

  const drawHero = () => {
    if (motionState && !isReflection) {
      drawClothRibbon(ctx, motionState.heroScarf, "#e59638", "#fad672", 0.92);
    }
    const sheetToUse = heroUseAction && heroActionSheet ? heroActionSheet : heroSheet;
    drawSingleActor(ctx, sheetToUse, heroCol, 0, hx, hy, heroFacing, curHTilt, hSx, hSy, 48);
  };

  const drawPoppy = () => {
    if (motionState && !isReflection) {
      drawClothRibbon(ctx, motionState.poppyScarf, "#d83e3b", "#f8bcc8", 0.96);
    }
    drawSingleActor(ctx, poppySheet, poppyCol, poppyRow, px, py, poppyFacing, curPTilt, pSx, pSy, 48);
  };

  const drawConnectingArms = () => {
    if (isReflection) return;
    const heroIsKneeling = heroUseAction && (heroCol === 12 || heroCol === 13 || heroCol === 3);
    const hShX = hx + heroFacing * 5;
    const hShY = hy - (heroIsKneeling ? 13 : 21);
    const pShX = px + poppyFacing * 3;
    const pShY = py - 21;
    const midX = (hShX + pShX) * 0.5;
    if (armStyle === "free_solo") {
      ctx.save();
      ctx.strokeStyle = mode === "ice" ? "rgba(140, 224, 210, 0.65)" : "rgba(250, 214, 114, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hShX, hShY);
      ctx.quadraticCurveTo(midX, Math.min(hShY, pShY) - 9 + Math.sin(time * 8) * 3, pShX, pShY);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (armStyle === "overhead_arch") {
      const archY = Math.min(hShY, pShY) - 17;
      drawOutlinedArm(ctx, hShX, hShY, (hShX + midX) * 0.5 - 2, archY, midX, archY, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY, (pShX + midX) * 0.5 + 2, archY + 2, midX, archY, "#fff4e2");
    } else if (armStyle === "waist_wrap") {
      drawOutlinedArm(ctx, hShX - heroFacing * 2, hShY + 2, midX, hy - 14, px, py - 15, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY - 1, midX, hShY - 4, hShX, hShY - 1, "#fff4e2");
    } else if (armStyle === "cross_hold") {
      drawOutlinedArm(ctx, hShX, hShY + 2, midX, hy - 18, pShX, pShY + 3, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY - 1, midX, py - 22, hShX, hShY + 1, "#fff4e2");
    } else if (armStyle === "dip_catch") {
      drawOutlinedArm(ctx, hShX, hShY + 2, midX, py - 13, px - poppyFacing * 4, py - 13, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY, pShX + poppyFacing * 10, pShY - 10, pShX + poppyFacing * 14, pShY - 15, "#fff4e2");
    } else if (armStyle === "whip_arc") {
      drawOutlinedArm(ctx, hShX, hShY, midX, Math.min(hShY, pShY) - 6, pShX, pShY, "#2f6b69");
    } else {
      const dropY = Math.max(hShY, pShY) + 4 + Math.sin(time * 5.2) * 1.5;
      drawOutlinedArm(ctx, hShX, hShY, (hShX + midX) * 0.5, dropY, midX, dropY - 2, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY, (pShX + midX) * 0.5, dropY, midX, dropY - 2, "#fff4e2");
    }
  };

  if (poppyInFront) {
    drawHero();
    drawConnectingArms();
    drawPoppy();
  } else {
    drawPoppy();
    drawConnectingArms();
    drawHero();
  }

  if (umbrellaShow && !isReflection && imgs?.umbrellaSheet) {
    ctx.save();
    ctx.translate(Math.round(anchorX + curUmbX), Math.round(groundY + curUmbY + 24));
    ctx.rotate(curUmbRot);
    ctx.drawImage(imgs.umbrellaSheet, 5 * 48, 0, 48, 40, -24, -36, 48, 40);
    ctx.restore();
  }

  ctx.restore();
}

function leadClampedSafe(value) {
  return Math.max(0, Math.min(1, value));
}
