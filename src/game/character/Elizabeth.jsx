import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getDressTexture } from './dressTexture'
import { makePose, targetPose, POSE_KEYS } from './poses'
import { lathe, headGeometry, hairGeometry, handGeometry, footGeometry, tube, skirtMesh, PROFILES } from './bodyGeometry'

// Elizabeth — a human-proportioned 3D character modelled on her
// photo: deep brown skin, sleek slicked-back black hair in a high
// ponytail, the black & white maze-print bodycon midi dress with
// thin straps and a side slit, gold necklace and studs, and the red &
// gold bracelet on her right wrist.

const SKIN = '#6c4028'

function useParts(outfit) {
  return useMemo(() => {
    const dressTex = getDressTexture(outfit)
    const m = {
      skin: new THREE.MeshPhysicalMaterial({ color: SKIN, roughness: 0.48, sheen: 0.4, sheenColor: '#b07050', sheenRoughness: 0.6 }),
      skinShade: new THREE.MeshPhysicalMaterial({ color: '#5a321f', roughness: 0.5 }),
      hair: new THREE.MeshPhysicalMaterial({ color: '#0b0807', roughness: 0.28, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
      dress: new THREE.MeshStandardMaterial({ map: dressTex, roughness: 0.55, side: THREE.DoubleSide }),
      gold: new THREE.MeshStandardMaterial({ color: '#dcae45', roughness: 0.22, metalness: 0.95 }),
      red: new THREE.MeshPhysicalMaterial({ color: '#c3172f', roughness: 0.15, clearcoat: 1 }),
      sclera: new THREE.MeshStandardMaterial({ color: '#f3ece6', roughness: 0.25 }),
      iris: new THREE.MeshPhysicalMaterial({ color: '#2a160d', roughness: 0.1, clearcoat: 1 }),
      pupil: new THREE.MeshBasicMaterial({ color: '#050302' }),
      shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      lash: new THREE.MeshStandardMaterial({ color: '#0a0706', roughness: 0.6 }),
      lips: new THREE.MeshPhysicalMaterial({ color: '#4b2421', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
      shoe: new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.4, metalness: 0.2 }),
    }
    const head = headGeometry()
    const g = {
      head,
      hair: hairGeometry(head),
      torso: lathe(PROFILES.torso, 32, 1, 0.7),
      bodice: lathe(PROFILES.bodice, 32, 1, 0.72),
      neck: lathe(PROFILES.neck, 16),
      thigh: lathe(PROFILES.thigh, 20, 1, 0.95),
      shin: lathe(PROFILES.shin, 20, 1, 0.95),
      upperArm: lathe(PROFILES.upperArm, 16),
      foreArm: lathe(PROFILES.foreArm, 16),
      hand: handGeometry(),
      foot: footGeometry(),
      sphere: new THREE.SphereGeometry(1, 20, 14),
      ponySeg: new THREE.CylinderGeometry(0.036, 0.03, 0.18, 14),
      ponyTip: new THREE.ConeGeometry(0.028, 0.16, 14),
      browL: tube([[-0.052, 0.034, -0.078], [-0.036, 0.043, -0.089], [-0.016, 0.04, -0.094]], 0.0032, 12),
      browR: tube([[0.052, 0.034, -0.078], [0.036, 0.043, -0.089], [0.016, 0.04, -0.094]], 0.0032, 12),
      lashL: tube([[-0.05, 0.014, -0.082], [-0.035, 0.022, -0.09], [-0.021, 0.016, -0.093]], 0.0024, 10),
      lashR: tube([[0.05, 0.014, -0.082], [0.035, 0.022, -0.09], [0.021, 0.016, -0.093]], 0.0024, 10),
      strapL: tube([[-0.07, 0.355, -0.09], [-0.09, 0.455, -0.02], [-0.075, 0.39, 0.088]], 0.0055, 16),
      strapR: tube([[0.07, 0.355, -0.09], [0.09, 0.455, -0.02], [0.075, 0.39, 0.088]], 0.0055, 16),
      necklace: tube([[-0.05, 0.47, -0.02], [-0.035, 0.43, -0.07], [0, 0.405, -0.088], [0.035, 0.43, -0.07], [0.05, 0.47, -0.02]], 0.0025, 24),
      bracelet: new THREE.TorusGeometry(0.031, 0.007, 8, 24),
    }
    const skirt = skirtMesh(m.dress)
    return { m, g, skirt }
  }, [outfit])
}

export default function Elizabeth({ outfit, control, scale = 1 }) {
  const { m, g, skirt } = useParts(outfit)
  const r = useRef({})
  const set = (k) => (el) => (r.current[k] = el)
  const pose = useRef(makePose())
  const target = useRef(makePose())
  const clock = useRef({ t: 0, phase: 0, blink: 2 })

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const c = control?.current || { mode: 'idle' }
    const ck = clock.current
    ck.t += dt
    const speed = c.speed ?? 10
    ck.phase += dt * (c.mode === 'walk' ? 5.5 : 6 + speed * 0.42)
    targetPose(target.current, c.mode || 'idle', ck.t, ck.phase, c)
    const k = 1 - Math.exp(-dt * (c.mode === 'run' || c.mode === 'walk' ? 22 : 12))
    const p = pose.current
    for (const key of POSE_KEYS) p[key] += ((target.current[key] ?? 0) - (p[key] ?? 0)) * k
    p.spin = c.mode === 'victory' || c.mode === 'dance' ? target.current.spin : p.spin * (1 - k)

    const R = r.current
    if (!R.body) return
    R.body.position.y = p.bodyY
    R.body.rotation.z = -p.bodyLean
    R.body.rotation.y = p.spin
    R.spine.rotation.x = p.spine
    R.legL.rotation.x = p.hipL
    R.legR.rotation.x = p.hipR
    skirt.L.rotation.x = p.hipL * 0.85
    skirt.R.rotation.x = p.hipR * 0.85
    R.kneeL.rotation.x = p.kneeL
    R.kneeR.rotation.x = p.kneeR
    R.armL.rotation.set(p.shL, -p.twL, -p.shSideL - 0.06)
    R.armR.rotation.set(p.shR, p.twR, p.shSideR + 0.06)
    R.elL.rotation.x = p.elL + 0.08
    R.elR.rotation.x = p.elR + 0.08
    R.head.rotation.x = p.head
    R.head.rotation.z = p.headTilt
    R.pony.rotation.x = -(0.35 + p.pony * 0.5)
    R.pony2.rotation.x = -(0.1 + p.pony * 0.35)
    R.pony3.rotation.x = -(0.05 + p.pony * 0.25)
    // natural blinking
    ck.blink -= dt
    const closed = ck.blink < 0.12
    if (ck.blink < 0) ck.blink = 2.5 + Math.random() * 3
    R.eyes.scale.y = closed ? 0.1 : 1
  })

  return (
    <group scale={scale}>
      <group ref={set('body')}>
        {/* pelvis */}
        <group position={[0, 0.94, 0]}>
          <primitive object={skirt.mesh} />

          {[
            ['legL', 'kneeL', -0.085],
            ['legR', 'kneeR', 0.085],
          ].map(([leg, knee, x]) => (
            <group key={leg} ref={set(leg)} position={[x, 0, 0]}>
              <mesh geometry={g.thigh} material={m.skin} castShadow />
              <group ref={set(knee)} position={[0, -0.43, 0]}>
                <mesh geometry={g.sphere} material={m.skin} scale={0.045} />
                <mesh geometry={g.shin} material={m.skin} castShadow />
                <group position={[0, -0.44, 0]}>
                  <mesh geometry={g.sphere} material={m.skin} scale={[0.03, 0.032, 0.032]} />
                  <mesh geometry={g.foot} material={m.shoe} castShadow />
                </group>
              </group>
            </group>
          ))}

          {/* upper body */}
          <group ref={set('spine')}>
            <mesh geometry={g.torso} material={m.skin} castShadow />
            <mesh geometry={g.bodice} material={m.dress} castShadow />
            {/* bust, shaped by the dress */}
            {[-0.052, 0.052].map((x) => (
              <mesh key={x} geometry={g.sphere} material={m.dress} position={[x, 0.285, -0.072]} scale={[0.056, 0.054, 0.046]} />
            ))}
            {/* shoulders / collarbones */}
            {[-0.158, 0.158].map((x) => (
              <mesh key={x} geometry={g.sphere} material={m.skin} position={[x, 0.425, 0]} scale={[0.05, 0.045, 0.045]} castShadow />
            ))}
            <mesh geometry={g.strapL} material={m.dress} />
            <mesh geometry={g.strapR} material={m.dress} />
            <mesh geometry={g.necklace} material={m.gold} />
            <mesh geometry={g.neck} material={m.skin} position={[0, 0.44, 0.004]} />

            {/* head */}
            <group ref={set('head')} position={[0, 0.66, 0.004]}>
              <mesh geometry={g.head} material={m.skin} castShadow />
              <mesh geometry={g.hair} material={m.hair} castShadow />
              {/* ears with gold studs */}
              {[-1, 1].map((s) => (
                <group key={s} position={[s * 0.088, -0.005, 0.006]}>
                  <mesh geometry={g.sphere} material={m.skin} scale={[0.01, 0.024, 0.016]} />
                  <mesh geometry={g.sphere} material={m.gold} position={[s * 0.004, -0.02, -0.002]} scale={0.0065} />
                </group>
              ))}
              {/* high ponytail */}
              <mesh geometry={g.sphere} material={m.hair} position={[0, 0.115, 0.045]} scale={[0.042, 0.036, 0.042]} />
              <mesh geometry={g.sphere} material={m.gold} position={[0, 0.128, 0.07]} scale={[0.026, 0.026, 0.01]} />
              <group ref={set('pony')} position={[0, 0.13, 0.072]}>
                <mesh geometry={g.ponySeg} material={m.hair} position={[0, -0.09, 0]} castShadow />
                <group ref={set('pony2')} position={[0, -0.18, 0]}>
                  <mesh geometry={g.ponySeg} material={m.hair} position={[0, -0.09, 0]} scale={[0.85, 1, 0.85]} castShadow />
                  <group ref={set('pony3')} position={[0, -0.18, 0]}>
                    <mesh geometry={g.ponyTip} material={m.hair} position={[0, -0.08, 0]} rotation={[Math.PI, 0, 0]} scale={[0.85, 1, 0.85]} />
                  </group>
                </group>
              </group>
              {/* eyes */}
              <group ref={set('eyes')} position={[0, 0.013, 0]}>
                {[-0.034, 0.034].map((x) => (
                  <group key={x} position={[x, 0, -0.082]}>
                    <mesh geometry={g.sphere} material={m.sclera} scale={[0.0145, 0.0085, 0.008]} />
                    <mesh geometry={g.sphere} material={m.iris} position={[0, 0, -0.0045]} scale={[0.0068, 0.0068, 0.005]} />
                    <mesh geometry={g.sphere} material={m.pupil} position={[0, 0, -0.0085]} scale={0.0028} />
                    <mesh geometry={g.sphere} material={m.shine} position={[0.002, 0.0025, -0.0095]} scale={0.0013} />
                  </group>
                ))}
              </group>
              <mesh geometry={g.lashL} material={m.lash} />
              <mesh geometry={g.lashR} material={m.lash} />
              <mesh geometry={g.browL} material={m.lash} />
              <mesh geometry={g.browR} material={m.lash} />
              {/* nose */}
              <mesh geometry={g.sphere} material={m.skin} position={[0, -0.006, -0.093]} scale={[0.007, 0.022, 0.009]} />
              <mesh geometry={g.sphere} material={m.skin} position={[0, -0.027, -0.1]} scale={[0.011, 0.009, 0.01]} />
              {[-1, 1].map((s) => (
                <mesh key={s} geometry={g.sphere} material={m.skinShade} position={[s * 0.011, -0.03, -0.094]} scale={[0.0075, 0.007, 0.0075]} />
              ))}
              {/* lips */}
              <mesh geometry={g.sphere} material={m.lips} position={[0, -0.051, -0.0915]} scale={[0.021, 0.0065, 0.009]} />
              <mesh geometry={g.sphere} material={m.lips} position={[0, -0.0605, -0.0905]} scale={[0.019, 0.0075, 0.0095]} />
            </group>

            {/* arms */}
            {[
              ['armL', 'elL', -0.172, false],
              ['armR', 'elR', 0.172, true],
            ].map(([arm, el, x, bracelet]) => (
              <group key={arm} ref={set(arm)} position={[x, 0.415, 0]}>
                <mesh geometry={g.upperArm} material={m.skin} castShadow />
                <group ref={set(el)} position={[0, -0.275, 0]}>
                  <mesh geometry={g.sphere} material={m.skin} scale={0.031} />
                  <mesh geometry={g.foreArm} material={m.skin} castShadow />
                  <group position={[0, -0.245, 0]} scale={[x < 0 ? -1 : 1, 1, 1]}>
                    <mesh geometry={g.hand} material={m.skin} />
                  </group>
                  {bracelet && (
                    <group position={[0, -0.215, 0]}>
                      <mesh geometry={g.bracelet} material={m.gold} rotation={[Math.PI / 2, 0, 0]} />
                      <mesh geometry={g.sphere} material={m.red} position={[0, 0, -0.033]} scale={[0.011, 0.015, 0.007]} />
                    </group>
                  )}
                </group>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  )
}
