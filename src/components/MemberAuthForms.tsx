'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { signIn } from 'next-auth/react';
import { GraduationCap, LogIn, MailCheck, UserRound } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { COLLEGES, collegeLabel } from '@/data/colleges';
import { SPECIALTY_GROUPS, specialtyLabel, specialtyGroupLabel } from '@/data/specialties';

function PanelShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`w-full ${wide ? 'max-w-2xl' : 'max-w-md'} rounded-2xl panel-glass p-6 sm:p-8`}>
      {children}
    </div>
  );
}

function fieldClass() {
  return 'mt-1 w-full rounded-lg field-glass ring-focus ps-3 pe-3 py-2.5 text-base text-ink transition-[border-color,box-shadow] duration-[var(--dur-base)] ease-[var(--ease-standard)] placeholder:text-ink/45';
}

const labelClass = 'text-sm font-medium text-ink/65';

const VERIFY_COPY: Record<
  string,
  {
    verifyNeeded: string;
    resendBtn: string;
    resending: string;
    resent: string;
    checkInboxTitle: string;
    checkInboxBody: string;
    goSignIn: string;
  }
> = {
  en: {
    verifyNeeded: 'Please confirm your email address before signing in.',
    resendBtn: 'Resend confirmation email',
    resending: 'Sending...',
    resent: 'Confirmation email sent. Check your inbox.',
    checkInboxTitle: 'Check your inbox',
    checkInboxBody: 'We sent a confirmation link to your email address. Click it to activate your account, then sign in.',
    goSignIn: 'Go to Sign in'
  },
  fr: {
    verifyNeeded: 'Veuillez confirmer votre adresse e-mail avant de vous connecter.',
    resendBtn: 'Renvoyer l’e-mail de confirmation',
    resending: 'Envoi...',
    resent: 'E-mail de confirmation renvoyé. Vérifiez votre boîte.',
    checkInboxTitle: 'Vérifiez votre boîte de réception',
    checkInboxBody: 'Un lien de confirmation vient d’être envoyé à votre adresse. Cliquez dessus pour activer votre compte.',
    goSignIn: 'Aller à la connexion'
  },
  ar: {
    verifyNeeded: 'يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول.',
    resendBtn: 'إعادة إرسال رابط التأكيد',
    resending: 'جاري الإرسال...',
    resent: 'تم إرسال رابط التأكيد. تفقد بريدك الإلكتروني.',
    checkInboxTitle: 'تفقد بريدك الإلكتروني',
    checkInboxBody: 'أرسلنا رابط تأكيد إلى بريدك الإلكتروني. اضغط عليه لتفعيل حسابك ثم سجّل الدخول.',
    goSignIn: 'الذهاب لتسجيل الدخول'
  }
};

export function LoginForm({ callbackUrl = '/' }: { callbackUrl?: string }) {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const vc = VERIFY_COPY[locale] ?? VERIFY_COPY.en;
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNeedsVerify(false);
    setResent(false);
    setSubmitting(true);
    const result = await signIn('member-credentials', {
      email,
      password,
      redirect: false
    });
    setSubmitting(false);
    if (result?.error) {
      if ((result as { code?: string }).code === 'email_not_verified') {
        setNeedsVerify(true);
        setError(vc.verifyNeeded);
      } else {
        setError(t('errorInvalidCredentials'));
      }
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  async function handleResend() {
    if (!email) return;
    setResending(true);
    setResent(false);
    await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    }).catch(() => null);
    setResending(false);
    setResent(true);
  }

  return (
    <PanelShell>
      <div className="mb-6 flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal/10 text-signal"
        >
          <LogIn size={20} aria-hidden />
        </span>
        <div className="min-w-0">
          <span className="sr-only">{t('signInAccountAlt')}</span>
          <h1 className="text-xl font-semibold leading-7  text-ink">
            {t('loginTitle')}
          </h1>
          <p className="mt-0.5 text-sm leading-5 text-ink/65">{t('loginSubtitle')}</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl bg-signal/15 px-3.5 py-2.5 text-sm text-ink">
          <p>{error}</p>
          {needsVerify && (
            <div className="mt-2">
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="text-xs font-medium text-accent underline underline-offset-2 hover:text-ink disabled:opacity-60"
              >
                {resending ? vc.resending : vc.resendBtn}
              </button>
              {resent && <p className="mt-1 text-xs text-accent">{vc.resent}</p>}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <label className="block">
          <span className={labelClass}>{t('emailLabel')}</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass()}
          />
        </label>
        <label className="block">
          <span className={labelClass}>{t('passwordLabel')}</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass()}
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-lg bg-signal text-sm font-medium text-paper ring-focus transition-[background-color,transform] duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:bg-signal/90 active:scale-[0.99] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? t('submitting') : t('submit')}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink/65">
        {t('noAccount')}{' '}
        <Link
          href="/register"
          className="text-signal underline underline-offset-2 ring-focus transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:text-ink"
        >
          {t('createAccount')}
        </Link>
      </p>
    </PanelShell>
  );
}

const GRADE_OPTIONS = [
  'professor','mca','mcb','maa','mab','assistant','doctoral','vacataire','engineer','technician','other'
] as const;

export function RegisterForm({ callbackUrl = '/saved' }: { callbackUrl?: string }) {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleType, setRoleType] = useState<'student' | 'teacher' | 'mentor' | 'founder'>('student');
  const [studentSerial, setStudentSerial] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [studyYear, setStudyYear] = useState('1');
  const [specialty, setSpecialty] = useState('');
  const [specialtyOther, setSpecialtyOther] = useState('');
  const [grade, setGrade] = useState('');
  const [gradeOther, setGradeOther] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [emailTaken, setEmailTaken] = useState(false);
  const [pendingVerify, setPendingVerify] = useState(false);
  const [resendingReg, setResendingReg] = useState(false);
  const [resentReg, setResentReg] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isStudent = roleType === 'student';
  const isTeacher = roleType === 'teacher';
  const extraRoleLabels: Record<'mentor' | 'founder', Record<string, string>> = {
    mentor: { en: 'Incubator / Mentor', fr: 'Incubateur / Mentor', ar: 'حاضنة / مؤطر' },
    founder: { en: 'Founder / Partner', fr: 'Fondateur / Partenaire', ar: 'مؤسس / شريك' }
  };
  const roleLabelFor = (role: 'student' | 'teacher' | 'mentor' | 'founder') => {
    if (role === 'student') return t('roleStudent');
    if (role === 'teacher') return t('roleTeacher');
    return extraRoleLabels[role][locale] ?? extraRoleLabels[role].en;
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setEmailTaken(false);
    if (password.length < 8) {
      setError(t('errorWeakPassword'));
      return;
    }
    if (!collegeId) {
      setError(t('errorCollegeRequired'));
      return;
    }
    if (isStudent && studentSerial.trim().length < 3) {
      setError(t('errorSerialRequired'));
      return;
    }
    const specialtyValue = specialty === 'other' ? specialtyOther.trim() : specialty;
    if (!specialtyValue || specialtyValue.length < 2) {
      setError(t('errorInvalidField'));
      return;
    }
    const gradeValue = grade === 'other' ? gradeOther.trim() : grade;
    if (!isStudent && gradeValue.length < 2) {
      setError(t('errorGradeRequired'));
      return;
    }
    setSubmitting(true);
    let response: Response;
    try {
      response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          roleType,
          collegeId,
          specialty: specialtyValue,
          studentSerial: isStudent ? studentSerial : '',
          studyYear: isStudent ? Number(studyYear) : undefined,
          grade: isStudent ? '' : gradeValue
        })
      });
    } catch {
      setSubmitting(false);
      setError(t('errorGeneric'));
      return;
    }
    const data: unknown = await response.json().catch(() => null);
    setSubmitting(false);
    if (!response.ok) {
      if (data && typeof data === 'object' && 'error' in data) {
        const code = String((data as { error?: unknown }).error ?? '');
        if (code === 'email_taken') {
          setEmailTaken(true);
          setError(t('errorEmailTaken'));
        } else if (code === 'rate_limited') {
          setError(t('errorRateLimited'));
        } else if (code.startsWith('invalid_')) {
          setError(t('errorInvalidField'));
        } else {
          setError(t('errorGeneric'));
        }
      } else {
        setError(t('errorGeneric'));
      }
      return;
    }
    if (data && typeof data === 'object' && (data as { requiresVerification?: boolean }).requiresVerification) {
      setPendingVerify(true);
      return;
    }
    await signIn('member-credentials', { email, password, redirect: false });
    router.push(callbackUrl);
    router.refresh();
  }

  if (pendingVerify) {
    const vc = VERIFY_COPY[locale] ?? VERIFY_COPY.en;
    return (
      <PanelShell>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 text-accent">
          <MailCheck size={22} aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-ink">{vc.checkInboxTitle}</h1>
        <p className="mt-2 text-sm leading-6 text-ink/70">{vc.checkInboxBody}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href="/login"
            className="ring-focus inline-flex h-10 items-center justify-center rounded-lg bg-signal px-4 text-sm font-medium text-on-signal hover:bg-signal/90"
          >
            {vc.goSignIn}
          </Link>
          <button
            type="button"
            disabled={resendingReg}
            onClick={async () => {
              setResendingReg(true);
              setResentReg(false);
              await fetch('/api/auth/resend-verification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
              }).catch(() => null);
              setResendingReg(false);
              setResentReg(true);
            }}
            className="text-xs font-medium text-accent underline underline-offset-2 hover:text-ink disabled:opacity-60"
          >
            {resendingReg ? vc.resending : vc.resendBtn}
          </button>
        </div>
        {resentReg && <p className="mt-2 text-xs text-accent">{vc.resent}</p>}
      </PanelShell>
    );
  }

  return (
    <PanelShell wide>
      <div className="mb-6 flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal/10 text-signal"
        >
          <UserRound size={20} aria-hidden />
        </span>
        <div className="min-w-0">
          <span className="sr-only">{t('signInAccountAlt')}</span>
          <h1 className="text-xl font-semibold leading-7  text-ink">
            {t('createAccountLong')}
          </h1>
          <p className="mt-0.5 text-sm leading-5 text-ink/65">{t('registerSubtitle')}</p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-flag-gold/40 bg-flag-gold/10 px-3 py-2.5 text-sm text-ink"
        >
          {error}
          {emailTaken && (
            <Link
              href="/login"
              className="ms-2 text-signal underline underline-offset-2 ring-focus transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:text-ink"
            >
              {t('signIn')}
            </Link>
          )}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>{t('nameLabel')}</span>
            <input
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass()}
            />
          </label>
          <label className="block">
            <span className={labelClass}>{t('emailLabel')}</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass()}
            />
          </label>
        </div>

        <label className="block">
          <span className={labelClass}>{t('passwordLabel')}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass()}
          />
          <span className="mt-1 block text-xs leading-4 text-ink/45">{t('passwordHint')}</span>
        </label>

        <fieldset className="rounded-lg border border-line/50 p-3">
          <legend className="px-1 text-xs font-medium text-ink/45">
            {t('roleLabel')}
          </legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(['student', 'teacher', 'mentor', 'founder'] as const).map((role) => {
              const active = roleType === role;
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRoleType(role)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] ${
                    active
                      ? 'border-signal bg-signal/10 font-medium text-ink'
                      : 'border-line/60 text-ink/65 hover:text-ink'
                  }`}
                >
                  {role === 'student' ? (
                    <GraduationCap size={16} aria-hidden />
                  ) : (
                    <UserRound size={16} aria-hidden />
                  )}
                  {roleLabelFor(role)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={labelClass}>{t('collegeLabel')}</span>
            <select
              required
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className={fieldClass()}
            >
              <option value="">{t('collegePlaceholder')}</option>
              {COLLEGES.map((college) => (
                <option key={college.id} value={college.id}>
                  {collegeLabel(college.id, locale)}
                </option>
              ))}
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className={labelClass}>{t('specialtyLabel')}</span>
            <select
              required
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className={fieldClass()}
            >
              <option value="">{t('specialtyPlaceholder')}</option>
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
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={specialtyOther}
                onChange={(e) => setSpecialtyOther(e.target.value)}
                placeholder={t('specialtyOtherPlaceholder')}
                className={`${fieldClass()} mt-2`}
              />
            )}
          </label>

          {isStudent ? (
            <>
              <label className="block">
                <span className={labelClass}>{t('serialLabel')}</span>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={40}
                  value={studentSerial}
                  onChange={(e) => setStudentSerial(e.target.value)}
                  placeholder={t('serialPlaceholder')}
                  className={fieldClass()}
                />
              </label>
              <label className="block">
                <span className={labelClass}>{t('studyYearLabel')}</span>
                <select
                  required
                  value={studyYear}
                  onChange={(e) => setStudyYear(e.target.value)}
                  className={fieldClass()}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((year) => (
                    <option key={year} value={year}>
                      {t('studyYearOption', { year })}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : isTeacher ? (
            <label className="block sm:col-span-2">
              <span className={labelClass}>{t('gradeLabel')}</span>
              <select
                required
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className={fieldClass()}
              >
                <option value="">{t('gradePlaceholder')}</option>
                {GRADE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{t(`gradeOptions.${opt}`)}</option>
                ))}
              </select>
              {grade === 'other' && (
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={gradeOther}
                  onChange={(e) => setGradeOther(e.target.value)}
                  placeholder={t('gradeOtherPlaceholder')}
                  className={`${fieldClass()} mt-2`}
                />
              )}
            </label>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-lg bg-signal text-sm font-medium text-paper ring-focus transition-[background-color,transform] duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:bg-signal/90 active:scale-[0.99] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? t('submitting') : t('createAccount')}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink/65">
        {t('haveAccount')}{' '}
        <Link
          href="/login"
          className="text-signal underline underline-offset-2 ring-focus transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:text-ink"
        >
          {t('signIn')}
        </Link>
      </p>
    </PanelShell>
  );
}
