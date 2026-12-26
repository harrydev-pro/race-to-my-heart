// Synthesised audio: no files needed. Music and SFX have
// independent volume controls.

let ctx = null
let master, musicGain, sfxGain
let musicVol = 0.6
let sfxVol = 0.8
let track = null
let timer = null
let nextTime = 0
let step = 0

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.9
  master.connect(ctx.destination)
  musicGain = ctx.createGain()
  musicGain.gain.value = musicVol * 0.5
  musicGain.connect(master)
  sfxGain = ctx.createGain()
  sfxGain.gain.value = sfxVol
  sfxGain.connect(master)
  if (track) playMusic(track, true)
}

export function setVolumes(music, sfx) {
  musicVol = music
  sfxVol = sfx
  if (musicGain) musicGain.gain.setTargetAtTime(music * 0.5, ctx.currentTime, 0.1)
  if (sfxGain) sfxGain.gain.setTargetAtTime(sfx, ctx.currentTime, 0.05)
}

function tone({ freq, type = 'sine', t = 0, dur = 0.2, vol = 0.3, attack = 0.005, to, dest, filter }) {
  if (!ctx) return
  const now = ctx.currentTime + t
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, now)
  if (to) o.frequency.exponentialRampToValueAtTime(to, now + dur)
  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(vol, now + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  let node = o
  if (filter) {
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = filter
    o.connect(f)
    node = f
  }
  node.connect(g)
  g.connect(dest || sfxGain)
  o.start(now)
  o.stop(now + dur + 0.05)
}

function noise({ t = 0, dur = 0.2, vol = 0.2, freq = 1200, q = 1, type = 'bandpass', dest }) {
  if (!ctx) return
  const now = ctx.currentTime + t
  const len = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = ctx.createBufferSource()
  src.buffer = buf
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.value = vol
  src.connect(f)
  f.connect(g)
  g.connect(dest || sfxGain)
  src.start(now)
}

const N = (n) => 440 * Math.pow(2, (n - 69) / 12) // midi → Hz

export function sfx(name) {
  if (!ctx) return
  switch (name) {
    case 'heart':
      tone({ freq: N(88), dur: 0.12, vol: 0.16 })
      tone({ freq: N(93), t: 0.06, dur: 0.22, vol: 0.14 })
      break
    case 'golden':
      ;[88, 92, 95, 100].forEach((n, i) => tone({ freq: N(n), t: i * 0.05, dur: 0.3, vol: 0.13, type: 'triangle' }))
      break
    case 'giant':
    case 'special':
      ;[76, 81, 84, 88, 93].forEach((n, i) => tone({ freq: N(n), t: i * 0.07, dur: 0.5, vol: 0.13, type: 'triangle' }))
      break
    case 'power':
      ;[72, 76, 79, 84, 88].forEach((n, i) => tone({ freq: N(n), t: i * 0.04, dur: 0.18, vol: 0.12, type: 'square', filter: 2500 }))
      break
    case 'jump':
      tone({ freq: 300, to: 700, dur: 0.18, vol: 0.12, type: 'triangle' })
      break
    case 'slide':
      noise({ dur: 0.35, vol: 0.25, freq: 900, q: 0.7 })
      break
    case 'whoosh':
      noise({ dur: 0.14, vol: 0.12, freq: 1800, q: 0.8 })
      break
    case 'land':
      tone({ freq: 120, to: 60, dur: 0.12, vol: 0.2 })
      noise({ dur: 0.08, vol: 0.1, freq: 400, type: 'lowpass' })
      break
    case 'step':
      noise({ dur: 0.05, vol: 0.05, freq: 600, type: 'lowpass' })
      break
    case 'hit':
      tone({ freq: 160, to: 70, dur: 0.35, vol: 0.3, type: 'sawtooth', filter: 800 })
      noise({ dur: 0.2, vol: 0.2, freq: 300, type: 'lowpass' })
      break
    case 'shield':
      tone({ freq: N(84), to: N(72), dur: 0.4, vol: 0.18, type: 'triangle' })
      break
    case 'click':
      tone({ freq: N(84), dur: 0.06, vol: 0.08, type: 'triangle' })
      break
    case 'count':
      tone({ freq: N(72), dur: 0.15, vol: 0.15, type: 'triangle' })
      break
    case 'go':
      tone({ freq: N(84), dur: 0.35, vol: 0.18, type: 'triangle' })
      break
    case 'mission':
    case 'win':
      ;[72, 76, 79, 84, 79, 84, 88].forEach((n, i) => tone({ freq: N(n), t: i * 0.1, dur: 0.4, vol: 0.14, type: 'triangle' }))
      break
    case 'fail':
      ;[72, 68, 65, 60].forEach((n, i) => tone({ freq: N(n), t: i * 0.15, dur: 0.4, vol: 0.12, type: 'triangle' }))
      break
  }
}

// ── music ──────────────────────────────────────────────
// Each track: tempo, chord progression (midi roots), voicing,
// optional melody pattern and drums.
const TRACKS = {
  menu: { bpm: 72, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]], arp: true, drums: false, bell: [76, 74, 72, 71, 72, 74, 76, 79] },
  run: { bpm: 124, chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], arp: true, drums: true, bass: true, bell: [81, 79, 76, 79, 81, 84, 81, 79] },
  night: { bpm: 116, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 64]], arp: true, drums: true, bass: true, bell: [76, 79, 81, 84, 81, 79, 76, 72] },
  kingdom: { bpm: 128, chords: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], arp: true, drums: true, bass: true, bell: [84, 83, 81, 79, 81, 83, 84, 88] },
  memory: { bpm: 60, chords: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 64], [57, 60, 64, 67]], arp: true, drums: false, bell: null },
  ending: { bpm: 66, chords: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], arp: true, drums: false, bell: [79, 76, 77, 74, 76, 72, 74, 71] },
}

export function playMusic(name, force) {
  if (track === name && !force) return
  track = name
  if (!ctx) return
  clearInterval(timer)
  step = 0
  nextTime = ctx.currentTime + 0.1
  timer = setInterval(schedule, 50)
}

export function stopMusic() {
  track = null
  clearInterval(timer)
}

function schedule() {
  const tr = TRACKS[track]
  if (!tr || !ctx) return
  const stepDur = 60 / tr.bpm / 2 // eighth notes
  while (nextTime < ctx.currentTime + 0.2) {
    const t = nextTime - ctx.currentTime
    const bar = Math.floor(step / 8) % tr.chords.length
    const s = step % 8
    const chord = tr.chords[bar]
    if (s === 0) {
      chord.forEach((n) =>
        tone({ freq: N(n), type: 'triangle', t, dur: stepDur * 8.5, vol: 0.05, attack: 0.4, dest: musicGain, filter: 1400 }),
      )
      if (tr.bass) tone({ freq: N(chord[0] - 24), type: 'sawtooth', t, dur: stepDur * 1.8, vol: 0.12, dest: musicGain, filter: 400 })
    }
    if (tr.bass && s === 4) tone({ freq: N(chord[0] - 24), type: 'sawtooth', t, dur: stepDur * 1.8, vol: 0.1, dest: musicGain, filter: 400 })
    if (tr.arp) {
      const n = chord[s % chord.length] + 12
      tone({ freq: N(n), type: 'sine', t, dur: stepDur * 1.6, vol: tr.drums ? 0.05 : 0.04, dest: musicGain })
    }
    if (tr.bell && s % 2 === 0 && Math.floor(step / 32) % 2 === 1) {
      tone({ freq: N(tr.bell[(step / 2) % tr.bell.length | 0]), type: 'sine', t, dur: stepDur * 3, vol: 0.05, dest: musicGain })
    }
    if (tr.drums) {
      if (s % 4 === 0) tone({ freq: 110, to: 45, t, dur: 0.18, vol: 0.3, dest: musicGain })
      if (s % 4 === 2) noise({ t, dur: 0.12, vol: 0.08, freq: 2000, q: 0.5, dest: musicGain })
      noise({ t, dur: 0.03, vol: 0.03, freq: 8000, type: 'highpass', dest: musicGain })
    }
    nextTime += stepDur
    step++
  }
}
