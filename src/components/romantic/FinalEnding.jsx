import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../../store/gameStore'
import Elizabeth from '../../game/character/Elizabeth'
import HeartKingdom from '../../scenes/HeartKingdom'
import { OUTFITS } from '../../data/outfits'
import { FINAL_MESSAGE, FINAL_TITLE_MESSAGE, FINAL_PHOTO, PLAYER_NAME, FROM_NAME } from '../../data/personal'
import { Button } from '../ui/UI'
import { playMusic } from '../../systems/audio'

// Cinematic final scene: she walks to the glowing heart, the camera
// moves in, petals fall and the final message appears.
function Cinematic({ outfit }) {
  const her = useRef()
  const control = useRef({ mode: 'walk', speed: 3 })
  const t0 = useRef(null)
  useFrame(({ camera, clock }) => {
    if (t0.current == null) t0.current = clock.elapsedTime
    const t = clock.elapsedTime - t0.current
    const walkEnd = 7
    const k = Math.min(1, t / walkEnd)
    const z = 10 - 8.6 * (1 - Math.pow(1 - k, 2))
    if (her.current) {
      her.current.position.set(0, 0, z)
      if (t > walkEnd) {
        control.current.mode = 'romantic'
        her.current.rotation.y += (-1.03 - her.current.rotation.y) * 0.03
      }
    }
    // camera: wide behind → close, front-side
    const c = THREE.MathUtils.smoothstep(t, 2, 12)
    camera.position.set(THREE.MathUtils.lerp(0.5, 2.6, c), THREE.MathUtils.lerp(2.8, 1.55, c), THREE.MathUtils.lerp(z + 7, -0.6, c))
    camera.lookAt(THREE.MathUtils.lerp(0, 0, c), THREE.MathUtils.lerp(1.8, 1.35, c), THREE.MathUtils.lerp(-3, z, c))
  })
  return (
    <group ref={her}>
      <Elizabeth outfit={outfit} control={control} />
    </group>
  )
}

export default function FinalEnding() {
  const save = useGame((s) => s.save)
  const go = useGame((s) => s.go)
  const updateSave = useGame((s) => s.updateSave)
  const outfit = OUTFITS.find((o) => o.id === save.outfit) || OUTFITS[0]
  const [lines, setLines] = useState(0)
  const [final, setFinal] = useState(false)

  useEffect(() => {
    playMusic('ending')
    updateSave((s) => (s.endingSeen = true))
  }, [])
  useEffect(() => {
    if (final) return
    if (lines >= FINAL_MESSAGE.length) {
      const t = setTimeout(() => setFinal(true), 4200)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setLines((l) => l + 1), lines === 0 ? 4500 : 3600)
    return () => clearTimeout(t)
  }, [lines, final])

  return (
    <div className="fixed inset-0 bg-rose-200" onClick={() => !final && (lines < FINAL_MESSAGE.length ? setLines(FINAL_MESSAGE.length) : setFinal(true))}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 50, position: [0, 3, 18] }}>
        <HeartKingdom />
        <Cinematic outfit={outfit} />
      </Canvas>

      {!final && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-gradient-to-t from-rose-950/70 via-rose-950/30 to-transparent px-6 pt-24 pb-12 text-center">
          {FINAL_MESSAGE.slice(Math.max(0, lines - 2), lines).map((l, i) => (
            <p key={l} className={`fade-up font-display max-w-xl text-white drop-shadow-lg ${i === 1 || lines === 1 ? 'text-2xl' : 'text-lg opacity-70'}`}>{l}</p>
          ))}
          <p className="mt-2 text-xs text-white/60">tap to continue</p>
        </div>
      )}

      {final && (
        <div className="absolute inset-0 overflow-y-auto bg-gradient-to-b from-rose-950/50 via-rose-900/50 to-rose-950/80 backdrop-blur-[2px]">
          <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-5 px-6 py-10 text-center">
            <h1 className="fade-up font-display text-4xl font-bold text-white drop-shadow-xl">RACE TO MY HEART <span className="heart-beat">❤️</span></h1>
            {FINAL_PHOTO && (
              <div className="fade-up rotate-[-2deg] rounded-sm bg-white p-3 pb-10 shadow-2xl" style={{ animationDelay: '0.4s' }}>
                <img src={FINAL_PHOTO} alt={PLAYER_NAME} className="h-72 w-56 object-cover sm:h-80 sm:w-64" />
                <p className="font-script mt-2 text-2xl text-rose-600">{PLAYER_NAME} ❤</p>
              </div>
            )}
            <div className="fade-up space-y-3" style={{ animationDelay: '0.9s' }}>
              {FINAL_TITLE_MESSAGE.map((l, i) => (
                <p key={i} className={`font-script text-white drop-shadow ${i === 1 ? 'text-5xl' : 'text-2xl leading-snug'}`}>{l}</p>
              ))}
              <p className="font-script text-xl text-pink-100">— {FROM_NAME}</p>
            </div>
            <div className="fade-up mt-4 flex w-full flex-col gap-2.5" style={{ animationDelay: '1.5s' }}>
              <Button onClick={() => go('chapters')}>↻ Replay the adventure</Button>
              <div className="grid grid-cols-2 gap-2.5">
                <Button variant="soft" onClick={() => go('gallery')}>📸 All memories</Button>
                <Button variant="soft" onClick={() => go('menu')}>⌂ Menu</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
