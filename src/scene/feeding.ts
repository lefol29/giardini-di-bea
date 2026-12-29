import * as T from 'three'
import type { AnimalId } from '../guide'
import { Batch, type XYZ, pi, sin, cos, clamp } from './model'

export type AnimalMouth = { pos: XYZ; secondaryPos?: XYZ }
export type FeedReaction = { id: AnimalId; munch: number; happy: number; active: boolean }

const FEED_DURATION = 2.45
const TOSS_END = 0.52
const MUNCH_END = 1.72

const crumbTint: Record<AnimalId, string> = {
  orso: '#ec3a4c',
  castoro: '#e8c78a',
  scoiattolo: '#c97834',
  ape: '#ffd23f',
  pesce: '#ffb33b',
  rana: '#8cf57a',
  lontra: '#7de0f5',
  coniglio: '#f5822a',
  tartaruga: '#ee3f52',
  martin: '#9ce6f8',
  riccio: '#f03e42',
  pulcini: '#ffd23f',
  cavalli: '#ef4444',
  gatti: '#ff8a75',
  eagle: '#ff9466',
}

function buildFoodProp(id: AnimalId): T.Group {
  const g = new T.Group()
  const b = new Batch()

  if (id === 'orso') {
    // Red & blue berries + golden honey drop
    b.ball('#ec3a4c', [-0.09, 0.02, 0.04], [0.11, 0.1, 0.11], undefined, 1)
    b.ball('#4a6cf7', [0.09, 0.01, 0.05], [0.095, 0.095, 0.095], undefined, 1)
    b.ball('#ffbe2e', [0, 0.12, -0.02], [0.12, 0.13, 0.11], undefined, 1)
    b.ball('#5ab538', [-0.02, 0.21, 0.02], [0.09, 0.03, 0.05], [0, 0.4, 0.3], 0)
  } else if (id === 'castoro') {
    // Fresh peeled birch stick with two tiny green leaves
    b.stick('#e8c78a', [-0.28, 0, 0], [0.28, 0.05, 0], 0.06, 0.052, 6)
    b.stick('#c4985a', [-0.29, 0, 0], [-0.14, 0.01, 0], 0.064, 0.06, 6)
    b.ball('#62b53e', [0.2, 0.11, 0.05], [0.11, 0.04, 0.065], [0.2, 0.3, 0.45], 0)
    b.ball('#82d14e', [0.08, 0.1, -0.06], [0.095, 0.035, 0.055], [-0.2, -0.4, 0.55], 0)
  } else if (id === 'scoiattolo') {
    // Glossy low-poly acorn
    b.ball('#b05e24', [0, -0.02, 0], [0.13, 0.16, 0.13], [0.2, 0, 0.2], 1)
    b.ball('#61311f', [0.02, 0.1, 0], [0.16, 0.09, 0.16], [0.2, 0, 0.2], 1)
    b.stick('#462317', [0.03, 0.14, 0], [0.08, 0.25, 0], 0.028, 0.022, 5)
  } else if (id === 'ape') {
    // Blooming pink & gold nectar flower
    b.ball('#ffd23f', [0, 0, 0], [0.095, 0.095, 0.07], undefined, 1)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * pi * 2
      b.ball(k % 2 === 0 ? '#ff85a8' : '#ffa6c1', [cos(a) * 0.16, sin(a) * 0.16, 0], [0.09, 0.065, 0.04], [0, 0, a], 0)
    }
  } else if (id === 'pesce') {
    // 3 golden-orange food crumbs cluster
    b.ball('#ff9c33', [-0.1, 0.02, 0], [0.085, 0.075, 0.085], undefined, 1)
    b.ball('#ffd257', [0.1, 0.05, 0.06], [0.075, 0.07, 0.075], undefined, 1)
    b.ball('#ffad33', [0.01, -0.05, -0.07], [0.07, 0.065, 0.07], undefined, 1)
  } else if (id === 'rana') {
    // Glowing emerald winged pond treat
    b.ball('#7ef56c', [0, 0, 0], [0.09, 0.085, 0.11], undefined, 1)
    b.ball('#e6ffff', [-0.11, 0.06, 0], [0.1, 0.025, 0.055], [0, 0.2, 0.4], 0)
    b.ball('#e6ffff', [0.11, 0.06, 0], [0.1, 0.025, 0.055], [0, -0.2, -0.4], 0)
  } else if (id === 'lontra' || id === 'martin') {
    // Gleaming silver-aqua minnow
    b.ball('#6ed8f0', [0, 0, 0], [0.09, 0.1, 0.22], undefined, 1)
    b.ball('#fff8e8', [0, -0.03, 0.03], [0.07, 0.06, 0.16], undefined, 0)
    b.tri([0, 0, -0.18], [0, 0.11, -0.34], [0, -0.11, -0.34], '#6ed8f0', '#b5f3ff', '#4cb8d4')
    b.ball('#1d1219', [0.055, 0.025, 0.14], [0.022, 0.022, 0.02], undefined, 0)
    b.ball('#1d1219', [-0.055, 0.025, 0.14], [0.022, 0.022, 0.02], undefined, 0)
  } else if (id === 'coniglio') {
    // Crisp orange carrot with leafy green top
    b.tube('#f27920', [0, 0, 0], 0.09, 0.025, 0.34, 6, [0.3, 0, 0.2])
    b.stick('#5bb53b', [-0.03, 0.15, -0.04], [-0.09, 0.3, -0.06], 0.025, 0.015, 4)
    b.stick('#6fd145', [-0.03, 0.15, -0.04], [0.02, 0.31, -0.02], 0.025, 0.015, 4)
    b.stick('#4ca332', [-0.03, 0.15, -0.04], [0.09, 0.27, -0.09], 0.022, 0.014, 4)
  } else if (id === 'tartaruga') {
    // Ripe red conical strawberry with green leafy cap (wide top, pointy bottom)
    b.tube('#ea3346', [0, -0.02, 0], 0.03, 0.125, 0.24, 7, [pi, 0, 0])
    b.ball('#429636', [0, 0.11, 0], [0.11, 0.045, 0.11], undefined, 1)
    b.ball('#fff4b8', [0.075, 0.02, 0.055], [0.02, 0.02, 0.016], undefined, 0)
    b.ball('#fff4b8', [-0.07, -0.04, 0.055], [0.02, 0.02, 0.016], undefined, 0)
  } else if (id === 'riccio') {
    // Glossy red apple with stem & leaf
    b.ball('#ef3538', [0, 0, 0], [0.16, 0.15, 0.16], undefined, 2)
    b.stick('#55331a', [0, 0.12, 0], [0.03, 0.24, 0], 0.022, 0.016, 5)
    b.ball('#5ab538', [0.08, 0.2, 0], [0.085, 0.035, 0.045], [0, 0, 0.4], 0)
  } else if (id === 'cavalli') {
    // Glossy red apple + 2 crisp white sugar cubes
    b.ball('#ef4444', [-0.04, 0.02, 0], [0.165, 0.155, 0.165], undefined, 2)
    b.stick('#55331a', [-0.04, 0.14, 0], [-0.01, 0.26, 0], 0.022, 0.016, 5)
    b.ball('#5ab538', [0.04, 0.22, 0], [0.085, 0.035, 0.045], [0, 0, 0.4], 0)
    b.box('#fffdf7', [0.17, -0.06, 0.06], [0.09, 0.085, 0.09], [0.15, 0.35, 0.08])
    b.box('#f2efe6', [0.15, 0.02, -0.05], [0.082, 0.078, 0.082], [-0.1, -0.25, 0.1])
  } else if (id === 'gatti') {
    // Cute salmon-pink fish snack for Gigio & Loki
    b.ball('#ff8370', [0, 0, 0], [0.085, 0.095, 0.21], undefined, 1)
    b.ball('#fff2e8', [0, -0.032, 0.02], [0.064, 0.055, 0.15], undefined, 0)
    b.tri([0, 0, -0.17], [0, 0.11, -0.32], [0, -0.11, -0.32], '#ff8370', '#ffb8ad', '#e05b48')
    b.ball('#1d1219', [0.05, 0.022, 0.13], [0.02, 0.02, 0.018], undefined, 0)
    b.ball('#1d1219', [-0.05, 0.022, 0.13], [0.02, 0.02, 0.018], undefined, 0)
  } else if (id === 'eagle') {
    // Deluxe royal salmon snack with golden glaze for Eagle
    b.ball('#ff7355', [0, 0, 0], [0.105, 0.11, 0.24], undefined, 1)
    b.ball('#fff4de', [0, -0.035, 0.03], [0.075, 0.065, 0.17], undefined, 0)
    b.box('#ffd15c', [0, 0.085, 0.02], [0.06, 0.025, 0.18], [0, 0, 0])
    b.tri([0, 0, -0.2], [0, 0.125, -0.36], [0, -0.125, -0.36], '#ff7355', '#ffd15c', '#db5236')
    b.ball('#1d1219', [0.062, 0.028, 0.15], [0.022, 0.022, 0.018], undefined, 0)
    b.ball('#1d1219', [-0.062, 0.028, 0.15], [0.022, 0.022, 0.018], undefined, 0)
  } else {
    // Warm toasted corn kernels & sunflower seeds for clear contrast on both Leo & Bea
    b.ball('#e6821e', [-0.065, 0.015, 0.035], [0.075, 0.065, 0.075], undefined, 1)
    b.ball('#9c5218', [0.07, -0.005, 0.04], [0.068, 0.06, 0.068], undefined, 1)
    b.ball('#ffcb30', [0.0, 0.09, -0.03], [0.072, 0.064, 0.072], undefined, 1)
  }

  g.add(b.mesh(false))
  g.visible = false
  return g
}

function buildHeartMesh(mainCol: string): T.Mesh {
  const b = new Batch()
  b.ball(mainCol, [-0.072, 0.06, 0], [0.082, 0.082, 0.052], [0, 0, 0.3], 1)
  b.ball(mainCol, [0.072, 0.06, 0], [0.082, 0.082, 0.052], [0, 0, -0.3], 1)
  // Flip cone so narrow tip points DOWN to form a classic heart silhouette
  b.tube(mainCol, [0, -0.048, 0], 0.01, 0.135, 0.185, 7, [pi, 0, 0])
  const m = b.mesh(false)
  const mat = m.material as T.MeshLambertMaterial
  m.material = new T.MeshBasicMaterial({
    vertexColors: true,
    toneMapped: false,
  })
  mat.dispose()
  m.visible = false
  return m
}

export function createFeedingSystem() {
  const group = new T.Group()

  const foodIds: AnimalId[] = [
    'orso',
    'castoro',
    'scoiattolo',
    'ape',
    'pesce',
    'rana',
    'lontra',
    'coniglio',
    'tartaruga',
    'martin',
    'riccio',
    'pulcini',
    'cavalli',
    'gatti',
    'eagle',
  ]
  const props = Object.fromEntries(
    foodIds.map((id) => {
      const m = buildFoodProp(id)
      group.add(m)
      return [id, m]
    }),
  ) as Record<AnimalId, T.Group>

  // Secondary food props so paired animals (Leo & Bea, Cavalli, Gigio & Loki) eat simultaneously
  const secondaryProps: Partial<Record<AnimalId, T.Group>> = {
    pulcini: buildFoodProp('pulcini'),
    cavalli: buildFoodProp('cavalli'),
    gatti: buildFoodProp('gatti'),
  }
  Object.values(secondaryProps).forEach((m) => {
    if (m) group.add(m)
  })

  // Reusable pool of 8 tiny crumbs
  const crumbGeo = new T.DodecahedronGeometry(0.052, 0)
  const crumbs = Array.from({ length: 8 }, (_, i) => {
    const mat = new T.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })
    const mesh = new T.Mesh(crumbGeo, mat)
    mesh.visible = false
    group.add(mesh)
    const ang = (i / 8) * pi * 2 + 0.3
    return {
      mesh,
      mat,
      vx: cos(ang) * (0.55 + (i % 3) * 0.25),
      vz: sin(ang) * (0.55 + (i % 2) * 0.22),
      vy: 0.95 + (i % 3) * 0.28,
      bite: i % 3,
    }
  })

  // Reusable pool of 4 floating celebration hearts (rose & gold alternating)
  const hearts = Array.from({ length: 4 }, (_, i) => {
    const mesh = buildHeartMesh(i % 2 === 0 ? '#ff6b8b' : '#ffd24c')
    group.add(mesh)
    return {
      mesh,
      ox: (i - 1.5) * 0.28,
      oz: ((i % 2) - 0.5) * 0.22,
      delay: i * 0.08,
    }
  })

  let activeId: AnimalId | null = null
  let startT = -999
  const launchA = new T.Vector3()
  const launchB = new T.Vector3()
  const reaction: FeedReaction = { id: 'orso', munch: 0, happy: 0, active: false }

  function hideAll() {
    for (const id of foodIds) props[id].visible = false
    Object.values(secondaryProps).forEach((m) => {
      if (m) m.visible = false
    })
    for (const c of crumbs) c.mesh.visible = false
    for (const h of hearts) h.mesh.visible = false
  }

  function trigger(id: AnimalId, mouth: AnimalMouth, fromPos: XYZ, now: number) {
    hideAll()
    activeId = id
    startT = now
    reaction.id = id
    reaction.munch = 0
    reaction.happy = 0
    reaction.active = true

    launchA.set(
      mouth.pos[0] + (fromPos[0] - mouth.pos[0]) * 0.34,
      mouth.pos[1] + Math.max(0.85, (fromPos[1] - mouth.pos[1]) * 0.28),
      mouth.pos[2] + (fromPos[2] - mouth.pos[2]) * 0.34,
    )
    if (mouth.secondaryPos) {
      launchB.set(
        mouth.secondaryPos[0] + (fromPos[0] - mouth.secondaryPos[0]) * 0.34,
        mouth.secondaryPos[1] + Math.max(0.85, (fromPos[1] - mouth.secondaryPos[1]) * 0.28),
        mouth.secondaryPos[2] + (fromPos[2] - mouth.secondaryPos[2]) * 0.34,
      )
    }

    const col = crumbTint[id]
    for (const c of crumbs) c.mat.color.set(col)
  }

  function update(t: number, getMouth: (id: AnimalId) => AnimalMouth) {
    if (!activeId || t === 0) {
      if (reaction.active) {
        hideAll()
        activeId = null
        reaction.active = false
        reaction.munch = 0
        reaction.happy = 0
      }
      return
    }

    const age = t - startT
    if (age < 0 || age > FEED_DURATION) {
      hideAll()
      activeId = null
      reaction.active = false
      reaction.munch = 0
      reaction.happy = 0
      return
    }

    const mouth = getMouth(activeId)
    const prop = props[activeId]
    const secProp = secondaryProps[activeId]
    const dual = !!secProp && !!mouth.secondaryPos

    if (age < TOSS_END) {
      // Phase 1: joyful parabolic toss arc toward snout/beak
      const u = clamp(age / TOSS_END, 0, 1)
      const arc = sin(u * pi) * 0.85
      prop.visible = true
      prop.position.set(
        launchA.x + (mouth.pos[0] - launchA.x) * u,
        launchA.y + (mouth.pos[1] - launchA.y) * u + arc,
        launchA.z + (mouth.pos[2] - launchA.z) * u,
      )
      prop.rotation.set(u * pi * 2, u * pi * 3, sin(u * pi) * 0.4)
      prop.scale.setScalar(0.85 + 0.3 * sin(u * pi))

      if (dual && secProp && mouth.secondaryPos) {
        secProp.visible = true
        secProp.position.set(
          launchB.x + (mouth.secondaryPos[0] - launchB.x) * u,
          launchB.y + (mouth.secondaryPos[1] - launchB.y) * u + arc,
          launchB.z + (mouth.secondaryPos[2] - launchB.z) * u,
        )
        secProp.rotation.set(u * pi * 2, -u * pi * 3, -sin(u * pi) * 0.4)
        secProp.scale.setScalar(0.85 + 0.3 * sin(u * pi))
      }
      reaction.munch = 0
      reaction.happy = 0
      for (const c of crumbs) c.mesh.visible = false
      for (const h of hearts) h.mesh.visible = false
    } else if (age < MUNCH_END) {
      // Phase 2: rhythmic 3-bite crunching with shrinking bites & crumbs
      const u = clamp((age - TOSS_END) / (MUNCH_END - TOSS_END), 0, 1)
      const biteScale = u < 0.25 ? 1.0 : u < 0.52 ? 0.74 : u < 0.78 ? 0.44 : u < 0.94 ? 0.16 : 0.01
      const wiggle = sin(u * pi * 12) * 0.055
      prop.visible = true
      prop.position.set(mouth.pos[0], mouth.pos[1] + Math.abs(wiggle) * 0.8, mouth.pos[2])
      prop.rotation.set(0.2 + wiggle * 2, t * 2.4, wiggle * 3)
      prop.scale.setScalar(biteScale)

      if (dual && secProp && mouth.secondaryPos) {
        secProp.visible = true
        secProp.position.set(
          mouth.secondaryPos[0],
          mouth.secondaryPos[1] + Math.abs(wiggle) * 0.8,
          mouth.secondaryPos[2],
        )
        secProp.rotation.set(0.2 - wiggle * 2, -t * 2.4, -wiggle * 3)
        secProp.scale.setScalar(biteScale)
      }

      reaction.munch = Math.abs(sin(u * pi * 6))
      reaction.happy = 0

      // Emit crumbs synced to each of the 3 bites
      for (const c of crumbs) {
        const bStart = c.bite * 0.26
        const local = (u - bStart) / 0.38
        if (local <= 0 || local >= 1) {
          c.mesh.visible = false
        } else {
          const origin = dual && mouth.secondaryPos && c.bite === 1 ? mouth.secondaryPos : mouth.pos
          c.mesh.visible = true
          c.mesh.position.set(
            origin[0] + c.vx * local * 0.65,
            origin[1] + (c.vy * local - 1.45 * local * local) * 0.62,
            origin[2] + c.vz * local * 0.65,
          )
          c.mesh.rotation.set(local * 7, local * 5, 0)
          c.mesh.scale.setScalar(1 - local * 0.65)
        }
      }
      for (const h of hearts) h.mesh.visible = false
    } else {
      // Phase 3: happy celebration with floating rose & golden hearts
      prop.visible = false
      if (secProp) secProp.visible = false
      for (const c of crumbs) c.mesh.visible = false

      const u = clamp((age - MUNCH_END) / (FEED_DURATION - MUNCH_END), 0, 1)
      reaction.munch = 0
      reaction.happy = sin(u * pi)

      const center =
        dual && mouth.secondaryPos
          ? [
              (mouth.pos[0] + mouth.secondaryPos[0]) * 0.5,
              Math.max(mouth.pos[1], mouth.secondaryPos[1]) + 0.42,
              (mouth.pos[2] + mouth.secondaryPos[2]) * 0.5,
            ]
          : [mouth.pos[0], mouth.pos[1] + 0.48, mouth.pos[2]]

      for (const h of hearts) {
        const hu = clamp((u - h.delay) / (1 - h.delay), 0, 1)
        if (hu <= 0 || hu >= 1) {
          h.mesh.visible = false
          continue
        }
        h.mesh.visible = true
        h.mesh.position.set(
          center[0] + h.ox + sin(hu * pi * 2 + h.delay * 9) * 0.14,
          center[1] + 0.42 + hu * 1.18,
          center[2] + h.oz,
        )
        h.mesh.rotation.set(0, sin(t * 2.2 + h.delay * 8) * 0.45, sin(t * 4 + h.ox * 5) * 0.14)
        const s = sin(hu * pi) * 1.25
        h.mesh.scale.setScalar(Math.max(0.01, s))
      }
    }
  }

  function getReaction(id: AnimalId): FeedReaction {
    if (reaction.active && reaction.id === id) return reaction
    return { id, munch: 0, happy: 0, active: false }
  }

  function getActiveReaction(): FeedReaction | undefined {
    return reaction.active ? reaction : undefined
  }

  return { group, trigger, update, getReaction, getActiveReaction }
}
