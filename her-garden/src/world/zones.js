// Single source of truth for the 5 themed zones, path geometry helpers,
// pond clearing bounds, and smooth sky/time-of-day mapping along the walk.
import * as THREE from 'three'
import { PATH, heightAt } from './terrain'
import { sm } from '../night/tod'

export const ZONES = [
  {
    id: 'poppy-meadow',
    name: 'Golden Poppy Meadow',
    subtitle: 'Sun-warmed poppies & morning breeze',
    from: 0.0,
    to: 0.22,
  },
  {
    id: 'rose-terrace',
    name: 'Rose & Lavender Terrace',
    subtitle: 'Peonies, roses, lavender & marigolds',
    from: 0.22,
    to: 0.44,
  },
  {
    id: 'blossom-grove',
    name: 'Sakura Blossom Grove',
    subtitle: 'Swaying petals beneath cedar arches',
    from: 0.44,
    to: 0.64,
  },
  {
    id: 'lotus-pond',
    name: 'Lotus Mirror Pond',
    subtitle: 'Quiet water & drifting dusk lanterns',
    from: 0.64,
    to: 0.82,
  },
  {
    id: 'firefly-glade',
    name: 'Moonlit Firefly Glade',
    subtitle: 'Fireflies beneath the wishing tree',
    from: 0.82,
    to: 1.01,
  },
]

export function zoneAt(progress) {
  const p = THREE.MathUtils.clamp(progress, 0, 1)
  return ZONES.find((zone) => p >= zone.from && p < zone.to) || ZONES[ZONES.length - 1]
}

// Shared helper to place landmarks, trees, ponds, and lanterns relative to the winding path.
const UP = new THREE.Vector3(0, 1, 0)
export function pointAlongPath(t, lateralOffset = 0, yLift = 0) {
  const clamped = THREE.MathUtils.clamp(t, 0.005, 0.995)
  const base = PATH.getPointAt(clamped)
  const tangent = PATH.getTangentAt(clamped).setY(0).normalize()
  const right = new THREE.Vector3().crossVectors(tangent, UP).normalize()
  const x = base.x + right.x * lateralOffset
  const z = base.z + right.z * lateralOffset
  const y = heightAt(x, z) + yLift
  return {
    position: new THREE.Vector3(x, y, z),
    tangent,
    right,
    yaw: Math.atan2(tangent.x, tangent.z),
  }
}

// Reflective Lotus Pond placed right beside the winding curve in Zone 4
// Compute max terrain height across the pond disc so ground roll never clips through water.
const pondAnchor = pointAlongPath(0.72, -5.6, 0)
const pondRadius = 4.6
let pondSurfaceY = pondAnchor.position.y
for (let i = 0; i < 12; i++) {
  const ang = (i / 12) * Math.PI * 2
  const sampleY = heightAt(
    pondAnchor.position.x + Math.cos(ang) * pondRadius,
    pondAnchor.position.z + Math.sin(ang) * pondRadius
  )
  if (sampleY > pondSurfaceY) pondSurfaceY = sampleY
}
export const LOTUS_POND = {
  x: pondAnchor.position.x,
  z: pondAnchor.position.z,
  y: pondSurfaceY + 0.06,
  radius: pondRadius,
}

export function isInsidePond(x, z, margin = 0.6) {
  const dx = x - LOTUS_POND.x
  const dz = z - LOTUS_POND.z
  const limit = LOTUS_POND.radius + margin
  return dx * dx + dz * dz < limit * limit
}

// Wishing Memory Tree crowning the end of the Moonlit Firefly Glade
const treeAnchor = pointAlongPath(0.968, 0.35, 0)
export const WISHING_TREE = {
  x: treeAnchor.position.x,
  z: treeAnchor.position.z,
  y: treeAnchor.position.y - 0.15,
  yaw: treeAnchor.yaw,
}

// Wooden Pergola / Torii Archway frames marking zone transitions
export const ARCH_T_VALUES = [0.22, 0.475, 0.825]

// Sky & lighting targets from walk progress (0..1) or user sky-mood override
export function skyStateAt(progress, skyMode = 'auto') {
  if (skyMode === 'day') {
    return { dusk: 0.0, night: 0.0, bloom: 0.0 }
  }
  if (skyMode === 'sunset') {
    return { dusk: 0.96, night: 0.08, bloom: 0.4 }
  }
  if (skyMode === 'night') {
    return { dusk: 0.15, night: 1.0, bloom: 4.0 }
  }
  // Auto progression: Ghibli / Shinkai twilight-to-moonlight palette from the very first step
  // Golden Poppy (warm peach twilight) -> Rose Terrace (apricot dusk) ->
  // Blossom Grove (deep magenta-indigo twilight) -> Lotus Pond (blue hour) -> Firefly Glade (moonlit night)
  const dusk = 0.24 + 0.72 * sm(0.18, 0.56, progress) * (1 - sm(0.72, 0.90, progress))
  const night = 0.05 + 0.95 * sm(0.60, 0.90, progress)
  const bloom = Math.max(0, (progress - 0.56) * 14.0)
  return { dusk, night, bloom }
}
