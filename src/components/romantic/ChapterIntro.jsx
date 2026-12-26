import { useEffect, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { Button, FloatingHearts } from '../ui/UI'
import { CHAPTERS } from '../../data/chapters'
import { missionsForChapter, missionState } from '../../systems/missionManager'

export default function ChapterIntro() {
  const runMode = useGame((s) => s.runMode)
  const save = useGame((s) => s.save)
  const startMode = useGame((s) => s.startMode)
  const go = useGame((s) => s.go)
  const ch = CHAPTERS.find((c) => c.id === runMode?.chapter) || CHAPTERS[0]
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (shown >= ch.intro.length) return
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 500 : 1500)
    return () => clearTimeout(t)
  }, [shown, ch])
  const ms = missionsForChapter(ch.id)

  return (
    <div className="romance-bg fixed inset-0 overflow-y-auto" onClick={() => setShown(ch.intro.length)}>
      <FloatingHearts count={16} />
      <div className="relative mx-auto flex min-h-full max-w-lg flex-col items-center justify-center gap-6 px-6 py-10 text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-rose-500 uppercase">Chapter {ch.id} · {ch.environment}</p>
        <h1 className="font-display text-4xl font-bold text-rose-700">{ch.title}</h1>
        <div className="text-5xl">💌</div>
        <div className="flex min-h-[9rem] flex-col gap-3">
          {ch.intro.slice(0, shown).map((line, i) => (
            <p key={i} className={`fade-up ${line.startsWith('“') ? 'font-script text-2xl text-rose-600' : 'text-base text-rose-900/80'}`}>{line}</p>
          ))}
        </div>
        <div className="glass w-full rounded-2xl p-4 text-left">
          <p className="mb-2 text-xs font-bold tracking-wider text-rose-500 uppercase">Missions</p>
          <ul className="space-y-1 text-sm">
            {ms.map((m) => (
              <li key={m.id} className="flex items-center gap-2">
                <span>{missionState(save, m).done ? '✅' : '🎯'}</span>
                <span className="font-semibold">{m.name}</span>
                <span className="text-rose-900/60">— {m.desc}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-rose-900/60">Swipe or use ◀ ▶ to switch lanes, swipe up / tap to jump, swipe down to slide. On a keyboard: arrows or WASD, Space to jump.</p>
        </div>
        <div className="flex w-full gap-3">
          <Button variant="soft" className="flex-1" onClick={() => go('chapters')}>Back</Button>
          <Button className="flex-[2] text-lg" onClick={() => startMode('story', ch.id)}>Follow the hearts ❤</Button>
        </div>
      </div>
    </div>
  )
}
