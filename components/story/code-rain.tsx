import { ChevronDown } from 'lucide-react';
import Link from 'next/link';

export interface RainWord {
  href: string;
  word: string;
}

/**
 * The home page's first screen: the name and a plain menu of the inner pages, over the
 * site-wide code rain (components/background-rain.tsx).
 */
export function CodeRain({
  words,
  facts,
  children,
}: {
  words: RainWord[];
  /** Key facts under the menu. */
  facts?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby="home-title" className="rain">
      <div className="rain-copy">
        {children}
        <nav
          aria-label="Explore"
          className="hero-fade mt-10"
          style={{ '--d': '380ms' } as React.CSSProperties}
        >
          <ul className="flex max-w-2xl flex-wrap justify-center gap-x-[clamp(1.25rem,1.6vw,2rem)] gap-y-2 text-[clamp(1rem,0.35vw+0.9rem,1.25rem)]">
            {words.map((w) => (
              <li key={w.href}>
                <Link
                  href={w.href}
                  className="link-sweep font-medium text-ink-700 underline decoration-ink-300 underline-offset-4 hover:text-brand-700 hover:decoration-brand-500 dark:text-ink-200 dark:decoration-ink-600 dark:hover:text-brand-300"
                >
                  {w.word}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {facts}
      </div>
      <a
        href="#roles"
        className="scroll-cue hero-appear"
        style={{ '--d': '650ms' } as React.CSSProperties}
      >
        <ChevronDown aria-hidden className="h-5 w-5" />
        <span className="sr-only">Scroll down to the showroom</span>
      </a>
    </section>
  );
}
