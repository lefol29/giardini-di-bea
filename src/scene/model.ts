import * as T from 'three'

export type XYZ = [number, number, number]
type Tint = string | T.Color
export const pi = Math.PI
export const { sin, cos, max, min, abs } = Math
export const clamp = T.MathUtils.clamp
let seed = 641
export function reseed(n: number) {
  seed = n
}
export function rnd(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export function pick<T>(options: T[]) {
  return options[Math.floor(rnd(0, options.length))]
}
export function color(c: Tint, k = 1) {
  return new T.Color(c).multiplyScalar(k)
}
export const mix = (a: Tint, b: Tint, k: number) =>
  new T.Color(a).lerp(new T.Color(b), clamp(k, 0, 1))
const primitives = new Map<string, T.BufferGeometry>()
function shape(id: string, fn: () => T.BufferGeometry) {
  if (!primitives.has(id)) {
    const geo = fn()
    primitives.set(id, geo.index ? geo.toNonIndexed() : geo)
  }
  return primitives.get(id)!
}
const temp = new T.Vector3(),
  matrix = new T.Matrix4(),
  rotation = new T.Quaternion(),
  euler = new T.Euler()
const pos = new T.Vector3(),
  scale = new T.Vector3(),
  up = new T.Vector3(0, 1, 0)
const base = new T.Color()
// Pack the triangles of a whole model into a single draw call. All primitives
// have flat normals and optional per-vertex tints for shaded roots and edges.
export class Batch {
  vertex: number[] = []
  colors: number[] = []
  tri(a: XYZ, b: XYZ, c: XYZ, ca: Tint, cb: Tint = ca, cc: Tint = ca) {
    this.vertex.push(...a, ...b, ...c)
    for (const tint of [ca, cb, cc]) {
      base.set(tint)
      this.colors.push(base.r, base.g, base.b)
    }
  }
  part(geo: T.BufferGeometry, c: Tint, o: XYZ, s: XYZ, r?: XYZ | T.Quaternion, shade = 0) {
    if (r instanceof T.Quaternion) rotation.copy(r)
    else rotation.setFromEuler(euler.set(...(r || ([0, 0, 0] as XYZ))))
    matrix.compose(pos.set(...o), rotation, scale.set(...s))
    const v = geo.attributes.position
    base.set(c)
    for (let i = 0; i < v.count; i++) {
      const m = 1 + shade * v.getY(i)
      temp.fromBufferAttribute(v, i).applyMatrix4(matrix)
      this.vertex.push(temp.x, temp.y, temp.z)
      this.colors.push(base.r * m, base.g * m, base.b * m)
    }
  }
  ball(c: Tint, o: XYZ, s: XYZ, r?: XYZ, detail = 0, shade = 0.1) {
    this.part(
      shape('i' + detail, () => new T.IcosahedronGeometry(1, detail)),
      c,
      o,
      s,
      r,
      shade,
    )
  }
  gem(c: Tint, o: XYZ, s: XYZ, r?: XYZ, shade = 0.15) {
    this.part(
      shape('d', () => new T.DodecahedronGeometry(1)),
      c,
      o,
      s,
      r,
      shade,
    )
  }
  box(c: Tint, o: XYZ, s: XYZ, r?: XYZ) {
    this.part(
      shape('b', () => new T.BoxGeometry()),
      c,
      o,
      s,
      r,
    )
  }
  tube(
    c: Tint,
    o: XYZ,
    a: number,
    b: number,
    h: number,
    n = 8,
    r?: XYZ | T.Quaternion,
    shade = 0.18,
  ) {
    const ratio = +(a / b).toFixed(2)
    this.part(
      shape('t' + ratio + '_' + n, () => new T.CylinderGeometry(ratio, 1, 1, n)),
      c,
      o,
      [b, h, b],
      r,
      shade,
    )
  }
  stick(c: Tint, p: XYZ, q: XYZ, b: number, a = b, n = 7) {
    const dir = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2])
    const h = dir.length()
    this.tube(
      c,
      [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      a,
      b,
      h,
      n,
      new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
    )
  }
  mesh(lit = true) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.vertex, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    if (lit) g.computeVertexNormals()
    const opts = { vertexColors: true, side: T.DoubleSide }
    const m = new T.Mesh(g, lit ? new T.MeshLambertMaterial(opts) : new T.MeshBasicMaterial(opts))
    m.castShadow = m.receiveShadow = lit
    this.vertex = []
    this.colors = []
    return m
  }
}
export function lights(radius = 16, res = 2048) {
  const sun = new T.DirectionalLight('#fff0d6', 3.31)
  sun.position.set(-9, 15, -9)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: 0.1,
    far: 52,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(res, res)
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.027
  sun.shadow.radius = 4
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  const sky = new T.HemisphereLight('#d0e7ff', '#f0c4af', 1.33)
  const rim = new T.DirectionalLight('#ffefd5', 1.25)
  rim.position.set(-1, 1, 4)
  return [sun, sky, rim] as const
}
