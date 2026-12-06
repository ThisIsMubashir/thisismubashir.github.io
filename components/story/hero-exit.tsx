'use client';

import { useRef } from 'react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

/**
 * Prologue → chapter one. As the reader scrolls away, the hero recedes (drifts up,
 * shrinks slightly, fades) so the first chapter reads as the next scene, not the
 * next block. Scrubbed, so it reverses exactly when scrolling back.
 */
export function HeroExit({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.to(ref.current!.firstElementChild, {
          yPercent: -12,
          scale: 0.94,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom 15%', scrub: 0.6 },
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      <div className="origin-top will-change-transform">{children}</div>
    </div>
  );
}
