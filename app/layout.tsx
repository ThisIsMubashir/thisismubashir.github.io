import type { Metadata, Viewport } from 'next';
import { Crimson_Pro, Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Nav } from '@/components/nav';
import { Footer } from '@/components/footer';
import { Analytics } from '@/components/analytics';
import { BackgroundRain } from '@/components/background-rain';
import { PointerSpotlight } from '@/components/pointer-spotlight';
import { buildMetadata, jsonLd, personJsonLd } from '@/lib/seo';
import './globals.css';

// Self-hosted at build time: no request to Google, preloaded, and a size-matched fallback,
// so a first visit never shows Times New Roman in the hero.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const crimson = Crimson_Pro({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-crimson',
  display: 'swap',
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
  "default-src 'self'; script-src 'self' 'unsafe-inline' plausible.io; style-src 'self' 'unsafe-inline' cdn.jsdelivr.net; font-src 'self' cdn.jsdelivr.net; img-src 'self' data: ghchart.rshah.org; connect-src 'self' plausible.io; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${crimson.variable}`} suppressHydrationWarning>
      <head>
        {/* GitHub Pages can't send security headers, so the policy is delivered here.
            ('unsafe-inline' is required by Next's inline bootstrap scripts.) This is the only CSP that
            applies: Pages ignores _headers files, and next.config headers() don't run under static export. */}
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.18.0/devicon.min.css"
          integrity="sha384-IFjxIKlvgyAc/5tXXd/XhJ3PLi4dLuAR1AfVgwcTAQzexIouhxg2ebx3Nh1Zi/59"
          crossOrigin="anonymous"
        />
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
