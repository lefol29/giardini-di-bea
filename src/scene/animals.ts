import * as T from 'three'
import { Batch, type XYZ, pi, sin, cos } from './model'

import type { Species } from '../guide'
export const faceHeight = {
  orso: 1.55,
  castoro: 1.29,
  scoiattolo: 1.39,
  ape: 0,
  rana: 0.81,
  pesce: 0,
}
const black = '#261922',
  milk = '#ffedcd',
  blush = '#fb8871',
  gold = '#ffb52e'
export const sides = [-1, 1]
function eyes(b: Batch, x: number, y: number, z: number, r = 0.09) {
  for (const s of sides) {
    b.ball('#1d1219', [s * x, y, z], [r, 0.99 * r, 0.74 * r], [0, s * 0.18, 0], 2)
    b.ball(
      '#ffffff',
      [s * x - r * 0.23, y + r * 0.37, z + r * 0.64],
      [r * 0.28, r * 0.28, r * 0.2],
      undefined,
      1,
    )
  }
}
function smile(b: Batch, x: number, y: number, z: number, w: number, h: number, t = 0.014) {
  for (let i = 0; i < 6; i++) {
    const p = (j: number): XYZ => [
      x + w * (j / 3 - 1),
      y - h * sin((j * pi) / 6),
      z - (j / 3 - 1) ** 2 * w * 0.14,
    ]
    b.stick(black, p(i), p(i + 1), t, t)
  }
}
function mammal(id: Species, b: Batch, h: Batch, tail: Batch, variant = 0) {
  const bear = id === 'orso',
    sq = id === 'scoiattolo'
  const fur = bear
    ? variant === 1
      ? '#b36236'
      : '#995232'
    : sq
      ? variant === 1
        ? '#f57e2c'
        : '#ef6a25'
      : variant === 1
        ? '#8f4420'
        : '#a65124'
  const dark = bear ? '#66341f' : sq ? '#94371f' : '#693325'
  const tan = bear ? '#ffcd90' : sq ? '#ffe3b2' : '#ffb96a'
  const y = faceHeight[id]
  const x = bear ? 0.83 : sq ? 0.64 : 0.76
  // Belly, seated feet and toe beans.
  b.ball(fur, [0, y * 0.5, 0], [x * 0.89, y * 0.56, x * 0.8], undefined, 3, 0.32)
  b.ball(
    bear ? (variant === 1 ? '#e59960' : '#d98953') : tan,
    [0, y * 0.47, x * 0.42],
    [x * 0.67, y * 0.44, x * 0.46],
    undefined,
    2,
  )
  for (const s of sides) {
    const foot = x * 0.35
    b.ball(
      fur,
      [s * x * 0.66, foot * 0.87, x * 0.51],
      [foot, foot * 1.1, foot * 1.24],
      [0.24, 0, -s * 0.2],
      2,
    )
    b.ball(
      dark,
      [s * x * 0.67, foot * 0.87, x * 0.51 + foot * 1.1],
      [foot * 0.62, foot * 0.6, 0.045],
      [0.24, 0, -s * 0.2],
      1,
    )
    if (bear)
      for (const j of [-1, 0, 1])
        b.ball(
          '#693a2d',
          [s * x * 0.66 + j * 0.093, 0.405, 0.702 - j * j * 0.044],
          [0.039, 0.05, 0.032],
          undefined,
          1,
        )
    const arm: XYZ = [s * x * (sq ? 0.61 : 0.79), y * 0.48, x * 0.43]
    b.ball(
      fur,
      arm,
      [x * 0.26, y * 0.24, x * 0.27],
      [sq ? -1.26 : -0.53, s * -0.2, s * (sq ? -0.65 : -0.29)],
      2,
    )
  }
  if (sq) {
    // Curled plume, the tip turns back on itself.
    tail.ball('#d9531a', [0.64, 0.8, -0.52], [0.45, 0.9, 0.42], [0.25, 0, -0.55], 2, 0.4)
    tail.ball(fur, [1, 1.43, -0.56], [0.51, 0.59, 0.48], [0.2, 0, 0.2], 2)
    tail.ball('#ffae52', [0.85, 1.68, -0.52], [0.42, 0.37, 0.45], [0.2, 0, 0.4], 2)
    tail.ball(milk, [0.68, 1.66, -0.48], [0.23, 0.31, 0.36], undefined, 1)
    b.ball('#a94b18', [0, 0.69, 0.66], [0.205, 0.265, 0.215], undefined, 2)
    b.ball('#643024', [0, 0.845, 0.67], [0.25, 0.134, 0.25], undefined, 1)
    b.stick(dark, [0, 0.9, 0.68], [0.08, 1.05, 0.68], 0.04)
    for (const s of sides) b.ball(fur, [s * 0.22, 0.68, 0.69], [0.105, 0.113, 0.11], undefined, 2)
  } else if (!bear) {
    tail.ball('#5f3030', [-0.88, 0.16, -0.25], [0.85, 0.13, 0.36], [0, -0.32, -0.05], 2)
    for (let i = 0; i < 5; i++)
      tail.stick(
        '#462327',
        [-0.84 - i * 0.13, 0.28, -0.43 - i * 0.04],
        [-1 - i * 0.13, 0.28, -0.03 - i * 0.04],
        0.012,
      )
  } else {
    tail.ball(fur, [-0.62, 0.49, -0.41], [0.26, 0.27, 0.25], undefined, 1)
  }
  // Ears, cheeks, muzzle.
  h.ball(fur, [0, 0, 0], [x, x * 0.86, x * 0.82], undefined, 3, 0.23)
  for (const s of sides) {
    const ear: XYZ = [s * x * 0.71, x * 0.63, 0]
    h.ball(fur, ear, [x * 0.31, x * (sq ? 0.59 : 0.31), x * 0.215], [0, 0, -s * 0.3], 2)
    h.ball(
      bear ? '#593026' : '#7e351d',
      [ear[0], ear[1], x * 0.133],
      [x * 0.2, x * (sq ? 0.383 : 0.2), x * 0.103],
      [0, 0, -s * 0.3],
      2,
    )
    if (sq) h.stick(fur, [s * 0.53, 0.63, 0], [s * 0.65, 0.877, -0.02], 0.11, 0.005)
    if (!bear)
      h.ball(
        sq ? milk : fur,
        [s * x * 0.53, -x * 0.28, x * 0.33],
        [x * 0.47, x * 0.4, x * 0.43],
        [0, 0, s * 0.14],
        2,
      )
    if (bear)
      h.ball(dark, [s * 0.37, 0.24, 0.509], [0.102, 0.034, 0.032], [0, s * 0.28, s * -0.14], 1)
    h.ball(
      blush,
      [s * x * 0.65, -x * 0.195, x * (sq ? 0.749 : bear ? 0.61 : 0.751)],
      [0.092, 0.048, 0.024],
      [0, s * 0.41, 0],
      1,
    )
  }
  if (!bear)
    for (const s of sides)
      h.ball(fur, [0.045 * s, x * 0.803, 0.06], [0.093, 0.165, 0.089], [0.05, 0, -0.54 * s], 1)
  eyes(h, x * 0.446, x * 0.029, x * 0.73, x * 0.112)
  h.ball(tan, [0, -x * 0.21, x * 0.764], [x * 0.434, x * 0.35, x * 0.226], undefined, 2)
  if (!bear) {
    for (const s of sides) {
      h.box(
        '#fffaf0',
        [s * 0.087, -x * 0.545, x * 0.921],
        [0.146, sq ? 0.127 : 0.21, 0.106],
        [0.06, 0, s * 0.02],
      )
      h.ball(
        tan,
        [s * x * 0.18, -x * 0.276, x * 0.807],
        [x * 0.28, x * 0.235, x * 0.196],
        undefined,
        2,
      )
    }
  }
  h.ball(black, [0, -x * 0.09, x * 0.966], [x * 0.181, x * 0.126, x * 0.12], undefined, 2)
  h.ball('#765048', [-x * 0.055, -x * 0.036, x * 1.07], [x * 0.046, x * 0.022, 0.012], undefined, 1)
  h.stick(black, [0, -x * 0.1, x * 0.989], [0, -x * 0.3, x * 0.989], 0.017)
  for (const s of sides) smile(h, s * x * 0.105, -x * 0.298, x * 0.999, x * 0.109, x * 0.063)
}

function frog(b: Batch, h: Batch, variant = 0) {
  const green = variant === 1 ? '#86cc3d' : '#78bc32',
    lime = variant === 1 ? '#a7e24e' : '#9cd946'
  b.ball(green, [0, 0.4, 0], [0.57, 0.42, 0.49], undefined, 2)
  b.ball('#fff6a3', [0, 0.365, 0.255], [0.47, 0.37, 0.33], undefined, 2)
  for (const s of sides) {
    b.ball(green, [s * 0.507, 0.252, 0], [0.31, 0.24, 0.34], [0, 0, s * 0.48], 2)
    b.ball(lime, [s * 0.335, 0.245, 0.391], [0.137, 0.25, 0.114], [-0.65, 0, s * 0.115], 1)
    for (let j = -1; j < 2; j++) {
      b.ball(lime, [s * 0.35 + j * 0.111, 0.089, 0.568], [0.073, 0.052, 0.151], [0, j * 0.36, 0], 1)
    }
    h.ball(lime, [s * 0.401, 0.286, 0], [0.281, 0.305, 0.274], undefined, 2)
    h.ball('#fff8d5', [s * 0.401, 0.306, 0.138], [0.218, 0.238, 0.174], undefined, 2)
  }
  h.ball(lime, [0, -0.023, 0], [0.771, 0.394, 0.594], undefined, 3)
  eyes(h, 0.393, 0.314, 0.298, 0.142)
  for (const s of sides)
    h.ball(blush, [s * 0.483, -0.066, 0.457], [0.122, 0.068, 0.039], [0, s * 0.51, 0], 1)
  smile(h, 0, -0.073, 0.588, 0.259, 0.085, 0.021)
  for (const s of sides) h.ball('#528334', [s * 0.078, 0.033, 0.591], [0.02, 0.024, 0.016])
}

function bee(b: Batch, h: Batch) {
  const dark = '#482329'
  b.ball(gold, [0, 0, -0.28], [0.51, 0.5, 0.75], undefined, 3)
  for (const z of [-0.24, -0.63])
    b.tube(dark, [0, 0, z], z < -0.4 ? 0.489 : 0.514, z < -0.4 ? 0.42 : 0.501, 0.151, 16, [
      pi / 2,
      0,
      0,
    ])
  b.stick(dark, [0, 0, -0.89], [0, 0.02, -1.23], 0.147, 0.003)
  h.ball('#ffbf21', [0, 0, 0.27], [0.57, 0.53, 0.49], undefined, 3)
  for (const s of sides) {
    h.stick(dark, [s * 0.173, 0.41, 0.327], [s * 0.335, 0.724, 0.357], 0.022)
    h.ball(dark, [s * 0.341, 0.73, 0.361], [0.078, 0.078, 0.078], undefined, 1)
    h.ball('#ff7528', [s * 0.371, -0.118, 0.634], [0.092, 0.059, 0.03], [0, s * 0.54, 0], 1)
    for (let j = 0; j < 2; j++)
      b.ball(dark, [s * 0.26, -0.406, -j * 0.378], [0.075, 0.143, 0.078], [0, 0, s * 0.37], 1)
  }
  eyes(h, 0.243, 0.04, 0.715, 0.073)
  smile(h, 0, -0.082, 0.76, 0.101, 0.05)
}
function fish(b: Batch, h: Batch, t: Batch, variant = 0) {
  const fin =
    variant === 1 ? '#ff6633' : variant === 2 ? '#ffca4b' : variant === 3 ? '#ffd159' : '#ef4822'
  const bodyColor =
    variant === 1 ? '#ffb024' : variant === 2 ? '#f04c34' : variant === 3 ? '#3bb5c4' : '#ff7822'
  const headColor =
    variant === 1 ? '#ffba33' : variant === 2 ? '#f55d42' : variant === 3 ? '#4dc4d1' : '#ff831d'
  b.ball(bodyColor, [0, 0, -0.08], [0.416, 0.47, 0.833], undefined, 3)
  b.ball('#ffedbf', [0, -0.184, -0.038], [0.372, 0.328, 0.724], undefined, 2)
  b.ball(fin, [0, 0.383, -0.21], [0.086, 0.266, 0.32], [-0.42, 0, 0], 1)
  for (const s of sides) {
    b.ball(fin, [s * 0.438, -0.055, -0.015], [0.31, 0.077, 0.155], [0, s * 0.59, 0], 1)
    t.ball(fin, [0, s * 0.186, -0.95], [0.102, 0.387, 0.211], [-s * 0.81, 0, 0], 1)
  }
  h.ball(headColor, [0, 0.04, 0.293], [0.43, 0.46, 0.47], undefined, 2)
  h.ball('#fff0c7', [0, -0.112, 0.377], [0.369, 0.348, 0.398], undefined, 2)
  eyes(h, 0.324, 0.08, 0.546, 0.094)
  for (const s of sides)
    h.ball('#ff8870', [s * 0.32, -0.06, 0.586], [0.084, 0.044, 0.023], [0, s * 0.68, 0], 1)
  smile(h, 0, -0.105, 0.778, 0.13, 0.053, 0.02)
}
export function animal(id: Species, variant = 0) {
  const root = new T.Group()
  const b = new Batch(),
    h = new Batch(),
    t = new Batch()
  if (id === 'ape') bee(b, h)
  else if (id === 'rana') frog(b, h, variant)
  else if (id === 'pesce') fish(b, h, t, variant)
  else mammal(id, b, h, t, variant)
  const body = b.mesh(),
    head = h.mesh(),
    tail = t.vertex.length ? t.mesh() : new T.Group()
  head.position.y = faceHeight[id]
  root.add(body, head, tail)
  const wings: T.Mesh[] = []
  if (id === 'ape')
    for (const s of sides) {
      const a = new Batch()
      a.ball('#fffefa', [s * 0.366, 0.327, -0.02], [0.49, 0.243, 0.104], [-0.09, 0, s * 0.76], 2)
      a.ball('#d1f6ff', [s * 0.321, 0.15, -0.264], [0.371, 0.168, 0.085], [-0.75, 0, s * 0.52], 2)
      const w = a.mesh()
      w.position.set(s * 0.23, 0.293, -0.266)
      wings.push(w)
      root.add(w)
    }
  return { root, head, tail, wings }
}
