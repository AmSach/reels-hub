import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as THREE from 'three'

// width × height of the bouquet that must stay in frame (world units)
const BOX_W = 8.6, BOX_H = 12.2
const target = new THREE.Vector3()
// dev only: ?m=0.4&az=0&el=10&ty=2 overrides the camera
const Q = new URLSearchParams(window.location.search)
const OVERRIDE = Q.has('m') ? Object.fromEntries(['m', 'az', 'el', 'ty'].filter((k) => Q.has(k)).map((k) => [k, Number(Q.get(k))])) : null

/** Places the camera from the timeline's cinematic parameters, and yields immediately to drag/zoom. */
export default function CameraRig({ cam, clock }) {
  const { camera, size, gl } = useThree()
  const controlsRef = useRef(null)
  const userControlRef = useRef(false)

  useEffect(() => {
    const el = gl.domElement
    const controls = new OrbitControls(camera, el)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enableZoom = true
    controls.enablePan = true
    controls.minDistance = 3
    controls.maxDistance = 45
    controls.target.copy(target)
    controlsRef.current = controls

    const unlock = () => {
      if (!userControlRef.current) {
        userControlRef.current = true
        controls.target.copy(target)
        controls.update()
      }
    }
    el.addEventListener('pointerdown', unlock, { passive: true })
    el.addEventListener('wheel', unlock, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', unlock)
      el.removeEventListener('wheel', unlock)
      controls.dispose()
    }
  }, [camera, gl])

  useFrame(() => {
    if (userControlRef.current) {
      controlsRef.current?.update()
      return
    }
    const aspect = size.width / size.height
    const tv = Math.tan((camera.fov * Math.PI) / 360)
    const fit = Math.max(BOX_H / (2 * tv), BOX_W / (2 * tv * aspect))
    let { m, az, el, ty } = cam
    if (OVERRIDE) ({ m, az, el, ty } = { m, az, el, ty, ...OVERRIDE })
    if (clock.t > 30) {
      const s = clock.t - 30
      az = 26 * Math.cos(s * 0.1)
      el = 7 + 3 * Math.sin(s * 0.13)
    }
    const d = fit * m
    const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180
    target.set(0, ty, -0.9)
    camera.position.set(target.x + d * Math.sin(a) * Math.cos(e), target.y + d * Math.sin(e), target.z + d * Math.cos(a) * Math.cos(e))
    camera.lookAt(target)
  })

  return null
}
