// Deeply human, personal 12-letter branching storyline (+ secret Letter 13)
// spanning 6 interconnected biomes from sunrise meadow to the moonlit wishing tree.

export const WORLD_WIDTH = 5760;

export const BIOMES = [
  {
    id: "meadow",
    act: "ACT I",
    name: "SUNLIT POPPY MEADOW",
    whisper: "Morning wind. Twelve notes left before sunrise.",
    x0: 0,
    x1: 960,
    sky: "morning",
    music: "meadow",
    groundRow: 0,
    groundColOffset: 0,
    tint: null,
  },
  {
    id: "cliffside",
    act: "ACT II",
    name: "WINDMILL AQUEDUCT",
    whisper: "Higher ground. Mushrooms lift where steps fall short.",
    x0: 960,
    x1: 1920,
    sky: "morning",
    music: "cliffside",
    groundRow: 0,
    groundColOffset: 0,
    tint: "rgba(255, 232, 200, 0.05)",
  },
  {
    id: "bamboo",
    act: "ACT III",
    name: "BAMBOO LANTERN GROVE",
    whisper: "Quiet shade. Watch the briars beneath the torii.",
    x0: 1920,
    x1: 2880,
    sky: "sunset",
    music: "bamboo",
    groundRow: 4,
    groundColOffset: 0,
    tint: "rgba(46, 92, 92, 0.14)",
  },
  {
    id: "lotus",
    act: "ACT IV",
    name: "WISTERIA LOTUS POND",
    whisper: "Golden hour water. Even the lilypads dip when you rush.",
    x0: 2880,
    x1: 3840,
    sky: "sunset",
    music: "lotus",
    groundRow: 5,
    groundColOffset: 0,
    tint: "rgba(204, 120, 146, 0.12)",
  },
  {
    id: "ruins",
    act: "ACT V",
    name: "TWILIGHT RUIN TERRACE",
    whisper: "Stone keeps the quiet things. Light the lanterns behind you.",
    x0: 3840,
    x1: 4800,
    sky: "twilight",
    music: "ruins",
    groundRow: 4,
    groundColOffset: 14,
    tint: "rgba(46, 63, 120, 0.18)",
  },
  {
    id: "shrine",
    act: "ACT VI",
    name: "MOONLIT WISHING SHRINE",
    whisper: "Last stretch. The tree at the end keeps what you carried.",
    x0: 4800,
    x1: WORLD_WIDTH + 1,
    sky: "moonlit",
    music: "shrine",
    groundRow: 5,
    groundColOffset: 4,
    tint: null,
  },
];

export function biomeAt(x) {
  return BIOMES.find((b) => x >= b.x0 && x < b.x1) || BIOMES[BIOMES.length - 1];
}

// 12 personal, plainspoken letters placed at physical landmarks across the 6 biomes.
// Zero generic filler, zero rehearsed movie quotes, zero em/en dashes.
export const LETTERS = [
  {
    id: "before-sunrise",
    index: 1,
    biomeId: "meadow",
    landmark: "Sunlit Mailbox",
    x: 108,
    y: 162,
    title: "01. LEFT BY THE MAILBOX",
    salutation: "Okay, before you walk off,",
    paragraphs: [
      "I am terrible at saying real things out loud when the moment is actually happening. Half the time I act normal, make some stupid joke to keep things light, and then at 1:30 AM I stare at the ceiling wishing I had just told you the truth straight.",
      "So I hid twelve notes between here and the tree at the far end of the valley. There are thorns in a couple spots and deep ponds further east, nothing cruel, just enough to slow you down so you look around. If a note feels out of sight, press G. Let the wind pull you.",
    ],
    sign: "walk slow, okay?",
  },
  {
    id: "half-a-second",
    index: 2,
    biomeId: "meadow",
    landmark: "Poppy Brook Overlook",
    x: 742,
    y: 152,
    title: "02. BEFORE THE PUNCHLINE",
    salutation: "Something dumb I keep noticing,",
    paragraphs: [
      "Right before you finish telling a story that actually cracked you up, your face gives it away a full second early. You press your lips together trying to stay serious and lose every single time.",
      "People always ask what you remember about someone you care about, expecting big trips or birthdays. Mine is embarrassing how small it is: your voice right after waking up, the way you overthink texts and still send the kindest version, the sound you make when something catches you off guard.",
    ],
    sign: "i notice more than i let on",
  },
  {
    id: "boring-tuesdays",
    index: 3,
    biomeId: "cliffside",
    landmark: "High Windmill Ledge",
    x: 1212,
    y: 104,
    title: "03. FOR THE BORING TUESDAYS",
    salutation: "Honestly, keep the movie scenes,",
    paragraphs: [
      "I do not really care about grand gestures or standing in the rain with loud music playing. The stuff that actually gets to me is completely unglamorous.",
      "It is asking if you ate properly because you forget when you get busy. It is hearing a weird random detail about your commute and immediately wanting to tell me because you know I genuinely want the whole messy map of your day, not just the highlight reel.",
    ],
    sign: "still grinning at my screen",
  },
  {
    id: "rough-edges",
    index: 4,
    biomeId: "cliffside",
    landmark: "Aqueduct Crumble Span",
    x: 1708,
    y: 124,
    title: "04. HOW YOU STAY SOFT",
    salutation: "You had every excuse not to,",
    paragraphs: [
      "Most people get sharper every time life knocks them around. You somehow went the other direction. Even after days that would have made anybody else cold and tired, you still talk gently to people who cannot do a single thing for you.",
      "That takes a lot more backbone than acting tough. I hope you never let some careless person make you think caring this much is a weakness.",
    ],
    sign: "please keep that part of you",
  },
  {
    id: "heavy-head",
    index: 5,
    biomeId: "bamboo",
    landmark: "Upper Bamboo Canopy",
    x: 2210,
    y: 96,
    title: "05. IF TODAY FELT HEAVY",
    salutation: "Put it down for two minutes,",
    paragraphs: [
      "You carry ten things in your head at once and still try to look put-together for everyone else. Sometimes I can literally hear the tired behind your \"yeah, I am fine.\"",
      "Drop your shoulders right now. Unclench your jaw. You do not owe the world a bright, easy version of yourself on a rough afternoon. Even if you got nothing finished today and just survived it, that still counts.",
    ],
    sign: "no rush, ever",
  },
  {
    id: "borrow-eyes",
    index: 6,
    biomeId: "bamboo",
    landmark: "Hidden Torii Alcove",
    x: 2746,
    y: 152,
    title: "06. BORROW MY EYES",
    salutation: "Whenever you start picking yourself apart,",
    paragraphs: [
      "I genuinely wish I could swap eyes with you for ten minutes so you could see how unfair you are to yourself. You zoom in on tiny flaws nobody else in the room even registers.",
      "When I look at you, I just see somebody who made it through nights she thought she could not handle and still ended up warmer, funnier, and sharper on the other side. You underestimate yourself constantly.",
    ],
    sign: "wish you saw what i see",
  },
  {
    id: "sorry-habit",
    index: 7,
    biomeId: "lotus",
    landmark: "Weeping Wisteria Pier",
    x: 3140,
    y: 140,
    title: "07. STOP APOLOGIZING",
    salutation: "Seriously, catch yourself doing this,",
    paragraphs: [
      "You say sorry for texting late, for asking a simple question, for needing reassurance, for rambling about something you love. None of those are crimes.",
      "Stop folding yourself smaller just to make the room easier for people who barely pay attention. Be loud when you are excited. Send the voice note that lasts four minutes. You never have to shrink down to be worth staying beside.",
    ],
    sign: "never too much for me",
  },
  {
    id: "five-forty-pm",
    index: 8,
    biomeId: "lotus",
    landmark: "Mid-Pond Lilypad Isle",
    x: 3638,
    y: 120,
    title: "08. EASY SILENCE",
    salutation: "My favorite kind of quiet,",
    paragraphs: [
      "With almost everybody else, quiet feels awkward, like you are supposed to invent a topic before it gets weird. With you, quiet feels like finally sitting down after walking around all day in tight shoes.",
      "If you were a time of day, you would not be harsh bright noon. You would be that ten-minute stretch around 5:40 PM when the light hits plain concrete walls and suddenly makes you stop walking just to look at it.",
    ],
    sign: "stay quiet with me sometime",
  },
  {
    id: "no-movie-lines",
    index: 9,
    biomeId: "ruins",
    landmark: "Mossy Ruin Arch",
    x: 4108,
    y: 132,
    title: "09. WHAT I CAN ACTUALLY PROMISE",
    salutation: "Forget forever-speeches,",
    paragraphs: [
      "Anybody can promise dramatic forever lines when the weather is good. What actually matters is much plainer than that.",
      "When something bothers me, I will actually tell you instead of disappearing behind silence. When we mess up, I will talk softer instead of trying to win the argument. And when you feel messy or hard to deal with, I am not running off. Hand me the umbrella. We will figure it out.",
    ],
    sign: "plain and steady",
  },
  {
    id: "quiet-panic",
    index: 10,
    biomeId: "ruins",
    landmark: "Lantern Cliff Overlook",
    x: 4592,
    y: 102,
    title: "10. AT 1:17 AM",
    salutation: "The part I usually delete before hitting send,",
    paragraphs: [
      "Sometimes you are completely distracted talking about something random, not even noticing me looking over, and it hits me all at once how badly I want to keep your peace safe.",
      "You never even lecture me about being better. Being around you just quietly makes me listen longer, drop the ego faster, apologize when I am wrong, and slow down enough to actually feel my own life. You did that without even trying.",
    ],
    sign: "glad i did not delete this one",
  },
  {
    id: "not-an-address",
    index: 11,
    biomeId: "shrine",
    landmark: "Starlight Mirror Lake",
    x: 5112,
    y: 134,
    title: "11. WHAT HOME SOUNDS LIKE",
    salutation: "Turns out it is not on a map,",
    paragraphs: [
      "I used to think home meant four walls and a set of keys. Lately I think it is just someone asking if you reached home safe, laughing over cheap takeout across a small table, and making you forget to check your phone for three hours.",
      "Out of every random timeline we could have ended up in, somehow we got the same city, the same years, the same silly conversations. I still do not know what I did to get that lucky.",
    ],
    sign: "what ridiculous odds",
  },
  {
    id: "last-ribbon",
    index: 12,
    biomeId: "shrine",
    landmark: "Shrine Torii Steps",
    x: 5476,
    y: 146,
    title: "12. UNDER THE WISHING TREE",
    salutation: "Before you walk under the branches,",
    paragraphs: [
      "You deserve something warm that never leaves you guessing where you stand. Not a test you keep having to pass. Not bread crumbs dressed up as patience. Just somebody who picks you calmly on the dull days too.",
      "That is the only thing I ever wanted these twelve notes to feel like. Come back here whenever the day outside feels loud or sharp. Every single sentence in this valley is yours to keep.",
    ],
    sign: "always in your corner",
  },
];

// Unlocked strictly when all 12 letters are found before visiting the Wishing Tree!
export const SECRET_LETTER_13 = {
  id: "not-hidden",
  title: "P.S. THE ONE I DID NOT HIDE",
  salutation: "You actually found all twelve.",
  paragraphs: [
    "If you are reading this, you climbed past the aqueduct, waited on the crumbling planks, jumped the briar patches, swam the lotus pond, and still stopped for every last envelope tucked in the corners.",
    "Honestly? I did not expect you to open all of them. So here is the one I did not bother hiding: even on the days when I am bad with words, tired, or quiet, wanting good things for you is the easiest habit I have ever had. Thank you for walking all the way to the moon with me.",
  ],
  sign: "right here, always",
};

export const LANTERN_WHISPERS = {
  "l-meadow-1": "A warm lantern saves your step. Briar pokes only bring you back here.",
  "l-cliff-1": "You made it up the ridge. The wind smells like cedar past the falls.",
  "l-cliff-2": "Those crumbling planks give you half a heartbeat. Keep moving.",
  "l-bamboo-1": "Halfway across. Even the shadows here are soft.",
  "l-lotus-1": "The sunset turned the whole pond into rose ink.",
  "l-lotus-2": "Tap the water or just float for a second. Nobody is grading your speed.",
  "l-ruins-1": "Almost dark now. Every lantern you light pushes the night back a little.",
  "l-shrine-1": "Right past these steps. The wishing tree has been waiting.",
};

export function getReactivePostscript(stats, letter) {
  if (!letter || letter.id === "before-sunrise") return null;
  if (stats.returnedIds.has(letter.id)) {
    return "You turned back across the cliffs just to grab this one. That means more than you know.";
  }
  if (stats.thornHits >= 3 && letter.index >= 4) {
    return `You caught ${stats.thornHits} bramble pokes getting here and still kept walking.`;
  }
  if (letter.id === "quiet-panic" && stats.foundIds.has("rough-edges")) {
    return "Since you read both the one about staying soft and this one: thank you for letting yourself be known this closely.";
  }
  if (letter.id === "not-an-address" && stats.ripplesCount >= 1) {
    return "You paused to ripple the water along the way. I like that you linger for small quiet things.";
  }
  if (stats.litLanternIds.size >= 4 && stats.foundIds.size >= 6) {
    return `You lit ${stats.litLanternIds.size} lanterns behind you like you wanted the valley warmer for the walk back.`;
  }
  if (stats.skippedIds.size === 0) {
    return stats.foundIds.size >= 4 ? "You have not walked past a single envelope yet. Thank you for taking your time." : null;
  }
  if (stats.skippedIds.size <= 3) {
    return "You drifted past a couple earlier, and somehow pausing right here still feels exact.";
  }
  return "You skipped past most of the meadow and still stopped for this one. Maybe this is the page you needed.";
}

export function buildAdaptiveEnding(stats) {
  const found = stats.foundIds.size;
  const skipped = stats.skippedIds.size;

  let tier = "wanderer";
  let title = "You kept your own pace.";
  let body =
    "You crossed the whole valley at your own rhythm, pausing for the notes that caught your eye and letting the breeze keep the rest for later.";
  let extra =
    "Press G anytime to let the wind pull you back toward the quiet envelopes still waiting behind the hills.";

  if (found >= LETTERS.length) {
    tier = "complete";
    title = "Every last word.";
    body =
      "All twelve envelopes opened. Every lantern glows beneath the wishing tree, and the sky lanterns are rising because you did not rush past a single small piece of this.";
    extra = "You unlocked the hidden P.S. note below.";
  } else if (found >= 8 || (skipped <= 1 && found >= 5)) {
    tier = "listener";
    title = "You stayed to listen.";
    body =
      "I honestly did not expect anyone to walk that carefully through six biomes. Every note you picked up was something I usually swallow quietly. Thank you for catching them gently.";
    extra =
      "A few lanterns are still warm back west if you ever feel like hunting down the last ones.";
  } else if (found <= 2) {
    tier = "sprinter";
    title = "You ran straight for the moon.";
    body =
      "You jumped the briars, flew over the pond, and skipped straight past almost every letter just to see what waited beneath this tree. Honestly? That makes me laugh fondly.";
    extra =
      "Nothing disappeared. Whenever you want the real story, follow the Guiding Wind back west.";
  }

  const badges = [];
  badges.push(`${found} / ${LETTERS.length} letters`);
  if (stats.litLanternIds.size > 0) badges.push(`${stats.litLanternIds.size} lanterns lit`);
  if (stats.returnedIds.size > 0) badges.push(`Returned for ${stats.returnedIds.size}`);
  if (stats.thornHits > 0) badges.push(`Braved ${stats.thornHits} thorn${stats.thornHits === 1 ? "" : "s"}`);
  if (stats.ripplesCount > 0) badges.push(`${stats.ripplesCount} pond ripples`);
  if (stats.bookmarkedIds.size > 0) badges.push(`${stats.bookmarkedIds.size} kept`);

  return { tier, title, body, extra, badges, unlockSecret: found >= LETTERS.length };
}
