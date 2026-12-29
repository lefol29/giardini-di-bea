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
  const [sun, hemi, rim] = lights(11, 1024)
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
  const locations: Record<Species, [number, number, number, number, number, number]> = {
    orso: [-5.31, ground(-5.31, -1.62) - 0.052, -1.62, 1.31, 0.45, 1.42],
    castoro: [-2.71, -0.454, 2.8, 1.02, 0.52, 0.96],
    scoiattolo: [5.345, 1.203, 2.38, 1.015, -0.47, 1.12],
    ape: [4.084, 2.965, -1.086, 0.891, -0.65, 0.05],
    pesce: [-0.235, 0.45, 0.136, 0.903, 0.84, 0],
    rana: [2.24, 0.055, 3.36, 0.826, -0.414, 0.535],
  }
  if (portrait) {
    locations.orso = [-2.93, ground(-2.93, -2.62) - 0.056, -2.62, 1.42, 0.39, 1.61]
    locations.castoro = [-2.04, -0.48, 4.12, 1.01, 0.5, 0.95]
    locations.scoiattolo = [3.015, 1.07, 0.15, 1, -0.38, 1.12]
    locations.ape = [2.19, 3.97, -3.38, 0.865, -0.751, 0.06]
    locations.pesce = [0.013, 0.44, 1.15, 0.84, 0.88, 0]
    locations.rana = [1.91, 0.068, 4.08, 0.874, -0.36, 0.53]
    rings[0].position.set(-2.04, 0.026, 4.12)
    rings[1].position.set(1.91, 0.026, 4.08)
    rings[2].position.set(0.013, 0.026, 1.15)
  }
  const actors = species.map((id, i) => {
    const parts = animal(id)
    const { root } = parts
    const [x, y, z, s, angle, center] = locations[id]
    root.position.set(x, y, z)
    root.rotation.y = angle
    root.scale.setScalar(s)
    const shadow = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        opacity: id === 'ape' || id === 'pesce' ? 0.36 : 0.92,
      }),
    )
    shadow.rotation.x = -pi / 2
    shadow.position.set(
      x,
      id === 'pesce' || id === 'castoro' ? 0.016 : id === 'ape' ? ground(x, z) + 0.13 : y + 0.084,
      z,
    )
    shadow.scale.set(2.42 * s, 1.67 * s, 1)
    group.add(root, shadow)
    return { id, i, ...parts, shadow, s, angle, center, home: new T.Vector3(x, y, z) }
  })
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
    const f = clamp(sin(t * 1.461), 0, 1)
    drops.visible = f > 0.04 && (!selected || selected === 'pesce')
    drops.position.set(fish.home.x, 0.091, fish.home.z)
    drops.scale.set(0.51 + 0.54 * f, f ** 2, 0.51 + 0.54 * f)
    time.value = t
    birds.position.x = 5 + sin(t * 0.079) * 14
    birds.position.y = 10 + sin(t * 0.55) * 0.429
    for (const [i, p] of foam.entries()) p.position.y = 0.12 * sin(i * 7.1 + t * 3.1)
    for (const [i, p] of rings.entries()) {
      const f = (t * 0.47 + i * 0.32) % 1
      p.scale.setScalar(1 + f * 0.542)
      const m = p.material as T.MeshBasicMaterial
      m.opacity = sin(pi * f) * 0.76
    }
    flecks.position.z = 0.19 * sin(t * 0.71)

    for (const { id, i, home, root, head, tail, wings, s, angle, shadow } of actors) {
      const f = i + t * 1.63
      const focus = selected === id
      root.visible = shadow.visible = !selected || focus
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
  }
  return { group, update, actors, sun }
}
export type World = ReturnType<typeof createWorld>
export const start: XYZ = [0, 6.02, 20.23]
