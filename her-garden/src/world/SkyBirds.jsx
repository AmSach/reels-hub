// Graceful distant flock of gliding silhouetted birds crossing the sky (1 draw call).
// Fades gently away as blue hour and moonlit night arrive.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from './terrain'
import { tod } from '../night/tod'
import { windUniforms } from '../shaders/wind'

export default function SkyBirds({ count = 14 }) {
  const flockRef = useRef()
  const matRef = useRef()

  const { geometry, birdData } = useMemo(() => {
    // Simple symmetric 2-wing gull silhouette
    const base = new THREE.BufferGeometry()
    const verts = new Float32Array([
      // left wing
      0, 0, 0.16,
      -0.85, 0.12, -0.08,
      0, 0, -0.22,
      // right wing
      0, 0, 0.16,
      0, 0, -0.22,
      0.85, 0.12, -0.08,
    ])
    base.setAttribute('position', new THREE.BufferAttribute(verts, 3))
    base.computeVertexNormals()

    const R = rng(314)
    const data = Array.from({ length: count }, (_, idx) => ({
      angle: R() * Math.PI * 2,
      radius: 42 + R() * 58,
      height: 18 + R() * 18,
      speed: 0.045 + R() * 0.032,
      scale: 0.65 + R() * 0.5,
      flapPhase: idx * 0.8 + R() * 2,
    }))

    return { geometry: base, birdData: data }
  }, [count])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ camera }) => {
    if (!flockRef.current || !matRef.current) return
    const t = windUniforms.uTime.value
    const fade = Math.max(0, 1 - tod.uNight.value * 1.45)
    matRef.current.opacity = 0.72 * fade
    flockRef.current.visible = fade > 0.03
    if (!flockRef.current.visible) return

    birdData.forEach((b, idx) => {
      const ang = b.angle + t * b.speed
      const x = camera.position.x + Math.cos(ang) * b.radius
      const z = camera.position.z - 20 + Math.sin(ang) * b.radius
      const y = b.height + Math.sin(t * 0.6 + b.flapPhase) * 1.2
      const flap = 0.45 + Math.sin(t * 4.8 + b.flapPhase) * 0.42
      dummy.position.set(x, y, z)
      dummy.rotation.set(0, -ang, 0)
      dummy.scale.set(b.scale, b.scale * flap, b.scale)
      dummy.updateMatrix()
      flockRef.current.setMatrixAt(idx, dummy.matrix)
    })
    flockRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={flockRef} args={[geometry, null, count]} frustumCulled={false}>
      <meshBasicMaterial ref={matRef} color="#2c2430" transparent opacity={0.72} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}
