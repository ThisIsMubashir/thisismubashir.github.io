import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { ThemeProvider } from '@/components/theme-provider';
import { Nav } from '@/components/nav';
import { Footer } from '@/components/footer';
import { Analytics } from '@/components/analytics';
import { BackgroundRain } from '@/components/background-rain';
import { PointerSpotlight } from '@/components/pointer-spotlight';
import { buildMetadata, jsonLd, personJsonLd } from '@/lib/seo';
import './globals.css';

// The font files are in the repo, so a build never depends on Google (see app/fonts/README.md).
// Preloaded with a size-matched fallback: a first visit never shows Times New Roman in the hero.
const inter = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
});
const crimson = localFont({
  src: './fonts/crimson-pro-latin-wght-normal.woff2',
  weight: '200 900',
  variable: '--font-crimson',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

export const metadata: Metadata = buildMetadata();

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0e10' },
  ],
  width: 'device-width',
  initialScale: 1,
};

const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' plausible.io; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: ghchart.rshah.org; connect-src 'self' plausible.io; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${crimson.variable}`} suppressHydrationWarning>
      <head>
        {/* GitHub Pages can't send security headers, so the policy is delivered here.
            ('unsafe-inline' is required by Next's inline bootstrap scripts.) This is the only CSP that
            applies: Pages ignores _headers files, and next.config headers() don't run under static export. */}
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body>
        <BackgroundRain />
        <PointerSpotlight />
        <ThemeProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Nav />
          <div aria-hidden className="scroll-progress bg-brand-600 dark:bg-brand-400" />
          <main id="main" className="container-wide py-10 sm:py-16">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }}
        />
        <Analytics />
      </body>
    </html>
  );
}
