import { create } from 'zustand'

// tiny shared state for UI <-> 3D. Per-frame values live in refs/uniforms, never here.
export const useValley = create((set) => ({
  started: false,       // intro flight finished
  scrolled: 0,          // 0..1 journey progress (coarse, for the UI)
  focus: null,          // { name, latin, position } while exploring a flower
  sound: false,
  activeLetter: null,   // currently opened hidden Easter-egg letter
  foundIds: [],         // IDs of discovered letters
  skippedIds: [],       // IDs of letters she walked past without opening
  returnedIds: [],      // IDs she previously skipped, then turned back to open!
  bookmarkedIds: [],    // IDs saved into her personal Keepsakes collection
  moodCounts: {},       // tally of reply traits: soft / reflective / playful / curious / held
  choiceReplies: {},    // map of letterId -> { label, reply }
  flowersTouched: 0,    // how many 3D flowers she clicked to inspect
  windCalls: 0,         // how many times she summoned the Guiding Wind
  windPulse: 0,         // increment to summon a Ghost-of-Tsushima gust toward nearest letter
  skyMode: 'auto',      // auto | day | sunset | night
  set: (p) => set(p),
  cycleSkyMode: () =>
    set((state) => {
      const order = ['auto', 'day', 'sunset', 'night']
      return { skyMode: order[(order.indexOf(state.skyMode) + 1) % order.length] }
    }),
  discoverLetter: (letter) =>
    set((state) => {
      const wasSkipped = state.skippedIds.includes(letter.id)
      return {
        activeLetter: letter,
        foundIds: state.foundIds.includes(letter.id)
          ? state.foundIds
          : [...state.foundIds, letter.id],
        skippedIds: state.skippedIds.filter((id) => id !== letter.id),
        returnedIds: wasSkipped && !state.returnedIds.includes(letter.id)
          ? [...state.returnedIds, letter.id]
          : state.returnedIds,
      }
    }),
  markSkipped: (id) =>
    set((state) => {
      if (state.foundIds.includes(id) || state.skippedIds.includes(id)) return state
      return { skippedIds: [...state.skippedIds, id] }
    }),
  chooseReply: (letterId, choice) =>
    set((state) => {
      const nextMood = choice.mood || 'soft'
      const alreadyChosen = Boolean(state.choiceReplies[letterId])
      const nextCounts = alreadyChosen
        ? state.moodCounts
        : { ...state.moodCounts, [nextMood]: (state.moodCounts[nextMood] || 0) + 1 }
      const nextBookmarks = choice.bookmark && !state.bookmarkedIds.includes(letterId)
        ? [...state.bookmarkedIds, letterId]
        : state.bookmarkedIds
      return {
        moodCounts: nextCounts,
        bookmarkedIds: nextBookmarks,
        choiceReplies: {
          ...state.choiceReplies,
          [letterId]: { label: choice.label, reply: choice.reply },
        },
      }
    }),
  incrementFlowerTouch: () =>
    set((state) => ({ flowersTouched: state.flowersTouched + 1 })),
  summonWind: () =>
    set((state) => ({
      windPulse: state.windPulse + 1,
      windCalls: state.windCalls + 1,
    })),
}))

// per-frame shared values (no React re-renders)
export const live = {
  time: 0,
  pointer: { x: 0, y: -100, z: 0, active: 0 },
  flowerHeads: [],     // [{ x, y, z, type, scale }] — butterflies land on these, clicks pick them
  headSets: {},        // flowerHeads is the union of these (3D flowers + photo flowers)
}
export function setHeads(key, list) {
  live.headSets[key] = list
  live.flowerHeads = Object.values(live.headSets).flat()
}
