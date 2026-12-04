import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { DOMAINS } from '@/data/domains';

export async function MarqueeStrip() {
  const t = await getTranslations('Domains');
  const names = await getTranslations('domainNames');

  return (
    <section
      aria-label={t('title')}
      className="mx-auto mt-12 max-w-6xl px-4 sm:px-6"
    >
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-y border-line py-4">
        {DOMAINS.map((domain) => (
          <Link
            key={domain.slug}
            href={`/domain/${domain.slug}`}
            className="ring-focus group inline-flex items-baseline gap-1.5 rounded-[2px]"
          >
            <span
              dir="ltr"
              className="font-mono text-xs leading-5 tabular-nums text-ink/45 transition-colors group-hover:text-ink/70"
            >
              {domain.code}
            </span>
            <span className="text-xs leading-5 text-ink/55 transition-colors group-hover:text-ink/80">
              {names(domain.slug)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
