'use client';

import { useEffect } from 'react';

const REVEAL_SELECTOR = '[data-reveal]:not(.is-revealed)';

function applyStagger(node: Element) {
  const parent = node.parentElement;
  if (!parent) return;
  const siblings = Array.from(parent.querySelectorAll(':scope > [data-reveal]'));
  const index = siblings.indexOf(node);
  if (index > 0) {
    (node as HTMLElement).style.setProperty(
      '--reveal-delay',
      `${Math.min(index * 70, 420)}ms`
    );
  }
}

/**
 * Global scroll-reveal driver. Elements opt in with data-reveal="up|down|left|
 * right|zoom|zoom-soft|blur|flip"; CSS in globals.css defines the entrance
 * states. Staggers siblings sharing a parent. Disabled under reduced motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const root = document.documentElement;
    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    const scan = () => {
      const nodes = document.querySelectorAll(REVEAL_SELECTOR);
      for (const node of nodes) {
        applyStagger(node);
        observer.observe(node);
      }
    };

    let frame = 0;
    const queueScan = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    };

    scan();
    const mutation = new MutationObserver(queueScan);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
      cancelAnimationFrame(frame);
      root.classList.remove('reveal-ready');
    };
  }, []);

  return null;
}
