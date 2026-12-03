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
import { CountUp } from '@/components/count-up';
import { Marquee } from '@/components/marquee';
import { SplitHeading } from '@/components/split-heading';
import { PublicationCards } from '@/components/publication-cards';
import { ScrollReveal } from '@/components/scroll-reveal';

export const metadata = buildMetadata({
  description: siteConfig.description,
  path: '/',
});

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
      <section className="flex min-h-[80vh] flex-col items-center justify-center pb-4 pt-12 text-center sm:pt-16">
        <p
          style={delay(0)}
          className="hero-fade inline-flex items-center rounded-full border border-ink-200/80 bg-white/80 px-4 py-1.5 text-xs font-medium tracking-wide text-ink-600 backdrop-blur dark:border-ink-700/80 dark:bg-ink-900/80 dark:text-ink-300">
          {siteConfig.tagline}
        </p>
        <h1 className="mt-6 text-balance text-3xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-5xl lg:text-7xl">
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
        <p style={delay(450)} className="hero-fade mt-4 text-base font-medium text-ink-500 dark:text-ink-300 sm:text-lg">
          Computer Engineer · Lecturer · Researcher
        </p>
        <p style={delay(550)} className="hero-fade mt-6 max-w-prose text-pretty text-sm text-ink-600 dark:text-ink-300 sm:text-base">
          I teach, supervise, and research at the intersection of computer engineering and education
          — security, artificial intelligence, and teaching &amp; learning. Currently a Lecturer at
          the University of Strathclyde, Bahrain.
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
            className={buttonClass({ variant: 'secondary', size: 'lg', className: 'rounded-full' })}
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

        {/* Academic journey — static logo cards at the bottom of the hero */}
        <div className="mt-12 w-full">
          <p style={delay(800)} className="hero-fade eyebrow mb-5">
            Academic journey
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {academicLogos.map((logo, i) => (
              <li
                key={logo.name}
                style={delay(850 + i * 45)}
                className="hero-fade surface flex items-center gap-2.5 p-2.5">
                <Image
                  src={logo.src}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0 rounded-md bg-white object-contain p-0.5"
                />
                <p className="line-clamp-2 text-left text-xs font-medium leading-snug text-ink-800 dark:text-ink-100">
                  {logo.name}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {highlights.length > 0 && (
        <section className="border-t border-ink-100/60 pb-8 pt-6 dark:border-ink-800/60">
          <div className="mb-4 flex items-end justify-between gap-4">
            <p className="eyebrow">Talks, outreach &amp; certifications</p>
            <Link
              href="/cpd/"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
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
        </section>
      )}

      <section className="border-t border-ink-100/60 py-12 dark:border-ink-800/60">
        <ScrollReveal className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

      {news.length > 0 && (
        <section className="border-t border-ink-100 py-12 dark:border-ink-800">
          <div className="mb-6 flex items-end justify-between gap-4">
            <SplitHeading className="section-title">Latest news</SplitHeading>
            <Link
              href="/news/"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300"
            >
              All news <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3">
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
          </ul>
        </section>
      )}

      {featuredProjects.length > 0 && (
        <section className="border-t border-ink-100 py-12 dark:border-ink-800">
          <div className="mb-6 flex items-end justify-between gap-4">
            <SplitHeading className="section-title">Selected projects</SplitHeading>
            <Link
              href="/projects/"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300"
            >
              All projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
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
        </section>
      )}

      {stats.count > 0 && (
        <section
          aria-labelledby="impact-heading"
          className="border-t border-ink-100 py-12 dark:border-ink-800"
        >
          <SplitHeading id="impact-heading" className="section-title">
            Research at a glance
          </SplitHeading>
          <ScrollReveal as="dl" className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ['Publications', stats.count],
              ['Citations', stats.citations],
              ['h-index', stats.hIndex],
              ['Q1 journal papers', stats.q1],
            ].map(([label, value]) => (
              <div key={label} className="surface flex flex-col-reverse p-5">
                <dt className="mt-1 text-sm text-ink-500 dark:text-ink-400">{label}</dt>
                <dd className="font-serif text-4xl font-bold leading-none text-ink-900 dark:text-ink-50 sm:text-5xl">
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

      {featuredPubs.length > 0 && (
        <section className="border-t border-ink-100 py-12 dark:border-ink-800">
          <div className="mb-6 flex items-end justify-between gap-4">
            <SplitHeading className="section-title">Selected publications</SplitHeading>
            <Link
              href="/publications/"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300"
            >
              All publications <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <PublicationCards pubs={featuredPubs} />
        </section>
      )}
    </>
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
