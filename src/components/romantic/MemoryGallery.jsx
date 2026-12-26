import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { Screen, Modal, Button } from '../ui/UI'
import { MEMORIES } from '../../data/memories'

export default function MemoryGallery() {
  const save = useGame((s) => s.save)
  const [open, setOpen] = useState(null)
  const count = MEMORIES.filter((m) => save.memories[m.id]).length
  return (
    <Screen title="Memory Gallery" right={<span className="glass rounded-full px-3 py-1.5 text-sm font-bold text-rose-600">{count}/{MEMORIES.length}</span>}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {MEMORIES.map((m, i) => {
          const at = save.memories[m.id]
          return (
            <button
              key={m.id}
              onClick={() => at && setOpen(m)}
              className={`fade-up group relative aspect-[3/4] overflow-hidden rounded-2xl text-left shadow-lg ${at ? 'bg-white' : 'bg-white/40'}`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {at ? (
                m.image ? (
                  <img src={m.image} alt={m.title} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="paper absolute inset-0 grid place-items-center p-4 text-center">
                    <p className="font-script line-clamp-6 text-xl text-rose-700">“{m.message}”</p>
                  </div>
                )
              ) : (
                <div className="absolute inset-0 grid place-items-center p-3 text-center">
                  <div>
                    <div className="text-4xl opacity-60">🔒</div>
                    <p className="mt-2 text-xs text-rose-900/60">{m.unlockHint}</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 pt-8">
                <p className="text-sm font-semibold text-white">{at ? m.title : '???'}</p>
                <p className="text-[10px] text-white/80">Chapter {m.chapter}</p>
              </div>
            </button>
          )
        })}
      </div>
      {open && (
        <Modal onClose={() => setOpen(null)}>
          {open.image && <img src={open.image} alt={open.title} className="max-h-[55vh] w-full object-cover" />}
          <div className="p-6">
            <p className="text-xs font-semibold tracking-widest text-rose-500 uppercase">Chapter {open.chapter} · found {new Date(save.memories[open.id]).toLocaleDateString()}</p>
            <h2 className="font-display mt-1 text-2xl font-bold text-rose-700">{open.title}</h2>
            <p className="font-script mt-3 text-2xl leading-snug text-rose-800">{open.message}</p>
            <Button className="mt-5 w-full" onClick={() => setOpen(null)}>Close</Button>
          </div>
        </Modal>
      )}
    </Screen>
  )
}
