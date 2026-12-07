'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pause, Play } from 'lucide-react';
import { MOTION_OK } from '@/components/motion/gsap';
import { startRain } from './rain';

export interface RainWord {
  href: string;
  word: string;
}

// Hand-placed so the words fall in an uneven rhythm rather than a diagonal: column (% of
// the width), seconds per fall, and how far into its fall each word starts.
const LANES = [
  [56, 26, -3],
  [64, 21, -14],
  [76, 29, -8],
  [69, 23, -19],
  [88, 25, -1],
  [82, 20, -11],
];

/**
 * The home page's first screen: columns of 0s and 1s fall behind the name, and in a
 * few columns the characters line up into words that link to the inner pages.
 *
 * - The canvas is decorative. The words also sit in a plain menu, which keyboard and
 *   screen-reader users get; the falling copies are hidden from both.
 * - A falling word stops while the pointer is on it, and the pause button stops
 *   everything (WCAG 2.2.2). Clicking a word clears the rain, then opens its page.
 * - Reduced motion: one still frame, with the words resting in place. The canvas
 *   sleeps when the hero is off screen or the tab is hidden.
 */
export function CodeRain({ words, children }: { words: RainWord[]; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paused = useRef(false);
  const [isPaused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => startRain(canvas.current!, root.current!, () => paused.current), []);

  const togglePause = () => {
    paused.current = !paused.current;
    setPaused(paused.current);
  };

  const open = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new tab etc.
    if (!window.matchMedia(MOTION_OK).matches) return;
    e.preventDefault();
    setLeaving(href);
    window.setTimeout(() => router.push(href), 450);
  };

  return (
    <section
      ref={root}
      aria-labelledby="home-title"
      className="rain"
      data-paused={isPaused || undefined}
      data-leaving={leaving ? '' : undefined}
    >
      <canvas ref={canvas} aria-hidden className="rain-canvas" />
      <div aria-hidden className="rain-words">
        {words.map((w, i) => (
          <a
            key={w.href}
            href={w.href}
            tabIndex={-1}
            onClick={(e) => open(e, w.href)}
            className="rain-word"
            data-chosen={leaving === w.href || undefined}
            style={
              {
                '--i': i,
                '--x': `${LANES[i % LANES.length][0]}%`,
                '--dur': `${LANES[i % LANES.length][1]}s`,
                '--del': `${LANES[i % LANES.length][2]}s`,
              } as React.CSSProperties
            }
          >
            {w.word}
          </a>
        ))}
      </div>
      <div className="rain-copy">
        {children}
        <nav aria-label="Explore" className="mt-10">
          <ul className="flex max-w-lg flex-wrap gap-x-5 gap-y-2 text-base">
            {words.map((w) => (
              <li key={w.href}>
                <Link
                  href={w.href}
                  className="font-medium text-ink-700 underline decoration-ink-300 underline-offset-4 hover:text-brand-700 hover:decoration-brand-500 dark:text-ink-200 dark:decoration-ink-600 dark:hover:text-brand-300"
                >
                  {w.word}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <button
        type="button"
        onClick={togglePause}
        aria-pressed={isPaused}
        className="rain-pause motion-only"
      >
        {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        <span className="sr-only">Pause the falling code</span>
      </button>
    </section>
  );
}
