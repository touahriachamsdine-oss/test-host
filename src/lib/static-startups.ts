import 'server-only';
import { readFile } from 'fs/promises';
import path from 'path';
import type { PublicStartup } from '@/lib/db';
import type { Locale } from '@/i18n/routing';
import { applyStartupTranslation, type StartupTranslationRow } from '@/lib/startup-translations';
import { DOMAINS } from '@/data/domains';
import metaJson from '@/data/generated/public/meta.json';

type StartupRow = Record<string, unknown>;

const domainCache = new Map<string, PublicStartup[]>();
const trCache = new Map<string, Map<string, StartupTranslationRow>>();

function dataPath(file: string) {
  return path.join(process.cwd(), 'src', 'data', 'generated', 'public', file);
}

const CDN_BASE = (process.env.NEXT_PUBLIC_STARTUP_DATA_URL || '').replace(/\/$/, '');

async function readJson<T>(file: string): Promise<T> {
  // 1) remote/static URL (set NEXT_PUBLIC_STARTUP_DATA_URL to a CDN/public base)
  if (CDN_BASE) {
    const res = await fetch(`${CDN_BASE}/${file}`, { cache: 'force-cache' });
    if (res.ok) return (await res.json()) as T;
  }
  // 2) local filesystem (works in node runtime / self-hosted / traced files)
  try {
    const raw = await readFile(dataPath(file), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    // fall through
  }
  // 3) public folder fallback
  try {
    const raw = await readFile(path.join(process.cwd(), 'public', 'startup-data', file), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    // fall through
  }
  throw new Error(`Static startup data not found: ${file}`);
}

function map(row: StartupRow): PublicStartup {
  return {
    id: String(row.id),
    name: String(row.name),
    country: String(row.country),
    domain: String(row.domain),
    ...(row.sub_domain ? { subDomain: String(row.sub_domain) } : {}),
    shortDescription: String(row.short_description),
    technology: String(row.technology),
    yearFounded: Number(row.year_founded || 0),
    ...(row.official_site ? { officialSite: String(row.official_site) } : {}),
    ...(row.source_url ? { sourceUrl: String(row.source_url) } : {}),
    whyRelevant: String(row.why_relevant || ''),
    ...(row.history ? { history: String(row.history) } : {}),
    ...(row.hq_city ? { hqCity: String(row.hq_city) } : {}),
    ...(row.latitude !== undefined && row.latitude !== null ? { latitude: Number(row.latitude) } : {}),
    ...(row.longitude !== undefined && row.longitude !== null ? { longitude: Number(row.longitude) } : {}),
    priority: String(row.priority || 'C') as PublicStartup['priority'],
    status: 'verified',
    ...(row.ref_no !== undefined && row.ref_no !== null ? { refNo: Number(row.ref_no) } : {}),
    ...(row.concept ? { concept: String(row.concept) } : {}),
    ...(Array.isArray(row.main_sellers) ? { mainSellers: row.main_sellers.map(String) } : {}),
    ...(Array.isArray(row.team_rec)
      ? {
          teamRec: (row.team_rec as unknown[]).map((r) => {
            const pair = Array.isArray(r) ? (r as unknown[]) : [r];
            return { role: String(pair[0] ?? ''), count: Number(pair[1]) || 1 };
          })
        }
      : {}),
    ...(row.build_approach ? { buildApproach: String(row.build_approach) } : {}),
    ...(row.product_issues
      ? {
          productIssues: Array.isArray(row.product_issues)
            ? (row.product_issues as unknown[]).map(String).join('\n')
            : String(row.product_issues)
        }
      : {}),
    ...(row.algeria_value ? { algeriaValue: String(row.algeria_value) } : {}),
    ...(row.difficulty_score !== undefined && row.difficulty_score !== null
      ? { difficultyScore: Number(row.difficulty_score) }
      : {}),
    ...(row.difficulty_breakdown && typeof row.difficulty_breakdown === 'object'
      ? { difficultyBreakdown: row.difficulty_breakdown as PublicStartup['difficultyBreakdown'] }
      : {}),
    ...(row.source_tier ? { sourceTier: String(row.source_tier) } : {}),
    ...(row.source_note ? { sourceNote: String(row.source_note) } : {})
  };
}

async function loadDomain(domain: string): Promise<PublicStartup[]> {
  const cached = domainCache.get(domain);
  if (cached) return cached;
  try {
    const rows = (await readJson<StartupRow[]>(`domain-${domain}.json`)).map(map);
    domainCache.set(domain, rows);
    return rows;
  } catch {
    domainCache.set(domain, []);
    return [];
  }
}

async function loadAll(): Promise<PublicStartup[]> {
  const all = await Promise.all(DOMAINS.map((d) => loadDomain(d.slug)));
  return all.flat();
}

async function loadTranslations(locale: Locale): Promise<Map<string, StartupTranslationRow>> {
  if (locale === 'en') return new Map();
  const cached = trCache.get(locale);
  if (cached) return cached;
  try {
    const rows = await readJson<StartupTranslationRow[]>(`translations-${locale}.json`);
    const byId = new Map(rows.map((r) => [r.startup_id, r]));
    trCache.set(locale, byId);
    return byId;
  } catch {
    const empty = new Map<string, StartupTranslationRow>();
    trCache.set(locale, empty);
    return empty;
  }
}

function applyTr(rows: PublicStartup[], byId: Map<string, StartupTranslationRow>): PublicStartup[] {
  if (byId.size === 0) return rows;
  return rows.map((r) => applyStartupTranslation(r, byId.get(r.id)));
}

function sortRows(rows: PublicStartup[], sort?: string): PublicStartup[] {
  const copy = [...rows];
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => (b.yearFounded || 0) - (a.yearFounded || 0) || a.name.localeCompare(b.name));
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'priority': {
      const p: Record<string, number> = { A: 0, B: 1, C: 2 };
      return copy.sort((a, b) => (p[a.priority] ?? 9) - (p[b.priority] ?? 9) || a.name.localeCompare(b.name));
    }
    case 'easiest':
      return copy.sort((a, b) => (a.difficultyScore ?? 999) - (b.difficultyScore ?? 999) || a.name.localeCompare(b.name));
    default:
      return copy.sort((a, b) => (a.yearFounded || 0) - (b.yearFounded || 0) || a.name.localeCompare(b.name));
  }
}

export async function staticGetVerifiedStartups(locale: Locale): Promise<PublicStartup[]> {
  const [rows, tr] = await Promise.all([loadAll(), loadTranslations(locale)]);
  return applyTr(rows, tr);
}

export async function staticGetRecentStartups(limit: number, locale: Locale): Promise<PublicStartup[]> {
  const [rows, tr] = await Promise.all([loadAll(), loadTranslations(locale)]);
  const sorted = [...rows].sort((a, b) => (b.yearFounded || 0) - (a.yearFounded || 0) || a.name.localeCompare(b.name));
  return applyTr(sorted.slice(0, limit), tr);
}

export async function staticGetVerifiedById(id: string, locale: Locale): Promise<PublicStartup | null> {
  let rows: PublicStartup[] = [];
  try {
    const idx = await readJson<Record<string, string>>('id-index.json');
    const domain = idx[id];
    if (domain) rows = await loadDomain(domain);
  } catch {}
  if (rows.length === 0) rows = await loadAll();
  const found = rows.find((r) => r.id === id);
  if (!found) return null;
  const tr = await loadTranslations(locale);
  return applyTr([found], tr)[0];
}

export async function staticGetVerifiedByIds(ids: string[], locale: Locale): Promise<PublicStartup[]> {
  if (ids.length === 0) return [];
  const set = new Set(ids);
  const [rows, tr] = await Promise.all([loadAll(), loadTranslations(locale)]);
  return applyTr(rows.filter((r) => set.has(r.id)).sort((a, b) => a.name.localeCompare(b.name)), tr);
}

export async function staticGetVerifiedByDomain(domain: string, locale: Locale): Promise<PublicStartup[]> {
  const [rows, tr] = await Promise.all([loadDomain(domain), loadTranslations(locale)]);
  return applyTr(rows, tr);
}

export async function staticGetRelatedStartups(domain: string, excludeId: string, limit: number, locale: Locale): Promise<PublicStartup[]> {
  const [rows, tr] = await Promise.all([loadDomain(domain), loadTranslations(locale)]);
  const p: Record<string, number> = { A: 0, B: 1, C: 2 };
  const filtered = rows
    .filter((r) => r.id !== excludeId)
    .sort((a, b) => (p[a.priority] ?? 9) - (p[b.priority] ?? 9) || (b.yearFounded || 0) - (a.yearFounded || 0) || a.name.localeCompare(b.name))
    .slice(0, limit);
  return applyTr(filtered, tr);
}

export async function staticGetVerifiedByDomains(domains: string[], locale: Locale): Promise<PublicStartup[]> {
  if (domains.length === 0) return [];
  const [rows, tr] = await Promise.all([Promise.all(domains.map(loadDomain)).then((x) => x.flat()), loadTranslations(locale)]);
  return applyTr(sortRows(rows), tr);
}

export async function staticSearchVerifiedStartups(queryText = '', domain?: string, locale: Locale = 'en'): Promise<PublicStartup[]> {
  const base = domain && domain !== 'all' ? await loadDomain(domain) : await loadAll();
  const term = queryText.trim().toLowerCase();
  let rows = base;
  if (term) {
    rows = base.filter((s) =>
      [s.name, s.shortDescription, s.technology, s.country, s.whyRelevant].some((v) => (v || '').toLowerCase().includes(term))
    );
  }
  const tr = await loadTranslations(locale);
  return applyTr(sortRows(rows), tr);
}

export async function staticBrowseStartups(
  filters: { q?: string; domain?: string; country?: string; priority?: string; yearMin?: number; yearMax?: number; sort?: string; buildable?: string; kind?: string },
  page = 1,
  locale: Locale = 'en',
  perPage = 24
): Promise<{ rows: PublicStartup[]; total: number; page: number; pageCount: number; perPage: number }> {
  let rows = filters.domain && filters.domain !== 'all' ? await loadDomain(filters.domain) : await loadAll();
  const term = filters.q?.trim().toLowerCase();
  if (term) rows = rows.filter((s) => [s.name, s.shortDescription, s.technology, s.country].some((v) => (v || '').toLowerCase().includes(term)));
  if (filters.country && filters.country !== 'all') rows = rows.filter((s) => s.country === filters.country);
  if (filters.priority && ['A', 'B', 'C'].includes(filters.priority)) rows = rows.filter((s) => s.priority === filters.priority);
  if (typeof filters.yearMin === 'number' && Number.isFinite(filters.yearMin)) rows = rows.filter((s) => s.yearFounded >= filters.yearMin!);
  if (typeof filters.yearMax === 'number' && Number.isFinite(filters.yearMax)) rows = rows.filter((s) => s.yearFounded <= filters.yearMax!);
  if (filters.buildable === 'open-hardware') rows = rows.filter((s) => s.id.startsWith('oh-'));
  else if (filters.buildable === 'easy') rows = rows.filter((s) => s.difficultyScore !== undefined && s.difficultyScore <= 40);
  else if (filters.buildable === 'complete') rows = rows.filter((s) => s.teamRec && s.productIssues && s.buildApproach && s.latitude !== undefined);
  if (filters.kind === 'patent') rows = rows.filter((s) => s.id.startsWith('pt-'));
  else if (filters.kind === 'enterpriseFile') rows = rows.filter((s) => s.id.startsWith('ae-'));
  else if (filters.kind === 'openHardware') rows = rows.filter((s) => s.id.startsWith('oh-'));
  else if (filters.kind === 'curated') rows = rows.filter((s) => !s.id.startsWith('pt-') && !s.id.startsWith('ae-') && !s.id.startsWith('oh-'));

  rows = sortRows(rows, filters.sort);
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(page, 1), pageCount);
  const pageRows = rows.slice((safePage - 1) * perPage, safePage * perPage);
  const tr = await loadTranslations(locale);
  return { rows: applyTr(pageRows, tr), total, page: safePage, pageCount, perPage };
}

export async function staticGetAllStartupIds(): Promise<string[]> {
  const rows = await loadAll();
  return rows.map((r) => r.id);
}

export async function staticGetDirectoryFacets(): Promise<{ countries: string[]; minYear: number; maxYear: number }> {
  const m = metaJson as { countries: string[]; minYear: number; maxYear: number };
  return { countries: m.countries, minYear: m.minYear, maxYear: m.maxYear };
}

export async function staticCountVerifiedByDomain(): Promise<Record<string, number>> {
  const m = metaJson as { domains: Record<string, number> };
  return { ...m.domains };
}

export async function staticGetPublicStats(): Promise<{ entries: number; domains: number; teams: number; countries: number; mapped: number }> {
  const rows = await loadAll();
  const countries = new Set(rows.map((r) => r.country).filter(Boolean));
  const mapped = rows.filter((r) => typeof r.latitude === 'number').length;
  return { entries: rows.length, domains: DOMAINS.length, teams: 0, countries: countries.size, mapped };
}

export async function staticGetDomainMeta(_slug: string): Promise<{ validationStatus: string; priorityTier: string | null } | null> {
  return null;
}
