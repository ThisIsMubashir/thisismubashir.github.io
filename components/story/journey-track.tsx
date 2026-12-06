'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';

type Stop = { src: string; name: string };

/**
 * Chapter one: the academic path as one continuous line.
 *
 * Wide screens with motion allowed: the section pins and vertical scroll walks the
 * reader sideways along the path; a line draws underneath and each stop comes into
 * focus as it reaches the middle. Everywhere else (phones, reduced motion, no JS):
 * a plain wrapped grid with the same content and order.
 *
 * Stops are not focusable, so keyboard users never land on an off-screen card.
 */
export function JourneyTrack({ stops, children }: { stops: Stop[]; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOTION_OK} and (min-width: 768px)`, () => {
        const el = root.current!;
        const pinEl = el.firstElementChild as HTMLElement;
        const track = el.querySelector<HTMLElement>('[data-track]')!;
        el.dataset.pinned = '';
        const distance = () => Math.max(0, track.scrollWidth - el.clientWidth);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: () => `+=${distance() + window.innerHeight * 0.4}`,
            pin: pinEl, // the inner box: pinning the full-bleed root would copy its negative margins
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track, { x: () => -distance(), duration: 1 }, 0).fromTo(
          el.querySelector('[data-line]'),
          { scaleX: 0 },
          { scaleX: 1, duration: 1 },
          0,
        );

        // Each stop sharpens as it travels from the right edge towards the centre.
        gsap.utils.toArray<HTMLElement>('[data-stop]', el).forEach((stop) => {
          gsap.fromTo(
            stop,
            { opacity: 0.25, scale: 0.9 },
            {
              opacity: 1,
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: stop,
                containerAnimation: tl,
                start: 'left 95%',
                end: 'left 55%',
                scrub: true,
              },
            },
          );
        });

        return () => {
          delete el.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="journey">
      <div className="journey-inner">
        {children}
        <div className="journey-rail">
          <ol data-track className="journey-track">
            {stops.map((s, i) => (
              <li key={s.name} data-stop className="surface journey-stop">
                <span className="font-mono text-xs text-ink-400">
                  {String(i + 1).padStart(2, '0')}
                  {i === stops.length - 1 && (
                    <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 font-sans font-semibold text-white">
                      Today
                    </span>
                  )}
                </span>
                <Image
                  src={s.src}
                  alt=""
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-lg bg-white object-contain p-1"
                />
                <p className="text-balance text-sm font-medium leading-snug text-ink-800 dark:text-ink-100">
                  {s.name}
                </p>
              </li>
            ))}
          </ol>
          <div aria-hidden className="journey-line">
            <div data-line className="journey-line-fill" />
          </div>
        </div>
      </div>
    </div>
  );
}
