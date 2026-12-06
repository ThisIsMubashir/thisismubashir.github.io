'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

export type Era = {
  label: string;
  title: string;
  detail: string;
  stops: { src: string; name: string }[];
};

/**
 * Chapter one: the path as three eras on one vertical line. The line draws with
 * scroll and each era's node lights up as the line reaches it, so the sequence
 * reads at a glance (studied → taught across Australia → today). Static and fully
 * visible for reduced motion and no-JS.
 */
export function JourneyTrack({ eras }: { eras: Era[] }) {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const el = root.current!;
        gsap.fromTo(
          el.querySelector('[data-line]'),
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
          },
        );
        gsap.utils.toArray<HTMLElement>('[data-era]', el).forEach((era) => {
          const node = era.querySelector('[data-node]');
          gsap.from(era.querySelectorAll('[data-chip]'), {
            y: 16,
            opacity: 0,
            stagger: 0.05,
            duration: 0.6,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: era,
              start: 'top 65%',
              toggleActions: 'play none none reverse',
              toggleClass: { targets: node!, className: 'is-on' },
            },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <ol ref={root} className="journey relative mt-12 space-y-14 pl-10 sm:pl-14">
      <li
        aria-hidden
        className="absolute bottom-2 left-[11px] top-2 w-px bg-ink-200 dark:bg-ink-800 sm:left-[15px]"
      >
        <div data-line className="h-full w-full origin-top bg-brand-600 dark:bg-brand-400" />
      </li>
      {eras.map((era) => (
        <li key={era.label} data-era className="relative">
          <span
            aria-hidden
            data-node
            className="journey-node absolute -left-10 top-1 h-6 w-6 rounded-full border-4 border-white bg-ink-200 shadow dark:border-ink-950 dark:bg-ink-700 sm:-left-14 sm:h-8 sm:w-8"
          />
          <p className="eyebrow">{era.label}</p>
          <h3 className="mt-1 font-serif text-2xl font-bold text-ink-900 dark:text-ink-50 sm:text-3xl">
            {era.title}
          </h3>
          <p className="mt-2 max-w-prose text-ink-600 dark:text-ink-300">{era.detail}</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {era.stops.map((s) => (
              <li
                key={s.name}
                data-chip
                className="surface flex items-center gap-2.5 py-2 pl-2 pr-4"
              >
                <Image
                  src={s.src}
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-md bg-white object-contain p-0.5"
                />
                <span className="text-sm font-medium text-ink-800 dark:text-ink-100">{s.name}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
