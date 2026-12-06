'use client';

import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from '@/components/motion/gsap';

type Chapter = { id: string; label: string };

/**
 * A fixed table of contents on wide screens that doubles as the story's progress:
 * the current chapter is marked (aria-current) and a line fills as the reader moves
 * through the page. Plain anchor links work without JS.
 *
 * Render it after the chapters, so its triggers are measured after any pin spacing.
 */
export function ChapterRail({ chapters }: { chapters: Chapter[] }) {
  const line = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useGSAP(() => {
    const first = document.getElementById(chapters[0].id);
    const last = document.getElementById(chapters[chapters.length - 1].id);
    if (!first || !last) return;

    chapters.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(id),
      });
    });
    // Above the first chapter: back to the hero, hide the rail.
    ScrollTrigger.create({
      trigger: first,
      start: 'top 55%',
      onLeaveBack: () => setActive(null),
    });

    // A deep link (/#work) jumped before the journey's pin spacing existed; land it again.
    const target =
      location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();

    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: first,
            start: 'top 55%',
            endTrigger: last,
            end: 'bottom bottom',
            scrub: true,
          },
        },
      );
    });
  });

  return (
    <nav
      aria-label="Chapters on this page"
      className={cn(
        'fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 transition-opacity duration-500 xl:block 2xl:left-10',
        // Hidden over the hero and over the closing scene, which ends the story on its own.
        active && active !== chapters[chapters.length - 1].id
          ? 'opacity-100'
          : 'invisible opacity-0',
      )}
    >
      <div className="relative pl-5">
        <div aria-hidden className="absolute inset-y-1 left-0 w-px bg-ink-200 dark:bg-ink-800">
          <div
            ref={line}
            className="h-full w-full origin-top bg-brand-600 motion-reduce:hidden dark:bg-brand-400"
          />
        </div>
        <ol className="space-y-3">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={active === c.id ? 'location' : undefined}
                className={cn(
                  'group flex items-baseline gap-2 text-xs no-underline transition-colors',
                  active === c.id
                    ? 'font-semibold text-ink-900 dark:text-ink-50'
                    : 'text-ink-400 hover:text-ink-700 dark:text-ink-500 dark:hover:text-ink-200',
                )}
              >
                <span className="font-mono">{String(i + 1).padStart(2, '0')}</span>
                {c.label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
