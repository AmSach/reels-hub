// Proper Lively Village Square, Lantern Lane & Evening Glasshouse Plaza!
// 3 bustling village districts woven into our 14400px valley:
//   1) Orchard Village Square (x=4700..5360): 3 village houses, bazaar arch, 3 stalls, 10 lively townsfolk!
//   2) Bamboo Lantern Lane (x=6680..7120): teahouse, lantern shop, 6 neighbors!
//   3) Glasshouse Evening Market (x=9108..9820): arch, bakery house, chai stall, 6 neighbors!
//
// Zero corny Hallmark lines: dry, warm, grounded neighbor humor about BOTH couples:
//   Couple 1: You Two (GAEE sugar-powder debate + bad canteen snacks)
//   Couple 2: Lantern-Maker Jiya & Street Violinist Dev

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
  { id: "st-florist", x: 5068, y: 208, cell: 0, label: "Maya's Poppy Cart" },
  { id: "st-bakery", x: 5212, y: 208, cell: 1, label: "Kabir's Warm Oven" },
  { id: "st-lantern", x: 6976, y: 192, cell: 2, label: "Jiya's Lantern Shop" },
  { id: "st-chai", x: 9632, y: 208, cell: 3, label: "Raju's Chai & Spice" },
];

// Colorful triangle pennant bunting ropes crossing all 3 village streets!
export const BUNTING_STRINGS = [
  { x0: 4736, y0: 132, x1: 5068, y1: 140, count: 12 },
  { x0: 5096, y0: 140, x1: 5368, y1: 144, count: 10 },
  { x0: 6692, y0: 132, x1: 7084, y1: 132, count: 14 },
  { x0: 9126, y0: 134, x1: 9386, y1: 142, count: 10 },
  { x0: 9568, y0: 140, x1: 9818, y1: 142, count: 10 },
];

// 22 lively villagers (6 patrol gently across cobblestone lanes so every plaza feels truly alive!).
export const VILLAGERS = [
  // === 1. ORCHARD VILLAGE SQUARE (x=4700..5360, 10 people!) ===
  {
    id: "v-dadi",
    name: "Dadi",
    row: 0, col: 0, x: 4796, y: 208, patrol: 0,
    lines: [
      "He practiced waving at that mailbox like he had an exam. Still messed it up.",
      "Twelve paper notes? Kids these days really do anything to avoid sending a text.",
      "Watch your hem near the duck pond, girl. That mud never leaves white cloth.",
    ],
  },
  {
    id: "v-mira",
    name: "Mira",
    row: 0, col: 1, x: 4828, y: 208, patrol: 26, speed: 18,
    lines: [
      "He stood outside the florist twenty minutes staring at two identical ribbons.",
      "Morning! Bread's fresh if Kabir didn't burn the corner tray again.",
    ],
  },
  {
    id: "v-arjun",
    name: "Arjun",
    row: 1, col: 0, x: 4892, y: 208, patrol: 34, speed: 20,
    lines: [
      "Honestly just came for the spicy chai. Stumbled into town gossip for free.",
      "See the baker waving at every passerby? He wants us to buy the stale buns.",
    ],
  },
  {
    id: "v-kiran",
    name: "Kiran",
    row: 0, col: 3, x: 5008, y: 208, patrol: 0,
    lines: [
      "Someone told me the sugar-powder guy asked a stranger about roommate warfare and never stopped talking since.",
      "Wait, is that the canteen-stall girl? You actually defended that tin-roof stand?",
    ],
  },
  {
    id: "v-om",
    name: "Om",
    row: 1, col: 2, x: 5038, y: 208, patrol: 24, speed: 16,
    lines: [
      "Two sparrows stole my biscuit right off the Cider Cart. Respect the hustle.",
      "Whole street keeps betting whether Dev asks Jiya out before winter.",
    ],
  },
  {
    id: "v-maya",
    name: "Maya",
    row: 0, col: 1, x: 5112, y: 208, patrol: 0,
    lines: [
      "He bought poppy ribbon twice because he shoved the first roll down his sleeve.",
      "Asked if sugar powder ruins silk ribbons. Sold him the washable kind so he stops scheming.",
      "Jiya traded me two blue ribbons for a bundle of marigold. Suspicious.",
    ],
  },
  {
    id: "v-neha",
    name: "Neha",
    row: 0, col: 0, x: 5164, y: 208, patrol: 28, speed: 17,
    lines: [
      "I swear this village smells like warm sugar and terrible secrets.",
      "Tell your guy his handwriting looks like a doctor rushing lunch.",
    ],
  },
  {
    id: "v-rohan",
    name: "Rohan",
    row: 1, col: 1, x: 5228, y: 208, patrol: 22, speed: 15, isMusician: true,
    lines: [
      "Tip jar is currently two buttons and one suspiciously shiny peanut.",
      "Playing fast so nobody notices I forgot the bridge to this song.",
    ],
  },
  {
    id: "v-anita",
    name: "Anita",
    row: 0, col: 2, x: 5276, y: 208, patrol: 0,
    lines: [
      "Heard someone ate soggy canteen snacks and still smiled. Wild dedication.",
      "I only gossip on Tuesdays. Okay fine, and also right now.",
    ],
  },
  {
    id: "v-kabir",
    name: "Kabir",
    row: 0, col: 2, x: 5336, y: 208, patrol: 0,
    lines: [
      "He asked for powdered sugar strictly 'for a friend's closet.' I told him to go home.",
      "Stick to normal bread, kid. And maybe stop rehearsing speeches at my oven.",
      "Take a roll before the gate pigeons spot it.",
    ],
  },

  // === 2. BAMBOO LANTERN LANE (x=6680..7120, 6 people!) ===
  {
    id: "v-sanjay",
    name: "Sanjay",
    row: 1, col: 0, x: 6754, y: 192, patrol: 18, speed: 16,
    lines: [
      "Green tea here costs five bucks and fixes half your bad mood.",
      "Watch your step, the giant cat sleeps like a parked bus when it's cold.",
    ],
  },
  {
    id: "v-uncle",
    name: "Uncle",
    row: 1, col: 3, x: 6782, y: 192, patrol: 0,
    lines: [
      "Two pairs of idiots turning my quiet lane into a weekend soap opera.",
      "The sugar-powder strategist and the fiddler are basically competing for who blushes louder.",
      "Pass the biscuits. No way I'm retiring before seeing how this ends.",
    ],
  },
  {
    id: "v-leela",
    name: "Leela",
    row: 0, col: 0, x: 6846, y: 192, patrol: 20, speed: 15,
    lines: [
      "Jiya hangs that yellow lantern every single time she runs out of excuses.",
      "Dev always sprints past my gate pretending he wasn't waiting at the corner.",
    ],
  },
  {
    id: "v-varun",
    name: "Varun",
    row: 1, col: 2, x: 6964, y: 192, patrol: 0,
    lines: [
      "Wait until the bell chimes kick in. Half the street just stops to watch.",
      "Tried jumping the bamboo roof once. Ended up inside the lotus mud.",
    ],
  },
  {
    id: "v-meera",
    name: "Meera",
    row: 0, col: 3, x: 7024, y: 192, patrol: 18, speed: 16,
    lines: [
      "Buying a spare lantern before your guy reserves the entire ceiling again.",
      "Red ones sell out fastest. Nobody knows why. Okay everyone knows why.",
    ],
  },
  {
    id: "v-jiya",
    name: "Jiya",
    row: 0, col: 3, x: 7094, y: 192, patrol: 0,
    lines: [
      "Yes, I know Dev's E-string is flat. No, I'm not telling him.",
      "I flick the gold lantern on whenever I want tea. He arrives in ninety seconds.",
      "Your guy asked for twenty-four paper lanterns and refused to explain why.",
    ],
  },

  // === 3. GLASSHOUSE EVENING MARKET (x=9360..9820, 6 people!) ===
  {
    id: "v-vikas",
    name: "Vikas",
    row: 1, col: 3, x: 9378, y: 208, patrol: 22, speed: 15,
    lines: [
      "Evening frost rolled in early. Good excuse for a second cup of masala chai.",
      "That gramophone only skips when somebody bumps the bench.",
    ],
  },
  {
    id: "v-dev",
    name: "Dev",
    row: 1, col: 1, x: 9492, y: 208, patrol: 0, isMusician: true,
    lines: [
      "Wait till Jiya realizes I only play outside her stall for the free samosas.",
      "My E-string went flat again. Good thing nobody here knows music theory.",
      "She hung the gold lantern ten minutes ago. Gotta wrap this tune fast.",
    ],
  },
  {
    id: "v-tara",
    name: "Tara",
    row: 1, col: 2, x: 9574, y: 208, patrol: 0,
    lines: [
      "He stared at one blank card forty minutes, wrote 'hi', then crossed out 'hi'.",
      "Don't check my trash bin. Mostly bad movie lines he threw out at 1:17 AM.",
      "Tell him next time to write in pencil so he wastes less cardstock.",
    ],
  },
  {
    id: "v-pooja",
    name: "Pooja",
    row: 0, col: 1, x: 9656, y: 208, patrol: 26, speed: 17,
    lines: [
      "Honestly the chai stall stays open late purely for people-watching.",
      "Dev literally tripped over a potted fern looking back at Bamboo Lane.",
    ],
  },
  {
    id: "v-raju",
    name: "Raju",
    row: 1, col: 0, x: 9748, y: 208, patrol: 0,
    lines: [
      "Last monsoon those two hid under my awning looking like drowned alley cats.",
      "Didn't even buy pakoras. Just argued over whose sleeve got soaked worse.",
      "Chai's boiling hot, no charge if you laugh at him at least once today.",
    ],
  },
  {
    id: "v-nisha",
    name: "Nisha",
    row: 0, col: 0, x: 9802, y: 208, patrol: 0,
    lines: [
      "Night Market curtain arch is right east! Your guy already paid the stall keepers.",
      "Keep walking east. The snow clears up right before the Wishing Tree.",
    ],
  },

  // === 4. LANTERN FESTIVAL STORY NPCS (100% Verified Prop-Free Grounded Pockets!) ===
  {
    id: "v-granny-wen",
    name: "Granny Wen",
    row: 0, col: 0, x: 4328, y: 192, patrol: 0,
    lines: [
      "My festival cider cart slipped its wooden chock up on Orchard Hill! Thank goodness you two steered it down.",
      "Every Lantern Festival starts with one warm spiced mug shared between two cold hands.",
      "See you both under the Wishing Tree at moonrise, child.",
    ],
  },
  {
    id: "v-auntie-mei",
    name: "Auntie Mei",
    row: 0, col: 2, x: 10374, y: 192, patrol: 0,
    lines: [
      "My delivery boy twisted his ankle and your boy volunteered BOTH of you! He never volunteers for MY deliveries!",
      "If the Three Lantern Elders don't get hot tea before moonrise, nobody blesses tonight's lanterns!",
      "Mind my white goose down the terrace - walk calmly and he bows, run and he honks!",
    ],
  },
  {
    id: "v-elder-hsu",
    name: "Elder Hsu",
    row: 1, col: 3, x: 11036, y: 192, patrol: 0,
    lines: [
      "Still piping hot! We bless your satchel lantern for tonight's Wishing Tree release.",
      "Careful ahead on the Ruin Trail - thick silver mountain fog just rolled across the cedars.",
    ],
  },
  {
    id: "v-elder-priya",
    name: "Elder Priya",
    row: 0, col: 3, x: 11088, y: 192, patrol: 0,
    lines: [
      "Your young man came by at dawn asking us to hold the first moonrise blessing for you.",
      "Hold onto his whistle if the mist thickens. We will meet you both beneath the Wishing Tree.",
    ],
  },
];
