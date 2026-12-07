'use client';

import { useRef, useState } from 'react';
import { LockOpen } from 'lucide-react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

const CHARS = '01';
const noise = (t: string) => t.replace(/\S/g, () => (Math.random() < 0.5 ? '0' : '1'));

/**
 * Shows its text as 0s and 1s on arrival, then decrypts it into the real values
 * (GSAP ScrambleText). It decrypts by itself after a moment; the optional button replays it.
 * Only leaf elements (no child elements) are scrambled, so links and markup survive.
 * Reduced motion and no-JS: the plain text, no button.
 */
export function Decrypt({
  children,
  replay = true,
}: {
  children: React.ReactNode;
  /** Show the "Decrypt again" button. */
  replay?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const run = useRef<() => void>(() => {});

  useGSAP(
    () => {
      const leaves = Array.from(root.current!.querySelectorAll<HTMLElement>('*')).filter(
        (n) => n.childElementCount === 0 && n.textContent?.trim(),
      );
      const plain = leaves.map((n) => n.textContent!);
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        let tl: gsap.core.Timeline | null = null;
        run.current = () => {
          tl?.kill();
          leaves.forEach((n, i) => (n.textContent = noise(plain[i])));
          setBusy(true);
          tl = gsap.timeline({ delay: 0.4, onComplete: () => setBusy(false) });
          leaves.forEach((n, i) =>
            tl!.to(
              n,
              { duration: 1.1, scrambleText: { text: plain[i], chars: CHARS, speed: 0.4 } },
              i * 0.06,
            ),
          );
        };
        run.current();
        return () => {
          tl?.kill();
          leaves.forEach((n, i) => (n.textContent = plain[i]));
          setBusy(false);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div>
      <div ref={root} aria-busy={busy}>
        {children}
      </div>
      {replay && (
        <button
          type="button"
          onClick={() => run.current()}
          disabled={busy}
          className="motion-only mt-3 inline-flex items-center gap-2 rounded-full border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:border-brand-500 hover:text-brand-700 disabled:opacity-60 dark:border-ink-700 dark:text-ink-200 dark:hover:text-brand-300"
        >
          <LockOpen className="h-4 w-4" aria-hidden /> {busy ? 'Decrypting…' : 'Decrypt again'}
        </button>
      )}
    </div>
  );
}
