import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Environment from '../game/world/Environment'
import { assets } from '../game/world/assets'

// The final destination: a castle at sunset, a glowing heart and
// falling rose petals.
export default function HeartKingdom() {
  const A = assets()
  const heart = useRef()
  const halo = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (heart.current) {
      heart.current.position.y = 2.3 + Math.sin(t * 1.2) * 0.12
      heart.current.rotation.y = Math.sin(t * 0.6) * 0.3
      const s = 1.6 + Math.sin(t * 2.4) * 0.06
      heart.current.scale.setScalar(s)
    }
    if (halo.current) halo.current.material.opacity = 0.3 + Math.sin(t * 2.4) * 0.1
  })
  return (
    <>
      <Environment follow={() => 0} env="Heart Kingdom" />
      {/* glowing path */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} geometry={A.heartGeo} material={A.mat.memory} position={[i % 2 ? 1.6 : -1.6, 0.06, 12 - i * 1.6]} rotation={[-Math.PI / 2, 0, 0]} scale={0.25} />
      ))}
      {/* rose hedges */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={A.box} material={A.mat.hedge} position={[s * 3.4, 0.5, 4]} scale={[1, 1, 22]} />
          {Array.from({ length: 30 }).map((_, i) => (
            <mesh key={i} geometry={A.sphere} material={i % 3 ? A.mat.red : A.mat.rosePink} position={[s * (3.0 + (i % 3) * 0.3), 1.0 + (i % 2) * 0.1, 14 - i * 0.75]} scale={0.14} />
          ))}
        </group>
      ))}
      {/* pedestal & heart */}
      <mesh geometry={A.cylinder} material={A.mat.stone} position={[0, 0.4, -3]} scale={[1.1, 0.8, 1.1]} />
      <mesh geometry={A.cylinder} material={A.mat.gold} position={[0, 0.84, -3]} scale={[0.9, 0.08, 0.9]} />
      <group position={[0, 0, -3]}>
        <mesh ref={heart} geometry={A.heartGeo} material={A.mat.giant} />
        <mesh ref={halo} geometry={A.circle} material={A.mat.glow.clone()} position={[0, 2.3, -0.5]} scale={3.2} />
      </group>
      <Castle />
      <Petals />
    </>
  )
}

function Castle() {
  const A = assets()
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f3e6f0', roughness: 0.8 }), [])
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d6457a', roughness: 0.6 }), [])
  const cone = useMemo(() => new THREE.ConeGeometry(1, 1, 16), [])
  const towers = [[-9, 9, 1.8], [9, 9, 1.8], [-4.5, 13, 1.4], [4.5, 13, 1.4], [0, 17, 2.2]]
  return (
    <group position={[0, 0, -38]}>
      <mesh geometry={A.box} material={wall} position={[0, 4, 0]} scale={[18, 8, 4]} />
      {towers.map(([x, h, r], i) => (
        <group key={i} position={[x, 0, i === 4 ? -1 : 1]}>
          <mesh geometry={A.cylinder} material={wall} position={[0, h / 2, 0]} scale={[r, h, r]} />
          <mesh geometry={cone} material={roof} position={[0, h + r * 1.1, 0]} scale={[r * 1.25, r * 2.2, r * 1.25]} />
          <mesh geometry={A.heartGeo} material={A.mat.lamp} position={[0, h * 0.7, r + 0.05]} scale={0.6} />
        </group>
      ))}
      <mesh geometry={A.box} material={A.mat.lamp} position={[0, 2, 2.05]} scale={[2.6, 4, 0.1]} />
    </group>
  )
}

function Petals() {
  const A = assets()
  const ref = useRef()
  const N = 220
  const data = useMemo(() => Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 18, y: Math.random() * 14, z: (Math.random() - 0.5) * 24, s: 0.05 + Math.random() * 0.06, r: Math.random() * 6, v: 0.5 + Math.random() * 0.7 })), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ff6f9a', side: THREE.DoubleSide, roughness: 0.6 }), [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3(), p: new THREE.Vector3() }), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    data.forEach((d, i) => {
      d.y -= d.v * dt
      if (d.y < 0) d.y = 14
      tmp.e.set(t * d.v + d.r, t * 0.7 + d.r, 0)
      tmp.q.setFromEuler(tmp.e)
      tmp.p.set(d.x + Math.sin(t * 0.8 + d.r) * 0.6, d.y, d.z)
      tmp.s.set(d.s, d.s * 0.7, d.s)
      tmp.m.compose(tmp.p, tmp.q, tmp.s)
      ref.current.setMatrixAt(i, tmp.m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[A.circle, mat, N]} frustumCulled={false} />
}
