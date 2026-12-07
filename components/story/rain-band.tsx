'use client';

import { useEffect, useRef } from 'react';
import { startRain } from './rain';

/** A short band of the home page's code rain behind a page header, fading out downwards. */
export function RainBand() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => startRain(canvas.current!, canvas.current!), []);
  return <canvas ref={canvas} aria-hidden className="rain-band" />;
}
