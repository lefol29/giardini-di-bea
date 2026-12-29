import { useState } from 'react';
import type { HabitatInfo } from '../data/habitats';
import { AnimalIcon } from './AnimalIcons';

interface HabitatCardProps {
  habitat: HabitatInfo;
  onGreet: () => void;
  onBackToOverview: () => void;
}

/**
 * Compact, collapsible field-guide sheet shown only during close-up animal views.
 */
export function HabitatCard({ habitat, onGreet, onBackToOverview }: HabitatCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  if (habitat.id === 'panoramica') return null;

  return (
    <aside
      className={`habitat-card ${collapsed ? 'is-collapsed' : ''}`}
      style={{ '--habitat-accent': habitat.accent } as React.CSSProperties}
      aria-label={`Scheda di ${habitat.zoneTitle}`}
    >
      <div className="habitat-card-header">
        <div className="habitat-card-heading">
          <span className="habitat-badge-icon">
            <AnimalIcon id={habitat.id} className="badge-svg" />
          </span>
          <div className="habitat-titles">
            <span className="habitat-tag">{habitat.habitatTag}</span>
            <h2 className="habitat-title">{habitat.zoneTitle}</h2>
            {habitat.scientificName && (
              <span className="habitat-scientific">{habitat.scientificName}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          id="toggle-card-collapse-btn"
          className="card-collapse-btn"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Espandi scheda animale' : 'Riduci scheda animale'}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease' }}
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {!collapsed && (
        <div className="habitat-card-body">
          <p className="habitat-desc">{habitat.description}</p>

          <details className="habitat-fact">
            <summary>Curiosità naturalistica</summary>
            <p>{habitat.funFact}</p>
          </details>

          <div className="habitat-card-actions">
            <button
              type="button"
              id="greet-animal-btn"
              className="btn-primary"
              onClick={onGreet}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5 14.4 8l5.9.5-4.5 3.8 1.4 5.8L12 15l-5.2 3.1 1.4-5.8-4.5-3.8L9.6 8 12 2.5Z" />
              </svg>
              Saluta {habitat.label.toLowerCase()}
            </button>
            <button
              type="button"
              id="back-overview-btn"
              className="btn-secondary"
              onClick={onBackToOverview}
            >
              Panoramica
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
