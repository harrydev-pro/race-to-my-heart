import * as THREE from 'three'

// Procedural textures & materials for Blossom Valley, Moonlight City
// and Heart Kingdom. Built once, on first use.
let T = null

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const billboardCache = new Map()
export function billboardMaterial(text, colors = ['#ff4f8b', '#7c4dff']) {
  const key = text + colors.join()
  if (billboardCache.has(key)) return billboardCache.get(key)
  const tex = canvasTex(512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, colors[0])
    grad.addColorStop(1, colors[1])
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(255,255,255,0.85)'
    g.lineWidth = 10
    g.strokeRect(10, 10, w - 20, h - 20)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const words = text.split(' ')
    const lines = []
    let cur = ''
    g.font = 'bold 40px Poppins, Arial, sans-serif'
    for (const wd of words) {
      if (g.measureText(cur + ' ' + wd).width > w - 70) {
        lines.push(cur)
        cur = wd
      } else cur = cur ? cur + ' ' + wd : wd
    }
    lines.push(cur)
    lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 48))
  })
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  billboardCache.set(key, m)
  return m
}

export function themeAssets() {
  if (T) return T
  const asphalt = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2a2b33'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2500; i++) {
      const v = 35 + Math.random() * 25
      g.fillStyle = `rgb(${v},${v},${v + 6})`
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2)
    }
    g.fillStyle = '#f2f2f2'
    ;[w / 3, (2 * w) / 3].forEach((x) => g.fillRect(x - 3, 0, 6, h / 2))
  }, [1, 25])
  const wood = canvasTex(256, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 32) {
      const v = 150 + Math.random() * 30
      g.fillStyle = `rgb(${v},${v * 0.68},${v * 0.45})`
      g.fillRect(0, y, w, 30)
      g.fillStyle = 'rgba(70,40,20,0.5)'
      g.fillRect(0, y + 30, w, 2)
      for (let i = 0; i < 6; i++) {
        g.fillStyle = 'rgba(90,55,30,0.25)'
        g.fillRect(Math.random() * w, y + Math.random() * 28, 40 + Math.random() * 60, 1.5)
      }
    }
  }, [2, 30])
  const marble = canvasTex(256, 256, (g, w, h) => {
    const s = 64
    for (let y = 0; y < h; y += s)
      for (let x = 0; x < w; x += s) {
        const alt = ((x + y) / s) % 2
        g.fillStyle = alt ? '#fbefe9' : '#f6dce4'
        g.fillRect(x, y, s, s)
      }
    g.strokeStyle = '#e8b04b'
    g.lineWidth = 3
    for (let i = 0; i <= w; i += s) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke()
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke()
    }
  }, [2.5, 30])
  const windows = canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#1b1d3a'
    g.fillRect(0, 0, w, h)
    for (let y = 8; y < h; y += 20)
      for (let x = 8; x < w; x += 18) {
        const r = Math.random()
        g.fillStyle = r < 0.45 ? '#ffd98a' : r < 0.55 ? '#ff9ec7' : r < 0.62 ? '#9fd8ff' : '#2a2d50'
        g.fillRect(x, y, 10, 12)
      }
  }, [1, 1])
  const stone = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#e9dfe8'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 32)
      for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) {
        const v = 215 + Math.random() * 25
        g.fillStyle = `rgb(${v},${v - 12},${v - 4})`
        g.fillRect(x + 2, y + 2, 60, 28)
      }
  }, [6, 1])
  const barrier = canvasTex(128, 32, (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#e53935'
    for (let x = -32; x < w + 32; x += 32) {
      g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, 0); g.lineTo(x + 32, 0); g.lineTo(x + 16, h); g.fill()
    }
  }, [2, 1])

  const std = (o) => new THREE.MeshStandardMaterial(o)
  T = {
    tex: { asphalt, wood, marble, windows, stone },
    mat: {
      asphalt: std({ map: asphalt, roughness: 0.85 }),
      wood: std({ map: wood, roughness: 0.8 }),
      marble: std({ map: marble, roughness: 0.35 }),
      blossom: std({ color: '#ffb7d0', roughness: 0.85, flatShading: true }),
      blossomDeep: std({ color: '#ff8fb8', roughness: 0.85, flatShading: true }),
      darkTrunk: std({ color: '#5b3a2e', roughness: 1 }),
      river: std({ color: '#79c8f0', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.85 }),
      waterfall: std({ color: '#d8f3ff', emissive: '#9fdcff', emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }),
      cliff: std({ color: '#8aa07a', roughness: 1, flatShading: true }),
      rail: std({ color: '#9b6a43', roughness: 0.8 }),
      lanternPink: std({ color: '#ffd1e3', emissive: '#ff7fb0', emissiveIntensity: 1.3 }),
      sidewalk: std({ color: '#5a5c6e', roughness: 0.9 }),
      building: [0.6, 0.85, 1.1].map((k) => {
        const t = windows.clone()
        t.needsUpdate = true
        t.repeat.set(1, 1.5 * k)
        return std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.7 })
      }),
      roof: std({ color: '#15162b', roughness: 0.9 }),
      neonPink: new THREE.MeshBasicMaterial({ color: '#ff4fa3', toneMapped: false }),
      neonBlue: new THREE.MeshBasicMaterial({ color: '#5ee7ff', toneMapped: false }),
      neonGold: new THREE.MeshBasicMaterial({ color: '#ffd36b', toneMapped: false }),
      streetLamp: std({ color: '#fff4cf', emissive: '#ffd27a', emissiveIntensity: 2 }),
      metal: std({ color: '#3a3d4c', roughness: 0.4, metalness: 0.7 }),
      barrier: std({ map: barrier, roughness: 0.6 }),
      stone: std({ map: stone, roughness: 0.85 }),
      stoneTop: std({ color: '#d9c9d6', roughness: 0.8 }),
      roofPink: std({ color: '#d6457a', roughness: 0.6 }),
      gold: std({ color: '#f3c14b', roughness: 0.25, metalness: 0.85 }),
      glowHeart: std({ color: '#ffe3f0', emissive: '#ff6fa8', emissiveIntensity: 1.6 }),
      magicWater: std({ color: '#c9b6ff', emissive: '#a58cff', emissiveIntensity: 0.6, transparent: true, opacity: 0.85, roughness: 0.1 }),
    },
  }
  return T
}
