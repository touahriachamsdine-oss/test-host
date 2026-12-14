import type { CSSProperties, ReactNode } from 'react';

interface ShinyTextProps {
  children: ReactNode;
  disabled?: boolean;
  /** Sweep duration in seconds. */
  speed?: number;
  className?: string;
}

/**
 * CSS-only shimmering text highlight (ReactBits ShinyText).
 * Uses .shiny-text styles defined in globals.css.
 */
export function ShinyText({
  children,
  disabled = false,
  speed = 5,
  className = ''
}: ShinyTextProps) {
  return (
    <span
      className={`shiny-text${disabled ? ' shiny-text--disabled' : ''}${className ? ` ${className}` : ''}`}
      style={{ '--shiny-speed': `${speed}s` } as CSSProperties}
    >
      {children}
    </span>
  );
}
