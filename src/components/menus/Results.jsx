import { useGame } from '../../store/gameStore'
import { Button, FloatingHearts } from '../ui/UI'
import { MISSIONS } from '../../data/missions'
import { MEMORIES } from '../../data/memories'
import { GIFTS } from '../../data/gifts'
import { ACHIEVEMENTS } from '../../data/achievements'
import { missionsForChapter, missionState } from '../../systems/missionManager'

const TITLES = { story: 'Chapter run', endless: 'Endless Love Run', hunt: 'Heart Hunt', free: 'Free Run' }

function nameOf({ bucket, id }) {
  if (bucket === 'memories') return { icon: '📸', text: 'Memory: ' + MEMORIES.find((m) => m.id === id)?.title }
  if (bucket === 'gifts') {
    const g = GIFTS.find((x) => x.id === id)
    return { icon: g?.emoji, text: 'Gift: ' + g?.name }
  }
  const a = ACHIEVEMENTS.find((x) => x.id === id)
  return { icon: a?.icon, text: 'Achievement: ' + a?.name }
}

export default function Results() {
  const result = useGame((s) => s.result)
  const save = useGame((s) => s.save)
  const go = useGame((s) => s.go)
  const runMode = useGame((s) => s.runMode)
  const startMode = useGame((s) => s.startMode)
  if (!result) return null
  const { summary: s, rewards: r } = result
  const story = s.mode === 'story'
  const won = story ? s.finished : true
  const newIds = new Set(r.newMissions.map((m) => m.id))

  return (
    <div className="romance-bg fixed inset-0 overflow-y-auto">
      <FloatingHearts count={won ? 20 : 6} />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col gap-4 px-5 py-8" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 2rem)' }}>
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-rose-500 uppercase">{TITLES[s.mode]}</p>
          <h1 className="font-display mt-1 text-4xl font-bold text-rose-700">{story ? (won ? 'You made it! 💖' : 'So close…') : s.mode === 'hunt' ? "Time's up! ⏱️" : 'What a run! 💕'}</h1>
          {!won && <p className="mt-1 text-sm text-rose-900/70">Every fall is just a step on the way. Try again?</p>}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat icon="❤️" label="Hearts" value={s.hearts} />
          <Stat icon="📏" label="Distance" value={`${s.distance} m`} />
          <Stat icon="🔥" label="Best streak" value={s.bestStreak} />
        </div>
        {story && (
          <div className="grid grid-cols-3 gap-2 text-center">
            {s.chapter === 1 && <Stat icon="🌹" label="Roses" value={`${s.roses}/5`} />}
            {s.chapter === 1 && <Stat icon="💌" label="Letter" value={s.letter ? 'Found' : '—'} />}
            {s.chapter === 2 && <Stat icon="🦋" label="Butterflies" value={`${s.butterflies}/8`} />}
            {s.chapter === 2 && <Stat icon="🌉" label="Bridge" value={s.bridge ? 'Crossed' : '—'} />}
            {s.chapter === 3 && <Stat icon="💌" label="Lost letter" value={s.letter ? 'Found' : '—'} />}
            {s.chapter === 3 && <Stat icon="🗝️" label="Secret" value={s.secret ? 'Found' : '—'} />}
            {s.chapter === 4 && <Stat icon="🌹" label="Last rose" value={s.lastRose ? 'Found' : '—'} />}
            {s.chapter === 4 && <Stat icon="💖" label="Giant Heart" value={s.giant ? 'Caught' : '—'} />}
            <Stat icon="🌸" label="Stumbles" value={s.stumbles} />
          </div>
        )}

        {story && (
          <div className="glass rounded-2xl p-4">
            <p className="mb-2 text-xs font-bold tracking-wider text-rose-500 uppercase">Missions</p>
            <ul className="space-y-2">
              {missionsForChapter(s.chapter).map((m) => {
                const st = missionState(save, m)
                return (
                  <li key={m.id} className={`flex items-center gap-2 rounded-xl px-2 py-1 text-sm ${newIds.has(m.id) ? 'toast-in bg-emerald-50' : ''}`}>
                    <span>{st.done ? '✅' : '⬜'}</span>
                    <span className="flex-1 font-medium">{m.name}</span>
                    <span className="text-xs text-rose-900/60 tabular-nums">{st.progress}/{m.target}</span>
                    {newIds.has(m.id) && <span className="text-xs font-bold text-emerald-600">+{m.reward}❤</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {(r.unlocked.length > 0 || r.newOutfits.length > 0) && (
          <div className="glass rounded-2xl p-4">
            <p className="mb-2 text-xs font-bold tracking-wider text-rose-500 uppercase">Unlocked</p>
            <ul className="space-y-1 text-sm">
              {r.unlocked.map((u) => {
                const n = nameOf(u)
                return <li key={u.bucket + u.id} className="toast-in">{n.icon} {n.text}</li>
              })}
              {r.newOutfits.map((o) => <li key={o.id} className="toast-in">👗 Outfit: {o.name}</li>)}
            </ul>
          </div>
        )}

        <p className="text-center text-sm text-rose-700/70">Total hearts: <b>{save.totalHearts}</b> ❤</p>

        <div className="flex flex-col gap-2.5">
          {r.chapterJustCompleted && <Button className="py-4 text-lg" onClick={() => go('letter')}>💌 Open the letter</Button>}
          {!r.chapterJustCompleted && r.endingJustUnlocked && <Button className="bg-gradient-to-r from-amber-400 to-rose-500 py-4 text-lg" onClick={() => go('ending')}>💝 A surprise is waiting…</Button>}
          <Button variant={r.chapterJustCompleted ? 'soft' : 'primary'} onClick={() => startMode(runMode.mode, runMode.chapter)}>↻ Play again</Button>
          <div className="grid grid-cols-2 gap-2.5">
            {story && <Button variant="soft" onClick={() => go('missions')}>🎯 Missions</Button>}
            <Button variant="soft" className={story ? '' : 'col-span-2'} onClick={() => go('menu')}>⌂ Menu</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon, label, value }) {
  return (
    <div className="glass rounded-2xl px-2 py-3 shadow">
      <div className="text-xl">{icon}</div>
      <div className="font-display text-lg font-bold text-rose-700 tabular-nums">{value}</div>
      <div className="text-[11px] text-rose-900/60">{label}</div>
    </div>
  )
}
