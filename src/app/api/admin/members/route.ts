import { NextResponse } from 'next/server';
import { getActor } from '@/lib/api-auth';
import { listMembersForAdmin } from '@/lib/admin';
import { ForbiddenError } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const actor = await getActor(['admin']);
    const members = await listMembersForAdmin(actor);
    return NextResponse.json({ members });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error(error);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
