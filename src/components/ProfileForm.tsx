'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Check, FileUp, FileText, Trash2 } from 'lucide-react';
import { COLLEGES, collegeLabel } from '@/data/colleges';
import { SPECIALTY_GROUPS, SPECIALTY_IDS, specialtyLabel, specialtyGroupLabel } from '@/data/specialties';
import type { Locale } from '@/i18n/routing';

const YEARS = [1, 2, 3, 4, 5, 6, 7, 8];
const GRADE_OPTIONS = [
  'professor','mca','mcb','maa','mab','assistant','doctoral','vacataire','engineer','technician','other'
] as const;
const SPECIALTY_SET = SPECIALTY_IDS;
const GRADE_SET = new Set<string>(GRADE_OPTIONS);

interface ProfileData {
  id?: string;
  name: string;
  roleType: string | null;
  studentSerial: string | null;
  collegeId: string | null;
  studyYear: number | null;
  specialty: string | null;
  grade: string | null;
  digestOptIn: boolean;
  bio?: string | null;
  skills?: string | null;
  cvUrl?: string | null;
  cvFilename?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
}

const RICH_LABELS: Record<
  Locale,
  {
    bioLabel: string;
    bioPlaceholder: string;
    skillsLabel: string;
    skillsPlaceholder: string;
    cvLabel: string;
    uploadCv: string;
    uploadingCv: string;
    viewCv: string;
    removeCv: string;
    cvError: string;
    linkedinLabel: string;
    githubLabel: string;
    websiteLabel: string;
  }
> = {
  en: {
    bioLabel: 'Short bio & collaboration goals',
    bioPlaceholder: 'Tell potential teammates or supervisors what you work on and what kind of team you want to join...',
    skillsLabel: 'Key skills / domain expertise',
    skillsPlaceholder: 'e.g. Embedded C++, CAD, Python, Market Validation, Biotech Lab',
    cvLabel: 'Curriculum Vitae (PDF, max 5 MB)',
    uploadCv: 'Upload PDF CV',
    uploadingCv: 'Uploading CV...',
    viewCv: 'View uploaded CV',
    removeCv: 'Remove',
    cvError: 'Upload failed. Please choose a PDF file under 5 MB.',
    linkedinLabel: 'LinkedIn URL',
    githubLabel: 'GitHub / Portfolio URL',
    websiteLabel: 'Personal website'
  },
  fr: {
    bioLabel: 'Bio & objectifs de collaboration',
    bioPlaceholder: 'Présentez votre parcours et le type de projet ou d’équipe que vous recherchez...',
    skillsLabel: 'Compétences clés / domaines',
    skillsPlaceholder: 'ex. C++ embarqué, CAO, Python, Étude de marché, Labo Biotech',
    cvLabel: 'Curriculum Vitae (PDF, max 5 Mo)',
    uploadCv: 'Téléverser un CV (PDF)',
    uploadingCv: 'Téléversement...',
    viewCv: 'Voir le CV',
    removeCv: 'Retirer',
    cvError: 'Échec du téléversement. Choisissez un fichier PDF de moins de 5 Mo.',
    linkedinLabel: 'Lien LinkedIn',
    githubLabel: 'Lien GitHub / Portfolio',
    websiteLabel: 'Site personnel'
  },
  ar: {
    bioLabel: 'نبذة قصيرة وأهداف التعاون',
    bioPlaceholder: 'عرّف زملاءك أو المشرفين بتخصصك وما تبحث عنه في المشاريع القادمة...',
    skillsLabel: 'المهارات الرئيسية والخبرات',
    skillsPlaceholder: 'مثال: الأنظمة المدمجة، Python، التصميم ثلاثي الأبعاد، دراسة السوق',
    cvLabel: 'السيرة الذاتية (PDF، حد أقصى 5 ميغابايت)',
    uploadCv: 'رفع السيرة الذاتية (PDF)',
    uploadingCv: 'جاري الرفع...',
    viewCv: 'عرض السيرة الذاتية',
    removeCv: 'إزالة',
    cvError: 'فشل الرفع. يرجى اختيار ملف PDF أقل من 5 ميغابايت.',
    linkedinLabel: 'رابط LinkedIn',
    githubLabel: 'رابط GitHub أو الأعمال',
    websiteLabel: 'الموقع الشخصي'
  }
};

export function ProfileForm({ profile }: { profile: ProfileData }) {
  const t = useTranslations('Profile');
  const tAuth = useTranslations('Auth');
  const locale = useLocale() as Locale;
  const router = useRouter();

  const initialRole =
    profile.roleType === 'teacher' || profile.roleType === 'mentor' || profile.roleType === 'founder'
      ? profile.roleType
      : 'student';
  const [roleType, setRoleType] = useState<'student' | 'teacher' | 'mentor' | 'founder'>(initialRole);
  const extraRoleLabels: Record<'mentor' | 'founder', Record<string, string>> = {
    mentor: { en: 'Incubator / Mentor', fr: 'Incubateur / Mentor', ar: 'حاضنة / مؤطر' },
    founder: { en: 'Founder / Partner', fr: 'Fondateur / Partenaire', ar: 'مؤسس / شريك' }
  };
  const [collegeId, setCollegeId] = useState(profile.collegeId ?? '');
  const initialSpecialty = profile.specialty ?? '';
  const [specialty, setSpecialty] = useState(SPECIALTY_SET.has(initialSpecialty) ? initialSpecialty : (initialSpecialty ? 'other' : ''));
  const [specialtyOther, setSpecialtyOther] = useState(SPECIALTY_SET.has(initialSpecialty) ? '' : initialSpecialty);
  const [studentSerial, setStudentSerial] = useState(profile.studentSerial ?? '');
  const [studyYear, setStudyYear] = useState(String(profile.studyYear ?? ''));
  const initialGrade = profile.grade ?? '';
  const [grade, setGrade] = useState(GRADE_SET.has(initialGrade) ? initialGrade : (initialGrade ? 'other' : ''));
  const [gradeOther, setGradeOther] = useState(GRADE_SET.has(initialGrade) ? '' : initialGrade);
  const [digestOptIn, setDigestOptIn] = useState(profile.digestOptIn);
  const [bio, setBio] = useState(profile.bio ?? '');
  const [skills, setSkills] = useState(profile.skills ?? '');
  const [cvUrl, setCvUrl] = useState(profile.cvUrl ?? '');
  const [cvFilename, setCvFilename] = useState(profile.cvFilename ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl ?? '');
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl ?? '');
  const [uploadingCv, setUploadingCv] = useState(false);

  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rl = RICH_LABELS[locale] ?? RICH_LABELS.en;

  async function handleCvUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('kind', 'cv');
      fd.append('file', file);
      const res = await fetch('/api/me/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        setError(rl.cvError);
        return;
      }
      const data = (await res.json()) as { url: string; filename: string };
      setCvUrl(data.url);
      setCvFilename(data.filename);
    } catch {
      setError(rl.cvError);
    } finally {
      setUploadingCv(false);
      event.target.value = '';
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setSaved(false);
    setError(null);

    const specialtyValue = specialty === 'other' ? specialtyOther.trim() : specialty;
    const gradeValue = grade === 'other' ? gradeOther.trim() : grade;
    const payload: Record<string, unknown> = {
      roleType,
      collegeId,
      specialty: specialtyValue,
      digestOptIn,
      bio,
      skills,
      cvUrl,
      cvFilename,
      linkedinUrl,
      githubUrl,
      websiteUrl
    };
    if (roleType === 'student') {
      payload.studentSerial = studentSerial;
      payload.studyYear = studyYear ? Number(studyYear) : undefined;
    } else if (roleType === 'teacher') {
      payload.grade = gradeValue;
    }

    try {
      const response = await fetch('/api/me/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        setError(t('error'));
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError(t('error'));
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    'ring-focus mt-1 w-full rounded-lg bg-paper/75 px-3 py-2 text-sm text-ink placeholder:text-ink/35';
  const labelClass = 'block text-xs font-medium text-ink/55';

  return (
    <form onSubmit={submit} className="mt-8 max-w-2xl space-y-4">
      <div className="rounded-2xl bg-surface p-4 text-sm text-ink/65">
        <span className={labelClass}>{t('nameLabel')}</span>
        <p className="mt-1 font-medium text-ink">{profile.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          {t('roleLabel')}
          <select
            value={roleType}
            onChange={(event) => setRoleType(event.target.value as 'student' | 'teacher' | 'mentor' | 'founder')}
            className={inputClass}
          >
            <option value="student">{t('student')}</option>
            <option value="teacher">{t('teacher')}</option>
            <option value="mentor">{extraRoleLabels.mentor[locale] ?? extraRoleLabels.mentor.en}</option>
            <option value="founder">{extraRoleLabels.founder[locale] ?? extraRoleLabels.founder.en}</option>
          </select>
        </label>

        <label className={labelClass}>
          {t('collegeLabel')}
          <select
            value={collegeId}
            onChange={(event) => setCollegeId(event.target.value)}
            required
            className={inputClass}
          >
            <option value="" disabled>
              {t('collegePlaceholder')}
            </option>
            {COLLEGES.map((college) => (
              <option key={college.id} value={college.id}>
                {collegeLabel(college.id, locale)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {roleType === 'student' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            {t('studyYearLabel')}
            <select
              value={studyYear}
              onChange={(event) => setStudyYear(event.target.value)}
              className={inputClass}
            >
              <option value="">{t('studyYearPlaceholder')}</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>
                  {t('yearOption', { year })}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            {t('serialLabel')}
            <input
              value={studentSerial}
              onChange={(event) => setStudentSerial(event.target.value)}
              maxLength={40}
              className={inputClass}
            />
          </label>
        </div>
      ) : roleType === 'teacher' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            {t('gradeLabel')}
            <select value={grade} onChange={(event) => setGrade(event.target.value)} className={inputClass}>
              <option value="">{tAuth('selectPlaceholder')}</option>
              {GRADE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{tAuth(`gradeOptions.${opt}`)}</option>
              ))}
            </select>
            {grade === 'other' && (
              <input value={gradeOther} onChange={(event) => setGradeOther(event.target.value)} maxLength={80} className={`${inputClass} mt-2`} placeholder={tAuth('gradeOtherPlaceholder')} />
            )}
          </label>
        </div>
      ) : null}

      <label className={labelClass}>
        {t('specialtyLabel')}
        <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className={inputClass}>
          <option value="">{tAuth('selectPlaceholder')}</option>
          {SPECIALTY_GROUPS.map((group) => (
            <optgroup key={group.id} label={specialtyGroupLabel(group, locale)}>
              {group.items.map((item) => (
                <option key={item.id} value={item.id}>
                  {specialtyLabel(item.id, locale)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {specialty === 'other' && (
          <input value={specialtyOther} onChange={(event) => setSpecialtyOther(event.target.value)} maxLength={120} className={`${inputClass} mt-2`} placeholder={tAuth('specialtyOtherPlaceholder')} />
        )}
      </label>

      <label className={labelClass}>
        {rl.skillsLabel}
        <input
          value={skills}
          onChange={(event) => setSkills(event.target.value)}
          maxLength={300}
          placeholder={rl.skillsPlaceholder}
          className={inputClass}
        />
      </label>

      <label className={labelClass}>
        {rl.bioLabel}
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={800}
          rows={3}
          placeholder={rl.bioPlaceholder}
          className={inputClass}
        />
      </label>

      <div className="rounded-2xl bg-surface p-4">
        <span className={labelClass}>{rl.cvLabel}</span>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className="ring-focus inline-flex cursor-pointer items-center gap-2 rounded-lg bg-paper/80 px-3.5 py-2 text-xs font-medium text-ink hover:bg-paper">
            <FileUp size={15} className="text-accent" aria-hidden />
            <span>{uploadingCv ? rl.uploadingCv : rl.uploadCv}</span>
            <input
              type="file"
              accept="application/pdf"
              disabled={uploadingCv}
              onChange={handleCvUpload}
              className="sr-only"
            />
          </label>
          {cvUrl && (
            <>
              <a
                href={cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent/15 px-3 py-2 text-xs font-medium text-accent hover:bg-accent/25"
              >
                <FileText size={14} aria-hidden />
                <span>{cvFilename || rl.viewCv}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setCvUrl('');
                  setCvFilename('');
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs text-ink/55 hover:text-red-500"
              >
                <Trash2 size={13} aria-hidden />
                {rl.removeCv}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className={labelClass}>
          {rl.linkedinLabel}
          <input
            type="url"
            value={linkedinUrl}
            onChange={(event) => setLinkedinUrl(event.target.value)}
            maxLength={300}
            placeholder="https://linkedin.com/in/..."
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          {rl.githubLabel}
          <input
            type="url"
            value={githubUrl}
            onChange={(event) => setGithubUrl(event.target.value)}
            maxLength={300}
            placeholder="https://github.com/..."
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          {rl.websiteLabel}
          <input
            type="url"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            maxLength={300}
            placeholder="https://..."
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex items-start gap-3 rounded-2xl bg-surface p-4 text-sm text-ink/65">
        <input
          type="checkbox"
          checked={digestOptIn}
          onChange={(event) => setDigestOptIn(event.target.checked)}
          className="mt-0.5 accent-signal"
        />
        <span>
          <span className="font-medium text-ink">{t('digestLabel')}</span>
          <span className="mt-0.5 block text-xs leading-5 text-ink/65">{t('digestHint')}</span>
        </span>
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="ring-focus rounded bg-signal px-4 py-2 text-sm font-medium text-paper disabled:opacity-60"
        >
          {busy ? t('saving') : t('save')}
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-sm text-signal">
            <Check size={14} aria-hidden /> {t('saved')}
          </span>
        )}
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </form>
  );
}
