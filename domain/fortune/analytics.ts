export function trackEvent(event: 'fortune_save' | 'fortune_share' | 'fortune_retry' | 'fortune_result_view' | 'instagram_click', mode?: 'kiosk' | 'phone') {
  if (typeof window === 'undefined') return;
  const analytics = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  analytics.dataLayer ??= [];
  analytics.gtag ??= function () { analytics.dataLayer!.push(arguments); };
  analytics.gtag('event', event, mode ? { result_mode: mode } : {});
}
