'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { startRain } from '@/components/story/rain';

/**
 * Faint falling 0s and 1s behind every page, fixed to the viewport so the rain runs from
 * the top of the page to the end of it. It fades out behind the centre column so text
 * stays easy to read. A small button pauses it (WCAG 2.2.2); reduced motion gets one
 * still frame and no button. The canvas sleeps when the tab is hidden. Phones get none. Decorative.
 */
const PHONE = '(max-width: 639px)'; // keep in step with .bg-rain in globals.css

export function BackgroundRain() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paused = useRef(false);
  const [isPaused, setPaused] = useState(false);

  useEffect(() => {
    // Phones have no side margins for the rain to live in, so it would sit behind the text.
    if (window.matchMedia(PHONE).matches) return;
    return startRain(canvas.current!, canvas.current!, () => paused.current);
  }, []);

  const toggle = () => {
    paused.current = !paused.current;
    setPaused(paused.current);
  };

  return (
    <>
      <canvas ref={canvas} aria-hidden className="bg-rain" />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={isPaused}
        className="rain-pause motion-only"
      >
        {isPaused ? (
          <Play className="h-4 w-4" aria-hidden />
        ) : (
          <Pause className="h-4 w-4" aria-hidden />
        )}
        <span className="sr-only">Pause the background animation</span>
      </button>
    </>
  );
}
