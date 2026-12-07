import { MOTION_OK } from '@/components/motion/gsap';

const CELL = 18; // px between columns and between characters
const FPS = 30;

/**
 * Falling 0s and 1s on a 2D canvas, shared by the home hero (code-rain.tsx) and the
 * page headers (rain-band.tsx). The colour comes from the `--rain` CSS variable
 * ("r g b"). Draws at 30 fps, sleeps when `el` is off screen, the tab is hidden or
 * `isPaused()` is true; reduced motion gets one still frame. Returns a cleanup.
 */
export function startRain(
  c: HTMLCanvasElement,
  el: HTMLElement,
  isPaused: () => boolean = () => false,
): () => void {
  const ctx = c.getContext('2d');
  if (!ctx) return () => {};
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
    if (!visible || isPaused() || document.hidden || t - last < 1000 / FPS) return;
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
}
