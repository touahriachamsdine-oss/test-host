import 'server-only';
import crypto from 'node:crypto';
import { query, withTransaction, ConflictError, ForbiddenError } from '@/lib/db';

export interface MemberSession {
  id: string;
  name: string;
  email: string;
  role: 'member';
  teamDomain: null;
}

export interface MemberRow extends MemberSession {
  passwordHash: string;
  createdAt: string;
  roleType: string | null;
  studentSerial: string | null;
  collegeId: string | null;
  studyYear: number | null;
  specialty: string | null;
  grade: string | null;
  isBanned: boolean;
}

export interface MemberProfile {
  id: string;
  name: string;
  roleType: string | null;
  studentSerial: string | null;
  collegeId: string | null;
  studyYear: number | null;
  specialty: string | null;
  grade: string | null;
  digestOptIn: boolean;
  bio: string | null;
  skills: string | null;
  cvUrl: string | null;
  cvFilename: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
}

export interface MemberProject {
  id: string;
  memberId: string;
  title: string;
  summary: string;
  roleInProject: string | null;
  techStack: string | null;
  projectUrl: string | null;
  images: string[];
  createdAt: string;
}

export interface PublicMemberProfile {
  id: string;
  name: string;
  roleType: string | null;
  collegeId: string | null;
  studyYear: number | null;
  specialty: string | null;
  grade: string | null;
  bio: string | null;
  skills: string | null;
  cvUrl: string | null;
  cvFilename: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
  projects: MemberProject[];
  interestedStartups: Array<{ id: string; name: string; domain: string }>;
}

function mapMemberProfile(row: {
  id: string;
  name: string;
  role_type: string | null;
  student_serial: string | null;
  college_id: string | null;
  study_year: number | null;
  specialty: string | null;
  grade: string | null;
  digest_opt_in: boolean | null;
  bio?: string | null;
  skills?: string | null;
  cv_url?: string | null;
  cv_filename?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  website_url?: string | null;
}): MemberProfile {
  return {
    id: String(row.id),
    name: String(row.name),
    roleType: row.role_type ?? null,
    studentSerial: row.student_serial ?? null,
    collegeId: row.college_id ?? null,
    studyYear: row.study_year ?? null,
    specialty: row.specialty ?? null,
    grade: row.grade ?? null,
    digestOptIn: Boolean(row.digest_opt_in),
    bio: row.bio ?? null,
    skills: row.skills ?? null,
    cvUrl: row.cv_url ?? null,
    cvFilename: row.cv_filename ?? null,
    linkedinUrl: row.linkedin_url ?? null,
    githubUrl: row.github_url ?? null,
    websiteUrl: row.website_url ?? null
  };
}

export async function getMemberProfile(id: string): Promise<MemberProfile | null> {
  const rows = await query<{
    id: string;
    name: string;
    role_type: string | null;
    student_serial: string | null;
    college_id: string | null;
    study_year: number | null;
    specialty: string | null;
    grade: string | null;
    digest_opt_in: boolean | null;
    bio: string | null;
    skills: string | null;
    cv_url: string | null;
    cv_filename: string | null;
    linkedin_url: string | null;
    github_url: string | null;
    website_url: string | null;
  }>(
    `SELECT m.id, m.name, m.role_type, m.student_serial, m.college_id, m.study_year,
            m.specialty, m.grade, m.digest_opt_in,
            mp.bio, mp.skills, mp.cv_url, mp.cv_filename,
            mp.linkedin_url, mp.github_url, mp.website_url
     FROM members m
     LEFT JOIN member_profiles mp ON mp.member_id = m.id::text
     WHERE m.id = $1`,
    [id]
  );
  return rows.length ? mapMemberProfile(rows[0]) : null;
}

export type MemberRoleType = 'student' | 'teacher' | 'mentor' | 'founder';

export async function updateMemberProfile(
  id: string,
  input: {
    roleType: MemberRoleType;
    studentSerial?: string | null;
    collegeId: string;
    studyYear?: number | null;
    specialty?: string | null;
    grade?: string | null;
    digestOptIn?: boolean;
    bio?: string | null;
    skills?: string | null;
    cvUrl?: string | null;
    cvFilename?: string | null;
    linkedinUrl?: string | null;
    githubUrl?: string | null;
    websiteUrl?: string | null;
  }
): Promise<MemberProfile | null> {
  await query(
    `UPDATE members
     SET role_type = $2,
         student_serial = $3,
         college_id = $4,
         study_year = $5,
         specialty = $6,
         grade = $7,
         digest_opt_in = $8
     WHERE id = $1`,
    [
      id,
      input.roleType,
      input.studentSerial?.trim() || null,
      input.collegeId,
      input.roleType === 'student' ? (input.studyYear ?? null) : null,
      input.specialty?.trim() || null,
      input.roleType === 'teacher' ? (input.grade?.trim() || null) : null,
      Boolean(input.digestOptIn)
    ]
  );

  await query(
    `INSERT INTO member_profiles (
       member_id, bio, skills, cv_url, cv_filename, linkedin_url, github_url, website_url, updated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())
     ON CONFLICT (member_id) DO UPDATE SET
       bio = EXCLUDED.bio,
       skills = EXCLUDED.skills,
       cv_url = EXCLUDED.cv_url,
       cv_filename = EXCLUDED.cv_filename,
       linkedin_url = EXCLUDED.linkedin_url,
       github_url = EXCLUDED.github_url,
       website_url = EXCLUDED.website_url,
       updated_at = now()`,
    [
      id,
      input.bio?.trim() || null,
      input.skills?.trim() || null,
      input.cvUrl?.trim() || null,
      input.cvFilename?.trim() || null,
      input.linkedinUrl?.trim() || null,
      input.githubUrl?.trim() || null,
      input.websiteUrl?.trim() || null
    ]
  );

  return getMemberProfile(id);
}

export async function getMemberProjects(memberId: string): Promise<MemberProject[]> {
  const rows = await query<{
    id: string;
    member_id: string;
    title: string;
    summary: string;
    role_in_project: string | null;
    tech_stack: string | null;
    project_url: string | null;
    images: string[] | null;
    created_at: string;
  }>(
    `SELECT id, member_id, title, summary, role_in_project, tech_stack, project_url, images, created_at
     FROM member_projects
     WHERE member_id = $1
     ORDER BY created_at DESC`,
    [memberId]
  );
  return rows.map((r) => ({
    id: String(r.id),
    memberId: String(r.member_id),
    title: String(r.title),
    summary: String(r.summary),
    roleInProject: r.role_in_project ?? null,
    techStack: r.tech_stack ?? null,
    projectUrl: r.project_url ?? null,
    images: Array.isArray(r.images) ? r.images.map(String) : [],
    createdAt: String(r.created_at)
  }));
}

export async function createMemberProject(
  memberId: string,
  input: {
    title: string;
    summary: string;
    roleInProject?: string | null;
    techStack?: string | null;
    projectUrl?: string | null;
    images?: string[];
  }
): Promise<MemberProject> {
  const rows = await query<{
    id: string;
    member_id: string;
    title: string;
    summary: string;
    role_in_project: string | null;
    tech_stack: string | null;
    project_url: string | null;
    images: string[] | null;
    created_at: string;
  }>(
    `INSERT INTO member_projects (member_id, title, summary, role_in_project, tech_stack, project_url, images)
     VALUES ($1, $2, $3, $4, $5, $6, ARRAY(SELECT jsonb_array_elements_text($7::jsonb)))
     RETURNING id, member_id, title, summary, role_in_project, tech_stack, project_url, images, created_at`,
    [
      memberId,
      input.title.trim(),
      input.summary.trim(),
      input.roleInProject?.trim() || null,
      input.techStack?.trim() || null,
      input.projectUrl?.trim() || null,
      JSON.stringify(input.images ?? [])
    ]
  );
  const r = rows[0];
  return {
    id: String(r.id),
    memberId: String(r.member_id),
    title: String(r.title),
    summary: String(r.summary),
    roleInProject: r.role_in_project ?? null,
    techStack: r.tech_stack ?? null,
    projectUrl: r.project_url ?? null,
    images: Array.isArray(r.images) ? r.images.map(String) : [],
    createdAt: String(r.created_at)
  };
}

export async function deleteMemberProject(memberId: string, projectId: string): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `DELETE FROM member_projects WHERE id = $1 AND member_id = $2 RETURNING id`,
    [projectId, memberId]
  );
  return rows.length > 0;
}

export async function getPublicMemberProfile(memberId: string): Promise<PublicMemberProfile | null> {
  const rows = await query<{
    id: string;
    name: string;
    role_type: string | null;
    college_id: string | null;
    study_year: number | null;
    specialty: string | null;
    grade: string | null;
    bio: string | null;
    skills: string | null;
    cv_url: string | null;
    cv_filename: string | null;
    linkedin_url: string | null;
    github_url: string | null;
    website_url: string | null;
  }>(
    `SELECT m.id, m.name, m.role_type, m.college_id, m.study_year, m.specialty, m.grade,
            mp.bio, mp.skills, mp.cv_url, mp.cv_filename,
            mp.linkedin_url, mp.github_url, mp.website_url
     FROM members m
     LEFT JOIN member_profiles mp ON mp.member_id = m.id::text
     WHERE m.id::text = $1 AND COALESCE(m.is_banned, false) = false`,
    [memberId]
  );
  if (!rows.length) return null;
  const r = rows[0];
  const [projects, interestedStartups] = await Promise.all([
    getMemberProjects(String(r.id)),
    query<{ id: string; name: string; domain: string }>(
      `SELECT s.id, s.name, s.domain
       FROM startup_interests i
       JOIN startups s ON s.id = i.startup_id
       WHERE i.member_id::text = $1 AND s.status = 'verified'
       ORDER BY i.created_at DESC
       LIMIT 12`,
      [String(r.id)]
    )
  ]);
  return {
    id: String(r.id),
    name: String(r.name),
    roleType: r.role_type ?? null,
    collegeId: r.college_id ?? null,
    studyYear: r.study_year ?? null,
    specialty: r.specialty ?? null,
    grade: r.grade ?? null,
    bio: r.bio ?? null,
    skills: r.skills ?? null,
    cvUrl: r.cv_url ?? null,
    cvFilename: r.cv_filename ?? null,
    linkedinUrl: r.linkedin_url ?? null,
    githubUrl: r.github_url ?? null,
    websiteUrl: r.website_url ?? null,
    projects,
    interestedStartups: interestedStartups.map((s) => ({
      id: String(s.id),
      name: String(s.name),
      domain: String(s.domain)
    }))
  };
}

export interface CollaboratorSummary {
  id: string;
  name: string;
  roleType: string | null;
  specialty: string | null;
  hasCv: boolean;
  projectCount: number;
}

export async function getCollegeCollaborators(
  collegeId: string,
  excludeMemberId: string,
  limit = 8
): Promise<CollaboratorSummary[]> {
  const rows = await query<{
    id: string;
    name: string;
    role_type: string | null;
    specialty: string | null;
    cv_url: string | null;
    project_count: string;
  }>(
    `SELECT m.id::text AS id, m.name, m.role_type, m.specialty, mp.cv_url,
            (SELECT COUNT(*)::text FROM member_projects p WHERE p.member_id = m.id::text) AS project_count
     FROM members m
     LEFT JOIN member_profiles mp ON mp.member_id = m.id::text
     WHERE m.college_id = $1 AND m.id::text <> $2 AND COALESCE(m.is_banned, false) = false
     ORDER BY m.created_at DESC
     LIMIT $3`,
    [collegeId, excludeMemberId, limit]
  );
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    roleType: r.role_type ?? null,
    specialty: r.specialty ?? null,
    hasCv: Boolean(r.cv_url),
    projectCount: Number(r.project_count ?? 0)
  }));
}

function hashVerificationToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function createEmailVerificationToken(memberId: string): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashVerificationToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await query(
    `INSERT INTO member_email_verifications (member_id, email_verified_at, token_hash, token_expires_at, updated_at)
     VALUES ($1, NULL, $2, $3::timestamptz, now())
     ON CONFLICT (member_id) DO UPDATE SET
       token_hash = EXCLUDED.token_hash,
       token_expires_at = EXCLUDED.token_expires_at,
       updated_at = now()`,
    [memberId, tokenHash, expiresAt]
  );
  return rawToken;
}

export async function markMemberEmailVerified(memberId: string): Promise<void> {
  await query(
    `INSERT INTO member_email_verifications (member_id, email_verified_at, token_hash, token_expires_at, updated_at)
     VALUES ($1, now(), NULL, NULL, now())
     ON CONFLICT (member_id) DO UPDATE SET
       email_verified_at = COALESCE(member_email_verifications.email_verified_at, now()),
       token_hash = NULL,
       token_expires_at = NULL,
       updated_at = now()`,
    [memberId]
  );
}

export async function isMemberEmailVerified(memberId: string): Promise<boolean> {
  const rows = await query<{ email_verified_at: string | null }>(
    `SELECT email_verified_at FROM member_email_verifications WHERE member_id = $1`,
    [memberId]
  );
  // Existing legacy accounts without a verification row remain verified.
  if (rows.length === 0) return true;
  return Boolean(rows[0].email_verified_at);
}

export async function verifyMemberEmailByToken(rawToken: string): Promise<boolean> {
  if (!/^[0-9a-f]{32,128}$/i.test(rawToken.trim())) return false;
  const tokenHash = hashVerificationToken(rawToken.trim());
  const rows = await query<{ member_id: string }>(
    `UPDATE member_email_verifications
     SET email_verified_at = now(),
         token_hash = NULL,
         token_expires_at = NULL,
         updated_at = now()
     WHERE token_hash = $1 AND token_expires_at > now()
     RETURNING member_id`,
    [tokenHash]
  );
  return rows.length > 0;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function getMemberByEmail(email: string): Promise<MemberRow | null> {
  const normalized = normalizeEmail(email);
  const rows = await query<{
    id: string;
    name: string;
    email: string;
    password_hash: string;
    created_at: string;
    role_type: string | null;
    student_serial: string | null;
    college_id: string | null;
    study_year: number | null;
    specialty: string | null;
    grade: string | null;
    is_banned: boolean | null;
  }>(
    `SELECT id, name, email, password_hash, created_at, role_type, student_serial,
            college_id, study_year, specialty, grade, is_banned
     FROM members WHERE email = $1`,
    [normalized]
  );
  if (!rows.length) return null;
  const row = rows[0];
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: 'member',
    teamDomain: null,
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
    roleType: row.role_type ?? null,
    studentSerial: row.student_serial ?? null,
    collegeId: row.college_id ?? null,
    studyYear: row.study_year ?? null,
    specialty: row.specialty ?? null,
    grade: row.grade ?? null,
    isBanned: Boolean(row.is_banned)
  };
}

export async function createMember(input: {
  name: string;
  email: string;
  passwordHash: string;
  roleType?: MemberRoleType;
  studentSerial?: string | null;
  collegeId?: string | null;
  studyYear?: number | null;
  specialty?: string | null;
  grade?: string | null;
}): Promise<MemberRow> {
  try {
    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO members
           (name, email, password_hash, role_type, student_serial, college_id, study_year, specialty, grade)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          input.name.trim(),
          normalizeEmail(input.email),
          input.passwordHash,
          input.roleType ?? null,
          input.studentSerial?.trim() || null,
          input.collegeId ?? null,
          input.studyYear ?? null,
          input.specialty?.trim() || null,
          input.grade?.trim() || null
        ]
      );
    });
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      throw new ConflictError('Email already registered');
    }
    throw error;
  }
  const row = await getMemberByEmail(input.email);
  if (!row) throw new Error('Member not found after insert');
  return row;
}

export async function getSavedIds(memberId: string): Promise<string[]> {
  const rows = await query<{ startup_id: string }>(
    `SELECT startup_id FROM saved_startups WHERE member_id = $1 ORDER BY created_at DESC`,
    [memberId]
  );
  return rows.map((r) => String(r.startup_id));
}

export async function isStartupSaved(memberId: string, startupId: string): Promise<boolean> {
  const rows = await query<{ exists: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM saved_startups WHERE member_id = $1 AND startup_id = $2)`,
    [memberId, startupId]
  );
  return Boolean(rows[0]?.exists);
}

export async function toggleSavedStartup(
  memberId: string,
  startupId: string
): Promise<boolean> {
  const exists = await isStartupSaved(memberId, startupId);
  await withTransaction(async (client) => {
    await client.query(
      `INSERT INTO saved_startups (member_id, startup_id) VALUES ($1, $2)
       ON CONFLICT (member_id, startup_id) DO NOTHING`,
      [memberId, startupId]
    );
  });
  if (!exists) return true;
  await withTransaction(async (client) => {
    await client.query(
      `DELETE FROM saved_startups WHERE member_id = $1 AND startup_id = $2`,
      [memberId, startupId]
    );
  });
  return false;
}

export function requireMemberRole(role: string | undefined): asserts role is 'member' {
  if (role !== 'member') {
    throw new ForbiddenError('Member session required');
  }
}