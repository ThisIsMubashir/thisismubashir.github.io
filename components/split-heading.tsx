'use client';

import { useRef } from 'react';
import { MOTION_OK, SplitText, belowFold, gsap, useGSAP } from '@/components/motion/gsap';

/**
 * A heading whose words rise out of a line mask when it scrolls into view.
 * SplitText keeps an aria-label with the full text, so screen readers read it once.
 */
export function SplitHeading({
  as = 'h2',
  id,
  className,
  children,
}: {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  children: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const el = ref.current!;
        if (!belowFold(el)) return;
        SplitText.create(el, {
          type: 'lines,words',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 110,
              duration: 1.1,
              ease: 'expo.out',
              stagger: 0.05,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }),
        });
      });
    },
    { scope: ref },
  );

  const Tag = as;
  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
