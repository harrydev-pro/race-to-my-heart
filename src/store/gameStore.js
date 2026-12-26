import { create } from 'zustand'
import { loadSave, writeSave, clearSave, DEFAULT_SAVE } from '../systems/saveManager'
import { setVolumes } from '../systems/audio'

export const useGame = create((set, get) => ({
  screen: 'loading',
  prevScreen: 'menu',
  save: loadSave(),
  runMode: null, // { mode, chapter }
  paused: false,
  result: null, // { summary, rewards }
  hud: { hearts: 0, distance: 0, progress: 0, lives: 3, powers: {}, timeLeft: null, countdown: 3, started: false, streak: 0 },
  toasts: [],

  go: (screen) => set((s) => ({ prevScreen: s.screen, screen, paused: false })),
  back: () => set((s) => ({ screen: s.prevScreen || 'menu' })),

  updateSave: (fn) => {
    const save = structuredClone(get().save)
    fn(save)
    writeSave(save)
    set({ save })
    return save
  },

  setSettings: (patch) => {
    get().updateSave((s) => {
      s.settings = { ...s.settings, ...patch }
    })
    const st = get().save.settings
    setVolumes(st.music, st.sfx)
  },

  resetProgress: () => {
    clearSave()
    set({ save: structuredClone(DEFAULT_SAVE) })
  },

  startMode: (mode, chapter = null) => set({ runMode: { mode, chapter, key: Date.now() }, screen: 'game', paused: false, result: null }),
  setPaused: (paused) => set({ paused }),
  setHud: (hud) => set({ hud }),
  setResult: (result) => set({ result }),

  toast: (t) => {
    const id = Math.random()
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 2200)
  },
}))
