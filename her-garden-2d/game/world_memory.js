// Persistent World Memory & Cross-Run Meta State for Poppy's Garden!
// Covers:
//   - Restart Trick (meta survives Restart! 2nd run glitches Next-Goal pill & leaves last-run footprint)
//   - Mud Passport (tracks dirty Tea Shop / Mirror / Shrine visits & fogged mirror prints)
//   - Bench Habit & Bench Lean (cushion + tea reward after sitting 3x, leaf-seat joke if refused)
//   - Style Mirror Wanted Posters (repeated outfit gets immortalized on village walls)
//   - Stone-Skipping Ledger (best skips per pond plaque)
//   - Name It Wrong On Purpose (carve silly names on 3 unlabeled landmarks; Shrine reads them aloud!)
//   - Joke Callback Bank (tags reactions & choices so villagers repeat/twist them later)

export const META_SAVE_KEY = "poppy_garden_meta_v1";

export const NAMEABLE_SPOTS = [
  {
    id: "name-cloud",
    x: 1960,
    y: 192,
    prompt: "Unlabeled cliff mushroom. Carve a plaque:",
    options: [
      { key: "poetic", label: "Quiet Hat" },
      { key: "rude", label: "Suspicious Toadstool" },
      { key: "specific", label: "Greg (Owes Five Bucks)" },
    ],
  },
  {
    id: "name-orchard",
    x: 4100,
    y: 192,
    prompt: "Crooked apple stump. Name it:",
    options: [
      { key: "poetic", label: "Amber Throne" },
      { key: "rude", label: "Ankle Trap" },
      { key: "specific", label: "Chair of Mild Regret" },
    ],
  },
  {
    id: "name-ruins",
    x: 11060,
    y: 208,
    prompt: "Very old mossy brick. Official plaque:",
    options: [
      { key: "poetic", label: "Starlight Marker" },
      { key: "rude", label: "Just A Brick" },
      { key: "specific", label: "R.'s Spare Charger Shrine" },
    ],
  },
];

export const WANTED_POSTER_SPOTS = [
  { id: "wp-orch", x: 4844, y: 170 },
  { id: "wp-bamb", x: 6692, y: 156 },
];

export function loadMetaState() {
  try {
    const raw = localStorage.getItem(META_SAVE_KEY);
    if (!raw) return { restartCount: 0, lastFootprint: null, bestSkipGlobal: 0, lastOutfit: null };
    const d = JSON.parse(raw);
    return {
      restartCount: Number(d.restartCount || 0),
      lastFootprint: d.lastFootprint && typeof d.lastFootprint.x === "number" ? d.lastFootprint : null,
      bestSkipGlobal: Number(d.bestSkipGlobal || 0),
      lastOutfit: d.lastOutfit || null,
    };
  } catch (_err) {
    return { restartCount: 0, lastFootprint: null, bestSkipGlobal: 0, lastOutfit: null };
  }
}

export function saveMetaState(meta) {
  try {
    localStorage.setItem(META_SAVE_KEY, JSON.stringify(meta));
  } catch (_err) {
    // Optional storage.
  }
}

export function makeDefaultMemory() {
  return {
    // Mud Passport
    muddyShopVisits: 0,
    muddyMirrorFogged: false,
    muddyShrineArrival: false,
    // Bench Habit & Lean
    benchesSat: 0,
    benchesRefused: 0,
    benchLeanDone: false,
    // Outfit & Wanted Poster
    outfitBiomeLocks: [],
    wantedPosterShown: false,
    // Stone-skipping ledger per pond
    skipBest: {},
    // Landmarks named by player ("Name It Wrong On Purpose")
    namedSpots: {},
    // Playful dialogue & joke callback tags
    stretchedTruth: false,
    stretchedCount: 0,
    gossipFlavor: null, // "fair" | "chaos"
    sentenceGuess: null,
    choseSilenceHonest: false,
    jokeReaction: null, // "laugh" | "polite"
    confessionalDone: false,
    // Mini-game mastery flags
    ciderStreakDone: false,
    graftMode: 0, // 0=autumn, 1=spring, 2=winter
    windmillCranked: false,
    lanternCarryActive: false,
    lanternCarryDone: false,
    fireflyDjDone: false,
    cairnPuzzleDone: false,
    mountainEyeSeen: false,
    fogDoodleLabel: null,
    scarfTugDone: false,
    umbrellaNotesHit: 0,
    umbrellaEchoDone: false,
    openingNoteCaught: false,
    goalPillFixed: false,
    // Track visited biomes for outfit poster & callbacks
    seenBiomes: [],
    lastChoiceAt: {},
  };
}

export function hydrateMemory(raw) {
  const base = makeDefaultMemory();
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    skipBest: raw.skipBest && typeof raw.skipBest === "object" ? { ...raw.skipBest } : {},
    namedSpots: raw.namedSpots && typeof raw.namedSpots === "object" ? { ...raw.namedSpots } : {},
    outfitBiomeLocks: Array.isArray(raw.outfitBiomeLocks) ? [...raw.outfitBiomeLocks] : [],
    seenBiomes: Array.isArray(raw.seenBiomes) ? [...raw.seenBiomes] : [],
    lastChoiceAt: raw.lastChoiceAt && typeof raw.lastChoiceAt === "object" ? { ...raw.lastChoiceAt } : {},
  };
}

// Dynamic villager line override: echoes Poppy's actual habits, lies, outfits & mud!
export function getMemoryVillagerLine(villagerId, memory, fallbackLines, lineIdx) {
  const overrides = [];
  if (memory.stretchedTruth && (villagerId === "v-mira" || villagerId === "v-anita" || villagerId === "v-leela")) {
    overrides.push("Wait, heard you caught a fish the size of Kabir's oven? Bold claim.");
  }
  if (memory.gossipFlavor === "chaos" && (villagerId === "v-arjun" || villagerId === "v-neha" || villagerId === "v-pooja")) {
    overrides.push("Whatever rumor you just passed down the lane has everybody arguing at the well.");
  }
  if (memory.muddyShopVisits > 0 && (villagerId === "v-dadi" || villagerId === "v-kiran")) {
    overrides.push("Half the duck pond walked straight into the Tea Shop on somebody's boots.");
  }
  if (memory.wantedPosterShown && (villagerId === "v-maya" || villagerId === "v-kabir")) {
    overrides.push("Saw your poster by the arch. Honestly they gave you way bigger eyebrows.");
  }
  if (memory.windmillCranked && (villagerId === "v-uncle" || villagerId === "v-om")) {
    overrides.push("Did somebody crank the cliffside mill? My umbrella nearly flipped over.");
  }
  if (memory.ciderStreakDone && villagerId === "v-kabir") {
    overrides.push("Respect the clap timing. Keep the cider foam hat, you earned it.");
  }
  if (memory.mountainEyeSeen && villagerId === "v-nisha") {
    overrides.push("You saw the ridge blink too? Good, thought I needed more sleep.");
  }
  if (memory.namedSpots["name-ruins"] && villagerId === "v-tara") {
    overrides.push(`Official town record now calls that ruin brick "${memory.namedSpots["name-ruins"]}".`);
  }
  if (overrides.length > 0 && lineIdx % 2 === 0) {
    return overrides[lineIdx % overrides.length];
  }
  return fallbackLines[lineIdx % fallbackLines.length] || "";
}

// Build playful Act VIII callback quiz dynamically from what Poppy actually did!
export function buildCallbackQuestions(memory, stats) {
  const namedMush = memory.namedSpots["name-cloud"];
  const firstNoteAnswer = "My phone hit 8%";
  const secondPrompt = namedMush
    ? "Quick check: what did you carve onto the cliff mushroom?"
    : "Quick check: what started the gossip in Orchard Square?";
  const secondOptions = namedMush
    ? [
        { text: namedMush, correct: true },
        { text: "Totally Normal Fungus", wrongLine: "Nope, you definitely wrote something weirder than that." },
        { text: "Mayor's Hat", wrongLine: "Close vibe, wrong mushroom plaque. Try again." },
      ]
    : [
        { text: "Borrowed charger + momos", correct: true },
        { text: "A stolen speedboat", wrongLine: "Would be way cooler, still definitely the charger. Try again." },
        { text: "Competitive baking", wrongLine: "Kabir wishes. Try again." },
      ];
  const thirdPrompt = memory.fogDoodleLabel
    ? `Wait: you fogged a ${memory.fogDoodleLabel} on the Glasshouse glass. Keep going to the pier?`
    : stats.sidequestsDone?.has("sq-tea")
      ? "You brewed Midnight Tea for a giant cat. One last walk under the tree?"
      : "Last test: what song keeps following us down this valley?";
  const thirdOptions = [
    { text: memory.fogDoodleLabel ? "Obviously, walk with me" : "Flat E-string + rain bells", correct: true },
    { text: "Elevator hold music", wrongLine: "Okay rude to Dev's violin. One more shot." },
  ];
  return [
    {
      prompt: "Callback 1/3: Why did I supposedly hide twelve notes?",
      options: [
        { text: firstNoteAnswer, correct: true },
        { text: "Lost a bet with ducks", wrongLine: "Funny, but no, literally 8% battery. Try again." },
        { text: "Carrier pigeon strike", wrongLine: "Respectable excuse. Still my charger. Try again." },
      ],
    },
    { prompt: secondPrompt, options: secondOptions },
    { prompt: thirdPrompt, options: thirdOptions },
  ];
}
