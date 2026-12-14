import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { verifyMemberEmailByToken } from '@/lib/members';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

const COPY: Record<
  Locale,
  {
    title: string;
    okTitle: string;
    okBody: string;
    signIn: string;
    badTitle: string;
    badBody: string;
    backLogin: string;
  }
> = {
  en: {
    title: 'Email Verification',
    okTitle: 'Email confirmed',
    okBody: 'Your email address has been verified. You can now sign in to your account.',
    signIn: 'Sign in',
    badTitle: 'Verification link invalid or expired',
    badBody: 'This confirmation link is invalid or has expired (links are valid for 24 hours). Sign in to request a new verification email.',
    backLogin: 'Go to Sign in'
  },
  fr: {
    title: 'Vérification de l’e-mail',
    okTitle: 'Adresse e-mail confirmée',
    okBody: 'Votre adresse e-mail a été vérifiée. Vous pouvez maintenant vous connecter.',
    signIn: 'Se connecter',
    badTitle: 'Lien invalide ou expiré',
    badBody: 'Ce lien de confirmation est invalide ou expiré (validité 24 h). Connectez-vous pour demander un nouvel e-mail.',
    backLogin: 'Aller à la connexion'
  },
  ar: {
    title: 'تأكيد البريد الإلكتروني',
    okTitle: 'تم تأكيد بريدك الإلكتروني',
    okBody: 'تم تفعيل حسابك بنجاح. يمكنك الآن تسجيل الدخول.',
    signIn: 'تسجيل الدخول',
    badTitle: 'رابط التأكيد غير صالح أو منتهي الصلاحية',
    badBody: 'رابط التأكيد غير صالح أو انتهت صلاحيته (صالح لمدة 24 ساعة). يمكنك طلب رابط جديد من صفحة تسجيل الدخول.',
    backLogin: 'الذهاب لتسجيل الدخول'
  }
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Email Verification' };
}

export default async function VerifyEmailPage({
  searchParams
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const locale = (await getLocale()) as Locale;
  const c = COPY[locale] ?? COPY.en;
  const { token } = await searchParams;
  const ok = token ? await verifyMemberEmailByToken(token) : false;

  return (
    <section className="mx-auto max-w-lg px-4 pb-16 pt-14 sm:px-6">
      <div className="rounded-2xl bg-surface p-6 sm:p-8">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-full ${
            ok ? 'bg-accent/20 text-accent' : 'bg-signal/20 text-signal'
          }`}
        >
          {ok ? <CheckCircle2 size={22} aria-hidden /> : <AlertCircle size={22} aria-hidden />}
        </span>
        <h1 className="mt-4 text-xl font-semibold text-ink">{ok ? c.okTitle : c.badTitle}</h1>
        <p className="mt-2 text-sm leading-6 text-ink/70">{ok ? c.okBody : c.badBody}</p>
        <Link
          href="/login"
          className="ring-focus mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-signal px-5 text-sm font-medium text-on-signal hover:bg-signal/90"
        >
          {ok ? c.signIn : c.backLogin}
        </Link>
      </div>
    </section>
  );
}
