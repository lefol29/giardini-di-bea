import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { use, useMemo, useRef, useEffect, type MutableRefObject } from 'react'
import * as T from 'three'
import { createCache } from './scene/cache'
import { exposure } from './scene/exposure'
import { createWorld, start } from './scene/world'
import { ground, river, width } from './scene/landscape'
import type { HitMeta } from './scene/expansions'
import {
  playBellChime,
  playBerryPop,
  playChickChirp,
  playWaterPluck,
  playWindWhoosh,
  playWoodKnock,
  playXylophoneCascade,
} from './scene/soundscape'
import {
  species,
  landmarks,
  beaNoteIds,
  guide,
  landmarkGuide,
  beaNotes,
  journeyChapters,
  type BeaNoteId,
  type FocusId,
  type Landmark,
  type Mood,
  type Season,
  type Species,
} from './guide'
import { clamp, cos, sin } from './scene/model'

export type Selection = FocusId | null
export type ReserveProps = {
  selected: Selection
  choose: (id: Selection) => void
  mood: Mood
  season: Season
  foundNotes: BeaNoteId[]
  journey: boolean
  journeyPlaying: boolean
  journeySpeed: number
  journeyJump: number
  onJourneyChapter: (idx: number) => void
  reset: number
  ready: () => void
  moved: () => void
}
type Controls = { x: number; y: number; z: number; yaw: number; zoom: number }
type Markers = Partial<Record<Species, HTMLButtonElement | null>>
type LandmarkMarkers = Partial<Record<Landmark, HTMLButtonElement | null>>
type NoteMarkers = Partial<Record<BeaNoteId, HTMLButtonElement | null>>
type ChickLabels = { leo: HTMLSpanElement | null; bea: HTMLSpanElement | null }
type PendingTap = { x: number; y: number; pan: number } | null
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
const isLandmark = (id: FocusId | null): id is Landmark =>
  !!id && (landmarks as readonly string[]).includes(id)
const isNote = (id: FocusId | null): id is BeaNoteId =>
  !!id && (beaNoteIds as readonly string[]).includes(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function lerpAngle(current: number, target: number, alpha: number) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return current + diff * alpha
}

function Scene({
  selected,
  choose,
  mood,
  season,
  journey,
  journeyPlaying,
  journeySpeed,
  journeyJump,
  onJourneyChapter,
  controls,
  dragging,
  pendingTap,
  markers,
  landmarkMarkers,
  noteMarkers,
  chickLabels,
  ready,
}: Pick<
  ReserveProps,
  | 'ready'
  | 'selected'
  | 'choose'
  | 'mood'
  | 'season'
  | 'journey'
  | 'journeyPlaying'
  | 'journeySpeed'
  | 'journeyJump'
  | 'onJourneyChapter'
> & {
  controls: MutableRefObject<Controls>
  dragging: MutableRefObject<boolean>
  pendingTap: MutableRefObject<PendingTap>
  markers: MutableRefObject<Markers>
  landmarkMarkers: MutableRefObject<LandmarkMarkers>
  noteMarkers: MutableRefObject<NoteMarkers>
  chickLabels: MutableRefObject<ChickLabels>
}) {
  const { size } = useThree()
  const ratio = size.width / size.height
  const portrait = ratio < 0.935
  const baked = use(exposure)
  const w = useMemo(() => createWorld(portrait, baked), [portrait, baked])
  const cache = useMemo(createCache, [])
  useEffect(() => () => cache.dispose(), [cache])

  const spline = useMemo(() => {
    const posCurve = new T.CatmullRomCurve3(
      journeyChapters.map((c) => new T.Vector3(...c.pos)),
      true,
      'centripetal',
      0.5,
    )
    const lookCurve = new T.CatmullRomCurve3(
      journeyChapters.map((c) => new T.Vector3(...c.look)),
      true,
      'centripetal',
      0.5,
    )
    const n = journeyChapters.length
    const lens = posCurve.getLengths(n)
    const totalLen = lens[n] || 1
    const chapterU = lens.slice(0, n).map((l) => l / totalLen)
    return { posCurve, lookCurve, chapterU, n }
  }, [])

  const motion = useRef({ init: true, pitch: 0, yaw: 0, dx: 0, dy: 0 })
  const journeyState = useRef({ t: 0, chapter: -1, prevJump: 0, wasActive: false })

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
  const lookTarget = useMemo(() => new T.Vector3(), [])
  const focusTarget = useMemo(() => new T.Vector3(), [])
  const projected = useMemo(() => new T.Vector3(), [])
  const raycaster = useMemo(() => new T.Raycaster(), [])
  const ndc = useMemo(() => new T.Vector2(), [])
  const waterPlane = useMemo(() => new T.Plane(new T.Vector3(0, 1, 0), 0), [])
  const planeHit = useMemo(() => new T.Vector3(), [])

  useFrame(({ gl, camera, clock, scene, invalidate }, dt) => {
    const cam = camera as T.PerspectiveCamera
    const m = motion.current
    const ctl = controls.current
    const js = journeyState.current
    const a = !journey ? w.actors.find((actor) => actor.id === selected) : undefined
    const lm = !journey && isLandmark(selected) ? landmarkGuide[selected] : undefined
    const bn = !journey && isNote(selected) ? beaNotes[selected] : undefined
    const narrow = (ratio < 1.1 || size.width < 800) && !(size.height <= 620 && ratio > 1)
    const small = portrait ? clamp((0.55 - ratio) * 1.3, 0, 0.32) : 0
    const fov = portrait ? 56 + small * 22 : clamp(42 + (1.26 - ratio) * 10, 41, 46)
    let yaw = 0,
      pitch = portrait ? 0.365 + (size.height < 730 ? 0.015 : 0) : 0.275,
      dx = 0,
      dy = 0
    const t = reduced.matches ? 0 : clock.elapsedTime

    // Process tactile tap raycasting (sounds, ripples, contraptions, dandelions, notes)
    const tap = pendingTap.current
    if (tap) {
      pendingTap.current = null
      if (!journey) {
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
          }
        } else if (raycaster.ray.intersectPlane(waterPlane, planeHit)) {
          if (
            Math.abs(planeHit.x - river(planeHit.z)) < width(planeHit.z) + 0.4 &&
            planeHit.z > -13 &&
            planeHit.z < 12.5
          ) {
            w.pokeWater(planeHit.x, planeHit.z, t)
            playWaterPluck(tap.pan)
          } else if (Math.abs(planeHit.x) < 16 && planeHit.z > -15 && planeHit.z < 12) {
            w.pokeMeadow(planeHit.x, ground(planeHit.x, planeHit.z), planeHit.z)
            playBellChime(undefined, tap.pan)
          }
        }
        invalidate()
      }
    }

    const cacheVersion = w.update(
      t,
      journey ? null : selected,
      size.height * gl.getPixelRatio(),
      dt,
      mood,
      season,
      scene.fog,
    )

    if (journey) {
      if (!js.wasActive) {
        js.wasActive = true
        js.t = 0
        js.chapter = 0
        js.prevJump = journeyJump
        onJourneyChapter(0)
      }
      if (journeyJump !== js.prevJump) {
        js.prevJump = journeyJump
        const curCh = js.chapter >= 0 ? js.chapter : 0
        const nextCh = (curCh + 1) % spline.n
        js.t = spline.chapterU[nextCh]
        ctl.x = 0
        ctl.y = 0
      } else if (journeyPlaying && !reduced.matches) {
        js.t = (js.t + clamp(dt, 0, 0.05) * 0.0112 * journeySpeed) % 1
      }

      if (!dragging.current && !reduced.matches) {
        const relax = 1 - Math.exp(-Math.min(dt, 0.1) * 2.4)
        ctl.x += (0 - ctl.x) * relax
        ctl.y += (0 - ctl.y) * relax
      }

      const u = spline.posCurve.getUtoTmapping(js.t, 0)
      spline.posCurve.getPoint(u, goal)
      spline.lookCurve.getPoint(u, lookTarget)
      if (mood === 'tramonto') {
        w.setAmbientAttract(lookTarget.x, lookTarget.y, lookTarget.z, 0.35)
      }

      const tx = lookTarget.x - goal.x
      const ty = lookTarget.y - goal.y
      const tz = lookTarget.z - goal.z
      yaw = Math.atan2(-tx, -tz) - ctl.x * 0.55
      pitch = clamp(Math.atan2(-ty, Math.hypot(tx, tz)) + ctl.y * 0.22, -0.15, 0.58)
      dy = portrait ? 0.06 : 0.02

      const ch = Math.floor(((((u + 0.35 / spline.n) % 1) + 1) % 1) * spline.n) % spline.n
      if (ch !== js.chapter) {
        js.chapter = ch
        onJourneyChapter(ch)
      }
    } else {
      js.wasActive = false
      if (a) {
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
      } else if (lm) {
        yaw = ctl.x * 0.92 + lm.angle
        pitch = clamp(lm.pitch + ctl.y * 0.24, 0.05, 0.55)
        const d =
          (lm.size / (2 * Math.tan((fov * Math.PI) / 360))) *
          (narrow ? Math.max(1.1, 0.815 / ratio) : 1.04)
        goal.set(lm.pos[0] + sin(yaw) * d, lm.pos[1] + d * Math.tan(pitch), lm.pos[2] + cos(yaw) * d)
        dx = narrow ? 0 : -0.147
        dy = narrow ? (size.height < 715 ? 0.182 : 0.131) : 0.046
      } else if (bn) {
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
        goal.set(...start)
        if (portrait) {
          goal.set(0, 13.6 + small * 1.4, 32.8)
        } else if (ratio > 2.2) goal.z -= 0.8
        if (!portrait && size.height < 690) pitch += 0.015

        // Free valley exploration reaching all 8 biomes
        const tDeep = clamp(ctl.y / 1.95, 0, 1)
        const baseY = goal.y
        goal.x = ctl.x * (portrait ? 11.5 : 10.5)
        goal.z -= ctl.y * (portrait ? 17.5 : 15.5)
        goal.y =
          baseY +
          ((portrait ? 7.0 : 5.2) - baseY) * tDeep +
          Math.max(0, -ctl.y) * 2.8
        pitch = clamp(
          pitch - tDeep * (portrait ? 0.12 : 0.085) + clamp(ctl.z, -0.32, 0.32),
          0.1,
          0.62,
        )
        yaw = ctl.yaw + ctl.x * 0.24
      }
    }

    const damping = journey ? 3.2 : 5.75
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

    if (!selected && !journey) {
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
          47,
          238,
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

      for (const id of landmarks) {
        const el = landmarkMarkers.current[id]
        if (!el) continue
        const info = landmarkGuide[id]
        projected.set(info.pos[0], info.pos[1] + 0.9, info.pos[2])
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
        projected.set(np[0], np[1] + 0.62, np[2])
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

    const chicks = w.getChickPositions()
    for (const id of ['leo', 'bea'] as const) {
      const el = chickLabels.current[id]
      if (!el) continue
      const p = chicks[id]
      projected.set(p[0], p[1] + 0.86, p[2])
      const dist = cam.position.distanceTo(projected)
      const show = clamp((13.5 - dist) / 3.5, 0, 1)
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
    else if (lm) {
      focusTarget.set(...lm.pos)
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
  journey,
  journeyPlaying,
  journeySpeed,
  journeyJump,
  onJourneyChapter,
  reset,
  ready,
  moved,
}: ReserveProps) {
  const controls = useRef<Controls>(defaults())
  const dragging = useRef(false)
  const pendingTap = useRef<PendingTap>(null)
  const markers = useRef<Markers>({})
  const landmarkMarkers = useRef<LandmarkMarkers>({})
  const noteMarkers = useRef<NoteMarkers>({})
  const chickLabels = useRef<ChickLabels>({ leo: null, bea: null })
  const stage = useRef<HTMLDivElement>(null)
  const draw = useRef<() => void>(() => {})

  useEffect(() => {
    draw.current()
  }, [mood, season, journey, journeyPlaying, journeyJump, selected, reset])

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
        if (!journey) moved()
      }
      draw.current()
      if (touches.size === 2) {
        const d = gap()
        state.zoom = clamp((state.zoom * d) / (distance || 1), 0.65, 2.35)
        distance = d
      } else if (journey) {
        state.x = clamp(state.x - (x * 2.2) / src.clientWidth, -1, 1)
        state.y = clamp(state.y - (y * 2.2) / src.clientHeight, -1, 1)
      } else if (selected) {
        state.x = clamp(state.x - (x * 2.7) / src.clientWidth, -1.2, 1.2)
        state.y = clamp(state.y - (y * 3) / src.clientHeight, -1, 1)
      } else if (orbiting) {
        state.yaw = clamp(state.yaw - (x * 2.2) / src.clientWidth, -1.05, 1.05)
        state.z = clamp(state.z + (y * 1.4) / src.clientHeight, -0.32, 0.32)
      } else {
        state.x = clamp(state.x - (x * 2.45) / src.clientWidth, -1.45, 1.45)
        state.y = clamp(state.y - (y * 2.95) / src.clientHeight, -0.55, 1.95)
      }
    }
    function up(e: PointerEvent) {
      const wasTracked = touches.has(e.pointerId)
      touches.delete(e.pointerId)
      if (!touches.size) {
        src.classList.remove('dragging')
        dragging.current = false
        orbiting = false
        if (wasTracked && total < 6 && !startedOnButton && !journey && e.button === 0) {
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
      controls.current.zoom = clamp(controls.current.zoom - e.deltaY * 0.0012, 0.65, 2.35)
      draw.current()
      if (!journey) moved()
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
  }, [reset, selected, journey, moved])

  return (
    <div
      ref={stage}
      className="stage"
      aria-label="Panorama interattivo"
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas
        frameloop={reduced.matches ? 'demand' : 'always'}
        onCreated={({ invalidate }) => {
          draw.current = () => invalidate()
        }}
        camera={{ position: start, fov: 42, near: 0.1, far: 240 }}
        shadows={{ type: T.PCFShadowMap }}
        dpr={[1, 1.55]}
      >
        <fog attach="fog" args={['#d8edeb', 28, 92]} />
        <Scene
          selected={selected}
          choose={choose}
          mood={mood}
          season={season}
          journey={journey}
          journeyPlaying={journeyPlaying}
          journeySpeed={journeySpeed}
          journeyJump={journeyJump}
          onJourneyChapter={onJourneyChapter}
          controls={controls}
          dragging={dragging}
          pendingTap={pendingTap}
          markers={markers}
          landmarkMarkers={landmarkMarkers}
          noteMarkers={noteMarkers}
          chickLabels={chickLabels}
          ready={ready}
        />
      </Canvas>
      {!selected &&
        !journey &&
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
        !journey &&
        landmarks.map((id) => (
          <button
            key={id}
            type="button"
            className="landmark-spot"
            aria-label={'Esplora · ' + landmarkGuide[id].title}
            tabIndex={-1}
            ref={(el) => {
              landmarkMarkers.current[id] = el
            }}
            onClick={() => choose(id)}
          >
            <i />
            <span>{landmarkGuide[id].name}</span>
          </button>
        ))}
      {!selected &&
        !journey &&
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
    </div>
  )
}
