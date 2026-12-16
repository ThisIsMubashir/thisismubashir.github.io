'use client';

import { useRef } from 'react';
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from '@/components/motion/gsap';
import { morph } from './morph';

export interface Scene {
  id: string;
  /** Short name in the scene switcher. */
  name: string;
  title: string;
  sentence: string;
  facts: { value: string; label: string }[];
  actions: React.ReactNode;
}

const PINNED = `${MOTION_OK} and (min-width: 1024px)`;
const STACKED = `${MOTION_OK} and (max-width: 1023px)`;

/**
 * Below the code rain: one stage that stays in place while scrolling turns it
 * through four scenes, and the line object (line-object.tsx) changes shape with it.
 *
 * - ≥1024px with motion: the stage pins and scroll scrubs scene to scene, snapping
 *   to each. Tabbing into a scene, or picking it in the switcher, scrolls to it.
 * - Smaller screens: the scenes stack; the object changes as each one arrives.
 * - Reduced motion or no JS: the scenes stack as plain sections.
 */
export function Stage({ scenes }: { scenes: Scene[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const sceneEls = gsap.utils.toArray<HTMLElement>('.stage-scene', el);
      const links = gsap.utils.toArray<HTMLAnchorElement>('.stage-switch a', el);
      let active = -1;
      const setActive = (i: number) => {
        if (i === active) return;
        active = i;
        sceneEls.forEach((s, j) => s.toggleAttribute('data-active', j === i));
        links.forEach((a, j) =>
          j === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'),
        );
      };

      // The object belongs to the stage: it fades in as the stage arrives and away after it.
      const after = document.getElementById('explore'); // outside the scope, so not a selector string
      const showCloud = (start: string, end?: () => number) =>
        ScrollTrigger.create({
          trigger: el,
          start,
          ...(end ? { end } : { endTrigger: after, end: start }),
          onToggle: (self) => gsap.to(morph, { fade: self.isActive ? 1 : 0, duration: 0.6 }),
        });

      const mm = gsap.matchMedia();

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
          tl.to(sceneEls[i - 1], { opacity: 0, y: -24, ease: 'power1.out' }, t)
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
        // Pinned, the end is read off the pin itself: #explore would be measured before
        // the pin's spacing exists and the object would vanish after the first scene.
        const fade = showCloud('top 70%', () => st.end + window.innerHeight * 0.3);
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
        const fade = showCloud('top 60%');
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
    <section ref={root} id="roles" aria-label="Four roles" className="stage">
      <div className="stage-frame">
        <div className="stage-scenes">
          {scenes.map((s) => (
            <article
              key={s.id}
              id={`scene-${s.id}`}
              aria-labelledby={`scene-${s.id}-title`}
              className="stage-scene"
            >
              <div>
                <h2 id={`scene-${s.id}-title`} className="stage-title">
                  {s.title}
                </h2>
                <p className="mt-5 max-w-lg text-pretty text-base text-ink-600 dark:text-ink-300 sm:text-lg">
                  {s.sentence}
                </p>
              </div>
              {s.facts.length > 0 && (
                <dl className="mt-8 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-200/70 pt-5 dark:border-ink-800">
                  {s.facts.map((f) => (
                    <div key={f.label} className="flex flex-col">
                      <dt className="order-last mt-1 text-sm text-ink-500 dark:text-ink-400">
                        {f.label}
                      </dt>
                      <dd className="font-serif text-3xl font-bold tabular-nums text-ink-900 dark:text-ink-50">
                        {f.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">{s.actions}</div>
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
