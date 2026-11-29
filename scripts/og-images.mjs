/**
 * Post-build: Next's static export writes Open Graph images as extension-less files
 * (`out/**\/opengraph-image`). GitHub Pages serves those as application/octet-stream,
 * which LinkedIn, X and Facebook reject. Copy each one to `og.png` beside it so the
 * meta tags can point at a URL served as image/png.
 */
import { copyFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

let copied = 0;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.name === 'opengraph-image') {
      copyFileSync(p, join(dir, 'og.png'));
      copied++;
    }
  }
}
walk('out');
if (copied === 0) throw new Error('og-images: no opengraph-image files found in out/');
console.log(`og-images: ${copied} og.png files written`);
