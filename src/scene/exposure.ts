import * as T from 'three'
import { clamp } from './model'

// Decode the baked sky and direct light separately to preserve blue-green
// shade and warm highlights without a screen-space post-processing pass.
export const exposure = fetch('./luce.bin')
  .then((r) => r.arrayBuffer())
  .then((b) => new Uint8Array(b))
  .catch(() => new Uint8Array())
export function applyLight(meshes: T.Mesh[], data: Uint8Array) {
  if (data.length !== meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0)) return
  let k = 0
  for (const m of meshes) {
    const { position: p, color: c, normal: n } = m.geometry.attributes
    for (let i = 0; i < c.count; i++, k++) {
      const sky = (data[k] & 15) / 15
      const sun = (data[k] >> 4) / 15
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const ny = n.getY(i)
      const slope = n.getX(i) * -0.552 + ny * 0.778 - n.getZ(i) * 0.304
      const side = ny < 0 && y < 1.6 ? -1 : 1
      const direct = sun * (0.15 + 0.93 * clamp(side * slope, 0, 1))
      const fill = (0.22 + sky * 0.65) * (0.79 + 0.21 * ny * side)
      const edge = clamp((Math.abs(x) - 13.5) * 0.045 + (z - 9) * 0.035, 0, 0.42)
      const falloff = 1 - edge
      c.setXYZ(
        i,
        c.getX(i) * (0.66 * fill + 1.04 * direct) * falloff,
        c.getY(i) * (0.92 * fill + 0.871 * direct) * falloff,
        c.getZ(i) * (1.23 * fill + 0.509 * direct) + 0.009 * (1 - direct),
      )
    }
    m.castShadow = m.receiveShadow = false
    m.material = new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      toneMapped: false,
    })
  }
}
