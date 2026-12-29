import {
  Batch,
  type XYZ,
  rnd,
  pick,
  color,
  mix,
  reseed,
  pi,
  sin,
  cos,
  max,
  min,
  abs,
  clamp,
} from './model'
import { sides } from './animals'

const pineColors = [
  '#278064',
  '#34965b',
  '#51943f',
  '#4a974c',
  '#2b8861',
  '#206e55',
  '#166652',
  '#318651',
]
const grassColors = ['#84c942', '#81c448', '#91c746', '#91cf43', '#7fc745']
const stoneColors = ['#8c8c7c', '#a9a492', '#777d73', '#89867b', '#9c988b', '#696f65']
const spot = (x: number, z: number, r: number) => Math.exp(-(x * x + z * z) / (r * r))
// Keep identical to the river shader in atmosphere.ts
export const river = (z: number) => 0.35 + 1.85 * sin(-(z + 2.0) * 0.32)
export const width = (z: number) =>
  1.85 + 3.15 / (1 + Math.exp(-(z - 1.8) * 0.78)) + 0.38 * cos(0.65 * z)
export const bank = (z: number, s: number) =>
  river(z) + s * width(z) + 0.21 * sin(z * 1.72 + s) + 0.1 * cos(z * 3.1)
function elevation(d: number, x: number, z: number) {
  const k = clamp(d / 2, 0, 1)
  return (
    0.34 +
    k *
      (0.14 * sin(z * 1.15 + x * 0.85) +
        0.22 * cos(z * 0.45 + x * 1.05) +
        0.12 * sin(z * 2.1 - x * 1.6) +
        1.15 * spot(x - 10, z + 12.5, 6.2) +
        0.78 * spot(x + 8.5, z + 5.2, 5.2) +
        1.02 * spot(x + 8.8, z + 7.6, 4.3) +
        max(0, abs(x) - 10.5) * 0.19 +
        max(0, -z - 12.5) * 0.24 +
        0.19)
  )
}
export const ground = (x: number, z: number) =>
  elevation(abs(x - bank(z, Math.sign(x - river(z)))), x, z)

export function pine(
  b: Batch,
  x: number,
  y: number,
  z: number,
  h: number,
  far = false,
  c = pick(pineColors),
) {
  if (!far && x < -9.5 && z > -11) h = min(h, 8.2 - y)
  const r = h * rnd(0.185, 0.276)
  b.tube('#704329', [x, y + h * 0.234, z], h * 0.024, h * 0.048, h * 0.61, 6)
  const steps = far ? 2 : Math.floor(rnd(3, 5))
  const a = rnd(0, pi)
  for (let i = 0; i < steps; i++) {
    const f = i / steps,
      u = r * (1 - 0.59 * f)
    const v = y + h * (0.202 + 0.598 * f)
    const len = (h * (0.8 - 0.598 * f)) / (steps === i + 1 ? 1 : 1.55)
    const tint = color(c, 0.69 + f * 0.79)
    if (far) b.tube(tint, [x, v + len / 2, z], 0, u, len, 6, [0, a + i, 0], 0.72)
    else {
      const n = 9
      const ring: XYZ[] = [],
        mid: XYZ[] = []
      for (let j = 0; j < n; j++) {
        const angle = (j * pi * 2) / n + a + i
        const w = u * rnd(0.88, 1.08)
        ring.push([x + w * sin(angle), v + rnd(-0.045, 0.045) * h, z + w * cos(angle)])
        mid.push([x + w * sin(angle) * 0.52, v + len * 0.35, z + w * cos(angle) * 0.52])
      }
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        const t = color(tint, rnd(0.93, 1.06)),
          l = color(t, 0.55),
          tip = color(t, 1.49)
        b.tri(ring[j], ring[k], mid[j], t, t, l)
        b.tri(mid[j], ring[k], mid[k], l, t, l)
        b.tri(mid[j], mid[k], [x, v + len, z], l, l, tip)
        b.tri(ring[k], ring[j], [x, v - 0.047 * h, z], color(t, 0.5))
      }
    }
  }
}

function tree(b: Batch, x: number, z: number, h: number, c: string) {
  const y = ground(x, z) - 0.14
  const p: XYZ = [x, y + h * 0.43, z]
  b.stick('#714331', [x, y - 0.45, z], p, h * 0.098, h * 0.062)
  for (let i = 0; i < 7; i++) {
    const a = (pi * 2 * i) / 7
    const f = i === 0 ? 0 : rnd(0.21, 0.32)
    const q: XYZ = [x + sin(a) * f * h, y + h * (i === 0 ? 1 : rnd(0.55, 0.89)), z + cos(a) * f * h]
    b.stick('#7c4728', [x, y + h * rnd(0.26, 0.46), z], q, h * 0.051, h * 0.023)
    const r = h * rnd(0.213, 0.32)
    b.ball(
      color(c, rnd(0.68, 1.33)),
      q,
      [r, r * rnd(0.88, 1.28), r],
      [rnd(), rnd(), rnd()],
      1,
      0.41,
    )
  }
}
function bush(
  b: Batch,
  x: number,
  y: number,
  z: number,
  s: number,
  c = pick(['#519937', '#579d39', '#7fb733', '#418c48', '#9cbd26']),
) {
  for (let i = -1; i < 2; i++) {
    const r = s * (i === 0 ? 1 : 0.64)
    b.gem(
      color(c, rnd(0.72, 1.14)),
      [x + i * 0.81 * s, y + r * 0.24, z + 0.15 * i],
      [0.85 * r, 0.88 * r, r],
      [rnd(), rnd(), rnd()],
      0.52,
    )
  }
}
export function rock(
  b: Batch,
  x: number,
  y: number,
  z: number,
  r: number,
  h = r * rnd(0.58, 1.12),
  moss = false,
) {
  b.gem(
    pick(stoneColors),
    [x, y, z],
    [r, h, r * rnd(0.7, 1.26)],
    [rnd(-0.17, 0.23), rnd(0, pi), rnd(-0.22, 0.19)],
    0.53,
  )
  if (moss)
    b.gem(
      '#629836',
      [x, y + h * 0.63, z],
      [r * 0.786, 0.28 * h, r * 0.72],
      [0.05, rnd(), 0.16],
      0.35,
    )
}
function acorn(b: Batch, x: number, y: number, z: number, s = 1, tilt: XYZ = [0.2, 0.1, 0.3]) {
  b.ball('#b05e24', [x, y + 0.14 * s, z], [0.16 * s, 0.2 * s, 0.16 * s], tilt, 1)
  b.ball('#61311f', [x, y + 0.26 * s, z], [0.195 * s, 0.11 * s, 0.195 * s], tilt, 1)
  b.stick('#462317', [x, y + 0.31 * s, z], [x + 0.05 * s, y + 0.44 * s, z], 0.032 * s, 0.025 * s, 5)
}
export const westBrookPoints: [number, number][] = [
  [-12.2, -2.0],
  [-10.0, -1.4],
  [-8.2, -0.9],
  [-6.5, -0.6],
  [-4.8, -0.4],
  [-2.5, -0.3],
]
export const eastBrookPoints: [number, number][] = [
  [8.4, -8.8],
  [7.2, -6.8],
  [5.9, -4.9],
  [4.8, -3.2],
  [3.9, -2.1],
  [2.0, -1.8],
]
function distToPolyline(x: number, z: number, pts: [number, number][]) {
  let d = 999
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[i + 1]
    const abx = bx - ax,
      abz = bz - az
    const t = clamp(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz), 0, 1)
    d = min(d, Math.hypot(x - (ax + t * abx), z - (az + t * abz)))
  }
  return d
}
function fruitTree(
  b: Batch,
  x: number,
  z: number,
  h: number,
  canopyColor: string,
  fruitColor: string,
  fruitCount = 12,
) {
  const y = ground(x, z) - 0.14
  const p: XYZ = [x, y + h * 0.43, z]
  b.stick('#714331', [x, y - 0.45, z], p, h * 0.098, h * 0.062)
  const clusters: { q: XYZ; r: number }[] = []
  for (let i = 0; i < 7; i++) {
    const a = (pi * 2 * i) / 7
    const f = i === 0 ? 0 : rnd(0.21, 0.31)
    const q: XYZ = [x + sin(a) * f * h, y + h * (i === 0 ? 1 : rnd(0.57, 0.88)), z + cos(a) * f * h]
    b.stick('#7c4728', [x, y + h * rnd(0.26, 0.46), z], q, h * 0.05, h * 0.022)
    const r = h * rnd(0.21, 0.3)
    b.ball(
      color(canopyColor, rnd(0.72, 1.28)),
      q,
      [r, r * rnd(0.88, 1.22), r],
      [rnd(), rnd(), rnd()],
      1,
      0.38,
    )
    clusters.push({ q, r })
  }
  // Bright hanging fruits around outer canopy
  for (let i = 0; i < fruitCount; i++) {
    const c = clusters[i % clusters.length]
    const ang = rnd(0, pi * 2)
    const elev = rnd(-0.35, 0.52)
    const rr = c.r * 0.96
    const fx = c.q[0] + cos(ang) * cos(elev) * rr
    const fy = c.q[1] + sin(elev) * rr
    const fz = c.q[2] + sin(ang) * cos(elev) * rr
    const fr = rnd(0.11, 0.145)
    b.ball(fruitColor, [fx, fy, fz], [fr, fr * 1.05, fr], undefined, 1)
    b.stick('#4a2d18', [fx, fy + fr * 0.8, fz], [fx + 0.02, fy + fr * 1.35, fz], 0.018, 0.012, 4)
  }
  // Fallen ripe fruits nestled on the grass around the trunk
  for (let i = 0; i < 4; i++) {
    const ang = (i * pi * 2) / 4 + rnd(-0.3, 0.3)
    const dist = rnd(0.75, 1.45)
    const fx = x + cos(ang) * dist
    const fz = z + sin(ang) * dist
    const fy = ground(fx, fz) + 0.06
    const fr = rnd(0.1, 0.13)
    b.ball(fruitColor, [fx, fy, fz], [fr, fr * 0.92, fr], [rnd(-0.3, 0.3), rnd(), rnd(-0.3, 0.3)], 1)
  }
}
function berryBush(b: Batch, x: number, z: number, s: number, berryColor: string) {
  const y = ground(x, z)
  bush(b, x, y, z, s, '#3f8439')
  for (let j = 0; j < 9; j++) {
    const a = j * 0.88 + x * 0.7
    b.ball(
      berryColor,
      [x + cos(a) * s * 0.68, y + s * (0.36 + (j % 3) * 0.25), z + sin(a) * s * 0.68],
      [0.095, 0.095, 0.095],
      undefined,
      1,
    )
  }
}
function strawberryPatch(b: Batch, x: number, z: number) {
  const y = ground(x, z)
  for (let i = 0; i < 4; i++) {
    const ox = x + rnd(-0.55, 0.55)
    const oz = z + rnd(-0.55, 0.55)
    const oy = ground(ox, oz)
    // Leaf rosette
    for (let k = 0; k < 3; k++) {
      const ang = (k * pi * 2) / 3 + rnd(-0.2, 0.2)
      b.tri(
        [ox, oy + 0.05, oz],
        [ox + cos(ang) * 0.26, oy + 0.14, oz + sin(ang) * 0.26],
        [ox + cos(ang + 0.6) * 0.22, oy + 0.08, oz + sin(ang + 0.6) * 0.22],
        '#3d8a35',
        '#5fb03e',
        '#4c9c38',
      )
    }
    // Cute red conical strawberry
    const sx = ox + rnd(-0.14, 0.14)
    const sz = oz + rnd(-0.14, 0.14)
    b.tube('#ea3346', [sx, oy + 0.09, sz], 0.085, 0.02, 0.16, 6, [rnd(-0.3, 0.3), rnd(), rnd(-0.3, 0.3)])
    b.ball('#429636', [sx, oy + 0.16, sz], [0.068, 0.03, 0.068], undefined, 0)
    // Tiny white blossom
    if (i % 2 === 0) {
      b.ball('#fffaf0', [ox - 0.12, oy + 0.17, oz + 0.1], [0.055, 0.035, 0.055], undefined, 0)
      b.ball('#ffbe2e', [ox - 0.12, oy + 0.19, oz + 0.1], [0.025, 0.025, 0.025], undefined, 0)
    }
  }
}
function fruitBasket(b: Batch, x: number, z: number) {
  const y = ground(x, z)
  b.tube('#b87d44', [x, y + 0.22, z], 0.44, 0.34, 0.44, 10)
  b.tube('#d9a05d', [x, y + 0.43, z], 0.47, 0.45, 0.08, 10)
  b.tube('#8c5a2c', [x, y + 0.22, z], 0.41, 0.38, 0.05, 10)
  // Overflowing mixed apples, oranges, and pears
  const fruits: [number, number, number, string, number][] = [
    [-0.18, 0.49, 0.08, '#e83b3b', 0.14],
    [0.14, 0.48, 0.14, '#ff8c1a', 0.13],
    [0.02, 0.52, -0.15, '#e6d435', 0.135],
    [-0.08, 0.58, -0.02, '#e83b3b', 0.125],
    [0.19, 0.5, -0.09, '#ff8c1a', 0.12],
    [-0.18, 0.48, -0.16, '#e6d435', 0.12],
  ]
  for (const [dx, dy, dz, col, r] of fruits) {
    b.ball(col, [x + dx, y + dy, z + dz], [r, r * 1.05, r], undefined, 1)
  }
}
function brookBankStones(b: Batch, pts: [number, number][]) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[i + 1]
    const steps = 6
    const dx = bx - ax,
      dz = bz - az
    const len = Math.hypot(dx, dz) || 1
    const nx = -dz / len,
      nz = dx / len
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      const cx = ax + dx * t
      const cz = az + dz * t
      for (const side of sides) {
        const off = rnd(0.56, 0.88)
        const sx = cx + nx * side * off
        const sz = cz + nz * side * off
        const sy = ground(sx, sz)
        rock(b, sx, sy + 0.02, sz, rnd(0.14, 0.28), rnd(0.1, 0.22), rnd() < 0.28)
      }
    }
  }
}
function terrain(b: Batch) {
  for (const s of sides) {
    let prev: XYZ[] = []
    for (let i = 0; i <= 84; i++) {
      const z = 16.5 - i * 0.5,
        x = bank(z, s)
      const row: XYZ[] = [
        [x - s * 0.65, -0.65, z],
        [x - s * 0.22, 0.04, z],
        [x - s * 0.12, 0.245, z],
        [x, 0.34, z],
      ]
      for (let j = 1; j <= 30; j++) {
        const d = j < 8 ? j * 0.55 : 3.85 + (j - 7) * 1.25
        const u = x + s * (d + rnd(-0.2, 0.2)),
          v = z + rnd(-0.17, 0.17)
        row.push([u, elevation(d, u, v), v])
      }
      if (prev.length)
        for (let j = 1; j < row.length; j++) {
          const p = prev[j - 1],
            q = prev[j],
            u = row[j - 1],
            v = row[j]
          const turf = mix(
            pick(grassColors),
            '#4a9a40',
            0.24 +
              0.28 * sin(0.58 * p[0] + 0.68 * z) +
              0.18 * cos(z * 1.25 - p[0] * 0.35) +
              max(0, -z - 8) * 0.055,
          )
          const c = j < 4 ? pick(['#b47145', '#ab734a', '#996542']) : turf
          b.tri(p, q, u, c)
          b.tri(q, v, u, color(c, rnd(0.91, 1.05)))
        }
      prev = row
      const r = rnd(0.16, 0.66)
      if (rnd() < 0.48)
        rock(b, x - s * rnd(0.12, 0.38), 0.045, z, r, r * rnd(0.51, 1.15), rnd() < 0.17)
      if (rnd() < 0.44) {
        const bx = x + s * rnd(0.12, 0.46)
        // Keep clearings around the beaver dam and frog lagoon readable
        if (Math.hypot(bx + 4.4, z - 2.75) > 2.2 && Math.hypot(bx - 3.3, z - 4.4) > 2.0)
          bush(b, bx, 0.34, z, rnd(0.14, 0.4))
      }
    }
  }
  for (let i = 0; i < 190; i++) {
    const x = rnd(-28, 28),
      z = rnd(-22, -9)
    if (z > -13.5 && abs(x - river(z)) < 3.6) continue
    if (x > 2.2 && x < 12.2 && z > -16.5 && z < -8.2) continue
    if (Math.hypot(x + 2.6, z + 10.6) < 2.8) continue
    if (Math.hypot(x + 8.8, z + 7.5) < 3.6) continue
    if (Math.hypot(x - 10.2, z + 4.8) < 3.4) continue
    rock(b, x, ground(x, z) - 0.38, z, rnd(0.48, 2.15))
  }
}

function bridge(b: Batch) {
  const z = -6.5
  const bridgeX = 2.18
  const arch = (x: number) => 1.06 - 0.048 * (x - bridgeX) ** 2
  for (let i = -9; i <= 9; i++) {
    const x = bridgeX + i * 0.32,
      y = arch(x)
    b.box(
      pick(['#c28344', '#d99451', '#dda361']),
      [x, y, z],
      [0.308, 0.14, rnd(1.42, 1.56)],
      [0, rnd(-0.032, 0.032), -0.096 * (x - bridgeX)],
    )
  }
  for (const s of sides) {
    let prev: XYZ | undefined
    for (let j = -2; j <= 2; j++) {
      const x = bridgeX + j * 1.32,
        y = arch(x),
        v = z + s * 0.62
      b.tube('#82482a', [x, y + 0.29, v], 0.096, 0.114, 1.02, 7)
      b.tube('#efb36c', [x, y + 0.79, v], 0.098, 0.098, 0.02, 7)
      b.tube('#daa157', [x, y + 0.6, v], 0.102, 0.102, 0.092, 7)
      const q: XYZ = [x, y + 0.65, v]
      if (prev) {
        b.stick('#96522c', prev, q, 0.074)
        b.stick('#74442d', [prev[0], prev[1] - 0.82, v], [x, y - 0.17, v], 0.12)
      }
      prev = q
    }
  }
}
function cabin(b: Batch) {
  const x = 6.8,
    z = -13.2,
    y = ground(x, z) - 0.1
  b.box('#9b4a2d', [x, y + 1, z], [3.62, 2.4, 3.8])
  for (let i = 0; i < 11; i++)
    b.box(i % 2 ? '#c6733c' : '#d28445', [x, y + 0.088 + i * 0.211, z], [3.74, 0.207, 3.93])
  b.box('#f5cf81', [x, y + 2.199, z], [3.63, 0.19, 4.1])
  for (const s of sides) {
    b.tri(
      [x - 1.84, y + 2.3, z + s * 1.96],
      [x + 1.84, y + 2.3, z + s * 1.96],
      [x, y + 4.16, z + s * 1.96],
      '#f4b65f',
    )
    b.box('#743729', [x + s * 1.052, y + 3.01, z], [3.28, 0.34, 4.97], [0, 0, -s * 0.827])
    for (let j = -8; j <= 8; j++)
      b.box(
        pick(['#ce4929', '#ed5831', '#cf3d27']),
        [x + s * 1.162, y + 3.14, z + j * 0.292],
        [3.41, 0.2, 0.29],
        [0, 0, -s * 0.827],
      )
    b.box('#ffd393', [x + s * 1.094, y + 3.09, z + 2.537], [3.42, 0.15, 0.13], [0, 0, -s * 0.827])
    b.box('#623728', [x + s * 1.671, y + 0.994, z + 2], [0.188, 2.29, 0.21])
    b.box('#733622', [x + s * 1.05, y + 1.26, z + 2], [0.813, 0.965, 0.13])
    for (const i of sides)
      for (const j of sides)
        b.box(
          '#ffdf61',
          [x + s * 1.05 + 0.186 * i, y + 1.26 + 0.211 * j, z + 2.079],
          [0.29, 0.35, 0.04],
        )
    b.box('#fadb97', [x + s * 1.05, y + 0.729, z + 2.1], [0.979, 0.137, 0.239])
    b.box('#733622', [x + s * 1.893, y + 1.26, z], [0.064, 0.965, 1.5])
    for (const i of sides)
      b.box('#ffdc6b', [x + s * 1.931, y + 1.26, z + 0.3 * i], [0.064, 0.76, 0.5])
  }
  b.box('#643425', [x, y + 0.8, z + 2], [0.96, 1.7, 0.164])
  b.box('#396967', [x, y + 0.763, z + 2.099], [0.778, 1.58, 0.158])
  b.ball('#ffcb5b', [x + 0.222, y + 0.74, z + 2.215], [0.087, 0.087, 0.087])
  b.tube('#763423', [x, y + 2.914, z + 2], 0.372, 0.372, 0.16, 10, [pi / 2, 0, 0])
  b.tube('#ffdd70', [x, y + 2.914, z + 2.114], 0.259, 0.259, 0.15, 10, [pi / 2, 0, 0])
  b.box('#99533f', [x + 1.14, y + 3.713, z - 0.402], [0.544, 1.864, 0.618])
  b.box('#683733', [x + 1.14, y + 4.632, z - 0.402], [0.687, 0.197, 0.734])
  for (let i = 0; i < 4; i++)
    b.box('#8d563a', [x, y - i * 0.135, z + 2.28 + i * 0.27], [1.49, 0.25, 0.35])
}
export const waterfallX = 0.25
function falls(b: Batch) {
  for (let j = 0; j < 2; j++)
    for (let i = -4; i <= 4; i++) {
      const x = waterfallX + i * 1.32,
        z = -14.2 - j * 1.7 + 0.54 * cos(i * 2)
      const h = j === 0 ? (abs(i) < 2 ? 1.58 : rnd(1.92, 2.75)) : rnd(2.5, 3.2)
      rock(b, x, 0, z, 1.98, h * 1.86, true)
    }
  for (const s of sides)
    for (let i = 0; i < 6; i++)
      rock(b, waterfallX + s * rnd(1.4, 2.5), 0, -11.6 + rnd(-0.6, 0.85), rnd(0.55, 1.35))
}
function woods(b: Batch) {
  for (const s of sides)
    for (let i = 0; i < 125; i++) {
      const x = s * rnd(2.5, 31),
        z = rnd(-20, -1.2)
      // Keep clean sightlines around habitats, bridge, waterfall, cabin, brooks, and contraptions
      if (
        (abs(x - river(z)) < width(z) + 2.2 && z > -13) ||
        Math.hypot(x + 6.8, z + 3.8) < 3.6 ||
        Math.hypot(x - 5.4, z + 3.4) < 3.2 ||
        Math.hypot(x - 6.2, z - 1.2) < 3.4 ||
        Math.hypot(x - 6.8, z + 13.2) < 4.5 ||
        Math.hypot(x - 8.8, z + 10.2) < 3.4 ||
        Math.hypot(x - 3.3, z + 9.5) < 2.2 ||
        Math.hypot(x - waterfallX, z + 11.5) < 4.2 ||
        distToPolyline(x, z, westBrookPoints) < 1.6 ||
        distToPolyline(x, z, eastBrookPoints) < 1.6 ||
        Math.hypot(x + 7.2, z + 0.75) < 2.4 ||
        Math.hypot(x - 4.3, z + 1.95) < 2.2 ||
        Math.hypot(x - 3.9, z + 4.6) < 2.2 ||
        Math.hypot(x + 2.6, z + 10.6) < 2.8 ||
        Math.hypot(x + 8.8, z + 7.5) < 3.6 ||
        Math.hypot(x - 10.2, z + 4.8) < 3.4
      )
        continue
      pine(b, x, ground(x, z) - 0.29, z, rnd(2.4, 7.2), z < -16.5)
    }
  for (const [x, z, h] of [
    [-10.4, -4.6, 6.2],
    [-12.2, -1.9, 6.4],
    [-5.8, -8.8, 4.9],
    [-8.6, -10.5, 6.1],
    [13.4, -5.6, 7.4],
    [13.8, -3.4, 5.8],
    [13.4, 0.8, 7.8],
    [-13.5, 1.8, 5.8],
    [13.2, -12.8, 6.6],
    [2.8, -14.8, 5.2],
  ]) {
    pine(b, x, ground(x, z) - 0.23, z, h)
  }
  for (const [x, z, h, c] of [
    [-14.2, 1.6, 5.4, '#73ab28'],
    [13.2, -1.4, 6.3, '#9cc532'],
    [-6.6, -9.8, 4.2, '#c7c832'],
    [12.4, -8.6, 4.4, '#f3a927'],
    [-11.8, -6.2, 4.5, '#f3b12b'],
    [-11.2, 2.2, 4.2, '#87c432'],
    [10.8, 1.5, 5.4, '#62ab34'], // Grand hero oak framing right edge without hiding beehive or cabin
  ] as [number, number, number, string][])
    tree(b, x, z, h, c)

  // Abundant fruit orchards around both valley clearings & cabin garden
  fruitTree(b, -9.3, -2.8, 4.4, '#5ea834', '#e83b3b', 14) // West Apple Tree near bears & chute
  fruitTree(b, -9.4, 3.6, 4.2, '#4fa13d', '#ff8c1a', 13) // West Orange Tree
  fruitTree(b, 9.4, -1.6, 4.3, '#65b037', '#e83b3b', 13) // East Apple Tree
  fruitTree(b, 11.6, 5.2, 4.1, '#74b838', '#e6d435', 12) // East Golden Pear Tree (clear of Ape camera)
  fruitTree(b, 3.4, -14.2, 3.8, '#5aa636', '#f04638', 12) // Cabin Orchard Apple Tree (framing left side of cabin)
  fruitTree(b, 10.6, -10.4, 4.1, '#f49dbb', '#d9264e', 14) // Blooming Cherry Blossom Tree by the cabin garden!

  // Low shrubbery framing the wide clearings and distant banks
  for (let i = 0; i < 560; i++) {
    const x = rnd(-22, 22),
      z = rnd(-14, 12.5)
    if (
      abs(x - river(z)) < width(z) + 0.72 ||
      Math.hypot(x + 6.8, z + 3.8) < 3.0 ||
      Math.hypot(x + 4.4, z - 2.75) < 2.6 ||
      Math.hypot(x - 6.2, z - 1.2) < 2.8 ||
      Math.hypot(x - 5.4, z + 3.4) < 2.6 ||
      Math.hypot(x - 6.8, z + 13.2) < 3.8 ||
      Math.hypot(x - 8.8, z + 10.2) < 3.2 ||
      Math.hypot(x - 3.3, z + 9.5) < 2.2 ||
      distToPolyline(x, z, westBrookPoints) < 1.25 ||
      distToPolyline(x, z, eastBrookPoints) < 1.25 ||
      Math.hypot(x + 7.2, z + 0.75) < 2.2 ||
      Math.hypot(x - 4.3, z + 1.95) < 2.0 ||
      Math.hypot(x - 3.9, z + 4.6) < 2.0 ||
      Math.hypot(x + 2.6, z + 10.6) < 2.8 ||
      Math.hypot(x + 8.8, z + 7.5) < 3.6 ||
      Math.hypot(x - 10.2, z + 4.8) < 3.4 ||
      (z > -5.5 && abs(x) < 6.0 && z < 6.8)
    )
      continue
    const s = rnd(0.32, 1.08)
    if (rnd() < 0.84) bush(b, x, ground(x, z), z, s)
    else rock(b, x, ground(x, z), z, s)
  }
}
function detail(b: Batch) {
  for (let i = 0; i < 4200; i++) {
    const x = rnd(-18, 18),
      z = rnd(-10, 11)
    if (abs(x - river(z)) < width(z) + 0.08) continue
    const y = ground(x, z) - 0.085
    const h = rnd(0.13, 0.42)
    const leaf = pick(['#77b533', '#7da734', '#bcdc41', '#659735', '#9abd26', '#91c534', '#c9dd45'])
    for (let j = -1; j < 2; j++) {
      const w = h * 0.3,
        xx = x + j * 0.04,
        a = rnd(0, pi),
        dx = w * cos(a),
        dz = w * sin(a)
      b.tri(
        [xx - dx, y, z - dz],
        [xx + dx, y, z + dz],
        [xx + h * j * 0.51, y + h * rnd(0.7, 1.3), z + sin(a * 43) * w],
        color(leaf, 0.56),
        color(leaf, 0.56),
        color(leaf, 1.24),
      )
    }
  }
  // Patch-grown wildflowers across the expanded valley meadows
  for (let i = 0; i < 150; i++) {
    const x = rnd(-16, 16),
      z = rnd(-8, 10)
    const petal = pick([
      '#fff9e2',
      '#fffcec',
      '#ffbf13',
      '#ff8252',
      '#ffe639',
      '#fff9ec',
      '#fa596b',
      '#c088ff',
    ])
    for (let j = 0; j < 5; j++) {
      const u = x + rnd(-0.68, 0.68),
        v = z + rnd(-0.68, 0.68)
      if (abs(u - river(v)) < width(v) + 0.24) continue
      if (
        (u + 6.8) ** 2 + (v + 3.8) ** 2 < 1.9 ||
        (u + 5.25) ** 2 + (v + 3.05) ** 2 < 1.2 ||
        (u - 6.2) ** 2 + (v - 1.2) ** 2 < 1.6
      )
        continue
      const y = ground(u, v) - 0.11,
        r = rnd(0.065, 0.138),
        p = y + rnd(0.22, 0.64)
      b.stick('#538323', [u, y, v], [u, p, v], 0.018, 0.012, 3)
      if (v < -1.0) b.ball(petal, [u, p, v], [r, r * 0.73, r])
      else {
        for (let l = 0; l < 5; l++) {
          const a = (l * 2 * pi) / 5
          b.ball(
            petal,
            [u + r * 0.61 * cos(a), p + r * 0.51 * sin(a), v - r * 0.32 * sin(a)],
            [r * 0.58, r * 0.49, r * 0.39],
          )
        }
        b.ball('#ffac12', [u, p + 0.019, v + 0.024], [r * 0.48, r * 0.48, r * 0.48])
      }
    }
  }
  // Abundant cattail reeds lining both riverbanks
  for (const s of sides)
    for (let i = 0; i < 20; i++) {
      const z = rnd(-8, 10),
        x = bank(z, s) - s * rnd(0.04, 0.46)
      if (Math.hypot(x + 4.6, z - 2.3) < 1.6 || Math.hypot(x - 3.3, z - 4.4) < 1.4) continue
      for (let j = 0; j < 4; j++) {
        const u = x + rnd(-0.2, 0.2),
          v = z + rnd(-0.19, 0.19),
          h = rnd(0.48, 1.05)
        b.stick('#678529', [u, -0.08, v], [u, h, v], 0.033, 0.017, 4)
        b.stick('#9d471e', [u, h - 0.13, v], [u, h + 0.13, v], 0.06, 0.051, 6)
        const w = rnd(-0.41, 0.41)
        b.tri(
          [u - 0.083, 0, v],
          [u + 0.072, 0, v],
          [u + w, h * 0.95, v + 0.121],
          '#719128',
          '#61962a',
          '#abcb3c',
        )
      }
    }
  for (let i = 0; i < 120; i++) {
    const z = rnd(-6.5, 11),
      x = bank(z, pick(sides)) + rnd(-0.72, 0.72)
    if (ground(x, z) < 0.31) continue
    rock(b, x, 0.057, z, rnd(0.07, 0.24))
  }
}
function stump(b: Batch, x: number, y: number, z: number, r: number) {
  b.tube('#86502e', [x, y - 0.56, z], r, r * 1.23, 1.1, 10)
  b.tube('#f5b761', [x, y, z], r * 0.9, r * 0.9, 0.061, 10)
  b.tube('#d88a46', [x, y + 0.034, z], r * 0.632, r * 0.632, 0.021, 10)
  b.tube('#ffc573', [x, y + 0.046, z], r * 0.552, r * 0.552, 0.018, 10)
  for (let i = 0; i < 5; i++) {
    const a = i * pi * 0.4
    b.stick(
      '#77432c',
      [x + r * 0.62 * cos(a), y - 0.23, z + r * 0.62 * sin(a)],
      [x + r * 1.56 * cos(a), y - 0.86, z + r * 1.56 * sin(a)],
      r * 0.25,
      r * 0.35,
    )
  }
}

function props(b: Batch, _portrait: boolean) {
  // === SQUIRRELS CLEARING ===
  const stY = ground(6.2, 1.2) + 0.52
  stump(b, 6.2, stY, 1.2, 0.84)
  // Fallen mossy log for the second squirrel
  const logStart: XYZ = [3.85, ground(3.85, 3.0) + 0.16, 3.0]
  const logEnd: XYZ = [5.55, ground(5.55, 2.65) + 0.16, 2.65]
  b.stick('#7d4929', logStart, logEnd, 0.34, 0.31, 9)
  b.stick('#f0c276', logStart, [logStart[0] - 0.02, logStart[1], logStart[2] + 0.01], 0.26, 0.26, 9)
  b.stick('#f0c276', logEnd, [logEnd[0] + 0.02, logEnd[1], logEnd[2] - 0.01], 0.24, 0.24, 9)
  b.gem('#64ab3a', [4.55, (logStart[1] + logEnd[1]) * 0.5 + 0.28, 2.84], [0.42, 0.12, 0.24], [0, 0.15, 0], 0.35)
  // Oversized acorn stash near the stump
  acorn(b, 5.15, ground(5.15, 1.45) - 0.04, 1.45, 1.05, [0.3, 0.2, 0.5])
  acorn(b, 5.55, ground(5.55, 1.85) - 0.04, 1.85, 0.92, [-0.2, 0.8, 0.3])
  acorn(b, 7.05, ground(7.05, 1.85) - 0.04, 1.85, 0.96, [0.25, -0.5, 0.4])

  // === BEAVERS DAM & LODGE (cleanly behind hero beaver) ===
  for (let i = 0; i < 4; i++) {
    const p: XYZ = [-6.4, 0.32 + i * 0.15, 1.45 + (i % 2) * 0.25]
    const q: XYZ = [-4.15, 0.16 + i * 0.14, 1.35 + (i - 1.5) * 0.28]
    b.stick(i % 2 === 0 ? '#814728' : '#6c3b22', p, q, 0.21, 0.19, 8)
    b.stick('#ffca7b', q, [q[0] + 0.025, q[1], q[2]], 0.15, 0.15, 8)
  }
  // Cross logs locking the beaver dam
  b.stick('#7a4528', [-6.0, 0.55, 2.2], [-4.5, 0.25, 0.95], 0.16, 0.15, 7)
  b.stick('#683920', [-5.5, 0.44, 0.95], [-4.3, 0.2, 2.05], 0.15, 0.14, 7)
  // Cozy domed woody beaver lodge on the west bank (clear of waterwheel sightline)
  const lodgeY = ground(-7.8, 1.5)
  b.gem('#754328', [-7.8, lodgeY + 0.26, 1.5], [1.28, 0.92, 1.15], [0, 0.35, 0], 0.45)
  b.gem('#5c341f', [-7.75, lodgeY + 0.85, 1.45], [0.76, 0.42, 0.68], [0.1, 0.8, 0], 0.35)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3 + 0.2
    b.stick(
      '#945834',
      [-7.8 + cos(a) * 0.45, lodgeY + 0.55 + (i % 2) * 0.2, 1.5 + sin(a) * 0.45],
      [-7.8 + cos(a) * 1.35, lodgeY + 0.15, 1.5 + sin(a) * 1.25],
      0.06,
      0.045,
      6,
    )
  }
  // Freshly chewed conical stump on the beaver bank
  const chewedY = ground(-6.3, 3.6)
  b.tube('#7a4629', [-6.3, chewedY + 0.22, 3.6], 0.22, 0.36, 0.58, 9)
  b.tube('#ffca7b', [-6.3, chewedY + 0.6, 3.6], 0.04, 0.22, 0.22, 9)

  // === BEARS CLEARING (BERRY BUSHES & HONEY POT) ===
  berryBush(b, -8.2, -3.4, 0.82, '#ec3a4c')
  berryBush(b, -5.4, -4.5, 0.72, '#ec3a4c')
  // Extra colorful wild berry bushes across both banks (red, blue, golden)
  berryBush(b, -9.8, 0.8, 0.72, '#4a6cf7')
  berryBush(b, -7.8, 5.1, 0.76, '#ffae24')
  berryBush(b, -4.1, -6.2, 0.68, '#4a6cf7')
  berryBush(b, 6.9, -0.4, 0.66, '#ec3a4c')
  berryBush(b, 7.8, 2.9, 0.74, '#ffae24')
  berryBush(b, 5.8, 5.2, 0.7, '#4a6cf7')

  // Sunny woodland strawberry patches
  for (const [sx, sz] of [
    [-7.6, -2.1],
    [-8.1, 2.5],
    [-6.6, 4.4],
    [-5.0, -5.4],
    [-7.5, -5.2],
    [4.6, 0.3],
    [6.6, 3.6],
    [5.2, 4.1],
    [7.4, -0.9],
    [4.9, -6.4],
  ]) {
    strawberryPatch(b, sx, sz)
  }

  // Overflowing woven wooden fruit baskets
  fruitBasket(b, -6.3, -1.6)
  fruitBasket(b, 3.4, -7.8)

  // Stone borders along both side brooks
  brookBankStones(b, westBrookPoints)
  brookBankStones(b, eastBrookPoints)

  // Cute golden honey pot tucked in the bears' clearing
  const potY = ground(-6.0, -2.5)
  b.tube('#d88732', [-6.0, potY + 0.24, -2.5], 0.27, 0.32, 0.48, 10)
  b.tube('#f6be2e', [-6.0, potY + 0.49, -2.5], 0.3, 0.27, 0.12, 10)
  b.tube('#ffdb66', [-6.0, potY + 0.54, -2.5], 0.21, 0.25, 0.06, 10)

  // === BEES MEADOW (HANGING HIVE & WOODEN APIARY) ===
  // Supporting branch extending toward hanging beehive at (7.4, 3.6, -4.1)
  b.stick('#79401f', [10.4, 4.85, -3.8], [6.6, 4.22, -4.25], 0.21, 0.095)
  b.stick('#8c4f27', [7.4, 4.35, -4.1], [7.4, 4.02, -4.1], 0.058)
  for (let i = -2; i <= 2; i++) {
    const r = 0.62 - i * i * 0.064
    b.tube(
      i % 2 === 0 ? '#ec8e13' : '#ffb825',
      [7.4, 3.5 + i * 0.267, -4.1],
      r,
      r + 0.026,
      0.292,
      11,
    )
  }
  b.ball('#61291f', [7.24, 3.35, -3.54], [0.175, 0.182, 0.119], undefined, 1)
  // Miniature painted wooden apiary hive box cleanly clear of East Apple Tree
  const apiY = ground(7.2, -2.2)
  b.box('#e8c37c', [7.2, apiY + 0.42, -2.2], [0.84, 0.78, 0.74], [0, -0.45, 0])
  b.box('#d8a65a', [7.2, apiY + 0.12, -2.2], [0.92, 0.18, 0.82], [0, -0.45, 0])
  b.tube('#c95e3a', [7.2, apiY + 0.94, -2.2], 0.05, 0.68, 0.34, 4, [0, -0.45 + pi / 4, 0])
  b.box('#4b2c19', [7.04, apiY + 0.35, -1.86], [0.34, 0.1, 0.08], [0, -0.45, 0])

  // === UPPER VALLEY: CABIN GARDEN, PUMPKINS, STEPPING STONES & WOODEN PIER ===
  // Cozy split-rail wooden garden fence flanking the cabin veggie plot
  const fencePosts: [number, number][] = [
    [7.5, -10.3],
    [8.7, -10.3],
    [9.9, -10.3],
    [9.9, -9.1],
    [8.7, -9.1],
    [7.5, -9.1],
  ]
  for (let i = 0; i < fencePosts.length; i++) {
    const [fx, fz] = fencePosts[i]
    const fy = ground(fx, fz)
    b.tube('#82502f', [fx, fy + 0.34, fz], 0.075, 0.085, 0.78, 6)
    if (i < fencePosts.length - 1) {
      const [nx, nz] = fencePosts[i + 1]
      const ny = ground(nx, nz)
      b.stick('#a86f3f', [fx, fy + 0.52, fz], [nx, ny + 0.52, nz], 0.042, 0.042, 5)
      b.stick('#9a6235', [fx, fy + 0.28, fz], [nx, ny + 0.28, nz], 0.042, 0.042, 5)
    }
  }
  // Raised soil rows, plump pumpkins & leafy greens inside the cabin garden
  for (const rz of [-9.45, -9.95]) {
    const ry = ground(8.7, rz)
    b.box('#784c2e', [8.7, ry + 0.06, rz], [1.95, 0.16, 0.34], [0, 0, 0])
  }
  for (const [px, pz, pr] of [
    [8.05, -9.5, 0.24],
    [8.65, -9.95, 0.29],
    [9.35, -9.45, 0.25],
    [9.25, -10.0, 0.21],
  ]) {
    const py = ground(px, pz)
    b.ball('#f27d21', [px, py + pr * 0.92, pz], [pr * 1.15, pr * 0.86, pr * 1.15], undefined, 1)
    b.stick('#4a7f2c', [px, py + pr * 1.55, pz], [px + 0.04, py + pr * 2.05, pz], 0.032, 0.02, 5)
  }
  for (const [lx, lz] of [
    [8.0, -9.95],
    [8.6, -9.45],
    [9.0, -9.7],
  ]) {
    const ly = ground(lx, lz)
    b.gem('#4da83a', [lx, ly + 0.18, lz], [0.24, 0.18, 0.24], undefined, 0.35)
    b.gem('#75c946', [lx + 0.08, ly + 0.24, lz + 0.04], [0.16, 0.14, 0.16], undefined, 0.3)
  }

  // Stepping-stone garden trail from wooden bridge up to cabin front steps
  for (const [tx, tz, tr] of [
    [4.95, -6.9, 0.34],
    [5.45, -7.6, 0.31],
    [5.85, -8.35, 0.35],
    [6.25, -9.15, 0.32],
    [6.55, -9.95, 0.34],
    [6.75, -10.65, 0.33],
  ]) {
    const ty = ground(tx, tz)
    b.gem('#c7c0ae', [tx, ty + 0.03, tz], [tr * 1.15, 0.09, tr * 0.95], [0, tx * 0.7, 0], 0.25)
  }

  // Cozy wooden pier/jetty jutting onto the upper river beside the cabin trail
  const pierZ = -9.5
  for (let i = 0; i < 6; i++) {
    const px = 4.25 - i * 0.28
    b.box(i % 2 === 0 ? '#b07440' : '#9c6434', [px, 0.38, pierZ], [0.24, 0.08, 1.12])
  }
  for (const px of [4.15, 3.0]) {
    for (const dz of [-0.46, 0.46]) {
      b.tube('#6b3f24', [px, 0.22, pierZ + dz], 0.075, 0.085, 0.95, 7)
    }
  }
  // Wooden mooring bollard at pier tip
  b.tube('#7a4829', [2.95, 0.56, pierZ + 0.42], 0.09, 0.095, 0.34, 7)

  // === NEW BIOME 1: GROTTA DEI CRISTALLI (x = -2.8, z = -11.4) ===
  const caveX = -2.8,
    caveZ = -11.4
  // Curved mossy cave arch boulders & dark recess
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * pi
    const rx = caveX + cos(a) * 1.55
    const ry = 0.55 + sin(a) * 1.72
    const rz = caveZ - 0.15 + (i === 0 || i === 6 ? 0.35 : 0)
    rock(b, rx, ry, rz, 0.78, 0.74, i >= 2 && i <= 4)
  }
  b.gem('#2b2f3f', [caveX, 1.05, caveZ - 0.85], [1.45, 1.35, 0.72], undefined, 0.2)
  // Smooth wet stone otter slide leading into the waterfall pool at (-1.2, 0.1, -9.6)
  b.box('#6b8599', [-2.05, 0.62, -10.55], [0.85, 0.18, 2.2], [0.46, 0.56, 0])
  b.box('#8db2c7', [-2.05, 0.68, -10.52], [0.64, 0.09, 2.15], [0.46, 0.56, 0])
  // 3 glowing low-poly crystal clusters (aqua, amethyst, ice quartz)
  const crystalClusters: [number, number, number, string, number][] = [
    [-3.7, 0.55, -10.65, '#6df2ff', 1.05],
    [-2.8, 0.95, -11.0, '#b884ff', 1.2],
    [-1.75, 1.38, -11.1, '#e8ffff', 0.9],
  ]
  for (const [cx, cy, cz, col, sc] of crystalClusters) {
    for (let j = 0; j < 3; j++) {
      const ang = j * 0.95 - 0.8
      const h = (0.72 + j * 0.24) * sc
      b.tube(
        col,
        [cx + (j - 1) * 0.18, cy + h * 0.42, cz + (j % 2) * 0.16],
        0,
        0.16 * sc,
        h,
        6,
        [ang * 0.22, j * 0.6, ang * 0.35],
        0.35,
      )
    }
  }

  // === NEW BIOME 2: ALTOPIANO DEI SOFFIONI — BUNNY BURROW (x = -10.1, z = -7.8) ===
  const burX = -10.1,
    burZ = -7.8
  const burY = ground(burX, burZ)
  b.gem('#6e8c3a', [burX, burY + 0.52, burZ - 0.15], [1.42, 0.95, 1.25], undefined, 0.35)
  b.gem('#80a840', [burX - 0.25, burY + 1.05, burZ - 0.25], [1.05, 0.48, 0.9], undefined, 0.25)
  // Dark burrow opening + arched timber lintel
  b.ball('#2c1c16', [burX + 0.55, burY + 0.42, burZ + 0.65], [0.46, 0.48, 0.25], [0, 0.65, 0], 1)
  b.stick('#7d4b2a', [burX + 0.12, burY + 0.05, burZ + 0.92], [burX + 0.28, burY + 0.82, burZ + 0.85], 0.09, 0.08, 6)
  b.stick('#7d4b2a', [burX + 0.86, burY + 0.05, burZ + 0.36], [burX + 0.78, burY + 0.82, burZ + 0.45], 0.09, 0.08, 6)
  b.stick('#9a6239', [burX + 0.24, burY + 0.84, burZ + 0.88], [burX + 0.82, burY + 0.84, burZ + 0.42], 0.09, 0.09, 6)
  // Tiny wooden signpost
  b.stick('#6c4024', [burX + 1.45, burY - 0.05, burZ + 1.1], [burX + 1.45, burY + 0.92, burZ + 1.1], 0.045, 0.04, 5)
  b.box('#c79254', [burX + 1.45, burY + 0.84, burZ + 1.14], [0.58, 0.22, 0.06], [0, 0.45, 0])
  // 2 little bunches of orange carrots peeking from the soil
  for (const [kx, kz] of [
    [-8.6, -7.2],
    [-9.2, -6.5],
  ]) {
    const ky = ground(kx, kz)
    for (let j = 0; j < 3; j++) {
      const ox = kx + (j - 1) * 0.15
      const oz = kz + (j % 2) * 0.12
      b.tube('#f27920', [ox, ky + 0.1, oz], 0.075, 0.03, 0.24, 6, [0.15, j, 0.12])
      b.stick('#4a9c36', [ox, ky + 0.2, oz], [ox + 0.06, ky + 0.38, oz + 0.04], 0.025, 0.015, 4)
      b.stick('#68c445', [ox, ky + 0.2, oz], [ox - 0.06, ky + 0.35, oz - 0.03], 0.022, 0.012, 4)
    }
  }

  // === NEW BIOME 3: LAGUNA DELLE TARTARUGHE — SANDY ISLET (x = -1.8, z = 7.6) ===
  const islX = -1.8,
    islZ = 7.6
  b.ball('#ecd094', [islX, 0.02, islZ], [1.45, 0.34, 1.15], undefined, 2, 0.16)
  b.ball('#f5dfb0', [islX + 0.05, 0.12, islZ - 0.04], [1.18, 0.24, 0.92], undefined, 1, 0.12)
  // Smooth river pebbles ringing the islet
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * pi * 2 + 0.3
    rock(b, islX + cos(a) * 1.28, 0.05, islZ + sin(a) * 0.98, 0.16 + (i % 3) * 0.04, 0.11, false)
  }
  // Curved basking driftwood log + grass tufts
  b.stick('#8c613e', [islX - 0.85, 0.28, islZ + 0.32], [islX + 0.12, 0.34, islZ + 0.56], 0.12, 0.095, 7)
  for (const [gx, gz] of [
    [islX - 0.72, islZ - 0.32],
    [islX + 0.55, islZ + 0.45],
    [islX - 0.35, islZ + 0.58],
    [islX + 0.82, islZ - 0.12],
  ]) {
    for (let k = -1; k <= 1; k++) {
      b.tri(
        [gx - 0.06, 0.24, gz],
        [gx + 0.06, 0.24, gz],
        [gx + k * 0.14, 0.62 + (k === 0 ? 0.14 : 0), gz + 0.06],
        '#5ea834',
        '#4c9632',
        '#95dc46',
      )
    }
  }
  // Slanted willow branch perch at (-1.05, 1.35, 7.35) for the Kingfisher
  b.stick('#7a5030', [islX + 1.02, 0.18, islZ - 0.25], [-1.05, 1.35, 7.35], 0.075, 0.042, 6)
  b.stick('#654025', [-0.95, 0.95, 7.32], [-0.55, 1.24, 7.12], 0.036, 0.02, 5)
  b.ball('#78b842', [-0.52, 1.27, 7.1], [0.16, 0.08, 0.1], [0, 0.3, -0.3], 0)

  // === NEW BIOME 4: TERRAZZA DEI GIRASOLI & LAVANDA (x ∈ [8.8, 12.2], z ∈ [-6.2, -3.4]) ===
  // Low curved dry-stone terrace border
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    const rx = 8.4 + t * 3.8
    const rz = -3.2 - sin(t * pi) * 0.65
    rock(b, rx, ground(rx, rz) + 0.04, rz, 0.32, 0.22, i % 2 === 0)
  }
  // 9 tall cheerful low-poly sunflowers angled toward the valley sun
  const sfCoords: [number, number, number][] = [
    [9.1, -5.8, 1.55],
    [9.9, -6.0, 1.72],
    [10.8, -5.7, 1.48],
    [11.6, -5.3, 1.65],
    [11.9, -4.4, 1.42],
    [11.2, -3.8, 1.25],
    [10.3, -3.9, 1.18],
    [9.5, -4.3, 1.32],
    [10.5, -4.9, 1.62],
  ]
  for (const [sx, sz, sh] of sfCoords) {
    const sy = ground(sx, sz)
    b.stick('#4b8c32', [sx, sy - 0.05, sz], [sx - 0.08, sy + sh, sz + 0.14], 0.045, 0.036, 5)
    // Two green side leaves
    b.ball('#5cb03a', [sx - 0.18, sy + sh * 0.45, sz + 0.04], [0.22, 0.06, 0.12], [0, 0.3, 0.35], 0)
    b.ball('#6cc242', [sx + 0.16, sy + sh * 0.6, sz - 0.02], [0.19, 0.055, 0.11], [0, -0.3, -0.35], 0)
    const fx = sx - 0.1,
      fy = sy + sh,
      fz = sz + 0.18
    // Dark chocolate seed center facing slightly toward (-X, +Z)
    b.ball('#4f2a18', [fx, fy, fz], [0.21, 0.21, 0.09], [0.18, -0.38, 0], 1)
    // 8 golden petals
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * pi * 2
      b.ball(
        k % 2 === 0 ? '#ffcb21' : '#ffd942',
        [fx + cos(a) * 0.29, fy + sin(a) * 0.29, fz + sin(a) * 0.04 - 0.02],
        [0.13, 0.065, 0.04],
        [0.18, -0.38, a],
        0,
      )
    }
  }
  // 4 fragrant purple lavender clusters
  for (const [lx, lz] of [
    [9.1, -3.7],
    [9.9, -4.6],
    [10.9, -4.3],
    [11.4, -4.9],
  ]) {
    const ly = ground(lx, lz)
    for (let j = 0; j < 5; j++) {
      const ox = lx + (j - 2) * 0.12
      const oz = lz + ((j % 2) - 0.5) * 0.18
      const lh = 0.5 + (j % 3) * 0.14
      b.stick('#4f8f46', [ox, ly - 0.04, oz], [ox, ly + lh, oz], 0.02, 0.015, 4)
      b.ball(
        j % 2 === 0 ? '#8b5cf6' : '#b48aff',
        [ox, ly + lh + 0.1, oz],
        [0.065, 0.16, 0.065],
        undefined,
        0,
      )
    }
  }

  // === MUSHROOM CLUSTERS ===
  for (const [u, v] of [
    [5.4, 3.85],
    [-8.6, 1.4],
    [9.4, -0.6],
    [-4.3, -4.1],
    [7.4, 5.4],
    [-6.9, 5.3],
    [5.6, -0.6],
    [5.1, -11.4],
  ]) {
    for (let i = 0; i < 3; i++) {
      const x = u + i * 0.28,
        z = v + rnd(-0.27, 0.27),
        y = ground(x, z),
        r = rnd(0.167, 0.37)
      b.tube('#ffeec1', [x, y + 0.35 * r, z], r * 0.33, r * 0.46, r * 1.9)
      b.ball('#e84e2a', [x, y + r * 1.34, z], [r, 0.77 * r, r], undefined, 1)
      for (let j = 0; j < 5; j++)
        b.ball(
          '#fff3c9',
          [x + r * 0.69 * cos(j * 1.26), y + r * 1.8, z + r * 0.69 * sin(j * 1.26)],
          [0.046, 0.029, 0.054],
        )
    }
  }
}
export function lily(b: Batch, x: number, z: number, r: number, bloom = false) {
  const n = 13,
    a = rnd(0.3, pi)
  const l = (i: number): XYZ => [
    x + r * sin(a + (2 * pi * i) / n),
    0.051 + r * 0.02 * sin(i * 8),
    z + r * cos(a + (2 * pi * i) / n),
  ]
  for (let i = 1; i < n; i++) b.tri([x, 0.061, z], l(i), l(i + 1), '#449532', '#93cf38', '#8fc934')
  if (bloom) {
    for (let j = 0; j < 7; j++) {
      const t = (j * 2 * pi) / 7
      b.ball(
        '#ffb7c8',
        [x + r * 0.22 * sin(t), 0.047 + r * 0.23, z + r * 0.22 * cos(t)],
        [r * 0.162, r * 0.29, r * 0.146],
        [0.76 * cos(t), 0, -0.76 * sin(t)],
        1,
      )
    }
    b.ball('#ffcd45', [x, 0.052 + r * 0.32, z], [r * 0.16, r * 0.22, r * 0.16], undefined, 1)
  }
}
export function landscape(portrait: boolean) {
  reseed(7291)
  const b = new Batch()
  terrain(b)
  bridge(b)
  cabin(b)
  falls(b)
  woods(b)
  props(b, portrait)
  const main = b.mesh()
  detail(b)
  // Core lily pads for the frog family (hero, baby, and hopping pair)
  lily(b, 3.3, 4.4, 0.98)
  lily(b, 2.1, 5.4, 0.72)
  lily(b, 4.4, 3.4, 0.68, true)
  lily(b, 3.0, 2.9, 0.66)
  // Additional decorative lily pads across the wider lagoon
  for (const [x, z, r, f] of [
    [4.1, 5.2, 0.52, 1],
    [1.1, 6.2, 0.44, 0],
    [-3.1, 5.8, 0.54, 1],
    [-4.1, 6.8, 0.38, 0],
    [2.3, -2.1, 0.42, 1],
    [-2.1, -1.2, 0.36, 0],
    [-2.7, 4.7, 0.38, 0],
    [0.6, 7.6, 0.46, 1],
    [3.8, 6.7, 0.4, 0],
  ])
    lily(b, x, z, r, !!f)
  const meadow = b.mesh()
  meadow.castShadow = false
  return [main, meadow]
}
