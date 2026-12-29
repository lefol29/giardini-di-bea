import { useEffect, useState } from 'react'
import type { ReserveProps, Selection } from './Reserve'
import { guide, species, type Species } from './guide'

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
  orso: [0.304, 0.51, 0.243, 0.545],
  castoro: [0.38, 0.685, 0.247, 0.749],
  scoiattolo: [0.749, 0.563, 0.832, 0.595],
  ape: [0.654, 0.468, 0.699, 0.468],
  pesce: [0.49, 0.652, 0.495, 0.697],
  rana: [0.608, 0.698, 0.725, 0.747],
}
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
function point(id: Species, portrait: boolean) {
  return coords[id].slice(portrait ? 2 : 0, portrait ? 4 : 2)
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
