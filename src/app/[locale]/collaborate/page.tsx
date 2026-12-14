import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Users } from 'lucide-react';
import { auth } from '@/auth';
import { getMemberProfile } from '@/lib/members';
import { getCollegeBoard, getMemberInterests, getNationalBoard, type BoardProject } from '@/lib/interests';
import { collegeLabel } from '@/data/colleges';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Collaborate');
  return { title: t('title'), description: t('subtitle') };
}

function ProjectItem({
  project,
  meta
}: {
  project: BoardProject;
  meta: string;
}) {
  return (
    <li>
      <Link
        href={`/startup/${project.id}`}
        className="card-soft ring-focus block p-4"
      >
        <span className="text-base font-medium text-ink transition-colors group-hover:text-signal">
          {project.name}
        </span>
        <p className="mt-1 line-clamp-2 text-sm leading-5 text-ink/65">{project.shortDescription}</p>
        <p className="mt-2 font-mono text-xs text-accent">{meta}</p>
      </Link>
    </li>
  );
}

export default async function CollaboratePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Collaborate');
  const domainNames = await getTranslations('domainNames');
  const session = await auth();

  if (!session?.user?.id) {
    const query = `?callbackUrl=${encodeURIComponent('/collaborate')}`;
    return (
      <section className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6">
        <header>
          <h1 className="text-[32px] font-semibold leading-10 tracking-tight text-ink">
            {t('title')}
          </h1>
          <p className="mt-2 max-w-xl text-base leading-6 text-ink/65">{t('subtitle')}</p>
        </header>

        <div className="mt-8 rounded-2xl bg-surface p-6 sm:p-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-signal/15 text-signal">
            <Users size={18} aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">{t('signInTitle')}</h2>
          <p className="mt-2 text-sm leading-6 text-ink/65">{t('signInText')}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Link
              href={`/login${query}`}
              className="ring-focus inline-flex h-11 items-center justify-center rounded-lg bg-signal px-5 text-sm font-medium text-on-signal hover:bg-signal/90"
            >
              {t('signIn')}
            </Link>
            <Link
              href={`/register${query}`}
              className="ring-focus inline-flex h-11 items-center justify-center rounded-lg bg-paper/70 px-5 text-sm font-medium text-ink hover:bg-paper"
            >
              {t('register')}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const [profile, interests, national] = await Promise.all([
    getMemberProfile(session.user.id),
    getMemberInterests(session.user.id),
    getNationalBoard(9)
  ]);
  const board = profile?.collegeId ? await getCollegeBoard(profile.collegeId) : [];

  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6">
      <header>
        <h1 className="text-[32px] font-semibold leading-10 tracking-tight text-ink">
          {t('title')}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-6 text-ink/65">{t('subtitle')}</p>
      </header>

      <div className="mt-8 rounded-2xl bg-surface p-5 sm:p-6">
        <p className="text-sm font-semibold text-ink">{t('howTitle')}</p>
        <ol className="mt-3 grid gap-3 text-sm leading-6 text-ink/70 sm:grid-cols-3">
          <li className="rounded-xl bg-paper/55 p-3"><span className="font-medium text-signal">1.</span> {t('howStep1')}</li>
          <li className="rounded-xl bg-paper/55 p-3"><span className="font-medium text-signal">2.</span> {t('howStep2')}</li>
          <li className="rounded-xl bg-paper/55 p-3"><span className="font-medium text-signal">3.</span> {t('howStep3')}</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/browse" className="ring-focus inline-flex h-10 items-center justify-center rounded-lg bg-signal px-4 text-sm font-medium text-on-signal hover:bg-signal/90">{t('browseProjects')}</Link>
          <Link href="/#domains" className="ring-focus inline-flex h-10 items-center justify-center rounded-lg bg-paper/60 px-4 text-sm font-medium text-ink hover:bg-paper">{t('exploreSectors')}</Link>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-ink/65">{t('yourProjects')}</h2>
            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-mono text-[11px] text-accent">{interests.length}</span>
          </div>
          {interests.length === 0 ? (
            <div className="mt-3 rounded-xl bg-surface p-5">
              <p className="text-sm leading-6 text-ink/70">{t('yourProjectsEmpty')}</p>
              <Link href="/browse" className="mt-4 inline-flex text-sm font-medium text-signal underline underline-offset-2 hover:text-ink">{t('startPicking')}</Link>
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {interests.map((project) => (
                <ProjectItem
                  key={project.id}
                  project={project}
                  meta={`${domainNames(project.domain)} · ${t('totalPeople', { count: project.total })}`}
                />
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-sm font-medium text-ink/65">
            {profile?.collegeId
              ? t('collegeBoard', { college: collegeLabel(profile.collegeId, locale) })
              : t('collegeBoardGeneric')}
          </h2>
          {!profile?.collegeId ? (
            <div className="mt-3 rounded-xl bg-surface p-4">
              <p className="text-sm leading-6 text-ink/65">{t('noCollege')}</p>
              <Link href="/profile" className="mt-3 inline-flex text-sm font-medium text-signal underline underline-offset-2 hover:text-ink">{t('completeProfile')}</Link>
            </div>
          ) : board.length === 0 ? (
            <div className="mt-3 rounded-xl bg-surface p-5">
              <p className="text-sm leading-6 text-ink/70">{t('collegeBoardEmpty')}</p>
              <p className="mt-2 text-sm leading-6 text-ink/55">{t('collegeBoardEmptyHint')}</p>
              <Link href="/browse" className="mt-3 inline-flex text-sm font-medium text-signal underline underline-offset-2 hover:text-ink">{t('startPicking')}</Link>
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {board.map((project) => (
                <ProjectItem
                  key={project.id}
                  project={project}
                  meta={`${domainNames(project.domain)} · ${t('classmates', { count: project.classmates })}`}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {national.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-ink/65">{t('collegeBoardGeneric')}</h2>
            <span className="rounded-full bg-signal/15 px-2.5 py-0.5 font-mono text-[11px] text-signal">{national.length}</span>
          </div>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {national.map((project) => (
              <ProjectItem
                key={project.id}
                project={project}
                meta={`${domainNames(project.domain)} · ${t('totalPeople', { count: project.total })}`}
              />
            ))}
          </ul>
        </section>
      )}

      <p className="mt-8 text-xs leading-5 text-ink/45">{t('privacy')}</p>
    </section>
  );
}
