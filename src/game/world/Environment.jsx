import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { assets } from './assets'
import { themeAssets } from './themeAssets'
import { ENVIRONMENTS } from '../../data/environments'

// Sky, light, ground and ambient life (butterflies, petals, stars).
// `follow` returns the z the world should stay centred on.
export default function Environment({ follow, env = 'Love Garden', shadows = true }) {
  const E = ENVIRONMENTS[env] || ENVIRONMENTS['Love Garden']
  const A = assets()
  const TA = themeAssets()
  const sky = useRef()
  const ground = useRef()
  const path = useRef()
  const sun = useRef()
  const clouds = useRef()
  const { scene } = useThree()

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color(E.sky[0]) }, bottom: { value: new THREE.Color(E.sky[1]) } },
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.15,0.,1.); gl_FragColor = vec4(mix(bottom, top, h),1.); }',
      }),
    [E],
  )
  const grassMat = useMemo(() => {
    const m = A.mat.grass.clone()
    m.color = new THREE.Color(E.grass)
    return m
  }, [E, A])
  const pathMat = { pavers: A.mat.path, wood: TA.mat.wood, asphalt: TA.mat.asphalt, marble: TA.mat.marble }[E.path] || A.mat.path

  useMemo(() => {
    scene.fog = new THREE.Fog(E.fog, E.fogNear, E.fogFar)
  }, [scene, E])

  const cloudData = useMemo(
    () => Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (25 + Math.random() * 40), y: 22 + Math.random() * 14, z: -i * 22 - Math.random() * 10, s: 3 + Math.random() * 3 })),
    [],
  )
  const cloudMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: E.night ? '#4b4580' : '#ffffff', roughness: 1, emissive: E.night ? '#2a2550' : '#ffffff', emissiveIntensity: 0.35, fog: false, transparent: E.night, opacity: E.night ? 0.5 : 1 }),
    [E],
  )

  useFrame(() => {
    const z = follow()
    if (sky.current) sky.current.position.z = z
    if (ground.current) ground.current.position.z = Math.round(z / 4) * 4 - 60
    if (path.current) path.current.position.z = Math.round(z / 4) * 4 - 60
    if (sun.current) {
      sun.current.position.set(-8, 18, z + 6)
      sun.current.target.position.set(0, 0, z - 6)
      sun.current.target.updateMatrixWorld()
    }
    if (clouds.current) {
      clouds.current.children.forEach((c, i) => {
        const d = cloudData[i]
        // clouds drift past slower than the ground (parallax)
        const rel = (((-d.z + z * 0.15) % 264) + 264) % 264
        c.position.set(d.x, d.y, z - rel + 30)
      })
    }
  })

  return (
    <>
      <mesh ref={sky} geometry={A.sphere} material={skyMat} scale={350} renderOrder={-1}>
        {E.night && <Stars />}
      </mesh>
      <hemisphereLight args={E.hemi} />
      <ambientLight intensity={E.ambient} />
      <directionalLight
        ref={sun}
        color={E.sun}
        intensity={E.sunI}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0005}
      />
      <mesh ref={ground} geometry={A.plane} material={grassMat} rotation={[-Math.PI / 2, 0, 0]} scale={[140, 220, 1]} receiveShadow />
      <mesh ref={path} geometry={A.plane} material={pathMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[7.2, 220, 1]} receiveShadow />
      <group ref={clouds}>
        {cloudData.map((d, i) => (
          <group key={i} scale={d.s}>
            <mesh geometry={A.sphere} material={cloudMat} />
            <mesh geometry={A.sphere} material={cloudMat} position={[1.1, -0.2, 0]} scale={0.75} />
            <mesh geometry={A.sphere} material={cloudMat} position={[-1.1, -0.25, 0.2]} scale={0.7} />
          </group>
        ))}
      </group>
      {!E.night && <Butterflies follow={follow} />}
      {E.petals && <Petals follow={follow} />}
    </>
  )
}

// Stars & moon, children of the sky sphere (unit radius space).
function Stars() {
  const geo = useMemo(() => {
    const pts = []
    for (let i = 0; i < 700; i++) {
      const u = Math.random() * Math.PI * 2
      const v = Math.random() * 0.9 + 0.08
      const r = Math.sqrt(1 - v * v)
      pts.push(Math.cos(u) * r * 0.98, v * 0.98, Math.sin(u) * r * 0.98)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  return (
    <>
      <points geometry={geo}>
        <pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} fog={false} />
      </points>
      <mesh position={[-0.35, 0.45, -0.8]} scale={0.045}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color="#fff6d8" fog={false} />
      </mesh>
    </>
  )
}

function Petals({ follow }) {
  const A = assets()
  const ref = useRef()
  const N = 120
  const data = useMemo(() => Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 16, y: Math.random() * 9, z: -Math.random() * 40, s: 0.045 + Math.random() * 0.04, r: Math.random() * 6, v: 0.5 + Math.random() * 0.6 })), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffa8c8', side: THREE.DoubleSide, roughness: 0.7 }), [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3(), p: new THREE.Vector3() }), [])
  useFrame(({ clock }, dt) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    const z = follow()
    data.forEach((d, i) => {
      d.y -= d.v * dt
      if (d.y < 0) d.y = 9
      tmp.e.set(t * d.v + d.r, t * 0.7 + d.r, 0)
      tmp.q.setFromEuler(tmp.e)
      const rel = ((((d.z - z) % 46) + 46) % 46) - 40 // keep petals around her
      tmp.p.set(d.x + Math.sin(t * 0.8 + d.r) * 0.6, d.y, z + rel)
      tmp.s.set(d.s, d.s * 0.7, d.s)
      tmp.m.compose(tmp.p, tmp.q, tmp.s)
      ref.current.setMatrixAt(i, tmp.m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[A.circle, mat, N]} frustumCulled={false} />
}

function Butterflies({ follow }) {
  const A = assets()
  const group = useRef()
  const data = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        ox: (i % 2 ? 1 : -1) * (3 + Math.random() * 3),
        oz: -8 - Math.random() * 30,
        oy: 1.2 + Math.random() * 1.8,
        ph: Math.random() * 6,
        color: ['#ff8fc8', '#ffd54f', '#b388ff', '#80deea'][i % 4],
      })),
    [],
  )
  const mats = useMemo(() => data.map((d) => new THREE.MeshStandardMaterial({ color: d.color, side: THREE.DoubleSide, emissive: d.color, emissiveIntensity: 0.3 })), [data])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const z = follow()
    group.current?.children.forEach((b, i) => {
      const d = data[i]
      b.position.set(d.ox + Math.sin(t * 0.7 + d.ph) * 1.2, d.oy + Math.sin(t * 1.3 + d.ph) * 0.4, z + d.oz + Math.sin(t * 0.5 + d.ph) * 3)
      b.rotation.y = Math.sin(t * 0.7 + d.ph) * 0.8
      const flap = Math.sin(t * 18 + d.ph) * 0.9
      b.children[0].rotation.y = flap
      b.children[1].rotation.y = -flap
    })
  })
  return (
    <group ref={group}>
      {data.map((d, i) => (
        <group key={i} scale={0.22}>
          <group>
            <mesh geometry={A.circle} material={mats[i]} position={[0.55, 0, 0]} scale={[0.6, 0.8, 1]} rotation={[-Math.PI / 2, 0, 0]} />
          </group>
          <group>
            <mesh geometry={A.circle} material={mats[i]} position={[-0.55, 0, 0]} scale={[0.6, 0.8, 1]} rotation={[-Math.PI / 2, 0, 0]} />
          </group>
        </group>
      ))}
    </group>
  )
}
