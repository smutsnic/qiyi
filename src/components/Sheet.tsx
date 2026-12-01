import { useEffect, type ReactNode } from 'react';
import { Art } from './Art';

export function Sheet({ onClose, color, art, title, kicker, children }: { onClose: () => void; color: string; art: Parameters<typeof Art>[0]['kind']; title: string; kicker?: string; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-hero">
          <Art kind={art} color={color} />
          <button className="x" onClick={onClose} aria-label="Close">×</button>
          {kicker && <span className="small" style={{ color: 'rgba(255,255,255,.9)', fontWeight: 600 }}>{kicker}</span>}
          <h2 style={{ fontSize: 30 }}>{title}</h2>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function Chips<T extends string | number>({ items, value, onChange, label }: { items: { v: T; t: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="chips">
      {items.map((i) => (
        <button key={String(i.v)} className="chip" aria-pressed={i.v === value} onClick={() => onChange(i.v)}>
          {i.t}
        </button>
      ))}
    </div>
  );
}
