// Hand-crafted 14400px (30-screen) 8-biome living valley:
//   Act I:   0..1800      Sunlit Poppy Meadow
//   Act II:  1800..3600   Windmill Aqueduct & Waterfall
//   Act III: 3600..5400   Amber Orchard & Cider Mill (NEW!)
//   Act IV:  5400..7200   Bamboo Lantern Grove
//   Act V:   7200..9000   Wisteria Lotus Pond (interactive rain!)
//   Act VI:  9000..10800  Firefly Glasshouse Terrace (NEW!)
//   Act VII: 10800..12600 Twilight Ruin Terrace
//   Act VIII:12600..14400 Moonlit Wishing Shrine & Endless Forever Pier!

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
  { x0: 3360, x1: 3600, y: 192, biome: "cliffside" },

  // ACT III: Amber Orchard & Cider Mill (3600..5400)
  { x0: 3600, x1: 4384, y: 192, biome: "orchard" }, // Rolling golden orchard w/ shakeable apple trees & Wishing Well!
  // Cozy Orchard Duck Pond: 4384..4688
  { x0: 4688, x1: 5400, y: 208, biome: "orchard" }, // Cider Tea Stall & cozy fence lane!

  // ACT IV: Bamboo Lantern Grove (5400..7200)
  { x0: 5400, x1: 6128, y: 208, biome: "bamboo" },
  // Deep Jade Swimming Pool 6128..6528 (Firefly Chase!)
  { x0: 6528, x1: 7200, y: 192, biome: "bamboo" }, // Giant Calico Cat + Bamboo Tea Stall!

  // ACT V: Wisteria Lotus Pond (7200..9000)
  { x0: 7200, x1: 7520, y: 208, biome: "lotus" },
  // Broad reflective lotus pond 7520..8784 w/ mid rain sanctuary isle
  { x0: 8048, x1: 8256, y: 192, biome: "lotus" },
  { x0: 8784, x1: 9000, y: 208, biome: "lotus" },

  // ACT VI: Firefly Glasshouse Terrace (9000..10800)
  { x0: 9000, x1: 9888, y: 208, biome: "glasshouse" }, // Conservatory arch, firefly jars & gramophone!
  // Glasshouse reflection canal: 9888..10160
  { x0: 10160, x1: 10800, y: 192, biome: "glasshouse" }, // Lookout spyglass & Echo Pedestals!

  // ACT VII: Twilight Ruin Terrace (10800..12600)
  { x0: 10800, x1: 11456, y: 208, biome: "ruins" },
  // Ruin moat chasm 11456..11728
  { x0: 11728, x1: 12288, y: 192, biome: "ruins" },
  { x0: 12288, x1: 12600, y: 208, biome: "ruins" },

  // ACT VIII: Moonlit Wishing Shrine & Endless Forever Pier (12600..14400)
  { x0: 12600, x1: 12944, y: 208, biome: "shrine" },
  // Starlight mirror lake 12944..13392
  { x0: 13392, x1: WORLD_WIDTH, y: 192, biome: "shrine" },
];

export const WATER_ZONES = [
  { x0: 416, x1: 624, surfaceY: 214, mode: "shallow", style: "blue", stones: [452, 504, 556], boatX: 492, koi: false },
  { x0: 3024, x1: 3360, surfaceY: 222, mode: "deep", style: "blue", stones: [], boatX: null, koi: true, waterfallX: 3084 },
  { x0: 4384, x1: 4688, surfaceY: 214, mode: "deep", style: "blue", stones: [4432, 4632], boatX: 4530, koi: true },
  { x0: 6128, x1: 6528, surfaceY: 214, mode: "deep", style: "jade", stones: [6168, 6460], boatX: 6320, koi: true },
  { x0: 7520, x1: 8048, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 7770, koi: true },
  { x0: 8256, x1: 8784, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 8516, koi: true },
  { x0: 9888, x1: 10160, surfaceY: 214, mode: "deep", style: "lotus", stones: [9928, 10104], boatX: 10018, koi: true },
  { x0: 12944, x1: 13392, surfaceY: 214, mode: "deep", style: "moon", stones: [12980, 13328], boatX: 13160, koi: true },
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
  { x: 2796, y: 152, w: 48, style: "moss" },
  // Orchard high apple canopy perches
  { x: 3890, y: 154, w: 64, style: "moss" },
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
  { x: 10380, y: 150, w: 64, style: "moss" },
  // Twilight Ruins
  { x: 11252, y: 152, w: 64, style: "moss" }, // Letter 09
  { x: 11548, y: 168, w: 48, style: "moss" },
  { x: 11796, y: 150, w: 48, style: "moss" }, // Crystal 1
  { x: 11920, y: 126, w: 48, style: "moss" },
  { x: 11996, y: 122, w: 64, style: "moss" }, // Letter 10
  { x: 12126, y: 148, w: 48, style: "moss" }, // Crystal 2
  // Starlight lake floating stone
  { x: 13102, y: 154, w: 64, style: "moss" }, // Letter 11
];

export const MOVING_PLATFORMS = [
  { id: "m1", x0: 2492, x1: 2630, y0: 192, y1: 192, w: 48, speed: 0.62, phase: 0.0, style: "raft" },
  { id: "m2", x0: 3128, x1: 3254, y0: 166, y1: 144, w: 48, speed: 0.56, phase: 1.1, style: "raft" },
  { id: "m3", x0: 4476, x1: 4592, y0: 204, y1: 204, w: 48, speed: 0.52, phase: 0.8, style: "raft" },
  { id: "m4", x0: 6232, x1: 6392, y0: 204, y1: 204, w: 48, speed: 0.54, phase: 0.4, style: "raft" },
  { id: "m5", x0: 8368, x1: 8492, y0: 184, y1: 150, w: 48, speed: 0.58, phase: 2.0, style: "raft" },
  { id: "m6", x0: 9974, x1: 10076, y0: 198, y1: 168, w: 48, speed: 0.56, phase: 0.6, style: "raft" },
  { id: "m7", x0: 11484, x1: 11618, y0: 188, y1: 162, w: 48, speed: 0.68, phase: 0.7, style: "raft" },
  { id: "m8", x0: 13028, x1: 13260, y0: 202, y1: 202, w: 48, speed: 0.5, phase: 1.4, style: "raft" },
];

export const CRUMBLING_BRIDGES = [
  { x: 2442, y: 196, w: 32 },
  { x: 2662, y: 192, w: 40 },
  { x: 3036, y: 192, w: 48 },
  { x: 3132, y: 144, w: 48 }, // Below Letter 04
  { x: 3284, y: 192, w: 48 },
  { x: 11464, y: 204, w: 32 },
  { x: 11676, y: 192, w: 32 },
];

export const LILYPADS = [
  { x: 7554, y: 206 },
  { x: 7620, y: 206 },
  { x: 7690, y: 206 },
  { x: 7760, y: 206 },
  { x: 7838, y: 206 },
  { x: 7920, y: 206 },
  { x: 7984, y: 206 },
  { x: 8286, y: 206 },
  { x: 8368, y: 206 },
  { x: 8454, y: 206 },
  { x: 8552, y: 206 },
  { x: 8638, y: 206 },
  { x: 8716, y: 206 },
  { x: 12994, y: 206 },
  { x: 13224, y: 206 },
];

export const MUSHROOMS = [
  { x: 912, y: 195 },
  { x: 2032, y: 179 },
  { x: 2168, y: 195 },
  { x: 3840, y: 179 },
  { x: 5560, y: 195 },
  { x: 6724, y: 179 },
  { x: 8120, y: 179 },
  { x: 8164, y: 179 },
  { x: 9596, y: 195 },
  { x: 11092, y: 195 },
  { x: 11856, y: 179 },
  { x: 12804, y: 195 },
];

export const THORNS = [
  { x: 804, y: 192, count: 2 },
  { x: 1516, y: 176, count: 2 },
  { x: 2218, y: 192, count: 3 },
  { x: 2940, y: 176, count: 2 },
  { x: 4860, y: 192, count: 2 },
  { x: 5728, y: 192, count: 2 },
  { x: 6028, y: 192, count: 2 },
  { x: 6816, y: 176, count: 2 },
  { x: 7076, y: 176, count: 2 },
  { x: 7368, y: 192, count: 2 },
  { x: 8832, y: 192, count: 2 },
  { x: 10964, y: 192, count: 2 },
  { x: 11364, y: 192, count: 2 },
  { x: 11768, y: 176, count: 2 },
  { x: 12160, y: 176, count: 2 },
  { x: 12724, y: 192, count: 2 },
];

// 10 Stone Lantern Checkpoints across 8 biomes!
export const LANTERNS = [
  { id: "l-meadow-1", x: 656, y: 208, lit: true },
  { id: "l-cliff-1", x: 1852, y: 192, lit: false },
  { id: "l-cliff-2", x: 2746, y: 192, lit: false },
  { id: "l-orchard-1", x: 3676, y: 192, lit: false },
  { id: "l-bamboo-1", x: 5460, y: 208, lit: false },
  { id: "l-lotus-1", x: 7248, y: 208, lit: false },
  { id: "l-lotus-2", x: 8072, y: 192, lit: false },
  { id: "l-glass-1", x: 9072, y: 208, lit: false },
  { id: "l-ruins-1", x: 10860, y: 208, lit: false },
  { id: "l-shrine-1", x: 12872, y: 208, lit: false },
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
  { type: "windmill", x: 3404, y: 192 },
  // Amber Orchard (NEW!)
  { type: "apple_tree", x: 3748, y: 192 },
  { type: "apple_tree", x: 4008, y: 192 },
  { type: "wishing_well", x: 4236, y: 192 },
  { type: "apple_tree", x: 4724, y: 208 },
  { type: "tea_stall", x: 4928, y: 208 },
  { type: "apple_tree", x: 5156, y: 208 },
  // Bamboo Grove
  { type: "bamboo", x: 5508, y: 208 },
  { type: "bamboo", x: 5816, y: 208 },
  { type: "torii", x: 5920, y: 208 },
  { type: "bamboo", x: 6588, y: 192 },
  { type: "tea_stall", x: 6684, y: 192 },
  { type: "torii", x: 6884, y: 192 },
  { type: "bamboo", x: 7060, y: 192 },
  // Wisteria Lotus Pond
  { type: "willow", x: 7296, y: 208 },
  { type: "willow", x: 8040, y: 192 },
  { type: "willow", x: 8792, y: 208 },
  // Firefly Glasshouse Terrace (NEW!)
  { type: "glasshouse", x: 9240, y: 208 },
  { type: "sakura", x: 9492, y: 208 },
  { type: "glasshouse", x: 10220, y: 192 },
  { type: "willow", x: 10548, y: 192 },
  // Twilight Ruins
  { type: "ruin_arch", x: 11004, y: 208 },
  { type: "ruin_arch", x: 11212, y: 208 },
  { type: "ruin_arch", x: 11960, y: 192 },
  { type: "sakura", x: 12316, y: 208 },
  // Moonlit Wishing Shrine & Forever Pier
  { type: "shrine_arch", x: 13448, y: 192 },
  { type: "wishing_tree", x: 13788, y: 192 },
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
  [1828, 192, "flower", 2], [1968, 192, "flower", 0], [2004, 192, "pinwheel", 0], [2318, 208, "flower", 3],
  [2848, 192, "flower", 1], [3460, 192, "flower", 2], [3520, 192, "fence_end", 0],
  // Amber Orchard
  [3628, 192, "fence_mid", 0], [3660, 192, "fence_end", 0], [3784, 192, "flower", 1], [3928, 192, "flower", 3],
  [4056, 192, "petals", 0], [4124, 192, "bench", 0], [4304, 192, "flower", 0], [4352, 192, "reed", 0],
  [4516, 212, "lotus", 0], [4696, 208, "reed", 0], [4788, 208, "fence_mid", 0], [4820, 208, "fence_end", 0],
  [5044, 208, "flower", 1], [5096, 208, "pinwheel", 0], [5264, 208, "flower", 0], [5328, 208, "petals", 1],
  // Bamboo
  [5428, 208, "reed", 0], [5632, 208, "bench", 0], [6100, 208, "reed", 0], [6544, 192, "reed", 0],
  [6828, 192, "petals", 0], [7128, 192, "flower", 3],
  // Lotus Pond
  [7428, 208, "reed", 0], [7604, 212, "lotus", 0], [7816, 212, "lotus", 0], [7984, 212, "lotus", 0],
  [8104, 192, "bench", 0], [8356, 212, "lotus", 0], [8560, 212, "lotus", 0], [8736, 212, "lotus", 0],
  [8916, 208, "petals", 1],
  // Glasshouse Terrace
  [9032, 208, "flower", 2], [9168, 208, "flower", 0], [9392, 208, "bench", 0], [9548, 208, "petals", 0],
  [9620, 208, "flower", 3], [9848, 208, "reed", 0], [9980, 212, "lotus", 0], [10068, 212, "lotus", 0],
  [10184, 192, "reed", 0], [10336, 192, "nightflower", 0], [10484, 192, "pinwheel", 0], [10688, 192, "petals", 1],
  // Twilight Ruins
  [10912, 208, "nightflower", 0], [11136, 208, "nightflower", 1], [11324, 208, "nightflower", 0],
  [11748, 192, "nightflower", 1], [11884, 192, "nightflower", 0], [12204, 192, "nightflower", 1],
  [12396, 208, "petals", 0],
  // Moonlit Shrine & Forever Pier
  [12648, 208, "nightflower", 0], [12812, 208, "nightflower", 1], [13068, 212, "lotus", 0],
  [13424, 192, "nightflower", 0], [13536, 192, "petals", 0], [13640, 192, "petals", 1],
  [13748, 192, "petals", 0], [13860, 192, "nightflower", 1], [13968, 192, "pier_lamp", 0],
  [14048, 192, "bench", 0], [14128, 192, "pier_lamp", 0], [14288, 192, "pier_lamp", 0],
  [14348, 192, "flower", 2],
];

// 11 friendly hopping bunnies across the valley!
export const INITIAL_BUNNIES = [
  { x: 748, y: 208, homeX: 748, dir: 1 },
  { x: 1448, y: 192, homeX: 1448, dir: -1 },
  { x: 1968, y: 192, homeX: 1968, dir: 1 },
  { x: 3912, y: 192, homeX: 3912, dir: 1 },
  { x: 5080, y: 208, homeX: 5080, dir: -1 },
  { x: 6764, y: 192, homeX: 6764, dir: -1 },
  { x: 8132, y: 192, homeX: 8132, dir: 1 },
  { x: 9604, y: 208, homeX: 9604, dir: 1 },
  { x: 10612, y: 192, homeX: 10612, dir: -1 },
  { x: 12352, y: 208, homeX: 12352, dir: -1 },
  { x: 14164, y: 192, homeX: 14164, dir: -1 },
];

// Wishing Tree Prom-posal / Proposal cutscene trigger (separate from Forever Pier & 100%!).
export const SHRINE_FINALE_X = 13680;
export const FOREVER_PIER_X0 = 13940;
export const FOREVER_PIER_X1 = 14380;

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
  startY: 146,
  targetX: 6548,
  targetY: 164,
  duration: 9.8,
};

// Sleepy Giant Calico Cat (wakes after Firefly Chase; loves Midnight Chamomile Tea!).
export const GIANT_CAT = { x: 6544, y: 192, wokeX: 6624 };

// Act V Wisteria Lotus Pond Interactive Rainstorm Zone!
export const RAIN_ZONE = { x0: 7216, x1: 8980 };

// 4 Polaroid Photo Shrine placeholders spread nicely across the huge valley.
export const POLAROID_PICKUPS = [
  { id: "p1", x: 1280, y: 160, title: "PHOTO 01 - FIRST STOP", caption: "Placeholder frame. Drop your first real photo here later.", fileHint: "assets/photos/photo_01.png" },
  { id: "p2", x: 4180, y: 112, title: "PHOTO 02 - GOLDEN ORCHARD", caption: "Placeholder frame. Swap in an outdoor afternoon photo later.", fileHint: "assets/photos/photo_02.png" },
  { id: "p3", x: 8196, y: 158, title: "PHOTO 03 - RAINY POND", caption: "Placeholder frame. Fits an evening or rainwalk photo nicely.", fileHint: "assets/photos/photo_03.png" },
  { id: "p4", x: 11952, y: 130, title: "PHOTO 04 - ALMOST THERE", caption: "Placeholder frame. One favorite memory before the tree.", fileHint: "assets/photos/photo_04.png" },
];

// Collectible Task Items for core Letters 02 & 10.
export const TASK_ITEMS = [
  { id: "pop-1", kind: "poppy", x: 316, y: 196, label: "Wild Poppy 1/3" },
  { id: "pop-2", kind: "poppy", x: 964, y: 194, label: "Wild Poppy 2/3" },
  { id: "pop-3", kind: "poppy", x: 1600, y: 138, label: "Wild Poppy 3/3" },
  { id: "cry-1", kind: "crystal", x: 11816, y: 136, label: "Dusk Crystal 1/2" },
  { id: "cry-2", kind: "crystal", x: 12146, y: 134, label: "Dusk Crystal 2/2" },
];

// 5 Rare brief Companion NPC cameos (2 gift key charms for Letters 07 & 11!).
export const COMPANION_CAMEOS = [
  { id: "c-meadow", triggerX: 556, x: 704, y: 208, duration: 5.8, pose: "wave", exitDir: 1, whisper: "Over here! Gather 3 poppies around the meadow to open note 02." },
  { id: "c-gust", triggerX: 2690, x: 2772, y: 192, duration: 6.2, pose: "crouch", exitDir: 1, whisper: "Hold S behind the stone walls when the ridge wind whistles." },
  { id: "c-bamboo", triggerX: 5460, x: 5584, y: 208, duration: 5.8, pose: "wave", exitDir: 1, whisper: "Three wind-bells overhead. Ring all three and chase the golden swarm." },
  { id: "c-rain", triggerX: 7970, x: 8080, y: 192, duration: 7.5, pose: "rain_umbrella", exitDir: 1, giftItem: "umbrella_charm", whisper: "Still raining like that evening by the chai shop. Take this umbrella charm (unlocks Note 07)." },
  { id: "c-ruins", triggerX: 12360, x: 12464, y: 208, duration: 6.8, pose: "nervous_rub", exitDir: 1, giftItem: "wishing_ribbon", whisper: "Take this Wishing Ribbon for Note 11. The pier stays open past the tree too." },
];

export const ROUTE_ZONES = [
  { route: "highroad", x0: 2060, x1: 2300, maxY: 162 },
  { route: "highroad", x0: 5640, x1: 6020, maxY: 148 },
  { route: "highroad", x0: 11760, x1: 12180, maxY: 156 },
  { route: "waterside", x0: 6128, x1: 6528, minY: 200 },
  { route: "waterside", x0: 7520, x1: 8784, minY: 196 },
];

export const FROG_PAD_INDICES = [0, 3, 6, 9, 12];

export const MUD_ZONES = [
  { x0: 360, x1: 414, y: 208 },
  { x0: 626, x1: 650, y: 208 },
  { x0: 2248, x1: 2380, y: 208 },
  { x0: 4326, x1: 4380, y: 192 },
  { x0: 6056, x1: 6124, y: 208 },
  { x0: 7448, x1: 7516, y: 208 },
  { x0: 8058, x1: 8240, y: 192 },
  { x0: 8796, x1: 8920, y: 208 },
  { x0: 11340, x1: 11410, y: 208 },
];

export const PUDDLE_SPOTS = [
  { x: 960, y: 208, w: 30 },
  { x: 1920, y: 192, w: 26 },
  { x: 4820, y: 208, w: 30 },
  { x: 5672, y: 208, w: 28 },
  { x: 7332, y: 208, w: 32 },
  { x: 8112, y: 192, w: 30 },
  { x: 8868, y: 208, w: 28 },
  { x: 9740, y: 208, w: 28 },
  { x: 11068, y: 208, w: 28 },
  { x: 12040, y: 192, w: 26 },
];

export const STONE_ZONES = [
  { x0: 5400, x1: 5980 },
  { x0: 9000, x1: 9888 },
  { x0: 10160, x1: 12288 },
  { x0: 13392, x1: WORLD_WIDTH },
];

export const WATERFALL_MIST = { x0: 3060, x1: 3156, y0: 148, y1: 232 };

export const PERCHED_BIRDS = [
  { id: "pb-mail", x: 146, y: 180, color: "gold" },
  { id: "pb-torii1", x: 1238, y: 112, color: "sakura" },
  { id: "pb-ruin1", x: 2800, y: 114, color: "blue" },
  { id: "pb-orch", x: 3792, y: 110, color: "gold" },
  { id: "pb-torii2", x: 5946, y: 128, color: "gold" },
  { id: "pb-glass", x: 9304, y: 104, color: "sakura" },
  { id: "pb-arch1", x: 11032, y: 130, color: "blue" },
  { id: "pb-arch2", x: 11988, y: 114, color: "sakura" },
  { id: "pb-shrine", x: 13476, y: 102, color: "gold" },
  { id: "pb-pier", x: 14136, y: 162, color: "blue" },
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
