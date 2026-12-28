// Two-Body Asynchronous Partner Choreography Engine (Rain Dance Salsa + Frozen Lake Figure Skating).
// Never locks R. and Poppy into one stiff baked PNG frame:
//   - Lead (R.) moves first; Follow (Poppy) trails naturally with 0.12-0.16s human phase lag.
//   - Dynamic side-swapping cross-body passes swap front/back z-order cleanly.
//   - Expressive 1px-outlined articulated arms/hands go overhead (underarm turns),
//     around waists (cuddle wraps), cross chest-to-chest, release briefly (free spins), and catch dips.
//   - Preserves 100% canonical Poppy & R. sprites, custom wardrobe dyes, and #1b1224 outlines.

function smoothStep(value) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * (3 - 2 * clamped);
}

function drawOutlinedArm(ctx, startX, startY, elbowX, elbowY, endX, endY, sleeveColor, handColor = "#f7cfb6", width = 2) {
  // Step 1: Draw 1px #1b1224 outer ink stroke around curved two-segment limb.
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(elbowX, elbowY, endX, endY);
  ctx.stroke();

  // Step 2: Paint inner sleeve tone + warm peach wrist/hand highlight.
  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(elbowX, elbowY, endX, endY);
  ctx.stroke();

  ctx.fillStyle = "#1b1224";
  ctx.fillRect(Math.round(endX) - 2, Math.round(endY) - 2, 4, 4);
  ctx.fillStyle = handColor;
  ctx.fillRect(Math.round(endX) - 1, Math.round(endY) - 1, 2, 2);
  ctx.restore();
}

function drawSingleActor(ctx, sheet, col, row, drawX, drawY, facing, tiltRad, size = 48) {
  if (!sheet) return;
  ctx.save();
  ctx.translate(Math.round(drawX), Math.round(drawY));
  if (facing < 0) ctx.scale(-1, 1);
  if (Math.abs(tiltRad) > 0.004) {
    ctx.rotate(facing < 0 ? -tiltRad : tiltRad);
  }
  ctx.drawImage(sheet, col * size, row * size, size, size, -24, -42, size, size);
  ctx.restore();
}

function quickQuickSlowOffset(clockSec, lagSec = 0) {
  // Step 1: Compute classic 4-beat salsa quick-quick-slow-hold vertical bounce & hip shift.
  // Beats: 0..0.22 (step 1), 0.22..0.44 (step 2), 0.44..0.76 (long glide), 0.76..1.0 (tap/pause).
  const cycle = (((clockSec - lagSec) * 1.38) % 1 + 1) % 1;
  if (cycle < 0.22) {
    const local = cycle / 0.22;
    return { bounceY: -Math.sin(local * Math.PI) * 3.0, swayX: -2.2 * Math.sin(local * Math.PI), stepIdx: 1 };
  }
  if (cycle < 0.44) {
    const local = (cycle - 0.22) / 0.22;
    return { bounceY: -Math.sin(local * Math.PI) * 2.4, swayX: 2.6 * Math.sin(local * Math.PI), stepIdx: 2 };
  }
  if (cycle < 0.76) {
    const local = (cycle - 0.44) / 0.32;
    return { bounceY: -Math.sin(local * Math.PI) * 4.2, swayX: -1.6 * Math.sin(local * Math.PI), stepIdx: 3 };
  }
  return { bounceY: 0, swayX: 0.8 * Math.sin(((cycle - 0.76) / 0.24) * Math.PI), stepIdx: 0 };
}

export function drawChoreographedCouple({
  ctx,
  mode, // "rain" | "ice"
  moveName, // e.g. "idle" | "cross_body" | "underarm" | "cuddle" | "flick" | "dip" | "crossover" | "whip" | "arabesque" | "mirror" | "fig8"
  moveProgress, // 0..1 inside active move
  time,
  anchorX,
  groundY,
  sideSign = 1, // +1: R. left / Poppy right; -1: swapped!
  facingDir = 1, // ice travel direction (+1 east, -1 west)
  imgs,
  styledPoppyImg,
  isReflection = false,
  umbrellaTiltLag = 0,
}) {
  // Step 1: Compute asynchronous lead (R.) vs follow (Poppy, +0.13s lag!) timing curves.
  const poppySheet = styledPoppyImg || imgs?.poppy;
  const heroSheet = imgs?.companion;
  const heroActionSheet = imgs?.companionAction;
  const leadU = Math.max(0, Math.min(1, moveProgress));
  const followU = Math.max(0, Math.min(1, (moveProgress - 0.11) / 0.89));
  const leadEase = smoothStep(leadU);
  const followEase = smoothStep(followU);

  const heroBeat = quickQuickSlowOffset(time, 0);
  const poppyBeat = quickQuickSlowOffset(time, 0.14);

  // Default partner offsets (R. anchors left/right based on sideSign)
  let heroOffX = -15 * sideSign + heroBeat.swayX;
  let poppyOffX = 15 * sideSign + poppyBeat.swayX;
  let heroOffY = heroBeat.bounceY;
  let poppyOffY = poppyBeat.bounceY;
  let heroTilt = heroBeat.swayX * 0.025;
  let poppyTilt = poppyBeat.swayX * 0.032;
  let heroFacing = sideSign >= 0 ? 1 : -1;
  let poppyFacing = -heroFacing;

  // Solo sprite frame indices verified against sheet_poppy.png / sheet_comp.png / sheet_compact.png
  let heroUseAction = false;
  let heroCol = heroBeat.stepIdx === 1 ? 1 : heroBeat.stepIdx === 2 ? 2 : 0;
  let poppyRow = 1;
  let poppyCol = (Math.floor(time * 5.2 + 0.8) % 6);
  let poppyInFront = true;
  let armStyle = "open_hold"; // open_hold | overhead_arch | waist_wrap | cross_hold | free_solo | dip_catch | whip_arc
  let umbrellaShow = mode === "rain";
  let umbrellaOffX = 0;
  let umbrellaOffY = -44;
  let umbrellaRot = umbrellaTiltLag;

  // Step 2: Apply genuine varying step-by-step choreography for each Salsa / Figure-Skating move!
  if (moveName === "idle") {
    heroOffX = -15 * sideSign + Math.sin(time * 2.4) * 2.5;
    poppyOffX = 15 * sideSign + Math.sin(time * 2.4 - 0.55) * 3.0;
    heroCol = Math.floor(time * 2.8) % 2 === 0 ? 0 : 1;
    poppyRow = 0;
    poppyCol = Math.sin(time * 2.4) > 0.35 ? 4 : 0;
    armStyle = "open_hold";
    umbrellaOffX = heroOffX * 0.3;
    umbrellaRot = Math.sin(time * 2.2) * 0.08 + umbrellaTiltLag;
  } else if (moveName === "cross_body" || moveName === "crossover") {
    // TRUE side-swapping cross-body lead! R. opens the lane first, Poppy salsa-steps right across in front!
    const fromSide = -sideSign;
    const heroLane = Math.sin(leadU * Math.PI) * -9 * sideSign;
    heroOffX = (fromSide * 13 + (sideSign * -13 - fromSide * 13) * leadEase) + heroLane;
    poppyOffX = (-fromSide * 16 + (sideSign * 16 - (-fromSide * 16)) * followEase);
    heroOffY = -Math.sin(leadU * Math.PI) * 3.5 + heroBeat.bounceY * 0.5;
    poppyOffY = -Math.sin(followU * Math.PI) * (moveName === "crossover" ? 8.5 : 5.5);
    heroTilt = Math.sin(leadU * Math.PI) * -0.1 * sideSign;
    poppyTilt = Math.sin(followU * Math.PI) * 0.16 * sideSign;
    heroCol = leadU < 0.35 ? 1 : leadU < 0.72 ? 2 : 3;
    poppyRow = 2; // dynamic run/glide footwork crossing lane!
    poppyCol = Math.floor(followU * 7) % 8;
    heroFacing = poppyOffX >= heroOffX ? 1 : -1;
    poppyFacing = followU < 0.8 ? sideSign : -heroFacing;
    poppyInFront = true;
    armStyle = followU < 0.38 ? "cross_hold" : followU < 0.75 ? "overhead_arch" : "open_hold";
    umbrellaOffX = heroOffX * 0.4;
    umbrellaOffY = -46 - Math.sin(leadU * Math.PI) * 4;
    umbrellaRot = Math.sin(leadU * Math.PI) * 0.16 * sideSign;
  } else if (moveName === "underarm") {
    // REAL 360-degree underarm turn passing front -> side -> back bow -> side -> front!
    const spinFrame = Math.floor(followU * 5);
    heroOffX = -15 * sideSign + Math.sin(leadU * Math.PI) * -4 * sideSign;
    poppyOffX = 16 * sideSign + Math.sin(followU * Math.PI) * -8 * sideSign;
    heroOffY = -Math.sin(leadU * Math.PI) * 2;
    poppyOffY = -Math.sin(followU * Math.PI) * 8.5;
    heroTilt = -0.06 * sideSign;
    poppyTilt = Math.sin(followU * Math.PI * 2) * 0.14;
    heroCol = 3; // R. holds lead hand raised high overhead!
    poppyRow = 4; // True flared-skirt 360 spin frames (col 3 = back red bow!)
    poppyCol = spinFrame === 0 ? 1 : spinFrame === 1 ? 2 : spinFrame === 2 ? 3 : spinFrame === 3 ? 4 : 7;
    poppyFacing = spinFrame <= 2 ? sideSign : -sideSign;
    poppyInFront = spinFrame >= 1 && spinFrame <= 3;
    armStyle = "overhead_arch";
    umbrellaOffX = -6 * sideSign;
    umbrellaOffY = -55 - Math.sin(followU * Math.PI) * 4;
    umbrellaRot = Math.sin(followU * Math.PI * 2) * 0.12;
  } else if (moveName === "cuddle") {
    // Warm salsa cuddle wrap / waist hold with alternating cheek-to-cheek bounce steps (both faces stay visible!).
    const tug = Math.sin(leadU * Math.PI);
    heroOffX = -14 * sideSign + tug * 2 * sideSign + heroBeat.swayX * 0.4;
    poppyOffX = 13 * sideSign - tug * 3 * sideSign + poppyBeat.swayX * 0.4;
    heroOffY = heroBeat.bounceY * 0.7;
    poppyOffY = -Math.abs(Math.sin(followU * Math.PI * 2)) * 4;
    heroTilt = 0.08 * sideSign;
    poppyTilt = -0.08 * sideSign;
    heroUseAction = true;
    heroCol = 9; // smiling cozy posture
    poppyRow = 5;
    poppyCol = followU > 0.35 && followU < 0.75 ? 1 : 0; // blushing happy close-in
    poppyInFront = true;
    armStyle = "waist_wrap";
    umbrellaOffX = 0;
    umbrellaOffY = -49 + Math.sin(time * 4) * 2;
    umbrellaRot = -0.09 * sideSign;
  } else if (moveName === "flick") {
    // Playful asymmetric salsa kick / heel-flick step with umbrella tilt & alternating arm reach!
    const snap = Math.sin(leadU * Math.PI);
    const fSnap = Math.sin(followU * Math.PI);
    heroOffX = -14 * sideSign - snap * 7 * sideSign;
    poppyOffX = 14 * sideSign + fSnap * 10 * sideSign;
    heroOffY = -snap * 4;
    poppyOffY = -fSnap * 7.5;
    heroTilt = -0.12 * snap * sideSign;
    poppyTilt = 0.2 * fSnap * sideSign;
    heroCol = 2;
    poppyRow = 3; // energetic hop/kick frame!
    poppyCol = fSnap > 0.5 ? 1 : 4;
    heroFacing = sideSign;
    poppyFacing = followU > 0.55 ? -sideSign : sideSign;
    armStyle = "open_hold";
    umbrellaOffX = heroOffX * 0.45;
    umbrellaOffY = -45;
    umbrellaRot = -0.22 * snap * sideSign;
  } else if (moveName === "whip") {
    // Figure-skating throw-leap slingshot! R. crouches bracing, whips Poppy forward in a curved arc!
    const launch = Math.sin(followU * Math.PI);
    heroOffX = -18 * facingDir - Math.sin(leadU * Math.PI) * 5 * facingDir;
    poppyOffX = (14 + launch * 22) * facingDir;
    heroOffY = Math.sin(leadU * Math.PI) * 2;
    poppyOffY = -launch * 22;
    heroTilt = -0.14 * facingDir;
    poppyTilt = 0.28 * launch * facingDir;
    heroUseAction = true;
    heroCol = followU < 0.35 ? 3 : 7; // low brace -> push lunge!
    poppyRow = 3;
    poppyCol = followU < 0.5 ? 1 : 3;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = launch > 0.32 ? "free_solo" : "whip_arc";
  } else if (moveName === "arabesque") {
    // Low edge spiral: R. glides crouched low holding her hand while Poppy sweeps ahead leaned forward!
    const glide = Math.sin(leadU * Math.PI);
    heroOffX = -18 * facingDir;
    poppyOffX = (16 + glide * 5) * facingDir;
    heroOffY = 2;
    poppyOffY = -4 - glide * 3;
    heroTilt = 0.08 * facingDir;
    poppyTilt = 0.25 * facingDir;
    heroUseAction = true;
    heroCol = 12; // genuine one-knee glide!
    poppyRow = 4;
    poppyCol = 1;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = "open_hold";
  } else if (moveName === "mirror") {
    // Hands release briefly! Symmetric opposite-side free spins facing each other then catch back!
    const spread = Math.sin(leadU * Math.PI);
    heroOffX = -(14 + spread * 14);
    poppyOffX = 14 + spread * 14;
    heroOffY = -spread * 4;
    poppyOffY = -Math.sin(followU * Math.PI) * 6;
    heroTilt = -0.1 * spread;
    poppyTilt = 0.1 * spread;
    heroUseAction = true;
    heroCol = spread > 0.45 ? 2 : 6;
    poppyRow = 4;
    poppyCol = Math.floor(followU * 4) + 1;
    heroFacing = spread > 0.5 ? -1 : 1;
    poppyFacing = -heroFacing;
    armStyle = spread > 0.25 ? "free_solo" : "open_hold";
  } else if (moveName === "promenade_arc") {
    // Sweeping elegant promenade circle: wide extended leading arm gliding gracefully side-by-side!
    const arc = Math.sin(leadU * Math.PI);
    heroOffX = -17 * sideSign + arc * 6 * sideSign;
    poppyOffX = 19 * sideSign - arc * 4 * sideSign;
    heroOffY = -arc * 3.5;
    poppyOffY = -Math.sin(followU * Math.PI) * 6.5;
    heroTilt = -0.07 * sideSign;
    poppyTilt = 0.12 * sideSign;
    heroCol = 2;
    poppyRow = 2;
    poppyCol = Math.floor(followU * 7) % 8;
    heroFacing = sideSign;
    poppyFacing = sideSign;
    armStyle = "open_hold";
    umbrellaOffX = -4 * sideSign;
    umbrellaOffY = -49 - arc * 3;
    umbrellaRot = 0.14 * sideSign;
  } else if (moveName === "cathedral_lift") {
    // Radiant mid-air cradle lift! R. sweeps low bracing both arms up as Poppy arcs overhead blushing!
    const liftArc = Math.sin(followU * Math.PI);
    heroOffX = -11 * sideSign;
    poppyOffX = 12 * sideSign;
    heroOffY = liftArc * 1.5;
    poppyOffY = -liftArc * 18;
    heroTilt = 0.08 * sideSign;
    poppyTilt = -0.18 * liftArc * sideSign;
    heroCol = 3;
    poppyRow = 5;
    poppyCol = 7; // ecstatic sparkling leap!
    heroFacing = sideSign;
    poppyFacing = -sideSign;
    poppyInFront = true;
    armStyle = "whip_arc";
    umbrellaOffX = -10 * sideSign;
    umbrellaOffY = -58 - liftArc * 4;
    umbrellaRot = -0.14 * sideSign;
  } else if (moveName === "ribbon_release") {
    // Breathtaking free-spin release where golden glowing silk connects their fingertips!
    const spread = Math.sin(leadU * Math.PI);
    heroOffX = -(14 + spread * 14);
    poppyOffX = 14 + spread * 14;
    heroOffY = -spread * 3;
    poppyOffY = -Math.sin(followU * Math.PI) * 6.5;
    heroTilt = -0.09 * spread;
    poppyTilt = 0.12 * spread;
    heroUseAction = true;
    heroCol = 6;
    poppyRow = 4;
    poppyCol = Math.floor(followU * 4) + 1;
    heroFacing = spread > 0.45 ? 1 : -1;
    poppyFacing = -heroFacing;
    armStyle = "free_solo";
    umbrellaOffX = heroOffX * 0.65;
    umbrellaOffY = -52;
    umbrellaRot = -0.16 * spread;
  } else if (moveName === "death_spiral") {
    // Dramatic low-ice figure-skating Death Spiral! R. pivots solidly while Poppy glides almost horizontal skimming the ice!
    const sweep = Math.sin(followU * Math.PI);
    heroOffX = -18 * facingDir;
    poppyOffX = (18 + sweep * 8) * facingDir;
    heroOffY = 1;
    poppyOffY = 3 - sweep * 1;
    heroTilt = -0.18 * facingDir;
    poppyTilt = -0.52 * sweep * facingDir;
    heroUseAction = true;
    heroCol = 12;
    poppyRow = 4;
    poppyCol = 1;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = "whip_arc";
  } else if (moveName === "starlight_cradle") {
    // High radiant overhead spinning cradle glide beneath blazing aurora curtains!
    const liftArc = Math.sin(followU * Math.PI);
    heroOffX = -10 * facingDir;
    poppyOffX = 10 * facingDir;
    heroOffY = 0;
    poppyOffY = -liftArc * 20;
    heroTilt = Math.sin(followU * Math.PI * 2) * 0.08;
    poppyTilt = 0.22 * liftArc * facingDir;
    heroCol = 3;
    poppyRow = 4;
    poppyCol = Math.floor(followU * 4) + 1;
    heroFacing = facingDir;
    poppyFacing = facingDir;
    armStyle = "overhead_arch";
  } else if (moveName === "dip" || moveName === "fig8") {
    // Romantic salsa back-dip / ice heart-carve dip! R. lunges bracing behind Poppy arching back blushing!
    const dipAmt = smoothStep(Math.min(1, followU * 1.45));
    const dir = mode === "ice" ? facingDir : sideSign;
    heroOffX = -11 * dir;
    poppyOffX = (12 + dipAmt * 6) * dir;
    heroOffY = dipAmt * 2;
    poppyOffY = dipAmt * 3;
    heroTilt = 0.14 * dipAmt * dir;
    poppyTilt = -0.44 * dipAmt * dir;
    heroUseAction = true;
    heroCol = 7; // wide forward lunge bracing her waist!
    poppyRow = 5;
    poppyCol = dipAmt > 0.4 ? 1 : 7; // blushing face / joyful dip
    heroFacing = dir;
    poppyFacing = -dir;
    poppyInFront = true;
    armStyle = "dip_catch";
    umbrellaOffX = -4 * dir;
    umbrellaOffY = -48 + dipAmt * 2;
    umbrellaRot = -0.22 * dipAmt * dir;
  }

  // Step 3: Resolve final screen coordinates and exact dynamic shoulder/wrist anchors.
  const hx = anchorX + heroOffX;
  const hy = mode === "ice" && isReflection ? groundY + (groundY - (groundY + heroOffY)) + 2 : groundY + heroOffY;
  const px = anchorX + poppyOffX;
  const py = mode === "ice" && isReflection ? groundY + (groundY - (groundY + poppyOffY)) + 2 : groundY + poppyOffY;

  ctx.save();
  if (isReflection) {
    ctx.globalAlpha = 0.30;
  }

  const drawHero = () => {
    const sheetToUse = heroUseAction && heroActionSheet ? heroActionSheet : heroSheet;
    drawSingleActor(ctx, sheetToUse, heroCol, 0, hx, hy, heroFacing, heroTilt, 48);
  };
  const drawPoppy = () => {
    drawSingleActor(ctx, poppySheet, poppyCol, poppyRow, px, py, poppyFacing, poppyTilt, 48);
  };

  // Helper to paint live connecting arms right where hands naturally meet (or glowing silk thread on free spins!).
  const drawConnectingArms = () => {
    if (isReflection) return;
    const heroIsKneeling = heroUseAction && (heroCol === 12 || heroCol === 13 || heroCol === 3);
    const hShX = hx + heroFacing * 5;
    const hShY = hy - (heroIsKneeling ? 13 : 21);
    const pShX = px + poppyFacing * 3;
    const pShY = py - 21;
    const midX = (hShX + pShX) * 0.5;
    if (armStyle === "free_solo") {
      // Luminous golden silk energy thread curving softly between released fingertips!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = mode === "ice" ? "rgba(140, 224, 210, 0.72)" : "rgba(250, 214, 114, 0.78)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hShX, hShY);
      ctx.quadraticCurveTo(midX, Math.min(hShY, pShY) - 10 + Math.sin(time * 8) * 3, pShX, pShY);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (armStyle === "overhead_arch") {
      // High curved salsa arch overhead so Poppy literally twirls beneath joined hands!
      const archY = Math.min(hShY, pShY) - 17;
      drawOutlinedArm(ctx, hShX, hShY, (hShX + midX) * 0.5 - 2, archY, midX, archY, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY, (pShX + midX) * 0.5 + 2, archY + 2, midX, archY, "#fff4e2");
    } else if (armStyle === "waist_wrap") {
      // R.'s arm wrapped securely across Poppy's waist; Poppy's hand on R.'s shoulder!
      drawOutlinedArm(ctx, hShX - heroFacing * 2, hShY + 2, midX, hy - 14, px, py - 15, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY - 1, midX, hShY - 4, hShX, hShY - 1, "#fff4e2");
    } else if (armStyle === "cross_hold") {
      drawOutlinedArm(ctx, hShX, hShY + 2, midX, hy - 18, pShX, pShY + 3, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY - 1, midX, py - 22, hShX, hShY + 1, "#fff4e2");
    } else if (armStyle === "dip_catch") {
      // Firm brace under her waist + trailing free arm thrown up joyfully!
      drawOutlinedArm(ctx, hShX, hShY + 2, midX, py - 13, px - poppyFacing * 4, py - 13, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY, pShX + poppyFacing * 10, pShY - 10, pShX + poppyFacing * 14, pShY - 15, "#fff4e2");
    } else if (armStyle === "whip_arc") {
      drawOutlinedArm(ctx, hShX, hShY, midX, Math.min(hShY, pShY) - 6, pShX, pShY, "#2f6b69");
    } else {
      // Natural breathing open salsa hand-hold with gentle elbow dip!
      const dropY = Math.max(hShY, pShY) + 4 + Math.sin(time * 5.2) * 1.5;
      drawOutlinedArm(ctx, hShX, hShY, (hShX + midX) * 0.5, dropY, midX, dropY - 2, "#2f6b69");
      drawOutlinedArm(ctx, pShX, pShY, (pShX + midX) * 0.5, dropY, midX, dropY - 2, "#fff4e2");
    }
  };

  // Step 4: Dynamic depth sorting (arms behind umbrella, faces unobstructed!).
  if (poppyInFront) {
    drawHero();
    drawConnectingArms();
    drawPoppy();
  } else {
    drawPoppy();
    drawConnectingArms();
    drawHero();
  }

  // Step 5: Independent tilting red lacquer umbrella prop (only in Rain Dance!) lagging naturally behind R.'s hand.
  if (umbrellaShow && !isReflection && imgs?.umbrellaSheet) {
    ctx.save();
    ctx.translate(Math.round(anchorX + umbrellaOffX), Math.round(groundY + umbrellaOffY + 24));
    ctx.rotate(umbrellaRot);
    ctx.drawImage(imgs.umbrellaSheet, 5 * 48, 0, 48, 40, -24, -36, 48, 40);
    ctx.restore();
  }

  ctx.restore();
}
