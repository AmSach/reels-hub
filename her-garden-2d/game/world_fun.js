// Active Gameplay Hook & Joyful Mini-Challenges:
//   - Opening Golden Messenger Crane guiding players east out of spawn!
//   - Curving musical Firefly-Note Ring arcs (Sonic rings / Celeste flow chimes!)
//   - 3 Timed Chime Gates (brush to spawn 3 golden rings -> fireworks burst!)
//   - 3 Wind-Carried Kite Ribbons bobbing over scenic ridges!

export const MESSENGER_CRANE_WAYPOINTS = [
  { x: 204, y: 170 },
  { x: 288, y: 146 },
  { x: 378, y: 152 },
  { x: 472, y: 138 },
  { x: 562, y: 148 },
  { x: 646, y: 162 },
  { x: 716, y: 154 },
];

// Curving golden musical note-ring trails guiding jumps, dashes & brooks right from second 1!
export const NOTE_RINGS = [
  // Opening Meadow joyful welcome arc (x=276..610 - instant hook in 2 seconds!)
  { id: "nr-1", x: 276, y: 172, note: 0 },
  { id: "nr-2", x: 312, y: 156, note: 1 },
  { id: "nr-3", x: 350, y: 156, note: 2 },
  { id: "nr-4", x: 438, y: 164, note: 3 },
  { id: "nr-5", x: 492, y: 144, note: 4 },
  { id: "nr-6", x: 548, y: 144, note: 5 },
  { id: "nr-7", x: 598, y: 160, note: 6 },
  // Meadow Brook -> Windmill dash arc
  { id: "nr-8", x: 938, y: 146, note: 0 },
  { id: "nr-9", x: 974, y: 126, note: 2 },
  { id: "nr-10", x: 1012, y: 136, note: 4 },
  // Cliffside jump flow
  { id: "nr-11", x: 2094, y: 124, note: 0 },
  { id: "nr-12", x: 2132, y: 106, note: 2 },
  { id: "nr-13", x: 2174, y: 102, note: 4 },
  // Orchard bouncy canopy
  { id: "nr-14", x: 3862, y: 132, note: 0 },
  { id: "nr-15", x: 3902, y: 112, note: 2 },
  { id: "nr-16", x: 3944, y: 126, note: 4 },
  // Bamboo dash joy
  { id: "nr-17", x: 5584, y: 144, note: 0 },
  { id: "nr-18", x: 5624, y: 124, note: 2 },
  { id: "nr-19", x: 5668, y: 120, note: 4 },
  // Lotus lilypad hop
  { id: "nr-20", x: 7634, y: 164, note: 1 },
  { id: "nr-21", x: 7710, y: 142, note: 3 },
  { id: "nr-22", x: 7786, y: 158, note: 5 },
  // Glasshouse upward thermal trail
  { id: "nr-23", x: 9536, y: 150, note: 0 },
  { id: "nr-24", x: 9536, y: 114, note: 2 },
  { id: "nr-25", x: 9536, y: 78, note: 4 },
  // Shrine mirror lake glide
  { id: "nr-26", x: 13076, y: 148, note: 0 },
  { id: "nr-27", x: 13160, y: 132, note: 2 },
  { id: "nr-28", x: 13244, y: 144, note: 4 },
];

// 3 Timed Chime Gates (brush through the arch to spawn 3 golden rings -> fireworks shower!).
export const CHIME_GATES = [
  {
    id: "cg-meadow",
    x: 822, y: 208,
    label: "Meadow Chime Dash",
    duration: 7.0,
    targets: [
      { x: 874, y: 162 },
      { x: 926, y: 136 },
      { x: 984, y: 156 },
    ],
  },
  {
    id: "cg-orchard",
    x: 4292, y: 192,
    label: "Orchard Sky Loop",
    duration: 7.5,
    targets: [
      { x: 4342, y: 148 },
      { x: 4416, y: 126 },
      { x: 4496, y: 148 },
    ],
  },
  {
    id: "cg-glass",
    x: 9844, y: 208,
    label: "Glasshouse Canal Run",
    duration: 8.0,
    targets: [
      { x: 9906, y: 158 },
      { x: 9986, y: 136 },
      { x: 10074, y: 152 },
    ],
  },
];

// 3 Wind-Carried Kite Ribbons drifting in lively sky arcs (leap or dash to catch!).
export const KITE_RIBBONS = [
  { id: "kr-cliff", baseX: 2560, baseY: 136, spanX: 64, spanY: 22, label: "Cliffside Kite Ribbon" },
  { id: "kr-orchard", baseX: 4610, baseY: 128, spanX: 58, spanY: 20, label: "Orchard Kite Ribbon" },
  { id: "kr-pier", baseX: 14210, baseY: 126, spanX: 70, spanY: 24, label: "Starlight Kite Ribbon" },
];
