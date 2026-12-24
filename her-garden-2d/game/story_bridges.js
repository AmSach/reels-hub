// Unified Playable 14 Bridging Story Cutscenes Director (BR-01 through BR-14).
// Frames every act transition and major mission with an 8.5s-13.5s 3-shot playable cutscene:
//   - Eased 14px letterbox bars (cubic ease-in and ease-out)
//   - Smooth camera target panning across two-person blocking on verified solid ground
//   - Handcrafted 16-bit props using the locked 48-color master palette (#1b1224 outlines)
//   - One-shot procedural audio cues per shot and polite [E / SPACE] SKIP after 2.2s
//   - Persisted in runtime.stats.memory.bridgesSeen so no bridge ever replays uninvited.

import { groundYAt } from "./level.js";
import {
  createKiteEntity,
  createWindField,
  drawKiteEntity,
  stepKiteEntity,
  stepWindField,
} from "./world_entities.js";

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

function isSkyLanternBossCleared(runtime) {
  return Boolean(runtime?.boss?.defeated);
}

function isBarnCoopWon(runtime) {
  return Boolean(runtime?.chickenCoop?.won);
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
    title: "THE SUNSET PACT",
    minX: 1748,
    maxX: 1844,
    heroX: 1776,
    heroY: 192,
    heroFacing: 1,
    propKind: "valley_overlook_kites",
    duration: 10.5,
    checkPrecondition: (runtime) => {
      const poppyCount = Number(runtime?.stats?.items?.poppies || 0);
      return poppyCount >= 3 || Boolean(runtime?.stats?.hairpinUnlocked);
    },
    shots: [
      {
        from: 0.0,
        to: 3.5,
        focusX: 1768,
        heroX0: 1762,
        heroX1: 1778,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 0,
        speaker: "hero",
        line: "Look past the ridge - see that giant Wishing Tree glowing on the snowy peak?",
      },
      {
        from: 3.5,
        to: 7.1,
        focusX: 1808,
        heroX0: 1778,
        heroX1: 1784,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "hero",
        line: "Tonight is the Moonrise Lantern Festival. Half the valley helped me set up our walk.",
      },
      {
        from: 7.1,
        to: 10.5,
        focusX: 1790,
        heroX0: 1784,
        heroX1: 1792,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "wind",
        speaker: "hero",
        line: "Two diamond kites are waiting up on Windmill Ridge to set the evening breeze!",
      },
    ],
  },
  {
    id: "BR-02a",
    bridgeGroup: "BR-02",
    title: "ROTTEN CANYON TIMBERS",
    minX: 3384,
    maxX: 3422,
    heroX: 3398,
    heroY: 192,
    heroFacing: 1,
    propKind: "rotten_plank_dust",
    duration: 9.2,
    checkPrecondition: (runtime) => !isBridgeRunDone(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.1,
        focusX: 3398,
        heroX0: 3388,
        heroX1: 3398,
        heroFacing: 1,
        heroFrame: 4,
        sfx: "bridgeCrack",
        speaker: "hero",
        line: "Whoa - easy! Winter damp chewed right through these canyon planks.",
      },
      {
        from: 3.1,
        to: 6.2,
        focusX: 3422,
        heroX0: 3398,
        heroX1: 3400,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "hero",
        line: "Watch which boards glow amber and shed dust before they drop.",
      },
      {
        from: 6.2,
        to: 9.2,
        focusX: 3408,
        heroX0: 3400,
        heroX1: 3400,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "hero",
        line: "Stay three steps behind me - if the far cable snaps, jump for my hand!",
      },
    ],
  },
  {
    id: "BR-02b",
    bridgeGroup: "BR-02",
    title: "CLIFF BREATHER & CINNAMON WIND",
    minX: 3662,
    maxX: 3768,
    heroX: 3692,
    heroY: 192,
    heroFacing: -1,
    propKind: "cinnamon_breeze",
    duration: 9.6,
    checkPrecondition: (runtime) => isBridgeRunDone(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.3,
        focusX: 3694,
        heroX0: 3692,
        heroX1: 3692,
        heroFacing: -1,
        heroFrame: 6,
        duetCell: [3, 4],
        duetOwnsPoppy: true,
        speaker: "hero",
        line: "Okay... heart rate officially double normal. My wrist is fine, promise.",
      },
      {
        from: 3.3,
        to: 6.5,
        focusX: 3698,
        heroX0: 3692,
        heroX1: 3692,
        heroFacing: -1,
        heroFrame: 0,
        duetCell: [3, 4],
        duetOwnsPoppy: true,
        speaker: "poppy",
        line: "You caught me with half a second to spare. Do not test the next bridge with your boot.",
      },
      {
        from: 6.5,
        to: 9.6,
        focusX: 3710,
        heroX0: 3686,
        heroX1: 3694,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "wind",
        speaker: "hero",
        line: "Wait - smell that warm spiced cinnamon? Granny Wen is pressing festival cider up on Orchard Hill!",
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
    duration: 9.0,
    checkPrecondition: (runtime) => !isCiderCartWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 2.9,
        focusX: 3888,
        heroX0: 3878,
        heroX1: 3890,
        heroFacing: 1,
        heroFrame: 4,
        sfx: "bridgeCrack",
        speaker: "Granny Wen",
        speakerX: 3908,
        speakerY: 192,
        line: "My wooden wheel-chock just split! All the festival apple cider is rolling downhill!",
      },
      {
        from: 2.9,
        to: 6.0,
        focusX: 3894,
        heroX0: 3890,
        heroX1: 3894,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "hero",
        line: "Grab my hand and hop the tailboard - if wind spun the fork signs, read the chalk arrows on the dirt!",
      },
      {
        from: 6.0,
        to: 9.0,
        focusX: 3892,
        heroX0: 3894,
        heroX1: 3896,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "bell",
        bellNote: 2,
        speaker: "hero",
        line: "Steer with me by the Cider Cart gate [E] before those barrels hit the orchard wall!",
      },
    ],
  },
  {
    id: "BR-03b",
    bridgeGroup: "BR-03",
    title: "ONE STEAMING CIDER MUG",
    minX: 4288,
    maxX: 4376,
    heroX: 4300,
    heroY: 192,
    heroFacing: -1,
    propKind: "shared_cider_mug",
    duration: 10.2,
    checkPrecondition: (runtime) => isCiderCartWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.4,
        focusX: 4304,
        heroX0: 4296,
        heroX1: 4302,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "mugClink",
        speaker: "hero",
        line: "Not one barrel cracked! Granny Wen handed us a hot clay mug of cinnamon press - warm up both hands!",
      },
      {
        from: 3.4,
        to: 6.8,
        focusX: 4298,
        heroX0: 4302,
        heroX1: 4300,
        heroFacing: -1,
        heroFrame: 6,
        speaker: "hero",
        line: "Careful, the rim is hot. Still got an apple-stem dent in my hair from that jump.",
      },
      {
        from: 6.8,
        to: 10.2,
        focusX: 4326,
        heroX0: 4300,
        heroX1: 4308,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "hero",
        line: "Look east - twilight fireflies are drifting out of Bamboo Grove. Jiya needs them for the street!",
      },
    ],
  },
  {
    id: "BR-04a",
    bridgeGroup: "BR-04",
    title: "THE UNLIT FESTIVAL STREET",
    minX: 5436,
    maxX: 5544,
    heroX: 5466,
    heroY: 208,
    heroFacing: -1,
    propKind: "jiya_dark_lantern",
    duration: 9.4,
    checkPrecondition: (runtime) => !isFireflySwarmWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.2,
        focusX: 5462,
        heroX0: 5452,
        heroX1: 5466,
        heroFacing: 1,
        heroFrame: 0,
        speaker: "Jiya",
        speakerX: 5482,
        speakerY: 208,
        line: "Every paper lantern down Bamboo Lane is still dark. The golden swarm fell asleep in the canopy!",
      },
      {
        from: 3.2,
        to: 6.3,
        focusX: 5478,
        heroX0: 5466,
        heroX1: 5470,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 1,
        speaker: "Jiya",
        speakerX: 5482,
        speakerY: 208,
        line: "Without the three high wind-bells waking them in Gold, Rose, and Mint order, not one street lights.",
      },
      {
        from: 6.3,
        to: 9.4,
        focusX: 5468,
        heroX0: 5470,
        heroX1: 5474,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "hero",
        line: "Watch the chime colors as you ring each bell up in the bamboo - we will wake the whole grove!",
      },
    ],
  },
  {
    id: "BR-04b",
    bridgeGroup: "BR-04",
    title: "HEART OF THIRTY-SIX FIREFLIES",
    minX: 6540,
    maxX: 6668,
    heroX: 6568,
    heroY: 192,
    heroFacing: -1,
    propKind: "firefly_street_ignite",
    duration: 11.2,
    checkPrecondition: (runtime) => isFireflySwarmWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.8,
        focusX: 6560,
        heroX0: 6558,
        heroX1: 6568,
        heroFacing: -1,
        heroFrame: 0,
        sfx: "lantern",
        speaker: "hero",
        line: "Hold still - all thirty-six fireflies are circling right around us!",
      },
      {
        from: 3.8,
        to: 7.6,
        focusX: 6582,
        heroX0: 6568,
        heroX1: 6576,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 3,
        speaker: "poppy",
        line: "Look up - Jiya's overhead lanterns are lighting one by one down the whole bamboo lane!",
      },
      {
        from: 7.6,
        to: 11.2,
        focusX: 6574,
        heroX0: 6572,
        heroX1: 6576,
        heroFacing: -1,
        heroFrame: 6,
        speaker: "hero",
        line: "Uh-oh. Felt a raindrop on my nose. Monsoon clouds just rolled over Lotus Pond!",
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
    duration: 9.8,
    checkPrecondition: () => true,
    shots: [
      {
        from: 0.0,
        to: 3.2,
        focusX: 8012,
        heroX0: 8044,
        heroX1: 8022,
        heroFacing: -1,
        heroFrame: 5,
        sfx: "umbrella",
        speaker: "hero",
        line: "Got you! Step right under the red lacquer umbrella before the cloudburst soaks your ribbon.",
      },
      {
        from: 3.2,
        to: 6.6,
        focusX: 8028,
        heroX0: 8022,
        heroX1: 8024,
        heroFacing: -1,
        heroFrame: 5,
        speaker: "hero",
        line: "Rain wrecked my strict festival timetable anyway... hear the drops keeping waltz time on the puddles?",
      },
      {
        from: 6.6,
        to: 9.8,
        focusX: 8042,
        heroX0: 8024,
        heroX1: 8032,
        heroFacing: -1,
        heroFrame: 5,
        sfx: "bell",
        bellNote: 2,
        speaker: "hero",
        line: "Step right under my umbrella before the rain soaks your ribbon. Hear the drops keeping waltz time?",
      },
    ],
  },
  {
    id: "BR-05b",
    bridgeGroup: "BR-05",
    title: "CLEARING STARS OVER THE GLASSHOUSE",
    minX: 8792,
    maxX: 8916,
    heroX: 8820,
    heroY: 208,
    heroFacing: 1,
    propKind: "clearing_stars",
    duration: 9.2,
    checkPrecondition: () => true,
    shots: [
      {
        from: 0.0,
        to: 3.1,
        focusX: 8814,
        heroX0: 8806,
        heroX1: 8820,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "season",
        seasonIdx: 3,
        speaker: "hero",
        line: "Look up - the monsoon clouds just parted cleanly in two.",
      },
      {
        from: 3.1,
        to: 6.2,
        focusX: 8846,
        heroX0: 8820,
        heroX1: 8826,
        heroFacing: 1,
        heroFrame: 3,
        speaker: "poppy",
        line: "Every first evening star is mirroring straight off the Glasshouse conservatory dome ahead.",
      },
      {
        from: 6.2,
        to: 9.2,
        focusX: 8832,
        heroX0: 8826,
        heroX1: 8832,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "hero",
        line: "And the Lantern Night Market lanterns just lit up past the canal. Come on!",
      },
    ],
  },
  {
    id: "BR-06",
    bridgeGroup: "BR-06",
    title: "BEHIND HIS BACK AT THE BAZAAR",
    minX: 9822,
    maxX: 9886,
    heroX: 9844,
    heroY: 208,
    heroFacing: -1,
    propKind: "hidden_gold_card",
    duration: 9.6,
    checkPrecondition: () => true,
    shots: [
      {
        from: 0.0,
        to: 3.2,
        focusX: 9838,
        heroX0: 9840,
        heroX1: 9844,
        heroFacing: -1,
        heroFrame: 6,
        duetCell: [4, 0],
        speaker: "poppy",
        line: "Wait a second. What was that gold-stamped card you just shoved behind your coat?",
      },
      {
        from: 3.2,
        to: 6.4,
        focusX: 9844,
        heroX0: 9844,
        heroX1: 9846,
        heroFacing: -1,
        heroFrame: 6,
        duetCell: [4, 1],
        sfx: "bell",
        bellNote: 1,
        speaker: "hero",
        line: "Card? Zero cards! Definitely just checking my back pocket for loose ring-toss coins!",
      },
      {
        from: 6.4,
        to: 9.6,
        focusX: 9848,
        heroX0: 9846,
        heroX1: 9850,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "hero",
        line: "Step inside the Night Market arch [E] - paint our moonrise lantern, grab a candy apple, tonight is on me.",
      },
    ],
  },
  {
    id: "BR-07a",
    bridgeGroup: "BR-07",
    title: "AUNTIE MEI'S MOONRISE PANIC",
    minX: 10358,
    maxX: 10432,
    heroX: 10386,
    heroY: 192,
    heroFacing: -1,
    propKind: "steaming_tea_trays",
    duration: 9.6,
    checkPrecondition: (runtime) => !isTeaRelayDone(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.2,
        focusX: 10376,
        heroX0: 10382,
        heroX1: 10386,
        heroFacing: -1,
        heroFrame: 0,
        sfx: "bell",
        bellNote: 0,
        speaker: "Auntie Mei",
        speakerX: 10374,
        speakerY: 192,
        line: "Disaster! My delivery boy twisted his ankle on the canal steps and the moonrise bell just rang!",
      },
      {
        from: 3.2,
        to: 6.5,
        focusX: 10384,
        heroX0: 10386,
        heroX1: 10390,
        heroFacing: -1,
        heroFrame: 6,
        speaker: "Auntie Mei",
        speakerX: 10374,
        speakerY: 192,
        line: "If Elders Hsu and Priya do not receive hot jasmine tea in time, nobody blesses tonight's lanterns!",
      },
      {
        from: 6.5,
        to: 9.6,
        focusX: 10396,
        heroX0: 10390,
        heroX1: 10398,
        heroFacing: 1,
        heroFrame: 3,
        speaker: "hero",
        line: "We have got both brass trays! Walk slow past that proud white goose ahead so it bows instead of honking!",
      },
    ],
  },
  {
    id: "BR-07b",
    bridgeGroup: "BR-07",
    title: "THE ELDERS' BLESSING & CREEPING MIST",
    minX: 11032,
    maxX: 11144,
    heroX: 11050,
    heroY: 192,
    heroFacing: 1,
    propKind: "elders_braided_steam",
    duration: 10.6,
    checkPrecondition: (runtime) => isTeaRelayDone(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.6,
        focusX: 11068,
        heroX0: 11044,
        heroX1: 11052,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "mugClink",
        speaker: "Elder Hsu",
        speakerX: 11062,
        speakerY: 192,
        line: "Still piping hot, and not a single drop spilled on the porcelain saucers.",
      },
      {
        from: 3.6,
        to: 7.2,
        focusX: 11074,
        heroX0: 11052,
        heroX1: 11054,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "lantern",
        speaker: "Elder Priya",
        speakerX: 11088,
        speakerY: 192,
        line: "May our tea-hearth flame ride inside your glass lantern all the way to the Wishing Tree.",
      },
      {
        from: 7.2,
        to: 10.6,
        focusX: 11112,
        heroX0: 11054,
        heroX1: 11060,
        heroFacing: 1,
        heroFrame: 6,
        sfx: "wind",
        speaker: "Elder Hsu",
        speakerX: 11062,
        speakerY: 192,
        line: "Tread close together east - thick silver ruin fog is rolling across the cedar trail tonight.",
      },
    ],
  },
  {
    id: "BR-08",
    bridgeGroup: "BR-08",
    title: "SWALLOWED BY SILVER FOG",
    minX: 11504,
    maxX: 11584,
    heroX: 11542,
    heroY: 208,
    heroFacing: -1,
    propKind: "silver_fog_wall",
    duration: 10.8,
    checkPrecondition: (runtime) => !isFogForestCleared(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.5,
        focusX: 11524,
        heroX0: 11530,
        heroX1: 11544,
        heroFacing: 1,
        heroFrame: 1,
        sfx: "wind",
        speaker: "hero",
        line: "Stay right behind my lantern - this ruin mist got thick fast.",
      },
      {
        from: 3.5,
        to: 7.2,
        focusX: 11536,
        heroX0: 11544,
        heroX1: 11566,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "poppy",
        line: "Wait - the whole cedar path just vanished behind a wall of silver mist. Where did your light go?!",
      },
      {
        from: 7.2,
        to: 10.8,
        focusX: 11528,
        heroX0: 11566,
        heroX1: 11578,
        heroFacing: -1,
        heroFrame: 0,
        sfx: "whistle",
        speaker: "hero",
        line: "Do not trust the blue wisps! Step onto the Mist Trail [E] and follow the gold rings of my whistle!",
      },
    ],
  },
  {
    id: "BR-09",
    bridgeGroup: "BR-09",
    title: "THE RUNAWAY BABY LANTERN & CLOCKTOWER INVITE",
    minX: 12692,
    maxX: 12764,
    heroX: 12722,
    heroY: 208,
    heroFacing: -1,
    propKind: "baby_sky_lantern",
    duration: 10.0,
    checkPrecondition: (runtime) => isSkyLanternBossCleared(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.3,
        focusX: 12712,
        heroX0: 12708,
        heroX1: 12720,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "hero",
        line: "Look at Jiya's little runaway sky-lantern spinning circles - it followed us up the terrace!",
      },
      {
        from: 3.3,
        to: 6.7,
        focusX: 12724,
        heroX0: 12720,
        heroX1: 12724,
        heroFacing: 1,
        heroFrame: 0,
        speaker: "poppy",
        line: "It is floating straight past the old Clocktower balcony toward the snowy peak.",
      },
      {
        from: 6.7,
        to: 10.0,
        focusX: 12724,
        heroX0: 12724,
        heroX1: 12726,
        heroFacing: -1,
        heroFrame: 3,
        sfx: "bell",
        bellNote: 4,
        speaker: "hero",
        line: "Door is rusted shut, so I will boost you up the ivy ledges [E] - a meteor shower is starting up top!",
      },
    ],
  },
  {
    id: "BR-10",
    bridgeGroup: "BR-10",
    title: "FIREWORK JAILBREAK AT GOVIND'S BARN",
    minX: 13158,
    maxX: 13244,
    heroX: 13184,
    heroY: 208,
    heroFacing: 1,
    propKind: "pink_firework_barn",
    duration: 9.4,
    checkPrecondition: (runtime) => !isBarnCoopWon(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.1,
        focusX: 13186,
        heroX0: 13172,
        heroX1: 13184,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "firework",
        speaker: "hero",
        line: "Whoa! Somebody down at the plaza set off an early pink test-firework!",
      },
      {
        from: 3.1,
        to: 6.3,
        focusX: 13208,
        heroX0: 13184,
        heroX1: 13190,
        heroFacing: 1,
        heroFrame: 6,
        sfx: "bridgeCrack",
        speaker: "Govind",
        speakerX: 13224,
        speakerY: 208,
        line: "That boom popped my wooden barn latch! Every hen and my Gold Boss Rooster just bolted into the yard!",
      },
      {
        from: 6.3,
        to: 9.4,
        focusX: 13196,
        heroX0: 13190,
        heroX1: 13196,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "hero",
        line: "Help me pen them in! When the Gold Rooster jukes, herd him toward my wide arms for a pincer catch!",
      },
    ],
  },
  {
    id: "BR-11",
    bridgeGroup: "BR-11",
    title: "THIN ICE SHORTCUT ON MIRROR LAKE",
    minX: 14156,
    maxX: 14232,
    heroX: 14178,
    heroY: 208,
    heroFacing: -1,
    propKind: "thin_ice_test",
    duration: 9.4,
    checkPrecondition: (runtime) => !isFrozenLakeCleared(runtime),
    shots: [
      {
        from: 0.0,
        to: 3.1,
        focusX: 14174,
        heroX0: 14168,
        heroX1: 14178,
        heroFacing: 1,
        heroFrame: 4,
        sfx: "bell",
        bellNote: 3,
        speaker: "hero",
        line: "First winter freeze turned Mirror Lake into starlit glass right up to the Shrine bank.",
      },
      {
        from: 3.1,
        to: 6.3,
        focusX: 14184,
        heroX0: 14178,
        heroX1: 14180,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "poppy",
        line: "Did the ice just sing under your boot heel, or are we pretending that sounded solid?",
      },
      {
        from: 6.3,
        to: 9.4,
        focusX: 14176,
        heroX0: 14180,
        heroX1: 14176,
        heroFacing: -1,
        heroFrame: 3,
        speaker: "hero",
        line: "Solid enough near the shore! Take my hand at the Frozen Lake gate [E] - shortcut before moonrise!",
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
    duration: 10.6,
    checkPrecondition: (runtime) => Boolean(runtime?.stats?.memory?.barkusBefriended),
    shots: [
      {
        from: 0.0,
        to: 3.5,
        focusX: 15456,
        heroX0: 15454,
        heroX1: 15462,
        heroFacing: -1,
        heroFrame: 0,
        duetCell: [5, 7],
        sfx: "pet",
        speaker: "poppy",
        line: "He was never mean - just freezing and starving. Look how fast that tea macaron vanished.",
      },
      {
        from: 3.5,
        to: 7.1,
        focusX: 15466,
        heroX0: 15462,
        heroX1: 15466,
        heroFacing: -1,
        heroFrame: 6,
        duetCell: [5, 8],
        speaker: "hero",
        line: "Great, he bit a tooth-mark straight into the gold corner of my satchel card and now we have a dog.",
      },
      {
        from: 7.1,
        to: 10.6,
        focusX: 15482,
        heroX0: 15466,
        heroX1: 15476,
        heroFacing: 1,
        heroFrame: 3,
        sfx: "lantern",
        speaker: "hero",
        line: "Look at him trotting ahead with his ears up. One last quiet walk to the Wishing Tree.",
      },
    ],
  },
  {
    id: "BR-13",
    bridgeGroup: "BR-13",
    title: "THE WHOLE VALLEY GATHERED",
    minX: 16032,
    maxX: 16184,
    heroX: 16068,
    heroY: 192,
    heroFacing: 1,
    propKind: "wishing_tree_hush",
    duration: 12.4,
    checkPrecondition: (runtime) => isDogBossCleared(runtime) && !Boolean(runtime?.stats?.finaleShown),
    shots: [
      {
        from: 0.0,
        to: 4.1,
        focusX: 16068,
        heroX0: 16048,
        heroX1: 16072,
        heroFacing: 1,
        heroFrame: 1,
        sfx: "bell",
        bellNote: 4,
        speaker: "poppy",
        line: "Granny Wen, Auntie Mei, the Elders, even Jiya's little sky-lantern... everyone came up the mountain.",
      },
      {
        from: 4.1,
        to: 8.3,
        focusX: 16124,
        heroX0: 16072,
        heroX1: 16102,
        heroFacing: 1,
        heroFrame: 2,
        sfx: "lantern",
        speaker: "hero",
        line: "Every light glowing in your glass satchel is a mishap you turned into the best part of tonight.",
      },
      {
        from: 8.3,
        to: 12.4,
        focusX: 16182,
        heroX0: 16102,
        heroX1: 16126,
        heroFacing: -1,
        heroFrame: 7,
        speaker: "hero",
        line: "Come stand under the Wishing Tree branches with me. I have been carrying this card all night.",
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
    duration: 11.8,
    checkPrecondition: (runtime) => Boolean(runtime?.stats?.finaleShown),
    shots: [
      {
        from: 0.0,
        to: 3.9,
        focusX: 16368,
        heroX0: 16354,
        heroX1: 16374,
        heroFacing: 1,
        heroFrame: 1,
        sfx: "season",
        seasonIdx: 0,
        speaker: "poppy",
        line: "Look at the eastern sea - peach pre-dawn light is already warming the water beneath the pier.",
      },
      {
        from: 3.9,
        to: 7.9,
        focusX: 16404,
        heroX0: 16374,
        heroX1: 16392,
        heroFacing: 1,
        heroFrame: 0,
        sfx: "lantern",
        speaker: "hero",
        line: "Our painted lantern is still leading the whole drift out toward the morning horizon.",
      },
      {
        from: 7.9,
        to: 11.8,
        focusX: 16396,
        heroX0: 16392,
        heroX1: 16396,
        heroFacing: -1,
        heroFrame: 0,
        speaker: "hero",
        line: "Barkus is curled fast asleep by the lamp post. No more schedules - stay out here as long as you want.",
      },
    ],
  },
];

// Step 3: Canonical 14-group lookup index so callers inspecting the 14 macro bridges have O(1) metadata.
export const STORY_BRIDGE_GROUPS = [
  "BR-01", "BR-02", "BR-03", "BR-04", "BR-05", "BR-06", "BR-07",
  "BR-08", "BR-09", "BR-10", "BR-11", "BR-12", "BR-13", "BR-14",
];

// Step 4: Check whether Poppy just crossed into an unseen story bridge trigger on solid outdoor terrain.
export function checkStoryBridgeTrigger(runtime) {
  if (!runtime || !runtime.player || !runtime.stats) return null;

  // Never interrupt an active indoor room, chapter, modal, rescue, boss fight, or another cutscene.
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
    || runtime.chickenCoop?.active
    || runtime.dogBoss?.active
    || runtime.boss?.active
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
  "BR-02a",
  "BR-02b",
  "BR-03a",
  "BR-04a",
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

    // Inherit ANY nearby live R. on screen (#1: persistent valley companionEntity!) so he NEVER teleports or dashes from the opposite side!
    let liveHeroX = null;
    if (runtime.companionEntity?.active && Math.abs(runtime.companionEntity.x - playerX) < 380) {
      liveHeroX = runtime.companionEntity.x;
    } else if (runtime.openingHost?.active && Math.abs(runtime.openingHost.x - playerX) < 360) {
      liveHeroX = runtime.openingHost.x;
    } else {
      const activeCameo = Array.isArray(runtime.cameos)
        ? runtime.cameos.find((cm) => cm.active && Math.abs((cm.curX ?? cm.x) - playerX) < 320)
        : null;
      if (activeCameo) {
        liveHeroX = activeCameo.curX ?? activeCameo.x;
      } else if (runtime.coopMoments?.handHold?.active && Math.abs(runtime.coopMoments.handHold.heroX - playerX) < 260) {
        liveHeroX = runtime.coopMoments.handHold.heroX;
      } else if (runtime.coopMoments?.bridge?.done && !runtime.coopMoments.bridge.exited && Math.abs(runtime.coopMoments.bridge.heroX - playerX) < 260) {
        liveHeroX = runtime.coopMoments.bridge.heroX;
      } else if (runtime.coopMoments?.tea?.done && !runtime.coopMoments.tea.exited && Math.abs(runtime.coopMoments.tea.heroX - playerX) < 260) {
        liveHeroX = runtime.coopMoments.tea.heroX;
      } else if (runtime.chickenCoop?.won && Math.abs((runtime.chickenCoop.heroX || 0) - playerX) < 260) {
        liveHeroX = runtime.chickenCoop.heroX;
      }
    }

    // If R. wasn't already standing beside Poppy, walk him in smoothly ONLY for non-duet shots!
    // Never slide a frozen coupleDuet sticker across the screen from the far viewport edge!
    let startHeroX = liveHeroX ?? targetMeetX;
    const isDuetShot0 = Boolean(firstShot.duetOwnsPoppy);
    if (isDuetShot0) {
      startHeroX = targetMeetX;
    } else if (liveHeroX === null && typeof runtime.camX === "number") {
      const vw = Number(runtime.virtualW || 480);
      const alreadyAtEastGate = targetMeetX > playerX + 18;
      if (!alreadyAtEastGate) {
        const leftEdge = Math.round(runtime.camX - 24);
        const rightEdge = Math.round(runtime.camX + vw + 24);
        const nearRight = Math.abs(rightEdge - targetMeetX) < Math.abs(leftEdge - targetMeetX);
        const preferredEdge = nearRight ? rightEdge : leftEdge;
        if (groundYAt(preferredEdge) !== null && Math.abs(preferredEdge - targetMeetX) < 280) {
          startHeroX = preferredEdge;
        }
      }
    }
    const groundedY = groundYAt(startHeroX) ?? definition.heroY;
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
      heroOnGround: true,
      heroFacing: firstShot.heroFacing ?? definition.heroFacing,
      heroFrame: firstShot.heroFrame ?? 0,
      heroWalking: false,
      heroWalkPhase: 0,
      propKind: definition.propKind,
      skippableAfter: 1.4,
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
    const easedMove = shotProgress * shotProgress * (3 - 2 * shotProgress);

    const targetFocusX = activeShot.focusX ?? bridgeState.heroX;
    bridgeState.camTargetX += (targetFocusX - bridgeState.camTargetX) * Math.min(1, safeDelta * 3.6);
    helpers?.onPanCamera?.(bridgeState.camTargetX);

    const previousHeroX = bridgeState.heroX;
    const startX = activeShot.duetOwnsPoppy
      ? (activeShot.heroX1 ?? activeShot.heroX0 ?? bridgeState.heroX)
      : (typeof bridgeState.shotStartHeroX === "number"
        ? bridgeState.shotStartHeroX
        : (activeShot.heroX0 ?? bridgeState.heroX));
    const endX = (activeShot.duetOwnsPoppy || Math.abs((activeShot.heroX1 ?? startX) - startX) < 18)
      ? (activeShot.heroX1 ?? startX)
      : startX + Math.sign((activeShot.heroX1 ?? startX) - startX) * Math.min(48, Math.abs((activeShot.heroX1 ?? startX) - startX));
    let candidateHeroX = startX + (endX - startX) * easedMove;
    // Keep R. cleanly >= 34px clear of Poppy ONLY when not rendering a combined coupleDuet frame!
    if (!activeShot.duetOwnsPoppy && player && Math.abs(candidateHeroX - player.x) < 34) {
      const side = (bridgeState.heroX < player.x) ? -1 : 1;
      const nudgedX = player.x + side * 34;
      const altX = player.x - side * 34;
      if (groundYAt(nudgedX) !== null) candidateHeroX = nudgedX;
      else if (groundYAt(altX) !== null) candidateHeroX = altX;
    }
    const prevGy = groundYAt(previousHeroX) ?? bridgeState.heroY;
    const candidateGroundY = groundYAt(candidateHeroX);
    if (candidateGroundY !== null) {
      bridgeState.heroX = candidateHeroX;
      if (Math.abs(candidateGroundY - prevGy) >= 6 && (bridgeState.heroOnGround ?? true)) {
        bridgeState.heroVy = -132;
        bridgeState.heroOnGround = false;
      }
      if ((bridgeState.heroY ?? candidateGroundY) < candidateGroundY - 0.5 || !(bridgeState.heroOnGround ?? true)) {
        bridgeState.heroVy = Math.min(320, (bridgeState.heroVy || 0) + 580 * safeDelta);
        bridgeState.heroY = (bridgeState.heroY ?? candidateGroundY) + bridgeState.heroVy * safeDelta;
        if (bridgeState.heroY >= candidateGroundY) {
          bridgeState.heroY = candidateGroundY;
          bridgeState.heroVy = 0;
          bridgeState.heroOnGround = true;
        }
      } else {
        bridgeState.heroY = candidateGroundY;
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

  if (propKind === "cinnamon_breeze") {
    // Lift spiced-cider aroma ribbons gracefully ABOVE Poppy and R.'s heads so zero lines cut across faces!
    ctx.strokeStyle = "rgba(250, 214, 114, 0.42)";
    ctx.lineWidth = 1.5;
    for (let ribbonIndex = 0; ribbonIndex < 3; ribbonIndex++) {
      const baseY = heroScreenY - 58 - ribbonIndex * 7;
      ctx.beginPath();
      for (let stepIndex = 0; stepIndex <= 8; stepIndex++) {
        const rx = heroScreenX + 76 - stepIndex * 12;
        const ry = baseY + Math.sin(time * 3.0 + stepIndex * 0.65 + ribbonIndex) * 2.8;
        if (stepIndex === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }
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

  if (propKind === "jiya_dark_lantern") {
    // Jiya's unlit ribbed festival street lantern held up waiting for fireflies.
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
    // Ghibli-grade Bamboo Lane Ignition: sagging dark cord + 7 multi-ribbed crimson/gold/peach paper lanterns
    // lighting in a cascading domino wave with iron caps, swaying silk tassels, golden ground/water glow pools & firefly heart!
    const cordY = heroScreenY - 96;
    const cordStartX = heroScreenX - 118;
    const cordEndX = heroScreenX + 86;
    // Sagging lantern cord framed high over the open twilight bamboo sky (never hidden by house roof!)
    ctx.strokeStyle = "#1b1224";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cordStartX, cordY);
    ctx.quadraticCurveTo(heroScreenX - 16, cordY + 14, cordEndX, cordY - 2);
    ctx.stroke();

    // 7 handcrafted multi-ribbed paper lanterns cascading left -> right!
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
      const sag = Math.round(Math.sin(u * Math.PI) * 10);
      const sway = Math.round(Math.sin(time * 2.4 + lampIndex * 1.1) * 1.8);
      const ly = cordY + sag + 8;
      const igniteAt = 0.35 + lampIndex * 0.38;
      const isLit = elapsed >= igniteAt;
      const ignitePop = isLit ? Math.max(0, 1 - (elapsed - igniteAt) * 2.0) : 0;
      const pal = lanternColors[lampIndex % lanternColors.length];

      // Hanging twine
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(lx, cordY + sag, 1, 6);

      if (isLit) {
        const glowR = 26 + ignitePop * 20 + Math.sin(time * 4 + lampIndex) * 2;
        const glow = ctx.createRadialGradient(lx + sway, ly + 6, 2, lx + sway, ly + 6, glowR);
        glow.addColorStop(0, "rgba(255, 244, 226, 0.72)");
        glow.addColorStop(0.45, "rgba(250, 214, 114, 0.36)");
        glow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx + sway, ly + 6, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Ignition shock ring burst popping right as each lantern catches light!
        if (ignitePop > 0.05) {
          ctx.save();
          ctx.strokeStyle = `rgba(250, 214, 114, ${(ignitePop * 0.85).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(lx + sway, ly + 6, 8 + (1 - ignitePop) * 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Warm golden lantern pool reflecting on grass & bamboo water below!
        const pool = ctx.createRadialGradient(lx + sway, heroScreenY + 4, 1, lx + sway, heroScreenY + 4, 24);
        pool.addColorStop(0, "rgba(250, 214, 114, 0.24)");
        pool.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = pool;
        ctx.fillRect(lx + sway - 24, heroScreenY - 12, 48, 28);
      }

      // Iron top cap & outlined ribbed paper globe (warm pre-ember tint before ignition so zero dead black boxes!)
      const gx = lx + sway;
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(gx - 4, ly - 1, 9, 2);
      ctx.fillRect(gx - 6, ly + 1, 13, 12);
      ctx.fillRect(gx - 4, ly + 13, 9, 2);
      ctx.fillStyle = isLit ? pal[0] : "#5c4048";
      ctx.fillRect(gx - 5, ly + 2, 11, 10);
      ctx.fillStyle = isLit ? pal[1] : "#7a585c";
      ctx.fillRect(gx - 4, ly + 3, 9, 8);
      if (isLit) {
        ctx.fillStyle = pal[2];
        ctx.fillRect(gx - 2, ly + 4, 5, 6);
      } else {
        ctx.fillStyle = "#e59638";
        ctx.fillRect(gx - 1, ly + 6, 3, 2);
      }
      // Subtle horizontal paper ribs
      ctx.fillStyle = "rgba(27, 18, 36, 0.35)";
      ctx.fillRect(gx - 5, ly + 5, 11, 1);
      ctx.fillRect(gx - 5, ly + 9, 11, 1);

      // Swaying crimson/gold silk tassel underneath
      ctx.fillStyle = isLit ? "#fad672" : "#3a384e";
      ctx.fillRect(gx, ly + 15, 1, 4);
      ctx.fillStyle = isLit ? "#d83e3b" : "#2b283c";
      ctx.fillRect(gx + Math.round(Math.sin(time * 4.2 + lampIndex) * 1.4), ly + 19, 2, 4);
    }

    // Travelling golden spark comet racing down the cord lighting lanterns 1 -> 7!
    const cometU = (elapsed - 0.15) / (7 * 0.38);
    if (cometU >= 0 && cometU <= 1.05) {
      const clampedU = Math.max(0, Math.min(1, cometU));
      const comX = Math.round(cordStartX + (cordEndX - cordStartX) * clampedU);
      const comY = Math.round(cordY + Math.sin(clampedU * Math.PI) * 10);
      for (let tail = 0; tail < 6; tail++) {
        const tu = Math.max(0, clampedU - tail * 0.025);
        const tx = Math.round(cordStartX + (cordEndX - cordStartX) * tu);
        const ty = Math.round(cordY + Math.sin(tu * Math.PI) * 10);
        ctx.fillStyle = tail === 0 ? "#fff4e2" : tail < 3 ? "#fad672" : "rgba(248, 188, 200, 0.6)";
        ctx.fillRect(tx - (tail === 0 ? 2 : 1), ty - (tail === 0 ? 2 : 1), tail === 0 ? 5 : 3, tail === 0 ? 5 : 3);
      }
      ctx.fillStyle = "rgba(255, 244, 226, 0.45)";
      ctx.beginPath();
      ctx.arc(comX, comY, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // 36 sweeping fireflies with curved motion trails rising from bamboo into a grand overhead heart!
    const riseBlend = Math.min(1, elapsed / 2.6);
    const heartCenterX = Number.isFinite(poppyScreenX)
      ? Math.round((heroScreenX + poppyScreenX) * 0.5)
      : heroScreenX + 16;
    const heartCenterY = Math.round(heroScreenY - 22 - riseBlend * 30);
    const heartBeatScale = (0.72 + riseBlend * 0.72) * (1 + Math.sin(time * 4.8) * 0.08);
    for (let index = 0; index < 36; index++) {
      const paramT = (index / 36) * Math.PI * 2 + time * 0.55;
      const rawHeartX = 16 * Math.pow(Math.sin(paramT), 3);
      const rawHeartY = -(13 * Math.cos(paramT) - 5 * Math.cos(2 * paramT) - 2 * Math.cos(3 * paramT) - Math.cos(4 * paramT));
      const fx = Math.round(heartCenterX + rawHeartX * 1.45 * heartBeatScale);
      const fy = Math.round(heartCenterY + rawHeartY * 1.15 * heartBeatScale);
      // Soft trailing streak for liquid 16-bit motion readability!
      const prevT = paramT - 0.18;
      const pfx = Math.round(heartCenterX + 16 * Math.pow(Math.sin(prevT), 3) * 1.45 * heartBeatScale);
      const pfy = Math.round(heartCenterY - (13 * Math.cos(prevT) - 5 * Math.cos(2 * prevT) - 2 * Math.cos(3 * prevT) - Math.cos(4 * prevT)) * 1.15 * heartBeatScale);
      ctx.strokeStyle = index % 3 === 0 ? "rgba(248, 188, 200, 0.36)" : "rgba(250, 214, 114, 0.36)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pfx, pfy);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
      ctx.fillRect(fx - 2, fy - 2, 7, 7);
      ctx.fillStyle = index % 4 === 0 ? "#fff4e2" : index % 3 === 0 ? BRIDGE_PALETTE.sakuraLit : BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(fx, fy, 3, 3);
    }

    // Gentle upward festival petal cascade once the final lantern catches glow!
    if (elapsed >= 4.8) {
      for (let pi = 0; pi < 14; pi++) {
        const px = Math.round(heartCenterX - 78 + ((pi * 17 + Math.round(time * 18)) % 176));
        const py = Math.round(heroScreenY - ((elapsed - 4.8) * 26 + pi * 11) % 108);
        ctx.fillStyle = pi % 2 === 0 ? "#f8bcc8" : "#fad672";
        ctx.fillRect(px, py, 3, 2);
      }
    }
    return;
  }

  if (propKind === "red_umbrella_open") {
    // Red lacquer umbrella canopy shielding Poppy & R. with silver raindrop splashes off the rim.
    const canopyX = heroScreenX - 10;
    const canopyY = heroScreenY - 40;
    if (imgs?.umbrellaSheet) {
      const openFrame = Math.min(5, Math.floor(Math.min(1, elapsed / 0.55) * 5));
      ctx.drawImage(imgs.umbrellaSheet, openFrame * 48, 0, 48, 40, canopyX - 24, canopyY - 12, 48, 40);
    } else {
      ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
      ctx.fillRect(canopyX - 17, canopyY - 5, 34, 9);
      ctx.fillStyle = BRIDGE_PALETTE.poppyRed;
      ctx.fillRect(canopyX - 16, canopyY - 4, 32, 7);
      ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
      ctx.fillRect(canopyX - 1, canopyY - 7, 2, 18);
    }
    ctx.fillStyle = BRIDGE_PALETTE.waterFoam;
    for (let beadIndex = 0; beadIndex < 6; beadIndex++) {
      const side = beadIndex % 2 === 0 ? -1 : 1;
      const beadAge = (time * 3.2 + beadIndex * 0.35) % 1;
      const bx = Math.round(canopyX + side * (16 + beadAge * 8));
      const by = Math.round(canopyY + 2 + beadAge * 10);
      ctx.fillRect(bx, by, 2, 1);
    }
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
    // Gold-cornered Festival Ticket & crimson wax seal peeking 7px behind R.'s back + 2px blush!
    const backDir = -(bridgeState.heroFacing || -1);
    const cardX = heroScreenX + backDir * 11;
    const cardY = heroScreenY - 22;
    ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
    ctx.fillRect(cardX - 4, cardY - 4, 9, 7);
    ctx.fillStyle = BRIDGE_PALETTE.creamPaper;
    ctx.fillRect(cardX - 3, cardY - 3, 7, 5);
    ctx.fillStyle = BRIDGE_PALETTE.goldGlow;
    ctx.fillRect(cardX + 1, cardY - 3, 3, 3);
    ctx.fillStyle = BRIDGE_PALETTE.poppyRed;
    ctx.fillRect(cardX - 1, cardY - 1, 2, 2);
    // 2px pink cheek blush on R. when caught hiding the card.
    const cheekX = heroScreenX + (bridgeState.heroFacing || -1) * 4;
    ctx.fillStyle = BRIDGE_PALETTE.sakuraLit;
    ctx.fillRect(cheekX, heroScreenY - 31, 2, 1);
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
    const fogProgress = Math.max(0, Math.min(1, (elapsed - 1.2) / 5.4));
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
    if (elapsed >= 7.2) {
      const wavePhase = ((elapsed - 7.2) * 1.1) % 1;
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
    // Jiya's escaped shy baby lantern peeking by R.'s coat then floating happily toward the Clocktower!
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
  poppyScreenX = null
) {
  if (!ctx || !bridgeState || bridgeState.done) return;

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
    heroVisibility = Math.max(0.06, 1 - Math.max(0, (bridgeState.t - 2.6) / 3.2));
  }
  const activeShot = bridgeState.activeShot || (bridgeState.shots && bridgeState.shots[0]) || null;
  const duetCell = activeShot?.duetCell;
  const hasDuetPose = Array.isArray(duetCell) && imgs?.coupleDuet && bridgeState.propKind !== "barkus_macaron_truce";

  if (heroScreenX > -48 && heroScreenX < virtualW + 48) {
    ctx.save();
    ctx.globalAlpha = heroVisibility;
    ctx.fillStyle = "rgba(27, 18, 36, 0.28)";
    ctx.fillRect(heroScreenX - 9, heroScreenY - 2, 18, 3);

    const idleBob = bridgeState.heroWalking ? 0 : (Math.sin(time * 3.1) > 0.55 ? -1 : 0);
    ctx.translate(heroScreenX, heroScreenY + idleBob);
    ctx.scale(bridgeState.heroFacing >= 0 ? 1 : -1, 1);

    if (hasDuetPose) {
      const [duetRow, duetCol] = duetCell;
      ctx.drawImage(imgs.coupleDuet, duetCol * 64, duetRow * 56, 64, 56, -32, -50, 64, 56);
    } else if (imgs?.companion) {
      const companionCol = Math.max(0, Math.min(7, Number(bridgeState.heroFrame) || 0));
      ctx.drawImage(imgs.companion, companionCol * 48, 0, 48, 48, -24, -42, 48, 48);
    } else {
      ctx.fillStyle = BRIDGE_PALETTE.inkDeep;
      ctx.fillRect(-7, -34, 14, 34);
      ctx.fillStyle = "#2e5c5c";
      ctx.fillRect(-6, -24, 12, 18);
    }
    ctx.restore();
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
    let bubbleHeadY = heroScreenY - 52;

    if (activeShot.speaker === "hero") {
      speakerName = yourName || "R.";
    } else if (activeShot.speaker === "poppy") {
      speakerName = herName || "Poppy";
      bubbleScreenX = Math.max(36, Math.min(virtualW - 36, heroScreenX - 28));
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
