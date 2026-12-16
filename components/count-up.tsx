'use client';

import { useRef } from 'react';
import { MOTION_OK, belowFold, gsap, useGSAP } from '@/components/motion/gsap';

/** Renders the final number on the server; counts up to it once when scrolled into view. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const el = ref.current!;
      if (!belowFold(el)) return;
      const n = { v: 0 };
      el.textContent = '0';
      gsap.to(n, {
        v: value,
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = Math.round(n.v).toLocaleString('en-GB');
        },
      });
      // matchMedia revert (unmount / preference change) restores the real number.
      return () => {
        el.textContent = value.toLocaleString('en-GB');
      };
    });
  });

  // Screen readers get the real number; the animated digits are visual only.
  return (
    <span className={className}>
      <span className="sr-only">{value.toLocaleString('en-GB')}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {value.toLocaleString('en-GB')}
      </span>
    </span>
  );
}
