// 90-Second Anti-Repetition Pacing Director, Two-Hand Lantern Carry & Scarf Tug-of-War!
// Alternates three emotional flavors continuously:
//   Nurture (bench, tea, quiet hush) -> Nudge (puzzle, rhythm, pointer) -> Noise (setpiece, crane, prank)

export const LANTERN_CARRY_START = { x: 6792, y: 192 };
export const LANTERN_CARRY_DROP = { x: 7094, y: 192 };

export function createPacingDirector() {
  return {
    activeSec: 0,
    nextBeatAt: 65,
    flavorIdx: 0,
    flavors: ["nudge", "noise", "nurture"],
    beatsFired: 0,
  };
}

export function stepPacingDirector(director, dt, ctxState) {
  if (ctxState.paused) return null;
  director.activeSec += dt;
  if (director.activeSec < director.nextBeatAt) return null;
  director.nextBeatAt = director.activeSec + 75;
  const flavor = director.flavors[director.flavorIdx % director.flavors.length];
  director.flavorIdx += 1;
  director.beatsFired += 1;
  const x = ctxState.playerX;

  if (flavor === "noise") {
    if (x < 3600) return { flavor, toast: "A gust lifts dandelion fluff east! Try clicking birds or the mill." };
    if (x < 7200) return { flavor, toast: "Distant bamboo chime! Crouch on moss to hear the lantern secrets." };
    if (x < 11200) return { flavor, toast: "Fireflies spell a tiny arrow east. Check the Glasshouse window fog!" };
    return { flavor, toast: "A shooting star splits the ruins. Check the spyglass ridge!" };
  }
  if (flavor === "nudge") {
    if (x < 3600 && !ctxState.memory.windmillCranked) return { flavor, toast: "Tip: Crank the Windmill lever ahead to shift the valley breeze." };
    if (x < 5400 && !ctxState.memory.ciderStreakDone) return { flavor, toast: "Tip: Tap on the beat at Kabir's Cider Cart for a frothy hat." };
    if (x < 9000 && !ctxState.memory.umbrellaEchoDone) return { flavor, toast: "Tip: Tilt the rain umbrella [Q / E] to bounce glowing rain notes." };
    if (x < 11200 && !ctxState.memory.fireflyDjDone) return { flavor, toast: "Tip: Try the Firefly Jar echo game inside Glasshouse Terrace." };
    if (!ctxState.memory.cairnPuzzleDone) return { flavor, toast: "Tip: Listen and match the 3-stone Cairn order in the Ruins." };
    return { flavor, toast: "Tip: Sit on a bench [S] to rest or click world props to poke them." };
  }
  // Nurture beat: warm calm check-in!
  if (ctxState.memory.benchesSat >= 3) return { flavor, toast: "R. tucked a warm cushion on the next bench ahead." };
  if (ctxState.memory.muddyShopVisits > 0) return { flavor, toast: "Your boots still remember the duck pond. Ponds rinse mud clean." };
  return { flavor, toast: "Take it slow. Even the crane pauses if you stand still a second." };
}

export function createLanternCarry() {
  return {
    active: false,
    x: LANTERN_CARRY_START.x,
    y: LANTERN_CARRY_START.y - 22,
    sway: 0,
    swayVel: 0,
    droppedTimer: 0,
    scattered: [],
  };
}

export function stepLanternCarry(lc, dt, player) {
  if (!lc.active) {
    if (lc.droppedTimer > 0) {
      lc.droppedTimer -= dt;
      for (const fl of lc.scattered) {
        fl.x += fl.vx * dt;
        fl.y += fl.vy * dt;
        fl.vy += Math.sin(fl.phase) * 18 * dt;
        fl.phase += dt * 7;
      }
    }
    return null;
  }
  const targetX = player.x + player.facing * 10;
  const targetY = player.y - 26;
  lc.x += (targetX - lc.x) * Math.min(1, dt * 16);
  lc.y += (targetY - lc.y) * Math.min(1, dt * 16);
  // Physics sway based on sudden acceleration!
  lc.swayVel += (-player.vx * 0.014 - lc.sway * 18 - lc.swayVel * 4.5) * dt;
  lc.sway += lc.swayVel * dt;
  // Drop gently if sprinting too recklessly (fun scatter, zero fail screen!).
  if (Math.abs(lc.sway) > 1.45 && Math.abs(player.vx) > 155) {
    lc.active = false;
    lc.droppedTimer = 2.4;
    lc.scattered = Array.from({ length: 8 }, (_, i) => ({
      x: lc.x,
      y: lc.y,
      vx: (i % 2 === 0 ? 1 : -1) * (18 + i * 5),
      vy: -24 - (i % 3) * 12,
      phase: i * 0.9,
    }));
    return "dropped";
  }
  if (Math.abs(player.x - LANTERN_CARRY_DROP.x) < 38) {
    lc.active = false;
    return "delivered";
  }
  return null;
}

export function drawLanternCarry(ctx, lc, camX) {
  if (lc.active) {
    const pivotX = Math.round(lc.x - camX);
    const pivotY = Math.round(lc.y - 7);
    ctx.save();
    ctx.translate(pivotX, pivotY);
    // Rotate the lantern body around its handle pivot like a real pendulum.
    ctx.rotate(Math.max(-0.55, Math.min(0.55, lc.sway * 0.42)));
    ctx.fillStyle = "rgba(250, 214, 114, 0.24)";
    ctx.beginPath(); ctx.arc(0, 7, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6e4622";
    ctx.fillRect(-1, -1, 2, 3);
    ctx.fillStyle = "#2c1b33";
    ctx.fillRect(-4, 2, 8, 10);
    ctx.fillStyle = "#f29d38";
    ctx.fillRect(-3, 3, 6, 8);
    ctx.fillStyle = "#fae078";
    ctx.fillRect(-2, 5, 4, 4);
    ctx.restore();
  } else if (lc.droppedTimer > 0) {
    ctx.fillStyle = "#fae078";
    for (const fl of lc.scattered) {
      ctx.fillRect(Math.round(fl.x - camX), Math.round(fl.y), 2, 2);
    }
  }
}
