import { GraduationCap, Linkedin, Mail } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { buttonClass } from '@/components/ui/button';
import { buildMetadata } from '@/lib/seo';
import { siteConfig } from '@/lib/utils';

export const metadata = buildMetadata({
  title: 'Contact',
  description:
    'Get in touch about teaching, supervision, research collaboration, talks, or industry projects.',
  path: '/contact',
});

interface Route {
  title: string;
  text: string;
  include: string[];
  action: string;
  subject: string;
}

const ROUTES: Route[] = [
  {
    title: 'I’m a student',
    text: 'Supervision, a project idea, or a question about something I teach.',
    include: [
      'Your degree and year',
      'The topic, in two or three sentences',
      'When you need to start',
    ],
    action: 'Ask about supervision',
    subject: 'Student enquiry',
  },
  {
    title: 'I’m a researcher',
    text: 'Joint papers and projects in security, AI, or teaching and learning.',
    include: [
      'The question you want to answer',
      'What each of us would bring',
      'Any deadline or call',
    ],
    action: 'Propose a collaboration',
    subject: 'Research collaboration',
  },
  {
    title: 'I’m organising an event',
    text: 'Talks and workshops for universities, schools and professional groups.',
    include: ['The audience and its size', 'Date, place and format', 'The topic you have in mind'],
    action: 'Invite me to speak',
    subject: 'Invitation to speak',
  },
  {
    title: 'I’m from industry or hiring',
    text: 'Industry projects tied to teaching, and academic leadership or curriculum roles.',
    include: ['Your organisation', 'The role or the problem', 'Your timeline'],
    action: 'Start a conversation',
    subject: 'Industry or role enquiry',
  },
];

const mailto = (r: Route) =>
  `mailto:${siteConfig.authorEmail}?subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(
    `Hello Dr Hussain,\r\n\r\n${r.include.map((x) => `${x}:\r\n`).join('\r\n')}`,
  )}`;

export default function ContactPage() {
  return (
    <>
      <SectionHeading
        title="Get in touch"
        description="I read everything. Reply times vary — fastest by email."
      />

      <div className="mt-2 space-y-10">
        <section aria-labelledby="routes-heading">
          <h2 id="routes-heading" className="section-title">
            What brings you here?
          </h2>
          <p className="mt-1 max-w-[60ch] text-ink-600 dark:text-ink-300">
            Pick one and your email opens with the questions I would ask first.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {ROUTES.map((r) => (
              <li key={r.title} className="surface flex flex-col p-6">
                <h3 className="card-title">{r.title}</h3>
                <p className="mt-2 text-ink-600 dark:text-ink-300">{r.text}</p>
                <p className="mt-4 text-sm font-medium text-ink-900 dark:text-ink-50">
                  Helpful to include
                </p>
                <ul className="mb-6 mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink-600 dark:text-ink-300">
                  {r.include.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <a
                  href={mailto(r)}
                  className={buttonClass({ variant: 'primary', className: 'mt-auto self-start' })}
                >
                  <Mail aria-hidden className="h-4 w-4" />
                  {r.action}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-ink-700 dark:text-ink-200">
            Something else? Write to{' '}
            <a
              href={`mailto:${siteConfig.authorEmail}`}
              className="font-medium text-brand-700 underline dark:text-brand-300"
            >
              {siteConfig.authorEmail}
            </a>
            {siteConfig.calendarUrl && (
              <>
                {' '}
                or{' '}
                <a
                  href={siteConfig.calendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand-700 underline dark:text-brand-300"
                >
                  book a short intro chat
                </a>
              </>
            )}
            .
          </p>
        </section>

        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="eyebrow">LinkedIn</dt>
          <dd>
            <a
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5"
            >
              <Linkedin className="h-4 w-4" /> /in/thisismubashir
            </a>
          </dd>

          <dt className="eyebrow">Scholar</dt>
          <dd>
            <a
              href={siteConfig.social.scholar}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5"
            >
              <GraduationCap className="h-4 w-4" /> Google Scholar profile
            </a>
          </dd>

          <dt className="eyebrow">ORCID</dt>
          <dd>
            <a
              href={siteConfig.social.orcid}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5"
            >
              <span
                aria-hidden
                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#A6CE39] text-[8px] font-bold leading-none text-[#1F2A0A]"
              >
                iD
              </span>{' '}
              0000-0001-8965-5174
            </a>
          </dd>
        </dl>

        <div className="surface p-5 text-sm text-ink-700 dark:text-ink-200">
          <p className="font-medium">A note on what I&apos;m available for</p>
          <p className="mt-2">
            Research collaboration, supervision queries, talks and workshops, industry projects tied
            to teaching, and interviews about academic leadership or curriculum design.
          </p>
          <p className="mt-2 text-ink-500 dark:text-ink-300">
            Currently not taking on freelance development work or paid consulting unsolicited.
          </p>
        </div>
      </div>
    </>
  );
}
