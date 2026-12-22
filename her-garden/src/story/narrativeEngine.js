// Multi-factor interactive narrative engine for Her Garden.
// Combines exact choices, skipped/returned letters, wind calls, flowers admired,
// and emotional reply traits into dozens of unique in-letter reactions and endings.

export const LETTER_CHOICES = {
  'first-breeze': [
    { label: 'I will walk slowly', mood: 'soft', reply: 'Thank you. Take as long as you want - nothing here is in a hurry.' },
    { label: 'Let the wind show me', mood: 'curious', reply: 'Good. Follow the streaks when they bend; they know where the quiet ones live.' },
  ],
  'before-the-punchline': [
    { label: 'You actually notice that?', mood: 'playful', reply: 'Every single time. I just pretend I am paying attention to the story.' },
    { label: 'Save this one', mood: 'held', bookmark: true, reply: 'Folded and tucked into your keepsakes.' },
  ],
  'unremarkable-days': [
    { label: 'The small things matter most', mood: 'soft', reply: 'They really are the whole thing. Everything loud fades; the small ones stay.' },
    { label: 'I will tell you about my day', mood: 'playful', reply: 'Even the boring parts. Especially the boring parts.' },
  ],
  'soft-armor': [
    { label: 'It gets tiring staying soft', mood: 'reflective', reply: 'I know. That is why you get to put the armor down whenever you are here.' },
    { label: 'Save this one', mood: 'held', bookmark: true, reply: 'Kept safe for the days the world feels sharp.' },
  ],
  'if-today-was-heavy': [
    { label: 'I really needed to hear this', mood: 'held', bookmark: true, reply: 'Then take a deep breath before you close this. You did enough today.' },
    { label: 'Today was actually okay', mood: 'playful', reply: 'Even better. Let us keep a copy of this for the next heavy one.' },
  ],
  'borrow-my-eyes': [
    { label: 'I am too hard on myself', mood: 'reflective', reply: 'Be as patient with yourself as you would be with someone you love.' },
    { label: 'Save this one', mood: 'held', bookmark: true, reply: 'Tucked away so you can borrow my eyes anytime.' },
  ],
  'take-up-space': [
    { label: 'I apologize without thinking', mood: 'reflective', reply: 'No apologies owed in this meadow. Take up all the room you want.' },
    { label: 'I will try not to shrink', mood: 'curious', reply: 'That is the bravest thing you can do in a loud world.' },
  ],
  'easy-silence': [
    { label: 'Quiet with you sounds nice', mood: 'soft', reply: 'Best kind of company there is.' },
    { label: 'Save this one', mood: 'held', bookmark: true, reply: 'Saved under sunset memories.' },
  ],
  'something-true': [
    { label: 'I trust steady over loud', mood: 'soft', reply: 'Steady is how you build something that actually lasts.' },
    { label: 'Thank you for saying it plainly', mood: 'reflective', reply: 'Real feelings do not need theatrics.' },
  ],
  'midnight-truth': [
    { label: 'That actually hit deep', mood: 'held', bookmark: true, reply: 'Meant every syllable. No take-backs.' },
    { label: 'You notice too much', mood: 'playful', reply: 'Guilty. Zero regrets.' },
  ],
  'what-home-means': [
    { label: 'Lucky odds indeed', mood: 'curious', reply: 'Eight billion orbits and we got the same light.' },
    { label: 'Save this one', mood: 'held', bookmark: true, reply: 'Kept safe in your keepsakes.' },
  ],
  'last-bloom': [
    { label: 'Keep this whole walk', mood: 'held', bookmark: true, reply: 'Every letter you kept is waiting right inside your keepsakes.' },
    { label: 'Thank you for making this', mood: 'soft', reply: 'I would build it a hundred times just to watch you smile once.' },
  ],
}

export function getReactivePostscript({
  activeLetter,
  foundIds,
  skippedIds,
  returnedIds,
  windCalls,
  flowersTouched,
  litLanternCount = 0,
  ripplesCount = 0,
  moodCounts,
}) {
  if (!activeLetter || activeLetter.id === 'first-breeze') return null

  const skippedCount = skippedIds.length
  const foundCount = foundIds.length

  // Priority 1: She actually turned back for a letter she had previously walked past!
  if (returnedIds.includes(activeLetter.id)) {
    return 'You turned around and came back for this one. That might be my favorite thing you could have done.'
  }

  // Priority 2: Specific earned cross-letter or world-interaction moments
  if (activeLetter.id === 'midnight-truth' && foundIds.includes('soft-armor')) {
    return 'Because you paused for both this and the earlier letter about staying soft: thank you for letting yourself be seen this closely.'
  }
  if (activeLetter.id === 'borrow-my-eyes' && skippedIds.includes('if-today-was-heavy')) {
    return 'You walked past the one meant for heavy days, which means maybe you just needed to remember how rare you are first.'
  }
  if (activeLetter.id === 'easy-silence' && flowersTouched >= 3) {
    return `You stopped to look closely at ${flowersTouched} flowers before finding this. You notice the quiet details in everything.`
  }
  if (activeLetter.id === 'what-home-means' && ripplesCount >= 1) {
    return 'You tapped the water at the lotus pond just to watch the rings widen. I love that you linger for small quiet things.'
  }
  if (litLanternCount >= 2 && foundCount >= 4) {
    return `You lit ${litLanternCount} paper lanterns along the path. Like you wanted the garden warmer for anyone walking behind you.`
  }
  if (windCalls >= 5 && foundCount >= 4) {
    return 'You keep calling the wind like you trust it to lead you somewhere honest.'
  }

  // Priority 3: Accurate journey pacing (never fire "hurried" when nothing was skipped!)
  if (skippedCount === 0) {
    if (foundCount >= 5) {
      return 'You have not walked past a single envelope yet. Thank you for actually taking your time with me.'
    }
    return null
  }
  if (skippedCount === 1) {
    return foundCount >= 3
      ? 'You drifted past one earlier, and somehow it still feels right that you stopped here.'
      : null
  }
  if (skippedCount >= 2 && skippedCount <= 4) {
    return 'You drifted past a couple earlier, and somehow it made me smile that you still stopped right here.'
  }
  if (skippedCount >= 5 && skippedCount <= 7) {
    return 'Even when you wander ahead, the breeze still drops you right in front of the line you needed tonight.'
  }
  return 'You hurried past most of the meadow and still paused for this one. Maybe this is the exact page you came for.'
}

export function getDominantMood(moodCounts = {}) {
  const entries = Object.entries(moodCounts)
  if (!entries.length) return 'soft'
  entries.sort((a, b) => b[1] - a[1])
  return entries[0][0]
}

export function buildAdaptiveEnding({
  foundIds,
  skippedIds,
  returnedIds,
  bookmarkedIds,
  windCalls,
  flowersTouched,
  litLanternCount = 0,
  ripplesCount = 0,
  moodCounts,
}) {
  const foundCount = foundIds.length
  const skippedCount = skippedIds.length
  const mood = getDominantMood(moodCounts)

  let title = 'You wandered your own way...'
  let body = 'You took the path at your own heartbeat, stopping for the letters that called to you and letting the wind keep the rest.'

  if (foundCount >= 9 || (skippedCount <= 1 && foundCount >= 5)) {
    title = 'You stayed for almost every word...'
    body = 'I genuinely did not expect anyone to walk that slowly with me. Every envelope you opened was a small risk I left out in the sun, and you caught them gently. Thank you for actually listening.'
  } else if (foundCount < 3) {
    title = 'You chased the horizon...'
    body = 'You walked straight past almost everything I hid just to see what waited at the quiet end. And honestly? That makes me laugh fondly. Nothing here is lost - turn around whenever you want, and the wind will bring every missed letter back.'
  }

  // Secondary personalized chapter paragraph based on exact mood + secret actions
  const moodParagraphs = {
    soft: 'The way you answered these felt calm, unhurried, and deeply gentle - the exact kind of warmth people spend years hoping to sit beside.',
    reflective: 'You did not brush past the honest parts. You stayed with the heavier lines too, which tells me you feel everything with rare depth.',
    playful: 'Even in the middle of a quiet meadow, you brought your warmth and that unmistakable spark. Never let the world dim that light.',
    curious: 'You trusted the breeze, looked around corners, and followed what pulled at your attention. Keep chasing the quiet magic most people walk right past.',
    held: `You folded ${bookmarkedIds.length || 'the ones that mattered'} into your keepsakes. Come back and read them on any night your own thoughts feel too loud.`,
  }

  const secretBadges = []
  if (returnedIds.length > 0) secretBadges.push(`Came back for ${returnedIds.length} missed letter${returnedIds.length > 1 ? 's' : ''}`)
  if (litLanternCount > 0) secretBadges.push(`Lit ${litLanternCount} lantern${litLanternCount > 1 ? 's' : ''}`)
  if (ripplesCount > 0) secretBadges.push(`Rippled pond ${ripplesCount}x`)
  if (flowersTouched >= 3) secretBadges.push(`Admired ${flowersTouched} blooms`)
  if (windCalls >= 3) secretBadges.push(`Called the wind ${windCalls} times`)
  if (bookmarkedIds.length > 0) secretBadges.push(`Saved ${bookmarkedIds.length} keepsake${bookmarkedIds.length > 1 ? 's' : ''}`)

  return {
    title,
    body,
    extra: moodParagraphs[mood] || moodParagraphs.soft,
    badges: secretBadges,
  }
}
