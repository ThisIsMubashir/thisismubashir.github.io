'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/components/motion/gsap';
import { morph } from './morph';

/**
 * One object in thin isometric lines that turns into each role as the stage scrolls:
 * an open book (Educator), a chip with its layers lifted apart and one rogue cell lit
 * (Researcher, hardware-Trojan detection), a packed box (Engineer: built and shipped),
 * and a letter with its card rising (Let's talk).
 *
 * Every pose is the same seven plates, so morphing is plain interpolation of each plate's
 * centre, size and hinge angles, staggered a little plate by plate. The pointer turns the
 * object a few degrees and, on the chip, lifts the layers further apart.
 * Style after Hairline: one stroke, opaque plates in the page colour, one bright edge.
 * Decorative (aria-hidden); the scenes carry the words. Drawn only while the stage is on.
 */

// [x, y, z (centre), w, d, h, rx, ry] in object units; rx/ry in degrees.
type Plate = [number, number, number, number, number, number, number, number];
const HIDE = (z: number): Plate => [0, 0, z, 0, 0, 0, 0, 0];

/** A plate hinged on a spine running along y, its outer edge lifted by `a` degrees. */
function hinge(z: number, side: 1 | -1, w: number, d: number, h: number, a: number): Plate {
  const r = (a * Math.PI) / 180;
  return [side * (w / 2) * Math.cos(r), 0, z + (w / 2) * Math.sin(r), w, d, h, 0, -side * a];
}

/** A flap hinged on the back edge (y = y0) and swung up by `b` degrees. */
function flap(y0: number, z: number, w: number, d: number, b: number): Plate {
  const r = (b * Math.PI) / 180;
  return [0, y0 + (d / 2) * Math.cos(r), z + (d / 2) * Math.sin(r), w, d, 0.02, b, 0];
}

const POSES: { plates: Plate[]; lit: number }[] = [
  {
    // Educator: an open book, one page turning.
    plates: [
      hinge(0.03, -1, 1.5, 2.1, 0.05, 9),
      hinge(0.03, 1, 1.5, 2.1, 0.05, 9),
      hinge(0.13, -1, 1.42, 1.98, 0.14, 9),
      hinge(0.13, 1, 1.42, 1.98, 0.14, 9),
      hinge(0.22, 1, 1.38, 1.94, 0.01, 64),
      HIDE(0.2),
      HIDE(0.1),
    ],
    lit: 4,
  },
  {
    // Researcher: board, package, die, metal layer, lid; the rogue cell sits on the die.
    plates: [
      [0, 0, 0.04, 2.8, 2.8, 0.08, 0, 0],
      [0, 0, 0.36, 1.9, 1.9, 0.22, 0, 0],
      [0, 0, 0.85, 1.25, 1.25, 0.08, 0, 0],
      [0, 0, 1.22, 1.25, 1.25, 0.03, 0, 0],
      [0, 0, 1.62, 1.6, 1.6, 0.1, 0, 0],
      [0.3, -0.25, 0.94, 0.22, 0.22, 0.1, 0, 0],
      HIDE(0.04),
    ],
    lit: 5,
  },
  {
    // Engineer: a packed box on a pallet, taped shut.
    plates: [
      [0, 0, 0.04, 2.3, 1.9, 0.08, 0, 0],
      [0, 0, 0.6, 2.0, 1.6, 1.04, 0, 0],
      HIDE(0.6),
      HIDE(0.9),
      [0, 0, 1.18, 2.08, 1.68, 0.12, 0, 0],
      [0, 0, 1.25, 0.3, 1.7, 0.02, 0, 0],
      HIDE(0.04),
    ],
    lit: 5,
  },
  {
    // Let's talk: an envelope, flap up, the card rising out of it.
    plates: [
      [0, 0, 0.02, 2.4, 1.7, 0.03, 0, 0],
      [0, 0, 0.1, 2.1, 1.4, 0.12, 0, 0],
      HIDE(0.16),
      HIDE(0.16),
      flap(0.7, 0.16, 2.1, 0.75, 100),
      [0, -0.05, 0.62, 1.7, 1.0, 0.02, 0, 0],
      HIDE(0.02),
    ],
    lit: 5,
  },
];
const N = 7;

// Corner i has +x when bit 1 is set, +y for bit 2, +z for bit 4. Faces wind outwards.
const FACES = [
  [0, 4, 6, 2],
  [1, 3, 7, 5],
  [0, 1, 5, 4],
  [2, 6, 7, 3],
  [0, 2, 3, 1],
  [4, 5, 7, 6],
];
const SCALE = 72; // px per unit in the 480 × 400 viewBox
const C30 = Math.cos(Math.PI / 6);

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** The plates at stage `s` (0–3), each plate starting its change a beat after the last. */
function pose(s: number): { plates: Plate[]; lit: number; chip: number } {
  const i = Math.min(Math.floor(s), POSES.length - 2);
  const f = s - i;
  const a = POSES[i],
    b = POSES[i + 1];
  const plates = a.plates.map((p, k) => {
    const t = ease(clamp01((f - k * 0.04) / 0.76));
    return p.map((v, j) => lerp(v, b.plates[k][j], t)) as Plate;
  });
  const chip = Math.max(0, 1 - Math.abs(s - 1)); // how much of the chip is showing
  return { plates, lit: f < 0.5 ? a.lit : b.lit, chip };
}

/** Plate corners in world space, turned by `yaw` about the vertical axis. */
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

/** Visible faces of one plate as an SVG path (back faces culled against the view (1,1,1)). */
function platePath(p: Plate, yaw: number) {
  if (p[3] < 0.01 || p[4] < 0.01) return '';
  const c = corners(p, yaw);
  let d = '';
  for (const f of FACES) {
    const [a, b, , e] = f.map((i) => c[i]);
    // outward normal = (b - a) × (e - a); visible when it points towards the viewer
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[0] + n[1] + n[2] <= 1e-6) continue;
    d +=
      'M' +
      f
        .map((i) => project(c[i]))
        .map(([sx, sy]) => `${sx.toFixed(1)} ${sy.toFixed(1)}`)
        .join('L') +
      'Z';
  }
  return d;
}

// A dashed square on the ground under the object: the construction line it stands on.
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
    .map(project)
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('L') +
  'Z';

export function LineObject() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current!;
    const paths = Array.from(root.querySelectorAll<SVGPathElement>('path[data-plate]'));
    const group = root.querySelector('g')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let yaw = 0,
      yawTo = 0,
      lift = 0,
      liftTo = 0,
      last = '';
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      yawTo = Math.max(-1, Math.min(1, dx * 2)) * 0.2; // up to about 11°
      liftTo = clamp01(1 - Math.hypot(dx, dy) * 3);
    };
    if (!still) window.addEventListener('pointermove', onMove, { passive: true });

    const draw = (time: number) => {
      root.style.opacity = String(morph.fade);
      if (morph.fade < 0.01) return;
      yaw += (yawTo - yaw) * 0.08;
      lift += (liftTo - lift) * 0.08;
      const { plates, lit, chip } = pose(morph.stage);
      const spread = 1 + 0.45 * lift * chip;
      const bob = still ? 0 : Math.sin(time * 1.6) * 0.035;
      const placed = plates.map((p, k) => {
        const q = [...p] as Plate;
        q[2] = q[2] * spread + (k === lit ? bob : 0);
        return q;
      });
      const key = placed.map((p) => p.map((v) => v.toFixed(3)).join()).join() + yaw.toFixed(3);
      if (key === last) return; // nothing moved: leave the DOM alone
      last = key;
      // back to front: nearer plates (larger x + y + z) are painted later
      const order = placed
        .map((p, k) => ({ k, depth: p[0] + p[1] + p[2] * 1.5 }))
        .sort((a, b) => a.depth - b.depth);
      order.forEach(({ k }) => {
        paths[k].setAttribute('d', platePath(placed[k], yaw));
        paths[k].classList.toggle('lit', k === lit);
        group.appendChild(paths[k]);
      });
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div aria-hidden className="line-object">
      <svg ref={svg} viewBox="-240 -230 480 400" style={{ opacity: 0 }}>
        <path className="guide" d={GUIDE} />
        <g>
          {Array.from({ length: N }, (_, k) => (
            <path key={k} data-plate={k} />
          ))}
        </g>
      </svg>
    </div>
  );
}
