const KEY = 'race-to-my-heart-save-v1'

export const DEFAULT_SAVE = {
  totalHearts: 0,
  bestEndless: 0,
  bestHunt: 0,
  chaptersCompleted: {},
  missions: {},
  memories: {},
  gifts: {},
  achievements: {},
  outfit: 'maze',
  endingSeen: false,
  settings: { music: 0.6, sfx: 0.8, quality: 'high' },
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(DEFAULT_SAVE)
    const data = JSON.parse(raw)
    return { ...structuredClone(DEFAULT_SAVE), ...data, settings: { ...DEFAULT_SAVE.settings, ...data.settings } }
  } catch {
    return structuredClone(DEFAULT_SAVE)
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    /* storage full or blocked — game still works */
  }
}

export function clearSave() {
  localStorage.removeItem(KEY)
}
