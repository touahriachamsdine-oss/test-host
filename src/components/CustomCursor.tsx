'use client';

import { useEffect, useRef } from 'react';

type CursorState = 'hidden' | 'default' | 'interactive' | 'card' | 'text';

const CARD_SELECTOR = '[data-cursor="card"]';
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, select, label, [data-cursor="interactive"]';
const FIELD_SELECTOR = 'input, textarea, [contenteditable="true"]';
const TEXT_SELECTOR =
  'p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, dd, dt, td, th';

function resolveState(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return 'default';
  if (target.closest(FIELD_SELECTOR)) return 'text';
  if (target.closest(CARD_SELECTOR)) return 'card';
  if (target.closest(INTERACTIVE_SELECTOR)) return 'interactive';
  if (target.closest(TEXT_SELECTOR)) return 'text';
  return 'default';
}

export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const readoutTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (reduce || coarse) return;

    const root = rootRef.current;
    const mark = markRef.current;
    const ghost = ghostRef.current;
    const pin = pinRef.current;
    const readout = readoutRef.current;
    const readoutText = readoutTextRef.current;
    if (!root || !mark || !ghost || !pin || !readout || !readoutText) return;

    const target = { x: -100, y: -100 };
    const markPos = { x: -100, y: -100 };
    const ghostPos = { x: -100, y: -100 };
    let state: CursorState = 'hidden';
    let moved = false;
    let enabled = false;
    let frame = 0;

    const setState = (next: CursorState) => {
      if (state === next) return;
      state = next;
      root.dataset.state = next;
    };

    const enable = () => {
      if (enabled) return;
      enabled = true;
      document.documentElement.classList.add('has-custom-cursor');
    };

    const format = (value: number) => String(Math.round(value)).padStart(4, '0');

    const render = () => {
      markPos.x += (target.x - markPos.x) * 0.34;
      markPos.y += (target.y - markPos.y) * 0.34;
      ghostPos.x += (target.x - ghostPos.x) * 0.12;
      ghostPos.y += (target.y - ghostPos.y) * 0.12;

      mark.style.transform = `translate3d(${markPos.x.toFixed(1)}px, ${markPos.y.toFixed(1)}px, 0)`;
      ghost.style.transform = `translate3d(${ghostPos.x.toFixed(1)}px, ${ghostPos.y.toFixed(1)}px, 0)`;
      pin.style.transform = `translate3d(${target.x.toFixed(1)}px, ${target.y.toFixed(1)}px, 0)`;
      readout.style.transform = `translate3d(${target.x.toFixed(1)}px, ${target.y.toFixed(1)}px, 0)`;

      frame = window.requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      target.x = event.clientX;
      target.y = event.clientY;
      const x = format(event.clientX);
      const y = format(event.clientY);
      root.dataset.x = x;
      root.dataset.y = y;
      readoutText.dataset.x = x;
      readoutText.dataset.y = y;
      if (!moved) {
        moved = true;
        markPos.x = target.x;
        markPos.y = target.y;
        ghostPos.x = target.x;
        ghostPos.y = target.y;
        mark.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
        ghost.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
        pin.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
        readout.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      }
      setState(resolveState(event.target));
      enable();
    };

    const hide = () => setState('hidden');

    const onDown = () => {
      root.dataset.pressed = 'true';
    };

    const onUp = () => {
      root.dataset.pressed = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    document.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    frame = window.requestAnimationFrame(render);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('mouseleave', hide);
      window.removeEventListener('blur', hide);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="cursor-root"
      data-state="hidden"
      data-pressed="false"
      data-x="0000"
      data-y="0000"
    >
      <div ref={ghostRef} className="cursor-layer">
        <span className="cursor-ghost" />
        <span className="cursor-pulse" />
      </div>

      <div ref={markRef} className="cursor-layer">
        <div className="cursor-mark">
          <span className="cursor-ring" />
          <span className="cursor-ring cursor-ring--inner" />
          <span className="cursor-sweep" />
          <span className="cursor-ticks">
            <span className="cursor-tick cursor-tick--n" />
            <span className="cursor-tick cursor-tick--s" />
            <span className="cursor-tick cursor-tick--w" />
            <span className="cursor-tick cursor-tick--e" />
          </span>
        </div>
      </div>

      <div ref={pinRef} className="cursor-layer">
        <span className="cursor-pin" />
        <span className="cursor-caret" />
      </div>

      <div ref={readoutRef} className="cursor-layer">
        <span ref={readoutTextRef} className="cursor-readout" data-x="0000" data-y="0000" />
      </div>
    </div>
  );
}
