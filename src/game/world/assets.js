import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Shared geometries, materials and procedural textures, built once.
let A = null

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

export function heartShape() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.5)
  s.bezierCurveTo(-0.15, -0.35, -0.6, -0.1, -0.6, 0.22)
  s.bezierCurveTo(-0.6, 0.5, -0.32, 0.62, -0.15, 0.55)
  s.bezierCurveTo(-0.06, 0.52, 0, 0.44, 0, 0.36)
  s.bezierCurveTo(0, 0.44, 0.06, 0.52, 0.15, 0.55)
  s.bezierCurveTo(0.32, 0.62, 0.6, 0.5, 0.6, 0.22)
  s.bezierCurveTo(0.6, -0.1, 0.15, -0.35, 0, -0.5)
  return s
}

function box(w, h, d, x = 0, y = 0, z = 0) {
  const g = new THREE.BoxGeometry(w, h, d)
  g.translate(x, y, z)
  return g
}
function cyl(rt, rb, h, x = 0, y = 0, z = 0, seg = 12) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg)
  g.translate(x, y, z)
  return g
}

export function assets() {
  if (A) return A
  const heartGeo = new THREE.ExtrudeGeometry(heartShape(), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4, curveSegments: 18 })
  heartGeo.center()

  // paved path, like the interlocking pavers in her photo
  const pathTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9b4ad'
    g.fillRect(0, 0, w, h)
    const bw = 64
    const bh = 32
    for (let y = 0; y < h; y += bh) {
      for (let x = -bw; x < w + bw; x += bw) {
        const off = (y / bh) % 2 ? bw / 2 : 0
        const shade = 168 + Math.floor(Math.random() * 30)
        g.fillStyle = `rgb(${shade},${shade - 4},${shade - 10})`
        g.fillRect(x + off + 2, y + 2, bw - 4, bh - 4)
      }
    }
  }, [3, 25])

  const grassTex = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#6fb35a'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      const v = Math.random()
      g.fillStyle = v > 0.5 ? '#7cc466' : '#5ea24c'
      g.fillRect(Math.random() * w, Math.random() * h, 2, 3)
    }
  }, [40, 60])

  // black & white kerb, like the one in her photo
  const kerbTex = canvasTex(128, 16, (g, w, h) => {
    g.fillStyle = '#f2f2f2'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#2a2a2a'
    g.fillRect(0, 0, w / 2, h)
  }, [30, 1])

  const flowerBallTex = canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#4f9a42'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 70; i++) {
      g.fillStyle = ['#ff4f6d', '#ff8a3d', '#ff6fa8', '#fff'][i % 4]
      g.beginPath()
      g.arc(Math.random() * w, Math.random() * h, 3, 0, Math.PI * 2)
      g.fill()
    }
  })

  const gateTex = canvasTex(64, 16, (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ff4f8b'
    for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 8, h)
  }, [4, 1])

  // white picket fence, merged into one geometry
  const fenceParts = [box(1.9, 0.09, 0.06, 0, 0.25, 0), box(1.9, 0.09, 0.06, 0, 0.55, 0)]
  for (let i = 0; i < 7; i++) {
    const x = -0.84 + i * 0.28
    fenceParts.push(box(0.12, 0.7, 0.05, x, 0.35, 0.04))
    const tip = new THREE.ConeGeometry(0.085, 0.1, 4)
    tip.rotateY(Math.PI / 4)
    tip.translate(x, 0.75, 0.04)
    fenceParts.push(tip)
  }
  const fenceGeo = mergeGeometries(fenceParts.map((g) => g.toNonIndexed()))

  const fountainStone = mergeGeometries([
    cyl(0.85, 0.9, 0.5, 0, 0.25, 0, 24),
    cyl(0.14, 0.2, 1.3, 0, 0.9, 0),
    cyl(0.45, 0.15, 0.18, 0, 1.55, 0, 20),
    cyl(0.08, 0.1, 0.4, 0, 1.8, 0),
    cyl(0.25, 0.08, 0.1, 0, 2.0, 0, 16),
  ].map((g) => g.toNonIndexed()))

  const treeTrunk = cyl(0.14, 0.22, 2.2, 0, 1.1, 0, 8)
  const treeLeaves = mergeGeometries([
    new THREE.IcosahedronGeometry(1.3, 1).translate(0, 2.9, 0),
    new THREE.IcosahedronGeometry(1.0, 1).translate(0.7, 2.5, 0.3),
    new THREE.IcosahedronGeometry(0.95, 1).translate(-0.6, 2.6, -0.3),
  ].map((g) => g.toNonIndexed()))

  const pillarGeo = box(0.75, 2.8, 0.75, 0, 1.4, 0)

  A = {
    heartGeo,
    fenceGeo,
    fountainStone,
    treeTrunk,
    treeLeaves,
    pillarGeo,
    sphere: new THREE.SphereGeometry(1, 16, 12),
    flower: new THREE.IcosahedronGeometry(0.11, 0),
    box: new THREE.BoxGeometry(1, 1, 1),
    cylinder: new THREE.CylinderGeometry(1, 1, 1, 16),
    torus: new THREE.TorusGeometry(1, 0.08, 8, 32),
    circle: new THREE.CircleGeometry(1, 24),
    plane: new THREE.PlaneGeometry(1, 1),
    tex: { pathTex, grassTex, kerbTex, flowerBallTex, gateTex },
    mat: {
      path: new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.9 }),
      grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }),
      kerb: new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.7 }),
      hedge: new THREE.MeshStandardMaterial({ color: '#3f8f3a', roughness: 0.95 }),
      hedgeDark: new THREE.MeshStandardMaterial({ color: '#2f7a30', roughness: 0.95 }),
      flower: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }),
      wall: new THREE.MeshStandardMaterial({ color: '#eeeceb', roughness: 0.85 }),
      pillar: new THREE.MeshStandardMaterial({ color: '#4a4d55', roughness: 0.7 }),
      cap: new THREE.MeshStandardMaterial({ color: '#9a9ca1', roughness: 0.6 }),
      trunk: new THREE.MeshStandardMaterial({ color: '#6d4c35', roughness: 1 }),
      leaves: new THREE.MeshStandardMaterial({ color: '#4caf50', roughness: 0.9, flatShading: true }),
      white: new THREE.MeshStandardMaterial({ color: '#fbfbf8', roughness: 0.6 }),
      wood: new THREE.MeshStandardMaterial({ color: '#8b5e3c', roughness: 0.85 }),
      stone: new THREE.MeshStandardMaterial({ color: '#d9d2c7', roughness: 0.8 }),
      water: new THREE.MeshStandardMaterial({ color: '#7fd3ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75 }),
      puddle: new THREE.MeshStandardMaterial({ color: '#6fbfe8', roughness: 0.02, metalness: 0.3, transparent: true, opacity: 0.85 }),
      flowerBall: new THREE.MeshStandardMaterial({ map: flowerBallTex, roughness: 0.9 }),
      gate: new THREE.MeshStandardMaterial({ map: gateTex, roughness: 0.5 }),
      pink: new THREE.MeshStandardMaterial({ color: '#ff8fb8', roughness: 0.6 }),
      rosePink: new THREE.MeshStandardMaterial({ color: '#ff5c8a', roughness: 0.5 }),
      heart: new THREE.MeshStandardMaterial({ color: '#ff2e63', emissive: '#ff1f5a', emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.1 }),
      golden: new THREE.MeshStandardMaterial({ color: '#ffc93c', emissive: '#ff9f00', emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.8 }),
      memory: new THREE.MeshStandardMaterial({ color: '#fff0f6', emissive: '#ff8fc8', emissiveIntensity: 1.1, roughness: 0.2 }),
      giant: new THREE.MeshStandardMaterial({ color: '#ff3d7f', emissive: '#ff2f6d', emissiveIntensity: 1.2, roughness: 0.2 }),
      glow: new THREE.MeshBasicMaterial({ color: '#ffd1e3', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }),
      gold: new THREE.MeshStandardMaterial({ color: '#f3c14b', roughness: 0.25, metalness: 0.85 }),
      envelope: new THREE.MeshStandardMaterial({ color: '#fff6e8', emissive: '#ffe0c0', emissiveIntensity: 0.35, roughness: 0.6 }),
      red: new THREE.MeshStandardMaterial({ color: '#d81b46', roughness: 0.4 }),
      stem: new THREE.MeshStandardMaterial({ color: '#2e7d32', roughness: 0.7 }),
      giftBox: new THREE.MeshStandardMaterial({ color: '#ff6fa8', emissive: '#ff4f8b', emissiveIntensity: 0.25, roughness: 0.45 }),
      lamp: new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 1.4 }),
      dark: new THREE.MeshStandardMaterial({ color: '#2b2b30', roughness: 0.5, metalness: 0.4 }),
    },
  }
  return A
}
