import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { assets } from './assets'
import { CHUNK } from '../constants'
import { BlossomScenery, CityScenery, KingdomScenery } from './ThemedScenery'

// Decorative Love Garden scenery for one chunk of track.
// Inspired by her photo: ixora hedges with red-orange flowers,
// white walls with dark grey pillars and a black & white kerb.

export function rand(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

const FLOWER_COLORS = ['#ff3d3d', '#ff6a3d', '#ff4f6d', '#ff8a3d', '#ffffff', '#ff6fa8'].map((c) => new THREE.Color(c))

export function Instanced({ geometry, material, items, castShadow }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    items.forEach((it, i) => {
      e.set(0, it.ry || 0, 0)
      q.setFromEuler(e)
      m.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(it.sx ?? it.s ?? 1, it.sy ?? it.s ?? 1, it.sz ?? it.s ?? 1))
      ref.current.setMatrixAt(i, m)
      if (it.color) ref.current.setColorAt(i, it.color)
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={castShadow} frustumCulled={false} />
}

function LoveGardenScenery({ idx }) {
  const A = assets()
  const data = useMemo(() => {
    const r = rand(idx * 9973 + 17)
    const flowers = []
    const pillars = []
    const caps = []
    const trunks = []
    const leaves = []
    for (const side of [-1, 1]) {
      for (let i = 0; i < 46; i++) {
        flowers.push({
          x: side * (5.0 + (r() - 0.5) * 1.1),
          y: 0.75 + r() * 0.5,
          z: -r() * CHUNK,
          s: 0.8 + r() * 0.7,
          color: FLOWER_COLORS[Math.floor(r() * (FLOWER_COLORS.length - 1))],
        })
      }
      for (let i = 0; i < 4; i++) {
        pillars.push({ x: side * 8.6, y: 0, z: -i * 7.5 })
        caps.push({ x: side * 8.6, y: 2.9, z: -i * 7.5, s: 0.9, sy: 0.2 })
      }
      for (let i = 0; i < 3; i++) {
        const x = side * (11 + r() * 6)
        const z = -r() * CHUNK
        const s = 0.9 + r() * 0.7
        trunks.push({ x, y: 0, z, s })
        leaves.push({ x, y: 0, z, s, ry: r() * 6 })
      }
    }
    return { flowers, pillars, caps, trunks, leaves, arch: idx % 4 === 2, lamp: idx % 2 === 0 }
  }, [idx])

  return (
    <group>
      {/* kerbs */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={A.box} material={A.mat.kerb} position={[s * 3.7, 0.12, -CHUNK / 2]} scale={[0.4, 0.24, CHUNK]} receiveShadow />
      ))}
      {/* hedges */}
      {[-1, 1].map((s) => (
        <mesh key={'h' + s} geometry={A.box} material={A.mat.hedge} position={[s * 5.0, 0.55, -CHUNK / 2]} scale={[1.3, 1.1, CHUNK]} castShadow receiveShadow />
      ))}
      <Instanced geometry={A.flower} material={A.mat.flower} items={data.flowers} />
      {/* walls & pillars */}
      {[-1, 1].map((s) => (
        <mesh key={'w' + s} geometry={A.box} material={A.mat.wall} position={[s * 8.7, 1.1, -CHUNK / 2]} scale={[0.4, 2.2, CHUNK]} receiveShadow />
      ))}
      <Instanced geometry={A.pillarGeo} material={A.mat.pillar} items={data.pillars} />
      <Instanced geometry={A.box} material={A.mat.cap} items={data.caps} />
      {/* trees */}
      <Instanced geometry={A.treeTrunk} material={A.mat.trunk} items={data.trunks} />
      <Instanced geometry={A.treeLeaves} material={A.mat.leaves} items={data.leaves} castShadow />
      {/* lamps */}
      {data.lamp &&
        [-1, 1].map((s) => (
          <group key={'l' + s} position={[s * 4.25, 0, -12]}>
            <mesh geometry={A.cylinder} material={A.mat.dark} position={[0, 1.4, 0]} scale={[0.06, 2.8, 0.06]} />
            <mesh geometry={A.sphere} material={A.mat.lamp} position={[0, 2.9, 0]} scale={0.2} />
          </group>
        ))}
      {/* rose arch over the path */}
      {data.arch && (
        <group position={[0, 0, -4]}>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={A.cylinder} material={A.mat.white} position={[s * 4.1, 2, 0]} scale={[0.12, 4, 0.12]} castShadow />
          ))}
          <mesh geometry={A.torus} material={A.mat.white} position={[0, 4, 0]} scale={[4.1, 2.2, 1.4]} />
          {Array.from({ length: 13 }).map((_, i) => {
            const a = (i / 12) * Math.PI
            return (
              <mesh key={i} geometry={A.sphere} material={i % 2 ? A.mat.rosePink : A.mat.red} position={[Math.cos(a) * 4.1, 4 + Math.sin(a) * 2.2, 0]} scale={0.22} />
            )
          })}
        </group>
      )}
    </group>
  )
}

// Picks the scenery for the current world.
export default function Scenery({ idx, env = 'Love Garden' }) {
  if (env === 'Blossom Valley') return <BlossomScenery idx={idx} />
  if (env === 'Moonlight City') return <CityScenery idx={idx} />
  if (env === 'Heart Kingdom') return <KingdomScenery idx={idx} />
  return <LoveGardenScenery idx={idx} />
}
