import { CHUNK, LANES, GRAVITY, JUMP_V, SLIDE_TIME, STAND_H, SLIDE_H, PLAYER_HW, OBSTACLES, POWERUPS } from './constants'
import { generateChunk, generateExtras } from './levelGen'

// The run simulation lives outside React so it can update every
// frame without re-rendering. React components read from `run`.

export const MODES = {
  story: { mode: 'story', speed0: 11, speed1: 15, lives: 3 },
  endless: { mode: 'endless', speed0: 11, speed1: 24, lives: 3 },
  hunt: { mode: 'hunt', speed0: 11.5, speed1: 14, lives: Infinity, timeLimit: 60 },
  free: { mode: 'free', speed0: 9, speed1: 9, lives: Infinity },
}

export const run = {
  active: false,
  cfg: null,
  t: 0,
  z: 0,
  x: 0,
  y: 0,
  vy: 0,
  lane: 1,
  speed: 11,
  slideT: 0,
  stumbleT: 0,
  invulnT: 0,
  grounded: true,
  lean: 0,
  lives: 3,
  stumbles: 0,
  hearts: 0,
  golden: 0,
  roses: 0,
  letter: false,
  memory: false,
  gift: false,
  giant: false,
  jumps: 0,
  slides: 0,
  streak: 0,
  bestStreak: 0,
  powers: {},
  chunks: new Map(),
  chunkRange: [0, 0],
  extras: [],
  butterflies: 0,
  secret: false,
  lastRose: false,
  chaseCaught: false,
  bridgeDone: false,
  bridgeFailed: false,
  finished: false,
  failed: false,
  timeLeft: null,
  started: false,
  countdown: 0,
  mode: 'idle',
  victoryT: 0,
  queue: [],
}

let listeners = new Set()
export function onRunEvent(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function emit(type, data) {
  listeners.forEach((fn) => fn(type, data))
}

export function startRun(modeKey, extra = {}) {
  const cfg = { ...MODES[modeKey], ...extra, seed: extra.seed ?? (modeKey === 'story' ? extra.chapter || 1 : Math.floor(Math.random() * 1e6)) }
  Object.assign(run, {
    active: true,
    cfg,
    t: 0,
    z: 0,
    x: 0,
    y: 0,
    vy: 0,
    lane: 1,
    speed: cfg.speed0,
    slideT: 0,
    stumbleT: 0,
    invulnT: 0,
    grounded: true,
    lean: 0,
    lives: cfg.lives,
    stumbles: 0,
    hearts: 0,
    golden: 0,
    roses: 0,
    letter: false,
    memory: false,
    gift: false,
    giant: false,
    jumps: 0,
    slides: 0,
    streak: 0,
    bestStreak: 0,
    powers: {},
    finished: false,
    failed: false,
    timeLeft: cfg.timeLimit ?? null,
    started: false,
    countdown: 3.2,
    mode: 'idle',
    victoryT: 0,
    queue: [],
    butterflies: 0,
    secret: false,
    lastRose: false,
    chaseCaught: false,
    bridgeDone: false,
    bridgeFailed: false,
    bridgeToast: false,
  })
  run.extras = generateExtras(cfg)
  run.chunks = new Map()
  run.chunkRange = [-1, -1]
  ensureChunks()
}

export function stopRun() {
  run.active = false
}

export function input(action) {
  if (!run.active || !run.started || run.finished || run.failed) return
  run.queue.push(action)
}

function ensureChunks() {
  const cur = Math.max(0, Math.floor(-run.z / CHUNK))
  const first = Math.max(0, cur - 1)
  const last = cur + 4
  for (let i = first; i <= last; i++) {
    if (!run.chunks.has(i)) run.chunks.set(i, generateChunk(i, run.cfg))
  }
  for (const k of run.chunks.keys()) if (k < first) run.chunks.delete(k)
  if (run.chunkRange[0] !== first || run.chunkRange[1] !== last) {
    run.chunkRange = [first, last]
    emit('chunks', run.chunkRange)
  }
}

export function obstacleX(o, t) {
  if (o.kind === 'pot') return Math.sin(t * 1.25 + o.phase) * 2.2
  return o.x
}
export function obstacleY(o, t) {
  // moving gate: bar bottom height
  if (o.kind === 'gate') return 0.15 + (1 + Math.sin(t * 2.1 + o.phase)) * 0.95
  return 0
}

function bridgeRange() {
  const b = run.cfg?.specials?.bridge
  return b ? [-b[0] * CHUNK, -(b[1] + 1) * CHUNK] : null
}
function inBridge() {
  const b = bridgeRange()
  return b && run.z <= b[0] && run.z >= b[1]
}

function handleInput() {
  while (run.queue.length) {
    const a = run.queue.shift()
    if (a === 'left' && run.lane > 0) {
      run.lane--
      emit('sfx', 'whoosh')
    } else if (a === 'right' && run.lane < 2) {
      run.lane++
      emit('sfx', 'whoosh')
    } else if (a === 'jump' && run.grounded) {
      run.vy = run.powers.dash ? JUMP_V * 1.1 : JUMP_V
      run.grounded = false
      run.slideT = 0
      run.jumps++
      emit('sfx', 'jump')
    } else if (a === 'slide') {
      if (!run.grounded) run.vy = -18 // fast drop
      if (run.slideT <= 0) {
        run.slides++
        emit('sfx', 'slide')
      }
      run.slideT = SLIDE_TIME
    }
  }
}

function collect(it) {
  it.collected = true
  it.collectT = run.t
  const mult = run.powers.multi ? 2 : 1
  switch (it.kind) {
    case 'heart':
      run.hearts += 1 * mult
      run.streak++
      emit('sfx', 'heart')
      break
    case 'golden':
      run.hearts += 5 * mult
      run.golden++
      run.streak++
      emit('sfx', 'golden')
      emit('toast', { icon: '💛', text: 'Golden heart +' + 5 * mult })
      break
    case 'giant':
      run.hearts += 25 * mult
      run.giant = true
      if (it.chase) run.chaseCaught = true
      emit('sfx', 'giant')
      emit('toast', { icon: '💖', text: (it.chase ? 'You caught the Giant Heart! +' : 'Giant Heart! +') + 25 * mult })
      break
    case 'butterfly':
      run.butterflies++
      run.hearts += 1 * mult
      emit('sfx', 'golden')
      emit('toast', { icon: '🦋', text: `Butterfly ${run.butterflies}` })
      break
    case 'secret':
      run.secret = true
      emit('sfx', 'special')
      emit('toast', { icon: '🗝️', text: 'You found the Secret Garden!' })
      break
    case 'lastRose':
      run.lastRose = true
      emit('sfx', 'special')
      emit('toast', { icon: '🌹', text: 'The Last Rose!' })
      break
    case 'memory':
      run.memory = true
      run.hearts += 3
      emit('sfx', 'special')
      emit('toast', { icon: '📸', text: 'Memory Heart! A memory was unlocked' })
      break
    case 'rose':
      run.roses++
      emit('sfx', 'special')
      emit('toast', { icon: '🌹', text: `Rose ${run.roses} found` })
      break
    case 'letter':
      run.letter = true
      emit('sfx', 'special')
      emit('toast', { icon: '💌', text: 'You found a hidden love letter!' })
      break
    case 'gift':
      run.gift = true
      emit('sfx', 'special')
      emit('toast', { icon: '🎁', text: 'A hidden gift box!' })
      break
    case 'power': {
      const p = POWERUPS[it.power]
      run.powers[it.power] = p.duration
      emit('sfx', 'power')
      emit('toast', { icon: p.icon, text: p.name })
      break
    }
  }
  run.bestStreak = Math.max(run.bestStreak, run.streak)
  emit('collect', it)
}

function hit(o) {
  if (run.invulnT > 0) return
  if (run.powers.shield) {
    delete run.powers.shield
    run.invulnT = 1
    emit('sfx', 'shield')
    emit('toast', { icon: '🛡️', text: 'Shield protected you!' })
    return
  }
  run.stumbles++
  run.streak = 0
  if (inBridge()) run.bridgeFailed = true
  run.stumbleT = 0.55
  run.invulnT = 1.6
  run.speed = Math.max(run.cfg.speed0 * 0.55, run.speed * 0.55)
  emit('sfx', 'hit')
  emit('hit', o)
  if (Number.isFinite(run.lives)) {
    run.lives--
    if (run.lives <= 0) {
      run.failed = true
      run.mode = 'stumble'
      emit('failed')
    }
  }
}

// Fixed sub-steps keep the game fair even on slow phones.
export function update(dtRaw) {
  if (!run.active) return
  const total = Math.min(dtRaw, 0.1)
  const n = Math.max(1, Math.ceil(total / (1 / 60)))
  for (let i = 0; i < n && run.active; i++) step(total / n)
}

function step(dt) {
  run.t += dt

  if (!run.started) {
    run.countdown -= dt
    run.mode = 'idle'
    if (run.countdown <= 0) {
      run.started = true
      emit('go')
    }
    return
  }

  if (run.finished) {
    run.victoryT += dt
    // ease to a stop, then celebrate
    run.speed = Math.max(0, run.speed - dt * 14)
    run.z -= run.speed * dt
    run.mode = run.speed > 0.5 ? 'run' : 'victory'
    run.y = Math.max(0, run.y + run.vy * dt)
    run.vy -= GRAVITY * dt
    return
  }
  if (run.failed) {
    run.stumbleT -= dt
    run.speed = Math.max(0, run.speed - dt * 25)
    run.z -= run.speed * dt
    return
  }

  handleInput()

  // speed ramps up with distance
  const cfg = run.cfg
  const dist = -run.z
  const progress = cfg.length ? Math.min(1, dist / cfg.length) : Math.min(1, dist / 3000)
  const targetSpeed = (cfg.speed0 + (cfg.speed1 - cfg.speed0) * progress) * (run.powers.dash ? 1.45 : 1)
  run.speed += (targetSpeed - run.speed) * Math.min(1, dt * (run.stumbleT > 0 ? 0.6 : 1.2))
  run.z -= run.speed * dt

  // lateral
  const tx = LANES[run.lane]
  const dx = tx - run.x
  run.x += dx * Math.min(1, dt * 14)
  run.lean += (Math.max(-1, Math.min(1, dx * 0.35)) - run.lean) * Math.min(1, dt * 10)

  // vertical
  if (!run.grounded) {
    run.vy -= GRAVITY * dt
    run.y += run.vy * dt
    if (run.y <= 0) {
      run.y = 0
      run.vy = 0
      run.grounded = true
      emit('sfx', 'land')
    }
  }
  if (run.slideT > 0) run.slideT -= dt
  if (run.stumbleT > 0) run.stumbleT -= dt
  if (run.invulnT > 0) run.invulnT -= dt

  // power-ups
  for (const k of Object.keys(run.powers)) {
    run.powers[k] -= dt
    if (run.powers[k] <= 0) delete run.powers[k]
  }

  // timer
  if (run.timeLeft != null) {
    run.timeLeft -= dt
    if (run.timeLeft <= 0) {
      run.timeLeft = 0
      finish()
      return
    }
  }

  ensureChunks()

  // heart bridge challenge
  const br = bridgeRange()
  if (br && !run.bridgeDone && !run.bridgeFailed && run.z < br[1]) {
    run.bridgeDone = true
    emit('sfx', 'mission')
    emit('toast', { icon: '🌉', text: 'Bridge of Love crossed!' })
  }
  if (br && run.z <= br[0] && run.z > br[0] - 2 && !run.bridgeToast) {
    run.bridgeToast = true
    emit('toast', { icon: '🌉', text: 'The Heart Bridge — jump the gaps!' })
  }

  // the Giant Heart runs ahead until its finish point
  for (const it of run.extras) {
    if (!it.chase || it.collected) continue
    if (!it.announced && run.z - it.z < 60) {
      it.announced = true
      emit('toast', { icon: '💖', text: 'Chase the Giant Heart!' })
    }
    if (it.announced) it.z = Math.max(it.fleeUntil, Math.min(it.z, run.z - 24))
  }

  // collisions
  const sliding = run.slideT > 0 && run.grounded
  const pTop = run.y + (sliding ? SLIDE_H : STAND_H)
  const pBot = run.y
  const pc = run.y + (sliding ? 0.4 : 0.85)
  const magnet = !!run.powers.magnet
  const groups = [...run.chunks.values(), { obstacles: [], items: run.extras }]
  for (const ch of groups) {
    for (const o of ch.obstacles) {
      if (o.passed) continue
      const def = OBSTACLES[o.kind]
      const dz = Math.abs(o.z - run.z)
      if (dz > def.hd + 0.3) {
        if (o.z > run.z + 2) o.passed = true
        continue
      }
      const ox = obstacleX(o, run.t)
      if (Math.abs(ox - run.x) > def.hw + PLAYER_HW - 0.15) continue
      let y0 = def.y0
      let y1 = def.y1
      if (o.kind === 'gate') {
        y0 = obstacleY(o, run.t)
        y1 = y0 + 0.4
      }
      // forgiving: shave a little off the top of low obstacles
      if (pBot < y1 - 0.08 && pTop > y0 + 0.05) {
        o.passed = true
        hit(o)
      }
    }
    for (const it of ch.items) {
      if (it.collected) continue
      const big = it.kind === 'giant'
      let dz = it.z - run.z
      if (magnet && (it.kind === 'heart' || it.kind === 'golden') && dz < 0 && dz > -9) {
        // pull hearts toward her
        it.x += (run.x - it.x) * Math.min(1, dt * 7)
        it.y += (pc - it.y) * Math.min(1, dt * 5)
        it.z += (run.z - it.z) * Math.min(1, dt * 4)
        dz = it.z - run.z
      }
      if (Math.abs(dz) < (big ? 1.6 : 0.9) && Math.abs(it.x - run.x) < (big ? 3 : 0.95) && Math.abs(it.y - pc) < (big ? 3 : 1.25)) {
        collect(it)
      } else if (dz > 3 && (it.kind === 'heart' || it.kind === 'golden')) {
        it.collected = true
        it.missed = true
        run.streak = 0
      }
    }
  }

  // animation mode
  run.mode = run.stumbleT > 0 ? 'stumble' : !run.grounded ? 'jump' : sliding ? 'slide' : 'run'

  // finish line
  if (cfg.length && dist >= cfg.length) finish()
}

function finish() {
  run.finished = true
  run.victoryT = 0
  emit('finished')
}

export function summary() {
  const finished = run.finished && !run.failed
  return {
    mode: run.cfg?.mode,
    chapter: run.cfg?.chapter,
    finished: finished ? 1 : 0,
    hearts: run.hearts,
    golden: run.golden,
    roses: run.roses,
    letter: run.letter ? 1 : 0,
    memory: run.memory ? 1 : 0,
    gift: run.gift ? 1 : 0,
    giant: run.giant ? 1 : 0,
    flawless: finished && run.stumbles === 0 && run.cfg?.mode === 'story' ? 1 : 0,
    resilient: finished && run.stumbles <= 1 ? 1 : 0,
    butterflies: run.butterflies,
    bridge: run.bridgeDone ? 1 : 0,
    secret: run.secret ? 1 : 0,
    lastRose: run.lastRose ? 1 : 0,
    heartWon: finished && run.chaseCaught ? 1 : 0,
    stumbles: run.stumbles,
    distance: Math.round(-run.z),
    jumps: run.jumps,
    slides: run.slides,
    bestStreak: run.bestStreak,
  }
}
