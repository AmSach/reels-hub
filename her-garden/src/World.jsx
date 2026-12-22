import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, DepthOfField } from '@react-three/postprocessing'
import { useRef, Suspense } from 'react'
import { Terrain, Grass, SpriteFlowers, LeafSprites, SpriteScale, Sky, Clouds, SUN, FOG } from './world/Landscape'
import { Pollen, DriftingPetals, LightRays } from './world/Atmosphere'
import PhotoFlowers from './garden/PhotoFlowers'
import ZoneFlowers from './garden/ZoneFlowers'
import ExtraPhotoFlora from './garden/ExtraPhotoFlora'
import HiddenLetters from './garden/HiddenLetters'
import GuidingWind from './world/GuidingWind'
import Butterflies from './creatures/Butterflies'
import Rabbits from './creatures/Rabbits'
import CameraDirector from './camera/CameraDirector'
import { windUniforms } from './shaders/wind'
import { live, useValley } from './store'
import { REEL, reel, tod, sm } from './night/tod'
import { NightGrade } from './night/NightGrade'
import Fireflies from './night/Fireflies'
import NightFlowers from './night/NightFlowers'
import FireflyHearts from './night/FireflyHearts'
import DayNightFlowers from './night/DayNightFlowers'
import RealGrass from './night/RealGrass'
import { ReelDriver, ReelCamera, updateOverlay } from './night/Reel'
import * as THREE from 'three'

const QUALITY = {
  low: { flowers: 0.36, grass: 44000, sprites: 64000, leaves: 48000, butterflies: 10, shadows: 1024, dof: false },
  medium: { flowers: 0.54, grass: 64000, sprites: 92000, leaves: 68000, butterflies: 14, shadows: 1024, dof: false },
  high: { flowers: 0.78, grass: 88000, sprites: 132000, leaves: 98000, butterflies: 18, shadows: 1024, dof: false },
}

const FOG_DAY = new THREE.Color('#e9c59a')
const FOG_DUSK = new THREE.Color('#cf887c')
const FOG_NIGHT = new THREE.Color('#141f3a')

function Clock() {
  const { scene } = useThree()
  const snappedRef = useRef(false)
  useFrame((_, dt) => {
    const safeDt = Math.min(dt, 0.05)
    live.time = REEL ? 40 + reel.t : live.time + safeDt
    windUniforms.uTime.value = live.time
    if (REEL) {
      updateOverlay(reel.t)
      return
    }
    // Live progressive biome sky: Morning Poppy Meadow -> Soft Sunset Terrace -> Serene Twilight Iris Grove -> Moonlit Firefly Glade
    const state = useValley.getState()
    const queryP = !snappedRef.current ? new URLSearchParams(window.location.search).get('p') : null
    const scrolled = queryP !== null ? Number(queryP) : state.scrolled
    const { skyMode } = state
    let targetDusk = sm(0.24, 0.46, scrolled) * (1 - sm(0.62, 0.80, scrolled)) * 0.80
    let targetNight = sm(0.64, 0.86, scrolled)
    let targetBloom = Math.max(0, (scrolled - 0.72) * 18.0)
    if (skyMode === 'day') { targetDusk = 0; targetNight = 0; targetBloom = 0 }
    if (skyMode === 'sunset') { targetDusk = 0.94; targetNight = 0.06; targetBloom = 0.5 }
    if (skyMode === 'night') { targetDusk = 0.0; targetNight = 1.0; targetBloom = 4.2 }
    // Snap immediately on first frame using URL ?p= directly so no race with CameraDirector useEffect
    const k = snappedRef.current ? 1 - Math.exp(-safeDt * 2.4) : 1.0
    snappedRef.current = true
    tod.uDusk.value = THREE.MathUtils.lerp(tod.uDusk.value, targetDusk, k)
    tod.uNight.value = THREE.MathUtils.lerp(tod.uNight.value, targetNight, k)
    tod.uBloomT.value = THREE.MathUtils.lerp(tod.uBloomT.value, targetBloom, k)
    FOG.color.copy(FOG_DAY).lerp(FOG_DUSK, tod.uDusk.value).lerp(FOG_NIGHT, tod.uNight.value)
    if (scene.fog) scene.fog.color.copy(FOG.color)
  }, -10)
  return null
}

const SUNSET_C = new THREE.Color('#ff7a4a'), MOON_C = new THREE.Color('#bcd0ff')
/** warm sun whose shadow frustum follows the camera (rabbits and butterflies cast soft shadows) */
function Sun({ mapSize }) {
  const light = useRef()
  useFrame(({ camera }) => {
    const l = light.current
    if (!l) return
    l.target.position.set(camera.position.x, camera.position.y - 1, camera.position.z - 6)
    l.position.copy(l.target.position).addScaledVector(SUN, 40)
    l.target.updateMatrixWorld()
    const n = tod.uNight.value, d = tod.uDusk.value
    l.intensity = 2.3 * (1 - 0.35 * d) * (1 - 0.25 * n)
    l.color.set('#ffb877').lerp(SUNSET_C, d).lerp(MOON_C, n)
  })
  return (
    <directionalLight
      ref={light} intensity={2.3} color="#ffb877" castShadow
      shadow-mapSize={[mapSize, mapSize]} shadow-bias={-0.0004} shadow-normalBias={0.02}
      shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-near={1} shadow-camera-far={90}
    />
  )
}

const FX = new URLSearchParams(window.location.search).get('fx') !== '0' // ?fx=0 turns off post effects (debugging)

export default function World({ quality = 'high' }) {
  const q = QUALITY[quality] || QUALITY.high
  return (
    <>
      <Clock />
      <SpriteScale />
      <fog attach="fog" args={[FOG.color, FOG.near, FOG.far]} />
      <hemisphereLight args={['#ffd9b4', '#4f6a2a', 1.05]} />
      <Sun mapSize={q.shadows} />
      <Sky />
      <Clouds />
      <Suspense fallback={null}><Terrain /></Suspense>
      <Grass count={REEL ? Math.round(q.grass * 0.5) : q.grass} />
      {REEL && !location.search.includes('nog') && <RealGrass />}
      <LeafSprites count={q.leaves} />
      <SpriteFlowers count={q.sprites} />
      {/* 4 distinct botanical biomes: poppies -> roses/peonies/lavender -> iris/sakura/wisteria -> moonlit glowing night garden */}
      <PhotoFlowers quality={quality} />
      {!REEL && <Suspense fallback={null}><ZoneFlowers count={620} /></Suspense>}
      {!REEL && <Suspense fallback={null}><ExtraPhotoFlora /></Suspense>}
      {!REEL && <HiddenLetters />}
      {!REEL && <GuidingWind />}
      {!REEL && <Rabbits />}
      {!location.search.includes('nob') && <Butterflies count={q.butterflies} />}
      <Pollen />
      <DriftingPetals />
      <LightRays />
      {REEL ? <><ReelDriver /><ReelCamera /></> : <CameraDirector />}
      {REEL && <DayNightFlowers />}
      <Suspense fallback={null}><NightFlowers count={REEL ? 520 : 420} from={REEL ? 0.185 : 0.78} to={REEL ? 0.4 : 0.99} allowBiolum={REEL} /></Suspense>
      <Fireflies count={REEL ? 1400 : 760} from={REEL ? 0.17 : 0.62} to={REEL ? 0.42 : 0.99} />
      {REEL && <FireflyHearts />}
      {FX && <EffectComposer multisampling={0}>
        {q.dof ? <DepthOfField worldFocusDistance={4.5} worldFocusRange={9} bokehScale={2.2} /> : <></>}
        <NightGrade />
        <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.25} intensity={0.28} radius={0.5} />
        <Vignette eskil={false} offset={0.35} darkness={0.42} />
      </EffectComposer>}
    </>
  )
}
