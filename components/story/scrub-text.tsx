'use client';

import { useRef } from 'react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

/**
 * A statement that "writes itself" as it is read: words go from faint to full ink,
 * tied to scroll position. Words are plain inline spans, so screen readers and
 * copy-paste see one normal sentence. Reduced motion: full ink from the start.
 */
export function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(
          ref.current!.querySelectorAll('[data-w]'),
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 80%',
              end: 'bottom 40%',
              scrub: 0.5,
            },
          },
        );
      });
    },
    { scope: ref },
  );

  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} data-w>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
