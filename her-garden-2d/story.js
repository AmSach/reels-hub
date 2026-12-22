// Shared zone metadata, 12 full-length genuine letters, and adaptive ending logic.
export const ZONES = [
  { id: 'poppy-meadow', name: 'Golden Poppy Meadow', subtitle: 'Sun-warmed poppies & morning breeze', from: 0.0, to: 0.22 },
  { id: 'rose-terrace', name: 'Rose & Lavender Terrace', subtitle: 'Climbing roses, lavender & white pergola', from: 0.22, to: 0.44 },
  { id: 'blossom-grove', name: 'Sakura Blossom Grove', subtitle: 'Swaying petals beneath cedar torii arches', from: 0.44, to: 0.64 },
  { id: 'lotus-pond', name: 'Lotus Mirror Pond', subtitle: 'Quiet water, koi & drifting dusk lanterns', from: 0.64, to: 0.82 },
  { id: 'firefly-glade', name: 'Moonlit Firefly Glade', subtitle: 'Fireflies beneath the wishing memory tree', from: 0.82, to: 1.01 },
]

export function zoneAt(progress) {
  const clamped = Math.max(0, Math.min(1, progress))
  return ZONES.find((zone) => clamped >= zone.from && clamped < zone.to) || ZONES[ZONES.length - 1]
}

export const SECRET_LETTERS = [
  {
    id: 'first-breeze',
    t: 0.032,
    yFrac: 0.61,
    salutation: 'Before we walk too far,',
    paragraphs: [
      'I am rarely good at saying the truest things while the moment is happening. My mind gets crowded, my voice stays polite, and later at midnight I remember all the sentences I actually meant to hand you.',
      'So I built a quiet walk instead. Across this meadow there are twelve folded letters tucked into the flowers. You do not have to hurry, and there is no wrong way through. Just follow the gusts of wind whenever you feel like listening.',
    ],
    sign: 'walk slowly with me',
  },
  {
    id: 'before-the-punchline',
    t: 0.11,
    yFrac: 0.69,
    salutation: 'About the second before you laugh,',
    paragraphs: [
      'There is a split second right before you finish telling a funny story where your eyes already give it away. You try to keep a straight face and fail completely, and honestly, that tiny second is my favorite part of every conversation.',
      'If anyone ever opened my memory like a library, they would not find big speeches or dramatic milestones. They would find absurdly specific shelves: the way you tilt your head when you think, the warmth in your voice when you are half asleep, the exact sound you make when something surprises you.',
    ],
    sign: 'i catch every detail',
  },
  {
    id: 'unremarkable-days',
    t: 0.185,
    yFrac: 0.60,
    salutation: 'For the ordinary Tuesdays,',
    paragraphs: [
      'Movies try to convince us that love only happens in airports, rainstorms, and grand declarations. I have never believed that. I think real devotion lives in the quiet, unphotographed hours nobody claps for.',
      'It lives in remembering to ask if you ate. In noticing your tone went two degrees softer than usual. In telling me about the tiny boring detail that annoyed you in traffic because you know I actually care about the whole uneven map of your day.',
    ],
    sign: 'still smiling at my phone',
  },
  {
    id: 'soft-armor',
    t: 0.275,
    yFrac: 0.64,
    salutation: 'You make the world less sharp,',
    paragraphs: [
      'The world spends so much energy teaching people how to grow colder just to survive it. Somehow, even after everything that gave you a reason to close off, you kept your softness intact without letting it break you.',
      'I notice how gently you speak to strangers who have nothing to offer you back. I notice how hard you try to leave every room feeling safer than when you walked in. Do you have any idea how rare that kind of quiet grace actually is?',
    ],
    sign: 'never lose that',
  },
  {
    id: 'if-today-was-heavy',
    t: 0.36,
    yFrac: 0.71,
    salutation: 'If today felt heavier than usual,',
    paragraphs: [
      'You carry so much without asking for applause or complaining. I see the effort it takes just to keep showing up with a warm face when your mind is exhausted and running ten loops at once.',
      'Put it down for a minute here. Unclench your jaw. Drop your shoulders. You do not have to earn rest by finishing everything perfectly, and you do not owe anyone a cheerful version of yourself when your heart is tired.',
    ],
    sign: 'no rush, ever',
  },
  {
    id: 'borrow-my-eyes',
    t: 0.44,
    yFrac: 0.58,
    salutation: 'When you start doubting yourself,',
    paragraphs: [
      'I wish you could borrow my eyes for ten quiet minutes just to see yourself without that harsh internal magnifying glass. You keep auditing every small flaw as if anyone else is grading you.',
      'When I look at you, I see someone who has survived every terrible night she swore would break her and still came out gentler than before. You are made of softer things than stone and somehow twice as unbreakable.',
    ],
    sign: 'in quiet awe of you',
  },
  {
    id: 'take-up-space',
    t: 0.525,
    yFrac: 0.66,
    salutation: 'Stop shrinking to fit the room,',
    paragraphs: [
      'You say sorry for things that were never crimes. For needing reassurance, for texting late, for having a bad afternoon, for caring too deeply about things that actually matter.',
      'Never fold yourself smaller just so someone else stays comfortable. Be loud when you are excited. Overexplain what you love. Cry when it hurts. You do not have to stay convenient to deserve being stayed with.',
    ],
    sign: 'you are never too much',
  },
  {
    id: 'easy-silence',
    t: 0.60,
    yFrac: 0.60,
    salutation: 'My favorite kind of quiet,',
    paragraphs: [
      'With most people, silence feels like an awkward gap you have to scramble to fill with small talk. With you, silence feels like exhaling after holding your breath all afternoon.',
      'If you were a time of day, you would not be noon, all bright and demanding. You would be that ten-minute window right before sunset when every ordinary wall suddenly turns gold and makes you stop walking just to look.',
    ],
    sign: 'stay quiet with me',
  },
  {
    id: 'something-true',
    t: 0.685,
    yFrac: 0.62,
    salutation: 'The honest promise,',
    paragraphs: [
      'I am not very good at throwing around forever like it is a rehearsed movie line. What I can give you is simpler and far more real: when things get confusing, I will talk to you instead of vanishing.',
      'When I am frustrated, I will stay kind. When you feel messy or anxious or unlovable, I will not be scared of your storms. Hand me the umbrella and let us wait out the rain together.',
    ],
    sign: 'steady and sure',
  },
  {
    id: 'midnight-truth',
    t: 0.77,
    yFrac: 0.57,
    salutation: 'The part I rarely say out loud,',
    paragraphs: [
      "Sometimes I look at you when you are completely distracted, totally unaware that anyone is watching, and a sudden quiet panic hits me because I have never wanted to protect someone else's peace this badly before.",
      'Being around you quietly makes me want to be better. It makes me listen without interrupting, apologize faster, slow down, and stop pretending I am tougher than I feel. You never even lecture. You just raise the standard simply by being yourself.',
    ],
    sign: 'grateful beyond words',
  },
  {
    id: 'what-home-means',
    t: 0.855,
    yFrac: 0.68,
    salutation: 'What home actually sounds like,',
    paragraphs: [
      'For a long time I thought home was an address on a map. Turns out it is just a voice asking if I reached safely, a laugh across a small table, and someone who makes you forget to check the clock.',
      'Think about the ridiculous odds it took for us to even exist in the same decade, speaking the same language, crossing the same light. Out of every mathematically lazy universe, somehow we got this one. And I still cannot believe my luck.',
    ],
    sign: 'what a lucky life',
  },
  {
    id: 'last-bloom',
    t: 0.94,
    yFrac: 0.61,
    salutation: 'The last envelope in the wind,',
    paragraphs: [
      'You deserve a love that never makes you guess where you stand. One that feels warm on a cold evening instead of an exam you have to keep passing. That is the only kind I ever want to leave at your feet.',
      'Twelve letters, tucked into a meadow that will keep blooming long after you close this tab. Come back whenever the world feels sharp or lonely. Not a single word I wrote here was wasted.',
    ],
    sign: 'always yours',
  },
]

export function getReactivePostscript(state, letter) {
  if (!letter || letter.id === 'first-breeze') return null
  if (state.returnedIds.has(letter.id)) {
    return 'You turned around and came back for this one. That might be my favorite thing you could have done.'
  }
  if (letter.id === 'midnight-truth' && state.foundIds.has('soft-armor')) {
    return 'Because you paused for both this and the earlier letter about staying soft: thank you for letting yourself be seen this closely.'
  }
  if (letter.id === 'what-home-means' && state.ripplesCount >= 1) {
    return 'You tapped the water at the lotus pond just to watch the rings widen. I love that you linger for small quiet things.'
  }
  if (state.litLanternIds.size >= 2 && state.foundIds.size >= 4) {
    return `You lit ${state.litLanternIds.size} stone lanterns along the path, like you wanted the garden warmer behind you.`
  }
  if (state.windCalls >= 5 && state.foundIds.size >= 4) {
    return 'You keep calling the wind like you trust it to lead you somewhere honest.'
  }
  const skippedCount = state.skippedIds.size
  if (skippedCount === 0) {
    return state.foundIds.size >= 5 ? 'You have not walked past a single envelope yet. Thank you for taking your time with me.' : null
  }
  if (skippedCount <= 4) {
    return state.foundIds.size >= 3 ? 'You drifted past a couple earlier, and somehow it still feels right that you stopped here.' : null
  }
  return 'You hurried past most of the meadow and still paused for this one. Maybe this is the exact page you came for.'
}

export function buildAdaptiveEnding(state) {
  const foundCount = state.foundIds.size
  const skippedCount = state.skippedIds.size

  let title = 'You wandered your own way...'
  let body = 'You took the path at your own heartbeat, stopping for the letters that called to you and letting the wind keep the rest.'
  let extra = 'Nothing here expires. Turn back whenever you want to hear the quiet pages waiting behind the hills.'

  if (foundCount >= 9 || (skippedCount <= 1 && foundCount >= 5)) {
    title = 'You stayed for almost every word...'
    body = 'I genuinely did not expect anyone to walk that slowly with me. Every envelope you opened was a small risk left out in the light, and you caught them gently. Thank you for actually listening.'
    extra = 'Every lantern beneath the wishing tree is glowing because you chose not to rush past the small things.'
  } else if (foundCount < 3) {
    title = 'You chased the horizon...'
    body = 'You walked straight past almost everything I hid just to see what waited at the quiet end. Honestly, that makes me smile fondly. Turn around anytime and the wind will bring every missed letter back.'
    extra = 'Sometimes reaching the wishing tree first just makes the walk back softer.'
  }

  const badges = []
  if (state.returnedIds.size > 0) badges.push(`Returned for ${state.returnedIds.size} missed`)
  if (state.litLanternIds.size > 0) badges.push(`Lit ${state.litLanternIds.size} lanterns`)
  if (state.ripplesCount > 0) badges.push(`Rippled pond ${state.ripplesCount}x`)
  if (state.windCalls >= 2) badges.push(`Called wind ${state.windCalls}x`)
  if (state.bookmarkedIds.size > 0) badges.push(`Kept ${state.bookmarkedIds.size} letters`)

  return { title, body, extra, badges }
}
