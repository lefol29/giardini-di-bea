// Orthographically rasterize the static meshes from a set of sky directions.
// Two 4-bit channels per vertex store open sky and soft direct sun visibility.
// This leaves the browser free to animate the inhabitants on a modest GPU.
import { landscape } from '../src/scene/landscape.ts'
import { writeFileSync } from 'node:fs'
import { Vector3 } from 'three'
const n = 1024
const zBuffer = new Float32Array(n * n)
const [terrain, flowers] = landscape(false)
const t = terrain.geometry.attributes.position.array
const f = flowers.geometry.attributes.position.array
const p = new Float32Array(t.length + f.length)
p.set(t)
p.set(f, t.length)
const count = p.length / 3,
  q = new Float32Array(p.length)
const ambient = new Float32Array(count),
  sun = new Float32Array(count)
function sample(dir: Vector3, direct: boolean) {
  const u = new Vector3(0, 1, 0)
    .cross(dir)
    .normalize()
    .multiplyScalar(n / 41)
  const v = dir.clone().cross(u)
  for (let i = 0; i < q.length; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2] + 2
    q[i] = x * u.x + y * u.y + z * u.z + n / 2
    q[i + 1] = x * v.x + y * v.y + z * v.z + n / 2
    q[i + 2] = x * dir.x + y * dir.y + z * dir.z
  }
  zBuffer.fill(-1e5)
  // Small leaves and flowers catch light but do not occlude the hillside.
  for (let i = 0; i < t.length; i += 9) {
    const x = q[i],
      y = q[i + 1],
      z = q[i + 2],
      x2 = q[i + 3],
      y2 = q[i + 4],
      x3 = q[i + 6],
      y3 = q[i + 7]
    const minX = Math.max(0, Math.ceil(Math.min(x, x2, x3))),
      maxX = Math.min(n - 1, Math.max(x, x2, x3))
    const minY = Math.max(0, Math.ceil(Math.min(y, y2, y3))),
      maxY = Math.min(n - 1, Math.max(y, y2, y3))
    const a = x2 - x,
      b = y2 - y,
      c = x3 - x,
      d = y3 - y
    const det = a * d - b * c
    if (Math.abs(det) < 0.01) continue
    for (let j = minY; j <= maxY; j++)
      for (let k = minX; k <= maxX; k++) {
        const r = ((k - x) * d - (j - y) * c) / det
        if (r < 0 || r > 1) continue
        const s = ((j - y) * a - (k - x) * b) / det
        if (s < 0 || r + s > 1) continue
        const depth = z + r * (q[i + 5] - z) + s * (q[i + 8] - z)
        if (depth > zBuffer[j * n + k]) zBuffer[j * n + k] = depth
      }
  }
  for (let i = 0, j = 0; i < count; i++, j += 3) {
    const x = Math.round(q[j]),
      y = Math.round(q[j + 1])
    const dif = x < 0 || y < 0 || x >= n || y >= n ? -1 : zBuffer[y * n + x] - q[j + 2]
    if (direct) sun[i] += dif < 0.066 ? 1 : 0
    else ambient[i] += dif < 0.048 ? 1 : Math.min(0.59, dif * 0.092)
  }
}
for (let i = 0; i < 42; i++) {
  const y = (i + 0.5) / 42,
    r = Math.sqrt(1 - y * y)
  sample(new Vector3(r * Math.cos(i * 2.39996), y, r * Math.sin(i * 2.39996)), false)
}
for (let i = 0; i < 16; i++) {
  const r = Math.sqrt((i + 0.5) / 16) * 0.143
  sample(
    new Vector3(
      -0.73 + r * Math.cos(i * 2.39996),
      1,
      -0.38 + r * Math.sin(i * 2.39996),
    ).normalize(),
    true,
  )
}
const pixels = new Uint8Array(count)
for (let i = 0; i < count; i++)
  pixels[i] = (Math.round((15 * sun[i]) / 16) << 4) | Math.round((15 * ambient[i]) / 42)
writeFileSync('public/luce.bin', pixels)
