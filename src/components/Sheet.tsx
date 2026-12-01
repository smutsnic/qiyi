import { useEffect, useRef, type ReactNode } from 'react';
import { Layer } from './Layer';
import { Art } from './Art';

export function Sheet({ onClose, color, art, title, kicker, children }: { onClose: () => void; color: string; art: Parameters<typeof Art>[0]['kind']; title: string; kicker?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, a[href], textarea, summary')];
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
      back?.focus?.();
    };
  }, [onClose]);
  return (
    <Layer>
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-hero">
          <Art kind={art} color={color} />
          <button className="x" onClick={onClose} aria-label="Close">×</button>
          {kicker && <span className="small" style={{ color: 'rgba(255,255,255,.9)', fontWeight: 600 }}>{kicker}</span>}
          <h2 style={{ fontSize: 30 }}>{title}</h2>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
    </Layer>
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
