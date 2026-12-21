import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LETTER_NODES } from '../garden/HiddenLetters'
import { useValley } from '../store'

// Ghost of Tsushima style Guiding Wind:
// No map, no neon arrows, no UI directions.
// Delicate translucent wind ribbons sweep organically past the camera and curl
// directly toward the nearest undiscovered Easter-egg letter hidden in the meadow.

const STREAK_COUNT = 54
const SEGMENTS_PER_STREAK = 2 // line segment (head -> tail)

export default function GuidingWind() {
  const lineRef = useRef()
  const foundIds = useValley((state) => state.foundIds)
  const windPulse = useValley((state) => state.windPulse)
  const pulseBoostRef = useRef(0)
  const lastPulseRef = useRef(0)

  const streaks = useMemo(() => {
    return Array.from({ length: STREAK_COUNT }, () => ({
      offset: new THREE.Vector3(
        (Math.random() - 0.5) * 9.5,
        -0.8 + Math.random() * 2.8,
        (Math.random() - 0.5) * 6.5
      ),
      progress: Math.random(),
      speed: 0.24 + Math.random() * 0.26,
      length: 0.85 + Math.random() * 1.35,
      swirlPhase: Math.random() * Math.PI * 2,
      swirlAmp: 0.14 + Math.random() * 0.28,
    }))
  }, [])

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(STREAK_COUNT * SEGMENTS_PER_STREAK * 3)
    const colors = new Float32Array(STREAK_COUNT * SEGMENTS_PER_STREAK * 3)

    // Head is bright pearl-gold, tail fades smoothly to soft mist
    for (let i = 0; i < STREAK_COUNT; i++) {
      const base = i * 6
      // tail (dimmer)
      colors[base] = 0.82
      colors[base + 1] = 0.88
      colors[base + 2] = 0.86
      // head (bright warm white)
      colors[base + 3] = 1.0
      colors[base + 4] = 0.96
      colors[base + 5] = 0.86
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    return { geometry: geo, material: mat }
  }, [])

  const tmpDir = useMemo(() => new THREE.Vector3(), [])
  const tmpRight = useMemo(() => new THREE.Vector3(), [])
  const tmpUp = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const tmpStart = useMemo(() => new THREE.Vector3(), [])
  const tmpEnd = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera, clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const t = clock.elapsedTime

    // Trigger a stronger gust when the user calls the wind
    if (windPulse !== lastPulseRef.current) {
      lastPulseRef.current = windPulse
      pulseBoostRef.current = 1.0
    }
    pulseBoostRef.current = Math.max(0, pulseBoostRef.current - dt * 0.42)

    // Pick the nearest undiscovered secret letter
    let nearest = null
    let bestDistSq = Infinity
    for (const node of LETTER_NODES) {
      if (foundIds.includes(node.id)) continue
      const distSq = camera.position.distanceToSquared(node.position)
      if (distSq < bestDistSq) {
        bestDistSq = distSq
        nearest = node
      }
    }

    // If all 12 are found, let a gentle breeze drift forward peacefully
    if (nearest) {
      tmpDir.subVectors(nearest.position, camera.position).normalize()
    } else {
      camera.getWorldDirection(tmpDir)
    }

    tmpRight.crossVectors(tmpDir, tmpUp)
    if (tmpRight.lengthSq() < 0.001) tmpRight.set(1, 0, 0)
    tmpRight.normalize()

    const boost = pulseBoostRef.current
    const span = 11.0 + boost * 5.0
    const posAttr = geometry.attributes.position
    const arr = posAttr.array

    for (let i = 0; i < STREAK_COUNT; i++) {
      const s = streaks[i]
      s.progress += dt * s.speed * (1 + boost * 1.9)
      if (s.progress > 1) s.progress -= 1

      const travel = s.progress * span
      const wave = Math.sin(t * 2.1 + s.swirlPhase + s.progress * 6.0) * s.swirlAmp
      const lift = Math.cos(t * 1.4 + s.swirlPhase + s.progress * 4.5) * 0.18

      // Center each ribbon stream around the camera, curving out toward the nearest letter
      tmpStart.copy(camera.position)
        .addScaledVector(tmpRight, s.offset.x * (0.45 + 0.55 * (1 - s.progress)) + wave)
        .addScaledVector(tmpUp, s.offset.y * 0.45 + lift - 0.15)
        .addScaledVector(tmpDir, travel - 1.5)

      const tailLen = s.length * (1 + boost * 1.35)
      tmpEnd.copy(tmpStart).addScaledVector(tmpDir, tailLen)

      const base = i * 6
      arr[base] = tmpStart.x
      arr[base + 1] = tmpStart.y
      arr[base + 2] = tmpStart.z
      arr[base + 3] = tmpEnd.x
      arr[base + 4] = tmpEnd.y
      arr[base + 5] = tmpEnd.z
    }

    posAttr.needsUpdate = true
    material.opacity = nearest
      ? 0.24 + 0.18 * Math.sin(t * 0.9) * 0.5 + boost * 0.44
      : 0.12 + boost * 0.22
  })

  return <lineSegments ref={lineRef} geometry={geometry} material={material} frustumCulled={false} />
}
