import { getTranslations } from 'next-intl/server';
import type { StartupPriority } from '@/data/startups';

const squares: Record<StartupPriority, string> = {
  A: 'border-signal bg-signal',
  B: 'border-flag-gold bg-flag-gold',
  C: 'border-ink/50'
};

export async function MethodNote() {
  const t = await getTranslations('HowItWorks');
  const priorityT = await getTranslations('Priority');

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="grid gap-8 border-t border-line py-12 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className="text-[22px] font-medium leading-[30px] text-ink">{t('title')}</h2>
          <p className="mt-2 max-w-xl text-base leading-7 text-ink/65">{t('intro')}</p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-line bg-surface px-4 py-3">
            <span
              dir="ltr"
              className="font-mono text-sm font-medium tabular-nums text-ink"
            >
              AI · 014
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink/65">
            <span className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-[3px] border ${squares.A}`} aria-hidden />
              {priorityT('A')}
            </span>
            <span className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-[3px] border ${squares.B}`} aria-hidden />
              {priorityT('B')}
            </span>
            <span className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-[3px] border ${squares.C}`} aria-hidden />
              {priorityT('C')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
