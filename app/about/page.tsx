import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';
import { ScrollReveal } from '@/components/scroll-reveal';
import { buildMetadata } from '@/lib/seo';
import { experienceLabel } from '@/lib/utils';
import { SKILLS as arsenal } from '@/lib/content';
import { JourneyTrack, type Era } from '@/components/story/journey-track';

export const metadata = buildMetadata({
  title: 'About',
  description: `Computer engineer and academic with ${experienceLabel()} of teaching, research and leadership in Australia and internationally; Lecturer at Strathclyde Bahrain.`,
  path: '/about',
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

// Bahria sits under "Studied" (confirmed by Mubashir, 2026-12-06).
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

export default function AboutPage() {
  return (
    <>
      <SectionHeading
        title="A computer engineer who fell in love with teaching."
        description="Researcher, academic leader, educator."
      />

      <article className="prose prose-neutral dark:prose-invert">
        <p>
          I&apos;m a Lecturer in Computer and Information Sciences at the University of Strathclyde,
          Bahrain campus, with {experienceLabel()} of teaching and academic leadership across
          Australian and international institutions. I hold a PhD in Computer Engineering from UNSW
          Sydney, where my research focused on runtime hardware-Trojan detection for Network-on-Chip
          MPSoCs, and an MS in Computer Engineering from the University of Engineering &amp;
          Technology, Taxila.
        </p>
        <p>
          Before Strathclyde I spent three years at King&apos;s Own Institute in Sydney — first as
          Senior Lecturer, then as Head of Program (Postgraduate IT), leading curriculum design,
          quality assurance, TEQSA and ACS accreditation work, and capstone-project coordination.
          Earlier, I was a Lecturer and Unit Facilitator at the Victorian Institute of Technology, a
          sessional lecturer for Federation University Australia and the University of the Sunshine
          Coast, a casual tutor at UNSW, and a lecturer at the University of Haripur.
        </p>
        <p>
          My research spans three areas: <strong>security</strong> — from hardware Trojans in
          Network-on-Chip to quantum-safe smart grids; <strong>artificial intelligence</strong>,
          including its responsible adoption; and <strong>teaching and learning</strong> —
          game-based learning, AI in higher education and assessment design. I review for
          international journals and conferences, and I&apos;m currently exploring agentic AI — RAG
          and the Model Context Protocol — when teaching allows.
        </p>
        <p>
          Outside the lecture theatre I like connecting students with industry: running
          capture-the-flag and no-code app challenges, hosting industry speakers on AI and
          cybersecurity, and introducing school students to computing. The full record of talks,
          outreach and professional development is on the{' '}
          <a href="/cpd/">professional development &amp; service</a> page.
        </p>
      </article>

      <section id="path" aria-labelledby="path-heading" className="mt-16 scroll-mt-24">
        <h2 id="path-heading" className="section-title">
          The path
        </h2>
        <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">
          From engineering student to programme leader, across Pakistan, Australia and Bahrain.
        </p>
        <JourneyTrack eras={ERAS} />
      </section>

      <section id="technical-arsenal" className="mt-16 scroll-mt-24">
        <h2 className="section-title">Technical arsenal</h2>
        <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">
          Capabilities drawn from my research, teaching and industry-facing work. The last row is
          what I&apos;m investing time in right now — listed honestly, not aspirationally.
        </p>
        <ScrollReveal className="mt-6 space-y-5">
          {arsenal.map((row) => (
            <div key={row.layer} className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-baseline">
              <p className="eyebrow">{row.layer}</p>
              <ul className="flex flex-wrap gap-1.5">
                {row.items.map((item) => (
                  <li key={item.name}>
                    <Badge tone={row.layer === 'Currently learning' ? 'brand' : 'neutral'}>
                      {item.icon && (
                        // eslint-disable-next-line @next/next/no-img-element -- a 14px local SVG
                        <img
                          src={`/logos/tech/${item.icon}.svg`}
                          alt=""
                          width={14}
                          height={14}
                          loading="lazy"
                          className="mr-1.5 inline-block h-3.5 w-3.5"
                        />
                      )}
                      {item.name}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </ScrollReveal>
      </section>
    </>
  );
}
