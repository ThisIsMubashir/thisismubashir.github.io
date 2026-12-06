'use client';

import { useRef } from 'react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

/**
 * Epilogue. A dark panel opens out from a rounded card to full bleed as it scrolls
 * in, so the page ends on one clear scene and one call to action. clip-path only,
 * so layout never shifts; the panel is fully open for reduced motion and no-JS.
 */
export function ClosingScene({ children, id }: { children: React.ReactNode; id: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(
          ref.current,
          { clipPath: 'inset(6% 8% round 2rem)' },
          {
            clipPath: 'inset(0% 0% round 0rem)',
            ease: 'none',
            scrollTrigger: { trigger: ref.current, start: 'top 95%', end: 'top 30%', scrub: 0.6 },
          },
        );
        gsap.from(ref.current!.querySelectorAll('[data-rise]'), {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: 'top 55%', once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-heading`} className="full-bleed closing">
      {children}
    </section>
  );
}
