// Hand-crafted 16800px (35-screen) 8-biome living valley:
//   Act I:   0..1800      Sunlit Poppy Meadow
//   Act II:  1800..3600   Windmill Aqueduct & Waterfall
//   Act III: 3600..5400   Amber Orchard & Cider Mill (NEW!)
//   Act IV:  5400..7200   Bamboo Lantern Grove
//   Act V:   7200..9000   Wisteria Lotus Pond (interactive rain!)
//   Act VI:  9000..11200  Firefly Glasshouse Terrace (NEW!)
//   Act VII: 11200..13700 Twilight Ruin Terrace
//   Act VIII:13700..16800 Moonlit Wishing Shrine & Endless Forever Pier!

import { WORLD_WIDTH } from "./story_pack.js";

export const GROUND_BASE = 208;

export const TERRAIN_SPANS = [
  // ACT I: Sunlit Poppy Meadow (0..1800)
  { x0: 0, x1: 416, y: 208, biome: "meadow" },
  // Brook 1: 416..624 (shallow wading brook w/ stepping stones)
  { x0: 624, x1: 1120, y: 208, biome: "meadow" },
  { x0: 1120, x1: 1800, y: 192, biome: "meadow" },

  // ACT II: Windmill Aqueduct & Cliffside (1800..3600)
  { x0: 1800, x1: 2120, y: 192, biome: "cliffside" },
  { x0: 2120, x1: 2432, y: 208, biome: "cliffside" },
  // Canyon drop 2432..2720 crossed via crumbling bridges & raft
  { x0: 2720, x1: 3024, y: 192, biome: "cliffside" }, // Gust-Tunnel ridge!
  // Roaring Waterfall gorge 3024..3360
  { x0: 3360, x1: 3420, y: 192, biome: "cliffside" },
  // Deep Valley Suspension Bridge Chasm 3420..3648 (crossed via 244px BREAKING BRIDGE RUN!)

  // ACT III: Amber Orchard & Cider Mill (3600..5400)
  { x0: 3648, x1: 4384, y: 192, biome: "orchard" }, // Rolling golden orchard w/ shakeable apple trees & Wishing Well!
  // Cozy Orchard Duck Pond: 4384..4688
  { x0: 4688, x1: 5400, y: 208, biome: "orchard" }, // Cider Tea Stall & cozy fence lane!

  // ACT IV: Bamboo Lantern Grove (5400..7200)
  { x0: 5400, x1: 6128, y: 208, biome: "bamboo" },
  // Deep Jade Swimming Pool 6128..6528 (Firefly Chase!)
  { x0: 6528, x1: 7200, y: 192, biome: "bamboo" }, // Giant Calico Cat + Bamboo Tea Stall!

  // ACT V: Wisteria Lotus Pond (7200..9000)
  { x0: 7200, x1: 7520, y: 208, biome: "lotus" },
  // Broad reflective lotus pond 7520..8784 w/ mid rain sanctuary isle
  { x0: 7968, x1: 8320, y: 192, biome: "lotus" },
  { x0: 8784, x1: 9000, y: 208, biome: "lotus" },

  // ACT VI: Firefly Glasshouse Terrace (9000..11200)
  // Glasshouse conservatory balcony & Lantern Canal HIGH-SKILL COURSE (10440..11060 floorless chasm!)
  { x0: 9000, x1: 9888, y: 208, biome: "glasshouse" }, // Conservatory arch, firefly jars & gramophone!
  // Glasshouse reflection canal: 9888..10160
  { x0: 10160, x1: 10440, y: 192, biome: "glasshouse" }, // Launch terrace: spyglass, echo chime & checkpoint!
  // Floorless Course 1 Chasm: 10440..11060 (auto-resetting crumbling piers, dash rings, bounce lanterns, updraft!)
  { x0: 11060, x1: 11200, y: 192, biome: "glasshouse" }, // Landing terrace: ep-2 & BR-07 intact!

  // ACT VII: Twilight Ruin Terrace (11200..13700)
  { x0: 11200, x1: 11856, y: 208, biome: "ruins" },
  // Ruin moat chasm 11856..12128
  { x0: 12128, x1: 12688, y: 192, biome: "ruins" },
  { x0: 12688, x1: 12980, y: 208, biome: "ruins" }, // Launch terrace: tower exit, BR-08 & c-ruins!
  // Floorless Course 2 Chasm: 12980..13600 (crosswind pillars, wall-kick spire, updraft, moving lantern chain!)
  { x0: 13196, x1: 13236, y: 146, biome: "ruins" }, // Central solid ruin spire for wall-slide/wall-kick!
  { x0: 13600, x1: 13700, y: 208, biome: "ruins" }, // Landing terrace onto Act VIII Shrine!

  // ACT VIII: Moonlit Wishing Shrine & Endless Forever Pier (13700..16800)
  { x0: 13700, x1: 14244, y: 208, biome: "shrine" },
  // Starlight mirror lake 14244..14692
  { x0: 14692, x1: WORLD_WIDTH, y: 192, biome: "shrine" },
];

export const WATER_ZONES = [
  { x0: 416, x1: 624, surfaceY: 214, mode: "shallow", style: "blue", stones: [452, 504, 556], boatX: 492, koi: false },
  { x0: 3024, x1: 3360, surfaceY: 222, mode: "deep", style: "blue", stones: [], boatX: null, koi: true, waterfallX: 3084 },
  { x0: 4384, x1: 4688, surfaceY: 214, mode: "deep", style: "blue", stones: [4432, 4632], boatX: 4530, koi: true },
  { x0: 6128, x1: 6528, surfaceY: 214, mode: "deep", style: "jade", stones: [6168, 6460], boatX: 6320, koi: true },
  { x0: 7520, x1: 7968, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 7770, koi: true },
  { x0: 8320, x1: 8784, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 8516, koi: true },
  { x0: 9888, x1: 10160, surfaceY: 214, mode: "deep", style: "lotus", stones: [9928, 10104], boatX: 10018, koi: true },
  { x0: 14244, x1: 14692, surfaceY: 214, mode: "deep", style: "moon", stones: [14280, 14628], boatX: 14460, koi: true },
  { x0: 16340, x1: 16796, surfaceY: 214, mode: "shallow", style: "moon", stones: [], boatX: null, koi: false, underPier: true },
];

export const STATIC_PLATFORMS = [
  // Meadow
  { x: 1020, y: 168, w: 64, style: "moss" },
  { x: 1364, y: 168, w: 64, style: "moss" }, // Letter 02
  { x: 1580, y: 150, w: 48, style: "moss" },
  // Cliffside
  { x: 2070, y: 156, w: 48, style: "moss" },
  { x: 2146, y: 130, w: 48, style: "moss" },
  { x: 2214, y: 122, w: 64, style: "moss" }, // Letter 03
  { x: 2852, y: 150, w: 48, style: "moss" },
  // Orchard high apple canopy perches
  { x: 4096, y: 154, w: 64, style: "moss" },
  { x: 4160, y: 142, w: 48, style: "moss" },
  { x: 4996, y: 164, w: 64, style: "moss" },
  // Bamboo
  { x: 5648, y: 166, w: 48, style: "moss" },
  { x: 5764, y: 138, w: 48, style: "moss" },
  { x: 5944, y: 116, w: 64, style: "moss" }, // Letter 05
  { x: 6876, y: 170, w: 64, style: "moss" }, // Letter 06
  // Lotus Pond
  { x: 7690, y: 160, w: 64, style: "moss" },
  { x: 8282, y: 158, w: 64, style: "moss" }, // Letter 07
  { x: 8556, y: 140, w: 64, style: "moss" }, // Letter 08
  // Glasshouse conservatory balcony
  { x: 9440, y: 162, w: 64, style: "moss" },
  { x: 9660, y: 138, w: 64, style: "moss" },
  { x: 10296, y: 150, w: 64, style: "moss" },
  // Twilight Ruins
  { x: 11652, y: 152, w: 64, style: "moss" }, // Letter 09
  { x: 11948, y: 168, w: 48, style: "moss" },
  { x: 12196, y: 150, w: 48, style: "moss" }, // Crystal 1
  { x: 12320, y: 126, w: 48, style: "moss" },
  { x: 12396, y: 122, w: 64, style: "moss" }, // Letter 10
  { x: 12526, y: 148, w: 48, style: "moss" }, // Crystal 2
  // Starlight lake floating stone
  { x: 14402, y: 154, w: 64, style: "moss" }, // Letter 11
];

export const MOVING_PLATFORMS = [
  { id: "m1", x0: 2492, x1: 2630, y0: 192, y1: 192, w: 48, speed: 0.62, phase: 0.0, style: "raft" },
  { id: "m2", x0: 3196, x1: 3268, y0: 168, y1: 152, w: 48, speed: 0.56, phase: 1.1, style: "raft" },
  { id: "m3", x0: 4476, x1: 4592, y0: 204, y1: 204, w: 48, speed: 0.52, phase: 0.8, style: "raft" },
  { id: "m4", x0: 6232, x1: 6392, y0: 204, y1: 204, w: 48, speed: 0.54, phase: 0.4, style: "raft" },
  { id: "m5", x0: 8368, x1: 8492, y0: 184, y1: 150, w: 48, speed: 0.58, phase: 2.0, style: "raft" },
  { id: "m6", x0: 9974, x1: 10076, y0: 198, y1: 168, w: 48, speed: 0.56, phase: 0.6, style: "raft" },
  { id: "m7", x0: 11884, x1: 12018, y0: 188, y1: 162, w: 48, speed: 0.68, phase: 0.7, style: "raft" },
  { id: "m8", x0: 14328, x1: 14560, y0: 202, y1: 202, w: 48, speed: 0.5, phase: 1.4, style: "raft" },
];

export const CRUMBLING_BRIDGES = [
  { x: 2442, y: 196, w: 32 },
  { x: 2662, y: 192, w: 40 },
  { x: 3036, y: 192, w: 48 },
  { x: 3132, y: 144, w: 48 }, // Below Letter 04
  { x: 3284, y: 192, w: 48 },
  { x: 11864, y: 204, w: 32 },
  { x: 12076, y: 192, w: 32 },
  // Course 1: Glasshouse Lantern Canal (10440..11060) - auto-respawns in 2.2s AND resets instantly on rescue!
  { x: 10474, y: 192, w: 48, courseId: "glass_canal", shakeDur: 0.62, respawnDur: 2.2 },
  { x: 10912, y: 138, w: 48, courseId: "glass_canal", shakeDur: 0.62, respawnDur: 2.2 },
  // Course 2: Crosswind Ruin Spires (12980..13600) - auto-respawns in 2.2s AND resets instantly on rescue!
  { x: 13018, y: 196, w: 40, courseId: "ruin_spires", shakeDur: 0.62, respawnDur: 2.2 },
  { x: 13104, y: 176, w: 40, courseId: "ruin_spires", shakeDur: 0.62, respawnDur: 2.2 },
  { x: 13292, y: 122, w: 40, courseId: "ruin_spires", shakeDur: 0.62, respawnDur: 2.2 },
];

export const LILYPADS = [
  { x: 7554, y: 206 },
  { x: 7620, y: 206 },
  { x: 7690, y: 206 },
  { x: 7760, y: 206 },
  { x: 7838, y: 206 },
  { x: 7920, y: 206 },
  { x: 8342, y: 206 },
  { x: 8384, y: 206 },
  { x: 8454, y: 206 },
  { x: 8552, y: 206 },
  { x: 8638, y: 206 },
  { x: 8716, y: 206 },
  { x: 14294, y: 206 },
  { x: 14524, y: 206 },
];

export const MUSHROOMS = [
  { x: 912, y: 195 },
  { x: 2050, y: 179 },
  { x: 2168, y: 195 },
  { x: 3840, y: 179 },
  { x: 5560, y: 195 },
  { x: 6692, y: 179 },
  { x: 8104, y: 179 },
  { x: 9596, y: 195 },
  { x: 11492, y: 195 },
  { x: 12192, y: 179 },
];

export const THORNS = [
  { x: 804, y: 192, count: 2 },
  { x: 1516, y: 176, count: 2 },
  { x: 2218, y: 192, count: 3 },
  { x: 2940, y: 176, count: 2 },
  { x: 3944, y: 176, count: 2 },
  { x: 5728, y: 192, count: 2 },
  { x: 6028, y: 192, count: 2 },
  { x: 7134, y: 176, count: 2 },
  { x: 7368, y: 192, count: 2 },
  { x: 8832, y: 192, count: 2 },
  { x: 11364, y: 192, count: 2 },
  { x: 11764, y: 192, count: 2 },
];

// 10 Stone Lantern Checkpoints across 8 biomes!
export const LANTERNS = [
  { id: "l-meadow-1", x: 656, y: 208, lit: true },
  { id: "l-cliff-1", x: 1852, y: 192, lit: false },
  { id: "l-cliff-2", x: 2746, y: 192, lit: false },
  { id: "l-orchard-1", x: 3738, y: 192, lit: false },
  { id: "l-bamboo-1", x: 5460, y: 208, lit: false },
  { id: "l-lotus-1", x: 7268, y: 208, lit: false },
  { id: "l-lotus-2", x: 8248, y: 192, lit: false },
  { id: "l-glass-1", x: 9072, y: 208, lit: false },
  { id: "l-glass-course", x: 10406, y: 192, lit: false },
  { id: "l-glass-exit", x: 11088, y: 192, lit: false },
  { id: "l-ruins-1", x: 11260, y: 208, lit: false },
  { id: "l-ruin-course", x: 12948, y: 208, lit: false },
  { id: "l-ruin-exit", x: 13630, y: 208, lit: false },
  { id: "l-shrine-1", x: 14008, y: 208, lit: false },
];

// Rich signature scenic landmarks spanning all 30 screens!
export const LANDMARKS = [
  // Meadow
  { type: "sakura", x: 16, y: 208 },
  { type: "mailbox", x: 134, y: 208 },
  { type: "windmill", x: 704, y: 208 },
  { type: "torii", x: 1212, y: 192 },
  { type: "sakura", x: 1648, y: 192 },
  // Cliffside
  { type: "windmill", x: 1888, y: 192 },
  { type: "ruin_arch", x: 2772, y: 192 },
  { type: "windmill", x: 3364, y: 192 },
  // Amber Orchard (NEW!)
  { type: "apple_tree", x: 3748, y: 192 },
  { type: "apple_tree", x: 4008, y: 192 },
  { type: "wishing_well", x: 4236, y: 192 },
  { type: "apple_tree", x: 4694, y: 208 },
  { type: "tea_stall", x: 4928, y: 208 },
  { type: "apple_tree", x: 5156, y: 208 },
  // Bamboo Grove
  { type: "bamboo", x: 5508, y: 208 },
  { type: "bamboo", x: 5816, y: 208 },
  { type: "torii", x: 5920, y: 208 },
  { type: "bamboo", x: 6588, y: 192 },
  { type: "tea_stall", x: 6684, y: 192 },
  { type: "torii", x: 6976, y: 192 },
  { type: "bamboo", x: 7060, y: 192 },
  // Wisteria Lotus Pond
  { type: "willow", x: 7296, y: 208 },
  { type: "willow", x: 7996, y: 192 },
  { type: "willow", x: 8792, y: 208 },
  // Firefly Glasshouse Terrace (NEW!)
  { type: "glasshouse", x: 9240, y: 208 },
  { type: "sakura", x: 9492, y: 208 },
  { type: "glasshouse", x: 10220, y: 192 },
  { type: "willow", x: 10366, y: 192 },
  // Twilight Ruins
  { type: "ruin_arch", x: 11404, y: 208 },
  { type: "ruin_arch", x: 11612, y: 208 },
  { type: "ruin_arch", x: 12478, y: 192 },
  { type: "ruin_arch", x: 12840, y: 208 },
  { type: "sakura", x: 12904, y: 208 },
  // Moonlit Wishing Shrine & Forever Pier
  { type: "shrine_arch", x: 14692, y: 192 },
  { type: "willow", x: 14920, y: 192 },
  { type: "sakura", x: 15740, y: 192 },
  { type: "willow", x: 15980, y: 192 },
  { type: "wishing_tree", x: 16188, y: 192 },
];

// Lush dense grounded scatter props across all 30 screens (fences, flowers, reeds, lotuses, benches, petals)!
export const SCATTER = [
  // Meadow
  [52, 208, "flower", 0], [96, 208, "flower", 1], [184, 208, "petals", 0], [220, 208, "flower", 2],
  [252, 208, "fence_mid", 0], [284, 208, "fence_mid", 0], [316, 208, "fence_end", 0],
  [736, 208, "flower", 0], [776, 208, "flower", 1], [848, 208, "bench", 0], [984, 208, "flower", 3],
  [1148, 192, "flower", 0], [1192, 192, "pinwheel", 0], [1268, 192, "flower", 2], [1428, 192, "flower", 1],
  [1676, 192, "petals", 1], [1728, 192, "flower", 0],
  // Cliffside
  [1828, 192, "flower", 2], [1938, 192, "pinwheel", 0], [2318, 208, "flower", 3],
  [2848, 192, "flower", 1],
  // Amber Orchard
  [3728, 192, "fence_end", 0], [3784, 192, "flower", 1], [3928, 192, "flower", 3],
  [4056, 192, "petals", 0], [4124, 192, "bench", 0], [4304, 192, "flower", 0], [4352, 192, "reed", 0],
  [4516, 212, "lotus", 0], [4696, 208, "reed", 0],
  [5044, 208, "flower", 1], [5264, 208, "flower", 0], [5328, 208, "petals", 1],
  // Bamboo
  [5428, 208, "reed", 0], [5632, 208, "bench", 0], [6100, 208, "reed", 0], [6544, 192, "reed", 0],
  [6828, 192, "petals", 0], [7128, 192, "flower", 3],
  // Lotus Pond
  [7428, 208, "reed", 0], [7604, 212, "lotus", 0], [7816, 212, "lotus", 0], [7936, 212, "lotus", 0],
  [8136, 192, "bench", 0], [8356, 212, "lotus", 0], [8560, 212, "lotus", 0], [8736, 212, "lotus", 0],
  [8916, 208, "petals", 1],
  // Glasshouse Terrace
  [9032, 208, "flower", 2], [9168, 208, "flower", 0], [9392, 208, "bench", 0], [9548, 208, "petals", 0],
  [9620, 208, "flower", 3], [9848, 208, "reed", 0], [9980, 212, "lotus", 0], [10068, 212, "lotus", 0],
  [10184, 192, "reed", 0], [10336, 192, "nightflower", 0], [11120, 192, "pinwheel", 0], [11162, 192, "petals", 1],
  // Twilight Ruins
  [11312, 208, "nightflower", 0], [11536, 208, "nightflower", 1], [11724, 208, "nightflower", 0],
  [12148, 192, "nightflower", 1], [12284, 192, "nightflower", 0], [12604, 192, "nightflower", 1],
  // Moonlit Shrine & Forever Pier
  [13646, 208, "nightflower", 0], [14064, 208, "nightflower", 1], [14368, 212, "lotus", 0],
  [14764, 192, "nightflower", 0], [14848, 192, "bench", 0], [15024, 192, "petals", 1], [15224, 192, "nightflower", 0], [15652, 192, "petals", 0], [15836, 192, "bench", 0], [16024, 192, "petals", 1], [15336, 192, "petals", 0], [15440, 192, "petals", 1],
  [15548, 192, "petals", 0], [16260, 192, "nightflower", 1], [16368, 192, "pier_lamp", 0],
  [16418, 192, "bench", 0], [16548, 192, "pier_lamp", 0], [16668, 192, "pier_lamp", 0],
  [16296, 192, "flower", 2],
];

// 11 friendly hopping bunnies across the valley!
export const INITIAL_BUNNIES = [
  { x: 748, y: 208, homeX: 748, dir: 1 },
  { x: 1448, y: 192, homeX: 1448, dir: -1 },
  { x: 1968, y: 192, homeX: 1968, dir: 1 },
  { x: 4044, y: 192, homeX: 4044, dir: 1 },
  { x: 5388, y: 208, homeX: 5388, dir: -1 },
  { x: 6764, y: 192, homeX: 6764, dir: -1 },
  { x: 8292, y: 192, homeX: 8292, dir: 1 },
  { x: 9672, y: 208, homeX: 9672, dir: 1 },
  { x: 10356, y: 192, homeX: 10356, dir: -1 },
  { x: 12868, y: 208, homeX: 12868, dir: -1 },
  { x: 16628, y: 192, homeX: 16628, dir: -1 },
];

// Wishing Tree Prom-posal / Proposal cutscene trigger (strictly past Barkus arena 15210..15550!).
// Plug-and-play Level Pack landmark coordinates (single source of truth outside engine.js!).
export const LOTUS_ISLAND_RANGE = { x0: 7956, x1: 8332 };
export const BARKUS_POST_DEFEAT_RANGE_X = 14500;
export const QUIET_SNOW_WALK_X0 = 15880;
export const WISHING_TREE_X = 16188;
export const WISHING_TREE_CENTER_X = 16268;
export const WISHING_BARKUS_X = 16296;
export const WISHING_TREE_SPECTATORS = [
  { x: 15928, row: 0, col: 0, facing: 1 },
  { x: 16036, row: 0, col: 2, chatTurn: true },
  { x: 16114, row: 1, col: 3, facing: 1 },
];
export const SHRINE_FINALE_X = 16240;
export const FOREVER_PIER_X0 = 16340;
export const FOREVER_PIER_X1 = 16780;

// Two mandatory high-skill obstacle courses replacing flat post-cut stretches.
// Both feature safe stone launch/exit ledges + full instant regeneration on fall/rescue.
export const COURSE_ZONES = [
  {
    id: "glass_canal",
    name: "Glasshouse Lantern Canal",
    x0: 10440,
    x1: 11060,
    launchX: 10406,
    launchY: 192,
    exitX: 11088,
    exitY: 192,
    hasCrosswind: false,
  },
  {
    id: "ruin_spires",
    name: "Crosswind Ruin Spires",
    x0: 12980,
    x1: 13600,
    launchX: 12948,
    launchY: 208,
    exitX: 13630,
    exitY: 208,
    hasCrosswind: true,
  },
];

// Always-respawning course dash-refresh rings (never permanently consumed!).
export const COURSE_DASH_RINGS = [
  { id: "cdr-gc-1", courseId: "glass_canal", x: 10560, y: 164 },
  { id: "cdr-gc-2", courseId: "glass_canal", x: 10996, y: 148 },
  { id: "cdr-rs-1", courseId: "ruin_spires", x: 13448, y: 132 },
  { id: "cdr-rs-2", courseId: "ruin_spires", x: 13564, y: 156 },
];

// Zero-death course rescue props (single source of truth for physics + 16-bit rendering!).
export const COURSE_CANAL_WATER_Y = 228;
export const COURSE_CANAL_SKIFF = { x0: 10474, x1: 11006, y: 224, w: 54 };
export const COURSE_AWNINGS = [
  { id: "awn-gc-1", courseId: "glass_canal", x0: 10740, x1: 10810, y: 216, bounceVy: -258 },
];
export const COURSE_BANNERS = [
  { id: "ban-rs-1", courseId: "ruin_spires", x0: 12996, x1: 13200, y: 232, bounceVy: -278 },
  { id: "ban-rs-2", courseId: "ruin_spires", x0: 13232, x1: 13596, y: 232, bounceVy: -278 },
];
export const COURSE_CLIMBABLES = [
  { id: "cl-gc-w", courseId: "glass_canal", kind: "ladder", x: 10446, topY: 192, bottomY: 228 },
  { id: "cl-gc-e", courseId: "glass_canal", kind: "ladder", x: 11054, topY: 192, bottomY: 228 },
  { id: "cl-rs-w", courseId: "ruin_spires", kind: "ivy", x: 13196, topY: 146, bottomY: 232 },
  { id: "cl-rs-e", courseId: "ruin_spires", kind: "ivy", x: 13236, topY: 146, bottomY: 232 },
];

export const LEVEL_PACK = {
  id: "poppys-garden-main",
  worldWidth: WORLD_WIDTH,
  lotusIsland: LOTUS_ISLAND_RANGE,
  barkusPostDefeatX: BARKUS_POST_DEFEAT_RANGE_X,
  quietSnowWalkX0: QUIET_SNOW_WALK_X0,
  wishingTreeX: WISHING_TREE_X,
  wishingTreeCenterX: WISHING_TREE_CENTER_X,
  wishingBarkusX: WISHING_BARKUS_X,
  shrineFinaleX: SHRINE_FINALE_X,
  foreverPierX0: FOREVER_PIER_X0,
  foreverPierX1: FOREVER_PIER_X1,
  courses: COURSE_ZONES,
};

export function courseAt(x) {
  return COURSE_ZONES.find((cz) => x >= cz.x0 && x <= cz.x1) || null;
}

export function groundSpanAt(x) {
  for (const span of TERRAIN_SPANS) {
    if (x >= span.x0 && x < span.x1) return span;
  }
  return null;
}

// Act II Cliffside Gust-Tunnel
export const GUST_ZONE = { x0: 2720, x1: 3020 };
export const WINDBREAK_WALLS = [
  { x: 2792, y: 160, w: 24, h: 32 },
  { x: 2876, y: 160, w: 24, h: 32 },
];

// Act IV Bamboo Grove: 3 Iron Wind-Bells -> Firefly Chase across Jade Pool!
export const WIND_BELLS = [
  { id: "b1", x: 5616, y: 148, note: 0 },
  { id: "b2", x: 5760, y: 120, note: 1 },
  { id: "b3", x: 5996, y: 98, note: 2 },
];
export const FIREFLY_CHASE = {
  startX: 5996,
  startY: 138,
  midX: 6260,
  midY: 146,
  targetX: 6548,
  targetY: 144,
  duration: 6.5,
  stage1Duration: 6.5,
  stage2Duration: 6.5,
};

// Sleepy Giant Calico Cat (stays west of Bamboo Tea House porch & lantern poles; loves Midnight Chamomile Tea!).
export const GIANT_CAT = { x: 6534, y: 192, wokeX: 6548 };

// Act V Wisteria Lotus Pond Interactive Rainstorm Zone!
export const RAIN_ZONE = { x0: 7216, x1: 8980 };

// 4 Polaroid Photo Shrine placeholders spread nicely across the huge valley.
export const POLAROID_PICKUPS = [
  { id: "p1", x: 1280, y: 160, title: "PHOTO 01 - FIRST STOP", caption: "Left this empty for the first photo we actually take together.", fileHint: "" },
  { id: "p2", x: 4128, y: 116, title: "PHOTO 02 - GOLDEN ORCHARD", caption: "Left a frame open for a random afternoon shot.", fileHint: "" },
  { id: "p3", x: 8198, y: 176, title: "PHOTO 03 - RAINY POND", caption: "For the next time we get stuck in the rain with no umbrella.", fileHint: "" },
  { id: "p4", x: 12164, y: 176, title: "PHOTO 04 - ALMOST THERE", caption: "One last empty frame right before the tree.", fileHint: "" },
];

// Collectible Task Items for core Letters 02 & 10 (wide-open clear spots, zero prop overlap!).
export const TASK_ITEMS = [
  { id: "pop-1", kind: "poppy", x: 1252, y: 176, label: "Wild Poppy 1/3" },
  { id: "pop-2", kind: "poppy", x: 1476, y: 176, label: "Wild Poppy 2/3" },
  { id: "pop-3", kind: "poppy", x: 1682, y: 176, label: "Wild Poppy 3/3" },
  { id: "cry-1", kind: "crystal", x: 12216, y: 136, label: "Dusk Crystal 1/2" },
  { id: "cry-2", kind: "crystal", x: 12546, y: 134, label: "Dusk Crystal 2/2" },
];

// Companion NPC stops (persistent valley R. handles travel, spike-vaulting & mission-gate waiting; c-rain shelters Poppy under the Lotus willow!).
export const COMPANION_CAMEOS = [
  { id: "c-rain", triggerX: 7420, x: 8078, y: 192, duration: 7.5, pose: "rain_umbrella", exitDir: 1, giftItem: "umbrella_charm", whisper: "Brought a spare umbrella so you don't get drenched." },
  { id: "c-ruins", triggerX: 12760, x: 12936, y: 208, duration: 6.8, pose: "nervous_rub", exitDir: 1, giftItem: "wishing_ribbon", whisper: "Almost at the tree now. Kept this dry for you." },
];

export const ROUTE_ZONES = [
  { route: "highroad", x0: 2060, x1: 2300, maxY: 162 },
  { route: "highroad", x0: 5640, x1: 6020, maxY: 148 },
  { route: "highroad", x0: 12160, x1: 12580, maxY: 156 },
  { route: "waterside", x0: 6128, x1: 6528, minY: 200 },
  { route: "waterside", x0: 7520, x1: 8784, minY: 196 },
];

export const FROG_PAD_INDICES = [0, 3, 6, 9, 12];

export const MUD_ZONES = [
  { x0: 360, x1: 414, y: 208 },
  { x0: 626, x1: 650, y: 208 },
  { x0: 2248, x1: 2380, y: 208 },
  { x0: 4354, x1: 4384, y: 192 },
  { x0: 6056, x1: 6124, y: 208 },
  { x0: 7448, x1: 7516, y: 208 },
  { x0: 8008, x1: 8058, y: 192 },
  { x0: 8796, x1: 8920, y: 208 },
  { x0: 11740, x1: 11810, y: 208 },
];

export const PUDDLE_SPOTS = [
  { x: 960, y: 208, w: 30 },
  { x: 1920, y: 192, w: 26 },
  { x: 4820, y: 208, w: 30 },
  { x: 5672, y: 208, w: 28 },
  { x: 7332, y: 208, w: 32 },
  { x: 8172, y: 192, w: 28 },
  { x: 8868, y: 208, w: 28 },
  { x: 9740, y: 208, w: 28 },
  { x: 11468, y: 208, w: 28 },
  { x: 12440, y: 192, w: 26 },
];

export const STONE_ZONES = [
  { x0: 5400, x1: 5980 },
  { x0: 9000, x1: 9888 },
  { x0: 10160, x1: 12688 },
  { x0: 14692, x1: WORLD_WIDTH },
];

export const WATERFALL_MIST = { x0: 3060, x1: 3156, y0: 148, y1: 232 };

export const PERCHED_BIRDS = [
  { id: "pb-mail", x: 146, y: 180, color: "gold" },
  { id: "pb-torii1", x: 1238, y: 112, color: "sakura" },
  { id: "pb-ruin1", x: 2800, y: 114, color: "blue" },
  { id: "pb-orch", x: 3792, y: 110, color: "gold" },
  { id: "pb-torii2", x: 5946, y: 128, color: "gold" },
  { id: "pb-glass", x: 9304, y: 104, color: "sakura" },
  { id: "pb-arch1", x: 11432, y: 130, color: "blue" },
  { id: "pb-arch2", x: 12506, y: 123, color: "sakura" },
  { id: "pb-shrine", x: 14732, y: 108, color: "gold" },
  { id: "pb-pier", x: 16564, y: 169, color: "blue" },
];

export function mudZoneAt(x, y) {
  for (const mz of MUD_ZONES) {
    if (x >= mz.x0 && x <= mz.x1 && Math.abs(y - mz.y) <= 10) return mz;
  }
  return null;
}

export function puddleAt(x, y) {
  for (const pd of PUDDLE_SPOTS) {
    if (x >= pd.x && x <= pd.x + pd.w && Math.abs(y - pd.y) <= 8) return pd;
  }
  return null;
}

export function surfaceTypeAt(x, y, inWater) {
  if (inWater) return "water";
  if (mudZoneAt(x, y)) return "mud";
  if (puddleAt(x, y)) return "puddle";
  for (const sz of STONE_ZONES) {
    if (x >= sz.x0 && x <= sz.x1) return "stone";
  }
  return "grass";
}

export function groundYAt(x) {
  for (const span of TERRAIN_SPANS) {
    if (x >= span.x0 && x < span.x1) return span.y;
  }
  return null;
}

export function waterZoneAt(x) {
  for (const wz of WATER_ZONES) {
    if (x >= wz.x0 && x < wz.x1) return wz;
  }
  return null;
}
