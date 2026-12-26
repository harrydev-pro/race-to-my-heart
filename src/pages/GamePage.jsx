import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../store/gameStore'
import { run, startRun, stopRun, update, onRunEvent, summary } from '../game/engine'
import Player from '../game/character/Player'
import ChaseCamera from '../game/camera/ChaseCamera'
import LoveGarden from '../scenes/LoveGarden'
import BlossomValley from '../scenes/BlossomValley'
import MoonlightCity from '../scenes/MoonlightCity'
import HeartKingdomRun from '../scenes/HeartKingdomRun'

const WORLDS = { 'Love Garden': LoveGarden, 'Blossom Valley': BlossomValley, 'Moonlight City': MoonlightCity, 'Heart Kingdom': HeartKingdomRun }
import HUD from '../components/hud/HUD'
import PauseMenu from '../components/menus/PauseMenu'
import { useControls } from '../hooks/useControls'
import { OUTFITS } from '../data/outfits'
import { CHAPTERS } from '../data/chapters'
import { processRun } from '../systems/rewardManager'
import { sfx, playMusic } from '../systems/audio'

function Runner() {
  const paused = useGame((s) => s.paused)
  const setHud = useGame((s) => s.setHud)
  const acc = useRef(0)
  const stepT = useRef(0)
  useFrame((_, dt) => {
    if (paused) return
    update(dt)
    if (run.started && run.mode === 'run' && !run.finished) {
      stepT.current -= dt
      if (stepT.current <= 0) {
        sfx('step')
        stepT.current = 3.6 / (6 + run.speed * 0.42)
      }
    }
    acc.current += dt
    if (acc.current > 0.1) {
      acc.current = 0
      setHud({
        hearts: run.hearts,
        distance: Math.max(0, Math.round(-run.z)),
        progress: run.cfg.length ? Math.min(1, -run.z / run.cfg.length) : null,
        lives: run.lives,
        powers: { ...run.powers },
        timeLeft: run.timeLeft,
        countdown: run.countdown,
        started: run.started,
        streak: run.streak,
      })
    }
  })
  return null
}

const OBJECTIVES = {
  story: 'Follow the trail of hearts to the finish',
  1: 'Follow the trail of hearts to the finish',
  2: 'Follow the hearts through Blossom Valley',
  3: 'Run through the city lights',
  4: 'Reach the heart of the kingdom',
  endless: 'Run as far as you can',
  hunt: 'Collect as many hearts as you can in 60 s',
  free: 'Relax and enjoy the garden',
}

export default function GamePage() {
  const runMode = useGame((s) => s.runMode)
  const save = useGame((s) => s.save)
  const paused = useGame((s) => s.paused)
  const setPaused = useGame((s) => s.setPaused)
  const toast = useGame((s) => s.toast)
  const go = useGame((s) => s.go)
  const updateSave = useGame((s) => s.updateSave)
  const setResult = useGame((s) => s.setResult)
  const outfit = OUTFITS.find((o) => o.id === save.outfit) || OUTFITS[0]
  // drops resolution & shadows automatically if the device struggles
  const [degraded, setDegraded] = useState(false)
  const shadows = save.settings.quality !== 'low' && !degraded

  const chapter = CHAPTERS.find((c) => c.id === runMode?.chapter)

  // start the run (also on restart: runMode.key changes)
  useEffect(() => {
    if (!runMode) return
    startRun(
      runMode.mode,
      runMode.mode === 'story'
        ? { chapter: chapter.id, length: chapter.length, speed0: chapter.speed[0], speed1: chapter.speed[1], difficulty: chapter.difficulty, specials: chapter.specials, env: chapter.environment }
        : { env: 'Love Garden' },
    )
    useGame.getState().setHud({ hearts: 0, distance: 0, progress: runMode.mode === 'story' ? 0 : null, lives: run.lives, powers: {}, timeLeft: run.timeLeft, countdown: run.countdown, started: false, streak: 0 })
    playMusic(chapter?.environment === 'Moonlight City' ? 'night' : chapter?.id === 4 ? 'kingdom' : 'run')
    let lastCount = 4
    const countTimer = setInterval(() => {
      if (run.started) return clearInterval(countTimer)
      const c = Math.ceil(run.countdown)
      if (c < lastCount && c <= 3 && c > 0) sfx('count')
      lastCount = c
    }, 50)
    let endTimer
    const off = onRunEvent((type, data) => {
      if (type === 'sfx') sfx(data)
      else if (type === 'toast') toast(data)
      else if (type === 'go') sfx('go')
      else if (type === 'finished' || type === 'failed') {
        sfx(type === 'failed' ? 'fail' : 'win')
        endTimer = setTimeout(() => {
          const sum = summary()
          let rewards
          updateSave((s) => {
            rewards = processRun(s, sum)
          })
          setResult({ summary: sum, rewards })
          stopRun()
          go('results')
        }, type === 'failed' ? 1600 : 3200)
      }
    })
    return () => {
      off()
      clearInterval(countTimer)
      clearTimeout(endTimer)
      stopRun()
    }
  }, [runMode?.key])

  const onPause = useCallback(() => {
    if (run.finished || run.failed) return
    setPaused(!useGame.getState().paused)
  }, [setPaused])

  useControls({ onPause, enabled: !paused })

  useEffect(() => {
    const vis = () => document.hidden && !run.finished && setPaused(true)
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [setPaused])

  if (!runMode) return null
  const World = WORLDS[chapter?.environment] || LoveGarden
  const dpr = save.settings.quality === 'low' || degraded ? 0.8 : [1, 1.5]

  return (
    <div className="fixed inset-0 touch-none bg-pink-100">
      <Canvas
        shadows={save.settings.quality !== 'low' ? { type: THREE.PCFShadowMap } : false}
        dpr={dpr}
        camera={{ fov: 62, near: 0.1, far: 600, position: [0, 2, 4] }}
        gl={{ antialias: save.settings.quality !== 'low', powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor flipflops={1} onDecline={() => setDegraded(true)} />
        <Suspense fallback={null}>
          <World runKey={runMode.key} shadows={shadows} />
          <Player outfit={outfit} />
          <ChaseCamera />
          <Runner />
        </Suspense>
      </Canvas>
      <HUD objective={OBJECTIVES[runMode.chapter] || OBJECTIVES[runMode.mode]} onPause={onPause} />
      {paused && <PauseMenu onResume={() => setPaused(false)} />}
    </div>
  )
}
