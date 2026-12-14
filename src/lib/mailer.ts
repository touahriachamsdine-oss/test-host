import 'server-only';
import nodemailer from 'nodemailer';

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.EMAIL_FROM?.trim());
}

export function getPublicAppUrl(fallbackOrigin?: string): string {
  const configured =
    process.env.APP_PUBLIC_URL?.trim() ||
    process.env.AUTH_URL?.trim() ||
    process.env.NEXTAUTH_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (fallbackOrigin) return fallbackOrigin.replace(/\/+$/, '');
  return 'http://localhost:3000';
}

export async function sendVerificationEmail(params: {
  to: string;
  name: string;
  verifyUrl: string;
}): Promise<void> {
  if (!isSmtpConfigured()) return;

  const host = process.env.SMTP_HOST!.trim();
  const port = Number(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM!.trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user ? { auth: { user, pass: pass ?? '' } } : {})
  });

  const safeName = params.name.trim() || 'Member';
  const subject = 'Confirm your Al Mulhim account / تأكيد حسابك في الملهم';
  const text = [
    `Hello ${safeName},`,
    '',
    'Please confirm your email address to activate your Al Mulhim account:',
    params.verifyUrl,
    '',
    'This link expires in 24 hours. If you did not register, you can ignore this email.'
  ].join('\n');

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#faf9f6;color:#15171c;border-radius:16px;">
      <h2 style="margin:0 0 12px;font-size:20px;">Al Mulhim · الملهم</h2>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Hello ${safeName.replace(/[<>&]/g, '')},</p>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#444;">
        Please confirm your email address to activate your account and access collaboration boards, CVs, and project profiles.
      </p>
      <a href="${params.verifyUrl}" style="display:inline-block;padding:12px 22px;background:#8B9A6E;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">
        Confirm Email Address
      </a>
      <p style="margin:20px 0 0;font-size:12px;color:#666;word-break:break-all;">
        Or copy this link: ${params.verifyUrl}
      </p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to: params.to,
    subject,
    text,
    html
  });
}
