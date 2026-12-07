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
        <nav aria-label="Explore" className="mt-10">
          <ul className="flex max-w-lg flex-wrap justify-center gap-x-5 gap-y-2 text-base">
            {words.map((w) => (
              <li key={w.href}>
                <Link
                  href={w.href}
                  className="font-medium text-ink-700 underline decoration-ink-300 underline-offset-4 hover:text-brand-700 hover:decoration-brand-500 dark:text-ink-200 dark:decoration-ink-600 dark:hover:text-brand-300"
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
