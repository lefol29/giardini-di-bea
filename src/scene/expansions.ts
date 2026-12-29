import * as T from 'three'
import { Batch, type XYZ, pi, sin, cos, clamp } from './model'
import { ground } from './landscape'
import { extraAnimal } from './animals'
import { beaNoteIds, beaNotes, type BeaNoteId } from '../guide'

export type HitMeta =
  | { kind: 'note'; id: BeaNoteId }
  | { kind: 'dandelion'; idx: number }
  | { kind: 'contraption'; id: string }
  | { kind: 'chick'; id: 'leo' | 'bea' }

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
  const xx = -1.85,
    xz = -9.4
  const xy = Math.max(0.28, ground(xx, xz))

  // Hydro-Xylophone bamboo cradle
  const st = new Batch()
  for (const dz of [-0.28, 0.28]) {
    st.stick('#6b4125', [xx - 0.52, xy - 0.08, xz + dz], [xx - 0.52, xy + 0.52, xz + dz], 0.052, 0.045, 6)
    st.stick('#6b4125', [xx + 0.52, xy - 0.08, xz + dz], [xx + 0.52, xy + 0.44, xz + dz], 0.052, 0.045, 6)
  }
  st.stick('#82502e', [xx - 0.55, xy + 0.46, xz - 0.28], [xx + 0.55, xy + 0.4, xz - 0.28], 0.048, 0.048, 6)
  st.stick('#82502e', [xx - 0.55, xy + 0.46, xz + 0.28], [xx + 0.55, xy + 0.4, xz + 0.28], 0.048, 0.048, 6)
  // Upper mini spout
  st.stick('#5e9638', [xx - 0.65, xy + 1.05, xz - 0.15], [xx - 0.35, xy + 0.85, xz], 0.06, 0.052, 6)
  root.add(st.mesh())

  // 3 stepped colorful bamboo-crystal xylophone bars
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

  // Tipping pebble mallet powered by waterfall splash
  const mallet = new T.Group()
  mallet.position.set(xx - 0.58, xy + 0.72, xz)
  const mb = new Batch()
  mb.stick('#8ab846', [0, 0, 0], [0.35, 0.04, 0], 0.04, 0.036, 5)
  mb.ball('#d8dee6', [0.36, 0.04, 0], [0.1, 0.09, 0.1], undefined, 1)
  mallet.add(mb.mesh())
  root.add(mallet)

  // 3 rising pastel music-sparkle gems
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
  const otterHome: XYZ = [-2.15, Math.max(0.28, ground(-2.15, -10.4)), -10.4]
  otter.root.scale.setScalar(0.84)
  otter.root.position.set(...otterHome)
  otter.root.rotation.y = 0.62
  root.add(otter.root)

  const proxy = makeHitProxy(1.05, xx, xy + 0.55, xz, { kind: 'contraption', id: 'xilofono' })
  root.add(proxy)
  hitTargets.push(proxy)

  let boostEnergy = 0
  return {
    group: root,
    boost() {
      boostEnergy = 1.0
    },
    update(t: number, dt: number) {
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

      // Otter animation (t === 0 stays pinned at home)
      if (t === 0) {
        otter.root.position.set(...otterHome)
        otter.root.rotation.set(0, 0.62, 0)
        return
      }
      const p = (t * 0.115) % 1
      if (p < 0.28) {
        // Cozy on top ledge near crystal cave
        const u = p / 0.28
        otter.root.position.set(-2.35 + u * 0.2, ground(-2.35 + u * 0.2, -10.55) + 0.06, -10.55 + u * 0.15)
        otter.root.rotation.set(0.08, 0.58 + sin(t * 2) * 0.15, 0)
      } else if (p < 0.46) {
        // Joyful slide down wet stone into waterfall pool
        const u = (p - 0.28) / 0.18
        otter.root.position.set(-2.15 + u * 1.15, 0.92 * (1 - u) + 0.05, -10.4 + u * 1.3)
        otter.root.rotation.set(0.45 * (1 - u), 0.72, 0)
      } else if (p < 0.82) {
        // Playful swim loop in the turquoise pool
        const u = (p - 0.46) / 0.36
        const ang = u * pi * 2
        const sx = -0.75 + cos(ang) * 0.85
        const sz = -8.75 + sin(ang) * 0.78
        otter.root.position.set(sx, -0.02 + sin(t * 4.5) * 0.05, sz)
        otter.root.rotation.set(-0.08, Math.atan2(-sin(ang) * 0.85, cos(ang) * 0.78), 0)
      } else {
        // Hop back up beside cave
        const u = (p - 0.82) / 0.18
        const bx = 0.1 * (1 - u) - 2.35 * u
        const bz = -8.75 * (1 - u) - 10.55 * u
        const by = ground(bx, bz) + 0.05 + sin(u * pi) * 0.42
        otter.root.position.set(bx, by, bz)
        otter.root.rotation.set(0, Math.atan2(-2.45, -1.8), 0)
      }
      otter.head.rotation.y = sin(t * 2.1) * 0.18
      otter.tail.rotation.y = sin(t * 5.2) * 0.24
    },
  }
}

function buildDandelionPlateauAndZipline(hitTargets: T.Object3D[]) {
  const root = new T.Group()

  // 8 interactive Dandelions on Layer 0
  const dCoords: [number, number][] = [
    [-8.6, -5.8],
    [-9.8, -6.9],
    [-7.5, -6.8],
    [-10.4, -4.9],
    [-5.5, 4.9],
    [5.4, -6.6],
    [8.6, -8.5],
    [9.4, -4.5],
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

    // Fluffy white-cream glowing dandelion head
    const head = new T.Group()
    head.position.set(0, 0.76, 0)
    const hb = new Batch()
    hb.ball('#fffdf4', [0, 0, 0], [0.24, 0.24, 0.24], undefined, 1)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * pi * 2
      hb.ball('#ffffff', [cos(a) * 0.18, sin(k * 1.7) * 0.1, sin(a) * 0.18], [0.09, 0.09, 0.09], undefined, 0)
    }
    const hMesh = hb.mesh(false)
    head.add(hMesh)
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
    [-9.1, -7.2],
    [-8.1, -6.5],
    [-8.7, -5.8],
  ]
  const bBStops: [number, number][] = [
    [-7.4, -6.5],
    [-8.2, -7.7],
    [-7.0, -7.4],
  ]
  bunnyA.root.scale.setScalar(0.84)
  bunnyB.root.scale.setScalar(0.76)
  bunnyA.root.position.set(bAStops[0][0], ground(...bAStops[0]), bAStops[0][1])
  bunnyA.root.rotation.y = 0.52
  bunnyB.root.position.set(bBStops[0][0], ground(...bBStops[0]), bBStops[0][1])
  bunnyB.root.rotation.y = -0.35
  root.add(bunnyA.root, bunnyB.root)

  // Wind-powered Carrot Zipline between (-10.5, -7.6) and (-6.5, -6.4)
  const ax = -10.5,
    az = -7.6,
    bx = -6.5,
    bz = -6.4
  const ay = ground(ax, az) + 2.35
  const by = ground(bx, bz) + 1.55
  const towers = new Batch()
  towers.stick('#e6dcc8', [ax, ground(ax, az) - 0.15, az], [ax, ay + 0.25, az], 0.085, 0.07, 6)
  towers.stick('#e6dcc8', [bx, ground(bx, bz) - 0.15, bz], [bx, by + 0.25, bz], 0.085, 0.07, 6)
  // Taut vine cable
  towers.stick('#4c9436', [ax, ay, az], [bx, by, bz], 0.024, 0.024, 5)
  root.add(towers.mesh())

  // Spinning mini windmill atop lower tower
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

  // Gliding carrot basket with white dandelion-fluff wind sail
  const basket = new T.Group()
  const kb = new Batch()
  kb.tube('#b87d44', [0, -0.58, 0], 0.28, 0.22, 0.28, 8)
  kb.stick('#4c9436', [0, 0, 0], [-0.22, -0.46, 0], 0.018, 0.018, 4)
  kb.stick('#4c9436', [0, 0, 0], [0.22, -0.46, 0], 0.018, 0.018, 4)
  // Cute orange carrots sticking up inside basket
  for (const [cx, cz] of [
    [-0.08, 0.05],
    [0.08, -0.04],
    [0.0, 0.08],
  ]) {
    kb.tube('#f27920', [cx, -0.38, cz], 0.065, 0.03, 0.24, 6, [0.2, cx * 4, 0.1])
    kb.stick('#5bb53b', [cx, -0.26, cz], [cx + 0.04, -0.14, cz], 0.02, 0.014, 4)
  }
  // White dandelion sail above pulley hook
  kb.ball('#fffef5', [0, -0.18, -0.12], [0.22, 0.26, 0.06], [0, 0.2, 0], 1)
  kb.tube('#82502e', [0, 0, 0], 0.09, 0.09, 0.08, 7, [pi / 2, 0, 0])
  basket.add(kb.mesh())
  basket.position.set((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5)
  root.add(basket)

  const proxy = makeHitProxy(1.1, (ax + bx) * 0.5, (ay + by) * 0.5 - 0.2, (az + bz) * 0.5, {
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
    const s = ((u % 1) + 1) % 1 * n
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
    update(t: number, dt: number, windBoost: number) {
      boostEnergy = Math.max(0, boostEnergy - dt * 0.65)
      const breeze = Math.max(windBoost, boostEnergy)

      for (const [i, d] of dandelions.entries()) {
        d.holder.rotation.z = sin(t * (1.8 + breeze * 6) + i) * (0.06 + breeze * 0.22)
        const age = t - d.blownAt
        if (d.blownAt < -100 || age > 22) {
          d.head.scale.setScalar(1)
        } else if (age < 0.35) {
          d.head.scale.setScalar(Math.max(0.01, 1 - age / 0.35))
        } else if (age < 17) {
          d.head.scale.setScalar(0.01)
        } else {
          d.head.scale.setScalar(clamp((age - 17) / 5, 0.01, 1))
        }
      }

      // Windmill & carrot basket zipline
      millAngle += dt * (1.2 + breeze * 8.5)
      mill.rotation.z = millAngle
      zipPhase = (zipPhase + dt * (0.11 + breeze * 0.45)) % 1
      const zPos = 0.5 - 0.5 * cos(zipPhase * pi * 2)
      basket.position.set(ax + (bx - ax) * zPos, ay + (by - ay) * zPos, az + (bz - az) * zPos)
      basket.rotation.z = sin(t * 2.4 + breeze * 3) * (0.05 + breeze * 0.14)

      if (t === 0) return
      const a = sampleHop(bAStops, t * 0.13)
      bunnyA.root.position.set(a.x, ground(a.x, a.z) + a.arc, a.z)
      if (a.moving) bunnyA.root.rotation.y = Math.atan2(a.dx, a.dz)
      bunnyA.head.rotation.x = sin(t * 3.1) * 0.08

      const b = sampleHop(bBStops, t * 0.11 + 0.45)
      bunnyB.root.position.set(b.x, ground(b.x, b.z) + b.arc, b.z)
      if (b.moving) bunnyB.root.rotation.y = Math.atan2(b.dx, b.dz)
      bunnyB.head.rotation.y = sin(t * 2.3) * 0.18
    },
  }
}

function buildTurtleLagoonAndFerry(hitTargets: T.Object3D[]) {
  const root = new T.Group()

  // Pond Turtle sunbathing on sandy islet (-1.8, 0.34, 7.6)
  const turtle = extraAnimal('tartaruga')
  const tHome: XYZ = [-1.75, 0.32, 7.65]
  turtle.root.scale.setScalar(0.84)
  turtle.root.position.set(...tHome)
  turtle.root.rotation.y = 0.52
  root.add(turtle.root)

  // Kingfisher perched on willow branch (-1.05, 1.35, 7.35)
  const king = extraAnimal('martin')
  const kHome: XYZ = [-1.05, 1.36, 7.35]
  king.root.scale.setScalar(0.82)
  king.root.position.set(...kHome)
  king.root.rotation.y = -0.78
  root.add(king.root)

  // Current-driven bark ferry between west bank (-4.1, 0.28, 6.8) and islet (-2.95, 0.3, 7.32)
  const guideVine = new Batch()
  guideVine.stick('#4c9436', [-4.1, 0.34, 6.8], [-2.95, 0.36, 7.32], 0.02, 0.02, 5)
  guideVine.tube('#7a4829', [-4.1, 0.26, 6.8], 0.075, 0.085, 0.55, 6)
  guideVine.tube('#7a4829', [-2.95, 0.28, 7.32], 0.075, 0.085, 0.55, 6)
  // Zigzag bamboo chestnut chute on islet edge
  const cPts: XYZ[] = [
    [-2.72, 0.88, 7.12],
    [-2.25, 0.68, 7.18],
    [-2.58, 0.48, 7.38],
    [-2.08, 0.34, 7.42],
  ]
  for (let i = 0; i < cPts.length - 1; i++) {
    guideVine.stick('#8ab846', cPts[i], cPts[i + 1], 0.06, 0.055, 6)
  }
  guideVine.tube('#b87d44', [-2.05, 0.34, 7.44], 0.14, 0.11, 0.16, 7)
  root.add(guideVine.mesh())

  const ferry = new T.Group()
  const fb = new Batch()
  fb.ball('#8c5530', [0, 0.06, 0], [0.46, 0.09, 0.28], undefined, 1)
  fb.ball('#b07440', [0, 0.11, 0], [0.36, 0.05, 0.2], undefined, 0)
  // Cargo of 2 tiny glossy chestnuts
  fb.ball('#6e361c', [-0.1, 0.17, 0.02], [0.09, 0.085, 0.09], undefined, 1)
  fb.ball('#6e361c', [0.1, 0.17, -0.02], [0.08, 0.08, 0.08], undefined, 1)
  ferry.add(fb.mesh())
  root.add(ferry)

  // Rolling chestnut down the zigzag chute
  const nutBatch = new Batch()
  nutBatch.ball('#6e361c', [0, 0, 0], [0.1, 0.09, 0.1], undefined, 1)
  nutBatch.ball('#d89a56', [0, 0.04, 0.04], [0.065, 0.04, 0.05], undefined, 0)
  const nut = nutBatch.mesh()
  nut.position.set(...cPts[0])
  root.add(nut)

  const proxy = makeHitProxy(1.1, -3.1, 0.45, 7.15, { kind: 'contraption', id: 'traghetto' })
  root.add(proxy)
  hitTargets.push(proxy)

  let nutPhase = 0
  let boostEnergy = 0

  return {
    group: root,
    boost() {
      boostEnergy = 1.0
      nutPhase = 0.02
    },
    update(t: number, dt: number) {
      boostEnergy = Math.max(0, boostEnergy - dt * 0.65)
      const f = 0.5 - 0.5 * cos(t * (0.58 + boostEnergy * 1.4))
      ferry.position.set(-4.1 + f * 1.15, 0.04 + sin(t * 2.5) * 0.025, 6.8 + f * 0.52)
      ferry.rotation.y = 0.42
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
      // Turtle gentle amble on sand
      turtle.root.position.set(tHome[0] + sin(t * 0.16) * 0.28, tHome[1], tHome[2] + cos(t * 0.12) * 0.18)
      turtle.root.rotation.y = 0.52 + sin(t * 0.18) * 0.42
      turtle.head.rotation.y = sin(t * 0.7) * 0.22

      // Kingfisher swoop every ~8 seconds
      const kp = (t * 0.125) % 1
      if (kp < 0.72) {
        king.root.position.set(...kHome)
        king.root.rotation.set(0, -0.78 + sin(t * 1.4) * 0.35, 0)
        king.wings.forEach((w) => (w.rotation.z = 0))
      } else {
        const u = (kp - 0.72) / 0.28
        const arc = sin(u * pi)
        const kx = kHome[0] + sin(u * pi * 2) * 0.72
        const kz = kHome[2] - arc * 1.45
        const ky = kHome[1] * (1 - arc * 0.78) + 0.18
        king.root.position.set(kx, ky, kz)
        king.root.rotation.set(0.22 * cos(u * pi * 2), -0.6 + u * pi * 2, 0)
        const flap = sin(t * 28) * 0.65
        king.wings[0].rotation.z = flap
        king.wings[1].rotation.z = -flap
      }
    },
  }
}

function buildSunflowerTerraceAndHoneyScrew(hitTargets: T.Object3D[]) {
  const root = new T.Group()
  const cx = 8.6,
    cz = -5.2
  const cy = ground(cx, cz)

  // Static wooden cradle & terracotta honey bowl
  const st = new Batch()
  st.stick('#7a4b2a', [cx - 0.42, cy - 0.1, cz], [cx + 0.38, cy + 0.92, cz - 0.18], 0.1, 0.095, 7)
  st.stick('#653b20', [cx - 0.3, cy - 0.1, cz + 0.2], [cx - 0.3, cy + 0.32, cz + 0.2], 0.055, 0.048, 5)
  st.stick('#653b20', [cx + 0.32, cy - 0.1, cz - 0.16], [cx + 0.32, cy + 0.85, cz - 0.16], 0.055, 0.048, 5)
  // Terracotta honey receiving bowl
  st.tube('#c95e3a', [cx + 0.56, ground(cx + 0.56, cz - 0.22) + 0.2, cz - 0.22], 0.28, 0.2, 0.34, 9)
  st.tube('#ffb825', [cx + 0.56, ground(cx + 0.56, cz - 0.22) + 0.34, cz - 0.22], 0.23, 0.23, 0.06, 9)
  root.add(st.mesh())

  // Spinning helical Archimedes screw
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

  // 2 meshing white-and-gold daisy gears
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

  // 4 rising golden honey droplets
  const drops = Array.from({ length: 4 }, () => {
    const db = new Batch()
    db.ball('#ffc42e', [0, 0, 0], [0.085, 0.1, 0.085], undefined, 1)
    const m = db.mesh(false)
    root.add(m)
    return m
  })

  // Woodland Hedgehog waddling among the sunflowers & lavender
  const hog = extraAnimal('riccio')
  const hHome: XYZ = [9.8, ground(9.8, -4.6), -4.6]
  hog.root.scale.setScalar(0.86)
  hog.root.position.set(...hHome)
  hog.root.rotation.y = -0.58
  root.add(hog.root)

  const proxy = makeHitProxy(1.05, cx, cy + 0.48, cz, { kind: 'contraption', id: 'coclea' })
  root.add(proxy)
  hitTargets.push(proxy)

  let gearAngle = 0
  let boostEnergy = 0

  return {
    group: root,
    boost() {
      boostEnergy = 1.0
    },
    update(t: number, dt: number) {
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
      const hx = 9.8 + sin(t * 0.28) * 0.65
      const hz = -4.6 + cos(t * 0.28) * 0.55
      hog.root.position.set(hx, ground(hx, hz) + Math.abs(sin(t * 3.5)) * 0.025, hz)
      hog.root.rotation.y = Math.atan2(cos(t * 0.28) * 0.65, -sin(t * 0.28) * 0.55)
      hog.head.rotation.y = sin(t * 2.6) * 0.16
    },
  }
}

function buildWinterSnowChute() {
  const root = new T.Group()
  const sx = 8.4,
    sz = -11.9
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
    oasi: [2.25, 1.8, -5.88],
    castori: [-5.8, ground(-5.8, 2.75) + 0.08, 2.75],
    ingegnere: [-6.15, ground(-6.15, -1.25) + 0.12, -1.25],
    bionda: [9.3, ground(9.3, -4.3) + 0.12, -4.3],
    lanterna: [5.55, ground(5.55, -10.8) + 0.08, -10.8],
    ciukci: [-1.4, 0.34, 7.65],
  }

  const sparkles: { mesh: T.Mesh; baseY: number; phase: number }[] = []
  let lanternMat: T.MeshBasicMaterial | null = null

  for (const [idx, id] of beaNoteIds.entries()) {
    const [x, y, z] = noteCoords[id]
    const g = new T.Group()
    g.position.set(x, y, z)
    const b = new Batch()

    if (id === 'oasi') {
      // Open cream notebook with red ribbon on wooden bridge rail
      b.box('#78452a', [0, 0, 0], [0.46, 0.05, 0.32], [0.1, 0.25, 0])
      b.box('#fff9eb', [-0.1, 0.035, 0], [0.2, 0.035, 0.28], [0.1, 0.25, 0.06])
      b.box('#fff9eb', [0.1, 0.035, 0], [0.2, 0.035, 0.28], [0.1, 0.25, -0.06])
      b.box('#d93b44', [0.02, 0.06, 0.06], [0.035, 0.02, 0.24], [0.1, 0.25, 0])
    } else if (id === 'castori') {
      // Wooden & brass binoculars resting on a smooth stone
      b.gem('#8c8c7c', [0, 0, 0], [0.28, 0.14, 0.24], undefined, 0.25)
      b.tube('#d9a043', [-0.08, 0.18, 0], 0.06, 0.075, 0.26, 7, [pi / 2, 0, 0.25])
      b.tube('#d9a043', [0.08, 0.18, 0], 0.06, 0.075, 0.26, 7, [pi / 2, 0, 0.25])
      b.box('#5e3820', [0, 0.18, 0], [0.16, 0.05, 0.06], [0, 0.25, 0])
    } else if (id === 'ingegnere') {
      // Rolled blueprint scroll + golden mini gear
      b.tube('#e8f2f8', [0, 0.12, 0], 0.09, 0.09, 0.48, 8, [0, 0.4, pi / 2])
      b.tube('#d93b44', [0, 0.12, 0], 0.1, 0.1, 0.05, 8, [0, 0.4, pi / 2])
      b.tube('#f2b632', [0.16, 0.09, 0.18], 0.16, 0.16, 0.06, 8)
    } else if (id === 'bionda') {
      // Woven straw sunhat with emerald ribbon & daisy
      b.tube('#f2cc6c', [0, 0.04, 0], 0.38, 0.42, 0.05, 10)
      b.tube('#f7d87c', [0, 0.16, 0], 0.21, 0.25, 0.22, 10)
      b.tube('#2e8c56', [0, 0.09, 0], 0.255, 0.255, 0.055, 10)
      b.ball('#fffaf0', [0.22, 0.12, 0.12], [0.08, 0.06, 0.08], undefined, 0)
      b.ball('#ffb825', [0.24, 0.14, 0.14], [0.035, 0.035, 0.035], undefined, 0)
    } else if (id === 'lanterna') {
      // Brass porch lantern with glowing glass core
      b.stick('#6c4024', [0, -0.05, 0], [0, 0.52, 0], 0.045, 0.04, 5)
      b.tube('#b8893c', [0, 0.42, 0], 0.15, 0.18, 0.07, 7)
      b.tube('#b8893c', [0, 0.12, 0], 0.15, 0.15, 0.06, 7)
      lanternMat = new T.MeshBasicMaterial({ color: '#ffdf6b', toneMapped: false })
      const glass = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.24, 8), lanternMat)
      glass.position.set(0, 0.27, 0)
      g.add(glass)
    } else {
      // Glowing glass star-jar with cork stopper on the turtle islet
      b.tube('#c9f6ff', [0, 0.18, 0], 0.13, 0.15, 0.3, 8)
      b.tube('#9c6434', [0, 0.36, 0], 0.09, 0.1, 0.09, 7)
      b.ball('#ffe866', [0, 0.2, 0], [0.085, 0.085, 0.085], undefined, 0)
    }
    if (b.vertex.length) g.add(b.mesh())
    root.add(g)

    // Floating golden diamond sparkle above each note
    const spGeo = new T.OctahedronGeometry(0.14, 0)
    const spMat = new T.MeshBasicMaterial({ color: '#ffe473', toneMapped: false })
    const sp = new T.Mesh(spGeo, spMat)
    const baseY = y + 0.62
    sp.position.set(x, baseY, z)
    root.add(sp)
    sparkles.push({ mesh: sp, baseY, phase: idx * 1.1 })

    const proxy = makeHitProxy(0.72, x, y + 0.32, z, { kind: 'note', id })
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
    { id: 'leo', variant: 1, x: 5.82, z: -9.66, yOff: 0, yaw: 0.36, phase: 0.0, wander: 0.09 },
    { id: 'bea', variant: 0, x: 6.56, z: -9.92, yOff: 0.075, yaw: -0.22, phase: 1.9, wander: 0.06 },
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
    update(t: number, dt: number) {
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

        // Subtle rhythmic mini-hop plus joyful hop boost when tapped
        const idleHop = Math.pow(Math.max(0, sin(t * 2.1 + a.phase * 1.7)), 6) * 0.1
        const boostHop = sin(a.boost * pi) * 0.34
        const cy = gy + idleHop + boostHop

        a.pos[0] = cx
        a.pos[1] = cy
        a.pos[2] = cz
        a.root.position.set(cx, cy, cz)

        // Gentle turning glance toward each other / camera
        a.root.rotation.y = a.yaw + sin(t * 0.65 + a.phase) * 0.24
        a.root.rotation.z = sin(t * 2.2 + a.phase) * (0.04 + a.boost * 0.06)

        // Cute alternating head-pecking dip and glance
        const peckWave = Math.pow(Math.max(0, sin(t * 0.85 + a.phase * 2.1)), 10)
        a.head.rotation.x = peckWave * 0.48 + sin(t * 2.6 + a.phase) * 0.05
        a.head.rotation.y = sin(t * 1.2 + a.phase * 1.3) * 0.22
        a.tail.rotation.y = sin(t * 5.2 + a.phase) * 0.18

        // Happy wing flutter (stronger during mini-hops or after tapping)
        const flapAmp = 0.08 + idleHop * 2.8 + a.boost * 0.72
        const flapFreq = 12 + a.boost * 24
        a.wings.forEach((w, j) => {
          w.rotation.z = (j ? 1 : -1) * Math.abs(sin(t * flapFreq + a.phase)) * flapAmp
        })

        const shScale = clamp(1 - (idleHop + boostHop) * 0.65, 0.58, 1)
        a.shadow.position.set(cx, gy + 0.04, cz)
        a.shadow.scale.setScalar(shScale)
        a.proxy.position.set(cx, cy + 0.36, cz)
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

  group.add(
    cave.group,
    plateau.group,
    lagoon.group,
    terrace.group,
    snowChute.group,
    notes.group,
    chicks.group,
  )

  function update(
    t: number,
    dt: number,
    moodVal: number,
    seasonWeights: T.Vector4,
    windBoost: number,
  ) {
    cave.update(t, dt)
    plateau.update(t, dt, windBoost)
    lagoon.update(t, dt)
    terrace.update(t, dt)
    snowChute.update(t, seasonWeights.w)
    notes.update(t, moodVal)
    chicks.update(t, dt)
  }

  function trigger(
    kind: 'dandelion' | 'contraption' | 'chick',
    id: string,
    idx: number,
    t: number,
  ): XYZ | null {
    if (kind === 'dandelion') {
      return plateau.blowDandelion(idx, t)
    }
    if (kind === 'chick') {
      return chicks.boost(id as 'leo' | 'bea')
    }
    if (id === 'xilofono') cave.boost()
    else if (id === 'teleferica') plateau.boost()
    else if (id === 'traghetto') lagoon.boost()
    else if (id === 'coclea') terrace.boost()
    return null
  }

  return {
    group,
    hitTargets,
    update,
    trigger,
    getNotePos: notes.getNotePos,
    getChickPositions: chicks.getChickPositions,
  }
}
