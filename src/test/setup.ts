import '@testing-library/jest-dom/vitest';

// Polyfill de ResizeObserver para Recharts ResponsiveContainer en entorno jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = ResizeObserverMock;
}
