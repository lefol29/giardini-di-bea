import * as T from 'three'
import { clamp } from './model'

export const NORTH_BRIDGE_X = 2.55
export const NORTH_BRIDGE_Z = -14.5
export const NORTH_BRIDGE_HALF = 3.45

export const SOUTH_BRIDGE_X = 0.16
export const SOUTH_BRIDGE_Z = 15.0
export const SOUTH_BRIDGE_HALF = 3.95

export const PATH_HALF_WIDTH = 1.08

// 15 clockwise closed oval waypoints spanning x in [-14.2, +15.2], z in [-15.4, +15.0] (~96 units).
export const ovalWaypoints: [number, number][] = [
  [0.16, 15.0], // 0: South Bridge center
  [-5.4, 14.6], // 1: SW bridge landing
  [-9.6, 11.4], // 2: Laguna delle tartarughe overlook
  [-12.2, 5.8], // 3: Diga dei castori trail
  [-13.8, -0.5], // 4: Mulino delle mele
  [-14.2, -7.2], // 5: Radura degli orsi
  [-12.0, -13.6], // 6: Altopiano dei soffioni
  [-5.4, -15.4], // 7: Grotta dei cristalli & cascata rim
  [2.55, -14.5], // 8: North Bridge center
  [9.6, -13.6], // 9: La Baita, Leo & Bea
  [14.4, -8.2], // 10: Colle del ciliegio
  [15.2, -1.8], // 11: Terrazza dei girasoli
  [12.8, 4.4], // 12: Prato delle api & fontana bambù
  [10.4, 10.0], // 13: Sottobosco degli scoiattoli
  [6.2, 14.2], // 14: Ninfee delle rane overlook
]

export const ovalCurve = new T.CatmullRomCurve3(
  ovalWaypoints.map(([x, z]) => new T.Vector3(x, 0, z)),
  true,
  'centripetal',
  0.5,
)

export const OVAL_LENGTH = ovalCurve.getLength()
export const OVAL_SAMPLE_COUNT = 260
export const ovalSamples: { x: number; z: number }[] = ovalCurve
  .getSpacedPoints(OVAL_SAMPLE_COUNT)
  .slice(0, OVAL_SAMPLE_COUNT)
  .map((p) => ({ x: p.x, z: p.z }))

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function northBridgeArch(x: number) {
  const dx = clamp(x - NORTH_BRIDGE_X, -NORTH_BRIDGE_HALF, NORTH_BRIDGE_HALF)
  return 1.22 - 0.042 * dx * dx
}

export function southBridgeArch(x: number) {
  const dx = clamp(x - SOUTH_BRIDGE_X, -SOUTH_BRIDGE_HALF, SOUTH_BRIDGE_HALF)
  return 1.26 - 0.036 * dx * dx
}

export function isOnNorthBridge(x: number, z: number) {
  return Math.abs(z - NORTH_BRIDGE_Z) < 1.35 && Math.abs(x - NORTH_BRIDGE_X) < NORTH_BRIDGE_HALF
}

export function isOnSouthBridge(x: number, z: number) {
  return Math.abs(z - SOUTH_BRIDGE_Z) < 1.35 && Math.abs(x - SOUTH_BRIDGE_X) < SOUTH_BRIDGE_HALF
}

export function distToPath(x: number, z: number): number {
  let minD2 = Infinity
  for (let i = 0; i < OVAL_SAMPLE_COUNT; i++) {
    const s = ovalSamples[i]
    const dx = x - s.x
    const dz = z - s.z
    const d2 = dx * dx + dz * dz
    if (d2 < minD2) minD2 = d2
  }
  return Math.sqrt(minD2)
}

export function nearestPathU(x: number, z: number): number {
  let best = 0
  let minD2 = Infinity
  for (let i = 0; i < OVAL_SAMPLE_COUNT; i++) {
    const s = ovalSamples[i]
    const dx = x - s.x
    const dz = z - s.z
    const d2 = dx * dx + dz * dz
    if (d2 < minD2) {
      minD2 = d2
      best = i
    }
  }
  return best / OVAL_SAMPLE_COUNT
}

export function sampleOval(uRaw: number, groundFn: (x: number, z: number) => number) {
  const u = ((uRaw % 1) + 1) % 1
  const pt = ovalCurve.getPointAt(u)
  const tan = ovalCurve.getTangentAt(u)
  const x = pt.x
  const z = pt.z
  const len = Math.hypot(tan.x, tan.z) || 1
  const tx = tan.x / len
  const tz = tan.z / len
  const gy = groundFn(x, z) + 0.05

  let y = gy
  let onBridge = false
  if (Math.abs(z - NORTH_BRIDGE_Z) < 2.2) {
    const dx = Math.abs(x - NORTH_BRIDGE_X)
    if (dx < NORTH_BRIDGE_HALF + 0.9) {
      const b = 1 - smoothstep(NORTH_BRIDGE_HALF - 0.55, NORTH_BRIDGE_HALF + 0.75, dx)
      const by = northBridgeArch(x) + 0.08
      y = gy * (1 - b) + by * b
      if (dx < NORTH_BRIDGE_HALF) onBridge = true
    }
  } else if (Math.abs(z - SOUTH_BRIDGE_Z) < 2.2) {
    const dx = Math.abs(x - SOUTH_BRIDGE_X)
    if (dx < SOUTH_BRIDGE_HALF + 0.9) {
      const b = 1 - smoothstep(SOUTH_BRIDGE_HALF - 0.55, SOUTH_BRIDGE_HALF + 0.75, dx)
      const by = southBridgeArch(x) + 0.08
      y = gy * (1 - b) + by * b
      if (dx < SOUTH_BRIDGE_HALF) onBridge = true
    }
  }

  return {
    x,
    y,
    z,
    tx,
    tz,
    yaw: Math.atan2(-tx, -tz),
    onBridge,
  }
}

export interface TrailStation {
  u: number
  title: string
  subtitle: string
}

export const trailStations: TrailStation[] = [
  { u: 0.0, title: 'Ponte Sud', subtitle: 'Ingresso panoramico sul torrente e sulla laguna' },
  { u: 0.112, title: 'Laguna delle tartarughe', subtitle: 'Isolotto sabbioso, martin pescatore e traghetto' },
  { u: 0.173, title: 'Diga dei castori', subtitle: 'Tronchi intrecciati e tana lungo la riva ovest' },
  { u: 0.242, title: 'Mulino delle mele', subtitle: 'Ruota ad acqua e scivolo dei frutti sul ruscello' },
  { u: 0.308, title: 'Radura degli orsi', subtitle: 'Mamma orsa, cucciolo, fragole e vaso di miele' },
  { u: 0.381, title: 'Altopiano dei soffioni', subtitle: 'Coniglietti selvatici e teleferica delle carote' },
  { u: 0.45, title: 'Grotta e cascata', subtitle: 'Quarzi, lontra di torrente e idro-xilofono' },
  { u: 0.531, title: 'Ponte Nord · Oasi di Selva', subtitle: 'Passerella ad arco davanti alla grande cascata' },
  { u: 0.604, title: 'La baita, Leo e Bea', subtitle: 'Orto di zucche, ciliegio e i due pulcini sul prato' },
  { u: 0.705, title: 'Terrazza dei girasoli', subtitle: 'Riccio di bosco, lavanda e coclea del miele' },
  { u: 0.815, title: 'Apiario e bambù', subtitle: 'Sciame d’api, fontana basculante e carrucola' },
  { u: 0.877, title: 'Scoiattoli e ninfee', subtitle: 'Tronco muschioso, ghiande e stagno delle rane' },
]

export function getTrailStation(uRaw: number): { index: number; station: TrailStation } {
  const u = ((uRaw % 1) + 1) % 1
  let best = 0
  let bestDist = Infinity
  for (let i = 0; i < trailStations.length; i++) {
    let d = Math.abs(u - trailStations[i].u)
    if (d > 0.5) d = 1 - d
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  }
  return { index: best, station: trailStations[best] }
}
