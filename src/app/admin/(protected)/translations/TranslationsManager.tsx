'use client';

import { useState } from 'react';
import { NextIntlClientProvider, useTranslations } from 'next-intl';
import { Languages, Save, Search, Trash2, X } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { AdminMessages } from '../../i18n';
import type { AdminStartup } from '@/lib/db';
import type { AdminTranslation } from '@/lib/startup-translations-admin';

type TRL = 'fr' | 'ar';

function keyOf(startupId: string, locale: TRL): string {
  return `${startupId}:${locale}`;
}

function buildMap(translations: AdminTranslation[]): Record<string, AdminTranslation> {
  return Object.fromEntries(translations.map((tr) => [keyOf(tr.startupId, tr.locale), tr]));
}

export function TranslationsManager({
  startups,
  translations,
  locale,
  messages,
  initialFilter
}: {
  startups: AdminStartup[];
  translations: AdminTranslation[];
  locale: Locale;
  messages: AdminMessages;
  initialFilter?: string;
}) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Algiers">
      <TranslationsManagerInner
        startups={startups}
        translations={translations}
        initialFilter={initialFilter}
      />
    </NextIntlClientProvider>
  );
}

function TranslationsManagerInner({
  startups,
  translations,
  initialFilter
}: {
  startups: AdminStartup[];
  translations: AdminTranslation[];
  initialFilter?: string;
}) {
  const t = useTranslations('Admin');
  const [map, setMap] = useState<Record<string, AdminTranslation>>(() => buildMap(translations));
  const [open, setOpen] = useState<{ startup: AdminStartup; locale: TRL } | null>(null);
  const [form, setForm] = useState({
    name: '',
    country: '',
    subDomain: '',
    shortDescription: '',
    technology: '',
    whyRelevant: '',
    history: '',
    hqCity: '',
    concept: '',
    mainSellers: '',
    teamRec: '',
    buildApproach: '',
    productIssues: '',
    algeriaValue: ''
  });
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [filter, setFilter] = useState(initialFilter ?? '');

  const localeName = (loc: TRL) =>
    loc === 'fr' ? t('translations.french') : t('translations.arabic');

  function openEditor(startup: AdminStartup, locale: TRL) {
    const existing = map[keyOf(startup.id, locale)];
    setOpen({ startup, locale });
    setForm({
      name: existing?.name ?? '',
      country: existing?.country ?? startup.country,
      subDomain: existing?.subDomain ?? startup.subDomain ?? '',
      shortDescription: existing?.shortDescription ?? '',
      technology: existing?.technology ?? '',
      whyRelevant: existing?.whyRelevant ?? '',
      history: existing?.history ?? startup.history ?? '',
      hqCity: existing?.hqCity ?? startup.hqCity ?? '',
      concept: existing?.concept ?? startup.concept ?? '',
      mainSellers: (existing?.mainSellers ?? startup.mainSellers ?? []).join('\n'),
      teamRec: (existing?.teamRec ?? startup.teamRec ?? [])
        .map((r) => `${r.role} | ${r.count}`)
        .join('\n'),
      buildApproach: existing?.buildApproach ?? startup.buildApproach ?? '',
      productIssues: existing?.productIssues ?? startup.productIssues ?? '',
      algeriaValue: existing?.algeriaValue ?? startup.algeriaValue ?? ''
    });
    setError(null);
    setSuccess(null);
    setConfirmDelete(false);
  }

  async function save() {
    if (!open) return;
    setBusy('save');
    setError(null);
    setSuccess(null);
    const mainSellers = form.mainSellers
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const teamRec = form.teamRec
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [rolePart, countPart] = line.split('|').map((p) => p.trim());
        return { role: rolePart || line, count: Math.max(1, parseInt(countPart || '1', 10) || 1) };
      });
    const res = await fetch('/api/admin/translations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startupId: open.startup.id,
        locale: open.locale,
        name: form.name,
        country: form.country,
        subDomain: form.subDomain,
        shortDescription: form.shortDescription,
        technology: form.technology,
        whyRelevant: form.whyRelevant,
        history: form.history,
        hqCity: form.hqCity,
        concept: form.concept,
        mainSellers,
        teamRec,
        buildApproach: form.buildApproach,
        productIssues: form.productIssues,
        algeriaValue: form.algeriaValue
      })
    });
    const data = await res.json().catch(() => null);
    setBusy(null);
    if (!res.ok) {
      setError(t('translations.errors.saveFailed'));
      return;
    }
    setMap((m) => ({ ...m, [keyOf(open.startup.id, open.locale)]: data.translation as AdminTranslation }));
    setSuccess(t('translations.saved', { locale: localeName(open.locale) }));
  }

  async function del() {
    if (!open) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy('delete');
    setError(null);
    setSuccess(null);
    const res = await fetch('/api/admin/translations', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startupId: open.startup.id, locale: open.locale })
    });
    setBusy(null);
    if (!res.ok) {
      setError(t('translations.errors.deleteFailed'));
      return;
    }
    setMap((m) => {
      const next = { ...m };
      delete next[keyOf(open.startup.id, open.locale)];
      return next;
    });
    setSuccess(t('translations.deleted', { locale: localeName(open.locale) }));
    setOpen(null);
    setConfirmDelete(false);
  }

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const covered = new Set(Object.values(map).map((tr) => tr.startupId)).size;
  const needle = filter.trim().toLowerCase();
  const visible = needle
    ? startups.filter((s) =>
        [s.name, s.id, s.domain]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(needle))
      )
    : startups;

  return (
    <div className="space-y-6">
      <h1 className="admin-title">{t('translations.title')}</h1>
      <p className="admin-subtitle">{t('translations.subtitle')}</p>
      <p className="rounded-xl border border-line/60 bg-surface/40 px-4 py-3 text-sm text-ink/75">
        {t('translations.help')}
      </p>
      <p className="text-xs text-muted">
        {t('translations.coverage', { done: covered, total: startups.length })}
      </p>

      <label className="relative block max-w-md">
        <span className="sr-only">{t('translations.searchPlaceholder')}</span>
        <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-ink/45" aria-hidden />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('translations.searchPlaceholder')}
          className="w-full rounded-lg border border-line bg-paper py-2 pe-3 ps-9 text-sm text-ink placeholder:text-ink/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/45"
        />
      </label>

      {(success && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-accent-soft">
          <Save size={16} className="mt-0.5 shrink-0" aria-hidden />
          {success}
        </div>
      )) ||
        (error && (
          <div className="mt-4 rounded-lg border border-red-900 bg-red-950/60 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        ))}

      {open && (
        <div className="admin-card border-signal/40 bg-surface/70">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-signal">{t('translations.editing', { locale: localeName(open.locale) })}</p>
              <h2 className="mt-1 text-lg font-bold text-white">{open.startup.name}</h2>
              <p className="text-xs text-muted">{open.startup.id}</p>
            </div>
            <button
              type="button"
              onClick={() => { setOpen(null); setConfirmDelete(false); }}
              className="admin-btn admin-btn-secondary"
            >
              <X size={14} aria-hidden />
              {t('translations.cancel')}
            </button>
          </div>

          <div className="mt-4 rounded-lg border border-line bg-paper/60 px-4 py-3 text-xs text-muted">
            <p className="mb-1 font-semibold text-ink/65">{t('translations.sourceLabel')}</p>
            <p><span className="text-muted/70">{t('submit.nameLabel')} </span>{open.startup.name}</p>
            <p><span className="text-muted/70">{t('submit.countryLabel')} </span>{open.startup.country}</p>
            <p><span className="text-muted/70">{t('translations.fieldSubDomain')}: </span>{open.startup.subDomain ?? '-'}</p>
            <p><span className="text-muted/70">{t('submit.shortDescriptionLabel')} </span>{open.startup.shortDescription}</p>
            <p><span className="text-muted/70">{t('submit.technologyLabel')} </span>{open.startup.technology}</p>
            <p><span className="text-muted/70">{t('submit.whyRelevantLabel')} </span>{open.startup.whyRelevant}</p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label">{t('submit.nameLabel')}</label>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">{t('submit.countryLabel')}</label>
              <input value={form.country} onChange={(e) => update('country', e.target.value)} className="admin-input" />
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label">{t('submit.subDomainLabel')}</label>
              <input value={form.subDomain} onChange={(e) => update('subDomain', e.target.value)} className="admin-input" placeholder={t('submit.subDomainPlaceholder')} />
            </div>
            <div>
              <label className="admin-label">{t('translations.fieldHqCity')}</label>
              <input value={form.hqCity} onChange={(e) => update('hqCity', e.target.value)} className="admin-input" />
            </div>
          </div>
          <div className="mt-4">
            <label className="admin-label">{t('submit.shortDescriptionLabel')}</label>
            <textarea rows={4} value={form.shortDescription} onChange={(e) => update('shortDescription', e.target.value)} className="admin-input" />
          </div>
          <div className="mt-4">
            <label className="admin-label">{t('submit.technologyLabel')}</label>
            <input value={form.technology} onChange={(e) => update('technology', e.target.value)} className="admin-input" placeholder={t('submit.technologyPlaceholder')} />
          </div>
          <div className="mt-4">
            <label className="admin-label">{t('submit.whyRelevantLabel')}</label>
            <textarea rows={4} value={form.whyRelevant} onChange={(e) => update('whyRelevant', e.target.value)} className="admin-input" />
          </div>

          <div className="mt-6 border-t border-line/60 pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t('translations.richFieldsTitle')}</p>
            <div className="grid gap-4">
              <div>
                <label className="admin-label">{t('translations.fieldHistory')}</label>
                <textarea rows={3} value={form.history} onChange={(e) => update('history', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">{t('translations.fieldConcept')}</label>
                <textarea rows={3} value={form.concept} onChange={(e) => update('concept', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">{t('translations.fieldBuildApproach')}</label>
                <textarea rows={3} value={form.buildApproach} onChange={(e) => update('buildApproach', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">{t('translations.fieldProductIssues')}</label>
                <textarea rows={3} value={form.productIssues} onChange={(e) => update('productIssues', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">{t('translations.fieldAlgeriaValue')}</label>
                <textarea rows={3} value={form.algeriaValue} onChange={(e) => update('algeriaValue', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">{t('translations.fieldMainSellers')}</label>
                <textarea rows={3} value={form.mainSellers} onChange={(e) => update('mainSellers', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">{t('translations.fieldTeamRec')}</label>
                <textarea rows={3} value={form.teamRec} onChange={(e) => update('teamRec', e.target.value)} className="admin-input" />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy !== null} onClick={save} className="admin-btn admin-btn-primary disabled:cursor-not-allowed disabled:opacity-60">
              <Save size={15} aria-hidden />
              {busy === 'save' ? t('translations.saving') : t('translations.save')}
            </button>
            {map[keyOf(open.startup.id, open.locale)] && (
              <button type="button" disabled={busy !== null} onClick={del} className="admin-btn admin-btn-secondary disabled:cursor-not-allowed disabled:opacity-60">
                <Trash2 size={15} aria-hidden />
                {busy === 'delete'
                  ? t('translations.deleting')
                  : confirmDelete
                    ? t('translations.deleteConfirm')
                    : t('translations.delete')}
              </button>
            )}
            <span className="text-xs text-muted">{open.locale === 'fr' ? 'FR' : 'AR'} / {open.startup.name}</span>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t('translations.noResults')}</p>
      ) : (
        <div className="mt-2 space-y-3">
          {visible.map((s) => {
          const hasFr = Boolean(map[keyOf(s.id, 'fr')]);
          const hasAr = Boolean(map[keyOf(s.id, 'ar')]);
          const isOpenFr = open?.startup.id === s.id && open.locale === 'fr';
          const isOpenAr = open?.startup.id === s.id && open.locale === 'ar';
          return (
            <div key={s.id} className="admin-card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-white">{s.name}</h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      hasFr ? 'bg-accent/15 text-accent-soft' : 'bg-flag-gold/15 text-flag-gold'
                    }`}>
                      FR - {hasFr ? t('translations.translated') : t('translations.missing')}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      hasAr ? 'bg-accent/15 text-accent-soft' : 'bg-flag-gold/15 text-flag-gold'
                    }`}>
                      AR - {hasAr ? t('translations.translated') : t('translations.missing')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{s.domain} - {s.id}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openEditor(s, 'fr')} className={`admin-btn ${isOpenFr ? 'admin-btn-primary' : 'admin-btn-secondary'}`}>
                    <Languages size={14} aria-hidden />
                    {t('translations.french')}
                  </button>
                  <button type="button" onClick={() => openEditor(s, 'ar')} className={`admin-btn ${isOpenAr ? 'admin-btn-primary' : 'admin-btn-secondary'}`}>
                    <Languages size={14} aria-hidden />
                    {t('translations.arabic')}
                  </button>
                </div>
              </div>
              {(isOpenFr || isOpenAr) && (
                <p className="mt-3 text-xs text-signal">{t('translations.editing', { locale: localeName(open.locale) })}</p>
              )}
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}