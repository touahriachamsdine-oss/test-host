import { getTranslations } from 'next-intl/server';
import {
  BookOpen,
  Building2,
  FileCheck,
  Handshake
} from 'lucide-react';

const FACILITIES = [
  { slug: 'cde', code: 'CDE', Icon: BookOpen },
  { slug: 'business-incubator', code: 'INC', Icon: Building2 },
  { slug: 'cati', code: 'CATI', Icon: FileCheck },
  { slug: 'blue-bleu', code: 'BLUE', Icon: Handshake }
] as const;

export async function FacilityShowcase() {
  const t = await getTranslations('Units');
  const names = await getTranslations('unitNames');
  const taglines = await getTranslations('unitTaglines');
  const descriptions = await getTranslations('unitDescriptions');

  return (
    <section aria-label={t('title')} className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[22px] font-medium leading-[30px] text-ink">{t('title')}</h2>
        <p className="max-w-md text-sm text-ink/55">{t('subtitle')}</p>
      </div>

      <div className="mt-6 divide-y divide-line border-y border-line">
        {FACILITIES.map((facility) => {
          const Icon = facility.Icon;
          return (
            <article
              key={facility.slug}
              className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[72px_220px_1fr]"
            >
              <span
                dir="ltr"
                className="font-mono text-xs leading-5 tabular-nums text-ink/45"
              >
                {facility.code}
              </span>
              <h3 className="flex items-center gap-2 text-sm font-medium leading-5 text-ink">
                <Icon size={16} strokeWidth={1.5} className="text-ink/40" aria-hidden />
                {names(facility.slug)}
              </h3>
              <div className="sm:col-start-3">
                <p className="text-xs leading-5 text-ink/45">{taglines(facility.slug)}</p>
                <p className="mt-1 text-[13px] leading-[19px] text-ink/60">
                  {descriptions(facility.slug)}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
