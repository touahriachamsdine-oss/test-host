import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin } from '@/lib/csrf';
import { rateLimit } from '@/lib/rate-limit';
import {
  getMemberByEmail,
  normalizeEmail,
  isMemberEmailVerified,
  createEmailVerificationToken
} from '@/lib/members';
import { isSmtpConfigured, getPublicAppUrl, sendVerificationEmail } from '@/lib/mailer';
import { ForbiddenError } from '@/lib/db';

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    throw error;
  }

  if (!isSmtpConfigured()) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const rawEmail = typeof (body as { email?: unknown })?.email === 'string'
    ? (body as { email: string }).email
    : '';
  const email = normalizeEmail(rawEmail);
  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  }

  const ip = clientIp(request);
  const limitedIp = rateLimit(`resend-verify:${ip}`, 5, 3_600_000);
  const limitedEmail = rateLimit(`resend-verify-email:${email}`, 3, 3_600_000);
  if (!limitedIp.allowed || !limitedEmail.allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const member = await getMemberByEmail(email);
  if (member && !member.isBanned && !(await isMemberEmailVerified(member.id))) {
    const token = await createEmailVerificationToken(member.id);
    const verifyUrl = `${getPublicAppUrl(request.nextUrl.origin)}/verify-email?token=${encodeURIComponent(token)}`;
    await sendVerificationEmail({ to: member.email, name: member.name, verifyUrl });
  }

  // Always return ok:true so account existence is never leaked.
  return NextResponse.json({ ok: true });
}
