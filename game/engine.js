import {
  BIOMES,
  BONUS_CAT_NOTE,
  ITEM_CATALOG,
  LANTERN_WHISPERS,
  LETTERS,
  MEMORY_STARS,
  PERSONAL_CONFIG,
  SECRET_CATALOG,
  SECRET_LETTER_13,
  WORLD_WIDTH,
  biomeAt,
  buildPathSummary,
  detectStoryMode,
  getClimaxPayload,
  getReactivePostscript,
} from "./story_pack.js";
import {
  BARKUS_POST_DEFEAT_RANGE_X,
  COMPANION_CAMEOS,
  COURSE_AWNINGS,
  COURSE_BANNERS,
  COURSE_CANAL_SKIFF,
  COURSE_CANAL_WATER_Y,
  COURSE_CLIMBABLES,
  COURSE_DASH_RINGS,
  COURSE_ZONES,
  CRUMBLING_BRIDGES,
  FIREFLY_CHASE,
  FOREVER_PIER_X0,
  FOREVER_PIER_X1,
  FROG_PAD_INDICES,
  GIANT_CAT,
  GUST_ZONE,
  INITIAL_BUNNIES,
  LANDMARKS,
  LANTERNS,
  LILYPADS,
  LOTUS_ISLAND_RANGE,
  MOVING_PLATFORMS,
  MUD_ZONES,
  MUSHROOMS,
  PERCHED_BIRDS,
  POLAROID_PICKUPS,
  PUDDLE_SPOTS,
  QUIET_SNOW_WALK_X0,
  RAIN_ZONE,
  ROUTE_ZONES,
  SCATTER,
  SHRINE_FINALE_X,
  STATIC_PLATFORMS,
  TASK_ITEMS,
  TERRAIN_SPANS,
  THORNS,
  WATERFALL_MIST,
  WISHING_BARKUS_X,
  WISHING_TREE_SPECTATORS,
  WISHING_TREE_X,
  WATER_ZONES,
  WINDBREAK_WALLS,
  WIND_BELLS,
  courseAt,
  groundSpanAt,
  groundYAt,
  mudZoneAt,
  puddleAt,
  surfaceTypeAt,
  waterZoneAt,
} from "./level.js";
import { GardenAudio } from "./audio.js";
import {
  activeBeatForCutscene,
  computeCompletion,
  createSpecialCutscene,
  drawSpecialCutscene,
  evalLetterTask,
  stepSpecialCutscene,
} from "./cutscenes.js";
import {
  APPLE_TREES,
  BOUNCE_LANTERNS,
  ECHO_PEDESTALS,
  FIREFLY_JARS,
  GRAMOPHONES,
  LANTERN_STRINGS,
  MUSIC_BOX_MOODS,
  SIDEQUEST_CATALOG,
  SIDEQUEST_PICKUPS,
  SIGNPOSTS,
  SKIP_SPOTS,
  SPYGLASSES,
  STONE_CAIRNS,
  TEA_STALLS,
  TOD_MODES,
  UPDRAFTS,
  WELL_WISHES,
  WISHING_WELLS,
  WORLD_GATES,
} from "./sidequests.js";
import {
  BUNTING_STRINGS,
  LADDERS,
  MARKET_ARCHES,
  MARKET_STALLS,
  VILLAGERS,
  VILLAGE_BACKROW,
  VILLAGE_HOUSES,
} from "./market.js";
import {
  DEFAULT_STYLE,
  DRESS_STYLES,
  EAR_ACCESSORIES,
  HAIR_STYLES,
  SCARF_STYLES,
  WARDROBE_MIRRORS,
  buildStyledDuetSheet,
  buildStyledPoppySheet,
  drawEarAccessory,
} from "./wardrobe.js";
import {
  CHIME_GATES,
  KITE_RIBBONS,
  MESSENGER_CRANE_WAYPOINTS,
  NOTE_RINGS,
} from "./world_fun.js";
import {
  INDOOR_DOOR,
  createIndoorState,
  drawIndoorRoom,
  nearestIndoorStation,
  stepIndoorRoom,
  triggerIndoorCatPet,
  triggerIndoorTeaMagic,
} from "./indoor.js";
import {
  createSpyglassView,
  drawSpyglassPOV,
  stepSpyglassView,
} from "./spyglass.js";
import {
  comfortPassiveBoss,
  createPassiveBoss,
  drawPassiveBoss,
  stepPassiveBoss,
} from "./passive_boss.js";
import {
  BRIDGE_RUN,
  LANTERN_TOSS,
  TEA_RUN,
  createCoopMoments,
  drawCoopMoments,
  interactCoopMoments,
  isAnyCoopMomentExclusive,
  isAnyCoopMomentShowingHero,
  restoreBridgePlanks,
  stepCoopMoments,
} from "./coop_moments.js";
import {
  createStoneDuel,
  cycleStoneDuelType,
  drawStoneDuel,
  stepStoneDuel,
  triggerStoneDuelThrow,
} from "./stone_duel.js";
import {
  DOG_ARENA,
  befriendBarkus,
  createDogBoss,
  drawDogBoss,
  igniteNearbyBrazier,
  resetDogBossRound,
  scoopFromDrift,
  startPatchUpR,
  stepDogBoss,
  throwPlayerSnowball,
  triggerBroomClash,
} from "./dog_boss.js";
import {
  evaluateGuidanceLadder,
  getSavedBeat,
  recordBeatCleared,
  recordMissionFail,
} from "./guidance_director.js";
import {
  awardFestivalLight,
  downloadKeepsakeStrip,
  drawActorBacklightRim,
  drawFestivalBackLantern,
  drawPinnedTreePolaroids,
  drawSignatureOverlay,
  triggerSignatureMoment,
} from "./photo_reel.js";
import { POLAROID_SLOTS_CONFIG } from "./photo_slots_config.js";
import {
  createMicroAnimState,
  drawMicroCoupleOverlay,
  drawMicroWorldUnderlay,
  stepMicroAnimations,
  triggerOverheadItemHold,
} from "./micro_animations.js";
import {
  checkStoryBridgeTrigger,
  drawStoryBridge,
  drawStoryBridgeBackProps,
  drawBambooStreetLanternRack,
  skipStoryBridge,
  stepStoryBridge,
} from "./story_bridges.js";
import {
  adoptCompanionAt,
  createCompanionEntity,
  createKiteEntity,
  createWindField,
  createWindLetterEntity,
  drawCompanionEntity,
  drawCompanionWithWeather,
  drawKiteEntity,
  stepBunnyBrain,
  stepCompanionEntity,
  stepFrogBrain,
  stepKiteEntity,
  stepWindField,
  stepWindLetterEntity,
} from "./world_entities.js";
import {
  RAIN_DANCE_SPOT,
  createRainDance,
  drawRainDance,
  onRainDanceKey,
  startRainDance,
  stepRainDance,
} from "./rain_dance.js";
import {
  KITE_GATE,
  createKiteChapter,
  drawKiteChapter,
  interactKiteChapter,
  stepKiteChapter,
} from "./chapter_kite.js";
import {
  CART_GATE,
  createCartChapter,
  drawCartChapter,
  interactCartChapter,
  stepCartChapter,
} from "./chapter_cart.js";
import {
  NIGHT_MARKET_GATE,
  createMarketChapter,
  drawMarketChapter,
  interactMarketChapter,
  stepMarketChapter,
} from "./chapter_market.js";
import {
  TOWER_GATE,
  createTowerChapter,
  drawTowerChapter,
  interactTowerChapter,
  stepTowerChapter,
} from "./chapter_tower.js";
import {
  ICE_GATE,
  createIceChapter,
  drawIceChapter,
  interactIceChapter,
  stepIceChapter,
} from "./chapter_ice.js";
import {
  NO_ROAST_LINES,
  buildCallbackQuestions,
  getMemoryVillagerLine,
  hydrateMemory,
  loadMetaState,
  makeDefaultMemory,
  saveMetaState,
} from "./world_memory.js";
import {
  computeCameoSpawnX,
  createCompanionState,
  stepUnifiedCameo,
} from "./companion_director.js";
import {
  LANTERN_CARRY_START,
  createLanternCarry,
  createPacingDirector,
  drawLanternCarry,
  stepLanternCarry,
  stepPacingDirector,
} from "./pace_director.js";
import {
  FIREFLY_DJ_SPOT,
  GRAFTED_TREE_SPOT,
  POINT_COMMENTS,
  SCARAB_JARS,
  SILENCE_CHOICE_SPOT,
  UMBRELLA_SOCKETS,
  WHISPER_SECRETS,
  WINDMILL_CRANK,
  createRainNotes,
  drawMinigameWorldProps,
  stepRainNotes,
} from "./minigames.js";
import {
  BROOK_SLUICE_POS,
  GLASSHOUSE_THERMAL_ZONE,
  RUIN_MOAT_PILLARS,
  WINDMILL_UPDRAFT_ZONE,
  createValleyMechanicsState,
  drawValleyMechanicsBack,
  drawValleyMechanicsFore,
  drawValleyMechanicsPrompts,
  triggerPierBarkusFetch,
  triggerPierBarkusWhistle,
  getRuinMoatPillarTopY,
  interactValleyMechanics,
  stepValleyMechanics,
} from "./valley_mechanics.js";
import {
  collectVisibleLights,
  createIblLightingState,
  drawIblAtmospherePass,
  drawIblLitSprite,
  sampleSkyEnvironment,
} from "./ibl_lighting.js";
import {
  computeCornerNudgeX,
  computeWallSlideSafeMove,
  enforceActorInvariants,
  expDamp,
  sweepCrossedY,
  sweepOneWayLanding,
} from "./physics_guard.js";

// Step 1: Adaptive virtual SNES-era resolution (fixed 270px crisp vertical height, width scales smoothly 280..640px across 9:19.5 -> 4:3 -> 16:10 -> 16:9 -> 21:9!).
let VIRTUAL_W = 480;
const VIRTUAL_H = 270;
const TILE = 16;
const DOLL_SIZE = 48;
const FIXED_DT = 1 / 120;
const TARGET_RENDER_FPS = 60;
const RENDER_DT = 1 / TARGET_RENDER_FPS;
let lastTs = 0;
let renderAccum = 0;
let forceRenderNext = true;
let renderedFrameCount = 0;
let totalRafTickCount = 0;
const SAVE_KEY = "her_garden_poppy_v3";
const SAVE_VERSION = 2;
const STORY_MODE = detectStoryMode();

// Four smooth valley seasons with borderless poetic transition cards & crossfaded atmospheres!
const SEASONS = [
  { id: "spring", idx: 0, eyebrow: "SEASON I", title: "Spring", sub: "Twelve notes down the valley", x0: 0, x1: 3600, tint: [255, 232, 200, 0.03] },
  { id: "autumn", idx: 1, eyebrow: "SEASON II", title: "Autumn", sub: "Orchard cider and the village lane", x0: 3600, x1: 5400, tint: [229, 150, 56, 0.11] },
  { id: "monsoon", idx: 2, eyebrow: "SEASON III", title: "Monsoon", sub: "Bamboo chimes and pond rain", x0: 5400, x1: 9000, tint: [98, 128, 158, 0.13] },
  { id: "winter", idx: 3, eyebrow: "SEASON IV", title: "Starlight Frost", sub: "Glasshouse, snow pass, and the tree", x0: 9000, x1: WORLD_WIDTH + 1, tint: [110, 134, 210, 0.11] },
];

function seasonAt(x) {
  return SEASONS.find((s) => x >= s.x0 && x < s.x1) || SEASONS[SEASONS.length - 1];
}

// Smooth 260px distance-based crossfade weights across seasonal borders (zero sudden snaps!).
function computeSeasonWeights(x) {
  const weights = { spring: 0, autumn: 0, monsoon: 0, winter: 0 };
  const band = 260;
  const smooth = (t) => t * t * (3 - 2 * t);
  if (x < 3600 - band) weights.spring = 1;
  else if (x < 3600 + band) {
    const f = smooth((x - (3600 - band)) / (band * 2));
    weights.spring = 1 - f; weights.autumn = f;
  } else if (x < 5400 - band) weights.autumn = 1;
  else if (x < 5400 + band) {
    const f = smooth((x - (5400 - band)) / (band * 2));
    weights.autumn = 1 - f; weights.monsoon = f;
  } else if (x < 9000 - band) weights.monsoon = 1;
  else if (x < 9000 + band) {
    const f = smooth((x - (9000 - band)) / (band * 2));
    weights.monsoon = 1 - f; weights.winter = f;
  } else weights.winter = 1;
  return weights;
}

const PAL = {
  inkDeep: "#1b1224",
  inkPlum: "#2c1b33",
  skyCream: "#fce4bc",
  cloudShadow: "#c99cae",
  cloudLit: "#fff4e2",
  creamPaper: "#f7ecd8",
  sakuraMid: "#db80a2",
  sakuraLit: "#f8bcc8",
  poppyRed: "#d83e3b",
  goldAmber: "#e59638",
  goldGlow: "#fad672",
  waterDeep: "#1e3b68",
  waterMid: "#316794",
  waterBright: "#58a0c4",
  waterFoam: "#c9ebf2",
  midPine: "#2e5c5c",
};

const POPPY_EXPRS = {
  happy: [0, 5],
  blush: [1, 5],
  surprised: [2, 5],
  thoughtful: [3, 5],
  ouch: [4, 5],
  sad: [5, 5],
  sparkle: [6, 5],
  proposal_yes: [7, 5],
  pickup: [5, 4],
  bouquet: [6, 4],
  celebrate: [7, 4],
  sit: [4, 6],
  hug_letter: [5, 6],
  look_back: [6, 6],
  wave: [5, 0],
  yawn: [4, 0],
  soft_smile: [2, 0],
};

const COMPANION_FRAMES = {
  idle: 0,
  walk0: 1,
  walk1: 2,
  wave: 3,
  crouch: 4,
  rain_umbrella: 5,
  nervous_rub: 6,
  bouquet: 7,
};

const FONT_3X5 = {
  A: [".#.", "#.#", "###", "#.#", "#.#"],
  B: ["##.", "#.#", "##.", "#.#", "##."],
  C: [".##", "#..", "#..", "#..", ".##"],
  D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"],
  F: ["###", "#..", "##.", "#..", "#.."],
  G: [".##", "#..", "#.#", "#.#", ".##"],
  H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  J: ["..#", "..#", "..#", "#.#", ".#."],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"],
  L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"],
  N: ["#.#", "###", "###", "###", "#.#"],
  O: [".#.", "#.#", "#.#", "#.#", ".#."],
  P: ["##.", "#.#", "##.", "#..", "#.."],
  Q: [".#.", "#.#", "#.#", ".##", "..#"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"],
  S: [".##", "#..", ".#.", "..#", "##."],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"],
  V: ["#.#", "#.#", "#.#", "#.#", ".#."],
  W: ["#.#", "#.#", "###", "###", "#.#"],
  X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."],
  Z: ["###", "..#", ".#.", "#..", "###"],
  "0": ["###", "#.#", "#.#", "#.#", "###"],
  "1": [".#.", "##.", ".#.", ".#.", "###"],
  "2": ["##.", "..#", ".#.", "#..", "###"],
  "3": ["##.", "..#", ".#.", "..#", "##."],
  "4": ["#.#", "#.#", "###", "..#", "..#"],
  "5": ["###", "#..", "##.", "..#", "##."],
  "6": [".##", "#..", "###", "#.#", ".#."],
  "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": [".#.", "#.#", "###", "#.#", ".#."],
  "9": [".#.", "#.#", ".##", "..#", "##."],
  "/": ["..#", "..#", ".#.", "#..", "#.."],
  "%": ["#.#", "..#", ".#.", "#..", "#.#"],
  "&": [".#.", "#..", ".#.", "#.#", ".##"],
  "-": ["...", "...", "###", "...", "..."],
  ":": ["...", ".#.", "...", ".#.", "..."],
  ".": ["...", "...", "...", "...", ".#."],
  "?": ["##.", "..#", ".#.", "...", ".#."],
  "!": [".#.", ".#.", ".#.", "...", ".#."],
  "[": [".##", ".#.", ".#.", ".#.", ".##"],
  "]": ["##.", ".#.", ".#.", ".#.", "##."],
  ">": ["#..", ".#.", "..#", ".#.", "#.."],
  "<": ["..#", ".#.", "#..", ".#.", "..#"],
  "+": ["...", ".#.", "###", ".#.", "..."],
  "(": ["..#", ".#.", ".#.", ".#.", "..#"],
  ")": ["#..", ".#.", ".#.", ".#.", "#.."],
  "'": [".#.", ".#.", "...", "...", "..."],
  ",": ["...", "...", "...", ".#.", "#.."],
  " ": ["...", "...", "...", "...", "..."],
};

function drawPixelText(targetCtx, x, y, text, color, shadowColor) {
  const pyBase = Math.round(y);
  const upper = String(text).toUpperCase();
  if (shadowColor) {
    targetCtx.fillStyle = shadowColor;
    let cursor = Math.round(x);
    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT_3X5[upper[i]] || FONT_3X5[" "];
      for (let row = 0; row < 5; row++) {
        const bits = glyph[row];
        for (let col = 0; col < 3; col++) {
          if (bits[col] === "#") targetCtx.fillRect(cursor + col + 1, pyBase + row + 1, 1, 1);
        }
      }
      cursor += 4;
    }
  }
  targetCtx.fillStyle = color;
  let cursor = Math.round(x);
  for (let i = 0; i < upper.length; i++) {
    const glyph = FONT_3X5[upper[i]] || FONT_3X5[" "];
    for (let row = 0; row < 5; row++) {
      const bits = glyph[row];
      for (let col = 0; col < 3; col++) {
        if (bits[col] === "#") targetCtx.fillRect(cursor + col, pyBase + row, 1, 1);
      }
    }
    cursor += 4;
  }
}

// Gentle tactile haptics gated behind real user gesture (zero Chromium console warnings on load!).
let hasUserGesture = false;
function buzz(pattern) {
  if (!hasUserGesture) return;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch (_err) {
    // Ignore unsupported vibration API.
  }
}

// Step 2: Asset manifest (Phase 0 preserved + Phase 1 + Living-World v2).
const ASSET_MANIFEST = {
  skyMorning: "./assets/phase0/parallax_0_sky.png",
  skySunset: "./assets/world/sky_sunset.png",
  skyTwilight: "./assets/world/sky_twilight.png",
  skyMoonlit: "./assets/world/sky_moonlit.png",
  clouds: "./assets/phase0/parallax_1_clouds.png",
  horizon: "./assets/phase0/parallax_2_horizon.png?v=20261226x",
  midHills: "./assets/phase0/parallax_3_mid_hills.png",
  nearTerrace: "./assets/world/bg_meadow_near.png",
  foreground: "./assets/phase0/parallax_6_foreground.png",
  tiles: "./assets/world/tiles_world.png",
  poppy: "./assets/world/poppy_sheet.png",
  emotes: "./assets/world/poppy_emotes.png",
  companion: "./assets/world/companion_sheet.png",
  companionAction: "./assets/world/companion_action_sheet.png",
  barnHouse: "./assets/world/barn_house.png",
  coopPen: "./assets/world/coop_pen.png",
  hayBale: "./assets/world/hay_bale.png",
  giantCat: "./assets/world/giant_cat.png",
  barkusPier: "./assets/world/barkus_pier_sheet.png",
  valleyMechanicsSheet: "./assets/world/valley_mechanics_sheet.png",
  dogBoss: "./assets/world/dog_boss_sheet.png",
  umbrella: "./assets/world/red_umbrella.png",
  umbrellaSheet: "./assets/world/umbrella_sheet.png",
  windBell: "./assets/world/wind_bell.png",
  windbreak: "./assets/world/windbreak_wall.png",
  frog: "./assets/world/frog_sheet.png",
  butterfly: "./assets/world/butterfly_sheet.png",
  polaroid: "./assets/world/polaroid_pickup.png",
  photoPlaceholder: "./assets/world/photo_placeholder.png",
  windmill: "./assets/phase0/windmill.png",
  windmillBlades8: "./assets/world/windmill_blades_8.png",
  sakura: "./assets/phase0/sakura_tree.png",
  mailbox: "./assets/phase0/mailbox.png",
  lantern: "./assets/phase0/stone_lantern.png",
  torii: "./assets/phase0/torii_gate.png",
  bunny: "./assets/phase0/bunny_sheet.png",
  envelope: "./assets/phase0/envelope_glow.png",
  boat: "./assets/phase0/paper_boat.png",
  wishingTree: "./assets/world/wishing_tree.png",
  shrineArch: "./assets/world/shrine_arch.png",
  willow: "./assets/world/willow_tree.png",
  bamboo: "./assets/world/bamboo_cluster.png",
  ruinArch: "./assets/world/ruin_arch.png",
  koi: "./assets/world/koi_sheet.png",
  bird: "./assets/world/bird_sheet.png",
  hearts: "./assets/world/heart_hud.png",
  appleTree: "./assets/world/apple_tree.png",
  glasshouse: "./assets/world/glasshouse_arch.png",
  teaStall: "./assets/world/tea_stall.png",
  wishingWell: "./assets/world/wishing_well.png",
  worldProps: "./assets/world/world_props.png",
  marketStalls: "./assets/world/market_stalls.png",
  marketArch: "./assets/world/market_arch.png",
  villagers: "./assets/world/villagers_sheet.png",
  collectPoppy: "./assets/world/collect_poppy.png",
  collectCrystal: "./assets/world/collect_crystal.png",
  villageHouses: "./assets/world/village_houses.png",
  villageHousesExt: "./assets/world/village_houses_ext.png",
  villageBackrow: "./assets/world/village_backrow.png",
  bgOrchard: "./assets/world/bg_orchard.png",
  bgBamboo: "./assets/world/bg_bamboo.png",
  bgLotus: "./assets/world/bg_lotus.png",
  bgWinter: "./assets/world/bg_winter.png",
  wardrobeMirror: "./assets/world/wardrobe_mirror.png",
  groundStrata: "./assets/world/ground_strata.png",
  groundStrataStone: "./assets/world/ground_strata_stone.png",
  coupleDuet: "./assets/world/couple_duet_sheet.png?v=20261228b",
  coupleDuetMask: "./assets/world/couple_duet_poppy_mask.png?v=20261228b",
  coupleRainDance: "./assets/world/couple_rain_dance_sheet.png?v=20261228g",
  coupleRainDanceMask: "./assets/world/couple_rain_dance_poppy_mask.png?v=20261228g",
  coupleIceSkate: "./assets/world/couple_ice_skate_sheet.png?v=20261228g",
  coupleIceSkateMask: "./assets/world/couple_ice_skate_poppy_mask.png?v=20261228g",
  towerSummitDuet: "./assets/world/tower_summit_duet.png?v=20261228k",
  festivalActors: "./assets/world/festival_actors_sheet.png",
  interactExt: "./assets/world/poppy_interact_ext_sheet.png?v=20261227g",
};

const CHAPTER_GATE_LIST = [
  { kind: "kite", gate: KITE_GATE, create: createKiteChapter, step: stepKiteChapter, draw: drawKiteChapter, interact: interactKiteChapter },
  { kind: "cart", gate: CART_GATE, create: createCartChapter, step: stepCartChapter, draw: drawCartChapter, interact: interactCartChapter },
  { kind: "market", gate: NIGHT_MARKET_GATE, create: createMarketChapter, step: stepMarketChapter, draw: drawMarketChapter, interact: interactMarketChapter },
  { kind: "tower", gate: TOWER_GATE, create: createTowerChapter, step: stepTowerChapter, draw: drawTowerChapter, interact: interactTowerChapter },
  { kind: "ice", gate: ICE_GATE, create: createIceChapter, step: stepIceChapter, draw: drawIceChapter, interact: interactIceChapter },
];

const CHAPTER_INTRO_LINES = {
  kite: "Good wind tonight. Take the red one.",
  cart: "Brakes gave out. Hop on the back!",
  market: "Market's still open. Come take a look.",
  tower: "Door's locked. Guess we're climbing.",
  ice: "Lake's frozen over. Give me your hand.",
};

function isCoreChapterCleared(kind) {
  const lights = runtime.stats.memory?.festivalLights || [];
  const beats = runtime.stats.memory?.beatsCleared || {};
  if (kind === "tower") {
    return (Array.isArray(lights) && (lights.includes("clocktower") || lights.includes("tower")))
      || (beats.tower || 0) >= 4;
  }
  if (kind === "ice") {
    return (Array.isArray(lights) && (lights.includes("ice_rescue") || lights.includes("ice")))
      || (beats.ice || 0) >= 4;
  }
  if (kind === "barkus") {
    return Boolean(runtime.dogBoss?.defeated);
  }
  return false;
}

function beginChapterEntryTransition(entry) {
  if (!entry) return false;
  const lights = runtime.stats.memory?.festivalLights || [];
  const alreadyWon = Array.isArray(lights) && (
    lights.includes(entry.kind)
    || (entry.kind === "tower" && lights.includes("clocktower"))
    || (entry.kind === "ice" && lights.includes("ice_rescue"))
  );
  const savedBeat = alreadyWon ? 1 : getSavedBeat(runtime.stats, entry.kind);
  // Preserve live parkour momentum (vx, vy, onGround) so entry glides smoothly instead of hitting a brick wall!
  runtime.player.vx = Math.max(-165, Math.min(165, runtime.player.vx || 0));
  runtime.player.vy = Number.isFinite(runtime.player.vy) ? runtime.player.vy : 0;
  runtime.player.umbrellaOpen = false;
  runtime.player.manualUmbrella = false;
  runtime.player.umbrellaProg = 0;
  const liveGateHero = getLiveHeroPosition(entry.gate.x, 380);
  const startHeroX = liveGateHero ? liveGateHero.x : Math.max(entry.gate.x - 160, runtime.camX - 24);
  runtime.chapterTransition = {
    phase: "enter",
    kind: entry.kind,
    savedBeat,
    returnX: runtime.player.x,
    returnY: groundYAt(runtime.player.x) ?? entry.gate.y,
    returnFacing: runtime.player.facing >= 0 ? 1 : -1,
    returnHeroX: liveGateHero ? liveGateHero.x : (entry.gate.x + 18),
    returnHeroY: liveGateHero ? liveGateHero.y : (groundYAt(entry.gate.x + 18) ?? entry.gate.y),
    gateX: entry.gate.x,
    gateY: entry.gate.y,
    heroX: startHeroX,
    heroY: liveGateHero ? liveGateHero.y : (groundYAt(startHeroX) ?? entry.gate.y),
    heroWalking: false,
    heroWalkPhase: 0,
    settleT: 0,
    line: CHAPTER_INTRO_LINES[entry.kind] || "Ready? Let's go in.",
    t: 0,
    duration: 2.15,
  };
  toggleStyleDrawer(false);
  runtime.whisperTimer = 0;
  document.getElementById("whisperBar")?.classList.remove("on");
  audio.playTaskUnlock?.();
  return true;
}

function getChapterSpec(kind) {
  return CHAPTER_GATE_LIST.find((entry) => entry.kind === kind) || null;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Missing asset: " + url));
    img.src = url;
  });
}

// Step 3: Canvases, audio, portrait renderers, and state.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d", { alpha: false });
ctx.imageSmoothingEnabled = false;

const reflectCanvas = document.createElement("canvas");
reflectCanvas.width = VIRTUAL_W;
reflectCanvas.height = VIRTUAL_H;
const reflectCtx = reflectCanvas.getContext("2d");
reflectCtx.imageSmoothingEnabled = false;

const flipCanvas = document.createElement("canvas");
flipCanvas.width = VIRTUAL_W;
flipCanvas.height = 76;
const flipCtx = flipCanvas.getContext("2d");
flipCtx.imageSmoothingEnabled = false;

const lightCanvas = document.createElement("canvas");
lightCanvas.width = VIRTUAL_W;
lightCanvas.height = VIRTUAL_H;
const lightCtx = lightCanvas.getContext("2d");
lightCtx.imageSmoothingEnabled = false;

const lightGlowCanvas = document.createElement("canvas");
lightGlowCanvas.width = 128;
lightGlowCanvas.height = 128;
const lightGlowCtx = lightGlowCanvas.getContext("2d");
const lightGlowGrad = lightGlowCtx.createRadialGradient(64, 64, 9, 64, 64, 64);
lightGlowGrad.addColorStop(0, "rgba(0,0,0,0.96)");
lightGlowGrad.addColorStop(0.55, "rgba(0,0,0,0.42)");
lightGlowGrad.addColorStop(1, "rgba(0,0,0,0)");
lightGlowCtx.fillStyle = lightGlowGrad;
lightGlowCtx.fillRect(0, 0, 128, 128);

let ambientReady = false;
function syncViewportSize() {
  const isCoarsePortrait = window.matchMedia?.("(pointer: coarse)")?.matches && window.innerHeight >= window.innerWidth;
  const isNarrowPhone = window.innerWidth <= 900 && window.innerHeight >= window.innerWidth;
  const useStackedPhone = isCoarsePortrait || isNarrowPhone;
  const shellPadX = 0;
  const shellPadY = useStackedPhone ? 62 : 0;
  const availW = Math.max(240, window.innerWidth - shellPadX);
  const availH = Math.max(220, window.innerHeight - shellPadY);
  const rawRatio = availW / availH;
  // Full edge-to-edge viewport scaling across laptops, desktops, ultrawides & dual monitors!
  const prevW = VIRTUAL_W;
  // Keep minimum 16:9 (480x270) virtual stage so narrow split windows never crop chapters or actors.
  const nextW = Math.max(480, Math.min(1920, Math.round(VIRTUAL_H * rawRatio)));
  if (nextW !== VIRTUAL_W || canvas.width !== nextW) {
    VIRTUAL_W = nextW;
    if (ambientReady) runtime.virtualW = VIRTUAL_W;
    canvas.width = VIRTUAL_W;
    canvas.height = VIRTUAL_H;
    reflectCanvas.width = VIRTUAL_W;
    reflectCanvas.height = VIRTUAL_H;
    flipCanvas.width = VIRTUAL_W;
    flipCanvas.height = 76;
    lightCanvas.width = VIRTUAL_W;
    lightCanvas.height = VIRTUAL_H;
    ctx.imageSmoothingEnabled = false;
    reflectCtx.imageSmoothingEnabled = false;
    flipCtx.imageSmoothingEnabled = false;
    lightCtx.imageSmoothingEnabled = false;
    // Scale ambient sky rain/petals/swallows proportionally whenever monitor widens so right side stays lush!
    if (nextW > prevW && ambientReady) {
      const targetRain = Math.round(62 * (nextW / 480));
      while (runtime.rainDrops.length < targetRain) {
        runtime.rainDrops.push({ x: Math.random() * nextW, y: Math.random() * VIRTUAL_H, speed: 240 + Math.random() * 80 });
      }
      const targetPetals = Math.round(38 * (nextW / 480));
      while (runtime.petals.length < targetPetals) {
        runtime.petals.push({
          x: Math.random() * nextW,
          y: Math.random() * VIRTUAL_H,
          vx: 10 + Math.random() * 14,
          vy: 12 + Math.random() * 12,
          phase: Math.random() * Math.PI * 2,
          color: runtime.petals.length % 3 === 0 ? PAL.sakuraLit : runtime.petals.length % 3 === 1 ? PAL.sakuraMid : PAL.creamPaper,
          transient: false,
        });
      }
      const targetSwallows = Math.round(6 * (nextW / 480));
      while (runtime.swallows.length < targetSwallows) {
        runtime.swallows.push({ x: Math.random() * nextW, y: 26 + Math.random() * 54, speed: 14 + Math.random() * 14, phase: Math.random() * Math.PI * 2 });
      }
    }
  }
  const isDual = rawRatio >= 3.2;
  document.body.dataset.dualMonitor = isDual ? "1" : "0";
  // Fill 100% of desktop/landscape windows edge-to-edge without black framing or distortion!
  const frameEl = document.querySelector(".stage-frame");
  if (frameEl) {
    const aspect = VIRTUAL_W / VIRTUAL_H;
    if (!useStackedPhone && rawRatio >= 16 / 9 - 0.02 && rawRatio <= 1920 / 270 + 0.02) {
      frameEl.style.aspectRatio = "auto";
      frameEl.style.width = "100vw";
      frameEl.style.height = "100dvh";
    } else {
      frameEl.style.aspectRatio = `${VIRTUAL_W} / ${VIRTUAL_H}`;
      frameEl.style.width = `min(${availW}px, ${(availH * aspect).toFixed(1)}px)`;
      frameEl.style.height = "auto";
    }
  }
  forceRenderNext = true;
}
syncViewportSize();
window.addEventListener("resize", syncViewportSize);
window.addEventListener("orientationchange", syncViewportSize);

// Offscreen 48x48 mask canvas for exact silhouette-clipped mud spatters & wet sheen on Poppy.
const poppyFxCanvas = document.createElement("canvas");
poppyFxCanvas.width = DOLL_SIZE;
poppyFxCanvas.height = DOLL_SIZE;
const poppyFxCtx = poppyFxCanvas.getContext("2d");
poppyFxCtx.imageSmoothingEnabled = false;

const letterPortraitCtx = document.getElementById("letterPortrait").getContext("2d");
letterPortraitCtx.imageSmoothingEnabled = false;
const climaxPortraitCtx = document.getElementById("climaxPortrait").getContext("2d");
climaxPortraitCtx.imageSmoothingEnabled = false;

const audio = new GardenAudio();
const imgs = {};
let styledPoppyImg = null;
let styledDuetImg = null;
let styledRainDanceImg = null;
let styledIceSkateImg = null;
let styledImgs = imgs;
const keys = new Set();

function refreshStyledPoppy() {
  if (!imgs.poppy) return;
  const activeStyle = runtime.stats.style || DEFAULT_STYLE;
  styledPoppyImg = buildStyledPoppySheet(imgs.poppy, activeStyle);
  if (imgs.coupleDuet) {
    styledDuetImg = buildStyledDuetSheet(imgs.coupleDuet, imgs.coupleDuetMask, activeStyle);
  }
  if (imgs.coupleRainDance) {
    styledRainDanceImg = buildStyledDuetSheet(imgs.coupleRainDance, imgs.coupleRainDanceMask, activeStyle);
  }
  if (imgs.coupleIceSkate) {
    styledIceSkateImg = buildStyledDuetSheet(imgs.coupleIceSkate, imgs.coupleIceSkateMask, activeStyle);
  }
  const hasAnyCustom = (styledDuetImg && styledDuetImg !== imgs.coupleDuet)
    || (styledRainDanceImg && styledRainDanceImg !== imgs.coupleRainDance)
    || (styledIceSkateImg && styledIceSkateImg !== imgs.coupleIceSkate);
  styledImgs = hasAnyCustom
    ? {
        ...imgs,
        coupleDuet: styledDuetImg || imgs.coupleDuet,
        coupleRainDance: styledRainDanceImg || imgs.coupleRainDance,
        coupleIceSkate: styledIceSkateImg || imgs.coupleIceSkate,
      }
    : imgs;
}

function isRInjured() {
  return Boolean(
    runtime.stats?.memory?.rBandaid
    || runtime.dogBoss?.injuryState === "waiting"
    || runtime.dogBoss?.injuryState === "healing"
    || (runtime.dogBoss?.heroWindedTimer || 0) > 0
  );
}

function resetCourseState(courseId = null) {
  for (const br of runtime.bridges) {
    if (!br.courseId) continue;
    if (!courseId || br.courseId === courseId) {
      br.state = "idle";
      br.timer = 0;
    }
  }
  if (!runtime.courseRingCooldowns) runtime.courseRingCooldowns = {};
  for (const cr of COURSE_DASH_RINGS) {
    if (!courseId || cr.courseId === courseId) {
      runtime.courseRingCooldowns[cr.id] = 0;
    }
  }
  if (!runtime.awningSag) runtime.awningSag = {};
  if (!runtime.bannerSag) runtime.bannerSag = {};
  if (!runtime.courseFalls) runtime.courseFalls = { glass_canal: 0, ruin_spires: 0 };
  if (!Number.isFinite(runtime.canalSkiffX)) runtime.canalSkiffX = 10540;
}

// Handcrafted 16-bit helper for curved ribbed hanging paper lanterns (replaces flat nested squares).
function drawPaperBounceLantern(targetCtx, bx, by, time, seedX, swayPx = 0, showRope = true, squash = 0, ropeTopY = null) {
  if (showRope) {
    const ropeTop = ropeTopY !== null ? ropeTopY : Math.max(0, by - 28);
    targetCtx.strokeStyle = "rgba(27, 18, 36, 0.62)";
    targetCtx.lineWidth = 1;
    targetCtx.beginPath();
    targetCtx.moveTo(bx - Math.round(swayPx * 0.3), ropeTop);
    targetCtx.quadraticCurveTo(bx - Math.round(swayPx * 0.15), Math.round((ropeTop + by - 8) * 0.5), bx, by - 8);
    targetCtx.stroke();
  }
  const glow = targetCtx.createRadialGradient(bx, by, 2, bx, by, 18);
  glow.addColorStop(0, "rgba(250, 214, 114, 0.34)");
  glow.addColorStop(0.55, "rgba(242, 107, 74, 0.14)");
  glow.addColorStop(1, "rgba(250, 214, 114, 0)");
  targetCtx.fillStyle = glow;
  targetCtx.beginPath();
  targetCtx.arc(bx, by, 18, 0, Math.PI * 2);
  targetCtx.fill();

  const wAdd = Math.round(squash * 2);
  const hSub = Math.round(squash * 2);
  // Wrought-iron top cap & hanging ring
  targetCtx.fillStyle = PAL.inkDeep;
  targetCtx.fillRect(bx - 1, by - 9 + hSub, 2, 2);
  targetCtx.fillRect(bx - 4, by - 7 + hSub, 8, 2);
  // Rounded curved globe outline (stepped pixel silhouette, zero boxy corners!)
  targetCtx.fillRect(bx - 5 - wAdd, by - 5 + hSub, 10 + wAdd * 2, 10 - hSub);
  targetCtx.fillRect(bx - 7 - wAdd, by - 3 + hSub, 14 + wAdd * 2, 6 - Math.min(2, hSub));
  // Crimson ribbed paper body + sunlit left sheen
  targetCtx.fillStyle = "#b82e34";
  targetCtx.fillRect(bx - 4 - wAdd, by - 4 + hSub, 8 + wAdd * 2, 8 - hSub);
  targetCtx.fillStyle = "#d83e3b";
  targetCtx.fillRect(bx - 6 - wAdd, by - 2 + hSub, 12 + wAdd * 2, 4 - Math.min(2, hSub));
  targetCtx.fillStyle = "#e59638";
  targetCtx.fillRect(bx - 4, by - 3 + hSub, 8, 6 - Math.min(2, hSub));
  targetCtx.fillStyle = PAL.goldGlow;
  targetCtx.fillRect(bx - 3, by - 2 + hSub, 6, 4 - Math.min(2, hSub));
  targetCtx.fillStyle = PAL.cloudLit;
  targetCtx.fillRect(bx - 1, by - 1 + hSub, 2, 2);
  // Curved bamboo rib notches & warm brass rim
  targetCtx.fillStyle = "rgba(27, 18, 36, 0.42)";
  targetCtx.fillRect(bx - 4 - wAdd, by, 1, 1);
  targetCtx.fillRect(bx + 3 + wAdd, by, 1, 1);
  targetCtx.fillRect(bx - 1, by - 4 + hSub, 1, 1);
  targetCtx.fillRect(bx + 1, by - 4 + hSub, 1, 1);
  // Bottom cap & gently swaying silk tassel
  targetCtx.fillStyle = PAL.inkDeep;
  targetCtx.fillRect(bx - 4, by + 5, 8, 2);
  const tSway = Math.round(Math.sin(time * 3.1 + seedX * 0.08) * 1.4);
  targetCtx.fillStyle = "#c89442";
  targetCtx.fillRect(bx, by + 7, 1, 2);
  targetCtx.fillStyle = PAL.goldGlow;
  targetCtx.fillRect(bx + tSway, by + 9, 2, 4);
  targetCtx.fillStyle = "#d83e3b";
  targetCtx.fillRect(bx + tSway, by + 12, 2, 1);
}

function getCourseWindState(timeSec) {
  // Smooth 6.0s rhythmic crosswind cycle on Course 2 (3.6s golden tailwind, 2.4s cool headwind).
  const phase = ((timeSec % 6.0) + 6.0) % 6.0;
  return phase < 3.6
    ? { kind: "tailwind", dir: 1, accel: 110, dashBoost: 1.4 }
    : { kind: "headwind", dir: -1, accel: -115, dashBoost: 0.92 };
}

function stepHeroWeather(actor, dt, moveSpeed = 0) {
  // Mirror Poppy's mud & wetness logic onto R. so boots and coat get scuffed in mud/rain and rinse in puddles!
  if (!actor) return;
  actor.dirt = Number(actor.dirt) || 0;
  actor.wetness = Number(actor.wetness) || 0;
  const inMud = Boolean(mudZoneAt(actor.x, actor.y));
  const inPuddle = Boolean(puddleAt(actor.x, actor.y));
  const inRain = runtime.rainAlpha > 0.25;
  const speedRatio = Math.min(1.5, Math.abs(moveSpeed) / 90);
  if (inMud) {
    actor.dirt = Math.min(1, actor.dirt + (0.14 + speedRatio * 0.45) * dt);
    if (moveSpeed > 20 && Math.random() < 0.08) spawnDust(actor.x, actor.y - 1, 1, "#5d3b2b");
  } else if (inPuddle) {
    actor.wetness = Math.min(1, actor.wetness + dt * 0.65);
    actor.dirt = Math.max(0, actor.dirt - dt * 0.36);
  } else if (inRain) {
    actor.wetness = Math.min(1, actor.wetness + dt * 0.22);
    actor.dirt = Math.max(0, actor.dirt - dt * 0.14);
  } else {
    actor.wetness = Math.max(0, actor.wetness - dt * 0.03);
    if (moveSpeed > 45 && actor.dirt > 0.08) actor.dirt = Math.max(0, actor.dirt - dt * 0.12);
  }
}

function makeDefaultStats() {
  return {
    foundIds: new Set(),
    skippedIds: new Set(),
    returnedIds: new Set(),
    bookmarkedIds: new Set(),
    litLanternIds: new Set(["l-meadow-1"]),
    memoryIds: new Set(),
    polaroidIds: new Set(),
    pickedTaskIds: new Set(),
    pickedSideIds: new Set(),
    sidequestsDone: new Set(),
    pedestalsLit: new Set(),
    jarsOpen: new Set(),
    secretsFound: new Set(),
    items: {},
    postcards: 0,
    apples: 0,
    mintLeaves: 0,
    teaBrewed: false,
    wishRibbons: 0,
    lanternsLaunched: 0,
    skipsDone: 0,
    cairnHeights: { "cn-1": 1, "cn-2": 2, "cn-3": 1, "cn-4": 2 },
    todModeIdx: 0,
    musicModeIdx: 0,
    grand100Seen: false,
    heardVillagers: new Set(),
    townCheersDone: false,
    collectedRings: new Set(),
    caughtKites: new Set(),
    gatesCleared: new Set(),
    style: { ...DEFAULT_STYLE },
    routeScore: { highroad: 0, waterside: 0 },
    chaseWon: false,
    bonusCatRead: false,
    choices: {},
    answer: null,
    thornHits: 0,
    ripplesCount: 0,
    windCalls: 0,
    openingSeen: false,
    memory: makeDefaultMemory(),
    finaleShown: false,
    finaleDismissed: false,
  };
}

// Interactive opening scene alternating cleanly between Companion (R.) and Poppy via sharp #speechBubble!
const OPENING_SCRIPT = [
  { who: "R.", text: "Hey. Come walk with me for a minute." },
  { who: "Poppy", text: "Wait, what is all this?" },
  { who: "R.", text: "Left a few notes around. Nothing fancy.", giveLetter: true },
  { who: "R.", text: "First one's right there." },
];

const runtime = {
  time: 0,
  accumulator: 0,
  cloudDrift: 0,
  camX: 0,
  virtualW: VIRTUAL_W,
  crouchCam: 0,
  sprintCam: 0,
  parallaxDrift: 0,
  hitstop: 0,
  shake: 0,
  shakeAmp: 0,
  crt: false,
  modalOpen: false,
  activeLetterId: null,
  lingeringLetter: null,
  lingeringPolaroid: null,
  drawerOpen: false,
  lastBiomeId: "meadow",
  lastSeasonId: "spring",
  seasonCardTimer: 0,
  seasonSweep: null,
  seasonTint: [255, 232, 200, 0.03],
  seasonWeights: { spring: 1, autumn: 0, monsoon: 0, winter: 0 },
  windCd: 0,
  styleOpen: false,
  indoor: null,
  crane: { x: 204, y: 170, idx: 0, wing: 0 },
  activeGate: null,
  ringCombo: 0,
  ringComboTimer: 0,
  whisperTimer: 0,
  toastTimer: 0,
  respawnFade: 0,
  doorFade: 0,
  windmillPhase: 0,
  windmillRpm: 4.2,
  windmillCrankAngle: -0.55,
  umbrellaDip: 0,
  umbrellaDipVel: 0,
  skipThrowAnim: 0,
  skipThrowDir: 1,
  deathSeq: null,
  bandaidTimer: 0,
  rescueCount: 0,
  wellWishCount: 0,
  wellBlessTimer: 0,
  cutscene: null, // null | { t, companionX, zoom, letterbox, shownModal }
  opening: null, // null | { phase, step, compX, letterbox, gifted, exitTimer }
  openingHost: null, // persistent grounded R. staying beside mailbox after Opening so he NEVER vanishes!
  companionEntity: createCompanionEntity(256, 208), // continuous valley-wide player-style teammate R.!
  windField: createWindField(220),
  ridgeKites: [
    createKiteEntity({ id: "fence-crimson", kind: "crimson", anchorX: 1872, anchorY: 192, lineLength: 126, startX: 1916, startY: 72 }),
    createKiteEntity({ id: "fence-teal", kind: "teal", anchorX: 1924, anchorY: 192, lineLength: 118, startX: 1962, startY: 88 }),
    createKiteEntity({ id: "ridge-crimson", kind: "crimson", anchorX: 2386, anchorY: 208, lineLength: 132, startX: 2430, startY: 82 }),
    createKiteEntity({ id: "ridge-teal", kind: "teal", anchorX: 2404, anchorY: 208, lineLength: 122, startX: 2456, startY: 96 }),
  ],
  titleOpen: false,
  meta: loadMetaState(),
  pacing: createPacingDirector(),
  lanternCarry: createLanternCarry(),
  scarabJars: SCARAB_JARS.map((j) => ({ ...j })),
  umbrellaSockets: UMBRELLA_SOCKETS.map((s) => ({ ...s })),
  rainNotes: createRainNotes(),
  umbrellaTilt: 0,
  raccoonTimer: 0,
  mountainEyeTimer: 0,
  spyglassView: null,
  noteEscape: null, // null | { active, x, y, teasesLeft, ... }
  letter12Scene: null, // null | { t, compX, groundY, opened, sparkDone, catchBurstDone, hearts }
  camLeadX: 0,
  walkBantersSeen: new Set(),
  walkBanterState: null,
  coopMoments: createCoopMoments(),
  zoomAmt: 0,
  zoomTimer: 0,
  zoomDur: 0.5,
  zoomFocusX: 240,
  zoomFocusY: 135,
  noiseLevel: 0,
  scatterRef: SCATTER,
  callbackStep: 0,
  callbackFeedback: "",
  callbackWrongClicks: {},
  callbackDone: false,
  askNoClicks: 0,
  askRoast: "",
  hasJumpedOnce: false,
  doubleJumpUsedCount: 0,
  signBubble: null,
  activePrompt: null,
  wishCoins: [],
  magicPopups: [],
  magicHelix: [],
  cairnHealedIds: new Set(),
  craftScene: null,
  chaseIntro: null,
  rainMoment: null,
  companion: createCompanionState(),
  boss: createPassiveBoss(),
  dogBoss: createDogBoss(),
  specialCutscene: null, // 3 secret cutscenes + 14s Grand 100% Dawn finale!
  activeChapter: null, // null | { kind: "kite"|"cart"|"market"|"fog"|"tower"|"ice", state }
  rainDance: createRainDance(),
  storyBridge: null,
  microAnim: createMicroAnimState(),
  photoReel: [],
  slowMoTimer: 0,
  rimLightTimer: 0,
  signatureBanner: null,
  heroLanternFlight: null,
  fireflyHeart: null,
  lockNoticeCd: 0,
  rainCrouchTimer: 0,
  ciderWarmTimer: 0,
  spyglassTimer: 0,
  fallingApples: [],
  guideBird: null, // { x, y, vx, vy, targetX, targetY, t, phase: "guide"|"circle"|"leave", trail: [] }
  idleGuideTimer: 0,
  courierBirds: [
    { x0: 4720, y0: 96, x1: 5080, y1: 112, t: 0.0, speed: 0.24, cargo: "letter" },
    { x0: 4890, y0: 118, x1: 5280, y1: 98, t: 0.48, speed: 0.20, cargo: "twig" },
    { x0: 6620, y0: 92, x1: 7020, y1: 108, t: 0.22, speed: 0.22, cargo: "petal" },
    { x0: 6810, y0: 112, x1: 7110, y1: 88, t: 0.72, speed: 0.26, cargo: "letter" },
    { x0: 9270, y0: 98, x1: 9640, y1: 114, t: 0.15, speed: 0.21, cargo: "letter" },
    { x0: 9460, y0: 110, x1: 9810, y1: 92, t: 0.62, speed: 0.25, cargo: "petal" },
  ],
  skippingPebbles: [],
  skipRipples: [],
  skipGame: null, // null | { spot, stoneIdx, charging, power, powerDir, angleDeg, angleDir, manualAngle, t }
  stoneDuel: null,
  skipStoneCursor: 0,
  bounceLanterns: BOUNCE_LANTERNS.map((bl) => ({ ...bl, squash: 0 })),
  lanternCombo: 0,
  courseFalls: { glass_canal: 0, ruin_spires: 0 },
  canalSkiffX: 10540,
  awningSag: {},
  bannerSag: {},
  thornPatchState: {},
  ledgeGrabTimer: 0,
  ledgeGrabTarget: null,
  shootingStars: [],
  autoCooldowns: {},
  updraftSoundCd: 0,
  appleTrees: APPLE_TREES.map((t) => ({ ...t, shake: 0 })),
  miniCardTimer: 0,
  miniCardAction: null,
  climaxStage: "ask",
  stats: makeDefaultStats(),
  checkpoint: { x: 152, y: 208, id: "l-meadow-1" },
  player: {
    x: 152,
    y: 208,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    inWater: false,
    wasInWater: false,
    wetTimer: 0,
    wetness: 0,
    dirt: 0,
    wasDirty: false,
    surface: "grass",
    runCharge: 0,
    skidTimer: 0,
    shakeOffTimer: 0,
    dryIdleTimer: 0,
    dropThroughTimer: 0,
    breathTimer: 1.4,
    raftVx: 0,
    wallSlideDir: 0,
    airJumps: 1,
    coyote: 0,
    jumpBuffer: 0,
    crouch: false,
    wasCrouch: false,
    twirlTimer: 0,
    pickupTimer: 0,
    landTimer: 0,
    invulnTimer: 0,
    hurtTimer: 0,
    hearts: 3,
    animTime: 0,
    idleTime: 0,
    footstepTimer: 0,
    ridingId: null,
    scaleX: 1,
    scaleY: 1,
    deathSpin: 0,
    expr: null,
    exprTimer: 0,
    emoteIdx: -1,
    emoteTimer: 0,
    celebrating: false,
    umbrellaOpen: false,
    umbrellaProg: 0,
    umbrellaPhase: "closed",
    umbrellaPopBurstDone: false,
    manualUmbrella: false,
    dashTimer: 0,
    dashCd: 0,
    airDashReady: true,
    diving: false,
    slideTimer: 0,
    sheltered: false,
  },
  // Dynamic Cliffside gust cycle: calm -> warn -> blast!
  gust: { cycle: 0, state: "calm", strength: 0, warned: false },
  // Bamboo Grove 3 iron wind-bells + Firefly Chase!
  bells: WIND_BELLS.map((b) => ({ ...b, rung: false, swing: 0 })),
  chase: { active: false, won: false, stage: 1, returning: false, timer: 0, x: FIREFLY_CHASE.startX, y: FIREFLY_CHASE.startY, pulse: 0 },
  cat: { ...GIANT_CAT, awake: false, wakeTimer: 0 },
  // Rain intensity smoothly crossfading across Act IV Lotus Pond.
  rainAlpha: 0,
  rainDrops: [],
  // Rare brief Companion NPC cameo actors (real walk-in -> face Poppy -> linger -> solid-ground safe walk-out!).
  cameos: COMPANION_CAMEOS.map((c) => ({
    ...c,
    active: false,
    done: false,
    phase: "idle",
    timer: 0,
    curX: c.x + 88,
    curY: c.y,
    facing: -1,
    gifted: false,
    umbrellaProg: 0,
    edgeFade: 1,
  })),
  villagerStates: VILLAGERS.map((v) => ({
    id: v.id,
    curX: v.x,
    patrolDir: v.id.length % 2 === 0 ? 1 : -1,
    walking: false,
    bubbleTimer: 0,
    lineIdx: -1,
    cooldown: 0,
    facing: -1,
  })),
  // Wildlife: bunnies (pettable!), frogs on lilypads, bow-landing butterflies!
  bunnies: INITIAL_BUNNIES.map((b, i) => ({ ...b, hopTimer: i * 0.9, friendlyTimer: 0 })),
  frogs: FROG_PAD_INDICES.map((padIdx) => {
    const pad = LILYPADS[padIdx];
    return { padIdx, x: pad.x + 8, y: pad.y + 4, state: "sit", vx: 0, vy: 0, respawnTimer: 0, blink: 0 };
  }),
  butterflies: [],
  lanterns: LANTERNS.map((l) => ({ ...l })),
  bridges: CRUMBLING_BRIDGES.map((b) => ({ ...b, state: "idle", timer: 0 })),
  mushrooms: MUSHROOMS.map((m) => ({ ...m, squash: 0 })),
  lilypads: LILYPADS.map((lp, idx) => ({ ...lp, dip: 0, phase: idx * 0.7 })),
  moving: MOVING_PLATFORMS.map((mp) => ({ ...mp, x: mp.x0, y: mp.y0, prevX: mp.x0, prevY: mp.y0 })),
  scatterBend: SCATTER.map(() => 0),
  scatterBendVel: SCATTER.map(() => 0),
  footprints: [],
  puddleRipples: [],
  perchedBirds: PERCHED_BIRDS.map((b) => ({ ...b, x: b.x, y: b.y, state: "sit", vx: 0, vy: 0, respawn: 0, hop: Math.random() * 6 })),
  koiFish: [],
  swallows: [],
  petals: [],
  fireflies: [],
  dust: [],
  swooshes: [],
  rings: [],
  afterimages: [],
  afterimageCd: 0,
  ripples: [],
  skyLanterns: [],
  valleyMechanics: createValleyMechanicsState(),
  ibl: createIblLightingState(),
  iblVisibleLights: [],
  physicsGuardStats: { nanFixes: 0, boundFixes: 0, unstuckFixes: 0, cornerNudges: 0 },
  djFireflies: [],
  gramoNoteTimer: 0,
  gramoBanner: "",
  gramoBannerTimer: 0,
  windRibbons: [],
  confetti: [],
  bubbleTimer: 0,
};

// Seed rain streaks, koi fish, swallows, petals, fireflies, and butterflies.
for (let i = 0; i < 62; i++) {
  runtime.rainDrops.push({ x: Math.random() * VIRTUAL_W, y: Math.random() * VIRTUAL_H, speed: 240 + Math.random() * 80 });
}
for (const wz of WATER_ZONES) {
  if (!wz.koi) continue;
  runtime.koiFish.push({
    x: wz.x0 + 48,
    homeX: wz.x0 + (wz.x1 - wz.x0) * 0.5,
    span: (wz.x1 - wz.x0) * 0.36,
    surfaceY: wz.surfaceY,
    timer: Math.random() * 3.5,
    active: false,
    vy: 0,
    y: wz.surfaceY + 6,
    dir: 1,
  });
}
for (let i = 0; i < 8; i++) {
  const bx = 260 + i * 640;
  runtime.butterflies.push({
    x: bx,
    homeX: bx,
    homeY: 146 + (i % 3) * 14,
    y: 150,
    colorRow: i % 2,
    phase: Math.random() * Math.PI * 2,
    landed: false,
  });
}
for (let i = 0; i < 6; i++) {
  runtime.swallows.push({
    x: Math.random() * VIRTUAL_W,
    y: 26 + Math.random() * 54,
    speed: 14 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
  });
}
for (let i = 0; i < 38; i++) {
  runtime.petals.push({
    x: Math.random() * VIRTUAL_W,
    y: Math.random() * VIRTUAL_H,
    vx: 10 + Math.random() * 14,
    vy: 12 + Math.random() * 12,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? PAL.sakuraLit : i % 3 === 1 ? PAL.sakuraMid : PAL.creamPaper,
    transient: false,
  });
}
for (let i = 0; i < 42; i++) {
  runtime.fireflies.push({
    x: Math.random() * WORLD_WIDTH,
    y: 96 + Math.random() * 106,
    phase: Math.random() * Math.PI * 2,
    speed: 0.9 + Math.random() * 1.4,
  });
}
ambientReady = true;
runtime.virtualW = VIRTUAL_W;
syncViewportSize();

function setPoppyMood(expr, emoteIdx = -1, duration = 1.5) {
  const p = runtime.player;
  p.expr = expr;
  p.exprTimer = duration;
  if (emoteIdx >= 0) {
    p.emoteIdx = emoteIdx;
    p.emoteTimer = Math.max(1.2, duration);
  }
}

function addShake(duration, amp = 2.4) {
  runtime.shake = Math.max(runtime.shake, duration);
  runtime.shakeAmp = Math.max(runtime.shakeAmp, amp);
}

function drawPortrait(targetCtx, exprName) {
  const sheet = styledPoppyImg || imgs.poppy;
  if (!sheet) return;
  const [col, row] = POPPY_EXPRS[exprName] || POPPY_EXPRS.happy;
  targetCtx.clearRect(0, 0, 96, 96);
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(sheet, col * DOLL_SIZE, row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, 0, 0, 96, 96);
}

// Step 4: Persistence helpers.
function saveProgress() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        saveVersion: SAVE_VERSION,
        foundIds: Array.from(runtime.stats.foundIds),
        skippedIds: Array.from(runtime.stats.skippedIds),
        returnedIds: Array.from(runtime.stats.returnedIds),
        bookmarkedIds: Array.from(runtime.stats.bookmarkedIds),
        litLanternIds: Array.from(runtime.stats.litLanternIds),
        memoryIds: Array.from(runtime.stats.memoryIds),
        polaroidIds: Array.from(runtime.stats.polaroidIds),
        pickedTaskIds: Array.from(runtime.stats.pickedTaskIds),
        pickedSideIds: Array.from(runtime.stats.pickedSideIds),
        sidequestsDone: Array.from(runtime.stats.sidequestsDone),
        pedestalsLit: Array.from(runtime.stats.pedestalsLit),
        jarsOpen: Array.from(runtime.stats.jarsOpen),
        secretsFound: Array.from(runtime.stats.secretsFound),
        items: runtime.stats.items,
        postcards: runtime.stats.postcards,
        apples: runtime.stats.apples,
        mintLeaves: runtime.stats.mintLeaves,
        teaBrewed: runtime.stats.teaBrewed,
        wishRibbons: runtime.stats.wishRibbons,
        lanternsLaunched: runtime.stats.lanternsLaunched,
        skipsDone: runtime.stats.skipsDone,
        cairnHeights: runtime.stats.cairnHeights,
        todModeIdx: runtime.stats.todModeIdx,
        musicModeIdx: runtime.stats.musicModeIdx,
        grand100Seen: runtime.stats.grand100Seen,
        heardVillagers: Array.from(runtime.stats.heardVillagers),
        townCheersDone: runtime.stats.townCheersDone,
        collectedRings: Array.from(runtime.stats.collectedRings),
        caughtKites: Array.from(runtime.stats.caughtKites),
        gatesCleared: Array.from(runtime.stats.gatesCleared),
        style: runtime.stats.style,
        routeScore: runtime.stats.routeScore,
        chaseWon: runtime.stats.chaseWon,
        bonusCatRead: runtime.stats.bonusCatRead,
        answer: runtime.stats.answer,
        thornHits: runtime.stats.thornHits,
        ripplesCount: runtime.stats.ripplesCount,
        windCalls: runtime.stats.windCalls,
        openingSeen: runtime.stats.openingSeen,
        bellsRung: runtime.bells.filter((b) => b.rung).map((b) => b.id),
        choices: runtime.stats.choices || {},
        finaleShown: Boolean(runtime.stats.finaleShown),
        finaleDismissed: Boolean(runtime.stats.finaleDismissed),
        dogDefeated: Boolean(runtime.dogBoss?.defeated || runtime.stats.memory?.barkusBefriended),
        memory: runtime.stats.memory,
      })
    );
  } catch (_err) {
    // Optional storage.
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object") return;
    if (d.saveVersion !== SAVE_VERSION && !runtime.stats.memory?.saveMigrated) {
      // Safe migration from older pre-course saves: keep letters, style & choices cleanly!
      runtime.checkpoint = { x: 88, y: 208 };
    }
    if (d.checkpoint && Number.isFinite(d.checkpoint.x)) {
      if (d.checkpoint.x >= 10440 && d.checkpoint.x <= 11060) {
        runtime.checkpoint = { x: 10406, y: 192, id: "l-glass-course" };
      } else if (d.checkpoint.x >= 12980 && d.checkpoint.x <= 13600) {
        runtime.checkpoint = { x: 12948, y: 208, id: "l-ruin-course" };
      }
    }
    runtime.stats.foundIds = new Set(d.foundIds || []);
    runtime.stats.skippedIds = new Set(d.skippedIds || []);
    runtime.stats.returnedIds = new Set(d.returnedIds || []);
    runtime.stats.bookmarkedIds = new Set(d.bookmarkedIds || []);
    runtime.stats.litLanternIds = new Set(d.litLanternIds || ["l-meadow-1"]);
    runtime.stats.memoryIds = new Set(d.memoryIds || []);
    runtime.stats.polaroidIds = new Set(d.polaroidIds || []);
    runtime.stats.pickedTaskIds = new Set(d.pickedTaskIds || []);
    runtime.stats.pickedSideIds = new Set(d.pickedSideIds || []);
    runtime.stats.sidequestsDone = new Set(d.sidequestsDone || []);
    runtime.stats.pedestalsLit = new Set(d.pedestalsLit || []);
    runtime.stats.jarsOpen = new Set(d.jarsOpen || []);
    runtime.stats.secretsFound = new Set(d.secretsFound || []);
    runtime.stats.items = d.items && typeof d.items === "object" ? { ...d.items } : {};
    runtime.stats.postcards = Number(d.postcards || 0);
    runtime.stats.apples = Number(d.apples || 0);
    runtime.stats.mintLeaves = Number(d.mintLeaves || 0);
    runtime.stats.teaBrewed = Boolean(d.teaBrewed);
    runtime.stats.wishRibbons = Number(d.wishRibbons || 0);
    runtime.stats.lanternsLaunched = Number(d.lanternsLaunched || 0);
    runtime.stats.skipsDone = Number(d.skipsDone || 0);
    if (d.cairnHeights && typeof d.cairnHeights === "object") runtime.stats.cairnHeights = { ...d.cairnHeights };
    runtime.stats.todModeIdx = Number(d.todModeIdx || 0) % TOD_MODES.length;
    runtime.stats.musicModeIdx = Number(d.musicModeIdx || 0) % MUSIC_BOX_MOODS.length;
    runtime.stats.grand100Seen = Boolean(d.grand100Seen);
    runtime.stats.heardVillagers = new Set(d.heardVillagers || []);
    runtime.stats.townCheersDone = Boolean(d.townCheersDone);
    runtime.stats.collectedRings = new Set(d.collectedRings || []);
    runtime.stats.caughtKites = new Set(d.caughtKites || []);
    runtime.stats.gatesCleared = new Set(d.gatesCleared || []);
    if (d.style && typeof d.style === "object") runtime.stats.style = { ...DEFAULT_STYLE, ...d.style };
    refreshStyledPoppy();
    runtime.stats.routeScore = d.routeScore || { highroad: 0, waterside: 0 };
    runtime.stats.chaseWon = Boolean(d.chaseWon);
    runtime.stats.bonusCatRead = Boolean(d.bonusCatRead);
    runtime.stats.answer = d.answer || null;
    runtime.stats.thornHits = Number(d.thornHits || 0);
    runtime.stats.ripplesCount = Number(d.ripplesCount || 0);
    runtime.stats.windCalls = Number(d.windCalls || 0);
    runtime.stats.openingSeen = Boolean(d.openingSeen);
    runtime.stats.choices = d.choices && typeof d.choices === "object" ? { ...d.choices } : {};
    runtime.stats.finaleShown = Boolean(d.finaleShown);
    runtime.stats.finaleDismissed = Boolean(d.finaleDismissed);
    if (Array.isArray(d.bellsRung)) {
      const rungSet = new Set(d.bellsRung);
      for (const b of runtime.bells) if (rungSet.has(b.id)) b.rung = true;
    }
    runtime.stats.memory = hydrateMemory(d.memory);
    for (const l of runtime.lanterns) l.lit = runtime.stats.litLanternIds.has(l.id);
    runtime.player.hearts = maxHeartsFor(runtime.stats);
    runtime.player.airJumps = maxAirJumpsFor(runtime.stats);
    if (runtime.stats.chaseWon) {
      runtime.chase.won = true;
      runtime.cat.awake = true;
      runtime.cat.x = GIANT_CAT.wokeX;
      for (const b of runtime.bells) b.rung = true;
    }
    if (d.dogDefeated || runtime.stats.memory?.barkusBefriended) {
      runtime.dogBoss.defeated = true;
      runtime.dogBoss.active = false;
      runtime.dogBoss.dogState = "befriended";
    }
  } catch (_err) {
    // Ignore corrupt saves.
  }
}

// Step 5: Clean UI overlays (zero quiz pills inside envelopes!).
function showWhisper(text, duration = 4.2) {
  if (runtime.activeGate || runtime.chase.active || (runtime.dogBoss?.active && !runtime.dogBoss?.defeated)) return;
  if (runtime.seasonCardTimer > 0 || runtime.toastTimer > 0) return;
  runtime.whisperTimer = duration;
  const el = document.getElementById("whisperBar");
  el.textContent = text;
  el.classList.add("on");
}

function showToast(text, duration = 2.4) {
  runtime.toastTimer = duration;
  // Never stack toast pill and whisper bar simultaneously at top-center!
  if (runtime.whisperTimer > 0) {
    runtime.whisperTimer = 0;
    document.getElementById("whisperBar")?.classList.remove("on");
  }
  const el = document.getElementById("toast");
  el.textContent = text;
  el.classList.add("on");
}

// Reusable magical heal & cleanse burst: camera shake + swirling star-mote helix + glowing ring + floating label!
function triggerMagicCleanse(worldX, worldY, labelText = "FULL HEARTS", refillFull = false) {
  const p = runtime.player;
  const maxH = maxHeartsFor(runtime.stats);
  p.hearts = refillFull ? maxH : Math.min(maxH, p.hearts + 1);
  p.dirt = 0;
  p.wetness = 0;
  runtime.ciderWarmTimer = Math.max(runtime.ciderWarmTimer, 20.0);
  addShake(0.32, 2.2);
  setPoppyMood("sparkle", 0, 2.0);
  audio.playTaskUnlock?.();
  buzz([12, 16]);
  spawnRing(worldX, worldY - 18, PAL.goldGlow, 34);
  spawnBurstPetals(worldX - runtime.camX, worldY - 22, 16);
  const cols = [PAL.goldGlow, PAL.cloudLit, PAL.sakuraLit, "#8ce0d2"];
  for (let i = 0; i < 20; i++) {
    runtime.magicHelix.push({
      ang: (i / 20) * Math.PI * 2,
      radius: 10 + (i % 4) * 5,
      yOff: -4 - (i % 5) * 6,
      speed: 3.1 + (i % 3) * 0.8,
      rise: 22 + (i % 4) * 8,
      life: 0,
      maxLife: 1.2 + (i % 3) * 0.25,
      color: cols[i % cols.length],
      size: i % 3 === 0 ? 3 : 2,
    });
  }
  runtime.magicPopups.push({ x: worldX, y: worldY - 46, text: labelText, timer: 1.65 });
}

function triggerSeasonTransition(season, silent = false) {
  runtime.seasonCardTimer = 3.1;
  runtime.whisperTimer = 0;
  document.getElementById("whisperBar")?.classList.remove("on");
  runtime.seasonSweep = { t: 0, maxT: 1.35, seasonId: season.id, idx: season.idx };
  const eyeEl = document.getElementById("seasonEyebrow");
  const ttlEl = document.getElementById("seasonTitle");
  const subEl = document.getElementById("seasonSub");
  const cardEl = document.getElementById("seasonCard");
  if (eyeEl && ttlEl && subEl && cardEl) {
    eyeEl.textContent = season.eyebrow;
    ttlEl.textContent = season.title;
    subEl.textContent = season.sub;
    cardEl.classList.add("on");
  }
  if (!silent) {
    audio.playSeasonShift(season.idx);
    buzz(12);
  }
  // Keep seasonal title card totally clear of overlapping toast/whisper banners!
  runtime.toastTimer = 0;
  runtime.whisperTimer = 0;
  document.getElementById("toast")?.classList.remove("on");
  document.getElementById("whisperBar")?.classList.remove("on");
  // Sweep a gentle burst of the NEW season's signature motes across the sky!
  const count = 16;
  for (let i = 0; i < count; i++) {
    runtime.petals.push({
      x: VIRTUAL_W + Math.random() * 60,
      y: Math.random() * (VIRTUAL_H * 0.85),
      vx: -(70 + Math.random() * 55),
      vy: season.id === "winter" ? 12 + Math.random() * 14 : 18 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      color: season.id === "autumn" ? (i % 2 === 0 ? "#e5763e" : PAL.goldGlow)
        : season.id === "winter" ? "#e8f3ff"
        : season.id === "monsoon" ? PAL.waterFoam
        : PAL.sakuraLit,
      seasonKind: season.id,
      transient: true,
      life: -0.45,
    });
  }
}

function syncHeaderCounters() {
  document.getElementById("waxCount").textContent = `${runtime.stats.foundIds.size}/${LETTERS.length}`;
  document.getElementById("starCount").textContent = `${runtime.stats.memoryIds.size}/${MEMORY_STARS.length}`;
  const sqEl = document.getElementById("sqCount");
  if (sqEl) sqEl.textContent = `${runtime.stats.sidequestsDone.size}/${SIDEQUEST_CATALOG.length}`;
  const comp = computeCompletion(runtime.stats);
  const pctEl = document.getElementById("pctCount");
  if (pctEl) pctEl.textContent = `${comp.pct}%`;
  const btn100 = document.getElementById("watch100Btn");
  if (btn100) btn100.hidden = !comp.isComplete;
  const btnUmb = document.getElementById("umbrellaBtn");
  if (btnUmb) {
    btnUmb.hidden = !runtime.stats.secretsFound.has("rainy-bench");
    btnUmb.classList.toggle("active", Boolean(runtime.player.manualUmbrella));
  }
  const kept = runtime.stats.bookmarkedIds.size;
  document.getElementById("journalBtn").textContent = kept > 0 ? `Journal (${kept})` : "Journal";
}

function maxHeartsFor(stats) {
  let max = 3;
  if (stats.sidequestsDone?.has("sq-mail")) max += 1;
  if (stats.sidequestsDone?.has("sq-lanterns")) max += 1;
  return max;
}

function maxAirJumpsFor(stats) {
  return stats.sidequestsDone?.has("sq-tea") ? 2 : 1;
}

function isGateOpen(_gateId, _stats) {
  // Keep all valley biome transitions open so Poppy never hits mandatory backtracking chore walls!
  return true;
}

function showMiniCard({ title, body, imgSrc = null, imgKind = "photo", fallbackSrc = null, duration = 8.5, onClick = null }) {
  const card = document.getElementById("miniCard");
  if (!card) return;
  const img = document.getElementById("miniCardImg");
  if (imgSrc) {
    img.classList.toggle("is-sprite", imgKind === "envelope");
    img.onerror = () => {
      img.onerror = null;
      if (fallbackSrc) {
        img.src = fallbackSrc;
      } else {
        img.hidden = true;
      }
    };
    img.src = imgSrc;
    img.hidden = false;
  } else {
    img.onerror = null;
    img.classList.remove("is-sprite");
    img.hidden = true;
  }
  document.getElementById("miniCardTitle").textContent = title;
  document.getElementById("miniCardBody").textContent = body;
  runtime.miniCardAction = onClick;
  runtime.miniCardTimer = duration;
  card.hidden = false;
}

function collectPolaroidQuietly(slot) {
  if (runtime.stats.polaroidIds.has(slot.id)) return;
  runtime.stats.polaroidIds.add(slot.id);
  audio.playShutter();
  buzz(14);
  spawnBurstPetals(slot.x + 10 - runtime.camX, slot.y + 8, 8);
  setPoppyMood("sparkle", 2, 1.3);
  saveProgress();
  syncHeaderCounters();
  runtime.lingeringPolaroid = { slot, timer: 9.0 };
  const slotCfg = POLAROID_SLOTS_CONFIG[slot.id] || {};
  const previewSrc = slotCfg.customSrc || "./assets/world/photo_placeholder.png";
  showMiniCard({
    title: slot.title,
    body: window.matchMedia?.("(pointer: coarse)")?.matches ? "Tap here or press A to view" : "Press E or click to view",
    imgSrc: previewSrc,
    imgKind: "photo",
    fallbackSrc: "./assets/world/photo_placeholder.png",
    duration: 8.5,
    onClick: () => openPolaroid(slot),
  });
  if (runtime.stats.polaroidIds.size >= POLAROID_PICKUPS.length && !runtime.stats.secretsFound.has("starlight-echo")) {
    triggerSpecialCutscene("starlight-echo", true);
  }
}

function completeSidequest(sqId, rewardLabel) {
  if (runtime.stats.sidequestsDone.has(sqId)) return;
  runtime.stats.sidequestsDone.add(sqId);
  runtime.player.hearts = maxHeartsFor(runtime.stats);
  runtime.player.airJumps = maxAirJumpsFor(runtime.stats);
  audio.playSidequestDone();
  buzz([22, 24, 38]);
  setPoppyMood("sparkle", 2, 2.2);
  spawnBurstPetals(runtime.player.x - runtime.camX, runtime.player.y - 20, 14);
  showWhisper(`Done: ${rewardLabel}`, 4.6);
  saveProgress();
  syncHeaderCounters();
}

function cycleTimeOfDay() {
  runtime.stats.todModeIdx = (runtime.stats.todModeIdx + 1) % TOD_MODES.length;
  saveProgress();
  showToast(`Sky mood: ${TOD_MODES[runtime.stats.todModeIdx].label}`, 2.0);
  audio.playLantern(true);
}

function getLiveHeroPosition(refX, maxDist = 480) {
  // Single-source-of-truth live R. lookup: every cutscene, rescue, craft, and chapter inherits his EXACT spot!
  if (runtime.companionEntity?.active && Math.abs(runtime.companionEntity.x - refX) < maxDist) {
    return { x: runtime.companionEntity.x, y: runtime.companionEntity.y, owner: "companion" };
  }
  if (runtime.openingHost?.active && Math.abs(runtime.openingHost.x - refX) < maxDist) {
    return { x: runtime.openingHost.x, y: runtime.openingHost.y, owner: "openingHost" };
  }
  if (runtime.storyBridge && Math.abs((runtime.storyBridge.heroX ?? 0) - refX) < maxDist) {
    return { x: runtime.storyBridge.heroX, y: runtime.storyBridge.heroY ?? 192, owner: "bridgeScene" };
  }
  if (runtime.dogBoss && (runtime.dogBoss.active || runtime.dogBoss.defeated) && Math.abs(runtime.dogBoss.heroX - refX) < maxDist) {
    return { x: runtime.dogBoss.heroX, y: DOG_ARENA.groundY + (runtime.dogBoss.heroJumpY || 0), owner: "dog" };
  }
  if (runtime.boss?.active && !runtime.boss.defeated && Math.abs((runtime.boss.heroX ?? 12236) - refX) < maxDist) {
    return { x: runtime.boss.heroX ?? 12236, y: runtime.boss.heroY ?? 192, owner: "boss" };
  }
  if (runtime.coopMoments?.bridge?.active && Math.abs(runtime.coopMoments.bridge.heroX - refX) < maxDist) {
    return { x: runtime.coopMoments.bridge.heroX, y: BRIDGE_RUN.groundY, owner: "bridge" };
  }
  if (runtime.coopMoments?.tea?.active && Math.abs(runtime.coopMoments.tea.heroX - refX) < maxDist) {
    return { x: runtime.coopMoments.tea.heroX, y: TEA_RUN.groundY, owner: "tea" };
  }
  if (runtime.coopMoments?.lantern?.active && Math.abs(runtime.coopMoments.lantern.heroX - refX) < maxDist) {
    return { x: runtime.coopMoments.lantern.heroX, y: LANTERN_TOSS.groundY, owner: "lantern" };
  }
  if (runtime.coopMoments?.handHold?.active && Math.abs(runtime.coopMoments.handHold.heroX - refX) < maxDist) {
    return { x: runtime.coopMoments.handHold.heroX, y: runtime.coopMoments.handHold.heroY, owner: "handHold" };
  }
  if (runtime.craftScene && Math.abs(runtime.craftScene.compX - refX) < maxDist) {
    return { x: runtime.craftScene.compX, y: runtime.craftScene.compY ?? 192, owner: "craft" };
  }
  const activeCameo = runtime.cameos.find((c) => c.active && (c.edgeFade ?? 1) > 0.25 && Math.abs(c.curX - refX) < maxDist);
  if (activeCameo) {
    return { x: activeCameo.curX, y: activeCameo.curY ?? activeCameo.y, owner: "cameo" };
  }
  return null;
}

function awardItem(itemKey, amount = 1, toastLabel = null) {
  const prev = Number(runtime.stats.items[itemKey] || 0);
  const next = prev + amount;
  runtime.stats.items[itemKey] = next;
  if (toastLabel) {
    audio.playItemPickup();
    showToast(toastLabel, 2.5);
  }
  saveProgress();
  syncHeaderCounters();
  // Check if any previously locked letter just became unlocked!
  for (const lt of LETTERS) {
    if (runtime.stats.foundIds.has(lt.id)) continue;
    if (!lt.task || lt.task.type === "free") continue;
    const statusNow = evalLetterTask(lt, runtime.stats, runtime);
    if (statusNow.unlocked) {
      const catMatches =
        (lt.task.type === "poppies" && itemKey === "poppies" && prev < lt.task.need) ||
        (lt.task.type === "bunny" && itemKey === "bunny_charm" && prev < 1) ||
        (lt.task.type === "waterfall" && itemKey === "waterfall_mist" && prev < 1) ||
        (lt.task.type === "bells" && itemKey === "wind_bells" && prev < lt.task.need) ||
        (lt.task.type === "chase" && itemKey === "firefly_jar" && prev < 1) ||
        (lt.task.type === "gift_umbrella" && itemKey === "umbrella_charm" && prev < 1) ||
        (lt.task.type === "calm_pond" && itemKey === "pond_calm" && prev < lt.task.need) ||
        (lt.task.type === "crystals" && itemKey === "dusk_crystals" && prev < lt.task.need) ||
        (lt.task.type === "gift_ribbon" && itemKey === "wishing_ribbon" && prev < 1);
      if (catMatches) {
        audio.playTaskUnlock();
        showWhisper(`Note ${String(lt.index).padStart(2, "0")} unlocked.`, 3.6);
      }
    }
  }
  // When she picks her 3rd wild poppy, wait until she lands safely on solid ground,
  // then R. walks in, weaves all 3 flowers through an intricate silk-ribbon braid,
  // places the Scarlet Poppy hairpin permanently behind her ear, and hands Note 02 over!
  if (itemKey === "poppies" && prev < 3 && next >= 3 && !runtime.craftScene && !runtime.opening) {
    // Inherit R.'s EXACT live spot (never dash from the opposite side of the screen!).
    const liveHero = getLiveHeroPosition(runtime.player.x, 220);
    const offLeftX = Math.max(20, Math.round(runtime.camX - 28));
    const offRightX = Math.round(runtime.camX + VIRTUAL_W + 28);
    let startX = liveHero ? liveHero.x : (groundYAt(offLeftX) !== null ? offLeftX : offRightX);
    if (!liveHero && groundYAt(startX) === null) {
      for (let off = 12; off <= 120; off += 12) {
        if (groundYAt(offLeftX - off) !== null) { startX = offLeftX - off; break; }
        if (groundYAt(offRightX + off) !== null) { startX = offRightX + off; break; }
      }
    }
    const startY = liveHero ? liveHero.y : (groundYAt(startX) ?? runtime.player.y);
    const activeCameo = runtime.cameos.find((c) => c.active && Math.abs(c.curX - runtime.player.x) < 320);
    if (activeCameo) {
      activeCameo.active = false;
      activeCameo.done = true;
    }
    if (runtime.openingHost?.active) runtime.openingHost.active = false;
    // Deactivate persistent companion so R. is never duplicated behind craftScene!
    if (runtime.companionEntity) runtime.companionEntity.active = false;
    const side = startX < runtime.player.x ? -1 : 1;
    runtime.craftScene = {
      t: 0,
      settled: Boolean(runtime.player.onGround),
      side,
      compX: startX,
      compY: startY,
      groundY: runtime.player.y,
      poppyPop: 0,
      fused: false,
      placed: false,
      letterSent: false,
      letterDone: false,
      noteIdx: 1,
      letterbox: 0,
    };
    runtime.player.vx = 0;
    runtime.player.facing = side;
    if (runtime.microAnim) {
      runtime.microAnim.itemHoldTimer = 0;
      runtime.microAnim.highFiveTimer = 0;
    }
    setPoppyMood("happy", 0, 3.0);
  }
}

function triggerSpecialCutscene(kind, markSecret = true) {
  if (runtime.specialCutscene || runtime.cutscene || runtime.modalOpen) return false;
  if (markSecret && kind !== "grand-100") {
    runtime.stats.secretsFound.add(kind);
    saveProgress();
    syncHeaderCounters();
  }
  runtime.specialCutscene = createSpecialCutscene(kind, runtime);
  runtime.whisperTimer = 0;
  runtime.toastTimer = 0;
  document.getElementById("whisperBar").classList.remove("on");
  document.getElementById("toast").classList.remove("on");
  runtime.player.vx = 0;
  runtime.player.umbrellaOpen = false;
  if (kind === "grand-100") {
    runtime.stats.grand100Seen = true;
    saveProgress();
    audio.playGrand100Fanfare();
    buzz([30, 40, 50, 40, 60]);
  } else {
    audio.playSecretChime();
    buzz([20, 20, 35]);
  }
  return true;
}

function openStationeryModal({ id, meta, salutation, paragraphs, postscript, sign, expr, bookmarkable = true }) {
  runtime.activeLetterId = bookmarkable ? id : null;
  runtime.modalOpen = true;
  drawPortrait(letterPortraitCtx, expr || "happy");
  document.getElementById("letterMeta").textContent = meta;
  document.getElementById("letterSalutation").textContent = salutation;
  const bodyEl = document.getElementById("letterParagraphs");
  bodyEl.innerHTML = "";
  for (const para of paragraphs) {
    const p = document.createElement("p");
    p.textContent = para;
    bodyEl.appendChild(p);
  }
  const postEl = document.getElementById("letterPostscript");
  if (postscript) {
    postEl.textContent = postscript;
    postEl.hidden = false;
  } else {
    postEl.hidden = true;
  }
  document.getElementById("letterSign").textContent = `- ${sign}`;
  const bmBtn = document.getElementById("bookmarkBtn");
  bmBtn.hidden = !bookmarkable;
  if (bookmarkable) {
    bmBtn.textContent = runtime.stats.bookmarkedIds.has(id) ? "Kept in journal" : "Keep this letter";
  }
  const modalEl = document.getElementById("letterModal");
  const sheetEl = modalEl?.querySelector(".letter-sheet");
  if (sheetEl) {
    sheetEl.classList.remove("unfolding");
    void sheetEl.offsetWidth;
    sheetEl.classList.add("unfolding");
  }
  modalEl.classList.add("open");
}

function collectLetterQuietly(letter) {
  if (!letter) return;
  const isNew = !runtime.stats.foundIds.has(letter.id);
  if (isNew) {
    if (runtime.stats.skippedIds.has(letter.id)) {
      runtime.stats.returnedIds.add(letter.id);
      runtime.stats.skippedIds.delete(letter.id);
    }
    runtime.stats.foundIds.add(letter.id);
    runtime.player.pickupTimer = 0.75;
    setPoppyMood(letter.expression || "sparkle", letter.emote ?? 0, 2.0);
    audio.playLetterOpen();
    buzz(16);
    spawnBurstPetals(letter.x + 10 - runtime.camX, letter.y + 8, 12);
    saveProgress();
    syncHeaderCounters();
  }
  runtime.lingeringLetter = { letter, timer: 9.0 };
  const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
  showMiniCard({
    title: `Saved: ${letter.title}`,
    body: isTouch ? "Tap here or press A to read" : "Press E or click to read",
    imgSrc: "./assets/phase0/envelope_glow.png",
    imgKind: "envelope",
    duration: 8.5,
    onClick: () => openLetter(letter),
  });
}

function openLetter(letter) {
  runtime.lingeringLetter = null;
  const isNew = !runtime.stats.foundIds.has(letter.id);
  if (isNew) {
    const taskState = evalLetterTask(letter, runtime.stats, runtime);
    if (!taskState.unlocked) {
      if (runtime.lockNoticeCd <= 0) {
        runtime.lockNoticeCd = 2.4;
        audio.playLocked();
        buzz(10);
        showToast(`Sealed: ${taskState.text}`, 2.6);
      }
      return;
    }
    if (runtime.stats.skippedIds.has(letter.id)) {
      runtime.stats.returnedIds.add(letter.id);
      runtime.stats.skippedIds.delete(letter.id);
    }
    runtime.stats.foundIds.add(letter.id);
    runtime.player.pickupTimer = 0.85;
    setPoppyMood(letter.expression || "sparkle", letter.emote ?? 0, 2.2);
    audio.playLetterOpen();
    buzz(18);
    spawnBurstPetals(letter.x + 10 - runtime.camX, letter.y + 8, 12);
    saveProgress();
    syncHeaderCounters();
  }
  openStationeryModal({
    id: letter.id,
    meta: `${letter.title} - ${letter.landmark.toUpperCase()}`,
    salutation: letter.salutation,
    paragraphs: letter.paragraphs,
    postscript: getReactivePostscript(runtime.stats, letter, {
      dirt: runtime.player.dirt,
      wetness: runtime.player.wetness,
      inRain: runtime.rainAlpha > 0.35,
    }),
    sign: letter.sign,
    expr: letter.expression || "happy",
    bookmarkable: true,
  });
}

function openPolaroid(slot) {
  runtime.lingeringPolaroid = null;
  runtime.stats.polaroidIds.add(slot.id);
  runtime.modalOpen = true;
  audio.playShutter();
  buzz(16);
  setPoppyMood("sparkle", 2, 1.8);
  saveProgress();
  const slotCfg = POLAROID_SLOTS_CONFIG[slot.id] || {};
  document.getElementById("polaroidImg").src = slotCfg.customSrc || "./assets/world/photo_placeholder.png";
  const imgEl = document.getElementById("polaroidImg");
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = "./assets/world/photo_placeholder.png";
  };
  document.getElementById("polaroidTitle").textContent = slot.title;
  document.getElementById("polaroidCaption").textContent = slot.caption;
  document.getElementById("polaroidHint").textContent = slot.fileHint ? `Saved slot: ${slot.fileHint}` : "Walk back anytime to revisit this keepsake.";
  document.getElementById("polaroidModal").classList.add("open");
  syncHeaderCounters();
}

function closePolaroidModal() {
  runtime.modalOpen = false;
  document.getElementById("polaroidModal").classList.remove("open");
  if (runtime.stats.polaroidIds.size >= POLAROID_PICKUPS.length && !runtime.stats.secretsFound.has("starlight-echo")) {
    triggerSpecialCutscene("starlight-echo", true);
  }
}

function closeLetterModal() {
  runtime.modalOpen = false;
  runtime.activeLetterId = null;
  document.getElementById("letterModal").classList.remove("open");
  const comp = computeCompletion(runtime.stats);
  if (comp.isComplete && !runtime.stats.grand100Seen) {
    showWhisper("You really found everything. There's one extra morning scene up top when you want it.", 5.0);
  }
}

function renderJournalDrawer() {
  const list = document.getElementById("journalList");
  list.innerHTML = "";
  const comp = computeCompletion(runtime.stats);
  const pctHead = document.createElement("div");
  pctHead.className = "journal-subhead";
  pctHead.textContent = `Completion ${comp.pct}% (${comp.done}/${comp.total}) - Separate from finale`;
  list.appendChild(pctHead);
  if (comp.isComplete) {
    const btn100 = document.createElement("button");
    btn100.type = "button";
    btn100.className = "journal-card found kept";
    btn100.innerHTML = `<strong>Replay Dawn Ending</strong><span>Lanterns out over the pier</span>`;
    btn100.addEventListener("click", () => { toggleDrawer(false); triggerSpecialCutscene("grand-100", false); });
    list.appendChild(btn100);
  }

  for (const letter of LETTERS) {
    const found = runtime.stats.foundIds.has(letter.id);
    const kept = runtime.stats.bookmarkedIds.has(letter.id);
    const taskState = evalLetterTask(letter, runtime.stats, runtime);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `journal-card ${found ? "found" : "locked"} ${kept ? "kept" : ""}`;
    if (found) {
      btn.innerHTML = `<strong>${letter.title}</strong><span>${letter.landmark}${kept ? " - Kept" : ""}</span>`;
      btn.addEventListener("click", () => { toggleDrawer(false); openLetter(letter); });
    } else {
      btn.innerHTML = `<strong>${String(letter.index).padStart(2, "0")}. Unopened</strong><span>Waiting along the path</span>`;
      btn.disabled = true;
    }
    list.appendChild(btn);
  }

  // Gifts & collectible charms received along the way!
  const itemHead = document.createElement("div");
  itemHead.className = "journal-subhead";
  itemHead.textContent = "Gifts & Task Items";
  list.appendChild(itemHead);
  for (const [key, meta] of Object.entries(ITEM_CATALOG)) {
    const cur = Math.min(meta.target, Number(runtime.stats.items[key] || 0));
    const card = document.createElement("div");
    card.className = `journal-card ${cur >= meta.target ? "found kept" : "locked"}`;
    card.innerHTML = `<strong>${meta.label} (${cur}/${meta.target})</strong><span>${meta.hint}</span>`;
    list.appendChild(card);
  }

  // Village Market Town Cheers progress (8/8 villagers overheard!).
  const vHead = document.createElement("div");
  vHead.className = "journal-subhead";
  vHead.textContent = `Village Gossip (${runtime.stats.heardVillagers.size}/${VILLAGERS.length})`;
  list.appendChild(vHead);
  const vCard = document.createElement("div");
  vCard.className = `journal-card ${runtime.stats.townCheersDone ? "found kept" : "locked"}`;
  vCard.innerHTML = runtime.stats.townCheersDone
    ? `<strong>Talked to Everyone</strong><span>You stopped to hear everyone along the street.</span>`
    : `<strong>Hear the Townspeople</strong><span>Walk past villagers in the Orchard, Bamboo & Glasshouse plazas.</span>`;
  list.appendChild(vCard);

  // Separate Sidequests tracker!
  const sqHead = document.createElement("div");
  sqHead.className = "journal-subhead";
  sqHead.textContent = `Sidequests (${runtime.stats.sidequestsDone.size}/${SIDEQUEST_CATALOG.length})`;
  list.appendChild(sqHead);
  for (const sq of SIDEQUEST_CATALOG) {
    const done = runtime.stats.sidequestsDone.has(sq.id);
    const card = document.createElement("div");
    card.className = `journal-card ${done ? "found kept" : "locked"}`;
    card.innerHTML = `<strong>${sq.title}${done ? " - Done" : ""}</strong><span>${done ? `Reward: ${sq.rewardLabel}` : sq.goal}</span>`;
    list.appendChild(card);
  }

  // Separate Secret Cutscenes (replayable once discovered!).
  const secHead = document.createElement("div");
  secHead.className = "journal-subhead";
  secHead.textContent = `Secret Cutscenes (${runtime.stats.secretsFound.size}/${SECRET_CATALOG.length})`;
  list.appendChild(secHead);
  for (const sc of SECRET_CATALOG) {
    const unlocked = runtime.stats.secretsFound.has(sc.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `journal-card ${unlocked ? "found kept" : "locked"}`;
    btn.innerHTML = `<strong>${unlocked ? sc.title : "Hidden Scene"}</strong><span>${unlocked ? "Click to replay" : sc.hint}</span>`;
    if (unlocked) {
      btn.addEventListener("click", () => { toggleDrawer(false); triggerSpecialCutscene(sc.id, false); });
    } else {
      btn.disabled = true;
    }
    list.appendChild(btn);
  }

  if (runtime.stats.polaroidIds.size > 0) {
    const head = document.createElement("div");
    head.className = "journal-subhead";
    head.textContent = `Photo Shrines (${runtime.stats.polaroidIds.size}/${POLAROID_PICKUPS.length})`;
    list.appendChild(head);
    for (const slot of POLAROID_PICKUPS) {
      if (!runtime.stats.polaroidIds.has(slot.id)) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "journal-card found kept";
      btn.innerHTML = `<strong>${slot.title}</strong><span>${slot.fileHint}</span>`;
      btn.addEventListener("click", () => {
        toggleDrawer(false);
        openPolaroid(slot);
      });
      list.appendChild(btn);
    }
  }
  if (runtime.stats.memoryIds.size > 0) {
    const head = document.createElement("div");
    head.className = "journal-subhead";
    head.textContent = `Memory Stars (${runtime.stats.memoryIds.size}/${MEMORY_STARS.length})`;
    list.appendChild(head);
    for (const ms of MEMORY_STARS) {
      if (!runtime.stats.memoryIds.has(ms.id)) continue;
      const card = document.createElement("div");
      card.className = "journal-card found kept";
      card.innerHTML = `<strong>${ms.biome.toUpperCase()}</strong><span>${ms.line}</span>`;
      list.appendChild(card);
    }
  }
}

function toggleDrawer(force) {
  const next = typeof force === "boolean" ? force : !runtime.drawerOpen;
  if (next && runtime.styleOpen) toggleStyleDrawer(false);
  runtime.drawerOpen = next;
  forceRenderNext = true;
  if (next) renderJournalDrawer();
  document.getElementById("journalDrawer").classList.toggle("open", next);
}

function launchCelebration() {
  audio.playFinale(true);
  buzz([25, 30, 35, 40, 50]);
  runtime.player.celebrating = true;
  setPoppyMood("proposal_yes", 0, 8.0);
  // Step 1: Launch her custom-painted Night Market Hero Lantern center-stage FIRST!
  runtime.heroLanternFlight = {
    x: SHRINE_FINALE_X - 18,
    y: 184,
    t: 0,
    pattern: runtime.stats.memory?.lanternPattern || "sakura",
  };
  triggerSignatureMoment(runtime, canvas, {
    id: "promposal_yes",
    caption: "Under the Wishing Tree",
    focusX: SHRINE_FINALE_X,
    focusY: 176,
    hardEarned: true,
    audio,
    triggerCameraZoom,
  });
  for (let i = 0; i < 28; i++) {
    runtime.skyLanterns.push({
      x: 16060 + Math.random() * 380,
      y: 196 - Math.random() * 34,
      vy: 15 + Math.random() * 19,
      phase: Math.random() * Math.PI * 2,
      depthScale: i % 3 === 0 ? 1.0 : i % 3 === 1 ? 0.76 : 0.55,
      delay: 0.85 + (i % 6) * 0.14,
    });
  }
  for (let i = 0; i < 64; i++) {
    runtime.confetti.push({
      x: 16110 + Math.random() * 260,
      y: 30 + Math.random() * 80,
      vx: (Math.random() - 0.5) * 32,
      vy: 18 + Math.random() * 26,
      color: i % 3 === 0 ? PAL.goldGlow : i % 3 === 1 ? PAL.sakuraLit : PAL.poppyRed,
      life: 0,
      maxLife: 4.5 + Math.random() * 2.5,
    });
  }
}

function renderClimaxStage(stage) {
  runtime.climaxStage = stage;
  const payload = getClimaxPayload(STORY_MODE, runtime.stats);
  document.getElementById("climaxEyebrow").textContent = payload.eyebrow;
  document.getElementById("climaxSign").textContent = payload.sign;
  const chips = document.getElementById("climaxChips");
  const acts = document.getElementById("climaxActions");
  const sec = document.getElementById("secretLetterBox");
  chips.innerHTML = "";
  acts.innerHTML = "";
  sec.hidden = true;

  const mkBtn = (label, cls, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `paper-btn ${cls || ""}`;
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  };

  // Shrink helper: scales button font/padding down gently while staying readable on phones!
  const applyShrinkStyle = (btn, clicks) => {
    const fontSize = Math.max(10.0, 12 - clicks * 0.5);
    const padY = Math.max(3, 7 - clicks * 1.0);
    const padX = Math.max(8, 14 - clicks * 1.5);
    const opacity = Math.max(0.55, 1 - clicks * 0.10);
    btn.style.fontSize = `${fontSize.toFixed(1)}px`;
    btn.style.padding = `${padY.toFixed(1)}px ${padX.toFixed(1)}px`;
    btn.style.opacity = `${opacity.toFixed(2)}`;
  };
  // Grow helper: gently warms and enlarges the loving option each time she pokes the wrong/No button.
  const applyGrowStyle = (btn, totalWrong) => {
    if (totalWrong <= 0) return;
    const fontSize = Math.min(15.2, 12 + totalWrong * 0.72);
    const padY = Math.min(11, 7 + totalWrong * 0.85);
    const padX = Math.min(24, 14 + totalWrong * 2.1);
    btn.style.fontSize = `${fontSize.toFixed(1)}px`;
    btn.style.padding = `${padY.toFixed(1)}px ${padX.toFixed(1)}px`;
    btn.classList.add("yes-grow");
  };

  // Show unread letters link right inside climax ask if she zipped past any!
  if (stage === "callback") {
    const qs = buildCallbackQuestions();
    const curQ = qs[runtime.callbackStep] || qs[0];
    const totalWrong = Object.values(runtime.callbackWrongClicks).reduce((sum, val) => sum + val, 0);
    drawPortrait(climaxPortraitCtx, totalWrong > 0 ? "blush" : "happy");
    document.getElementById("climaxEyebrow").textContent = "QUICK CHECK";
    document.getElementById("climaxTitle").textContent = curQ.prompt;
    document.getElementById("climaxBody").textContent =
      runtime.callbackFeedback || "Pick carefully. Neither answer is highlighted on purpose.";
    document.getElementById("climaxExtra").textContent =
      totalWrong > 0 ? "Still picking that?" : "One quick warm-up before the real question.";
    curQ.options.forEach((opt, optIdx) => {
      const clickKey = `${runtime.callbackStep}:${optIdx}`;
      const wrongCount = runtime.callbackWrongClicks[clickKey] || 0;
      if (!opt.correct && wrongCount >= 5) return;
      // Zero pre-highlight on the right option so we never spoil the answer beforehand!
      const btn = mkBtn(opt.text, "", () => {
        if (opt.correct) {
          audio.playPedestal?.(runtime.callbackStep + 1);
          runtime.callbackFeedback = "";
          runtime.callbackDone = true;
          if (runtime.callbackStep + 1 >= qs.length) {
            renderClimaxStage("ask");
          } else {
            runtime.callbackStep += 1;
            renderClimaxStage("callback");
          }
        } else {
          const nextCount = wrongCount + 1;
          runtime.callbackWrongClicks[clickKey] = nextCount;
          audio.playStoneClack?.(0);
          const roasts = opt.roastLines || [];
          runtime.callbackFeedback = roasts[Math.min(nextCount - 1, roasts.length - 1)] || "Bold choice. Shrinking that one.";
          setPoppyMood("surprised", 0, 1.2);
          renderClimaxStage("callback");
        }
      });
      if (opt.correct) {
        applyGrowStyle(btn, totalWrong);
      } else if (wrongCount > 0) {
        applyShrinkStyle(btn, wrongCount);
      }
      acts.appendChild(btn);
    });
    return;
  }
  if (stage === "ask") {
    const noClicks = runtime.askNoClicks || 0;
    drawPortrait(climaxPortraitCtx, noClicks > 0 ? "happy" : "blush");
    document.getElementById("climaxTitle").textContent = payload.question;
    document.getElementById("climaxBody").textContent = runtime.askRoast || payload.lead;
    const unread = LETTERS.filter((l) => !runtime.stats.foundIds.has(l.id));
    document.getElementById("climaxExtra").textContent =
      unread.length > 0
        ? `${runtime.stats.foundIds.size} of ${LETTERS.length} envelopes read so far. Read the rest anytime before answering.`
        : "You read all twelve before coming up here.";
    const yesBtn = mkBtn("Yes!", "primary yes-btn", () => {
      runtime.stats.answer = "yes";
      saveProgress();
      launchCelebration();
      renderClimaxStage("yes");
    });
    applyGrowStyle(yesBtn, noClicks);
    acts.appendChild(yesBtn);
    if (unread.length > 0) {
      acts.appendChild(mkBtn(`Read ${unread.length} unread note${unread.length === 1 ? "" : "s"}`, "", () => {
        // Clear runtime.cutscene cleanly so closing the letter NEVER soft-locks Poppy under the tree!
        closeFinale(true);
        openLetter(unread[0]);
      }));
    }
    if (noClicks < 5) {
      const noBtn = mkBtn("No", "", () => {
        const nextNo = noClicks + 1;
        runtime.askNoClicks = nextNo;
        runtime.askRoast = NO_ROAST_LINES[Math.min(nextNo - 1, NO_ROAST_LINES.length - 1)];
        audio.playStoneClack?.(0);
        setPoppyMood("blush", 0, 1.8);
        renderClimaxStage("ask");
      });
      if (noClicks > 0) applyShrinkStyle(noBtn, noClicks);
      acts.appendChild(noBtn);
    }
  } else if (stage === "oneMore") {
    drawPortrait(climaxPortraitCtx, "hug_letter");
    document.getElementById("climaxTitle").textContent = "One thing before you answer,";
    document.getElementById("climaxBody").textContent = payload.oneMoreThing;
    document.getElementById("climaxExtra").textContent = `And whenever you are ready: ${payload.question}`;
    acts.appendChild(mkBtn("Yes!", "primary yes-btn", () => {
      runtime.stats.answer = "yes";
      saveProgress();
      launchCelebration();
      renderClimaxStage("yes");
    }));
    acts.appendChild(mkBtn("Back", "", () => renderClimaxStage("ask")));
  } else if (stage === "yes") {
    drawPortrait(climaxPortraitCtx, "proposal_yes");
    document.getElementById("climaxEyebrow").textContent = payload.eventTag;
    document.getElementById("climaxTitle").textContent = payload.yesTitle;
    document.getElementById("climaxBody").textContent = payload.yesBody;
    document.getElementById("climaxExtra").textContent = PERSONAL_CONFIG.chapterDate
      ? `Saved memory - ${PERSONAL_CONFIG.chapterDate}`
      : "Take a screenshot or copy it below.";
    for (const label of buildPathSummary(runtime.stats)) {
      const chip = document.createElement("span");
      chip.className = "finale-chip";
      chip.textContent = label;
      chips.appendChild(chip);
    }
    if (runtime.stats.foundIds.size >= LETTERS.length) {
      sec.hidden = false;
      document.getElementById("secretTitle").textContent = SECRET_LETTER_13.title;
      document.getElementById("secretSalutation").textContent = SECRET_LETTER_13.salutation;
      const sp = document.getElementById("secretParagraphs");
      sp.innerHTML = "";
      for (const line of SECRET_LETTER_13.paragraphs) {
        const p = document.createElement("p");
        p.textContent = line;
        sp.appendChild(p);
      }
      document.getElementById("secretSign").textContent = `- ${SECRET_LETTER_13.sign}`;
    }
    acts.appendChild(mkBtn("Keep wandering", "primary", () => closeFinale(true)));
    acts.appendChild(mkBtn("Save photo strip", "", () => {
      downloadKeepsakeStrip(
        runtime.photoReel,
        PERSONAL_CONFIG.herNickname || "Poppy",
        PERSONAL_CONFIG.yourName || "R.",
        PERSONAL_CONFIG.chapterDate || "Lantern Festival"
      );
      showToast("Saved the photo strip.", 2.6);
    }));
  } else {
    drawPortrait(climaxPortraitCtx, "thoughtful");
    document.getElementById("climaxTitle").textContent = "Whenever you are ready.";
    document.getElementById("climaxBody").textContent = payload.talkReply;
    document.getElementById("climaxExtra").textContent = "Nothing disappears here. Take all the time you want.";
    acts.appendChild(mkBtn("Keep wandering", "primary", () => closeFinale(true)));
    acts.appendChild(mkBtn("Open question again", "", () => renderClimaxStage("ask")));
  }
}

function startEndingCutscene() {
  if (runtime.cutscene || runtime.specialCutscene || runtime.stats.finaleShown || runtime.stats.finaleDismissed) return;
  runtime.stats.finaleShown = true;
  if (runtime.player.dirt > 0.35) {
    runtime.stats.memory.muddyShrineArrival = true;
  }
  runtime.callbackStep = 0;
  runtime.callbackFeedback = "";
  runtime.callbackWrongClicks = {};
  runtime.callbackDone = false;
  runtime.askNoClicks = 0;
  runtime.askRoast = "";
  runtime.storyBridge = null;
  runtime.signBubble = null;
  const liveEndHero = getLiveHeroPosition(runtime.player.x, 520);
  const compStart = liveEndHero ? liveEndHero.x : Math.max(runtime.player.x + 114, 16260);
  runtime.cutscene = {
    t: 0,
    kneelT: 0,
    arrived: false,
    zoomTriggered: false,
    companionX: compStart,
    companionFacing: compStart >= runtime.player.x ? -1 : 1,
    shownModal: false,
    letterbox: 0,
  };
  runtime.whisperTimer = 0;
  runtime.toastTimer = 0;
  runtime.miniCardTimer = 0;
  runtime.miniCardAction = null;
  const mcEl = document.getElementById("miniCard");
  if (mcEl) mcEl.hidden = true;
  document.getElementById("whisperBar").classList.remove("on");
  document.getElementById("toast").classList.remove("on");
  runtime.player.vx = 0;
  runtime.player.facing = 1;
  setPoppyMood("surprised", 3, 1.4);
  // Launch warm celebratory lanterns from the outer flanks & canopy height so Poppy & R. stay crisp and unobstructed!
  for (let i = 0; i < 12; i++) {
    const flankX = i % 2 === 0
      ? 16060 + Math.random() * 145
      : 16330 + Math.random() * 140;
    runtime.skyLanterns.push({
      x: flankX,
      y: 164 - Math.random() * 58,
      vy: 14 + Math.random() * 12,
      driftX: (Math.random() - 0.5) * 6,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

function openFinale() {
  runtime.modalOpen = true;
  setPoppyMood("blush", 0, 5.0);
  // Start with the single un-spoiled Elevator hold music inside-joke warm-up before the real ask!
  if (runtime.stats.answer === "yes") {
    renderClimaxStage("yes");
  } else {
    runtime.callbackDone = true;
    renderClimaxStage("ask");
  }
  document.getElementById("finaleModal").classList.add("open");
}

function syncLotusRainCameoAt(x) {
  const cRain = runtime.cameos?.find((cm) => cm.id === "c-rain");
  if (!cRain) return;
  cRain.active = true;
  cRain.done = false;
  cRain.phase = "stay";
  cRain.curX = x;
  cRain.curY = groundYAt(x) ?? 192;
  cRain.umbrellaProg = 1;
  cRain.edgeFade = 1;
  cRain.facing = runtime.player.x < cRain.curX ? -1 : 1;
}

function closeFinale(keepWandering = true) {
  runtime.modalOpen = false;
  document.getElementById("finaleModal").classList.remove("open");
  if (keepWandering) {
    runtime.stats.finaleDismissed = true;
    const endCompX = runtime.cutscene?.companionX;
    if (Number.isFinite(endCompX)) {
      adoptCompanionAt(runtime.companionEntity, endCompX, groundYAt(endCompX) ?? 192, runtime.player.x >= endCompX ? 1 : -1);
      if (runtime.coopMoments?.handHold) {
        runtime.coopMoments.handHold.zone = "pier";
        runtime.coopMoments.handHold.heroX = endCompX;
        runtime.coopMoments.handHold.heroY = 192;
        runtime.coopMoments.handHold.heroInitialized = true;
      }
    }
    runtime.cutscene = null;
  }
}

function isLetter12Gated(letter) {
  return letter.id === "last-ribbon" && !runtime.dogBoss?.defeated && !runtime.stats.memory?.barkusBefriended;
}

function startLetter12Handoff(heroStartX, groundY) {
  if (runtime.letter12Scene || runtime.stats.foundIds.has("last-ribbon")) return;
  const liveL12Hero = getLiveHeroPosition(runtime.player.x, 420);
  const resolvedStartX = heroStartX ?? liveL12Hero?.x ?? Math.max(15240, runtime.player.x - 42);
  runtime.letter12Scene = {
    t: 0,
    letterbox: 0,
    compX: resolvedStartX,
    groundY: groundY ?? liveL12Hero?.y ?? runtime.player.y,
    opened: false,
    sparkDone: false,
    catchBurstDone: false,
    hearts: [],
  };
  runtime.player.vx = 0;
  runtime.player.facing = resolvedStartX < runtime.player.x ? -1 : 1;
  audio.playNoteRing?.(2);
  triggerCameraZoom(0.08, 2.0, (runtime.player.x + resolvedStartX) * 0.5, (groundY ?? runtime.player.y) - 24);
}

function startOpeningConversation() {
  runtime.opening = {
    phase: "enter",
    step: 0,
    compX: 256,
    letterbox: 0,
    gifted: false,
    handoffProg: 0,
    handoffSpark: false,
    handoffDone: false,
    exitTimer: 0,
  };
  runtime.player.x = 152;
  runtime.player.y = 208;
  runtime.player.vx = 0;
  runtime.player.vy = 0;
  runtime.player.facing = 1;
  runtime.player.crouch = false;
  runtime.camX = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, 178 - VIRTUAL_W * 0.42));
  runtime.whisperTimer = 0;
  runtime.toastTimer = 0;
  runtime.miniCardTimer = 0;
  runtime.miniCardAction = null;
  runtime.lingeringLetter = null;
  runtime.lingeringPolaroid = null;
  document.getElementById("whisperBar")?.classList.remove("on");
  document.getElementById("toast")?.classList.remove("on");
  document.getElementById("miniCard") && (document.getElementById("miniCard").hidden = true);
  setPoppyMood("surprised", 0, 1.4);
  const bar = document.getElementById("openingBar");
  if (bar) bar.hidden = true;
}

function advanceOpeningConversation() {
  const op = runtime.opening;
  if (!op) return;
  if (op.phase === "enter") {
    op.compX = 198;
    op.phase = "talk";
    const bar = document.getElementById("openingBar");
    if (bar) bar.hidden = false;
    audio.playPet();
    return;
  }
  if (op.phase === "exit") {
    finishOpeningConversation();
    return;
  }
  op.step += 1;
  if (op.step === 2 && !op.gifted) {
    op.gifted = true;
    op.handoffProg = 0;
    op.handoffSpark = false;
    op.handoffDone = false;
    setPoppyMood("happy", 0, 1.8);
    audio.playPet();
  } else if (op.step === 1) {
    setPoppyMood("happy", 0, 1.8);
    audio.playPet();
  }
  if (op.step >= OPENING_SCRIPT.length) {
    // Finish dialogue cleanly and keep R. standing solidly right beside the mailbox (zero mid-screen vanish!).
    finishOpeningConversation();
  }
}

function finishOpeningConversation() {
  const hostStartX = runtime.opening?.compX ?? 188;
  runtime.opening = null;
  runtime.stats.openingSeen = true;
  // Spawn persistent grounded R. right where he stood so he watches & waves Poppy after Letter 01!
  runtime.openingHost = {
    active: true,
    x: hostStartX,
    y: groundYAt(hostStartX) ?? 208,
    facing: -1,
    phase: "watching", // watching | wave | exit
    walkPhase: 0,
    speed: 0,
    reactVy: 0,
    reactOffset: 0,
    line: "",
    lineTimer: 0,
    waveTimer: 0,
  };
  // Always launch the natural turbulent wind-gust Note 01 chase!
  if (!runtime.stats.memory.openingNoteCaught && !runtime.stats.foundIds.has(LETTERS[0].id)) {
    const startX = runtime.player.x + 11;
    const startY = runtime.player.y - 22;
    runtime.noteEscape = createWindLetterEntity(startX, startY);
  }
  saveProgress();
  const bar = document.getElementById("openingBar");
  if (bar) bar.hidden = true;
  const bub = document.getElementById("speechBubble");
  if (bub) bub.hidden = true;
  showToast("Wind's picking up near Note 01...", 3.4);
}

function computeNextGoalText() {
  const st = runtime.stats;
  const x = runtime.player.x;
  if (runtime.noteEscape?.active) return "Goal: Catch the wind-blown Note 01 east";
  if (x < 420 && st.foundIds.size === 0 && !st.foundIds.has(LETTERS[0].id)) return "Goal: Catch the wind-blown Note 01 east";
  if (x < 1800 && !st.foundIds.has(LETTERS[1].id)) {
    const poppyCount = Number(st.items?.poppies || 0);
    return poppyCount < 3 ? `Goal: Gather wild poppies (${poppyCount}/3) for Note 02` : "Goal: Open Note 02 by Poppy Brook";
  }
  if (x < 1800) return "Goal: Walk east toward Windmill Ridge";
  if (x < 3660 && !runtime.coopMoments?.bridge?.done) return "Goal: Fly kites & cross Canyon Bridge";
  if (x < 5400 && !st.memory?.festivalLights?.includes("cart")) return "Goal: Ride the Orchard Cider Cart";
  if (x < 7200 && !st.chaseWon) return "Goal: Ring the 3 Bamboo Wind-Bells";
  if (x < 9000 && !st.memory?.festivalLights?.includes("rain_dance")) return "Goal: Share the Red Umbrella & Rain Waltz";
  if (x < 10380 && !st.memory?.festivalLights?.includes("market_lantern")) return "Goal: Visit the Night Market";
  if (x >= 10380 && x < 11064) return "Goal: Cross Glasshouse Lantern Canal";
  if (x >= 11064 && x < 11200) return "Goal: Head east to Twilight Ruins";
  if (x >= 12940 && x < 13604) return "Goal: Cross Crosswind Ruin Spires";
  if (x < 13700 && !st.memory?.festivalLights?.includes("clocktower")) return "Goal: Reach the Starlight Clocktower";
  if (x < 15150 && !st.memory?.festivalLights?.includes("ice_rescue")) return "Goal: Cross Frozen Mirror Lake";
  if (!runtime.dogBoss?.defeated && x < 16000) return "Goal: Get past Barkus on the snowy pass";
  if (!st.finaleShown) return "Goal: Walk with R. to the Wishing Tree";
  return "Goal: Walk Forever Pier together";
}

function resetWalk(withOpening = true) {
  // Restart Trick: keep persistent cross-run meta (restartCount + last muddy footprint!).
  runtime.meta.restartCount = (runtime.meta.restartCount || 0) + 1;
  runtime.meta.lastFootprint = { x: Math.max(196, Math.min(276, runtime.player.x)), y: 208 };
  saveMetaState(runtime.meta);
  try { localStorage.removeItem(SAVE_KEY); } catch (_err) { /* ignore storage restrictions */ }
  keys.clear();
  clearAllTouchButtons();
  runtime.stats = makeDefaultStats();
  runtime.pacing = createPacingDirector();
  runtime.lanternCarry = createLanternCarry();
  runtime.scarabJars = SCARAB_JARS.map((j) => ({ ...j }));
  runtime.umbrellaSockets = UMBRELLA_SOCKETS.map((s) => ({ ...s }));
  runtime.rainNotes = createRainNotes();
  runtime.noteEscape = null;
  runtime.letter12Scene = null;
  runtime.camLeadX = 0;
  runtime.walkBantersSeen = new Set();
  runtime.walkBanterState = null;
  runtime.coopMoments = createCoopMoments();
  runtime.zoomAmt = 0;
  runtime.zoomTimer = 0;
  runtime.raccoonTimer = 0;
  runtime.mountainEyeTimer = 0;
  runtime.spyglassView = null;
  runtime.signBubble = null;
  runtime.magicPopups = [];
  runtime.magicHelix = [];
  runtime.cairnHealedIds = new Set();
  runtime.craftScene = null;
  runtime.chaseIntro = null;
  runtime.rainMoment = null;
  runtime.companion = createCompanionState();
  runtime.boss = createPassiveBoss();
  runtime.dogBoss = createDogBoss();
  runtime.hasJumpedOnce = false;
  runtime.doubleJumpUsedCount = 0;
  runtime.callbackStep = 0;
  runtime.callbackFeedback = "";
  runtime.callbackWrongClicks = {};
  runtime.callbackDone = false;
  runtime.askNoClicks = 0;
  runtime.askRoast = "";
  runtime.checkpoint = { x: 152, y: 208, id: "l-meadow-1" };
  Object.assign(runtime.player, {
    x: 152, y: 208, vx: 0, vy: 0, facing: 1, hearts: 3, deathSpin: 0, animTime: 0,
    celebrating: false, onGround: true, inWater: false, wasInWater: false,
    umbrellaOpen: false, umbrellaProg: 0, umbrellaPhase: "closed", umbrellaPopBurstDone: false,
    sheltered: false, crouch: false, wasCrouch: false,
    wetTimer: 0, wetness: 0, dirt: 0, wasDirty: false, surface: "grass",
    runCharge: 0, skidTimer: 0, shakeOffTimer: 0, dryIdleTimer: 0,
    dropThroughTimer: 0,
    manualUmbrella: false, dashTimer: 0, dashCd: 0, airDashReady: true, diving: false, slideTimer: 0,
    airJumps: 1, coyote: 0, jumpBuffer: 0, twirlTimer: 0, pickupTimer: 0,
    landTimer: 0, invulnTimer: 0, hurtTimer: 0, idleTime: 0, footstepTimer: 0,
    ridingId: null, scaleX: 1, scaleY: 1, expr: null, exprTimer: 0,
    emoteIdx: -1, emoteTimer: 0,
  });
  runtime.climaxStage = "callback";
  runtime.deathSeq = null;
  runtime.bandaidTimer = 0;
  runtime.rescueCount = 0;
  runtime.wellWishCount = 0;
  runtime.wellBlessTimer = 0;
  runtime.cutscene = null;
  runtime.opening = null;
  runtime.openingHost = null;
  runtime.companionEntity = createCompanionEntity(256, 208);
  runtime.windField = createWindField(220);
  runtime.ridgeKites = [
    createKiteEntity({ id: "fence-crimson", kind: "crimson", anchorX: 1872, anchorY: 192, lineLength: 126, startX: 1916, startY: 72 }),
    createKiteEntity({ id: "fence-teal", kind: "teal", anchorX: 1924, anchorY: 192, lineLength: 118, startX: 1962, startY: 88 }),
    createKiteEntity({ id: "ridge-crimson", kind: "crimson", anchorX: 2386, anchorY: 208, lineLength: 132, startX: 2430, startY: 82 }),
    createKiteEntity({ id: "ridge-teal", kind: "teal", anchorX: 2404, anchorY: 208, lineLength: 122, startX: 2456, startY: 96 }),
  ];
  runtime.specialCutscene = null;
  runtime.activeChapter = null;
  runtime.chapterTransition = null;
  runtime.lastBiomeId = "meadow";
  runtime.accumulator = 0;
  forceRenderNext = true;
  runtime.rainDance = createRainDance();
  runtime.storyBridge = null;
  runtime.microAnim = createMicroAnimState();
  runtime.photoReel = [];
  runtime.slowMoTimer = 0;
  runtime.rimLightTimer = 0;
  runtime.signatureBanner = null;
  runtime.heroLanternFlight = null;
  runtime.fireflyHeart = null;
  runtime.crane = { x: 204, y: 170, idx: 0, wing: 0 };
  runtime.activeGate = null;
  runtime.ringCombo = 0;
  runtime.ringComboTimer = 0;
  runtime.indoor = null;
  document.getElementById("styleDrawer") && (document.getElementById("styleDrawer").hidden = true);
  ["speechBubble", "chaseHud", "stealthHud", "miniCard", "openingBar", "sceneCaption", "goalTracker", "titleOverlay"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  runtime.titleOpen = false;
  document.getElementById("toast")?.classList.remove("on");
  document.getElementById("whisperBar")?.classList.remove("on");
  runtime.whisperTimer = 0;
  runtime.toastTimer = 0;
  runtime.miniCardTimer = 0;
  runtime.miniCardAction = null;
  runtime.lingeringLetter = null;
  runtime.lingeringPolaroid = null;
  runtime.gramoBanner = "";
  runtime.gramoBannerTimer = 0;
  runtime.styleOpen = false;
  runtime.lockNoticeCd = 0;
  runtime.rainCrouchTimer = 0;
  runtime.ciderWarmTimer = 0;
  runtime.spyglassTimer = 0;
  runtime.fallingApples = [];
  runtime.skippingPebbles = [];
  runtime.skipRipples = [];
  runtime.bellDelayTimer = 0;
  runtime.skipGame = null;
  runtime.stoneDuel = null;
  runtime.skipStoneCursor = 0;
  runtime.guideBird = null;
  runtime.idleGuideTimer = 0;
  runtime.umbrellaTilt = 0;
  runtime.umbrellaDip = 0;
  runtime.umbrellaDipVel = 0;
  runtime.doorFade = 0;
  runtime.skipThrowAnim = 0;
  runtime.activePrompt = null;
  document.getElementById("toyModal")?.classList.remove("open");
  refreshStyledPoppy();
  runtime.bounceLanterns = BOUNCE_LANTERNS.map((bl) => ({ ...bl, squash: 0 }));
  runtime.lanternCombo = 0;
  runtime.shootingStars = [];
  runtime.autoCooldowns = {};
  runtime.updraftSoundCd = 0;
  runtime.courseRingCooldowns = {};
  runtime.courseFalls = { glass_canal: 0, ruin_spires: 0 };
  runtime.canalSkiffX = 10540;
  runtime.awningSag = {};
  runtime.bannerSag = {};
  runtime.thornPatchState = {};
  runtime.ledgeGrabTimer = 0;
  runtime.ledgeGrabTarget = null;
  resetCourseState(null);
  runtime.appleTrees = APPLE_TREES.map((t) => ({ ...t, shake: 0 }));
  runtime.gust = { cycle: 0, state: "calm", strength: 0, warned: false };
  runtime.rainAlpha = 0;
  runtime.lastSeasonId = "spring";
  runtime.seasonCardTimer = 0;
  runtime.seasonSweep = null;
  runtime.seasonTint = [255, 232, 200, 0.03];
  runtime.seasonWeights = { spring: 1, autumn: 0, monsoon: 0, winter: 0 };
  document.getElementById("seasonCard")?.classList.remove("on");
  audio.resetMood?.();
  audio.setRainLevel(0);
  runtime.camX = 0;
  runtime.skyLanterns = [];
  runtime.djFireflies = [];
  runtime.gramoNoteTimer = 0;
  runtime.gramoBannerTimer = 0;
  runtime.confetti = [];
  runtime.footprints = [];
  runtime.puddleRipples = [];
  runtime.dust = [];
  runtime.swooshes = [];
  runtime.rings = [];
  runtime.afterimages = [];
  runtime.ripples = [];
  runtime.windRibbons = [];
  runtime.scatterBend = SCATTER.map(() => 0);
  runtime.scatterBendVel = SCATTER.map(() => 0);
  runtime.perchedBirds = PERCHED_BIRDS.map((b) => ({ ...b, x: b.x, y: b.y, state: "sit", vx: 0, vy: 0, respawn: 0, hop: Math.random() * 6 }));
  runtime.chase = { active: false, won: false, timer: 0, x: FIREFLY_CHASE.startX, y: FIREFLY_CHASE.startY, pulse: 0 };
  runtime.cat = { ...GIANT_CAT, awake: false, wakeTimer: 0 };
  for (const b of runtime.bells) { b.rung = false; b.swing = 0; }
  for (const c of runtime.cameos) {
    c.active = false; c.done = false; c.phase = "idle"; c.timer = 0; c.curX = c.x + 88; c.curY = c.y; c.facing = -1; c.gifted = false; c.umbrellaProg = 0; c.edgeFade = 1;
  }
  for (let vi = 0; vi < VILLAGERS.length; vi++) {
    const vs = runtime.villagerStates[vi];
    vs.curX = VILLAGERS[vi].x; vs.walking = false;
    vs.bubbleTimer = 0; vs.lineIdx = -1; vs.cooldown = 0; vs.facing = -1;
  }
  for (const l of runtime.lanterns) l.lit = l.id === "l-meadow-1";
  for (const br of runtime.bridges) { br.state = "idle"; br.timer = 0; }
  closeFinale(false);
  closeLetterModal();
  closePolaroidModal();
  toggleDrawer(false);
  syncHeaderCounters();
  if (withOpening) {
    startOpeningConversation();
  } else {
    setPoppyMood("wave", 0, 2.2);
    showWhisper("Back at the start.", 3.5);
    triggerGuidingWind();
  }
}

// Step 6: Particles, swooshes, rings, afterimages, death animation, Guiding Wind & world interactions.
function spawnDust(x, y, count = 4, color = PAL.creamPaper, kind = "puff", size = 2) {
  for (let i = 0; i < count; i++) {
    runtime.dust.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y - 1,
      vx: (Math.random() - 0.5) * (kind === "spark" ? 46 : 30),
      vy: (kind === "spark" ? -28 : -12) - Math.random() * 24,
      life: 0,
      maxLife: (kind === "puff" ? 0.36 : 0.42) + Math.random() * 0.2,
      color,
      size: size + (i % 3 === 0 ? 1 : 0),
      kind,
    });
  }
  if (runtime.dust.length > 160) runtime.dust.splice(0, runtime.dust.length - 160);
}

// Twin sideways dust-puff burst + expanding ground ring for crisp anime/Celeste landing squish!
function spawnLandingPuffs(x, y, color = PAL.creamPaper, heavy = false) {
  const n = heavy ? 5 : 3;
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      runtime.dust.push({
        x: x + side * (2 + i * 2),
        y: y - 1,
        vx: side * (24 + i * 14 + Math.random() * 12),
        vy: -(6 + Math.random() * (heavy ? 18 : 10)),
        life: 0,
        maxLife: 0.32 + Math.random() * 0.16,
        color,
        size: heavy && i === 0 ? 3 : 2,
        kind: "puff",
      });
    }
  }
  spawnRing(x, y - 2, color, heavy ? 18 : 12);
}

function spawnSwoosh(x, y, kind = "jump", dir = 1, color = PAL.cloudLit) {
  runtime.swooshes.push({ x, y, kind, dir, color, life: 0, maxLife: kind === "twirl" ? 0.32 : 0.22 });
  if (runtime.swooshes.length > 16) runtime.swooshes.shift();
}

function spawnRing(x, y, color = PAL.goldGlow, maxR = 16) {
  runtime.rings.push({ x, y, color, maxR, life: 0, maxLife: 0.34 });
  if (runtime.rings.length > 14) runtime.rings.shift();
}

function spawnSplash(x, y, count = 7) {
  for (let i = 0; i < count; i++) {
    runtime.dust.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y - 2,
      vx: (Math.random() - 0.5) * 40,
      vy: -26 - Math.random() * 28,
      life: 0,
      maxLife: 0.4 + Math.random() * 0.16,
      color: i % 2 === 0 ? PAL.waterFoam : PAL.waterBright,
    });
  }
  runtime.ripples.push({ x, y, life: 0, maxLife: 0.72 });
}

function spawnBurstPetals(screenX, screenY, count = 10) {
  const n = Math.min(12, count);
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2;
    runtime.petals.push({
      x: screenX + Math.cos(ang) * 8,
      y: screenY + Math.sin(ang) * 6,
      vx: Math.cos(ang) * (24 + Math.random() * 22),
      vy: Math.sin(ang) * 16 - 14,
      phase: ang,
      color: i % 2 === 0 ? PAL.sakuraLit : PAL.cloudLit,
      transient: true,
      life: 0,
    });
  }
  // Strict spam cap so rapid button presses NEVER flood Poppy's face with particles!
  while (runtime.petals.length > 68) {
    const ti = runtime.petals.findIndex((pt) => pt.transient);
    if (ti >= 0) runtime.petals.splice(ti, 1);
    else break;
  }
}

function nearestUnopenedLetter() {
  let best = null;
  let bestDist = Infinity;
  for (const letter of LETTERS) {
    if (runtime.stats.foundIds.has(letter.id)) continue;
    if (letter.id === LETTERS[0].id && (runtime.opening || runtime.noteEscape)) continue;
    const d = Math.hypot(letter.x - runtime.player.x, letter.y - (runtime.player.y - 20));
    if (d < bestDist) { bestDist = d; best = letter; }
  }
  return best;
}

function summonGuideBird(target) {
  if (!target) return;
  runtime.guideBird = {
    x: runtime.player.x + runtime.player.facing * 6,
    y: runtime.player.y - 34,
    targetX: target.x,
    targetY: target.y - 18,
    t: 0,
    phase: "guide",
    trail: [],
  };
  audio.playBirdFlush?.();
}

function triggerGuidingWind() {
  if (runtime.windCd > 0) return;
  runtime.windCd = 0.72;
  audio.unlock();
  runtime.stats.windCalls += 1;
  const target = nearestUnopenedLetter();
  if (target) summonGuideBird(target);
  const dir = target ? (target.x >= runtime.player.x ? 1 : -1) : 1;
  const verticalPull = target ? Math.max(-18, Math.min(18, (target.y - (runtime.player.y - 24)) * 0.15)) : -6;
  // Refresh smoothly & strictly cap ribbon count to prevent screen-covering wind soup!
  runtime.windRibbons.length = Math.min(runtime.windRibbons.length, 2);
  for (let i = 0; i < 3; i++) {
    runtime.windRibbons.push({
      x: runtime.player.x - dir * (28 + i * 24),
      y: 96 + i * 22 + verticalPull * 0.4,
      dir,
      verticalPull,
      span: 42 + i * 6,
      life: 0,
      maxLife: 1.35 + i * 0.1,
      amp: 3.0 + (i % 2) * 1.4,
      phase: Math.random() * Math.PI * 2,
    });
  }
  while (runtime.windRibbons.length > 5) runtime.windRibbons.shift();
  for (const p of runtime.petals) {
    if (!p.transient) p.vx = dir * (58 + Math.random() * 24);
  }
  setPoppyMood("thoughtful", 4, 1.0);
  audio.playWind();
  buzz(12);
  if (target) {
    const label = target.x > runtime.player.x + 12 ? "eastward" : target.x < runtime.player.x - 12 ? "westward" : "right above";
    showToast(`Wind pulls ${label} toward ${target.landmark}`, 2.4);
  } else {
    showToast("Every letter found. Walk east to the Wishing Tree.", 2.6);
  }
}

// Celeste-style snappy directional Petal Dash!
function triggerPetalDash() {
  const p = runtime.player;
  if (p.dashCd > 0 || (!p.onGround && !p.airDashReady) || p.inWater) return;
  p.dashTimer = 0.16;
  p.dashCd = 0.48;
  if (!p.onGround) p.airDashReady = false;
  const dir = keys.has("KeyA") || keys.has("ArrowLeft") ? -1 : keys.has("KeyD") || keys.has("ArrowRight") ? 1 : p.facing;
  p.facing = dir;
  const activeCourse = courseAt(p.x);
  const tailBoost = activeCourse?.hasCrosswind && getCourseWindState(runtime.time).kind === "tailwind" && dir > 0 ? 1.4 : 1.0;
  p.vx = dir * Math.round(285 * tailBoost);
  p.vy = 0;
  p.twirlTimer = 0.24;
  p.diving = false;
  p.scaleX = 1.32;
  p.scaleY = 0.72;
  addShake(0.08, 1.6);
  audio.playDash();
  buzz(12);
  const starTrail = runtime.stats.secretsFound.has("starlight-echo");
  spawnSwoosh(p.x, p.y - 16, "twirl", dir, starTrail ? PAL.goldGlow : PAL.sakuraLit);
  spawnRing(p.x - dir * 8, p.y - 16, starTrail ? PAL.waterBright : PAL.sakuraLit, 20);
  spawnDust(p.x - dir * 6, p.y - 10, 6, starTrail ? PAL.goldGlow : PAL.sakuraLit, "spark", 2);
}

// Live Vanity Style Mirror Drawer builder!
function toggleStyleDrawer(force) {
  const el = document.getElementById("styleDrawer");
  if (!el) return;
  const next = typeof force === "boolean" ? force : !runtime.styleOpen;
  if (next && runtime.drawerOpen) toggleDrawer(false);
  runtime.styleOpen = next;
  forceRenderNext = true;
  el.hidden = !next;
  if (next) renderStyleDrawer();
}

function renderStyleDrawer() {
  const st = runtime.stats.style || DEFAULT_STYLE;
  const buildSwatches = (elId, items, key) => {
    const row = document.getElementById(elId);
    if (!row) return;
    row.innerHTML = "";
    for (const it of items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `swatch-btn ${st[key] === it.id ? "active" : ""}`;
      btn.title = it.label;
      btn.style.background = it.swatch;
      btn.addEventListener("click", () => {
        st[key] = it.id;
        refreshStyledPoppy();
        audio.playStyleSwap();
        saveProgress();
        spawnRing(runtime.player.x, runtime.player.y - 22, it.swatch, 24);
        renderStyleDrawer();
      });
      row.appendChild(btn);
    }
  };
  buildSwatches("styleDressRow", DRESS_STYLES, "dress");
  buildSwatches("styleHairRow", HAIR_STYLES, "hair");
  buildSwatches("styleScarfRow", SCARF_STYLES, "scarf");
  const accRow = document.getElementById("styleAccRow");
  if (accRow) {
    accRow.innerHTML = "";
    for (const acc of EAR_ACCESSORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `acc-btn ${st.accessory === acc.id ? "active" : ""}`;
      btn.textContent = acc.label;
      btn.addEventListener("click", () => {
        st.accessory = acc.id;
        audio.playStyleSwap();
        saveProgress();
        spawnDust(runtime.player.x, runtime.player.y - 30, 5, PAL.goldGlow, "spark", 2);
        renderStyleDrawer();
      });
      accRow.appendChild(btn);
    }
  }
}

function triggerTwirlOrDoubleJump() {
  const p = runtime.player;
  runtime.doubleJumpUsedCount = (runtime.doubleJumpUsedCount || 0) + 1;
  p.twirlTimer = 0.44;
  p.scaleX = 1.22;
  p.scaleY = 0.80;
  spawnSwoosh(p.x, p.y - 16, "twirl", p.facing, PAL.sakuraLit);
  spawnRing(p.x, p.y - 14, PAL.goldGlow, 22);
  if (!p.onGround && !p.inWater && p.airJumps > 0) {
    p.vy = -205;
    p.airJumps = 0;
    setPoppyMood("happy", 2, 0.75);
    audio.playDoubleJump();
    buzz(16);
    spawnDust(p.x, p.y - 8, 6, PAL.goldGlow, "spark", 2);
    spawnBurstPetals(p.x - runtime.camX, p.y - 14, 10);
  } else {
    audio.playDoubleJump();
    buzz(10);
    spawnDust(p.x, p.y - 12, 5, PAL.sakuraLit, "spark", 2);
    spawnBurstPetals(p.x - runtime.camX, p.y - 20, 8);
  }
}

function lightLantern(lantern) {
  const newlyLit = !lantern.lit;
  lantern.lit = true;
  runtime.stats.litLanternIds.add(lantern.id);
  runtime.checkpoint = { x: lantern.x + 12, y: lantern.y, id: lantern.id };
  runtime.player.hearts = maxHeartsFor(runtime.stats);
  setPoppyMood("sparkle", 2, 1.2);
  audio.playLantern(true);
  buzz(18);
  spawnDust(lantern.x + 12, lantern.y - 24, 8, PAL.goldGlow);
  if (newlyLit) {
    saveProgress();
    showWhisper(LANTERN_WHISPERS[lantern.id] || "Checkpoint lantern lit.", 4.0);
  }
}

function triggerCameraZoom(amt = 0.065, dur = 0.55, worldX = null, worldY = null) {
  runtime.zoomAmt = Math.max(runtime.zoomAmt || 0, Math.min(0.11, amt));
  runtime.zoomDur = Math.max(0.22, dur);
  runtime.zoomTimer = runtime.zoomDur;
  runtime.zoomFocusX = worldX !== null ? worldX : runtime.player.x;
  runtime.zoomFocusY = worldY !== null ? worldY : runtime.player.y - 24;
}
function triggerHitstop(secs = 0.055) {
  runtime.hitstop = Math.max(runtime.hitstop || 0, secs);
}

function handleInteract(worldX = null, worldY = null) {
  audio.unlock();
  // Skip R.'s crafting scene politely on Space/E/Enter if desired (only after watching at least 2s!).
  if (runtime.craftScene && runtime.craftScene.t > 2.0) {
    runtime.craftScene.t = 19.0;
    return;
  }
  if (runtime.spyglassView && !runtime.spyglassView.closing) {
    runtime.spyglassView.closing = true;
    audio.playUmbrellaClose?.();
    return;
  }
  if (runtime.specialCutscene) {
    runtime.specialCutscene.done = true;
    return;
  }
  if (runtime.cutscene && !runtime.modalOpen) {
    runtime.cutscene.t = 99;
    return;
  }
  if (runtime.modalOpen) {
    const toyEl = document.getElementById("toyModal");
    if (toyEl && toyEl.classList.contains("open")) {
      const closeBtn = toyEl.querySelector(".toy-close-btn");
      if (closeBtn) closeBtn.click();
      else { toyEl.classList.remove("open"); runtime.modalOpen = false; }
    } else if (!document.getElementById("polaroidModal").hidden && document.getElementById("polaroidModal").classList.contains("open")) {
      closePolaroidModal();
    } else if (runtime.activeLetterId) {
      closeLetterModal();
    } else if (document.getElementById("letterModal").classList.contains("open")) {
      closeLetterModal();
    } else if (document.getElementById("finaleModal").classList.contains("open")) {
      closeFinale(true);
    }
    return;
  }
  const rx = worldX !== null ? worldX : runtime.player.x;
  const ry = worldY !== null ? worldY : runtime.player.y - 20;
  // Fix 24Hz button-drop: ignore stale rendered prompt labels if Poppy already moved > 64px away!
  const stalePrompt = runtime.activePrompt && Math.abs((runtime.activePrompt.worldX ?? runtime.player.x) - runtime.player.x) > 64;
  const lockedLabel = worldX === null && !stalePrompt && runtime.activePrompt?.label?.startsWith("E ") ? runtime.activePrompt.label : null;
  const allow = (label) => !lockedLabel || lockedLabel === label;
  // Direct Barkus Phase II brazier relight on [E] anywhere in the courtyard!
  if (runtime.dogBoss?.active && !runtime.dogBoss.defeated && runtime.dogBoss.phase === 2) {
    if (igniteNearbyBrazier(runtime.dogBoss, runtime.player, audio, { buzz }, 44)) return;
  }

  // Polite skip on playable 14 Bridging Story Cutscenes after 2.2s (ignore non-blocking walk-off!).
  if (runtime.storyBridge && !runtime.storyBridge.exitingWalk) {
    skipStoryBridge(runtime.storyBridge);
    return;
  }
  if (runtime.chapterTransition) {
    if (runtime.chapterTransition.t > 0.55) {
      runtime.chapterTransition.t = runtime.chapterTransition.duration;
    }
    return;
  }
  // Active self-contained Festival Chapter owns [E] / click interactions cleanly!
  if (runtime.activeChapter) {
    const entry = getChapterSpec(runtime.activeChapter.kind);
    if (entry) {
      entry.interact(runtime.activeChapter.state, audio, makeChapterHelpers(runtime.activeChapter.kind));
    }
    return;
  }
  if (runtime.rainDance?.active) {
    if (runtime.rainDance.phase === "intro" && runtime.rainDance.phaseTimer >= 1.8) {
      // Allow polite [E] skip into the waltz once the mood-setting intro has landed.
      runtime.rainDance.introLetterbox = 0;
      runtime.rainDance.phase = "verse";
      runtime.rainDance.phaseTimer = 0;
      runtime.rainDance.watchdogTimer = 0;
      runtime.rainDance.beatIndex = 0;
      runtime.rainDance.beatClock = 0;
      runtime.rainDance.beatResolved = false;
      runtime.rainDance.hudTitle = "UMBRELLA WALTZ - VERSE 1/3";
      runtime.rainDance.heroLine = "";
      runtime.rainDance.heroLineTimer = 0;
      runtime.rainDance.poppyLine = "";
      runtime.rainDance.poppyLineTimer = 0;
      audio.playPedestal?.(0);
    }
    return;
  }

  // Inside cozy Village Tea & Letter Shop interior!
  if (runtime.indoor) {
    const st = nearestIndoorStation(runtime.indoor);
    if (!st) return;
    if (st.id === "door") {
      if (!runtime.indoor.exiting) {
        runtime.indoor.exiting = true;
        audio.playUmbrellaClose?.();
      }
    } else if (st.id === "mirror") {
      if (runtime.player.dirt > 0.28) {
        runtime.stats.memory.muddyMirrorFogged = true;
        saveProgress();
        showToast("Mud got on the screen.", 2.2);
      }
      runtime.indoor.mirrorSpark = 0.85;
      toggleStyleDrawer();
      audio.playStyleSwap();
    } else if (st.id === "vinyl") {
      runtime.stats.musicModeIdx = (runtime.stats.musicModeIdx + 1) % MUSIC_BOX_MOODS.length;
      const chosen = MUSIC_BOX_MOODS[runtime.stats.musicModeIdx];
      const previewKey = chosen.id === "auto" ? biomeAt(runtime.player.x).music : chosen.id;
      runtime.indoor.musicNoteTimer = 4.0;
      audio.playGramophoneSwitch?.(previewKey, chosen.id);
      runtime.gramoBanner = `NOW: ${chosen.label.toUpperCase()}`;
      runtime.gramoBannerTimer = 3.2;
      showToast(`Vinyl playing: ${chosen.label}`, 2.4);
      saveProgress();
    } else if (st.id === "tea") {
      audio.playSip();
      audio.playTaskUnlock?.();
      const wasDirtyOrHurt = runtime.player.dirt > 0.05 || runtime.player.wetness > 0.05 || runtime.player.hearts < maxHeartsFor(runtime.stats);
      runtime.player.hearts = maxHeartsFor(runtime.stats);
      runtime.player.wetness = 0;
      runtime.player.dirt = 0;
      runtime.ciderWarmTimer = 26.0;
      triggerIndoorTeaMagic(runtime.indoor, wasDirtyOrHurt ? "WARMED UP" : "WARMED UP");
      buzz([12, 16]);
    } else if (st.id === "cat") {
      audio.playPurr?.();
      const nextHint = runtime.stats.teaBrewed
        ? "Take the tea to the big cat in Bamboo Grove."
        : `Next: ${computeNextGoalText().replace(/^Goal:\s*/i, "")}`;
      triggerIndoorCatPet(runtime.indoor, nextHint);
      buzz(14);
    } else if (st.id === "book") {
      toggleDrawer(true);
    }
    return;
  }
  // Active Co-op Moment priority: Lantern Toss, Tea-Tray cup catch & Hand-Holding ALWAYS own [E]!
  if (
    runtime.coopMoments?.lantern?.active
    || (runtime.coopMoments?.tea?.active && (runtime.coopMoments.tea.popCup || runtime.coopMoments.tea.pouring))
    || runtime.coopMoments?.handHold?.active
  ) {
    if (interactCoopMoments(runtime.coopMoments, runtime.player, audio, {
      buzz,
      addShake,
      showWhisper,
      triggerMagicCleanse,
      onZoom: triggerCameraZoom,
      onHitstop: triggerHitstop,
      onMomentWin: (momentKind) => {
        runtime.player.hearts = maxHeartsFor(runtime.stats);
        runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 28.0);
        if (momentKind === "bridge" || (runtime.coopMoments?.bridge?.done && !runtime.stats.memory?.festivalLights?.includes("bridge"))) {
          triggerSignatureMoment(runtime, canvas, {
            id: "bridge_wrist",
            caption: "Canyon bridge",
            focusX: runtime.player.x,
            focusY: runtime.player.y - 18,
            festivalLightId: "bridge",
            audio,
            triggerCameraZoom,
          });
        } else if (momentKind === "tea" || (runtime.coopMoments?.tea?.done && !runtime.stats.memory?.festivalLights?.includes("tea_elders"))) {
          triggerSignatureMoment(runtime, canvas, {
            id: "tea_elders",
            caption: "Tea by the lane",
            focusX: runtime.player.x,
            focusY: runtime.player.y - 18,
            festivalLightId: "tea_elders",
            audio,
            triggerCameraZoom,
          });
        }
        saveProgress();
      },
    })) {
      return;
    }
  }
  // Enter cozy Village Tea & Letter Shop doorway (remembers exact pre-entry spot for Poppy & R.!).
  if (allow("E ENTER") && Math.hypot(INDOOR_DOOR.x - rx, INDOOR_DOOR.y - 20 - ry) < 40) {
    if (runtime.player.dirt > 0.25) {
      runtime.stats.memory.muddyShopVisits += 1;
      saveProgress();
    }
    const liveShopHero = getLiveHeroPosition(runtime.player.x, 380);
    runtime.indoor = createIndoorState(runtime.player.x, runtime.player.y);
    runtime.indoor.returnPlayerX = runtime.player.x;
    runtime.indoor.returnPlayerY = runtime.player.y;
    runtime.indoor.returnPlayerFacing = runtime.player.facing >= 0 ? 1 : -1;
    runtime.indoor.returnHeroX = liveShopHero ? liveShopHero.x : runtime.player.x - 28;
    runtime.indoor.returnHeroY = liveShopHero ? liveShopHero.y : runtime.player.y;
    runtime.indoor.returnHeroFacing = runtime.companionEntity?.facing >= 0 ? 1 : -1;
    toggleStyleDrawer(false);
    const sb = document.getElementById("speechBubble");
    if (sb) sb.hidden = true;
    runtime.whisperTimer = 0;
    document.getElementById("whisperBar")?.classList.remove("on");
    runtime.toastTimer = 0;
    document.getElementById("toast")?.classList.remove("on");
    audio.playLantern(true);
    return;
  }
  // Enter any of the 6 self-contained Lantern Festival Chapters via a smooth animated outerworld step-in cutscene!
  for (const entry of CHAPTER_GATE_LIST) {
    if (allow(entry.gate.prompt) && Math.abs(rx - entry.gate.x) < 48 && Math.abs(ry - (entry.gate.y - 20)) < 56) {
      beginChapterEntryTransition(entry);
      return;
    }
  }
  // Start Act V Monsoon Rain Dance Under the Shared Red Umbrella!
  if (allow(RAIN_DANCE_SPOT.prompt) && !runtime.rainDance?.active && Math.abs(rx - RAIN_DANCE_SPOT.x) < 88 && Math.abs(ry - (RAIN_DANCE_SPOT.y - 20)) < 58) {
    const cRain = runtime.cameos.find((cm) => cm.id === "c-rain");
    const liveRainHero = cRain?.active ? { x: cRain.curX } : getLiveHeroPosition(RAIN_DANCE_SPOT.x, 320);
    const startHeroX = liveRainHero ? liveRainHero.x : 8068;
    runtime.player.umbrellaOpen = false;
    runtime.player.umbrellaProg = 0;
    runtime.player.umbrellaPhase = "closed";
    runtime.rainMoment = null;
    startRainDance(runtime.rainDance, runtime.player, startHeroX);
    audio.playPedestal?.(0);
    return;
  }
  // Active letter/photo preview card ALWAYS honors [E] even beside signposts, lanterns, or benches!
  if (worldX === null && runtime.lingeringLetter && runtime.lingeringLetter.timer > 0 && !runtime.opening && !runtime.storyBridge && !runtime.activeChapter && !runtime.chapterTransition) {
    const targetLetter = runtime.lingeringLetter.letter;
    runtime.lingeringLetter = null;
    const mcEl = document.getElementById("miniCard");
    if (mcEl) mcEl.hidden = true;
    runtime.miniCardTimer = 0;
    runtime.miniCardAction = null;
    openLetter(targetLetter);
    return;
  }
  if (worldX === null && runtime.lingeringPolaroid && runtime.lingeringPolaroid.timer > 0 && !runtime.opening && !runtime.storyBridge && !runtime.activeChapter && !runtime.chapterTransition) {
    const targetSlot = runtime.lingeringPolaroid.slot;
    runtime.lingeringPolaroid = null;
    const mcEl = document.getElementById("miniCard");
    if (mcEl) mcEl.hidden = true;
    runtime.miniCardTimer = 0;
    runtime.miniCardAction = null;
    openPolaroid(targetSlot);
    return;
  }
  // Letters FIRST so Polaroid shrines never hijack [E] when standing near a letter ledge (e.g. Letter 07 vs p3)!
  for (const letter of LETTERS) {
    if (letter.id === LETTERS[0].id && (runtime.opening || runtime.noteEscape)) continue;
    if (isLetter12Gated(letter)) continue;
    if (Math.hypot(letter.x + 10 - rx, letter.y + 8 - ry) < 50) {
      openLetter(letter);
      return;
    }
  }
  // Polaroid photo shrine pickups (press E/click near or walk straight through - never blocks letters!).
  for (const slot of POLAROID_PICKUPS) {
    if (allow("E VIEW") && Math.hypot(slot.x + 10 - rx, slot.y + 8 - ry) < 56) {
      if (!runtime.stats.polaroidIds.has(slot.id)) collectPolaroidQuietly(slot);
      else openPolaroid(slot);
      return;
    }
  }
  // Sleepy giant cat outside (strictly gated by allow("E PET") so nearby E STYLE mirror works!).
  if (allow("E PET") && Math.hypot(runtime.cat.x + 20 - rx, runtime.cat.y - 18 - ry) < 52) {
    audio.playPurr();
    buzz(14);
    spawnDust(runtime.cat.x + 22, runtime.cat.y - 26, 8, PAL.goldGlow);
    if (!runtime.cat.awake) {
      runtime.signBubble = {
        name: "Sleepy Giant Cat",
        x: runtime.cat.x + 22,
        y: runtime.cat.y - 48,
        text: `Bring 3 mint leaves (${runtime.stats.mintLeaves}/3) to the bamboo stall.`,
        timer: 4.8,
      };
      return;
    }
    if (runtime.stats.teaBrewed && !runtime.stats.sidequestsDone.has("sq-tea")) {
      triggerMagicCleanse(runtime.player.x, runtime.player.y, "CAT BLESSING!", true);
      completeSidequest("sq-tea", "Golden Cat Bell");
      return;
    }
    if (runtime.stats.bonusCatRead && !runtime.stats.secretsFound.has("firefly-parade")) {
      triggerSpecialCutscene("firefly-parade", true);
      return;
    }
    if (runtime.stats.bonusCatRead) {
      runtime.signBubble = {
        name: "Sleepy Giant Cat",
        x: runtime.cat.x + 22,
        y: runtime.cat.y - 48,
        text: "Left a note in your Journal. Go grab the seat by the tea stall.",
        timer: 3.6,
      };
      return;
    }
    runtime.stats.bonusCatRead = true;
    runtime.player.hearts = maxHeartsFor(runtime.stats);
    runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 35.0);
    triggerMagicCleanse(runtime.player.x, runtime.player.y, "CAT GIFT!", true);
    saveProgress();
    syncHeaderCounters();
    openStationeryModal({
      id: BONUS_CAT_NOTE.id,
      meta: BONUS_CAT_NOTE.title,
      salutation: BONUS_CAT_NOTE.salutation,
      paragraphs: BONUS_CAT_NOTE.paragraphs,
      postscript: `Mint leaves found: ${runtime.stats.mintLeaves}/3.`,
      sign: BONUS_CAT_NOTE.sign,
      expr: "sparkle",
      bookmarkable: false,
    });
    return;
  }
  // Stone lanterns (skip already-lit lanterns so nearby toys like stone stacks keep E!)
  for (const lantern of runtime.lanterns) {
    if (allow("E LIGHT") && !lantern.lit && Math.hypot(lantern.x + 12 - rx, lantern.y - 22 - ry) < 48) {
      lightLantern(lantern);
      return;
    }
  }
  // 1) Lost Postcards drop-off at Sunlit Mailbox!
  if (Math.hypot(134 + 14 - rx, 208 - 16 - ry) < 46 && runtime.stats.postcards >= 3 && !runtime.stats.sidequestsDone.has("sq-mail")) {
    completeSidequest("sq-mail", "Golden Wax Stamp");
    return;
  }
  // 2) Shakeable golden apple trees!
  for (const at of runtime.appleTrees) {
    if (allow("E SHAKE") && Math.abs(rx - (at.x + 48)) < 56 && Math.abs(ry - (at.y - 24)) < 58) {
      at.shake = 0.45;
      audio.playAppleDrop();
      buzz(14);
      spawnDust(at.x + 48, at.y - 62, 6, PAL.goldGlow);
      if (at.applesLeft > 0) {
        at.applesLeft -= 1;
        runtime.fallingApples.push({
          x: at.x + 36 + Math.random() * 24,
          y: at.y - 56,
          vx: (Math.random() - 0.5) * 44,
          vy: -40,
          bounces: 0,
        });
        showToast("Apple dropped.", 1.8);
      } else {
        showToast("No more apples on this tree.", 1.8);
      }
      return;
    }
  }
  // 3) Cozy steaming Tea Stalls (magical cleanse + full heart refill + apples/mint tracker!).
  for (const ts of TEA_STALLS) {
    if (allow("E SIP") && Math.abs(rx - (ts.x + 36)) < 56 && Math.abs(ry - (ts.y - 24)) < 48) {
      audio.playSip();
      triggerMagicCleanse(runtime.player.x, runtime.player.y, "CLEAN & WARM!", true);
      if (ts.kind === "cider") {
        if (runtime.stats.apples >= 4 && !runtime.stats.sidequestsDone.has("sq-cider")) {
          completeSidequest("sq-cider", "Warm Apple Cider");
        } else {
          runtime.signBubble = {
            name: "Orchard Cider Cart",
            x: ts.x + 36,
            y: ts.y - 60,
            text: `Shake ${Math.max(0, 4 - runtime.stats.apples)} more apples (${runtime.stats.apples}/4) for cider.`,
            timer: 4.4,
          };
        }
      } else {
        if (runtime.stats.mintLeaves >= 3 && !runtime.stats.teaBrewed) {
          runtime.stats.teaBrewed = true;
          saveProgress();
          runtime.signBubble = {
            name: "Bamboo Tea Stall",
            x: ts.x + 36,
            y: ts.y - 60,
            text: "Tea's ready. Take a cup over to the sleepy cat.",
            timer: 4.8,
          };
        } else {
          runtime.signBubble = {
            name: "Bamboo Tea Stall",
            x: ts.x + 36,
            y: ts.y - 60,
            text: `Mint leaves for the cat: ${runtime.stats.mintLeaves}/3`,
            timer: 4.4,
          };
        }
      }
      return;
    }
  }
  if (interactValleyMechanics(runtime.valleyMechanics, runtime, rx, ry, allow, audio, {
    spawnRing,
    spawnSplash,
    spawnDust,
    setPoppyMood,
    buzz,
    maxHeartsFor,
    showToast,
    triggerCamPeek: (worldX, duration = 1.25) => {
      runtime.camPeek = { x: worldX, timer: duration };
    },
  })) {
    return;
  }
  // 4) Wishing Well -> strictly 3 special wishes (with 1.6s pause) so coins & lanterns stay magical!
  for (const well of WISHING_WELLS) {
    if (allow("E WISH") && Math.abs(rx - (well.x + 20)) < 54 && Math.abs(ry - (well.y - 20)) < 44) {
      if ((runtime.wellWishCount || 0) >= 3) {
        runtime.signBubble = {
          name: "Wishing Well (3/3 Full)",
          x: well.x + 20,
          y: well.y - 44,
          text: "That's all three coins. You're set.",
          timer: 3.4,
        };
        return;
      }
      if ((runtime.autoCooldowns["well-cd"] || 0) > 0) return;
      runtime.autoCooldowns["well-cd"] = 1.6;
      audio.playWellPlop();
      runtime.wishCoins.push({ x: runtime.player.x, y: runtime.player.y - 24, tx: well.x + 20, ty: well.y - 14, t: 0 });
      runtime.wellWishCount = (runtime.wellWishCount || 0) + 1;
      const step = runtime.wellWishCount;
      runtime.player.hearts = maxHeartsFor(runtime.stats);
      if (step === 1) {
        const target = nearestUnopenedLetter();
        if (target) summonGuideBird(target);
        const distM = target ? Math.max(10, Math.round(Math.abs(target.x - well.x) / 16)) : 0;
        const clue = target
          ? `Wish 1/3: Note ${String(target.index).padStart(2, "0")} is ${distM}m ${target.x >= well.x ? "east" : "west"}.`
          : "Wish 1/3: You found every note. Head east.";
        triggerMagicCleanse(runtime.player.x, runtime.player.y, "WISH 1/3 - GUIDE!", true);
        runtime.signBubble = { name: "Wishing Well (1/3)", x: well.x + 20, y: well.y - 44, text: clue, timer: 5.2 };
      } else if (step === 2) {
        runtime.wellBlessTimer = 35.0;
        triggerMagicCleanse(runtime.player.x, runtime.player.y, "WISH 2/3 - SPEED!", true);
        runtime.signBubble = {
          name: "Wishing Well (2/3)",
          x: well.x + 20,
          y: well.y - 44,
          text: "Second wish down. One left.",
          timer: 4.8,
        };
      } else {
        for (let li = 0; li < 5; li++) {
          runtime.skyLanterns.push({
            x: well.x + 12 + li * 4,
            y: well.y - 26 - li * 3,
            vy: 18 + li * 3,
            phase: li * 1.1,
          });
        }
        audio.playFirework?.();
        const tip = !runtime.stats.secretsFound.has("rainy-bench")
          ? "Wish 3/3: Try sitting by the willow during Act V rain."
          : !runtime.stats.secretsFound.has("firefly-parade")
            ? "Wish 3/3: Try catching the fireflies in Act IV."
            : "Wish 3/3: Keep heading east toward the tree.";
        triggerMagicCleanse(runtime.player.x, runtime.player.y, "WISH 3/3 - FINAL!", true);
        runtime.signBubble = { name: "Wishing Well (3/3)", x: well.x + 20, y: well.y - 44, text: tip, timer: 5.4 };
      }
      return;
    }
  }
  // 5) Brass Lookout Spyglasses -> real POV compressed-middle frosted brass telescope!
  for (const sg of SPYGLASSES) {
    if (allow("E LOOK") && Math.abs(rx - (sg.x + 16)) < 52 && Math.abs(ry - (sg.y - 16)) < 42) {
      runtime.spyglassTimer = 3.2;
      runtime.spyglassView = createSpyglassView(sg, runtime.stats.memory.mountainEyeSeen);
      document.getElementById("whisperBar")?.classList.remove("on");
      runtime.whisperTimer = 0;
      if ((sg.id === "sg-glass" || sg.id === "sg-pier") && !runtime.stats.memory.mountainEyeSeen) {
        runtime.mountainEyeTimer = 4.2;
        runtime.stats.memory.mountainEyeSeen = true;
        saveProgress();
        audio.playSecretChime?.();
        showWhisper("Wait, something moved up on that ridge.", 4.6);
      } else {
        audio.playShutter();
        showWhisper(sg.vista, 4.4);
      }
      setPoppyMood("sparkle", 2, 2.2);
      return;
    }
  }
  // 6) Music-Box Gramophones (cycle 4 moods with immediate audible arpeggio + floating notes!).
  for (const gm of GRAMOPHONES) {
    if (allow("E MUSIC") && Math.abs(rx - (gm.x + 16)) < 52 && Math.abs(ry - (gm.y - 16)) < 40) {
      runtime.stats.musicModeIdx = (runtime.stats.musicModeIdx + 1) % MUSIC_BOX_MOODS.length;
      const chosen = MUSIC_BOX_MOODS[runtime.stats.musicModeIdx];
      const previewKey = chosen.id === "auto" ? biomeAt(runtime.player.x).music : chosen.id;
      audio.playGramophoneSwitch?.(previewKey, chosen.id);
      runtime.gramoNoteTimer = 4.2;
      runtime.gramoBanner = `NOW: ${chosen.label.toUpperCase()}`;
      runtime.gramoBannerTimer = 3.2;
      spawnRing(gm.x + 16, gm.y - 24, PAL.goldGlow, 28);
      spawnDust(gm.x + 16, gm.y - 24, 10, PAL.goldGlow, "spark", 1.8);
      buzz(16);
      saveProgress();
      showToast(`Gramophone: ${chosen.label}`, 2.6);
      return;
    }
  }
  // 7) Firefly Mason Jars (pop open!).
  for (const fj of FIREFLY_JARS) {
    if (allow("E POP JAR") && !runtime.stats.jarsOpen.has(fj.id) && Math.abs(rx - (fj.x + 16)) < 50 && Math.abs(ry - (fj.y - 16)) < 38) {
      runtime.stats.jarsOpen.add(fj.id);
      audio.playCorkPop();
      buzz(12);
      spawnBurstPetals(fj.x + 16 - runtime.camX, fj.y - 16, 12);
      showToast("Fireflies let out into the glasshouse.", 2.2);
      saveProgress();
      return;
    }
  }
  // 8) Brass Ruin Echo Pedestals (sq-chimes!).
  for (const ep of ECHO_PEDESTALS) {
    if (allow("E RING") && Math.abs(rx - (ep.x + 16)) < 50 && Math.abs(ry - (ep.y - 18)) < 40) {
      runtime.stats.pedestalsLit.add(ep.id);
      audio.playPedestal(ep.note);
      buzz(16);
      spawnDust(ep.x + 16, ep.y - 24, 9, PAL.goldGlow);
      saveProgress();
      if (runtime.stats.pedestalsLit.size >= ECHO_PEDESTALS.length && !runtime.stats.sidequestsDone.has("sq-chimes")) {
        completeSidequest("sq-chimes", "Nightingale Charm");
      } else {
        showToast(`Echo pedestal lit (${runtime.stats.pedestalsLit.size}/${ECHO_PEDESTALS.length})`, 2.0);
      }
      return;
    }
  }
  // 9) Stackable Zen Stone Cairns! Reaching 5/5 gives a magical heal & permanent golden firefly!
  for (const cn of STONE_CAIRNS) {
    if (allow("E STACK STONE") && Math.abs(rx - (cn.x + 16)) < 48 && Math.abs(ry - (cn.y - 12)) < 40) {
      const cur = Number(runtime.stats.cairnHeights[cn.id] || 1);
      const next = cur >= 5 ? 1 : cur + 1;
      runtime.stats.cairnHeights[cn.id] = next;
      audio.playStoneClack(next - 1);
      buzz(10);
      spawnDust(cn.x + 16, cn.y - next * 5, 5, PAL.goldGlow);
      saveProgress();
      if (next === 5) {
        if (!runtime.cairnHealedIds.has(cn.id)) {
          runtime.cairnHealedIds.add(cn.id);
          triggerMagicCleanse(cn.x + 16, cn.y, "ZEN 5/5! +HEART", false);
        } else {
          spawnRing(cn.x + 16, cn.y - 22, PAL.goldGlow, 26);
          runtime.magicPopups.push({ x: cn.x + 16, y: cn.y - 44, text: "Steady.", timer: 1.3 });
        }
        showToast("All five stones stacked.", 2.4);
      } else {
        showToast(`Stone ${next}/5.`, 1.8);
      }
      return;
    }
  }
  // 10) Wooden milepost signboards -> crisp speech bubble directly over the board!
  for (const sp of SIGNPOSTS) {
    if (allow("E READ") && Math.abs(rx - (sp.x + 16)) < 50 && Math.abs(ry - (sp.y - 16)) < 40) {
      audio.playStoneClack?.(2);
      buzz(8);
      spawnDust(sp.x + 16, sp.y - 22, 4, PAL.goldGlow);
      runtime.signBubble = { name: "Signpost", x: sp.x + 16, y: sp.y - 38, text: sp.text, timer: 4.8 };
      return;
    }
  }
  // Step: Hard dry-ground Stone Duel launcher (refuses to start over water/void and snaps both actors onto real ground).
  for (const sk of SKIP_SPOTS) {
    if (sk.id !== "sk-lotus") continue;
    if (runtime.player.inWater || !runtime.player.onGround) continue;
    const skGround = groundYAt(sk.x);
    if (skGround === null || waterZoneAt(sk.x)) continue;
    const promptLbl = runtime.coopMoments?.handHold?.active ? "Q SKIP DUEL" : "E SKIP DUEL";
    if (allow(promptLbl) && Math.abs(rx - sk.x) < 46 && Math.abs(ry - (skGround - 14)) < 44) {
      if (runtime.stoneDuel?.active) {
        triggerStoneDuelThrow(runtime.stoneDuel, audio);
        return;
      }
      runtime.player.x = sk.x;
      runtime.player.y = skGround;
      runtime.player.vx = 0;
      runtime.player.vy = 0;
      runtime.player.facing = sk.dir;
      runtime.player.umbrellaOpen = false;
      runtime.player.umbrellaProg = 0;
      runtime.coopMoments.handHold.active = false;
      runtime.stoneDuel = createStoneDuel({ ...sk, y: skGround }, groundYAt);
      audio.playPet?.();
      return;
    }
  }
  // 12) OpenCode Wonder & Narrative Toys (Windmill Crank, Cider Rhythm, Season Graft, Firefly DJ, Fog Pad, Cairn Stack, Choices, Lantern Carry, Point-to-Comment!)
  if (allow("E CRANK") && Math.hypot(WINDMILL_CRANK.x - rx, WINDMILL_CRANK.y - 18 - ry) < 50) {
    runtime.stats.memory.windmillCranked = !runtime.stats.memory.windmillCranked;
    audio.playLantern(true);
    addShake(0.14, 1.4);
    spawnRing(WINDMILL_CRANK.x, WINDMILL_CRANK.y - 14, PAL.goldGlow, 28);
    showToast(runtime.stats.memory.windmillCranked ? "Windmill running. Strong wind east." : "Slowed the windmill back down.", 2.6);
    saveProgress();
    return;
  }
  if (allow("E SWITCH LEAF") && Math.hypot(GRAFTED_TREE_SPOT.x - rx, GRAFTED_TREE_SPOT.y - 24 - ry) < 54) {
    runtime.stats.memory.graftMode = (runtime.stats.memory.graftMode + 1) % 3;
    const labels = ["Autumn Cider", "Spring Sakura", "Frost Blossom"];
    audio.playStyleSwap();
    spawnBurstPetals(GRAFTED_TREE_SPOT.x - runtime.camX, GRAFTED_TREE_SPOT.y - 44, 14);
    showToast(`Branch switched to ${labels[runtime.stats.memory.graftMode]}.`, 2.4);
    saveProgress();
    return;
  }
  // Three Co-op Two-Person Action Moments with R. (Tea-Tray Run & Rhythm Lantern Toss)!
  if (interactCoopMoments(runtime.coopMoments, runtime.player, audio, {
    buzz,
    addShake,
    showWhisper,
    triggerMagicCleanse,
    onZoom: triggerCameraZoom,
    onHitstop: triggerHitstop,
    onMomentWin: () => {
      runtime.player.hearts = maxHeartsFor(runtime.stats);
      runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 28.0);
      saveProgress();
    },
  })) {
    return;
  }
  // 2-Person Team Dog Boss: [E] scoops snow at drifts (when highlighted), otherwise throws!
  if (runtime.indoor) {
    // Clicking the cozy MEMORIES corkboard inside the Tea & Letter Shop opens the Journal drawer!
    const roomX = vx - Math.floor((VIRTUAL_W - 280) * 0.5);
    if (roomX >= 164 && roomX <= 230 && vy >= 50 && vy <= 128) {
      toggleDrawer(true);
      return;
    }
  }
  if (runtime.dogBoss && runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush") {
    if (allow("E GOLDEN!") || allow("E SCOOP")) {
      if (scoopFromDrift(runtime.dogBoss, runtime.player, audio)) return;
    }
    if (throwPlayerSnowball(runtime.dogBoss, runtime.player, audio, 0)) return;
  }
  // Post-fight Barkus Mercy: offer a warm festival treat so Barkus wags his tail & trots to the Wishing Tree!
  if (allow("E OFFER TREAT") && befriendBarkus(runtime.dogBoss, runtime.player, audio, {
    stats: runtime.stats,
    buzz,
    showWhisper,
    triggerMagicCleanse,
    onBefriendBarkus: () => {
      runtime.stats.memory.barkusBefriended = true;
      triggerSignatureMoment(runtime, canvas, {
        id: "barkus_friend",
        caption: "Truce with Barkus",
        focusX: runtime.dogBoss.mercifulDogX || 15506,
        focusY: 182,
        audio,
        triggerCameraZoom,
      });
      saveProgress();
    },
  })) {
    return;
  }
  // Post-fight Role-Reversal: Poppy patches up injured R. with her first-aid kit!
  if (allow("E PATCH UP R.") && startPatchUpR(runtime.dogBoss, runtime.player, audio, {
    addShake,
    buzz,
    triggerMagicCleanse,
    showWhisper,
    onRBandaid: () => {
      runtime.stats.memory.rBandaid = true;
      saveProgress();
    },
  })) {
    return;
  }
  // Shy Sky-Lantern co-op lighting cutscene ([E] or quick button advances each beat!).
  if (runtime.boss?.active && runtime.boss.phase === 1 && comfortPassiveBoss(runtime.boss, runtime.player, audio, {
    buzz,
    spawnRing,
    triggerMagicCleanse,
    showToast,
    showWhisper,
    onZoom: triggerCameraZoom,
  })) {
    saveProgress();
    return;
  }
  // 3 Timed Chime Gates (opt-in via E RING RACE - NEVER auto-starts silently on walk-through!).
  if (allow("E RING RACE") && !runtime.activeGate) {
    for (const cg of CHIME_GATES) {
      if (!runtime.stats.gatesCleared.has(cg.id) && Math.abs(rx - cg.x) < 48 && Math.abs(ry - (cg.y - 16)) < 44) {
        runtime.activeGate = {
          gate: cg,
          timer: cg.duration,
          hit: cg.targets.map(() => false),
        };
        audio.playBell(0);
        buzz(18);
        spawnRing(cg.x, cg.y - 26, PAL.goldGlow, 28);
        showToast(`${cg.label}! Hit all ${cg.targets.length} moving rings!`, 2.6);
        return;
      }
    }
  }
  // 12) Live in-world moments (ZERO boring popup quizzes!):
  // - Glasshouse Firefly Crate: unleashes 32 glowing Gold/Jade/Rose rising fireflies + refills hearts & speed!
  if (allow("E RELEASE") && Math.hypot(FIREFLY_DJ_SPOT.x - rx, FIREFLY_DJ_SPOT.y - 18 - ry) < 52) {
    runtime.stats.memory.fireflyDjDone = true;
    runtime.player.hearts = maxHeartsFor(runtime.stats);
    runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 35.0);
    const colors = [PAL.goldGlow, "#8ce0d2", PAL.sakuraLit];
    for (let fi = 0; fi < 32; fi++) {
      runtime.djFireflies.push({
        x: FIREFLY_DJ_SPOT.x + (Math.random() - 0.5) * 28,
        y: FIREFLY_DJ_SPOT.y - 12 - Math.random() * 14,
        vx: (Math.random() - 0.5) * 34,
        vy: 18 + Math.random() * 32,
        ph: Math.random() * Math.PI * 2,
        color: colors[fi % 3],
        life: 0,
        maxLife: 4.5 + Math.random() * 3.5,
      });
    }
    [0, 1, 2, 3].forEach((idx) => setTimeout(() => audio.playPedestal?.(idx), idx * 130));
    spawnRing(FIREFLY_DJ_SPOT.x, FIREFLY_DJ_SPOT.y - 20, PAL.goldGlow, 38);
    spawnRing(FIREFLY_DJ_SPOT.x, FIREFLY_DJ_SPOT.y - 20, "#8ce0d2", 26);
    triggerMagicCleanse(runtime.player.x, runtime.player.y, "FIREFLIES OUT!", true);
    runtime.signBubble = {
      name: "Glasshouse Jars",
      x: FIREFLY_DJ_SPOT.x,
      y: FIREFLY_DJ_SPOT.y - 42,
      text: "Let the fireflies out into the glasshouse.",
      timer: 4.6,
    };
    saveProgress();
    return;
  }
  // - Lotus Sanctuary Rain Seat: transitions cleanly from c-rain's exact spot (ZERO teleport pop!).
  if (allow("E SIT") && !runtime.stats.memory.choseSilenceHonest && !runtime.stats.secretsFound.has("rainy-bench") && Math.hypot(SILENCE_CHOICE_SPOT.x - rx, SILENCE_CHOICE_SPOT.y - 20 - ry) < 54) {
    const cRain = runtime.cameos.find((cm) => cm.id === "c-rain");
    const liveSitHero = cRain?.active ? { x: cRain.curX } : getLiveHeroPosition(SILENCE_CHOICE_SPOT.x, 320);
    const startRX = liveSitHero ? liveSitHero.x : (SILENCE_CHOICE_SPOT.x - 16);
    runtime.stats.memory.choseSilenceHonest = true;
    runtime.player.x = SILENCE_CHOICE_SPOT.x + 14;
    runtime.player.vx = 0;
    runtime.player.facing = -1;
    // Fold Poppy's own umbrella smoothly so they share ONE red umbrella instead of two overlapping!
    runtime.player.umbrellaOpen = false;
    runtime.player.umbrellaProg = 0;
    runtime.player.umbrellaPhase = "closed";
    runtime.rainMoment = { t: 0, x: SILENCE_CHOICE_SPOT.x, y: SILENCE_CHOICE_SPOT.y, curX: startRX };
    if (cRain) { cRain.active = false; cRain.curX = startRX; cRain.umbrellaProg = 1; cRain.edgeFade = 1; }
    audio.playPurr?.();
    triggerMagicCleanse(runtime.player.x, runtime.player.y, "WARM & DRY", true);
    saveProgress();
    return;
  }
  // Easy Lilypad Frog befriending ([E] or Click near any sitting frog - zero crouch balancing needed!).
  if (allow("E PET FROG")) {
    const nearFrog = runtime.frogs.find((fr) => fr.state === "sit" && Math.hypot(fr.x - rx, fr.y - ry) < 58);
    if (nearFrog) {
      audio.playFrog();
      buzz(14);
      spawnRing(nearFrog.x, nearFrog.y - 6, PAL.goldGlow, 22);
      spawnDust(nearFrog.x, nearFrog.y - 8, 8, PAL.goldGlow, "spark", 1.8);
      if (Number(runtime.stats.items.pond_calm || 0) < 3) {
        triggerMagicCleanse(runtime.player.x, runtime.player.y, "FROG FRIEND!", false);
        awardItem("pond_calm", 3 - Number(runtime.stats.items.pond_calm || 0), "Note 08 unlocked.");
      } else {
        runtime.magicPopups.push({ x: nearFrog.x, y: nearFrog.y - 20, text: "He hopped.", timer: 0.9, maxLife: 0.9, color: "#8ce0d2" });
      }
      return;
    }
  }
  if (allow("E CARRY LAMP") && Math.hypot(LANTERN_CARRY_START.x - rx, LANTERN_CARRY_START.y - 20 - ry) < 50 && !runtime.lanternCarry.active) {
    runtime.lanternCarry.active = true;
    runtime.lanternCarry.x = rx;
    runtime.lanternCarry.y = runtime.player.y - 26;
    audio.playLantern(true);
    showToast("Carry the lantern across the grove without running.", 3.2);
    return;
  }
  // Vanity Style Mirrors (change dress, hair, scarf & ear flowers live!)
  for (const wm of WARDROBE_MIRRORS) {
    if (allow("E STYLE") && Math.hypot(wm.x - rx, wm.y - 18 - ry) < 38) {
      toggleStyleDrawer();
      audio.playStyleSwap();
      return;
    }
  }
  // (Personal keepsake plaques will plug in here once the user adds his real story.)
  // Click anywhere on iconic props to Point-to-Comment ("world is the dialogue menu"!).
  if (worldX !== null) {
    for (const pt of POINT_COMMENTS) {
      if (Math.hypot(pt.x - rx, pt.y - ry) < pt.r) {
        audio.playPet();
        showWhisper(`${pt.who} "${pt.text}"`, 3.4);
        return;
      }
    }
  }
  // 13) Forever Pier Sky-Lantern Launcher (clean raised hand release, cooldown, gentle skyward drift!).
  if (allow("E LANTERN") && runtime.player.x >= FOREVER_PIER_X0 && runtime.player.x <= FOREVER_PIER_X1 && Math.abs(rx - runtime.player.x) < 160) {
    if ((runtime.pierLanternCd || 0) > 0) return;
    runtime.pierLanternCd = 0.55;
    const launchX = Math.max(FOREVER_PIER_X0 - 20, Math.min(FOREVER_PIER_X1 - 8, runtime.player.x + (runtime.player.facing || 1) * 14));
    const launchY = Math.round(runtime.player.y - 34);
    runtime.skyLanterns.push({
      x: launchX,
      y: launchY,
      vy: 28 + Math.random() * 14,
      driftX: 8 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
      fromPier: true,
    });
    if (runtime.skyLanterns.length > 24) runtime.skyLanterns.shift();
    runtime.stats.lanternsLaunched += 1;
    setPoppyMood("happy", 0, 1.2);
    spawnRing(launchX, launchY, PAL.goldGlow, 18);
    spawnBurstPetals(launchX - runtime.camX, launchY, 6);
    audio.playLanternLaunch();
    buzz(12);
    saveProgress();
    if ((runtime.stats.lanternsLaunched >= 3 || runtime.stats.wishRibbons >= 3) && !runtime.stats.sidequestsDone.has("sq-lanterns")) {
      completeSidequest("sq-lanterns", "Stargazer Halo");
    } else {
      showToast(`Lantern released (${runtime.stats.lanternsLaunched} soaring)`, 1.9);
    }
    return;
  }
  // Click pond ripples (3 ripples unlocks Letter 08!).
  const wz = waterZoneAt(rx);
  if (worldX !== null && wz && Math.abs(worldY - wz.surfaceY) < 28) {
    runtime.stats.ripplesCount += 1;
    setPoppyMood("happy", 6, 1.0);
    spawnSplash(rx, wz.surfaceY, 6);
    audio.playSwimKick();
    if (Number(runtime.stats.items.pond_calm || 0) < 3) {
      awardItem("pond_calm", 1, `Pond ripple (${Math.min(3, Number(runtime.stats.items.pond_calm || 0) + 1)}/3)`);
    }
    return;
  }
  // Pet friendly bunnies LAST so following bunnies NEVER hijack E from signs, spyglasses, letters, or props!
  for (const b of runtime.bunnies) {
    if (!allow("E PET")) break;
    if (worldX === null && b.friendlyTimer > 0) continue;
    if (Math.hypot(b.x + 10 - rx, b.y - 10 - ry) < 48) {
      b.friendlyTimer = 18.0;
      setPoppyMood("happy", 0, 1.5);
      audio.playPet();
      buzz(12);
      spawnDust(b.x + 10, b.y - 12, 6, PAL.sakuraLit);
      if (!runtime.stats.items.bunny_charm) {
        awardItem("bunny_charm", 1, "Note 03 unlocked.");
      } else {
        showToast("Looks like the rabbit is following you.", 2.0);
      }
      return;
    }
  }
  if (Math.abs(rx - SHRINE_FINALE_X) < 88) startEndingCutscene();
}

const HERO_RESCUE_LINES = [
  "Not on my watch. Hold still, let me patch you up.",
  "Good thing I always carry extra band-aids.",
  "One scrape and I'm running over.",
  "Patched up. Watch the thorns.",
];

function isNearThornHazard(x, y, pad = 26) {
  for (const th of THORNS) {
    const tw = Math.max(20, (th.count || 2) * 14);
    const mid = th.x + tw * 0.5;
    if (Math.abs(x - mid) < tw * 0.5 + pad && Math.abs((th.y ?? y) - y) < 28) return true;
  }
  return false;
}

function nearestSafeGround(x, fallbackX, fallbackY) {
  // Always place rescues inside a high-skill course onto its solid launch terrace & flag for full reset!
  const insideCourse = courseAt(x);
  if (insideCourse) {
    return { x: insideCourse.launchX, y: insideCourse.launchY, courseId: insideCourse.id };
  }
  for (let offset = 0; offset <= 240; offset += 10) {
    for (const sign of offset === 0 ? [1] : [-1, 1]) {
      const testX = Math.max(48, Math.min(WORLD_WIDTH - 48, x + offset * sign));
      const gy = groundYAt(testX);
      const span = groundSpanAt(testX);
      const wideEnough = Boolean(span && (span.x1 - span.x0) >= 64);
      if (gy !== null && wideEnough && !isNearThornHazard(testX, gy, 24)) {
        return { x: testX, y: gy, courseId: null };
      }
    }
  }
  return { x: fallbackX, y: fallbackY, courseId: null };
}

function thornVaultArc(compX, startX, targetX, groundY) {
  // Smooth natural jump arc over any red thorns sitting between R.'s start and meet spot!
  const lo = Math.min(startX, targetX);
  const hi = Math.max(startX, targetX);
  for (const th of THORNS) {
    const tw = Math.max(20, (th.count || 2) * 14);
    const mid = th.x + tw * 0.5;
    if (mid < lo - 12 || mid > hi + 12) continue;
    if (Math.abs((th.y ?? groundY) - groundY) > 28) continue;
    const dist = Math.abs(compX - mid);
    const halfSpan = tw * 0.5 + 22;
    if (dist < halfSpan) {
      return Math.cos((dist / halfSpan) * Math.PI * 0.5) * 28;
    }
  }
  return 0;
}

function startDeathSequence(reason = "thorns", _fullReset = false) {
  if (runtime.deathSeq) return;
  const p = runtime.player;
  const safe = reason === "fall"
    ? nearestSafeGround(p.x, runtime.checkpoint.x, runtime.checkpoint.y)
    : nearestSafeGround(p.x, p.x, p.y);
  const leftGroundNear = groundYAt(safe.x - 28);
  const leftGroundFar = groundYAt(safe.x - 56);
  const rightGroundNear = groundYAt(safe.x + 28);
  const rightGroundFar = groundYAt(safe.x + 56);
  const leftSolid = leftGroundNear !== null && leftGroundFar !== null && Math.abs(leftGroundNear - safe.y) <= 20;
  const rightSolid = rightGroundNear !== null && rightGroundFar !== null && Math.abs(rightGroundNear - safe.y) <= 20;
  const leftNearOk = leftGroundNear !== null && Math.abs(leftGroundNear - safe.y) <= 20;
  const rightNearOk = rightGroundNear !== null && Math.abs(rightGroundNear - safe.y) <= 20;
  const startFromSide = rightSolid && !leftSolid
    ? 1
    : leftSolid && !rightSolid
      ? -1
      : rightNearOk && !leftNearOk
        ? 1
        : leftNearOk && !rightNearOk
          ? -1
          : (p.x > 160 ? -1 : 1);
  const preferredMeetX = safe.x + startFromSide * 34;
  const meetGroundY = groundYAt(preferredMeetX);
  const meetX = (meetGroundY !== null && Math.abs(meetGroundY - safe.y) <= 20 && !isNearThornHazard(preferredMeetX, meetGroundY, 20))
    ? preferredMeetX
    : safe.x - startFromSide * 30;
  const actualSide = meetX >= safe.x ? 1 : -1;
  const isFall = reason === "fall";
  const chasmSide = -actualSide;
  // Continuous single-entity handoff: if R. is ALREADY on screen anywhere, rescue straight from his exact spot!
  const liveHero = getLiveHeroPosition(safe.x, 360);
  const heroSideMeetX = liveHero
    ? (liveHero.x >= safe.x ? safe.x + 30 : safe.x - 30)
    : meetX;
  const heroSideGroundOk = groundYAt(heroSideMeetX);
  const finalMeetX = (heroSideGroundOk !== null && Math.abs(heroSideGroundOk - safe.y) <= 22 && !isNearThornHazard(heroSideMeetX, heroSideGroundOk, 20)) ? heroSideMeetX : meetX;
  let startCompX = liveHero ? liveHero.x : (runtime.camX + (actualSide > 0 ? VIRTUAL_W + 24 : -24));
  if (!liveHero) {
    const edgeGy = groundYAt(startCompX);
    if (edgeGy === null || Math.abs(edgeGy - safe.y) > 40) {
      const altX = runtime.camX + (actualSide > 0 ? -24 : VIRTUAL_W + 24);
      startCompX = groundYAt(altX) !== null ? altX : (finalMeetX + actualSide * 150);
    }
    startCompX = Math.max(finalMeetX - 220, Math.min(finalMeetX + 220, startCompX));
  }
  const startCompY = liveHero ? liveHero.y : (groundYAt(startCompX) ?? safe.y);
  const continuous = Boolean(liveHero);
  const stayAfterHeal = !continuous || liveHero.owner === "companion" || liveHero.owner === "openingHost";
  // Defer resetting Barkus until the rescue animation finishes so he stays put behind R. mid-cutscene!
  const lostToDog = reason === "dog" && runtime.dogBoss?.active && !runtime.dogBoss?.defeated;
  const injuredHero = isRInjured();
  const fallLine = injuredHero
    ? "Hang on - hand's still sore, I'm coming! Hold tight."
    : "Got you. Hold on.";
  const dogRetryLine = "Close one. Try it again from the top.";
  runtime.rescueCount = (runtime.rescueCount || 0) + 1;
  const line = isFall
    ? fallLine
    : lostToDog
      ? dogRetryLine
      : injuredHero
        ? "Easy, easy... I've got you. Let's catch our breath a second."
        : HERO_RESCUE_LINES[(runtime.rescueCount - 1) % HERO_RESCUE_LINES.length];
  if (safe.courseId) resetCourseState(safe.courseId);
  const clampedReturnX = liveHero
    ? (liveHero.owner === "dog"
      ? Math.max(DOG_ARENA.x0 + 36, Math.min(DOG_ARENA.x1 - 36, Math.max(safe.x - 110, Math.min(safe.x + 110, liveHero.x))))
      : liveHero.x)
    : (meetX + actualSide * 116);
  runtime.deathSeq = {
    t: 0,
    reason,
    isFall,
    lostToDog,
    injuredHero,
    courseId: safe.courseId || null,
    continuous,
    stayAfterHeal,
    heroOwner: liveHero ? liveHero.owner : null,
    startCompX,
    startCompY,
    compFacing: safe.x >= startCompX ? 1 : -1,
    returnX: clampedReturnX,
    returnY: liveHero ? liveHero.y : safe.y,
    chasmSide,
    chasmX: safe.x + chasmSide * 26,
    safeX: safe.x,
    safeY: safe.y,
    startX: p.x,
    startY: Math.min(p.y, 240),
    meetX: finalMeetX,
    compX: startCompX,
    compY: startCompY,
    compSide: finalMeetX >= safe.x ? 1 : -1,
    healedCount: 0,
    skidded: false,
    landedRope: false,
    bandaidPopped: false,
    letterbox: 0,
    line,
    trail: [],
  };
  p.vx = 0;
  p.vy = 0;
  p.ridingId = null;
  p.deathSpin = 0;
  p.umbrellaOpen = false;
  p.umbrellaProg = 0;
  p.umbrellaPhase = "closed";
  setPoppyMood("ouch", 7, 1.8);
  addShake(0.22, 2.8);
  audio.playBell?.(0);
  buzz([32, 22, 42]);
  spawnBurstPetals(Math.max(16, Math.min(VIRTUAL_W - 16, p.x - runtime.camX)), Math.max(16, Math.min(VIRTUAL_H - 16, p.y - 16)), 10);
}

function updateDeathSequence(dt) {
  const ds = runtime.deathSeq;
  const p = runtime.player;
  ds.t += dt;
  const exitAt = ds.isFall ? 5.25 : 4.45;
  const endAt = ds.isFall ? 6.20 : 5.30;
  ds.letterbox = Math.min(1, ds.t < exitAt ? ds.letterbox + dt * 3.0 : ds.letterbox - dt * 2.8);

  const meetX = ds.meetX ?? (ds.safeX + ds.compSide * 28);
  const targetMax = maxHeartsFor(runtime.stats);

  const prevCompX = ds.compX;
  if (ds.isFall) {
    // REAL ABYSS ROPE RESCUE: drop into chasm -> R. sprints to edge -> throws golden rope -> hauls her up!
    if (ds.t < 0.55) {
      const fu = ds.t / 0.55;
      p.x = ds.chasmX;
      p.y = ds.safeY + 12 + fu * 44;
      p.onGround = false;
      const du = fu;
      const dease = ds.injuredHero ? du : (1 - Math.pow(1 - du, 3));
      const fromX = ds.startCompX ?? (meetX + ds.compSide * 116);
      ds.compX = fromX + (meetX - fromX) * dease;
      const gY = groundYAt(ds.compX);
      const baseGY = gY !== null ? gY : (ds.startCompY ?? ds.safeY) - Math.sin(du * Math.PI) * (ds.injuredHero ? 6 : 18);
      ds.compY = baseGY - (ds.injuredHero ? 0 : thornVaultArc(ds.compX, fromX, meetX, ds.safeY));
      ds.compFacing = Math.abs(ds.compX - prevCompX) > 0.2 ? (ds.compX >= prevCompX ? 1 : -1) : (ds.safeX >= ds.compX ? 1 : -1);
      if (!ds.injuredHero) {
        ds.trail.push({ x: ds.compX, y: ds.compY, frame: Math.abs(ds.compY - (gY ?? ds.safeY)) > 4 ? 9 : Math.floor(ds.t * 14) % 2 });
        if (ds.trail.length > 5) ds.trail.shift();
      }
    } else if (ds.t < 1.05) {
      p.x = ds.chasmX;
      p.y = ds.safeY + 56 + Math.sin(ds.t * 16) * 1.5;
      p.onGround = false;
      ds.compX = meetX;
      ds.compY = ds.safeY;
      if (!ds.skidded) {
        ds.skidded = true;
        audio.playSlide?.();
        spawnDust(meetX, ds.safeY, 10, PAL.creamPaper);
        addShake(0.18, 2.2);
      }
    } else if (ds.t < 2.35) {
      const hu = (ds.t - 1.05) / 1.30;
      const ease = hu * hu * (3 - 2 * hu);
      p.x = ds.chasmX + (ds.safeX - ds.chasmX) * ease + Math.sin(hu * Math.PI * 3) * (1 - hu) * 4;
      p.y = (ds.safeY + 56) + ((ds.safeY - 6) - (ds.safeY + 56)) * ease;
      p.onGround = false;
      ds.compX = meetX;
      ds.compY = ds.safeY;
      if (Math.random() < 0.25) spawnDust(meetX + ds.compSide * 4, ds.safeY, 1, PAL.creamPaper);
    } else if (ds.t < exitAt) {
      const lu = Math.min(1, (ds.t - 2.35) / 0.35);
      p.x = ds.safeX;
      p.y = (ds.safeY - 6) + 6 * lu;
      p.onGround = lu >= 1;
      if (!ds.landedRope) {
        ds.landedRope = true;
        spawnDust(ds.safeX, ds.safeY, 10, PAL.goldGlow);
        spawnRing(ds.safeX, ds.safeY - 12, PAL.goldGlow, 24);
        audio.playLand?.("grass", 1.0);
        runtime.magicPopups.push({ x: ds.safeX, y: ds.safeY - 40, text: "Got it.", timer: 1.0, maxLife: 1.0, color: PAL.goldGlow });
      }
      ds.compX = meetX;
      ds.compY = ds.safeY;
    } else {
      if (ds.stayAfterHeal) {
        ds.compX = meetX;
        ds.compY = ds.safeY;
        ds.compFacing = ds.safeX >= ds.compX ? 1 : -1;
      } else if (ds.continuous) {
        const retU = Math.min(1, (ds.t - exitAt) / Math.max(0.1, endAt - exitAt));
        const retE = retU * retU * (3 - 2 * retU);
        ds.compX = meetX + ((ds.returnX ?? meetX) - meetX) * retE;
        const gY = groundYAt(ds.compX);
        ds.compY = (gY !== null ? gY : ds.safeY - 10) - thornVaultArc(ds.compX, meetX, ds.returnX ?? meetX, ds.safeY);
        ds.compFacing = Math.abs(ds.compX - prevCompX) > 0.2 ? (ds.compX >= prevCompX ? 1 : -1) : ds.compSide;
        ds.trail.push({ x: ds.compX, y: ds.compY, frame: Math.abs(ds.compY - (gY ?? ds.safeY)) > 4 ? 9 : Math.floor(ds.t * 14) % 2 });
        if (ds.trail.length > 5) ds.trail.shift();
      } else {
        ds.compX += ds.compSide * 144 * dt;
        const gY = groundYAt(ds.compX);
        ds.compY = gY !== null ? gY : ds.safeY - 10;
        ds.compFacing = ds.compSide;
        ds.trail.push({ x: ds.compX, y: ds.compY, frame: gY === null ? 9 : Math.floor(ds.t * 14) % 2 });
        if (ds.trail.length > 5) ds.trail.shift();
      }
    }
    p.inWater = false;
    p.facing = ds.compSide;
    runtime.camX += (Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, ds.safeX - VIRTUAL_W * 0.45)) - runtime.camX) * Math.min(1, dt * 6.0);

    if (ds.t >= 3.20 && !ds.bandaidPopped) {
      ds.bandaidPopped = true;
      runtime.bandaidTimer = 24.0;
      audio.playStyleSwap?.();
      setPoppyMood("blush", 0, 3.2);
      spawnDust(ds.safeX, ds.safeY - 22, 12, PAL.sakuraLit, "spark", 1.8);
    }
    const healStage = ds.t >= 4.00 ? targetMax : ds.t >= 3.55 ? Math.min(targetMax, 2) : ds.t >= 3.10 ? 1 : 0;
    if (healStage > ds.healedCount) {
      ds.healedCount = healStage;
      p.hearts = Math.max(p.hearts, healStage);
      audio.playNoteRing?.(healStage * 2);
      spawnRing(ds.safeX, ds.safeY - 20, healStage === targetMax ? PAL.goldGlow : PAL.sakuraLit, 22 + healStage * 5);
      spawnBurstPetals(ds.safeX - runtime.camX, ds.safeY - 24, 10);
      if (healStage >= targetMax) setPoppyMood("blush", 0, 2.8);
    }
  } else {
    // Non-abyss rescue (thorns / Barkus): R. sprints & vaults over real ground elevation to kneel beside her!
    const swoopU = Math.min(1, ds.t / 0.45);
    const swoopEase = swoopU * swoopU * (3 - 2 * swoopU);
    p.x = ds.startX + (ds.safeX - ds.startX) * swoopEase;
    p.y = ds.startY + (ds.safeY - ds.startY) * swoopEase - Math.sin(swoopU * Math.PI) * 14;
    p.onGround = swoopU >= 1;
    p.inWater = false;
    p.facing = ds.compSide;
    runtime.camX += (Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, ds.safeX - VIRTUAL_W * 0.45)) - runtime.camX) * Math.min(1, dt * 6.0);

    if (ds.t < 0.80) {
      const du = Math.min(1, ds.t / 0.80);
      const dease = ds.injuredHero ? du : (1 - Math.pow(1 - du, 3));
      const startCompX = ds.startCompX ?? (meetX + ds.compSide * 116);
      ds.compX = startCompX + (meetX - startCompX) * dease;
      const gY = groundYAt(ds.compX);
      const baseGY = gY !== null ? gY : ds.safeY - Math.sin(du * Math.PI) * (ds.injuredHero ? 6 : 20);
      ds.compY = baseGY - (ds.injuredHero ? 0 : thornVaultArc(ds.compX, startCompX, meetX, ds.safeY));
      ds.compFacing = Math.abs(ds.compX - prevCompX) > 0.2 ? (ds.compX >= prevCompX ? 1 : -1) : (ds.safeX >= ds.compX ? 1 : -1);
      if (!ds.injuredHero) {
        ds.trail.push({ x: ds.compX, y: ds.compY, frame: Math.abs(ds.compY - (gY ?? ds.safeY)) > 4 ? 9 : Math.floor(ds.t * 14) % 2 });
        if (ds.trail.length > 5) ds.trail.shift();
      }
    } else if (ds.t < exitAt) {
      ds.compX = meetX;
      ds.compY = ds.safeY;
      ds.compFacing = ds.safeX >= ds.compX ? 1 : -1;
      if (!ds.skidded) {
        ds.skidded = true;
        audio.playSlide?.();
        spawnDust(meetX, ds.safeY, 10, PAL.creamPaper);
        spawnRing(meetX, ds.safeY - 12, PAL.goldGlow, 26);
        addShake(0.16, 2.0);
      }
    } else {
      if (ds.stayAfterHeal) {
        ds.compX = meetX;
        ds.compY = ds.safeY;
        ds.compFacing = ds.safeX >= ds.compX ? 1 : -1;
      } else if (ds.continuous) {
        const retU = Math.min(1, (ds.t - exitAt) / Math.max(0.1, endAt - exitAt));
        const retE = retU * retU * (3 - 2 * retU);
        ds.compX = meetX + ((ds.returnX ?? meetX) - meetX) * retE;
        const gY = groundYAt(ds.compX);
        ds.compY = (gY !== null ? gY : ds.safeY - 12) - thornVaultArc(ds.compX, meetX, ds.returnX ?? meetX, ds.safeY);
        ds.compFacing = Math.abs(ds.compX - prevCompX) > 0.2 ? (ds.compX >= prevCompX ? 1 : -1) : ds.compSide;
        ds.trail.push({ x: ds.compX, y: ds.compY, frame: Math.abs(ds.compY - (gY ?? ds.safeY)) > 4 ? 9 : Math.floor(ds.t * 14) % 2 });
        if (ds.trail.length > 5) ds.trail.shift();
      } else {
        ds.compX += ds.compSide * 144 * dt;
        const gY = groundYAt(ds.compX);
        ds.compY = gY !== null ? gY : ds.safeY - 12;
        ds.compFacing = ds.compSide;
        ds.trail.push({ x: ds.compX, y: ds.compY, frame: gY === null ? 9 : Math.floor(ds.t * 14) % 2 });
        if (ds.trail.length > 5) ds.trail.shift();
      }
    }

    if (ds.t >= 2.20 && !ds.bandaidPopped) {
      ds.bandaidPopped = true;
      runtime.bandaidTimer = 24.0;
      audio.playStyleSwap?.();
      setPoppyMood("blush", 0, 3.2);
      spawnDust(ds.safeX, ds.safeY - 22, 12, PAL.sakuraLit, "spark", 1.8);
    }

    const healStage = ds.t >= 3.25 ? targetMax : ds.t >= 2.75 ? Math.min(targetMax, 2) : ds.t >= 2.25 ? 1 : 0;
    if (healStage > ds.healedCount) {
      ds.healedCount = healStage;
      p.hearts = Math.max(p.hearts, healStage);
      audio.playNoteRing?.(healStage * 2);
      spawnRing(ds.safeX, ds.safeY - 20, healStage === targetMax ? PAL.goldGlow : PAL.sakuraLit, 22 + healStage * 5);
      spawnBurstPetals(ds.safeX - runtime.camX, ds.safeY - 24, 10);
      if (healStage >= targetMax) {
        setPoppyMood("blush", 0, 2.8);
        runtime.magicPopups.push({ x: ds.safeX, y: ds.safeY - 40, text: "All taped up. Thanks.", timer: 1.2, maxLife: 1.2, color: PAL.goldGlow });
      }
    }
  }

  if (ds.t >= endAt) {
    p.x = ds.safeX;
    p.y = ds.safeY;
    p.vx = 0;
    p.vy = 0;
    p.onGround = true;
    p.inWater = false;
    p.hearts = targetMax;
    p.invulnTimer = 3.0;
    p.hurtTimer = 0;
    p.deathSpin = 0;
    p.airJumps = maxAirJumpsFor(runtime.stats);
    // Keep the exact same single R. entity synced to his return position with zero teleport pop!
    if (ds.continuous) {
      if (ds.heroOwner === "dog" && runtime.dogBoss) runtime.dogBoss.heroX = ds.compX;
      else if (ds.heroOwner === "boss" && runtime.boss) { runtime.boss.heroX = ds.compX; runtime.boss.heroY = ds.safeY; }
      else if (ds.heroOwner === "bridge" && runtime.coopMoments?.bridge) runtime.coopMoments.bridge.heroX = ds.compX;
      else if (ds.heroOwner === "tea" && runtime.coopMoments?.tea) runtime.coopMoments.tea.heroX = ds.compX;
      else if (ds.heroOwner === "handHold" && runtime.coopMoments?.handHold) runtime.coopMoments.handHold.heroX = ds.compX;
      else if (ds.heroOwner === "craft" && runtime.craftScene) runtime.craftScene.compX = ds.compX;
      else if (ds.heroOwner === "companion" && runtime.companionEntity) adoptCompanionAt(runtime.companionEntity, ds.compX, ds.safeY, ds.compX < p.x ? 1 : -1, ds.compX >= p.x ? 1 : -1);
      else if (ds.heroOwner === "openingHost" && runtime.openingHost) runtime.openingHost.x = ds.compX;
    } else if (runtime.companionEntity && p.x > 580 && !(p.x >= LOTUS_ISLAND_RANGE.x0 && p.x <= LOTUS_ISLAND_RANGE.x1)) {
      adoptCompanionAt(runtime.companionEntity, ds.compX, ds.safeY, ds.compX < p.x ? 1 : -1, ds.compX >= p.x ? 1 : -1);
    }
    if (ds.courseId) {
      resetCourseState(ds.courseId);
    }
    if (ds.isFall && ds.safeX >= 3390 && ds.safeX <= 3680) {
      restoreBridgePlanks(runtime.coopMoments);
    }
    if (ds.lostToDog && runtime.dogBoss && !runtime.dogBoss.defeated) {
      resetDogBossRound(runtime.dogBoss);
    }
    runtime.deathSeq = null;
  }
}

function damageFromHazard(sourceX, reason = "thorns") {
  const p = runtime.player;
  if (runtime.deathSeq) return;
  if (
    runtime.opening
    || runtime.craftScene
    || runtime.rainMoment
    || runtime.modalOpen
    || runtime.specialCutscene
    || runtime.letter12Scene
    || (runtime.boss?.active && runtime.boss.phase === 1)
  ) return;
  if (reason !== "fall" && p.invulnTimer > 0) return;

  runtime.stats.thornHits += reason === "thorns" ? 1 : 0;
  p.hearts = Math.max(0, p.hearts - 1);

  if (reason === "fall") {
    startDeathSequence("fall", p.hearts <= 0);
    return;
  }
  if (p.hearts <= 0) {
    startDeathSequence(reason === "dog" ? "dog" : "thorns", true);
    return;
  }

  p.invulnTimer = 1.65;
  p.hurtTimer = 0.28;
  runtime.hitstop = 0.085;
  addShake(0.24, 3.2);
  p.scaleX = 0.82;
  p.scaleY = 1.2;
  setPoppyMood("ouch", 7, 1.3);
  audio.playThornHit();
  buzz([40, 30, 60]);
  spawnDust(p.x, p.y - 14, 8, PAL.poppyRed);
  const pushDir = p.x >= sourceX ? 1 : -1;
  p.vx = pushDir * 134;
  p.vy = -175;
  p.onGround = false;
  p.airJumps = 1;
}

// Step 7: Event listeners.
window.addEventListener("pointerdown", () => { hasUserGesture = true; }, { passive: true });
// 3 tactile skipping stones with distinct glide, arc, and sweet-spot power bands!
const SKIP_STONES = [
  { id: "slate", label: "FLAT SLATE", body: "#dde6f2", shade: "#70809c", rim: "#1c1218", trail: "rgba(220, 236, 255, 0.65)", sweet: [0.58, 0.82], bonus: 0, speed: 1.0 },
  { id: "sun", label: "SUN PEBBLE", body: "#fae078", shade: "#d48532", rim: "#2c1a14", trail: "rgba(250, 214, 114, 0.72)", sweet: [0.62, 0.85], bonus: 1, speed: 1.12 },
  { id: "jade", label: "JADE STONE", body: "#8ce0d2", shade: "#2f7c72", rim: "#14262b", trail: "rgba(140, 224, 210, 0.68)", sweet: [0.54, 0.78], bonus: 2, speed: 1.22 },
];

function launchSkipStone(spot, stoneIdx, power, angleDeg) {
  const stone = SKIP_STONES[stoneIdx % SKIP_STONES.length];
  const inSweet = power >= stone.sweet[0] && power <= stone.sweet[1];
  const flatAngle = angleDeg <= 20;
  const rainBonus = runtime.rainAlpha > 0.2 ? 1 : 0;
  let maxHops = 1;
  if (inSweet && flatAngle) {
    maxHops = Math.min(8, 5 + stone.bonus + rainBonus);
  } else if (inSweet || (flatAngle && power >= 0.42)) {
    maxHops = Math.min(5, 3 + (stone.bonus > 0 ? 1 : 0));
  } else if (power >= 0.28) {
    maxHops = 2;
  }
  const rad = (angleDeg * Math.PI) / 180;
  const launchSpd = (78 + power * 108) * stone.speed;
  const wz = WATER_ZONES.find((w) => spot.waterX >= w.x0 && spot.waterX <= w.x1);
  const waterX0 = wz ? wz.x0 + 6 : spot.waterX - 80;
  const waterX1 = wz ? wz.x1 - 6 : spot.waterX + 80;
  runtime.skippingPebbles.push({
    spotId: spot.id,
    x: spot.waterX,
    y: spot.y - 18,
    vx: spot.dir * Math.cos(rad) * launchSpd,
    vy: -Math.sin(rad) * launchSpd * 0.9 - 18,
    hops: 0,
    maxHops,
    perfect: inSweet && flatAngle,
    stone,
    spin: 0,
    surfaceY: spot.waterY,
    waterX0,
    waterX1,
    trail: [{ x: spot.waterX, y: spot.y - 18 }],
  });
  audio.playPebbleSkip();
  buzz(inSweet && flatAngle ? [12, 18, 12] : 10);
  if (inSweet && flatAngle) {
    addShake(0.14, 1.8);
    runtime.magicPopups.push({ x: spot.x, y: spot.y - 38, text: "Clean throw.", timer: 1.0, maxLife: 1.0, color: PAL.goldGlow });
  }
  runtime.skipStoneCursor = (runtime.skipStoneCursor + 1) % SKIP_STONES.length;
  // Trigger throw follow-through squash/stretch and body lean.
  runtime.skipThrowAnim = 0.28;
  runtime.skipThrowDir = spot.dir;
  runtime.player.scaleX = 1.22;
  runtime.player.scaleY = 0.82;
}

window.addEventListener("keydown", (event) => {
  hasUserGesture = true;
  const code = event.code;
  setKeyboardDeckCode(code, true);
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
    event.preventDefault();
  }
  audio.unlock();
  if (runtime.titleOpen) {
    if (code === "Enter" || code === "Space" || code === "KeyE" || code === "KeyW") {
      event.preventDefault();
      dismissTitleOverlay();
    } else if (code === "KeyM") {
      toggleMute();
    } else if (code === "KeyC") {
      toggleCrt();
    }
    return;
  }
  if (runtime.activeChapter) {
    keys.add(code);
    const isTowerDashKey = runtime.activeChapter.kind === "tower" && (code === "ShiftLeft" || code === "ShiftRight");
    if (isTowerDashKey && !event.repeat && runtime.activeChapter.state) {
      runtime.activeChapter.state.dashQueued = true;
    }
    if (
      runtime.activeChapter.kind === "tower"
      && runtime.activeChapter.state?.fellRetry
      && !event.repeat
      && (code === "KeyR" || code === "KeyE" || code === "Enter" || code === "Space")
    ) {
      runtime.activeChapter.state.retryQueued = true;
    }
    if ((code === "Escape" || (!isTowerDashKey && (code === "ShiftLeft" || code === "ShiftRight"))) && !event.repeat && !runtime.activeChapter.state.exiting) {
      // Inside Night Market, let Escape close ONLY an active stall subgame instead of kicking out of the market!
      if (runtime.activeChapter.kind === "market" && runtime.activeChapter.state.activeStop) {
        if (runtime.activeChapter.state.activeStop === "paint_lantern" && runtime.activeChapter.state.sealStampTimer > 0) return;
        runtime.activeChapter.state.activeStop = null;
        runtime.activeChapter.state.escLatch = true;
        runtime.activeChapter.state.heroLine = "Try whichever stall you want.";
        runtime.activeChapter.state.heroLineTimer = 2.4;
        audio.playUmbrellaClose?.();
        return;
      }
      const chState = runtime.activeChapter.state;
      if (chState.won || chState.reunionStarted || chState.finaleStarted) return;
      recordBeatCleared(runtime.stats, runtime.activeChapter.kind, chState.beat || 1);
      runtime.activeChapter.state.aborted = true;
      runtime.activeChapter.state.exiting = true;
      saveProgress();
    } else if (code === "KeyE" && !event.repeat) {
      const entry = getChapterSpec(runtime.activeChapter.kind);
      if (entry) entry.interact(runtime.activeChapter.state, audio, makeChapterHelpers(runtime.activeChapter.kind));
    } else if (code === "KeyM" && !event.repeat) {
      toggleMute();
    } else if (code === "KeyC" && !event.repeat) {
      toggleCrt();
    }
    return;
  }
  if (runtime.storyBridge && !runtime.storyBridge.exitingWalk) {
    if ((code === "KeyE" || code === "Space" || code === "Enter" || code === "Escape" || code === "ShiftLeft" || code === "ShiftRight") && !event.repeat) {
      skipStoryBridge(runtime.storyBridge);
    }
    return;
  }
  if (runtime.chapterTransition) {
    if (runtime.chapterTransition.t > 0.55) {
      runtime.chapterTransition.t = runtime.chapterTransition.duration;
    }
    return;
  }
  if (runtime.rainDance?.active) {
    if ((code === "Escape" || code === "ShiftLeft" || code === "ShiftRight") && !event.repeat) {
      syncLotusRainCameoAt((runtime.rainDance.centerX || RAIN_DANCE_SPOT.x) + 14);
      runtime.rainDance.active = false;
      return;
    }
    if (!event.repeat) {
      onRainDanceKey(runtime.rainDance, code, audio, makeRainDanceHelpers());
    }
    return;
  }
  const inBlockingScene = Boolean(
    runtime.modalOpen || runtime.drawerOpen || runtime.opening || runtime.cutscene
    || runtime.specialCutscene || runtime.craftScene || runtime.chaseIntro
    || runtime.letter12Scene || runtime.deathSeq || runtime.spyglassView
    || runtime.activeChapter || runtime.chapterTransition || runtime.rainDance?.active
    || (runtime.storyBridge && !runtime.storyBridge.exitingWalk)
  );
  keys.add(code);
  if (code === "Space" || code === "KeyW" || code === "ArrowUp" || code === "Enter") {
    if (runtime.stoneDuel?.active) {
      event.preventDefault();
      if (code === "Space" || code === "Enter" || code === "ArrowUp" || code === "KeyW") {
        triggerStoneDuelThrow(runtime.stoneDuel, audio);
      }
      return;
    }
    if (runtime.skipGame) {
      event.preventDefault();
      if (code === "Space" && !runtime.skipGame.charging) {
        runtime.skipGame.charging = true;
        runtime.skipGame.power = 0.08;
        runtime.skipGame.powerDir = 1;
      } else if (code === "KeyW" || code === "ArrowUp") {
        runtime.skipGame.manualAngle = true;
        runtime.skipGame.angleDeg = Math.min(36, runtime.skipGame.angleDeg + 3.5);
      }
      return;
    }
    if (runtime.stoneDuel?.active) {
      triggerStoneDuelThrow(runtime.stoneDuel, audio);
      return;
    }
    if (runtime.opening) {
      event.preventDefault();
      if (!event.repeat) advanceOpeningConversation();
      return;
    }
    if (runtime.craftScene && runtime.craftScene.t > 2.0) {
      runtime.craftScene.t = 19.0;
      return;
    }
    if (runtime.spyglassView && !runtime.spyglassView.closing) {
      runtime.spyglassView.closing = true;
      audio.playUmbrellaClose?.();
      return;
    }
    if (runtime.specialCutscene) {
      runtime.specialCutscene.done = true;
      return;
    }
    if (runtime.cutscene && !runtime.modalOpen) {
      runtime.cutscene.t = 99;
      return;
    }
    if (code === "Enter") return;
    if (!runtime.modalOpen && !runtime.indoor && (code === "Space" || code === "KeyW" || code === "ArrowUp")) {
      runtime.hasJumpedOnce = true;
    }
    if (runtime.coopMoments?.tea?.active && (runtime.coopMoments.tea.popCup?.kind === "pass" || runtime.coopMoments.tea.pouring)) {
      interactCoopMoments(runtime.coopMoments, runtime.player, audio, {
        buzz, addShake, showWhisper, triggerMagicCleanse, onZoom: triggerCameraZoom, onHitstop: triggerHitstop,
        onMomentWin: () => { runtime.player.hearts = maxHeartsFor(runtime.stats); runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 28.0); saveProgress(); },
      });
      return;
    }
    if (runtime.coopMoments?.lantern?.active) {
      interactCoopMoments(runtime.coopMoments, runtime.player, audio, {
        buzz, addShake, showWhisper, triggerMagicCleanse, onZoom: triggerCameraZoom, onHitstop: triggerHitstop,
        onMomentWin: () => { runtime.player.hearts = maxHeartsFor(runtime.stats); runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 28.0); saveProgress(); },
      });
      return;
    }
    if (runtime.boss?.active && runtime.boss.phase === 1 && !runtime.modalOpen) {
      if (comfortPassiveBoss(runtime.boss, runtime.player, audio, {
        buzz,
        spawnRing,
        triggerMagicCleanse,
        showToast,
        showWhisper,
        onZoom: triggerCameraZoom,
      })) {
        saveProgress();
      }
      return;
    }
    if (!runtime.modalOpen && !runtime.drawerOpen) {
      const p = runtime.player;
      const crouchHeld = keys.has("KeyS") || keys.has("ArrowDown");
      if (crouchHeld && p.onGround && !p.inWater) {
        const solidGround = groundYAt(p.x);
        const onOneWay = solidGround === null || p.y < solidGround - 8;
        if (onOneWay) {
          // Drop cleanly through the specific floating moss ledge or lilypad Poppy stepped off (S + Space)!
          p.dropThroughTimer = 0.24;
          p.dropThroughIgnoreY = p.y;
          p.onGround = false;
          p.vy = 48;
          p.coyote = 0;
          return;
        }
      }
      if (p.onGround || p.coyote > 0 || p.inWater || p.wallSlideDir !== 0) {
        p.jumpBuffer = 0.14;
      } else if (p.airJumps > 0) {
        triggerTwirlOrDoubleJump();
      }
    }
  } else if (code === "ShiftLeft" || code === "ShiftRight") {
    // Physical B button: Cancel/Exit active sub-mode or modal when inside one; otherwise Dash!
    if (runtime.craftScene && runtime.craftScene.t > 2.0 && !event.repeat) {
      runtime.craftScene.t = 19.0;
      return;
    }
    if (runtime.specialCutscene && !event.repeat) {
      runtime.specialCutscene.done = true;
      return;
    }
    if (runtime.cutscene && !runtime.modalOpen && !event.repeat) {
      runtime.cutscene.t = 99;
      return;
    }
    if (runtime.stoneDuel?.active && !event.repeat) {
      runtime.stoneDuel = null;
      return;
    }
    if (runtime.skipGame && !event.repeat) {
      runtime.skipGame = null;
      return;
    }
    const toyEl = document.getElementById("toyModal");
    if (toyEl && toyEl.classList.contains("open") && !event.repeat) {
      toyEl.querySelector(".toy-close-btn")?.click() || toyEl.classList.remove("open");
      return;
    }
    if (document.getElementById("finaleModal")?.classList.contains("open") && !event.repeat) {
      closeFinale(true);
      return;
    }
    if (runtime.modalOpen && !event.repeat) {
      closeLetterModal();
      closePolaroidModal();
      return;
    }
    if (runtime.drawerOpen && !event.repeat) {
      toggleDrawer(false);
      return;
    }
    if (runtime.styleOpen && !event.repeat) {
      toggleStyleDrawer(false);
      return;
    }
    if (runtime.spyglassView && !runtime.spyglassView.closing && !event.repeat) {
      runtime.spyglassView.closing = true;
      audio.playUmbrellaClose?.();
      return;
    }
    if (runtime.opening && !event.repeat) {
      finishOpeningConversation();
      return;
    }
    if (!inBlockingScene) triggerPetalDash();
  } else if (code === "KeyQ" && runtime.dogBoss?.active && !runtime.dogBoss.defeated && !runtime.modalOpen) {
    triggerBroomClash(runtime.dogBoss, runtime.player, audio, { addShake, buzz });
  } else if (code === "KeyU") {
    if (inBlockingScene || runtime.indoor) return;
    if (runtime.stats.items?.umbrella_charm || runtime.stats.secretsFound.has("rainy-bench")) {
      runtime.player.manualUmbrella = !runtime.player.manualUmbrella;
      showToast(runtime.player.manualUmbrella ? "Umbrella open." : "Umbrella folded away.", 1.6);
    } else {
      showToast("No umbrella yet. Maybe R. has a spare up ahead.", 2.2);
    }
  } else if ((code === "KeyS" || code === "ArrowDown") && !inBlockingScene) {
    if (runtime.skipGame) {
      runtime.skipGame.manualAngle = true;
      runtime.skipGame.angleDeg = Math.max(7, runtime.skipGame.angleDeg - 3.5);
      return;
    }
    const p = runtime.player;
    if (!p.onGround && !p.inWater && !p.diving) {
      p.diving = true;
      p.dashTimer = 0;
      p.vy = 370;
      p.vx *= 0.25;
      audio.playDive();
      spawnSwoosh(p.x, p.y - 18, "jump", p.facing, PAL.waterFoam);
    } else if (p.onGround && Math.abs(p.vx) > 110 && p.slideTimer <= 0) {
      p.slideTimer = 0.28;
      p.vx = p.facing * 195;
      audio.playSlide();
      spawnDust(p.x - p.facing * 6, p.y, 4, p.surface === "mud" ? "#5d3b2b" : PAL.creamPaper);
    }
  } else if (code === "KeyF") {
    if ((keys.has("KeyS") || keys.has("ArrowDown")) && !inBlockingScene && !event.repeat) {
      cycleTimeOfDay();
      return;
    }
    if (!inBlockingScene && runtime.dogBoss && runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush" && !event.repeat) {
      if (runtime.dogBoss.ammo > 0 || runtime.dogBoss.megaReady) {
        runtime.dogBoss.charging = true;
        runtime.dogBoss.chargeTime = 0;
      } else if (!scoopFromDrift(runtime.dogBoss, runtime.player, audio)) {
        throwPlayerSnowball(runtime.dogBoss, runtime.player, audio, 0);
      }
    } else if (!inBlockingScene && !runtime.indoor && !event.repeat) {
      if (triggerPierBarkusFetch(runtime.valleyMechanics, runtime, audio)) return;
      // Physical R bumper doubles as Guiding Wind outside Barkus combat!
      triggerGuidingWind();
    }
  } else if (code === "KeyG") {
    if (inBlockingScene || runtime.indoor) return;
    triggerGuidingWind();
  } else if (code === "KeyQ") {
    if ((keys.has("KeyS") || keys.has("ArrowDown")) && !event.repeat && !(runtime.opening || runtime.cutscene || runtime.specialCutscene || runtime.craftScene || runtime.letter12Scene || runtime.deathSeq)) {
      toggleDrawer();
      return;
    }
    if (runtime.stoneDuel?.active) {
      cycleStoneDuelType(runtime.stoneDuel, audio);
      return;
    }
    const nearSkip = SKIP_SPOTS.find((sk) => sk.id === "sk-lotus" && Math.abs(runtime.player.x - sk.x) < 46);
    if (!inBlockingScene && !runtime.indoor && !runtime.player.inWater && runtime.player.onGround && nearSkip && runtime.coopMoments?.handHold?.active) {
      const skGround = groundYAt(nearSkip.x);
      if (skGround !== null && !waterZoneAt(nearSkip.x)) {
        runtime.player.x = nearSkip.x;
        runtime.player.y = skGround;
        runtime.player.vx = 0;
        runtime.player.vy = 0;
        runtime.player.facing = nearSkip.dir;
        runtime.coopMoments.handHold.active = false;
        runtime.stoneDuel = createStoneDuel({ ...nearSkip, y: skGround }, groundYAt);
        audio.playPet?.();
      }
      return;
    }
    if (!inBlockingScene && !runtime.indoor && runtime.player.umbrellaOpen && runtime.player.x > 7350 && runtime.player.x < 8950) {
      runtime.umbrellaTilt = Math.max(-0.65, (runtime.umbrellaTilt || 0) - 0.25);
      showToast("Umbrella tilted left", 0.9);
      return;
    }
    if (!inBlockingScene && !runtime.indoor && !event.repeat && triggerPierBarkusWhistle(runtime.valleyMechanics, runtime, audio)) return;
    // Physical L bumper toggles Secret II Red Umbrella once unlocked outside combat/duels!
    if (!inBlockingScene && !runtime.indoor && !event.repeat && (runtime.stats.items?.umbrella_charm || runtime.stats.secretsFound.has("rainy-bench"))) {
      runtime.player.manualUmbrella = !runtime.player.manualUmbrella;
      syncHeaderCounters();
      showToast(runtime.player.manualUmbrella ? "Red umbrella opened." : "Umbrella folded away.", 1.5);
    }
  } else if (code === "KeyE") {
    if (runtime.stoneDuel?.active) {
      triggerStoneDuelThrow(runtime.stoneDuel, audio);
      return;
    }
    if (runtime.skipGame) {
      if (!runtime.skipGame.charging) {
        runtime.skipGame.charging = true;
        runtime.skipGame.power = 0.08;
        runtime.skipGame.powerDir = 1;
      }
      return;
    }
    if (runtime.craftScene && runtime.craftScene.t > 2.0) {
      runtime.craftScene.t = 19.0;
      return;
    }
    if (runtime.spyglassView && !runtime.spyglassView.closing) {
      runtime.spyglassView.closing = true;
      audio.playUmbrellaClose?.();
      return;
    }
    if (runtime.specialCutscene) {
      runtime.specialCutscene.done = true;
      return;
    }
    if (runtime.cutscene && !runtime.modalOpen) {
      runtime.cutscene.t = 99;
      return;
    }
    if (runtime.modalOpen && !event.repeat) {
      if (document.getElementById("letterModal")?.classList.contains("open")) {
        closeLetterModal();
        return;
      }
      if (document.getElementById("polaroidModal")?.classList.contains("open")) {
        closePolaroidModal();
        return;
      }
    }
    if (runtime.opening) {
      if (!event.repeat) advanceOpeningConversation();
      return;
    }
    if (inBlockingScene && !runtime.modalOpen && !runtime.specialCutscene && !runtime.craftScene && !runtime.cutscene && !runtime.spyglassView) return;
    if (runtime.player.x > 7350 && runtime.player.x < 8950 && runtime.player.umbrellaOpen) {
      runtime.umbrellaTilt = Math.min(0.65, (runtime.umbrellaTilt || 0) + 0.25);
    }
    handleInteract();
  } else if (code === "KeyJ") {
    if (runtime.opening || runtime.cutscene || runtime.specialCutscene || runtime.craftScene || runtime.letter12Scene || runtime.deathSeq) return;
    toggleDrawer();
  } else if (code === "KeyT") {
    cycleTimeOfDay();
  } else if (code === "KeyM") {
    toggleMute();
  } else if (code === "KeyC") {
    toggleCrt();
  } else if (code === "Escape") {
    if (runtime.craftScene && runtime.craftScene.t > 2.0) {
      runtime.craftScene.t = 19.0;
      return;
    }
    if (runtime.stoneDuel?.active && !event.repeat) {
      runtime.stoneDuel = null;
      return;
    }
    if (runtime.skipGame && !event.repeat) {
      // Allow ESC to exit skipping aim mode cleanly.
      runtime.skipGame = null;
      return;
    }
    if (runtime.spyglassView && !runtime.spyglassView.closing) {
      runtime.spyglassView.closing = true;
      audio.playUmbrellaClose?.();
      return;
    }
    const toyEl = document.getElementById("toyModal");
    if (toyEl && toyEl.classList.contains("open")) { toyEl.querySelector(".toy-close-btn")?.click() || toyEl.classList.remove("open"); }
    else if (document.getElementById("polaroidModal").classList.contains("open")) closePolaroidModal();
    else if (document.getElementById("letterModal").classList.contains("open")) closeLetterModal();
    else if (document.getElementById("finaleModal").classList.contains("open")) closeFinale(true);
    else if (runtime.drawerOpen) toggleDrawer(false);
    else if (runtime.styleOpen) toggleStyleDrawer(false);
  }
});
window.addEventListener("keyup", (event) => {
  setKeyboardDeckCode(event.code, false);
  keys.delete(event.code);
  if (event.code === "KeyF" && runtime.dogBoss && runtime.dogBoss.charging) {
    const charge = runtime.dogBoss.chargeTime || 0;
    runtime.dogBoss.charging = false;
    runtime.dogBoss.chargeTime = 0;
    throwPlayerSnowball(runtime.dogBoss, runtime.player, audio, charge);
  }
  if ((event.code === "Space" || event.code === "KeyE") && runtime.skipGame && runtime.skipGame.charging) {
    const sg = runtime.skipGame;
    runtime.skipGame = null;
    launchSkipStone(sg.spot, sg.stoneIdx, sg.power, sg.angleDeg);
  }
});
window.addEventListener("blur", () => {
  keys.clear();
  clearAllTouchButtons();
  if (runtime.skipGame) runtime.skipGame.charging = false;
  if (runtime.dogBoss) { runtime.dogBoss.charging = false; runtime.dogBoss.chargeTime = 0; }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    keys.clear();
    clearAllTouchButtons();
    if (runtime.skipGame) runtime.skipGame.charging = false;
    if (runtime.dogBoss) { runtime.dogBoss.charging = false; runtime.dogBoss.chargeTime = 0; }
  }
});

canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  audio.unlock();
  if (runtime.dogBoss && runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush" && !runtime.modalOpen && !runtime.drawerOpen) {
    if (runtime.dogBoss.ammo > 0 || runtime.dogBoss.megaReady) {
      runtime.dogBoss.charging = true;
      runtime.dogBoss.chargeTime = 0;
    } else {
      scoopFromDrift(runtime.dogBoss, runtime.player, audio);
    }
  }
});

canvas.addEventListener("pointerup", (event) => {
  if (event.button !== 0) return;
  if (runtime.dogBoss && runtime.dogBoss.charging && runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush") {
    const charge = runtime.dogBoss.chargeTime || 0;
    runtime.dogBoss.charging = false;
    runtime.dogBoss.chargeTime = 0;
    throwPlayerSnowball(runtime.dogBoss, runtime.player, audio, charge);
  }
});

canvas.addEventListener("click", (event) => {
  audio.unlock();
  if (runtime.titleOpen || runtime.opening || runtime.letter12Scene || runtime.deathSeq) return;
  if (runtime.chapterTransition || runtime.rainDance?.active) return;
  if (runtime.activeChapter) {
    if (!runtime.modalOpen && !runtime.drawerOpen) {
      const entry = getChapterSpec(runtime.activeChapter.kind);
      if (entry && runtime.activeChapter.state) {
        entry.interact(runtime.activeChapter.state, audio, makeChapterHelpers(runtime.activeChapter.kind));
      }
    }
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const vx = ((event.clientX - rect.left) / rect.width) * VIRTUAL_W;
  const vy = ((event.clientY - rect.top) / rect.height) * VIRTUAL_H;
  if (runtime.indoor) {
    // Clicking the cozy MEMORIES corkboard inside the Tea & Letter Shop opens the Journal drawer!
    const offX = VIRTUAL_W < 480
      ? Math.max(VIRTUAL_W - 458, Math.min(-22, Math.round(VIRTUAL_W * 0.5 - runtime.indoor.x)))
      : Math.round((VIRTUAL_W - 480) * 0.5);
    const roomX = vx - offX;
    if (roomX >= 164 && roomX <= 230 && vy >= 50 && vy <= 128) {
      toggleDrawer(true);
      return;
    }
  }
  if (runtime.dogBoss && runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush") {
    return; // Handled smoothly by pointerdown/pointerup snowball charge & throw!
  }
  handleInteract(vx + runtime.camX, vy);
});

function toggleMute() {
  audio.unlock();
  const next = !audio.muted;
  audio.setMuted(next);
  document.getElementById("muteBtn").textContent = next ? "Sound off" : "Sound on";
  document.getElementById("muteBtn").classList.toggle("active", !next);
}

function toggleCrt() {
  runtime.crt = !runtime.crt;
  forceRenderNext = true;
  document.getElementById("crtOverlay").classList.toggle("on", runtime.crt);
  document.getElementById("crtBtn").classList.toggle("active", runtime.crt);
}

document.getElementById("windBtn").addEventListener("click", triggerGuidingWind);
document.getElementById("journalBtn").addEventListener("click", () => toggleDrawer());
document.getElementById("closeDrawerBtn").addEventListener("click", () => toggleDrawer(false));
document.getElementById("closeStyleBtn")?.addEventListener("click", () => toggleStyleDrawer(false));
document.getElementById("muteBtn").addEventListener("click", toggleMute);
document.getElementById("crtBtn").addEventListener("click", toggleCrt);
const fullscreenBtnEl = document.getElementById("fullscreenBtn");
if (fullscreenBtnEl) {
  const syncFsBtn = () => {
    const isFs = Boolean(document.fullscreenElement);
    fullscreenBtnEl.textContent = isFs ? "Exit Full" : "Full";
    fullscreenBtnEl.classList.toggle("active", isFs);
  };
  fullscreenBtnEl.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (_err) {
      showToast("Press F11 for full screen.", 1.8);
    }
    syncFsBtn();
    setTimeout(syncViewportSize, 80);
  });
  document.addEventListener("fullscreenchange", () => {
    syncFsBtn();
    syncViewportSize();
  });
}
let restartConfirmTimer = 0;
const restartBtnEl = document.getElementById("restartBtn");
if (restartBtnEl) {
  restartBtnEl.addEventListener("click", () => {
    audio.unlock();
    if (restartConfirmTimer > 0) {
      clearTimeout(restartConfirmTimer);
      restartConfirmTimer = 0;
      restartBtnEl.textContent = "Restart";
      restartBtnEl.classList.remove("warn");
      resetWalk(true);
    } else {
      restartBtnEl.textContent = "Sure?";
      restartBtnEl.classList.add("warn");
      restartConfirmTimer = window.setTimeout(() => {
        restartConfirmTimer = 0;
        restartBtnEl.textContent = "Restart";
        restartBtnEl.classList.remove("warn");
      }, 3500);
    }
  });
}
document.getElementById("goalTracker")?.addEventListener("click", () => {
  triggerGuidingWind();
});
document.getElementById("openingNextBtn")?.addEventListener("click", () => {
  audio.unlock();
  advanceOpeningConversation();
});

function dismissTitleOverlay() {
  if (!runtime.titleOpen) return;
  hasUserGesture = true;
  runtime.titleOpen = false;
  audio.unlock();
  audio.playNoteRing?.(4);
  const ov = document.getElementById("titleOverlay");
  if (ov) {
    ov.classList.add("gone");
    window.setTimeout(() => { ov.hidden = true; }, 165);
  }
  if (!runtime.stats.openingSeen) {
    startOpeningConversation();
  } else {
    const startBiome = biomeAt(runtime.player.x);
    showWhisper(startBiome.whisper, 4.6);
    triggerGuidingWind();
  }
}

document.getElementById("beginWalkBtn")?.addEventListener("click", dismissTitleOverlay);

// Multi-touch safe virtual thumb controls dispatching standard key events (zero logic drift!).
// Also mirrors physical keyboard keys (WASD/Arrows/Space/Q/F/Shift/Esc/E/Enter) onto the deck lights.
const DECK_KEY_MAP = {
  KeyW: "KeyW",
  ArrowUp: "KeyW",
  Space: "KeyW",
  KeyA: "KeyA",
  ArrowLeft: "KeyA",
  KeyS: "KeyS",
  ArrowDown: "KeyS",
  KeyD: "KeyD",
  ArrowRight: "KeyD",
  KeyQ: "KeyQ",
  KeyF: "KeyF",
  ShiftLeft: "ShiftLeft",
  ShiftRight: "ShiftLeft",
  Escape: "ShiftLeft",
  KeyE: "KeyE",
  Enter: "KeyE",
};
const activeTouchCodes = new Map();
const activeKeyboardCodes = new Set();
const deckButtonsByCode = new Map();
document.querySelectorAll("#touchControls .touch-btn[data-code]").forEach((btn) => {
  const code = btn.getAttribute("data-code");
  if (code) deckButtonsByCode.set(code, btn);
});
function syncDeckButtonLights() {
  deckButtonsByCode.forEach((btn, btnCode) => {
    let lit = activeTouchCodes.has(btnCode);
    if (!lit) {
      for (const rawCode of activeKeyboardCodes) {
        if (DECK_KEY_MAP[rawCode] === btnCode) {
          lit = true;
          break;
        }
      }
    }
    btn.classList.toggle("is-down", lit);
  });
}
function setKeyboardDeckCode(code, isDown) {
  if (!DECK_KEY_MAP[code]) return;
  if (isDown) activeKeyboardCodes.add(code);
  else activeKeyboardCodes.delete(code);
  syncDeckButtonLights();
}
function clearAllTouchButtons() {
  activeTouchCodes.clear();
  activeKeyboardCodes.clear();
  syncDeckButtonLights();
}
function releaseTouchPointer(btn, code, pointerId) {
  const ptrSet = activeTouchCodes.get(code);
  if (!ptrSet || !ptrSet.has(pointerId)) return;
  ptrSet.delete(pointerId);
  if (ptrSet.size > 0) return;
  activeTouchCodes.delete(code);
  window.dispatchEvent(new KeyboardEvent("keyup", { code, cancelable: true }));
  syncDeckButtonLights();
}
document.querySelectorAll("#touchControls .touch-btn").forEach((btn) => {
  const code = btn.getAttribute("data-code");
  if (!code) return;
  btn.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    hasUserGesture = true;
    audio.unlock();
    if (runtime.titleOpen) {
      dismissTitleOverlay();
      return;
    }
    let ptrSet = activeTouchCodes.get(code);
    if (!ptrSet) {
      ptrSet = new Set();
      activeTouchCodes.set(code, ptrSet);
    }
    const alreadyDown = ptrSet.size > 0;
    ptrSet.add(ev.pointerId);
    syncDeckButtonLights();
    try { btn.setPointerCapture(ev.pointerId); } catch (_err) { /* ignore capture quirks */ }
    if (!alreadyDown) {
      window.dispatchEvent(new KeyboardEvent("keydown", { code, cancelable: true }));
    }
  });
  const onUp = (ev) => releaseTouchPointer(btn, code, ev.pointerId);
  btn.addEventListener("pointerup", onUp);
  btn.addEventListener("pointercancel", onUp);
  btn.addEventListener("pointerleave", onUp);
});
document.getElementById("openingSkipBtn")?.addEventListener("click", () => {
  audio.unlock();
  finishOpeningConversation();
});
  // Dead cut-content listener slots cleared (Stone Duel & Shy Lantern run directly on fixed 6-button console A/B/L/R).
document.getElementById("umbrellaBtn")?.addEventListener("click", () => {
  audio.unlock();
  if (runtime.indoor || (!runtime.stats.items?.umbrella_charm && !runtime.stats.secretsFound.has("rainy-bench"))) return;
  runtime.player.manualUmbrella = !runtime.player.manualUmbrella;
  syncHeaderCounters();
  showToast(runtime.player.manualUmbrella ? "Red umbrella opened." : "Umbrella folded away.", 1.5);
});
document.getElementById("closeLetterBtn").addEventListener("click", closeLetterModal);
document.getElementById("closePolaroidBtn").addEventListener("click", closePolaroidModal);
document.getElementById("miniCard")?.addEventListener("click", () => {
  const fn = runtime.miniCardAction;
  document.getElementById("miniCard").hidden = true;
  runtime.miniCardTimer = 0;
  if (fn) fn();
});
const watch100Btn = document.getElementById("watch100Btn");
if (watch100Btn) {
  watch100Btn.addEventListener("click", () => {
    audio.unlock();
    if (computeCompletion(runtime.stats).isComplete) {
      triggerSpecialCutscene("grand-100", false);
    }
  });
}
document.getElementById("bookmarkBtn").addEventListener("click", () => {
  if (!runtime.activeLetterId) return;
  if (runtime.stats.bookmarkedIds.has(runtime.activeLetterId)) {
    runtime.stats.bookmarkedIds.delete(runtime.activeLetterId);
    document.getElementById("bookmarkBtn").textContent = "Keep this letter";
  } else {
    runtime.stats.bookmarkedIds.add(runtime.activeLetterId);
    document.getElementById("bookmarkBtn").textContent = "Kept in journal";
    setPoppyMood("blush", 0, 1.5);
  }
  saveProgress();
  syncHeaderCounters();
});

function makeChapterHelpers(kind) {
  return {
    stats: runtime.stats,
    buzz,
    onHitstop: triggerHitstop,
    onZoom: triggerCameraZoom,
    onDuckMusic: (_duck) => {},
    onSignature: (sigOpts = {}) => {
      triggerSignatureMoment(runtime, canvas, {
        ...sigOpts,
        audio,
        triggerCameraZoom,
      });
      saveProgress();
      syncHeaderCounters();
    },
    onWinKite: () => {
      awardFestivalLight(runtime.stats, "kite");
      saveProgress();
    },
    onWinCart: () => {
      awardFestivalLight(runtime.stats, "cart");
      awardItem("festival_cider", 1, "Warm cider.");
      if (!runtime.stats.sidequestsDone.has("sq-cider")) {
        completeSidequest("sq-cider", "Warm Apple Cider");
      }
      saveProgress();
    },
    onBonusStar: () => {
      runtime.player.hearts = maxHeartsFor(runtime.stats);
      runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 35.0);
      saveProgress();
    },
    onPaintLantern: (motif) => {
      if (motif) runtime.stats.memory.lanternPattern = motif;
      awardFestivalLight(runtime.stats, "market_lantern");
      saveProgress();
    },
    onHeal: () => {
      runtime.player.hearts = maxHeartsFor(runtime.stats);
      runtime.player.wetness = 0;
      runtime.player.dirt = 0;
    },
    onBoothSnap: () => {
      triggerSignatureMoment(runtime, canvas, {
        id: "market_booth",
        caption: "Market photo booth",
        focusX: runtime.player.x,
        focusY: 168,
        festivalLightId: "market_lantern",
        audio,
        triggerCameraZoom,
      });
      saveProgress();
    },
    onUnlockLetter10: () => {
      if (Number(runtime.stats.items.dusk_crystals || 0) < 2) {
        awardItem("dusk_crystals", 2 - Number(runtime.stats.items.dusk_crystals || 0), "Note 10 unlocked.");
      }
    },
    onOpenLetter10: () => {
      const l10 = LETTERS.find((lt) => lt.id === "quiet-panic") || LETTERS[9];
      if (l10 && !runtime.stats.foundIds.has(l10.id)) {
        if (Number(runtime.stats.items.dusk_crystals || 0) < 2) {
          runtime.stats.items.dusk_crystals = 2;
        }
        openLetter(l10);
      }
    },
    onWinTower: (wishKey) => {
      if (wishKey) runtime.stats.memory.clocktowerWish = wishKey;
      awardFestivalLight(runtime.stats, "clocktower");
      recordBeatCleared(runtime.stats, "tower", 4);
      const l9 = LETTERS.find((lt) => lt.id === "no-movie-lines") || LETTERS[8];
      if (l9) {
        for (const lan of runtime.lanterns) {
          if (lan.x < 12650 && !lan.lit) {
            lan.lit = true;
            runtime.stats.litLanternIds.add(lan.id);
          }
        }
      }
      saveProgress();
      syncHeaderCounters();
    },
    onAwardRibbon: () => {
      awardFestivalLight(runtime.stats, "ice_rescue");
      if (!runtime.stats.items.wishing_ribbon) {
        awardItem("wishing_ribbon", 1, "Note 11 unlocked.");
      }
      saveProgress();
    },
    kind,
  };
}

function makeRainDanceHelpers() {
  return {
    stats: runtime.stats,
    onHitstop: triggerHitstop,
    onZoom: triggerCameraZoom,
    onSignature: (sigOpts = {}) => {
      triggerSignatureMoment(runtime, canvas, {
        ...sigOpts,
        focusX: RAIN_DANCE_SPOT.x,
        focusY: 174,
        audio,
        triggerCameraZoom,
      });
      saveProgress();
    },
    onWin: () => {
      syncLotusRainCameoAt((runtime.rainDance?.centerX || RAIN_DANCE_SPOT.x) + 14);
      awardFestivalLight(runtime.stats, "rain_dance");
      if (!runtime.stats.items.umbrella_charm) {
        awardItem("umbrella_charm", 1, "Note 07 unlocked.");
      }
      runtime.player.hearts = maxHeartsFor(runtime.stats);
      saveProgress();
    },
  };
}

// Step 8: Fixed 120Hz physics step + living world events.
function physicsStep(rawDt) {
  if (runtime.slowMoTimer > 0) runtime.slowMoTimer = Math.max(0, runtime.slowMoTimer - rawDt);
  if (runtime.rimLightTimer > 0) runtime.rimLightTimer = Math.max(0, runtime.rimLightTimer - rawDt);
  if (runtime.signatureBanner) {
    runtime.signatureBanner.timer -= rawDt;
    if (runtime.signatureBanner.timer <= 0) runtime.signatureBanner = null;
  }
  const dt = runtime.slowMoTimer > 0 ? rawDt * 0.48 : rawDt;
  runtime.time += dt;
  runtime.cloudDrift = (runtime.cloudDrift + dt * 5.0) % VIRTUAL_W;
  // Keep meadow petals drifting softly behind the floating title overlay without advancing gameplay!
  if (runtime.titleOpen) {
    for (const pt of runtime.petals) {
      pt.x -= pt.vx * 0.45 * dt;
      pt.y += pt.vy * 0.55 * dt;
      if (pt.y > VIRTUAL_H + 8) { pt.y = -6; pt.x = Math.random() * VIRTUAL_W; }
      if (pt.x < -8) pt.x = VIRTUAL_W + 6;
    }
    return;
  }
  runtime.shake = Math.max(0, runtime.shake - dt);
  if (runtime.shake <= 0) runtime.shakeAmp = 0;
  runtime.respawnFade = Math.max(0, runtime.respawnFade - dt * 2.2);
  runtime.doorFade = Math.max(0, (runtime.doorFade || 0) - dt / 0.48);
  runtime.skipThrowAnim = Math.max(0, (runtime.skipThrowAnim || 0) - dt);
  // Ease windmill blade RPM with crank state & gust strength, and smoothly lerp lever angle.
  const targetMillRpm = (runtime.stats.memory?.windmillCranked ? 10.5 : 4.2) + (runtime.gust?.strength || 0) * 5.5;
  runtime.windmillRpm = (runtime.windmillRpm ?? 4.2) + (targetMillRpm - (runtime.windmillRpm ?? 4.2)) * Math.min(1, dt * 1.8);
  runtime.windmillPhase = ((runtime.windmillPhase || 0) + dt * runtime.windmillRpm) % 8;
  stepValleyMechanics(runtime.valleyMechanics, runtime, dt, audio, { spawnRing });
  const targetCrank = runtime.stats.memory?.windmillCranked ? 0.65 : -0.55;
  runtime.windmillCrankAngle = (runtime.windmillCrankAngle ?? targetCrank) + (targetCrank - (runtime.windmillCrankAngle ?? targetCrank)) * Math.min(1, dt * 6.5);
  // Spring-damper vertical bounce for umbrella echo note catches.
  runtime.umbrellaDipVel = ((runtime.umbrellaDipVel || 0) - (runtime.umbrellaDip || 0) * 140 * dt) * Math.exp(-dt * 9.5);
  runtime.umbrellaDip = Math.max(-2, Math.min(5, (runtime.umbrellaDip || 0) + runtime.umbrellaDipVel * dt));

  for (let i = runtime.wishCoins.length - 1; i >= 0; i--) {
    const wc = runtime.wishCoins[i];
    wc.t += dt;
    if (wc.t >= 0.72) {
      spawnSplash(wc.tx, wc.ty, 5);
      runtime.wishCoins.splice(i, 1);
    }
  }
  for (let i = runtime.magicHelix.length - 1; i >= 0; i--) {
    const pt = runtime.magicHelix[i];
    if (!pt) { runtime.magicHelix.splice(i, 1); continue; }
    pt.life += dt;
    pt.ang += pt.speed * dt;
    pt.yOff -= pt.rise * dt;
    if (pt.life >= pt.maxLife) runtime.magicHelix.splice(i, 1);
  }
  for (let i = runtime.magicPopups.length - 1; i >= 0; i--) {
    const mp = runtime.magicPopups[i];
    mp.timer -= dt;
    mp.y -= 14 * dt;
    if (mp.timer <= 0) runtime.magicPopups.splice(i, 1);
  }
  // Auto-close Style Mirror drawer whenever Poppy walks away from the mirror!
  if (runtime.styleOpen) {
    const nearAnyMirror = WARDROBE_MIRRORS.some((wm) => Math.abs(runtime.player.x - wm.x) < 58);
    if (!nearAnyMirror) toggleStyleDrawer(false);
  }
  if (runtime.rainMoment) {
    const rm = runtime.rainMoment;
    rm.t += dt;
    // Smoothly step R. from c-rain's spot straight under the shared red umbrella (zero pop!).
    const targetRX = rm.x - 16;
    rm.curX = (rm.curX ?? targetRX) + (targetRX - (rm.curX ?? targetRX)) * Math.min(1, dt * 6.0);
    // Keep Poppy's own umbrella neatly folded so they share ONE umbrella together!
    runtime.player.umbrellaOpen = false;
    runtime.player.umbrellaProg = 0;
    runtime.player.umbrellaPhase = "closed";
    // Unlock Secret II simply by choosing to stay quiet under the umbrella with him!
    if (rm.t >= 5.2 && !runtime.stats.secretsFound.has("rainy-bench")) {
      runtime.stats.secretsFound.add("rainy-bench");
      runtime.player.manualUmbrella = true;
      saveProgress();
      syncHeaderCounters();
      audio.playSecretChime?.();
      showToast("Red umbrella unlocked up top.", 3.2);
    }
    // Hand R. straight back to c-rain staying warmly on the Lotus island instead of vanishing!
    if (Math.abs(runtime.player.x - rm.x) > 56 || rm.t > 24) {
      const cRain = runtime.cameos.find((cm) => cm.id === "c-rain");
      if (cRain) {
        cRain.active = true;
        cRain.done = false;
        cRain.phase = "stay";
        cRain.curX = rm.curX ?? targetRX;
        cRain.curY = rm.y;
        cRain.umbrellaProg = 1;
        cRain.edgeFade = 1;
        cRain.facing = runtime.player.x < cRain.curX ? -1 : 1;
        cRain.whisper = "Right here under the umbrella whenever you want a breather.";
      }
      runtime.rainMoment = null;
    }
  }
  if (runtime.signBubble) {
    runtime.signBubble.timer -= dt;
    if (runtime.signBubble.timer <= 0 || Math.abs(runtime.player.x - runtime.signBubble.x) > 110) {
      runtime.signBubble = null;
    }
  }
  if (runtime.whisperTimer > 0) {
    runtime.whisperTimer -= dt;
    if (!runtime.opening) { const ob = document.getElementById("openingBar"); if (ob && !ob.hidden) ob.hidden = true; }
  if (runtime.whisperTimer <= 0) document.getElementById("whisperBar").classList.remove("on");
  }
  if (runtime.toastTimer > 0) {
    runtime.toastTimer -= dt;
    if (runtime.toastTimer <= 0) document.getElementById("toast").classList.remove("on");
  }
  if (runtime.seasonCardTimer > 0) {
    runtime.seasonCardTimer -= dt;
    if (runtime.seasonCardTimer <= 0) document.getElementById("seasonCard")?.classList.remove("on");
  }
  if (runtime.seasonSweep) {
    runtime.seasonSweep.t += dt;
    if (runtime.seasonSweep.t >= runtime.seasonSweep.maxT) runtime.seasonSweep = null;
  }
  if (runtime.miniCardTimer > 0) {
    runtime.miniCardTimer -= dt;
    if (runtime.miniCardTimer <= 0) {
      const mc = document.getElementById("miniCard");
      if (mc) mc.hidden = true;
      runtime.miniCardAction = null;
    }
  }

  runtime.gramoBannerTimer = Math.max(0, (runtime.gramoBannerTimer || 0) - dt);
  runtime.gramoNoteTimer = Math.max(0, (runtime.gramoNoteTimer || 0) - dt);
  const musicMood = MUSIC_BOX_MOODS[runtime.stats.musicModeIdx]?.id || "auto";
  const activeMusic = musicMood === "auto" ? biomeAt(runtime.player.x).music : musicMood;
  const duckRain = Boolean(runtime.indoor || runtime.titleOpen || runtime.specialCutscene || runtime.opening);
  if (runtime.storyBridge) {
    // Keep cinematic letterbox cutscenes clear of top-left biome/goal/whisper banners.
    document.getElementById("seasonCard")?.classList.remove("on");
    document.getElementById("whisperBar")?.classList.remove("on");
    const gtEl = document.getElementById("goalTracker");
    if (gtEl) gtEl.hidden = true;
  }
  const quietSnowAudio = runtime.player.x >= QUIET_SNOW_WALK_X0 && !runtime.stats.finaleShown;
  const activeBiomeId = runtime.activeChapter
    ? ({ kite: "cliffside", cart: "orchard", market: "glasshouse", fog: "ruins", tower: "ruins", ice: "shrine" }[runtime.activeChapter.kind] || biomeAt(runtime.player.x).id)
    : biomeAt(runtime.player.x).id;
  // Step 1: Compute live gameplay intensity (0..1) so piano tempo, voicing & accompaniment match every moment.
  const playerSpeed = Math.abs(runtime.player.vx || 0);
  const inCourseZone = Boolean(courseAt(runtime.player.x));
  let musicEnergy = 0.24;
  if (runtime.titleOpen || runtime.modalOpen || runtime.specialCutscene || runtime.opening || runtime.letter12Scene || quietSnowAudio) {
    musicEnergy = 0.14;
  } else if (runtime.dogBoss?.active && !runtime.dogBoss?.defeated) {
    musicEnergy = runtime.dogBoss.phase >= 3 ? 0.98 : 0.88;
  } else if (runtime.chase?.active || runtime.coopMoments?.bridge?.active) {
    musicEnergy = 0.92;
  } else if (runtime.activeChapter) {
    const chKind = runtime.activeChapter.kind;
    musicEnergy = chKind === "cart" || chKind === "tower" || chKind === "ice"
      ? 0.86
      : chKind === "kite"
        ? (runtime.activeChapter.state?.beat === 4 ? 0.34 : 0.78)
        : chKind === "market"
          ? 0.56
          : 0.28;
  } else if (runtime.rainDance?.active) {
    musicEnergy = 0.62;
  } else if (runtime.stoneDuel?.active) {
    musicEnergy = 0.44;
  } else if (inCourseZone) {
    musicEnergy = 0.76;
  } else if (runtime.player.dashTimer > 0 || playerSpeed > 115) {
    musicEnergy = 0.68;
  } else if (playerSpeed > 14) {
    musicEnergy = 0.44;
  } else if (runtime.player.idleTime > 2.0 || runtime.player.x >= FOREVER_PIER_X0) {
    musicEnergy = 0.18;
  }
  audio.tickAmbience(dt, activeMusic, runtime.modalOpen, musicMood, duckRain, quietSnowAudio, activeBiomeId, { energy: musicEnergy });

  // Keep particles & expanding rings animated smoothly across cutscenes and hitstop (single tick!).
  for (let i = runtime.dust.length - 1; i >= 0; i--) {
    const d = runtime.dust[i];
    if (!d) { runtime.dust.splice(i, 1); continue; }
    d.life += dt; d.x += d.vx * dt; d.y += d.vy * dt;
    d.vy += (d.kind === "spark" ? 18 : d.kind === "drop" ? 110 : 38) * dt;
    d.vx *= d.kind === "puff" ? Math.pow(0.25, dt) : 1;
    if (d.life >= d.maxLife) runtime.dust.splice(i, 1);
  }
  for (let i = runtime.rings.length - 1; i >= 0; i--) {
    const r = runtime.rings[i];
    if (!r) { runtime.rings.splice(i, 1); continue; }
    r.life += dt;
    if (r.life >= r.maxLife) runtime.rings.splice(i, 1);
  }

  if (runtime.hitstop > 0) {
    runtime.hitstop -= dt;
    return;
  }

  if (runtime.deathSeq) {
    updateDeathSequence(dt);
    return;
  }
  if (runtime.bandaidTimer > 0) runtime.bandaidTimer = Math.max(0, runtime.bandaidTimer - dt);
  if (runtime.wellBlessTimer > 0) {
    runtime.wellBlessTimer = Math.max(0, runtime.wellBlessTimer - dt);
    if (Math.abs(runtime.player.vx) > 20 && Math.random() < 0.25) {
      spawnDust(runtime.player.x, runtime.player.y - 2, 1, PAL.goldGlow, "spark", 0.6);
    }
  }

  // Cozy indoor Tea & Letter Shop movement loop (+ auto-close Style Mirror when stepping away!).
  if (runtime.indoor) {
    if (!runtime.modalOpen && !runtime.drawerOpen) {
      stepIndoorRoom(runtime.indoor, dt, keys);
    }
    if (runtime.indoor.exitDone) {
      const rx = Number.isFinite(runtime.indoor.returnPlayerX) ? runtime.indoor.returnPlayerX : INDOOR_DOOR.x;
      const ry = groundYAt(rx) ?? (Number.isFinite(runtime.indoor.returnPlayerY) ? runtime.indoor.returnPlayerY : INDOOR_DOOR.y);
      const hx = Number.isFinite(runtime.indoor.returnHeroX) ? runtime.indoor.returnHeroX : rx - 28;
      const hy = groundYAt(hx) ?? (Number.isFinite(runtime.indoor.returnHeroY) ? runtime.indoor.returnHeroY : ry);
      runtime.player.x = rx;
      runtime.player.y = ry;
      runtime.player.vx = 0;
      runtime.player.vy = 0;
      runtime.player.onGround = true;
      runtime.player.facing = runtime.indoor.returnPlayerFacing ?? 1;
      runtime.camX = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, rx - VIRTUAL_W * 0.42));
      if (runtime.companionEntity?.active || rx > 620) {
        adoptCompanionAt(runtime.companionEntity, hx, hy, runtime.indoor.returnHeroFacing ?? 1);
      }
      runtime.indoor = null;
      runtime.doorFade = 1.0;
      showToast("Stepped back out to Orchard Village.", 1.6);
      return;
    }
    if (runtime.styleOpen && Math.abs(runtime.indoor.x - 138) > 54) {
      toggleStyleDrawer(false);
    }
    return;
  }

  // Animated Outerworld Step-In & Step-Out Cutscene framing all 6 Festival Chapters (zero jarring teleports!).
  if (runtime.chapterTransition) {
    const ct = runtime.chapterTransition;
    ct.t += dt;
    runtime.player.dashTimer = Math.max(0, (runtime.player.dashTimer || 0) - dt);
    runtime.player.twirlTimer = 0;
    const entry = getChapterSpec(ct.kind);
    if (!entry) {
      runtime.chapterTransition = null;
      return;
    }
    if (ct.phase === "enter") {
      // Smooth spring-damper deceleration preserves parkour run/dash/jump arcs into the doorway (zero snapping!).
      const targetPx = ct.gateX - 16;
      const dx = targetPx - runtime.player.x;
      const desiredVx = Math.abs(dx) > 2 ? Math.max(-108, Math.min(108, dx * 3.1)) : 0;
      const accelRate = Math.abs(runtime.player.vx) > Math.abs(desiredVx) ? 6.4 : 8.5;
      runtime.player.vx += (desiredVx - runtime.player.vx) * Math.min(1, dt * accelRate);
      if (Math.abs(dx) <= 2 && Math.abs(runtime.player.vx) < 6) runtime.player.vx = 0;
      runtime.player.x += runtime.player.vx * dt;
      // Softly cushion beyond the doorway lip without teleporting backward!
      if (runtime.player.x > ct.gateX + 26 && runtime.player.vx > 0) {
        runtime.player.vx *= Math.max(0, 1 - dt * 10);
      }

      // Real gravity landing if Poppy dashed or jumped straight into the trigger zone!
      const floorY = groundYAt(runtime.player.x) ?? ct.gateY;
      if (!runtime.player.onGround || runtime.player.y < floorY - 1.5) {
        runtime.player.vy = Math.min(380, (runtime.player.vy || 0) + 540 * dt);
        runtime.player.y += runtime.player.vy * dt;
        if (runtime.player.y >= floorY && runtime.player.vy >= 0) {
          runtime.player.y = floorY;
          if (runtime.player.vy > 85) {
            runtime.player.scaleX = 1.18;
            runtime.player.scaleY = 0.84;
            spawnDust(runtime.player.x, floorY, 5, PAL.creamPaper);
            audio.playLand?.(surfaceTypeAt(runtime.player.x), 0.6);
          }
          runtime.player.vy = 0;
          runtime.player.onGround = true;
        }
      } else {
        runtime.player.y = floorY;
        runtime.player.vy = 0;
        runtime.player.onGround = true;
      }
      runtime.player.scaleX = expDamp(runtime.player.scaleX ?? 1, 1, 12, dt);
      runtime.player.scaleY = expDamp(runtime.player.scaleY ?? 1, 1, 12, dt);
      runtime.player.facing = dx >= -4 ? 1 : -1;
      if (Math.abs(runtime.player.vx) > 4 && runtime.player.onGround) {
        runtime.player.animTime += dt * Math.min(1.6, Math.max(0.7, Math.abs(runtime.player.vx) / 72));
        if (Math.abs(runtime.player.vx) > 85 && Math.random() < dt * 10) {
          spawnDust(runtime.player.x - Math.sign(runtime.player.vx) * 5, floorY, 1, PAL.creamPaper);
        }
      }

      // Walk R. physically to his mark beside the doorway (zero pop-in!).
      const heroTargetX = ct.gateX + 24;
      const hDx = heroTargetX - (ct.heroX ?? heroTargetX);
      if (Math.abs(hDx) > 3) {
        const hStep = Math.sign(hDx) * Math.min(Math.abs(hDx), 140 * dt);
        ct.heroX = (ct.heroX ?? heroTargetX) + hStep;
        ct.heroY = groundYAt(ct.heroX) ?? ct.gateY;
        ct.heroWalking = true;
        ct.heroFacing = hStep >= 0 ? 1 : -1;
        ct.heroWalkPhase = (ct.heroWalkPhase || 0) + (Math.abs(hStep) / Math.max(0.001, dt) / 14.5) * dt;
      } else {
        ct.heroWalking = false;
        ct.heroFacing = runtime.player.x >= (ct.heroX ?? heroTargetX) ? 1 : -1;
      }

      // Begin the duet/dialogue beat ONLY once Poppy has landed and settled naturally beside R.!
      const arrived = runtime.player.onGround && Math.abs(dx) < 16 && Math.abs(hDx) < 22;
      if (arrived) {
        ct.settleT = (ct.settleT || 0) + dt;
        runtime.player.facing = 1;
      }
      const focusCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, ct.gateX - VIRTUAL_W * 0.46));
      runtime.camX = expDamp(runtime.camX, focusCam, 5.2, dt);
      if ((ct.settleT || 0) >= 1.95 || ct.t >= 4.2) {
        runtime.player.vx = 0;
        runtime.player.vy = 0;
        if (runtime.afterimages?.length) runtime.afterimages.length = 0;
        const currentIous = (runtime.stats.items?.pond_charm || 0) > 0 ? 3 : 2;
        const startBeat = entry.kind === "tower" ? 1 : ct.savedBeat;
        const chState = entry.create(ct.returnX, ct.returnY, startBeat, currentIous);
        if (chState && typeof chState === "object") {
          chState.returnX = ct.returnX;
          chState.returnY = ct.returnY;
          chState.returnFacing = ct.returnFacing ?? 1;
          chState.returnHeroX = ct.returnHeroX;
          chState.returnHeroY = ct.returnHeroY;
          chState.entryHeroX = ct.heroX;
        }
        runtime.storyBridge = null;
        runtime.activeChapter = {
          kind: entry.kind,
          state: chState,
        };
        const staleBubble = document.getElementById("speechBubble");
        if (staleBubble) staleBubble.hidden = true;
        runtime.chapterTransition = null;
      }
      return;
    }
    if (ct.phase === "exit") {
      // Return Poppy & R. smoothly on foot back to their saved spot (or gently west if taking a breather!).
      const rawOutTarget = Number.isFinite(ct.returnX) ? ct.returnX : entry.gate.x;
      const outTargetX = groundYAt(rawOutTarget) !== null ? rawOutTarget : entry.gate.x;
      const dx = outTargetX - runtime.player.x;
      const desiredVx = Math.abs(dx) > 2 ? Math.sign(dx) * Math.min(78, Math.max(36, Math.abs(dx) * 3.0)) : 0;
      runtime.player.vx += (desiredVx - (runtime.player.vx || 0)) * Math.min(1, dt * 8.0);
      if (Math.abs(dx) <= 2) {
        runtime.player.x = outTargetX;
        runtime.player.vx = 0;
      } else {
        runtime.player.x += runtime.player.vx * dt;
      }
      const exitFloorY = groundYAt(runtime.player.x) ?? (Number.isFinite(ct.returnY) ? ct.returnY : entry.gate.y);
      runtime.player.y = expDamp(runtime.player.y, exitFloorY, 14, dt);
      runtime.player.onGround = true;
      runtime.player.scaleX = 1;
      runtime.player.scaleY = 1;
      runtime.player.facing = Math.abs(dx) > 3 ? (dx >= 0 ? 1 : -1) : (ct.returnFacing ?? (ct.won ? 1 : -1));
      if (Math.abs(runtime.player.vx) > 4) {
        runtime.player.animTime += dt;
      }
      if (Number.isFinite(ct.returnHeroX)) {
        const hDx = ct.returnHeroX - ct.heroX;
        if (Math.abs(hDx) > 2) {
          const nextHeroX = ct.heroX + Math.sign(hDx) * Math.min(Math.abs(hDx), 82 * dt);
          if (groundYAt(nextHeroX) !== null) {
            ct.heroX = nextHeroX;
            ct.heroY = groundYAt(nextHeroX) ?? ct.heroY;
            ct.heroWalking = true;
            ct.heroFacing = hDx >= 0 ? 1 : -1;
            ct.heroWalkPhase = (ct.heroWalkPhase || 0) + (82 / 14.5) * dt;
          } else {
            ct.heroWalking = false;
          }
        } else {
          ct.heroWalking = false;
          ct.heroFacing = runtime.player.x >= ct.heroX ? 1 : -1;
        }
      }
      const focusCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, runtime.player.x - VIRTUAL_W * 0.42));
      runtime.camX = expDamp(runtime.camX, focusCam, 5.5, dt);
      if (ct.t >= ct.duration && Math.abs(dx) <= 4) {
        runtime.player.vx = 0;
        const savedHX = Number.isFinite(ct.returnHeroX) ? ct.returnHeroX : (outTargetX + 20);
        const handoffX = groundYAt(savedHX) !== null ? savedHX : (groundYAt(outTargetX - 24) !== null ? outTargetX - 24 : outTargetX);
        const handoffY = groundYAt(handoffX) ?? (Number.isFinite(ct.returnHeroY) ? ct.returnHeroY : runtime.player.y);
        adoptCompanionAt(runtime.companionEntity, handoffX, handoffY, ct.won ? 1 : -1);
        runtime.chapterTransition = null;
      }
      return;
    }
  }

  // Self-contained Lantern Festival Chapters (Kite Ridge, Cider Cart, Night Market, Fog Forest, Clocktower, Frozen Lake)!
  if (runtime.activeChapter) {
    const entry = getChapterSpec(runtime.activeChapter.kind);
    const chState = runtime.activeChapter.state;
    const chaseHudEl = document.getElementById("chaseHud");
    if (chaseHudEl) chaseHudEl.hidden = true;
    runtime.toastTimer = 0;
    runtime.whisperTimer = 0;
    document.getElementById("toast")?.classList.remove("on");
    document.getElementById("whisperBar")?.classList.remove("on");
    if (entry && chState) {
      if (!runtime.modalOpen && !runtime.drawerOpen) {
        entry.step(chState, dt, keys, audio, makeChapterHelpers(entry.kind));
      }
      if (chState.exitDone) {
        const CHAPTER_OUTRO_LINES = {
          kite: "Mine got tangled. You got me on that one.",
          cart: "Okay, not a single barrel broke.",
          market: "Still not saying who tore the first scoop.",
          fog: "Right here. Tower's just ahead.",
          tower: "Not telling you my wish yet.",
          ice: "Okay, I'm freezing. Thanks for pulling me out.",
        };
        // Start exit walk right at the doorway and walk smoothly west if stepping out of an uncleared core chapter (zero blink!).
        const isUnskippableCore = entry.kind === "tower" || entry.kind === "ice";
        const mustBackOff = !chState.won && isUnskippableCore && !isCoreChapterCleared(entry.kind);
        const doorX = entry.gate.x - 10;
        const rawOutTargetX = mustBackOff
          ? (entry.gate.x - 62)
          : (Number.isFinite(chState.returnX) ? chState.returnX : entry.gate.x);
        const outTargetX = groundYAt(rawOutTargetX) !== null ? rawOutTargetX : (entry.gate.x - (mustBackOff ? 44 : 0));
        const outStartX = mustBackOff ? (groundYAt(doorX) !== null ? doorX : outTargetX) : outTargetX;
        const outStartY = groundYAt(outStartX) ?? (Number.isFinite(chState.returnY) ? chState.returnY : entry.gate.y);
        runtime.player.x = outStartX;
        runtime.player.y = outStartY;
        runtime.player.vx = mustBackOff ? -48 : 0;
        runtime.player.vy = 0;
        runtime.player.onGround = true;
        runtime.activeChapter = null;
        const savedExitHeroX = mustBackOff
          ? (outTargetX - 22)
          : (Number.isFinite(chState.returnHeroX) ? chState.returnHeroX : (outTargetX + 20));
        const safeExitHeroX = groundYAt(savedExitHeroX) !== null
          ? savedExitHeroX
          : (groundYAt(outTargetX - 24) !== null ? outTargetX - 24 : outTargetX);
        const startExitHeroX = mustBackOff
          ? (Number.isFinite(chState.entryHeroX) ? chState.entryHeroX : (entry.gate.x + 12))
          : safeExitHeroX;
        const exitTargetHeroX = mustBackOff ? (outTargetX + 20) : safeExitHeroX;
        runtime.chapterTransition = {
          phase: "exit",
          kind: entry.kind,
          won: Boolean(chState.won),
          returnX: outTargetX,
          returnY: groundYAt(outTargetX) ?? outStartY,
          returnFacing: mustBackOff ? -1 : (chState.returnFacing ?? (chState.won ? 1 : -1)),
          returnHeroX: exitTargetHeroX,
          returnHeroY: groundYAt(exitTargetHeroX) ?? (Number.isFinite(chState.returnHeroY) ? chState.returnHeroY : outStartY),
          gateX: entry.gate.x,
          gateY: entry.gate.y,
          heroX: startExitHeroX,
          heroY: groundYAt(startExitHeroX) ?? outStartY,
          heroWalking: false,
          heroWalkPhase: 0,
          settleT: 0,
          line: chState.won
            ? (CHAPTER_OUTRO_LINES[entry.kind] || "Let's keep going east.")
            : "Stepping back for a breath. I'm right here whenever you're ready.",
          t: 0,
          duration: chState.won ? 2.2 : 1.15,
        };
        saveProgress();
        syncHeaderCounters();
      }
    } else {
      runtime.activeChapter = null;
    }
    return;
  }

  // Playable 14 Bridging Story Cutscenes (BR-01 .. BR-14) framing every act handoff & mission!
  if (runtime.storyBridge) {
    const bridgeWalkOffOnly = Boolean(runtime.storyBridge.exitingWalk);
    if (!bridgeWalkOffOnly) {
      // Always relax landing squash & dash/skid poses so Poppy stands crisp during cutscenes!
      runtime.player.scaleX = 1;
      runtime.player.scaleY = 1;
      runtime.player.vx = 0;
      runtime.player.inWater = false;
      runtime.player.crouch = false;
      runtime.player.invulnTimer = 0;
      runtime.player.hurtTimer = 0;
      runtime.player.landTimer = 0;
      runtime.player.pickupTimer = 0;
      runtime.player.deathSpin = 0;
      runtime.player.skidTimer = 0;
      runtime.player.dashTimer = 0;
      runtime.player.twirlTimer = 0;
      // Never freeze Poppy floating mid-air if a story bridge starts during a jump!
      const pSupY = groundYAt(runtime.player.x) ?? (runtime.player.x >= FOREVER_PIER_X0 && runtime.player.x <= FOREVER_PIER_X1 ? 192 : null);
      if (pSupY !== null && runtime.player.y < pSupY - 0.5) {
        runtime.player.vy = Math.min(340, (runtime.player.vy || 0) + 640 * dt);
        runtime.player.y = Math.min(pSupY, runtime.player.y + runtime.player.vy * dt);
        if (runtime.player.y >= pSupY) {
          runtime.player.vy = 0;
          runtime.player.onGround = true;
        }
      } else if (pSupY !== null) {
        runtime.player.y = pSupY;
        runtime.player.vy = 0;
        runtime.player.onGround = true;
      }
      if (runtime.storyBridge.propKind === "firefly_street_ignite") {
        runtime.player.expr = "soft_smile";
      }
      runtime.toastTimer = 0;
      runtime.whisperTimer = 0;
      document.getElementById("toast")?.classList.remove("on");
      document.getElementById("whisperBar")?.classList.remove("on");
      if (runtime.storyBridge.propKind === "firefly_street_ignite") {
        runtime.player.facing = 1;
      }
    }
    stepStoryBridge(runtime.storyBridge, dt, runtime.player, audio, {
      stats: runtime.stats,
      camX: runtime.camX,
      virtualW: VIRTUAL_W,
      onPanCamera: (focusX) => {
        if (bridgeWalkOffOnly) return;
        const targetCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, focusX - VIRTUAL_W * 0.45));
        runtime.camX += (targetCam - runtime.camX) * Math.min(1, dt * 4.5);
      },
    });
    if (runtime.storyBridge.done) {
      if (!Array.isArray(runtime.stats.memory.bridgesSeen)) runtime.stats.memory.bridgesSeen = [];
      const doneBridgeId = runtime.storyBridge.id;
      if (doneBridgeId && !runtime.stats.memory.bridgesSeen.includes(doneBridgeId)) {
        runtime.stats.memory.bridgesSeen.push(doneBridgeId);
      }
      // Continuous zero-vanish handoff straight into our persistent valley-wide companion R.!
      const bx = runtime.storyBridge.heroX;
      const by = runtime.storyBridge.heroY;
      const bf = runtime.storyBridge.heroFacing ?? 1;
      if (Number.isFinite(bx) && doneBridgeId === "BR-05a") {
        syncLotusRainCameoAt(bx);
      } else if (Number.isFinite(bx) && runtime.player.x > 520) {
        adoptCompanionAt(runtime.companionEntity, bx, groundYAt(bx) ?? by ?? runtime.player.y, bf);
      }
      if (doneBridgeId === "BR-04b") {
        // Real joyful payoff after lighting Bamboo Street!
        runtime.player.hearts = maxHeartsFor(runtime.stats);
        runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 40.0);
        spawnBurstPetals(6668 - runtime.camX, 146, 18);
        spawnRing(6668, 178, PAL.goldGlow, 34);
        audio.playTaskUnlock?.();
        showToast("Bamboo Street lit! Hearts restored and warm speed boost on.", 3.2);
      }
      runtime.storyBridge = null;
      saveProgress();
    }
    if (!bridgeWalkOffOnly) {
      return;
    }
  }

  // Outdoor Act V Monsoon Rain Dance Under the Shared Red Umbrella!
  if (runtime.rainDance?.active) {
    runtime.toastTimer = 0;
    runtime.whisperTimer = 0;
    document.getElementById("toast")?.classList.remove("on");
    document.getElementById("whisperBar")?.classList.remove("on");
    stepRainDance(runtime.rainDance, dt, runtime.player, audio, makeRainDanceHelpers());
    const targetCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, RAIN_DANCE_SPOT.x - VIRTUAL_W * 0.46));
    runtime.camX += (targetCam - runtime.camX) * Math.min(1, dt * 4.2);
    const chaseHudEl = document.getElementById("chaseHud");
    if (chaseHudEl) {
      if (runtime.rainDance.active && runtime.rainDance.phase !== "intro" && runtime.rainDance.hudTitle) {
        chaseHudEl.hidden = false;
        document.getElementById("chaseHudTitle").textContent = runtime.rainDance.hudTitle;
        document.getElementById("chaseFill").style.width = `${Math.max(0, Math.min(100, (runtime.rainDance.hudProgress || 0) * 100)).toFixed(1)}%`;
      } else {
        chaseHudEl.hidden = true;
      }
    }
    return;
  }

  // Eased 3.1s Firefly Chase camera pan intro (gives player time to read the Jade Pool route!).
  if (runtime.chaseIntro) {
    const ci = runtime.chaseIntro;
    ci.t += dt;
    ci.letterbox = Math.min(1, ci.t < 2.65 ? ci.letterbox + dt * 2.8 : ci.letterbox - dt * 2.6);
    const panU = Math.min(1, Math.max(0, (ci.t - 0.3) / 1.05));
    const ease = panU * panU * (3 - 2 * panU);
    const targetX = ci.t < 2.05
      ? Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, FIREFLY_CHASE.startX + 180 * ease - VIRTUAL_W * 0.45))
      : Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, runtime.player.x - VIRTUAL_W * 0.4));
    runtime.camX += (targetX - runtime.camX) * (1 - Math.exp(-dt * 5.2));
    if (Math.random() < 0.48) {
      spawnDust(FIREFLY_CHASE.startX + (Math.random() - 0.5) * 32, FIREFLY_CHASE.startY + (Math.random() - 0.5) * 20, 1, PAL.goldGlow);
    }
    if (ci.t >= 3.1) {
      runtime.chaseIntro = null;
      runtime.chase.active = true;
      runtime.chase.stage = 1;
      runtime.chase.returning = false;
      runtime.chase.timer = FIREFLY_CHASE.stage1Duration || FIREFLY_CHASE.duration;
      runtime.chase.x = FIREFLY_CHASE.startX;
      runtime.chase.y = FIREFLY_CHASE.startY;
      runtime.chase.buzzCd = 0;
      addShake(0.26, 2.6);
      buzz([30, 35, 30]);
      showToast("Follow the fireflies east.", 3.2);
    }
    return;
  }

  // Animated 3-Poppy Weaving & Hair Adornment Gift Scene (grounded settle + slow 11.4s 6-beat film!).
  if (runtime.craftScene) {
    const cs = runtime.craftScene;
    const p = runtime.player;
    const side = cs.compX < p.x ? -1 : 1;
    p.vx = 0;
    p.facing = cs.t < 10.0 ? side : 1;
    p.scaleX = 1;
    p.scaleY = 1;
    p.deathSpin = 0;
    p.skidTimer = 0;
    p.dashTimer = 0;
    p.twirlTimer = 0;
    if (runtime.microAnim) runtime.microAnim.itemHoldTimer = 0;
    p.animTime += dt;
    p.exprTimer = Math.max(0, p.exprTimer - dt);

    // Step 0: Never freeze Poppy mid-air! Apply gravity until she lands cleanly on grass or a solid ledge lip.
    if (!cs.settled) {
      p.vy += 880 * dt;
      p.y += p.vy * dt;
      const gAtX = groundYAt(p.x);
      let platY = null;
      for (const pl of STATIC_PLATFORMS) {
        if (p.x >= pl.x + 1 && p.x <= pl.x + pl.w - 1 && pl.y >= p.y - 12 && pl.y <= p.y + 20) {
          platY = platY === null ? pl.y : Math.min(platY, pl.y);
        }
      }
      const floorY = platY !== null && (gAtX === null || platY < gAtX) ? platY : gAtX;
      if (floorY !== null && p.y >= floorY) {
        p.y = floorY;
        p.vy = 0;
        p.onGround = true;
        cs.settled = true;
        cs.groundY = floorY;
        cs.compY = floorY;
        spawnDust(p.x, floorY, 6, PAL.creamPaper);
      } else if (p.y > 224) {
        p.y = 208;
        p.vy = 0;
        p.onGround = true;
        cs.settled = true;
        cs.groundY = 208;
        cs.compY = 208;
      }
      return;
    }

    cs.t += dt;
    cs.letterbox = Math.min(1, cs.t < 10.6 ? cs.letterbox + dt * 2.2 : cs.letterbox - dt * 2.6);
    const prevCompX = cs.compX;
    const meetX = p.x + side * 34;
    const dxMeet = meetX - cs.compX;
    const stepMeet = Math.sign(dxMeet) * Math.min(Math.abs(dxMeet), 108 * dt);
    if (Math.abs(dxMeet) > 0.5 && groundYAt(cs.compX + stepMeet) !== null) {
      cs.compX += stepMeet;
    }
    const compSpeed = dt > 0 ? Math.abs(cs.compX - prevCompX) / dt : 0;
    cs.compSpeed = compSpeed;
    if (compSpeed > 4) cs.compWalkPhase = (cs.compWalkPhase || 0) + (compSpeed / 14) * dt;
    // Keep R. strictly at Poppy's exact standing elevation (never drops to lower grass beneath a ledge!).
    cs.compY = cs.groundY ?? p.y;

    const popCount = cs.t >= 3.3 ? 3 : cs.t >= 2.6 ? 2 : cs.t >= 1.9 ? 1 : 0;
    if (popCount > (cs.poppyPop || 0)) {
      cs.poppyPop = popCount;
      audio.playNoteRing?.(popCount * 2);
      spawnDust((p.x + cs.compX) * 0.5, p.y - 26, 6, PAL.goldGlow, "spark", 1.5);
    }
    if (cs.t >= 7.1 && !cs.fused) {
      cs.fused = true;
      audio.playStyleSwap?.();
      addShake(0.28, 2.2);
      spawnRing((p.x + cs.compX) * 0.5, p.y - 28, PAL.goldGlow, 38);
      spawnRing((p.x + cs.compX) * 0.5, p.y - 28, PAL.sakuraLit, 24);
      spawnBurstPetals(((p.x + cs.compX) * 0.5) - runtime.camX, p.y - 28, 24);
    }
    if (cs.t >= 9.2 && !cs.placed) {
      cs.placed = true;
      if (!runtime.stats.style) runtime.stats.style = { ...DEFAULT_STYLE };
      runtime.stats.style.accessory = "poppy";
      saveProgress();
      setPoppyMood("blush", 0, 3.6);
      audio.playTaskUnlock?.();
      triggerMagicCleanse(p.x, p.y, "POPPY HAIRPIN!", false);
    }
    if (cs.t >= 9.9 && !cs.letterSent) {
      cs.letterSent = true;
      audio.playLetterOpen();
      spawnBurstPetals(p.x + 12 - runtime.camX, p.y - 22, 14);
    }
    if (cs.t >= 11.4 || cs.t >= 19.0) {
      if (!runtime.stats.style) runtime.stats.style = { ...DEFAULT_STYLE };
      runtime.stats.style.accessory = "poppy";
      saveProgress();
      // Hand R. straight back into the persistent valley companion entity instead of vanishing!
      adoptCompanionAt(runtime.companionEntity, cs.compX, cs.compY ?? p.y, p.x >= cs.compX ? 1 : -1);
      runtime.craftScene = null;
      if (!runtime.modalOpen && !runtime.stats.foundIds.has(LETTERS[1].id)) {
        collectLetterQuietly(LETTERS[1]);
      }
    }
    return;
  }

  // Interactive in-world Opening Conversation (Companion walks in, hands Note 01, pulls player east!).
  if (runtime.opening) {
    const op = runtime.opening;
    op.letterbox = op.phase === "exit"
      ? Math.max(0, op.letterbox - dt / 0.65)
      : Math.min(1, op.letterbox + dt / 0.65);
    runtime.player.exprTimer = Math.max(0, runtime.player.exprTimer - dt);
    runtime.player.pickupTimer = Math.max(0, runtime.player.pickupTimer - dt);
    runtime.player.animTime += dt;
    const prevOpX = op.compX;
    runtime.player.scaleX = 1;
    runtime.player.scaleY = 1;
    if (op.phase === "enter") {
      op.compX = Math.max(198, op.compX - 66 * dt);
      if (op.compX <= 198.5) {
        op.compX = 198;
        op.phase = "talk";
        const bar = document.getElementById("openingBar");
        if (bar) bar.hidden = false;
        audio.playPet();
      }
    } else if (op.phase === "talk" && op.step >= 2) {
      // Smooth physical handoff: R. steps closer while sliding Note 01 into Poppy's hands over 1.25s.
      op.compX += (188 - op.compX) * Math.min(1, dt * 3.8);
      if (op.handoffProg < 1) {
        op.handoffProg = Math.min(1, op.handoffProg + dt * 0.80);
        if (Math.random() < 0.35) {
          const sx = op.compX - 16 + (runtime.player.x + 11 - (op.compX - 16)) * op.handoffProg;
          spawnDust(sx, 184 - Math.sin(op.handoffProg * Math.PI) * 14, 1, PAL.goldGlow, "spark", 1);
        }
        if (op.handoffProg >= 0.55 && !op.handoffSpark) {
          op.handoffSpark = true;
          setPoppyMood("sparkle", 0, 2.2);
        }
        if (op.handoffProg >= 1 && !op.handoffDone) {
          op.handoffDone = true;
          runtime.player.pickupTimer = 0.72;
          audio.playLetterOpen();
          spawnRing(runtime.player.x + 11, 185, PAL.goldGlow, 24);
          spawnBurstPetals(runtime.player.x + 11 - runtime.camX, 185, 14);
          buzz([14, 18]);
        }
      }
    } else if (op.phase === "exit") {
      finishOpeningConversation();
      return;
    }
    const opSpeed = dt > 0 ? Math.abs(op.compX - prevOpX) / dt : 0;
    op.compSpeed = opSpeed;
    if (opSpeed > 4) op.walkPhase = (op.walkPhase || 0) + (opSpeed / 14) * dt;
    for (const pt of runtime.petals) {
      pt.phase += dt * 1.6;
      pt.x += (pt.vx * 0.65 + Math.sin(pt.phase) * 7) * dt;
      pt.y += pt.vy * 0.5 * dt;
      if (pt.y > VIRTUAL_H) pt.y = -4;
      if (pt.x > VIRTUAL_W + 8) pt.x = -6;
    }
    return;
  }

  // Special Secret / 100% Grand Dawn Cutscene (runs separately from Prom-posal!).
  if (runtime.specialCutscene) {
    stepSpecialCutscene(runtime.specialCutscene, dt, runtime, VIRTUAL_W);
    if (runtime.specialCutscene.done) {
      const finishedKind = runtime.specialCutscene.kind;
      runtime.specialCutscene = null;
      const capEl = document.getElementById("sceneCaption");
      if (capEl) capEl.hidden = true;
      // Grant fun cosmetic & expressive rewards on finishing secret cutscenes (no boring extra heart!).
      if (finishedKind === "firefly-parade") {
        runtime.stats.style.accessory = "lantern";
        saveProgress();
        showToast("Unlocked the firefly hairpin and cat lantern.", 3.8);
      } else if (finishedKind === "rainy-bench") {
        runtime.player.manualUmbrella = true;
        showToast("Red umbrella is up on the top bar anytime.", 3.8);
      } else if (finishedKind === "starlight-echo") {
        showToast("Star trail unlocked when you dash.", 3.8);
      } else if (finishedKind === "grand-100") {
        showWhisper("Dawn Ending saved in your Journal.", 5.0);
      } else {
        showWhisper("Saved in your Journal to replay anytime.", 4.2);
      }
      saveProgress();
      syncHeaderCounters();
    }
    return;
  }

  // Playable Act VI cutscene choreography (settles Poppy on shrine ground, companion walks out w/ bouquet -> blush!).
  if (runtime.cutscene) {
    const cs = runtime.cutscene;
    const p = runtime.player;
    cs.t += dt;
    cs.letterbox = Math.min(1, cs.t / 0.8);
    p.exprTimer = Math.max(0, p.exprTimer - dt);
    p.emoteTimer = Math.max(0, p.emoteTimer - dt);
    p.umbrellaOpen = false;
    // Settle Poppy cleanly onto solid ground if cutscene fired mid-jump.
    const shrineY = groundYAt(p.x) ?? 192;
    if (p.y < shrineY) {
      p.vy += 680 * dt;
      p.y = Math.min(shrineY, p.y + p.vy * dt);
      p.onGround = p.y >= shrineY;
      if (p.onGround) { p.vy = 0; p.landTimer = 0.14; spawnDust(p.x, shrineY, 4); }
    } else {
      p.y = shrineY; p.vy = 0; p.onGround = true;
    }
    const TREE_CENTER_X = 16188 + Math.round((imgs.wishingTree?.width || 160) * 0.5);
    const targetPoppyX = TREE_CENTER_X - 16;
    const targetHeroX = TREE_CENTER_X + 16;
    let poppyArrived = Math.abs(p.x - targetPoppyX) <= 1.5;
    if (!poppyArrived) {
      const dirP = p.x < targetPoppyX ? 1 : -1;
      p.facing = dirP;
      p.vx = dirP * 64;
      p.x = dirP > 0 ? Math.min(targetPoppyX, p.x + 64 * dt) : Math.max(targetPoppyX, p.x - 64 * dt);
      p.animTime += dt;
      poppyArrived = Math.abs(p.x - targetPoppyX) <= 1.5;
      if (poppyArrived) { p.x = targetPoppyX; p.vx = 0; p.facing = 1; }
    } else {
      p.vx = 0;
      p.facing = 1;
    }
    let heroArrived = Math.abs(cs.companionX - targetHeroX) <= 1.5;
    if (!heroArrived) {
      if (cs.companionX < targetHeroX) {
        cs.companionFacing = 1;
        cs.companionX = Math.min(targetHeroX, cs.companionX + 68 * dt);
      } else {
        cs.companionFacing = -1;
        cs.companionX = Math.max(targetHeroX, cs.companionX - 54 * dt);
      }
      heroArrived = Math.abs(cs.companionX - targetHeroX) <= 1.5;
      if (heroArrived) { cs.companionX = targetHeroX; cs.companionFacing = -1; }
    } else {
      cs.companionFacing = -1;
    }
    if (!cs.arrived && poppyArrived && heroArrived) {
      cs.arrived = true;
    }
    if (cs.arrived) {
      cs.kneelT += dt;
      if (cs.kneelT >= 4.9 && !cs.zoomTriggered) {
        cs.zoomTriggered = true;
        triggerCameraZoom(0.085, 5.4, TREE_CENTER_X, p.y - 24);
        spawnBurstPetals(TREE_CENTER_X - runtime.camX, p.y - 34, 18);
      }
      if (cs.kneelT >= 6.4 && !cs.petalSwellDone) {
        cs.petalSwellDone = true;
        audio.playNoteRing?.(4);
        spawnBurstPetals(TREE_CENTER_X - runtime.camX, p.y - 36, 16);
      }
    }
    if (cs.arrived && cs.kneelT > 0.5 && (!p.expr || p.expr === "surprised")) {
      setPoppyMood("blush", 0, 10.0);
    }
    const targetCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, TREE_CENTER_X - VIRTUAL_W * 0.50));
    runtime.camX += (targetCam - runtime.camX) * (1 - Math.exp(-dt * 3.0));
    if (cs.arrived && cs.kneelT >= 10.4 && !cs.shownModal) {
      cs.shownModal = true;
      openFinale();
    }
    for (const sl of runtime.skyLanterns) {
      sl.y -= sl.vy * dt * 0.7;
      sl.x += Math.sin(runtime.time * 1.1 + sl.phase) * 6 * dt;
    }
    for (const pt of runtime.petals) {
      pt.phase += dt * 1.4;
      pt.x += (pt.vx * 0.45 + Math.sin(pt.phase) * 6) * dt;
      pt.y += pt.vy * 0.45 * dt;
      if (pt.y > VIRTUAL_H) pt.y = -4;
    }
    if (cs.t > 0.4 && Math.random() < dt * 3.2) {
      const mx = (cs.companionX + p.x) * 0.5 + (Math.random() - 0.5) * 34;
      runtime.petals.push({
        x: mx - runtime.camX,
        y: Math.max(40, p.y - 46 - Math.random() * 18),
        vx: 8 + Math.random() * 8,
        vy: 14 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? PAL.sakuraLit : PAL.creamPaper,
        transient: true,
      });
      if (runtime.petals.length > 96) runtime.petals.shift();
    }
    return;
  }

  // Rain intensity & 6-frame smooth opening/closing red lacquer umbrella animation across Act V Lotus Pond!
  const inRain = runtime.player.x >= RAIN_ZONE.x0 && runtime.player.x <= RAIN_ZONE.x1;
  runtime.rainAlpha += ((inRain ? 1 : 0) - runtime.rainAlpha) * Math.min(1, dt * 1.8);
  if (!inRain && runtime.player.x > 8980 && runtime.rainAlpha < 0.06 && runtime.player.manualUmbrella) {
    // Auto-fold manually summoned umbrella once entering dry Night Market / Ruins / Snow biomes!
    runtime.player.manualUmbrella = false;
  }
  const cRainCheck = runtime.cameos.find((cm) => cm.id === "c-rain");
  // R. keeps holding the red umbrella OVER Poppy the entire time on Lotus Island until she walks/jumps ahead past him!
  if (cRainCheck?.active && !cRainCheck.handedToPoppy && runtime.player.x > cRainCheck.curX + 42) {
    cRainCheck.handedToPoppy = true;
    cRainCheck.umbrellaProg = Math.min(cRainCheck.umbrellaProg, 0.25);
    cRainCheck.whisper = "Here, keep the spare one for the walk ahead.";
    if (!runtime.stats.items?.umbrella_charm) {
      awardItem("umbrella_charm", 1, "Umbrella handed over.");
    } else {
      showToast("Umbrella handed over.", 2.2);
    }
    audio.playUmbrellaOpen?.();
  }
  const cRainStillSheltering = Boolean(cRainCheck?.active && !cRainCheck.handedToPoppy);
  const cRainHandedOff = Boolean(
    (!cRainStillSheltering && runtime.stats.items?.umbrella_charm && (cRainCheck?.handedToPoppy || cRainCheck?.done || runtime.player.x >= 8160))
    || runtime.player.manualUmbrella
  );
  const underHeroUmbrella = Boolean(
    cRainStillSheltering
    && cRainCheck.umbrellaProg > 0.2
    && Math.abs(runtime.player.x - cRainCheck.curX) < 62
  );
  if (underHeroUmbrella) {
    runtime.player.wetness = Math.max(0, runtime.player.wetness - dt * 1.8);
  }
  // Keep Poppy's own umbrella strictly folded while R. shelters her; open it once she steps ahead past him!
  const inBridgeUmbrella = runtime.storyBridge?.propKind === "red_umbrella_open";
  const wantUmbrella = cRainHandedOff && (runtime.rainAlpha > 0.28 || runtime.player.manualUmbrella) && !runtime.player.inWater && !runtime.player.crouch && !runtime.cutscene && !underHeroUmbrella && !runtime.rainMoment && !inBridgeUmbrella && !runtime.stoneDuel?.active;
  const rp = runtime.player;
  if (wantUmbrella && !rp.umbrellaOpen) {
    rp.umbrellaOpen = true;
    rp.umbrellaPhase = "opening";
    rp.umbrellaPopBurstDone = false;
    rp.scaleX = 0.94;
    rp.scaleY = 1.07;
    audio.playUmbrellaOpen();
    buzz(8);
  } else if (!wantUmbrella && rp.umbrellaOpen) {
    rp.umbrellaOpen = false;
    rp.umbrellaPhase = "closing";
    audio.playUmbrellaClose();
  }
  if (rp.umbrellaOpen) {
    rp.umbrellaProg = Math.min(1, rp.umbrellaProg + dt / 0.42);
    if (rp.umbrellaProg >= 0.72 && rp.umbrellaProg < 0.90 && !rp.umbrellaPopBurstDone) {
      rp.umbrellaPopBurstDone = true;
      rp.scaleX = 1.16;
      rp.scaleY = 0.88;
      spawnRing(rp.x + rp.facing * 4, rp.y - 46, PAL.waterFoam, 22);
      spawnSwoosh(rp.x + rp.facing * 4, rp.y - 46, "jump", rp.facing, PAL.cloudLit);
      // Mist droplet flick spraying off the canopy rim during the overshoot bounce!
      for (let ui = 0; ui < 9; ui++) {
        const ang = Math.PI * (1.05 + (ui / 8) * 0.9);
        runtime.dust.push({
          x: rp.x + Math.cos(ang) * 18,
          y: rp.y - 44 + Math.sin(ang) * 6,
          vx: Math.cos(ang) * 38,
          vy: -28 - Math.random() * 18,
          life: 0,
          maxLife: 0.36,
          color: ui % 2 === 0 ? PAL.waterFoam : PAL.cloudLit,
          size: ui % 3 === 0 ? 3 : 2,
          kind: "drop",
        });
      }
    }
    if (rp.umbrellaProg >= 1) rp.umbrellaPhase = "open";
    // Tiny live raindrop plinks bouncing off the curved lacquer dome!
    if (rp.umbrellaProg > 0.8 && runtime.rainAlpha > 0.35 && Math.random() < 0.16) {
      runtime.dust.push({
        x: rp.x + (Math.random() - 0.5) * 32,
        y: rp.y - 54,
        vx: (Math.random() - 0.5) * 26,
        vy: -18 - Math.random() * 12,
        life: 0,
        maxLife: 0.22,
        color: PAL.waterFoam,
      });
    }
  } else {
    rp.umbrellaProg = Math.max(0, rp.umbrellaProg - dt / 0.30);
    if (rp.umbrellaProg <= 0) rp.umbrellaPhase = "closed";
  }
  audio.setRainLevel(runtime.rainAlpha);
  if (runtime.rainAlpha > 0.1) {
    for (const rd of runtime.rainDrops) {
      rd.x -= 48 * dt;
      rd.y += rd.speed * dt;
      if (rd.y > VIRTUAL_H || rd.x < -10) {
        rd.y = -6 - Math.random() * 20;
        rd.x = Math.random() * (VIRTUAL_W + 40);
      }
    }
  }

  // Cliffside Gust-Tunnel cycle (calm 3.0s -> warn 1.0s -> blast 2.2s!).
  const g = runtime.gust;
  g.cycle = (g.cycle + dt) % 6.2;
  const nearGust = runtime.player.x > GUST_ZONE.x0 - 160 && runtime.player.x < GUST_ZONE.x1 + 140;
  if (g.cycle < 3.0) {
    g.state = "calm"; g.strength = 0; g.warned = false;
  } else if (g.cycle < 4.0) {
    g.state = "warn"; g.strength = 0.25;
    if (!g.warned && nearGust) {
      g.warned = true;
      audio.playGustWarn();
      buzz(10);
    }
  } else {
    if (g.state !== "blast" && nearGust) {
      audio.playGustBlast();
      addShake(0.28, 1.4);
      buzz(15);
    }
    g.state = "blast"; g.strength = 1.0;
  }

  // Moving timber rafts.
  for (const mp of runtime.moving) {
    mp.prevX = mp.x;
    mp.prevY = mp.y;
    const t = (Math.sin(runtime.time * mp.speed + mp.phase) + 1) * 0.5;
    mp.x = mp.x0 + (mp.x1 - mp.x0) * t;
    mp.y = mp.y0 + (mp.y1 - mp.y0) * t;
  }

  // Crumbling plank bridges (honors per-course shakeDur & respawnDur for guaranteed regeneration!).
  for (const br of runtime.bridges) {
    if (br.state === "shaking") {
      br.timer -= dt;
      if (Math.random() < 0.08) spawnDust(br.x + Math.random() * br.w, br.y + 8, 1, PAL.creamPaper);
      if (br.timer <= 0) {
        br.state = "gone"; br.timer = br.respawnDur || 2.6;
        audio.playCrumble(); addShake(0.16, 2.0); buzz(22);
        spawnDust(br.x + br.w * 0.5, br.y + 6, 8, PAL.goldAmber);
      }
    } else if (br.state === "gone") {
      br.timer -= dt;
      if (br.timer <= 0) {
        br.state = "idle";
        if (br.courseId) spawnRing(br.x + br.w * 0.5, br.y, PAL.goldGlow, 18);
      }
    }
  }

  const p = runtime.player;
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.hurtTimer = Math.max(0, p.hurtTimer - dt);
  p.twirlTimer = Math.max(0, p.twirlTimer - dt);
  p.pickupTimer = Math.max(0, p.pickupTimer - dt);
  p.landTimer = Math.max(0, p.landTimer - dt);
  p.exprTimer = Math.max(0, p.exprTimer - dt);
  p.emoteTimer = Math.max(0, p.emoteTimer - dt);
  p.wetTimer = Math.max(0, p.wetTimer - dt);
  p.skidTimer = Math.max(0, p.skidTimer - dt);
  p.shakeOffTimer = Math.max(0, p.shakeOffTimer - dt);
  p.dropThroughTimer = Math.max(0, p.dropThroughTimer - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.slideTimer = Math.max(0, p.slideTimer - dt);
  runtime.windCd = Math.max(0, runtime.windCd - dt);
  runtime.ringComboTimer = Math.max(0, runtime.ringComboTimer - dt);
  if (runtime.ringComboTimer <= 0) runtime.ringCombo = 0;
  // Golden Messenger Crane fluttering smoothly east along the opening sightline!
  if (runtime.crane.idx < MESSENGER_CRANE_WAYPOINTS.length) {
    runtime.crane.wing += dt * 9.5;
    const wp = MESSENGER_CRANE_WAYPOINTS[runtime.crane.idx];
    const cdx = wp.x - runtime.crane.x;
    const cdy = wp.y - runtime.crane.y;
    const cdist = Math.hypot(cdx, cdy);
    if (runtime.player.x > runtime.crane.x - 165) {
      if (cdist < 8) runtime.crane.idx += 1;
      else {
        runtime.crane.x += (cdx / cdist) * 76 * dt;
        runtime.crane.y += (cdy / cdist) * 76 * dt;
      }
    }
  }
  // Musical Firefly-Note Ring trails (play ascending piano notes + refresh air dash!).
  for (const nr of NOTE_RINGS) {
    if (runtime.stats.collectedRings.has(nr.id)) continue;
    if (Math.hypot(p.x - nr.x, p.y - 16 - nr.y) < 18) {
      runtime.stats.collectedRings.add(nr.id);
      p.airDashReady = true;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      runtime.ringCombo = Math.min(7, runtime.ringCombo + 1);
      runtime.ringComboTimer = 2.6;
      audio.playNoteRing(runtime.ringCombo - 1);
      buzz(8);
      spawnRing(nr.x, nr.y, PAL.goldGlow, 16);
      spawnDust(nr.x, nr.y, 4, PAL.goldGlow, "spark", 2);
      saveProgress();
    }
  }
  // Always-respawning Obstacle Course Dash-Refresh Rings (never permanently consumed!).
  if (!runtime.courseRingCooldowns) runtime.courseRingCooldowns = {};
  for (const cr of COURSE_DASH_RINGS) {
    const cd = Math.max(0, (runtime.courseRingCooldowns[cr.id] || 0) - dt);
    runtime.courseRingCooldowns[cr.id] = cd;
    if (cd <= 0 && Math.hypot(p.x - cr.x, p.y - 16 - cr.y) < 20) {
      runtime.courseRingCooldowns[cr.id] = 2.0;
      p.airDashReady = true;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.vy = Math.min(p.vy, -110);
      audio.playNoteRing(4);
      buzz(10);
      spawnRing(cr.x, cr.y, PAL.goldGlow, 22);
      spawnDust(cr.x, cr.y, 6, PAL.goldGlow, "spark", 2);
    }
  }
  // 3 Timed Chime Gates: opt-in rhythmic 5-ring courses with moving rings, +0.65s bonus & 3-tier medals!
  if (runtime.activeGate) {
    const ag = runtime.activeGate;
    ag.timer -= dt;
    for (let ti = 0; ti < ag.gate.targets.length; ti++) {
      if (ag.hit[ti]) continue;
      const tg = ag.gate.targets[ti];
      const bob = Math.sin(runtime.time * (tg.bobSpeed || 2.8) + ti * 1.4) * (tg.bobAmp || 5);
      const sway = tg.kind === "moving" ? Math.cos(runtime.time * 2.4 + ti) * 14 : 0;
      const tx = tg.x + sway;
      const ty = tg.y + bob;
      if (Math.hypot(p.x - tx, p.y - 16 - ty) < 20) {
        ag.hit[ti] = true;
        ag.timer = Math.min(ag.gate.duration + 1.5, ag.timer + 0.65);
        p.airDashReady = true;
        p.vx += (p.facing >= 0 ? 1 : -1) * 38;
        const hitCount = ag.hit.filter(Boolean).length;
        audio.playNoteRing(ti * 2 + 2);
        spawnRing(tx, ty, tg.kind === "moving" ? PAL.sakuraLit : PAL.goldGlow, 24);
        spawnDust(tx, ty, 10, PAL.goldGlow, "spark", 2);
        runtime.magicPopups.push({ x: tx, y: ty - 14, text: `${hitCount}/${ag.gate.targets.length} +0.65S`, timer: 0.75, maxLife: 0.75, color: PAL.goldGlow });
      }
    }
    if (ag.hit.every(Boolean)) {
      const left = ag.timer;
      const cheer = left >= 3.0 ? "NICE" : left >= 1.4 ? "CLEAN" : "FAST";
      runtime.stats.gatesCleared.add(ag.gate.id);
      runtime.activeGate = null;
      audio.playFirework();
      buzz([18, 22, 34]);
      spawnBurstPetals(p.x - runtime.camX, p.y - 36, 18);
      triggerMagicCleanse(p.x, p.y, cheer, false);
      showToast(`${ag.gate.label} done.`, 3.0);
      saveProgress();
    } else if (ag.timer <= 0) {
      runtime.activeGate = null;
      showToast("Missed it. Ring the bell arch to go again.", 2.2);
    }
  }
  // 3 Wind-Carried Kite Ribbons drifting overhead!
  for (const kr of KITE_RIBBONS) {
    if (runtime.stats.caughtKites.has(kr.id)) continue;
    const kx = kr.baseX + Math.sin(runtime.time * 1.1 + kr.baseX * 0.01) * kr.spanX;
    const ky = kr.baseY + Math.cos(runtime.time * 1.8 + kr.baseX * 0.02) * kr.spanY;
    if (Math.hypot(p.x - kx, p.y - 18 - ky) < 24) {
      runtime.stats.caughtKites.add(kr.id);
      p.airDashReady = true;
      audio.playFirework();
      spawnBurstPetals(kx - runtime.camX, ky, 12);
      showToast(`Caught ${kr.label}!`, 2.6);
      saveProgress();
    }
  }
  // Update crystal-clear top-center Firefly Chase / Chime Gate / Storm Lantern Warmth bar!
  const chaseHud = document.getElementById("chaseHud");
  if (chaseHud) {
    if (runtime.boss?.active && runtime.boss.phase <= 3) {
      chaseHud.hidden = false;
      document.getElementById("whisperBar")?.classList.remove("on");
      const curStep = Math.min(3, runtime.boss.step || 0);
      document.getElementById("chaseHudTitle").textContent = `SHY SKY-LANTERN (${curStep}/3)`;
      document.getElementById("chaseFill").style.width = `${Math.min(100, (curStep / 3) * 100).toFixed(1)}%`;
    } else if (runtime.chase.active) {
      chaseHud.hidden = false;
      document.getElementById("whisperBar")?.classList.remove("on");
      const dur = runtime.chase.stage >= 2 ? (FIREFLY_CHASE.stage2Duration || FIREFLY_CHASE.duration) : (FIREFLY_CHASE.stage1Duration || FIREFLY_CHASE.duration);
      document.getElementById("chaseHudTitle").textContent = runtime.chase.stage >= 2
        ? "SWARM CHASE 2/2 -> ACROSS POOL"
        : "SWARM CHASE 1/2 -> TAG IT";
      document.getElementById("chaseFill").style.width = `${Math.max(0, (runtime.chase.timer / dur) * 100).toFixed(1)}%`;
    } else if (runtime.dogBoss && runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush" && !runtime.deathSeq) {
      chaseHud.hidden = false;
      document.getElementById("whisperBar")?.classList.remove("on");
      const db = runtime.dogBoss;
      const pips = `${"●".repeat(db.ammo)}${"○".repeat(Math.max(0, DOG_ARENA.maxAmmo - db.ammo))}`;
      const megaTag = db.megaReady ? " | ★ MEGA" : "";
      const phaseTag = db.ricochetWindow > 0 ? " | BANK OFF BROOM (R/F)!" : db.phase === 2 && (db.braziers || []).some((b) => !b.lit) ? " | RELIGHT BRAZIERS" : db.phase === 1 ? " | BROOM PIN (L/Q)" : "";
      const alertTag = db.heroWindedTimer > 0 ? " | SAVE R.!" : "";
      document.getElementById("chaseHudTitle").textContent = `BARKUS P${db.phase || 1} ${db.bravery}/${DOG_ARENA.maxBravery} | SNOW ${pips}${megaTag}${phaseTag}${alertTag}`;
      document.getElementById("chaseFill").style.width = `${Math.max(0, (db.bravery / DOG_ARENA.maxBravery) * 100)}%`;
    } else if (runtime.coopMoments?.tea?.active && !runtime.deathSeq) {
      chaseHud.hidden = false;
      document.getElementById("whisperBar")?.classList.remove("on");
      const tea = runtime.coopMoments.tea;
      const pct = Math.max(0, Math.min(100, ((runtime.player.x - TEA_RUN.x0) / (TEA_RUN.x1 - TEA_RUN.x0)) * 100));
      const gustTag = tea.gustDir > 0 ? " | GUST > [A]" : tea.gustDir < 0 ? " | < GUST [D]" : "";
      const stgTag = `S${tea.stage || 1}/2`;
      document.getElementById("chaseHudTitle").textContent = tea.popCup?.kind === "pass"
        ? `${stgTag} WHOA! CATCH R.'S CUP [E]! | ${tea.cupsLeft}/3 CUPS`
        : `TEA RELAY ${stgTag} ${tea.cupsLeft}/3${gustTag} | [A/D] BAL | [SPC] JUMP | [E] CATCH`;
      document.getElementById("chaseFill").style.width = `${pct.toFixed(1)}%`;
    } else if (runtime.stoneDuel?.active) {
      chaseHud.hidden = false;
      document.getElementById("whisperBar")?.classList.remove("on");
      document.getElementById("toast")?.classList.remove("on");
      const sd = runtime.stoneDuel;
      const isTouchHud = Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
      const duelCtrlHint = isTouchHud ? "A Throw · L Stone · B Exit" : "E Throw · Q Stone · Shift Exit";
      document.getElementById("chaseHudTitle").textContent = `SKIP DUEL  ${sd.poppyWins} - ${sd.heroWins}  (${duelCtrlHint})`;
      document.getElementById("chaseFill").style.width = `${Math.max(0, Math.min(100, sd.power * 100)).toFixed(1)}%`;
    } else if (runtime.activeGate) {
      chaseHud.hidden = false;
      document.getElementById("whisperBar")?.classList.remove("on");
      const got = runtime.activeGate.hit.filter(Boolean).length;
      const total = runtime.activeGate.gate.targets.length;
      document.getElementById("chaseHudTitle").textContent = `${runtime.activeGate.gate.label.toUpperCase()} (${got}/${total})`;
      document.getElementById("chaseFill").style.width = `${Math.max(0, (runtime.activeGate.timer / runtime.activeGate.gate.duration) * 100).toFixed(1)}%`;
    } else {
      chaseHud.hidden = true;
    }
  }
  // Fixed 6-button handheld console handles Stone Duel (A/L/B) and Shy Sky-Lantern (A) with zero floating buttons on screen.
  // Final Climax Team Dog Boss right before the Wishing Tree (x=15210..15550)!
  if (!runtime.deathSeq) {
    stepDogBoss(runtime.dogBoss, dt, runtime.player, audio, {
      addShake,
      buzz,
      hitstop: triggerHitstop,
      onSlowMo: (dur) => { runtime.slowMoTimer = Math.max(runtime.slowMoTimer || 0, dur); },
      onZoom: triggerCameraZoom,
      triggerMagicCleanse,
      showWhisper,
      damagePlayer: (srcX) => damageFromHazard(srcX, "dog"),
      onBarkusTumble: (srcX) => {
        audio.playThornHit?.();
        spawnDust(runtime.player.x, runtime.player.y - 10, 7, PAL.cloudLit);
        setPoppyMood("ouch", 7, 0.9);
        if (runtime.player.x < srcX - 180) runtime.player.vx = 110;
      },
      onRBandaid: () => {
        runtime.stats.memory.rBandaid = true;
        saveProgress();
      },
      onHandFinalLetter12: (hx, hy) => {
        if (!runtime.modalOpen && LETTERS[11] && (runtime.stats.memory?.rBandaid || runtime.dogBoss?.bandaidGiven)) {
          startLetter12Handoff(hx, hy);
          return true;
        }
        return false;
      },
    });
  }
  // Animated Final Letter 12 Handoff Cutscene right after Barkus retreats & R. is patched up!
  if (runtime.letter12Scene) {
    const ls = runtime.letter12Scene;
    ls.t += dt;
    ls.letterbox = ls.t < 6.75
      ? Math.min(1, (ls.letterbox || 0) + dt / 0.65)
      : Math.max(0, (ls.letterbox || 0) - dt / 0.65);
    runtime.player.vx = 0;
    const prevLsX = ls.compX;
    const p = runtime.player;
    p.scaleX = 1;
    p.scaleY = 1;
    const side = ls.compX < p.x ? -1 : 1;
    const desiredHeroX = p.x + side * 42;
    const nextLsX = ls.compX + (desiredHeroX - ls.compX) * (1 - Math.exp(-dt * 4.2));
    if (groundYAt(nextLsX) !== null) ls.compX = nextLsX;
    if (runtime.dogBoss) runtime.dogBoss.heroX = ls.compX;
    const lsSpeed = dt > 0 ? Math.abs(ls.compX - prevLsX) / dt : 0;
    ls.compSpeed = lsSpeed;
    if (lsSpeed > 4) ls.walkPhase = (ls.walkPhase || 0) + (lsSpeed / 14) * dt;
    p.facing = ls.compX < p.x ? -1 : 1;
    for (let hi = ls.hearts.length - 1; hi >= 0; hi--) {
      const h = ls.hearts[hi];
      h.life += dt;
      h.y += h.vy * dt;
      if (h.life >= 1.15) ls.hearts.splice(hi, 1);
    }
    if (ls.t >= 1.5 && !ls.sparkDone) {
      ls.sparkDone = true;
      audio.playNoteRing?.(4);
      spawnBurstPetals(ls.compX - runtime.camX, ls.groundY - 22, 12);
    }
    if (ls.t >= 4.4 && !ls.catchBurstDone) {
      ls.catchBurstDone = true;
      audio.playCatchSnap?.();
      audio.playVictorySwell?.();
      spawnRing(p.x, p.y - 20, PAL.goldGlow, 34);
      spawnBurstPetals(p.x - runtime.camX, p.y - 20, 14);
      setPoppyMood("blush", 1, 2.4);
      for (let i = 0; i < 4; i++) {
        ls.hearts.push({ x: (ls.compX + p.x) * 0.5 + (i - 1.5) * 9, y: ls.groundY - 30, vy: -22 - i * 4, life: 0 });
      }
    }
    if (ls.t >= 7.4 && !ls.opened) {
      ls.opened = true;
      runtime.letter12Scene = null;
      if (LETTERS[11] && !runtime.stats.foundIds.has(LETTERS[11].id)) {
        if (runtime.player.onGround) openLetter(LETTERS[11]);
        else collectLetterQuietly(LETTERS[11]);
      }
    }
    return;
  }
  // Three Co-op Two-Person Action Moments with R. (Bridge Run, Tea-Tray Run, Lantern Toss)!
  if (!runtime.deathSeq) {
    stepCoopMoments(runtime.coopMoments, dt, runtime.player, audio, {
      getLiveHeroX: (refX) => getLiveHeroPosition(refX, 340)?.x ?? null,
      addShake,
      buzz,
      showWhisper,
      triggerMagicCleanse,
      onZoom: triggerCameraZoom,
      onHitstop: triggerHitstop,
      onMomentWin: (momentKind) => {
        runtime.player.hearts = maxHeartsFor(runtime.stats);
        runtime.wellBlessTimer = Math.max(runtime.wellBlessTimer || 0, 28.0);
        if (momentKind === "bridge" || (runtime.coopMoments?.bridge?.done && !runtime.stats.memory?.festivalLights?.includes("bridge"))) {
          triggerSignatureMoment(runtime, canvas, {
            id: "bridge_wrist",
            caption: "Canyon bridge",
            focusX: runtime.player.x,
            focusY: runtime.player.y - 18,
            festivalLightId: "bridge",
            audio,
            triggerCameraZoom,
          });
        } else if (momentKind === "tea" || (runtime.coopMoments?.tea?.done && !runtime.stats.memory?.festivalLights?.includes("tea_elders"))) {
          triggerSignatureMoment(runtime, canvas, {
            id: "tea_elders",
            caption: "Tea by the lane",
            focusX: runtime.player.x,
            focusY: runtime.player.y - 18,
            festivalLightId: "tea_elders",
            audio,
            triggerCameraZoom,
          });
        }
        saveProgress();
      },
    }, runtime.camX, VIRTUAL_W);
  }
  if (runtime.zoomTimer > 0) {
    runtime.zoomTimer = Math.max(0, runtime.zoomTimer - dt);
    if (runtime.zoomTimer === 0) runtime.zoomAmt = 0;
  }
  // Shy Storm Lantern Passive Boss comfort ending in Act VII Starlight Ruins!
  stepPassiveBoss(runtime.boss, dt, runtime.player, audio, {
    getLiveHeroX: (refX) => getLiveHeroPosition(refX, 340)?.x ?? null,
    addShake,
    buzz,
    showWhisper,
    showToast,
    spawnRing,
    spawnDust,
  }, runtime.camX, VIRTUAL_W);
  if (runtime.spyglassView) {
    const panLeft = keys.has("KeyA") || keys.has("ArrowLeft");
    const panRight = keys.has("KeyD") || keys.has("ArrowRight");
    runtime.spyglassView = stepSpyglassView(runtime.spyglassView, dt, panLeft, panRight);
  }
  runtime.gramoNoteTimer = Math.max(0, (runtime.gramoNoteTimer || 0) - dt);
  runtime.gramoBannerTimer = Math.max(0, (runtime.gramoBannerTimer || 0) - dt);
  for (let i = runtime.djFireflies.length - 1; i >= 0; i--) {
    const df = runtime.djFireflies[i];
    df.life += dt;
    df.ph += dt * 4.2;
    df.x += (df.vx + Math.sin(df.ph) * 22) * dt;
    df.y -= df.vy * dt;
    if (df.life >= df.maxLife || df.y < 14) runtime.djFireflies.splice(i, 1);
  }
  runtime.lockNoticeCd = Math.max(0, runtime.lockNoticeCd - dt);
  runtime.ciderWarmTimer = Math.max(0, runtime.ciderWarmTimer - dt);
  runtime.spyglassTimer = Math.max(0, runtime.spyglassTimer - dt);
  for (const at of runtime.appleTrees) at.shake = Math.max(0, at.shake - dt);
  // Falling apples bounce naturally on orchard grass & auto-collect!
  for (let i = runtime.fallingApples.length - 1; i >= 0; i--) {
    const ap = runtime.fallingApples[i];
    ap.vy += 420 * dt;
    ap.x += ap.vx * dt;
    ap.y += ap.vy * dt;
    const gy = groundYAt(ap.x);
    if (gy !== null && ap.y >= gy - 6) {
      ap.y = gy - 6;
      if (ap.bounces < 2) {
        ap.vy = -Math.abs(ap.vy) * 0.42;
        ap.vx *= 0.65;
        ap.bounces += 1;
      } else {
        ap.vy = 0; ap.vx *= 0.85;
      }
    }
    if (Math.hypot(p.x - ap.x, p.y - 14 - ap.y) < 48) {
      // Gentle magnetic pull toward Poppy so catching apples feels silky and rewarding!
      ap.x += (p.x - ap.x) * Math.min(1, dt * 8.5);
      ap.y += (p.y - 14 - ap.y) * Math.min(1, dt * 6.5);
    }
    if (Math.hypot(p.x - ap.x, p.y - 14 - ap.y) < 22) {
      runtime.fallingApples.splice(i, 1);
      runtime.stats.apples += 1;
      audio.playItemPickup();
      buzz(12);
      saveProgress();
      showToast(`Ripe apple caught! (${runtime.stats.apples}/4 for Cider Cart)`, 2.0);
    } else if (ap.y > VIRTUAL_H + 10) {
      runtime.fallingApples.splice(i, 1);
    }
  }
  // Live Skipping Stones Duel with R. (hard engine dry-ground invariant: auto-cancels if player ever drifts into water or void!).
  if (runtime.stoneDuel?.active) {
    const sd = runtime.stoneDuel;
    const spotGround = sd.spot ? groundYAt(sd.spot.x) : null;
    if (!sd.spot || spotGround === null || waterZoneAt(sd.spot.x) || p.inWater || groundYAt(p.x) === null || Math.abs(p.x - sd.spot.x) > 48) {
      runtime.stoneDuel = null;
    } else {
      // Pin both actors strictly onto verified dry bank coordinates so zero floating or cliff-burial can occur.
      p.x = sd.spot.x;
      p.y = spotGround;
      p.vx = 0;
      p.vy = 0;
      p.onGround = true;
      p.facing = sd.dir || sd.spot.dir || 1;
      sd.spot.y = spotGround;
      sd.y = spotGround;
      const hxWorld = sd.spot.x - (sd.dir || sd.spot.dir || 1) * 32;
      sd.heroX = hxWorld;
      sd.heroY = groundYAt(hxWorld) ?? spotGround;
      stepStoneDuel(sd, dt, audio, {
        onWin: () => {
          runtime.stats.sidequestsDone.add("sq-fish");
          awardItem("pond_charm", 1, "Won the Skipping Stones bet! That's 3 IOUs he owes you now.");
          saveProgress();
        },
        onClose: () => {
          runtime.stoneDuel = null;
        },
      });
    }
  }
  // Live Stone-Skipping Aim & Hold-SPACE Power Gauge update!
  if (runtime.skipGame) {
    const sg = runtime.skipGame;
    sg.t += dt;
    if (Math.abs(p.x - sg.spot.x) > 54) {
      runtime.skipGame = null;
    } else {
      p.vx = 0;
      p.facing = sg.spot.dir;
      if (!sg.manualAngle && !sg.charging) {
        sg.angleDeg += sg.angleDir * 22 * dt;
        if (sg.angleDeg >= 32) { sg.angleDeg = 32; sg.angleDir = -1; }
        if (sg.angleDeg <= 8) { sg.angleDeg = 8; sg.angleDir = 1; }
      }
      if (sg.charging) {
        const chargeSpeed = 1.25;
        sg.power += sg.powerDir * chargeSpeed * dt;
        if (sg.power >= 1) { sg.power = 1; sg.powerDir = -1; }
        if (sg.power <= 0.06) { sg.power = 0.06; sg.powerDir = 1; }
      }
    }
  }
  // Expanding elliptical water ripples left behind every stone bounce!
  for (let i = runtime.skipRipples.length - 1; i >= 0; i--) {
    const rp = runtime.skipRipples[i];
    rp.t += dt;
    if (rp.t >= rp.maxLife) runtime.skipRipples.splice(i, 1);
  }
  // Highly visible spinning flat skipping stones hopping across pond surface!
  for (let i = runtime.skippingPebbles.length - 1; i >= 0; i--) {
    const pb = runtime.skippingPebbles[i];
    pb.spin = (pb.spin || 0) + dt * 18;
    pb.vy += 245 * dt;
    pb.x += pb.vx * dt;
    pb.y += pb.vy * dt;
    pb.trail = pb.trail || [];
    pb.trail.push({ x: pb.x, y: pb.y });
    if (pb.trail.length > 9) pb.trail.shift();
    // Never let a skipping stone keep bouncing across grass/dirt past the pond bank!
    const outsideWater = pb.x <= (pb.waterX0 ?? -Infinity) || pb.x >= (pb.waterX1 ?? Infinity);
    if (outsideWater && pb.y >= pb.surfaceY - 4) {
      spawnDust(Math.max(pb.waterX0 ?? pb.x, Math.min(pb.waterX1 ?? pb.x, pb.x)), pb.surfaceY - 2, 5, "#864f3b");
      runtime.magicPopups.push({
        x: Math.max(pb.waterX0 ?? pb.x, Math.min(pb.waterX1 ?? pb.x, pb.x)),
        y: pb.surfaceY - 12,
        text: "THUD!",
        timer: 0.65,
        maxLife: 0.65,
        color: PAL.creamPaper,
      });
      const finalHops = Math.max(1, pb.hops);
      runtime.stats.skipsDone += 1;
      const prevBest = Number(runtime.stats.memory.skipBest[pb.spotId] || 0);
      if (finalHops > prevBest && pb.spotId) {
        runtime.stats.memory.skipBest[pb.spotId] = finalHops;
        runtime.meta.bestSkipGlobal = Math.max(runtime.meta.bestSkipGlobal || 0, finalHops);
        saveMetaState(runtime.meta);
      }
      showToast(`Hit the bank after ${finalHops} hop${finalHops === 1 ? "" : "s"}! Aim flatter for more skips.`, 2.2);
      if (runtime.stats.skipsDone >= 3 && !runtime.stats.sidequestsDone.has("sq-fish")) {
        triggerMagicCleanse(runtime.player.x, runtime.player.y, "FAST SWIM + BOATS!", false);
        completeSidequest("sq-fish", "Paper Boat");
      }
      saveProgress();
      runtime.skippingPebbles.splice(i, 1);
      continue;
    }
    if (pb.y >= pb.surfaceY) {
      pb.y = pb.surfaceY;
      pb.hops += 1;
      spawnSplash(pb.x, pb.surfaceY, pb.perfect ? 6 : 4);
      // Directional droplet fan spray following the skipping stone's forward bounce.
      const dirSign = pb.vx >= 0 ? 1 : -1;
      const fanCount = pb.perfect ? 7 : 5;
      for (let fi = 0; fi < fanCount; fi++) {
        const spread = (fi / (fanCount - 1)) * 0.85;
        runtime.dust.push({
          x: pb.x,
          y: pb.surfaceY - 1,
          vx: dirSign * (24 + spread * 46),
          vy: -26 - (1 - spread) * 32 - Math.random() * 10,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.14,
          color: fi % 2 === 0 ? PAL.waterFoam : "#fff9ee",
          size: fi === 0 ? 2 : 1,
          kind: "drop",
        });
      }
      runtime.skipRipples.push({
        x: pb.x,
        y: pb.surfaceY + 1,
        t: 0,
        maxLife: 0.72,
        color: pb.perfect ? PAL.goldGlow : "#d8f2ff",
      });
      runtime.magicPopups.push({
        x: pb.x,
        y: pb.surfaceY - 12,
        text: pb.hops >= (pb.maxHops || 4) && pb.hops >= 5 ? `${pb.hops} PERFECT!` : `${pb.hops}!`,
        timer: 0.78,
        maxLife: 0.78,
        color: pb.perfect ? PAL.goldGlow : "#fff4dc",
      });
      if (pb.hops >= (pb.maxHops || 4)) {
        // Resolve real skill-based hop count on final splash!
        const finalHops = pb.hops;
        runtime.stats.skipsDone += 1;
        const prevBest = Number(runtime.stats.memory.skipBest[pb.spotId] || 0);
        if (finalHops > prevBest && pb.spotId) {
          runtime.stats.memory.skipBest[pb.spotId] = finalHops;
          runtime.meta.bestSkipGlobal = Math.max(runtime.meta.bestSkipGlobal || 0, finalHops);
          saveMetaState(runtime.meta);
          showToast(`New pond record: ${finalHops} hops!`, 2.4);
        } else if (finalHops <= 2) {
          showToast(`Sank after ${finalHops} hop. Aim lower in the gold band.`, 2.4);
        } else {
          showToast(`${finalHops} skips.`, 1.9);
        }
        if (finalHops >= 5) {
          triggerMagicCleanse(runtime.player.x, runtime.player.y, `${finalHops}-HOP MASTER!`, false);
        }
        if (runtime.stats.skipsDone >= 3 && !runtime.stats.sidequestsDone.has("sq-fish")) {
          triggerMagicCleanse(runtime.player.x, runtime.player.y, "FAST SWIM + BOATS!", false);
          completeSidequest("sq-fish", "Paper Boat");
        }
        saveProgress();
        runtime.skippingPebbles.splice(i, 1);
      } else {
        audio.playPedestal?.(Math.min(4, pb.hops));
        pb.vy = -Math.max(30, (pb.perfect ? 68 : 54) - pb.hops * 6.5);
        pb.vx *= 0.9;
      }
    }
  }
  if (p.exprTimer <= 0 && !p.celebrating) p.expr = null;
  if (p.emoteTimer <= 0) p.emoteIdx = -1;
  p.animTime += dt;
  p.scaleX = expDamp(p.scaleX, 1, 15, dt);
  p.scaleY = expDamp(p.scaleY, 1, 15, dt);

  // Pre-tick finite/velocity guard so corrupt NaN/Infinity or huge spikes never move Poppy 1px before clamping.
  if (!runtime.deathSeq && !runtime.storyBridge && !runtime.cutscene && !runtime.activeChapter && !runtime.indoor) {
    enforceActorInvariants(
      p,
      { minX: 20, maxX: WORLD_WIDTH - 28, minY: -80, maxY: 310, maxAbsVx: 460, maxAbsVy: 560 },
      groundYAt,
      runtime.checkpoint || { x: 152, y: 208 },
      runtime.physicsGuardStats
    );
  }

  p.raftVx = 0;
  if (p.ridingId) {
    const plat = runtime.moving.find((m) => m.id === p.ridingId);
    if (plat) {
      const dxPlat = plat.x - plat.prevX;
      p.x += dxPlat;
      p.y += plat.y - plat.prevY;
      p.raftVx = dt > 0 ? dxPlat / dt : 0;
    }
    p.ridingId = null;
  }

  const activeInput = !runtime.modalOpen && !runtime.drawerOpen && !runtime.spyglassView;
  const moveLeft = activeInput && (keys.has("KeyA") || keys.has("ArrowLeft"));
  const moveRight = activeInput && (keys.has("KeyD") || keys.has("ArrowRight"));
  const holdJump = activeInput && (keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp"));
  const wantCrouch = activeInput && p.onGround && !p.inWater && (keys.has("KeyS") || keys.has("ArrowDown"));
  p.wasCrouch = p.crouch;
  p.crouch = wantCrouch;
  if (p.crouch && !p.wasCrouch) {
    p.scaleX = 1.18;
    p.scaleY = 0.84;
    if (p.surface === "mud") {
      p.dirt = Math.min(1, p.dirt + 0.14);
      spawnDust(p.x, p.y, 4, "#5d3b2b");
    } else {
      spawnDust(p.x, p.y, 2, PAL.cloudShadow);
    }
  }

  const water = waterZoneAt(p.x);
  p.wasInWater = p.inWater;
  p.inWater = Boolean(water && p.y > water.surfaceY + 4);
  p.surface = surfaceTypeAt(p.x, p.y, p.inWater);
  if (p.inWater) {
    p.wetTimer = 4.0;
    p.wetness = Math.min(1, p.wetness + dt * 2.2);
    // Washing off mud in brooks/ponds spawns brown->foam swirls!
    if (p.dirt > 0) {
      const washRate = water.mode === "deep" ? 1.45 : 0.85;
      p.dirt = Math.max(0, p.dirt - washRate * dt);
      if (Math.random() < 0.28) {
        spawnDust(p.x + (Math.random() - 0.5) * 10, water.surfaceY + 2, 1, p.dirt > 0.25 ? "#6d4834" : PAL.waterFoam);
      }
    }
  }
  if (p.inWater && !p.wasInWater) {
    spawnSplash(p.x, water.surfaceY, 9);
    audio.playSplash();
    buzz(18);
    p.airJumps = 1;
    p.scaleX = 1.2; p.scaleY = 0.82;
  }

  // Waterfall mist rinses mud fast, gently wets hair/skirt, AND unlocks Letter 04 seal!
  const inMist =
    p.x >= WATERFALL_MIST.x0 && p.x <= WATERFALL_MIST.x1 && p.y >= WATERFALL_MIST.y0 && p.y <= WATERFALL_MIST.y1;
  if (inMist) {
    p.wetness = Math.min(1, p.wetness + dt * 0.9);
    p.wetTimer = Math.max(p.wetTimer, 3.0);
    if (p.dirt > 0) p.dirt = Math.max(0, p.dirt - dt * 1.2);
    if (!runtime.stats.items.waterfall_mist) {
      awardItem("waterfall_mist", 1, "Note 04 unlocked.");
    }
    if (Math.random() < 0.14) spawnDust(p.x + (Math.random() - 0.5) * 14, p.y - 16, 1, PAL.waterFoam);
  }

  // Rainstorm wets uncovered Poppy slowly and rinses light mud off; lit stone lanterns warm & dry fast!
  if (runtime.rainAlpha > 0.45 && !p.umbrellaOpen && !p.inWater) {
    p.wetness = Math.min(1, p.wetness + dt * 0.22);
    if (p.dirt > 0) p.dirt = Math.max(0, p.dirt - dt * 0.14);
  }
  const nearLitLantern = runtime.lanterns.some((l) => l.lit && Math.hypot(l.x + 12 - p.x, l.y - p.y) < 56);
  if (!p.inWater && !inMist && (p.umbrellaOpen || runtime.rainAlpha < 0.35)) {
    const sunProg = Math.max(0, Math.min(1, p.x / WORLD_WIDTH));
    const baseDry = nearLitLantern ? 0.34 : sunProg < 0.35 ? 0.14 : sunProg < 0.65 ? 0.1 : 0.06;
    p.wetness = Math.max(0, p.wetness - baseDry * dt);
    if (nearLitLantern && Math.random() < 0.035 && p.wetness > 0.12) {
      spawnDust(p.x, p.y - 16, 1, PAL.cloudLit);
    }
  }
  if (p.wetness > 0.22 && !p.inWater && Math.random() < 0.06 * p.wetness) {
    spawnDust(p.x + (Math.random() - 0.5) * 8, p.y - 8, 1, PAL.waterFoam);
  }

  // Trigger clean sparkle feedback right after water finishes rinsing off noticeable mud!
  if (p.dirt > 0.22) p.wasDirty = true;
  if (p.wasDirty && p.dirt <= 0.02) {
    p.wasDirty = false;
    audio.playWash();
    setPoppyMood("soft_smile", 2, 1.3);
    spawnDust(p.x, p.y - 16, 6, PAL.waterFoam);
    showToast("Mud rinsed off.", 1.8);
  }

  // Surface mud accumulation & puddle ripples (ONLY accumulates when moving, never standing still!).
  const puddle = !p.inWater && p.onGround ? puddleAt(p.x, p.y) : null;
  if (p.onGround && p.surface === "mud") {
    const absVx = Math.abs(p.vx);
    if (absVx > 12) {
      const speedRatio = Math.min(1, absVx / 110);
      p.dirt = Math.min(1, p.dirt + (0.08 + speedRatio * 0.44) * dt);
      // Expressive mud splatter + warm dust plume behind Poppy's boots scaling with speed!
      if (Math.random() < 0.14 + speedRatio * 0.24) {
        spawnDust(p.x - p.facing * 4, p.y - 2, absVx > 95 ? 2 : 1, "#523226");
      }
      if (absVx > 60 && Math.random() < 0.14) {
        spawnDust(p.x - p.facing * 6, p.y - 4, 1, "#86583e");
      }
      if (absVx > 40 && Math.random() < 0.10) {
        runtime.puddleRipples.push({ x: p.x - p.facing * 3, y: p.y + 1, life: 0, maxLife: 0.42 });
      }
    }
  } else if (puddle && p.onGround) {
    p.wetness = Math.min(1, p.wetness + dt * 0.25);
    if (p.dirt > 0) p.dirt = Math.max(0, p.dirt - dt * 0.34);
    if (Math.abs(p.vx) > 20 && Math.random() < 0.18) {
      runtime.puddleRipples.push({ x: p.x, y: puddle.y, life: 0, maxLife: 0.48 });
      spawnDust(p.x, puddle.y - 1, 2, PAL.waterFoam);
    }
  } else if (p.onGround && p.surface === "grass" && p.dirt > 0.08 && Math.abs(p.vx) > 65) {
    // Lush green meadow grass actively brushes mud off boots as she runs across it!
    p.dirt = Math.max(0, p.dirt - dt * 0.16);
    if (Math.random() < 0.12) {
      spawnDust(p.x - p.facing * 5, p.y - 2, 1, "#78b853");
      spawnDust(p.x - p.facing * 4, p.y - 3, 1, "#6d4834");
    }
  } else if (p.onGround && p.dirt > 0.45 && Math.abs(p.vx) > 95 && Math.random() < 0.05) {
    p.dirt = Math.max(0, p.dirt - dt * 0.08);
    spawnDust(p.x - p.facing * 5, p.y - 3, 1, "#6d4834");
  }

  // Natural 3-gear momentum locomotion (walk -> brisk jog -> sprint) + surface traction + skid braking!
  const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
  if (dir !== 0 && p.onGround && !p.crouch && !p.inWater && Math.sign(p.vx) === dir && Math.abs(p.vx) > 74) {
    p.runCharge = Math.min(1, p.runCharge + dt * 1.18);
  } else if (dir === 0 || p.crouch || p.inWater || Math.sign(p.vx) !== dir) {
    p.runCharge = Math.max(0, p.runCharge - dt * 2.4);
  }

  // Swift swim reward (sq-fish: Paper Boat Fleet) + Warm Apple Cider boost (sq-cider: mud immunity & +speed)!
  const hasCiderPerk = runtime.stats.sidequestsDone.has("sq-cider");
  const hasSwimPerk = runtime.stats.sidequestsDone.has("sq-fish");
  // Feather-Foot blessing from Wishing Well grants +24% sprint speed!
  let maxSpeed = (96 + p.runCharge * 64 + (runtime.ciderWarmTimer > 0 ? 18 : 0) + (hasCiderPerk ? 20 : 0)) * (runtime.wellBlessTimer > 0 ? 1.24 : 1.0);
  if (p.inWater) maxSpeed = hasSwimPerk ? 132 : 90;
  else if (p.crouch) maxSpeed = 40;
  else if (p.surface === "mud" && !hasCiderPerk) maxSpeed = 86 + p.runCharge * 22;

  let accel = 720;
  let decel = 980;
  if (p.inWater) { accel = 400; decel = 240; }
  else if (!p.onGround) { accel = 540; decel = 220; }
  else if (p.surface === "stone") { accel = 820; decel = 1180; }
  else if (p.surface === "mud") { accel = 460; decel = 1420; }
  else if (p.surface === "puddle") { accel = 690; decel = 860; }

  const addFootprint = (kind) => {
    const gy = groundYAt(p.x);
    if (gy === null || Math.abs(p.y - gy) > 5) return;
    runtime.footprints.push({ x: Math.round(p.x), y: gy, kind, life: 0, maxLife: 9.0 });
    if (runtime.footprints.length > 55) runtime.footprints.shift();
  };

  if (dir !== 0 && p.hurtTimer <= 0) {
    p.idleTime = 0;
    p.dryIdleTimer = 0;
    // High-speed direction reversal triggers crisp skid braking + surface spray!
    if (p.onGround && !p.inWater && !p.crouch && Math.sign(p.vx) === -dir && Math.abs(p.vx) > 106) {
      if (p.skidTimer <= 0) {
        p.skidTimer = 0.16;
        p.scaleX = 1.12; p.scaleY = 0.9;
        audio.playSkid(p.surface);
        const scColor = p.surface === "mud" ? "#5d3b2b" : p.surface === "puddle" ? PAL.waterFoam : PAL.creamPaper;
        spawnDust(p.x + p.facing * 4, p.y, 4, scColor);
        addFootprint(p.surface === "mud" || p.dirt > 0.25 ? "mud" : "scuff");
      }
      p.vx -= Math.sign(p.vx) * decel * 1.45 * dt;
    } else {
      if (dir !== p.facing && p.onGround && Math.abs(p.vx) > 58 && !p.crouch) {
        spawnDust(p.x, p.y, 3);
      }
      p.facing = dir;
      const targetVx = dir * maxSpeed;
      const step = (targetVx - p.vx > 0 ? 1 : -1) * accel * dt;
      if (Math.abs(targetVx - p.vx) <= Math.abs(step)) p.vx = targetVx;
      else p.vx += step;
    }

    // Rhythmic surface-matched footsteps + persistent muddy/wet prints!
    if (p.onGround && !p.inWater && Math.abs(p.vx) > 28) {
      const speedRatio = Math.min(1, Math.abs(p.vx) / 150);
      p.footstepTimer -= dt;
      if (p.footstepTimer <= 0) {
        p.footstepTimer = p.crouch ? 0.34 : 0.30 - speedRatio * 0.13;
        const stepColor = p.surface === "mud" ? "#5d3b2b" : p.surface === "puddle" ? PAL.waterFoam : PAL.cloudLit;
        if (!p.crouch) spawnDust(p.x - p.facing * 4, p.y, 1, stepColor);
        if (!p.crouch || p.surface === "mud") audio.playFootstep(p.surface, p.crouch ? 0.18 : speedRatio);
        if (p.surface === "mud" || p.dirt > 0.25) addFootprint("mud");
        else if (p.surface === "puddle" || p.wetness > 0.32) addFootprint("wet");
      }
    }
  } else if (p.hurtTimer <= 0) {
    p.idleTime += dt;
    const drag = decel * dt;
    if (Math.abs(p.vx) <= drag) p.vx = 0;
    else p.vx -= Math.sign(p.vx) * drag;

    // Auto dry-off twirl spray when Poppy exits water very wet and rests on dry land!
    if (p.onGround && !p.inWater && p.wetness > 0.65 && Math.abs(p.vx) < 6 && !p.crouch && !runtime.modalOpen) {
      p.dryIdleTimer += dt;
      if (p.dryIdleTimer > 0.65) {
        p.dryIdleTimer = 0;
        p.shakeOffTimer = 0.38;
        p.twirlTimer = 0.36;
        p.wetness = Math.max(0.2, p.wetness - 0.35);
        audio.playShakeOff();
        buzz(10);
        for (let di = 0; di < 10; di++) {
          const ang = (di / 10) * Math.PI * 2;
          runtime.dust.push({
            x: p.x, y: p.y - 18,
            vx: Math.cos(ang) * 44, vy: Math.sin(ang) * 28 - 22,
            life: 0, maxLife: 0.38, color: PAL.waterFoam,
          });
        }
      }
    } else {
      p.dryIdleTimer = 0;
    }
  }

  // Cool evening/night breath puffs in Acts VII-VIII (11200..16800)!
  if (p.x >= 11200 && Math.abs(p.vx) < 35 && !p.inWater && !runtime.modalOpen) {
    p.breathTimer -= dt;
    if (p.breathTimer <= 0) {
      p.breathTimer = 2.4;
      runtime.dust.push({
        x: p.x + p.facing * 5, y: p.y - (p.crouch ? 20 : 27),
        vx: p.facing * 8, vy: -14, life: 0, maxLife: 0.65, color: PAL.cloudLit,
      });
    }
  }

  // Cliffside Gust-Tunnel pushback (crouching behind a stone windbreak blocks 100%!).
  p.sheltered = false;
  if (p.x >= GUST_ZONE.x0 && p.x <= GUST_ZONE.x1 && g.state === "blast") {
    p.sheltered = WINDBREAK_WALLS.some(
      (wall) => p.crouch && p.x >= wall.x - 10 && p.x <= wall.x + wall.w + 10
    );
    if (!p.sheltered) {
      p.vx -= 340 * dt;
      if (Math.random() < 0.08) spawnDust(p.x + 8, p.y - 16, 1, PAL.cloudLit);
    } else if (Math.random() < 0.05) {
      spawnDust(p.x + 12, p.y - 14, 1, PAL.waterFoam);
    }
  }
  // Course 2: Crosswind Ruin Spires rhythmic tailwind boost / headwind pushback!
  const curCourse = courseAt(p.x);
  if (curCourse?.hasCrosswind && !runtime.deathSeq) {
    const cw = getCourseWindState(runtime.time);
    if (cw.kind === "headwind" && !p.onGround) {
      p.vx += cw.accel * dt * 0.65;
    } else if (cw.kind === "tailwind" && Math.abs(p.vx) > 20 && p.vx > 0) {
      p.vx += cw.accel * dt * 0.25;
    }
  }

  // Idle charm + butterflies landing gently on Poppy's bow after standing still 2.8s!
  if (p.onGround && Math.abs(p.vx) < 4 && !runtime.modalOpen && !p.crouch && !p.expr && p.idleTime > 4.2) {
    const cyc = Math.floor(runtime.time) % 3;
    if (cyc === 0) setPoppyMood("wave", 6, 1.5);
    else if (cyc === 1) setPoppyMood("yawn", 5, 1.3);
    else setPoppyMood("happy", 0, 1.4);
    p.idleTime = 0;
  }

  // Wall-slide detection against vertical cliff faces.
  p.wallSlideDir = 0;
  if (!p.onGround && !p.inWater && p.vy > 0) {
    const leftWall = groundYAt(p.x - 8);
    const rightWall = groundYAt(p.x + 8);
    if (moveRight && rightWall !== null && p.y > rightWall + 12) p.wallSlideDir = 1;
    else if (moveLeft && leftWall !== null && p.y > leftWall + 12) p.wallSlideDir = -1;
  }

  p.coyote = p.onGround ? 0.12 : Math.max(0, p.coyote - dt);
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

  // Decay dynamic zero-death course cloth sags, bramble flatten timers & gently steer canal skiff toward Poppy!
  if (runtime.awningSag) {
    for (const key of Object.keys(runtime.awningSag)) runtime.awningSag[key] = Math.max(0, runtime.awningSag[key] - dt * 3.8);
  }
  if (runtime.bannerSag) {
    for (const key of Object.keys(runtime.bannerSag)) runtime.bannerSag[key] = Math.max(0, runtime.bannerSag[key] - dt * 3.2);
  }
  if (runtime.thornPatchState) {
    for (const key of Object.keys(runtime.thornPatchState)) {
      const ts = runtime.thornPatchState[key];
      if (ts.flattenTimer > 0) ts.flattenTimer = Math.max(0, ts.flattenTimer - dt);
    }
  }
  if (p.x >= 10430 && p.x <= 11070 && p.y > 202) {
    const skTarget = Math.max(COURSE_CANAL_SKIFF.x0, Math.min(COURSE_CANAL_SKIFF.x1, p.x - COURSE_CANAL_SKIFF.w * 0.5));
    runtime.canalSkiffX = (runtime.canalSkiffX ?? 10540) + (skTarget - (runtime.canalSkiffX ?? 10540)) * Math.min(1, dt * 1.45);
  }
  if (runtime.ledgeGrabTimer > 0 && runtime.ledgeGrabTarget) {
    runtime.ledgeGrabTimer = Math.max(0, runtime.ledgeGrabTimer - dt);
    const tgt = runtime.ledgeGrabTarget;
    p.vx = 0;
    p.vy = 0;
    p.x = expDamp(p.x, tgt.x, 18, dt);
    p.y = expDamp(p.y, tgt.y, 18, dt);
    p.onGround = false;
    if (runtime.ledgeGrabTimer <= 0) {
      p.x = tgt.x;
      p.y = tgt.y;
      p.onGround = true;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
      runtime.ledgeGrabTarget = null;
      spawnDust(p.x, p.y, 4, PAL.creamPaper);
    }
    return;
  }

  // Climbable wooden balcony ladders AND zero-death course pier ladders / spire ivy ropes!
  const allClimbables = [...LADDERS, ...COURSE_CLIMBABLES];
  const onLadder = allClimbables.find((ld) => Math.abs(p.x - ld.x) < 13 && p.y >= ld.topY - 6 && p.y <= ld.bottomY + 6);
  if (onLadder && (keys.has("KeyW") || keys.has("ArrowUp") || keys.has("KeyS") || keys.has("ArrowDown"))) {
    const climbDir = (keys.has("KeyS") || keys.has("ArrowDown")) ? 1 : -1;
    p.vy = climbDir * 94;
    p.vx *= 0.6;
    p.onGround = false;
    p.diving = false;
    p.airDashReady = true;
    p.y = Math.max(onLadder.topY - 2, Math.min(onLadder.bottomY, p.y + p.vy * dt));
  }
  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
    p.vy = 0;
    if (Math.random() < 0.65) {
      const starTrail = runtime.stats.secretsFound.has("starlight-echo");
      const cols = [PAL.sakuraLit, PAL.goldGlow, PAL.waterBright];
      spawnDust(p.x - p.facing * 6, p.y - 16, 1, starTrail ? cols[Math.floor(runtime.time * 24) % 3] : PAL.sakuraLit, "spark", 2);
    }
  } else if (p.inWater) {
    const buoy = (water.surfaceY + 10 - p.y) * 5.2;
    p.vy += (buoy + 28) * dt;
    p.vy *= Math.pow(0.08, dt);
    if (p.jumpBuffer > 0) {
      p.vy = -185; p.jumpBuffer = 0; p.airJumps = maxAirJumpsFor(runtime.stats);
      spawnSplash(p.x, water.surfaceY, 6);
      audio.playSwimKick(); buzz(10);
    }
    runtime.bubbleTimer -= dt;
    if (runtime.bubbleTimer <= 0 && (Math.abs(p.vx) > 12 || Math.abs(p.vy) > 12)) {
      runtime.bubbleTimer = 0.22;
      runtime.ripples.push({ x: p.x, y: water.surfaceY, life: 0, maxLife: 0.55 });
    }
  } else {
    if (p.jumpBuffer > 0 && (p.coyote > 0 || p.wallSlideDir !== 0)) {
      if (p.wallSlideDir !== 0 && p.coyote <= 0) {
        p.vx = -p.wallSlideDir * 138;
        p.facing = -p.wallSlideDir;
        p.vy = -222;
        setPoppyMood("surprised", 3, 0.65);
        spawnDust(p.x + p.wallSlideDir * 6, p.y - 14, 6, PAL.cloudLit, "puff", 2);
        spawnSwoosh(p.x + p.wallSlideDir * 4, p.y - 12, "wall", -p.wallSlideDir, PAL.cloudLit);
        buzz(14);
      } else {
        p.vy = -238;
        p.vx += p.raftVx * 0.55; // Inherit raft jump momentum naturally!
        spawnLandingPuffs(p.x, p.y, p.surface === "mud" ? "#5d3b2b" : PAL.creamPaper, false);
        spawnSwoosh(p.x, p.y - 4, "jump", p.facing, PAL.creamPaper);
      }
      p.onGround = false; p.coyote = 0; p.jumpBuffer = 0;
      p.scaleX = 0.78; p.scaleY = 1.26;
      audio.playJump();
    }
    // Crisp apex hang + snappier weighted fall gravity (+ Nightingale glide float when holding Space!).
    const nearApex = Math.abs(p.vy) < 38;
    const hasGlide = runtime.stats.sidequestsDone.has("sq-chimes") && holdJump && p.vy > 0 && p.wallSlideDir === 0;
    const grav = hasGlide ? 190 : nearApex ? 380 : p.vy < 0 ? (holdJump ? 520 : 880) : 820;
    const maxFall = p.wallSlideDir !== 0 ? 58 : hasGlide ? 68 : 360;
    p.vy = Math.min(maxFall, p.vy + grav * dt);
    if (hasGlide && Math.random() < 0.14) spawnDust(p.x, p.y - 18, 1, PAL.goldGlow);
    if (p.wallSlideDir !== 0 && Math.random() < 0.08) spawnDust(p.x + p.wallSlideDir * 7, p.y - 10, 1);
  }

  const prevX = p.x;
  const prevY = p.y;
  const nextX = Math.max(20, Math.min(WORLD_WIDTH - 28, p.x + p.vx * dt));
  const halfW = 6;
  const probeGround = groundYAt(nextX + (p.vx >= 0 ? halfW : -halfW));
  let blockedByGate = null;
  for (const gate of WORLD_GATES) {
    if (!isGateOpen(gate.id, runtime.stats) && prevX <= gate.x && nextX > gate.x - 10) {
      blockedByGate = gate;
      break;
    }
  }
  if (blockedByGate) {
    p.vx = 0;
    p.x = Math.min(prevX, blockedByGate.x - 10);
    if (runtime.lockNoticeCd <= 0) {
      runtime.lockNoticeCd = 2.8;
      audio.playLocked();
      if (blockedByGate.id === "gate-ruins") {
        const hasFirst = runtime.stats.pedestalsLit.has("ep-1");
        const hasSecond = runtime.stats.pedestalsLit.has("ep-2");
        const glassPeds = (hasFirst ? 1 : 0) + (hasSecond ? 1 : 0);
        const whereHint = !hasFirst && !hasSecond
          ? "Check the plaza and snowy overlook behind you"
          : !hasFirst
            ? "One chime waits back west by the Glasshouse plaza"
            : "One chime waits just left on the snowy overlook";
        showWhisper(`TWILIGHT ARCH (${glassPeds}/2 chimes): ${whereHint}, or finish the cat's tea quest.`, 4.6);
      } else {
        showWhisper(`${blockedByGate.title}: ${blockedByGate.hint}`, 4.2);
      }
    }
  } else if (probeGround !== null && prevY > probeGround + 10) {
    // Effortless water-bank step-out: swimming or hopping out of a brook/pond lip pops Poppy smoothly onto the grass!
    if ((p.inWater || waterZoneAt(prevX)) && dir !== 0 && prevY - probeGround <= 28) {
      p.x = nextX;
      p.y = probeGround;
      p.vy = 0;
      p.onGround = true;
      p.inWater = false;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
      spawnDust(p.x, probeGround, 4, PAL.waterFoam);
    } else {
      // Swept multi-sample cliff wall collision using capsule half-width (zero diagonal corner tunneling!).
      const safeMove = computeWallSlideSafeMove(prevX, nextX, prevY, halfW, groundYAt, 10);
      p.x = safeMove.x;
      if (safeMove.blocked) p.vx = 0;
      else if (safeMove.stepUpY !== null && p.onGround) p.y = safeMove.stepUpY;
    }
  } else if (probeGround !== null && p.onGround && prevY > probeGround && prevY - probeGround <= 10) {
    // Smooth natural lip step-up forgiveness on tiny rises.
    p.x = nextX;
    p.y = probeGround;
  } else {
    const safeMove = computeWallSlideSafeMove(prevX, nextX, prevY, halfW, groundYAt, 10);
    p.x = safeMove.x;
    if (safeMove.blocked) p.vx = 0;
  }
  p.y += p.vy * dt;
  p.onGround = false;

  // Bouncy red mushrooms (+ reset lantern bounce combo!).
  for (const mush of runtime.mushrooms) {
    mush.squash = Math.max(0, mush.squash - dt * 5);
    if (Math.abs(p.x - (mush.x + 8)) < 14 && p.vy >= 0 && sweepCrossedY(prevY, p.y, mush.y + 1, 6, 4)) {
      p.vy = -308; p.y = mush.y + 1; p.airJumps = maxAirJumpsFor(runtime.stats);
      p.scaleX = 0.70; p.scaleY = 1.34; mush.squash = 1.0;
      addShake(0.11, 1.5); buzz(22);
      setPoppyMood("happy", 2, 0.85);
      audio.playMushroom();
      spawnDust(mush.x + 8, mush.y + 3, 8, PAL.sakuraLit, "spark", 2);
      spawnRing(mush.x + 8, mush.y + 2, PAL.sakuraLit, 22);
      spawnSwoosh(mush.x + 8, mush.y, "jump", p.facing, PAL.sakuraLit);
    }
  }
  // Vertical Updraft Wind Thermals (step/jump inside to SOAR skyward across rooftops & canyons!).
  runtime.updraftSoundCd = Math.max(0, runtime.updraftSoundCd - dt);
  const activeUpdrafts = [...UPDRAFTS];
  if (runtime.stats?.memory?.windmillCranked) activeUpdrafts.push(WINDMILL_UPDRAFT_ZONE);
  if ((runtime.valleyMechanics?.ventOpenProg || 0) > 0.35) activeUpdrafts.push(GLASSHOUSE_THERMAL_ZONE);
  for (const up of activeUpdrafts) {
    if (p.x >= up.x && p.x <= up.x + up.w && p.y >= up.topY && p.y <= up.baseY + 8) {
      const targetVy = holdJump ? -258 : -198;
      p.vy = expDamp(p.vy, targetVy, 11, dt);
      p.onGround = false;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      if (runtime.updraftSoundCd <= 0) {
        runtime.updraftSoundCd = 0.65;
        audio.playUpdraftWhoosh();
      }
      if (Math.random() < 0.22) spawnDust(p.x + (Math.random() - 0.5) * 12, p.y, 1, up.tint === "gold" ? PAL.goldGlow : PAL.cloudLit);
    }
  }
  // Chain-Bounce Floating Paper Lanterns (swing smoothly when swingAmp > 0 on Courses 1 & 2!).
  for (const bl of runtime.bounceLanterns) {
    bl.squash = Math.max(0, bl.squash - dt * 5);
    const swayX = bl.swingAmp ? Math.sin(runtime.time * 1.9 + bl.x * 0.04) * bl.swingAmp : 0;
    const lx = bl.x + swayX;
    const bobY = bl.y + Math.sin(runtime.time * 2.8 + bl.x * 0.05) * 3;
    if (Math.abs(p.x - lx) < 17 && p.vy >= -20 && sweepCrossedY(prevY, p.y, bobY, 12, 8)) {
      p.vy = -256;
      p.y = bobY - 6;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
      p.scaleX = 0.72;
      p.scaleY = 1.32;
      bl.squash = 1.0;
      runtime.lanternCombo = Math.min(8, runtime.lanternCombo + 1);
      audio.playLanternBounce(runtime.lanternCombo - 1);
      addShake(0.08, 1.4);
      buzz(14);
      spawnRing(lx, bobY, PAL.goldGlow, 22);
      spawnSwoosh(lx, bobY, "jump", p.facing, PAL.goldGlow);
      spawnBurstPetals(lx - runtime.camX, bobY, 6 + runtime.lanternCombo);
      setPoppyMood("happy", 2, 0.75);
      if (runtime.lanternCombo >= 3) showToast(`${runtime.lanternCombo} lanterns lit.`, 1.4);
    }
  }
  if (p.onGround) runtime.lanternCombo = 0;

  // ZERO-[E] FRICTIONLESS AUTOMATIC WORLD INTERACTIONS (just walk, jump, or dash through!)
  for (const k of Object.keys(runtime.autoCooldowns)) {
    runtime.autoCooldowns[k] = Math.max(0, runtime.autoCooldowns[k] - dt);
  }
  const canAuto = (id) => (runtime.autoCooldowns[id] || 0) <= 0;
  // Shakeable apple trees auto-drop ripe fruit as you pass or jump-bonk under branches!
  for (const at of runtime.appleTrees) {
    if (at.applesLeft > 0 && canAuto(at.id) && Math.abs(p.x - (at.x + 48)) < 38 && p.y <= at.y + 4) {
      runtime.autoCooldowns[at.id] = 1.35;
      at.shake = 0.45;
      at.applesLeft -= 1;
      audio.playAppleDrop();
      spawnDust(at.x + 48, at.y - 62, 6, PAL.goldGlow);
      runtime.fallingApples.push({
        x: at.x + 36 + Math.random() * 24,
        y: at.y - 54,
        vx: (p.x > at.x + 48 ? 1 : -1) * 18,
        vy: -42,
        bounces: 0,
      });
    }
  }
  // Firefly Mason Jars pop open automatically in a sparkling spiral when sprinting past!
  for (const fj of FIREFLY_JARS) {
    if (!runtime.stats.jarsOpen.has(fj.id) && Math.hypot(p.x - (fj.x + 16), p.y - 14 - (fj.y - 12)) < 30) {
      runtime.stats.jarsOpen.add(fj.id);
      audio.playCorkPop();
      buzz(12);
      spawnBurstPetals(fj.x + 16 - runtime.camX, fj.y - 16, 12);
      showToast("Fireflies swirled out.", 1.9);
      saveProgress();
    }
  }
  // Echo Pedestals chime & light automatically as you brush past!
  for (const ep of ECHO_PEDESTALS) {
    if (!runtime.stats.pedestalsLit.has(ep.id) && Math.hypot(p.x - (ep.x + 16), p.y - 14 - (ep.y - 12)) < 28) {
      runtime.stats.pedestalsLit.add(ep.id);
      audio.playPedestal(ep.note);
      buzz(16);
      spawnDust(ep.x + 16, ep.y - 24, 10, PAL.goldGlow);
      saveProgress();
      if (runtime.stats.pedestalsLit.size >= ECHO_PEDESTALS.length && !runtime.stats.sidequestsDone.has("sq-chimes")) {
        completeSidequest("sq-chimes", "Nightingale Charm");
      } else {
        showToast(`Echo pedestal lit (${runtime.stats.pedestalsLit.size}/${ECHO_PEDESTALS.length})`, 1.9);
      }
    }
  }
  // (Silent scenic moss stones only - no auto-stack clutter.)
  // Pond edge auto pebble skip when dashing/running past (uses crisp visible spinning stone!).
  for (const sk of SKIP_SPOTS) {
    if (canAuto(sk.id) && !runtime.skipGame && Math.abs(p.vx) > 65 && Math.abs(p.x - sk.x) < 22 && Math.abs(p.y - sk.y) < 18) {
      runtime.autoCooldowns[sk.id] = 3.8;
      launchSkipStone(sk, runtime.skipStoneCursor, 0.52, 18);
    }
  }
  // Tea Stalls auto-serve warm steaming cup (heal + instant dry + cider delivery/chamomile brew)!
  for (const ts of TEA_STALLS) {
    if (canAuto(ts.id) && Math.abs(p.x - (ts.x + 36)) < 34 && Math.abs(p.y - ts.y) < 24) {
      runtime.autoCooldowns[ts.id] = 5.0;
      audio.playSip();
      p.wetness = 0;
      p.hearts = Math.min(maxHeartsFor(runtime.stats), p.hearts + 1);
      runtime.ciderWarmTimer = 18.0;
      spawnDust(ts.x + 30, ts.y - 36, 8, PAL.cloudLit);
      if (ts.kind === "cider" && runtime.stats.apples >= 4 && !runtime.stats.sidequestsDone.has("sq-cider")) {
        completeSidequest("sq-cider", "Warm Apple Cider");
      } else if (ts.kind === "chamomile" && runtime.stats.mintLeaves >= 3 && !runtime.stats.teaBrewed) {
        runtime.stats.teaBrewed = true;
        saveProgress();
        showToast("Tea's ready. Take a cup over to the sleepy cat.", 2.8);
      } else {
        showToast("Tea served.", 1.9);
      }
    }
  }
  // Mailbox auto-delivers 3 Lost Postcards!
  if (runtime.stats.postcards >= 3 && !runtime.stats.sidequestsDone.has("sq-mail") && Math.abs(p.x - 148) < 34 && Math.abs(p.y - 208) < 24) {
    completeSidequest("sq-mail", "Golden Wax Stamp");
  }
  // Wishing Well auto petal plop!
  for (const well of WISHING_WELLS) {
    if (canAuto(well.id) && Math.abs(p.x - (well.x + 20)) < 24 && Math.abs(p.y - well.y) < 22) {
      runtime.autoCooldowns[well.id] = 6.0;
      audio.playWellPlop();
      spawnDust(well.x + 20, well.y - 16, 6, PAL.sakuraLit);
      showWhisper(WELL_WISHES[Math.floor(Math.random() * WELL_WISHES.length)], 3.6);
    }
  }
  // Bunnies automatically fall in love & hop along when Poppy gets gently close!
  for (const b of runtime.bunnies) {
    if (b.friendlyTimer <= 0 && Math.hypot(p.x - (b.x + 10), p.y - b.y) < 28) {
      b.friendlyTimer = 22.0;
      audio.playPet();
      spawnDust(b.x + 10, b.y - 12, 5, PAL.sakuraLit);
      if (!runtime.stats.items.bunny_charm) {
        awardItem("bunny_charm", 1, "Note 03 unlocked.");
      }
    }
  }
  // Awake Giant Cat automatically receives brewed Midnight Chamomile!
  if (runtime.cat.awake && runtime.stats.teaBrewed && !runtime.stats.sidequestsDone.has("sq-tea") && Math.hypot(p.x - (runtime.cat.x + 24), p.y - runtime.cat.y) < 44) {
    audio.playPurr();
    completeSidequest("sq-tea", "Cat's Brass Bell");
  }
  // Live shooting stars streaking across twilight Ruins & moonlit Shrine skies!
  if (p.x >= 9600 && Math.random() < dt * 0.55 && runtime.shootingStars.length < 3) {
    runtime.shootingStars.push({
      x: VIRTUAL_W * (0.4 + Math.random() * 0.65),
      y: 8 + Math.random() * 52,
      vx: -195 - Math.random() * 65,
      vy: 62 + Math.random() * 24,
      life: 0,
      maxLife: 1.15,
    });
  }
  for (let i = runtime.shootingStars.length - 1; i >= 0; i--) {
    const ss = runtime.shootingStars[i];
    if (!ss) { runtime.shootingStars.splice(i, 1); continue; }
    ss.life += dt;
    ss.x += ss.vx * dt;
    ss.y += ss.vy * dt;
    if (ss.life >= ss.maxLife) runtime.shootingStars.splice(i, 1);
  }

  // Clear smart drop-through ignore flag as soon as feet pass cleanly below the dropped ledge.
  if (p.dropThroughIgnoreY !== null && Number.isFinite(p.dropThroughIgnoreY) && p.y > p.dropThroughIgnoreY + 8) {
    p.dropThroughIgnoreY = null;
    p.dropThroughTimer = 0;
  }
  // Swept one-way platform landing pass (smart drop-through clears cleanly per ledge!).
  if (p.vy >= 0 && (p.dropThroughIgnoreY !== null || p.dropThroughTimer <= 0)) {
    const tryLand = (surfY, rideId = null, onLand = null) => {
      if (sweepOneWayLanding(prevY, p.y, surfY, p.vy, p.dropThroughIgnoreY, 9, 2)) {
        if (p.vy > 110) {
          p.landTimer = p.vy > 260 ? 0.16 : 0.11;
          p.scaleX = p.vy > 260 ? 1.28 : 1.18;
          p.scaleY = p.vy > 260 ? 0.76 : 0.84;
          const landSurf = surfaceTypeAt(p.x, surfY, false);
          audio.playLand(landSurf, Math.min(1, p.vy / 300));
          const lc = landSurf === "mud" ? "#5d3b2b" : landSurf === "puddle" ? PAL.waterFoam : PAL.creamPaper;
          spawnDust(p.x, surfY, p.vy > 250 ? 6 : 3, lc);
          if (landSurf === "mud") p.dirt = Math.min(1, p.dirt + 0.16);
          if (p.vy > 270) { addShake(0.09, 1.2); buzz(12); }
        }
        p.y = surfY; p.vy = 0; p.onGround = true; p.airJumps = maxAirJumpsFor(runtime.stats);
        if (rideId) p.ridingId = rideId;
        if (onLand) onLand();
        return true;
      }
      return false;
    };
    for (const sp of STATIC_PLATFORMS) {
      if (p.x >= sp.x - 1.5 && p.x <= sp.x + sp.w + 1.5 && tryLand(sp.y)) break;
      if (p.vy > 0 && !p.onGround && p.y < sp.y - 1) {
        const nudge = computeCornerNudgeX(p.x, p.y, sp.x, sp.w, sp.y, 4);
        if (nudge !== 0 && sweepOneWayLanding(prevY, p.y, sp.y, p.vy, p.dropThroughIgnoreY, 7, 1)) {
          p.x += nudge;
          if (runtime.physicsGuardStats) runtime.physicsGuardStats.cornerNudges += 1;
          if (tryLand(sp.y)) break;
        }
      }
    }
    if (!p.onGround) {
      for (const mp of runtime.moving) {
        if (p.x >= mp.x - 2 && p.x <= mp.x + mp.w + 2 && tryLand(mp.y + 3, mp.id)) break;
      }
    }
    if (!p.onGround) {
      for (const br of runtime.bridges) {
        if (br.state === "gone") continue;
        if (p.x >= br.x - 2 && p.x <= br.x + br.w + 2) {
          if (tryLand(br.y + 2, null, () => {
            if (br.state === "idle") { br.state = "shaking"; br.timer = br.shakeDur || 0.48; setPoppyMood("surprised", 3, 0.7); buzz(12); }
          })) break;
        }
      }
    }
    if (!p.onGround && runtime.coopMoments?.bridge?.planks) {
      // Real suspension bridge planks carry Poppy across the 3420..3648 canyon chasm until they fall!
      for (const pl of runtime.coopMoments.bridge.planks) {
        if (pl.fallen) continue;
        if (p.x >= pl.x - 5 && p.x <= pl.x + pl.w + 5 && tryLand(BRIDGE_RUN.groundY)) break;
      }
    }
    if (!p.onGround) {
      for (let li = 0; li < runtime.lilypads.length; li++) {
        const lp = runtime.lilypads[li];
        if (p.x >= lp.x - 6 && p.x <= lp.x + 22) {
          // Constant collision surface (lp.y + 4) prevents violent vertical jitter from lp.dip animation!
          if (tryLand(lp.y + 4, null, () => {
            lp.dip = Math.min(0.65, lp.dip + 0.35);
            // Frogs only startle if you dash straight onto them, never from normal hops!
            if (p.dashTimer > 0) {
              for (const fr of runtime.frogs) {
                if (fr.padIdx === li && fr.state === "sit") {
                  fr.state = "leap"; fr.vx = p.vx >= 0 ? 38 : -38; fr.vy = -105;
                  audio.playFrog();
                }
              }
            }
          })) break;
        }
      }
    }
    // Effortless calm frog check (suppressed during Stone Duel; tighter 40px standing radius so dry Duel bank never misfires).
    if (!runtime.stoneDuel?.active && Number(runtime.stats.items.pond_calm || 0) < 3 && (p.crouch || (Math.abs(p.vx) < 42 && p.idleTime > 0.55))) {
      const calmFrog = runtime.frogs.find((fr) => fr.state === "sit" && Math.hypot(p.x - fr.x, p.y - fr.y) < (p.crouch ? 56 : 40));
      if (calmFrog) {
        audio.playFrog();
        triggerMagicCleanse(p.x, p.y, "FROG FRIEND!", false);
        awardItem("pond_calm", 3 - Number(runtime.stats.items.pond_calm || 0), "Note 08 unlocked.");
      }
    }
    if (!p.onGround && (runtime.valleyMechanics?.sluiceAnim || 0) > 0.35 && water && water.x0 === 416) {
      if (p.x >= BROOK_SLUICE_POS.dryStoneX - 4 && p.x <= BROOK_SLUICE_POS.dryStoneX + 20) tryLand(207);
    }
    if (!p.onGround && runtime.valleyMechanics) {
      for (let pi = 0; pi < RUIN_MOAT_PILLARS.length; pi++) {
        const pillar = RUIN_MOAT_PILLARS[pi];
        const topY = getRuinMoatPillarTopY(runtime.valleyMechanics, pi);
        if (topY < 236 && p.x >= pillar.x - 4 && p.x <= pillar.x + pillar.w + 4 && tryLand(topY)) break;
      }
    }
    if (!p.onGround && water && water.stones.length > 0) {
      for (const stX of water.stones) {
        if (p.x >= stX - 4 && p.x <= stX + 20 && tryLand(water.surfaceY - 3)) break;
      }
    }
  }
  for (const lp of runtime.lilypads) lp.dip = Math.max(0, lp.dip - dt * 2.1);

  // Terrain ground spans.
  const groundTop = groundYAt(p.x);
  if (groundTop !== null) {
    if (p.vy >= 0 && sweepCrossedY(prevY, p.y, groundTop, 14, 2)) {
      if (p.vy > 110) {
        const heavy = p.vy > 250;
        p.landTimer = heavy ? 0.16 : 0.11;
        p.scaleX = heavy ? 1.34 : 1.22;
        p.scaleY = heavy ? 0.70 : 0.80;
        const landSurf = surfaceTypeAt(p.x, groundTop, false);
        audio.playLand(landSurf, Math.min(1, p.vy / 300));
        const lc = landSurf === "mud" ? "#5d3b2b" : landSurf === "puddle" ? PAL.waterFoam : PAL.creamPaper;
        spawnLandingPuffs(p.x, groundTop, lc, heavy);
        if (landSurf === "mud") p.dirt = Math.min(1, p.dirt + 0.16);
        if (p.vy > 270) { addShake(0.09, 1.2); buzz(12); }
      }
      p.y = groundTop; p.vy = 0; p.onGround = true; p.airJumps = maxAirJumpsFor(runtime.stats); p.airDashReady = true;
      if (p.diving) {
        p.diving = false;
        addShake(0.16, 2.8);
        spawnLandingPuffs(p.x, groundTop, PAL.goldGlow, true);
        spawnRing(p.x, groundTop, PAL.creamPaper, 28);
        for (const at of runtime.appleTrees) {
          if (Math.abs(at.x + 48 - p.x) < 120) at.shake = 0.45;
        }
      }
    }
  }

  // Global forgiving ledge-grab scramble (catches lip when airborne within 8px X and 2..14px below!).
  if (!p.onGround && !p.inWater && p.vy >= -20 && !runtime.ledgeGrabTimer) {
    const lipDir = moveRight ? 1 : moveLeft ? -1 : 0;
    if (lipDir !== 0) {
      const lipProbeX = p.x + lipDir * 8;
      const lipY = groundYAt(lipProbeX);
      if (lipY !== null && p.y >= lipY + 2 && p.y <= lipY + 14) {
        runtime.ledgeGrabTimer = 0.18;
        runtime.ledgeGrabTarget = { x: lipProbeX + lipDir * 3, y: lipY };
        p.vx = 0;
        p.vy = 0;
        p.dashTimer = 0;
        p.twirlTimer = 0;
        p.facing = lipDir;
        audio.playLand?.("stone", 0.5);
        spawnDust(lipProbeX, lipY + 2, 3, PAL.creamPaper);
        return;
      }
    }
  }

  // Zero-death Course 1 rescues: bobbing florist's canal skiff & sagging conservatory cloth awning!
  if (p.vy >= 0 && p.x >= COURSE_CANAL_SKIFF.x0 - 12 && p.x <= COURSE_CANAL_SKIFF.x1 + 12) {
    const skX = runtime.canalSkiffX ?? 10540;
    const skY = COURSE_CANAL_SKIFF.y + Math.sin(runtime.time * 2.1) * 1.5;
    if (p.x >= skX - 4 && p.x <= skX + COURSE_CANAL_SKIFF.w + 4 && sweepCrossedY(prevY, p.y, skY, 8, 2)) {
      p.y = skY - 2;
      p.vy = 0;
      p.onGround = true;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
    }
  }
  for (const aw of COURSE_AWNINGS) {
    if (p.vy >= 0 && p.x >= aw.x0 - 4 && p.x <= aw.x1 + 4 && sweepCrossedY(prevY, p.y, aw.y, 8, 2)) {
      p.y = aw.y - 2;
      p.vy = aw.bounceVy;
      p.onGround = false;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
      p.scaleX = 0.78; p.scaleY = 1.26;
      if (!runtime.awningSag) runtime.awningSag = {};
      runtime.awningSag[aw.id] = 1.0;
      audio.playLanternBounce?.(1);
      spawnDust(p.x, aw.y + 2, 5, PAL.creamPaper);
      break;
    }
  }
  // Zero-death Course 2 rescues: two taut festival banners sagging 12px and launching Poppy right back up!
  for (const bn of COURSE_BANNERS) {
    if (p.vy >= 0 && p.x >= bn.x0 - 2 && p.x <= bn.x1 + 2 && sweepCrossedY(prevY, p.y, bn.y, 10, 2)) {
      p.y = bn.y - 2;
      p.vy = bn.bounceVy;
      p.onGround = false;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
      p.scaleX = 0.76; p.scaleY = 1.28;
      if (!runtime.bannerSag) runtime.bannerSag = {};
      runtime.bannerSag[bn.id] = 1.0;
      if (!runtime.courseFalls) runtime.courseFalls = { glass_canal: 0, ruin_spires: 0 };
      runtime.courseFalls.ruin_spires += 1;
      audio.playMushroom?.();
      spawnDust(p.x, bn.y + 4, 7, PAL.goldGlow);
      showToast("Caught by the banner.", 1.5);
      break;
    }
  }

  // Shallow wading safety inside Course 1 Glasshouse Lantern Canal (zero fade, zero drowning!).
  const inCanalX = p.x >= 10440 && p.x <= 11060;
  if (inCanalX && groundTop === null && p.y >= COURSE_CANAL_WATER_Y + 4) {
    if (!p.inWater) {
      if (!runtime.courseFalls) runtime.courseFalls = { glass_canal: 0, ruin_spires: 0 };
      runtime.courseFalls.glass_canal += 1;
      spawnSplash(p.x, COURSE_CANAL_WATER_Y, 7);
      audio.playSplash?.();
    }
    p.y = Math.min(COURSE_CANAL_WATER_Y + 8, p.y);
    p.vy = Math.min(0, p.vy);
    p.onGround = true;
    p.airJumps = maxAirJumpsFor(runtime.stats);
    p.airDashReady = true;
  } else if (water && water.mode === "shallow" && p.y >= water.surfaceY + 8) {
    p.y = water.surfaceY + 8; p.vy = 0; p.onGround = true; p.airJumps = maxAirJumpsFor(runtime.stats);
  } else if (water && water.mode === "deep" && p.y >= 262) {
    // Gentle upward buoyancy ensures Poppy never drowns in deep water.
    p.y = 262; p.vy = Math.min(-24, p.vy);
  }
  if (p.y > VIRTUAL_H + 10) {
    const insideCourse = courseAt(p.x);
    if (insideCourse) {
      p.y = insideCourse.id === "glass_canal" ? COURSE_CANAL_WATER_Y : 220;
      p.vy = insideCourse.id === "glass_canal" ? -80 : -260;
      p.airJumps = maxAirJumpsFor(runtime.stats);
      p.airDashReady = true;
    } else {
      damageFromHazard(p.x, "fall");
      return;
    }
  }

  // Bramble thorns: gentle snag freeze + hop free (zero heart KO; 2nd hit within 8s flattens patch 6.0s!).
  if (!runtime.thornPatchState) runtime.thornPatchState = {};
  for (let ti = 0; ti < THORNS.length; ti++) {
    const th = THORNS[ti];
    const tKey = `th-${ti}`;
    const ts = runtime.thornPatchState[tKey] || (runtime.thornPatchState[tKey] = { flattenTimer: 0, lastHitTime: -99 });
    if (ts.flattenTimer > 0) continue;
    const x0 = th.x + 3;
    const x1 = th.x + th.count * 16 - 3;
    if (p.x + 5 > x0 && p.x - 5 < x1 && p.y > th.y + 4 && p.y - (p.crouch ? 16 : 26) < th.y + 16) {
      if (p.invulnTimer <= 0 && !runtime.deathSeq) {
        const hitTwice = (runtime.time - ts.lastHitTime) <= 8.0;
        ts.lastHitTime = runtime.time;
        if (hitTwice) {
          ts.flattenTimer = 6.0;
          showToast("Snagged. Path is clear for a second.", 1.5);
        }
        const pushDir = p.x >= (x0 + x1) * 0.5 ? 1 : -1;
        runtime.hitstop = 0.15;
        p.vx = pushDir * 88;
        p.vy = -118;
        p.onGround = false;
        p.invulnTimer = 0.9;
        p.hurtTimer = 0.2;
        p.airJumps = maxAirJumpsFor(runtime.stats);
        setPoppyMood("ouch", 7, 0.85);
        audio.playThornHit?.();
        spawnDust(p.x, p.y - 8, 7, "#6d4834");
        runtime.stats.thornHits = (runtime.stats.thornHits || 0) + 1;
      }
      break;
    }
  }

  // Physical branching route tracking (walking choice, zero modal quiz buttons!).
  for (const rz of ROUTE_ZONES) {
    if (p.x >= rz.x0 && p.x <= rz.x1) {
      if (rz.route === "highroad" && p.y <= rz.maxY) runtime.stats.routeScore.highroad += dt;
      if (rz.route === "waterside" && p.y >= rz.minY) runtime.stats.routeScore.waterside += dt;
    }
  }

  // 3 Bamboo iron wind-bells -> crisp numbered targets + resonant chime pause before Firefly Chase!
  if (runtime.bellDelayTimer > 0) {
    runtime.bellDelayTimer = Math.max(0, runtime.bellDelayTimer - dt);
    if (runtime.bellDelayTimer === 0 && !runtime.chase.active && !runtime.chaseIntro && !runtime.chase.won) {
      runtime.chaseIntro = { t: 0, letterbox: 0 };
      runtime.chase.x = FIREFLY_CHASE.startX;
      runtime.chase.y = FIREFLY_CHASE.startY;
      addShake(0.32, 3.0);
      buzz([25, 40, 25]);
      spawnBurstPetals(p.x - runtime.camX, p.y - 28, 18);
      showWhisper("All three bells rang. The fireflies woke up.", 3.2);
    }
  }
  for (let bi = 0; bi < runtime.bells.length; bi++) {
    const bell = runtime.bells[bi];
    bell.swing = Math.max(0, bell.swing - dt * 1.4);
    const touchBell = Math.abs(p.x - (bell.x + 8)) < 20 && Math.abs(p.y - 20 - (bell.y + 12)) < 26;
    if (touchBell) {
      if (!bell.rung || (bell.id === "b3" && !runtime.chase.active && !runtime.chase.won && bell.swing <= 0.1)) {
        const newlyRung = !bell.rung;
        bell.rung = true;
        bell.swing = 1.0;
        audio.playBell(bell.note);
        buzz(18);
        spawnRing(bell.x + 8, bell.y + 10, PAL.goldGlow, 28);
        spawnDust(bell.x + 8, bell.y + 10, 10, PAL.goldGlow, "spark", 1.8);
        const totalRung = runtime.bells.filter((b) => b.rung).length;
        if (newlyRung) {
          awardItem("wind_bells", 1, `Wind-bell ${totalRung}/3 rung!`);
          runtime.magicPopups.push({
            x: bell.x + 8,
            y: bell.y - 12,
            text: totalRung === 3 ? "ALL 3 BELLS!" : `BELL ${totalRung}/3!`,
            timer: 1.15,
            maxLife: 1.15,
            color: PAL.goldGlow,
          });
        }
        if (runtime.bells.every((b) => b.rung) && !runtime.chase.active && !runtime.chaseIntro && !runtime.chase.won && !(runtime.bellDelayTimer > 0)) {
          runtime.bellDelayTimer = 0.72;
          spawnRing(bell.x + 8, bell.y + 8, PAL.sakuraLit, 42);
        }
      }
    }
  }
  // 2-Scene Firefly Swarm Chase (Stage 1: Bamboo Canopy Tag -> Stage 2: Jade Pool Hop; zero ground/water clipping!).
  if (runtime.chase.returning) {
    // Graceful glide back west to Bell 3 instead of popping straight off-screen!
    const dx = FIREFLY_CHASE.startX - runtime.chase.x;
    const dy = FIREFLY_CHASE.startY - runtime.chase.y;
    runtime.chase.x += dx * Math.min(1, dt * 2.8);
    runtime.chase.y = Math.max(66, Math.min(168, runtime.chase.y + dy * Math.min(1, dt * 2.8)));
    if (Math.hypot(dx, dy) < 12) {
      runtime.chase.returning = false;
    }
  } else if (runtime.chase.active) {
    runtime.chase.timer -= dt;
    runtime.chase.pulse += dt * 10;
    const stg = runtime.chase.stage || 1;
    const dur = stg === 1 ? (FIREFLY_CHASE.stage1Duration || FIREFLY_CHASE.duration) : (FIREFLY_CHASE.stage2Duration || FIREFLY_CHASE.duration);
    const progress = Math.max(0, Math.min(1, 1 - runtime.chase.timer / dur));
    const sx0 = stg === 1 ? FIREFLY_CHASE.startX : FIREFLY_CHASE.midX;
    const sx1 = stg === 1 ? FIREFLY_CHASE.midX : FIREFLY_CHASE.targetX;
    const surge = Math.pow(progress, 0.85);
    const rawX = sx0 + (sx1 - sx0) * surge + Math.sin(progress * Math.PI * 4) * 8;
    const rawY = (stg === 1 ? 138 : 144) + Math.sin(progress * Math.PI * 3) * 26 - Math.sin(progress * Math.PI) * 14;
    // Strict anti-clip clamp: ALWAYS fly clearly above terrain & water (never underground or inside pool!).
    const ceilFloorY = Math.min(176, (groundYAt(rawX) ?? 214) - 28);
    runtime.chase.x = rawX;
    runtime.chase.y = Math.max(72, Math.min(ceilFloorY, rawY));
    if (Math.random() < 0.72) spawnDust(runtime.chase.x, runtime.chase.y, 1, PAL.goldGlow);
    runtime.chase.buzzCd = (runtime.chase.buzzCd || 0) - dt;
    const urgent = runtime.chase.timer < 2.2;
    if (runtime.chase.buzzCd <= 0) {
      runtime.chase.buzzCd = urgent ? 0.30 : 0.62;
      buzz(urgent ? 22 : 12);
      addShake(urgent ? 0.14 : 0.08, urgent ? 1.8 : 1.0);
    }
    if (stg === 1) {
      if ((progress >= 0.25 && Math.hypot(p.x - runtime.chase.x, p.y - 18 - runtime.chase.y) < 34) || (p.x >= FIREFLY_CHASE.midX - 18 && runtime.chase.timer > 0)) {
        runtime.chase.active = false;
        runtime.chase.won = true;
        runtime.stats.chaseWon = true;
        runtime.cat.awake = true;
        runtime.cat.wakeTimer = 1.4;
        audio.playNoteRing?.(4);
        audio.playPurr();
        addShake(0.18, 2.0);
        buzz([18, 22]);
        setPoppyMood("sparkle", 2, 2.2);
        spawnRing(runtime.chase.x, runtime.chase.y, PAL.goldGlow, 34);
        spawnBurstPetals(runtime.cat.x - runtime.camX, runtime.cat.y - 20, 14);
        awardItem("firefly_jar", 1, "Firefly Lantern Jar!");
        awardFestivalLight(runtime.stats, "fireflies");
        saveProgress();
        showWhisper("Fireflies drifted east toward Bamboo Lane.", 3.6);
      } else if (runtime.chase.timer <= 0) {
        recordMissionFail(runtime.stats, "fireflies");
        runtime.chase.active = false;
        runtime.chase.returning = true;
        showToast("Swarm went back to Bell 3. Ring it to try again.", 2.8);
      }
    } else {
      runtime.chase.colorBounceCd = Math.max(0, (runtime.chase.colorBounceCd || 0) - dt);
      const nodes = runtime.chase.colorNodes || [];
      const curOrder = runtime.chase.colorStep || 0;
      const targetNode = nodes[curOrder] || null;
      if (targetNode) {
        runtime.chase.x = targetNode.x;
        runtime.chase.y = targetNode.baseY + Math.sin(runtime.time * 3.4 + curOrder) * 7;
      }
      const ffGuide = evaluateGuidanceLadder(runtime.stats, "fireflies", 16.0 - runtime.chase.timer, runtime.chase.hintTier || 0);
      runtime.chase.hintTier = ffGuide.tier;
      if (ffGuide.upgraded && ffGuide.line) showWhisper(ffGuide.line, 4.2);

      for (const node of nodes) {
        if (node.tagged) continue;
        const ny = node.baseY + Math.sin(runtime.time * 3.4 + node.idx * 1.4) * 7;
        if (Math.hypot(p.x - node.x, (p.y - 18) - ny) < 32) {
          if (node.idx === curOrder || ffGuide.shouldAssist) {
            node.tagged = true;
            runtime.chase.colorStep = Math.max(curOrder + 1, nodes.filter((n) => n.tagged).length);
            audio.playBell?.(node.idx);
            spawnRing(node.x, ny, node.color, 28);
            runtime.magicPopups.push({ x: node.x, y: ny - 16, text: `${node.label} CHIME!`, timer: 1.0, maxLife: 1.0, color: node.color });
          } else if (runtime.chase.colorBounceCd <= 0) {
            runtime.chase.colorBounceCd = 0.75;
            recordMissionFail(runtime.stats, "fireflies");
            audio.playStoneClack?.(0);
            const needLbl = targetNode ? targetNode.label : "GOLD";
            runtime.magicPopups.push({ x: node.x, y: ny - 16, text: `TAG ${needLbl} FIRST!`, timer: 1.1, maxLife: 1.1, color: targetNode?.color || PAL.goldGlow });
          }
        }
      }

      const allTagged = nodes.length > 0 ? nodes.every((n) => n.tagged) : ((progress >= 0.25 && Math.hypot(p.x - runtime.chase.x, p.y - 18 - runtime.chase.y) < 32) || (p.x >= FIREFLY_CHASE.targetX - 18 && runtime.chase.timer > 0));
      if (allTagged || ffGuide.shouldStorySave) {
        runtime.chase.active = false;
        runtime.chase.won = true;
        runtime.stats.chaseWon = true;
        runtime.fireflyHeart = null;
        runtime.cat.awake = true;
        runtime.cat.wakeTimer = 1.4;
        audio.playPurr();
        addShake(0.18, 2.0);
        buzz([20, 20, 40]);
        setPoppyMood("sparkle", 2, 2.4);
        spawnBurstPetals(runtime.cat.x - runtime.camX, runtime.cat.y - 20, 16);
        awardItem("firefly_jar", 1, "Note 06 unlocked.");
        triggerSignatureMoment(runtime, canvas, {
          id: "fireflies",
          caption: "All three bells rang right. East gate's lit.",
          focusX: p.x,
          focusY: p.y - 20,
          festivalLightId: "fireflies",
          audio,
          triggerCameraZoom,
        });
        showWhisper("All three bells rang. The fireflies drifted east.", 4.6);
      } else if (runtime.chase.timer <= 0) {
        recordMissionFail(runtime.stats, "fireflies");
        runtime.chase.active = false;
        runtime.chase.returning = true;
        showToast("Swarm went back to Bell 3. Order is Gold, Rose, Mint.", 3.2);
      }
    }
  }
  const br04bDone = Boolean(runtime.stats?.memory?.bridgesSeen?.includes?.("BR-04b") || runtime.player.x > 6692);
  if (!runtime.storyBridge && br04bDone && runtime.cat.awake && runtime.cat.x < GIANT_CAT.wokeX) {
    runtime.cat.x = Math.min(GIANT_CAT.wokeX, runtime.cat.x + 28 * dt);
    runtime.cat.wakeTimer = Math.max(0, runtime.cat.wakeTimer - dt);
  }

  // Unified Companion Director: R. stays warmly in purposeful stay zones, never pops/dissolves mid-screen!
  for (const c of runtime.cameos) {
    if (c.id !== "c-rain") continue;
    if (!c.done && !c.active && p.x >= c.triggerX) {
      // Never re-enter c-rain while the bench umbrella duet owns him.
      if (c.id === "c-rain" && runtime.rainMoment) continue;
      c.active = true;
      c.timer = c.duration;
      if (c.id === "c-rain") {
        // Spawn c-rain patiently waiting dry under the willow while still off-screen right (triggerX 7420 -> x 8078).
        c.phase = "stay";
        c.curX = c.x;
        c.curY = groundYAt(c.x) ?? c.y;
        c.facing = -1;
        c.isWalking = false;
        c.umbrellaProg = 1;
      } else {
        c.phase = "enter";
        c.curX = computeCameoSpawnX(c, p.x, runtime.camX, VIRTUAL_W, groundYAt);
        c.curY = groundYAt(c.curX) ?? c.y;
        c.facing = c.x >= c.curX ? 1 : -1;
        c.isWalking = true;
        c.umbrellaProg = 0;
      }
      c.edgeFade = 1;
    }
    if (!c.active) continue;
    if (p.x > LOTUS_ISLAND_RANGE.x1 + 24 && c.curX < runtime.camX - 36) {
      c.active = false;
      c.done = true;
      if (runtime.companionEntity) {
        adoptCompanionAt(runtime.companionEntity, c.curX, c.curY ?? c.y, 1, -1);
      }
      continue;
    }
    stepUnifiedCameo(c, dt, p, runtime.camX, VIRTUAL_W, groundYAt, {
      hasItem: (key) => Boolean(runtime.stats.items[key]),
      onMomentShared: (id) => {
        if (!runtime.stats.memory.sharedMoments) runtime.stats.memory.sharedMoments = [];
        if (!runtime.stats.memory.sharedMoments.includes(id)) runtime.stats.memory.sharedMoments.push(id);
      },
      onMomentSkipped: (id) => {
        if (!runtime.stats.memory.skippedMoments) runtime.stats.memory.skippedMoments = [];
        if (!runtime.stats.memory.skippedMoments.includes(id)) runtime.stats.memory.skippedMoments.push(id);
      },
      onGiftItem: (cameo) => {
        if (!runtime.stats.items[cameo.giftItem]) {
          const niceName = cameo.giftItem === "umbrella_charm"
            ? "Note 07 unlocked."
            : "Note 11 unlocked.";
          awardItem(cameo.giftItem, 1, niceName);
        }
      },
    });
  }

  // Bustling Village Townsfolk: strolling patrols + crisp auto overhead gossip (single closest #speechBubble!).
  for (let vi = 0; vi < VILLAGERS.length; vi++) {
    const v = VILLAGERS[vi];
    const vs = runtime.villagerStates[vi];
    vs.cooldown = Math.max(0, vs.cooldown - dt);
    if (vs.bubbleTimer > 0) vs.bubbleTimer -= dt;
    // Gentle strolling patrol when not actively talking near Poppy!
    const dist = Math.abs(p.x - vs.curX);
    if (v.patrol > 0 && vs.bubbleTimer <= 0 && dist > 38) {
      const nextVx = vs.curX + vs.patrolDir * (v.speed || 16) * dt;
      const gy = groundYAt(nextVx);
      if (Math.abs(nextVx - v.x) <= v.patrol && gy !== null && Math.abs(gy - v.y) <= 4) {
        vs.curX = nextVx;
        vs.facing = vs.patrolDir;
        vs.walking = true;
      } else {
        vs.patrolDir = -vs.patrolDir;
        vs.walking = false;
      }
    } else {
      vs.walking = false;
      vs.facing = p.x < vs.curX ? -1 : 1;
    }
    if (dist < 120 && Math.abs(p.y - v.y) < 58 && vs.cooldown <= 0) {
      vs.lineIdx = (vs.lineIdx + 1) % v.lines.length;
      vs.bubbleText = getMemoryVillagerLine(v.id, runtime.stats.memory, v.lines, vs.lineIdx);
      vs.bubbleTimer = 5.2;
      vs.cooldown = 5.8;
      if (!runtime.stats.heardVillagers.has(v.id)) {
        runtime.stats.heardVillagers.add(v.id);
        audio.playPet();
        saveProgress();
        if (runtime.stats.heardVillagers.size >= VILLAGERS.length && !runtime.stats.townCheersDone) {
          runtime.stats.townCheersDone = true;
          audio.playSidequestDone();
          buzz([18, 22, 34]);
          spawnBurstPetals(p.x - runtime.camX, p.y - 24, 16);
          showToast("Everybody's out along the street tonight.", 4.2);
          saveProgress();
        }
      }
    }
  }

  // Interactive damped-spring flower/reed bending (whips back & sheds pollen on dash-through!).
  for (let i = 0; i < SCATTER.length; i++) {
    const [sxWorld, sy, kind] = SCATTER[i];
    if (kind !== "flower" && kind !== "reed" && kind !== "nightflower") continue;
    const dist = sxWorld + 8 - p.x;
    const gustPush = runtime.gust.state === "blast" && sxWorld >= GUST_ZONE.x0 && sxWorld <= GUST_ZONE.x1 ? -3.2 : 0;
    if (Math.abs(dist) < 18 && Math.abs(p.y - sy) < 18 && Math.abs(p.vx) > 6) {
      const pushDir = dist >= 0 ? 1 : -1;
      runtime.scatterBendVel[i] += pushDir * Math.min(36, Math.abs(p.vx) * 0.32);
      if (Math.abs(p.vx) > 125 && Math.random() < 0.08) {
        spawnDust(sxWorld + 8, sy - 10, 1, kind === "flower" ? PAL.sakuraLit : PAL.goldGlow);
      }
    }
    const force = (gustPush - runtime.scatterBend[i]) * 120 - runtime.scatterBendVel[i] * 8.5;
    runtime.scatterBendVel[i] += force * dt;
    runtime.scatterBend[i] = Math.max(-5.5, Math.min(5.5, runtime.scatterBend[i] + runtime.scatterBendVel[i] * dt));
  }
  // Persistent muddy/wet footprints & puddle ripples decay smoothly.
  for (let i = runtime.footprints.length - 1; i >= 0; i--) {
    const fp = runtime.footprints[i];
    if (!fp) { runtime.footprints.splice(i, 1); continue; }
    fp.life += dt;
    if (fp.life >= fp.maxLife) runtime.footprints.splice(i, 1);
  }
  for (let i = runtime.puddleRipples.length - 1; i >= 0; i--) {
    const rp = runtime.puddleRipples[i];
    if (!rp) { runtime.puddleRipples.splice(i, 1); continue; }
    rp.life += dt;
    if (rp.life >= rp.maxLife) runtime.puddleRipples.splice(i, 1);
  }
  const inQuietFinaleApproach = p.x >= QUIET_SNOW_WALK_X0 && !runtime.stats.finaleShown;
  if (inQuietFinaleApproach) {
    runtime.guideBird = null;
  }
  // Living Guiding Songbird (appears on [G] or after standing still ~3s!) + 6 Working Courier Birds!
  if (!inQuietFinaleApproach && Math.abs(p.vx) < 4 && p.onGround && !runtime.modalOpen && !runtime.opening && !runtime.cutscene && !runtime.indoor && !runtime.skipGame) {
    runtime.idleGuideTimer = (runtime.idleGuideTimer || 0) + dt;
    if (runtime.idleGuideTimer >= 3.2 && !runtime.guideBird) {
      const target = nearestUnopenedLetter();
      if (target && Math.abs(target.x - p.x) > 64) {
        summonGuideBird(target);
      }
      runtime.idleGuideTimer = -9.0;
    }
  } else {
    runtime.idleGuideTimer = Math.max(0, (runtime.idleGuideTimer || 0) - dt * 0.5);
  }
  if (runtime.guideBird) {
    const gb = runtime.guideBird;
    gb.t += dt;
    if (gb.phase === "guide") {
      // Aim up to 200px along the path toward the next letter/goal with a lively bobbing flight curve!
      const dxFull = gb.targetX - p.x;
      const goalX = p.x + Math.max(-200, Math.min(200, dxFull));
      const goalY = Math.max(76, Math.min(182, gb.targetY + Math.sin(gb.t * 4.5) * 6));
      gb.x += (goalX - gb.x) * Math.min(1, dt * 2.4);
      gb.y += (goalY - gb.y) * Math.min(1, dt * 2.8);
      gb.trail.push({ x: gb.x, y: gb.y });
      if (gb.trail.length > 10) gb.trail.shift();
      if (Math.hypot(goalX - gb.x, goalY - gb.y) < 12 || gb.t > 3.2) {
        gb.phase = "circle";
        gb.t = 0;
      }
    } else if (gb.phase === "circle") {
      const dxFull = gb.targetX - p.x;
      const anchorX = p.x + Math.max(-200, Math.min(200, dxFull));
      gb.x = anchorX + Math.cos(gb.t * 3.8) * 14;
      gb.y = Math.max(76, gb.targetY - 6 + Math.sin(gb.t * 7.6) * 5);
      if (gb.t > 4.0 || Math.hypot(p.x - gb.targetX, p.y - gb.targetY) < 42) {
        gb.phase = "leave";
        gb.t = 0;
      }
    } else {
      gb.y -= 58 * dt;
      gb.x += 36 * dt;
      if (gb.y < -16 || gb.t > 2.2) runtime.guideBird = null;
    }
  }
  for (const cb of runtime.courierBirds) {
    cb.t = (cb.t + dt * cb.speed) % 2;
  }
  // Perched tiny birds (stay calm when crouching gently; flush skyward when sprinting near!).
  for (const bd of runtime.perchedBirds) {
    if (bd.state === "sit") {
      bd.hop += dt * 3;
      const d = Math.hypot(p.x - bd.x, p.y - 18 - bd.y);
      if (d < 54 && (!p.crouch || Math.abs(p.vx) > 55)) {
        bd.state = "fly";
        bd.vx = (bd.x >= p.x ? 1 : -1) * (54 + Math.random() * 24);
        bd.vy = -78 - Math.random() * 22;
        audio.playBirdFlush();
        spawnDust(bd.x, bd.y, 3, PAL.cloudLit);
      }
    } else if (bd.state === "fly") {
      bd.x += bd.vx * dt;
      bd.y += bd.vy * dt;
      bd.vy -= 14 * dt;
      if (bd.y < -20 || Math.abs(bd.x - p.x) > 380) {
        bd.state = "gone";
        bd.respawn = 9.0;
      }
    } else {
      bd.respawn -= dt;
      const home = PERCHED_BIRDS.find((pb) => pb.id === bd.id);
      if (bd.respawn <= 0 && home && Math.abs(p.x - home.x) > 150) {
        bd.x = home.x; bd.y = home.y; bd.state = "sit";
      }
    }
  }

  // Secret II trigger: crouch calmly (S) beside willow sanctuary during Act V rainstorm!
  if (p.crouch && runtime.rainAlpha > 0.4 && p.x >= 7968 && p.x <= 8320 && !runtime.stats.secretsFound.has("rainy-bench")) {
    runtime.rainCrouchTimer += dt;
    if (runtime.rainCrouchTimer >= 1.55) {
      runtime.rainCrouchTimer = 0;
      triggerSpecialCutscene("rainy-bench", true);
      return;
    }
  } else {
    runtime.rainCrouchTimer = Math.max(0, runtime.rainCrouchTimer - dt * 0.8);
  }

  // Collectible Task Items (3 Wild Poppies for Note 02, 2 Dusk Dew Crystals for Note 10 - generous 30px pickup!).
  for (const item of TASK_ITEMS) {
    if (runtime.stats.pickedTaskIds.has(item.id)) continue;
    if (Math.hypot(p.x - item.x, p.y - 16 - item.y) < 30) {
      runtime.stats.pickedTaskIds.add(item.id);
      setPoppyMood("happy", 2, 1.3);
      buzz(14);
      spawnRing(item.x, item.y, item.kind === "poppy" ? PAL.poppyRed : PAL.waterBright, 20);
      spawnDust(item.x, item.y, 7, item.kind === "poppy" ? PAL.goldGlow : PAL.waterFoam, "spark", 2);
      spawnBurstPetals(item.x - runtime.camX, item.y, 7);
      if (item.kind === "poppy") {
        triggerOverheadItemHold(runtime.microAnim, "poppy", item.label);
        awardItem("poppies", 1, `Picked ${item.label}`);
      } else {
        triggerOverheadItemHold(runtime.microAnim, "crystal", item.label);
        awardItem("dusk_crystals", 1, `Found ${item.label}`);
      }
    }
  }

  // Collectible Sidequest Pickups (R.'s Trail Notes, Firefly Mint Leaves, Golden Wish Ribbons!).
  for (const sqp of SIDEQUEST_PICKUPS) {
    if (runtime.stats.pickedSideIds.has(sqp.id)) continue;
    if (Math.hypot(p.x - sqp.x, p.y - 16 - sqp.y) < 22) {
      runtime.stats.pickedSideIds.add(sqp.id);
      audio.playItemPickup();
      buzz(12);
      spawnBurstPetals(sqp.x - runtime.camX, sqp.y, 7);
      triggerOverheadItemHold(runtime.microAnim, sqp.kind, sqp.label);
      if (sqp.kind === "postcard") runtime.stats.postcards += 1;
      else if (sqp.kind === "mint") runtime.stats.mintLeaves += 1;
      else if (sqp.kind === "ribbon") {
        runtime.stats.wishRibbons += 1;
        if (runtime.stats.wishRibbons >= 3 && !runtime.stats.sidequestsDone.has("sq-lanterns")) {
          completeSidequest("sq-lanterns", "Stargazer Halo");
        }
      }
      saveProgress();
      if (sqp.noteLine) {
        showWhisper(sqp.noteLine, 4.4);
      } else {
        showToast(`Found ${sqp.label}`, 2.4);
      }
    }
  }

  // Lanterns, Memory Stars, Letters, Polaroids.
  for (const lantern of runtime.lanterns) {
    if (!lantern.lit && Math.abs(p.x - (lantern.x + 12)) < 22 && Math.abs(p.y - lantern.y) < 38) lightLantern(lantern);
  }
  for (const ms of MEMORY_STARS) {
    if (!runtime.stats.memoryIds.has(ms.id) && Math.hypot(p.x - ms.x, p.y - 18 - ms.y) < 18) {
      runtime.stats.memoryIds.add(ms.id);
      setPoppyMood("sparkle", 2, 1.8);
      audio.playLetterOpen(); buzz(16);
      spawnBurstPetals(ms.x - runtime.camX, ms.y, 8);
      saveProgress(); syncHeaderCounters();
      showWhisper(ms.line, 4.0);
      if (runtime.stats.memoryIds.size >= MEMORY_STARS.length && !runtime.stats.secretsFound.has("starlight-echo")) {
        triggerSpecialCutscene("starlight-echo", true);
        return;
      }
    }
  }
  // Auto-pick unlocked letters on touch (zero mid-jump freeze) + 6.5s lingering [E] to read when grounded.
  if (runtime.lingeringLetter) {
    runtime.lingeringLetter.timer -= dt;
    if (runtime.lingeringLetter.timer <= 0) runtime.lingeringLetter = null;
  }
  if (runtime.lingeringPolaroid) {
    runtime.lingeringPolaroid.timer -= dt;
    if (runtime.lingeringPolaroid.timer <= 0) runtime.lingeringPolaroid = null;
  }
  for (const letter of LETTERS) {
    if (!runtime.stats.foundIds.has(letter.id)) {
      const dist = Math.hypot(p.x - (letter.x + 10), p.y - 20 - (letter.y + 8));
      if (dist < 32 && !runtime.modalOpen && !runtime.opening && !(letter.id === LETTERS[0].id && runtime.noteEscape?.active) && !isLetter12Gated(letter)) {
        const taskState = evalLetterTask(letter, runtime.stats, runtime);
        if (taskState.unlocked) {
          collectLetterQuietly(letter);
        } else if (runtime.lockNoticeCd <= 0) {
          runtime.lockNoticeCd = 2.6;
          audio.playLocked();
          showToast(`Sealed: ${taskState.text}`, 2.6);
        }
      }
      if (p.x > letter.x + 220 && !runtime.stats.skippedIds.has(letter.id)) {
        runtime.stats.skippedIds.add(letter.id);
        setPoppyMood("look_back", 5, 1.2);
      }
    }
  }
  for (const slot of POLAROID_PICKUPS) {
    if (!runtime.stats.polaroidIds.has(slot.id) && Math.hypot(p.x - (slot.x + 10), p.y - 20 - (slot.y + 8)) < 22) {
      collectPolaroidQuietly(slot);
    }
  }

  const nextBiome = biomeAt(p.x);
  if (nextBiome.id !== runtime.lastBiomeId) {
    runtime.lastBiomeId = nextBiome.id;
    showWhisper(nextBiome.whisper, 4.4);
  }
  // Smooth continuous seasonal crossfade weights, tint RGB+alpha interpolation, & poetic season transition sweep!
  const targetSeason = seasonAt(p.x);
  runtime.seasonWeights = computeSeasonWeights(p.x);
  const w = runtime.seasonWeights;
  const targetTint = [0, 0, 0, 0];
  for (const sn of SEASONS) {
    const wt = w[sn.id] || 0;
    for (let k = 0; k < 4; k++) targetTint[k] += sn.tint[k] * wt;
  }
  for (let k = 0; k < 4; k++) {
    runtime.seasonTint[k] += (targetTint[k] - runtime.seasonTint[k]) * Math.min(1, dt * 2.2);
  }
  if (targetSeason.id !== runtime.lastSeasonId) {
    runtime.lastSeasonId = targetSeason.id;
    triggerSeasonTransition(targetSeason, false);
  }
  if (p.x >= QUIET_SNOW_WALK_X0 && runtime.dogBoss?.defeated && !runtime.stats.memory?.barkusBefriended) {
    // Anyone who beats Barkus automatically keeps him at the Wishing Tree & Forever Pier (even if they walked past the extra treat button!).
    runtime.stats.memory.barkusBefriended = true;
    showToast("Barkus trotted right over to join you both!", 3.2);
    saveProgress();
  }
  if (p.x >= SHRINE_FINALE_X && (runtime.dogBoss?.defeated || runtime.stats.memory?.barkusBefriended) && !runtime.stats.finaleShown && !runtime.stats.finaleDismissed && !runtime.modalOpen) {
    startEndingCutscene();
  }

  // Step 90s Pacing Director, Lantern Carry, Scarab Jars, Umbrella Echo, Bamboo Whisper Stealth, Note 01 Escape & Bench Habit!
  if (runtime.raccoonTimer > 0) runtime.raccoonTimer -= dt;
  if (runtime.mountainEyeTimer > 0) runtime.mountainEyeTimer -= dt;
  const paceBeat = inQuietFinaleApproach
    ? null
    : stepPacingDirector(runtime.pacing, dt, {
      paused: runtime.modalOpen || runtime.drawerOpen || Boolean(runtime.opening) || Boolean(runtime.cutscene),
      playerX: p.x,
      memory: runtime.stats.memory,
    });
  if (paceBeat && runtime.toastTimer <= 0) {
    showToast(paceBeat.toast, 3.2);
  }
  const lcEvent = stepLanternCarry(runtime.lanternCarry, dt, p);
  if (lcEvent === "dropped") {
    audio.playStoneClack?.(0);
    showToast("Lantern went out. Pick another one up at the post.", 3.2);
  } else if (lcEvent === "delivered") {
    runtime.stats.memory.lanternCarryDone = true;
    saveProgress();
    audio.playSidequestDone();
    spawnBurstPetals(p.x - runtime.camX, p.y - 24, 14);
    showToast("Made it across with the lantern.", 3.2);
  }
  for (const sj of runtime.scarabJars) {
    const targetTilt = (!sj.lit && Math.abs(p.x - sj.x) < 16 && Math.abs(p.y - sj.y) < 16 && Math.abs(p.vx) > 8)
      ? Math.sign(p.vx) * 0.16
      : 0;
    sj.tilt = (sj.tilt || 0) + (targetTilt - (sj.tilt || 0)) * Math.min(1, dt * 10);
    if (!sj.lit && Math.abs(p.x - sj.x) < 16 && Math.abs(p.y - sj.y) < 16 && Math.abs(p.vx) > 8) {
      sj.x += Math.sign(p.vx) * 52 * dt;
      if (Math.random() < 0.35) spawnDust(sj.x - Math.sign(p.vx) * 6, sj.y - 1, 1, PAL.cloudLit);
      if (Math.abs(sj.x - sj.targetX) < 10) {
        sj.x = sj.targetX;
        sj.lit = true;
        sj.tilt = 0;
        audio.playPedestal?.(2);
        spawnRing(sj.x, sj.y - 8, PAL.goldGlow, 24);
        showToast("Jar set in place.", 2.2);
      }
    }
  }
  const rainHit = stepRainNotes(runtime.rainNotes, runtime.umbrellaSockets, dt, p, runtime.umbrellaTilt || 0);
  if (rainHit?.kind === "bounce") {
    runtime.stats.memory.umbrellaNotesHit += 1;
    // Spring-dip impulse on Poppy's umbrella dome when bouncing a rain note.
    runtime.umbrellaDipVel = (runtime.umbrellaDipVel || 0) + 52;
    audio.playPedestal?.(rainHit.note);
    spawnRing(rainHit.x, rainHit.y, PAL.goldGlow, 16);
  } else if (rainHit?.kind === "socket") {
    audio.playSidequestDone();
    spawnBurstPetals(rainHit.socket.x - runtime.camX, rainHit.socket.y, 12);
    if (runtime.umbrellaSockets.every((s) => s.lit)) {
      runtime.stats.memory.umbrellaEchoDone = true;
      saveProgress();
      showToast("All three rain chimes lit.", 3.2);
    }
  }
  if (p.x >= 5400 && p.x < 7200) {
    const rawNoise = p.crouch ? 0.14 : Math.min(1, Math.abs(p.vx) / 145);
    runtime.noiseLevel = (runtime.noiseLevel || 0) + (rawNoise - (runtime.noiseLevel || 0)) * Math.min(1, dt * 6);
    if (runtime.noiseLevel < 0.25) {
      for (const ws of WHISPER_SECRETS) {
        if (Math.abs(p.x - ws.x) < 42 && (runtime.autoCooldowns["ws-" + ws.x] || 0) <= 0) {
          runtime.autoCooldowns["ws-" + ws.x] = 20;
          showWhisper(ws.text, 4.2);
        }
      }
    }
  }
  // Step live turbulent valley wind field & autonomous Windmill Ridge festival kites!
  stepWindField(runtime.windField, dt, runtime.player.x);
  if (Array.isArray(runtime.ridgeKites) && Math.abs(runtime.player.x - 2360) < 900) {
    for (const rk of runtime.ridgeKites) {
      stepKiteEntity(rk, dt, runtime.windField, runtime.time);
    }
  }

  // Persistent grounded Opening R. staying beside mailbox after Letter 01 blows away!
  if (runtime.openingHost?.active) {
    const oh = runtime.openingHost;
    oh.lineTimer = Math.max(0, (oh.lineTimer || 0) - dt);
    oh.waveTimer = Math.max(0, (oh.waveTimer || 0) - dt);
    if (oh.reactOffset > 0 || oh.reactVy < 0) {
      oh.reactVy += 520 * dt;
      oh.reactOffset = Math.max(0, oh.reactOffset - oh.reactVy * dt);
      if (oh.reactOffset <= 0) { oh.reactOffset = 0; oh.reactVy = 0; }
    }
    const prevHostX = oh.x;
    if (oh.phase !== "exit") {
      oh.facing = runtime.player.x >= oh.x ? 1 : -1;
      if (runtime.player.x > 225) {
        // Hand seamlessly to persistent companionEntity right as Poppy starts moving east (never leaves R. behind!).
        oh.phase = "exit";
      } else if (runtime.player.x > 205 && oh.lineTimer <= 0 && oh.waveTimer <= 0) {
        oh.waveTimer = 2.0;
        oh.line = "Come on, it blew east. I'll be right behind you.";
        oh.lineTimer = 2.4;
      }
    } else {
      const nextHostX = oh.x + 168 * dt;
      const hitWaterEdge = groundYAt(nextHostX) === null || groundYAt(nextHostX + 12) === null;
      if (hitWaterEdge || runtime.player.x > 400 || oh.x > 398) {
        const handoffX = hitWaterEdge ? oh.x : Math.min(398, oh.x);
        adoptCompanionAt(runtime.companionEntity, handoffX, groundYAt(handoffX) ?? oh.y, 1);
        runtime.companionEntity.dirt = oh.dirt || 0;
        runtime.companionEntity.wetness = oh.wetness || 0;
        oh.active = false;
      } else {
        oh.facing = 1;
        oh.x = nextHostX;
      }
    }
    const hostFloor = groundYAt(oh.x);
    if (hostFloor !== null) oh.y = hostFloor;
    oh.speed = dt > 0 ? Math.abs(oh.x - prevHostX) / dt : 0;
    if (oh.speed > 4) oh.walkPhase = (oh.walkPhase || 0) + (oh.speed / 14) * dt;
    stepHeroWeather(oh, dt, oh.speed);
  }

  // Persistent valley-wide player-style companion entity (R.): vaults red spikes, leaps gaps, waits at mission gates!
  const insideLotusIsland = runtime.player.x >= LOTUS_ISLAND_RANGE.x0 && runtime.player.x <= LOTUS_ISLAND_RANGE.x1;
  const cRainActive = Boolean(runtime.cameos?.some((c) => c.id === "c-rain" && c.active));
  const cRainOwnsHero = cRainActive && (
    runtime.player.x >= LOTUS_ISLAND_RANGE.x0
    || !runtime.companionEntity?.active
    || runtime.companionEntity.x < runtime.camX - 24
  );
  const coopShownHero = isAnyCoopMomentShowingHero(runtime.coopMoments, runtime.player);
  const isDogBossOwningHero = Boolean(
    runtime.dogBoss
    && !runtime.stats?.finaleShown
    && runtime.coopMoments?.handHold?.zone !== "pier"
    && (
      runtime.dogBoss.active
      || (runtime.dogBoss.defeated && runtime.player.x >= DOG_ARENA.x0 - 80 && runtime.player.x <= DOG_ARENA.x1 + 130)
    )
  );
  const isPassiveBossOwningHero = Boolean(runtime.boss?.active && !runtime.boss?.defeated);
  const companionBusyElsewhere = Boolean(
    runtime.deathSeq || runtime.craftScene || runtime.opening || runtime.openingHost?.active || runtime.rainMoment || runtime.letter12Scene
    || runtime.chaseIntro || runtime.specialCutscene || runtime.activeChapter || runtime.chapterTransition
    || runtime.rainDance?.active || runtime.storyBridge || runtime.cutscene
    || isDogBossOwningHero
    || runtime.stoneDuel?.active
    || coopShownHero
    || isPassiveBossOwningHero
    || insideLotusIsland
    || cRainOwnsHero
  );
  // Keep companionEntity silently mirrored to active setpiece R. so handoff is instantaneous with zero dual clones!
  if (coopShownHero && runtime.companionEntity) {
    runtime.companionEntity.x = coopShownHero.x;
    runtime.companionEntity.y = coopShownHero.y;
    runtime.companionEntity.side = coopShownHero.x >= runtime.player.x ? 1 : -1;
  } else if (isPassiveBossOwningHero && runtime.companionEntity) {
    runtime.companionEntity.x = runtime.boss.heroX;
    runtime.companionEntity.y = runtime.boss.heroY ?? 192;
    runtime.companionEntity.active = true;
  } else if (isDogBossOwningHero && runtime.companionEntity) {
    runtime.companionEntity.x = runtime.dogBoss.heroX;
    runtime.companionEntity.y = DOG_ARENA.groundY;
    runtime.companionEntity.active = true;
  } else if (!isDogBossOwningHero && runtime.dogBoss && !runtime.dogBoss.active && !runtime.dogBoss.defeated && runtime.companionEntity?.active) {
    runtime.dogBoss.heroX = runtime.companionEntity.x;
  }
  if (!companionBusyElsewhere && runtime.companionEntity) {
    if (!runtime.companionEntity.active && runtime.player.x > 640) {
      // Enter strictly from off the left edge of the camera on dry land (never pop in visibly behind Poppy!).
      const edgeX = Math.round(runtime.camX - 30);
      if (edgeX >= 626 && groundYAt(edgeX) !== null) {
        adoptCompanionAt(runtime.companionEntity, edgeX, groundYAt(edgeX), 1, -1);
      }
    }
    if (runtime.companionEntity.active) {
      stepCompanionEntity(
        runtime.companionEntity,
        dt,
        runtime.player,
        groundYAt,
        THORNS,
        runtime.windField,
        runtime.time,
        (gateId) => Boolean(
          runtime.stats.memory?.festivalLights?.includes(gateId)
          || (gateId === "tower" && isCoreChapterCleared("tower"))
          || (gateId === "ice" && isCoreChapterCleared("ice"))
        ),
        spawnDust,
        runtime.camX,
        VIRTUAL_W,
        {
          waterZoneAt,
          staticPlatforms: STATIC_PLATFORMS,
          movingPlatforms: runtime.moving,
          lilypads: LILYPADS,
        }
      );
      stepHeroWeather(runtime.companionEntity, dt, Math.abs(runtime.companionEntity.vx || 0));
      // Guarantee Wishing Ribbon gift unlocks reliably when walking with R. into Twilight Ruins!
      if (!runtime.stats.items.wishing_ribbon && runtime.player.x >= 12760 && Math.abs(runtime.player.x - runtime.companionEntity.x) < 120) {
        awardItem("wishing_ribbon", 1, "Note 11 unlocked.");
      }
      // Non-blocking walk-and-talk banter + firefly cluster in the 3 quietest stretches.
      if (!runtime.storyBridge && !runtime.modalOpen && !runtime.opening && !runtime.cutscene && !runtime.specialCutscene) {
        const currentIous = (runtime.stats.items?.pond_charm || 0) > 0 ? 3 : 2;
        const WALK_BANTERS = [
          {
            id: "wb-orchard",
            x: 5040,
            sparkColor: "#fad672",
            first: { who: "hero", text: "Not one broken barrel. I'm taking full credit." },
            second: { who: "poppy", text: "You literally closed your eyes on that last bump." },
          },
          {
            id: "wb-glasshouse",
            x: 9460,
            sparkColor: "#f7b267",
            first: { who: "poppy", text: "Smells like sugar and apples down there. We're stopping." },
            second: {
              who: "hero",
              text: currentIous >= 3
                ? "Market's right there. Please stop winning IOUs off me."
                : "Market's right there. Go easy on my wallet.",
            },
          },
          {
            id: "wb-ruins",
            x: 11760,
            sparkColor: "#c9ebf2",
            first: { who: "hero", text: "Getting cold up here. Want my jacket?" },
            second: { who: "poppy", text: "I'm good. Just don't walk too far ahead." },
          },
        ];
        for (const wb of WALK_BANTERS) {
          if (!runtime.walkBantersSeen.has(wb.id) && Math.abs(runtime.player.x - wb.x) < 44) {
            runtime.walkBantersSeen.add(wb.id);
            runtime.walkBanterState = { t: 0, first: wb.first, second: wb.second };
            audio.playNoteRing?.(2);
            for (let si = 0; si < 8; si++) {
              runtime.dust.push({
                x: wb.x + (Math.random() - 0.5) * 44,
                y: runtime.player.y - 10 - Math.random() * 14,
                vx: (Math.random() - 0.5) * 14,
                vy: -16 - Math.random() * 8,
                life: 0,
                maxLife: 2.2,
                color: wb.sparkColor,
                kind: "spark",
                size: 2,
              });
            }
            break;
          }
        }
        if (runtime.walkBanterState) {
          runtime.walkBanterState.t += dt;
          const wbs = runtime.walkBanterState;
          const activeLine = wbs.t < 2.6 ? wbs.first : (wbs.t >= 2.7 && wbs.t < 5.3 ? wbs.second : null);
          if (activeLine && activeLine.who === "hero") {
            runtime.companionEntity.waitLine = activeLine.text;
            runtime.companionEntity.waitLineTimer = 0.2;
          }
          if (wbs.t >= 5.3) runtime.walkBanterState = null;
        }
      }
    }
  }

  if (runtime.noteEscape) {
    const ne = runtime.noteEscape;
    if (ne.active) {
      stepWindLetterEntity(ne, dt, runtime.windField, groundYAt, p, runtime.time, {
        onBreezeBuild: (letter) => {
          for (let gi = 0; gi < 3; gi++) {
            runtime.windRibbons.push({
              x: letter.startX - 72 + gi * 22,
              y: 162 + gi * 12,
              dir: 1,
              span: 52 + gi * 10,
              amp: 3 + (gi % 2) * 2,
              phase: gi * 0.8,
              life: 0,
              maxLife: 1.9,
            });
          }
          spawnBurstPetals(letter.startX - runtime.camX, letter.startY, 8);
        },
        onSnatch: (letter) => {
          audio.playWind?.();
          setPoppyMood("surprised", 0, 2.0);
          spawnRing(letter.startX, letter.startY, PAL.goldGlow, 26);
          spawnBurstPetals(letter.startX - runtime.camX, letter.startY, 18);
          for (let gi = 0; gi < 5; gi++) {
            runtime.windRibbons.push({
              x: letter.startX - 58 + gi * 24,
              y: 122 + gi * 16,
              dir: 1,
              span: 68 + gi * 12,
              amp: 5 + (gi % 2) * 3,
              phase: gi * 0.7,
              life: 0,
              maxLife: 2.8,
            });
          }
          // Startled reaction from R. right beside Poppy - he STAYS here instead of vanishing!
          if (runtime.openingHost?.active) {
            runtime.openingHost.reactVy = -112;
            runtime.openingHost.facing = 1;
            runtime.openingHost.phase = "wave";
            runtime.openingHost.line = "Oh come on, the wind just grabbed it.";
            runtime.openingHost.lineTimer = 4.2;
          }
          showToast("A gust took Note 01. Run east to catch it.", 3.6);
        },
        onDodge: (letter) => {
          audio.playWind?.();
          spawnRing(letter.x, letter.y, PAL.creamPaper, 22);
          spawnBurstPetals(letter.x - runtime.camX, letter.y, 10);
          runtime.magicPopups.push({
            x: letter.x,
            y: letter.y - 18,
            text: letter.teasesLeft === 1 ? "WHOOSH! JUMP!" : (window.matchMedia?.("(pointer: coarse)")?.matches ? "DASH! (B)" : "DASH! [SHIFT]"),
            timer: 1.0,
            maxLife: 1.0,
            color: PAL.goldGlow,
          });
        },
        onCrossBrook: (letter) => {
          audio.playWind?.();
          spawnRing(letter.x, letter.y, PAL.goldGlow, 28);
          spawnBurstPetals(letter.x - runtime.camX, letter.y, 14);
          runtime.magicPopups.push({ x: letter.x, y: letter.y - 18, text: "ACROSS BROOK ->", timer: 1.4, maxLife: 1.4, color: PAL.goldGlow });
          showToast("Note 01 blew across the brook. Catch it on the east bank.", 3.6);
        },
        onCrowCaw: (letter) => {
          audio.playBirdFlush?.();
          runtime.magicPopups.push({ x: letter.x, y: letter.y - 22, text: "JUMP NOW!", timer: 0.85, maxLife: 0.85, color: PAL.goldGlow });
        },
      });
      if (ne.t > 1.0 && Math.random() < 0.34) spawnDust(ne.x, ne.y, 1, PAL.goldGlow, "spark", 1);
      if (ne.stage === 2 && Math.hypot(p.x - ne.x, p.y - 20 - ne.y) < 38) {
        ne.active = false;
        ne.caughtOpenTimer = 0.42;
        runtime.hitstop = 0.055;
        runtime.stats.memory.openingNoteCaught = true;
        audio.playLetterOpen();
        setPoppyMood("sparkle", 0, 1.4);
        spawnRing(ne.x, ne.y, PAL.goldGlow, 28);
        spawnBurstPetals(ne.x - runtime.camX, ne.y, 18);
        triggerSignatureMoment(runtime, canvas, {
          id: "note01",
          caption: "First note caught.",
          focusX: ne.x,
          focusY: ne.y,
          audio,
          triggerCameraZoom,
        });
        saveProgress();
        showToast("Caught Note 01.", 1.6);
      }
    } else if (ne.caughtOpenTimer > 0) {
      ne.caughtOpenTimer -= dt;
      if (ne.caughtOpenTimer <= 0) {
        runtime.noteEscape = null;
        if (!runtime.modalOpen) collectLetterQuietly(LETTERS[0]);
      }
    }
  }
  if (p.crouch && p.onGround && !p.inWater) {
    for (const [bx, by, bk] of SCATTER) {
      if (bk === "bench" && Math.abs(p.x - (bx + 16)) < 16 && Math.abs(p.y - by) < 10 && (runtime.autoCooldowns["bench-" + bx] || 0) <= 0) {
        runtime.autoCooldowns["bench-" + bx] = 16;
        runtime.stats.memory.benchesSat += 1;
        saveProgress();
        if (runtime.stats.memory.benchesSat === 3) {
          showToast("Dry cushions on the next benches.", 3.4);
        } else {
          showToast(`Rested a second (${runtime.stats.memory.benchesSat}/3 benches)`, 1.6);
        }
      }
    }
  }
  if (!runtime.stats.memory.seenBiomes.includes(nextBiome.id)) {
    runtime.stats.memory.seenBiomes.push(nextBiome.id);
    const sig = `${runtime.stats.style.dress}-${runtime.stats.style.hair}`;
    runtime.stats.memory.outfitBiomeLocks.push(sig);
    if (sig !== "cream-walnut" && runtime.stats.memory.outfitBiomeLocks.length >= 2 && !runtime.stats.memory.wantedPosterShown) {
      const lastTwo = runtime.stats.memory.outfitBiomeLocks.slice(-2);
      if (lastTwo[0] === lastTwo[1]) {
        runtime.stats.memory.wantedPosterShown = true;
        saveProgress();
        showToast("There's a drawing of you by the arch now.", 3.2);
      }
    }
  }

  // Final end-of-tick physics safety guard (finite coordinates, clamped speed, buried-ground recovery!).
  if (!runtime.deathSeq && !runtime.storyBridge && !runtime.cutscene && !runtime.activeChapter && !runtime.indoor) {
    enforceActorInvariants(
      p,
      { minX: 20, maxX: WORLD_WIDTH - 28, minY: -80, maxY: 310, maxAbsVx: 460, maxAbsVy: 560 },
      groundYAt,
      runtime.checkpoint || { x: 152, y: 208 },
      runtime.physicsGuardStats
    );
  }
  // Smooth crouch-peek dip + sprint speed-lookahead & cumulative parallax surge!
  const crouchGoal = p.crouch && p.onGround ? 1 : 0;
  runtime.crouchCam += (crouchGoal - runtime.crouchCam) * (1 - Math.exp(-dt * 8.5));
  const speedNorm = Math.min(1, Math.max(0, (Math.abs(p.vx) - 65) / 110));
  const sprintGoal = p.dashTimer > 0 ? 1.25 : (p.slideTimer || 0) > 0 ? 1.1 : speedNorm;
  runtime.sprintCam += (sprintGoal - runtime.sprintCam) * (1 - Math.exp(-dt * 6.5));
  if (runtime.sprintCam > 0.08) {
    runtime.parallaxDrift += p.vx * dt * runtime.sprintCam * 0.095;
  }
  const desiredLead = p.facing * (24 + runtime.sprintCam * 28);
  runtime.camLeadX = (runtime.camLeadX || 0) + (desiredLead - (runtime.camLeadX || 0)) * (1 - Math.exp(-dt * 4.2));
  if (runtime.camPeek && runtime.camPeek.timer > 0) {
    runtime.camPeek.timer = Math.max(0, runtime.camPeek.timer - dt);
    if (Math.abs(p.vx) > 95) runtime.camPeek.timer = 0;
  }
  const peekCamX = runtime.camPeek && runtime.camPeek.timer > 0 ? runtime.camPeek.x : null;
  const escCamX = runtime.noteEscape?.active && (runtime.noteEscape.t < 5.3 || (runtime.noteEscape.stage === 2 && (runtime.noteEscape.s2T || 0) < 2.6))
    ? runtime.noteEscape.x
    : runtime.chase.active
      ? (p.x * 0.65 + runtime.chase.x * 0.35)
      : peekCamX;
  // Automatic bezel-safe camera bias when spanning 2 side-by-side monitors (keeps Poppy off the physical center seam!).
  const dualMonitor = document.body?.dataset?.dualMonitor === "1";
  const camBias = dualMonitor ? 0.30 : 0.40;
  const focusX = escCamX !== null ? (p.x * 0.42 + escCamX * 0.58) : p.x;
  const targetCam = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, focusX - VIRTUAL_W * camBias + runtime.camLeadX));
  runtime.camX += (targetCam - runtime.camX) * (1 - Math.exp(-dt * (escCamX !== null ? 3.8 : 6.8 + runtime.sprintCam * 2.2)));

  // Autonomous Bunny AI Brains (rest, graze, groom, wander, curious toward crouched Poppy, startled flee, friendly follow + real hop gravity!)
  for (const b of runtime.bunnies) {
    stepBunnyBrain(b, dt, p, groundYAt, THORNS);
  }

  // Autonomous Lilypad Frog AI Brains (blink, spontaneous croak ripples, tiny hops, startled splash leap, swim return!)
  for (const fr of runtime.frogs) {
    const pad = LILYPADS[fr.padIdx];
    const didCroak = stepFrogBrain(fr, pad, dt, p, runtime.time);
    if (didCroak && Math.abs(p.x - fr.x) < 280) {
      runtime.ripples.push({ x: fr.x, y: pad.y + 4, life: 0, maxLife: 0.72 });
    }
    if (fr.state === "leap" && fr.y > 218) {
      spawnSplash(fr.x, 214, 4);
      fr.state = "gone";
      fr.respawnTimer = 2.5;
    }
  }

  // Swooping pixel butterflies (land gently on Poppy's bow if she stands still 2.8s!).
  const canLand = p.onGround && !p.crouch && !p.inWater && Math.abs(p.vx) < 3 && p.idleTime > 2.8;
  let hasBowButterfly = false;
  for (const bf of runtime.butterflies) {
    bf.phase += dt * 5.2;
    const dist = Math.abs(bf.homeX - p.x);
    if (canLand && !hasBowButterfly && dist < 140) {
      hasBowButterfly = true;
      const bowX = p.x - p.facing * 4;
      const bowY = p.y - 38;
      bf.x += (bowX - bf.x) * Math.min(1, dt * 4.5);
      bf.y += (bowY - bf.y) * Math.min(1, dt * 4.5);
      if (!bf.landed && Math.hypot(bf.x - bowX, bf.y - bowY) < 4) {
        bf.landed = true;
        audio.playButterfly(); buzz(10);
        setPoppyMood("soft_smile", 2, 1.4);
      }
    } else {
      bf.landed = false;
      const tx = bf.homeX + Math.sin(runtime.time * 0.9 + bf.phase * 0.1) * 34;
      const ty = bf.homeY + Math.cos(runtime.time * 1.6 + bf.phase * 0.2) * 14;
      bf.x += (tx - bf.x) * Math.min(1, dt * 2.5);
      bf.y += (ty - bf.y) * Math.min(1, dt * 2.5);
    }
  }

  // Koi, swallows, wind ribbons, petals, dust, ripples, sky lanterns, confetti.
  for (const k of runtime.koiFish) {
    if (!k.active) {
      k.timer -= dt;
      if (k.timer <= 0) {
        k.active = true; k.x = k.homeX + (Math.random() - 0.5) * k.span; k.dir = Math.random() < 0.5 ? 1 : -1;
        k.y = k.surfaceY + 2; k.vy = -66 - Math.random() * 14;
        spawnSplash(k.x, k.surfaceY, 4);
      }
    } else {
      k.x += k.dir * 32 * dt; k.vy += 215 * dt; k.y += k.vy * dt;
      if (k.y > k.surfaceY + 8) { k.active = false; k.timer = 2.4 + Math.random() * 3.0; spawnSplash(k.x, k.surfaceY, 5); }
    }
  }
  for (const s of runtime.swallows) { s.x = (s.x + s.speed * dt) % (VIRTUAL_W + 40); s.phase += dt * 7; }
  for (let i = runtime.windRibbons.length - 1; i >= 0; i--) {
    const w = runtime.windRibbons[i];
    if (!w) { runtime.windRibbons.splice(i, 1); continue; }
    w.life += dt; w.x += w.dir * 130 * dt; w.y += w.verticalPull * dt * 0.35;
    if (w.life >= w.maxLife) runtime.windRibbons.splice(i, 1);
  }
  for (let i = runtime.petals.length - 1; i >= 0; i--) {
    const pt = runtime.petals[i];
    if (!pt) { runtime.petals.splice(i, 1); continue; }
    pt.phase += dt * 2.2;
    const extraWind = runtime.gust.state === "blast" && nearGust ? -105 : 0;
    pt.x += (pt.vx + extraWind + Math.sin(pt.phase) * 9) * dt;
    pt.y += pt.vy * dt;
    if (pt.transient) { pt.life += dt; if (pt.life > 1.05) runtime.petals.splice(i, 1); }
    else {
      pt.vx += (12 - pt.vx) * Math.min(1, dt * 0.9);
      if (pt.x > VIRTUAL_W) pt.x -= VIRTUAL_W;
      if (pt.x < 0) pt.x += VIRTUAL_W;
      if (pt.y > VIRTUAL_H) { pt.y = -4; pt.x = Math.random() * VIRTUAL_W; }
    }
  }
  // Step live couple/world micro-animations, Firefly Couple Heart, Hero Lantern Flight & 14 Story Bridges!
  stepMicroAnimations(runtime.microAnim, dt, runtime, audio);
  if (runtime.fireflyHeart) {
    runtime.fireflyHeart.t += dt;
    if (runtime.fireflyHeart.t >= runtime.fireflyHeart.maxT) runtime.fireflyHeart = null;
  }
  if (runtime.heroLanternFlight) {
    runtime.heroLanternFlight.t += dt;
    runtime.heroLanternFlight.y -= 13.5 * dt;
    runtime.heroLanternFlight.x += Math.sin(runtime.heroLanternFlight.t * 1.4) * 5 * dt;
    if (runtime.heroLanternFlight.y < -36) runtime.heroLanternFlight = null;
  }
  if (
    p.onGround &&
    !runtime.storyBridge &&
    !runtime.modalOpen &&
    !runtime.drawerOpen &&
    !runtime.opening &&
    !runtime.cutscene &&
    !runtime.specialCutscene &&
    !runtime.craftScene &&
    !runtime.letter12Scene &&
    !runtime.deathSeq &&
    !runtime.noteEscape?.active &&
    !runtime.chase.active &&
    !(runtime.dogBoss?.active && !runtime.dogBoss?.defeated) &&
    !runtime.craftScene &&
    !isAnyCoopMomentExclusive(runtime.coopMoments)
  ) {
    const nextBridge = checkStoryBridgeTrigger(runtime);
    if (nextBridge) {
      if (runtime.microAnim) {
        runtime.microAnim.itemHoldTimer = 0;
        runtime.microAnim.highFiveTimer = 0;
      }
      runtime.storyBridge = nextBridge;
      p.vx = 0;
    }
  }

  // Strictly UNSKIPPABLE core story chapters: Starlight Clocktower (12724) & Frozen Mirror Lake (14174)!
  // Gently catches momentum right as Poppy arrives at the landmark (zero backward snap or brick-wall stop!).
  if (
    !runtime.titleOpen
    && !runtime.opening
    && !runtime.modalOpen
    && !runtime.drawerOpen
    && !runtime.cutscene
    && !runtime.specialCutscene
    && !runtime.storyBridge
    && !runtime.activeChapter
    && !runtime.chapterTransition
    && !runtime.deathSeq
  ) {
    for (const coreKind of ["tower", "ice"]) {
      if (isCoreChapterCleared(coreKind)) continue;
      const coreEntry = getChapterSpec(coreKind);
      if (!coreEntry) continue;
      const gx = coreEntry.gate.x;
      if (p.x >= gx - 34 && p.x <= gx + 140) {
        beginChapterEntryTransition(coreEntry);
        return;
      }
    }
    // Gentle first-time pull into Kite Ridge right before the 2440 chasm so players never blindly fall off!
    if (
      !runtime.stats.memory?.festivalLights?.includes("kite")
      && !runtime.stats.memory?.kiteAutoEntered
      && p.x >= 2348 && p.x <= 2410
    ) {
      const kiteEntry = getChapterSpec("kite");
      if (kiteEntry) {
        runtime.stats.memory.kiteAutoEntered = true;
        beginChapterEntryTransition(kiteEntry);
        return;
      }
    }
  }

  // Spawn sprint boot wakes + crisp tinted afterimages during top-gear sprint, twirls & updraft soaring!
  runtime.afterimageCd = Math.max(0, runtime.afterimageCd - dt);
  if ((Math.abs(p.vx) > 130 && p.onGround) || p.twirlTimer > 0.08 || p.vy < -175) {
    if (runtime.afterimageCd <= 0) {
      runtime.afterimageCd = p.twirlTimer > 0 ? 0.045 : 0.065;
      runtime.afterimages.push({
        x: p.x, y: p.y, facing: p.facing,
        col: p.twirlTimer > 0 ? 1 + (Math.floor((0.44 - p.twirlTimer) * 11) % 4) : (Math.abs(p.vx) > 98 ? Math.floor(p.animTime * 12) % 8 : 0),
        row: p.twirlTimer > 0 ? 4 : (!p.onGround ? 3 : 2),
        life: 0, maxLife: 0.18,
      });
      if (runtime.afterimages.length > 6) runtime.afterimages.shift();
    }
    if (p.onGround && Math.abs(p.vx) > 125 && Math.random() < 0.35) {
      const wakeCol = runtime.seasonWeights.autumn > 0.4 ? "#e5763e"
        : runtime.seasonWeights.winter > 0.4 ? "#e8f3ff"
        : p.surface === "mud" ? "#5d3b2b" : PAL.creamPaper;
      spawnDust(p.x - p.facing * 6, p.y - 1, 1, wakeCol, "puff", 2);
    }
  }
  for (let i = runtime.afterimages.length - 1; i >= 0; i--) {
    const ai = runtime.afterimages[i];
    if (!ai) { runtime.afterimages.splice(i, 1); continue; }
    ai.life += dt;
    if (ai.life >= ai.maxLife) runtime.afterimages.splice(i, 1);
  }
  for (let i = runtime.swooshes.length - 1; i >= 0; i--) {
    const sw = runtime.swooshes[i];
    if (!sw) { runtime.swooshes.splice(i, 1); continue; }
    sw.life += dt;
    if (sw.life >= sw.maxLife) runtime.swooshes.splice(i, 1);
  }
  for (let i = runtime.ripples.length - 1; i >= 0; i--) {
    const rp = runtime.ripples[i];
    if (!rp) { runtime.ripples.splice(i, 1); continue; }
    rp.life += dt;
    if (rp.life >= rp.maxLife) runtime.ripples.splice(i, 1);
  }
  if ((runtime.pierLanternCd || 0) > 0) runtime.pierLanternCd = Math.max(0, runtime.pierLanternCd - dt);
  for (let li = runtime.skyLanterns.length - 1; li >= 0; li--) {
    const sl = runtime.skyLanterns[li];
    sl.y -= sl.vy * dt;
    sl.x += ((sl.driftX || 0) + Math.sin(runtime.time * 1.1 + sl.phase) * 8) * dt;
    if (sl.y < -18) {
      if (sl.fromPier) runtime.skyLanterns.splice(li, 1);
      else sl.y = 198;
    }
  }
  for (let i = runtime.confetti.length - 1; i >= 0; i--) {
    const c = runtime.confetti[i];
    if (!c) { runtime.confetti.splice(i, 1); continue; }
    c.life += dt; c.x += (c.vx + Math.sin(runtime.time * 6 + i) * 14) * dt; c.y += c.vy * dt;
    if (c.life > c.maxLife) runtime.confetti.splice(i, 1);
  }

const domJourneyFill = document.getElementById("journeyFill");
let lastJourneyWidth = "";
  if (domJourneyFill) {
    const nextW = `${Math.min(100, (p.x / (WORLD_WIDTH - 120)) * 100).toFixed(1)}%`;
    if (nextW !== lastJourneyWidth) {
      lastJourneyWidth = nextW;
      domJourneyFill.style.width = nextW;
    }
  }
}

// Step 9: Layered pixel-crisp renderer.
function drawWrapped(targetCtx, img, scrollPx, y = 0) {
  const w = img.width;
  const offset = ((Math.round(scrollPx) % w) + w) % w;
  for (let x = -offset; x < VIRTUAL_W; x += w) {
    targetCtx.drawImage(img, x, y);
  }
}

function drawSkyTiled(targetCtx, img) {
  if (!img) return;
  const w = img.width || 480;
  const h = img.height || 270;
  if (VIRTUAL_W <= w) {
    targetCtx.drawImage(img, 0, 0, VIRTUAL_W, VIRTUAL_H);
    return;
  }
  // Keep 1:1 square Bayer sky pixels on wide screens by centering the sun/moon frame
  // and mirror-tiling only the sun-free outer left strip across wings (zero double sun/moon).
  const centerX = Math.floor((VIRTUAL_W - w) * 0.5);
  targetCtx.drawImage(img, centerX, 0, w, VIRTUAL_H);
  const stripW = Math.min(180, Math.floor(w * 0.36));
  for (let lx = centerX, flip = true; lx > 0; lx -= stripW, flip = !flip) {
    targetCtx.save();
    if (flip) {
      targetCtx.translate(lx, 0);
      targetCtx.scale(-1, 1);
      targetCtx.drawImage(img, 0, 0, stripW, h, 0, 0, stripW, VIRTUAL_H);
    } else {
      targetCtx.drawImage(img, 0, 0, stripW, h, lx - stripW, 0, stripW, VIRTUAL_H);
    }
    targetCtx.restore();
  }
  for (let rx = centerX + w, flip = true; rx < VIRTUAL_W; rx += stripW, flip = !flip) {
    targetCtx.save();
    if (flip) {
      targetCtx.translate(rx + stripW, 0);
      targetCtx.scale(-1, 1);
      targetCtx.drawImage(img, 0, 0, stripW, h, 0, 0, stripW, VIRTUAL_H);
    } else {
      targetCtx.drawImage(img, 0, 0, stripW, h, rx, 0, stripW, VIRTUAL_H);
    }
    targetCtx.restore();
  }
}

function drawBlendedSky(targetCtx, centerX) {
  const tod = TOD_MODES[runtime.stats.todModeIdx]?.id || "auto";
  if (tod !== "auto") {
    const img = tod === "morning" ? imgs.skyMorning : tod === "sunset" ? imgs.skySunset : tod === "twilight" ? imgs.skyTwilight : imgs.skyMoonlit;
    drawSkyTiled(targetCtx, img);
    return;
  }
  const prog = Math.max(0, Math.min(1, centerX / (WORLD_WIDTH - VIRTUAL_W)));
  const stages = [
    { at: 0.0, img: imgs.skyMorning },
    { at: 0.34, img: imgs.skySunset },
    { at: 0.68, img: imgs.skyTwilight },
    { at: 0.9, img: imgs.skyMoonlit },
  ];
  let left = stages[0];
  let right = stages[stages.length - 1];
  for (let i = 0; i < stages.length - 1; i++) {
    if (prog >= stages[i].at && prog <= stages[i + 1].at) { left = stages[i]; right = stages[i + 1]; break; }
  }
  const alpha = Math.max(0, Math.min(1, (prog - left.at) / Math.max(0.001, right.at - left.at)));
  drawSkyTiled(targetCtx, left.img);
  if (alpha > 0.02) { targetCtx.globalAlpha = alpha; drawSkyTiled(targetCtx, right.img); targetCtx.globalAlpha = 1; }
}

function drawBackdrop(targetCtx, camX) {
  drawBlendedSky(targetCtx, camX);
  const crouchDip = runtime.crouchCam || 0;
  const sprintLift = runtime.sprintCam || 0;
  const drift = runtime.parallaxDrift || 0;
  const bf = Math.floor(runtime.time * 8) % 4;
  const swallowYOff = Math.round(crouchDip * 3.0 - sprintLift * 2.0);
  for (const s of runtime.swallows) {
    targetCtx.drawImage(imgs.bird, bf * 12, 0, 12, 12, Math.round(s.x - 16), Math.round(s.y + Math.sin(s.phase) * 2 + swallowYOff), 12, 12);
  }
  // Clouds shift subtly down on crouch-peek and open up on sprint!
  drawWrapped(targetCtx, imgs.clouds, camX * 0.08 + runtime.cloudDrift + drift * 0.24, Math.round(crouchDip * 4 - sprintLift * 2.5));
  // Smooth 480px distance-based crossfade across biome parallax layers (zero hard 1-frame snap!).
  const bgZones = [
    { id: "hills", x0: 0, x1: 3600 },
    { id: "orchard", x0: 3600, x1: 5400 },
    { id: "bamboo", x0: 5400, x1: 7200 },
    { id: "lotus", x0: 7200, x1: 11200 },
    { id: "ruins", x0: 11200, x1: 13700 },
    { id: "winter", x0: 13700, x1: WORLD_WIDTH },
  ];
  const blendHalf = 240;
  const drawBgLayer = (id, alpha) => {
    if (alpha <= 0.01) return;
    targetCtx.save();
    targetCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
    if (id === "hills") {
      drawWrapped(targetCtx, imgs.horizon, camX * 0.16 + drift * 0.45, Math.round(crouchDip * 6.5 - sprintLift * 3));
      drawWrapped(targetCtx, imgs.midHills, camX * 0.32 + drift * 0.72, Math.round(crouchDip * 10 - sprintLift * 4));
      drawWrapped(targetCtx, imgs.nearTerrace, camX * 0.58 + drift * 1.05, Math.round(crouchDip * 13 - sprintLift * 4.5));
    } else if (id === "orchard") {
      drawWrapped(targetCtx, imgs.bgOrchard, camX * 0.24 + drift * 0.55, 92 + Math.round(crouchDip * 8 - sprintLift * 3.5));
    } else if (id === "bamboo") {
      drawWrapped(targetCtx, imgs.bgBamboo, camX * 0.26 + drift * 0.58, 92 + Math.round(crouchDip * 8 - sprintLift * 3.5));
    } else if (id === "lotus") {
      drawWrapped(targetCtx, imgs.bgLotus, camX * 0.22 + drift * 0.52, 92 + Math.round(crouchDip * 8 - sprintLift * 3.5));
    } else if (id === "ruins") {
      // Non-snow twilight ridges for Act VII ruins (no misplaced winter pines before Act VIII).
      drawWrapped(targetCtx, imgs.bgLotus, camX * 0.22 + drift * 0.52, 92 + Math.round(crouchDip * 8 - sprintLift * 3.5));
      targetCtx.fillStyle = "rgba(25, 22, 54, 0.34)";
      targetCtx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    } else {
      drawWrapped(targetCtx, imgs.bgWinter, camX * 0.20 + drift * 0.48, 92 + Math.round(crouchDip * 8 - sprintLift * 3.5));
    }
    targetCtx.restore();
  };
  const pxRef = runtime.player.x;
  let totalBgW = 0;
  const bgWeights = bgZones.map((z) => {
    const inside = pxRef >= z.x0 && pxRef < z.x1;
    let w = inside ? 1 : 0;
    if (z.x0 > 0 && pxRef >= z.x0 - blendHalf && pxRef < z.x0 + blendHalf) {
      const t = (pxRef - (z.x0 - blendHalf)) / (blendHalf * 2);
      w = t * t * (3 - 2 * t);
    } else if (z.x1 < WORLD_WIDTH && pxRef >= z.x1 - blendHalf && pxRef < z.x1 + blendHalf) {
      const t = (pxRef - (z.x1 - blendHalf)) / (blendHalf * 2);
      w = 1 - t * t * (3 - 2 * t);
    }
    totalBgW += w;
    return { id: z.id, w };
  });
  for (const item of bgWeights) {
    if (item.w > 0.01) drawBgLayer(item.id, totalBgW > 0 ? item.w / totalBgW : item.w);
  }
  const curBiomeId = biomeAt(runtime.player.x).id;

  // Slanted golden sunbeams / god-rays drifting across sunlit Meadow, Orchard & Glasshouse!
  if (curBiomeId === "meadow" || curBiomeId === "orchard" || curBiomeId === "glasshouse") {
    targetCtx.save();
    targetCtx.fillStyle = curBiomeId === "orchard" ? "rgba(255, 224, 152, 0.085)" : "rgba(255, 240, 200, 0.065)";
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 155 - camX * 0.22) % (VIRTUAL_W + 180) + (VIRTUAL_W + 180)) % (VIRTUAL_W + 180) - 90;
      targetCtx.beginPath();
      targetCtx.moveTo(bx, 0);
      targetCtx.lineTo(bx + 36, 0);
      targetCtx.lineTo(bx - 52, VIRTUAL_H);
      targetCtx.lineTo(bx - 88, VIRTUAL_H);
      targetCtx.closePath();
      targetCtx.fill();
    }
    targetCtx.restore();
  }
  // Live shooting stars streaking gracefully across twilight & moonlit skies!
  for (const ss of runtime.shootingStars) {
    const t = ss.life / ss.maxLife;
    targetCtx.globalAlpha = Math.max(0, 1 - t);
    targetCtx.fillStyle = PAL.cloudLit;
    targetCtx.fillRect(Math.round(ss.x), Math.round(ss.y), 3, 2);
    targetCtx.fillStyle = PAL.goldGlow;
    targetCtx.fillRect(Math.round(ss.x + 3), Math.round(ss.y - 1), 8, 1);
    targetCtx.fillRect(Math.round(ss.x + 10), Math.round(ss.y - 3), 6, 1);
    targetCtx.globalAlpha = 1;
  }
  // Crisp pixel-snapped twinkling diamond cross-stars across dusk/night skies (with sky parallax)!
  const skyNightWeight = Math.max(0, Math.min(1, (camX - 7400) / 2600));
  if (skyNightWeight > 0.08) {
    const starSpan = Math.max(120, VIRTUAL_W);
    for (let si = 0; si < 9; si++) {
      const tw = Math.sin(runtime.time * (1.8 + (si % 3) * 0.7) + si * 2.1);
      if (tw < 0.15) continue;
      const stX = Math.round((((si * 67 + 22 - camX * 0.05) % starSpan) + starSpan) % starSpan);
      const stY = Math.round(18 + ((si * 29) % 68));
      targetCtx.globalAlpha = skyNightWeight * (0.45 + tw * 0.5);
      targetCtx.fillStyle = si % 3 === 0 ? PAL.goldGlow : PAL.cloudLit;
      targetCtx.fillRect(stX, stY, 1, 1);
      if (tw > 0.62) {
        targetCtx.fillRect(stX - 1, stY, 3, 1);
        targetCtx.fillRect(stX, stY - 1, 1, 3);
      }
    }
    targetCtx.globalAlpha = 1;
  }
  const bladeFrame = Math.floor(runtime.windmillPhase || 0) % 8;
  const gustStrength = runtime.gust?.strength || 0;
  const treeSwayAmp = 1.0 + gustStrength * 2.4;
  // Smooth unbroken base-pivoted wind sway (NEVER shears bamboo/trunks into floating horizontal slices!).
  const drawSwayingTree = (img, dx, dy, swayAmp, seed, _trunkRatio = 0.28) => {
    if (!img) return;
    const w = img.width;
    const h = img.height;
    const skewX = Math.sin(runtime.time * 1.45 + seed) * Math.min(0.06, swayAmp * 0.018);
    targetCtx.save();
    targetCtx.translate(Math.round(dx + w * 0.5), Math.round(dy + h));
    targetCtx.transform(1, 0, skewX, 1, 0, 0);
    targetCtx.drawImage(img, Math.round(-w * 0.5), -h);
    targetCtx.restore();
  };
  for (const lm of LANDMARKS) {
    const sx = lm.x - camX;
    if (sx < -170 || sx > VIRTUAL_W + 40) continue;
    if (lm.type === "sakura") {
      drawSwayingTree(imgs.sakura, sx, lm.y - 108, treeSwayAmp, lm.x * 0.02, 0.30);
      // Soft falling 2x2 pixel sakura petals drifting from canopy!
      for (let pi = 0; pi < 3; pi++) {
        const prog = (runtime.time * (0.28 + pi * 0.06) + lm.x * 0.01 + pi * 0.33) % 1;
        const pxP = Math.round(sx + 26 + ((pi * 24) % 52) + Math.sin(runtime.time * 1.9 + pi * 2) * 6);
        const pyP = Math.round(lm.y - 76 + prog * 74);
        targetCtx.fillStyle = pi % 2 === 0 ? PAL.sakuraLit : PAL.cloudLit;
        targetCtx.fillRect(pxP, pyP, 2, 2);
      }
    } else if (lm.type === "windmill") {
      targetCtx.drawImage(imgs.windmill, sx, lm.y - 94);
      targetCtx.drawImage(imgs.windmillBlades8, bladeFrame * 88, 0, 88, 88, sx - 8, lm.y - 112, 88, 88);
    } else if (lm.type === "torii") targetCtx.drawImage(imgs.torii, sx, lm.y - 90);
    else if (lm.type === "willow") drawSwayingTree(imgs.willow, sx, lm.y - 122, treeSwayAmp * 1.15, lm.x * 0.025, 0.24);
    else if (lm.type === "bamboo") drawSwayingTree(imgs.bamboo, sx, lm.y - 132, treeSwayAmp * 1.25, lm.x * 0.03, 0.16);
    else if (lm.type === "ruin_arch") targetCtx.drawImage(imgs.ruinArch, sx, lm.y - 82);
    else if (lm.type === "shrine_arch") targetCtx.drawImage(imgs.shrineArch, sx, lm.y - 100);
    else if (lm.type === "wishing_tree") {
      targetCtx.drawImage(imgs.wishingTree, sx, lm.y - 142);
      // Fluttering crimson & gold wish ribbons swaying together in the valley breeze!
      for (let ri = 0; ri < 5; ri++) {
        const rx = Math.round(sx + 22 + ri * 20);
        const ry = lm.y - 76 + (ri % 2) * 8;
        const sway = Math.round(Math.sin(runtime.time * 2.1 + ri * 1.1) * 2);
        targetCtx.fillStyle = ri % 2 === 0 ? PAL.poppyRed : PAL.goldGlow;
        targetCtx.fillRect(rx, ry, 2, 5);
        targetCtx.fillRect(rx + sway, ry + 5, 2, 4);
      }
      // Drifting blossom petals descending softly around the Wishing Tree trunk!
      for (let pi = 0; pi < 5; pi++) {
        const prog = (runtime.time * (0.24 + (pi % 3) * 0.05) + pi * 0.21) % 1;
        const pxP = Math.round(sx + 16 + pi * 24 + Math.sin(runtime.time * 1.9 + pi * 1.7) * 8);
        const pyP = Math.round(lm.y - 88 + prog * 86);
        targetCtx.fillStyle = pi % 3 === 0 ? PAL.goldGlow : PAL.sakuraLit;
        targetCtx.fillRect(pxP, pyP, 2, 2);
      }
    } else if (lm.type === "apple_tree") {
      const treeState = runtime.appleTrees.find((t) => t.x === lm.x);
      const jx = treeState && treeState.shake > 0 ? Math.round(Math.sin(runtime.time * 55) * 2) : 0;
      drawSwayingTree(imgs.appleTree, sx + jx, lm.y - 106, treeSwayAmp * 0.9, lm.x * 0.018, 0.30);
    } else if (lm.type === "glasshouse") {
      targetCtx.drawImage(imgs.glasshouse, sx, lm.y - 108);
      // Warm pixel fireflies rising softly inside the glasshouse dome!
      for (let fi = 0; fi < 3; fi++) {
        const fx = Math.round(sx + 26 + fi * 18 + Math.sin(runtime.time * 1.8 + fi * 2.3) * 5);
        const fy = Math.round(lm.y - 26 - ((runtime.time * 10 + fi * 18) % 44));
        targetCtx.fillStyle = PAL.goldGlow;
        targetCtx.fillRect(fx, fy, 2, 2);
      }
    } else if (lm.type === "tea_stall") {
      targetCtx.drawImage(imgs.teaStall, sx, lm.y - 62);
      // Slow warm kettle steam wisps (3 soft expanding fading puffs).
      for (let si = 0; si < 3; si++) {
        const prog = ((runtime.time * 6.0 + si * 5.0) % 15) / 15;
        const stY = lm.y - 38 - Math.round(prog * 14);
        const szW = 2 + Math.round(prog * 3);
        const szH = 2 + Math.round(prog * 2);
        const alpha = Math.max(0, Math.sin(prog * Math.PI) * 0.56);
        targetCtx.fillStyle = `rgba(255, 244, 226, ${alpha.toFixed(3)})`;
        targetCtx.fillRect(Math.round(sx + 28 + si * 3 + Math.sin(runtime.time * 2.1 + sx * 0.05 + si * 1.7) * (1.5 + prog * 2)), stY, szW, szH);
      }
    } else if (lm.type === "wishing_well") {
      targetCtx.drawImage(imgs.wishingWell, sx, lm.y - 46);
      // Subtle pixel magic sparkles rising gently above the Wishing Well stone rim!
      for (let wi = 0; wi < 2; wi++) {
        const wy = Math.round(lm.y - 18 - ((runtime.time * 14 + wi * 12) % 24));
        const wx = Math.round(sx + 14 + wi * 10 + Math.sin(runtime.time * 2.6 + wi * 2) * 3);
        targetCtx.fillStyle = wi === 0 ? PAL.goldGlow : PAL.waterFoam;
        targetCtx.fillRect(wx, wy, 2, 2);
      }
    }
  }
}

function drawPoppy(targetCtx, camX, withEmote = true, withUmbrella = true) {
  const p = runtime.player;
  if (p.invulnTimer > 0 && !runtime.deathSeq && Math.floor(runtime.time * 12) % 2 === 0) return;

  // Bend Poppy into real deep crouch sprite during Beat 1 of scooping snow!
  const bossScoopDip = runtime.dogBoss?.active && !runtime.dogBoss.defeated && runtime.dogBoss.scoopAnim > 0.30;
  // Cozy village/meadow bench sitting idle check (stand still near any bench or tap S!).
  let onBench = false;
  if (p.onGround && !p.inWater && Math.abs(p.vx) < 4 && !runtime.opening && !runtime.cutscene) {
    for (const [bx, by, bk] of SCATTER) {
      if (bk === "bench" && Math.abs(p.x - (bx + 16)) < 14 && Math.abs(p.y - by) < 8 && (p.crouch || p.idleTime > 1.2)) {
        onBench = true;
        break;
      }
    }
  }
  const inCalmBlink = p.onGround && !p.inWater && Math.abs(p.vx) < 4 && !p.crouch && !bossScoopDip && ((runtime.time + 0.4) % 3.8) > 3.64;
  let col = 0;
  let row = 0;
  // Fixed priority: crouch ALWAYS wins immediately when holding S / ArrowDown (unless resting on a bench!).
  // Bend Poppy into real deep crouch sprite during Beat 1 of scooping snow!
  if (p.hurtTimer > 0 || (runtime.deathSeq && runtime.deathSeq.t < 2.3)) [col, row] = POPPY_EXPRS.ouch;
  else if (runtime.deathSeq && runtime.deathSeq.t >= 2.3) [col, row] = POPPY_EXPRS.blush;
  else if (onBench) {
    [col, row] = inCalmBlink
      ? [3, 0]
      : (p.idleTime > 2.5 && Math.sin(runtime.time * 0.9) > 0.25 ? POPPY_EXPRS.soft_smile : POPPY_EXPRS.sit);
  } else if (p.crouch || bossScoopDip) { col = 0; row = 4; }
  else if (p.pickupTimer > 0) [col, row] = POPPY_EXPRS.pickup;
  else if (p.celebrating) { row = Math.floor(runtime.time * 5) % 2 === 0 ? 5 : 4; col = 7; }
  else if (p.twirlTimer > 0) { row = 4; col = 1 + (Math.floor((0.44 - p.twirlTimer) * 11) % 4); }
  else if (p.wallSlideDir !== 0) { col = 7; row = 3; }
  else if (p.inWater) { row = 6; col = Math.floor(p.animTime * 6) % 4; }
  else if (!p.onGround) {
    row = 3;
    col = p.vy < -65 ? Math.floor(p.animTime * 8) % 2 : Math.abs(p.vy) <= 65 ? 2 : 3 + (Math.floor(p.animTime * 8) % 2);
  } else if (p.landTimer > 0) { row = 3; col = p.landTimer > 0.07 ? 5 : 6; }
  else if (p.skidTimer > 0) { row = 3; col = 5; }
  else if (Math.abs(p.vx) > 118 && p.runCharge > 0.35) { row = 2; col = Math.floor(p.animTime * (10 + p.runCharge * 4)) % 8; }
  else if (Math.abs(p.vx) > 8) {
    // Slow-walk cadence settles warmly to ~3.5-5 fps below 60 px/s.
    const speedMag = Math.abs(p.vx);
    const walkFps = speedMag < 60 ? 3.5 + (speedMag / 60) * 1.5 : 5.0 + Math.min(3.5, (speedMag - 60) / 24);
    row = 1;
    col = Math.floor(p.animTime * walkFps) % 6;
  } else if (inCalmBlink) { row = 0; col = 3; }
  else if (p.expr && POPPY_EXPRS[p.expr]) [col, row] = POPPY_EXPRS[p.expr];
  else { row = 0; const cyc = Math.floor(p.animTime * 1.2) % 10; col = cyc === 9 ? 3 : cyc % 3; }

  // Cold/rain shiver idle detail (wet in heavy rain without umbrella OR chilly high-altitude night!).
  const coldWet = p.onGround && Math.abs(p.vx) < 4 && (
    (runtime.rainAlpha > 0.35 && p.wetness > 0.35 && !p.umbrellaOpen) ||
    (p.x >= 9000 && p.wetness > 0.28)
  );
  const shiverX = coldWet ? ((Math.floor(runtime.time * 12) % 2 === 0) ? -1 : 1) : 0;
  // Subtle 1px idle chest breath offset (~1.3 Hz) when calm on ground or bench.
  const idleBreathY = p.onGround && !p.inWater && Math.abs(p.vx) < 4 && !p.crouch && !bossScoopDip && Math.sin(runtime.time * Math.PI * 2 * 1.3) > 0.65 ? -1 : 0;
  const footX = Math.round(p.x - camX) + shiverX;
  const landDipY = p.landTimer > 0.06 ? 1 : 0;
  const footY = Math.round(p.y) + (onBench ? 2 : 0) + idleBreathY + landDipY;
  // Fluid dynamic body lean for skids, sprints, snowball charging, throwing, scooping, and skip-stone throws!
  const skipLean = runtime.skipThrowAnim > 0
    ? Math.sin((runtime.skipThrowAnim / 0.28) * Math.PI) * 0.20
    : runtime.skipGame?.charging
      ? -0.11 - runtime.skipGame.power * 0.08
      : 0;
  const bossThrowLean = runtime.dogBoss?.active && !runtime.dogBoss.defeated
    ? (runtime.dogBoss.throwAnim > 0
      ? Math.sin((runtime.dogBoss.throwAnim / 0.28) * Math.PI) * 0.19
      : runtime.dogBoss.charging
        ? -0.10 - runtime.dogBoss.chargeTime * 0.08
        : bossScoopDip ? 0.14 : 0)
    : 0;
  const skidLean = bossThrowLean || skipLean || (p.skidTimer > 0 ? -0.14 : (Math.abs(p.vx) > 120 && p.onGround ? 0.06 : 0));

  // Silhouette-clipped mud spatters & wet darkening tint via 48x48 offscreen canvas.
  const poppySheet = styledPoppyImg || imgs.poppy;
  const useFx = p.dirt > 0.14 || p.wetness > 0.22;
  if (useFx) {
    poppyFxCtx.globalCompositeOperation = "source-over";
    poppyFxCtx.clearRect(0, 0, DOLL_SIZE, DOLL_SIZE);
    poppyFxCtx.drawImage(poppySheet, col * DOLL_SIZE, row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, 0, 0, DOLL_SIZE, DOLL_SIZE);
    poppyFxCtx.globalCompositeOperation = "source-atop";
    if (p.wetness > 0.22) {
      const wetAlpha = Math.min(0.28, p.wetness * 0.25);
      poppyFxCtx.fillStyle = `rgba(30, 59, 104, ${wetAlpha.toFixed(2)})`;
      poppyFxCtx.fillRect(0, 12, DOLL_SIZE, 36);
    }
    if (p.dirt > 0.14) {
      const mudTop = Math.round(43 - p.dirt * 14);
      poppyFxCtx.fillStyle = `rgba(93, 59, 43, ${Math.min(0.86, 0.35 + p.dirt * 0.5).toFixed(2)})`;
      poppyFxCtx.fillRect(0, mudTop + 3, DOLL_SIZE, 48 - mudTop);
      // Organic speckled mud droplets climbing hem/boots (and cheeky face speck if >0.8).
      const dots = [
        [17, 40], [21, 38], [24, 41], [28, 39], [31, 41],
        [19, 34], [26, 35], [22, 32], [29, 33], [16, 36],
        [24, 29], [28, 28], [20, 29],
      ];
      const count = Math.min(dots.length, Math.floor(p.dirt * dots.length));
      for (let i = 0; i < count; i++) {
        const [dx, dy] = dots[i];
        poppyFxCtx.fillStyle = i % 2 === 0 ? "#4c2f24" : "#6d4834";
        poppyFxCtx.fillRect(dx, dy, 2, 2);
      }
      if (p.dirt > 0.8) {
        poppyFxCtx.fillStyle = "#5d3b2b";
        poppyFxCtx.fillRect(26, 17, 2, 1);
      }
    }
    poppyFxCtx.globalCompositeOperation = "source-over";
  }

  if (targetCtx === ctx && (runtime.rimLightTimer > 0 || p.x >= 5400)) {
    const rimStrength = runtime.rimLightTimer > 0 ? Math.min(0.55, 0.28 + runtime.rimLightTimer * 0.18) : 0.22;
    drawActorBacklightRim(targetCtx, footX, footY, rimStrength);
  }
  targetCtx.save();
  targetCtx.translate(footX, footY);
  if (p.deathSpin !== 0) {
    targetCtx.translate(0, -18);
    targetCtx.rotate(p.deathSpin);
    targetCtx.translate(0, 18);
  }
  targetCtx.scale(p.facing >= 0 ? 1 : -1, 1);
  const useExtMove =
    !useFx &&
    imgs.interactExt &&
    runtime.microAnim?.itemHoldTimer > 0 &&
    Math.abs(p.vx) < 28;
  if (useExtMove) {
    const extCol = runtime.microAnim.itemHoldTimer > 0.36 ? 0 : 1;
    if (targetCtx === ctx) {
      drawIblLitSprite(targetCtx, imgs.interactExt, extCol * DOLL_SIZE, 1 * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, -24, -42, p.x, p.y, p.facing >= 0 ? 1 : -1, runtime.ibl, runtime.iblVisibleLights);
    } else {
      targetCtx.drawImage(imgs.interactExt, extCol * DOLL_SIZE, 1 * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, -24, -42, DOLL_SIZE, DOLL_SIZE);
    }
  } else if (useFx) {
    if (targetCtx === ctx) {
      drawIblLitSprite(targetCtx, poppyFxCanvas, 0, 0, DOLL_SIZE, DOLL_SIZE, -24, -42, p.x, p.y, p.facing >= 0 ? 1 : -1, runtime.ibl, runtime.iblVisibleLights);
    } else {
      targetCtx.drawImage(poppyFxCanvas, -24, -42);
    }
  } else if (targetCtx === ctx) {
    drawIblLitSprite(targetCtx, poppySheet, col * DOLL_SIZE, row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, -24, -42, p.x, p.y, p.facing >= 0 ? 1 : -1, runtime.ibl, runtime.iblVisibleLights);
  } else {
    targetCtx.drawImage(poppySheet, col * DOLL_SIZE, row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, -24, -42, DOLL_SIZE, DOLL_SIZE);
  }
  // poppy_sheet.png already draws Poppy's 4-point pixel scarf (recolored by wardrobe.js).
  // Live ear flower / daisy crown / star clip / glowing lantern hairpin accessory!
  drawEarAccessory(targetCtx, runtime.stats.style?.accessory, p.crouch || bossScoopDip, runtime.time);
  // 8-Stage Festival Light glowing on Poppy's back satchel as she clears major setpieces!
  drawFestivalBackLantern(
    targetCtx,
    runtime.stats.memory?.festivalLights?.length || 0,
    p.crouch || bossScoopDip,
    runtime.time
  );
  // Crisp mitten snowball cues handled fluidly inside dog_boss.js (zero boxy rectangle stick!).
  // Helper: map 0..1 umbrella open progress to 6-frame sprite cell (0=furled .. 4=overshoot .. 5=full dome).
  const umbFrameFor = (prog, isOpening) => {
    if (prog <= 0.02) return -1;
    if (isOpening) {
      if (prog < 0.14) return 0;
      if (prog < 0.30) return 1;
      if (prog < 0.48) return 2;
      if (prog < 0.68) return 3;
      if (prog < 0.88) return 4;
      return 5;
    }
    if (prog > 0.82) return 5;
    if (prog > 0.60) return 3;
    if (prog > 0.38) return 2;
    if (prog > 0.16) return 1;
    return 0;
  };
  // Animated 6-frame red lacquer dome umbrella with subtle breathing wind tilt (reflected in pond too!).
  if (p.umbrellaProg > 0.02 && withUmbrella && !runtime.rainMoment && imgs.umbrellaSheet) {
    const uf = umbFrameFor(p.umbrellaProg, p.umbrellaOpen);
    if (uf >= 0) {
      const sway = p.umbrellaProg > 0.7 ? Math.sin(runtime.time * 2.4) * 0.045 + (runtime.umbrellaTilt || 0) : (runtime.umbrellaTilt || 0);
      const liftY = Math.round((1 - Math.min(1, p.umbrellaProg)) * 7 + (runtime.umbrellaDip || 0));
      targetCtx.save();
      targetCtx.translate(5, -24 + liftY);
      targetCtx.rotate(sway);
      targetCtx.drawImage(imgs.umbrellaSheet, uf * 48, 0, 48, 40, -24, -38, 48, 40);
      targetCtx.restore();
    }
  }
  targetCtx.restore();

  if (withEmote && p.emoteIdx >= 0 && p.emoteTimer > 0) {
    const bob = Math.round(Math.sin(runtime.time * 6) * 1.5);
    const emY = p.umbrellaOpen ? footY - 74 : p.crouch ? footY - 49 : footY - 56;
    targetCtx.drawImage(imgs.emotes, p.emoteIdx * 16, 0, 16, 16, footX - 8, emY + bob, 16, 16);
  }
}

// Handcrafted opaque 16-bit backdrops for BOTH obstacle courses (always rendered, never skipped by WATER_ZONES!).
function drawCourseBackdrops(camX) {
  const intCamX = Math.round(camX);
  for (const cz of COURSE_ZONES) {
    const rawL = Math.round(cz.x0 - intCamX);
    const rawR = Math.round(cz.x1 - intCamX);
    if (rawR < -24 || rawL > VIRTUAL_W + 24) continue;
    const cx0 = Math.max(0, rawL);
    const cx1 = Math.min(VIRTUAL_W, rawR);
    const spanW = cx1 - cx0;

    if (cz.id === "glass_canal") {
      // Step 1: Opaque deep teal conservatory canal water covering EVERY pixel below the mountains (kills flat peach strip!).
      const wTop = COURSE_CANAL_WATER_Y - 14;
      const bgGrad = ctx.createLinearGradient(0, wTop, 0, VIRTUAL_H);
      bgGrad.addColorStop(0, "#1c334a");
      bgGrad.addColorStop(0.28, "#173e52");
      bgGrad.addColorStop(0.65, "#112b3d");
      bgGrad.addColorStop(1, "#0b1a28");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(cx0, wTop, spanW, VIRTUAL_H - wTop);

      // Step 2: Mossy vertical stone retaining walls flanking the canal with masonry bricks & arched drainage grates.
      for (const [edgeX, side] of [[rawL - 6, -1], [rawR - 6, 1]]) {
        if (edgeX + 14 < 0 || edgeX > VIRTUAL_W) continue;
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(edgeX, cz.launchY + 4, 14, VIRTUAL_H - cz.launchY);
        ctx.fillStyle = "#3a4054";
        ctx.fillRect(edgeX + (side < 0 ? 1 : 2), cz.launchY + 5, 11, VIRTUAL_H - cz.launchY);
        ctx.fillStyle = "#566078";
        for (let by = cz.launchY + 8; by < VIRTUAL_H; by += 10) {
          ctx.fillRect(edgeX + 2, by, 9, 4);
        }
        // Hanging moss/ivy tendrils over stone coping
        ctx.fillStyle = "#3f7a62";
        ctx.fillRect(edgeX + 2, cz.launchY + 5, 3, 14);
        ctx.fillRect(edgeX + 7, cz.launchY + 5, 2, 10);
      }

      // Step 3: Crisp animated canal water surface, teal shimmer highlights & reflected lantern glows!
      const surfY = COURSE_CANAL_WATER_Y;
      ctx.fillStyle = "#1d4f63";
      ctx.fillRect(cx0, surfY, spanW, VIRTUAL_H - surfY);
      ctx.fillStyle = "#62b3c4";
      ctx.fillRect(cx0, surfY, spanW, 2);
      for (let rx = Math.floor(cz.x0 / 24) * 24; rx < cz.x1; rx += 24) {
        const sx = Math.round(rx + Math.sin(runtime.time * 1.4 + rx * 0.08) * 3 - intCamX);
        if (sx < -16 || sx > VIRTUAL_W + 16) continue;
        ctx.fillStyle = "rgba(186, 232, 240, 0.36)";
        ctx.fillRect(sx, surfY + 4 + ((rx / 24) % 3) * 7, 10, 1);
      }
      // Subtle reflected warm amber pools below each hanging canal bounce lantern!
      for (const bl of runtime.bounceLanterns) {
        if (bl.courseId !== "glass_canal") continue;
        const swayX = bl.swingAmp ? Math.sin(runtime.time * 1.9 + bl.x * 0.04) * bl.swingAmp : 0;
        const lx = Math.round(bl.x + swayX - intCamX);
        if (lx < -20 || lx > VIRTUAL_W + 20) continue;
        ctx.fillStyle = "rgba(250, 214, 114, 0.22)";
        ctx.fillRect(lx - 8, surfY + 3, 16, 3);
        ctx.fillRect(lx - 5, surfY + 8, 10, 2);
        ctx.fillRect(lx - 3, surfY + 13, 6, 1);
      }
      // Floating conservatory lily pads
      for (const padX of [10520, 10668, 10878, 10968]) {
        const px = Math.round(padX - intCamX);
        if (px < -14 || px > VIRTUAL_W + 14) continue;
        const py = Math.round(surfY + 2 + Math.sin(runtime.time * 2.1 + padX) * 0.8);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(px - 6, py, 12, 3);
        ctx.fillStyle = "#3f7a62";
        ctx.fillRect(px - 5, py + 1, 10, 2);
        if (padX === 10668) {
          ctx.fillStyle = PAL.sakuraLit;
          ctx.fillRect(px - 1, py - 2, 3, 2);
        }
      }
      // Bobbing florist's wooden canal skiff with potted blossoms & warm bow lantern!
      const skX = Math.round((runtime.canalSkiffX ?? 10540) - intCamX);
      const skY = Math.round(COURSE_CANAL_SKIFF.y + Math.sin(runtime.time * 2.1) * 1.5);
      if (skX > -64 && skX < VIRTUAL_W + 24) {
        // Hull shadow
        ctx.fillStyle = "rgba(11, 22, 34, 0.55)";
        ctx.fillRect(skX + 2, skY + 7, 50, 3);
        // Curved timber skiff hull
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(skX + 1, skY, 52, 7);
        ctx.fillRect(skX + 5, skY + 6, 44, 2);
        ctx.fillStyle = "#6e4236";
        ctx.fillRect(skX + 3, skY + 1, 48, 4);
        ctx.fillStyle = "#965840";
        ctx.fillRect(skX + 4, skY + 1, 46, 2);
        ctx.fillStyle = "#c99464";
        ctx.fillRect(skX + 10, skY - 1, 34, 2);
        // Potted sakura crate + bow brass lantern
        ctx.fillStyle = "#4f2e2b";
        ctx.fillRect(skX + 14, skY - 5, 10, 4);
        ctx.fillStyle = PAL.sakuraLit;
        ctx.fillRect(skX + 15, skY - 9, 8, 4);
        ctx.fillStyle = PAL.cloudLit;
        ctx.fillRect(skX + 17, skY - 8, 2, 2);
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(skX + 42, skY - 8, 1, 7);
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(skX + 41, skY - 11, 3, 4);
      }
    } else if (cz.id === "ruin_spires") {
      // Step 1: Feathered twilight canyon gorge dissolving organically out of the dusk hills (zero hard horizontal line!).
      const cTop = 176;
      const cGrad = ctx.createLinearGradient(0, cTop, 0, VIRTUAL_H);
      cGrad.addColorStop(0.0, "rgba(42, 39, 68, 0)");
      cGrad.addColorStop(0.28, "rgba(38, 36, 66, 0.56)");
      cGrad.addColorStop(0.62, "rgba(25, 24, 48, 0.88)");
      cGrad.addColorStop(1.0, "rgba(15, 14, 30, 0.96)");
      ctx.fillStyle = cGrad;
      ctx.fillRect(cx0, cTop, spanW, VIRTUAL_H - cTop);

      // Step 2: Three layered craggy twilight mountain gorge cliffs descending behind the mist!
      const drawRidgeBand = (baseY, amp, stepX, phase, color, rimColor) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx0, cTop, spanW, VIRTUAL_H - cTop);
        ctx.clip();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(cx0 - 8, VIRTUAL_H);
        for (let sx = cx0 - 8; sx <= cx1 + stepX; sx += stepX) {
          const wx = sx + intCamX * (0.28 + phase * 0.14);
          const peak = Math.sin(wx * 0.017 + phase * 2.1) * amp + Math.cos(wx * 0.039 - phase) * (amp * 0.45);
          ctx.lineTo(sx, Math.round(baseY + peak));
        }
        ctx.lineTo(cx1 + 8, VIRTUAL_H);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      };
      drawRidgeBand(206, 13, 18, 0.0, "#2b2948", "rgba(138, 132, 188, 0.28)");
      drawRidgeBand(228, 11, 14, 1.4, "#201f39", "rgba(124, 128, 184, 0.22)");
      drawRidgeBand(248, 8, 12, 2.7, "#16152b", "rgba(152, 166, 212, 0.18)");

      // Distant warm valley shrine lanterns twinkling far below on the gorge floor
      for (const lampWorldX of [13038, 13128, 13294, 13384, 13486, 13556]) {
        const lx = Math.round(lampWorldX - intCamX * 0.65);
        if (lx < cx0 || lx > cx1) continue;
        const ly = 232 + (Math.abs(lampWorldX * 7) % 18);
        const pulse = 0.45 + 0.35 * Math.sin(runtime.time * 2.4 + lampWorldX * 0.1);
        ctx.fillStyle = `rgba(250, 214, 114, ${(pulse * 0.35).toFixed(2)})`;
        ctx.fillRect(lx - 2, ly - 2, 5, 5);
        ctx.fillStyle = "#fad672";
        ctx.fillRect(lx, ly, 1, 2);
      }

      // Step 3: Terraced cliff abutments with stone courses & hanging emerald vines on both canyon rims!
      for (const [edgeX, side] of [[rawL - 6, -1], [rawR - 6, 1]]) {
        if (edgeX + 16 < 0 || edgeX > VIRTUAL_W) continue;
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(edgeX - 1, cz.launchY + 3, 14, VIRTUAL_H - cz.launchY);
        ctx.fillStyle = "#3a3854";
        ctx.fillRect(edgeX + (side < 0 ? 0 : 1), cz.launchY + 4, 11, VIRTUAL_H - cz.launchY);
        ctx.fillStyle = "#525274";
        for (let cy = cz.launchY + 7; cy < VIRTUAL_H; cy += 9) {
          ctx.fillRect(edgeX + 2, cy, 8, 4);
        }
        ctx.fillStyle = "#3f7a62";
        ctx.fillRect(edgeX + (side < 0 ? 8 : 2), cz.launchY + 4, 2, 16);
        ctx.fillRect(edgeX + (side < 0 ? 5 : 5), cz.launchY + 4, 2, 10);
      }

      // Step 4: Carved ancient stone aqueduct spire pier under 13196..13236 (flared capital, lancet candle niche & mossy base!)
      const spX = Math.round(13196 - intCamX);
      if (spX > -64 && spX < VIRTUAL_W + 64) {
        // Flared stone corbel bracket right beneath the deck ledge
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(spX - 4, 149, 48, 9);
        ctx.fillRect(spX - 1, 156, 42, VIRTUAL_H - 156);
        ctx.fillStyle = "#2d3048";
        ctx.fillRect(spX + 1, 156, 38, VIRTUAL_H - 156);
        ctx.fillStyle = "#484e6e";
        ctx.fillRect(spX - 2, 150, 44, 6);
        ctx.fillStyle = "#626a8e";
        ctx.fillRect(spX - 1, 151, 42, 2);
        // Ashlar masonry courses with sunlit west edge highlight
        for (let sy = 160; sy < VIRTUAL_H; sy += 10) {
          ctx.fillStyle = "#3f4564";
          ctx.fillRect(spX + 2, sy, 36, 5);
          ctx.fillStyle = "#5c6588";
          ctx.fillRect(spX + 2, sy, 6, 4);
          ctx.fillStyle = "rgba(27, 18, 36, 0.42)";
          ctx.fillRect(spX + 2, sy + 5, 36, 1);
        }
        // Arched lancet recess niche & faint warm ruin vigil candle
        ctx.fillStyle = "#181529";
        ctx.fillRect(spX + 14, 178, 12, 22);
        ctx.fillRect(spX + 16, 174, 8, 4);
        const candleGlow = ctx.createRadialGradient(spX + 20, 192, 1, spX + 20, 192, 14);
        candleGlow.addColorStop(0, "rgba(250, 214, 114, 0.36)");
        candleGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = candleGlow;
        ctx.beginPath(); ctx.arc(spX + 20, 192, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fad672";
        ctx.fillRect(spX + 19, 191, 2, 3);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(spX + 19, 190, 1, 1);
        // Draped emerald ivy clinging to pier corners
        ctx.fillStyle = "#3f7a62";
        ctx.fillRect(spX + 1, 156, 3, 24);
        ctx.fillRect(spX + 36, 156, 3, 18);
      }

      // Step 5: Soft rounded cloud/mist banks drifting gently across the chasm depths
      for (let mi = 0; mi < 4; mi++) {
        const mw = 48 + (mi % 2) * 18;
        const mx = cx0 + (((Math.floor(runtime.time * (7 + mi * 2.5) + mi * 112)) % Math.max(64, spanW + 80)) - 40);
        const my = 216 + mi * 12;
        if (mx + mw < cx0 || mx > cx1) continue;
        const drawL = Math.max(cx0, mx);
        const drawR = Math.min(cx1, mx + mw);
        if (drawR - drawL < 6) continue;
        ctx.fillStyle = "rgba(186, 188, 228, 0.13)";
        ctx.fillRect(drawL, my, drawR - drawL, 4);
        ctx.fillRect(drawL + 6, my - 3, Math.max(0, drawR - drawL - 12), 3);
      }
    }
    // Warm amber takeoff lanterns on both stone lips
    for (const edgeX of [cz.x0 - 4, cz.x1 + 2]) {
      const ex = Math.round(edgeX - intCamX);
      if (ex > -8 && ex < VIRTUAL_W + 8) {
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(ex - 2, cz.launchY - 4, 5, 5);
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(ex - 1, cz.launchY - 3, 3, 3);
      }
    }
  }
}

function drawCourseProps(camX, drawWorldPrompt = null) {
  ctx.save();
  const intCamX = Math.round(camX);
  // Course 1 striped conservatory cloth awning + wooden climbable pier ladders
  for (const aw of COURSE_AWNINGS) {
    const ax0 = Math.round(aw.x0 - intCamX);
    const ax1 = Math.round(aw.x1 - intCamX);
    if (ax1 < -16 || ax0 > VIRTUAL_W + 16) continue;
    const sag = Math.round((runtime.awningSag?.[aw.id] || 0) * 8);
    // Grounded timber support posts plunging straight into the canal bed so the awning never floats!
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(ax0 - 2, aw.y - 2, 5, VIRTUAL_H - aw.y + 4);
    ctx.fillRect(ax1 - 2, aw.y - 2, 5, VIRTUAL_H - aw.y + 4);
    ctx.fillStyle = "#5c3c2e";
    ctx.fillRect(ax0 - 1, aw.y - 1, 3, VIRTUAL_H - aw.y + 2);
    ctx.fillRect(ax1 - 1, aw.y - 1, 3, VIRTUAL_H - aw.y + 2);
    ctx.strokeStyle = PAL.inkDeep;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ax0, aw.y);
    ctx.quadraticCurveTo((ax0 + ax1) * 0.5, aw.y + 6 + sag, ax1, aw.y);
    ctx.stroke();
    ctx.strokeStyle = "#b82e34";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax0, aw.y);
    ctx.quadraticCurveTo((ax0 + ax1) * 0.5, aw.y + 6 + sag, ax1, aw.y);
    ctx.stroke();
    // Cream scalloped stripe ticks
    ctx.fillStyle = PAL.creamPaper;
    for (let tx = ax0 + 6; tx < ax1 - 4; tx += 10) {
      const t = (tx - ax0) / (ax1 - ax0);
      const ty = Math.round(aw.y + 4 * t * (1 - t) * (6 + sag));
      ctx.fillRect(tx, ty - 1, 4, 3);
    }
  }
  // Course 2 two taut weathered burgundy/gold festival cloth banners
  for (const bn of COURSE_BANNERS) {
    const bx0 = Math.round(bn.x0 - intCamX);
    const bx1 = Math.round(bn.x1 - intCamX);
    if (bx1 < -16 || bx0 > VIRTUAL_W + 16) continue;
    const sag = Math.round((runtime.bannerSag?.[bn.id] || 0) * 12);
    const midY = bn.y + 5 + sag;
    // Grounded canyon mooring posts with timber cap finials & diagonal braces down into mist.
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(bx0 - 3, bn.y - 6, 6, VIRTUAL_H - bn.y + 8);
    ctx.fillRect(bx1 - 3, bn.y - 6, 6, VIRTUAL_H - bn.y + 8);
    ctx.fillStyle = "#5c3c2e";
    ctx.fillRect(bx0 - 2, bn.y - 5, 4, VIRTUAL_H - bn.y + 6);
    ctx.fillRect(bx1 - 2, bn.y - 5, 4, VIRTUAL_H - bn.y + 6);
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(bx0 - 2, bn.y - 6, 4, 2);
    ctx.fillRect(bx1 - 2, bn.y - 6, 4, 2);
    // Diagonal timber knee-braces supporting mooring posts
    ctx.strokeStyle = "#4f2e2b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx0 + 1, bn.y + 12); ctx.lineTo(bx0 + 12, bn.y + 2);
    ctx.moveTo(bx1 - 1, bn.y + 12); ctx.lineTo(bx1 - 12, bn.y + 2);
    ctx.stroke();
    // Outlined curved festival cloth banner with diamond stitching & fluttering gold tassels
    ctx.strokeStyle = PAL.inkDeep;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(bx0, bn.y);
    ctx.quadraticCurveTo((bx0 + bx1) * 0.5, midY, bx1, bn.y);
    ctx.stroke();
    ctx.strokeStyle = "#8a2d43";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(bx0, bn.y);
    ctx.quadraticCurveTo((bx0 + bx1) * 0.5, midY, bx1, bn.y);
    ctx.stroke();
    ctx.strokeStyle = PAL.goldGlow;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx0, bn.y - 1.5);
    ctx.quadraticCurveTo((bx0 + bx1) * 0.5, midY - 1.5, bx1, bn.y - 1.5);
    ctx.stroke();
    const spanLen = bx1 - bx0;
    for (let tx = bx0 + 18; tx < bx1 - 14; tx += 22) {
      const u = (tx - bx0) / Math.max(1, spanLen);
      const cy = Math.round((1 - u) * (1 - u) * bn.y + 2 * (1 - u) * u * midY + u * u * bn.y);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(tx, cy - 1, 2, 2);
      const sway = Math.round(Math.sin(runtime.time * 4.5 + tx * 0.08) * 1.4);
      ctx.fillStyle = "#b82e34";
      ctx.fillRect(tx + sway, cy + 3, 2, 5);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(tx + sway, cy + 7, 2, 2);
    }
  }
  // Climbable wooden pier ladders & dangling braided ivy ropes
  for (const cl of COURSE_CLIMBABLES) {
    const lx = Math.round(cl.x - intCamX);
    if (lx < -16 || lx > VIRTUAL_W + 16) continue;
    if (cl.kind === "ladder") {
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(lx - 5, cl.topY, 2, cl.bottomY - cl.topY);
      ctx.fillRect(lx + 3, cl.topY, 2, cl.bottomY - cl.topY);
      for (let ry = cl.topY + 5; ry < cl.bottomY; ry += 7) {
        ctx.fillStyle = "#3a221d";
        ctx.fillRect(lx - 5, ry, 10, 2);
        ctx.fillStyle = "#c99464";
        ctx.fillRect(lx - 4, ry, 8, 1);
      }
    } else {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(lx - 2, cl.topY, 4, cl.bottomY - cl.topY);
      ctx.fillStyle = "#3f7a62";
      ctx.fillRect(lx - 1, cl.topY, 2, cl.bottomY - cl.topY);
      for (let iy = cl.topY + 6; iy < cl.bottomY; iy += 10) {
        ctx.fillStyle = "#5fb57a";
        ctx.fillRect(lx - 3 + (Math.floor((iy - cl.topY) / 10) % 2) * 4, iy, 3, 3);
      }
    }
    if (drawWorldPrompt && Math.abs(runtime.player.x - cl.x) < 28 && runtime.player.y > cl.topY + 12) {
      drawWorldPrompt(cl.x, cl.topY - 26, "W CLIMB");
    }
  }
  ctx.restore();
}

function drawWaterBodies(camX) {
  let anyVisible = false;
  // Deep indigo-to-silver misty gorge backdrop inside the non-water Kite Ridge Chasm (2432..2720)!
  const kiteChasmL = Math.round(2432 - camX);
  const kiteChasmR = Math.round(2720 - camX);
  if (kiteChasmR > 0 && kiteChasmL < VIRTUAL_W) {
    const kx0 = Math.max(0, kiteChasmL);
    const kx1 = Math.min(VIRTUAL_W, kiteChasmR);
    const kiteGrad = ctx.createLinearGradient(0, 202, 0, VIRTUAL_H);
    kiteGrad.addColorStop(0, "rgba(25, 33, 60, 0)");
    kiteGrad.addColorStop(0.35, "rgba(25, 33, 60, 0.72)");
    kiteGrad.addColorStop(1, "rgba(24, 30, 50, 0.88)");
    ctx.fillStyle = kiteGrad;
    ctx.fillRect(kx0, 202, kx1 - kx0, VIRTUAL_H - 202);
    for (let mi = 0; mi < 3; mi++) {
      const mx = Math.round(kiteChasmL + ((mi * 88 + runtime.time * (6 + mi * 2)) % 240));
      const my = Math.round(228 + (mi % 2) * 14 + Math.sin(runtime.time * 1.2 + mi) * 3);
      ctx.fillStyle = "rgba(201, 235, 242, 0.16)";
      ctx.fillRect(mx, my, 42, 7);
      ctx.fillRect(mx + 8, my - 3, 24, 3);
    }
    for (const [edgeX, side] of [[kiteChasmL - 4, -1], [kiteChasmR - 6, 1]]) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(edgeX, 206, 10, 68);
      ctx.fillStyle = "#3a3d56";
      ctx.fillRect(edgeX + (side < 0 ? 1 : 2), 206, 7, 68);
    }
  }
  // Deep indigo-to-silver misty gorge backdrop inside the non-water Twilight Ruin Chasm (11856..12128)!
  const ruinChasmL = Math.round(11856 - camX);
  const ruinChasmR = Math.round(12128 - camX);
  if (ruinChasmR > 0 && ruinChasmL < VIRTUAL_W) {
    const cx0 = Math.max(0, ruinChasmL);
    const cx1 = Math.min(VIRTUAL_W, ruinChasmR);
    const abyssGrad = ctx.createLinearGradient(0, 200, 0, VIRTUAL_H);
    abyssGrad.addColorStop(0, "rgba(25, 33, 60, 0)");
    abyssGrad.addColorStop(0.35, "rgba(25, 33, 60, 0.72)");
    abyssGrad.addColorStop(1, "rgba(116, 134, 178, 0.62)");
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(cx0, 200, cx1 - cx0, VIRTUAL_H - 200);
    for (let mi = 0; mi < 3; mi++) {
      const mx = Math.round(ruinChasmL + ((mi * 88 + runtime.time * (6 + mi * 2)) % 240));
      const my = Math.round(230 + (mi % 2) * 14 + Math.sin(runtime.time * 1.2 + mi) * 3);
      ctx.fillStyle = "rgba(201, 235, 242, 0.16)";
      ctx.fillRect(mx, my, 42, 7);
      ctx.fillRect(mx + 8, my - 3, 24, 3);
    }
    for (const [edgeX, side] of [[ruinChasmL - 4, -1], [ruinChasmR - 6, 1]]) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(edgeX, 204, 10, 68);
      ctx.fillStyle = "#3a3d56";
      ctx.fillRect(edgeX + (side < 0 ? 1 : 2), 204, 7, 68);
    }
  }
  for (const wz of WATER_ZONES) {
    if (wz.x1 - camX > 0 && wz.x0 - camX < VIRTUAL_W) { anyVisible = true; break; }
  }
  if (!anyVisible) return;

  reflectCtx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  drawBackdrop(reflectCtx, camX);
  drawPoppy(reflectCtx, camX, false, true);
  // Reflect R. alongside Poppy in all ponds & beneath Forever Pier so he is never a missing reflection!
  if (imgs.companion) {
    let reflHeroX = null;
    let reflHeroY = 192;
    let reflFacing = 1;
    let reflCol = 0;
    if (runtime.coopMoments?.handHold?.active) {
      reflHeroX = runtime.coopMoments.handHold.heroX;
      reflHeroY = runtime.coopMoments.handHold.heroY ?? runtime.player.y;
      reflFacing = runtime.coopMoments.handHold.heroFacing ?? runtime.player.facing;
      reflCol = Math.abs(runtime.player.vx) > 6 ? (Math.floor((runtime.player.walkPhase || runtime.time * 4)) % 2 === 0 ? 1 : 2) : 0;
    } else if (runtime.stoneDuel?.active) {
      const sd = runtime.stoneDuel;
      reflHeroX = Number.isFinite(sd.heroX) ? sd.heroX : (sd.spot.x - (sd.dir || 1) * 32);
      reflHeroY = Number.isFinite(sd.heroY) ? sd.heroY : (sd.spot.y ?? 208);
      reflFacing = sd.dir ?? sd.spot.dir ?? 1;
    } else if (runtime.cutscene) {
      reflHeroX = runtime.cutscene.companionX;
      reflHeroY = 192;
      reflFacing = -1;
    } else {
      const nearCameo = runtime.cameos.find((cm) => cm.active && Math.abs(cm.curX - runtime.player.x) < 260);
      if (nearCameo) {
        reflHeroX = nearCameo.curX;
        reflHeroY = nearCameo.curY ?? nearCameo.y;
        reflFacing = nearCameo.facing ?? 1;
      }
    }
    if (reflHeroX !== null) {
      const rhx = Math.round(reflHeroX - camX);
      if (rhx > -48 && rhx < VIRTUAL_W + 48) {
        reflectCtx.save();
        reflectCtx.translate(rhx, Math.round(reflHeroY));
        if (reflFacing < 0) reflectCtx.scale(-1, 1);
        reflectCtx.drawImage(imgs.companion, reflCol * 48, 0, 48, 48, -24, -42, 48, 48);
        reflectCtx.restore();
      }
    }
  }

  flipCtx.save();
  flipCtx.clearRect(0, 0, VIRTUAL_W, 76);
  flipCtx.translate(0, 76);
  flipCtx.scale(1, -1);
  flipCtx.drawImage(reflectCanvas, 0, 140, VIRTUAL_W, 76, 0, 0, VIRTUAL_W, 76);
  flipCtx.restore();

  const waterAnim = Math.floor(runtime.time * 2.5) % 4;
  const wfAnim = Math.floor(runtime.time * 5.0) % 2;

  for (const wz of WATER_ZONES) {
    const vis0 = Math.max(0, Math.round(wz.x0 - camX));
    const vis1 = Math.min(VIRTUAL_W, Math.round(wz.x1 - camX));
    if (vis1 <= vis0) continue;

    if (wz.waterfallX) {
      const wx = wz.waterfallX - camX;
      // Solid mossy rock cliff headwall & ledge behind the waterfall spout so water never starts in mid-air!
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(wx - 8, 138, 48, Math.max(10, wz.surfaceY - 134));
      ctx.fillStyle = "#3c3b4f";
      ctx.fillRect(wx - 6, 140, 44, Math.max(8, wz.surfaceY - 136));
      ctx.fillStyle = "#565a70";
      ctx.fillRect(wx - 4, 140, 10, Math.max(8, wz.surfaceY - 138));
      ctx.fillStyle = "#48745e";
      ctx.fillRect(wx - 9, 136, 50, 6);
      ctx.fillStyle = "#78b853";
      ctx.fillRect(wx - 7, 136, 46, 2);
      ctx.drawImage(imgs.tiles, (12 + wfAnim) * TILE, 48, TILE, TILE, wx, 146, TILE, TILE);
      ctx.drawImage(imgs.tiles, (12 + wfAnim) * TILE, 48, TILE, TILE, wx + TILE, 146, TILE, TILE);
      for (let wy = 162; wy < wz.surfaceY + 4; wy += 16) {
        ctx.drawImage(imgs.tiles, (14 + wfAnim) * TILE, 48, TILE, TILE, wx, wy, TILE, TILE);
        ctx.drawImage(imgs.tiles, (14 + wfAnim) * TILE, 48, TILE, TILE, wx + TILE, wy, TILE, TILE);
      }
      ctx.fillStyle = PAL.waterFoam;
      for (let mx = -4; mx < 36; mx += 6) {
        ctx.fillRect(wx + mx, wz.surfaceY - 2 + Math.round(Math.sin(runtime.time * 5 + mx)), 5, 3);
      }
    }

    const baseFill = wz.style === "jade" ? PAL.midPine : wz.style === "lotus" ? "#30587a" : wz.style === "moon" ? "#1c335d" : PAL.waterMid;
    ctx.fillStyle = baseFill;
    ctx.fillRect(vis0, wz.surfaceY, vis1 - vis0, VIRTUAL_H - wz.surfaceY);

    for (let dy = 0; dy < VIRTUAL_H - wz.surfaceY; dy += 2) {
      const bandH = Math.min(2, VIRTUAL_H - wz.surfaceY - dy);
      const srcY = wz.underPier
        ? Math.min(74, 22 + Math.floor(dy * 0.96))
        : Math.min(74, Math.floor(dy * 1.15));
      const shift = Math.round(Math.sin(dy * 0.34 + runtime.time * 3.6) * 1.6);
      ctx.globalAlpha = wz.underPier ? (dy < 32 ? 0.48 : 0.32) : (dy < 22 ? 0.38 : 0.22);
      ctx.drawImage(flipCanvas, vis0, srcY, vis1 - vis0, bandH, vis0 + shift, wz.surfaceY + 2 + dy, vis1 - vis0, bandH);
    }
    ctx.globalAlpha = 1;

    const rowTile = wz.style === "jade" ? 4 : 3;
    const colStart = wz.style === "jade" ? 8 + (waterAnim % 2) : waterAnim;
    for (let wx = wz.x0; wx < wz.x1; wx += TILE) {
      const sx = wx - camX;
      if (sx >= -16 && sx <= VIRTUAL_W) ctx.drawImage(imgs.tiles, colStart * TILE, rowTile * TILE, TILE, TILE, sx, wz.surfaceY, TILE, TILE);
    }
    ctx.fillStyle = PAL.waterFoam;
    for (let sy = wz.surfaceY + 10; sy < VIRTUAL_H - 4; sy += 9) {
      const rx = vis0 + ((Math.floor(runtime.time * 4.5 + sy * 7)) % Math.max(12, vis1 - vis0 - 12));
      ctx.fillRect(rx, sy, 8, 1);
    }
    // Gentle expanding oval raindrop rings on all visible ponds while raining!
    if (runtime.rainAlpha > 0.25) {
      const spanW = Math.max(20, vis1 - vis0 - 16);
      ctx.save();
      ctx.strokeStyle = PAL.waterFoam;
      ctx.lineWidth = 1;
      for (let ri = 0; ri < 6; ri++) {
        const ringPhase = (runtime.time * 0.95 + ri * 0.37) % 1;
        const rCenterX = vis0 + 8 + ((ri * 73 + Math.floor((runtime.time * 0.95 + ri * 0.37)) * 41) % spanW);
        const rCenterY = wz.surfaceY + 5 + (ri % 3) * 8;
        const rx = 2 + ringPhase * 9;
        const ry = 1 + ringPhase * 2.8;
        ctx.globalAlpha = Math.max(0, (1 - ringPhase) * 0.58 * runtime.rainAlpha);
        ctx.beginPath();
        ctx.ellipse(Math.round(rCenterX), Math.round(rCenterY), rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const r of runtime.ripples) {
      if (r.x < wz.x0 || r.x > wz.x1) continue;
      const t = r.life / r.maxLife;
      const rw = Math.round(6 + t * 28);
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.fillRect(Math.round(r.x - camX - rw / 2), wz.surfaceY + 2, rw, 1);
      ctx.globalAlpha = 1;
    }
    for (const stX of wz.stones) {
      const sx = stX - camX;
      if (sx >= -20 && sx <= VIRTUAL_W + 20) ctx.drawImage(imgs.tiles, 64, 32, TILE, TILE, sx, wz.surfaceY - 9, TILE, TILE);
    }
    if (wz.boatX !== null) {
      const bx = Math.round(wz.boatX + Math.sin(runtime.time * 0.65 + wz.x0) * 14 - camX);
      if (bx > -24 && bx < VIRTUAL_W + 24) ctx.drawImage(imgs.boat, bx, Math.round(wz.surfaceY + 6 + Math.sin(runtime.time * 2.2) * 1.2));
      // Paper Boat Fleet sidequest reward floats extra paper boats across every pond!
      if (runtime.stats.sidequestsDone.has("sq-fish")) {
        for (const off of [-34, 34]) {
          const ex = bx + off;
          if (ex > -24 && ex < VIRTUAL_W + 24) {
            ctx.drawImage(imgs.boat, ex, Math.round(wz.surfaceY + 9 + Math.cos(runtime.time * 2.5 + off) * 1.2));
          }
        }
      }
    }
  }
}

function drawTerrain(camX) {
  const intCamX = Math.round(camX);
  for (let si = 0; si < TERRAIN_SPANS.length; si++) {
    const span = TERRAIN_SPANS[si];
    if (span.x1 - intCamX < -16 || span.x0 - intCamX > VIRTUAL_W + 16) continue;
    const prevSpan = si > 0 && Math.abs(TERRAIN_SPANS[si - 1].x1 - span.x0) <= 4 ? TERRAIN_SPANS[si - 1] : null;
    const nextSpan = si + 1 < TERRAIN_SPANS.length && Math.abs(TERRAIN_SPANS[si + 1].x0 - span.x1) <= 4 ? TERRAIN_SPANS[si + 1] : null;
    const biome = BIOMES.find((b) => b.id === span.biome) || BIOMES[0];
    const isDarkRock = biome.id === "bamboo" || biome.id === "ruins" || biome.id === "shrine";
    const strataImg = isDarkRock ? imgs.groundStrataStone : imgs.groundStrata;

    const hasFlushLeft = Boolean(prevSpan && prevSpan.y === span.y);
    const hasFlushRight = Boolean(nextSpan && nextSpan.y === span.y);

    for (let wx = span.x0; wx < span.x1; wx += TILE) {
      const sx = wx - intCamX;
      if (sx < -16 || sx > VIRTUAL_W) continue;
      const tileW = Math.min(TILE, span.x1 - wx);
      const isLeft = wx === span.x0 && !hasFlushLeft;
      const isRight = wx + TILE >= span.x1 && !hasFlushRight;
      const tx = Math.floor(wx / TILE);
      const hash = (tx * 7 + span.y) | 0;
      let col = 1;
      let row = biome.groundRow;
      if (biome.id === "meadow" || biome.id === "cliffside") { col = isLeft ? 0 : isRight ? 7 : 1 + (Math.abs(hash) % 6); row = 0; }
      else if (biome.id === "bamboo") { col = isLeft ? 0 : isRight ? 3 : 1 + (Math.abs(hash) % 2); row = 4; }
      else if (biome.id === "lotus") { col = isLeft ? 0 : isRight ? 3 : 1 + (Math.abs(hash) % 2); row = 5; }
      else if (biome.id === "ruins") { col = isLeft ? 14 : 15; row = 4; }
      else if (biome.id === "shrine") { col = isLeft ? 4 : isRight ? 7 : 5 + (Math.abs(hash) % 2); row = 5; }
      // Over Forever Pier (x >= 16340), render open timber boardwalk & pilings so moonlit sea reflects below!
      if (wx >= FOREVER_PIER_X0) {
        ctx.fillStyle = "#4f2e2b";
        ctx.fillRect(sx, span.y + 4, tileW, 8);
        ctx.fillStyle = "#864f3b";
        ctx.fillRect(sx, span.y + 2, tileW, 4);
        ctx.fillStyle = "#d9a86c";
        ctx.fillRect(sx + 1, span.y + 1, Math.max(0, tileW - 2), 2);
        if ((wx - FOREVER_PIER_X0) % 64 < TILE) {
          ctx.fillStyle = "#1b1224";
          ctx.fillRect(sx + 4, span.y + 11, 8, VIRTUAL_H - (span.y + 11));
          ctx.fillStyle = "#5c3c2e";
          ctx.fillRect(sx + 5, span.y + 11, 6, VIRTUAL_H - (span.y + 11));
        }
        continue;
      }
      ctx.drawImage(imgs.tiles, col * TILE, row * TILE, tileW, TILE, sx, span.y, tileW, TILE);

      // Smooth continuous 256x64 organic earth & mossy slate strata (16-tile wave) + unique column flecks!
      if (strataImg) {
        const subX = (((tx % 16) + 16) % 16) * TILE;
        const depth = Math.max(0, VIRTUAL_H - (span.y + TILE));
        const drawH = Math.min(64, depth);
        ctx.drawImage(strataImg, subX, 0, tileW, drawH, sx, span.y + TILE, tileW, drawH);
        if (depth > 64) {
          ctx.fillStyle = isDarkRock ? "#111220" : "#1a1118";
          ctx.fillRect(sx, span.y + TILE + 64, tileW, depth - 64);
        }
        // Subtle deterministic stone/quartz accent breaking even 256px repetition!
        const fh = Math.abs((tx * 97 + Math.floor(tx / 16) * 31) % 100);
        if (fh < 36) {
          const fx = sx + 2 + (fh % 11);
          const fy = span.y + TILE + 6 + ((fh * 7) % Math.max(12, drawH - 12));
          ctx.fillStyle = isDarkRock ? "rgba(130, 168, 182, 0.35)" : "rgba(156, 122, 98, 0.38)";
          ctx.fillRect(fx, fy, (fh % 3) + 2, 2);
        }
      }
      // Subtle organic grass/moss overhang tuft lip (breaks ruler-straight soil edge!).
      const lipH = 2 + (Math.abs(tx * 11 + span.y) % 3);
      ctx.fillStyle = "rgba(18, 12, 24, 0.28)";
      ctx.fillRect(sx, span.y + TILE, TILE, lipH);
      ctx.fillStyle = "rgba(14, 10, 22, 0.34)";
      ctx.fillRect(sx, VIRTUAL_H - 18, TILE, 18);

      // Smooth 48px dithered seam blend near touching cross-biome borders (e.g. Bamboo stone -> Lotus earth!).
      if (prevSpan && prevSpan.biome !== span.biome && wx - span.x0 < 48) {
        const t = 1 - (wx - span.x0) / 48;
        const prevDark = prevSpan.biome === "bamboo" || prevSpan.biome === "ruins" || prevSpan.biome === "shrine";
        ctx.fillStyle = prevDark ? `rgba(38, 42, 68, ${(t * 0.58).toFixed(2)})` : `rgba(68, 46, 38, ${(t * 0.58).toFixed(2)})`;
        ctx.fillRect(sx, span.y + 4, TILE, VIRTUAL_H - (span.y + 4));
      }
      if (nextSpan && nextSpan.biome !== span.biome && span.x1 - (wx + TILE) < 48) {
        const t = 1 - (span.x1 - (wx + TILE)) / 48;
        const nextDark = nextSpan.biome === "bamboo" || nextSpan.biome === "ruins" || nextSpan.biome === "shrine";
        ctx.fillStyle = nextDark ? `rgba(38, 42, 68, ${(t * 0.58).toFixed(2)})` : `rgba(68, 46, 38, ${(t * 0.58).toFixed(2)})`;
        ctx.fillRect(sx, span.y + 4, TILE, VIRTUAL_H - (span.y + 4));
      }
    }

    // Drape organic mossy retaining rocks & hanging vines across vertical terrain steps/biome seams!
    if (nextSpan && nextSpan.y !== span.y) {
      const seamX = Math.round(span.x1 - camX);
      const topY = Math.min(span.y, nextSpan.y);
      const botY = Math.max(span.y, nextSpan.y);
      // Soft beveled corner stone cap straddling the drop.
      ctx.fillStyle = "#2b323e";
      ctx.fillRect(seamX - 6, topY + 2, 12, botY - topY + 6);
      ctx.fillStyle = "#566474";
      ctx.fillRect(seamX - 5, topY + 2, 10, 4);
      ctx.fillStyle = "#48745e";
      ctx.fillRect(seamX - 6, topY, 12, 3);
      // Trailing moss/vine tendrils draping across the seam wall!
      for (const vxOff of [-4, -1, 3]) {
        const vLen = 10 + (Math.abs(span.x1 + vxOff * 7) % 12);
        ctx.fillStyle = "#365f4e";
        ctx.fillRect(seamX + vxOff, topY + 3, 2, vLen);
        ctx.fillStyle = "#6fa07c";
        ctx.fillRect(seamX + vxOff, topY + 3, 1, Math.max(3, vLen - 4));
      }
    }
    // Stepped mossy stone & timber water embankments on pond/brook edges (eliminates sharp 90-degree dirt cuts).
    const leftWater = span.x1 < FOREVER_PIER_X0 ? WATER_ZONES.find((w) => Math.abs(w.x0 - span.x1) <= 12) : null;
    if (leftWater) {
      const ex = Math.round(span.x1 - camX);
      const ey = span.y;
      const botY = Math.max(ey + 18, leftWater.surfaceY + 12);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(ex - 5, ey + 2, 10, botY - ey);
      ctx.fillStyle = "#3d4559";
      ctx.fillRect(ex - 4, ey + 3, 8, botY - ey - 2);
      ctx.fillStyle = "#5c687d";
      ctx.fillRect(ex - 4, ey + 3, 6, 4);
      ctx.fillStyle = "#48745e";
      ctx.fillRect(ex - 5, ey, 10, 3);
      ctx.fillStyle = "#263638";
      ctx.fillRect(ex - 4, leftWater.surfaceY - 1, 8, 4);
      // Flush stone footing dipping cleanly into the water surface (no floating mid-air nub).
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(ex + 2, leftWater.surfaceY, 7, 5);
      ctx.fillStyle = "#5c687d";
      ctx.fillRect(ex + 3, leftWater.surfaceY + 1, 5, 3);
    }
    const rightWater = span.x0 < FOREVER_PIER_X0 ? WATER_ZONES.find((w) => Math.abs(w.x1 - span.x0) <= 12) : null;
    if (rightWater) {
      const ex = Math.round(span.x0 - camX);
      const ey = span.y;
      const botY = Math.max(ey + 18, rightWater.surfaceY + 12);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(ex - 3, ey + 2, 8, botY - ey);
      ctx.fillStyle = "#3d4559";
      ctx.fillRect(ex - 2, ey + 3, 6, botY - ey - 2);
      ctx.fillStyle = "#5c687d";
      ctx.fillRect(ex - 1, ey + 3, 5, 4);
      ctx.fillStyle = "#48745e";
      ctx.fillRect(ex - 3, ey, 8, 3);
      ctx.fillStyle = "#263638";
      ctx.fillRect(ex - 2, rightWater.surfaceY - 1, 6, 4);
    }
  }
}

function drawLighting(camX) {
  const prog = Math.max(0, Math.min(1, camX / (WORLD_WIDTH - VIRTUAL_W)));
  // Smooth crossfaded seasonal ambient tint (dialed softly beneath live sky IBL so colors stay luminous!).
  const [tr, tg, tb, ta] = runtime.seasonTint;
  if (ta > 0.004) {
    ctx.fillStyle = `rgba(${Math.round(tr)}, ${Math.round(tg)}, ${Math.round(tb)}, ${(ta * 0.62).toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  }
  if (runtime.rainAlpha > 0.02) {
    ctx.fillStyle = `rgba(30, 39, 82, ${(runtime.rainAlpha * 0.28).toFixed(2)})`;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  }
  const nightAmt = prog < 0.56 ? 0 : Math.min(0.48, ((prog - 0.56) / 0.34) * 0.48);
  if (nightAmt > 0.03) {
    lightCtx.globalCompositeOperation = "source-over";
    lightCtx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    lightCtx.fillStyle = `rgba(22, 18, 48, ${nightAmt.toFixed(2)})`;
    lightCtx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    lightCtx.globalCompositeOperation = "destination-out";
    const punch = (lx, ly, rad) => {
      if (lx + rad < 0 || lx - rad > VIRTUAL_W || ly + rad < 0 || ly - rad > VIRTUAL_H) return;
      lightCtx.drawImage(lightGlowCanvas, lx - rad, ly - rad, rad * 2, rad * 2);
    };
    const flk = Math.sin(runtime.time * 7.2) * 2;
    for (const l of runtime.lanterns) if (l.lit) punch(l.x + 12 - camX, l.y - 24, 58 + flk);
    for (const lt of LETTERS) if (!runtime.stats.foundIds.has(lt.id)) punch(lt.x + 10 - camX, lt.y + 8, 40 + flk);
    for (const ms of MEMORY_STARS) if (!runtime.stats.memoryIds.has(ms.id)) punch(ms.x - camX, ms.y, 26 + flk);
    punch(16280 - camX, 134, 96 + flk);
    for (const ep of ECHO_PEDESTALS) if (runtime.stats.pedestalsLit.has(ep.id)) punch(ep.x + 16 - camX, ep.y - 18, 52 + flk);
    for (const fj of FIREFLY_JARS) punch(fj.x + 16 - camX, fj.y - 16, runtime.stats.jarsOpen.has(fj.id) ? 58 + flk : 32);
    for (const ms of MARKET_STALLS) {
      if (ms.cell === 2 || ms.cell === 3) punch(ms.x + 48 - camX, ms.y - 34, 82 + flk);
    }
    for (const ma of MARKET_ARCHES) {
      if (ma.id === "arch-night") punch(ma.x + 64 - camX, ma.y - 44, 92 + flk);
    }
    punch(9304 - camX, 152, 86);
    punch(10284 - camX, 138, 86);
    if (runtime.player.x > 16200) {
      for (const lx of [16368, 16528, 16688]) punch(lx + 16 - camX, 184, 98 + flk);
    }
    for (const c of runtime.cameos) {
      if (c.active && c.id === "c-ruins") punch(c.curX - camX, c.y - 26, 76 + flk);
    }
    punch(runtime.player.x - camX, runtime.player.y - 22, runtime.stats.sidequestsDone.has("sq-lanterns") ? 96 : 50);
    ctx.drawImage(lightCanvas, 0, 0);
  }
  // Live sky-sampled image-based atmosphere: hemisphere bounce, sun/moon key shaft & colored lantern spill!
  drawIblAtmospherePass(ctx, VIRTUAL_W, VIRTUAL_H, runtime.ibl, runtime.iblVisibleLights, runtime.rainAlpha);
  if (prog > 0.30) {
    for (const ff of runtime.fireflies) {
      const alpha = 0.4 + 0.55 * Math.sin(runtime.time * ff.speed * 2 + ff.phase);
      if (alpha < 0.25) continue;
      const fx = Math.round(ff.x + Math.sin(runtime.time * ff.speed + ff.phase) * 8 - camX);
      const fy = Math.round(ff.y + Math.cos(runtime.time * 1.1 + ff.phase) * 5);
      if (fx >= -2 && fx <= VIRTUAL_W + 2) { ctx.fillStyle = PAL.goldGlow; ctx.fillRect(fx, fy, 2, 2); }
    }
  }
}

function render() {
  document.body.dataset.inChapter = runtime.activeChapter ? "1" : "0";
  const shakeX = runtime.shake > 0 ? Math.round((Math.random() - 0.5) * runtime.shakeAmp * 2) : 0;
  const shakeY = runtime.shake > 0 ? Math.round((Math.random() - 0.5) * runtime.shakeAmp * 1.5) : 0;
  const camX = Math.round(runtime.camX) + shakeX;
  ctx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  ctx.save();
  if (runtime.zoomTimer > 0 && runtime.zoomAmt > 0.002 && !runtime.indoor) {
    const zu = Math.sin((runtime.zoomTimer / Math.max(0.05, runtime.zoomDur)) * Math.PI);
    const scale = 1 + runtime.zoomAmt * zu;
    const fx = Math.max(40, Math.min(VIRTUAL_W - 40, runtime.zoomFocusX - camX));
    const fy = Math.max(40, Math.min(VIRTUAL_H - 40, runtime.zoomFocusY));
    ctx.translate(fx, fy);
    ctx.scale(scale, scale);
    ctx.translate(-fx, -fy);
  } else if (runtime.rainDance?.active && !runtime.indoor) {
    // Gentle cinematic camera breathing centered on the dancing couple under the umbrella.
    const rd = runtime.rainDance;
    const isBigPose = rd.phase === "finale" || rd.activeChoreo === "cathedral_lift" || rd.activeChoreo === "dip";
    const poseFrac = rd.phase === "finale"
      ? 1
      : (rd.poseKind !== "idle" ? Math.sin(Math.min(1, rd.poseTimer / Math.max(0.25, rd.poseDuration || 0.8)) * Math.PI) : 0);
    const scale = 1.04 + (isBigPose ? 0.09 : 0.04) * poseFrac;
    const fx = Math.max(60, Math.min(VIRTUAL_W - 60, rd.centerX + (rd.glideX || 0) - camX));
    const fy = Math.max(60, Math.min(VIRTUAL_H - 40, rd.groundY - 34));
    ctx.translate(fx, fy);
    ctx.scale(scale, scale);
    ctx.translate(-fx, -fy);
  }
  ctx.translate(0, shakeY);

  // Render cozy enterable indoor Tea & Letter Shop cleanly (+ cat speech bubble!).
  if (runtime.indoor) {
    const sb = document.getElementById("speechBubble");
    if (sb) {
      if (runtime.indoor.catBubble) {
        document.getElementById("speechName").textContent = "Fireplace Cat";
        document.getElementById("speechText").textContent = runtime.indoor.catBubble.text;
        const offX = VIRTUAL_W < 480
          ? Math.max(VIRTUAL_W - 458, Math.min(-22, Math.round(VIRTUAL_W * 0.5 - runtime.indoor.x)))
          : (VIRTUAL_W - 480) * 0.5;
        const pctX = Math.max(18, Math.min(82, ((offX + 370) / VIRTUAL_W) * 100));
        sb.style.left = `${pctX.toFixed(1)}%`;
        sb.style.top = "52%";
        const keyEl = document.getElementById("speechKey");
        if (keyEl) keyEl.hidden = true;
        sb.hidden = false;
      } else {
        sb.hidden = true;
      }
    }
    document.getElementById("whisperBar")?.classList.remove("on");
    document.getElementById("toast")?.classList.add("in-room");
    const indoorGoal = document.getElementById("goalTracker");
    if (indoorGoal) indoorGoal.hidden = true;
    drawIndoorRoom(ctx, runtime.indoor, runtime, imgs, VIRTUAL_W, VIRTUAL_H, drawPixelText, styledPoppyImg, drawEarAccessory, { letters: LETTERS, polaroids: POLAROID_PICKUPS });
    ctx.restore();
    return;
  }
  // Render active self-contained Lantern Festival Chapter + sharp DOM #speechBubble & Signature Moment banner!
  if (runtime.activeChapter) {
    const entry = getChapterSpec(runtime.activeChapter.kind);
    const chBubbles = [];
    document.getElementById("whisperBar")?.classList.remove("on");
    const chGoal = document.getElementById("goalTracker");
    if (chGoal) chGoal.hidden = true;
    if (entry && runtime.activeChapter.state) {
      entry.draw(
        ctx,
        runtime.activeChapter.state,
        styledImgs,
        styledPoppyImg,
        runtime.time,
        VIRTUAL_W,
        VIRTUAL_H,
        drawPixelText,
        chBubbles,
        PERSONAL_CONFIG.herNickname || "Poppy",
        PERSONAL_CONFIG.yourName || "R."
      );
    }
    const chBubbleEl = document.getElementById("speechBubble");
    if (chBubbleEl) {
      if (chBubbles.length > 0 && !runtime.modalOpen) {
        chBubbles.sort((a, b) => (a.priority - b.priority) || (a.dist - b.dist));
        const pick = chBubbles[0];
        document.getElementById("speechName").textContent = pick.name;
        document.getElementById("speechText").textContent = pick.text;
        const keyEl = document.getElementById("speechKey");
        if (keyEl) keyEl.hidden = true;
        chBubbleEl.hidden = false;
        const stageW = chBubbleEl.parentElement?.clientWidth || 480;
        const halfW = Math.min(stageW * 0.42, (chBubbleEl.offsetWidth || 200) * 0.5);
        const rawX = (pick.screenX / VIRTUAL_W) * stageW;
        const clampedX = Math.max(halfW + 10, Math.min(stageW - halfW - 10, rawX));
        const pctY = Math.max(20, Math.min(68, (pick.headY / VIRTUAL_H) * 100));
        chBubbleEl.style.left = `${clampedX.toFixed(1)}px`;
        chBubbleEl.style.top = `${pctY.toFixed(1)}%`;
      } else {
        chBubbleEl.hidden = true;
      }
    }
    drawSignatureOverlay(ctx, runtime, VIRTUAL_W, VIRTUAL_H, drawPixelText);
    ctx.restore();
    return;
  }
  document.getElementById("toast")?.classList.remove("in-room");

  // Single-winner floating [E] prompt queue: prevents two yellow boxes from EVER overlapping anywhere!
  const promptQueue = [];
  const drawWorldPrompt = (worldX, worldY, label, priority = 0) => {
    const isHandheld = Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
    let shownLabel = label;
    if (isHandheld && typeof shownLabel === "string") {
      shownLabel = shownLabel
        .replace(/^E /, "A ")
        .replace(/^W /, "UP ")
        .replace(/^SPACE /, "UP ")
        .replace(/^Q /, "L ")
        .replace(/^F /, "R ");
    }
    const dist = Math.abs(runtime.player.x - worldX);
    promptQueue.push({ worldX, worldY, label: shownLabel, priority, dist });
  };
  const flushWorldPrompt = () => {
    const inQuiet = runtime.player.x >= QUIET_SNOW_WALK_X0 && !runtime.stats.finaleShown;
    const bridgeBlocksPrompt = Boolean(runtime.storyBridge && !runtime.storyBridge.exitingWalk);
    if (!promptQueue.length || inQuiet || runtime.rainDance?.active || runtime.chapterTransition || bridgeBlocksPrompt || runtime.cutscene) { runtime.activePrompt = null; return; }
    promptQueue.sort((a, b) => (b.priority - a.priority) || (a.dist - b.dist));
    const win = promptQueue[0];
    runtime.activePrompt = win;
    const px = Math.round(win.worldX - camX);
    const py = Math.round(win.worldY + Math.sin(runtime.time * 5.2) * 1.5);
    if (px < -10 || px > VIRTUAL_W + 10) return;
    const w = win.label.length * 4 + 8;
    ctx.fillStyle = "rgba(24, 16, 34, 0.92)";
    ctx.fillRect(Math.round(px - w / 2), py - 9, w, 9);
    ctx.strokeStyle = PAL.goldGlow;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(px - w / 2) + 0.5, py - 8.5, w - 1, 8);
    drawPixelText(ctx, Math.round(px - (win.label.length * 4) / 2), py - 7, win.label, PAL.goldGlow, PAL.inkDeep);
  };

  // Sample live sky image-based lighting (IBL) and gather visible colored emitters once per frame.
  const iblTodKey = TOD_MODES[runtime.stats.todModeIdx]?.id || "auto";
  const iblBiomeId = biomeAt(runtime.player.x)?.id || "meadow";
  sampleSkyEnvironment(runtime.ibl, drawBlendedSky, VIRTUAL_W, VIRTUAL_H, iblTodKey, camX, iblBiomeId, runtime.rainAlpha || 0);
  runtime.iblVisibleLights = collectVisibleLights(runtime, camX, VIRTUAL_W, {
    letters: LETTERS,
    memoryStars: MEMORY_STARS,
    echoPedestals: ECHO_PEDESTALS,
    fireflyJars: FIREFLY_JARS,
    marketStalls: MARKET_STALLS,
    marketArches: MARKET_ARCHES,
  });

  drawBackdrop(ctx, camX);
  drawCourseBackdrops(camX);
  drawWaterBodies(camX);
  drawTerrain(camX);
  drawCourseProps(camX, drawWorldPrompt);
  drawMicroWorldUnderlay(ctx, runtime.microAnim, runtime, camX, runtime.time, VIRTUAL_W);

  // Bespoke 16-Bit Outerworld Chapter Landmarks (including the 148px Starlight Clocktower exterior!) + Waiting R.!
  for (const entry of CHAPTER_GATE_LIST) {
    const gx = Math.round(entry.gate.x - camX);
    if (gx < -96 || gx > VIRTUAL_W + 96) continue;
    const gy = entry.gate.y;
    const cleared = Boolean(
      (runtime.stats.memory?.beatsCleared?.[entry.kind] || 0) >= 3
      || runtime.stats.memory?.festivalLights?.includes(entry.kind)
      || (entry.kind === "market" && runtime.stats.memory?.festivalLights?.includes("market_lantern"))
      || (entry.kind === "tower" && runtime.stats.memory?.festivalLights?.includes("clocktower"))
      || (entry.kind === "ice" && runtime.stats.memory?.festivalLights?.includes("ice_rescue"))
    );
    const sway = Math.round(Math.sin(runtime.time * 3.4 + entry.gate.x) * 1.5);

    if (entry.kind === "tower") {
      // MONUMENTAL OUTERWORLD STARLIGHT CLOCKTOWER (195px tall, 114px wide with buttresses, belfry bell & giant r=23 live dial!)
      ctx.save();
      const baseW = 72;
      const halfW = 36;
      const shaftTopY = gy - 144;
      const dialCy = gy - 104;
      const dialR = 23;

      // Grounded stone plinth & twin flanking Gothic flying buttresses (anchors wide heroic silhouette!)
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 56, gy - 12, 112, 12);
      ctx.fillRect(gx - 52, gy - 54, 18, 44);
      ctx.fillRect(gx + 34, gy - 54, 18, 44);
      ctx.fillStyle = "#3f4158";
      ctx.fillRect(gx - 54, gy - 10, 108, 10);
      ctx.fillRect(gx - 50, gy - 52, 14, 42);
      ctx.fillRect(gx + 36, gy - 52, 14, 42);
      ctx.fillStyle = "#626480";
      ctx.fillRect(gx - 50, gy - 52, 5, 42);
      ctx.fillRect(gx + 36, gy - 52, 5, 42);
      // Sloped stone buttress caps
      ctx.fillStyle = PAL.inkDeep;
      ctx.beginPath(); ctx.moveTo(gx - 54, gy - 52); ctx.lineTo(gx - 35, gy - 72); ctx.lineTo(gx - 35, gy - 52); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(gx + 54, gy - 52); ctx.lineTo(gx + 35, gy - 72); ctx.lineTo(gx + 35, gy - 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#767691";
      ctx.beginPath(); ctx.moveTo(gx - 51, gy - 53); ctx.lineTo(gx - 36, gy - 69); ctx.lineTo(gx - 36, gy - 53); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(gx + 51, gy - 53); ctx.lineTo(gx + 36, gy - 69); ctx.lineTo(gx + 36, gy - 53); ctx.closePath(); ctx.fill();

      // Main towering stone masonry shaft
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - halfW - 2, shaftTopY, baseW + 4, gy - shaftTopY);
      ctx.fillStyle = "#4c4d66";
      ctx.fillRect(gx - halfW, shaftTopY + 2, baseW, gy - shaftTopY - 2);
      // Shaded east wall plane for crisp 3D depth
      ctx.fillStyle = "#3a3c54";
      ctx.fillRect(gx + 14, shaftTopY + 2, halfW - 14, gy - shaftTopY - 2);
      // Ashlar stone course lines & alternating corner quoins
      ctx.fillStyle = "rgba(27, 18, 36, 0.34)";
      for (let sy = shaftTopY + 14; sy < gy - 4; sy += 12) {
        ctx.fillRect(gx - halfW, sy, baseW, 1);
      }
      ctx.fillStyle = "#626480";
      for (let qy = shaftTopY + 8; qy < gy - 12; qy += 16) {
        ctx.fillRect(gx - halfW, qy, 8, 8);
        ctx.fillStyle = "#464860";
        ctx.fillRect(gx + halfW - 8, qy + 8, 8, 8);
        ctx.fillStyle = "#626480";
      }
      // Tall climbing ivy vines draping up the sunlit west face
      ctx.fillStyle = "#2d5f4c";
      for (let iy = gy - 118; iy < gy - 10; iy += 9) {
        const wobble = ((iy % 18 === 0) ? 3 : 0);
        ctx.fillRect(gx - 33 + wobble, iy, 6, 6);
        if (iy > gy - 82) ctx.fillRect(gx - 28 - (wobble ? 2 : 0), iy + 3, 4, 4);
      }
      ctx.fillStyle = "#3f7a62";
      for (let iy = gy - 116; iy < gy - 12; iy += 18) {
        ctx.fillRect(gx - 32, iy, 4, 4);
      }

      // Open arched stone belfry deck above the clock dial with swaying bronze Great Bell!
      const belfryTopY = gy - 166;
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 39, shaftTopY - 3, 78, 8);
      ctx.fillStyle = "#767691";
      ctx.fillRect(gx - 37, shaftTopY - 1, 74, 4);
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 30, belfryTopY, 60, 24);
      ctx.fillStyle = "#23263d";
      ctx.fillRect(gx - 26, belfryTopY + 3, 52, 20);
      // Warm belfry interior lantern glow & swaying bronze bell
      const bellGlow = ctx.createRadialGradient(gx, belfryTopY + 14, 2, gx, belfryTopY + 14, 20);
      bellGlow.addColorStop(0, "rgba(250, 214, 114, 0.35)");
      bellGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = bellGlow;
      ctx.fillRect(gx - 22, belfryTopY + 2, 44, 22);
      const bellSway = Math.round(Math.sin(runtime.time * 2.1) * 1.4);
      ctx.fillStyle = "#c89442";
      ctx.fillRect(gx - 6 + bellSway, belfryTopY + 7, 12, 10);
      ctx.fillRect(gx - 8 + bellSway, belfryTopY + 15, 16, 4);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(gx - 4 + bellSway, belfryTopY + 9, 3, 7);
      // Twin slender belfry corner columns
      ctx.fillStyle = "#626480";
      ctx.fillRect(gx - 29, belfryTopY + 2, 5, 22);
      ctx.fillRect(gx + 24, belfryTopY + 2, 5, 22);
      ctx.fillRect(gx - 2, belfryTopY + 2, 4, 22);

      // Steep Gothic slate spire + twin corner turret pinnacles + gleaming brass finial (apex y = gy - 196)!
      for (const txOff of [-33, 33]) {
        ctx.fillStyle = PAL.inkDeep;
        ctx.beginPath(); ctx.moveTo(gx + txOff, shaftTopY - 22); ctx.lineTo(gx + txOff + 7, shaftTopY - 2); ctx.lineTo(gx + txOff - 7, shaftTopY - 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#2b3252";
        ctx.beginPath(); ctx.moveTo(gx + txOff, shaftTopY - 19); ctx.lineTo(gx + txOff + 5, shaftTopY - 3); ctx.lineTo(gx + txOff - 5, shaftTopY - 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(gx + txOff, shaftTopY - 24, 1, 3);
      }
      ctx.fillStyle = PAL.inkDeep;
      ctx.beginPath(); ctx.moveTo(gx, gy - 194); ctx.lineTo(gx + 36, belfryTopY + 2); ctx.lineTo(gx - 36, belfryTopY + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2b3252";
      ctx.beginPath(); ctx.moveTo(gx, gy - 191); ctx.lineTo(gx + 32, belfryTopY + 1); ctx.lineTo(gx - 32, belfryTopY + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3f4a73";
      ctx.beginPath(); ctx.moveTo(gx, gy - 191); ctx.lineTo(gx, belfryTopY + 1); ctx.lineTo(gx - 32, belfryTopY + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(gx - 1, gy - 201, 2, 8);
      ctx.fillRect(gx - 4, gy - 198, 8, 2);

      // Pair of tall mullioned stained-glass lancet windows flanking below the clock face
      for (const winOff of [-22, 16]) {
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(gx + winOff - 1, gy - 68, 8, 26);
        ctx.fillStyle = "#e8b45c";
        ctx.fillRect(gx + winOff, gy - 66, 6, 22);
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(gx + winOff + 1, gy - 64, 4, 8);
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(gx + winOff + 2, gy - 66, 1, 22);
        ctx.fillRect(gx + winOff, gy - 55, 6, 1);
      }

      // GIANT illuminated stained-glass Clock Face (r = 23px) with 12 gold ticks & exact live local time!
      const dialGlow = ctx.createRadialGradient(gx, dialCy, 6, gx, dialCy, 36);
      dialGlow.addColorStop(0, "rgba(250, 214, 114, 0.44)");
      dialGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = dialGlow;
      ctx.beginPath(); ctx.arc(gx, dialCy, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.inkDeep;
      ctx.beginPath(); ctx.arc(gx, dialCy, dialR + 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c89442";
      ctx.beginPath(); ctx.arc(gx, dialCy, dialR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.inkDeep;
      ctx.beginPath(); ctx.arc(gx, dialCy, dialR - 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff4e2";
      ctx.beginPath(); ctx.arc(gx, dialCy, dialR - 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e2c391";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(gx, dialCy, dialR - 8, 0, Math.PI * 2); ctx.stroke();

      // 12 crisp hour tick marks (cardinals slightly bolder!)
      for (let tickIdx = 0; tickIdx < 12; tickIdx++) {
        const tickAng = -Math.PI * 0.5 + (tickIdx / 12) * Math.PI * 2;
        const innerR = tickIdx % 3 === 0 ? dialR - 8 : dialR - 6;
        const outerR = dialR - 4.5;
        ctx.strokeStyle = tickIdx % 3 === 0 ? PAL.inkDeep : "#8f6742";
        ctx.lineWidth = tickIdx % 3 === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(tickAng) * innerR, dialCy + Math.sin(tickAng) * innerR);
        ctx.lineTo(gx + Math.cos(tickAng) * outerR, dialCy + Math.sin(tickAng) * outerR);
        ctx.stroke();
      }

      // Live local system time hands (exact sub-pixel centered pivot, zero Math.round quantization error!)
      const towerNow = new Date();
      const towerSec = towerNow.getSeconds();
      const towerMinAng = -Math.PI * 0.5 + ((towerNow.getMinutes() + towerSec / 60) / 60) * Math.PI * 2;
      const towerHourAng = -Math.PI * 0.5 + (((towerNow.getHours() % 12) + towerNow.getMinutes() / 60 + towerSec / 3600) / 12) * Math.PI * 2;
      const towerSecAng = -Math.PI * 0.5 + (towerSec / 60) * Math.PI * 2;
      ctx.strokeStyle = PAL.inkDeep;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, dialCy);
      ctx.lineTo(gx + Math.cos(towerHourAng) * 10.5, dialCy + Math.sin(towerHourAng) * 10.5);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, dialCy);
      ctx.lineTo(gx + Math.cos(towerMinAng) * 15, dialCy + Math.sin(towerMinAng) * 15);
      ctx.stroke();
      ctx.strokeStyle = "#d83e3b";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(gx, dialCy);
      ctx.lineTo(gx + Math.cos(towerSecAng) * 16.2, dialCy + Math.sin(towerSecAng) * 16.2);
      ctx.stroke();
      ctx.fillStyle = PAL.goldGlow;
      ctx.beginPath();
      ctx.arc(gx, dialCy, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Grand arched cathedral oak portal doorway + warm flanking brass sconces
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 15, gy - 34, 30, 34);
      ctx.beginPath(); ctx.arc(gx, gy - 34, 15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#6e4236";
      ctx.fillRect(gx - 12, gy - 32, 24, 32);
      ctx.beginPath(); ctx.arc(gx, gy - 32, 12, Math.PI, 0); ctx.fill();
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx, gy - 43, 1, 43);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(gx - 5, gy - 16, 2, 2);
      ctx.fillRect(gx + 3, gy - 16, 2, 2);
      for (const sOff of [-22, 18]) {
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(gx + sOff - 1, gy - 36, 5, 8);
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(gx + sOff, gy - 35, 3, 5);
      }
      ctx.restore();
    } else if (entry.kind === "kite") {
      // Windmill Ridge Kite Launch Stand: wicker basket with crimson/teal kites + fluttering festival windsock pole!
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 16, gy - 48, 4, 48);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(gx - 15, gy - 47, 2, 46);
      // Fluttering coral-gold windsock
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 13, gy - 46, 17, 7);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(gx - 12, gy - 45, 9, 5);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(gx - 3, gy - 45 + (sway > 0 ? 1 : 0), 6, 4);
      // Wicker kite basket & leaning crimson diamond kite
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 6, gy - 15, 16, 15);
      ctx.fillStyle = "#c89442";
      ctx.fillRect(gx - 5, gy - 14, 14, 13);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(gx - 2, gy - 23, 7, 9);
      ctx.fillStyle = "#58a0c4";
      ctx.fillRect(gx + 3, gy - 21, 6, 8);
    } else if (entry.kind === "cart") {
      // Parked Hilltop Cider Cart heaped with red/gold apples & wooden spoked wheel!
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 20, gy - 22, 38, 14);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(gx - 18, gy - 20, 34, 11);
      ctx.fillStyle = "#d9a86c";
      ctx.fillRect(gx - 18, gy - 15, 34, 2);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(gx - 12, gy - 25, 6, 5);
      ctx.fillRect(gx + 4, gy - 25, 6, 5);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(gx - 4, gy - 26, 6, 5);
      // Spoked wheel on wooden chock
      ctx.fillStyle = PAL.inkDeep;
      ctx.beginPath(); ctx.arc(gx - 8, gy - 7, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(gx + 10, gy - 7, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c89442";
      ctx.beginPath(); ctx.arc(gx - 8, gy - 7, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(gx + 10, gy - 7, 5, 0, Math.PI * 2); ctx.fill();
    } else if (entry.kind === "market" && imgs.marketArch) {
      // Authentic Night Market Entrance Archway hung with glowing festival lanterns!
      ctx.drawImage(imgs.marketArch, gx - 44, gy - 76, 88, 76);
    } else if (entry.kind === "fog" && imgs.ruinArch) {
      // Silver-Mist Ruin Sanctuary Archway with glowing beacon lantern!
      ctx.drawImage(imgs.ruinArch, gx - 36, gy - 68, 72, 68);
      ctx.fillStyle = "rgba(140, 224, 210, 0.24)";
      ctx.beginPath(); ctx.arc(gx, gy - 26, 16, 0, Math.PI * 2); ctx.fill();
    } else {
      // Frozen Lake Skate Jetty / Fallback Cedar & Lantern Gate
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 15, gy - 42, 4, 42);
      ctx.fillRect(gx + 11, gy - 42, 4, 42);
      ctx.fillRect(gx - 18, gy - 46, 36, 5);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(gx - 14, gy - 41, 2, 40);
      ctx.fillRect(gx + 12, gy - 41, 2, 40);
      ctx.fillStyle = cleared ? PAL.goldGlow : "#58a0c4";
      ctx.fillRect(gx - 17, gy - 45, 34, 3);
      ctx.fillStyle = "rgba(201, 235, 242, 0.28)";
      ctx.beginPath(); ctx.arc(gx + sway, gy - 31, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(gx - 3 + sway, gy - 35, 6, 8);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(gx - 2 + sway, gy - 34, 4, 6);
    }

    if (Math.abs(runtime.player.x - entry.gate.x) < 48) {
      const promptY = entry.kind === "tower" ? gy - 54 : gy - 52;
      drawWorldPrompt(entry.gate.x, promptY, entry.gate.prompt, 4);
    }
  }
  const cRainSpot = runtime.cameos.find((cm) => cm.id === "c-rain");
  if (
    !runtime.rainDance?.active
    && !runtime.rainMoment
    && Math.abs(runtime.player.x - RAIN_DANCE_SPOT.x) < 88
  ) {
    const promptX = cRainSpot?.active && Math.abs(cRainSpot.curX - RAIN_DANCE_SPOT.x) < 96
      ? Math.round((RAIN_DANCE_SPOT.x + cRainSpot.curX) * 0.5)
      : RAIN_DANCE_SPOT.x;
    // Place prompt cleanly BELOW their feet so R.'s overhead speech bubble never hides the Rain Dance button!
    drawWorldPrompt(promptX, RAIN_DANCE_SPOT.y + 18, RAIN_DANCE_SPOT.prompt, 7);
  }

  // Muddy bank patches (wet dark clay crust + sheen lip!).
  for (const mz of MUD_ZONES) {
    const x0 = Math.round(mz.x0 - camX);
    const w = Math.round(mz.x1 - mz.x0);
    if (x0 + w < -8 || x0 > VIRTUAL_W + 8) continue;
    ctx.fillStyle = "#4c2f24";
    ctx.fillRect(x0, mz.y, w, 5);
    ctx.fillStyle = "#6d4834";
    ctx.fillRect(x0 + 2, mz.y + 1, Math.max(0, w - 4), 2);
    ctx.fillStyle = "rgba(252, 228, 188, 0.22)";
    for (let sx = 4; sx < w - 6; sx += 11) {
      ctx.fillRect(x0 + sx, mz.y + 1, 4, 1);
    }
  }
  // Reflective shallow ground puddles + concentric footstep/rain ripples!
  for (const pd of PUDDLE_SPOTS) {
    const px = Math.round(pd.x - camX);
    if (px + pd.w < -8 || px > VIRTUAL_W + 8) continue;
    ctx.fillStyle = PAL.waterDeep;
    ctx.fillRect(px, pd.y, pd.w, 3);
    ctx.fillStyle = PAL.waterBright;
    ctx.fillRect(px + 2, pd.y, pd.w - 4, 2);
    const shimmer = (Math.floor(runtime.time * 5.0 + pd.x) % Math.max(4, pd.w - 8));
    ctx.fillStyle = PAL.waterFoam;
    ctx.fillRect(px + 2 + shimmer, pd.y, 4, 1);
    if (runtime.rainAlpha > 0.25) {
      const pPhase = (runtime.time * 1.15 + pd.x * 0.07) % 1;
      ctx.save();
      ctx.strokeStyle = PAL.waterFoam;
      ctx.lineWidth = 1;
      ctx.globalAlpha = Math.max(0, (1 - pPhase) * 0.65 * runtime.rainAlpha);
      ctx.beginPath();
      ctx.ellipse(px + Math.round(pd.w * 0.5), pd.y + 1, 2 + pPhase * Math.min(8, pd.w * 0.35), 1 + pPhase * 1.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  for (const pr of runtime.puddleRipples) {
    const t = pr.life / pr.maxLife;
    const rw = Math.round(4 + t * 14);
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.fillStyle = PAL.waterFoam;
    ctx.fillRect(Math.round(pr.x - camX - rw / 2), pr.y + 1, rw, 1);
    ctx.globalAlpha = 1;
  }
  // Persistent muddy/wet/scuff footprints fading gently behind Poppy!
  for (const fp of runtime.footprints) {
    const fx = Math.round(fp.x - camX);
    if (fx < -4 || fx > VIRTUAL_W + 4) continue;
    const fade = Math.max(0, 1 - fp.life / fp.maxLife);
    ctx.globalAlpha = fade * 0.85;
    ctx.fillStyle = fp.kind === "mud" ? "#5d3b2b" : fp.kind === "wet" ? PAL.waterDeep : "rgba(255,244,226,0.55)";
    ctx.fillRect(fx - 1, fp.y, 3, 1);
    if (fp.kind === "mud") ctx.fillRect(fx, fp.y + 1, 2, 1);
    ctx.globalAlpha = 1;
  }

  // Stone windbreak walls in Cliffside Gust-Tunnel!
  for (const wall of WINDBREAK_WALLS) {
    const wx = wall.x - camX;
    if (wx > -32 && wx < VIRTUAL_W + 16) ctx.drawImage(imgs.windbreak, wx, wall.y);
  }
  // Visual gust streaks sweeping west across Gust-Tunnel!
  if (runtime.gust.state !== "calm" && camX + VIRTUAL_W > GUST_ZONE.x0 && camX < GUST_ZONE.x1) {
    const count = runtime.gust.state === "blast" ? 9 : 3;
    ctx.fillStyle = runtime.gust.state === "blast" ? PAL.cloudLit : PAL.skyCream;
    for (let i = 0; i < count; i++) {
      const gx = (GUST_ZONE.x1 - ((runtime.time * (runtime.gust.state === "blast" ? 260 : 90) + i * 37) % 160)) - camX;
      const gy = 132 + (i * 19) % 58;
      ctx.fillRect(Math.round(gx), gy, runtime.gust.state === "blast" ? 20 : 8, 1);
    }
  }

  // Catenary glowing warm festival lantern garlands strung between key landmarks!
  for (const ls of LANTERN_STRINGS) {
    const sx0 = ls.x0 - camX;
    const sx1 = ls.x1 - camX;
    if (sx1 < -20 || sx0 > VIRTUAL_W + 20) continue;
    ctx.strokeStyle = "rgba(44, 27, 51, 0.72)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = sx0 + (sx1 - sx0) * t;
      const sag = Math.sin(t * Math.PI) * 16 + Math.sin(runtime.time * 1.8 + ls.x0 * 0.01) * Math.sin(t * Math.PI) * 1.5;
      const y = ls.y0 + (ls.y1 - ls.y0) * t + sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 1; i < ls.count; i++) {
      const t = i / ls.count;
      const lx = Math.round(sx0 + (sx1 - sx0) * t);
      const sag = Math.sin(t * Math.PI) * 16 + Math.sin(runtime.time * 1.8 + ls.x0 * 0.01) * Math.sin(t * Math.PI) * 1.5;
      const ly = Math.round(ls.y0 + (ls.y1 - ls.y0) * t + sag);
      ctx.fillStyle = i % 2 === 0 ? "rgba(250, 214, 114, 0.30)" : "rgba(248, 188, 200, 0.25)";
      ctx.fillRect(lx - 4, ly - 1, 9, 9);
      ctx.fillStyle = i % 2 === 0 ? PAL.goldGlow : PAL.sakuraLit;
      ctx.fillRect(lx - 2, ly + 1, 4, 4);
      ctx.fillStyle = PAL.cloudLit;
      ctx.fillRect(lx - 1, ly + 2, 2, 2);
    }
  }
  // Swirling Vertical Updraft Wind Thermals (feathery rising ribbons & motes, zero flat box border!).
  for (const up of UPDRAFTS) {
    const ux = Math.round(up.x - camX);
    if (ux + up.w < -16 || ux > VIRTUAL_W + 16) continue;
    const spanH = up.baseY - up.topY;
    const ribbonCol = up.tint === "gold" ? "rgba(250, 214, 114, 0.42)" : up.tint === "jade" ? "rgba(140, 224, 210, 0.42)" : "rgba(252, 244, 226, 0.36)";
    ctx.strokeStyle = ribbonCol;
    ctx.lineWidth = 1;
    for (let r = 0; r < 3; r++) {
      const progress = ((runtime.time * 0.72 + r * 0.33) % 1);
      const yBot = up.baseY - progress * spanH;
      const segLen = Math.min(24, yBot - up.topY);
      if (segLen < 6) continue;
      ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.7;
      ctx.beginPath();
      for (let s = 0; s <= 4; s++) {
        const sy = yBot - (s / 4) * segLen;
        const sx = ux + up.w * 0.5 + Math.sin(runtime.time * 4.5 + r * 2.1 + sy * 0.08) * (up.w * 0.28);
        if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const progress = ((runtime.time * 0.65 + i * 0.25) % 1);
      const py = up.baseY - progress * spanH;
      const px = ux + up.w * 0.5 + Math.sin(runtime.time * 5 + i * 1.9) * (up.w * 0.32);
      ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.85;
      ctx.fillStyle = up.tint === "gold" ? PAL.goldGlow : PAL.cloudLit;
      ctx.fillRect(Math.round(px), Math.round(py), 1, 3);
    }
    ctx.globalAlpha = 1;
  }
  // Continuous catenary overhead cables with grounded timber anchor posts supporting ALL pond & course lanterns!
  const festoons = [
    { id: "brook", x0: 416, x1: 624, yEnd: 130, sag: 12, baseY: 208 },
    { id: "orchard_pond", x0: 4384, x1: 4688, yEnd: 122, sag: 14, baseY: 192 },
    { id: "jade_pool", x0: 6128, x1: 6528, yEnd: 118, sag: 16, baseY: 208 },
    { id: "lotus_west", x0: 7520, x1: 7968, yEnd: 124, sag: 16, baseY: 208 },
    { id: "lotus_east", x0: 8320, x1: 8768, yEnd: 124, sag: 14, baseY: 208 },
    { id: "glass_pond", x0: 9888, x1: 10160, yEnd: 124, sag: 12, baseY: 208 },
    { id: "glass_canal", x0: 10440, x1: 11060, yEnd: 104, sag: 18, baseY: 192 },
    { id: "ruin_spires", x0: 12980, x1: 13600, yEnd: 94, sag: 20, baseY: 208 },
  ];
  for (const fs of festoons) {
    const fx0 = Math.round(fs.x0 - camX);
    const fx1 = Math.round(fs.x1 - camX);
    if (fx1 < -24 || fx0 > VIRTUAL_W + 24) continue;
    // Timber anchor poles with brass caps grounded directly on each stone lip (zero floating cable ends!).
    for (const px of [fx0, fx1]) {
      if (px < -12 || px > VIRTUAL_W + 12) continue;
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(px - 2, fs.yEnd - 3, 5, fs.baseY - fs.yEnd + 5);
      ctx.fillStyle = "#5c3c2e";
      ctx.fillRect(px - 1, fs.yEnd - 2, 3, fs.baseY - fs.yEnd + 4);
      ctx.fillStyle = "#965840";
      ctx.fillRect(px - 1, fs.yEnd - 2, 1, fs.baseY - fs.yEnd + 4);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(px - 2, fs.yEnd - 5, 5, 3);
      ctx.fillStyle = PAL.cloudLit;
      ctx.fillRect(px - 1, fs.yEnd - 4, 2, 1);
    }
    ctx.strokeStyle = "rgba(27, 18, 36, 0.72)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = fx0 + (fx1 - fx0) * t;
      const y = fs.yEnd + Math.sin(t * Math.PI) * fs.sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Handcrafted curved ribbed hanging paper lanterns over ponds, moats & obstacle courses!
  for (const bl of runtime.bounceLanterns) {
    const swayX = bl.swingAmp ? Math.sin(runtime.time * 1.9 + bl.x * 0.04) * bl.swingAmp : 0;
    const bx = Math.round(bl.x + swayX - camX);
    if (bx < -28 || bx > VIRTUAL_W + 28) continue;
    const by = Math.round(bl.y + Math.sin(runtime.time * 2.8 + bl.x * 0.05) * 3 + bl.squash * 4);
    let ropeTopY = null;
    const worldX = bl.x + swayX;
    const fs = festoons.find((f) => worldX >= f.x0 - 8 && worldX <= f.x1 + 8);
    if (fs) {
      const t = Math.max(0, Math.min(1, (worldX - fs.x0) / (fs.x1 - fs.x0)));
      ropeTopY = Math.round(fs.yEnd + Math.sin(t * Math.PI) * fs.sag);
    }
    drawPaperBounceLantern(ctx, bx, by, runtime.time, bl.x, swayX, Boolean(ropeTopY !== null), bl.squash || 0, ropeTopY);
  }

  // Draw village architecture BEHIND platforms, interactive props, pedestals, mirrors & pickups!
  // Step 1: Atmospheric back-row village depth (hillside cottages first, then stair-alleys & garden gates in front!).
  for (const pass of [0, 1]) {
    for (const vb of VILLAGE_BACKROW) {
      const isHillHouse = vb.cell === 1 || vb.cell === 2;
      if ((pass === 0) !== isHillHouse) continue;
      const drawW = Math.round(128 * vb.scale);
      const drawH = Math.round(112 * vb.scale);
      const vx = Math.round(vb.x - camX);
      if (vx < -drawW - 16 || vx > VIRTUAL_W + 16) continue;
      const bottomY = Math.round(vb.y + (vb.offsetY || 0));
      const vy = bottomY - drawH;
      if (isHillHouse && bottomY < vb.y) {
        const wallX = vx + Math.round(18 * vb.scale);
        const wallW = Math.round(92 * vb.scale);
        ctx.fillStyle = "rgba(62, 56, 82, 0.88)";
        ctx.fillRect(wallX, bottomY - 2, wallW, vb.y - bottomY + 4);
      }
      ctx.globalAlpha = vb.alpha ?? 0.92;
      ctx.drawImage(imgs.villageBackrow, vb.cell * 128, 0, 128, 112, vx, vy, drawW, drawH);
      ctx.globalAlpha = 1;
    }
  }
  // Step 2: Front-row Ghibli village buildings + chimney smoke.
  for (const vh of VILLAGE_HOUSES) {
    const hx = Math.round(vh.x - camX);
    if (hx < -136 || hx > VIRTUAL_W + 16) continue;
    const isExt = vh.sheet === "ext";
    const spriteH = isExt ? 128 : 112;
    const imgSheet = isExt ? imgs.villageHousesExt : imgs.villageHouses;
    ctx.drawImage(imgSheet, vh.cell * 128, 0, 128, spriteH, hx, vh.y - (spriteH - 2), 128, spriteH);
    // Sync every Clock Apothecary attic dial (villageHousesExt cell 0) live to local system time!
    // Exact cream dial bbox in village_houses_ext.png cell 0 is (58..70, 26..38) -> pixel center (64.5, 32.5).
    if (isExt && vh.cell === 0) {
      const nowTime = new Date();
      const nowSec = nowTime.getSeconds();
      const dialCx = hx + 64.5;
      const dialCy = vh.y - (spriteH - 2) + 32.5;
      ctx.fillStyle = PAL.creamPaper;
      ctx.beginPath();
      ctx.arc(dialCx, dialCy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      const minuteAngle = ((nowTime.getMinutes() + nowSec / 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
      const hourAngle = (((nowTime.getHours() % 12) + nowTime.getMinutes() / 60 + nowSec / 3600) / 12) * Math.PI * 2 - Math.PI * 0.5;
      ctx.strokeStyle = PAL.inkDeep;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(dialCx, dialCy);
      ctx.lineTo(dialCx + Math.cos(hourAngle) * 3.1, dialCy + Math.sin(hourAngle) * 3.1);
      ctx.moveTo(dialCx, dialCy);
      ctx.lineTo(dialCx + Math.cos(minuteAngle) * 4.5, dialCy + Math.sin(minuteAngle) * 4.5);
      ctx.stroke();
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(hx + 64, vh.y - (spriteH - 2) + 32, 1, 1);
    }
    const hasChimney = (!isExt && (vh.cell === 0 || vh.cell === 2)) || (isExt && vh.cell === 1);
    if (hasChimney) {
      const chX = isExt ? hx + 98 : vh.cell === 0 ? hx + 92 : hx + 30;
      const chTop = isExt ? vh.y - 106 : vh.cell === 0 ? vh.y - 96 : vh.y - 104;
      for (let si = 0; si < 3; si++) {
        const prog = ((runtime.time * 5.5 + si * 7.5) % 22.5) / 22.5;
        const sy = chTop - prog * 24;
        const puffW = 3 + Math.round(prog * 3);
        const puffH = 2 + Math.round(prog * 2);
        ctx.globalAlpha = Math.max(0, Math.sin(prog * Math.PI) * 0.54);
        ctx.fillStyle = PAL.cloudLit;
        ctx.fillRect(Math.round(chX + Math.sin(runtime.time * 1.6 + si * 2.1) * (1.8 + prog * 2.6)), Math.round(sy), puffW, puffH);
      }
      ctx.globalAlpha = 1;
    }
  }
  for (const ld of LADDERS) {
    const lx = Math.round(ld.x - camX);
    if (lx < -16 || lx > VIRTUAL_W + 16) continue;
    ctx.fillStyle = "#3a221d";
    ctx.fillRect(lx - 5, ld.topY, 2, ld.bottomY - ld.topY);
    ctx.fillRect(lx + 3, ld.topY, 2, ld.bottomY - ld.topY);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(lx - 4, ld.topY, 1, ld.bottomY - ld.topY);
    ctx.fillRect(lx + 4, ld.topY, 1, ld.bottomY - ld.topY);
    for (let ry = ld.topY + 5; ry < ld.bottomY; ry += 7) {
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(lx - 5, ry, 10, 2);
      ctx.fillStyle = "#c99464";
      ctx.fillRect(lx - 4, ry, 8, 1);
    }
    if (Math.abs(runtime.player.x - ld.x) < 28) drawWorldPrompt(ld.x, ld.topY - 6, "W CLIMB");
  }
  for (const ma of MARKET_ARCHES) {
    const sx = Math.round(ma.x - camX);
    if (sx > -140 && sx < VIRTUAL_W + 24) ctx.drawImage(imgs.marketArch, sx, ma.y - 112);
  }
  const pennantCols = [PAL.poppyRed, PAL.goldGlow, PAL.sakuraLit, PAL.waterBright, PAL.creamPaper];
  for (const bs of BUNTING_STRINGS) {
    const sx0 = bs.x0 - camX;
    const sx1 = bs.x1 - camX;
    if (sx1 < -20 || sx0 > VIRTUAL_W + 20) continue;
    ctx.strokeStyle = "rgba(44, 27, 51, 0.78)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = sx0 + (sx1 - sx0) * t;
      const sag = Math.sin(t * Math.PI) * 12 + Math.sin(runtime.time * 2.2 + bs.x0 * 0.01) * Math.sin(t * Math.PI) * 1.4;
      const y = bs.y0 + (bs.y1 - bs.y0) * t + sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 1; i < bs.count; i++) {
      const t = i / bs.count;
      const px = Math.round(sx0 + (sx1 - sx0) * t);
      const sag = Math.sin(t * Math.PI) * 12 + Math.sin(runtime.time * 2.2 + bs.x0 * 0.01) * Math.sin(t * Math.PI) * 1.4;
      const py = Math.round(bs.y0 + (bs.y1 - bs.y0) * t + sag);
      ctx.fillStyle = pennantCols[i % pennantCols.length];
      ctx.beginPath();
      ctx.moveTo(px - 3, py);
      ctx.lineTo(px + 3, py);
      ctx.lineTo(px, py + 6);
      ctx.closePath();
      ctx.fill();
    }
  }
  for (const st of MARKET_STALLS) {
    const sx = Math.round(st.x - camX);
    if (sx < -104 || sx > VIRTUAL_W + 24) continue;
    ctx.drawImage(imgs.marketStalls, st.cell * 96, 0, 96, 80, sx, st.y - 80, 96, 80);
    if (st.cell === 1 || st.cell === 3) {
      const wispBase = st.cell === 1 ? sx + 22 : sx + 68;
      for (let wi = 0; wi < 2; wi++) {
        const wy = st.y - 54 - ((runtime.time * 14 + wi * 9) % 18);
        ctx.globalAlpha = Math.max(0, 0.52 - ((st.y - 54 - wy) / 18) * 0.45);
        ctx.fillStyle = PAL.cloudLit;
        ctx.fillRect(Math.round(wispBase + Math.sin(runtime.time * 3 + wi) * 2), Math.round(wy), 3, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  for (const sp of STATIC_PLATFORMS) {
    const sx = sp.x - camX;
    if (sx < -80 || sx > VIRTUAL_W + 16) continue;
    const count = Math.round(sp.w / TILE);
    for (let i = 0; i < count; i++) ctx.drawImage(imgs.tiles, (i === 0 ? 9 : i === count - 1 ? 11 : 10) * TILE, 32, TILE, TILE, sx + i * TILE, sp.y, TILE, TILE);
  }
  for (const mp of runtime.moving) {
    const sx = Math.round(mp.x - camX);
    // Draw cableway & timber pulley stanchions for non-water gorge rafts (like Kite Ridge m1) so rafts never float in mid-air.
    if (!waterZoneAt((mp.x0 + mp.x1) * 0.5)) {
      const rx0 = Math.round(mp.x0 - 8 - camX);
      const rx1 = Math.round(mp.x1 + 56 - camX);
      if (rx1 >= -24 && rx0 <= VIRTUAL_W + 24) {
        const wireY = Math.round(mp.y0 + 7);
        ctx.fillStyle = "rgba(27, 18, 36, 0.72)";
        ctx.fillRect(rx0, wireY, rx1 - rx0, 1);
        for (const px of [rx0, rx1]) {
          ctx.fillStyle = PAL.inkDeep;
          ctx.fillRect(px - 2, wireY - 2, 5, VIRTUAL_H - wireY + 2);
          ctx.fillStyle = "#5c3c2e";
          ctx.fillRect(px - 1, wireY - 1, 3, VIRTUAL_H - wireY + 1);
        }
      }
    }
    if (sx >= -64 && sx <= VIRTUAL_W + 16) {
      for (let i = 0; i < 3; i++) ctx.drawImage(imgs.tiles, (12 + i) * TILE, 32, TILE, TILE, sx + i * TILE, Math.round(mp.y + (mp.raftDip || 0)), TILE, TILE);
    }
  }
  for (const br of runtime.bridges) {
    const sx = br.x - camX;
    if (sx < -64 || sx > VIRTUAL_W + 16) continue;
    if (br.state === "gone") {
      if (br.courseId) {
        // Clear golden dotted reforming silhouette so player sees pier respawning automatically!
        ctx.save();
        ctx.strokeStyle = "rgba(250, 214, 114, 0.52)";
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(Math.round(sx) + 0.5, br.y + 0.5, br.w - 1, 10);
        ctx.restore();
      }
      continue;
    }
    const jitter = br.state === "shaking" ? Math.round(Math.sin(runtime.time * 55) * 1.4) : 0;
    const bx = Math.round(sx);
    const by = br.y + jitter;
    if (br.courseId) {
      // Grounded stone corbel brackets, vertical rope/timber support shaft & trailing ivy (zero floating slabs!)
      const supCol = br.courseId === "glass_canal" ? "#293f4f" : "#2d2a42";
      const supHi = br.courseId === "glass_canal" ? "#46687d" : "#494666";
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(bx + 4, by + 12, 6, VIRTUAL_H - by);
      ctx.fillRect(bx + br.w - 10, by + 12, 6, VIRTUAL_H - by);
      ctx.fillStyle = supCol;
      ctx.fillRect(bx + 5, by + 12, 4, VIRTUAL_H - by);
      ctx.fillRect(bx + br.w - 9, by + 12, 4, VIRTUAL_H - by);
      ctx.fillStyle = supHi;
      ctx.fillRect(bx + 5, by + 12, 1, VIRTUAL_H - by);
      ctx.fillRect(bx + br.w - 9, by + 12, 1, VIRTUAL_H - by);
      // Horizontal brace & hanging emerald moss vine
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(bx + 3, by + 13, br.w - 6, 3);
      ctx.fillStyle = "#3f7a62";
      ctx.fillRect(bx + Math.round(br.w * 0.45), by + 14, 2, 7);
      ctx.fillRect(bx + Math.round(br.w * 0.45) + 1, by + 20, 2, 3);
    } else {
      // Grounded weathered timber trestle legs & crossbeam for non-course crumbling bridges (like Kite Ridge).
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(bx + 3, by + 11, 6, VIRTUAL_H - by);
      ctx.fillRect(bx + br.w - 9, by + 11, 6, VIRTUAL_H - by);
      ctx.fillStyle = "#5c3c2e";
      ctx.fillRect(bx + 4, by + 11, 4, VIRTUAL_H - by);
      ctx.fillRect(bx + br.w - 8, by + 11, 4, VIRTUAL_H - by);
      ctx.fillStyle = "#864f3b";
      ctx.fillRect(bx + 4, by + 11, 1, VIRTUAL_H - by);
      ctx.fillRect(bx + br.w - 8, by + 11, 1, VIRTUAL_H - by);
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(bx + 3, by + 13, br.w - 6, 3);
    }
    for (let ox = 0; ox < br.w; ox += TILE) ctx.drawImage(imgs.tiles, (br.state === "shaking" ? 8 : 7) * TILE, 32, TILE, TILE, bx + ox, by, TILE, TILE);
  }
  // Handcrafted 16-bit pixel-beaded golden chime dash rings (replaces plain thin stroked circles!)
  for (const cr of COURSE_DASH_RINGS) {
    const rx = Math.round(cr.x - camX);
    if (rx < -24 || rx > VIRTUAL_W + 24) continue;
    const ready = (runtime.courseRingCooldowns?.[cr.id] || 0) <= 0;
    const bob = Math.round(Math.sin(runtime.time * 3.8 + cr.x * 0.05) * 2);
    const ry = cr.y + bob;
    if (ready) {
      const halo = ctx.createRadialGradient(rx, ry, 2, rx, ry, 16);
      halo.addColorStop(0, "rgba(250, 214, 114, 0.34)");
      halo.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(rx, ry, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = ready ? 0.98 : 0.28;
    // Stepped 16-bit pixel-outlined brass ring (18x18 silhouette with thick warm rim!)
    const segs = 12;
    for (let si = 0; si < segs; si++) {
      const ang = (si / segs) * Math.PI * 2;
      const ox = Math.round(rx + Math.cos(ang) * 9);
      const oy = Math.round(ry + Math.sin(ang) * 9);
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(ox - 2, oy - 2, 4, 4);
    }
    for (let si = 0; si < segs; si++) {
      const ang = (si / segs) * Math.PI * 2;
      const ox = Math.round(rx + Math.cos(ang) * 9);
      const oy = Math.round(ry + Math.sin(ang) * 9);
      ctx.fillStyle = ready ? (si % 3 === 0 ? PAL.cloudLit : PAL.goldGlow) : "#7b9ac4";
      ctx.fillRect(ox - 1, oy - 1, 2, 2);
    }
    if (ready) {
      // Three orbiting golden musical sparkle motes!
      for (let mi = 0; mi < 3; mi++) {
        const ma = runtime.time * 2.8 + mi * ((Math.PI * 2) / 3);
        const mx = Math.round(rx + Math.cos(ma) * 13);
        const my = Math.round(ry + Math.sin(ma) * 13);
        ctx.fillStyle = mi === 0 ? PAL.cloudLit : PAL.goldGlow;
        ctx.fillRect(mx - 1, my, 3, 1);
        ctx.fillRect(mx, my - 1, 1, 3);
      }
    }
    ctx.restore();
  }
  const viewCourse = courseAt(camX + VIRTUAL_W * 0.5);
  if (viewCourse?.hasCrosswind) {
    const cw = getCourseWindState(runtime.time);
    ctx.fillStyle = cw.kind === "tailwind" ? "rgba(250, 214, 114, 0.36)" : "rgba(180, 216, 255, 0.36)";
    for (let wi = 0; wi < 6; wi++) {
      const wx = ((runtime.time * 190 * cw.dir + wi * 88) % VIRTUAL_W + VIRTUAL_W) % VIRTUAL_W;
      ctx.fillRect(Math.round(wx), 52 + wi * 24, 18, 1);
    }
  }
  for (const lp of runtime.lilypads) {
    const sx = lp.x - camX;
    if (sx >= -24 && sx <= VIRTUAL_W + 16) {
      const bob = Math.round(Math.sin(runtime.time * 2.2 + lp.phase) * 0.8 + lp.dip * 3);
      ctx.drawImage(imgs.tiles, (lp.dip > 0.25 ? 11 : 10) * TILE, 64, TILE, TILE, sx, lp.y + bob, TILE, TILE);
    }
  }
  // Tiny emerald frogs on Lotus Pond lilypads!
  for (const fr of runtime.frogs) {
    if (fr.state === "gone") continue;
    const fx = Math.round(fr.x - camX - 8);
    if (fx < -20 || fx > VIRTUAL_W + 20) continue;
    const fi = fr.state === "leap" ? 2 : fr.blink;
    ctx.drawImage(imgs.frog, fi * 16, 0, 16, 16, fx, Math.round(fr.y - 10), 16, 16);
  }

  for (let i = 0; i < SCATTER.length; i++) {
    const [sxWorld, sy, kind, variant] = SCATTER[i];
    // Unified gentle valley breeze wave so every flower/reed sways together coherently!
    const breeze = (kind === "flower" || kind === "reed" || kind === "nightflower")
      ? Math.round(Math.sin(runtime.time * 1.9 + sxWorld * 0.03))
      : 0;
    const sx = Math.round(sxWorld - camX + runtime.scatterBend[i] + breeze);
    if (sx < -24 || sx > VIRTUAL_W + 24) continue;
    if (kind === "flower") ctx.drawImage(imgs.tiles, (5 + variant) * TILE, 48, TILE, TILE, sx, sy - 12, TILE, TILE);
    else if (kind === "reed") ctx.drawImage(imgs.tiles, 13 * TILE, 64, TILE, TILE, sx, sy - 14, TILE, TILE);
    else if (kind === "lotus") ctx.drawImage(imgs.tiles, 12 * TILE, 64, TILE, TILE, sx, sy - 10 + Math.round(Math.sin(runtime.time * 2.0 + sxWorld * 0.05)), TILE, TILE);
    else if (kind === "nightflower") ctx.drawImage(imgs.tiles, (8 + variant) * TILE, 80, TILE, TILE, sx, sy - 12, TILE, TILE);
    else if (kind === "petals") ctx.drawImage(imgs.tiles, (14 + variant) * TILE, 80, TILE, TILE, sx, sy - 14, TILE, TILE);
    else if (kind === "bench") {
      ctx.drawImage(imgs.tiles, 12 * TILE, 80, TILE, TILE, sx, sy - 14, TILE, TILE);
      ctx.drawImage(imgs.tiles, 13 * TILE, 80, TILE, TILE, sx + 16, sy - 14, TILE, TILE);
    } else if (kind === "fence_mid") {
      ctx.drawImage(imgs.worldProps, 32, 32, 32, 32, sx, sy - 30, 32, 32);
    } else if (kind === "fence_end") {
      ctx.drawImage(imgs.worldProps, 64, 32, 32, 32, sx, sy - 30, 32, 32);
    } else if (kind === "pinwheel") {
      const fastSpin = Math.abs(sxWorld - runtime.player.x) < 60 ? 12 : 4;
      const frame = Math.floor(runtime.time * fastSpin) % 2;
      ctx.drawImage(imgs.worldProps, (3 + frame) * 32, 32, 32, 32, sx, sy - 30, 32, 32);
    } else if (kind === "pier_lamp") {
      ctx.drawImage(imgs.worldProps, 7 * 32, 32, 32, 32, sx, sy - 30, 32, 32);
      // Warm breathing pixel halo matching stone lanterns!
      const glowA = (0.16 + 0.06 * Math.sin(runtime.time * 2.4 + sxWorld * 0.02)).toFixed(2);
      ctx.fillStyle = `rgba(250, 214, 114, ${glowA})`;
      ctx.fillRect(sx + 9, sy - 27, 14, 12);
    }
  }
  // Interactive world toys: signposts, spyglasses, gramophones, firefly jars, pedestals, cairns, sidequest pickups, falling apples & skipping pebbles!
  for (const sp of SIGNPOSTS) {
    const sx = Math.round(sp.x - camX);
    if (sx > -32 && sx < VIRTUAL_W + 16) ctx.drawImage(imgs.worldProps, 0, 0, 32, 32, sx, sp.y - 30, 32, 32);
  }
  for (const sg of SPYGLASSES) {
    const sx = Math.round(sg.x - camX);
    if (sx > -32 && sx < VIRTUAL_W + 16) ctx.drawImage(imgs.worldProps, 32, 0, 32, 32, sx, sg.y - 30, 32, 32);
  }
  for (const gm of GRAMOPHONES) {
    const sx = Math.round(gm.x - camX);
    if (sx > -32 && sx < VIRTUAL_W + 16) {
      ctx.drawImage(imgs.worldProps, 64, 0, 32, 32, sx, gm.y - 30, 32, 32);
      if ((runtime.stats.musicModeIdx || 0) > 0 || (runtime.gramoNoteTimer || 0) > 0) {
        const activePulse = (runtime.gramoNoteTimer || 0) > 0 ? 1.0 : 0.72;
        ctx.globalAlpha = activePulse;
        for (let ni = 0; ni < 3; ni++) {
          const prog = (runtime.time * 0.85 + ni * 0.33) % 1;
          const nx = Math.round(sx + 16 + Math.sin(runtime.time * 4 + ni * 2.1) * 9 + prog * 6);
          const ny = Math.round(gm.y - 26 - prog * 26);
          ctx.fillStyle = PAL.inkDeep;
          ctx.fillRect(nx - 1, ny - 1, 5, 5);
          ctx.fillStyle = ni % 2 === 0 ? PAL.goldGlow : PAL.sakuraLit;
          ctx.fillRect(nx, ny, 2, 2);
          ctx.fillRect(nx + 2, ny - 3, 1, 4);
        }
        ctx.globalAlpha = 1;
      }
      if ((runtime.gramoBannerTimer || 0) > 0 && runtime.gramoBanner && Math.abs(runtime.player.x - (gm.x + 16)) < 120) {
        const bw = runtime.gramoBanner.length * 4 + 8;
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(Math.round(sx + 16 - bw * 0.5), gm.y - 64, bw, 9);
        ctx.strokeStyle = PAL.goldGlow;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(sx + 16 - bw * 0.5) + 0.5, gm.y - 63.5, bw - 1, 8);
        drawPixelText(ctx, Math.round(sx + 16 - bw * 0.5) + 4, gm.y - 62, runtime.gramoBanner, PAL.goldGlow, PAL.inkDeep);
      }
    }
  }
  // Rising Gold, Jade & Rose Firefly Symphony orbs + permanent glowing Glasshouse canopy!
  if (runtime.djFireflies && runtime.djFireflies.length > 0) {
    for (const df of runtime.djFireflies) {
      const fx = Math.round(df.x - camX);
      if (fx < -20 || fx > VIRTUAL_W + 20) continue;
      const a = Math.max(0, 1 - df.life / df.maxLife);
      ctx.globalAlpha = a * 0.45;
      ctx.fillStyle = df.color;
      ctx.beginPath(); ctx.arc(fx, Math.round(df.y), 7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a;
      ctx.fillRect(fx - 1, Math.round(df.y) - 1, 3, 3);
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(fx, Math.round(df.y), 1, 1);
      ctx.globalAlpha = 1;
    }
  }
  if (runtime.stats.memory?.fireflyDjDone) {
    const colors = [PAL.goldGlow, "#8ce0d2", PAL.sakuraLit];
    for (let pi = 0; pi < 14; pi++) {
      const wx = FIREFLY_DJ_SPOT.x - 160 + pi * 26 + Math.sin(runtime.time * 1.4 + pi) * 14;
      const fx = Math.round(wx - camX);
      if (fx < -12 || fx > VIRTUAL_W + 12) continue;
      const fy = Math.round(62 + (pi % 4) * 18 + Math.cos(runtime.time * 2.1 + pi * 1.3) * 7);
      const twinkle = 0.5 + 0.45 * Math.sin(runtime.time * 3.8 + pi * 2);
      ctx.globalAlpha = twinkle * 0.35;
      ctx.fillStyle = colors[pi % 3];
      ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = twinkle;
      ctx.fillRect(fx - 1, fy - 1, 2, 2);
      ctx.globalAlpha = 1;
    }
  }
  for (const fj of FIREFLY_JARS) {
    const sx = Math.round(fj.x - camX);
    if (sx > -32 && sx < VIRTUAL_W + 16) {
      const opened = runtime.stats.jarsOpen.has(fj.id);
      ctx.drawImage(imgs.worldProps, (opened ? 4 : 3) * 32, 0, 32, 32, sx, fj.y - 28, 32, 32);
    }
  }
  for (const ep of ECHO_PEDESTALS) {
    const sx = Math.round(ep.x - camX);
    if (sx > -32 && sx < VIRTUAL_W + 16) {
      const lit = runtime.stats.pedestalsLit.has(ep.id);
      ctx.drawImage(imgs.worldProps, lit ? 0 : 7 * 32, lit ? 32 : 0, 32, 32, sx, ep.y - 29, 32, 32);
    }
  }
  for (const cn of STONE_CAIRNS) {
    const sx = Math.round(cn.x - camX);
    if (sx > -32 && sx < VIRTUAL_W + 16) {
      const count = Number(runtime.stats.cairnHeights[cn.id] || 1);
      for (let st = 0; st < count; st++) {
        ctx.drawImage(imgs.worldProps, 5 * 32, 32, 32, 32, sx, cn.y - 29 - st * 4, 32, 32);
      }
      if (count >= 5) {
        const fx = Math.round(sx + 16 + Math.cos(runtime.time * 3.2 + cn.x) * 10);
        const fy = Math.round(cn.y - 34 + Math.sin(runtime.time * 4.5 + cn.x) * 4);
        ctx.fillStyle = "rgba(250, 214, 114, 0.34)";
        ctx.fillRect(fx - 3, fy - 3, 7, 7);
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(fx - 1, fy - 1, 3, 3);
      }
    }
  }
  for (const sqp of SIDEQUEST_PICKUPS) {
    if (runtime.stats.pickedSideIds.has(sqp.id)) continue;
    const sx = Math.round(sqp.x - camX);
    if (sx < -24 || sx > VIRTUAL_W + 24) continue;
    const sy = Math.round(sqp.y + Math.sin(runtime.time * 3.1 + sqp.x) * 2);
    if (sqp.kind === "postcard") {
      ctx.drawImage(imgs.worldProps, 5 * 32, 0, 32, 32, sx - 16, sy - 16, 32, 32);
    } else if (sqp.kind === "mint") {
      ctx.fillStyle = "#5c8c42"; ctx.fillRect(sx - 3, sy - 2, 7, 4);
      ctx.fillStyle = PAL.waterFoam; ctx.fillRect(sx - 1, sy - 3, 2, 2);
      ctx.fillStyle = PAL.goldGlow; ctx.fillRect(sx + 1, sy - 1, 2, 2);
    } else if (sqp.kind === "ribbon") {
      ctx.drawImage(imgs.worldProps, 6 * 32, 32, 32, 32, sx - 16, sy - 16, 32, 32);
    }
  }
  for (const ap of runtime.fallingApples) {
    const sx = Math.round(ap.x - camX);
    if (sx > -24 && sx < VIRTUAL_W + 24) ctx.drawImage(imgs.worldProps, 6 * 32, 0, 32, 32, sx - 16, Math.round(ap.y - 16), 32, 32);
  }
  // Concentric expanding ripple rings on pond water from skipping stones!
  for (const rp of runtime.skipRipples) {
    const rx = Math.round(rp.x - camX);
    if (rx < -30 || rx > VIRTUAL_W + 30) continue;
    const u = rp.t / rp.maxLife;
    const w = Math.round(6 + u * 24);
    const h = Math.max(2, Math.round(2 + u * 5));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - u);
    ctx.strokeStyle = rp.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(rx, Math.round(rp.y), w, h, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Crisp large outlined spinning flat skipping stones + motion trails!
  for (const pb of runtime.skippingPebbles) {
    const st = pb.stone || SKIP_STONES[0];
    if (pb.trail && pb.trail.length > 1) {
      for (let ti = 0; ti < pb.trail.length - 1; ti++) {
        const tp = pb.trail[ti];
        const alpha = (ti + 1) / pb.trail.length;
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.fillStyle = pb.perfect ? PAL.goldGlow : st.trail;
        const sz = ti > 4 ? 3 : 2;
        ctx.fillRect(Math.round(tp.x - camX - 1), Math.round(tp.y - 1), sz, sz);
        ctx.restore();
      }
    }
    const sx = Math.round(pb.x - camX);
    const sy = Math.round(pb.y);
    const flatH = Math.abs(Math.cos(pb.spin || 0)) > 0.35 ? 3 : 2;
    // Soft bright halo so the flying stone pops cleanly over dark pond water!
    ctx.fillStyle = pb.perfect ? "rgba(250, 214, 114, 0.42)" : "rgba(255, 250, 232, 0.28)";
    ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
    // Crisp dark rim + bright stone body + specular top gleam!
    ctx.fillStyle = st.rim;
    ctx.fillRect(sx - 4, sy - 2, 8, flatH + 2);
    ctx.fillStyle = st.shade;
    ctx.fillRect(sx - 3, sy - 1, 6, flatH);
    ctx.fillStyle = st.body;
    ctx.fillRect(sx - 3, sy - 1, 6, Math.max(1, flatH - 1));
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(sx - 2, sy - 1, 3, 1);
  }
  // Live in-world Stone-Skipping Aim Arc & Hold-SPACE Power Gauge!
  if (runtime.skipGame) {
    const sg = runtime.skipGame;
    const st = SKIP_STONES[sg.stoneIdx % SKIP_STONES.length];
    const startX = sg.spot.waterX;
    const startY = sg.spot.y - 18;
    const rad = (sg.angleDeg * Math.PI) / 180;
    const previewSpd = (78 + sg.power * 108) * st.speed;
    const vx = sg.spot.dir * Math.cos(rad) * previewSpd;
    const vy = -Math.sin(rad) * previewSpd * 0.9 - 18;
    for (let di = 1; di <= 10; di++) {
      const tt = di * 0.055;
      const ax = Math.round(startX + vx * tt - camX);
      const ay = Math.round(startY + vy * tt + 122 * tt * tt);
      if (ay > sg.spot.waterY + 2) break;
      const inGold = sg.power >= st.sweet[0] && sg.power <= st.sweet[1] && sg.angleDeg <= 20;
      ctx.fillStyle = inGold ? PAL.goldGlow : "#fff4dc";
      ctx.fillRect(ax - 1, ay - 1, 3, 3);
    }
    // Floating power gauge with golden sweet-spot band right above Poppy!
    const gx = Math.round(sg.spot.x - camX - 28);
    const gy = Math.round(sg.spot.y - 54);
    const gw = 56;
    ctx.fillStyle = "rgba(24, 15, 34, 0.94)";
    ctx.fillRect(gx - 2, gy - 12, gw + 4, 22);
    ctx.strokeStyle = PAL.goldGlow;
    ctx.lineWidth = 1;
    ctx.strokeRect(gx - 1.5, gy - 11.5, gw + 3, 21);
    const lbl = sg.charging ? "RELEASE SPACE!" : "HOLD SPACE";
    drawPixelText(ctx, gx + Math.round((gw - lbl.length * 4) / 2), gy - 9, lbl, sg.charging ? PAL.goldGlow : "#fff4dc", PAL.inkDeep);
    // Gauge track + golden sweet spot + live cursor needle.
    ctx.fillStyle = "#332242";
    ctx.fillRect(gx + 2, gy, gw - 4, 6);
    const sw0 = Math.round((gw - 4) * st.sweet[0]);
    const sw1 = Math.round((gw - 4) * st.sweet[1]);
    ctx.fillStyle = "rgba(250, 214, 114, 0.85)";
    ctx.fillRect(gx + 2 + sw0, gy, sw1 - sw0, 6);
    const curX = gx + 2 + Math.round((gw - 6) * sg.power);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(curX, gy - 1, 2, 8);
    // Tiny stone type badge underneath the gauge.
    drawPixelText(ctx, gx + Math.round((gw - st.label.length * 4) / 2), gy + 13, `${st.label}`, st.body, PAL.inkDeep);
  }
  // Earned magical visual rewards around Poppy (Nightingale firefly ring + Stargazer halo!).
  if (runtime.stats.sidequestsDone.has("sq-chimes")) {
    for (let i = 0; i < 4; i++) {
      const ang = runtime.time * 2.2 + (i * Math.PI) / 2;
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(Math.round(runtime.player.x - camX + Math.cos(ang) * 18), Math.round(runtime.player.y - 22 + Math.sin(ang * 1.3) * 8), 2, 2);
    }
  }
  if (runtime.stats.sidequestsDone.has("sq-lanterns")) {
    const hx = Math.round(runtime.player.x - camX);
    const hy = Math.round(runtime.player.y - (runtime.player.crouch ? 38 : 46));
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(hx - 4, hy, 9, 1);
    ctx.fillRect(hx - 2, hy - 1, 5, 1);
  }
  for (const lm of LANDMARKS) {
    if (lm.type === "mailbox" && lm.x - camX > -32 && lm.x - camX < VIRTUAL_W + 16) ctx.drawImage(imgs.mailbox, lm.x - camX, lm.y - 29);
  }
  // Perched tiny pixel finches/sparrows (calm when crouched, burst skyward when startled!).
  for (const bd of runtime.perchedBirds) {
    if (bd.state === "gone") continue;
    const bx = Math.round(bd.x - camX);
    if (bx < -16 || bx > VIRTUAL_W + 16) continue;
    const bodyCol = bd.color === "gold" ? PAL.goldGlow : bd.color === "sakura" ? PAL.sakuraLit : PAL.waterBright;
    const bob = bd.state === "sit" ? (Math.sin(bd.hop) > 0.7 ? -1 : 0) : Math.round(Math.sin(runtime.time * 24) * 2);
    const by = Math.round(bd.y) + bob;
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(bx - 3, by - 4, 6, 4);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(bx - 2, by - 3, 4, 3);
    ctx.fillStyle = PAL.goldAmber;
    ctx.fillRect(bx + 2, by - 2, 1, 1);
    if (bd.state === "fly") {
      ctx.fillStyle = PAL.creamPaper;
      ctx.fillRect(bx - 4, by - 5 + (Math.floor(runtime.time * 12) % 2 ? 0 : 2), 3, 1);
      ctx.fillRect(bx + 1, by - 5 + (Math.floor(runtime.time * 12) % 2 ? 0 : 2), 3, 1);
    }
  }

  // Quiet Ghibli bamboo wind-bells: thin hanging cord, gentle breeze sway & fluttering tanzaku paper tag!
  for (let bi = 0; bi < runtime.bells.length; bi++) {
    const bell = runtime.bells[bi];
    const bx = Math.round(bell.x - camX);
    if (bx < -40 || bx > VIRTUAL_W + 40) continue;
    const sway = Math.sin(runtime.time * 1.9 + bi * 1.4) * (bell.swing > 0.2 ? 3.5 : 1.1);
    ctx.strokeStyle = PAL.inkDeep;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx + 8, Math.max(0, bell.y - 26));
    ctx.lineTo(bx + 8 + sway * 0.4, bell.y + 2);
    ctx.stroke();
    const frame = bell.swing > 0.35 ? 1 : bell.rung ? 2 : 0;
    ctx.drawImage(imgs.windBell, frame * 16, 0, 16, 24, Math.round(bx + sway * 0.5), bell.y, 16, 24);
    // Soft fluttering cream/pink tanzaku wind strip below the chime!
    const tagX = Math.round(bx + 7 + sway);
    const tagY = bell.y + 22;
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(tagX - 1, tagY, 4, 9);
    ctx.fillStyle = bell.rung ? "#f8bcc8" : PAL.creamPaper;
    ctx.fillRect(tagX, tagY + 1, 2, 7);
  }
  // Graceful Firefly Swarm Gather-In Entrance (fireflies spiral in from bamboo canopy before pulsing & flying east!).
  if (runtime.chase.active || runtime.chaseIntro) {
    const introProgress = runtime.chaseIntro ? Math.min(1, runtime.chaseIntro.t / 1.55) : 1;
    const easeIn = introProgress * introProgress * (3 - 2 * introProgress);
    const cx = Math.round(runtime.chase.x - camX);
    const cy = Math.round(runtime.chase.y + Math.sin(runtime.time * 7) * 2);

    if (runtime.chaseIntro && introProgress < 0.99) {
      // 16 fireflies gliding gracefully inward from upper canopy / edges along soft curves (no instant pop!).
      const spread = (1 - easeIn) * 145;
      for (let fi = 0; fi < 16; fi++) {
        const baseAng = fi * (Math.PI * 2 / 16) + (1 - easeIn) * 2.4;
        const arcLift = (1 - easeIn) * (fi % 2 === 0 ? 48 : 22);
        const fx = Math.round(cx + Math.cos(baseAng) * spread);
        const fy = Math.round(cy + Math.sin(baseAng) * (spread * 0.55) - arcLift);
        ctx.fillStyle = "rgba(250, 214, 114, 0.34)";
        ctx.beginPath(); ctx.arc(fx, fy, 4 + easeIn * 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = fi % 3 === 0 ? PAL.cloudLit : PAL.goldGlow;
        ctx.fillRect(fx - 1, fy - 1, 2, 2);
      }
    }

    const pulseR = (28 + Math.sin(runtime.time * 12) * 5) * easeIn;
    if (pulseR > 2) {
      const beacon = ctx.createRadialGradient(cx, cy, 2, cx, cy, pulseR);
      beacon.addColorStop(0, `rgba(255, 249, 210, ${(0.90 * easeIn).toFixed(2)})`);
      beacon.addColorStop(0.45, `rgba(250, 214, 114, ${(0.45 * easeIn).toFixed(2)})`);
      beacon.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = beacon;
      ctx.beginPath(); ctx.arc(cx, cy, pulseR, 0, Math.PI * 2); ctx.fill();
    }
    const coreScale = Math.max(0, easeIn);
    if (coreScale > 0.25) {
      for (let oi = 0; oi < 7; oi++) {
        const ang = runtime.time * 5.2 + oi * (Math.PI * 2 / 7);
        const orbitX = 12 * coreScale;
        const orbitY = 9 * coreScale;
        ctx.fillStyle = oi % 2 === 0 ? PAL.goldGlow : PAL.cloudLit;
        ctx.fillRect(Math.round(cx + Math.cos(ang) * orbitX) - 1, Math.round(cy + Math.sin(ang) * orbitY) - 1, 3, 3);
      }
      const boxR = Math.round(5 * coreScale);
      const innerR = Math.max(1, Math.round(4 * coreScale));
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(cx - boxR, cy - boxR, boxR * 2, boxR * 2);
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);
      ctx.fillStyle = PAL.cloudLit;
      ctx.fillRect(cx - 2, cy - 2, 4, 4);
    }
    if (runtime.chase.active && cx > 22 && cx < VIRTUAL_W - 22) {
      drawWorldPrompt(runtime.chase.x, runtime.chase.y - 24, "CATCH SWARM", 6);
    } else if (runtime.chase.active) {
      const edgeRight = cx >= VIRTUAL_W - 22;
      const distM = Math.max(1, Math.round(Math.abs(runtime.chase.x - runtime.player.x) / 16));
      const tag = edgeRight ? `SWARM ${distM}M ->` : `<- SWARM ${distM}M`;
      const bw = tag.length * 4 + 8;
      const bx = edgeRight ? VIRTUAL_W - bw - 8 : 8;
      const by = Math.max(46, Math.min(200, cy - 5));
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(bx, by, bw, 10);
      ctx.strokeStyle = PAL.goldGlow;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 9);
      drawPixelText(ctx, bx + 4, by + 2, tag, PAL.goldGlow, PAL.inkDeep);
    }
  }
  // Sleepy Giant Calico Cat with crisp 1:1 pixel breathing (paws stay grounded!).
  const catX = Math.round(runtime.cat.x - camX);
  if (catX > -56 && catX < VIRTUAL_W + 40) {
    const cf = runtime.cat.awake ? (runtime.cat.wakeTimer > 0.4 ? 2 : 3) : (Math.floor(runtime.time * 1.4) % 2);
    const breathLift = runtime.cat.awake ? 0 : (Math.sin(runtime.time * 1.9) > 0.3 ? -1 : 0);
    if (breathLift !== 0) {
      ctx.drawImage(imgs.giantCat, cf * 48, 0, 48, 28, catX, runtime.cat.y - 44 + breathLift, 48, 28);
      ctx.drawImage(imgs.giantCat, cf * 48, 27, 48, 21, catX, runtime.cat.y - 17, 48, 21);
    } else {
      ctx.drawImage(imgs.giantCat, cf * 48, 0, 48, 48, catX, runtime.cat.y - 44, 48, 48);
    }
    if (!runtime.cat.awake) drawPixelText(ctx, catX + 18, runtime.cat.y - 42 - Math.round(Math.sin(runtime.time * 2) * 2), "ZZZ", PAL.skyCream, PAL.inkPlum);
  }

  const thornFrame = Math.floor(runtime.time * 3.5) % 2;
  for (let ti = 0; ti < THORNS.length; ti++) {
    const th = THORNS[ti];
    const sx = th.x - camX;
    if (sx < -80 || sx > VIRTUAL_W + 20) continue;
    const flat = (runtime.thornPatchState?.[`th-${ti}`]?.flattenTimer || 0) > 0;
    if (flat) {
      for (let i = 0; i < th.count; i++) {
        ctx.fillStyle = "#3a221d";
        ctx.fillRect(Math.round(sx + i * TILE + 1), th.y + 12, TILE - 2, 4);
        ctx.fillStyle = "#6d4834";
        ctx.fillRect(Math.round(sx + i * TILE + 3), th.y + 11, TILE - 6, 2);
      }
      continue;
    }
    for (let i = 0; i < th.count; i++) ctx.drawImage(imgs.tiles, (9 + thornFrame) * TILE, 48, TILE, TILE, sx + i * TILE, th.y, TILE, TILE);
  }
  for (const mush of runtime.mushrooms) {
    const sx = mush.x - camX;
    if (sx >= -24 && sx <= VIRTUAL_W + 24) ctx.drawImage(imgs.tiles, (mush.squash > 0.2 ? 6 : 5) * TILE, 32, TILE, TILE, sx, mush.y, TILE, TILE);
  }
  for (const lantern of runtime.lanterns) {
    const sx = lantern.x - camX;
    if (sx >= -32 && sx <= VIRTUAL_W + 32) {
      if (lantern.lit) {
        const lBreath = 0.24 + 0.06 * Math.sin(runtime.time * 2.6 + lantern.x * 0.02);
        const lGrad = ctx.createRadialGradient(sx + 12, lantern.y - 25, 2, sx + 12, lantern.y - 25, 34);
        lGrad.addColorStop(0, `rgba(250, 214, 114, ${lBreath.toFixed(2)})`);
        lGrad.addColorStop(0.55, `rgba(248, 188, 120, ${(lBreath * 0.42).toFixed(2)})`);
        lGrad.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = lGrad;
        ctx.fillRect(Math.round(sx - 24), lantern.y - 60, 72, 72);
      }
      ctx.drawImage(imgs.lantern, lantern.lit ? 24 : 0, 0, 24, 44, sx, lantern.y - 40, 24, 44);
    }
  }
  for (const k of runtime.koiFish) {
    if (!k.active) continue;
    const kx = Math.round(k.x - camX);
    if (kx >= -24 && kx <= VIRTUAL_W + 24) {
      const arcAngle = Math.max(-0.95, Math.min(0.95, Math.atan2(k.vy, 34)));
      ctx.save();
      ctx.translate(kx, Math.round(k.y));
      if (k.dir < 0) ctx.scale(-1, 1);
      ctx.rotate(arcAngle);
      ctx.drawImage(imgs.koi, (Math.floor(runtime.time * 12) % 4) * 16, 0, 16, 16, -8, -8, 16, 16);
      ctx.restore();
    }
  }
  for (const b of runtime.bunnies) {
    const bx = Math.round(b.x - camX);
    if (bx < -28 || bx > VIRTUAL_W + 28) continue;
    const hopLift = Math.round(b.hopOffset ?? Math.sin((b.hopTimer % 1) * Math.PI) * 3);
    const shW = Math.max(8, Math.round(14 - hopLift * 0.8));
    ctx.globalAlpha = Math.max(0.14, 0.28 - hopLift * 0.015);
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(bx + Math.round((24 - shW) * 0.5), b.y - 1, shW, 2);
    ctx.globalAlpha = 1;
    ctx.save();
    if (b.dir < 0) { ctx.translate(bx + 12, 0); ctx.scale(-1, 1); ctx.drawImage(imgs.bunny, (Math.floor(b.hopTimer) % 4) * 24, 0, 24, 20, -12, b.y - 18 - hopLift, 24, 20); }
    else ctx.drawImage(imgs.bunny, (Math.floor(b.hopTimer) % 4) * 24, 0, 24, 20, bx, b.y - 18 - hopLift, 24, 20);
    ctx.restore();
    if (b.friendlyTimer > 0) {
      ctx.fillStyle = PAL.poppyRed;
      ctx.fillRect(bx + 10, b.y - 23 - hopLift, 3, 2);
    }
  }

  // Polaroid photo shrine pickups!
  for (const slot of POLAROID_PICKUPS) {
    if (runtime.stats.polaroidIds.has(slot.id)) continue;
    const px = Math.round(slot.x - camX);
    if (px < -24 || px > VIRTUAL_W + 24) continue;
    const py = Math.round(slot.y + Math.sin(runtime.time * 2.9 + slot.x) * 2);
    ctx.fillStyle = "rgba(255, 244, 226, 0.20)";
    ctx.beginPath(); ctx.ellipse(px + 10, py + 8, 13, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(imgs.polaroid, px, py);
  }
  for (const ms of MEMORY_STARS) {
    if (runtime.stats.memoryIds.has(ms.id)) continue;
    const mx = Math.round(ms.x - camX);
    if (mx < -16 || mx > VIRTUAL_W + 16) continue;
    const my = Math.round(ms.y + Math.sin(runtime.time * 3.8 + ms.x) * 2.5);
    ctx.fillStyle = "rgba(250, 214, 114, 0.22)";
    ctx.beginPath(); ctx.arc(mx, my, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(mx - 1, my - 4, 3, 9);
    ctx.fillRect(mx - 4, my - 1, 9, 3);
    ctx.fillStyle = PAL.cloudLit;
    ctx.fillRect(mx, my, 1, 1);
  }
  // Village buildings, arches, bunting & stalls now render earlier behind platforms and pickups!

  // Gilded Vanity Style Mirrors (change dress, hair, scarf & ear flower!).
  for (const wm of WARDROBE_MIRRORS) {
    const mx = Math.round(wm.x - camX);
    if (mx < -32 || mx > VIRTUAL_W + 32) continue;
    ctx.drawImage(imgs.wardrobeMirror, mx - 16, wm.y - 38);
    if (Math.abs(runtime.player.x - wm.x) < 42) drawWorldPrompt(wm.x, wm.y - 44, "E STYLE", 3);
  }
  // Golden Messenger Crane fluttering east out of spawn!
  if (runtime.crane.idx < MESSENGER_CRANE_WAYPOINTS.length) {
    const crX = Math.round(runtime.crane.x - camX);
    const crY = Math.round(runtime.crane.y + Math.sin(runtime.time * 4) * 3);
    if (crX > -24 && crX < VIRTUAL_W + 24) {
      ctx.fillStyle = "rgba(250, 214, 114, 0.25)";
      ctx.fillRect(crX - 8, crY - 6, 16, 12);
      ctx.fillStyle = PAL.goldGlow;
      const flap = Math.sin(runtime.crane.wing) > 0 ? -3 : 2;
      ctx.fillRect(crX - 4, crY, 8, 3);
      ctx.fillRect(crX - 2, crY + flap, 5, 2);
      ctx.fillStyle = PAL.cloudLit;
      ctx.fillRect(crX + 3, crY - 1, 2, 2);
    }
  }
  // Musical Firefly-Note Rings (curving welcome trail & sky arcs!).
  for (const nr of NOTE_RINGS) {
    if (runtime.stats.collectedRings.has(nr.id)) continue;
    const nx = Math.round(nr.x - camX);
    if (nx < -14 || nx > VIRTUAL_W + 14) continue;
    const ny = Math.round(nr.y + Math.sin(runtime.time * 3.8 + nr.x * 0.05) * 2);
    ctx.fillStyle = "rgba(250, 214, 114, 0.16)";
    ctx.beginPath(); ctx.arc(nx, ny, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.goldGlow;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PAL.cloudLit;
    ctx.fillRect(nx - 1, ny - 1, 2, 2);
  }
  // 3 Timed Chime Gate miniature festival bell arches (replaces bare pink stick!).
  for (const cg of CHIME_GATES) {
    if (runtime.stats.gatesCleared.has(cg.id)) continue;
    const gx = Math.round(cg.x - camX);
    if (gx > -32 && gx < VIRTUAL_W + 32) {
      // Twin walnut posts
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(gx - 12, cg.y - 36, 4, 36);
      ctx.fillRect(gx + 8, cg.y - 36, 4, 36);
      ctx.fillStyle = "#8a5a3c";
      ctx.fillRect(gx - 11, cg.y - 35, 2, 34);
      ctx.fillRect(gx + 9, cg.y - 35, 2, 34);
      // Curved crimson & gold top arch lintel
      ctx.fillStyle = "#b83a3f";
      ctx.fillRect(gx - 16, cg.y - 40, 32, 5);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(gx - 17, cg.y - 42, 34, 2);
      // Swinging golden chime bell hanging in center!
      const sway = Math.round(Math.sin(runtime.time * 4.5) * 1.5);
      ctx.fillStyle = "#3a221d";
      ctx.fillRect(gx + sway, cg.y - 35, 1, 5);
      ctx.fillStyle = "#e59638";
      ctx.fillRect(gx - 3 + sway, cg.y - 30, 7, 6);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(gx - 2 + sway, cg.y - 29, 5, 4);
      // Tiny fluttering east race pennant (visual landmark only - decluttered from nagging E RING RACE box!)
      ctx.fillStyle = "#f8bcc8";
      ctx.beginPath();
      ctx.moveTo(gx + 12, cg.y - 34);
      ctx.lineTo(gx + 22, cg.y - 31 + sway);
      ctx.lineTo(gx + 12, cg.y - 27);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (runtime.activeGate) {
    const nextIdx = runtime.activeGate.hit.indexOf(false);
    let prevX = null, prevY = null;
    for (let ti = 0; ti < runtime.activeGate.gate.targets.length; ti++) {
      if (runtime.activeGate.hit[ti]) continue;
      const tg = runtime.activeGate.gate.targets[ti];
      const bob = Math.sin(runtime.time * (tg.bobSpeed || 2.8) + ti * 1.4) * (tg.bobAmp || 5);
      const sway = tg.kind === "moving" ? Math.cos(runtime.time * 2.4 + ti) * 14 : 0;
      const tx = Math.round(tg.x + sway - camX);
      const ty = Math.round(tg.y + bob);
      const isNext = ti === nextIdx;
      const ringCol = tg.kind === "moving" ? "#f8bcc8" : tg.kind === "jump" ? "#8ce0d2" : PAL.goldGlow;
      // Subtle dotted guide trail connecting active race rings!
      if (prevX !== null) {
        for (let di = 1; di <= 4; di++) {
          const u = di / 5;
          ctx.fillStyle = "rgba(250, 214, 114, 0.35)";
          ctx.fillRect(Math.round(prevX + (tx - prevX) * u), Math.round(prevY + (ty - prevY) * u), 2, 2);
        }
      }
      prevX = tx; prevY = ty;
      const pulseR = isNext ? 8 + Math.sin(runtime.time * 9) * 2.5 : 7;
      ctx.fillStyle = isNext ? "rgba(250, 214, 114, 0.32)" : "rgba(248, 188, 200, 0.20)";
      ctx.beginPath(); ctx.arc(tx, ty, pulseR + 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = isNext ? 2 : 1.5;
      ctx.beginPath(); ctx.arc(tx, ty, pulseR, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(tx - 1, ty - 1, 2, 2);
    }
  }
  // 3 Wind-Carried Kite Ribbons drifting overhead!
  for (const kr of KITE_RIBBONS) {
    if (runtime.stats.caughtKites.has(kr.id)) continue;
    const kx = Math.round(kr.baseX + Math.sin(runtime.time * 1.1 + kr.baseX * 0.01) * kr.spanX - camX);
    const ky = Math.round(kr.baseY + Math.cos(runtime.time * 1.8 + kr.baseX * 0.02) * kr.spanY);
    if (kx < -20 || kx > VIRTUAL_W + 20) continue;
    ctx.fillStyle = PAL.poppyRed;
    ctx.beginPath();
    ctx.moveTo(kx, ky - 6); ctx.lineTo(kx + 6, ky); ctx.lineTo(kx, ky + 6); ctx.lineTo(kx - 6, ky);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(kx - 1, ky - 1, 2, 2);
    ctx.fillStyle = PAL.sakuraLit;
    ctx.fillRect(kx - 10, ky + 4 + Math.round(Math.sin(runtime.time * 8) * 2), 6, 2);
  }
  // Proximity [E] prompts for ALL interactive toys & landmarks!
  drawValleyMechanicsBack(ctx, runtime.valleyMechanics, runtime, camX, VIRTUAL_W, imgs);
  drawMinigameWorldProps(ctx, camX, runtime.time, runtime, VIRTUAL_W);
  drawValleyMechanicsFore(ctx, runtime.valleyMechanics, runtime, camX, VIRTUAL_W, imgs, drawPixelText);
  drawLanternCarry(ctx, runtime.lanternCarry, camX);
  // Subtle warm pixel pollen/firefly dust motes fading smoothly across the valley!
  for (let ai = 0; ai < 12; ai++) {
    const mx = Math.round(((ai * 53 + runtime.time * (4.2 + (ai % 3) * 1.8) - camX * 0.3) % (VIRTUAL_W + 40) + (VIRTUAL_W + 40)) % (VIRTUAL_W + 40) - 20);
    const my = Math.round(74 + ((ai * 27) % 124) + Math.sin(runtime.time * 1.5 + ai * 1.5) * 5);
    const vis = (Math.sin(runtime.time * 1.7 + ai * 2.4) + 1) * 0.5;
    if (vis > 0.06) {
      const sz = ai % 4 === 0 ? 2 : 1;
      ctx.globalAlpha = Math.max(0, vis * (ai % 3 === 0 ? 0.58 : 0.46));
      ctx.fillStyle = ai % 3 === 0 ? PAL.goldGlow : PAL.creamPaper;
      ctx.fillRect(mx, my, sz, sz);
    }
  }
  ctx.globalAlpha = 1;
  const activeBubbles = [];
  // Quiet "R. was just here" environmental traces (preserves solo wonder while keeping him felt in every act!).
  // Act II: fluttering crimson ribbon tied to Windmill Crank handle (x=2196)
  const ribX = Math.round(2196 - camX);
  if (ribX > -20 && ribX < VIRTUAL_W + 20) {
    const rw = Math.round(Math.sin(runtime.time * 5.2) * 2);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(ribX + 2, 182, 4, 2);
    ctx.fillRect(ribX + 5 + rw, 183, 3, 2);
  }
  // Act II: subtle twin muddy bootprints + tiny chalk heart behind the windbreak wall (x=2820)
  const wbX = Math.round(2820 - camX);
  if (wbX > -24 && wbX < VIRTUAL_W + 24) {
    ctx.fillStyle = "rgba(92, 54, 40, 0.55)";
    ctx.fillRect(wbX - 4, 191, 4, 2);
    ctx.fillRect(wbX + 3, 191, 4, 2);
    ctx.fillStyle = "rgba(248, 188, 200, 0.72)";
    ctx.fillRect(wbX, 184, 2, 2);
    ctx.fillRect(wbX + 2, 184, 2, 2);
    ctx.fillRect(wbX + 1, 186, 2, 1);
  }
  // Act II: small chalk east arrow beside the Cliffside Spyglass (x=1982)
  const chX = Math.round(2004 - camX);
  if (chX > -20 && chX < VIRTUAL_W + 20) {
    ctx.fillStyle = "rgba(255, 244, 226, 0.68)";
    ctx.fillRect(chX, 190, 8, 1);
    ctx.fillRect(chX + 6, 188, 2, 5);
  }
  // Act IV: spare glowing paper lantern R. tucked beside Bamboo moss bank (x=5640)
  const blX = Math.round(5640 - camX);
  if (blX > -24 && blX < VIRTUAL_W + 24) {
    ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
    ctx.beginPath(); ctx.arc(blX, 201, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e59638";
    ctx.fillRect(blX - 3, 197, 6, 8);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(blX - 2, 199, 4, 4);
  }
  // Act VIII Persistent Keepsake Callback: grown blossoming Act II Sapling at x=16668 (clear of hand-hold lane & mirror!).
  const sapX = Math.round(16668 - camX);
  if (sapX > -40 && sapX < VIRTUAL_W + 40) {
    const gm = runtime.stats.memory?.graftMode || 0;
    const leafDark = gm === 1 ? "#c7688a" : gm === 2 ? "#7aa4cc" : "#c05d30";
    const leafLit = gm === 1 ? "#f8bcc8" : gm === 2 ? "#c9ebf2" : "#f29d38";
    // Crisp #1b1224-outlined trunk + stepped pixel-art canopy cluster!
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(sapX - 5, 146, 10, 46);
    ctx.fillStyle = "#5c3c2e";
    ctx.fillRect(sapX - 4, 146, 8, 46);
    ctx.fillStyle = "#864f3b";
    ctx.fillRect(sapX - 2, 148, 3, 42);
    ctx.fillStyle = "#1b1224";
    ctx.fillRect(sapX - 20, 120, 40, 26);
    ctx.fillRect(sapX - 14, 112, 28, 36);
    ctx.fillRect(sapX - 24, 126, 48, 16);
    ctx.fillStyle = leafDark;
    ctx.fillRect(sapX - 19, 121, 38, 24);
    ctx.fillRect(sapX - 13, 113, 26, 34);
    ctx.fillRect(sapX - 23, 127, 46, 14);
    ctx.fillStyle = leafLit;
    ctx.fillRect(sapX - 16, 121, 24, 16);
    ctx.fillRect(sapX - 11, 114, 18, 14);
    ctx.fillRect(sapX + 3, 124, 15, 13);
    ctx.fillStyle = "#fff4e2";
    ctx.fillRect(sapX - 12, 117, 6, 3);
    ctx.fillRect(sapX + 6, 127, 4, 2);
    ctx.fillStyle = "#fad672";
    ctx.fillRect(sapX - 4, 144, 2, 3);
    ctx.fillRect(sapX + 6, 140, 2, 3);
    // Faint musical note echoes from the gramophone melody she chose earlier!
    if ((runtime.stats.musicModeIdx || 0) > 0) {
      const ny = Math.round(118 - ((runtime.time * 12) % 24));
      ctx.fillStyle = "#fad672";
      ctx.fillRect(sapX + 12, ny, 3, 2);
      ctx.fillRect(sapX + 14, ny - 4, 1, 4);
    }
  }
  const bridgeOrDanceOwnsHero = Boolean(
    runtime.storyBridge
    || runtime.rainDance?.active
    || runtime.chapterTransition
    || runtime.activeChapter
    || runtime.craftScene
    || runtime.specialCutscene
    || runtime.opening
  );
  drawPassiveBoss(ctx, runtime.boss, camX, runtime.time, VIRTUAL_W, drawWorldPrompt, imgs, activeBubbles, Boolean(runtime.stats.memory?.rBandaid), PERSONAL_CONFIG.yourName || "R.", Boolean(runtime.deathSeq || bridgeOrDanceOwnsHero || runtime.cutscene || runtime.letter12Scene));
  drawDogBoss(
    ctx,
    runtime.dogBoss,
    styledImgs,
    camX,
    runtime.time,
    VIRTUAL_W,
    drawWorldPrompt,
    activeBubbles,
    PERSONAL_CONFIG.yourName || "R.",
    runtime.player,
    drawPixelText,
    Boolean(
      runtime.deathSeq
      || bridgeOrDanceOwnsHero
      || runtime.cutscene
      || runtime.letter12Scene
      || runtime.stats?.finaleShown
      || runtime.coopMoments?.handHold?.active
      || runtime.coopMoments?.handHold?.zone === "pier"
      || (runtime.dogBoss?.defeated && runtime.player.x > DOG_ARENA.x1 + 130)
      || (!runtime.dogBoss?.active && !runtime.dogBoss?.defeated && runtime.companionEntity?.active)
    )
  );
  drawCoopMoments(
    ctx,
    runtime.coopMoments,
    imgs,
    camX,
    runtime.time,
    VIRTUAL_W,
    drawWorldPrompt,
    activeBubbles,
    PERSONAL_CONFIG.yourName || "R.",
    runtime.player,
    drawPixelText,
    Boolean(runtime.deathSeq || bridgeOrDanceOwnsHero || runtime.cutscene || runtime.letter12Scene || (runtime.dogBoss?.active && !runtime.dogBoss?.defeated)),
    Boolean(runtime.stats.memory?.rBandaid),
    false
  );
  // Visible held snowball right in Poppy's mitten during Barkus fight so the player sees her weapon!
  if (runtime.dogBoss?.active && !runtime.dogBoss.defeated && runtime.dogBoss.dogState !== "ambush" && !runtime.dogBoss.charging && runtime.dogBoss.scoopAnim <= 0 && (runtime.dogBoss.ammo > 0 || runtime.dogBoss.megaReady)) {
    const px = Math.round(runtime.player.x - camX + runtime.player.facing * 9);
    const py = Math.round(runtime.player.y - (runtime.player.crouch ? 12 : 16));
    const mega = runtime.dogBoss.megaReady;
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(px - (mega ? 4 : 3), py - (mega ? 4 : 3), mega ? 8 : 6, mega ? 8 : 6);
    ctx.fillStyle = mega ? PAL.goldGlow : "#fff4e2";
    ctx.fillRect(px - (mega ? 3 : 2), py - (mega ? 3 : 2), mega ? 6 : 4, mega ? 6 : 4);
  }
  if (runtime.noteEscape?.active) {
    const ne = runtime.noteEscape;
    // Sleek swirling ribbon trail & fluttering sakura petals (replaced clunky boxy ghost envelopes!).
    if (ne.trail && ne.trail.length > 2) {
      for (let i = 1; i < ne.trail.length; i++) {
        const a = ne.trail[i - 1];
        const b = ne.trail[i];
        const f = i / ne.trail.length;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(250, 214, 114, ${(f * 0.72).toFixed(2)})`
          : `rgba(255, 244, 226, ${(f * 0.56).toFixed(2)})`;
        ctx.lineWidth = Math.max(1, f * 1.8);
        const wave = Math.sin(runtime.time * 9 + i * 0.5) * 2.2 * (1 - f * 0.5);
        ctx.beginPath();
        ctx.moveTo(Math.round(a.x - camX), Math.round(a.y + wave));
        ctx.lineTo(Math.round(b.x - camX), Math.round(b.y - wave * 0.4));
        ctx.stroke();
      }
      for (let pi = 0; pi < 5; pi++) {
        const idx = Math.max(0, ne.trail.length - 1 - pi * 6);
        const gp = ne.trail[idx];
        ctx.fillStyle = pi % 2 === 0 ? PAL.sakuraLit : PAL.goldGlow;
        ctx.fillRect(
          Math.round(gp.x - camX + Math.sin(runtime.time * 8 + pi * 1.7) * 5),
          Math.round(gp.y + Math.cos(runtime.time * 6 + pi * 2.1) * 4),
          2, 2
        );
      }
    }
    const nx = Math.round(ne.x - camX);
    const ny = Math.round(ne.y);
    ctx.fillStyle = "rgba(250, 214, 114, 0.24)";
    ctx.beginPath(); ctx.arc(nx, ny, 13, 0, Math.PI * 2); ctx.fill();
    // Beat 3 Cheeky Meadow Ridge Crow clutching Note 01 in its talons (festivalActors Row 1 col 4..7)!
    if ((ne.stage || 1) === 2 && ne.crowState && ne.crowState !== "glide" && imgs.festivalActors) {
      const crowCol = ne.crowState === "caw" ? 6 : ne.crowState === "swoop" ? 7 : 4 + (Math.floor(runtime.time * 9) % 2);
      ctx.save();
      ctx.translate(nx, ny - 10);
      if ((ne.vx || 0) < 0) ctx.scale(-1, 1);
      ctx.drawImage(imgs.festivalActors, crowCol * 48, 1 * 48, 48, 48, -24, -24, 48, 48);
      ctx.restore();
    }
    // Crisp 3D-feel paper flip between cream front & red wax-seal back!
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(ne.rot || 0);
    const flip = Math.max(0.24, Math.abs(ne.scaleX || 1));
    ctx.scale(flip, 1 + (1 - flip) * 0.14);
    ctx.drawImage(imgs.envelope, -10, -8);
    ctx.restore();
    if (ne.t > 0.65 && !(runtime.openingHost?.active && runtime.openingHost.lineTimer > 0 && Math.abs(ne.x - runtime.openingHost.x) < 110)) {
      drawWorldPrompt(ne.x, ne.y - 20, ne.crowState === "caw" || ne.crowState === "swoop" ? "JUMP NOW!" : (ne.teasesLeft > 0 ? "JUMP / SHIFT!" : "WAIT FOR CAW!"), 5);
    }
  }
  const pxNow = runtime.player.x;
  // Decluttered Valley Prompts: keep core story, cozy shops, keepsakes & animals clear while muting minor chore prompts!
  if (Math.abs(pxNow - SILENCE_CHOICE_SPOT.x) < 52 && !runtime.rainMoment && !runtime.stats.memory.choseSilenceHonest && !runtime.stats.secretsFound.has("rainy-bench")) drawWorldPrompt(SILENCE_CHOICE_SPOT.x, SILENCE_CHOICE_SPOT.y - 34, "E SIT", 2);
  if (Math.abs(pxNow - (runtime.cat.x + 22)) < 54 && (!runtime.cat.awake || !runtime.stats.bonusCatRead || (runtime.stats.teaBrewed && !runtime.stats.sidequestsDone.has("sq-tea")))) {
    drawWorldPrompt(runtime.cat.x + 22, runtime.cat.y - 52, "E PET", 2);
  }
  if (Math.abs(pxNow - INDOOR_DOOR.x) < 40) drawWorldPrompt(INDOOR_DOOR.x, INDOOR_DOOR.y - 46, "E ENTER", 3);
  for (const gm of GRAMOPHONES) if (Math.abs(pxNow - (gm.x + 16)) < 50) drawWorldPrompt(gm.x + 16, gm.y - 34, "E MUSIC", 1);
  for (const sg of SPYGLASSES) if (Math.abs(pxNow - (sg.x + 16)) < 50) drawWorldPrompt(sg.x + 16, sg.y - 34, "E LOOK", 2);
  // Suppress low-priority signpost E READ while R. is speaking right after the bridge or a board is already open.
  const bridgeTalking = Boolean(runtime.coopMoments?.bridge?.done && !runtime.coopMoments?.bridge?.exited && (runtime.coopMoments?.bridge?.heroLineTimer || 0) > 0);
  if (!runtime.opening && !runtime.signBubble && !bridgeTalking) {
    for (const sp of SIGNPOSTS) if (Math.abs(pxNow - (sp.x + 16)) < 48) drawWorldPrompt(sp.x + 16, sp.y - 34, "E READ", 1);
  }
  for (const wl of WISHING_WELLS) if ((runtime.wellWishCount || 0) < 3 && Math.abs(pxNow - (wl.x + 20)) < 52) drawWorldPrompt(wl.x + 20, wl.y - 46, "E WISH", 2);
  drawValleyMechanicsPrompts(pxNow, runtime.valleyMechanics, runtime, drawWorldPrompt);
  for (const ts of TEA_STALLS) if (Math.abs(pxNow - (ts.x + 36)) < 56) drawWorldPrompt(ts.x + 36, ts.y - 62, "E SIP", 2);
  for (const b of runtime.bunnies) if (b.friendlyTimer <= 0 && Math.abs(pxNow - (b.x + 10)) < 46) drawWorldPrompt(b.x + 10, b.y - 24, "E PET", 2);
  for (const l of runtime.lanterns) if (!l.lit && !isAnyCoopMomentExclusive(runtime.coopMoments) && Math.abs(pxNow - (l.x + 12)) < 46) drawWorldPrompt(l.x + 12, l.y - 54, "E LIGHT", 2);
  for (const pl of POLAROID_PICKUPS) if (!runtime.stats.polaroidIds.has(pl.id) && Math.abs(pxNow - (pl.x + 10)) < 54) drawWorldPrompt(pl.x + 10, pl.y - 10, "E VIEW", 3);
  if (runtime.lingeringLetter && runtime.lingeringLetter.timer > 0 && !runtime.opening && !runtime.storyBridge && !runtime.activeChapter && !runtime.chapterTransition && !runtime.coopMoments?.lantern?.active && !(runtime.dogBoss?.active && !runtime.dogBoss?.defeated)) {
    drawWorldPrompt(runtime.player.x, runtime.player.y - 54, "E READ NOTE", 6);
  } else if (runtime.lingeringPolaroid && runtime.lingeringPolaroid.timer > 0 && !runtime.opening && !runtime.storyBridge && !runtime.activeChapter && !runtime.chapterTransition && !runtime.coopMoments?.lantern?.active && !(runtime.dogBoss?.active && !runtime.dogBoss?.defeated)) {
    drawWorldPrompt(runtime.player.x, runtime.player.y - 54, "E VIEW PHOTO", 6);
  }
  if (runtime.stoneDuel?.active) {
    drawStoneDuel(ctx, runtime.stoneDuel, imgs, camX, runtime.time, drawPixelText, activeBubbles, PERSONAL_CONFIG.yourName || "R.", VIRTUAL_W);
  }
  for (const sk of SKIP_SPOTS) {
    if (sk.id !== "sk-lotus") continue;
    if (!runtime.skipGame && !runtime.stoneDuel?.active && !runtime.player.inWater && runtime.player.onGround && Math.abs(pxNow - sk.x) < 44) {
      const lbl = runtime.coopMoments?.handHold?.active ? "Q SKIP DUEL" : "E SKIP DUEL";
      drawWorldPrompt(sk.x, sk.y - 68, lbl, 3);
    }
  }
  if (pxNow >= FOREVER_PIER_X0 && pxNow <= FOREVER_PIER_X1) drawWorldPrompt(pxNow, runtime.player.y - 54, "E LANTERN", 1);
  // Secret I orbiting golden Cat-Lantern follower!
  if (runtime.stats.secretsFound.has("firefly-parade")) {
    const ox = Math.round(runtime.player.x - camX + Math.cos(runtime.time * 2.6) * 20);
    const oy = Math.round(runtime.player.y - 26 + Math.sin(runtime.time * 3.8) * 6);
    ctx.fillStyle = "rgba(250, 214, 114, 0.34)";
    ctx.fillRect(ox - 5, oy - 5, 11, 11);
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(ox - 2, oy - 2, 5, 5);
    ctx.fillStyle = PAL.cloudLit;
    ctx.fillRect(ox - 1, oy - 1, 2, 2);
  }
  // Golden shimmering tether ribbon, Stage-2 Colored Bell Swarms (Gold -> Rose -> Mint) & 2s Beating Couple Heart!
  if (runtime.chase.active) {
    if ((runtime.chase.stage || 1) >= 2 && Array.isArray(runtime.chase.colorNodes)) {
      for (const node of runtime.chase.colorNodes) {
        if (node.tagged) continue;
        const sx = Math.round(node.x - camX);
        const sy = Math.round(node.baseY + Math.sin(runtime.time * 3.4 + node.idx * 1.4) * 7);
        if (sx < -24 || sx > VIRTUAL_W + 24) continue;
        ctx.fillStyle = "rgba(27, 18, 36, 0.55)";
        ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = node.color;
        ctx.lineWidth = node.idx === (runtime.chase.colorStep || 0) ? 2 : 1;
        ctx.beginPath(); ctx.arc(sx, sy, 9 + Math.sin(runtime.time * 8 + node.idx) * 2, 0, Math.PI * 2); ctx.stroke();
        for (let fi = 0; fi < 5; fi++) {
          const ang = runtime.time * 5 + fi * 1.25 + node.idx;
          ctx.fillStyle = node.color;
          ctx.fillRect(Math.round(sx + Math.cos(ang) * 6), Math.round(sy + Math.sin(ang) * 5), 2, 2);
        }
        drawPixelText(ctx, sx - node.label.length * 2, sy - 16, `${node.idx + 1}:${node.label}`, node.color, PAL.inkDeep);
      }
    }
    const pxS = Math.round(runtime.player.x - camX);
    const pyS = Math.round(runtime.player.y - 20);
    const txS = Math.round(runtime.chase.x - camX);
    const tyS = Math.round(runtime.chase.y);
    const dirC = runtime.chase.x >= runtime.player.x ? 1 : -1;
    for (let step = 1; step <= 6; step++) {
      const f = step / 7;
      const sx = Math.round(pxS + (txS - pxS) * f);
      const sy = Math.round(pyS + (tyS - pyS) * f + Math.sin(runtime.time * 10 + step) * 2);
      if (sx > 8 && sx < VIRTUAL_W - 8) {
        ctx.fillStyle = PAL.inkDeep; ctx.fillRect(sx - 2, sy - 2, 4, 4);
        ctx.fillStyle = PAL.goldGlow; ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
    }
    const ax = Math.round(pxS + dirC * 28);
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(ax - 1, pyS - 4, 9 * dirC, 7);
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(ax, pyS - 2, 6 * dirC, 3);
    ctx.fillRect(ax + 5 * dirC, pyS - 4, 2 * dirC, 7);
  }

  // Collectible Task Items (unmistakable glowing 20x24 Wild Poppies & Dusk Dew Crystals + soft radial aura!).
  for (const item of TASK_ITEMS) {
    if (runtime.stats.pickedTaskIds.has(item.id)) continue;
    const ix = Math.round(item.x - camX);
    if (ix < -20 || ix > VIRTUAL_W + 20) continue;
    const iy = Math.round(item.y + Math.sin(runtime.time * 3.4 + item.x) * 2.2);
    const pulse = 0.20 + 0.12 * Math.sin(runtime.time * 4.5 + item.x);
    // Soft sparkling riser motes instead of a hard rectangular beacon!
    for (let mi = 0; mi < 2; mi++) {
      const my = iy - 12 - ((runtime.time * 16 + mi * 14) % 28);
      ctx.fillStyle = item.kind === "poppy" ? `rgba(250, 214, 114, ${(pulse + 0.16).toFixed(2)})` : `rgba(140, 224, 240, ${(pulse + 0.18).toFixed(2)})`;
      ctx.fillRect(Math.round(ix + Math.sin(runtime.time * 3 + mi * 2.4) * 3), Math.round(my), 2, 2);
    }
    if (item.kind === "poppy") {
      ctx.fillStyle = `rgba(250, 214, 114, ${(pulse * 0.85).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(ix, iy - 4, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(216, 62, 59, 0.20)";
      ctx.beginPath(); ctx.arc(ix, iy - 4, 9, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(imgs.collectPoppy, ix - 10, iy - 16);
      if (Math.abs(pxNow - item.x) < 110) drawWorldPrompt(item.x, iy - 22, "POPPY");
    } else {
      ctx.fillStyle = `rgba(88, 160, 196, ${(pulse + 0.04).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(ix, iy - 4, 13, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(imgs.collectCrystal, ix - 10, iy - 16);
      if (Math.abs(pxNow - item.x) < 110) drawWorldPrompt(item.x, iy - 22, "CRYSTAL");
    }
  }
  for (const letter of LETTERS) {
    if (runtime.stats.foundIds.has(letter.id)) continue;
    if (letter.id === LETTERS[0].id && (runtime.opening || runtime.noteEscape)) continue;
    if (isLetter12Gated(letter)) continue;
    const lx = Math.round(letter.x - camX);
    if (lx < -28 || lx > VIRTUAL_W + 28) continue;
    const ly = Math.round(letter.y + Math.sin(runtime.time * 3.1 + letter.index * 1.1) * 2.2);
    const taskState = evalLetterTask(letter, runtime.stats, runtime);
    if (taskState.unlocked) {
      ctx.fillStyle = "rgba(250, 214, 114, 0.20)";
      ctx.beginPath(); ctx.ellipse(lx + 10, ly + 8, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255, 244, 226, 0.16)";
      ctx.beginPath(); ctx.ellipse(lx + 10, ly + 8, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(imgs.envelope, lx, ly);
      if (Math.sin(runtime.time * 5 + letter.index) > 0.15) {
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(lx + 19, ly - 3, 2, 2);
      }
      // Clean diegetic [E] floating prompt when Poppy walks close (hidden during opening scene!).
      if (!runtime.opening && Math.hypot(runtime.player.x - (letter.x + 10), runtime.player.y - 20 - (letter.y + 8)) < 44) {
        const py = ly - 11 + Math.round(Math.sin(runtime.time * 6) * 1.5);
        ctx.fillStyle = "rgba(27, 18, 36, 0.9)";
        ctx.fillRect(lx + 5, py, 10, 9);
        ctx.strokeStyle = PAL.goldGlow;
        ctx.strokeRect(lx + 5.5, py + 0.5, 9, 8);
        drawPixelText(ctx, lx + 8, py + 2, "E", PAL.goldGlow, PAL.inkDeep);
      }
    } else {
      // Dimmed sealed envelope + crisp tiny padlock indicator signaling an unlock task!
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.drawImage(imgs.envelope, lx, ly);
      ctx.restore();
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(lx + 7, ly + 2, 7, 6);
      ctx.fillStyle = PAL.goldAmber;
      ctx.fillRect(lx + 8, ly + 4, 5, 3);
      ctx.fillRect(lx + 9, ly + 1, 3, 3);
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(lx + 10, ly + 2, 1, 2);
      if (Math.hypot(runtime.player.x - (letter.x + 10), runtime.player.y - 20 - (letter.y + 8)) < 42) {
        drawPixelText(ctx, lx + 1, ly - 8, "LOCK", PAL.goldGlow, PAL.inkDeep);
      }
    }
  }

  // Soft physical progression gates (Orchard->Bamboo, Glasshouse->Ruins, Shrine Seal)!
  for (const gate of WORLD_GATES) {
    if (isGateOpen(gate.id, runtime.stats)) continue;
    const gx = Math.round(gate.x - camX);
    if (gx < -24 || gx > VIRTUAL_W + 24) continue;
    const topY = gate.y - 52;
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(gx - 5, topY, 10, 52);
    ctx.fillStyle = "#5c3c2e";
    ctx.fillRect(gx - 3, topY + 2, 6, 48);
    ctx.fillStyle = PAL.goldAmber;
    ctx.fillRect(gx - 2, topY + 14, 4, 4);
    ctx.fillRect(gx - 2, topY + 28, 4, 4);
    // Crisp dark outlined pill badge so NOTE always pops cleanly over snowy peaks!
    const bob = Math.round(Math.sin(runtime.time * 4) * 2);
    const pillY = topY - 12 + bob;
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(gx - 12, pillY, 24, 10);
    ctx.strokeStyle = PAL.goldGlow;
    ctx.lineWidth = 1;
    ctx.strokeRect(gx - 11.5, pillY + 0.5, 23, 9);
    drawPixelText(ctx, gx - 8, pillY + 2, "NOTE", PAL.goldGlow, PAL.inkDeep);
  }

  // Lively animated Bazaar Villagers (strolling patrols, Poppy-facing, violinist floating notes, crisp DOM bubbles!).
  // Collect closest active speech bubble candidate (1 razor-sharp DOM bubble per frame!).
  const bubHint = 0;
  for (let vi = 0; vi < VILLAGERS.length; vi++) {
    const v = VILLAGERS[vi];
    const vs = runtime.villagerStates[vi];
    const vx = Math.round(vs.curX - camX);
    if (vx < -48 || vx > VIRTUAL_W + 48) continue;
    // Never let a background villager photobomb either R. or Poppy during a story bridge cutscene!
    if (
      runtime.storyBridge
      && (Math.abs(vs.curX - runtime.storyBridge.heroX) < 46 || Math.abs(vs.curX - runtime.player.x) < 46)
    ) continue;
    const talking = vs.bubbleTimer > 0;
    const bob = vs.walking ? Math.round(Math.abs(Math.sin(runtime.time * 7 + vi)) * -2) : 0;
    const idleWave = Math.sin(runtime.time * 0.9 + vi * 2.3) > 0.55;
    const animF = talking
      ? (Math.floor(runtime.time * 4.5 + vi * 1.9) % 2)
      : vs.walking
        ? (Math.floor(runtime.time * 5.2 + vi * 1.9) % 2)
        : (idleWave ? 1 : 0);
    const srcCol = v.col * 2 + animF;
    ctx.save();
    ctx.translate(vx, v.y + bob);
    ctx.scale(vs.facing < 0 ? -1 : 1, 1);
    ctx.drawImage(imgs.villagers, srcCol * 48, v.row * 48, 48, 48, -24, -44, 48, 48);
    ctx.restore();
    // Subtle floating pixel music notes above musicians!
    if (v.isMusician) {
      for (let ni = 0; ni < 2; ni++) {
        const progN = ((runtime.time * 0.65 + ni * 0.5) % 1);
        const nx = Math.round(vx + 6 + Math.sin(runtime.time * 3 + ni * 2) * 5 + progN * 6);
        const ny = Math.round(v.y - 42 - progN * 20);
        ctx.globalAlpha = Math.max(0, 1 - progN);
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(nx, ny, 2, 2);
        ctx.fillRect(nx + 1, ny - 4, 1, 5);
        ctx.fillRect(nx + 1, ny - 4, 3, 1);
        ctx.globalAlpha = 1;
      }
    }
    if (talking && vs.lineIdx >= 0 && vx >= 16 && vx <= VIRTUAL_W - 16) {
      activeBubbles.push({
        name: v.name,
        text: vs.bubbleText || v.lines[vs.lineIdx] || "",
        screenX: vx,
        headY: v.y - 68,
        dist: Math.abs(runtime.player.x - vs.curX),
        priority: 2,
      });
    }
  }

  // Rare brief Companion NPC cameos (NEVER duplicate R. when any rescue, craft, cutscene, chapter, bridge, dance, or boss R. is on screen!).
  const exclusiveHeroScene = Boolean(
    runtime.deathSeq || runtime.craftScene || runtime.opening || runtime.openingHost?.active || runtime.rainMoment || runtime.letter12Scene
    || runtime.chaseIntro || runtime.specialCutscene || runtime.activeChapter || runtime.chapterTransition
    || runtime.rainDance?.active || runtime.storyBridge
    || runtime.cutscene
    || (runtime.dogBoss && (runtime.dogBoss.active || (runtime.dogBoss.defeated && runtime.player.x >= DOG_ARENA.x0 - 80 && runtime.player.x <= DOG_ARENA.x1 + 130)))
    || runtime.stoneDuel?.active
    || Boolean(isAnyCoopMomentShowingHero(runtime.coopMoments, runtime.player))
    || (runtime.boss?.active && !runtime.boss?.defeated)
  );
  const cRainActiveDraw = Boolean(runtime.cameos?.some((c) => c.id === "c-rain" && c.active));
  const cRainOwnsHeroDraw = cRainActiveDraw && (
    runtime.player.x >= LOTUS_ISLAND_RANGE.x0
    || !runtime.companionEntity?.active
    || runtime.companionEntity.x < camX - 24
  );
  for (const c of runtime.cameos) {
    // Only c-rain remains a special island cameo (umbrella shelter under the willow); persistent companionEntity owns the rest of the valley!
    if (c.id !== "c-rain" || !c.active || exclusiveHeroScene || !cRainOwnsHeroDraw) continue;
    const cx = Math.round(c.curX - camX);
    if (cx < -64 || cx > VIRTUAL_W + 64) continue;
    const walking = Boolean(c.isWalking);
    const fi = walking
      ? (Math.floor(c.walkPhase ?? runtime.time * 6) % 2 === 0 ? 1 : 2)
      : (COMPANION_FRAMES[c.pose] ?? 0);
    const cBreathY = !walking && Math.sin(runtime.time * Math.PI * 2 * 1.3 + cx * 0.04) > 0.6 ? -1 : 0;
    const flinchHopY = (c.secretFlinchTimer || 0) > 0 ? -Math.round(Math.sin((c.secretFlinchTimer / 0.32) * Math.PI) * 4) : 0;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, c.edgeFade ?? 1));
    ctx.translate(cx, Math.round(c.curY ?? c.y) + cBreathY + flinchHopY);
    ctx.scale(c.facing < 0 ? -1 : 1, 1);
    drawIblLitSprite(ctx, imgs.companion, fi * 48, 0, 48, 48, -24, -42, c.curX, c.curY ?? c.y, c.facing < 0 ? -1 : 1, runtime.ibl, runtime.iblVisibleLights);
    if (c.pose === "rain_umbrella" && imgs.umbrellaSheet && c.umbrellaProg > 0.04 && !c.handedToPoppy) {
      const cFrame = Math.min(5, Math.floor(c.umbrellaProg * 5.99));
      // Keep R.'s umbrella actively centered overhead over Poppy until she walks/jumps ahead past him!
      const shelterReach = !walking && Math.abs(runtime.player.x - c.curX) < 62 ? 10 : 0;
      ctx.save();
      if (shelterReach > 0) ctx.rotate(0.06);
      ctx.drawImage(imgs.umbrellaSheet, cFrame * 48, 0, 48, 40, -14 + shelterReach, -61, 48, 40);
      ctx.restore();
    }
    if (c.id === "c-ruins") {
      // Companion literally lifts a bright golden shrine lantern lighting the dark twilight ruins!
      ctx.fillStyle = "rgba(250, 214, 114, 0.26)";
      ctx.beginPath(); ctx.arc(16, -22, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(13, -25, 6, 6);
    }
    ctx.restore();
    // Companion speaks right above his head via razor-sharp DOM #speechBubble (priority 1!).
    if (c.whisper && (c.edgeFade ?? 1) > 0.25 && cx > 8 && cx < VIRTUAL_W - 8) {
      activeBubbles.push({
        name: PERSONAL_CONFIG.yourName || "Him",
        text: c.whisper,
        screenX: cx,
        headY: (c.curY ?? c.y) - (c.pose === "rain_umbrella" ? 66 : 50),
        dist: Math.abs(runtime.player.x - c.curX),
        priority: 1,
      });
    }
  }
  // Swirling magical heal/cleanse star-motes orbiting Poppy + crisp floating popups!
  for (const pt of runtime.magicHelix) {
    const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
    const hx = Math.round(runtime.player.x + Math.cos(pt.ang) * pt.radius - camX);
    const hy = Math.round(runtime.player.y + pt.yOff + Math.sin(pt.ang) * 4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.fillRect(hx, hy, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  // Suppress floating background pickup popups during Stone Duel so nothing crashes into the timing bar.
  if (!runtime.stoneDuel?.active) {
    for (const mp of runtime.magicPopups) {
      const mx = Math.round(mp.x - camX - (mp.text.length * 4) / 2);
      const my = Math.round(mp.y);
      drawPixelText(ctx, mx, my, mp.text, PAL.goldGlow, PAL.inkDeep);
    }
  }
  // Spinning golden wish coins arcing into the Wishing Well!
  for (const wc of runtime.wishCoins) {
    const u = Math.min(1, wc.t / 0.72);
    const wx = Math.round(wc.x + (wc.tx - wc.x) * u - camX);
    const wy = Math.round(wc.y + (wc.ty - wc.y) * u - Math.sin(u * Math.PI) * 34);
    ctx.fillStyle = PAL.goldGlow;
    ctx.fillRect(wx - 2, wy - 2, Math.max(1, Math.round(Math.abs(Math.cos(wc.t * 18)) * 4)), 4);
  }
  // In-world Signpost / Wishing Well / Cat / Glasshouse speech bubble (right where her eyes are!).
  if (runtime.signBubble) {
    activeBubbles.push({
      name: runtime.signBubble.name,
      text: runtime.signBubble.text,
      screenX: Math.round(runtime.signBubble.x - camX),
      headY: runtime.signBubble.y,
      dist: 0,
      priority: -1,
    });
  }
  // Expanded 3-beat Act V Lotus Sanctuary Rain Umbrella midpoint (hands back to c-rain cleanly when done!).
  if (runtime.rainMoment) {
    const rm = runtime.rainMoment;
    const rx = Math.round((rm.curX ?? (rm.x - 16)) - camX);
    const ry = Math.round(rm.y);
    const glow = ctx.createRadialGradient(rx + 14, ry - 20, 4, rx + 14, ry - 20, 56);
    glow.addColorStop(0, "rgba(250, 214, 114, 0.38)");
    glow.addColorStop(0.6, "rgba(248, 188, 200, 0.18)");
    glow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(rx - 42, ry - 74, 114, 104);
    ctx.save();
    ctx.translate(rx, ry);
    ctx.drawImage(imgs.companion, COMPANION_FRAMES.rain_umbrella * 48, 0, 48, 48, -24, -42, 48, 48);
    if (imgs.umbrellaSheet) {
      // Single authentic handle from umbrella_sheet.png resting cleanly in R.'s hand (zero double pole!).
      ctx.drawImage(imgs.umbrellaSheet, 5 * 48, 0, 48, 40, -14, -56, 48, 40);
    }
    ctx.restore();
    const rainTalk = rm.t < 4.6
      ? { who: PERSONAL_CONFIG.yourName || "R.", text: "You're soaking on that side, scoot in." }
      : rm.t < 9.4
        ? { who: PERSONAL_CONFIG.herNickname || "Poppy", text: "Then your shoulder gets wet." }
        : { who: PERSONAL_CONFIG.yourName || "R.", text: "It's already wet. Just stay under till it lets up." };
    const rainIsPoppy = rainTalk.who === (PERSONAL_CONFIG.herNickname || "Poppy");
    activeBubbles.push({
      name: rainTalk.who,
      text: rainTalk.text,
      screenX: rainIsPoppy ? Math.round(runtime.player.x - camX) : rx,
      headY: (rainIsPoppy ? runtime.player.y : ry) - 52,
      dist: 0,
      priority: -2,
    });
  }
  // Working Courier Village Birds (carrying tiny wax-sealed letters, twigs & petals across rooftops!).
  for (const cb of runtime.courierBirds) {
    const forward = cb.t < 1;
    const u = forward ? cb.t : 2 - cb.t;
    const ease = u * u * (3 - 2 * u);
    const bx = Math.round(cb.x0 + (cb.x1 - cb.x0) * ease - camX);
    if (bx < -24 || bx > VIRTUAL_W + 24) continue;
    const by = Math.round(cb.y0 + (cb.y1 - cb.y0) * ease - Math.sin(u * Math.PI) * 16 + Math.sin(runtime.time * 5 + cb.x0) * 2.5);
    const wing = Math.floor(runtime.time * 10 + cb.x0) % 2;
    ctx.save();
    ctx.translate(bx, by);
    if (!forward) ctx.scale(-1, 1);
    ctx.drawImage(imgs.bird, wing * 12, 0, 12, 12, -6, -6, 12, 12);
    // Tiny visible cargo tucked underneath the working bird!
    if (cb.cargo === "letter") {
      ctx.fillStyle = "#fff4dc";
      ctx.fillRect(-2, 4, 5, 3);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(0, 5, 1, 1);
    } else if (cb.cargo === "twig") {
      ctx.fillStyle = "#8a5a3c";
      ctx.fillRect(-3, 4, 7, 1);
      ctx.fillStyle = "#78b853";
      ctx.fillRect(3, 3, 2, 2);
    } else {
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(-1, 4, 3, 2);
    }
    ctx.restore();
  }
  // Sunlit Guiding Songbird fluttering ahead toward the next letter/goal with musical sparkles!
  if (runtime.guideBird) {
    const gb = runtime.guideBird;
    for (let ti = 0; ti < gb.trail.length; ti++) {
      const tp = gb.trail[ti];
      const alpha = (ti + 1) / gb.trail.length;
      ctx.fillStyle = `rgba(250, 214, 114, ${(alpha * 0.55).toFixed(2)})`;
      ctx.fillRect(Math.round(tp.x - camX), Math.round(tp.y), 2, 2);
    }
    const gx = Math.round(gb.x - camX);
    const gy = Math.round(gb.y);
    const wing = Math.floor(runtime.time * 12) % 2;
    ctx.fillStyle = "rgba(250, 214, 114, 0.34)";
    ctx.beginPath(); ctx.arc(gx, gy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(gx, gy);
    if (gb.targetX < runtime.player.x) ctx.scale(-1, 1);
    ctx.drawImage(imgs.bird, wing * 12, 0, 12, 12, -6, -6, 12, 12);
    ctx.restore();
  }
  // Elevated cinematic 6-beat 3-Poppy Weaving & Hair Adornment Gift Scene!
  if (runtime.craftScene) {
    const cs = runtime.craftScene;
    const p = runtime.player;
    const cx = Math.round(cs.compX - camX);
    const px = Math.round(p.x - camX);
    const baseY = Math.round(cs.settled ? (cs.compY ?? p.y) : p.y);
    const midX = Math.round((px + cx) * 0.5);
    const midY = Math.round(p.y - 28);

    // Warm intimate twilight spotlight halo pooling behind both characters!
    const spotAlpha = Math.min(0.46, (cs.letterbox || 0) * 0.48);
    const spot = ctx.createRadialGradient(midX, midY + 4, 8, midX, midY + 4, 82);
    spot.addColorStop(0, `rgba(250, 214, 114, ${spotAlpha.toFixed(2)})`);
    spot.addColorStop(0.55, `rgba(248, 188, 200, ${(spotAlpha * 0.52).toFixed(2)})`);
    spot.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(midX - 86, midY - 80, 172, 152);

    const side = cs.side ?? 1;
    const facingTowardPoppy = cs.t > 10.0 ? 1 : (cs.t < 1.8 ? (cs.compX < p.x ? 1 : -1) : -side);
    const swayY = cs.t >= 4.3 && cs.t < 7.1 ? Math.round(Math.sin(cs.t * 2.4) * 1.4) : 0;
    const fi = (cs.compSpeed || 0) > 4 ? (Math.floor(cs.compWalkPhase || 0) % 2 === 0 ? 1 : 2) : (cs.t >= 1.8 && cs.t <= 10.0 ? COMPANION_FRAMES.bouquet : 0);
    ctx.save();
    ctx.translate(cx, baseY + swayY);
    ctx.scale(facingTowardPoppy, 1);
    drawIblLitSprite(ctx, imgs.companion, fi * 48, 0, 48, 48, -24, -42, cs.compX, baseY, facingTowardPoppy, runtime.ibl, runtime.iblVisibleLights);
    // Consistent scraped-hand band-aid souvenir matching dog_boss.js!
    if (runtime.stats.memory?.rBandaid) {
      ctx.fillStyle = "#f2c6a0";
      ctx.fillRect(5, -16, 4, 2);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(6, -15, 1, 1);
    }
    ctx.restore();

    // Detailed pixel-art woven Scarlet Poppy Hairpin sprite (5 layered petals, golden seed, leaves & ribbon tail!).
    const drawWovenPoppyPin = (hx, hy, scaleAmt = 1) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(scaleAmt, scaleAmt);
      const wave = Math.round(Math.sin(runtime.time * 8) * 1.6);
      ctx.fillStyle = "#9e2a38";
      ctx.fillRect(-3, 3, 2, 6);
      ctx.fillRect(-4 + wave, 8, 2, 4);
      ctx.fillStyle = "#f8bcc8";
      ctx.fillRect(1, 3, 2, 5);
      ctx.fillRect(2 - wave, 7, 1, 3);
      ctx.fillStyle = "#1d4338";
      ctx.fillRect(-8, 0, 5, 3);
      ctx.fillRect(3, 0, 5, 3);
      ctx.fillStyle = "#78b853";
      ctx.fillRect(-7, 1, 3, 1);
      ctx.fillRect(4, 1, 3, 1);
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(-6, -5, 12, 10);
      ctx.fillStyle = "#b82933";
      ctx.fillRect(-5, -3, 10, 6);
      ctx.fillRect(-3, -5, 6, 10);
      ctx.fillStyle = "#f26b4a";
      ctx.fillRect(-4, -3, 3, 2);
      ctx.fillRect(1, -3, 3, 2);
      ctx.fillRect(-1, -4, 2, 2);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(-2, -1, 4, 3);
      ctx.fillStyle = "#fff9ee";
      ctx.fillRect(-1, -1, 1, 1);
      ctx.restore();
    };

    if (cs.t >= 1.8 && cs.t < 4.3) {
      // Beat 2: Each of the 3 poppies rises clearly ABOVE both heads into a glowing loom triangle!
      const triPts = [[midX - 16, midY - 18], [midX + 16, midY - 18], [midX, midY - 34]];
      const popTimes = [1.9, 2.6, 3.3];
      for (let i = 0; i < 3; i++) {
        if (cs.t < popTimes[i]) continue;
        const u = Math.min(1, (cs.t - popTimes[i]) / 0.55);
        const ease = u * u * (3 - 2 * u);
        const fx = Math.round(px + (triPts[i][0] - px) * ease);
        const fy = Math.round((p.y - 16) + (triPts[i][1] - (p.y - 16)) * ease - Math.sin(ease * Math.PI) * 10);
        ctx.fillStyle = "rgba(250, 214, 114, 0.36)";
        ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(imgs.collectPoppy, fx - 10, fy - 12);
      }
      if (cs.t >= 3.4) {
        const ringAlpha = Math.min(0.65, (cs.t - 3.4) * 0.8);
        ctx.strokeStyle = `rgba(250, 214, 114, ${ringAlpha.toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(midX, midY - 4, 21, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (cs.t >= 4.3 && cs.t < 7.1) {
      // Beat 3: Intricate figure-8 Lissajous braid + interlocking crimson, gold & ivory silk ribbons!
      const u = (cs.t - 4.3) / 2.8;
      const easeIn = Math.min(1, u * 1.15);
      const radiusX = Math.max(4, (1 - easeIn * 0.82) * 24);
      const radiusY = Math.max(3, (1 - easeIn * 0.78) * 14);
      const poppyPos = [];
      for (let i = 0; i < 3; i++) {
        const phase = u * Math.PI * 6.0 + (i * Math.PI * 2) / 3;
        const fx = Math.round(midX + Math.cos(phase) * radiusX);
        const fy = Math.round(midY - 2 + Math.sin(phase * 2.0) * radiusY * 0.65);
        poppyPos.push([fx, fy]);
      }
      const threadCols = ["#fad672", "#e85c6e", "#fff4dc"];
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const a = poppyPos[i];
        const b = poppyPos[(i + 1) % 3];
        ctx.strokeStyle = threadCols[i];
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.quadraticCurveTo(midX, midY + Math.sin(u * 18 + i) * 10, b[0], b[1]);
        ctx.stroke();
      }
      for (let ri = 0; ri < 24; ri++) {
        const ang = u * Math.PI * 7 + ri * 0.28;
        const rx = Math.round(midX + Math.cos(ang) * (radiusX + 4));
        const ry = Math.round(midY - 2 + Math.sin(ang * 1.5) * (radiusY + 3));
        ctx.fillStyle = ri % 3 === 0 ? "#fad672" : ri % 3 === 1 ? "#f8bcc8" : "#fff9ee";
        ctx.fillRect(rx, ry, 2, 2);
      }
      for (const [fx, fy] of poppyPos) {
        ctx.fillStyle = "rgba(250, 214, 114, 0.44)";
        ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(imgs.collectPoppy, fx - 10, fy - 12);
      }
      const knotR = 2 + u * 6;
      ctx.fillStyle = "rgba(255, 248, 224, 0.72)";
      ctx.beginPath(); ctx.arc(midX, midY - 2, knotR, 0, Math.PI * 2); ctx.fill();
    } else if (cs.t >= 7.1 && cs.t < 8.2) {
      // Beat 4: Radiant golden forging burst revealing the crisp hand-woven Poppy Hairpin!
      const u = (cs.t - 7.1) / 1.1;
      const haloR = 14 + Math.sin(u * Math.PI) * 20;
      ctx.fillStyle = `rgba(255, 248, 224, ${(0.65 - u * 0.35).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(midX, midY - 4, haloR, 0, Math.PI * 2); ctx.fill();
      for (let si = 0; si < 8; si++) {
        const ang = u * Math.PI * 2 + (si * Math.PI) / 4;
        const sr = 16 + u * 8;
        ctx.fillStyle = si % 2 === 0 ? "#fad672" : "#fff9ee";
        ctx.fillRect(Math.round(midX + Math.cos(ang) * sr), Math.round(midY - 4 + Math.sin(ang) * sr), 2, 2);
      }
      drawWovenPoppyPin(midX, midY - 4, 1.35 - u * 0.15);
    } else if (cs.t >= 8.2 && cs.t < 9.2) {
      // Beat 5: Graceful high rainbow arc gliding the hairpin straight onto Poppy's hair!
      const u = (cs.t - 8.2) / 1.0;
      const ease = u * u * (3 - 2 * u);
      const fx = Math.round(midX + ((px - 5) - midX) * ease);
      const fy = Math.round((midY - 4) + ((p.y - 31) - (midY - 4)) * ease - Math.sin(ease * Math.PI) * 22);
      for (let ti = 1; ti <= 10; ti++) {
        const pu = Math.max(0, u - ti * 0.045);
        const pe = pu * pu * (3 - 2 * pu);
        const sx = Math.round(midX + ((px - 5) - midX) * pe);
        const sy = Math.round((midY - 4) + ((p.y - 31) - (midY - 4)) * pe - Math.sin(pe * Math.PI) * 22);
        ctx.fillStyle = ti % 2 === 0 ? `rgba(250, 214, 114, ${(0.85 - ti * 0.07).toFixed(2)})` : `rgba(248, 188, 200, ${(0.8 - ti * 0.07).toFixed(2)})`;
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
      ctx.fillStyle = "rgba(250, 214, 114, 0.45)";
      ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
      drawWovenPoppyPin(fx, fy, 1.2 - u * 0.2);
    } else if (cs.t >= 9.2 && cs.t < 9.95) {
      // Warm gold & cream sparkles after pinning the hair clip.
      const hu = (cs.t - 9.2) / 0.75;
      for (let hi = 0; hi < 6; hi++) {
        const hx = Math.round(px - 14 + hi * 6 + Math.sin(hu * 5 + hi) * 3);
        const hy = Math.round(p.y - 38 - hu * 22 - (hi % 2) * 5);
        ctx.fillStyle = hi % 2 === 0 ? "#fad672" : "#fff9ee";
        ctx.fillRect(hx, hy, 2, 2);
      }
    } else if (cs.t >= 9.9 && cs.t < 11.1) {
      // Beat 6: Note 02 glides warmly from R.'s hand straight into Poppy's hands!
      const u = Math.min(1, (cs.t - 9.9) / 0.85);
      const startEnvX = cx + (-side) * 12;
      const endEnvX = px + side * 10;
      const ex = Math.round(startEnvX + (endEnvX - startEnvX) * u);
      const ey = Math.round((p.y - 24) - Math.sin(u * Math.PI) * 14);
      ctx.fillStyle = "rgba(250, 214, 114, 0.36)";
      ctx.beginPath(); ctx.arc(ex, ey, 12, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(imgs.envelope, ex - 10, ey - 8);
    }

    if (cs.settled && cs.t >= 0.4 && cs.t < 10.6) {
      const talk = cs.t < 2.2
        ? { who: PERSONAL_CONFIG.yourName || "R.", text: "Wait, stand still a second." }
        : cs.t < 5.0
          ? { who: PERSONAL_CONFIG.herNickname || "Poppy", text: "What are you doing with those?" }
          : cs.t < 8.0
            ? { who: PERSONAL_CONFIG.yourName || "R.", text: "Trying to tie a crown. Don't laugh if it falls apart." }
            : cs.t < 9.8
              ? { who: PERSONAL_CONFIG.yourName || "R.", text: "There. Actually looks nice on you." }
              : { who: PERSONAL_CONFIG.yourName || "R.", text: "Note two's just ahead whenever you're ready." };
      const talkIsPoppy = talk.who === (PERSONAL_CONFIG.herNickname || "Poppy");
      activeBubbles.push({
        name: talk.who,
        text: talk.text,
        screenX: talkIsPoppy ? Math.round(p.x - camX) : (cx + side * 26),
        headY: Math.min(baseY, p.y) - 70,
        dist: 0,
        priority: -2,
      });
    }
  }
  // Animated Final Letter 12 Satchel-Pull & Glowing Silk Arc Handoff Cutscene!
  if (runtime.letter12Scene) {
    const ls = runtime.letter12Scene;
    const px = Math.round(runtime.player.x - camX);
    const hx = Math.round(ls.compX - camX);
    const gy = Math.round(ls.groundY);
    const hDir = ls.compX < runtime.player.x ? 1 : -1;
    const midX = Math.round((hx + px) * 0.5);
    const vig = ctx.createRadialGradient(midX, gy - 24, 24, midX, gy - 24, 185);
    vig.addColorStop(0, "rgba(27, 18, 36, 0)");
    vig.addColorStop(1, "rgba(27, 18, 36, 0.36)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    const l12E = Math.max(0, Math.min(1, ls.letterbox || 0));
    const l12BarH = Math.round((l12E * l12E * (3 - 2 * l12E)) * 12);
    if (l12BarH > 0) {
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(0, 0, VIRTUAL_W, l12BarH);
      ctx.fillRect(0, VIRTUAL_H - l12BarH, VIRTUAL_W, l12BarH);
    }

    const actSheet = imgs.companionAction || imgs.companion;
    const useAct = Boolean(imgs.companionAction);
    const walking = (ls.compSpeed || 0) > 4;
    const fi = useAct ? (walking ? Math.floor(ls.walkPhase || 0) % 2 : ls.t >= 1.5 && ls.t < 4.4 ? 10 : 0) : 0;
    ctx.save();
    ctx.translate(hx, gy);
    ctx.scale(hDir, 1);
    ctx.drawImage(actSheet, fi * 48, 0, 48, 48, -24, -42, 48, 48);
    if (runtime.stats.memory?.rBandaid) {
      ctx.fillStyle = "#f2c6a0"; ctx.fillRect(5, -16, 4, 2);
      ctx.fillStyle = "#d83e3b"; ctx.fillRect(6, -15, 1, 1);
    }
    ctx.restore();

    // Glowing cream & gold wax-sealed Letter 12 pulled from satchel -> offered -> curved silk arc to Poppy!
    if (ls.t >= 1.2 && ls.t < 5.2) {
      const arcU = Math.max(0, Math.min(1, (ls.t - 2.9) / 1.45));
      const easedU = arcU < 0.5 ? 4 * arcU * arcU * arcU : 1 - Math.pow(-2 * arcU + 2, 3) / 2;
      const sx = hx + hDir * 12;
      const tx = px - hDir * 10;
      const ex = Math.round(sx + (tx - sx) * easedU);
      const ey = Math.round(gy - 22 - Math.sin(easedU * Math.PI) * 18 + Math.sin(runtime.time * 5) * 1.4);
      const halo = ctx.createRadialGradient(ex, ey, 2, ex, ey, 16);
      halo.addColorStop(0, "rgba(250, 214, 114, 0.58)");
      halo.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(ex - 16, ey - 16, 32, 32);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(Math.sin(easedU * Math.PI) * -0.18 * hDir);
      ctx.fillStyle = "#1b1224"; ctx.fillRect(-7, -5, 14, 10);
      ctx.fillStyle = "#fff6e6"; ctx.fillRect(-6, -4, 12, 8);
      ctx.fillStyle = "#c89442"; ctx.fillRect(-6, -4, 12, 1);
      ctx.fillStyle = "#d83e3b"; ctx.fillRect(-1, -1, 3, 3);
      ctx.restore();
    }
    for (const h of ls.hearts) {
      ctx.globalAlpha = Math.max(0, 1 - h.life / 1.15);
      ctx.fillStyle = "#1b1224"; ctx.fillRect(Math.round(h.x - camX) - 3, Math.round(h.y) - 1, 7, 5);
      ctx.fillStyle = "#f8bcc8"; ctx.fillRect(Math.round(h.x - camX) - 2, Math.round(h.y), 2, 2);
      ctx.fillRect(Math.round(h.x - camX) + 1, Math.round(h.y), 2, 2);
      ctx.fillRect(Math.round(h.x - camX) - 1, Math.round(h.y) + 1, 3, 2);
      ctx.fillRect(Math.round(h.x - camX), Math.round(h.y) + 3, 1, 1);
    }
    ctx.globalAlpha = 1;
    if (ls.t >= 1.5 && ls.t < 4.9) {
      activeBubbles.push({
        name: PERSONAL_CONFIG.yourName || "R.",
        text: ls.t < 3.6
          ? "Before you step under the tree... I saved one last letter for you."
          : "Open it whenever you're ready. No more hiding behind jokes.",
        screenX: hx,
        headY: gy - 62,
        dist: 0,
        priority: -2,
      });
    }
  }
  // Living Autonomous Windmill Ridge Festival Kites (fence pair stays permanently where Poppy saw them in BR-01!)
  if (Array.isArray(runtime.ridgeKites) && !runtime.activeChapter) {
    const brOwnsFenceKites = Boolean(runtime.storyBridge?.propKind === "valley_overlook_kites");
    for (const rk of runtime.ridgeKites) {
      if (brOwnsFenceKites && rk.id.startsWith("fence-")) continue;
      const kScreen = Math.round(rk.anchorX - camX);
      if (kScreen > -180 && kScreen < VIRTUAL_W + 180) {
        drawKiteEntity(ctx, rk, imgs, camX, runtime.time);
      }
    }
  }

  // Persistent grounded Opening R. standing warmly by the mailbox while Poppy chases Note 01!
  if (runtime.openingHost?.active && !runtime.opening) {
    const oh = runtime.openingHost;
    const hx = Math.round(oh.x - camX);
    if (hx > -48 && hx < VIRTUAL_W + 48 && imgs.companion) {
      const walking = (oh.speed || 0) > 4;
      const fi = walking
        ? (Math.floor(oh.walkPhase || 0) % 2 === 0 ? 1 : 2)
        : (oh.phase === "wave" || oh.waveTimer > 0 ? 3 : 0);
      ctx.save();
      ctx.translate(hx, Math.round(oh.y - (oh.reactOffset || 0)));
      ctx.scale(oh.facing >= 0 ? 1 : -1, 1);
      drawCompanionWithWeather(ctx, imgs.companion, fi, oh.dirt, oh.wetness, -24, -42, {
        state: runtime.ibl,
        lights: runtime.iblVisibleLights,
        drawFn: drawIblLitSprite,
        worldX: oh.x,
        worldY: oh.y,
        facing: oh.facing >= 0 ? 1 : -1,
      });
      ctx.restore();
      if (oh.line && oh.lineTimer > 0) {
        activeBubbles.push({
          name: PERSONAL_CONFIG.yourName || "R.",
          text: oh.line,
          screenX: hx,
          headY: Math.round(oh.y - (oh.reactOffset || 0)) - 56,
          dist: 0,
          priority: -2,
        });
      }
    }
  }

  // Opening conversation Companion choreography (walks in, hands Note 01, stays warmly beside mailbox!).
  if (runtime.opening) {
    const op = runtime.opening;
    const cx = Math.round(op.compX - camX);
    const walking = (op.compSpeed || 0) > 4;
    const fi = walking
      ? (Math.floor(op.walkPhase || 0) % 2 === 0 ? 1 : 2)
      : (op.step === 2 ? COMPANION_FRAMES.bouquet : op.step === 1 ? COMPANION_FRAMES.nervous_rub : 0);
    ctx.save();
    ctx.translate(cx, 208);
    ctx.scale(op.phase === "exit" ? 1 : -1, 1);
    drawIblLitSprite(ctx, imgs.companion, fi * 48, 0, 48, 48, -24, -42, op.compX, 208, op.phase === "exit" ? 1 : -1, runtime.ibl, runtime.iblVisibleLights);
    // Consistent scraped-hand band-aid souvenir matching dog_boss.js!
    if (runtime.stats.memory?.rBandaid) {
      ctx.fillStyle = "#f2c6a0";
      ctx.fillRect(5, -16, 4, 2);
      ctx.fillStyle = "#d83e3b";
      ctx.fillRect(6, -15, 1, 1);
    }
    ctx.restore();
    if ((op.phase === "talk" && op.step >= 2) || op.phase === "exit") {
      // Physical handoff arc from R.'s hand smoothly into Poppy's hands!
      const rawU = Math.max(0, Math.min(1, op.handoffProg || 0));
      const easeU = rawU < 0.5 ? 4 * rawU * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 3) / 2;
      const fromX = cx - 16;
      const toX = Math.round(runtime.player.x - camX) + 11;
      const ex = Math.round(fromX + (toX - fromX) * easeU);
      const ey = Math.round(184 + (186 - 184) * easeU - Math.sin(easeU * Math.PI) * 14 + Math.sin(runtime.time * 4) * 1.4);
      const scale = easeU < 1 ? 0.88 + Math.sin(easeU * Math.PI) * 0.18 : 1;
      ctx.save();
      ctx.fillStyle = "rgba(250, 214, 114, 0.28)";
      ctx.beginPath(); ctx.arc(ex, ey, 12 + Math.sin(runtime.time * 5) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.translate(ex, ey);
      ctx.rotate(-0.28 * (1 - easeU));
      ctx.scale(scale, scale);
      ctx.drawImage(imgs.envelope, -10, -8);
      ctx.restore();
    }
    if (op.phase === "talk" && op.step < OPENING_SCRIPT.length) {
      const line = OPENING_SCRIPT[op.step];
      const isPoppy = line.who === "Poppy";
      activeBubbles.push({
        name: isPoppy ? (PERSONAL_CONFIG.herNickname || "Poppy") : (PERSONAL_CONFIG.yourName || "R."),
        text: line.text,
        screenX: isPoppy ? Math.round(runtime.player.x - camX) : cx,
        headY: 128,
        dist: 0,
        priority: 0,
      });
    }
  }
  // Choreographed Wishing Tree Gathered Valley Cast & Pinned Playthrough Polaroids!
  if (runtime.player.x >= QUIET_SNOW_WALK_X0 || camX + VIRTUAL_W >= 16020) {
    const auntieChat = Math.sin(runtime.time * 0.9) > 0.25;
    for (let ci = 0; ci < WISHING_TREE_SPECTATORS.length; ci++) {
      const fc = WISHING_TREE_SPECTATORS[ci];
      const fcx = Math.round(fc.x - camX);
      if (fcx > -36 && fcx < VIRTUAL_W + 36 && imgs.villagers) {
        const animF = runtime.player.celebrating
          ? (Math.floor(runtime.time * 4.2 + ci * 1.87) % 2)
          : (Math.sin(runtime.time * 1.7 + ci * 2.1) > 0.72 ? 1 : 0);
        const faceDir = fc.chatTurn ? (auntieChat ? -1 : 1) : (fc.facing || 1);
        ctx.save();
        ctx.translate(fcx, 192);
        ctx.scale(faceDir, 1);
        ctx.drawImage(imgs.villagers, (fc.col * 2 + animF) * 48, fc.row * 48, 48, 48, -24, -44, 48, 48);
        ctx.restore();
      }
    }
    // Friendly befriended Barkus wagging happily clear east of the Wishing Tree trunk (single actor handoff: never doubles dog_boss or pierBarkus!).
    const dogBossOwnsMercyBarkus = Boolean(
      runtime.dogBoss?.defeated
      && runtime.dogBoss.injuryState === "resting"
      && (runtime.dogBoss.mercifulDogX || 15820) < 15980
      && runtime.player.x < 15960
    );
    if (
      !dogBossOwnsMercyBarkus
      && (runtime.stats.memory?.barkusBefriended || runtime.dogBoss?.defeated)
      && (styledImgs.barkusPier || styledImgs.coupleDuet)
      && runtime.player.x < FOREVER_PIER_X0
    ) {
      const barkusX = Math.round(WISHING_BARKUS_X - camX);
      if (barkusX > -40 && barkusX < VIRTUAL_W + 40) {
        const bounceY = runtime.player.celebrating ? -Math.round(Math.abs(Math.sin(runtime.time * 7)) * 4) : 0;
        ctx.save();
        ctx.translate(barkusX, 192 + bounceY);
        ctx.scale(-1, 1);
        if (styledImgs.barkusPier) {
          const wCol = Math.floor(runtime.time * 3.4) % 2;
          ctx.drawImage(styledImgs.barkusPier, wCol * 64, 0, 64, 56, -32, -50, 64, 56);
        } else {
          ctx.drawImage(styledImgs.coupleDuet, 8 * 64, 5 * 56, 64, 56, -32, -50, 64, 56);
        }
        ctx.restore();
      }
    }
    // Warm comforted Shy Sky-Lantern floating peacefully beside the Wishing Tree canopy!
    if (runtime.boss?.defeated) {
      const slx = Math.round(16224 - camX);
      const sly = Math.round(138 + Math.sin(runtime.time * 2.1) * 4);
      if (slx > -32 && slx < VIRTUAL_W + 32) {
        const skyGlow = ctx.createRadialGradient(slx, sly, 1, slx, sly, 18);
        skyGlow.addColorStop(0, "rgba(250, 214, 114, 0.34)");
        skyGlow.addColorStop(0.55, "rgba(248, 188, 200, 0.14)");
        skyGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
        ctx.fillStyle = skyGlow;
        ctx.beginPath(); ctx.arc(slx, sly, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAL.inkDeep;
        ctx.fillRect(slx - 5, sly - 6, 10, 12);
        ctx.fillStyle = "#f8bcc8";
        ctx.fillRect(slx - 4, sly - 5, 8, 10);
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(slx - 2, sly - 2, 4, 4);
      }
    }
    drawPinnedTreePolaroids(ctx, runtime.photoReel, WISHING_TREE_X, 192, camX, runtime.time);
  }

  // Cutscene companion walking forward -> nostalgic 4-beat buildup -> 4-frame ONE-KNEE PROMPOSAL (coupleDuet Row 4 col 4..9)!
  if (runtime.cutscene) {
    const cs = runtime.cutscene;
    const cx = Math.round(cs.companionX - camX);
    const duetMidX = Math.round(((runtime.player.x + cs.companionX) * 0.5) - camX);
    // Crisp dark-indigo peripheral vignette during promposal so Poppy & R. pop with zero milky haze!
    const focusAlpha = Math.min(0.56, 0.24 + (cs.letterbox || 0) * 0.32);
    const pVig = ctx.createRadialGradient(duetMidX, 170, 56, duetMidX, 166, 232);
    pVig.addColorStop(0, "rgba(14, 10, 28, 0)");
    pVig.addColorStop(0.55, `rgba(14, 10, 28, ${(focusAlpha * 0.35).toFixed(3)})`);
    pVig.addColorStop(1, `rgba(14, 10, 28, ${focusAlpha.toFixed(3)})`);
    ctx.fillStyle = pVig;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    const walking = !cs.arrived;
    drawActorBacklightRim(ctx, cx, 192, 0.72);
    if (cs.arrived && cs.kneelT >= 0.4 && imgs.coupleDuet) {
      let kneelCol = 4;
      if (runtime.stats.answer === "yes") {
        kneelCol = (runtime.time % 1.6) < 0.8 ? 8 : 9;
      } else if (cs.kneelT < 5.0) {
        kneelCol = 4; // Deep breath, hand over heart while recalling their journey
      } else if (cs.kneelT < 6.4) {
        kneelCol = 5; // Smooth drop onto one knee
      } else if (cs.kneelT < 8.6) {
        kneelCol = 6; // One-knee Promposal Offer lifting glowing Festival Ticket & wildflower bouquet!
      } else {
        kneelCol = 7; // Hopeful upward gaze hold
      }
      ctx.save();
      ctx.translate(duetMidX, 192);
      ctx.drawImage(styledImgs.coupleDuet, kneelCol * 64, 4 * 56, 64, 56, -32, -50, 64, 56);
      ctx.restore();
    } else {
      const csBreathY = !walking && Math.sin(cs.t * Math.PI * 2 * 1.3 + 1.1) > 0.55 ? -1 : 0;
      const fi = walking ? (Math.floor(runtime.time * 7) % 2 === 0 ? 1 : 2) : COMPANION_FRAMES.nervous_rub;
      ctx.save();
      ctx.translate(cx, 192 + csBreathY);
      ctx.scale(cs.companionFacing ?? -1, 1);
      drawIblLitSprite(ctx, imgs.companion, fi * 48, 0, 48, 48, -24, -42, cs.companionX, 192, cs.companionFacing ?? -1, runtime.ibl, runtime.iblVisibleLights);
      if (runtime.stats.memory?.rBandaid) {
        ctx.fillStyle = "#f2c6a0";
        ctx.fillRect(5, -16, 4, 2);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(6, -15, 1, 1);
      }
      ctx.restore();
    }
    if (cs.arrived && !runtime.modalOpen && runtime.stats.answer !== "yes" && Array.isArray(activeBubbles)) {
      const line = cs.kneelT < 2.6
        ? "Remember chasing those ridge kites and sharing one soaked umbrella?"
        : cs.kneelT < 5.2
          ? "Then the clocktower gusts, that frozen lake... and you still stayed."
          : cs.kneelT < 7.8
            ? "You even befriended Barkus and patched up my hand after."
            : "So no more hiding behind jokes. Right here under this tree...";
      activeBubbles.push({
        name: PERSONAL_CONFIG.yourName || "R.",
        text: line,
        screenX: duetMidX + 8,
        headY: 132,
        dist: 0,
        priority: -4,
      });
    }
  }

  // Subtle tinted silhouette afterimage trail during sprints, petal dashes, twirls, and thermal soaring!
  const activePoppySheet = styledPoppyImg || imgs.poppy;
  for (const ai of runtime.afterimages) {
    if (!ai) continue;
    const fade = Math.max(0, 1 - ai.life / ai.maxLife) * 0.34;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(Math.round(ai.x - camX), Math.round(ai.y));
    ctx.scale(ai.facing, 1);
    ctx.drawImage(activePoppySheet, ai.col * DOLL_SIZE, ai.row * DOLL_SIZE, DOLL_SIZE, DOLL_SIZE, -24, -42, DOLL_SIZE, DOLL_SIZE);
    ctx.restore();
  }

  // Draw persistent valley-wide player-style companion R. (runs, leaps gaps, vaults red spikes, waits at mission gates!)
  const insideLotusIslandDraw = runtime.player.x >= LOTUS_ISLAND_RANGE.x0 && runtime.player.x <= LOTUS_ISLAND_RANGE.x1;
  if (runtime.companionEntity?.active && !exclusiveHeroScene && !insideLotusIslandDraw && !cRainOwnsHeroDraw) {
    drawCompanionEntity(
      ctx,
      runtime.companionEntity,
      imgs,
      camX,
      VIRTUAL_W,
      runtime.time,
      activeBubbles,
      PERSONAL_CONFIG.yourName || "R.",
      Boolean(runtime.stats.memory?.rBandaid),
      { state: runtime.ibl, lights: runtime.iblVisibleLights, drawFn: drawIblLitSprite }
    );
  }

  const activeBridgeShot = runtime.storyBridge?.activeShot || runtime.storyBridge?.shots?.[0] || null;
  const bridgeOwnsPoppy = Boolean(activeBridgeShot?.duetOwnsPoppy && imgs.coupleDuet && (runtime.storyBridge?.duetBlend ?? 0) >= 0.55);
  const bridgeHidesPoppyUmbrella = Boolean(runtime.storyBridge?.propKind === "red_umbrella_open");
  const poppyNearlyStill = Math.abs(runtime.player?.vx || 0) < 28;
  const microOwnsPoppy = Boolean(
    !runtime.storyBridge
    && !runtime.craftScene
    && !runtime.opening
    && !runtime.cutscene
    && !runtime.rainDance?.active
    && imgs.interactExt
    && (((runtime.microAnim?.itemHoldTimer || 0) > 0 && poppyNearlyStill) || (runtime.microAnim?.highFiveTimer || 0) > 0)
  );
  const ctOwnsPoppy = Boolean(
    runtime.chapterTransition
    && imgs.coupleDuet
    && runtime.chapterTransition.t >= 0.72
    && runtime.chapterTransition.t < 2.15
    && (runtime.chapterTransition.phase === "enter" || runtime.chapterTransition.won)
  );
  const hidePoppyForDuet = Boolean(
    runtime.rainDance?.active
    || bridgeOwnsPoppy
    || microOwnsPoppy
    || ctOwnsPoppy
    || (runtime.cutscene && runtime.cutscene.arrived && runtime.cutscene.kneelT >= 0.4 && imgs.coupleDuet)
  );
  // Permanent grounded Bamboo Street cedar lantern rack (dark before BR-04b, ignites sequentially, stays lit forever!).
  if (runtime.storyBridge?.propKind === "firefly_street_ignite") {
    drawStoryBridgeBackProps(ctx, runtime.storyBridge, camX, runtime.time);
  } else if (camX + VIRTUAL_W >= 6560 && camX <= 6780) {
    const br04bDone = Boolean(runtime.stats?.memory?.bridgesSeen?.includes?.("BR-04b"));
    drawBambooStreetLanternRack(ctx, camX, runtime.time, br04bDone ? "lit" : "unlit", br04bDone ? 99 : 0);
  }
  if (!runtime.specialCutscene && !hidePoppyForDuet) drawPoppy(ctx, camX, true, !bridgeHidesPoppyUmbrella);

  if (runtime.rainDance?.active) {
    drawRainDance(
      ctx,
      runtime.rainDance,
      styledImgs,
      styledPoppyImg,
      camX,
      runtime.time,
      VIRTUAL_W,
      drawPixelText,
      activeBubbles,
      PERSONAL_CONFIG.yourName || "R."
    );
  }

  // Firefly heart disabled in Act IV to preserve friends-first emotional pacing.

  // Custom-Painted Night Market Hero Lantern First Ascent on "Yes!" (festivalActors Row 2 col 4..7)!
  if (runtime.heroLanternFlight) {
    const hlf = runtime.heroLanternFlight;
    const lx = Math.round(hlf.x - camX);
    const ly = Math.round(hlf.y);
    if (lx > -40 && lx < VIRTUAL_W + 40) {
      const hlGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 22);
      hlGlow.addColorStop(0, "rgba(250, 214, 114, 0.22)");
      hlGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
      ctx.fillStyle = hlGlow;
      ctx.beginPath(); ctx.arc(lx, ly, 22, 0, Math.PI * 2); ctx.fill();
      if (imgs.festivalActors) {
        const motifMap = { sakura: 4, crescent: 5, firefly: 6, constellation: 7 };
        const mCol = motifMap[hlf.pattern] ?? 4;
        ctx.drawImage(imgs.festivalActors, mCol * 48, 2 * 48, 48, 48, lx - 28, ly - 28, 56, 56);
      }
    }
  }

  drawMicroCoupleOverlay(
    ctx,
    runtime.microAnim,
    runtime,
    styledImgs,
    camX,
    runtime.time,
    VIRTUAL_W,
    VIRTUAL_H,
    drawPixelText
  );

  if (runtime.storyBridge) {
    drawStoryBridge(
      ctx,
      runtime.storyBridge,
      styledImgs,
      camX,
      runtime.time,
      VIRTUAL_W,
      VIRTUAL_H,
      drawPixelText,
      activeBubbles,
      PERSONAL_CONFIG.herNickname || "Poppy",
      PERSONAL_CONFIG.yourName || "R.",
      Math.round(runtime.player.x - camX),
      Boolean(runtime.stats.memory?.rBandaid)
    );
  }

  // Draw R. greeting/escorting Poppy at the outerworld landmark during animated Chapter Enter/Exit transitions!
  if (runtime.chapterTransition && imgs.companion) {
    const ct = runtime.chapterTransition;
    const CHAPTER_TRANSITION_SCENES = {
      kite: {
        enterDuet: [3, 5],
        exitDuet: [3, 6],
        enterBeats: [
          { who: "R.", text: "Wind's actually good tonight. Take the red one." },
          { who: "Poppy", text: "Fine, just don't tangle mine." },
        ],
        exitBeats: [
          { who: "Poppy", text: "Okay, that was actually fun." },
          { who: "R.", text: "Bridge is right ahead." },
        ],
      },
      cart: {
        enterDuet: [3, 7],
        exitDuet: [3, 8],
        enterBeats: [
          { who: "R.", text: "Wait, the brakes gave out. Get on!" },
          { who: "Poppy", text: "Just steer around the bumps!" },
        ],
        exitBeats: [
          { who: "Poppy", text: "You have twigs in your hair." },
          { who: "R.", text: "Still got the cider though." },
        ],
      },
      market: {
        enterDuet: [5, 0],
        exitDuet: [5, 4],
        enterBeats: [
          { who: "R.", text: "Stalls are still open. Let's look around." },
          { who: "Poppy", text: "Goldfish scoop first." },
        ],
        exitBeats: [
          { who: "Poppy", text: "That caramel apple was worth stopping for." },
          { who: "R.", text: "Yeah, glad we did. Come on." },
        ],
      },
      fog: {
        enterDuet: [2, 0],
        exitDuet: [1, 8],
        enterBeats: [
          { who: "R.", text: "Can barely see two steps out. Stay close." },
          { who: "Poppy", text: "Don't walk ahead of me." },
        ],
        exitBeats: [
          { who: "Poppy", text: "Don't wander off like that again." },
          { who: "R.", text: "Sorry. Right here." },
        ],
      },
      tower: {
        enterDuet: [3, 0],
        exitDuet: [4, 2],
        enterBeats: [
          { who: "R.", text: "Door's locked. I'll boost you up." },
          { who: "Poppy", text: "Better not drop me." },
        ],
        exitBeats: [
          { who: "Poppy", text: "Everything looked so quiet from up there." },
          { who: "R.", text: "Yeah. Glad we climbed it." },
        ],
      },
      ice: {
        enterDuet: [2, 0],
        exitDuet: [2, 8],
        enterBeats: [
          { who: "R.", text: "Ice looks solid enough near the bank. Hand?" },
          { who: "Poppy", text: "Slow steps, okay?" },
        ],
        exitBeats: [
          { who: "Poppy", text: "Keep my scarf on, you're shivering." },
          { who: "R.", text: "Thanks. Think I'm keeping it." },
        ],
      },
    };
    const sceneMeta = CHAPTER_TRANSITION_SCENES[ct.kind];
    const hx = Math.round((ct.heroX ?? ct.gateX + 18) - camX);
    const hy = Math.round(groundYAt(ct.heroX ?? ct.gateX + 18) ?? ct.heroY ?? ct.gateY);
    const ctTime = ct.phase === "enter" ? (ct.settleT || 0) : ct.t;
    const useDuetPose = Boolean(ctOwnsPoppy && sceneMeta && (ct.phase === "exit" || (ct.settleT || 0) > 0.02));
    if (useDuetPose) {
      const [dRow, dCol] = ct.phase === "enter" ? sceneMeta.enterDuet : sceneMeta.exitDuet;
      const midX = Math.round(((runtime.player.x + (ct.heroX ?? ct.gateX + 18)) * 0.5) - camX);
      const duetIn = Math.min(1, Math.max(0, (ctTime - 0.16) / 0.34));
      const duetOut = Math.min(1, Math.max(0, ((ct.phase === "enter" ? 1.85 : 2.05) - ctTime) / 0.28));
      const duetAlpha = Math.min(duetIn, duetOut);
      if (duetAlpha < 0.96 && imgs.companion) {
        ctx.save();
        ctx.globalAlpha = 1 - duetAlpha;
        ctx.translate(hx, hy);
        ctx.scale(ct.heroFacing ?? (runtime.player.x >= (ct.heroX ?? ct.gateX + 18) ? 1 : -1), 1);
        const hCol = ct.heroWalking ? 1 + (Math.floor((ct.heroWalkPhase || runtime.time * 6)) % 2) : 0;
        ctx.drawImage(imgs.companion, hCol * 48, 0, 48, 48, -24, -42, 48, 48);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = duetAlpha;
      ctx.drawImage(styledImgs.coupleDuet, dCol * 64, dRow * 56, 64, 56, midX - 32, hy - 50, 64, 56);
      ctx.restore();
    } else {
      const hWalk = Boolean(ct.heroWalking);
      const hCol = hWalk ? 1 + (Math.floor(ct.heroWalkPhase || runtime.time * 6) % 2) : (ct.phase === "enter" ? 3 : 4);
      ctx.save();
      ctx.translate(hx, hy);
      const ctFaceDir = ct.heroWalking ? (ct.heroFacing ?? 1) : (runtime.player.x >= (ct.heroX ?? ct.gateX + 18) ? 1 : -1);
      ctx.scale(ctFaceDir, 1);
      ctx.drawImage(imgs.companion, hCol * 48, 0, 48, 48, -24, -42, 48, 48);
      ctx.restore();
    }
    const beats = ct.phase === "enter" ? sceneMeta?.enterBeats : (ct.won ? sceneMeta?.exitBeats : null);
    const activeBeat = beats && ctTime > 0.05 ? (ctTime < 1.0 ? beats[0] : beats[1]) : null;
    const lineSpeaker = activeBeat?.who || PERSONAL_CONFIG.yourName || "R.";
    const lineText = ct.phase === "enter" && (ct.settleT || 0) <= 0.05 ? "" : (activeBeat?.text || ct.line);
    const ctIsPoppy = lineSpeaker === (PERSONAL_CONFIG.herNickname || "Poppy");
    if (lineText) {
      activeBubbles.push({
        name: lineSpeaker,
        text: lineText,
        screenX: ctIsPoppy ? Math.round(runtime.player.x - camX) : hx,
        headY: (ctIsPoppy ? runtime.player.y : hy) - 56,
        dist: 0,
        priority: -5,
      });
    }
  }

  // Expanding luminous pixel shock-rings (landings, umbrella pop, mushroom/lantern bounce, pickups)!
  for (const rg of runtime.rings) {
    if (!rg) continue;
    const t = rg.life / rg.maxLife;
    const rad = Math.max(2, Math.round(3 + t * rg.maxR));
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - t) * 0.82);
    ctx.strokeStyle = rg.color;
    ctx.lineWidth = t < 0.4 ? 2 : 1;
    ctx.beginPath();
    ctx.ellipse(Math.round(rg.x - camX), Math.round(rg.y), rad, Math.max(1, Math.round(rad * 0.42)), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Crisp kinetic crescent swoosh arcs (jump takeoff, twirl/double-jump ribbon, wall-jump kick)!
  for (const sw of runtime.swooshes) {
    if (!sw) continue;
    const t = sw.life / sw.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.translate(Math.round(sw.x - camX), Math.round(sw.y));
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = Math.max(1, 2.6 * (1 - t));
    ctx.beginPath();
    if (sw.kind === "twirl") {
      ctx.ellipse(0, 0, 12 + t * 14, 5 + t * 4, sw.dir * 0.2, t * 2.4, t * 2.4 + Math.PI * 1.3);
    } else if (sw.kind === "wall") {
      ctx.arc(0, 0, 7 + t * 9, -Math.PI * 0.45, Math.PI * 0.45);
    } else {
      ctx.arc(0, 4, 8 + t * 12, Math.PI * 1.15, Math.PI * 1.85);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Fluttering pixel butterflies (including bow-landed friend!).
  for (const bf of runtime.butterflies) {
    const bx = Math.round(bf.x - camX - 6);
    if (bx < -16 || bx > VIRTUAL_W + 16) continue;
    const wing = bf.landed ? (Math.sin(runtime.time * 2.4) > 0.2 ? 0 : 1) : (Math.floor(bf.phase) % 2);
    ctx.drawImage(imgs.butterfly, (bf.colorRow * 2 + wing) * 12, 0, 12, 12, bx, Math.round(bf.y - 6), 12, 12);
  }

  // Enhanced shrinking dust puffs, water droplets, and twinkling cross-star sparkles!
  for (const d of runtime.dust) {
    if (!d) continue;
    const dx = Math.round(d.x - camX);
    const dy = Math.round(d.y);
    if (dx < -6 || dx > VIRTUAL_W + 6) continue;
    const t = d.life / d.maxLife;
    const alpha = Math.max(0, 1 - t * t);
    const sz = Math.max(1, Math.round((d.size || 2) * (1 - t * 0.55)));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = d.color;
    if (d.kind === "spark") {
      ctx.fillRect(dx, dy - 1, 1, 3);
      ctx.fillRect(dx - 1, dy, 3, 1);
    } else {
      ctx.fillRect(dx, dy, sz, sz);
    }
  }
  ctx.globalAlpha = 1;
  for (const sl of runtime.skyLanterns) {
    const sx = Math.round(sl.x - camX); const sy = Math.round(sl.y);
    if (sx < -20 || sx > VIRTUAL_W + 20) continue;
    const slGlow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 12);
    slGlow.addColorStop(0, "rgba(250, 214, 114, 0.16)");
    slGlow.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = slGlow;
    ctx.fillRect(sx - 12, sy - 12, 24, 24);
    ctx.fillStyle = PAL.inkDeep; ctx.fillRect(sx - 4, sy - 5, 8, 9);
    ctx.fillStyle = PAL.goldAmber; ctx.fillRect(sx - 3, sy - 4, 6, 7);
    ctx.fillStyle = PAL.goldGlow; ctx.fillRect(sx - 2, sy - 3, 4, 5);
    ctx.fillStyle = PAL.cloudLit; ctx.fillRect(sx - 1, sy - 1, 2, 2);
    ctx.fillStyle = "#d83e3b"; ctx.fillRect(sx, sy + 4, 1, 2);
  }
  for (const c of runtime.confetti) {
    if (!c) continue;
    const cx = Math.round(c.x - camX);
    if (cx >= -4 && cx <= VIRTUAL_W + 4) { ctx.fillStyle = c.color; ctx.fillRect(cx, Math.round(c.y), 2, 2); }
  }
  for (const w of runtime.windRibbons) {
    if (!w) continue;
    const prog = w.life / w.maxLife;
    ctx.globalAlpha = (prog < 0.2 ? prog / 0.2 : Math.max(0, 1 - (prog - 0.2) / 0.8)) * 0.92;
    for (let s = 0; s <= w.span; s += 2) {
      const f = s / w.span;
      ctx.fillStyle = f > 0.25 && f < 0.78 ? PAL.cloudLit : PAL.creamPaper;
      ctx.fillRect(Math.round(w.x + s * w.dir - camX), Math.round(w.y + Math.sin(f * Math.PI * 1.5 + w.phase + runtime.time * 5) * w.amp - f * 8), 2, 1);
    }
    ctx.globalAlpha = 1;
  }
  // Smooth crossfaded 4-season particles (Spring sakura -> Autumn maple leaves -> Monsoon mist -> Winter frost snow!).
  const sw = runtime.seasonWeights;
  for (let pi = 0; pi < runtime.petals.length; pi++) {
    const pt = runtime.petals[pi];
    const kind = pt.seasonKind || (
      pi / Math.max(1, runtime.petals.length) < sw.autumn ? "autumn"
      : pi / Math.max(1, runtime.petals.length) < sw.autumn + sw.winter ? "winter"
      : pi / Math.max(1, runtime.petals.length) < sw.autumn + sw.winter + sw.monsoon ? "monsoon"
      : "spring"
    );
    if (kind === "autumn") {
      ctx.fillStyle = pi % 3 === 0 ? PAL.goldGlow : pi % 3 === 1 ? "#e5763e" : "#d83e3b";
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      ctx.fillRect(Math.round(pt.x + 1), Math.round(pt.y + 1), 2, 1);
    } else if (kind === "winter") {
      ctx.fillStyle = pi % 2 === 0 ? "#f2f8ff" : "#c9ebf2";
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
      if (pi % 4 === 0) ctx.fillRect(Math.round(pt.x + 1), Math.round(pt.y - 1), 1, 1);
    } else if (kind === "monsoon") {
      ctx.fillStyle = "rgba(201, 235, 242, 0.58)";
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
    } else {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
    }
  }

  // Sweeping diagonal wind-front ribbon sheen during seasonal transitions!
  if (runtime.seasonSweep) {
    const s = runtime.seasonSweep;
    const pNorm = s.t / s.maxT;
    const alpha = Math.sin(pNorm * Math.PI) * 0.24;
    const bandX = VIRTUAL_W + 90 - pNorm * (VIRTUAL_W + 220);
    const col = s.seasonId === "autumn" ? `rgba(250, 198, 102, ${alpha.toFixed(3)})`
      : s.seasonId === "monsoon" ? `rgba(174, 214, 236, ${alpha.toFixed(3)})`
      : s.seasonId === "winter" ? `rgba(220, 236, 255, ${alpha.toFixed(3)})`
      : `rgba(252, 204, 220, ${alpha.toFixed(3)})`;
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(bandX, 0);
    ctx.lineTo(bandX + 96, 0);
    ctx.lineTo(bandX - 18, VIRTUAL_H);
    ctx.lineTo(bandX - 114, VIRTUAL_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Interactive Act IV rain streaks!
  if (runtime.rainAlpha > 0.05) {
    ctx.fillStyle = `rgba(201, 235, 242, ${(runtime.rainAlpha * 0.55).toFixed(2)})`;
    for (const rd of runtime.rainDrops) {
      ctx.fillRect(Math.round(rd.x), Math.round(rd.y), 1, 6);
    }
  }

  // Subtle flat-2D atmospheric foreground grass tufts reacting dynamically to crouch-peek & sprint speed (hidden during storyBridge letterbox bars!).
  if (!runtime.storyBridge) {
  const fgBiome = biomeAt(runtime.player.x).id;
  // Crop strictly the bottom 30px grass tufts from phase0 foreground strip (never clips giant blobs over pond water!).
  if ((fgBiome === "lotus" || fgBiome === "glasshouse") && imgs.foreground?.width && !waterZoneAt(runtime.player.x)) {
    const fw = imgs.foreground.width;
    const fh = imgs.foreground.height;
    const cropH = Math.min(30, fh);
    const sxRaw = camX * 1.28 + (runtime.parallaxDrift || 0) * 1.6;
    const offset = -(((Math.round(sxRaw) % fw) + fw) % fw);
    ctx.save();
    ctx.globalAlpha = 0.78;
    for (let x = offset; x < VIRTUAL_W; x += fw) {
      ctx.drawImage(imgs.foreground, 0, fh - cropH, fw, cropH, x, VIRTUAL_H - cropH, fw, cropH);
    }
    ctx.restore();
  }
  const fgScroll = camX * (1.22 + (runtime.sprintCam || 0) * 0.22) + (runtime.parallaxDrift || 0) * 1.85;
  const fgRise = Math.round((runtime.crouchCam || 0) * 7 - (runtime.sprintCam || 0) * 2);
  ctx.save();
  ctx.fillStyle = fgBiome === "winter" || fgBiome === "ruins" || fgBiome === "shrine" ? "#161a2e" : fgBiome === "bamboo" ? "#182c2c" : fgBiome === "orchard" ? "#2d201c" : "#1c2d24";
  const fgSpan = 42;
  const fgStart = -(((Math.round(fgScroll) % fgSpan) + fgSpan) % fgSpan);
  for (let fx = fgStart; fx < VIRTUAL_W + fgSpan; fx += fgSpan) {
    const h = Math.max(4, 8 + (Math.abs(Math.round(fx + fgScroll)) % 7) + fgRise);
    ctx.beginPath();
    ctx.moveTo(fx, VIRTUAL_H);
    ctx.lineTo(fx + 6, VIRTUAL_H - h);
    ctx.lineTo(fx + 14, VIRTUAL_H - Math.round(h * 0.55));
    ctx.lineTo(fx + 22, VIRTUAL_H - h - 2);
    ctx.lineTo(fx + 32, VIRTUAL_H);
    ctx.closePath();
    ctx.fill();
    // Tiny accent wildflower/petal silhouettes along the bottom framing edge.
    if (fgBiome === "meadow" || fgBiome === "orchard") {
      ctx.fillStyle = fgBiome === "orchard" ? "#e59638" : "#f8bcc8";
      ctx.fillRect(fx + 12, VIRTUAL_H - Math.round(h * 0.55) - 2, 2, 2);
      ctx.fillStyle = fgBiome === "orchard" ? "#2d201c" : "#1c2d24";
    }
  }
  ctx.restore();
  }

  // Crisp subtle horizontal breeze streaks at full sprint / Petal Dash speed!
  if ((runtime.sprintCam || 0) > 0.62) {
    const streakAlpha = Math.min(0.45, ((runtime.sprintCam - 0.62) / 0.6) * 0.45);
    ctx.save();
    ctx.fillStyle = `rgba(255, 248, 232, ${streakAlpha.toFixed(2)})`;
    const speedDir = runtime.player.facing >= 0 ? -1 : 1;
    for (let si = 0; si < 5; si++) {
      const sy = 28 + si * 34 + Math.round(Math.sin(si * 2.4) * 10);
      const sx = (((runtime.time * 440 * speedDir + si * 113) % VIRTUAL_W) + VIRTUAL_W) % VIRTUAL_W;
      ctx.fillRect(Math.round(sx), sy, 18 + (si % 3) * 8, 1);
    }
    ctx.restore();
  }
  drawLighting(camX);

  // Queue R.'s rescue speech bubble BEFORE DOM #speechBubble renders so it is always visible!
  if (runtime.deathSeq) {
    const dsBub = runtime.deathSeq;
    const bubExitAt = dsBub.isFall ? 5.25 : 4.45;
    if (dsBub.t >= (dsBub.isFall ? 0.95 : 0.85) && dsBub.t < bubExitAt - 0.1) {
      activeBubbles.push({
        name: PERSONAL_CONFIG.yourName || "R.",
        text: dsBub.line,
        screenX: Math.round(dsBub.compX - camX),
        headY: Math.round(dsBub.compY ?? dsBub.safeY) - 54,
        dist: 0,
        priority: -3,
      });
    }
  }

  // Razor-sharp Retina HTML DOM speech bubble tracked directly over Companion or closest Villager!
  const bubbleEl = document.getElementById("speechBubble");
  if (bubbleEl) {
    if (activeBubbles.length > 0 && (!runtime.cutscene || runtime.cutscene.arrived) && !runtime.specialCutscene && !runtime.modalOpen) {
      activeBubbles.sort((a, b) => (a.priority - b.priority) || (a.dist - b.dist));
      const pick = activeBubbles[0];
      const nameEl = document.getElementById("speechName");
      const textEl = document.getElementById("speechText");
      const keyEl = document.getElementById("speechKey");
      if (nameEl.textContent !== pick.name) nameEl.textContent = pick.name;
      if (textEl.textContent !== pick.text) textEl.textContent = pick.text;
      if (keyEl) keyEl.hidden = !runtime.opening;
      bubbleEl.hidden = false;
      const stageW = bubbleEl.parentElement?.clientWidth || 480;
      const measuredW = Math.min(stageW - 24, bubbleEl.getBoundingClientRect().width || bubbleEl.offsetWidth || 200);
      const halfW = Math.min(stageW * 0.45, measuredW * 0.5);
      const rawX = (pick.screenX / VIRTUAL_W) * stageW;
      let clampedX = Math.max(halfW + 10, Math.min(stageW - halfW - 10, rawX));
      // Keep speech bubble clear of the physical center bezel on dual side-by-side monitors!
      if (document.body?.dataset?.dualMonitor === "1" && clampedX > stageW * 0.48 - halfW && clampedX < stageW * 0.52 + halfW) {
        clampedX = rawX < stageW * 0.5 ? Math.max(halfW + 10, stageW * 0.48 - halfW - 8) : Math.min(stageW - halfW - 10, stageW * 0.52 + halfW + 8);
      }
      const stageH = bubbleEl.parentElement?.clientHeight || 270;
      const bubbleH = bubbleEl.getBoundingClientRect().height || 66;
      const rawY = (pick.headY / VIRTUAL_H) * stageH;
      let clampedY = Math.max(bubbleH + 14, Math.min(stageH - 28, rawY));
      // Spatial anti-occlusion: guarantee a non-Poppy speech bubble NEVER covers Poppy's sprite!
      const isPoppySpeaker = pick.name === (PERSONAL_CONFIG.herNickname || "Poppy");
      let bubbleOverlapsPoppy = false;
      const poppyDomX = ((runtime.player.x - camX) / VIRTUAL_W) * stageW;
      const poppyTopDom = ((runtime.player.y - 45) / VIRTUAL_H) * stageH;
      const poppyBotDom = (runtime.player.y / VIRTUAL_H) * stageH;
      const poppyHalfW = (18 / VIRTUAL_W) * stageW;
      if (!isPoppySpeaker && !runtime.indoor && !runtime.activeChapter) {
        const overlapsX = (clampedX + halfW + 4) > (poppyDomX - poppyHalfW) && (clampedX - halfW - 4) < (poppyDomX + poppyHalfW);
        const overlapsY = (clampedY + 4) > poppyTopDom && (clampedY - bubbleH - 4) < poppyBotDom;
        if (overlapsX && overlapsY) {
          if (poppyTopDom - 10 >= bubbleH + 10) {
            clampedY = poppyTopDom - 10;
          } else {
            const rightCand = poppyDomX + poppyHalfW + halfW + 12;
            const leftCand = poppyDomX - poppyHalfW - halfW - 12;
            if (rightCand <= stageW - 8) clampedX = rightCand;
            else if (leftCand >= halfW + 8) clampedX = leftCand;
          }
        }
        const finalOx = (clampedX + halfW) > (poppyDomX - poppyHalfW) && (clampedX - halfW) < (poppyDomX + poppyHalfW);
        const finalOy = clampedY > poppyTopDom && (clampedY - bubbleH) < poppyBotDom;
        bubbleOverlapsPoppy = finalOx && finalOy;
      }
      bubbleEl.style.left = `${clampedX.toFixed(1)}px`;
      bubbleEl.style.top = `${clampedY.toFixed(1)}px`;
      window.__hgAudit = {
        heroDrawsThisFrame: runtime.heroDrawsThisFrame || 0,
        bubbleOverlapsPoppy,
        activeSpeechName: pick.name,
        activeSpeechText: pick.text,
        playerX: Math.round(runtime.player.x),
        playerY: Math.round(runtime.player.y),
        duetMidWorldX: runtime.cutscene?.arrived ? Math.round((runtime.player.x + runtime.cutscene.companionX) * 0.5) : null,
      };
    } else {
      const keyEl = document.getElementById("speechKey");
      if (keyEl) keyEl.hidden = true;
      bubbleEl.hidden = true;
      window.__hgAudit = {
        heroDrawsThisFrame: runtime.heroDrawsThisFrame || 0,
        bubbleOverlapsPoppy: false,
        activeSpeechName: "",
        activeSpeechText: "",
        playerX: Math.round(runtime.player.x),
        playerY: Math.round(runtime.player.y),
        duetMidWorldX: runtime.cutscene?.arrived ? Math.round((runtime.player.x + runtime.cutscene.companionX) * 0.5) : null,
      };
    }
  }

  if (runtime.respawnFade > 0.02) {
    ctx.fillStyle = `rgba(252, 228, 188, ${(runtime.respawnFade * 0.55).toFixed(2)})`;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  }
  if ((runtime.doorFade || 0) > 0.01) {
    const df = Math.max(0, Math.min(1, runtime.doorFade));
    const easedDoor = df * df * (3 - 2 * df);
    ctx.fillStyle = `rgba(22, 14, 28, ${easedDoor.toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
  }
  // Heroic Zero-Death Rescue & 7-Beat Band-Aid Choreography using companion_action_sheet (14 frames)!
  if (runtime.deathSeq) {
    const ds = runtime.deathSeq;
    const px = Math.round(runtime.player.x - camX);
    const py = Math.round(runtime.player.y);
    const cx = Math.round(ds.compX - camX);
    const cy = Math.round(ds.compY ?? ds.safeY);
    const actSheet = imgs.companionAction || imgs.companion;
    const useAct = Boolean(imgs.companionAction);
    const exitAt = ds.isFall ? 5.25 : 4.45;
    const isSprinting = ds.t < (ds.isFall ? 0.55 : 0.80) || (ds.t > exitAt && !ds.stayAfterHeal);
    const drawFacing = ds.compFacing ?? (ds.safeX >= ds.compX ? 1 : -1);

    // Draw golden braided rescue rope arcing down into the abyss & hauling Poppy hand-over-hand!
    if (ds.isFall && ds.t >= 0.55 && ds.t < 2.40) {
      const handX = Math.round(cx - ds.compSide * 8);
      const handY = Math.round(cy - 18);
      const castU = Math.min(1, (ds.t - 0.55) / 0.50);
      const tipX = Math.round(handX + (px - handX) * castU);
      const tipY = Math.round(handY + ((py - 18) - handY) * castU + Math.sin(castU * Math.PI) * (ds.t < 1.05 ? -18 : 2));
      ctx.strokeStyle = "#1b1224";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.quadraticCurveTo(Math.round((handX + tipX) * 0.5), Math.round((handY + tipY) * 0.5 + (ds.t < 1.05 ? 10 : 4)), tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = "#fad672";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.quadraticCurveTo(Math.round((handX + tipX) * 0.5), Math.round((handY + tipY) * 0.5 + (ds.t < 1.05 ? 10 : 4)), tipX, tipY);
      ctx.stroke();
      // Glowing brass loop knotted securely around Poppy as she rides upward!
      ctx.fillStyle = "#1b1224";
      ctx.fillRect(tipX - 4, tipY - 4, 8, 8);
      ctx.fillStyle = "#fad672";
      ctx.fillRect(tipX - 3, tipY - 3, 6, 6);
      ctx.fillStyle = "#fff4e2";
      ctx.fillRect(tipX - 1, tipY - 1, 2, 2);
    }

    // Soft warm vignette spotlight isolating just Poppy & R. during this private tender rescue!
    const midX = Math.round((px + cx) * 0.5);
    const midY = Math.round(Math.min(cy, py) - 20);
    const spotAlpha = Math.min(0.42, (ds.letterbox || 0) * 0.44);
    const vig = ctx.createRadialGradient(midX, midY, 24, midX, midY, 175);
    vig.addColorStop(0, "rgba(27, 18, 36, 0)");
    vig.addColorStop(1, `rgba(27, 18, 36, ${spotAlpha.toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    const auraAlpha = Math.min(0.50, (ds.letterbox || 0) * 0.52);
    const aura = ctx.createRadialGradient(midX, midY, 6, midX, midY, 72);
    aura.addColorStop(0, `rgba(250, 214, 114, ${auraAlpha.toFixed(2)})`);
    aura.addColorStop(0.55, `rgba(248, 188, 200, ${(auraAlpha * 0.62).toFixed(2)})`);
    aura.addColorStop(1, "rgba(250, 214, 114, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(midX - 80, midY - 76, 160, 148);

    // Sprint afterimages & horizontal speed streaks on entry and exit (NEVER when R. is injured!).
    if (isSprinting && !ds.injuredHero) {
      const faceDash = drawFacing;
      for (let ti = 0; ti < ds.trail.length; ti++) {
        const tp = ds.trail[ti];
        const ghostFrame = useAct ? (tp.frame ?? 0) : 1;
        ctx.save();
        ctx.globalAlpha = ((ti + 1) / ds.trail.length) * 0.36;
        ctx.translate(Math.round(tp.x - camX), Math.round(tp.y));
        ctx.scale(faceDash, 1);
        ctx.drawImage(actSheet, ghostFrame * 48, 0, 48, 48, -24, -42, 48, 48);
        ctx.restore();
      }
      ctx.fillStyle = "rgba(255, 244, 226, 0.55)";
      for (let si = 0; si < 3; si++) {
        ctx.fillRect(cx - faceDash * (18 + si * 7), cy - 30 + si * 9, 10, 1);
      }
    }

    // Dynamic frame selection for BOTH Abyss Rope Rescue and Terrain-Hopping Band-Aid Rescue!
    let hfi = 0;
    let strainLean = 0;
    if (useAct) {
      if (ds.injuredHero && isSprinting) {
        // Injured R. hobbles carefully instead of sprinting or flipping!
        hfi = Math.floor(ds.t * 5.2) % 2 === 0 ? 13 : 11;
      } else if (ds.isFall) {
        if (isSprinting) hfi = Math.abs(cy - ds.safeY) > 4 ? 9 : Math.floor(ds.t * 14) % 2;
        else if (ds.t < 0.80) hfi = 2; // skid at cliff rim!
        else if (ds.t < 1.08) hfi = 7; // coil back & whip rope down!
        else if (ds.t < 2.35) { hfi = 6; strainLean = -0.18 + Math.sin(ds.t * 14) * 0.05; } // brace & haul!
        else if (ds.t < 2.90) hfi = 3; // kneel catching breath!
        else if (ds.t < 3.40) hfi = 4; // satchel reach!
        else if (ds.t < 4.05) hfi = 5; // gentle band-aid!
        else hfi = 10; // warm smile!
      } else {
        if (isSprinting) hfi = Math.abs(cy - ds.safeY) > 4 ? 9 : Math.floor(ds.t * 14) % 2;
        else if (ds.t < 1.10) hfi = 2;
        else if (ds.t < 1.55) hfi = 3;
        else if (ds.t < 2.20) hfi = 4;
        else if (ds.t < 3.15) hfi = 5;
        else hfi = 10;
      }
    } else {
      hfi = isSprinting ? (Math.floor(runtime.time * 12) % 2 === 0 ? 1 : 2) : 0;
    }

    const breathY = (ds.t >= 1.10 && ds.t < exitAt) ? (Math.sin(ds.t * 3.2) > 0.45 ? -1 : 0) : 0;

    ctx.globalAlpha = 0.28;
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(cx - 10, cy - 2, 20, 3);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(cx, cy + breathY);
    ctx.scale(drawFacing, 1);
    ctx.drawImage(actSheet, hfi * 48, 0, 48, 48, -24, -42, 48, 48);
    if (ds.injuredHero) {
      ctx.fillStyle = "#f2c6a0"; ctx.fillRect(5, -16, 4, 2);
      ctx.fillStyle = "#d83e3b"; ctx.fillRect(6, -15, 1, 1);
    }
    ctx.restore();

    const healStart = ds.isFall ? 3.15 : 2.15;
    const healEnd = ds.isFall ? 4.10 : 3.15;
    const skidStart = ds.isFall ? 0.55 : 0.80;
    if (ds.t >= skidStart && ds.t < skidStart + 0.35) {
      const su = (ds.t - skidStart) / 0.35;
      ctx.globalAlpha = Math.max(0, 1 - su);
      ctx.fillStyle = PAL.creamPaper;
      ctx.fillRect(Math.round(cx + ds.compSide * (8 + su * 10)), cy - 5, 5, 4);
      ctx.fillRect(Math.round(cx - ds.compSide * (10 + su * 12)), cy - 4, 4, 3);
      ctx.globalAlpha = 1;
    }

    if (ds.t >= healStart - 0.3 && ds.t < exitAt - 0.4) {
      const pulse = (ds.t - (healStart - 0.3)) % 0.85;
      const pu = pulse / 0.85;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - pu) * 0.55);
      ctx.strokeStyle = PAL.sakuraLit;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(midX, midY, 10 + pu * 26, 6 + pu * 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (ds.t >= healStart && ds.t < healEnd) {
      const u = (ds.t - healStart) / (healEnd - healStart);
      for (let bi = 0; bi < 10; bi++) {
        const ang = u * Math.PI * 3.6 + bi * 0.62;
        const rx = Math.round(midX + Math.cos(ang) * (18 - u * 6));
        const ry = Math.round(py - 20 + Math.sin(ang) * 9);
        ctx.fillStyle = bi % 2 === 0 ? "#fff9ee" : "#f8bcc8";
        ctx.fillRect(rx, ry, 2, 2);
      }
      if (u < 0.72) {
        const bu = u / 0.72;
        const handX = cx - ds.compSide * 10;
        const handY = cy - 18;
        const bx = Math.round(handX + ((px + 3) - handX) * bu);
        const by = Math.round(handY + ((py - 25) - handY) * bu - Math.sin(bu * Math.PI) * 12);
        ctx.fillStyle = "#1b1224";
        ctx.fillRect(bx - 4, by - 2, 8, 5);
        ctx.fillStyle = "#f2c6a0";
        ctx.fillRect(bx - 3, by - 1, 6, 3);
        ctx.fillStyle = "#d83e3b";
        ctx.fillRect(bx - 1, by, 2, 1);
      }
    }

    if (ds.t >= healStart + 0.4 && ds.t < exitAt) {
      const hu = (ds.t - (healStart + 0.4)) / (exitAt - (healStart + 0.4));
      for (let hi = 0; hi < 6; hi++) {
        const hx = Math.round(midX + Math.sin(hu * Math.PI * 2 + hi * 1.1) * (14 + (hi % 2) * 5));
        const hy = Math.round(py - 22 - hu * 32 - hi * 4);
        ctx.fillStyle = hi % 2 === 0 ? "#e85c6e" : "#fad672";
        ctx.fillRect(hx - 2, hy, 2, 2);
        ctx.fillRect(hx + 1, hy, 2, 2);
        ctx.fillRect(hx - 1, hy + 1, 3, 2);
        ctx.fillRect(hx, hy + 3, 1, 1);
      }
    }

    if (ds.letterbox > 0.02) {
      const barH = Math.round(ds.letterbox * 18);
      ctx.fillStyle = PAL.inkDeep;
      ctx.fillRect(0, 0, VIRTUAL_W, barH);
      ctx.fillRect(0, VIRTUAL_H - barH, VIRTUAL_W, barH);
    }
  }
  // Translucent teal surface ripple lap over Poppy's ankles when wading inside Course 1 canal!
  if (!runtime.deathSeq && runtime.player.x >= 10440 && runtime.player.x <= 11060 && runtime.player.y > COURSE_CANAL_WATER_Y + 2) {
    const pwx = Math.round(runtime.player.x - camX);
    ctx.fillStyle = "rgba(29, 79, 99, 0.52)";
    ctx.fillRect(pwx - 11, COURSE_CANAL_WATER_Y + 1, 22, 9);
    ctx.fillStyle = "rgba(186, 232, 240, 0.85)";
    ctx.fillRect(pwx - 10 + Math.round(Math.sin(runtime.time * 5) * 1), COURSE_CANAL_WATER_Y + 1, 20, 1);
  }
  if (!runtime.deathSeq && runtime.bandaidTimer > 0) {
    const px = Math.round(runtime.player.x - camX + (runtime.player.facing >= 0 ? 3 : -7));
    const py = Math.round(runtime.player.y - (runtime.player.crouch ? 20 : 25));
    ctx.fillStyle = "#f2c6a0";
    ctx.fillRect(px, py, 5, 3);
    ctx.fillStyle = "#d83e3b";
    ctx.fillRect(px + 2, py + 1, 1, 1);
  }
  // Cutscene cinematic letterbox bars!
  if (runtime.cutscene && runtime.cutscene.letterbox > 0) {
    const barH = Math.round(runtime.cutscene.letterbox * 26);
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(0, 0, VIRTUAL_W, barH);
    ctx.fillRect(0, VIRTUAL_H - barH, VIRTUAL_W, barH);
  }

  // Separate Secret & Grand 100% Dawn Cutscene Overlay + crisp HTML #sceneCaption!
  const capEl = document.getElementById("sceneCaption");
  if (runtime.specialCutscene) {
    document.getElementById("speechBubble") && (document.getElementById("speechBubble").hidden = true);
    drawSpecialCutscene(ctx, runtime.specialCutscene, runtime, imgs, VIRTUAL_W, VIRTUAL_H, drawPixelText);
    if (capEl) {
      const beat = activeBeatForCutscene(runtime.specialCutscene);
      if (beat) {
        document.getElementById("sceneCaptionTitle").textContent = beat.title;
        document.getElementById("sceneCaptionText").textContent = beat.text;
        capEl.hidden = false;
      } else {
        capEl.hidden = true;
      }
    }
    ctx.restore();
    return;
  } else if (capEl) {
    capEl.hidden = true;
  }

  // Thin subtle cinematic letterbox bars during Opening, Poppy Craft, Firefly Chase Intro & Note 01 gust!
  const opLb = runtime.opening ? runtime.opening.letterbox : 0;
  const cineBarRatio = Math.max(
    opLb * opLb * (3 - 2 * opLb),
    runtime.craftScene ? (runtime.craftScene.letterbox || 0) * 0.85 : 0,
    runtime.chaseIntro ? (runtime.chaseIntro.letterbox || 0) * 0.8 : 0,
    runtime.noteEscape?.active ? (runtime.noteEscape.letterbox || 0) * 0.6 : 0,
    runtime.chapterTransition ? 0.78 : 0
  );
  if (cineBarRatio > 0.02) {
    const barH = Math.round(cineBarRatio * 18);
    ctx.fillStyle = PAL.inkDeep;
    ctx.fillRect(0, 0, VIRTUAL_W, barH);
    ctx.fillRect(0, VIRTUAL_H - barH, VIRTUAL_W, barH);
  }
  if (runtime.chapterTransition) {
    const ct = runtime.chapterTransition;
    const wipeAlpha =
      ct.phase === "enter"
        ? Math.max(0, Math.min(1, (ct.t - (ct.duration - 0.42)) / 0.42))
        : Math.max(0, Math.min(1, 1 - ct.t / 0.48));
    if (wipeAlpha > 0.01) {
      ctx.fillStyle = `rgba(27, 18, 36, ${wipeAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    }
  }
  // Flush ONLY the single highest-priority closest [E] prompt on top of world actors!
  flushWorldPrompt();
  drawSignatureOverlay(ctx, runtime, VIRTUAL_W, VIRTUAL_H, drawPixelText);
  // Hide virtual touch controls during blocking cutscenes/modals so they never overlap buttons.
  const tcEl = document.getElementById("touchControls");
  if (tcEl) {
    const hideTouch = Boolean(
      runtime.titleOpen || runtime.opening || runtime.cutscene || runtime.specialCutscene
      || runtime.craftScene || runtime.chaseIntro || runtime.letter12Scene || runtime.modalOpen
      || runtime.drawerOpen || runtime.deathSeq || runtime.spyglassView || runtime.coopMoments?.lantern?.active
      || (runtime.boss?.active && runtime.boss.phase === 1)
    );
    tcEl.classList.toggle("is-hidden", hideTouch);
  }
  // Explicit eye-level [SPACE] movement cues (NEVER steals runtime.activePrompt from [E] props!).
  if (
    !runtime.activePrompt &&
    !runtime.opening &&
    !runtime.cutscene &&
    !runtime.specialCutscene &&
    !runtime.craftScene &&
    !runtime.chaseIntro &&
    !runtime.letter12Scene &&
    !runtime.rainMoment &&
    !runtime.drawerOpen &&
    !runtime.noteEscape &&
    !runtime.indoor &&
    !runtime.spyglassView &&
    !runtime.modalOpen &&
    !runtime.deathSeq &&
    !runtime.titleOpen &&
    !isAnyCoopMomentExclusive(runtime.coopMoments) &&
    !runtime.skipGame &&
    runtime.dogBoss?.dogState !== "ambush"
  ) {
    const p = runtime.player;
    const facing = p.facing >= 0 ? 1 : -1;
    const jumpKeyLbl = (window.matchMedia?.("(pointer: coarse)")?.matches) ? "UP" : "W";
    let spaceLabel = null;
    if (p.inWater) {
      spaceLabel = `${jumpKeyLbl} SWIM`;
    } else if (!p.onGround && p.airJumps > 0 && p.vy > -18 && (groundYAt(p.x) === null || (runtime.doubleJumpUsedCount || 0) < 2)) {
      spaceLabel = `${jumpKeyLbl} X2`;
    } else if (p.onGround) {
      const aheadNear = groundYAt(p.x + facing * 22);
      const aheadFar = groundYAt(p.x + facing * 42);
      const gapOrLedge = aheadNear === null || (aheadFar !== null && aheadFar < p.y - 10);
      const platAbove = STATIC_PLATFORMS.some(
        (pl) => p.x >= pl.x - 10 && p.x <= pl.x + pl.w + 10 && p.y - pl.y > 16 && p.y - pl.y < 60
      );
      const nearPedestal = ECHO_PEDESTALS.some((ep) => Math.abs(p.x - (ep.x + 16)) < 46);
      if ((gapOrLedge || (platAbove && !nearPedestal)) || (!runtime.hasJumpedOnce && p.x < 360)) {
        spaceLabel = `${jumpKeyLbl} JUMP`;
      }
    }
    if (spaceLabel && activeBubbles.length === 0) {
      const sx = Math.round(p.x - camX);
      const sy = Math.round(p.y - (p.umbrellaOpen ? 58 : 42) + Math.sin(runtime.time * 5.0) * 1.4);
      if (sx > 22 && sx < VIRTUAL_W - 22 && sy > 44) {
        const sw = spaceLabel.length * 4 + 10;
        ctx.fillStyle = "rgba(28, 18, 38, 0.90)";
        ctx.fillRect(Math.round(sx - sw / 2), sy - 9, sw, 9);
        ctx.strokeStyle = "#fff1d0";
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(sx - sw / 2) + 0.5, sy - 8.5, sw - 1, 8);
        drawPixelText(ctx, Math.round(sx - (spaceLabel.length * 4) / 2), sy - 7, spaceLabel, "#fff4dc", PAL.inkDeep);
      }
    }
  }
  // Real POV brass spyglass lens overlay with compressed-middle optics & frosted rim!
  if (runtime.spyglassView) {
    document.getElementById("speechBubble") && (document.getElementById("speechBubble").hidden = true);
    drawSpyglassPOV(ctx, runtime.spyglassView, drawBackdrop, runtime.time, drawPixelText, WORLD_WIDTH, VIRTUAL_W, VIRTUAL_H);
  }
  // Live next-goal compass pill (hidden during cutscenes, spyglass POV & indoor shop!) + glitch styling on 2nd Restart!
  const goalEl = document.getElementById("goalTracker");
  if (goalEl) {
    const chaseHudVisible = Boolean(document.getElementById("chaseHud") && !document.getElementById("chaseHud").hidden);
    const miniCardVisible = Boolean(document.getElementById("miniCard") && !document.getElementById("miniCard").hidden);
    const showGoal = !runtime.titleOpen && !runtime.cutscene && !runtime.opening && !runtime.specialCutscene && !runtime.storyBridge && !runtime.indoor && !runtime.spyglassView && !chaseHudVisible && !miniCardVisible;
    goalEl.hidden = !showGoal;
    goalEl.classList.toggle("glitch", false);
    if (showGoal) {
      const gt = computeNextGoalText();
      if (goalEl.textContent !== gt) goalEl.textContent = gt;
    }
  }
  const stealthEl = document.getElementById("stealthHud");
  if (stealthEl) {
    const showStealth = !runtime.cutscene && !runtime.opening && !runtime.storyBridge && !runtime.indoor && runtime.player.x >= 6380 && runtime.player.x < 6760 && !runtime.cat?.awake;
    stealthEl.hidden = !showStealth;
    if (showStealth) {
      const fill = document.getElementById("stealthFill");
      if (fill) fill.style.width = `${Math.round(Math.min(100, (runtime.noiseLevel || 0) * 100))}%`;
    }
  }
  // Restore zoomed world transform before drawing screen-space HUD so corners never clip!
  ctx.restore();
  // Minimal SNES-era pixel HUD (hidden during cinematic cutscene bars, story bridges, and Rain Dance!).
  if (!runtime.cutscene && !runtime.opening && !runtime.storyBridge && !runtime.rainDance?.active) {
    const curBiome = biomeAt(runtime.player.x);
    const label = `${curBiome.act}: ${curBiome.name}`;
    const lw = label.length * 4 + 12;
    ctx.fillStyle = "rgba(27, 18, 36, 0.88)";
    ctx.fillRect(8, 7, lw, 15);
    ctx.strokeStyle = PAL.inkPlum; ctx.strokeRect(8.5, 7.5, lw - 1, 14);
    ctx.strokeStyle = PAL.cloudShadow; ctx.strokeRect(9.5, 8.5, lw - 3, 12);
    drawPixelText(ctx, 14, 12, label, PAL.skyCream, PAL.inkPlum);

    const inCombatHud = Boolean(runtime.dogBoss?.active && !runtime.dogBoss?.defeated);
    let chipX = 22;
    if (inCombatHud) {
      const maxH = maxHeartsFor(runtime.stats);
      for (let i = 0; i < maxH; i++) {
        ctx.drawImage(imgs.hearts, (i < runtime.player.hearts ? 0 : 2) * 12, 0, 12, 12, 8 + i * 14, 25, 12, 12);
      }
      chipX = 54;
    } else {
      // Minimal diegetic dash-ready pip outside combat (hearts only appear during combat!).
      ctx.fillStyle = "rgba(27, 18, 36, 0.8)";
      ctx.fillRect(8, 26, 10, 10);
      ctx.fillStyle = runtime.player.airDashReady ? PAL.sakuraLit : "#5a4f66";
      ctx.fillRect(10, 29, 6, 4);
      if (runtime.player.airDashReady) {
        ctx.fillStyle = PAL.goldGlow;
        ctx.fillRect(12, 30, 2, 2);
      }
    }
    // Diegetic micro-status droplets next to pip/hearts (ONLY visible when muddy or wet!).
    if (runtime.player.dirt > 0.18) {
      ctx.fillStyle = "rgba(27, 18, 36, 0.8)";
      ctx.fillRect(chipX, 26, 9, 10);
      ctx.fillStyle = "#6d4834";
      ctx.fillRect(chipX + 2, 29, 5, 5);
      ctx.fillStyle = "#a37054";
      ctx.fillRect(chipX + 3, 28, 3, 2);
      chipX += 11;
    }
    if (runtime.player.wetness > 0.25) {
      ctx.fillStyle = "rgba(27, 18, 36, 0.8)";
      ctx.fillRect(chipX, 26, 9, 10);
      ctx.fillStyle = PAL.waterBright;
      ctx.fillRect(chipX + 2, 29, 5, 5);
      ctx.fillStyle = PAL.waterFoam;
      ctx.fillRect(chipX + 3, 28, 2, 2);
    }
    // Contextual Poppy / Crystal task chip (superseded cleanly by top-left #goalTracker when active!).
    const goalShown = !runtime.cutscene && !runtime.opening && !runtime.specialCutscene && !runtime.storyBridge && !runtime.indoor;
    const popCount = Number(runtime.stats.items.poppies || 0);
    if (!goalShown && runtime.player.x < 1850 && popCount < 3) {
      drawPixelText(ctx, 10, 42, `POPPIES ${popCount}/3`, PAL.goldGlow, PAL.inkDeep);
    }
    const cryCount = Number(runtime.stats.items.dusk_crystals || 0);
    if (!goalShown && runtime.player.x > 11200 && runtime.player.x < 13700 && cryCount < 2) {
      drawPixelText(ctx, 10, 42, `CRYSTALS ${cryCount}/2`, PAL.waterFoam, PAL.inkDeep);
    }

    // Hide duplicate canvas wax seal badge since floating top-right pill bar already shows live 0/12 count!
    const topBarActive = Boolean(document.querySelector(".topbar"));
    if (!topBarActive) {
      const countText = `${runtime.stats.foundIds.size}/${LETTERS.length}`;
      const cw = countText.length * 4 + 24;
      const cx = VIRTUAL_W - 8 - cw;
      ctx.fillStyle = "rgba(27, 18, 36, 0.88)";
      ctx.fillRect(cx, 7, cw, 15);
      ctx.strokeStyle = PAL.inkPlum; ctx.strokeRect(cx + 0.5, 7.5, cw - 1, 14);
      ctx.strokeStyle = PAL.cloudShadow; ctx.strokeRect(cx + 1.5, 8.5, cw - 3, 12);
      const sealX = cx + 6;
      ctx.fillStyle = PAL.goldGlow;
      ctx.fillRect(sealX + 1, 10, 5, 1); ctx.fillRect(sealX + 1, 18, 5, 1);
      ctx.fillRect(sealX - 1, 12, 1, 5); ctx.fillRect(sealX + 7, 12, 1, 5);
      ctx.fillRect(sealX, 11, 7, 7);
      ctx.fillStyle = PAL.poppyRed;
      ctx.fillRect(sealX + 1, 11, 5, 7); ctx.fillRect(sealX, 12, 7, 5);
      ctx.fillStyle = PAL.goldGlow; ctx.fillRect(sealX + 2, 12, 2, 1);
      drawPixelText(ctx, sealX + 12, 12, countText, PAL.creamPaper, PAL.inkPlum);
    }
  }
}

// Step 10: Fixed-timestep 120Hz physics + smooth native vsync (60Hz+) presentation.
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const frameDt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  runtime.accumulator += frameDt;
  while (runtime.accumulator >= FIXED_DT) {
    physicsStep(FIXED_DT);
    runtime.accumulator -= FIXED_DT;
  }
  totalRafTickCount += 1;
  renderAccum += frameDt;
  // Render directly on native display vsync so scrolling never suffers 24fps 33ms/50ms judder!
  render();
  renderedFrameCount += 1;
  forceRenderNext = false;
  if (renderAccum >= RENDER_DT) {
    renderAccum = renderAccum % RENDER_DT;
  }
  if (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") {
    window.__hgRuntime = runtime;
    window.__hgStartFinale = startEndingCutscene;
    window.__hgRenderStats = { targetFps: TARGET_RENDER_FPS, renderedFrames: renderedFrameCount, totalRafTicks: totalRafTickCount };
  }
  requestAnimationFrame(loop);
}

Promise.all(Object.entries(ASSET_MANIFEST).map(([k, u]) => loadImage(u).then((img) => { imgs[k] = img; })))
  .then(() => {
    loadProgress();
    refreshStyledPoppy();
    const params = new URLSearchParams(window.location.search);
    if (params.has("x")) {
      const rawX = Math.max(24, Math.min(WORLD_WIDTH - 48, Number(params.get("x")) || 152));
      let startX = rawX;
      if (groundYAt(startX) === null || waterZoneAt(startX)) {
        for (let offset = 16; offset <= 640; offset += 16) {
          const west = Math.max(24, rawX - offset);
          if (groundYAt(west) !== null && !waterZoneAt(west)) {
            startX = west;
            break;
          }
          const east = Math.min(WORLD_WIDTH - 48, rawX + offset);
          if (groundYAt(east) !== null && !waterZoneAt(east)) {
            startX = east;
            break;
          }
        }
      }
      runtime.player.x = startX;
      runtime.player.y = groundYAt(startX) ?? 192;
      if (params.get("dogDefeated") === "1" || startX > DOG_ARENA.x1 + 80) {
        runtime.dogBoss.defeated = true;
        runtime.dogBoss.injuryState = "resting";
      }
      if (params.get("barkusFriend") === "1") {
        runtime.stats.memory.barkusBefriended = true;
      }
      runtime.camX = Math.max(0, Math.min(WORLD_WIDTH - VIRTUAL_W, rawX - VIRTUAL_W * 0.4));
      runtime.lastBiomeId = biomeAt(startX).id;
      const startSn = seasonAt(startX);
      runtime.lastSeasonId = startSn.id;
      runtime.seasonWeights = computeSeasonWeights(startX);
      runtime.seasonTint = [...startSn.tint];
      for (const c of runtime.cameos) {
        if (c.triggerX < startX - 180) c.done = true;
      }
    }
    const startBiome = biomeAt(runtime.player.x);
    syncHeaderCounters();
    document.getElementById("loading").style.display = "none";
    setPoppyMood("wave", 0, 1.8);
    const secretParam = params.get("secret");
    if (secretParam && ["firefly-parade", "rainy-bench", "starlight-echo", "grand-100"].includes(secretParam)) {
      showWhisper(startBiome.whisper, 4.6);
      triggerSpecialCutscene(secretParam, false);
    } else if (!params.has("x")) {
      // Float dreamy live-canvas Title Overlay on normal entry; clicking Begin Walk unlocks audio immediately!
      runtime.titleOpen = true;
      const ov = document.getElementById("titleOverlay");
      if (ov) {
        ov.classList.remove("gone");
        ov.hidden = false;
      }
      document.getElementById("whisperBar")?.classList.remove("on");
      const goalEl = document.getElementById("goalTracker");
      if (goalEl) goalEl.hidden = true;
    } else {
      showWhisper(startBiome.whisper, 4.6);
      triggerGuidingWind();
    }
  // Also update adaptive viewport cleanly right before first frame.
  syncViewportSize();
  // Ensure sky/rain/swallow loops stay seeded evenly across wide ultrawide screens.
  if (VIRTUAL_W > 480) {
    for (let i = 0; i < 18; i++) {
      runtime.petals.push({
        x: Math.random() * VIRTUAL_W, y: Math.random() * VIRTUAL_H,
        vx: 10 + Math.random() * 14, vy: 12 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? PAL.sakuraLit : i % 3 === 1 ? PAL.sakuraMid : PAL.creamPaper,
        transient: false,
      });
    }
  }
    if (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") {
      window.__hgRuntime = runtime;
      window.__hgStartFinale = startEndingCutscene;
    }
    requestAnimationFrame(loop);
  })
  .catch((err) => {
    document.getElementById("loading").textContent = "LOAD ERROR: " + err.message;
  });
