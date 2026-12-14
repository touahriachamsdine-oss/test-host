import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Domain } from '@/data/domains';

export async function DomainCard({
  domain,
  count,
  className
}: {
  domain: Domain;
  count: number;
  className?: string;
}) {
  const t = await getTranslations('Domains');
  const names = await getTranslations('domainNames');

  return (
    <Link
      href={`/domain/${domain.slug}`}
      aria-label={`${names(domain.slug)} — ${t('count', { count })}`}
      data-reveal="zoom-soft"
      className={`group card-soft grid-guard hover-lift relative flex h-full flex-col gap-2 p-3 sm:p-4 ${className ?? ''}`}
    >
      <span className="flex items-start justify-between gap-2">
        <span
          dir="ltr"
          className="min-w-0 truncate rounded bg-accent/12 px-1.5 py-0.5 font-mono text-[11px] leading-4 tabular-nums text-accent"
        >
          {domain.code}
        </span>
        <span dir="ltr" className="shrink-0 font-mono text-xs leading-5 tabular-nums text-ink/45">
          {String(count).padStart(2, '0')}
        </span>
      </span>
      <span className="min-w-0 break-words text-[15px] font-medium leading-6 text-ink sm:text-[17px] sm:leading-7">
        {names(domain.slug)}
      </span>
      <span
        aria-hidden
        className="flip-rtl mt-auto self-end font-mono text-sm leading-5 text-ink/45 transition-colors duration-[var(--dur-base)] group-hover:text-ink/65"
      >
        →
      </span>
    </Link>
  );
}