import * as T from 'three'
import { applyLight } from './exposure'
import { animal } from './animals'
import { species, type AnimalId, type FocusId, type Mood, type Season, type Species } from '../guide'
import { ground, landscape, river, width } from './landscape'
import { alpine, stream, pollen, petals, dandelionSeeds } from './atmosphere'
import { createContraptions } from './contraptions'
import { createExpansions, type HitMeta } from './expansions'
import { createFeedingSystem, type AnimalMouth } from './feeding'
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

function lerpAngle(current: number, target: number, alpha: number) {
  let diff = ((target - current + pi) % (pi * 2)) - pi
  if (diff < -pi) diff += pi * 2
  return current + diff * alpha
}

function sampleCircuit(
  stops: [number, number, number][],
  progress: number,
  restFrac = 0.45,
  hopHeight = 0.45,
) {
  const n = stops.length
  const total = ((progress % 1) + 1) % 1
  const scaled = total * n
  const idx = Math.floor(scaled) % n
  const nextIdx = (idx + 1) % n
  const local = scaled - Math.floor(scaled)
  const from = stops[idx]
  const to = stops[nextIdx]
  if (local < restFrac) {
    return { x: from[0], baseY: from[1], arcY: 0, z: from[2], moving: false, dx: 0, dz: 0 }
  }
  const u = (local - restFrac) / (1 - restFrac)
  const dx = to[0] - from[0]
  const dz = to[2] - from[2]
  return {
    x: from[0] + dx * u,
    baseY: from[1] + (to[1] - from[1]) * u,
    arcY: sin(u * pi) * hopHeight,
    z: from[2] + dz * u,
    moving: true,
    dx,
    dz,
  }
}

const C_WHITE = new T.Color('#ffffff')
const C_TERRAIN_GOLD = new T.Color('#ffe3bf')
const C_TERRAIN_NIGHT = new T.Color('#6679a8')
const C_PEAKS_GOLD = new T.Color('#ffd8b6')
const C_PEAKS_NIGHT = new T.Color('#7687b5')
const C_PEAKS_AUT = new T.Color('#e8be92')
const C_PEAKS_WIN = new T.Color('#cfe4f8')
const C_FAR_GOLD = new T.Color('#ffdfb8')
const C_FAR_NIGHT = new T.Color('#5b6d9c')
const C_FAR_AUT = new T.Color('#f0bc88')
const C_FAR_WIN = new T.Color('#c8dff2')
const C_FALLS_GOLD = new T.Color('#ffefd6')
const C_FALLS_NIGHT = new T.Color('#8caad8')
const C_CLOUDS_GOLD = new T.Color('#ffd1a8')
const C_CLOUDS_NIGHT = new T.Color('#8b95ba')
const C_SUN_MORN = new T.Color('#fff0d6')
const C_SUN_GOLD = new T.Color('#ffbe78')
const C_SUN_NIGHT = new T.Color('#9ab8ff')
const C_HEMI_SKY_MORN = new T.Color('#d0e7ff')
const C_HEMI_SKY_GOLD = new T.Color('#ffd3a8')
const C_HEMI_SKY_NIGHT = new T.Color('#6f86bf')
const C_HEMI_GND_MORN = new T.Color('#f0c4af')
const C_HEMI_GND_GOLD = new T.Color('#d98d62')
const C_HEMI_GND_NIGHT = new T.Color('#444e6b')
const C_RIM_MORN = new T.Color('#ffefd5')
const C_RIM_GOLD = new T.Color('#ffd699')
const C_RIM_NIGHT = new T.Color('#ffba78')
const C_FOG_MORN = new T.Color('#d8edeb')
const C_FOG_GOLD = new T.Color('#f4cfa4')
const C_FOG_NIGHT = new T.Color('#334369')
const C_FOG_AUT = new T.Color('#ead4be')
const C_FOG_WIN = new T.Color('#dce9f5')

function blend3(out: T.Color, a: T.Color, b: T.Color, c: T.Color, tGold: number, tNight: number) {
  out.copy(a).lerp(b, tGold).lerp(c, tNight)
}

function seasonTargetVec(season: Season, out: T.Vector4) {
  if (season === 'primavera') out.set(1, 0, 0, 0)
  else if (season === 'estate') out.set(0, 1, 0, 0)
  else if (season === 'autunno') out.set(0, 0, 1, 0)
  else out.set(0, 0, 0, 1)
}

export function createWorld(portrait: boolean, baked: Uint8Array) {
  const group = new T.Group()
  const { sky, clouds, peaks, far, birds, skyMood, skySeason } = alpine()
  const [main, meadow] = landscape(portrait)
  const { water, falls, rings, foam, flecks, time, waterMood, waterSeason } = stream()
  const contraptions = createContraptions()
  const expansions = createExpansions()
  const feeding = createFeedingSystem()
  const terrainUniforms = applyLight([main, meadow], baked)
  const [sun, hemi, rim] = lights(32, 2048)
  const dust = pollen()
  const blossomPetals = petals()
  const seedCloud = dandelionSeeds()

  const pokeRipples = Array.from({ length: 4 }, () => {
    const mat = new T.MeshBasicMaterial({
      color: '#ecffff',
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const m = new T.Mesh(new T.RingGeometry(0.18, 0.25, 32), mat)
    m.rotation.x = -pi / 2
    m.visible = false
    group.add(m)
    return { mesh: m, mat, start: -999 }
  })
  let rippleCursor = 0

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
    contraptions.group,
    expansions.group,
    feeding.group,
    dust,
    blossomPetals,
    seedCloud.points,
  )
  for (const item of [sky, peaks, far, main, meadow, falls]) item.layers.set(1)
  hemi.layers.enable(1)
  rim.layers.enable(1)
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

  // Spacious habitat coordinates inside the expanded gravel oval (deterministic t = 0 home pose)
  const locations: Record<Species, [number, number, number, number, number, number]> = {
    orso: [-9.2, ground(-9.2, -7.4) - 0.05, -7.4, 1.32, 0.46, 1.42],
    castoro: [-6.2, -0.45, 5.2, 1.04, 0.56, 0.96],
    scoiattolo: [7.4, ground(7.4, 7.2) + 0.55, 7.2, 1.04, -0.52, 1.12],
    ape: [8.8, 3.25, 1.8, 0.92, -0.62, 0.05],
    pesce: [-1.2, 0.44, 3.2, 0.92, 0.78, 0],
    rana: [1.4, 0.06, 7.4, 0.86, -0.44, 0.54],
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
    return {
      id,
      i,
      ...parts,
      shadow,
      s,
      angle,
      center,
      home: new T.Vector3(x, y, z),
      baseY: y,
      wanderTime: 0,
      heading: angle,
    }
  })

  const squirrelStops: [number, number, number][] = [
    [7.4, ground(7.4, 7.2) + 0.55, 7.2],
    [6.6, ground(6.6, 8.1) - 0.04, 8.1],
    [8.4, ground(8.4, 8.2) - 0.04, 8.2],
  ]

  const frogStops: [number, number, number][] = [
    [1.4, 0.06, 7.4],
    [1.0, 0.06, 5.8],
    [2.2, 0.06, 6.4],
  ]

  // === COMPANION ANIMAL FAMILIES ===
  const cubParts = animal('orso', 1)
  const cubHome = new T.Vector3(-7.6, ground(-7.6, -6.5) - 0.04, -6.5)
  const cubScale = 0.76
  const cubAngle = 0.22
  cubParts.root.position.copy(cubHome)
  cubParts.root.rotation.y = cubAngle
  cubParts.root.scale.setScalar(cubScale)
  const cubShadow = addShadow(cubHome.x, cubHome.y + 0.08, cubHome.z, cubScale, 0.88)
  group.add(cubParts.root)

  const beaver2Parts = animal('castoro', 1)
  const beaver2Home = new T.Vector3(-4.8, -0.46, 3.6)
  const beaver2Scale = 0.84
  const beaver2Angle = 0.28
  beaver2Parts.root.position.copy(beaver2Home)
  beaver2Parts.root.rotation.y = beaver2Angle
  beaver2Parts.root.scale.setScalar(beaver2Scale)
  const beaver2Shadow = addShadow(beaver2Home.x, 0.016, beaver2Home.z, beaver2Scale, 0.72)
  group.add(beaver2Parts.root)

  const sq2Parts = animal('scoiattolo', 1)
  const sq2Home = new T.Vector3(6.15, ground(6.15, 8.2) + 0.34, 8.2)
  const sq2Stops: [number, number, number][] = [
    [6.15, ground(6.15, 8.2) + 0.34, 8.2],
    [6.85, ground(6.85, 8.0) + 0.34, 8.0],
    [6.0, ground(6.0, 9.1) - 0.04, 9.1],
  ]
  const sq2Scale = 0.78
  const sq2Angle = -0.68
  sq2Parts.root.position.copy(sq2Home)
  sq2Parts.root.rotation.y = sq2Angle
  sq2Parts.root.scale.setScalar(sq2Scale)
  const sq2Shadow = addShadow(sq2Home.x, sq2Home.y + 0.04, sq2Home.z, sq2Scale * 0.8, 0.75)
  group.add(sq2Parts.root)

  const swarmConfigs = [
    { cx: 9.6, cy: 3.6, cz: 1.4, rx: 1.45, rz: 1.25, speed: 1.15, phase: 0.2, s: 0.68 },
    { cx: 9.8, cy: 2.3, cz: 3.1, rx: 1.25, rz: 1.35, speed: -1.32, phase: 1.8, s: 0.62 },
    { cx: 10.6, cy: 3.1, cz: 0.4, rx: 1.45, rz: 1.15, speed: 1.05, phase: 3.1, s: 0.74 },
    { cx: 8.6, cy: 2.8, cz: 2.0, rx: 1.32, rz: 1.12, speed: 1.24, phase: 4.6, s: 0.65 },
  ]
  const swarmBees = swarmConfigs.map((cfg) => {
    const parts = animal('ape', 0)
    parts.root.scale.setScalar(cfg.s)
    parts.root.position.set(
      cfg.cx + sin(cfg.phase) * cfg.rx,
      cfg.cy + sin(cfg.phase * 1.9) * 0.26,
      cfg.cz + sin(cfg.phase * 0.72 + cfg.phase) * cfg.rz,
    )
    group.add(parts.root)
    return { ...cfg, ...parts }
  })

  const fishConfigs = [
    { cz: -3.2, rz: 3.2, offset: -0.25, rx: 0.9, y: 0.41, speed: 0.42, phase: 0.4, s: 0.76, variant: 1 },
    { cz: 4.8, rz: 2.8, offset: -0.45, rx: 1.45, y: 0.4, speed: -0.38, phase: 2.2, s: 0.72, variant: 2 },
    { cz: 7.4, rz: 2.6, offset: 0.35, rx: 1.35, y: 0.42, speed: 0.46, phase: 4.0, s: 0.68, variant: 1 },
    { cz: 1.2, rz: 4.6, offset: 0.15, rx: 1.15, y: 0.41, speed: 0.34, phase: 5.1, s: 0.74, variant: 3 },
  ]
  const schoolFish = fishConfigs.map((cfg) => {
    const parts = animal('pesce', cfg.variant)
    parts.root.scale.setScalar(cfg.s)
    const initZ = cfg.cz + sin(cfg.phase) * cfg.rz
    const initLim = Math.max(0.4, width(initZ) - 0.95)
    const initX = river(initZ) + clamp(cfg.offset + cos(cfg.phase) * cfg.rx, -initLim, initLim)
    parts.root.position.set(initX, cfg.y, initZ)
    const shadow = addShadow(initX, 0.016, initZ, cfg.s, 0.3)
    group.add(parts.root)
    return { ...cfg, ...parts, shadow }
  })

  const babyFrogParts = animal('rana', 1)
  const babyStops: [number, number, number][] = [
    [0.4, 0.06, 8.8],
    [-0.4, 0.06, 9.6],
  ]
  const babyFrogScale = 0.56
  const babyFrogAngle = -0.22
  babyFrogParts.root.position.set(...babyStops[0])
  babyFrogParts.root.rotation.y = babyFrogAngle
  babyFrogParts.root.scale.setScalar(babyFrogScale)
  const babyFrogShadow = addShadow(babyStops[0][0], 0.08, babyStops[0][2], babyFrogScale, 0.72)
  group.add(babyFrogParts.root)

  const hopperParts = animal('rana', 1)
  const hopperStops: [number, number, number][] = [
    [2.0, 0.06, 8.4],
    [1.6, 0.06, 10.2],
  ]
  const hopperScale = 0.7
  hopperParts.root.position.set(...hopperStops[0])
  hopperParts.root.scale.setScalar(hopperScale)
  const hopperShadow = addShadow(hopperStops[0][0], 0.08, hopperStops[0][2], hopperScale, 0.7)
  group.add(hopperParts.root)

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

  let lastBearWander = 0
  let moodVal = 0
  let appliedMood = -1
  let cacheVersion = 0
  const seasonVec = new T.Vector4(1, 0, 0, 0)
  const targetSeasonVec = new T.Vector4(1, 0, 0, 0)
  const appliedSeasonVec = new T.Vector4(-1, 0, 0, 0)

  let windBurst = 0
  const attractPos = new T.Vector3(0, 1.5, 0)
  let attractStrength = 0
  const waterPoke = { x: 0, z: 0, strength: 0 }
  const tmpColorA = new T.Color()

  const peaksMat = peaks.material as T.MeshBasicMaterial
  const farMat = far.material as T.MeshLambertMaterial
  const fallsMat = falls.material as T.MeshBasicMaterial
  const cloudsMat = clouds.material as T.MeshBasicMaterial
  const flecksMat = flecks.material as T.MeshBasicMaterial
  const foamMats = foam.map((p) => p.material as T.MeshBasicMaterial)
  const hitTargets = [...contraptions.hitTargets, ...expansions.hitTargets]

  function pokeWater(x: number, z: number, t: number) {
    const slot = pokeRipples[rippleCursor % pokeRipples.length]
    rippleCursor++
    slot.mesh.position.set(x, 0.032, z)
    slot.mesh.scale.setScalar(1)
    slot.mesh.visible = true
    slot.mat.opacity = 0.85
    slot.start = t
    waterPoke.x = x
    waterPoke.z = z
    waterPoke.strength = 1.0
    attractPos.set(x, 1.1, z)
    attractStrength = Math.max(attractStrength, 0.65)
  }

  function pokeMeadow(x: number, y: number, z: number) {
    attractPos.set(x, y + 0.7, z)
    attractStrength = 1.0
  }

  function setAmbientAttract(x: number, y: number, z: number, strength: number) {
    attractPos.set(x, y, z)
    attractStrength = Math.max(attractStrength, strength)
  }

  function triggerHit(meta: HitMeta, t: number) {
    if (meta.kind === 'dandelion') {
      const origin = expansions.trigger('dandelion', '', meta.idx, t)
      if (origin) {
        seedCloud.burst(origin[0], origin[1], origin[2], t)
        windBurst = 1.0
        attractPos.set(origin[0], origin[1] + 0.5, origin[2])
        attractStrength = Math.max(attractStrength, 0.85)
        return true
      }
      return false
    }
    if (meta.kind === 'contraption') {
      contraptions.trigger(meta.id)
      expansions.trigger('contraption', meta.id, -1, t)
      if (meta.id === 'teleferica') windBurst = Math.max(windBurst, 0.85)
      return true
    }
    if (meta.kind === 'chick') {
      const pos = expansions.trigger('chick', meta.id, -1, t)
      if (pos) {
        attractPos.set(pos[0], pos[1] + 0.65, pos[2])
        attractStrength = Math.max(attractStrength, 0.7)
      }
      return true
    }
    if (meta.kind === 'cat') {
      const pos = expansions.trigger('cat', meta.id, -1, t)
      if (pos) {
        attractPos.set(pos[0], pos[1] + 0.75, pos[2])
        attractStrength = Math.max(attractStrength, 0.72)
      }
      return true
    }
    if (meta.kind === 'horse') {
      const pos = expansions.trigger('horse', '', meta.idx, t)
      if (pos) {
        attractPos.set(pos[0], pos[1] + 1.35, pos[2])
        attractStrength = Math.max(attractStrength, 0.78)
      }
      return true
    }
    return false
  }

  function getAnimalMouth(id: AnimalId): AnimalMouth {
    const actor = actors.find((a) => a.id === id)
    if (actor) {
      const { s, root } = actor
      const yaw = root.rotation.y
      const fwd =
        id === 'orso'
          ? 0.9 * s
          : id === 'castoro'
            ? 0.82 * s
            : id === 'scoiattolo'
              ? 0.72 * s
              : id === 'ape'
                ? 0.82 * s
                : id === 'pesce'
                  ? 0.86 * s
                  : 0.68 * s
      const yOff =
        id === 'orso'
          ? 1.26 * s
          : id === 'castoro'
            ? 1.04 * s
            : id === 'scoiattolo'
              ? 1.18 * s
              : id === 'ape'
                ? -0.06 * s
                : id === 'pesce'
                  ? -0.06 * s
                  : 0.74 * s
      return {
        pos: [root.position.x + sin(yaw) * fwd, root.position.y + yOff, root.position.z + cos(yaw) * fwd],
      }
    }
    return expansions.getExtraMouth(id as Exclude<AnimalId, Species>)
  }

  function feedAnimal(id: AnimalId, camPos: T.Vector3, t: number) {
    const mouth = getAnimalMouth(id)
    feeding.trigger(id, mouth, [camPos.x, camPos.y, camPos.z], t)
    attractPos.set(mouth.pos[0], mouth.pos[1] + 0.35, mouth.pos[2])
    attractStrength = Math.max(attractStrength, 0.75)
  }

  function update(
    t: number,
    selected: FocusId | null,
    pixels: number,
    dt = 0.016,
    mood: Mood = 'mattina',
    season: Season = 'primavera',
    fog?: T.Fog | T.FogExp2 | null,
  ) {
    const stepDt = t === 0 ? 0 : clamp(dt, 0, 0.05)
    const targetMood = mood === 'mattina' ? 0 : mood === 'oro' ? 1 : 2
    if (t === 0 || dt > 0.27) {
      moodVal = targetMood
    } else if (Math.abs(moodVal - targetMood) > 0.002) {
      moodVal += (targetMood - moodVal) * clamp(stepDt * 3.8, 0, 1)
      if (Math.abs(moodVal - targetMood) <= 0.002) moodVal = targetMood
    }

    seasonTargetVec(season, targetSeasonVec)
    const distToTarget =
      (seasonVec.x - targetSeasonVec.x) ** 2 +
      (seasonVec.y - targetSeasonVec.y) ** 2 +
      (seasonVec.z - targetSeasonVec.z) ** 2 +
      (seasonVec.w - targetSeasonVec.w) ** 2
    if (t === 0 || dt > 0.27) {
      seasonVec.copy(targetSeasonVec)
    } else if (distToTarget > 0.00001) {
      seasonVec.lerp(targetSeasonVec, clamp(stepDt * 3.2, 0, 1))
      const after =
        (seasonVec.x - targetSeasonVec.x) ** 2 +
        (seasonVec.y - targetSeasonVec.y) ** 2 +
        (seasonVec.z - targetSeasonVec.z) ** 2 +
        (seasonVec.w - targetSeasonVec.w) ** 2
      if (after <= 0.00004) seasonVec.copy(targetSeasonVec)
    }

    const moodDirty = moodVal !== appliedMood
    const seasonDirty =
      (seasonVec.x - appliedSeasonVec.x) ** 2 +
        (seasonVec.y - appliedSeasonVec.y) ** 2 +
        (seasonVec.z - appliedSeasonVec.z) ** 2 +
        (seasonVec.w - appliedSeasonVec.w) ** 2 >
      0.00001
    if (moodDirty || seasonDirty) {
      appliedMood = moodVal
      appliedSeasonVec.copy(seasonVec)
      cacheVersion++
      const tGold = clamp(moodVal, 0, 1)
      const tNight = clamp(moodVal - 1, 0, 1)
      skyMood.value = moodVal
      skySeason.value.copy(seasonVec)
      waterMood.value = moodVal
      waterSeason.value.copy(seasonVec)
      dust.material.uniforms.mood.value = moodVal
      terrainUniforms.seasonWeights.value.copy(seasonVec)
      blossomPetals.material.uniforms.seasonWeights.value.copy(seasonVec)

      blend3(terrainUniforms.moodTint.value, C_WHITE, C_TERRAIN_GOLD, C_TERRAIN_NIGHT, tGold, tNight)

      blend3(tmpColorA, C_WHITE, C_PEAKS_AUT, C_PEAKS_WIN, seasonVec.z, seasonVec.w)
      blend3(peaksMat.color, tmpColorA, C_PEAKS_GOLD, C_PEAKS_NIGHT, tGold, tNight)
      blend3(tmpColorA, C_WHITE, C_FAR_AUT, C_FAR_WIN, seasonVec.z, seasonVec.w)
      blend3(farMat.color, tmpColorA, C_FAR_GOLD, C_FAR_NIGHT, tGold, tNight)

      blend3(fallsMat.color, C_WHITE, C_FALLS_GOLD, C_FALLS_NIGHT, tGold, tNight)
      blend3(cloudsMat.color, C_WHITE, C_CLOUDS_GOLD, C_CLOUDS_NIGHT, tGold, tNight)
      blend3(flecksMat.color, C_WHITE, C_FALLS_GOLD, C_FALLS_NIGHT, tGold, tNight)
      for (const fm of foamMats) blend3(fm.color, C_WHITE, C_FALLS_GOLD, C_FALLS_NIGHT, tGold, tNight)

      blend3(sun.color, C_SUN_MORN, C_SUN_GOLD, C_SUN_NIGHT, tGold, tNight)
      sun.intensity = 3.31 + tGold * 0.24 - tNight * 2.2
      blend3(hemi.color, C_HEMI_SKY_MORN, C_HEMI_SKY_GOLD, C_HEMI_SKY_NIGHT, tGold, tNight)
      blend3(hemi.groundColor, C_HEMI_GND_MORN, C_HEMI_GND_GOLD, C_HEMI_GND_NIGHT, tGold, tNight)
      hemi.intensity = 1.33 - tGold * 0.15 - tNight * 0.13
      blend3(rim.color, C_RIM_MORN, C_RIM_GOLD, C_RIM_NIGHT, tGold, tNight)
      rim.intensity = 1.25 + tGold * 0.2 - tNight * 0.55

      blend3(tmpColorA, C_FOG_MORN, C_FOG_AUT, C_FOG_WIN, seasonVec.z, seasonVec.w)
      blend3(terrainUniforms.fogColor.value, tmpColorA, C_FOG_GOLD, C_FOG_NIGHT, tGold, tNight)
      if (fog) fog.color.copy(terrainUniforms.fogColor.value)
    }

    if (stepDt > 0) {
      windBurst *= Math.exp(-stepDt * 0.42)
      if (windBurst < 0.005) windBurst = 0
      attractStrength *= Math.exp(-stepDt * 0.36)
      if (attractStrength < 0.005) attractStrength = 0
      waterPoke.strength *= Math.exp(-stepDt * 0.65)
      if (waterPoke.strength < 0.01) waterPoke.strength = 0
    }

    for (const r of pokeRipples) {
      if (!r.mesh.visible) continue
      const age = t - r.start
      if (age < 0 || age > 1.35) {
        r.mesh.visible = false
      } else {
        const f = age / 1.35
        r.mesh.scale.setScalar(1 + f * 4.8)
        r.mat.opacity = (1 - f) * 0.82
      }
    }

    dust.material.uniforms.time.value = t
    dust.material.uniforms.pixels.value = pixels
    dust.material.uniforms.attractPos.value.copy(attractPos)
    dust.material.uniforms.attractStrength.value = attractStrength
    blossomPetals.material.uniforms.time.value = t
    blossomPetals.material.uniforms.pixels.value = pixels
    blossomPetals.material.uniforms.wind.value = windBurst
    seedCloud.points.material.uniforms.time.value = t
    seedCloud.points.material.uniforms.pixels.value = pixels
    time.value = t
    contraptions.update(t, moodVal, stepDt, windBurst, attractPos, attractStrength)
    feeding.update(t, getAnimalMouth)
    expansions.update(t, stepDt, moodVal, seasonVec, windBurst, feeding.getActiveReaction())

    clouds.position.x = sin(t * 0.025) * 14
    clouds.position.y = sin(t * 0.06) * 0.25
    birds.position.x = 5 + sin(t * 0.072) * 22
    birds.position.y = 13.5 + sin(t * 0.55) * 0.48
    for (const [i, p] of foam.entries()) p.position.y = 0.12 * sin(i * 7.1 + t * 3.1)
    for (const [i, p] of rings.entries()) {
      const f = (t * 0.47 + i * 0.32) % 1
      p.scale.setScalar(1 + f * 0.542)
      const m = p.material as T.MeshBasicMaterial
      m.opacity = sin(pi * f) * 0.76
    }
    flecks.position.z = 0.22 * sin(t * 0.65)

    for (const actor of actors) {
      const { id, i, home, root, head, tail, wings, s, angle, shadow } = actor
      const f = i + t * 1.63
      const focus = selected === id
      const fr = feeding.getReaction(id)
      const munch = fr.munch
      const happy = fr.happy
      root.visible = shadow.visible = true

      if (t === 0) {
        actor.wanderTime = 0
        actor.heading = angle
        actor.baseY = home.y
        root.position.copy(home)
        root.rotation.set(0, angle, 0)
      } else {
        actor.wanderTime += stepDt * (focus ? (fr.active ? 0.04 : 0.16) : 1.0)
      }
      const w = actor.wanderTime

      head.rotation.y = 0.108 * sin(f * 0.61) - (focus ? 0.18 : 0) * angle
      head.rotation.z = 0.055 * cos(f * 0.52)
      head.rotation.x = -0.072 + 0.062 * sin(f) + munch * 0.42
      root.scale.y = s * (1 + 0.018 * sin(f) + munch * 0.06 + happy * 0.09)

      if (id === 'orso') {
        if (t > 0) {
          const x = home.x + 1.45 * sin(w * 0.24)
          const z = home.z + 0.72 * sin(w * 0.48)
          const gy = ground(x, z) - 0.05
          const vx = 1.45 * 0.24 * cos(w * 0.24)
          const vz = 0.72 * 0.48 * cos(w * 0.48)
          actor.baseY = gy
          actor.heading = lerpAngle(actor.heading, Math.atan2(vx, vz), clamp(stepDt * 4.5, 0, 1))
          root.position.set(x, gy + Math.abs(sin(w * 2.8)) * 0.055 + happy * 0.24, z)
          root.rotation.y = actor.heading
          root.rotation.z = sin(w * 2.8) * 0.045 + sin(t * 10) * happy * 0.06
          shadow.position.set(x, gy + 0.084, z)
        }
        lastBearWander = w
      } else if (id === 'castoro') {
        if (t > 0) {
          const x = home.x + 0.95 * (1 - cos(w * 0.34))
          const z = home.z + 0.95 * sin(w * 0.34)
          const vx = 0.95 * 0.34 * sin(w * 0.34)
          const vz = 0.95 * 0.34 * cos(w * 0.34)
          actor.baseY = home.y
          actor.heading = lerpAngle(actor.heading, Math.atan2(vx, vz), clamp(stepDt * 4.2, 0, 1))
          root.position.set(x, home.y + 0.043 * sin(f) + happy * 0.22, z)
          root.rotation.y = actor.heading + 0.08 * cos(f * 0.62)
          shadow.position.set(x, 0.016, z)
        } else {
          root.position.y = home.y + 0.043 * sin(f)
          root.rotation.y = angle + 0.107 * cos(f * 0.62)
        }
        tail.rotation.x = sin(t * 14) * happy * 0.18
        rings[0].position.set(root.position.x, 0.026, root.position.z)
      } else if (id === 'scoiattolo') {
        if (t > 0) {
          const c = sampleCircuit(squirrelStops, w * 0.14, 0.45, 0.45)
          actor.baseY = c.baseY
          if (c.moving) {
            actor.heading = lerpAngle(actor.heading, Math.atan2(c.dx, c.dz), clamp(stepDt * 8, 0, 1))
          }
          root.position.set(c.x, c.baseY + c.arcY + happy * 0.28, c.z)
          root.rotation.y = actor.heading
          shadow.position.set(c.x, c.baseY + 0.08, c.z)
          shadow.scale.setScalar((1 - c.arcY * 0.5) * 2.1)
        }
        tail.rotation.z = 0.084 * sin(f * 1.4) + sin(t * 16) * (munch + happy) * 0.18
      } else if (id === 'ape') {
        if (t > 0) {
          const x = home.x + 1.55 * sin(w * 0.42)
          const z = home.z + 1.45 * sin(w * 0.28)
          const y = home.y + 0.28 * sin(w * 0.84) + sin(t * 3) * 0.08 + happy * 0.24
          const vx = 1.55 * 0.42 * cos(w * 0.42)
          const vz = 1.45 * 0.28 * cos(w * 0.28)
          actor.baseY = home.y
          actor.heading = lerpAngle(actor.heading, Math.atan2(vx, vz), clamp(stepDt * 5, 0, 1))
          root.position.set(x, y, z)
          root.rotation.y = actor.heading
          root.rotation.z = -vx * 0.24
          shadow.position.set(x, ground(x, z) + 0.13, z)
        } else {
          root.position.y = home.y + sin(t * 3) * 0.126
          root.position.x = home.x + 0.289 * sin(t * 1.32)
          root.rotation.y = angle - 0.198 + 0.159 * cos(t * 1.3)
        }
        wings.forEach(
          (wing, j) => (wing.rotation.z = (j ? 1 : -1) * 0.52 * sin(t * (34 + (munch + happy) * 14))),
        )
      } else if (id === 'pesce') {
        const jump = Math.pow(clamp(sin(t * 1.461), 0, 1), 4)
        if (t > 0) {
          const rawZ = home.z + 1.4 * (1 - cos(w * 0.36))
          const lim = Math.max(0.4, width(rawZ) - 0.9)
          const rawX = home.x + 1.35 * sin(w * 0.36)
          const x = river(rawZ) + clamp(rawX - river(rawZ), -lim, lim)
          const vx = 1.35 * 0.36 * cos(w * 0.36)
          const vz = 1.4 * 0.36 * sin(w * 0.36)
          actor.baseY = home.y
          actor.heading = lerpAngle(actor.heading, Math.atan2(vx, vz), clamp(stepDt * 4.5, 0, 1))
          root.position.set(x, home.y - 0.061 + sin(f) * 0.078 + 0.58 * jump + happy * 0.32, rawZ)
          root.rotation.y = actor.heading
          shadow.position.set(x, 0.016, rawZ)
        } else {
          root.position.y = home.y - 0.061 + sin(f) * 0.078 + 0.58 * jump
        }
        root.rotation.x = -0.204 - jump * 0.418
        tail.rotation.y = sin(t * (4.8 + happy * 9)) * (0.173 + happy * 0.14)
        rings[3].position.set(root.position.x, 0.026, root.position.z)
        const fDrop = clamp(sin(t * 1.461), 0, 1)
        drops.visible = fDrop > 0.04
        drops.position.set(root.position.x, 0.091, root.position.z)
        drops.scale.set(0.51 + 0.54 * fDrop, fDrop ** 2, 0.51 + 0.54 * fDrop)
      } else if (id === 'rana') {
        if (t > 0) {
          const c = sampleCircuit(frogStops, w * 0.16, 0.6, 0.65)
          actor.baseY = c.baseY
          if (c.moving) {
            actor.heading = lerpAngle(actor.heading, Math.atan2(c.dx, c.dz), clamp(stepDt * 9, 0, 1))
          }
          root.position.set(c.x, c.baseY + c.arcY + happy * 0.34, c.z)
          root.rotation.y = actor.heading
          shadow.position.set(c.x, c.baseY + 0.02, c.z)
          shadow.scale.setScalar((1 - c.arcY * 0.45) * 1.65)
        }
        rings[2].position.set(root.position.x, 0.026, root.position.z)
      }
    }

    const bearFeed = feeding.getReaction('orso')
    const fc = t * 2.1 + 1.4
    if (t > 0) {
      const cx = cubHome.x + 1.45 * sin(lastBearWander * 0.24)
      const cz = cubHome.z + 0.72 * sin(lastBearWander * 0.48)
      const cgy = ground(cx, cz) - 0.04
      const cvx = 1.45 * 0.24 * cos(lastBearWander * 0.24)
      const cvz = 0.72 * 0.48 * cos(lastBearWander * 0.48)
      cubParts.root.position.set(
        cx,
        cgy + Math.abs(sin(lastBearWander * 3.8)) * 0.075 + bearFeed.happy * 0.22,
        cz,
      )
      cubParts.root.rotation.y = Math.atan2(cvx, cvz)
      cubParts.root.rotation.z = sin(lastBearWander * 3.8) * 0.06
      cubShadow.position.set(cx, cgy + 0.08, cz)
    }
    cubParts.root.scale.y = cubScale * (1 + 0.024 * sin(fc) + bearFeed.happy * 0.08)
    cubParts.head.rotation.y = 0.16 * sin(fc * 0.72)
    cubParts.head.rotation.z = 0.08 * cos(fc * 0.55)
    cubParts.head.rotation.x = -0.05 + 0.08 * sin(fc) + bearFeed.munch * 0.35

    const fb = t * 1.5 + 0.9
    if (t > 0) {
      const bx = beaver2Home.x + 0.82 * sin(t * 0.36)
      const bz = beaver2Home.z + 0.72 * sin(t * 0.72)
      const bvx = 0.82 * 0.36 * cos(t * 0.36)
      const bvz = 0.72 * 0.72 * cos(t * 0.72)
      beaver2Parts.root.position.set(bx, beaver2Home.y + 0.05 * sin(fb * 1.2), bz)
      beaver2Parts.root.rotation.y = Math.atan2(bvx, bvz)
      beaver2Shadow.position.set(bx, 0.016, bz)
      rings[1].position.set(bx, 0.026, bz)
    }
    beaver2Parts.head.rotation.y = 0.14 * sin(fb * 0.8)

    const fs = t * 2.0 + 2.3
    if (t > 0) {
      const sc = sampleCircuit(sq2Stops, t * 0.16, 0.42, 0.38)
      sq2Parts.root.position.set(sc.x, sc.baseY + sc.arcY, sc.z)
      if (sc.moving) {
        sq2Parts.root.rotation.y = Math.atan2(sc.dx, sc.dz)
      }
      sq2Shadow.position.set(sc.x, sc.baseY + 0.04, sc.z)
    }
    sq2Parts.tail.rotation.z = 0.16 * sin(fs * 2.1)
    sq2Parts.head.rotation.y = 0.18 * sin(fs * 0.9)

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
      b.wings.forEach((wing, j) => (wing.rotation.z = (j ? 1 : -1) * 0.56 * sin(t * 38 + idx * 1.7)))
    }

    for (const sf of schoolFish) {
      const a = t * sf.speed + sf.phase
      const z = sf.cz + sin(a) * sf.rz
      const lim = Math.max(0.4, width(z) - 0.95)
      let x = river(z) + clamp(sf.offset + cos(a) * sf.rx, -lim, lim)
      let targetZ = z
      if (waterPoke.strength > 0.05) {
        const dPoke = Math.hypot(x - waterPoke.x, z - waterPoke.z)
        const pull = clamp(1 - dPoke / 7.5, 0, 1) * waterPoke.strength * 0.55
        if (pull > 0.02) {
          targetZ = z + (waterPoke.z - z) * pull
          const pLim = Math.max(0.4, width(targetZ) - 0.85)
          x = river(targetZ) + clamp(x + (waterPoke.x - x) * pull - river(targetZ), -pLim, pLim)
        }
      }
      const na = a + 0.05 * Math.sign(sf.speed)
      const nz = sf.cz + sin(na) * sf.rz
      const nLim = Math.max(0.4, width(nz) - 0.95)
      const nx = river(nz) + clamp(sf.offset + cos(na) * sf.rx, -nLim, nLim)
      sf.root.position.set(x, sf.y + sin(t * 2.4 + sf.phase) * 0.04, targetZ)
      sf.root.rotation.y =
        waterPoke.strength > 0.2
          ? Math.atan2(waterPoke.x - x, waterPoke.z - targetZ)
          : Math.atan2(nx - x, nz - z)
      sf.tail.rotation.y = sin(t * (6.5 + waterPoke.strength * 3.5) + sf.phase) * 0.22
      sf.shadow.position.set(x, 0.016, targetZ)
    }

    const ff = t * 2.4 + 0.5
    if (t > 0) {
      const bc = sampleCircuit(babyStops, t * 0.19, 0.62, 0.52)
      babyFrogParts.root.position.set(bc.x, bc.baseY + bc.arcY, bc.z)
      if (bc.moving) babyFrogParts.root.rotation.y = Math.atan2(bc.dx, bc.dz)
      babyFrogShadow.position.set(bc.x, bc.baseY + 0.02, bc.z)
    }
    babyFrogParts.root.scale.y = babyFrogScale * (1 + 0.032 * sin(ff))
    babyFrogParts.head.rotation.y = 0.14 * sin(ff * 0.6)

    if (t > 0) {
      const hc = sampleCircuit(hopperStops, t * 0.22, 0.6, 0.68)
      hopperParts.root.position.set(hc.x, hc.baseY + hc.arcY, hc.z)
      if (hc.moving) hopperParts.root.rotation.y = Math.atan2(hc.dx, hc.dz)
      hopperShadow.position.set(hc.x, hc.baseY + 0.02, hc.z)
      hopperShadow.scale.setScalar((1 - hc.arcY * 0.45) * 1.4)
    }

    return cacheVersion
  }

  return {
    group,
    update,
    actors,
    sun,
    hitTargets,
    pokeWater,
    pokeMeadow,
    setAmbientAttract,
    triggerHit,
    feedAnimal,
    getNotePos: expansions.getNotePos,
    getChickPositions: expansions.getChickPositions,
    getCatPositions: expansions.getCatPositions,
    getExtraAnimalPos: expansions.getExtraAnimalPos,
  }
}
export type World = ReturnType<typeof createWorld>
export const start: XYZ = [0, 15.6, 38.2]
