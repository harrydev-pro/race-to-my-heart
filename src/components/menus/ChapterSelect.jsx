import { useGame } from '../../store/gameStore'
import { Screen, HeartTotal } from '../ui/UI'
import { CHAPTERS } from '../../data/chapters'
import { missionsForChapter, missionState } from '../../systems/missionManager'
import { sfx } from '../../systems/audio'

export default function ChapterSelect() {
  const save = useGame((s) => s.save)
  const go = useGame((s) => s.go)
  return (
    <Screen title="The Journey to Your Heart" right={<HeartTotal />}>
      <div className="grid gap-4 sm:grid-cols-2">
        {CHAPTERS.map((c, i) => {
          const prevDone = i === 0 || save.chaptersCompleted[CHAPTERS[i - 1].id]
          const done = save.chaptersCompleted[c.id]
          const ms = missionsForChapter(c.id)
          const mDone = ms.filter((m) => missionState(save, m).done).length
          const playable = c.playable && prevDone
          return (
            <button
              key={c.id}
              disabled={!playable}
              onClick={() => {
                sfx('click')
                useGame.setState({ runMode: { mode: 'story', chapter: c.id } })
                go('intro')
              }}
              className="fade-up relative overflow-hidden rounded-3xl p-5 text-left text-white shadow-xl transition active:scale-[0.98] disabled:cursor-not-allowed"
              style={{ background: `linear-gradient(135deg, ${c.colors.from}, ${c.colors.to})`, animationDelay: `${i * 0.08}s` }}
            >
              <div className="absolute -right-4 -bottom-6 text-8xl opacity-25">{['🌷', '🌸', '🌙', '🏰'][i]}</div>
              <p className="text-xs font-semibold tracking-widest uppercase opacity-90">Chapter {c.id} · {c.environment}</p>
              <h2 className="font-display mt-1 text-2xl font-bold drop-shadow">{c.title}</h2>
              {playable ? (
                <div className="mt-4 flex items-center gap-3 text-sm font-semibold">
                  <span className="rounded-full bg-white/30 px-3 py-1">{done ? '✓ Completed' : '▶ Play'}</span>
                  {ms.length > 0 && <span className="rounded-full bg-white/30 px-3 py-1">🎯 {mDone}/{ms.length}</span>}
                </div>
              ) : (
                <div className="mt-4 text-sm font-semibold">
                  <span className="rounded-full bg-black/20 px-3 py-1">
                    🔒 Finish Chapter {c.id - 1}
                  </span>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </Screen>
  )
}
