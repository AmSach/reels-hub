// Bespoke 2D Key-Pose Partner Choreography Engine for Rain Dance & Ice Skating!
// Replaces glued-on noodle arms, rigid scarves, and rotated walking cutouts with
// dedicated canonical 96x84 pixel-art key-pose sprite sheets (5 phases x 6 moves each):
//   col 0: Anticipation crouch / wind-up
//   col 1: Explosive snap / smear frame (with crisp baked motion trail + pose afterimage!)
//   col 2: Heroic apex Frame-Stop hold (rock-solid pose freeze + delicate 4-point glints!)
//   col 3: Follow-through cushion / settle
//   col 4: Recovery / passing step flowing seamlessly into the next move!
//
// Custom Poppy wardrobe dyes apply automatically via couple_{rain_dance,ice_skate}_poppy_mask.png.

export const DANCE_CELL_W = 96;
export const DANCE_CELL_H = 84;
export const DANCE_GROUND_OFFSET_Y = 74;

const RAIN_ROW_MAP = {
  idle: 0,
  closed_step: 0,
  cross_body: 1,
  promenade_arc: 1,
  flick: 1,
  underarm: 2,
  ribbon_release: 2,
  cuddle: 3,
  cathedral_lift: 4,
  dip: 5,
};

const ICE_ROW_MAP = {
  idle: 0,
  crossover: 0,
  underarm: 1,
  mirror: 1,
  arabesque: 2,
  death_spiral: 3,
  whip: 4,
  starlight_cradle: 4,
  fig8: 5,
};

function expFollow(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * Math.max(0.001, dt)));
}

function selectKeyPoseColumn(moveName, moveProgress, time) {
  // Step 1: Organic non-metronome idle cadence (quick push -> long glide hold -> soft settle -> breath).
  if (moveName === "idle" || moveName === "closed_step") {
    const cyclePhase = (((time * 0.92 + Math.sin(time * 0.45) * 0.12) % 1) + 1) % 1;
    if (cyclePhase < 0.14) return { col: 0, isFrameStop: false, isSmear: false };
    if (cyclePhase < 0.25) return { col: 1, isFrameStop: false, isSmear: false };
    if (cyclePhase < 0.54) return { col: 2, isFrameStop: false, isSmear: false };
    if (cyclePhase < 0.74) return { col: 3, isFrameStop: false, isSmear: false };
    return { col: 4, isFrameStop: false, isSmear: false };
  }
  // Step 2: True pose-to-pose sakuga timing inside active moves:
  // short anticipation -> snappy smear -> bold held apex frame-stop -> cushion -> recover.
  const clampedProgress = Math.max(0, Math.min(1, moveProgress));
  if (clampedProgress < 0.18) {
    return { col: 0, isFrameStop: false, isSmear: false };
  }
  if (clampedProgress < 0.34) {
    return { col: 1, isFrameStop: false, isSmear: true };
  }
  if (clampedProgress < 0.64) {
    return { col: 2, isFrameStop: true, isSmear: false };
  }
  if (clampedProgress < 0.84) {
    return { col: 3, isFrameStop: false, isSmear: false };
  }
  return { col: 4, isFrameStop: false, isSmear: false };
}

function drawFourPointGlint(ctx, cx, cy, armLen, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(cx) - armLen, Math.round(cy), armLen * 2 + 1, 1);
  ctx.fillRect(Math.round(cx), Math.round(cy) - armLen, 1, armLen * 2 + 1);
  ctx.restore();
}

export function createPartnerMotionState() {
  // Step 1: Maintain lightweight glide momentum and 1-2 fading pose-locked smear ghosts.
  return {
    initialized: false,
    offsetX: 0,
    offsetY: 0,
    lastTime: 0,
    ghostCd: 0,
    ghosts: [], // [{x, y, row, col, flip, life, maxLife}]
  };
}

export function isChoreoFrameStop(moveName, moveProgress) {
  if (!moveName || moveName === "idle" || moveName === "closed_step") return false;
  return moveProgress >= 0.34 && moveProgress < 0.64;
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
  isReflection = false,
  motionState = null,
}) {
  // Step 1: Pick dedicated bespoke pixel-art sprite sheet matching the active dance.
  const sheet = mode === "ice" ? imgs?.coupleIceSkate : imgs?.coupleRainDance;
  if (!sheet) return;

  const rowMap = mode === "ice" ? ICE_ROW_MAP : RAIN_ROW_MAP;
  const row = Object.prototype.hasOwnProperty.call(rowMap, moveName) ? rowMap[moveName] : 0;
  const { col, isFrameStop, isSmear } = selectKeyPoseColumn(moveName, moveProgress, time);
  const flipSign = mode === "ice"
    ? (facingDir < 0 ? -1 : 1)
    : (sideSign < 0 ? -1 : 1);

  // Step 2: Subtle organic weight & breathing drift so no two strides sit at the exact same pixel.
  let targetOffsetX = Math.sin(time * 1.15) * 3.5;
  if (moveName === "cross_body" || moveName === "promenade_arc") {
    targetOffsetX = (col === 1 ? 3 : col === 2 ? 6 : col === 3 ? 4 : 0) * flipSign;
  } else if (moveName === "whip") {
    targetOffsetX = (col === 1 ? 4 : col === 2 ? 7 : col === 3 ? 5 : 0) * flipSign;
  } else if (moveName === "death_spiral" || moveName === "dip" || moveName === "fig8") {
    targetOffsetX = (col === 2 || col === 3 ? 2 : 0) * flipSign;
  }

  let drawX = Math.round(anchorX + targetOffsetX);
  let drawY = Math.round(groundY);

  if (motionState && !isReflection) {
    const dt = Math.max(0.008, Math.min(0.05, motionState.lastTime > 0 ? time - motionState.lastTime : 0.016));
    motionState.lastTime = time;
    if (!motionState.initialized) {
      motionState.initialized = true;
      motionState.offsetX = targetOffsetX;
    }
    motionState.offsetX = expFollow(motionState.offsetX, targetOffsetX, isFrameStop ? 18 : 11, dt);
    drawX = Math.round(anchorX + motionState.offsetX);

    // Emit crisp low-alpha pose-locked afterimage strictly during explosive col 1 snap frames!
    motionState.ghostCd = Math.max(0, motionState.ghostCd - dt);
    if (isSmear && motionState.ghostCd <= 0) {
      motionState.ghostCd = 0.075;
      motionState.ghosts.push({
        x: drawX - flipSign * 4,
        y: drawY,
        row,
        col: Math.max(0, col - 1),
        flip: flipSign,
        life: 0,
        maxLife: 0.16,
      });
      if (motionState.ghosts.length > 2) motionState.ghosts.shift();
    }
    for (let idx = motionState.ghosts.length - 1; idx >= 0; idx--) {
      motionState.ghosts[idx].life += dt;
      if (motionState.ghosts[idx].life >= motionState.ghosts[idx].maxLife) {
        motionState.ghosts.splice(idx, 1);
      }
    }
  }

  const sx = col * DANCE_CELL_W;
  const sy = row * DANCE_CELL_H;

  // Step 3: Draw subtle ice mirror reflection using the exact same posed frame!
  if (isReflection) {
    ctx.save();
    ctx.translate(drawX, Math.round(groundY + 2));
    ctx.scale(flipSign, -0.72);
    ctx.globalAlpha = 0.28;
    ctx.drawImage(sheet, sx, sy, DANCE_CELL_W, DANCE_CELL_H, -48, -DANCE_GROUND_OFFSET_Y, DANCE_CELL_W, DANCE_CELL_H);
    ctx.restore();
    return;
  }

  // Step 4: Paint brief snap afterimage ghosts strictly behind the sharp key pose.
  if (motionState && motionState.ghosts.length > 0) {
    for (const ghost of motionState.ghosts) {
      const fade = 1 - ghost.life / ghost.maxLife;
      ctx.save();
      ctx.globalAlpha = 0.22 * fade;
      ctx.translate(ghost.x, ghost.y);
      ctx.scale(ghost.flip, 1);
      ctx.drawImage(
        sheet,
        ghost.col * DANCE_CELL_W,
        ghost.row * DANCE_CELL_H,
        DANCE_CELL_W,
        DANCE_CELL_H,
        -48,
        -DANCE_GROUND_OFFSET_Y,
        DANCE_CELL_W,
        DANCE_CELL_H
      );
      ctx.restore();
    }
  }

  // Step 5: Subtle contact shadow beneath their boots/skates to ground real physical weight.
  ctx.save();
  ctx.fillStyle = mode === "ice" ? "rgba(18, 34, 62, 0.34)" : "rgba(27, 18, 36, 0.32)";
  const shadowWidth = row === 4 ? 26 : (row === 5 || row === 3 ? 28 : 22);
  ctx.beginPath();
  ctx.ellipse(drawX, drawY + 1, shadowWidth, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Step 6: Draw the crisp 1:1 pixel-art key pose (zero blurry rotation or rubber scaling!).
  ctx.save();
  ctx.translate(drawX, drawY);
  ctx.scale(flipSign, 1);
  ctx.drawImage(
    sheet,
    sx,
    sy,
    DANCE_CELL_W,
    DANCE_CELL_H,
    -48,
    -DANCE_GROUND_OFFSET_Y,
    DANCE_CELL_W,
    DANCE_CELL_H
  );
  ctx.restore();

  // Step 7: On apex frame-stop hold, add 2 delicate twinkling 4-point star glints clear of faces!
  if (isFrameStop) {
    const twinkle = 0.55 + 0.38 * Math.sin(time * 14);
    const glintColor = mode === "ice" ? "#c9ebf2" : "#fad672";
    drawFourPointGlint(ctx, drawX + flipSign * 28, drawY - 56, 3, glintColor, twinkle);
    drawFourPointGlint(ctx, drawX - flipSign * 28, drawY - 26, 2, "#fff4e2", twinkle * 0.85);
  }
}
