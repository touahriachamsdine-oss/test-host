'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Bot, Send, Trash2, User } from 'lucide-react';

type Msg = { role: 'user' | 'assistant'; content: string };

export function ProjectChat({
  startupId,
  startupName
}: {
  startupId: string;
  startupName: string;
}) {
  const t = useTranslations('ProjectChat');
  const locale = useLocale();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const userMsg: Msg = { role: 'user', content };
    const next: Msg[] = [...messages, userMsg].slice(-20);
    setMessages(next);
    setInput('');
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startupId,
          locale,
          messages: next.map((m) => ({ role: m.role, content: m.content }))
        })
      });
      const data = (await res.json().catch(() => ({}))) as {
        choices?: Array<{ message?: { content?: string } }>;
        error?: string;
      };
      if (!res.ok) {
        if (data.error === 'rate_limited') setError(t('rateLimited'));
        else if (data.error === 'ai_unavailable' || data.error === 'ai_upstream_error')
          setError(t('unavailable'));
        else setError(t('error'));
        return;
      }
      const answer = data.choices?.[0]?.message?.content?.trim() || t('empty');
      setMessages((prev) => [...prev, { role: 'assistant', content: answer }]);
    } catch {
      setError(t('error'));
    } finally {
      setBusy(false);
    }
  };

  const prompts = [t('q1'), t('q2'), t('q3')];

  return (
    <section className="mt-10 max-w-2xl rounded-2xl border border-line/60 bg-surface/20 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-signal/10 text-signal">
          <Bot size={16} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold leading-6 text-ink">{t('title')}</h2>
          <p className="mt-1 text-sm leading-6 text-ink/65">
            {t('subtitle', { name: startupName })}
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="ring-focus rounded p-1.5 text-ink/45 hover:text-ink"
            aria-label={t('clear')}
            title={t('clear')}
          >
            <Trash2 size={15} aria-hidden />
          </button>
        )}
      </div>

      <div
        ref={listRef}
        className="mt-4 max-h-80 space-y-3 overflow-auto rounded-xl border border-line/40 bg-paper/70 p-3"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="space-y-2">
            <p className="text-sm text-ink/55">{t('emptyState')}</p>
            <div className="flex flex-wrap gap-2">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void send(p)}
                  className="ring-focus rounded-full border border-line/60 px-2.5 py-1 text-xs text-ink/70 hover:border-signal/40 hover:text-ink"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal/10 text-signal">
                  <Bot size={13} aria-hidden />
                </span>
              )}
              <div
                dir="auto"
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm leading-6 ${
                  m.role === 'user'
                    ? 'bg-signal text-paper'
                    : 'border border-line/40 bg-surface/40 text-ink/80'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink/10 text-ink/60">
                  <User size={13} aria-hidden />
                </span>
              )}
            </div>
          ))
        )}
        {busy && (
          <div className="flex items-center gap-2 text-sm text-ink/55">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
            {t('thinking')}
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}

      <form
        className="mt-3 flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">{t('inputLabel')}</span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            rows={2}
            maxLength={2000}
            placeholder={t('placeholder')}
            className="ring-focus w-full resize-none rounded-xl border border-line/60 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink/40"
          />
        </label>
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="ring-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal text-paper disabled:opacity-40"
          aria-label={t('send')}
        >
          <Send size={16} aria-hidden />
        </button>
      </form>
      <p className="mt-2 text-[11px] leading-4 text-ink/45">{t('disclaimer')}</p>
    </section>
  );
}
