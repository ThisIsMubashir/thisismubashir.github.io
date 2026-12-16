'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

/**
 * Auto-scrolling strip with a pause button (WCAG 2.2.2: moving content that lasts
 * more than five seconds needs a way to stop it). Also pauses on hover and focus.
 * The track holds the items twice so the loop is seamless; the copy is aria-hidden.
 */
export function Marquee({
  label,
  seconds,
  children,
}: {
  label: string;
  seconds: number;
  children: React.ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div
          className="marquee-track flex w-max animate-marquee"
          data-paused={paused || undefined}
          style={{ animationDuration: `${seconds}s` }}
        >
          <ul className="flex gap-3 pr-3" aria-label={label}>
            {children}
          </ul>
          <ul className="flex gap-3 pr-3" aria-hidden>
            {children}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
        className="press motion-only shrink-0 rounded-full border border-ink-200 p-2 text-ink-600 hover:text-ink-900 dark:border-ink-700 dark:text-ink-300 dark:hover:text-ink-50"
      >
        {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
