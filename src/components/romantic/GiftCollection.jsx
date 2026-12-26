import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { Screen, Modal, Button } from '../ui/UI'
import { GIFTS } from '../../data/gifts'

export default function GiftCollection() {
  const save = useGame((s) => s.save)
  const [open, setOpen] = useState(null)
  return (
    <Screen title="Gift Collection">
      <div className="glass mb-5 rounded-3xl p-5 text-center">
        <p className="font-script text-2xl text-rose-600">Little gifts, found along the way</p>
        <p className="text-sm text-rose-900/60">{GIFTS.filter((g) => save.gifts[g.id]).length} of {GIFTS.length} collected</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {GIFTS.map((g, i) => {
          const got = save.gifts[g.id]
          return (
            <button
              key={g.id}
              onClick={() => got && setOpen(g)}
              className={`fade-up flex flex-col items-center rounded-3xl p-5 text-center shadow-lg transition active:scale-95 ${got ? 'bg-gradient-to-b from-white to-pink-50' : 'bg-white/40'}`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className={`text-6xl ${got ? 'heart-beat' : 'opacity-30 grayscale'}`}>{g.emoji}</div>
              <p className="mt-3 font-semibold text-rose-800">{got ? g.name : '???'}</p>
              <p className="mt-1 text-xs text-rose-900/60">{got ? 'Tap to open' : g.hint}</p>
            </button>
          )
        })}
      </div>
      {open && (
        <Modal onClose={() => setOpen(null)}>
          <div className="p-8 text-center">
            <div className="heart-beat text-8xl">{open.emoji}</div>
            <h2 className="font-display mt-4 text-2xl font-bold text-rose-700">{open.name}</h2>
            <p className="font-script mt-3 text-2xl text-rose-800">{open.note}</p>
            <Button className="mt-6 w-full" onClick={() => setOpen(null)}>Close</Button>
          </div>
        </Modal>
      )}
    </Screen>
  )
}
