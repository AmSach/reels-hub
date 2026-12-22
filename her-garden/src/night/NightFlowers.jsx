import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { rng, heightAt, PATH } from '../world/terrain'
import { windUniforms, windGLSL } from '../shaders/wind'
import { tod } from './tod'
import ATLAS from './night-atlas.json'

// Natural botanical night species (no neon fantasy biolum flowers in interactive meadow)
const KINDS_INTERACTIVE = [
  ['moon_bud', 'moon_open_a', 0.25, 1.35, 0.26],
  ['moon_bud', 'moon_open_b', 0.25, 1.35, 0.24],
  ['brahma_bud', 'brahma_open', 0.27, 1.25, 0.18],
  ['raat_ki_rani', 'raat_ki_rani', 0.30, 1.15, 0.24],
  ['leaves', 'leaves', 0.34, 0.0, 0.08],
]
const KINDS_REEL = [
  ['moon_bud', 'moon_open_a', 0.3, 2.3, 0.16],
  ['moon_bud', 'moon_open_b', 0.3, 2.3, 0.14],
  ['brahma_bud', 'brahma_open', 0.36, 2.0, 0.15],
  ['biolum', 'biolum', 0.38, 6.5, 0.17],
  ['raat_ki_rani', 'raat_ki_rani', 0.42, 1.7, 0.2],
  ['leaves', 'leaves', 0.42, 0.0, 0.18],
]

/** the night garden: moonflowers and Brahma Kamal open from their buds only after real night falls */
export default function NightFlowers({ count = 520, from = 0.185, to = 0.4, allowBiolum = false }) {
  const tex = useLoader(THREE.TextureLoader, './night/night-atlas.png')
  const mesh = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const kinds = allowBiolum ? KINDS_REEL : KINDS_INTERACTIVE
    const R = rng(91), g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2))
    g.setIndex([0, 1, 2, 0, 2, 3])
    const iPos = new Float32Array(count * 4), iA = new Float32Array(count * 4), iB = new Float32Array(count * 4), iK = new Float32Array(count * 4)
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    const cum = []; let acc = 0; for (const k of kinds) { acc += k[4]; cum.push(acc) }
    const rect = (n) => { const r = ATLAS[n]; return [r.u0, 1 - r.v1, r.u1 - r.u0, r.v1 - r.v0] }   // texture is flipped vertically
    for (let i = 0; i < count; i++) {
      const pick = R() * acc; let k = 0; while (cum[k] < pick) k++
      const [closed, open, size, glow] = kinds[k]
      const u = from + R() * (to - from)
      PATH.getPointAt(u, a); PATH.getTangentAt(u, b)
      const side = (R() < 0.5 ? -1 : 1) * (allowBiolum ? 0.5 + Math.pow(R(), 1.7) * 5.5 : 1.05 + Math.pow(R(), 1.45) * 6.2)
      const x = a.x - b.z * side + (R() - 0.5) * 0.4, z = a.z + b.x * side + (R() - 0.5) * 0.4
      const leaves = closed === 'leaves'
      const h = leaves ? 0.04 + R() * 0.22 : 0.24 + R() * 0.48
      const s = size * (0.72 + R() * 0.42)
      iPos.set([x, heightAt(x, z) + h, z, s], i * 4)
      iA.set(rect(closed), i * 4); iB.set(rect(open), i * 4)
      iK.set([glow, R(), ATLAS[closed].aspect, ATLAS[open].aspect], i * 4)
    }
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(iPos, 4))
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 4))
    g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 4))
    g.setAttribute('iK', new THREE.InstancedBufferAttribute(iK, 4))
    g.instanceCount = count
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { ...windUniforms, uMap: { value: tex }, uNight: tod.uNight, uDusk: tod.uDusk, uBloomT: tod.uBloomT, uIsReel: { value: allowBiolum ? 1.0 : 0.0 } },
      vertexShader: /* glsl */ `${windGLSL}
        uniform float uNight, uBloomT;
        attribute vec4 iPos, iA, iB, iK;
        varying vec2 vA, vB; varying float vOpen, vGlow, vLight;
        void main(){
          // each flower opens at its own moment once night falls
          float o = smoothstep(0.0, 1.6, uBloomT - iK.y * 2.2);
          vOpen = o; vGlow = iK.x;
          float asp = mix(iK.z, iK.w, o);
          float s = iPos.w * mix(0.8, 1.0, o);
          vec3 root = iPos.xyz;
          // face the camera around the vertical axis (a standing card), sway in the wind
          vec3 toCam = cameraPosition - root; toCam.y = 0.0; toCam = normalize(toCam);
          vec3 right = vec3(toCam.z, 0.0, -toCam.x);
          vec3 p = root + right * position.x * s * asp + vec3(0.0, position.y * s - s * 0.5, 0.0);
          p.xz += windAt(root.xz, position.y, 0.12, uTime);
          vA = vec2(iA.x + uv.x * iA.z, iA.y + uv.y * iA.w);
          vB = vec2(iB.x + uv.x * iB.z, iB.y + uv.y * iB.w);
          vLight = 1.0;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; uniform float uNight, uDusk, uIsReel;
        varying vec2 vA, vB; varying float vOpen, vGlow, vLight;
        void main(){
          // Interactive mode hides night blooms strictly until true darkness arrives (never in sunset daylight)
          float minNight = mix(0.46, 0.08, uIsReel);
          if (uNight < minNight && (uIsReel < 0.5 || uDusk < 0.35)) discard;
          vec4 ca = texture2D(uMap, vA), cb = texture2D(uMap, vB);
          vec4 c = mix(ca, cb, vOpen);
          float alphaFloor = mix(0.48, 0.18, uIsReel);
          if (c.a < alphaFloor) discard;
          float dayFade = uIsReel > 0.5 ? smoothstep(0.05, 0.3, max(uNight, uDusk * 0.6)) : smoothstep(0.46, 0.80, uNight);
          vec3 col = c.rgb * mix(vec3(0.95, 0.96, 1.0), vec3(0.86, 0.82, 0.9), uDusk);
          // Soft natural moonlit luminosity (no harsh neon blowout)
          float glowScale = uIsReel > 0.5 ? vGlow : min(vGlow, 1.4);
          col *= 1.0 + uNight * glowScale * (0.28 + 0.55 * vOpen);
          gl_FragColor = vec4(col, c.a * dayFade);
        }`,
    })
    const o = new THREE.Mesh(g, m)
    o.frustumCulled = false
    return o
  }, [tex, count, from, to, allowBiolum])
  return <primitive object={mesh} />
}
