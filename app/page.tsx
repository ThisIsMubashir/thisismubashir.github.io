import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { experienceLabel, siteConfig } from '@/lib/utils';
import { getCourses, getPublicationStats } from '@/lib/content';
import { CodeRain } from '@/components/story/code-rain';
import { Showroom } from '@/components/story/showroom';
import { Thread } from '@/components/story/thread';

export const metadata = buildMetadata({
  description: siteConfig.description,
  path: '/',
});

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

export default async function HomePage() {
  const courses = new Set((await getCourses()).map((c) => c.name)).size;
  const stats = await getPublicationStats();

  // What a hiring panel or a collaborator checks first. Every number comes from data/.
  const facts = [
    [
      'PhD',
      'Computer engineering, UNSW Sydney',
      '/publications/hardware-trojan-noc-phd-thesis-2018/',
    ],
    [String(stats.citations), `citations across ${stats.count} papers`, '/publications/'],
    [String(courses), 'courses taught, UG and PG', '/teaching/#courses'],
    [experienceLabel().replace(' years', ''), 'years in university teaching', '/cv/'],
  ];

  const pages = [
    ['/work/', 'All work', 'Every paper, project, course and talk on one wall you can turn.'],
    ['/about/', 'About', 'The path from Pakistan to Australia to Bahrain, and the tools I use.'],
    ['/teaching/', 'Teaching', 'How I teach, and every course by level and area.'],
    ['/publications/', 'Publications', 'Papers with search, filters, citations and DOIs.'],
    ['/projects/', 'Projects', 'Research prototypes, teaching tools and apps.'],
    ['/cpd/', 'Professional development', 'Talks, outreach, peer review and certifications.'],
    ['/news/', 'News', 'Events, talks and short notes on teaching and AI.'],
    ['/cv/', 'CV', 'The one-page CV.'],
    ['/contact/', 'Contact', 'Email and profiles, and what I am available for.'],
  ] as const;

  return (
    <>
      <CodeRain
        words={[
          { href: '/publications/', word: 'Publications' },
          { href: '/teaching/', word: 'Teaching' },
          { href: '/projects/', word: 'Projects' },
          { href: '/about/', word: 'About' },
          { href: '/cv/', word: 'CV' },
          { href: '/contact/', word: 'Contact' },
        ]}
        facts={
          <ul className="hero-fade hero-facts" style={delay(480)}>
            {facts.map(([value, label, href]) => (
              <li key={label}>
                <Link href={href} className="group block no-underline">
                  <span className="block font-serif text-2xl font-bold leading-none text-ink-900 group-hover:text-brand-700 dark:text-ink-50 dark:group-hover:text-brand-300 sm:text-3xl">
                    {value}
                  </span>
                  <span className="mt-1.5 block text-pretty text-sm leading-snug text-ink-600 dark:text-ink-300">
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        }
      >
        <p
          style={delay(120)}
          className="hero-appear text-[clamp(0.875rem,0.3vw+0.8rem,1.125rem)] font-medium text-brand-700 dark:text-brand-300"
        >
          Lecturer at the University of Strathclyde, Bahrain
        </p>
        <h1
          id="home-title"
          className="mt-3 text-balance font-serif text-[clamp(3rem,4.6vw+1rem,6.25rem)] font-bold leading-[1.02] tracking-tight text-ink-900 dark:text-ink-50"
        >
          {/* Lead: the name rises out of a line mask, word by word, with shrinking gaps. */}
          {['Dr.', 'Mubashir', 'Hussain'].map((w, i) => (
            <span key={w}>
              <span className="hero-mask">
                <span className="hero-word" style={delay([0, 90, 150][i])}>
                  {w}
                </span>
              </span>{' '}
            </span>
          ))}
        </h1>
        <p
          style={delay(260)}
          className="hero-fade mt-6 max-w-[clamp(32rem,42vw,44rem)] text-pretty text-[clamp(1rem,0.55vw+0.85rem,1.375rem)] text-ink-600 dark:text-ink-300"
        >
          Educator, researcher and engineer, working where security, artificial intelligence and
          education meet.
        </p>
      </CodeRain>

      <div id="roles">
        <Showroom />
      </div>
      <Thread courses={courses} />

      <section
        id="explore"
        aria-labelledby="explore-heading"
        className="border-t border-ink-100 pt-16 dark:border-ink-800"
      >
        <h2
          id="explore-heading"
          className="font-serif text-3xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-4xl"
        >
          More about my work
        </h2>
        <ul className="mt-8 divide-y divide-ink-100 border-y border-ink-100 dark:divide-ink-800 dark:border-ink-800">
          {pages.map(([href, title, line]) => (
            <li key={href}>
              <Link
                href={href}
                className="group grid gap-1 py-5 no-underline sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
              >
                <span className="font-serif text-xl font-bold text-ink-900 dark:text-ink-50">
                  {title}
                </span>
                <span className="text-ink-600 dark:text-ink-300">{line}</span>
                <ArrowRight
                  aria-hidden
                  className="hidden h-4 w-4 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-600 sm:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
