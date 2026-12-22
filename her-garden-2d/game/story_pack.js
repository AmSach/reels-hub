// =========================================================================
// SAMPLE / PLACEHOLDER LOVE STORY PACK (clearly marked demo arc for testing)
// -------------------------------------------------------------------------
// This file currently uses a realistic FICTIONAL sample story (first meeting
// over borrowed charger/notes -> canteen momos -> rain walk -> prom-posal)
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

export const WORLD_WIDTH = 5760;

export const BIOMES = [
  {
    id: "meadow",
    act: "ACT I",
    name: "SUNLIT POPPY MEADOW",
    whisper: "Morning. Twelve notes tucked between here and the tree at the end.",
    x0: 0,
    x1: 960,
    music: "meadow",
    groundRow: 0,
    tint: null,
  },
  {
    id: "cliffside",
    act: "ACT II",
    name: "WINDMILL AQUEDUCT",
    whisper: "Higher ledges ahead. Jump on the red mushrooms.",
    x0: 960,
    x1: 1920,
    music: "cliffside",
    groundRow: 0,
    tint: "rgba(255, 232, 200, 0.05)",
  },
  {
    id: "bamboo",
    act: "ACT III",
    name: "BAMBOO LANTERN GROVE",
    whisper: "Briars by the gate. You've got a double jump.",
    x0: 1920,
    x1: 2880,
    music: "bamboo",
    groundRow: 4,
    tint: "rgba(46, 92, 92, 0.14)",
  },
  {
    id: "lotus",
    act: "ACT IV",
    name: "WISTERIA LOTUS POND",
    whisper: "Lilypads dip if you wait too long.",
    x0: 2880,
    x1: 3840,
    music: "lotus",
    groundRow: 5,
    tint: "rgba(204, 120, 146, 0.12)",
  },
  {
    id: "ruins",
    act: "ACT V",
    name: "TWILIGHT RUIN TERRACE",
    whisper: "Getting dark. Light the lanterns as you go.",
    x0: 3840,
    x1: 4800,
    music: "ruins",
    groundRow: 4,
    tint: "rgba(46, 63, 120, 0.18)",
  },
  {
    id: "shrine",
    act: "ACT VI",
    name: "MOONLIT WISHING SHRINE",
    whisper: "Almost there. Walk right up to the tree.",
    x0: 4800,
    x1: WORLD_WIDTH + 1,
    music: "shrine",
    groundRow: 5,
    tint: null,
  },
];

export function biomeAt(x) {
  return BIOMES.find((b) => x >= b.x0 && x < b.x1) || BIOMES[BIOMES.length - 1];
}

// 12-part connected fictional sample love story (Acts I-VI: start -> moments -> rough week -> realization -> ask).
export const LETTERS = [
  {
    id: "before-sunrise",
    index: 1,
    biomeId: "meadow",
    landmark: "Sunlit Mailbox",
    x: 108,
    y: 162,
    expression: "happy",
    emote: 0,
    title: "01. THE CHARGER TEXT",
    salutation: "Before you run off.",
    paragraphs: [
      "Still funny to me that all of this started because my phone died at 8% in the second-floor library and you looked annoyed before handing me your spare charger anyway.",
      "I left twelve short notes between here and the tree at the end. Watch the thorns and the deep water, they aren't bad. Press G anytime if you want the wind to show which way the next one is.",
    ],
    choice: {
      key: "pace",
      prompt: "How are you running this?",
      options: [
        { id: "breeze", label: "Follow the wind", reply: "Easy. Let it drag you east.", emote: 2, expr: "sparkle" },
        { id: "highroad", label: "Find every secret", reply: "Check up above the mushrooms.", emote: 4, expr: "happy" },
        { id: "slow", label: "Just take my time", reply: "Best way to read it anyway.", emote: 0, expr: "blush" },
      ],
    },
    sign: "yes, i still owe you a charger cable",
  },
  {
    id: "half-a-second",
    index: 2,
    biomeId: "meadow",
    landmark: "Poppy Brook Overlook",
    x: 742,
    y: 152,
    expression: "blush",
    emote: 1,
    title: "02. BAD CANTEEN MOMOS",
    salutation: "That Tuesday after lab.",
    paragraphs: [
      "You swore the stall by the back gate had the best momos in town. They were lukewarm, the chutney tried to kill both of us, and you still defended them with your whole chest.",
      "I knew I liked hanging around you when we sat on that concrete wall for an extra forty minutes after finishing them just so neither of us had to head back to the hostel yet.",
    ],
    sign: "still not trusting your food reviews",
  },
  {
    id: "boring-tuesdays",
    index: 3,
    biomeId: "cliffside",
    landmark: "High Windmill Ledge",
    x: 1212,
    y: 104,
    expression: "thoughtful",
    emote: 6,
    title: "03. ONE EARPHONE EACH",
    salutation: "Your playlist won, obviously.",
    paragraphs: [
      "We took the long route back from the metro station just because we didn't want to pause the album halfway through. One wired earphone tucked in each side, getting yanked out every time you pointed at a dog across the street.",
      "Honestly, that's still my favorite kind of evening. No big reservation, no plan, just walking slower on purpose.",
    ],
    choice: {
      key: "memoryVibe",
      prompt: "Which kind of evening wins for you?",
      options: [
        { id: "quiet", label: "Long walk, no plan", reply: "Same. Best pace.", emote: 0, expr: "blush" },
        { id: "laughs", label: "Late-night dumb jokes", reply: "Still my favorite sound.", emote: 6, expr: "happy" },
        { id: "talks", label: "2 AM coffee rants", reply: "Always runs past 3 AM.", emote: 2, expr: "thoughtful" },
      ],
    },
    sign: "queue the same song next time",
  },
  {
    id: "rough-edges",
    index: 4,
    biomeId: "cliffside",
    landmark: "Aqueduct Crumble Span",
    x: 1708,
    y: 124,
    expression: "sparkle",
    emote: 2,
    title: "04. BEFORE YOU LAUGH",
    salutation: "You give yourself away every time.",
    paragraphs: [
      "Right before you tell a story that cracked you up, you try to keep a straight face for two seconds and fail before even hitting the point. I stopped telling you I notice because I didn't want you to hide it.",
      "Same with the way you squint at small text and refuse to wear your glasses until someone threatens you.",
    ],
    sign: "wear the glasses",
  },
  {
    id: "heavy-head",
    index: 5,
    biomeId: "bamboo",
    landmark: "Upper Bamboo Canopy",
    x: 2210,
    y: 96,
    expression: "hug_letter",
    emote: 0,
    title: "05. EXAM WEEK MESS",
    salutation: "Remember that Friday at 11 PM?",
    paragraphs: [
      "Nothing was going right that week. You bombed a quiz you actually studied for, spilled iced tea right onto your printed notes, and sat there trying not to look tired.",
      "I brought two terrible vending-machine coffees and listened to you vent for an hour straight. Somehow watching you still crack a joke in the middle of a terrible week made me like you ten times more.",
    ],
    sign: "you're allowed to have bad days",
  },
  {
    id: "borrow-eyes",
    index: 6,
    biomeId: "bamboo",
    landmark: "Hidden Torii Alcove",
    x: 2746,
    y: 152,
    expression: "sparkle",
    emote: 2,
    title: "06. STOP APOLOGIZING",
    salutation: "You weren't being annoying once.",
    paragraphs: [
      "Half your texts start with 'sorry for bothering you' right before telling me the highlight of my whole day. You ramble for four minutes on a voice note and then apologize like you gave me homework.",
      "I actually put it on 1x speed and listen. Don't shrink down just to stay polite.",
    ],
    choice: {
      key: "atmosphere",
      prompt: "Pick what the sky does from here:",
      options: [
        { id: "fireflies", label: "More fireflies", reply: "Extra fireflies lit up ahead.", emote: 2, expr: "sparkle" },
        { id: "lanterns", label: "Floating lanterns", reply: "Sending warm lanterns up.", emote: 0, expr: "happy" },
        { id: "petals", label: "More petals", reply: "Turned the breeze up for you.", emote: 1, expr: "blush" },
      ],
    },
    sign: "seriously mean it",
  },
  {
    id: "sorry-habit",
    index: 7,
    biomeId: "lotus",
    landmark: "Weeping Wisteria Pier",
    x: 3140,
    y: 140,
    expression: "happy",
    emote: 0,
    title: "07. THE RAIN WALK",
    salutation: "Zero umbrella, terrible decision.",
    paragraphs: [
      "It poured the exact minute we stepped out of the auditorium. We ducked under the tiny blue awning by the chai shop, both completely soaked, laughing at how my jacket barely covered one shoulder.",
      "That was the first evening I looked at you and went, okay yeah, I'm not even pretending to play this cool anymore.",
    ],
    sign: "jacket still smells like rain",
  },
  {
    id: "five-forty-pm",
    index: 8,
    biomeId: "lotus",
    landmark: "Mid-Pond Lilypad Isle",
    x: 3638,
    y: 120,
    expression: "blush",
    emote: 1,
    title: "08. NOT AWKWARD",
    salutation: "Sitting quiet on the terrace.",
    paragraphs: [
      "With most people, a pause in the conversation makes me scramble for something to say. With you, sitting there watching traffic lights turn red and green without saying a word felt weirdly peaceful.",
      "I never leave hanging out with you feeling drained. That doesn't happen often.",
    ],
    dynamicNote: (choices) => {
      if (choices.memoryVibe === "quiet") return "Matches what you picked earlier: no plan, just good company.";
      if (choices.memoryVibe === "laughs") return "Right after the dumb jokes stop, sitting quiet with you hits just as good.";
      if (choices.memoryVibe === "talks") return "Still nice even after a 2 AM coffee rant finally runs out of fuel.";
      return null;
    },
    sign: "easy to sit beside",
  },
  {
    id: "no-movie-lines",
    index: 9,
    biomeId: "ruins",
    landmark: "Mossy Ruin Arch",
    x: 4108,
    y: 132,
    expression: "thoughtful",
    emote: 0,
    title: "09. IF WE DISAGREE",
    salutation: "Keeping this part honest.",
    paragraphs: [
      "Not gonna throw fake movie vows at you. Here's what I can actually promise: when something bugs me, I'll tell you straight instead of going quiet for three days.",
      "And if I screw up, I'll drop the ego and fix it instead of trying to win an argument against someone I care about.",
    ],
    choice: {
      key: "promise",
      prompt: "When things get messy, what matters most to you?",
      options: [
        { id: "honest", label: "Tell me straight", reply: "Deal. Zero mind games.", emote: 0, expr: "thoughtful" },
        { id: "laugh", label: "Don't lose the humor", reply: "Fair. I'll stay goofy when it helps.", emote: 6, expr: "happy" },
        { id: "gentle", label: "Stay patient", reply: "Soft voice first. Always.", emote: 1, expr: "blush" },
      ],
    },
    sign: "plain and simple",
  },
  {
    id: "quiet-panic",
    index: 10,
    biomeId: "ruins",
    landmark: "Lantern Cliff Overlook",
    x: 4592,
    y: 102,
    expression: "blush",
    emote: 0,
    title: "10. ALMOST DELETED THIS",
    salutation: "Typed it at 1:17 AM.",
    paragraphs: [
      "Whenever anything good happens, my thumb automatically goes to your chat before I even think. Whenever something annoying happens, still your chat.",
      "You made me stop acting cooler than I actually am just to fit in. You didn't even lecture me, you just stayed yourself until I caught up.",
    ],
    sign: "glad i left this one in",
  },
  {
    id: "not-an-address",
    index: 11,
    biomeId: "shrine",
    landmark: "Starlight Mirror Lake",
    x: 5112,
    y: 134,
    expression: "sparkle",
    emote: 2,
    title: "11. YOU KNOW ME TOO WELL",
    salutation: "Even the annoying habits.",
    paragraphs: [
      "You know I pace when I'm nervous. You know I never order dessert until I swear I'm full and then steal half of yours. You know which exact song makes me grin every time it shuffles on.",
      "Somehow knowing me this well didn't scare you off. I still don't know how I got that lucky.",
    ],
    sign: "okay maybe you can keep the charger",
  },
  {
    id: "last-ribbon",
    index: 12,
    biomeId: "shrine",
    landmark: "Shrine Torii Steps",
    x: 5476,
    y: 146,
    expression: "bouquet",
    emote: 0,
    title: "12. RIGHT UNDER THE TREE",
    salutation: "Okay, I'll stop stalling.",
    paragraphs: [
      "Yes, building a whole 16-bit pixel game to ask one question is completely extra and you can roast me about it all night. I just didn't want to shove a cardboard sign in front of a crowd or send a lazy two-line text.",
      "Take one more step toward the tree when you're ready.",
    ],
    sign: "here goes nothing",
  },
];

// 6 optional hidden stars (sample quick inside-joke notes).
export const MEMORY_STARS = [
  { id: "ms-1", biome: "meadow", x: 584, y: 142, line: "Star 1: The 8% battery library charger save." },
  { id: "ms-2", biome: "cliffside", x: 1528, y: 132, line: "Star 2: Lukewarm canteen momos, 4/10, great talk." },
  { id: "ms-3", biome: "bamboo", x: 2418, y: 174, line: "Star 3: Wired earphones yanked out by every street dog." },
  { id: "ms-4", biome: "lotus", x: 3392, y: 148, line: "Star 4: That blue chai-shop awning in the rain." },
  { id: "ms-5", biome: "ruins", x: 4326, y: 144, line: "Star 5: Still pretending you didn't need your glasses." },
  { id: "ms-6", biome: "shrine", x: 5218, y: 158, line: "Star 6: Stealing half your dessert after saying I'm full." },
];

export const SECRET_LETTER_13 = {
  id: "not-hidden",
  title: "P.S. YOU GOT ALL 12",
  salutation: "Respect.",
  paragraphs: [
    "You really jumped every thorn patch, waited on the cracked planks, swam the pond, and checked all twelve envelopes.",
    "Thanks for actually slowing down for this. Next cold coffee and questionable momo run is 100% on me.",
  ],
  sign: "deal?",
};

export const LANTERN_WHISPERS = {
  "l-meadow-1": "Checkpoint saved. If thorns poke you, you pop back here.",
  "l-cliff-1": "Try the red mushrooms to reach the high ledges.",
  "l-cliff-2": "Those cracked planks drop fast. Keep moving.",
  "l-bamboo-1": "Halfway there. Good jumps so far.",
  "l-lotus-1": "Sunset ahead. Pond reflects everything.",
  "l-lotus-2": "Click the water if you want ripples.",
  "l-ruins-1": "Pretty dark now. One stretch left.",
  "l-shrine-1": "Right past this gate.",
};

export function getReactivePostscript(stats, letter) {
  if (!letter || letter.id === "before-sunrise") return null;
  if (letter.dynamicNote) {
    const dyn = letter.dynamicNote(stats.choices);
    if (dyn) return dyn;
  }
  if (stats.returnedIds.has(letter.id)) {
    return "Oh nice, you actually turned back for this one.";
  }
  if (stats.thornHits >= 3 && letter.index >= 4) {
    return `Took ${stats.thornHits} thorn pokes getting here and didn't quit.`;
  }
  if (stats.memoryIds.size >= 3 && letter.index >= 6) {
    return `You even caught ${stats.memoryIds.size} of the hidden stars.`;
  }
  if (stats.litLanternIds.size >= 4 && stats.foundIds.size >= 6) {
    return `You lit ${stats.litLanternIds.size} lanterns on the way through.`;
  }
  if (stats.skippedIds.size === 0 && stats.foundIds.size >= 4) {
    return "Haven't missed a single note yet.";
  }
  if (stats.skippedIds.size >= 4) {
    return "Skipped a few earlier, still glad you stopped for this one.";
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
      ? "And yeah, I'll stay honest with you."
      : stats.choices.promise === "laugh"
        ? "Promise to keep trying to make you laugh through the weird stuff."
        : stats.choices.promise === "gentle"
          ? "I'll stay patient, even on the messy days."
          : "";

  const vibeEcho =
    stats.choices.memoryVibe === "quiet"
      ? "even a plain walk with no plan beats anything else with you"
      : stats.choices.memoryVibe === "laughs"
        ? "you're still the funniest person I talk to"
        : stats.choices.memoryVibe === "talks"
          ? "I still look forward to talking to you every night"
          : "I genuinely just like having you around";

  if (isProposal) {
    return {
      eyebrow: "UNDER THE WISHING TREE",
      question: "Will you marry me?",
      lead: `I made this whole thing because ${vibeEcho}. ${promiseEcho}`.trim(),
      oneMoreThing:
        "Didn't want a crowd or a camera shoved in your face. Just wanted to ask somewhere quiet that's actually yours.",
      yesTitle: "Okay wow, yes.",
      yesBody: `Saved this for us (${found}/${LETTERS.length} notes, ${stats.memoryIds.size}/${MEMORY_STARS.length} stars). Screenshot it if you want.`,
      talkReply: "Totally fair. Let's talk in person whenever you're ready, zero pressure.",
      sign,
      eventTag: `${name.toUpperCase()} - FOREVER NOTE`,
    };
  }

  return {
    eyebrow: `WISHING TREE - ${PERSONAL_CONFIG.promEventLine.toUpperCase()}`,
    question: "Will you go to prom with me?",
    lead: `Okay, cheesy part over: ${vibeEcho}, and I really want to go with you. ${promiseEcho}`.trim(),
    oneMoreThing:
      "Didn't want to put you on the spot with a loud poster in front of the hallway. Just wanted to ask properly with zero pressure.",
    yesTitle: "Wait, actually yes?",
    yesBody: `Locked in. Screenshot this ticket for ${PERSONAL_CONFIG.promEventLine}${PERSONAL_CONFIG.chapterDate ? " (" + PERSONAL_CONFIG.chapterDate + ")" : ""}. You grabbed ${found}/${LETTERS.length} notes and ${stats.memoryIds.size}/${MEMORY_STARS.length} stars.`,
    talkReply: "Totally fair, no pressure from a pixel game. Talk to me whenever you feel like it.",
    sign,
    eventTag: `${name.toUpperCase()} x ${PERSONAL_CONFIG.promEventLine.toUpperCase()}`,
  };
}

export function buildPathSummary(stats) {
  const lCount = stats.litLanternIds.size;
  const tCount = stats.thornHits;
  const tags = [`${stats.foundIds.size}/${LETTERS.length} letters`];
  if (stats.memoryIds.size > 0) tags.push(`${stats.memoryIds.size}/${MEMORY_STARS.length} stars`);
  if (lCount > 0) tags.push(`${lCount} lantern${lCount === 1 ? "" : "s"} lit`);
  if (tCount > 0) tags.push(`${tCount} thorn hit${tCount === 1 ? "" : "s"}`);
  if (stats.returnedIds.size > 0) tags.push(`Went back for ${stats.returnedIds.size}`);
  if (stats.choices.atmosphere) tags.push(`Sky: ${stats.choices.atmosphere}`);
  if (stats.choices.promise) tags.push(`Vibe: ${stats.choices.promise}`);
  return tags;
}
