import { Suspense, useCallback, useEffect, useState } from 'react';
import { HABITATS, HABITAT_MAP, type HabitatId, type TimeOfDay } from './data/habitats';
import { ReserveScene } from './scene/ReserveScene';
import { TopBar } from './components/TopBar';
import { HabitatCard } from './components/HabitatCard';
import { BottomDock } from './components/BottomDock';
import { natureAudio } from './utils/ambientAudio';

const TIME_ORDER: TimeOfDay[] = ['mattina', 'pomeriggio', 'tramonto'];

export function App() {
  const [activeHabitat, setActiveHabitat] = useState<HabitatId>('panoramica');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('mattina');
  const [soundOn, setSoundOn] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [greetState, setGreetState] = useState<{ habitat: HabitatId; tick: number }>({
    habitat: 'panoramica',
    tick: 0,
  });

  const handleSelectHabitat = useCallback((id: HabitatId) => {
    setHasInteracted(true);
    setActiveHabitat((prev) => {
      if (prev === id && id !== 'panoramica') {
        // Re-selecting the active animal triggers a joyful greeting reaction!
        setGreetState((g) => ({ habitat: id, tick: g.tick + 1 }));
        natureAudio.playGreetingChime();
      } else if (id !== 'panoramica') {
        setGreetState((g) => ({ habitat: id, tick: g.tick + 1 }));
      }
      return id;
    });
  }, []);

  const handleGreet = useCallback(() => {
    if (activeHabitat === 'panoramica') return;
    setGreetState((g) => ({ habitat: activeHabitat, tick: g.tick + 1 }));
    natureAudio.playGreetingChime();
  }, [activeHabitat]);

  const handleCycleTime = useCallback(() => {
    setTimeOfDay((cur) => {
      const idx = TIME_ORDER.indexOf(cur);
      return TIME_ORDER[(idx + 1) % TIME_ORDER.length];
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    const active = natureAudio.toggle();
    setSoundOn(active);
  }, []);

  // Keyboard navigation for desktop accessibility (ArrowLeft, ArrowRight, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setActiveHabitat('panoramica');
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const curIdx = HABITATS.findIndex((h) => h.id === activeHabitat);
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const next = HABITATS[(curIdx + delta + HABITATS.length) % HABITATS.length];
        handleSelectHabitat(next.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeHabitat, handleSelectHabitat]);

  // Stop Web Audio cleanly on unmount
  useEffect(() => {
    return () => natureAudio.stop();
  }, []);

  const activeInfo = HABITAT_MAP[activeHabitat];

  return (
    <main className="app-shell" data-time={timeOfDay}>
      <div className="canvas-stage" aria-label="Scena 3D interattiva dei Giardini di Bea">
        <Suspense
          fallback={
            <div className="scene-loader" role="status" aria-live="polite">
              <div className="loader-leaf" aria-hidden="true" />
              <p>Preparando i Giardini di Bea…</p>
            </div>
          }
        >
          <ReserveScene
            activeHabitat={activeHabitat}
            timeOfDay={timeOfDay}
            greetState={greetState}
            onSelectHabitat={handleSelectHabitat}
            onUserInteract={() => setHasInteracted(true)}
          />
        </Suspense>
      </div>

      <TopBar
        timeOfDay={timeOfDay}
        soundOn={soundOn}
        onCycleTime={handleCycleTime}
        onToggleSound={handleToggleSound}
        onResetOverview={() => setActiveHabitat('panoramica')}
      />

      {activeHabitat === 'panoramica' && !hasInteracted && (
        <div className="gesture-hint" role="status">
          <span>Trascina per esplorare · Scegli un animale qui sotto</span>
        </div>
      )}

      <HabitatCard
        habitat={activeInfo}
        onGreet={handleGreet}
        onBackToOverview={() => setActiveHabitat('panoramica')}
      />

      <BottomDock activeHabitat={activeHabitat} onSelect={handleSelectHabitat} />
    </main>
  );
}
