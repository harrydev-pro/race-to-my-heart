import { CHUNK, LANES } from './constants'

// Deterministic random per chunk so a story level is always the same.
function rng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 100000) / 100000
  }
}

const pick3 = (r) => Math.floor(r() * 3)
const free1 = (r, kind) => {
  const free = pick3(r)
  return [0, 1, 2].filter((l) => l !== free).map((l) => [l, kind])
}

const PATTERNS = {
  oneFence: (r) => [[pick3(r), 'fence']],
  twoFence: (r) => free1(r, 'fence'),
  allFence: () => [[0, 'fence'], [1, 'fence'], [2, 'fence']],
  allBranch: () => [[0, 'branch'], [1, 'branch'], [2, 'branch']],
  fountainFence: (r) => {
    const f = pick3(r)
    const others = [0, 1, 2].filter((l) => l !== f)
    return [[f, 'fountain'], [others[Math.floor(r() * 2)], 'fence']]
  },
  hedges: (r) => free1(r, 'hedge'),
  pot: (r) => [[pick3(r), 'pot']],
  puddles: (r) => free1(r, 'puddle'),
  gate: (r) => {
    const l = pick3(r)
    return [[l, 'gate'], ...[0, 1, 2].filter((x) => x !== l && r() < 0.5).map((x) => [x, 'hedge'])]
  },
  branchFence: (r) => {
    const l = pick3(r)
    return [0, 1, 2].map((x) => [x, x === l ? 'fence' : 'branch'])
  },
  hedgeBranch: (r) => {
    const h = pick3(r)
    return [0, 1, 2].map((x) => [x, x === h ? 'hedge' : 'branch'])
  },
  potFence: (r) => [[pick3(r), 'pot'], [pick3(r), 'fence']].filter((v, i, a) => i === 0 || v[0] !== a[0][0]),
}

function patternsFor(level, mode) {
  if (mode === 'hunt') return ['oneFence', 'pot', 'puddles', 'oneFence']
  const base = ['oneFence', 'twoFence', 'fountainFence', 'hedges', 'puddles']
  if (level > 4) base.push('allFence', 'allBranch', 'pot')
  if (level > 9) base.push('gate', 'branchFence', 'pot')
  if (level > 16) base.push('gate', 'branchFence', 'allBranch', 'hedgeBranch', 'potFence')
  if (level > 24) base.push('hedgeBranch', 'potFence', 'gate')
  return base
}

const freeLanes = (obs) => {
  const blocked = new Set(obs.map(([l]) => l))
  return [0, 1, 2].filter((l) => !blocked.has(l))
}
const inRange = (idx, range) => range && idx >= range[0] && idx <= range[1]

// Items that live outside chunks (e.g. the Giant Heart that runs away).
export function generateExtras(cfg) {
  const sp = cfg.specials || {}
  const extras = []
  if (sp.chase) {
    extras.push({ id: 'chase', kind: 'giant', chase: true, lane: 1, x: 0, y: 1.6, z: -sp.chase[0] * CHUNK, fleeUntil: -sp.chase[1] * CHUNK })
  }
  return extras
}

export function generateChunk(idx, cfg) {
  const r = rng((cfg.seed || 1) * 7919 + idx * 104729)
  const z0 = -idx * CHUNK
  const obstacles = []
  const items = []
  const story = cfg.mode === 'story'
  const sp = (story && cfg.specials) || {}
  const lastChunk = cfg.length ? Math.floor(cfg.length / CHUNK) : Infinity
  let n = 0
  const id = () => `${idx}-${n++}`
  const item = (kind, lane, y, z, extra = {}) => items.push({ id: id(), kind, lane, x: LANES[lane], y, z, ...extra })
  const obstacle = (kind, lane, z) => obstacles.push({ id: id(), kind, lane, x: LANES[lane], z, phase: r() * 6.28 })

  const addTrail = (lane, zStart, count = 5, step = 1.6, goldenChance = 0.2) => {
    for (let i = 0; i < count; i++) item(i === count - 1 && r() < goldenChance ? 'golden' : 'heart', lane, 0.9, zStart - i * step)
  }
  const addArc = (lane, zc) => {
    for (let i = -3; i <= 3; i++) {
      const t = i / 3.5
      item('heart', lane, 0.9 + 1.25 * (1 - t * t), zc - i * 1.25)
    }
  }

  // start area & finish area are calm
  if (idx < 2) {
    if (idx === 1) addTrail(1, z0 - 6, 8, 2)
    return { idx, z0, obstacles, items }
  }
  if (idx >= lastChunk) {
    if (idx === lastChunk) {
      addTrail(1, z0 + 6, 4, 1.8, 0)
      item('giant', 1, 1.4, -cfg.length + 3)
    }
    return { idx, z0, obstacles, items, finish: idx === lastChunk }
  }

  // ── special events that take over a whole chunk ─────────────
  if (sp.butterflies && (idx === sp.butterflies || idx === sp.butterflies + 1)) {
    // a calm stretch where butterflies weave a route between lanes
    const route = idx === sp.butterflies ? [1, 0, 0, 1] : [2, 2, 1, 1]
    route.forEach((lane, i) => {
      const z = z0 - 4 - i * 7
      item('butterfly', lane, 1.25, z)
      item('heart', lane, 0.9, z + 2.3)
    })
    if (idx === sp.butterflies) obstacle('fence', 2, z0 - 15)
    else obstacle('fence', 0, z0 - 15)
    return { idx, z0, obstacles, items, event: 'butterflies' }
  }
  if (sp.heartPath && (idx === sp.heartPath || idx === sp.heartPath + 1)) {
    // hearts drawn in the shape of a giant heart across the path
    for (let i = 0; i < 36; i++) {
      const t = (i / 36) * Math.PI * 2
      const hx = 16 * Math.pow(Math.sin(t), 3)
      const hz = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      const x = (hx / 16) * 2.2
      const z = -sp.heartPath * CHUNK - 30 + (hz / 17) * 26
      if (z <= z0 && z > z0 - CHUNK) items.push({ id: id(), kind: i % 6 === 0 ? 'golden' : 'heart', lane: 1, x, y: 0.9, z })
    }
    return { idx, z0, obstacles, items, event: 'heartPath' }
  }
  if (inRange(idx, sp.bridge)) {
    // the heart bridge: jump the water gaps between heart platforms
    ;[6, 16, 26].forEach((off) => {
      const z = z0 - off
      ;[0, 1, 2].forEach((l) => obstacle('gap', l, z))
      addArc(pick3(r), z)
    })
    return { idx, z0, obstacles, items, event: 'bridge' }
  }

  const rows = cfg.mode === 'hunt' ? [14] : [8, 20]
  rows.forEach((off, rowI) => {
    const rowZ = z0 - off
    let obs = []
    let forced = null
    if (cfg.mode !== 'free') {
      if (idx === sp.memory && rowI === 0) forced = 'allFence'
      else if (idx === sp.letter && rowI === 1) obs = [[0, 'fountain'], [2, 'fence']]
      else if (idx === sp.gift && rowI === 0) obs = [[1, 'fountain'], [2, 'fence']]
      else if (idx === sp.secret && rowI === 1) obs = [[2, 'hedge'], [1, 'hedge']]
      else if (idx === sp.lastRose && rowI === 0) obs = [[2, 'fountain'], [0, 'fence']]
      else {
        const list = patternsFor(idx + (cfg.difficulty || 0), cfg.mode)
        forced = list[Math.floor(r() * list.length)]
      }
      if (forced) obs = PATTERNS[forced](r)
    }
    obs.forEach(([lane, kind]) => obstacle(kind, lane, rowZ))

    const groundFree = freeLanes(obs)
    const free = freeLanes(obs.filter(([, k]) => k === 'fountain' || k === 'hedge' || k === 'gate'))
    const allJump = obs.length === 3 && obs.every(([, k]) => k === 'fence')
    const memoryRow = idx === sp.memory && rowI === 0

    if (allJump) {
      const lane = memoryRow ? 1 : pick3(r)
      addArc(lane, rowZ)
      if (memoryRow) {
        const top = items.find((it) => it.lane === lane && Math.abs(it.z - rowZ) < 0.1)
        if (top) top.kind = 'memory'
      }
    } else if (cfg.mode === 'hunt') {
      ;[0, 1, 2].forEach((l) => addTrail(l, rowZ + 12, 6, 1.6, 0.25))
    } else {
      const lanes = groundFree.length ? groundFree : free.length ? free : [1]
      addTrail(lanes[Math.floor(r() * lanes.length)], rowZ + 10, 5, 1.6)
      const fence = obs.find(([, k]) => k === 'fence')
      if (fence && r() < 0.45) addArc(fence[0], rowZ)
    }

    const freeLane = (groundFree.length ? groundFree : [1])[0]
    if (story) {
      if (sp.roses?.includes(idx) && rowI === 1) item('rose', freeLane, 1.0, rowZ + 3)
      // hidden collectibles sit just behind a blocker: swing into that lane right after it
      if (idx === sp.letter && rowI === 1) item('letter', 0, 1.0, rowZ - 6)
      if (idx === sp.gift && rowI === 0) item('gift', 2, 2.0, rowZ)
      if (idx === sp.secret && rowI === 1) item('secret', 2, 1.1, rowZ - 6)
      if (idx === sp.lastRose && rowI === 0) item('lastRose', 2, 0.9, rowZ - 6)
      const pw = sp.powers?.[idx]
      if (pw && rowI === 0) item('power', freeLane, 1.0, rowZ - 5, { power: pw })
    } else if (cfg.mode !== 'free' && rowI === 0 && idx % 4 === 0) {
      item('power', freeLane, 1.0, rowZ - 5, { power: ['magnet', 'shield', 'multi', 'dash'][Math.floor(r() * 4)] })
    }
    if (cfg.mode === 'free' && r() < 0.15) item('rose', pick3(r), 1.0, rowZ - 4)
    if (cfg.mode === 'endless' && idx % 20 === 0 && rowI === 1) item('giant', 1, 1.4, rowZ - 5)
  })

  return { idx, z0, obstacles, items }
}
