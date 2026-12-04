'use client';

import CountUp from '@/components/reactbits/CountUp';

export type StatsItem = {
  label: string;
  value: string;
  raw?: number;
  note?: string;
};

export function StatsStrip({
  items
}: {
  items: StatsItem[];
  viewport?: number;
}) {
  return (
    <div
      role="list"
      className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-line py-6 sm:mt-16 sm:grid-cols-4"
    >
      {items.map((item, i) => (
        <div key={`${i}-${item.label}`} role="listitem">
          <p className="text-sm leading-5 text-ink/55">{item.label}</p>
          <p
            dir="ltr"
            className={`mt-1 font-mono text-2xl leading-8 tabular-nums ${
              i === 0 ? 'text-signal' : 'text-ink'
            }`}
          >
            {typeof item.raw === 'number' ? (
              <CountUp
                to={item.raw}
                duration={1.4}
                delay={0.1 + i * 0.08}
                separator=","
                startWhen
                trigger="view"
              />
            ) : (
              item.value
            )}
          </p>
          {item.note ? <p className="mt-1 text-xs leading-4 text-ink/45">{item.note}</p> : null}
        </div>
      ))}
    </div>
  );
}
