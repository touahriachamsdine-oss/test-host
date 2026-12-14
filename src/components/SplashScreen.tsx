'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { ShinyText } from '@/components/reactbits/ShinyText';

type SplashPhase = 'hidden' | 'enter' | 'leave';

const SPLASH_KEY = 'almulhim-splash-seen';
const ENTER_MS = 2100;
const LEAVE_MS = 450;

const SPLASH_STARS = [
  { x: '16%', y: '22%', s: 3, d: '0.1s' },
  { x: '82%', y: '19%', s: 4, d: '0.3s' },
  { x: '24%', y: '74%', s: 3, d: '0.5s' },
  { x: '78%', y: '72%', s: 3, d: '0.2s' },
  { x: '12%', y: '48%', s: 2, d: '0.6s' },
  { x: '88%', y: '50%', s: 2, d: '0.4s' },
  { x: '34%', y: '16%', s: 2, d: '0.7s' },
  { x: '67%', y: '82%', s: 3, d: '0.25s' }
];

/**
 * One-time-per-session entrance splash on the index page only.
 * Skipped for prefers-reduced-motion users and dismissible on click/tap.
 */
export function SplashScreen() {
  const t = useTranslations('Splash');
  const pathname = usePathname();
  const [phase, setPhase] = useState<SplashPhase>('hidden');

  const dismiss = () => {
    setPhase((prev) => (prev === 'enter' ? 'leave' : prev));
    window.setTimeout(() => {
      setPhase('hidden');
      document.documentElement.style.overflow = '';
    }, LEAVE_MS);
  };

  useEffect(() => {
    if (pathname !== '/') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SPLASH_KEY) === '1';
    } catch {
      seen = false;
    }
    if (seen) return;

    setPhase('enter');
    document.documentElement.style.overflow = 'hidden';
    try {
      window.sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      /* ignore */
    }

    const enterTimer = window.setTimeout(() => setPhase('leave'), ENTER_MS);
    const leaveTimer = window.setTimeout(() => {
      setPhase('hidden');
      document.documentElement.style.overflow = '';
    }, ENTER_MS + LEAVE_MS);

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(leaveTimer);
      document.documentElement.style.overflow = '';
    };
  }, [pathname]);

  if (phase === 'hidden') return null;

  return (
    <div
      className={`splash-root${phase === 'leave' ? ' splash-root--leave' : ''}`}
      role="presentation"
      aria-hidden="true"
      onClick={dismiss}
    >
      <div className="splash-glow" />
      <div className="splash-glow splash-glow--accent" />

      {/* Twinkling stardust */}
      {SPLASH_STARS.map((st, idx) => (
        <span
          key={idx}
          className="splash-star"
          style={{
            left: st.x,
            top: st.y,
            width: `${st.s}px`,
            height: `${st.s}px`,
            animationDelay: st.d
          }}
        />
      ))}

      {/* Rotating celestial astrolabe rings */}
      <svg className="splash-orbit splash-orbit--outer" viewBox="0 0 400 400" fill="none">
        <circle
          cx="200"
          cy="200"
          r="182"
          stroke="var(--signal)"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle cx="200" cy="18" r="3.5" fill="var(--signal)" fillOpacity="0.85" />
        <circle cx="200" cy="382" r="2.5" fill="var(--accent)" fillOpacity="0.8" />
      </svg>

      <svg className="splash-orbit splash-orbit--inner" viewBox="0 0 400 400" fill="none">
        <circle
          cx="200"
          cy="200"
          r="142"
          stroke="var(--accent)"
          strokeOpacity="0.26"
          strokeWidth="1.1"
          strokeDasharray="2 8"
        />
        <circle cx="58" cy="200" r="3" fill="var(--accent)" fillOpacity="0.9" />
        <circle cx="342" cy="200" r="2.5" fill="var(--signal)" fillOpacity="0.8" />
      </svg>

      <div className="splash-frame" />
      <div className="splash-center">
        <div className="splash-logo-wrap">
          <img
            src="/media/logo-dark.png"
            alt=""
            aria-hidden="true"
            className="logo-for-dark h-48 w-auto object-contain"
          />
          <img
            src="/media/logo-light.png"
            alt=""
            aria-hidden="true"
            className="logo-for-light h-48 w-auto object-contain"
          />
        </div>
        <p className="splash-overline">{t('overline')}</p>
        <h1 className="splash-wordmark" dir="rtl" lang="ar">
          <span style={{ fontFamily: 'var(--font-logo-arabic)' }}>الملهم</span>
        </h1>
        <div className="splash-rule" />
        <p className="splash-tagline">
          <ShinyText speed={1.6}>{t('tagline')}</ShinyText>
        </p>
        <p className="splash-ref">{t('reference')}</p>
      </div>
      <div className="splash-progress" />
    </div>
  );
}
