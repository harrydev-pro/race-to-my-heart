// Procedural animation: each mode produces a target pose, and the
// character blends smoothly toward it every frame.
export const POSE_KEYS = [
  'hipL', 'hipR', 'kneeL', 'kneeR',
  'shL', 'shR', 'shSideL', 'shSideR', 'elL', 'elR', 'twL', 'twR',
  'spine', 'bodyY', 'bodyLean', 'head', 'headTilt', 'pony', 'spin',
]

export function makePose() {
  const p = {}
  for (const k of POSE_KEYS) p[k] = 0
  return p
}

const S = Math.sin
const max = Math.max

export function targetPose(out, mode, t, phase, extra = {}) {
  for (const k of POSE_KEYS) out[k] = 0
  out.bodyLean = extra.lean || 0

  switch (mode) {
    case 'run':
    case 'walk': {
      const amp = mode === 'walk' ? 0.42 : 0.78
      const p = phase
      out.hipL = amp * S(p)
      out.hipR = -amp * S(p)
      out.kneeL = -(0.15 + (mode === 'walk' ? 0.5 : 1.25) * max(0, -S(p + 0.7)))
      out.kneeR = -(0.15 + (mode === 'walk' ? 0.5 : 1.25) * max(0, S(p + 0.7)))
      out.shL = -amp * 0.85 * S(p)
      out.shR = amp * 0.85 * S(p)
      out.shSideL = 0.12
      out.shSideR = 0.12
      out.elL = mode === 'walk' ? 0.35 : 1.35
      out.elR = mode === 'walk' ? 0.35 : 1.35
      out.spine = mode === 'walk' ? -0.03 : -0.2
      out.bodyY = (mode === 'walk' ? 0.015 : 0.06) * Math.abs(Math.cos(p))
      out.head = mode === 'walk' ? 0 : 0.12
      out.pony = 0.25 * S(p * 2) + (mode === 'walk' ? 0.05 : 0.35)
      break
    }
    case 'jump': {
      const up = extra.vy > 0
      out.hipL = 1.0
      out.kneeL = -1.5
      out.hipR = up ? -0.3 : 0.4
      out.kneeR = up ? -0.4 : -0.9
      out.shL = 2.2
      out.shR = 2.2
      out.shSideL = 0.5
      out.shSideR = 0.5
      out.elL = 0.4
      out.elR = 0.4
      out.spine = -0.1
      out.pony = up ? -0.4 : 0.8
      break
    }
    case 'slide': {
      out.bodyY = -0.52
      out.spine = 1.0
      out.hipL = 1.45
      out.hipR = 1.25
      out.kneeL = -0.15
      out.kneeR = -0.5
      out.shL = -0.6
      out.shR = -0.6
      out.shSideL = 0.7
      out.shSideR = 0.7
      out.elL = 0.3
      out.elR = 0.3
      out.head = -0.6
      out.pony = 1.2
      break
    }
    case 'stumble': {
      const w = S(t * 22) * 0.15
      out.spine = -0.55 + w
      out.hipL = 0.5
      out.hipR = -0.4
      out.kneeL = -0.6
      out.kneeR = -0.3
      out.shL = 1.5
      out.shR = 1.2
      out.shSideL = 0.6
      out.shSideR = 0.6
      out.elL = 0.3
      out.elR = 0.5
      out.bodyY = -0.08
      out.headTilt = w
      out.pony = 0.9
      break
    }
    case 'victory': {
      const b = Math.abs(S(t * 5))
      out.shL = 2.9
      out.shR = 2.9
      out.shSideL = 0.35 + 0.15 * S(t * 5)
      out.shSideR = 0.35 + 0.15 * S(t * 5)
      out.elL = 0.2
      out.elR = 0.2
      out.bodyY = 0.1 * b
      out.kneeL = -0.3 * b
      out.kneeR = -0.3 * b
      out.hipL = 0.15 * b
      out.hipR = 0.15 * b
      out.head = -0.15
      out.pony = 0.3 * S(t * 10)
      out.spin = t * 1.5
      break
    }
    case 'dance': {
      // a happy twirl — unlocked in Chapter 3
      const b = Math.sin(t * 6)
      out.shL = 2.4 + 0.3 * b
      out.shR = 0.4 - 0.2 * b
      out.shSideL = 0.25
      out.shSideR = 0.9
      out.elL = 0.6
      out.elR = 1.2
      out.hipL = 0.35 * Math.max(0, b)
      out.kneeL = -0.7 * Math.max(0, b)
      out.hipR = 0.35 * Math.max(0, -b)
      out.kneeR = -0.7 * Math.max(0, -b)
      out.bodyY = 0.04 * Math.abs(b)
      out.headTilt = 0.15 * b
      out.pony = 0.4 * Math.sin(t * 12)
      out.spin = t * 2.2
      break
    }
    case 'romantic': {
      // hands to the heart
      out.shL = 0.55
      out.shR = 0.55
      out.shSideL = 0.1
      out.shSideR = 0.1
      out.elL = 1.85
      out.elR = 1.85
      out.twL = 0.95
      out.twR = 0.95
      out.headTilt = 0.18
      out.head = -0.08
      out.bodyY = 0.008 * S(t * 2)
      out.hipL = 0.05
      out.kneeL = -0.15
      out.pony = 0.08 * S(t * 1.5)
      break
    }
    default: {
      // idle — hand on waist like in her photo
      const br = S(t * 1.8)
      // right hand resting across her waist, like in her photo
      out.shR = 0.22
      out.shSideR = 0.08
      out.elR = 1.3
      out.twR = 0.75
      out.shL = 0.05 + 0.03 * br
      out.shSideL = 0.12
      out.elL = 0.15
      out.hipL = 0.08
      out.kneeL = -0.18
      out.headTilt = -0.08 + 0.03 * S(t * 0.7)
      out.head = 0.02 * br
      out.bodyY = 0.006 * br
      out.spine = 0.02 * br
      out.pony = 0.05 * S(t * 1.2)
    }
  }
  return out
}
