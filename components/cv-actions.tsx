'use client';

import { Download, Mail } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';
import { siteConfig } from '@/lib/utils';

const REQUEST = `mailto:${siteConfig.authorEmail}?subject=${encodeURIComponent(
  'Request: detailed CV',
)}&body=${encodeURIComponent(
  'Hello Dr. Hussain,\n\nI would like to request your detailed CV.\n\nName:\nOrganisation:\nPurpose (e.g. hiring, collaboration, event):\n\nThank you.',
)}`;

/**
 * The two CV actions used across the site. "Download" prints the /cv page, which has
 * a print stylesheet, so the browser saves a clean PDF without a stored file going stale.
 * ponytail: swap for a static /cv.pdf link once a maintained PDF exists.
 */
export function CvActions({
  download = true,
  dark = false,
}: {
  download?: boolean;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {download && (
        <button
          type="button"
          onClick={() => window.print()}
          className={buttonClass({ variant: 'primary', size: 'lg', className: 'rounded-full' })}
        >
          <Download className="h-4 w-4" /> Download short CV (PDF)
        </button>
      )}
      <a
        href={REQUEST}
        className={buttonClass({
          variant: dark ? 'ghost' : 'secondary',
          size: 'lg',
          className: dark
            ? 'rounded-full !text-white ring-1 ring-white/30 hover:!bg-white/10'
            : 'rounded-full',
        })}
      >
        <Mail className="h-4 w-4" /> Request the detailed CV
      </a>
    </div>
  );
}
