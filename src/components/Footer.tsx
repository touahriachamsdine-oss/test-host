import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { DATASET_LICENSE, DATASET_VERSION } from '@/lib/dataset-meta';
import { Logo } from '@/components/Logo';

export async function Footer() {
  const t = await getTranslations('Footer');
  const nav = await getTranslations('Navbar');
  const dataT = await getTranslations('Data');

  const explore = [
    { href: '/' as const, label: nav('home') },
    { href: '/browse' as const, label: nav('browse') },
    { href: '/collaborate' as const, label: nav('collaborate') },
    { href: '/map' as const, label: nav('map') },
    { href: '/data' as const, label: nav('data') },
    { href: '/digest' as const, label: nav('digest') },
    { href: '/units' as const, label: nav('units') }
  ];

  const logos = [
    { src: '/media/supporting-logos.png', alt: 'Algerian Ministry and NCCFIUE' },
    { src: '/media/incubator-tebessa.png', alt: 'Incubator University of Tebessa' }
  ];

  return (
    <footer className="print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <p className="flex items-center gap-2">
            <Logo size={42} className="text-ink" />
            <span className="font-mono text-sm font-medium text-ink/45">{nav('brandTag')}</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-ink/65">{t('tagline')}</p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <span className="text-sm font-medium text-ink">{t('exploreTitle')}</span>
          {explore.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="ring-focus w-fit rounded text-ink/65 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-standard)] hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <nav aria-label={t('legalTitle')} className="flex flex-col gap-2 text-sm">
          <span className="text-sm font-medium text-ink">{t('legalTitle')}</span>
          <Link
            href="/policy"
            className="ring-focus w-fit rounded text-ink/65 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-standard)] hover:text-ink"
          >
            {t('policy')}
          </Link>
        </nav>
      </div>

      <div>
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-ink/45 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {nav('brand')} {nav('brandTag')} — {t('rights')}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{nav('edition')}</span>
            <span aria-hidden>·</span>
            <Link href="/data" className="ring-focus rounded hover:text-ink">
              {dataT('versionLabel')} {DATASET_VERSION}
            </Link>
            <span aria-hidden>·</span>
            <Link href="/policy" className="ring-focus rounded hover:text-ink">
              {dataT('licenseLabel')} {DATASET_LICENSE}
            </Link>
          </p>
          <p>{t('credit')}</p>
        </div>
      </div>

      <div className="overflow-hidden py-6" aria-label="Supporting institutions">
        <div className="logo-marquee" dir="ltr">
          <div className="logo-marquee-track">
            {Array.from({ length: 10 }).flatMap((_, group) =>
              logos.map((logo) => (
                <img
                  key={`${logo.src}-${group}`}
                  src={logo.src}
                  alt={group === 0 ? logo.alt : ''}
                  aria-hidden={group === 0 ? undefined : true}
                  className="h-12 w-auto max-w-[260px] shrink-0 object-contain opacity-90 sm:h-20 sm:max-w-[420px]"
                  loading="lazy"
                  decoding="async"
                />
              ))
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

