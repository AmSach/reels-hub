// Proper Lively Village Square, Lantern Lane & Evening Glasshouse Plaza!
// 3 bustling village districts woven into our 16800px valley:
//   1) Orchard Village Square (x=4700..5360): 3 village houses, bazaar arch, 3 stalls, 10 lively townsfolk!
//   2) Bamboo Lantern Lane (x=6680..7120): teahouse, lantern shop, 6 neighbors!
//   3) Glasshouse Evening Market (x=9108..9820): arch, bakery house, chai stall, 6 neighbors!
//
// Zero corny Hallmark lines: dry, warm, grounded neighbor humor about BOTH couples:
//   Couple 1: You Two (GAEE sugar-powder debate + bad canteen snacks)
//   Couple 2: The Lantern Maker & Street Violinist

export const VILLAGE_HOUSES = [
  // Orchard Village Square: staggered clusters w/ open mountain alleys & zero adjacent repeats!
  { id: "vh-orch-0", x: 4690, y: 208, sheet: "ext", cell: 0 }, // Tall 3-story Clock Apothecary
  { id: "vh-orch-1", x: 4866, y: 208, sheet: "ext", cell: 1 }, // Sage Bookshop (door aligns x=4952!)
  { id: "vh-orch-2", x: 5052, y: 208, sheet: "base", cell: 0 }, // Terracotta plaster cottage
  { id: "vh-orch-3", x: 5232, y: 208, sheet: "base", cell: 1 }, // Blue-slate tea house
  // Bamboo Lantern Lane: wide lush mountain vistas between distinct cottages
  { id: "vh-bamb-1", x: 6606, y: 192, sheet: "base", cell: 1 }, // Blue-slate tea house
  { id: "vh-bamb-2", x: 6818, y: 192, sheet: "ext", cell: 0 }, // Tall Clock Apothecary
  { id: "vh-bamb-3", x: 7020, y: 192, sheet: "base", cell: 2 }, // Bakery & Post House
  // Glasshouse Evening Market: varied alpine town skyline exposing snowy peaks between roofs!
  { id: "vh-glas-1", x: 9244, y: 208, sheet: "base", cell: 2 }, // Bakery & Post House
  { id: "vh-glas-2", x: 9446, y: 208, sheet: "ext", cell: 0 }, // Tall Clock Apothecary
  { id: "vh-glas-3", x: 9604, y: 208, sheet: "ext", cell: 1 }, // Sage Bookshop
  { id: "vh-glas-4", x: 9754, y: 208, sheet: "base", cell: 0 }, // Terracotta east corner cottage
];

// Atmospheric back-row depth peeking through village alleys:
//   cell 0 = stair-alley w/ fairy lanterns, cell 1 = terracotta hillside cottage,
//   cell 2 = slate gable hillside house, cell 3 = mossy garden gate lane.
// Drawn before VILLAGE_HOUSES (hillside houses first, then alleys in front of them!).
export const VILLAGE_BACKROW = [
  // Orchard Village alleys & perched hillside cottages
  { id: "vb-orch-hill1", x: 4796, y: 208, cell: 1, scale: 0.68, offsetY: -22, alpha: 0.96 },
  { id: "vb-orch-alley1", x: 4784, y: 208, cell: 0, scale: 0.88, offsetY: 0, alpha: 1.0 },
  { id: "vb-orch-hill2", x: 4982, y: 208, cell: 2, scale: 0.64, offsetY: -24, alpha: 0.96 },
  { id: "vb-orch-moss", x: 4970, y: 208, cell: 3, scale: 0.90, offsetY: 0, alpha: 1.0 },
  { id: "vb-orch-alley2", x: 5146, y: 208, cell: 0, scale: 0.84, offsetY: 0, alpha: 1.0 },
  // Bamboo Lantern Lane misty gaps
  { id: "vb-bamb-hill1", x: 6732, y: 192, cell: 2, scale: 0.66, offsetY: -22, alpha: 0.96 },
  { id: "vb-bamb-moss", x: 6716, y: 192, cell: 3, scale: 0.92, offsetY: 0, alpha: 1.0 },
  { id: "vb-bamb-hill2", x: 6936, y: 192, cell: 1, scale: 0.62, offsetY: -26, alpha: 0.96 },
  { id: "vb-bamb-alley", x: 6920, y: 192, cell: 0, scale: 0.88, offsetY: 0, alpha: 1.0 },
  // Glasshouse alpine mountain alleys & terraced hillside cottages
  { id: "vb-glas-hill1", x: 9370, y: 208, cell: 2, scale: 0.66, offsetY: -26, alpha: 0.96 },
  { id: "vb-glas-alley1", x: 9354, y: 208, cell: 0, scale: 0.90, offsetY: 0, alpha: 1.0 },
  { id: "vb-glas-hill2", x: 9546, y: 208, cell: 1, scale: 0.60, offsetY: -24, alpha: 0.96 },
  { id: "vb-glas-moss", x: 9532, y: 208, cell: 3, scale: 0.86, offsetY: 0, alpha: 1.0 },
  { id: "vb-glas-alley2", x: 9694, y: 208, cell: 0, scale: 0.78, offsetY: 0, alpha: 1.0 },
];

// Removed decorative floating ladders against inaccessible house doors (zero mid-air hovering bugs!).
export const LADDERS = [];

export const MARKET_ARCHES = [
  { id: "arch-orchard", x: 4796, y: 208 },
  { id: "arch-night", x: 9108, y: 208 },
];

// 4 distinct 96x80 stalls (cell: 0=florist, 1=bakery, 2=lanterns, 3=chai)
export const MARKET_STALLS = [
  { id: "st-florist", x: 5068, y: 208, cell: 0, label: "Poppy Flower Cart" },
  { id: "st-bakery", x: 5212, y: 208, cell: 1, label: "Warm Oven Bakery" },
  { id: "st-lantern", x: 6976, y: 192, cell: 2, label: "Paper Lantern Shop" },
  { id: "st-chai", x: 9632, y: 208, cell: 3, label: "Warm Chai & Spice" },
];

// Colorful triangle pennant bunting ropes crossing all 3 village streets!
export const BUNTING_STRINGS = [
  { x0: 4736, y0: 132, x1: 5068, y1: 140, count: 12 },
  { x0: 5096, y0: 140, x1: 5368, y1: 144, count: 10 },
  { x0: 6692, y0: 132, x1: 7084, y1: 132, count: 14 },
  { x0: 9126, y0: 134, x1: 9386, y1: 142, count: 10 },
  { x0: 9568, y0: 140, x1: 9818, y1: 142, count: 10 },
];

// 8 grounded, well-spaced locals (zero early romance spoilers; subtle hints of R.'s effort in Evening Market).
export const VILLAGERS = [
  {
    id: "v-dadi",
    name: "Porch Granny",
    row: 0, col: 0, x: 4784, y: 208, patrol: 0,
    lines: [
      "Careful near the duck pond, kid. That mud never comes out of light hems.",
      "Quiet afternoon before the mountain breeze rolls down.",
    ],
  },
  {
    id: "v-maya",
    name: "Florist",
    row: 0, col: 1, x: 5106, y: 208, patrol: 0,
    lines: [
      "Someone came by asking if powdered sugar stains cloth. Sold him washable ribbon just in case.",
      "Half the stray cats in town nap behind these flowerpots when the sun hits.",
    ],
  },
  {
    id: "v-kabir",
    name: "Baker",
    row: 0, col: 2, x: 5336, y: 208, patrol: 0,
    lines: [
      "Grab a warm roll before the gate pigeons spot the tray.",
      "He asked for powdered sugar strictly 'for a roommate's closet.' Told him to go home.",
    ],
  },
  {
    id: "v-sanjay",
    name: "Teahouse Guest",
    row: 1, col: 0, x: 6756, y: 192, patrol: 14, speed: 15,
    lines: [
      "Hot green tea fixes about half of a long week.",
      "Mind that big cat up ahead, he sleeps like a parked scooter.",
    ],
  },
  {
    id: "v-lantern-maker",
    name: "Lantern Maker",
    row: 0, col: 3, x: 7088, y: 192, patrol: 0,
    lines: [
      "Thanks for waking those bamboo fireflies. Whole street feels warmer now.",
      "Your friend came by earlier asking which paper lanterns hold up best in mountain wind.",
    ],
  },
  {
    id: "v-dev",
    name: "Street Violinist",
    row: 1, col: 1, x: 9488, y: 208, patrol: 0, isMusician: true,
    lines: [
      "Cold air pulled my E-string flat again. Pretend that sounded intentional.",
      "Evening's nice out here once the canal lamps catch.",
    ],
  },
  {
    id: "v-tara",
    name: "Stationer",
    row: 1, col: 2, x: 9618, y: 208, patrol: 0,
    lines: [
      "He sat at my counter crossing out first lines for an hour so nothing sounded cheesy.",
      "Used up twelve sheets of heavy cream paper before he finally nodded once and left.",
    ],
  },
  {
    id: "v-nisha",
    name: "Market Keeper",
    row: 0, col: 0, x: 9798, y: 208, patrol: 0,
    lines: [
      "Night Market's right through the arch. He came by before dusk and covered the stalls ahead.",
      "Take your time in there - painted lanterns drift up toward the ridge later tonight.",
    ],
  },
];
