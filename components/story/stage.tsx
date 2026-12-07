'use client';

import { useRef } from 'react';
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from '@/components/motion/gsap';
import { cn } from '@/lib/utils';
import { morph } from './role-morph';

export interface Scene {
  id: string;
  /** Short name in the scene switcher. */
  name: string;
  title: string;
  sentence: string;
  /** Real values only. The value starts scrambled and decodes on hover, focus or arrival. */
  facts: { value: string; label: string }[];
  actions: React.ReactNode;
}

const CHARS = '01';
const PINNED = `${MOTION_OK} and (min-width: 1024px)`;
const STACKED = `${MOTION_OK} and (max-width: 1023px)`;

/** A random string the length of `text`, spaces kept so the shape of the value shows. */
const noise = (text: string) =>
  text.replace(/\S/g, () => CHARS[Math.floor(Math.random() * CHARS.length)]);

/** Staggers the CSS entrance of the first scene (see .hero-fade in globals.css). */
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

/**
 * The home page hero: one stage that stays in place while scrolling turns it
 * through four scenes, and the particle cloud (role-morph.tsx) changes shape with it.
 *
 * - ≥1024px with motion: the stage pins and scroll scrubs scene to scene, snapping
 *   to each. Tabbing into a scene, or picking it in the switcher, scrolls to it.
 * - Smaller screens: the scenes stack; the cloud changes as each one arrives.
 * - Reduced motion or no JS: the scenes stack as plain sections, nothing scrambled.
 *
 * Facts start as binary noise. On a mouse they decode on hover; on touch they decode
 * when their scene arrives; keyboard focus decodes the whole scene. Screen readers
 * always get the real text (the noise is aria-hidden).
 */
export function Stage({ intro, scenes }: { intro: React.ReactNode; scenes: Scene[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const sceneEls = gsap.utils.toArray<HTMLElement>('.stage-scene', el);
      const links = gsap.utils.toArray<HTMLAnchorElement>('.stage-switch a', el);
      const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      const ciphers = (scene: Element) =>
        Array.from(scene.querySelectorAll<HTMLElement>('[data-cipher]'));
      const decode = (c: HTMLElement) => {
        if (c.dataset.open) return;
        c.dataset.open = '1';
        gsap.to(c, {
          duration: 0.9,
          scrambleText: { text: c.dataset.cipher!, chars: CHARS, speed: 0.5 },
        });
      };
      const setAll = (scene: Element, plain: boolean) =>
        ciphers(scene).forEach((c) => {
          gsap.killTweensOf(c);
          delete c.dataset.open;
          c.textContent = plain ? c.dataset.cipher! : noise(c.dataset.cipher!);
        });

      let active = -1;
      const setActive = (i: number) => {
        if (i === active) return;
        if (active >= 0) setAll(sceneEls[active], false);
        active = i;
        sceneEls.forEach((s, j) => s.toggleAttribute('data-active', j === i));
        links.forEach((a, j) =>
          j === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'),
        );
        if (!hover)
          gsap.delayedCall(0.5, () => active === i && ciphers(sceneEls[i]).forEach(decode));
      };

      // After the stage the page is for reading: the cloud steps away and stops drawing.
      const after = document.getElementById('explore'); // outside the scope, so not a selector string
      const fadeOut = (start: string) =>
        ScrollTrigger.create({
          trigger: after,
          start,
          onEnter: () => gsap.to(morph, { fade: 0, duration: 0.6 }),
          onLeaveBack: () => gsap.to(morph, { fade: 1, duration: 0.6 }),
        });

      const mm = gsap.matchMedia();

      // Both motion layouts: scrambled facts, decoded by hover or keyboard focus.
      mm.add(MOTION_OK, () => {
        sceneEls.forEach((s) => setAll(s, false));
        const off: (() => void)[] = [];
        const on = (t: HTMLElement, type: string, fn: () => void) => {
          t.addEventListener(type, fn);
          off.push(() => t.removeEventListener(type, fn));
        };
        sceneEls.forEach((scene) => {
          on(scene, 'focusin', () => ciphers(scene).forEach(decode));
          if (hover)
            scene
              .querySelectorAll<HTMLElement>('[data-fact]')
              .forEach((f) =>
                on(f, 'pointerenter', () => decode(f.querySelector<HTMLElement>('[data-cipher]')!)),
              );
        });
        return () => {
          off.forEach((f) => f());
          sceneEls.forEach((s) => setAll(s, true)); // reduced motion switched on: real values
        };
      });

      mm.add(PINNED, () => {
        el.classList.add('is-pinned');
        const last = sceneEls.length - 1;
        const tl = gsap.timeline({
          defaults: { duration: 0.25 },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${window.innerHeight * last}`,
            pin: true,
            scrub: 0.6,
            snap: {
              snapTo: 'labels',
              duration: { min: 0.2, max: 0.6 },
              delay: 0.05,
              inertia: false, // land on the nearest scene, never fling past one
              ease: 'power1.inOut',
            },
            invalidateOnRefresh: true,
            onUpdate: (self) => setActive(Math.round(self.progress * last)),
          },
        });
        tl.addLabel('s0', 0);
        for (let i = 1; i <= last; i++) {
          const t = i - 1 + 0.25; // a short hold either side of each change, so a scene can be read
          tl.to(sceneEls[i - 1], { opacity: 0, y: -24, ease: 'power1.in' }, t)
            .fromTo(
              sceneEls[i],
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, ease: 'power1.out' },
              t + 0.25,
            )
            .to(morph, { stage: i, duration: 0.5, ease: 'power1.inOut' }, t)
            .addLabel(`s${i}`, i);
        }
        setActive(0);

        const st = tl.scrollTrigger!;
        const at = (i: number) => st.start + ((st.end - st.start) * i) / last;
        const off = sceneEls.map((scene, i) => {
          // Tabbing into a scene that is off stage brings it on.
          const onFocus = () =>
            i !== active && window.scrollTo({ top: at(i), behavior: 'instant' });
          scene.addEventListener('focusin', onFocus);
          return () => scene.removeEventListener('focusin', onFocus);
        });
        links.forEach((a, i) => {
          a.onclick = (e) => {
            e.preventDefault();
            window.scrollTo({ top: at(i), behavior: 'smooth' });
          };
        });
        const fade = fadeOut('top 70%');
        return () => {
          off.forEach((f) => f());
          links.forEach((a) => (a.onclick = null));
          fade.kill();
          el.classList.remove('is-pinned');
          sceneEls.forEach((s) => s.removeAttribute('data-active'));
          active = -1;
        };
      });

      mm.add(STACKED, () => {
        const triggers = sceneEls.map((scene, i) =>
          ScrollTrigger.create({
            trigger: scene,
            start: 'top 60%',
            end: 'bottom 40%',
            onToggle: (self) => {
              if (!self.isActive) return;
              gsap.to(morph, { stage: i, duration: 0.9, ease: 'power2.inOut' });
              setActive(i);
            },
          }),
        );
        const fade = fadeOut('top 60%');
        return () => {
          triggers.forEach((t) => t.kill());
          fade.kill();
          active = -1;
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="stage-title" className="stage">
      <div className="stage-frame">
        {intro}
        <div className="stage-scenes">
          {scenes.map((s, i) => (
            <article
              key={s.id}
              id={`scene-${s.id}`}
              aria-labelledby={`scene-${s.id}-title`}
              className="stage-scene"
            >
              <div style={delay(160)} className={cn(i === 0 && 'hero-fade')}>
                <h2 id={`scene-${s.id}-title`} className="stage-title">
                  {s.title}
                </h2>
                <p className="mt-5 max-w-lg text-pretty text-base text-ink-600 dark:text-ink-300 sm:text-lg">
                  {s.sentence}
                </p>
              </div>
              {s.facts.length > 0 && (
                <dl
                  style={delay(320)}
                  className={cn(
                    'mt-8 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-200/70 pt-5 dark:border-ink-800',
                    i === 0 && 'hero-fade',
                  )}
                >
                  {s.facts.map((f) => (
                    <div key={f.label} data-fact className="flex flex-col">
                      <dt className="order-last mt-1 text-sm text-ink-500 dark:text-ink-400">
                        {f.label}
                      </dt>
                      <dd className="font-serif text-3xl font-bold tabular-nums text-ink-900 dark:text-ink-50">
                        <span className="sr-only">{f.value}</span>
                        <span aria-hidden data-cipher={f.value}>
                          {f.value}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <div
                style={delay(440)}
                className={cn('mt-8 flex flex-wrap items-center gap-3', i === 0 && 'hero-fade')}
              >
                {s.actions}
              </div>
            </article>
          ))}
        </div>
        <nav aria-label="Scenes" className="stage-switch">
          <ol>
            {scenes.map((s) => (
              <li key={s.id}>
                <a href={`#scene-${s.id}`}>{s.name}</a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
