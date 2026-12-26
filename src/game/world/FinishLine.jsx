import { useMemo } from 'react'
import * as THREE from 'three'
import { assets } from './assets'

function bannerTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 112
  const g = c.getContext('2d')
  g.fillStyle = '#ff5c8a'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#fff'
  g.font = 'bold 72px Poppins, Arial, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('♥  FINISH  ♥', c.width / 2, c.height / 2 + 4)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export default function FinishLine({ z }) {
  const A = assets()
  const M = A.mat
  const bannerMat = useMemo(() => new THREE.MeshStandardMaterial({ map: bannerTexture(), emissive: '#ff5c8a', emissiveIntensity: 0.25 }), [])
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={A.cylinder} material={M.white} position={[s * 3.9, 2.4, 0]} scale={[0.18, 4.8, 0.18]} castShadow />
      ))}
      <mesh geometry={A.plane} material={bannerMat} position={[0, 4.6, 0.05]} scale={[8.2, 0.9, 1]} />
      {Array.from({ length: 17 }).map((_, i) => (
        <mesh key={i} geometry={A.sphere} material={i % 2 ? M.red : M.white} position={[-4 + i * 0.5, 5.15, 0]} scale={0.18} />
      ))}
      <mesh geometry={A.plane} material={M.white} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[7.4, 0.5, 1]} />
    </group>
  )
}
