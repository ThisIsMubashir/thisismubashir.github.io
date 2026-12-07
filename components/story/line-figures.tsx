'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/components/motion/gsap';

/**
 * Isometric line figures after Hairline: every figure is the same ten plates (boxes with
 * a centre, size and two hinge angles), drawn in one stroke, filled with the page colour,
 * with one bright edge. Because every figure has the same plates, any two can be morphed
 * by interpolating numbers, which is how the home page's object changes role.
 */

// [x, y, z (centre), w, d, h, rx, ry] in object units; rx/ry in degrees.
// x runs to the front right, y to the back left, z up; the viewer looks from (1, 1, 1).
export type Plate = [number, number, number, number, number, number, number, number];
export interface Figure {
  plates: Plate[];
  /** The plate with the bright edge. */
  lit: number;
}
export const N = 10;

const box = (x: number, y: number, z: number, w: number, d: number, h: number): Plate => [
  x,
  y,
  z,
  w,
  d,
  h,
  0,
  0,
];
const HIDE = (z = 0.1): Plate => [0, 0, z, 0, 0, 0, 0, 0];
const fill = (plates: Plate[]) => [
  ...plates,
  ...Array.from({ length: N - plates.length }, () => HIDE()),
];

/** A plate hinged on a spine running along y, its outer edge lifted by `a` degrees. */
function hinge(z: number, side: 1 | -1, w: number, d: number, h: number, a: number): Plate {
  const r = (a * Math.PI) / 180;
  return [side * (w / 2) * Math.cos(r), 0, z + (w / 2) * Math.sin(r), w, d, h, 0, -side * a];
}

/** A standing person: legs, body, head, feet at height `z0`. */
const standing = (x: number, y: number, z0: number): Plate[] => [
  box(x, y, z0 + 0.36, 0.34, 0.22, 0.72),
  box(x, y, z0 + 1.05, 0.48, 0.28, 0.66),
  box(x, y, z0 + 1.56, 0.28, 0.28, 0.3),
];

export const FIGURES = {
  /** Teaching: an open book, one page turning. */
  book: {
    plates: fill([
      hinge(0.03, -1, 1.5, 2.1, 0.05, 9),
      hinge(0.03, 1, 1.5, 2.1, 0.05, 9),
      hinge(0.13, -1, 1.42, 1.98, 0.14, 9),
      hinge(0.13, 1, 1.42, 1.98, 0.14, 9),
      hinge(0.22, 1, 1.38, 1.94, 0.01, 64),
    ]),
    lit: 4,
  },
  /** Research: a four-core multiprocessor; the network-on-chip router in the middle is lit. */
  cpu: {
    plates: fill([
      box(0, 0, 0.04, 2.8, 2.8, 0.08),
      box(0, 0, 0.28, 2.0, 2.0, 0.2),
      box(0, 0, 0.45, 1.7, 1.7, 0.06),
      box(-0.42, -0.42, 0.68, 0.6, 0.6, 0.22),
      box(0.42, -0.42, 0.68, 0.6, 0.6, 0.22),
      box(-0.42, 0.42, 0.68, 0.6, 0.6, 0.22),
      box(0.42, 0.42, 0.68, 0.6, 0.6, 0.22),
      box(0, 0, 0.54, 1.3, 0.08, 0.04),
      box(0, 0, 0.54, 0.08, 1.3, 0.04),
      box(0, 0, 0.66, 0.26, 0.26, 0.18),
    ]),
    lit: 9,
  },
  /** Projects: a person at a desk, back to us, the screen lit. */
  desk: {
    plates: [
      box(0, 0, 0.02, 3, 2.6, 0.03),
      box(0, -0.55, 0.9, 2.2, 0.9, 0.06),
      box(0.8, -0.55, 0.45, 0.5, 0.8, 0.84),
      box(0, -0.85, 1.36, 1.15, 0.05, 0.7),
      box(0, -0.35, 0.95, 0.8, 0.25, 0.03),
      box(0, 0.5, 0.26, 0.08, 0.08, 0.48),
      box(0, 0.5, 0.54, 0.6, 0.6, 0.08),
      box(0, 0.55, 0.93, 0.48, 0.28, 0.7),
      box(0, 0.55, 1.45, 0.28, 0.28, 0.3),
      box(0, -0.85, 1.0, 0.14, 0.08, 0.1),
    ],
    lit: 3,
  },
  /** Contact: two people talking, a message between them lit. */
  chat: {
    plates: fill([
      box(0, 0, 0.02, 3, 2.4, 0.03),
      ...standing(-0.75, 0.45, 0.04),
      ...standing(0.75, -0.45, 0.04),
      [-0.2, 0.2, 2.2, 0.75, 0.48, 0.06, 0, -6],
      [0.45, -0.25, 2.55, 0.55, 0.36, 0.06, 0, 6],
    ]),
    lit: 7,
  },
  /** About: three steps (Pakistan, Australia, Bahrain) and a person on the top one. */
  steps: {
    plates: fill([
      box(-0.8, 0.2, 0.15, 0.75, 1.1, 0.3),
      box(0, 0.2, 0.3, 0.75, 1.1, 0.6),
      box(0.8, 0.2, 0.45, 0.75, 1.1, 0.9),
      ...standing(0.8, 0.2, 0.9),
    ]),
    lit: 2,
  },
  /** CPD: a talk: a lectern, the speaker, the slide behind lit. */
  podium: {
    plates: fill([
      box(0, 0, 0.06, 2.6, 1.9, 0.12),
      box(-0.35, -0.75, 1.35, 1.4, 0.05, 0.9),
      ...standing(0.55, -0.15, 0.12),
      box(0.55, 0.35, 0.56, 0.42, 0.34, 0.88),
    ]),
    lit: 1,
  },
  /** CV: a stack of pages, the top one lit, a pen beside it. */
  pages: {
    plates: fill([
      box(0, 0, 0.02, 1.5, 2.0, 0.02),
      box(0.1, -0.08, 0.07, 1.5, 2.0, 0.02),
      box(0.2, -0.16, 0.12, 1.5, 2.0, 0.02),
      box(0.3, -0.24, 0.17, 1.5, 2.0, 0.02),
      box(1.25, 0.2, 0.06, 0.1, 1.3, 0.1),
    ]),
    lit: 3,
  },
  /** News: cards leaning in a tray, one standing up. */
  cards: {
    plates: fill([
      box(0, 0, 0.04, 2.4, 1.4, 0.08),
      [-0.8, 0, 0.6, 0.04, 1.1, 0.95, 0, 14],
      [-0.4, 0, 0.6, 0.04, 1.1, 0.95, 0, 14],
      [0.05, 0, 0.75, 0.04, 1.1, 0.95, 0, 0],
      [0.5, 0, 0.6, 0.04, 1.1, 0.95, 0, -14],
      [0.9, 0, 0.6, 0.04, 1.1, 0.95, 0, -14],
    ]),
    lit: 3,
  },
} satisfies Record<string, Figure>;
export type FigureName = keyof typeof FIGURES;

/** The same figure lying flat on the ground: where a page's figure builds up from. */
export const flat = (f: Figure): Figure => ({
  lit: f.lit,
  plates: f.plates.map((p) => [p[0], p[1], 0.01, p[3], p[4], 0.01, 0, 0] as Plate),
});

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Between figures: at `s` (0 … list length − 1), each plate starting a beat after the last. */
export function between(list: Figure[], s: number): Figure {
  const i = Math.max(0, Math.min(Math.floor(s), list.length - 2));
  const f = clamp01(s - i);
  const a = list[i],
    b = list[i + 1] ?? a;
  return {
    plates: a.plates.map((p, k) => {
      const t = ease(clamp01((f - k * 0.03) / 0.73));
      return p.map((v, j) => lerp(v, b.plates[k][j], t)) as Plate;
    }),
    lit: f < 0.5 ? a.lit : b.lit,
  };
}

// Corner i has +x when bit 1 is set, +y for bit 2, +z for bit 4. Faces wind outwards.
const FACES = [
  [0, 4, 6, 2],
  [1, 3, 7, 5],
  [0, 1, 5, 4],
  [2, 6, 7, 3],
  [0, 2, 3, 1],
  [4, 5, 7, 6],
];
const SCALE = 72; // px per unit in the viewBox
const C30 = Math.cos(Math.PI / 6);

function corners([x, y, z, w, d, h, rx, ry]: Plate, yaw: number) {
  const ax = (rx * Math.PI) / 180,
    ay = (ry * Math.PI) / 180;
  const [cx, sx, cy, sy, cz, sz] = [
    Math.cos(ax),
    Math.sin(ax),
    Math.cos(ay),
    Math.sin(ay),
    Math.cos(yaw),
    Math.sin(yaw),
  ];
  const out: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    let px = (i & 1 ? 0.5 : -0.5) * w,
      py = (i & 2 ? 0.5 : -0.5) * d,
      pz = (i & 4 ? 0.5 : -0.5) * h;
    [py, pz] = [py * cx - pz * sx, py * sx + pz * cx]; // about x
    [px, pz] = [px * cy + pz * sy, -px * sy + pz * cy]; // about y
    px += x;
    py += y;
    pz += z;
    out.push([px * cz - py * sz, px * sz + py * cz, pz]); // yaw about z
  }
  return out;
}

const project = ([x, y, z]: [number, number, number]) =>
  [(x - y) * C30 * SCALE, ((x + y) * 0.5 - z) * SCALE] as const;
const pt = ([sx, sy]: readonly [number, number]) => `${sx.toFixed(1)} ${sy.toFixed(1)}`;

/** Visible faces of one plate as an SVG path (back faces culled against the view). */
function platePath(p: Plate, yaw: number) {
  if (p[3] < 0.01 || p[4] < 0.01) return '';
  const c = corners(p, yaw);
  let d = '';
  for (const f of FACES) {
    const [a, b, , e] = f.map((i) => c[i]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[0] + n[1] + n[2] <= 1e-6) continue;
    d += 'M' + f.map((i) => pt(project(c[i]))).join('L') + 'Z';
  }
  return d;
}

// A dashed square on the ground: the construction line the figure stands on.
const GUIDE =
  'M' +
  (
    [
      [-1.6, -1.6, 0],
      [1.6, -1.6, 0],
      [1.6, 1.6, 0],
      [-1.6, 1.6, 0],
    ] as [number, number, number][]
  )
    .map((c) => pt(project(c)))
    .join('L') +
  'Z';

export interface Frame {
  figure: Figure;
  /** 0–1: drawing opacity. Below 0.01 nothing is drawn. */
  fade: number;
  /** 0–1: how much the pointer may lift the plates apart. */
  spread: number;
}

/**
 * Draws `frame()` every tick (only when something changed). The pointer turns the figure a
 * few degrees and, by `spread`, lifts its plates apart as it comes near. Decorative.
 */
export function LineSvg({ frame, className }: { frame: () => Frame; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const read = useRef(frame);
  useEffect(() => {
    read.current = frame;
  });

  useEffect(() => {
    const root = svg.current!;
    const paths = Array.from(root.querySelectorAll<SVGPathElement>('path[data-plate]'));
    const group = root.querySelector('g')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let yaw = 0,
      yawTo = 0,
      lift = 0,
      liftTo = 0,
      last = '',
      onScreen = true;

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      yawTo = Math.max(-1, Math.min(1, dx * 2)) * 0.2; // up to about 11°
      liftTo = clamp01(1 - Math.hypot(dx, dy) * 3);
    };
    if (!still) window.addEventListener('pointermove', onMove, { passive: true });
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(root);

    const draw = (time: number) => {
      if (!onScreen) return; // sleeps offscreen
      const { figure, fade, spread } = read.current();
      root.style.opacity = String(fade);
      if (fade < 0.01) return;
      yaw += (yawTo - yaw) * 0.08;
      lift += (liftTo - lift) * 0.08;
      const grow = 1 + 0.45 * lift * spread;
      const bob = still ? 0 : Math.sin(time * 1.6) * 0.035;
      const placed = figure.plates.map((p, k) => {
        const q = [...p] as Plate;
        q[2] = q[2] * grow + (k === figure.lit ? bob : 0);
        return q;
      });
      const key = placed.map((p) => p.map((v) => v.toFixed(3)).join()).join() + yaw.toFixed(3);
      if (key === last) return; // nothing moved: leave the DOM alone
      last = key;
      // back to front: nearer plates (larger x + y, higher z) are painted later
      placed
        .map((p, k) => ({ k, depth: p[0] + p[1] + p[2] * 1.5 }))
        .sort((a, b) => a.depth - b.depth)
        .forEach(({ k }) => {
          paths[k].setAttribute('d', platePath(placed[k], yaw));
          paths[k].classList.toggle('lit', k === figure.lit);
          group.appendChild(paths[k]);
        });
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <svg ref={svg} viewBox="-240 -250 480 420" className={className} style={{ opacity: 0 }}>
      <path className="guide" d={GUIDE} />
      <g>
        {Array.from({ length: N }, (_, k) => (
          <path key={k} data-plate={k} />
        ))}
      </g>
    </svg>
  );
}
