'use client';

import type { ReactNode } from 'react';
import AnimatedContent from '@/components/reactbits/AnimatedContent';

export function Reveal({
  children,
  className,
  delay = 0
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <AnimatedContent
      distance={20}
      direction="vertical"
      duration={0.55}
      ease="power3.out"
      initialOpacity={0}
      animateOpacity
      delay={delay / 1000}
      threshold={0.15}
      once
      className={className}
    >
      {children}
    </AnimatedContent>
  );
}
