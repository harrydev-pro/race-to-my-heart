export const LANES = [-2.2, 0, 2.2]
export const CHUNK = 30
export const GRAVITY = 28
export const JUMP_V = 10
export const SLIDE_TIME = 0.75
export const STAND_H = 1.6
export const SLIDE_H = 0.8
export const PLAYER_HW = 0.32

export const POWERUPS = {
  magnet: { name: 'Heart Magnet', icon: '🧲', duration: 9, color: '#ff4f8b' },
  shield: { name: 'Love Shield', icon: '🛡️', duration: 15, color: '#64b5f6' },
  multi: { name: 'Heart ×2', icon: '✨', duration: 10, color: '#ffc107' },
  dash: { name: 'Love Dash', icon: '💨', duration: 4, color: '#ab47bc' },
}

// Obstacle shapes: collision box half-width, bottom, top, half-depth
export const OBSTACLES = {
  fence: { hw: 0.95, y0: 0, y1: 0.72, hd: 0.18, label: 'jump' },
  branch: { hw: 1.05, y0: 1.02, y1: 1.7, hd: 0.25, label: 'slide' },
  fountain: { hw: 0.9, y0: 0, y1: 3, hd: 0.85, label: 'dodge' },
  hedge: { hw: 1.0, y0: 0, y1: 3, hd: 0.55, label: 'dodge' },
  pot: { hw: 0.45, y0: 0, y1: 0.7, hd: 0.45, label: 'jump', moving: true },
  puddle: { hw: 0.95, y0: 0, y1: 0.18, hd: 0.9, label: 'jump' },
  gate: { hw: 1.05, y0: 0, y1: 0.4, hd: 0.2, label: 'time', moving: true },
  gap: { hw: 1.15, y0: -1, y1: 0.12, hd: 1.0, label: 'jump' },
}
