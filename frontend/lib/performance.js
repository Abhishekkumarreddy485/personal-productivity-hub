export function recordApiMetric(name, duration) {
  if (typeof window === 'undefined') return;

  window.__APP_PERFORMANCE__ = window.__APP_PERFORMANCE__ || {};
  window.__APP_PERFORMANCE__[name] = {
    duration,
    recordedAt: Date.now(),
  };
}

export function measurePageLoad(name) {
  if (typeof window === 'undefined' || !window.performance) return;

  const entry = window.performance.getEntriesByName(name)[0];
  if (entry) recordApiMetric(name, entry.duration);
}
