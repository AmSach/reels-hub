// Unified Playable 14 Bridging Story Cutscenes Director (BR-01 through BR-14).
// Frames every act transition and major mission with an 8.5s-13.5s 3-shot playable cutscene:
//   - Eased 14px letterbox bars (cubic ease-in and ease-out)
//   - Smooth camera target panning across two-person blocking on verified solid ground
//   - Handcrafted 16-bit props using the locked 48-color master palette (#1b1224 outlines)
//   - One-shot procedural audio cues per shot and polite [E / SPACE] SKIP after 2.2s
//   - Persisted in runtime.stats.memory.bridgesSeen so no bridge ever replays uninvited.

import {
  CRUMBLING_BRIDGES,
  FOREVER_PIER_X0,
  FOREVER_PIER_X1,
  groundYAt,
  waterZoneAt,
} from "./level.js";
import { resolveSupportSurface } from "./physics_guard.js";
import {
  createKiteEntity,
  createWindField,
  drawKiteEntity,
  stepKiteEntity,
  stepWindField,
} from "./world_entities.js";

const PIER_DECK_RANGE = { x0: FOREVER_PIER_X0, x1: FOREVER_PIER_X1, y: 192 };

function getBridgeSupport(worldX, refY = 192) {
  // Step 1: Single ground/pier/bridge/water resolver so no story bridge actor ever floats dry over water or void.
  return resolveSupportSurface(worldX, refY, groundYAt, waterZoneAt, PIER_DECK_RANGE, CRUMBLING_BRIDGES);
}

function isDryOrPier(worldX, refY = 192) {
  const sup = getBridgeSupport(worldX, refY);
  return sup.kind === "ground" || sup.kind === "pier";
}

const BRIDGE_PALETTE = {
  inkDeep: "#1b1224",
  inkPlum: "#2c1b33",
  inkIndigo: "#19213c",
  skyPeriwinkle: "#8ca3d1",
  skyCoral: "#ea9482",
  skyPeach: "#f8be95",
  skyCream: "#fce4bc",
  cloudLit: "#fff4e2",
  stoneShadow: "#4c4d66",
  stoneMid: "#767691",
  stoneLit: "#a6a5ba",
  woodDark: "#4f2e2b",
  woodMid: "#864f3b",
  waterFoam: "#c9ebf2",
  sakuraMid: "#db80a2",
  sakuraLit: "#f8bcc8",
  poppyRed: "#d83e3b",
  poppyCoral: "#f26b4a",
  goldAmber: "#e59638",
  goldGlow: "#fad672",
  creamPaper: "#f7ecd8",
  grassLit: "#78b853",
};

// Step 1: Helper functions for reading mission completion state safely across runtime and world_memory.
function hasFestivalLight(runtime, lightId) {
  const lights = runtime?.stats?.memory?.festivalLights;
  return Array.isArray(lights) && lights.includes(lightId);
}

function isBridgeRunDone(runtime) {
  return Boolean(runtime?.coopMoments?.bridge?.done || hasFestivalLight(runtime, "bridge"));
}

function isCiderCartWon(runtime) {
  const items = runtime?.stats?.items || {};
  const beatsCleared = runtime?.stats?.memory?.beatsCleared || {};
  return Boolean(
    runtime?.cartWon
    || hasFestivalLight(runtime, "cart")
    || Number(beatsCleared.cart || 0) >= 3
    || Number(items.festival_cider || 0) >= 1
    || runtime?.stats?.sidequestsDone?.has?.("sq-cider")
  );
}

function isFireflySwarmWon(runtime) {
  return Boolean(runtime?.stats?.chaseWon || runtime?.chase?.won || hasFestivalLight(runtime, "fireflies"));
}

function isTeaRelayDone(runtime) {
  return Boolean(runtime?.coopMoments?.tea?.done || hasFestivalLight(runtime, "tea_elders"));
}

function isFogForestCleared(runtime) {
  const beatsCleared = runtime?.stats?.memory?.beatsCleared || {};
  return Boolean(hasFestivalLight(runtime, "fog_reunion") || Number(beatsCleared.fog || 0) >= 3);
}

function isFogTrailWon(runtime) {
  return isFogForestCleared(runtime);
}

function isClocktowerWon(runtime) {
  const beatsCleared = runtime?.stats?.memory?.beatsCleared || {};
  return Boolean(hasFestivalLight(runtime, "clocktower") || Number(beatsCleared.tower || 0) >= 3);
}

function isSkyLanternBossCleared(runtime) {
  return Boolean(runtime?.boss?.defeated);
}

function isBarnCoopWon(_runtime) {
  return false;
}

function isFrozenLakeCleared(runtime) {
  const beatsCleared = runtime?.stats?.memory?.beatsCleared || {};
  return Boolean(hasFestivalLight(runtime, "ice_rescue") || Number(beatsCleared.ice || 0) >= 3);
}

function isDogBossCleared(runtime) {
  return Boolean(runtime?.dogBoss?.defeated || runtime?.stats?.memory?.barkusBefriended);
}

// Step 2: Canonical 14 bridge groups (BR-01 .. BR-14) with pre/post act handoffs on 100% grounded coordinates.
export const STORY_BRIDGES = [
  {
    id: "BR-01",
    bridgeGroup: "BR-01",
    title: "WINDMILL RIDGE",
    minX: 1804,
    maxX: 1888,
    heroX: 1824,
    heroY: 192,
    heroFacing: 1,
    propKind: "valley_overlook_kites",
    duration: 9.2,
    checkPrecondition: () => true,
    shots: [
      {
        from: 0.0,
        to: 3.0,
        focusX: 1820,
        heroX0: 1812,
        heroX1: 1826,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 0,
        speaker: "hero",
        line: "Whoa, wind picks up fast up here.",
      },
      {
        from: 3.0,
        to: 6.1,
        focusX: 1848,
        heroX0: 1826,
        heroX1: 1832,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "poppy",
        line: "Oh, we're definitely flying those.",
      },
      {
        from: 6.1,
        to: 9.2,
        focusX: 1834,
        heroX0: 1832,
        heroX1: 1840,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "wind",
        speaker: "hero",
        line: "Okay, bet you tangle yours first.",
      },
    ],
  },
  {
    id: "BR-02a",
    bridgeGroup: "BR-02",
    title: "ROTTEN CANYON TIMBERS",
    minX: 3384,
    maxX: 3418,
    heroX: 3398,
    heroY: 192,
    heroFacing: 1,
    propKind: "rotten_plank_dust",
    duration: 6.4,
    checkPrecondition: (runtime) => !isBridgeRunDone(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.2,
        focusX: 3398,
        heroX0: 3388,
        heroX1: 3398,
        heroFacing: 1,
        heroFrame: 4,
        sfx: "bridgeCrack",
        speaker: "hero",
        line: "Half these planks look chewed through.",
      },
      {
        from: 3.2,
        to: 6.4,
        focusX: 3408,
        heroX0: 3398,
        heroX1: 3400,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "poppy",
        line: "Stop kicking them then. Go, I'm behind you.",
      },
    ],
  },
  {
    id: "BR-03a",
    bridgeGroup: "BR-03",
    title: "THE SNAPPED WHEEL-CHOCK",
    minX: 3868,
    maxX: 3948,
    heroX: 3890,
    heroY: 192,
    heroFacing: 1,
    propKind: "snapped_wheel_chock",
    duration: 6.6,
    checkPrecondition: (runtime) => !isCiderCartWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.3,
        focusX: 3888,
        heroX0: 3878,
        heroX1: 3890,
        heroFacing: 1,
        heroFrame: 4,
        sfx: "bridgeCrack",
        speaker: "Orchard Granny",
        speakerX: 3908,
        speakerY: 192,
        line: "Wheel-block just cracked.",
      },
      {
        from: 3.3,
        to: 6.6,
        focusX: 3894,
        heroX0: 3890,
        heroX1: 3894,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "hero",
        line: "Hop the back board before the barrels go.",
      },
    ],
  },
  {
    id: "BR-03b",
    bridgeGroup: "BR-03",
    title: "ONE STEAMING CIDER MUG",
    minX: 4326,
    maxX: 4376,
    heroX: 4312,
    heroY: 192,
    heroFacing: -1,
    propKind: "shared_cider_mug",
    duration: 8.4,
    checkPrecondition: (runtime) => isCiderCartWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 2.8,
        focusX: 4318,
        heroX0: 4310,
        heroX1: 4316,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "mugClink",
        speaker: "hero",
        line: "Glad we made it down in one piece. Mug's still hot.",
      },
      {
        from: 2.8,
        to: 5.6,
        focusX: 4314,
        heroX0: 4316,
        heroX1: 4314,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "poppy",
        line: "You smell like crushed apples.",
      },
      {
        from: 5.6,
        to: 8.4,
        focusX: 4334,
        heroX0: 4314,
        heroX1: 4320,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "hero",
        line: "Good run. Bamboo path's right past the pond.",
      },
    ],
  },
  {
    id: "BR-04a",
    bridgeGroup: "BR-04",
    title: "DARK BAMBOO LANE",
    minX: 5436,
    maxX: 5544,
    heroX: 5466,
    heroY: 208,
    heroFacing: -1,
    propKind: "unlit_street_lantern",
    duration: 6.6,
    checkPrecondition: (runtime) => !isFireflySwarmWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.3,
        focusX: 5462,
        heroX0: 5452,
        heroX1: 5466,
        heroFacing: 1,
        heroFrame: 0,
        speaker: "poppy",
        line: "Every lamp on this street is out.",
      },
      {
        from: 3.3,
        to: 6.6,
        focusX: 5472,
        heroX0: 5466,
        heroX1: 5470,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 1,
        speaker: "hero",
        line: "Yeah, whole lane went dark. Ring those three bells over there, it wakes the lanterns up.",
      },
    ],
  },
  {
    id: "BR-04b",
    bridgeGroup: "BR-04",
    title: "BAMBOO STREET LIGHTS",
    minX: 6560,
    maxX: 6692,
    heroX: 6624,
    heroY: 192,
    heroFacing: 1,
    propKind: "firefly_street_ignite",
    duration: 7.4,
    skippableAfter: 0.9,
    checkPrecondition: (runtime) => isFireflySwarmWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 2.8,
        focusX: 6648,
        heroX0: 6620,
        heroX1: 6624,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "lantern",
        speaker: "poppy",
        line: "Look up. One by one.",
      },
      {
        from: 2.8,
        to: 5.4,
        focusX: 6648,
        heroX0: 6624,
        heroX1: 6624,
        heroFacing: 1,
        heroFrame: 0,
        duetCell: [4, 2],
        duetOwnsPoppy: true,
        sfx: "bell",
        bellNote: 3,
        speaker: "hero",
        line: "Hold still a sec, bamboo leaf in your hair.",
      },
      {
        from: 5.4,
        to: 7.4,
        focusX: 6648,
        heroX0: 6624,
        heroX1: 6624,
        heroFacing: 1,
        heroFrame: 3,
        speaker: "hero",
        line: "Whole street's glowing now. Catch your breath and go on ahead.",
      },
    ],
  },
  {
    id: "BR-05a",
    bridgeGroup: "BR-05",
    title: "CAUGHT IN THE MONSOON",
    minX: 7980,
    maxX: 8084,
    heroX: 8022,
    heroY: 192,
    heroFacing: -1,
    propKind: "red_umbrella_open",
    duration: 9.2,
    checkPrecondition: () => true,
    shots: [
      {
        from: 0.0,
        to: 3.0,
        focusX: 8012,
        heroX0: 8044,
        heroX1: 8022,
        heroFacing: -1,
        heroFrame: 5,
        sfx: "umbrella",
        speaker: "hero",
        line: "Get under before it pours.",
      },
      {
        from: 3.0,
        to: 6.1,
        focusX: 8016,
        heroX0: 8022,
        heroX1: 8022,
        heroFacing: -1,
        heroFrame: 5,
        speaker: "poppy",
        line: "Your whole left shoulder's soaked.",
      },
      {
        from: 6.1,
        to: 9.2,
        focusX: 8032,
        heroX0: 8022,
        heroX1: 8022,
        heroFacing: -1,
        heroFrame: 5,
        speaker: "hero",
        line: "Already wet. Come on.",
      },
    ],
  },
  {
    id: "BR-06",
    bridgeGroup: "BR-06",
    title: "OUTSIDE THE NIGHT MARKET",
    minX: 9788,
    maxX: 9852,
    heroX: 9818,
    heroY: 208,
    heroFacing: -1,
    propKind: "none",
    duration: 9.0,
    checkPrecondition: () => true,
    shots: [
      {
        from: 0.0,
        to: 3.0,
        focusX: 9816,
        heroX0: 9810,
        heroX1: 9818,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "poppy",
        line: "Trying to clear out the whole market?",
      },
      {
        from: 3.0,
        to: 6.0,
        focusX: 9822,
        heroX0: 9818,
        heroX1: 9818,
        heroFacing: 1,
        heroFrame: 6,
        speaker: "hero",
        line: "Hey, I'm only grabbing the good stuff.",
      },
      {
        from: 6.0,
        to: 9.0,
        focusX: 9836,
        heroX0: 9818,
        heroX1: 9826,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "poppy",
        line: "Sure you are. Come on.",
      },
    ],
  },
  {
    id: "BR-09",
    bridgeGroup: "BR-09",
    title: "THE RUNAWAY LANTERN & CLOCKTOWER",
    minX: 12692,
    maxX: 12776,
    heroX: 12724,
    heroY: 208,
    heroFacing: -1,
    propKind: "runaway_baby_lantern",
    duration: 9.4,
    checkPrecondition: (runtime) => !isClocktowerWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.1,
        focusX: 12712,
        heroX0: 12708,
        heroX1: 12720,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "poppy",
        line: "Little paper lantern went right past the dial.",
      },
      {
        from: 3.1,
        to: 6.3,
        focusX: 12724,
        heroX0: 12720,
        heroX1: 12724,
        heroFacing: 1,
        heroFrame: 0,
        speaker: "hero",
        line: "Locked shut. Guess we're climbing.",
      },
      {
        from: 6.3,
        to: 9.4,
        focusX: 12724,
        heroX0: 12724,
        heroX1: 12726,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 4,
        speaker: "hero",
        line: "Step on my hands, I'll lift you up.",
      },
    ],
  },
  {
    id: "BR-11",
    bridgeGroup: "BR-11",
    title: "MIRROR LAKE SHORE",
    minX: 14156,
    maxX: 14232,
    heroX: 14178,
    heroY: 208,
    heroFacing: -1,
    propKind: "thin_ice_test",
    duration: 9.0,
    checkPrecondition: (runtime) => !isFrozenLakeCleared(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.0,
        focusX: 14174,
        heroX0: 14168,
        heroX1: 14178,
        heroFacing: 1,
        heroFrame: 4,
        sfx: "bell",
        bellNote: 3,
        speaker: "hero",
        line: "Frozen all the way across.",
      },
      {
        from: 3.0,
        to: 6.0,
        focusX: 14184,
        heroX0: 14178,
        heroX1: 14180,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "poppy",
        line: "If we break through, I'm blaming you.",
      },
      {
        from: 6.0,
        to: 9.0,
        focusX: 14176,
        heroX0: 14180,
        heroX1: 14176,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "hero",
        line: "Fair enough. Take my hand.",
      },
    ],
  },
  {
    id: "BR-12",
    bridgeGroup: "BR-12",
    title: "THE MACARON TRUCE WITH BARKUS",
    minX: 15180,
    maxX: 15820,
    heroX: 15462,
    heroY: 192,
    heroFacing: -1,
    propKind: "barkus_macaron_truce",
    duration: 10.2,
    checkPrecondition: (runtime) => Boolean(
      runtime?.dogBoss?.defeated
      && runtime?.dogBoss?.befriended
      && (runtime?.dogBoss?.treatAnimT || 0) <= 0.1
      && runtime?.stats?.memory?.barkusBefriended
      && !runtime?.dogBoss?.active
    ),
    shots: [
      {
        from: 0.0,
        to: 3.4,
        focusX: 15456,
        heroX0: 15454,
        heroX1: 15462,
        heroFacing: -1,
        heroFrame: 0,
        duetCell: [5, 7],
        sfx: "pet",
        speaker: "poppy",
        line: "Guess he was just cold and hungry. Ate that macaron in one bite.",
      },
      {
        from: 3.4,
        to: 6.8,
        focusX: 15466,
        heroX0: 15462,
        heroX1: 15466,
        heroFacing: -1,
        heroFrame: 6,
        duetCell: [5, 8],
        speaker: "hero",
        line: "Less scary once you feed him, huh?",
      },
      {
        from: 6.8,
        to: 10.2,
        focusX: 15482,
        heroX0: 15466,
        heroX1: 15476,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "hero",
        line: "Just past the lights.",
      },
    ],
  },
  {
    id: "BR-13",
    bridgeGroup: "BR-13",
    title: "QUIET WALK TO THE TREE",
    minX: 15880,
    maxX: 16210,
    heroX: 15940,
    heroY: 192,
    heroFacing: 1,
    propKind: "wishing_tree_hush",
    duration: 18.4,
    checkPrecondition: (runtime) => isDogBossCleared(runtime) && !Boolean(runtime?.stats?.finaleShown),
    shots: [
      {
        from: 0.0,
        to: 4.6,
        focusX: 15968,
        heroX0: 15940,
        heroX1: 16006,
        walkTogether: true,
        heroFacing: 1,
        heroFrame: 1,
        sfx: "bell",
        bellNote: 4,
        speaker: "poppy",
        line: "Got quiet out here.",
      },
      {
        from: 4.6,
        to: 9.2,
        focusX: 16034,
        heroX0: 16006,
        heroX1: 16072,
        walkTogether: true,
        heroFacing: 1,
        heroFrame: 2,
        sfx: "lantern",
        speaker: "hero",
        line: "Wait, look up. That's our lantern from the market.",
      },
      {
        from: 9.2,
        to: 13.8,
        focusX: 16108,
        heroX0: 16072,
        heroX1: 16144,
        walkTogether: true,
        heroFacing: 1,
        heroFrame: 1,
        speaker: "poppy",
        line: "You really couldn't just send a text, could you?",
      },
      {
        from: 13.8,
        to: 18.4,
        focusX: 16204,
        heroX0: 16144,
        heroX1: 16204,
        walkTogether: true,
        heroFacing: -1,
        heroFrame: 7,
        speaker: "hero",
        line: "Didn't feel like enough. Come under the tree.",
      },
    ],
  },
  {
    id: "BR-14",
    bridgeGroup: "BR-14",
    title: "ROSE-GOLD PRE-DAWN ON FOREVER PIER",
    minX: 16344,
    maxX: 16536,
    heroX: 16372,
    heroY: 192,
    heroFacing: 1,
    propKind: "forever_pier_dawn",
    duration: 11.0,
    checkPrecondition: (runtime) => Boolean(runtime?.stats?.finaleShown),
    shots: [
      {
        from: 0.0,
        to: 3.7,
        focusX: 16368,
        heroX0: 16358,
        heroX1: 16374,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "season",
        seasonIdx: 0,
        speaker: "poppy",
        line: "Sky's actually turning pink.",
      },
      {
        from: 3.7,
        to: 7.4,
        focusX: 16404,
        heroX0: 16374,
        heroX1: 16380,
        heroFacing: 1,
        heroFrame: 0,
        speaker: "hero",
        line: "Lantern's still out past the lamps.",
      },
      {
        from: 7.4,
        to: 11.0,
        focusX: 16384,
        heroX0: 16380,
        heroX1: 16382,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "hero",
        line: "Barkus passed right out. Stay as long as you want.",
      },
    ],
  },
];

// Step 3: Canonical 14-group lookup index so callers inspecting the 14 macro bridges have O(1) metadata.
export const STORY_BRIDGE_GROUPS = [
  "BR-01", "BR-02", "BR-03", "BR-04", "BR-05", "BR-06", "BR-07",
  "BR-09", "BR-10", "BR-11", "BR-12", "BR-13", "BR-14",
];

// Step 4: Check whether Poppy just crossed into an unseen story bridge trigger on solid outdoor terrain.
export function checkStoryBridgeTrigger(runtime) {
  if (!runtime || !runtime.player || !runtime.stats) return null;

  // Never interrupt an active indoor room, chapter, modal, rescue, boss fight, mid-air jump, or another cutscene!
  const isBusyScene = Boolean(
    runtime.titleOpen
    || runtime.opening
    || runtime.indoor
    || runtime.activeChapter
    || runtime.storyBridge
    || runtime.cutscene
    || runtime.specialCutscene
    || runtime.craftScene
    || runtime.chaseIntro
    || runtime.letter12Scene
    || runtime.deathSeq
    || runtime.modalOpen
    || runtime.spyglassView
    || runtime.rainDance?.active
    || runtime.stoneDuel?.active
    || runtime.coopMoments?.bridge?.active
    || runtime.coopMoments?.tea?.active
    || runtime.dogBoss?.active
    || runtime.boss?.active
    || !runtime.player.onGround
    || runtime.player.inWater
    || (runtime.player.dashTimer || 0) > 0
  );
  if (isBusyScene) return null;

  if (!runtime.stats.memory || typeof runtime.stats.memory !== "object") {
    runtime.stats.memory = { bridgesSeen: [] };
  }
  if (!Array.isArray(runtime.stats.memory.bridgesSeen)) {
    runtime.stats.memory.bridgesSeen = [];
  }
  const bridgesSeen = runtime.stats.memory.bridgesSeen;
  const playerX = Number(runtime.player.x || 0);

const SKIP_LOW_WEIGHT_BRIDGE_IDS = new Set([
  "BR-05b",
  "BR-07a",
  "BR-07b",
  "BR-10",
]);

  for (const definition of STORY_BRIDGES) {
    if (SKIP_LOW_WEIGHT_BRIDGE_IDS.has(definition.id)) continue;
    if (bridgesSeen.includes(definition.id)) continue;
    if (playerX < definition.minX || playerX > definition.maxX) continue;
    if (typeof definition.checkPrecondition === "function" && !definition.checkPrecondition(runtime)) {
      continue;
    }

    bridgesSeen.push(definition.id);
    const firstShot = definition.shots[0] || {};
    const targetMeetX = firstShot.heroX0 ?? definition.heroX;

    // Inherit ANY nearby live R. on screen so he NEVER teleports or pops in mid-frame!
    const vw = Number(runtime.virtualW || 480);
    const camXNow = typeof runtime.camX === "number" ? runtime.camX : null;
    const isOnScreen = (hx) => camXNow === null || (hx >= camXNow - 36 && hx <= camXNow + vw + 36);
    let liveHeroX = null;
    let liveHeroY = null;
    let liveHeroInWater = false;
    const captureLiveHero = (hx, hy, inWaterFlag = false) => {
      liveHeroX = hx;
      liveHeroY = Number.isFinite(hy) ? hy : null;
      liveHeroInWater = Boolean(inWaterFlag);
    };
    const cRain = Array.isArray(runtime.cameos) ? runtime.cameos.find((cm) => cm.id === "c-rain" && cm.active) : null;
    if (cRain && playerX >= 7950 && playerX <= 8340 && isOnScreen(cRain.curX ?? cRain.x)) {
      captureLiveHero(cRain.curX ?? cRain.x, cRain.curY ?? cRain.y, false);
    } else if (runtime.companionEntity?.active && Math.abs(runtime.companionEntity.x - playerX) < 380 && isOnScreen(runtime.companionEntity.x)) {
      captureLiveHero(runtime.companionEntity.x, runtime.companionEntity.y, runtime.companionEntity.inWater);
    } else if (runtime.openingHost?.active && Math.abs(runtime.openingHost.x - playerX) < 360 && isOnScreen(runtime.openingHost.x)) {
      captureLiveHero(runtime.openingHost.x, runtime.openingHost.y, false);
    } else {
      const activeCameo = Array.isArray(runtime.cameos)
        ? runtime.cameos.find((cm) => cm.active && Math.abs((cm.curX ?? cm.x) - playerX) < 320 && isOnScreen(cm.curX ?? cm.x))
        : null;
      if (activeCameo) {
        captureLiveHero(activeCameo.curX ?? activeCameo.x, activeCameo.curY ?? activeCameo.y, false);
      } else if (runtime.coopMoments?.handHold?.active && Math.abs(runtime.coopMoments.handHold.heroX - playerX) < 260 && isOnScreen(runtime.coopMoments.handHold.heroX)) {
        captureLiveHero(runtime.coopMoments.handHold.heroX, runtime.coopMoments.handHold.heroY, false);
      } else if (runtime.coopMoments?.bridge?.done && !runtime.coopMoments.bridge.exited && Math.abs(runtime.coopMoments.bridge.heroX - playerX) < 260 && isOnScreen(runtime.coopMoments.bridge.heroX)) {
        captureLiveHero(runtime.coopMoments.bridge.heroX, 192, false);
      } else if (runtime.coopMoments?.tea?.done && !runtime.coopMoments.tea.exited && Math.abs(runtime.coopMoments.tea.heroX - playerX) < 260 && isOnScreen(runtime.coopMoments.tea.heroX)) {
        captureLiveHero(runtime.coopMoments.tea.heroX, 192, false);
      }
    }

    // Clamp spawn/arrival strictly onto verified dry land, pier deck, or true swimming water (NEVER dry mid-air!).
    let startHeroX = liveHeroX ?? targetMeetX;
    if (liveHeroX !== null && Math.abs(liveHeroX - targetMeetX) > 135) {
      const sideDir = liveHeroX < targetMeetX ? -1 : 1;
      const closerX = targetMeetX + sideDir * 96;
      if (isDryOrPier(closerX, definition.heroY)) startHeroX = closerX;
    }
    const isDuetShot0 = Boolean(firstShot.duetOwnsPoppy);
    if (isDuetShot0) {
      startHeroX = isDryOrPier(targetMeetX, definition.heroY) ? targetMeetX : definition.heroX;
    } else if (definition.propKind === "firefly_street_ignite" && (liveHeroX === null || !isDryOrPier(liveHeroX, definition.heroY))) {
      // Strictly stay on Bamboo east bank (>= 6542), NEVER spawn at 6520 over Jade Pool water!
      const rawBambooX = Math.max(6542, (camXNow ?? 6490) + 18);
      startHeroX = isDryOrPier(rawBambooX, definition.heroY) ? rawBambooX : 6562;
      liveHeroY = null;
      liveHeroInWater = false;
    } else if (liveHeroX === null && camXNow !== null) {
      const leftBase = Math.round(camXNow - 28);
      const rightBase = Math.round(camXNow + vw + 28);
      const preferRight = Math.abs(rightBase - targetMeetX) < Math.abs(leftBase - targetMeetX);
      const findEdge = (fromRight) => {
        for (let off = 0; off <= 120; off += 12) {
          const cand = fromRight ? (rightBase + off) : Math.max(20, leftBase - off);
          if (Math.abs(cand - targetMeetX) <= 145 && isDryOrPier(cand, definition.heroY)) return cand;
        }
        return null;
      };
      const picked = findEdge(preferRight) ?? findEdge(!preferRight);
      if (picked !== null) startHeroX = picked;
      else startHeroX = isDryOrPier(targetMeetX, definition.heroY) ? targetMeetX : definition.heroX;
    }
    // Check real surface underneath startHeroX so R. NEVER gets assigned heroY=192 over water or empty sky!
    let startSupport = getBridgeSupport(startHeroX, liveHeroY ?? definition.heroY);
    if (startSupport.kind === "void" || (startSupport.kind === "water" && liveHeroX === null)) {
      // Find nearest verified dry bank/pier near targetMeetX.
      let dryFallback = targetMeetX;
      for (let off = 0; off <= 120; off += 6) {
        if (isDryOrPier(targetMeetX + off, definition.heroY)) { dryFallback = targetMeetX + off; break; }
        if (isDryOrPier(targetMeetX - off, definition.heroY)) { dryFallback = targetMeetX - off; break; }
      }
      startHeroX = dryFallback;
      startSupport = getBridgeSupport(startHeroX, definition.heroY);
      liveHeroY = null;
      liveHeroInWater = false;
    }
    const startInWater = startSupport.kind === "water";
    const startOnGround = !startInWater && (startSupport.y !== null) && (!Number.isFinite(liveHeroY) || liveHeroY >= startSupport.y - 2);
    const groundedY = startInWater
      ? (startSupport.surfaceY + 4)
      : (startOnGround ? startSupport.y : Math.min(liveHeroY, startSupport.y ?? definition.heroY));
    // Never force R. to march off-screen and delete himself after a story bridge!
    // Hand his exact (x, y) directly back to the persistent valley companion entity instead.
    const isOutroWalkOff = false;

    return {
      id: definition.id,
      bridgeGroup: definition.bridgeGroup,
      title: definition.title,
      t: 0,
      duration: definition.duration,
      letterbox: 0,
      camTargetX: firstShot.focusX ?? definition.heroX,
      shots: definition.shots,
      activeShot: firstShot,
      entryStartX: startHeroX,
      shotStartHeroX: startHeroX,
      heroX: startHeroX,
      heroY: groundedY,
      heroVy: 0,
      heroOnGround: startOnGround,
      heroInWater: startInWater,
      heroWaterSurfaceY: startInWater ? startSupport.surfaceY : null,
      heroFacing: firstShot.heroFacing ?? definition.heroFacing,
      heroFrame: firstShot.heroFrame ?? 0,
      heroWalking: false,
      heroWalkPhase: 0,
      propKind: definition.propKind,
      skippableAfter: typeof definition.skippableAfter === "number" ? definition.skippableAfter : 1.4,
      duetBlend: isDuetShot0 ? 1 : 0,
      triggeredShotIdx: -1,
      outroWalkOff: isOutroWalkOff,
      exitingWalk: false,
      exitWalkTimer: 0,
      done: false,
    };
  }
  return null;
}

export const checkStoryBridges = checkStoryBridgeTrigger;

// Step 5: Polite skip after 2.2s so players can breeze past dialogue without abrupt frame pops.
export function skipStoryBridge(bridgeState) {
  if (!bridgeState || bridgeState.done) return false;
  const minSkipTime = typeof bridgeState.skippableAfter === "number" ? bridgeState.skippableAfter : 1.4;
  if (bridgeState.t >= minSkipTime) {
    if (bridgeState.outroWalkOff && !bridgeState.exitingWalk) {
      bridgeState.exitingWalk = true;
      bridgeState.letterbox = 0;
      bridgeState.activeShot = null;
      return true;
    }
    bridgeState.done = true;
    return true;
  }
  return false;
}

function playBridgeShotAudio(shot, audio) {
  if (!shot || !shot.sfx || !audio) return;
  switch (shot.sfx) {
    case "bridgeCrack":
      audio.playBridgeCrack?.();
      break;
    case "mugClink":
      if (typeof audio.playMugClink === "function") audio.playMugClink();
      else audio.playSip?.();
      break;
    case "firework":
      audio.playFirework?.();
      break;
    case "bell":
      audio.playBell?.(shot.bellNote ?? 1);
      break;
    case "lantern":
      audio.playLantern?.(true);
      break;
    case "umbrella":
      audio.playUmbrellaOpen?.();
      break;
    case "wind":
      audio.playWind?.();
      break;
    case "pet":
      audio.playPet?.();
      break;
    case "whistle":
      if (typeof audio.playWhistle === "function") audio.playWhistle(0.45, 0.88);
      else audio.playBell?.(2);
      break;
    case "season":
      audio.playSeasonShift?.(shot.seasonIdx ?? 0);
      break;
    default:
      break;
  }
}

// Step 6: Advance active bridging cutscene timer, cubic letterbox easing, camera pan, grounded R. walk, and shot SFX.
export function stepStoryBridge(bridgeState, deltaSeconds, player, audio, helpers) {
  if (!bridgeState || bridgeState.done) return;
  const safeDelta = Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0));

  // Non-blocking walk-off phase: Poppy regains control immediately while R. walks cleanly off-screen east (zero vanish!).
  if (bridgeState.exitingWalk) {
    bridgeState.exitWalkTimer = (bridgeState.exitWalkTimer || 0) + safeDelta;
    bridgeState.letterbox = Math.max(0, (bridgeState.letterbox || 0) - safeDelta * 3.5);
    bridgeState.activeShot = null;
    const prevX = bridgeState.heroX;
    const prevGy = groundYAt(prevX) ?? bridgeState.heroY;
    const candX = prevX + 88 * safeDelta;
    const nextGy = groundYAt(candX);
    if (nextGy !== null && Math.abs(nextGy - prevGy) <= 26) {
      bridgeState.heroX = candX;
      if (Math.abs(nextGy - prevGy) >= 6 && (bridgeState.heroOnGround ?? true)) {
        bridgeState.heroVy = -132;
        bridgeState.heroOnGround = false;
      }
    }
    const floorY = groundYAt(bridgeState.heroX) ?? prevGy;
    if ((bridgeState.heroY ?? floorY) < floorY - 0.5 || !(bridgeState.heroOnGround ?? true)) {
      bridgeState.heroVy = Math.min(320, (bridgeState.heroVy || 0) + 580 * safeDelta);
      bridgeState.heroY = (bridgeState.heroY ?? floorY) + bridgeState.heroVy * safeDelta;
      if (bridgeState.heroY >= floorY) {
        bridgeState.heroY = floorY;
        bridgeState.heroVy = 0;
        bridgeState.heroOnGround = true;
      }
    } else {
      bridgeState.heroY = floorY;
    }
    const spd = safeDelta > 0 ? Math.abs(bridgeState.heroX - prevX) / safeDelta : 0;
    bridgeState.heroWalking = spd > 4.0;
    bridgeState.heroFacing = spd > 4.0 ? 1 : (player && player.x < bridgeState.heroX ? -1 : 1);
    if (bridgeState.heroWalking) {
      bridgeState.heroWalkPhase = (bridgeState.heroWalkPhase || 0) + (spd / 14.0) * safeDelta;
      bridgeState.heroFrame = Math.floor(bridgeState.heroWalkPhase) % 2 === 0 ? 1 : 2;
    } else {
      bridgeState.heroFrame = 3; // wave at water/cliff edge until off-screen!
    }
    const camX = Number(helpers?.camX ?? (player ? player.x - 240 : 0));
    const vw = Number(helpers?.virtualW ?? 480);
    if (bridgeState.heroX - camX > vw + 52 || bridgeState.heroX - camX < -52 || bridgeState.exitWalkTimer >= 4.2) {
      bridgeState.done = true;
    }
    return;
  }

  bridgeState.t += safeDelta;

  // Step 6a: Cubic ease-in over first 0.62s and smooth cubic ease-out over final 0.72s.
  const introDuration = 0.62;
  const outroDuration = 0.72;
  if (bridgeState.t < introDuration) {
    const introRatio = Math.max(0, Math.min(1, bridgeState.t / introDuration));
    bridgeState.letterbox = 1 - Math.pow(1 - introRatio, 3);
  } else if (bridgeState.t > bridgeState.duration - outroDuration) {
    const remainRatio = Math.max(0, Math.min(1, (bridgeState.duration - bridgeState.t) / outroDuration));
    bridgeState.letterbox = remainRatio * remainRatio * (3 - 2 * remainRatio);
  } else {
    bridgeState.letterbox = 1;
  }

  // Step 6b: Gently damp Poppy's horizontal drift so she rests safely on solid ground while watching.
  if (player && typeof player.vx === "number") {
    player.vx *= Math.pow(0.06, safeDelta);
    if (Math.abs(player.vx) < 1.5) player.vx = 0;
  }

  // Step 6c: Locate active shot and fire its procedural audio cue once.
  const shots = Array.isArray(bridgeState.shots) ? bridgeState.shots : [];
  let activeShotIndex = -1;
  for (let index = 0; index < shots.length; index++) {
    if (bridgeState.t >= shots[index].from && bridgeState.t < shots[index].to) {
      activeShotIndex = index;
      break;
    }
  }
  const activeShot = activeShotIndex >= 0 ? shots[activeShotIndex] : shots[shots.length - 1];
  if (activeShotIndex >= 0 && bridgeState.triggeredShotIdx !== activeShotIndex) {
    bridgeState.triggeredShotIdx = activeShotIndex;
    // Anchor next shot smoothly from R.'s exact live X so he NEVER teleports backward between shots!
    bridgeState.shotStartHeroX = bridgeState.heroX;
    playBridgeShotAudio(activeShot, audio);
  }

  // Step 6d: Smoothly glide camera focus and animate R. walking/gesturing on verified groundYAt terrain.
  if (activeShot) {
    const shotSpan = Math.max(0.1, activeShot.to - activeShot.from);
    const shotProgress = Math.max(0, Math.min(1, (bridgeState.t - activeShot.from) / shotSpan));
    const easedMove = activeShotIndex === 0 && Math.abs((activeShot.heroX1 ?? bridgeState.heroX) - (bridgeState.shotStartHeroX ?? bridgeState.heroX)) > 24
      ? 1 - Math.pow(1 - Math.min(1, shotProgress * 2.2), 3)
      : shotProgress * shotProgress * (3 - 2 * shotProgress);

    const targetFocusX = activeShot.focusX ?? bridgeState.heroX;
    bridgeState.camTargetX += (targetFocusX - bridgeState.camTargetX) * Math.min(1, safeDelta * 3.6);
    helpers?.onPanCamera?.(bridgeState.camTargetX);

    const previousHeroX = bridgeState.heroX;
    // Always move smoothly from R.'s live physical position (zero snap teleports on shot changes!).
    const startX = typeof bridgeState.shotStartHeroX === "number"
      ? bridgeState.shotStartHeroX
      : (activeShot.heroX0 ?? bridgeState.heroX);
    const isShot0WalkIn = activeShotIndex === 0 && Math.abs((activeShot.heroX1 ?? startX) - startX) >= 18;
    // Zero-wait framing: let R. jog smoothly all the way to his exact mark during the 0.62s letterbox ease-in!
    const endX = activeShot.heroX1 ?? startX;
    const distToMark = Math.abs(endX - previousHeroX);
    const maxWalkStep = (bridgeState.propKind === "firefly_street_ignite" || distToMark > 56) ? 210 * safeDelta : 132 * safeDelta;
    const rawTargetX = startX + (endX - startX) * easedMove;
    let candidateHeroX = previousHeroX + Math.sign(rawTargetX - previousHeroX) * Math.min(Math.abs(rawTargetX - previousHeroX), maxWalkStep);
    if (bridgeState.propKind === "red_umbrella_open" && player && Number.isFinite(candidateHeroX)) {
      // Pull Poppy gently right under R.'s open red umbrella simultaneously (zero dead wait, actually standing dry together!).
      const shelteredPoppyX = candidateHeroX - 12;
      const shelterGy = groundYAt(shelteredPoppyX);
      if (shelterGy !== null && Math.abs(player.x - shelteredPoppyX) > 2) {
        const prevPx = player.x;
        player.x = prevPx + Math.sign(shelteredPoppyX - prevPx) * Math.min(Math.abs(shelteredPoppyX - prevPx), 92 * safeDelta);
        player.y = shelterGy;
        player.facing = 1;
        player.onGround = true;
        player.animTime += safeDelta * 0.9;
      }
    }
    if (bridgeState.propKind === "firefly_street_ignite" && player) {
      player.facing = 1;
    }
    if (activeShot.walkTogether && player && Number.isFinite(candidateHeroX)) {
      const targetPoppyX = candidateHeroX - 24;
      const poppyGy = groundYAt(targetPoppyX);
      if (poppyGy !== null) {
        const prevPx = player.x;
        player.x = prevPx + Math.sign(targetPoppyX - prevPx) * Math.min(Math.abs(targetPoppyX - prevPx), 72 * safeDelta);
        player.y = poppyGy;
        player.facing = 1;
        player.onGround = true;
        if (Math.abs(player.x - prevPx) > 0.1) player.animTime += safeDelta * 0.9;
      }
    }
    // Smooth duet blending: walk close first, ease INTO duet pose, and ease OUT over the final 0.75s!
    const outroTimeLeft = Math.max(0, bridgeState.duration - bridgeState.t);
    const inOutroSeparate = outroTimeLeft < 0.78;
    const wantDuet = Boolean(activeShot.duetOwnsPoppy && !inOutroSeparate && (!player || Math.abs(candidateHeroX - player.x) <= 28));
    bridgeState.duetBlend = Math.max(0, Math.min(1, (bridgeState.duetBlend || 0) + (wantDuet ? safeDelta / 0.34 : -safeDelta / 0.32)));
    // Keep R. cleanly >= 28px clear of Poppy ONLY when the pushed spot stays on real dry ground/pier!
    if (bridgeState.propKind !== "red_umbrella_open" && !activeShot.duetOwnsPoppy && !wantDuet && (bridgeState.duetBlend || 0) < 0.1 && player && Math.abs(candidateHeroX - player.x) < 28) {
      const curSide = previousHeroX <= player.x ? -1 : 1;
      const clampedSameSide = curSide < 0 ? Math.min(candidateHeroX, player.x - 28) : Math.max(candidateHeroX, player.x + 28);
      const clampedOtherSide = curSide < 0 ? Math.max(candidateHeroX, player.x + 28) : Math.min(candidateHeroX, player.x - 28);
      let safeClamped = previousHeroX;
      if (isDryOrPier(clampedSameSide, bridgeState.heroY)) safeClamped = clampedSameSide;
      else if (isDryOrPier(clampedOtherSide, bridgeState.heroY)) safeClamped = clampedOtherSide;
      else safeClamped = isDryOrPier(candidateHeroX, bridgeState.heroY) ? candidateHeroX : previousHeroX;
      candidateHeroX = previousHeroX + Math.sign(safeClamped - previousHeroX) * Math.min(Math.abs(safeClamped - previousHeroX), 112 * safeDelta);
    }
    // Real continuous ground / pier / bridge / water physics for R. (ZERO floating dry over water or void!).
    const curSupport = getBridgeSupport(previousHeroX, bridgeState.heroY);
    const candSupport = getBridgeSupport(candidateHeroX, bridgeState.heroY);
    if (candSupport.kind === "ground" || candSupport.kind === "pier" || candSupport.kind === "platform") {
      const wasInWater = Boolean(bridgeState.heroInWater);
      bridgeState.heroX = candidateHeroX;
      bridgeState.heroInWater = false;
      bridgeState.heroWaterSurfaceY = null;
      const prevFloor = curSupport.y ?? bridgeState.heroY;
      if ((wasInWater || Math.abs(candSupport.y - prevFloor) >= 6) && (bridgeState.heroOnGround || wasInWater)) {
        // Real hop/vault arc out of water or up a step onto the bank!
        bridgeState.heroVy = wasInWater ? -168 : -132;
        bridgeState.heroOnGround = false;
      }
      if ((bridgeState.heroY ?? candSupport.y) < candSupport.y - 0.5 || !bridgeState.heroOnGround) {
        bridgeState.heroVy = Math.min(340, (bridgeState.heroVy || 0) + 640 * safeDelta);
        bridgeState.heroY = (bridgeState.heroY ?? candSupport.y) + bridgeState.heroVy * safeDelta;
        if (bridgeState.heroY >= candSupport.y && (bridgeState.heroVy || 0) >= 0) {
          bridgeState.heroY = candSupport.y;
          bridgeState.heroVy = 0;
          bridgeState.heroOnGround = true;
        }
      } else {
        bridgeState.heroY = candSupport.y;
        bridgeState.heroVy = 0;
        bridgeState.heroOnGround = true;
      }
    } else if (candSupport.kind === "water") {
      // Actually swim toward the dry bank instead of freezing mid-air over water!
      bridgeState.heroX = candidateHeroX;
      const surfY = candSupport.surfaceY;
      bridgeState.heroWaterSurfaceY = surfY;
      if (bridgeState.heroY < surfY + 2) {
        bridgeState.heroVy = Math.min(320, (bridgeState.heroVy || 0) + 640 * safeDelta);
        bridgeState.heroY += bridgeState.heroVy * safeDelta;
        if (bridgeState.heroY >= surfY + 4) {
          bridgeState.heroY = surfY + 4;
          bridgeState.heroVy = 0;
          bridgeState.heroInWater = true;
          bridgeState.heroOnGround = false;
        }
      } else {
        bridgeState.heroInWater = true;
        bridgeState.heroOnGround = false;
        bridgeState.heroVy = 0;
        bridgeState.heroY = surfY + 4 + Math.sin(bridgeState.t * 6.5 + bridgeState.heroX * 0.08) * 1.4;
      }
    } else if (curSupport.kind === "water") {
      bridgeState.heroInWater = true;
      bridgeState.heroOnGround = false;
      bridgeState.heroWaterSurfaceY = curSupport.surfaceY;
      bridgeState.heroY = curSupport.surfaceY + 4 + Math.sin(bridgeState.t * 6.5 + bridgeState.heroX * 0.08) * 1.4;
    } else if (curSupport.y !== null) {
      // Hold safely at the solid bank lip rather than walking into void.
      if ((bridgeState.heroY ?? curSupport.y) < curSupport.y - 0.5 || !bridgeState.heroOnGround) {
        bridgeState.heroVy = Math.min(340, (bridgeState.heroVy || 0) + 640 * safeDelta);
        bridgeState.heroY = Math.min(curSupport.y, (bridgeState.heroY ?? curSupport.y) + bridgeState.heroVy * safeDelta);
        if (bridgeState.heroY >= curSupport.y) {
          bridgeState.heroVy = 0;
          bridgeState.heroOnGround = true;
        }
      } else {
        bridgeState.heroY = curSupport.y;
      }
    }
    // Single-source-of-truth velocity-locked animation: stride phase scales strictly with actual px/s moved!
    const horizontalSpeed = safeDelta > 0 ? Math.abs(bridgeState.heroX - previousHeroX) / safeDelta : 0;
    bridgeState.heroVx = horizontalSpeed;
    bridgeState.heroWalking = horizontalSpeed > 4.0;
    if (bridgeState.heroWalking) {
      bridgeState.heroWalkPhase = (bridgeState.heroWalkPhase || 0) + (horizontalSpeed / 14) * safeDelta;
      bridgeState.heroFacing = endX >= startX ? 1 : -1;
      bridgeState.heroFrame = Math.floor(bridgeState.heroWalkPhase) % 2 === 0 ? 1 : 2;
    } else {
      // Universal social gaze law: whenever paused in dialogue, R. and Poppy ALWAYS turn to face each other!
      if (player && Math.abs(player.x - bridgeState.heroX) >= 2 && !activeShot.duetOwnsPoppy) {
        const heroLooksRight = player.x >= bridgeState.heroX;
        bridgeState.heroFacing = heroLooksRight ? 1 : -1;
        if (activeShot.speaker === "hero" || activeShot.speaker === "poppy") {
          player.facing = heroLooksRight ? -1 : 1;
        }
      } else {
        bridgeState.heroFacing = activeShot.heroFacing ?? (player && player.x < bridgeState.heroX ? -1 : 1);
      }
      bridgeState.heroFrame = activeShot.heroFrame ?? 0;
    }
    bridgeState.activeShot = activeShot;
  }

  if (bridgeState.propKind === "valley_overlook_kites") {
    ensureBridgeKites(bridgeState);
    stepWindField(bridgeState.windField, safeDelta, 1900);
    for (const kite of bridgeState.kites) {
      stepKiteEntity(kite, safeDelta, bridgeState.windField, bridgeState.t);
    }
  }
  // Step Poppy smoothly beside R. with real walking animation during BR-04b (strictly dry Bamboo bank >= 6542!).
  if (bridgeState.propKind === "firefly_street_ignite" && player && Math.abs(player.x - bridgeState.heroX) > 26) {
    const meetPoppyX = Math.max(6542, bridgeState.heroX + 24);
    const dxPoppy = meetPoppyX - player.x;
    const stepPoppy = Math.sign(dxPoppy) * Math.min(Math.abs(dxPoppy), 68 * safeDelta);
    const nextPoppyX = Math.max(6542, player.x + stepPoppy);
    const pGy = groundYAt(nextPoppyX);
    if (pGy !== null) {
      player.x = nextPoppyX;
      player.y = pGy;
      player.vx = safeDelta > 0 ? stepPoppy / safeDelta : 0;
      player.animTime += safeDelta * 0.95;
      player.facing = nextPoppyX >= bridgeState.heroX ? -1 : 1;
    }
  } else if (bridgeState.propKind === "firefly_street_ignite" && player) {
    player.vx = 0;
  }

  if (bridgeState.t >= bridgeState.duration) {
    if (bridgeState.outroWalkOff && !bridgeState.exitingWalk) {
      bridgeState.exitingWalk = true;
      bridgeState.activeShot = null;
    } else {
      bridgeState.done = true;
    }
  }
}

function ensureBridgeKites(bridgeState) {
  if (!bridgeState || bridgeState.propKind !== "valley_overlook_kites") return;
  if (!bridgeState.windField) {
    bridgeState.windField = createWindField(1896);
  }
  if (!Array.isArray(bridgeState.kites)) {
    const anchor1X = 1872;
    const anchor2X = 1924;
    const anchor1Y = groundYAt(anchor1X) ?? 192;
    const anchor2Y = groundYAt(anchor2X) ?? 192;
    bridgeState.kites = [
      createKiteEntity({
        id: "br01-crimson",
        kind: "crimson",
        anchorX: anchor1X,
        anchorY: anchor1Y,
        lineLength: 126,
        startX: anchor1X + 44,
        startY: 72,
      }),
      createKiteEntity({
        id: "br01-teal",
        kind: "teal",
        anchorX: anchor2X,
        anchorY: anchor2Y,
        lineLength: 118,
        startX: anchor2X + 38,
        startY: 88,
      }),
    ];
  }
}

// Step 7: Draw handcrafted 16-bit bridge props so every transition tells its story visually even without text.
function drawStoryBridgeProps(ctx, bridgeState, imgs, heroScreenX, heroScreenY, camX, time, virtualW, virtualH, poppyScreenX = null) {
  const propKind = bridgeState.propKind;
  const elapsed = bridgeState.t;

  if (propKind === "valley_overlook_kites") {
    // Kites are drawn behind characters in step 8b.5 so strings never cross faces!
    return;
  }

  if (propKind === "rotten_plank_dust") {
    // Amber warning glint on first suspension plank + falling canyon dust motes.
    const plankX = Math.round(3416 - camX);
    const plankY = heroScreenY - 1;
    ctx.fillStyle = "rgba(250, 214, 114, 0.45)";
    ctx.fillRect(plankX - 8, plankY - 2, 16, 4);
    for (let moteIndex = 0; moteIndex < 7; moteIndex++) {
      const fallProgress = ((elapsed * 0.85 + moteIndex * 0.19) % 1);
      const moteX = plankX - 6 + ((moteIndex * 5) % 14);
      const moteY = Math.round(plankY + 2 + fallProgress * 38);
      ctx.fillStyle = moteIndex % 2 === 0 ? BRIDGE_PALETTE.goldAmber : BRIDGE_PALETTE.creamPaper;
      ctx.globalAlpha = Math.max(0, 1 - fallProgress);
      ctx.fillRect(moteX, moteY, 2, 2);
    }
    ctx.globalAlpha = 1;
    return;
  }

  if (propKind === "snapped_wheel_chock") {
    // Split wooden chock halves kicking outward beside an amber cider barrel.
    const barrelX = heroScreenX + 18;
    const barrelY = heroScreenY;
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(barrelX - 7, barrelY - 14, 14, 14);
    ctx.fillStyle = BRIDGE_PALETTE.woodMid;
    ctx.fillRect(barrelX - 6, barrelY - 13, 12, 12);
    ctx.fillStyle = BRIDGE_PALETTE.goldAmber;
    ctx.fillRect(barrelX - 6, barrelY - 10, 12, 2);
    ctx.fillRect(barrelX - 6, barrelY - 5, 12, 2);
    const splitSpread = Math.min(10, Math.round(elapsed * 5));
    ctx.fillStyle = BRIDGE_PALETTE.creamPaper;
    ctx.fillRect(barrelX - 10 - splitSpread, barrelY - 3, 5, 3);
    ctx.fillRect(barrelX + 6 + splitSpread, barrelY - 4, 5, 3);
    return;
  }

  if (propKind === "shared_cider_mug") {
    // One steaming clay mug held between Poppy and R. with curling heart steam + early golden fireflies.
    const mugX = heroScreenX - 12;
    const mugY = heroScreenY - 18;
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(mugX - 4, mugY - 4, 8, 9);
    ctx.fillRect(mugX + 4, mugY - 2, 2, 5);
    ctx.fillStyle = BRIDGE_PALETTE.woodMid;
    ctx.fillRect(mugX - 3, mugY - 3, 6, 7);
    ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
    ctx.fillRect(mugX - 3, mugY - 3, 6, 2);
    const steamLift = (time * 12) % 14;
    ctx.fillStyle = BRIDGE_PALETTE.cloudLit;
    ctx.fillRect(Math.round(mugX - 2 + Math.sin(time * 4) * 1.5), Math.round(mugY - 7 - steamLift * 0.5), 2, 2);
    ctx.fillRect(Math.round(mugX + 1 - Math.sin(time * 4) * 1.5), Math.round(mugY - 9 - steamLift * 0.6), 2, 2);
    for (let flyIndex = 0; flyIndex < 4; flyIndex++) {
      const fx = Math.round(heroScreenX + 34 + flyIndex * 16 - ((elapsed * 9) % 28));
      const fy = Math.round(heroScreenY - 22 - (flyIndex % 2) * 10 + Math.sin(time * 3.4 + flyIndex) * 4);
      ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
      ctx.fillRect(fx - 2, fy - 2, 6, 6);
      ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(fx, fy, 2, 2);
    }
    return;
  }

  if (propKind === "unlit_street_lantern") {
    // Unlit ribbed festival street lantern held up waiting for fireflies.
    const lanternX = Math.round(5476 - camX);
    const lanternY = heroScreenY - 28 + Math.round(Math.sin(time * 2.5) * 1.5);
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(lanternX - 5, lanternY - 7, 10, 13);
    ctx.fillStyle = BRIDGE_PALETTE.stoneShadow;
    ctx.fillRect(lanternX - 4, lanternY - 5, 8, 9);
    ctx.fillStyle = BRIDGE_PALETTE.stoneMid;
    ctx.fillRect(lanternX - 4, lanternY - 2, 8, 1);
    ctx.fillRect(lanternX - 4, lanternY + 1, 8, 1);
    return;
  }

  if (propKind === "firefly_street_ignite") {
    // Only tiny gentle rising sparkles stay in front; poles, lanterns & glow pools live in drawStoryBridgeBackProps!
    const rawCenterX = Number.isFinite(poppyScreenX)
      ? Math.round((heroScreenX + poppyScreenX) * 0.5)
      : heroScreenX + 14;
    const heartCenterX = Math.max(heroScreenX - 18, Math.min(heroScreenX + 22, rawCenterX));
    for (let index = 0; index < 14; index++) {
      const streamProg = ((elapsed * 0.24) + index * 0.071) % 1;
      const fx = Math.round(heartCenterX - 54 + (index * 8.2) + Math.sin(time * 2.1 + index * 0.9) * 6);
      const fy = Math.round(heroScreenY - 12 - streamProg * 72);
      const alpha = Math.sin(streamProg * Math.PI);
      if (alpha <= 0.16) continue;
      ctx.globalAlpha = Math.min(0.85, alpha);
      ctx.fillStyle = index % 3 === 0 ? "#fff4e2" : index % 2 === 0 ? BRIDGE_PALETTE.sakuraLit : BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(fx, fy, 2, 2);
    }
    ctx.globalAlpha = 1;
    if (elapsed >= 4.8) {
      for (let pi = 0; pi < 10; pi++) {
        const px = Math.round(heartCenterX - 72 + ((pi * 19 + Math.round(time * 18)) % 156));
        const py = Math.round(heroScreenY - ((elapsed - 4.8) * 26 + pi * 11) % 108);
        ctx.fillStyle = pi % 2 === 0 ? "#f8bcc8" : "#fad672";
        ctx.fillRect(px, py, 3, 2);
      }
    }
    return;
  }

  if (propKind === "red_umbrella_open") {
    // Use umbrella_sheet.png's single built-in wooden handle cleanly between Poppy & R. (zero pole slicing R.'s face!).
    const canopyX = heroScreenX - 8;
    const canopyY = heroScreenY - 46;
    if (imgs?.umbrellaSheet) {
      const openFrame = Math.min(5, Math.floor(Math.min(1, elapsed / 0.55) * 5));
      ctx.drawImage(imgs.umbrellaSheet, openFrame * 48, 0, 48, 40, canopyX - 24, canopyY - 14, 48, 40);
    } else {
      ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
      ctx.fillRect(canopyX - 17, canopyY - 5, 34, 9);
      ctx.fillStyle = BRIDGE_PALETTE.poppyRed;
      ctx.fillRect(canopyX - 16, canopyY - 4, 32, 7);
      ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(canopyX - 1, canopyY - 7, 2, 18);
    }
    // Delicate translucent 1px raindrops rolling softly off the OUTER left & right curved canopy rims!
    ctx.save();
    for (let beadIndex = 0; beadIndex < 6; beadIndex++) {
      const side = beadIndex % 2 === 0 ? -1 : 1;
      const beadAge = (time * 2.6 + beadIndex * 0.37) % 1;
      const bx = Math.round(canopyX + side * (19 + beadAge * 4));
      const by = Math.round(canopyY + 1 + beadAge * beadAge * 16);
      ctx.globalAlpha = Math.max(0, 0.72 * (1 - beadAge));
      ctx.fillStyle = BRIDGE_PALETTE.waterFoam;
      ctx.fillRect(bx, by, 1, 2);
    }
    ctx.restore();
    return;
  }

  if (propKind === "clearing_stars") {
    // Evening stars twinkling in the parted sky above the Glasshouse horizon.
    for (let starIndex = 0; starIndex < 9; starIndex++) {
      const sx = 54 + ((starIndex * 43) % (virtualW - 108));
      const sy = 26 + ((starIndex * 19) % 48);
      const twinkle = Math.sin(time * 3.6 + starIndex * 1.3) > -0.2;
      ctx.fillStyle = starIndex % 3 === 0 ? BRIDGE_PALETTE.goldGlow : BRIDGE_PALETTE.cloudLit;
      ctx.fillRect(sx, sy, 2, 2);
      if (twinkle) {
        ctx.fillRect(sx - 1, sy, 4, 1);
        ctx.fillRect(sx, sy - 1, 1, 4);
      }
    }
    return;
  }

  if (propKind === "hidden_gold_card") {
    // Friends-first pacing: no hidden promposal ticket or blush gag before the turning point.
    return;
  }

  if (propKind === "steaming_tea_trays") {
    // Brass tea tray with porcelain cups + expanding golden moonrise bell chime ring overhead.
    const trayX = heroScreenX - 10;
    const trayY = heroScreenY - 19;
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(trayX - 7, trayY, 14, 3);
    ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
    ctx.fillRect(trayX - 6, trayY + 1, 12, 1);
    ctx.fillStyle = BRIDGE_PALETTE.cloudLit;
    ctx.fillRect(trayX - 4, trayY - 3, 3, 3);
    ctx.fillRect(trayX + 1, trayY - 3, 3, 3);
    const ringPhase = (time * 0.9) % 1;
    ctx.save();
    ctx.strokeStyle = BRIDGE_PALETTE.goldGlow;
    ctx.globalAlpha = Math.max(0, (1 - ringPhase) * 0.45);
    ctx.beginPath();
    ctx.arc(Math.round(virtualW * 0.72), 46, 8 + ringPhase * 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (propKind === "elders_braided_steam") {
    // Double-helix heart-braided cream & sakura steam rising between porcelain tea cups.
    const cupMidX = Math.round(11072 - camX);
    const cupMidY = heroScreenY - 22;
    for (let strand = 0; strand < 12; strand++) {
      const progress = strand / 11;
      const helixOffset = Math.sin(progress * Math.PI * 2.4 - time * 3.5) * 6;
      const sx1 = Math.round(cupMidX + helixOffset);
      const sx2 = Math.round(cupMidX - helixOffset);
      const sy = Math.round(cupMidY - progress * 26);
      ctx.fillStyle = BRIDGE_PALETTE.cloudLit;
      ctx.fillRect(sx1, sy, 2, 2);
      ctx.fillStyle = BRIDGE_PALETTE.sakuraLit;
      ctx.fillRect(sx2, sy, 2, 2);
    }
    return;
  }

  if (propKind === "silver_fog_wall") {
    // Rolling bank of silver-indigo ruin fog sweeping west and swallowing R.'s glowing lantern silhouette!
    const fogProgress = Math.max(0, Math.min(1, (elapsed - 0.5) / 3.2));
    const fogFrontX = Math.round(virtualW + 30 - fogProgress * (virtualW * 0.68));
    ctx.save();
    const fogGrad = ctx.createLinearGradient(fogFrontX - 48, 0, Math.min(virtualW, fogFrontX + 96), 0);
    fogGrad.addColorStop(0, "rgba(140, 163, 209, 0)");
    fogGrad.addColorStop(0.45, "rgba(140, 163, 209, 0.56)");
    fogGrad.addColorStop(1, "rgba(25, 33, 60, 0.88)");
    ctx.fillStyle = fogGrad;
    ctx.fillRect(Math.max(0, fogFrontX - 48), 18, virtualW - Math.max(0, fogFrontX - 48), virtualH - 32);
    for (let puffIndex = 0; puffIndex < 9; puffIndex++) {
      const px = fogFrontX - 14 + (puffIndex % 3) * 18 + Math.round(Math.sin(time * 1.8 + puffIndex) * 7);
      const py = 54 + puffIndex * 18;
      ctx.fillStyle = puffIndex % 2 === 0 ? "rgba(166, 165, 186, 0.42)" : "rgba(201, 235, 242, 0.28)";
      ctx.fillRect(px, py, 34, 12);
    }
    // Faint gold whistle rings pulsing from deep inside the mist in Shot 3.
    if (elapsed >= 3.2) {
      const wavePhase = ((elapsed - 3.2) * 1.1) % 1;
      ctx.strokeStyle = BRIDGE_PALETTE.goldGlow;
      ctx.globalAlpha = Math.max(0, (1 - wavePhase) * 0.52);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(Math.min(virtualW - 18, heroScreenX + 24), heroScreenY - 26, 8 + wavePhase * 36, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (propKind === "baby_sky_lantern") {
    // The escaped shy baby lantern peeking by R.'s coat then floating happily toward the Clocktower!
    const riseProgress = Math.max(0, Math.min(1, (elapsed - 1.4) / 7.2));
    const lanternX = Math.round(heroScreenX + 12 + Math.sin(time * 3.1) * 7 + riseProgress * 18);
    const lanternY = Math.round(heroScreenY - 24 - riseProgress * 66);
    ctx.fillStyle = "rgba(248, 188, 200, 0.32)";
    ctx.fillRect(lanternX - 8, lanternY - 8, 16, 16);
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(lanternX - 4, lanternY - 5, 8, 10);
    ctx.fillStyle = BRIDGE_PALETTE.sakuraLit;
    ctx.fillRect(lanternX - 3, lanternY - 4, 6, 8);
    ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
    ctx.fillRect(lanternX - 1, lanternY - 2, 2, 4);
    ctx.fillRect(lanternX, lanternY + 5, 1, 3);
    return;
  }

  if (propKind === "pink_firework_barn") {
    // Early rose-pink & gold chrysanthemum firework burst high over Govind's red barn!
    const burstAge = elapsed % 3.4;
    if (burstAge < 2.4) {
      const burstProgress = burstAge / 2.4;
      const centerX = Math.round(heroScreenX + 34);
      const centerY = 54;
      const maxRadius = 34;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - burstProgress * 0.85);
      for (let rayIndex = 0; rayIndex < 20; rayIndex++) {
        const angle = (rayIndex / 20) * Math.PI * 2;
        const dist = burstProgress * maxRadius * (rayIndex % 2 === 0 ? 1 : 0.68);
        const sx = Math.round(centerX + Math.cos(angle) * dist);
        const sy = Math.round(centerY + Math.sin(angle) * dist + burstProgress * burstProgress * 9);
        ctx.fillStyle = rayIndex % 3 === 0 ? BRIDGE_PALETTE.goldGlow : BRIDGE_PALETTE.sakuraLit;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.restore();
    }
    return;
  }

  if (propKind === "thin_ice_test") {
    // Starlit hairline frost gleam under R.'s boot heel at the frozen shore + gentle snow motes.
    const heelX = heroScreenX + 8;
    const heelY = heroScreenY;
    ctx.strokeStyle = BRIDGE_PALETTE.waterFoam;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(heelX - 7, heelY);
    ctx.lineTo(heelX + 9, heelY + 2);
    ctx.moveTo(heelX, heelY - 1);
    ctx.lineTo(heelX + 5, heelY + 4);
    ctx.stroke();
    return;
  }

  if (propKind === "barkus_macaron_truce") {
    // Friendly Barkus sitting with perked ears, wagging tail blur & pastel macaron treat + 1.5x heart!
    const dogScreenX = heroScreenX + 26;
    const dogScreenY = heroScreenY;
    if (imgs?.coupleDuet) {
      const barkusCol = elapsed < 3.4 ? 7 : 8;
      ctx.drawImage(imgs.coupleDuet, barkusCol * 64, 5 * 56, 64, 56, dogScreenX - 32, dogScreenY - 50, 64, 56);
    } else {
      ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
      ctx.fillRect(dogScreenX - 9, dogScreenY - 16, 18, 16);
      ctx.fillStyle = BRIDGE_PALETTE.woodMid;
      ctx.fillRect(dogScreenX - 8, dogScreenY - 15, 16, 14);
      ctx.fillStyle = BRIDGE_PALETTE.creamPaper;
      ctx.fillRect(dogScreenX - 4, dogScreenY - 9, 8, 8);
    }
    // Outlined 1.5x floating heart above friendly Barkus.
    const heartY = Math.round(dogScreenY - 28 - Math.abs(Math.sin(time * 4.2)) * 4);
    ctx.fillStyle = BRIDGE_PALETTE.cloudLit;
    ctx.fillRect(dogScreenX - 5, heartY - 4, 11, 9);
    ctx.fillStyle = BRIDGE_PALETTE.poppyRed;
    ctx.fillRect(dogScreenX - 4, heartY - 3, 4, 4);
    ctx.fillRect(dogScreenX + 1, heartY - 3, 4, 4);
    ctx.fillRect(dogScreenX - 3, heartY, 7, 3);
    ctx.fillRect(dogScreenX - 1, heartY + 3, 3, 1);
    return;
  }

  if (propKind === "wishing_tree_hush") {
    // Weightless hovering gold & sakura motes framing the gathered valley walk toward 16240.
    for (let moteIndex = 0; moteIndex < 16; moteIndex++) {
      const mx = 24 + ((moteIndex * 31) % (virtualW - 48));
      const my = 48 + ((moteIndex * 23) % 126) + Math.round(Math.sin(time * 1.4 + moteIndex) * 2);
      ctx.fillStyle = moteIndex % 2 === 0 ? BRIDGE_PALETTE.sakuraLit : BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(mx, my, 2, 2);
    }
    return;
  }

  if (propKind === "forever_pier_dawn") {
    // Peach-rose pre-dawn horizon band + 5 custom lanterns drifting gently across the eastern sea.
    const dawnGrad = ctx.createLinearGradient(0, 88, 0, 192);
    dawnGrad.addColorStop(0, "rgba(234, 148, 130, 0)");
    dawnGrad.addColorStop(0.55, "rgba(234, 148, 130, 0.22)");
    dawnGrad.addColorStop(1, "rgba(248, 190, 149, 0.34)");
    ctx.fillStyle = dawnGrad;
    ctx.fillRect(0, 88, virtualW, 104);
    for (let driftIndex = 0; driftIndex < 5; driftIndex++) {
      const lx = Math.round(virtualW * 0.45 + driftIndex * 42 + Math.sin(time * 0.9 + driftIndex) * 5);
      const ly = Math.round(108 - driftIndex * 9 - ((elapsed * 2.2) % 16));
      ctx.fillStyle = "rgba(250, 214, 114, 0.26)";
      ctx.fillRect(lx - 5, ly - 5, 10, 10);
      ctx.fillStyle = driftIndex === 0 ? BRIDGE_PALETTE.sakuraLit : BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(lx - 2, ly - 3, 4, 6);
    }
  }
}

// Step 8: Render warm spotlight vignette, R. / coupleDuet pose, bridge props, 14px letterbox, skip hint, and active bubble.
export function drawBambooStreetLanternRack(ctx, camX, time, mode = "lit", elapsed = 99) {
  // Permanent grounded cedar-pole lantern rack anchored strictly between Giant Cat (6534..6582)
  // and Bamboo Tea House (6606..6734). Unlit before BR-04b, lights sequentially during BR-04b,
  // and stays permanently glowing across the Bamboo courtyard afterward!
  if (!ctx) return;
  const groundY = 192;
  const cordY = groundY - 88;
  const cordStartX = Math.round(6596 - camX);
  const cordEndX = Math.round(6740 - camX);
  if (cordEndX < -32 || cordStartX > 640) return;

  for (const [postX, postTopY] of [[cordStartX, cordY], [cordEndX, cordY - 2]]) {
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(postX - 2, postTopY - 4, 4, groundY - postTopY + 5);
    ctx.fillStyle = "#6e4622";
    ctx.fillRect(postX - 1, postTopY - 3, 2, groundY - postTopY + 4);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(postX - 4, postTopY - 5, 8, 3);
    ctx.fillStyle = "#d9a86c";
    ctx.fillRect(postX - 3, postTopY - 4, 6, 1);
  }
  ctx.strokeStyle = "#1b1224";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cordStartX, cordY);
  ctx.quadraticCurveTo((cordStartX + cordEndX) * 0.5, cordY + 12, cordEndX, cordY - 2);
  ctx.stroke();

  const lanternColors = [
    ["#d83e3b", "#f26b4a", "#fad672"],
    ["#f8bcc8", "#f4d0cc", "#fff4e2"],
    ["#e59638", "#fad672", "#fff4e2"],
    ["#d83e3b", "#fad672", "#fff4e2"],
    ["#8ce0d2", "#c9ebf2", "#fff4e2"],
    ["#f8bcc8", "#f09b7c", "#fff4e2"],
    ["#e59638", "#fad672", "#fff4e2"],
  ];
  for (let lampIndex = 0; lampIndex < 7; lampIndex++) {
    const u = (lampIndex + 0.5) / 7;
    const lx = Math.round(cordStartX + (cordEndX - cordStartX) * u);
    const sag = Math.round(Math.sin(u * Math.PI) * 9);
    const sway = Math.round(Math.sin(time * 2.4 + lampIndex * 1.1) * 1.6);
    const ly = cordY + sag + 7;
    const igniteAt = 0.25 + lampIndex * 0.34;
    const isLit = mode === "lit" ? true : mode === "igniting" ? elapsed >= igniteAt : false;
    const ignitePop = mode === "igniting" && isLit ? Math.max(0, 1 - (elapsed - igniteAt) * 2.0) : 0;
    const pal = lanternColors[lampIndex % lanternColors.length];

    ctx.fillStyle = "#1b1224";
    ctx.fillRect(lx, cordY + sag, 1, 6);

    if (isLit) {
      const glowR = 18 + ignitePop * 12 + Math.sin(time * 4 + lampIndex) * 1.5;
      const glow = ctx.createRadialGradient(lx + sway, ly + 6, 2, lx + sway, ly + 6, glowR);
      glow.addColorStop(0, "rgba(255, 244, 226, 0.34)");
      glow.addColorStop(0.55, "rgba(250, 214, 114, 0.16)");
      glow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx + sway, ly + 6, glowR, 0, Math.PI * 2);
      ctx.fill();

      const pool = ctx.createRadialGradient(lx + sway, groundY + 2, 1, lx + sway, groundY + 2, 18);
      pool.addColorStop(0, "rgba(250, 214, 114, 0.12)");
      pool.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = pool;
      ctx.fillRect(lx + sway - 18, groundY - 9, 36, 18);
    }

    const gx = lx + sway;
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(gx - 4, ly - 1, 9, 2);
    ctx.fillRect(gx - 6, ly + 1, 13, 12);
    ctx.fillRect(gx - 4, ly + 13, 9, 2);
    ctx.fillStyle = isLit ? pal[0] : "#5c4048";
    ctx.fillRect(gx - 5, ly + 2, 11, 10);
    ctx.fillStyle = isLit ? pal[1] : "#7a585c";
    ctx.fillRect(gx - 4, ly + 3, 9, 8);
    ctx.fillStyle = isLit ? pal[2] : "#e59638";
    ctx.fillRect(gx - 2, ly + 4, 5, isLit ? 6 : 2);
    ctx.fillStyle = "rgba(27, 18, 36, 0.35)";
    ctx.fillRect(gx - 5, ly + 5, 11, 1);
    ctx.fillRect(gx - 5, ly + 9, 11, 1);
    ctx.fillStyle = isLit ? "#fad672" : "#3a384e";
    ctx.fillRect(gx, ly + 15, 1, 4);
    ctx.fillStyle = isLit ? "#d83e3b" : "#2b283c";
    ctx.fillRect(gx + Math.round(Math.sin(time * 4.2 + lampIndex) * 1.2), ly + 19, 2, 4);
  }
}

export function drawStoryBridgeBackProps(ctx, bridgeState, camX, time) {
  // Draw architectural hanging cords, lanterns & ground light pools strictly BEHIND Poppy and R.!
  if (!ctx || !bridgeState || bridgeState.done || bridgeState.propKind !== "firefly_street_ignite") return;
  drawBambooStreetLanternRack(ctx, camX, time, "igniting", bridgeState.t);
}

export function drawStoryBridge(
  ctx,
  bridgeState,
  imgs,
  camX,
  time,
  virtualW,
  virtualH,
  drawPixelText,
  activeBubbles,
  herName = "Poppy",
  yourName = "R.",
  poppyScreenX = null,
  hasBandaid = false
) {
  if (!ctx || !bridgeState || bridgeState.done) return;
  bridgeState.heroHasBandaid = Boolean(hasBandaid);

  const heroScreenX = Math.round(bridgeState.heroX - camX);
  const heroScreenY = Math.round(bridgeState.heroY);
  const letterboxRatio = Math.max(0, Math.min(1, bridgeState.letterbox || 0));

  // Step 8a: Soft warm cinematic spotlight vignette isolating the two-person story moment.
  const spotCenterX = Math.max(48, Math.min(virtualW - 48, heroScreenX - 14));
  const spotCenterY = Math.max(48, Math.min(virtualH - 48, heroScreenY - 24));
  const vignetteAlpha = Math.min(0.38, letterboxRatio * 0.38);
  if (vignetteAlpha > 0.01) {
    const vignette = ctx.createRadialGradient(spotCenterX, spotCenterY, 34, spotCenterX, spotCenterY, Math.max(190, virtualW * 0.52));
    vignette.addColorStop(0, "rgba(250, 214, 114, 0.08)");
    vignette.addColorStop(0.45, "rgba(27, 18, 36, 0)");
    vignette.addColorStop(1, `rgba(27, 18, 36, ${vignetteAlpha.toFixed(3)})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, virtualW, virtualH);
  }

  // Step 8b: Law 4 Auto Backlight Rim in twilight/night biomes (x >= 5400) so dark outlines never vanish.
  if (bridgeState.heroX >= 5400) {
    const backlight = ctx.createRadialGradient(heroScreenX, heroScreenY - 22, 4, heroScreenX, heroScreenY - 22, 34);
    backlight.addColorStop(0, "rgba(250, 214, 114, 0.24)");
    backlight.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = backlight;
    ctx.fillRect(heroScreenX - 36, heroScreenY - 56, 72, 68);
  }

  // Step 8b.5: Draw Windmill Ridge kites BEHIND R. and Poppy so silk strings never cut across faces!
  if (bridgeState.propKind === "valley_overlook_kites") {
    ensureBridgeKites(bridgeState);
    for (const kite of bridgeState.kites) {
      drawKiteEntity(ctx, kite, imgs, camX, time);
    }
  }

  // Step 8c: Draw R. on solid ground (fading into the rolling silver fog wall during BR-08!).
  let heroVisibility = 1;
  if (bridgeState.propKind === "silver_fog_wall") {
    heroVisibility = Math.max(0.06, 1 - Math.max(0, (bridgeState.t - 1.5) / 2.2));
  }
  const activeShot = bridgeState.activeShot || (bridgeState.shots && bridgeState.shots[0]) || null;
  const duetCell = activeShot?.duetCell;
  const blend = Math.max(0, Math.min(1, bridgeState.duetBlend ?? 0));
  const hasDuetPose = Array.isArray(duetCell) && imgs?.coupleDuet && bridgeState.propKind !== "barkus_macaron_truce";
  const showDuetNow = hasDuetPose && blend > 0.04;

  if (heroScreenX > -48 && heroScreenX < virtualW + 48) {
    ctx.save();
    const inWaterNow = Boolean(bridgeState.heroInWater && Number.isFinite(bridgeState.heroWaterSurfaceY));
    if (inWaterNow) {
      // Clip waist-deep below real water surface so R. visually swims instead of standing dry on water!
      ctx.beginPath();
      ctx.rect(heroScreenX - 36, 0, 72, Math.round(bridgeState.heroWaterSurfaceY));
      ctx.clip();
    } else if (bridgeState.heroOnGround !== false) {
      ctx.fillStyle = "rgba(27, 18, 36, 0.28)";
      ctx.fillRect(heroScreenX - 9, heroScreenY - 2, 18, 3);
    }

    const idleBob = (bridgeState.heroWalking || inWaterNow) ? 0 : (Math.sin(time * 3.1) > 0.55 ? -1 : 0);
    ctx.translate(heroScreenX, heroScreenY + idleBob);
    ctx.scale(bridgeState.heroFacing >= 0 ? 1 : -1, 1);

    // Smooth physics crossfade between separate R. sprite and paired duet pose (zero 1-frame snap pop!).
    if (showDuetNow && !inWaterNow) {
      if (blend < 0.96 && imgs?.companion) {
        ctx.globalAlpha = heroVisibility * (1 - blend);
        const companionCol = Math.max(0, Math.min(7, Number(bridgeState.heroFrame) || 0));
        ctx.drawImage(imgs.companion, companionCol * 48, 0, 48, 48, -24, -42, 48, 48);
      }
      ctx.globalAlpha = heroVisibility * blend;
      const [duetRow, duetCol] = duetCell;
      ctx.drawImage(imgs.coupleDuet, duetCol * 64, duetRow * 56, 64, 56, -32, -50, 64, 56);
    } else if (imgs?.companion) {
      ctx.globalAlpha = heroVisibility;
      const companionCol = inWaterNow
        ? (Math.floor(time * 5.2) % 2 === 0 ? 1 : 2)
        : Math.max(0, Math.min(7, Number(bridgeState.heroFrame) || 0));
      ctx.drawImage(imgs.companion, companionCol * 48, 0, 48, 48, -24, -42, 48, 48);
      if (bridgeState.heroHasBandaid) {
        ctx.fillStyle = "#f2c6a0";
        ctx.fillRect(5, -16, 4, 2);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(6, -15, 1, 1);
      }
    } else {
      ctx.globalAlpha = heroVisibility;
      ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
      ctx.fillRect(-7, -34, 14, 34);
      ctx.fillStyle = "#2e5c5c";
      ctx.fillRect(-6, -24, 12, 18);
    }
    ctx.restore();
    if (inWaterNow) {
      const rippleY = Math.round(bridgeState.heroWaterSurfaceY);
      const rippleW = 14 + Math.round(Math.sin(time * 6) * 3);
      ctx.fillStyle = BRIDGE_PALETTE.waterFoam;
      ctx.fillRect(heroScreenX - Math.round(rippleW * 0.5), rippleY, rippleW, 1);
      ctx.fillRect(heroScreenX - Math.round(rippleW * 0.35), rippleY + 2, Math.round(rippleW * 0.7), 1);
    }
  }

  // Step 8d: Render story-specific physical props (cider mug, dark->lit lanterns, hidden gold card, fog wall, pink firework).
  drawStoryBridgeProps(ctx, bridgeState, imgs, heroScreenX, heroScreenY, camX, time, virtualW, virtualH, poppyScreenX);

  // Step 8e: Eased 14px top and bottom letterbox bars + polite [E / SPACE] SKIP prompt after 2.2s.
  const barHeight = Math.round(letterboxRatio * 14);
  if (barHeight > 0) {
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(0, 0, virtualW, barHeight);
    ctx.fillRect(0, virtualH - barHeight, virtualW, barHeight);
  }
  if (typeof drawPixelText === "function" && barHeight >= 10) {
    if (bridgeState.title) {
      const titleX = Math.max(8, Math.round((virtualW - bridgeState.title.length * 4) * 0.5));
      drawPixelText(ctx, titleX, 4, bridgeState.title, BRIDGE_PALETTE.goldGlow, BRIDGE_PALETTE.inkPlum);
    }
    if (bridgeState.t >= (bridgeState.skippableAfter ?? 2.2)) {
      const skipText = "[E / SPACE] SKIP";
      const skipX = Math.max(8, virtualW - skipText.length * 4 - 8);
      drawPixelText(ctx, skipX, virtualH - 9, skipText, BRIDGE_PALETTE.skyCream, BRIDGE_PALETTE.inkPlum);
    }
  }

  // Step 8f: Push active speaker line into activeBubbles at priority -3 so DOM #speechBubble renders razor-sharp dialogue.
  if (activeShot && activeShot.line && Array.isArray(activeBubbles)) {
    let speakerName = activeShot.speaker || yourName;
    let bubbleScreenX = heroScreenX;
    let bubbleHeadY = bridgeState.propKind === "firefly_street_ignite" ? heroScreenY - 92 : heroScreenY - 52;

    if (activeShot.speaker === "hero") {
      speakerName = yourName || "R.";
    } else if (activeShot.speaker === "poppy") {
      speakerName = herName || "Poppy";
      bubbleScreenX = typeof poppyScreenX === "number"
        ? Math.max(36, Math.min(virtualW - 36, Math.round(poppyScreenX)))
        : Math.max(36, Math.min(virtualW - 36, heroScreenX - 28));
    } else if (typeof activeShot.speakerX === "number") {
      bubbleScreenX = Math.round(activeShot.speakerX - camX);
      bubbleHeadY = Math.round((activeShot.speakerY ?? bridgeState.heroY) - 52);
    }

    activeBubbles.push({
      name: speakerName,
      text: activeShot.line,
      screenX: Math.max(28, Math.min(virtualW - 28, bubbleScreenX)),
      headY: bubbleHeadY,
      dist: 0,
      priority: -3,
    });
  }
}
