'use client';

import { useRef, useState } from 'react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

const CHARS = '01';
const noise = (t: string) => t.replace(/\S/g, () => (Math.random() < 0.5 ? '0' : '1'));

/**
 * Shows its text as 0s and 1s on arrival, then decrypts it into the real values
 * (GSAP ScrambleText), by itself after a moment. Used for page titles.
 * Only leaf elements (no child elements) are scrambled, so links and markup survive.
 * Reduced motion and no-JS: the plain text.
 */
export function Decrypt({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  useGSAP(
    () => {
      const leaves = Array.from(root.current!.querySelectorAll<HTMLElement>('*')).filter(
        (n) => n.childElementCount === 0 && n.textContent?.trim(),
      );
      const plain = leaves.map((n) => n.textContent!);
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        leaves.forEach((n, i) => (n.textContent = noise(plain[i])));
        setBusy(true);
        const tl = gsap.timeline({ delay: 0.4, onComplete: () => setBusy(false) });
        leaves.forEach((n, i) =>
          tl.to(
            n,
            { duration: 1.1, scrambleText: { text: plain[i], chars: CHARS, speed: 0.4 } },
            i * 0.06,
          ),
        );
        return () => {
          tl.kill();
          leaves.forEach((n, i) => (n.textContent = plain[i]));
          setBusy(false);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-busy={busy} data-no-cipher>
      {children}
    </div>
  );
}
