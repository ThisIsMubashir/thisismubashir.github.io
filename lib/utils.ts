import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combine class names with Tailwind-aware merging.
 * `cn('p-2', condition && 'p-4')` collapses to `p-4` when condition is true.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** First lecturing appointment (University of Haripur, Dec 2013) — experience is counted from here. */
export const TEACHING_SINCE = { year: 2013, month: 12 };

/** Whole years from a start month to `now`. Evaluated at build time; the weekly CI rebuild keeps it current. */
export function yearsSince({ year, month }: { year: number; month: number }, now = new Date()) {
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  return Math.floor(months / 12);
}

/** e.g. "12+ years" */
export const experienceLabel = () => `${yearsSince(TEACHING_SINCE)}+ years`;

export const siteConfig = {
  name: 'Dr. Mubashir Hussain',
  shortName: 'Mubashir Hussain',
  tagline: 'Computer Engineer · Academic · Educator',
  title: 'Dr Mubashir Hussain — Lecturer in Security, AI & Teaching',
  description:
    `Lecturer at the University of Strathclyde (Bahrain) with ${experienceLabel()} of teaching and ` +
    'research in security, artificial intelligence, and teaching & learning.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://thisismubashir.github.io',
  authorEmail: 'mubashir.hussain@live.com',
  // Cal.com / Calendly link for 15-min intro chats. When set, the contact page offers it.
  calendarUrl: '' as string,
  social: {
    github: 'https://github.com/ThisIsMubashir',
    linkedin: 'https://www.linkedin.com/in/thisismubashir',
    scholar: 'https://scholar.google.com/citations?user=Rmv3kMkAAAAJ&hl=en',
    orcid: 'https://orcid.org/0000-0001-8965-5174',
  },
} as const;

export type SiteConfig = typeof siteConfig;
