// Single-source-of-truth Companion Presence & Continuity Director for R.
// Fixes random pop-ins, mid-screen fade-outs, 6-second stopwatch exits, and abrupt rain-bench vanishes:
//   - R. owns purposeful "stay zones" across the valley where he STAYS warmly with Poppy while she explores,
//     reads, crouches, rings wind-bells, picks poppies, or sits under the shared red umbrella.
//   - He never teleports out of thin air inside a visible frame: he walks in from a valid edge, steps
//     smoothly up/down <=20px grassy terraces, pauses solidly at cliff/water lips (never floating),
//     and hands his exact (x, y) directly into active cutscenes/co-op moments (zero clones, zero pops).
//   - When Poppy genuinely walks onward to the next area, he gives a warm send-off line and leaves
//     cleanly off-screen before retiring from that stop.

export const COMPANION_STAY_ZONES = {
  "c-meadow": { minX: 980, maxX: 1840, follow: true, minGap: 36, maxOffsetFromAnchor: 580, sendOff: "Go on ahead to the Windmill Ridge - I'll catch up!" },
  "c-gust":   { minX: 2710, maxX: 3060, follow: false, minGap: 34, maxOffsetFromAnchor: 160, sendOff: "Mind the waterfall gorge ahead - see you at the canyon bridge!" },
  "c-bamboo": { minX: 5430, maxX: 6120, follow: true, minGap: 36, maxOffsetFromAnchor: 520, sendOff: "Ring all 3 bells! I'll check the trail further east." },
  "c-rain":   { minX: 7968, maxX: 8320, follow: false, minGap: 32, maxOffsetFromAnchor: 120, sendOff: "Stay dry across the lotus pond - meet me at the Glasshouse!" },
  "c-ruins":  { minX: 12720, maxX: 13260, follow: true, minGap: 34, maxOffsetFromAnchor: 340, sendOff: "Govind's hens broke loose right ahead - coming right with you!" },
};

export function createCompanionState() {
  return {
    owner: null, // null | "opening" | cameoId | "rainMoment" | "craft" | "bridge" | "tea" | "boss" | "coop" | "lantern" | "handhold" | "dog" | "letter12" | "finale" | "rescue"
    x: 256,
    y: 208,
    facing: -1,
    hasBandaid: false,
  };
}

export function getStayZoneForCameo(cameoId) {
  return COMPANION_STAY_ZONES[cameoId] || { minX: -Infinity, maxX: Infinity, follow: false, minGap: 36, maxOffsetFromAnchor: 160, sendOff: "" };
}

export function isPlayerInsideStayZone(cameoId, playerX) {
  const z = getStayZoneForCameo(cameoId);
  return playerX >= z.minX - 24 && playerX <= z.maxX + 24;
}

export function computeCameoSpawnX(cameo, playerX, camX, virtualW, groundYAtFn) {
  // Never spawn c-ruins directly over Govind's red barn door!
  if (cameo.id === "c-ruins") {
    const leftEdge = Math.round(camX - 24);
    if (groundYAtFn(leftEdge) !== null && Math.abs(groundYAtFn(leftEdge) - cameo.y) <= 22 && leftEdge < cameo.x) {
      return leftEdge;
    }
    return 12888;
  }
  // Always enter smoothly from grounded terrain near viewport edge (ultrawide-safe: never 600px away or over water!).
  const maxStep = Math.min(220, Math.round(virtualW * 0.36));
  const rawRight = Math.round(camX + virtualW + 26);
  const rightEdge = Math.min(rawRight, cameo.x + maxStep);
  const rightGy = groundYAtFn(rightEdge);
  if (rightGy !== null && Math.abs(rightGy - cameo.y) <= 22 && rightEdge > cameo.x) {
    return rightEdge;
  }
  const rawLeft = Math.round(camX - 26);
  const leftEdge = Math.max(rawLeft, cameo.x - maxStep);
  const leftGy = groundYAtFn(leftEdge);
  if (leftGy !== null && Math.abs(leftGy - cameo.y) <= 22 && leftEdge < cameo.x && playerX > leftEdge + 54) {
    return leftEdge;
  }
  // Fallback: stay strictly grounded on the same terrace (never inside water or mid-air!).
  const cand = cameo.x + 88;
  return groundYAtFn(cand) !== null ? cand : cameo.x;
}

export function stepUnifiedCameo(c, dt, player, camX, virtualW, groundYAtFn, helpers) {
  const z = getStayZoneForCameo(c.id);
  const p = player;
  const prevX = c.curX;
  const recordSpeed = () => {
    const speedPx = dt > 0 ? Math.abs(c.curX - prevX) / dt : 0;
    c.curVx = speedPx;
    if (c.isWalking && speedPx > 2) {
      const walkFps = Math.max(2.6, Math.min(9.6, speedPx * 0.088));
      c.walkPhase = (c.walkPhase || 0) + dt * walkFps;
    }
  };

  // Umbrella opens smoothly while greeting or sheltering on the Lotus island.
  if (c.pose === "rain_umbrella" && (c.phase === "meet" || c.phase === "stay")) {
    c.umbrellaProg = Math.min(1, (c.umbrellaProg || 0) + dt / 0.44);
  } else if (c.phase === "exit") {
    c.umbrellaProg = Math.max(0, (c.umbrellaProg || 0) - dt / 0.3);
  }

  // Always keep edgeFade full on solid ground so R. NEVER dissolves mid-screen!
  c.edgeFade = 1;

  if (c.phase === "enter") {
    const dx = c.x - c.curX;
    const dir = dx >= 0 ? 1 : -1;
    c.facing = dir;
    const nextCand = c.curX + dir * Math.min(Math.abs(dx), 68 * dt);
    const gy = groundYAtFn(nextCand);
    if (gy !== null && Math.abs(gy - (c.curY ?? c.y)) <= 22) {
      c.curX = nextCand;
      c.curY = (c.curY ?? gy) + (gy - (c.curY ?? gy)) * Math.min(1, dt * 12);
    } else {
      c.phase = "stay";
    }
    if (Math.abs(c.x - c.curX) <= 1.5) {
      c.curX = c.x;
      c.phase = "stay";
    }
    c.isWalking = true;
    recordSpeed();
    return;
  }

  if (c.phase === "meet" || c.phase === "stay") {
    c.phase = "stay";
    c.isWalking = false;

    // Award required gift charm reliably once Poppy approaches close (generous 78px range!).
    if (c.giftItem && !c.gifted && Math.abs(p.x - c.curX) < 78) {
      c.gifted = true;
      helpers?.onGiftItem?.(c);
    }

    // While Poppy is anywhere inside his stay zone, STAY WITH HER warmly (NO random stopwatch exit!).
    const inside = isPlayerInsideStayZone(c.id, p.x);
    if (inside) {
      c.exitingLineShown = false;
      if (z.follow && Math.abs(p.x - c.curX) > z.minGap + 18) {
        const followDir = p.x >= c.curX ? 1 : -1;
        const desiredX = Math.max(z.minX + 16, Math.min(z.maxX - 16, p.x - followDir * z.minGap));
        if (Math.abs(desiredX - c.curX) > 3 && Math.abs(desiredX - c.x) <= z.maxOffsetFromAnchor) {
          const stepDir = desiredX >= c.curX ? 1 : -1;
          const distGap = Math.abs(p.x - c.curX);
          // Let R. jog warmly to catch up under the pink cherry tree in c-ruins when Poppy sprints ahead.
          const followSpeed = c.id === "c-ruins" && distGap > 75
            ? Math.min(128, Math.max(108, 96 + (distGap - 75) * 0.35))
            : 76;
          const nextCand = c.curX + stepDir * Math.min(Math.abs(desiredX - c.curX), followSpeed * dt);
          const gy = groundYAtFn(nextCand);
          const edgeAhead = groundYAtFn(nextCand + stepDir * 8);
          if (gy !== null && edgeAhead !== null && Math.abs(gy - (c.curY ?? c.y)) <= 22) {
            c.curX = nextCand;
            c.curY = (c.curY ?? gy) + (gy - (c.curY ?? gy)) * Math.min(1, dt * 12);
            c.facing = stepDir;
            c.isWalking = true;
          }
        }
      }
      if (!c.isWalking) {
        c.facing = p.x < c.curX ? -1 : 1;
        // R.'s Running Behind-the-Back Festival Ticket Secret when Poppy steps close!
        const closeDist = Math.abs(p.x - c.curX);
        c.hidingSecret = closeDist < 46 && c.pose !== "rain_umbrella";
        if (c.hidingSecret && !c.secretTeased) {
          c.secretTeased = true;
          const secretLines = {
            "c-meadow": "Wait - nothing behind my back! Just checking the festival schedule, eyes forward.",
            "c-gust": "Stop peeking behind my coat, the ridge wind will ruin the surprise!",
            "c-bamboo": "Nope, you don't get to see this card till moonrise at the Wishing Tree.",
            "c-ruins": "Still keeping this dry in my satchel... almost time to show you.",
          };
          if (secretLines[c.id]) c.whisper = secretLines[c.id];
        }
      }
      recordSpeed();
      return;
    }

    // Poppy genuinely walked past his stay zone! Record adaptive memory & give a warm send-off line.
    const walkedFarPast = p.x > z.maxX + 42 || p.x < z.minX - 96;
    if (walkedFarPast) {
      // Never lock out a gift cameo if Poppy runs ahead: adapt gracefully & still let her return for the charm.
      if (c.giftItem && !helpers?.hasItem?.(c.giftItem)) {
        helpers?.onMomentSkipped?.(c.id);
        c.facing = p.x < c.curX ? -1 : 1;
        c.whisper = "Hey, wait up! Still holding something for you right here!";
        recordSpeed();
        return;
      }
      helpers?.onMomentShared?.(c.id);
      c.phase = "exit";
      c.exitDir = p.x >= c.curX ? 1 : -1;
      c.exitSayTimer = 2.6;
      if (z.sendOff && !c.exitingLineShown) {
        c.exitingLineShown = true;
        c.whisper = z.sendOff;
      }
    } else {
      c.facing = p.x < c.curX ? -1 : 1;
    }
    recordSpeed();
    return;
  }

  if (c.phase === "exit") {
    // If Poppy turns right back into his stay zone before he leaves, turn warmly right back to her!
    if (isPlayerInsideStayZone(c.id, p.x)) {
      c.phase = "stay";
      c.facing = p.x < c.curX ? -1 : 1;
      recordSpeed();
      return;
    }
    const dir = c.exitDir || 1;
    const nextCand = c.curX + dir * 72 * dt;
    const gy = groundYAtFn(nextCand);
    const edgeAhead = groundYAtFn(nextCand + dir * 10);
    const screenX = c.curX - camX;
    const offScreen = screenX > virtualW + 58 || screenX < -58;
    if (offScreen) {
      c.active = false;
      if (!c.giftItem || helpers?.hasItem?.(c.giftItem)) c.done = true;
      recordSpeed();
      return;
    }
    if (gy !== null && edgeAhead !== null && Math.abs(gy - (c.curY ?? c.y)) <= 22) {
      c.facing = dir;
      c.curX = nextCand;
      c.curY = (c.curY ?? gy) + (gy - (c.curY ?? gy)) * Math.min(1, dt * 12);
      c.isWalking = true;
    } else {
      // At a real cliff or water edge, stand calmly facing Poppy waving goodbye until off-screen!
      c.facing = p.x < c.curX ? -1 : 1;
      c.isWalking = false;
    }
  }
  recordSpeed();
}
