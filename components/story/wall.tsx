'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';
import { inLens, useLens, type Audience } from './lens';

if (typeof window !== 'undefined') gsap.registerPlugin(Draggable, InertiaPlugin);

export interface WallItem {
  kind: string;
  title: string;
  meta: string;
  href: string;
  for: Audience[];
}

const ROWS = 4;
const ROW_GAP = 150; // px between row centres
const TILE = 236; // px of arc per tile, card plus gap
const WIDE = `${MOTION_OK} and (min-width: 768px)`;

/**
 * The wall: every paper, project, course and talk as tiles on the inside of a curved
 * wall that turns slowly and can be dragged (with inertia) or turned with the arrow
 * keys. Focusing a tile turns it to the front. The lens pulls matching tiles forward.
 * Phones and reduced motion get the same tiles as a flat grid. Every tile is a link.
 */
export function Wall({ items }: { items: WallItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [lens] = useLens();
  const [paused, setPaused] = useState(false);
  const api = useRef<{
    turnTo?: (i: number) => void;
    nudge?: (d: number) => void;
    paused: boolean;
  }>({
    paused: false,
  });
  api.current.paused = paused;

  const cols = Math.ceil(items.length / ROWS);
  const step = 360 / cols;
  const radius = (cols * TILE) / (2 * Math.PI);

  useGSAP(
    () => {
      const scene = root.current!;
      const ring = scene.querySelector<HTMLElement>('.wall-ring')!;
      const tiles = gsap.utils.toArray<HTMLElement>('.wall-tile', ring);
      const mm = gsap.matchMedia();
      mm.add(WIDE, () => {
        scene.classList.add('is-3d');
        const state = { rot: 0 };
        let busy = false; // dragging or throwing: no idle turn
        let moved = false;
        const render = () =>
          tiles.forEach((t, n) => {
            const a = (n % cols) * step + state.rot;
            const d = (((a % 360) + 540) % 360) - 180;
            const y = (((n / cols) | 0) - (ROWS - 1) / 2) * ROW_GAP;
            t.style.transform = `translateY(${y}px) rotateY(${a}deg) translateZ(${-radius}px)`;
            t.toggleAttribute('data-away', Math.abs(d) > 80);
          });
        gsap.set(ring, { z: radius - 260 });
        render();

        const proxy = document.createElement('div');
        let start = 0;
        const follow = function (this: Draggable) {
          state.rot = start - this.x * 0.12;
          moved ||= Math.abs(this.x - this.startX) > 4;
          render();
        };
        const [drag] = Draggable.create(proxy, {
          type: 'x',
          trigger: scene.querySelector('.wall-stage'),
          inertia: true,
          onPress() {
            gsap.killTweensOf(state);
            start = state.rot + this.x * 0.12;
            busy = true;
            moved = false;
          },
          onDrag: follow,
          onThrowUpdate: follow,
          onThrowComplete: () => (busy = false),
          onRelease() {
            if (!this.isThrowing) busy = false;
          },
        });
        // A drag must not also follow the link under the pointer.
        const stopClick = (e: MouseEvent) => {
          if (moved) e.preventDefault();
          moved = false;
        };
        scene.addEventListener('click', stopClick, true);

        const tick = () => {
          if (!busy && !api.current.paused) {
            state.rot += 0.03;
            render();
          }
        };
        gsap.ticker.add(tick);
        const turn = (rot: number) =>
          gsap.to(state, { rot, duration: 0.7, ease: 'power3.out', onUpdate: render });
        api.current.turnTo = (i: number) => {
          const target = -(i % cols) * step;
          turn(state.rot + ((((target - state.rot) % 360) + 540) % 360) - 180);
        };
        api.current.nudge = (dir: number) => turn(state.rot + dir * step);

        return () => {
          gsap.ticker.remove(tick);
          drag.kill();
          scene.removeEventListener('click', stopClick, true);
          scene.classList.remove('is-3d');
          tiles.forEach((t) => {
            t.style.transform = '';
            t.removeAttribute('data-away');
          });
          api.current.turnTo = api.current.nudge = undefined;
        };
      });
    },
    { scope: root, dependencies: [items.length] },
  );

  return (
    <div ref={root} className="wall full-bleed">
      {/* Arrow keys bubble up from the focused tile link; the links are the controls. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        className="wall-stage"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            api.current.nudge?.(e.key === 'ArrowLeft' ? 1 : -1);
        }}
      >
        <ul className="wall-ring" aria-label="All work">
          {items.map((it, i) => (
            <li
              key={it.href + it.title}
              className="wall-tile"
              data-dim={inLens(lens, it.for) ? undefined : ''}
              data-on={lens !== 'all' && it.for.includes(lens) ? '' : undefined}
            >
              <Link href={it.href} className="wall-card" onFocus={() => api.current.turnTo?.(i)}>
                <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">
                  {it.kind}
                </span>
                <span className="wall-title">{it.title}</span>
                <span className="mt-auto text-xs text-ink-500 dark:text-ink-400">{it.meta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="wall-controls">
        <p>
          Drag to turn the wall, or use the arrow keys. Pick a lens and your pieces step forward.
        </p>
        <button type="button" onClick={() => setPaused((p) => !p)} className="press wall-pause">
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          {paused ? 'Turn' : 'Stop turning'}
        </button>
      </div>
    </div>
  );
}
