import { useEffect, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { Button, FloatingHearts } from '../ui/UI'
import { endingUnlocked } from '../../systems/rewardManager'
import { CHAPTERS } from '../../data/chapters'
import { OUTFITS } from '../../data/outfits'
import { FROM_NAME, PLAYER_NAME } from '../../data/personal'
import { sfx } from '../../systems/audio'

export default function LetterScreen() {
  const result = useGame((s) => s.result)
  const save = useGame((s) => s.save)
  const go = useGame((s) => s.go)
  const ch = result?.rewards?.chapterJustCompleted
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => {
      setOpen(true)
      sfx('special')
    }, 900)
    return () => clearTimeout(t)
  }, [])
  if (!ch) return null
  const surprise = endingUnlocked(save)
  const next = CHAPTERS.find((c) => c.id === ch.id + 1)
  const outfit = OUTFITS.find((o) => o.id === ch.rewards.outfit)
  const goNext = () => {
    useGame.setState({ runMode: { mode: 'story', chapter: next.id } })
    go('intro')
  }

  return (
    <div className="romance-bg fixed inset-0 overflow-y-auto">
      <FloatingHearts count={18} />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-6 px-6 py-10">
        {!open ? (
          <div className="heart-beat text-8xl">💌</div>
        ) : (
          <>
            <div className="fade-up paper w-full rounded-2xl p-7 shadow-2xl ring-1 ring-rose-200">
              <p className="font-script text-2xl text-rose-500">Dear {PLAYER_NAME},</p>
              <p className="font-script mt-4 text-3xl leading-snug text-rose-800">{ch.endingLetter}</p>
              <p className="font-script mt-6 text-right text-2xl text-rose-500">— {FROM_NAME} ❤</p>
            </div>
            <div className="fade-up glass w-full rounded-2xl p-4 text-sm" style={{ animationDelay: '0.6s' }}>
              <p className="mb-2 text-xs font-bold tracking-wider text-rose-500 uppercase">Chapter {ch.id} complete — rewards</p>
              <ul className="space-y-1">
                <li>❤️ +{ch.rewards.hearts} hearts</li>
                <li>📸 A new memory in your gallery</li>
                {outfit && <li>👗 New outfit: {outfit.name}</li>}
                {ch.rewards.animation && <li>💃 New animation: Dance (try it in the Wardrobe)</li>}
                <li>{next ? '🌸' : '💝'} {ch.rewards.unlockLabel} unlocked</li>
              </ul>
            </div>
            <div className="fade-up flex w-full flex-col gap-2.5" style={{ animationDelay: '1s' }}>
              {surprise && !next ? (
                <Button className="bg-gradient-to-r from-amber-400 to-rose-500 py-4 text-lg" onClick={() => go('ending')}>💝 Your final surprise…</Button>
              ) : next ? (
                <Button className="py-4 text-lg" onClick={goNext}>Continue to Chapter {next.id} ❤</Button>
              ) : null}
              <div className="grid grid-cols-2 gap-2.5">
                <Button variant="soft" onClick={() => go('missions')}>🎯 Missions</Button>
                <Button variant="soft" onClick={() => go('gallery')}>📸 Memories</Button>
              </div>
              <Button variant="soft" onClick={() => go('menu')}>⌂ Menu</Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
