import { useGame } from '../../store/gameStore'
import { Screen } from '../ui/UI'
import { ACHIEVEMENTS } from '../../data/achievements'

export default function Achievements() {
  const save = useGame((s) => s.save)
  return (
    <Screen title="Achievements">
      <div className="grid gap-3 sm:grid-cols-2">
        {ACHIEVEMENTS.map((a, i) => {
          const at = save.achievements[a.id]
          return (
            <div key={a.id} className={`fade-up flex items-center gap-4 rounded-2xl p-4 shadow ${at ? 'bg-white' : 'bg-white/45'}`} style={{ animationDelay: `${i * 0.04}s` }}>
              <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${at ? 'bg-gradient-to-br from-pink-100 to-amber-100' : 'bg-black/5 grayscale opacity-50'}`}>{a.icon}</div>
              <div>
                <p className="font-semibold text-rose-800">{a.name}</p>
                <p className="text-sm text-rose-900/60">{a.desc}</p>
                {at && <p className="text-xs font-semibold text-emerald-600">✓ {new Date(at).toLocaleDateString()}</p>}
              </div>
            </div>
          )
        })}
      </div>
    </Screen>
  )
}
