import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

let open = 0;

/** Renders above the app and makes everything behind it inert for keyboards and screen readers. */
export function Layer({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.getElementById('root');
    open++;
    root?.setAttribute('inert', '');
    return () => {
      open--;
      if (open === 0) root?.removeAttribute('inert');
    };
  }, []);
  return createPortal(children, document.body);
}
