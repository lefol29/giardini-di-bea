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

export type ExtraAnimalKind =
  | 'lontra'
  | 'coniglio'
  | 'tartaruga'
  | 'martin'
  | 'riccio'
  | 'pulcino'
  | 'cavallo'
  | 'gatto'

function buildHorse(b: Batch, h: Batch, t: Batch, variant = 0) {
  const coat = variant === 0 ? '#faf9f5' : '#f4f1e8'
  const shadeCoat = variant === 0 ? '#efece4' : '#e8e3d6'
  const mane = variant === 0 ? '#ebe6dc' : '#ffffff'
  const muzzle = variant === 0 ? '#e3d3cc' : '#dfd0c8'
  const hoof = variant === 0 ? '#696c76' : '#777a84'
  const innerEar = '#f3b7c1'
  const maneSide = variant ? -1 : 1

  // 4 slender legs resting cleanly on y = 0
  for (const s of sides) {
    for (const zLeg of [0.42, -0.44]) {
      const lx = s * (zLeg > 0 ? 0.21 : 0.23)
      b.tube(hoof, [lx, 0.055, zLeg], 0.068, 0.078, 0.11, 7)
      b.tube(coat, [lx, 0.26, zLeg], 0.06, 0.07, 0.34, 7)
      b.ball(shadeCoat, [lx, 0.43, zLeg], [0.068, 0.068, 0.068], undefined, 1)
      b.tube(coat, [lx, 0.62, zLeg - (zLeg < 0 ? 0.03 : 0)], 0.088, 0.068, 0.38, 7)
    }
  }

  // Graceful rounded torso, chest & haunches
  b.ball(coat, [0, 0.88, 0.0], [0.36, 0.34, 0.68], undefined, 2, 0.2)
  b.ball(coat, [0, 0.9, 0.36], [0.34, 0.33, 0.34], undefined, 2, 0.18)
  b.ball(coat, [0, 0.93, -0.4], [0.35, 0.34, 0.36], undefined, 2, 0.18)

  // Forward-angled neck
  b.stick(coat, [0, 1.0, 0.4], [0, 1.5, 0.66], 0.24, 0.175, 8)
  b.ball(shadeCoat, [0, 1.06, 0.44], [0.22, 0.22, 0.22], undefined, 1)

  // 5 flowing mane tufts cascading along the neck ridge
  for (let i = 0; i < 5; i++) {
    const u = i / 4
    const my = 1.08 + u * 0.44
    const mz = 0.26 + u * 0.31
    b.ball(
      mane,
      [maneSide * (0.08 + (i % 2) * 0.025), my, mz],
      [0.095, 0.145, 0.115],
      [0.45, 0, maneSide * 0.32],
      1,
    )
  }

  // Head in local coords around neck top pivot [0, 1.50, 0.66]
  h.ball(coat, [0, 0.02, 0.04], [0.195, 0.2, 0.24], [0.2, 0, 0], 2, 0.16)
  h.tube(coat, [0, -0.05, 0.26], 0.105, 0.155, 0.36, 8, [pi / 2 + 0.34, 0, 0], 0.14)
  h.ball(muzzle, [0, -0.12, 0.41], [0.12, 0.11, 0.12], undefined, 2, 0.12)
  // Soft nostrils & gentle smile
  for (const s of sides) {
    h.ball('#5a4340', [s * 0.05, -0.09, 0.5], [0.02, 0.024, 0.016], undefined, 0)
    h.ball(blush, [s * 0.155, -0.04, 0.19], [0.048, 0.028, 0.02], [0, s * 0.48, 0], 0)
  }
  smile(h, 0, -0.165, 0.485, 0.055, 0.022, 0.01)
  // Expressive glossy dark eyes with crisp white catchlights
  eyes(h, 0.145, 0.06, 0.15, 0.052)
  // Forelock mane tuft between alert pointed ears
  h.ball(mane, [maneSide * 0.02, 0.19, 0.16], [0.085, 0.12, 0.1], [0.55, 0, maneSide * 0.2], 1)
  for (const s of sides) {
    h.tube(coat, [s * 0.12, 0.25, -0.02], 0.015, 0.058, 0.22, 5, [-0.14, 0, -s * 0.2])
    h.tube(innerEar, [s * 0.12, 0.24, 0.016], 0.008, 0.032, 0.14, 4, [-0.14, 0, -s * 0.2])
  }

  // Flowing snowy tail pivoting from rump [0, 1.04, -0.66]
  t.ball(mane, [0, -0.05, -0.07], [0.11, 0.14, 0.11], [0.45, 0, 0], 1)
  t.stick(mane, [0, -0.06, -0.08], [0, -0.34, -0.19], 0.095, 0.12, 7)
  t.ball(mane, [0, -0.45, -0.22], [0.12, 0.2, 0.11], [0.22, 0, 0], 1)
  t.tube(mane, [0, -0.62, -0.26], 0.02, 0.09, 0.22, 6, [pi + 0.18, 0, 0])

  return { headY: 1.5, headZ: 0.66, tailPos: [0, 1.04, -0.66] as XYZ }
}

function addWhiskers(h: Batch, zBase: number, yBase: number, col: string, len = 0.22, spread = 0.04) {
  for (const s of sides) {
    h.stick(col, [s * 0.1, yBase + 0.01, zBase], [s * (0.1 + len), yBase + spread, zBase - 0.04], 0.009, 0.006, 4)
    h.stick(col, [s * 0.1, yBase - 0.02, zBase], [s * (0.1 + len), yBase - spread * 0.8, zBase - 0.03], 0.009, 0.006, 4)
  }
}

function buildCat(b: Batch, h: Batch, t: Batch, variant = 0) {
  // variant 0 = Gigio (black/charcoal & white tuxedo, yellow-green eyes)
  // variant 1 = Loki (plump light silver-grey & cream tabby, super bright icy-blue eyes)
  // variant 2 = Eagle (fluffy brown/charcoal tabby & white rooftop guardian with grumpy smorfia)
  const isGigio = variant === 0
  const isLoki = variant === 1
  const mainCol = isGigio ? '#3b3d45' : isLoki ? '#c6bfb5' : '#362d27'
  const fluffCol = isGigio ? '#474a54' : isLoki ? '#8a837a' : '#6e553e'
  const warmCol = isLoki ? '#efe8d9' : '#8a6c4e'
  const whiteCol = isLoki ? '#efe8d9' : isGigio ? '#faf9f5' : '#f6f3ec'
  const noseCol = isGigio ? '#f293a6' : isLoki ? '#eb8f9a' : '#e099a3'
  const wScale = isLoki ? 1.12 : isGigio ? 1.0 : 1.08

  // Plump seated body resting cleanly on y = 0
  b.ball(mainCol, [0, 0.28, -0.04], [0.34 * wScale, 0.3, 0.34 * wScale], undefined, 2, 0.22)
  b.ball(whiteCol, [0, 0.27, 0.14], [0.24 * wScale, 0.24, 0.2 * wScale], undefined, 1, 0.16)
  // Extra tabby patches for Loki / fluffy haunches for Eagle
  if (isLoki) {
    for (const s of sides) {
      b.ball(fluffCol, [s * 0.28, 0.34, -0.08], [0.14, 0.12, 0.22], [0.2, 0, s * 0.35], 1)
      b.ball(fluffCol, [s * 0.2, 0.42, -0.2], [0.12, 0.08, 0.14], undefined, 0)
    }
    b.ball(warmCol, [0, 0.22, 0.22], [0.22, 0.17, 0.12], undefined, 1)
  } else if (!isGigio) {
    // Eagle's shaggy chestnut-brown fluff & big snow-white chest mane/ruff
    b.ball(fluffCol, [0, 0.38, -0.1], [0.38, 0.24, 0.32], undefined, 1, 0.26)
    b.ball(whiteCol, [0, 0.43, 0.16], [0.29, 0.19, 0.22], undefined, 1, 0.22)
    for (const s of sides) {
      b.ball(warmCol, [s * 0.33, 0.28, -0.06], [0.14, 0.18, 0.22], [0.15, 0, -s * 0.25], 1)
      b.ball(fluffCol, [s * 0.26, 0.47, 0.04], [0.13, 0.13, 0.16], [0, 0, -s * 0.35], 1)
    }
  } else {
    // Gigio crisp tuxedo white chest bib
    b.ball(whiteCol, [0, 0.43, 0.14], [0.2, 0.17, 0.16], undefined, 1)
  }

  // Front legs & rear haunches + cute paws resting on y = 0
  for (const s of sides) {
    const legCol = isGigio ? mainCol : isLoki ? mainCol : fluffCol
    b.tube(legCol, [s * 0.14, 0.18, 0.2], 0.072, 0.078, 0.28, 7)
    b.ball(isLoki ? mainCol : whiteCol, [s * 0.14, 0.055, 0.24], [0.088, 0.058, 0.105], undefined, 1)
    b.ball(isLoki ? mainCol : isGigio ? mainCol : fluffCol, [s * 0.27 * wScale, 0.14, -0.08], [0.15, 0.15, 0.18], undefined, 1)
    b.ball(isLoki ? warmCol : whiteCol, [s * 0.25 * wScale, 0.055, 0.06], [0.085, 0.055, 0.115], undefined, 1)
  }

  // Head in local coords around [0, 0.60, 0.14]
  h.ball(mainCol, [0, 0, 0], [0.29 * (isLoki ? 1.05 : isGigio ? 1.0 : 1.08), 0.245, 0.25], undefined, 2, 0.18)

  if (isGigio) {
    // Tuxedo white muzzle (inverted-V) + narrow vertical blaze between eyes
    h.ball(whiteCol, [0, -0.085, 0.18], [0.15, 0.105, 0.11], undefined, 2)
    h.box(whiteCol, [0, 0.025, 0.235], [0.075, 0.135, 0.045])
    h.ball(whiteCol, [0, -0.11, 0.205], [0.095, 0.055, 0.06], undefined, 1)
    // Ears with dusty-pink interior
    for (const s of sides) {
      h.tube(mainCol, [s * 0.17, 0.24, -0.02], 0.015, 0.088, 0.22, 5, [-0.08, 0, -s * 0.22])
      h.tube('#d99ca6', [s * 0.165, 0.23, 0.028], 0.008, 0.05, 0.14, 4, [-0.08, 0, -s * 0.22])
      // Bright yellow-green eyes
      h.ball('#c8d64b', [s * 0.115, 0.045, 0.215], [0.052, 0.052, 0.028], [0, s * 0.2, 0], 1)
      h.ball('#18191e', [s * 0.115, 0.045, 0.23], [0.028, 0.036, 0.022], [0, s * 0.2, 0], 1)
      h.ball('#ffffff', [s * 0.115 - 0.015, 0.062, 0.254], [0.014, 0.014, 0.01], undefined, 0)
    }
    h.ball(noseCol, [0, -0.032, 0.268], [0.038, 0.026, 0.022], undefined, 1)
    smile(h, -0.035, -0.08, 0.268, 0.036, 0.02, 0.009)
    smile(h, 0.035, -0.08, 0.268, 0.036, 0.02, 0.009)
    addWhiskers(h, 0.21, -0.06, '#faf9f5', 0.21, 0.038)
  } else if (isLoki) {
    // Soft cream cheeks & muzzle + 3 tiny dark tabby ticks on forehead
    h.ball(warmCol, [0, -0.075, 0.165], [0.175, 0.105, 0.11], undefined, 2)
    for (const s of sides) {
      h.ball(fluffCol, [s * 0.19, 0.02, 0.09], [0.11, 0.1, 0.12], undefined, 1)
    }
    for (const tx of [-0.055, 0, 0.055]) {
      h.box('#5c5753', [tx, 0.155, 0.175], [0.024, 0.09, 0.03], [0.35, 0, tx * 1.5])
    }
    // Pointed light-grey ears with dark charcoal tips & cream inner ear
    for (const s of sides) {
      h.tube(mainCol, [s * 0.18, 0.23, -0.02], 0.015, 0.088, 0.21, 5, [-0.08, 0, -s * 0.24])
      h.tube('#3c3938', [s * 0.2, 0.295, -0.03], 0.012, 0.04, 0.09, 5, [-0.08, 0, -s * 0.24])
      h.tube('#efe8d9', [s * 0.175, 0.22, 0.026], 0.008, 0.046, 0.13, 4, [-0.08, 0, -s * 0.24])
      // SUPER BRIGHT ICY-BLUE EYES (unmistakable occhi azzurrissimi!)
      h.ball('#2c282b', [s * 0.118, 0.045, 0.212], [0.068, 0.064, 0.028], [0, s * 0.2, 0], 1)
      h.ball('#54ccf7', [s * 0.118, 0.045, 0.224], [0.058, 0.056, 0.028], [0, s * 0.2, 0], 1)
      h.ball('#9beeff', [s * 0.118, 0.038, 0.235], [0.042, 0.04, 0.02], [0, s * 0.2, 0], 1)
      h.ball('#11161c', [s * 0.118, 0.045, 0.244], [0.024, 0.036, 0.018], [0, s * 0.2, 0], 1)
      h.ball('#ffffff', [s * 0.118 - 0.016, 0.066, 0.26], [0.017, 0.017, 0.012], undefined, 0)
    }
    h.ball(noseCol, [0, -0.032, 0.266], [0.036, 0.025, 0.022], undefined, 1)
    smile(h, -0.035, -0.08, 0.266, 0.036, 0.02, 0.009)
    smile(h, 0.035, -0.08, 0.266, 0.036, 0.02, 0.009)
    addWhiskers(h, 0.21, -0.06, '#f6f3ec', 0.21, 0.036)
  } else {
    // Eagle: extra-fluffy cheek ruffs, white inverted-V blaze & muzzle, airplane ears & GRUMPY SMORFIA!
    for (const s of sides) {
      h.ball(fluffCol, [s * 0.22, -0.05, 0.02], [0.145, 0.135, 0.135], [0, 0, -s * 0.22], 1)
      h.ball(warmCol, [s * 0.25, -0.09, 0.06], [0.095, 0.09, 0.1], undefined, 1)
    }
    h.ball(whiteCol, [0, -0.09, 0.175], [0.165, 0.11, 0.12], undefined, 2)
    h.box(whiteCol, [0, 0.015, 0.225], [0.082, 0.12, 0.05])
    // Airplane-angled guardian ears with cream interior fluff
    for (const s of sides) {
      h.tube('#3b312a', [s * 0.22, 0.2, -0.02], 0.018, 0.095, 0.24, 5, [-0.08, 0, -s * 0.38])
      h.tube('#f0e8da', [s * 0.21, 0.195, 0.03], 0.009, 0.05, 0.14, 4, [-0.08, 0, -s * 0.38])
      // Narrowed half-lidded squinting eyes + heavy slanted furrowed brow ridges
      h.ball('#4b4228', [s * 0.118, 0.032, 0.232], [0.056, 0.034, 0.026], [0, s * 0.18, 0], 1)
      h.ball('#1b1815', [s * 0.118, 0.028, 0.248], [0.03, 0.026, 0.022], [0, s * 0.18, 0], 1)
      h.ball('#ffffff', [s * 0.118 - 0.012, 0.036, 0.264], [0.012, 0.011, 0.008], undefined, 0)
      // Slanted angry/unimpressed brow tilted DOWN toward the nose
      h.box('#42352b', [s * 0.114, 0.072, 0.256], [0.142, 0.044, 0.044], [0.12, s * 0.15, s * 0.34])
    }
    // Subtle forehead furrow mark
    h.box('#2a211c', [0, 0.092, 0.252], [0.026, 0.068, 0.028])
    h.ball(noseCol, [0, -0.038, 0.292], [0.044, 0.029, 0.026], undefined, 1)
    // Signature asymmetrical grumpy smorfia placed clearly IN FRONT of muzzle (z=0.298..0.308)
    h.stick('#2a211c', [-0.092, -0.128, 0.294], [-0.008, -0.092, 0.308], 0.016, 0.015, 5)
    h.stick('#2a211c', [-0.008, -0.092, 0.308], [0.088, -0.112, 0.294], 0.015, 0.014, 5)
    addWhiskers(h, 0.24, -0.072, '#faf9f5', 0.27, 0.042)
  }

  // Tail in local coords around [0, 0.18, -0.30]
  if (isGigio) {
    t.stick(mainCol, [0, 0, 0], [0.0, 0.18, -0.26], 0.072, 0.062, 6)
    t.stick(mainCol, [0, 0.18, -0.26], [0.06, 0.36, -0.34], 0.062, 0.048, 6)
    t.ball(mainCol, [0.08, 0.39, -0.35], [0.055, 0.055, 0.055], undefined, 1)
  } else if (isLoki) {
    t.stick(mainCol, [0, 0, 0], [0.0, 0.1, -0.18], 0.08, 0.074, 6)
    t.stick(fluffCol, [0, 0.1, -0.18], [0.0, 0.2, -0.32], 0.074, 0.068, 6)
    t.stick(mainCol, [0, 0.2, -0.32], [0.0, 0.28, -0.44], 0.066, 0.058, 6)
    t.ball('#2b292c', [0, 0.31, -0.48], [0.062, 0.062, 0.068], undefined, 1)
  } else {
    // Extra-fluffy dark brown & chestnut plumed tail
    t.ball(fluffCol, [0, 0.1, -0.14], [0.115, 0.115, 0.14], [0.4, 0, 0], 1)
    t.ball(mainCol, [0, 0.22, -0.28], [0.125, 0.125, 0.16], [0.3, 0, 0], 1)
    t.ball(warmCol, [0, 0.36, -0.38], [0.105, 0.11, 0.14], [0.15, 0, 0], 1)
  }

  return { headY: 0.6, headZ: 0.14, tailPos: [0, 0.18, -0.3] as XYZ }
}

export function extraAnimal(kind: ExtraAnimalKind, variant = 0) {
  const root = new T.Group()
  const b = new Batch(),
    h = new Batch(),
    t = new Batch()
  let headY = 0.5
  let headZ = 0
  let tailPos: XYZ = [0, 0, 0]
  if (kind === 'lontra') headY = buildOtter(b, h, t)
  else if (kind === 'coniglio') headY = buildBunny(b, h, t, variant)
  else if (kind === 'tartaruga') headY = buildTurtle(b, h)
  else if (kind === 'martin') headY = buildKingfisher(b, h)
  else if (kind === 'pulcino') headY = buildChick(b, h, t, variant)
  else if (kind === 'cavallo') {
    const p = buildHorse(b, h, t, variant)
    headY = p.headY
    headZ = p.headZ
    tailPos = p.tailPos
  } else if (kind === 'gatto') {
    const p = buildCat(b, h, t, variant)
    headY = p.headY
    headZ = p.headZ
    tailPos = p.tailPos
  } else headY = buildHedgehog(b, h)

  const body = b.mesh(),
    head = h.mesh(),
    tail = t.vertex.length ? t.mesh() : new T.Group()
  head.position.set(0, headY, headZ)
  tail.position.set(...tailPos)
  root.add(body, head, tail)

  const wings: T.Mesh[] = []
  if (kind === 'martin') {
    for (const s of sides) {
      const wb = new Batch()
      wb.tri(
        [0, 0, 0.12],
        [s * 0.42, 0.05, 0.06],
        [s * 0.34, 0.0, -0.14],
        '#1598d8',
        '#28b8eb',
        '#0c689e',
      )
      wb.tri(
        [0, 0, 0.12],
        [s * 0.34, 0.0, -0.14],
        [0, -0.02, -0.1],
        '#1598d8',
        '#0c689e',
        '#0e7bb5',
      )
      const w = wb.mesh()
      w.position.set(s * 0.14, 0.28, -0.02)
      wings.push(w)
      root.add(w)
    }
  } else if (kind === 'pulcino') {
    const wingCol = variant === 0 ? '#f4c732' : '#23222b'
    for (const s of sides) {
      const wb = new Batch()
      wb.ball(wingCol, [s * 0.06, -0.02, -0.03], [0.065, 0.11, 0.15], [0.22, 0, s * 0.28], 1)
      const w = wb.mesh()
      w.position.set(s * 0.25, 0.31, -0.02)
      wings.push(w)
      root.add(w)
    }
  }
  return { root, head, tail, wings }
}

function buildOtter(b: Batch, h: Batch, t: Batch) {
  const fur = '#7c4d35'
  const belly = '#f5dfc4'
  // Sleek low-poly body
  b.ball(fur, [0, 0.36, -0.05], [0.42, 0.34, 0.68], [0.1, 0, 0], 2, 0.25)
  b.ball(belly, [0, 0.31, 0.12], [0.31, 0.25, 0.5], [0.1, 0, 0], 1)
  // Cute tiny paws
  for (const s of sides) {
    b.ball('#593424', [s * 0.28, 0.14, 0.36], [0.11, 0.08, 0.16], [0, s * 0.2, 0], 1)
    b.ball('#593424', [s * 0.31, 0.14, -0.34], [0.12, 0.08, 0.17], [0, -s * 0.2, 0], 1)
  }
  // Tapered swimming tail
  t.stick(fur, [0, 0.26, -0.58], [0, 0.18, -1.28], 0.2, 0.05, 7)
  // Round cute head + tiny ears + cream cheeks
  h.ball(fur, [0, 0, 0], [0.38, 0.33, 0.36], undefined, 2, 0.22)
  for (const s of sides) {
    h.ball(fur, [s * 0.32, 0.22, -0.04], [0.11, 0.11, 0.08], undefined, 1)
    h.ball(belly, [s * 0.18, -0.1, 0.25], [0.18, 0.14, 0.15], undefined, 1)
    h.ball(blush, [s * 0.28, -0.07, 0.28], [0.06, 0.032, 0.02], [0, s * 0.45, 0], 0)
  }
  eyes(h, 0.17, 0.06, 0.3, 0.058)
  h.ball(black, [0, -0.03, 0.38], [0.075, 0.05, 0.05], undefined, 1)
  smile(h, 0, -0.12, 0.37, 0.085, 0.035, 0.012)
  return 0.62
}

function buildBunny(b: Batch, h: Batch, t: Batch, variant = 0) {
  const fur = variant === 0 ? '#e8caa6' : '#eae4dc'
  const innerEar = '#f7a6b4'
  // Plump seated body
  b.ball(fur, [0, 0.36, -0.04], [0.42, 0.42, 0.45], undefined, 2, 0.22)
  b.ball('#fff8ee', [0, 0.34, 0.2], [0.29, 0.3, 0.22], undefined, 1)
  for (const s of sides) {
    b.ball(fur, [s * 0.27, 0.11, 0.26], [0.13, 0.085, 0.19], [0, s * 0.2, 0], 1)
    b.ball(fur, [s * 0.24, 0.28, 0.24], [0.1, 0.1, 0.12], undefined, 1)
  }
  // Fluffy white pom-pom tail
  t.ball('#fffdf8', [0, 0.26, -0.46], [0.18, 0.18, 0.18], undefined, 1)
  // Head + tall ears
  h.ball(fur, [0, 0, 0], [0.36, 0.33, 0.34], undefined, 2, 0.18)
  for (const s of sides) {
    const tilt = variant === 0 ? -s * 0.16 : -s * 0.28
    h.ball(fur, [s * 0.16, 0.49, -0.04], [0.1, 0.33, 0.068], [0.1, 0, tilt], 1)
    h.ball(innerEar, [s * 0.16, 0.48, 0.015], [0.058, 0.24, 0.032], [0.1, 0, tilt], 1)
    h.ball(blush, [s * 0.26, -0.08, 0.25], [0.065, 0.038, 0.022], [0, s * 0.42, 0], 0)
  }
  eyes(h, 0.165, 0.04, 0.29, 0.058)
  h.ball(innerEar, [0, -0.03, 0.345], [0.055, 0.042, 0.038], undefined, 1)
  smile(h, 0, -0.1, 0.335, 0.075, 0.03, 0.01)
  return 0.78
}

function buildTurtle(b: Batch, h: Batch) {
  const shell = '#447d3b'
  const ridge = '#6db048'
  const rim = '#d9ba73'
  const skin = '#8cc44b'
  // Domed emerald-olive shell
  b.ball(rim, [0, 0.16, 0], [0.5, 0.12, 0.58], undefined, 1)
  b.ball(shell, [0, 0.28, -0.02], [0.46, 0.29, 0.54], undefined, 1, 0.28)
  // Lighter geometric scutes on top
  b.ball(ridge, [0, 0.51, -0.02], [0.22, 0.1, 0.26], undefined, 0)
  for (const s of sides) {
    b.ball(ridge, [s * 0.22, 0.41, 0.16], [0.14, 0.08, 0.14], [0.2, 0, -s * 0.4], 0)
    b.ball(ridge, [s * 0.22, 0.41, -0.2], [0.14, 0.08, 0.14], [-0.2, 0, -s * 0.4], 0)
    // 4 cute paddler legs
    b.ball(skin, [s * 0.43, 0.1, 0.28], [0.15, 0.075, 0.11], [0, -s * 0.45, 0], 1)
    b.ball(skin, [s * 0.42, 0.1, -0.28], [0.14, 0.075, 0.11], [0, s * 0.45, 0], 1)
  }
  b.ball(skin, [0, 0.1, -0.58], [0.06, 0.05, 0.12], undefined, 0)
  // Cute rounded head reaching forward
  h.ball(skin, [0, 0, 0.62], [0.21, 0.19, 0.24], undefined, 2)
  eyes(h, 0.11, 0.05, 0.78, 0.052)
  for (const s of sides) {
    h.ball(blush, [s * 0.15, -0.04, 0.76], [0.042, 0.025, 0.02], [0, s * 0.4, 0], 0)
  }
  smile(h, 0, -0.06, 0.85, 0.075, 0.028, 0.01)
  return 0.24
}

function buildKingfisher(b: Batch, h: Batch) {
  const cobalt = '#1598d8'
  const aqua = '#28b8eb'
  const orange = '#f47c24'
  // Plump sleek turquoise body + fiery orange chest
  b.ball(cobalt, [0, 0.22, -0.04], [0.22, 0.22, 0.3], [0.15, 0, 0], 2, 0.22)
  b.ball(orange, [0, 0.19, 0.11], [0.18, 0.17, 0.18], undefined, 1)
  b.box(cobalt, [0, 0.18, -0.34], [0.12, 0.045, 0.24], [0.22, 0, 0])
  // Head + crest + cream cheek patch + long sleek dark beak
  h.ball(aqua, [0, 0, 0.06], [0.19, 0.18, 0.21], undefined, 2)
  h.ball(cobalt, [0, 0.12, -0.04], [0.12, 0.1, 0.18], [0.35, 0, 0], 1)
  for (const s of sides) {
    h.ball('#fff4db', [s * 0.13, -0.05, 0.12], [0.06, 0.05, 0.08], undefined, 0)
    h.ball('#1d1219', [s * 0.115, 0.04, 0.21], [0.036, 0.036, 0.03], undefined, 1)
  }
  h.tube('#2e3342', [0, -0.01, 0.42], 0.01, 0.045, 0.38, 6, [pi / 2, 0, 0])
  return 0.42
}

function buildHedgehog(b: Batch, h: Batch) {
  const quills = '#694026'
  const tip = '#d9b686'
  const cream = '#f6dfb8'
  // Plump cream belly + spiky chestnut dome
  b.ball(cream, [0, 0.23, 0.08], [0.34, 0.24, 0.4], undefined, 1)
  b.ball(quills, [0, 0.31, -0.06], [0.41, 0.34, 0.44], undefined, 1, 0.25)
  // Low-poly angled spine cones on the back
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * pi * 2
    const r = 0.26 + (i % 2) * 0.1
    const sx = cos(a) * r * 0.85
    const sz = -0.06 + sin(a) * r * 0.9
    const sy = 0.56 - (i % 2) * 0.08
    b.tube(
      i % 2 === 0 ? tip : '#9e6c45',
      [sx, sy, sz],
      0.012,
      0.065,
      0.22,
      5,
      [-0.45 + sin(a) * 0.4, 0, -cos(a) * 0.45],
    )
  }
  for (const s of sides) {
    b.ball('#593424', [s * 0.22, 0.07, 0.26], [0.08, 0.06, 0.1], undefined, 0)
    b.ball('#593424', [s * 0.24, 0.07, -0.22], [0.08, 0.06, 0.1], undefined, 0)
  }
  // Cute cone-snout face
  h.ball(cream, [0, 0, 0.38], [0.22, 0.19, 0.25], undefined, 2)
  h.ball(quills, [0, 0.12, 0.3], [0.16, 0.12, 0.16], undefined, 1)
  for (const s of sides) {
    h.ball(cream, [s * 0.19, 0.11, 0.28], [0.065, 0.07, 0.04], undefined, 0)
    h.ball(blush, [s * 0.18, -0.04, 0.52], [0.05, 0.03, 0.02], [0, s * 0.45, 0], 0)
  }
  eyes(h, 0.115, 0.04, 0.55, 0.044)
  h.ball(black, [0, -0.01, 0.63], [0.055, 0.042, 0.042], undefined, 1)
  smile(h, 0, -0.08, 0.59, 0.065, 0.025, 0.01)
  return 0.22
}

function buildChick(b: Batch, h: Batch, t: Batch, variant = 0) {
  const blonde = variant === 0
  const bodyCol = blonde ? '#ffe052' : '#363544'
  const bellyCol = blonde ? '#fff5bd' : '#525064'
  const tailCol = blonde ? '#f4c732' : '#2c2b38'
  const tuftMain = blonde ? '#ffea75' : '#474558'
  const tuftSide = blonde ? '#f7cb3e' : '#363544'
  const beakTop = blonde ? '#ff8c1a' : '#ff9422'
  const beakBot = blonde ? '#e86f12' : '#e57214'
  const footCol = '#f0821d'

  // Cute legs & splayed three-toe orange feet resting on y = 0
  for (const s of sides) {
    const fx = s * 0.11
    b.stick(footCol, [fx, 0.15, 0.0], [fx, 0.035, 0.02], 0.032, 0.028, 5)
    b.stick(footCol, [fx, 0.035, 0.02], [fx, 0.025, 0.14], 0.024, 0.014, 4)
    b.stick(footCol, [fx, 0.035, 0.02], [fx - 0.055, 0.025, 0.12], 0.022, 0.013, 4)
    b.stick(footCol, [fx, 0.035, 0.02], [fx + 0.055, 0.025, 0.12], 0.022, 0.013, 4)
    b.ball(footCol, [fx, 0.028, -0.04], [0.028, 0.02, 0.045], undefined, 0)
  }

  // Plump round fluffy chick body & lighter belly
  b.ball(bodyCol, [0, 0.3, -0.02], [0.28, 0.25, 0.31], undefined, 2, 0.22)
  b.ball(bellyCol, [0, 0.28, 0.14], [0.2, 0.18, 0.17], undefined, 1)

  // Cute fluffy rear tail tuft
  t.ball(tailCol, [0, 0.32, -0.31], [0.11, 0.095, 0.11], [-0.4, 0, 0], 1)
  t.tube(tailCol, [0, 0.38, -0.36], 0.015, 0.065, 0.14, 5, [-0.95, 0, 0])

  // Head + adorable 2-feather tuft on top
  h.ball(bodyCol, [0, 0, 0.05], [0.24, 0.22, 0.24], undefined, 2, 0.16)
  h.tube(tuftMain, [0, 0.23, 0.03], 0.015, 0.062, 0.16, 5, [-0.18, 0, 0.12])
  h.tube(tuftSide, [0.04, 0.21, -0.03], 0.012, 0.052, 0.13, 5, [-0.42, 0, -0.25])

  // Cute pointed low-poly orange beak
  h.tube(beakTop, [0, -0.02, 0.29], 0.012, 0.058, 0.13, 5, [pi / 2 + 0.08, 0, 0])
  h.tube(beakBot, [0, -0.05, 0.26], 0.01, 0.042, 0.095, 5, [pi / 2 + 0.28, 0, 0])

  // Expressive sparkling eyes + rosy blush cheeks
  for (const s of sides) {
    h.ball(blush, [s * 0.165, -0.03, 0.19], [0.046, 0.026, 0.022], [0, s * 0.48, 0], 0)
    if (blonde) {
      // Bright emerald-green iris rim for blonde Bea
      h.ball('#2ea355', [s * 0.115, 0.04, 0.205], [0.062, 0.062, 0.034], [0, s * 0.22, 0], 1)
      h.ball('#18211b', [s * 0.115, 0.04, 0.218], [0.041, 0.042, 0.028], [0, s * 0.22, 0], 1)
      h.ball('#ffffff', [s * 0.115 - 0.015, 0.06, 0.246], [0.018, 0.018, 0.013], undefined, 0)
    } else {
      // Glossy dark eyes with bold white catchlights so Leo reads warmly against black plumage
      h.ball('#111016', [s * 0.115, 0.04, 0.212], [0.052, 0.052, 0.036], [0, s * 0.22, 0], 1)
      h.ball('#ffffff', [s * 0.115 - 0.015, 0.062, 0.246], [0.022, 0.022, 0.014], undefined, 1)
      h.ball('#ffffff', [s * 0.115 + 0.017, 0.022, 0.243], [0.011, 0.011, 0.008], undefined, 0)
    }
  }
  return 0.58
}


