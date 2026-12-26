import { useMemo } from 'react'
import { useGame } from '../../store/gameStore'
import { sfx } from '../../systems/audio'

export function FloatingHearts({ count = 14 }) {
  const hearts = useMemo(
    () => Array.from({ length: count }, (_, i) => ({ left: Math.random() * 100, size: 14 + Math.random() * 22, dur: 9 + Math.random() * 10, delay: -Math.random() * 18, char: ['❤', '♥', '💕', '💗'][i % 4] })),
    [count],
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {hearts.map((h, i) => (
        <span key={i} className="float-heart text-pink-400/70" style={{ left: `${h.left}%`, fontSize: h.size, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s` }}>
          {h.char}
        </span>
      ))}
    </div>
  )
}

export function Button({ children, onClick, variant = 'primary', className = '', disabled, ...rest }) {
  return (
    <button
      disabled={disabled}
      onClick={(e) => {
        sfx('click')
        onClick?.(e)
      }}
      className={`${variant === 'primary' ? 'btn-primary' : 'btn-soft'} rounded-2xl px-5 py-3 font-semibold transition active:scale-[0.97] disabled:opacity-40 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Screen({ title, children, onBack, right }) {
  const back = useGame((s) => s.go)
  return (
    <div className="romance-bg fixed inset-0 overflow-y-auto">
      <FloatingHearts count={8} />
      <div className="relative mx-auto flex min-h-full max-w-3xl flex-col px-4 pb-10" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1rem)' }}>
        <div className="mb-5 flex items-center gap-3">
          <button
            onClick={() => {
              sfx('click')
              onBack ? onBack() : back('menu')
            }}
            className="glass grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl text-rose-600 shadow active:scale-95"
            aria-label="Back"
          >
            ←
          </button>
          <h1 className="font-display flex-1 text-2xl font-bold text-rose-700 sm:text-3xl">{title}</h1>
          {right}
        </div>
        {children}
      </div>
    </div>
  )
}

export function HeartTotal() {
  const total = useGame((s) => s.save.totalHearts)
  return (
    <div className="glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold text-rose-600 shadow">
      <span>❤️</span>
      <span className="tabular-nums">{total}</span>
    </div>
  )
}

export function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-rose-950/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="fade-up max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}
