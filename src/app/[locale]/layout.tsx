import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { SessionProvider } from 'next-auth/react';
import { Gulzar, IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from 'next/font/google';

import { routing } from '@/i18n/routing';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageTracker } from '@/components/PageTracker';
import { ServiceWorker } from '@/components/ServiceWorker';
import { SiteBackground } from '@/components/SiteBackground';
import { SplashScreen } from '@/components/SplashScreen';
import { ScrollReveal } from '@/components/ScrollReveal';
import '../../globals.css';

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex',
  display: 'swap'
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-arabic',
  display: 'swap'
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap'
});

const logoArabic = Gulzar({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-logo-arabic',
  display: 'swap'
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function LocaleLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const navT = await getTranslations('Navbar');
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      data-theme="dark"
      className={`${plex.variable} ${plexArabic.variable} ${plexMono.variable} ${logoArabic.variable}`}
    >
      <body className="font-sans bg-paper text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-line focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
        >
          {navT('skipToContent')}
        </a>
        <NextIntlClientProvider>
          <SessionProvider>
            <SiteBackground />
            <SplashScreen />
            <ScrollReveal />
            <div className="relative z-10 overflow-x-clip">
              <Navbar />
              <PageTracker />
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </div>
            <ServiceWorker />
          </SessionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}