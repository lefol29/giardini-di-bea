import { useEffect, useRef } from 'react';
import { HABITATS, type HabitatId } from '../data/habitats';
import { AnimalIcon } from './AnimalIcons';

interface BottomDockProps {
  activeHabitat: HabitatId;
  onSelect: (id: HabitatId) => void;
}

/**
 * Tactile floating bottom navigation dock for exploring the overview
 * and gliding smoothly into close-up views of each animal habitat.
 */
export function BottomDock({ activeHabitat, onSelect }: BottomDockProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Smoothly keep the selected pill visible inside the horizontal scroller on narrow mobile screens
  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[aria-current="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeHabitat]);

  const currentIndex = HABITATS.findIndex((h) => h.id === activeHabitat);

  const goStep = (delta: number) => {
    const nextIdx = (currentIndex + delta + HABITATS.length) % HABITATS.length;
    onSelect(HABITATS[nextIdx].id);
  };

  return (
    <nav className="bottom-dock-wrap" aria-label="Navigazione habitat della riserva">
      <div className="bottom-dock">
        <button
          type="button"
          id="dock-prev-btn"
          className="dock-step-btn"
          onClick={() => goStep(-1)}
          aria-label="Habitat precedente"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div
          ref={listRef}
          className="dock-scroll"
          role="region"
          aria-label="Elenco animali dei Giardini di Bea"
          tabIndex={0}
        >
          {HABITATS.map((item) => {
            const isActive = item.id === activeHabitat;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-habitat-${item.id}`}
                className={`dock-item ${isActive ? 'is-active' : ''}`}
                style={{ '--item-accent': item.accent } as React.CSSProperties}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onSelect(item.id)}
              >
                <span className="dock-icon-ring">
                  <AnimalIcon id={item.id} className="dock-icon-svg" />
                </span>
                <span className="dock-label">{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          id="dock-next-btn"
          className="dock-step-btn"
          onClick={() => goStep(1)}
          aria-label="Prossimo habitat"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
