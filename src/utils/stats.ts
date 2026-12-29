import { HistoryEntry } from '../types';

export const HISTORY_STORAGE_KEY = 'rtt-history-v1';
export const SOUND_STORAGE_KEY = 'rtt-sound-enabled';
export const THEME_STORAGE_KEY = 'rtt-theme';
export const COOKIE_STORAGE_KEY = 'rtt-cookie-consent';

export const MAX_HISTORY_ENTRIES = 60;

// Population reference for browser-based visual reaction time (includes typical display/input chain)
export const POPULATION_MEAN_MS = 250;
export const POPULATION_SD_MS = 45;

export function calculateAverage(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / values.length);
}

export function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }
  return Math.round(sorted[mid]);
}

export function calculateStdDev(values: number[]): number {
  if (values.length <= 1) return 0;
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  return Math.round(Math.sqrt(variance));
}

export function getConsistencyRating(stdDevMs: number): {
  label: string;
  description: string;
} {
  if (stdDevMs <= 12) {
    return {
      label: 'Razor Consistent',
      description: 'Very tight clustering across rounds — minimal hesitation.',
    };
  }
  if (stdDevMs <= 24) {
    return {
      label: 'Steady',
      description: 'Consistent pacing with natural minor variance.',
    };
  }
  if (stdDevMs <= 40) {
    return {
      label: 'Moderate Variance',
      description: 'Noticeable spread — likely one brief lapse or early anticipation.',
    };
  }
  return {
    label: 'High Variance',
    description: 'Wide swing between fastest and slowest rounds. Try resting between trials.',
  };
}

// Standard normal CDF approximation (Abramowitz & Stegun)
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/**
 * Estimates percentile faster than population (e.g. 85 means faster than ~85% of tested users).
 */
export function estimatePercentile(ms: number): number {
  if (ms <= 0) return 50;
  const z = (ms - POPULATION_MEAN_MS) / POPULATION_SD_MS;
  const slowerFraction = normalCdf(z);
  const fasterPct = (1 - slowerFraction) * 100;
  return Math.min(99, Math.max(1, Math.round(fasterPct)));
}

export interface RankTier {
  label: string;
  shortNote: string;
  percentileText: string;
  accentClass: string;
}

export function getRankForMs(ms: number): RankTier {
  const percentile = estimatePercentile(ms);
  const topPct = Math.max(1, 100 - percentile);
  const percentileText =
    percentile >= 50 ? `Top ${topPct}% (faster than ~${percentile}%)` : `Faster than ~${percentile}%`;

  if (ms < 165) {
    return {
      label: 'Pro Reflex Tier',
      shortNote: 'Elite visual trigger speed on a low-latency setup.',
      percentileText,
      accentClass: 'text-emerald-600 dark:text-emerald-400',
    };
  }
  if (ms < 200) {
    return {
      label: 'Esports Fast',
      shortNote: 'Well ahead of the average player in competitive shooters and racers.',
      percentileText,
      accentClass: 'text-emerald-600 dark:text-emerald-400',
    };
  }
  if (ms < 235) {
    return {
      label: 'Above Average',
      shortNote: 'Crisp, attentive responses faster than most casual web users.',
      percentileText,
      accentClass: 'text-blue-600 dark:text-blue-400',
    };
  }
  if (ms < 275) {
    return {
      label: 'Average Human',
      shortNote: 'Right in line with the typical 235–275 ms browser benchmark.',
      percentileText,
      accentClass: 'text-slate-700 dark:text-slate-300',
    };
  }
  if (ms < 325) {
    return {
      label: 'Slightly Below Average',
      shortNote: 'Common on mobile touchscreens, 60 Hz displays, or when tired.',
      percentileText,
      accentClass: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    label: 'Warm-Up Pace',
    shortNote: 'Consider checking display latency, caffeine/sleep state, or trying again.',
    percentileText,
    accentClass: 'text-amber-600 dark:text-amber-400',
  };
}

export function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY_ENTRIES);
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_HISTORY_ENTRIES))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function formatShortDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}
