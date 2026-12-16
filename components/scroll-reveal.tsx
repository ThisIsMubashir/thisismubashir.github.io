'use client';

import { useRef } from 'react';
import { MOTION_OK, ScrollTrigger, belowFold, gsap, useGSAP } from '@/components/motion/gsap';

/**
 * Children rise and fade in, staggered, the first time they scroll into view.
 *
 * - Server HTML is fully visible, so no-JS and reduced-motion users see everything.
 * - Only children that start below the fold are hidden, so nothing on screen flashes.
 * - Opacity (not visibility) is used, so hidden items stay focusable; focusing one
 *   scrolls it into view, which triggers its reveal.
 */
export function ScrollReveal({
  children,
  className,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  as?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>(ref.current!.children).filter(belowFold);
        if (!items.length) return;
        gsap.set(items, { opacity: 0, y: 12 });
        ScrollTrigger.batch(items, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'expo.out',
              // Gaps shrink down the group and the whole wave stays under 250ms.
              stagger: { amount: Math.min(0.24, (batch.length - 1) * 0.06), ease: 'power2.out' },
              clearProps: 'transform',
            }),
        });
        // Filters, late images and <details> move items after the triggers were measured.
        let t = 0;
        const ro = new ResizeObserver(() => {
          clearTimeout(t);
          t = window.setTimeout(() => ScrollTrigger.refresh(), 150);
        });
        ro.observe(ref.current!);
        return () => {
          clearTimeout(t);
          ro.disconnect();
        };
      });
    },
    { scope: ref },
  );

  const Tag = as as React.ElementType;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
