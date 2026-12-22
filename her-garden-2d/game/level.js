// Hand-crafted 9600px (20-screen) 6-biome level geometry spread generously for real pacing!
//
// Reachability contract (player natural momentum physics):
//   Single jump: peak ~48px, horizontal ~105px
//   Air petal-twirl double jump: peak ~82px, horizontal ~168px
//   Red mushroom bounce: peak ~80px (+ double-jump -> ~114px)

import { WORLD_WIDTH } from "./story_pack.js";

export const GROUND_BASE = 208;

// Solid cliff/ground spans (y is top grass lip; gaps outside are water ponds or canyon jumps).
export const TERRAIN_SPANS = [
  // ACT I: Sunlit Poppy Meadow (0..1600)
  { x0: 0, x1: 352, y: 208, biome: "meadow" },
  // Brook 1: 352..544 (shallow wading brook w/ stepping stones)
  { x0: 544, x1: 1024, y: 208, biome: "meadow" },
  { x0: 1024, x1: 1600, y: 192, biome: "meadow" }, // Breezy overlook terrace

  // ACT II: Windmill Aqueduct & Cliffside (1600..3200)
  { x0: 1600, x1: 1904, y: 192, biome: "cliffside" },
  // Thorn valley + mushroom high route (1904..2176)
  { x0: 1904, x1: 2176, y: 208, biome: "cliffside" },
  // Canyon drop 2176..2448 crossed via crumbling bridges & moving raft!
  { x0: 2448, x1: 2704, y: 192, biome: "cliffside" }, // Gust-Tunnel ridge!
  // Roaring Waterfall gorge 2704..3008 crossed via crumbling span + moving raft!
  { x0: 3008, x1: 3200, y: 192, biome: "cliffside" },

  // ACT III: Bamboo Lantern Grove (3200..4800)
  { x0: 3200, x1: 3824, y: 208, biome: "bamboo" },
  // Deep jade swimming pool 3824..4208 (Firefly Chase across water!)
  { x0: 4208, x1: 4800, y: 192, biome: "bamboo" }, // Sleepy Giant Cat sanctuary!

  // ACT IV: Wisteria Lotus Pond (4800..6400)
  { x0: 4800, x1: 5056, y: 208, biome: "lotus" },
  // Broad reflective lotus pond 5056..6224 with mid willow sanctuary isle!
  { x0: 5552, x1: 5728, y: 192, biome: "lotus" }, // Sanctuary rain isle!
  { x0: 6224, x1: 6400, y: 208, biome: "lotus" },

  // ACT V: Twilight Ruin Terrace (6400..8000)
  { x0: 6400, x1: 7040, y: 208, biome: "ruins" },
  // Ruin moat chasm 7040..7296 (crumbling bridge + moving lift)
  { x0: 7296, x1: 7808, y: 192, biome: "ruins" },
  { x0: 7808, x1: 8000, y: 208, biome: "ruins" },

  // ACT VI: Moonlit Wishing Shrine (8000..9600)
  { x0: 8000, x1: 8320, y: 208, biome: "shrine" },
  // Calm starlight mirror lake 8320..8752
  { x0: 8752, x1: WORLD_WIDTH, y: 192, biome: "shrine" },
];

// Water bodies: shallow wading brooks & deep reflective swim ponds.
export const WATER_ZONES = [
  { x0: 352, x1: 544, surfaceY: 214, mode: "shallow", style: "blue", stones: [384, 432, 480], boatX: 422, koi: false },
  { x0: 2704, x1: 3008, surfaceY: 222, mode: "deep", style: "blue", stones: [], boatX: null, koi: true, waterfallX: 2756 },
  { x0: 3824, x1: 4208, surfaceY: 214, mode: "deep", style: "jade", stones: [3864, 4136], boatX: 4010, koi: true },
  { x0: 5056, x1: 5552, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 5280, koi: true },
  { x0: 5728, x1: 6224, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 5980, koi: true },
  { x0: 8320, x1: 8752, surfaceY: 214, mode: "deep", style: "moon", stones: [8356, 8688], boatX: 8512, koi: true },
];

// Elevated floating moss ledges & highroad exploration alcoves (one-way pass-through, S+Space drops!).
export const STATIC_PLATFORMS = [
  // Meadow rise & Letter 02 overlook
  { x: 928, y: 168, w: 64, style: "moss" },
  { x: 1196, y: 168, w: 64, style: "moss" }, // Letter 02
  { x: 1412, y: 150, w: 48, style: "moss" }, // High wild poppy spot
  // Cliffside high windmill route for Letter 03
  { x: 1852, y: 156, w: 48, style: "moss" },
  { x: 1924, y: 130, w: 48, style: "moss" },
  { x: 1990, y: 122, w: 64, style: "moss" }, // Letter 03
  { x: 2512, y: 152, w: 48, style: "moss" }, // Above gust ridge
  // Bamboo upper canopy path for Letter 05
  { x: 3424, y: 166, w: 48, style: "moss" },
  { x: 3536, y: 138, w: 48, style: "moss" },
  { x: 3696, y: 116, w: 64, style: "moss" }, // Letter 05
  { x: 4512, y: 170, w: 64, style: "moss" }, // Letter 06 alcove
  // Wisteria lotus pond piers
  { x: 5204, y: 160, w: 64, style: "moss" }, // Scenic rain overlook
  { x: 5762, y: 158, w: 64, style: "moss" }, // Letter 07 (unlocked right after c-rain willow gift!)
  { x: 6024, y: 140, w: 64, style: "moss" }, // Letter 08
  // Twilight ruin upper route for Letters 09 & 10
  { x: 6852, y: 152, w: 64, style: "moss" }, // Letter 09
  { x: 7132, y: 168, w: 48, style: "moss" },
  { x: 7376, y: 150, w: 48, style: "moss" }, // Crystal 1 spot
  { x: 7500, y: 126, w: 48, style: "moss" },
  { x: 7598, y: 122, w: 64, style: "moss" }, // Letter 10
  { x: 7718, y: 148, w: 48, style: "moss" }, // Crystal 2 spot
  // Starlight lake floating moss stone for Letter 11
  { x: 8460, y: 154, w: 64, style: "moss" }, // Letter 11
];

// Moving timber log rafts / stone lifts (player inherits raft horizontal momentum on jump!).
export const MOVING_PLATFORMS = [
  { id: "m1", x0: 2232, x1: 2360, y0: 192, y1: 192, w: 48, speed: 0.62, phase: 0.0, style: "raft" },
  { id: "m2", x0: 2800, x1: 2912, y0: 166, y1: 144, w: 48, speed: 0.56, phase: 1.1, style: "raft" },
  { id: "m3", x0: 3918, x1: 4070, y0: 204, y1: 204, w: 48, speed: 0.54, phase: 0.4, style: "raft" },
  { id: "m4", x0: 5832, x1: 5952, y0: 184, y1: 150, w: 48, speed: 0.58, phase: 2.0, style: "raft" },
  { id: "m5", x0: 7076, x1: 7196, y0: 188, y1: 162, w: 48, speed: 0.68, phase: 0.7, style: "raft" },
  { id: "m6", x0: 8396, x1: 8620, y0: 202, y1: 202, w: 48, speed: 0.5, phase: 1.4, style: "raft" },
];

// Crumbling mossy wooden bridges (shake 0.48s, drop, respawn 2.6s).
export const CRUMBLING_BRIDGES = [
  { x: 2184, y: 196, w: 32 },
  { x: 2392, y: 192, w: 40 },
  { x: 2716, y: 192, w: 48 },
  { x: 2804, y: 144, w: 48 }, // Below Letter 04
  { x: 2936, y: 192, w: 48 },
  { x: 7048, y: 204, w: 32 },
  { x: 7244, y: 192, w: 32 },
];

// Dipping lotus lilypads floating calmly across broad ponds.
export const LILYPADS = [
  { x: 5088, y: 206 },
  { x: 5152, y: 206 },
  { x: 5220, y: 206 },
  { x: 5288, y: 206 },
  { x: 5364, y: 206 },
  { x: 5444, y: 206 },
  { x: 5500, y: 206 },
  { x: 5756, y: 206 },
  { x: 5832, y: 206 },
  { x: 5916, y: 206 },
  { x: 6012, y: 206 },
  { x: 6096, y: 206 },
  { x: 6168, y: 206 },
  { x: 8368, y: 206 },
  { x: 8588, y: 206 },
];

// Bouncy red mushroom spring caps (~80px launch!).
export const MUSHROOMS = [
  { x: 816, y: 195 },
  { x: 1812, y: 179 },
  { x: 1948, y: 195 },
  { x: 3340, y: 195 },
  { x: 4380, y: 179 },
  { x: 5624, y: 179 },
  { x: 5668, y: 179 },
  { x: 6692, y: 195 },
  { x: 7440, y: 179 },
  { x: 8184, y: 195 },
];

// Fair bramble thorn patches spread comfortably across 9600px.
export const THORNS = [
  { x: 716, y: 192, count: 2 },
  { x: 1368, y: 176, count: 2 },
  { x: 1996, y: 192, count: 3 },
  { x: 2636, y: 176, count: 2 },
  { x: 3488, y: 192, count: 2 },
  { x: 3748, y: 192, count: 2 },
  { x: 4464, y: 176, count: 2 },
  { x: 4684, y: 176, count: 2 },
  { x: 4916, y: 192, count: 2 },
  { x: 6272, y: 192, count: 2 },
  { x: 6564, y: 192, count: 2 },
  { x: 6964, y: 192, count: 2 },
  { x: 7348, y: 176, count: 2 },
  { x: 7740, y: 176, count: 2 },
  { x: 8112, y: 192, count: 2 },
];

// 8 Stone Lantern Checkpoints (counting toward 100% completion AND Letter 09 unlock!).
export const LANTERNS = [
  { id: "l-meadow-1", x: 576, y: 208, lit: true },
  { id: "l-cliff-1", x: 1656, y: 192, lit: false },
  { id: "l-cliff-2", x: 2472, y: 192, lit: false },
  { id: "l-bamboo-1", x: 3260, y: 208, lit: false },
  { id: "l-lotus-1", x: 4844, y: 208, lit: false },
  { id: "l-lotus-2", x: 5576, y: 192, lit: false },
  { id: "l-ruins-1", x: 6456, y: 208, lit: false },
  { id: "l-shrine-1", x: 8256, y: 208, lit: false },
];

// Signature scenic landmarks spaced generously across 20 screens!
export const LANDMARKS = [
  // Meadow
  { type: "sakura", x: 16, y: 208 },
  { type: "mailbox", x: 134, y: 208 },
  { type: "windmill", x: 616, y: 208 },
  { type: "torii", x: 1084, y: 192 },
  { type: "sakura", x: 1468, y: 192 },
  // Cliffside
  { type: "windmill", x: 1684, y: 192 },
  { type: "ruin_arch", x: 2496, y: 192 },
  { type: "windmill", x: 3048, y: 192 },
  // Bamboo Grove
  { type: "bamboo", x: 3296, y: 208 },
  { type: "bamboo", x: 3576, y: 208 },
  { type: "torii", x: 3680, y: 208 },
  { type: "bamboo", x: 4256, y: 192 },
  { type: "torii", x: 4512, y: 192 },
  { type: "bamboo", x: 4684, y: 192 },
  // Wisteria Lotus Pond
  { type: "willow", x: 4880, y: 208 },
  { type: "willow", x: 5542, y: 192 },
  { type: "willow", x: 6232, y: 208 },
  // Twilight Ruins
  { type: "ruin_arch", x: 6604, y: 208 },
  { type: "ruin_arch", x: 6812, y: 208 },
  { type: "ruin_arch", x: 7560, y: 192 },
  { type: "sakura", x: 7832, y: 208 },
  // Moonlit Shrine Climax
  { type: "shrine_arch", x: 8820, y: 192 },
  { type: "wishing_tree", x: 9280, y: 192 },
];

// Decorative wildflowers, lotus blooms, reeds, glowing night blossoms, benches & fallen petals.
export const SCATTER = [
  [52, 208, "flower", 0], [108, 208, "flower", 1], [220, 208, "flower", 2], [656, 208, "flower", 0],
  [704, 208, "flower", 1], [892, 208, "flower", 3], [1052, 192, "flower", 0], [1148, 192, "flower", 2],
  [1316, 192, "flower", 1], [1512, 192, "flower", 0], [176, 208, "petals", 0], [1484, 192, "petals", 1],
  [1628, 192, "flower", 2], [1756, 192, "flower", 0], [2096, 208, "flower", 3], [2540, 192, "flower", 1],
  [3116, 192, "flower", 2],
  [3228, 208, "reed", 0], [3420, 208, "bench", 0], [3802, 208, "reed", 0], [4220, 192, "reed", 0],
  [4456, 192, "petals", 0], [4744, 192, "flower", 3],
  [4992, 208, "reed", 0], [5140, 212, "lotus", 0], [5340, 212, "lotus", 0], [5490, 212, "lotus", 0],
  [5606, 192, "bench", 0], [5820, 212, "lotus", 0], [6020, 212, "lotus", 0], [6192, 212, "lotus", 0],
  [6340, 208, "petals", 1],
  [6512, 208, "nightflower", 0], [6736, 208, "nightflower", 1], [6924, 208, "nightflower", 0],
  [7324, 192, "nightflower", 1], [7484, 192, "nightflower", 0], [7772, 192, "nightflower", 1],
  [7912, 208, "petals", 0],
  [8044, 208, "nightflower", 0], [8212, 208, "nightflower", 1], [8420, 212, "lotus", 0],
  [8790, 192, "nightflower", 0], [9012, 192, "nightflower", 1], [9120, 192, "petals", 0],
  [9200, 192, "petals", 1], [9312, 192, "petals", 0], [9424, 192, "nightflower", 0],
];

// Shy hopping bunnies scattered across dry ground (press E to befriend & earn Bunny Ribbon Charm!).
export const INITIAL_BUNNIES = [
  { x: 644, y: 208, homeX: 644, dir: 1 },
  { x: 1268, y: 192, homeX: 1268, dir: -1 },
  { x: 1756, y: 192, homeX: 1756, dir: 1 },
  { x: 4432, y: 192, homeX: 4432, dir: -1 },
  { x: 5620, y: 192, homeX: 5620, dir: 1 },
  { x: 7864, y: 208, homeX: 7864, dir: -1 },
  { x: 9024, y: 192, homeX: 9024, dir: 1 },
];

// Trigger position for the Moonlit Wishing Tree Prom-posal / Proposal cutscene (separate from 100%!).
export const SHRINE_FINALE_X = 9160;

// Act II Cliffside Gust-Tunnel (crouch S behind stone windbreak walls when gusts blow west!).
export const GUST_ZONE = { x0: 2448, x1: 2700 };
export const WINDBREAK_WALLS = [
  { x: 2514, y: 160, w: 24, h: 32 },
  { x: 2594, y: 160, w: 24, h: 32 },
];

// Act III Bamboo Grove: 3 Iron Wind-Bells -> unlocks Letter 05 & triggers Firefly Chase across Jade Pool!
export const WIND_BELLS = [
  { id: "b1", x: 3392, y: 148, note: 0 },
  { id: "b2", x: 3532, y: 120, note: 1 },
  { id: "b3", x: 3748, y: 98, note: 2 },
];
export const FIREFLY_CHASE = {
  startX: 3748,
  startY: 146,
  targetX: 4224,
  targetY: 164,
  duration: 9.2,
};

// Sleepy Giant Calico Cat guarding the bonus note & Secret I (Firefly Parade!) near Bamboo exit.
export const GIANT_CAT = { x: 4220, y: 192, wokeX: 4296 };

// Act IV Wisteria Lotus Pond interactive rainstorm zone (auto red umbrella!).
export const RAIN_ZONE = { x0: 4816, x1: 6380 };

// 4 Polaroid Photo Shrine placeholders spread nicely across the valley.
export const POLAROID_PICKUPS = [
  { id: "p1", x: 1126, y: 160, title: "PHOTO 01 - FIRST STOP", caption: "Placeholder frame. Drop your first real photo here later.", fileHint: "assets/photos/photo_01.png" },
  { id: "p2", x: 2612, y: 136, title: "PHOTO 02 - WINDY RIDGE", caption: "Placeholder frame. Swap in a candid outdoor photo later.", fileHint: "assets/photos/photo_02.png" },
  { id: "p3", x: 5692, y: 158, title: "PHOTO 03 - RAINY POND", caption: "Placeholder frame. Fits an evening or sunset photo nicely.", fileHint: "assets/photos/photo_03.png" },
  { id: "p4", x: 7536, y: 130, title: "PHOTO 04 - ALMOST THERE", caption: "Placeholder frame. One favorite memory before the tree.", fileHint: "assets/photos/photo_04.png" },
];

// Collectible Task Items to unlock Letters 02 & 10!
export const TASK_ITEMS = [
  // 3 Scarlet Wild-Poppies in Act I Meadow (unlocks Letter 02!)
  { id: "pop-1", kind: "poppy", x: 268, y: 196, label: "Wild Poppy 1/3" },
  { id: "pop-2", kind: "poppy", x: 874, y: 194, label: "Wild Poppy 2/3" },
  { id: "pop-3", kind: "poppy", x: 1432, y: 138, label: "Wild Poppy 3/3" },
  // 2 Dusk Dew Crystals in Act V High Ruins (unlocks Letter 10!)
  { id: "cry-1", kind: "crystal", x: 7396, y: 136, label: "Dusk Crystal 1/2" },
  { id: "cry-2", kind: "crystal", x: 7736, y: 134, label: "Dusk Crystal 2/2" },
];

// Rare brief Companion NPC cameos (2 of them gift key charm items unlocking Letters 07 & 11!).
export const COMPANION_CAMEOS = [
  { id: "c-meadow", triggerX: 468, x: 612, y: 208, duration: 5.8, pose: "wave", exitDir: 1, whisper: "Over here! Gather 3 poppies around the meadow to open note 02." },
  { id: "c-gust", triggerX: 2418, x: 2494, y: 192, duration: 6.2, pose: "crouch", exitDir: 1, whisper: "Hold S behind the stone walls when the ridge wind whistles." },
  { id: "c-bamboo", triggerX: 3250, x: 3366, y: 208, duration: 5.8, pose: "wave", exitDir: 1, whisper: "Ring all 3 iron bells overhead and chase the golden swarm across Jade Pool." },
  { id: "c-rain", triggerX: 5470, x: 5570, y: 192, duration: 7.5, pose: "rain_umbrella", exitDir: 1, giftItem: "umbrella_charm", whisper: "Still raining like that evening by the chai shop. Take this umbrella charm (unlocks Note 07)." },
  { id: "c-ruins", triggerX: 7820, x: 7924, y: 208, duration: 6.8, pose: "nervous_rub", exitDir: 1, giftItem: "wishing_ribbon", whisper: "Take this Wishing Ribbon for Note 11 ahead. See you under the tree." },
];

// Physical branching path tracker (Highroad vs Waterside, zero quiz modals!).
export const ROUTE_ZONES = [
  { route: "highroad", x0: 1840, x1: 2080, maxY: 162 },
  { route: "highroad", x0: 3420, x1: 3780, maxY: 148 },
  { route: "highroad", x0: 7360, x1: 7780, maxY: 156 },
  { route: "waterside", x0: 3824, x1: 4208, minY: 200 },
  { route: "waterside", x0: 5056, x1: 6224, minY: 196 },
];

// Tiny emerald frogs resting on Lotus Pond lilypads (crouch calmly for Secret II!).
export const FROG_PAD_INDICES = [0, 3, 6, 9, 12];

// Grounded muddy bank patches (mud sticks & slows slightly; water & waterfall wash clean!).
export const MUD_ZONES = [
  { x0: 300, x1: 350, y: 208 },
  { x0: 546, x1: 570, y: 208 },
  { x0: 2020, x1: 2140, y: 208 },
  { x0: 3756, x1: 3822, y: 208 },
  { x0: 4988, x1: 5054, y: 208 },
  { x0: 5560, x1: 5718, y: 192 },
  { x0: 6232, x1: 6348, y: 208 },
  { x0: 6884, x1: 6956, y: 208 },
];

// Reflective shallow ground puddles (concentric ripple arcs on step & rain!).
export const PUDDLE_SPOTS = [
  { x: 868, y: 208, w: 30 },
  { x: 1720, y: 192, w: 26 },
  { x: 3452, y: 208, w: 28 },
  { x: 4896, y: 208, w: 32 },
  { x: 5616, y: 192, w: 30 },
  { x: 6312, y: 208, w: 28 },
  { x: 6660, y: 208, w: 28 },
  { x: 7640, y: 192, w: 26 },
];

// Stone-surfaced spans (crisp tap footsteps, tighter braking, muddy prints stand out).
export const STONE_ZONES = [
  { x0: 3200, x1: 3748 },
  { x0: 6400, x1: 7040 },
  { x0: 7296, x1: 7808 },
  { x0: 8752, x1: WORLD_WIDTH },
];

// Act II waterfall mist zone (rinses mud off quickly AND unlocks Letter 04 seal!).
export const WATERFALL_MIST = { x0: 2736, x1: 2824, y0: 148, y1: 232 };

// Perched tiny pixel finches/sparrows on landmarks (crouch S keeps them calm; sprint flushes them!).
export const PERCHED_BIRDS = [
  { id: "pb-mail", x: 146, y: 180, color: "gold" },
  { id: "pb-torii1", x: 1110, y: 112, color: "sakura" },
  { id: "pb-ruin1", x: 2524, y: 114, color: "blue" },
  { id: "pb-torii2", x: 3706, y: 128, color: "gold" },
  { id: "pb-arch1", x: 6632, y: 130, color: "blue" },
  { id: "pb-arch2", x: 7588, y: 114, color: "sakura" },
  { id: "pb-shrine", x: 8848, y: 102, color: "gold" },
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
