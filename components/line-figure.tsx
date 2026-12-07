'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/components/motion/gsap';
import {
  FIGURES,
  LineSvg,
  between,
  flat,
  type FigureName,
  type Frame,
} from '@/components/story/line-figures';

/**
 * An inner page's line figure, in the home page's style: it builds itself up from flat
 * plates when it comes into view, turns a little towards the pointer, and its lit plate
 * breathes. Reduced motion: drawn complete and still. Decorative (aria-hidden).
 */
export function LineFigure({ name, spread = 0 }: { name: FigureName; spread?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const state = useRef({ s: 0 });
  const list = [flat(FIGURES[name]), FIGURES[name]];

  useEffect(() => {
    const st = state.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      st.s = 1;
      return;
    }
    let tween: gsap.core.Tween | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || tween) return;
        tween = gsap.to(st, { s: 1, duration: 1.6, ease: 'power2.out', delay: 0.15 });
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(host.current!);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, []);

  const frame = (): Frame => ({ figure: between(list, state.current.s), fade: 1, spread });

  return (
    <div ref={host} aria-hidden className="line-figure">
      <LineSvg frame={frame} />
    </div>
  );
}
