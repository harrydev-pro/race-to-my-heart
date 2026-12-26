import { useMemo } from 'react'
import { assets } from './assets'
import { themeAssets, billboardMaterial } from './themeAssets'
import { Instanced, rand } from './Scenery'
import { CHUNK } from '../constants'
import { CITY_BILLBOARDS, KINGDOM_BANNERS } from '../../data/messages'
import * as THREE from 'three'

// ── Blossom Valley: cherry trees, rivers, wooden rails, waterfalls ──
export function BlossomScenery({ idx }) {
  const A = assets()
  const T = themeAssets()
  const d = useMemo(() => {
    const r = rand(idx * 7717 + 3)
    const trunks = []
    const crowns = []
    const crowns2 = []
    const posts = []
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = s * (4.9 + r() * 0.6 + (i % 2) * 7)
        const z = -i * 7.5 - r() * 4
        const k = 0.8 + r() * 0.6
        trunks.push({ x, y: 0, z, s: k })
        ;(i % 2 ? crowns2 : crowns).push({ x, y: 0, z, s: k, ry: r() * 6 })
      }
      for (let i = 0; i < 10; i++) posts.push({ x: s * 3.85, y: 0.45, z: -i * 3, s: 1, sy: 1 })
    }
    return { trunks, crowns, crowns2, posts, fall: idx % 3 === 1 ? (idx % 2 ? 1 : -1) : 0, lantern: idx % 2 === 0 }
  }, [idx])
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={A.box} material={T.mat.rail} position={[s * 3.85, 0.85, -CHUNK / 2]} scale={[0.1, 0.08, CHUNK]} />
          <mesh geometry={A.box} material={T.mat.rail} position={[s * 3.85, 0.45, -CHUNK / 2]} scale={[0.08, 0.06, CHUNK]} />
          <mesh geometry={A.plane} material={T.mat.river} position={[s * 9.5, 0.03, -CHUNK / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[4, CHUNK, 1]} />
        </group>
      ))}
      <Instanced geometry={A.box} material={T.mat.rail} items={d.posts.map((p) => ({ ...p, s: 0.12, sy: 0.9 }))} />
      <Instanced geometry={A.treeTrunk} material={T.mat.darkTrunk} items={d.trunks} />
      <Instanced geometry={A.treeLeaves} material={T.mat.blossom} items={d.crowns} castShadow />
      <Instanced geometry={A.treeLeaves} material={T.mat.blossomDeep} items={d.crowns2} castShadow />
      {d.lantern &&
        [-1, 1].map((s) => (
          <group key={'l' + s} position={[s * 4.3, 0, -10]}>
            <mesh geometry={A.cylinder} material={T.mat.rail} position={[0, 1.2, 0]} scale={[0.05, 2.4, 0.05]} />
            <mesh geometry={A.heartGeo} material={T.mat.lanternPink} position={[0, 2.5, 0]} scale={0.32} />
          </group>
        ))}
      {d.fall !== 0 && (
        <group position={[d.fall * 24, 0, -15]}>
          <mesh geometry={A.box} material={T.mat.cliff} position={[0, 7, 0]} scale={[8, 14, 10]} />
          <mesh geometry={A.plane} material={T.mat.waterfall} position={[-d.fall * 4.05, 6.5, 0]} rotation={[0, d.fall * Math.PI / 2, 0]} scale={[4, 13, 1]} />
        </group>
      )}
    </group>
  )
}

// ── Moonlight City: lit towers, neon hearts, lamps, billboards ──
export function CityScenery({ idx }) {
  const A = assets()
  const T = themeAssets()
  const d = useMemo(() => {
    const r = rand(idx * 4241 + 11)
    const buildings = [[], [], []]
    for (const s of [-1, 1]) {
      let z = 0
      while (z > -CHUNK) {
        const w = 4 + r() * 4
        const h = 7 + r() * 22
        const k = Math.floor(r() * 3)
        buildings[k].push({ x: s * (10 + r() * 3), y: h / 2, z: z - w / 2, sx: 6, sy: h, sz: w - 0.4, h })
        z -= w
      }
    }
    const lamps = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => ({ x: s * 4.6, z: -5 - i * 10 })))
    return {
      buildings,
      lamps,
      billboard: idx % 2 === 0 ? { side: idx % 4 === 0 ? -1 : 1, text: CITY_BILLBOARDS[(idx / 2) % CITY_BILLBOARDS.length] } : null,
      neon: idx % 3 === 1 ? (idx % 2 ? 1 : -1) : 0,
    }
  }, [idx])
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={A.box} material={T.mat.sidewalk} position={[s * 5.6, 0.1, -CHUNK / 2]} scale={[3.6, 0.2, CHUNK]} receiveShadow />
      ))}
      {d.buildings.map((list, k) =>
        list.map((b, i) => (
          <mesh key={k + '-' + i} geometry={A.box} material={T.mat.building[k]} position={[b.x, b.y, b.z]} scale={[b.sx, b.sy, b.sz]} />
        )),
      )}
      {d.lamps.map((l, i) => (
        <group key={i} position={[l.x, 0, l.z]}>
          <mesh geometry={A.cylinder} material={T.mat.metal} position={[0, 1.7, 0]} scale={[0.07, 3.4, 0.07]} />
          <mesh geometry={A.sphere} material={T.mat.streetLamp} position={[0, 3.45, 0]} scale={0.22} />
        </group>
      ))}
      {d.billboard && (
        <group position={[d.billboard.side * 7.4, 0, -16]} rotation={[0, -d.billboard.side * 0.35, 0]}>
          <mesh geometry={A.cylinder} material={T.mat.metal} position={[0, 2.5, 0]} scale={[0.15, 5, 0.15]} />
          <mesh geometry={A.plane} material={billboardMaterial(d.billboard.text)} position={[0, 6.2, 0.1]} scale={[6, 3, 1]} />
        </group>
      )}
      {d.neon !== 0 && (
        <mesh geometry={A.heartGeo} material={idx % 2 ? T.mat.neonPink : T.mat.neonBlue} position={[d.neon * 7.1, 7, -8]} rotation={[0, d.neon * -Math.PI / 2, 0]} scale={1.6} />
      )}
    </group>
  )
}

// ── Heart Kingdom: castle walls, towers, rose bushes, glowing hearts ──
export function KingdomScenery({ idx }) {
  const A = assets()
  const T = themeAssets()
  const d = useMemo(() => {
    const r = rand(idx * 3301 + 5)
    const roses = []
    const merlons = []
    for (const s of [-1, 1]) {
      for (let i = 0; i < 40; i++)
        roses.push({ x: s * (4.7 + (r() - 0.5) * 1.0), y: 0.7 + r() * 0.45, z: -r() * CHUNK, s: 1 + r() * 0.6, color: new THREE.Color(r() < 0.6 ? '#d81b46' : r() < 0.5 ? '#ff6fa8' : '#ffffff') })
      for (let i = 0; i < 10; i++) merlons.push({ x: s * 8.6, y: 4.3, z: -1.5 - i * 3, sx: 0.7, sy: 0.6, sz: 1.4 })
    }
    return { roses, merlons, tower: idx % 2 === 0 ? (idx % 4 === 0 ? -1 : 1) : 0, banner: idx % 5 === 3 ? KINGDOM_BANNERS[idx % KINGDOM_BANNERS.length] : null }
  }, [idx])
  const cone = useMemo(() => new THREE.ConeGeometry(1, 1, 16), [])
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={A.box} material={A.mat.hedge} position={[s * 4.8, 0.5, -CHUNK / 2]} scale={[1.2, 1.0, CHUNK]} />
          <mesh geometry={A.box} material={T.mat.stone} position={[s * 8.6, 2, -CHUNK / 2]} scale={[0.8, 4, CHUNK]} />
          <mesh geometry={A.box} material={T.mat.gold} position={[s * 3.75, 0.08, -CHUNK / 2]} scale={[0.25, 0.16, CHUNK]} />
        </group>
      ))}
      <Instanced geometry={A.flower} material={A.mat.flower} items={d.roses} />
      <Instanced geometry={A.box} material={T.mat.stoneTop} items={d.merlons.map((m) => ({ ...m, s: 1, sy: 0.6 }))} />
      {[0, 1].map((i) => (
        <group key={i} position={[(i ? 1 : -1) * 4.3, 0, -7 - i * 15]}>
          <mesh geometry={A.cylinder} material={T.mat.gold} position={[0, 1.2, 0]} scale={[0.05, 2.4, 0.05]} />
          <mesh geometry={A.heartGeo} material={T.mat.glowHeart} position={[0, 2.6, 0]} scale={0.35} />
        </group>
      ))}
      {d.tower !== 0 && (
        <group position={[d.tower * 11, 0, -15]}>
          <mesh geometry={A.cylinder} material={T.mat.stone} position={[0, 6, 0]} scale={[2, 12, 2]} />
          <mesh geometry={cone} material={T.mat.roofPink} position={[0, 14.2, 0]} scale={[2.6, 4.5, 2.6]} />
          <mesh geometry={A.heartGeo} material={T.mat.glowHeart} position={[-d.tower * 2.05, 8, 0]} rotation={[0, -d.tower * Math.PI / 2, 0]} scale={0.8} />
          <mesh geometry={A.plane} material={T.mat.waterfall} position={[-d.tower * 2.1, 3, 3]} rotation={[0, -d.tower * Math.PI / 2, 0]} scale={[1.6, 6, 1]} />
        </group>
      )}
      {d.banner && (
        <group position={[0, 0, -20]}>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={A.cylinder} material={T.mat.gold} position={[s * 4.2, 2.8, 0]} scale={[0.12, 5.6, 0.12]} />
          ))}
          <mesh geometry={A.plane} material={billboardMaterial(d.banner, ['#e91e63', '#ffb300'])} position={[0, 5.2, 0]} scale={[8.2, 1.2, 1]} />
        </group>
      )}
    </group>
  )
}
