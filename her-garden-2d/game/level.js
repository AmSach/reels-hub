// Hand-crafted 5760px (12-screen) 6-biome level geometry, water ponds, thorns,
// moving timber rafts, crumbling plank bridges, mushrooms, waterfalls & checkpoints.
//
// Reachability contract (player physics):
//   Single jump: peak ~46px, horizontal ~85px
//   Air petal-twirl double jump: peak ~80px, horizontal ~140px
//   Red mushroom bounce: peak ~79px (+ double-jump -> ~112px)

import { WORLD_WIDTH } from "./story_pack.js";

export const GROUND_BASE = 208;

// Solid cliff/ground spans (y is top grass lip; anything outside these spans is either a water pond or open canyon gap!).
export const TERRAIN_SPANS = [
  // ACT I: Sunlit Poppy Meadow (0..960)
  { x0: 0, x1: 208, y: 208, biome: "meadow" },
  // Brook 1: 208..336 (shallow wading brook w/ stepping stones)
  { x0: 336, x1: 608, y: 208, biome: "meadow" },
  { x0: 608, x1: 960, y: 192, biome: "meadow" }, // Gentle rise terrace

  // ACT II: Windmill Aqueduct & Cliffside (960..1920)
  { x0: 960, x1: 1136, y: 192, biome: "cliffside" },
  // Thorn valley + mushroom ledge gap (1136..1296): mossy stepping ledge & high letter above
  { x0: 1136, x1: 1296, y: 208, biome: "cliffside" },
  // Canyon drop 1296..1472 crossed via crumbling bridges!
  { x0: 1472, x1: 1616, y: 192, biome: "cliffside" },
  // Waterfall gorge 1616..1808 crossed via crumbling span + moving raft!
  { x0: 1808, x1: 1920, y: 192, biome: "cliffside" },

  // ACT III: Bamboo Lantern Grove (1920..2880)
  { x0: 1920, x1: 2304, y: 208, biome: "bamboo" },
  // Deep jade swimming pool 2304..2528 with stepping rafts & bamboo backdrop
  { x0: 2528, x1: 2880, y: 192, biome: "bamboo" },

  // ACT IV: Wisteria Lotus Pond (2880..3840)
  { x0: 2880, x1: 3040, y: 208, biome: "lotus" },
  // Broad reflective lotus pond 3040..3744 with dipping lilypads, koi & mid island
  { x0: 3344, x1: 3440, y: 192, biome: "lotus" }, // Tiny central sanctuary isle
  { x0: 3744, x1: 3840, y: 208, biome: "lotus" },

  // ACT V: Twilight Ruin Terrace (3840..4800)
  { x0: 3840, x1: 4224, y: 208, biome: "ruins" },
  // Ruin moat chasm 4224..4384 (crumbling bridge + floating moss stone)
  { x0: 4384, x1: 4688, y: 192, biome: "ruins" },
  { x0: 4688, x1: 4800, y: 208, biome: "ruins" },

  // ACT VI: Moonlit Wishing Shrine (4800..5760)
  { x0: 4800, x1: 4992, y: 208, biome: "shrine" },
  // Calm starlight mirror lake 4992..5264 (lilypads + shallow swim)
  { x0: 5264, x1: WORLD_WIDTH, y: 192, biome: "shrine" },
];

// Water bodies: shallow brooks (depth=shallow, wading) and deep swimming ponds (swim buoyancy + koi!).
export const WATER_ZONES = [
  { x0: 208, x1: 336, surfaceY: 214, mode: "shallow", style: "blue", stones: [224, 256, 288], boatX: 254, koi: false },
  { x0: 1616, x1: 1808, surfaceY: 222, mode: "deep", style: "blue", stones: [], boatX: null, koi: true, waterfallX: 1648 },
  { x0: 2304, x1: 2528, surfaceY: 214, mode: "deep", style: "jade", stones: [2336, 2480], boatX: 2410, koi: true },
  { x0: 3040, x1: 3344, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 3180, koi: true },
  { x0: 3440, x1: 3744, surfaceY: 214, mode: "deep", style: "lotus", stones: [], boatX: 3592, koi: true },
  { x0: 4992, x1: 5264, surfaceY: 214, mode: "deep", style: "moon", stones: [5024, 5216], boatX: 5112, koi: true },
];

// Elevated floating moss ledges & stone terraces (one-way pass-through platforms!).
export const STATIC_PLATFORMS = [
  // Meadow rise helper & high breeze alcove
  { x: 560, y: 168, w: 48, style: "moss" },
  { x: 720, y: 170, w: 64, style: "moss" }, // Overlooks Letter 02
  // Cliffside high windmill route for Letter 03
  { x: 1120, y: 156, w: 48, style: "moss" },
  { x: 1188, y: 124, w: 64, style: "moss" }, // Letter 03
  { x: 1504, y: 156, w: 48, style: "moss" },
  // Bamboo upper canopy path for Letter 05
  { x: 2048, y: 166, w: 48, style: "moss" },
  { x: 2116, y: 138, w: 48, style: "moss" },
  { x: 2188, y: 116, w: 64, style: "moss" }, // Letter 05
  { x: 2716, y: 172, w: 64, style: "moss" }, // Letter 06 alcove
  // Wisteria pond mid sanctuary & high arch step
  { x: 3112, y: 160, w: 64, style: "moss" }, // Letter 07 over pond
  { x: 3616, y: 142, w: 64, style: "moss" }, // Letter 08
  // Twilight ruin upper route for Letters 09 & 10
  { x: 4076, y: 152, w: 64, style: "moss" }, // Letter 09
  { x: 4304, y: 170, w: 48, style: "moss" },
  { x: 4512, y: 152, w: 48, style: "moss" },
  { x: 4572, y: 124, w: 64, style: "moss" }, // Letter 10
  // Starlight lake floating moss stone for Letter 11
  { x: 5088, y: 156, w: 64, style: "moss" }, // Letter 11
];

// Moving timber log rafts / stone platforms (player inherits velocity cleanly!).
export const MOVING_PLATFORMS = [
  { id: "m1", x0: 1344, x1: 1416, y0: 192, y1: 192, w: 48, speed: 0.72, phase: 0.0, style: "raft" },
  { id: "m2", x0: 1684, x1: 1756, y0: 168, y1: 146, w: 48, speed: 0.65, phase: 1.1, style: "raft" },
  { id: "m3", x0: 2376, x1: 2452, y0: 204, y1: 204, w: 48, speed: 0.58, phase: 0.4, style: "raft" },
  { id: "m4", x0: 3500, x1: 3580, y0: 184, y1: 154, w: 48, speed: 0.60, phase: 2.0, style: "raft" },
  { id: "m5", x0: 4236, x1: 4284, y0: 188, y1: 162, w: 48, speed: 0.78, phase: 0.7, style: "raft" },
  { id: "m6", x0: 5040, x1: 5180, y0: 202, y1: 202, w: 48, speed: 0.55, phase: 1.4, style: "raft" },
];

// Crumbling mossy wooden bridges (shake 0.48s when stepped on, drop, respawn after 2.6s!).
export const CRUMBLING_BRIDGES = [
  { x: 1300, y: 196, w: 32 },
  { x: 1428, y: 192, w: 32 },
  { x: 1626, y: 192, w: 48 },
  { x: 1688, y: 144, w: 48 }, // Below Letter 04!
  { x: 1762, y: 192, w: 40 },
  { x: 4228, y: 204, w: 32 },
  { x: 4348, y: 192, w: 32 },
];

// Dipping lotus lilypads floating calmly on pond surfaces (depress gently under doll weight).
export const LILYPADS = [
  { x: 3064, y: 206 },
  { x: 3120, y: 206 },
  { x: 3176, y: 206 },
  { x: 3236, y: 206 },
  { x: 3292, y: 206 },
  { x: 3464, y: 206 },
  { x: 3530, y: 206 },
  { x: 3600, y: 206 },
  { x: 3668, y: 206 },
  { x: 3710, y: 206 },
  { x: 5024, y: 206 },
  { x: 5168, y: 206 },
];

// Bouncy red mushroom spring caps (launch height ~79px!).
export const MUSHROOMS = [
  { x: 492, y: 195 },
  { x: 1094, y: 179 },
  { x: 1170, y: 195 },
  { x: 1998, y: 195 },
  { x: 2630, y: 179 },
  { x: 3392, y: 179 },
  { x: 3578, y: 195 }, // Wait sits on water? Put on island below!
  { x: 4018, y: 195 },
  { x: 4464, y: 179 },
  { x: 4908, y: 195 },
];
// Ensure mushroom 3578 rests neatly on the central lotus sanctuary stone/raft instead of thin air.
MUSHROOMS[6].x = 3416;
MUSHROOMS[6].y = 179;

// Bramble thorn patches (fair, telegraphed crimson spikes with generous jump arcs!).
// Note: each unit is 16px wide on ground level; inner hitbox shrinks 3px on each side.
export const THORNS = [
  // Meadow intro single tuft (teaches thorn jump safely right after mailbox & brook!)
  { x: 448, y: 192, count: 2 },
  { x: 842, y: 176, count: 2 },
  // Cliffside thorn valley
  { x: 1196, y: 192, count: 3 },
  { x: 1564, y: 176, count: 2 },
  // Bamboo grove briars
  { x: 2088, y: 192, count: 2 },
  { x: 2254, y: 192, count: 2 },
  { x: 2684, y: 176, count: 2 },
  { x: 2796, y: 176, count: 2 },
  // Lotus pond banks
  { x: 2954, y: 192, count: 2 },
  { x: 3772, y: 192, count: 2 },
  // Twilight ruin briar defenses
  { x: 3934, y: 192, count: 2 },
  { x: 4166, y: 192, count: 2 },
  { x: 4422, y: 176, count: 2 },
  { x: 4618, y: 176, count: 2 },
  // Shrine final breath (single respectful tuft before calm starlight lake!)
  { x: 4862, y: 192, count: 2 },
];

// 8 Stone Lantern Checkpoints (lighting refills 3 petal-hearts & saves respawn point!).
export const LANTERNS = [
  { id: "l-meadow-1", x: 356, y: 208, lit: true },
  { id: "l-cliff-1", x: 992, y: 192, lit: false },
  { id: "l-cliff-2", x: 1488, y: 192, lit: false },
  { id: "l-bamboo-1", x: 1952, y: 208, lit: false },
  { id: "l-lotus-1", x: 2908, y: 208, lit: false },
  { id: "l-lotus-2", x: 3364, y: 192, lit: false },
  { id: "l-ruins-1", x: 3872, y: 208, lit: false },
  { id: "l-shrine-1", x: 4956, y: 208, lit: false },
];

// Signature props placed across the 6 biomes so every screen feels distinct and alive!
export const LANDMARKS = [
  // Meadow
  { type: "sakura", x: 14, y: 208 },
  { type: "mailbox", x: 106, y: 208 },
  { type: "windmill", x: 348, y: 208 },
  { type: "torii", x: 642, y: 192 },
  { type: "sakura", x: 868, y: 192 },
  // Cliffside
  { type: "windmill", x: 1012, y: 192 },
  { type: "ruin_arch", x: 1500, y: 192 },
  { type: "windmill", x: 1832, y: 192 },
  // Bamboo Grove
  { type: "bamboo", x: 1978, y: 208 },
  { type: "bamboo", x: 2140, y: 208 },
  { type: "torii", x: 2208, y: 208 },
  { type: "bamboo", x: 2548, y: 192 },
  { type: "torii", x: 2722, y: 192 },
  { type: "bamboo", x: 2808, y: 192 },
  // Wisteria Lotus Pond
  { type: "willow", x: 2920, y: 208 },
  { type: "willow", x: 3334, y: 192 },
  { type: "willow", x: 3748, y: 208 },
  // Twilight Ruins
  { type: "ruin_arch", x: 3964, y: 208 },
  { type: "ruin_arch", x: 4070, y: 208 },
  { type: "ruin_arch", x: 4544, y: 192 },
  { type: "sakura", x: 4700, y: 208 },
  // Moonlit Shrine Climax
  { type: "shrine_arch", x: 5312, y: 192 },
  { type: "wishing_tree", x: 5518, y: 192 },
];

// Decorative wildflowers, lotus blooms, reeds, glowing night blossoms, benches & fallen petals.
export const SCATTER = [
  // Meadow poppies/daisies
  [42, 208, "flower", 0], [80, 208, "flower", 1], [164, 208, "flower", 2], [392, 208, "flower", 0],
  [424, 208, "flower", 1], [540, 208, "flower", 3], [620, 192, "flower", 0], [688, 192, "flower", 2],
  [796, 192, "flower", 1], [916, 192, "flower", 0], [82, 208, "petals", 0], [898, 192, "petals", 1],
  // Cliffside
  [974, 192, "flower", 2], [1062, 192, "flower", 0], [1258, 208, "flower", 3], [1534, 192, "flower", 1],
  [1878, 192, "flower", 2],
  // Bamboo
  [1932, 208, "reed", 0], [2050, 208, "bench", 0], [2290, 208, "reed", 0], [2534, 192, "reed", 0],
  [2680, 192, "petals", 0], [2850, 192, "flower", 3],
  // Lotus Pond
  [2998, 208, "reed", 0], [3094, 212, "lotus", 0], [3210, 212, "lotus", 0], [3314, 212, "lotus", 0],
  [3380, 192, "bench", 0], [3498, 212, "lotus", 0], [3634, 212, "lotus", 0], [3728, 212, "lotus", 0],
  [3808, 208, "petals", 1],
  // Twilight Ruins
  [3908, 208, "nightflower", 0], [4044, 208, "nightflower", 1], [4142, 208, "nightflower", 0],
  [4400, 192, "nightflower", 1], [4496, 192, "nightflower", 0], [4664, 192, "nightflower", 1],
  [4742, 208, "petals", 0],
  // Moonlit Shrine
  [4828, 208, "nightflower", 0], [4938, 208, "nightflower", 1], [5060, 212, "lotus", 0],
  [5290, 192, "nightflower", 0], [5432, 192, "nightflower", 1], [5490, 192, "petals", 0],
  [5540, 192, "petals", 1], [5590, 192, "petals", 0], [5638, 192, "nightflower", 0],
];

// Shy hopping bunnies scattered across dry meadows and shrines.
export const INITIAL_BUNNIES = [
  { x: 396, y: 208, homeX: 396, dir: 1 },
  { x: 760, y: 192, homeX: 760, dir: -1 },
  { x: 1054, y: 192, homeX: 1054, dir: 1 },
  { x: 2666, y: 192, homeX: 2666, dir: -1 },
  { x: 3392, y: 192, homeX: 3392, dir: 1 },
  { x: 4722, y: 208, homeX: 4722, dir: -1 },
  { x: 5424, y: 192, homeX: 5424, dir: 1 },
];

// Trigger position for the Moonlit Wishing Tree climax cutscene.
export const SHRINE_FINALE_X = 5436;

// Act II Cliffside Gust-Tunnel (crouch S behind stone windbreak walls when gusts blow west!).
export const GUST_ZONE = { x0: 1472, x1: 1620 };
export const WINDBREAK_WALLS = [
  { x: 1502, y: 160, w: 24, h: 32 },
  { x: 1556, y: 160, w: 24, h: 32 },
];

// Act III Bamboo Grove: 3 Iron Wind-Bells -> triggers the Firefly Chase across Jade Pool!
export const WIND_BELLS = [
  { id: "b1", x: 2016, y: 148, note: 0 },
  { id: "b2", x: 2116, y: 120, note: 1 },
  { id: "b3", x: 2242, y: 98, note: 2 },
];
export const FIREFLY_CHASE = {
  startX: 2232,
  startY: 146,
  targetX: 2536,
  targetY: 164,
  duration: 7.4,
};

// Sleepy Giant Calico Cat guarding the bonus note near Bamboo Jade Pool exit.
export const GIANT_CAT = { x: 2534, y: 192, wokeX: 2574 };

// Act IV Wisteria Lotus Pond Interactive Rainstorm Zone (red umbrella pops open!).
export const RAIN_ZONE = { x0: 2888, x1: 3824 };

// 4 Polaroid Photo Shrine placeholders (real photos pixelized & slotted in later!).
export const POLAROID_PICKUPS = [
  { id: "p1", x: 678, y: 160, title: "PHOTO 01 - FIRST STOP", caption: "Placeholder frame. Drop your first real photo here later.", fileHint: "assets/photos/photo_01.png" },
  { id: "p2", x: 1568, y: 136, title: "PHOTO 02 - WINDY RIDGE", caption: "Placeholder frame. Swap in a candid outdoor photo later.", fileHint: "assets/photos/photo_02.png" },
  { id: "p3", x: 3424, y: 160, title: "PHOTO 03 - RAINY POND", caption: "Placeholder frame. Fits an evening or sunset photo nicely.", fileHint: "assets/photos/photo_03.png" },
  { id: "p4", x: 4532, y: 130, title: "PHOTO 04 - ALMOST THERE", caption: "Placeholder frame. One favorite memory before the tree.", fileHint: "assets/photos/photo_04.png" },
];

// Rare brief Companion NPC cameos (5 fleeting story beats across the 6 biomes, NEVER constantly follows!).
// Placed cleanly beside props (zero overlap with windbreak stones or thorns).
export const COMPANION_CAMEOS = [
  { id: "c-meadow", triggerX: 290, x: 378, y: 208, duration: 5.5, pose: "wave", exitDir: 1, whisper: "Over here! Twelve envelopes left along the valley." },
  { id: "c-gust", triggerX: 1445, x: 1492, y: 192, duration: 6.0, pose: "crouch", exitDir: 1, whisper: "Crouch with S behind the stones when the ridge wind whistles." },
  { id: "c-bamboo", triggerX: 1940, x: 2032, y: 208, duration: 5.6, pose: "wave", exitDir: 1, whisper: "Three wind-bells up in the bamboo. Ring all three and chase the glow." },
  { id: "c-rain", triggerX: 3290, x: 3356, y: 192, duration: 6.5, pose: "rain_umbrella", exitDir: 1, whisper: "Still raining like that evening by the chai shop. Catch your breath." },
  { id: "c-ruins", triggerX: 4680, x: 4756, y: 208, duration: 5.8, pose: "nervous_rub", exitDir: 1, whisper: "Okay, I'm a little nervous for the tree ahead. See you there." },
];

// Physical branching path tracker (Highroad vs Waterside, zero modal quiz buttons).
export const ROUTE_ZONES = [
  { route: "highroad", x0: 1080, x1: 1280, maxY: 162 },
  { route: "highroad", x0: 2040, x1: 2260, maxY: 148 },
  { route: "highroad", x0: 4480, x1: 4650, maxY: 156 },
  { route: "waterside", x0: 2304, x1: 2528, minY: 200 },
  { route: "waterside", x0: 3040, x1: 3744, minY: 196 },
];

// Tiny emerald frogs resting on specific Lotus Pond lilypads!
export const FROG_PAD_INDICES = [0, 2, 5, 8, 10];

// RDR2-style world micro-details: muddy bank patches (mud sticks & slows slightly; water washes clean!),
// reflective surface rain puddles, stone vs grass regions, waterfall mist wash zone, and perched birds.
export const MUD_ZONES = [
  { x0: 176, x1: 206, y: 208 }, // Damp bank entering Meadow Brook
  { x0: 338, x1: 354, y: 208 }, // Damp bank leaving Meadow Brook
  { x0: 1206, x1: 1280, y: 208 }, // Cliffside damp gully before canyon
  { x0: 2248, x1: 2302, y: 208 }, // Soft clay bank beside Jade Pool
  { x0: 2978, x1: 3038, y: 208 }, // Rainy mud approaching Lotus Pond
  { x0: 3350, x1: 3432, y: 192 }, // Rain-soaked central sanctuary soil
  { x0: 3748, x1: 3826, y: 208 }, // Wet clay leaving Lotus Pond
  { x0: 4118, x1: 4172, y: 208 }, // Rainy hollow in Twilight Ruins
];

// Reflective shallow puddles on solid ground (ripple on step, kick droplets, rinse tiny specks of mud).
export const PUDDLE_SPOTS = [
  { x: 526, y: 208, w: 28 },
  { x: 1030, y: 192, w: 24 },
  { x: 2046, y: 208, w: 26 },
  { x: 2928, y: 208, w: 30 },
  { x: 3386, y: 192, w: 28 },
  { x: 3768, y: 208, w: 32 },
  { x: 3982, y: 208, w: 26 },
  { x: 4588, y: 192, w: 24 },
];

// Stone-surfaced spans (crisp tap footsteps, tighter braking, muddy prints show clearly!).
export const STONE_ZONES = [
  { x0: 1920, x1: 2236 },
  { x0: 3840, x1: 4224 },
  { x0: 4384, x1: 4688 },
  { x0: 5264, x1: WORLD_WIDTH },
];

// Act II waterfall mist zone (rinses mud off quickly and gently mists Poppy!).
export const WATERFALL_MIST = { x0: 1626, x1: 1700, y0: 150, y1: 230 };

// Perched tiny pixel birds (stay calm if you crouch-creep S; flush upward if you run near!).
export const PERCHED_BIRDS = [
  { id: "pb-mail", x: 118, y: 180, color: "gold" },
  { id: "pb-torii1", x: 668, y: 112, color: "sakura" },
  { id: "pb-ruin1", x: 1528, y: 114, color: "blue" },
  { id: "pb-torii2", x: 2234, y: 128, color: "gold" },
  { id: "pb-arch1", x: 3992, y: 130, color: "blue" },
  { id: "pb-arch2", x: 4574, y: 114, color: "sakura" },
  { id: "pb-shrine", x: 5340, y: 102, color: "gold" },
];

export function mudZoneAt(x, y) {
  for (const mz of MUD_ZONES) {
    if (x >= mz.x0 && x <= mz.x1 && Math.abs(y - mz.y) <= 10) {
      return mz;
    }
  }
  return null;
}

export function puddleAt(x, y) {
  for (const pd of PUDDLE_SPOTS) {
    if (x >= pd.x && x <= pd.x + pd.w && Math.abs(y - pd.y) <= 8) {
      return pd;
    }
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
    if (x >= span.x0 && x < span.x1) {
      return span.y;
    }
  }
  return null;
}

export function waterZoneAt(x) {
  for (const wz of WATER_ZONES) {
    if (x >= wz.x0 && x < wz.x1) {
      return wz;
    }
  }
  return null;
}
