declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  try { window.gtag?.('event', name, params); } catch {}
  try {
    window.clarity?.('event', name);
    window.clarity?.('set', 'last_funnel_step', name);
  } catch {}
}
