import { lazy, Suspense, useState, useCallback, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Hand,
  MapPin,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import type { Selection } from './Reserve'
import { Poster, supports3D } from './Poster'
import { species, type Species } from './guide'
import { guide } from './guide'
import './styles.css'

const Reserve = lazy(() => import('./Reserve'))
const key = 'giardini-di-bea:avvistamenti'
function readSightings(): Species[] {
  try {
    const seen = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(seen)) return species.filter((id) => seen.includes(id))
  } catch {
    /* Local storage may be disabled in private tabs. */
  }
  return []
}
function Portrait({ id }: { id: Selection }) {
  return <img draggable={false} src={'./portraits/' + (id ?? 'riserva') + '.png'} alt="" />
}
function Sound() {
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const ref = useRef<HTMLAudioElement>(null)
  const toggle = () => {
    const audio = ref.current!
    if (!audio.paused) audio.pause()
    else {
      audio.volume = 0.55
      setError(false)
      audio.play().catch(() => setError(true))
    }
  }
  const label = playing ? 'Disattiva i suoni' : 'Attiva i suoni del bosco'
  return (
    <>
      <audio
        loop
        ref={ref}
        src="./bosco.mp3"
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        className="tool"
        title={label}
        aria-label={label}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <Volume2 /> : <VolumeX />}
      </button>
      {error && (
        <span className="error" role="status">
          Audio non disponibile
        </span>
      )}
    </>
  )
}
function Fullscreen() {
  const [full, setFull] = useState(false)
  useEffect(() => {
    const update = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  if (!document.fullscreenEnabled) return null
  const label = full ? 'Esci dallo schermo intero' : 'Schermo intero'
  return (
    <button
      className="tool full"
      title={label}
      aria-label={label}
      onClick={() => {
        if (full) void document.exitFullscreen()
        else void document.documentElement.requestFullscreen()
      }}
    >
      {full ? <Minimize /> : <Maximize />}
    </button>
  )
}
type Choose = (id: Selection) => void
function Journal({ seen, choose, close }: { seen: Species[]; choose: Choose; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="titolo"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="paper">
        <button className="round close" aria-label="Chiudi diario" onClick={close}>
          <X />
        </button>
        <BookOpen className="book" size={32} />
        <h2 id="titolo">Diario della riserva</h2>
        <p className="summary">
          {seen.length === species.length
            ? 'Hai incontrato tutti gli animali!'
            : seen.length + ' di 6 animali avvistati'}
        </p>
        <div className="progress">
          {species.map((id, i) => (
            <i key={id} className={seen.length > i ? 'filled' : ''} />
          ))}
        </div>
        <div className="entries">
          {species.map((id) => (
            <button key={id} onClick={() => choose(id)}>
              <Portrait id={id} />
              <strong>{guide[id].name}</strong>
              <span className={seen.includes(id) ? 'found' : ''}>
                {seen.includes(id) ? (
                  <>
                    <Check size={14} /> Avvistato
                  </>
                ) : (
                  'Da scoprire'
                )}
              </span>
            </button>
          ))}
        </div>
        <p className="tip">Scegli un animale per osservarlo da vicino.</p>
      </div>
    </dialog>
  )
}
function Details({
  id,
  choose,
  step,
}: {
  id: Species
  choose: Choose
  step: (by: number) => void
}) {
  const { title, latin, place, note } = guide[id]
  return (
    <article className="details" aria-live="polite">
      <button className="round close" aria-label="Torna alla riserva" onClick={() => choose(null)}>
        <X />
      </button>
      <div className="location">
        <MapPin size={16} />
        {place}
      </div>
      <h2>{title}</h2>
      <i>{latin}</i>
      <p>{note}</p>
      <div className="pager">
        <button className="round" aria-label="Animale precedente" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <b>
          0{species.indexOf(id) + 1} <span>/ 06</span>
        </b>
        <button className="round" aria-label="Animale successivo" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      </div>
    </article>
  )
}
function App() {
  const [selected, setSelected] = useState<Selection>(null)
  const [reset, setReset] = useState(0)
  const [seen, setSeen] = useState(readSightings)
  const [diary, setDiary] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const ready = useCallback(() => setLoaded(true), [])
  const moved = useCallback(() => setDirty(true), [])
  const choose = useCallback((id: Selection) => {
    setDiary(false)
    setSelected(id)
    setDirty(false)
    setReset((k) => k + 1)
    if (id) setSeen((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])
  const step = useCallback(
    (by: number) => {
      const cur = selected ? species.indexOf(selected) : by > 0 ? -1 : 0
      choose(species[(cur + by + species.length) % species.length])
    },
    [selected, choose],
  )
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(seen))
    } catch {
      /* Retain sightings for this visit. */
    }
  }, [seen])
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (diary) return
      if (e.key === 'Escape') choose(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [diary, choose, step])
  return (
    <main className={selected ? 'near' : ''}>
      {!loaded && <Poster selected={selected} choose={choose} />}
      {supports3D && (
        <div className={'viewport' + (loaded ? ' loaded' : '')}>
          <Suspense fallback={null}>
            <Reserve
              selected={selected}
              reset={reset}
              choose={choose}
              ready={ready}
              moved={moved}
            />
          </Suspense>
        </div>
      )}
      <div className="shade" />
      <header>
        <button className="brand" onClick={() => choose(null)} title="Vista della riserva">
          <img alt="" src="./simbolo.svg" />
          <div>
            <h1>Giardini di Bea</h1>
            <span>Riserva naturale</span>
          </div>
        </button>
        <div className="tools">
          <Sound />
          <button className="tool journal" onClick={() => setDiary(true)} aria-label="Apri diario">
            <BookOpen />
            <span>Diario</span>
          </button>
        </div>
      </header>
      {selected && <Details id={selected} choose={choose} step={step} />}
      <div className="bottom">
        {!selected &&
          (dirty ? (
            <button className="hint" onClick={() => choose(null)}>
              <Compass /> Ricentra la vista
            </button>
          ) : (
            <span className="hint">
              <Hand /> {supports3D ? 'Trascina per esplorare' : 'Scegli un animale'}
            </span>
          ))}
        <nav aria-label="Esplora la riserva">
          {[null, ...species].map((id) => (
            <button key={id ?? 'home'} onClick={() => choose(id)} aria-pressed={selected === id}>
              <Portrait id={id} />
              <span>{id ? guide[id].name : 'Riserva'}</span>
            </button>
          ))}
        </nav>
      </div>
      <Fullscreen />
      {diary && <Journal seen={seen} choose={choose} close={() => setDiary(false)} />}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
