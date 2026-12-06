'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * The site's background: one neural network that runs the length of every page.
 *
 * - The network is laid out in page coordinates, so it scrolls with the content:
 *   reading down the page is moving down through the network's layers.
 * - Scrolling fires signals down the synapses; the layer at the middle of the screen
 *   glows; the pointer wakes the nearest neuron.
 * - Any element with `data-fact="…"` gets a labelled neuron in the right-hand margin
 *   (wide screens only) that fires when its section arrives. Facts repeat text that
 *   is already on the page, and the canvas is aria-hidden.
 * - Neurons are sparse over the text column, so text stays readable.
 * - The loop sleeps when nothing moves and while the tab is hidden.
 * - prefers-reduced-motion: the network is drawn still, with no signals.
 */

type Node = { x: number; y: number; layer: number; dim: boolean; fact?: string };
type Pulse = { from: number; to: number; t: number; speed: number; hops: number };

const LAYER = 210; // px between layers
const LINKS = 2; // synapses from each neuron to the next layer

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds neurons layer by layer down the page, with synapses to the next layer. */
export function buildNetwork(
  width: number,
  height: number,
  col: { l: number; r: number },
  seed = 11,
) {
  const r = rng(seed);
  const nodes: Node[] = [];
  const layers: number[][] = [];
  const perLayer = Math.max(4, Math.round(width / 150));
  for (let k = 0, y = 40; y < height; k++, y += LAYER) {
    const ids: number[] = [];
    for (let i = 0; i < perLayer; i++) {
      const x = ((i + 0.15 + r() * 0.7) / perLayer) * width;
      const inCol = x > col.l - 12 && x < col.r + 12;
      if (inCol && r() < 0.8) continue; // keep the reading column mostly clear
      ids.push(nodes.length);
      nodes.push({ x, y: y + (r() - 0.5) * LAYER * 0.5, layer: k, dim: inCol });
    }
    layers.push(ids);
  }
  const edges: [number, number][] = [];
  for (let k = 0; k < layers.length - 1; k++) {
    for (const a of layers[k]) {
      const next = [...layers[k + 1]].sort(
        (p, q) => Math.abs(nodes[p].x - nodes[a].x) - Math.abs(nodes[q].x - nodes[a].x),
      );
      next.slice(0, LINKS).forEach((b) => edges.push([a, b]));
    }
  }
  return { nodes, edges, layers };
}

export function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0,
      H = 0,
      dpr = 1;
    let net = buildNetwork(1, 1, { l: 0, r: 0 });
    let out: number[][] = []; // synapses leaving each neuron
    let factIds: number[] = [];
    const fired = new Set<number>();
    let pulses: Pulse[] = [];
    let glow = new Float32Array(0); // per-neuron activation, decays each frame
    let raf = 0,
      lastScroll = window.scrollY,
      idleSince = performance.now();
    let mx = -9999,
      my = -9999;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const main = document.getElementById('main')?.getBoundingClientRect();
      const col = main ? { l: main.left, r: main.right } : { l: W * 0.2, r: W * 0.8 };
      const docH = document.documentElement.scrollHeight;
      net = buildNetwork(W, docH, col, pathname.length * 31 + 7);

      // Fact neurons: one per [data-fact], in the right margin, wired into the nearest layer.
      factIds = [];
      const margin = W - col.r;
      if (W >= 1280 && margin >= 200) {
        document.querySelectorAll<HTMLElement>('[data-fact]').forEach((el) => {
          const y = el.getBoundingClientRect().top + window.scrollY + 24;
          const id = net.nodes.length;
          net.nodes.push({
            x: col.r + 24,
            y,
            layer: Math.round((y - 40) / LAYER),
            dim: false,
            fact: el.dataset.fact,
          });
          factIds.push(id);
          net.nodes
            .map((n, i) => [i, Math.hypot(n.x - col.r - 24, n.y - y)] as const)
            .filter(([i]) => i !== id && !net.nodes[i].fact)
            .sort((a, b) => a[1] - b[1])
            .slice(0, 3)
            .forEach(([i]) => net.edges.push(net.nodes[i].y < y ? [i, id] : [id, i]));
        });
      }
      out = net.nodes.map(() => []);
      net.edges.forEach(([a], e) => out[a].push(e));
      glow = new Float32Array(net.nodes.length);
      pulses = [];
      fired.clear();
      draw();
    };

    const fire = (node: number, hops: number) => {
      for (const e of out[node] ?? []) {
        if (pulses.length > 140) return;
        pulses.push({
          from: net.edges[e][0],
          to: net.edges[e][1],
          t: 0,
          speed: 0.018 + Math.random() * 0.02,
          hops,
        });
      }
      glow[node] = 1;
    };

    const draw = () => {
      const dark = document.documentElement.classList.contains('dark');
      const ink = dark ? '148,164,255' : '46,63,225';
      const sy = window.scrollY;
      const mid = sy + H / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const visible = (y: number) => y > sy - 60 && y < sy + H + 60;

      // synapses
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${ink},${dark ? 0.16 : 0.1})`;
      ctx.beginPath();
      for (const [a, b] of net.edges) {
        const A = net.nodes[a],
          B = net.nodes[b];
        if (!visible(A.y) && !visible(B.y)) continue;
        ctx.moveTo(A.x, A.y - sy);
        ctx.lineTo(B.x, B.y - sy);
      }
      ctx.stroke();

      // neurons: brighter near the middle of the screen and when recently fired
      net.nodes.forEach((n, i) => {
        if (!visible(n.y)) return;
        const focus = Math.max(0, 1 - Math.abs(n.y - mid) / (H * 0.6));
        const a = (n.dim ? 0.12 : 0.22) + focus * (n.dim ? 0.08 : 0.3) + glow[i] * 0.6;
        const rad = n.fact ? 4.5 : 1.6 + focus * 1.2 + glow[i] * 2;
        ctx.fillStyle = `rgba(${ink},${Math.min(a, 0.95)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y - sy, rad, 0, Math.PI * 2);
        ctx.fill();
        if (glow[i] > 0.05) {
          ctx.fillStyle = `rgba(${ink},${glow[i] * 0.15})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y - sy, rad + 8 * glow[i], 0, Math.PI * 2);
          ctx.fill();
        }
        if (n.fact) {
          ctx.font = '500 13px Inter, system-ui, sans-serif';
          ctx.fillStyle = dark
            ? `rgba(236,236,234,${0.55 + focus * 0.4})`
            : `rgba(17,17,17,${0.5 + focus * 0.45})`;
          // wrap to the margin's width
          const max = W - n.x - 28;
          let line = '',
            ly = n.y - sy + 4;
          for (const word of n.fact.split(' ')) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > max && line) {
              ctx.fillText(line, n.x + 12, ly);
              line = word;
              ly += 17;
            } else line = test;
          }
          ctx.fillText(line, n.x + 12, ly);
        }
      });

      // signals: a bright head with a short tail
      for (const p of pulses) {
        const A = net.nodes[p.from],
          B = net.nodes[p.to];
        const x = A.x + (B.x - A.x) * p.t,
          y = A.y + (B.y - A.y) * p.t - sy;
        const t0 = Math.max(0, p.t - 0.18);
        ctx.strokeStyle = `rgba(${ink},0.55)`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(A.x + (B.x - A.x) * t0, A.y + (B.y - A.y) * t0 - sy);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(${ink},0.95)`;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (now: number) => {
      raf = 0;
      const sy = window.scrollY;
      const v = sy - lastScroll;
      lastScroll = sy;

      // Scrolling fires neurons just above the middle of the screen, downwards.
      if (Math.abs(v) > 1) {
        idleSince = now;
        const n = Math.min(3, Math.ceil(Math.abs(v) / 40));
        for (let k = 0; k < n; k++) {
          const band = net.nodes
            .map((_, i) => i)
            .filter((i) => {
              const y = net.nodes[i].y - sy;
              return y > H * 0.15 && y < H * 0.55;
            });
          if (band.length) fire(band[Math.floor(Math.random() * band.length)], 3);
        }
      }
      // A fact neuron fires once as its section reaches the middle of the screen.
      for (const id of factIds) {
        const y = net.nodes[id].y - sy;
        if (!fired.has(id) && y < H * 0.6 && y > 0) {
          fired.add(id);
          fire(id, 4);
          idleSince = now;
        }
      }
      // The pointer wakes the nearest neuron now and then.
      if (mx > -9999 && Math.random() < 0.06) {
        let best = -1,
          bd = 90;
        net.nodes.forEach((nd, i) => {
          const d = Math.hypot(nd.x - mx, nd.y - sy - my);
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        if (best >= 0) {
          fire(best, 2);
          idleSince = now;
        }
      }

      pulses = pulses.filter((p) => {
        p.t += p.speed;
        if (p.t < 1) return true;
        if (p.hops > 1) fire(p.to, p.hops - 1);
        else glow[p.to] = 1;
        return false;
      });
      for (let i = 0; i < glow.length; i++) glow[i] *= 0.94;

      draw();
      // Sleep once signals are spent and nothing has moved for a second.
      if (pulses.length || now - idleSince < 1000) raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(step);
    };
    const onScroll = () => (still ? draw() : wake());
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      wake();
    };

    let t = 0;
    const rebuild = () => {
      clearTimeout(t);
      t = window.setTimeout(build, 150);
    };
    build();
    const ro = new ResizeObserver(rebuild);
    ro.observe(document.body);
    window.addEventListener('resize', rebuild);
    window.addEventListener('scroll', onScroll, { passive: true });
    const themeObs = new MutationObserver(() => draw());
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('visibilitychange', wake);
      wake();
    }
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      ro.disconnect();
      themeObs.disconnect();
      window.removeEventListener('resize', rebuild);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [pathname]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
