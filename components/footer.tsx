import Link from 'next/link';
import { Github, Linkedin, GraduationCap, Mail } from 'lucide-react';
import { siteConfig } from '@/lib/utils';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-ink-100 py-10 text-sm dark:border-ink-900">
      <nav aria-label="All pages" className="container-wide mb-8">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {[
            ['/work/', 'All work'],
            ['/about/', 'About'],
            ['/publications/', 'Publications'],
            ['/projects/', 'Projects'],
            ['/teaching/', 'Teaching'],
            ['/cpd/', 'CPD'],
            ['/news/', 'News'],
            ['/cv/', 'CV'],
            ['/contact/', 'Contact'],
          ].map(([href, label]) => (
            <li key={href}>
              <Link
                href={href}
                className="text-ink-600 no-underline hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="container-wide flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <p className="text-ink-900/70 dark:text-ink-50/70">
          © {year} {siteConfig.name}
        </p>
        <ul className="flex items-center gap-3">
          <li>
            <a
              href={siteConfig.social.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="no-underline"
            >
              <Github className="h-5 w-5" />
            </a>
          </li>
          <li>
            <a
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="no-underline"
            >
              <Linkedin className="h-5 w-5" />
            </a>
          </li>
          <li>
            <a
              href={siteConfig.social.scholar}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Scholar"
              className="no-underline"
            >
              <GraduationCap className="h-5 w-5" />
            </a>
          </li>
          <li>
            <a
              href={siteConfig.social.orcid}
              target="_blank"
              rel="noreferrer"
              aria-label="ORCID iD"
              className="no-underline"
            >
              <span
                aria-hidden
                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#A6CE39] text-[9px] font-bold leading-none text-[#1F2A0A]"
              >
                iD
              </span>
            </a>
          </li>
          <li>
            <a
              href={`mailto:${siteConfig.authorEmail}`}
              aria-label="Email"
              className="no-underline"
            >
              <Mail className="h-5 w-5" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
