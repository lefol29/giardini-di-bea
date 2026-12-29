import type { HabitatId } from '../data/habitats';

interface IconProps {
  id: HabitatId;
  className?: string;
}

/**
 * Custom geometric/organic SVG animal badges tailored to Giardini di Bea.
 */
export function AnimalIcon({ id, className }: IconProps) {
  switch (id) {
    case 'panoramica':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M5 22c4-5 9-7 11-7s7 2 11 7c-3 3-7 4-11 4s-8-1-11-4z" fill="#68b35d" />
          <path d="M11 20l5-12 5 12H11z" fill="#2f6f4e" />
          <path d="M14 14l2-6 2 6h-4z" fill="#4f9960" />
          <circle cx="24" cy="9" r="3" fill="#f7c948" />
        </svg>
      );
    case 'castori':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="9.5" cy="11" r="3" fill="#6f4124" />
          <circle cx="22.5" cy="11" r="3" fill="#6f4124" />
          <ellipse cx="16" cy="17" rx="9" ry="8" fill="#9c5a32" />
          <ellipse cx="13" cy="19.5" rx="3.2" ry="2.4" fill="#d9b086" />
          <ellipse cx="19" cy="19.5" rx="3.2" ry="2.4" fill="#d9b086" />
          <rect x="13.8" y="20.8" width="2" height="3.2" rx="0.6" fill="#fff9ec" />
          <rect x="16.2" y="20.8" width="2" height="3.2" rx="0.6" fill="#fff9ec" />
          <ellipse cx="16" cy="17.5" rx="2.3" ry="1.6" fill="#2b1e1a" />
          <circle cx="12.5" cy="14.5" r="1.4" fill="#1b1412" />
          <circle cx="19.5" cy="14.5" r="1.4" fill="#1b1412" />
        </svg>
      );
    case 'api':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="12" cy="11" rx="4.5" ry="3" transform="rotate(-24 12 11)" fill="#dff4ff" stroke="#8dc2dc" strokeWidth="1" />
          <ellipse cx="20" cy="11" rx="4.5" ry="3" transform="rotate(24 20 11)" fill="#dff4ff" stroke="#8dc2dc" strokeWidth="1" />
          <ellipse cx="16" cy="19" rx="8.5" ry="6.2" fill="#f7c42d" />
          <path d="M13 13.3v11.4M17.5 13v12" stroke="#2f2118" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="21.2" cy="17.8" r="1.25" fill="#1a1412" />
          <circle cx="21.6" cy="20.2" r="1.1" fill="#f28c8c" opacity="0.85" />
        </svg>
      );
    case 'scoiattoli':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M9 23c-3-4-2-12 3-14 2.5-1 4.2.5 3.6 3-.6 2.5-2.5 3.5-2.2 6.8" fill="none" stroke="#e07434" strokeWidth="4.6" strokeLinecap="round" />
          <ellipse cx="18" cy="20.5" rx="5.5" ry="5.5" fill="#cf6229" />
          <circle cx="20.5" cy="13.5" r="4.5" fill="#d96b2c" />
          <polygon points="18,9.5 19.6,5.8 21.8,9.6" fill="#bd511c" />
          <circle cx="22.2" cy="12.8" r="1.2" fill="#1a1311" />
          <circle cx="25.2" cy="14" r="1.1" fill="#2c1d18" />
        </svg>
      );
    case 'orsi':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="9.2" cy="10.2" r="3.6" fill="#7a4b2c" />
          <circle cx="9.2" cy="10.2" r="1.8" fill="#d6b08a" />
          <circle cx="22.8" cy="10.2" r="3.6" fill="#7a4b2c" />
          <circle cx="22.8" cy="10.2" r="1.8" fill="#d6b08a" />
          <circle cx="16" cy="17.5" r="8.6" fill="#825132" />
          <ellipse cx="16" cy="20.2" rx="4.2" ry="3.2" fill="#dab38b" />
          <ellipse cx="16" cy="18.8" rx="2.1" ry="1.4" fill="#261c19" />
          <circle cx="12.4" cy="15.2" r="1.35" fill="#1b1513" />
          <circle cx="19.6" cy="15.2" r="1.35" fill="#1b1513" />
        </svg>
      );
    case 'pesci':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <polygon points="5,11 12,16 5,21 7.2,16" fill="#ffcf5c" />
          <path d="M10 16c2.5-5 8-6.5 14-3 1.5.9 2.6 2 3 3-.4 1-1.5 2.1-3 3-6 3.5-11.5 2-14-3z" fill="#ff8438" />
          <path d="M15.5 11.4c2-2.6 5-2.6 6.2-.5" fill="#ffd166" />
          <circle cx="22.5" cy="15.2" r="1.35" fill="#191616" />
          <circle cx="22.9" cy="14.8" r="0.45" fill="#ffffff" />
        </svg>
      );
    case 'rane':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="11" cy="12" r="3.6" fill="#5bc44d" />
          <circle cx="21" cy="12" r="3.6" fill="#5bc44d" />
          <circle cx="11" cy="11.8" r="1.7" fill="#171717" />
          <circle cx="21" cy="11.8" r="1.7" fill="#171717" />
          <circle cx="11.5" cy="11.2" r="0.6" fill="#ffffff" />
          <circle cx="21.5" cy="11.2" r="0.6" fill="#ffffff" />
          <ellipse cx="16" cy="19" rx="9" ry="6.5" fill="#5bc44d" />
          <ellipse cx="16" cy="21.2" rx="5.5" ry="3.2" fill="#e5f4b3" />
          <circle cx="10.2" cy="18.6" r="1.4" fill="#f39393" opacity="0.85" />
          <circle cx="21.8" cy="18.6" r="1.4" fill="#f39393" opacity="0.85" />
          <path d="M13 18.8c1.5 1.3 4.5 1.3 6 0" stroke="#2c6629" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}
