import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { buildMetadata } from '@/lib/seo';
import { experienceLabel } from '@/lib/utils';
import { getCourses, getCpdEntries, getProject } from '@/lib/content';
import { TeachingAreas } from '@/components/teaching-areas';

export const metadata = buildMetadata({
  title: 'Teaching',
  description:
    'Courses taught at UG and PG level across Australian and international universities, plus teaching philosophy.',
  path: '/teaching',
});

/** Things students work with, all described in data/projects.json. */
const TOOLS = [
  'student-contribution-playground',
  'pic-micro-dev-kit',
  'single-cycle-pipelined-processor',
];

export default async function TeachingPage() {
  const [courses, cpd] = await Promise.all([getCourses(), getCpdEntries()]);
  const tools = (await Promise.all(TOOLS.map(getProject))).filter((p) => p !== null);
  const outreach = cpd.filter((e) => e.kind === 'outreach' && e.summary).slice(0, 4);

  return (
    <>
      <SectionHeading
        title="Teaching"
        description={`${experienceLabel()} of UG and PG teaching across UNSW, Victorian Institute of Technology, King's Own Institute, Federation University, USC, and now the University of Strathclyde (Bahrain).`}
      />

      <section className="mt-2">
        <blockquote className="border-l-4 border-brand-600 pl-5 text-lg italic text-ink-700 dark:border-brand-400 dark:text-ink-200">
          I see teaching as a shared process of thinking, exploring, and making sense of ideas
          together.
        </blockquote>
      </section>

      <section id="courses" className="mt-14 scroll-mt-24">
        <h2 className="section-title">Courses</h2>
        <p className="mt-1 max-w-2xl text-ink-600 dark:text-ink-300">
          {new Set(courses.map((c) => c.name)).size} subjects at undergraduate (UG) and postgraduate
          (PG) level, grouped by area.
        </p>

        <div className="mt-6">
          <TeachingAreas courses={courses} />
        </div>
      </section>

      <section className="mt-16">
        <h2 className="section-title">What students work with</h2>
        <p className="mt-1 max-w-2xl text-ink-600 dark:text-ink-300">
          Tools I built so practice happens on real hardware and real codebases.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {tools.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}/`}
                className="surface surface-hover group flex h-full flex-col p-5 no-underline"
              >
                <h3 className="card-title">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                  {p.summary}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-brand-700 dark:text-brand-300">
                  Open the project
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="section-title">Beyond the lecture</h2>
        <ul className="mt-4 divide-y divide-ink-100 border-y border-ink-100 dark:divide-ink-800 dark:border-ink-800">
          {outreach.map((e) => (
            <li key={e.slug} className="grid gap-1 py-5 sm:grid-cols-[4rem_1fr] sm:gap-6">
              <p className="tabular-nums text-ink-500 dark:text-ink-400">{e.year}</p>
              <div>
                <h3 className="card-title !text-lg">{e.title}</h3>
                <p className="mt-1 max-w-[68ch] text-ink-600 dark:text-ink-300">{e.summary}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          <Link href="/cpd/" className="font-medium text-brand-700 dark:text-brand-300">
            All talks, outreach and professional development
          </Link>
        </p>
      </section>

      <section className="prose prose-neutral mt-16 dark:prose-invert">
        <h2>Philosophy</h2>
        <p>
          Learning is not something that is simply delivered in a classroom; it is something that
          happens through discussion, questioning, practice, and reflection. Each student comes with
          their own background and way of thinking, so my role is to create an environment where
          those differences are valued and used to deepen understanding rather than limit it. I aim
          to build a classroom culture where students feel comfortable asking questions, challenging
          ideas, and developing their own voice.
        </p>
        <p>
          A key part of my approach is connecting theory with real-world practice. Abstract concepts
          become much more meaningful when students can see how they are used in industry or applied
          in real systems. I try to bring those connections into teaching through examples, case
          studies, and problem-based learning, so that students understand not just what something
          is, but why it matters and where it is used.
        </p>
        <p>
          I also believe that students learn best by doing. For that reason, I design learning
          activities that require active participation — solving problems, building solutions,
          testing ideas, and learning from mistakes. The classroom becomes a space where it is safe
          to try, fail, and improve. This process helps students move from simply understanding
          ideas to actually being able to use them.
        </p>
        <p>
          Ultimately, my goal is to help students become independent thinkers who can approach new
          problems with confidence. Rather than focusing on memorising answers, I focus on helping
          them develop the ability to think through problems, break them down, and find their own
          solutions. I see success in teaching not when students repeat what I have said, but when
          they no longer need me to guide every step of their thinking.
        </p>
      </section>
    </>
  );
}
