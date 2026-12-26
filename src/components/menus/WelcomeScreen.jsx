import { useGame } from '../../store/gameStore'
import { FloatingHearts } from '../ui/UI'
import { initAudio, playMusic } from '../../systems/audio'
import { PLAYER_NAME, TAGLINE, WELCOME_MESSAGE } from '../../data/personal'

export default function WelcomeScreen() {
  const go = useGame((s) => s.go)
  const begin = () => {
    initAudio() // browsers only allow audio after a tap
    playMusic('menu', true)
    go('menu')
  }
  return (
    <div className="romance-bg fixed inset-0 grid cursor-pointer place-items-center" onClick={begin}>
      <FloatingHearts count={22} />
      <div className="relative flex max-w-md flex-col items-center gap-5 px-8 text-center">
        <p className="fade-up font-script text-3xl text-rose-500">Hi {PLAYER_NAME}</p>
        <h1 className="fade-up font-display text-5xl leading-tight font-bold sm:text-6xl" style={{ animationDelay: '0.2s' }}>
          <span className="shimmer">Race to My Heart</span>
        </h1>
        <p className="fade-up text-base text-rose-800/80" style={{ animationDelay: '0.5s' }}>{WELCOME_MESSAGE}</p>
        <p className="fade-up font-display text-lg text-rose-600 italic" style={{ animationDelay: '0.8s' }}>“{TAGLINE}”</p>
        <div className="fade-up mt-6 animate-pulse rounded-full bg-white/80 px-6 py-3 font-semibold text-rose-600 shadow-lg" style={{ animationDelay: '1.1s' }}>
          Tap anywhere to begin ❤
        </div>
      </div>
    </div>
  )
}
