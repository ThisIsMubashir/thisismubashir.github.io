'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn, siteConfig } from '@/lib/utils';
import { SiteSearch } from './site-search';
import { ThemeToggle } from './theme-toggle';

/**
 * Three story sections on the home page, Projects, then CV and Contact. CPD, News and
 * socials live in the home story and the footer, so the bar stays quiet.
 */
const links = [
  { href: '/about/', label: 'About' },
  { href: '/teaching/', label: 'Teaching' },
  { href: '/publications/', label: 'Publications' },
  { href: '/projects/', label: 'Projects' },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => pathname.startsWith(href.replace(/\/$/, ''));

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3">
      <div
        className={cn(
          'mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 rounded-full border px-3 pl-5 transition-[background-color,border-color,box-shadow] duration-300',
          scrolled || open
            ? 'border-ink-200/70 bg-white/80 shadow-[0_8px_30px_-12px_rgb(15_23_42/0.25)] backdrop-blur-md dark:border-ink-800/80 dark:bg-ink-950/80'
            : 'border-transparent',
        )}
      >
        <Link
          href="/"
          className="shrink-0 font-serif text-lg font-bold tracking-tight text-ink-900 no-underline dark:text-ink-50"
        >
          {siteConfig.shortName}
          <span className="text-brand-600 dark:text-brand-400">.</span>
        </Link>

        <nav className="hidden md:block" aria-label="Main">
          <ul className="flex items-center gap-1">
            {links.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative isolate block rounded-full px-3.5 py-2 text-sm no-underline transition-colors',
                      active
                        ? 'font-semibold text-ink-900 dark:text-white'
                        : 'font-medium text-ink-600 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white',
                    )}
                  >
                    {active && (
                      // One named pill, so a page change morphs it from the old link to the new one.
                      <span
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-full bg-ink-100 dark:bg-ink-800"
                        style={{ viewTransitionName: 'nav-pill' }}
                      />
                    )}
                    <span
                      className="inline-block"
                      style={{
                        viewTransitionName: `nav-label-${l.href.replaceAll('/', '')}`,
                        viewTransitionClass: 'nav-label',
                      }}
                    >
                      {l.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <SiteSearch />
          <ThemeToggle />
          <Link
            href="/cv/"
            className="hidden rounded-full px-3.5 py-2 text-sm font-medium text-ink-600 no-underline hover:text-ink-900 dark:text-ink-300 dark:hover:text-white sm:inline-flex"
          >
            CV
          </Link>
          <Link
            href="/contact/"
            className="press hidden items-center gap-1 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 sm:inline-flex"
          >
            Contact <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            className="rounded-full p-2 text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main (mobile)"
          className="surface mx-auto mt-2 max-w-5xl p-2 md:hidden"
        >
          <ul className="flex flex-col">
            {[...links, { href: '/cv/', label: 'CV' }, { href: '/contact/', label: 'Contact' }].map(
              (l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'block rounded-xl px-4 py-3 font-serif text-lg no-underline',
                      isActive(l.href)
                        ? 'bg-ink-100 font-semibold text-ink-900 dark:bg-ink-800 dark:text-white'
                        : 'text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800/60',
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
