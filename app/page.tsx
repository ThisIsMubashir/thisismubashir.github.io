import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { experienceLabel, siteConfig } from '@/lib/utils';
import { buttonClass } from '@/components/ui/button';
import { getCourses, getCpdEntries, getProjects, getPublicationStats } from '@/lib/content';
import { CvActions } from '@/components/cv-actions';
import { LineObject } from '@/components/story/line-object';
import { CodeRain } from '@/components/story/code-rain';
import { Stage, type Scene } from '@/components/story/stage';

export const metadata = buildMetadata({
  description: siteConfig.description,
  path: '/',
});

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

const LANGUAGES = ['Python', 'C', 'C++', 'JavaScript', 'PHP', 'Verilog', 'VHDL'];

function Go({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={buttonClass({ variant: 'primary', size: 'lg', className: 'rounded-full' })}
    >
      {children} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export default async function HomePage() {
  const [stats, projects, courses, cpd] = await Promise.all([
    getPublicationStats(),
    getProjects(),
    getCourses(),
    getCpdEntries(),
  ]);
  const talks = cpd.filter((e) => e.kind === 'talk').length;
  const languages = new Set(
    projects.flatMap((p) => p.tags ?? []).filter((t) => LANGUAGES.includes(t)),
  ).size;

  // Order chosen by Mubashir: educator first. Every value is computed from the site's data.
  const scenes: Scene[] = [
    {
      id: 'educator',
      name: 'Educator',
      title: 'Educator.',
      sentence:
        '“I see teaching as a shared process of thinking, exploring, and making sense of ideas together.”',
      facts: [
        { value: experienceLabel().replace(' years', ''), label: 'years teaching' },
        { value: String(courses.length), label: 'courses taught' },
        { value: String(talks), label: 'talks and workshops' },
      ],
      actions: <Go href="/teaching/">Teaching and courses</Go>,
    },
    {
      id: 'researcher',
      name: 'Researcher',
      title: 'Researcher.',
      sentence:
        'Research where security, artificial intelligence and education meet, from hardware Trojans to quantum-safe smart grids.',
      facts:
        stats.count > 0
          ? [
              { value: String(stats.count), label: 'publications' },
              { value: String(stats.citations), label: 'citations' },
              { value: String(stats.hIndex), label: 'h-index' },
            ]
          : [],
      actions: <Go href="/publications/">Publications</Go>,
    },
    {
      id: 'engineer',
      name: 'Engineer',
      title: 'Engineer.',
      sentence:
        'From Verilog and microcontroller boards to web apps and AI agents, built alongside the research and teaching.',
      facts: [
        { value: String(projects.length), label: 'projects' },
        { value: String(projects.filter((p) => p.demoUrl).length), label: 'live demos' },
        { value: String(languages), label: 'languages, Verilog to Python' },
      ],
      actions: <Go href="/projects/">Projects</Go>,
    },
    {
      id: 'connect',
      name: 'Let’s talk',
      title: 'Let’s talk.',
      sentence:
        'Research collaborations, supervision, guest talks or industry projects: I’m happy to hear about them.',
      facts: [],
      actions: (
        <>
          <Go href="/contact/">Get in touch</Go>
          <Link
            href="/cv/"
            className={buttonClass({ variant: 'secondary', size: 'lg', className: 'rounded-full' })}
          >
            CV
          </Link>
          <CvActions />
        </>
      ),
    },
  ];

  const pages = [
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
      <LineObject />

      <CodeRain
        words={[
          { href: '/publications/', word: 'Publications' },
          { href: '/teaching/', word: 'Teaching' },
          { href: '/projects/', word: 'Projects' },
          { href: '/about/', word: 'About' },
          { href: '/cv/', word: 'CV' },
          { href: '/contact/', word: 'Contact' },
        ]}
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

      <Stage scenes={scenes} />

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
