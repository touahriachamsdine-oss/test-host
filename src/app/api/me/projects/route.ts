import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { assertSameOrigin } from '@/lib/csrf';
import {
  requireMemberRole,
  getMemberProjects,
  createMemberProject,
  deleteMemberProject
} from '@/lib/members';
import { memberProjectSchema } from '@/lib/validation';
import { ForbiddenError } from '@/lib/db';

async function currentMember() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return { id: session.user.id, role: session.user.role };
}

export async function GET() {
  const member = await currentMember();
  if (!member) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    requireMemberRole(member.role);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    throw error;
  }
  const projects = await getMemberProjects(member.id);
  return NextResponse.json({ projects });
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

  const member = await currentMember();
  if (!member) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    requireMemberRole(member.role);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const parsed = memberProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_project', issues: parsed.error.issues.map((i) => i.path.join('.')) },
      { status: 400 }
    );
  }

  const project = await createMemberProject(member.id, parsed.data);
  return NextResponse.json({ project }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'cross_origin' }, { status: 403 });
    }
    throw error;
  }

  const member = await currentMember();
  if (!member) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    requireMemberRole(member.role);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    throw error;
  }

  const projectId = request.nextUrl.searchParams.get('id') ?? '';
  if (!/^[0-9a-fA-F-]{8,64}$/.test(projectId)) {
    return NextResponse.json({ error: 'invalid_id' }, { status: 400 });
  }

  const deleted = await deleteMemberProject(member.id, projectId);
  if (!deleted) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
