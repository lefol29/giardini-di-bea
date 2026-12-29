import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { use, useMemo, useRef, useEffect, type MutableRefObject } from 'react'
import * as T from 'three'
import { createCache } from './scene/cache'
import { exposure } from './scene/exposure'
import { createWorld, start } from './scene/world'
import { ground, river, width } from './scene/landscape'
import { distToPath, getTrailStation, nearestPathU, sampleOval } from './scene/path'
import type { HitMeta } from './scene/expansions'
import {
  playBellChime,
  playBerryPop,
  playCatMeow,
  playChickChirp,
  playGravelStep,
  playHorseWhinny,
  playWaterPluck,
  playWindWhoosh,
  playWoodKnock,
  playXylophoneCascade,
} from './scene/soundscape'
import {
  species,
  extraSpecies,
  zones,
  habitats,
  beaNoteIds,
  guide,
  extraGuide,
  zoneGuide,
  habitatGuide,
  beaNotes,
  type AnimalId,
  type BeaNoteId,
  type ExtraSpecies,
  type FocusId,
  type HabitatId,
  type Mood,
  type Season,
  type Species,
  type ZoneId,
} from './guide'
import { clamp, cos, sin } from './scene/model'

export type Selection = FocusId | null
export type ReserveMode = 'overview' | 'trail'
export type TrailStep = { seq: number; delta: number }
export type FeedRequest = { seq: number; id: AnimalId } | null
export type ReserveProps = {
  selected: Selection
  choose: (id: Selection) => void
  mood: Mood
  season: Season
  foundNotes: BeaNoteId[]
  mode: ReserveMode
  trailAuto: boolean
  trailSpeed: number
  trailStep: TrailStep
  feedRequest?: FeedRequest
  onTrailStation: (idx: number) => void
  reset: number
  ready: () => void
  moved: () => void
}

type Controls = { x: number; y: number; z: number; yaw: number; zoom: number }
type Markers = Partial<Record<Species, HTMLButtonElement | null>>
type PlaceMarkers = Partial<Record<string, HTMLButtonElement | null>>
type NoteMarkers = Partial<Record<BeaNoteId, HTMLButtonElement | null>>
type ChickLabels = { leo: HTMLSpanElement | null; bea: HTMLSpanElement | null }
type CatLabels = { gigio: HTMLSpanElement | null; loki: HTMLSpanElement | null; eagle: HTMLSpanElement | null }
type PendingTap = { x: number; y: number; pan: number } | null

// Keep overview landmark pins clean and dispersive (8 iconic spots around the oval)
const overviewPins: { id: ZoneId | HabitatId; name: string; pos: [number, number, number] }[] = [
  { id: 'baita', name: 'Baita', pos: zoneGuide.baita.pos },
  { id: 'cascata', name: 'Cascata', pos: zoneGuide.cascata.pos },
  { id: 'grotta', name: 'Grotta', pos: habitatGuide.grotta.pos },
  { id: 'altopiano', name: 'Soffioni', pos: habitatGuide.altopiano.pos },
  { id: 'mulino', name: 'Mulino', pos: zoneGuide.mulino.pos },
  { id: 'fontana', name: 'Bambù', pos: zoneGuide.fontana.pos },
  { id: 'girasoli', name: 'Girasoli', pos: habitatGuide.girasoli.pos },
  { id: 'laguna', name: 'Laguna', pos: habitatGuide.laguna.pos },
]

const defaults = (): Controls => ({ x: 0, y: 0, z: 0, yaw: 0, zoom: 1 })
const focusSize: Record<Species, number> = {
  orso: 7.4,
  castoro: 5.5,
  scoiattolo: 5.9,
  ape: 5.0,
  rana: 4.5,
  pesce: 5.2,
}
const hitSize: Record<Species, number> = {
  orso: 3.3,
  castoro: 2.2,
  scoiattolo: 2.4,
  ape: 1.9,
  rana: 1.8,
  pesce: 2.0,
}

const isExtra = (id: FocusId | null): id is ExtraSpecies =>
  !!id && (extraSpecies as readonly string[]).includes(id)
const isZone = (id: FocusId | null): id is ZoneId =>
  !!id && (zones as readonly string[]).includes(id)
const isHabitat = (id: FocusId | null): id is HabitatId =>
  !!id && (habitats as readonly string[]).includes(id)
const isNote = (id: FocusId | null): id is BeaNoteId =>
  !!id && (beaNoteIds as readonly string[]).includes(id)

const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function lerpAngle(current: number, target: number, alpha: number) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return current + diff * alpha
}

function wrapUnitDelta(from: number, to: number) {
  let d = (to - from) % 1
  if (d > 0.5) d -= 1
  if (d < -0.5) d += 1
  return d
}

function Scene({
  selected,
  choose,
  mood,
  season,
  mode,
  trailAuto,
  trailSpeed,
  trailStep,
  feedRequest,
  onTrailStation,
  controls,
  dragging,
  keysRef,
  pendingTap,
  markers,
  placeMarkers,
  noteMarkers,
  chickLabels,
  catLabels,
  ready,
}: Pick<
  ReserveProps,
  | 'ready'
  | 'selected'
  | 'choose'
  | 'mood'
  | 'season'
  | 'mode'
  | 'trailAuto'
  | 'trailSpeed'
  | 'trailStep'
  | 'feedRequest'
  | 'onTrailStation'
> & {
  controls: MutableRefObject<Controls>
  dragging: MutableRefObject<boolean>
  keysRef: MutableRefObject<Set<string>>
  pendingTap: MutableRefObject<PendingTap>
  markers: MutableRefObject<Markers>
  placeMarkers: MutableRefObject<PlaceMarkers>
  noteMarkers: MutableRefObject<NoteMarkers>
  chickLabels: MutableRefObject<ChickLabels>
  catLabels: MutableRefObject<CatLabels>
}) {
  const { size } = useThree()
  const ratio = size.width / size.height
  const portrait = ratio < 0.935
  const baked = use(exposure)
  const w = useMemo(() => createWorld(portrait, baked), [portrait, baked])
  const cache = useMemo(createCache, [])
  useEffect(() => () => cache.dispose(), [cache])

  const motion = useRef({ init: true, pitch: 0, yaw: 0, dx: 0, dy: 0 })
  const lastFeedSeq = useRef(0)
  const trailRef = useRef({
    wasActive: false,
    u: 0,
    targetU: 0,
    station: -1,
    prevStepSeq: 0,
    lastStepAudio: -999,
    lookYaw: 0,
    lookPitch: -0.04,
  })
  const hadPan = useRef(false)

  useEffect(() => {
    motion.current.init = true
    return () => {
      const mats = new Set<T.Material>()
      const geos = new Set<T.BufferGeometry>()
      w.group.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          geos.add(o.geometry)
          if (Array.isArray(o.material)) o.material.forEach((m) => mats.add(m))
          else mats.add(o.material)
        }
      })
      geos.forEach((g) => g.dispose())
      mats.forEach((m) => {
        ;(m as T.MeshBasicMaterial).map?.dispose()
        m.dispose()
      })
      w.sun.shadow.dispose()
    }
  }, [w])

  const goal = useMemo(() => new T.Vector3(), [])
  const focusTarget = useMemo(() => new T.Vector3(), [])
  const projected = useMemo(() => new T.Vector3(), [])
  const raycaster = useMemo(() => new T.Raycaster(), [])
  const ndc = useMemo(() => new T.Vector2(), [])
  const groundPlane = useMemo(() => new T.Plane(new T.Vector3(0, 1, 0), 0), [])
  const planeHit = useMemo(() => new T.Vector3(), [])

  useFrame(({ gl, camera, clock, scene, invalidate }, dt) => {
    const cam = camera as T.PerspectiveCamera
    const m = motion.current
    const ctl = controls.current
    const tr = trailRef.current
    const isTrail = mode === 'trail'

    const a = !isTrail ? w.actors.find((actor) => actor.id === selected) : undefined
    const ex = !isTrail && isExtra(selected) ? extraGuide[selected] : undefined
    const pl =
      !isTrail && isZone(selected)
        ? zoneGuide[selected]
        : !isTrail && isHabitat(selected)
          ? habitatGuide[selected]
          : undefined
    const bn = !isTrail && isNote(selected) ? beaNotes[selected] : undefined

    const narrow = (ratio < 1.1 || size.width < 800) && !(size.height <= 620 && ratio > 1)
    const small = portrait ? clamp((0.55 - ratio) * 1.3, 0, 0.32) : 0
    const fov = isTrail
      ? portrait
        ? 64
        : 54
      : portrait
        ? 56 + small * 22
        : clamp(44 + (1.26 - ratio) * 10, 42, 48)
    let yaw = 0,
      pitch = portrait ? 0.39 : 0.31,
      dx = 0,
      dy = 0
    const t = reduced.matches ? 0 : clock.elapsedTime

    // Handle tactile taps (interactive hits work in both overview and gravel trail modes!)
    const tap = pendingTap.current
    if (tap) {
      pendingTap.current = null
      ndc.set(tap.x, tap.y)
      raycaster.layers.set(0)
      raycaster.setFromCamera(ndc, cam)
      const hits = raycaster.intersectObjects(w.hitTargets, false)
      if (hits.length > 0) {
        const meta = hits[0].object.userData as HitMeta
        if (meta.kind === 'note') {
          playBellChime(undefined, tap.pan)
          choose(meta.id)
        } else if (meta.kind === 'dandelion') {
          if (w.triggerHit(meta, t)) playWindWhoosh(tap.pan)
        } else if (meta.kind === 'contraption') {
          w.triggerHit(meta, t)
          if (meta.id === 'xilofono') playXylophoneCascade(tap.pan)
          else if (meta.id === 'fontana') {
            playWoodKnock(undefined, tap.pan)
            window.setTimeout(() => playBellChime(6, tap.pan), 140)
          } else if (meta.id === 'teleferica') playWindWhoosh(tap.pan)
          else if (meta.id === 'traghetto') playWoodKnock(2, tap.pan)
          else if (meta.id === 'pulley') playWaterPluck(tap.pan)
          else playBerryPop(tap.pan)
        } else if (meta.kind === 'chick') {
          w.triggerHit(meta, t)
          playChickChirp(meta.id === 'bea', tap.pan)
        } else if (meta.kind === 'cat') {
          w.triggerHit(meta, t)
          playCatMeow(meta.id === 'eagle', tap.pan)
        } else if (meta.kind === 'horse') {
          w.triggerHit(meta, t)
          playHorseWhinny(tap.pan)
        }
      } else if (raycaster.ray.intersectPlane(groundPlane, planeHit)) {
        if (isTrail && distToPath(planeHit.x, planeHit.z) < 3.6) {
          tr.targetU = (tr.targetU + 0.028) % 1
          playGravelStep(tap.pan)
        } else if (
          Math.abs(planeHit.x - river(planeHit.z)) < width(planeHit.z) + 0.45 &&
          planeHit.z > -22 &&
          planeHit.z < 20
        ) {
          w.pokeWater(planeHit.x, planeHit.z, t)
          playWaterPluck(tap.pan)
        } else if (Math.abs(planeHit.x) < 26 && planeHit.z > -24 && planeHit.z < 22) {
          if (isTrail) {
            tr.targetU = (tr.targetU + 0.026) % 1
            playGravelStep(tap.pan)
          } else {
            w.pokeMeadow(planeHit.x, ground(planeHit.x, planeHit.z), planeHit.z)
            playBellChime(undefined, tap.pan)
          }
        }
      }
      invalidate()
    }

    if (feedRequest && feedRequest.seq !== lastFeedSeq.current) {
      lastFeedSeq.current = feedRequest.seq
      w.feedAnimal(feedRequest.id, cam.position, t)
      invalidate()
    }

    const cacheVersion = w.update(
      t,
      isTrail ? null : selected,
      size.height * gl.getPixelRatio(),
      dt,
      mood,
      season,
      scene.fog,
    )

    if (isTrail) {
      if (!tr.wasActive) {
        tr.wasActive = true
        const startU =
          hadPan.current && Math.hypot(cam.position.x, cam.position.z) < 26
            ? nearestPathU(cam.position.x, cam.position.z)
            : 0.0
        tr.u = startU
        tr.targetU = startU
        tr.prevStepSeq = trailStep.seq
        tr.lookYaw = 0
        tr.lookPitch = -0.02
        ctl.x = 0
        ctl.y = 0
        ctl.yaw = 0
        ctl.zoom = 1
        const st = getTrailStation(startU)
        tr.station = st.index
        onTrailStation(st.index)
      }

      // Button / wheel / tap discrete steps around the oval
      if (trailStep.seq !== tr.prevStepSeq) {
        tr.prevStepSeq = trailStep.seq
        tr.targetU = (((tr.targetU + trailStep.delta) % 1) + 1) % 1
        if (Math.abs(trailStep.delta) > 0.015) playGravelStep(0)
      }

      // Continuous keyboard walking & 360 turning
      const stepDt = clamp(dt, 0, 0.05)
      if (keysRef.current.has('KeyW') || keysRef.current.has('ArrowUp')) {
        tr.targetU = (tr.targetU + stepDt * 0.058) % 1
      }
      if (keysRef.current.has('KeyS') || keysRef.current.has('ArrowDown')) {
        tr.targetU = (((tr.targetU - stepDt * 0.058) % 1) + 1) % 1
      }
      if (keysRef.current.has('KeyA') || keysRef.current.has('ArrowLeft')) {
        ctl.yaw += stepDt * 1.45
      }
      if (keysRef.current.has('KeyD') || keysRef.current.has('ArrowRight')) {
        ctl.yaw -= stepDt * 1.45
      }

      if (trailAuto && !reduced.matches) {
        tr.targetU = (tr.targetU + stepDt * 0.0115 * trailSpeed) % 1
      }

      // Free 360-degree look around while dragging; gentle relax only if auto-gliding forward
      const uDiff = wrapUnitDelta(tr.u, tr.targetU)
      const moveLerp = reduced.matches || dt > 0.27 ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 5.6)
      tr.u = (((tr.u + uDiff * moveLerp) % 1) + 1) % 1

      const movingSpeed = Math.abs(uDiff)
      if (trailAuto && !dragging.current && movingSpeed > 0.0005 && !reduced.matches) {
        ctl.yaw *= Math.exp(-stepDt * 0.9)
      }

      const ov = sampleOval(tr.u, ground)
      const bob =
        movingSpeed > 0.0006 && !reduced.matches && !ov.onBridge
          ? Math.abs(Math.sin(tr.u * 96 * 2.4)) * 0.048
          : 0
      goal.set(ov.x, ov.y + 1.62 + bob, ov.z)
      yaw = ov.yaw + ctl.yaw
      pitch = clamp(-0.01 + ctl.y * 0.52, -0.32, 0.44)
      dy = portrait ? 0.04 : 0.01

      if (trailAuto && !reduced.matches && t - tr.lastStepAudio > 0.62 / trailSpeed) {
        tr.lastStepAudio = t
      }

      if (mood === 'tramonto') {
        w.setAmbientAttract(ov.x + ov.tx * 5, ov.y + 1.4, ov.z + ov.tz * 5, 0.35)
      }

      const st = getTrailStation(tr.u)
      if (st.index !== tr.station) {
        tr.station = st.index
        onTrailStation(st.index)
      }
    } else {
      tr.wasActive = false
      if (a) {
        hadPan.current = true
        yaw = ctl.x * 0.92 + a.angle * (a.id === 'pesce' ? 0.22 : 0.58)
        pitch = clamp((a.id === 'rana' || a.id === 'pesce' ? 0.27 : 0.14) + ctl.y * 0.25, 0.04, 0.55)
        const d =
          (focusSize[a.id] / (2 * Math.tan((fov * Math.PI) / 360))) *
          (narrow ? Math.max(1.13, 0.815 / ratio) : 1.06)
        goal.set(a.root.position.x, a.baseY, a.root.position.z)
        goal.x += sin(yaw) * d
        goal.y += a.center + d * Math.tan(pitch)
        goal.z += cos(yaw) * d
        dx = narrow ? 0 : -0.147
        dy = narrow ? (size.height < 715 ? 0.182 : 0.131) : 0.046
      } else if (ex) {
        hadPan.current = true
        const ep = w.getExtraAnimalPos(selected as ExtraSpecies)
        yaw = ctl.x * 0.92 + ex.angle
        pitch = clamp(ex.pitch + ctl.y * 0.24, 0.06, 0.52)
        const d =
          (ex.size / (2 * Math.tan((fov * Math.PI) / 360))) *
          (narrow ? Math.max(1.15, 0.84 / ratio) : 1.08)
        goal.set(ep[0] + sin(yaw) * d, ep[1] + ex.center + d * Math.tan(pitch), ep[2] + cos(yaw) * d)
        dx = narrow ? 0 : -0.147
        dy = narrow ? (size.height < 715 ? 0.182 : 0.131) : 0.046
      } else if (pl) {
        hadPan.current = true
        yaw = ctl.x * 0.92 + pl.angle
        pitch = clamp(pl.pitch + ctl.y * 0.24, 0.05, 0.55)
        const d =
          (pl.size / (2 * Math.tan((fov * Math.PI) / 360))) *
          (narrow ? Math.max(1.1, 0.815 / ratio) : 1.04)
        goal.set(pl.pos[0] + sin(yaw) * d, pl.pos[1] + d * Math.tan(pitch), pl.pos[2] + cos(yaw) * d)
        dx = narrow ? 0 : -0.147
        dy = narrow ? (size.height < 715 ? 0.182 : 0.131) : 0.046
      } else if (bn) {
        hadPan.current = true
        const np = w.getNotePos(selected as BeaNoteId)
        yaw = ctl.x * 0.9 + bn.angle
        pitch = clamp(bn.pitch + ctl.y * 0.22, 0.08, 0.52)
        const d =
          (bn.size / (2 * Math.tan((fov * Math.PI) / 360))) *
          (narrow ? Math.max(1.14, 0.84 / ratio) : 1.08)
        goal.set(np[0] + sin(yaw) * d, np[1] + 0.35 + d * Math.tan(pitch), np[2] + cos(yaw) * d)
        dx = narrow ? 0 : -0.152
        dy = narrow ? (size.height < 715 ? 0.19 : 0.135) : 0.042
      } else {
        hadPan.current = Math.abs(ctl.x) > 0.08 || Math.abs(ctl.y) > 0.08 || Math.abs(ctl.yaw) > 0.05
        goal.set(...start)
        if (portrait) goal.set(0, 20.5 + small * 1.8, 46.5)
        else if (ratio > 2.2) goal.z -= 1.2
        if (!portrait && size.height < 690) pitch += 0.015

        const tDeep = clamp(ctl.y / 1.95, 0, 1)
        const baseY = goal.y
        goal.x = ctl.x * (portrait ? 16.5 : 15.5)
        goal.z -= ctl.y * (portrait ? 26.5 : 24.5)
        goal.y =
          baseY +
          ((portrait ? 11.2 : 8.8) - baseY) * tDeep +
          Math.max(0, -ctl.y) * 3.8
        pitch = clamp(
          pitch - tDeep * (portrait ? 0.11 : 0.08) + clamp(ctl.z, -0.32, 0.32),
          0.1,
          0.65,
        )
        yaw = ctl.yaw + ctl.x * 0.24
      }
    }

    const damping = isTrail ? 6.4 : 5.75
    const k = m.init || reduced.matches || dt > 0.27 ? 1 : 1 - Math.exp(-Math.min(dt, 1) * damping)
    cam.position.lerp(goal, k)
    m.pitch += (pitch - m.pitch) * k
    m.yaw = lerpAngle(m.yaw, yaw, k)
    m.dx += (dx - m.dx) * k
    m.dy += (dy - m.dy) * k
    cam.rotation.set(-m.pitch, m.yaw, 0, 'YXZ')
    cam.fov += (fov / ctl.zoom - cam.fov) * k
    cam.setViewOffset(
      size.width,
      size.height,
      size.width * m.dx,
      size.height * m.dy,
      size.width,
      size.height,
    )
    cam.updateMatrixWorld()

    if (!selected && !isTrail) {
      for (const actor of w.actors) {
        const el = markers.current[actor.id]
        if (!el) {
          invalidate()
          continue
        }
        projected.copy(actor.root.position)
        projected.y += actor.center
        const dist = cam.position.distanceTo(projected)
        const r = clamp(
          (size.height * hitSize[actor.id]) /
            (2 * dist * Math.tan((cam.fov * Math.PI) / 360)),
          44,
          210,
        )
        projected.project(cam)
        if (projected.z > 1) {
          el.style.cssText = 'visibility:hidden;pointer-events:none'
        } else {
          el.style.cssText =
            'width:' +
            r +
            'px;height:' +
            r +
            'px;transform:translate(-50%,-50%) translate(' +
            (projected.x + 1) * size.width * 0.5 +
            'px,' +
            (1 - projected.y) * size.height * 0.5 +
            'px)'
        }
      }

      for (const pin of overviewPins) {
        const el = placeMarkers.current[pin.id]
        if (!el) continue
        projected.set(pin.pos[0], pin.pos[1] + 0.9, pin.pos[2])
        projected.project(cam)
        if (
          projected.z > 1 ||
          projected.x < -0.96 ||
          projected.x > 0.96 ||
          projected.y < -0.82 ||
          projected.y > 0.85
        ) {
          el.style.cssText = 'visibility:hidden;pointer-events:none'
        } else {
          el.style.cssText =
            'transform:translate(-50%,-50%) translate(' +
            (projected.x + 1) * size.width * 0.5 +
            'px,' +
            (1 - projected.y) * size.height * 0.5 +
            'px)'
        }
      }

      for (const id of beaNoteIds) {
        const el = noteMarkers.current[id]
        if (!el) continue
        const np = w.getNotePos(id)
        projected.set(np[0], np[1] + 0.65, np[2])
        projected.project(cam)
        if (
          projected.z > 1 ||
          projected.x < -0.96 ||
          projected.x > 0.96 ||
          projected.y < -0.82 ||
          projected.y > 0.85
        ) {
          el.style.cssText = 'visibility:hidden;pointer-events:none'
        } else {
          el.style.cssText =
            'transform:translate(-50%,-50%) translate(' +
            (projected.x + 1) * size.width * 0.5 +
            'px,' +
            (1 - projected.y) * size.height * 0.5 +
            'px)'
        }
      }
    }

    // Proximity-only "Leo" and "Bea" floating name badges (work in overview, focus, AND trail!)
    const chicks = w.getChickPositions()
    for (const id of ['leo', 'bea'] as const) {
      const el = chickLabels.current[id]
      if (!el) continue
      const p = chicks[id]
      projected.set(p[0], p[1] + 0.86, p[2])
      const dist = cam.position.distanceTo(projected)
      const show = clamp((14.0 - dist) / 3.8, 0, 1)
      projected.project(cam)
      if (
        show <= 0.02 ||
        projected.z > 1 ||
        projected.x < -0.94 ||
        projected.x > 0.94 ||
        projected.y < -0.86 ||
        projected.y > 0.86
      ) {
        el.style.cssText = 'visibility:hidden;opacity:0'
      } else {
        el.style.cssText =
          'visibility:visible;opacity:' +
          show.toFixed(3) +
          ';transform:translate(-50%,-100%) translate(' +
          (projected.x + 1) * size.width * 0.5 +
          'px,' +
          (1 - projected.y) * size.height * 0.5 +
          'px) scale(' +
          (0.86 + 0.14 * show).toFixed(3) +
          ')'
      }
    }

    // Proximity-only "Gigio", "Loki", and "Eagle" floating name badges
    const cats = w.getCatPositions()
    for (const id of ['gigio', 'loki', 'eagle'] as const) {
      const el = catLabels.current[id]
      if (!el) continue
      const p = cats[id]
      const isEagle = id === 'eagle'
      projected.set(p[0], p[1] + (isEagle ? 1.15 : 1.05), p[2])
      const dist = cam.position.distanceTo(projected)
      const maxD = isEagle ? 17.0 : 14.5
      const show = clamp((maxD - dist) / 3.8, 0, 1)
      projected.project(cam)
      if (
        show <= 0.02 ||
        projected.z > 1 ||
        projected.x < -0.94 ||
        projected.x > 0.94 ||
        projected.y < -0.86 ||
        projected.y > 0.86
      ) {
        el.style.cssText = 'visibility:hidden;opacity:0'
      } else {
        el.style.cssText =
          'visibility:visible;opacity:' +
          show.toFixed(3) +
          ';transform:translate(-50%,-100%) translate(' +
          (projected.x + 1) * size.width * 0.5 +
          'px,' +
          (1 - projected.y) * size.height * 0.5 +
          'px) scale(' +
          (0.86 + 0.14 * show).toFixed(3) +
          ')'
      }
    }

    let subjectDist = 0
    if (a) subjectDist = cam.position.distanceTo(a.root.position)
    else if (ex) {
      const ep = w.getExtraAnimalPos(selected as ExtraSpecies)
      focusTarget.set(...ep)
      subjectDist = cam.position.distanceTo(focusTarget)
    } else if (pl) {
      focusTarget.set(...pl.pos)
      subjectDist = cam.position.distanceTo(focusTarget)
    } else if (bn) {
      const np = w.getNotePos(selected as BeaNoteId)
      focusTarget.set(np[0], np[1] + 0.3, np[2])
      subjectDist = cam.position.distanceTo(focusTarget)
    }

    cache.paint(gl, cam, scene, subjectDist, cacheVersion)
    if (m.init) {
      m.init = false
      requestAnimationFrame(() => {
        ready()
        invalidate()
      })
    }
  }, 1)

  return (
    <>
      <primitive object={w.group} />
      <primitive object={cache.screen} />
    </>
  )
}

export default function Reserve({
  selected,
  choose,
  mood,
  season,
  foundNotes,
  mode,
  trailAuto,
  trailSpeed,
  trailStep,
  feedRequest,
  onTrailStation,
  reset,
  ready,
  moved,
}: ReserveProps) {
  const controls = useRef<Controls>(defaults())
  const dragging = useRef(false)
  const keysRef = useRef<Set<string>>(new Set())
  const pendingTap = useRef<PendingTap>(null)
  const markers = useRef<Markers>({})
  const placeMarkers = useRef<PlaceMarkers>({})
  const noteMarkers = useRef<NoteMarkers>({})
  const chickLabels = useRef<ChickLabels>({ leo: null, bea: null })
  const catLabels = useRef<CatLabels>({ gigio: null, loki: null, eagle: null })
  const stage = useRef<HTMLDivElement>(null)
  const draw = useRef<() => void>(() => {})

  useEffect(() => {
    draw.current()
  }, [mood, season, mode, trailAuto, trailSpeed, trailStep, feedRequest, selected, reset])

  useEffect(() => {
    const downKey = (e: KeyboardEvent) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        keysRef.current.add(e.code)
        draw.current()
      }
    }
    const upKey = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code)
    }
    window.addEventListener('keydown', downKey)
    window.addEventListener('keyup', upKey)
    return () => {
      window.removeEventListener('keydown', downKey)
      window.removeEventListener('keyup', upKey)
    }
  }, [])

  useEffect(() => {
    controls.current = defaults()
    draw.current()
    const src = stage.current!
    const touches = new Map<number, [number, number]>()
    let distance = 0,
      total = 0,
      orbiting = false,
      startedOnButton = false,
      downX = 0,
      downY = 0

    function gap() {
      const [[x, y], [a, b]] = Array.from(touches.values())
      return Math.hypot(a - x, b - y)
    }
    function down(e: PointerEvent) {
      if (e.button !== 0 && e.button !== 2) return
      startedOnButton = !!(e.target instanceof HTMLElement && e.target.closest('button'))
      if (!touches.size) {
        total = 0
        orbiting = e.button === 2 || e.shiftKey
        downX = e.clientX
        downY = e.clientY
      }
      touches.set(e.pointerId, [e.clientX, e.clientY])
      if (touches.size === 2) distance = gap()
    }
    function move(e: PointerEvent) {
      const last = touches.get(e.pointerId)
      if (!last) return
      const state = controls.current
      const x = e.clientX - last[0],
        y = e.clientY - last[1]
      touches.set(e.pointerId, [e.clientX, e.clientY])
      total += Math.hypot(x, y)
      if (total < 6) return
      if (!src.hasPointerCapture(e.pointerId)) {
        src.setPointerCapture(e.pointerId)
        src.classList.add('dragging')
        dragging.current = true
        if (mode !== 'trail') moved()
      }
      draw.current()
      if (touches.size === 2) {
        const d = gap()
        state.zoom = clamp((state.zoom * d) / (distance || 1), 0.65, 2.6)
        distance = d
      } else if (mode === 'trail') {
        // Free 360-degree look-around while standing or walking on the gravel oval
        state.yaw -= (x * 3.1) / src.clientWidth
        state.y = clamp(state.y - (y * 1.4) / src.clientHeight, -0.68, 0.85)
      } else if (selected) {
        state.x = clamp(state.x - (x * 2.7) / src.clientWidth, -1.2, 1.2)
        state.y = clamp(state.y - (y * 3) / src.clientHeight, -1, 1)
      } else if (orbiting) {
        state.yaw = clamp(state.yaw - (x * 2.4) / src.clientWidth, -1.6, 1.6)
        state.z = clamp(state.z + (y * 1.4) / src.clientHeight, -0.32, 0.32)
      } else {
        state.x = clamp(state.x - (x * 2.45) / src.clientWidth, -1.5, 1.5)
        state.y = clamp(state.y - (y * 2.95) / src.clientHeight, -0.65, 1.95)
      }
    }
    function up(e: PointerEvent) {
      const wasTracked = touches.has(e.pointerId)
      touches.delete(e.pointerId)
      if (!touches.size) {
        src.classList.remove('dragging')
        dragging.current = false
        orbiting = false
        if (wasTracked && total < 6 && !startedOnButton && e.button === 0) {
          const rect = src.getBoundingClientRect()
          if (rect.width > 0 && rect.height > 0) {
            const nx = ((downX - rect.left) / rect.width) * 2 - 1
            const ny = -((downY - rect.top) / rect.height) * 2 + 1
            pendingTap.current = { x: nx, y: ny, pan: clamp(nx * 0.75, -0.75, 0.75) }
            draw.current()
          }
        }
      }
    }
    function wheel(e: WheelEvent) {
      e.preventDefault()
      if (mode === 'trail') {
        const deltaU = e.deltaY * 0.00018
        if (Math.abs(deltaU) > 0.0002) {
          window.dispatchEvent(new CustomEvent('giardini:wheel-step', { detail: deltaU }))
        }
        return
      }
      controls.current.zoom = clamp(controls.current.zoom - e.deltaY * 0.0012, 0.65, 2.6)
      draw.current()
      moved()
    }
    src.addEventListener('pointerdown', down)
    src.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    src.addEventListener('wheel', wheel, { passive: false })
    return () => {
      src.removeEventListener('pointerdown', down)
      src.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      src.removeEventListener('wheel', wheel)
    }
  }, [reset, selected, mode, moved])

  return (
    <div
      ref={stage}
      className="stage"
      aria-label={mode === 'trail' ? 'Sentiero ovale su ghiaina' : 'Panorama interattivo'}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas
        frameloop={reduced.matches ? 'demand' : 'always'}
        onCreated={({ invalidate }) => {
          draw.current = () => invalidate()
        }}
        camera={{ position: start, fov: 44, near: 0.1, far: 300 }}
        shadows={{ type: T.PCFShadowMap }}
        dpr={[1, 1.55]}
      >
        <fog attach="fog" args={['#d8edeb', 42, 138]} />
        <Scene
          selected={selected}
          choose={choose}
          mood={mood}
          season={season}
          mode={mode}
          trailAuto={trailAuto}
          trailSpeed={trailSpeed}
          trailStep={trailStep}
          feedRequest={feedRequest}
          onTrailStation={onTrailStation}
          controls={controls}
          dragging={dragging}
          keysRef={keysRef}
          pendingTap={pendingTap}
          markers={markers}
          placeMarkers={placeMarkers}
          noteMarkers={noteMarkers}
          chickLabels={chickLabels}
          catLabels={catLabels}
          ready={ready}
        />
      </Canvas>
      {!selected &&
        mode !== 'trail' &&
        species.map((id) => (
          <button
            key={id}
            type="button"
            className="spot"
            aria-label={'Avvicinati · ' + guide[id].name}
            tabIndex={-1}
            ref={(el) => {
              markers.current[id] = el
            }}
            onClick={() => choose(id)}
          >
            <span>{guide[id].name}</span>
          </button>
        ))}
      {!selected &&
        mode !== 'trail' &&
        overviewPins.map((pin) => (
          <button
            key={pin.id}
            type="button"
            className="landmark-spot"
            aria-label={'Esplora · ' + pin.name}
            tabIndex={-1}
            ref={(el) => {
              placeMarkers.current[pin.id] = el
            }}
            onClick={() => choose(pin.id)}
          >
            <i />
            <span>{pin.name}</span>
          </button>
        ))}
      {!selected &&
        mode !== 'trail' &&
        beaNoteIds.map((id) => (
          <button
            key={id}
            type="button"
            className={'note-spot' + (foundNotes.includes(id) ? ' found' : '')}
            aria-label={'Appunto di Bea · ' + beaNotes[id].title}
            tabIndex={-1}
            ref={(el) => {
              noteMarkers.current[id] = el
            }}
            onClick={() => {
              playBellChime(undefined, 0)
              choose(id)
            }}
          >
            <i aria-hidden="true">✦</i>
            <span>{beaNotes[id].name}</span>
          </button>
        ))}
      <span
        className="chick-label chick-leo"
        aria-hidden="true"
        ref={(el) => {
          chickLabels.current.leo = el
        }}
      >
        <i />
        Leo
      </span>
      <span
        className="chick-label chick-bea"
        aria-hidden="true"
        ref={(el) => {
          chickLabels.current.bea = el
        }}
      >
        <i />
        Bea
      </span>
      <span
        className="cat-label cat-gigio"
        aria-hidden="true"
        ref={(el) => {
          catLabels.current.gigio = el
        }}
      >
        <i />
        Gigio
      </span>
      <span
        className="cat-label cat-loki"
        aria-hidden="true"
        ref={(el) => {
          catLabels.current.loki = el
        }}
      >
        <i />
        Loki
      </span>
      <span
        className="cat-label cat-eagle"
        aria-hidden="true"
        ref={(el) => {
          catLabels.current.eagle = el
        }}
      >
        <i />
        Eagle
      </span>
    </div>
  )
}
