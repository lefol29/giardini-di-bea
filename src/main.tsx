import { lazy, Suspense, useState, useCallback, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Droplets,
  Flower2,
  Footprints,
  Gem,
  Heart,
  Home,
  Leaf,
  MapPin,
  Maximize,
  Minimize,
  Moon,
  Mountain,
  Pause,
  Play,
  Sailboat,
  Snowflake,
  Sparkles,
  Sun,
  SunMedium,
  Sunset,
  Trees,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react'
import type { FeedRequest, ReserveMode, Selection, TrailStep } from './Reserve'
import { Poster, supports3D } from './Poster'
import { playFeedSequence, setSoundMuted } from './scene/soundscape'
import { trailStations } from './scene/path'
import {
  species,
  extraSpecies,
  allAnimals,
  zones,
  habitats,
  beaNoteIds,
  dockThemeOrder,
  dockThemeLabels,
  guide,
  extraGuide,
  zoneGuide,
  habitatGuide,
  beaNotes,
  moodOrder,
  moodLabels,
  seasonOrder,
  seasonLabels,
  type AnimalId,
  type BeaNoteId,
  type DockTheme,
  type ExtraSpecies,
  type FocusId,
  type HabitatId,
  type Mood,
  type Season,
  type Species,
  type ZoneId,
} from './guide'
import './styles.css'

const Reserve = lazy(() => import('./Reserve'))
const notesKey = 'giardini-di-bea:appunti'
const speeds = [0.6, 1, 1.5] as const

const isSpecies = (id: FocusId | null): id is Species =>
  !!id && (species as readonly string[]).includes(id)
const isExtra = (id: FocusId | null): id is ExtraSpecies =>
  !!id && (extraSpecies as readonly string[]).includes(id)
const isZone = (id: FocusId | null): id is ZoneId =>
  !!id && (zones as readonly string[]).includes(id)
const isHabitat = (id: FocusId | null): id is HabitatId =>
  !!id && (habitats as readonly string[]).includes(id)
const isNote = (id: FocusId | null): id is BeaNoteId =>
  !!id && (beaNoteIds as readonly string[]).includes(id)

function readNotes(): BeaNoteId[] {
  try {
    const seen = JSON.parse(localStorage.getItem(notesKey) ?? '[]')
    if (Array.isArray(seen)) return beaNoteIds.filter((id) => seen.includes(id))
  } catch {
    /* Local storage may be disabled in private tabs. */
  }
  return []
}

function Portrait({ id }: { id: Species | null }) {
  return <img draggable={false} src={'./portraits/' + (id ?? 'riserva') + '.png'} alt="" />
}

function ExtraAnimalIcon({ id }: { id: ExtraSpecies }) {
  if (id === 'pulcini') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        {/* Leo (black chick) */}
        <circle cx="17" cy="27" r="10.5" fill="#363544" />
        <ellipse cx="17" cy="30" rx="6.5" ry="5.5" fill="#525064" />
        <polygon points="15,17 17,11 20,17" fill="#474558" />
        <circle cx="13.5" cy="24.5" r="2.1" fill="#111016" />
        <circle cx="12.9" cy="23.8" r="0.9" fill="#ffffff" />
        <circle cx="20.5" cy="24.5" r="2.1" fill="#111016" />
        <circle cx="19.9" cy="23.8" r="0.9" fill="#ffffff" />
        <polygon points="14.5,27 19.5,27 17,31" fill="#ff9422" />
        <path d="M13 37h3M18 37h3" stroke="#f0821d" strokeWidth="2.4" strokeLinecap="round" />
        {/* Bea (blonde chick) */}
        <circle cx="32" cy="26" r="10.5" fill="#ffe052" />
        <ellipse cx="32" cy="29" rx="6.5" ry="5.5" fill="#fff5bd" />
        <polygon points="30,16 32,10 35,16" fill="#ffea75" />
        <circle cx="28.5" cy="23.5" r="2.3" fill="#2ea355" />
        <circle cx="28.5" cy="23.5" r="1.4" fill="#18211b" />
        <circle cx="27.9" cy="22.8" r="0.7" fill="#ffffff" />
        <circle cx="35.5" cy="23.5" r="2.3" fill="#2ea355" />
        <circle cx="35.5" cy="23.5" r="1.4" fill="#18211b" />
        <circle cx="34.9" cy="22.8" r="0.7" fill="#ffffff" />
        <polygon points="29.5,26 34.5,26 32,30" fill="#ff8c1a" />
        <path d="M28 36h3M33 36h3" stroke="#f0821d" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'lontra') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        <circle cx="13" cy="18" r="4.8" fill="#7c4d35" />
        <circle cx="35" cy="18" r="4.8" fill="#7c4d35" />
        <ellipse cx="24" cy="27" rx="14.5" ry="12.5" fill="#7c4d35" />
        <ellipse cx="24" cy="31" rx="9.5" ry="7.2" fill="#f5dfc4" />
        <circle cx="18.5" cy="24" r="2.4" fill="#1d1219" />
        <circle cx="17.8" cy="23.2" r="0.9" fill="#fff" />
        <circle cx="29.5" cy="24" r="2.4" fill="#1d1219" />
        <circle cx="28.8" cy="23.2" r="0.9" fill="#fff" />
        <ellipse cx="24" cy="28.2" rx="3.2" ry="2.2" fill="#261922" />
      </svg>
    )
  }
  if (id === 'coniglio') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        <ellipse cx="17.5" cy="13" rx="4.2" ry="10.5" transform="rotate(-10 17.5 13)" fill="#e8caa6" />
        <ellipse cx="17.5" cy="13.5" rx="2.2" ry="7.2" transform="rotate(-10 17.5 13.5)" fill="#f7a6b4" />
        <ellipse cx="30.5" cy="13" rx="4.2" ry="10.5" transform="rotate(10 30.5 13)" fill="#e8caa6" />
        <ellipse cx="30.5" cy="13.5" rx="2.2" ry="7.2" transform="rotate(10 30.5 13.5)" fill="#f7a6b4" />
        <ellipse cx="24" cy="29" rx="13" ry="11.5" fill="#e8caa6" />
        <circle cx="18.5" cy="27.5" r="2.3" fill="#1d1219" />
        <circle cx="17.9" cy="26.8" r="0.8" fill="#fff" />
        <circle cx="29.5" cy="27.5" r="2.3" fill="#1d1219" />
        <circle cx="28.9" cy="26.8" r="0.8" fill="#fff" />
        <circle cx="24" cy="31.5" r="2.3" fill="#f7a6b4" />
      </svg>
    )
  }
  if (id === 'tartaruga') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        <ellipse cx="24" cy="31" rx="15" ry="5.5" fill="#d9ba73" />
        <path d="M9 30C9 18 16 14 24 14C32 14 39 18 39 30Z" fill="#447d3b" />
        <ellipse cx="24" cy="22" rx="7" ry="4" fill="#6db048" />
        <circle cx="38" cy="26" r="5.5" fill="#8cc44b" />
        <circle cx="39.5" cy="24.8" r="1.4" fill="#1d1219" />
        <circle cx="14" cy="35" r="3" fill="#8cc44b" />
        <circle cx="32" cy="35" r="3" fill="#8cc44b" />
      </svg>
    )
  }
  if (id === 'martin') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        <polygon points="27,23 44,27 27,29" fill="#2e3342" />
        <circle cx="21" cy="22" r="10.5" fill="#1598d8" />
        <path d="M11 28C11 35 18 39 27 35C29 30 24 26 17 26Z" fill="#f47c24" />
        <circle cx="24.5" cy="20" r="2.2" fill="#1d1219" />
        <circle cx="23.9" cy="19.3" r="0.8" fill="#fff" />
        <polygon points="10,20 18,12 18,22" fill="#28b8eb" />
      </svg>
    )
  }
  if (id === 'cavalli') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        <path d="M12 36C12 24 16 14 25 13C30 12 34 15 36 20L40 27C41 30 39 34 35 34L27 33L24 39H12Z" fill="#faf9f5" stroke="#cbc5b8" strokeWidth="1.5" />
        <path d="M14 16C18 11 23 11 27 13C22 15 19 20 17 28L12 26C11 22 12 19 14 16Z" fill="#ebe5d8" />
        <polygon points="24,13 26,6 30,13" fill="#faf9f5" stroke="#cbc5b8" strokeWidth="1.2" />
        <polygon points="26,12 27.2,8.5 28.8,12" fill="#f3b7c1" />
        <ellipse cx="35.5" cy="29.5" rx="4.2" ry="3.6" fill="#e3d3cc" />
        <circle cx="36.6" cy="28.8" r="1.1" fill="#5a4340" />
        <circle cx="29.5" cy="21" r="2.2" fill="#1d1219" />
        <circle cx="28.9" cy="20.3" r="0.8" fill="#ffffff" />
      </svg>
    )
  }
  if (id === 'gatti') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        {/* Gigio (black & white tuxedo) */}
        <polygon points="8,18 11,10 16,16" fill="#3b3d45" />
        <polygon points="18,16 23,10 24,19" fill="#3b3d45" />
        <circle cx="16" cy="26" r="10.2" fill="#3b3d45" />
        <ellipse cx="16" cy="30" rx="6.2" ry="4.8" fill="#faf9f5" />
        <rect x="14.4" y="21" width="3.2" height="6" rx="1.2" fill="#faf9f5" />
        <circle cx="12.5" cy="24.5" r="2.1" fill="#c8d64b" />
        <circle cx="12.5" cy="24.5" r="1.1" fill="#18191e" />
        <circle cx="19.5" cy="24.5" r="2.1" fill="#c8d64b" />
        <circle cx="19.5" cy="24.5" r="1.1" fill="#18191e" />
        <circle cx="16" cy="28" r="1.5" fill="#f293a6" />
        {/* Loki (plump grey/cream with super bright icy-blue eyes) */}
        <polygon points="25,18 28,9 33,15" fill="#c6bfb5" />
        <polygon points="34,15 39,9 41,19" fill="#c6bfb5" />
        <circle cx="33" cy="26" r="10.8" fill="#c6bfb5" />
        <ellipse cx="33" cy="30" rx="6.8" ry="5.2" fill="#efe8d9" />
        <circle cx="29.3" cy="24.5" r="2.6" fill="#2c282b" />
        <circle cx="29.3" cy="24.5" r="2.1" fill="#54ccf7" />
        <circle cx="29.3" cy="24.5" r="1.0" fill="#11161c" />
        <circle cx="28.6" cy="23.8" r="0.7" fill="#ffffff" />
        <circle cx="36.7" cy="24.5" r="2.6" fill="#2c282b" />
        <circle cx="36.7" cy="24.5" r="2.1" fill="#54ccf7" />
        <circle cx="36.7" cy="24.5" r="1.0" fill="#11161c" />
        <circle cx="36.0" cy="23.8" r="0.7" fill="#ffffff" />
        <circle cx="33" cy="28.2" r="1.5" fill="#eb8f9a" />
      </svg>
    )
  }
  if (id === 'eagle') {
    return (
      <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
        <polygon points="6,19 10,8 19,16" fill="#3b312a" />
        <polygon points="42,19 38,8 29,16" fill="#3b312a" />
        <ellipse cx="24" cy="27" rx="15" ry="13.5" fill="#6e553e" />
        <ellipse cx="24" cy="23" rx="12" ry="9" fill="#362d27" />
        <ellipse cx="24" cy="35" rx="11.5" ry="7.5" fill="#f6f3ec" />
        <ellipse cx="24" cy="30" rx="6.5" ry="5.5" fill="#f6f3ec" />
        <rect x="21.5" y="21" width="5" height="6" rx="1.5" fill="#f6f3ec" />
        {/* Narrowed squinted eyes + slanted grumpy brows */}
        <ellipse cx="18" cy="24.5" rx="3.2" ry="1.8" fill="#4b4228" />
        <circle cx="18" cy="24.8" r="1.3" fill="#1b1815" />
        <ellipse cx="30" cy="24.5" rx="3.2" ry="1.8" fill="#4b4228" />
        <circle cx="30" cy="24.8" r="1.3" fill="#1b1815" />
        <path d="M13 20.5L21 23.2M35 20.5L27 23.2" stroke="#2a211c" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="24" cy="28.2" r="1.8" fill="#e099a3" />
        {/* Grumpy smorfia */}
        <path d="M19.5 32.5L24 31L28.5 32" stroke="#2a211c" strokeWidth="1.9" strokeLinecap="round" fill="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 48 48" className="dock-svg" aria-hidden="true">
      <circle cx="24" cy="25" r="14" fill="#694026" />
      <polygon points="24,8 27,15 21,15" fill="#d9b686" />
      <polygon points="13,13 18,18 12,21" fill="#d9b686" />
      <polygon points="35,13 30,18 36,21" fill="#d9b686" />
      <ellipse cx="24" cy="31" rx="11.5" ry="9" fill="#f6dfb8" />
      <circle cx="19" cy="29.5" r="2.1" fill="#1d1219" />
      <circle cx="29" cy="29.5" r="2.1" fill="#1d1219" />
      <circle cx="24" cy="33.5" r="2.3" fill="#261922" />
    </svg>
  )
}

function PlaceIcon({ id }: { id: ZoneId | HabitatId }) {
  if (id === 'baita') return <Home size={20} aria-hidden="true" />
  if (id === 'cascata' || id === 'torrente') return <Droplets size={20} aria-hidden="true" />
  if (id === 'ponte_nord' || id === 'ponte_sud') return <Compass size={20} aria-hidden="true" />
  if (id === 'mulino') return <Sparkles size={20} aria-hidden="true" />
  if (id === 'fontana') return <Flower2 size={20} aria-hidden="true" />
  if (id === 'teleferica' || id === 'altopiano') return <Wind size={20} aria-hidden="true" />
  if (id === 'traghetto' || id === 'laguna') return <Sailboat size={20} aria-hidden="true" />
  if (id === 'grotta') return <Gem size={20} aria-hidden="true" />
  if (id === 'girasoli') return <SunMedium size={20} aria-hidden="true" />
  if (id === 'radura') return <Trees size={20} aria-hidden="true" />
  return <Mountain size={20} aria-hidden="true" />
}

function Sound() {
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const ref = useRef<HTMLAudioElement>(null)
  const toggle = () => {
    const audio = ref.current!
    if (!audio.paused) {
      audio.pause()
      setSoundMuted(true)
    } else {
      audio.volume = 0.55
      setError(false)
      setSoundMuted(false)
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
        type="button"
        className="tool"
        title={label}
        aria-label={label}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
      </button>
      {error && (
        <span className="error" role="status">
          Audio non disponibile
        </span>
      )}
    </>
  )
}

function SeasonToggle({ season, cycle }: { season: Season; cycle: () => void }) {
  const next = seasonOrder[(seasonOrder.indexOf(season) + 1) % seasonOrder.length]
  const label = 'Stagione: ' + seasonLabels[season] + ' · Passa a ' + seasonLabels[next]
  return (
    <button
      type="button"
      className={'tool season-btn season-' + season}
      title={label}
      aria-label={label}
      onClick={cycle}
    >
      {season === 'primavera' ? (
        <Flower2 aria-hidden="true" />
      ) : season === 'estate' ? (
        <SunMedium aria-hidden="true" />
      ) : season === 'autunno' ? (
        <Leaf aria-hidden="true" />
      ) : (
        <Snowflake aria-hidden="true" />
      )}
    </button>
  )
}

function MoodToggle({ mood, cycle }: { mood: Mood; cycle: () => void }) {
  const next = moodOrder[(moodOrder.indexOf(mood) + 1) % moodOrder.length]
  const label = 'Luce: ' + moodLabels[mood] + ' · Passa a ' + moodLabels[next]
  return (
    <button
      type="button"
      className={'tool mood-btn mood-' + mood}
      title={label}
      aria-label={label}
      onClick={cycle}
    >
      {mood === 'mattina' ? (
        <Sun aria-hidden="true" />
      ) : mood === 'oro' ? (
        <Sunset aria-hidden="true" />
      ) : (
        <Moon aria-hidden="true" />
      )}
    </button>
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
      type="button"
      className="tool full"
      title={label}
      aria-label={label}
      onClick={() => {
        if (full) void document.exitFullscreen()
        else void document.documentElement.requestFullscreen()
      }}
    >
      {full ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
    </button>
  )
}

type Choose = (id: Selection) => void

function Details({
  id,
  choose,
  step,
  onFeed,
  feeding,
}: {
  id: FocusId
  choose: Choose
  step: (by: number) => void
  onFeed?: (id: AnimalId) => void
  feeding?: boolean
}) {
  if (isSpecies(id) || isExtra(id)) {
    const info = isSpecies(id) ? guide[id] : extraGuide[id]
    const idx = allAnimals.indexOf(id as AnimalId) + 1
    return (
      <article className="details" aria-live="polite">
        <button
          type="button"
          className="round close"
          aria-label="Torna alla riserva"
          onClick={() => choose(null)}
        >
          <X aria-hidden="true" />
        </button>
        <div className="location">
          <MapPin size={16} aria-hidden="true" />
          {info.place}
        </div>
        <h2>{info.title}</h2>
        <i>{info.latin}</i>
        <p>{info.note}</p>
        {onFeed && (
          <button
            type="button"
            className={'feed-btn' + (feeding ? ' eating' : '')}
            disabled={feeding}
            onClick={() => onFeed(id)}
          >
            <Heart size={16} aria-hidden="true" />
            <span>{feeding ? 'Gnam! Gli piace!' : info.foodAction}</span>
            {!feeding && <small>{info.food}</small>}
          </button>
        )}
        <div className="pager">
          <button
            type="button"
            className="round"
            aria-label="Animale precedente"
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <b>
            {String(idx).padStart(2, '0')} <span>/ {allAnimals.length}</span>
          </b>
          <button
            type="button"
            className="round"
            aria-label="Animale successivo"
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </article>
    )
  }
  if (isNote(id)) {
    const { title, object, place, note } = beaNotes[id]
    return (
      <article className="details note-card" aria-live="polite">
        <button
          type="button"
          className="round close"
          aria-label="Torna alla riserva"
          onClick={() => choose(null)}
        >
          <X aria-hidden="true" />
        </button>
        <div className="location note-location">
          <Sparkles size={15} aria-hidden="true" />
          Appunto di Bea · {place}
        </div>
        <h2>{title}</h2>
        <i>{object}</i>
        <p>{note}</p>
        <div className="pager">
          <button
            type="button"
            className="round"
            aria-label="Appunto precedente"
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <b>
            0{beaNoteIds.indexOf(id) + 1} <span>/ 0{beaNoteIds.length}</span>
          </b>
          <button
            type="button"
            className="round"
            aria-label="Appunto successivo"
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </article>
    )
  }
  if (isZone(id)) {
    const { title, subtitle, place, note } = zoneGuide[id]
    return (
      <article className="details" aria-live="polite">
        <button
          type="button"
          className="round close"
          aria-label="Torna alla riserva"
          onClick={() => choose(null)}
        >
          <X aria-hidden="true" />
        </button>
        <div className="location">
          <MapPin size={16} aria-hidden="true" />
          {place}
        </div>
        <h2>{title}</h2>
        <i>{subtitle}</i>
        <p>{note}</p>
        <div className="pager">
          <button
            type="button"
            className="round"
            aria-label="Zona precedente"
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <b>
            0{zones.indexOf(id) + 1} <span>/ 0{zones.length}</span>
          </b>
          <button
            type="button"
            className="round"
            aria-label="Zona successiva"
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </article>
    )
  }
  const { title, subtitle, place, note } = habitatGuide[id]
  return (
    <article className="details" aria-live="polite">
      <button
        type="button"
        className="round close"
        aria-label="Torna alla riserva"
        onClick={() => choose(null)}
      >
        <X aria-hidden="true" />
      </button>
      <div className="location">
        <MapPin size={16} aria-hidden="true" />
        {place}
      </div>
      <h2>{title}</h2>
      <i>{subtitle}</i>
      <p>{note}</p>
      <div className="pager">
        <button
          type="button"
          className="round"
          aria-label="Habitat precedente"
          onClick={() => step(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <b>
          0{habitats.indexOf(id) + 1} <span>/ 0{habitats.length}</span>
        </b>
        <button
          type="button"
          className="round"
          aria-label="Habitat successivo"
          onClick={() => step(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

function TrailBar({
  stationIdx,
  auto,
  speed,
  onStep,
  onToggleAuto,
  onCycleSpeed,
  onExit,
}: {
  stationIdx: number
  auto: boolean
  speed: number
  onStep: (delta: number) => void
  onToggleAuto: () => void
  onCycleSpeed: () => void
  onExit: () => void
}) {
  const st = trailStations[stationIdx] ?? trailStations[0]
  const speedLabel = speed === 1 ? '1×' : speed + '×'
  return (
    <aside className="trail-bar" aria-label="Controlli sentiero su ghiaina">
      <div className="trail-copy">
        <span className="trail-kicker">
          {String(stationIdx + 1).padStart(2, '0')} / {trailStations.length} · Sentiero
        </span>
        <strong>{st.title}</strong>
        <small>{st.subtitle}</small>
      </div>
      <div className="trail-controls">
        <button
          type="button"
          className="round"
          aria-label="Passo indietro sul sentiero"
          title="Indietro"
          onClick={() => onStep(-0.028)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="round"
          aria-label="Passo avanti sul sentiero"
          title="Avanti"
          onClick={() => onStep(0.028)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <button
          type="button"
          className={'round' + (auto ? ' active' : '')}
          aria-label={auto ? 'Ferma camminata automatica' : 'Avvia camminata automatica'}
          aria-pressed={auto}
          title={auto ? 'Pausa' : 'Cammina'}
          onClick={onToggleAuto}
        >
          {auto ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="speed-pill"
          aria-label={'Velocità camminata ' + speedLabel}
          title="Cambia velocità"
          onClick={onCycleSpeed}
        >
          {speedLabel}
        </button>
        <button
          type="button"
          className="round trail-exit"
          aria-label="Torna alla panoramica"
          title="Panoramica"
          onClick={onExit}
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}

function Dock({
  selected,
  choose,
}: {
  selected: Selection
  choose: Choose
}) {
  const [theme, setTheme] = useState<DockTheme>('animali')
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const leaveTimer = useRef<number | null>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const expanded = pinned || hovered

  const count = theme === 'animali' ? allAnimals.length : theme === 'zone' ? zones.length : habitats.length

  const cycleTheme = (dir: number) => {
    setTheme((cur) => {
      const idx = dockThemeOrder.indexOf(cur)
      return dockThemeOrder[(idx + dir + dockThemeOrder.length) % dockThemeOrder.length]
    })
  }

  const pickItem = (id: Selection) => {
    choose(id)
    setPinned(false)
    setHovered(false)
  }

  const handleEnter = () => {
    if (leaveTimer.current !== null) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = null
    }
    setHovered(true)
  }

  const handleLeave = () => {
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current)
    leaveTimer.current = window.setTimeout(() => {
      setHovered(false)
      leaveTimer.current = null
    }, 180)
  }

  useEffect(() => {
    if (!pinned) return
    const onDocDown = (e: PointerEvent) => {
      if (shellRef.current && e.target instanceof Node && !shellRef.current.contains(e.target)) {
        setPinned(false)
      }
    }
    window.addEventListener('pointerdown', onDocDown)
    return () => window.removeEventListener('pointerdown', onDocDown)
  }, [pinned])

  useEffect(() => {
    return () => {
      if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current)
    }
  }, [])

  return (
    <div
      ref={shellRef}
      className={'dock-shell' + (expanded ? ' expanded' : '')}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <div className="dock-panel" hidden={!expanded} aria-label="Esplora categorie della riserva">
        <div className="dock-head">
          <button
            type="button"
            className="dock-arrow"
            aria-label="Categoria precedente"
            onClick={() => cycleTheme(-1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <div className="dock-title">
            <strong>{dockThemeLabels[theme]}</strong>
            <span>{count}</span>
            <div className="dock-dots" aria-hidden="true">
              {dockThemeOrder.map((t) => (
                <i key={t} className={t === theme ? 'on' : ''} />
              ))}
            </div>
          </div>
          <button
            type="button"
            className="dock-arrow"
            aria-label="Categoria successiva"
            onClick={() => cycleTheme(1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={'dock-home' + (selected === null ? ' active' : '')}
            onClick={() => pickItem(null)}
            title="Panoramica intera riserva"
          >
            <Portrait id={null} />
            <span>Riserva</span>
          </button>
        </div>

        <nav className="dock-items" aria-label={dockThemeLabels[theme]}>
          {theme === 'animali' &&
            allAnimals.map((id) => {
              const label = isSpecies(id) ? guide[id].name : extraGuide[id].name
              return (
                <button
                  type="button"
                  key={id}
                  className={selected === id ? 'active' : ''}
                  aria-pressed={selected === id}
                  onClick={() => pickItem(id)}
                >
                  {isSpecies(id) ? <Portrait id={id} /> : <ExtraAnimalIcon id={id} />}
                  <span>{label}</span>
                </button>
              )
            })}
          {theme === 'zone' &&
            zones.map((id) => (
              <button
                type="button"
                key={id}
                className={'place-chip' + (selected === id ? ' active' : '')}
                aria-pressed={selected === id}
                onClick={() => pickItem(id)}
              >
                <i className="place-icon">
                  <PlaceIcon id={id} />
                </i>
                <span>{zoneGuide[id].name}</span>
              </button>
            ))}
          {theme === 'habitat' &&
            habitats.map((id) => (
              <button
                type="button"
                key={id}
                className={'place-chip' + (selected === id ? ' active' : '')}
                aria-pressed={selected === id}
                onClick={() => pickItem(id)}
              >
                <i className="place-icon">
                  <PlaceIcon id={id} />
                </i>
                <span>{habitatGuide[id].name}</span>
              </button>
            ))}
        </nav>
      </div>

      <button
        type="button"
        className="dock-pill"
        aria-expanded={expanded}
        aria-label={expanded ? 'Chiudi barra esplorazione' : 'Apri barra esplorazione'}
        onClick={() => setPinned((p) => !p)}
      >
        <span className="pill-dot" aria-hidden="true" />
        <span className="pill-label">{dockThemeLabels[theme]}</span>
        <span className="pill-count">{count}</span>
        <ChevronUp className={'pill-chev' + (expanded ? ' open' : '')} size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

function App() {
  const [selected, setSelected] = useState<Selection>(null)
  const [reset, setReset] = useState(0)
  const [foundNotes, setFoundNotes] = useState(readNotes)
  const [dirty, setDirty] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [mood, setMood] = useState<Mood>('mattina')
  const [season, setSeason] = useState<Season>('primavera')
  const [mode, setMode] = useState<ReserveMode>('overview')
  const [trailAuto, setTrailAuto] = useState(false)
  const [speedIdx, setSpeedIdx] = useState(1)
  const [trailStep, setTrailStep] = useState<TrailStep>({ seq: 0, delta: 0 })
  const [stationIdx, setStationIdx] = useState(0)
  const [feedReq, setFeedReq] = useState<FeedRequest>(null)
  const [feedingId, setFeedingId] = useState<AnimalId | null>(null)
  const feedTimer = useRef<number | null>(null)

  const ready = useCallback(() => setLoaded(true), [])
  const moved = useCallback(() => setDirty(true), [])

  const choose = useCallback((id: Selection) => {
    setMode('overview')
    setTrailAuto(false)
    setSelected(id)
    setDirty(false)
    setFeedingId(null)
    if (feedTimer.current !== null) {
      window.clearTimeout(feedTimer.current)
      feedTimer.current = null
    }
    setReset((k) => k + 1)
    if (isNote(id)) setFoundNotes((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const handleFeed = useCallback((id: AnimalId) => {
    setFeedReq((prev) => ({ seq: (prev?.seq ?? 0) + 1, id }))
    setFeedingId(id)
    const soundKind =
      id === 'pulcini'
        ? 'chicks'
        : id === 'gatti'
          ? 'cats'
          : id === 'eagle'
            ? 'eagle'
            : id === 'cavalli'
              ? 'horses'
              : 'default'
    playFeedSequence(soundKind, 0)
    if (feedTimer.current !== null) window.clearTimeout(feedTimer.current)
    feedTimer.current = window.setTimeout(() => {
      setFeedingId(null)
      feedTimer.current = null
    }, 2100)
  }, [])

  useEffect(() => {
    return () => {
      if (feedTimer.current !== null) window.clearTimeout(feedTimer.current)
    }
  }, [])

  const toggleMode = useCallback(() => {
    setSelected(null)
    setDirty(false)
    setTrailAuto(false)
    setMode((prev) => (prev === 'trail' ? 'overview' : 'trail'))
  }, [])

  const stepTrail = useCallback((delta: number) => {
    setTrailStep((prev) => ({ seq: prev.seq + 1, delta }))
  }, [])

  const cycleMood = useCallback(() => {
    setMood((cur) => moodOrder[(moodOrder.indexOf(cur) + 1) % moodOrder.length])
  }, [])

  const cycleSeason = useCallback(() => {
    setSeason((cur) => seasonOrder[(seasonOrder.indexOf(cur) + 1) % seasonOrder.length])
  }, [])

  const stepFocus = useCallback(
    (by: number) => {
      if (isZone(selected)) {
        const cur = zones.indexOf(selected)
        choose(zones[(cur + by + zones.length) % zones.length])
        return
      }
      if (isHabitat(selected)) {
        const cur = habitats.indexOf(selected)
        choose(habitats[(cur + by + habitats.length) % habitats.length])
        return
      }
      if (isNote(selected)) {
        const cur = beaNoteIds.indexOf(selected)
        choose(beaNoteIds[(cur + by + beaNoteIds.length) % beaNoteIds.length])
        return
      }
      const cur = selected && (isSpecies(selected) || isExtra(selected))
        ? allAnimals.indexOf(selected as AnimalId)
        : by > 0
          ? -1
          : 0
      choose(allAnimals[(cur + by + allAnimals.length) % allAnimals.length])
    },
    [selected, choose],
  )

  useEffect(() => {
    const onWheelStep = (e: Event) => {
      const d = (e as CustomEvent<number>).detail
      if (typeof d === 'number') stepTrail(d)
    }
    window.addEventListener('giardini:wheel-step', onWheelStep)
    return () => window.removeEventListener('giardini:wheel-step', onWheelStep)
  }, [stepTrail])

  useEffect(() => {
    try {
      localStorage.setItem(notesKey, JSON.stringify(foundNotes))
    } catch {
      /* Retain notes for this visit. */
    }
  }, [foundNotes])

  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (mode === 'trail') {
          setMode('overview')
          setTrailAuto(false)
        } else choose(null)
      } else if (mode === 'trail' && e.key === ' ') {
        e.preventDefault()
        setTrailAuto((p) => !p)
      } else if (mode !== 'trail' && e.key === 'ArrowRight') {
        stepFocus(1)
      } else if (mode !== 'trail' && e.key === 'ArrowLeft') {
        stepFocus(-1)
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [mode, choose, stepFocus])

  const mainClass = [
    selected ? 'near' : '',
    mode === 'trail' ? 'trailing' : '',
    mood === 'tramonto' ? 'twilight' : '',
    season === 'inverno' ? 'winter' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <main className={mainClass}>
      {!loaded && <Poster selected={selected} choose={choose} />}
      {supports3D && (
        <div className={'viewport' + (loaded ? ' loaded' : '')}>
          <Suspense fallback={null}>
            <Reserve
              selected={selected}
              mood={mood}
              season={season}
              foundNotes={foundNotes}
              mode={mode}
              trailAuto={trailAuto}
              trailSpeed={speeds[speedIdx]}
              trailStep={trailStep}
              feedRequest={feedReq}
              onTrailStation={setStationIdx}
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
        <button
          type="button"
          className="brand"
          onClick={() => choose(null)}
          title="Vista della riserva"
        >
          <img alt="" src="./simbolo.svg" />
          <div>
            <h1>Giardini di Bea</h1>
            <span>Riserva naturale</span>
          </div>
        </button>
        <div className="tools" role="toolbar" aria-label="Controlli della riserva">
          {supports3D && <SeasonToggle season={season} cycle={cycleSeason} />}
          {supports3D && <MoodToggle mood={mood} cycle={cycleMood} />}
          {supports3D && (
            <button
              type="button"
              className={'tool trail-toggle' + (mode === 'trail' ? ' active' : '')}
              onClick={toggleMode}
              aria-label={mode === 'trail' ? 'Torna alla panoramica' : 'Scendi sul sentiero di ghiaina'}
              aria-pressed={mode === 'trail'}
              title={mode === 'trail' ? 'Torna alla panoramica' : 'Cammina sull’anello di ghiaina'}
            >
              {mode === 'trail' ? <Compass aria-hidden="true" /> : <Footprints aria-hidden="true" />}
              <span>{mode === 'trail' ? 'Panoramica' : 'Sentiero'}</span>
            </button>
          )}
          <Sound />
        </div>
      </header>

      {selected && mode !== 'trail' && (
        <Details
          id={selected}
          choose={choose}
          step={stepFocus}
          onFeed={handleFeed}
          feeding={feedingId === selected}
        />
      )}

      <div className="bottom">
        {mode === 'trail' ? (
          <TrailBar
            stationIdx={stationIdx}
            auto={trailAuto}
            speed={speeds[speedIdx]}
            onStep={stepTrail}
            onToggleAuto={() => setTrailAuto((p) => !p)}
            onCycleSpeed={() => setSpeedIdx((i) => (i + 1) % speeds.length)}
            onExit={() => {
              setMode('overview')
              setTrailAuto(false)
            }}
          />
        ) : (
          !selected &&
          dirty && (
            <button type="button" className="hint" onClick={() => choose(null)}>
              <Compass aria-hidden="true" /> Ricentra la vista
            </button>
          )
        )}
        <Dock selected={selected} choose={choose} />
      </div>

      <Fullscreen />
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
