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
    whisper: "Festival day. Twelve sealed notes, one boy whose plan keeps slipping off-script, and a valley waking for moonrise.",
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
    whisper: "First stop: Windmill Ridge. Two diamond kites catch the evening wind before the old canyon bridge.",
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
    whisper: "Cinnamon in the wind. Granny Wen is pressing festival cider uphill - watch for runaway barrels.",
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
    whisper: "Every lantern down the lane is dark. Three wind-bells wake the fireflies that light tonight's street.",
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
    whisper: "Sudden monsoon shower over the pond. One red umbrella, a puddle waltz, and a stone-skipping dare.",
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
    whisper: "The Night Market glows past the canal, and Auntie Mei needs hot tea rushed to the Elders before moonrise.",
    x0: 9000,
    x1: 11200,
    music: "lotus",
    groundRow: 5,
    tint: "rgba(250, 214, 114, 0.08)",
  },
  {
    id: "ruins",
    act: "ACT VII",
    name: "TWILIGHT RUIN TERRACE",
    whisper: "Silver fog hides the cedar trail. Stay close to his whistle, then climb the Starlight Clocktower.",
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
    whisper: "Across Mirror Ice Lake stands the Wishing Tree, where the whole valley waits for moonrise.",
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
  bunny_charm: { label: "Bunny Ribbon Charm", target: 1, hint: "Befriend a bunny [E]" },
  waterfall_mist: { label: "Mist-Washed Seal", target: 1, hint: "Stand in Act II waterfall mist" },
  wind_bells: { label: "Bamboo Wind-Bells", target: 3, hint: "Jump through 3 iron bells" },
  barn_ribbon: { label: "Barn Ribbon Keepsake", target: 1, hint: "Beat R. in the Barn Coop Race [E]" },
  firefly_jar: { label: "Firefly Lantern Jar", target: 1, hint: "Outrun the Jade Pool swarm" },
  umbrella_charm: { label: "Paper Umbrella Charm", target: 1, hint: "Meet him under Act V rain willow" },
  pond_calm: { label: "Lotus Ripple Seal", target: 3, hint: "Ripple the pond 3x or sit by a frog" },
  dusk_crystals: { label: "Dusk Dew Crystals", target: 2, hint: "High crumbling ruin ledges" },
  wishing_ribbon: { label: "Wishing Ribbon", target: 1, hint: "Gift from him before the shrine" },
  festival_cider: { label: "Granny Wen's Festival Cider", target: 1, hint: "Save the runaway cider cart" },
  pond_charm: { label: "Lotus Pearl Pebble", target: 1, hint: "Win the Skip-Stone Truth Duel" },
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
      "We didn't exactly start with a normal conversation. We were sitting in the open space outside the canteen during GAEE's induction competition, before the canteen had even opened.",
      "I was trying to figure out how to mess with my roommate, so I turned to you and asked: sugar cubes or powdered sugar, which one would ruin his week longer if I spread it inside his closet?",
      "I figured you'd just laugh and brush it off. Instead you sat there, actually thought it through, and gave me your whole reasoning like it mattered. I remember thinking right then, okay, wait - she's trouble, and I really hope I get to keep talking to her.",
      "Funny how even when you ended up with someone else right after, the next four months with you still quietly became the part of my week I looked forward to the most.",
      "Come on, take a walk with me - I kept all the little moments I never really knew how to tell you in person.",
    ],
    sign: "still glad I picked that evening to sit near you",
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
    task: { type: "poppies", need: 3, label: "Pick 3 scarlet poppies around the meadow" },
    title: "02. BAD CANTEEN SNACKS",
    salutation: "That Tuesday after lab.",
    paragraphs: [
      "You swore the tin-roof stall behind the back gate made the best snacks in town. You had a whole case prepared, complete with hand gestures and a warning that I owed you an apology after the first bite.",
      "They were lukewarm, the chutney was genuinely hostile, and my flimsy plastic plate folded clean down the middle before I even got halfway through. Half a dollop of red sauce landed straight on my thumb.",
      "You defended them anyway with your whole chest while frantically fanning your tongue with your lab notebook like a malfunctioning ceiling fan. I laughed hard enough that I stopped pretending to act calm around someone I barely knew.",
      "When we finished, neither of us stood up. We stayed on that chipped concrete wall for another forty minutes complaining about awful lab partners and guessing what the stray dogs named themselves, just putting off the walk back to the hostel gate.",
    ],
    sign: "still not trusting your food reviews",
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
    task: { type: "bunny", need: 1, label: "Pet a bunny with E to receive its ribbon" },
    title: "03. ONE EARPHONE EACH",
    salutation: "Your playlist won, obviously.",
    paragraphs: [
      "We let the earlier shuttle pull away completely on purpose because we were halfway through an album you insisted I needed to hear properly, front to back, zero skipping allowed.",
      "So we took the slow stretch outside the metro with one wired earphone tucked in each ear. Every time the cable tugged taut, both of us leaned slightly inward without mentioning it, looking faintly ridiculous to anyone walking past.",
      "My side popped out three separate times: once when you turned fast to wave at a sleepy street dog, once when you waved both hands arguing that a bakery neon sign hung slightly crooked, and once right as a scooter honked past the corner. By the third block I stopped fixing it and just walked half a pace closer to your shoulder.",
      "No big plan, no expensive dinner, no dressed-up photos. Just taking the longer street because the good part of the day was already walking right beside me.",
    ],
    sign: "queue the same song next time",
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
    task: { type: "waterfall", need: 1, label: "Rinse under the Act II waterfall mist" },
    title: "04. BEFORE YOU LAUGH",
    salutation: "You give yourself away every time.",
    paragraphs: [
      "You genuinely believe you keep a dead-serious straight face right before telling a story that cracked you up. You really don't.",
      "There's a full half-second warning every single time. Your shoulders lift half an inch, you look down at your cuff sleeves like you're checking them for lint, and you lose the battle completely before even reaching the punchline.",
      "I stopped pointing it out months ago because I didn't want you getting self-conscious and trying to hide it. Same rule applies to the way you squint hard at projector slides in the back row and stubbornly insist you left your glasses behind on purpose to save bag space.",
      "Most people walk around wearing their polished highlight reel whenever they like somebody. Honestly, the small unguarded quirks are the exact things that made me start looking forward to seeing you before I even knew why.",
    ],
    sign: "wear the glasses",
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
    task: { type: "bells", need: 3, label: "Ring all 3 iron wind-bells in the bamboo" },
    title: "05. EXAM WEEK MESS",
    salutation: "Remember that Friday at 11 PM?",
    paragraphs: [
      "Nothing lined up for you that entire week. You bombed a quiz you actually pulled an all-nighter for, bumped a half-full iced tea straight onto three pages of handwritten notes, and sat down by the stairwell pretending you were totally fine.",
      "I showed up ten minutes later with two terrible vending-machine coffees, one bent pack of soggy biscuits, and zero advice because you had enough lectures for one week. You took one sip of that bitter plastic-cup brew, made a face like you had chewed aluminum foil, and still kept drinking it.",
      "Then you let yourself rant for almost an hour straight, jumping from the spilled notes to the broken printer to how tired your neck felt. Halfway through, you still managed to impersonate the professor waving a one-inch chalk stub and cracked both of us up.",
      "Watching you stay kind and funny even at the bottom of a miserable week changed something solid for me. You don't have to hold yourself upright every second.",
    ],
    sign: "you're allowed to have bad days",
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
    task: { type: "chase", need: 1, label: "Outrun the golden firefly swarm across Jade Pool" },
    title: "06. STOP APOLOGIZING",
    salutation: "You weren't being annoying once.",
    paragraphs: [
      "Half your texts still open with 'sorry for bothering you' right before you send me the best part of my entire day. I keep waiting for the day I finally convince you to drop that prefix for good.",
      "You'll record a four-minute voice note about a weird dream, a stray cat on the stairs, or something absurd that happened in class, pause twice to mutter 'okay I'm rambling,' and apologize like you just assigned me extra weekend homework.",
      "Here's the actual truth: I've never once tapped 2x speed on one of those. I usually wait until I get back to my room, kick my shoes near the door, lie flat on the bed, and listen straight through because your voice makes ordinary evenings feel noticeably lighter.",
      "You don't need to trim yourself down to stay polite around me. Ramble on. Take up the space you actually want to take up.",
    ],
    sign: "seriously mean it",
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
    task: { type: "gift_umbrella", need: 1, label: "Meet him under the Act V rain willow" },
    title: "07. THE RAIN WALK",
    salutation: "Zero umbrella, terrible decision.",
    paragraphs: [
      "The sky held its breath all afternoon and then dumped an entire week of rain the exact second we stepped off the auditorium stairs. We sprinted under the narrow blue awning beside the chai shop, both completely drenched before the first lamppost.",
      "My jacket covered maybe one of your shoulders and zero percent of your sleeves. You shivered, wiped water off your eyebrows with the back of your wrist, and said, 'okay, tea right now before we freeze,' like you were issuing an emergency decree.",
      "We shared one tiny wobbling steel bench while rain hammered the tin overhang inches from our shoes and turned the streetlamps into blurry orange smears. Two paper cups warmed up our palms faster than any heater could.",
      "Walking back afterward with soaked cuffs and fogged-up glasses, I stopped pretending to play this cool in my own head. Right there on the slick pavement, I knew how badly I wanted to keep doing ordinary messy days with you.",
    ],
    sign: "jacket still smells like rain",
  },
  {
    id: "five-forty-pm",
    index: 8,
    biomeId: "lotus",
    landmark: "Mid-Pond Lilypad Isle",
    x: 8580,
    y: 120,
    expression: "blush",
    emote: 1,
    task: { type: "calm_pond", need: 3, label: "Click 3 pond ripples or crouch gently near a frog" },
    title: "08. NOT AWKWARD",
    salutation: "Sitting quiet on the terrace.",
    paragraphs: [
      "With almost everyone else, a ten-second pause makes me scramble to invent some dumb filler question about weather, exams, or weekend plans before the air gets stiff.",
      "With you, leaning on that dusty concrete railing around 5:40 PM watching traffic lights flip from green to red downstairs felt completely unforced. No one had to keep the room moving. No one had to crack a joke on cue just to prove the evening was going well.",
      "I glanced over once and caught you watching clouds drift behind the rooftop water tank with your chin propped on your sleeve. You looked completely at ease, like the day had finally stopped asking you for anything.",
      "I have never walked home after hanging out with you feeling social-battery drained. That happens rarely enough in real life that I stopped brushing past it as coincidence.",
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
    x: 11684,
    y: 132,
    expression: "thoughtful",
    emote: 0,
    task: { type: "lanterns", need: 4, label: "Light 4 stone lanterns along the valley" },
    title: "09. IF WE DISAGREE",
    salutation: "Keeping this part honest.",
    paragraphs: [
      "I'm not going to stand here promising that every week is going to stay sunny or drop polished movie speeches on a rooftop. Real life gets clunky when people are hungry, sleep-deprived, stressed about deadlines, or stubbing their toe on a misread text.",
      "We're eventually going to misunderstand each other over something small. That's normal. What matters more than pretending it never happens is how two people behave five minutes after it starts.",
      "Here's what I can actually promise without exaggerating: when something bothers me, I'll tell you straight in plain words instead of going quiet for three days and hoping you read my mind.",
      "And when I mess up, I'll drop the ego and fix it instead of trying to win a debate against somebody I care about. Being on the same team beats scoring a point every single time.",
    ],
    sign: "plain and simple",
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
    task: { type: "crystals", need: 2, label: "Collect 2 Dusk Dew Crystals on the high ruins" },
    title: "10. ALMOST DELETED THIS",
    salutation: "Typed it at 1:17 AM.",
    paragraphs: [
      "Somewhere over the last few months, my brain quietly picked up one very stubborn reflex. Whenever something ridiculously good happens, my thumb heads straight for your chat before I even remember to tell my closest friends.",
      "Whenever something annoying, exhausting, or unfair happens, still your chat. Halfway through typing a complaint I catch myself smiling because I already know exactly which dry one-liner you are going to send back.",
      "I actually backspaced out of drafting this note twice at 1:17 AM because putting that sentence down plainly felt way too exposed for a late-night screen. Part of me wanted to bury it under a safer joke.",
      "You never lectured me into dropping the fake-tough act. You just stayed warm, observant, and steady enough that pretending felt unnecessary. I stopped keeping score and just started telling you the truth faster.",
    ],
    sign: "glad i left this one in",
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
    task: { type: "gift_ribbon", need: 1, label: "Receive the Wishing Ribbon from him near the gate" },
    title: "11. YOU KNOW ME TOO WELL",
    salutation: "Even the annoying habits.",
    paragraphs: [
      "You know I pace in tight little circles whenever I'm nervous about something that actually matters. You know I solemnly tell the waiter I'm completely full and then shamelessly eat half your dessert two minutes after the plate hits the table.",
      "You know which exact song resets my mood on a horrible morning, and you caught the exact week I quietly started showing up ten minutes early to places I used to be chronically late for.",
      "You even know when my laugh turns fake polite around strangers versus when I actually think something is funny. Having someone pay attention that closely used to freak me out a little.",
      "Somehow knowing all of those goofy, unedited details didn't scare you off once. I still haven't quite worked out how I got that lucky, though you definitely won the sugar powder debate permanently by now.",
    ],
    sign: "still plotting roommate pranks",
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
    task: { type: "stars_or_letters", need: 3, label: "Find 3 Memory Stars (or open 8 letters)" },
    title: "12. RIGHT UNDER THE TREE",
    salutation: "Before you take the last step.",
    paragraphs: [
      "I built you a whole world because a quick text message never felt big enough for how happy you make me. Every lantern lit along these hills, every quiet bridge in the rain, every small thing tucked under the blossoms is just my loud, slightly stubborn way of saying: I notice you, and I care about you more than I usually know how to say out loud.",
      "I didn't want a crowded hallway, borrowed lines, or a safe joke to hide behind. I wanted to make a place that feels like being beside you: unhurried, warm around the edges, gloriously chaotic and a little freaky in the best way (yes, I love that about you more than I probably should), and completely safe to just breathe in.",
      "You don't ever have to rush here, and you don't ever have to pretend with me. Whether we're talking for three hours about nothing, dodging rain under one small umbrella, or just sitting quietly after a long day, you are still my favorite part of the whole week.",
      "So take one more step under the Wishing Tree whenever your heart feels ready. I'll be right there waiting with everything I've been hoping to ask you.",
    ],
    sign: "always cheering for you",
  },
];

// 6 optional hidden stars spread across the 16800px 8-biome valley.
export const MEMORY_STARS = [
  { id: "ms-1", biome: "meadow", x: 1044, y: 142, line: "Star 1: Sugar cubes vs sugar powder at GAEE's induction." },
  { id: "ms-2", biome: "cliffside", x: 2860, y: 132, line: "Star 2: Lukewarm canteen snacks, 4/10, great talk." },
  { id: "ms-3", biome: "orchard", x: 4680, y: 140, line: "Star 3: Wired earphones yanked out by every street dog." },
  { id: "ms-4", biome: "lotus", x: 8148, y: 146, line: "Star 4: That blue chai-shop awning in the rain." },
  { id: "ms-5", biome: "glasshouse", x: 9920, y: 138, line: "Star 5: Still pretending you didn't need your glasses." },
  { id: "ms-6", biome: "shrine", x: 14612, y: 158, line: "Star 6: Stealing half your dessert after saying I'm full." },
];

export const SECRET_LETTER_13 = {
  id: "not-hidden",
  title: "P.S. YOU GOT ALL 12",
  salutation: "Respect.",
  paragraphs: [
    "You actually checked every ledge, splashed through muddy banks, swam the pond, outran the fireflies or stopped for the lanterns, and opened every single one of all twelve envelopes.",
    "Most people rush straight to the ending. Thanks for slowing down long enough to read all the small parts I almost chickened out of writing.",
    "Next iced coffee and questionable late-night snack run is completely on me. No arguments.",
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
  "l-cliff-1": "Try the red mushrooms to reach the high windmill ledges.",
  "l-cliff-2": "Hold S behind the stone walls when the ridge wind whistles.",
  "l-orchard-1": "Shake the golden apple trees with E. Cider stall is east.",
  "l-bamboo-1": "Halfway through the grove. Three iron bells hang overhead.",
  "l-lotus-1": "Rain ahead. Pond reflects everything, even your umbrella.",
  "l-lotus-2": "Click water or sit calm by frogs. Tea bench waits under the willow.",
  "l-glass-1": "Warm glasshouse lights. Try the music-box gramophone inside.",
  "l-ruins-1": "Pretty dark now. Wake all four brass echo pedestals.",
  "l-shrine-1": "Right past this gate: Wishing Tree and the Forever Pier.",
};

export function getReactivePostscript(stats, letter, playerState = null) {
  if (!letter || letter.id === "before-sunrise") return null;
  if (letter.dynamicNote) {
    const dyn = letter.dynamicNote(stats.choices);
    if (dyn) return dyn;
  }
  if (stats.returnedIds.has(letter.id)) {
    return "Oh nice, you actually turned back for this one.";
  }
  if (playerState && playerState.dirt > 0.45 && letter.index >= 2) {
    return "You brought half the mud bank with you on your boots. Respect the shortcut.";
  }
  if (playerState && playerState.wetness > 0.45 && !playerState.inRain && letter.index >= 4) {
    return "Still a little damp from the water. Stand by a lantern if you want to dry off.";
  }
  if (stats.thornHits >= 3 && letter.index >= 4 && letter.index < 12) {
    return "Watch those brambles on the way back - glad you kept going anyway.";
  }
  if (stats.memoryIds.size >= 3 && letter.index >= 6) {
    return `You even caught ${stats.memoryIds.size} of the hidden stars.`;
  }
  if (stats.litLanternIds.size >= 4 && stats.foundIds.size >= 6) {
    return `You lit ${stats.litLanternIds.size} lanterns on the way through.`;
  }
  if (stats.routeScore?.highroad > stats.routeScore?.waterside + 2 && letter.index >= 4) {
    return "Saw you climbing the upper ledges instead of taking the flat road.";
  }
  if (stats.routeScore?.waterside > stats.routeScore?.highroad + 2 && letter.index >= 6) {
    return "You really took your time down by the water, huh.";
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

  const lights = Array.isArray(stats.memory?.festivalLights) ? stats.memory.festivalLights : [];
  const wishEcho = lights.length > 0 || stats.memory?.clocktowerWish
    ? "Remember the secret wish I wouldn't tell you up on the clocktower? You're standing in it."
    : "";
  const festivalReveal =
    "I planned every step of tonight for the Lantern Festival, and every single part that went wrong turned into my favorite part.";

  let gritEcho = "";
  const failMap = stats.memory?.fails || {};
  const failLabels = {
    bridge: "that collapsing canyon bridge",
    kite: "those tangling ridge kites",
    cart: "Granny Wen's runaway cider cart",
    fireflies: "the bamboo firefly swarm",
    rain_dance: "our puddle waltz in the rain",
    tea: "Auntie Mei's festival tea run",
    fog: "finding me through the silver fog",
    tower: "the starlight clocktower gears",
    coop: "Govind's stubborn gold rooster",
    ice: "hauling me out of the frozen lake",
    barkus: "winning my satchel back from Barkus",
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
    gritEcho = "You literally pulled me out of a frozen lake tonight.";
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
        "Didn't want a crowd shoving cameras in your face. Just wanted a whole world built for you, somewhere quiet that's actually ours.",
      yesTitle: "Okay wow, yes.",
      yesBody: `${lights.length > 0 || found > 0 ? `Kept every quiet moment from our walk (${found}/${LETTERS.length} notes, ${lights.length}/8 festival lights, ${stats.memoryIds.size}/${MEMORY_STARS.length} stars). ` : ""}Download your keepsake photo strip below whenever you want!`,
      talkReply: "Totally fair. Let's talk in person whenever you're ready, zero pressure.",
      sign,
      eventTag: `${name.toUpperCase()} - LANTERN FESTIVAL FOREVER NOTE`,
    };
  }

  return {
    eyebrow: `WISHING TREE - ${PERSONAL_CONFIG.promEventLine.toUpperCase()}`,
    question: "Will you go to prom with me?",
    lead: `${wishEcho} ${festivalReveal} ${gritEcho} I really want to go with you.`.replace(/\s+/g, " ").trim(),
    oneMoreThing:
      "Didn't want to put you on the spot with a loud poster in a crowded hallway. Just wanted to build you a whole festival night and ask properly with zero pressure.",
    yesTitle: "Yes. A hundred times yes.",
    yesBody: `Locked in for ${PERSONAL_CONFIG.promEventLine}${PERSONAL_CONFIG.chapterDate ? " (" + PERSONAL_CONFIG.chapterDate + ")" : ""}.${lights.length > 0 || found > 0 ? ` You gathered ${found}/${LETTERS.length} notes, ${lights.length}/8 festival lights, and ${stats.memoryIds.size}/${MEMORY_STARS.length} stars along the way.` : ""}`,
    talkReply: "Totally fair, no pressure from a pixel game. Talk to me whenever you feel like it.",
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
