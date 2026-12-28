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
  "c-meadow": { minX: 980, maxX: 1840, follow: true, minGap: 42, maxOffsetFromAnchor: 580, sendOff: "Go ahead toward Windmill Ridge, I'll catch up." },
  "c-bamboo": { minX: 5430, maxX: 6088, follow: true, minGap: 42, maxOffsetFromAnchor: 520, sendOff: "Ring those three bells. I'll check ahead." },
  "c-rain":   { minX: 7990, maxX: 8296, follow: false, minGap: 24, maxOffsetFromAnchor: 120, sendOff: "Meet you past the pond by the glasshouse." },
  "c-ruins":  { minX: 12720, maxX: 13260, follow: true, minGap: 42, maxOffsetFromAnchor: 340, sendOff: "Frozen lake is up ahead. I'm right behind you." },
};

export function stepActorGroundPhysics(actor, targetX, maxSpeed, dt, groundYAtFn, minX = -Infinity, maxX = Infinity) {
  // Step 1: Shared single-source-of-truth 16-bit companion ground & step-hop physics!
  // Guarantees R. NEVER floats over terrace drops/thorns/gaps and walk frames scale strictly with actual px/s speed.
  const prevX = actor.x ?? 0;
  const clampedTarget = Math.max(minX, Math.min(maxX, targetX));
  const dx = clampedTarget - prevX;
  let nextX = prevX;

  if (Math.abs(dx) > 1.0) {
    const dir = dx >= 0 ? 1 : -1;
    const candX = prevX + dir * Math.min(Math.abs(dx), maxSpeed * dt);
    const candGy = groundYAtFn(candX);
    const lookAheadGy = groundYAtFn(candX + dir * 9);
    const curGy = groundYAtFn(prevX) ?? (actor.y ?? 208);
    // Only advance onto valid ground whose step height is traversable (<= 26px terrace step).
    if (candGy !== null && lookAheadGy !== null && Math.abs(candGy - curGy) <= 26) {
      nextX = candX;
      actor.facing = dir;
      // Trigger a natural parabolic hop whenever stepping up/down a >= 6px stone/grass terrace!
      if (Math.abs(candGy - curGy) >= 6 && (actor.onGround ?? true)) {
        actor.vy = -138;
        actor.onGround = false;
      }
    }
  }

  actor.x = nextX;
  const actualVx = dt > 0 ? (actor.x - prevX) / dt : 0;
  actor.vx = actualVx;
  const absSpeed = Math.abs(actualVx);
  actor.isWalking = absSpeed > 4.0;
  if (actor.isWalking) {
    actor.walkPhase = (actor.walkPhase || 0) + (absSpeed / 14.0) * dt;
  }

  // Vertical gravity & ground snap (zero mid-air floating!).
  const floorY = groundYAtFn(actor.x);
  if (floorY !== null) {
    if ((actor.y ?? floorY) < floorY - 1 || !(actor.onGround ?? true)) {
      actor.vy = Math.min(320, (actor.vy || 0) + 580 * dt);
      actor.y = (actor.y ?? floorY) + actor.vy * dt;
      if (actor.y >= floorY) {
        actor.y = floorY;
        actor.vy = 0;
        actor.onGround = true;
      }
    } else {
      actor.y = floorY;
      actor.vy = 0;
      actor.onGround = true;
    }
  }
  return actor;
}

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
  // Never spawn c-ruins directly over the red barn door!
  if (cameo.id === "c-rain") {
    // R. is already sheltering under the Wisteria Lotus Willow with his red umbrella open!
    return cameo.x;
  }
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
    c.isWalking = speedPx > 4.0;
    if (c.isWalking) {
      c.walkPhase = (c.walkPhase || 0) + (speedPx / 14.0) * dt;
    }
    // Real vertical gravity + terrace hop so cameos NEVER float off 192->208 steps!
    const floorGy = groundYAtFn(c.curX);
    if (floorGy !== null) {
      const curY = c.curY ?? floorGy;
      if (Math.abs(floorGy - curY) >= 6 && (c.onGround ?? true)) {
        c.vy = -132;
        c.onGround = false;
      }
      if (curY < floorGy - 0.5 || !(c.onGround ?? true)) {
        c.vy = Math.min(320, (c.vy || 0) + 580 * dt);
        c.curY = curY + c.vy * dt;
        if (c.curY >= floorGy) {
          c.curY = floorGy;
          c.vy = 0;
          c.onGround = true;
        }
      } else {
        c.curY = floorGy;
        c.vy = 0;
        c.onGround = true;
      }
    }
  };

  // Umbrella stays open until R. hands it over to Poppy (c.gifted), then smoothly lowers so she holds it!
  if (c.pose === "rain_umbrella" && c.phase !== "exit" && !c.gifted) {
    c.umbrellaProg = Math.min(1, (c.umbrellaProg || 0) + dt / 0.36);
  } else if (c.phase === "exit" || c.gifted) {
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

    // Shelter & comfort Poppy first under c-rain's umbrella (3.2s together) BEFORE handing over the spare!
    if (c.giftItem && !c.gifted) {
      const closeDist = Math.abs(p.x - c.curX);
      if (c.pose === "rain_umbrella") {
        if (closeDist < 62) {
          c.comfortTimer = (c.comfortTimer || 0) + dt;
          if (c.comfortTimer >= 3.2) {
            c.gifted = true;
            c.giftHandoffTimer = 0.001;
            c.whisper = "Here, keep the spare one for the walk ahead.";
            helpers?.onGiftItem?.(c);
          } else {
            c.whisper = "Come in close till the rain lets up.";
          }
        }
      } else if (closeDist < 78) {
        c.gifted = true;
        helpers?.onGiftItem?.(c);
      }
    }
    if ((c.giftHandoffTimer || 0) > 0 && c.giftHandoffTimer < 1.2) {
      c.giftHandoffTimer += dt;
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
      // Gentle personal-space adjustment:
      // - Under shared rain umbrella (c-rain): step IN closely (16-22px) so the tilted red canopy genuinely keeps Poppy dry!
      // - Elsewhere: keep >= 36px clean separation so R. never overshoots or clips Poppy.
      const rawDist = Math.abs(p.x - c.curX);
      if (c.pose === "rain_umbrella" && rawDist > 18 && rawDist < 92) {
        const towardDir = p.x >= c.curX ? 1 : -1;
        const shelterCand = c.curX + towardDir * Math.min(rawDist - 18, 56 * dt);
        const shelterGy = groundYAtFn(shelterCand);
        if (shelterGy !== null && Math.abs(shelterGy - (c.curY ?? c.y)) <= 22) {
          c.curX = shelterCand;
        }
      } else if (c.pose !== "rain_umbrella" && rawDist < 36) {
        const backDir = c.curX >= p.x ? 1 : -1;
        const nudgeCand = c.curX + backDir * Math.min(36 - rawDist, 54 * dt);
        const nudgeGy = groundYAtFn(nudgeCand);
        const edgeOk = groundYAtFn(nudgeCand + backDir * 8);
        if (nudgeGy !== null && edgeOk !== null && Math.abs(nudgeGy - (c.curY ?? c.y)) <= 22) {
          c.curX = nudgeCand;
          c.curY = (c.curY ?? nudgeGy) + (nudgeGy - (c.curY ?? nudgeGy)) * Math.min(1, dt * 12);
        }
      }
      if (!c.isWalking) {
        c.facing = p.x < c.curX ? -1 : 1;
        // R.'s Running Behind-the-Back Festival Ticket Secret when Poppy steps close!
        const closeDist = Math.abs(p.x - c.curX);
        c.secretFlinchTimer = Math.max(0, (c.secretFlinchTimer || 0) - dt);
        const wasHiding = Boolean(c.hidingSecret);
        c.hidingSecret = closeDist < 54 && c.pose !== "rain_umbrella";
        if (c.hidingSecret && !wasHiding) {
          c.secretFlinchTimer = 0.32;
        }
        if (c.hidingSecret && !c.secretTeased) {
          c.secretTeased = true;
          const secretLines = {
            "c-meadow": "Nothing behind my back. Look forward.",
            "c-bamboo": "Nope, not showing you that until the Wishing Tree.",
            "c-ruins": "Saved this dry in my jacket. Almost there.",
          };
          if (secretLines[c.id]) c.whisper = secretLines[c.id];
        }
      }
      recordSpeed();
      return;
    }

    // Poppy genuinely walked past his stay zone! Record adaptive memory & give a warm send-off line.
    const walkedFarPast = p.x > z.maxX + 42 || (c.id !== "c-rain" && p.x < z.minX - 96);
    if (walkedFarPast) {
      // Never lock out a gift cameo if Poppy runs ahead: adapt gracefully & still let her return for the charm.
      if (c.giftItem && !helpers?.hasItem?.(c.giftItem)) {
        helpers?.onMomentSkipped?.(c.id);
        c.facing = p.x < c.curX ? -1 : 1;
        c.whisper = "Hey, wait up. Forgot to give you this.";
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
