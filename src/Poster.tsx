import { useEffect, useState } from 'react'
import type { ReserveProps, Selection } from './Reserve'
import {
  guide,
  species,
  beaNoteIds,
  type BeaNoteId,
  type FocusId,
  type Landmark,
  type Species,
} from './guide'

function canRender() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
export const supports3D = canRender()
const coords: Record<Species, [number, number, number, number]> = {
  orso: [0.316, 0.382, 0.165, 0.431],
  castoro: [0.353, 0.577, 0.248, 0.544],
  scoiattolo: [0.699, 0.461, 0.847, 0.484],
  ape: [0.648, 0.365, 0.77, 0.424],
  pesce: [0.481, 0.565, 0.467, 0.535],
  rana: [0.618, 0.606, 0.699, 0.561],
}
const landmarkCoords: Record<Landmark, [number, number, number, number]> = {
  cascata: [0.505, 0.32, 0.505, 0.36],
  grotta: [0.43, 0.35, 0.38, 0.38],
  baita: [0.68, 0.3, 0.76, 0.35],
  altopiano: [0.24, 0.32, 0.14, 0.36],
  mulino: [0.28, 0.47, 0.14, 0.48],
  fontana: [0.62, 0.41, 0.72, 0.45],
  girasoli: [0.76, 0.36, 0.86, 0.41],
  laguna: [0.43, 0.69, 0.39, 0.62],
}
const noteCoords: Record<BeaNoteId, [number, number, number, number]> = {
  oasi: [0.56, 0.42, 0.6, 0.44],
  castori: [0.31, 0.53, 0.2, 0.51],
  ingegnere: [0.31, 0.45, 0.18, 0.47],
  bionda: [0.77, 0.38, 0.87, 0.43],
  lanterna: [0.64, 0.33, 0.72, 0.38],
  ciukci: [0.44, 0.68, 0.41, 0.61],
}
const isSpecies = (id: FocusId): id is Species => (species as readonly string[]).includes(id)
const isNote = (id: FocusId): id is BeaNoteId => (beaNoteIds as readonly string[]).includes(id)
const measure = () => [window.innerWidth, window.innerHeight]
function position(selected: Selection, width: number, height: number) {
  const portrait = width / height < 0.935
  const aspect = portrait ? 686 / 1428 : 1520 / 912
  const w = Math.max(width, height * aspect),
    h = w / aspect
  const [x, y] = selected ? point(selected, portrait) : [0.5, 0.5]
  const zoom = selected ? (portrait ? 2.36 : 3.26) : 1
  const u = selected && !portrait ? 0.64 : 0.5
  const v = selected ? (portrait ? 0.34 : 0.438) : 0.5
  return {
    width: w,
    height: h,
    transform:
      'translate(' +
      (width * u - w * x * zoom) +
      'px,' +
      (height * v - h * y * zoom) +
      'px) scale(' +
      zoom +
      ')',
  }
}
function point(id: FocusId, portrait: boolean) {
  const c = isSpecies(id) ? coords[id] : isNote(id) ? noteCoords[id] : landmarkCoords[id]
  return c.slice(portrait ? 2 : 0, portrait ? 4 : 2)
}
export function Poster({ selected, choose }: Pick<ReserveProps, 'selected' | 'choose'>) {
  const [[width, height], resize] = useState(measure)
  useEffect(() => {
    const update = () => resize(measure())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  const portrait = width / height < 0.935
  return (
    <div className="poster" style={position(selected, width, height)}>
      <img
        alt="Gli animali della riserva sulle rive del torrente"
        src={portrait ? './verticale.webp' : './panorama.webp'}
        fetchPriority="high"
      />
      {!selected &&
        species.map((id) => {
          const [x, y] = point(id, portrait)
          return (
            <button
              key={id}
              className="spot"
              aria-label={'Osserva · ' + guide[id].name}
              tabIndex={-1}
              style={{
                left: x * 100 + '%',
                top: y * 100 + '%',
                width: portrait ? '20%' : '9%',
                height: '12%',
                translate: '-50% -50%',
              }}
              onClick={() => choose(id)}
            />
          )
        })}
    </div>
  )
}
