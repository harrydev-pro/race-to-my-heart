import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Sculpted, human-proportioned body parts for Elizabeth.

const V2 = (r, y) => new THREE.Vector2(r, y)

export function lathe(profile, seg = 24, sx = 1, sz = 1) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => V2(r, y)), seg)
  g.scale(sx, 1, sz)
  g.computeVertexNormals()
  return g
}

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

// Head: an egg shape with a narrower jaw, defined chin, fuller back
// of the skull and a slightly flatter face. She faces -z.
export function headGeometry() {
  const g = new THREE.SphereGeometry(0.1, 48, 36)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = v.clone().normalize()
    let { x, y, z } = v
    y *= 1.16
    if (n.y < 0.1) {
      const k = smooth(0.1, -1, n.y)
      x *= 1 - 0.32 * k
      z *= 1 - 0.12 * k
    }
    if (n.y < -0.55 && n.z < 0) z -= 0.012 * smooth(-0.55, -0.9, n.y) // chin
    if (n.z > 0 && n.y > -0.35) z *= 1.1 // back of the skull
    if (n.z < -0.55) z *= 0.94 // flatter face
    if (Math.abs(n.y) < 0.3) x *= 1.03 // cheekbones
    x *= 0.9
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  return g
}

// Hair shell that follows the head with a natural hairline:
// high on the forehead, above the ears, down to the nape.
export function hairGeometry(head) {
  const g = head.clone()
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = v.clone().normalize()
    const t = n.z < 0 ? 0.18 + -n.z * 0.32 : 0.18 - n.z * 0.9
    const keep = smooth(t - 0.04, t + 0.06, n.y)
    const s = 0.96 + keep * 0.09
    p.setXYZ(i, v.x * s, v.y * s + keep * 0.006, v.z * s + keep * 0.004)
  }
  g.computeVertexNormals()
  return g
}

export function handGeometry() {
  const parts = []
  const palm = new THREE.SphereGeometry(1, 14, 10)
  palm.scale(0.017, 0.042, 0.036)
  palm.translate(0, -0.04, 0)
  parts.push(palm)
  ;[-0.024, -0.008, 0.008, 0.023].forEach((z, i) => {
    const len = [0.06, 0.07, 0.066, 0.052][i]
    const f = new THREE.CapsuleGeometry(0.0075, len, 3, 8)
    f.translate(0, -0.08 - len / 2, z)
    parts.push(f)
  })
  const thumb = new THREE.CapsuleGeometry(0.009, 0.045, 3, 8)
  thumb.rotateX(-0.6)
  thumb.translate(-0.006, -0.05, -0.04)
  parts.push(thumb)
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}

export function footGeometry() {
  const g = new THREE.SphereGeometry(1, 16, 10)
  g.scale(0.038, 0.03, 0.115)
  g.translate(0, -0.012, -0.045)
  return g
}

export function tube(points, r, seg = 24) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 6, false)
}

// Midi skirt as a skinned mesh: the lower part follows her thighs,
// so the dress moves with her legs instead of the legs cutting
// through it.
export function skirtMesh(material) {
  const geo = new THREE.LatheGeometry(
    [
      [0.0, 0.06], [0.155, 0.05], [0.168, -0.02], [0.178, -0.1], [0.176, -0.2], [0.165, -0.32], [0.156, -0.44], [0.152, -0.54], [0.156, -0.6],
    ].reverse().map(([r, y]) => V2(r, y)),
    40,
    (3 * Math.PI) / 2 + 0.14, // slit at her left side, like the photo
    Math.PI * 2 - 0.28,
  )
  geo.scale(1, 1, 0.8)
  geo.computeVertexNormals()
  const p = geo.attributes.position
  const idx = []
  const wt = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const f = smooth(0.0, -0.45, y) // how much the leg drives this vertex
    const left = smooth(0.07, -0.07, x) // 1 on her left (−x)
    idx.push(0, 1, 2, 0)
    wt.push(1 - f, f * left, f * (1 - left), 0)
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4))
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wt, 4))
  const mesh = new THREE.SkinnedMesh(geo, material)
  const root = new THREE.Bone()
  const L = new THREE.Bone()
  const R = new THREE.Bone()
  L.position.x = -0.085
  R.position.x = 0.085
  root.add(L, R)
  mesh.add(root)
  mesh.bind(new THREE.Skeleton([root, L, R]))
  mesh.castShadow = true
  mesh.frustumCulled = false
  return { mesh, L, R }
}

export const PROFILES = {
  // [radius, y] from bottom to top; joint at y = 0
  thigh: [[0, -0.44], [0.044, -0.43], [0.05, -0.38], [0.058, -0.28], [0.066, -0.16], [0.074, -0.06], [0.07, 0.01], [0, 0.03]],
  shin: [[0, -0.43], [0.028, -0.42], [0.031, -0.37], [0.036, -0.29], [0.047, -0.17], [0.046, -0.09], [0.041, -0.02], [0, 0.01]],
  upperArm: [[0, -0.285], [0.03, -0.275], [0.032, -0.22], [0.038, -0.13], [0.043, -0.05], [0.04, 0], [0, 0.02]],
  foreArm: [[0, -0.25], [0.021, -0.245], [0.023, -0.2], [0.03, -0.12], [0.033, -0.05], [0.03, 0], [0, 0.014]],
  torso: [[0, -0.06], [0.15, -0.05], [0.14, 0.03], [0.124, 0.1], [0.127, 0.17], [0.142, 0.26], [0.146, 0.33], [0.14, 0.39], [0.118, 0.43], [0.07, 0.465], [0, 0.47]],
  bodice: [[0.156, -0.06], [0.146, 0.03], [0.131, 0.1], [0.134, 0.17], [0.149, 0.26], [0.152, 0.32], [0.146, 0.36]],
  neck: [[0.046, 0], [0.042, 0.05], [0.04, 0.1], [0.042, 0.13]],
}
