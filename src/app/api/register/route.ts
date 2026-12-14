import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { assertSameOrigin } from '@/lib/csrf';
import { rateLimit } from '@/lib/rate-limit';
import {
  createMember,
  normalizeEmail,
  createEmailVerificationToken,
  markMemberEmailVerified
} from '@/lib/members';
import { isSmtpConfigured, getPublicAppUrl, sendVerificationEmail } from '@/lib/mailer';
import { memberRegistrationSchema } from '@/lib/validation';
import { ConflictError, ForbiddenError } from '@/lib/db';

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const parsed = memberRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path?.[0] ?? 'form';
    return NextResponse.json({ error: `invalid_${String(field)}` }, { status: 400 });
  }

  const ip = clientIp(request);
  const limitedIp = rateLimit(`register:${ip}`, 5, 3_600_000);
  const limitedEmail = rateLimit(`register-email:${parsed.data.email}`, 3, 3_600_000);
  if (!limitedIp.allowed || !limitedEmail.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSec: limitedIp.retryAfterSec ?? limitedEmail.retryAfterSec },
      { status: 429 }
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  let createdId: string;
  let createdEmail: string;
  let createdName: string;
  try {
    const member = await createMember({
      name: parsed.data.name,
      email: normalizeEmail(parsed.data.email),
      passwordHash,
      roleType: parsed.data.roleType,
      studentSerial: parsed.data.studentSerial || null,
      collegeId: parsed.data.collegeId,
      studyYear: parsed.data.roleType === 'student' ? (parsed.data.studyYear ?? null) : null,
      specialty: parsed.data.specialty,
      grade: parsed.data.roleType === 'teacher' ? (parsed.data.grade || null) : null
    });
    createdId = member.id;
    createdEmail = member.email;
    createdName = member.name;
  } catch (error) {
    if (error instanceof ConflictError) {
      return NextResponse.json({ error: 'email_taken' }, { status: 409 });
    }
    throw error;
  }

  if (isSmtpConfigured()) {
    const token = await createEmailVerificationToken(createdId);
    const verifyUrl = `${getPublicAppUrl(request.nextUrl.origin)}/verify-email?token=${encodeURIComponent(token)}`;
    await sendVerificationEmail({ to: createdEmail, name: createdName, verifyUrl });
    return NextResponse.json({ ok: true, requiresVerification: true });
  }

  await markMemberEmailVerified(createdId);
  return NextResponse.json({ ok: true, requiresVerification: false });
}