'use client';

import { useEffect, useRef } from 'react';

export function SiteBackground() {
  const lensRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lens = lensRef.current;
    const readout = readoutRef.current;
    const scan = scanRef.current;
    if (!lens || !readout || !scan) return;

    const readoutX = readout.querySelector<HTMLElement>('.site-lens-readout-x');
    const readoutY = readout.querySelector<HTMLElement>('.site-lens-readout-y');
    if (!readoutX || !readoutY) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (reduce || coarse) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.35 };
    const current = { ...target };
    let frame = 0;
    let active = false;

    const render = () => {
      current.x += (target.x - current.x) * 0.11;
      current.y += (target.y - current.y) * 0.11;
      const x = current.x.toFixed(1);
      const y = current.y.toFixed(1);
      lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      readout.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = window.requestAnimationFrame(render);
    };

    const format = (value: number) => String(Math.round(value)).padStart(4, '0');

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      target.x = event.clientX;
      target.y = event.clientY;
      readoutX.dataset.v = format(event.clientX);
      readoutY.dataset.v = format(event.clientY);
      if (!active) {
        active = true;
        current.x = target.x;
        current.y = target.y;
        lens.dataset.active = 'true';
        readout.dataset.active = 'true';
      }
    };

    const onLeave = () => {
      active = false;
      delete lens.dataset.active;
      delete readout.dataset.active;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    frame = window.requestAnimationFrame(render);

    scan.style.setProperty('--scan-y', `${Math.round(window.innerHeight * 0.28)}px`);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="site-backdrop">
      <div className="site-lamp" />
      <div className="site-lamp site-lamp--cool" />
      <div className="site-lightbar" />
      <div className="site-scan" ref={scanRef}>
        <span className="site-scan-line" />
        <span className="site-scan-label">REF 00 / A</span>
      </div>
      <div ref={lensRef} className="site-lens">
        <span className="site-lens-axis site-lens-axis--h" />
        <span className="site-lens-axis site-lens-axis--v" />
      </div>
      <div ref={readoutRef} className="site-lens-readout">
        <span className="site-lens-readout-x" />
        <span className="site-lens-readout-y" />
      </div>
      <div className="site-vignette" />
      <div className="site-grain" />
    </div>
  );
}
