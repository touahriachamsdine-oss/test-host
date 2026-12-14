import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { FileText, ExternalLink, GraduationCap, Briefcase, FolderGit2, Lock, Edit3 } from 'lucide-react';
import { auth } from '@/auth';
import { getPublicMemberProfile } from '@/lib/members';
import { collegeLabel } from '@/data/colleges';
import { specialtyLabel } from '@/data/specialties';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

const ROLE_LABELS: Record<string, Record<Locale, string>> = {
  student: { en: 'Student', fr: 'Étudiant', ar: 'طالب' },
  teacher: { en: 'Teacher / Researcher', fr: 'Enseignant / Chercheur', ar: 'أستاذ / باحث' },
  mentor: { en: 'Incubator / Mentor', fr: 'Incubateur / Mentor', ar: 'حاضنة / مؤطر' },
  founder: { en: 'Founder / Partner', fr: 'Fondateur / Partenaire', ar: 'مؤسس / شريك' }
};

const COPY: Record<
  Locale,
  {
    signInGateTitle: string;
    signInGateBody: string;
    signInBtn: string;
    editProfile: string;
    downloadCv: string;
    skillsTitle: string;
    projectsTitle: string;
    noProjects: string;
    interestedTitle: string;
    noInterests: string;
    backToCollaborate: string;
    yearPrefix: string;
  }
> = {
  en: {
    signInGateTitle: 'Sign in to view collaborator profiles',
    signInGateBody: 'To protect student and researcher privacy, CVs and portfolio projects are visible to signed-in community members.',
    signInBtn: 'Sign in',
    editProfile: 'Edit my profile',
    downloadCv: 'View CV (PDF)',
    skillsTitle: 'Skills & Expertise',
    projectsTitle: 'Portfolio Projects',
    noProjects: 'No personal projects published yet.',
    interestedTitle: 'Interested in collaborating on',
    noInterests: 'No active startup interests yet.',
    backToCollaborate: 'Back to Collaboration Board',
    yearPrefix: 'Year'
  },
  fr: {
    signInGateTitle: 'Connectez-vous pour voir les profils',
    signInGateBody: 'Pour protéger la confidentialité des membres, les CV et projets sont accessibles uniquement aux membres connectés.',
    signInBtn: 'Se connecter',
    editProfile: 'Modifier mon profil',
    downloadCv: 'Voir le CV (PDF)',
    skillsTitle: 'Compétences & Domaines',
    projectsTitle: 'Projets & Réalisations',
    noProjects: 'Aucun projet personnel publié pour le moment.',
    interestedTitle: 'Intéressé par les projets suivants',
    noInterests: 'Aucun projet suivi pour le moment.',
    backToCollaborate: 'Retour au tableau de collaboration',
    yearPrefix: 'Année'
  },
  ar: {
    signInGateTitle: 'سجّل الدخول لعرض ملفات المتعاونين',
    signInGateBody: 'لحماية خصوصية الطلبة والباحثين، السير الذاتية والمشاريع الشخصية متاحة فقط لأعضاء المنصة المسجلين.',
    signInBtn: 'تسجيل الدخول',
    editProfile: 'تعديل ملفي',
    downloadCv: 'عرض السيرة الذاتية (PDF)',
    skillsTitle: 'المهارات والخبرات',
    projectsTitle: 'معرض المشاريع الشخصية',
    noProjects: 'لم يقم هذا العضو بنشر مشاريع شخصية بعد.',
    interestedTitle: 'مهتم بالتعاون في',
    noInterests: 'لا توجد مشاريع محددة بعد.',
    backToCollaborate: 'العودة إلى لوحة التعاون',
    yearPrefix: 'السنة'
  }
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const profile = await getPublicMemberProfile(id);
  return { title: profile ? `${profile.name} — Collaborator Profile` : 'Collaborator Profile' };
}

export default async function MemberPublicProfilePage({
  params
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id } = await params;
  const locale = (await getLocale()) as Locale;
  const c = COPY[locale] ?? COPY.en;
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <section className="mx-auto max-w-2xl px-4 pb-16 pt-12 sm:px-6">
        <div className="rounded-2xl bg-surface p-6 sm:p-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-signal/15 text-signal">
            <Lock size={18} aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-ink">{c.signInGateTitle}</h1>
          <p className="mt-2 text-sm leading-6 text-ink/65">{c.signInGateBody}</p>
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/member/${id}`)}`}
            className="ring-focus mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-signal px-5 text-sm font-medium text-on-signal hover:bg-signal/90"
          >
            {c.signInBtn}
          </Link>
        </div>
      </section>
    );
  }

  const profile = await getPublicMemberProfile(id);
  if (!profile) notFound();

  const isOwner = session.user.id === profile.id;
  const roleText =
    (profile.roleType && ROLE_LABELS[profile.roleType]?.[locale]) ||
    (profile.roleType ? ROLE_LABELS[profile.roleType]?.en : null);
  const college = profile.collegeId ? collegeLabel(profile.collegeId, locale) : null;
  const specialty = profile.specialty ? specialtyLabel(profile.specialty, locale) : null;
  const skillChips = (profile.skills ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6">
      <div className="mb-6">
        <Link href="/collaborate" className="text-xs font-medium text-ink/55 hover:text-ink">
          ← {c.backToCollaborate}
        </Link>
      </div>

      <header className="rounded-2xl bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xl font-semibold text-accent">
              {profile.name.trim().charAt(0).toLocaleUpperCase()}
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-ink">{profile.name}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink/70">
                {roleText && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-signal/15 px-2.5 py-0.5 font-medium text-signal">
                    <Briefcase size={12} aria-hidden />
                    {roleText}
                  </span>
                )}
                {college && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-paper/70 px-2.5 py-0.5 text-ink/75">
                    <GraduationCap size={12} aria-hidden />
                    {college}
                  </span>
                )}
                {specialty && <span className="text-ink/60">{specialty}</span>}
                {profile.roleType === 'student' && profile.studyYear && (
                  <span className="font-mono text-ink/50">
                    {c.yearPrefix} {profile.studyYear}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="ring-focus inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-paper hover:bg-accent/90"
              >
                <FileText size={14} aria-hidden />
                {c.downloadCv}
              </a>
            )}
            {isOwner && (
              <Link
                href="/profile"
                className="ring-focus inline-flex items-center gap-1.5 rounded-lg bg-paper/75 px-3.5 py-2 text-xs font-medium text-ink hover:bg-paper"
              >
                <Edit3 size={13} aria-hidden />
                {c.editProfile}
              </Link>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="mt-5 max-w-3xl text-sm leading-6 text-ink/80">{profile.bio}</p>
        )}

        {(profile.linkedinUrl || profile.githubUrl || profile.websiteUrl) && (
          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-signal hover:underline"
              >
                <ExternalLink size={12} aria-hidden /> LinkedIn
              </a>
            )}
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-signal hover:underline"
              >
                <ExternalLink size={12} aria-hidden /> GitHub
              </a>
            )}
            {profile.websiteUrl && (
              <a
                href={profile.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-signal hover:underline"
              >
                <ExternalLink size={12} aria-hidden /> Website
              </a>
            )}
          </div>
        )}

        {skillChips.length > 0 && (
          <div className="mt-5">
            <p className="text-xs font-medium text-ink/50">{c.skillsTitle}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {skillChips.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-paper/70 px-3 py-1 text-xs text-ink/80"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </header>

      <div className="mt-10">
        <div className="flex items-center gap-2">
          <FolderGit2 size={18} className="text-accent" aria-hidden />
          <h2 className="text-lg font-semibold text-ink">{c.projectsTitle}</h2>
        </div>
        {profile.projects.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-surface p-5 text-sm text-ink/60">{c.noProjects}</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {profile.projects.map((proj) => (
              <li key={proj.id} className="card-soft flex flex-col justify-between p-5">
                <div>
                  <h3 className="text-base font-semibold text-ink">{proj.title}</h3>
                  {proj.roleInProject && (
                    <p className="mt-0.5 text-xs font-medium text-accent">{proj.roleInProject}</p>
                  )}
                  <p className="mt-2 text-sm leading-6 text-ink/70">{proj.summary}</p>
                  {proj.techStack && (
                    <p className="mt-2 font-mono text-[11px] text-ink/50">{proj.techStack}</p>
                  )}
                  {proj.images.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {proj.images.map((img) => (
                        <a
                          key={img}
                          href={img}
                          target="_blank"
                          rel="noreferrer"
                          className="block overflow-hidden rounded-lg bg-paper/70"
                        >
                          <img src={img} alt={proj.title} className="h-28 w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                {proj.projectUrl && (
                  <a
                    href={proj.projectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-signal hover:underline"
                  >
                    <ExternalLink size={12} aria-hidden />
                    {proj.projectUrl}
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-10">
        <h2 className="text-sm font-medium text-ink/60">{c.interestedTitle}</h2>
        {profile.interestedStartups.length === 0 ? (
          <p className="mt-2 text-sm text-ink/50">{c.noInterests}</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.interestedStartups.map((s) => (
              <Link
                key={s.id}
                href={`/startup/${s.id}`}
                className="card-soft ring-focus inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-ink hover:text-signal"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                {s.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
