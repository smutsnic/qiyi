const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const Icon = {
  today: () => (
    <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="11" r="4" /><path d="M12 3v1.5M5.6 5.6l1 1M3 11h1.5M19.5 11H21M17.4 6.6l1-1M3 18c3-2 6-2 9 0s6 2 9 0" /></svg>
  ),
  breathe: () => (
    <svg viewBox="0 0 24 24" {...P}><path d="M3 9c2.5-2 4.5-2 7 0s4.5 2 7 0 3-1.5 4-1M3 14c2.5-2 4.5-2 7 0s4.5 2 7 0 3-1.5 4-1M3 19c2.5-2 4.5-2 7 0" /></svg>
  ),
  move: () => (
    <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="4.5" r="2" /><path d="M12 7.5v7M12 9.5 6.5 6M12 9.5l5.5-3.5M12 14.5 8.5 21M12 14.5l3.5 6.5" /></svg>
  ),
  hold: () => (
    <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
  ),
  sit: () => (
    <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="5.5" r="2.2" /><path d="M12 9v4M7 12.5l5 1.5 5-1.5M4.5 19.5c2-2 4.5-3 7.5-3s5.5 1 7.5 3" /></svg>
  ),
  library: () => (
    <svg viewBox="0 0 24 24" {...P}><path d="M5 4h4v16H5zM10 4h4v16h-4zM15.5 4.5l3.5 1-3.8 14.5-3.4-.9" /></svg>
  ),
  me: () => (
    <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" /></svg>
  ),
  play: () => (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
  ),
  pause: () => (
    <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
  ),
  check: () => (
    <svg viewBox="0 0 24 24" {...P} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  ),
  flame: () => (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.6 3-1.8 4.6-3.3 6.6C7.4 10.8 6.5 12.6 6.5 15a5.5 5.5 0 0 0 11 0c0-2.4-1.1-4.3-2.3-5.6-.3 1.4-1 2.4-2 2.9.4-3.5-.2-7.2-1.2-9.8Z" /></svg>
  ),
  eye: () => (
    <svg viewBox="0 0 24 24" {...P}><path d="M3 12s3.5-5.5 9-5.5S21 12 21 12M5.5 15l-1.5 2M9.5 16.8 9 19M14.5 16.8l.5 2.2M18.5 15l1.5 2" /></svg>
  ),
};
