import { assets } from '../world/assets'
import { POWERUPS } from '../constants'
import * as THREE from 'three'

const butterflyMat = new THREE.MeshStandardMaterial({ color: '#b388ff', emissive: '#8c5cff', emissiveIntensity: 0.9, side: THREE.DoubleSide })
const secretMat = new THREE.MeshBasicMaterial({ color: '#c6ffdd', transparent: true, opacity: 0.75, side: THREE.DoubleSide })
const powerMats = {}
function powerMat(kind) {
  if (!powerMats[kind]) {
    const c = POWERUPS[kind].color
    powerMats[kind] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, transparent: true, opacity: 0.55, roughness: 0.1 })
  }
  return powerMats[kind]
}

export default function Collectible({ it, register }) {
  const A = assets()
  const M = A.mat
  let body
  switch (it.kind) {
    case 'heart':
      body = <mesh geometry={A.heartGeo} material={M.heart} scale={0.42} castShadow />
      break
    case 'golden':
      body = (
        <>
          <mesh geometry={A.heartGeo} material={M.golden} scale={0.55} castShadow />
          <mesh geometry={A.circle} material={M.glow} scale={0.6} position={[0, 0, -0.1]} />
        </>
      )
      break
    case 'memory':
      body = (
        <>
          <mesh geometry={A.heartGeo} material={M.memory} scale={0.7} />
          <mesh name="ring" geometry={A.torus} material={M.gold} scale={0.65} />
          <mesh geometry={A.circle} material={M.glow} scale={1.0} position={[0, 0, -0.15]} />
        </>
      )
      break
    case 'giant':
      body = (
        <>
          <mesh geometry={A.heartGeo} material={M.giant} scale={2.2} />
          <mesh geometry={A.circle} material={M.glow} scale={2.6} position={[0, 0, -0.4]} />
        </>
      )
      break
    case 'rose':
      body = (
        <group scale={1.2}>
          <mesh geometry={A.cylinder} material={M.stem} position={[0, -0.25, 0]} scale={[0.025, 0.5, 0.025]} />
          <mesh geometry={A.sphere} material={M.red} position={[0, 0.05, 0]} scale={[0.14, 0.12, 0.14]} />
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} geometry={A.sphere} material={M.red} position={[Math.cos(i * 1.25) * 0.09, 0.02, Math.sin(i * 1.25) * 0.09]} scale={[0.09, 0.1, 0.05]} rotation={[0, -i * 1.25, 0]} />
          ))}
          <mesh geometry={A.sphere} material={M.stem} position={[0.08, -0.25, 0]} scale={[0.08, 0.03, 0.04]} rotation={[0, 0, 0.5]} />
          <mesh geometry={A.circle} material={M.glow} scale={0.4} position={[0, 0, -0.1]} />
        </group>
      )
      break
    case 'butterfly':
      body = (
        <group scale={0.55}>
          <mesh name="wingL" geometry={A.circle} material={butterflyMat} position={[-0.45, 0, 0]} scale={[0.5, 0.7, 1]} />
          <mesh name="wingR" geometry={A.circle} material={butterflyMat} position={[0.45, 0, 0]} scale={[0.5, 0.7, 1]} />
          <mesh geometry={A.cylinder} material={M.trunk} scale={[0.05, 0.6, 0.05]} />
          <mesh geometry={A.circle} material={M.glow} scale={1.3} position={[0, 0, -0.1]} />
        </group>
      )
      break
    case 'secret':
      body = (
        <group>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={A.cylinder} material={M.stem} position={[s * 0.55, 0, 0]} scale={[0.07, 1.6, 0.07]} />
          ))}
          <mesh geometry={A.torus} material={M.stem} position={[0, 0.8, 0]} scale={[0.55, 0.45, 0.9]} />
          <mesh geometry={A.circle} material={secretMat} position={[0, 0.1, 0]} scale={[0.5, 0.85, 1]} />
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} geometry={A.sphere} material={i % 2 ? M.rosePink : M.red} position={[Math.cos((i / 4) * Math.PI) * 0.55, 0.8 + Math.sin((i / 4) * Math.PI) * 0.45, 0.05]} scale={0.09} />
          ))}
        </group>
      )
      break
    case 'lastRose':
      body = (
        <group scale={1.7}>
          <mesh geometry={A.cylinder} material={M.stem} position={[0, -0.25, 0]} scale={[0.025, 0.5, 0.025]} />
          <mesh geometry={A.sphere} material={M.golden} position={[0, 0.05, 0]} scale={[0.14, 0.12, 0.14]} />
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} geometry={A.sphere} material={M.red} position={[Math.cos(i * 1.25) * 0.09, 0.02, Math.sin(i * 1.25) * 0.09]} scale={[0.09, 0.1, 0.05]} rotation={[0, -i * 1.25, 0]} />
          ))}
          <mesh geometry={A.circle} material={M.glow} scale={0.6} position={[0, 0, -0.1]} />
        </group>
      )
      break
    case 'letter':
      body = (
        <>
          <mesh geometry={A.box} material={M.envelope} scale={[0.7, 0.46, 0.05]} castShadow />
          <mesh geometry={A.box} material={M.envelope} position={[0, 0.08, 0.03]} rotation={[0, 0, Math.PI / 4]} scale={[0.4, 0.4, 0.02]} />
          <mesh geometry={A.heartGeo} material={M.red} position={[0, 0.02, 0.06]} scale={0.12} />
          <mesh geometry={A.circle} material={M.glow} scale={0.75} position={[0, 0, -0.1]} />
        </>
      )
      break
    case 'gift':
      body = (
        <>
          <mesh geometry={A.box} material={M.giftBox} scale={0.6} castShadow />
          <mesh geometry={A.box} material={M.gold} scale={[0.62, 0.62, 0.12]} />
          <mesh geometry={A.box} material={M.gold} scale={[0.12, 0.62, 0.62]} />
          <mesh geometry={A.torus} material={M.gold} position={[0, 0.36, 0]} scale={0.13} />
          <mesh geometry={A.circle} material={M.glow} scale={0.8} position={[0, 0, -0.4]} />
        </>
      )
      break
    case 'power':
      body = (
        <>
          <mesh geometry={A.sphere} material={powerMat(it.power)} scale={0.45} />
          <mesh geometry={A.heartGeo} material={M.memory} scale={0.3} />
        </>
      )
      break
    default:
      return null
  }
  return (
    <group ref={register} position={[it.x, it.y, it.z]}>
      {body}
    </group>
  )
}
