import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { run } from '../engine'

// Third-person chase camera with a short cinematic swing-in at the
// start of each run and a close-up when she reaches the finish.
export default function ChaseCamera() {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3())
  const pos = useRef(new THREE.Vector3())
  const shake = useRef(0)

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    let px, py, pz, lx, ly, lz
    if (!run.started) {
      // orbit from in front of her to behind during the countdown
      const k = THREE.MathUtils.clamp(1 - run.countdown / 3.2, 0, 1)
      const e = k * k * (3 - 2 * k)
      const a = Math.PI * (1 - e) // PI = in front, 0 = behind
      const r = 3.2 + 3 * e
      px = Math.sin(a) * 2.2 * (1 - e) + run.x * 0.6 * e
      pz = run.z + Math.cos(a) * r
      py = 1.6 + 1.5 * e
      lx = run.x
      ly = 1.25 - 0.05 * e
      lz = run.z - 6 * e
      pos.current.set(px, py, pz)
      look.current.set(lx, ly, lz)
    } else if (run.finished && run.speed < 4) {
      // close-up of her celebrating
      px = run.x + 1.2
      py = 1.7
      pz = run.z - 3.6
      lx = run.x
      ly = 1.2
      lz = run.z
      pos.current.lerp(new THREE.Vector3(px, py, pz), 1 - Math.exp(-dt * 2))
      look.current.lerp(new THREE.Vector3(lx, ly, lz), 1 - Math.exp(-dt * 3))
    } else {
      px = run.x * 0.65
      py = 3.0 + run.y * 0.35
      pz = run.z + 6.3
      lx = run.x * 0.85
      ly = 1.3 + run.y * 0.5
      lz = run.z - 6
      const k = 1 - Math.exp(-dt * 10)
      pos.current.x += (px - pos.current.x) * k
      pos.current.y += (py - pos.current.y) * (1 - Math.exp(-dt * 6))
      pos.current.z = pz
      look.current.set(lx, ly, lz)
    }
    if (run.stumbleT > 0.4) shake.current = 0.15
    shake.current *= 0.9
    camera.position.copy(pos.current)
    camera.position.x += (Math.random() - 0.5) * shake.current
    camera.position.y += (Math.random() - 0.5) * shake.current
    camera.lookAt(look.current)
    // a touch of speed FOV
    const fov = 62 + Math.min(10, Math.max(0, run.speed - 11) * 0.7)
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov += (fov - camera.fov) * 0.05
      camera.updateProjectionMatrix()
    }
  })
  return null
}
