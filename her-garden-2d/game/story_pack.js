// =========================================================================
// SAMPLE / PLACEHOLDER LOVE STORY PACK (clearly marked demo arc for testing)
// -------------------------------------------------------------------------
// This file currently uses a realistic FICTIONAL sample story (first meeting
// over GAEE induction sugar-powder prank -> 4 awesome months -> rain walk -> prom-posal)
// so you can test the whole emotional pacing right now.
//
// When ready, replace PERSONAL_CONFIG, LETTERS[i], and MEMORY_STARS with
// your real story. Zero edits needed in engine.js or level.js.
//
// URL mode switches:
//   index.html               -> Prom-posal edition (default)
//   index.html?mode=proposal -> Proposal edition
// =========================================================================

export const PERSONAL_CONFIG = {
  isSampleStory: true,
  herNickname: "Poppy", // Sample placeholder nickname
  yourName: "R.",       // Sample placeholder initial (replace with your name)
  chapterDate: "May 2027",
  promEventLine: "Prom Night",
};

export function detectStoryMode() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get("mode") === "proposal" ? "proposal" : "promposal";
  } catch (_err) {
    return "promposal";
  }
}

export const WORLD_WIDTH = 16800;

export const BIOMES = [
  {
    id: "meadow",
    act: "ACT I",
    name: "SUNLIT POPPY MEADOW",
    whisper: "Twelve notes along the walk. Start at the mailbox.",
    x0: 0,
    x1: 1800,
    music: "meadow",
    groundRow: 0,
    tint: null,
  },
  {
    id: "cliffside",
    act: "ACT II",
    name: "WINDMILL AQUEDUCT",
    whisper: "Windmill ridge ahead. Two kites tied by the fence before the canyon bridge.",
    x0: 1800,
    x1: 3600,
    music: "cliffside",
    groundRow: 0,
    tint: "rgba(255, 232, 200, 0.05)",
  },
  {
    id: "orchard",
    act: "ACT III",
    name: "AMBER ORCHARD & CIDER MILL",
    whisper: "Apple trees and the cider stall uphill. Watch for loose barrels.",
    x0: 3600,
    x1: 5400,
    music: "orchard",
    groundRow: 0,
    tint: "rgba(229, 150, 56, 0.09)",
  },
  {
    id: "bamboo",
    act: "ACT IV",
    name: "BAMBOO LANTERN GROVE",
    whisper: "The street lanterns are all out. Hit the three wind-bells to wake the fireflies.",
    x0: 5400,
    x1: 7200,
    music: "bamboo",
    groundRow: 4,
    tint: "rgba(46, 92, 92, 0.14)",
  },
  {
    id: "lotus",
    act: "ACT V",
    name: "WISTERIA LOTUS POND",
    whisper: "Pond's raining ahead. Still owe you a stone-skipping rematch.",
    x0: 7200,
    x1: 9000,
    music: "lotus",
    groundRow: 5,
    tint: "rgba(204, 120, 146, 0.12)",
  },
  {
    id: "glasshouse",
    act: "ACT VI",
    name: "FIREFLY GLASSHOUSE",
    whisper: "Glasshouse lights ahead and the night market right down the lane.",
    x0: 9000,
    x1: 11200,
    music: "glasshouse",
    groundRow: 5,
    tint: "rgba(250, 214, 114, 0.08)",
  },
  {
    id: "ruins",
    act: "ACT VII",
    name: "TWILIGHT RUIN TERRACE",
    whisper: "Thick fog along the trail. Listen for my whistle, then the clocktower.",
    x0: 11200,
    x1: 13700,
    music: "ruins",
    groundRow: 4,
    tint: "rgba(46, 63, 120, 0.18)",
  },
  {
    id: "shrine",
    act: "ACT VIII",
    name: "MOONLIT SHRINE & FOREVER PIER",
    whisper: "Frozen lake ahead, then the Wishing Tree past the gate.",
    x0: 13700,
    x1: WORLD_WIDTH + 1,
    music: "shrine",
    groundRow: 5,
    tint: null,
  },
];

// Collectible token metadata for keepsakes / companion gifts shown in Journal [J].
export const ITEM_CATALOG = {
  poppies: { label: "Scarlet Poppies", target: 3, hint: "Meadow wildflowers" },
  bunny_charm: { label: "Bunny Ribbon Charm", target: 1, hint: "Pet a meadow bunny" },
  waterfall_mist: { label: "Mist-Washed Seal", target: 1, hint: "Stand in Act II waterfall mist" },
  wind_bells: { label: "Bamboo Wind-Bells", target: 3, hint: "Jump through 3 iron bells" },
  firefly_jar: { label: "Firefly Lantern Jar", target: 1, hint: "Outrun the Jade Pool swarm" },
  umbrella_charm: { label: "Paper Umbrella Charm", target: 1, hint: "Meet him under Act V rain willow" },
  pond_calm: { label: "Lotus Ripple Seal", target: 3, hint: "Ripple the pond 3x or sit by a frog" },
  dusk_crystals: { label: "Dusk Dew Crystals", target: 2, hint: "High crumbling ruin ledges" },
  wishing_ribbon: { label: "Wishing Ribbon", target: 1, hint: "Gift from him before the shrine" },
  festival_cider: { label: "Orchard Granny's Festival Cider", target: 1, hint: "Save the runaway cider cart" },
  pond_charm: { label: "3rd IOU Slip (Lotus Pebble)", target: 1, hint: "Win the Skipping Stones bet (+1 IOU on top of the 2 he owes)" },
};

export const SECRET_CATALOG = [
  { id: "firefly-parade", title: "Secret I: Firefly Parade", hint: "Wake the Giant Cat, then press E by the cat again." },
  { id: "rainy-bench", title: "Secret II: Rainy Bench", hint: "Crouch calmly (S) beside him or the willow bench during Act V rain." },
  { id: "starlight-echo", title: "Secret III: Starlight Echo", hint: "Collect all 4 Polaroid frames or all 6 Memory Stars." },
];

export function biomeAt(x) {
  return BIOMES.find((b) => x >= b.x0 && x < b.x1) || BIOMES[BIOMES.length - 1];
}

// 12-part connected love story (Acts I-VIII: GAEE sugar-powder spark -> 4 awesome months -> rain walk -> honest promise -> Wishing Tree).
export const LETTERS = [
  {
    id: "before-sunrise",
    index: 1,
    biomeId: "meadow",
    landmark: "Sunlit Mailbox",
    x: 136,
    y: 162,
    expression: "happy",
    emote: 0,
    task: { type: "free", label: "Waiting at the mailbox" },
    title: "01. SUGAR CUBES OR POWDER",
    salutation: "Before you run off.",
    paragraphs: [
      "First time we really talked was outside the canteen during GAEE's induction before the shutters had even opened.",
      "I was trying to figure out how to ruin my roommate's week, so I turned to you and asked: sugar cubes or powdered sugar - which one messes him up longer if I spread it inside his closet?",
      "I figured you'd just laugh and call me dumb. Instead you actually sat there, thought about which one sticks to clothes worse, and gave me your whole reasoning like it mattered. I remember thinking right then, alright yeah, I'm going to like talking to her.",
      "You ended up dating someone else right after, and somehow hanging out with you those next four months still beat everything else in my week.",
      "Walk around whenever you feel like it - I hid eleven more notes down the road with things I never really said out loud back then.",
    ],
    sign: "still glad I sat near you that evening",
  },
  {
    id: "half-a-second",
    index: 2,
    biomeId: "meadow",
    landmark: "Poppy Brook Overlook",
    x: 1396,
    y: 150,
    expression: "blush",
    emote: 1,
    task: { type: "poppies", need: 3, label: "Found by Poppy Brook Overlook" },
    title: "02. BAD SNACKS AND ONE EARPHONE",
    salutation: "Still not trusting your food picks.",
    paragraphs: [
      "You hyped up that little stall behind the back gate the entire walk over like it was going to change my life. Then the plates came out lukewarm, the chutney burned my mouth off for no reason, and my paper plate bent in half and got red sauce all over my thumb.",
      "Best part was you fanning your tongue with your notebook while still refusing to admit you picked a 4 out of 10 spot. Neither of us got up to leave - we just sat on that low wall laughing for another forty minutes.",
      "Then there was the evening we let the earlier shuttle leave right in front of us just because we weren't done with that album you wanted me to hear. Ended up walking the long road back sharing wired earphones, the cord tugging us closer every time one of us drifted sideways.",
      "Mine kept popping out every time you turned fast for a stray dog or a crooked shop sign. After the third time I gave up fixing the wire and just walked right up next to your shoulder.",
    ],
    sign: "put that album on again sometime",
  },
  {
    id: "boring-tuesdays",
    index: 3,
    biomeId: "cliffside",
    landmark: "High Windmill Ledge",
    x: 2236,
    y: 104,
    expression: "thoughtful",
    emote: 6,
    task: { type: "bunny", need: 1, label: "Found on the High Windmill Ledge" },
    title: "03. BEFORE YOU LAUGH",
    salutation: "Worst poker face alive.",
    paragraphs: [
      "I don't think you realize how fast your face gives you away before you even start telling me something funny.",
      "You'll get two words into a story, look down, bite your lip trying to hold back a grin, and start cracking up before you even reach the actual joke.",
      "I never say anything when you do it because watching you lose that fight gets me every time. Same thing when you squint from the back row and stubbornly pretend you don't need your glasses.",
      "That version of you - the one not trying to look cool - is what I always catch myself smiling at.",
    ],
    sign: "wear your glasses though",
  },
  {
    id: "rough-edges",
    index: 4,
    biomeId: "cliffside",
    landmark: "Aqueduct Crumble Span",
    x: 3168,
    y: 124,
    expression: "sparkle",
    emote: 2,
    task: { type: "waterfall", need: 1, label: "Found by the Aqueduct Waterfall" },
    title: "04. YOU WORRY MORE THAN I DO",
    salutation: "Someone clearly worries for both of us.",
    paragraphs: [
      "I barely ever think about my own health and we both know it. If I'm running on zero sleep, forgetting to eat, or about to go do something completely insane, it doesn't even cross my mind that something bad could happen to me.",
      "Then I mention it to you for two seconds and you're already stressed out asking if I'm trying to get myself killed, worrying ten times harder about me than I ever do.",
      "You don't even think before doing it either - you just start scolding me into eating or sleeping like keeping this idiot alive is somehow your job.",
      "I usually just laugh when you get mad at me for being reckless because I'm bad at taking it seriously out loud. Still, you're the only reason I actually stop and think twice now.",
    ],
    sign: "i'll stay alive, don't stress",
  },
  {
    id: "heavy-head",
    index: 5,
    biomeId: "bamboo",
    landmark: "Upper Bamboo Canopy",
    x: 5980,
    y: 96,
    expression: "hug_letter",
    emote: 0,
    task: { type: "bells", need: 3, label: "Found in the Upper Bamboo Canopy" },
    title: "05. STOP APOLOGIZING",
    salutation: "Stop opening texts with sorry.",
    paragraphs: [
      "Half your texts still start with 'sorry for bothering you' right before you say something that fixes my whole evening.",
      "You'll send a four-minute voice note about your day or some stray cat you saw, stop right in the middle to say you're talking too much, and apologize for it.",
      "I have never once put a single voice note from you on 2x speed. Half the time I wait until I'm alone in my room just so I can listen to all of it properly.",
      "Don't ever apologize for texting me. Send the ten-minute voice notes too - I want to hear all of them.",
    ],
    sign: "never annoying, ever",
  },
  {
    id: "borrow-eyes",
    index: 6,
    biomeId: "bamboo",
    landmark: "Hidden Torii Alcove",
    x: 6912,
    y: 150,
    expression: "sparkle",
    emote: 2,
    task: { type: "chase", need: 1, label: "Found in the Hidden Torii Alcove" },
    title: "06. THE RAIN WALK",
    salutation: "Getting caught in the rain.",
    paragraphs: [
      "Remember when it started pouring the exact second we stepped outside and we had to sprint under that tiny blue chai-stall roof? Neither of us had an umbrella and my jacket barely covered one of your shoulders.",
      "We were standing there soaked and you immediately went 'okay we need tea right now' like there was nothing else to discuss.",
      "We squeezed onto that wobbly wet bench while rain splashed all over our shoes, holding onto hot cups just so our fingers would stop freezing.",
      "Walked back soaked with fogged-up glasses, dragging my feet just so I didn't have to say bye yet.",
    ],
    sign: "worth getting drenched",
  },
  {
    id: "sorry-habit",
    index: 7,
    biomeId: "lotus",
    landmark: "Weeping Wisteria Pier",
    x: 8312,
    y: 138,
    expression: "happy",
    emote: 0,
    task: { type: "gift_umbrella", need: 1, label: "Found on Weeping Wisteria Pier" },
    title: "07. WITHOUT THE PUNCHLINE",
    salutation: "Stuff I never really talk about.",
    paragraphs: [
      "Usually I don't share anything about my past life unless it's something I can turn into a joke. When other people break things, I'm used to gluing the pieces back together myself without letting anyone see.",
      "With you I somehow ended up telling you more of my real past than I have ever told anyone. Half the time I didn't even plan to bring it up - talking to you just felt easy enough that I kept going.",
      "You didn't act weird about any of it or treat me like I was fragile. You just sat there and heard me out.",
      "I don't hand that stuff to anyone. Knowing you heard all of it and didn't pull away means more than I'll admit out loud.",
    ],
    sign: "trust you with all of it",
  },
  {
    id: "five-forty-pm",
    index: 8,
    biomeId: "lotus",
    landmark: "Mid-Pond Lilypad Isle",
    x: 8580,
    y: 120,
    expression: "thoughtful",
    emote: 0,
    task: { type: "calm_pond", need: 3, label: "Found on the Mid-Pond Lilypad Isle" },
    title: "08. ZERO HESITATION",
    salutation: "How fast the filter comes off with us.",
    paragraphs: [
      "Look, I still say the wildest, most shameless dirty stuff to you without thinking twice, because with you I never worry about being judged for it.",
      "I don't have to water anything down or watch my mouth around you. I can drop something completely unfiltered mid-sentence and you throw it right back at me.",
      "And ten minutes later we're standing in a room full of people acting totally innocent. Nobody else gets that side of us.",
    ],
    sign: "no filter, no fear of being judged",
  },
  {
    id: "no-movie-lines",
    index: 9,
    biomeId: "ruins",
    landmark: "Mossy Ruin Arch",
    x: 11684,
    y: 132,
    expression: "blush",
    emote: 1,
    task: { type: "lanterns", need: 4, label: "Found by the Mossy Ruin Arch" },
    title: "09. ALMOST DELETED THIS",
    salutation: "1:17 AM, writing this myself.",
    paragraphs: [
      "Whenever something good happens in my day now, you're the first person I want to text - before I even tell my closest friends. Same thing when a day sucks, because one dry reply from you fixes my mood faster than anything else.",
      "I know half the time I just mess around, talk reckless, or turn everything into a joke, so it probably doesn't always look like I sit down and write soft things.",
      "I've literally been sitting here at 1:17 AM writing and rewriting these letters myself, deleting lines whenever they sounded fake, just trying to say this in my own actual words.",
      "I'm way too far gone on you to keep joking around it, so I wanted you to read it straight.",
    ],
    sign: "meant every word of these",
  },
  {
    id: "quiet-panic",
    index: 10,
    biomeId: "ruins",
    landmark: "Lantern Cliff Overlook",
    x: 12424,
    y: 102,
    expression: "blush",
    emote: 0,
    task: { type: "crystals", need: 2, label: "Found at Lantern Cliff Overlook" },
    title: "10. 5:24 AM TO 6:34 AM",
    salutation: "That 5 AM fake breakup.",
    paragraphs: [
      "Remember staying up past 5 AM playing out that fake breakup in chat? Started with dumb jokes about 'sent to 6 others', Feviquick on smashed glass, and arguing over whether the score was 1-0 or 1-1.",
      "Then around six in the morning neither of us was really acting anymore. You hit me with that temporary oxygen tank and entire-sky line, and suddenly we were talking about getting on a crashing plane hoping to grow wings - 'then we crash together, we'll let the world see that we flew together, and let the afterlife write the rest' - until you typed 'u win' and winning didn't even matter anymore.",
      "Even knowing the whole argument was pretend, acting like I was losing you hurt in my chest. Remember what I said at 6:31 AM - that you never know until it's too late, you just gotta take the leap? Sitting there at 6:34 AM, every excuse I had fell apart. I knew I wanted you.",
      "That exact morning is why I told you I was getting you a gift. After that, pretending with you wasn't enough anymore.",
    ],
    sign: "taking the leap - here's the gift",
  },
  {
    id: "not-an-address",
    index: 11,
    biomeId: "shrine",
    landmark: "Starlight Mirror Lake",
    x: 14428,
    y: 134,
    expression: "sparkle",
    emote: 2,
    task: { type: "gift_ribbon", need: 1, label: "Found by Starlight Mirror Lake" },
    title: "11. A WHOLE PIXELATED WORLD FOR YOU",
    salutation: "Didn't want to leave this to a text.",
    paragraphs: [
      "I built this whole pixelated world for you because a normal text message never felt big enough for how happy you make me.",
      "Every hill, lantern, dumb dog fight, and hidden note in here is just me refusing to phone this in.",
      "Didn't want a crowded hallway or a safe joke to hide behind. I wanted a corner that's just ours - no clock, no filter, nobody waiting on us to wrap up.",
      "One last note waits past the Shrine steps. Go read it.",
    ],
    sign: "walk right ahead",
  },
  {
    id: "last-ribbon",
    index: 12,
    biomeId: "shrine",
    landmark: "Shrine Torii Steps",
    x: 15388,
    y: 146,
    expression: "bouquet",
    emote: 0,
    task: { type: "stars_or_letters", need: 3, label: "Handed over after Barkus by the Shrine Steps" },
    title: "12. MY HOME, MY SHADE",
    salutation: "Before you step under the tree.",
    paragraphs: [
      "There was one message I typed to you at 5:49 AM that stopped being part of any act the second I sent it, and I didn't want to leave it buried inside a fake fight.",
      "You are my home - the one I come running to every time the world gets heavier. You are my shade - the one place I can come to be weak in, the one I trust the most to hold me together when I'm falling apart.",
      "All this time I could stand tall because I knew I had you to piece me back together whenever I falter. And if anyone ever tells our story, I refuse to let the ending be that he was loved like no one else and acted like a coward.",
      "Done hiding behind jokes. Walk up under the Wishing Tree - I'm asking you for real.",
    ],
    sign: "waiting under the tree",
  },
];

// 6 optional hidden stars spread across the 16800px 8-biome valley.
export const MEMORY_STARS = [
  { id: "ms-1", biome: "meadow", x: 1044, y: 142, line: "Star 1: Sugar cubes vs sugar powder at GAEE's induction." },
  { id: "ms-2", biome: "cliffside", x: 2860, y: 132, line: "Star 2: Back-gate stall, lukewarm plates, 4/10." },
  { id: "ms-3", biome: "orchard", x: 4680, y: 140, line: "Star 3: Wired earphones yanked out by every street dog." },
  { id: "ms-4", biome: "lotus", x: 8148, y: 146, line: "Star 4: That blue chai-shop awning in the rain." },
  { id: "ms-5", biome: "glasshouse", x: 9920, y: 138, line: "Star 5: Still pretending you didn't need your glasses." },
  { id: "ms-6", biome: "shrine", x: 14612, y: 158, line: "Star 6: That 1:17 AM rewrite session for these notes." },
];

export const SECRET_LETTER_13 = {
  id: "not-hidden",
  title: "P.S. YOU ACTUALLY FOUND ALL TWELVE",
  salutation: "Okay, you didn't miss a single one.",
  paragraphs: [
    "You really climbed every ledge and checked every corner so not one note I hid out here went unread.",
    "I put stuff in those twelve pages I normally bury under ten layers of jokes, because if I tried saying all of it to your face in one sitting I'd probably fold halfway through.",
    "Read every single word, huh? Good - I meant all of them. And don't think this clears my IOUs; late-night food's still on me.",
  ],
  sign: "no take-backs",
};

export const BONUS_CAT_NOTE = {
  id: "cat-alcove",
  title: "BONUS NOTE - BY THE CAT",
  salutation: "Knew you wouldn't skip the cat.",
  paragraphs: [
    "I hid an extra note back here because I knew the second you saw a sleepy cat in the grass, the rest of the map could wait.",
    "You act tough all week and then immediately melt on the sidewalk talking to a stray cat like it's about to answer you back.",
    "Also yes, you're still better with street cats than you are with people. Take your time.",
  ],
  sign: "say hi to him for me",
};

export const LANTERN_WHISPERS = {
  "l-meadow-1": "Saved here. Thorns just snag and bounce you out.",
  "l-cliff-1": "Red mushrooms reach the upper windmill ledges.",
  "l-cliff-2": "Hold S behind the stone walls when wind picks up.",
  "l-orchard-1": "Shake the apple trees with E. Cider stall is east.",
  "l-bamboo-1": "Halfway through. Three bells hang overhead.",
  "l-lotus-1": "Rain picks up past here. Grab the red umbrella.",
  "l-lotus-2": "Click the water or sit near a frog. Bench is under the willow.",
  "l-glass-1": "Glasshouse ahead. Try the gramophone inside.",
  "l-glass-course": "Canal ahead. The boat and awning catch any miss.",
  "l-glass-exit": "Past the canal. Ruins are right ahead.",
  "l-ruins-1": "Dark up here. Ring all four echo pedestals.",
  "l-ruin-course": "Windy canyon ahead. Banners below bounce you back up.",
  "l-ruin-exit": "Past the canyon. Shrine gate is east.",
  "l-shrine-1": "Past this gate: Wishing Tree and the pier.",
};

export function getReactivePostscript(stats, letter, playerState = null) {
  if (!letter || letter.id === "before-sunrise") return null;
  if (letter.dynamicNote) {
    const dyn = letter.dynamicNote(stats.choices);
    if (dyn) return dyn;
  }
  if (stats.returnedIds.has(letter.id)) {
    return "You actually came back for this one.";
  }
  if (playerState && playerState.dirt > 0.45 && letter.index >= 2) {
    return "Half the mud bank is on your boots.";
  }
  if (playerState && playerState.wetness > 0.45 && !playerState.inRain && letter.index >= 4) {
    return "Still soaked from the pond. Stand by a lantern to dry off.";
  }
  if (stats.thornHits >= 3 && letter.index >= 4 && letter.index < 12) {
    return "Rough run through the thorns, huh.";
  }
  if (stats.memoryIds.size >= 3 && letter.index >= 6) {
    return `You even found ${stats.memoryIds.size} of those hidden stars.`;
  }
  if (stats.litLanternIds.size >= 4 && stats.foundIds.size >= 6) {
    return `You lit ${stats.litLanternIds.size} lanterns along the way.`;
  }
  if (stats.routeScore?.highroad > stats.routeScore?.waterside + 2 && letter.index >= 4) {
    return "Took the high ledges instead of the easy path.";
  }
  if (stats.routeScore?.waterside > stats.routeScore?.highroad + 2 && letter.index >= 6) {
    return "Took your time down by the water.";
  }
  if (stats.skippedIds.size === 0 && stats.foundIds.size >= 4) {
    return "Haven't skipped a single note yet.";
  }
  if (stats.skippedIds.size >= 4) {
    return "Skipped a few back there, glad you grabbed this one.";
  }
  return null;
}

export function getClimaxPayload(mode, stats) {
  const name = PERSONAL_CONFIG.herNickname || "you";
  const sign = PERSONAL_CONFIG.yourName ? `- ${PERSONAL_CONFIG.yourName}` : "- me";
  const isProposal = mode === "proposal";
  const found = stats.foundIds.size;

  const promiseEcho =
    stats.choices.promise === "honest"
      ? "And I won't hide what I mean from you."
      : stats.choices.promise === "laugh"
        ? "Still planning to make you laugh through the worst days."
        : stats.choices.promise === "gentle"
          ? "I'm not going anywhere on the bad days."
          : "";

  const routeEcho =
    stats.routeScore?.highroad > stats.routeScore?.waterside
      ? "You even climbed the high ledges on the way here."
      : stats.routeScore?.waterside > 0
        ? "You took your time down by the water."
        : "";

  const lights = Array.isArray(stats.memory?.festivalLights) ? stats.memory.festivalLights : [];
  const wishEcho = lights.length > 0 || stats.memory?.clocktowerWish
    ? "That wish up on the clocktower I wouldn't tell you? Yeah, it was you."
    : "";
  const festivalReveal =
    "I built this whole pixelated world because a text message never felt big enough, and the entire time I knew what I wanted to ask you at the end.";

  let gritEcho = "";
  const failMap = stats.memory?.fails || {};
  const failLabels = {
    bridge: "that collapsing canyon bridge",
    kite: "those tangling ridge kites",
    cart: "Orchard Granny's runaway cider cart",
    fireflies: "the bamboo firefly swarm",
    rain_dance: "our puddle waltz in the rain",
    fog: "finding me through the silver fog",
    tower: "the starlight clocktower gears",
    ice: "hauling me out of the frozen lake",
    barkus: "getting past Barkus on the snow pass",
  };
  let maxFailId = null;
  let maxFails = 0;
  for (const [k, v] of Object.entries(failMap)) {
    if (Number(v) > maxFails && failLabels[k]) {
      maxFails = Number(v);
      maxFailId = k;
    }
  }
  if (maxFailId && maxFails >= 2) {
    gritEcho = `Even when ${failLabels[maxFailId]} pushed back, you figured it out and didn't quit.`;
  } else if (lights.includes("ice_rescue")) {
    gritEcho = "You pulled me out of a frozen lake tonight.";
  } else if (lights.includes("fog_reunion")) {
    gritEcho = "You followed my whistle all the way through the fog.";
  } else {
    gritEcho = routeEcho;
  }

  if (isProposal) {
    return {
      eyebrow: "UNDER THE WISHING TREE - LANTERN FESTIVAL",
      question: "Will you marry me?",
      lead: `${wishEcho} ${festivalReveal} ${gritEcho} ${promiseEcho}`.replace(/\s+/g, " ").trim(),
      oneMoreThing:
        "Didn't want crowds or cameras watching us. Just wanted something I made myself for you.",
      yesTitle: "Finally. Worth every late night building this.",
      yesBody: `${lights.length > 0 || found > 0 ? `(${found}/${LETTERS.length} notes, ${lights.length}/8 lanterns, ${stats.memoryIds.size}/${MEMORY_STARS.length} stars.) ` : ""}Save the photo strip below whenever you want.`,
      talkReply: "No rush. Talk to me in person whenever you're ready.",
      sign,
      eventTag: `${name.toUpperCase()} - LANTERN FESTIVAL FOREVER NOTE`,
    };
  }

  return {
    eyebrow: `WISHING TREE - ${PERSONAL_CONFIG.promEventLine.toUpperCase()}`,
    question: "Will you go to prom with me?",
    lead: `${wishEcho} ${festivalReveal} ${gritEcho} I really want to go with you.`.replace(/\s+/g, " ").trim(),
    oneMoreThing:
      "Didn't want some loud poster in front of fifty people. Wanted to build this for you and ask you properly.",
    yesTitle: "Locked in. Good luck backing out now.",
    yesBody: `Locked in for ${PERSONAL_CONFIG.promEventLine}${PERSONAL_CONFIG.chapterDate ? " (" + PERSONAL_CONFIG.chapterDate + ")" : ""}.${lights.length > 0 || found > 0 ? ` (${found}/${LETTERS.length} notes, ${lights.length}/8 lanterns, ${stats.memoryIds.size}/${MEMORY_STARS.length} stars.)` : ""}`,
    talkReply: "No pressure from a pixel game. Talk to me whenever you want.",
    sign,
    eventTag: `${name.toUpperCase()} x ${PERSONAL_CONFIG.promEventLine.toUpperCase()}`,
  };
}

export function buildPathSummary(stats) {
  const lCount = stats.litLanternIds.size;
  const fLights = Array.isArray(stats.memory?.festivalLights) ? stats.memory.festivalLights.length : 0;
  const tags = [`${stats.foundIds.size}/${LETTERS.length} letters`];
  if (fLights > 0) tags.push(`${fLights}/8 festival lights`);
  if (stats.memory?.barkusBefriended) tags.push("Befriended Barkus");
  if (stats.memoryIds.size > 0) tags.push(`${stats.memoryIds.size}/${MEMORY_STARS.length} stars`);
  if (stats.polaroidIds?.size > 0) tags.push(`${stats.polaroidIds.size}/4 photos`);
  if (stats.secretsFound?.size > 0) tags.push(`${stats.secretsFound.size}/3 secrets`);
  if (stats.sidequestsDone?.size > 0) tags.push(`${stats.sidequestsDone.size}/6 sidequests`);
  if (stats.chaseWon) tags.push("Outran fireflies");
  if (stats.bonusCatRead) tags.push("Woke the cat");
  if (stats.routeScore?.highroad > stats.routeScore?.waterside) tags.push("Highroad walker");
  else if (stats.routeScore?.waterside > 0) tags.push("Waterside wanderer");
  if (lCount > 0) tags.push(`${lCount} lantern${lCount === 1 ? "" : "s"} lit`);
  if (stats.returnedIds.size > 0) tags.push(`Went back for ${stats.returnedIds.size}`);
  return tags;
}
