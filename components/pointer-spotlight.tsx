'use client';

import { useEffect } from 'react';

/**
 * Feeds the pointer position to the card under it as --mx/--my, which
 * `.surface-hover::before` in globals.css turns into a soft spotlight.
 * One delegated listener for the whole site; mouse/trackpad only.
 */
export function PointerSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      const card = (last?.target as Element | null)?.closest<HTMLElement>('.surface-hover');
      if (!card || !last) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${last.clientX - r.left}px`);
      card.style.setProperty('--my', `${last.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
