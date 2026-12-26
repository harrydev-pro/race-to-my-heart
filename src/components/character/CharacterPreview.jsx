import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import Elizabeth from '../../game/character/Elizabeth'
import { heartShape } from '../../game/world/assets'

function Turntable({ outfit, mode, spin }) {
  const g = useRef()
  const control = useRef({ mode, speed: 8 })
  control.current.mode = mode
  useFrame((_, dt) => {
    if (g.current && spin) g.current.rotation.y += dt * 0.5
  })
  return (
    <group ref={g} rotation={[0, Math.PI + 0.35, 0]}>
      <Elizabeth outfit={outfit} control={control} />
    </group>
  )
}

function Pedestal() {
  return (
    <group position={[0, -0.02, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.85, 48]} />
        <meshStandardMaterial color="#ffd6e5" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI]} position={[0, 0.005, 0]}>
        <shapeGeometry args={[heartShape(), 24]} />
        <meshBasicMaterial color="#ff8fb8" transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

// A small 3D stage showing Elizabeth, used in menus and the wardrobe.
export default function CharacterPreview({ outfit, mode = 'idle', spin = false, className = '' }) {
  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 30, position: [0, 1.15, 4.1] }} onCreated={({ camera }) => camera.lookAt(0, 0.95, 0)}>
        <hemisphereLight args={['#fff', '#ffc0d6', 1.1]} />
        <directionalLight position={[2, 4, 3]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#ffb3cf" />
        <Turntable outfit={outfit} mode={mode} spin={spin} />
        <Pedestal />
      </Canvas>
    </div>
  )
}
