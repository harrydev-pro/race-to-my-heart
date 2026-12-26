import { useEffect } from 'react'
import { input } from '../game/engine'

// Keyboard + swipe controls. Swipes are read on the whole screen
// except on buttons.
export function useControls({ onPause, enabled }) {
  useEffect(() => {
    if (!enabled) return
    const keys = {
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
      ArrowUp: 'jump', w: 'jump', W: 'jump', ' ': 'jump',
      ArrowDown: 'slide', s: 'slide', S: 'slide',
    }
    const onKey = (e) => {
      if (e.repeat) return
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        onPause?.()
        return
      }
      const a = keys[e.key]
      if (a) {
        e.preventDefault()
        input(a)
      }
    }
    let sx = 0
    let sy = 0
    let st = 0
    let fired = false
    const down = (e) => {
      if (e.target.closest?.('button')) return
      const p = e.touches ? e.touches[0] : e
      sx = p.clientX
      sy = p.clientY
      st = performance.now()
      fired = false
    }
    const move = (e) => {
      if (fired || !st) return
      const p = e.touches ? e.touches[0] : e
      const dx = p.clientX - sx
      const dy = p.clientY - sy
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 28) {
        fired = true
        if (Math.abs(dx) > Math.abs(dy)) input(dx > 0 ? 'right' : 'left')
        else input(dy > 0 ? 'slide' : 'jump')
      }
    }
    const up = () => {
      // a quick tap jumps
      if (!fired && st && performance.now() - st < 220) input('jump')
      st = 0
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', up)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
    }
  }, [enabled, onPause])
}
