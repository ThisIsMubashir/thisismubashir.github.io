import Link from 'next/link';

export interface RainWord {
  href: string;
  word: string;
}

/**
 * The home page's first screen: the name and a plain menu of the inner pages, over the
 * site-wide code rain (components/background-rain.tsx).
 */
export function CodeRain({ words, children }: { words: RainWord[]; children: React.ReactNode }) {
  return (
    <section aria-labelledby="home-title" className="rain">
      <div className="rain-copy">
        {children}
        <nav aria-label="Explore" className="mt-12">
          <ul className="flex max-w-2xl flex-wrap justify-center gap-3 text-base">
            {words.map((w) => (
              <li key={w.href}>
                <Link
                  href={w.href}
                  className="inline-block rounded-full border border-ink-200 bg-white/80 px-4 py-2 font-medium text-ink-800 backdrop-blur transition-colors hover:border-brand-500 hover:text-brand-700 dark:border-ink-700 dark:bg-ink-900/70 dark:text-ink-100 dark:hover:border-brand-400 dark:hover:text-brand-300"
                >
                  {w.word}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
