import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { use, useMemo, useRef, useEffect, type MutableRefObject } from 'react'
import * as T from 'three'
import { createCache } from './scene/cache'
import { exposure } from './scene/exposure'
import { createWorld, start } from './scene/world'
import { species, type Species } from './guide'
import { clamp, cos, sin } from './scene/model'
import { guide } from './guide'

export type Selection = Species | null
export type ReserveProps = {
  selected: Selection
  choose: (id: Selection) => void
  reset: number
  ready: () => void
  moved: () => void
}
type Controls = { x: number; y: number; zoom: number }
type Markers = Partial<Record<Species, HTMLButtonElement | null>>
const defaults = () => ({ x: 0, y: 0, zoom: 1 })
const focusSize = { orso: 7.4, castoro: 5.5, scoiattolo: 5.9, ape: 5.0, rana: 4.5, pesce: 5.2 }
const hitSize = { orso: 3.3, castoro: 2.2, scoiattolo: 2.4, ape: 1.9, rana: 1.8, pesce: 2.0 }
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function Scene({
  selected,
  controls,
  markers,
  ready,
}: Pick<ReserveProps, 'ready' | 'selected'> & {
  controls: MutableRefObject<Controls>
  markers: MutableRefObject<Markers>
}) {
  const { size } = useThree()
  const ratio = size.width / size.height
  const portrait = ratio < 0.935
  const baked = use(exposure)
  const w = useMemo(() => createWorld(portrait, baked), [portrait, baked])
  const cache = useMemo(createCache, [])
  useEffect(() => () => cache.dispose(), [cache])
  const motion = useRef({ init: true, pitch: 0, yaw: 0, dx: 0, dy: 0 })
  useEffect(() => {
    motion.current.init = true
    return () => {
      w.group.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          o.geometry.dispose()
          o.material.map?.dispose()
          o.material.dispose()
        }
      })
      w.sun.shadow.dispose()
    }
  }, [w])
  const goal = useMemo(() => new T.Vector3(), [])
  const projected = useMemo(() => new T.Vector3(), [])
  useFrame(({ gl, camera, clock, scene, invalidate }, dt) => {
    const cam = camera as T.PerspectiveCamera
    const m = motion.current
    const ctl = controls.current
    const a = w.actors.find((a) => a.id === selected)
    const narrow = (ratio < 1.1 || size.width < 800) && !(size.height <= 620 && ratio > 1)
    const small = portrait ? clamp((0.55 - ratio) * 1.3, 0, 0.32) : 0
    const fov = portrait ? 56 + small * 22 : clamp(42 + (1.26 - ratio) * 10, 41, 46)
    let yaw = 0,
      pitch = portrait ? 0.365 + (size.height < 730 ? 0.015 : 0) : 0.275,
      dx = 0,
      dy = 0
    const t = reduced.matches ? 0 : clock.elapsedTime
    w.update(t, selected, size.height * gl.getPixelRatio(), dt)
    if (a) {
      yaw = ctl.x * 0.85 + a.angle * (a.id === 'pesce' ? 0.22 : 0.58)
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
    } else {
      goal.set(...start)
      if (portrait) {
        goal.set(0, 13.6 + small * 1.4, 32.8)
      } else if (ratio > 2.2) goal.z -= 0.8
      if (!portrait && size.height < 690) pitch += 0.015
      goal.x = ctl.x * (portrait ? 10.5 : 9.5)
      goal.y += Math.max(0, ctl.y) * 5.0
      goal.z -= ctl.y * 2.2
      pitch = clamp(pitch + ctl.y * 0.21, 0.12, 0.62)
      yaw = ctl.x * 0.26
    }
    const k = m.init || reduced.matches || dt > 0.27 ? 1 : 1 - Math.exp(-Math.min(dt, 1) * 5.75)
    cam.position.lerp(goal, k)
    m.pitch += (pitch - m.pitch) * k
    m.yaw += (yaw - m.yaw) * k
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
    for (const a of w.actors) {
      const el = markers.current[a.id]
      if (!el) {
        if (!selected) invalidate()
        continue
      }
      projected.copy(a.root.position)
      projected.y += a.center
      const r = clamp(
        (size.height * hitSize[a.id]) /
          (2 * cam.position.distanceTo(projected) * Math.tan((cam.fov * Math.PI) / 360)),
        47,
        238,
      )
      projected.project(cam)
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
    cache.paint(gl, cam, scene, a ? cam.position.distanceTo(a.root.position) : 0)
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

export default function Reserve({ selected, choose, reset, ready, moved }: ReserveProps) {
  const controls = useRef(defaults())
  const markers = useRef<Markers>({})
  const stage = useRef<HTMLDivElement>(null)
  const draw = useRef<() => void>(() => {})
  useEffect(() => {
    controls.current = defaults()
    draw.current()
    const src = stage.current!
    const touches = new Map<number, [number, number]>()
    let distance = 0,
      total = 0
    function gap() {
      const [[x, y], [a, b]] = Array.from(touches.values())
      return Math.hypot(a - x, b - y)
    }
    function down(e: PointerEvent) {
      if (e.button !== 0) return
      if (!touches.size) total = 0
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
        moved()
      }
      draw.current()
      if (touches.size === 2) {
        const d = gap()
        state.zoom = clamp((state.zoom * d) / (distance || 1), 0.72, 2.15)
        distance = d
      } else {
        state.x = clamp(state.x - (x * 2.7) / src.clientWidth, -1, 1)
        state.y = clamp(state.y - (y * 3) / src.clientHeight, -1, 1)
      }
    }
    function up(e: PointerEvent) {
      touches.delete(e.pointerId)
      if (!touches.size) src.classList.remove('dragging')
    }
    function wheel(e: WheelEvent) {
      e.preventDefault()
      controls.current.zoom = clamp(controls.current.zoom - e.deltaY * 0.0012, 0.72, 2.15)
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
  }, [reset, selected, moved])
  return (
    <div ref={stage} className="stage" aria-label="Panorama interattivo">
      <Canvas
        frameloop={reduced.matches ? 'demand' : 'always'}
        onCreated={({ invalidate }) => {
          draw.current = () => invalidate()
        }}
        camera={{ position: start, fov: 42, near: 0.1, far: 240 }}
        shadows={{ type: T.PCFShadowMap }}
        dpr={[1, 1.55]}
      >
        <fog attach="fog" args={['#d8edeb', 28, 88]} />
        <Scene selected={selected} controls={controls} markers={markers} ready={ready} />
      </Canvas>
      {!selected &&
        species.map((id) => (
          <button
            key={id}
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
    </div>
  )
}
