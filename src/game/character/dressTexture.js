import * as THREE from 'three'

const cache = new Map()

// Draws the dress pattern onto a canvas. 'maze' recreates the
// black & white geometric print from Elizabeth's photo.
export function getDressTexture(outfit) {
  const key = `${outfit.pattern}-${outfit.a}-${outfit.b}`
  if (cache.has(key)) return cache.get(key)

  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = outfit.a
  g.fillRect(0, 0, size, size)
  g.strokeStyle = outfit.b
  g.fillStyle = outfit.b

  if (outfit.pattern === 'maze') {
    // Bold black maze lines on white, like the dress in her photo.
    g.fillStyle = outfit.b
    g.fillRect(0, 0, size, size)
    g.strokeStyle = outfit.a
    const cell = 128
    g.lineWidth = 11
    g.lineCap = 'square'
    let seed = 7
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const rot = Math.floor(rnd() * 4)
        g.save()
        g.translate(x + cell / 2, y + cell / 2)
        g.rotate((rot * Math.PI) / 2)
        for (let r = 1; r <= 3; r++) {
          const s = r * 18
          g.beginPath()
          // square with a gap on one side → maze look
          g.moveTo(-s + 22, -s)
          g.lineTo(s, -s)
          g.lineTo(s, s)
          g.lineTo(-s, s)
          g.lineTo(-s, -s + (r % 2 ? 0 : 18))
          g.stroke()
        }
        g.restore()
      }
    }
    // a few long bars tying cells together
    g.lineWidth = 12
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.moveTo(0, i * cell + 4)
      g.lineTo(size, i * cell + 4)
      g.stroke()
    }
  } else if (outfit.pattern === 'stripe') {
    for (let y = 0; y < size; y += 64) g.fillRect(0, y, size, 18)
  } else if (outfit.pattern === 'stars') {
    for (let i = 0; i < 70; i++) {
      const x = (i * 97) % size
      const y = (i * 193) % size
      g.beginPath()
      g.arc(x, y, 2 + (i % 3), 0, Math.PI * 2)
      g.fill()
    }
  } else if (outfit.pattern === 'hearts') {
    g.font = '48px serif'
    for (let y = 30; y < size; y += 96)
      for (let x = (y / 96) % 2 ? 48 : 0; x < size; x += 96) g.fillText('♥', x, y)
  } else {
    // solid with soft sheen
    const grad = g.createLinearGradient(0, 0, size, size)
    grad.addColorStop(0, outfit.a)
    grad.addColorStop(1, outfit.b)
    g.fillStyle = grad
    g.fillRect(0, 0, size, size)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(outfit.pattern === 'maze' ? 3 : 2, outfit.pattern === 'maze' ? 1.5 : 2)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  cache.set(key, tex)
  return tex
}
