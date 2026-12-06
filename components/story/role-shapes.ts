/**
 * Point clouds for the role morph, generated in code (no model files to download).
 * Every shape returns exactly `n` points (x,y,z) roughly inside a radius of 1.6.
 */
type Rand = () => number;

/** Small seeded PRNG, so server and every visit build the same shapes. */
export function rng(seed = 7): Rand {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tilt = (out: Float32Array, rx: number, ry: number) => {
  const [cx, sx, cy, sy] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry)];
  for (let i = 0; i < out.length; i += 3) {
    const x = out[i],
      y = out[i + 1],
      z = out[i + 2];
    const y1 = y * cx - z * sx,
      z1 = y * sx + z * cx;
    out[i] = x * cy + z1 * sy;
    out[i + 1] = y1;
    out[i + 2] = -x * sy + z1 * cy;
  }
  return out;
};

/** Engineer: a processor die with traces and pins. */
export function chip(n: number, r: Rand = rng(1)) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = r();
    let x: number,
      y: number,
      z = 0;
    if (k < 0.3) {
      // die surface: a fine grid
      x = (Math.round((r() * 2 - 1) * 20) / 20) * 0.9;
      y = (Math.round((r() * 2 - 1) * 20) / 20) * 0.9;
    } else if (k < 0.5) {
      // die outline, doubled for a crisp edge
      const t = r() * 4,
        s = r() < 0.5 ? 0.95 : 1;
      const e = (t % 1) * 2 - 1;
      [x, y] = t < 1 ? [e * s, s] : t < 2 ? [s, e * s] : t < 3 ? [e * s, -s] : [-s, e * s];
    } else if (k < 0.75) {
      // pins: 12 per side
      const side = Math.floor(r() * 4),
        p = ((Math.floor(r() * 12) + 0.5) / 12) * 2 - 1;
      const out2 = 1.05 + r() * 0.35;
      [x, y] =
        side === 0
          ? [p * 0.9, out2]
          : side === 1
            ? [out2, p * 0.9]
            : side === 2
              ? [p * 0.9, -out2]
              : [-out2, p * 0.9];
    } else {
      // inner core and a few circuit traces
      const lane = (Math.floor(r() * 7) - 3) * 0.2;
      const t = r() * 1.6 - 0.8;
      [x, y] = r() < 0.5 ? [lane, t] : [t, lane];
      if (Math.abs(x) < 0.3 && Math.abs(y) < 0.3) z = 0.12;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z + (r() - 0.5) * 0.03;
  }
  return tilt(out, -0.9, 0.5);
}

/** Educator: an open book, pages fanning from the spine. */
export function book(n: number, r: Rand = rng(2)) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const side = r() < 0.5 ? -1 : 1;
    const page = Math.floor(r() * 6); // a few stacked pages per side
    const u = r(); // 0 at the spine, 1 at the edge
    const y = (r() * 2 - 1) * 1.05;
    const lift = Math.sin(u * Math.PI * 0.85) * (0.42 - page * 0.045);
    const lines = r() < 0.6 ? Math.round(y * 9) / 9 : y; // hint of text lines
    out[i * 3] = side * u * 1.45;
    out[i * 3 + 1] = lines;
    out[i * 3 + 2] = lift - page * 0.02;
  }
  return tilt(out, -1.0, 0.25);
}

/** Researcher: a knowledge network, nodes on a sphere joined to their neighbours. */
export function network(n: number, r: Rand = rng(3)) {
  const nodes: [number, number, number][] = [];
  const m = 38;
  for (let i = 0; i < m; i++) {
    const y = 1 - (i / (m - 1)) * 2,
      rad = Math.sqrt(1 - y * y),
      th = i * 2.399963;
    const s = 1.15 + (r() - 0.5) * 0.3;
    nodes.push([Math.cos(th) * rad * s, y * s, Math.sin(th) * rad * s]);
  }
  const edges: [number, number][] = [];
  nodes.forEach((a, i) =>
    nodes
      .map((b, j) => [j, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])] as const)
      .filter(([j]) => j > i)
      .sort((p, q) => p[1] - q[1])
      .slice(0, 2)
      .forEach(([j]) => edges.push([i, j])),
  );
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let p: number[];
    if (r() < 0.45) {
      const a = nodes[Math.floor(r() * m)],
        g = () => (r() + r() + r() - 1.5) * 0.06;
      p = [a[0] + g(), a[1] + g(), a[2] + g()];
    } else {
      const [ia, ib] = edges[Math.floor(r() * edges.length)],
        t = r();
      const a = nodes[ia],
        b = nodes[ib];
      p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    out.set(p, i * 3);
  }
  return out;
}

/** Connect: a ring, the cloud settling into one shape. */
export function ring(n: number, r: Rand = rng(4)) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2,
      b = r() * Math.PI * 2;
    const tube = r() < 0.85 ? 0.07 : 0.25 * r();
    out[i * 3] = Math.cos(a) * (1.2 + tube * Math.cos(b));
    out[i * 3 + 1] = Math.sin(a) * (1.2 + tube * Math.cos(b));
    out[i * 3 + 2] = tube * Math.sin(b);
  }
  return tilt(out, -1.1, 0.2);
}
