import { assets } from '../world/assets'
import { themeAssets } from '../world/themeAssets'
import { run } from '../engine'

// Visual for each obstacle kind. Collision boxes live in constants.js.
export default function Obstacle({ o, register }) {
  const A = assets()
  const M = A.mat
  const TM = themeAssets().mat
  const env = run.cfg?.env
  switch (o.kind) {
    case 'gap':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          <mesh geometry={A.plane} material={env === 'Heart Kingdom' ? TM.magicWater : TM.river} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.3, 2.0, 1]} />
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={A.box} material={env === 'Heart Kingdom' ? TM.gold : TM.rail} position={[0, 0.06, s * 1.05]} scale={[2.3, 0.1, 0.12]} />
          ))}
          <mesh geometry={A.heartGeo} material={M.rosePink} position={[0.6, 0.05, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={0.25} />
        </group>
      )
    case 'fence':
      if (env === 'Moonlight City')
        return (
          <group ref={register} position={[o.x, 0, o.z]}>
            {[-1, 1].map((s) => (
              <mesh key={s} geometry={A.box} material={TM.metal} position={[s * 0.85, 0.35, 0]} scale={[0.08, 0.7, 0.3]} castShadow />
            ))}
            <mesh geometry={A.box} material={TM.barrier} position={[0, 0.52, 0]} scale={[1.9, 0.3, 0.08]} castShadow />
            <mesh geometry={A.sphere} material={TM.neonGold} position={[0.85, 0.75, 0]} scale={0.06} />
          </group>
        )
      if (env === 'Blossom Valley' || env === 'Heart Kingdom')
        return (
          <group ref={register} position={[o.x, 0, o.z]}>
            <mesh geometry={A.box} material={env === 'Heart Kingdom' ? TM.stoneTop : TM.rail} position={[0, 0.62, 0]} scale={[1.9, 0.12, 0.22]} castShadow />
            {[-0.8, -0.4, 0, 0.4, 0.8].map((x) => (
              <mesh key={x} geometry={A.cylinder} material={env === 'Heart Kingdom' ? TM.stoneTop : TM.rail} position={[x, 0.3, 0]} scale={[0.07, 0.6, 0.07]} castShadow />
            ))}
            {env === 'Blossom Valley' && <mesh geometry={A.sphere} material={TM.blossom} position={[0, 0.72, 0]} scale={[0.9, 0.12, 0.15]} />}
          </group>
        )
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          <mesh geometry={A.fenceGeo} material={M.white} castShadow />
        </group>
      )
    case 'branch':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={A.cylinder} material={M.wood} position={[s * 1.0, 0.9, 0]} scale={[0.07, 1.8, 0.07]} castShadow />
          ))}
          <mesh geometry={A.cylinder} material={M.wood} position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.16, 2.2, 0.16]} castShadow />
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} geometry={A.sphere} material={i % 3 ? M.pink : M.white} position={[-0.95 + i * 0.24, 1.25 + (i % 2) * 0.08, 0]} scale={0.13} />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <mesh key={'v' + i} geometry={A.cylinder} material={M.stem} position={[-0.8 + i * 0.4, 1.2, 0.02]} scale={[0.02, 0.35, 0.02]} />
          ))}
        </group>
      )
    case 'fountain':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          <mesh geometry={A.fountainStone} material={M.stone} castShadow receiveShadow />
          <mesh geometry={A.cylinder} material={M.water} position={[0, 0.46, 0]} scale={[0.78, 0.05, 0.78]} />
          <mesh name="spray" geometry={A.sphere} material={M.water} position={[0, 2.15, 0]} scale={[0.22, 0.3, 0.22]} />
          <mesh geometry={A.heartGeo} material={M.rosePink} position={[0, 0.3, 0.92]} rotation={[0, Math.PI, 0]} scale={0.3} />
        </group>
      )
    case 'hedge':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          <mesh geometry={A.box} material={M.hedgeDark} position={[0, 1.0, 0]} scale={[1.9, 2.0, 1.0]} castShadow receiveShadow />
          <mesh geometry={A.heartGeo} material={M.hedge} position={[0, 2.45, 0]} scale={[1.0, 1.0, 1.6]} castShadow />
          {Array.from({ length: 10 }).map((_, i) => (
            <mesh key={i} geometry={A.flower} material={i % 2 ? M.red : M.rosePink} position={[-0.8 + (i % 5) * 0.4, 0.5 + Math.floor(i / 5) * 0.8, 0.52]} scale={1.2} />
          ))}
        </group>
      )
    case 'pot':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          <mesh name="ball" geometry={A.sphere} material={M.flowerBall} position={[0, 0.45, 0]} scale={0.45} castShadow />
        </group>
      )
    case 'puddle':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          <mesh geometry={A.circle} material={M.puddle} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.95, 0.85, 1]} />
          <mesh geometry={A.circle} material={M.glow} position={[0.25, 0.04, -0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.25, 0.12, 1]} />
        </group>
      )
    case 'gate':
      return (
        <group ref={register} position={[o.x, 0, o.z]}>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={A.box} material={M.white} position={[s * 1.05, 1.4, 0]} scale={[0.16, 2.8, 0.16]} castShadow />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={'h' + s} geometry={A.heartGeo} material={M.rosePink} position={[s * 1.05, 2.95, 0]} scale={0.3} />
          ))}
          <mesh name="bar" geometry={A.box} material={M.gate} position={[0, 1, 0]} scale={[1.95, 0.4, 0.14]} castShadow />
        </group>
      )
    default:
      return null
  }
}
