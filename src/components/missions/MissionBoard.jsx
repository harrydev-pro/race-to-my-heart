import { useGame } from '../../store/gameStore'
import { Screen, HeartTotal, Button } from '../ui/UI'
import { CHAPTERS } from '../../data/chapters'
import { missionsForChapter, missionState } from '../../systems/missionManager'
import { chapterUnlocked } from '../../systems/rewardManager'

const DIFF = { Easy: 'bg-emerald-100 text-emerald-700', Medium: 'bg-amber-100 text-amber-700', Hard: 'bg-rose-100 text-rose-700' }

export default function MissionBoard() {
  const save = useGame((s) => s.save)
  const startMode = useGame((s) => s.startMode)
  return (
    <Screen title="Mission Board" right={<HeartTotal />}>
      {CHAPTERS.filter((c) => c.playable).map((c) => {
        const ms = missionsForChapter(c.id)
        return (
          <section key={c.id} className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-rose-700">Chapter {c.id}: {c.title}</h2>
              {chapterUnlocked(save, c.id) ? (
                <Button className="px-3 py-1.5 text-sm" onClick={() => startMode('story', c.id)}>{save.chaptersCompleted[c.id] ? 'Replay ▶' : 'Play ▶'}</Button>
              ) : (
                <span className="rounded-full bg-white/60 px-3 py-1 text-xs font-semibold text-rose-500">🔒 Finish Chapter {c.id - 1}</span>
              )}
            </div>
            <div className="space-y-3">
              {ms.map((m, i) => {
                const st = missionState(save, m)
                const pct = Math.min(100, (st.progress / m.target) * 100)
                return (
                  <div key={m.id} className={`fade-up glass rounded-2xl p-4 shadow ${st.done ? 'ring-2 ring-emerald-300' : ''}`} style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-rose-800">{m.name}</h3>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${DIFF[m.difficulty]}`}>{m.difficulty}</span>
                        </div>
                        <p className="text-sm text-rose-900/70">{m.desc}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-sm font-bold text-rose-600">+{m.reward} ❤</div>
                        <div className="text-xs font-semibold">{st.done ? <span className="text-emerald-600">✓ Complete</span> : <span className="text-rose-400">In progress</span>}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-rose-100">
                        <div className={`h-full rounded-full ${st.done ? 'bg-emerald-400' : 'bg-gradient-to-r from-pink-400 to-rose-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-rose-700 tabular-nums">{st.progress}/{m.target}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </Screen>
  )
}
