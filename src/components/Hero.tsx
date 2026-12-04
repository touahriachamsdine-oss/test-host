import { getLocale, getTranslations } from 'next-intl/server';
import { Search } from 'lucide-react';
import { Link, getPathname } from '@/i18n/navigation';
import { StatsStrip } from '@/components/StatsStrip';
import BlurText from '@/components/reactbits/BlurText';
import AnimatedContent from '@/components/reactbits/AnimatedContent';
import type { PublicStartup } from '@/lib/db';
import { referenceCode } from '@/lib/reference';

export async function Hero({
  stats,
  feature = null
}: {
  stats: { entries: number; domains: number; teams: number; countries: number; mapped: number };
  feature?: PublicStartup | null;
}) {
  const t = await getTranslations('Hero');
  const cardT = await getTranslations('StartupCard');
  const detailT = await getTranslations('StartupDetail');
  const domainNames = await getTranslations('domainNames');
  const locale = await getLocale();
  const browsePath = getPathname({ locale, href: '/browse' });
  const nf = new Intl.NumberFormat(locale);

  const ledger = [
    { label: t('entriesLabel'), value: nf.format(stats.entries), raw: stats.entries },
    { label: t('domainsLabel'), value: nf.format(stats.domains), raw: stats.domains },
    { label: t('countriesLabel'), value: nf.format(stats.countries), raw: stats.countries },
    { label: t('mappedLabel'), value: nf.format(stats.mapped), raw: stats.mapped }
  ];

  const location = feature
    ? [feature.hqCity, feature.country].filter(Boolean).join(', ')
    : null;

  const priorityClass =
    feature?.priority === 'A'
      ? 'bg-signal text-on-signal'
      : feature?.priority === 'B'
        ? 'bg-flag-gold text-paper'
        : 'border border-line bg-surface text-ink/70';

  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <AnimatedContent distance={12} duration={0.45} ease="power3.out" initialOpacity={0} once trigger="mount">
            <p dir="ltr" className="font-mono text-xs leading-5 text-ink/45">
              {t('publication')}
            </p>
          </AnimatedContent>
          <h1 className="mt-5 max-w-2xl text-[34px] font-medium leading-[1.12] tracking-[-0.02em] text-ink sm:text-[44px]">
            <BlurText
              as="span"
              text={t('title')}
              animateBy="words"
              direction="top"
              delay={45}
              stepDuration={0.32}
              blur={4}
              distance={18}
              className="inline-flex flex-wrap"
            />{' '}
            <span className="text-signal">
              <BlurText
                as="span"
                text={t('highlight')}
                animateBy="words"
                direction="top"
                delay={45}
                stepDuration={0.32}
                blur={4}
                distance={18}
                className="inline-flex flex-wrap"
              />
            </span>
          </h1>
          <AnimatedContent distance={16} duration={0.5} delay={0.15} ease="power3.out" initialOpacity={0} once trigger="mount">
            <p className="mt-4 max-w-xl text-base leading-7 text-ink/65">{t('subtitle')}</p>
          </AnimatedContent>

          <form action={browsePath} method="get" className="mt-8 max-w-xl">
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative block flex-1">
                <Search
                  size={16}
                  strokeWidth={1.5}
                  className="absolute start-3 top-1/2 -translate-y-1/2 text-ink/40"
                  aria-hidden
                />
                <input
                  type="search"
                  name="q"
                  placeholder={t('searchPlaceholder')}
                  aria-label={t('searchPlaceholder')}
                  className="h-11 w-full rounded-lg field-glass ps-9 pe-3 text-sm text-ink placeholder:text-ink/40"
                />
              </label>
              <button
                type="submit"
                className="h-11 shrink-0 rounded-lg bg-signal px-5 text-sm font-medium text-on-signal transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:bg-signal/90"
              >
                {t('searchButton')}
              </button>
            </div>
          </form>

          <Link
            href="/browse"
            className="mt-3 inline-flex items-center gap-1 text-sm text-ink/55 underline-offset-4 hover:text-ink hover:underline"
          >
            {t('browseAll')}
            <span aria-hidden className="flip-rtl">
              →
            </span>
          </Link>
        </div>

        {feature && (
          <AnimatedContent distance={24} direction="horizontal" reverse duration={0.65} delay={0.1} ease="power3.out" initialOpacity={0} once trigger="mount">
            <article className="rounded-xl border border-line bg-surface p-5 transition-colors duration-[var(--dur-base)] hover:border-ink/20 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <span
                dir="ltr"
                className="rounded-[4px] border border-line px-2 py-1 font-mono text-[11px] leading-4 tabular-nums text-ink/70"
              >
                {referenceCode(feature.domain, feature.refNo)}
              </span>
              <Link
                href="/policy"
                className="ring-focus inline-flex items-center gap-2 rounded-[2px] text-xs text-ink/45 transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:text-ink"
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                {cardT('verifiedBadge')}
              </Link>
            </div>

            <p className="mt-5 font-mono text-xs leading-5 text-ink/45">
              {domainNames(feature.domain)}
            </p>
            <h2 className="mt-1 text-xl font-medium leading-7 text-ink">{feature.name}</h2>
            <p className="mt-2 text-sm leading-6 text-ink/65">{feature.shortDescription}</p>

            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-line pt-4 text-xs">
              <dt className="text-ink/45">{detailT('technologyLabel')}</dt>
              <dd className="text-ink/75">{feature.technology}</dd>
              {location ? (
                <>
                  <dt className="text-ink/45">{detailT('locationLabel')}</dt>
                  <dd className="text-ink/75">{location}</dd>
                </>
              ) : null}
              <dt className="text-ink/45">{detailT('yearLabel')}</dt>
              <dd className="font-mono tabular-nums text-ink/75">{feature.yearFounded}</dd>
            </dl>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] leading-4 text-ink/40">
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] text-[9px] font-medium ${priorityClass}`}
                >
                  {feature.priority}
                </span>
                {detailT('priorityLabel')}
              </span>
              <Link
                href={`/startup/${feature.id}`}
                className="inline-flex items-center gap-1 text-sm text-ink/60 hover:text-ink"
              >
                {cardT('viewDetails')}
                <span aria-hidden className="flip-rtl">
                  →
                </span>
              </Link>
            </div>
          </article>
          </AnimatedContent>
        )}
      </div>

      <StatsStrip items={ledger} />
    </section>
  );
}
