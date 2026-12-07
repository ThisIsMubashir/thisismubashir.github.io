import { Mail } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';
import { siteConfig } from '@/lib/utils';

const REQUEST = `mailto:${siteConfig.authorEmail}?subject=${encodeURIComponent(
  'Request: detailed CV',
)}&body=${encodeURIComponent(
  'Hello Dr. Hussain,\n\nI would like to request your detailed CV.\n\nName:\nOrganisation:\nPurpose (e.g. hiring, collaboration, event):\n\nThank you.',
)}`;

/** Asks for the detailed CV by email; it is shared only on request. */
export function CvActions({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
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
