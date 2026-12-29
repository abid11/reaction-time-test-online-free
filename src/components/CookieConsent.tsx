import { CookieConsentState } from '../types';

interface CookieConsentProps {
  consent: CookieConsentState;
  onAccept: () => void;
  onDecline: () => void;
  onNavigatePrivacy: () => void;
}

export function CookieConsent({
  consent,
  onAccept,
  onDecline,
  onNavigatePrivacy,
}: CookieConsentProps) {
  if (consent !== null) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0F141E]/95 backdrop-blur-sm shadow-lg"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
          We use local browser storage for your scores and theme, and may use cookies if advertising is enabled later.{' '}
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePrivacy();
            }}
            className="underline underline-offset-4 text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            Privacy Policy
          </a>
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
