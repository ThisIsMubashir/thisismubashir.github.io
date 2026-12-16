'use client';

import { useEffect, useRef } from 'react';

/**
 * Full-viewport dot grid behind every page.
 *
 * - First load: one ripple spreads out from the hero, then the field settles.
 * - Pointer: dots part around the cursor and spring back.
 * - The loop sleeps once every dot is at rest and while the tab is hidden, so an idle
 *   page costs nothing.
 * - prefers-reduced-motion: the grid is drawn once, static, with no ripple or pointer response.
 */

const SPACING = 32; // px between dots
const DOT_R = 1.6; // dot radius px
const BUBBLE_R = 110; // cursor influence radius px
const REPEL = 10; // max repulsion speed
const SPRING = 0.055; // pull back to origin
const DAMPING = 0.78; // velocity decay per frame
const RIPPLE_SPEED = 14; // px per frame
const RIPPLE_WIDTH = 70; // px, thickness of the wave front
const RIPPLE_PUSH = 2.2; // impulse at the wave front
const REST = 0.02; // below this speed and offset, a dot counts as settled

export function DotField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let W = 0;
    let H = 0;
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let x = new Float32Array(0);
    let y = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let raf = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    // Radius of the intro ripple; -1 when there is none.
    let ripple = reduce.matches ? -1 : 0;
    let rippleX = 0;
    let rippleY = 0;
    let isDark = document.documentElement.classList.contains('dark');

    const color = () => (isDark ? 'rgba(103,125,255,0.22)' : 'rgba(37,50,182,0.13)');

    function buildGrid() {
      const cols = Math.ceil(W / SPACING) + 1;
      const rows = Math.ceil(H / SPACING) + 1;
      const n = cols * rows;
      const offX = (W - (cols - 1) * SPACING) / 2;
      const offY = (H - (rows - 1) * SPACING) / 2;
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
          ox[i] = offX + c * SPACING;
          oy[i] = offY + r * SPACING;
        }
      }
      x = ox.slice();
      y = oy.slice();
      vx = new Float32Array(n);
      vy = new Float32Array(n);
    }

    // One path and one fill for the whole grid, instead of a fill per dot.
    function draw() {
      ctx!.clearRect(0, 0, W, H);
      ctx!.fillStyle = color();
      ctx!.beginPath();
      for (let i = 0; i < x.length; i++) {
        ctx!.moveTo(x[i] + DOT_R, y[i]);
        ctx!.arc(x[i], y[i], DOT_R, 0, Math.PI * 2);
      }
      ctx!.fill();
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas!.width = W * dpr;
      canvas!.height = H * dpr;
      canvas!.style.width = `${W}px`;
      canvas!.style.height = `${H}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      rippleX = W / 2;
      rippleY = H * 0.35;
      buildGrid();
      draw();
    }

    /** Advances the physics one frame. Returns false once everything is at rest. */
    function step() {
      let moving = ripple >= 0;
      for (let i = 0; i < x.length; i++) {
        if (ripple >= 0) {
          const dx = ox[i] - rippleX;
          const dy = oy[i] - rippleY;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const front = Math.abs(d - ripple);
          if (front < RIPPLE_WIDTH) {
            const s = (1 - front / RIPPLE_WIDTH) * RIPPLE_PUSH;
            vx[i] += (dx / d) * s;
            vy[i] += (dy / d) * s;
          }
        }
        const dx = x[i] - mouseX;
        const dy = y[i] - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < BUBBLE_R && dist > 0.5) {
          const s = (1 - dist / BUBBLE_R) ** 2;
          vx[i] += (dx / dist) * s * REPEL;
          vy[i] += (dy / dist) * s * REPEL;
        }
        vx[i] = (vx[i] + (ox[i] - x[i]) * SPRING) * DAMPING;
        vy[i] = (vy[i] + (oy[i] - y[i]) * SPRING) * DAMPING;
        x[i] += vx[i];
        y[i] += vy[i];
        if (
          !moving &&
          (Math.abs(vx[i]) > REST ||
            Math.abs(vy[i]) > REST ||
            Math.abs(x[i] - ox[i]) > REST ||
            Math.abs(y[i] - oy[i]) > REST)
        ) {
          moving = true;
        }
      }
      if (ripple >= 0) {
        ripple = ripple > Math.hypot(W, H) + RIPPLE_WIDTH ? -1 : ripple + RIPPLE_SPEED;
      }
      return moving;
    }

    function tick() {
      const moving = step();
      draw();
      raf = moving ? requestAnimationFrame(tick) : 0;
    }

    const wake = () => {
      if (!raf && !reduce.matches && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== 'mouse' && e.buttons === 0) return; // hover only for mice
      mouseX = e.clientX;
      mouseY = e.clientY;
      wake();
    }
    function onPointerGone() {
      mouseX = mouseY = -9999;
    }
    function onVisibility() {
      if (document.hidden) sleep();
      else wake();
    }
    function onReduceChange() {
      if (!reduce.matches) return;
      sleep();
      ripple = -1;
      onPointerGone();
      x = ox.slice();
      y = oy.slice();
      vx.fill(0);
      vy.fill(0);
      draw();
    }

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
      draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    resize();
    wake();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerGone);
    document.documentElement.addEventListener('pointerleave', onPointerGone);
    document.addEventListener('visibilitychange', onVisibility);
    reduce.addEventListener('change', onReduceChange);

    return () => {
      sleep();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerGone);
      document.documentElement.removeEventListener('pointerleave', onPointerGone);
      document.removeEventListener('visibilitychange', onVisibility);
      reduce.removeEventListener('change', onReduceChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    />
  );
}
