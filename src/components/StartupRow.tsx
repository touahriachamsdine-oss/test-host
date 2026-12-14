'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Startup, StartupPriority } from '@/data/startups';
import { referenceCode } from '@/lib/reference';
import { sourceKindOf } from '@/lib/source';

const priorityMarker: Record<StartupPriority, string> = {
  A: 'border-signal bg-signal',
  B: 'border-flag-gold bg-flag-gold',
  C: 'border-ink/50'
};

export function StartupRow({
  startup,
  similar,
  className
}: {
  startup: Startup;
  similar?: string[];
  className?: string;
}) {
  const t = useTranslations('StartupCard');
  const priorityT = useTranslations('Priority');
  const sourceT = useTranslations('Source');
  const code = referenceCode(startup.domain, startup.refNo);
  const sourceKind = sourceKindOf(startup.id);

  return (
    <Link
      href={`/startup/${startup.id}`}
      data-reveal="up"
      className={`group card-soft grid-guard hover-lift relative flex h-full flex-col gap-2 p-3 sm:p-4 ${className ?? ''}`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            dir="ltr"
            className="shrink-0 rounded bg-accent/12 px-1.5 py-0.5 font-mono text-[11px] leading-4 tabular-nums text-accent"
          >
            {code}
          </span>
          {sourceKind !== 'curated' && (
            <span className="shrink-0 rounded bg-paper/60 px-1.5 py-0.5 font-mono text-[10px] leading-4 text-ink/55">
              {sourceT(sourceKind)}
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span
            aria-hidden
            className={`h-2.5 w-2.5 rounded border ${priorityMarker[startup.priority]}`}
          />
          <span className="sr-only">{priorityT(startup.priority)}</span>
        </span>
      </span>

      <span className="min-w-0">
        <span
          className="block overflow-hidden text-[15px] font-medium leading-6  text-ink"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
        >
          {startup.name}
        </span>
        <span
          className="mt-0.5 block overflow-hidden text-[13px] leading-5 text-ink/65"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
        >
          {startup.shortDescription && startup.shortDescription !== startup.name
            ? startup.shortDescription
            : ''}
        </span>
      </span>

      {similar && similar.length > 0 && (
        <span className="block truncate text-xs leading-4 text-ink/45">
          {t('similarLabel')} {similar.slice(0, 2).join(', ')}
        </span>
      )}

      <span className="mt-auto flex min-w-0 items-center gap-2 text-sm leading-5 text-ink/65">
        <span className="min-w-0 truncate">
          {startup.hqCity && startup.hqCity !== startup.country
            ? `${startup.hqCity}, ${startup.country}`
            : startup.country}
          {startup.yearFounded > 0 ? `, ${startup.yearFounded}` : ''}
        </span>
        <span
          aria-hidden
          className="flip-rtl ms-auto shrink-0 font-mono text-sm leading-5 text-ink/45 transition-colors duration-[var(--dur-base)] group-hover:text-ink/65"
        >
          →
        </span>
      </span>
    </Link>
  );
}