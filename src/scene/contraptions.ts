import * as T from 'three'
import { Batch, type XYZ, pi, sin, cos, clamp } from './model'
import { ground, river, westBrookPoints, eastBrookPoints } from './landscape'
import { northBridgeArch, southBridgeArch } from './path'

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function sampleBrook(points: [number, number][], samples = 26): XYZ[] {
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z], i) => {
      const frac = i / (points.length - 1)
      const mouthBlend = smoothstep(0.7, 1, frac)
      const gy = ground(x, z) + 0.085
      const y = gy * (1 - mouthBlend) + 0.048 * mouthBlend
      return new T.Vector3(x, Math.max(0.048, y), z)
    }),
  )
  const out: XYZ[] = []
  for (let i = 0; i <= samples; i++) {
    const f = i / samples
    const v = curve.getPoint(f)
    const mouthBlend = smoothstep(0.72, 1, f)
    const gy = ground(v.x, v.z) + 0.08
    const y = Math.max(0.045, gy * (1 - mouthBlend) + 0.046 * mouthBlend)
    out.push([v.x, y, v.z])
  }
  return out
}

function buildBrooks() {
  const brookGroup = new T.Group()
  const runners: { pts: XYZ[]; beads: T.Mesh[]; speed: number; phase: number }[] = []

  const configs = [
    { raw: westBrookPoints, speed: 0.24, w0: 0.44, w1: 0.72 },
    { raw: eastBrookPoints, speed: 0.26, w0: 0.42, w1: 0.68 },
  ]

  for (const [idx, cfg] of configs.entries()) {
    const pts = sampleBrook(cfg.raw, 26)
    const b = new Batch()

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]
      const c = pts[i + 1]
      const dx = c[0] - a[0]
      const dz = c[2] - a[2]
      const len = Math.hypot(dx, dz) || 1
      const nx = -dz / len
      const nz = dx / len
      const f0 = i / (pts.length - 1)
      const f1 = (i + 1) / (pts.length - 1)
      const hw0 = (cfg.w0 + (cfg.w1 - cfg.w0) * f0) * 0.5
      const hw1 = (cfg.w0 + (cfg.w1 - cfg.w0) * f1) * 0.5

      const aL: XYZ = [a[0] + nx * hw0, a[1], a[2] + nz * hw0]
      const aR: XYZ = [a[0] - nx * hw0, a[1], a[2] - nz * hw0]
      const cL: XYZ = [c[0] + nx * hw1, c[1], c[2] + nz * hw1]
      const cR: XYZ = [c[0] - nx * hw1, c[1], c[2] - nz * hw1]
      const tint = i % 2 === 0 ? '#2eb8cc' : '#3ec7d9'
      b.tri(aL, aR, cL, '#6ce2ed', '#6ce2ed', tint)
      b.tri(aR, cR, cL, tint, '#6ce2ed', tint)

      // Subtle center sparkling current line
      const aML: XYZ = [a[0] + nx * 0.08, a[1] + 0.014, a[2] + nz * 0.08]
      const aMR: XYZ = [a[0] - nx * 0.08, a[1] + 0.014, a[2] - nz * 0.08]
      const cML: XYZ = [c[0] + nx * 0.08, c[1] + 0.014, c[2] + nz * 0.08]
      const cMR: XYZ = [c[0] - nx * 0.08, c[1] + 0.014, c[2] - nz * 0.08]
      b.tri(aML, aMR, cML, '#c9f8ff', '#a8f0fa', '#d8fcff')
      b.tri(aMR, cMR, cML, '#a8f0fa', '#c9f8ff', '#d8fcff')
    }

    const ribbon = b.mesh(false)
    brookGroup.add(ribbon)

    // Animated foam/water droplets gliding down the brook
    const beads: T.Mesh[] = []
    for (let k = 0; k < 10; k++) {
      const bb = new Batch()
      bb.ball(k % 2 === 0 ? '#e6fdff' : '#8de8f5', [0, 0, 0], [0.1, 0.055, 0.14], undefined, 0)
      const mesh = bb.mesh(false)
      brookGroup.add(mesh)
      beads.push(mesh)
    }
    runners.push({ pts, beads, speed: cfg.speed, phase: idx * 0.37 })
  }

  return {
    group: brookGroup,
    update(t: number) {
      for (const r of runners) {
        const segs = r.pts.length - 1
        for (let k = 0; k < r.beads.length; k++) {
          const p = (t * r.speed + k / r.beads.length + r.phase) % 1
          const posF = p * segs
          const idx = Math.min(segs - 1, Math.floor(posF))
          const frac = posF - idx
          const a = r.pts[idx]
          const c = r.pts[idx + 1]
          const wobble = sin(t * 4.5 + k * 2.1) * 0.08
          const mesh = r.beads[k]
          mesh.position.set(
            a[0] + (c[0] - a[0]) * frac + wobble,
            a[1] + (c[1] - a[1]) * frac + 0.04,
            a[2] + (c[2] - a[2]) * frac,
          )
          const pulse = 0.72 + 0.35 * sin(p * pi)
          mesh.scale.setScalar(pulse)
        }
      }
    },
  }
}

/**
 * Contraption #1: West Brook Waterwheel + Apple Log Chute + Leaf Seesaw
 * Anchored around (-7.2, ground, -0.75)
 */
function buildWestWaterwheel() {
  const root = new T.Group()
  const wx = -10.8
  const wz = -1.2
  const by = ground(wx, wz)

  // Static wooden A-frame trestle, hollowed log chute, and seesaw pivot fork
  const st = new Batch()
  for (const dz of [-0.48, 0.48]) {
    st.stick('#6b3f24', [wx - 0.56, by - 0.25, wz + dz], [wx, by + 0.92, wz + dz], 0.075, 0.06, 6)
    st.stick('#6b3f24', [wx + 0.56, by - 0.25, wz + dz], [wx, by + 0.92, wz + dz], 0.075, 0.06, 6)
  }
  st.stick('#82502e', [wx, by + 0.88, wz - 0.62], [wx, by + 0.88, wz + 0.62], 0.065, 0.065, 7)

  // Slanted hollowed split-log chute sloping from apple tree side down to seesaw
  const chuteStart: XYZ = [-11.6, by + 1.92, -1.7]
  const chuteEnd: XYZ = [-9.3, by + 0.72, -1.0]
  st.stick('#8c5530', chuteStart, chuteEnd, 0.14, 0.13, 7)
  // Raised side rails along the chute
  st.stick('#a86c3e', [-11.6, by + 2.02, -1.84], [-9.3, by + 0.82, -1.14], 0.048, 0.045, 5)
  st.stick('#a86c3e', [-11.6, by + 2.02, -1.56], [-9.3, by + 0.82, -0.86], 0.048, 0.045, 5)
  // Support stilts under chute
  st.stick('#623a21', [-11.5, ground(-11.5, -1.7) - 0.15, -1.7], [-11.5, by + 1.88, -1.7], 0.065, 0.055, 6)
  st.stick('#623a21', [-10.05, ground(-10.05, -1.23) - 0.15, -1.23], [-10.05, by + 1.05, -1.23], 0.06, 0.05, 6)
  // Fork pivot for the leaf seesaw
  const pivX = -8.85
  const pivZ = -0.9
  const pivY = ground(pivX, pivZ) + 0.44
  st.stick('#6c4024', [pivX, ground(pivX, pivZ) - 0.15, pivZ], [pivX, pivY, pivZ], 0.075, 0.065, 6)
  st.tube('#8b5732', [pivX, pivY, pivZ], 0.11, 0.11, 0.08, 7)
  root.add(st.mesh())

  // Spinning 8-paddle wooden waterwheel
  const wheel = new T.Group()
  wheel.position.set(wx, by + 0.88, wz)
  const wb = new Batch()
  wb.tube('#6c3f24', [0, 0, 0], 0.18, 0.18, 0.64, 8, [pi / 2, 0, 0])
  for (let i = 0; i < 8; i++) {
    const a = (i * pi * 2) / 8
    wb.stick('#9a6239', [0, 0, -0.22], [cos(a) * 0.78, sin(a) * 0.78, -0.22], 0.042, 0.036, 5)
    wb.stick('#9a6239', [0, 0, 0.22], [cos(a) * 0.78, sin(a) * 0.78, 0.22], 0.042, 0.036, 5)
    wb.box('#be804c', [cos(a) * 0.72, sin(a) * 0.72, 0], [0.065, 0.26, 0.56], [0, 0, a])
    // Connecting rim arc segment
    const nextA = ((i + 1) * pi * 2) / 8
    wb.stick(
      '#7a4829',
      [cos(a) * 0.66, sin(a) * 0.66, -0.22],
      [cos(nextA) * 0.66, sin(nextA) * 0.66, -0.22],
      0.036,
      0.036,
      5,
    )
    wb.stick(
      '#7a4829',
      [cos(a) * 0.66, sin(a) * 0.66, 0.22],
      [cos(nextA) * 0.66, sin(nextA) * 0.66, 0.22],
      0.036,
      0.036,
      5,
    )
  }
  wheel.add(wb.mesh())
  root.add(wheel)

  // Gentle splashing foam puffs under the waterwheel
  const wheelFoam: T.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const fb = new Batch()
    fb.gem('#e8fdff', [0, 0, 0], [0.13, 0.1, 0.14], undefined, 0.2)
    const m = fb.mesh(false)
    m.position.set(wx + 0.25 + (i - 1.5) * 0.22, by + 0.14, wz + (i % 2 === 0 ? 0.16 : -0.16))
    wheelFoam.push(m)
    root.add(m)
  }

  // Wooden trip lever at top of chute releasing the apple
  const lever = new T.Group()
  lever.position.set(-11.72, by + 2.28, -1.7)
  const lb = new Batch()
  lb.stick('#804c2b', [-0.32, 0.08, 0], [0.22, -0.05, 0], 0.045, 0.038, 6)
  lb.ball('#61ad3b', [-0.32, 0.14, 0], [0.15, 0.055, 0.11], [0, 0, 0.2], 0)
  lever.add(lb.mesh())
  root.add(lever)

  // Rolling glossy red apple
  const apple = new T.Group()
  const ab = new Batch()
  ab.ball('#ef3538', [0, 0, 0], [0.165, 0.155, 0.165], undefined, 2)
  ab.stick('#55331a', [0, 0.13, 0], [0.03, 0.24, 0], 0.02, 0.015, 5)
  ab.ball('#5ab538', [0.08, 0.2, 0], [0.08, 0.035, 0.045], [0, 0, 0.4], 0)
  apple.add(ab.mesh())
  root.add(apple)

  // Wooden leaf seesaw at the bottom of the chute
  const seesaw = new T.Group()
  seesaw.position.set(pivX, pivY + 0.06, pivZ)
  const sb = new Batch()
  sb.box('#a86e3d', [0, 0, 0], [1.18, 0.075, 0.32])
  // Green leaf scoop pan on left end & splash cup on right end
  sb.ball('#62b53e', [-0.52, 0.06, 0], [0.24, 0.06, 0.24], undefined, 1)
  sb.tube('#3dc4d6', [0.5, 0.08, 0], 0.18, 0.14, 0.1, 8)
  seesaw.add(sb.mesh())
  root.add(seesaw)

  // Droplets tossed when the seesaw tips
  const splashDrops: T.Mesh[] = []
  for (let i = 0; i < 6; i++) {
    const db = new Batch()
    db.ball(i % 2 === 0 ? '#8cf0ff' : '#ffffff', [0, 0, 0], [0.068, 0.092, 0.068], undefined, 0)
    const dm = db.mesh(false)
    dm.visible = false
    splashDrops.push(dm)
    root.add(dm)
  }

  let wheelAngle = 0
  let boostEnergy = 0
  let applePhase = 0.0
  let lastT = 0

  return {
    group: root,
    boost() {
      boostEnergy = 1.0
      applePhase = 0.14
    },
    update(t: number) {
      const dt = t === 0 ? 0 : clamp(t - lastT, 0, 0.05)
      lastT = t
      boostEnergy = Math.max(0, boostEnergy - dt * 0.75)

      // Bottom paddles push downstream (+X)
      wheelAngle += dt * (1.85 + boostEnergy * 4.2)
      wheel.rotation.z = t === 0 ? 0 : wheelAngle
      for (const [i, f] of wheelFoam.entries()) {
        const s = 0.72 + 0.42 * absSin(t * 4.2 + i * 1.6) + boostEnergy * 0.25
        f.scale.set(s, s * 0.85, s)
      }

      if (t === 0) applePhase = 0
      else applePhase = (applePhase + dt * (1 / 6) * (1 + boostEnergy * 1.3)) % 1
      const p = applePhase
      // Lever gently nods to release apple
      lever.rotation.z = p < 0.14 ? sin((p / 0.14) * pi) * 0.42 : 0

      // Rolling red apple synchronized with chute & seesaw
      if (p < 0.14) {
        apple.visible = true
        apple.position.set(chuteStart[0], chuteStart[1] + 0.42, chuteStart[2])
        apple.rotation.set(0, 0, 0)
        apple.scale.setScalar(1)
      } else if (p < 0.28) {
        const u = (p - 0.14) / 0.14
        apple.visible = true
        apple.position.set(chuteStart[0], chuteStart[1] + 0.42 - u * u * 0.26, chuteStart[2])
        apple.rotation.z = -u * 1.2
        apple.scale.setScalar(1)
      } else if (p < 0.68) {
        const u = (p - 0.28) / 0.4
        const ease = u * u * (0.4 + 0.6 * u)
        apple.visible = true
        apple.position.set(
          chuteStart[0] + (chuteEnd[0] - chuteStart[0]) * ease,
          chuteStart[1] + (chuteEnd[1] - chuteStart[1]) * ease + 0.17,
          chuteStart[2] + (chuteEnd[2] - chuteStart[2]) * ease,
        )
        apple.rotation.z = -ease * pi * 3.5
        apple.scale.setScalar(1)
      } else if (p < 0.85) {
        const u = (p - 0.68) / 0.17
        apple.visible = true
        apple.position.set(
          chuteEnd[0] + u * 0.15,
          pivY + 0.24 - u * 0.12,
          pivZ,
        )
        apple.rotation.z = -pi * 3.5 - u * 1.4
        apple.scale.setScalar(1 - Math.max(0, (u - 0.65) / 0.35))
      } else {
        apple.visible = false
      }

      // Seesaw tilts smoothly when the apple lands
      if (p >= 0.68 && p < 0.92) {
        const u = (p - 0.68) / 0.24
        seesaw.rotation.z = sin(u * pi) * 0.36
      } else {
        seesaw.rotation.z = 0
      }

      // Sparkling water droplets tossed into the brook
      if (p >= 0.72 && p < 0.96) {
        const u = (p - 0.72) / 0.24
        for (const [i, d] of splashDrops.entries()) {
          d.visible = true
          const spread = (i - 2.5) * 0.12
          d.position.set(
            pivX + 0.52 + u * (0.65 + (i % 3) * 0.18),
            pivY + 0.18 + sin(u * pi) * (0.68 + (i % 2) * 0.16),
            pivZ + spread * (0.4 + u * 1.2),
          )
          d.scale.setScalar(Math.max(0.05, 1 - u * 0.75))
        }
      } else {
        for (const d of splashDrops) d.visible = false
      }
    },
  }
}

function absSin(x: number) {
  return Math.abs(sin(x))
}

/**
 * Contraption #2: East Brook Bamboo Tipping Fountain (shishi-odoshi) + Leaf Pinwheel + Acorn Bell
 * Anchored around (4.3, ground, -1.95)
 */
function buildEastBambooFountain() {
  const root = new T.Group()
  const gx = 7.8
  const gz = 0.2
  const gy = ground(gx, gz)

  const st = new Batch()
  // Twin wooden Y-forks supporting the pivoting bamboo tube
  for (const dz of [-0.22, 0.22]) {
    st.stick('#6b4125', [gx, gy - 0.15, gz + dz], [gx, gy + 0.88, gz + dz], 0.058, 0.048, 6)
  }
  // Upper angled bamboo water spout
  st.stick('#6c9933', [8.65, gy + 1.56, gz - 0.22], [8.06, gy + 1.22, gz - 0.08], 0.085, 0.075, 8)
  st.stick('#466923', [8.68, gy + 1.56, gz - 0.22], [8.68, gy - 0.15, gz - 0.22], 0.06, 0.052, 6)
  // Mossy knock-stone under the bamboo tube back end
  st.gem('#7b8278', [gx + 0.56, gy + 0.18, gz], [0.28, 0.22, 0.26], [0, 0.4, 0], 0.4)
  st.gem('#60993a', [gx + 0.56, gy + 0.34, gz], [0.22, 0.07, 0.2], undefined, 0.3)
  // Stand for the 6-blade leafy pinwheel
  const pwX = 7.05
  const pwZ = 0.3
  const pwY = ground(pwX, pwZ) + 0.52
  st.stick('#6d4327', [pwX, ground(pwX, pwZ) - 0.12, pwZ], [pwX, pwY, pwZ], 0.052, 0.044, 6)
  // Crooked twig holding the hanging acorn bell
  const bellX = 8.42
  const bellZ = 0.6
  const bellTopY = ground(bellX, bellZ) + 1.38
  st.stick('#6b4125', [bellX + 0.25, ground(bellX, bellZ) - 0.12, bellZ - 0.1], [bellX + 0.18, bellTopY + 0.08, bellZ], 0.052, 0.04, 6)
  st.stick('#6b4125', [bellX + 0.18, bellTopY + 0.08, bellZ], [bellX, bellTopY, bellZ], 0.04, 0.032, 5)
  root.add(st.mesh())

  // Pivoting hollow green-gold bamboo tube
  const tube = new T.Group()
  tube.position.set(gx, gy + 0.88, gz)
  const tb = new Batch()
  tb.stick('#8ab846', [0.62, 0, 0], [-0.62, 0, 0], 0.115, 0.105, 9)
  tb.stick('#c7d66b', [-0.62, 0, 0], [-0.66, 0, 0], 0.095, 0.085, 9)
  tb.tube('#5d8029', [0.22, 0, 0], 0.125, 0.125, 0.05, 9, [0, 0, pi / 2])
  tb.tube('#5d8029', [-0.22, 0, 0], 0.125, 0.125, 0.05, 9, [0, 0, pi / 2])
  tube.add(tb.mesh())
  root.add(tube)

  // Continuous pouring stream droplets from upper spout into bamboo
  const spoutDrops: T.Mesh[] = []
  for (let i = 0; i < 5; i++) {
    const db = new Batch()
    db.ball('#96f2ff', [0, 0, 0], [0.055, 0.082, 0.055], undefined, 0)
    const dm = db.mesh(false)
    spoutDrops.push(dm)
    root.add(dm)
  }

  // Burst of water droplets dumped onto the pinwheel
  const dumpDrops: T.Mesh[] = []
  for (let i = 0; i < 7; i++) {
    const db = new Batch()
    db.ball(i % 2 === 0 ? '#7de8fa' : '#eaffff', [0, 0, 0], [0.068, 0.088, 0.068], undefined, 0)
    const dm = db.mesh(false)
    dm.visible = false
    dumpDrops.push(dm)
    root.add(dm)
  }

  // 6-blade leafy pinwheel
  const pinwheel = new T.Group()
  pinwheel.position.set(pwX, pwY, pwZ + 0.09)
  const pb = new Batch()
  pb.ball('#ffbe33', [0, 0, 0], [0.095, 0.095, 0.075], undefined, 1)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi * 2) / 6
    const col = i % 2 === 0 ? '#68c445' : '#95e056'
    pb.ball(col, [cos(a) * 0.28, sin(a) * 0.28, 0], [0.21, 0.085, 0.03], [0.28, 0, a + 0.25], 1)
  }
  pinwheel.add(pb.mesh())
  root.add(pinwheel)

  // Hanging golden acorn bell
  const bell = new T.Group()
  bell.position.set(bellX, bellTopY, bellZ)
  const bb = new Batch()
  bb.stick('#4f3018', [0, 0, 0], [0, -0.34, 0], 0.018, 0.016, 5)
  bb.ball('#f5bc31', [0, -0.46, 0], [0.135, 0.165, 0.135], undefined, 1)
  bb.ball('#6d3b1e', [0, -0.35, 0], [0.155, 0.085, 0.155], undefined, 1)
  bell.add(bb.mesh())
  root.add(bell)

  let wheelAngle = 0
  let boostEnergy = 0
  let tipPhase = 0
  let lastT = 0

  return {
    group: root,
    boost() {
      boostEnergy = 1.0
      tipPhase = 0.68
    },
    update(t: number, windBoost = 0) {
      const dt = t === 0 ? 0 : clamp(t - lastT, 0, 0.05)
      lastT = t
      boostEnergy = Math.max(0, boostEnergy - dt * 0.7)
      const breeze = Math.max(windBoost, boostEnergy)
      if (t === 0) tipPhase = 0
      else tipPhase = (tipPhase + dt * (1 / 5.5) * (1 + boostEnergy * 1.4)) % 1
      const p = tipPhase

      // Upper spout steady pouring droplets
      for (const [i, d] of spoutDrops.entries()) {
        const u = (t * 2.4 + i / spoutDrops.length) % 1
        d.position.set(8.04 - u * 0.06, gy + 1.18 - u * u * 0.34, gz - 0.06)
        d.scale.setScalar(0.85 + 0.2 * sin(u * pi))
      }

      // Shishi-odoshi bamboo tilt cycle
      if (p < 0.68) {
        const u = p / 0.68
        tube.rotation.z = -0.35 + u * u * 0.72
      } else if (p < 0.78) {
        const u = (p - 0.68) / 0.1
        tube.rotation.z = 0.37 + u * 0.48
      } else if (p < 0.88) {
        const u = (p - 0.78) / 0.1
        tube.rotation.z = 0.85 - u * 1.2
      } else {
        tube.rotation.z = -0.35
      }

      // Water dump splash onto pinwheel
      if (p >= 0.68 && p < 0.88) {
        const u = (p - 0.68) / 0.2
        for (const [i, d] of dumpDrops.entries()) {
          d.visible = true
          d.position.set(
            gx - 0.56 - u * (0.28 + (i % 3) * 0.14),
            gy + 0.64 - u * u * 0.68 + (i % 2) * 0.09,
            gz + ((i % 3) - 1) * 0.11,
          )
          d.scale.setScalar(Math.max(0.08, 1 - u * 0.65))
        }
      } else {
        for (const d of dumpDrops) d.visible = false
      }

      // Pinwheel accelerates on dump & dandelion wind breeze
      const spinSpeed =
        (p >= 0.72 ? 6.8 * Math.exp(-(p - 0.72) * 5.2) + 0.65 : 0.65) + breeze * 9.5
      wheelAngle += dt * spinSpeed
      pinwheel.rotation.z = wheelAngle

      // Acorn bell swings with damped harmonic motion when bamboo knocks back or breeze blows
      if (p >= 0.78) {
        const u = (p - 0.78) / 0.22
        bell.rotation.z = sin(u * pi * 6) * Math.exp(-u * 3.5) * 0.55
      } else {
        bell.rotation.z = sin(t * (1.2 + breeze * 5.5)) * (0.05 + breeze * 0.36)
      }
    },
  }
}

/**
 * Contraption #3: Water-Bucket & Acorn Vine Pulley Counterweight
 * Anchored around (3.9, ground, -4.6)
 */
function buildVinePulley() {
  const root = new T.Group()
  const px = 8.4
  const pz = -2.6
  const py = ground(px, pz)
  const topY = py + 2.55

  // Sturdy wooden tripod/post frame with crossbeam
  const st = new Batch()
  st.stick('#6f4326', [px, py - 0.18, pz], [px, topY + 0.14, pz], 0.12, 0.095, 7)
  // Crossbeam
  st.stick('#8b5732', [px - 0.78, topY, pz], [px + 0.78, topY, pz], 0.075, 0.075, 7)
  // Angle brace struts
  st.stick('#6f4326', [px, topY - 0.48, pz], [px - 0.45, topY, pz], 0.048, 0.048, 5)
  st.stick('#6f4326', [px, topY - 0.48, pz], [px + 0.45, topY, pz], 0.048, 0.048, 5)
  // Rear stabilizing tripod legs
  st.stick('#5e3820', [px - 0.55, ground(px - 0.55, pz - 0.55) - 0.15, pz - 0.55], [px, py + 1.45, pz], 0.068, 0.052, 6)
  st.stick('#5e3820', [px + 0.55, ground(px + 0.55, pz - 0.55) - 0.15, pz - 0.55], [px, py + 1.45, pz], 0.068, 0.052, 6)
  root.add(st.mesh())

  // Spinning wooden pulley wheel at beam center
  const pulleyWheel = new T.Group()
  pulleyWheel.position.set(px, topY, pz + 0.12)
  const pwb = new Batch()
  pwb.tube('#b87d44', [0, 0, 0], 0.24, 0.24, 0.1, 10, [pi / 2, 0, 0])
  pwb.tube('#6b3f24', [0, 0, 0], 0.08, 0.08, 0.14, 7, [pi / 2, 0, 0])
  pwb.box('#d9a05d', [0, 0, 0.06], [0.42, 0.05, 0.03])
  pulleyWheel.add(pwb.mesh())
  root.add(pulleyWheel)

  // Left vine rope + water bucket
  const leftRopeMat = new T.MeshBasicMaterial({ color: '#4c9436' })
  const ropeGeo = new T.CylinderGeometry(0.025, 0.025, 1, 5)
  const leftRope = new T.Mesh(ropeGeo, leftRopeMat)
  const rightRope = new T.Mesh(ropeGeo, leftRopeMat)
  root.add(leftRope, rightRope)

  const leftBucket = new T.Group()
  const lbb = new Batch()
  lbb.tube('#a86e3d', [0, 0, 0], 0.21, 0.17, 0.3, 9)
  lbb.tube('#613920', [0, 0.1, 0], 0.22, 0.22, 0.04, 9)
  lbb.tube('#613920', [0, -0.09, 0], 0.19, 0.19, 0.04, 9)
  // Blue water surface disc inside left bucket
  lbb.tube('#44d1e8', [0, 0.12, 0], 0.18, 0.18, 0.04, 9)
  lbb.stick('#4c9436', [-0.2, 0.14, 0], [0, 0.34, 0], 0.018, 0.018, 5)
  lbb.stick('#4c9436', [0.2, 0.14, 0], [0, 0.34, 0], 0.018, 0.018, 5)
  leftBucket.add(lbb.mesh())
  root.add(leftBucket)

  // Right bucket carrying golden acorn & red berry
  const rightBucket = new T.Group()
  const rbb = new Batch()
  rbb.tube('#b87d44', [0, 0, 0], 0.21, 0.17, 0.3, 9)
  rbb.tube('#613920', [0, 0.1, 0], 0.22, 0.22, 0.04, 9)
  rbb.tube('#613920', [0, -0.09, 0], 0.19, 0.19, 0.04, 9)
  // Golden acorn + bright red berry resting inside
  rbb.ball('#d88c28', [-0.05, 0.18, 0.03], [0.11, 0.13, 0.11], [0.2, 0, 0.2], 1)
  rbb.ball('#61311f', [-0.06, 0.26, 0.03], [0.12, 0.065, 0.12], [0.2, 0, 0.2], 1)
  rbb.ball('#ec3a4c', [0.09, 0.17, -0.04], [0.085, 0.085, 0.085], undefined, 1)
  rbb.stick('#4c9436', [-0.2, 0.14, 0], [0, 0.34, 0], 0.018, 0.018, 5)
  rbb.stick('#4c9436', [0.2, 0.14, 0], [0, 0.34, 0], 0.018, 0.018, 5)
  rightBucket.add(rbb.mesh())
  root.add(rightBucket)

  // Mini splash droplets when left water bucket dips near the bottom
  const dipDrops: T.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const db = new Batch()
    db.ball('#96f2ff', [0, 0, 0], [0.052, 0.072, 0.052], undefined, 0)
    const dm = db.mesh(false)
    dm.visible = false
    dipDrops.push(dm)
    root.add(dm)
  }

  let boostEnergy = 0
  let lastT = 0

  return {
    group: root,
    boost() {
      boostEnergy = 1.0
    },
    update(t: number) {
      const dt = t === 0 ? 0 : clamp(t - lastT, 0, 0.05)
      lastT = t
      boostEnergy = Math.max(0, boostEnergy - dt * 0.7)
      const lift = sin(t * (0.9 + boostEnergy * 1.8)) * (0.62 + boostEnergy * 0.14)
      const midY = py + 1.25
      const ly = midY - lift
      const ry = midY + lift

      pulleyWheel.rotation.z = lift * 2.8

      leftBucket.position.set(px - 0.56, ly, pz + 0.12)
      rightBucket.position.set(px + 0.56, ry, pz + 0.12)

      // Gentle sway & slight tip at bottom of left bucket travel
      const nearBottom = Math.max(boostEnergy * 0.65, clamp((-lift - 0.38) / 0.24, 0, 1))
      leftBucket.rotation.z = nearBottom * 0.24 + sin(t * 1.8) * (0.04 + boostEnergy * 0.18)
      rightBucket.rotation.z = -sin(t * 1.8 + 1) * (0.04 + boostEnergy * 0.16)

      // Update vine rope lengths & centers
      const lLen = Math.max(0.2, topY - (ly + 0.32))
      leftRope.scale.set(1, lLen, 1)
      leftRope.position.set(px - 0.56, ly + 0.32 + lLen * 0.5, pz + 0.12)

      const rLen = Math.max(0.2, topY - (ry + 0.32))
      rightRope.scale.set(1, rLen, 1)
      rightRope.position.set(px + 0.56, ry + 0.32 + rLen * 0.5, pz + 0.12)

      if (nearBottom > 0.2) {
        const u = ((t * 2.5) % 1)
        for (const [i, d] of dipDrops.entries()) {
          d.visible = true
          d.position.set(
            px - 0.72 + (i - 1.5) * 0.12,
            ly + 0.15 + sin(u * pi) * 0.24,
            pz + 0.12 + (i % 2 === 0 ? 0.1 : -0.1),
          )
          d.scale.setScalar(nearBottom * (1 - u * 0.5))
        }
      } else {
        for (const d of dipDrops) d.visible = false
      }
    },
  }
}

/**
 * Gentle rising smoke puffs drifting from the alpine cabin chimney.
 */
function buildChimneySmoke() {
  const root = new T.Group()
  const cx = 11.8 + 1.14
  const cz = -17.6 - 0.402
  const cy = ground(11.8, -17.6) - 0.1 + 4.78
  const puffs: { mesh: T.Mesh; mat: T.MeshBasicMaterial; phase: number }[] = []

  const geo = new T.DodecahedronGeometry(0.24, 0)
  for (let i = 0; i < 7; i++) {
    const mat = new T.MeshBasicMaterial({
      color: '#fffaf0',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
    const mesh = new T.Mesh(geo, mat)
    root.add(mesh)
    puffs.push({ mesh, mat, phase: i / 7 })
  }

  return {
    group: root,
    update(t: number) {
      for (const p of puffs) {
        const u = (t * 0.19 + p.phase) % 1
        p.mesh.position.set(
          cx + u * 1.45 + sin(u * pi * 2 + p.phase * 6) * 0.24,
          cy + u * 3.1,
          cz - u * 0.45 + cos(u * pi * 2) * 0.16,
        )
        const s = 0.55 + u * 1.45
        p.mesh.scale.set(s * 1.1, s * 0.85, s)
        p.mesh.rotation.y = t * 0.4 + p.phase * 5
        p.mat.opacity = sin(u * pi) * 0.58
      }
    },
  }
}

/**
 * Warm glowing cabin windows that softly illuminate at Golden Hour and Twilight.
 */
function buildCabinGlow() {
  const root = new T.Group()
  const x = 11.8
  const z = -17.6
  const y = ground(x, z) - 0.1
  const mat = new T.MeshBasicMaterial({
    color: '#ffd257',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
    side: T.DoubleSide,
  })
  const paneGeo = new T.PlaneGeometry(0.72, 0.86)
  for (const s of [-1, 1]) {
    const frontWin = new T.Mesh(paneGeo, mat)
    frontWin.position.set(x + s * 1.05, y + 1.26, z + 2.13)
    root.add(frontWin)
  }
  const roundWin = new T.Mesh(new T.CircleGeometry(0.28, 12), mat)
  roundWin.position.set(x, y + 2.914, z + 2.23)
  root.add(roundWin)

  // Soft warm radial halo around cabin windows at dusk
  const haloCanvas = document.createElement('canvas')
  haloCanvas.width = haloCanvas.height = 64
  const ctx = haloCanvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255, 212, 96, 0.85)')
  grad.addColorStop(0.45, 'rgba(255, 168, 56, 0.35)')
  grad.addColorStop(1, 'rgba(255, 140, 40, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  const haloMat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(haloCanvas),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    side: T.DoubleSide,
  })
  const haloGeo = new T.PlaneGeometry(2.2, 2.2)
  for (const [hx, hy, hz, sc] of [
    [x - 1.05, y + 1.26, z + 2.22, 0.9],
    [x + 1.05, y + 1.26, z + 2.22, 0.9],
    [x, y + 2.92, z + 2.28, 0.72],
  ] as [number, number, number, number][]) {
    const h = new T.Mesh(haloGeo, haloMat)
    h.position.set(hx, hy, hz)
    h.scale.setScalar(sc)
    root.add(h)
  }

  return {
    group: root,
    update(moodVal: number) {
      const glow = smoothstep(0.35, 1.85, moodVal)
      mat.opacity = glow * 0.98
      haloMat.opacity = glow * 0.92
      root.visible = glow > 0.02
    },
  }
}

/**
 * 6 colorful low-poly butterflies fluttering over wildflowers, orchards, and the cabin garden.
 */
function buildButterflies() {
  const root = new T.Group()
  const configs = [
    { cx: -9.8, cy: 1.7, cz: -4.2, rx: 2.2, rz: 1.8, speed: 0.72, phase: 0.3, col: '#ffe047' },
    { cx: 8.6, cy: 1.6, cz: 2.2, rx: 2.2, rz: 1.9, speed: -0.68, phase: 1.5, col: '#5fd4ff' },
    { cx: 13.6, cy: 2.5, cz: -13.8, rx: 2.1, rz: 1.7, speed: 0.78, phase: 2.6, col: '#ff7d8e' },
    { cx: -10.8, cy: 2.0, cz: 5.4, rx: 2.0, rz: 1.7, speed: 0.65, phase: 3.9, col: '#c78eff' },
    { cx: 9.2, cy: 1.8, cz: 8.8, rx: 2.0, rz: 1.6, speed: -0.75, phase: 5.0, col: '#ffad5c' },
    { cx: 6.4, cy: 1.9, cz: -10.8, rx: 2.1, rz: 1.6, speed: 0.8, phase: 0.9, col: '#7af0b8' },
    { cx: -15.2, cy: 2.6, cz: -14.2, rx: 2.2, rz: 1.8, speed: 0.7, phase: 4.4, col: '#ffb3d6' },
    { cx: 18.2, cy: 2.7, cz: -4.6, rx: 2.1, rz: 1.7, speed: -0.66, phase: 1.9, col: '#ffe77a' },
    { cx: -4.2, cy: 1.9, cz: 13.2, rx: 2.0, rz: 1.5, speed: 0.74, phase: 3.1, col: '#a8f0ff' },
    { cx: 4.6, cy: 2.1, cz: 12.8, rx: 2.0, rz: 1.5, speed: -0.7, phase: 5.7, col: '#ffd280' },
  ]

  const flies = configs.map((cfg) => {
    const holder = new T.Group()
    const bodyBatch = new Batch()
    bodyBatch.stick('#2e2028', [0, 0, -0.09], [0, 0, 0.09], 0.02, 0.022, 5)
    holder.add(bodyBatch.mesh(false))

    const makeWing = (side: number) => {
      const wb = new Batch()
      wb.tri(
        [0, 0, 0.06],
        [side * 0.22, 0.06, 0.14],
        [side * 0.18, 0.02, -0.05],
        cfg.col,
        '#fff9eb',
        cfg.col,
      )
      wb.tri(
        [0, 0, -0.02],
        [side * 0.16, 0.02, -0.04],
        [side * 0.11, -0.02, -0.14],
        cfg.col,
        cfg.col,
        '#fff9eb',
      )
      const mesh = wb.mesh(false)
      holder.add(mesh)
      return mesh
    }
    const leftWing = makeWing(-1)
    const rightWing = makeWing(1)
    holder.position.set(cfg.cx, cfg.cy, cfg.cz)
    root.add(holder)
    return {
      ...cfg,
      holder,
      leftWing,
      rightWing,
      curPos: new T.Vector3(cfg.cx, cfg.cy, cfg.cz),
    }
  })

  const homePos = new T.Vector3()
  const goalPos = new T.Vector3()
  const picked = new Set<number>()

  return {
    group: root,
    update(t: number, dt = 0.016, attractPos?: T.Vector3, attractStrength = 0) {
      picked.clear()
      if (attractPos && attractStrength > 0.02) {
        const order = flies
          .map((f, idx) => ({ idx, d: Math.hypot(f.cx - attractPos.x, f.cz - attractPos.z) }))
          .sort((a, b) => a.d - b.d)
        for (let k = 0; k < Math.min(3, order.length); k++) picked.add(order[k].idx)
      }

      const blendK = t === 0 ? 1 : clamp(dt * 3.2, 0, 1)
      for (const [idx, f] of flies.entries()) {
        const a = t * f.speed + f.phase
        const hx = f.cx + sin(a) * f.rx
        const hz = f.cz + sin(a * 0.68 + f.phase) * f.rz
        const hy = f.cy + sin(a * 2.3) * 0.34
        homePos.set(hx, hy, hz)

        if (picked.has(idx) && attractPos) {
          const oa = t * 2.1 + idx * 2.1
          goalPos.set(
            attractPos.x + cos(oa) * 0.9,
            Math.max(0.85, attractPos.y + 0.55 + sin(t * 3.2 + idx) * 0.28),
            attractPos.z + sin(oa) * 0.9,
          )
          goalPos.lerp(homePos, 1 - attractStrength * 0.85)
        } else {
          goalPos.copy(homePos)
        }

        const prevX = f.curPos.x
        const prevZ = f.curPos.z
        f.curPos.lerp(goalPos, blendK)
        f.holder.position.copy(f.curPos)
        const dx = f.curPos.x - prevX
        const dz = f.curPos.z - prevZ
        if (dx * dx + dz * dz > 0.00001) {
          f.holder.rotation.y = Math.atan2(dx, dz)
        } else {
          const na = a + 0.06 * Math.sign(f.speed)
          f.holder.rotation.y = Math.atan2(
            f.cx + sin(na) * f.rx - hx,
            f.cz + sin(na * 0.68 + f.phase) * f.rz - hz,
          )
        }
        const flap = sin(t * (16 + (picked.has(idx) ? 5 : 0)) + idx * 1.9) * 0.85
        f.leftWing.rotation.z = flap
        f.rightWing.rotation.z = -flap
      }
    },
  }
}

/**
 * 3 iridescent dragonflies hovering and darting above the frog lagoon & lily pads.
 */
function buildDragonflies() {
  const root = new T.Group()
  const configs = [
    { cx: 0.8, cy: 0.76, cz: 7.5, rx: 1.9, rz: 1.6, speed: 0.58, phase: 0.2, col: '#2be4d2' },
    { cx: -1.4, cy: 0.84, cz: 5.8, rx: 2.1, rz: 1.8, speed: -0.52, phase: 2.4, col: '#69c4ff' },
    { cx: 2.1, cy: 0.72, cz: 9.2, rx: 1.7, rz: 1.4, speed: 0.64, phase: 4.3, col: '#a88cff' },
    { cx: -0.2, cy: 0.8, cz: 10.6, rx: 1.8, rz: 1.4, speed: -0.6, phase: 1.1, col: '#ff9ec4' },
  ]

  const bugs = configs.map((cfg) => {
    const holder = new T.Group()
    const bb = new Batch()
    bb.stick(cfg.col, [0, 0, -0.26], [0, 0, 0.14], 0.022, 0.032, 5)
    bb.ball('#1f2230', [0, 0.01, 0.16], [0.042, 0.038, 0.042], undefined, 0)
    holder.add(bb.mesh(false))

    const wings: T.Mesh[] = []
    for (const s of [-1, 1]) {
      const wb = new Batch()
      wb.box('#e8fcff', [s * 0.16, 0.01, 0.04], [0.28, 0.012, 0.06], [0, s * 0.12, 0])
      wb.box('#d2f6ff', [s * 0.14, 0.01, -0.04], [0.24, 0.012, 0.055], [0, -s * 0.12, 0])
      const wm = wb.mesh(false)
      holder.add(wm)
      wings.push(wm)
    }
    holder.position.set(cfg.cx, cfg.cy, cfg.cz)
    root.add(holder)
    return { ...cfg, holder, wings }
  })

  return {
    group: root,
    update(t: number) {
      for (const [idx, b] of bugs.entries()) {
        // Staccato hover-and-dart cadence using stepped smooth ease
        const raw = t * b.speed + b.phase
        const dart = raw + sin(raw * 2) * 0.42
        const x = b.cx + cos(dart) * b.rx
        const z = b.cz + sin(dart * 0.85) * b.rz
        const y = b.cy + sin(t * 3.1 + b.phase) * 0.14
        const nx = b.cx + cos(dart + 0.06 * Math.sign(b.speed)) * b.rx
        const nz = b.cz + sin((dart + 0.06 * Math.sign(b.speed)) * 0.85) * b.rz
        b.holder.position.set(x, y, z)
        b.holder.rotation.y = Math.atan2(nx - x, nz - z)
        const buzz = sin(t * 46 + idx * 2.1) * 0.34
        b.wings[0].rotation.z = buzz
        b.wings[1].rotation.z = -buzz
      }
    },
  }
}

/**
 * 2 perched songbirds (robin on the wooden bridge rail & bluebird on the cabin garden fence).
 */
function buildSongbirds() {
  const root = new T.Group()
  const fenceY = ground(12.5, -13.5) + 0.74
  const configs = [
    { x: 1.8, y: northBridgeArch(1.8) + 0.72, z: -13.62, body: '#6b4d3e', belly: '#ee6034', phase: 0.4, angle: 0.4 },
    { x: 12.5, y: fenceY, z: -13.5, body: '#3c9be0', belly: '#fff1cc', phase: 2.3, angle: -0.6 },
    { x: -1.2, y: southBridgeArch(-1.2) + 0.72, z: 14.12, body: '#7c5d3a', belly: '#ffd24c', phase: 4.1, angle: 0.25 },
  ]

  const birds = configs.map((cfg) => {
    const holder = new T.Group()
    const bb = new Batch()
    bb.ball(cfg.body, [0, 0.14, 0], [0.12, 0.11, 0.15], undefined, 1)
    bb.ball(cfg.belly, [0, 0.12, 0.07], [0.095, 0.085, 0.09], undefined, 1)
    bb.ball(cfg.body, [0, 0.24, 0.08], [0.085, 0.08, 0.085], undefined, 1)
    bb.tube('#ffae24', [0, 0.23, 0.18], 0.008, 0.032, 0.09, 5, [pi / 2, 0, 0])
    bb.box(cfg.body, [0, 0.14, -0.18], [0.07, 0.03, 0.14], [0.28, 0, 0])
    for (const s of [-1, 1]) {
      bb.ball('#191418', [s * 0.055, 0.26, 0.135], [0.02, 0.02, 0.02], undefined, 0)
    }
    holder.add(bb.mesh())
    holder.position.set(cfg.x, cfg.y, cfg.z)
    holder.rotation.y = cfg.angle
    root.add(holder)
    return { ...cfg, holder }
  })

  return {
    group: root,
    update(t: number) {
      for (const b of birds) {
        const cycle = (t * 0.35 + b.phase) % 1
        const hop = cycle > 0.78 ? sin(((cycle - 0.78) / 0.22) * pi) * 0.16 : 0
        b.holder.position.y = b.y + hop
        b.holder.rotation.y = b.angle + sin(t * 1.4 + b.phase) * 0.55
        b.holder.rotation.x = sin(t * 2.8 + b.phase) * 0.08
      }
    },
  }
}

/**
 * Floating leaf-and-petal sailboat drifting down the main river under the bridge
 * + moored wooden rowboat bobbing gently at the cabin wooden pier.
 */
function buildRiverBoats() {
  const root = new T.Group()

  // 1. Charming miniature leaf sailboat
  const leafBoat = new T.Group()
  const lb = new Batch()
  // Curved emerald leaf hull
  lb.ball('#4ca832', [0, 0.04, 0], [0.34, 0.1, 0.62], undefined, 2)
  lb.ball('#78cf42', [0, 0.09, 0], [0.26, 0.06, 0.5], undefined, 1)
  // Tiny twig mast + cream flower-petal sail
  lb.stick('#6f4326', [0, 0.08, 0.02], [0, 0.82, 0.02], 0.024, 0.018, 5)
  lb.tri([0, 0.22, 0.05], [0, 0.78, 0.04], [0.38, 0.38, -0.08], '#fff7e0', '#ffdce8', '#fffaf0')
  lb.tri([0, 0.22, 0.05], [0, 0.78, 0.04], [-0.24, 0.34, -0.04], '#fff0d6', '#fffaf0', '#ffe4c4')
  leafBoat.add(lb.mesh())
  root.add(leafBoat)

  // 2. Moored wooden rowboat at the upper cabin pier (x=2.45, z=-9.5)
  const rowboat = new T.Group()
  const rb = new Batch()
  rb.ball('#9c5f34', [0, 0.1, 0], [0.58, 0.24, 1.05], undefined, 2)
  rb.ball('#6b3f24', [0, 0.22, 0], [0.46, 0.12, 0.86], undefined, 1)
  rb.box('#c78d52', [0, 0.26, 0.18], [0.76, 0.06, 0.18])
  rb.box('#c78d52', [0, 0.26, -0.22], [0.76, 0.06, 0.18])
  // Mini resting wooden oars
  rb.stick('#d9a05d', [-0.46, 0.3, -0.35], [-0.32, 0.28, 0.45], 0.028, 0.022, 5)
  rb.stick('#d9a05d', [0.46, 0.3, -0.35], [0.32, 0.28, 0.45], 0.028, 0.022, 5)
  rowboat.add(rb.mesh())
  rowboat.position.set(3.2, 0.04, -10.8)
  rowboat.rotation.y = 0.22
  root.add(rowboat)

  // Helper matching landscape.ts river(z)
  const riverX = river

  return {
    group: root,
    update(t: number) {
      // Leaf boat drifts gracefully downstream from z = -10.2 to +11.6 (34s calm voyage)
      const p = (t * 0.024 + 0.18) % 1
      const z = -18.5 + p * 35.0
      const wobble = sin(p * pi * 6) * 0.48
      const x = riverX(z) + wobble
      const nz = z + 0.35
      const nx = riverX(nz) + sin((p + 0.016) * pi * 6) * 0.48
      const fadeScale = smoothstep(0, 0.06, p) * (1 - smoothstep(0.92, 1, p))
      leafBoat.position.set(x, 0.04 + sin(t * 2.8) * 0.022, z)
      leafBoat.rotation.y = Math.atan2(nx - x, nz - z)
      leafBoat.rotation.z = sin(t * 2.1) * 0.11
      leafBoat.scale.setScalar(Math.max(0.01, fadeScale))

      // Moored wooden rowboat bobs peacefully beside the pier
      rowboat.position.y = 0.04 + sin(t * 1.9 + 0.6) * 0.032
      rowboat.rotation.z = sin(t * 1.45) * 0.055
      rowboat.rotation.x = cos(t * 1.2) * 0.035
    },
  }
}

function makeContraptionProxy(radius: number, x: number, y: number, z: number, id: string) {
  const m = new T.Mesh(
    new T.SphereGeometry(radius, 8, 6),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    }),
  )
  m.position.set(x, y, z)
  m.visible = true
  m.userData = { kind: 'contraption', id }
  return m
}

export function createContraptions() {
  const group = new T.Group()
  const brooks = buildBrooks()
  const wheel = buildWestWaterwheel()
  const bamboo = buildEastBambooFountain()
  const pulley = buildVinePulley()
  const smoke = buildChimneySmoke()
  const cabinGlow = buildCabinGlow()
  const butterflies = buildButterflies()
  const dragonflies = buildDragonflies()
  const songbirds = buildSongbirds()
  const boats = buildRiverBoats()

  const hitTargets: T.Object3D[] = [
    makeContraptionProxy(1.45, -10.4, ground(-10.4, -1.2) + 0.9, -1.2, 'mulino'),
    makeContraptionProxy(1.25, 7.8, ground(7.8, 0.2) + 0.85, 0.2, 'fontana'),
    makeContraptionProxy(1.15, 8.4, ground(8.4, -2.6) + 1.3, -2.6, 'pulley'),
  ]

  group.add(
    brooks.group,
    wheel.group,
    bamboo.group,
    pulley.group,
    smoke.group,
    cabinGlow.group,
    butterflies.group,
    dragonflies.group,
    songbirds.group,
    boats.group,
    ...hitTargets,
  )

  function update(
    t: number,
    moodVal = 0,
    dt = 0.016,
    windBoost = 0,
    attractPos?: T.Vector3,
    attractStrength = 0,
  ) {
    brooks.update(t)
    wheel.update(t)
    bamboo.update(t, windBoost)
    pulley.update(t)
    smoke.update(t)
    cabinGlow.update(moodVal)
    butterflies.update(t, dt, attractPos, attractStrength)
    dragonflies.update(t)
    songbirds.update(t)
    boats.update(t)
  }

  function trigger(id: string) {
    if (id === 'mulino') wheel.boost()
    else if (id === 'fontana') bamboo.boost()
    else if (id === 'pulley') pulley.boost()
  }

  return { group, hitTargets, update, trigger }
}

