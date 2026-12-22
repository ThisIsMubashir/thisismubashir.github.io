import type { Metadata } from 'next';
import { siteConfig } from '@/lib/utils';

interface SeoOptions {
  title?: string;
  /** Use `title` as-is, without the " — Dr Mubashir Hussain" suffix (long titles, e.g. papers). */
  absoluteTitle?: boolean;
  description?: string;
  path?: string;
  /** Defaults to the site-wide card. Detail pages pass their own `<path>/og.png`. */
  image?: string;
  /** Keep internal pages (e.g. the design system) out of search results. */
  noindex?: boolean;
}

/**
 * Builds Next.js Metadata for a page with sensible defaults pulled from siteConfig.
 * Use in `generateMetadata` or top-level `metadata` exports.
 */
export function buildMetadata({
  title,
  absoluteTitle = false,
  description = siteConfig.description,
  path = '/',
  image = '/og.png', // written by scripts/og-images.mjs from app/opengraph-image.tsx
  noindex = false,
}: SeoOptions = {}): Metadata {
  const pageTitle = !title
    ? siteConfig.title
    : absoluteTitle
      ? title
      : `${title} — ${siteConfig.name.replace('Dr. ', 'Dr ')}`;
  const url = new URL(path, siteConfig.url).toString();

  return {
    title: pageTitle,
    description,
    metadataBase: new URL(siteConfig.url),
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: pageTitle,
      description,
      siteName: siteConfig.shortName,
      images: [{ url: image, width: 1200, height: 630, alt: pageTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [image],
    },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    // Google Search Console ownership (renders <meta name="google-site-verification">).
    verification: { google: '8BhhRdjNyh9IsF6pIWZ9tuucwuAbytRbiVRvl1kHAUI' },
  };
}

/** One id for the person, so papers and pages all point at the same entity. */
export const PERSON_ID = `${siteConfig.url}/#person`;

/**
 * JSON-LD `Person` schema for the homepage / about page.
 * Drop into a `<script type="application/ld+json">` block.
 */
export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Mubashir Hussain',
  givenName: 'Mubashir',
  familyName: 'Hussain',
  honorificPrefix: 'Dr.',
  jobTitle: 'Lecturer',
  worksFor: {
    '@type': 'CollegeOrUniversity',
    name: 'University of Strathclyde',
    location: 'Bahrain',
  },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'UNSW Sydney' },
    { '@type': 'CollegeOrUniversity', name: 'University of Engineering and Technology, Taxila' },
  ],
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    name: 'PhD in Computer Engineering',
  },
  knowsAbout: [
    'Hardware security',
    'Network security',
    'Network-on-Chip',
    'Artificial intelligence',
    'Responsible AI',
    'Generative AI in education',
    'Teaching and learning',
    'Curriculum design',
  ],
  url: siteConfig.url,
  email: siteConfig.authorEmail,
  sameAs: [
    siteConfig.social.orcid,
    siteConfig.social.linkedin,
    siteConfig.social.github,
    siteConfig.social.scholar,
  ].filter(Boolean),
};

/**
 * JSON for a <script type="application/ld+json"> block, with `<` escaped as < so no
 * value can ever close the script tag early (defence in depth — the data is our own).
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
