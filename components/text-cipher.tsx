'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Pause, Play } from 'lucide-react';
import { MOTION_OK, gsap } from '@/components/motion/gsap';

/**
 * Inner pages: body text starts as cipher and decodes where you point, focus or scroll
 * (a line 70% down the viewport). Back at the very top, everything below re-scrambles.
 *
 * The real text never changes: it is only made transparent while an aria-hidden copy
 * shows the cipher on top. So screen readers, search engines, copy and paste, links and
 * layout (no shift when it decodes) all see the plain page. React-owned nodes are never
 * mutated; the copies live in one layer appended to <body>.
 * Reduced motion, no JS, the home page, or the stop button: plain text.
 */

const BLOCKS = 'p, li, h2, h3, h4, dt, dd, td, th, blockquote, figcaption, summary';
const SKIP =
  'nav, form, button, input, select, textarea, svg, [aria-hidden], .sr-only, [data-no-cipher]';
const KEY = 'text-cipher';
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

const noise = (t: string) =>
  t
    .replace(/[a-z]/gi, (c) => {
      const r = LETTERS[(Math.random() * 26) | 0];
      return c === c.toUpperCase() ? r.toUpperCase() : r;
    })
    .replace(/\d/g, () => (Math.random() < 0.5 ? '0' : '1'));

interface Cipher {
  copy: HTMLElement;
  leaves: { span: HTMLSpanElement; text: string }[];
  tween?: gsap.core.Tween;
}

// Skips closed accordions, hidden tabs and anything else not on screen as laid out.
const shown = (el: HTMLElement) =>
  el.getClientRects().length > 0 &&
  (!('checkVisibility' in el) ||
    el.checkVisibility({ checkOpacity: true, visibilityProperty: true }));

function textBlocks(main: HTMLElement) {
  const out = new Set<HTMLElement>();
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!n.nodeValue?.trim() || !el || el.closest(SKIP)) continue;
    const block = el.closest<HTMLElement>(BLOCKS);
    if (block && main.contains(block) && shown(block)) out.add(block);
  }
  // Innermost wins: an li holding a p is handled through the p.
  return [...out].filter((b) => ![...out].some((o) => o !== b && b.contains(o)));
}

function run(main: HTMLElement) {
  const layer = document.createElement('div');
  layer.className = 'cipher-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const live = new Map<HTMLElement, Cipher>();
  const line = () => window.innerHeight * 0.7;

  const place = (block: HTMLElement, c: Cipher) => {
    const r = block.getBoundingClientRect();
    Object.assign(c.copy.style, {
      top: `${r.top + window.scrollY}px`,
      left: `${r.left + window.scrollX}px`,
      width: `${r.width}px`,
    });
  };

  const drop = (block: HTMLElement) => {
    const c = live.get(block);
    if (!c) return;
    c.tween?.kill();
    c.copy.remove();
    block.removeAttribute('data-ciphered');
    live.delete(block);
  };

  const scramble = (block: HTMLElement) => {
    if (live.has(block) || !block.isConnected) return;
    const cs = getComputedStyle(block);
    const copy = block.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    copy.querySelectorAll(SKIP).forEach((e) => e.remove());
    Object.assign(copy.style, {
      position: 'absolute',
      margin: '0',
      font: cs.font,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      textAlign: cs.textAlign,
      textTransform: cs.textTransform,
      padding: cs.padding,
      boxSizing: 'border-box',
      listStyle: 'none',
      // One-line labels (chips, numbers) must stay one line even though noise is wider.
      whiteSpace:
        block.getClientRects().length === 1 &&
        block.getBoundingClientRect().height <
          parseFloat(cs.lineHeight) * 1.6 + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
          ? 'nowrap'
          : cs.whiteSpace,
    });
    const leaves: Cipher['leaves'] = [];
    const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    for (let n = walk.nextNode(); n; n = walk.nextNode()) nodes.push(n as Text);
    for (const n of nodes) {
      if (!n.nodeValue?.trim()) continue;
      const span = document.createElement('span');
      span.textContent = noise(n.nodeValue);
      leaves.push({ span, text: n.nodeValue });
      n.replaceWith(span);
    }
    const c: Cipher = { copy, leaves };
    layer.appendChild(copy);
    place(block, c);
    block.setAttribute('data-ciphered', '');
    live.set(block, c);
  };

  // Decode left to right; the undecoded tail stays noise with its spaces, so lines wrap
  // the way the real text does.
  const reveal = (block: HTMLElement, delay = 0) => {
    const c = live.get(block);
    if (!c || c.tween) return;
    const len = c.leaves.reduce((s, l) => s + l.text.length, 0);
    const at = { p: 0 };
    c.tween = gsap.to(at, {
      p: 1,
      delay,
      duration: Math.min(1.2, 0.4 + len / 400),
      ease: 'power1.inOut',
      onUpdate: () => {
        for (const l of c.leaves) {
          const k = Math.round(at.p * l.text.length);
          l.span.textContent = l.text.slice(0, k) + noise(l.text.slice(k));
        }
      },
      onComplete: () => drop(block),
    });
  };

  let blocks = textBlocks(main);
  // Reveal everything that has reached the line (or was scrolled past in one jump).
  const check = () => {
    let i = 0;
    for (const b of live.keys())
      if (b.getBoundingClientRect().top < line()) reveal(b, Math.min(i++ * 0.05, 0.4));
  };
  const onPoint = (e: Event) => {
    const b = (e.target as Element).closest?.<HTMLElement>('[data-ciphered]');
    if (b) reveal(b);
  };

  const scrambleBelow = () => {
    for (const b of blocks) if (b.getBoundingClientRect().top > line()) scramble(b);
  };
  scrambleBelow();
  check();
  main.addEventListener('pointerover', onPoint);
  main.addEventListener('focusin', onPoint);

  // Back at the very top: scramble again what sits below the reveal line.
  let away = false;
  let tick = 0;
  const onScroll = () => {
    if (window.scrollY > window.innerHeight * 0.5) away = true;
    else if (away && window.scrollY < 4) {
      away = false;
      scrambleBelow();
    }
    cancelAnimationFrame(tick);
    tick = requestAnimationFrame(check);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Keep copies glued to their blocks when layout or content changes (filters, fonts, resize).
  let raf = 0;
  const sync = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      for (const [b, c] of live) {
        if (b.isConnected && shown(b)) place(b, c);
        else drop(b);
      }
      blocks = textBlocks(main);
    });
  };
  const ro = new ResizeObserver(sync);
  ro.observe(main);
  const mo = new MutationObserver(sync);
  mo.observe(main, { childList: true, subtree: true, characterData: true });

  return () => {
    ro.disconnect();
    mo.disconnect();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(tick);
    main.removeEventListener('pointerover', onPoint);
    main.removeEventListener('focusin', onPoint);
    window.removeEventListener('scroll', onScroll);
    [...live.keys()].forEach(drop);
    layer.remove();
  };
}

const isOn = () => localStorage.getItem(KEY) !== 'off';
const subscribe = (cb: () => void) => {
  window.addEventListener(KEY, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(KEY, cb);
    window.removeEventListener('storage', cb);
  };
};

/** Rendered once in the layout; does nothing on the home page. */
export function TextCipher() {
  const path = usePathname();
  const on = useSyncExternalStore(subscribe, isOn, () => true);
  const inner = path !== '/';

  useEffect(() => {
    if (!inner || !on || !matchMedia(MOTION_OK).matches) return;
    const main = document.getElementById('main');
    return main ? run(main) : undefined;
  }, [inner, on, path]);

  if (!inner) return null;
  const toggle = () => {
    localStorage.setItem(KEY, on ? 'off' : 'on');
    window.dispatchEvent(new Event(KEY));
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={on ? 'Stop text effect' : 'Play text effect'}
      className="cipher-toggle motion-only"
    >
      {on ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
      <span className="hidden sm:inline">{on ? 'Stop text effect' : 'Play text effect'}</span>
    </button>
  );
}
