import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  RotateCcw,
  Share2,
  Zap,
} from 'lucide-react';
import { HistoryEntry, TestMode } from '../types';
import { playTone } from '../utils/audio';
import {
  calculateAverage,
  calculateMedian,
  calculateStdDev,
  getConsistencyRating,
  getRankForMs,
} from '../utils/stats';

type Phase = 'idle' | 'waiting' | 'ready' | 'too-soon' | 'round-result' | 'summary';

const TOTAL_ROUNDS = 5;

interface ReactionArenaProps {
  mode: 'click' | 'spacebar';
  soundEnabled: boolean;
  onSaveSession: (entry: HistoryEntry) => void;
}

export function ReactionArena({ mode, soundEnabled, onSaveSession }: ReactionArenaProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [rounds, setRounds] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const timeoutRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const goTimeRef = useRef<number>(0);
  const phaseRef = useRef<Phase>('idle');
  const roundsRef = useRef<number[]>([]);
  const soundRef = useRef<boolean>(soundEnabled);

  phaseRef.current = phase;
  roundsRef.current = rounds;
  soundRef.current = soundEnabled;

  const clearTimers = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Reset cleanly when switching click <-> spacebar mode
  useEffect(() => {
    clearTimers();
    setPhase('idle');
    setRounds([]);
    setLastMs(null);
    setCopied(false);
  }, [mode, clearTimers]);

  const beginWait = useCallback(() => {
    clearTimers();
    setPhase('waiting');
    playTone('start', soundRef.current);

    // Fair random delay between 1400ms and 4600ms
    const delay = 1400 + Math.random() * 3200;
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      // Use rAF so the timestamp aligns with the painted green frame
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        goTimeRef.current = performance.now();
        setPhase('ready');
        playTone('go', soundRef.current);
      });
    }, delay);
  }, [clearTimers]);

  const recordReaction = useCallback(
    (eventTimestamp?: number) => {
      const now =
        typeof eventTimestamp === 'number' && eventTimestamp > goTimeRef.current
          ? eventTimestamp
          : performance.now();
      const rawMs = Math.max(1, Math.round(now - goTimeRef.current));
      setLastMs(rawMs);

      const nextRounds = [...roundsRef.current, rawMs];
      setRounds(nextRounds);

      if (nextRounds.length >= TOTAL_ROUNDS) {
        const avg = calculateAverage(nextRounds);
        const med = calculateMedian(nextRounds);
        const best = Math.min(...nextRounds);
        const sd = calculateStdDev(nextRounds);

        setPhase('summary');
        playTone('complete', soundRef.current);

        onSaveSession({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
          mode: mode as TestMode,
          averageMs: avg,
          bestMs: best,
          medianMs: med,
          consistencyMs: sd,
          rounds: nextRounds,
        });
      } else {
        setPhase('round-result');
        playTone('hit', soundRef.current);
      }
    },
    [mode, onSaveSession]
  );

  const triggerAction = useCallback(
    (source: 'pointer' | 'keyboard', eventTimestamp?: number) => {
      const current = phaseRef.current;

      if (current === 'summary') {
        return;
      }

      // In Spacebar-only mode, ignore pointer presses during active wait/ready so clicks don't interfere
      if (mode === 'spacebar' && source === 'pointer' && (current === 'waiting' || current === 'ready')) {
        return;
      }

      if (current === 'idle' || current === 'too-soon' || current === 'round-result') {
        beginWait();
      } else if (current === 'waiting') {
        clearTimers();
        setPhase('too-soon');
        playTone('false-start', soundRef.current);
      } else if (current === 'ready') {
        recordReaction(eventTimestamp);
      }
    },
    [beginWait, clearTimers, mode, recordReaction]
  );

  // Global keyboard handler (Space / Enter) when user isn't typing in an input or focusing a separate button
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'Enter') return;
      if (e.repeat) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'a') {
        return;
      }
      // Allow Enter on non-arena buttons
      if (e.code === 'Enter' && tag === 'button' && !target?.dataset?.arena) {
        return;
      }
      // Allow Space on non-arena interactive buttons when not in active waiting/ready state
      if (
        e.code === 'Space' &&
        tag === 'button' &&
        !target?.dataset?.arena &&
        phaseRef.current !== 'waiting' &&
        phaseRef.current !== 'ready'
      ) {
        return;
      }

      e.preventDefault();
      if (phaseRef.current === 'summary' && e.code === 'Space') {
        setRounds([]);
        setLastMs(null);
        setCopied(false);
        beginWait();
        return;
      }
      triggerAction('keyboard');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [beginWait, triggerAction]);

  const handleRestart = () => {
    clearTimers();
    setRounds([]);
    setLastMs(null);
    setCopied(false);
    setPhase('idle');
  };

  const handleStartFresh = () => {
    clearTimers();
    setRounds([]);
    setLastMs(null);
    setCopied(false);
    beginWait();
  };

  const avgMs = rounds.length > 0 ? calculateAverage(rounds) : 0;
  const medianMs = rounds.length > 0 ? calculateMedian(rounds) : 0;
  const bestMs = rounds.length > 0 ? Math.min(...rounds) : 0;
  const stdDevMs = rounds.length > 0 ? calculateStdDev(rounds) : 0;
  const consistency = getConsistencyRating(stdDevMs);
  const rank = getRankForMs(avgMs);

  const buildShareText = () =>
    `Reaction Time Test (${mode === 'spacebar' ? 'Spacebar' : 'Click/Tap'} · 5 rounds)\n` +
    `Average: ${avgMs} ms | Best: ${bestMs} ms | Median: ${medianMs} ms | Consistency: ±${stdDevMs} ms\n` +
    `Rank: ${rank.label} (${rank.percentileText})\n` +
    `Try it free: https://reaction-time-test-online-free.vercel.app/`;

  const handleCopyResult = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback copy via temporary textarea
      const textarea = document.createElement('textarea');
      textarea.value = buildShareText();
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      } catch {
        // Ignore
      }
      document.body.removeChild(textarea);
    }
  };

  const handleShareResult = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Reaction Time Test Result',
          text: buildShareText(),
          url: 'https://reaction-time-test-online-free.vercel.app/',
        });
        return;
      } catch {
        // User cancelled or unsupported — fall back to copy
      }
    }
    await handleCopyResult();
  };

  const currentRoundNumber = Math.min(TOTAL_ROUNDS, rounds.length + (phase === 'round-result' ? 0 : 1));

  // Color + explicit text + icon mapping (accessible, non-hue-only)
  const arenaStyle =
    phase === 'waiting'
      ? 'bg-rose-700 hover:bg-rose-700 dark:bg-rose-700 text-white border-rose-800 dark:border-rose-600'
      : phase === 'ready'
        ? 'bg-emerald-600 hover:bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-700 dark:border-emerald-400'
        : phase === 'too-soon'
          ? 'bg-amber-600 hover:bg-amber-600 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-500'
          : phase === 'summary'
            ? 'bg-white dark:bg-[#0F141E] text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800'
            : 'bg-blue-700 hover:bg-blue-700/95 dark:bg-blue-700 dark:hover:bg-blue-600 text-white border-blue-800 dark:border-blue-500';

  return (
    <div className="space-y-4">
      {/* Main interactive stage */}
      {phase === 'summary' ? (
        <div
          className={`rounded-xl border p-6 sm:p-8 ${arenaStyle} transition-colors duration-150`}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                5-Round Session Complete · {mode === 'spacebar' ? 'Spacebar Mode' : 'Click / Tap Mode'}
              </p>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="text-5xl sm:text-6xl font-mono font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {avgMs}
                </span>
                <span className="text-lg font-mono text-slate-500 dark:text-slate-400">ms avg</span>
              </div>
              <p className={`text-sm font-semibold mt-2 ${rank.accentClass}`}>
                {rank.label} — {rank.percentileText}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
                {rank.shortNote}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F141E]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Run Again
              </button>
              <button
                type="button"
                onClick={handleCopyResult}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copy Result
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleShareResult}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                Share
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Best Round</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {bestMs}
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">ms</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Median</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {medianMs}
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">ms</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Consistency (SD)</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                ±{stdDevMs}
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">ms</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Pacing</p>
              <p className="text-base font-semibold text-slate-900 dark:text-white mt-1.5">
                {consistency.label}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{consistency.description}</span>
            <span className="font-mono">Press Space to start a new 5-round set</span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          data-arena="true"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            triggerAction('pointer', e.timeStamp);
          }}
          aria-live="polite"
          aria-label={
            phase === 'idle'
              ? 'Start reaction time test'
              : phase === 'waiting'
                ? 'Wait for the box to turn green'
                : phase === 'ready'
                  ? 'Click or press space now'
                  : phase === 'too-soon'
                    ? 'Too soon. Click or press space to try again'
                    : `Round ${rounds.length} result ${lastMs} milliseconds. Click or press space to continue`
          }
          className={`arena-no-select w-full min-h-[300px] sm:min-h-[360px] rounded-xl border p-6 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-75 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400 ${arenaStyle}`}
        >
          {phase === 'idle' && (
            <>
              <Zap className="w-12 h-12 sm:w-14 sm:h-14 mb-4 opacity-95" aria-hidden="true" />
              <span className="text-2xl sm:text-4xl font-bold tracking-tight">
                {mode === 'spacebar' ? 'Press Space or Click to Start' : 'Click, Tap, or Press Space'}
              </span>
              <span className="text-sm sm:text-base text-blue-100 mt-3 max-w-md">
                When the panel turns green, react as fast as you can. Five valid rounds calculate your average, median, and consistency.
              </span>
            </>
          )}

          {phase === 'waiting' && (
            <>
              <Clock className="w-12 h-12 sm:w-14 sm:h-14 mb-4 opacity-95" aria-hidden="true" />
              <span className="text-3xl sm:text-5xl font-bold tracking-tight">
                Wait for Green
              </span>
              <span className="text-sm sm:text-base text-rose-100 mt-3">
                Round {currentRoundNumber} of {TOTAL_ROUNDS} ·{' '}
                {mode === 'spacebar' ? 'Keep your finger ready on Spacebar' : 'Do not click or tap yet'}
              </span>
            </>
          )}

          {phase === 'ready' && (
            <>
              <CheckCircle2 className="w-14 h-14 sm:w-16 sm:h-16 mb-3" aria-hidden="true" />
              <span className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                {mode === 'spacebar' ? 'PRESS SPACE!' : 'CLICK NOW!'}
              </span>
              <span className="text-sm sm:text-base text-emerald-50 mt-2 font-medium">
                Green signal active
              </span>
            </>
          )}

          {phase === 'too-soon' && (
            <>
              <AlertTriangle className="w-12 h-12 sm:w-14 sm:h-14 mb-4" aria-hidden="true" />
              <span className="text-3xl sm:text-5xl font-bold tracking-tight">Too Soon!</span>
              <span className="text-sm sm:text-base text-amber-50 mt-3 max-w-md">
                You reacted before the green signal appeared. Click or press Space to retry Round {currentRoundNumber}.
              </span>
            </>
          )}

          {phase === 'round-result' && lastMs !== null && (
            <>
              <span className="text-xs sm:text-sm font-medium text-blue-100 mb-2">
                Round {rounds.length} of {TOTAL_ROUNDS} Recorded
              </span>
              <span className="text-5xl sm:text-7xl font-mono font-bold tracking-tight tabular-nums">
                {lastMs}
                <span className="text-2xl sm:text-3xl font-normal text-blue-100 ml-2">ms</span>
              </span>
              <span className="text-sm sm:text-base text-blue-100 mt-4">
                {mode === 'spacebar' ? 'Press Space or click' : 'Click, tap, or press Space'} to continue to Round{' '}
                {rounds.length + 1}
              </span>
            </>
          )}
        </button>
      )}

      {/* 5-round slot strip */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3" aria-label="Round scores">
        {Array.from({ length: TOTAL_ROUNDS }, (_, i) => {
          const val = rounds[i];
          const isCurrent = phase !== 'summary' && i === rounds.length;
          return (
            <div
              key={i}
              className={`rounded-lg border px-2 sm:px-3 py-2.5 text-center transition-colors ${
                val !== undefined
                  ? 'bg-white dark:bg-[#0F141E] border-slate-200 dark:border-slate-800'
                  : isCurrent
                    ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800'
                    : 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800/70'
              }`}
            >
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                R{i + 1}
              </span>
              <span className="block text-sm sm:text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {val !== undefined ? `${val} ms` : '—'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Reset control if mid-session */}
      {rounds.length > 0 && phase !== 'summary' && (
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span className="font-mono tabular-nums">
            Current avg: {avgMs} ms · Best: {bestMs} ms
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Set
          </button>
        </div>
      )}
    </div>
  );
}
