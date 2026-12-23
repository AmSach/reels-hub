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
    tier1: "Wait for the crow to caw first - right after it caws, it swoops low enough to jump!",
    tier2: "I whistled it lower for you! Jump right when it dips over the stone.",
    tier3: "Gotcha! The gust blew Note 01 straight off its talons toward your hands!",
  },
  kite: {
    tier1: "Skip rings that cross my kite line - keeping our strings apart beats chasing every ring!",
    tier2: "I reeled my kite string in shorter so you have wide open sky!",
    tier3: "Warm valley thermal caught both kites and lifted them right into the clear!",
  },
  bridge: {
    tier1: "Watch the planks glow warm amber half a second before they crack - jump past the glowing ones!",
    tier2: "Tossed a knotted golden guide-rope across the gap so your footing holds!",
    tier3: "Caught your wrist! Pulling you straight up onto the east cliff!",
  },
  cart: {
    tier1: "The wind spun that wooden sign - check the white chalk arrow painted on the dirt below it!",
    tier2: "Leaning out the side to steady our wheels - listen for my early lane callouts!",
    tier3: "Hang on! Plucked us right through the hay bale onto the mill track!",
  },
  fireflies: {
    tier1: "Tag the three mini-swarms in the exact color order of the bamboo bells: Gold, Rose, then Mint!",
    tier2: "Holding my lantern mid-pond to slow the swarms down and keep tagged colors locked!",
    tier3: "The last fireflies recognized our lantern and swirled right in together!",
  },
  rain_dance: {
    tier1: "Watch the four rain puddles around our boots - whichever puddle gleams gold tells you the next step!",
    tier2: "I'll count the steps out loud with you - take your time on the beat!",
    tier3: "Caught your waist on that slip and turned it straight into our final waltz dip!",
  },
  stone_duel: {
    tier1: "Check the wind flag on the far bank: Slate for calm air, Sun Pebble for tailwind, Jade for crosswind!",
    tier2: "Tossing you my flattest river stone - release right in the gold band!",
    tier3: "Whoops, my pebble skipped sideways into a lilypad - round goes to you!",
  },
  market: {
    tier1: "Wait until the hanging stall lantern dims - the goldfish swim right to the surface so your scoop stays dry!",
    tier2: "Doubled up the paper scoop for you so it holds twice as long in the water!",
    tier3: "The stall keeper slipped an extra festival prize fish straight into our bowl!",
  },
  tea: {
    tier1: "That white goose only chases runners! Let go of sprint and walk calmly past so it bows.",
    tier2: "Tossed a biscuit beside the path to distract the goose and steadied your tray!",
    tier3: "Caught the last saucer together right at the Elders' table!",
  },
  fog: {
    tier1: "Those cyan wisps lead into loops! Ignore the blue lights and follow the warm gold rings of my whistle.",
    tier2: "Whistling twice as fast and drifting golden lantern petals straight into the true path!",
    tier3: "Found you through the cedar mist! Follow my lantern beam right ahead!",
  },
  tower: {
    tier1: "The giant brass minute hand is flat on top - hop onto it at nine o'clock and ride it up!",
    tier2: "Wedged the gear brake so the clock hand pauses at each stop for an easy jump!",
    tier3: "Lowered the brass counterweight lift basket - hop in and ride up beside me!",
  },
  coop: {
    tier1: "That gold rooster jukes solo grabs! Herd him toward me so we corner him together!",
    tier2: "Spread my coat wide by the hay bale - chase him anywhere near my side!",
    tier3: "He tried vaulting my head and landed straight in our arms!",
  },
  ice: {
    tier1: "Walking upright cracks thin ice! Hold [S] to lie flat and belly-crawl so the ice holds your weight.",
    tier2: "Slid my wooden broom halfway across the ice - crawl halfway and grab the handle [E]!",
    tier3: "Hooked the long crimson scarf around a pine branch so one pull brings me right out!",
  },
  barkus: {
    tier1: "Watch when Barkus stops to shake snow off his fur - his golden rim means double damage!",
    tier2: "Keeping his eyes locked on my broom longer and kicking loose snowballs right beside your boots!",
    tier3: "Barkus tripped over the stolen satchel strap - toss one last snowball to pop it free!",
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
    ? (lines.tier3 || "Hold tight - let's clear this step together!")
    : targetTier === 2
      ? (lines.tier2 || "Here, let me take half of this with you!")
      : targetTier === 1
        ? (lines.tier1 || "Watch the pattern closely right before moving!")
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
      line: "First try?! Okay, show-off, leave a little glory for me.",
    };
  }
  if (failCount >= 3) {
    return {
      hardEarned: true,
      line: "You did NOT give up on that. Figured it out and nailed it - all you.",
    };
  }
  return {
    hardEarned: false,
    line: "Once you spotted the trick, you made that look effortless.",
  };
}

export function getHardestEarnedCallback(stats) {
  // Step 1: Pick her grittiest mission for R.'s personalized Wishing Tree appreciation line.
  const mem = ensureMemoryBucket(stats);
  const labels = {
    bridge: "that collapsing canyon bridge",
    kite: "those tangling ridge kites",
    cart: "Granny Wen's runaway cider cart",
    fireflies: "the bamboo firefly swarm",
    rain_dance: "our puddle waltz in the rain",
    tea: "Auntie Mei's festival tea run",
    fog: "the silver fog in the ruins",
    tower: "the starlight clocktower gears",
    coop: "Govind's stubborn barn rooster",
    ice: "pulling me out of the frozen lake",
    barkus: "winning my satchel back from Barkus",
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
    return `Even when ${labels[bestId]} pushed back ${bestFails} times, you thought it through and never quit.`;
  }
  return "Every time tonight went off the rails, you stepped right in beside me and turned it around.";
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
  const badCoords = !Number.isFinite(actor.x) || !Number.isFinite(actor.y) || actor.y > maxFloorY;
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
