import * as T from 'three'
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
export const river = (z: number) => 0.37 + 1.23 * sin(-(z + 2) * 0.433)
export const width = (z: number) =>
  1.54 + 2.67 / (1 + Math.exp(-(z - 1.6) * 0.94)) + 0.32 * cos(0.8 * z)
export const bank = (z: number, s: number) =>
  river(z) + s * width(z) + 0.21 * sin(z * 1.72 + s) + 0.1 * cos(z * 3.1)
function elevation(d: number, x: number, z: number) {
  const k = clamp(d / 2, 0, 1)
  return (
    0.34 +
    k *
      (0.14 * sin(z * 1.5 + x) +
        0.22 * cos(z * 0.53 + x * 1.4) +
        0.12 * sin(z * 2.7 - x * 2) +
        1.1 * spot(x - 6, z + 11, 5) +
        0.72 * spot(x + 6, z + 4, 4) +
        max(0, abs(x) - 6) * 0.209 +
        max(0, -z - 10) * 0.24 +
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
  if (!far && x < -6.25 && z > -11) h = min(h, 7.36 - y)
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
function terrain(b: Batch) {
  for (const s of sides) {
    let prev: XYZ[] = []
    for (let i = 0; i <= 65; i++) {
      const z = 11 - i * 0.5,
        x = bank(z, s)
      const row: XYZ[] = [
        [x - s * 0.6, -0.65, z],
        [x - s * 0.21, 0.04, z],
        [x - s * 0.12, 0.245, z],
        [x, 0.34, z],
      ]
      for (let j = 1; j <= 27; j++) {
        const d = j < 8 ? j * 0.48 : 3.36 + (j - 7) * 1.12
        const u = x + s * (d + rnd(-0.19, 0.19)),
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
              0.28 * sin(0.64 * p[0] + 0.73 * z) +
              0.18 * cos(z * 1.4 - p[0] * 0.39) +
              max(0, -z - 6) * 0.067,
          )
          const c = j < 4 ? pick(['#b47145', '#ab734a', '#996542']) : turf
          b.tri(p, q, u, c)
          b.tri(q, v, u, color(c, rnd(0.91, 1.05)))
        }
      prev = row
      const r = rnd(0.16, 0.66)
      if (rnd() < 0.53)
        rock(b, x - s * rnd(0.12, 0.38), 0.045, z, r, r * rnd(0.51, 1.15), rnd() < 0.17)
      if (rnd() < 0.53) bush(b, x + s * rnd(0.1, 0.42), 0.34, z, rnd(0.13, 0.41))
    }
  }
  for (let i = 0; i < 160; i++) {
    const x = rnd(-20, 20),
      z = rnd(-20, -8)
    if (z > -12 && abs(x - river(z)) < 3) continue
    rock(b, x, ground(x, z) - 0.37, z, rnd(0.46, 2))
  }
}

function bridge(b: Batch) {
  const z = -6.1
  const arch = (x: number) => 1.02 - 0.057 * (x - 1.5) ** 2
  for (let i = -8; i <= 8; i++) {
    const x = 1.5 + i * 0.319,
      y = arch(x)
    b.box(
      pick(['#c28344', '#d99451', '#dda361']),
      [x, y, z],
      [0.307, 0.136, rnd(1.38, 1.52)],
      [0, rnd(-0.034, 0.034), -0.114 * (x - 1.5)],
    )
  }
  for (const s of sides) {
    let prev: XYZ | undefined
    for (let j = -2; j <= 2; j++) {
      const x = 1.5 + j * 1.19,
        y = arch(x),
        v = z + s * 0.59
      b.tube('#82482a', [x, y + 0.289, v], 0.096, 0.113, 0.98, 7)
      b.tube('#efb36c', [x, y + 0.784, v], 0.096, 0.096, 0.018, 7)
      b.tube('#daa157', [x, y + 0.591, v], 0.101, 0.101, 0.091, 7)
      const q: XYZ = [x, y + 0.648, v]
      if (prev) {
        b.stick('#96522c', prev, q, 0.074)
        b.stick('#74442d', [prev[0], prev[1] - 0.815, v], [x, y - 0.167, v], 0.119)
      }
      prev = q
    }
  }
}
function cabin(b: Batch) {
  const x = 6.99,
    y = 1.93,
    z = -12.49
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
export const waterfallX = -1.52
function falls(b: Batch) {
  for (let j = 0; j < 2; j++)
    for (let i = -4; i <= 4; i++) {
      const x = waterfallX + i * 1.24,
        z = -13.99 - j * 1.66 + 0.53 * cos(i * 2)
      const h = j === 0 ? (abs(i) < 2 ? 1.55 : rnd(1.89, 2.66)) : rnd(2.42, 3.04)
      rock(b, x, 0, z, 1.87, h * 1.8, true)
    }
  for (const s of sides)
    for (let i = 0; i < 6; i++)
      rock(b, waterfallX + s * rnd(1.34, 2.36), 0, -11 + rnd(-0.57, 0.79), rnd(0.5, 1.28))
}
function woods(b: Batch) {
  for (const s of sides)
    for (let i = 0; i < 103; i++) {
      const x = s * rnd(2, 25),
        z = rnd(-18, -1.7)
      if (
        (abs(x) < 7 && z > -8) ||
        (abs(x) < 4 && z > -13) ||
        (x > 3 && x < 9.3 && z < -6 && z > -14)
      )
        continue
      pine(b, x, ground(x, z) - 0.29, z, rnd(2.2, 6.8), z < -15)
    }
  for (const [x, z, h] of [
    [-7.26, -3.7, 6.05],
    [-8.9, -1.83, 6.3],
    [-4.23, -7.76, 4.57],
    [-5.86, -9, 5.82],
    [9.2, -4.2, 7.6],
    [7.89, -4.29, 5.6],
    [3.38, -11.63, 3.43],
    [10.11, 0.58, 7.8],
    [-10, 1.12, 5.63],
  ]) {
    pine(b, x, ground(x, z) - 0.23, z, h)
  }
  for (const [x, z, h, c] of [
    [-11, 1, 5, '#73ab28'],
    [10.49, -1, 6.19, '#9cc532'],
    [-4.8, -9, 3.9, '#c7c832'],
    [9.68, -8.32, 4.09, '#f3a927'],
    [-9, -5, 4.33, '#f3b12b'],
    [3.98, -10.51, 2.46, '#7db938'],
    [-8.75, 1.27, 4.11, '#87c432'],
  ] as [number, number, number, string][])
    tree(b, x, z, h, c)
  // Low shrubbery around the clearings and along the far bank.
  for (let i = 0; i < 490; i++) {
    const x = rnd(-17, 17),
      z = rnd(-12, 10)
    if (abs(x - river(z)) < width(z) + 0.62 || (z > -4.2 && abs(x) < 6.86 && z < 6.64)) continue
    const s = rnd(0.32, 1.06)
    if (rnd() < 0.84) bush(b, x, ground(x, z), z, s)
    else rock(b, x, ground(x, z), z, s)
  }
}
function detail(b: Batch) {
  for (let i = 0; i < 3540; i++) {
    const x = rnd(-13, 13),
      z = rnd(-8, 9)
    if (abs(x - river(z)) < width(z) + 0.071) continue
    const y = ground(x, z) - 0.085
    const h = rnd(0.13, 0.4)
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
  // Patch-grown wildflowers
  for (let i = 0; i < 114; i++) {
    const x = rnd(-12, 12),
      z = rnd(-7, 8)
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
      const u = x + rnd(-0.63, 0.63),
        v = z + rnd(-0.63, 0.63)
      if (abs(u - river(v)) < width(v) + 0.22) continue
      const y = ground(u, v) - 0.11,
        r = rnd(0.063, 0.133),
        p = y + rnd(0.22, 0.62)
      if ((u + 2.93) ** 2 + (v + 1.62) ** 2 < 1.32) continue
      b.stick('#538323', [u, y, v], [u, p, v], 0.018, 0.012, 3)
      if (v < -0.8) b.ball(petal, [u, p, v], [r, r * 0.73, r])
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
  for (const s of sides)
    for (let i = 0; i < 15; i++) {
      const z = rnd(-7, 8),
        x = bank(z, s) - s * rnd(0.03, 0.46)
      for (let j = 0; j < 4; j++) {
        const u = x + rnd(-0.2, 0.2),
          v = z + rnd(-0.19, 0.19),
          h = rnd(0.48, 1.02)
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
  for (let i = 0; i < 100; i++) {
    const z = rnd(-5, 9),
      x = bank(z, pick(sides)) + rnd(-0.67, 0.67)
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

function props(b: Batch, portrait: boolean) {
  if (portrait) stump(b, 3.015, 1.015, 0.15, 0.792)
  else stump(b, 5.345, 1.156, 2.38, 0.828)
  for (let i = 0; i < 3; i++) {
    const p: XYZ = [-5.7, 0.52 + i * 0.136, 2.3 + i * 0.352],
      q: XYZ = [-3.98, 0.34 + i * 0.182, 3.1 + i * 0.36]
    b.stick('#814728', p, q, 0.193, 0.18, 8)
    b.stick('#ffca7b', q, [q[0] + 0.013, q[1], q[2] + 0.01], 0.14, 0.14, 8)
  }
  for (const [u, v] of [
    [5, 3.49],
    [-6.93, 1.1],
    [7.26, -0.1],
    [-3.82, -2],
    [6.26, 5],
    [-5, 5],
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
  // Hanging hive
  b.stick('#79401f', [9, 4.69, -1.26], [6.12, 4.06, -1.86], 0.205, 0.092)
  b.stick('#8c4f27', [6.8, 4.21, -1.71], [6.8, 3.91, -1.71], 0.056)
  for (let i = -2; i <= 2; i++) {
    const r = 0.62 - i * i * 0.064
    b.tube(
      i % 2 === 0 ? '#ec8e13' : '#ffb825',
      [6.8, 3.38 + i * 0.267, -1.71],
      r,
      r + 0.026,
      0.292,
      11,
    )
  }
  b.ball('#61291f', [6.64, 3.23, -1.155], [0.175, 0.182, 0.119], undefined, 1)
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
  lily(b, portrait ? 1.91 : 2.24, portrait ? 4.08 : 3.36, 0.97)
  for (const [x, z, r, f] of [
    [2.97, 4.5, 0.51, 1],
    [1.61, 4.39, 0.373, 0],
    [3.93, 3.59, 0.48, 0],
    [-2.63, 5.14, 0.511, 1],
    [-3.35, 5.92, 0.354, 0],
    [1.67, -1.96, 0.367, 1],
    [-1.88, -1.15, 0.338, 0],
    [-2.26, 4.49, 0.349, 0],
    [0.5, 6.29, 0.41, 0],
  ])
    lily(b, x, z, r, !!f)
  const meadow = b.mesh()
  meadow.castShadow = false
  return [main, meadow]
}
