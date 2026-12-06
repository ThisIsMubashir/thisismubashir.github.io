import { SectionHeading } from '@/components/section-heading';
import { ProjectsList } from '@/components/projects-list';
import { buildMetadata } from '@/lib/seo';
import { getProjects } from '@/lib/content';

export const metadata = buildMetadata({
  title: 'Projects',
  description:
    'Research and engineering projects — hardware Trojan detection, WSN lifetime optimisation, PIC dev kits, web apps.',
  path: '/projects',
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <SectionHeading title="Projects" fact={`${projects.length} projects`} />

      {/* Live GitHub contribution graph — fetched fresh by the browser on every load */}
      <div className="surface mb-10 overflow-hidden p-5">
        <p className="eyebrow mb-4">GitHub activity</p>
        {/* Light mode graph. External SVG; next/image adds nothing under static export. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://ghchart.rshah.org/2532b6/ThisIsMubashir"
          alt="GitHub contribution graph"
          className="w-full dark:hidden"
          loading="lazy"
          decoding="async"
        />
        {/* Dark mode — invert the SVG colours */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://ghchart.rshah.org/94a4ff/ThisIsMubashir"
          alt="GitHub contribution graph"
          className="hidden w-full dark:block"
          loading="lazy"
          decoding="async"
        />
      </div>

      {projects.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500 dark:border-ink-700 dark:text-ink-300">
          No projects loaded yet.
        </p>
      ) : (
        <ProjectsList projects={projects} />
      )}
    </>
  );
}
