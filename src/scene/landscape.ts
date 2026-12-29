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
import {
  NORTH_BRIDGE_HALF,
  NORTH_BRIDGE_X,
  NORTH_BRIDGE_Z,
  OVAL_SAMPLE_COUNT,
  PATH_HALF_WIDTH,
  SOUTH_BRIDGE_HALF,
  SOUTH_BRIDGE_X,
  SOUTH_BRIDGE_Z,
  distToPath,
  isOnNorthBridge,
  isOnSouthBridge,
  northBridgeArch,
  ovalCurve,
  southBridgeArch,
} from './path'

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
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

// Keep identical to the river shader in atmosphere.ts
export const waterfallX = 0.4
export const waterfallZ = -22.2
export const river = (z: number) => 0.4 + 2.25 * sin((z + 22.2) * 0.165)
export const width = (z: number) =>
  2.15 + 3.65 * Math.exp(-(((z - 5.2) / 6.8) ** 2)) + 0.32 * cos(0.45 * z)
export const bank = (z: number, s: number) =>
  river(z) + s * width(z) + 0.24 * sin(z * 1.35 + s) + 0.12 * cos(z * 2.5)

function elevation(d: number, x: number, z: number) {
  const k = clamp(d / 2.2, 0, 1)
  const pathFlat = smoothstep(0.95, 2.35, distToPath(x, z))
  const micro =
    (0.14 * sin(z * 0.9 + x * 0.72) +
      0.21 * cos(z * 0.38 + x * 0.85) +
      0.1 * sin(z * 1.75 - x * 1.35)) *
    (0.28 + 0.72 * pathFlat)
  const rOut = Math.hypot(x, z + 1.0)
  return (
    0.34 +
    k *
      (micro +
        1.25 * spot(x - 13.0, z + 17.6, 8.2) + // Baita hillside
        0.92 * spot(x + 15.8, z + 14.5, 7.2) + // Altopiano dei soffioni
        0.85 * spot(x - 18.2, z + 4.8, 6.6) + // Terrazza dei girasoli
        max(0, rOut - 21.5) * 0.22 +
        max(0, -z - 22.0) * 0.26 +
        0.22)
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
  [-11.8, -2.1],
  [-10.1, -1.6],
  [-8.4, -1.2],
  [-6.5, -0.95],
  [-3.8, -0.8],
]

export const eastBrookPoints: [number, number][] = [
  [11.2, -9.0],
  [9.6, -6.6],
  [8.1, -4.1],
  [6.6, -1.9],
  [5.1, -0.9],
  [3.2, -0.4],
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
  for (let i = 0; i < 4; i++) {
    const ang = (i * pi * 2) / 4 + rnd(-0.3, 0.3)
    const dist = rnd(0.75, 1.45)
    const fx = x + cos(ang) * dist
    const fz = z + sin(ang) * dist
    if (distToPath(fx, fz) < 1.35) continue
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
  for (let i = 0; i < 4; i++) {
    const ox = x + rnd(-0.55, 0.55)
    const oz = z + rnd(-0.55, 0.55)
    if (distToPath(ox, oz) < 1.4) continue
    const oy = ground(ox, oz)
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
    const sx = ox + rnd(-0.14, 0.14)
    const sz = oz + rnd(-0.14, 0.14)
    b.tube('#ea3346', [sx, oy + 0.09, sz], 0.085, 0.02, 0.16, 6, [rnd(-0.3, 0.3), rnd(), rnd(-0.3, 0.3)])
    b.ball('#429636', [sx, oy + 0.16, sz], [0.068, 0.03, 0.068], undefined, 0)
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
        if (distToPath(sx, sz) < 1.25) continue
        const sy = ground(sx, sz)
        rock(b, sx, sy + 0.02, sz, rnd(0.14, 0.28), rnd(0.1, 0.22), rnd() < 0.28)
      }
    }
  }
}

function bench(b: Batch, x: number, z: number, yaw: number) {
  const y = ground(x, z)
  const c = cos(yaw),
    s = sin(yaw)
  const pt = (lx: number, ly: number, lz: number): XYZ => [
    x + lx * c + lz * s,
    y + ly,
    z - lx * s + lz * c,
  ]
  for (const lx of [-0.62, 0.62]) {
    b.stick('#6b4125', pt(lx, -0.05, -0.22), pt(lx, 0.44, -0.22), 0.065, 0.06, 5)
    b.stick('#6b4125', pt(lx, -0.05, 0.2), pt(lx, 0.44, 0.2), 0.065, 0.06, 5)
    b.stick('#7a4b2a', pt(lx, 0.42, -0.22), pt(lx, 0.84, -0.28), 0.055, 0.048, 5)
  }
  b.box('#c4894d', pt(0, 0.45, 0.0), [1.58, 0.09, 0.56], [0, yaw, 0])
  b.box('#b87d44', pt(0, 0.76, -0.26), [1.56, 0.28, 0.08], [-0.14, yaw, 0])
}

function terrain(b: Batch) {
  for (const s of sides) {
    let prev: XYZ[] = []
    for (let i = 0; i <= 120; i++) {
      const z = 30.0 - i * 0.5,
        x = bank(z, s)
      const row: XYZ[] = [
        [x - s * 0.65, -0.65, z],
        [x - s * 0.22, 0.04, z],
        [x - s * 0.12, 0.245, z],
        [x, 0.34, z],
      ]
      for (let j = 1; j <= 38; j++) {
        const d = j < 10 ? j * 0.62 : 6.2 + (j - 9) * 1.44
        const u = x + s * (d + rnd(-0.18, 0.18)),
          v = z + rnd(-0.16, 0.16)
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
              0.26 * sin(0.45 * p[0] + 0.52 * z) +
              0.18 * cos(z * 0.9 - p[0] * 0.3) +
              max(0, -z - 16) * 0.045,
          )
          const c = j < 4 ? pick(['#b47145', '#ab734a', '#996542']) : turf
          b.tri(p, q, u, c)
          b.tri(q, v, u, color(c, rnd(0.91, 1.05)))
        }
      prev = row
      const r = rnd(0.16, 0.62)
      const nearBridge = abs(z - NORTH_BRIDGE_Z) < 2.2 || abs(z - SOUTH_BRIDGE_Z) < 2.2
      if (rnd() < 0.4 && !nearBridge)
        rock(b, x - s * rnd(0.12, 0.38), 0.045, z, r, r * rnd(0.51, 1.15), rnd() < 0.17)
      if (rnd() < 0.36 && !nearBridge && abs(z) < 24) {
        const bx = x + s * rnd(0.18, 0.5)
        if (
          Math.hypot(bx + 7.4, z - 5.2) > 2.8 &&
          Math.hypot(bx - 1.4, z - 7.4) > 2.6 &&
          distToPath(bx, z) > 1.85
        )
          bush(b, bx, 0.34, z, rnd(0.16, 0.42))
      }
    }
  }
  // 360-degree outer wooded perimeter boulders
  for (let i = 0; i < 240; i++) {
    const a = rnd(0, pi * 2)
    const dist = rnd(20.5, 36.0)
    const x = cos(a) * dist
    const z = sin(a) * dist - 1.0
    if (z > -22.5 && z < 28 && abs(x - river(z)) < width(z) + 2.2) continue
    if (x > 8.0 && x < 17.5 && z > -21.5 && z < -12.5) continue
    if (Math.hypot(x + 4.8, z + 19.2) < 3.4) continue
    if (Math.hypot(x + 15.8, z + 14.5) < 4.5) continue
    if (Math.hypot(x - 18.2, z + 4.8) < 4.2) continue
    if (distToPath(x, z) < 2.6) continue
    rock(b, x, ground(x, z) - 0.35, z, rnd(0.55, 2.35))
  }
}

function gravelPath(b: Batch) {
  const N = OVAL_SAMPLE_COUNT
  const pts = ovalCurve.getSpacedPoints(N).slice(0, N)
  const gravelPalette = ['#cec5af', '#c2b89f', '#d5ccb6', '#c8bea6']
  const shoulderCol = '#9d9279'
  const pebblePalette = ['#e0d8c5', '#bfb6a0', '#a9a08c', '#d4ccb8']

  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    const p = pts[i]
    const q = pts[j]
    const mx = (p.x + q.x) * 0.5
    const mz = (p.z + q.z) * 0.5
    if (isOnNorthBridge(mx, mz) || isOnSouthBridge(mx, mz)) continue

    const dx = q.x - p.x
    const dz = q.z - p.z
    const len = Math.hypot(dx, dz) || 1
    const nx = -dz / len
    const nz = dx / len

    const wCore = PATH_HALF_WIDTH * 0.78
    const wEdge = PATH_HALF_WIDTH * 1.06

    const sampleStrip = (px: number, pz: number) => {
      const gy = ground(px, pz)
      return {
        oL: [px + nx * wEdge, ground(px + nx * wEdge, pz + nz * wEdge) - 0.08, pz + nz * wEdge] as XYZ,
        iL: [px + nx * wCore, ground(px + nx * wCore, pz + nz * wCore) + 0.075, pz + nz * wCore] as XYZ,
        c: [px, gy + 0.092, pz] as XYZ,
        iR: [px - nx * wCore, ground(px - nx * wCore, pz - nz * wCore) + 0.075, pz - nz * wCore] as XYZ,
        oR: [px - nx * wEdge, ground(px - nx * wEdge, pz - nz * wEdge) - 0.08, pz - nz * wEdge] as XYZ,
      }
    }

    const a = sampleStrip(p.x, p.z)
    const c = sampleStrip(q.x, q.z)
    const gCol = gravelPalette[i % gravelPalette.length]
    const gCol2 = gravelPalette[(i + 1) % gravelPalette.length]

    // Left shoulder bevel
    b.tri(a.oL, a.iL, c.oL, shoulderCol, gCol, shoulderCol)
    b.tri(a.iL, c.iL, c.oL, gCol, gCol2, shoulderCol)
    // Center gravel lane (two crowned facets for tactile low-poly light catch)
    b.tri(a.iL, a.c, c.iL, gCol, '#d8d0bb', gCol2)
    b.tri(a.c, c.c, c.iL, '#d8d0bb', '#cbc2ab', gCol2)
    b.tri(a.c, a.iR, c.c, '#d8d0bb', gCol, '#cbc2ab')
    b.tri(a.iR, c.iR, c.c, gCol, gCol2, '#cbc2ab')
    // Right shoulder bevel
    b.tri(a.iR, a.oR, c.iR, gCol, shoulderCol, gCol2)
    b.tri(a.oR, c.oR, c.iR, shoulderCol, shoulderCol, gCol2)

    // Scatter pale alpine pebbles along trail edges
    if (i % 2 === 0) {
      const side = i % 4 === 0 ? 1 : -1
      const off = rnd(wCore * 0.65, wEdge * 1.05) * side
      const px = mx + nx * off
      const pz = mz + nz * off
      const py = ground(px, pz) + 0.068
      const pr = rnd(0.055, 0.11)
      b.gem(pick(pebblePalette), [px, py, pz], [pr * 1.25, pr * 0.55, pr], [rnd(-0.2, 0.2), rnd(), rnd(-0.2, 0.2)], 0.35)
    }
    if (i % 3 === 0) {
      const off = rnd(-wCore * 0.55, wCore * 0.55)
      const px = mx + nx * off
      const pz = mz + nz * off
      const py = ground(px, pz) + 0.088
      const pr = rnd(0.04, 0.075)
      b.gem(pick(pebblePalette), [px, py, pz], [pr * 1.2, pr * 0.42, pr], [0, rnd(), 0], 0.25)
    }
    // Rustic low timber edge marker posts every few meters
    if (i % 9 === 0) {
      const side = (i / 9) % 2 === 0 ? 1 : -1
      const kx = mx + nx * side * (wEdge + 0.14)
      const kz = mz + nz * side * (wEdge + 0.14)
      if (!isOnNorthBridge(kx, kz) && !isOnSouthBridge(kx, kz) && abs(kx - river(kz)) > width(kz) + 0.8) {
        const ky = ground(kx, kz)
        b.tube('#82502f', [kx, ky + 0.18, kz], 0.068, 0.082, 0.42, 6)
        b.tube('#c49862', [kx, ky + 0.39, kz], 0.074, 0.07, 0.05, 6)
      }
    }
  }

  // 3 scenic wooden overlook benches beside the gravel trail
  bench(b, -10.8, 13.0, 2.35) // Laguna overlook
  bench(b, -6.2, -16.9, 0.18) // Cascata & crystal cave overlook
  bench(b, 16.5, -1.6, -1.62) // Sunflower terrace overlook
}

function archedBridge(
  b: Batch,
  centerX: number,
  centerZ: number,
  halfSpan: number,
  plankCount: number,
  archFn: (x: number) => number,
) {
  const step = (halfSpan * 2) / plankCount
  for (let i = 0; i <= plankCount; i++) {
    const x = centerX - halfSpan + i * step
    const y = archFn(x)
    const slope = (archFn(x + 0.05) - archFn(x - 0.05)) / 0.1
    b.box(
      pick(['#c28344', '#d99451', '#dda361']),
      [x, y, centerZ],
      [step * 0.94, 0.15, rnd(1.86, 2.02)],
      [0, rnd(-0.024, 0.024), Math.atan(slope)],
    )
  }
  for (const s of sides) {
    let prev: XYZ | undefined
    for (let j = -2; j <= 2; j++) {
      const x = centerX + j * (halfSpan * 0.44)
      const y = archFn(x)
      const v = centerZ + s * 0.88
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

function bridges(b: Batch) {
  archedBridge(b, NORTH_BRIDGE_X, NORTH_BRIDGE_Z, NORTH_BRIDGE_HALF, 23, northBridgeArch)
  archedBridge(b, SOUTH_BRIDGE_X, SOUTH_BRIDGE_Z, SOUTH_BRIDGE_HALF, 25, southBridgeArch)
}

function cabin(b: Batch) {
  const x = 11.8,
    z = -17.6,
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

function falls(b: Batch) {
  for (let j = 0; j < 2; j++)
    for (let i = -5; i <= 5; i++) {
      const x = waterfallX + i * 1.4,
        z = waterfallZ - 2.2 - j * 1.8 + 0.54 * cos(i * 1.8)
      const h = j === 0 ? (abs(i) < 2 ? 1.85 : rnd(2.2, 3.05)) : rnd(2.8, 3.6)
      rock(b, x, 0, z, 2.2, h * 1.9, true)
    }
  for (const s of sides)
    for (let i = 0; i < 7; i++)
      rock(b, waterfallX + s * rnd(1.5, 2.9), 0, waterfallZ + 0.4 + rnd(-0.6, 0.85), rnd(0.6, 1.45))
}

function isClearForTree(x: number, z: number) {
  if (z > -22.5 && z < 28 && abs(x - river(z)) < width(z) + 2.3) return false
  if (distToPath(x, z) < 2.15) return false
  if (Math.hypot(x + 9.2, z + 7.4) < 3.9) return false // Bears
  if (Math.hypot(x + 7.4, z - 5.2) < 3.4) return false // Beavers
  if (Math.hypot(x - 7.4, z - 7.2) < 3.6) return false // Squirrels
  if (Math.hypot(x - 9.6, z - 1.4) < 3.4) return false // Bees
  if (Math.hypot(x - 11.8, z + 17.6) < 4.9) return false // Cabin
  if (Math.hypot(x - 13.8, z + 14.2) < 3.6) return false // Garden
  if (Math.hypot(x + 4.8, z + 19.2) < 3.8) return false // Crystal Cave
  if (Math.hypot(x + 15.8, z + 14.5) < 4.4) return false // Dandelion plateau
  if (Math.hypot(x - 18.2, z + 4.8) < 4.2) return false // Sunflowers
  if (Math.hypot(x + 7.8, z - 17.6) < 3.1) return false // South Cherry Tree
  if (Math.hypot(x - 10.8, z + 1.2) < 2.4) return false // West/East sightlines
  if (Math.hypot(x + 10.8, z + 1.2) < 3.2) return false // Apple mill
  if (Math.hypot(x - 7.8, z - 0.2) < 2.6) return false // Bamboo fountain
  if (Math.hypot(x - 8.4, z + 2.6) < 2.4) return false // Pulley
  if (Math.hypot(x - waterfallX, z - waterfallZ - 2.0) < 4.8) return false // Waterfall
  if (distToPolyline(x, z, westBrookPoints) < 1.65) return false
  if (distToPolyline(x, z, eastBrookPoints) < 1.65) return false
  return true
}

function woods(b: Batch) {
  // 360-degree dispersive alpine pine forest
  for (let i = 0; i < 360; i++) {
    const a = rnd(0, pi * 2)
    const r = rnd(14.5, 36.5)
    const x = cos(a) * r
    const z = sin(a) * r - 1.0
    if (!isClearForTree(x, z)) continue
    pine(b, x, ground(x, z) - 0.29, z, rnd(2.8, 7.6), r > 29.0)
  }
  // Curated hero conifers & framing deciduous trees inside/around the valley
  for (const [x, z, h] of [
    [-16.8, -5.2, 6.2],
    [-17.4, 2.8, 6.4],
    [-15.2, 9.6, 5.8],
    [-7.8, -11.8, 5.0],
    [-11.8, -18.8, 6.4],
    [19.2, -10.8, 7.2],
    [20.4, 2.4, 6.8],
    [18.2, 9.8, 6.4],
    [13.4, 16.8, 5.8],
    [-11.8, 17.8, 6.2],
    [7.8, -19.2, 5.5],
    [17.6, -18.2, 6.6],
    [-5.8, -4.4, 4.4],
  ]) {
    if (isClearForTree(x, z)) pine(b, x, ground(x, z) - 0.23, z, h)
  }
  for (const [x, z, h, c] of [
    [-17.8, -1.8, 5.6, '#73ab28'],
    [17.6, 3.6, 5.9, '#9cc532'],
    [-10.4, -10.8, 4.5, '#c7c832'],
    [18.6, -13.2, 4.6, '#f3a927'],
    [-18.4, -10.2, 4.8, '#f3b12b'],
    [-15.4, 6.8, 4.4, '#87c432'],
    [8.2, 2.2, 3.85, '#62ab34'], // Low oak supporting beehive cleanly clear of overview
    [8.6, 17.4, 4.9, '#72b838'],
    [-8.4, 18.2, 4.6, '#8ac732'],
  ] as [number, number, number, string][]) {
    tree(b, x, z, h, c)
  }

  // Abundant fruit orchards around the valley & cabin garden
  fruitTree(b, -10.4, -4.2, 4.3, '#5ea834', '#e83b3b', 14) // West Apple Tree near bears & mill
  fruitTree(b, -17.6, 5.8, 4.3, '#4fa13d', '#ff8c1a', 13) // Outer West Orange Tree
  fruitTree(b, 18.2, 0.8, 4.4, '#65b037', '#e83b3b', 13) // Outer East Apple Tree
  fruitTree(b, 16.4, 11.4, 4.1, '#74b838', '#e6d435', 12) // SE Golden Pear Tree
  fruitTree(b, 8.2, -18.8, 4.0, '#5aa636', '#f04638', 12) // Cabin Orchard Apple Tree
  fruitTree(b, 15.8, -14.8, 4.3, '#f49dbb', '#d9264e', 14) // Blooming Cherry Blossom Tree by the cabin!
  fruitTree(b, -7.8, 17.6, 4.1, '#f4a4c0', '#d9264e', 12) // South Trail Cherry Blossom Tree
  fruitTree(b, 4.6, -19.6, 3.6, '#62ad38', '#ff991a', 12) // North Waterfall-Side Orange Tree

  // Low shrubbery framing the wide clearings and outer gravel trail
  for (let i = 0; i < 640; i++) {
    const a = rnd(0, pi * 2)
    const r = rnd(4.5, 29.0)
    const x = cos(a) * r
    const z = sin(a) * r - 1.0
    if (
      (z > -22 && z < 26 && abs(x - river(z)) < width(z) + 0.8) ||
      distToPath(x, z) < 1.85 ||
      Math.hypot(x + 9.2, z + 7.4) < 3.2 ||
      Math.hypot(x + 7.4, z - 5.2) < 2.8 ||
      Math.hypot(x - 7.4, z - 7.2) < 3.0 ||
      Math.hypot(x - 9.6, z - 1.4) < 2.8 ||
      Math.hypot(x - 11.8, z + 17.6) < 4.2 ||
      Math.hypot(x - 13.8, z + 14.2) < 3.2 ||
      Math.hypot(x - 4.8, z + 10.8) < 2.2 ||
      distToPolyline(x, z, westBrookPoints) < 1.3 ||
      distToPolyline(x, z, eastBrookPoints) < 1.3 ||
      Math.hypot(x + 10.8, z + 1.2) < 2.6 ||
      Math.hypot(x - 7.8, z - 0.2) < 2.2 ||
      Math.hypot(x - 8.4, z + 2.6) < 2.2 ||
      Math.hypot(x + 4.8, z + 19.2) < 3.2 ||
      Math.hypot(x + 15.8, z + 14.5) < 4.0 ||
      Math.hypot(x - 18.2, z + 4.8) < 3.8 ||
      Math.hypot(x - 1.4, z - 7.4) < 2.6
    )
      continue
    const s = rnd(0.32, 1.08)
    if (rnd() < 0.84) bush(b, x, ground(x, z), z, s)
    else rock(b, x, ground(x, z), z, s)
  }
}

function detail(b: Batch) {
  for (let i = 0; i < 5800; i++) {
    const x = rnd(-24, 24),
      z = rnd(-22, 20)
    if (abs(x - river(z)) < width(z) + 0.14) continue
    if (distToPath(x, z) < 1.44) continue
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
  // Abundant wildflower patches across the expanded valley (never on the gravel trail!)
  for (let i = 0; i < 220; i++) {
    const x = rnd(-22, 22),
      z = rnd(-20, 19)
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
      const u = x + rnd(-0.72, 0.72),
        v = z + rnd(-0.72, 0.72)
      if (abs(u - river(v)) < width(v) + 0.28) continue
      if (distToPath(u, v) < 1.48) continue
      if (
        (u + 9.2) ** 2 + (v + 7.4) ** 2 < 2.2 ||
        (u - 7.4) ** 2 + (v - 7.2) ** 2 < 2.0
      )
        continue
      const y = ground(u, v) - 0.11,
        r = rnd(0.065, 0.14),
        p = y + rnd(0.22, 0.64)
      b.stick('#538323', [u, y, v], [u, p, v], 0.018, 0.012, 3)
      if (v < -3.0) b.ball(petal, [u, p, v], [r, r * 0.73, r])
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
    for (let i = 0; i < 30; i++) {
      const z = rnd(-16, 17),
        x = bank(z, s) - s * rnd(0.04, 0.46)
      if (
        Math.hypot(x + 7.4, z - 5.2) < 2.2 ||
        Math.hypot(x - 1.4, z - 7.4) < 1.8 ||
        abs(z - NORTH_BRIDGE_Z) < 2.0 ||
        abs(z - SOUTH_BRIDGE_Z) < 2.0
      )
        continue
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
  for (let i = 0; i < 160; i++) {
    const z = rnd(-18, 18),
      x = bank(z, pick(sides)) + rnd(-0.72, 0.72)
    if (ground(x, z) < 0.31 || distToPath(x, z) < 1.35) continue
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
  // === SQUIRRELS CLEARING (East meadow inside gravel loop) ===
  const stY = ground(7.4, 7.2) + 0.52
  stump(b, 7.4, stY, 7.2, 0.84)
  const logStart: XYZ = [5.4, ground(5.4, 8.4) + 0.16, 8.4]
  const logEnd: XYZ = [6.9, ground(6.9, 8.0) + 0.16, 8.0]
  b.stick('#7d4929', logStart, logEnd, 0.34, 0.31, 9)
  b.stick('#f0c276', logStart, [logStart[0] - 0.02, logStart[1], logStart[2] + 0.01], 0.26, 0.26, 9)
  b.stick('#f0c276', logEnd, [logEnd[0] + 0.02, logEnd[1], logEnd[2] - 0.01], 0.24, 0.24, 9)
  b.gem('#64ab3a', [6.15, (logStart[1] + logEnd[1]) * 0.5 + 0.28, 8.2], [0.42, 0.12, 0.24], [0, 0.15, 0], 0.35)
  acorn(b, 6.45, ground(6.45, 7.35) - 0.04, 7.35, 1.05, [0.3, 0.2, 0.5])
  acorn(b, 7.0, ground(7.0, 7.75) - 0.04, 7.75, 0.92, [-0.2, 0.8, 0.3])
  acorn(b, 8.25, ground(8.25, 7.65) - 0.04, 7.65, 0.96, [0.25, -0.5, 0.4])

  // === BEAVERS DAM & LODGE (West lagoon bank inside gravel loop) ===
  for (let i = 0; i < 4; i++) {
    const p: XYZ = [-8.2, 0.32 + i * 0.15, 3.65 + (i % 2) * 0.25]
    const q: XYZ = [-5.8, 0.16 + i * 0.14, 3.55 + (i - 1.5) * 0.28]
    b.stick(i % 2 === 0 ? '#814728' : '#6c3b22', p, q, 0.21, 0.19, 8)
    b.stick('#ffca7b', q, [q[0] + 0.025, q[1], q[2]], 0.15, 0.15, 8)
  }
  b.stick('#7a4528', [-7.8, 0.55, 4.4], [-6.2, 0.25, 3.15], 0.16, 0.15, 7)
  b.stick('#683920', [-7.3, 0.44, 3.15], [-6.0, 0.2, 4.25], 0.15, 0.14, 7)
  const lodgeY = ground(-9.4, 4.2)
  b.gem('#754328', [-9.4, lodgeY + 0.26, 4.2], [1.28, 0.92, 1.15], [0, 0.35, 0], 0.45)
  b.gem('#5c341f', [-9.35, lodgeY + 0.85, 4.15], [0.76, 0.42, 0.68], [0.1, 0.8, 0], 0.35)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3 + 0.2
    b.stick(
      '#945834',
      [-9.4 + cos(a) * 0.45, lodgeY + 0.55 + (i % 2) * 0.2, 4.2 + sin(a) * 0.45],
      [-9.4 + cos(a) * 1.35, lodgeY + 0.15, 4.2 + sin(a) * 1.25],
      0.06,
      0.045,
      6,
    )
  }
  const chewedY = ground(-8.5, 6.2)
  b.tube('#7a4629', [-8.5, chewedY + 0.22, 6.2], 0.22, 0.36, 0.58, 9)
  b.tube('#ffca7b', [-8.5, chewedY + 0.6, 6.2], 0.04, 0.22, 0.22, 9)

  // === BEARS CLEARING (NW meadow inside gravel loop) ===
  berryBush(b, -10.8, -7.2, 0.82, '#ec3a4c')
  berryBush(b, -7.6, -8.4, 0.72, '#ec3a4c')
  berryBush(b, -10.8, -0.4, 0.72, '#4a6cf7')
  berryBush(b, -10.2, 8.2, 0.76, '#ffae24')
  berryBush(b, -6.4, -10.6, 0.68, '#4a6cf7')
  berryBush(b, 8.8, 4.8, 0.68, '#ec3a4c')
  berryBush(b, 9.4, 7.6, 0.74, '#ffae24')
  berryBush(b, 6.8, 10.2, 0.7, '#4a6cf7')

  for (const [sx, sz] of [
    [-9.8, -5.6],
    [-10.4, 1.2],
    [-8.9, 7.2],
    [-7.4, -9.2],
    [-9.8, -9.0],
    [6.6, 2.8],
    [8.2, 6.1],
    [6.2, 9.6],
    [9.8, 0.4],
    [7.4, -10.2],
  ]) {
    strawberryPatch(b, sx, sz)
  }

  fruitBasket(b, -8.4, -3.2)
  fruitBasket(b, 5.4, -12.6)

  brookBankStones(b, westBrookPoints)
  brookBankStones(b, eastBrookPoints)

  // Golden honey pot in the bears' clearing
  const potY = ground(-8.4, -5.8)
  b.tube('#d88732', [-8.4, potY + 0.24, -5.8], 0.27, 0.32, 0.48, 10)
  b.tube('#f6be2e', [-8.4, potY + 0.49, -5.8], 0.3, 0.27, 0.12, 10)
  b.tube('#ffdb66', [-8.4, potY + 0.54, -5.8], 0.21, 0.25, 0.06, 10)

  // === BEES MEADOW (inside East gravel loop) ===
  // Supporting branch extending from tree at (8.2, 2.2) toward hive at (9.6, 3.6, 1.4)
  b.stick('#79401f', [8.2, 3.95, 2.2], [10.1, 4.12, 1.22], 0.21, 0.095)
  b.stick('#8c4f27', [9.6, 4.32, 1.4], [9.6, 4.0, 1.4], 0.058)
  for (let i = -2; i <= 2; i++) {
    const r = 0.62 - i * i * 0.064
    b.tube(
      i % 2 === 0 ? '#ec8e13' : '#ffb825',
      [9.6, 3.5 + i * 0.267, 1.4],
      r,
      r + 0.026,
      0.292,
      11,
    )
  }
  b.ball('#61291f', [9.44, 3.35, 1.96], [0.175, 0.182, 0.119], undefined, 1)
  const apiY = ground(9.8, 3.1)
  b.box('#e8c37c', [9.8, apiY + 0.42, 3.1], [0.84, 0.78, 0.74], [0, -0.45, 0])
  b.box('#d8a65a', [9.8, apiY + 0.12, 3.1], [0.92, 0.18, 0.82], [0, -0.45, 0])
  b.tube('#c95e3a', [9.8, apiY + 0.94, 3.1], 0.05, 0.68, 0.34, 4, [0, -0.45 + pi / 4, 0])
  b.box('#4b2c19', [9.64, apiY + 0.35, 3.44], [0.34, 0.1, 0.08], [0, -0.45, 0])

  // === UPPER VALLEY: CABIN GARDEN, PUMPKINS, STEPPING STONES & WOODEN PIER ===
  const fencePosts: [number, number][] = [
    [12.5, -14.7],
    [13.7, -14.7],
    [14.9, -14.7],
    [14.9, -13.5],
    [13.7, -13.5],
    [12.5, -13.5],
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
  for (const rz of [-13.85, -14.35]) {
    const ry = ground(13.7, rz)
    b.box('#784c2e', [13.7, ry + 0.06, rz], [1.95, 0.16, 0.34], [0, 0, 0])
  }
  for (const [px, pz, pr] of [
    [13.05, -13.9, 0.24],
    [13.65, -14.35, 0.29],
    [14.35, -13.85, 0.25],
    [14.25, -14.4, 0.21],
  ]) {
    const py = ground(px, pz)
    b.ball('#f27d21', [px, py + pr * 0.92, pz], [pr * 1.15, pr * 0.86, pr * 1.15], undefined, 1)
    b.stick('#4a7f2c', [px, py + pr * 1.55, pz], [px + 0.04, py + pr * 2.05, pz], 0.032, 0.02, 5)
  }
  for (const [lx, lz] of [
    [13.0, -14.35],
    [13.6, -13.85],
    [14.0, -14.1],
  ]) {
    const ly = ground(lx, lz)
    b.gem('#4da83a', [lx, ly + 0.18, lz], [0.24, 0.18, 0.24], undefined, 0.35)
    b.gem('#75c946', [lx + 0.08, ly + 0.24, lz + 0.04], [0.16, 0.14, 0.16], undefined, 0.3)
  }

  // Stepping-stone trail from NE gravel path up to cabin front steps (Bea stands on [11.56, -14.32])
  for (const [tx, tz, tr] of [
    [10.85, -13.7, 0.32],
    [11.56, -14.32, 0.36],
    [11.75, -15.05, 0.34],
  ]) {
    const ty = ground(tx, tz)
    b.gem('#c7c0ae', [tx, ty + 0.03, tz], [tr * 1.15, 0.09, tr * 0.95], [0, tx * 0.7, 0], 0.25)
  }

  // Cozy wooden pier jutting onto upper east riverbank
  const pierZ = -10.8
  for (let i = 0; i < 6; i++) {
    const px = 5.45 - i * 0.28
    b.box(i % 2 === 0 ? '#b07440' : '#9c6434', [px, 0.38, pierZ], [0.24, 0.08, 1.12])
  }
  for (const px of [5.35, 4.15]) {
    for (const dz of [-0.46, 0.46]) {
      b.tube('#6b3f24', [px, 0.22, pierZ + dz], 0.075, 0.085, 0.95, 7)
    }
  }
  b.tube('#7a4829', [4.05, 0.56, pierZ + 0.42], 0.09, 0.095, 0.34, 7)

  // === BIOME 1: GROTTA DEI CRISTALLI (x = -4.8, z = -19.2) ===
  const caveX = -4.8,
    caveZ = -19.2
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * pi
    const rx = caveX + cos(a) * 1.65
    const ry = 0.55 + sin(a) * 1.82
    const rz = caveZ - 0.15 + (i === 0 || i === 6 ? 0.35 : 0)
    rock(b, rx, ry, rz, 0.84, 0.78, i >= 2 && i <= 4)
  }
  b.gem('#2b2f3f', [caveX, 1.05, caveZ - 0.85], [1.55, 1.45, 0.75], undefined, 0.2)
  // Smooth wet stone otter slide leading toward waterfall pool
  b.box('#6b8599', [-4.05, 0.62, -18.35], [0.85, 0.18, 2.2], [0.46, 0.56, 0])
  b.box('#8db2c7', [-4.05, 0.68, -18.32], [0.64, 0.09, 2.15], [0.46, 0.56, 0])
  const crystalClusters: [number, number, number, string, number][] = [
    [-5.7, 0.58, -18.4, '#6df2ff', 1.15],
    [-4.8, 0.98, -18.8, '#b884ff', 1.28],
    [-3.75, 1.38, -18.9, '#e8ffff', 0.96],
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

  // === BIOME 2: ALTOPIANO DEI SOFFIONI — BUNNY BURROW (x = -16.4, z = -14.8) ===
  const burX = -16.4,
    burZ = -14.8
  const burY = ground(burX, burZ)
  b.gem('#6e8c3a', [burX, burY + 0.52, burZ - 0.15], [1.42, 0.95, 1.25], undefined, 0.35)
  b.gem('#80a840', [burX - 0.25, burY + 1.05, burZ - 0.25], [1.05, 0.48, 0.9], undefined, 0.25)
  b.ball('#2c1c16', [burX + 0.55, burY + 0.42, burZ + 0.65], [0.46, 0.48, 0.25], [0, 0.65, 0], 1)
  b.stick('#7d4b2a', [burX + 0.12, burY + 0.05, burZ + 0.92], [burX + 0.28, burY + 0.82, burZ + 0.85], 0.09, 0.08, 6)
  b.stick('#7d4b2a', [burX + 0.86, burY + 0.05, burZ + 0.36], [burX + 0.78, burY + 0.82, burZ + 0.45], 0.09, 0.08, 6)
  b.stick('#9a6239', [burX + 0.24, burY + 0.84, burZ + 0.88], [burX + 0.82, burY + 0.84, burZ + 0.42], 0.09, 0.09, 6)
  b.stick('#6c4024', [burX + 1.45, burY - 0.05, burZ + 1.1], [burX + 1.45, burY + 0.92, burZ + 1.1], 0.045, 0.04, 5)
  b.box('#c79254', [burX + 1.45, burY + 0.84, burZ + 1.14], [0.58, 0.22, 0.06], [0, 0.45, 0])
  for (const [kx, kz] of [
    [-14.8, -14.2],
    [-15.5, -13.5],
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

  // === BIOME 3: LAGUNA DELLE TARTARUGHE — SANDY ISLET (x = -3.2, z = 9.8) ===
  const islX = -3.2,
    islZ = 9.8
  b.ball('#ecd094', [islX, 0.02, islZ], [1.55, 0.34, 1.22], undefined, 2, 0.16)
  b.ball('#f5dfb0', [islX + 0.05, 0.12, islZ - 0.04], [1.26, 0.24, 0.96], undefined, 1, 0.12)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * pi * 2 + 0.3
    rock(b, islX + cos(a) * 1.38, 0.05, islZ + sin(a) * 1.05, 0.16 + (i % 3) * 0.04, 0.11, false)
  }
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
  // Slanted willow branch perch at (-2.3, 1.35, 9.55) for Kingfisher
  b.stick('#7a5030', [islX + 1.06, 0.18, islZ - 0.25], [-2.3, 1.35, 9.55], 0.075, 0.042, 6)
  b.stick('#654025', [-2.2, 0.95, 9.52], [-1.78, 1.24, 9.32], 0.036, 0.02, 5)
  b.ball('#78b842', [-1.75, 1.27, 9.3], [0.16, 0.08, 0.1], [0, 0.3, -0.3], 0)

  // === BIOME 4: TERRAZZA DEI GIRASOLI & LAVANDA (x ∈ [17.0, 20.4], z ∈ [-6.5, -2.5]) ===
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    const rx = 16.8 + t * 3.8
    const rz = -2.4 - sin(t * pi) * 0.65
    rock(b, rx, ground(rx, rz) + 0.04, rz, 0.32, 0.22, i % 2 === 0)
  }
  const sfCoords: [number, number, number][] = [
    [17.3, -5.8, 1.6],
    [18.1, -6.2, 1.75],
    [19.0, -5.9, 1.5],
    [19.9, -5.4, 1.68],
    [20.2, -4.4, 1.48],
    [19.5, -3.5, 1.32],
    [18.5, -3.2, 1.25],
    [17.6, -3.6, 1.36],
    [18.8, -4.8, 1.66],
    [17.2, -4.7, 1.42],
    [20.1, -3.2, 1.28],
  ]
  for (const [sx, sz, sh] of sfCoords) {
    const sy = ground(sx, sz)
    b.stick('#4b8c32', [sx, sy - 0.05, sz], [sx - 0.08, sy + sh, sz + 0.14], 0.045, 0.036, 5)
    b.ball('#5cb03a', [sx - 0.18, sy + sh * 0.45, sz + 0.04], [0.22, 0.06, 0.12], [0, 0.3, 0.35], 0)
    b.ball('#6cc242', [sx + 0.16, sy + sh * 0.6, sz - 0.02], [0.19, 0.055, 0.11], [0, -0.3, -0.35], 0)
    const fx = sx - 0.1,
      fy = sy + sh,
      fz = sz + 0.18
    b.ball('#4f2a18', [fx, fy, fz], [0.21, 0.21, 0.09], [0.18, -0.38, 0], 1)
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
  for (const [lx, lz] of [
    [17.3, -3.2],
    [18.2, -4.1],
    [19.1, -3.9],
    [19.7, -4.8],
    [17.9, -5.3],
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
    [6.6, 8.8],
    [-11.2, 2.2],
    [11.4, -0.6],
    [-6.6, -6.8],
    [9.4, 9.2],
    [-8.9, 8.4],
    [7.2, -3.6],
    [9.9, -15.6],
  ]) {
    if (distToPath(u, v) < 1.35) continue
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
  gravelPath(b)
  bridges(b)
  cabin(b)
  falls(b)
  woods(b)
  props(b, portrait)
  const main = b.mesh()
  detail(b)
  // Core lily pads for the frog family in the calm east lagoon
  lily(b, 1.4, 7.4, 0.98)
  lily(b, 0.4, 8.8, 0.72)
  lily(b, 2.2, 6.4, 0.68, true)
  lily(b, 1.0, 5.8, 0.66)
  for (const [x, z, r, f] of [
    [2.0, 8.4, 0.54, 1],
    [-0.4, 9.6, 0.46, 0],
    [-4.8, 7.4, 0.54, 1],
    [-5.6, 8.2, 0.4, 0],
    [1.8, -2.4, 0.44, 1],
    [-2.4, -1.6, 0.38, 0],
    [-3.8, 6.2, 0.4, 0],
    [1.6, 10.2, 0.48, 1],
    [0.2, 6.6, 0.42, 0],
    [2.4, 4.4, 0.46, 1],
  ])
    lily(b, x, z, r, !!f)
  const meadow = b.mesh()
  meadow.castShadow = false
  return [main, meadow]
}
