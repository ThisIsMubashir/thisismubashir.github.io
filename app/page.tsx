import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Cpu, GraduationCap, Users } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { siteConfig } from '@/lib/utils';
import { buttonClass } from '@/components/ui/button';
import { ProjectCard } from '@/components/project-card';
import {
  formatMonth,
  getCpdEntries,
  getNews,
  getProjects,
  getPublicationStats,
  getPublications,
} from '@/lib/content';
import { CvActions } from '@/components/cv-actions';
import { CountUp } from '@/components/count-up';
import { Marquee } from '@/components/marquee';
import { SplitHeading } from '@/components/split-heading';
import { PublicationCards } from '@/components/publication-cards';
import { ScrollReveal } from '@/components/scroll-reveal';
import { ChapterRail } from '@/components/story/chapter-rail';
import { ClosingScene } from '@/components/story/closing-scene';
import { HeroExit } from '@/components/story/hero-exit';
import { JourneyTrack } from '@/components/story/journey-track';
import { ScrubText } from '@/components/story/scrub-text';

export const metadata = buildMetadata({
  description: siteConfig.description,
  path: '/',
});

// Listed newest first; the story walks it oldest first and ends at Today.
const academicLogos = [
  { src: '/logos/journey/strath.jpeg', name: 'University of Strathclyde Bahrain' },
  { src: '/logos/journey/koi.jpeg', name: "King's Own Institute" },
  { src: '/logos/journey/vit.jpeg', name: 'Victorian Institute of Technology' },
  { src: '/logos/journey/feduni.jpeg', name: 'Federation University Australia' },
  { src: '/logos/journey/usc.jpeg', name: 'University of the Sunshine Coast' },
  { src: '/logos/CQU.png', name: 'CQUniversity' },
  { src: '/logos/SISTC.png', name: 'Sydney International School of Technology & Commerce' },
  { src: '/logos/journey/unsw.jpeg', name: 'UNSW Sydney' },
  { src: '/logos/journey/uet.jpeg', name: 'UET Taxila' },
  { src: '/logos/journey/bahria.jpeg', name: 'Bahria University' },
];

const journey = [...academicLogos].reverse();

const CHAPTERS = [
  { id: 'path', label: 'The path' },
  { id: 'today', label: 'Today' },
  { id: 'work', label: 'The work' },
  { id: 'impact', label: 'The impact' },
  { id: 'world', label: 'In the world' },
  { id: 'next', label: 'What’s next' },
];

const HERO_WORDS = ['Hi,', 'I\u2019m', 'Dr.\u00a0Mubashir', 'Hussain.'];

/** Staggers the CSS hero entrance (see .hero-fade in globals.css). */
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

export default async function HomePage() {
  const [publications, projects, cpd, news, stats] = await Promise.all([
    getPublications(),
    getProjects(),
    getCpdEntries(),
    getNews(),
    getPublicationStats(),
  ]);
  // Talks, outreach and certifications that have a logo — shown as a scrolling strip.
  const highlights = cpd.filter(
    (e) => e.logo && ['talk', 'outreach', 'certification'].includes(e.kind),
  );

  // Featured first; fall back to most-recent if fewer than 3 are flagged.
  const featuredPubs = [
    ...publications.filter((p) => p.featured),
    ...publications.filter((p) => !p.featured),
  ].slice(0, 4);
  const featuredProjects = [
    ...projects.filter((p) => p.featured),
    ...projects.filter((p) => !p.featured),
  ].slice(0, 3);

  return (
    <>
      {/* Prologue. CSS entrance (LCP-safe); recedes on scroll into chapter one. */}
      <HeroExit className="-mt-10 sm:-mt-16">
        <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center pb-10 pt-12 text-center">
          <p
            style={delay(0)}
            className="hero-fade inline-flex items-center rounded-full border border-ink-200/80 bg-white/80 px-4 py-1.5 text-xs font-medium tracking-wide text-ink-600 backdrop-blur dark:border-ink-700/80 dark:bg-ink-900/80 dark:text-ink-300"
          >
            {siteConfig.tagline}
          </p>
          <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-6xl lg:text-8xl">
            <span className="sr-only">Hi, I&apos;m Dr.&nbsp;Mubashir Hussain.</span>
            <span aria-hidden>
              {HERO_WORDS.map((w, i) => (
                <Fragment key={i}>
                  {i > 0 && ' '}
                  <span className="hero-mask">
                    <span className="hero-word" style={{ '--i': i } as React.CSSProperties}>
                      {w}
                    </span>
                  </span>
                </Fragment>
              ))}
            </span>
          </h1>
          <p
            style={delay(450)}
            className="hero-fade mt-5 text-base font-medium text-ink-500 dark:text-ink-300 sm:text-lg"
          >
            Computer Engineer · Lecturer · Researcher
          </p>
          <p
            style={delay(550)}
            className="hero-fade mt-6 max-w-prose text-pretty text-sm text-ink-600 dark:text-ink-300 sm:text-base"
          >
            I teach, supervise, and research at the intersection of computer engineering and
            education — security, artificial intelligence, and teaching &amp; learning.
          </p>
          <div
            style={delay(650)}
            className="hero-fade mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/publications/"
              className={buttonClass({ variant: 'primary', size: 'lg', className: 'rounded-full' })}
            >
              <BookOpen className="h-4 w-4" /> Publications
            </Link>
            <Link
              href="/projects/"
              className={buttonClass({
                variant: 'secondary',
                size: 'lg',
                className: 'rounded-full',
              })}
            >
              <Cpu className="h-4 w-4" /> Projects
            </Link>
            <Link
              href="/contact/"
              className={buttonClass({ variant: 'ghost', size: 'lg', className: 'rounded-full' })}
            >
              Get in touch <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <a
            href="#path"
            style={delay(1000)}
            className="hero-fade mt-14 flex flex-col items-center gap-3 text-xs font-medium uppercase tracking-widest text-ink-500 no-underline hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-100"
          >
            The story so far
            <span aria-hidden className="scroll-cue" />
          </a>
        </section>
      </HeroExit>

      {/* 01 — The path */}
      <section id="path" aria-labelledby="path-heading" className="chapter !pb-16 !pt-0 sm:!pb-24">
        <JourneyTrack stops={journey}>
          <div className="pt-16 sm:pt-24">
            <ChapterHead n={1} id="path-heading" title="The path">
              Ten institutions across Pakistan, Australia and Bahrain: studying engineering, then
              teaching it.
            </ChapterHead>
          </div>
        </JourneyTrack>
      </section>

      {/* 02 — Today */}
      <section id="today" aria-labelledby="today-heading" className="chapter">
        <ChapterHead n={2} id="today-heading" title="Today" />
        <ScrubText
          className="mt-8 max-w-4xl text-balance font-serif text-2xl font-medium leading-snug text-ink-900 dark:text-ink-50 sm:text-4xl"
          text="I lecture at the University of Strathclyde’s Bahrain campus, supervise industry-linked capstones, and research where security, artificial intelligence and education meet."
        />
        <ScrollReveal className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Currently
            icon={<GraduationCap className="h-5 w-5" />}
            label="Now"
            title="Lecturer"
            detail="University of Strathclyde, Bahrain campus"
          />
          <Currently
            icon={<Users className="h-5 w-5" />}
            label="Supervising"
            title="Industry-linked capstones"
            detail="UG and PG projects from proposal to delivery"
          />
          <Currently
            icon={<Cpu className="h-5 w-5" />}
            label="Researching"
            title="Security, AI, teaching & learning"
            detail="Hardware & smart-grid security, AI in HE, game-based learning"
          />
        </ScrollReveal>
      </section>

      {/* 03 — The work */}
      <section id="work" aria-labelledby="work-heading" className="chapter">
        <ChapterHead n={3} id="work-heading" title="The work">
          Research papers and the software and teaching tools built alongside them.
        </ChapterHead>
        {featuredPubs.length > 0 && (
          <>
            <SubHead href="/publications/" link="All publications">
              Selected publications
            </SubHead>
            <PublicationCards pubs={featuredPubs} />
          </>
        )}
        {featuredProjects.length > 0 && (
          <>
            <SubHead href="/projects/" link="All projects">
              Selected projects
            </SubHead>
            <ScrollReveal as="ul" className="grid gap-4 sm:grid-cols-3">
              {featuredProjects.map((p) => (
                <li key={p.slug}>
                  <ProjectCard
                    title={p.title}
                    slug={p.slug}
                    summary={p.summary}
                    current={p.current}
                    repoUrl={p.repoUrl}
                    demoUrl={p.demoUrl}
                    aiAssisted={p.aiAssisted}
                  />
                </li>
              ))}
            </ScrollReveal>
          </>
        )}
      </section>

      {/* 04 — Impact */}
      {stats.count > 0 && (
        <section id="impact" aria-labelledby="impact-heading" className="chapter">
          <ChapterHead n={4} id="impact-heading" title="The impact">
            What the published record adds up to so far.
          </ChapterHead>
          <ScrollReveal as="dl" className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ['Publications', stats.count],
              ['Citations', stats.citations],
              ['h-index', stats.hIndex],
              ['Q1 journal papers', stats.q1],
            ].map(([label, value]) => (
              <div key={label} className="surface flex flex-col-reverse p-5">
                <dt className="mt-1 text-sm text-ink-500 dark:text-ink-400">{label}</dt>
                <dd className="font-serif text-4xl font-bold leading-none text-ink-900 dark:text-ink-50 sm:text-6xl">
                  <CountUp value={value as number} />
                </dd>
              </div>
            ))}
          </ScrollReveal>
          <p className="mt-3 text-xs text-ink-500 dark:text-ink-400">
            Listed works only. Source: {stats.source}, updated {formatMonth(stats.updated)}.
          </p>
        </section>
      )}

      {/* 05 — In the world */}
      <section id="world" aria-labelledby="world-heading" className="chapter">
        <ChapterHead n={stats.count > 0 ? 5 : 4} id="world-heading" title="In the world">
          Talks, outreach, certifications and recent news.
        </ChapterHead>
        {highlights.length > 0 && (
          <>
            <SubHead href="/cpd/" link="All CPD">
              Talks, outreach &amp; certifications
            </SubHead>
            <Marquee label="Talks, outreach and certifications" seconds={highlights.length * 5}>
              {highlights.map((h, i) => (
                <li key={i} className="surface flex w-72 shrink-0 items-center gap-3 p-3">
                  <Image
                    src={h.logo!}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0 rounded-md bg-white object-contain p-0.5"
                  />
                  <p className="line-clamp-2 text-left text-sm font-medium leading-snug text-ink-800 dark:text-ink-100">
                    {h.title.replace(/^(Seminar|Workshop|Training|Industry talk): /, '')}
                  </p>
                </li>
              ))}
            </Marquee>
          </>
        )}
        {news.length > 0 && (
          <>
            <SubHead href="/news/" link="All news">
              Latest news
            </SubHead>
            <ScrollReveal as="ul" className="grid gap-4 sm:grid-cols-3">
              {news.slice(0, 3).map((n) => (
                <li key={n.slug}>
                  <Link
                    href={`/news/#${n.slug}`}
                    className="surface surface-hover block h-full p-5 no-underline"
                  >
                    <p className="text-xs text-ink-500 dark:text-ink-400">
                      {n.kind} · {formatMonth(n.date)}
                    </p>
                    <p className="mt-2 font-serif text-lg font-bold leading-snug text-ink-900 dark:text-ink-50">
                      {n.title}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-600 dark:text-ink-300">
                      {n.summary}
                    </p>
                  </Link>
                </li>
              ))}
            </ScrollReveal>
          </>
        )}
      </section>

      {/* Epilogue */}
      <ClosingScene id="next">
        <div className="container-wide">
          <p data-rise className="text-xs font-semibold uppercase tracking-widest text-brand-300">
            What&apos;s next
          </p>
          <h2
            data-rise
            id="next-heading"
            className="mx-auto mt-4 max-w-3xl text-balance font-serif text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Let&apos;s write the next chapter together.
          </h2>
          <p data-rise className="mx-auto mt-6 max-w-prose text-pretty text-ink-300 sm:text-lg">
            Research collaborations, supervision, guest talks or industry projects: I&apos;m happy
            to hear about them.
          </p>
          <div data-rise className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact/"
              className={buttonClass({ variant: 'primary', size: 'lg', className: 'rounded-full' })}
            >
              Get in touch <ArrowRight className="h-4 w-4" />
            </Link>
            <CvActions download={false} dark />
          </div>
          <p data-rise className="mt-6 text-sm text-ink-400">
            Or{' '}
            <Link href="/cv/" className="font-medium text-white underline">
              read the one-page CV
            </Link>{' '}
            and save it as a PDF.
          </p>
        </div>
      </ClosingScene>

      {/* Last, so its triggers are measured after the journey's pin spacing. */}
      <ChapterRail chapters={CHAPTERS.filter((c) => c.id !== 'impact' || stats.count > 0)} />
    </>
  );
}

function ChapterHead({
  n,
  id,
  title,
  children,
}: {
  n: number;
  id: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header>
      <p className="eyebrow">Chapter {String(n).padStart(2, '0')}</p>
      <SplitHeading id={id} className="chapter-title">
        {title}
      </SplitHeading>
      {children && <p className="chapter-lede">{children}</p>}
    </header>
  );
}

function SubHead({
  href,
  link,
  children,
}: {
  href: string;
  link: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5 mt-14 flex items-end justify-between gap-4">
      <h3 className="subsection-title">{children}</h3>
      <Link
        href={href}
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300"
      >
        {link} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function Currently({
  icon,
  label,
  title,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  detail: string;
}) {
  return (
    <div className="surface p-5">
      <p className="eyebrow flex items-center gap-2">
        {icon} {label}
      </p>
      <p className="mt-2 font-serif text-lg font-medium text-ink-900 dark:text-ink-50">{title}</p>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{detail}</p>
    </div>
  );
}
