import * as T from 'three'
import { Batch, type XYZ, pi, sin, cos, clamp } from './model'
import { ground } from './landscape'
import { extraAnimal } from './animals'
import { beaNoteIds, beaNotes, type BeaNoteId, type ExtraSpecies } from '../guide'
import type { AnimalMouth, FeedReaction } from './feeding'

function mouthFrom(pos: XYZ, yaw: number, fwd: number, yOff: number): XYZ {
  return [pos[0] + sin(yaw) * fwd, pos[1] + yOff, pos[2] + cos(yaw) * fwd]
}

export type HitMeta =
  | { kind: 'note'; id: BeaNoteId }
  | { kind: 'dandelion'; idx: number }
  | { kind: 'contraption'; id: string }
  | { kind: 'chick'; id: 'leo' | 'bea' }
  | { kind: 'cat'; id: 'gigio' | 'loki' | 'eagle' }
  | { kind: 'horse'; idx: number }

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function makeHitProxy(radius: number, x: number, y: number, z: number, meta: HitMeta) {
  const mesh = new T.Mesh(
    new T.SphereGeometry(radius, 8, 6),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    }),
  )
  mesh.position.set(x, y, z)
  mesh.visible = true
  mesh.userData = meta
  return mesh
}

function buildCrystalCaveAndXylophone(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const xx = -3.6,
    xz = -16.8
  const xy = Math.max(0.28, ground(xx, xz))

  const st = new Batch()
  for (const dz of [-0.28, 0.28]) {
    st.stick('#6b4125', [xx - 0.52, xy - 0.08, xz + dz], [xx - 0.52, xy + 0.52, xz + dz], 0.052, 0.045, 6)
    st.stick('#6b4125', [xx + 0.52, xy - 0.08, xz + dz], [xx + 0.52, xy + 0.44, xz + dz], 0.052, 0.045, 6)
  }
  st.stick('#82502e', [xx - 0.55, xy + 0.46, xz - 0.28], [xx + 0.55, xy + 0.4, xz - 0.28], 0.048, 0.048, 6)
  st.stick('#82502e', [xx - 0.55, xy + 0.46, xz + 0.28], [xx + 0.55, xy + 0.4, xz + 0.28], 0.048, 0.048, 6)
  st.stick('#5e9638', [xx - 0.65, xy + 1.05, xz - 0.15], [xx - 0.35, xy + 0.85, xz], 0.06, 0.052, 6)
  root.add(st.mesh())

  const barColors = ['#5ce1e6', '#a88cff', '#ffdf6b']
  const bars = barColors.map((col, i) => {
    const g = new T.Group()
    const bx = xx - 0.32 + i * 0.32
    const by = xy + 0.56 - i * 0.04
    const len = 0.72 - i * 0.1
    const bb = new Batch()
    bb.box(col, [0, 0, 0], [0.22, 0.09, len])
    g.add(bb.mesh(false))
    g.position.set(bx, by, xz)
    root.add(g)
    return { g, baseY: by }
  })

  const mallet = new T.Group()
  mallet.position.set(xx - 0.58, xy + 0.72, xz)
  const mb = new Batch()
  mb.stick('#8ab846', [0, 0, 0], [0.35, 0.04, 0], 0.04, 0.036, 5)
  mb.ball('#d8dee6', [0.36, 0.04, 0], [0.1, 0.09, 0.1], undefined, 1)
  mallet.add(mb.mesh())
  root.add(mallet)

  const sparks = barColors.map((col, i) => {
    const sb = new Batch()
    sb.gem(col, [0, 0, 0], [0.075, 0.095, 0.075], undefined, 0.1)
    const m = sb.mesh(false)
    m.position.set(xx - 0.32 + i * 0.32, xy + 0.75, xz)
    root.add(m)
    return m
  })

  // River Otter (Lontra di Torrente)
  const otter = extraAnimal('lontra')
  const otterHome: XYZ = [-4.2, Math.max(0.28, ground(-4.2, -17.8)), -17.8]
  const otterPos: XYZ = [...otterHome]
  otter.root.scale.setScalar(0.86)
  otter.root.position.set(...otterHome)
  otter.root.rotation.y = 0.62
  root.add(otter.root)

  const proxy = makeHitProxy(1.08, xx, xy + 0.55, xz, { kind: 'contraption', id: 'xilofono' })
  root.add(proxy)
  hitTargets.push(proxy)

  let boostEnergy = 0
  return {
    group: root,
    getOtterPos(): XYZ {
      return otterPos
    },
    getOtterMouth(): AnimalMouth {
      return { pos: mouthFrom(otterPos, otter.root.rotation.y, 0.48, 0.44) }
    },
    boost() {
      boostEnergy = 1.0
    },
    update(t: number, dt: number, feed?: FeedReaction) {
      const munch = feed?.id === 'lontra' ? feed.munch : 0
      const happy = feed?.id === 'lontra' ? feed.happy : 0
      boostEnergy = Math.max(0, boostEnergy - dt * 0.9)
      const rate = 0.9 + boostEnergy * 2.4
      const cycle = (t * rate) % 3
      const activeIdx = Math.floor(cycle)
      const local = cycle - activeIdx

      mallet.rotation.z = sin(local * pi) * -0.45 + 0.15
      bars.forEach((b, i) => {
        const hit = i === activeIdx ? sin(local * pi) : 0
        b.g.position.y = b.baseY - hit * 0.055
        b.g.scale.set(1, 1 + hit * 0.16, 1)
        const s = sparks[i]
        const u = (t * 0.75 + i * 0.33 + boostEnergy * 0.4) % 1
        s.position.y = b.baseY + 0.25 + u * 0.85
        s.rotation.y = t * 2.2 + i
        s.scale.setScalar(sin(u * pi) * (0.8 + boostEnergy * 0.7))
      })

      if (t === 0) {
        otterPos[0] = otterHome[0]
        otterPos[1] = otterHome[1]
        otterPos[2] = otterHome[2]
        otter.root.position.set(...otterHome)
        otter.root.rotation.set(0, 0.62, 0)
        otter.head.rotation.x = 0
        return
      }
      const p = (t * 0.115) % 1
      let ox: number, oy: number, oz: number
      if (p < 0.28) {
        const u = p / 0.28
        ox = -4.35 + u * 0.22
        oz = -18.0 + u * 0.2
        oy = ground(ox, oz) + 0.06
        otter.root.rotation.set(0.08, 0.58 + sin(t * 2) * 0.15, 0)
      } else if (p < 0.46) {
        const u = (p - 0.28) / 0.18
        ox = -4.15 + u * 2.0
        oz = -17.8 + u * 0.6
        oy = 0.92 * (1 - u) + 0.05
        otter.root.rotation.set(0.45 * (1 - u), 1.15, 0)
      } else if (p < 0.82) {
        const u = (p - 0.46) / 0.36
        const ang = u * pi * 2
        ox = 0.5 + cos(ang) * 0.95
        oz = -18.2 + sin(ang) * 0.9
        oy = -0.02 + sin(t * 4.5) * 0.05
        otter.root.rotation.set(-0.08, Math.atan2(-sin(ang) * 0.95, cos(ang) * 0.9), 0)
      } else {
        const u = (p - 0.82) / 0.18
        ox = 1.45 * (1 - u) - 4.35 * u
        oz = -18.2 * (1 - u) - 18.0 * u
        oy = ground(ox, oz) + 0.05 + sin(u * pi) * 0.45
        otter.root.rotation.set(0, Math.atan2(-5.8, 0.2), 0)
      }
      otterPos[0] = ox
      otterPos[1] = oy
      otterPos[2] = oz
      otter.root.position.set(ox, oy + happy * 0.25, oz)
      otter.root.rotation.z = sin(t * 10) * happy * 0.1
      otter.head.rotation.x = munch * 0.42
      otter.head.rotation.y = sin(t * 2.1) * 0.18
      otter.tail.rotation.y = sin(t * (5.2 + (munch + happy) * 9)) * (0.24 + happy * 0.22)
    },
  }
}

function buildDandelionPlateauAndZipline(hitTargets: T.Object3D[]) {
  const root = new T.Group()

  // 10 interactive Dandelions scattered safely off the gravel oval
  const dCoords: [number, number][] = [
    [-14.4, -12.6],
    [-15.6, -13.6],
    [-13.8, -14.2],
    [-16.2, -12.2],
    [-10.6, 8.8],
    [8.2, -11.4],
    [11.4, -7.8],
    [12.2, 1.8],
    [-8.6, 1.8],
    [5.8, 11.4],
  ]
  const dandelions = dCoords.map(([x, z], idx) => {
    const y = ground(x, z)
    const holder = new T.Group()
    holder.position.set(x, y, z)
    const sb = new Batch()
    sb.stick('#559436', [0, -0.06, 0], [0, 0.72, 0], 0.032, 0.024, 5)
    sb.ball('#4f8f32', [-0.14, 0.12, 0.05], [0.16, 0.04, 0.08], [0, 0.3, 0.35], 0)
    sb.ball('#62ab38', [0.14, 0.14, -0.05], [0.15, 0.04, 0.075], [0, -0.3, -0.35], 0)
    holder.add(sb.mesh())

    const head = new T.Group()
    head.position.set(0, 0.76, 0)
    const hb = new Batch()
    hb.ball('#fffdf4', [0, 0, 0], [0.24, 0.24, 0.24], undefined, 1)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * pi * 2
      hb.ball('#ffffff', [cos(a) * 0.18, sin(k * 1.7) * 0.1, sin(a) * 0.18], [0.09, 0.09, 0.09], undefined, 0)
    }
    head.add(hb.mesh(false))
    holder.add(head)
    root.add(holder)

    const proxy = makeHitProxy(0.68, x, y + 0.76, z, { kind: 'dandelion', idx })
    root.add(proxy)
    hitTargets.push(proxy)

    return { x, y, z, holder, head, blownAt: -999 }
  })

  // 2 Wild Bunnies hopping on the dandelion plateau
  const bunnyA = extraAnimal('coniglio', 0)
  const bunnyB = extraAnimal('coniglio', 1)
  const bAStops: [number, number][] = [
    [-15.0, -13.8],
    [-14.2, -13.1],
    [-14.8, -12.6],
  ]
  const bBStops: [number, number][] = [
    [-14.2, -14.8],
    [-15.2, -15.1],
    [-13.8, -14.6],
  ]
  bunnyA.root.scale.setScalar(0.86)
  bunnyB.root.scale.setScalar(0.78)
  const bAPos: XYZ = [bAStops[0][0], ground(...bAStops[0]), bAStops[0][1]]
  bunnyA.root.position.set(...bAPos)
  bunnyA.root.rotation.y = 0.52
  bunnyB.root.position.set(bBStops[0][0], ground(...bBStops[0]), bBStops[0][1])
  bunnyB.root.rotation.y = -0.35
  root.add(bunnyA.root, bunnyB.root)

  // Wind-powered Carrot Zipline
  const ax = -17.4,
    az = -15.2,
    bx = -13.6,
    bz = -13.8
  const ay = ground(ax, az) + 2.45
  const by = ground(bx, bz) + 1.65
  const towers = new Batch()
  towers.stick('#e6dcc8', [ax, ground(ax, az) - 0.15, az], [ax, ay + 0.25, az], 0.085, 0.07, 6)
  towers.stick('#e6dcc8', [bx, ground(bx, bz) - 0.15, bz], [bx, by + 0.25, bz], 0.085, 0.07, 6)
  towers.stick('#4c9436', [ax, ay, az], [bx, by, bz], 0.024, 0.024, 5)
  root.add(towers.mesh())

  const mill = new T.Group()
  mill.position.set(bx, by + 0.26, bz + 0.14)
  const mmb = new Batch()
  mmb.ball('#ffbe33', [0, 0, 0], [0.09, 0.09, 0.08], undefined, 0)
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2
    mmb.box('#fffaf0', [cos(a) * 0.28, sin(a) * 0.28, 0], [0.42, 0.12, 0.025], [0, 0, a])
  }
  mill.add(mmb.mesh())
  root.add(mill)

  const basket = new T.Group()
  const kb = new Batch()
  kb.tube('#b87d44', [0, -0.58, 0], 0.28, 0.22, 0.28, 8)
  kb.stick('#4c9436', [0, 0, 0], [-0.22, -0.46, 0], 0.018, 0.018, 4)
  kb.stick('#4c9436', [0, 0, 0], [0.22, -0.46, 0], 0.018, 0.018, 4)
  for (const [cx, cz] of [
    [-0.08, 0.05],
    [0.08, -0.04],
    [0.0, 0.08],
  ]) {
    kb.tube('#f27920', [cx, -0.38, cz], 0.065, 0.03, 0.24, 6, [0.2, cx * 4, 0.1])
    kb.stick('#5bb53b', [cx, -0.26, cz], [cx + 0.04, -0.14, cz], 0.02, 0.014, 4)
  }
  kb.ball('#fffef5', [0, -0.18, -0.12], [0.22, 0.26, 0.06], [0, 0.2, 0], 1)
  kb.tube('#82502e', [0, 0, 0], 0.09, 0.09, 0.08, 7, [pi / 2, 0, 0])
  basket.add(kb.mesh())
  basket.position.set((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5)
  root.add(basket)

  const proxy = makeHitProxy(1.15, (ax + bx) * 0.5, (ay + by) * 0.5 - 0.2, (az + bz) * 0.5, {
    kind: 'contraption',
    id: 'teleferica',
  })
  root.add(proxy)
  hitTargets.push(proxy)

  let zipPhase = 0.25
  let boostEnergy = 0
  let millAngle = 0

  function sampleHop(stops: [number, number][], u: number) {
    const n = stops.length
    const s = (((u % 1) + 1) % 1) * n
    const i = Math.floor(s) % n
    const j = (i + 1) % n
    const f = s - Math.floor(s)
    const from = stops[i],
      to = stops[j]
    if (f < 0.55) return { x: from[0], z: from[1], arc: 0, dx: 0, dz: 0, moving: false }
    const k = (f - 0.55) / 0.45
    return {
      x: from[0] + (to[0] - from[0]) * k,
      z: from[1] + (to[1] - from[1]) * k,
      arc: sin(k * pi) * 0.34,
      dx: to[0] - from[0],
      dz: to[1] - from[1],
      moving: true,
    }
  }

  return {
    group: root,
    getBunnyPos(): XYZ {
      return bAPos
    },
    getBunnyMouth(): AnimalMouth {
      return { pos: mouthFrom(bAPos, bunnyA.root.rotation.y, 0.42, 0.58) }
    },
    blowDandelion(idx: number, t: number): XYZ | null {
      const d = dandelions[idx]
      if (!d) return null
      if (t - d.blownAt < 2.2) return null
      d.blownAt = t
      return [d.x, d.y + 0.78, d.z]
    },
    boost() {
      boostEnergy = 1.0
    },
    update(t: number, dt: number, windBoost: number, feed?: FeedReaction) {
      const munch = feed?.id === 'coniglio' ? feed.munch : 0
      const happy = feed?.id === 'coniglio' ? feed.happy : 0
      boostEnergy = Math.max(0, boostEnergy - dt * 0.65)
      const breeze = Math.max(windBoost, boostEnergy)

      for (const [i, d] of dandelions.entries()) {
        d.holder.rotation.z = sin(t * (1.8 + breeze * 6) + i) * (0.06 + breeze * 0.22)
        const age = t - d.blownAt
        if (d.blownAt < -100 || age > 22) d.head.scale.setScalar(1)
        else if (age < 0.35) d.head.scale.setScalar(Math.max(0.01, 1 - age / 0.35))
        else if (age < 17) d.head.scale.setScalar(0.01)
        else d.head.scale.setScalar(clamp((age - 17) / 5, 0.01, 1))
      }

      millAngle += dt * (1.2 + breeze * 8.5)
      mill.rotation.z = millAngle
      zipPhase = (zipPhase + dt * (0.11 + breeze * 0.45)) % 1
      const zPos = 0.5 - 0.5 * cos(zipPhase * pi * 2)
      basket.position.set(ax + (bx - ax) * zPos, ay + (by - ay) * zPos, az + (bz - az) * zPos)
      basket.rotation.z = sin(t * 2.4 + breeze * 3) * (0.05 + breeze * 0.14)

      if (t === 0) return
      const a = sampleHop(bAStops, t * 0.13)
      bAPos[0] = a.x
      bAPos[1] = ground(a.x, a.z) + a.arc
      bAPos[2] = a.z
      bunnyA.root.position.set(bAPos[0], bAPos[1] + happy * 0.32, bAPos[2])
      if (a.moving) bunnyA.root.rotation.y = Math.atan2(a.dx, a.dz)
      bunnyA.head.rotation.x = sin(t * 3.1) * 0.08 + munch * 0.42

      const b = sampleHop(bBStops, t * 0.11 + 0.45)
      bunnyB.root.position.set(b.x, ground(b.x, b.z) + b.arc + happy * 0.32, b.z)
      if (b.moving) bunnyB.root.rotation.y = Math.atan2(b.dx, b.dz)
      bunnyB.head.rotation.x = munch * 0.42
      bunnyB.head.rotation.y = sin(t * 2.3) * 0.18
    },
  }
}

function buildTurtleLagoonAndFerry(hitTargets: T.Object3D[]) {
  const root = new T.Group()

  // Pond Turtle sunbathing on sandy islet (-3.2, 0.34, 9.8)
  const turtle = extraAnimal('tartaruga')
  const tHome: XYZ = [-3.3, 0.32, 9.85]
  const tPos: XYZ = [...tHome]
  turtle.root.scale.setScalar(0.86)
  turtle.root.position.set(...tHome)
  turtle.root.rotation.y = 0.52
  root.add(turtle.root)

  // Kingfisher perched on willow branch (-2.3, 1.35, 9.55)
  const king = extraAnimal('martin')
  const kHome: XYZ = [-2.3, 1.36, 9.55]
  const kPos: XYZ = [...kHome]
  king.root.scale.setScalar(0.84)
  king.root.position.set(...kHome)
  king.root.rotation.y = -0.78
  root.add(king.root)

  // Bark ferry between west bank (-6.2, 0.28, 9.6) and islet (-4.4, 0.3, 9.8)
  const guideVine = new Batch()
  guideVine.stick('#4c9436', [-6.2, 0.34, 9.6], [-4.4, 0.36, 9.8], 0.022, 0.022, 5)
  guideVine.tube('#7a4829', [-6.2, 0.26, 9.6], 0.075, 0.085, 0.55, 6)
  guideVine.tube('#7a4829', [-4.4, 0.28, 9.8], 0.075, 0.085, 0.55, 6)
  const cPts: XYZ[] = [
    [-4.12, 0.88, 9.35],
    [-3.65, 0.68, 9.4],
    [-3.98, 0.48, 9.6],
    [-3.48, 0.34, 9.64],
  ]
  for (let i = 0; i < cPts.length - 1; i++) {
    guideVine.stick('#8ab846', cPts[i], cPts[i + 1], 0.06, 0.055, 6)
  }
  guideVine.tube('#b87d44', [-3.45, 0.34, 9.66], 0.14, 0.11, 0.16, 7)
  root.add(guideVine.mesh())

  const ferry = new T.Group()
  const fb = new Batch()
  fb.ball('#8c5530', [0, 0.06, 0], [0.46, 0.09, 0.28], undefined, 1)
  fb.ball('#b07440', [0, 0.11, 0], [0.36, 0.05, 0.2], undefined, 0)
  fb.ball('#6e361c', [-0.1, 0.17, 0.02], [0.09, 0.085, 0.09], undefined, 1)
  fb.ball('#6e361c', [0.1, 0.17, -0.02], [0.08, 0.08, 0.08], undefined, 1)
  ferry.add(fb.mesh())
  root.add(ferry)

  const nutBatch = new Batch()
  nutBatch.ball('#6e361c', [0, 0, 0], [0.1, 0.09, 0.1], undefined, 1)
  nutBatch.ball('#d89a56', [0, 0.04, 0.04], [0.065, 0.04, 0.05], undefined, 0)
  const nut = nutBatch.mesh()
  nut.position.set(...cPts[0])
  root.add(nut)

  const proxy = makeHitProxy(1.18, -5.2, 0.45, 9.7, { kind: 'contraption', id: 'traghetto' })
  root.add(proxy)
  hitTargets.push(proxy)

  let nutPhase = 0
  let boostEnergy = 0

  return {
    group: root,
    getTurtlePos(): XYZ {
      return tPos
    },
    getKingfisherPos(): XYZ {
      return kPos
    },
    getTurtleMouth(): AnimalMouth {
      return { pos: mouthFrom(tPos, turtle.root.rotation.y, 0.83, 0.22) }
    },
    getKingfisherMouth(): AnimalMouth {
      return { pos: mouthFrom(kPos, king.root.rotation.y, 0.56, 0.36) }
    },
    boost() {
      boostEnergy = 1.0
      nutPhase = 0.02
    },
    update(t: number, dt: number, feed?: FeedReaction) {
      const tMunch = feed?.id === 'tartaruga' ? feed.munch : 0
      const tHappy = feed?.id === 'tartaruga' ? feed.happy : 0
      const kMunch = feed?.id === 'martin' ? feed.munch : 0
      const kHappy = feed?.id === 'martin' ? feed.happy : 0
      boostEnergy = Math.max(0, boostEnergy - dt * 0.65)
      const f = 0.5 - 0.5 * cos(t * (0.58 + boostEnergy * 1.4))
      ferry.position.set(-6.2 + f * 1.8, 0.04 + sin(t * 2.5) * 0.025, 9.6 + f * 0.2)
      ferry.rotation.y = 0.12
      ferry.rotation.z = sin(t * 2.2) * 0.06

      if (f > 0.92 && nutPhase <= 0) nutPhase = 0.01
      if (nutPhase > 0) {
        nutPhase += dt * (0.42 + boostEnergy * 0.5)
        if (nutPhase >= 1) {
          nutPhase = 0
          nut.position.set(...cPts[0])
        } else {
          const segF = nutPhase * (cPts.length - 1)
          const idx = Math.min(cPts.length - 2, Math.floor(segF))
          const u = segF - idx
          const a = cPts[idx],
            b = cPts[idx + 1]
          nut.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.08, a[2] + (b[2] - a[2]) * u)
          nut.rotation.z = -nutPhase * pi * 6
        }
      }

      if (t === 0) return
      tPos[0] = tHome[0] + sin(t * 0.16) * 0.28
      tPos[1] = tHome[1]
      tPos[2] = tHome[2] + cos(t * 0.12) * 0.18
      turtle.root.position.set(tPos[0], tPos[1] + tHappy * 0.12, tPos[2])
      turtle.root.rotation.y = 0.52 + sin(t * 0.18) * 0.42
      turtle.root.rotation.z = sin(t * 10) * tHappy * 0.14
      turtle.head.rotation.x = tMunch * 0.38
      turtle.head.rotation.y = sin(t * 0.7) * 0.22

      const kp = (t * 0.125) % 1
      if (kp < 0.72) {
        kPos[0] = kHome[0]
        kPos[1] = kHome[1]
        kPos[2] = kHome[2]
        king.root.position.set(kPos[0], kPos[1] + kHappy * 0.2, kPos[2])
        king.root.rotation.set(0, -0.78 + sin(t * 1.4) * 0.35, 0)
        king.head.rotation.x = kMunch * 0.45
        const extraFlap = (kMunch * 0.25 + kHappy * 0.72) * Math.abs(sin(t * 28))
        king.wings[0].rotation.z = -extraFlap
        king.wings[1].rotation.z = extraFlap
      } else {
        const u = (kp - 0.72) / 0.28
        const arc = sin(u * pi)
        kPos[0] = kHome[0] + sin(u * pi * 2) * 0.72
        kPos[2] = kHome[2] - arc * 1.45
        kPos[1] = kHome[1] * (1 - arc * 0.78) + 0.18
        king.root.position.set(kPos[0], kPos[1] + kHappy * 0.2, kPos[2])
        king.root.rotation.set(0.22 * cos(u * pi * 2), -0.6 + u * pi * 2, 0)
        king.head.rotation.x = kMunch * 0.45
        const flap = sin(t * 28) * (0.65 + kHappy * 0.25)
        king.wings[0].rotation.z = flap
        king.wings[1].rotation.z = -flap
      }
    },
  }
}

function buildSunflowerTerraceAndHoneyScrew(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const cx = 18.6,
    cz = -5.2
  const cy = ground(cx, cz)

  const st = new Batch()
  st.stick('#7a4b2a', [cx - 0.42, cy - 0.1, cz], [cx + 0.38, cy + 0.92, cz - 0.18], 0.1, 0.095, 7)
  st.stick('#653b20', [cx - 0.3, cy - 0.1, cz + 0.2], [cx - 0.3, cy + 0.32, cz + 0.2], 0.055, 0.048, 5)
  st.stick('#653b20', [cx + 0.32, cy - 0.1, cz - 0.16], [cx + 0.32, cy + 0.85, cz - 0.16], 0.055, 0.048, 5)
  st.tube('#c95e3a', [cx + 0.56, ground(cx + 0.56, cz - 0.22) + 0.2, cz - 0.22], 0.28, 0.2, 0.34, 9)
  st.tube('#ffb825', [cx + 0.56, ground(cx + 0.56, cz - 0.22) + 0.34, cz - 0.22], 0.23, 0.23, 0.06, 9)
  root.add(st.mesh())

  const screw = new T.Group()
  screw.position.set(cx - 0.02, cy + 0.45, cz - 0.08)
  screw.rotation.z = -0.68
  const sb = new Batch()
  sb.stick('#d9a05d', [0, -0.58, 0], [0, 0.58, 0], 0.045, 0.045, 6)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * pi * 4
    sb.box('#ffcb47', [cos(a) * 0.11, -0.48 + i * 0.135, sin(a) * 0.11], [0.16, 0.045, 0.12], [0, a, 0.28])
  }
  screw.add(sb.mesh())
  root.add(screw)

  const makeDaisyGear = (r: number) => {
    const g = new T.Group()
    const gb = new Batch()
    gb.ball('#ffbe2e', [0, 0, 0], [r * 0.42, r * 0.42, 0.06], undefined, 1)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * pi * 2
      gb.ball('#fffaf0', [cos(a) * r * 0.85, sin(a) * r * 0.85, 0], [r * 0.34, r * 0.18, 0.045], [0, 0, a], 0)
    }
    g.add(gb.mesh())
    return g
  }
  const gearA = makeDaisyGear(0.32)
  gearA.position.set(cx - 0.36, cy + 0.36, cz + 0.22)
  const gearB = makeDaisyGear(0.26)
  gearB.position.set(cx + 0.08, cy + 0.46, cz + 0.22)
  root.add(gearA, gearB)

  const drops = Array.from({ length: 4 }, () => {
    const db = new Batch()
    db.ball('#ffc42e', [0, 0, 0], [0.085, 0.1, 0.085], undefined, 1)
    const m = db.mesh(false)
    root.add(m)
    return m
  })

  // Woodland Hedgehog waddling among the sunflowers & lavender
  const hog = extraAnimal('riccio')
  const hHome: XYZ = [17.6, ground(17.6, -4.4), -4.4]
  const hPos: XYZ = [...hHome]
  hog.root.scale.setScalar(0.88)
  hog.root.position.set(...hHome)
  hog.root.rotation.y = -0.58
  root.add(hog.root)

  const proxy = makeHitProxy(1.08, cx, cy + 0.48, cz, { kind: 'contraption', id: 'coclea' })
  root.add(proxy)
  hitTargets.push(proxy)

  let gearAngle = 0
  let boostEnergy = 0

  return {
    group: root,
    getHedgehogPos(): XYZ {
      return hPos
    },
    getHedgehogMouth(): AnimalMouth {
      return { pos: mouthFrom(hPos, hog.root.rotation.y, 0.64, 0.22) }
    },
    boost() {
      boostEnergy = 1.0
    },
    update(t: number, dt: number, feed?: FeedReaction) {
      const munch = feed?.id === 'riccio' ? feed.munch : 0
      const happy = feed?.id === 'riccio' ? feed.happy : 0
      boostEnergy = Math.max(0, boostEnergy - dt * 0.7)
      gearAngle += dt * (1.4 + boostEnergy * 6.0)
      gearA.rotation.z = gearAngle
      gearB.rotation.z = -gearAngle * (0.32 / 0.26)
      screw.rotation.y = gearAngle * 1.4

      drops.forEach((d, i) => {
        const u = (t * (0.35 + boostEnergy * 0.55) + i / drops.length) % 1
        d.position.set(cx - 0.34 + u * 0.72, cy + 0.14 + u * 0.82, cz + 0.02 - u * 0.2)
        d.scale.setScalar(0.75 + 0.35 * sin(u * pi))
      })

      if (t === 0) return
      const hx = 17.6 + sin(t * 0.28) * 0.65
      const hz = -4.4 + cos(t * 0.28) * 0.55
      hPos[0] = hx
      hPos[1] = ground(hx, hz) + Math.abs(sin(t * 3.5)) * 0.025
      hPos[2] = hz
      hog.root.position.set(hx, hPos[1] + happy * 0.22, hz)
      hog.root.rotation.y = Math.atan2(cos(t * 0.28) * 0.65, -sin(t * 0.28) * 0.55)
      hog.root.rotation.z = sin(t * 12) * happy * 0.1
      hog.head.rotation.x = munch * 0.42
      hog.head.rotation.y = sin(t * 2.6) * 0.16
    },
  }
}

function buildWinterSnowChute() {
  const root = new T.Group()
  const sx = 13.4,
    sz = -16.3
  const sy = ground(sx, sz)
  const cb = new Batch()
  cb.box('#9e683b', [sx, sy + 1.15, sz], [0.52, 0.08, 2.2], [0.58, 0.15, 0])
  cb.ball('#f2f8ff', [sx + 0.12, sy + 0.18, sz + 0.96], [0.56, 0.28, 0.48], undefined, 1)
  root.add(cb.mesh())

  const balls = Array.from({ length: 3 }, () => {
    const bb = new Batch()
    bb.ball('#f7fbff', [0, 0, 0], [0.16, 0.16, 0.16], undefined, 1)
    const m = bb.mesh(false)
    root.add(m)
    return m
  })
  root.visible = false

  return {
    group: root,
    update(t: number, winterWeight: number) {
      root.visible = winterWeight > 0.04
      if (!root.visible) return
      root.scale.setScalar(clamp(winterWeight, 0.01, 1))
      balls.forEach((b, i) => {
        const u = (t * 0.45 + i / 3) % 1
        b.position.set(sx - 0.1 + u * 0.28, sy + 1.92 - u * 1.55, sz - 0.72 + u * 1.65)
        b.rotation.x = u * pi * 4
      })
    },
  }
}

function buildBeaNotes(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const noteCoords: Record<BeaNoteId, XYZ> = {
    oasi: [2.8, 1.85, -13.7],
    castori: [-9.8, ground(-9.8, 6.2) + 0.08, 6.2],
    ingegnere: [-11.4, ground(-11.4, -2.4) + 0.12, -2.4],
    bionda: [17.0, ground(17.0, -3.5) + 0.12, -3.5],
    lanterna: [10.55, ground(10.55, -15.2) + 0.08, -15.2],
    ciukci: [-2.6, 0.34, 10.1],
  }

  const sparkles: { mesh: T.Mesh; baseY: number; phase: number }[] = []
  let lanternMat: T.MeshBasicMaterial | null = null

  for (const [idx, id] of beaNoteIds.entries()) {
    const [x, y, z] = noteCoords[id]
    const g = new T.Group()
    g.position.set(x, y, z)
    const b = new Batch()

    if (id === 'oasi') {
      b.box('#78452a', [0, 0, 0], [0.46, 0.05, 0.32], [0.1, 0.25, 0])
      b.box('#fff9eb', [-0.1, 0.035, 0], [0.2, 0.035, 0.28], [0.1, 0.25, 0.06])
      b.box('#fff9eb', [0.1, 0.035, 0], [0.2, 0.035, 0.28], [0.1, 0.25, -0.06])
      b.box('#d93b44', [0.02, 0.06, 0.06], [0.035, 0.02, 0.24], [0.1, 0.25, 0])
    } else if (id === 'castori') {
      b.gem('#8c8c7c', [0, 0, 0], [0.28, 0.14, 0.24], undefined, 0.25)
      b.tube('#d9a043', [-0.08, 0.18, 0], 0.06, 0.075, 0.26, 7, [pi / 2, 0, 0.25])
      b.tube('#d9a043', [0.08, 0.18, 0], 0.06, 0.075, 0.26, 7, [pi / 2, 0, 0.25])
      b.box('#5e3820', [0, 0.18, 0], [0.16, 0.05, 0.06], [0, 0.25, 0])
    } else if (id === 'ingegnere') {
      b.tube('#e8f2f8', [0, 0.12, 0], 0.09, 0.09, 0.48, 8, [0, 0.4, pi / 2])
      b.tube('#d93b44', [0, 0.12, 0], 0.1, 0.1, 0.05, 8, [0, 0.4, pi / 2])
      b.tube('#f2b632', [0.16, 0.09, 0.18], 0.16, 0.16, 0.06, 8)
    } else if (id === 'bionda') {
      b.tube('#f2cc6c', [0, 0.04, 0], 0.38, 0.42, 0.05, 10)
      b.tube('#f7d87c', [0, 0.16, 0], 0.21, 0.25, 0.22, 10)
      b.tube('#2e8c56', [0, 0.09, 0], 0.255, 0.255, 0.055, 10)
      b.ball('#fffaf0', [0.22, 0.12, 0.12], [0.08, 0.06, 0.08], undefined, 0)
      b.ball('#ffb825', [0.24, 0.14, 0.14], [0.035, 0.035, 0.035], undefined, 0)
    } else if (id === 'lanterna') {
      b.stick('#6c4024', [0, -0.05, 0], [0, 0.52, 0], 0.045, 0.04, 5)
      b.tube('#b8893c', [0, 0.42, 0], 0.15, 0.18, 0.07, 7)
      b.tube('#b8893c', [0, 0.12, 0], 0.15, 0.15, 0.06, 7)
      lanternMat = new T.MeshBasicMaterial({ color: '#ffdf6b', toneMapped: false })
      const glass = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.24, 8), lanternMat)
      glass.position.set(0, 0.27, 0)
      g.add(glass)
    } else {
      b.tube('#c9f6ff', [0, 0.18, 0], 0.13, 0.15, 0.3, 8)
      b.tube('#9c6434', [0, 0.36, 0], 0.09, 0.1, 0.09, 7)
      b.ball('#ffe866', [0, 0.2, 0], [0.085, 0.085, 0.085], undefined, 0)
    }
    if (b.vertex.length) g.add(b.mesh())
    root.add(g)

    const spGeo = new T.OctahedronGeometry(0.14, 0)
    const spMat = new T.MeshBasicMaterial({ color: '#ffe473', toneMapped: false })
    const sp = new T.Mesh(spGeo, spMat)
    const baseY = y + 0.62
    sp.position.set(x, baseY, z)
    root.add(sp)
    sparkles.push({ mesh: sp, baseY, phase: idx * 1.1 })

    const proxy = makeHitProxy(0.75, x, y + 0.32, z, { kind: 'note', id })
    root.add(proxy)
    hitTargets.push(proxy)
  }

  return {
    group: root,
    getNotePos(id: BeaNoteId): XYZ {
      return noteCoords[id] ?? beaNotes[id].pos
    },
    update(t: number, moodVal: number) {
      for (const s of sparkles) {
        s.mesh.position.y = s.baseY + sin(t * 2.4 + s.phase) * 0.12
        s.mesh.rotation.y = t * 1.8 + s.phase
        const pulse = 0.85 + 0.25 * sin(t * 3.2 + s.phase) + Math.max(0, moodVal - 0.8) * 0.22
        s.mesh.scale.set(pulse * 0.85, pulse * 1.25, pulse * 0.85)
      }
      if (lanternMat) {
        const g = 0.85 + smoothstep(0.3, 1.8, moodVal) * 0.45
        lanternMat.color.setRGB(1 * g, 0.84 * g, 0.35 * g)
      }
    },
  }
}

function chickShadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(32, 32, 1, 32, 32, 32)
  g.addColorStop(0, '#2d1510d8')
  g.addColorStop(0.5, '#29181082')
  g.addColorStop(1, '#29181000')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(canvas)
}

function buildCabinChicks(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const shMap = chickShadowTexture()

  // Positioned right beside the relocated cabin front steps & NE gravel trail
  const configs: {
    id: 'leo' | 'bea'
    variant: number
    x: number
    z: number
    yOff: number
    yaw: number
    phase: number
    wander: number
  }[] = [
    { id: 'leo', variant: 1, x: 10.72, z: -14.28, yOff: 0, yaw: 0.36, phase: 0.0, wander: 0.07 },
    { id: 'bea', variant: 0, x: 11.56, z: -14.32, yOff: 0.075, yaw: -0.22, phase: 1.9, wander: 0.05 },
  ]

  const actors = configs.map((cfg) => {
    const parts = extraAnimal('pulcino', cfg.variant)
    const gy = ground(cfg.x, cfg.z) + cfg.yOff
    const scale = 0.78
    parts.root.scale.setScalar(scale)
    parts.root.position.set(cfg.x, gy, cfg.z)
    parts.root.rotation.y = cfg.yaw
    root.add(parts.root)

    const sh = new T.Mesh(
      new T.PlaneGeometry(0.68, 0.68),
      new T.MeshBasicMaterial({
        map: shMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.48,
      }),
    )
    sh.rotation.x = -pi / 2
    sh.position.set(cfg.x, gy + 0.04, cfg.z)
    root.add(sh)

    const proxy = makeHitProxy(0.48, cfg.x, gy + 0.36, cfg.z, { kind: 'chick', id: cfg.id })
    root.add(proxy)
    hitTargets.push(proxy)

    return {
      ...cfg,
      ...parts,
      homeY: gy,
      scale,
      shadow: sh,
      proxy,
      boost: 0,
      pos: [cfg.x, gy, cfg.z] as XYZ,
    }
  })

  return {
    group: root,
    boost(id: 'leo' | 'bea'): XYZ | null {
      const a = actors.find((item) => item.id === id)
      if (!a) return null
      a.boost = 1.0
      return [a.pos[0], a.pos[1], a.pos[2]]
    },
    getChickPositions(): { leo: XYZ; bea: XYZ } {
      return {
        leo: actors[0].pos,
        bea: actors[1].pos,
      }
    },
    getPairCenter(): XYZ {
      return [
        (actors[0].pos[0] + actors[1].pos[0]) * 0.5,
        (actors[0].pos[1] + actors[1].pos[1]) * 0.5,
        (actors[0].pos[2] + actors[1].pos[2]) * 0.5,
      ]
    },
    getPairMouth(): AnimalMouth {
      return {
        pos: mouthFrom(actors[0].pos, actors[0].root.rotation.y, 0.42, 0.41),
        secondaryPos: mouthFrom(actors[1].pos, actors[1].root.rotation.y, 0.42, 0.41),
      }
    },
    update(t: number, dt: number, feed?: FeedReaction) {
      const munch = feed?.id === 'pulcini' ? feed.munch : 0
      const happy = feed?.id === 'pulcini' ? feed.happy : 0
      for (const a of actors) {
        if (t === 0) {
          a.boost = 0
          a.pos[0] = a.x
          a.pos[1] = a.homeY
          a.pos[2] = a.z
          a.root.position.set(a.x, a.homeY, a.z)
          a.root.rotation.set(0, a.yaw, 0)
          a.head.rotation.set(0, 0, 0)
          a.tail.rotation.set(0, 0, 0)
          a.wings.forEach((w) => w.rotation.set(0, 0, 0))
          a.shadow.position.set(a.x, a.homeY + 0.04, a.z)
          a.shadow.scale.setScalar(1)
          a.proxy.position.set(a.x, a.homeY + 0.36, a.z)
          continue
        }

        a.boost = Math.max(0, a.boost - dt * 1.4)
        const s = t * 0.42 + a.phase
        const ox = sin(s) * a.wander
        const oz = cos(s * 0.8 + a.phase) * a.wander * 0.8
        const cx = a.x + ox
        const cz = a.z + oz
        const gy = ground(cx, cz) + a.yOff

        const idleHop = Math.pow(Math.max(0, sin(t * 2.1 + a.phase * 1.7)), 6) * 0.1
        const boostHop = sin(a.boost * pi) * 0.34
        const feedHop = happy * 0.34
        const cy = gy + idleHop + boostHop + feedHop

        a.pos[0] = cx
        a.pos[1] = cy
        a.pos[2] = cz
        a.root.position.set(cx, cy, cz)

        a.root.rotation.y = a.yaw + sin(t * 0.65 + a.phase) * 0.24
        a.root.rotation.z = sin(t * 2.2 + a.phase) * (0.04 + a.boost * 0.06 + happy * 0.08)

        const peckWave = Math.pow(Math.max(0, sin(t * 0.85 + a.phase * 2.1)), 10)
        a.head.rotation.x = peckWave * 0.48 + munch * 0.58 + sin(t * 2.6 + a.phase) * 0.05
        a.head.rotation.y = sin(t * 1.2 + a.phase * 1.3) * 0.22
        a.tail.rotation.y = sin(t * 5.2 + a.phase) * 0.18

        const flapAmp = 0.08 + idleHop * 2.8 + a.boost * 0.72 + munch * 0.25 + happy * 0.65
        const flapFreq = 12 + a.boost * 24 + (munch + happy) * 18
        a.wings.forEach((w, j) => {
          w.rotation.z = (j ? 1 : -1) * Math.abs(sin(t * flapFreq + a.phase)) * flapAmp
        })

        const shScale = clamp(1 - (idleHop + boostHop + feedHop) * 0.65, 0.58, 1)
        a.shadow.position.set(cx, gy + 0.04, cz)
        a.shadow.scale.setScalar(shScale)
        a.proxy.position.set(cx, cy + 0.36, cz)
      }
    },
  }
}

function buildWhiteHorses(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const shMap = chickShadowTexture()

  // Obstacle-free sunny NE pasture between cherry blossom tree and sunflower terrace
  const configs: {
    variant: number
    x: number
    z: number
    scale: number
    yaw: number
    phase: number
  }[] = [
    { variant: 0, x: 16.15, z: -9.15, scale: 0.96, yaw: -0.68, phase: 0.0 },
    { variant: 1, x: 17.75, z: -8.1, scale: 0.9, yaw: -1.18, phase: 2.3 },
  ]

  const actors = configs.map((cfg, idx) => {
    const parts = extraAnimal('cavallo', cfg.variant)
    const gy = ground(cfg.x, cfg.z)
    parts.root.scale.setScalar(cfg.scale)
    parts.root.position.set(cfg.x, gy, cfg.z)
    parts.root.rotation.y = cfg.yaw
    root.add(parts.root)

    const sh = new T.Mesh(
      new T.PlaneGeometry(1.55, 2.0),
      new T.MeshBasicMaterial({
        map: shMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      }),
    )
    sh.rotation.x = -pi / 2
    sh.rotation.z = -cfg.yaw
    sh.position.set(cfg.x, gy + 0.04, cfg.z)
    root.add(sh)

    const proxy = makeHitProxy(1.05, cfg.x, gy + 0.95, cfg.z, { kind: 'horse', idx })
    root.add(proxy)
    hitTargets.push(proxy)

    return {
      ...cfg,
      ...parts,
      homeY: gy,
      shadow: sh,
      proxy,
      boost: 0,
      pos: [cfg.x, gy, cfg.z] as XYZ,
    }
  })

  return {
    group: root,
    boost(idx: number): XYZ | null {
      const a = actors[idx]
      if (!a) return null
      a.boost = 1.0
      return [a.pos[0], a.pos[1], a.pos[2]]
    },
    getPairCenter(): XYZ {
      return [
        (actors[0].pos[0] + actors[1].pos[0]) * 0.5,
        (actors[0].pos[1] + actors[1].pos[1]) * 0.5,
        (actors[0].pos[2] + actors[1].pos[2]) * 0.5,
      ]
    },
    getPairMouth(): AnimalMouth {
      return {
        pos: mouthFrom(
          actors[0].pos,
          actors[0].root.rotation.y,
          1.12 * actors[0].scale,
          1.38 * actors[0].scale,
        ),
        secondaryPos: mouthFrom(
          actors[1].pos,
          actors[1].root.rotation.y,
          1.12 * actors[1].scale,
          1.38 * actors[1].scale,
        ),
      }
    },
    update(t: number, dt: number, feed?: FeedReaction) {
      const munch = feed?.id === 'cavalli' ? feed.munch : 0
      const happy = feed?.id === 'cavalli' ? feed.happy : 0
      for (const a of actors) {
        if (t === 0) {
          a.boost = 0
          a.pos[0] = a.x
          a.pos[1] = a.homeY
          a.pos[2] = a.z
          a.root.position.set(a.x, a.homeY, a.z)
          a.root.rotation.set(0, a.yaw, 0)
          a.head.rotation.set(0, 0, 0)
          a.tail.rotation.set(0, 0, 0)
          a.shadow.position.set(a.x, a.homeY + 0.04, a.z)
          a.proxy.position.set(a.x, a.homeY + 0.95, a.z)
          continue
        }
        a.boost = Math.max(0, a.boost - dt * 1.1)
        const s = t * 0.24 + a.phase
        const ox = sin(s) * 0.26
        const oz = cos(s * 0.72 + a.phase) * 0.22
        const cx = a.x + ox
        const cz = a.z + oz
        const gy = ground(cx, cz)
        const pranceHop = sin(a.boost * pi) * 0.28 + happy * 0.24
        const cy = gy + pranceHop

        a.pos[0] = cx
        a.pos[1] = cy
        a.pos[2] = cz
        a.root.position.set(cx, cy, cz)
        a.root.rotation.y = a.yaw + sin(t * 0.28 + a.phase) * 0.18
        a.root.rotation.z = sin(t * 3.0 + a.phase) * (0.018 + a.boost * 0.04)

        const grazingSuppress = munch > 0 || happy > 0 || a.boost > 0.05 ? 0 : 1
        const grazeWave = Math.pow(Math.max(0, sin(t * 0.36 + a.phase * 1.4)), 4) * grazingSuppress
        a.head.rotation.x =
          grazeWave * 0.56 + munch * 0.36 - (happy * 0.22 + a.boost * 0.24) + sin(t * 1.3 + a.phase) * 0.04
        a.head.rotation.y = sin(t * 0.55 + a.phase) * 0.22
        a.head.rotation.z = sin(t * 0.9 + a.phase) * 0.05

        const tailRate = 1.9 + (munch + happy + a.boost) * 5.2
        a.tail.rotation.z = sin(t * tailRate + a.phase) * (0.16 + happy * 0.18)
        a.tail.rotation.x = 0.08 + Math.abs(cos(t * tailRate * 0.7)) * 0.08

        const shScale = clamp(1 - pranceHop * 0.45, 0.7, 1)
        a.shadow.position.set(cx, gy + 0.04, cz)
        a.shadow.rotation.z = -a.root.rotation.y
        a.shadow.scale.setScalar(shScale)
        a.proxy.position.set(cx, cy + 0.95, cz)
      }
    },
  }
}

function buildCabinCats(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const shMap = chickShadowTexture()

  // Gigio (black & white tuxedo) & Loki (light grey/cream, icy-blue eyes) together beside the cabin;
  // Eagle (fluffy brown/white guardian with grumpy smorfia) perched on top of the red roof ridge (y=5.787).
  const configs: {
    id: 'gigio' | 'loki' | 'eagle'
    variant: number
    x: number
    z: number
    fixedY?: number
    scale: number
    yaw: number
    phase: number
  }[] = [
    { id: 'gigio', variant: 0, x: 13.55, z: -12.35, scale: 0.9, yaw: -0.25, phase: 0.2 },
    { id: 'loki', variant: 1, x: 14.35, z: -12.15, scale: 0.92, yaw: -0.58, phase: 2.1 },
    { id: 'eagle', variant: 2, x: 11.8, z: -16.15, fixedY: 5.76, scale: 0.98, yaw: -0.18, phase: 4.0 },
  ]

  const actors = configs.map((cfg) => {
    const parts = extraAnimal('gatto', cfg.variant)
    const gy = cfg.fixedY ?? ground(cfg.x, cfg.z)
    parts.root.scale.setScalar(cfg.scale)
    parts.root.position.set(cfg.x, gy, cfg.z)
    parts.root.rotation.y = cfg.yaw
    root.add(parts.root)

    const isEagle = cfg.id === 'eagle'
    const sh = new T.Mesh(
      new T.PlaneGeometry(isEagle ? 0.58 : 0.72, isEagle ? 0.74 : 0.72),
      new T.MeshBasicMaterial({
        map: shMap,
        transparent: true,
        depthWrite: false,
        opacity: isEagle ? 0.36 : 0.46,
      }),
    )
    sh.rotation.x = -pi / 2
    sh.position.set(cfg.x, isEagle ? 5.795 : gy + 0.04, cfg.z)
    root.add(sh)

    const proxy = makeHitProxy(0.56, cfg.x, gy + 0.42, cfg.z, { kind: 'cat', id: cfg.id })
    root.add(proxy)
    hitTargets.push(proxy)

    return {
      ...cfg,
      ...parts,
      homeY: gy,
      shadow: sh,
      proxy,
      boost: 0,
      pos: [cfg.x, gy, cfg.z] as XYZ,
    }
  })

  return {
    group: root,
    boost(id: 'gigio' | 'loki' | 'eagle'): XYZ | null {
      const a = actors.find((item) => item.id === id)
      if (!a) return null
      a.boost = 1.0
      return [a.pos[0], a.pos[1], a.pos[2]]
    },
    getCatPositions(): { gigio: XYZ; loki: XYZ; eagle: XYZ } {
      return {
        gigio: actors[0].pos,
        loki: actors[1].pos,
        eagle: actors[2].pos,
      }
    },
    getGroundCenter(): XYZ {
      return [
        (actors[0].pos[0] + actors[1].pos[0]) * 0.5,
        (actors[0].pos[1] + actors[1].pos[1]) * 0.5,
        (actors[0].pos[2] + actors[1].pos[2]) * 0.5,
      ]
    },
    getEaglePos(): XYZ {
      return actors[2].pos
    },
    getGroundMouth(): AnimalMouth {
      return {
        pos: mouthFrom(actors[0].pos, actors[0].root.rotation.y, 0.46 * actors[0].scale, 0.49 * actors[0].scale),
        secondaryPos: mouthFrom(
          actors[1].pos,
          actors[1].root.rotation.y,
          0.46 * actors[1].scale,
          0.49 * actors[1].scale,
        ),
      }
    },
    getEagleMouth(): AnimalMouth {
      return {
        pos: mouthFrom(actors[2].pos, actors[2].root.rotation.y, 0.48 * actors[2].scale, 0.49 * actors[2].scale),
      }
    },
    update(t: number, dt: number, feed?: FeedReaction) {
      for (const a of actors) {
        const isEagle = a.id === 'eagle'
        const munch = (isEagle ? feed?.id === 'eagle' : feed?.id === 'gatti') ? (feed?.munch ?? 0) : 0
        const happy = (isEagle ? feed?.id === 'eagle' : feed?.id === 'gatti') ? (feed?.happy ?? 0) : 0

        if (t === 0) {
          a.boost = 0
          a.pos[0] = a.x
          a.pos[1] = a.homeY
          a.pos[2] = a.z
          a.root.position.set(a.x, a.homeY, a.z)
          a.root.rotation.set(0, a.yaw, 0)
          a.root.scale.setScalar(a.scale)
          a.head.rotation.set(isEagle ? 0.14 : 0, 0, 0)
          a.tail.rotation.set(0, 0, 0)
          a.shadow.position.set(a.x, isEagle ? 5.795 : a.homeY + 0.04, a.z)
          a.shadow.scale.setScalar(1)
          a.proxy.position.set(a.x, a.homeY + 0.42, a.z)
          continue
        }

        a.boost = Math.max(0, a.boost - dt * 1.3)
        const hopAmp = isEagle ? 0.22 : 0.26
        const hop = sin(a.boost * pi) * 0.28 + happy * hopAmp
        const cy = a.homeY + hop

        a.pos[0] = a.x
        a.pos[1] = cy
        a.pos[2] = a.z
        a.root.position.set(a.x, cy, a.z)
        a.root.scale.y = a.scale * (1 + sin(t * 2.1 + a.phase) * 0.02 + munch * 0.05 + happy * 0.08)

        if (isEagle) {
          // Eagle slowly sweeps the valley below with a vigilant downward watch
          a.root.rotation.y = a.yaw + sin(t * 0.22) * 0.08
          a.root.rotation.z = sin(t * 10) * happy * 0.06
          a.head.rotation.y = sin(t * 0.55) * (munch > 0 ? 0.15 : 0.52)
          a.head.rotation.x = 0.15 + sin(t * 0.9) * 0.04 + munch * 0.42
          a.tail.rotation.z = sin(t * (1.4 + (munch + happy) * 6.5)) * (0.26 + happy * 0.22)
        } else {
          // Gigio & Loki lounge cozy side-by-side glancing at each other & visitors
          a.root.rotation.y = a.yaw + sin(t * 0.42 + a.phase) * 0.16
          a.root.rotation.z = sin(t * 9 + a.phase) * (happy * 0.08 + a.boost * 0.04)
          a.head.rotation.y = sin(t * 0.85 + a.phase) * 0.28
          a.head.rotation.x = sin(t * 1.4 + a.phase) * 0.05 + munch * 0.45
          a.tail.rotation.z = sin(t * (2.2 + (munch + happy) * 7.5) + a.phase) * (0.22 + happy * 0.24)
        }

        const shScale = clamp(1 - hop * 0.65, 0.62, 1)
        a.shadow.position.set(a.x, isEagle ? 5.795 : a.homeY + 0.04, a.z)
        a.shadow.scale.setScalar(shScale)
        a.proxy.position.set(a.x, cy + 0.42, a.z)
      }
    },
  }
}

export function createExpansions() {
  const group = new T.Group()
  const hitTargets: T.Object3D[] = []

  const cave = buildCrystalCaveAndXylophone(hitTargets)
  const plateau = buildDandelionPlateauAndZipline(hitTargets)
  const lagoon = buildTurtleLagoonAndFerry(hitTargets)
  const terrace = buildSunflowerTerraceAndHoneyScrew(hitTargets)
  const snowChute = buildWinterSnowChute()
  const notes = buildBeaNotes(hitTargets)
  const chicks = buildCabinChicks(hitTargets)
  const horses = buildWhiteHorses(hitTargets)
  const cats = buildCabinCats(hitTargets)

  group.add(
    cave.group,
    plateau.group,
    lagoon.group,
    terrace.group,
    snowChute.group,
    notes.group,
    chicks.group,
    horses.group,
    cats.group,
  )

  function update(
    t: number,
    dt: number,
    moodVal: number,
    seasonWeights: T.Vector4,
    windBoost: number,
    feedReact?: FeedReaction,
  ) {
    cave.update(t, dt, feedReact)
    plateau.update(t, dt, windBoost, feedReact)
    lagoon.update(t, dt, feedReact)
    terrace.update(t, dt, feedReact)
    snowChute.update(t, seasonWeights.w)
    notes.update(t, moodVal)
    chicks.update(t, dt, feedReact)
    horses.update(t, dt, feedReact)
    cats.update(t, dt, feedReact)
  }

  function trigger(
    kind: 'dandelion' | 'contraption' | 'chick' | 'cat' | 'horse',
    id: string,
    idx: number,
    t: number,
  ): XYZ | null {
    if (kind === 'dandelion') return plateau.blowDandelion(idx, t)
    if (kind === 'chick') return chicks.boost(id as 'leo' | 'bea')
    if (kind === 'cat') return cats.boost(id as 'gigio' | 'loki' | 'eagle')
    if (kind === 'horse') return horses.boost(idx)
    if (id === 'xilofono') cave.boost()
    else if (id === 'teleferica') plateau.boost()
    else if (id === 'traghetto') lagoon.boost()
    else if (id === 'coclea') terrace.boost()
    return null
  }

  function getExtraAnimalPos(id: ExtraSpecies): XYZ {
    if (id === 'lontra') return cave.getOtterPos()
    if (id === 'coniglio') return plateau.getBunnyPos()
    if (id === 'tartaruga') return lagoon.getTurtlePos()
    if (id === 'martin') return lagoon.getKingfisherPos()
    if (id === 'riccio') return terrace.getHedgehogPos()
    if (id === 'cavalli') return horses.getPairCenter()
    if (id === 'gatti') return cats.getGroundCenter()
    if (id === 'eagle') return cats.getEaglePos()
    return chicks.getPairCenter()
  }

  function getExtraMouth(id: ExtraSpecies): AnimalMouth {
    if (id === 'lontra') return cave.getOtterMouth()
    if (id === 'coniglio') return plateau.getBunnyMouth()
    if (id === 'tartaruga') return lagoon.getTurtleMouth()
    if (id === 'martin') return lagoon.getKingfisherMouth()
    if (id === 'riccio') return terrace.getHedgehogMouth()
    if (id === 'cavalli') return horses.getPairMouth()
    if (id === 'gatti') return cats.getGroundMouth()
    if (id === 'eagle') return cats.getEagleMouth()
    return chicks.getPairMouth()
  }

  return {
    group,
    hitTargets,
    update,
    trigger,
    getNotePos: notes.getNotePos,
    getChickPositions: chicks.getChickPositions,
    getCatPositions: cats.getCatPositions,
    getExtraAnimalPos,
    getExtraMouth,
  }
}
