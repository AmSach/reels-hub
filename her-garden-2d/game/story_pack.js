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
    salutation: "Before you sprint off and blame me for the plot.",
    paragraphs: [
      "Of all the dignified ways two people are supposed to begin, ours happened outside the canteen during GAEE's induction before the shutters had even bothered lifting.",
      "I was plotting the slow ruin of my roommate's entire week, so I turned to a near-stranger deadpan and asked: sugar cubes or powdered sugar - which one haunts a man's closet longer?",
      "Any sane person would have laughed, walked away, and filed me under harmless menace. You did not. You sat right there, weighed stickiness against fabric physics, and walked me through the strategy like we were mapping out a heist. That was the exact second my brain went: oh no, I'm going to enjoy talking to her way too much.",
      "You ended up dating someone else right after, and somehow every stolen hour hanging out with you across those next four months still outranked everything else in my week.",
      "Take the walk at your own pace. Eleven more notes wait down the road - everything I hid behind ten layers of bad jokes.",
    ],
    sign: "grateful I sat near you that evening",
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
    salutation: "For the record, I am still never trusting your food picks again.",
    paragraphs: [
      "You hyped up that little stall behind the back gate the whole walk over like you were ushering me into a palace. Then the plates landed lukewarm, the chutney declared war on my tongue for zero reason, and my paper plate folded in half to anoint my thumb in red sauce.",
      "Best performance of the evening was you furiously fanning your tongue with your notebook while still refusing to admit you had dragged us to a 4 out of 10 spot. Neither of us stood up. We just claimed that low wall and laughed away another forty minutes.",
      "Then there was the evening we let the earlier shuttle pull out right in front of our faces because we were not done with the album you swore I had to hear. We walked the long road back chained together by one wired earphone, the cord snapping us closer every time either of us drifted off course.",
      "Mine kept yanking straight out every time you whipped around for a stray dog or a crooked shop sign. After round three I retired from cable repair completely and just stayed right against your shoulder.",
    ],
    sign: "keeping score on that chutney - put the album on again",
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
    salutation: "Worst poker face on record, and it's not even close.",
    paragraphs: [
      "I do not think you have any idea how quickly your face betrays you the second you try to tell a story.",
      "Two words in, you look down, bite your lip like you can outsmart gravity, and collapse laughing before the punchline has even cleared the runway.",
      "I never expose you because watching you lose that war in real time gets me every single time. Same energy when you squint from the back row and fiercely insist, against all known optics, that you do not need your glasses.",
      "That version of you. Unrehearsed, unguarded, not trying to look cool for a single soul. That is the one I always catch myself smiling at.",
    ],
    sign: "undefeated at exposing you - wear the glasses though",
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
    salutation: "Somebody in this partnership clearly carries survival instinct for two.",
    paragraphs: [
      "My sense of self-preservation is practically ornamental, and we both know it. Zero sleep, skipped meals, some wildly reckless plan I have not thought through for five seconds - it barely even registers that trouble could find me.",
      "Then I casually drop it into conversation for two seconds and you launch a full-blown emergency rescue mission, asking if I am actively trying to get myself killed, worrying ten times harder about me than I have ever bothered to worry about myself.",
      "You do not even pause before stepping in. You just start scolding me into eating, sleeping, and acting sane as if keeping this idiot alive is written into your permanent contract.",
      "I laugh when you glare at me for being reckless, because sincere words still jam in my throat. Even so, you are the only person on earth who actually makes me stop, look twice, and come back in one piece.",
    ],
    sign: "i'll stay alive, boss - don't stress",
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
    salutation: "Effective immediately, stop opening your texts with sorry.",
    paragraphs: [
      "Half your messages still open with 'sorry for bothering you' right before delivering the exact sentence that rescues my whole evening from the ditch.",
      "You will record a four-minute voice note about your day or some stray cat with main-character energy, freeze halfway through to accuse yourself of talking too much, and apologize to the air.",
      "I have never once tapped 2x speed on a voice note from you. Not once. Most nights I hold off until my room is dead quiet so I can sit there and catch every word like it matters, because it does.",
      "Never apologize for taking up space with me. Send the ten-minute edition. I want all of it.",
    ],
    sign: "never a bother, not once, not ever",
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
    salutation: "The evening the sky picked our side.",
    paragraphs: [
      "Remember how the sky waited until the exact second we stepped outside, then broke open like it had a personal vendetta? Zero umbrella between us, both of us sprinting under that tiny blue chai-stall roof while my jacket failed miserably at shielding even one of your shoulders.",
      "We stood there completely soaked, and you announced 'okay we need tea right now' with the calm authority of a royal decree.",
      "We squeezed onto that wobbly wet bench while rain hammered our shoes, holding hot paper cups just to thaw our fingers back into human shape.",
      "Walked back drenched with fogged-up glasses, quietly dragging every step across the pavement because I was not ready to let the evening close its curtain yet.",
    ],
    sign: "would take that storm over dry weather every time",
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
    salutation: "The things I usually refuse to hand anyone unarmored.",
    paragraphs: [
      "Normally I do not let a single chapter of my past leave my mouth unless I can dress it up as comedy first. When people break glass, I am used to sitting on the floor alone and gluing every shard back together myself so nobody ever notices the cracks.",
      "With you, I somehow handed over more of the unedited truth than anyone else has ever heard. Half the time I did not even plan to unlock that vault. Sitting across from you just made keeping armor on feel ridiculous.",
      "And you did not flinch. You did not act weird, you did not treat me like something cracked and fragile. You just sat right there in the quiet and heard every word.",
      "I do not hand that side of me out casually. Knowing you saw all of it and did not pull back means far more than I am brave enough to say out loud.",
    ],
    sign: "trust you with the unedited version too",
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
    salutation: "How fast the filter retires whenever we are left unsupervised.",
    paragraphs: [
      "Let's drop the polite act: I still drop the wildest, most shameless dirty jokes straight at you without hesitating for half a second, because with you I never have to brace for judgment.",
      "No sanding off the edges. No rehearsing sentences to sound polite. I can launch something completely unfiltered mid-thought and you volley it straight back over the net with zero mercy.",
      "And then ten minutes later we walk into a room full of people wearing saintly halos like two model citizens. Nobody else out there gets that version of us.",
    ],
    sign: "zero filter, zero shame, 1-1",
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
    salutation: "1:17 AM, writing this myself with zero backup.",
    paragraphs: [
      "The second anything good happens in my day, your name is the first one I pull up - before even my closest friends get the news. Same deal when a day falls apart, because one dry line from you drags me straight back up faster than anything else on earth.",
      "I know how it looks most days. I clown around, talk reckless, and turn every soft thought into a stage bit, so it probably never looks like I sit still long enough to write anything earnest.",
      "I have literally been parked here at 1:17 AM writing and rewriting these letters myself, murdering every line that sounded borrowed or fake, trying to say this strictly in my own actual voice.",
      "I am far too gone on you to keep hiding behind punchlines. So I am setting the act down right here. Read it straight.",
    ],
    sign: "every word earned, none borrowed",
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
    salutation: "The morning a fake breakup stopped being pretend.",
    paragraphs: [
      "Remember staying awake past 5 AM staging that absurd fake breakup in chat? It opened pure theatre: 'sent to 6 others*', Feviquick on smashed glass, and heated sunrise math over whether the scoreboard stood at 1-0 or 1-1.",
      "Then six in the morning rolled in and neither of us was acting anymore. You hit me with that temporary oxygen tank and entire-sky line, and suddenly we were boarding a crashing plane hoping to grow wings on the way down - 'then we crash together, we'll let the world see that we flew together, and let the afterlife write the rest' - until you typed 'u win', and winning suddenly meant nothing at all.",
      "Even knowing the whole fight was pretend, acting like I was losing you hit straight through my chest. Remember what I said at 6:31 AM? You never know until it's too late. You gotta take the leap. Sitting there at 6:34 AM, every excuse I had collapsed flat on the floor. I wanted you. No disclaimers left.",
      "That exact morning is why I promised you a gift. After that, pretending with you was never going to be enough.",
    ],
    sign: "u win, by a huge margin - taking the leap",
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
    salutation: "Because a text message was never going to survive the weight of this.",
    paragraphs: [
      "I built this whole pixelated world for you because a normal text message felt insultingly small next to how happy you make me.",
      "Every cliff, lantern, absurd dog fight, hidden note, and rain-soaked street in here is just me refusing to phone in something that actually matters.",
      "I did not want a crowded hallway, wandering eyes, or a safe joke to hide behind. I wanted a corner carved strictly for the two of us. No clock. No filter. Nobody hovering at the door waiting on us to wrap up.",
      "One last letter waits past the Shrine steps. Walk up and take it.",
    ],
    sign: "all mine, all ours - step ahead",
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
    salutation: "No more staging. Before you step under the tree.",
    paragraphs: [
      "There was one message I typed at 5:49 AM that stopped belonging to any script the instant I hit send, and I refused to leave it buried inside a fake fight.",
      "You are my home. The one I come running to every time the world gets heavier. You are my shade. The one place I can come to be weak in. The one I trust the most to hold me together when I am falling apart.",
      "All this time I could stand tall because I knew I had you to piece me back together whenever I falter. And if anyone ever tells our story, I refuse to let the ending read that he was loved like no one else and acted like a coward.",
      "Done hiding behind irony. Done stalling. Walk up under the Wishing Tree - I am asking you for real.",
    ],
    sign: "waiting right under the tree",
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
  salutation: "Guilty as charged - you didn't miss a single one.",
  paragraphs: [
    "You really climbed every ledge, raided every alcove, and refused to leave even one confession behind unopened.",
    "I slipped things into those twelve pages I normally bury under a mountain of jokes and theatrical drama, because saying all of that straight to your face in one sitting would have wrecked me halfway through.",
    "Read every single word, huh? Good. I meant every syllable. And no, this does not cancel my IOUs - late-night food is still on my tab.",
  ],
  sign: "no take-backs, ever",
};

export const BONUS_CAT_NOTE = {
  id: "cat-alcove",
  title: "BONUS NOTE - BY THE CAT",
  salutation: "I would have bet the whole map you wouldn't skip this cat.",
  paragraphs: [
    "I tucked a spare note back here because I knew the millisecond a sleepy cat appeared in the grass, the entire quest could wait its turn.",
    "You run around all week acting untouchable, then instantly dissolve onto the sidewalk negotiating with a stray cat like it is about to answer back in complete sentences.",
    "And yes, for the record, your diplomacy with street cats still outranks your diplomacy with humans. Take your time.",
  ],
  sign: "tell him I said hi",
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
      ? "No more masks, no more hiding what I mean from you."
      : stats.choices.promise === "laugh"
        ? "Still sworn to laugh you straight through the worst days."
        : stats.choices.promise === "gentle"
          ? "I am not going anywhere when the sky gets heavy."
          : "";

  const routeEcho =
    stats.routeScore?.highroad > stats.routeScore?.waterside
      ? "You even took the high ledges just to keep things dramatic."
      : stats.routeScore?.waterside > 0
        ? "You lingered by the water and stole the quiet route."
        : "";

  const lights = Array.isArray(stats.memory?.festivalLights) ? stats.memory.festivalLights : [];
  const wishEcho = lights.length > 0 || stats.memory?.clocktowerWish
    ? "That wish up on the clocktower I refused to confess? Yeah. It was you."
    : "";
  const festivalReveal =
    "I built this whole pixelated world because a text message felt insultingly small, and from the very first brick I already knew what I wanted to ask you under this tree.";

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
    gritEcho = `Even when ${failLabels[maxFailId]} fought back hard, you refused to blink and marched straight through.`;
  } else if (lights.includes("ice_rescue")) {
    gritEcho = "You hauled me straight out of a frozen lake tonight.";
  } else if (lights.includes("fog_reunion")) {
    gritEcho = "You tracked my whistle all the way through the fog.";
  } else {
    gritEcho = routeEcho;
  }

  if (isProposal) {
    return {
      eyebrow: "UNDER THE WISHING TREE - LANTERN FESTIVAL",
      question: "Will you marry me?",
      lead: `${wishEcho} ${festivalReveal} ${gritEcho} ${promiseEcho}`.replace(/\s+/g, " ").trim(),
      oneMoreThing:
        "No crowds, no cameras, no audience. Just a world I built with my own two hands for you.",
      yesTitle: "Finally. Worth every 1:17 AM night building this.",
      yesBody: `${lights.length > 0 || found > 0 ? `(${found}/${LETTERS.length} notes, ${lights.length}/8 lanterns, ${stats.memoryIds.size}/${MEMORY_STARS.length} stars.) ` : ""}Keep the photo strip below - proof I actually finished building it.`,
      talkReply: "Zero rush. Say it to me in person whenever you're ready.",
      sign,
      eventTag: `${name.toUpperCase()} - LANTERN FESTIVAL FOREVER NOTE`,
    };
  }

  return {
    eyebrow: `WISHING TREE - ${PERSONAL_CONFIG.promEventLine.toUpperCase()}`,
    question: "Will you go to prom with me?",
    lead: `${wishEcho} ${festivalReveal} ${gritEcho} No more stalling - I want to take the leap with you.`.replace(/\s+/g, " ").trim(),
    oneMoreThing:
      "Never wanted some loud poster in front of fifty strangers. I wanted to build you a whole sky and ask you properly.",
    yesTitle: "Locked in. Good luck backing out now.",
    yesBody: `Officially booked for ${PERSONAL_CONFIG.promEventLine}${PERSONAL_CONFIG.chapterDate ? " (" + PERSONAL_CONFIG.chapterDate + ")" : ""}.${lights.length > 0 || found > 0 ? ` (${found}/${LETTERS.length} notes, ${lights.length}/8 lanterns, ${stats.memoryIds.size}/${MEMORY_STARS.length} stars.)` : ""}`,
    talkReply: "Zero pressure from a pixel kingdom. Talk to me whenever you're ready.",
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
