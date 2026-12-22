// Themed botanical zones using the unused real-flower atlas (roses, peonies, tulips,
// ranunculus, marigolds, lotus, lavender, and mogra). Uses ONE instanced draw call
// with a crisp anti-halo alpha cutout so zero white sticker fringes ever appear.
import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { rng, heightAt, PATH } from '../world/terrain'
import { isInsidePond } from '../world/zones'
import { windUniforms, windGLSL } from '../shaders/wind'
import { FOG } from '../world/Landscape'
import { tod } from '../night/tod'
import { setHeads } from '../store'
import ATLAS from '../night/daynight-atlas.json'

// Zone-curated botanical palettes: [atlasName, minT, maxT, weight, [minSize, maxSize], lift]
const ZONE_SPECIES = [
  // Rose & Lavender Terrace (t = 0.24 .. 0.56)
  ['rose', 0.26, 0.55, 0.22, [0.30, 0.44], 0.18],
  ['peony', 0.27, 0.56, 0.20, [0.32, 0.46], 0.16],
  ['lavender', 0.24, 0.58, 0.28, [0.42, 0.60], 0.09],
  ['ranunculus', 0.26, 0.52, 0.18, [0.28, 0.42], 0.16],
  ['tulip', 0.24, 0.50, 0.16, [0.28, 0.42], 0.18],
  ['marigold', 0.30, 0.52, 0.12, [0.26, 0.38], 0.14],
  // Twilight Sakura & Iris Grove (t = 0.54 .. 0.80)
  ['mogra', 0.55, 0.80, 0.16, [0.28, 0.40], 0.16],
  ['peony', 0.54, 0.74, 0.14, [0.30, 0.44], 0.16],
  ['lavender', 0.52, 0.80, 0.26, [0.40, 0.58], 0.09],
  ['rose', 0.56, 0.72, 0.10, [0.26, 0.38], 0.16],
  // Moonlit Firefly & Lotus Glade (t = 0.76 .. 0.98)
  ['lotus', 0.76, 0.98, 0.26, [0.32, 0.46], 0.12],
  ['mogra', 0.78, 0.98, 0.22, [0.28, 0.42], 0.14],
  ['lavender', 0.76, 0.98, 0.18, [0.40, 0.56], 0.09],
  ['tulip', 0.78, 0.96, 0.10, [0.26, 0.40], 0.16],
  ['leaves', 0.26, 0.96, 0.08, [0.38, 0.56], -0.02],
]

export default function ZoneFlowers({ count = 640 }) {
  const tex = useLoader(THREE.TextureLoader, './night/daynight-atlas.png')

  const { mesh, heroHeads } = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    const R = rng(7331)

    const geometry = new THREE.InstancedBufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3))
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2))
    geometry.setIndex([0, 1, 2, 0, 2, 3])

    const iPos = new Float32Array(count * 4)
    const iDayRect = new Float32Array(count * 4)
    const iNightRect = new Float32Array(count * 4)
    const iMeta = new Float32Array(count * 4)
    const totalWeight = ZONE_SPECIES.reduce((acc, item) => acc + item[3], 0)
    const rectOf = (r) => [r.u0, 1 - r.v1, r.u1 - r.u0, r.v1 - r.v0]

    const tmpPt = new THREE.Vector3()
    const tmpTan = new THREE.Vector3()
    const heads = []
    let placed = 0

    // Step 1: Scatter zone-matched blooms along both sides of the winding path
    for (let tries = 0; placed < count && tries < count * 4; tries++) {
      let pick = R() * totalWeight
      let entry = ZONE_SPECIES[0]
      for (let idx = 0; idx < ZONE_SPECIES.length; idx++) {
        pick -= ZONE_SPECIES[idx][3]
        if (pick <= 0) {
          entry = ZONE_SPECIES[idx]
          break
        }
      }
      const [name, minT, maxT, , [minSize, maxSize], lift] = entry
      const atlasEntry = ATLAS[name]
      if (!atlasEntry) continue

      const tPos = minT + R() * (maxT - minT)
      PATH.getPointAt(tPos, tmpPt)
      PATH.getTangentAt(tPos, tmpTan)
      const side = (R() < 0.5 ? -1 : 1) * (1.05 + Math.pow(R(), 1.45) * 6.8)
      const worldX = tmpPt.x - tmpTan.z * side + (R() - 0.5) * 0.45
      const worldZ = tmpPt.z + tmpTan.x * side + (R() - 0.5) * 0.45
      if (isInsidePond(worldX, worldZ, 0.35)) continue

      const size = minSize + R() * (maxSize - minSize)
      const groundY = heightAt(worldX, worldZ) + lift * (0.65 + R() * 0.65)
      iPos.set([worldX, groundY, worldZ, size], placed * 4)
      iDayRect.set(rectOf(atlasEntry.day), placed * 4)
      iNightRect.set(rectOf(atlasEntry.night), placed * 4)
      iMeta.set([atlasEntry.aspect, R(), name === 'leaves' ? 0.4 : 1.0, R() < 0.5 ? -1 : 1], placed * 4)

      if (name !== 'leaves' && Math.abs(side) < 5.5 && heads.length < 180) {
        heads.push({ x: worldX, y: groundY + size * 0.55, z: worldZ, type: 'cosmos', s: 1 })
      }
      placed++
    }

    geometry.setAttribute('iPos', new THREE.InstancedBufferAttribute(iPos.slice(0, placed * 4), 4))
    geometry.setAttribute('iDayRect', new THREE.InstancedBufferAttribute(iDayRect.slice(0, placed * 4), 4))
    geometry.setAttribute('iNightRect', new THREE.InstancedBufferAttribute(iNightRect.slice(0, placed * 4), 4))
    geometry.setAttribute('iMeta', new THREE.InstancedBufferAttribute(iMeta.slice(0, placed * 4), 4))
    geometry.instanceCount = placed

    // Step 2: Single shader handles wind sway, camera-body parting, crisp cutout, and dusk->night bloom glow
    const material = new THREE.ShaderMaterial({
      transparent: false,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        ...windUniforms,
        uMap: { value: tex },
        uNight: tod.uNight,
        uDusk: tod.uDusk,
        uFog: { value: FOG.color },
      },
      vertexShader: /* glsl */ `
        ${windGLSL}
        uniform float uNight;
        attribute vec4 iPos, iDayRect, iNightRect, iMeta;
        varying vec2 vDayUv, vNightUv;
        varying float vBlend, vGlow, vDepth, vRand;
        void main() {
          // Delay transition to glowing night textures until real darkness falls
          vBlend = smoothstep(0.0, 1.0, (uNight - 0.50 - iMeta.y * 0.28) / 0.26);
          vGlow = iMeta.z;
          vRand = iMeta.y;
          float scale = iPos.w;
          vec3 root = iPos.xyz;
          vec3 toCam = cameraPosition - root;
          toCam.y = 0.0;
          toCam = normalize(toCam + vec3(0.0001, 0.0, 0.0));
          vec3 right = vec3(toCam.z, 0.0, -toCam.x);
          // Per-instance natural stem tilt + asymmetric width variation breaks clone silhouettes
          float roll = (iMeta.y - 0.5) * 0.34;
          float cs = cos(roll);
          float sn = sin(roll);
          float sx = position.x * iMeta.w * scale * iMeta.x * (0.84 + iMeta.y * 0.34);
          float sy = position.y * scale;
          vec3 worldPos = root + right * (sx * cs - sy * sn) + vec3(0.0, sx * sn + sy * cs, 0.0);
          worldPos.xz += windAt(root.xz, position.y, 0.12, uTime) + pointerPush(root.xz, position.y, 0.22);
          vDayUv = vec2(iDayRect.x + uv.x * iDayRect.z, iDayRect.y + uv.y * iDayRect.w);
          vNightUv = vec2(iNightRect.x + uv.x * iNightRect.z, iNightRect.y + uv.y * iNightRect.w);
          vec4 mv = viewMatrix * vec4(worldPos, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uNight, uDusk;
        uniform vec3 uFog;
        varying vec2 vDayUv, vNightUv;
        varying float vBlend, vGlow, vDepth, vRand;
        void main() {
          vec4 dayTex = texture2D(uMap, vDayUv);
          vec4 nightTex = texture2D(uMap, vNightUv);
          vec4 sampleMix = mix(dayTex, nightTex, vBlend);
          // Crisp anti-halo cutout (zero white sticker fringes without needing MSAA)
          if (sampleMix.a < 0.68) discard;
          float edgeMask = smoothstep(0.68, 0.94, sampleMix.a);
          // Warm golden-hour grade matched to OG PhotoFlowers (atlas.webp) so zero flowers look pasted on
          vec3 tintShift = mix(vec3(1.04, 0.95, 0.84), vec3(0.96, 0.96, 0.98), vRand);
          vec3 dayCol = dayTex.rgb * vec3(1.0, 0.93, 0.83) * tintShift * (0.86 + 0.18 * fract(vRand * 7.13)) * mix(1.0, 0.82, uDusk) * mix(0.84, 1.0, edgeMask);
          vec3 nightCol = nightTex.rgb * (1.0 + uNight * 0.92 * vGlow) * mix(0.86, 1.0, edgeMask);
          vec3 finalCol = mix(dayCol, nightCol, vBlend);
          float fogAmt = smoothstep(18.0, 230.0, vDepth);
          gl_FragColor = vec4(mix(finalCol, uFog, fogAmt), 1.0);
        }
      `,
    })

    const instMesh = new THREE.Mesh(geometry, material)
    instMesh.frustumCulled = false
    return { mesh: instMesh, heroHeads: heads }
  }, [tex, count])

  useEffect(() => {
    setHeads('zone', heroHeads)
    return () => setHeads('zone', [])
  }, [heroHeads])

  return <primitive object={mesh} />
}
