import 'server-only';
import {
  query,
  withTransaction,
  ForbiddenError,
  NotFoundError,
  type Actor,
  type UserRole
} from '@/lib/db';
import { logAudit } from '@/lib/audit';

export type TranslationLocale = 'fr' | 'ar';

export interface AdminTranslation {
  startupId: string;
  locale: TranslationLocale;
  name: string;
  country: string | null;
  subDomain: string | null;
  shortDescription: string;
  technology: string;
  whyRelevant: string;
  history: string | null;
  hqCity: string | null;
  concept: string | null;
  mainSellers: string[] | null;
  teamRec: Array<{ role: string; count: number }> | null;
  buildApproach: string | null;
  productIssues: string | null;
  algeriaValue: string | null;
}

function assertRole(actor: Actor, roles: UserRole[]): void {
  if (!roles.includes(actor.role)) {
    throw new ForbiddenError();
  }
}

function mapTeamRec(value: unknown): Array<{ role: string; count: number }> | null {
  if (!Array.isArray(value)) return null;
  return value.map((r) => {
    const pair = Array.isArray(r) ? (r as unknown[]) : [r];
    return { role: String(pair[0] ?? ''), count: Number(pair[1]) || 1 };
  });
}

function mapTranslation(row: Record<string, unknown>): AdminTranslation {
  return {
    startupId: String(row.startup_id),
    locale: String(row.locale) as TranslationLocale,
    name: String(row.name),
    country: row.country ? String(row.country) : null,
    subDomain: row.sub_domain ? String(row.sub_domain) : null,
    shortDescription: String(row.short_description),
    technology: String(row.technology),
    whyRelevant: String(row.why_relevant),
    history: row.history ? String(row.history) : null,
    hqCity: row.hq_city ? String(row.hq_city) : null,
    concept: row.concept ? String(row.concept) : null,
    mainSellers: Array.isArray(row.main_sellers) ? row.main_sellers.map(String) : null,
    teamRec: mapTeamRec(row.team_rec),
    buildApproach: row.build_approach ? String(row.build_approach) : null,
    productIssues: Array.isArray(row.product_issues)
      ? (row.product_issues as unknown[]).map(String).join('\n')
      : row.product_issues == null
        ? null
        : String(row.product_issues),
    algeriaValue: row.algeria_value ? String(row.algeria_value) : null
  };
}

const TRANSLATION_COLS = `startup_id, locale, name, country, sub_domain, short_description,
            technology, why_relevant, history, hq_city, concept, main_sellers, team_rec,
            build_approach, product_issues, algeria_value`;

async function getTranslationRow(
  startupId: string,
  locale: TranslationLocale
): Promise<AdminTranslation | null> {
  const rows = await query(
    `SELECT ${TRANSLATION_COLS}
     FROM startup_translations WHERE startup_id = $1 AND locale = $2`,
    [startupId, locale]
  );
  return rows.length ? mapTranslation(rows[0]) : null;
}

export async function listStartupTranslationsForAdmin(
  actor: Actor
): Promise<AdminTranslation[]> {
  assertRole(actor, ['reviewer', 'admin']);
  const rows = await query(
    `SELECT ${TRANSLATION_COLS}
     FROM startup_translations ORDER BY startup_id, locale`
  );
  return rows.map(mapTranslation);
}

export async function upsertStartupTranslation(
  actor: Actor,
  input: {
    startupId: string;
    locale: TranslationLocale;
    name: string;
    country?: string;
    subDomain?: string;
    shortDescription: string;
    technology: string;
    whyRelevant: string;
    history?: string;
    hqCity?: string;
    concept?: string;
    mainSellers?: string[];
    teamRec?: Array<{ role: string; count: number }>;
    buildApproach?: string;
    productIssues?: string;
    algeriaValue?: string;
  }
): Promise<AdminTranslation> {
  assertRole(actor, ['reviewer', 'admin']);

  const startupRows = await query<{ id: string }>(
    `SELECT id FROM startups WHERE id = $1`,
    [input.startupId]
  );
  if (!startupRows.length) throw new NotFoundError('Startup not found');

  const before = await getTranslationRow(input.startupId, input.locale);
  const afterData = {
    name: input.name,
    country: input.country?.trim() ? input.country.trim() : null,
    subDomain: input.subDomain?.trim() ? input.subDomain.trim() : null,
    shortDescription: input.shortDescription?.trim(),
    technology: input.technology?.trim(),
    whyRelevant: input.whyRelevant?.trim(),
    history: input.history?.trim() ? input.history.trim() : null,
    hqCity: input.hqCity?.trim() ? input.hqCity.trim() : null,
    concept: input.concept?.trim() ? input.concept.trim() : null,
    mainSellers: input.mainSellers?.length ? input.mainSellers : null,
    teamRec: input.teamRec?.length ? input.teamRec : null,
    buildApproach: input.buildApproach?.trim() ? input.buildApproach.trim() : null,
    productIssues: input.productIssues?.trim() ? input.productIssues.trim() : null,
    algeriaValue: input.algeriaValue?.trim() ? input.algeriaValue.trim() : null,
    locale: input.locale
  };

  await withTransaction(async (client) => {
    void (await client.query(
      `INSERT INTO startup_translations
         (startup_id, locale, name, country, sub_domain, short_description, technology, why_relevant,
          history, hq_city, concept, main_sellers, team_rec, build_approach, product_issues, algeria_value)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15::jsonb,$16)
       ON CONFLICT (startup_id, locale) DO UPDATE SET
         name = EXCLUDED.name, country = EXCLUDED.country, sub_domain = EXCLUDED.sub_domain,
         short_description = EXCLUDED.short_description, technology = EXCLUDED.technology,
         why_relevant = EXCLUDED.why_relevant, history = EXCLUDED.history, hq_city = EXCLUDED.hq_city,
         concept = EXCLUDED.concept, main_sellers = EXCLUDED.main_sellers, team_rec = EXCLUDED.team_rec,
         build_approach = EXCLUDED.build_approach, product_issues = EXCLUDED.product_issues,
         algeria_value = EXCLUDED.algeria_value, updated_at = now()`,
      [
        input.startupId,
        input.locale,
        afterData.name,
        afterData.country,
        afterData.subDomain,
        afterData.shortDescription,
        afterData.technology,
        afterData.whyRelevant,
        afterData.history,
        afterData.hqCity,
        afterData.concept,
        afterData.mainSellers ? JSON.stringify(afterData.mainSellers) : null,
        afterData.teamRec ? JSON.stringify(afterData.teamRec) : null,
        afterData.buildApproach,
        afterData.productIssues ? JSON.stringify(afterData.productIssues) : null,
        afterData.algeriaValue
      ]
    ));
    await logAudit({
      actorId: actor.id,
      action: 'translation_upsert',
      entityType: 'startup',
      entityId: input.startupId,
      beforeData: before ?? null,
      afterData
    }, client);
  });

  const after = await getTranslationRow(input.startupId, input.locale);
  if (!after) throw new Error('Failed to save translation');
  return after;
}

export async function deleteStartupTranslation(
  actor: Actor,
  startupId: string,
  locale: TranslationLocale
): Promise<boolean> {
  assertRole(actor, ['reviewer', 'admin']);

  const before = await getTranslationRow(startupId, locale);
  if (!before) return false;

  await withTransaction(async (client) => {
    void (await client.query(
      `DELETE FROM startup_translations WHERE startup_id = $1 AND locale = $2`,
      [startupId, locale]
    ));
    await logAudit({
      actorId: actor.id,
      action: 'translation_delete',
      entityType: 'startup',
      entityId: startupId,
      beforeData: before,
      afterData: null
    }, client);
  });

  return true;
}