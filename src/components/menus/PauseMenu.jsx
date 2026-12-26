import { useGame } from '../../store/gameStore'
import { Button } from '../ui/UI'

export default function PauseMenu({ onResume }) {
  const go = useGame((s) => s.go)
  const runMode = useGame((s) => s.runMode)
  const startMode = useGame((s) => s.startMode)
  const settings = useGame((s) => s.save.settings)
  const setSettings = useGame((s) => s.setSettings)
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-rose-950/40 p-6">
      <div className="fade-up w-full max-w-xs rounded-3xl bg-white/95 p-6 text-center shadow-2xl">
        <div className="text-4xl">⏸</div>
        <h2 className="font-display mb-4 text-2xl font-bold text-rose-700">Paused</h2>
        <div className="flex flex-col gap-2.5">
          <Button onClick={onResume}>▶ Resume</Button>
          <Button variant="soft" onClick={() => startMode(runMode.mode, runMode.chapter)}>↻ Restart</Button>
          <Button variant="soft" onClick={() => go('menu')}>⌂ Main Menu</Button>
        </div>
        <div className="mt-5 space-y-2 text-left text-sm">
          <label className="flex items-center justify-between gap-3">🎵 Music<input type="range" min="0" max="1" step="0.05" value={settings.music} onChange={(e) => setSettings({ music: +e.target.value })} /></label>
          <label className="flex items-center justify-between gap-3">🔔 Sounds<input type="range" min="0" max="1" step="0.05" value={settings.sfx} onChange={(e) => setSettings({ sfx: +e.target.value })} /></label>
        </div>
      </div>
    </div>
  )
}
