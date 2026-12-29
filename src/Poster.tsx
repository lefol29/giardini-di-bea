import { useEffect, useState } from 'react'
import type { ReserveProps, Selection } from './Reserve'
import {
  guide,
  species,
  extraSpecies,
  zones,
  habitats,
  beaNoteIds,
  type BeaNoteId,
  type ExtraSpecies,
  type FocusId,
  type HabitatId,
  type Species,
  type ZoneId,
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

// Approximate normalized fallback coordinates (updated after regenerating posters)
const coords: Record<Species, [number, number, number, number]> = {
  orso: [0.349, 0.477, 0.197, 0.451],
  castoro: [0.365, 0.654, 0.246, 0.557],
  scoiattolo: [0.672, 0.635, 0.82, 0.548],
  ape: [0.679, 0.521, 0.845, 0.482],
  pesce: [0.475, 0.633, 0.453, 0.544],
  rana: [0.532, 0.688, 0.56, 0.576],
}
const extraCoords: Record<ExtraSpecies, [number, number, number, number]> = {
  lontra: [0.42, 0.32, 0.36, 0.36],
  coniglio: [0.22, 0.3, 0.14, 0.35],
  tartaruga: [0.41, 0.66, 0.38, 0.61],
  martin: [0.44, 0.63, 0.42, 0.58],
  riccio: [0.8, 0.36, 0.88, 0.4],
  pulcini: [0.68, 0.29, 0.75, 0.34],
  cavalli: [0.76, 0.32, 0.83, 0.37],
  gatti: [0.71, 0.31, 0.78, 0.36],
  eagle: [0.69, 0.23, 0.76, 0.28],
}
const zoneCoords: Record<ZoneId, [number, number, number, number]> = {
  baita: [0.7, 0.27, 0.77, 0.33],
  cascata: [0.51, 0.28, 0.51, 0.33],
  ponte_nord: [0.54, 0.35, 0.55, 0.39],
  ponte_sud: [0.5, 0.74, 0.5, 0.68],
  mulino: [0.25, 0.46, 0.14, 0.47],
  fontana: [0.67, 0.43, 0.76, 0.46],
  teleferica: [0.21, 0.3, 0.13, 0.35],
  traghetto: [0.38, 0.65, 0.34, 0.6],
}
const habitatCoords: Record<HabitatId, [number, number, number, number]> = {
  grotta: [0.42, 0.32, 0.36, 0.36],
  altopiano: [0.22, 0.3, 0.14, 0.35],
  girasoli: [0.8, 0.35, 0.88, 0.4],
  laguna: [0.41, 0.65, 0.38, 0.6],
  radura: [0.31, 0.37, 0.16, 0.42],
  torrente: [0.55, 0.6, 0.62, 0.56],
}
const noteCoords: Record<BeaNoteId, [number, number, number, number]> = {
  oasi: [0.54, 0.35, 0.55, 0.39],
  castori: [0.29, 0.55, 0.2, 0.52],
  ingegnere: [0.25, 0.46, 0.14, 0.47],
  bionda: [0.79, 0.36, 0.87, 0.41],
  lanterna: [0.67, 0.29, 0.74, 0.34],
  ciukci: [0.42, 0.65, 0.39, 0.6],
}

const isSpecies = (id: FocusId): id is Species => (species as readonly string[]).includes(id)
const isExtra = (id: FocusId): id is ExtraSpecies => (extraSpecies as readonly string[]).includes(id)
const isZone = (id: FocusId): id is ZoneId => (zones as readonly string[]).includes(id)
const isHabitat = (id: FocusId): id is HabitatId => (habitats as readonly string[]).includes(id)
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
  const c = isSpecies(id)
    ? coords[id]
    : isExtra(id)
      ? extraCoords[id]
      : isZone(id)
        ? zoneCoords[id]
        : isHabitat(id)
          ? habitatCoords[id]
          : isNote(id)
            ? noteCoords[id]
            : coords.orso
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
        alt="I Giardini di Bea con il sentiero ovale di ghiaina"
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
