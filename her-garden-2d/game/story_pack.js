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

// 12-part connected fictional sample love story (Acts I-VI: charger spark -> early laughs -> rough week -> rain walk -> honest promise -> nervous bouquet).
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
      "Still funny to me that all of this started because my phone dropped to 8% on the second floor of the library during a power cut. I whispered across the table like an idiot asking for a Type-C cable, and you gave me the sharpest eyebrow raise before digging a tangled white brick out of your bag anyway.",
      "I meant to hand it back in fifteen minutes and leave you alone. Instead you asked what playlist I was trying to save before my phone died, we traded two terrible recommendations, and somehow the reading hall closed before either of us checked the time.",
      "So I tucked twelve notes between here and the tree at the end. Mud sticks to your boots if you cut through the banks, water washes it clean, and you can press G anytime to let the wind nudge you toward the next envelope. No rush at all.",
    ],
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
      "You swore the tin-roof stall behind the back gate had the best momos in town. They were lukewarm, the garlic chutney was genuinely aggressive, and one plastic plate folded in half before I even got to the third piece.",
      "You defended them anyway with your whole chest while frantically fanning your tongue with your lab notebook. I laughed hard enough that I stopped pretending to act calm around someone I barely knew.",
      "When we finished, neither of us got up. We sat on that chipped concrete wall for another forty minutes trading complaints about awful lab partners and guessing what the stray dogs named themselves, just putting off the walk back to the hostel.",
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
      "We missed the earlier shuttle on purpose just because we were halfway through an album you wanted me to hear properly. One wired earphone tucked in each ear, leaning slightly closer every time the cable pulled tight.",
      "It kept popping out anyway whenever you turned around to wave at a street dog or argue about whether a bakery neon sign looked crooked. By the third block I stopped fixing it and just walked half a pace closer to your shoulder.",
      "No big plan, no expensive dinner, no dressed-up photos. Just taking the slower street because the good part of the day was already happening beside me.",
    ],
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
      "You think you keep a straight face right before telling a story that cracked you up. You do not. Your shoulders lift half an inch, you look down at your sleeves for two seconds, and then you completely lose it before even reaching the punchline.",
      "I stopped pointing it out because I didn't want you to get self-conscious and hide it. Same with the way you squint at projector slides and stubbornly insist you forgot your glasses on purpose.",
      "People usually only try to show the polished highlight reel when they like someone. Honestly, the small unguarded stuff is what stuck with me first.",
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
      "Nothing lined up for you that entire week. You bombed a quiz you actually pulled an all-nighter for, bumped an iced tea straight onto your handwritten notes, and sat by the stairwell pretending you weren't completely wiped out.",
      "I showed up with two terrible vending-machine coffees, one pack of soggy biscuits, and zero advice because you didn't need a lecture. You drank the coffee anyway, groaned at how bad it tasted, and let yourself rant for almost an hour straight.",
      "Halfway through, you still managed to impersonate the professor waving a chalk stub and crack both of us up. Watching you stay kind and funny even at the bottom of a terrible week changed things for me.",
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
      "Half your texts still open with 'sorry for bothering you' right before you tell me the best part of my whole day. You'll record a four-minute voice note about a weird dream or something funny in class, pause twice to say 'okay I'm rambling,' and apologize like you assigned me extra homework.",
      "I never tap 2x speed on those. I usually wait until I'm back in my room, kick off my shoes, and listen straight through because your voice makes ordinary evenings feel lighter.",
      "You don't need to edit yourself down to stay polite around me. Take up the space you actually want to take up.",
    ],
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
      "The sky held off all afternoon and then dumped an entire week of rain the exact second we stepped out of the auditorium. We sprinted under the narrow blue awning beside the chai shop, both completely drenched, laughing at how my jacket barely covered one shoulder.",
      "You shivered, wiped water off your eyebrows with the back of your sleeve, and said 'okay, tea now before we freeze.' We shared one tiny steel bench while rain rattled off the tin edge inches from our shoes.",
      "Walking back afterward with soaked cuffs and fogged-up glass along the street, I stopped pretending to play this cool in my head. I knew right then how badly I wanted to keep doing ordinary days with you.",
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
      "With most people, a ten-second silence makes me scramble to fill the air with filler talk. With you, leaning on that dusty railing watching traffic lights flip from green to red downstairs didn't feel stiff for even a second.",
      "I looked over once and saw you watching the clouds drift past the water tank with your chin propped on your sleeve. Nobody had to perform. Nobody had to entertain anybody.",
      "I never walk home after hanging out with you feeling drained. That is rare enough that I stopped taking it lightly.",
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
      "I'm not going to promise everything is always sunny or drop dramatic movie lines on a rooftop. Real life gets messy when people are tired, stressed, or stubbing their toe on misread texts.",
      "What I can actually promise is simpler: when something bugs me, I'll say it straight instead of sulking quietly for three days. And when I screw up, I'll drop the ego and fix it instead of trying to win a debate against someone I care about.",
      "Being on the same team beats being right every single time.",
    ],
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
      "Somewhere over the last few months, my brain developed one stubborn reflex. Whenever something ridiculously good happens, my thumb heads straight for your chat before I even tell my friends.",
      "Whenever something annoying or unfair happens, still your chat. I backspaced out of writing this note twice because it felt way too honest for a late-night draft.",
      "You didn't try to lecture me or change me into someone else. You just stayed warm and steady until I stopped acting tougher than I actually am.",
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
      "You know I pace in tiny circles whenever I'm nervous. You know I swear I'm completely full when the waiter walks past and then shamelessly eat half your dessert two minutes later.",
      "You know which exact song makes me grin even on a terrible morning, and you caught the exact week I started showing up early to things I used to be late for.",
      "Knowing all of that somehow didn't scare you off. I still haven't quite figured out how I got that lucky.",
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
      "Yes, building an entire 16-bit pixel valley with muddy banks, rain puddles, fireflies, and a sleepy giant cat just to ask one question is completely extra, and you have full permission to roast me about it all week.",
      "I just didn't want to shove a giant sign in front of a crowded hallway or hide behind a safe two-line text message when it actually mattered.",
      "I wanted to build somewhere quiet that felt a little like us. Take one more step under the branches when you're ready.",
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
    "You actually checked every ledge, splashed through muddy banks, swam the pond, outran the fireflies or stopped for the lanterns, and opened every single one of all twelve envelopes.",
    "Most people rush straight to the ending. Thanks for slowing down long enough to read all the small parts I almost chickened out of writing.",
    "Next iced coffee and questionable momo run is completely on me. No arguments.",
  ],
  sign: "deal?",
};

export const BONUS_CAT_NOTE = {
  id: "cat-alcove",
  title: "BONUS NOTE - SLEEPY CAT",
  salutation: "You outran the fireflies.",
  paragraphs: [
    "Honestly didn't expect anyone to ring all three iron wind-bells in order and race that golden swarm all the way across the jade pool.",
    "That stubborn streak you bring to everything, even a tiny pixel cat who refuses to wake up, is one of my favorite things about you.",
    "You earned the bonus coffee and the best seat by the window.",
  ],
  sign: "bonus coffee owed",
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

  const routeEcho =
    stats.routeScore?.highroad > stats.routeScore?.waterside
      ? "You took the high ledges and cracked bridges like you wanted every secret."
      : stats.routeScore?.waterside > 0
        ? "You lingered down by the water and lilypads instead of rushing past."
        : "I genuinely just like having you around.";

  if (isProposal) {
    return {
      eyebrow: "UNDER THE WISHING TREE",
      question: "Will you marry me?",
      lead: `${routeEcho} ${promiseEcho}`.trim(),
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
    lead: `Okay, cheesy part over: ${routeEcho} I really want to go with you.`.trim(),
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
  if (stats.polaroidIds?.size > 0) tags.push(`${stats.polaroidIds.size}/4 photos`);
  if (stats.chaseWon) tags.push("Outran fireflies");
  if (stats.bonusCatRead) tags.push("Woke the cat");
  if (stats.routeScore?.highroad > stats.routeScore?.waterside) tags.push("Highroad walker");
  else if (stats.routeScore?.waterside > 0) tags.push("Waterside wanderer");
  if (lCount > 0) tags.push(`${lCount} lantern${lCount === 1 ? "" : "s"} lit`);
  if (tCount > 0) tags.push(`${tCount} thorn hit${tCount === 1 ? "" : "s"}`);
  if (stats.returnedIds.size > 0) tags.push(`Went back for ${stats.returnedIds.size}`);
  return tags;
}
