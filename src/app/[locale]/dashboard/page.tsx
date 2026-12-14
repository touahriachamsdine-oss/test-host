import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import {
  FileText,
  FolderGit2,
  Bookmark,
  Users,
  Sparkles,
  GraduationCap,
  Briefcase,
  ArrowRight
} from 'lucide-react';
import { auth } from '@/auth';
import { redirect, Link } from '@/i18n/navigation';
import {
  getMemberProfile,
  getMemberProjects,
  getSavedIds,
  getCollegeCollaborators
} from '@/lib/members';
import { getMemberInterests, getNationalBoard } from '@/lib/interests';
import { collegeLabel } from '@/data/colleges';
import { specialtyLabel } from '@/data/specialties';
import type { Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

const ROLE_CONFIG: Record<
  string,
  Record<Locale, { badge: string; headline: string; tip: string }>
> = {
  student: {
    en: {
      badge: 'Student Workspace',
      headline: 'Build your PFE or startup team',
      tip: 'Upload your CV and past prototypes so supervisors, mentors, and co-founders can evaluate your skills.'
    },
    fr: {
      badge: 'Espace Étudiant',
      headline: 'Formez votre équipe PFE ou startup',
      tip: 'Ajoutez votre CV et vos prototypes pour que les encadrants et cofondateurs découvrent vos compétences.'
    },
    ar: {
      badge: 'لوحة الطالب',
      headline: 'كوّن فريق مشروع تخرجك أو شركتك الناشئة',
      tip: 'أضف سيرتك الذاتية ومشاريعك السابقة ليتعرف المشرفون والشركاء على مهاراتك.'
    }
  },
  teacher: {
    en: {
      badge: 'Teacher / Researcher Workspace',
      headline: 'Supervise & guide deep-tech teams',
      tip: 'Share your academic bio, CV, and lab projects so students and founders can connect with your expertise.'
    },
    fr: {
      badge: 'Espace Enseignant / Chercheur',
      headline: 'Encadrez et orientez les équipes deep-tech',
      tip: 'Partagez votre CV et vos travaux de recherche pour attirer des étudiants et projets compatibles.'
    },
    ar: {
      badge: 'لوحة الأستاذ / الباحث',
      headline: 'أشرف على فرق التكنولوجيا العميقة ووجّهها',
      tip: 'شارك سيرتك الأكاديمية ومشاريعك البحثية ليتواصل معك الطلبة والمؤسسون.'
    }
  },
  mentor: {
    en: {
      badge: 'Incubator / Mentor Workspace',
      headline: 'Spot high-potential teams early',
      tip: 'Browse campus collaboration boards, inspect student CVs and prototypes, and back promising builders.'
    },
    fr: {
      badge: 'Espace Incubateur / Mentor',
      headline: 'Repérez les équipes à fort potentiel',
      tip: 'Consultez les tableaux universitaires, parcourez les CV et prototypes, et accompagnez les porteurs de projets.'
    },
    ar: {
      badge: 'لوحة الحاضنة / المؤطر',
      headline: 'اكتشف الفرق الواعدة مبكراً',
      tip: 'تصفح لوحات التعاون الجامعية، واطلع على السير الذاتية والنماذج الأولية لدعم المبادرين.'
    }
  },
  founder: {
    en: {
      badge: 'Founder / Partner Workspace',
      headline: 'Recruit technical talent & partners',
      tip: 'Review collaborator profiles, CVs, and project galleries across Algerian universities.'
    },
    fr: {
      badge: 'Espace Fondateur / Partenaire',
      headline: 'Recrutez des talents techniques & partenaires',
      tip: 'Consultez les profils, CV et réalisations des étudiants et chercheurs à travers le pays.'
    },
    ar: {
      badge: 'لوحة المؤسس / الشريك',
      headline: 'استقطب الكفاءات التقنية والشركاء',
      tip: 'راجع ملفات المتعاونين وسيرهم الذاتية ومعارض مشاريعهم عبر الجامعات الجزائرية.'
    }
  }
};

const UI_COPY: Record<
  Locale,
  {
    welcome: string;
    savedCount: string;
    collabCount: string;
    projectsCount: string;
    cvStatus: string;
    cvReady: string;
    cvMissing: string;
    editProfile: string;
    publicProfile: string;
    activeCollabs: string;
    browseIdeas: string;
    campusPeers: string;
    noPeers: string;
    trendingNational: string;
    hasCvTag: string;
    projectsTag: string;
  }
> = {
  en: {
    welcome: 'Welcome back',
    savedCount: 'Saved ideas',
    collabCount: 'Active interests',
    projectsCount: 'Portfolio projects',
    cvStatus: 'CV status',
    cvReady: 'Uploaded',
    cvMissing: 'Missing',
    editProfile: 'Edit Profile, CV & Projects',
    publicProfile: 'My Public Profile',
    activeCollabs: 'Your active collaboration interests',
    browseIdeas: 'Browse all ideas',
    campusPeers: 'Collaborators at your institution',
    noPeers: 'No other members listed at your institution yet.',
    trendingNational: 'Active projects across Algeria',
    hasCvTag: 'CV',
    projectsTag: 'projects'
  },
  fr: {
    welcome: 'Bon retour',
    savedCount: 'Idées sauvegardées',
    collabCount: 'Intérêts actifs',
    projectsCount: 'Projets portfolio',
    cvStatus: 'Statut du CV',
    cvReady: 'Téléversé',
    cvMissing: 'Manquant',
    editProfile: 'Modifier profil, CV & projets',
    publicProfile: 'Mon profil public',
    activeCollabs: 'Vos collaborations actives',
    browseIdeas: 'Parcourir les idées',
    campusPeers: 'Collaborateurs dans votre établissement',
    noPeers: 'Aucun autre membre inscrit dans votre établissement pour le moment.',
    trendingNational: 'Projets actifs en Algérie',
    hasCvTag: 'CV',
    projectsTag: 'projets'
  },
  ar: {
    welcome: 'مرحباً بعودتك',
    savedCount: 'الأفكار المحفوظة',
    collabCount: 'اهتمامات التعاون',
    projectsCount: 'مشاريع المعرض',
    cvStatus: 'السيرة الذاتية',
    cvReady: 'مرفوعة',
    cvMissing: 'غير مرفوعة',
    editProfile: 'تعديل الملف والسيرة والمشاريع',
    publicProfile: 'ملفي العام',
    activeCollabs: 'مشاريع التعاون النشطة',
    browseIdeas: 'تصفح جميع الأفكار',
    campusPeers: 'متعاونون في مؤسستك',
    noPeers: 'لا يوجد أعضاء آخرون في مؤسستك بعد.',
    trendingNational: 'مشاريع نشطة عبر الجزائر',
    hasCvTag: 'CV',
    projectsTag: 'مشاريع'
  }
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Dashboard' };
}

export default async function MemberDashboardPage() {
  const locale = (await getLocale()) as Locale;
  const session = await auth();
  if (!session?.user?.id) {
    redirect({ href: '/login?callbackUrl=%2Fdashboard', locale });
    return;
  }

  const memberId = session.user.id;
  const [profile, projects, savedIds, interests, national] = await Promise.all([
    getMemberProfile(memberId),
    getMemberProjects(memberId),
    getSavedIds(memberId),
    getMemberInterests(memberId, 6),
    getNationalBoard(6)
  ]);

  if (!profile) {
    redirect({ href: '/login', locale });
    return;
  }

  const peers = profile.collegeId
    ? await getCollegeCollaborators(profile.collegeId, memberId, 8)
    : [];

  const roleKey = profile.roleType && ROLE_CONFIG[profile.roleType] ? profile.roleType : 'student';
  const roleCfg = ROLE_CONFIG[roleKey][locale] ?? ROLE_CONFIG[roleKey].en;
  const u = UI_COPY[locale] ?? UI_COPY.en;

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6">
      <header className="rounded-2xl bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
              <Sparkles size={12} aria-hidden />
              {roleCfg.badge}
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {u.welcome}, {profile.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-signal">{roleCfg.headline}</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">{roleCfg.tip}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/profile"
              className="ring-focus inline-flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2 text-xs font-medium text-on-signal hover:bg-signal/90"
            >
              {u.editProfile}
            </Link>
            <Link
              href={`/member/${profile.id}`}
              className="ring-focus inline-flex items-center gap-1.5 rounded-lg bg-paper/75 px-4 py-2 text-xs font-medium text-ink hover:bg-paper"
            >
              {u.publicProfile}
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/saved" className="rounded-xl bg-paper/65 p-4 transition-colors hover:bg-paper">
            <div className="flex items-center justify-between text-xs text-ink/55">
              <span>{u.savedCount}</span>
              <Bookmark size={14} className="text-signal" aria-hidden />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-ink">{savedIds.length}</p>
          </Link>

          <Link href="/collaborate" className="rounded-xl bg-paper/65 p-4 transition-colors hover:bg-paper">
            <div className="flex items-center justify-between text-xs text-ink/55">
              <span>{u.collabCount}</span>
              <Users size={14} className="text-accent" aria-hidden />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-ink">{interests.length}</p>
          </Link>

          <Link href="/profile" className="rounded-xl bg-paper/65 p-4 transition-colors hover:bg-paper">
            <div className="flex items-center justify-between text-xs text-ink/55">
              <span>{u.projectsCount}</span>
              <FolderGit2 size={14} className="text-accent" aria-hidden />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-ink">{projects.length}</p>
          </Link>

          <Link href="/profile" className="rounded-xl bg-paper/65 p-4 transition-colors hover:bg-paper">
            <div className="flex items-center justify-between text-xs text-ink/55">
              <span>{u.cvStatus}</span>
              <FileText size={14} className={profile.cvUrl ? 'text-accent' : 'text-signal'} aria-hidden />
            </div>
            <p className={`mt-2 text-lg font-semibold ${profile.cvUrl ? 'text-accent' : 'text-signal'}`}>
              {profile.cvUrl ? u.cvReady : u.cvMissing}
            </p>
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">{u.activeCollabs}</h2>
            <Link href="/browse" className="inline-flex items-center gap-1 text-xs text-signal hover:underline">
              {u.browseIdeas} <ArrowRight size={12} aria-hidden />
            </Link>
          </div>
          {interests.length === 0 ? (
            <div className="mt-3 rounded-2xl bg-surface p-5 text-sm text-ink/65">
              {u.trendingNational}:
              <ul className="mt-3 space-y-2">
                {national.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/startup/${p.id}`}
                      className="card-soft block p-3 text-sm font-medium text-ink hover:text-signal"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {interests.map((item) => (
                <li key={item.id}>
                  <Link href={`/startup/${item.id}`} className="card-soft block p-4">
                    <p className="text-sm font-semibold text-ink">{item.name}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-ink/65">{item.shortDescription}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">{u.campusPeers}</h2>
            {profile.collegeId && (
              <span className="inline-flex items-center gap-1 text-xs text-ink/50">
                <GraduationCap size={13} aria-hidden />
                {collegeLabel(profile.collegeId, locale)}
              </span>
            )}
          </div>
          {peers.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-surface p-5 text-sm text-ink/60">{u.noPeers}</p>
          ) : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {peers.map((peer) => {
                const spec = peer.specialty ? specialtyLabel(peer.specialty, locale) : null;
                return (
                  <li key={peer.id}>
                    <Link
                      href={`/member/${peer.id}`}
                      className="card-soft flex flex-col justify-between p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-semibold text-accent">
                            {peer.name.trim().charAt(0).toLocaleUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{peer.name}</p>
                            {spec && <p className="truncate text-xs text-ink/55">{spec}</p>}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                        {peer.roleType && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-paper/75 px-2 py-0.5 text-ink/70">
                            <Briefcase size={10} aria-hidden />
                            {peer.roleType}
                          </span>
                        )}
                        {peer.hasCv && (
                          <span className="rounded-full bg-accent/15 px-2 py-0.5 font-medium text-accent">
                            {u.hasCvTag}
                          </span>
                        )}
                        {peer.projectCount > 0 && (
                          <span className="rounded-full bg-signal/15 px-2 py-0.5 font-medium text-signal">
                            {peer.projectCount} {u.projectsTag}
                          </span>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
