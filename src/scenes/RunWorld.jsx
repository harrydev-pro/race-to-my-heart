import Environment from '../game/world/Environment'
import Track from '../game/world/Track'
import FX from '../game/world/FX'
import { run } from '../game/engine'

// A running level in any world.
export default function RunWorld({ env, runKey, shadows }) {
  return (
    <>
      <Environment follow={() => run.z} env={env} shadows={shadows} />
      <Track runKey={runKey} env={env} />
      <FX />
    </>
  )
}
