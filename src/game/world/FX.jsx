import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { onRunEvent, run } from '../engine'
import { assets } from './assets'

// Little heart sparkles when something is collected.
const MAX = 80
const COLORS = {
  heart: '#ff4f8b',
  golden: '#ffcf4a',
  memory: '#ffd1f0',
  giant: '#ff3d7f',
  rose: '#ff3355',
  letter: '#fff2c9',
  gift: '#ff8fc8',
  power: '#b388ff',
}

export default function FX() {
  const ref = useRef()
  const parts = useRef(Array.from({ length: MAX }, () => ({ life: 0 })))
  const next = useRef(0)
  const tmp = useRef({ m: new THREE.Matrix4(), c: new THREE.Color(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: new THREE.Vector3() })

  useEffect(
    () =>
      onRunEvent((type, it) => {
        if (type !== 'collect') return
        const n = it.kind === 'heart' ? 6 : 16
        for (let i = 0; i < n; i++) {
          const p = parts.current[next.current++ % MAX]
          p.life = 0.7
          p.x = run.x
          p.y = it.y
          p.z = run.z - 0.6
          p.vx = (Math.random() - 0.5) * 4
          p.vy = 1.5 + Math.random() * 3
          p.vz = (Math.random() - 0.5) * 3
          p.color = COLORS[it.kind] || '#ff4f8b'
          p.s = 0.08 + Math.random() * 0.08
        }
      }),
    [],
  )

  useFrame((_, dt) => {
    const mesh = ref.current
    if (!mesh) return
    const { m, c, q, s, p: pos } = tmp.current
    parts.current.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt
        p.vy -= 6 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt - run.speed * dt * 0.6
        const k = Math.max(0, p.life / 0.7)
        s.setScalar(p.s * k)
        pos.set(p.x, p.y, p.z)
        m.compose(pos, q, s)
        c.set(p.color)
        mesh.setColorAt(i, c)
      } else {
        s.setScalar(0)
        m.compose(pos.set(0, -100, 0), q, s)
      }
      mesh.setMatrixAt(i, m)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  const A = assets()
  return (
    <instancedMesh ref={ref} args={[A.heartGeo, undefined, MAX]} frustumCulled={false}>
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
