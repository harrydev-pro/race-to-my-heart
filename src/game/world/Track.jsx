import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { run, onRunEvent, obstacleX, obstacleY } from '../engine'
import Obstacle from '../obstacles/Obstacle'
import Collectible from '../collectibles/Collectible'
import Scenery from './Scenery'
import FinishLine from './FinishLine'
import { CHUNK } from '../constants'

function Chunk({ chunk, env }) {
  return (
    <>
      <group position={[0, 0, chunk.z0]}>
        <Scenery idx={chunk.idx} env={env} />
      </group>
      {chunk.obstacles.map((o) => (
        <Obstacle key={o.id} o={o} register={(el) => (o.obj = el)} />
      ))}
      {chunk.items.map((it) => (
        <Collectible key={it.id} it={it} register={(el) => (it.obj = el)} />
      ))}
      {chunk.finish && <FinishLine z={-run.cfg.length} />}
    </>
  )
}

export default function Track({ runKey, env }) {
  const [range, setRange] = useState(run.chunkRange)
  useEffect(() => onRunEvent((type, data) => type === 'chunks' && setRange([...data])), [])
  useEffect(() => setRange([...run.chunkRange]), [runKey])

  const chunks = useMemo(() => {
    const list = []
    for (let i = range[0]; i <= range[1]; i++) {
      const c = run.chunks.get(i)
      if (c) list.push(c)
    }
    return list
  }, [range, runKey])

  const extras = useMemo(() => [...run.extras], [runKey, range])
  const spin = useRef(0)
  useFrame((_, dt) => {
    spin.current += dt
    const t = run.t
    for (const ch of [...run.chunks.values(), { items: run.extras, obstacles: [] }]) {
      for (const it of ch.items) {
        const obj = it.obj
        if (!obj) continue
        if (it.collected) {
          if (it.missed) {
            obj.visible = false
            continue
          }
          const k = (t - it.collectT) / 0.35
          if (k >= 1) obj.visible = false
          else {
            obj.position.set(it.x + (run.x - it.x) * k * 0.5, it.y + k * 1.4, run.z - 0.5)
            obj.scale.setScalar(1 + k * 0.8)
            obj.rotation.y += dt * 20
          }
          continue
        }
        obj.position.set(it.x, it.y + Math.sin(spin.current * 3 + it.z) * 0.08, it.z)
        obj.rotation.y = it.kind === 'giant' || it.kind === 'letter' || it.kind === 'secret' ? Math.sin(spin.current) * 0.4 : spin.current * 2.4 + it.z * 0.3
        if (it.kind === 'butterfly') {
          obj.rotation.y = 0
          const wl = obj.getObjectByName('wingL')
          const wr = obj.getObjectByName('wingR')
          const f = Math.sin(spin.current * 16) * 0.9
          if (wl) wl.rotation.y = f
          if (wr) wr.rotation.y = -f
        }
      }
      for (const o of ch.obstacles) {
        const obj = o.obj
        if (!obj) continue
        if (o.kind === 'pot') {
          const x = obstacleX(o, t)
          obj.position.x = x
          const ball = obj.children[0]
          if (ball) ball.rotation.z = -x / 0.45
        } else if (o.kind === 'gate') {
          const bar = obj.getObjectByName('bar')
          if (bar) bar.position.y = obstacleY(o, t) + 0.2
        } else if (o.kind === 'fountain') {
          const s = obj.getObjectByName('spray')
          if (s) s.scale.y = 0.3 + Math.sin(t * 6 + o.phase) * 0.06
        }
      }
    }
  })

  return (
    <group>
      {/* scenery behind the start line, seen during the intro camera swing */}
      {[1, 2].map((i) => (
        <group key={'pre' + i} position={[0, 0, i * CHUNK]}>
          <Scenery idx={1000 + i} env={env} />
        </group>
      ))}
      {chunks.map((c) => (
        <Chunk key={`${runKey}-${c.idx}`} chunk={c} env={env} />
      ))}
      {extras.map((it) => (
        <Collectible key={`${runKey}-${it.id}`} it={it} register={(el) => (it.obj = el)} />
      ))}
    </group>
  )
}

export { CHUNK }
