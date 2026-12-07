'use client';

import { FIGURES, LineSvg, between, type Frame } from './line-figures';
import { morph } from './morph';

/**
 * The home page's object: one line figure that turns into each role as the stage
 * scrolls. An open book (Educator), a four-core multiprocessor with its network-on-chip
 * router lit (Researcher), a person building at a computer (Engineer), and two people
 * talking (Let's talk). On the chip, the pointer lifts the layers apart.
 * Decorative (aria-hidden); the scenes carry the words. Drawn only while the stage is on.
 */
const ROLES = [FIGURES.book, FIGURES.cpu, FIGURES.desk, FIGURES.chat];

const frame = (): Frame => ({
  figure: between(ROLES, morph.stage),
  fade: morph.fade,
  spread: Math.max(0, 1 - Math.abs(morph.stage - 1)), // only the chip comes apart
});

export function LineObject() {
  return (
    <div aria-hidden className="line-object">
      <LineSvg frame={frame} />
    </div>
  );
}
