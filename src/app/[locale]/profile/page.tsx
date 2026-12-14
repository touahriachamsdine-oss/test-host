import { redirect, Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { getMemberProfile, getMemberProjects } from '@/lib/members';
import { ProfileForm } from '@/components/ProfileForm';
import { MemberProjectsManager } from '@/components/MemberProjectsManager';
import type { Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Profile' });
  return { title: t('title') };
}

const ACTION_LABELS: Record<string, { dashboard: string; publicProfile: string }> = {
  en: { dashboard: 'My Dashboard', publicProfile: 'View Public Profile' },
  fr: { dashboard: 'Mon tableau de bord', publicProfile: 'Voir mon profil public' },
  ar: { dashboard: 'لوحة التحكم', publicProfile: 'عرض ملفي العام' }
};

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    redirect({ href: '/login?callbackUrl=%2Fprofile', locale });
    return;
  }

  const [profile, projects] = await Promise.all([
    getMemberProfile(session.user.id),
    getMemberProjects(session.user.id)
  ]);
  if (!profile) {
    redirect({ href: '/login', locale });
    return;
  }

  const t = await getTranslations({ locale, namespace: 'Profile' });
  const actions = ACTION_LABELS[locale as Locale] ?? ACTION_LABELS.en;

  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t('title')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">{t('subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard"
            className="ring-focus rounded-lg bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface/80"
          >
            {actions.dashboard}
          </Link>
          <Link
            href={`/member/${profile.id}`}
            className="ring-focus rounded-lg bg-accent/15 px-3.5 py-2 text-xs font-medium text-accent hover:bg-accent/25"
          >
            {actions.publicProfile}
          </Link>
        </div>
      </div>
      {(!profile.collegeId || !profile.roleType) && (
        <p className="mt-4 max-w-2xl rounded-2xl bg-signal/15 px-4 py-3 text-sm leading-6 text-ink/75">
          {t('completePrompt')}
        </p>
      )}
      <ProfileForm profile={profile} />
      <MemberProjectsManager initialProjects={projects} />
    </section>
  );
}
