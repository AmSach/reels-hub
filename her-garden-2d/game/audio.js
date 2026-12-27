// Expressive Studio-Ghibli / C418 / Yiruma-inspired adaptive Web Audio piano engine.
// Features: concert/felt piano synthesis with stretched wire harmonics, hammer thump,
// stereo keyboard panning, velocity-scaled brightness, 3 harmonic sections per biome (96 chords),
// independent left-hand accompaniment + right-hand improvising melody, motif anti-repetition ring,
// and real-time slow/mid/fast tempo & pedal adaptation driven by live gameplay intensity.
// Zero external MP3 dependencies; unlocks strictly after user gesture.

const BIOME_SECTIONS = {
  // Each biome holds 3 distinct 4-chord sections (A, B, C) for 12-chord evolving journeys.
  // Fields: bass (left-hand root Hz), pad (chord voicings Hz), arp (broken-chord Hz), scale (melody Hz).
  meadow: [
    // A: Fmaj9 -> Dm9 -> Bbmaj7 -> C6 (sunlit spring opening)
    [
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [174.61, 261.63, 329.63, 392.0], scale: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 698.46, 880.0] },
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [146.83, 220.0, 293.66, 329.63], scale: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99] },
      { bass: 116.54, pad: [116.54, 174.61, 220.0, 293.66], arp: [116.54, 174.61, 233.08, 293.66], scale: [349.23, 392.0, 440.0, 466.16, 523.25, 587.33, 698.46, 783.99] },
      { bass: 130.81, pad: [130.81, 196.0, 220.0, 261.63], arp: [130.81, 196.0, 261.63, 329.63], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0] },
    ],
    // B: Am7 -> Dm9 -> Gm9 -> C13sus4 (gentle afternoon drift)
    [
      { bass: 110.0, pad: [164.81, 196.0, 261.63, 329.63], arp: [110.0, 164.81, 246.94, 261.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25, 783.99] },
      { bass: 73.42, pad: [146.83, 174.61, 261.63, 329.63], arp: [146.83, 220.0, 261.63, 349.23], scale: [329.63, 349.23, 440.0, 523.25, 587.33, 659.25, 783.99] },
      { bass: 98.0, pad: [146.83, 174.61, 233.08, 293.66], arp: [98.0, 174.61, 233.08, 293.66], scale: [293.66, 349.23, 392.0, 440.0, 466.16, 587.33, 698.46] },
      { bass: 130.81, pad: [174.61, 233.08, 293.66, 329.63], arp: [130.81, 196.0, 233.08, 349.23], scale: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99] },
    ],
    // C: Bbmaj7 -> C/Bb -> Am7 -> Dm9 (warm sunlit sigh returning home)
    [
      { bass: 116.54, pad: [174.61, 220.0, 261.63, 293.66], arp: [116.54, 174.61, 220.0, 349.23], scale: [349.23, 440.0, 466.16, 523.25, 587.33, 698.46, 880.0] },
      { bass: 116.54, pad: [196.0, 261.63, 329.63, 392.0], arp: [116.54, 196.0, 261.63, 329.63], scale: [329.63, 392.0, 466.16, 523.25, 659.25, 783.99] },
      { bass: 110.0, pad: [164.81, 220.0, 261.63, 329.63], arp: [110.0, 196.0, 261.63, 329.63], scale: [329.63, 392.0, 440.0, 523.25, 659.25, 783.99] },
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [146.83, 220.0, 293.66, 392.0], scale: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 659.25] },
    ],
  ],
  cliffside: [
    // A: Gmaj9 -> Em9 -> Cmaj7 -> D9sus4 (airy ridge wind)
    [
      { bass: 98.0, pad: [196.0, 246.94, 293.66, 369.99], arp: [98.0, 196.0, 293.66, 369.99], scale: [392.0, 440.0, 493.88, 587.33, 659.25, 739.99, 783.99, 987.77] },
      { bass: 82.41, pad: [164.81, 246.94, 293.66, 369.99], arp: [82.41, 164.81, 246.94, 329.63], scale: [329.63, 369.99, 392.0, 493.88, 587.33, 659.25, 739.99] },
      { bass: 130.81, pad: [130.81, 196.0, 246.94, 329.63], arp: [130.81, 196.0, 246.94, 329.63], scale: [392.0, 440.0, 493.88, 523.25, 659.25, 783.99, 987.77] },
      { bass: 73.42, pad: [146.83, 196.0, 261.63, 329.63], arp: [73.42, 146.83, 220.0, 293.66], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99] },
    ],
    // B: Bm7 -> Em7 -> Am9 -> D11 (soaring kites over valley)
    [
      { bass: 123.47, pad: [185.0, 220.0, 293.66, 369.99], arp: [123.47, 185.0, 246.94, 329.63], scale: [369.99, 392.0, 493.88, 587.33, 659.25, 739.99] },
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 329.63], arp: [82.41, 164.81, 246.94, 293.66], scale: [329.63, 392.0, 440.0, 493.88, 587.33, 739.99] },
      { bass: 110.0, pad: [164.81, 196.0, 246.94, 261.63], arp: [110.0, 164.81, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25, 783.99] },
      { bass: 73.42, pad: [146.83, 196.0, 261.63, 329.63], arp: [146.83, 220.0, 261.63, 369.99], scale: [369.99, 392.0, 440.0, 493.88, 587.33, 739.99] },
    ],
    // C: Cmaj7 -> D/C -> Bm7 -> Em9 (gliding descent toward canyon)
    [
      { bass: 130.81, pad: [196.0, 246.94, 329.63, 392.0], arp: [130.81, 196.0, 261.63, 329.63], scale: [392.0, 493.88, 523.25, 587.33, 659.25, 783.99] },
      { bass: 130.81, pad: [146.83, 220.0, 293.66, 369.99], arp: [130.81, 220.0, 293.66, 369.99], scale: [369.99, 440.0, 493.88, 587.33, 739.99] },
      { bass: 123.47, pad: [185.0, 246.94, 293.66, 369.99], arp: [123.47, 185.0, 293.66, 369.99], scale: [369.99, 392.0, 493.88, 587.33, 659.25, 739.99] },
      { bass: 82.41, pad: [164.81, 246.94, 293.66, 369.99], arp: [82.41, 164.81, 246.94, 369.99], scale: [329.63, 369.99, 392.0, 493.88, 587.33, 739.99] },
    ],
  ],
  orchard: [
    // A: Dmaj9 -> Bm9 -> Gmaj7 -> A6 (golden autumn cider warmth)
    [
      { bass: 73.42, pad: [146.83, 220.0, 277.18, 329.63], arp: [146.83, 220.0, 277.18, 369.99], scale: [369.99, 440.0, 493.88, 554.37, 587.33, 659.25, 739.99] },
      { bass: 123.47, pad: [123.47, 185.0, 220.0, 293.66], arp: [123.47, 185.0, 246.94, 293.66], scale: [329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99] },
      { bass: 98.0, pad: [196.0, 246.94, 293.66, 369.99], arp: [98.0, 196.0, 246.94, 369.99], scale: [369.99, 392.0, 440.0, 493.88, 587.33, 739.99, 880.0] },
      { bass: 110.0, pad: [110.0, 164.81, 220.0, 277.18], arp: [110.0, 164.81, 246.94, 277.18], scale: [329.63, 369.99, 440.0, 554.37, 587.33, 659.25, 739.99] },
    ],
    // B: F#m7 -> Bm7 -> Em9 -> A13sus4 (lively village cider dance)
    [
      { bass: 92.5, pad: [185.0, 220.0, 277.18, 329.63], arp: [92.5, 185.0, 220.0, 329.63], scale: [329.63, 369.99, 440.0, 493.88, 554.37, 659.25] },
      { bass: 123.47, pad: [185.0, 220.0, 293.66, 329.63], arp: [123.47, 185.0, 220.0, 293.66], scale: [293.66, 369.99, 440.0, 493.88, 587.33, 659.25] },
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 329.63], arp: [82.41, 164.81, 246.94, 369.99], scale: [329.63, 369.99, 392.0, 493.88, 587.33, 659.25] },
      { bass: 110.0, pad: [146.83, 196.0, 246.94, 277.18], arp: [110.0, 196.0, 246.94, 329.63], scale: [329.63, 369.99, 440.0, 493.88, 587.33, 739.99] },
    ],
    // C: Gmaj7 -> A/G -> F#m7 -> Bm9 (warm sunset walk)
    [
      { bass: 98.0, pad: [196.0, 246.94, 293.66, 369.99], arp: [98.0, 196.0, 293.66, 369.99], scale: [369.99, 392.0, 493.88, 554.37, 587.33, 739.99] },
      { bass: 98.0, pad: [164.81, 220.0, 277.18, 329.63], arp: [98.0, 164.81, 220.0, 277.18], scale: [329.63, 369.99, 440.0, 554.37, 659.25] },
      { bass: 92.5, pad: [185.0, 220.0, 277.18, 329.63], arp: [92.5, 185.0, 277.18, 329.63], scale: [329.63, 369.99, 440.0, 554.37, 659.25] },
      { bass: 123.47, pad: [185.0, 220.0, 293.66, 369.99], arp: [123.47, 185.0, 293.66, 369.99], scale: [329.63, 369.99, 440.0, 493.88, 587.33, 739.99] },
    ],
  ],
  bamboo: [
    // A: Am9 -> Fmaj7 -> Dm9 -> Em7 (misty bamboo woodwind feel)
    [
      { bass: 110.0, pad: [110.0, 164.81, 196.0, 246.94], arp: [110.0, 164.81, 246.94, 261.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25, 783.99] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [87.31, 174.61, 220.0, 329.63], scale: [329.63, 349.23, 440.0, 523.25, 587.33, 659.25] },
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [73.42, 146.83, 220.0, 261.63], scale: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33] },
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 293.66], arp: [82.41, 164.81, 196.0, 293.66], scale: [293.66, 329.63, 392.0, 493.88, 587.33, 659.25] },
    ],
    // B: Fmaj9 -> G6 -> Em7 -> Am9 (firefly chase awakening)
    [
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 392.0], arp: [87.31, 174.61, 261.63, 329.63], scale: [349.23, 392.0, 440.0, 523.25, 659.25, 783.99] },
      { bass: 98.0, pad: [196.0, 246.94, 293.66, 329.63], arp: [98.0, 196.0, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 493.88, 587.33, 783.99] },
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 329.63], arp: [82.41, 164.81, 246.94, 392.0], scale: [329.63, 392.0, 440.0, 493.88, 659.25, 783.99] },
      { bass: 110.0, pad: [164.81, 246.94, 261.63, 329.63], arp: [110.0, 164.81, 261.63, 392.0], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25] },
    ],
    // C: Dm9 -> G13sus4 -> Cmaj9 -> E7sus4 (lantern stillness)
    [
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [146.83, 220.0, 261.63, 349.23], scale: [293.66, 329.63, 392.0, 440.0, 523.25, 659.25] },
      { bass: 98.0, pad: [174.61, 246.94, 261.63, 329.63], arp: [98.0, 174.61, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 783.99] },
      { bass: 130.81, pad: [196.0, 246.94, 293.66, 329.63], arp: [130.81, 196.0, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25] },
      { bass: 82.41, pad: [164.81, 220.0, 293.66, 329.63], arp: [82.41, 164.81, 220.0, 293.66], scale: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25] },
    ],
  ],
  lotus: [
    // A: Dm9 -> Bbmaj7 -> Gm9 -> A7sus4 (tender rain reflections)
    [
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [146.83, 220.0, 261.63, 329.63], scale: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 698.46] },
      { bass: 116.54, pad: [116.54, 174.61, 220.0, 293.66], arp: [116.54, 174.61, 220.0, 293.66], scale: [349.23, 440.0, 466.16, 523.25, 587.33, 698.46] },
      { bass: 98.0, pad: [196.0, 233.08, 293.66, 349.23], arp: [98.0, 174.61, 233.08, 293.66], scale: [349.23, 392.0, 440.0, 466.16, 523.25, 587.33, 659.25] },
      { bass: 110.0, pad: [110.0, 164.81, 196.0, 293.66], arp: [110.0, 164.81, 220.0, 293.66], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25] },
    ],
    // B: Bbmaj7 -> C6 -> Fmaj9 -> A7sus4 (warm umbrella duet)
    [
      { bass: 116.54, pad: [174.61, 220.0, 261.63, 293.66], arp: [116.54, 174.61, 233.08, 349.23], scale: [349.23, 392.0, 440.0, 466.16, 523.25, 587.33] },
      { bass: 130.81, pad: [196.0, 220.0, 261.63, 329.63], arp: [130.81, 196.0, 261.63, 329.63], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [87.31, 174.61, 220.0, 349.23], scale: [349.23, 440.0, 523.25, 587.33, 659.25, 698.46] },
      { bass: 110.0, pad: [164.81, 196.0, 246.94, 293.66], arp: [110.0, 196.0, 261.63, 329.63], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25] },
    ],
    // C: Gm9 -> C9 -> Fmaj7 -> Dm9 (last ripples fading)
    [
      { bass: 98.0, pad: [174.61, 220.0, 233.08, 293.66], arp: [98.0, 174.61, 233.08, 349.23], scale: [349.23, 392.0, 440.0, 466.16, 587.33, 698.46] },
      { bass: 130.81, pad: [196.0, 233.08, 293.66, 329.63], arp: [130.81, 196.0, 233.08, 293.66], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [87.31, 174.61, 261.63, 329.63], scale: [349.23, 440.0, 523.25, 659.25, 698.46] },
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [146.83, 220.0, 261.63, 349.23], scale: [329.63, 349.23, 440.0, 523.25, 587.33, 659.25] },
    ],
  ],
  glasshouse: [
    // A: Ebmaj9 -> Cm9 -> Abmaj7 -> Bb9sus4 (warm amber lantern glass)
    [
      { bass: 77.78, pad: [155.56, 196.0, 233.08, 293.66], arp: [155.56, 233.08, 293.66, 349.23], scale: [349.23, 392.0, 466.16, 523.25, 587.33, 622.25, 783.99] },
      { bass: 130.81, pad: [155.56, 196.0, 233.08, 293.66], arp: [130.81, 196.0, 233.08, 311.13], scale: [311.13, 349.23, 392.0, 466.16, 523.25, 587.33, 698.46] },
      { bass: 103.83, pad: [155.56, 207.65, 261.63, 311.13], arp: [103.83, 155.56, 207.65, 311.13], scale: [311.13, 349.23, 392.0, 466.16, 523.25, 622.25, 783.99] },
      { bass: 116.54, pad: [174.61, 207.65, 261.63, 311.13], arp: [116.54, 174.61, 233.08, 311.13], scale: [311.13, 349.23, 415.3, 466.16, 523.25, 622.25, 698.46] },
    ],
    // B: Gm7 -> Cm9 -> Fm9 -> Bb13sus4 (lively night-market bustle)
    [
      { bass: 98.0, pad: [174.61, 233.08, 293.66, 349.23], arp: [98.0, 174.61, 233.08, 311.13], scale: [349.23, 392.0, 466.16, 523.25, 587.33, 698.46] },
      { bass: 130.81, pad: [196.0, 233.08, 293.66, 311.13], arp: [130.81, 196.0, 233.08, 349.23], scale: [311.13, 392.0, 466.16, 523.25, 587.33, 622.25] },
      { bass: 87.31, pad: [155.56, 207.65, 261.63, 311.13], arp: [87.31, 174.61, 207.65, 311.13], scale: [311.13, 349.23, 415.3, 466.16, 523.25, 622.25] },
      { bass: 116.54, pad: [174.61, 207.65, 261.63, 349.23], arp: [116.54, 174.61, 261.63, 311.13], scale: [349.23, 392.0, 466.16, 523.25, 622.25, 698.46] },
    ],
    // C: Abmaj7 -> Bb/Ab -> Gm7 -> Cm9 (canal breeze before ruins)
    [
      { bass: 103.83, pad: [155.56, 207.65, 261.63, 311.13], arp: [103.83, 155.56, 233.08, 311.13], scale: [311.13, 392.0, 415.3, 466.16, 523.25, 622.25] },
      { bass: 103.83, pad: [174.61, 233.08, 293.66, 349.23], arp: [103.83, 174.61, 233.08, 293.66], scale: [349.23, 415.3, 466.16, 587.33, 698.46] },
      { bass: 98.0, pad: [174.61, 233.08, 293.66, 311.13], arp: [98.0, 174.61, 233.08, 349.23], scale: [311.13, 349.23, 392.0, 466.16, 587.33] },
      { bass: 130.81, pad: [155.56, 196.0, 233.08, 293.66], arp: [130.81, 196.0, 233.08, 293.66], scale: [311.13, 349.23, 392.0, 466.16, 523.25, 622.25] },
    ],
  ],
  ruins: [
    // A: Cmaj9 -> Am9 -> Fmaj9 -> G6 (crystalline twilight frost)
    [
      { bass: 130.81, pad: [130.81, 196.0, 246.94, 293.66], arp: [130.81, 196.0, 246.94, 329.63], scale: [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99] },
      { bass: 110.0, pad: [110.0, 164.81, 196.0, 246.94], arp: [110.0, 164.81, 196.0, 261.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25, 783.99] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [87.31, 174.61, 261.63, 329.63], scale: [349.23, 392.0, 440.0, 523.25, 659.25, 698.46] },
      { bass: 98.0, pad: [196.0, 246.94, 293.66, 329.63], arp: [98.0, 196.0, 246.94, 329.63], scale: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99] },
    ],
    // B: Em7 -> Am7 -> Dm9 -> G13sus4 (fog forest hush & clocktower ascent)
    [
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 293.66], arp: [82.41, 164.81, 246.94, 329.63], scale: [329.63, 392.0, 493.88, 587.33, 659.25, 783.99] },
      { bass: 110.0, pad: [164.81, 196.0, 261.63, 329.63], arp: [110.0, 164.81, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25] },
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [73.42, 146.83, 220.0, 261.63], scale: [293.66, 349.23, 392.0, 440.0, 523.25, 659.25] },
      { bass: 98.0, pad: [174.61, 246.94, 261.63, 329.63], arp: [98.0, 174.61, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 523.25, 587.33, 783.99] },
    ],
    // C: Fmaj7 -> FmMaj7 -> Em7 -> Am9 (bittersweet borrowed minor ache!)
    [
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [87.31, 174.61, 220.0, 329.63], scale: [349.23, 440.0, 523.25, 587.33, 659.25, 698.46] },
      { bass: 87.31, pad: [174.61, 207.65, 261.63, 329.63], arp: [87.31, 174.61, 207.65, 329.63], scale: [329.63, 415.3, 523.25, 587.33, 659.25] },
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 329.63], arp: [82.41, 164.81, 246.94, 329.63], scale: [329.63, 392.0, 493.88, 587.33, 659.25, 783.99] },
      { bass: 110.0, pad: [164.81, 196.0, 246.94, 329.63], arp: [110.0, 164.81, 246.94, 329.63], scale: [329.63, 392.0, 440.0, 493.88, 523.25, 659.25] },
    ],
  ],
  shrine: [
    // A: Emaj9 -> C#m9 -> Amaj7 -> B9sus4 (luminous moonlit wishing tree)
    [
      { bass: 82.41, pad: [164.81, 246.94, 311.13, 369.99], arp: [82.41, 164.81, 246.94, 311.13], scale: [329.63, 369.99, 415.3, 493.88, 622.25, 659.25, 739.99, 830.61] },
      { bass: 138.59, pad: [138.59, 207.65, 246.94, 311.13], arp: [138.59, 207.65, 246.94, 329.63], scale: [329.63, 369.99, 415.3, 493.88, 554.37, 622.25, 739.99] },
      { bass: 110.0, pad: [110.0, 164.81, 207.65, 277.18], arp: [110.0, 164.81, 207.65, 329.63], scale: [329.63, 415.3, 440.0, 493.88, 554.37, 659.25, 739.99] },
      { bass: 123.47, pad: [123.47, 185.0, 220.0, 329.63], arp: [123.47, 185.0, 246.94, 329.63], scale: [369.99, 415.3, 493.88, 554.37, 622.25, 659.25, 739.99] },
    ],
    // B: G#m7 -> C#m9 -> F#m9 -> B13sus4 (swelling heart before the ask)
    [
      { bass: 103.83, pad: [185.0, 246.94, 311.13, 369.99], arp: [103.83, 185.0, 246.94, 311.13], scale: [369.99, 415.3, 493.88, 622.25, 659.25, 739.99] },
      { bass: 138.59, pad: [207.65, 246.94, 311.13, 329.63], arp: [138.59, 207.65, 246.94, 329.63], scale: [329.63, 369.99, 415.3, 493.88, 554.37, 659.25] },
      { bass: 92.5, pad: [185.0, 220.0, 277.18, 329.63], arp: [92.5, 185.0, 220.0, 329.63], scale: [329.63, 369.99, 440.0, 493.88, 554.37, 659.25] },
      { bass: 123.47, pad: [164.81, 220.0, 277.18, 369.99], arp: [123.47, 185.0, 220.0, 329.63], scale: [369.99, 415.3, 493.88, 554.37, 659.25, 830.61] },
    ],
    // C: Amaj9 -> B/A -> G#m7 -> C#m9 (forever pier calm resolution)
    [
      { bass: 110.0, pad: [164.81, 207.65, 246.94, 277.18], arp: [110.0, 164.81, 207.65, 329.63], scale: [329.63, 415.3, 440.0, 493.88, 554.37, 659.25] },
      { bass: 110.0, pad: [185.0, 246.94, 311.13, 369.99], arp: [110.0, 185.0, 246.94, 311.13], scale: [369.99, 415.3, 493.88, 622.25, 739.99] },
      { bass: 103.83, pad: [185.0, 246.94, 311.13, 369.99], arp: [103.83, 185.0, 246.94, 369.99], scale: [369.99, 415.3, 493.88, 622.25, 659.25] },
      { bass: 138.59, pad: [164.81, 207.65, 246.94, 329.63], arp: [138.59, 207.65, 246.94, 329.63], scale: [329.63, 369.99, 415.3, 493.88, 622.25, 659.25] },
    ],
  ],
};

// Backward-compatible section-A view for gramophone previews and external refs.
const BIOME_PROGRESSIONS = Object.fromEntries(
  Object.entries(BIOME_SECTIONS).map(([biomeKey, sections]) => [
    biomeKey,
    sections[0].map((chord) => ({ pad: chord.pad, melody: chord.scale })),
  ])
);

// Distinct track styles when switching the Gramophone or indoor Vinyl explicitly.
const TRACK_PROFILES = {
  meadow: {
    stepSec: 0.40,
    padSec: 3.8,
    padGain: 0.024,
    melodyGain: 0.064,
    bassGain: 0.044,
    fifthGain: 0.026,
    voice: "celesta",
    rainBed: 0,
    octaveShift: 1,
    graceChance: 0.36,
  },
  lotus: {
    stepSec: 0.52,
    padSec: 4.8,
    padGain: 0.028,
    melodyGain: 0.056,
    bassGain: 0.05,
    fifthGain: 0.022,
    voice: "rhodes",
    rainBed: 0.42,
    octaveShift: 1,
    graceChance: 0.28,
  },
  shrine: {
    stepSec: 0.36,
    padSec: 5.0,
    padGain: 0.022,
    melodyGain: 0.062,
    bassGain: 0.036,
    fifthGain: 0.02,
    voice: "musicbox",
    rainBed: 0,
    octaveShift: 2,
    graceChance: 0.42,
  },
};

function clampNumber(val, low, high) {
  return Math.max(low, Math.min(high, val));
}

function fitPianoRegister(freqHz, minHz = 240, maxHz = 1280) {
  // Step 1: Fold octave gently so improvised melodies never poke shrill or disappear into mud.
  let adjusted = Number(freqHz) || 440;
  while (adjusted > maxHz) adjusted *= 0.5;
  while (adjusted < minHz) adjusted *= 2.0;
  return adjusted;
}

function stereoPanForFreq(freqHz) {
  // Step 1: Map piano key pitch from low-left (-0.38) to high-right (+0.38) like a real bench.
  const norm = clampNumber((Math.log2(Math.max(55, freqHz) / 65.41)) / 4.8, 0, 1);
  return (norm - 0.5) * 0.76;
}

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.musicBus = null;
    this.reverbSend = null;
    this.masterGain = null;
    this.musicTimer = 0.2;
    this.leftHandTimer = 0.05;
    this.padTimer = 0.05;
    this.stepIdx = 0;
    this.chordIdx = 0;
    this.sectionIdx = 0;
    this.barCount = 0;
    this.leftStepIdx = 0;
    this.patternIdx = 0;
    this.variationSeed = 0;
    this.melodyCursor = 2;
    this.melodyDirection = 1;
    this.currentEnergy = 0.22;
    this.recentMotifs = [];
    this.currentMotif = [];
    this.lastChordHz = 0;
    this.lastMusicKey = "";
    this.pendingMusicKey = null;
    this.sfxGain = null;
    this.musicCrossfadeGain = null;
    this.crossfadeTimer = 0;
    this.rainNode = null;
    this.rainGain = null;
    this.rainTarget = 0;
    this.baseRainTarget = 0;
    this.activeMoodId = "auto";
    this.breezeGain = null;
    this.breezeFilter = null;
    this.ambientDetailTimer = 2.5;
    this.ambienceClock = 0;
    this._pendingUnlockCbs = [];
    this._duckRain = false;
  }

  _buildHallImpulse(ctx, seconds = 2.6) {
    // Exponentially decaying soft filtered stereo noise -> lush warm concert-room tail.
    const rate = ctx.sampleRate;
    const frames = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, frames, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < frames; i++) {
        const decay = Math.pow(1 - i / frames, 2.5);
        const white = Math.random() * 2 - 1;
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * decay * 0.65;
      }
    }
    return impulse;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        const ctx = new AudioCtx();
        this.ctx = ctx;

        // Warm master low-pass + gentle glue compressor (never brick-wall pumps or mutes piano!).
        const masterLP = ctx.createBiquadFilter();
        masterLP.type = "lowpass";
        masterLP.frequency.value = 3900;
        masterLP.Q.value = 0.5;

        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -8;
        limiter.knee.value = 14;
        limiter.ratio.value = 3.5;
        limiter.attack.value = 0.012;
        limiter.release.value = 0.25;

        const masterGain = ctx.createGain();
        masterGain.gain.value = 0.82;
        masterLP.connect(limiter);
        limiter.connect(masterGain);
        masterGain.connect(ctx.destination);
        this.masterGain = masterGain;

        // Separate gentle SFX bus so jumps/impacts/applause never pump or silence the piano bed.
        const sfxGain = ctx.createGain();
        sfxGain.gain.value = 0.85;
        sfxGain.connect(masterLP);
        this.sfxGain = sfxGain;

        // Dedicated soft music bus with crossfade stage (dry + warm stereo hall reverb).
        const musicCrossfadeGain = ctx.createGain();
        musicCrossfadeGain.gain.value = 1.0;
        const musicBus = ctx.createGain();
        musicBus.gain.value = 0.92;
        musicBus.connect(musicCrossfadeGain);
        const dryGain = ctx.createGain();
        dryGain.gain.value = 0.64;
        musicCrossfadeGain.connect(dryGain);
        dryGain.connect(masterLP);
        this.musicBus = musicBus;
        this.musicCrossfadeGain = musicCrossfadeGain;

        const convolver = ctx.createConvolver();
        convolver.buffer = this._buildHallImpulse(ctx, 2.7);
        const reverbReturn = ctx.createGain();
        reverbReturn.gain.value = 0.36;
        const reverbLP = ctx.createBiquadFilter();
        reverbLP.type = "lowpass";
        reverbLP.frequency.value = 1950;
        const reverbSend = ctx.createGain();
        reverbSend.gain.value = 0.88;
        musicCrossfadeGain.connect(reverbSend);
        reverbSend.connect(convolver);
        convolver.connect(reverbLP);
        reverbLP.connect(reverbReturn);
        reverbReturn.connect(masterLP);
        this.reverbSend = reverbSend;

        // Precompute soft pink-tinted noise buffer for breeze, wind gusts, splashes & rain.
        const length = ctx.sampleRate * 2.0;
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let prev = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          prev = (prev + 0.03 * white) / 1.03;
          data[i] = prev * 2.6;
        }
        this.noiseBuffer = buffer;

        // Soft looping meadow/valley breeze bed (ultra-subtle living air!).
        const bSrc = ctx.createBufferSource();
        bSrc.buffer = buffer;
        bSrc.loop = true;
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = "bandpass";
        bFilter.frequency.value = 460;
        bFilter.Q.value = 0.45;
        const bGain = ctx.createGain();
        bGain.gain.value = 0.0;
        bSrc.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(masterLP);
        bSrc.start();
        this.breezeGain = bGain;
        this.breezeFilter = bFilter;

        // Soft looping rain-on-window bed (fades smoothly in Act V Lotus Pond).
        const rSrc = ctx.createBufferSource();
        rSrc.buffer = buffer;
        rSrc.loop = true;
        const rFilter = ctx.createBiquadFilter();
        rFilter.type = "bandpass";
        rFilter.frequency.value = 1100;
        rFilter.Q.value = 0.6;
        const rGain = ctx.createGain();
        rGain.gain.value = 0;
        rSrc.connect(rFilter);
        rFilter.connect(rGain);
        rGain.connect(masterLP);
        rSrc.start();
        this.rainNode = rSrc;
        this.rainGain = rGain;
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().then(() => {
          if (this.ctx?.state !== "running") return;
          const queued = this._pendingUnlockCbs.splice(0, this._pendingUnlockCbs.length);
          for (const cb of queued) cb();
        }).catch(() => {});
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  _runWhenRunning(cb) {
    if (!this.ctx) return;
    if (this.ctx.state === "running") {
      cb(this.ctx);
      return;
    }
    this._pendingUnlockCbs = [cb];
    if (this.ctx.state === "suspended") {
      this.ctx.resume().then(() => {
        if (this.ctx?.state !== "running") return;
        const queued = this._pendingUnlockCbs.splice(0, this._pendingUnlockCbs.length);
        for (const fn of queued) fn(this.ctx);
      }).catch(() => {});
    }
  }

  resetMood() {
    this.activeMoodId = "auto";
    this.baseRainTarget = 0;
    this.rainTarget = 0;
    this._duckRain = false;
    this._pendingUnlockCbs = [];
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    }
    if (this.breezeGain && this.ctx) {
      this.breezeGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.08);
    }
  }

  _feltPiano(freq, duration = 2.4, velocity = 0.042, delay = 0, opts = null) {
    // Acoustic-inspired piano voice: stretched wire partials, brightness-by-velocity filter,
    // soft felt-hammer transient, and stereo bench panning (bass left, treble right).
    if (this.muted || !this.ctx || !this.musicBus || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + delay;
    const brightness = clampNumber(opts?.brightness ?? this.currentEnergy ?? 0.3, 0, 1);
    const attackSec = 0.026 - brightness * 0.017;

    const noteFilter = this.ctx.createBiquadFilter();
    noteFilter.type = "lowpass";
    const cutoffStart = Math.min(4300, freq * (2.4 + brightness * 2.8));
    const cutoffEnd = Math.max(320, freq * (1.2 + brightness * 0.45));
    noteFilter.frequency.setValueAtTime(cutoffStart, now);
    noteFilter.frequency.exponentialRampToValueAtTime(cutoffEnd, now + Math.max(0.25, duration * 0.72));

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0005, now);
    env.gain.linearRampToValueAtTime(velocity, now + Math.max(0.007, attackSec));
    env.gain.exponentialRampToValueAtTime(velocity * 0.38, now + duration * 0.24);
    env.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    const oscBody = this.ctx.createOscillator();
    oscBody.type = "sine";
    oscBody.frequency.setValueAtTime(freq, now);

    const oscWarm = this.ctx.createOscillator();
    oscWarm.type = "triangle";
    oscWarm.frequency.setValueAtTime(freq * 1.0014, now);
    const warmGain = this.ctx.createGain();
    warmGain.gain.value = 0.22 + brightness * 0.14;

    // Slight real piano wire inharmonic stretch on upper partials (decays quicker than body).
    const oscOct = this.ctx.createOscillator();
    oscOct.type = "sine";
    oscOct.frequency.setValueAtTime(freq * 2.0012, now);
    const octGain = this.ctx.createGain();
    octGain.gain.setValueAtTime(0.09 + brightness * 0.11, now);
    octGain.gain.exponentialRampToValueAtTime(0.002, now + duration * 0.45);

    const oscThird = this.ctx.createOscillator();
    oscThird.type = "sine";
    oscThird.frequency.setValueAtTime(freq * 3.0045, now);
    const thirdGain = this.ctx.createGain();
    thirdGain.gain.setValueAtTime(0.015 + brightness * 0.055, now);
    thirdGain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.42, duration * 0.24));

    oscBody.connect(noteFilter);
    oscWarm.connect(warmGain);
    warmGain.connect(noteFilter);
    oscOct.connect(octGain);
    octGain.connect(noteFilter);
    oscThird.connect(thirdGain);
    thirdGain.connect(noteFilter);

    // Subtle felt-hammer micro-thump so fast and accented lines sound physically played.
    let hammerSrc = null;
    if (this.noiseBuffer && velocity >= 0.024) {
      hammerSrc = this.ctx.createBufferSource();
      hammerSrc.buffer = this.noiseBuffer;
      const hammerFilter = this.ctx.createBiquadFilter();
      hammerFilter.type = "bandpass";
      hammerFilter.frequency.setValueAtTime(Math.min(2600, 620 + freq * 1.1), now);
      hammerFilter.Q.value = 1.4;
      const hammerGain = this.ctx.createGain();
      const hammerPeak = velocity * (0.09 + brightness * 0.16);
      hammerGain.gain.setValueAtTime(0.0005, now);
      hammerGain.gain.linearRampToValueAtTime(hammerPeak, now + 0.003);
      hammerGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.022);
      hammerSrc.connect(hammerFilter);
      hammerFilter.connect(hammerGain);
      hammerGain.connect(noteFilter);
      hammerSrc.start(now);
      hammerSrc.stop(now + 0.028);
    }

    noteFilter.connect(env);
    if (typeof this.ctx.createStereoPanner === "function") {
      const panNode = this.ctx.createStereoPanner();
      panNode.pan.setValueAtTime(stereoPanForFreq(freq), now);
      env.connect(panNode);
      panNode.connect(this.musicBus);
    } else {
      env.connect(this.musicBus);
    }

    oscBody.start(now);
    oscWarm.start(now);
    oscOct.start(now);
    oscThird.start(now);
    oscBody.stop(now + duration + 0.05);
    oscWarm.stop(now + duration + 0.05);
    oscOct.stop(now + duration + 0.05);
    oscThird.stop(now + duration + 0.05);
  }

  _rhodesNote(freq, duration = 2.6, velocity = 0.052, delay = 0) {
    // Mellow electric Rhodes tine tone w/ subtle warm tremolo for rainy lo-fi jazz.
    if (this.muted || !this.ctx || !this.musicBus || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + delay;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(1400, freq * 2.6), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.15), now + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0006, now);
    env.gain.linearRampToValueAtTime(velocity, now + 0.02);
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, now + duration * 0.25);
    env.gain.exponentialRampToValueAtTime(0.0006, now + duration);

    const fundamental = this.ctx.createOscillator();
    fundamental.type = "sine";
    fundamental.frequency.setValueAtTime(freq, now);
    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 4.6;
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.value = 0.14;
    const trem = this.ctx.createGain();
    trem.gain.value = 0.86;
    lfo.connect(lfoDepth);
    lfoDepth.connect(trem.gain);

    const tine = this.ctx.createOscillator();
    tine.type = "triangle";
    tine.frequency.setValueAtTime(freq * 2.0, now);
    const tineGain = this.ctx.createGain();
    tineGain.gain.setValueAtTime(velocity * 0.45, now);
    tineGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.22);

    fundamental.connect(trem);
    trem.connect(filter);
    tine.connect(tineGain);
    tineGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);

    fundamental.start(now);
    tine.start(now);
    lfo.start(now);
    fundamental.stop(now + duration + 0.05);
    tine.stop(now + 0.28);
    lfo.stop(now + duration + 0.05);
  }

  _musicBoxNote(freq, duration = 2.1, velocity = 0.058, delay = 0) {
    // Sparkling high music-box plucked steel tine with crystalline shimmer.
    if (this.muted || !this.ctx || !this.musicBus || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + delay;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0005, now);
    env.gain.linearRampToValueAtTime(velocity, now + 0.006);
    env.gain.exponentialRampToValueAtTime(velocity * 0.28, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    const bell = this.ctx.createOscillator();
    bell.type = "sine";
    bell.frequency.setValueAtTime(freq, now);
    const overtone = this.ctx.createOscillator();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 3.0, now);
    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    bell.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(this.musicBus);

    bell.start(now);
    overtone.start(now);
    bell.stop(now + duration + 0.04);
    overtone.stop(now + 0.3);
  }

  _playMoodVoice(voice, freq, duration, velocity, delay = 0, opts = null) {
    if (voice === "rhodes") return this._rhodesNote(freq, duration, velocity, delay);
    if (voice === "musicbox") return this._musicBoxNote(freq, duration, velocity, delay);
    if (voice === "celesta") {
      this._feltPiano(freq, duration, velocity, delay, opts);
      return this._musicBoxNote(freq * 2.0, duration * 0.65, velocity * 0.32, delay);
    }
    return this._feltPiano(freq, duration, velocity, delay, opts);
  }

  _warmPad(freqs, duration = 6.2, peakGain = 0.015) {
    // Slow breathing string/choir chord bed with gentle detune shimmer.
    if (this.muted || !this.ctx || !this.musicBus || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.linearRampToValueAtTime(760, now + duration * 0.42);
    filter.frequency.linearRampToValueAtTime(380, now + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0005, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 1.45);
    env.gain.setValueAtTime(peakGain * 0.85, now + duration * 0.62);
    env.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    filter.connect(env);
    env.connect(this.musicBus);

    for (let i = 0; i < freqs.length; i++) {
      const f = freqs[i];
      const o1 = this.ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(f * (i % 2 === 0 ? 0.9985 : 1.0015), now);
      const o2 = this.ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(f, now);
      const vg = this.ctx.createGain();
      vg.gain.value = i === 0 ? 0.34 : 0.24;
      o1.connect(vg);
      o2.connect(vg);
      vg.connect(filter);
      o1.start(now);
      o2.start(now);
      o1.stop(now + duration + 0.08);
      o2.stop(now + duration + 0.08);
    }
  }

  _tone(freqStart, freqEnd, duration, type, peakGain, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain || this.masterGain || this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  _noiseBurst(duration, centerHz, q, peakGain) {
    if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(centerHz, now);
    filter.frequency.exponentialRampToValueAtTime(centerHz * 1.5, now + duration * 0.6);
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.14, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain || this.masterGain || this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.05);
  }

  setRainLevel(level) {
    this.baseRainTarget = Math.max(0, Math.min(1, level));
    const profileRain = this._duckRain ? 0 : (TRACK_PROFILES[this.activeMoodId]?.rainBed || 0);
    const baseRain = this._duckRain ? 0 : this.baseRainTarget;
    this.rainTarget = this.muted ? 0 : Math.max(baseRain, profileRain) * 0.068;
    if (this.rainGain && this.ctx && this.ctx.state === "running") {
      this.rainGain.gain.setTargetAtTime(this.rainTarget, this.ctx.currentTime, 0.35);
    }
  }

  _triggerBiomeAmbientDetail(biomeId) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const route = (node) => {
      if (typeof ctx.createStereoPanner === "function") {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(pan, now);
        node.connect(p);
        p.connect(this.masterGain || ctx.destination);
      } else {
        node.connect(this.masterGain || ctx.destination);
      }
    };
    const softTone = (f0, f1, dur, type, peak, delay = 0, toMusicBus = false) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now + delay);
      if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + delay + dur);
      gain.gain.setValueAtTime(0.0005, now + delay);
      gain.gain.linearRampToValueAtTime(peak, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + delay + dur);
      osc.connect(gain);
      if (toMusicBus && this.musicBus) gain.connect(this.musicBus);
      else route(gain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };
    const softNoise = (dur, hz0, hz1, q, peak) => {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(hz0, now);
      if (hz1 !== hz0) filt.frequency.exponentialRampToValueAtTime(hz1, now + dur);
      filt.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.12, dur * 0.3));
      gain.gain.exponentialRampToValueAtTime(0.0005, now + dur);
      src.connect(filt);
      filt.connect(gain);
      route(gain);
      src.start(now);
      src.stop(now + dur + 0.04);
    };

    if (biomeId === "meadow") {
      softTone(1760, 2040, 0.07, "sine", 0.009, 0);
      softTone(1920, 2220, 0.07, "sine", 0.008, 0.11);
    } else if (biomeId === "cliffside") {
      softNoise(0.40, 880, 560, 1.4, 0.011);
    } else if (biomeId === "orchard") {
      softNoise(0.18, 820, 680, 1.2, 0.010);
      softTone(185, 164, 0.15, "triangle", 0.008, 0.08);
    } else if (biomeId === "bamboo") {
      const notes = [1046.5, 1174.66, 1318.5, 1567.98];
      const f0 = notes[Math.floor(Math.random() * notes.length)];
      softTone(f0, f0, 1.3, "sine", 0.012, 0, true);
    } else if (biomeId === "lotus") {
      if (Math.random() < 0.7) {
        softTone(680, 980, 0.055, "sine", 0.011, 0);
      } else {
        softTone(185, 225, 0.08, "triangle", 0.009, 0);
        softTone(185, 225, 0.08, "triangle", 0.008, 0.14);
      }
    } else if (biomeId === "glasshouse") {
      softNoise(0.45, 290, 350, 2.2, 0.010);
      softTone(1568, 1560, 0.28, "sine", 0.009, 0.12);
    } else if (biomeId === "ruins") {
      softTone(1318.5, 1318.5, 1.6, "sine", 0.009, 0, true);
      softTone(1975.5, 1975.5, 1.5, "sine", 0.007, 0.08, true);
    } else if (biomeId === "shrine") {
      softTone(523.25, 523.25, 1.8, "sine", 0.009, 0, true);
      softTone(1046.5, 1046.5, 1.6, "sine", 0.006, 0.04, true);
    }
  }

  _pickNextMelodyDegree(scaleLen, energy, chordReset) {
    // Step 1: Improvise organically from current cursor (mostly steps & thirds, rare leaps, never looping).
    if (chordReset) {
      this.melodyDirection = Math.random() < 0.5 ? 1 : -1;
      const anchorOptions = [0, 2, 3, Math.min(scaleLen - 1, 4)];
      return anchorOptions[Math.floor(Math.random() * anchorOptions.length)];
    }
    const roll = Math.random();
    let delta = 0;
    if (roll < 0.52) delta = this.melodyDirection * 1;
    else if (roll < 0.74) delta = this.melodyDirection * 2;
    else if (roll < 0.87) delta = -this.melodyDirection * 1;
    else if (roll < 0.95) delta = (Math.random() < 0.5 ? 3 : -3);
    else delta = 0;

    // Step 2: Avoid repeating the last motif contour verbatim.
    let nextCursor = this.melodyCursor + delta;
    if (nextCursor >= scaleLen) {
      this.melodyDirection = -1;
      nextCursor = scaleLen - 1 - (Math.random() < 0.5 ? 1 : 0);
    } else if (nextCursor < 0) {
      this.melodyDirection = 1;
      nextCursor = Math.random() < 0.5 ? 1 : 2;
    }
    const candidateKey = [...this.currentMotif.slice(-3), nextCursor - this.melodyCursor].join(",");
    if (this.currentMotif.length >= 3 && this.recentMotifs.includes(candidateKey)) {
      nextCursor = clampNumber(nextCursor + (this.melodyDirection > 0 ? -1 : 1), 0, scaleLen - 1);
    }
    if (Math.random() < (energy > 0.6 ? 0.25 : 0.18)) {
      this.melodyDirection *= -1;
    }
    this.currentMotif.push(nextCursor - this.melodyCursor);
    if (this.currentMotif.length > 6) {
      this.recentMotifs.push(this.currentMotif.slice(-4).join(","));
      if (this.recentMotifs.length > 10) this.recentMotifs.shift();
      this.currentMotif.shift();
    }
    return clampNumber(nextCursor, 0, scaleLen - 1);
  }

  _playLeftHandStep(chord, energy, voice, chordChanged, paused, quietSnowWalk, barSec) {
    // Step 1: Rotate accompaniment feel smoothly from slow rolled chords -> flowing waltz -> fast Alberti/octave drive.
    const opts = { brightness: quietSnowWalk ? 0.14 : energy };
    if (quietSnowWalk || paused || energy < 0.28) {
      if (!chordChanged) return barSec * 0.5;
      const roll = [chord.bass * 2, ...chord.arp.slice(1, 3)];
      const vel = (paused ? 0.017 : 0.026) * (quietSnowWalk ? 0.72 : 1.0);
      roll.forEach((hz, idx) => {
        this._playMoodVoice(quietSnowWalk ? "felt" : voice, hz, 3.6 + idx * 0.4, vel * (idx === 0 ? 1.05 : 0.72), idx * 0.13, opts);
      });
      return barSec * 0.5;
    }

    if (energy < 0.62) {
      // Mid-pace: mutate between airy broken-fifth, flowing 3/4 waltz, and gentle rolling arpeggio.
      const style = this.variationSeed % 3;
      const baseVel = 0.028 + energy * 0.014;
      if (style === 1) {
        const waltzNotes = [chord.bass * 2, chord.arp[2] || chord.pad[1], chord.arp[3] || chord.pad[2]];
        const noteHz = waltzNotes[this.leftStepIdx % 3];
        this._playMoodVoice(voice, noteHz, this.leftStepIdx % 3 === 0 ? 2.4 : 1.35, baseVel * (this.leftStepIdx % 3 === 0 ? 1.05 : 0.68), 0, opts);
        this.leftStepIdx += 1;
        return barSec / 3;
      }
      const pattern = style === 0 ? [chord.bass * 2, chord.arp[1], chord.arp[2], chord.arp[3]] : [chord.bass * 2, chord.arp[2], chord.arp[1], chord.arp[3]];
      const noteHz = pattern[this.leftStepIdx % 4];
      this._playMoodVoice(voice, noteHz, 2.0, baseVel * (this.leftStepIdx % 4 === 0 ? 1.02 : 0.72), 0, opts);
      this.leftStepIdx += 1;
      return barSec / 4;
    }

    // Fast/intense pace: alternate crisp Alberti drive and energetic octave-pulse propulsion!
    const fastStyle = (this.barCount + this.variationSeed) % 2;
    const fastVel = 0.036 + energy * 0.018;
    const stepPos = this.leftStepIdx % 8;
    if (fastStyle === 0) {
      const alberti = [chord.bass * 2, chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[2], chord.arp[3], chord.arp[1], chord.arp[2]];
      const noteHz = alberti[stepPos] || chord.arp[0];
      const accent = stepPos === 0 ? 1.15 : stepPos === 4 ? 0.96 : 0.72;
      this._playMoodVoice(voice, noteHz, 0.72, fastVel * accent, 0, opts);
    } else {
      if (stepPos === 0 || stepPos === 4) {
        this._playMoodVoice(voice, chord.bass, 0.85, fastVel * 1.18, 0, opts);
        this._playMoodVoice(voice, chord.bass * 2, 0.68, fastVel * 0.88, 0.008, opts);
      } else {
        const innerHz = stepPos % 2 === 0 ? chord.arp[3] : chord.arp[1];
        this._playMoodVoice(voice, innerHz || chord.pad[1], 0.48, fastVel * 0.66, 0, opts);
      }
    }
    this.leftStepIdx += 1;
    return barSec / 8;
  }

  tickAmbience(dt, musicKey, paused, explicitMoodId = "auto", duckRain = false, quietSnowWalk = false, biomeId = "", musicContext = null) {
    if (!this.ctx || this.ctx.state !== "running") return;
    this.ambienceClock += dt;
    const ambBiome = biomeId || musicKey || "meadow";
    this.activeMoodId = explicitMoodId || "auto";
    this._duckRain = Boolean(duckRain);
    const quietGain = quietSnowWalk ? 0.3 : 1.0;
    const profile = explicitMoodId !== "auto" ? TRACK_PROFILES[explicitMoodId] : null;
    const desiredRain = this._duckRain ? 0 : Math.max(this.baseRainTarget, profile?.rainBed || 0);
    const targetRain = this.muted ? 0 : desiredRain * 0.068 * quietGain;
    if (this.rainGain) this.rainGain.gain.setTargetAtTime(targetRain, this.ctx.currentTime, 0.35);

    const breezeMap = {
      meadow: [480, 0.45, 0.011],
      cliffside: [640, 0.55, 0.015 + 0.003 * Math.sin(this.ambienceClock * 0.7)],
      orchard: [380, 0.50, 0.012],
      bamboo: [540, 0.65, 0.010],
      lotus: [360, 0.50, 0.009],
      glasshouse: [310, 0.85, 0.013],
      ruins: [720, 0.60, 0.012],
      shrine: [420, 0.50, quietSnowWalk ? 0.004 : 0.008],
    };
    const [bHz, bQ, bVol] = breezeMap[ambBiome] || breezeMap.meadow;
    if (this.breezeFilter) {
      this.breezeFilter.frequency.setTargetAtTime(bHz, this.ctx.currentTime, 0.8);
      this.breezeFilter.Q.setTargetAtTime(bQ, this.ctx.currentTime, 0.8);
    }
    // Step 1: Smoothly slew breeze, reverb, and energy (no hard drop-outs when opening letters or changing zones!).
    if (this.breezeGain) {
      const breezeTarget = this.muted ? 0 : bVol * quietGain * (paused ? 0.38 : 1.0);
      this.breezeGain.gain.setTargetAtTime(breezeTarget, this.ctx.currentTime, 0.85);
    }
    if (!this.muted && !paused && !this._duckRain && !quietSnowWalk) {
      this.ambientDetailTimer -= dt;
      if (this.ambientDetailTimer <= 0) {
        this.ambientDetailTimer = 2.8 + Math.random() * 2.4;
        this._triggerBiomeAmbientDetail(ambBiome);
      }
    }
    if (this.muted) return;

    const fallbackEnergy = quietSnowWalk || paused ? 0.16 : (ambBiome === "lotus" || ambBiome === "shrine" || ambBiome === "ruins" ? 0.28 : 0.42);
    const rawTarget = musicContext && Number.isFinite(musicContext.energy) ? musicContext.energy : fallbackEnergy;
    const clampedTarget = quietSnowWalk ? 0.14 : paused ? Math.min(0.26, rawTarget) : clampNumber(rawTarget, 0.12, 0.96);
    const slewRate = clampedTarget > this.currentEnergy ? 0.72 : 0.38;
    this.currentEnergy += (clampedTarget - this.currentEnergy) * Math.min(1, dt * slewRate);
    const energy = this.currentEnergy;

    // Gentle reverb send curve (always keeps warm tail alive so transitions blend seamlessly).
    if (this.reverbSend) {
      const sendLevel = 1.02 - energy * 0.36;
      this.reverbSend.gain.setTargetAtTime(sendLevel, this.ctx.currentTime, 0.7);
    }

    // Smooth musical biome key change: wait softly up to ~0.9s while easing crossfade instead of hard cutting mid-chord!
    const desiredKey = BIOME_SECTIONS[musicKey] ? musicKey : (BIOME_SECTIONS[ambBiome] ? ambBiome : "meadow");
    if (!this.lastMusicKey) {
      this.lastMusicKey = desiredKey;
    } else if (desiredKey !== this.lastMusicKey && this.pendingMusicKey !== desiredKey) {
      this.pendingMusicKey = desiredKey;
      this.crossfadeTimer = 0.75;
    }
    if (this.pendingMusicKey) {
      this.crossfadeTimer = Math.max(0, this.crossfadeTimer - dt);
      if (this.musicCrossfadeGain) {
        const duckTarget = 0.56 + (1 - Math.sin((1 - this.crossfadeTimer / 0.75) * Math.PI * 0.5)) * 0.44;
        this.musicCrossfadeGain.gain.setTargetAtTime(Math.max(0.55, duckTarget), this.ctx.currentTime, 0.18);
      }
      if (this.crossfadeTimer <= 0 || this.padTimer <= 0.35) {
        this.lastMusicKey = this.pendingMusicKey;
        this.pendingMusicKey = null;
        this.sectionIdx = 0;
        this.chordIdx = 0;
        this.leftStepIdx = 0;
        this.padTimer = Math.min(this.padTimer, 0.12);
        if (this.musicCrossfadeGain) {
          this.musicCrossfadeGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.45);
        }
      }
    } else if (this.musicCrossfadeGain) {
      this.musicCrossfadeGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.35);
    }
    const key = this.lastMusicKey;
    const sections = BIOME_SECTIONS[key];
    const activeSection = sections[this.sectionIdx % sections.length];
    const chord = activeSection[this.chordIdx % activeSection.length];
    const activeVoice = quietSnowWalk ? "felt" : (profile ? profile.voice : "felt");

    // Step 2: Continuous tempo mapping (56 BPM intimate ballad -> 92 BPM stroll -> 126 BPM urgent action).
    const baseBpm = 56 + energy * 72 + Math.sin(this.ambienceClock * 0.28) * (4 - energy * 2);
    const barSec = clampNumber((4 * 60) / Math.max(50, baseBpm), 1.85, 4.75) * (quietSnowWalk ? 1.25 : 1.0);
    // Gentle polyphony gain trim during fast passages so stacked notes never compress/pump!
    const densityTrim = 1.0 - energy * 0.22;

    // Step 3: Evolving chord changes + breathing string pad + harmonic section transitions (A -> B -> C).
    this.padTimer -= dt;
    let chordJustChanged = false;
    if (this.padTimer <= 0) {
      chordJustChanged = true;
      const padPeak = (profile ? profile.padGain : 0.018 + energy * 0.006) * densityTrim * (quietSnowWalk ? 0.55 : 1.0);
      this._warmPad(chord.pad, barSec + 1.55, paused ? padPeak * 0.65 : padPeak);
      this.padTimer = barSec;
      this.barCount += 1;
      this.chordIdx = (this.chordIdx + 1) % activeSection.length;
      if (this.chordIdx === 0) {
        this.sectionIdx = (this.sectionIdx + 1 + (Math.random() < 0.22 ? 1 : 0)) % sections.length;
        this.variationSeed = (this.variationSeed + 1 + Math.floor(Math.random() * 2)) % 6;
      }
      this.leftHandTimer = 0.0;
      this.leftStepIdx = 0;
    }

    // Step 4: Independent Left-Hand Accompaniment Engine (rolls / waltz / Alberti / octave pulse).
    this.leftHandTimer -= dt;
    if (this.leftHandTimer <= 0) {
      this.leftHandTimer = this._playLeftHandStep(chord, energy, activeVoice, chordJustChanged, paused, quietSnowWalk, barSec);
    }

    // Step 5: Independent Right-Hand Improvising Melody (phrase arches, grace notes, chords, rests).
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      const restProb = quietSnowWalk ? 0.24 : paused ? 0.28 : energy < 0.28 ? 0.18 : energy < 0.62 ? 0.14 : 0.08;
      if (!chordJustChanged && Math.random() < restProb) {
        this.musicTimer = Math.max(0.24, barSec / (energy > 0.62 ? 6 : 4));
        return;
      }
      const nextDeg = this._pickNextMelodyDegree(chord.scale.length, energy, chordJustChanged);
      this.melodyCursor = nextDeg;
      const octMul = profile ? profile.octaveShift : (this.variationSeed % 4 === 3 && energy > 0.45 ? 2 : 1);
      const rawHz = chord.scale[nextDeg % chord.scale.length] * octMul;
      const noteHz = fitPianoRegister(rawHz, profile?.voice === "musicbox" ? 520 : 280, profile?.voice === "musicbox" ? 1680 : 1240);

      // Phrase-arch dynamics + human timing softness.
      const phraseWave = 0.88 + 0.2 * Math.sin((this.barCount * Math.PI * 0.5) + this.stepIdx * 0.65);
      const baseGain = paused ? 0.026 : (profile ? profile.melodyGain : 0.036 + energy * 0.022) * densityTrim;
      const vel = baseGain * phraseWave * (0.9 + Math.random() * 0.18) * (quietSnowWalk ? 0.72 : 1.0);
      const noteDur = profile?.voice === "musicbox" ? 1.85 : (energy > 0.66 ? 0.95 : energy > 0.32 ? 1.85 : 3.2);
      const noteOpts = { brightness: quietSnowWalk ? 0.18 : energy };

      // Occasional expressive grace-note appoggiatura before a main melody tone!
      const graceProb = quietSnowWalk || paused ? 0 : (profile ? profile.graceChance : 0.14 + energy * 0.16);
      if (Math.random() < graceProb && nextDeg > 0) {
        const graceHz = fitPianoRegister(chord.scale[(nextDeg - 1) % chord.scale.length] * octMul, 280, 1240);
        this._playMoodVoice(activeVoice, graceHz, 0.26, vel * 0.48, 0, noteOpts);
        this._playMoodVoice(activeVoice, noteHz, noteDur, vel, 0.058, noteOpts);
      } else {
        this._playMoodVoice(activeVoice, noteHz, noteDur, vel, 0, noteOpts);
      }

      // Expressive harmony: warm 3rd/6th double at mid/high energy or shimmering octave bell at peaks!
      if (!paused && !quietSnowWalk && Math.random() < (energy > 0.65 ? 0.36 : 0.18)) {
        const harmonyDeg = (nextDeg + (energy > 0.65 ? 2 : 4)) % chord.scale.length;
        const harmHz = fitPianoRegister(chord.scale[harmonyDeg] * octMul, 240, 1080);
        if (Math.abs(harmHz - noteHz) > 40 && Math.abs(harmHz - this.lastChordHz) > 20) {
          this._playMoodVoice(activeVoice, harmHz, noteDur * 0.9, vel * 0.56, 0.014, noteOpts);
          this.lastChordHz = harmHz;
        }
      }
      if (!paused && (ambBiome === "shrine" || ambBiome === "ruins" || energy > 0.78) && Math.random() < 0.20) {
        const highEcho = fitPianoRegister(noteHz * 2, 520, 1650);
        this._feltPiano(highEcho, 1.5, vel * 0.34, energy > 0.78 ? 0.01 : 0.19, { brightness: Math.min(1, energy + 0.15) });
      }

      this.stepIdx += 1;
      const rubatoJitter = (Math.random() - 0.5) * (energy > 0.65 ? 0.018 : 0.075);
      if (quietSnowWalk) {
        this.musicTimer = Math.max(0.95, 1.55 + Math.random() * 0.75);
      } else if (energy > 0.72) {
        const fastDiv = Math.random() < 0.42 ? 8 : 4;
        this.musicTimer = Math.max(0.16, barSec / fastDiv + rubatoJitter);
      } else if (energy > 0.34) {
        const midDiv = Math.random() < 0.26 ? 6 : Math.random() < 0.55 ? 4 : 3;
        this.musicTimer = Math.max(0.28, barSec / midDiv + rubatoJitter);
      } else {
        const slowDiv = Math.random() < 0.45 ? 2 : 3;
        this.musicTimer = Math.max(0.55, barSec / slowDiv + rubatoJitter);
      }
    }
  }

  playGramophoneSwitch(musicKey = "meadow", explicitMoodId = "auto") {
    // Unlock audio FIRST and queue the intro riff if AudioContext is still resuming!
    this.unlock();
    if (this.muted || !this.ctx) return;
    const mood = explicitMoodId || "auto";
    this.activeMoodId = mood;
    const profile = mood !== "auto" ? TRACK_PROFILES[mood] : null;
    const key = BIOME_PROGRESSIONS[musicKey] ? musicKey : "meadow";
    const chord = BIOME_PROGRESSIONS[key][0];
    this.lastMusicKey = key;
    this.chordIdx = 1;
    this.stepIdx = 0;
    this.padTimer = profile ? Math.max(3.6, profile.padSec - 0.7) : 4.1;
    this.musicTimer = 0.65;
    this._runWhenRunning(() => {
      if (this.muted || !this.ctx) return;
      if (this.rainGain) {
        const targetRain = this._duckRain ? 0 : Math.max(this.baseRainTarget, profile?.rainBed || 0) * 0.068;
        this.rainGain.gain.setTargetAtTime(targetRain, this.ctx.currentTime, 0.25);
      }
      // Immediate 5-note signature intro riff in the new track's voice!
      this._warmPad(chord.pad, 4.4, 0.036);
      const riffNotes = mood === "lotus"
        ? [0, 2, 1, 3, 4]
        : mood === "shrine"
          ? [0, 4, 2, 4, 5]
          : [0, 2, 3, 4, 2];
      const octMul = profile ? profile.octaveShift : 1;
      const riffStep = mood === "lotus" ? 0.13 : mood === "shrine" ? 0.095 : 0.105;
      for (let i = 0; i < riffNotes.length; i++) {
        const rawHz = chord.melody[riffNotes[i] % chord.melody.length] * octMul;
        const hz = rawHz > 1650 ? rawHz * 0.5 : (rawHz < 220 ? rawHz * 2 : rawHz);
        this._playMoodVoice(profile ? profile.voice : "felt", hz, 2.2, 0.068, i * riffStep);
      }
    });
  }

  playJump() {
    this._tone(240, 410, 0.12, "triangle", 0.032);
  }

  playDoubleJump() {
    this._tone(440, 680, 0.16, "sine", 0.03);
    this._tone(660, 880, 0.12, "triangle", 0.018, 0.03);
  }

  playMushroom() {
    this._tone(180, 520, 0.22, "triangle", 0.052);
    this._tone(360, 720, 0.18, "sine", 0.024, 0.04);
  }

  playSplash() {
    this._noiseBurst(0.32, 620, 1.2, 0.06);
    this._tone(260, 130, 0.14, "sine", 0.025);
  }

  playSwimKick() {
    this._tone(190, 310, 0.1, "sine", 0.02);
    this._noiseBurst(0.14, 520, 2.0, 0.022);
  }

  playThornHit() {
    this._tone(210, 92, 0.19, "sawtooth", 0.038);
    this._noiseBurst(0.12, 1100, 1.8, 0.04);
  }

  playDeath() {
    this._tone(330, 260, 0.14, "triangle", 0.042, 0);
    this._tone(260, 196, 0.16, "triangle", 0.04, 0.11);
    this._tone(196, 130, 0.28, "sine", 0.038, 0.22);
  }

  playCrumble() {
    this._noiseBurst(0.24, 340, 1.6, 0.042);
    this._tone(150, 90, 0.18, "square", 0.016);
  }

  playWind() {
    this._noiseBurst(0.95, 780, 0.85, 0.048);
    this._tone(392, 466, 0.28, "sine", 0.02);
  }

  playLantern(lit = true) {
    if (lit) {
      this._tone(523.25, 523.25, 0.24, "triangle", 0.038);
      this._tone(659.25, 659.25, 0.32, "sine", 0.026, 0.07);
    } else {
      this._tone(329.63, 220, 0.18, "triangle", 0.025);
    }
  }

  playLetterOpen() {
    this._tone(523.25, 523.25, 0.28, "triangle", 0.048, 0);
    this._tone(659.25, 659.25, 0.32, "triangle", 0.042, 0.08);
    this._tone(783.99, 783.99, 0.48, "sine", 0.04, 0.16);
  }

  playFinale(complete = false) {
    const notes = complete
      ? [523.25, 659.25, 783.99, 987.77, 1046.5]
      : [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this._tone(n, n, 0.65, "triangle", 0.04, idx * 0.12);
    });
  }

  playBell(stepIdx = 0) {
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    const base = freqs[Math.min(freqs.length - 1, stepIdx)];
    this._tone(base, base, 0.55, "sine", 0.055, 0);
    this._tone(base * 2, base * 2, 0.35, "triangle", 0.02, 0.02);
  }

  playGustWarn() {
    this._noiseBurst(0.55, 420, 1.5, 0.028);
  }

  playGustBlast() {
    this._noiseBurst(0.85, 680, 0.7, 0.05);
  }

  playPurr() {
    this._tone(110, 132, 0.26, "triangle", 0.032, 0);
    this._tone(146, 174, 0.24, "sine", 0.026, 0.14);
  }

  playShutter() {
    this._noiseBurst(0.08, 2200, 1.2, 0.055);
    this._tone(880, 1175, 0.12, "triangle", 0.024, 0.05);
  }

  playFrog() {
    this._tone(210, 320, 0.09, "triangle", 0.025, 0);
  }

  playButterfly() {
    this._tone(783.99, 1046.5, 0.22, "sine", 0.022, 0);
  }

  playPet() {
    this._tone(587.33, 783.99, 0.18, "triangle", 0.032, 0);
  }

  // Surface-matched foley (grass brush, crisp stone tap, wet mud squelch, puddle splash).
  playFootstep(surface = "grass", speedRatio = 0.6) {
    const vol = Math.max(0.008, Math.min(0.032, 0.012 + speedRatio * 0.018));
    if (surface === "mud") {
      this._noiseBurst(0.09, 280 + Math.random() * 90, 2.2, vol * 1.15);
      this._tone(115, 76, 0.06, "sine", vol * 0.7);
    } else if (surface === "puddle" || surface === "water") {
      this._noiseBurst(0.08, 920 + Math.random() * 240, 1.4, vol * 1.05);
    } else if (surface === "stone") {
      this._noiseBurst(0.04, 1550 + Math.random() * 320, 2.8, vol * 0.85);
      this._tone(310 + Math.random() * 40, 180, 0.035, "triangle", vol * 0.45);
    } else {
      this._noiseBurst(0.055, 680 + Math.random() * 180, 1.8, vol * 0.65);
    }
  }

  playLand(surface = "grass", intensity = 0.6) {
    const v = Math.max(0.015, Math.min(0.055, 0.018 + intensity * 0.032));
    if (surface === "mud") {
      this._noiseBurst(0.16, 260, 1.8, v * 1.1);
      this._tone(110, 62, 0.11, "sine", v * 0.8);
    } else if (surface === "puddle") {
      this._noiseBurst(0.16, 860, 1.2, v);
      this._tone(210, 120, 0.09, "sine", v * 0.5);
    } else if (surface === "stone") {
      this._noiseBurst(0.065, 1180, 2.2, v * 0.9);
      this._tone(185, 95, 0.07, "triangle", v * 0.55);
    } else {
      this._noiseBurst(0.09, 540, 1.6, v * 0.75);
      this._tone(140, 82, 0.06, "triangle", v * 0.4);
    }
  }

  playSkid(surface = "grass") {
    const hz = surface === "mud" ? 310 : surface === "stone" ? 1320 : 760;
    this._noiseBurst(0.12, hz, 1.9, 0.022);
  }

  playWash() {
    this._noiseBurst(0.18, 1240, 1.1, 0.026);
    this._tone(587.33, 880, 0.14, "sine", 0.016, 0.02);
  }

  playShakeOff() {
    this._noiseBurst(0.16, 1480, 1.0, 0.025);
    this._noiseBurst(0.12, 920, 1.4, 0.018);
  }

  playBirdFlush() {
    this._tone(1180, 1560, 0.07, "sine", 0.022, 0);
    this._tone(1380, 1780, 0.06, "sine", 0.016, 0.05);
    this._noiseBurst(0.14, 1750, 1.3, 0.018);
  }

  playLocked() {
    this._tone(220, 175, 0.11, "triangle", 0.026, 0);
    this._tone(175, 145, 0.12, "triangle", 0.022, 0.08);
  }

  playItemPickup() {
    this._tone(587.33, 783.99, 0.12, "triangle", 0.036, 0);
    this._tone(880, 1174.66, 0.22, "sine", 0.03, 0.06);
  }

  playTaskUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this._tone(n, n, 0.28, "triangle", 0.036, idx * 0.07);
    });
  }

  playSecretChime() {
    [392.0, 493.88, 587.33, 739.99, 987.77, 1174.66].forEach((n, idx) => {
      this._tone(n, n, 0.55, "sine", 0.032, idx * 0.11);
    });
  }

  playGrand100Fanfare() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this._tone(n, n, 0.95, idx < 3 ? "triangle" : "sine", 0.032, idx * 0.14);
    });
    // Rising sparkle arpeggio through Phase 2 & 3!
    const arp = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    arp.forEach((n, idx) => {
      this._tone(n, n, 0.65, "sine", 0.024, 2.8 + idx * 0.16);
    });
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
      this._tone(n, n, 1.35, "triangle", 0.034, 8.8 + idx * 0.08);
    });
  }

  playAppleDrop() {
    this._tone(340, 190, 0.08, "triangle", 0.028, 0);
    this._tone(210, 130, 0.07, "sine", 0.02, 0.09);
  }

  playStoneClack(pitchBoost = 0) {
    this._noiseBurst(0.05, 1350 + pitchBoost * 160, 2.6, 0.038);
    this._tone(340 + pitchBoost * 55, 190, 0.045, "triangle", 0.022);
  }

  playWellPlop() {
    this._tone(420, 160, 0.14, "sine", 0.032, 0.24);
    this._tone(640, 880, 0.24, "sine", 0.02, 0.34);
  }

  playCorkPop() {
    this._tone(220, 560, 0.06, "triangle", 0.035, 0);
    this._tone(783.99, 1174.66, 0.28, "sine", 0.022, 0.05);
  }

  playSip() {
    this._tone(440, 523.25, 0.18, "sine", 0.022, 0);
    this._tone(659.25, 659.25, 0.24, "triangle", 0.018, 0.12);
  }

  playPedestal(noteIdx = 0) {
    const freqs = [392.0, 493.88, 587.33, 783.99];
    const f = freqs[noteIdx % freqs.length];
    this._tone(f, f, 0.72, "triangle", 0.042, 0);
    this._tone(f * 2, f * 2, 0.55, "sine", 0.02, 0.04);
  }

  playPebbleSkip() {
    [0, 0.14, 0.25, 0.34].forEach((d, idx) => {
      this._tone(540 + idx * 85, 290, 0.055, "sine", 0.026 - idx * 0.004, d);
    });
  }

  playLanternLaunch() {
    this._noiseBurst(0.28, 520, 1.1, 0.022);
    this._tone(392.0, 783.99, 0.55, "sine", 0.024, 0.04);
  }

  playSidequestDone() {
    [440, 554.37, 659.25, 880].forEach((n, idx) => {
      this._tone(n, n, 0.36, "triangle", 0.038, idx * 0.08);
    });
  }

  playLanternBounce(comboIdx = 0) {
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const f = scale[Math.min(scale.length - 1, comboIdx)];
    this._tone(f, f * 1.06, 0.22, "triangle", 0.044, 0);
    this._tone(f * 2, f * 2, 0.18, "sine", 0.018, 0.03);
  }

  playUpdraftWhoosh() {
    this._noiseBurst(0.26, 620, 1.4, 0.022);
  }

  // Tactile fabric-pop sound for the opening/closing red lacquer umbrella!
  playUmbrellaOpen() {
    this._noiseBurst(0.11, 560, 1.2, 0.042);
    this._tone(160, 320, 0.09, "triangle", 0.028);
    this._tone(520, 720, 0.07, "sine", 0.012, 0.05);
  }

  playUmbrellaClose() {
    this._noiseBurst(0.09, 440, 1.4, 0.026);
    this._tone(280, 150, 0.08, "triangle", 0.018);
  }

  // Warm gentle 4-note seasonal chord swell when crossing Spring -> Autumn -> Monsoon -> Winter!
  playSeasonShift(seasonIdx = 0) {
    const chords = [
      [329.63, 392.0, 493.88, 659.25], // Spring: sunlit Em7/G
      [293.66, 369.99, 440.0, 587.33], // Autumn: amber Dmaj
      [261.63, 311.13, 392.0, 466.16], // Monsoon: misty Cm7
      [293.66, 440.0, 523.25, 659.25], // Winter: starlight crystalline Dm9
    ];
    const notes = chords[seasonIdx % chords.length];
    notes.forEach((n, idx) => {
      this._tone(n, n, 1.15, idx < 2 ? "triangle" : "sine", 0.022, idx * 0.11);
    });
    this._noiseBurst(0.65, seasonIdx === 2 ? 980 : 620, 0.85, 0.018);
  }

  // Movement variations & active mini-challenge audio cues!
  playDash() {
    this._noiseBurst(0.14, 980, 1.1, 0.042);
    this._tone(440, 260, 0.11, "triangle", 0.022);
  }

  playDive() {
    this._noiseBurst(0.16, 480, 1.3, 0.032);
    this._tone(360, 140, 0.15, "sine", 0.024);
  }

  playSlide() {
    this._noiseBurst(0.12, 620, 1.6, 0.024);
  }

  playNoteRing(comboIdx = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const f = scale[Math.min(scale.length - 1, comboIdx)];
    this._feltPiano(f, 1.4, 0.042, 0);
  }

  playFirework() {
    this._noiseBurst(0.28, 1280, 0.9, 0.04);
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
      this._feltPiano(n, 1.8, 0.032, idx * 0.055);
    });
  }

  playStyleSwap() {
    this._feltPiano(659.25, 0.9, 0.032, 0);
    this._feltPiano(880.0, 1.1, 0.028, 0.06);
  }

  // Tactile snowball fight sound effects (scoop crunch, throw whoosh, hit pop, broom block clang!).
  playSnowScoop(isGolden = false) {
    this._noiseBurst(0.11, 880, 1.5, 0.038);
    this._tone(isGolden ? 587.33 : 310, isGolden ? 1046.5 : 440, 0.09, "triangle", isGolden ? 0.032 : 0.02, 0.02);
  }

  playSnowThrow(powerTier = 0) {
    const startHz = powerTier >= 2 ? 780 : powerTier === 1 ? 620 : 480;
    this._noiseBurst(0.09 + powerTier * 0.03, startHz, 1.4, 0.03 + powerTier * 0.008);
    this._tone(powerTier >= 2 ? 520 : 320, 160, 0.1, "sine", 0.024);
  }

  playSnowHit(isCrit = false) {
    this._noiseBurst(0.12, isCrit ? 1280 : 720, 1.2, isCrit ? 0.055 : 0.036);
    this._tone(isCrit ? 260 : 185, 78, 0.11, "triangle", isCrit ? 0.048 : 0.032);
    if (isCrit) {
      this._feltPiano(880, 0.65, 0.032, 0.02);
      this._feltPiano(1174.66, 0.75, 0.026, 0.06);
    }
  }

  playBroomBlock() {
    this._noiseBurst(0.08, 1180, 2.2, 0.042);
    this._tone(210, 110, 0.09, "triangle", 0.044);
    this._tone(660, 520, 0.14, "sine", 0.022, 0.015);
  }

  playHowlWarning() {
    this._tone(240, 410, 0.24, "triangle", 0.03, 0);
    this._tone(410, 310, 0.32, "sine", 0.026, 0.22);
  }

  // Tactile impact snap for catches, mid-slip rescues, parries & golden roosters!
  playCatchSnap() {
    this._noiseBurst(0.08, 1320, 1.8, 0.048);
    this._tone(420, 880, 0.11, "triangle", 0.045, 0);
    this._feltPiano(1046.5, 0.85, 0.036, 0.02);
  }

  playBridgeCrack() {
    this._noiseBurst(0.16, 360, 2.2, 0.055);
    this._tone(160, 72, 0.14, "sawtooth", 0.032, 0);
  }

  // Louder, richer celebratory chord swell when winning any mini-game or co-op beat!
  playVictorySwell() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this._feltPiano(n, 2.2, 0.044, idx * 0.06);
      this._tone(n, n, 1.6, "sine", 0.024, idx * 0.05);
    });
    this._noiseBurst(0.32, 1180, 0.9, 0.036);
  }

  // Stereo-panned warm two-note whistle for R.'s directional call through the Fog Forest!
  playWhistle(pan = 0, clarity = 1.0) {
    this._runWhenRunning((passedCtx) => {
      const ctx = passedCtx || this.ctx;
      if (this.muted || !ctx) return;
      const outBus = this.musicBus || this.masterGain || ctx.destination;
      const now = ctx.currentTime;
      const clampedPan = Math.max(-0.88, Math.min(0.88, Number(pan) || 0));
      const clean = Math.max(0.35, Math.min(1.0, Number(clarity) || 1.0));
      const notes = [
        { f0: 587.33, f1: 622.25, delay: 0.0, dur: 0.28 },
        { f0: 880.0, f1: 858.0, delay: 0.31, dur: 0.44 },
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n.f0, now + n.delay);
        osc.frequency.exponentialRampToValueAtTime(n.f1, now + n.delay + n.dur);
        const peak = 0.038 * clean;
        gain.gain.setValueAtTime(0.0001, now + n.delay);
        gain.gain.exponentialRampToValueAtTime(peak, now + n.delay + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
        if (typeof ctx.createStereoPanner === "function") {
          const panner = ctx.createStereoPanner();
          panner.pan.setValueAtTime(clampedPan, now + n.delay);
          osc.connect(gain);
          gain.connect(panner);
          panner.connect(outBus);
        } else {
          osc.connect(gain);
          gain.connect(outBus);
        }
        osc.start(now + n.delay);
        osc.stop(now + n.delay + n.dur + 0.04);
      }
    });
  }

  // Crisp mid-stride co-op high-five clap + warm harmonic sparkle!
  playHighFiveClap() {
    this._noiseBurst(0.065, 1680, 1.5, 0.048);
    this._feltPiano(783.99, 0.55, 0.036, 0.01);
    this._feltPiano(1046.5, 0.72, 0.034, 0.045);
  }

  // Delicate porcelain mug clink for Teahouse Elders & Orchard Cider!
  playMugClink() {
    this._tone(1760, 1740, 0.22, "sine", 0.028, 0);
    this._tone(2349.32, 2320, 0.28, "sine", 0.022, 0.03);
  }

  // Warm low wood/stone thud for Cart bumps and Clocktower landings.
  playThud() {
    this._tone(132, 56, 0.14, "triangle", 0.052, 0);
    this._noiseBurst(0.06, 260, 0.9, 0.036);
  }

  // Crisp 3-note pentatonic chime for completing a chapter task.
  playTaskDone() {
    this._feltPiano(523.25, 0.45, 0.036, 0);
    this._feltPiano(659.25, 0.52, 0.036, 0.07);
    this._feltPiano(783.99, 0.72, 0.04, 0.14);
  }
}
