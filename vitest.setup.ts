import '@testing-library/jest-dom/vitest';
import React from 'react';
import { vi } from 'vitest';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }))
});

class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: MockIntersectionObserver });
Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: class { observe = vi.fn(); unobserve = vi.fn(); disconnect = vi.fn(); }
});

vi.mock('@/components/reactbits/CountUp', () => ({
  default: ({ to, prefix = '', suffix = '', separator = '' }: any) => {
    const n = Math.round(Number(to));
    const s = separator ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, separator) : String(n);
    return React.createElement('span', null, `${prefix}${s}${suffix}`);
  }
}));

vi.mock('@/components/reactbits/BlurText', () => ({
  default: ({ text, className }: any) => React.createElement('p', { className }, text)
}));

vi.mock('@/components/reactbits/AnimatedContent', () => ({
  default: ({ children, className }: any) => React.createElement('div', { className }, children)
}));

vi.mock('@/components/reactbits/FadeContent', () => ({
  default: ({ children, className }: any) => React.createElement('div', { className }, children)
}));
