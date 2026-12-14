'use client';

import { useEffect, useState } from 'react';
import { NextIntlClientProvider, useTranslations } from 'next-intl';
import { UserPlus, Ban, ShieldCheck } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { AdminMessages } from '../../i18n';
import { DOMAINS } from '@/data/domains';

type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: 'team' | 'reviewer' | 'admin';
  teamDomain: string | null;
  isActive: boolean;
  createdAt: string;
};

type MemberRow = {
  id: string;
  name: string;
  email: string;
  roleType: string | null;
  collegeId: string | null;
  isBanned: boolean;
  banReason: string | null;
  createdAt: string;
};

export function UsersManager({ locale, messages }: { locale: Locale; messages: AdminMessages }) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Algiers">
      <UsersManagerInner />
    </NextIntlClientProvider>
  );
}

function UsersManagerInner() {
  const t = useTranslations('Admin');
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'team' as 'team' | 'reviewer' | 'admin',
    teamDomain: DOMAINS[0].slug,
    password: ''
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/admin/users').then(async (res) => { const d = await res.json().catch(() => null); if (!res.ok) throw new Error(); return d; }),
      fetch('/api/admin/members').then(async (res) => { const d = await res.json().catch(() => null); if (!res.ok) throw new Error(); return d; })
    ])
      .then(([u, m]) => { if (!cancelled) { setUsers(u.users ?? []); setMembers(m.members ?? []); } })
      .catch(() => { if (!cancelled) setError(t('users.errors.load')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [refreshKey, t]);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setError(null); setSuccess(null);
    const res = await fetch('/api/admin/users', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, teamDomain: form.role === 'team' ? form.teamDomain : null, email: form.email.toLowerCase().trim() })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) { setError(data?.error === 'validation_failed' ? t('users.errors.invalidData') : t('users.errors.alreadyUsed')); return; }
    setSuccess(t('users.successCreated', { email: form.email }));
    setForm((f) => ({ ...f, name: '', email: '', password: '' }));
    setRefreshKey((k) => k + 1);
  }

  async function changeRole(user: AdminUserRow, role: AdminUserRow['role'], teamDomain: string | null) {
    const res = await fetch(`/api/admin/users/${user.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role, teamDomain }) });
    if (!res.ok) { setError(t('users.errors.roleChange')); return; }
    setError(null); setRefreshKey((k) => k + 1);
  }

  async function toggleActive(user: AdminUserRow) {
    const res = await fetch(`/api/admin/users/${user.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !user.isActive }) });
    if (!res.ok) { const d = await res.json().catch(()=>null); setError(d?.error || t('users.errors.roleChange')); return; }
    setError(null); setRefreshKey((k) => k + 1);
  }

  async function toggleBan(member: MemberRow) {
    const reason = !member.isBanned ? window.prompt(t('users.banReasonPlaceholder')) ?? '' : '';
    const res = await fetch(`/api/admin/members/${member.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isBanned: !member.isBanned, reason }) });
    if (!res.ok) { setError(t('users.errors.roleChange')); return; }
    setError(null); setRefreshKey((k) => k + 1);
  }

  const roleLabel = (role: AdminUserRow['role']) => t(`roles.${role}`);

  return (
    <div className="max-w-6xl">
      <h1 className="admin-title">{t('users.title')}</h1>
      <p className="admin-subtitle">{t('users.subtitle')}</p>

      {error && <div className="mt-4 rounded-lg border border-red-900 bg-red-950/60 px-4 py-3 text-sm text-red-300">{error}</div>}
      {success && <div className="mt-4 rounded-lg border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-accent-soft">{success}</div>}

      <form onSubmit={createUser} className="mt-6 admin-card space-y-4">
        <h2 className="text-sm font-semibold text-ink/65">{t('users.inviteTitle')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label htmlFor="u-name" className="admin-label">{t('users.nameLabel')}</label><input id="u-name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="admin-input" /></div>
          <div><label htmlFor="u-email" className="admin-label">{t('users.emailLabel')}</label><input id="u-email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="admin-input" placeholder={t('users.emailPlaceholder')} /></div>
          <div>
            <label htmlFor="u-role" className="admin-label">{t('users.roleLabel')}</label>
            <select id="u-role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as AdminUserRow['role'] }))} className="admin-input">
              <option value="team">{roleLabel('team')}</option>
              <option value="reviewer">{roleLabel('reviewer')}</option>
              <option value="admin">{roleLabel('admin')}</option>
            </select>
          </div>
          {form.role === 'team' && (
            <div>
              <label htmlFor="u-domain" className="admin-label">{t('users.domainLabel')}</label>
              <select id="u-domain" value={form.teamDomain} onChange={(e) => setForm((f) => ({ ...f, teamDomain: e.target.value }))} className="admin-input">
                {DOMAINS.map((d) => (<option key={d.slug} value={d.slug}>{d.slug}</option>))}
              </select>
            </div>
          )}
          <div><label htmlFor="u-password" className="admin-label">{t('users.passwordLabel')}</label><input id="u-password" type="text" required minLength={8} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="admin-input" placeholder={t('users.passwordPlaceholder')} /></div>
        </div>
        <button type="submit" className="admin-btn admin-btn-primary"><UserPlus size={16} aria-hidden />{t('users.createButton')}</button>
      </form>

      {loading ? <p className="mt-6 admin-subtitle">{t('common.loading')}</p> : (
        <>
          <div className="mt-6 admin-card overflow-x-auto">
            <h2 className="mb-3 text-sm font-semibold text-white">{t('users.title')}</h2>
            <table className="w-full text-sm min-w-[700px]">
              <thead><tr className="text-left text-xs text-muted/70"><th className="pb-2">{t('users.colName')}</th><th className="pb-2">{t('users.colEmail')}</th><th className="pb-2">{t('users.colRole')}</th><th className="pb-2">{t('users.colDomain')}</th><th className="pb-2">{t('users.colStatus')}</th><th className="pb-2"></th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-line text-ink/65">
                    <td className="py-2.5 font-medium text-white">{u.name}</td>
                    <td className="py-2.5">{u.email}</td>
                    <td className="py-2.5">
                      <select value={u.role} onChange={(e) => changeRole(u, e.target.value as AdminUserRow['role'], e.target.value === 'team' ? u.teamDomain : null)} className="rounded-lg border border-line bg-paper px-2 py-1 text-xs text-ink">
                        <option value="team">{roleLabel('team')}</option><option value="reviewer">{roleLabel('reviewer')}</option><option value="admin">{roleLabel('admin')}</option>
                      </select>
                    </td>
                    <td className="py-2.5">
                      {u.role === 'team' ? (
                        <select value={u.teamDomain ?? ''} onChange={(e) => changeRole(u, 'team', e.target.value)} className="rounded-lg border border-line bg-paper px-2 py-1 text-xs text-ink">
                          {DOMAINS.map((d) => (<option key={d.slug} value={d.slug}>{d.slug}</option>))}
                        </select>
                      ) : <span className="text-xs text-muted/70">{roleLabel(u.role)}</span>}
                    </td>
                    <td className="py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${u.isActive ? 'bg-accent/15 text-accent-soft' : 'bg-red-500/15 text-red-300'}`}>{u.isActive ? t('users.active') : t('users.disabled')}</span>
                    </td>
                    <td className="py-2.5">
                      <button type="button" onClick={() => toggleActive(u)} className="rounded border border-line px-2 py-1 text-xs text-ink hover:border-line">{u.isActive ? t('users.deactivate') : t('users.activate')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 admin-card overflow-x-auto">
            <h2 className="mb-1 text-sm font-semibold text-white">{t('users.membersTitle')}</h2>
            <p className="mb-3 text-xs text-muted">{t('users.membersSubtitle')}</p>
            {members.length === 0 ? <p className="text-sm text-muted">{t('users.noMembers')}</p> : (
              <table className="w-full text-sm min-w-[700px]">
                <thead><tr className="text-left text-xs text-muted/70"><th className="pb-2">{t('users.colName')}</th><th className="pb-2">{t('users.colEmail')}</th><th className="pb-2">{t('users.colType')}</th><th className="pb-2">{t('users.colCollege')}</th><th className="pb-2">{t('users.colStatus')}</th><th className="pb-2"></th></tr></thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id} className="border-t border-line text-ink/65">
                      <td className="py-2.5 font-medium text-white">{m.name}</td>
                      <td className="py-2.5">{m.email}</td>
                      <td className="py-2.5 text-xs">{m.roleType ?? '—'}</td>
                      <td className="py-2.5 text-xs">{m.collegeId ?? '—'}</td>
                      <td className="py-2.5">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${m.isBanned ? 'bg-red-500/15 text-red-300' : 'bg-accent/15 text-accent-soft'}`}>{m.isBanned ? t('users.banned') : t('users.notBanned')}</span>
                        {m.banReason && <span className="ml-2 text-xs text-muted">{m.banReason}</span>}
                      </td>
                      <td className="py-2.5">
                        <button type="button" onClick={() => toggleBan(m)} className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${m.isBanned ? 'border-accent/40 text-accent-soft' : 'border-red-500/40 text-red-300'}`}>
                          {m.isBanned ? <ShieldCheck size={12} aria-hidden /> : <Ban size={12} aria-hidden />}
                          {m.isBanned ? t('users.unban') : t('users.ban')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
