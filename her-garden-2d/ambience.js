// Synthesized Web Audio soundscape (zero external audio files):
// breathing breeze, leaf rustle, daytime birds -> evening crickets, and pentatonic chimes.
let audioCtx = null
let masterGain = null
let birdGain = null
let cricketGain = null
let nightLevel = 0

const CHIME_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]

function makeNoiseBuffer(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = last * 3.5
  }
  return buf
}

function attachLfo(ctx, freq, depth, target) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.frequency.value = freq
  gain.gain.value = depth
  osc.connect(gain).connect(target)
  osc.start()
}

function initAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  masterGain = audioCtx.createGain()
  masterGain.gain.value = 0
  masterGain.connect(audioCtx.destination)

  const buf = makeNoiseBuffer(audioCtx)
  const wind = audioCtx.createBufferSource()
  wind.buffer = buf
  wind.loop = true
  const windFilter = audioCtx.createBiquadFilter()
  windFilter.type = 'lowpass'
  windFilter.frequency.value = 390
  const windGain = audioCtx.createGain()
  windGain.gain.value = 0.2
  wind.connect(windFilter).connect(windGain).connect(masterGain)
  wind.start()
  attachLfo(audioCtx, 0.06, 220, windFilter.frequency)

  birdGain = audioCtx.createGain()
  birdGain.gain.value = 1 - nightLevel * 0.86
  birdGain.connect(masterGain)
  const chirp = () => {
    if (audioCtx && audioCtx.state === 'running' && nightLevel < 0.82) {
      const now = audioCtx.currentTime
      const baseFreq = 2400 + Math.random() * 1900
      for (let i = 0; i < 3; i++) {
        const osc = audioCtx.createOscillator()
        const env = audioCtx.createGain()
        const t = now + i * 0.1
        osc.frequency.setValueAtTime(baseFreq * (0.9 + Math.random() * 0.25), t)
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, t + 0.07)
        env.gain.setValueAtTime(0.0001, t)
        env.gain.exponentialRampToValueAtTime(0.036, t + 0.015)
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
        osc.connect(env).connect(birdGain)
        osc.start(t)
        osc.stop(t + 0.1)
      }
    }
    setTimeout(chirp, 2100 + Math.random() * 4800)
  }
  setTimeout(chirp, 900)

  cricketGain = audioCtx.createGain()
  cricketGain.gain.value = nightLevel * 0.28
  cricketGain.connect(masterGain)
  const cricket = () => {
    if (audioCtx && audioCtx.state === 'running' && nightLevel > 0.15) {
      const now = audioCtx.currentTime
      const freq = 3950 + Math.random() * 420
      for (let i = 0; i < 3; i++) {
        const osc = audioCtx.createOscillator()
        const env = audioCtx.createGain()
        const t = now + i * 0.072
        osc.frequency.setValueAtTime(freq, t)
        env.gain.setValueAtTime(0.0001, t)
        env.gain.exponentialRampToValueAtTime(0.025, t + 0.01)
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)
        osc.connect(env).connect(cricketGain)
        osc.start(t)
        osc.stop(t + 0.06)
      }
    }
    setTimeout(cricket, 480 + Math.random() * 900)
  }
  setTimeout(cricket, 700)
}

export function setAmbience(enabled) {
  if (enabled && !audioCtx) initAudio()
  if (!audioCtx) return
  if (enabled) audioCtx.resume()
  const now = audioCtx.currentTime
  masterGain.gain.cancelScheduledValues(now)
  masterGain.gain.setValueAtTime(masterGain.gain.value, now)
  masterGain.gain.linearRampToValueAtTime(enabled ? 0.9 : 0, now + 1.1)
}

export function setNightLevel(level) {
  nightLevel = Math.max(0, Math.min(1, level))
  if (!audioCtx || !birdGain || !cricketGain) return
  const now = audioCtx.currentTime
  birdGain.gain.setTargetAtTime(Math.max(0.08, 1 - nightLevel * 0.88), now, 0.35)
  cricketGain.gain.setTargetAtTime(nightLevel * 0.32, now, 0.35)
}

export function playChime(idx = 0) {
  if (!audioCtx || !masterGain || audioCtx.state !== 'running' || masterGain.gain.value < 0.05) return
  const freq = CHIME_SCALE[Math.abs(idx) % CHIME_SCALE.length]
  const now = audioCtx.currentTime
  const osc = audioCtx.createOscillator()
  const env = audioCtx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)
  env.gain.setValueAtTime(0.0001, now)
  env.gain.exponentialRampToValueAtTime(0.06, now + 0.025)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)
  osc.connect(env).connect(masterGain)
  osc.start(now)
  osc.stop(now + 1.4)
}
