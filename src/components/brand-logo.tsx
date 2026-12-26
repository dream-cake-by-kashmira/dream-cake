import Link from 'next/link';

interface BrandLogoProps {
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  showTextLockup?: boolean;
  className?: string;
}

export function BrandLogo({
  href = '/',
  size = 'md',
  showTextLockup = false,
  className = '',
}: BrandLogoProps) {
  const height = size === 'sm' ? 48 : size === 'lg' ? 140 : 80;
  // Exact natural aspect ratio of the supplied logo (1289 x 1221) so it is never distorted or cropped
  const width = Math.round((height * 1289) / 1221);

  const content = (
    <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/dream-cake-logo.png"
        alt="Dream Cake by Kashmira"
        width={width}
        height={height}
        className="shrink-0 object-contain select-none"
        style={{ width, height }}
        referrerPolicy="no-referrer"
      />
      {showTextLockup && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-xl font-semibold tracking-tight text-foreground sm:text-2xl whitespace-nowrap">
            Dream Cake
          </span>
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-[#9e7339] whitespace-nowrap">
            by Kashmira
          </span>
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label="Dream Cake by Kashmira Home"
      >
        {content}
      </Link>
    );
  }

  return content;
}
