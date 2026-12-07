'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pause, Play } from 'lucide-react';
import { MOTION_OK } from '@/components/motion/gsap';

export interface RainWord {
  href: string;
  word: string;
}

const CELL = 18; // px between columns and between characters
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
const FPS = 30;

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

  useEffect(() => {
    const el = root.current!;
    const c = canvas.current!;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const still = !window.matchMedia(MOTION_OK).matches;

    let cols: { y: number; speed: number; len: number; chars: string[] }[] = [];
    let w = 0;
    let h = 0;
    let color = '';
    const bit = () => (Math.random() < 0.5 ? '0' : '1');

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = c.clientWidth; // the canvas bleeds to the window edges, wider than the section
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `500 ${CELL - 4}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';
      const rows = Math.ceil(h / CELL);
      cols = Array.from({ length: Math.ceil(w / CELL) }, () => {
        const len = 6 + Math.floor(Math.random() * 16);
        return {
          y: Math.random() * (rows + len) - len,
          speed: 0.12 + Math.random() * 0.25, // rows per frame
          len,
          chars: Array.from({ length: len }, bit),
        };
      });
      color = getComputedStyle(el).getPropertyValue('--rain').trim() || '46 63 225';
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      cols.forEach((col, i) => {
        for (let k = 0; k < col.len; k++) {
          const row = Math.floor(col.y) - k;
          if (row < 0 || row * CELL > h) continue;
          // brightest at the head, fading up the tail
          const a = k === 0 ? 0.55 : 0.32 * (1 - k / col.len);
          ctx.fillStyle = `rgb(${color} / ${a})`;
          ctx.fillText(col.chars[k], i * CELL + CELL / 2, row * CELL + CELL);
        }
      });
    };

    const step = () => {
      const rows = h / CELL;
      cols.forEach((col) => {
        col.y += col.speed;
        if (Math.random() < 0.04) col.chars[Math.floor(Math.random() * col.len)] = bit();
        if (col.y - col.len > rows) {
          col.y = -Math.random() * 10;
          col.speed = 0.12 + Math.random() * 0.25;
        }
      });
    };

    size();
    draw();
    const redraw = () => {
      size();
      draw();
    };
    const ro = new ResizeObserver(redraw);
    ro.observe(el);
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (still) {
      return () => {
        ro.disconnect();
        theme.disconnect();
      };
    }

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || paused.current || document.hidden || t - last < 1000 / FPS) return;
      last = t;
      step();
      draw();
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      theme.disconnect();
    };
  }, []);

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
