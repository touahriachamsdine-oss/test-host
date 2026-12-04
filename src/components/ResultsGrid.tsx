import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { gridClass, type GridPreset } from '@/lib/layout';

export function ResultsGrid({
  children,
  className,
  preset = 'ledger',
  viewport = 1280
}: {
  children: ReactNode;
  className?: string;
  preset?: GridPreset;
  viewport?: number;
}) {
  const guarded = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const element = child as ReactElement<{ className?: string }>;
    return cloneElement(element, {
      className: `${element.props.className ?? ''} grid-guard`
    });
  });

  return (
    <div className={`grid grid-guard gap-3 ${gridClass(preset, viewport)} ${className ?? ''}`}>
      {guarded}
    </div>
  );
}
