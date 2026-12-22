// Grand Village Market Bazaar & 8 Lively Expressive Villagers.
// Two bustling walkable town plazas woven cleanly into our 14400px valley:
//   1) Sunlit Orchard Bazaar (Act III, x=4700..5360) - Florist, Bakery, Chai & Spice, Dadi, Uncle!
//   2) Twilight Lantern Market (Act IV & VI, x=6640..7140 & x=9100..9820) - Jiya & Dev's love story!
//
// Zero-[E] overhead speech bubbles pop automatically as Poppy strolls past every villager,
// carrying warm funny gossip about BOTH romantic couples:
//   Couple 1: You Two ("the library charger guy & the momos girl")
//   Couple 2: Lantern-Maker Jiya & Street Violinist Dev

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

// Colorful triangle pennant bunting ropes crossing both bazaar plazas!
export const BUNTING_STRINGS = [
  { x0: 4814, y0: 138, x1: 5082, y1: 140, count: 11 },
  { x0: 5152, y0: 140, x1: 5368, y1: 144, count: 9 },
  { x0: 6692, y0: 132, x1: 7062, y1: 132, count: 13 },
  { x0: 9126, y0: 134, x1: 9380, y1: 144, count: 10 },
  { x0: 9568, y0: 140, x1: 9810, y1: 142, count: 10 },
];

// 8 lively townsfolk (placed on solid verified terrain, zero collisions with gates/stalls/thorns!).
export const VILLAGERS = [
  {
    id: "v-dadi",
    name: "Dadi",
    row: 0,
    col: 0,
    x: 4868,
    y: 208,
    couple: "couple1",
    lines: [
      "He practiced waving at that mailbox six times before dawn!",
      "A boy only hides twelve notes in a valley when he's gone.",
      "Did you see Dev squinting at Jiya's stall again? Shameless kids.",
    ],
  },
  {
    id: "v-maya",
    name: "Maya",
    row: 0,
    col: 1,
    x: 5184,
    y: 208,
    couple: "couple1",
    lines: [
      "He bought red poppy ribbon twice. Hands shaking the whole time.",
      "Said: 'No loud roses, she likes real things.' Best customer all year.",
      "Jiya dropped off blue ribbon for a violinist's coat sleeve too.",
    ],
  },
  {
    id: "v-kabir",
    name: "Kabir",
    row: 0,
    col: 2,
    x: 5328,
    y: 208,
    couple: "couple1",
    lines: [
      "He asked if I could bake a croissant shaped like a charger cable.",
      "Told him to stick to normal bread and actually say how he feels.",
      "Take a warm roll on the house before the bamboo gate opens.",
    ],
  },
  {
    id: "v-jiya",
    name: "Jiya",
    row: 0,
    col: 3,
    x: 7094,
    y: 192,
    couple: "couple2",
    lines: [
      "Tell Dev his E-string is slightly flat... wait no, I like listening.",
      "I hang a gold lantern whenever I want chai. He thinks I don't notice him running.",
      "Oh! And your guy commissioned a whole sky of lanterns for tonight.",
    ],
  },
  {
    id: "v-uncle",
    name: "Uncle",
    row: 1,
    col: 3,
    x: 6794,
    y: 192,
    couple: "both",
    lines: [
      "Two love stories turning my quiet bamboo lane into a stage play.",
      "Pass the biscuits. The charger boy and the fiddler are competing now.",
      "Honestly? Glad I didn't retire before seeing this valley lit up.",
    ],
  },
  {
    id: "v-raju",
    name: "Raju",
    row: 1,
    col: 0,
    x: 9748,
    y: 208,
    couple: "couple1",
    lines: [
      "Two soaked kids squeezed under my blue awning last monsoon!",
      "His jacket barely covered one shoulder and he still grinned all evening.",
      "Best tea order I ever poured. Zero umbrella, 100% heart.",
    ],
  },
  {
    id: "v-dev",
    name: "Dev",
    row: 1,
    col: 1,
    x: 9492,
    y: 208,
    couple: "couple2",
    isMusician: true,
    lines: [
      "Jiya hung her gold lantern again. Guess tea break is starting.",
      "Playing soft notes outside her shop beats playing for a rich hall.",
      "Good luck under the Wishing Tree, you two. We're cheering from here.",
    ],
  },
  {
    id: "v-tara",
    name: "Tara",
    row: 1,
    col: 2,
    x: 9574,
    y: 208,
    couple: "both",
    lines: [
      "He sat here past 1:17 AM crossing out movie lines till it sounded real.",
      "Between you two and Dev & Jiya, I'm binding double the love letters.",
      "Every page in this garden is honest. Take your time reading them.",
    ],
  },
];
