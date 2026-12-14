import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import { requireMemberRole } from '@/lib/members';
import { ForbiddenError } from '@/lib/db';

const MAX_CV_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function detectKindExtension(buf: Buffer, kind: string): string | null {
  if (kind === 'cv') {
    if (buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-') {
      return 'pdf';
    }
    return null;
  }
  if (kind === 'project_image') {
    if (
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return 'png';
    }
    if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return 'jpg';
    }
    if (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return 'webp';
    }
  }
  return null;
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

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    requireMemberRole(session.user.role);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    throw error;
  }

  const memberId = session.user.id;
  if (!/^[0-9a-fA-F-]{8,64}$/.test(memberId)) {
    return NextResponse.json({ error: 'invalid_member' }, { status: 400 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const kind = String(formData.get('kind') ?? '');
  const file = formData.get('file');
  if (!(file instanceof File) || (kind !== 'cv' && kind !== 'project_image')) {
    return NextResponse.json({ error: 'invalid_upload' }, { status: 400 });
  }

  const maxBytes = kind === 'cv' ? MAX_CV_BYTES : MAX_IMAGE_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    return NextResponse.json({ error: 'file_too_large' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = detectKindExtension(buffer, kind);
  if (!ext) {
    return NextResponse.json({ error: 'unsupported_file_type' }, { status: 400 });
  }

  const safeFilename = `${crypto.randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'uploads', 'members', memberId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, safeFilename), buffer);

  const originalName = path.basename(file.name || safeFilename).slice(0, 120);
  return NextResponse.json({
    url: `/api/uploads/members/${memberId}/${safeFilename}`,
    filename: originalName
  });
}
