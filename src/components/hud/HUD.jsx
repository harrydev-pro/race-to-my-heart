import { useGame } from '../../store/gameStore'
import { POWERUPS } from '../../game/constants'
import { input } from '../../game/engine'

export default function HUD({ objective, onPause }) {
  const hud = useGame((s) => s.hud)
  const toasts = useGame((s) => s.toasts)
  return (
    <div className="pointer-events-none absolute inset-0 select-none" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {/* top bar */}
      <div className="flex items-start justify-between gap-2 p-3">
        <div className="hud-chip flex items-center gap-2 rounded-full px-4 py-2 shadow-lg">
          <span className="heart-beat text-2xl">❤️</span>
          <span className="font-display text-2xl font-bold text-rose-600 tabular-nums">{hud.hearts}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          {hud.timeLeft != null && (
            <div className="hud-chip rounded-full px-4 py-1 text-lg font-bold text-rose-700 tabular-nums">⏱ {Math.ceil(hud.timeLeft)}s</div>
          )}
          <div className="hud-chip rounded-full px-3 py-1 text-sm font-semibold text-rose-700 tabular-nums">{hud.distance} m</div>
          {Number.isFinite(hud.lives) && (
            <div className="flex gap-1 text-sm">
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < hud.lives ? '' : 'opacity-25 grayscale'}>🌸</span>
              ))}
            </div>
          )}
        </div>
        <button onClick={onPause} className="hud-chip pointer-events-auto grid h-11 w-11 place-items-center rounded-full text-xl shadow-lg active:scale-95" aria-label="Pause">
          ⏸
        </button>
      </div>

      {/* progress */}
      {hud.progress != null && (
        <div className="mx-auto w-[70%] max-w-md">
          <div className="h-2.5 overflow-hidden rounded-full bg-white/50 shadow-inner">
            <div className="h-full rounded-full bg-gradient-to-r from-pink-400 to-rose-500 transition-[width] duration-200" style={{ width: `${hud.progress * 100}%` }} />
          </div>
        </div>
      )}

      {objective && <div className="mx-auto mt-2 w-fit rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-rose-700 shadow">🎯 {objective}</div>}

      {/* power-ups */}
      <div className="absolute left-3 top-24 flex flex-col gap-2">
        {Object.entries(hud.powers).map(([k, t]) => (
          <div key={k} className="hud-chip flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold shadow">
            <span className="grid h-8 w-8 place-items-center rounded-full text-lg" style={{ background: POWERUPS[k].color + '55' }}>{POWERUPS[k].icon}</span>
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/60">
              <div className="h-full" style={{ width: `${(t / POWERUPS[k].duration) * 100}%`, background: POWERUPS[k].color }} />
            </div>
          </div>
        ))}
      </div>

      {/* toasts */}
      <div className="absolute inset-x-0 top-[28%] flex flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="toast-in rounded-2xl bg-white/90 px-4 py-2 text-base font-semibold text-rose-700 shadow-xl">
            <span className="mr-1">{t.icon}</span> {t.text}
          </div>
        ))}
      </div>

      {/* countdown */}
      {!hud.started && hud.countdown > 0 && (
        <div className="absolute inset-0 grid place-items-center">
          <div key={Math.ceil(hud.countdown)} className="count-pop font-display text-8xl font-bold text-white drop-shadow-[0_4px_12px_rgba(255,64,129,0.8)]">
            {hud.countdown > 3 ? '' : Math.ceil(hud.countdown)}
          </div>
        </div>
      )}

      {/* touch buttons */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)' }}>
        <div className="flex gap-3">
          <CtrlBtn label="◀" onPress={() => input('left')} />
          <CtrlBtn label="▶" onPress={() => input('right')} />
        </div>
        <div className="flex gap-3">
          <CtrlBtn label="⤓" sub="slide" onPress={() => input('slide')} />
          <CtrlBtn label="⤒" sub="jump" onPress={() => input('jump')} big />
        </div>
      </div>
    </div>
  )
}

function CtrlBtn({ label, sub, onPress, big }) {
  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault()
        onPress()
      }}
      className={`pointer-events-auto grid place-items-center rounded-full bg-white/35 text-white shadow-lg ring-2 ring-white/60 active:scale-90 active:bg-white/60 ${big ? 'h-20 w-20 text-4xl' : 'h-16 w-16 text-2xl'}`}
    >
      <span className="leading-none drop-shadow">{label}</span>
      {sub && <span className="-mt-3 text-[10px] font-semibold uppercase tracking-wide drop-shadow">{sub}</span>}
    </button>
  )
}
