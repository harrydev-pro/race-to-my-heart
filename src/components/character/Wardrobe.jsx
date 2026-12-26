import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { Screen, HeartTotal, Button } from '../ui/UI'
import CharacterPreview from './CharacterPreview'
import { OUTFITS } from '../../data/outfits'
import { outfitUnlocked, animationUnlocked } from '../../systems/rewardManager'
import { PLAYER_NAME } from '../../data/personal'

const MODES = [
  ['idle', 'Pose'],
  ['run', 'Run'],
  ['victory', 'Celebrate'],
  ['romantic', 'Love'],
]

export default function Wardrobe() {
  const save = useGame((s) => s.save)
  const updateSave = useGame((s) => s.updateSave)
  const [sel, setSel] = useState(save.outfit)
  const [mode, setMode] = useState('idle')
  const outfit = OUTFITS.find((o) => o.id === sel) || OUTFITS[0]
  const unlocked = outfitUnlocked(save, outfit)

  return (
    <Screen title={`${PLAYER_NAME}'s Wardrobe`} right={<HeartTotal />}>
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="glass relative rounded-3xl md:w-1/2">
          <CharacterPreview outfit={outfit} mode={mode} spin={mode !== 'run' && mode !== 'dance'} className="h-[42vh] w-full md:h-[60vh]" />
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {[...MODES, ...(animationUnlocked(save, 'dance') ? [['dance', 'Dance']] : [])].map(([m, label]) => (
              <button key={m} onClick={() => setMode(m)} className={`rounded-full px-3 py-1 text-xs font-semibold shadow ${mode === m ? 'bg-rose-500 text-white' : 'bg-white/80 text-rose-600'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2.5 md:w-1/2">
          {OUTFITS.map((o) => {
            const ok = outfitUnlocked(save, o)
            return (
              <button
                key={o.id}
                onClick={() => setSel(o.id)}
                className={`flex items-center gap-3 rounded-2xl p-3 text-left shadow transition ${sel === o.id ? 'bg-white ring-2 ring-rose-400' : 'bg-white/60'}`}
              >
                <span className="h-11 w-11 shrink-0 rounded-xl ring-1 ring-black/10" style={{ background: o.pattern === 'maze' ? `repeating-linear-gradient(90deg, ${o.a} 0 6px, ${o.b} 6px 10px)` : `linear-gradient(135deg, ${o.a}, ${o.b})` }} />
                <div className="flex-1">
                  <div className="font-semibold text-rose-800">{o.name} {save.outfit === o.id && <span className="text-xs text-emerald-600">· wearing</span>}</div>
                  <div className="text-xs text-rose-900/60">{ok ? o.desc : `🔒 ${o.unlock.label}`}</div>
                </div>
              </button>
            )
          })}
          <Button disabled={!unlocked || save.outfit === sel} onClick={() => updateSave((s) => (s.outfit = sel))} className="mt-2">
            {save.outfit === sel ? 'Wearing this ❤' : unlocked ? 'Wear this outfit' : 'Locked'}
          </Button>
        </div>
      </div>
    </Screen>
  )
}
