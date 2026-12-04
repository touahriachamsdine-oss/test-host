'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function Citation({
  title,
  text,
  copyLabel,
  copiedLabel
}: {
  title: string;
  text: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="mt-12 max-w-2xl border-t border-line pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-ink">{title}</h2>
        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          className="ring-focus inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink/60 transition-colors duration-[var(--dur-base)] ease-[var(--ease-standard)] hover:border-ink/40 hover:text-ink"
        >
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <p
        dir="auto"
        className="mt-3 break-words rounded-lg border border-line bg-surface px-4 py-3 font-mono text-xs leading-6 text-ink/65"
      >
        {text}
      </p>
    </section>
  );
}
