// Gentle zone-shifting weather & low-lying evening mist (1 draw call).
// Morning dandelion fluff in golden meadow -> rose blossom haze in grove -> silver mist over lotus pond & glade.
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rng, heightAt } from './terrain'
import { pointAlongPath } from './zones'
import { tod } from '../night/tod'
import { windUniforms } from '../shaders/wind'

export default function ZoneMist({ count = 180 }) {
  const { points, material } = useMemo(() => {
    const R = rng(5150)
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)

    const warmSeed = new THREE.Color('#fff1c7')
    const roseHaze = new THREE.Color('#ffd3e0')
    const silverMist = new THREE.Color('#b8d4ff')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const tPos = R()
      const side = (R() - 0.5) * 20
      const anchor = pointAlongPath(tPos, side, 0)
      const isMistZone = tPos > 0.58
      const y = heightAt(anchor.position.x, anchor.position.z) + (isMistZone ? 0.35 + R() * 1.6 : 0.7 + R() * 2.8)
      positions.set([anchor.position.x, y, anchor.position.z], i * 3)
      seeds.set([R(), isMistZone ? 1 : 0, 0.7 + R() * 1.4], i * 3)

      if (tPos < 0.35) tmp.copy(warmSeed)
      else if (tPos < 0.62) tmp.copy(roseHaze)
      else tmp.copy(silverMist)
      colors.set([tmp.r, tmp.g, tmp.b], i * 3)
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3))
    geometry.setAttribute('aCol', new THREE.BufferAttribute(colors, 3))

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: windUniforms.uTime,
        uNight: tod.uNight,
        uDusk: tod.uDusk,
        uPx: { value: Math.min(window.devicePixelRatio, 1.5) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime, uPx;
        attribute vec3 aSeed, aCol;
        varying vec3 vCol;
        varying float vAlpha;
        void main() {
          float t = uTime;
          vec3 p = position;
          p.x += sin(t * 0.25 + aSeed.x * 20.0) * 1.2;
          p.y += cos(t * 0.32 + aSeed.x * 16.0) * 0.28;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float dist = -mv.z;
          float baseSize = aSeed.y > 0.5 ? 28.0 : 4.2;
          gl_PointSize = clamp(baseSize * aSeed.z * uPx * 2.2 / max(dist * 0.14, 1.0), 1.0, 96.0);
          vCol = aCol;
          vAlpha = (aSeed.y > 0.5 ? 0.095 : 0.42) * smoothstep(55.0, 8.0, dist) * smoothstep(1.2, 4.0, dist);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uNight, uDusk;
        varying vec3 vCol;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float soft = smoothstep(0.5, 0.0, d);
          soft *= soft;
          float lum = 1.0 + max(uDusk * 0.25, uNight * 0.55);
          gl_FragColor = vec4(vCol * soft * vAlpha * lum, 1.0);
        }
      `,
    })

    const mesh = new THREE.Points(geometry, mat)
    mesh.frustumCulled = false
    return { points: mesh, material: mat }
  }, [count])

  useFrame(() => {
    material.uniforms.uNight.value = tod.uNight.value
    material.uniforms.uDusk.value = tod.uDusk.value
  })

  return <primitive object={points} />
}
