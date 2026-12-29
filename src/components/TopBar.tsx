import { useState } from 'react';
import { ATMOSPHERE_PRESETS, type TimeOfDay } from '../data/habitats';

interface TopBarProps {
  timeOfDay: TimeOfDay;
  soundOn: boolean;
  onCycleTime: () => void;
  onToggleSound: () => void;
  onResetOverview: () => void;
}

export function TopBar({
  timeOfDay,
  soundOn,
  onCycleTime,
  onToggleSound,
  onResetOverview,
}: TopBarProps) {
  const [fallbackHelpOpen, setFallbackHelpOpen] = useState(false);
  const preset = ATMOSPHERE_PRESETS[timeOfDay];
  const supportsPopover =
    typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  return (
    <header className="top-bar" aria-label="Intestazione Giardini di Bea">
      <button
        type="button"
        id="brand-home-btn"
        className="brand-pill"
        onClick={onResetOverview}
        aria-label="Giardini di Bea — Torna alla panoramica della riserva"
      >
        <span className="brand-emblem" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="22" height="22">
            <path
              d="M7 24c1.5-10 9.5-17 19-17-1.2 10.5-8 18-17 18-.7 0-1.4-.1-2-.2z"
              fill="#a8e6a3"
            />
            <path
              d="M7 24c4-4.5 9.5-9.5 16-13.5"
              stroke="#24573d"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </span>
        <span className="brand-text">
          <h1 className="brand-title">Giardini di Bea</h1>
          <span className="brand-subtitle">Riserva Naturale 3D</span>
        </span>
      </button>

      <div className="top-actions" role="toolbar" aria-label="Controlli atmosfera e audio">
        <button
          type="button"
          id="cycle-atmosphere-btn"
          className="action-pill"
          onClick={onCycleTime}
          aria-label={`Luce attuale: ${preset.label}. Tocca per cambiare momento della giornata`}
          title={`Momento del giorno: ${preset.label}`}
        >
          <span className="action-icon" aria-hidden="true">
            {timeOfDay === 'mattina' && (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.22" />
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
              </svg>
            )}
            {timeOfDay === 'pomeriggio' && (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 10a4 4 0 0 0-4 4h8a4 4 0 0 0-4-4Z" fill="currentColor" opacity="0.25" />
                <path d="M3 18h18M5 14h14M12 4v3M5.6 7.6l2.1 2.1M18.4 7.6l-2.1 2.1" />
              </svg>
            )}
            {timeOfDay === 'tramonto' && (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="currentColor" opacity="0.22" />
                <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
              </svg>
            )}
          </span>
          <span className="action-label">{preset.label}</span>
        </button>

        <button
          type="button"
          id="toggle-audio-btn"
          className={`action-pill ${soundOn ? 'is-active' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Disattiva suoni della natura' : 'Attiva suoni della natura'}
          title="Suoni della natura"
        >
          <span className="action-icon" aria-hidden="true">
            {soundOn ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 6a9 9 0 0 1 0 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="m22 9-6 6M16 9l6 6" />
              </svg>
            )}
          </span>
          <span className="action-label">{soundOn ? 'Audio' : 'Muto'}</span>
        </button>

        <button
          type="button"
          id="guide-help-btn"
          className="action-pill icon-only"
          {...(supportsPopover
            ? ({ popovertarget: 'reserve-guide-popover' } as Record<string, string>)
            : { onClick: () => setFallbackHelpOpen((v) => !v) })}
          aria-label="Come esplorare i Giardini di Bea"
          title="Guida all’esplorazione"
        >
          <span className="action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 16v-4.2" />
              <circle cx="12" cy="8.2" r="0.8" fill="currentColor" stroke="none" />
            </svg>
          </span>
        </button>
      </div>

      {/* On-demand exploration guide using native Popover API with safe fallback */}
      <div
        id="reserve-guide-popover"
        {...(supportsPopover ? ({ popover: 'auto' } as Record<string, string>) : {})}
        className={`guide-popover ${!supportsPopover && fallbackHelpOpen ? 'is-fallback-open' : ''}`}
        role="region"
        aria-label="Guida all'esplorazione"
      >
        <div className="guide-header">
          <h2>Benvenuto nei Giardini di Bea</h2>
          {!supportsPopover && (
            <button
              type="button"
              className="guide-close-btn"
              onClick={() => setFallbackHelpOpen(false)}
              aria-label="Chiudi guida"
            >
              ✕
            </button>
          )}
        </div>
        <ul className="guide-list">
          <li>
            <strong>Ruota e avvicinati:</strong> trascina con un dito (o mouse) per ruotare l’isola e pizzica per fare zoom.
          </li>
          <li>
            <strong>Primo piano immediato:</strong> tocca un animale nella barra in basso o direttamente nella scena 3D.
          </li>
          <li>
            <strong>Saluta gli animali:</strong> premi <em>Saluta</em> o ritocca l’animale per vederlo reagire.
          </li>
          <li>
            <strong>Tastiera:</strong> usa le frecce <code>←</code> <code>→</code> per cambiare habitat e <code>Esc</code> per la panoramica.
          </li>
        </ul>
      </div>
    </header>
  );
}
