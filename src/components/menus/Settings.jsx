import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { Screen, Button } from '../ui/UI'

export default function Settings() {
  const settings = useGame((s) => s.save.settings)
  const setSettings = useGame((s) => s.setSettings)
  const resetProgress = useGame((s) => s.resetProgress)
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState(false)
  return (
    <Screen title="Settings">
      <div className="glass space-y-5 rounded-3xl p-5">
        <Row label="🎵 Music volume">
          <input type="range" min="0" max="1" step="0.05" value={settings.music} onChange={(e) => setSettings({ music: +e.target.value })} className="w-40" />
        </Row>
        <Row label="🔔 Sound effects">
          <input type="range" min="0" max="1" step="0.05" value={settings.sfx} onChange={(e) => setSettings({ sfx: +e.target.value })} className="w-40" />
        </Row>
        <Row label="✨ Graphics">
          <div className="flex overflow-hidden rounded-full bg-rose-100 text-sm font-semibold">
            {['low', 'high'].map((q) => (
              <button key={q} onClick={() => setSettings({ quality: q })} className={`px-4 py-1.5 capitalize ${settings.quality === q ? 'bg-rose-500 text-white' : 'text-rose-600'}`}>
                {q}
              </button>
            ))}
          </div>
        </Row>
        <p className="text-xs text-rose-900/60">Use “low” graphics if the game feels slow on your phone.</p>
      </div>

      <div className="glass mt-5 rounded-3xl p-5">
        <h2 className="font-semibold text-rose-800">Controls</h2>
        <ul className="mt-2 space-y-1 text-sm text-rose-900/75">
          <li>📱 Swipe left/right or tap ◀ ▶ to change lanes</li>
          <li>📱 Swipe up, tap, or press ⤒ to jump</li>
          <li>📱 Swipe down or press ⤓ to slide</li>
          <li>⌨️ Arrows / WASD to move, Space to jump, Esc to pause</li>
        </ul>
      </div>

      <div className="glass mt-5 rounded-3xl p-5">
        <h2 className="font-semibold text-rose-800">Progress</h2>
        <p className="mt-1 text-sm text-rose-900/70">Progress is saved automatically on this device.</p>
        {done ? (
          <p className="mt-3 text-sm font-semibold text-emerald-600">Progress has been reset.</p>
        ) : confirm ? (
          <div className="mt-3 flex gap-2">
            <Button variant="soft" className="flex-1" onClick={() => setConfirm(false)}>Keep it</Button>
            <Button
              className="flex-1"
              onClick={() => {
                resetProgress()
                setDone(true)
              }}
            >
              Yes, erase everything
            </Button>
          </div>
        ) : (
          <Button variant="soft" className="mt-3" onClick={() => setConfirm(true)}>Reset all progress</Button>
        )}
      </div>
    </Screen>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="font-medium text-rose-800">{label}</span>
      {children}
    </div>
  )
}
