import { useGame } from '../../store/gameStore'
import { Button, FloatingHearts, HeartTotal } from '../ui/UI'
import CharacterPreview from '../character/CharacterPreview'
import { OUTFITS } from '../../data/outfits'
import { PLAYER_NAME, TAGLINE } from '../../data/personal'
import { endingUnlocked } from '../../systems/rewardManager'
import { initAudio } from '../../systems/audio'

export default function MainMenu() {
  const save = useGame((s) => s.save)
  const go = useGame((s) => s.go)
  const startMode = useGame((s) => s.startMode)
  const outfit = OUTFITS.find((o) => o.id === save.outfit) || OUTFITS[0]
  const started = Object.keys(save.missions).length > 0 || save.chaptersCompleted[1]
  const surprise = endingUnlocked(save)

  return (
    <div className="romance-bg fixed inset-0 overflow-y-auto" onPointerDown={initAudio}>
      <FloatingHearts count={12} />
      <div className="relative mx-auto flex min-h-full max-w-5xl flex-col items-center px-4 pb-8 md:flex-row md:items-center md:gap-8" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}>
        <div className="absolute top-3 right-4 flex gap-2" style={{ top: 'calc(env(safe-area-inset-top) + 0.75rem)' }}>
          <HeartTotal />
          <button onClick={() => go('settings')} className="glass grid h-9 w-9 place-items-center rounded-full shadow" aria-label="Settings">⚙️</button>
        </div>

        <div className="flex w-full flex-col items-center md:w-1/2">
          <h1 className="font-display mt-10 text-center text-4xl font-bold sm:text-5xl md:mt-0">
            <span className="shimmer">Race to My Heart</span>
          </h1>
          <p className="font-script mt-1 text-xl text-rose-500">{TAGLINE}</p>
          <CharacterPreview outfit={outfit} className="h-[38vh] w-full max-w-sm md:h-[60vh]" />
          <p className="-mt-2 text-sm font-medium text-rose-700/80">{PLAYER_NAME} · {outfit.name}</p>
        </div>

        <div className="mt-4 flex w-full max-w-sm flex-col gap-2.5 md:w-1/2">
          {surprise && (
            <Button onClick={() => go('ending')} className="animate-pulse bg-gradient-to-r from-amber-400 to-rose-500 py-4 text-lg">
              💝 A Surprise For You
            </Button>
          )}
          <Button onClick={() => go('chapters')} className="py-4 text-lg">
            {started ? '▶ Continue Story' : '❤ Start Adventure'}
          </Button>
          <div className="grid grid-cols-3 gap-2.5">
            <Button variant="soft" className="px-2 text-sm" onClick={() => startMode('endless')}>♾️<br />Endless</Button>
            <Button variant="soft" className="px-2 text-sm" onClick={() => startMode('hunt')}>⏱️<br />Heart Hunt</Button>
            <Button variant="soft" className="px-2 text-sm" onClick={() => startMode('free')}>🦋<br />Free Run</Button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="soft" onClick={() => go('missions')}>🎯 Missions</Button>
            <Button variant="soft" onClick={() => go('gallery')}>📸 Memories</Button>
            <Button variant="soft" onClick={() => go('gifts')}>🎁 Gifts</Button>
            <Button variant="soft" onClick={() => go('wardrobe')}>👗 Wardrobe</Button>
          </div>
          <Button variant="soft" onClick={() => go('achievements')}>🏆 Achievements</Button>
          <p className="mt-1 text-center text-xs text-rose-700/60">Best endless: {save.bestEndless} m · Best hunt: {save.bestHunt} ❤</p>
        </div>
      </div>
    </div>
  )
}
