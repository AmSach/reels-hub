// Varied photorealistic botanical sprite layers generated to match public/garden/atlas.webp:
//   - sakura_peony.jpg        (pink sakura branch + white garden peony)
//   - wisteria_delphinium.jpg (lavender wisteria raceme | cobalt blue delphinium stalk)
//   - lotus_daisy.jpg         (pink lotus + lily leaf | golden wildflower daisy cluster)
//   - rose_sweetpea.jpg       (apricot English rose | creamy sweet pea & lilac spray)
//   - iris_gypsophila.jpg     (violet bearded iris | blush cosmos & baby's breath clouds)
//
// Anti-repetition design:
//   - 9 distinct botanical silhouettes split into modest noise-clustered drifts (never skyline rows)
//   - Per-instance X-flip, stem tilt roll, asymmetric width stretch, brightness & warmth hue jitter
//   - Pure #000000 studio background key + feathered crop borders so zero sharp vertical cuts appear
import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { windUniforms, windGLSL } from '../shaders/wind'
import { rng, noise2, heightAt, PATH } from '../world/terrain'
import { SUN, FOG } from '../world/Landscape'

function buildExtraLayer({
  texture,
  count,
  minT,
  maxT,
  sizeRange,
  lift = -0.05,
  seed,
  uvRect = [0, 0, 1, 1],
  sideMin = 1.25,
  sideMax = 8.8,
  clusterFreq = 0.08,
  edgeFeather = 0.0,
}) {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const rand = rng(seed)

  const base = new THREE.PlaneGeometry(1, 1, 1, 2)
  base.translate(0, 0.5, 0)
  const geo = new THREE.InstancedBufferGeometry()
  geo.index = base.index
  geo.setAttribute('position', base.attributes.position)
  geo.setAttribute('uv', base.attributes.uv)

  const iPos = new Float32Array(count * 4)
  const iMeta = new Float32Array(count * 4) // bright, flipX, flex, seedVal
  const iJitter = new Float32Array(count * 4) // rollRad, widthStretch, hueShift, heightOffset
  const tmpPoint = new THREE.Vector3()
  const tmpTan = new THREE.Vector3()

  let placed = 0
  let tries = 0
  while (placed < count && tries < count * 18) {
    tries += 1
    const tPos = minT + rand() * (maxT - minT)
    PATH.getPointAt(tPos, tmpPoint)
    PATH.getTangentAt(tPos, tmpTan)
    const side = (rand() < 0.5 ? -1 : 1) * (sideMin + Math.pow(rand(), 1.28) * (sideMax - sideMin))
    const worldX = tmpPoint.x - tmpTan.z * side + (rand() - 0.5) * 0.55
    const worldZ = tmpPoint.z + tmpTan.x * side + (rand() - 0.5) * 0.55

    // Organic noise patchiness so each species appears in natural drifts rather than uniform clones
    const patch = noise2(worldX * clusterFreq + seed * 0.013, worldZ * clusterFreq - seed * 0.017)
    if (patch < 0.44 && rand() < 0.82) continue

    const scale = sizeRange[0] + rand() * (sizeRange[1] - sizeRange[0])
    iPos.set([worldX, heightAt(worldX, worldZ) + lift, worldZ, scale], placed * 4)
    iMeta.set([0.84 + rand() * 0.24, rand() < 0.5 ? -1 : 1, 0.12 + rand() * 0.09, rand()], placed * 4)
    iJitter.set([(rand() - 0.5) * 0.34, 0.84 + rand() * 0.32, (rand() - 0.5) * 2.0, (rand() - 0.5) * 0.06], placed * 4)
    placed += 1
  }

  geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(iPos.slice(0, placed * 4), 4))
  geo.setAttribute('iMeta', new THREE.InstancedBufferAttribute(iMeta.slice(0, placed * 4), 4))
  geo.setAttribute('iJitter', new THREE.InstancedBufferAttribute(iJitter.slice(0, placed * 4), 4))
  geo.instanceCount = placed

  const [u0, v0, uw, vh] = uvRect
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    uniforms: {
      ...windUniforms,
      uMap: { value: texture },
      uFog: { value: FOG.color },
      uSun: { value: SUN },
      uUvRect: { value: new THREE.Vector4(u0, v0, uw, vh) },
      uFeather: { value: edgeFeather },
    },
    vertexShader: /* glsl */ `
      ${windGLSL}
      attribute vec4 iPos;
      attribute vec4 iMeta;
      attribute vec4 iJitter;
      uniform vec3 uSun;
      uniform vec4 uUvRect;
      varying vec2 vLocalUv;
      varying vec2 vUv;
      varying float vBright;
      varying float vHue;
      varying float vFog;
      varying float vBack;
      void main() {
        vec3 root = iPos.xyz + vec3(0.0, iJitter.w, 0.0);
        float scale = iPos.w;
        vec3 toCam = normalize(vec3(cameraPosition.x - root.x, 0.0, cameraPosition.z - root.z) + vec3(0.0001, 0.0, 0.0));
        vec3 right = vec3(toCam.z, 0.0, -toCam.x);

        // Per-instance roll tilt and asymmetric aspect stretch break clone silhouettes
        float roll = iJitter.x;
        float cs = cos(roll);
        float sn = sin(roll);
        float sx = position.x * iMeta.y * scale * iJitter.y;
        float sy = position.y * scale;
        vec3 wp = root + right * (sx * cs - sy * sn) + vec3(0.0, sx * sn + sy * cs, 0.0);

        vec2 sway = windAt(root.xz, position.y, iMeta.z, uTime) + pointerPush(root.xz, position.y, iMeta.z * 2.0);
        wp.xz += sway;
        wp.y -= dot(sway, sway) * 0.35;

        vLocalUv = uv;
        vUv = vec2(uUvRect.x + uv.x * uUvRect.z, uUvRect.y + uv.y * uUvRect.w);
        vBright = iMeta.x;
        vHue = iJitter.z;
        vBack = pow(max(dot(normalize(wp - cameraPosition), normalize(uSun)), 0.0), 4.0) * position.y;
        vec4 mv = viewMatrix * vec4(wp, 1.0);
        vFog = smoothstep(18.0, 215.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uFog;
      uniform float uFeather;
      varying vec2 vLocalUv;
      varying vec2 vUv;
      varying float vBright;
      varying float vHue;
      varying float vFog;
      varying float vBack;
      void main() {
        // Feather horizontal sub-sheet crop edges to eliminate sharp vertical box cuts
        if (uFeather > 0.001) {
          if (vLocalUv.x < uFeather || vLocalUv.x > (1.0 - uFeather)) discard;
        }
        // Subtle bottom-stem fade avoids abrupt horizontal cut edges sitting above grass
        vec3 col = texture2D(uMap, vUv).rgb;
        float maxChan = max(col.r, max(col.g, col.b));
        float keyCutoff = 0.085 + (1.0 - smoothstep(0.0, 0.06, vLocalUv.y)) * 0.14;
        if (maxChan < keyCutoff) discard;

        // Subtle warm-golden to cool-rose botanical color drift between neighbors
        vec3 tint = mix(vec3(1.07, 0.96, 0.89), vec3(0.92, 0.98, 1.08), vHue * 0.5 + 0.5);
        vec3 lit = col * vBright * tint;
        lit += col * vec3(1.0, 0.82, 0.56) * vBack * 0.42;
        gl_FragColor = vec4(mix(lit, uFog, vFog), 1.0);
      }
    `,
  })

  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  return { mesh, geo, mat }
}

export default function ExtraPhotoFlora() {
  // Load all 5 studio botanical sheets in ONE parallel Suspense batch (zero cascading remounts!)
  const [sakuraTex, wisteriaTex, lotusDaisyTex, roseSweetpeaTex, irisGypsTex] = useLoader(
    THREE.TextureLoader,
    [
      './garden/extra/sakura_peony.jpg',
      './garden/extra/wisteria_delphinium.jpg',
      './garden/extra/lotus_daisy.jpg',
      './garden/extra/rose_sweetpea.jpg',
      './garden/extra/iris_gypsophila.jpg',
    ]
  )

  const layers = useMemo(() => {
    // 1. Golden wildflower daisy clusters (Zone 1-2 foreground)
    const daisies = buildExtraLayer({
      texture: lotusDaisyTex,
      count: 42,
      minT: 0.0,
      maxT: 0.48,
      sizeRange: [0.58, 0.92],
      lift: -0.05,
      seed: 5517,
      uvRect: [0.47, 0.0, 0.52, 0.88],
      sideMin: 1.15,
      sideMax: 8.2,
      clusterFreq: 0.09,
      edgeFeather: 0.03,
    })

    // 2. Apricot-and-blush English garden rose bush stems (Zone 1-3)
    const apricotRose = buildExtraLayer({
      texture: roseSweetpeaTex,
      count: 46,
      minT: 0.08,
      maxT: 0.68,
      sizeRange: [0.64, 1.05],
      lift: -0.04,
      seed: 2219,
      uvRect: [0.02, 0.0, 0.46, 0.98],
      sideMin: 1.25,
      sideMax: 8.5,
      clusterFreq: 0.085,
      edgeFeather: 0.02,
    })

    // 3. Creamy white sweet pea & pale lilac wispy spray (Zone 2-4)
    const sweetPea = buildExtraLayer({
      texture: roseSweetpeaTex,
      count: 48,
      minT: 0.16,
      maxT: 0.88,
      sizeRange: [0.68, 1.12],
      lift: -0.04,
      seed: 3341,
      uvRect: [0.51, 0.0, 0.47, 0.98],
      sideMin: 1.15,
      sideMax: 9.2,
      clusterFreq: 0.075,
      edgeFeather: 0.02,
    })

    // 4. Cobalt blue delphinium stalks (rare vertical accent pockets, never a fence)
    const delphinium = buildExtraLayer({
      texture: wisteriaTex,
      count: 26,
      minT: 0.18,
      maxT: 0.78,
      sizeRange: [0.76, 1.18],
      lift: -0.04,
      seed: 8821,
      uvRect: [0.52, 0.0, 0.46, 0.98],
      sideMin: 1.8,
      sideMax: 9.5,
      clusterFreq: 0.1,
      edgeFeather: 0.025,
    })

    // 5. Violet-and-gold bearded iris (Mid-walk pockets)
    const iris = buildExtraLayer({
      texture: irisGypsTex,
      count: 34,
      minT: 0.24,
      maxT: 0.84,
      sizeRange: [0.62, 0.98],
      lift: -0.04,
      seed: 7103,
      uvRect: [0.02, 0.0, 0.46, 0.98],
      sideMin: 1.25,
      sideMax: 8.6,
      clusterFreq: 0.09,
      edgeFeather: 0.02,
    })

    // 6. Blush cosmos + white baby's breath gypsophila clouds (airy soft filler across whole walk)
    const gypsophila = buildExtraLayer({
      texture: irisGypsTex,
      count: 52,
      minT: 0.04,
      maxT: 0.96,
      sizeRange: [0.68, 1.08],
      lift: -0.04,
      seed: 7749,
      uvRect: [0.50, 0.0, 0.49, 0.98],
      sideMin: 1.15,
      sideMax: 9.4,
      clusterFreq: 0.07,
      edgeFeather: 0.025,
    })

    // 7. Pink sakura & white peony accent bouquet (kept modest so it feels rare & special)
    const sakuraPeony = buildExtraLayer({
      texture: sakuraTex,
      count: 24,
      minT: 0.30,
      maxT: 0.92,
      sizeRange: [0.72, 1.12],
      lift: -0.03,
      seed: 4411,
      uvRect: [0.02, 0.02, 0.96, 0.96],
      sideMin: 2.0,
      sideMax: 9.8,
      clusterFreq: 0.11,
      edgeFeather: 0.02,
    })

    // 8. Rare low-hanging lavender wisteria accents off to the sides (NO repeating horizon picket fence!)
    const wisteria = buildExtraLayer({
      texture: wisteriaTex,
      count: 14,
      minT: 0.44,
      maxT: 0.88,
      sizeRange: [0.95, 1.42],
      lift: 0.18,
      seed: 9912,
      uvRect: [0.02, 0.0, 0.46, 0.98],
      sideMin: 3.4,
      sideMax: 10.6,
      clusterFreq: 0.13,
      edgeFeather: 0.03,
    })

    // 9. Proper-scale pink lotus clusters in 2-3 rare calm pockets (no oversized clones!)
    const lotus = buildExtraLayer({
      texture: lotusDaisyTex,
      count: 24,
      minT: 0.56,
      maxT: 0.90,
      sizeRange: [0.54, 0.80],
      lift: -0.06,
      seed: 6623,
      uvRect: [0.01, 0.0, 0.47, 0.88],
      sideMin: 1.55,
      sideMax: 8.6,
      clusterFreq: 0.12,
      edgeFeather: 0.04,
    })

    return [daisies, apricotRose, sweetPea, delphinium, iris, gypsophila, sakuraPeony, wisteria, lotus]
  }, [sakuraTex, wisteriaTex, lotusDaisyTex, roseSweetpeaTex, irisGypsTex])

  useEffect(() => {
    return () => {
      layers.forEach((layer) => {
        layer.geo.dispose()
        layer.mat.dispose()
      })
    }
  }, [layers])

  return (
    <group name="extra-photo-flora">
      {layers.map((layer, idx) => (
        <primitive key={idx} object={layer.mesh} />
      ))}
    </group>
  )
}
