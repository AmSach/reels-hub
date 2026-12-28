// Her Garden - 90s Open-World 2D Adventure Edition
// Rich layered vector art inspired by Sonic 3, Yoshi's Island, Secret of Mana & Studio Ghibli.
// Features an animated walking/running/jumping SVG-style doll character with flowing scarf & hair,
// Green-Hill checkered mossy embankments, distant pagoda, waterfall + leaping koi, hopping bunnies,
// spinning pinwheels, flapping butterflies, elevated platforms, 5 themed zones, 12 letters & adaptive audio.
import { ZONES, SECRET_LETTERS, zoneAt, getReactivePostscript, buildAdaptiveEnding } from './story.js'
import { setAmbience, setNightLevel, playChime } from './ambience.js'

const canvas = document.getElementById('sceneCanvas')
const ctx = canvas.getContext('2d')
const petalLayer = document.getElementById('petalLayer')
const zoneNameEl = document.getElementById('zoneName')
const zoneSubEl = document.getElementById('zoneSub')
const skyBtn = document.getElementById('skyBtn')
const windBtn = document.getElementById('windBtn')
const waxCountEl = document.getElementById('waxCount')
const keepsakesBtn = document.getElementById('keepsakesBtn')
const forYouBtn = document.getElementById('forYouBtn')
const soundBtn = document.getElementById('soundBtn')
const scrollHintEl = document.getElementById('scrollHint')
const journeyFillEl = document.getElementById('journeyFill')
const toastEl = document.getElementById('toast')

const letterModal = document.getElementById('letterModal')
const letterTitle = document.getElementById('letterTitle')
const letterBody = document.getElementById('letterBody')
const letterPostscript = document.getElementById('letterPostscript')
const letterSign = document.getElementById('letterSign')
const bookmarkBtn = document.getElementById('bookmarkBtn')
const closeLetterBtn = document.getElementById('closeLetterBtn')

const keepsakesDrawer = document.getElementById('keepsakesDrawer')
const keepsakesList = document.getElementById('keepsakesList')
const closeDrawerBtn = document.getElementById('closeDrawerBtn')

const finaleModal = document.getElementById('finaleModal')
const finaleTitle = document.getElementById('finaleTitle')
const finaleBody = document.getElementById('finaleBody')
const finaleExtra = document.getElementById('finaleExtra')
const finaleBadges = document.getElementById('finaleBadges')
const keepWanderingBtn = document.getElementById('keepWanderingBtn')
const restartBtn = document.getElementById('restartBtn')

// Open-world scale (8200px wide seamless side-scrolling world)
const WORLD_LEN = 8200
const SKY_MODES = ['auto', 'day', 'sunset', 'night']
const SKY_LABELS = { auto: 'Auto Sky', day: 'Morning', sunset: 'Sunset', night: 'Moonlight' }
const params = new URLSearchParams(window.location.search)
const initialP = Math.max(0, Math.min(1, Number(params.get('p') || 0)))

const state = {
  camX: initialP * WORLD_LEN,
  targetCamX: initialP * WORLD_LEN,
  skyMode: 'auto',
  soundOn: false,
  dusk: 0.25,
  night: 0.05,
  time: 0,
  pointerX: -999,
  pointerY: -999,
  pointerActive: false,
  dragX: null,
  dragMoved: 0,
  windBoost: 0,
  windCalls: 0,
  ripplesCount: 0,
  petalsCollected: 0,
  foundIds: new Set(),
  skippedIds: new Set(),
  returnedIds: new Set(),
  bookmarkedIds: new Set(),
  litLanternIds: new Set(),
  activeLetter: null,
  finaleDismissed: false,
  passedArches: new Set(),
  keys: { left: false, right: false },
}

// Player character ("the little wanderer doll"): world coordinates + crisp platformer physics
const player = {
  worldX: initialP * WORLD_LEN + 240,
  yOffset: 0, // height above ground surface (>= 0)
  vx: 0,
  vy: 0,
  facing: 1,
  grounded: true,
  coyote: 0,
  runPhase: 0,
  squashX: 1,
  squashY: 1,
  blinkTimer: 2.2,
  scarf: Array.from({ length: 6 }, () => ({ x: 0, y: 0 })),
}

function makeRng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const lerp = (a, b, t) => a + (b - a) * t
const lerpRgb = (c1, c2, t) => [Math.round(lerp(c1[0], c2[0], t)), Math.round(lerp(c1[1], c2[1], t)), Math.round(lerp(c1[2], c2[2], t))]
const rgba = (rgb, a = 1) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`

// Pre-generated retro open-world props
const rand = makeRng(199407)
const STARS = Array.from({ length: 140 }, () => ({ x: rand(), y: rand() * 0.56, r: rand() < 0.16 ? 2.4 : 1.1 + rand() * 1.1, phase: rand() * Math.PI * 2, cross: rand() < 0.14 }))
const CLOUDS = Array.from({ length: 16 }, () => ({ x: rand() * 2800, y: 0.09 + rand() * 0.25, w: 130 + rand() * 170, h: 30 + rand() * 32, speed: 6 + rand() * 10, layer: rand() < 0.5 ? 0 : 1 }))
const SKY_ISLETS = [
  { x: 420, y: 0.34, w: 110 },
  { x: 1180, y: 0.29, w: 84 },
  { x: 1960, y: 0.36, w: 126 },
]
const PLATFORMS = [
  { t: 0.105, w: 155, lift: 76 },
  { t: 0.185, w: 140, lift: 96 },
  { t: 0.275, w: 175, lift: 84 },
  { t: 0.358, w: 150, lift: 102 },
  { t: 0.440, w: 185, lift: 88 },
  { t: 0.525, w: 160, lift: 92 },
  { t: 0.600, w: 145, lift: 78 },
  { t: 0.770, w: 160, lift: 92 },
  { t: 0.855, w: 175, lift: 84 },
]
const TREES = [
  { t: 0.055, type: 'maple', scale: 1.0, tint: 'gold', lean: 1 },
  { t: 0.145, type: 'sakura', scale: 0.94, tint: 'peach', lean: -1 },
  { t: 0.245, type: 'maple', scale: 1.06, tint: 'gold', lean: 1 },
  { t: 0.315, type: 'sakura', scale: 1.0, tint: 'pink', lean: -1 },
  { t: 0.395, type: 'maple', scale: 1.05, tint: 'crimson', lean: 1 },
  { t: 0.455, type: 'sakura', scale: 1.2, tint: 'blush', lean: -1 },
  { t: 0.515, type: 'sakura', scale: 1.12, tint: 'pink', lean: 1 },
  { t: 0.575, type: 'sakura', scale: 1.22, tint: 'blush', lean: -1 },
  { t: 0.625, type: 'bamboo', scale: 1.08, tint: 'jade', lean: 1 },
  { t: 0.650, type: 'willow', scale: 1.12, tint: 'sage', lean: 1 },
  { t: 0.785, type: 'willow', scale: 1.08, tint: 'sage', lean: -1 },
  { t: 0.805, type: 'bamboo', scale: 1.1, tint: 'jade', lean: -1 },
  { t: 0.880, type: 'sakura', scale: 1.12, tint: 'moon', lean: 1 },
]
const SIGNPOSTS = [
  { t: 0.04, text: 'POPPY HILLS' },
  { t: 0.205, text: 'ROSE TERRACE' },
  { t: 0.458, text: 'SAKURA GROVE' },
  { t: 0.635, text: 'LOTUS FALLS' },
  { t: 0.815, text: 'WISHING TREE' },
]
const PINWHEELS = [
  { t: 0.08, col: '#ff6e54' },
  { t: 0.16, col: '#ffcb47' },
  { t: 0.29, col: '#f278a8' },
  { t: 0.37, col: '#9e84f2' },
  { t: 0.55, col: '#ff9ec4' },
  { t: 0.84, col: '#7fd8ff' },
]
const BUNNIES = [
  { t: 0.095, col: '#f3ece4', hopPhase: 0.0, dir: 1 },
  { t: 0.26, col: '#c48f70', hopPhase: 1.4, dir: -1 },
  { t: 0.50, col: '#e8d8cc', hopPhase: 2.8, dir: 1 },
  { t: 0.61, col: '#b0866e', hopPhase: 0.8, dir: -1 },
  { t: 0.86, col: '#e8eef8', hopPhase: 3.6, dir: 1 },
]
const ARCHES = [
  { t: 0.22, kind: 'pergola' },
  { t: 0.475, kind: 'torii' },
  { t: 0.825, kind: 'torii' },
]
const LANTERNS = [0.06, 0.19, 0.31, 0.40, 0.54, 0.64, 0.79, 0.89].map((t, i) => ({ id: `lantern-${i}`, t }))
const GRASS = Array.from({ length: 680 }, () => ({ t: rand(), h: 12 + rand() * 24, lean: (rand() - 0.5) * 14, phase: rand() * Math.PI * 2, shade: rand() }))
const FLOWERS = Array.from({ length: 340 }, () => ({ t: rand(), h: 20 + rand() * 44, r: 5 + rand() * 6, phase: rand() * Math.PI * 2, shade: rand() }))
const BUTTERFLIES = Array.from({ length: 14 }, () => ({ t: rand(), yOff: 55 + rand() * 140, speed: 0.008 + rand() * 0.01, phase: rand() * Math.PI * 2, col: rand() < 0.5 ? '#ff9ad0' : '#7fd8ff' }))
const FIREFLIES = Array.from({ length: 84 }, () => ({ t: 0.32 + rand() * 0.68, yFrac: 0.28 + rand() * 0.48, phase: rand() * Math.PI * 2, speed: 0.6 + rand() * 1.1, r: 1.8 + rand() * 2.2 }))
const PETALS = Array.from({ length: 64 }, () => ({ x: rand(), y: rand(), vx: 22 + rand() * 34, vy: 14 + rand() * 26, r: 3.4 + rand() * 3.8, spin: rand() * Math.PI * 2, vspin: (rand() - 0.5) * 2.4, colIdx: Math.floor(rand() * 3) }))
const KOI = Array.from({ length: 5 }, (_, idx) => ({ phase: idx * 1.3, xOff: (idx - 2) * 120, speed: 0.9 + (idx % 2) * 0.35, color: idx % 2 === 0 ? '#ff7a3d' : '#fff6ee', accent: '#d83834' }))
const WIND_RIBBONS = Array.from({ length: 14 }, (_, i) => ({ offsetY: (i - 7) * 30, progress: rand(), speed: 0.34 + rand() * 0.24, len: 120 + rand() * 140 }))
const FLOATING_ORBS = Array.from({ length: 24 }, (_, idx) => ({
  id: `orb-${idx}`,
  t: 0.06 + (idx / 23) * 0.88,
  lift: 58 + (idx % 3) * 44,
  collected: false,
}))
const PARTICLES = []
const RIPPLES = []

let envelopeHits = []
let lanternHits = []
let pondRect = null
let viewW = window.innerWidth
let viewH = window.innerHeight

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  viewW = window.innerWidth
  viewH = window.innerHeight
  canvas.width = Math.floor(viewW * dpr)
  canvas.height = Math.floor(viewH * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
window.addEventListener('resize', resize)
resize()

// World <-> Screen mapping
function progressNow() {
  return Math.max(0, Math.min(1, player.worldX / WORLD_LEN))
}
function worldXToScreen(wx) {
  return wx - state.camX
}
function tToWorldX(t) {
  return t * WORLD_LEN
}
function groundYAtWorldX(wx) {
  const t = wx / WORLD_LEN
  // Raise the walking surface smoothly over the arched red pond bridge so she walks right across it!
  const pStart = tToWorldX(0.65)
  const pEnd = tToWorldX(0.79)
  const mid = (pStart + pEnd) * 0.5
  const bridgeHalf = 140
  if (Math.abs(wx - mid) < bridgeHalf) {
    const u = (wx - (mid - bridgeHalf)) / (bridgeHalf * 2)
    return viewH * 0.76 - Math.sin(u * Math.PI) * 58
  }
  return viewH * (0.76 + Math.sin(t * Math.PI * 10.5) * 0.02 + Math.cos(t * Math.PI * 21.0) * 0.008)
}

function showToast(msg) {
  toastEl.textContent = msg
  toastEl.classList.add('on')
  clearTimeout(showToast.timer)
  showToast.timer = setTimeout(() => toastEl.classList.remove('on'), 2500)
}
function spawnDust(sx, sy, count = 6, color = 'rgba(255, 244, 224, 0.72)') {
  for (let i = 0; i < count; i++) {
    PARTICLES.push({
      x: sx + (Math.random() - 0.5) * 18,
      y: sy,
      vx: (Math.random() - 0.5) * 85,
      vy: -25 - Math.random() * 55,
      r: 3 + Math.random() * 4,
      life: 0.45 + Math.random() * 0.25,
      age: 0,
      color,
    })
  }
}
function spawnPetalBurst(count = 16) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span')
    el.className = 'ui-petal'
    const sz = 7 + Math.random() * 8
    el.style.width = `${sz}px`
    el.style.height = `${sz * 0.65}px`
    el.style.left = `${Math.random() * 100}vw`
    el.style.setProperty('--drift', `${(Math.random() - 0.35) * 260}px`)
    el.style.setProperty('--spin', `${(Math.random() < 0.5 ? -1 : 1) * (240 + Math.random() * 340)}deg`)
    el.style.animationDuration = `${3.8 + Math.random() * 2.8}s`
    el.style.animationDelay = `${Math.random() * 0.45}s`
    petalLayer.appendChild(el)
    el.addEventListener('animationend', () => el.remove())
  }
}

function updateHud() {
  const p = progressNow()
  const zone = zoneAt(p)
  zoneNameEl.textContent = zone.name
  zoneSubEl.textContent = zone.subtitle
  waxCountEl.innerHTML = `<i class="wax-dot"></i>${state.foundIds.size} / 12`
  journeyFillEl.style.transform = `scaleX(${p})`
  scrollHintEl.classList.toggle('on', p < 0.05 && !state.activeLetter)
  keepsakesBtn.hidden = state.bookmarkedIds.size === 0
  keepsakesBtn.textContent = `Keepsakes (${state.bookmarkedIds.size})`
  skyBtn.textContent = SKY_LABELS[state.skyMode]
}

function renderKeepsakes() {
  keepsakesList.innerHTML = ''
  SECRET_LETTERS.filter((l) => state.bookmarkedIds.has(l.id)).forEach((letter) => {
    const btn = document.createElement('button')
    btn.className = 'drawer-item'
    btn.innerHTML = `<strong>${letter.salutation}</strong><span>${letter.sign}</span>`
    btn.addEventListener('click', () => { keepsakesDrawer.classList.remove('on'); openLetter(letter) })
    keepsakesList.appendChild(btn)
  })
}
function openLetter(letter) {
  if (state.skippedIds.has(letter.id) && !state.foundIds.has(letter.id)) state.returnedIds.add(letter.id)
  state.foundIds.add(letter.id)
  state.activeLetter = letter
  letterTitle.textContent = letter.salutation
  letterBody.innerHTML = letter.paragraphs.map((p) => `<p>${p}</p>`).join('')
  const ps = getReactivePostscript(state, letter)
  letterPostscript.hidden = !ps
  if (ps) letterPostscript.textContent = ps
  letterSign.textContent = `- ${letter.sign}`
  bookmarkBtn.textContent = state.bookmarkedIds.has(letter.id) ? 'Saved' : 'Keep this letter'
  letterModal.classList.add('on')
  playChime(state.foundIds.size)
  spawnPetalBurst(18)
  updateHud()
}
function openFinale() {
  const ending = buildAdaptiveEnding(state)
  finaleTitle.textContent = ending.title
  finaleBody.textContent = ending.body
  finaleExtra.textContent = ending.extra
  finaleBadges.innerHTML = ending.badges.map((b) => `<span class="badge-chip">${b}</span>`).join('')
  finaleModal.classList.add('on')
  playChime(5)
  spawnPetalBurst(24)
}

function triggerJump() {
  if (player.grounded || player.coyote > 0) {
    player.vy = 540
    player.grounded = false
    player.coyote = 0
    player.squashX = 0.78
    player.squashY = 1.26
    const sx = worldXToScreen(player.worldX)
    const sy = groundYAtWorldX(player.worldX) - player.yOffset
    spawnDust(sx, sy, 8, 'rgba(255, 240, 210, 0.85)')
    playChime(2)
  }
}
function summonWind() {
  state.windBoost = 1.0
  state.windCalls += 1
  playChime(3)
  const unread = SECRET_LETTERS.find((l) => !state.foundIds.has(l.id))
  showToast(unread ? 'Follow the wind ribbons' : 'Every letter has been found')
}

// Button & Keyboard Controls
skyBtn.addEventListener('click', () => {
  state.skyMode = SKY_MODES[(SKY_MODES.indexOf(state.skyMode) + 1) % SKY_MODES.length]
  updateHud()
  showToast(`Sky set to ${SKY_LABELS[state.skyMode]}`)
})
windBtn.addEventListener('click', summonWind)
forYouBtn.addEventListener('click', () => { state.finaleDismissed = false; openFinale() })
soundBtn.addEventListener('click', () => {
  state.soundOn = !state.soundOn
  setAmbience(state.soundOn)
  soundBtn.textContent = state.soundOn ? 'Sound on' : 'Sound off'
  if (state.soundOn) playChime(2)
})
bookmarkBtn.addEventListener('click', () => {
  if (!state.activeLetter) return
  const id = state.activeLetter.id
  if (state.bookmarkedIds.has(id)) {
    state.bookmarkedIds.delete(id)
    bookmarkBtn.textContent = 'Keep this letter'
  } else {
    state.bookmarkedIds.add(id)
    bookmarkBtn.textContent = 'Saved'
    showToast('Folded into your keepsakes')
  }
  renderKeepsakes()
  updateHud()
})
closeLetterBtn.addEventListener('click', () => { state.activeLetter = null; letterModal.classList.remove('on'); updateHud() })
letterModal.addEventListener('click', (e) => { if (e.target === letterModal) closeLetterBtn.click() })
keepsakesBtn.addEventListener('click', () => { renderKeepsakes(); keepsakesDrawer.classList.toggle('on') })
closeDrawerBtn.addEventListener('click', () => keepsakesDrawer.classList.remove('on'))
keepWanderingBtn.addEventListener('click', () => { state.finaleDismissed = true; finaleModal.classList.remove('on') })
restartBtn.addEventListener('click', () => {
  player.worldX = 240
  player.yOffset = 0
  state.finaleDismissed = false
  finaleModal.classList.remove('on')
})

window.addEventListener('wheel', (e) => {
  if (letterModal.classList.contains('on') || finaleModal.classList.contains('on')) return
  e.preventDefault()
  const clamped = Math.max(-90, Math.min(90, e.deltaY))
  player.worldX = Math.max(80, Math.min(WORLD_LEN - 120, player.worldX + clamped * 1.4))
  player.facing = clamped >= 0 ? 1 : -1
  player.runPhase += Math.abs(clamped) * 0.04
}, { passive: false })

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    letterModal.classList.remove('on')
    finaleModal.classList.remove('on')
    keepsakesDrawer.classList.remove('on')
    state.activeLetter = null
  }
  if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') state.keys.left = true
  if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') state.keys.right = true
  if (e.key === ' ' || e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!letterModal.classList.contains('on') && !finaleModal.classList.contains('on')) triggerJump()
  }
  if (e.key === 'g' || e.key === 'G') summonWind()
})
window.addEventListener('keyup', (e) => {
  if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') state.keys.left = false
  if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') state.keys.right = false
})

canvas.addEventListener('pointerdown', (e) => { state.dragX = e.clientX; state.dragMoved = 0 })
window.addEventListener('pointermove', (e) => {
  state.pointerX = e.clientX
  state.pointerY = e.clientY
  state.pointerActive = true
  if (state.dragX !== null) {
    const dx = e.clientX - state.dragX
    state.dragMoved += Math.abs(dx)
    player.worldX = Math.max(80, Math.min(WORLD_LEN - 120, player.worldX - dx * 1.15))
    if (Math.abs(dx) > 1) player.facing = dx < 0 ? 1 : -1
    player.runPhase += Math.abs(dx) * 0.05
    state.dragX = e.clientX
  }
  const hitEnv = envelopeHits.some((h) => Math.hypot(e.clientX - h.x, e.clientY - h.y) < 42)
  const hitLan = lanternHits.some((h) => Math.hypot(e.clientX - h.x, e.clientY - h.y) < 30)
  const hitPond = pondRect && e.clientX >= pondRect.x && e.clientX <= pondRect.x + pondRect.w && e.clientY >= pondRect.y && e.clientY <= pondRect.y + pondRect.h
  canvas.style.cursor = hitEnv || hitLan || hitPond ? 'pointer' : state.dragX !== null ? 'grabbing' : 'grab'
})
window.addEventListener('pointerup', (e) => {
  const wasClick = state.dragX !== null && state.dragMoved < 8
  state.dragX = null
  if (!wasClick) return

  for (const hit of envelopeHits) {
    if (Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 44) { openLetter(hit.letter); return }
  }
  for (const hit of lanternHits) {
    if (Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 34) {
      if (state.litLanternIds.has(hit.id)) state.litLanternIds.delete(hit.id)
      else state.litLanternIds.add(hit.id)
      spawnDust(hit.x, hit.y, 10, 'rgba(255, 224, 140, 0.9)')
      playChime(hit.id.length)
      return
    }
  }
  if (pondRect && e.clientX >= pondRect.x && e.clientX <= pondRect.x + pondRect.w && e.clientY >= pondRect.y && e.clientY <= pondRect.y + pondRect.h) {
    RIPPLES.push({ x: e.clientX, y: e.clientY, age: 0 })
    state.ripplesCount += 1
    playChime(state.ripplesCount)
    return
  }
  // Tap anywhere open in sky/ground -> make the little doll jump!
  triggerJump()
})

setTimeout(() => spawnPetalBurst(10), 1200)
setInterval(() => spawnPetalBurst(state.activeLetter ? 14 : 5), 5400)

// ================= RICH 80s/90s OPEN-WORLD VECTOR RENDERERS =================
function drawRetroSky(t, dusk, night) {
  const p = progressNow()
  const dayBands = [[74, 128, 212], [114, 158, 222], [238, 174, 146], [255, 214, 166], [255, 238, 198]]
  const duskBands = [[44, 34, 88], [98, 52, 114], [182, 86, 124], [242, 142, 118], [255, 194, 138]]
  const nightBands = [[10, 16, 44], [20, 30, 68], [32, 46, 98], [48, 66, 126], [76, 92, 150]]

  const bandTops = [0, 0.22, 0.42, 0.58, 0.72, 1.0]
  for (let i = 0; i < 5; i++) {
    const col = lerpRgb(lerpRgb(dayBands[i], duskBands[i], dusk), nightBands[i], night)
    ctx.fillStyle = rgba(col)
    ctx.fillRect(0, viewH * bandTops[i], viewW, viewH * (bandTops[i + 1] - bandTops[i]) + 2)
  }
  // Subtle Sonic-style horizontal scanline sheen bands near horizon
  ctx.fillStyle = night > 0.5 ? 'rgba(180,210,255,0.04)' : 'rgba(255,244,210,0.06)'
  for (let y = Math.floor(viewH * 0.54); y < viewH * 0.78; y += 8) {
    ctx.fillRect(0, y, viewW, 2)
  }

  // Sparkling 4-point retro stars
  const sVis = Math.max(dusk * 0.35, night * 1.0)
  if (sVis > 0.03) {
    for (const s of STARS) {
      const tw = 0.45 + 0.55 * Math.sin(t * 2.6 + s.phase)
      const sx = s.x * viewW
      const sy = s.y * viewH
      ctx.fillStyle = `rgba(255, 250, 224, ${sVis * tw})`
      if (s.cross) {
        ctx.fillRect(sx - 4, sy - 1, 8, 2)
        ctx.fillRect(sx - 1, sy - 4, 2, 8)
      } else {
        ctx.fillRect(sx, sy, s.r * 1.6, s.r * 1.6)
      }
    }
  }

  // Clean sun-to-moon handoff with concentric retro atmosphere rings
  const sunVis = state.skyMode === 'night' ? 0 : state.skyMode === 'day' ? 1 : Math.max(0, 1 - smoothstep(0.32, 0.62, p))
  if (sunVis > 0.03) {
    const sx = viewW * 0.72 - p * 80
    const sy = viewH * (0.28 + dusk * 0.22)
    ;[140, 96, 62].forEach((rad, idx) => {
      ctx.fillStyle = `rgba(255, 226, 168, ${sunVis * (0.1 + idx * 0.09)})`
      ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill()
    })
    ctx.fillStyle = `rgba(255, 252, 232, ${sunVis})`
    ctx.beginPath(); ctx.arc(sx, sy, 36, 0, Math.PI * 2); ctx.fill()
  }
  const moonVis = state.skyMode === 'day' ? 0 : state.skyMode === 'night' ? 1 : Math.max(0, smoothstep(0.62, 0.85, p))
  if (moonVis > 0.03) {
    const mx = viewW * 0.76 - p * 40
    const my = viewH * 0.22
    ;[118, 76].forEach((rad, idx) => {
      ctx.fillStyle = `rgba(186, 212, 255, ${moonVis * (0.12 + idx * 0.14)})`
      ctx.beginPath(); ctx.arc(mx, my, rad, 0, Math.PI * 2); ctx.fill()
    })
    ctx.fillStyle = `rgba(248, 250, 255, ${moonVis})`
    ctx.beginPath(); ctx.arc(mx, my, 32, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = `rgba(198, 214, 240, ${moonVis * 0.4})`
    ctx.beginPath(); ctx.arc(mx - 10, my - 6, 8, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(mx + 12, my + 8, 6, 0, Math.PI * 2); ctx.fill()
  }

  // Unified flat-bottomed Shinkai clouds
  const cBase = lerpRgb(lerpRgb([255, 216, 198], [228, 138, 162], dusk), [62, 78, 134], night)
  const cRim = lerpRgb(lerpRgb([255, 252, 244], [255, 214, 192], dusk), [168, 198, 248], night)
  for (const c of CLOUDS) {
    const speedShift = c.layer === 0 ? 0.06 : 0.12
    const cx = (((c.x + t * c.speed - state.camX * speedShift) % (viewW + 520)) + (viewW + 520)) % (viewW + 520) - 260
    const cy = c.y * viewH + c.h * 0.25
    const hw = c.w * 0.55
    const hh = c.h * (c.layer === 0 ? 0.72 : 0.94)
    ctx.beginPath()
    ctx.moveTo(cx - hw, cy)
    ctx.bezierCurveTo(cx - hw * 0.96, cy - hh * 0.75, cx - hw * 0.42, cy - hh * 0.92, cx - hw * 0.18, cy - hh * 0.6)
    ctx.bezierCurveTo(cx - hw * 0.08, cy - hh * 1.48, cx + hw * 0.28, cy - hh * 1.44, cx + hw * 0.36, cy - hh * 0.72)
    ctx.bezierCurveTo(cx + hw * 0.65, cy - hh * 0.88, cx + hw * 0.98, cy - hh * 0.48, cx + hw, cy)
    ctx.closePath()
    const cg = ctx.createLinearGradient(cx, cy - hh * 1.35, cx, cy)
    cg.addColorStop(0, rgba(cRim, c.layer === 0 ? 0.7 : 0.92))
    cg.addColorStop(0.7, rgba(cBase, c.layer === 0 ? 0.5 : 0.78))
    cg.addColorStop(1, rgba(cBase, 0.2))
    ctx.fillStyle = cg
    ctx.fill()
  }

  // Distant mossy Ghibli floating islets with rocky tapered roots, vines & scalloped blossom tree
  for (const isl of SKY_ISLETS) {
    const ix = (((isl.x - state.camX * 0.08) % (viewW + 600)) + (viewW + 600)) % (viewW + 600) - 300
    const iy = isl.y * viewH + Math.sin(t * 0.8 + isl.x) * 6
    const hw = isl.w * 0.52
    ctx.fillStyle = rgba(lerpRgb([96, 78, 108], [38, 42, 78], night), 0.85)
    ctx.beginPath()
    ctx.moveTo(ix - hw, iy)
    ctx.lineTo(ix + hw, iy)
    ctx.bezierCurveTo(ix + hw * 0.85, iy + 24, ix + hw * 0.35, iy + 40, ix + 6, iy + 54)
    ctx.bezierCurveTo(ix - hw * 0.25, iy + 42, ix - hw * 0.78, iy + 26, ix - hw, iy)
    ctx.closePath()
    ctx.fill()
    // Hanging vines
    ctx.strokeStyle = rgba(lerpRgb([62, 134, 78], [30, 74, 72], night), 0.72)
    ctx.lineWidth = 2
    for (const vOff of [-hw * 0.65, -hw * 0.25, hw * 0.32, hw * 0.7]) {
      ctx.beginPath(); ctx.moveTo(ix + vOff, iy + 14); ctx.quadraticCurveTo(ix + vOff + Math.sin(t + vOff) * 4, iy + 32, ix + vOff - 2, iy + 46); ctx.stroke()
    }
    // Rounded turf cap
    ctx.fillStyle = rgba(lerpRgb([74, 152, 82], [34, 86, 82], night))
    ctx.beginPath(); ctx.roundRect(ix - hw - 4, iy - 8, hw * 2 + 8, 13, 6); ctx.fill()
    // Tiny gnarled blossom silhouette
    ctx.fillStyle = rgba(lerpRgb([72, 46, 52], [30, 26, 46], night))
    ctx.fillRect(ix + 6, iy - 28, 6, 22)
    fillCanopySilhouette(ix + 9, iy - 34, 24, 14, rgba(lerpRgb([244, 166, 196], [148, 114, 182], night), 0.9))
  }
}

function drawDistantPagoda(sx, baseY, night) {
  ctx.save()
  ctx.translate(sx, baseY)
  const body = rgba(lerpRgb([68, 52, 82], [28, 32, 62], night))
  const eave = rgba(lerpRgb([48, 36, 62], [18, 22, 48], night))
  const lit = '#ffd984'
  for (let i = 0; i < 4; i++) {
    const w = 68 - i * 11
    const y = -i * 28
    ctx.fillStyle = body
    ctx.fillRect(-w * 0.36, y - 24, w * 0.72, 24)
    ctx.fillStyle = lit
    ctx.globalAlpha = 0.65 + night * 0.3
    ctx.fillRect(-6, y - 16, 12, 10)
    ctx.globalAlpha = 1
    ctx.fillStyle = eave
    ctx.beginPath()
    ctx.moveTo(-w * 0.68, y - 20)
    ctx.lineTo(0, y - 34)
    ctx.lineTo(w * 0.68, y - 20)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = eave
  ctx.fillRect(-2, -138, 4, 24)
  ctx.restore()
}

function drawParallaxHills(dusk, night) {
  const layers = [
    { p: 0.12, y: 0.60, amp: 52, f: 0.0044, d: [112, 114, 166], du: [112, 74, 118], n: [28, 38, 72] },
    { p: 0.24, y: 0.67, amp: 38, f: 0.0068, d: [72, 116, 108], du: [78, 58, 98], n: [20, 32, 60] },
    { p: 0.44, y: 0.73, amp: 24, f: 0.0096, d: [46, 106, 74], du: [54, 62, 78], n: [16, 28, 46] },
  ]
  layers.forEach((L, idx) => {
    const col = lerpRgb(lerpRgb(L.d, L.du, dusk), L.n, night)
    ctx.fillStyle = rgba(col)
    ctx.beginPath()
    ctx.moveTo(0, viewH)
    for (let x = 0; x <= viewW + 24; x += 24) {
      const wx = (x + state.camX * L.p) * L.f
      const hy = viewH * L.y - (Math.sin(wx) * L.amp + Math.cos(wx * 0.45) * L.amp * 0.55)
      ctx.lineTo(x, hy)
    }
    ctx.lineTo(viewW, viewH)
    ctx.closePath()
    ctx.fill()

    if (idx === 1) {
      const px = (((viewW * 0.78 - state.camX * 0.24) % 2400) + 2400) % 2400
      drawDistantPagoda(px, viewH * 0.68, night)
    }
  })
}

// Iconic 90s Sonic Green-Hill style checkered terracotta cliff face + lush overhanging turf lip!
function drawTerrainAndEmbankment(t, dusk, night) {
  const pondX0 = worldXToScreen(tToWorldX(0.65))
  const pondX1 = worldXToScreen(tToWorldX(0.79))

  const soilA = rgba(lerpRgb(lerpRgb([138, 76, 44], [116, 62, 48], dusk), [42, 30, 38], night))
  const soilB = rgba(lerpRgb(lerpRgb([98, 52, 30], [82, 42, 36], dusk), [28, 20, 28], night))
  const mossTop = rgba(lerpRgb(lerpRgb([68, 168, 74], [84, 132, 74], dusk), [34, 88, 76], night))
  const mossEdge = rgba(lerpRgb(lerpRgb([38, 114, 52], [48, 86, 56], dusk), [20, 56, 54], night))

  // Clip off earth block cleanly where the deep Lotus Pond basin sits
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(0, viewH)
  for (let x = 0; x <= viewW + 16; x += 16) {
    const gy = groundYAtWorldX(x + state.camX)
    ctx.lineTo(x, gy)
  }
  ctx.lineTo(viewW, viewH)
  ctx.closePath()
  ctx.clip()

  // Base soil color
  ctx.fillStyle = soilA
  ctx.fillRect(0, viewH * 0.68, viewW, viewH * 0.35)

  // Checkered retro diagonal/square Sonic embankment tiles (locked in world coordinates!)
  const tile = 32
  const startCol = Math.floor(state.camX / tile) - 1
  const endCol = startCol + Math.ceil(viewW / tile) + 3
  ctx.fillStyle = soilB
  for (let cx = startCol; cx < endCol; cx++) {
    for (let cy = 0; cy < 9; cy++) {
      if ((cx + cy) % 2 !== 0) continue
      const sx = cx * tile - state.camX
      const sy = viewH * 0.72 + cy * tile
      ctx.fillRect(sx, sy, tile, tile)
    }
  }

  // Lush overhanging rounded mossy turf lip scalloped across ground surface
  for (let x = -16; x <= viewW + 24; x += 28) {
    const wx = x + state.camX
    if (wx > tToWorldX(0.652) && wx < tToWorldX(0.788)) continue
    const gy = groundYAtWorldX(wx)
    ctx.fillStyle = mossEdge
    ctx.beginPath()
    ctx.ellipse(x, gy + 20, 20, 14, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = mossTop
    ctx.beginPath()
    ctx.ellipse(x, gy + 6, 22, 13, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Stepping stone path embedded along top grass lip
  ctx.fillStyle = rgba(lerpRgb([146, 138, 134], [84, 86, 108], night))
  const stStart = Math.floor(state.camX / 76) - 1
  for (let i = stStart; i < stStart + Math.ceil(viewW / 76) + 3; i++) {
    const wx = i * 76
    if (wx > tToWorldX(0.64) && wx < tToWorldX(0.80)) continue
    const gy = groundYAtWorldX(wx)
    ctx.beginPath()
    ctx.ellipse(wx - state.camX, gy + 4, 22, 5.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // Animated Lotus Waterfall + Mirror Pond Basin + Leaping Koi
  if (pondX1 > -140 && pondX0 < viewW + 140) {
    const py = viewH * 0.76
    const pw = pondX1 - pondX0
    const midX = (pondX0 + pondX1) * 0.5
    pondRect = { x: pondX0, y: py, w: pw, h: viewH - py }

    // Rich mossy rocky cliff arch anchoring the waterfall (never floats in sky!)
    const wfW = 108
    const wfTop = viewH * 0.51
    ctx.fillStyle = rgba(lerpRgb([88, 76, 86], [36, 38, 62], night))
    ctx.beginPath()
    ctx.moveTo(midX - 108, py + 12)
    ctx.bezierCurveTo(midX - 100, wfTop + 26, midX - 88, wfTop - 16, midX - 42, wfTop - 18)
    ctx.lineTo(midX + 46, wfTop - 16)
    ctx.bezierCurveTo(midX + 92, wfTop - 8, midX + 104, wfTop + 32, midX + 114, py + 12)
    ctx.closePath()
    ctx.fill()
    // Moss cap & rock shadow strata
    ctx.fillStyle = rgba(lerpRgb([58, 128, 72], [28, 74, 72], night))
    ctx.beginPath(); ctx.roundRect(midX - 86, wfTop - 22, 172, 18, 8); ctx.fill()
    // Cascading water stream & vertical animated foam streaks
    ctx.fillStyle = rgba(lerpRgb([86, 158, 214], [48, 88, 158], night), 0.94)
    ctx.fillRect(midX - wfW * 0.5, wfTop - 8, wfW, py - wfTop + 20)
    ctx.fillStyle = 'rgba(235, 248, 255, 0.72)'
    for (let i = 0; i < 6; i++) {
      const fy = wfTop - 4 + ((t * 150 + i * 44) % Math.max(10, py - wfTop + 6))
      ctx.fillRect(midX - wfW * 0.42 + i * 16, fy, 7, 26)
    }
    // Animated waterfall splash foam puffs
    for (let i = -3; i <= 3; i++) {
      const rx = midX + i * 18 + Math.sin(t * 3 + i) * 4
      ctx.fillStyle = 'rgba(240, 250, 255, 0.85)'
      ctx.beginPath(); ctx.arc(rx, py + 4, 14 + Math.sin(t * 4.5 + i) * 4, 0, Math.PI * 2); ctx.fill()
    }

    // Pond mirror water
    const wGrad = ctx.createLinearGradient(0, py, 0, viewH)
    wGrad.addColorStop(0, rgba(lerpRgb(lerpRgb([56, 128, 184], [122, 82, 134], dusk), [24, 48, 102], night)))
    wGrad.addColorStop(1, rgba(lerpRgb(lerpRgb([22, 62, 102], [44, 34, 72], dusk), [12, 22, 52], night)))
    ctx.fillStyle = wGrad
    ctx.fillRect(pondX0, py, pw, viewH - py)

    // Leaping calico koi arcing gracefully out of the pond!
    for (const k of KOI) {
      const cycle = ((t * k.speed + k.phase) % 3.4)
      const kx = midX + k.xOff + Math.sin(t + k.phase) * 24
      if (cycle < 1.25) {
        const u = cycle / 1.25
        const jumpY = Math.sin(u * Math.PI) * 58
        const angle = (u - 0.5) * 1.4
        ctx.save()
        ctx.translate(kx, py + 18 - jumpY)
        ctx.rotate(angle)
        ctx.fillStyle = k.color
        ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = k.accent
        ctx.beginPath(); ctx.arc(4, -1, 4, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = k.color
        ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-22, -6); ctx.lineTo(-22, 6); ctx.closePath(); ctx.fill()
        ctx.restore()
      }
    }

    // Curved wooden bridge spanning the center
    ctx.strokeStyle = rgba(lerpRgb([204, 58, 48], [148, 44, 56], night))
    ctx.lineWidth = 10
    ctx.beginPath(); ctx.moveTo(midX - 135, py + 2); ctx.quadraticCurveTo(midX, py - 62, midX + 135, py + 2); ctx.stroke()
    ctx.lineWidth = 6
    ctx.beginPath(); ctx.moveTo(midX - 135, py - 24); ctx.quadraticCurveTo(midX, py - 88, midX + 135, py - 24); ctx.stroke()
    for (let i = -2; i <= 2; i++) {
      const u = (i + 2) / 4
      const bx = lerp(midX - 126, midX + 126, u)
      const by = py + 2 - Math.sin(u * Math.PI) * 54
      ctx.fillStyle = '#a62e2a'
      ctx.fillRect(bx - 2, by - 26, 4, 26)
      ctx.fillStyle = '#ffd26a'
      ctx.beginPath(); ctx.arc(bx, by - 28, 4, 0, Math.PI * 2); ctx.fill()
    }

    // Lily pads & pink lotus blossoms resting along both mirror banks
    for (let i = 0; i < 7; i++) {
      const lx = pondX0 + 54 + i * (pw - 108) / 6
      const ly = py + 30 + (i % 2) * 34 + Math.sin(t * 1.1 + i) * 2
      ctx.fillStyle = '#2d5c46'
      ctx.beginPath(); ctx.ellipse(lx, ly, 24, 7, 0, 0.2, Math.PI * 1.95); ctx.fill()
      ctx.fillStyle = i % 2 === 0 ? '#ffc4dc' : '#fff0f6'
      ctx.beginPath(); ctx.ellipse(lx, ly - 5, 9, 6, 0, 0, Math.PI * 2); ctx.fill()
    }

    // Expanding interactive water ripples
    for (let i = RIPPLES.length - 1; i >= 0; i--) {
      const r = RIPPLES[i]
      r.age += 0.016
      if (r.age > 2.2) { RIPPLES.splice(i, 1); continue }
      ctx.strokeStyle = `rgba(235, 246, 255, ${(1 - r.age / 2.2) * 0.8})`
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.age * 46, r.age * 13, 0, 0, Math.PI * 2); ctx.stroke()
    }
  } else {
    pondRect = null
  }
}

// Raised Sonic/Yoshi style mossy wooden platforms she can jump onto!
function drawPlatforms(night) {
  for (const pf of PLATFORMS) {
    const wx = tToWorldX(pf.t)
    const sx = worldXToScreen(wx)
    if (sx < -220 || sx > viewW + 220) continue
    const py = groundYAtWorldX(wx) - pf.lift
    // Wooden trestle underside
    ctx.fillStyle = rgba(lerpRgb([108, 66, 42], [44, 34, 42], night))
    ctx.fillRect(sx - pf.w * 0.5, py, pf.w, 16)
    ctx.fillStyle = rgba(lerpRgb([164, 102, 58], [68, 52, 62], night))
    ctx.fillRect(sx - pf.w * 0.5 + 4, py + 2, pf.w - 8, 5)
    // Lush overhanging turf cushion
    ctx.fillStyle = rgba(lerpRgb([68, 174, 82], [38, 92, 82], night))
    ctx.beginPath(); ctx.roundRect(sx - pf.w * 0.5 - 6, py - 8, pf.w + 12, 12, 6); ctx.fill()
    // Cute trailing ivy vines
    ctx.strokeStyle = rgba(lerpRgb([48, 134, 62], [28, 72, 64], night))
    ctx.lineWidth = 2.4
    for (const vOff of [-pf.w * 0.34, 0, pf.w * 0.34]) {
      ctx.beginPath(); ctx.moveTo(sx + vOff, py + 14); ctx.quadraticCurveTo(sx + vOff + 6, py + 26, sx + vOff - 2, py + 38); ctx.stroke()
    }
  }
}

function fillCanopySilhouette(cx, cy, rx, ry, fillStyle) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = fillStyle
  ctx.beginPath()
  ctx.moveTo(-rx * 0.92, ry * 0.22)
  ctx.bezierCurveTo(-rx * 1.12, -ry * 0.25, -rx * 0.72, -ry * 0.88, -rx * 0.38, -ry * 0.62)
  ctx.bezierCurveTo(-rx * 0.26, -ry * 1.24, rx * 0.22, -ry * 1.28, rx * 0.36, -ry * 0.66)
  ctx.bezierCurveTo(rx * 0.74, -ry * 0.94, rx * 1.14, -ry * 0.28, rx * 0.94, ry * 0.22)
  ctx.bezierCurveTo(rx * 0.78, ry * 0.58, -rx * 0.78, ry * 0.58, -rx * 0.92, ry * 0.22)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawTree(tree, sx, gy, t, night) {
  const s = tree.scale
  const lean = tree.lean || 1
  const sway = Math.sin(t * 0.7 + tree.t * 14) * 3.5
  ctx.save()
  ctx.translate(sx, gy + 4)

  if (tree.type === 'bamboo') {
    for (let i = -2; i <= 2; i++) {
      const h = (150 + Math.abs(i % 2) * 34) * s
      ctx.strokeStyle = rgba(lerpRgb([48, 108, 72], [28, 62, 68], night))
      ctx.lineWidth = 6 * s
      ctx.beginPath(); ctx.moveTo(i * 12 * s, 0); ctx.quadraticCurveTo(i * 13 * s + sway, -h * 0.5, i * 16 * s + sway * 1.5, -h); ctx.stroke()
      ctx.fillStyle = rgba(lerpRgb([84, 152, 92], [44, 88, 86], night))
      for (let j = 0; j < 5; j++) {
        const ly = -h * (0.58 + j * 0.09)
        const lx = i * 14 * s + sway
        const dir = j % 2 === 0 ? -1 : 1
        ctx.beginPath(); ctx.ellipse(lx + dir * 14 * s, ly, 14 * s, 4 * s, dir * 0.25, 0, Math.PI * 2); ctx.fill()
      }
    }
    ctx.restore(); return
  }

  ctx.fillStyle = rgba(lerpRgb([68, 42, 36], [28, 22, 36], night))
  ctx.beginPath()
  ctx.moveTo(-16 * s, 0); ctx.quadraticCurveTo(-4 * s * lean, -68 * s, -6 * s + lean * 10 * s + sway * 0.4, -126 * s)
  ctx.lineTo(6 * s + lean * 10 * s + sway * 0.4, -126 * s); ctx.quadraticCurveTo(10 * s - lean * 4 * s, -68 * s, 16 * s, 0); ctx.closePath(); ctx.fill()

  if (tree.type === 'willow') {
    const shade = rgba(lerpRgb([56, 114, 78], [28, 62, 72], night))
    const lit = rgba(lerpRgb([106, 168, 102], [48, 96, 94], night))
    fillCanopySilhouette(lean * 8 * s + sway, -148 * s, 76 * s, 36 * s, shade)
    fillCanopySilhouette(lean * 4 * s + sway, -166 * s, 56 * s, 26 * s, lit)
    ctx.strokeStyle = shade; ctx.lineWidth = 2.6 * s
    for (let i = -8; i <= 8; i++) {
      const lx = i * 9 * s + lean * 6 * s + sway
      const drop = (72 + Math.abs(Math.sin(i * 1.7)) * 64) * s
      ctx.beginPath(); ctx.moveTo(lx, -144 * s); ctx.quadraticCurveTo(lx + Math.sin(t * 1.2 + i) * 9, -144 * s + drop * 0.6, lx + Math.sin(t * 1.2 + i) * 6, -144 * s + drop); ctx.stroke()
    }
    ctx.restore(); return
  }

  const pals = {
    gold: [[176, 86, 40], [244, 174, 64], [255, 228, 134]],
    crimson: [[126, 32, 52], [218, 74, 78], [255, 152, 116]],
    peach: [[164, 84, 96], [246, 152, 146], [255, 222, 198]],
    pink: [[148, 78, 116], [244, 154, 188], [255, 228, 238]],
    blush: [[154, 92, 132], [250, 178, 204], [255, 240, 246]],
    moon: [[92, 76, 136], [178, 146, 212], [242, 226, 255]],
  }
  const pal = pals[tree.tint] || pals.pink
  const c0 = rgba(lerpRgb(pal[0], [82, 72, 118], night * 0.6))
  const c1 = rgba(lerpRgb(pal[1], [156, 132, 196], night * 0.55))
  const c2 = rgba(lerpRgb(pal[2], [228, 214, 248], night * 0.45))
  const cx = lean * 8 * s + sway * 0.8
  fillCanopySilhouette(cx - 48 * s, -152 * s, 52 * s, 32 * s, c0)
  fillCanopySilhouette(cx + 50 * s, -148 * s, 54 * s, 34 * s, c0)
  fillCanopySilhouette(cx, -168 * s, 72 * s, 44 * s, c1)
  fillCanopySilhouette(cx - 6 * s, -192 * s, 46 * s, 24 * s, c2)
  ctx.restore()
}

function drawProps(t, night) {
  // Retro wooden zone signposts
  for (const sp of SIGNPOSTS) {
    const wx = tToWorldX(sp.t)
    const sx = worldXToScreen(wx)
    if (sx < -120 || sx > viewW + 120) continue
    const gy = groundYAtWorldX(wx)
    ctx.fillStyle = '#5c3c28'
    ctx.fillRect(sx - 3, gy - 44, 6, 48)
    ctx.fillStyle = '#9c6c46'
    ctx.beginPath()
    ctx.moveTo(sx - 44, gy - 58); ctx.lineTo(sx + 38, gy - 58); ctx.lineTo(sx + 50, gy - 46); ctx.lineTo(sx + 38, gy - 34); ctx.lineTo(sx - 44, gy - 34); ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#fff5e4'
    ctx.font = '700 8.5px Manrope, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(sp.text, sx - 2, gy - 43)
  }

  // Spinning colorful pinwheels turning in the wind
  for (const pw of PINWHEELS) {
    const wx = tToWorldX(pw.t)
    const sx = worldXToScreen(wx)
    if (sx < -60 || sx > viewW + 60) continue
    const gy = groundYAtWorldX(wx)
    ctx.strokeStyle = '#6c5244'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(sx, gy + 4); ctx.lineTo(sx, gy - 42); ctx.stroke()
    ctx.save(); ctx.translate(sx, gy - 42); ctx.rotate(t * (2.2 + state.windBoost * 6))
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI * 0.5)
      ctx.fillStyle = i % 2 === 0 ? pw.col : '#fff4e6'
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -5); ctx.lineTo(10, 9); ctx.closePath(); ctx.fill()
    }
    ctx.fillStyle = '#ffd26a'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  }

  // Hopping NPC meadow bunnies
  for (const b of BUNNIES) {
    const wx = tToWorldX(b.t) + Math.sin(t * 0.45 + b.hopPhase) * 28
    const sx = worldXToScreen(wx)
    if (sx < -60 || sx > viewW + 60) continue
    const gy = groundYAtWorldX(wx)
    const hop = Math.abs(Math.sin(t * 3.2 + b.hopPhase)) * 12
    ctx.save(); ctx.translate(sx, gy - hop); ctx.scale(b.dir, 1)
    ctx.fillStyle = b.col
    ctx.beginPath(); ctx.ellipse(0, -8, 12, 9, 0, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(10, -15, 7, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(8, -26, 2.5, 7, -0.2, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(12, -25, 2.5, 7, 0.2, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-11, -9, 4, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#2b1a21'; ctx.beginPath(); ctx.arc(13, -16, 1.4, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  }

  // Flapping butterflies
  for (const bf of BUTTERFLIES) {
    const wx = tToWorldX(bf.t) + Math.sin(t * 0.8 + bf.phase) * 90
    const sx = worldXToScreen(wx)
    if (sx < -40 || sx > viewW + 40) continue
    const sy = groundYAtWorldX(wx) - bf.yOff + Math.sin(t * 2.8 + bf.phase) * 18
    const flap = Math.abs(Math.sin(t * 14 + bf.phase)) * 6 + 2
    ctx.fillStyle = bf.col
    ctx.beginPath(); ctx.ellipse(sx - 3, sy, 5, flap, -0.3, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(sx + 3, sy, 5, flap, 0.3, 0, Math.PI * 2); ctx.fill()
  }

  // Collectible golden glow orbs (floating like classic Sonic rings along jump arcs!)
  for (const orb of FLOATING_ORBS) {
    if (orb.collected) continue
    const wx = tToWorldX(orb.t)
    const sx = worldXToScreen(wx)
    if (sx < -30 || sx > viewW + 30) continue
    const sy = groundYAtWorldX(wx) - orb.lift + Math.sin(t * 3.4 + orb.t * 30) * 6
    const pSx = worldXToScreen(player.worldX)
    const pSy = groundYAtWorldX(player.worldX) - player.yOffset - 26
    if (Math.hypot(pSx - sx, pSy - sy) < 32) {
      orb.collected = true
      state.petalsCollected += 1
      spawnDust(sx, sy, 10, 'rgba(255, 234, 138, 0.95)')
      playChime(state.petalsCollected)
      continue
    }
    const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18)
    g.addColorStop(0, 'rgba(255, 244, 178, 0.95)')
    g.addColorStop(1, 'rgba(255, 198, 72, 0)')
    ctx.fillStyle = g
    ctx.beginPath(); ctx.arc(sx, sy, 18, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#fff3b8'
    ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill()
  }
}

function drawArch(arch, sx, gy, t, night) {
  ctx.save(); ctx.translate(sx, gy + 4)
  if (arch.kind === 'pergola') {
    ctx.strokeStyle = rgba(lerpRgb([244, 236, 230], [182, 186, 212], night))
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-84, 0); ctx.lineTo(-84, -116); ctx.arc(0, -116, 84, Math.PI, 0, false); ctx.lineTo(84, 0); ctx.stroke()
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI
      ctx.fillStyle = i % 2 === 0 ? '#4e8c5a' : '#f48ab4'
      ctx.beginPath(); ctx.arc(Math.cos(a) * 84, -116 + Math.sin(a) * 84, 9, 0, Math.PI * 2); ctx.fill()
    }
    ctx.restore(); return
  }
  const red = rgba(lerpRgb([204, 54, 46], [146, 42, 54], night))
  ctx.fillStyle = '#5f5b66'; ctx.fillRect(-94, -28, 26, 32); ctx.fillRect(68, -28, 26, 32)
  ctx.fillStyle = red; ctx.fillRect(-88, -210, 16, 184); ctx.fillRect(72, -210, 16, 184); ctx.fillRect(-118, -172, 236, 12)
  ctx.beginPath(); ctx.moveTo(-132, -218); ctx.quadraticCurveTo(0, -196, 132, -218); ctx.lineTo(136, -202); ctx.quadraticCurveTo(0, -184, -136, -202); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#231926'; ctx.beginPath(); ctx.moveTo(-138, -226); ctx.quadraticCurveTo(0, -204, 138, -226); ctx.lineTo(134, -216); ctx.quadraticCurveTo(0, -194, -134, -216); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#231926'; ctx.fillRect(-12, -200, 24, 30)
  for (const side of [-52, 52]) {
    const sw = Math.sin(t * 1.3 + side) * 3
    ctx.strokeStyle = '#382228'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(side, -162); ctx.lineTo(side + sw, -142); ctx.stroke()
    const g = ctx.createRadialGradient(side + sw, -130, 4, side + sw, -130, 38)
    g.addColorStop(0, 'rgba(255, 224, 152, 0.9)'); g.addColorStop(1, 'rgba(255, 118, 62, 0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(side + sw, -130, 38, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#f87860'; ctx.beginPath(); ctx.ellipse(side + sw, -130, 9, 13, 0, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

function drawStoneLantern(lantern, sx, gy, t, night) {
  const isLit = state.litLanternIds.has(lantern.id)
  ctx.save(); ctx.translate(sx, gy + 4)
  ctx.fillStyle = rgba(lerpRgb([122, 118, 128], [76, 80, 104], night))
  ctx.fillRect(-13, -10, 26, 12); ctx.fillRect(-7, -34, 14, 24); ctx.fillRect(-12, -38, 24, 5)
  ctx.fillStyle = isLit || night > 0.25 ? '#ffd482' : '#7a6f68'; ctx.fillRect(-7, -50, 14, 12)
  ctx.fillStyle = rgba(lerpRgb([84, 108, 88], [48, 70, 72], night))
  ctx.beginPath(); ctx.moveTo(-22, -50); ctx.lineTo(0, -64); ctx.lineTo(22, -50); ctx.closePath(); ctx.fill()
  const glowAmt = isLit ? 0.95 : Math.min(0.82, 0.22 + night * 0.72)
  const g = ctx.createRadialGradient(0, -44, 3, 0, -44, isLit ? 62 : 44)
  g.addColorStop(0, `rgba(255, 224, 142, ${glowAmt})`); g.addColorStop(1, 'rgba(255, 148, 62, 0)')
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -44, isLit ? 62 : 44, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
  lanternHits.push({ id: lantern.id, x: sx, y: gy - 40 })
}

function drawWishingTree(t) {
  const wx = tToWorldX(0.955)
  const sx = worldXToScreen(wx)
  if (sx < -320 || sx > viewW + 340) return
  const gy = groundYAtWorldX(wx)
  const sway = Math.sin(t * 0.5) * 4
  ctx.save(); ctx.translate(sx, gy + 6)
  ctx.fillStyle = '#241a2b'
  ctx.beginPath(); ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-16, -120, -10 + sway * 0.5, -230); ctx.lineTo(12 + sway * 0.5, -230); ctx.quadraticCurveTo(18, -120, 32, 0); ctx.closePath(); ctx.fill()
  fillCanopySilhouette(-112 + sway, -246, 98, 58, '#8b5b96')
  fillCanopySilhouette(118 + sway, -244, 102, 58, '#8b5b96')
  fillCanopySilhouette(sway, -276, 134, 72, '#dc98c2')
  fillCanopySilhouette(-10 + sway, -310, 92, 46, '#fff0f7')
  SECRET_LETTERS.forEach((letter, idx) => {
    const unlocked = state.foundIds.has(letter.id)
    const lx = -142 + (idx / 11) * 284 + sway
    const ly = -212 - Math.sin((idx / 11) * Math.PI) * 32 + Math.sin(t * 1.4 + idx) * 3
    ctx.strokeStyle = 'rgba(220,200,218,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(lx, ly - 30); ctx.lineTo(lx, ly); ctx.stroke()
    if (unlocked) {
      const g = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 34)
      g.addColorStop(0, 'rgba(255, 226, 138, 0.95)'); g.addColorStop(1, 'rgba(255, 148, 68, 0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly + 8, 34, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = unlocked ? '#ffe6a2' : '#76566e'
    ctx.beginPath(); ctx.ellipse(lx, ly + 8, 7, 10, 0, 0, Math.PI * 2); ctx.fill()
  })
  ctx.restore()
}

// Expressive animated walking / running / jumping SVG-style girl doll with flowing rose scarf!
function drawDoll(dt, t) {
  const sx = worldXToScreen(player.worldX)
  const gy = groundYAtWorldX(player.worldX)
  const sy = gy - player.yOffset

  // Soft ground shadow shrinks cleanly as she jumps high
  const shScale = Math.max(0.35, 1 - player.yOffset / 180)
  ctx.fillStyle = 'rgba(18, 14, 24, 0.34)'
  ctx.beginPath(); ctx.ellipse(sx, gy + 3, 18 * shScale, 5 * shScale, 0, 0, Math.PI * 2); ctx.fill()

  // Spring physics ribbon scarf trailing gracefully behind her neck!
  const neckX = sx - player.facing * 4
  const neckY = sy - 38
  player.scarf[0].x = neckX
  player.scarf[0].y = neckY
  for (let i = 1; i < player.scarf.length; i++) {
    const prev = player.scarf[i - 1]
    const curr = player.scarf[i]
    curr.x += (-player.facing * 8 - player.vx * 0.015 + Math.sin(t * 7 + i) * 1.4 + prev.x - curr.x) * Math.min(1, dt * 16)
    curr.y += (Math.cos(t * 6 + i * 0.9) * 1.2 + prev.y - curr.y) * Math.min(1, dt * 16)
  }
  ctx.strokeStyle = '#e84870'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(player.scarf[0].x, player.scarf[0].y)
  for (let i = 1; i < player.scarf.length; i++) ctx.lineTo(player.scarf[i].x, player.scarf[i].y)
  ctx.stroke()

  const speedNorm = Math.min(1, Math.abs(player.vx) / 220)
  const stride = player.grounded ? Math.sin(player.runPhase) * (4 + speedNorm * 11) : 9
  const bob = player.grounded ? Math.abs(Math.cos(player.runPhase)) * speedNorm * 4 + Math.sin(t * 3.4) * 1.2 : 0
  player.blinkTimer -= dt
  const blinking = player.blinkTimer < 0.12
  if (player.blinkTimer <= 0) player.blinkTimer = 2.6 + Math.random() * 2.2

  ctx.save()
  ctx.translate(sx, sy - bob)
  ctx.scale(player.facing * player.squashX, player.squashY)

  // Legs & cute red mary-jane boots
  ctx.strokeStyle = '#ffe2cc'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(-3, -18); ctx.lineTo(-stride, -5); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(3, -18); ctx.lineTo(stride, -5); ctx.stroke()
  ctx.fillStyle = '#c83458'
  ctx.beginPath(); ctx.ellipse(-stride + 2, -4, 5.5, 3.6, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(stride + 2, -4, 5.5, 3.6, 0, 0, Math.PI * 2); ctx.fill()

  // Swaying cream-to-blush pleated dress + cardigan cape
  ctx.fillStyle = '#fff5ee'
  ctx.beginPath()
  ctx.moveTo(-8, -36); ctx.lineTo(8, -36); ctx.lineTo(15 + stride * 0.18, -14); ctx.lineTo(-15 - stride * 0.18, -14); ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d9486c'
  ctx.fillRect(-13, -18, 26, 4)

  // Head & rosy cheeks
  ctx.fillStyle = '#ffe6d4'
  ctx.beginPath(); ctx.arc(0, -49, 13.5, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgba(244, 128, 152, 0.45)'
  ctx.beginPath(); ctx.ellipse(7, -45, 3.4, 2, 0, 0, Math.PI * 2); ctx.fill()

  // Expressive anime eyes (with natural blinking!)
  ctx.fillStyle = '#2d1c28'
  if (blinking) {
    ctx.fillRect(3, -49, 5, 1.8)
  } else {
    ctx.beginPath(); ctx.ellipse(5.5, -49, 2.4, 3.4, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(6.3, -50.2, 1.0, 0, Math.PI * 2); ctx.fill()
  }

  // Flowing chestnut bob hair + side ribbon bow
  ctx.fillStyle = '#3b242c'
  ctx.beginPath()
  ctx.arc(-1, -52, 14.5, Math.PI * 0.85, Math.PI * 2.08)
  ctx.lineTo(12, -49); ctx.lineTo(4, -55); ctx.lineTo(-6, -48); ctx.lineTo(-14, -40); ctx.closePath()
  ctx.fill()
  // Cute bow accent matching scarf
  ctx.fillStyle = '#f2587e'
  ctx.beginPath(); ctx.ellipse(-10, -59, 6, 4, -0.4, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(-4, -62, 5, 3.5, 0.4, 0, Math.PI * 2); ctx.fill()

  // Swinging sleeve arm holding warmth forward
  ctx.strokeStyle = '#ffe6d4'; ctx.lineWidth = 4.4
  ctx.beginPath(); ctx.moveTo(4, -33); ctx.lineTo(4 - stride * 0.7, -23); ctx.stroke()
  ctx.restore()
}

function drawEnvelope(letter, t) {
  const wx = tToWorldX(letter.t)
  const sx = worldXToScreen(wx)
  if (sx < -80 || sx > viewW + 80) return
  const found = state.foundIds.has(letter.id)
  const bob = Math.sin(t * 2.1 + letter.t * 45) * 6
  const sy = viewH * letter.yFrac + bob
  const hovered = Math.hypot(state.pointerX - sx, state.pointerY - sy) < 42

  // Auto-open proximity shimmer notice (still clickable anytime!)
  ctx.save(); ctx.translate(sx, sy); ctx.scale(hovered ? 1.15 : 1, hovered ? 1.15 : 1)
  if (!found) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 46)
    g.addColorStop(0, 'rgba(255, 234, 188, 0.85)'); g.addColorStop(1, 'rgba(255, 186, 142, 0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill()
  }
  ctx.fillStyle = found ? '#dfd0c2' : '#fffaf2'; ctx.strokeStyle = found ? '#b89e92' : '#e6cbbd'; ctx.lineWidth = 1.6
  ctx.beginPath(); ctx.roundRect(-24, -15, 48, 30, 4); ctx.fill(); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(-23, -14); ctx.lineTo(0, 2); ctx.lineTo(23, -14); ctx.stroke()
  ctx.fillStyle = found ? '#9f6f80' : '#d63358'; ctx.beginPath(); ctx.arc(0, 2, 7.5, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#ffeec6'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('♥', 0, 2.5)
  ctx.restore()
  envelopeHits.push({ letter, x: sx, y: sy })
}

function drawFlowersAndGrass(t, dusk, night) {
  const bladeCol = rgba(lerpRgb(lerpRgb([48, 134, 58], [58, 96, 62], dusk), [24, 64, 62], night))
  for (const g of GRASS) {
    const wx = tToWorldX(g.t)
    const sx = worldXToScreen(wx)
    if (sx < -24 || sx > viewW + 24) continue
    if (g.t > 0.65 && g.t < 0.79) continue
    const gy = groundYAtWorldX(wx) + 6
    const wind = Math.sin(t * 2.2 + g.t * 48 + g.phase) * 6 + state.windBoost * 16
    ctx.fillStyle = bladeCol
    ctx.beginPath()
    ctx.moveTo(sx - 3, gy + 8); ctx.quadraticCurveTo(sx + wind * 0.4, gy - g.h * 0.5, sx + g.lean + wind, gy - g.h); ctx.lineTo(sx + 3, gy + 8); ctx.closePath(); ctx.fill()
  }

  for (const f of FLOWERS) {
    const wx = tToWorldX(f.t)
    const sx = worldXToScreen(wx)
    if (sx < -24 || sx > viewW + 24) continue
    if (f.t > 0.65 && f.t < 0.79) continue
    const gy = groundYAtWorldX(wx) + 6
    const wind = Math.sin(t * 1.9 + f.t * 44 + f.phase) * 5 + state.windBoost * 12
    const hx = sx + wind
    const hy = gy - f.h
    ctx.strokeStyle = rgba(lerpRgb([46, 108, 56], [28, 60, 62], night)); ctx.lineWidth = 1.8
    ctx.beginPath(); ctx.moveTo(sx, gy + 4); ctx.quadraticCurveTo(sx + wind * 0.4, gy - f.h * 0.5, hx, hy); ctx.stroke()
    let col = '#ff6b42'
    if (f.t < 0.22) col = f.shade < 0.45 ? '#ea4834' : f.shade < 0.8 ? '#ffba38' : '#fff4d8'
    else if (f.t < 0.44) col = f.shade < 0.45 ? '#e8527a' : f.shade < 0.8 ? '#a482e6' : '#ffd2e4'
    else if (f.t < 0.64) col = f.shade < 0.5 ? '#ffb8d4' : f.shade < 0.85 ? '#fff2f6' : '#d6b4f8'
    else if (f.t < 0.82) col = f.shade < 0.5 ? '#82b4f8' : f.shade < 0.8 ? '#f4a8cc' : '#e6f0ff'
    else col = f.shade < 0.55 ? '#eef4ff' : f.shade < 0.82 ? '#c4b2ff' : '#ffe8a8'
    ctx.fillStyle = col
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + f.phase
      ctx.beginPath(); ctx.ellipse(hx + Math.cos(a) * f.r * 0.5, hy + Math.sin(a) * f.r * 0.5, f.r * 0.48, f.r * 0.34, a, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = f.t < 0.22 ? '#2e161a' : '#ffe28e'
    ctx.beginPath(); ctx.arc(hx, hy, f.r * 0.28, 0, Math.PI * 2); ctx.fill()
  }
}

function drawWindAndParticles(dt, t, night) {
  const nearest = SECRET_LETTERS.find((l) => !state.foundIds.has(l.id))
  if (nearest) {
    const targetX = worldXToScreen(tToWorldX(nearest.t))
    const dirSign = targetX >= worldXToScreen(player.worldX) ? 1 : -1
    const op = (0.16 + state.windBoost * 0.5)
    ctx.lineCap = 'round'
    for (const r of WIND_RIBBONS) {
      r.progress += dt * r.speed * (1 + state.windBoost * 1.8)
      if (r.progress > 1) r.progress -= 1
      const bx = lerp(dirSign > 0 ? -120 : viewW + 120, Math.max(80, Math.min(viewW - 80, targetX)), r.progress)
      const by = viewH * 0.46 + r.offsetY * 0.65
      ctx.strokeStyle = `rgba(255, 250, 236, ${op})`
      ctx.lineWidth = 1.6 + state.windBoost * 1.4
      ctx.beginPath(); ctx.moveTo(bx - dirSign * r.len, by); ctx.quadraticCurveTo(bx - dirSign * r.len * 0.5, by + Math.sin(t * 2 + r.offsetY) * 16, bx, by); ctx.stroke()
    }
  }

  for (const ff of FIREFLIES) {
    const sx = worldXToScreen(tToWorldX(ff.t)) + Math.sin(t * ff.speed + ff.phase) * 26
    if (sx < -30 || sx > viewW + 30) continue
    const sy = ff.yFrac * viewH + Math.cos(t * ff.speed + ff.phase) * 16
    const a = Math.max(0.18, night) * (0.2 + 0.8 * Math.pow(Math.max(0, Math.sin(t * 2 + ff.phase)), 2))
    const g = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, ff.r * 5)
    g.addColorStop(0, `rgba(255, 240, 172, ${a})`); g.addColorStop(1, 'rgba(255, 198, 92, 0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, ff.r * 5, 0, Math.PI * 2); ctx.fill()
  }

  const petalCols = ['#ffd6e4', '#fff0f5', '#f59cb8']
  for (const p of PETALS) {
    p.x += (p.vx + state.windBoost * 80) * dt / Math.max(viewW, 1)
    p.y += p.vy * dt / Math.max(viewH, 1)
    p.spin += p.vspin * dt
    if (p.x > 1.05) p.x = -0.05
    if (p.y > 1.05) p.y = -0.05
    ctx.save(); ctx.translate(p.x * viewW, p.y * viewH); ctx.rotate(p.spin)
    ctx.fillStyle = petalCols[p.colIdx]; ctx.globalAlpha = 0.85
    ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  }

  for (let i = PARTICLES.length - 1; i >= 0; i--) {
    const pt = PARTICLES[i]
    pt.age += dt
    if (pt.age >= pt.life) { PARTICLES.splice(i, 1); continue }
    pt.x += pt.vx * dt
    pt.y += pt.vy * dt
    pt.vy += 120 * dt
    ctx.globalAlpha = 1 - pt.age / pt.life
    ctx.fillStyle = pt.color
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (1 - pt.age / pt.life), 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 1
  }
}

// ---------- Main 60fps Game Loop ----------
let lastMs = performance.now()
function frame(now) {
  const dt = Math.min((now - lastMs) / 1000, 0.05)
  lastMs = now
  state.time += dt
  const t = state.time

  // Player run & jump physics with crisp Sonic-feel acceleration + platform collision
  const moveDir = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0)
  if (moveDir !== 0 && !letterModal.classList.contains('on') && !finaleModal.classList.contains('on')) {
    player.vx = lerp(player.vx, moveDir * 285, Math.min(1, dt * 11))
    player.facing = moveDir
    player.runPhase += dt * 14
  } else {
    player.vx = lerp(player.vx, 0, Math.min(1, dt * 10))
  }
  player.worldX = Math.max(80, Math.min(WORLD_LEN - 120, player.worldX + player.vx * dt))

  const prevY = player.yOffset
  player.vy -= 1420 * dt
  player.yOffset += player.vy * dt

  // Check one-way raised wooden platforms when falling downward
  let landed = false
  if (player.vy <= 0) {
    for (const pf of PLATFORMS) {
      const px = tToWorldX(pf.t)
      if (Math.abs(player.worldX - px) < pf.w * 0.5 && prevY >= pf.lift - 4 && player.yOffset <= pf.lift) {
        player.yOffset = pf.lift
        player.vy = 0
        landed = true
        break
      }
    }
  }
  if (!landed && player.yOffset <= 0) {
    if (!player.grounded && player.vy < -180) {
      player.squashX = 1.24; player.squashY = 0.78
      spawnDust(worldXToScreen(player.worldX), groundYAtWorldX(player.worldX), 7)
    }
    player.yOffset = 0
    player.vy = 0
    landed = true
  }
  player.grounded = landed
  if (landed) player.coyote = 0.1
  else player.coyote = Math.max(0, player.coyote - dt)
  player.squashX = lerp(player.squashX, 1, Math.min(1, dt * 12))
  player.squashY = lerp(player.squashY, 1, Math.min(1, dt * 12))

  // Smooth camera lead keeping the doll slightly left-of-center when walking right
  const desiredCam = Math.max(0, Math.min(WORLD_LEN - viewW + 120, player.worldX - viewW * 0.34))
  state.camX = lerp(state.camX, desiredCam, Math.min(1, dt * 6.5))
  state.windBoost = Math.max(0, state.windBoost - dt * 0.45)

  const p = progressNow()
  let tDusk = 0.22 + 0.76 * smoothstep(0.18, 0.56, p) * (1 - smoothstep(0.7, 0.88, p))
  let tNight = 0.04 + 0.96 * smoothstep(0.58, 0.9, p)
  if (state.skyMode === 'day') { tDusk = 0; tNight = 0 }
  if (state.skyMode === 'sunset') { tDusk = 0.95; tNight = 0.08 }
  if (state.skyMode === 'night') { tDusk = 0.14; tNight = 1 }
  state.dusk = lerp(state.dusk, tDusk, Math.min(1, dt * 2.4))
  state.night = lerp(state.night, tNight, Math.min(1, dt * 2.4))
  setNightLevel(state.night)

  for (const l of SECRET_LETTERS) {
    if (p > l.t + 0.065 && !state.foundIds.has(l.id)) state.skippedIds.add(l.id)
  }
  ARCHES.forEach((arch, idx) => {
    if (p >= arch.t && !state.passedArches.has(idx)) { state.passedArches.add(idx); playChime(idx + 3) }
  })
  if (p >= 0.96 && !state.finaleDismissed && !finaleModal.classList.contains('on') && !letterModal.classList.contains('on')) {
    openFinale()
  }

  envelopeHits = []
  lanternHits = []
  drawRetroSky(t, state.dusk, state.night)
  drawParallaxHills(state.dusk, state.night)
  for (const tree of TREES) {
    const wx = tToWorldX(tree.t)
    const sx = worldXToScreen(wx)
    if (sx > -220 && sx < viewW + 220) drawTree(tree, sx, groundYAtWorldX(wx), t, state.night)
  }
  drawWishingTree(t)
  for (const arch of ARCHES) {
    const wx = tToWorldX(arch.t)
    const sx = worldXToScreen(wx)
    if (sx > -200 && sx < viewW + 200) drawArch(arch, sx, groundYAtWorldX(wx), t, state.night)
  }
  drawTerrainAndEmbankment(t, state.dusk, state.night)
  drawPlatforms(state.night)
  for (const lan of LANTERNS) {
    const wx = tToWorldX(lan.t)
    const sx = worldXToScreen(wx)
    if (sx > -90 && sx < viewW + 90) drawStoneLantern(lan, sx, groundYAtWorldX(wx), t, state.night)
  }
  drawFlowersAndGrass(t, state.dusk, state.night)
  drawProps(t, state.night)
  for (const letter of SECRET_LETTERS) drawEnvelope(letter, t)
  drawDoll(dt, t)
  drawWindAndParticles(dt, t, state.night)

  updateHud()
  requestAnimationFrame(frame)
}

updateHud()
requestAnimationFrame(frame)
