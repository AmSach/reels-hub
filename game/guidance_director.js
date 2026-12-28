// 5-Layer "Earn-It, Never-Stuck" Guidance Director & Anti-Softlock Watchdog for Her Garden 2D.
// Guarantees she must think, observe patterns, and earn every win - while making it mathematically
// impossible to ever stay stuck forever before reaching the Wishing Tree promposal.
//
// Layers:
//   L1 (0 fails, 0s): Diegetic world telegraph inside each mission (full 100% challenge).
//   L2 (12s idle in a 160px band): Gentle companion nudge or Guiding Songbird compass (full challenge).
//   L3 (2 fails or 28s on 1 beat): Tier-1 in-character observation clue naming WHAT to notice (full challenge).
//   L4 (4 fails or 55s on 1 beat): Tier-2 R. physical teamwork assist (~35% gentler execution, no ugly skip UI).
//   L5 (6 fails or 75s on 1 beat): Tier-3 heroic story rescue advancing ONLY the stuck beat cleanly.

export const MISSION_GUIDANCE_BANK = {
  note01: {
    tier1: "Wait for the crow to caw, then jump right when it dips low.",
    tier2: "I whistled it lower. Jump when it swoops over the stone.",
    tier3: "Wind blew Note 01 right off its claws toward you.",
  },
  kite: {
    tier1: "Skip rings that cross my kite line so our strings don't tangle.",
    tier2: "I reeled my string in shorter so you have more sky.",
    tier3: "A warm gust lifted both kites clear.",
  },
  bridge: {
    tier1: "The planks glow amber right before they crack. Jump past those.",
    tier2: "Tossed a rope across the gap so you have something to grab.",
    tier3: "Got your wrist. Pulling you up onto the cliff.",
  },
  cart: {
    tier1: "Wind spun the wooden sign. Check the chalk arrow on the dirt below it.",
    tier2: "Leaning out to steady the cart. Listen for my callouts.",
    tier3: "Hold on, cutting through the hay bale onto the mill track.",
  },
  fireflies: {
    tier1: "Tag the three swarms in the bell order: Gold, Rose, then Mint.",
    tier2: "Holding my lantern out to slow the swarms down.",
    tier3: "The last fireflies followed the lantern in.",
  },
  rain_dance: {
    tier1: "Watch the four puddles. Whichever one shimmers gold is next.",
    tier2: "I'll count the steps out loud with you.",
    tier3: "Caught you on that slip and turned it into the dip.",
  },
  stone_duel: {
    tier1: "Check the wind flag: Slate for calm, Sun for tailwind, Jade for crosswind.",
    tier2: "Use my flattest stone and release in the gold band.",
    tier3: "Mine skipped into a lilypad. Round's yours.",
  },
  market: {
    tier1: "Wait till the lamp dims so the goldfish swim near the top.",
    tier2: "Doubled up the paper scoop so it lasts longer.",
    tier3: "The stall keeper slipped an extra fish into our bowl.",
  },
  tea: {
    tier1: "That goose only chases runners. Walk slowly past it.",
    tier2: "Tossed a biscuit to distract the goose. Keep the tray steady.",
    tier3: "Got the last cup to the table together.",
  },
  fog: {
    tier1: "Those blue lights loop you around. Follow my whistle instead.",
    tier2: "Whistling louder and dropping lantern petals on the real path.",
    tier3: "Found you through the mist. Follow my lantern.",
  },
  tower: {
    tier1: "The minute hand is flat on top. Hop on at nine o'clock.",
    tier2: "Wedged the gear so the hand pauses at each stop.",
    tier3: "Lowered the lift basket. Hop in beside me.",
  },
  coop: {
    tier1: "Stay right beside me and move together.",
    tier2: "Stay on my side of the path.",
    tier3: "Made it through.",
  },
  ice: {
    tier1: "Standing upright cracks thin ice. Stay low and crawl.",
    tier2: "Slid my broom halfway out. Crawl over and grab it.",
    tier3: "Hooked the scarf around a pine branch. Pull once.",
  },
  barkus: {
    tier1: "Throw while he pauses to shake snow off. Gold snowballs hit twice as hard.",
    tier2: "Keeping his eyes on my broom and kicking snowballs your way.",
    tier3: "He tripped in the snowbank. Hit him with one more.",
  },
};

function ensureMemoryBucket(stats) {
  if (!stats.memory) stats.memory = {};
  if (!stats.memory.fails) stats.memory.fails = {};
  if (!stats.memory.hintsUsed) stats.memory.hintsUsed = {};
  if (!stats.memory.beatsCleared) stats.memory.beatsCleared = {};
  if (!Array.isArray(stats.memory.festivalLights)) stats.memory.festivalLights = [];
  return stats.memory;
}

export function recordMissionFail(stats, missionId) {
  // Step 1: Increment persistent fail counter for this specific mission so adaptive hints & finale pride work.
  const mem = ensureMemoryBucket(stats);
  const nextCount = Number(mem.fails[missionId] || 0) + 1;
  mem.fails[missionId] = nextCount;
  return nextCount;
}

export function recordBeatCleared(stats, missionId, beatIndex) {
  // Step 1: Persist highest beat cleared so taking a breather [ESC] never wipes earned progress.
  const mem = ensureMemoryBucket(stats);
  const prev = Number(mem.beatsCleared[missionId] || 1);
  if (beatIndex > prev) mem.beatsCleared[missionId] = beatIndex;
  return mem.beatsCleared[missionId];
}

export function getSavedBeat(stats, missionId) {
  const mem = ensureMemoryBucket(stats);
  return Math.max(1, Number(mem.beatsCleared[missionId] || 1));
}

export function evaluateGuidanceLadder(stats, missionId, beatElapsedSec, currentLocalTier = 0) {
  // Step 1: Compute effective assistance tier from fail count OR single-beat stall duration.
  const mem = ensureMemoryBucket(stats);
  const failCount = Number(mem.fails[missionId] || 0);
  let targetTier = currentLocalTier;
  if (failCount >= 6 || beatElapsedSec >= 75.0) {
    targetTier = Math.max(targetTier, 3);
  } else if (failCount >= 4 || beatElapsedSec >= 55.0) {
    targetTier = Math.max(targetTier, 2);
  } else if (failCount >= 2 || beatElapsedSec >= 28.0) {
    targetTier = Math.max(targetTier, 1);
  }

  // Step 2: Surface the newly unlocked tier message exactly once per tier upgrade.
  const upgraded = targetTier > currentLocalTier;
  if (upgraded) {
    mem.hintsUsed[missionId] = Math.max(Number(mem.hintsUsed[missionId] || 0), targetTier);
  }
  const lines = MISSION_GUIDANCE_BANK[missionId] || {};
  const message = targetTier === 3
    ? (lines.tier3 || "Hold on, let's get past this part together.")
    : targetTier === 2
      ? (lines.tier2 || "Here, let me help with this half.")
      : targetTier === 1
        ? (lines.tier1 || "Watch the pattern right before moving.")
        : "";

  return {
    tier: targetTier,
    upgraded,
    shouldHint: upgraded && targetTier === 1,
    shouldAssist: targetTier >= 2,
    assistJustStarted: upgraded && targetTier === 2,
    shouldStorySave: upgraded && targetTier === 3,
    message,
    failCount,
  };
}

export function getEffortCelebrationLine(stats, missionId, heroName = "R.") {
  // Step 1: Tailor R.'s celebration dialogue so hard-won victories feel deeply earned.
  const mem = ensureMemoryBucket(stats);
  const failCount = Number(mem.fails[missionId] || 0);
  void heroName;
  if (failCount === 0) {
    return {
      hardEarned: false,
      line: "First try? Seriously? Okay, rude.",
    };
  }
  if (failCount >= 3) {
    return {
      hardEarned: true,
      line: "Okay, fair, you did not give up on that one.",
    };
  }
  return {
    hardEarned: false,
    line: "Okay you made that look way too easy.",
  };
}

export function getHardestEarnedCallback(stats) {
  // Step 1: Pick her grittiest mission for R.'s personalized Wishing Tree appreciation line.
  const mem = ensureMemoryBucket(stats);
  const labels = {
    bridge: "that collapsing canyon bridge",
    kite: "those tangling ridge kites",
    cart: "the orchard's runaway cider cart",
    fireflies: "the bamboo firefly swarm",
    rain_dance: "our puddle waltz in the rain",
    tea: "the teahouse's festival tea run",
    fog: "the silver fog in the ruins",
    tower: "the starlight clocktower gears",
    ice: "pulling me out of the frozen lake",
    barkus: "getting past Barkus on the snow pass",
  };
  let bestId = null;
  let bestFails = 0;
  for (const [id, count] of Object.entries(mem.fails || {})) {
    if (Number(count) > bestFails && labels[id]) {
      bestFails = Number(count);
      bestId = id;
    }
  }
  if (bestId && bestFails >= 2) {
    return `Even when ${labels[bestId]} took ${bestFails} tries, you never gave up.`;
  }
  return "Even when the walk got rough, you stayed right beside me.";
}

export function createIdleCompass() {
  return {
    anchorX: 152,
    stillTimer: 0,
    nudgeCooldown: 0,
    pulseTimer: 0,
  };
}

export function stepIdleCompass(compass, dt, playerX, isBusy, progressTick = false) {
  // Step 1: Reset idle tracker immediately whenever she walks >160px or triggers any mission/cutscene.
  if (!compass) return { shouldNudge: false, pulseAlpha: 0 };
  compass.nudgeCooldown = Math.max(0, compass.nudgeCooldown - dt);
  compass.pulseTimer = Math.max(0, compass.pulseTimer - dt);
  if (isBusy || progressTick || Math.abs(playerX - compass.anchorX) > 160) {
    compass.anchorX = playerX;
    compass.stillTimer = 0;
    return { shouldNudge: false, pulseAlpha: compass.pulseTimer > 0 ? Math.min(1, compass.pulseTimer) : 0 };
  }

  // Step 2: After 12s circling one small spot, fire a gentle compass nudge without spoiling any puzzle.
  compass.stillTimer += dt;
  if (compass.stillTimer >= 12.0 && compass.nudgeCooldown <= 0) {
    compass.stillTimer = 0;
    compass.nudgeCooldown = 22.0;
    compass.pulseTimer = 4.5;
    return { shouldNudge: true, pulseAlpha: 1.0 };
  }
  return {
    shouldNudge: false,
    pulseAlpha: compass.pulseTimer > 0 ? 0.45 + 0.45 * Math.sin(compass.pulseTimer * 6.0) : 0,
  };
}

export function guardActorBounds(actor, safeX, safeY, minX = 0, maxX = 16800, maxFloorY = 266) {
  // Step 1: Anti-softlock physics sanitizer preventing NaN drift or falling below floor.
  if (!actor) return false;
  const badCoords =
    !Number.isFinite(actor.x)
    || !Number.isFinite(actor.y)
    || !Number.isFinite(actor.vx ?? 0)
    || !Number.isFinite(actor.vy ?? 0)
    || actor.y > maxFloorY;
  if (badCoords) {
    actor.x = Math.max(minX, Math.min(maxX, safeX));
    actor.y = safeY;
    actor.vx = 0;
    actor.vy = 0;
    actor.onGround = true;
    return true;
  }
  if (actor.x < minX) {
    actor.x = minX;
    if (actor.vx < 0) actor.vx = 0;
  } else if (actor.x > maxX) {
    actor.x = maxX;
    if (actor.vx > 0) actor.vx = 0;
  }
  return false;
}
