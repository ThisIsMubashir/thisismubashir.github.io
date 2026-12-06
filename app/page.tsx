import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Cpu, FileText, GraduationCap, Users } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { cn, experienceLabel, siteConfig } from '@/lib/utils';
import { buttonClass } from '@/components/ui/button';
import { ProjectCard } from '@/components/project-card';
import {
  formatMonth,
  getCourses,
  getCpdEntries,
  getNews,
  getProjects,
  getPublicationStats,
  getPublications,
} from '@/lib/content';
import { TeachingAreas } from '@/components/teaching-areas';
import { CvActions } from '@/components/cv-actions';
import { CountUp } from '@/components/count-up';
import { Marquee } from '@/components/marquee';
import { SplitHeading } from '@/components/split-heading';
import { PublicationCards } from '@/components/publication-cards';
import { ScrollReveal } from '@/components/scroll-reveal';
import { ChapterRail } from '@/components/story/chapter-rail';
import { ClosingScene } from '@/components/story/closing-scene';
import { HeroExit } from '@/components/story/hero-exit';
import { JourneyTrack, type Era } from '@/components/story/journey-track';
import { ScrubText } from '@/components/story/scrub-text';

export const metadata = buildMetadata({
  description: siteConfig.description,
  path: '/',
});

const L = {
  bahria: { src: '/logos/journey/bahria.jpeg', name: 'Bahria University' },
  uet: { src: '/logos/journey/uet.jpeg', name: 'UET Taxila' },
  unsw: { src: '/logos/journey/unsw.jpeg', name: 'UNSW Sydney' },
  sistc: { src: '/logos/SISTC.png', name: 'SISTC' },
  cqu: { src: '/logos/CQU.png', name: 'CQUniversity' },
  usc: { src: '/logos/journey/usc.jpeg', name: 'University of the Sunshine Coast' },
  fed: { src: '/logos/journey/feduni.jpeg', name: 'Federation University' },
  vit: { src: '/logos/journey/vit.jpeg', name: 'Victorian Institute of Technology' },
  koi: { src: '/logos/journey/koi.jpeg', name: "King's Own Institute" },
  strath: { src: '/logos/journey/strath.jpeg', name: 'University of Strathclyde Bahrain' },
};

// Facts from the About page. Bahria's place in the "studied" era is an assumption to confirm.
const ERAS: Era[] = [
  {
    label: 'Studied',
    title: 'Computer engineering, all the way to a PhD',
    detail:
      'An MS at UET Taxila, then a PhD at UNSW Sydney on runtime hardware-Trojan detection for Network-on-Chip multiprocessors.',
    stops: [L.bahria, L.uet, L.unsw],
  },
  {
    label: 'Taught',
    title: 'Teaching across Australia',
    detail:
      'From casual tutor at UNSW to Senior Lecturer and Head of Program (Postgraduate IT) at King’s Own Institute, leading curriculum, accreditation and capstones.',
    stops: [L.sistc, L.cqu, L.usc, L.fed, L.vit, L.koi],
  },
  {
    label: 'Today',
    title: 'Lecturer at Strathclyde, Bahrain campus',
    detail:
      'Teaching computer and information sciences, supervising capstones and building research.',
    stops: [L.strath],
  },
];

const CHAPTERS = [
  { id: 'about', label: 'The path' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'research', label: 'Research' },
  { id: 'impact', label: 'The impact' },
  { id: 'world', label: 'In the world' },
  { id: 'contact', label: 'Contact' },
];

const HERO_WORDS = ['Engineer.', 'Educator.', 'Researcher.'];

/** Staggers the CSS hero entrance (see .hero-fade in globals.css). */
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

export default async function HomePage() {
  const [publications, projects, cpd, news, stats, courses] = await Promise.all([
    getPublications(),
    getProjects(),
    getCpdEntries(),
    getNews(),
    getPublicationStats(),
    getCourses(),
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
      {/* Prologue. CSS entrance (LCP-safe); the role morph forms beside it, then it recedes on scroll. */}
      <HeroExit className="-mt-10 sm:-mt-16">
        <section className="flex min-h-[calc(100svh-4.5rem)] flex-col justify-center pb-10 pt-16">
          <p style={delay(0)} className="hero-fade eyebrow">
            Lecturer at the University of Strathclyde, Bahrain
          </p>
          <h1 className="mt-5 max-w-2xl text-balance font-serif font-bold tracking-tight text-ink-900 dark:text-ink-50">
            <span style={delay(80)} className="hero-fade block text-2xl font-semibold sm:text-3xl">
              Dr. Mubashir Hussain
            </span>
            <span className="sr-only">Engineer, educator, researcher.</span>
            <span
              aria-hidden
              className="mt-2 block text-5xl leading-[1.02] sm:text-7xl lg:text-[5.5rem]"
            >
              {HERO_WORDS.map((w, i) => (
                <span key={w} className="hero-mask mr-[0.22em]">
                  <span
                    className={cn('hero-word', i === 0 && 'text-brand-600 dark:text-brand-400')}
                    style={{ '--i': i + 1 } as React.CSSProperties}
                  >
                    {w}
                  </span>
                </span>
              ))}
            </span>
          </h1>
          <p
            style={delay(500)}
            className="hero-fade mt-7 max-w-xl text-pretty text-base text-ink-600 dark:text-ink-300 sm:text-lg"
          >
            I build secure, intelligent systems, teach the engineers who will build the next ones,
            and research where security, artificial intelligence and education meet.
          </p>
          <div style={delay(620)} className="hero-fade mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/publications/"
              className={buttonClass({ variant: 'primary', size: 'lg', className: 'rounded-full' })}
            >
              <BookOpen className="h-4 w-4" /> Explore the research
            </Link>
            <Link
              href="/cv/"
              className={buttonClass({
                variant: 'secondary',
                size: 'lg',
                className: 'rounded-full',
              })}
            >
              <FileText className="h-4 w-4" /> Short CV
            </Link>
            <Link
              href="/contact/"
              className={buttonClass({ variant: 'ghost', size: 'lg', className: 'rounded-full' })}
            >
              Get in touch <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* The facts a committee looks for first, readable in five seconds. */}
          <dl
            style={delay(760)}
            className="hero-fade mt-14 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-5 border-t border-ink-200/70 pt-6 dark:border-ink-800 sm:grid-cols-4"
          >
            {[
              [experienceLabel().replace(' years', ''), 'years teaching'],
              ['PhD', 'UNSW Sydney'],
              ...(stats.count > 0
                ? [
                    [String(stats.count), 'publications'],
                    [String(stats.hIndex), 'h-index'],
                  ]
                : []),
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="text-xs text-ink-500 dark:text-ink-400">{l}</dt>
                <dd className="font-serif text-3xl font-bold text-ink-900 dark:text-ink-50">{v}</dd>
              </div>
            ))}
          </dl>

          <a
            href="#about"
            style={delay(1000)}
            className="hero-fade mt-12 flex w-max items-center gap-3 text-sm font-medium text-ink-500 no-underline hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-100"
          >
            <span aria-hidden className="scroll-cue !mx-0" />
            Scroll the story
          </a>
        </section>
      </HeroExit>

      {/* 01 — The path */}
      <section
        id="about"
        aria-labelledby="about-heading"
        data-fact="PhD, UNSW Sydney"
        className="chapter"
      >
        <ChapterHead n={1} id="about-heading" title="The path">
          From engineering student to programme leader, across Pakistan, Australia and Bahrain.
        </ChapterHead>
        <JourneyTrack eras={ERAS} />
        <Link
          href="/about/"
          className="mt-10 inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300"
        >
          Full bio and technical skills <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* 02 — Teaching */}
      <section
        id="teaching"
        aria-labelledby="teaching-heading"
        data-fact={`${experienceLabel()} teaching`}
        className="chapter"
      >
        <ChapterHead n={2} id="teaching-heading" title="Teaching" />
        <ScrubText
          className="mt-8 max-w-2xl text-balance font-serif text-2xl font-medium leading-snug text-ink-900 dark:text-ink-50 sm:text-4xl"
          text="“I see teaching as a shared process of thinking, exploring, and making sense of ideas together.”"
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
        <SubHead href="/teaching/" link="Philosophy & all courses">
          What I teach
        </SubHead>
        <TeachingAreas courses={courses} collapsible />
      </section>

      {/* 03 — Research */}
      <section
        id="research"
        aria-labelledby="research-heading"
        data-fact={stats.count > 0 ? `${stats.count} publications` : undefined}
        className="chapter"
      >
        <ChapterHead n={3} id="research-heading" title="Research">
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
        <section
          id="impact"
          aria-labelledby="impact-heading"
          data-fact={`${stats.citations} citations, h-index ${stats.hIndex}`}
          className="chapter"
        >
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
      <section
        id="world"
        aria-labelledby="world-heading"
        data-fact={`${cpd.length} talks, outreach and CPD records`}
        className="chapter"
      >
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
                      {n.kind}, {formatMonth(n.date)}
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
      <ClosingScene id="contact">
        <div className="container-wide">
          <p data-rise className="text-sm font-medium text-brand-300">
            What&apos;s next
          </p>
          <h2
            data-rise
            id="contact-heading"
            className="mt-4 max-w-2xl text-balance font-serif text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Let&apos;s write the next chapter together.
          </h2>
          <p data-rise className="mt-6 max-w-xl text-pretty text-ink-300 sm:text-lg">
            Research collaborations, supervision, guest talks or industry projects: I&apos;m happy
            to hear about them.
          </p>
          <div data-rise className="mt-10 flex flex-wrap gap-3">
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
