/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export so we can serve from GitHub Pages.
  // Security headers can't be sent from Pages: the CSP is a <meta> tag in app/layout.tsx.
  output: 'export',

  // GitHub Pages on a custom (apex) domain → no basePath needed.
  // If you ever fall back to `thisismubashir.github.io/portfolio`,
  // uncomment the two lines below.
  // basePath: '/portfolio',
  // assetPrefix: '/portfolio/',

  trailingSlash: true,

  // `tsc --noEmit` runs as its own CI step, so the production build doesn't re-run it.
  typescript: { ignoreBuildErrors: true },

  images: {
    // next/image needs this for static export.
    unoptimized: true,
  },
};

export default nextConfig;
