import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp'
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ memberId: string; filename: string }> }
) {
  const { memberId, filename } = await context.params;
  if (
    !/^[0-9a-fA-F-]{8,64}$/.test(memberId) ||
    !/^[0-9a-fA-F-]{8,64}\.(pdf|png|jpg|jpeg|webp)$/.test(filename)
  ) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), 'uploads', 'members', memberId, filename);
  try {
    const data = await readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${filename}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  } catch {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }
}
