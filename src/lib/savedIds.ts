import 'server-only';
import { auth } from '@/auth';
import { getSavedIds, requireMemberRole } from '@/lib/members';

export async function getMemberSavedIdsSafe(): Promise<string[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const session = await auth();
    if (!session?.user?.id) return [];
    try {
      requireMemberRole(session.user.role);
    } catch {
      return [];
    }
    return await getSavedIds(session.user.id);
  } catch {
    return [];
  }
}