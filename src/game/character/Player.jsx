import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { run } from '../engine'
import Elizabeth from './Elizabeth'
import { assets } from '../world/assets'

// Elizabeth driven by the run engine.
export default function Player({ outfit }) {
  const group = useRef()
  const shield = useRef()
  const control = useRef({ mode: 'idle', speed: 0, lean: 0, vy: 0 })
  const A = assets()

  useFrame(({ clock }) => {
    const c = control.current
    c.mode = run.mode
    c.speed = run.speed
    c.lean = run.lean
    c.vy = run.vy
    if (!group.current) return
    group.current.position.set(run.x, run.y, run.z)
    // face away from the camera (running toward -z); turn to camera on victory
    const targetRot = run.finished && run.speed < 0.5 ? Math.PI : 0
    group.current.rotation.y += (targetRot - group.current.rotation.y) * 0.06
    // blink while invulnerable after a stumble
    group.current.visible = !(run.invulnT > 0 && !run.finished && Math.floor(clock.elapsedTime * 14) % 2 === 0)
    if (shield.current) {
      shield.current.visible = !!run.powers.shield
      shield.current.rotation.y = clock.elapsedTime * 2
    }
  })

  return (
    <group ref={group}>
      <Elizabeth outfit={outfit} control={control} />
      <mesh ref={shield} geometry={A.sphere} position={[0, 0.9, 0]} scale={[0.75, 1.05, 0.75]} visible={false}>
        <meshStandardMaterial color="#9fd3ff" emissive="#64b5f6" emissiveIntensity={0.5} transparent opacity={0.25} depthWrite={false} />
      </mesh>
    </group>
  )
}
