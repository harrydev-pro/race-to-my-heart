import { useEffect, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { FloatingHearts } from '../ui/UI'

export default function LoadingScreen({ auto = true }) {
  const go = useGame((s) => s.go)
  const [p, setP] = useState(0)
  useEffect(() => {
    if (!auto) return
    // warm up the heavy 3D code while the bar fills
    import('../../pages/GamePage')
    const id = setInterval(() => setP((v) => Math.min(100, v + 4 + Math.random() * 6)), 60)
    return () => clearInterval(id)
  }, [auto])
  useEffect(() => {
    if (auto && p >= 100) {
      const t = setTimeout(() => go('welcome'), 250)
      return () => clearTimeout(t)
    }
  }, [p, auto, go])
  return (
    <div className="romance-bg fixed inset-0 grid place-items-center">
      <FloatingHearts count={10} />
      <div className="relative flex flex-col items-center gap-6 px-8 text-center">
        <div className="heart-beat text-7xl">❤️</div>
        <h1 className="font-display text-3xl font-bold text-rose-700">Race to My Heart</h1>
        <div className="h-2.5 w-64 overflow-hidden rounded-full bg-white/70 shadow-inner">
          <div className="h-full rounded-full bg-gradient-to-r from-pink-400 to-rose-500 transition-[width] duration-100" style={{ width: `${auto ? p : 60}%` }} />
        </div>
        <p className="font-script text-xl text-rose-500">Gathering every heart for you…</p>
      </div>
    </div>
  )
}
