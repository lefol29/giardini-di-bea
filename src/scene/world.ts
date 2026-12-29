import * as T from 'three'
import { applyLight } from './exposure'
import { animal } from './animals'
import { species, type Species } from '../guide'
import { ground, landscape } from './landscape'
import { alpine, stream, pollen } from './atmosphere'
import { Batch, lights, type XYZ, pi, sin, cos, clamp } from './model'

function shadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!,
    g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
  g.addColorStop(0, '#2d1510ed')
  g.addColorStop(0.4, '#291810b4')
  g.addColorStop(1, '#29181000')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

export function createWorld(portrait: boolean, baked: Uint8Array) {
  const group = new T.Group()
  const { sky, clouds, peaks, far, birds } = alpine()
  const [main, meadow] = landscape(portrait)
  const { water, falls, rings, foam, flecks, time } = stream()
  applyLight([main, meadow], baked)
  const [sun, hemi, rim] = lights(20, 2048)
  group.add(
    sun,
    hemi,
    rim,
    sky,
    clouds,
    peaks,
    far,
    birds,
    main,
    meadow,
    water,
    falls,
    ...rings,
    ...foam,
    flecks,
  )
  for (const item of [sky, clouds, peaks, far, main, meadow, falls]) item.layers.set(1)
  hemi.layers.enable(1)
  rim.layers.enable(1)
  const dust = pollen()
  group.add(dust)
  const map = shadowTexture()

  function addShadow(x: number, y: number, z: number, s: number, opacity = 0.9) {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        opacity,
      }),
    )
    shadow.rotation.x = -pi / 2
    shadow.position.set(x, y, z)
    shadow.scale.set(2.42 * s, 1.67 * s, 1)
    group.add(shadow)
    return shadow
  }

  // Unified spacious habitat coordinates for both desktop and mobile portrait
  const locations: Record<Species, [number, number, number, number, number, number]> = {
    orso: [-6.8, ground(-6.8, -3.8) - 0.05, -3.8, 1.32, 0.46, 1.42],
    castoro: [-4.4, -0.45, 2.75, 1.04, 0.56, 0.96],
    scoiattolo: [6.2, ground(6.2, 1.2) + 0.55, 1.2, 1.04, -0.52, 1.12],
    ape: [5.4, 3.25, -3.4, 0.92, -0.62, 0.05],
    pesce: [-0.6, 0.44, 1.4, 0.92, 0.78, 0],
    rana: [3.3, 0.06, 4.4, 0.86, -0.44, 0.54],
  }

  const actors = species.map((id, i) => {
    const parts = animal(id, 0)
    const { root } = parts
    const [x, y, z, s, angle, center] = locations[id]
    root.position.set(x, y, z)
    root.rotation.y = angle
    root.scale.setScalar(s)
    const shadowY =
      id === 'pesce' || id === 'castoro' ? 0.016 : id === 'ape' ? ground(x, z) + 0.13 : y + 0.084
    const shadow = addShadow(x, shadowY, z, s, id === 'ape' || id === 'pesce' ? 0.36 : 0.92)
    group.add(root)
    return { id, i, ...parts, shadow, s, angle, center, home: new T.Vector3(x, y, z) }
  })

  // === COMPANION ANIMAL FAMILIES ===
  // 1. Bear cub beside Mama Bear
  const cubParts = animal('orso', 1)
  const cubHome = new T.Vector3(-5.25, ground(-5.25, -3.05) - 0.04, -3.05)
  const cubScale = 0.76
  const cubAngle = 0.22
  cubParts.root.position.copy(cubHome)
  cubParts.root.rotation.y = cubAngle
  cubParts.root.scale.setScalar(cubScale)
  addShadow(cubHome.x, cubHome.y + 0.08, cubHome.z, cubScale, 0.88)
  group.add(cubParts.root)

  // 2. Second beaver swimming beside the dam
  const beaver2Parts = animal('castoro', 1)
  const beaver2Home = new T.Vector3(-2.95, -0.46, 1.55)
  const beaver2Scale = 0.84
  const beaver2Angle = 0.28
  beaver2Parts.root.position.copy(beaver2Home)
  beaver2Parts.root.rotation.y = beaver2Angle
  beaver2Parts.root.scale.setScalar(beaver2Scale)
  addShadow(beaver2Home.x, 0.016, beaver2Home.z, beaver2Scale, 0.72)
  group.add(beaver2Parts.root)

  // 3. Second squirrel perched on the fallen mossy log
  const sq2Parts = animal('scoiattolo', 1)
  const sq2Home = new T.Vector3(4.35, ground(4.35, 2.88) + 0.34, 2.88)
  const sq2Scale = 0.78
  const sq2Angle = -0.68
  sq2Parts.root.position.copy(sq2Home)
  sq2Parts.root.rotation.y = sq2Angle
  sq2Parts.root.scale.setScalar(sq2Scale)
  addShadow(sq2Home.x, sq2Home.y + 0.04, sq2Home.z, sq2Scale * 0.8, 0.75)
  group.add(sq2Parts.root)

  // 4. Bee swarm (4 companion bees orbiting beehive and hero bee)
  const swarmConfigs = [
    { cx: 7.4, cy: 3.6, cz: -4.1, rx: 1.15, rz: 1.05, speed: 1.15, phase: 0.2, s: 0.68 },
    { cx: 7.1, cy: 3.1, cz: -3.6, rx: 0.95, rz: 1.25, speed: -1.32, phase: 1.8, s: 0.62 },
    { cx: 5.5, cy: 3.0, cz: -3.1, rx: 1.35, rz: 0.88, speed: 1.05, phase: 3.1, s: 0.74 },
    { cx: 6.4, cy: 2.8, cz: -2.6, rx: 1.12, rz: 0.92, speed: 1.24, phase: 4.6, s: 0.65 },
  ]
  const swarmBees = swarmConfigs.map((cfg) => {
    const parts = animal('ape', 0)
    parts.root.scale.setScalar(cfg.s)
    group.add(parts.root)
    return { ...cfg, ...parts }
  })

  // 5. Schooling koi & goldfish in open lagoon water
  const fishConfigs = [
    { cx: -0.9, cz: 2.6, y: 0.41, rx: 1.25, rz: 1.05, speed: 0.56, phase: 0.4, s: 0.76, variant: 1 },
    { cx: -1.4, cz: 4.5, y: 0.4, rx: 1.35, rz: 0.95, speed: -0.48, phase: 2.2, s: 0.72, variant: 2 },
    { cx: -0.35, cz: 5.0, y: 0.42, rx: 1.08, rz: 0.88, speed: 0.62, phase: 4.0, s: 0.68, variant: 1 },
  ]
  const schoolFish = fishConfigs.map((cfg) => {
    const parts = animal('pesce', cfg.variant)
    parts.root.scale.setScalar(cfg.s)
    const shadow = addShadow(cfg.cx, 0.016, cfg.cz, cfg.s, 0.3)
    group.add(parts.root)
    return { ...cfg, ...parts, shadow }
  })

  // 6. Baby frog on lily pad + hopping frog leaping between two pads
  const babyFrogParts = animal('rana', 1)
  const babyFrogHome = new T.Vector3(2.1, 0.06, 5.4)
  const babyFrogScale = 0.56
  const babyFrogAngle = -0.22
  babyFrogParts.root.position.copy(babyFrogHome)
  babyFrogParts.root.rotation.y = babyFrogAngle
  babyFrogParts.root.scale.setScalar(babyFrogScale)
  addShadow(babyFrogHome.x, 0.08, babyFrogHome.z, babyFrogScale, 0.72)
  group.add(babyFrogParts.root)

  const hopperParts = animal('rana', 1)
  const hopFrom = new T.Vector3(4.4, 0.06, 3.4)
  const hopTo = new T.Vector3(3.0, 0.06, 2.9)
  const hopperScale = 0.7
  hopperParts.root.position.copy(hopFrom)
  hopperParts.root.scale.setScalar(hopperScale)
  const hopperShadow = addShadow(hopFrom.x, 0.08, hopFrom.z, hopperScale, 0.7)
  group.add(hopperParts.root)

  const fish = actors.find((a) => a.id === 'pesce')!
  const spray = new Batch()
  for (let i = 0; i < 10; i++) {
    const a = pi * 0.2 * i
    spray.ball(
      i % 2 ? '#e7fcff' : '#8de4ff',
      [cos(a) * 0.602, 0.31 + 0.53 * sin(a * 8), sin(a) * 0.56],
      [0.033, 0.072, 0.034],
      [0, 0, -cos(a) * 0.52],
      1,
    )
  }
  const drops = spray.mesh(false)
  group.add(drops)

  function update(t: number, selected: Species | null, pixels: number) {
    dust.material.uniforms.time.value = t
    dust.material.uniforms.pixels.value = pixels
    const fDrop = clamp(sin(t * 1.461), 0, 1)
    drops.visible = fDrop > 0.04
    drops.position.set(fish.home.x, 0.091, fish.home.z)
    drops.scale.set(0.51 + 0.54 * fDrop, fDrop ** 2, 0.51 + 0.54 * fDrop)
    time.value = t
    birds.position.x = 5 + sin(t * 0.079) * 18
    birds.position.y = 11.2 + sin(t * 0.55) * 0.48
    for (const [i, p] of foam.entries()) p.position.y = 0.12 * sin(i * 7.1 + t * 3.1)
    for (const [i, p] of rings.entries()) {
      const f = (t * 0.47 + i * 0.32) % 1
      p.scale.setScalar(1 + f * 0.542)
      const m = p.material as T.MeshBasicMaterial
      m.opacity = sin(pi * f) * 0.76
    }
    flecks.position.z = 0.22 * sin(t * 0.65)

    // Hero actors stay visible in both overview and close-up views
    for (const { id, i, home, root, head, tail, wings, s, angle, shadow } of actors) {
      const f = i + t * 1.63
      const focus = selected === id
      root.visible = shadow.visible = true
      head.rotation.y = 0.108 * sin(f * 0.61) - (focus ? 0.18 : 0) * angle
      head.rotation.z = 0.055 * cos(f * 0.52)
      head.rotation.x = -0.072 + 0.062 * sin(f)
      root.scale.y = s * (1 + 0.018 * sin(f))
      if (id === 'ape') {
        root.position.y = home.y + sin(t * 3) * 0.126
        root.position.x = home.x + 0.289 * sin(t * 1.32)
        root.rotation.y = angle - 0.198 + 0.159 * cos(t * 1.3)
        wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * 0.52 * sin(t * 34)))
      } else if (id === 'pesce') {
        const jump = Math.pow(clamp(sin(t * 1.461), 0, 1), 4)
        root.rotation.x = -0.204 - jump * 0.418
        root.position.y = home.y - 0.061 + sin(f) * 0.078 + 0.58 * jump
        tail.rotation.y = sin(t * 4.8) * 0.173
      } else if (id === 'castoro') {
        root.position.y = home.y + 0.043 * sin(f)
        root.rotation.y = angle + 0.107 * cos(f * 0.62)
      } else if (id === 'scoiattolo') tail.rotation.z = 0.064 * sin(f)
    }

    // Companion animations
    // Bear cub
    const fc = t * 2.1 + 1.4
    cubParts.root.scale.y = cubScale * (1 + 0.024 * sin(fc))
    cubParts.head.rotation.y = 0.16 * sin(fc * 0.72)
    cubParts.head.rotation.z = 0.08 * cos(fc * 0.55)
    cubParts.head.rotation.x = -0.05 + 0.08 * sin(fc)

    // Swimming beaver
    const fb = t * 1.5 + 0.9
    beaver2Parts.root.position.y = beaver2Home.y + 0.055 * sin(fb * 1.2)
    beaver2Parts.root.position.x = beaver2Home.x + 0.18 * sin(t * 0.65)
    beaver2Parts.root.rotation.y = beaver2Angle + 0.24 * cos(t * 0.65)
    beaver2Parts.head.rotation.y = 0.14 * sin(fb * 0.8)

    // Second squirrel on fallen log
    const fs = t * 2.0 + 2.3
    sq2Parts.root.position.y = sq2Home.y + Math.abs(sin(fs * 0.75)) * 0.08
    sq2Parts.tail.rotation.z = 0.14 * sin(fs * 2.1)
    sq2Parts.head.rotation.y = 0.18 * sin(fs * 0.9)

    // Bee swarm orbiting beehive & meadow
    for (const [idx, b] of swarmBees.entries()) {
      const a = t * b.speed + b.phase
      const x = b.cx + sin(a) * b.rx
      const z = b.cz + sin(a * 0.72 + b.phase) * b.rz
      const y = b.cy + sin(a * 1.9) * 0.26
      const na = a + 0.05 * Math.sign(b.speed)
      const nx = b.cx + sin(na) * b.rx
      const nz = b.cz + sin(na * 0.72 + b.phase) * b.rz
      b.root.position.set(x, y, z)
      b.root.rotation.y = Math.atan2(nx - x, nz - z)
      b.wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * 0.56 * sin(t * 38 + idx * 1.7)))
    }

    // Schooling koi & goldfish
    for (const sf of schoolFish) {
      const a = t * sf.speed + sf.phase
      const x = sf.cx + cos(a) * sf.rx
      const z = sf.cz + sin(a) * sf.rz
      const na = a + 0.06 * Math.sign(sf.speed)
      const nx = sf.cx + cos(na) * sf.rx
      const nz = sf.cz + sin(na) * sf.rz
      sf.root.position.set(x, sf.y + sin(t * 2.4 + sf.phase) * 0.04, z)
      sf.root.rotation.y = Math.atan2(nx - x, nz - z)
      sf.tail.rotation.y = sin(t * 6.5 + sf.phase) * 0.22
      sf.shadow.position.set(x, 0.016, z)
    }

    // Baby frog
    const ff = t * 2.4 + 0.5
    babyFrogParts.root.scale.y = babyFrogScale * (1 + 0.032 * sin(ff))
    babyFrogParts.head.rotation.y = 0.14 * sin(ff * 0.6)

    // Hopping frog between two lily pads (65% rest, 35% parabolic hop)
    const cycle = (t * 0.42) % 2
    const forward = cycle < 1
    const local = forward ? cycle : cycle - 1
    const moveT = local < 0.65 ? 0 : (local - 0.65) / 0.35
    const from = forward ? hopFrom : hopTo
    const to = forward ? hopTo : hopFrom
    const hx = from.x + (to.x - from.x) * moveT
    const hz = from.z + (to.z - from.z) * moveT
    const hy = from.y + sin(moveT * pi) * 0.68
    hopperParts.root.position.set(hx, hy, hz)
    hopperParts.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z)
    hopperShadow.position.set(hx, 0.08, hz)
    hopperShadow.scale.setScalar((1 - sin(moveT * pi) * 0.35) * 1.4)
  }

  return { group, update, actors, sun }
}
export type World = ReturnType<typeof createWorld>
export const start: XYZ = [0, 8.4, 25.5]
