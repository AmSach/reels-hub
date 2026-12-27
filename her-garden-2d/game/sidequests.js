// Modular Sidequests & Interactive World Toys for Poppy's Garden (14400px, 8 Biomes).
// 6 complete sidequests + 10+ cozy reusable toys (shakeable apple trees, tea stalls,
// stackable cairns, wishing well, brass spyglass vistas, 4-mood music-box gramophone,
// firefly release jars, koi feeding / stone skipping, signposts, Forever Pier launcher).

export const SIDEQUEST_CATALOG = [
  {
    id: "sq-mail",
    title: "R.'s Trail Notes",
    goal: "Find 3 trail notes along Meadow & Cliffside and drop them at the Mailbox.",
    rewardLabel: "Golden Wax Stamp",
  },
  {
    id: "sq-cider",
    title: "Orchard Harvest",
    goal: "Shake 4 apples from the orchard trees and take them to the cider cart.",
    rewardLabel: "Warm Apple Cider",
  },
  {
    id: "sq-tea",
    title: "Cat's Midnight Tea",
    goal: "Grab 3 mint leaves, make tea at the bamboo stall, and bring a cup to the big cat.",
    rewardLabel: "Cat's Brass Bell",
  },
  {
    id: "sq-chimes",
    title: "Four Echo Pedestals",
    goal: "Wake all 4 brass echo pedestals across the Glasshouse and Twilight Ruins.",
    rewardLabel: "Nightingale Charm",
  },
  {
    id: "sq-fish",
    title: "Stone Skipper",
    goal: "Skip pebbles or feed koi across 3 pond spots [E near water edge].",
    rewardLabel: "Paper Boat",
  },
  {
    id: "sq-lanterns",
    title: "Wish Keeper",
    goal: "Gather 3 golden Wish Ribbons or launch 3 sky lanterns at the Forever Pier.",
    rewardLabel: "Stargazer Ribbon",
  },
];

// 3 gentle natural story gates framed as warm notes from R. (never cold walls!).
export const WORLD_GATES = [
  {
    id: "gate-bamboo",
    x: 5384,
    y: 208,
    title: "BAMBOO GATE",
    hint: "R.'s note: Drop my 3 trail notes at the mailbox or grab cider first.",
  },
  {
    id: "gate-ruins",
    x: 11198,
    y: 192,
    title: "TWILIGHT ARCH",
    hint: "R.'s note: Wake both Glasshouse echo chimes or share tea with the sleepy cat first.",
  },
  {
    id: "gate-shrine",
    x: 14696,
    y: 192,
    title: "WISHING PATH",
    hint: "R.'s note: Read a few more notes before you head up to the tree.",
  },
];

// Sidequest pickup nodes (all verified grounded by test_huge_world.mjs!).
export const SIDEQUEST_PICKUPS = [
  // R.'s Trail Notes (Act I + Act II)
  { id: "pc-1", kind: "postcard", x: 892, y: 192, label: "R.'s Trail Note 1/3", noteLine: "Trail Note 1: Left two kites up on Windmill Ridge if the breeze holds." },
  { id: "pc-2", kind: "postcard", x: 1712, y: 176, label: "R.'s Trail Note 2/3", noteLine: "Trail Note 2: Take the canyon bridge slow. I'm not fishing you out of there." },
  { id: "pc-3", kind: "postcard", x: 2920, y: 176, label: "R.'s Trail Note 3/3", noteLine: "Trail Note 3: The orchard granny promised us hot cider past the gorge." },
  // Mint leaves for Cat's Midnight Tea (Act IV Bamboo)
  { id: "mt-1", kind: "mint", x: 5528, y: 194, label: "Firefly Mint 1/3", noteLine: "Margin doodle: the lantern maker says the three grove bells wake the festival fireflies." },
  { id: "mt-2", kind: "mint", x: 5868, y: 194, label: "Firefly Mint 2/3", noteLine: "Margin doodle: Watch the bell colors in order - Gold, Rose, Mint." },
  { id: "mt-3", kind: "mint", x: 7106, y: 178, label: "Firefly Mint 3/3", noteLine: "Margin doodle: Brought one red umbrella just in case it pours at Lotus Pond." },
  // Golden Wish Ribbons (Act VI + VII + VIII)
  { id: "wr-1", kind: "ribbon", x: 9692, y: 122, label: "Festival Ribbon 1/3", noteLine: "Ribbon tag: Saved a lantern for us to paint together at the Night Market." },
  { id: "wr-2", kind: "ribbon", x: 12468, y: 114, label: "Festival Ribbon 2/3", noteLine: "Ribbon tag: Ask me about my clocktower wish once we reach the tree." },
  { id: "wr-3", kind: "ribbon", x: 16608, y: 184, label: "Festival Ribbon 3/3", noteLine: "Ribbon tag: You actually made it all the way to the pier." },
];

// Shakeable golden orchard apple trees (press E or jump-bump near trunk to drop ripe apples!).
export const APPLE_TREES = [
  { id: "at-1", x: 3748, y: 192, applesLeft: 2 },
  { id: "at-2", x: 4008, y: 192, applesLeft: 2 },
  { id: "at-3", x: 4694, y: 208, applesLeft: 2 },
  { id: "at-4", x: 5156, y: 208, applesLeft: 2 },
];

// Cozy steaming Tea Stalls (brews cider in Orchard, midnight chamomile in Bamboo!).
export const TEA_STALLS = [
  { id: "ts-orchard", x: 4928, y: 208, kind: "cider", label: "Orchard Cider Cart" },
  { id: "ts-bamboo", x: 6684, y: 192, kind: "chamomile", label: "Bamboo Tea Stall" },
];

// Interactive Wishing Well in Act III Orchard!
export const WISHING_WELLS = [
  { id: "well-1", x: 4236, y: 192 },
];
export const WELL_WISHES = [
  "A petal dropped into the water below.",
  "Tiny splash down in the dark.",
  "You hear the water echo back up.",
  "A warm spark floated up from the well.",
  "Wish tucked inside the well.",
];

// Brass Lookout Spyglasses (press E for smooth horizon vista caption & sparkle zoom!).
export const SPYGLASSES = [
  { id: "sg-cliff", x: 1982, y: 192, vista: "You can see the orchard and the bamboo grove miles east." },
  { id: "sg-glass", x: 10312, y: 192, vista: "Past the ruins is the Wishing Tree and the pier." },
  { id: "sg-pier", x: 16712, y: 192, vista: "Wide open sky out here. Send a lantern up whenever." },
];

// Music-Box Gramophones (press E to cycle 4 live procedural cozy melody moods!).
export const MUSIC_BOX_MOODS = [
  { id: "auto", label: "Biome Natural" },
  { id: "meadow", label: "Morning Sun Waltz" },
  { id: "lotus", label: "Rainy Jazz Lo-Fi" },
  { id: "shrine", label: "Midnight Music-Box" },
];
export const GRAMOPHONES = [
  { id: "gm-glass", x: 9324, y: 208 },
  { id: "gm-pier", x: 16492, y: 192 },
];

// Firefly Mason Jars (press E to pop open and release a golden swirl!).
export const FIREFLY_JARS = [
  { id: "fj-1", x: 9264, y: 208 },
  { id: "fj-2", x: 9434, y: 208 },
  { id: "fj-3", x: 10208, y: 192 },
  { id: "fj-4", x: 10260, y: 192 },
];

// 4 Brass Ruin Echo Pedestals (ringing all 4 completes Sidequest IV!).
export const ECHO_PEDESTALS = [
  { id: "ep-1", x: 9696, y: 208, note: 0 },
  { id: "ep-2", x: 11160, y: 192, note: 1 },
  { id: "ep-3", x: 11592, y: 208, note: 2 },
  { id: "ep-4", x: 12612, y: 192, note: 3 },
];

// Stackable Zen Stone Cairns along ponds & ridges (separated cleanly from water skip spots!).
export const STONE_CAIRNS = [
  { id: "cn-1", x: 696, y: 208 },
  { id: "cn-2", x: 4106, y: 192 },
  { id: "cn-3", x: 7440, y: 208 },
  { id: "cn-4", x: 13948, y: 208 },
];

// Hand-crafted wooden milepost signboards teasing secrets & directions!
export const SIGNPOSTS = [
  { x: 268, y: 208, text: "Poppy Brook & Aqueduct ahead. Call the wind if you lose me." },
  { x: 3672, y: 192, text: "Amber Orchard ahead. Shake a few apples down." },
  { x: 5424, y: 208, text: "Three iron bells hang in the bamboo ahead." },
  { x: 7220, y: 208, text: "Rainy pond ahead. Bet I can skip a stone farther." },
  { x: 9032, y: 208, text: "Glasshouse ahead. Try the gramophone." },
  { x: 16348, y: 192, text: "Forever Pier. Send up a lantern whenever you feel like it." },
];

// Time-of-day mood overrides (accessible anytime from Forever Pier or pressing [T]!).
export const TOD_MODES = [
  { id: "auto", label: "Auto Valley Time" },
  { id: "morning", label: "Golden Morning" },
  { id: "sunset", label: "Peach Sunset" },
  { id: "twilight", label: "Indigo Twilight" },
  { id: "moonlit", label: "Moonlit Shrine" },
];

// Grounded helper spots for Stone-Skipping / Koi Feeding at ponds!
export const SKIP_SPOTS = [
  { id: "sk-brook", x: 412, y: 208, waterX: 434, waterY: 214, dir: 1 },
  { id: "sk-orchard", x: 4378, y: 192, waterX: 4404, waterY: 214, dir: 1 },
  { id: "sk-jade", x: 6122, y: 208, waterX: 6148, waterY: 214, dir: 1 },
  { id: "sk-lotus", x: 7514, y: 208, waterX: 7540, waterY: 214, dir: 1 },
  { id: "sk-glass", x: 9882, y: 208, waterX: 9906, waterY: 214, dir: 1 },
  { id: "sk-mirror", x: 14238, y: 208, waterX: 14264, waterY: 214, dir: 1 },
];

// Active vertical Updraft Wind Thermals (step or jump inside to SOAR skyward!).
export const UPDRAFTS = [
  { x: 1096, w: 34, topY: 74, baseY: 208, tint: "cream" },
  { x: 2456, w: 38, topY: 66, baseY: 206, tint: "cream" },
  { x: 2948, w: 40, topY: 68, baseY: 192, tint: "cream" },
  { x: 4148, w: 38, topY: 70, baseY: 192, tint: "gold" },
  { x: 5690, w: 36, topY: 66, baseY: 208, tint: "jade" },
  { x: 9516, w: 42, topY: 62, baseY: 208, tint: "gold" },
  { x: 10348, w: 40, topY: 60, baseY: 192, tint: "gold" },
  // Course 1: Glasshouse Lantern Canal updraft lifting over spike-rimmed gap!
  { x: 10846, w: 44, topY: 74, baseY: 224, tint: "gold" },
  { x: 11924, w: 42, topY: 64, baseY: 208, tint: "blue" },
  // Course 2: Crosswind Ruin Spires updraft beside central wall-kick spire!
  { x: 13240, w: 38, topY: 74, baseY: 224, tint: "blue" },
];

// Active Chain-Bounce Floating Paper Lanterns (bounce across ponds & chasms for ascending harp combos!).
export const BOUNCE_LANTERNS = [
  // Meadow Brook playful intro bounce pair
  { id: "bl-1", x: 472, y: 174 },
  { id: "bl-2", x: 544, y: 164 },
  // Orchard duck pond joyful hop
  { id: "bl-3", x: 4464, y: 168 },
  { id: "bl-4", x: 4544, y: 156 },
  { id: "bl-5", x: 4620, y: 166 },
  // Bamboo Jade Pool aerial chain (great for Firefly Chase!)
  { id: "bl-6", x: 6192, y: 168 },
  { id: "bl-7", x: 6278, y: 152 },
  { id: "bl-8", x: 6366, y: 158 },
  { id: "bl-9", x: 6452, y: 166 },
  // Lotus Pond rain lantern chain
  { id: "bl-10", x: 7604, y: 172 },
  { id: "bl-11", x: 7746, y: 158 },
  { id: "bl-12", x: 7898, y: 168 },
  { id: "bl-13", x: 8428, y: 168 },
  { id: "bl-14", x: 8664, y: 160 },
  // Glasshouse canal bounce
  { id: "bl-15", x: 9954, y: 170 },
  { id: "bl-16", x: 10044, y: 156 },
  // Course 1: Glasshouse Lantern Canal swinging lantern chain!
  { id: "bl-gc-1", x: 10620, y: 176, courseId: "glass_canal", swingAmp: 8 },
  { id: "bl-gc-2", x: 10700, y: 162, courseId: "glass_canal", swingAmp: 10 },
  { id: "bl-gc-3", x: 10780, y: 148, courseId: "glass_canal", swingAmp: 8 },
  // Ruin moat chasm
  { id: "bl-17", x: 11924, y: 168 },
  { id: "bl-18", x: 12018, y: 154 },
  // Course 2: Crosswind Ruin Spires moving lantern chain!
  { id: "bl-rs-1", x: 13380, y: 152, courseId: "ruin_spires", swingAmp: 12 },
  { id: "bl-rs-2", x: 13514, y: 154, courseId: "ruin_spires", swingAmp: 12 },
  // Mirror lake starlight chain
  { id: "bl-19", x: 14338, y: 170 },
  { id: "bl-20", x: 14496, y: 156 },
  { id: "bl-21", x: 14612, y: 168 },
];

// Catenary glowing warm festival lantern garlands strung between key landmarks!
export const LANTERN_STRINGS = [
  { x0: 1218, y0: 132, x1: 1412, y1: 140, count: 6 },
  { x0: 3786, y0: 132, x1: 4046, y1: 132, count: 7 },
  { x0: 4934, y0: 152, x1: 5192, y1: 144, count: 7 },
  { x0: 5528, y0: 128, x1: 5836, y1: 128, count: 8 },
  { x0: 6692, y0: 136, x1: 6904, y1: 132, count: 6 },
  { x0: 9248, y0: 138, x1: 9524, y1: 138, count: 7 },
  { x0: 10228, y0: 122, x1: 10424, y1: 128, count: 6 },
  { x0: 11715, y0: 138, x1: 11805, y1: 134, count: 5 },
  { x0: 14706, y0: 108, x1: 16220, y1: 124, count: 14 },
  { x0: 16384, y0: 134, x1: 16704, y1: 134, count: 8 },
];
