// Shared Swept Physics, Frame-Rate-Independent Smoothing & Invariant Guard Module.
// Pure zero-DOM Layer-0 helper reused by engine.js and all 6 chapter mini-games so movement,
// thin-platform collisions, drop-throughs, and coordinate safety share one unglitchable contract.

export function expDamp(current, target, ratePerSec, dt) {
  // Step 1: Exact exponential smoothing independent of display Hz (60/120/144Hz or frame dips).
  if (!Number.isFinite(current) || !Number.isFinite(target)) {
    return Number.isFinite(target) ? target : 0;
  }
  const safeDt = Math.max(0, Math.min(0.1, Number(dt) || 0));
  const safeRate = Math.max(0, Number(ratePerSec) || 0);
  const alpha = 1 - Math.exp(-safeRate * safeDt);
  return current + (target - current) * alpha;
}

export function sweepCrossedY(prevY, nextY, surfaceY, toleranceAbove = 4, toleranceBelow = 4) {
  // Step 1: Detect exact swept vertical crossing so fast falls never tunnel through thin surfaces.
  if (!Number.isFinite(prevY) || !Number.isFinite(nextY) || !Number.isFinite(surfaceY)) return false;
  return prevY <= surfaceY + toleranceAbove && nextY >= surfaceY - toleranceBelow;
}

export function sweepOneWayLanding(prevY, nextY, surfaceY, vy, dropThroughIgnoreY = null, toleranceAbove = 9, toleranceBelow = 2) {
  // Step 1: Respect smart drop-through strictly for the specific ledge Poppy stepped off.
  if (vy < 0) return false;
  if (dropThroughIgnoreY !== null && Number.isFinite(dropThroughIgnoreY)) {
    if (Math.abs(surfaceY - dropThroughIgnoreY) <= 6) return false;
  }
  return sweepCrossedY(prevY, nextY, surfaceY, toleranceAbove, toleranceBelow);
}

export function computeWallSlideSafeMove(prevX, nextX, prevY, halfW, probeGroundFn, maxStepUp = 10) {
  // Step 1: Sub-step horizontal motion so fast dashes cannot skip thin cliff walls or snag corners.
  const deltaX = nextX - prevX;
  const dist = Math.abs(deltaX);
  if (dist < 0.001 || typeof probeGroundFn !== "function") {
    return { x: nextX, blocked: false, stepUpY: null };
  }
  const moveDir = deltaX >= 0 ? 1 : -1;
  const steps = Math.max(1, Math.min(8, Math.ceil(dist / 3)));
  let safeX = prevX;
  let stepUpY = null;

  for (let stepIdx = 1; stepIdx <= steps; stepIdx++) {
    const candX = prevX + (deltaX * stepIdx) / steps;
    const probeGy = probeGroundFn(candX + moveDir * halfW);
    if (probeGy !== null && prevY > probeGy + maxStepUp) {
      return { x: safeX, blocked: true, stepUpY };
    }
    if (probeGy !== null && prevY > probeGy && prevY - probeGy <= maxStepUp) {
      stepUpY = probeGy;
    }
    safeX = candX;
  }
  return { x: safeX, blocked: false, stepUpY };
}

export function computeCornerNudgeX(playerX, playerY, ledgeX, ledgeW, ledgeY, maxNudge = 5) {
  // Step 1: Only nudge toes softly INWARD onto a platform lip when jumping past it; never push onto thin air.
  if (!Number.isFinite(playerX) || !Number.isFinite(ledgeX) || !Number.isFinite(ledgeW)) return 0;
  const verticalGap = Math.abs(playerY - ledgeY);
  if (verticalGap > 8) return 0;
  const leftDist = ledgeX - playerX;
  if (leftDist > 0 && leftDist <= maxNudge) return leftDist + 1;
  const rightDist = playerX - (ledgeX + ledgeW);
  if (rightDist > 0 && rightDist <= maxNudge) return -(rightDist + 1);
  return 0;
}

export function resolveSupportSurface(worldX, refY, groundYAtFn, waterZoneAtFn, pierRange = null, extraPlatforms = null) {
  // Step 1: Unified single-source-of-truth support surface for grounded cutscenes, bridges, and AI actors.
  // Never reports dry ground over open water or empty sky; water returns its true swimming surfaceY.
  if (!Number.isFinite(worldX)) return { y: null, kind: "void", surfaceY: null, water: null };
  const dryY = typeof groundYAtFn === "function" ? groundYAtFn(worldX) : null;
  if (dryY !== null && Number.isFinite(dryY)) {
    return { y: dryY, kind: "ground", surfaceY: dryY, water: null };
  }
  if (pierRange && worldX >= pierRange.x0 && worldX <= pierRange.x1) {
    const pierY = Number.isFinite(pierRange.y) ? pierRange.y : 192;
    return { y: pierY, kind: "pier", surfaceY: pierY, water: null };
  }
  if (Array.isArray(extraPlatforms)) {
    let bestPlatY = null;
    for (const plat of extraPlatforms) {
      if (!plat || plat.state === "gone") continue;
      if (worldX >= plat.x + 1 && worldX <= plat.x + (plat.w || 48) - 1) {
        if (!Number.isFinite(refY) || (plat.y >= refY - 14 && plat.y <= refY + 26)) {
          bestPlatY = bestPlatY === null ? plat.y : Math.min(bestPlatY, plat.y);
        }
      }
    }
    if (bestPlatY !== null) {
      return { y: bestPlatY, kind: "platform", surfaceY: bestPlatY, water: null };
    }
  }
  const waterZone = typeof waterZoneAtFn === "function" ? waterZoneAtFn(worldX) : null;
  if (waterZone && Number.isFinite(waterZone.surfaceY)) {
    return { y: waterZone.surfaceY + 4, kind: "water", surfaceY: waterZone.surfaceY, water: waterZone };
  }
  return { y: null, kind: "void", surfaceY: null, water: null };
}

export function enforceActorInvariants(actor, bounds, groundYAtFn, safeFallback, guardStats = null) {
  // Step 1: Guarantee finite coordinates and sane velocities at the end of every physics tick.
  if (!actor) return;
  const minX = Number.isFinite(bounds?.minX) ? bounds.minX : 20;
  const maxX = Number.isFinite(bounds?.maxX) ? bounds.maxX : 16752;
  const minY = Number.isFinite(bounds?.minY) ? bounds.minY : -120;
  const maxY = Number.isFinite(bounds?.maxY) ? bounds.maxY : 340;
  const maxAbsVx = Number.isFinite(bounds?.maxAbsVx) ? bounds.maxAbsVx : 460;
  const maxAbsVy = Number.isFinite(bounds?.maxAbsVy) ? bounds.maxAbsVy : 560;

  if (!Number.isFinite(actor.x) || !Number.isFinite(actor.y) || !Number.isFinite(actor.vx) || !Number.isFinite(actor.vy)) {
    actor.x = Number.isFinite(safeFallback?.x) ? safeFallback.x : minX + 16;
    actor.y = Number.isFinite(safeFallback?.y) ? safeFallback.y : 208;
    actor.vx = 0;
    actor.vy = 0;
    actor.onGround = true;
    if (guardStats) guardStats.nanFixes = (guardStats.nanFixes || 0) + 1;
    return;
  }

  let fixedBound = false;
  if (actor.x < minX) {
    actor.x = minX;
    if (actor.vx < 0) actor.vx = 0;
    fixedBound = true;
  } else if (actor.x > maxX) {
    actor.x = maxX;
    if (actor.vx > 0) actor.vx = 0;
    fixedBound = true;
  }

  if (actor.y < minY) {
    actor.y = minY;
    if (actor.vy < 0) actor.vy = 0;
    fixedBound = true;
  } else if (actor.y > maxY) {
    actor.y = Number.isFinite(safeFallback?.y) ? safeFallback.y : 208;
    actor.vy = 0;
    fixedBound = true;
    if (guardStats) guardStats.unstuckFixes = (guardStats.unstuckFixes || 0) + 1;
  }

  if (actor.vx > maxAbsVx) {
    actor.vx = maxAbsVx;
    fixedBound = true;
  } else if (actor.vx < -maxAbsVx) {
    actor.vx = -maxAbsVx;
    fixedBound = true;
  }

  if (actor.vy > maxAbsVy) {
    actor.vy = maxAbsVy;
    fixedBound = true;
  } else if (actor.vy < -maxAbsVy) {
    actor.vy = -maxAbsVy;
    fixedBound = true;
  }

  // Step 2: Recover immediately if actor somehow ends buried far beneath solid dry ground.
  if (!actor.inWater && typeof groundYAtFn === "function") {
    const floorY = groundYAtFn(actor.x);
    if (floorY !== null && actor.y > floorY + 48) {
      actor.y = floorY;
      actor.vy = 0;
      actor.onGround = true;
      if (guardStats) guardStats.unstuckFixes = (guardStats.unstuckFixes || 0) + 1;
    }
  }

  if (fixedBound && guardStats) {
    guardStats.boundFixes = (guardStats.boundFixes || 0) + 1;
  }
}

export function clampChapterActor(state, posKeyX, posKeyY, velKeyX, velKeyY, bounds, fallbackX, fallbackY) {
  // Step 1: Shared NaN/Infinity and bounds clamp for all 6 self-contained chapter mini-games.
  if (!state) return;
  const maxAbsVx = Number.isFinite(bounds?.maxAbsVx) ? bounds.maxAbsVx : 420;
  const maxAbsVy = Number.isFinite(bounds?.maxAbsVy) ? bounds.maxAbsVy : 540;

  if (posKeyX && !Number.isFinite(state[posKeyX])) state[posKeyX] = fallbackX;
  if (posKeyY && !Number.isFinite(state[posKeyY])) state[posKeyY] = fallbackY;
  if (velKeyX && !Number.isFinite(state[velKeyX])) state[velKeyX] = 0;
  if (velKeyY && !Number.isFinite(state[velKeyY])) state[velKeyY] = 0;

  if (posKeyX && Number.isFinite(bounds?.minX) && Number.isFinite(bounds?.maxX)) {
    if (state[posKeyX] < bounds.minX) {
      state[posKeyX] = bounds.minX;
      if (velKeyX && state[velKeyX] < 0) state[velKeyX] = 0;
    } else if (state[posKeyX] > bounds.maxX) {
      state[posKeyX] = bounds.maxX;
      if (velKeyX && state[velKeyX] > 0) state[velKeyX] = 0;
    }
  }

  if (posKeyY && Number.isFinite(bounds?.minY) && Number.isFinite(bounds?.maxY)) {
    if (state[posKeyY] < bounds.minY) {
      state[posKeyY] = bounds.minY;
      if (velKeyY && state[velKeyY] < 0) state[velKeyY] = 0;
    } else if (state[posKeyY] > bounds.maxY) {
      state[posKeyY] = bounds.maxY;
      if (velKeyY && state[velKeyY] > 0) state[velKeyY] = 0;
    }
  }

  if (velKeyX) state[velKeyX] = Math.max(-maxAbsVx, Math.min(maxAbsVx, state[velKeyX]));
  if (velKeyY) state[velKeyY] = Math.max(-maxAbsVy, Math.min(maxAbsVy, state[velKeyY]));
}
